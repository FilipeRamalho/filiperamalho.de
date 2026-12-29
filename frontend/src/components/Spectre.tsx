type Point = { x: number; y: number };
type Matrix = [number, number, number, number, number, number];
type Tile = { points: Point[]; quad: Point[] } | { children: { tile: Tile; transform: Matrix }[]; quad: Point[] };
type SpectreVariant = "corner" | "patch";
type SpectreArtwork = { paths: string; viewBox: string };

const points = [
  [0, 0], [1, 0], [1.5, -0.8660254], [2.3660254, -0.3660254],
  [2.3660254, 0.6339746], [3.3660254, 0.6339746], [3.8660254, 1.5],
  [3, 2], [2.1339746, 1.5], [1.6339746, 2.3660254],
  [0.6339746, 2.3660254], [-0.3660254, 2.3660254], [-0.8660254, 1.5], [0, 1],
] as const;
const quadIndices = [3, 5, 7, 11];

const identity: Matrix = [1, 0, 0, 0, 1, 0];
const move = (x: number, y: number): Matrix => [1, 0, x, 0, 1, y];
const rotate = (angle: number): Matrix => [Math.cos(angle), -Math.sin(angle), 0, Math.sin(angle), Math.cos(angle), 0];
const apply = (m: Matrix, p: Point): Point => ({ x: m[0] * p.x + m[1] * p.y + m[2], y: m[3] * p.x + m[4] * p.y + m[5] });
const multiply = (a: Matrix, b: Matrix): Matrix => [
  a[0] * b[0] + a[1] * b[3], a[0] * b[1] + a[1] * b[4], a[0] * b[2] + a[1] * b[5] + a[2],
  a[3] * b[0] + a[4] * b[3], a[3] * b[1] + a[4] * b[4], a[3] * b[2] + a[4] * b[5] + a[5],
];
const movePointTo = (from: Point, to: Point): Matrix => move(to.x - from.x, to.y - from.y);

const vertices = points.map(([x, y]) => ({ x, y }));
const keys = quadIndices.map(index => vertices[index]);

function initialTiles(): Record<string, Tile> {
  const gamma: Tile = {
    quad: keys,
    children: [{
      tile: { points: vertices, quad: keys },
      transform: multiply(move(vertices[8].x, vertices[8].y), rotate(Math.PI / 6)),
    }, { tile: { points: vertices, quad: keys }, transform: identity }],
  };
  const tiles: Record<string, Tile> = Object.fromEntries(
    ["Gamma", "Delta", "Theta", "Lambda", "Xi", "Pi", "Sigma", "Phi", "Psi"].map(name => [name, { points: vertices, quad: keys }]),
  );
  tiles.Gamma = gamma;
  return tiles;
}

function makeSupertiles(system: Record<string, Tile>): Record<string, Tile> {
  const rules = [[60, 3, 1], [0, 2, 0], [60, 3, 1], [60, 3, 1], [0, 2, 0], [60, 3, 1], [-120, 3, 3]] as const;
  const transforms: Matrix[] = [identity];
  let angle = 0;
  let rotation = identity;
  const baseQuad = system.Delta.quad;

  for (const [turn, from, to] of rules) {
    angle += turn;
    if (turn !== 0) rotation = rotate(angle * Math.PI / 180);
    const rotatedQuad = baseQuad.map(p => apply(rotation, p));
    const align = movePointTo(rotatedQuad[to], apply(transforms.at(-1)!, baseQuad[from]));
    transforms.push(multiply(align, rotation));
  }

  const reflect: Matrix = [-1, 0, 0, 0, 1, 0];
  const placements = transforms.map(transform => multiply(reflect, transform));
  const labels: Record<string, string[]> = {
    Gamma: ["Pi", "Delta", "null", "Theta", "Sigma", "Xi", "Phi", "Gamma"],
    Delta: ["Xi", "Delta", "Xi", "Phi", "Sigma", "Pi", "Phi", "Gamma"],
    Theta: ["Psi", "Delta", "Pi", "Phi", "Sigma", "Pi", "Phi", "Gamma"],
    Lambda: ["Psi", "Delta", "Xi", "Phi", "Sigma", "Pi", "Phi", "Gamma"],
    Xi: ["Psi", "Delta", "Pi", "Phi", "Sigma", "Psi", "Phi", "Gamma"],
    Pi: ["Psi", "Delta", "Xi", "Phi", "Sigma", "Psi", "Phi", "Gamma"],
    Sigma: ["Xi", "Delta", "Xi", "Phi", "Sigma", "Pi", "Lambda", "Gamma"],
    Phi: ["Psi", "Delta", "Psi", "Phi", "Sigma", "Pi", "Phi", "Gamma"],
    Psi: ["Psi", "Delta", "Psi", "Phi", "Sigma", "Psi", "Phi", "Gamma"],
  };

  return Object.fromEntries(Object.entries(labels).map(([name, children]) => [name, {
    quad: [
      apply(placements[6], baseQuad[2]), apply(placements[5], baseQuad[1]),
      apply(placements[3], baseQuad[2]), apply(placements[0], baseQuad[1]),
    ],
    children: children.flatMap((childName, index) => childName === "null" ? [] : [{ tile: system[childName], transform: placements[index] }]),
  }])) as Record<string, Tile>;
}

function tilePaths(tile: Tile, transform: Matrix, boundsPoints: Point[], corner: boolean): string[] {
  if ("points" in tile) {
    const local: Point[] = [tile.points[tile.points.length - 1]];
    let previous = local[0];
    let positiveSide = true;
    for (const current of tile.points) {
      const dx = current.x - previous.x;
      const dy = current.y - previous.y;
      const side = positiveSide ? 0.6 : -0.6;
      local.push({ x: previous.x + dx / 3 - dy * side, y: previous.y + dy / 3 + dx * side });
      local.push({ x: previous.x + 2 * dx / 3 - dy * side, y: previous.y + 2 * dy / 3 + dx * side });
      local.push(current);
      previous = current;
      positiveSide = !positiveSide;
    }
    const transformed = local.map(p => apply(transform, p));
    for (let start = 0; start + 3 < transformed.length; start += 3) {
      const [p0, p1, p2, p3] = transformed.slice(start, start + 4);
      for (let step = 0; step <= 10; step++) {
        const t = step / 10;
        const u = 1 - t;
        boundsPoints.push({
          x: u ** 3 * p0.x + 3 * u ** 2 * t * p1.x + 3 * u * t ** 2 * p2.x + t ** 3 * p3.x,
          y: u ** 3 * p0.y + 3 * u ** 2 * t * p1.y + 3 * u * t ** 2 * p2.y + t ** 3 * p3.y,
        });
      }
    }
    const path = [`M ${transformed[0].x} ${transformed[0].y}`];
    for (let i = 1; i < transformed.length; i += 3) {
      const [a, b, c] = transformed.slice(i, i + 3);
      path.push(`C ${a.x} ${a.y} ${b.x} ${b.y} ${c.x} ${c.y}`);
    }
    return [`<path${corner ? ' class="spectre-tile"' : ''} d="${path.join(" ")} Z"/>`];
  }
  return tile.children.flatMap(child => tilePaths(child.tile, multiply(transform, child.transform), boundsPoints, corner));
}

function createSpectre(generations: number, variant: SpectreVariant): SpectreArtwork {
  let tiles = initialTiles();
  for (let generation = 0; generation < generations; generation++) tiles = makeSupertiles(tiles);

  const bounds: Point[] = [];
  const corner = variant === "corner";
  const paths = tilePaths(tiles.Delta, identity, bounds, corner).join("");
  const { minX, minY, maxX, maxY } = bounds.reduce((result, p) => ({
    minX: Math.min(result.minX, p.x),
    minY: Math.min(result.minY, p.y),
    maxX: Math.max(result.maxX, p.x),
    maxY: Math.max(result.maxY, p.y),
  }), { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity });
  const width = corner ? maxX - minX + 10 : (maxX - minX) / 3;
  const height = corner ? maxY - minY + 10 : (maxY - minY) / 3;
  return {
    paths,
    viewBox: `${(minX + maxX - width) / 2} ${(minY + maxY - height) / 2} ${width} ${height}`,
  };
}

// Keep the expensive tiling and path strings out of component renders.
const artworkCache = new Map<string, SpectreArtwork>();
function getArtwork(generations: number, variant: SpectreVariant): SpectreArtwork {
  const key = `${variant}:${generations}`;
  const cached = artworkCache.get(key);
  if (cached) return cached;
  const artwork = createSpectre(generations, variant);
  artworkCache.set(key, artwork);
  return artwork;
}

function SpectreSvg({ generations, variant }: { generations: number; variant: SpectreVariant }) {
  const corner = variant === "corner";
  const artwork = getArtwork(generations, variant);
  return <svg
    id={corner ? "spectre-corner" : undefined}
    aria-hidden={corner ? undefined : "true"}
    className={corner ? "pointer-events-auto" : "pointer-events-none absolute inset-0 z-0 h-full w-full"}
    viewBox={artwork.viewBox}
    preserveAspectRatio={corner ? "xMaxYMin meet" : "xMidYMid slice"}
    fill={corner ? "none" : undefined}
  >
    <g
      fill={corner ? "var(--color-ink-quiet)" : "white"}
      fillOpacity={corner ? ".08" : ".09"}
      stroke="var(--color-primary)"
      strokeOpacity={corner ? ".24" : ".2"}
      strokeWidth={corner ? ".035" : ".01"}
      dangerouslySetInnerHTML={{ __html: artwork.paths }}
    />
  </svg>;
}

export function SpectreCorner({ generations }: { generations: number }) {
  return <aside
    aria-hidden="true"
    className="pointer-events-none absolute -left-[max(320px,calc(2134px-100vw))] -top-90 rotate-25 h-200 w-180 hidden select-none overflow-hidden md:block"
  >
    <SpectreSvg generations={generations} variant="corner" />
  </aside>;
}

export function SpectrePatch({ generations }: { generations: number }) {
  return <SpectreSvg generations={generations} variant="patch" />;
}

export default SpectreCorner;
