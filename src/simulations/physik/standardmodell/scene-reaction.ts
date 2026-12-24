/** Ansicht „Erhaltungssätze“: Umwandlungen prüfen (Q, B, Leptonenzahlen je Familie, Energie). */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, chips, line, mainColor, say, table, title, type Message, type Tv, type View } from './common';
import { ball, midArrow, seg, type Pt } from './draw';
import { page, tail, type Shot } from './layout';
import { analyse, QUANTITY_NAMES, reaction, SPECIES, type Analysis, type Reaction, type SpeciesId } from './model';

export interface ReactionState {
  id: string;
  /** Vermutung: „“, „ja“ (erlaubt) oder „nein“ (verboten). */
  guess: string;
  /** Erst selbst urteilen, dann Tabelle aufdecken. */
  veil: boolean;
  hidden: boolean;
}

export const revealed = (s: ReactionState): boolean => !s.hidden && (!s.veil || s.guess !== '');

export const equation = (r: Reaction): string => `${r.in.map((i) => SPECIES[i].sym).join(' + ')} → ${r.out.map((i) => SPECIES[i].sym).join(' + ')}`;

const signed = (x: number): string => (x > 0 ? `+${x}` : String(x).replace('-', '−'));

/** Ob die Vermutung stimmt; `null` ohne Vermutung oder bei der Oszillation. */
export function guessRight(s: ReactionState, a: Analysis): boolean | null {
  if (!s.guess || a.verdict === 'osc') return null;
  return (s.guess === 'ja') === (a.verdict !== 'forbidden');
}

export function energyText(v: Pick<Tv, 'lang' | 'fmt'>, a: Analysis): string {
  const e = a.energy;
  if (e.kind === 'decay') {
    return e.q >= 0
      ? say(v, `Frei werdende Energie Q = ${v.fmt.num(e.q, 3)} MeV`, `Energy released Q = ${v.fmt.num(e.q, 3)} MeV`)
      : say(v, `Es fehlen ${v.fmt.num(-e.q, 3)} MeV Ruheenergie`, `${v.fmt.num(-e.q, 3)} MeV of rest energy are missing`);
  }
  return e.q >= 0
    ? say(v, `Frei werdende Energie Q = ${v.fmt.num(e.q, 3)} MeV`, `Energy released Q = ${v.fmt.num(e.q, 3)} MeV`)
    : say(v, `Schwelle: Geschoss mit mindestens ${v.fmt.num(e.threshold, e.threshold > 100 ? 0 : 2)} MeV`, `Threshold: projectile needs at least ${v.fmt.num(e.threshold, e.threshold > 100 ? 0 : 2)} MeV`);
}

export function reactionMessage(v: Tv, s: ReactionState): Message {
  const r = reaction(s.id);
  const a = analyse(r);
  if (s.hidden) return { tone: 'info', text: say(v, 'Prüfe Ladung, Baryonenzahl, Leptonenzahlen und Energie selbst.', 'Check charge, baryon number, lepton numbers and energy yourself.') };
  if (!revealed(s)) return { tone: 'info', text: say(v, 'Erlaubt oder verboten? Tippe deine Vermutung an.', 'Allowed or forbidden? Tap your guess.') };
  const right = guessRight(s, a);
  const head = right === null ? '' : right ? say(v, 'Richtig vermutet. ', 'Good guess. ') : say(v, 'Deine Vermutung stimmt nicht. ', 'Your guess was wrong. ');
  const names = a.broken.map((k) => (k === 'energy' ? say(v, 'Energie', 'energy') : QUANTITY_NAMES[k][v.lang]));
  const verdict =
    a.verdict === 'allowed'
      ? say(v, 'Erlaubt.', 'Allowed.')
      : a.verdict === 'partner'
        ? say(v, 'Erlaubt, aber nur mit einem Atomkern als Stoßpartner.', 'Allowed, but only with a nucleus as a partner.')
        : a.verdict === 'osc'
          ? say(v, 'Im Schulmodell verboten, in der Natur beobachtet.', 'Forbidden in the school model, observed in nature.')
          : say(v, `Verboten: ${names.join(', ')} ${names.length > 1 ? 'werden' : 'wird'} nicht erhalten.`, `Forbidden: ${names.join(', ')} ${names.length > 1 ? 'are' : 'is'} not conserved.`);
  return { tone: a.verdict === 'allowed' || a.verdict === 'partner' ? 'ok' : a.verdict === 'osc' ? 'info' : 'no', text: `${head}${verdict} ${r.note[v.lang]}` };
}

export const reactionShots = (v: Pick<View, 'lang'>): Shot[] => [
  { key: 'blasenkammer', caption: say(v, 'Reaktionen in der Blasenkammer', 'reactions in a bubble chamber') },
  { key: 'reaktor', caption: say(v, 'Neutrinos vom Reaktor', 'neutrinos from a reactor') },
  { key: 'pet', caption: say(v, 'PET: e⁺ und e⁻ werden zu Licht', 'PET: e⁺ and e⁻ become light') },
  { key: 'neutrinotank', caption: say(v, 'Neutrinodetektor', 'neutrino detector') },
  { key: 'zaehlrohr', caption: say(v, 'Zerfälle zählen', 'count decays') },
  { key: 'atmosphaere', caption: say(v, 'Myonen aus der Atmosphäre', 'muons from the atmosphere') },
];

/** Teilchen links und rechts eines Pfeils. */
function picture(v: View, r: Rect, rx: Reaction, phase: number): void {
  box(v, r);
  const half = r.w / 2;
  const cy = r.y + r.h / 2 - 6;
  const group = (ids: readonly SpeciesId[], cx: number, width: number): void => {
    const n = ids.length;
    const R = Math.min(21, width / (n * 2.5));
    ids.forEach((id, i) => {
      const x = cx + (i - (n - 1) / 2) * Math.min(R * 2.7, width / n);
      const y = cy + (n > 2 ? (i % 2) * 8 - 4 : 0);
      const sym = SPECIES[id].sym;
      const col = SPECIES[id].b !== 0 ? v.th.series[0]! : id === 'gam' ? v.th.series[3]! : SPECIES[id].le || SPECIES[id].lm || SPECIES[id].lt ? v.th.series[2]! : v.th.series[4]!;
      ball(v, x, y, R, col, sym, { size: Math.max(13, R * 0.8) });
      // Bei drei und mehr Teilchen stehen die Namen abwechselnd oben und unten.
      const above = n > 2 && i % 2 === 1;
      line(v, SPECIES[id].name[v.lang], x, above ? y - R - 7 : y + R + 16, n > 2 ? (width / n) * 1.7 : width / n - 4, { size: 12, color: v.th.muted, align: 'center' });
    });
  };
  const gap = 46;
  group(rx.in, r.x + (half - gap / 2) / 2 + 4, half - gap / 2 - 10);
  group(rx.out, r.x + half + gap / 2 + (half - gap / 2) / 2 - 4, half - gap / 2 - 10);
  const a: Pt = [r.x + half - gap / 2 + 4, cy];
  const b: Pt = [r.x + half + gap / 2 - 4, cy];
  seg(v, a, b, mainColor(v), 2.5);
  midArrow(v, a, b, mainColor(v), false, 1);
  v.g.save();
  v.g.fillStyle = withAlpha(mainColor(v), 0.9);
  v.g.beginPath();
  v.g.arc(a[0] + (b[0] - a[0]) * phase, cy, 4, 0, Math.PI * 2);
  v.g.fill();
  v.g.restore();
  line(v, say(v, 'Zeit →', 'time →'), r.x + half, r.y + r.h - 9, 90, { size: 12, color: v.th.muted, align: 'center' });
}

export function drawReaction(v: View, r: Rect, s: ReactionState, phase: number): void {
  const rx = reaction(s.id);
  const a = analyse(rx);
  const show = revealed(s);
  title(v, rx.title[v.lang], r.w);
  const y = r.y + 30;
  const pg = page(v, r, y);
  const col = pg.left;
  let ly = y;
  ly += chips(v, col.x, ly, col.w, [{ id: 'rk-prev', label: say(v, '‹ zurück', '‹ back') }, { id: 'veil', label: s.veil ? say(v, 'Selbst urteilen ✓', 'guess first ✓') : say(v, 'Selbst urteilen', 'guess first'), active: s.veil }, { id: 'rk-next', label: say(v, 'weiter ›', 'next ›') }], 3, 32) + 8;
  line(v, equation(rx), col.x + col.w / 2, ly + 17, col.w, { size: v.compact ? 17 : 20, weight: 700, align: 'center' });
  ly += 28;
  const ph = pg.wide ? 130 : 108;
  picture(v, { x: col.x, y: ly, w: col.w, h: ph }, rx, phase);
  ly += ph + 8;
  if (s.veil) {
    ly += chips(v, col.x, ly, col.w, [{ id: 'guess-ja', label: say(v, 'erlaubt', 'allowed'), active: s.guess === 'ja' }, { id: 'guess-nein', label: say(v, 'verboten', 'forbidden'), active: s.guess === 'nein' }], 2, 34) + 8;
  }
  const rows: string[][] = a.rows.map((q) => [QUANTITY_NAMES[q.key as Exclude<typeof q.key, 's'>][v.lang], show ? signed(q.before) : '?', show ? signed(q.after) : '?', show ? (q.ok ? '✓' : '✗') : '?']);
  if (a.strangeness.before !== 0 || a.strangeness.after !== 0) rows.push([say(v, 'Strangeness S', 'strangeness S'), show ? signed(a.strangeness.before) : '?', show ? signed(a.strangeness.after) : '?', show ? (a.strangeness.ok ? '✓' : say(v, 'schwach', 'weak')) : '?']);
  ly += table(v, col.x, ly, col.w, [say(v, 'Größe', 'quantity'), say(v, 'vorher', 'before'), say(v, 'nachher', 'after'), 'ok?'], rows, { widths: [2.2, 1, 1, 0.8], rowH: v.compact ? 20 : 23 }) + 6;
  if (show && a.verdict !== 'osc') line(v, energyText(v, a), col.x, ly + 12, col.w, { size: 12.5, weight: 700, color: a.broken.includes('energy') ? v.th.series[1]! : v.th.text });
  ly += 20;
  const right = pg.wide ? pg.right : { x: col.x, y: ly, w: col.w, h: pg.bottom - ly };
  let ry = right.y;
  if (pg.wide && show && a.verdict !== 'forbidden' && a.verdict !== 'osc') {
    const force = rx.force === 'st' ? say(v, 'starke', 'strong') : rx.force === 'em' ? say(v, 'elektromagnetische', 'electromagnetic') : say(v, 'schwache', 'weak');
    line(v, say(v, `Wirkt: ${force} Wechselwirkung`, `Acts: ${force} interaction`), right.x, ry + 14, right.w, { size: 13, weight: 700, color: mainColor(v) });
    ry += 24;
  }
  tail(v, pg, ry, reactionMessage(v, s), reactionShots(v));
}
