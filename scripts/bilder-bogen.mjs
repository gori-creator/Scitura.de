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

/** Zelle freistellen: Hintergrundfarbe zu Transparenz, Farbsaum entfernen */
export function cutOut(data, key, strength) {
  const out = Buffer.from(data);
  const high = strength * 0.85;
  const low = strength * 0.12;
  for (let i = 0; i < out.length; i += 4) {
    const k = keyness(key, out[i], out[i + 1], out[i + 2]);
    if (k <= low) continue;
    out[i + 3] = k >= high ? 0 : Math.round((255 * (high - k)) / (high - low));
    if (key === 'green') out[i + 1] -= k;
    else {
      out[i] -= k;
      out[i + 2] -= k;
    }
  }
  return out;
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
  const cw = Math.floor(meta.width / cols);
  const ch = Math.floor(meta.height / rows);
  for (const [i, cell] of sheet.cells.entries()) {
    const area = { left: (i % cols) * cw, top: Math.floor(i / cols) * ch, width: cw, height: ch };
    const raw = await sharp(source).ensureAlpha().extract(area).raw().toBuffer();
    // Hintergrundfarbe an den vier Ecken messen
    const corners = [0, cw - 1, (ch - 1) * cw, ch * cw - 1].map((p) => keyness(key, raw[p * 4], raw[p * 4 + 1], raw[p * 4 + 2])).sort((a, b) => a - b);
    const strength = corners[1];
    if (strength < 90) {
      warnings.push(`Feld ${i + 1} (${cell.name}): Hintergrund ist nicht einfarbig`);
      continue;
    }
    const cut = cutOut(raw, key, strength);
    const box = bounds(cut, cw, ch);
    if (!box) {
      warnings.push(`Feld ${i + 1} (${cell.name}): leer`);
      continue;
    }
    if (box.left === 0 || box.top === 0 || box.left + box.width === cw || box.top + box.height === ch) warnings.push(`Feld ${i + 1} (${cell.name}): berührt den Rand des Felds`);
    const px = { raw: { width: cw, height: ch, channels: 4 } };
    for (const t of cell.targets) {
      let image;
      if (sheet.kind === 'foto') {
        // Foto im Feld: etwas nach innen, damit kein farbiger Rand bleibt
        const inset = 6;
        const inner = { left: box.left + inset, top: box.top + inset, width: Math.max(1, box.width - 2 * inset), height: Math.max(1, box.height - 2 * inset) };
        const part = await sharp(raw, px).extract(inner).png().toBuffer();
        image = sharp(part).removeAlpha().resize(t.w, t.h, { fit: 'cover' });
      } else {
        const part = await sharp(cut, px).extract(box).png().toBuffer();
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
