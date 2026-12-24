/** Ansicht „Wechselwirkungen“: Austauschbild, Reichweite und wer was spürt. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, chips, line, mainColor, polyline, say, table, text, title, type Message, type Tv, type View } from './common';
import { ball, classColor, curly, midArrow, seg, timeArrow, wavy, type Pt } from './draw';
import { page, tail, type Shot } from './layout';
import { damping, FORCE_IDS, gravityOverCoulomb, INTERACTIONS, MPI, MW, PROBES, PROBE_FORCES, PROBE_NAMES, PROBE_NOTES, type ForceId, type Probe } from './model';

export interface ForceState {
  force: ForceId;
  probe: Probe;
  /** Zehnerexponent des Abstands in m (−19 bis −13). */
  exp: number;
}

export const EXP_MIN = -19;
export const EXP_MAX = -13;

/** Zehnerpotenz in Hochstellung. */
export function power10(e: number): string {
  return `10${String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!)}`;
}

/** „8,1·10⁻³⁷“ */
export function sci(v: Pick<Tv, 'fmt'>, x: number, digits = 1): string {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  return `${v.fmt.num(x / 10 ** e, digits)}·${power10(e)}`;
}

export function factorText(v: Pick<Tv, 'fmt'>, x: number): string {
  if (x >= 0.01) return v.fmt.num(x, 2);
  return x < 1e-30 ? '≈ 0' : sci(v, x);
}

export function forceMessage(v: Tv, s: ForceState): Message {
  if (s.force === 'gr') {
    return { tone: 'info', text: say(v, `Die Schwerkraft gehört nicht zum Standardmodell. Zwischen zwei Protonen ist sie nur ${sci(v, gravityOverCoulomb())}-mal so stark wie die elektrische Abstoßung.`, `Gravity is not part of the Standard Model. Between two protons it is only ${sci(v, gravityOverCoulomb())} times as strong as the electric repulsion.`) };
  }
  if (s.force === 'st') {
    return { tone: 'info', text: say(v, 'Gluonen sind masselos, trotzdem endet die starke Kraft bei etwa 10⁻¹⁵ m: Gluonen tragen selbst Farbe, Quarks bleiben eingeschlossen. Zwischen Nukleonen wirkt nur ein Rest, grob durch Pionen beschreibbar.', 'Gluons are massless, yet the strong force ends at about 10⁻¹⁵ m: gluons carry colour themselves and quarks stay confined. Between nucleons only a remnant acts, roughly described by pion exchange.') };
  }
  if (s.force === 'sw') return { tone: 'info', text: say(v, 'W- und Z-Bosonen sind sehr schwer. Deshalb reicht die schwache Kraft nur rund 2,5·10⁻¹⁸ m weit.', 'W and Z bosons are very heavy. That is why the weak force reaches only about 2.5·10⁻¹⁸ m.') };
  return { tone: 'info', text: say(v, 'Das Photon ist masselos: Die elektrische Kraft reicht beliebig weit und nimmt nur mit 1/r² ab.', 'The photon is massless: the electric force reaches any distance and only falls off as 1/r².') };
}

export const forceShots = (v: Pick<View, 'lang'>, f: ForceId): Shot[] => {
  const by: Record<ForceId, Shot[]> = {
    st: [
      { key: 'uranerz', caption: say(v, 'Atomkerne halten zusammen', 'nuclei hold together') },
      { key: 'pellets', caption: say(v, 'Spaltung setzt Energie frei', 'fission releases energy') },
      { key: 'reaktor', caption: say(v, 'Reaktor', 'reactor') },
    ],
    em: [
      { key: 'magnet', caption: say(v, 'Magnet', 'magnet') },
      { key: 'spule', caption: say(v, 'Spule', 'coil') },
      { key: 'gluehlampe', caption: say(v, 'Licht: Photonen', 'light: photons') },
      { key: 'laser', caption: say(v, 'Laser', 'laser') },
    ],
    sw: [
      { key: 'sonne', caption: say(v, 'Fusion in der Sonne', 'fusion in the Sun') },
      { key: 'banane', caption: say(v, 'Kalium-40 zerfällt', 'potassium-40 decays') },
      { key: 'neutrinotank', caption: say(v, 'Neutrinodetektor', 'neutrino detector') },
    ],
    gr: [
      { key: 'apfel', caption: say(v, 'fallender Apfel', 'falling apple') },
      { key: 'erde', caption: say(v, 'Erde', 'Earth') },
      { key: 'atmosphaere', caption: say(v, 'Lufthülle: von der Erde gehalten', 'air held by the Earth') },
    ],
  };
  return [...by[f], { key: 'tunnel', caption: say(v, 'gemessen im Beschleuniger', 'measured in accelerators') }, { key: 'detektor', caption: say(v, 'Detektor', 'detector') }];
};

/** Austauschbild; Zeit läuft von links nach rechts. */
function exchange(v: View, r: Rect, f: ForceId, phase: number): void {
  box(v, r);
  const x0 = r.x + 14;
  const x1 = r.x + r.w - 14;
  const xm = (x0 + x1) / 2;
  const top = r.y + 24;
  const bot = r.y + r.h - 44;
  const labels: Record<ForceId, { a: string; b: string; a2: string; b2: string; mid: string; bend: number }> = {
    em: { a: 'e⁻', b: 'e⁻', a2: 'e⁻', b2: 'e⁻', mid: 'γ', bend: 1 },
    st: { a: 'u', b: 'd', a2: 'u', b2: 'd', mid: 'g', bend: -0.6 },
    sw: { a: 'ν_e', b: 'e⁻', a2: 'ν_e', b2: 'e⁻', mid: 'Z⁰', bend: 0.5 },
    gr: { a: 'm₁', b: 'm₂', a2: 'm₁', b2: 'm₂', mid: '?', bend: -0.6 },
  };
  const l = labels[f];
  const spread = Math.min(16, (bot - top) * 0.14) * l.bend;
  const col = classColor(v, f === 'gr' ? 'higgs' : f === 'st' ? 'quark' : 'lepton');
  const a0: Pt = [x0 + 18, top + 16];
  const a1: Pt = [xm, top + 16 + spread];
  const a2: Pt = [x1 - 18, top + 16 - spread];
  const b0: Pt = [x0 + 18, bot - 4];
  const b1: Pt = [xm, bot - 4 - spread];
  const b2: Pt = [x1 - 18, bot - 4 + spread];
  for (const [p, q] of [[a0, a1], [a1, a2], [b0, b1], [b1, b2]] as const) {
    seg(v, p, q, col, 2);
    midArrow(v, p, q, col);
  }
  const boson = v.th.series[f === 'gr' ? 5 : 3]!;
  if (f === 'st') curly(v, a1, b1, boson, phase);
  else if (f === 'gr') seg(v, a1, b1, v.th.muted, 2, [3, 5]);
  else wavy(v, a1, b1, boson, phase);
  const move = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const at = (s0: Pt, s1: Pt, s2: Pt): Pt => (phase < 0.5 ? move(s0, s1, phase * 2) : move(s1, s2, phase * 2 - 1));
  for (const [s0, s1, s2] of [[a0, a1, a2], [b0, b1, b2]] as const) {
    const p = at(s0, s1, s2);
    v.g.save();
    v.g.fillStyle = v.th.text;
    v.g.beginPath();
    v.g.arc(p[0], p[1], 3.5, 0, Math.PI * 2);
    v.g.fill();
    v.g.restore();
  }
  const lab = (s: string, x: number, y: number): void => text(v, s, x, y, { size: 14, weight: 700, color: v.th.text, align: 'center', base: 'middle' });
  lab(l.a, x0 + 6, a0[1]);
  lab(l.b, x0 + 6, b0[1]);
  lab(l.a2, x1 - 6, a2[1]);
  lab(l.b2, x1 - 6, b2[1]);
  lab(l.mid, xm + 22, (a1[1] + b1[1]) / 2);
  timeArrow(v, x0 + 10, r.y + r.h - 24, x1 - x0 - 20, say(v, 'Zeit', 'time'));
}

/** Dämpfungsfaktor e^(−r/λ) über dem Abstand (logarithmisch). */
function rangeChart(v: View, r: Rect, s: ForceState): void {
  box(v, r);
  line(v, say(v, 'Reichweitenfaktor exp(−r/λ)', 'range factor exp(−r/λ)'), r.x + 8, r.y + 17, r.w - 16, { size: 12, color: v.th.muted });
  const area: Rect = { x: r.x + 34, y: r.y + 30, w: r.w - 46, h: r.h - 30 - 58 };
  const X = (e: number): number => area.x + ((e - EXP_MIN) / (EXP_MAX - EXP_MIN)) * area.w;
  const Y = (f: number): number => area.y + area.h - f * area.h;
  for (const f of [0, 0.5, 1]) {
    seg(v, [area.x, Y(f)], [area.x + area.w, Y(f)], withAlpha(v.th.text, 0.14), 1);
    text(v, v.fmt.num(f, 1), area.x - 4, Y(f) + 4, { size: 12, color: v.th.muted, align: 'right' });
  }
  for (let e = EXP_MIN; e <= EXP_MAX; e += 2) text(v, power10(e), X(e), area.y + area.h + 15, { size: 12, color: v.th.muted, align: 'center' });
  text(v, say(v, 'Abstand r in m', 'distance r in m'), area.x + area.w / 2, area.y + area.h + 30, { size: 12, color: v.th.muted, align: 'center' });
  const curve = (mass: number): [number, number][] => {
    const pts: [number, number][] = [];
    for (let e = EXP_MIN; e <= EXP_MAX + 1e-9; e += 0.05) pts.push([X(e), Y(damping(mass, 10 ** e))]);
    return pts;
  };
  const cs: [number, number, number[]][] = [[0, 2, [6, 4]], [MPI, 0, []], [MW, 3, []]];
  for (const [mass, i, dash] of cs) polyline(v, curve(mass), v.th.series[i]!, 2.2, dash);
  seg(v, [X(s.exp), area.y], [X(s.exp), area.y + area.h], v.th.text, 1.5, [2, 3]);
  const ly = r.y + r.h - 12;
  const items: [string, number][] = [
    ['γ', 2],
    [say(v, 'π (Kernkraft)', 'π (nuclear)'), 0],
    ['W, Z', 3],
  ];
  let lx = r.x + 10;
  items.forEach(([label, i]) => {
    v.g.save();
    v.g.fillStyle = v.th.series[i]!;
    v.g.fillRect(lx, ly - 8, 10, 4);
    v.g.restore();
    text(v, label, lx + 14, ly, { size: 12, color: v.th.muted });
    lx += 14 + label.length * 6.6 + 16;
  });
}

export function drawForce(v: View, r: Rect, s: ForceState, phase: number): void {
  title(v, say(v, 'Wechselwirkungen', 'Interactions'), r.w);
  const y = r.y + 30;
  const pg = page(v, r, y);
  const col = pg.left;
  const names: Record<ForceId, [string, string]> = { st: ['stark', 'strong'], em: ['elektromagn.', 'electromagn.'], sw: ['schwach', 'weak'], gr: ['Schwerkraft', 'gravity'] };
  let ly = y;
  ly += chips(v, col.x, ly, col.w, FORCE_IDS.map((f) => ({ id: `ww-${f}`, label: v.compact && f === 'em' ? say(v, 'elmagn.', 'em') : say(v, ...names[f]), active: s.force === f })), 4, 32) + 8;
  const exH = pg.wide ? 170 : 124;
  exchange(v, { x: col.x, y: ly, w: col.w, h: exH }, s.force, phase);
  ly += exH + 8;
  const chartH = pg.wide ? Math.min(200, pg.bottom - ly) : 132;
  if (chartH >= 130) rangeChart(v, { x: col.x, y: ly, w: col.w, h: chartH }, s);
  if (!pg.wide) ly += chartH + 6;
  const right = pg.wide ? pg.right : { x: col.x, y: ly, w: col.w, h: pg.bottom - ly };
  const it = INTERACTIONS[s.force];
  let ry = right.y;
  line(v, it.name[v.lang], right.x, ry + 15, right.w, { size: 14, weight: 700, color: mainColor(v) });
  ry += 22;
  ry += table(
    v,
    right.x,
    ry,
    right.w,
    [say(v, 'Eigenschaft', 'property'), say(v, 'Wert', 'value')],
    [
      [say(v, 'Austausch', 'exchange'), it.carrier[v.lang]],
      [say(v, 'Reichweite', 'range'), it.range[v.lang]],
      [say(v, 'Stärke etwa', 'strength about'), it.strength === 0 ? '1' : power10(it.strength)],
      [(s.force === 'st' ? say(v, 'π-Rest, r = ', 'π remnant, r = ') : say(v, 'bei r = ', 'at r = ')) + `${power10(s.exp)} m`, factorText(v, damping(it.carrierMass || (s.force === 'st' ? MPI : 0), 10 ** s.exp))],
    ],
    { widths: [1, 1.4], rowH: v.compact ? 20 : 23 },
  ) + 8;
  const probeRows = [[PROBE_NAMES[s.probe][v.lang], ...FORCE_IDS.map((f) => (PROBE_FORCES[s.probe][f] ? '✓' : '–'))]];
  if (pg.wide) {
    ry += chips(v, right.x, ry, right.w, PROBES.map((p) => ({ id: `pt-${p}`, label: PROBE_NAMES[p][v.lang], active: p === s.probe })), 3, 28) + 6;
    ry += table(v, right.x, ry, right.w, [say(v, 'Teilchen', 'particle'), ...FORCE_IDS.map((f) => say(v, ...(f === 'gr' ? ['Grav.', 'grav.'] : f === 'em' ? ['elm.', 'em'] : names[f]) as [string, string]))], probeRows, { widths: [1.5, 1, 1, 1, 1], rowH: 22 }) + 8;
  }
  else {
    // Am Handy eine Zeile statt Knöpfen und Tabelle (Testteilchen im Regler wählbar).
    const felt = FORCE_IDS.filter((f) => PROBE_FORCES[s.probe][f]).map((f) => say(v, ...(f === 'gr' ? (['Grav.', 'grav.'] as [string, string]) : f === 'em' ? (['elm.', 'em'] as [string, string]) : names[f])));
    line(v, `${PROBE_NAMES[s.probe][v.lang]} ${say(v, 'spürt', 'feels')}: ${felt.join(', ')}`, right.x, ry + 12, right.w, { size: 12.5, weight: 700 });
    ry += 22;
  }
  const probeNote = PROBE_NOTES[s.probe][v.lang];
  const msg = forceMessage(v, s);
  tail(v, pg, ry, { tone: msg.tone, text: pg.wide ? `${msg.text} ${probeNote}` : msg.text }, forceShots(v, s.force));
}
