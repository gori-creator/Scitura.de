/** Ansicht „Bragg“: Drehkristall mit Zählrohr, Gitterebenen und aufgenommenes Spektrum. */
import { subText, withAlpha, type Rect } from '../../../sim-core';
import { arrow, axes, card, chips, dot, line, mainColor, polyline, say, table, text, title, badColor, okColor, type Message, type Tv, type View } from './common';
import { page, tail, type Shot } from './layout';
import { braggAngle, counterRate, lambdaOf, pathDifference, twoWaveAmplitude, ORDER_WEIGHT, hasLines, type Anode, type Crystal } from './model';
import { anodeName } from './scene-tube';

export interface BraggState {
  crystal: Crystal;
  /** Glanzwinkel in Grad. */
  th: number;
  anode: Anode;
  U: number;
  I: number;
  /** Fortschritt der Aufnahme 0…1 (1 = vollständig). */
  scan: number;
  hidden: boolean;
}

export const TH_MIN = 2;
export const TH_MAX = 40;

/** Wellenlänge, mit der das Gitterbild gezeichnet wird: die Kα-Linie (falls angeregt), sonst 1,5·λ_min. */
export function probeLambda(s: Pick<BraggState, 'anode' | 'U'>): number {
  return hasLines(s.U, s.anode) ? lambdaOf(s.anode.Ka) : (1.5 * 1239.842) / s.U;
}

/** Amplitude der zwei reflektierten Wellen in Prozent der vollen Verstärkung. */
export const amplitudePercent = (s: BraggState): number => Math.round(twoWaveAmplitude(pathDifference(s.th, s.crystal.d), probeLambda(s)) * 100);

export function braggRows(t: Pick<Tv, 'lang' | 'fmt'>, s: BraggState): string[][] {
  const hide = (x: string): string => (s.hidden ? '?' : x);
  const path = pathDifference(s.th, s.crystal.d);
  const l = probeLambda(s);
  return [
    [say(t, 'Ebenenabstand d', 'Plane spacing d'), `${t.fmt.fixed(s.crystal.d, 1)} pm`],
    [say(t, 'Glanzwinkel θ', 'Glancing angle θ'), `${t.fmt.fixed(s.th, 1)}°`],
    [say(t, 'Gangunterschied 2d·sin θ', 'Path difference 2d·sin θ'), hide(`${t.fmt.fixed(path, 1)} pm`)],
    [say(t, 'λ für n = 1', 'λ for n = 1'), hide(`${t.fmt.fixed(path, 1)} pm`)],
    [say(t, 'λ für n = 2', 'λ for n = 2'), hide(`${t.fmt.fixed(path / 2, 1)} pm`)],
    [say(t, 'Testwelle λ', 'Test wave λ'), `${t.fmt.fixed(l, 1)} pm`],
    [say(t, 'Verstärkung der Testwelle', 'Reinforcement of test wave'), hide(`${amplitudePercent(s)} %`)],
  ];
}

export function braggMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: BraggState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus: Bei welchem Winkel schlägt das Zählrohr aus?', 'Predict: at which angle does the counter respond?') };
  const a = amplitudePercent(s);
  if (a >= 95) return { tone: 'ok', text: say(t, 'Gangunterschied ≈ ganzes Vielfaches von λ: Die Teilwellen verstärken sich.', 'Path difference ≈ whole multiple of λ: the partial waves reinforce each other.') };
  if (a <= 20) return { tone: 'no', text: say(t, 'Gangunterschied ≈ halbes Vielfaches: Die Teilwellen löschen sich aus. Ein Kristall ist kein Spiegel.', 'Path difference ≈ half a multiple: the partial waves cancel. A crystal is not a mirror.') };
  return { tone: 'info', text: say(t, 'Drehe den Kristall, bis der Gangunterschied genau n·λ ist.', 'Rotate the crystal until the path difference is exactly n·λ.') };
}

export function braggShots(v: Pick<View, 'lang'>, s: BraggState): Shot[] {
  const crystal: Shot =
    s.crystal.id === 'nacl'
      ? { key: 'salz', caption: say(v, 'Kochsalzkristall (NaCl)', 'rock salt crystal (NaCl)') }
      : s.crystal.id === 'lif'
        ? { key: 'lif', caption: say(v, 'Lithiumfluorid-Kristall', 'lithium fluoride crystal') }
        : { key: 'steinsalz', caption: say(v, 'Kristalle wie KBr sind kubisch', 'crystals like KBr are cubic') };
  return [
    crystal,
    { key: 'zaehlrohr', caption: say(v, 'Zählrohr', 'counter tube') },
    { key: 'schulgeraet', caption: say(v, 'Drehkristall-Gerät', 'rotating crystal unit') },
    { key: 'diamant', caption: say(v, 'Diamant: Aufbau mit Röntgen bestimmt', 'diamond: structure found by X-rays') },
    { key: 'silicium', caption: say(v, 'Silicium-Einkristall', 'silicon single crystal') },
    { key: 'salz', caption: say(v, 'Salzkristall', 'salt crystal') },
  ].filter((x, i, all) => all.findIndex((y) => y.key === x.key) === i) as Shot[];
}

/** Röhre, Kristall und Zählrohr unter 2θ. */
function apparatus(v: View, rr: Rect, s: BraggState): void {
  card(v, rr);
  const g = v.g;
  const cx = rr.x + rr.w * 0.5;
  const cy = rr.y + rr.h - 30;
  const arm = Math.min(rr.w * 0.36, rr.h - 52);
  const a = (-s.th * Math.PI) / 180;
  const half = Math.min(34, rr.w * 0.09);
  const beamFrom = rr.x + 30;
  polyline(v, [[beamFrom, cy], [cx, cy]], v.th.series[1]!, 3);
  polyline(v, [[cx, cy], [cx + arm, cy]], withAlpha(v.th.muted, 0.8), 1, [4, 4]);
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.75);
  g.fillRect(rr.x + 12, cy - 10, 20, 20);
  g.restore();
  polyline(v, [[cx - half * Math.cos(a), cy - half * Math.sin(a)], [cx + half * Math.cos(a), cy + half * Math.sin(a)]], v.th.text, 6);
  const dx = cx + arm * Math.cos(2 * a);
  const dy = cy + arm * Math.sin(2 * a);
  const rate = counterRate(s.th, s.crystal.d, s.U, s.anode, s.I);
  const top = Math.max(1e-12, ...Array.from({ length: 120 }, (_, i) => counterRate(TH_MIN + (i / 119) * (TH_MAX - TH_MIN), s.crystal.d, s.U, s.anode, s.I)));
  polyline(v, [[cx, cy], [dx, dy]], withAlpha(v.th.series[1]!, s.hidden ? 0.2 : 0.15 + 0.85 * Math.min(1, rate / top)), 3);
  g.save();
  g.translate(dx, dy);
  g.rotate(2 * a);
  g.fillStyle = withAlpha(v.th.text, 0.8);
  g.fillRect(-4, -7, 26, 14);
  g.restore();
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(cx, cy, half * 1.5, a, 0);
  g.stroke();
  g.restore();
  subText(g, 'θ', cx + half * 1.5 + 6, cy - 3, { size: 14, family: v.th.mathFont, weight: 700, color: v.th.text, align: 'left', halo: v.th.bg });
  text(v, say(v, 'Röhre', 'tube'), rr.x + 12, cy + 24, { color: v.th.muted });
  text(v, say(v, 'Kristall', 'crystal'), cx, cy + 24, { align: 'center', color: v.th.muted });
  text(v, say(v, `Zählrohr bei 2θ = ${v.fmt.num(2 * s.th, 1)}°`, `counter at 2θ = ${v.fmt.num(2 * s.th, 1)}°`), rr.x + 10, rr.y + 17, { color: v.th.muted });
}

/**
 * Zwei Gitterebenen, zwei Strahlen und die Summe der beiden reflektierten Wellen.
 * Der Gangunterschied ist der doppelte Lotabschnitt d·sin θ (markiert).
 */
function lattice(v: View, rr: Rect, s: BraggState, phase: number): void {
  card(v, rr);
  const g = v.g;
  const t = (s.th * Math.PI) / 180;
  const gap = Math.min(rr.h * 0.22, 36);
  const y1 = rr.y + rr.h * 0.42;
  const y2 = y1 + gap;
  const cx = rr.x + rr.w * 0.36;
  const reach = Math.min(rr.w * 0.26, (y1 - rr.y - 20) / Math.max(0.05, Math.sin(t)), 120);
  for (const y of [y1, y2]) {
    polyline(v, [[rr.x + 12, y], [rr.x + rr.w * 0.66, y]], withAlpha(v.th.text, 0.45), 1.4);
    for (let x = rr.x + 20; x < rr.x + rr.w * 0.66; x += 26) dot(v, x, y, 3.2, mainColor(v));
  }
  const ray = (x: number, y: number, col: string) => {
    arrow(v, x - reach * Math.cos(t), y - reach * Math.sin(t), x, y, col, 1.8);
    arrow(v, x, y, x + reach * Math.cos(t), y - reach * Math.sin(t), col, 1.8);
  };
  ray(cx, y1, v.th.series[1]!);
  ray(cx, y2, v.th.series[3]!);
  // Umweg des unteren Strahls: Lote vom oberen Auftreffpunkt auf den unteren Strahl
  const foot = gap * Math.sin(t);
  for (const dir of [-1, 1]) {
    const fx = cx + dir * foot * Math.cos(t);
    const fy = y2 - foot * Math.sin(t);
    polyline(v, [[cx, y1], [fx, fy]], v.th.text, 1.2, [3, 3]);
    polyline(v, [[cx, y2], [fx, fy]], okColor(v), 3.5);
  }
  // Summenwelle am rechten Rand
  const amp = s.hidden ? 0 : twoWaveAmplitude(pathDifference(s.th, s.crystal.d), probeLambda(s));
  const wx = rr.x + rr.w * 0.7;
  const ww = rr.w * 0.27;
  const wy = rr.y + rr.h * 0.46;
  polyline(v, [[wx, wy], [wx + ww, wy]], withAlpha(v.th.muted, 0.6), 1);
  const pts: [number, number][] = [];
  for (let i = 0; i <= 60; i++) pts.push([wx + (ww * i) / 60, wy - amp * 18 * Math.sin((i / 60) * Math.PI * 5 - phase * Math.PI * 2)]);
  polyline(v, pts, badColor(v), 2.2);
  line(v, say(v, 'Summe', 'sum'), wx + ww / 2, rr.y + 18, ww, { align: 'center', color: v.th.muted });
  line(v, say(v, 'grün: Umweg = 2d·sin θ', 'green: detour = 2d·sin θ'), rr.x + 10, rr.y + rr.h - 9, rr.w - 20, { color: okColor(v) });
}

function scanChart(v: View, rr: Rect, s: BraggState): void {
  card(v, rr);
  const n = 380;
  const data = Array.from({ length: n + 1 }, (_, i) => {
    const th = TH_MIN + (i / n) * (TH_MAX - TH_MIN);
    return [th, counterRate(th, s.crystal.d, s.U, s.anode, s.I)] as const;
  });
  const top = 1.45 * Math.max(1e-12, ...data.map((q) => q[1]));
  const a = axes(v, rr, { xMin: 0, xMax: TH_MAX, yMax: top, yNumbers: false, xTicks: [0, 10, 20, 30, 40], xLabel: say(v, 'Glanzwinkel θ in °', 'glancing angle θ in °'), yLabel: say(v, 'Zählrate (relativ)', 'count rate (relative)') });
  if (s.hidden) return;
  const limit = TH_MIN + s.scan * (TH_MAX - TH_MIN);
  polyline(v, data.filter((q) => q[0] <= limit + 1e-9).map(([x, y]) => [a.x(x), a.y(y)] as const), mainColor(v), 2);
  polyline(v, [[a.x(s.th), a.area.y], [a.x(s.th), a.area.y + a.area.h]], badColor(v), 1.3, [4, 3]);
  dot(v, a.x(s.th), a.y(counterRate(s.th, s.crystal.d, s.U, s.anode, s.I)), 4, badColor(v));
  if (s.scan >= 1 && hasLines(s.U, s.anode)) {
    const l = lambdaOf(s.anode.Ka);
    let lastX = -100;
    ORDER_WEIGHT.forEach((_, i) => {
      const th = braggAngle(l, s.crystal.d, i + 1);
      if (th === null || th > TH_MAX || th < TH_MIN) return;
      const x = a.x(th);
      if (x - lastX < 24) return;
      lastX = x;
      subText(v.g, `n=${i + 1}`, x + 15, a.area.y + 8, { size: 12, family: v.th.font, weight: 600, color: v.th.muted, halo: v.th.bg });
    });
  }
}

export function drawBragg(v: View, r: Rect, s: BraggState, phase: number): void {
  title(v, say(v, `Bragg am ${s.crystal.formula}-Kristall`, `Bragg at the ${s.crystal.formula} crystal`), r.w, v.compact ? '' : `${anodeName(v, s.anode)}, ${v.fmt.num(s.U, 0)} kV`);
  let y = r.y + 30;
  y += chips(v, r.x + 8, y, r.w - 16, (['lif', 'nacl', 'kbr'] as const).map((id) => ({ id: `cr-${id}`, label: { lif: 'LiF', nacl: 'NaCl', kbr: 'KBr' }[id], active: s.crystal.id === id })), 3, 30) + 8;
  const p = page(v, r, y);
  const rows = braggRows(v, s);
  const head = [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')];
  if (p.wide) {
    const h = p.bottom - y;
    const aH = Math.min(190, h * 0.3);
    const lH = Math.min(190, h * 0.33);
    apparatus(v, { x: p.left.x, y, w: p.left.w, h: aH }, s);
    lattice(v, { x: p.left.x, y: y + aH + 8, w: p.left.w, h: lH }, s, phase);
    scanChart(v, { x: p.left.x, y: y + aH + lH + 16, w: p.left.w, h: h - aH - lH - 16 }, s);
    const th = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1.3, 1], rowH: 23 });
    tail(v, p, y + th + 8, braggMessage(v, s), braggShots(v, s));
  } else {
    const h = p.limit - y;
    const lH = Math.min(118, h * 0.3);
    const cH = Math.min(150, h * 0.37);
    lattice(v, { x: p.left.x, y, w: p.left.w, h: lH }, s, phase);
    scanChart(v, { x: p.left.x, y: y + lH + 8, w: p.left.w, h: cH }, s);
    const th = table(v, p.left.x, y + lH + cH + 16, p.left.w, head, [rows[1]!, rows[2]!, rows[5]!, rows[6]!], { widths: [1.4, 1], rowH: 19 });
    tail(v, p, y + lH + cH + th + 24, braggMessage(v, s), braggShots(v, s));
  }
}
