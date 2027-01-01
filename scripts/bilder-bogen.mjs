/**
 * Schneidet Bildbögen aus docs/bilder-pakete/ in einzelne Dateien.
 *
 *   node scripts/bilder-bogen.mjs P01-A bogen.png   Bogen schneiden, freistellen, als WebP ablegen
 *   node scripts/bilder-bogen.mjs --stand           zeigt je Paket, welche Bögen noch fehlen
 *   node scripts/bilder-bogen.mjs --stand P01       dasselbe für ein Paket
 *
 * Ablage: incoming/<simulation>/<datei>.webp, Titelbilder incoming/vorschau/<simulation>.webp.
 * Der einfarbige Hintergrund (Grün oder Magenta) wird durchsichtig gerechnet.
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const LIST = 'docs/bilder-pakete/pakete.json';
/** Anteil des Zielbilds, den ein freigestellter Gegenstand füllt */
const FILL = 0.92;

/** Wie stark ein Pixel der Hintergrundfarbe gleicht (0 = gar nicht) */
const keyness = (key, r, g, b) => (key === 'green' ? g - Math.max(r, b) : Math.min(r, b) - g);

/**
 * Freistellen: Hintergrundfarbe zu Transparenz. Durchscheinende Stellen (Glas, Nebel, Kanten) sind eine
 * Mischung aus Motiv und Hintergrund; der Hintergrundanteil wird herausgerechnet, damit kein Farbstich bleibt.
 */
export function cutOut(data, key, strength, back) {
  const out = Buffer.from(data);
  const high = strength * 0.9;
  const low = strength * 0.1;
  for (let i = 0; i < out.length; i += 4) {
    const k = keyness(key, out[i], out[i + 1], out[i + 2]);
    if (k >= high) {
      out[i + 3] = 0;
      continue;
    }
    if (k > low) {
      const alpha = (high - k) / (high - low);
      out[i + 3] = Math.round(255 * alpha);
      for (let c = 0; c < 3; c++) out[i + c] = Math.max(0, Math.min(255, Math.round((data[i + c] - (1 - alpha) * back[c]) / alpha)));
    }
    // Rest des Farbstichs entfernen
    const rest = Math.max(0, keyness(key, out[i], out[i + 1], out[i + 2]));
    if (key === 'green') out[i + 1] -= rest;
    else {
      out[i] -= rest;
      out[i + 2] -= rest;
    }
    // sehr durchsichtige Stellen sind fast nur Rauschen: entfärben
    if (out[i + 3] < 150 && out[i + 3] > 0) {
      const grey = Math.round(0.3 * out[i] + 0.59 * out[i + 1] + 0.11 * out[i + 2]);
      const t = 1 - out[i + 3] / 150;
      for (let c = 0; c < 3; c++) out[i + c] = Math.round(out[i + c] * (1 - t) + grey * t);
    }
  }
  return out;
}

/**
 * Freistellen für Motive, in denen die Hintergrundfarbe selbst vorkommt (z. B. grüne Flüssigkeit): Nur
 * Hintergrund, der vom Bildrand aus erreichbar ist, wird durchsichtig, dazu ein schmaler Saum daran.
 */
export function cutOutProtected(data, key, strength, back, w, h, width = 3) {
  const plain = cutOut(data, key, strength, back);
  const near = new Int8Array(w * h).fill(-1);
  const queue = new Int32Array(w * h);
  let n = 0;
  let head = 0;
  const visit = (p, step) => {
    if (near[p] !== -1) return;
    const k = keyness(key, data[p * 4], data[p * 4 + 1], data[p * 4 + 2]);
    const next = step === 0 && k > strength * 0.7 ? 0 : step + 1;
    if (next > width) return;
    near[p] = next;
    queue[n++] = p;
  };
  for (let x = 0; x < w; x++) for (const p of [x, (h - 1) * w + x]) visit(p, 0);
  for (let y = 0; y < h; y++) for (const p of [y * w, y * w + w - 1]) visit(p, 0);
  while (head < n) {
    const p = queue[head++];
    const x = p % w;
    if (x > 0) visit(p - 1, near[p]);
    if (x < w - 1) visit(p + 1, near[p]);
    if (p >= w) visit(p - w, near[p]);
    if (p < (h - 1) * w) visit(p + w, near[p]);
  }
  const out = Buffer.from(data);
  for (let p = 0; p < w * h; p++) if (near[p] >= 0) plain.copy(out, p * 4, p * 4, p * 4 + 4);
  return out;
}

/**
 * Zusammenhängende Flächen den Feldern zuordnen: Ein Motiv gehört ganz zu dem Feld, in dem sein
 * Schwerpunkt liegt, auch wenn es etwas in das Nachbarfeld ragt. Liefert je Bildpunkt das Feld (oder -1).
 */
export function assignCells(data, w, h, cols, rows) {
  const cw = w / cols;
  const ch = h / rows;
  const label = new Int32Array(w * h).fill(-1);
  const owner = [];
  const overflow = [];
  const queue = new Int32Array(w * h);
  const solid = (p) => data[p * 4 + 3] > 40;
  for (let start = 0; start < w * h; start++) {
    if (label[start] !== -1 || !solid(start)) continue;
    const id = owner.length;
    let n = 0;
    let head = 0;
    let sx = 0;
    let sy = 0;
    const cells = new Map();
    queue[n++] = start;
    label[start] = id;
    while (head < n) {
      const p = queue[head++];
      const x = p % w;
      const y = (p - x) / w;
      sx += x;
      sy += y;
      const c = Math.min(rows - 1, Math.floor(y / ch)) * cols + Math.min(cols - 1, Math.floor(x / cw));
      cells.set(c, (cells.get(c) ?? 0) + 1);
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1])
        if (q >= 0 && label[q] === -1 && solid(q)) {
          label[q] = id;
          queue[n++] = q;
        }
    }
    const cell = Math.min(rows - 1, Math.floor(sy / n / ch)) * cols + Math.min(cols - 1, Math.floor(sx / n / cw));
    owner.push(cell);
    // mehr als ein Viertel in einem fremden Feld: wahrscheinlich sind zwei Motive verbunden
    for (const [c, count] of cells) if (c !== cell && count > n * 0.25 && n > 400) overflow.push([cell, c]);
  }
  return { cellOf: label.map((id) => (id < 0 ? -1 : owner[id])), overflow };
}

/** Kleinstes Rechteck um alle sichtbaren Pixel; einzelne Störpixel zählen nicht */
export function bounds(data, w, h) {
  const cols = new Uint32Array(w);
  const rows = new Uint32Array(h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 40) {
        cols[x]++;
        rows[y]++;
      }
  const first = (a) => a.findIndex((n) => n > 1);
  const last = (a) => a.length - 1 - [...a].reverse().findIndex((n) => n > 1);
  if (first(cols) < 0 || first(rows) < 0) return null;
  return { left: first(cols), top: first(rows), width: last(cols) - first(cols) + 1, height: last(rows) - first(rows) + 1 };
}

async function save(image, file) {
  mkdirSync(dirname(file), { recursive: true });
  for (const quality of [85, 75, 65]) {
    const buffer = await image.clone().webp({ quality }).toBuffer();
    if (buffer.length <= 300 * 1024 || quality === 65) {
      await sharp(buffer).toFile(file);
      return Math.round(buffer.length / 1024);
    }
  }
  return 0;
}

export async function cutSheet(sheet, source, root = '') {
  const warnings = [];
  const meta = await sharp(source).metadata();
  const { cols, rows, key } = sheet;
  if (sheet.kind === 'einzeln') {
    for (const t of sheet.cells[0].targets) {
      const kb = await save(sharp(source).removeAlpha().resize(t.w, t.h, { fit: 'cover' }), root + t.file);
      console.log(`  ${t.file} (${kb} KB)`);
    }
    return warnings;
  }
  const W = meta.width;
  const H = meta.height;
  const raw = await sharp(source).ensureAlpha().raw().toBuffer();
  // Hintergrundfarbe rundum am Bildrand messen (Mittelwert der Punkte, die der Farbe gleichen)
  const border = [];
  for (let x = 0; x < W; x += 4) border.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y += 4) border.push(y * W, y * W + W - 1);
  const match = border.map((p) => [raw[p * 4], raw[p * 4 + 1], raw[p * 4 + 2]]).filter(([r, g, b]) => keyness(key, r, g, b) > 90);
  if (match.length < border.length * 0.6) return ['Der Hintergrund ist nicht einfarbig. Nichts abgelegt.'];
  const back = [0, 1, 2].map((c) => match.reduce((sum, v) => sum + v[c], 0) / match.length);
  const strength = keyness(key, ...back);
  const cut = cutOut(raw, key, strength, back);
  const { cellOf, overflow } = assignCells(cut, W, H, cols, rows);
  const safe = sheet.cells.some((c) => c.keepKey) ? cutOutProtected(raw, key, strength, back, W, H) : null;
  const safeCells = safe && assignCells(safe, W, H, cols, rows).cellOf;
  const px = { raw: { width: W, height: H, channels: 4 } };
  for (const [i, cell] of sheet.cells.entries()) {
    const own = Buffer.from(cell.keepKey ? safe : cut);
    const owner = cell.keepKey ? safeCells : cellOf;
    for (let p = 0; p < W * H; p++) {
      const x = p % W;
      const y = (p - x) / W;
      const home = Math.min(rows - 1, Math.floor((y * rows) / H)) * cols + Math.min(cols - 1, Math.floor((x * cols) / W));
      // zarte Stellen ohne eigene Fläche bleiben in ihrem Feld
      if ((owner[p] === -1 ? home : owner[p]) !== i) own[p * 4 + 3] = 0;
    }
    const box = bounds(own, W, H);
    if (!box) {
      warnings.push(`Feld ${i + 1} (${cell.name}): leer`);
      continue;
    }
    if (overflow.some(([a, b]) => a === i || b === i)) {
      warnings.push(`Feld ${i + 1} (${cell.name}): ist mit dem Nachbarfeld verbunden, nicht abgelegt`);
      continue;
    }
    if (box.left === 0 || box.top === 0 || box.left + box.width === W || box.top + box.height === H) {
      warnings.push(`Feld ${i + 1} (${cell.name}): am Bildrand abgeschnitten, nicht abgelegt`);
      continue;
    }
    for (const t of cell.targets) {
      let image;
      if (sheet.kind === 'foto') {
        // Foto im Feld: etwas nach innen, damit kein farbiger Rand bleibt
        const inset = 6;
        const inner = { left: box.left + inset, top: box.top + inset, width: Math.max(1, box.width - 2 * inset), height: Math.max(1, box.height - 2 * inset) };
        const part = await sharp(raw, px).extract(inner).png().toBuffer();
        image = sharp(part).removeAlpha().resize(t.w, t.h, { fit: 'cover' });
      } else {
        const part = await sharp(own, px).extract(box).png().toBuffer();
        const object = await sharp(part).resize(Math.round(t.w * FILL), Math.round(t.h * FILL), { fit: 'inside' }).png().toBuffer();
        image = sharp({ create: { width: t.w, height: t.h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: object, gravity: 'centre' }]);
        image = sharp(await image.png().toBuffer());
      }
      const kb = await save(image, root + t.file);
      console.log(`  ${t.file} (${kb} KB)`);
    }
  }
  return warnings;
}

const readSheets = () => JSON.parse(readFileSync(LIST, 'utf8')).pakete;

function status(only) {
  let open = 0;
  for (const p of readSheets()) {
    if (only && p.id !== only) continue;
    const missing = p.sheets.filter((s) => !s.cells.every((c) => c.targets.every((t) => existsSync(t.file) || existsSync(t.final)))).map((s) => s.id);
    open += missing.length;
    console.log(`${p.id} ${p.title}: ${missing.length ? `offen ${missing.join(', ')}` : 'fertig'}`);
  }
  console.log(`Noch zu erzeugen: ${open}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [id, source] = process.argv.slice(2);
  if (id === '--stand') status(source);
  else {
    const sheet = readSheets()
      .flatMap((p) => p.sheets)
      .find((s) => s.id === id);
    if (!sheet || !source) {
      console.error('Aufruf: node scripts/bilder-bogen.mjs <Bogen, z. B. P01-A> <Bilddatei> oder --stand [Paket]');
      process.exit(1);
    }
    const warnings = await cutSheet(sheet, source);
    for (const w of warnings) console.warn(`  ACHTUNG ${w}`);
    if (warnings.length) process.exitCode = 2;
  }
}
