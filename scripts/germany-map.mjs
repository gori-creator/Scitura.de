#!/usr/bin/env node
/**
 * Erzeugt src/lib/germany-map.ts (SVG-Pfade der 16 Länder) aus Natural Earth
 * „Admin 1 – States, Provinces“ 1:10m (gemeinfrei, siehe docs/BILDRECHTE.md).
 *
 * Aufruf (einmalig, die Ausgabe liegt im Repository):
 *   node scripts/germany-map.mjs <pfad/zu/ne_10m_admin_1_states_provinces.geojson>
 *
 * Ablauf:
 * 1. Deutsche Länder herausfiltern (adm0_a3 = DEU) und nach ISO-Code den
 *    Region-IDs zuordnen (gleiche IDs wie regionIds() in src/lib/region.ts).
 * 2. Mercator-Projektion, Breite 1000 Einheiten.
 * 3. Vereinfachen, ohne Lücken zwischen Nachbarn: Die Ringe werden an
 *    Knotenpunkten in Bögen zerlegt; jeder gemeinsame Grenzbogen wird nur
 *    einmal (Douglas-Peucker) vereinfacht und von beiden Ländern benutzt.
 * 4. Sehr kleine Inseln weglassen, Koordinaten runden, Pfade relativ schreiben.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../src/lib/germany-map.ts', import.meta.url));
/** Toleranz der Vereinfachung in Karteneinheiten (Breite 1000). */
const TOLERANCE = 0.3;
/** Kleinere Inseln (Fläche in Einheiten²) entfallen; Hauptteile bleiben immer. */
const MIN_AREA = 25;
const WIDTH = 1000;
/** Länder unter dieser Fläche (Einheiten²) gelten als klein (größere Tippfläche). */
const SMALL_AREA = 7000;
const PAD = 8;

// ISO 3166-2 → Region-ID und Namen (wie in den Lehrplänen, src/curriculum/lehrplaene/)
const STATES = {
  'DE-BW': ['baden-wuerttemberg', 'Baden-Württemberg', 'Baden-Württemberg'],
  'DE-BY': ['bayern', 'Bayern', 'Bavaria'],
  'DE-BE': ['berlin', 'Berlin', 'Berlin'],
  'DE-BB': ['brandenburg', 'Brandenburg', 'Brandenburg'],
  'DE-HB': ['bremen', 'Bremen', 'Bremen'],
  'DE-HH': ['hamburg', 'Hamburg', 'Hamburg'],
  'DE-HE': ['hessen', 'Hessen', 'Hesse'],
  'DE-MV': ['mecklenburg-vorpommern', 'Mecklenburg-Vorpommern', 'Mecklenburg-Western Pomerania'],
  'DE-NI': ['niedersachsen', 'Niedersachsen', 'Lower Saxony'],
  'DE-NW': ['nordrhein-westfalen', 'Nordrhein-Westfalen', 'North Rhine-Westphalia'],
  'DE-RP': ['rheinland-pfalz', 'Rheinland-Pfalz', 'Rhineland-Palatinate'],
  'DE-SL': ['saarland', 'Saarland', 'Saarland'],
  'DE-SN': ['sachsen', 'Sachsen', 'Saxony'],
  'DE-ST': ['sachsen-anhalt', 'Sachsen-Anhalt', 'Saxony-Anhalt'],
  'DE-SH': ['schleswig-holstein', 'Schleswig-Holstein', 'Schleswig-Holstein'],
  'DE-TH': ['thueringen', 'Thüringen', 'Thuringia'],
};

const file = process.argv[2];
if (!file) {
  console.error('Aufruf: node scripts/germany-map.mjs <ne_10m_admin_1_states_provinces.geojson>');
  process.exit(1);
}
const geo = JSON.parse(readFileSync(file, 'utf8'));
const features = geo.features.filter((f) => f.properties?.adm0_a3 === 'DEU');
if (features.length !== 16) throw new Error(`Erwartet 16 Länder, gefunden ${features.length}`);

// ---------- Projektion ----------
const merc = ([lon, lat]) => [lon, (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI];
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
for (const f of features) {
  for (const poly of polygonsOf(f.geometry)) {
    for (const [x, y] of poly[0].map(merc)) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
  }
}
const scale = (WIDTH - 2 * PAD) / (maxX - minX);
const HEIGHT = Math.ceil((maxY - minY) * scale + 2 * PAD);
const project = (p) => {
  const [x, y] = merc(p);
  return [PAD + (x - minX) * scale, PAD + (maxY - y) * scale];
};

function polygonsOf(g) {
  if (g.type === 'Polygon') return [g.coordinates];
  if (g.type === 'MultiPolygon') return g.coordinates;
  throw new Error(`Unbekannte Geometrie ${g.type}`);
}

// ---------- Ringe sammeln (Schlüssel = Originalkoordinate) ----------
const key = (p) => `${p[0]},${p[1]}`;
const rings = []; // { state, poly, hole, keys, pts }
for (const f of features) {
  const iso = f.properties.iso_3166_2;
  if (!STATES[iso]) throw new Error(`Unbekannter ISO-Code ${iso}`);
  polygonsOf(f.geometry).forEach((poly, pi) => {
    poly.forEach((ring, ri) => {
      const r = ring.slice(0, -1); // geschlossener Ring: letzter Punkt = erster
      const keys = [];
      const pts = [];
      for (const p of r) {
        const k = key(p);
        if (keys.length && keys[keys.length - 1] === k) continue;
        keys.push(k);
        pts.push(project(p));
      }
      rings.push({ iso, poly: pi, hole: ri > 0, keys, pts });
    });
  });
}

// Zu welchen Ringen gehört jeder Punkt?
const owners = new Map();
rings.forEach((r, i) => {
  for (const k of r.keys) {
    if (!owners.has(k)) owners.set(k, new Set());
    owners.get(k).add(i);
  }
});
const sig = (k) => [...owners.get(k)].sort((a, b) => a - b).join('|');

// Knotenpunkte: Wechsel der Nachbarschaft entlang eines Rings
const junction = new Set();
for (const r of rings) {
  const n = r.keys.length;
  for (let i = 0; i < n; i++) {
    const k = r.keys[i];
    const s = sig(k);
    if (owners.get(k).size >= 3 || s !== sig(r.keys[(i - 1 + n) % n]) || s !== sig(r.keys[(i + 1) % n])) junction.add(k);
  }
}

// ---------- Douglas-Peucker ----------
function dp(pts, tol) {
  if (pts.length <= 2) return pts.slice();
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let best = -1, bestD = tol;
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) {
      const [px, py] = pts[i];
      const d = len === 0 ? Math.hypot(px - ax, py - ay) : Math.abs(dy * px - dx * py + bx * ay - by * ax) / len;
      if (d > bestD) { bestD = d; best = i; }
    }
    if (best >= 0) {
      keep[best] = 1;
      stack.push([a, best], [best, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

// Gemeinsame Bögen nur einmal vereinfachen (kanonische Richtung)
const arcCache = new Map();
function simplifyArc(keys, pts) {
  const fwd = keys.join(';');
  const rev = [...keys].reverse().join(';');
  const reversed = rev < fwd;
  const id = reversed ? rev : fwd;
  if (!arcCache.has(id)) arcCache.set(id, dp(reversed ? [...pts].reverse() : pts, TOLERANCE));
  const out = arcCache.get(id);
  return reversed ? [...out].reverse() : out;
}

function simplifyRing(r) {
  const n = r.keys.length;
  const starts = [];
  for (let i = 0; i < n; i++) if (junction.has(r.keys[i])) starts.push(i);
  if (starts.length === 0) {
    // Ring ohne Knoten (Insel oder Enklave wie Berlin): beim kleinsten Schlüssel
    // beginnen, in zwei Bögen teilen und diese wie gemeinsame Bögen behandeln.
    let s = 0;
    for (let i = 1; i < n; i++) if (r.keys[i] < r.keys[s]) s = i;
    const half = (s + Math.floor(n / 2)) % n;
    starts.push(s, half);
    starts.sort((a, b) => a - b);
  }
  const out = [];
  for (let j = 0; j < starts.length; j++) {
    const a = starts[j];
    const b = starts[(j + 1) % starts.length];
    const len = ((b - a + n) % n) || n;
    const ks = [], ps = [];
    for (let i = 0; i <= len; i++) {
      ks.push(r.keys[(a + i) % n]);
      ps.push(r.pts[(a + i) % n]);
    }
    const arc = simplifyArc(ks, ps);
    out.push(...arc.slice(0, -1));
  }
  return out;
}

const area = (pts) => {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    s += x1 * y2 - x2 * y1;
  }
  return s / 2;
};

// ---------- Pfade schreiben ----------
const round = (v) => Math.round(v);
const regions = [];
for (const iso of Object.keys(STATES)) {
  const [id, de, en] = STATES[iso];
  const own = rings.filter((r) => r.iso === iso);
  const outerAreas = own.filter((r) => !r.hole).map((r) => Math.abs(area(r.pts)));
  const biggest = Math.max(...outerAreas);
  let d = '';
  const outer = []; // [Fläche, Schwerpunkt] je Teil
  let parts = 0;
  for (const r of own) {
    const raw = Math.abs(area(r.pts));
    // Hauptteil, Bremerhaven (zweiter Teil von Bremen) und große Löcher (Berlin) bleiben
    if (raw < MIN_AREA && raw !== biggest) continue;
    const pts = simplifyRing(r).map(([x, y]) => [round(x), round(y)]);
    const clean = pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
    if (clean.length < 3) continue;
    let [px, py] = clean[0];
    d += `M${px} ${py}`;
    let cmd = '';
    for (const [x, y] of clean.slice(1)) {
      const dx = x - px, dy = y - py;
      if (dx === 0 && dy === 0) continue;
      d += cmd === 'l' ? sep(dx) : 'l' + dx;
      d += sep(dy);
      cmd = 'l';
      px = x; py = y;
    }
    d += 'z';
    if (!r.hole) {
      parts++;
      outer.push([Math.abs(area(clean)), centroid(clean).map(Math.round)]);
    }
  }
  outer.sort((a, b) => b[0] - a[0]);
  const total = outer.reduce((sum, [a]) => sum + a, 0);
  // Schwerpunkt des größten Teils (für Namensschild und Pfeiltasten); bei kleinen
  // Ländern zusätzlich die Schwerpunkte aller Teile (Tippflächen, z. B. Bremerhaven)
  const [cx, cy] = outer[0][1];
  const spots = total < SMALL_AREA ? outer.map(([, c]) => c) : undefined;
  regions.push({ id, name: { de, en }, d, cx, cy, spots, parts });
}

// Zahl mit Trennzeichen: ein Minus trennt von selbst, sonst ein Leerzeichen
function sep(v) {
  return v < 0 ? String(v) : ' ' + v;
}

function centroid(pts) {
  let a = 0, x = 0, y = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    const c = x1 * y2 - x2 * y1;
    a += c; x += (x1 + x2) * c; y += (y1 + y2) * c;
  }
  return [x / (3 * a), y / (3 * a)];
}

const body = regions
  .map((r) => {
    const spots = r.spots ? ` spots: ${JSON.stringify(r.spots)},` : '';
    return `  { id: '${r.id}', name: { de: '${r.name.de}', en: '${r.name.en}' }, cx: ${r.cx}, cy: ${r.cy},${spots} d: '${r.d}' },`;
  })
  .join('\n');
const ts = `/**
 * Umrisse der 16 Länder für die Bundesland-Karte (RegionMap.astro).
 *
 * Erzeugt von scripts/germany-map.mjs aus Natural Earth „Admin 1 – States,
 * Provinces“ 1:10m (gemeinfrei, https://www.naturalearthdata.com/), Mercator,
 * vereinfacht (Toleranz ${TOLERANCE} von ${WIDTH} Einheiten, gemeinsame Grenzen
 * lückenlos). Nicht von Hand ändern, sondern das Skript erneut ausführen.
 *
 * \`id\` = Region-ID wie in regionIds() (src/lib/region.ts); \`cx\`/\`cy\` = Schwerpunkt
 * des größten Teils; \`spots\` = Schwerpunkte aller Teile, nur bei kleinen Ländern.
 */

export interface MapRegion {
  id: string;
  name: { de: string; en: string };
  cx: number;
  cy: number;
  spots?: [number, number][];
  d: string;
}

export const MAP_WIDTH = ${WIDTH};
export const MAP_HEIGHT = ${HEIGHT};

export const GERMANY_MAP: MapRegion[] = [
${body}
];
`;
writeFileSync(OUT, ts);
const bytes = Buffer.byteLength(ts);
console.log(`${OUT}: ${(bytes / 1024).toFixed(1)} KB, ${MAP_WIDTH_LOG()}`);
for (const r of regions) console.log(`  ${r.id.padEnd(24)} ${String(r.d.length).padStart(6)} Zeichen, ${r.parts} Teil(e)`);
function MAP_WIDTH_LOG() {
  return `${WIDTH}×${HEIGHT}, Bögen ${arcCache.size}, Knoten ${junction.size}`;
}
