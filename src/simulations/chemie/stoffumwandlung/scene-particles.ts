/**
 * Ansicht „Teilchen“: derselbe Vorgang im einfachen Teilchenmodell. Beim
 * Schmelzen, Lösen und Mischen bleiben die Teilchen dieselben; bei einer
 * Reaktion verschwinden Teilchen der Ausgangsstoffe und neue entstehen.
 * Vorher und nachher als kleine Kästen, dazwischen der laufende Kasten.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, paragraph, statusLine, T, timer, type View } from './common';
import { drawProcTiles } from './devices';
import { particleFate, PROC, PROCS, progressAt, RUN_T, type ProcId } from './model';
import { countVisible, drawParticleBox, particleSentence, SPECIES_NAME, speciesColor, speciesLegend, speciesOf, type Species } from './particles';
import { drawSide, testLayout, type GuessOption } from './scene-side';

export interface ParticleViewState {
  id: ProcId;
  t: number;
  running: boolean;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export function fateOptions(v: View): GuessOption[] {
  return [
    { id: 'gleich', text: T(v, 'Gleiche Teilchen, nur anders angeordnet', 'Same particles, only arranged differently') },
    { id: 'neu', text: T(v, 'Neue Teilchen entstehen', 'New particles form') },
    { id: 'weg', text: T(v, 'Die Teilchen verschwinden einfach', 'The particles simply vanish') },
  ];
}

export function particleExplain(v: View, id: ProcId, guess: string, simple: boolean): string {
  const parts = [particleSentence(v, id)];
  const pr = PROC[id];
  if (guess === 'weg') {
    parts.push(
      id === 'salz'
        ? T(v, 'Das Salz ist nicht weg: Man sieht es nur nicht mehr, weil seine Teilchen einzeln zwischen den Wasserteilchen sind.', 'The salt is not gone: you just cannot see it, because its particles are spread singly between the water particles.')
        : T(v, 'Teilchen verschwinden nie einfach. Sie ordnen sich um, oder sie bauen sich zu neuen Teilchen um, die zum Beispiel als Gas wegfliegen.', 'Particles never simply vanish. They rearrange, or they are rebuilt into new particles that may fly away as a gas, for example.'),
    );
  }
  if (pr.kind === 'neu') {
    const gas = id === 'kerze' || id === 'brause' || id === 'zucker';
    if (gas) parts.push(T(v, 'Die neuen Gasteilchen steigen nach oben und verlassen das Gefäß.', 'The new gas particles rise and leave the vessel.'));
    if (id === 'rosten') parts.push(T(v, 'Sauerstoffteilchen aus der Luft werden ins Eisen eingebaut: Es entsteht Rost.', 'Oxygen particles from the air are built into the iron: rust forms.'));
  } else if (id === 'eis' || id === 'wachs') {
    parts.push(T(v, 'Im Feststoff sitzen die Teilchen fest auf ihren Plätzen und zittern nur. In der Flüssigkeit können sie aneinander vorbeigleiten.', 'In a solid the particles sit firmly in their places and only jiggle. In a liquid they can slide past each other.'));
  }
  if (!simple) parts.push(T(v, 'Modell: Jede Kugel steht für ein Teilchen eines Stoffs. Echte Teilchen sind viel kleiner und viel zahlreicher.', 'Model: each ball stands for one particle of a substance. Real particles are far smaller and far more numerous.'));
  return parts.join(' ');
}

export function drawParticleView(v: View, r: Rect, s: ParticleViewState): void {
  const lay = testLayout(r, 1, true);
  drawProcTiles(v, lay.tiles, PROCS, s.id, { rows: lay.narrow ? 2 : 1 });
  const done = s.t >= RUN_T - 1e-6;
  drawBox(v, lay.exp, s, done);
  drawSide(v, lay.side, {
    accent: v.th.series[2]!,
    question: T(v, `${loc(v, PROC[s.id].name)}: Was passiert mit den Teilchen?`, `${loc(v, PROC[s.id].name)}: what happens to the particles?`),
    options: fateOptions(v),
    guess: s.guess,
    ask: s.ask,
    done,
    started: s.running || s.t > 0,
    hintIdle: T(v, 'Dann „Starten“ und den Teilchen zusehen.', 'Then “Start” and watch the particles.'),
    hintRun: T(v, 'Achte auf die Farben: Kommen neue dazu?', 'Watch the colours: do new ones appear?'),
    warn: s.warn,
    result: {
      head: particleFate(s.id) === 'neu' ? T(v, 'Neue Teilchen: neuer Stoff', 'New particles: new substance') : T(v, 'Gleiche Teilchen: gleicher Stoff', 'Same particles: same substance'),
      right: particleFate(s.id),
      text: particleExplain(v, s.id, s.ask ? s.guess : 'offen', s.simple),
    },
  });
}

function drawBox(v: View, r: Rect, s: ParticleViewState, done: boolean): void {
  const accent = v.th.series[2]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, `Teilchenbild: ${loc(v, PROC[s.id].name)}`, `Particle picture: ${loc(v, PROC[s.id].name)}`), accent, T(v, 'Teilchenbild', 'Particles'));
  const p = progressAt(s.id, s.t);
  const started = s.running || s.t > 0;
  const kinds = mergeKinds(speciesOf(s.id, 'vorher'), done || started ? speciesOf(s.id, 'nachher') : []);
  const legendH = speciesLegend(v, 0, -1000, r.w - 28, kinds);
  const st = done ? particleSentence(v, s.id) : started ? T(v, 'Die Teilchen bewegen sich …', 'The particles are moving …') : T(v, 'Vorher', 'Before');
  const stLines = statusLine(v, r, st, undefined, false);
  const bottom = r.y + r.h - 18 - stLines * 17 - legendH - 6;
  const area: Rect = { x: r.x + 14, y: y0 + 4, w: r.w - 28, h: Math.max(60, bottom - y0 - 4) };
  const small = area.w >= 420;
  if (small) {
    // links vorher (klein), rechts der große Kasten
    const sw = Math.min(area.w * 0.28, area.h * 0.62);
    const before: Rect = { x: area.x, y: area.y + 18, w: sw, h: sw };
    label(v, T(v, 'vorher', 'before'), before.x + sw / 2, area.y + 8, { size: 12, align: 'center', color: v.th.muted, weight: 600 });
    drawParticleBox(v, before, s.id, { p: 0, time: v.time, still: true });
    const bw = Math.min(area.w - sw - 30, area.h);
    const big: Rect = { x: area.x + area.w - bw, y: area.y + (area.h - bw) / 2, w: bw, h: bw };
    drawParticleBox(v, big, s.id, { p, time: v.time, still: v.still || !s.running });
    label(v, '→', before.x + sw + (big.x - before.x - sw) / 2, before.y + sw / 2, { size: 22, align: 'center', color: v.th.muted, weight: 700 });
    if (started) timer(v, before.x + sw / 2, before.y + sw + 30, 15, Math.min(1, s.t / RUN_T), `${v.fmt.num(s.t, s.t % 1 && s.t < 10 ? 1 : 0)} s`);
  } else {
    const bw = Math.min(area.w, area.h);
    const big: Rect = { x: area.x + (area.w - bw) / 2, y: area.y, w: bw, h: bw };
    drawParticleBox(v, big, s.id, { p, time: v.time, still: v.still || !s.running });
  }
  speciesLegend(v, r.x + 14, bottom + 10, r.w - 28, kinds);
  statusLine(v, r, st, done ? (PROC[s.id].kind === 'neu' ? v.th.series[4] : v.th.series[2]) : v.th.muted);
}

function mergeKinds(a: Species[], b: Species[]): Species[] {
  const out = [...a];
  for (const k of b) if (!out.includes(k)) out.push(k);
  return out;
}

/** Zählzeile „vorher → jetzt“ für die Ausgabe */
export function particleCountText(v: View, id: ProcId, p: number): string {
  const before = countVisible(id, 0);
  const now = countVisible(id, p);
  const fmt = (c: Partial<Record<Species, number>>) =>
    (Object.entries(c) as [Species, number][])
      .map(([k, n]) => `${n} ${loc(v, SPECIES_NAME[k])}`)
      .join(', ');
  return T(v, `vorher: ${fmt(before)} · jetzt: ${fmt(now) || '–'}`, `before: ${fmt(before)} · now: ${fmt(now) || '–'}`);
}

/** Farbpunkt mit Text (für Legenden außerhalb der Karte) */
export function speciesDot(v: View, x: number, y: number, k: Species): void {
  const g = v.g;
  g.save();
  g.fillStyle = speciesColor(v, k);
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.beginPath();
  g.arc(x, y, 5, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
}

/** Absatz mit der Teilchenzählung unter einem Kasten */
export function countParagraph(v: View, id: ProcId, p: number, x: number, y: number, w: number, maxH: number): number {
  return paragraph(v, particleCountText(v, id, p), x, y, w, { size: 12, color: v.th.muted, maxH });
}
