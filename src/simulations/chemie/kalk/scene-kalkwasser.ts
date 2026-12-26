/**
 * Ansicht „Kalkwasser“: Gas wählen (Luft, Ausatemluft, Kohlenstoffdioxid,
 * Sauerstoff) und portionsweise in Kalkwasser einleiten. Das Kalkwasser
 * wird je nach Kohlenstoffdioxid trüb; vertieft wird es mit viel Gas wieder
 * klar. Zoom mit Teilchen, vertieft ein kleines Diagramm Trübung über
 * eingeleitetem Kohlenstoffdioxid.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, label, loc, measure, paragraph, T, zoomCircle, type View } from './common';
import { drawGasIcon, drawLimeTube, drawPart, drawTiles, limeWaterColor, safetyNote, safetyNoteH } from './devices';
import { co2After, GAS, GASES, hash, LIME_CLEAR_ML, LIME_FULL_ML, LIME_MMOL, limeRight, limeState, type GasId, type LimeGuess, type LimeState } from './model';
import { drawSide, testLayout, type GuessOption, type SideSpec } from './scene-side';

export interface LimeViewState {
  gas: GasId;
  presses: number;
  max: number;
  /** Bläschen nach dem letzten Einleiten 0…1 oder null */
  bubble: number | null;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export const LIME_GUESS_NAME: Record<LimeGuess, { de: string; en: string }> = {
  trueb: { de: 'wird milchig-trüb', en: 'turns milky' },
  klar: { de: 'bleibt klar', en: 'stays clear' },
  farbe: { de: 'wird bunt', en: 'changes colour' },
};

const SCALE_STEPS = [0, 0.25, 0.6, 1];

/** Stufe auf der Vergleichsskala (klar, leicht trüb, trüb, milchig) */
export function turbidLevel(t: number): number {
  if (t < 0.1) return 0;
  if (t < 0.4) return 1;
  if (t < 0.8) return 2;
  return 3;
}

export function limeHead(v: View, s: LimeState): string {
  if (s.maxTurbid >= 0.25 && s.turbid < 0.25) return T(v, 'Erst trüb – mit noch mehr CO₂ wieder klar.', 'Milky first – clear again with even more CO₂.');
  if (s.turbid >= 0.8) return T(v, 'Das Kalkwasser wird milchig-trüb.', 'The limewater turns milky.');
  if (s.turbid >= 0.25) return T(v, 'Das Kalkwasser wird trüb.', 'The limewater turns cloudy.');
  if (s.turbid >= 0.05) return T(v, 'Nur ein Hauch von Trübung.', 'Only a faint cloudiness.');
  return T(v, 'Das Kalkwasser bleibt klar.', 'The limewater stays clear.');
}

/** Kachelname mit weichem Trennzeichen für schmale Kacheln */
function gasTileName(v: View, id: GasId): string {
  if (id === 'atem') return T(v, 'Ausatem\u00ADluft', 'Exhaled air');
  if (id === 'co2') return T(v, 'Kohlenstoff\u00ADdioxid', 'Carbon dioxide');
  if (id === 'o2') return T(v, 'Sauer\u00ADstoff', 'Oxygen');
  return loc(v, GAS[id].name);
}

export function limeExplain(v: View, gas: GasId, s: LimeState, simple: boolean): string {
  const f = v.fmt;
  if (gas === 'o2') return T(v, 'Sauerstoff ist kein Kohlenstoffdioxid. Es entsteht kein fester Kalk, das Kalkwasser bleibt klar. Sauerstoff weist man mit der Glimmspanprobe nach.', 'Oxygen is not carbon dioxide. No solid lime forms, the limewater stays clear. Oxygen is detected with the glowing splint test.');
  let t: string;
  if (gas === 'luft')
    t = T(
      v,
      `Luft enthält nur 0,04 % Kohlenstoffdioxid. Selbst ${f.num(s.co2 * 24 > 0 ? (s.co2 * 24) / 0.0004 / 1000 : 0, 1)} L Luft bringen kaum etwas. Man braucht sehr viel Luft, bis es trüb wird.`,
      `Air contains only 0.04 % carbon dioxide. Even ${f.num(s.co2 * 24 > 0 ? (s.co2 * 24) / 0.0004 / 1000 : 0, 1)} L of air hardly do anything. It takes a lot of air before it turns cloudy.`,
    );
  else if (gas === 'atem')
    t = T(
      v,
      'Ausatemluft enthält etwa 4 % Kohlenstoffdioxid – hundertmal so viel wie Luft, aber immer noch wenig. Das reicht: Kohlenstoffdioxid bildet mit Kalkwasser festen Kalk, die winzigen Körnchen machen es trüb.',
      'Exhaled air contains about 4 % carbon dioxide – a hundred times as much as air, but still little. That is enough: carbon dioxide forms solid lime with limewater, and the tiny grains make it cloudy.',
    );
  else
    t = T(
      v,
      'Kohlenstoffdioxid bildet mit Kalkwasser festen Kalk (Calciumcarbonat). Die winzigen Körnchen machen es milchig-trüb. Das ist der Nachweis für Kohlenstoffdioxid.',
      'Carbon dioxide forms solid lime (calcium carbonate) with limewater. The tiny grains make it milky. This is the test for carbon dioxide.',
    );
  if (s.maxTurbid >= 0.25 && s.turbid < 0.8 && s.hydrogen > 0)
    t += T(v, ' Weiteres Kohlenstoffdioxid löst den Kalk wieder: Es entsteht gelöstes Calciumhydrogencarbonat.', ' More carbon dioxide dissolves the lime again: dissolved calcium hydrogencarbonate forms.');
  if (!simple) t += T(v, ` Eingeleitet: ${f.num(s.co2 * 24, 1)} mL CO₂.`, ` Passed in: ${f.num(s.co2 * 24, 1)} mL CO₂.`);
  return t;
}

/** Foto je Gas: Luftpumpe, farbiger Strohhalm (Ausatemluft, Runde 20), Gasflasche */
const GAS_IMAGE: Record<string, string> = { luft: 'luftpumpe', atem: 'strohhalm', co2: 'gasflasche', o2: 'gasflasche' };

export function drawLimeView(v: View, r: Rect, s: LimeViewState): void {
  const lay = testLayout(r, 1, true);
  drawTiles(
    v,
    lay.tiles,
    GASES.map((id) => ({ id: `gs:${id}`, text: gasTileName(v, id), sel: id === s.gas, image: GAS_IMAGE[id], icon: (b: Rect) => drawGasIcon(v, b, id) })),
    v.th.series[4],
  );
  const st = limeState(co2After(s.gas, s.presses));
  drawExperiment(v, lay.exp, s, st);
  drawSide(v, lay.side, sideSpec(v, s, st));
}

function sideSpec(v: View, s: LimeViewState, st: LimeState): SideSpec {
  const accent = v.th.series[4]!;
  const options: GuessOption[] = (['trueb', 'klar', 'farbe'] as LimeGuess[]).map((id) => ({ id, text: loc(v, LIME_GUESS_NAME[id]), swatch: id === 'trueb' ? limeWaterColor(v, 1) : id === 'klar' ? limeWaterColor(v, 0) : undefined }));
  return {
    accent,
    question: T(v, `${loc(v, GAS[s.gas].name)} wird in Kalkwasser geleitet. Was passiert?`, `${loc(v, GAS[s.gas].name)} is passed into limewater. What happens?`),
    options,
    guess: s.guess,
    ask: s.ask,
    done: s.presses > 0 && s.bubble === null,
    started: s.presses > 0 || s.bubble !== null,
    hintIdle: T(v, 'Jetzt „Gas einleiten“ antippen.', 'Now tap “Pass in gas”.'),
    hintRun: T(v, 'Gas perlt durch das Kalkwasser …', 'Gas bubbles through the limewater …'),
    warn: s.warn,
    result: { swatch: limeWaterColor(v, st.turbid), head: limeHead(v, st), right: limeRight(st), text: limeExplain(v, s.gas, st, s.simple) },
    scale: {
      colors: SCALE_STEPS.map((t) => limeWaterColor(v, t)),
      words: [T(v, 'klar', 'clear'), T(v, 'leicht trüb', 'faint'), T(v, 'trüb', 'cloudy'), T(v, 'milchig', 'milky')],
      hit: turbidLevel(st.turbid),
    },
  };
}

function drawExperiment(v: View, r: Rect, s: LimeViewState, st: LimeState): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Kalkwasser als Nachweis', 'Limewater as a test'), accent);
  clipTo(v, r, () => {
    const pad = 14;
    const area: Rect = { x: r.x + pad, y: y0, w: r.w - 2 * pad, h: r.y + r.h - y0 - 10 };
    const noteText = T(v, 'Kalkwasser ist ätzend: Schutzbrille. Nur hineinpusten, nie ansaugen.', 'Limewater is corrosive: goggles. Only blow in, never suck.');
    const noteH = area.h > 300 ? safetyNoteH(v, area.w, noteText) + 6 : 0;
    const chartH = !s.simple && area.h > 330 ? Math.min(100, area.h * 0.26) : 0;
    const top: Rect = { x: area.x, y: area.y, w: area.w, h: area.h - noteH - chartH - (chartH ? 8 : 0) };
    // links Reagenzglas mit Gasquelle und Text, rechts Zoom mit Teilchen
    const leftW = Math.min(top.w * (top.w < 360 ? 0.5 : 0.46), 230);
    const tx = top.x + (top.w < 360 ? 24 : 34);
    const base = top.y + top.h - 6;
    const th = Math.max(80, Math.min(top.h - 64, 230));
    const bub = s.bubble !== null ? Math.sin(Math.PI * Math.min(1, s.bubble)) : 0;
    const geo = drawLimeTube(v, tx, base, th, st.turbid, bub, v.time, st.turbid);
    drawGasIcon(v, { x: geo.x - 22, y: geo.top - 58, w: 44, h: 36 }, s.gas);
    const f = v.fmt;
    const colX = tx + (top.w < 360 ? 28 : 40);
    const colW = top.x + leftW - colX;
    let ty = Math.max(top.y + 4, geo.top - 50);
    const gasName = loc(v, GAS[s.gas].name);
    const nameSize = measure(v, gasName, 13, 700) <= colW ? 13 : (12.6 * colW) / measure(v, gasName, 13, 700);
    // passt der Name auch klein nicht (Handy), bleibt er weg: Er steht auf der Kachel
    if (nameSize >= 11) ty += paragraph(v, gasName, colX, ty, colW, { size: nameSize, weight: 700, maxH: 36 }) + 2;
    ty += paragraph(v, loc(v, GAS[s.gas].how), colX, ty, colW, { size: 11.5, color: v.th.muted, maxH: 30 }) + 8;
    if (!s.simple) ty += paragraph(v, T(v, `je Portion ${f.num(GAS[s.gas].portion, 0)} mL Gas`, `${f.num(GAS[s.gas].portion, 0)} mL gas per portion`), colX, ty, colW, { size: 11.5, color: v.th.muted, maxH: 30 }) + 4;
    paragraph(v, T(v, `${s.presses} von ${s.max} Portionen`, `${s.presses} of ${s.max} portions`), colX, ty, colW, { size: 12.5, weight: 650, maxH: 34 });
    label(v, T(v, 'Kalkwasser', 'limewater'), colX, base - th * 0.28, { size: 11.5, color: v.th.muted, halo: true });
    const zr = Math.min((top.w - leftW - 12) / 2, (top.h - 42) / 2, 110);
    if (zr > 36) {
      const zx = top.x + leftW + 6 + (top.w - leftW - 6) / 2;
      const zy = top.y + zr + 4;
      zoomCircle(v, zx, zy, zr, (box) => drawParticles(v, box, st, s.simple, bub > 0.05), { x: tx + 4, y: base - th * 0.25 });
      legend(v, top.x + leftW + 6, zy + zr + 14, top.w - leftW - 6, s.simple, st);
    }
    if (chartH) drawChart(v, { x: area.x, y: top.y + top.h + 8, w: area.w, h: chartH }, st);
    if (noteH) safetyNote(v, area.x, area.y + area.h - noteH + 4, area.w, noteText);
  });
}

/** Teilchen im Zoom: gelöste Calcium- und Hydroxid-Teilchen, CO₂, fester Kalk */
function drawParticles(v: View, box: Rect, st: LimeState, simple: boolean, bubbling: boolean): void {
  const N = 6;
  const solid = Math.round(Math.min(1, st.solid / LIME_MMOL) * N);
  const hydro = Math.round(Math.min(1, st.hydrogen / LIME_MMOL) * N);
  const free = Math.max(0, N - solid - hydro);
  const rad = box.w / 20;
  const items: { k: 'ca' | 'oh' | 'co2' | 'caco3' | 'hco3'; i: number }[] = [];
  for (let i = 0; i < free + hydro; i++) items.push({ k: 'ca', i });
  for (let i = 0; i < 2 * free; i++) items.push({ k: 'oh', i: i + 20 });
  for (let i = 0; i < 2 * hydro; i++) items.push({ k: 'hco3', i: i + 40 });
  if (bubbling) for (let i = 0; i < 2; i++) items.push({ k: 'co2', i: i + 60 });
  const t = v.still ? 0 : v.time;
  items.forEach((it, n) => {
    const x = box.x + box.w * (0.18 + 0.64 * hash(it.i * 3.7 + n)) + Math.sin(t * 1.3 + n) * 3;
    const y = box.y + box.h * (0.15 + 0.55 * hash(it.i * 5.1 + n * 0.7)) + Math.cos(t * 1.1 + n) * 3;
    drawPart(v, it.k, x, y, rad, simple);
  });
  // fester Kalk sinkt nach unten
  for (let i = 0; i < solid * 2; i++) {
    const x = box.x + box.w * (0.25 + 0.5 * hash(i * 9.1));
    const y = box.y + box.h * (0.72 + 0.12 * hash(i * 2.7));
    drawPart(v, 'caco3', x, y, rad * 0.75, simple);
  }
}

function legend(v: View, x: number, y: number, w: number, simple: boolean, st: LimeState): void {
  const items: [string, string][] = simple
    ? [
        [v.colors.alkaline, T(v, 'gelöste Kalk-Teilchen', 'dissolved lime particles')],
        ['#ffffff', T(v, 'fester Kalk (trüb)', 'solid lime (cloudy)')],
      ]
    : [
        [v.colors.alkaline, 'Ca²⁺'],
        [v.colors.o, 'OH⁻'],
        ['#ffffff', 'CaCO₃'],
        ...(st.hydrogen > 0 ? ([[v.colors.c, 'HCO₃⁻']] as [string, string][]) : []),
      ];
  const g = v.g;
  let xx = x;
  let yy = y;
  for (const [col, text] of items) {
    const tw = 26 + measure(v, text, 11);
    if (xx + tw > x + w && xx > x) {
      xx = x;
      yy += 16;
    }
    g.save();
    g.fillStyle = col === '#ffffff' ? v.th.dark ? '#e8eef6' : '#ffffff' : col;
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    roundRect(g, xx, yy - 5, 10, 10, 2);
    g.fill();
    g.stroke();
    g.restore();
    label(v, text, xx + 14, yy, { size: 11, color: v.th.muted });
    xx += tw;
  }
}

/** Trübung über eingeleitetem CO₂ (vertieft) */
function drawChart(v: View, r: Rect, st: LimeState): void {
  const g = v.g;
  const th = v.th;
  const max = LIME_CLEAR_ML * 1.4;
  const x0 = r.x + 34;
  const x1 = r.x + r.w - 10;
  const y0 = r.y + r.h - 18;
  const y1 = r.y + 12;
  const X = (ml: number) => x0 + ((x1 - x0) * Math.min(max, ml)) / max;
  const Y = (t: number) => y0 - (y0 - y1) * t;
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.35);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x0, y1);
  g.lineTo(x0, y0);
  g.lineTo(x1, y0);
  g.stroke();
  g.strokeStyle = th.series[4]!;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(X(0), Y(0));
  g.lineTo(X(LIME_FULL_ML), Y(1));
  g.lineTo(X(LIME_CLEAR_ML), Y(0));
  g.lineTo(X(max), Y(0));
  g.stroke();
  const ml = st.co2 * 24;
  g.fillStyle = th.series[1]!;
  g.beginPath();
  g.arc(X(ml), Y(st.turbid), 5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  label(v, T(v, 'Trübung', 'cloudiness'), r.x, y1 - 4, { size: 11, color: th.muted });
  label(v, T(v, 'eingeleitetes CO₂ in mL →', 'CO₂ passed in, mL →'), x1, y1 - 4, { size: 11, color: th.muted, align: 'right' });
  for (const m of [0, LIME_FULL_ML, LIME_CLEAR_ML]) label(v, v.fmt.num(m, 1), X(m), y0 + 11, { size: 10.5, align: 'center', color: th.muted });
}
