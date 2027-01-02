/** Ansichten „UV und Reparatur“ und „Sichelzellen und Malaria“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, L, baseColor, card, cardTitle, chart, curve, fit, frame, handle, label, legend, lineIcon, loc, split, veil, type DnaBase, type PanelView } from '../../../sim-core/bio';
import { bead, chips, tile, type Set } from './common';
import { art } from './draw';
import { damage, genotypes, series, T_END, GENS, type Place } from './model';

const TAU = Math.PI * 2;
const STRAND = 'GCATTAGCTTGCATTACGTTAG';
/** Anfang jeder TT-Stelle im Bild */
const TT = [3, 8, 14, 19];

const STEPS = [
  L('Erkennen', 'Find'),
  L('Ausschneiden', 'Cut out'),
  L('Auffüllen', 'Fill in'),
  L('Verknüpfen', 'Join'),
];

function strand(v: PanelView, r: Rect, glued: number, step: number): void {
  const g = v.g;
  const n = STRAND.length;
  const pitch = (r.w - 8) / n;
  const bh = Math.min(22, r.h * 0.22);
  const y1 = r.y + r.h * 0.5 - bh - 2;
  const y2 = y1 + bh + 4;
  const x0 = r.x + 4;
  // Reparatur läuft am ersten verklebten Paar
  const cut = step > 0 && glued > 0 ? TT[0]! : -10;
  const gone = (i: number) => step === 2 && i >= cut - 1 && i <= cut + 2;
  g.save();
  g.strokeStyle = v.th.muted;
  g.lineWidth = 3;
  for (const y of [y1 - 3, y2 + bh + 3]) {
    g.beginPath();
    g.moveTo(x0, y);
    for (let i = 0; i < n; i++) {
      if (y < y2 && gone(i)) g.moveTo(x0 + (i + 1) * pitch, y);
      else g.lineTo(x0 + (i + 1) * pitch, y);
    }
    g.stroke();
  }
  g.restore();
  for (let i = 0; i < n; i++) {
    const b = STRAND[i] as DnaBase;
    const other = ({ A: 'T', T: 'A', C: 'G', G: 'C' } as const)[b];
    const x = x0 + i * pitch;
    if (!gone(i)) tile(v, { x: x + 0.5, y: y1, w: pitch - 1, h: bh }, b, baseColor(v.th, b), false, step === 3 && i >= cut - 1 && i <= cut + 2);
    else {
      g.save();
      g.setLineDash([3, 3]);
      g.strokeStyle = v.th.muted;
      g.strokeRect(x + 1.5, y1 + 1, pitch - 3, bh - 2);
      g.restore();
    }
    tile(v, { x: x + 0.5, y: y2, w: pitch - 1, h: bh }, other, baseColor(v.th, other));
  }
  // verklebte Thyminpaare
  TT.slice(0, glued).forEach((i, k) => {
    if (k === 0 && step >= 2) return;
    const x = x0 + (i + 1) * pitch;
    g.save();
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 4;
    roundRect(g, x - pitch, y1 - 2, pitch * 2, bh + 4, 6);
    g.stroke();
    g.restore();
    if (k > 0 || step === 0) label(v, 'TT', x, y1 - 16, { size: 12, weight: 750, align: 'center', color: v.th.series[1] });
  });
  if (cut >= 0 && step > 0) {
    const x = x0 + (cut - 1) * pitch;
    const w = pitch * 4;
    g.save();
    g.strokeStyle = v.th.series[5]!;
    g.lineWidth = 2.5;
    g.setLineDash([5, 4]);
    roundRect(g, x - 2, y1 - 7, w + 4, bh + 14, 8);
    g.stroke();
    g.restore();
    // Enzym
    const ex = x + w / 2;
    const ey = y1 - 30;
    g.save();
    const gr = g.createRadialGradient(ex - 6, ey - 6, 2, ex, ey, 22);
    gr.addColorStop(0, withAlpha('#ffffff', 0.9));
    gr.addColorStop(0.4, v.th.series[5]!);
    gr.addColorStop(1, v.th.series[5]!);
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(ex, ey, 22, 14, 0, 0, TAU);
    g.fill();
    g.restore();
  }
}

export function drawUv(v: PanelView, r: Rect, dosis: number, lsf: number, rep: boolean, std: number, set: Set): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.55, 0.6);
  const acc = v.th.series[4]!;
  const n = damage(std, dosis, lsf, rep);
  card(v, p, acc);
  const y0 = cardTitle(v, p, T(v, `DNA nach ${v.fmt.num(std, 1)} h`, `DNA after ${v.fmt.num(std, 1)} h`), acc);
  const sun = std <= 1;
  // Himmel mit Sonne oder Schatten, darunter die Creme als Filter
  const sky: Rect = { x: p.x + 10, y: y0, w: p.w - 20, h: Math.max(44, p.h * (f.narrow ? 0.18 : 0.2)) };
  g.save();
  roundRect(g, sky.x, sky.y, sky.w, sky.h, 9);
  const gr = g.createLinearGradient(0, sky.y, 0, sky.y + sky.h);
  gr.addColorStop(0, sun ? (v.th.dark ? '#27486e' : '#9fd0fb') : v.th.dark ? '#1b2432' : '#c9d2de');
  gr.addColorStop(1, sun ? (v.th.dark ? '#1f3450' : '#e0f1fe') : v.th.dark ? '#151c27' : '#e4e9f0');
  g.fillStyle = gr;
  g.fill();
  g.clip();
  if (sun) {
    const sx = sky.x + 30;
    const sy = sky.y + sky.h / 2;
    const glow = g.createRadialGradient(sx, sy, 4, sx, sy, 34);
    glow.addColorStop(0, '#fff6b0');
    glow.addColorStop(0.35, '#ffd43b');
    glow.addColorStop(1, withAlpha('#ffd43b', 0));
    g.fillStyle = glow;
    g.fillRect(sx - 34, sy - 34, 68, 68);
    const rays = Math.round(2 + dosis);
    g.strokeStyle = v.th.series[4]!;
    g.lineWidth = 2;
    for (let i = 0; i < rays; i++) {
      const bx = sky.x + 66 + ((i + 0.5) / rays) * (sky.w - 100);
      const phase = v.still ? 0.5 : (v.time * 0.7 + i * 0.37) % 1;
      const by = sky.y + phase * sky.h;
      g.beginPath();
      for (let k = 0; k <= 8; k++) {
        const px = bx + Math.sin(k * 1.6) * 3;
        if (k) g.lineTo(px, by + k * 2);
        else g.moveTo(px, by);
      }
      g.stroke();
    }
  } else label(v, T(v, 'Schatten: keine neue UV-Strahlung', 'Shade: no new UV light'), sky.x + sky.w / 2, sky.y + sky.h / 2, { size: fit(v, T(v, 'Schatten: keine neue UV-Strahlung', 'Shade: no new UV light'), 13, sky.w - 10), align: 'center' });
  g.restore();
  if (lsf > 1 && sun) {
    g.save();
    roundRect(g, sky.x + 60, sky.y + sky.h - 8, sky.w - 70, 7, 3.5);
    g.fillStyle = withAlpha('#fff2d0', 0.95);
    g.fill();
    g.strokeStyle = '#d9a13a';
    g.stroke();
    g.restore();
    art(v, 'sonnencreme', sky.x + sky.w - 22, sky.y + sky.h - 10, Math.min(46, sky.h - 8));
  }
  const glued = n < 1 ? 0 : Math.min(TT.length, Math.ceil(n / 25));
  const phase = v.still ? 1 : Math.floor(v.time / 1.4) % 5;
  const step = rep && glued > 0 ? (v.still ? 1 : phase) : 0;
  const nums = 40;
  const stripH = 44;
  const sr: Rect = { x: p.x + 10, y: sky.y + sky.h + 6, w: p.w - 20, h: p.y + p.h - (sky.y + sky.h + 6) - stripH - nums };
  strand(v, { ...sr, y: sr.y + 8 }, glued, step);
  const count = T(v, `offene Schäden: ${v.fmt.num(Math.round(n), 0)} (Modell)`, `open damage: ${v.fmt.num(Math.round(n), 0)} (model)`);
  label(v, v.hide ? T(v, 'offene Schäden: ?', 'open damage: ?') : count, p.x + p.w / 2, sr.y + sr.h + 8, { size: fit(v, count, 15, p.w - 20, 700), weight: 700, align: 'center' });
  // Schritte der Reparatur
  const sw = (p.w - 20 - 3 * 4) / 4;
  const sy = p.y + p.h - stripH - 4;
  label(v, rep ? T(v, 'Reparatur:', 'Repair:') : T(v, 'Reparatur ausgeschaltet', 'Repair switched off'), p.x + 12, sy + 5, { size: 12.5, color: v.th.muted });
  const numbered = STEPS.every((s, i) => fit(v, `${i + 1}. ${loc(v, s)}`, 12.5, sw - 6) > 11);
  STEPS.forEach((s, i) => {
    const z = { x: p.x + 10 + i * (sw + 4), y: sy + 15, w: sw, h: 26 };
    const on = rep && (step === i + 1 || (v.still && glued > 0));
    roundRect(g, z.x, z.y, z.w, z.h, 7);
    g.fillStyle = on ? withAlpha(v.th.series[5]!, v.th.dark ? 0.4 : 0.22) : withAlpha(v.th.text, 0.06);
    g.fill();
    g.strokeStyle = on ? v.th.series[5]! : withAlpha(v.th.text, 0.15);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    const t = numbered ? `${i + 1}. ${loc(v, s)}` : loc(v, s);
    label(v, t, z.x + z.w / 2, z.y + z.h / 2, { size: fit(v, t, 12.5, z.w - 6), align: 'center' });
  });

  const max = Math.max(20, Math.ceil(damage(1, dosis, 1, false) / 20) * 20);
  const ax = chart(v, q, { title: T(v, 'Offene Schäden', 'Open damage'), accent: acc, x1: T_END, y1: max, xTicks: [0, 2, 4, 6, 8, 10, 12], yTicks: [0, max / 4, max / 2, (3 * max) / 4, max], xLabel: T(v, 'Zeit (h)', 'time (h)'), yLabel: T(v, 'Schäden (Modell)', 'damage (model)') });
  if (v.hide) veil(v, { x: ax.left + 6, y: ax.top + 4, w: ax.right - ax.left - 12, h: ax.bottom - ax.top - 8 }, T(v, 'Skizziere die Kurve', 'Sketch the curve'));
  else {
    curve(v, ax, T_END, (t) => damage(t, dosis, lsf, rep), v.th.series[1]!, { fill: true });
    if (rep) curve(v, ax, T_END, (t) => damage(t, dosis, lsf, false), v.th.muted, { dash: [5, 5], width: 1.8 });
    if (lsf > 1) curve(v, ax, T_END, (t) => damage(t, dosis, 1, rep), v.th.series[3]!, { dash: [2, 4], width: 2 });
    if (rep && ax.bottom - ax.Y(damage(12, dosis, lsf, false)) > 18) label(v, T(v, 'ohne Reparatur', 'without repair'), ax.right - 2, ax.Y(damage(12, dosis, lsf, false)) - 9, { size: 11.5, align: 'right', color: v.th.muted, halo: true });
    if (lsf > 1) label(v, T(v, 'ohne Schutz', 'no protection'), ax.X(3), ax.Y(damage(3, dosis, 1, rep)) - 9, { size: 11.5, color: v.th.series[3], halo: true });
  }
  handle(v, ax, std, v.hide ? null : n, v.th.series[1]!);
  v.grab('std', { x: ax.left - 8, y: ax.top - 8, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 26 }, (px) => set({ std: Math.max(0, Math.min(T_END, ax.invX(px))) }));
}

/* ---------- Sichelzellen ---------- */

const PLACE_NAME: Record<Place, ReturnType<typeof L>> = { mit: L('mit Malaria', 'with malaria'), ohne: L('ohne Malaria', 'without malaria') };
const GENOS = [
  { g: 'AA', cells: ['erythrozyt-rund', 'erythrozyt-rund'], name: L('ohne Sichelallel', 'no sickle allele'), note: { mit: L('Malaria trifft voll', 'malaria hits fully'), ohne: L('gesund', 'healthy') } },
  { g: 'AS', cells: ['erythrozyt-rund', 'erythrozyt-sichel'], name: L('Merkmalsträger', 'carrier'), note: { mit: L('teilweise geschützt', 'partly protected'), ohne: L('meist beschwerdefrei', 'mostly no symptoms') } },
  { g: 'SS', cells: ['erythrozyt-sichel', 'erythrozyt-sichel'], name: L('Betroffene', 'affected'), note: { mit: L('schwer krank', 'severely ill'), ohne: L('schwer krank', 'severely ill') } },
] as const;

export function drawSickle(v: PanelView, r: Rect, ort: Place, gen: number, set: Set): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.5, 0.52);
  const acc = v.th.series[1]!;
  const lines = { mit: series('mit'), ohne: series('ohne') };
  const qq = lines[ort][Math.round(gen)]!;
  card(v, p, acc);
  let y = cardTitle(v, p, T(v, 'Ein Baustein wird ausgetauscht', 'One building block is swapped'), acc, T(v, 'Ein Baustein getauscht', 'One block swapped'));
  // Codon 6: GAG → GTG
  const cu = Math.min(22, (p.w - 24) / 14);
  const draw = (cx: number, codon: string, aa: string, color: string, mark: boolean) => {
    [...codon].forEach((b, i) => tile(v, { x: cx + i * (cu + 1), y, w: cu, h: cu + 2 }, b, baseColor(v.th, b as DnaBase), mark && i === 1));
    bead(v, cx + 3 * cu + 22, y + cu / 2 + 1, 15, aa, color);
  };
  const w1 = 3 * cu + 40;
  const x1 = p.x + (p.w - 2 * w1 - 40) / 2;
  draw(x1, 'GAG', 'Glu', v.th.series[5]!, false);
  label(v, '→', x1 + w1 + 20, y + cu / 2 + 1, { size: 20, align: 'center' });
  draw(x1 + w1 + 40, 'GTG', 'Val', v.th.series[3]!, true);
  y += cu + 14;
  const sub = T(v, 'Codon 6 der Beta-Kette · unten: eine Zelle je Allel', 'codon 6 of the beta chain · below: one cell per allele');
  label(v, sub, p.x + p.w / 2, y, { size: fit(v, sub, 12, p.w - 16), color: v.th.muted, align: 'center' });
  y += 12;
  const freq = genotypes(qq);
  const rowH = (p.y + p.h - y - 8) / 3;
  // gleicher Maßstab: runde Zelle etwa 7,5 µm breit, Sichelzelle etwa 10 µm
  const um = Math.min(rowH * 0.085, 4.6);
  GENOS.forEach((gt, i) => {
    const ry = y + i * rowH;
    roundRect(g, p.x + 10, ry + 2, p.w - 20, rowH - 4, 9);
    g.fillStyle = withAlpha(v.th.text, 0.05);
    g.fill();
    const mid = ry + rowH / 2;
    gt.cells.forEach((key, k) => {
      const s = key === 'erythrozyt-sichel';
      const h = (s ? 10 * um * (343 / 353) : 7.5 * um * (292 / 353)) * 0.95;
      art(v, key, p.x + 14 + 5.5 * um + k * 11 * um, mid + h / 2, h);
    });
    const tx = p.x + 24 + 22 * um;
    const tw = p.x + p.w - tx - 14;
    const head = `${gt.g}: ${loc(v, gt.name)}`;
    label(v, head, tx, mid - 15, { size: fit(v, head, 14, tw, 700), weight: 700 });
    const note = loc(v, gt.note[ort]);
    label(v, note, tx, mid + 2, { size: fit(v, note, 12.5, tw) });
    const pc = T(v, `Anteil ${v.fmt.num(freq[i]! * 100, 1)} %`, `share ${v.fmt.num(freq[i]! * 100, 1)} %`);
    label(v, v.hide ? T(v, 'Anteil ?', 'share ?') : pc, tx, mid + 18, { size: fit(v, pc, 12.5, tw), color: v.th.muted });
  });

  chips(v, { x: q.x, y: q.y, w: q.w, h: 32 }, [['mit', PLACE_NAME.mit], ['ohne', PLACE_NAME.ohne]], ort, 'ort', acc);
  const ch: Rect = { x: q.x, y: q.y + 40, w: q.w, h: q.h - 40 };
  const ax = chart(v, ch, { title: T(v, `Generation ${Math.round(gen)}`, `Generation ${Math.round(gen)}`), accent: acc, x1: GENS, y1: 20, xTicks: [0, 25, 50, 75, 100], yTicks: [0, 5, 10, 15, 20], xLabel: 'Generation', yLabel: T(v, 'Anteil Sichelallel (%)', 'share of sickle allele (%)'), extraTop: 20 });
  legend(
    v,
    [
      { text: loc(v, PLACE_NAME.mit), icon: lineIcon(v, v.th.series[1]!) },
      { text: loc(v, PLACE_NAME.ohne), icon: lineIcon(v, v.th.series[0]!, [6, 4]) },
    ],
    ch.x + ch.w - (v.lang === 'de' ? 220 : 250),
    ch.y + 30,
    240,
  );
  if (v.hide) veil(v, { x: ax.left + 6, y: ax.top + 4, w: ax.right - ax.left - 12, h: ax.bottom - ax.top - 8 }, T(v, 'Skizziere beide Linien', 'Sketch both lines'));
  else
    (['mit', 'ohne'] as const).forEach((k, i) =>
      curve(v, ax, GENS, (t) => {
        const n = Math.min(GENS - 1, Math.floor(t));
        return (lines[k][n]! + (lines[k][n + 1]! - lines[k][n]!) * (t - n)) * 100;
      }, v.th.series[i === 0 ? 1 : 0]!, { width: k === ort ? 3.2 : 1.8, dash: k === 'ohne' ? [6, 4] : [] }),
    );
  handle(v, ax, gen, v.hide ? null : qq * 100, v.th.series[ort === 'mit' ? 1 : 0]!);
  v.grab('gen', { x: ax.left - 8, y: ax.top - 8, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 26 }, (px) => set({ gen: Math.max(0, Math.min(GENS, ax.invX(px))) }));
}
