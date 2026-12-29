# Security follow-ups

Remaining findings from the staged tracked security review. Vision and untracked files are out of scope.

## Medium

- [ ] **Protect contact-request privacy beyond the random URL.** `backend/src/main.rs:498-513` returns the complete contact record without authentication, expiry, or revocation. Wildcard CORS is enabled at `backend/src/main.rs:573` and `Dockerfile:50`, and responses lack `Cache-Control: no-store`. Add expiry or revocation, restrict CORS to the exact site origin, and prevent shared-cache storage. The 24-character random IDs make enumeration impractical, but anyone obtaining a URL can currently read the record.
- [ ] **Restrict development-server exposure.** `frontend/vite.config.ts:86-87` enables every host and allows filesystem serving from the repository parent, while `mise.toml:34` binds with `--host`. Restrict allowed hosts, bind to loopback, and limit `fs.allow` to required content/public paths so development source and `.data/requests.json` are not exposed to network or DNS-rebinding attacks.
- [ ] **Pin the container build supply chain.** `Dockerfile:7-8` pipes an unpinned installer into a root shell with `sandbox = false`; `Dockerfile:21` uses `--impure --no-write-lock-file`, and `flake.nix:4` tracks moving `nixos-unstable` without a lockfile. Pin the installer, Nix inputs, and base images, and avoid disabling sandboxing where possible.

## Low

- [ ] **Validate Apple metadata at filesystem and network boundaries.** Remote IDs reach `resolve(stagedCoversDirectory, `${track.id}.jpg`)` at `frontend/scripts/sync-apple-music.ts:219` without validation or a containment check, and artwork URLs are fetched at `:224` without scheme/host restrictions. The staged default uses hard-coded Apple, so this is low risk currently; it becomes medium if untrusted custom playlists are supported. Validate IDs and resolved paths, and restrict fetch destinations and redirects.
- [ ] **Run the runtime container as a non-root user.** `Dockerfile:33-54` defines no `USER`. Add a dedicated user with write access only to the required data directory.
- [ ] **Decide whether likes require stronger identity proof.** The new limit allows one like per direct IP and slug every 24 hours, which bounds abuse but does not make counts verified unique people. Evaluate CAPTCHA, accounts, or another product-appropriate control if count integrity matters.

## Deployment note

- [ ] **Handle client IPs explicitly if a reverse proxy is introduced.** The new rate limits use the direct peer IP. If the backend sits behind a reverse proxy, add trusted-proxy handling with a fixed trusted-proxy list; do not trust `X-Forwarded-For` unconditionally, which would allow rate-limit bypass.

# Client workspace roadmap

Recommended order: Finanzen → approvals → prototype feedback → acceptance/handover → global search. Authentication and notifications must be in place before real client data is added.

## Next additions

- [ ] **Finanzen:** Add Angebote, Ausgangsrechnungen und Eingangsrechnungen, payment states, and reminders. Link offer items to delivery tasks and invoice lines so changes show their effect on price and scope.
- [ ] **Approvals and decisions:** Let clients approve a specific offer or prototype version. Record who approved what and when, and show it as an event card.
- [ ] **Prototype feedback:** Add comments anchored to screens or fields, resolvable threads, and links between feedback and subsequent prototype versions.
- [ ] **Acceptance and handover:** Add an acceptance checklist, test results, documentation, and monitoring handoff, concluded with a visible completion event.
- [ ] **Global search:** Add one search across messages, files, tasks, artifacts, financial documents, and decisions.
- [ ] **Human-approved LLM assistance:** Draft replies, summaries, tasks, and offer lines from previous projects. Nothing is sent or changed without confirmation.

## Required before production

- [ ] **Authentication and permissions:** Clients only access their own projects; audit sensitive actions.
- [ ] **Notifications:** Add message, approval, and invoice updates via email or in-app alerts, optionally as a digest.
