/** Ansichten „Übertragung“ und „Gifte und Medikamente“: dasselbe Bild, einmal ungestört, einmal mit einem Stoff. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, drawIon, fit, fluidCard, frame, label, measure, paragraph, type PanelView } from '../../../sim-core/bio';
import { achColor, drawAch, drawDrug, drawEye, drawMuscle, drawSpikes, drawSynapse, drugColor, synapseLabels } from './draw-synapse';
import { contraction, DRUG, DRUGS, STEPS, type DrugId } from './model';

export const stepColor = (v: PanelView, i: number): string => v.th.series[[1, 3, 4, 2, 0, 1, 5][i]!]!;

function split(r: Rect, phone: number): { pic: Rect; info: Rect; narrow: boolean; inner: number } {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (f.narrow) {
    const h = Math.round((H - gap) * phone);
    return { pic: { x: pad, y: pad, w: full, h }, info: { x: pad, y: pad + h + gap, w: full, h: H - h - gap }, narrow: true, inner };
  }
  const w = Math.round((full - gap) * 0.58);
  return { pic: { x: pad, y: pad, w, h: H }, info: { x: pad + w + gap, y: pad, w: full - gap - w, h: H }, narrow: false, inner };
}

/** Legende der Teilchen am unteren rechten Rand */
function keys(v: PanelView, r: Rect, drug: boolean): void {
  let x = r.x + r.w - 10;
  const y = r.y + r.h - 13;
  const put = (text: string, icon: (x: number) => void) => {
    const w = label(v, text, x, y, { size: 12, weight: 650, align: 'right', halo: true });
    icon(x - w - 10);
    x -= w + 27;
  };
  if (drug) put(v.tr('drugS'), (q) => drawDrug(v, q, y, 5.5));
  put('ACh', (q) => drawAch(v, q, y, 4));
  put('Na⁺', (q) => drawIon(v, q, y, 5, 'na'));
  if (!drug) put('Ca²⁺', (q) => drawIon(v, q, y, 5, 'ca'));
}

/** Spannung im Endknöpfchen und in der Muskelfaser über den sieben Schritten (Schema) */
function traces(v: PanelView, r: Rect, pos: number): void {
  const g = v.g;
  const spike = (x: number, a: number) => {
    const u = x - a;
    return u < 0 ? 0 : u < 0.18 ? u / 0.18 : u < 0.45 ? 1 - ((u - 0.18) / 0.27) * 1.15 : u < 1 ? -0.15 * (1 - (u - 0.45) / 0.55) : 0;
  };
  const rows = [
    { t: v.tr('preV'), f: (x: number) => spike(x, 0.55), c: v.th.series[1]! },
    { t: v.tr('muscle'), f: (x: number) => Math.max(0, Math.min(0.3, (x - 4.7) * 0.5)) * (x < 5.3 ? 1 : 0) + (x >= 5.3 ? Math.max(0.3 * (1 - (x - 5.3) * 6), spike(x, 5.3)) : 0), c: v.th.series[0]! },
  ];
  const h = r.h / 2;
  rows.forEach((q, i) => {
    const base = r.y + h * (i + 1) - 7;
    const amp = h * 0.52;
    label(v, `${v.tr('volt')}: ${q.t}`, r.x, base - amp - 9, { size: 12, color: v.th.muted });
    if (v.hide) return;
    for (const past of [false, true]) {
      g.save();
      g.beginPath();
      const end = past ? pos : 7;
      for (let k = 0; k <= 280; k++) {
        const x = (k / 280) * end;
        g.lineTo(r.x + (x / 7) * r.w, base - q.f(x) * amp);
      }
      g.strokeStyle = past ? q.c : withAlpha(v.th.text, 0.18);
      g.lineWidth = past ? 2.6 : 1.4;
      g.lineJoin = 'round';
      g.stroke();
      g.restore();
    }
    g.fillStyle = q.c;
    g.beginPath();
    g.arc(r.x + (pos / 7) * r.w, base - q.f(pos) * amp, 4.5, 0, Math.PI * 2);
    g.fill();
  });
}

export interface FlowState {
  pos: number;
}

export function drawFlow(v: PanelView, r: Rect, s: FlowState): void {
  const { pic, info, narrow, inner } = split(r, 0.5);
  const i = Math.min(6, Math.floor(s.pos));
  const c = v.hide ? v.th.series[4]! : stepColor(v, i);
  const g = v.g;
  fluidCard(v, pic, () => {
    drawSynapse(v, pic, { pos: s.pos, drug: 'ohne' });
    synapseLabels(v, pic, v.tr('muscle'));
    keys(v, pic, false);
  });
  card(v, info, c);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = cardTitle(v, info, v.hide ? v.tr('stepAsk') : `${i + 1}. ${v.tr(`st_${STEPS[i]!}`)}`, c);
    const bw = (w - 6 * 5) / 7;
    STEPS.forEach((id, k) => {
      const b: Rect = { x: x + k * (bw + 5), y, w: bw, h: 28 };
      const on = k === i;
      roundRect(g, b.x, b.y, b.w, b.h, 9);
      g.fillStyle = withAlpha(v.hide ? v.th.text : stepColor(v, k), on && !v.hide ? 0.36 : 0.11);
      g.fill();
      if (on && !v.hide) {
        // Fortschritt im Schritt
        g.fillStyle = stepColor(v, k);
        g.fillRect(b.x + 4, b.y + b.h - 4, (b.w - 8) * (s.pos - i), 3);
      }
      label(v, String(k + 1), b.x + b.w / 2, b.y + 13.5, { size: 14, weight: 700, align: 'center' });
      v.hit(`s_${k}`, b, v.tr('goStep', { n: k + 1, t: v.tr(`st_${id}`) }));
    });
    y += 38;
    const bottom = info.y + info.h - 8;
    const mh = narrow ? 56 : 92;
    y += paragraph(v, v.tr(v.hide ? 'flowAsk' : `tx_${STEPS[i]!}`), x, y, w, { size: 14, maxH: bottom - y - mh - 22 }) + 8;
    if (bottom - y < 70) return;
    const free = bottom - mh - 30 - y;
    if (!narrow && free > 90) traces(v, { x, y: y + 4, w, h: Math.min(130, free - 8) }, s.pos);
    const my = Math.max(y, bottom - mh - 24);
    label(v, v.tr('muscleNow'), x, my + 8, { size: 13, weight: 650, color: v.th.muted });
    const k = contraction(s.pos);
    if (v.hide) label(v, '?', x + w / 2, my + 24 + mh / 2, { size: 34, weight: 750, align: 'center', color: v.th.series[4] });
    else {
      label(v, v.tr(k > 0.5 ? 'musOn' : 'musOff'), x + w, my + 8, { size: 13, weight: 700, align: 'right' });
      drawMuscle(v, { x, y: my + 18, w, h: mh }, k);
    }
  });
}

export interface DrugState {
  pos: number;
  g: DrugId;
}

/** Pflanze, aus der der Stoff stammt (Schlüssel = Stoff); ohne Foto oder Platz entfällt sie */
function sourcePhoto(v: PanelView, id: DrugId, r: Rect): void {
  if (id !== 'curare' && id !== 'nikotin' && id !== 'atropin') return;
  const img = v.image(id);
  // Pflanze links, Name rechts daneben
  const h = Math.min(r.h, r.w * 0.6, 130);
  if (!img || img.width <= 0 || h < 48) return;
  const names = { curare: ['Curare-Liane', 'curare vine'], nikotin: ['Tabakblatt', 'tobacco leaf'], atropin: ['Tollkirsche', 'deadly nightshade'] } as const;
  const name = names[id][v.lang === 'de' ? 0 : 1];
  const w = (h * img.width) / img.height;
  const x = r.x + (r.w - w - 8 - measure(v, name, 12.5)) / 2;
  const y = r.y + (r.h - h) / 2;
  v.g.drawImage(img, x, y, w, h);
  label(v, name, x + w + 8, y + h / 2, { size: 12.5, color: v.th.muted });
}

export function drawDrugs(v: PanelView, r: Rect, s: DrugState): void {
  const { pic, info, narrow, inner } = split(r, 0.45);
  const d = DRUG[s.g];
  const c = s.g === 'ohne' ? achColor(v) : drugColor(v);
  fluidCard(v, pic, () => {
    drawSynapse(v, pic, { pos: s.pos, drug: s.g });
    synapseLabels(v, pic, v.tr(d.organ === 'auge' ? 'postEye' : d.organ === 'nerv' ? 'postNerve' : 'muscle'));
    keys(v, pic, s.g !== 'ohne' && s.g !== 'botox');
    if (s.g === 'botox' && !v.hide) {
      const t = v.tr('noRelease');
      const w = measure(v, t, 13, 700) + 20;
      const b: Rect = { x: pic.x + pic.w / 2 - w / 2, y: pic.y + pic.h * (narrow ? 0.57 : 0.6), w, h: 24 };
      roundRect(v.g, b.x, b.y, b.w, b.h, 12);
      v.g.fillStyle = drugColor(v);
      v.g.fill();
      label(v, t, b.x + w / 2, b.y + 12.5, { size: 13, weight: 700, align: 'center', color: v.th.dark ? '#0f1620' : '#ffffff' });
    }
  });
  card(v, info, c);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = cardTitle(v, info, v.tr(`g_${s.g}`), c, v.tr(`gs_${s.g}`));
    const cols = narrow ? 3 : 2;
    const cwid = (w - (cols - 1) * 6) / cols;
    DRUGS.forEach((id, k) => {
      const b: Rect = { x: x + (k % cols) * (cwid + 6), y: y + Math.floor(k / cols) * 31, w: cwid, h: 26 };
      chip(v, b, v.tr(`gs_${id}`), id === s.g, id === 'ohne' ? achColor(v) : drugColor(v), fit(v, v.tr(`gs_${id}`), 13, cwid - 10, 650));
      v.hit(`g_${k}`, b, v.tr(`g_${id}`));
    });
    y += Math.ceil(DRUGS.length / cols) * 31 + 4;
    const bottom = info.y + info.h - 8;
    const oh = narrow ? 58 : 110;
    if (v.hide) {
      paragraph(v, v.tr('drugAsk'), x, y, w, { size: 14, maxH: bottom - y });
      return;
    }
    y += paragraph(v, v.tr(`gw_${s.g}`), x, y, w, { size: 13.5, maxH: bottom - y - oh - 20 }) + 6;
    const oy = Math.max(y, bottom - oh - 20);
    sourcePhoto(v, s.g, { x, y, w, h: oy - y - 4 });
    label(v, v.tr(`go_${s.g}`), x, oy + 8, { size: fit(v, v.tr(`go_${s.g}`), 13.5, w, 700), weight: 700, color: s.g === 'ohne' ? undefined : c });
    const box: Rect = { x, y: oy + 18, w, h: oh };
    if (d.organ === 'auge') drawEye(v, box, 1);
    else if (d.organ === 'nerv') drawSpikes(v, box, 8);
    else drawMuscle(v, box, d.enzyme ? contraction(s.pos, s.g) : 0.92 + (v.still ? 0 : 0.08 * Math.sin(v.time * 22)));
  });
}
