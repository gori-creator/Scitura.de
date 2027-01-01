/** Ansichten „Lac-Operon“, „Trp-Operon“ und „Mutanten“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { lacState, MUTATIONS, trpState, type Mutation } from './model';
import { sceneWithLegend, type SceneState } from './operon';
import { drawSwitch } from './switches';

export interface Motion {
  /** 1 = Repressor auf dem Operator */
  dock: number;
  /** 0 … 1 kleines Molekül gebunden */
  ligand: number;
}

export function lacScene(lac: boolean, glu: boolean, m: Motion, mut: Mutation = 'keine'): SceneState {
  const s = lacState({ lac, glu, mut });
  return { kind: 'lac', dock: m.dock, ligand: m.ligand, camp: s.camp, level: s.mrna > 50 ? 2 : s.mrna > 1 ? 1 : 0, lac, glu, trp: false, mut };
}

export function trpScene(trp: boolean, m: Motion): SceneState {
  const s = trpState(trp);
  return { kind: 'trp', dock: m.dock, ligand: m.ligand, camp: false, level: s.mrna > 50 ? 2 : 0, lac: false, glu: false, trp, mut: 'keine' };
}

/** mRNA als große Zahl mit Messbalken */
function gauge(v: PanelView, r: Rect, mrna: number | null, sub: string[]): void {
  const g = v.g;
  const value = mrna === null ? '?' : `${v.fmt.num(mrna, mrna % 1 ? 1 : 0)} %`;
  label(v, v.tr('mrnaLabel'), r.x, r.y + 8, { size: 13, weight: 700 });
  label(v, value, r.x + r.w, r.y + 10, { size: 22, weight: 750, align: 'right' });
  const by = r.y + 26;
  roundRect(g, r.x, by, r.w, 12, 6);
  g.fillStyle = withAlpha(v.th.text, 0.09);
  g.fill();
  if (mrna !== null) {
    roundRect(g, r.x, by, Math.max(4, (r.w * mrna) / 100), 12, 6);
    g.fillStyle = v.th.series[4]!;
    g.fill();
  }
  label(v, v.tr('mrnaOf'), r.x, by + 24, { size: 11.5, color: v.th.muted });
  sub.forEach((s, i) => label(v, s, r.x, by + 43 + i * 17, { size: fit(v, s, 13, r.w, 650), weight: 650 }));
}

function infoCard(v: PanelView, r: Rect, narrow: boolean, title: string, text: string, color: string, mrna: number | null, sub: string[]): void {
  card(v, r, color);
  if (narrow) {
    const y = cardTitle(v, r, title, color);
    gauge(v, { x: r.x + 14, y, w: r.w - 28, h: 60 }, mrna, []);
    let yy = y + 70;
    const chips = sub.join(' · ');
    if (chips) {
      label(v, chips, r.x + 14, yy, { size: fit(v, chips, 13, r.w - 28, 650), weight: 650 });
      yy += 13;
    }
    paragraph(v, text, r.x + 14, yy, r.w - 28, { size: 13.5, maxH: r.y + r.h - yy - 6 });
    return;
  }
  const gw = Math.min(190, r.w * 0.28);
  gauge(v, { x: r.x + 18, y: r.y + 10, w: gw - 10, h: r.h - 20 }, mrna, sub);
  const x = r.x + gw + 26;
  label(v, title, x, r.y + 18, { size: fit(v, title, 15, r.x + r.w - x - 10, 700), weight: 700 });
  paragraph(v, text, x, r.y + 32, r.x + r.w - x - 14, { size: 13.5, maxH: r.h - 36 });
}

interface Layout {
  narrow: boolean;
  top: Rect;
  scene: Rect;
  info: Rect;
}

function layout(r: Rect, topRows: number, infoH: number): Layout {
  const f = frame(r);
  const { pad, gap } = f;
  const full = r.w - 2 * pad;
  const th = topRows * 46 + (topRows - 1) * 6;
  const top = { x: pad, y: pad, w: full, h: th };
  const info = { x: pad, y: r.h - pad - infoH, w: full, h: infoH };
  const scene = { x: pad, y: pad + th + gap, w: full, h: info.y - gap - (pad + th + gap) };
  return { narrow: f.narrow, top, scene, info };
}

function sceneCard(v: PanelView, r: Rect, s: SceneState): void {
  card(v, r);
  sceneWithLegend(v, r, s);
}

export function drawLac(v: PanelView, r: Rect, s: { lac: boolean; glu: boolean }, m: Motion): void {
  const f = frame(r);
  const narrow = f.narrow;
  const l = layout(r, 1, narrow ? Math.round(Math.min(210, r.h * 0.31)) : 112);
  const w = Math.min(280, (l.top.w - 8) / 2);
  const x0 = l.top.x + (l.top.w - 2 * w - 8) / 2;
  drawSwitch(v, { x: x0, y: l.top.y, w, h: l.top.h }, 'lac', s.lac);
  drawSwitch(v, { x: x0 + w + 8, y: l.top.y, w, h: l.top.h }, 'glu', s.glu);
  const st = lacState(s);
  const scene = lacScene(s.lac, s.glu, m);
  if (v.hide) scene.veiled = v.tr('qSpot');
  sceneCard(v, l.scene, scene);
  const state = !s.lac ? 'Off' : s.glu ? 'Glu' : 'On';
  const color = v.th.series[state === 'Off' ? 1 : state === 'Glu' ? 3 : 2]!;
  if (v.hide) infoCard(v, l.info, narrow, v.tr('mutVeil'), v.tr('askState'), v.th.series[4]!, null, []);
  else
    infoCard(
      v,
      l.info,
      narrow,
      v.tr(`h_lac${state}`),
      `${v.tr(`x_lac${state}`)}${state === 'Off' && st.camp && !narrow ? ` ${v.tr('x_lacOffCamp')}` : ''}`,
      color,
      st.mrna,
      [v.tr(st.camp ? 'campMuch' : 'campLittle'), v.tr(st.bound ? 'repOnShort' : 'repOffShort')],
    );
}

export function drawTrp(v: PanelView, r: Rect, trp: boolean, m: Motion): void {
  const f = frame(r);
  const narrow = f.narrow;
  const l = layout(r, 1, narrow ? Math.round(Math.min(200, r.h * 0.29)) : 112);
  const w = Math.min(300, l.top.w);
  drawSwitch(v, { x: l.top.x + (l.top.w - w) / 2, y: l.top.y, w, h: l.top.h }, 'trp', trp);
  const st = trpState(trp);
  const scene = trpScene(trp, m);
  if (v.hide) scene.veiled = v.tr('qSpot');
  sceneCard(v, l.scene, scene);
  if (v.hide) infoCard(v, l.info, narrow, v.tr('mutVeil'), v.tr('askState'), v.th.series[4]!, null, []);
  else infoCard(v, l.info, narrow, v.tr(trp ? 'h_trpOn' : 'h_trpOff'), v.tr(trp ? 'x_trpOn' : 'x_trpOff'), v.th.series[trp ? 1 : 2]!, st.mrna, [v.tr(st.bound ? 'repOnShort' : 'repOffShort')]);
}

export function drawMutant(v: PanelView, r: Rect, s: { fall: Mutation; lac: boolean; tip: 'offen' | 'ja' | 'nein' }, m: Motion): void {
  const f = frame(r);
  const { pad, gap, narrow } = f;
  const full = r.w - 2 * pad;
  const cols = narrow ? 3 : 6;
  const cw = (full - (cols - 1) * 6) / cols;
  const ch = narrow ? 32 : 36;
  MUTATIONS.forEach((mu, i) => {
    const q: Rect = { x: pad + (i % cols) * (cw + 6), y: pad + Math.floor(i / cols) * (ch + 6), w: cw, h: ch };
    chip(v, q, v.tr(`mf_${mu}`), mu === s.fall, v.th.series[mu === 'keine' ? 2 : 1]!, 14);
    v.hit(`fall_${mu}`, q, v.tr(`mf_${mu}`));
  });
  const y = pad + Math.ceil(6 / cols) * (ch + 6);
  // Breite, aber niedrige Bühne: Schalter und Ergebnis rechts neben der Zelle, sonst bleibt ihr kaum Höhe
  const beside = !narrow && r.h < 440;
  const w = beside ? 214 : Math.min(280, full);
  const sw: Rect = beside ? { x: r.w - pad - w, y: y + 2, w, h: 44 } : { x: pad + (full - w) / 2, y, w, h: 44 };
  drawSwitch(v, sw, 'lac', s.lac);
  const below = sw.y + 44 + gap;
  const ih = narrow ? Math.round(Math.min(204, r.h * 0.29)) : 128;
  const info: Rect = beside ? { x: sw.x, y: below, w, h: r.h - pad - below } : { x: pad, y: r.h - pad - ih, w: full, h: ih };
  const sc: Rect = beside ? { x: pad, y: sw.y, w: full - w - gap, h: r.h - pad - sw.y } : { x: pad, y: below, w: full, h: info.y - gap - below };
  const st = lacState({ lac: s.lac, glu: false, mut: s.fall });
  const scene = lacScene(s.lac, false, m, s.fall);
  const open = !v.hide && s.tip !== 'offen';
  if (!open) scene.veiled = v.tr('mutVeil');
  sceneCard(v, sc, scene);

  const right = (s.tip === 'ja') === st.betaGal;
  const color = !open ? v.th.series[0]! : v.th.series[right ? 2 : 3]!;
  card(v, info, color);
  const ix = info.x + 14;
  const iw = info.w - 28;
  let yy = info.y + 10;
  const cond = v.tr('mutCond', { f: v.tr(`mf_${s.fall}`), l: v.tr(s.lac ? 'withLac' : 'noLac') });
  label(v, cond, ix, yy + 7, { size: fit(v, cond, 12.5, iw), color: v.th.muted });
  yy += 18;
  const q = v.tr('mutAsk');
  if (beside) yy += paragraph(v, q, ix, yy, iw, { size: 14, weight: 700, maxH: 40 }) + 6;
  else {
    label(v, q, ix, yy + 9, { size: fit(v, q, 15, iw, 700), weight: 700 });
    yy += 22;
  }
  const bw = beside ? iw : Math.min(230, (iw - 8) / 2);
  (['ja', 'nein'] as const).forEach((t, i) => {
    const b: Rect = beside ? { x: ix, y: yy + i * 38, w: bw, h: 34 } : { x: ix + i * (bw + 8), y: yy, w: bw, h: 34 };
    const text = v.tr(t === 'ja' ? 'yes' : 'no');
    chip(v, b, text, s.tip === t, v.th.series[0]!, 14);
    v.hit(`tipp_${t}`, b, text);
  });
  yy += beside ? 80 : 40;
  if (!open) {
    paragraph(v, v.tr(`md_${s.fall}`), ix, yy, iw, { size: 13.5, maxH: info.y + info.h - yy - 4 });
    return;
  }
  const head = `${v.tr(right ? 'mutRight' : 'mutWrong')} ${v.tr(st.betaGal ? 'isYes' : 'isNo')}`;
  yy += paragraph(v, head, ix, yy, iw, { size: 13.5, weight: 700, maxH: 36 });
  paragraph(v, v.tr(`mr_${s.fall}`), ix, yy, iw, { size: 13, maxH: info.y + info.h - yy - 4 });
}
