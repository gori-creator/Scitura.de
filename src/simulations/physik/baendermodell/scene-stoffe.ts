/** Ansicht „Leiter, Halbleiter, Isolator“: Bänderschemata mit maßstäblicher Lücke und Tabelle aller Stoffe. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, chips, frame, hotColor, line, mainColor, sciText, segment, table, text, wrap, type Message, type Tv, type View } from './common';
import { classify, INSULATOR_GAP, K_B, MATERIAL_IDS, MATERIALS, type MaterialId } from './model';
import { bandRect, energyArrow, scaleY, slots } from './parts';
import { photos, type ImageKey } from './tiles';

export interface StoffeState {
  st: MaterialId;
  /** Vereinbarte Grenze Halbleiter/Isolator einzeichnen. */
  grenze: boolean;
  hidden: boolean;
}

export const PHOTOS: Record<MaterialId, ImageKey[]> = {
  cu: ['kupfer', 'spule', 'mast'],
  mg: ['magnesium', 'spule', 'kupfer'],
  si: ['wafer', 'chip', 'solarzelle'],
  ge: ['germanium', 'chip', 'wafer'],
  gaas: ['galliumarsenid', 'solarzelle', 'led'],
  sic: ['siliciumcarbid', 'chip', 'netzgeraet'],
  diamant: ['diamant', 'quarz', 'wafer'],
  quarz: ['quarz', 'diamant', 'mast'],
};

export function stoffeMessage(t: Tv, s: StoffeState): Message {
  const m = MATERIALS[s.st];
  if (s.hidden) return { tone: 'info', text: t.tr('sHidden', { m: m.name[t.lang] }) };
  if (m.metal === 'overlap') return { tone: 'ok', text: t.tr('sOverlap') };
  if (m.metal === 'half') return { tone: 'ok', text: t.tr('sHalf') };
  const cls = classify(m.gap);
  const ratio = t.fmt.num(Math.round(m.gap / (K_B * 300)), 0);
  return { tone: cls === 'insulator' ? 'no' : 'info', text: t.tr(cls === 'insulator' ? 'sIsol' : 'sSemi', { m: m.name[t.lang], g: t.fmt.fixed(m.gap, 2), r: ratio }) };
}

/** Die vier Spalten; die gewählte Stoffart ersetzt den Stellvertreter. */
export function columns(st: MaterialId): MaterialId[] {
  const semi: MaterialId = classify(MATERIALS[st].gap) === 'semiconductor' ? st : 'si';
  const iso: MaterialId = classify(MATERIALS[st].gap) === 'insulator' ? st : 'diamant';
  return ['cu', 'mg', semi, iso];
}

const LO = -3.2;
const HI = 11;

function scheme(v: View, r: Rect, id: MaterialId, s: StoffeState): void {
  const m = MATERIALS[id];
  const selected = id === s.st;
  if (selected) box(v, { x: r.x, y: r.y, w: r.w, h: r.h }, { fill: withAlpha(mainColor(v), v.th.dark ? 0.14 : 0.07), stroke: mainColor(v), width: 2 });
  const x = r.x + 6;
  const w = r.w - 12;
  const narrow = r.w < 112;
  const top = r.y + (narrow ? 50 : 36);
  const bottom = r.y + r.h - 6;
  const Y = scaleY(LO, HI, top, bottom);
  line(v, m.name[v.lang], r.x + r.w / 2, r.y + 14, r.w - 4, { size: 12.5, weight: 700, align: 'center' });
  const cls = classify(m.gap);
  const sub = s.hidden ? '?' : v.tr(m.metal === 'overlap' ? 'cMetal2' : m.metal === 'half' ? 'cMetal1' : cls === 'insulator' ? 'cIsol' : 'cSemi');
  const subLines = narrow ? (sub === v.tr('cSemi') ? v.tr('cSemiNarrow').split('|') : wrap(v, sub, r.w - 2, 12)) : [sub];
  subLines.forEach((ln, k) => line(v, ln, r.x + r.w / 2, r.y + 29 + k * 13, r.w - 2, { size: 12, align: 'center', color: v.th.muted }));
  const cols = Math.max(5, Math.floor(w / 11));
  const rowsFor = (a: number, b: number) => Math.max(2, Math.floor((Y(a) - Y(b)) / 9));
  const g = v.g;
  if (m.metal === 'half') {
    bandRect(v, x, w, Y(-3), Y(2.5), mainColor(v));
    const rows = rowsFor(-3, 2.5);
    const full = Math.round(rows / 2);
    slots(v, x, w, Y(-3), Y(2.5), cols, rows, (_, j) => (j < full ? 'full' : 'none'), true);
    segment(v, x - 2, Y(-0.25), x + w + 2, Y(-0.25), hotColor(v), 1.6, [5, 4]);
    text(v, 'E_F', r.x + r.w / 2, Y(-0.25) - 5, { size: 13, weight: 700, align: 'center', color: hotColor(v) });
  } else if (m.metal === 'overlap') {
    bandRect(v, x, w * 0.64, Y(-3), Y(0.6), mainColor(v));
    bandRect(v, x + w * 0.36, w * 0.64, Y(-0.6), Y(3), v.th.series[4]!);
    const half = Math.max(3, Math.floor((w * 0.64) / 11));
    const rowsA = rowsFor(-3, 0);
    slots(v, x, w * 0.64, Y(-3), Y(0), half, rowsA, () => 'full', true);
    slots(v, x + w * 0.36, w * 0.64, Y(-0.6), Y(0), half, 1, () => 'full', true);
    segment(v, x - 2, Y(0), x + w + 2, Y(0), hotColor(v), 1.6, [5, 4]);
    text(v, 'E_F', r.x + r.w / 2, Y(0) - 5, { size: 13, weight: 700, align: 'center', color: hotColor(v) });
  } else {
    bandRect(v, x, w, Y(-3), Y(0), mainColor(v));
    slots(v, x, w, Y(-3), Y(0), cols, rowsFor(-3, 0), () => 'full');
    const top2 = Math.min(HI - 0.2, m.gap + 1.6);
    bandRect(v, x, w, Y(m.gap), Y(top2), v.th.series[4]!);
    const cx = r.x + (narrow ? r.w * 0.24 : r.w / 2);
    if (Y(0) - Y(m.gap) > 14) {
      arrow(v, cx, (Y(0) + Y(m.gap)) / 2, cx, Y(m.gap) + 1, hotColor(v), 1.8);
      arrow(v, cx, (Y(0) + Y(m.gap)) / 2, cx, Y(0) - 1, hotColor(v), 1.8);
    } else segment(v, cx, Y(0), cx, Y(m.gap), hotColor(v), 2);
    if (!s.hidden) {
      const label = `${v.fmt.fixed(m.gap, 2)} eV`;
      const inside = Y(0) - Y(m.gap) > 26;
      const limit = s.grenze && cls === 'insulator';
      const ly = inside ? (limit ? Y(INSULATOR_GAP / 2) : (Y(0) + Y(m.gap)) / 2) + 4 : Y(top2) - 6;
      g.save();
      g.font = `700 12px ${v.th.font}`;
      const tw = g.measureText(label).width;
      g.fillStyle = v.th.bg;
      g.fillRect(cx + 6, ly - 11, tw + 4, 15);
      g.restore();
      text(v, label, cx + 8, ly, { size: 12, weight: 700, color: hotColor(v) });
    }
    if (s.grenze && cls === 'insulator' && m.gap > INSULATOR_GAP) {
      segment(v, cx + 6, Y(INSULATOR_GAP), r.x + r.w - 4, Y(INSULATOR_GAP), v.th.text, 1.3, [4, 3]);
      text(v, '4 eV', r.x + r.w - 6, Y(INSULATOR_GAP) - 4, { size: 12, color: v.th.text, align: 'right' });
    }
  }
}

export function drawStoffe(v: View, r: Rect, s: StoffeState): void {
  const a = frame(v, r, v.tr('tStoffe'), stoffeMessage(v, s));
  let y = a.y + chips(
    v,
    a.x,
    a.y,
    a.w,
    MATERIAL_IDS.map((id) => ({ id: `st-${id}`, label: v.compact && id === 'gaas' ? 'GaAs' : v.compact && id === 'sic' ? 'SiC' : MATERIALS[id].name[v.lang], aria: MATERIALS[id].name[v.lang], active: s.st === id })),
    4,
    v.compact ? 26 : 28,
  ) + 6;
  const wide = !v.compact;
  const h = a.bottom - y;
  const rowH = wide ? 24 : 17.5;
  const tableH = rowH * (MATERIAL_IDS.length + 1) + 3;
  const diaW = wide ? a.w * 0.58 : a.w;
  const diaH = wide ? h - 18 : h - tableH - 6;
  const left = a.x + 18;
  energyArrow(v, a.x + 12, y + 36, y + diaH - 4, v.tr('energy'));
  const ids = columns(s.st);
  const cw = (diaW - 18 - 12) / 4;
  ids.forEach((id, i) => {
    const rr: Rect = { x: left + i * (cw + 4), y, w: cw, h: diaH };
    scheme(v, rr, id, s);
    v.hit(`st-${id}`, rr);
  });
  if (wide) line(v, v.tr('sScale'), a.x, y + h - 2, diaW, { size: 12, color: v.th.muted });
  const rows = MATERIAL_IDS.map((id) => {
    const m = MATERIALS[id];
    const cls = classify(m.gap);
    const name = m.name[v.lang];
    if (s.hidden) return [name, '?', '?'];
    const gap = m.metal ? v.tr('none') : v.fmt.fixed(m.gap, 2);
    return [name, gap, v.tr(cls === 'conductor' ? 'kMetal' : cls === 'insulator' ? 'kIsol' : 'kSemi')];
  });
  const tx = wide ? a.x + diaW + 8 : a.x;
  const tw = wide ? a.w - diaW - 8 : a.w;
  const ty = wide ? y : y + diaH + 6;
  table(v, tx, ty, tw, [v.tr('sCol1'), v.tr('sCol2'), v.tr('sCol3')], rows, { widths: [1.6, 0.9, 1.25], rowH, mark: MATERIAL_IDS.indexOf(s.st) });
  if (wide && h - tableH > 50) {
    const m = MATERIALS[s.st];
    const extra = m.metal ? v.tr('sMetalNote') : s.hidden ? '' : v.tr('sBoltz', { g: v.fmt.fixed(m.gap, 2), v: sciText(v, Math.exp(-m.gap / (2 * K_B * 300))) });
    if (extra) {
      let yy = ty + tableH + 18;
      const words = extra.split(' | ');
      for (const w of words) {
        line(v, w, tx, yy, tw, { size: 12.5, color: v.th.muted });
        yy += 17;
      }
    }
  }
  photos(v, a.x, a.photoY, a.w, a.photoBottom, [...PHOTOS[s.st], 'quarz', 'kupfer'].filter((k, i, all) => all.indexOf(k) === i) as ImageKey[]);
}
