/** Ansicht „Hörschutz“: Lärmquelle, Tagesdosis und Haarzellen vorher und nachher. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, meter, paragraph, photo, plate, split, T, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { allowedMinutes, damageShown, dose, heardLevel, LEVEL, SOURCES, type Source } from './model';
import { SOURCE } from './names';

export interface SchutzState {
  q: Source;
  min: number;
  plugs: boolean;
  phase: number;
}

/** „8 Std.“, „15 min“, „2 Std. 30 min“ */
export function duration(min: number, lang: 'de' | 'en'): string {
  if (min < 1) return lang === 'de' ? `${Math.round(min * 60)} s` : `${Math.round(min * 60)} s`;
  if (min > 24 * 60) return lang === 'de' ? 'mehr als 24 Std.' : 'more than 24 h';
  const m = Math.round(min);
  const h = Math.floor(m / 60);
  const hh = lang === 'de' ? `${h} Std.` : `${h} h`;
  return h === 0 ? `${m} min` : m % 60 === 0 ? hh : `${hh} ${m % 60} min`;
}

const PIC: Record<Source, string | null> = { gespraech: null, strasse: null, kopfhoerer: 'kopfhoerer', konzert: 'boxen', hammer: 'hammer' };

/** Ersatz für fehlende Fotos und Quellen ohne Foto */
function sketch(v: PanelView, q: Source, r: Rect): void {
  const g = v.g;
  const s = Math.min(r.w, r.h) / 140;
  g.save();
  g.translate(r.x + r.w / 2, r.y + r.h / 2);
  g.scale(s, s);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const main = v.th.series[0]!;
  g.fillStyle = main;
  g.strokeStyle = main;
  g.lineWidth = 5;
  if (q === 'gespraech') {
    for (const [x, y, w, h, col] of [
      [-46, -34, 56, 38, v.th.series[0]!],
      [-8, -2, 54, 36, v.th.series[2]!],
    ] as const) {
      roundRect(g, x, y, w, h, 12);
      g.fillStyle = withAlpha(col, 0.35);
      g.fill();
      g.strokeStyle = col;
      g.stroke();
      g.fillStyle = col;
      for (const dx of [-12, 0, 12]) {
        g.beginPath();
        g.arc(x + w / 2 + dx, y + h / 2, 3.5, 0, 2 * Math.PI);
        g.fill();
      }
    }
  } else if (q === 'strasse') {
    roundRect(g, -44, -6, 88, 28, 10);
    g.fill();
    roundRect(g, -26, -28, 48, 30, 12);
    g.fill();
    g.fillStyle = v.th.text;
    for (const x of [-26, 26]) {
      g.beginPath();
      g.arc(x, 24, 10, 0, 2 * Math.PI);
      g.fill();
    }
  } else if (q === 'kopfhoerer') {
    g.beginPath();
    g.arc(0, 4, 34, Math.PI, 2 * Math.PI);
    g.stroke();
    for (const x of [-42, 24]) {
      roundRect(g, x, 0, 18, 34, 8);
      g.fill();
    }
  } else if (q === 'konzert') {
    for (const y of [-44, -2]) {
      roundRect(g, -24, y, 48, 40, 5);
      g.fillStyle = v.th.muted;
      g.fill();
      g.beginPath();
      g.arc(0, y + 20, 13, 0, 2 * Math.PI);
      g.fillStyle = v.th.text;
      g.fill();
    }
  } else {
    roundRect(g, -14, -34, 28, 46, 6);
    g.fill();
    g.beginPath();
    g.moveTo(-34, -34);
    g.lineTo(34, -34);
    g.moveTo(0, 12);
    g.lineTo(0, 44);
    g.stroke();
  }
  g.restore();
}

function source(v: PanelView, r: Rect, s: SchutzState): void {
  card(v, r, v.th.series[3]!);
  clipTo(v, r, () => {
    const y = cardTitle(v, r, T(v, 'Lärmquelle', 'Noise source'), v.th.series[3]!);
    const cols = r.w > 420 ? 5 : 3;
    const rows = Math.ceil(SOURCES.length / cols) + (cols === 3 ? 0 : 1);
    const chipsH = rows * 36;
    const box = { x: r.x + 14, y: y + 2, w: r.w - 28, h: r.y + r.h - y - chipsH - 46 };
    const pic = PIC[s.q];
    const protect = s.plugs ? Math.min(box.w * 0.34, box.h * 0.7) : 0;
    const main = { ...box, w: box.w - protect };
    if (!pic || !photo(v, pic, main)) sketch(v, s.q, main);
    if (s.plugs) {
      const side = { x: box.x + box.w - protect, y: box.y + box.h * 0.08, w: protect, h: box.h * 0.42 };
      if (!photo(v, 'kapsel', side)) sketch(v, 'kopfhoerer', side);
      photo(v, 'stoepsel', { ...side, y: box.y + box.h * 0.55, h: box.h * 0.36 });
    }
    const db = LEVEL[s.q];
    const text = `${SOURCE[s.q][v.lang]}: ${db} dB`;
    plate(v, { x: r.x + 14, y: box.y + box.h + 6, w: r.w - 28, h: 28 }, text, v.th.series[3]!, 14, true);
    const top = r.y + r.h - chipsH - 6;
    const n = SOURCES.length;
    const bw = (r.w - 24 - (cols - 1) * 6) / cols;
    SOURCES.forEach((q, i) => {
      const rect = { x: r.x + 12 + (i % cols) * (bw + 6), y: top + Math.floor(i / cols) * 36, w: bw, h: 31 };
      chip(v, rect, SOURCE[q][v.lang], q === s.q, v.th.series[3]!, 12.5);
      v.hit(`q-${q}`, rect, SOURCE[q][v.lang]);
    });
    // letzter Platz: Gehörschutz an oder aus
    const k = n;
    const free = cols === 3 ? 1 : cols;
    const rect = { x: r.x + 12 + (cols === 3 ? (k % cols) * (bw + 6) : 0), y: top + (cols === 3 ? Math.floor(k / cols) : 1) * 36, w: cols === 3 ? bw * free : r.w - 24, h: 31 };
    const name = cols === 3 ? T(v, 'Schutz', 'Protection') : s.plugs ? T(v, 'Gehörschutz getragen', 'Wearing hearing protection') : T(v, 'Ohne Gehörschutz', 'Without hearing protection');
    chip(v, rect, name, s.plugs, v.th.series[2]!, 13);
    v.hit('plug', rect, T(v, 'Gehörschutz', 'Hearing protection'));
  });
}

/** Reihe Haarzellen; `lost` 0 bis 1 zeigt geschädigte */
function cells(v: PanelView, x: number, y: number, w: number, h: number, lost: number, name: string): void {
  const g = v.g;
  label(v, name, x, y + 6, { size: 12.5, weight: 700 });
  const n = Math.max(8, Math.floor(w / 15));
  const ch = h - 22;
  for (let i = 0; i < n; i++) {
    // feste Reihenfolge, in der Zellen Schaden nehmen
    const gone = ((i * 7 + 3) % n) / n < lost;
    const cx = x + ((i + 0.5) * w) / n;
    const base = y + h;
    roundRect(g, cx - 5, base - ch * 0.55, 10, ch * 0.55, 4);
    g.fillStyle = gone ? withAlpha(v.th.muted, 0.35) : mixColor(v.th.series[0]!, v.th.dark ? '#111827' : '#ffffff', 0.25);
    g.fill();
    g.strokeStyle = gone ? v.th.series[1]! : v.th.series[0]!;
    g.lineWidth = 1.6;
    g.lineCap = 'round';
    g.beginPath();
    for (const dx of [-3, 0, 3]) {
      g.moveTo(cx + dx, base - ch * 0.55);
      if (gone) g.lineTo(cx + dx + 5, base - ch * 0.58 - ch * 0.06 * (dx + 3) / 6);
      else g.lineTo(cx + dx * 1.25, base - ch * (0.88 + 0.04 * (dx + 3) / 3));
    }
    g.stroke();
  }
}

function result(v: PanelView, r: Rect, s: SchutzState): void {
  card(v, r, v.th.series[1]!);
  clipTo(v, r, () => {
    let y = cardTitle(v, r, T(v, 'Tagesdosis', 'Daily dose'), v.th.series[1]!);
    const x = r.x + 14;
    const w = r.w - 28;
    const db = heardLevel(s.q, s.plugs);
    const d = dose(db, s.min);
    const over = d > 1;
    const col = over ? v.th.series[1]! : v.th.series[2]!;
    const a = T(v, `Am Ohr: ${db} dB · Dauer: ${duration(s.min, v.lang)}`, `At the ear: ${db} dB · duration: ${duration(s.min, v.lang)}`);
    y += paragraph(v, a, x, y, w, { size: 13.5 }) + 4;
    const pct = d > 10 ? `${v.fmt.num(d, 0)} ×` : `${v.fmt.num(d * 100, 0)} %`;
    meter(v, x, y, w, T(v, 'von der Grenze', 'of the limit'), pct, v.hide ? null : d, col);
    y += 34;
    const allow = v.hide ? '?' : duration(allowedMinutes(db), v.lang);
    const b = T(v, `Grenze erreicht nach: ${allow}`, `Limit reached after: ${allow}`);
    label(v, b, x, y + 9, { size: fit(v, b, 14.5, w, 700), weight: 700 });
    y += 24;
    const rest = r.y + r.h - y - 8;
    const h = Math.max(48, Math.min(70, (rest - 40) / 2));
    cells(v, x, y, w, h, 0, T(v, 'Haarzellen vorher', 'Hair cells before'));
    y += h + 8;
    cells(v, x, y, w, h, v.hide ? 0 : damageShown(d), v.hide ? T(v, 'nachher: ?', 'after: ?') : T(v, 'nach vielen solchen Tagen', 'after many such days'));
    y += h + 10;
    const note = v.hide
      ? ''
      : over
        ? T(v, 'Zu viel, auch ohne Schmerz. Haarzellen wachsen nicht nach. Nur ein Schaubild.', 'Too much, even without pain. Hair cells do not grow back. Sketch only.')
        : T(v, 'Unter der Grenze. Pausen in Ruhe tun dem Gehör gut.', 'Below the limit. Quiet breaks are good for hearing.');
    if (r.y + r.h - y > 16) paragraph(v, note, x, y, w, { size: 13, color: v.th.muted, maxH: r.y + r.h - y - 6 });
  });
}

export function drawSchutz(v: PanelView, r: Rect, s: SchutzState): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.51);
  source(v, a, s);
  result(v, b, s);
}
