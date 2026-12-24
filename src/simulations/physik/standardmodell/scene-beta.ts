/** Ansicht „Beta-Zerfall“: Quarkbild mit W-Boson, Energiebilanz und Diagramm mit Zeitachse. */
import { subText, withAlpha, type Rect } from '../../../sim-core';
import { box, chips, line, mainColor, say, table, text, title, type Message, type Tv, type View } from './common';
import { ball, midArrow, seg, timeArrow, wavy, type Pt } from './draw';
import { page, tail, type Shot } from './layout';
import { BETA_CASES, BETA_IDS, betaResult, ME, type BetaId } from './model';

export interface BetaState {
  id: BetaId;
  /** Schritt 0 bis 3. */
  step: number;
  hidden: boolean;
}

export const STEPS: readonly [string, string][] = [
  ['1 vorher', '1 before'],
  ['2 W entsteht', '2 W forms'],
  ['3 W zerfällt', '3 W decays'],
  ['4 nachher', '4 after'],
];

const kindName = (v: Pick<Tv, 'lang'>, k: 'bm' | 'bp' | 'ec'): string => (k === 'bm' ? say(v, 'β⁻-Zerfall', 'β⁻ decay') : k === 'bp' ? say(v, 'β⁺-Zerfall', 'β⁺ decay') : say(v, 'Elektroneneinfang', 'electron capture'));

/** Ausgesandte Leptonen: [erstes, zweites]. */
export const leptonsOf = (id: BetaId): readonly string[] => (BETA_CASES[id].kind === 'bm' ? ['e⁻', 'ν̄_e'] : BETA_CASES[id].kind === 'bp' ? ['e⁺', 'ν_e'] : ['ν_e']);

export function energyValue(v: Pick<Tv, 'fmt'>, mev: number): string {
  const a = Math.abs(mev);
  return a < 0.1 ? `${v.fmt.num(mev * 1000, 1)} keV` : `${v.fmt.num(mev, a < 1 ? 3 : 2)} MeV`;
}

export function betaMessage(v: Tv, s: BetaState): Message {
  const c = BETA_CASES[s.id];
  const r = betaResult(s.id);
  if (!r.possible) return { tone: 'no', text: say(v, `Beim freien Proton fehlen ${energyValue(v, -r.emax)}: β⁺ ist verboten. Im Atomkern kann es gehen, wenn der Tochterkern genug Energie freigibt.`, `A free proton lacks ${energyValue(v, -r.emax)}: β⁺ is forbidden. Inside a nucleus it can work if the daughter nucleus releases enough energy.`) };
  const msg: Record<number, [string, string]> = {
    0: [`Im Ausgangskern sitzt ein ${r.quarkFrom}-Quark, das sich umwandeln wird. Ein Elektron ist noch nicht darin.`, `The starting nucleus has a ${r.quarkFrom} quark about to change. There is no electron inside it yet.`],
    1: c.kind === 'ec' ? ['Das Hüllenelektron und ein u-Quark tauschen ein W-Boson aus.', 'A shell electron and a u quark exchange a W boson.'] : [`Das ${r.quarkFrom}-Quark wird zum ${r.quarkTo}-Quark und sendet ein ${r.boson} aus. Das W ist viel schwerer als die verfügbare Energie: Es lebt nur als Zwischenschritt.`, `The ${r.quarkFrom} quark turns into a ${r.quarkTo} quark and emits a ${r.boson}. The W is far heavier than the energy available: it only exists as an intermediate step.`],
    2: c.kind === 'ec' ? ['Aus dem Elektron wird ein Neutrino.', 'The electron becomes a neutrino.'] : ['Das W zerfällt sofort. Erst jetzt entstehen die beiden Leptonen.', 'The W decays at once. Only now are the two leptons created.'],
    3: ['Ladung, Baryonen- und Leptonenzahl sind vorher und nachher gleich.', 'Charge, baryon and lepton number are the same before and after.'],
  };
  return { tone: 'info', text: say(v, ...msg[s.step]!) };
}

export const betaShots = (v: Pick<View, 'lang'>, id: BetaId): Shot[] => {
  const own: Record<BetaId, Shot[]> = {
    n: [{ key: 'reaktor', caption: say(v, 'Neutronen aus dem Reaktor', 'neutrons from a reactor') }, { key: 'pellets', caption: say(v, 'Uran liefert Neutronen', 'uranium releases neutrons') }],
    h3: [{ key: 'wasser', caption: say(v, 'Tritium: seltenes Wasserstoffisotop', 'tritium: a rare hydrogen isotope') }, { key: 'zaehlgeraet', caption: say(v, 'schwache Betastrahlung', 'weak beta radiation') }],
    c14: [{ key: 'uranerz', caption: say(v, 'Fund datieren (andere Methode: Uran)', 'dating finds (uranium: other method)') }, { key: 'zaehlrohr', caption: say(v, 'Zählrohr', 'counter') }],
    f18: [{ key: 'pet', caption: say(v, 'PET-Scanner', 'PET scanner') }, { key: 'kristall', caption: say(v, 'Kristalle fangen die Photonen', 'crystals catch the photons') }],
    be7: [{ key: 'sonne', caption: say(v, 'entsteht in der Sonne', 'made in the Sun') }, { key: 'atmosphaere', caption: say(v, 'und in der Atmosphäre', 'and in the atmosphere') }],
    p: [{ key: 'wasser', caption: say(v, 'Protonen im Wasser zerfallen nicht', 'protons in water do not decay') }, { key: 'erde', caption: say(v, 'seit Jahrmilliarden stabil', 'stable for billions of years') }],
  };
  return [...own[id], { key: 'zaehlrohr', caption: say(v, 'Betateilchen nachweisen', 'detect beta particles') }, { key: 'banane', caption: say(v, 'Kalium-40: auch ein Betastrahler', 'potassium-40 is a beta emitter too') }].filter((x, i, l) => l.findIndex((y) => y.key === x.key) === i) as Shot[];
};

/** Drei Quarks in einem Nukleon; das mittlere ändert sich. */
function nucleon(v: View, x: number, y: number, R: number, quarks: readonly string[], mark: number, label: string, charge: string): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.16 : 0.08);
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.beginPath();
  g.arc(x, y, R, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
  const rq = R * 0.34;
  const pos: Pt[] = [[x - R * 0.42, y - R * 0.3], [x + R * 0.42, y - R * 0.3], [x, y + R * 0.42]];
  quarks.forEach((q, i) => ball(v, pos[i]![0], pos[i]![1], rq, i === mark ? v.th.series[1]! : v.th.series[0]!, q, { size: Math.max(13, rq) }));
  line(v, `${label}: ${charge}`, x, y + R + 17, R * 3, { size: 12.5, weight: 700, align: 'center' });
}

function quarkPicture(v: View, r: Rect, s: BetaState, phase: number): void {
  box(v, r);
  const c = BETA_CASES[s.id];
  const res = betaResult(s.id);
  const R = Math.min(46, r.w * 0.13, r.h * 0.26);
  const cy = r.y + 26 + R;
  const before = c.kind === 'bm' ? ['u', 'd', 'd'] : ['u', 'u', 'd'];
  const after = c.kind === 'bm' ? ['u', 'u', 'd'] : ['u', 'd', 'd'];
  /** Das mittlere Quark ändert sich (d ↔ u). */
  const mark = 1;
  const nb = c.kind === 'bm' ? 'n' : 'p';
  const na = c.kind === 'bm' ? 'p' : 'n';
  const done = s.step >= 1 && res.possible;
  nucleon(v, r.x + R + 14, cy, R, done ? after : before, mark, done ? say(v, `Nukleon ${na}`, `nucleon ${na}`) : say(v, `Nukleon ${nb}`, `nucleon ${nb}`), done ? (na === 'p' ? '+1 e' : '0') : nb === 'p' ? '+1 e' : '0');
  const sx = r.x + 2 * R + 20;
  const midX = sx + (r.x + r.w - sx) * 0.45;
  const endX = r.x + r.w - 24;
  if (!res.possible) {
    line(v, say(v, 'Energie reicht nicht', 'not enough energy'), (sx + endX) / 2, cy + 4, endX - sx, { size: 14, weight: 700, color: v.th.series[1]!, align: 'center' });
    return;
  }
  const from: Pt = [r.x + R + 14 + R, cy];
  const wp: Pt = [midX, cy];
  const lep = leptonsOf(s.id);
  const ends: Pt[] = lep.length === 2 ? [[endX, cy - R * 0.9], [endX, cy + R * 0.9]] : [[endX, cy]];
  if (c.kind === 'ec') {
    const eStart: Pt = [endX, r.y + 24];
    if (s.step <= 1) {
      const t = s.step === 0 ? phase * 0.4 : 0.4 + phase * 0.6;
      ball(v, eStart[0] + (wp[0] - eStart[0]) * t, eStart[1] + (wp[1] - eStart[1]) * t, 14, v.th.series[2]!, 'e⁻', { size: 12 });
    }
    if (s.step >= 1) {
      wavy(v, from, wp, v.th.series[3]!, phase);
      text(v, 'W', (from[0] + wp[0]) / 2, cy - 14, { size: 14, weight: 700, align: 'center', color: v.th.series[3]! });
    }
    if (s.step >= 2) {
      const t = s.step === 2 ? phase : 1;
      const end = ends[0]!;
      seg(v, wp, [wp[0] + (end[0] - wp[0]) * t, end[1]], v.th.series[4]!, 2, [5, 4]);
      ball(v, wp[0] + (end[0] - wp[0]) * t, cy, 14, v.th.series[4]!, 'ν_e', { size: 12 });
    }
    return;
  }
  if (s.step >= 1) {
    const t = s.step === 1 ? 0.15 + phase * 0.85 : 1;
    wavy(v, from, [from[0] + (wp[0] - from[0]) * t, cy], v.th.series[3]!, phase);
    text(v, res.boson, (from[0] + wp[0]) / 2, cy - 14, { size: 14, weight: 700, align: 'center', color: v.th.series[3]! });
  }
  if (s.step >= 2) {
    const t = s.step === 2 ? phase : 1;
    lep.forEach((sym, i) => {
      const end = ends[i]!;
      const p: Pt = [wp[0] + (end[0] - wp[0]) * t, wp[1] + (end[1] - wp[1]) * t];
      seg(v, wp, p, v.th.series[i ? 4 : 2]!, 2, i ? [5, 4] : []);
      ball(v, p[0], p[1], 15, v.th.series[i ? 4 : 2]!, sym, { anti: sym.includes('̄') || sym === 'e⁺', size: 12 });
    });
  }
}

/** Diagramm mit Zeitachse von links nach rechts. */
function feynman(v: View, r: Rect, s: BetaState, phase: number): void {
  box(v, r);
  const c = BETA_CASES[s.id];
  const res = betaResult(s.id);
  const col = v.th.series[0]!;
  const x0 = r.x + 30;
  const x1 = r.x + r.w - 30;
  const ym = r.y + r.h * 0.34;
  const v1: Pt = [x0 + (x1 - x0) * 0.35, ym + 10];
  const inQ: Pt = [x0, ym - 14];
  const outQ: Pt = [x1, ym - 40];
  const v2: Pt = [x0 + (x1 - x0) * 0.64, ym + 38];
  const hot = (k: number): number => (s.step === k ? 3.2 : 1.8);
  seg(v, inQ, v1, col, hot(0));
  midArrow(v, inQ, v1, col);
  seg(v, v1, outQ, col, hot(3));
  midArrow(v, v1, outQ, col);
  wavy(v, v1, v2, v.th.series[3]!, s.step === 1 ? phase : 0, 4);
  const lab = (t: string, x: number, y: number, color = v.th.text): void => {
    subText(v.g, t, x, y, { size: 13, family: v.th.mathFont, weight: 700, color, align: 'center', baseline: 'middle' });
  };
  lab(res.quarkFrom, x0 - 12, inQ[1]);
  lab(res.quarkTo, x1 + 12, outQ[1]);
  lab(res.boson === 'W⁻' ? 'W⁻' : 'W⁺', (v1[0] + v2[0]) / 2 - 16, (v1[1] + v2[1]) / 2 + 12, v.th.series[3]!);
  if (c.kind === 'ec') {
    const eIn: Pt = [x0, r.y + r.h - 44];
    const nuOut: Pt = [x1, r.y + r.h - 44];
    seg(v, eIn, v2, v.th.series[2]!, hot(1));
    midArrow(v, eIn, v2, v.th.series[2]!);
    seg(v, v2, nuOut, v.th.series[4]!, hot(2));
    midArrow(v, v2, nuOut, v.th.series[4]!);
    lab('e⁻', x0 - 12, eIn[1]);
    lab('ν_e', x1 + 14, nuOut[1]);
  } else {
    const a: Pt = [x1, ym + 14];
    const b: Pt = [x1, r.y + r.h - 40];
    const lep = leptonsOf(s.id);
    seg(v, v2, a, v.th.series[2]!, hot(2));
    midArrow(v, v2, a, v.th.series[2]!, c.kind === 'bp');
    seg(v, v2, b, v.th.series[4]!, hot(2));
    midArrow(v, v2, b, v.th.series[4]!, c.kind === 'bm');
    lab(lep[0]!, x1 + 14, a[1]);
    lab(lep[1]!, x1 + 14, b[1]);
  }
  timeArrow(v, x0, r.y + r.h - 24, x1 - x0, say(v, 'Zeit', 'time'));
}

export function drawBeta(v: View, r: Rect, s: BetaState, phase: number): void {
  const c = BETA_CASES[s.id];
  const res = betaResult(s.id);
  title(v, `${kindName(v, c.kind)}: ${c.name[v.lang]}`, r.w);
  const y = r.y + 30;
  const pg = page(v, r, y);
  const col = pg.left;
  let ly = y;
  ly += chips(v, col.x, ly, col.w, BETA_IDS.map((id) => ({ id: `bz-${id}`, label: id === 'n' ? (v.compact ? 'n' : say(v, 'Neutron', 'neutron')) : id === 'p' ? (v.compact ? 'p' : say(v, 'Proton', 'proton')) : BETA_CASES[id].from, active: id === s.id, aria: BETA_CASES[id].name[v.lang] })), 6, 30) + 8;
  line(v, `${c.from} → ${c.to} + ${leptonsOf(s.id).join(' + ').replace('ν̄_e', 'ν̄ₑ').replace('ν_e', 'νₑ')}${c.kind === 'ec' ? say(v, '  (mit Hüllenelektron)', '  (with a shell electron)') : ''}`, col.x + col.w / 2, ly + 16, col.w, { size: v.compact ? 15 : 17, weight: 700, align: 'center' });
  ly += 26;
  const ph = pg.wide ? 170 : 140;
  quarkPicture(v, { x: col.x, y: ly, w: col.w, h: ph }, s, phase);
  ly += ph + 6;
  ly += chips(v, col.x, ly, col.w, STEPS.map((st, i) => ({ id: `st-${i}`, label: say(v, ...st), active: i === s.step })), 4, 32) + 8;
  const fh = pg.wide ? Math.min(190, pg.bottom - ly) : 0;
  if (fh >= 130 && res.possible) feynman(v, { x: col.x, y: ly, w: col.w, h: fh }, s, phase);
  const right = pg.wide ? pg.right : { x: col.x, y: ly, w: col.w, h: pg.bottom - ly };
  let ry = right.y;
  const q = s.hidden ? '?' : null;
  const rows: string[][] = [
    [say(v, c.kind === 'ec' ? 'Energie fürs Neutrino' : 'max. Energie', c.kind === 'ec' ? 'energy for neutrino' : 'max. energy'), q ?? (res.possible ? energyValue(v, res.emax) : say(v, 'reicht nicht', 'not enough'))],
    [say(v, 'Halbwertszeit', 'half-life'), c.halfLife[v.lang]],
  ];
  if (c.qKeV !== null && c.kind !== 'bm') rows.splice(0, 0, [say(v, 'Q der Atome', 'Q of the atoms'), q ?? energyValue(v, c.qKeV / 1000)]);
  if (c.kind === 'bp') rows.splice(1, 0, [say(v, 'davon für e⁺ und e⁻', 'of which e⁺ and e⁻'), `2·${v.fmt.num(ME, 3)} MeV`]);
  ry += table(v, right.x, ry, right.w, [say(v, 'Energie', 'energy'), say(v, 'Wert', 'value')], rows, { widths: [1.4, 1], rowH: v.compact ? 20 : 23 }) + 8;
  if (ry + 14 < right.y + right.h && pg.wide) {
    line(v, say(v, 'Verwendung: ', 'Use: ') + c.use[v.lang], right.x, ry + 11, right.w, { size: 12, color: v.th.muted });
    ry += 20;
  }
  if (!pg.wide && res.possible && ry + 124 + 62 <= pg.limit) {
    feynman(v, { x: right.x, y: ry, w: right.w, h: 124 }, s, phase);
    ry += 130;
  }
  tail(v, pg, ry, betaMessage(v, s), betaShots(v, s.id));
}
