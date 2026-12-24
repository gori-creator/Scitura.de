/**
 * Ansicht „Versuch“: Ethen aus Ethanol. Mit Ethanol getränkte Mineralwolle
 * und Aluminiumoxid im schräg eingespannten Reagenzglas, Brenner,
 * Gasableitung in eine pneumatische Wanne mit fünf Auffanggläsern. Das
 * erste Gas ist Luft aus der Apparatur; danach kommt Ethen. Bromwasser-Probe
 * je Glas, Zoom auf die Teilchen, Gasvolumen über der Zeit.
 */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { checkBalance, drawAtom, mixColor, parseEquation } from '../../../sim-core/chem';
import { card, cardTitle, equationText, label, legend, measure, miniPlot, paragraph, pill, wrap, type View } from './common';
import { decolorization, EXP_EQUATIONS, TUBE_COUNT, TUBE_VOL, tubeEtheneFraction, tubeFill, type ExpState } from './model';

export interface ExperimentView {
  exp: ExpState;
  /** Verlauf: [t, Luft gesammelt, Ethen gesammelt] */
  history: readonly [number, number, number][];
  selected: number;
  running: boolean;
  numbers: boolean;
  /** reale Zeit (s) für Farbübergänge */
  now: number;
  /** Bromwasser-Probe: Zeitpunkt (reale Zeit) je Glas oder null */
  testedAt: readonly (number | null)[];
}

/** Stofffarbe von Bromwasser (gelbbraun), feste Farbe. */
export function bromineColor(v: View, decol: number): string {
  const brown = '#c9822e';
  const clear = v.th.dark ? '#9fb4c8' : '#d8e6f0';
  return mixColor(brown, clear, Math.max(0, Math.min(1, decol)));
}

/** Fortschritt der Entfärbung nach Zugabe (2 s Schütteln). */
export function testProgress(testedAt: number | null, now: number, still: boolean): number {
  if (testedAt === null) return 0;
  return still ? 1 : Math.max(0, Math.min(1, (now - testedAt) / 2));
}

/** Deckende Plakette hinter Text auf dem Foto. */
function plate(v: View, x: number, y: number, w: number, h: number): void {
  v.g.save();
  v.g.fillStyle = withAlpha(v.th.bg, 0.94);
  v.g.strokeStyle = withAlpha(v.th.text, 0.14);
  v.g.lineWidth = 1;
  roundRect(v.g, x, y, w, h, 6);
  v.g.fill();
  v.g.stroke();
  v.g.restore();
}

/** Beschriftung eines Geräts auf einer Plakette, in der Fläche gehalten. */
function tag(v: View, area: Rect, s: string, x: number, y: number, o: { size?: number; color?: string; weight?: number; align?: 'center' | 'left' } = {}): void {
  const size = o.size ?? 11.5;
  const w = measure(v, s, size, o.weight ?? 400) + 12;
  const left = Math.max(area.x + 4, Math.min(area.x + area.w - w - 4, o.align === 'left' ? x - 6 : x - w / 2));
  plate(v, left, y - size * 0.8, w, size * 1.6);
  label(v, s, left + w / 2, y, { size, color: o.color, weight: o.weight, align: 'center' });
}

/** Mehrzeiliger Hinweis auf deckender Plakette am oberen Rand. */
function notice(v: View, area: Rect, s: string, size: number, o: { color?: string; weight?: number; maxLines: number }): void {
  const width = area.w - 32;
  const lines = Math.min(o.maxLines, wrap(v, s, width, size, o.weight).length);
  plate(v, area.x + 8, area.y + 8, area.w - 16, lines * size * 1.38 + 10);
  paragraph(v, s, area.x + 16, area.y + 13, width, { size, color: o.color, weight: o.weight, maxLines: o.maxLines });
}

function drawBench(v: View, r: Rect): void {
  const g = v.g;
  const img = v.image('abzug');
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  if (img) {
    drawImageFit(g, img, r, 'cover');
    g.fillStyle = withAlpha(v.th.bg, v.th.dark ? 0.35 : 0.15);
    g.fillRect(r.x, r.y, r.w, r.h);
  } else {
    const wall = g.createLinearGradient(0, r.y, 0, r.y + r.h);
    wall.addColorStop(0, v.th.dark ? '#1b2330' : '#eef2f6');
    wall.addColorStop(1, v.th.dark ? '#141a24' : '#dfe5ec');
    g.fillStyle = wall;
    g.fillRect(r.x, r.y, r.w, r.h);
    g.fillStyle = v.th.dark ? '#2a313c' : '#c9cfd6';
    g.fillRect(r.x, r.y + r.h * 0.86, r.w, r.h * 0.14);
  }
  g.restore();
}

/** Laborstativ: Foto oder gezeichnete Stange mit Fuß. */
function drawStand(v: View, x: number, bench: number, h: number): void {
  const g = v.g;
  const img = v.image('stativ');
  if (img) {
    const w = (h * img.width) / img.height;
    drawImageFit(g, img, { x: x - w * 0.2, y: bench - h, w, h }, 'contain');
    return;
  }
  g.save();
  g.fillStyle = v.th.dark ? '#5a6472' : '#6f7884';
  roundRect(g, x - 8, bench - 8, 70, 8, 3);
  g.fill();
  g.fillStyle = v.th.dark ? '#9aa4b2' : '#8a939e';
  g.fillRect(x - 2, bench - h, 5, h - 6);
  g.restore();
}

/** Gasbrenner: Foto oder gezeichnet; Flamme immer gezeichnet. */
function drawBurner(v: View, cx: number, bench: number, h: number, on: boolean, time: number): number {
  const g = v.g;
  const img = v.image('brenner');
  const w = h * 0.42;
  if (img) drawImageFit(g, img, { x: cx - w / 2, y: bench - h, w, h }, 'contain');
  else {
    g.save();
    g.fillStyle = v.th.dark ? '#6c7480' : '#7d8692';
    roundRect(g, cx - w / 2, bench - h * 0.14, w, h * 0.14, 4);
    g.fill();
    g.fillStyle = v.th.dark ? '#9aa3ae' : '#a6aeb8';
    g.fillRect(cx - w * 0.12, bench - h, w * 0.24, h * 0.88);
    g.restore();
  }
  const top = bench - h;
  if (on) {
    const fl = h * 0.55 * (1 + 0.06 * Math.sin(time * 17));
    g.save();
    const grad = g.createLinearGradient(0, top - fl, 0, top);
    grad.addColorStop(0, withAlpha('#4d7cff', 0));
    grad.addColorStop(0.5, withAlpha('#4d7cff', 0.55));
    grad.addColorStop(1, withAlpha('#7fd0ff', 0.9));
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(cx - w * 0.14, top);
    g.quadraticCurveTo(cx - w * 0.2, top - fl * 0.5, cx, top - fl);
    g.quadraticCurveTo(cx + w * 0.2, top - fl * 0.5, cx + w * 0.14, top);
    g.closePath();
    g.fill();
    g.fillStyle = withAlpha('#9fe0ff', 0.85);
    g.beginPath();
    g.moveTo(cx - w * 0.07, top);
    g.quadraticCurveTo(cx, top - fl * 0.5, cx + w * 0.07, top);
    g.fill();
    g.restore();
  }
  return top;
}

/**
 * Pneumatische Wanne: Foto (leer, 1024 × 512, Glaswanne x 23 … 1001, y 111 … 400,
 * Innenraum x 90 … 935, y 140 … 345) oder gezeichnet; Wasser gezeichnet.
 * Gibt die Wasserlinie zurück.
 */
function drawTrough(v: View, r: Rect): number {
  const g = v.g;
  const img = v.image('wanne');
  // Mit Foto: Breite der Glaswanne = r.w, Unterkante auf r.y + r.h, Seitenverhältnis bleibt
  const s = r.w / 978;
  const photoTop = r.y + r.h - 289 * s;
  const inL = r.x + (90 - 23) * s;
  const inR = r.x + (935 - 23) * s;
  const inFloor = r.y + r.h - (400 - 345) * s;
  const inTop = photoTop + (140 - 111) * s;
  const water = img ? inTop + (inFloor - inTop) * 0.3 : r.y + r.h * 0.3;
  const wl = img ? inL : r.x + 4;
  const wr = img ? inR : r.x + r.w - 4;
  const wb = img ? inFloor : r.y + r.h - 4;
  g.save();
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.24 : 0.16);
  g.fillRect(wl, water, wr - wl, wb - water);
  g.strokeStyle = withAlpha(v.th.series[0]!, 0.6);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(wl, water);
  g.lineTo(wr, water);
  g.stroke();
  g.restore();
  if (img) g.drawImage(img, r.x - 23 * s, r.y + r.h - 400 * s, 1024 * s, 512 * s);
  else {
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(r.x, r.y);
    g.lineTo(r.x, r.y + r.h);
    g.lineTo(r.x + r.w, r.y + r.h);
    g.lineTo(r.x + r.w, r.y);
    g.stroke();
    g.restore();
  }
  return water;
}

/** Umgedrehtes Auffangglas: oben geschlossen, Gasraum oben, Wasser darunter. */
function drawCollector(v: View, x: number, top: number, w: number, h: number, fill: number, selected: boolean, active: boolean): void {
  const g = v.g;
  const gasH = (h - 4) * fill;
  g.save();
  // Glas
  g.beginPath();
  g.moveTo(x - w / 2, top + h);
  g.lineTo(x - w / 2, top + w / 2);
  g.arc(x, top + w / 2, Math.max(0, w / 2), Math.PI, 0);
  g.lineTo(x + w / 2, top + h);
  g.save();
  g.clip();
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.3 : 0.22);
  g.fillRect(x - w / 2, top + gasH, w, h - gasH);
  g.fillStyle = withAlpha(v.th.bg, 0.5);
  g.fillRect(x - w / 2, top, w, gasH);
  g.restore();
  g.strokeStyle = selected ? v.th.series[3]! : withAlpha(v.th.text, 0.6);
  g.lineWidth = selected ? 2.5 : 1.5;
  g.stroke();
  if (active) {
    g.strokeStyle = withAlpha(v.th.series[2]!, 0.8);
    g.setLineDash([3, 3]);
    g.lineWidth = 1.2;
    g.strokeRect(x - w / 2 - 4, top - 4, w + 8, h + 8);
  }
  g.restore();
}

export function drawExperiment(v: View, r: Rect, s: ExperimentView): void {
  const g = v.g;
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const pad = 10;
  const e = s.exp;
  const appW = narrow ? r.w : r.w * 0.6;
  const appH = narrow ? Math.min(330, r.h * 0.42) : r.h;
  const A: Rect = { x: r.x, y: r.y, w: appW, h: appH };
  const side: Rect = narrow ? { x: r.x, y: r.y + appH + pad, w: r.w, h: r.h - appH - pad } : { x: r.x + appW + 12, y: r.y, w: r.w - appW - 12, h: r.h };

  // Aufbau
  drawBench(v, A);
  const bench = A.y + A.h * 0.86;
  const H = A.h;
  const W = A.w;
  drawStand(v, A.x + W * 0.08, bench, H * 0.72);
  // schräges Reagenzglas
  const t0 = { x: A.x + W * 0.1, y: A.y + H * 0.38 };
  const t1 = { x: A.x + W * 0.46, y: A.y + H * 0.43 };
  const tw = Math.max(14, H * 0.075);
  const ang = Math.atan2(t1.y - t0.y, t1.x - t0.x);
  const tl = Math.hypot(t1.x - t0.x, t1.y - t0.y);
  g.save();
  g.translate(t0.x, t0.y);
  g.rotate(ang);
  // Glas mit runder Kuppe links
  g.beginPath();
  g.moveTo(tl, -tw / 2);
  g.lineTo(tw / 2, -tw / 2);
  g.arc(tw / 2, 0, Math.max(0, tw / 2), -Math.PI / 2, Math.PI / 2, true);
  g.lineTo(tl, tw / 2);
  g.fillStyle = withAlpha(v.th.bg, 0.55);
  g.fill();
  // Mineralwolle mit Ethanol (links), Aluminiumoxid (Mitte)
  const ethLeft = e.etheneLeft > 1 ? 1 : 0.35;
  g.fillStyle = withAlpha(v.th.dark ? '#d9d2b8' : '#e8e0c6', 0.95 * ethLeft + 0.05);
  g.fillRect(tw * 0.25, -tw * 0.38, tl * 0.22, tw * 0.76);
  const hot = Math.max(0, Math.min(1, (e.T - 20) / 400));
  for (let i = 0; i < 26; i++) {
    const px = tl * 0.32 + ((i * 37) % 100) / 100 * tl * 0.3;
    const py = (((i * 53) % 100) / 100 - 0.5) * tw * 0.6;
    g.fillStyle = mixColor(v.th.dark ? '#b8bcc2' : '#d7dade', '#ff7a3a', hot * 0.55);
    g.beginPath();
    g.arc(px, py, tw * 0.12, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = withAlpha(v.th.text, 0.65);
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(tl, -tw / 2);
  g.lineTo(tw / 2, -tw / 2);
  g.arc(tw / 2, 0, Math.max(0, tw / 2), -Math.PI / 2, Math.PI / 2, true);
  g.lineTo(tl, tw / 2);
  g.stroke();
  // Stopfen
  g.fillStyle = v.th.dark ? '#8a6a4a' : '#a7825c';
  roundRect(g, tl - 4, -tw * 0.55, tw * 0.7, tw * 1.1, 3);
  g.fill();
  g.restore();
  // Klemme
  g.save();
  g.strokeStyle = v.th.dark ? '#aab3bf' : '#6b737d';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(A.x + W * 0.08 + 2, t0.y + tw * 0.2);
  g.lineTo(t0.x + tl * 0.18 * Math.cos(ang), t0.y + tl * 0.18 * Math.sin(ang));
  g.stroke();
  g.restore();
  // Brenner unter dem Aluminiumoxid
  const bx = t0.x + tl * 0.47 * Math.cos(ang);
  const tubeBottom = t0.y + tl * 0.47 * Math.sin(ang) + tw / 2;
  drawBurner(v, bx, bench, Math.max(40, bench - tubeBottom - H * 0.12), e.burner, v.time);
  const aboveTube = (f: number) => t0.y + tl * f * Math.sin(ang) - tw * 0.95;
  if (s.numbers || e.T > 60) tag(v, A, `ϑ\u00a0≈ ${v.fmt.num(Math.round(e.T / 10) * 10, 0)}\u00a0°C`, bx + Math.max(22, tw * 1.2), (tubeBottom + bench) / 2 - 10, { size: 12.5, weight: 650, align: 'left', color: e.T > 250 ? v.th.series[1] : v.th.text });
  if (!narrow) tag(v, A, v.tr('expWool'), t0.x + tl * 0.14, aboveTube(0.14) - 15);
  tag(v, A, 'Al_{2}O_{3}', t0.x + tl * 0.47 * Math.cos(ang), aboveTube(0.47) - (narrow ? 12 : 0));
  // Wanne und Gläser
  const trough: Rect = { x: A.x + W * 0.55, y: bench - H * 0.3, w: W * 0.42, h: H * 0.3 };
  const water = drawTrough(v, trough);
  const cw = Math.min(26, (trough.w - 20) / TUBE_COUNT - 8);
  const ch = Math.min(H * 0.38, (water - A.y) * 0.85 + H * 0.12);
  const ctop = water + H * 0.12 - ch;
  const tubeX = (i: number) => trough.x + 14 + cw / 2 + i * ((trough.w - 28 - cw) / (TUBE_COUNT - 1));
  for (let i = 0; i < TUBE_COUNT; i++) {
    const x = tubeX(i);
    drawCollector(v, x, ctop, cw, ch, tubeFill(e.tubes[i]!), s.selected === i, i === e.current && !e.lifted);
    label(v, String(i + 1), x, ctop - 9, { size: 11.5, align: 'center', weight: 650, halo: true });
    v.hit(`tube-${i}`, { x: x - cw / 2 - 4, y: ctop - 18, w: cw + 8, h: ch + 22 }, v.tr('tubeN', { n: i + 1 }));
  }
  // Gasableitung: vom Stopfen nach rechts, hinunter in die Wanne, unter das aktuelle Glas
  const mouth = { x: t1.x + tw * 0.6, y: t1.y };
  const target = Math.min(TUBE_COUNT - 1, e.current);
  const endX = e.current >= TUBE_COUNT ? trough.x + trough.w * 0.5 : tubeX(target);
  const endY = e.lifted ? water - H * 0.12 : ctop + ch + H * 0.03;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.7);
  g.lineWidth = 4;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(mouth.x, mouth.y);
  g.lineTo(trough.x - 6, mouth.y);
  g.lineTo(trough.x - 6, water - H * 0.06);
  g.quadraticCurveTo(trough.x - 6, endY, trough.x + 10, endY);
  g.lineTo(endX, endY);
  g.lineTo(endX, endY - 6);
  g.stroke();
  // Wasser zurückgestiegen
  if (e.suckBack) {
    g.strokeStyle = withAlpha(v.th.series[0]!, 0.85);
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(endX, endY);
    g.lineTo(trough.x + 10, endY);
    g.lineTo(trough.x - 6, water);
    g.lineTo(trough.x - 6, mouth.y);
    g.lineTo(mouth.x, mouth.y);
    g.stroke();
  }
  g.restore();
  // Gasblasen
  const flowing = s.running && !e.suckBack && (e.T > 40) && e.burner;
  if (flowing && !v.still) {
    g.save();
    g.fillStyle = withAlpha(v.th.bg, 0.8);
    g.strokeStyle = withAlpha(v.th.series[0]!, 0.9);
    for (let k = 0; k < 4; k++) {
      const ph = (v.time * 1.6 + k / 4) % 1;
      const by = endY - 8 - ph * (e.lifted || e.current >= TUBE_COUNT ? H * 0.12 : ch * 0.5);
      if (!e.lifted && e.current < TUBE_COUNT && by < ctop + ch * (1 - tubeFill(e.tubes[target]!))) continue;
      g.beginPath();
      g.arc(endX + Math.sin(ph * 9 + k) * 2, by, 3, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.restore();
  }
  // Warnungen
  if (e.suckBack) {
    notice(v, A, v.tr('expSuckBack'), narrow ? 12 : 13, { weight: 700, color: v.th.series[1], maxLines: 4 });
  } else if (!e.burner && e.T > 150 && !e.lifted) {
    notice(v, A, v.tr('expLiftWarn'), narrow ? 12 : 12.5, { weight: 650, color: v.th.series[1], maxLines: 3 });
  } else if (!e.burner && e.t === 0) {
    notice(v, A, v.tr('expStartHint'), narrow ? 11.5 : 12.5, { maxLines: 3 });
  }
  // Knöpfe auf der Zeichenfläche (schmal: nur über die Aktionen)
  if (!narrow) {
    const bw = Math.min(150, (A.w - 40) / 2);
    plate(v, A.x + 8, A.y + A.h - 46, bw * 2 + 20, 40);
    pill(v, 'burner', { x: A.x + 14, y: A.y + A.h - 40, w: bw, h: 28 }, v.tr(e.burner ? 'burnerOff' : 'burnerOn'), { active: e.burner, color: v.th.series[1], size: 12 });
    pill(v, 'lift', { x: A.x + 22 + bw, y: A.y + A.h - 40, w: bw, h: 28 }, v.tr(e.lifted ? 'tubeDown' : 'tubeUp'), { active: e.lifted, size: 12 });
  }

  // Seite: Diagramm, Gläser mit Bromwasser, Zoom
  card(v, side);
  let sy = cardTitle(v, side, v.tr('expSideTitle'), v.th.series[2]);
  const plotH = narrow ? 120 : Math.min(150, side.h * 0.3);
  const tMax = Math.max(60, Math.ceil((s.history.length ? s.history[s.history.length - 1]![0] : 0) / 30) * 30);
  const air = s.history.map(([t, a]) => [t, a] as [number, number]);
  const eth = s.history.map(([t, , x]) => [t, x] as [number, number]);
  miniPlot(v, { x: side.x + 6, y: sy, w: side.w - 12, h: plotH }, {
    xMax: tMax,
    yMax: TUBE_COUNT * TUBE_VOL,
    xLabel: 't in s',
    yLabel: 'V in mL',
    series: [
      { points: air, color: v.th.series[3]! },
      { points: eth, color: v.th.series[2]! },
    ],
    xTicks: [0, tMax / 2, tMax],
    yTicks: [0, 50, 100],
    yFmt: (y) => v.fmt.num(y, 0),
  });
  sy += plotH;
  legend(v, side.x + 14, sy + 4, [
    { color: v.th.series[3]!, text: v.tr('legAir') },
    { color: v.th.series[2]!, text: v.tr('legEthene') },
  ], side.w - 28);
  sy += 22;
  // Tabelle der Gläser
  const rowH = 22;
  const cols = [side.x + 14, side.x + side.w * 0.2, side.x + side.w * 0.42, side.x + side.w * 0.64];
  label(v, v.tr('colTube'), cols[0]!, sy + 8, { size: 11.5, color: v.th.muted });
  label(v, v.tr('colAir'), cols[1]!, sy + 8, { size: 11.5, color: v.th.muted });
  label(v, v.tr('colEthene'), cols[2]!, sy + 8, { size: 11.5, color: v.th.muted });
  label(v, v.tr('colBromine'), cols[3]!, sy + 8, { size: 11.5, color: v.th.muted });
  sy += 18;
  for (let i = 0; i < TUBE_COUNT; i++) {
    const tube = e.tubes[i]!;
    const yy = sy + i * rowH;
    if (s.selected === i) {
      g.save();
      g.fillStyle = withAlpha(v.th.series[3]!, 0.12);
      g.fillRect(side.x + 8, yy, side.w - 16, rowH);
      g.restore();
    }
    v.hit(`row-${i}`, { x: side.x + 8, y: yy, w: side.w - 16, h: rowH });
    const fill = tubeFill(tube);
    label(v, String(i + 1), cols[0]! + 4, yy + rowH / 2, { size: 12.5, weight: 650 });
    if (fill < 0.02) {
      label(v, '–', cols[1]!, yy + rowH / 2, { size: 12.5, color: v.th.muted });
      continue;
    }
    const fe = tubeEtheneFraction(tube);
    label(v, `${v.fmt.num(tube.air, s.numbers ? 1 : 0)} mL`, cols[1]!, yy + rowH / 2, { size: 12.5 });
    label(v, `${v.fmt.num(tube.ethene, s.numbers ? 1 : 0)} mL`, cols[2]!, yy + rowH / 2, { size: 12.5, color: fe > 0.5 ? v.th.series[2] : v.th.text });
    const prog = testProgress(s.testedAt[i] ?? null, s.now, v.still);
    const col = bromineColor(v, decolorization(tube) * prog);
    g.save();
    g.fillStyle = s.testedAt[i] === null ? withAlpha(v.th.text, 0.08) : col;
    roundRect(g, cols[3]!, yy + 4, 22, rowH - 8, 3);
    g.fill();
    g.restore();
    const res = s.testedAt[i] === null ? v.tr('notTested') : prog < 1 ? '…' : decolorization(tube) > 0.9 ? v.tr('decolor') : decolorization(tube) > 0.1 ? v.tr('decolorPart') : v.tr('noDecolor');
    label(v, res, cols[3]! + 28, yy + rowH / 2, { size: 12, color: v.th.muted });
  }
  sy += TUBE_COUNT * rowH + 8;
  // Gleichungen
  const eqOk = (eq: string) => (checkBalance(parseEquation(eq)).balanced ? '✓' : '✗');
  if (sy + 44 < side.y + side.h) {
    label(v, `${equationText(EXP_EQUATIONS.dehydration)}  ${eqOk(EXP_EQUATIONS.dehydration)}`, side.x + 14, sy + 8, { size: 12.5, weight: 600 });
    label(v, `${equationText(EXP_EQUATIONS.bromine)}  ${eqOk(EXP_EQUATIONS.bromine)}`, side.x + 14, sy + 28, { size: 12.5, weight: 600 });
    sy += 44;
  }
  // Zoom auf das gewählte Glas
  const zoomH = side.y + side.h - sy - 8;
  if (zoomH > 70) drawZoom(v, { x: side.x + 10, y: sy, w: side.w - 20, h: zoomH }, s);
}

/** Teilchen im gewählten Glas: Luft (N₂, O₂), Ethen, nach der Probe Br₂ bzw. 1,2-Dibromethan. */
function drawZoom(v: View, r: Rect, s: ExperimentView): void {
  const g = v.g;
  const tube = s.exp.tubes[s.selected]!;
  const fill = tubeFill(tube);
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.06 : 0.04);
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fill();
  g.restore();
  label(v, v.tr('zoomTitle', { n: s.selected + 1 }), r.x + 10, r.y + 12, { size: 12, weight: 650 });
  if (fill < 0.02) {
    label(v, v.tr('zoomEmpty'), r.x + r.w / 2, r.y + r.h / 2 + 6, { size: 12, align: 'center', color: v.th.muted });
    return;
  }
  const fe = tubeEtheneFraction(tube);
  const n = 14;
  const nEth = Math.round(n * fe);
  const tested = s.testedAt[s.selected] !== null && s.testedAt[s.selected] !== undefined;
  const prog = testProgress(s.testedAt[s.selected] ?? null, s.now, v.still);
  const nBr = tested ? 4 : 0;
  const reacted = Math.min(nBr, nEth) * (prog >= 1 ? 1 : 0);
  const rad = Math.max(4, Math.min(8, r.h / 18));
  const area = { x: r.x + 14, y: r.y + 24, w: r.w - 28, h: r.h - 34 };
  const spots: { x: number; y: number }[] = [];
  const total = n + nBr;
  for (let i = 0; i < total; i++) {
    const cols = Math.ceil(Math.sqrt((total * area.w) / area.h));
    const rows = Math.ceil(total / cols);
    const cx = area.x + ((i % cols) + 0.5) * (area.w / cols) + (((i * 7) % 5) - 2) * 2;
    const cy = area.y + (Math.floor(i / cols) + 0.5) * (area.h / rows) + (((i * 3) % 5) - 2) * 2;
    spots.push({ x: cx, y: cy });
  }
  const atom = (el: string, x: number, y: number, rr = rad) => drawAtom(g, { symbol: el, x, y, radius: rr, scale: 1, colors: v.colors, theme: v.th, shadow: false, label: false });
  let k = 0;
  // Ethen (ggf. als Dibromethan)
  for (let i = 0; i < nEth; i++, k++) {
    const p = spots[k]!;
    const brominated = i < reacted;
    atom('C', p.x - rad * 0.7, p.y);
    atom('C', p.x + rad * 0.7, p.y);
    if (brominated) {
      atom('Br', p.x - rad * 0.9, p.y - rad * 1.3, rad * 1.1);
      atom('Br', p.x + rad * 0.9, p.y + rad * 1.3, rad * 1.1);
    }
  }
  // Luft: N₂ und O₂ (4 : 1)
  for (let i = 0; i < n - nEth; i++, k++) {
    const p = spots[k]!;
    const el = i % 5 === 4 ? 'O' : 'N';
    atom(el, p.x - rad * 0.6, p.y);
    atom(el, p.x + rad * 0.6, p.y);
  }
  // übriges Brom
  for (let i = 0; i < nBr - reacted; i++, k++) {
    const p = spots[k]!;
    atom('Br', p.x - rad * 0.75, p.y, rad * 1.1);
    atom('Br', p.x + rad * 0.75, p.y, rad * 1.1);
  }
  const note = !tested ? v.tr('zoomBefore') : reacted > 0 ? v.tr('zoomReacted') : v.tr('zoomNoReact');
  label(v, note, r.x + r.w - 10, r.y + 12, { size: 11, align: 'right', color: v.th.muted });
}
