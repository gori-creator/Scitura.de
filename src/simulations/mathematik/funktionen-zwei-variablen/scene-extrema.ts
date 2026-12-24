/** Ansichten „Hoch-, Tief- und Sattelpunkte“ und „Extremum mit Nebenbedingung“. */
import { type Rect, type Vec3 } from '../../../sim-core';
import { legend, text, type Message, type View } from './common';
import { arrowPx, dot, drawMap } from './map';
import { constraintOf, fnOf, globalExtrema, hesse, parallelMeasure, type Constraint, type FnDef, type Kind, type Pt } from './model';
import { drawGraph } from './plot2d';
import { cols, frame, headline, hv, nf, rows, term, type Base, type Stage } from './scene';
import { drawPoint } from './scene-surface';
import { axes3d, begin3d, drawSurface, scene3d } from './surface3d';
import { drawTable, tableHeight } from './table';

export interface ExtState {
  fn: string;
  /** Nummer des gewählten Punkts (ab 1) */
  ek: number;
  /** Randwerte zeigen */
  rd: boolean;
}

export const KIND_NAMES: Record<Kind | 'none' | 'offen', { de: string; en: string }> = {
  max: { de: 'Hochpunkt', en: 'maximum' },
  min: { de: 'Tiefpunkt', en: 'minimum' },
  sattel: { de: 'Sattelpunkt', en: 'saddle point' },
  none: { de: 'kein Extremum', en: 'no extremum' },
  offen: { de: 'keine Aussage', en: 'inconclusive' },
};

export const chosen = (F: FnDef, ek: number) => F.critical[Math.min(F.critical.length, Math.max(1, Math.round(ek))) - 1];

export function extMessage(b: Base, s: ExtState): Message {
  const F = fnOf(s.fn);
  const c = chosen(F, s.ek);
  if (b.veiled) return { text: b.say('Untersuche die Punkte mit waagerechter Tangentialebene mit dem Kriterium selbst.', 'Examine the points with a horizontal tangent plane with the test yourself.'), tone: 'info' };
  if (!c) return { text: b.say('Die Ebene hat keinen Punkt mit $f_{x}$ = 0 und $f_{y}$ = 0: keine inneren Extremstellen. Größter und kleinster Wert liegen am Rand.', 'The plane has no point with $f_{x}$ = 0 and $f_{y}$ = 0: no interior extrema. The largest and smallest values lie on the boundary.'), tone: 'info' };
  const h = hesse(F, c.p[0], c.p[1]);
  const where = `P(${nf(b, c.p[0])} | ${nf(b, c.p[1])})`;
  if (h.verdict === 'offen')
    return {
      text: b.say(`${where}: D = 0, das Kriterium macht keine Aussage. Die Schnitte zeigen: hier liegt ${c.truth === 'none' ? 'kein Extremum (es geht nach oben und nach unten)' : 'ein Tiefpunkt'}.`, `${where}: D = 0, the test is inconclusive. The sections show: ${c.truth === 'none' ? 'there is no extremum (it goes up and down)' : 'there is a minimum'} here.`),
      tone: 'no',
    };
  const why =
    h.verdict === 'sattel'
      ? b.say('D < 0: Es geht in manche Richtungen bergauf, in andere bergab.', 'D < 0: uphill in some directions, downhill in others.')
      : b.say(`D > 0 und $f_{xx}$ ${h.fxx > 0 ? '> 0' : '< 0'}.`, `D > 0 and $f_{xx}$ ${h.fxx > 0 ? '> 0' : '< 0'}.`);
  return { text: `${where}: ${KIND_NAMES[h.verdict][b.lang]}. ${why}`, tone: 'ok' };
}
export function extResult(b: Base, s: ExtState): string {
  const F = fnOf(s.fn);
  const c = chosen(F, s.ek);
  if (!c) return b.say('keine kritischen Punkte im Inneren', 'no interior critical points');
  const h = hesse(F, c.p[0], c.p[1]);
  return `D = ${nf(b, h.D)}: ${KIND_NAMES[h.verdict][b.lang]}`;
}

const DIRS: readonly { deg: number; de: string; en: string }[] = [
  { deg: 0, de: 'x-Richtung', en: 'x direction' },
  { deg: 90, de: 'y-Richtung', en: 'y direction' },
  { deg: 45, de: 'Diagonale 45°', en: 'diagonal 45°' },
  { deg: 135, de: 'Diagonale 135°', en: 'diagonal 135°' },
];

export function drawExtrema(v: View, stage: Stage, r: Rect, s: ExtState, b: Base): void {
  const F = fnOf(s.fn);
  const c = chosen(F, s.ek);
  const a = frame(v, r, b.say('Hochpunkt, Tiefpunkt, Sattelpunkt', 'Maximum, minimum, saddle point'), '', extMessage(b, s), ['pass', 'trichter'], true);
  const rest = headline(v, a.main, [`$${term(v.lang, F.term)}$`], 15);
  const n = F.critical.length;
  const th = tableHeight(Math.max(1, n));
  const bottomH = Math.max(th, v.compact ? 0 : 150);
  // Bei Aufgabenlinks weder Stellen noch Schnitte zeigen: nur Formel, Karte und Fläche
  const [upper, lower] = b.veiled ? [rest, null] : v.compact ? rows(rest, 0.4) : rows(rest, Math.min(0.56, Math.max(0.45, 1 - (bottomH + 8) / rest.h)));
  const [mapBox, spaceBox] = v.compact ? [upper, null] : cols(upper, 0.5);
  const ext = s.rd ? globalExtrema(F) : null;
  const map = drawMap(v, mapBox, { f: F.f, step: F.step, avoid: [...F.critical.map((k) => k.p), ...(ext ? [ext.max.p, ext.min.p] : [])] });
  const colorOf = (k: Kind | 'offen') => (k === 'max' ? v.th.series[1]! : k === 'min' ? v.th.series[0]! : k === 'sattel' ? v.th.series[4]! : v.th.muted);
  (b.veiled ? [] : F.critical).forEach((k, i) => {
    const h = hesse(F, k.p[0], k.p[1]);
    const at = map.px(k.p);
    // Nummer steht im Punkt, damit sie auf keiner Linie liegt
    dot(v, at, colorOf(h.verdict), c === k ? 11 : 9);
    text(v, String(i + 1), at[0], at[1] + 0.5, { size: 12, weight: 800, align: 'center', base: 'middle', color: v.th.bg });
    v.hit(`crit${i + 1}`, { x: at[0] - 16, y: at[1] - 16, w: 32, h: 32 }, b.say(`Punkt ${i + 1}`, `point ${i + 1}`));
  });
  if (s.rd && !b.veiled) {
    const g = globalExtrema(F, 100);
    for (const [e, col, name] of [
      [g.max, v.th.series[1]!, 'max'],
      [g.min, v.th.series[0]!, 'min'],
    ] as const) {
      const at = map.px(e.p);
      dot(v, at, col, 7, true);
      text(v, name, at[0] + (e.p[0] > 1 ? -20 : 20), at[1] + (e.p[1] > 1 ? 16 : -14), { size: 12, weight: 800, align: 'center', base: 'middle' });
    }
  }
  if (spaceBox) {
    const view3 = stage.view3(spaceBox);
    const sc = scene3d(F.f, F.zs);
    begin3d(view3, sc);
    drawSurface(view3, v, sc, { n: 20 });
    axes3d(view3, v, sc);
    if (c && !b.veiled) drawPoint(view3, v, sc, c.p[0], c.p[1]);
    view3.end();
  }

  if (!lower) return;
  const [graphBox, tableBox] = v.compact ? rows(lower, Math.max(0.45, 1 - (th + 8) / lower.h)) : cols(lower, 0.45);
  const at: Pt = c ? c.p : [0, 0];
  const colors = [v.th.series[3]!, v.th.series[4]!, v.th.series[1]!, v.th.series[0]!];
  const lh = legend(v, graphBox.x + 4, graphBox.y, graphBox.w - 8, DIRS.map((d, i) => ({ label: d[v.lang], color: colors[i]!, dash: i > 1 })));
  drawGraph(v, { x: graphBox.x, y: graphBox.y + lh, w: graphBox.w, h: graphBox.h - lh }, {
    title: b.say('Schnitte durch den Punkt', 'Sections through the point'),
    x: [-0.8, 0.8],
    curves: DIRS.map((d, i) => {
      const u: Pt = [Math.cos((d.deg * Math.PI) / 180), Math.sin((d.deg * Math.PI) / 180)];
      return { f: (t: number) => F.f(at[0] + t * u[0], at[1] + t * u[1]) - F.f(at[0], at[1]), color: colors[i]!, dash: i > 1, width: 2.2 };
    }),
    points: [{ p: [0, 0], color: v.th.text }],
    names: ['t', 'Δz'],
  });
  const data = F.critical.map((k, i) => {
    const h = hesse(F, k.p[0], k.p[1]);
    return [`${i + 1}: (${nf(b, k.p[0])} | ${nf(b, k.p[1])})`, hv(b, h.fxx), hv(b, h.D), KIND_NAMES[h.verdict][v.lang]];
  });
  const tr: Rect = { x: tableBox.x, y: tableBox.y, w: tableBox.w, h: tableBox.h };
  if (data.length) drawTable(v, tr, { head: [b.say('Punkt', 'point'), '$f_{xx}$', 'D', b.say('Kriterium', 'test')], rows: data, widths: [1.5, 0.7, 0.7, 1.2], active: Math.min(n, Math.round(s.ek)) - 1 });
  else text(v, b.say('Keine Punkte mit beiden Ableitungen 0.', 'No points with both derivatives 0.'), tr.x + tr.w / 2, tr.y + 24, { size: 13, align: 'center', color: v.th.muted });
  if (s.rd && !b.veiled) {
    const g = globalExtrema(F, 100);
    const y = tr.y + (data.length ? Math.min(th, tr.h) : 30) + 16;
    if (y < tr.y + tr.h + 2) {
      text(v, `${b.say('Auf dem Quadrat: größter Wert', 'On the square: largest')} ${nf(b, g.max.value)}${g.max.edge ? b.say(' (Rand)', ' (edge)') : ''}`, tr.x + 4, y, { size: 12.5 });
      text(v, `${b.say('kleinster Wert', 'smallest')} ${nf(b, g.min.value)}${g.min.edge ? b.say(' (Rand)', ' (edge)') : ''}`, tr.x + 4, y + 17, { size: 12.5 });
    }
  }
}

/* ---------------- Nebenbedingung ---------------- */

export interface ConsState {
  nf: string;
  nc: number;
  nt: number;
}

export function consValues(s: ConsState) {
  const C = constraintOf(s.nf);
  const p = C.path(s.nt, s.nc);
  const grad = C.grad(p[0], p[1]);
  const gradG = C.gradG(p[0], p[1]);
  const extrema = C.extrema(s.nc);
  const near = extrema.find((e) => Math.hypot(e.p[0] - p[0], e.p[1] - p[1]) < 0.06);
  return { C, p, value: C.f(p[0], p[1]), grad, gradG, parallel: parallelMeasure(grad, gradG), extrema, near };
}

export function consMessage(b: Base, s: ConsState): Message {
  if (b.veiled) return { text: b.say('Wo auf der Nebenbedingung ist der Wert am größten oder kleinsten?', 'Where on the constraint is the value largest or smallest?'), tone: 'info' };
  const v = consValues(s);
  if (v.near)
    return {
      text: b.say(
        `${v.near.kind === 'max' ? 'Größter' : 'Kleinster'} Wert auf dem Weg: Die Höhenlinie berührt die Nebenbedingung, die Gradienten sind parallel.`,
        `${v.near.kind === 'max' ? 'Largest' : 'Smallest'} value on the path: the contour line touches the constraint and the gradients are parallel.`,
      ),
      tone: 'ok',
    };
  return {
    text: b.say('Hier schneidet die Höhenlinie die Nebenbedingung: Man kommt auf dem Weg noch auf höhere und auf tiefere Werte.', 'Here the contour line crosses the constraint: moving along the path still leads to higher and lower values.'),
    tone: 'info',
  };
}
export function consResult(b: Base, s: ConsState): string {
  const v = consValues(s);
  return `${b.say('Wert', 'value')} ${nf(b, v.value)} ${b.say('in', 'at')} (${nf(b, v.p[0])} | ${nf(b, v.p[1])}); ${b.say('Extremwerte', 'extrema')}: ${v.extrema.map((e) => nf(b, v.C.f(e.p[0], e.p[1]))).join(', ')}`;
}

/** Werte auf der Nebenbedingung als Funktion von t. */
export const along = (C: Constraint, c: number) => (t: number): number => {
  const p = C.path(t, c);
  return C.f(p[0], p[1]);
};

export function drawNeben(v: View, stage: Stage, r: Rect, s: ConsState, b: Base): void {
  const val = consValues(s);
  const { C, p } = val;
  const a = frame(v, r, C.name[v.lang], '', consMessage(b, s), C.id === 'produkt' ? ['wanderschuhe', 'berg'] : C.id === 'abstand' ? ['wanderschuhe', 'satellit'] : ['wanderschuhe', 'vulkan'], true);
  const condText = C.cond(nf(b, s.nc));
  const rest = headline(v, a.main, [`$${C.term}$,   ${b.say('nur Punkte mit', 'only points with')} $${condText}$`], 15);
  const [mapSide, other] = v.compact ? rows(rest, 0.56) : cols(rest, 0.54);
  const lh = legend(v, mapSide.x + 4, mapSide.y, mapSide.w - 8, [
    { label: b.say('Nebenbedingung', 'constraint'), color: v.th.series[3]! },
    { label: '∇f', color: v.th.series[1]! },
    { label: b.say('∇g (Nebenbedingung)', '∇g (constraint)'), color: v.th.series[4]! },
    { label: b.say('Höhenlinie durch P', 'contour through P'), color: v.th.text },
  ]);
  const map = drawMap(v, { x: mapSide.x, y: mapSide.y + lh, w: mapSide.w, h: mapSide.h - lh }, { f: C.f, step: C.step, mark: val.value, avoid: [p] });
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(map.plot.x, map.plot.y, map.plot.w, map.plot.h);
  g.clip();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 4;
  g.beginPath();
  for (let i = 0; i <= 100; i++) {
    const q = map.px(C.path(i / 100, s.nc));
    if (i) g.lineTo(q[0], q[1]);
    else g.moveTo(q[0], q[1]);
  }
  g.stroke();
  g.restore();
  const P = map.px(p);
  const unit = (w: Pt, len: number): Pt => {
    const n = Math.hypot(w[0], w[1]);
    return n < 1e-9 ? P : map.px([p[0] + (w[0] / n) * len, p[1] + (w[1] / n) * len]);
  };
  if (!b.veiled) {
    for (const e of val.extrema) dot(v, map.px(e.p), e.kind === 'max' ? v.th.series[1]! : v.th.series[0]!, 6, true);
    arrowPx(v, P, unit(val.gradG, 0.55), v.th.series[4]!, 4);
    arrowPx(v, P, unit(val.grad, 0.85), v.th.series[1]!, 2.5);
  }
  dot(v, P, v.th.text, 6);

  const [space, graphBox] = v.compact ? [null, other] : rows(other, 0.5);
  if (space) {
    const view3 = stage.view3(space);
    const sc = scene3d(C.f, C.id === 'abstand' ? 0.3 : 0.45);
    begin3d(view3, sc);
    drawSurface(view3, v, sc, { n: 18, alpha: 0.55 });
    const pts = Array.from({ length: 97 }, (_, i) => C.path(i / 96, s.nc));
    view3.polyline(pts.map(([x, y]) => [x, y, sc.floor] as Vec3), { color: v.th.series[3]!, width: 2.5 });
    view3.polyline(pts.map(([x, y]) => [x, y, C.f(x, y) * sc.zs] as Vec3), { color: v.th.series[3]!, width: 4, depthBias: 0.3 });
    axes3d(view3, v, sc);
    drawPoint(view3, v, sc, p[0], p[1]);
    view3.end();
  }
  const f = along(C, s.nc);
  drawGraph(v, graphBox, {
    title: b.say('Höhe auf dem Weg (t von 0 bis 1)', 'Height along the path (t from 0 to 1)'),
    x: [0, 1],
    curves: b.veiled ? [] : [{ f, color: v.th.series[3]! }],
    points: b.veiled ? [] : [{ p: [s.nt, val.value], color: v.th.text }],
    at: s.nt,
    names: ['t', 'f'],
  });
}