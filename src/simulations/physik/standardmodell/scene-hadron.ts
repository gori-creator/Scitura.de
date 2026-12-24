/** Ansicht „Quarks zu Hadronen“: drei Plätze, Ladung, Baryonenzahl, Farbladung und Massenanteil. */
import { subText, withAlpha, type Rect } from '../../../sim-core';
import { box, chips, line, mainColor, say, table, title, type Message, type Tv, type View } from './common';
import { ball, curly, type Pt } from './draw';
import { page, tail, type Shot } from './layout';
import { charge3Text, combine, isAnti, quarkQ3, quarkShare, quarkSymbol, type Hadron, type QuarkId } from './model';
import { lifeText } from './scene-table';

export interface HadronState {
  /** Plätze: Quark-Kürzel oder „0“ für leer. */
  slots: readonly string[];
  colour: boolean;
  hidden: boolean;
}

export const quarksOf = (s: Pick<HadronState, 'slots'>): QuarkId[] => s.slots.filter((q) => q !== '0') as QuarkId[];

/** Reihenfolge beim Durchschalten eines Platzes durch Antippen. */
export const CYCLE = ['0', 'u', 'd', 's', 'c', 'b', 't', 'ub', 'db', 'sb', 'cb', 'bb', 'tb'] as const;

export const QUICK: readonly [string, string, readonly [string, string, string]][] = [
  ['p', 'p (uud)', ['u', 'u', 'd']],
  ['n', 'n (udd)', ['u', 'd', 'd']],
  ['pi', 'π⁺ (u d̄)', ['u', 'db', '0']],
  ['k', 'K⁰ (d s̄)', ['d', 'sb', '0']],
  ['om', 'Ω⁻ (sss)', ['s', 's', 's']],
  ['jp', 'J/ψ (c c̄)', ['c', 'cb', '0']],
];

const COLOURS: readonly [string, string][] = [['rot', 'red'], ['grün', 'green'], ['blau', 'blue']];

/** Farbladung je Platz; bei Baryonen tauschen die Quarks durch Gluonen die Farben (Phase). */
export function colourLabels(v: Pick<Tv, 'lang'>, s: HadronState, h: Hadron, phase: number): (string | null)[] {
  const used = s.slots.map((q) => q !== '0');
  const anti = h.kind === 'antibaryon';
  const turn = Math.floor(phase * 3) % 3;
  let k = 0;
  return s.slots.map((q, i) => {
    if (!used[i]) return null;
    const idx = k++;
    const word = (c: number): string => COLOURS[c]![v.lang === 'de' ? 0 : 1];
    if (h.kind === 'meson') return isAnti(q as QuarkId) ? say(v, `anti${word(turn)}`, `anti-${word(turn)}`) : word(turn);
    if (h.kind === 'baryon' || anti) return anti ? say(v, `anti${word((idx + turn) % 3)}`, `anti-${word((idx + turn) % 3)}`) : word((idx + turn) % 3);
    return isAnti(q as QuarkId) ? say(v, `anti${word(i)}`, `anti-${word(i)}`) : word(i);
  });
}

export function hadronName(v: Pick<Tv, 'lang'>, h: Hadron): string {
  if (h.kind === 'none') return say(v, 'wähle Quarks', 'choose quarks');
  if (h.kind === 'single') return say(v, 'kein freies Quark', 'no free quark');
  if (h.kind === 'invalid') return say(v, 'nicht farbneutral', 'not colour neutral');
  if (h.kind === 'top') return say(v, 'Top zerfällt zu früh', 'top decays too soon');
  const kind = h.kind === 'meson' ? say(v, 'Meson', 'meson') : h.kind === 'baryon' ? say(v, 'Baryon', 'baryon') : say(v, 'Antibaryon', 'antibaryon');
  return h.sym ? `${h.sym} (${kind})` : say(v, `${kind}, hier nicht aufgeführt`, `${kind}, not listed here`);
}

export function hadronMessage(v: Tv, s: HadronState): Message {
  const h = combine(quarksOf(s));
  if (h.kind === 'none') return { tone: 'info', text: say(v, 'Setze drei Quarks (Baryon) oder ein Quark und ein Antiquark (Meson) zusammen.', 'Combine three quarks (baryon) or one quark and one antiquark (meson).') };
  if (h.kind === 'single') return { tone: 'no', text: say(v, 'Einzelne Quarks kommen nicht frei vor (Einschluss). Ein Hadron muss nach außen farbneutral sein.', 'Single quarks never appear on their own (confinement). A hadron must be colour neutral.') };
  if (h.kind === 'invalid') return { tone: 'no', text: say(v, 'Diese Kombination wäre nicht farbneutral und hat keine ganzzahlige Ladung.', 'This combination would not be colour neutral and has no whole-number charge.') };
  if (h.kind === 'top') return { tone: 'no', text: say(v, 'Das Top-Quark zerfällt nach etwa 5·10⁻²⁵ s, also bevor es ein Hadron bilden kann.', 'The top quark decays after about 5·10⁻²⁵ s, before it can form a hadron.') };
  if (s.hidden) return { tone: 'info', text: say(v, 'Bestimme Ladung und Baryonenzahl selbst.', 'Work out charge and baryon number yourself.') };
  const note = h.note ? h.note[v.lang] : '';
  return { tone: h.sym ? 'ok' : 'info', text: note || say(v, 'Farbneutral und mit ganzzahliger Ladung: eine erlaubte Kombination.', 'Colour neutral with whole-number charge: an allowed combination.') };
}

export const hadronShots = (v: Pick<View, 'lang'>): Shot[] => [
  { key: 'wasser', caption: say(v, 'Protonen und Neutronen überall', 'protons and neutrons everywhere') },
  { key: 'tunnel', caption: say(v, 'neue Hadronen: Beschleuniger', 'new hadrons: accelerators') },
  { key: 'blasenkammer', caption: say(v, 'Blasenkammer: Spuren', 'bubble chamber tracks') },
  { key: 'goldfolie', caption: say(v, 'Streuversuch findet den Kern', 'scattering finds the nucleus') },
  { key: 'atmosphaere', caption: say(v, 'Pionen aus der Höhenstrahlung', 'pions from cosmic rays') },
];

function drawSlots(v: View, r: Rect, s: HadronState, h: Hadron, phase: number): number {
  const R = Math.min(34, r.w / 9);
  const cy = r.y + R + 16;
  const xs = [0, 1, 2].map((i) => r.x + r.w / 2 + (i - 1) * Math.min(r.w / 3.2, R * 3.4));
  const filled = s.slots.map((q, i) => (q === '0' ? -1 : i)).filter((i) => i >= 0);
  const centres: Pt[] = xs.map((x, i) => [x, cy + (i === 1 ? R * 1.1 : 0)]);
  const col = v.th.series[4]!;
  if (h.kind === 'baryon' || h.kind === 'antibaryon' || h.kind === 'meson') {
    for (let a = 0; a < filled.length; a++)
      for (let b = a + 1; b < filled.length; b++) {
        const p = centres[filled[a]!]!;
        const q = centres[filled[b]!]!;
        const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const ux = (q[0] - p[0]) / len;
        const uy = (q[1] - p[1]) / len;
        curly(v, [p[0] + ux * R, p[1] + uy * R], [q[0] - ux * R, q[1] - uy * R], withAlpha(col, 0.9), phase * 2, 5);
      }
  }
  const labels = colourLabels(v, s, h, phase);
  const turn = Math.floor(phase * 3) % 3;
  let k = 0;
  s.slots.forEach((q, i) => {
    const [x, y] = centres[i]!;
    const hitR: Rect = { x: x - R - 4, y: y - R - 4, w: 2 * R + 8, h: 2 * R + 8 };
    if (q === '0') {
      ball(v, x, y, R, v.th.muted, '+', { dashed: true });
      v.hit(`slot-${i}`, hitR, say(v, `Platz ${i + 1}: leer, antippen zum Ändern`, `slot ${i + 1}: empty, tap to change`));
      return;
    }
    const idx = k++;
    const anti = isAnti(q as QuarkId);
    const hue = h.kind === 'meson' ? turn : h.kind === 'baryon' || h.kind === 'antibaryon' ? (idx + turn) % 3 : i;
    const ring = s.colour ? [v.th.series[1]!, v.th.series[2]!, v.th.series[0]!][hue]! : v.th.series[0]!;
    ball(v, x, y, R, ring, quarkSymbol(q as QuarkId), { anti, size: R * 0.85 });
    v.hit(`slot-${i}`, hitR, say(v, `Platz ${i + 1}: ${quarkSymbol(q as QuarkId)}, antippen zum Ändern`, `slot ${i + 1}: ${quarkSymbol(q as QuarkId)}, tap to change`));
    line(v, `${charge3Text(quarkQ3(q as QuarkId))} e`, x, y + R + 15, 2 * R + 14, { size: 12, color: v.th.muted, align: 'center' });
    if (s.colour) line(v, labels[i] ?? '', x, y + R + 30, 2 * R + 24, { size: 12, color: ring, weight: 700, align: 'center' });
  });
  return Math.round(R * 1.1 + 2 * R + 16 + (s.colour ? 38 : 22));
}

/** Balken: Ruhemassen der Quarks gegen den Rest aus Bindungsenergie. */
function massShare(v: View, r: Rect, h: Hadron): number {
  const share = quarkShare(h);
  if (share === null || h.mass === null) return 0;
  line(v, say(v, 'Woher kommt die Masse?', 'Where does the mass come from?'), r.x, r.y + 12, r.w, { size: 13, weight: 700 });
  const bar: Rect = { x: r.x, y: r.y + 20, w: r.w, h: 22 };
  box(v, bar, { fill: withAlpha(v.th.series[4]!, v.th.dark ? 0.3 : 0.2), stroke: v.th.series[4]! });
  const g = v.g;
  g.save();
  g.fillStyle = v.th.series[0]!;
  g.fillRect(bar.x + 1, bar.y + 1, Math.max(3, Math.min(1, share) * (bar.w - 2)), bar.h - 2);
  g.restore();
  const pct = v.fmt.num(share * 100, share < 0.1 ? 1 : 0);
  line(v, say(v, `Quarkmassen ${v.fmt.num(h.quarkSum, 1)} MeV = ${pct} %`, `quark masses ${v.fmt.num(h.quarkSum, 1)} MeV = ${pct} %`), r.x, r.y + 58, r.w, { size: 12, color: v.th.series[0]!, weight: 700 });
  line(v, v.compact ? say(v, 'Rest: Bewegungs- und Bindungsenergie', 'rest: motion and binding energy') : say(v, `Rest: Bewegungs- und Bindungsenergie (Gesamtmasse ${v.fmt.num(h.mass, 1)} MeV/c²)`, `rest: motion and binding energy (total ${v.fmt.num(h.mass, 1)} MeV/c²)`), r.x, r.y + 74, r.w, { size: 12, color: v.th.muted });
  return 80;
}

export function drawHadron(v: View, r: Rect, s: HadronState, phase: number): void {
  const h = combine(quarksOf(s));
  title(v, say(v, 'Hadronen aus Quarks', 'Hadrons made of quarks'), r.w);
  const y = r.y + 30;
  const pg = page(v, r, y);
  const col = pg.left;
  let ly = y + 2;
  ly += chips(v, col.x, ly, col.w, [{ id: 'colour', label: s.colour ? say(v, 'Farbladung ✓', 'colour charge ✓') : say(v, 'Farbladung zeigen', 'show colour charge'), active: s.colour }], 1, 30) + 6;
  ly += drawSlots(v, { x: col.x, y: ly, w: col.w, h: 160 }, s, h, phase) + 6;
  const name = s.hidden && h.sym ? say(v, 'Welches Teilchen ist das?', 'Which particle is this?') : hadronName(v, h);
  subText(v.g, name, col.x + col.w / 2, ly + 16, { size: v.compact ? 17 : 20, family: v.th.font, weight: 700, color: h.sym ? mainColor(v) : v.th.text, align: 'center' });
  ly += 30;
  const quick = QUICK.map(([id, label]) => ({ id: `had-${id}`, label, active: false }));
  ly += chips(v, col.x, ly, col.w, quick, v.compact ? 3 : 6, 30) + 10;
  if (!s.hidden && pg.wide && ly + 84 < pg.bottom) ly += massShare(v, { x: col.x, y: ly, w: col.w, h: 80 }, h);
  const right = pg.wide ? pg.right : { x: col.x, y: ly, w: col.w, h: pg.bottom - ly };
  let ry = right.y;
  const dash = s.hidden ? '?' : null;
  if (h.kind !== 'none') {
    const rows: string[][] = [
      [say(v, 'Ladung Q (in e)', 'charge Q (in e)'), dash ?? charge3Text(h.q3)],
      [say(v, 'Baryonenzahl B', 'baryon number B'), dash ?? charge3Text(h.b3)],
    ];
    // Am Handy nur die Zahlen, die etwas aussagen (Platz für den Massenbalken).
    if (!v.compact || h.s) rows.push([say(v, 'Strangeness S', 'strangeness S'), dash ?? String(h.s).replace('-', '−')]);
    if (h.c) rows.push([say(v, 'Charm C', 'charm C'), dash ?? String(h.c).replace('-', '−')]);
    if (h.bot) rows.push([say(v, 'Bottomness', 'bottomness'), dash ?? String(h.bot).replace('-', '−')]);
    if (h.mass !== null) rows.push([say(v, 'Masse', 'mass'), dash ?? `${v.fmt.num(h.mass, 1)} MeV/c²`]);
    if (!v.compact && h.sym && h.mass !== null) rows.push([say(v, 'Lebensdauer', 'mean life'), dash ?? lifeText(v, h.life, say(v, 'stabil', 'stable'))]);
    ry += table(v, right.x, ry, right.w, [say(v, 'Zahl', 'number'), say(v, 'Wert', 'value')], rows, { widths: [1.3, 1], rowH: v.compact ? 20 : 23 }) + 8;
  }
  if (!pg.wide && !s.hidden && ry + 84 < pg.limit) ry += massShare(v, { x: right.x, y: ry, w: right.w, h: 80 }, h) + 6;
  tail(v, pg, ry, hadronMessage(v, s), hadronShots(v));
}

