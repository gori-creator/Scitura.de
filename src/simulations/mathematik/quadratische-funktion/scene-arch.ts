/** Bogenbrücke: Der Bogen ist eine Parabel, die Stützen tragen die Fahrbahn. */
import { drawImageDimmed, roundRect, type Rect } from '../../../sim-core';
import { num, sumText } from '../../../sim-core/math';
import { cards, dot, head, line, split, tag, type View } from '../../../sim-core/math-view';
import { archA, archY, DECK } from './views';

export interface ArchScene {
  /** Pixel je Meter. */
  u: number;
  X: (x: number) => number;
  Y: (y: number) => number;
}

/** Tal mit Brücke, maßstäblich; x vom linken Fuß aus, y über den Füßen. */
export function paintArch(v: View, r: Rect, w: number, h: number, bus?: HTMLImageElement): ArchScene {
  const { g, th } = v;
  const dark = th.dark;
  const u = Math.min((r.w * 0.8) / w, (r.h - 64) / (h + DECK + 5));
  // Übrige Höhe teilen, damit die Brücke nicht am unteren Rand klebt
  const spare = Math.max(0, r.h - 64 - (h + DECK + 5) * u);
  const ground = r.y + r.h - 34 - spare * 0.4;
  const x0 = r.x + (r.w - w * u) / 2;
  const X = (x: number) => x0 + x * u;
  const Y = (y: number) => ground - y * u;
  const deck = Y(h + DECK);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  const sky = g.createLinearGradient(0, r.y, 0, ground);
  sky.addColorStop(0, dark ? '#152238' : '#bcdcf7');
  sky.addColorStop(1, dark ? '#24364f' : '#f1f8fd');
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  // ferne Hügel
  g.fillStyle = dark ? '#29433a' : '#cfe3c4';
  g.beginPath();
  g.moveTo(r.x, r.y + r.h);
  for (let px = 0; px <= r.w; px += 8) g.lineTo(r.x + px, ground - 16 - r.h * 0.09 * (1 + Math.sin(px / 90 + 1)));
  g.lineTo(r.x + r.w, r.y + r.h);
  g.fill();
  // Ufer links und rechts bis zur Fahrbahn, Fluss dazwischen
  g.fillStyle = dark ? '#365a3c' : '#9ccb84';
  for (const side of [-1, 1]) {
    const edge = side < 0 ? X(0) : X(w);
    const out = side < 0 ? r.x : r.x + r.w;
    g.beginPath();
    g.moveTo(out, deck);
    g.lineTo(edge + (out - edge) * 0.55, deck);
    g.quadraticCurveTo(edge + (out - edge) * 0.35, ground - 4, edge - side * 8, ground);
    g.lineTo(edge - side * 8, r.y + r.h);
    g.lineTo(out, r.y + r.h);
    g.fill();
  }
  g.fillStyle = dark ? '#1f4d74' : '#7db9e0';
  g.fillRect(X(0) + 8, ground + 4, w * u - 16, r.h);
  // Bogen, Stützen, Fahrbahn
  const concrete = dark ? '#a9b0b8' : '#8d949c';
  g.strokeStyle = concrete;
  g.lineWidth = Math.max(2.5, Math.min(6, u * 0.8));
  for (let i = 0; i <= 10; i++) {
    const x = (w * i) / 10;
    g.beginPath();
    g.moveTo(X(x), Y(archY(w, h, x)));
    g.lineTo(X(x), deck);
    g.stroke();
  }
  g.fillStyle = dark ? '#c3c9cf' : '#737a83';
  g.fillRect(r.x, deck - 4, r.w, 8);
  g.restore();
  g.save();
  g.strokeStyle = th.series[0]!;
  g.lineWidth = Math.max(5, Math.min(9, u * 1.2));
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i <= 80; i++) {
    const x = (w * i) / 80;
    if (i) g.lineTo(X(x), Y(archY(w, h, x)));
    else g.moveTo(X(x), Y(0));
  }
  g.stroke();
  g.restore();
  if (bus) {
    // 12 m lang, aber mindestens gut erkennbar
    const bw = Math.max(46, 12 * u);
    const bh = (bw * bus.naturalHeight) / bus.naturalWidth;
    drawImageDimmed(g, bus, dark ? 0.86 : 1, X(w * 0.24) - bw / 2, deck - 3 - bh, bw, bh);
  }
  return { u, X, Y };
}

export function drawArch(v: View, W: number, H: number, s: { w: number; h: number; x: number; middle: boolean; secret: boolean; bus?: HTMLImageElement }): void {
  const { th, say, lang } = v;
  const { scene, side } = split(W, H, 0.62, 0.5);
  const r = { x: scene.x + 8, y: scene.y + 8, w: scene.w - 16, h: scene.h - 16 };
  const { X, Y } = paintArch(v, r, s.w, s.h, s.bus);
  const n = (x: number, d = 2) => num(x, lang, d);
  const x = Math.min(s.w, s.x);
  const y = archY(s.w, s.h, x);
  const a = archA(s.w, s.h);
  const ink = v.th.dark ? '#ffffff' : '#1b2430';
  const pick = th.series[1]!;
  // Achsen
  const ox = s.middle ? X(s.w / 2) : X(0);
  line(v, r.x + 6, Y(0), r.x + r.w - 10, Y(0), ink, 1.6);
  head(v, r.x + r.w - 6, Y(0), 0, ink, 8);
  line(v, ox, Y(0) + 8, ox, r.y + 12, ink, 1.6);
  head(v, ox, r.y + 8, -Math.PI / 2, ink, 8);
  // gewählte Stütze
  const top = Y(s.h + DECK);
  line(v, X(x), Y(0), X(x), Y(y), pick, 3, [6, 5]);
  line(v, X(x), Y(y), X(x), top + 4, th.series[3]!, 5);
  dot(v, X(x), Y(y), 6, pick);
  const right = x < s.w / 2;
  const t = (text: string, py: number, color: string) => tag(v, text, X(x) + (right ? 10 : -10), py, r, { align: right ? 'left' : 'right', size: 14, color });
  if (Y(0) - Y(y) > 24) t(`y = ${s.secret ? '?' : n(y)}`, (Y(0) + Y(y)) / 2, pick);
  const xx = s.middle ? x - s.w / 2 : x;
  tag(v, `x = ${n(xx)}`, X(x), Y(0) + 18, r, { size: 14, color: pick });
  const len = s.h + DECK - y;
  const an = n(a, 4);
  const aEq = Math.abs(a * 1e4 - Math.round(a * 1e4)) < 1e-9 ? '=' : '≈';
  const dot1 = lang === 'en' ? '×' : '·';
  const term = s.middle ? `y = −a ${dot1} x² + ${n(s.h)}` : `y = −a ${dot1} x ${dot1} (x − ${n(s.w)})`;
  const calc = s.middle ? `${n(s.h)} = a ${dot1} ${n(s.w / 2)}²` : `${n(s.h)} = a ${dot1} ${n(s.w / 2)} ${dot1} ${n(s.w / 2)}`;
  const yr = `${v.fmt.rel(y, 2)} ${n(y)}`;
  cards(v, side, [
    {
      title: s.middle ? say('Ursprung in der Mitte', 'Origin in the middle') : say('Ursprung am linken Fuß', 'Origin at the left foot'),
      accent: th.series[0]!,
      rows: [
        { text: term, big: true },
        { text: s.middle ? say('Scheitelpunktform: Der Scheitel liegt auf der y-Achse.', 'Vertex form: the vertex lies on the y-axis.') : say('Linearfaktoren: Die Füße sind die Nullstellen.', 'Factored form: the feet are the zeros.'), muted: true },
      ],
    },
    { title: say('a berechnen', 'Find a'), accent: th.series[4]!, rows: [{ text: calc }, { text: `a ${s.secret ? '= ?' : `${aEq} ${an}`}`, bold: true }] },
    {
      title: say('Stütze an dieser Stelle', 'Support at this place'),
      accent: th.series[3]!,
      rows: [
        { text: say(`Bogenhöhe: y ${s.secret ? '= ?' : `${yr} m`}`, `Height of the arch: y ${s.secret ? '= ?' : `${yr} m`}`), color: pick },
        { text: say(`Fahrbahn in ${n(s.h + DECK)} m Höhe`, `Roadway at a height of ${n(s.h + DECK)} m`) },
        { text: say(`Länge der Stütze: ${s.secret ? '?' : `${n(len)} m`}`, `Length of the support: ${s.secret ? '?' : `${n(len)} m`}`), bold: true },
      ],
    },
  ]);
}

/** Gleichung des Bogens für die Ergebnisliste. */
export const archTerm = (w: number, h: number, middle: boolean, lang: 'de' | 'en'): string => {
  const a = archA(w, h);
  const e = Math.abs(a * 1e4 - Math.round(a * 1e4)) < 1e-9 ? '=' : '≈';
  return middle ? `y ${e} ${sumText([[h, '']], lang)} − ${num(a, lang, 4)}x²` : `y ${e} −${num(a, lang, 4)}x(x − ${num(w, lang)})`;
};
