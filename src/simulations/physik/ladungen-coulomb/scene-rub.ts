/** Ansicht „Reibungselektrizität“: Versuch, Ladungsbuchhaltung und triboelektrische Reihe. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, excessMarks, foot, layout, line, mark, minusColor, plusColor, segment, signed, text, title, values, type Message, type Tv, type View } from './common';
import { ledgerSum, TRIBO, type Ledger, type Material } from './model';
import { cloth, rod, sketchIn } from './rod';

export interface RubState {
  ma: Material;
  mb: Material;
  ledger: Ledger;
  /** Restdauer der Reibbewegung in s. */
  anim: number;
  t: number;
  hidden: boolean;
}

const matName = (t: Tv, m: Material) => t.tr(`mat_${m}`);

export function rubMessage(t: Tv, s: RubState): Message {
  const l = s.ledger;
  if (l.rod === 0 && l.cloth === 0 && l.earth !== 0) return { text: t.tr('rubEarthed'), tone: 'info' };
  if (s.ma === s.mb) return { text: t.tr('rubSame'), tone: 'info' };
  if (l.rod === 0 || s.hidden) return { text: t.tr('rubIdle'), tone: 'info' };
  return { text: t.tr('rubDone', { who: matName(t, l.rod > 0 ? s.ma : s.mb) }), tone: 'info' };
}

export function rubSummary(t: Tv, s: RubState): string {
  return t.tr('rubVal', { a: signed(s.ledger.rod), b: signed(s.ledger.cloth), s: ledgerSum(s.ledger) });
}

/** Reihe der Stoffe als Strich mit Punkten; nur die beiden gewählten werden benannt. */
function series(v: View, r: Rect, ma: Material, mb: Material): void {
  const y = r.y + r.h / 2;
  const x = (i: number) => r.x + 10 + (i * (r.w - 20)) / (TRIBO.length - 1);
  segment(v, r.x + 4, y, r.x + r.w - 4, y, withAlpha(v.th.text, 0.35), 2);
  arrow(v, r.x + r.w / 2 - 20, y, r.x + r.w / 2 + 20, y, v.th.muted, 2);
  TRIBO.forEach((m, i) => {
    const sel = m === ma || m === mb;
    const g = v.g;
    g.save();
    g.beginPath();
    g.arc(x(i), y, sel ? 6 : 3, 0, Math.PI * 2);
    g.fillStyle = sel ? (m === ma ? v.th.series[4]! : v.th.series[3]!) : v.th.muted;
    g.fill();
    g.restore();
  });
  const label = (m: Material, dy: number, col: string) => {
    const i = TRIBO.indexOf(m);
    const align = i < 2 ? 'left' : i > TRIBO.length - 3 ? 'right' : 'center';
    text(v, v.tr(`mat_${m}`), x(i) + (align === 'left' ? -6 : align === 'right' ? 6 : 0), y + dy, { size: 12, weight: 700, color: col, align });
  };
  label(ma, -11, v.th.series[4]!);
  if (mb !== ma) label(mb, 22, v.th.series[3]!);
}

/** Ein Körper im Teilchenbild: 18 ortsfeste Rümpfe, je ein Elektron; Überschuss bzw. Fehlstellen. */
function body(v: View, r: Rect, name: string, net: number, hidden: boolean): void {
  box(v, r);
  line(v, name, r.x + 8, r.y + 16, r.w - 16, { size: 12.5, weight: 700 });
  const cols = 6;
  const rows = 3;
  const gw = (r.w - 12) / cols;
  const gh = (r.h - 26) / rows;
  const rad = Math.max(3.4, Math.min(7, gw / 5, gh / 3.2));
  for (let i = 0; i < cols * rows; i++) {
    const cx = r.x + 6 + ((i % cols) + 0.5) * gw;
    const cy = r.y + 22 + (Math.floor(i / cols) + 0.5) * gh;
    mark(v, cx - rad * 0.95, cy, 1, rad);
    // Elektronen: fehlen (net > 0) oder sind doppelt (net < 0)
    const e = hidden ? 1 : net > 0 ? (i < net ? 0 : 1) : i < -net ? 2 : 1;
    if (e >= 1) mark(v, cx + rad * 0.95, cy, -1, rad);
    if (e === 2) mark(v, cx + rad * 0.95, cy - rad * 1.9, -1, rad);
  }
}

export function drawRub(v: View, r: Rect, s: RubState): void {
  title(v, v.tr('rubTitle'), r.w);
  const L = layout(v, r, 0, { a: v.compact ? 0.33 : 0.42, b: 0.27, t: 120 });
  drawScene(v, L.a, s);
  // Ladungsbuchhaltung
  const b = L.b;
  text(v, v.tr('rubBook'), b.x + 2, b.y + 12, { size: 12, color: v.th.muted });
  const w = (b.w - 6) / 2;
  const led = s.ledger;
  body(v, { x: b.x, y: b.y + 18, w, h: b.h - 18 }, `${v.tr('rod')}: ${s.hidden ? '?' : signed(led.rod)}`, led.rod, s.hidden);
  body(v, { x: b.x + w + 6, y: b.y + 18, w, h: b.h - 18 }, `${v.tr('cloth')}: ${s.hidden ? '?' : signed(led.cloth)}`, led.cloth, s.hidden);
  const q = (x: number) => (s.hidden ? '?' : signed(x));
  const rows = [
    { label: v.tr('rod'), value: q(led.rod), color: v.th.series[4]! },
    { label: v.tr('cloth'), value: q(led.cloth), color: v.th.series[3]! },
    ...(led.earth ? [{ label: v.tr('earth'), value: q(led.earth) }] : []),
    { label: v.tr('sum'), value: signed(ledgerSum(led)), strong: true },
  ];
  const h = values(v, { ...L.t, h: Math.min(L.t.h, rows.length * 24 + 8) }, rows);
  if (!v.compact && L.t.h - h > 40) series(v, { x: L.t.x, y: L.t.y + h + 6, w: L.t.w, h: L.t.h - h - 6 }, s.ma, s.mb);
  foot(v, L.foot, rubMessage(v, s), ['kamm', 'pullover', 'klinke', 'lineal']);
}

function drawScene(v: View, r: Rect, s: RubState): void {
  const g = v.g;
  box(v, r);
  const rubbing = s.anim > 0;
  const led = s.ledger;
  const rows = v.compact ? { series: 44 } : { series: 0 };
  const h = r.h - rows.series;
  const cx = r.x + r.w / 2;
  // Stativ mit hängendem Stab
  const sw = Math.min(130, r.w * 0.26);
  const sh = h - 16;
  const stand: Rect = { x: cx - r.w * 0.34, y: r.y + 8, w: sw, h: sh };
  const img = v.image('stand');
  if (img && img.naturalWidth > 0) {
    const k = Math.min(stand.w / img.naturalWidth, stand.h / img.naturalHeight);
    g.drawImage(img, stand.x, stand.y + stand.h - img.naturalHeight * k, img.naturalWidth * k, img.naturalHeight * k);
  } else sketchIn(v, stand, 'stand');
  const hx = stand.x + stand.w * 0.72;
  const top = r.y + 8 + sh * 0.12;
  const len = sh * 0.48;
  const tilt = led.rod !== 0 && !rubbing ? Math.min(0.12, Math.abs(led.rod) * 0.008) : 0;
  const rx = hx + Math.sin(tilt) * len * 0.5;
  const rodTop = top + sh * 0.2;
  segment(v, hx, top, rx, rodTop, v.th.muted, 1.5);
  g.save();
  g.translate(rx, rodTop);
  g.rotate(Math.PI / 2 - tilt);
  rod(v, { x: 0, y: -14, w: len, h: 28 }, s.ma);
  g.restore();
  if (!s.hidden) excessMarks(v, { x: rx - 14, y: rodTop + 8, w: 28, h: len - 16 }, led.rod, 5);
  if (!v.compact) text(v, v.tr(`mat_${s.ma}`), rx + 22, rodTop + len - 4, { size: 12.5, weight: 700 });
  // Tuch
  const cw = Math.min(150, r.w * 0.28);
  const rest: Rect = { x: cx + r.w * 0.14, y: r.y + h * 0.36, w: cw, h: cw * 0.8 };
  const at: Rect = rubbing ? { x: rx + 12, y: rodTop + len * 0.2 + Math.sin(s.t * 18) * len * 0.22, w: cw * 0.7, h: cw * 0.6 } : rest;
  cloth(v, at, s.mb);
  if (!s.hidden) excessMarks(v, { x: at.x, y: at.y + at.h * 0.2, w: at.w, h: at.h * 0.6 }, led.cloth, 6);
  if (!rubbing && !v.compact) text(v, v.tr(`mat_${s.mb}`), rest.x + rest.w / 2, rest.y + rest.h + 16, { size: 12.5, weight: 700, align: 'center' });
  // springende Elektronen
  if (rubbing && led.rod !== 0) {
    const toRod = led.rod < 0;
    for (let k = 0; k < 4; k++) {
      const u = (s.t * 3 + k / 4) % 1;
      const x0 = toRod ? at.x + at.w * 0.4 : rx;
      const x1 = toRod ? rx : at.x + at.w * 0.4;
      mark(v, x0 + (x1 - x0) * u, at.y + at.h / 2 - Math.sin(u * Math.PI) * 16, -1, 5);
    }
  } else if (led.rod !== 0 && led.cloth !== 0 && !s.hidden) {
    // Ungleichnamige Ladungen ziehen sich an: zwei gleich lange Pfeile
    const y = rodTop + len * 0.45;
    const alen = Math.min(38, (rest.x - 4 - (rx + 24)) / 2 - 3);
    if (alen > 9) {
      arrow(v, rx + 24, y, rx + 24 + alen, y, v.th.series[2]!, 3);
      arrow(v, rest.x - 4, y, rest.x - 4 - alen, y, v.th.series[2]!, 3);
    }
  }
  if (v.compact) series(v, { x: r.x + 4, y: r.y + h - 6, w: r.w - 8, h: rows.series }, s.ma, s.mb);
  if (!v.compact) {
    text(v, `+ ${v.tr('ions')}`, r.x + r.w - 12, r.y + 18, { size: 12, align: 'right', color: plusColor(v) });
    text(v, `− ${v.tr('electrons').replace(' (−)', '')}`, r.x + r.w - 12, r.y + 36, { size: 12, align: 'right', color: minusColor(v) });
  }
}
