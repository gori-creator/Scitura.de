/** Ansicht „Längen vergleichen“: Müller-Lyer, Ponzo, senkrecht und waagerecht. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, chip, footer, line, panel, paragraph, text, titleRow, veilCard, L, type Base, type Message, type View } from './common';
import { BASE_MM, measureSet, type LengthFig, type Pt } from './model';
import { drawTiles, type ImageKey } from './tiles';

export interface LengthState {
  fig: LengthFig;
  /** eingestellte Länge in Prozent der Vergleichsstrecke */
  percent: number;
  reveal: boolean;
}

const TITLES: Record<LengthFig, { de: string; en: string }> = {
  mueller: L('Müller-Lyer: Pfeile an den Enden', 'Müller-Lyer: arrows at the ends'),
  ponzo: L('Ponzo: Schienen und Balken', 'Ponzo: rails and bars'),
  senkrecht: L('Senkrecht und waagerecht', 'Vertical and horizontal'),
};
const TILES: Record<LengthFig, [ImageKey, ImageKey]> = {
  mueller: ['lineal', 'bleistift'],
  ponzo: ['schienen', 'bahnsteig'],
  senkrecht: ['holz', 'lineal'],
};
/** Namen der beiden verglichenen Strecken. */
export const lengthNames = (b: Base, fig: LengthFig): [string, string] =>
  fig === 'mueller'
    ? [b.say('A: Spitzen nach außen', 'A: heads pointing out'), b.say('B: Spitzen nach innen', 'B: heads pointing in')]
    : fig === 'ponzo'
      ? [b.say('A: unterer Balken', 'A: lower bar'), b.say('B: oberer Balken', 'B: upper bar')]
      : [b.say('A: waagerecht', 'A: horizontal'), b.say('B: senkrecht', 'B: vertical')];

export function lengthMessage(b: Base, s: LengthState): Message {
  if (b.veiled) return { text: b.say('Stelle B so ein, dass B für dich genau so lang aussieht wie A. Dann miss nach.', 'Set B so that it looks exactly as long as A to you. Then measure.'), tone: 'info' };
  if (!s.reveal) return { text: b.say('Stelle B so ein, dass beide gleich lang aussehen. Dann „Nachmessen“ einschalten.', 'Set B so that both look equally long. Then switch on “Measure”.'), tone: 'info' };
  const m = measureSet(s.percent);
  if (m.percent === 0) return { text: b.say('Beide Strecken sind genau gleich lang. Sieht B trotzdem anders aus, täuscht dich dein Auge.', 'Both segments are exactly the same length. If B still looks different, your eye is fooled.'), tone: 'ok' };
  return {
    text: b.say(
      `Du hast B ${b.fmt.num(Math.abs(m.diff), 1)} mm ${m.diff > 0 ? 'länger' : 'kürzer'} als A eingestellt (${b.fmt.num(Math.abs(m.percent), 0)} %). Erst bei 100 % sind sie gleich.`,
      `You set B ${b.fmt.num(Math.abs(m.diff), 1)} mm ${m.diff > 0 ? 'longer' : 'shorter'} than A (${b.fmt.num(Math.abs(m.percent), 0)} %). Only at 100 % are they equal.`,
    ),
    tone: 'no',
  };
}

export function lengthResult(b: Base, s: LengthState): string | null {
  const m = measureSet(s.percent);
  const sign = m.diff > 0 ? '+' : m.diff < 0 ? '−' : '±';
  return `A = ${b.fmt.fixed(m.ref, 1)} mm, B = ${b.fmt.fixed(m.set, 1)} mm, ${b.say('Abweichung', 'deviation')} ${sign}${b.fmt.fixed(Math.abs(m.diff), 1)} mm (${sign}${b.fmt.fixed(Math.abs(m.percent), 0)} %)`;
}

/** Figur im Feld 200 × 130 (mm der Zeichnung). */
function figure(v: View, r: Rect, s: LengthState): void {
  const th = v.th;
  const set = (BASE_MM * s.percent) / 100;
  const k = Math.min(r.w / 200, r.h / 130);
  const ox = r.x + (r.w - 200 * k) / 2;
  const oy = r.y + (r.h - 130 * k) / 2;
  const P = (x: number, y: number): Pt => [ox + x * k, oy + y * k];
  const lw = Math.max(2.5, 1.2 * k);
  const reveal = s.reveal && !v.veiled;
  const colA = reveal ? th.series[0]! : th.text;
  const colB = reveal ? th.series[1]! : th.text;
  const seg = (a: Pt, b: Pt, c: string, w = lw) => line(v, a, b, c, w);
  const label = (s: string, x: number, y: number, col: string) => chip(v, s, ox + x * k, oy + y * k, { size: 14, weight: 700, color: col });
  if (s.fig === 'mueller') {
    const h = 12;
    const d = h * Math.SQRT1_2;
    const row = (len: number, y: number, outward: boolean, col: string, name: string) => {
      const x1 = 100 - len / 2;
      const x2 = 100 + len / 2;
      seg(P(x1, y), P(x2, y), col);
      const dir = outward ? -1 : 1;
      for (const [x, side] of [[x1, 1], [x2, -1]] as const) {
        seg(P(x, y), P(x + side * dir * d, y - d), th.text);
        seg(P(x, y), P(x + side * dir * d, y + d), th.text);
      }
      label(name, x1 - (outward ? d : 0) - 10, y, col);
    };
    // A hat die Spitzen nach außen zeigend (Schenkel nach innen), B umgekehrt
    row(BASE_MM, 40, false, colA, 'A');
    row(set, 90, true, colB, 'B');
  } else if (s.fig === 'ponzo') {
    for (const [x0, x1] of [[34, 88], [166, 112]] as const) seg(P(x0, 128), P(x1, 4), withAlpha(th.text, 0.75), lw * 1.2);
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      const y = 4 + 124 * t * t;
      const half = 12 + 54 * t * t;
      seg(P(100 - half, y), P(100 + half, y), withAlpha(th.muted, 0.35), Math.max(1.5, lw * 0.6));
    }
    const bar = (len: number, y: number, col: string, name: string) => {
      seg(P(100 - len / 2, y), P(100 + len / 2, y), col, lw * 3);
      // Beschriftung links außerhalb von Balken und linker Schiene
      const rail = 34 + (54 * (128 - y)) / 124;
      label(name, Math.min(100 - len / 2, rail) - 9, y, col);
    };
    bar(BASE_MM, 102, reveal ? th.series[0]! : th.series[3]!, 'A');
    bar(set, 34, reveal ? th.series[1]! : th.series[3]!, 'B');
  } else {
    seg(P(100 - BASE_MM / 2, 122), P(100 + BASE_MM / 2, 122), colA, lw * 1.6);
    seg(P(100, 122), P(100, 122 - set), colB, lw * 1.6);
    label('A', 100 - BASE_MM / 2 - 10, 122, colA);
    label('B', 100 + 10, 122 - set / 2, colB);
  }
}

/** Zwei Messbalken mit gemeinsamem Anfang und Millimeterskala. */
function ruler(v: View, r: Rect, s: LengthState): void {
  if (v.veiled) return veilCard(v, r);
  const th = v.th;
  panel(v, r, 0.035);
  if (!s.reveal) {
    paragraph(v, v.say('Zum Nachmessen den Schalter „Nachmessen“ einschalten.', 'Switch on “Measure” to check with the ruler.'), r.x + 8, r.y + 3, r.w - 16, { size: 12.5, color: th.muted, align: 'center' });
    return;
  }
  const m = measureSet(s.percent);
  const [na, nb] = lengthNames(v, s.fig);
  const x0 = r.x + 14;
  const mm = (r.w - 28) / 110;
  const rows: [string, number, string][] = [
    [na, m.ref, th.series[0]!],
    [nb, m.set, th.series[1]!],
  ];
  const step = Math.min(34, (r.h - 40) / 2);
  rows.forEach(([name, len, col], i) => {
    const y = r.y + 6 + i * step;
    text(v, `${name}: ${v.fmt.fixed(len, 1)} mm`, x0, y + 13, { size: 12.5, weight: 700, color: col });
    v.g.fillStyle = col;
    v.g.fillRect(x0, y + 18, len * mm, 8);
  });
  const ya = r.y + r.h - 22;
  line(v, [x0, ya], [x0 + 110 * mm, ya], th.text, 1.3);
  for (let t = 0; t <= 110; t += 10) {
    line(v, [x0 + t * mm, ya], [x0 + t * mm, ya + (t % 50 ? 5 : 8)], th.text, 1);
    if (t % 20 === 0) text(v, String(t), x0 + t * mm, ya + 19, { size: 11.5, color: th.muted, align: 'center' });
  }
  line(v, [x0 + m.ref * mm, r.y + 8], [x0 + m.ref * mm, ya], th.muted, 1.2, [4, 4]);
}

export function drawLengths(v: View, r: Rect, s: LengthState): void {
  const bottom = footer(v, r, lengthMessage(v, s));
  titleRow(v, TITLES[s.fig][v.lang], r.w);
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, TILES[s.fig]);
  const m = a.main;
  const rh = s.reveal && !v.veiled ? Math.min(128, m.h * 0.36) : v.veiled ? Math.min(100, m.h * 0.3) : v.compact ? 42 : 30;
  figure(v, { x: m.x, y: m.y, w: m.w, h: m.h - rh - 8 }, s);
  ruler(v, { x: m.x, y: m.y + m.h - rh, w: m.w, h: rh }, s);
}
