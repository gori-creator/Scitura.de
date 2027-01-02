/**
 * Teilchenmodell und Aggregatzustände: Stoffdaten (Schmelz- und Siedetemperatur bei
 * Normaldruck), Zustand bei einer Temperatur, die sechs Übergänge, Aufgaben.
 *
 * Quellen: CRC Handbook of Chemistry and Physics (gerundet auf ganze Grad, wie in
 * Schulbüchern). Elemente stimmen mit `sim-core/chem` (Elementeigenschaften) überein.
 * Kohlenstoffdioxid sublimiert bei Normaldruck (−78,5 °C; IQB-Formelsammlung gerundet −79 °C,
 * diesen Wert verwenden wir); Iod schmilzt bei Normaldruck
 * (114 °C), verdampft aber schon darunter merklich.
 */
import { joinThousands } from '../../../sim-core';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/** Reproduzierbare Zufallszahlen (Mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ABS_ZERO = -273;
export const T_MIN = -273;
export const T_MAX = 3000;
/** Raumtemperatur in °C */
export const ROOM = 20;

export type State = 'solid' | 'liquid' | 'gas';
export const STATES: State[] = ['solid', 'liquid', 'gas'];

export interface Substance {
  id: string;
  name: Loc;
  formula: string;
  /** Schmelztemperatur in °C (bei Sublimation: Sublimationstemperatur) */
  mp: number;
  /** Siedetemperatur in °C (bei Sublimation gleich mp) */
  bp: number;
  sublimes: boolean;
  /** Ordnungszahl, falls Element (für den Abgleich mit dem Chemie-Kern) */
  z?: number;
  /** Teilchenfarbe (Stofffarbe, kein Thema) */
  color: string;
  note?: Loc;
}

const s = (id: string, name: Loc, formula: string, mp: number, bp: number, color: string, extra: Partial<Substance> = {}): Substance => ({
  id,
  name,
  formula,
  mp,
  bp,
  sublimes: false,
  color,
  ...extra,
});

export const SUBSTANCES: Substance[] = [
  s('wasser', L('Wasser', 'Water'), 'H₂O', 0, 100, '#4a90d9', { note: L('Eis, Wasser und Wasserdampf sind derselbe Stoff.', 'Ice, water and steam are the same substance.') }),
  s('ethanol', L('Ethanol (Alkohol)', 'Ethanol (alcohol)'), 'C₂H₅OH', -114, 78, '#9b7bd4'),
  s('sauerstoff', L('Sauerstoff', 'Oxygen'), 'O₂', -219, -183, '#e05a4f', { z: 8 }),
  s('stickstoff', L('Stickstoff', 'Nitrogen'), 'N₂', -210, -196, '#5b6fd6', { z: 7, note: L('Flüssiger Stickstoff (−196 °C) dient zum Kühlen.', 'Liquid nitrogen (−196 °C) is used for cooling.') }),
  s('co2', L('Kohlenstoffdioxid', 'Carbon dioxide'), 'CO₂', -79, -79, '#7a8794', {
    sublimes: true,
    note: L('Festes CO₂ heißt Trockeneis. Es schmilzt nicht, sondern sublimiert bei −79 °C.', 'Solid CO₂ is called dry ice. It does not melt but sublimes at −79 °C.'),
  }),
  s('butan', L('Butan (Feuerzeuggas)', 'Butane (lighter gas)'), 'C₄H₁₀', -138, -1, '#d9a441', { note: L('Im Feuerzeug ist Butan unter Druck flüssig.', 'In a lighter, butane is liquid under pressure.') }),
  s('brom', L('Brom', 'Bromine'), 'Br₂', -7, 59, '#a5402f', { z: 35 }),
  s('quecksilber', L('Quecksilber', 'Mercury'), 'Hg', -39, 357, '#aab3bd', { z: 80, note: L('Das einzige Metall, das bei Raumtemperatur flüssig ist.', 'The only metal that is liquid at room temperature.') }),
  s('iod', L('Iod', 'Iodine'), 'I₂', 114, 184, '#6a3d8f', { z: 53, note: L('Iod verdampft schon unterhalb von 114 °C merklich (violetter Dampf).', 'Iodine evaporates noticeably even below 114 °C (violet vapour).') }),
  s('schwefel', L('Schwefel', 'Sulfur'), 'S', 115, 445, '#e6c32e', { z: 16 }),
  s('kochsalz', L('Kochsalz', 'Table salt'), 'NaCl', 801, 1465, '#7fb6c9', { note: L('Salze haben hohe Schmelztemperaturen.', 'Salts have high melting points.') }),
  s('gold', L('Gold', 'Gold'), 'Au', 1064, 2970, '#d4af37', { z: 79 }),
  s('eisen', L('Eisen', 'Iron'), 'Fe', 1538, 2862, '#8d8f94', { z: 26 }),
];

export function substanceById(id: string): Substance {
  return SUBSTANCES.find((x) => x.id === id) ?? SUBSTANCES[0]!;
}

/** Zustand bei t (°C) und Normaldruck. An der Grenze gilt der wärmere Zustand. */
export function stateAt(sub: Substance, t: number): State {
  if (sub.sublimes) return t >= sub.mp ? 'gas' : 'solid';
  if (t >= sub.bp) return 'gas';
  if (t >= sub.mp) return 'liquid';
  return 'solid';
}

/** Liegt t genau auf einer Übergangstemperatur (± 0,5 °C)? */
export function atTransition(sub: Substance, t: number): 'mp' | 'bp' | null {
  if (Math.abs(t - sub.mp) < 0.5) return 'mp';
  if (!sub.sublimes && Math.abs(t - sub.bp) < 0.5) return 'bp';
  return null;
}

export const STATE_NAME: Record<State, Loc> = {
  solid: L('fest', 'solid'),
  liquid: L('flüssig', 'liquid'),
  gas: L('gasförmig', 'gaseous'),
};

// ---------------------------------------------------------------------------
// Übergänge
// ---------------------------------------------------------------------------

export type Transition = 'schmelzen' | 'erstarren' | 'verdampfen' | 'kondensieren' | 'sublimieren' | 'resublimieren';
export const TRANSITIONS: Transition[] = ['schmelzen', 'erstarren', 'verdampfen', 'kondensieren', 'sublimieren', 'resublimieren'];

export interface TransitionInfo {
  id: Transition;
  from: State;
  to: State;
  name: Loc;
  /** true: Energie wird zugeführt */
  absorbs: boolean;
  example: Loc;
}

export const TRANSITION_INFO: Record<Transition, TransitionInfo> = {
  schmelzen: {
    id: 'schmelzen',
    from: 'solid',
    to: 'liquid',
    name: L('Schmelzen', 'Melting'),
    absorbs: true,
    example: L('Eis schmilzt in der Sonne; Schokolade schmilzt in der Hand.', 'Ice melts in the sun; chocolate melts in your hand.'),
  },
  erstarren: {
    id: 'erstarren',
    from: 'liquid',
    to: 'solid',
    name: L('Erstarren', 'Freezing'),
    absorbs: false,
    example: L('Wasser gefriert im Gefrierfach; flüssiges Wachs wird an der Kerze fest.', 'Water freezes in the freezer; liquid wax becomes solid on the candle.'),
  },
  verdampfen: {
    id: 'verdampfen',
    from: 'liquid',
    to: 'gas',
    name: L('Verdampfen', 'Evaporating'),
    absorbs: true,
    example: L('Wasser siedet im Topf; eine Pfütze verdunstet (Verdunsten: unterhalb der Siedetemperatur).', 'Water boils in the pot; a puddle evaporates (below the boiling point).'),
  },
  kondensieren: {
    id: 'kondensieren',
    from: 'gas',
    to: 'liquid',
    name: L('Kondensieren', 'Condensing'),
    absorbs: false,
    example: L('Die Brille beschlägt; am kalten Glas bilden sich Tropfen.', 'Glasses steam up; drops form on a cold glass.'),
  },
  sublimieren: {
    id: 'sublimieren',
    from: 'solid',
    to: 'gas',
    name: L('Sublimieren', 'Subliming'),
    absorbs: true,
    example: L('Trockeneis wird direkt zu Gas; Schnee verschwindet bei Frost und Sonne, ohne zu tauen.', 'Dry ice turns straight into gas; snow disappears in frost and sunshine without melting.'),
  },
  resublimieren: {
    id: 'resublimieren',
    from: 'gas',
    to: 'solid',
    name: L('Resublimieren', 'Depositing'),
    absorbs: false,
    example: L('Raureif und Eisblumen: Wasserdampf wird direkt zu Eis.', 'Hoarfrost and frost flowers: water vapour turns straight into ice.'),
  },
};

export function transitionBetween(from: State, to: State): Transition | null {
  return TRANSITIONS.find((t) => TRANSITION_INFO[t].from === from && TRANSITION_INFO[t].to === to) ?? null;
}

/** Übergänge beim Erwärmen oder Abkühlen von t1 nach t2 (in dieser Reihenfolge). */
export function transitionsOnPath(sub: Substance, t1: number, t2: number): Transition[] {
  const out: Transition[] = [];
  const temps = sub.sublimes ? [sub.mp] : [sub.mp, sub.bp];
  const lo = Math.min(t1, t2);
  const hi = Math.max(t1, t2);
  const crossed = temps.filter((x) => x > lo && x <= hi);
  const seq = t2 >= t1 ? crossed : [...crossed].reverse();
  let cur = stateAt(sub, t1);
  for (const x of seq) {
    const next = stateAt(sub, t2 >= t1 ? x : x - 1);
    if (next !== cur) {
      const tr = transitionBetween(cur, next);
      if (tr) out.push(tr);
      cur = next;
    }
  }
  return out;
}

/** Teilchenbild je Zustand: Anordnung, Bewegung, Abstand. */
export const PARTICLE_TEXT: Record<State, Loc> = {
  solid: L(
    'Die Teilchen sitzen dicht und regelmäßig auf festen Plätzen. Sie schwingen nur hin und her. Feststoffe haben eine feste Form und ein festes Volumen.',
    'The particles sit close together in a regular pattern on fixed places. They only vibrate. Solids have a fixed shape and a fixed volume.',
  ),
  liquid: L(
    'Die Teilchen sind dicht beieinander, aber nicht geordnet. Sie können aneinander vorbeigleiten. Flüssigkeiten haben ein festes Volumen, aber keine feste Form.',
    'The particles are close together but not ordered. They can slide past each other. Liquids have a fixed volume but no fixed shape.',
  ),
  gas: L(
    'Die Teilchen sind weit voneinander entfernt und fliegen schnell und ungeordnet durch den ganzen Raum. Gase füllen jedes Gefäß aus.',
    'The particles are far apart and fly quickly and randomly through the whole space. Gases fill any container.',
  ),
};

// ---------------------------------------------------------------------------
// Zahlformat
// ---------------------------------------------------------------------------

export function fmtT(lang: 'de' | 'en', t: number): string {
  const r = Math.round(t);
  return `${r < 0 ? '−' : ''}${Math.abs(r)} °C`;
}

// ---------------------------------------------------------------------------
// Aufgaben
// ---------------------------------------------------------------------------

export type TaskKind = 'state' | 'name' | 'energy' | 'model' | 'readMp' | 'everyday' | 'count' | 'range' | 'path' | 'kelvin' | 'identify' | 'dryIce';
export const TASK_KINDS: TaskKind[] = ['state', 'name', 'energy', 'model', 'readMp', 'everyday', 'count', 'range', 'path', 'kelvin', 'identify', 'dryIce'];

export interface StateTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  /** absolute Toleranz */
  tol: number;
  solution: Loc;
  choices?: Loc[];
  /** Stoff, der im Bild gezeigt wird */
  substance: string;
}

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  const order = all.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return { choices: order.map((i) => all[i]!), answer: order.indexOf(0) + 1 };
}

const de = (t: number) => fmtT('de', t);
const en = (t: number) => fmtT('en', t);
const short = (x: Substance): Loc => L(x.name.de.replace(/ \(.*\)$/, ''), x.name.en.replace(/ \(.*\)$/, ''));
const NORMAL = SUBSTANCES.filter((x) => !x.sublimes);

function transList(trs: Transition[]): Loc {
  if (trs.length === 0) return L('keiner', 'none');
  return L(trs.map((t) => TRANSITION_INFO[t].name.de).join(' und dann '), trs.map((t) => TRANSITION_INFO[t].name.en.toLowerCase()).join(' and then '));
}

export function makeTask(n: number): StateTask {
  const kind = TASK_KINDS[(n - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 13);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  switch (kind) {
    case 'state': {
      const sub = pick(NORMAL);
      const st = pick(STATES);
      // Temperatur mitten im Bereich des gewählten Zustands (gerundet auf 10 °C)
      const lo = st === 'solid' ? Math.max(ABS_ZERO + 20, sub.mp - 150) : st === 'liquid' ? sub.mp : sub.bp;
      const hi = st === 'solid' ? sub.mp : st === 'liquid' ? sub.bp : sub.bp + 200;
      let t = Math.round((lo + (hi - lo) * (0.3 + 0.4 * r())) / 10) * 10;
      if (stateAt(sub, t) !== st || atTransition(sub, t)) t = Math.round((lo + hi) / 2);
      const real = stateAt(sub, t);
      const idx = STATES.indexOf(real);
      return {
        kind,
        level: 1,
        text: L(
          `${short(sub).de} schmilzt bei ${de(sub.mp)} und siedet bei ${de(sub.bp)}. Welchen Aggregatzustand hat ${short(sub).de} bei ${de(t)}?`,
          `${short(sub).en} melts at ${en(sub.mp)} and boils at ${en(sub.bp)}. What is the state of ${short(sub).en.toLowerCase()} at ${en(t)}?`,
        ),
        answer: idx + 1,
        unit: '',
        tol: 0,
        choices: STATES.map((x) => STATE_NAME[x]),
        solution: L(
          `(${idx + 1}) ${STATE_NAME[real].de}: ${de(t)} liegt ${real === 'solid' ? 'unter der Schmelztemperatur' : real === 'liquid' ? 'zwischen Schmelz- und Siedetemperatur' : 'über der Siedetemperatur'}.`,
          `(${idx + 1}) ${STATE_NAME[real].en}: ${en(t)} is ${real === 'solid' ? 'below the melting point' : real === 'liquid' ? 'between the melting and boiling points' : 'above the boiling point'}.`,
        ),
        substance: sub.id,
      };
    }
    case 'name': {
      const tr = pick(TRANSITIONS);
      const info = TRANSITION_INFO[tr];
      const wrong = TRANSITIONS.filter((x) => x !== tr && (TRANSITION_INFO[x].from === info.from || TRANSITION_INFO[x].to === info.to || TRANSITION_INFO[x].from === info.to))
        .slice(0, 3)
        .map((x) => TRANSITION_INFO[x].name);
      const { choices, answer } = shuffled(r, info.name, wrong);
      return {
        kind,
        level: 1,
        text: L(
          `Ein Stoff geht vom ${info.from === 'gas' ? 'gasförmigen' : info.from === 'liquid' ? 'flüssigen' : 'festen'} in den ${info.to === 'gas' ? 'gasförmigen' : info.to === 'liquid' ? 'flüssigen' : 'festen'} Zustand über. Wie heißt dieser Vorgang?`,
          `A substance changes from the ${STATE_NAME[info.from].en} to the ${STATE_NAME[info.to].en} state. What is this process called?`,
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(`(${answer}) ${info.name.de}. Beispiel: ${info.example.de}`, `(${answer}) ${info.name.en}. Example: ${info.example.en}`),
        substance: 'wasser',
      };
    }
    case 'energy': {
      const tr = pick(TRANSITIONS);
      const info = TRANSITION_INFO[tr];
      const choices = [L('Energie wird zugeführt.', 'Energy is supplied.'), L('Energie wird abgegeben.', 'Energy is released.')];
      const answer = info.absorbs ? 1 : 2;
      return {
        kind,
        level: 1,
        text: L(`Wird beim ${info.name.de} Energie zugeführt oder abgegeben?`, `Is energy supplied or released when ${info.name.en.toLowerCase()}?`),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: info.absorbs
          ? L(
              `(1) zugeführt: Beim ${info.name.de} müssen sich die Teilchen voneinander lösen. Dafür braucht man Energie.`,
              `(1) supplied: when ${info.name.en.toLowerCase()}, the particles have to break away from each other. That needs energy.`,
            )
          : L(
              `(2) abgegeben: Beim ${info.name.de} rücken die Teilchen zusammen und halten sich gegenseitig fest. Dabei wird Energie an die Umgebung abgegeben.`,
              `(2) released: when ${info.name.en.toLowerCase()}, the particles move closer together and hold on to each other. Energy is released to the surroundings.`,
            ),
        substance: 'wasser',
      };
    }
    case 'model': {
      const st = pick(STATES);
      const desc: Record<State, Loc> = {
        solid: L('dicht, regelmäßig angeordnet, schwingen auf festen Plätzen', 'close together, regularly arranged, vibrating on fixed places'),
        liquid: L('dicht, ungeordnet, gleiten aneinander vorbei', 'close together, disordered, sliding past each other'),
        gas: L('weit voneinander entfernt, fliegen schnell und frei umher', 'far apart, flying around quickly and freely'),
      };
      const choices = STATES.map((x) => desc[x]);
      const answer = STATES.indexOf(st) + 1;
      return {
        kind,
        level: 1,
        text: L(`Welche Beschreibung passt zu den Teilchen eines Stoffes, der ${STATE_NAME[st].de} ist?`, `Which description fits the particles of a substance that is ${STATE_NAME[st].en}?`),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(`(${answer}) ${PARTICLE_TEXT[st].de}`, `(${answer}) ${PARTICLE_TEXT[st].en}`),
        substance: 'wasser',
      };
    }
    case 'readMp': {
      const sub = pick(NORMAL);
      const askMp = r() < 0.5;
      const val = askMp ? sub.mp : sub.bp;
      return {
        kind,
        level: 1,
        text: L(
          `Erwärme ${short(sub).de} in der Ansicht „Stoff erwärmen“. Bei welcher Temperatur ${askMp ? 'schmilzt' : 'siedet'} ${short(sub).de}? (in °C)`,
          `Heat ${short(sub).en.toLowerCase()} in the “Heat a substance” view. At what temperature does ${short(sub).en.toLowerCase()} ${askMp ? 'melt' : 'boil'}? (in °C)`,
        ),
        answer: val,
        unit: '°C',
        tol: 1,
        solution: L(
          `${askMp ? 'Schmelztemperatur' : 'Siedetemperatur'} von ${short(sub).de}: ${de(val)}.`,
          `${askMp ? 'Melting point' : 'Boiling point'} of ${short(sub).en.toLowerCase()}: ${en(val)}.`,
        ),
        substance: sub.id,
      };
    }
    case 'everyday': {
      const tr = pick(TRANSITIONS);
      const info = TRANSITION_INFO[tr];
      const others = TRANSITIONS.filter((x) => x !== tr);
      const wrong: Loc[] = [];
      while (wrong.length < 3) {
        const o = pick(others);
        if (!wrong.some((w) => w.de === TRANSITION_INFO[o].name.de)) wrong.push(TRANSITION_INFO[o].name);
      }
      const { choices, answer } = shuffled(r, info.name, wrong);
      return {
        kind,
        level: 1,
        text: L(`Welcher Vorgang ist das? ${info.example.de.replace(/ \(.*\)/, '')}`, `Which process is this? ${info.example.en.replace(/ \(.*\)/, '')}`),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}) ${info.name.de}: ${STATE_NAME[info.from].de} → ${STATE_NAME[info.to].de}.`,
          `(${answer}) ${info.name.en}: ${STATE_NAME[info.from].en} → ${STATE_NAME[info.to].en}.`,
        ),
        substance: 'wasser',
      };
    }
    case 'count': {
      const pool = [...SUBSTANCES];
      const list: Substance[] = [];
      while (list.length < 5) {
        const x = pool.splice(Math.floor(r() * pool.length), 1)[0]!;
        list.push(x);
      }
      const gases = list.filter((x) => stateAt(x, ROOM) === 'gas');
      return {
        kind,
        level: 2,
        text: L(
          `Wie viele dieser Stoffe sind bei 20 °C gasförmig? ${list.map((x) => `${short(x).de} (${x.sublimes ? `sublimiert bei ${de(x.mp)}` : `Smp. ${de(x.mp)}, Sdp. ${de(x.bp)}`})`).join('; ')}`,
          `How many of these substances are gaseous at 20 °C? ${list.map((x) => `${short(x).en} (${x.sublimes ? `sublimes at ${en(x.mp)}` : `m.p. ${en(x.mp)}, b.p. ${en(x.bp)}`})`).join('; ')}`,
        ),
        answer: gases.length,
        unit: '',
        tol: 0,
        solution: L(
          `${gases.length}: Gasförmig ist ein Stoff, wenn seine Siedetemperatur unter 20 °C liegt${gases.length ? ` – hier ${gases.map((x) => short(x).de).join(', ')}` : ''}.`,
          `${gases.length}: a substance is gaseous if its boiling point is below 20 °C${gases.length ? ` – here ${gases.map((x) => short(x).en.toLowerCase()).join(', ')}` : ''}.`,
        ),
        substance: list[0]!.id,
      };
    }
    case 'range': {
      const sub = pick(NORMAL);
      const span = sub.bp - sub.mp;
      return {
        kind,
        level: 2,
        text: L(
          `${short(sub).de} schmilzt bei ${de(sub.mp)} und siedet bei ${de(sub.bp)}. Über wie viele Grad Celsius ist ${short(sub).de} flüssig?`,
          `${short(sub).en} melts at ${en(sub.mp)} and boils at ${en(sub.bp)}. Over how many degrees Celsius is ${short(sub).en.toLowerCase()} liquid?`,
        ),
        answer: span,
        unit: '°C',
        tol: 1,
        solution: L(
          `${de(sub.bp)} − (${de(sub.mp)}) = ${span} °C. Achte bei negativen Temperaturen auf das Vorzeichen.`,
          `${en(sub.bp)} − (${en(sub.mp)}) = ${span} °C. Watch the sign for negative temperatures.`,
        ),
        substance: sub.id,
      };
    }
    case 'path': {
      const sub = pick(NORMAL);
      const t1 = sub.bp + 40;
      const st = pick(['liquid', 'solid'] as const);
      const t2 = st === 'liquid' ? Math.round((sub.mp + sub.bp) / 2) : sub.mp - 40;
      const right = transList(transitionsOnPath(sub, t1, t2));
      const cand = [
        transList(['kondensieren']),
        transList(['kondensieren', 'erstarren']),
        transList(['resublimieren']),
        transList(['erstarren']),
        transList(['verdampfen', 'schmelzen']),
      ].filter((x) => x.de !== right.de);
      const { choices, answer } = shuffled(r, right, cand.slice(0, 3));
      return {
        kind,
        level: 2,
        text: L(
          `${short(sub).de} (Smp. ${de(sub.mp)}, Sdp. ${de(sub.bp)}) wird von ${de(t1)} auf ${de(t2)} abgekühlt. Welche Vorgänge laufen ab?`,
          `${short(sub).en} (m.p. ${en(sub.mp)}, b.p. ${en(sub.bp)}) is cooled from ${en(t1)} to ${en(t2)}. Which processes take place?`,
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}) ${right.de}: Bei ${de(sub.bp)} wird aus dem Gas eine Flüssigkeit${st === 'solid' ? `, bei ${de(sub.mp)} wird die Flüssigkeit fest` : ''}.`,
          `(${answer}) ${right.en}: at ${en(sub.bp)} the gas becomes a liquid${st === 'solid' ? `, at ${en(sub.mp)} the liquid becomes solid` : ''}.`,
        ),
        substance: sub.id,
      };
    }
    case 'kelvin': {
      const sub = pick(NORMAL);
      const askMp = r() < 0.5;
      const t = askMp ? sub.mp : sub.bp;
      return {
        kind,
        level: 2,
        text: L(
          `${short(sub).de} ${askMp ? 'schmilzt' : 'siedet'} bei ${de(t)}. Gib diese Temperatur in Kelvin an. (0 K = −273 °C)`,
          `${short(sub).en} ${askMp ? 'melts' : 'boils'} at ${en(t)}. Give this temperature in kelvin. (0 K = −273 °C)`,
        ),
        answer: t + 273,
        unit: 'K',
        tol: 1,
        solution: L(`T = ${t < 0 ? '−' : ''}${Math.abs(t)} + 273 = ${t + 273} K.`, `T = ${t < 0 ? '−' : ''}${Math.abs(t)} + 273 = ${t + 273} K.`),
        substance: sub.id,
      };
    }
    case 'identify': {
      const sub = pick(NORMAL);
      const others = NORMAL.filter((x) => x.id !== sub.id);
      const wrong: Loc[] = [];
      while (wrong.length < 3) {
        const o = pick(others);
        if (!wrong.some((w) => w.de === short(o).de)) wrong.push(short(o));
      }
      const { choices, answer } = shuffled(r, short(sub), wrong);
      return {
        kind,
        level: 2,
        text: L(
          `Ein Reinstoff schmilzt bei ${de(sub.mp)} und siedet bei ${de(sub.bp)}. Um welchen Stoff handelt es sich?`,
          `A pure substance melts at ${en(sub.mp)} and boils at ${en(sub.bp)}. Which substance is it?`,
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}) ${short(sub).de}. Schmelz- und Siedetemperatur sind Kennzeichen eines Reinstoffs – man kann Stoffe daran erkennen.`,
          `(${answer}) ${short(sub).en}. Melting and boiling points are characteristic of a pure substance – you can identify substances by them.`,
        ),
        substance: sub.id,
      };
    }
    case 'dryIce': {
      const right = L('Es sublimiert: Aus dem Feststoff wird direkt ein Gas.', 'It sublimes: the solid turns straight into a gas.');
      const wrong = [
        L('Es schmilzt zu einer Flüssigkeit.', 'It melts into a liquid.'),
        L('Es bleibt fest.', 'It stays solid.'),
        L('Es kondensiert.', 'It condenses.'),
      ];
      const { choices, answer } = shuffled(r, right, wrong);
      return {
        kind,
        level: 2,
        text: L(
          'Trockeneis (festes Kohlenstoffdioxid, −79 °C) liegt auf dem Tisch. Was passiert bei Normaldruck?',
          'Dry ice (solid carbon dioxide, −79 °C) lies on the table. What happens at normal pressure?',
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}) Kohlenstoffdioxid kann bei Normaldruck nicht flüssig sein. Ab −79 °C wird es direkt gasförmig. Darum heißt es „Trocken“eis.`,
          `(${answer}) Carbon dioxide cannot be liquid at normal pressure. Above −79 °C it turns straight into gas. That is why it is called “dry” ice.`,
        ),
        substance: 'co2',
      };
    }
  }
  throw new Error('unknown task');
}

export function parseAnswer(input: string): number | null {
  let s = input.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/°C|K$/i, '');
  if (!s) return null;
  s = s.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: StateTask, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const x = parseAnswer(input);
  if (x === null) return null;
  return Math.abs(x - task.answer) <= task.tol + 1e-9;
}

