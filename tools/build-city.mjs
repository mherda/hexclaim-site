// Turns the raw OpenStreetMap downloads for one city into the compact cities/<id>.json the page loads.
// usage: node tools/build-city.mjs <city id> <raw data folder>      (run tools/fetch-city.mjs first)
// Map data © OpenStreetMap contributors, ODbL.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CITIES } from './cities.mjs';

const [id, rawDir] = process.argv.slice(2);
const cfg = CITIES[id];
if (!cfg || !rawDir) { console.error('usage: node tools/build-city.mjs <' + Object.keys(CITIES).join('|') + '> <raw folder>'); process.exit(1); }
const load = f => JSON.parse(readFileSync(join(rawDir, id, f), 'utf8'));
const [S, W, N, E] = cfg.bbox;
const LAT0 = (S + N) / 2, LON0 = (W + E) / 2;
const MX = 111320 * Math.cos(LAT0 * Math.PI / 180), MZ = 111230;
const HX = (E - LON0) * MX, HZ = (N - LAT0) * MZ; // half extents of the box, metres
const Q = 4; // quarter-metre grid
const proj = p => [(p.lon - LON0) * MX, -(p.lat - LAT0) * MZ]; // x east, z south, metres

const area = r => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a / 2; };
const centroid = r => { let x = 0, z = 0; for (const p of r) { x += p[0]; z += p[1]; } return [x / r.length, z / r.length]; };
const inside = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
function simplify(pts, tol) { // Douglas-Peucker
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); let worst = 0, at = -1;
    const [ax, az] = pts[a], [bx, bz] = pts[b], dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((pts[i][0] - ax) * dz - (pts[i][1] - az) * dx) / len; if (d > worst) { worst = d; at = i; } }
    if (worst > tol) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const tidy = (r, tol) => { // closed ring in metres → open, simplified
  if (r.length > 1 && Math.hypot(r[0][0] - r.at(-1)[0], r[0][1] - r.at(-1)[1]) < 0.05) r = r.slice(0, -1);
  if (r.length < 3) return null;
  const half = Math.floor(r.length / 2); // simplify as two halves so a closed ring keeps its shape
  r = [...simplify(r.slice(0, half + 1), tol).slice(0, -1), ...simplify([...r.slice(half), r[0]], tol).slice(0, -1)];
  return r.length >= 3 ? r : null;
};
const ring = (geom, tol = 0.4) => tidy(geom.filter(Boolean).map(proj), tol);
const closed = g => g.length > 3 && g[0] && g.at(-1) && g[0].lat === g.at(-1).lat && g[0].lon === g.at(-1).lon;
const enc = pts => { const o = []; let px = 0, pz = 0; for (const [x, z] of pts) { const qx = Math.round(x * Q), qz = Math.round(z * Q); o.push(qx - px, qz - pz); px = qx; pz = qz; } return o; };
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };

// join line pieces that share end points. keepDirection: never reverse a piece (coastlines have a meaning to their direction)
function stitchRuns(runs, keepDirection = false) {
  const same = (a, b) => Math.abs(a.lat - b.lat) < 1e-7 && Math.abs(a.lon - b.lon) < 1e-7;
  runs = runs.slice();
  const out = [];
  while (runs.length) {
    let cur = runs.shift(), grew = true;
    while (grew && !(cur.length > 2 && same(cur[0], cur.at(-1)))) {
      grew = false;
      for (let i = 0; i < runs.length; i++) {
        const r = runs[i];
        if (same(cur.at(-1), r[0])) cur = cur.concat(r.slice(1));
        else if (same(cur[0], r.at(-1))) cur = r.concat(cur.slice(1));
        else if (!keepDirection && same(cur.at(-1), r.at(-1))) cur = cur.concat(r.slice(0, -1).reverse());
        else if (!keepDirection && same(cur[0], r[0])) cur = r.slice(1).reverse().concat(cur);
        else continue;
        runs.splice(i, 1); grew = true; break;
      }
    }
    out.push(cur);
  }
  return out;
}
function memberRuns(members, role) { // relation members → runs of consecutive points (the bbox cut leaves gaps)
  const runs = [];
  for (const m of members || []) {
    if (m.role !== role || !m.geometry) continue;
    let run = [];
    for (const p of m.geometry) { if (p) run.push(p); else if (run.length) { runs.push(run); run = []; } }
    if (run.length) runs.push(run);
  }
  return runs;
}
const stitch = (members, role) => stitchRuns(memberRuns(members, role));

// ---------- sort the main download ----------
const main = load('main.json').elements;
if (cfg.detail && existsSync(join(rawDir, id, 'detail.json'))) { const seen = new Set(main.map(e => e.type + e.id)); for (const e of load('detail.json').elements) if (!seen.has(e.type + e.id)) main.push(e); }
const SKIP = new Set(cfg.skip || []);
const feats = [], green = [], fields = [], sand = [], roads = [], decks = [], coast = [];
const PATHS = { service: 4, track: 3, footway: 2.4, path: 2, cycleway: 2.8, steps: 2.4 }, STREAMS = { river: 9, canal: 7, stream: 3, ditch: 1.6, drain: 1.6 };
const WIDTH = { motorway: 16, trunk: 16, primary: 15, secondary: 12, tertiary: 10, unclassified: 8, residential: 8, pedestrian: 7, living_street: 6, primary_link: 8, secondary_link: 7, tertiary_link: 7, footway: 4.5, path: 3.5, cycleway: 4 };

function addBuilding(tags, outer, holes, osmId) {
  if (!outer || SKIP.has(osmId)) return;
  const part = tags['building:part'] && tags['building:part'] !== 'no';
  const c = centroid(outer);
  if (Math.abs(c[0]) > HX || Math.abs(c[1]) > HZ) return;
  const levels = num(tags['building:levels']), roofLevels = num(tags['roof:levels']) || 0;
  let h = num(tags.height) ?? num(tags['building:height']);
  if (h == null && levels != null) h = (levels + roofLevels) * 3.2 + 1;
  const mh = num(tags.min_height) ?? (num(tags['building:min_level']) != null ? num(tags['building:min_level']) * 3.2 : 0);
  feats.push({
    part, outer, holes, h, mh, a: Math.abs(area(outer)), c,
    shape: tags['roof:shape'] || 'flat', rh: num(tags['roof:height']),
    col: tags['building:colour'] || tags['building:color'] || null, rcol: tags['roof:colour'] || tags['roof:color'] || null,
    glass: /glass/.test(tags['building:material'] || '') || /glass/.test(tags['building:facade:material'] || ''),
  });
}
const isGreen = t => /^(park|garden|nature_reserve)$/.test(t.leisure || '') || /^(grass|forest|village_green|cemetery)$/.test(t.landuse || '') || t.natural === 'wood';
const isField = t => /^(meadow|farmland|orchard|allotments|recreation_ground)$/.test(t.landuse || '') || /^(pitch|playground)$/.test(t.leisure || '') || /^(scrub|grassland|heath)$/.test(t.natural || '');
const isSand = t => t.natural === 'beach' || t.natural === 'sand';

for (const e of main) {
  const t = e.tags || {};
  if (e.type === 'relation') {
    const outers = stitch(e.members, 'outer').map(g => ring(g)).filter(Boolean);
    const inners = stitch(e.members, 'inner').map(g => ring(g)).filter(Boolean);
    if (t.building || t['building:part']) for (const o of outers) addBuilding(t, o, inners.filter(i => inside(i[0], o)), e.id);
    else if (isGreen(t)) green.push(...outers);
    else if (isField(t)) fields.push(...outers);
    continue;
  }
  if (e.type !== 'way' || !e.geometry) continue;
  if (t.natural === 'coastline') { coast.push(e.geometry.filter(Boolean)); continue; }
  if (t.building || t['building:part']) { addBuilding(t, ring(e.geometry), [], e.id); continue; }
  if (t.man_made === 'bridge' || (t.man_made === 'pier' && closed(e.geometry))) { const r = ring(e.geometry, 0.8); if (r) decks.push(enc(r)); continue; }
  if (isSand(t) && closed(e.geometry)) { const r = ring(e.geometry, 1); if (r) sand.push(r); continue; }
  if (isGreen(t) && closed(e.geometry)) { const r = ring(e.geometry, 1); if (r) green.push(r); continue; }
  if (isField(t) && closed(e.geometry)) { const r = ring(e.geometry, 1); if (r) fields.push(r); continue; }
  if (STREAMS[t.waterway]) {
    if (t.tunnel) continue;
    const pts = simplify(e.geometry.filter(Boolean).map(proj), 0.8);
    if (pts.length >= 2) roads.push({ w: STREAMS[t.waterway], b: 0, k: 3, p: enc(pts) });
    continue;
  }
  if (t.highway || t.railway || t.man_made === 'pier') {
    if (t.tunnel || t.covered === 'yes' || (num(t.layer) ?? 0) < 0) continue;
    const rail = !!t.railway, minor = !rail && !t.bridge && PATHS[t.highway], foot = minor && t.highway !== 'service';
    if (minor && (t.area === 'yes' || t.footway === 'sidewalk' || t.footway === 'crossing' || t.service === 'parking_aisle' || t.service === 'driveway')) continue;
    const w = rail ? 5 : minor ? minor : (WIDTH[t.highway] || 5) * (t.oneway === 'yes' && t.highway !== 'pedestrian' ? 0.75 : 1);
    const pts = simplify(e.geometry.filter(Boolean).map(proj), 0.8);
    if (pts.length < 2) continue;
    roads.push({ w: +w.toFixed(1), b: (t.bridge && t.bridge !== 'no') || t.man_made === 'pier' ? 1 : 0, k: rail ? 1 : foot ? 2 : 0, p: enc(pts) });
  }
}

// ---------- buildings: Simple 3D Buildings rule ----------
// an outline whose area is mostly covered by detailed parts is not drawn itself
const cell = 60, grid = new Map();
for (const f of feats) {
  if (f.part) continue;
  const xs = f.outer.map(p => p[0]), zs = f.outer.map(p => p[1]);
  for (let gx = Math.floor(Math.min(...xs) / cell); gx <= Math.floor(Math.max(...xs) / cell); gx++)
    for (let gz = Math.floor(Math.min(...zs) / cell); gz <= Math.floor(Math.max(...zs) / cell); gz++) {
      const k = gx + ',' + gz; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(f);
    }
  f.covered = 0;
}
for (const p of feats) {
  if (!p.part) continue;
  const owner = (grid.get(Math.floor(p.c[0] / cell) + ',' + Math.floor(p.c[1] / cell)) || []).filter(o => inside(p.c, o.outer)).sort((a, b) => a.a - b.a)[0];
  if (!owner) continue;
  if ((p.mh || 0) < 3) owner.covered += p.a; // only parts that reach the ground replace the outline
  p.owner = owner;
}
let dropped = 0;
const buildings = [];
for (const f of feats) {
  if (!f.part && f.covered > f.a * 0.5) { dropped++; continue; }
  let h = f.h;
  if (h == null && f.part && f.owner?.h != null) h = f.owner.h;
  f.top = h ?? 0;
  const b = { h: +(h ?? 0).toFixed(1), r: [enc(f.outer), ...f.holes.map(enc)] }; // h 0 = unknown: the page picks a typical height
  if (f.mh > 0) b.m = +f.mh.toFixed(1);
  if (f.shape !== 'flat') b.s = f.shape;
  if (f.rh != null) b.rh = +f.rh.toFixed(1);
  if (f.col) b.c = f.col;
  if (f.rcol) b.rc = f.rcol;
  if (f.glass) b.g = 1;
  buildings.push(b);
}

// ---------- inland water ----------
const water = [];
for (const e of load('water.json').elements) {
  const rings = e.type === 'relation' ? stitch(e.members, 'outer') : e.geometry ? [e.geometry] : [];
  for (const g of rings) { const r = ring(g, 1); if (r && Math.abs(area(r)) > 300) water.push(enc(r)); }
}

// ---------- the sea, from coastlines ----------
// OSM coastlines run with land on the left and water on the right. Cut them to the box, then close each
// piece of sea by walking the box edge clockwise from where a coastline leaves to where the next one enters.
const land = [];
{
  const PER = 4 * HX + 4 * HZ;
  const edgeT = ([x, z]) => { // position along the box edge, clockwise from the north-west corner
    const d = [Math.abs(z + HZ), Math.abs(x - HX), Math.abs(z - HZ), Math.abs(x + HX)], k = d.indexOf(Math.min(...d));
    return k === 0 ? x + HX : k === 1 ? 2 * HX + z + HZ : k === 2 ? 2 * HX + 2 * HZ + HX - x : 4 * HX + 2 * HZ + HZ - z;
  };
  const corners = [[2 * HX, [HX, -HZ]], [2 * HX + 2 * HZ, [HX, HZ]], [4 * HX + 2 * HZ, [-HX, HZ]], [PER, [-HX, -HZ]]];
  const inBox = ([x, z]) => Math.abs(x) <= HX && Math.abs(z) <= HZ;
  const cross = (a, b) => { // where segment a→b meets the box edge, as fractions along it
    const ts = [];
    for (const [axis, v] of [[0, -HX], [0, HX], [1, -HZ], [1, HZ]]) {
      const d = b[axis] - a[axis]; if (Math.abs(d) < 1e-9) continue;
      const t = (v - a[axis]) / d; if (t <= 0 || t >= 1) continue;
      const o = a[1 - axis] + (b[1 - axis] - a[1 - axis]) * t;
      if (Math.abs(o) <= (axis ? HX : HZ) + 1e-6) ts.push(t);
    }
    return ts.sort((p, q) => p - q).map(t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  };
  const pieces = [];
  for (const line of stitchRuns(coast, true)) {
    const pts = line.map(proj);
    if (closed(line) && pts.every(inBox)) { const r = tidy(pts, 1); if (r && Math.abs(area(r)) > 200) land.push(enc(r)); continue; } // an islet
    let cur = inBox(pts[0]) ? [pts[0]] : null;
    for (let i = 0; i < pts.length - 1; i++) {
      for (const x of cross(pts[i], pts[i + 1])) {
        if (cur) { cur.push(x); if (cur.length > 1) pieces.push(cur); cur = null; } else cur = [x];
      }
      if (cur) cur.push(pts[i + 1]);
    }
    if (cur && cur.length > 1) pieces.push(cur);
  }
  const todo = new Set(pieces);
  while (todo.size) {
    const first = todo.values().next().value;
    const poly = []; let p = first;
    for (let guard = 0; guard < pieces.length + 2; guard++) {
      todo.delete(p);
      poly.push(...simplify(p, 1));
      const from = edgeT(p.at(-1));
      let next = null, best = Infinity;
      for (const q of pieces) { const d = ((edgeT(q[0]) - from) % PER + PER) % PER; if (d < best && (q === first || todo.has(q))) { best = d; next = q; } }
      const passed = corners.map(([t, c]) => [((t - from) % PER + PER) % PER, c]).filter(([d]) => d > 1e-6 && d < best).sort((u, v) => u[0] - v[0]);
      for (const [, c] of passed) poly.push(c); // box corners passed on the way
      if (next === first) break;
      p = next;
    }
    if (poly.length >= 3 && Math.abs(area(poly)) > 500) water.push(enc(poly));
  }
}

// ---------- route and landmarks ----------
const route = enc(simplify(load('route.json').routes[0].geometry.coordinates.map(([lon, lat]) => proj({ lat, lon })), 1.2));
const routeKm = load('route.json').routes[0].distance / 1000;
const landmarks = cfg.landmarks.map(([name, lat, lon, h]) => {
  const [x, z] = proj({ lat, lon });
  return { name, x: Math.round(x), z: Math.round(z), h };
});
const pt = ll => { const [x, z] = proj({ lat: ll[0], lon: ll[1] }); return [Math.round(x), Math.round(z)]; };

const city = {
  id, name: cfg.name, q: Q, heights: cfg.heights, fogTop: cfg.fogTop, scale: cfg.scale, half: [Math.round(HX), Math.round(HZ)],
  ...(cfg.eye ? { eye: pt(cfg.eye) } : {}),
  buildings, water, land, sand: sand.filter(r => Math.abs(area(r)) > 150).map(enc), green: green.filter(r => Math.abs(area(r)) > 150).map(enc), fields: fields.filter(r => Math.abs(area(r)) > 300).map(enc),
  roads, decks, route, landmarks,
};
const outFile = join(dirname(fileURLToPath(import.meta.url)), '..', 'cities', id + '.json');
writeFileSync(outFile, JSON.stringify(city));
console.log(id, { buildings: buildings.length, outlinesDropped: dropped, noHeight: buildings.filter(b => !b.h).length, water: water.length, land: land.length,
  sand: city.sand.length, green: city.green.length, fields: city.fields.length, roads: roads.length, decks: decks.length, routeKm: +routeKm.toFixed(1), coastPieces: coast.length, kB: Math.round(JSON.stringify(city).length / 1000) });
