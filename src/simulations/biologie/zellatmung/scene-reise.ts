/** Ansicht „Vier Schritte“: der Weg eines Glucosemoleküls durch Zellplasma und Mitochondrium mit Zwischenstand. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, fluidCard, frame, label, paragraph, T, type PanelView } from '../../../sim-core/bio';
import { arrow, ball, C, chain, co2, coin, ink, mitochondrion } from './draw';
import { after, PER_CARRIER, STAGE_YIELD, type Count, type Stage } from './model';

export const stageName = (v: PanelView, st: Stage): string =>
  [
    T(v, 'Überblick', 'Overview'),
    T(v, 'Glykolyse', 'Glycolysis'),
    T(v, 'Abspaltung von CO₂', 'Removal of CO₂'),
    T(v, 'Citratzyklus', 'Citric acid cycle'),
    T(v, 'Atmungskette', 'Respiratory chain'),
  ][st]!;

const info = (v: PanelView, st: Stage): string =>
  [
    T(v, 'Traubenzucker (Glucose, sechs C-Atome) wird in vier Schritten abgebaut. Tippe eine Nummer an.', 'Glucose (six C atoms) is broken down in four steps. Tap a number.'),
    T(v, 'Im Zellplasma wird Glucose in zwei Pyruvat mit je drei C-Atomen gespalten. Dafür ist kein Sauerstoff nötig.', 'In the cytoplasm glucose is split into two pyruvate with three C atoms each. No oxygen is needed for this.'),
    T(v, 'In der Matrix verliert jedes Pyruvat ein CO₂. Übrig bleibt ein Rest mit zwei C-Atomen: Acetyl-CoA. Fachwort: oxidative Decarboxylierung.', 'In the matrix each pyruvate loses one CO₂. A group with two C atoms remains: acetyl-CoA. Technical term: oxidative decarboxylation.'),
    T(v, 'Der Zyklus läuft zweimal, einmal je Acetyl-CoA. Jetzt sind alle sechs C-Atome der Glucose als CO₂ frei.', 'The cycle runs twice, once per acetyl-CoA. Now all six C atoms of glucose have been released as CO₂.'),
    T(v, 'NADH und FADH₂ geben Elektronen an die Innenmembran ab. Am Ende nimmt Sauerstoff sie auf, und Wasser entsteht. Hier entsteht das meiste ATP.', 'NADH and FADH₂ pass electrons to the inner membrane. In the end oxygen takes them up and water forms. Most of the ATP is made here.'),
  ][st]!;

/** Frage statt Erklärung, solange die Bilanz verdeckt ist */
const guess = (v: PanelView, st: Stage, count: Count): string =>
  [
    '',
    T(v, 'Glucose mit sechs C-Atomen wird gespalten. Was entsteht dabei? Fülle die Tabelle im Heft aus.', 'Glucose with six C atoms is split. What is formed? Fill in the table in your notebook.'),
    T(v, 'Aus Pyruvat (drei C-Atome) wird Acetyl-CoA (zwei C-Atome). Wo bleibt das dritte? Denk daran: Es sind zwei Pyruvat.', 'Pyruvate (three C atoms) becomes acetyl-CoA (two C atoms). Where does the third go? Remember: there are two pyruvate.'),
    T(v, 'Im Citratzyklus wird der Rest mit zwei C-Atomen vollständig abgebaut. Der Zyklus läuft je Glucose zweimal. Was wird frei?', 'In the citric acid cycle the group with two C atoms is broken down completely. The cycle runs twice per glucose. What is released?'),
    T(v, `NADH liefert hier je ${v.fmt.num(PER_CARRIER[count].nadh, 1)} ATP, FADH₂ je ${v.fmt.num(PER_CARRIER[count].fadh2, 1)} ATP. Berechne das ATP aus diesem Schritt und die Summe.`, `Here each NADH yields ${v.fmt.num(PER_CARRIER[count].nadh, 1)} ATP and each FADH₂ ${v.fmt.num(PER_CARRIER[count].fadh2, 1)} ATP. Calculate the ATP from this step and the total.`),
  ][st]!;

const ease = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const seg = (t: number, a: number, b: number): number => ease((t - a) / (b - a));
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

function badge(v: PanelView, x: number, y: number, st: Stage, on: boolean): void {
  const g = v.g;
  const col = v.th.series[0]!;
  g.save();
  if (on) {
    g.shadowColor = withAlpha(col, 0.8);
    g.shadowBlur = 12;
  }
  g.beginPath();
  g.arc(x, y, 14, 0, Math.PI * 2);
  g.fillStyle = on ? col : ink(v);
  g.fill();
  g.restore();
  g.beginPath();
  g.arc(x, y, 14, 0, Math.PI * 2);
  g.strokeStyle = col;
  g.lineWidth = 2;
  g.stroke();
  label(v, String(st), x, y + 0.5, { size: 15, weight: 750, align: 'center', color: on ? '#ffffff' : v.th.text });
  v.hit(`st${st}`, { x: x - 20, y: y - 20, w: 40, h: 40 }, `${st} ${stageName(v, st)}`);
}

function cell(v: PanelView, r: Rect, st: Stage): void {
  const g = v.g;
  const c = C(v);
  // 6 s je Durchlauf; ohne Bewegung ein Zustand, der das Ergebnis des Schritts zeigt
  const t = v.still ? 0.8 : (v.time / 6) % 1;
  const k = Math.min(1, r.w / 430, r.h / 280);
  const cr = 7.5 * k;
  const M: Rect = { x: r.x + r.w * 0.31, y: r.y + r.h * 0.17, w: r.w * 0.67, h: r.h * 0.78 };
  const plasmaX = r.x + r.w * 0.155;
  const dim = (s: Stage): number => (st === 0 || st === s ? 1 : 0.28);
  label(v, T(v, 'Zellplasma', 'Cytoplasm'), r.x + 14, r.y + 18, { size: 12.5, color: v.th.muted });
  label(v, T(v, 'Mitochondrium', 'Mitochondrion'), M.x + M.w / 2, M.y - 13, { size: 12.5, align: 'center', color: v.th.muted });
  mitochondrion(v, M, 5);
  const mid = M.y + M.h * 0.52;
  const pyY = [mid - 17 * k, mid + 17 * k] as const;
  const gy = r.y + r.h * 0.27;
  const aX = M.x + M.w * 0.2;
  const ring = { x: M.x + M.w * 0.56, y: mid, r: Math.min(M.h * 0.17, M.w * 0.13) };

  // 1 Glykolyse
  g.save();
  g.globalAlpha = dim(1);
  label(v, 'Glucose', plasmaX, gy - 17 * k, { size: 13, weight: 650, align: 'center' });
  const split = st === 1 ? seg(t, 0.25, 0.5) : 0;
  chain(v, plasmaX, gy, 6, cr, dim(1) * (1 - split * 0.75));
  g.globalAlpha = dim(1);
  arrow(v, plasmaX, gy + 14 * k, plasmaX, pyY[0] - 15 * k, withAlpha(v.th.text, 0.6), 2.5);
  pyY.forEach((y, i) => {
    const s = st === 1 ? seg(t, 0.45 + i * 0.08, 0.72 + i * 0.08) : 1;
    chain(v, plasmaX, mix(gy + 10, y, s), 3, cr, dim(1) * (st === 1 ? s : 1));
  });
  g.globalAlpha = dim(1);
  label(v, '2 Pyruvat'.replace('Pyruvat', T(v, 'Pyruvat', 'pyruvate')), plasmaX, pyY[1] + 19 * k, { size: 12.5, align: 'center' });
  if (st === 1 && !v.hide) {
    const pop = seg(t, 0.6, 0.85);
    coin(v, plasmaX - 24 * k, pyY[1] + 46 * k, 12 * k, 'ATP', c.atp, pop);
    coin(v, plasmaX, pyY[1] + 46 * k, 12 * k, 'ATP', c.atp, pop);
    coin(v, plasmaX + 27 * k, pyY[1] + 46 * k, 13 * k, 'NADH', c.nadh, pop);
  }
  g.restore();

  // 2 Abspaltung von CO₂
  g.save();
  g.globalAlpha = dim(2);
  arrow(v, plasmaX + 24 * k, mid, aX - 17 * k, mid, withAlpha(v.th.text, 0.6), 2.5);
  pyY.forEach((y, i) => {
    const s = st === 2 ? seg(t, 0.05 + i * 0.06, 0.4 + i * 0.06) : 1;
    if (st === 2 && s < 1) chain(v, mix(plasmaX, aX, s), y, 3, cr, 1);
    else {
      chain(v, aX, y, 2, cr, dim(2));
      if (st === 2) {
        const up = seg(t, 0.45 + i * 0.06, 0.95);
        co2(v, aX + (i ? 20 : -2) * k, mix(y - 12 * k, M.y - 2, up), 5.5 * k, 1 - up * 0.3);
      }
    }
  });
  g.globalAlpha = dim(2);
  label(v, 'Acetyl-CoA', aX, pyY[1] + 19 * k, { size: 12, align: 'center' });
  g.restore();

  // 3 Citratzyklus
  g.save();
  g.globalAlpha = dim(3);
  arrow(v, aX + 15 * k, mid, ring.x - ring.r - 9 * k, mid, withAlpha(v.th.text, 0.6), 2.5);
  g.strokeStyle = withAlpha(v.th.series[2]!, 0.35);
  g.lineWidth = 9 * k;
  g.beginPath();
  g.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
  g.stroke();
  const turn = (st === 3 && !v.still ? v.time * 1.6 : 0.6) - Math.PI;
  for (let i = 0; i < 4; i++) {
    const a = turn + (i * Math.PI) / 2;
    chain(v, ring.x + Math.cos(a) * ring.r, ring.y + Math.sin(a) * ring.r, [2, 6, 5, 4][i]! > 4 ? 3 : 2, cr * 0.66, dim(3));
  }
  g.globalAlpha = dim(3);
  label(v, T(v, 'Zyklus', 'cycle'), ring.x, ring.y, { size: 12.5, weight: 650, align: 'center' });
  if (st === 3)
    for (let i = 0; i < 4; i++) {
      const u = (t * 1.3 + i * 0.25) % 1;
      co2(v, ring.x + (i - 1.5) * 20 * k, mix(ring.y - ring.r, M.y - 4, ease(u)), 5 * k, 1 - u * 0.5);
    }
  g.restore();

  // 4 Atmungskette an der Innenmembran
  g.save();
  g.globalAlpha = dim(4);
  const ex = M.x + M.w * 0.85;
  arrow(v, ring.x + ring.r + 10 * k, mid, ex - 20 * k, mid, withAlpha(c.nadh, 0.85), 2.5);
  label(v, 'NADH', (ring.x + ring.r + ex) / 2 - 4 * k, mid - 12 * k, { size: 11.5, weight: 650, align: 'center' });
  const top = M.y + M.h * 0.3;
  const bot = M.y + M.h * 0.74;
  g.strokeStyle = withAlpha(c.electron, 0.35);
  g.lineWidth = 7 * k;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(ex, top);
  g.lineTo(ex, bot);
  g.stroke();
  for (let i = 0; i < 4; i++) {
    const u = st === 4 && !v.still ? (v.time * 0.45 + i / 4) % 1 : (i + 0.5) / 4;
    ball(v, ex, mix(top, bot, u), 4.5 * k, c.electron, '−', dim(4));
  }
  g.globalAlpha = dim(4);
  label(v, 'O₂ →', ex - 24 * k, bot + 4 * k, { size: 13, weight: 750, align: 'center', color: c.o2 });
  label(v, 'H₂O', ex, bot + 20 * k, { size: 12.5, weight: 700, align: 'center', color: c.water });
  if (st === 4 && !v.hide)
    for (let i = 0; i < 3; i++) {
      const u = v.still ? 0.3 + i * 0.25 : (t * 1.5 + i / 3) % 1;
      coin(v, mix(ex + 8 * k, ex - 46 * k, u), top + 22 * k - Math.sin(u * Math.PI) * 10 * k, 12 * k, 'ATP', c.atp, 1 - u * 0.5);
    }
  g.restore();

  badge(v, r.x + 24, gy + 30 * k, 1, st === 1);
  badge(v, aX, mid - 46 * k, 2, st === 2);
  badge(v, ring.x, ring.y + ring.r + 25 * k, 3, st === 3);
  badge(v, ex, top - 24 * k, 4, st === 4);
}

function ledger(v: PanelView, r: Rect, st: Stage, count: Count): void {
  const c = C(v);
  const g = v.g;
  card(v, r, v.th.series[0]);
  let y = cardTitle(v, r, st === 0 ? T(v, 'Vom Zucker zum ATP', 'From sugar to ATP') : `${st} ${stageName(v, st)}`, v.th.series[0]);
  const x = r.x + 14;
  const w = r.w - 28;
  const sum = after(st, count);
  const now = st === 0 ? null : st === 4 ? { atp: sum.atp - after(3, count).atp, nadh: -after(3, count).nadh, fadh2: -after(3, count).fadh2, co2: 0 } : STAGE_YIELD[st];
  const rows = [
    ['ATP', c.atp, now?.atp, sum.atp],
    ['NADH', c.nadh, now?.nadh, sum.nadh],
    ['FADH₂', c.fadh2, now?.fadh2, sum.fadh2],
    ['CO₂', c.co2, now?.co2, sum.co2],
  ] as const;
  const rowH = Math.min(30, Math.max(23, r.h * 0.075));
  const tableH = 24 + rows.length * rowH;
  const used = paragraph(v, v.hide && st > 0 ? guess(v, st, count) : info(v, st), x, y + 2, w, { size: 14, maxH: r.y + r.h - y - tableH - 16 });
  y = Math.min(y + used + 18, r.y + r.h - tableH - 8);
  const cNow = x + w * 0.66;
  const cSum = x + w - 2;
  const hNow = T(v, 'Schritt', 'step');
  const hSum = T(v, 'Stand', 'total');
  label(v, T(v, 'je Glucose', 'per glucose'), x, y + 8, { size: 12, color: v.th.muted });
  label(v, hNow, cNow, y + 8, { size: 12, align: 'right', color: v.th.muted });
  label(v, hSum, cSum, y + 8, { size: 12, align: 'right', color: v.th.muted });
  y += 20;
  const sign = (n: number | undefined): string => (n === undefined ? '–' : n === 0 ? '0' : `${n > 0 ? '+' : '−'}${v.fmt.num(Math.abs(n), 1)}`);
  rows.forEach(([name, col, a, b], i) => {
    const cy = y + rowH * (i + 0.5);
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y + rowH * i);
    g.lineTo(x + w, y + rowH * i);
    g.stroke();
    coin(v, x + 9, cy, 8, '', col);
    label(v, name, x + 25, cy, { size: 14, weight: 600 });
    label(v, v.hide && st ? '?' : sign(a), cNow, cy, { size: 14, align: 'right' });
    label(v, v.hide && st ? '?' : v.fmt.num(b, 1), cSum, cy, { size: 15, weight: 750, align: 'right' });
  });
}

export function drawJourney(v: PanelView, r: Rect, st: Stage, count: Count): void {
  const f = frame(r);
  const a: Rect = { x: f.pad, y: f.pad, w: 0, h: 0 };
  const b: Rect = { x: f.pad, y: f.pad, w: 0, h: 0 };
  if (f.narrow) {
    a.w = b.w = r.w - 2 * f.pad;
    a.h = Math.min(a.w * 0.84, (r.h - 2 * f.pad - f.gap) * 0.54);
    b.y = a.y + a.h + f.gap;
    b.h = r.h - b.y - f.pad;
  } else {
    a.w = (r.w - 2 * f.pad - f.gap) * 0.64;
    b.x = a.x + a.w + f.gap;
    b.w = r.w - b.x - f.pad;
    a.h = b.h = r.h - 2 * f.pad;
  }
  fluidCard(v, a, () => cell(v, a, st));
  ledger(v, b, st, count);
}

