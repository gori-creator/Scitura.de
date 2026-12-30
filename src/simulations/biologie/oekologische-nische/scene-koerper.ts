/** Ansicht „Körpertemperatur“: Eidechse und Maus, Körper- gegen Umgebungstemperatur. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chart, curve, fit, frame, handle, label, legend, lineIcon, paragraph, type PanelView } from '../../../sim-core/bio';
import { drawLizard, drawMouse } from './art-beasts';
import { badge, chipRow, photoOr, scene, tone, vGrad } from './common';
import { BODY_IDS, bodyTemp, mouseEnergy, type BodyId } from './model';

export interface BodyState {
  animal: BodyId;
  /** Umgebungstemperatur in °C */
  ut: number;
  move: (ut: number) => void;
}

const colorOf = (v: PanelView, id: BodyId): string => v.th.series[id === 'eidechse' ? 2 : 3]!;

/** Hintergrundfarbe von kalt nach warm */
function air(v: PanelView, ut: number): [string, string] {
  const k = Math.max(0, Math.min(1, ut / 40));
  const mix = (a: number[], b: number[]) => `rgb(${a.map((x, i) => Math.round(x + (b[i]! - x) * k)).join(',')})`;
  return v.th.dark ? [mix([22, 40, 70], [74, 50, 30]), mix([28, 46, 66], [66, 48, 32])] : [mix([196, 222, 248], [255, 225, 170]), mix([234, 244, 253], [255, 243, 214])];
}

/** Thermometer 0 … 45 °C; ohne Wert leer */
function thermo(v: PanelView, x: number, y: number, h: number, temp: number | null): void {
  const g = v.g;
  roundRect(g, x - 6, y, 12, h - 6, 6);
  g.fillStyle = tone(v, '#ffffff', '#1d2836');
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.2;
  g.stroke();
  g.fillStyle = v.th.series[1]!;
  if (temp !== null) g.fillRect(x - 2.5, y + h - 12 - (temp / 45) * (h - 20), 5, (temp / 45) * (h - 20) + 6);
  g.beginPath();
  g.arc(x, y + h - 2, 10, 0, Math.PI * 2);
  g.fill();
  g.stroke();
}

function habitat(v: PanelView, r: Rect, s: BodyState, id: BodyId): void {
  const g = v.g;
  const on = id === s.animal;
  const [a, b] = air(v, s.ut);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  g.fillStyle = vGrad(v, r.y, r.y + r.h, [a, b]);
  g.fillRect(r.x, r.y, r.w, r.h);
  const floor = r.y + r.h * 0.8;
  if (id === 'eidechse') {
    // flacher Stein im Sand
    g.fillStyle = tone(v, '#d8c08e', '#6b5b3e');
    g.fillRect(r.x, floor + 6, r.w, r.h);
    g.fillStyle = vGrad(v, floor - 6, floor + 24, v.th.dark ? ['#76726a', '#43403a'] : ['#c2bdb2', '#8e887c']);
    g.beginPath();
    g.moveTo(r.x + r.w * 0.06, floor + 16);
    g.quadraticCurveTo(r.x + r.w * 0.2, floor - 9, r.x + r.w * 0.55, floor - 5);
    g.quadraticCurveTo(r.x + r.w * 0.92, floor - 6, r.x + r.w * 0.95, floor + 16);
    g.closePath();
    g.fill();
  } else {
    // Stroh und Körner
    g.fillStyle = tone(v, '#c9a86c', '#5f4d2e');
    g.fillRect(r.x, floor + 4, r.w, r.h);
    for (let i = 0; i < 60; i++) {
      const x = r.x + ((i * 41.3) % r.w);
      const y = floor + 2 + ((i * 11.9) % Math.max(6, r.y + r.h - floor - 6));
      g.strokeStyle = tone(v, i % 2 ? '#e8cf94' : '#a8854a', i % 2 ? '#8a744a' : '#4c3c22');
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 12, y + (i % 5) - 2);
      g.stroke();
    }
  }
  // Schnee bei Kälte, Flimmern bei Wärme
  if (s.ut < 8) {
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 22; i++) {
      const x = r.x + ((i * 53.1) % r.w);
      const y = r.y + ((i * 29.3 + (v.still ? 0 : v.time * (10 + (i % 5) * 3))) % (floor - r.y));
      g.beginPath();
      g.arc(x, y, 1.6 + (i % 3) * 0.5, 0, Math.PI * 2);
      g.fill();
    }
  } else if (s.ut > 30) {
    g.strokeStyle = 'rgba(255,150,60,0.4)';
    g.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const x = r.x + r.w * (0.15 + 0.23 * i);
      g.beginPath();
      for (let k = 0; k <= 8; k++) g.lineTo(x + Math.sin(k * 1.4 + (v.still ? 0 : v.time * 3) + i) * 4, floor - 8 - k * 6);
      g.stroke();
    }
  }
  const aw = Math.min(r.w * (id === 'eidechse' ? 0.86 : 0.74), (floor - r.y - 50) * (id === 'eidechse' ? 2 : 1.45));
  const ah = aw * (id === 'eidechse' ? 0.5 : 0.7);
  // Bewegung: Eidechse bei Wärme flink, Maus atmet bei Kälte schneller
  const cold = Math.max(0, (20 - s.ut) / 20);
  const speed = id === 'eidechse' ? 0.3 + s.ut / 8 : 3 + cold * 9;
  const t = v.still ? 0 : v.time;
  const shake = id === 'maus' && cold > 0.4 && !v.still ? Math.sin(t * 40) * 0.9 : 0;
  const box: Rect = { x: r.x + (r.w - aw) / 2 + 4 + shake, y: floor - ah * (id === 'eidechse' ? 0.84 : 0.91) + 6, w: aw, h: ah };
  if (id === 'eidechse') photoOr(v, 'eidechse', box, (c) => drawLizard(c, Math.sin(t * speed * 0.7), v.still ? 0 : Math.max(0, Math.sin(t * speed) - 0.7) * 3 * (s.ut > 8 ? 1 : 0)), { w: 100, h: 50 });
  else photoOr(v, 'maus', box, (c) => drawMouse(c, Math.sin(t * speed), Math.sin(t * 1.3)), { w: 100, h: 70 });
  g.restore();
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.strokeStyle = on ? colorOf(v, id) : withAlpha(v.th.text, 0.18);
  g.lineWidth = on ? 3 : 1;
  g.stroke();
  g.restore();
  const name = v.tr(`sp_${id}`);
  label(v, name, r.x + r.w / 2, r.y + 14, { size: fit(v, name, 14, r.w - 10, 700), weight: 700, align: 'center' });
  const body = v.hide ? '?' : v.fmt.num(bodyTemp(id, s.ut), 0);
  badge(v, v.tr('bBody', { t: body }), r.x + r.w / 2, r.y + 34, r, { size: 13.5, color: colorOf(v, id), weight: 700 });
  // Thermometer für die Körpertemperatur
  const th = floor - r.y - aw * (id === 'eidechse' ? 0.44 : 0.64) - 58;
  if (th > 26) thermo(v, r.x + r.w / 2, r.y + 50, Math.min(th, 110), v.hide ? null : bodyTemp(id, s.ut));
  v.hit(`tier2_${id}`, r, name);
}

function energy(v: PanelView, r: Rect, s: BodyState): void {
  const g = v.g;
  const title = v.tr('bEnergy');
  const head = `${title} (${v.tr('sp_maus')})`;
  label(v, head, r.x, r.y + 7, { size: fit(v, head, 12.5, r.w, 650), weight: 650 });
  const bar: Rect = { x: r.x, y: r.y + 18, w: r.w, h: 11 };
  roundRect(g, bar.x, bar.y, bar.w, bar.h, 5);
  g.fillStyle = withAlpha(v.th.text, 0.1);
  g.fill();
  if (!v.hide) {
    const k = mouseEnergy(s.ut) / mouseEnergy(0);
    roundRect(g, bar.x, bar.y, bar.w * k, bar.h, 5);
    g.fillStyle = colorOf(v, 'maus');
    g.fill();
  }
  label(v, v.tr('bLow'), bar.x, bar.y + 21, { size: 11.5, color: v.th.muted });
  label(v, v.tr('bHigh'), bar.x + bar.w, bar.y + 21, { size: 11.5, color: v.th.muted, align: 'right' });
}

function graph(v: PanelView, r: Rect, s: BodyState): void {
  const items = BODY_IDS.map((id) => ({ text: `${v.tr(`sp_${id}`)} (${v.tr(id === 'maus' ? 'bWarm' : 'bCold')})`, icon: lineIcon(v, colorOf(v, id)) }));
  const lw = r.w - 28;
  const lh = legend(v, items, 0, 0, lw, false);
  const a = chart(v, r, {
    title: v.tr('bChart'),
    accent: colorOf(v, s.animal),
    x1: 40,
    y1: 45,
    xTicks: [0, 5, 10, 15, 20, 25, 30, 35, 40],
    yTicks: [0, 10, 20, 30, 40],
    xLabel: v.tr('bX'),
    yLabel: v.tr('bY'),
    extraTop: lh,
  });
  legend(v, items, r.x + 14, a.top - 24 - lh - 4, lw);
  if (!v.hide) for (const id of BODY_IDS) curve(v, a, 40, (x) => bodyTemp(id, x), colorOf(v, id), { width: id === s.animal ? 3.4 : 2.2 });
  handle(v, a, s.ut, v.hide ? null : bodyTemp(s.animal, s.ut), colorOf(v, s.animal));
  v.grab('ut', { x: a.left - 8, y: a.top - 10, w: a.right - a.left + 16, h: a.bottom - a.top + 22 }, (x) => s.move(a.invX(x)));
}

export function drawKoerper(v: PanelView, r: Rect, s: BodyState): void {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const chips: Rect = { x: pad, y: pad, w: full, h: narrow ? 52 : 46 };
  chipRow(
    v,
    chips,
    BODY_IDS.map((id) => ({
      id: `tier2_${id}`,
      text: v.tr(`sp_${id}`),
      on: id === s.animal,
      draw: (q: Rect) => (id === 'eidechse' ? photoOr(v, id, q, (c) => drawLizard(c), { w: 100, h: 50 }) : photoOr(v, id, q, (c) => drawMouse(c), { w: 100, h: 70 })),
    })),
    colorOf(v, s.animal),
  );
  const top = chips.y + chips.h + gap;
  const textH = narrow ? 82 : 58;
  const textBox: Rect = { x: pad, y: r.h - pad - textH, w: full, h: textH };
  const h = textBox.y - gap - top;
  const scenery = (q: Rect) => {
    scene(v, q, () => {});
    const env = v.tr('bEnv', { t: v.fmt.num(s.ut, 0) });
    label(v, env, q.x + q.w / 2, q.y + 18, { size: 15, weight: 700, align: 'center' });
    const eh = 46;
    const hw = (q.w - 26) / 2;
    const ph = q.h - 36 - eh - 16;
    BODY_IDS.forEach((id, i) => habitat(v, { x: q.x + 8 + i * (hw + 10), y: q.y + 36, w: hw, h: ph }, s, id));
    energy(v, { x: q.x + q.w / 2 + 6, y: q.y + q.h - eh - 4, w: q.w / 2 - 20, h: eh }, s);
    paragraph(v, `${v.tr('sp_eidechse')}: ${v.tr('bCold')}. ${v.tr('sp_maus')}: ${v.tr('bWarm')}.`, q.x + 12, q.y + q.h - eh - 4, q.w / 2 - 20, { size: 12.5, weight: 600, maxH: eh });
  };
  if (narrow) {
    const sh = Math.round(h * 0.48);
    scenery({ x: pad, y: top, w: full, h: sh });
    graph(v, { x: pad, y: top + sh + gap, w: full, h: h - sh - gap }, s);
  } else {
    const lw = Math.round(full * 0.54);
    scenery({ x: pad, y: top, w: lw, h });
    graph(v, { x: pad + lw + gap, y: top, w: full - lw - gap, h }, s);
  }
  card(v, textBox, colorOf(v, s.animal));
  const text = v.hide ? v.tr('bHidden') : v.tr(`bT_${s.animal}`);
  paragraph(v, text, textBox.x + inner + 8, textBox.y + 9, textBox.w - 2 * inner - 8, { size: 13.5, maxH: textBox.h - 12 });
}
