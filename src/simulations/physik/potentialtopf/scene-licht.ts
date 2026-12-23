/** Ansicht „Übergänge und Licht“: Photon beim Sprung zwischen zwei Stufen, Spektrum und Rechnung. */
import { type Rect } from '../../../sim-core';
import { arrow, box, chips, dot, energyText, frame, hotColor, lengthText, line, measure, sub, sup, table, text, type Message, type Tv, type View } from './common';
import { allowed, colorName, energyEV, energyScale, EV, frequency, PARTICLES, scaled, transition, VIS_MAX, VIS_MIN, wavelengthToRgb, type Particle, type Transition } from './model';
import { ladder } from './parts';
import { photos } from './tiles';

export interface LichtState {
  from: number;
  to: number;
  width: number;
  particle: Particle;
  hidden: boolean;
}

export function lichtTransition(s: LichtState): Transition | null {
  const info = PARTICLES[s.particle];
  return transition(s.from, s.to, s.width * info.factor, info.mass);
}

export function lichtMessage(t: Tv, s: LichtState): Message {
  const tr = lichtTransition(s);
  if (!tr) return { tone: 'no', text: t.tr('lSame') };
  const kind = tr.emission ? 'lEmit' : 'lAbsorb';
  if (s.hidden) return { tone: 'info', text: t.tr(`${kind}Hidden`, { a: s.from, b: s.to }) };
  const col = colorName(tr.lambdaNm);
  const where = col ? t.tr('lVisible', { c: t.tr(`col_${col}`) }) : t.tr('lInvisible', { r: t.tr(`reg_${tr.region}`) });
  const parity = allowed(s.from, s.to) ? '' : ` ${t.tr('lForbidden')}`;
  return { tone: 'info', text: `${t.tr(kind, { a: s.from, b: s.to, l: lengthText(t, tr.lambdaNm), w: where })}${parity}` };
}

export function drawLicht(v: View, r: Rect, s: LichtState): void {
  const a = frame(v, r, v.tr('tLicht'), lichtMessage(v, s));
  const tr = lichtTransition(s);
  const cols = v.compact ? 6 : 12;
  const list = [
    ...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `na-${n}`, label: v.tr('lFromChip', { n }), aria: v.tr('lFromAria', { n }), active: s.from === n })),
    ...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `nb-${n}`, label: v.tr('lToChip', { n }), aria: v.tr('lToAria', { n }), active: s.to === n })),
  ];
  let y = a.y + chips(v, a.x, a.y, a.w, list, cols, 26) + 6;
  const h = a.bottom - y;
  if (v.compact) {
    const lh = Math.max(90, h - 34 - 21 * 5 - 14);
    drawLevels(v, { x: a.x, y, w: a.w, h: lh }, s, tr);
    y += lh + 4;
    drawSpectrum(v, { x: a.x, y, w: a.w, h: 34 }, s, tr);
    y += 40;
    drawNumbers(v, { x: a.x, y, w: a.w, h: a.bottom - y }, s, tr);
  } else {
    const lw = a.w * 0.46;
    drawLevels(v, { x: a.x, y, w: lw, h }, s, tr);
    drawSpectrum(v, { x: a.x + lw + 14, y, w: a.w - lw - 14, h: 40 }, s, tr);
    drawNumbers(v, { x: a.x + lw + 14, y: y + 50, w: a.w - lw - 14, h: h - 50 }, s, tr);
  }
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['prisma', 'brenner', 'neon', 'laser', 'led', 'spektro', 'knicklicht']);
}

function drawLevels(v: View, r: Rect, s: LichtState, tr: Transition | null): void {
  const info = PARTICLES[s.particle];
  const L = s.width * info.factor;
  const top = Math.max(4, s.from, s.to);
  const scale = energyScale(energyEV(1, L, info.mass));
  const res = ladder(
    v,
    r,
    Array.from({ length: top }, (_, i) => ({ e: (i + 1) ** 2, label: `n = ${i + 1}: ${s.hidden ? '?' : energyText(v, scaled(energyEV(i + 1, L, info.mass), scale), scale)}`, active: i + 1 === s.from || i + 1 === s.to })),
    top ** 2 * 1.04,
    v.tr('floor'),
  );
  if (!tr) return;
  const span = res.x1 - res.x0;
  const x = res.x0 + span * 0.62;
  const y0 = res.y(s.from ** 2);
  const y1 = res.y(s.to ** 2);
  arrow(v, x, y0, x, y1, v.th.text, 2.4);
  // Elektron auf der Ausgangsstufe
  const t = (v.time * 0.45) % 1;
  dot(v, x, y0 + (y1 - y0) * Math.min(1, t * 1.6), 5.5, v.th.text);
  // Photon als Wellenzug: bei Aussendung weg vom Pfeil, bei Aufnahme darauf zu
  const rgb = s.hidden ? null : wavelengthToRgb(tr.lambdaNm);
  const color = rgb ? `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})` : hotColor(v);
  const mid = (y0 + y1) / 2;
  const len = x - res.x0 - 10;
  if (len < 30) return;
  const move = v.time ? (v.time * 26) % 16 : 0;
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2.4;
  g.beginPath();
  const from = res.x0 + 4;
  for (let i = 0; i <= len - 12; i++) {
    const px = from + i;
    const py = mid + 6 * Math.sin(((i + (tr.emission ? move : -move)) / 16) * 2 * Math.PI);
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.stroke();
  g.restore();
  if (tr.emission) arrow(v, from + 12, mid, from - 2, mid, color, 2.4);
  else arrow(v, x - 20, mid, x - 6, mid, color, 2.4);
}

/** Band des sichtbaren Lichts mit Marke; Wellenlängen außerhalb stehen am Rand. */
function drawSpectrum(v: View, r: Rect, s: LichtState, tr: Transition | null): void {
  const side = 36;
  const x0 = r.x + side;
  const x1 = r.x + r.w - side;
  const g = v.g;
  g.save();
  for (let x = x0; x < x1; x += 2) {
    const rgb = wavelengthToRgb(VIS_MIN + ((x - x0) / (x1 - x0)) * (VIS_MAX - VIS_MIN))!;
    g.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
    g.fillRect(x, r.y + 10, Math.min(2, x1 - x), 10);
  }
  g.restore();
  text(v, 'UV', r.x + 4, r.y + 19, { size: 12, color: v.th.muted });
  text(v, 'IR', r.x + r.w - 4, r.y + 19, { size: 12, color: v.th.muted, align: 'right' });
  text(v, `${VIS_MIN} nm`, x0, r.y + 33, { size: 12, color: v.th.muted });
  text(v, `${VIS_MAX} nm`, x1, r.y + 33, { size: 12, color: v.th.muted, align: 'right' });
  if (!tr || s.hidden) return;
  const l = tr.lambdaNm;
  const x = l < VIS_MIN ? x0 - 8 : l > VIS_MAX ? x1 + 8 : x0 + ((l - VIS_MIN) / (VIS_MAX - VIS_MIN)) * (x1 - x0);
  g.save();
  g.fillStyle = v.th.text;
  g.beginPath();
  g.moveTo(x, r.y + 9);
  g.lineTo(x - 6, r.y);
  g.lineTo(x + 6, r.y);
  g.closePath();
  g.fill();
  g.restore();
}

function drawNumbers(v: View, r: Rect, s: LichtState, tr: Transition | null): void {
  if (!tr) {
    box(v, { x: r.x, y: r.y, w: r.w, h: 40 });
    line(v, v.tr('lPick'), r.x + 10, r.y + 25, r.w - 20, { size: 13, color: v.th.muted });
    return;
  }
  const q = s.hidden;
  const hi = tr.emission ? tr.eFrom : tr.eTo;
  const lo = tr.emission ? tr.eTo : tr.eFrom;
  const nHi = Math.max(s.from, s.to);
  const nLo = Math.min(s.from, s.to);
  const freq = frequency(tr.deltaEV * EV);
  const exp = Math.floor(Math.log10(freq));
  const rows = [
    [`E${sub(nHi)}`, q ? '?' : energyText(v, hi, tr.scale)],
    [`E${sub(nLo)}`, q ? '?' : energyText(v, lo, tr.scale)],
    [`ΔE = E${sub(nHi)} − E${sub(nLo)}`, q ? '?' : energyText(v, tr.delta, tr.scale)],
    [v.tr('lLambda'), q ? '?' : lengthText(v, tr.lambdaNm)],
  ];
  const rowH = 21;
  if (r.h >= rowH * 6 + 3) rows.push([v.tr('lFreq'), q ? '?' : `${v.fmt.num(freq / 10 ** exp, 2)} · 10${sup(exp)} Hz`]);
  const th = table(v, r.x, r.y, r.w, [v.tr('lQty'), v.tr('lValue')], rows, { widths: [1.3, 1], mark: 3, rowH });
  if (!q && !v.compact && r.h - th > 46) {
    const rgb = wavelengthToRgb(tr.lambdaNm);
    const by = r.y + th + 10;
    const bh = Math.min(56, r.h - th - 14);
    box(v, { x: r.x, y: by, w: r.w, h: bh }, rgb ? { fill: `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})` } : { dash: [5, 4] });
    if (!rgb) {
      const label = v.tr('lInvisible', { r: v.tr(`reg_${tr.region}`) });
      text(v, label, r.x + r.w / 2, by + bh / 2 + 5, { size: measure(v, label, 14, 700) > r.w - 12 ? 12 : 14, weight: 700, align: 'center', color: v.th.muted });
    }
  }
}
