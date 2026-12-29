use std::{
    collections::HashMap,
    fs,
    net::{IpAddr, SocketAddr},
    path::{Path, PathBuf},
    sync::{Arc, Mutex, RwLock},
    time::{Instant, SystemTime, UNIX_EPOCH},
};

use http_body_util::{BodyExt, Full, LengthLimitError, Limited};
use hyper::server::conn::http1;
use hyper::service::service_fn;
use hyper::{Method, Request, Response, StatusCode, body::Bytes, header};
use hyper_util::rt::TokioIo;
use rand::{Rng, distributions::Alphanumeric};
use serde::{Deserialize, Serialize};
use tokio::{
    net::TcpListener,
    time::{Duration, interval},
};

// ─── Types ────────────────────────────────────────────────────────────────────

type Db = Arc<RwLock<HashMap<String, u64>>>;
type RequestsDb = Arc<RwLock<HashMap<String, ContactRequest>>>;

#[derive(Serialize, Deserialize, Clone)]
struct ContactRequest {
    id: String,
    name: String,
    email: String,
    company: String,
    topic: String,
    message: String,
    created_at: u64,
}

#[derive(Deserialize)]
struct ContactRequestInput {
    name: String,
    email: String,
    #[serde(default)]
    company: String,
    topic: String,
    message: String,
}

#[derive(Serialize)]
struct ContactResponse {
    id: String,
}

#[derive(Serialize)]
struct LikeResponse {
    likes: u64,
}

#[derive(Serialize)]
struct ErrorResponse {
    error: String,
}

const MAX_CONTACT_BODY_BYTES: usize = 65_536;
const MAX_LIKE_SLUGS: usize = 10_000;
const MAX_CONTACT_REQUESTS: usize = 10_000;
const MAX_RATE_LIMIT_ENTRIES: usize = 10_000;
const CONTACT_RATE_LIMIT: u32 = 5;
const CONTACT_RATE_WINDOW: Duration = Duration::from_secs(60);
const LIKE_RATE_WINDOW: Duration = Duration::from_secs(24 * 60 * 60);
const RATE_LIMIT_CLEANUP_INTERVAL: Duration = Duration::from_secs(60);

#[derive(Debug)]
struct RateWindow {
    started: Instant,
    window: Duration,
    count: u32,
}

#[derive(Debug)]
struct RateLimiter {
    windows: HashMap<String, RateWindow>,
    last_cleanup: Instant,
}

impl Default for RateLimiter {
    fn default() -> Self {
        Self {
            windows: HashMap::new(),
            last_cleanup: Instant::now(),
        }
    }
}

impl RateLimiter {
    fn check(&mut self, key: &str, limit: u32, window: Duration, now: Instant) -> bool {
        if now.duration_since(self.last_cleanup) >= RATE_LIMIT_CLEANUP_INTERVAL {
            self.windows
                .retain(|_, entry| now.duration_since(entry.started) < entry.window);
            self.last_cleanup = now;
        }

        if let Some(entry) = self.windows.get_mut(key) {
            if now.duration_since(entry.started) < entry.window {
                if entry.count >= limit {
                    return false;
                }
                entry.count += 1;
            } else {
                *entry = RateWindow {
                    started: now,
                    window,
                    count: 1,
                };
            }
            return true;
        }

        if self.windows.len() >= MAX_RATE_LIMIT_ENTRIES {
            return false;
        }
        self.windows.insert(
            key.to_string(),
            RateWindow {
                started: now,
                window,
                count: 1,
            },
        );
        true
    }
}

type SharedRateLimiter = Arc<Mutex<RateLimiter>>;

// ─── Persistence ──────────────────────────────────────────────────────────────

fn load_db(path: &PathBuf) -> HashMap<String, u64> {
    fs::read_to_string(path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

fn save_db(path: &PathBuf, db: &HashMap<String, u64>) {
    let tmp = path.with_extension("tmp");
    if let Ok(json) = serde_json::to_string(db) {
        let _ = fs::write(&tmp, json);
        let _ = fs::rename(&tmp, path);
    }
}

fn load_requests(path: &Path) -> HashMap<String, ContactRequest> {
    fs::read_to_string(path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

fn save_requests(path: &Path, db: &HashMap<String, ContactRequest>) -> std::io::Result<()> {
    let json = serde_json::to_string(db).map_err(std::io::Error::other)?;
    let tmp = path.with_extension("tmp");
    fs::write(&tmp, json)?;
    fs::rename(&tmp, path)
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

fn validate_slug(slug: &str) -> bool {
    !slug.is_empty()
        && slug.len() <= 100
        && slug
            .chars()
            .all(|c| c.is_alphanumeric() || c == '-' || c == '_')
}

fn parse_slug(query: Option<&str>) -> Option<String> {
    let slug = query?
        .split('&')
        .find(|p| p.starts_with("slug="))
        .map(|p| p[5..].to_string())?;
    if validate_slug(&slug) {
        Some(slug)
    } else {
        None
    }
}

fn random_id() -> String {
    rand::thread_rng()
        .sample_iter(&Alphanumeric)
        .take(24)
        .map(char::from)
        .collect()
}

fn valid_contact_input(input: &ContactRequestInput) -> bool {
    !input.name.trim().is_empty()
        && input.name.len() <= 200
        && input.email.contains('@')
        && input.email.len() <= 320
        && input.company.len() <= 200
        && !input.topic.trim().is_empty()
        && input.topic.len() <= 100
        && !input.message.trim().is_empty()
        && input.message.len() <= 10_000
}

fn origin_allowed(allowed: &str, request: Option<&str>) -> bool {
    allowed == "*" || request == Some(allowed)
}

fn json_response(body: impl Serialize, status: StatusCode, origin: &str) -> Response<Full<Bytes>> {
    let json = serde_json::to_string(&body).unwrap_or_default();
    Response::builder()
        .status(status)
        .header(header::CONTENT_TYPE, "application/json")
        .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, origin)
        .header(header::ACCESS_CONTROL_ALLOW_METHODS, "GET, POST, OPTIONS")
        .header(header::ACCESS_CONTROL_ALLOW_HEADERS, "content-type")
        .body(Full::new(Bytes::from(json)))
        .unwrap()
}

fn preflight_response(origin: &str) -> Response<Full<Bytes>> {
    Response::builder()
        .status(StatusCode::NO_CONTENT)
        .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, origin)
        .header(header::ACCESS_CONTROL_ALLOW_METHODS, "GET, POST, OPTIONS")
        .header(header::ACCESS_CONTROL_ALLOW_HEADERS, "content-type")
        .body(Full::new(Bytes::new()))
        .unwrap()
}

fn error(msg: &str, status: StatusCode, origin: &str) -> Response<Full<Bytes>> {
    json_response(ErrorResponse { error: msg.into() }, status, origin)
}

fn decode_path(path: &str) -> Option<String> {
    let bytes = path.as_bytes();
    let mut decoded = Vec::with_capacity(bytes.len());
    let mut index = 0;

    while index < bytes.len() {
        if bytes[index] == b'%' {
            if index + 2 >= bytes.len() {
                return None;
            }
            let hex = std::str::from_utf8(&bytes[index + 1..index + 3]).ok()?;
            decoded.push(u8::from_str_radix(hex, 16).ok()?);
            index += 3;
        } else {
            decoded.push(bytes[index]);
            index += 1;
        }
    }

    String::from_utf8(decoded).ok()
}

fn existing_file(root: &Path, relative: &str) -> Option<PathBuf> {
    let root = fs::canonicalize(root).ok()?;
    let candidate = fs::canonicalize(root.join(relative)).ok()?;
    if candidate.starts_with(&root) && candidate.is_file() {
        Some(candidate)
    } else {
        None
    }
}

fn content_type(path: &Path) -> &'static str {
    match path.extension().and_then(|extension| extension.to_str()) {
        Some("html") => "text/html; charset=utf-8",
        Some("css") => "text/css; charset=utf-8",
        Some("js") | Some("mjs") => "text/javascript; charset=utf-8",
        Some("json") => "application/json",
        Some("svg") => "image/svg+xml",
        Some("png") => "image/png",
        Some("jpg") | Some("jpeg") => "image/jpeg",
        Some("webp") => "image/webp",
        Some("gif") => "image/gif",
        Some("ico") => "image/x-icon",
        Some("woff") => "font/woff",
        Some("woff2") => "font/woff2",
        Some("txt") => "text/plain; charset=utf-8",
        _ => "application/octet-stream",
    }
}

fn text_response(body: &'static str, status: StatusCode) -> Response<Full<Bytes>> {
    Response::builder()
        .status(status)
        .header(header::CONTENT_TYPE, "text/plain; charset=utf-8")
        .body(Full::new(Bytes::from(body)))
        .unwrap()
}

fn normalized_relative(path: &str) -> &str {
    path.trim_start_matches('/').trim_end_matches('/')
}

fn valid_relative(relative: &str) -> bool {
    relative.is_empty()
        || relative.split('/').all(|part| {
            !part.is_empty()
                && part != "."
                && part != ".."
                && !part.contains('\\')
                && !part.contains('\0')
        })
}

fn route_file(root: &Path, relative: &str) -> Option<PathBuf> {
    if relative.is_empty() {
        return existing_file(root, "index.html");
    }
    existing_file(root, relative)
        .or_else(|| existing_file(root, &format!("{relative}.html")))
        .or_else(|| existing_file(root, &format!("{relative}/index.html")))
}

async fn file_response(file: &Path, status: StatusCode) -> Response<Full<Bytes>> {
    match tokio::fs::read(file).await {
        Ok(bytes) => Response::builder()
            .status(status)
            .header(header::CONTENT_TYPE, content_type(file))
            .body(Full::new(Bytes::from(bytes)))
            .unwrap(),
        Err(_) => text_response("Not found", StatusCode::NOT_FOUND),
    }
}

async fn static_response(root: &Path, uri_path: &str) -> Response<Full<Bytes>> {
    let Some(decoded) = decode_path(uri_path) else {
        return text_response("Not found", StatusCode::NOT_FOUND);
    };
    let raw_relative = normalized_relative(uri_path);
    let decoded_relative = normalized_relative(&decoded);
    if !valid_relative(raw_relative) || !valid_relative(decoded_relative) {
        return text_response("Not found", StatusCode::NOT_FOUND);
    }

    // Prerendered URLs may be emitted with percent-encoded directory names.
    // Try the request's raw form first, then its decoded form.
    let mut file = route_file(root, raw_relative).or_else(|| {
        if decoded_relative != raw_relative {
            route_file(root, decoded_relative)
        } else {
            None
        }
    });
    let mut status = StatusCode::OK;

    if file.is_none() {
        let path = decoded.trim_end_matches('/');
        if path == "/vision" {
            file = existing_file(root, "vision.html")
                .or_else(|| existing_file(root, "vision/index.html"));
        } else if path == "/site/request" || path.starts_with("/site/request/") {
            file = existing_file(root, "site/request/index.html");
        } else if Path::new(decoded_relative).extension().is_none() {
            status = StatusCode::NOT_FOUND;
            file =
                existing_file(root, "404.html").or_else(|| existing_file(root, "404/index.html"));
        }
    }

    let Some(file) = file else {
        return text_response("Not found", StatusCode::NOT_FOUND);
    };
    file_response(&file, status).await
}

// ─── Handler ──────────────────────────────────────────────────────────────────

fn increment_like(db: &Db, slug: String) -> Result<u64, (StatusCode, &'static str)> {
    let mut db = db.write().unwrap();
    if !db.contains_key(&slug) && db.len() >= MAX_LIKE_SLUGS {
        return Err((StatusCode::TOO_MANY_REQUESTS, "Storage limit reached"));
    }
    let count = db.entry(slug).or_insert(0);
    *count = count.saturating_add(1).min(1_000_000);
    Ok(*count)
}

async fn handle_api(
    req: Request<hyper::body::Incoming>,
    db: Db,
    client_ip: IpAddr,
    rate_limiter: SharedRateLimiter,
    allowed_origin: Arc<String>,
) -> Result<Response<Full<Bytes>>, hyper::Error> {
    let origin = allowed_origin.as_str();

    // Route guard
    if req.uri().path() != "/api/like" {
        return Ok(error("Not found", StatusCode::NOT_FOUND, origin));
    }

    // Body size guard
    if let Some(cl) = req
        .headers()
        .get(header::CONTENT_LENGTH)
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.parse::<u64>().ok())
    {
        if cl > 1024 {
            return Ok(error(
                "Request too large",
                StatusCode::PAYLOAD_TOO_LARGE,
                origin,
            ));
        }
    }

    // Slug
    let slug = match parse_slug(req.uri().query()) {
        Some(s) => s,
        None => {
            return Ok(error(
                "Invalid or missing slug",
                StatusCode::BAD_REQUEST,
                origin,
            ));
        }
    };

    // Origin check on POST
    if req.method() == Method::POST {
        let origin_ok = origin_allowed(
            allowed_origin.as_str(),
            req.headers()
                .get(header::ORIGIN)
                .and_then(|v| v.to_str().ok()),
        );
        if !origin_ok {
            return Ok(error("Forbidden", StatusCode::FORBIDDEN, origin));
        }
    }

    match req.method() {
        &Method::GET => {
            let likes = {
                let db = db.read().unwrap();
                *db.get(&slug).unwrap_or(&0)
            };
            Ok(json_response(
                LikeResponse { likes },
                StatusCode::OK,
                origin,
            ))
        }

        &Method::POST => {
            let rate_key = format!("{client_ip}/{slug}");
            if !rate_limiter
                .lock()
                .unwrap()
                .check(&rate_key, 1, LIKE_RATE_WINDOW, Instant::now())
            {
                return Ok(error(
                    "Rate limit exceeded",
                    StatusCode::TOO_MANY_REQUESTS,
                    origin,
                ));
            }

            let likes = match increment_like(&db, slug) {
                Ok(likes) => likes,
                Err((status, message)) => return Ok(error(message, status, origin)),
            };
            Ok(json_response(
                LikeResponse { likes },
                StatusCode::OK,
                origin,
            ))
        }

        _ => Ok(error(
            "Method not allowed",
            StatusCode::METHOD_NOT_ALLOWED,
            origin,
        )),
    }
}

async fn collect_limited<B>(body: B, limit: usize) -> Result<Bytes, (StatusCode, &'static str)>
where
    B: hyper::body::Body,
    B::Error: Into<Box<dyn std::error::Error + Send + Sync>>,
{
    match Limited::new(body, limit).collect().await {
        Ok(collected) => Ok(collected.to_bytes()),
        Err(error) if error.downcast_ref::<LengthLimitError>().is_some() => {
            Err((StatusCode::PAYLOAD_TOO_LARGE, "Request too large"))
        }
        Err(_) => Err((StatusCode::BAD_REQUEST, "Invalid request body")),
    }
}

fn insert_contact(
    requests: &RequestsDb,
    requests_path: &Path,
    input: ContactRequestInput,
    created_at: u64,
) -> Result<String, (StatusCode, &'static str)> {
    let mut db = requests.write().unwrap();
    if db.len() >= MAX_CONTACT_REQUESTS {
        return Err((StatusCode::TOO_MANY_REQUESTS, "Storage limit reached"));
    }

    let candidate = loop {
        let candidate = random_id();
        if !db.contains_key(&candidate) {
            let request = ContactRequest {
                id: candidate.clone(),
                name: input.name.trim().to_string(),
                email: input.email.trim().to_string(),
                company: input.company.trim().to_string(),
                topic: input.topic.trim().to_string(),
                message: input.message.trim().to_string(),
                created_at,
            };
            db.insert(candidate.clone(), request);
            break candidate;
        }
    };

    if save_requests(requests_path, &db).is_err() {
        db.remove(&candidate);
        return Err((StatusCode::INTERNAL_SERVER_ERROR, "Could not save request"));
    }
    Ok(candidate)
}

async fn handle_contact(
    req: Request<hyper::body::Incoming>,
    requests: RequestsDb,
    requests_path: Arc<PathBuf>,
    client_ip: IpAddr,
    rate_limiter: SharedRateLimiter,
    allowed_origin: Arc<String>,
) -> Result<Response<Full<Bytes>>, hyper::Error> {
    let origin = allowed_origin.as_str();
    if req.method() != Method::POST {
        return Ok(error(
            "Method not allowed",
            StatusCode::METHOD_NOT_ALLOWED,
            origin,
        ));
    }

    let request_origin = req
        .headers()
        .get(header::ORIGIN)
        .and_then(|v| v.to_str().ok());
    if !origin_allowed(origin, request_origin) {
        return Ok(error("Forbidden", StatusCode::FORBIDDEN, origin));
    }

    if !rate_limiter.lock().unwrap().check(
        &client_ip.to_string(),
        CONTACT_RATE_LIMIT,
        CONTACT_RATE_WINDOW,
        Instant::now(),
    ) {
        return Ok(error(
            "Rate limit exceeded",
            StatusCode::TOO_MANY_REQUESTS,
            origin,
        ));
    }

    if req
        .headers()
        .get(header::CONTENT_LENGTH)
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.parse::<u64>().ok())
        .is_some_and(|length| length > MAX_CONTACT_BODY_BYTES as u64)
    {
        return Ok(error(
            "Request too large",
            StatusCode::PAYLOAD_TOO_LARGE,
            origin,
        ));
    }

    let body = match collect_limited(req.into_body(), MAX_CONTACT_BODY_BYTES).await {
        Ok(body) => body,
        Err((status, message)) => return Ok(error(message, status, origin)),
    };

    let input: ContactRequestInput = match serde_json::from_slice(&body) {
        Ok(input) => input,
        Err(_) => return Ok(error("Invalid JSON", StatusCode::BAD_REQUEST, origin)),
    };
    if !valid_contact_input(&input) {
        return Ok(error(
            "Invalid contact data",
            StatusCode::BAD_REQUEST,
            origin,
        ));
    }

    let created_at = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs();
    let id = match insert_contact(&requests, requests_path.as_path(), input, created_at) {
        Ok(id) => id,
        Err((status, message)) => return Ok(error(message, status, origin)),
    };

    Ok(json_response(
        ContactResponse { id },
        StatusCode::CREATED,
        origin,
    ))
}

fn handle_request_get(
    req: Request<hyper::body::Incoming>,
    id: &str,
    requests: RequestsDb,
    allowed_origin: Arc<String>,
) -> Response<Full<Bytes>> {
    let origin = allowed_origin.as_str();
    if req.method() != Method::GET {
        return error("Method not allowed", StatusCode::METHOD_NOT_ALLOWED, origin);
    }
    if !validate_slug(id) {
        return error("Not found", StatusCode::NOT_FOUND, origin);
    }

    match requests.read().unwrap().get(id).cloned() {
        Some(request) => json_response(request, StatusCode::OK, origin),
        None => error("Not found", StatusCode::NOT_FOUND, origin),
    }
}

async fn handle(
    req: Request<hyper::body::Incoming>,
    db: Db,
    requests: RequestsDb,
    requests_path: Arc<PathBuf>,
    allowed_origin: Arc<String>,
    client_ip: IpAddr,
    rate_limiter: SharedRateLimiter,
    static_root: Arc<PathBuf>,
) -> Result<Response<Full<Bytes>>, hyper::Error> {
    let path = req.uri().path().to_string();
    let is_api = path == "/api" || path.starts_with("/api/");
    if is_api && req.method() == Method::OPTIONS {
        return Ok(preflight_response(allowed_origin.as_str()));
    }
    if path == "/api/like" || path == "/api" {
        return handle_api(req, db, client_ip, rate_limiter.clone(), allowed_origin).await;
    }
    if path == "/api/contact" {
        return handle_contact(
            req,
            requests,
            requests_path,
            client_ip,
            rate_limiter.clone(),
            allowed_origin,
        )
        .await;
    }
    if let Some(id) = path.strip_prefix("/api/request/") {
        return Ok(handle_request_get(req, id, requests, allowed_origin));
    }
    if is_api {
        return handle_api(req, db, client_ip, rate_limiter.clone(), allowed_origin).await;
    }

    let is_head = req.method() == Method::HEAD;
    if !is_head && req.method() != Method::GET {
        return Ok(text_response(
            "Method not allowed",
            StatusCode::METHOD_NOT_ALLOWED,
        ));
    }

    let mut response = static_response(&static_root, &path).await;
    if is_head {
        *response.body_mut() = Full::new(Bytes::new());
    }
    Ok(response)
}

// ─── Main ─────────────────────────────────────────────────────────────────────

#[tokio::main]
async fn main() {
    let port: u16 = std::env::var("PORT")
        .or_else(|_| std::env::var("LIKE_PORT"))
        .ok()
        .and_then(|p| p.parse().ok())
        .unwrap_or(3001);

    let db_path = Arc::new(PathBuf::from(
        std::env::var("DB_PATH").unwrap_or_else(|_| "/data/likes.json".into()),
    ));

    let allowed_origin = Arc::new(std::env::var("ALLOWED_ORIGIN").unwrap_or_else(|_| "*".into()));

    let static_root = Arc::new(PathBuf::from(
        std::env::var("FRONTEND_DIST").unwrap_or_else(|_| "frontend/dist".into()),
    ));

    let db: Db = Arc::new(RwLock::new(load_db(&db_path)));
    let requests_path = Arc::new(PathBuf::from(
        std::env::var("REQUESTS_PATH").unwrap_or_else(|_| "/data/requests.json".into()),
    ));
    let requests: RequestsDb = Arc::new(RwLock::new(load_requests(&requests_path)));
    let rate_limiter = Arc::new(Mutex::new(RateLimiter::default()));

    // Background writer — flushes every 5 seconds
    {
        let db = db.clone();
        let db_path = db_path.clone();
        tokio::spawn(async move {
            let mut ticker = interval(Duration::from_secs(5));
            loop {
                ticker.tick().await;
                let snapshot = db.read().unwrap().clone();
                save_db(&db_path, &snapshot);
            }
        });
    }

    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    let listener = TcpListener::bind(addr).await.unwrap();
    println!("Backend running on port {port}");
    println!("Serving frontend from {}", static_root.display());

    loop {
        let (stream, peer_addr) = listener.accept().await.unwrap();
        let client_ip = peer_addr.ip();
        let io = TokioIo::new(stream);
        let db = db.clone();
        let requests = requests.clone();
        let requests_path = requests_path.clone();
        let allowed_origin = allowed_origin.clone();
        let rate_limiter = rate_limiter.clone();
        let static_root = static_root.clone();

        tokio::task::spawn(async move {
            http1::Builder::new()
                .serve_connection(
                    io,
                    service_fn(move |req| {
                        handle(
                            req,
                            db.clone(),
                            requests.clone(),
                            requests_path.clone(),
                            allowed_origin.clone(),
                            client_ip,
                            rate_limiter.clone(),
                            static_root.clone(),
                        )
                    }),
                )
                .await
                .ok();
        });
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::{
        collections::VecDeque,
        convert::Infallible,
        pin::Pin,
        task::{Context, Poll},
    };

    struct ChunkedBody {
        chunks: VecDeque<Result<Bytes, Infallible>>,
    }

    impl ChunkedBody {
        fn new(chunks: Vec<Bytes>) -> Self {
            Self {
                chunks: chunks.into_iter().map(Ok).collect(),
            }
        }
    }

    impl hyper::body::Body for ChunkedBody {
        type Data = Bytes;
        type Error = Infallible;

        fn poll_frame(
            mut self: Pin<&mut Self>,
            _cx: &mut Context<'_>,
        ) -> Poll<Option<Result<hyper::body::Frame<Bytes>, Self::Error>>> {
            Poll::Ready(
                self.chunks
                    .pop_front()
                    .map(|chunk| chunk.map(hyper::body::Frame::data)),
            )
        }
    }

    #[tokio::test]
    async fn limited_body_accepts_chunks_at_the_exact_limit() {
        let body = ChunkedBody::new(vec![
            Bytes::from(vec![b'x'; 512]),
            Bytes::from(vec![b'x'; 512]),
        ]);
        let collected = collect_limited(body, 1024).await.unwrap();
        assert_eq!(collected.len(), 1024);
    }

    #[tokio::test]
    async fn limited_body_rejects_cumulative_chunk_overflow() {
        let body = ChunkedBody::new(vec![
            Bytes::from(vec![b'x'; 600]),
            Bytes::from(vec![b'x'; 600]),
        ]);
        assert!(matches!(
            collect_limited(body, 1024).await,
            Err((StatusCode::PAYLOAD_TOO_LARGE, _))
        ));
    }

    #[test]
    fn rate_limiter_enforces_limits_and_expiry() {
        let mut limiter = RateLimiter::default();
        let now = Instant::now();
        assert!(limiter.check("client", 1, Duration::from_secs(60), now));
        assert!(!limiter.check("client", 1, Duration::from_secs(60), now));
        assert!(limiter.check(
            "client",
            1,
            Duration::from_secs(60),
            now + Duration::from_secs(61),
        ));
    }

    #[test]
    fn rate_limiter_bounds_tracked_clients() {
        let mut limiter = RateLimiter::default();
        let now = Instant::now();
        for index in 0..MAX_RATE_LIMIT_ENTRIES {
            assert!(limiter.check(&index.to_string(), 1, Duration::from_secs(60), now,));
        }
        assert!(!limiter.check("overflow", 1, Duration::from_secs(60), now));
        assert_eq!(limiter.windows.len(), MAX_RATE_LIMIT_ENTRIES);
    }

    fn contact_input(name: &str) -> ContactRequestInput {
        ContactRequestInput {
            name: name.to_string(),
            email: "test@example.com".to_string(),
            company: String::new(),
            topic: "Test".to_string(),
            message: "Message".to_string(),
        }
    }

    fn stored_request(id: &str) -> ContactRequest {
        ContactRequest {
            id: id.to_string(),
            name: "Test".to_string(),
            email: "test@example.com".to_string(),
            company: String::new(),
            topic: "Test".to_string(),
            message: "Message".to_string(),
            created_at: 1,
        }
    }

    fn temp_path(label: &str) -> PathBuf {
        std::env::temp_dir().join(format!("{label}-{}.json", random_id()))
    }

    #[test]
    fn like_storage_quota_rejects_only_new_slugs() {
        let db = Arc::new(RwLock::new(
            (0..MAX_LIKE_SLUGS)
                .map(|index| (index.to_string(), 0))
                .collect(),
        ));
        assert!(matches!(
            increment_like(&db, "new-slug".to_string()),
            Err((StatusCode::TOO_MANY_REQUESTS, _))
        ));
        assert_eq!(increment_like(&db, "0".to_string()).unwrap(), 1);
    }

    #[test]
    fn contact_storage_quota_rejects_new_records() {
        let existing = stored_request("existing");
        let requests = Arc::new(RwLock::new(
            (0..MAX_CONTACT_REQUESTS)
                .map(|index| (index.to_string(), existing.clone()))
                .collect(),
        ));
        let path = temp_path("contact-quota");
        assert!(matches!(
            insert_contact(&requests, &path, contact_input("Overflow"), 1),
            Err((StatusCode::TOO_MANY_REQUESTS, _))
        ));
        assert!(!path.exists());
    }

    #[test]
    fn concurrent_contact_saves_preserve_every_request() {
        let requests = Arc::new(RwLock::new(HashMap::new()));
        let path = temp_path("contact-concurrent");
        let mut workers = Vec::new();
        for index in 0..16 {
            let requests = requests.clone();
            let path = path.clone();
            workers.push(std::thread::spawn(move || {
                insert_contact(
                    &requests,
                    &path,
                    contact_input(&format!("Person {index}")),
                    1,
                )
            }));
        }
        for worker in workers {
            worker.join().unwrap().unwrap();
        }

        assert_eq!(load_requests(&path).len(), 16);
        let _ = fs::remove_file(&path);
        let _ = fs::remove_file(path.with_extension("tmp"));
    }
}
