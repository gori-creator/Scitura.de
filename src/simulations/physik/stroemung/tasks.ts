/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { CONCEPTS_ADVANCED, CONCEPTS_BASIC, type Concept, type Txt } from './concepts';
import { BODIES, FLUIDS, bernoulliDrop, continuity, dragForce, fillTime, range, reynolds, terminalSpeed, torricelli, venturiSpeed, volumeFlow } from './model';
import { liftForce, liftOffSpeed } from './wing';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antwortmöglichkeiten; ohne sie wird eine Zahl erwartet. */
  options?: Txt[];
  /** Nummer der richtigen Antwort (ab 0) bzw. die Zahl in `unit`. */
  answer: number;
  unit?: string;
  solution: Txt;
  photo: ImageKey;
  extra: [ImageKey, ImageKey];
}

type Body = Omit<Task, 'n' | 'kind' | 'level'>;
type Rand = () => number;
type L = 'de' | 'en';

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: L) => string): Txt => ({ de: f('de'), en: f('en') });
const nf = (x: number, l: L) => formatNumber(x, l, { decimals: 4 });
/** Ergebnis mit drei gültigen Ziffern (so steht es im Lösungsweg). */
export const show = (x: number, l: L): string => {
  const d = x === 0 ? 0 : Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x))));
  return formatNumber(x, l, { decimals: d });
};

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function conceptTask(list: readonly Concept[], rand: Rand, round: number): Body {
  const c = list[round % list.length]!;
  const options = shuffle([c.right, ...c.wrong], rand);
  return { question: c.q, options, answer: options.indexOf(c.right), solution: c.why, photo: c.photo, extra: c.extra };
}

/** Kontinuität: Geschwindigkeit in der Engstelle. */
function continuityTask(rand: Rand): Body {
  const v1 = pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2], rand);
  const a1 = pick([2, 3, 4, 6, 8], rand);
  const factor = pick([2, 4, 5, 8], rand);
  const a2 = a1 / factor;
  const v2 = continuity(v1, a2 / a1);
  return {
    question: both((l) =>
      l === 'de'
        ? `Durch ein Rohr mit dem Querschnitt ${nf(a1, l)} cm² fließt Wasser mit ${nf(v1, l)} m/s. Es verengt sich auf ${nf(a2, l)} cm². Wie schnell ist das Wasser dort (in m/s)?`
        : `Water flows at ${nf(v1, l)} m/s through a pipe of cross-section ${nf(a1, l)} cm². It narrows to ${nf(a2, l)} cm². How fast is the water there (in m/s)?`,
    ),
    answer: v2,
    unit: 'm/s',
    solution: both((l) => `A₁·v₁ = A₂·v₂ → v₂ = ${nf(v1, l)} m/s · ${nf(a1, l)} / ${nf(a2, l)} = ${show(v2, l)} m/s.`),
    photo: 'schlauch',
    extra: ['rohr', 'hahn'],
  };
}

/** Volumenstrom und Füllzeit. */
function fillTask(rand: Rand): Body {
  const d = pick([1.5, 2, 2.5, 3], rand);
  const v = pick([0.5, 0.8, 1, 1.5, 2], rand);
  const litres = pick([5, 10, 20, 100], rand);
  const flow = volumeFlow(d / 100, v);
  const t = fillTime(litres, flow);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Schlauch mit ${nf(d, l)} cm Innendurchmesser liefert Wasser mit ${nf(v, l)} m/s. Wie lange dauert es, ${nf(litres, l)} Liter zu füllen (in s)?`
        : `A hose with ${nf(d, l)} cm inner diameter delivers water at ${nf(v, l)} m/s. How long does it take to fill ${nf(litres, l)} litres (in s)?`,
    ),
    answer: t,
    unit: 's',
    solution: both((l) => `A = π·d²/4, Q = A·v = ${show(flow * 1000, l)} L/s, t = ${nf(litres, l)} L / Q = ${show(t, l)} s.`),
    photo: 'eimer',
    extra: ['becher', 'uhr'],
  };
}

/** Wie stark wachsen Kraft und Leistung mit der Geschwindigkeit? */
function factorTask(rand: Rand, round: number): Body {
  const k = pick([2, 3, 4], rand);
  const power = round % 2 === 1;
  const answer = power ? k ** 3 : k ** 2;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Fahrzeug fährt ${nf(k, l)}-mal so schnell wie vorher (ohne Wind). Das Wievielfache beträgt ${power ? 'die Leistung, die gegen den Luftwiderstand nötig ist' : 'der Luftwiderstand'}?`
        : `A vehicle drives ${nf(k, l)} times as fast as before (no wind). By what factor does ${power ? 'the power needed against air drag' : 'the air drag'} grow?`,
    ),
    answer,
    solution: both((l) =>
      power
        ? l === 'de'
          ? `Kraft ~ v², Leistung = Kraft·v ~ v³ → ${k}³ = ${answer}.`
          : `Force ~ v², power = force·v ~ v³ → ${k}³ = ${answer}.`
        : l === 'de'
          ? `F_W ~ v² → ${k}² = ${answer}.`
          : `F_W ~ v² → ${k}² = ${answer}.`,
    ),
    photo: power ? 'lkw' : 'auto',
    extra: ['rennrad', 'bus'],
  };
}

function torricelliTask(rand: Rand): Body {
  const h = pick([0.2, 0.45, 0.8, 1.25, 1.8, 2.5, 3.2, 5], rand);
  const v = torricelli(h);
  return {
    question: both((l) =>
      l === 'de'
        ? `In einem großen Fass steht das Wasser ${nf(h, l)} m über einem kleinen Loch. Wie schnell kommt der Strahl heraus, wenn man Reibung weglässt (in m/s, g = 9,81 m/s²)?`
        : `In a large barrel the water stands ${nf(h, l)} m above a small hole. How fast does the jet leave, neglecting friction (in m/s, g = 9.81 m/s²)?`,
    ),
    answer: v,
    unit: 'm/s',
    solution: both((l) => `v = √(2·g·h) = √(2 · ${nf(9.81, l)} · ${nf(h, l)}) m/s = ${show(v, l)} m/s.`),
    photo: 'lochflasche',
    extra: ['tank', 'turm'],
  };
}

/** Umlenkung der Luft: Kraft aus Massenstrom und Abwärtsgeschwindigkeit. */
function momentumTask(rand: Rand): Body {
  const m = pick([200, 500, 800, 1200, 2000], rand);
  const w = pick([2, 3, 4, 5, 8], rand);
  const f = (m * w) / 1000;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Flügel lenkt in jeder Sekunde ${nf(m, l)} kg Luft um, sodass sie mit zusätzlich ${nf(w, l)} m/s nach unten strömt. Wie groß ist die Kraft auf den Flügel (in kN)?`
        : `A wing deflects ${nf(m, l)} kg of air every second so that it moves downwards with an extra ${nf(w, l)} m/s. How large is the force on the wing (in kN)?`,
    ),
    answer: f,
    unit: 'kN',
    solution: both((l) => `F = Δp/Δt = ${nf(m, l)} kg/s · ${nf(w, l)} m/s = ${show(f, l)} kN.`),
    photo: 'flugzeug',
    extra: ['segler', 'ventilator'],
  };
}

function bernoulliTask(rand: Rand): Body {
  const v1 = pick([0.5, 1, 1.5, 2], rand);
  const ratio = pick([0.5, 0.25, 0.2], rand);
  const v2 = continuity(v1, ratio);
  const dp = bernoulliDrop(v1, v2);
  return {
    question: both((l) =>
      l === 'de'
        ? `Wasser strömt mit ${nf(v1, l)} m/s in eine Engstelle, deren Querschnitt nur ${nf(ratio * 100, l)} % des Rohrs beträgt. Um wie viel Pascal sinkt der Druck (ohne Reibung, ρ = 1000 kg/m³)?`
        : `Water flows at ${nf(v1, l)} m/s into a constriction whose cross-section is only ${nf(ratio * 100, l)} % of the pipe. By how many pascals does the pressure drop (no friction, ρ = 1000 kg/m³)?`,
    ),
    answer: dp,
    unit: 'Pa',
    solution: both((l) => `v₂ = v₁/${nf(ratio, l)} = ${show(v2, l)} m/s, Δp = ½·ρ·(v₂² − v₁²) = ${show(dp, l)} Pa.`),
    photo: 'rohr',
    extra: ['pumpe', 'schlauch'],
  };
}

function venturiTask(rand: Rand): Body {
  const ratio = pick([0.5, 0.25, 0.2], rand);
  const dh = pick([5, 10, 20, 30, 50], rand);
  const v = venturiSpeed(dh / 100, ratio);
  return {
    question: both((l) =>
      l === 'de'
        ? `Venturi-Rohr: Das Wasser steht über der Engstelle (${nf(ratio * 100, l)} % des Querschnitts) ${nf(dh, l)} cm tiefer als vor ihr. Wie schnell strömt es im weiten Rohr (in m/s, g = 9,81 m/s²)?`
        : `Venturi tube: above the constriction (${nf(ratio * 100, l)} % of the area) the water stands ${nf(dh, l)} cm lower than before it. How fast does it flow in the wide pipe (in m/s, g = 9.81 m/s²)?`,
    ),
    answer: v,
    unit: 'm/s',
    solution: both((l) => `v₂ = v₁/${nf(ratio, l)}, Δh = (v₂² − v₁²)/2g → v₁ = √(2g·Δh / (1/${nf(ratio, l)}² − 1)) = ${show(v, l)} m/s.`),
    photo: 'strahlpumpe',
    extra: ['rohr', 'becher'],
  };
}

function reynoldsTask(rand: Rand): Body {
  const fluid = pick(['wasser', 'oel', 'glyzerin', 'luft'] as const, rand);
  const v = pick([0.1, 0.2, 0.5, 1, 2], rand);
  const d = pick([5, 10, 20, 40], rand);
  const re = reynolds(v, d / 1000, FLUIDS[fluid].nu);
  const names = { wasser: ['Wasser', 'water'], oel: ['Öl', 'oil'], glyzerin: ['Glyzerin', 'glycerine'], luft: ['Luft', 'air'] } as const;
  const nu = FLUIDS[fluid].nu * 1e6;
  return {
    question: both((l) =>
      l === 'de'
        ? `${names[fluid][0]} (ν = ${nf(nu, l)} mm²/s) strömt mit ${nf(v, l)} m/s durch ein Rohr mit ${nf(d, l)} mm Durchmesser. Wie groß ist die Reynolds-Zahl?`
        : `${names[fluid][1][0]!.toUpperCase()}${names[fluid][1].slice(1)} (ν = ${nf(nu, l)} mm²/s) flows at ${nf(v, l)} m/s through a pipe of diameter ${nf(d, l)} mm. What is the Reynolds number?`,
    ),
    answer: re,
    solution: both((l) => `Re = v·d/ν = ${nf(v, l)} m/s · ${nf(d / 1000, l)} m / (${nf(nu, l)}·10⁻⁶ m²/s) = ${show(re, l)}.`),
    photo: fluid === 'oel' ? 'oel' : fluid === 'glyzerin' ? 'honig' : fluid === 'luft' ? 'rauch' : 'hahn',
    extra: ['rohr', 'glas'],
  };
}

function liftTask(rand: Rand, round: number): Body {
  const s = pick([12, 16, 20, 30], rand);
  const ca = pick([0.5, 0.8, 1, 1.2], rand);
  if (round % 2 === 0) {
    const v = pick([30, 40, 50, 60], rand);
    const f = liftForce(ca, v, s) / 1000;
    return {
      question: both((l) =>
        l === 'de'
          ? `Ein Flügel mit ${nf(s, l)} m² Fläche und c_A = ${nf(ca, l)} fliegt mit ${nf(v, l)} m/s (Luftdichte 1,2 kg/m³). Wie groß ist die Auftriebskraft (in kN)?`
          : `A wing of area ${nf(s, l)} m² with c_L = ${nf(ca, l)} flies at ${nf(v, l)} m/s (air density 1.2 kg/m³). What is the lift (in kN)?`,
      ),
      answer: f,
      unit: 'kN',
      solution: both((l) => `F_A = ½·ρ·v²·A·c_A = ½ · ${nf(1.2, l)} · ${nf(v, l)}² · ${nf(s, l)} · ${nf(ca, l)} N = ${show(f, l)} kN.`),
      photo: 'segler',
      extra: ['flugzeug', 'profil'],
    };
  }
  const m = pick([600, 900, 1100, 1500], rand);
  const v = liftOffSpeed(m, s, ca);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Flugzeug (${nf(m, l)} kg) hat ${nf(s, l)} m² Flügelfläche und beim Start c_A = ${nf(ca, l)}. Ab welcher Geschwindigkeit trägt der Flügel das Gewicht (in m/s, Luftdichte 1,2 kg/m³, g = 9,81 m/s²)?`
        : `A plane (${nf(m, l)} kg) has ${nf(s, l)} m² of wing and c_L = ${nf(ca, l)} at take-off. From what speed does the wing carry the weight (in m/s, air density 1.2 kg/m³, g = 9.81 m/s²)?`,
    ),
    answer: v,
    unit: 'm/s',
    solution: both((l) => `m·g = ½·ρ·v²·A·c_A → v = √(2·m·g/(ρ·A·c_A)) = ${show(v, l)} m/s.`),
    photo: 'flugzeug',
    extra: ['segler', 'profil'],
  };
}

/** Wurfweite, Endgeschwindigkeit oder Fahrleistung im Wechsel. */
function applyTask(rand: Rand, round: number): Body {
  if (round % 3 === 0) {
    const h = pick([0.2, 0.3, 0.5, 0.8], rand);
    const y = pick([0.2, 0.4, 0.6, 1], rand);
    const w = range(h + y, y);
    return {
      question: both((l) =>
        l === 'de'
          ? `Aus einem Loch ${nf(y, l)} m über dem Boden spritzt Wasser waagerecht. Über dem Loch stehen ${nf(h, l)} m Wasser. Wie weit entfernt trifft der Strahl auf (in m, ohne Reibung)?`
          : `Water squirts horizontally from a hole ${nf(y, l)} m above the floor. There are ${nf(h, l)} m of water above the hole. How far away does the jet land (in m, no friction)?`,
      ),
      answer: w,
      unit: 'm',
      solution: both((l) => `v = √(2gh) = ${show(torricelli(h), l)} m/s, t = √(2y/g), w = v·t = 2·√(h·y) = ${show(w, l)} m.`),
      photo: 'lochflasche',
      extra: ['tank', 'turm'],
    };
  }
  if (round % 3 === 1) {
    const m = pick([80, 90, 100, 120], rand);
    const a = pick([25, 30, 40, 50], rand);
    const v = terminalSpeed(m, BODIES.schirm.cw, a);
    return {
      question: both((l) =>
        l === 'de'
          ? `Fallschirmspringer mit Schirm: ${nf(m, l)} kg, Schirmfläche ${nf(a, l)} m², c_W = ${nf(BODIES.schirm.cw, l)}. Welche gleichbleibende Sinkgeschwindigkeit stellt sich ein (in m/s, ρ = 1,2 kg/m³, g = 9,81 m/s²)?`
          : `Parachutist with chute: ${nf(m, l)} kg, chute area ${nf(a, l)} m², c_W = ${nf(BODIES.schirm.cw, l)}. What steady sinking speed results (in m/s, ρ = 1.2 kg/m³, g = 9.81 m/s²)?`,
      ),
      answer: v,
      unit: 'm/s',
      solution: both((l) => `m·g = ½·ρ·c_W·A·v² → v = √(2mg/(ρ·c_W·A)) = ${show(v, l)} m/s.`),
      photo: 'fallschirm',
      extra: ['ballon', 'feder'],
    };
  }
  const cw = pick([0.25, 0.3, 0.35], rand);
  const a = pick([2, 2.2, 2.5], rand);
  const kmh = pick([72, 108, 144], rand);
  const v = kmh / 3.6;
  const p = (dragForce(cw, a, v) * v) / 1000;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Auto (c_W = ${nf(cw, l)}, Stirnfläche ${nf(a, l)} m²) fährt ${nf(kmh, l)} km/h ohne Wind. Welche Leistung ist allein gegen den Luftwiderstand nötig (in kW, ρ = 1,2 kg/m³)?`
        : `A car (c_W = ${nf(cw, l)}, frontal area ${nf(a, l)} m²) drives at ${nf(kmh, l)} km/h without wind. What power is needed against air drag alone (in kW, ρ = 1.2 kg/m³)?`,
    ),
    answer: p,
    unit: 'kW',
    solution: both((l) => `v = ${show(v, l)} m/s, F = ½·ρ·c_W·A·v², P = F·v = ${show(p, l)} kW.`),
    photo: 'auto',
    extra: ['lkw', 'bus'],
  };
}

type Gen = (rand: Rand, round: number) => Body;

const KINDS: readonly Gen[] = [
  (r) => continuityTask(r),
  (r) => fillTask(r),
  (r, round) => conceptTask(CONCEPTS_BASIC, r, round),
  factorTask,
  (r) => torricelliTask(r),
  (r) => momentumTask(r),
  (r) => bernoulliTask(r),
  (r) => venturiTask(r),
  (r) => reynoldsTask(r),
  liftTask,
  applyTask,
  (r, round) => conceptTask(CONCEPTS_ADVANCED, r, round),
];

export function makeTask(n: number): Task {
  const i = Math.max(1, Math.min(999, Math.round(n) || 1));
  const kind = (i - 1) % TASK_COUNT;
  const round = Math.floor((i - 1) / TASK_COUNT);
  const rand = seededRandom(i * 7919 + 17);
  rand();
  return { n: i, kind, level: kind < 6 ? 'basic' : 'advanced', ...KINDS[kind]!(rand, round) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Antwort prüfen: Nummer der Antwortmöglichkeit oder Zahl (Komma oder Punkt, Einheit erlaubt). */
export function checkTask(task: Task, answer: string): Verdict {
  answer = joinThousands(answer, task.answer);
  const s = answer.trim();
  if (task.options) {
    if (!/^[0-9]$/.test(s)) return 'invalid';
    const v = Number(s);
    if (v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  const unit = task.unit ?? '';
  const raw = unit && s.endsWith(unit) ? s.slice(0, -unit.length).trim() : s;
  const t = raw.replace(/\s/g, '').replace('−', '-').replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  const v = Number(t);
  const tol = Math.abs(task.answer) * 0.011 + 1e-9;
  return Math.abs(v - task.answer) <= tol ? 'ok' : 'wrong';
}
