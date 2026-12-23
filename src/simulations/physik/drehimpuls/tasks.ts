/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom } from '../../../sim-core';
import { CONCEPTS_ADVANCED, CONCEPTS_BASIC, type Concept, type Txt } from './concepts';
import { carouselJump, chairInertia, discCollision, omegaOf, orbit, precession, rodSystem, roll, rollTime, rpsOf, steiner, torque } from './model';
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

/** Drehzahl und Winkelgeschwindigkeit. */
function omegaTask(rand: Rand, round: number): Body {
  if (round % 2 === 0) {
    const n = pick([30, 45, 60, 78, 120, 300, 900, 1200, 1500], rand);
    const w = omegaOf(n / 60);
    return {
      question: both((l) => (l === 'de' ? `Ein Rad dreht sich mit ${nf(n, l)} Umdrehungen je Minute. Wie groß ist die Winkelgeschwindigkeit ω (in rad/s)?` : `A wheel turns at ${nf(n, l)} revolutions per minute. What is its angular velocity ω (in rad/s)?`)),
      answer: w,
      unit: 'rad/s',
      solution: both((l) => `ω = 2π · n / 60 s = 2π · ${nf(n, l)} / 60 s = ${show(w, l)} rad/s.`),
      photo: 'plattenspieler',
      extra: ['rad', 'waschmaschine'],
    };
  }
  const r = pick([0.2, 0.3, 0.5, 0.35], rand);
  const w = pick([5, 10, 20, 40], rand);
  const v = w * r;
  return {
    question: both((l) => (l === 'de' ? `Ein Rad mit dem Radius ${nf(r, l)} m dreht sich mit ω = ${nf(w, l)} rad/s. Wie schnell ist ein Punkt am Rand (in m/s)?` : `A wheel of radius ${nf(r, l)} m turns with ω = ${nf(w, l)} rad/s. How fast is a point on the rim (in m/s)?`)),
    answer: v,
    unit: 'm/s',
    solution: both((l) => `v = ω · r = ${nf(w, l)} rad/s · ${nf(r, l)} m = ${show(v, l)} m/s.`),
    photo: 'rad',
    extra: ['fahrrad', 'wagenrad'],
  };
}

/** Σ m·r² zweier Massen auf einer leichten Stange. */
function pointTask(rand: Rand): Body {
  const ma = pick([0.5, 1, 2, 3], rand);
  const mb = pick([1, 2, 4, 5], rand);
  const ra = pick([0.2, 0.4, 0.5, 0.8], rand);
  const rb = pick([0.3, 0.6, 0.9, 1], rand);
  const j = rodSystem(0, ma, ra, mb, rb).total;
  return {
    question: both((l) =>
      l === 'de'
        ? `Auf einer leichten Stange sitzen ${nf(ma, l)} kg im Abstand ${nf(ra, l)} m und ${nf(mb, l)} kg im Abstand ${nf(rb, l)} m von der Drehachse. Wie groß ist J (in kg·m²)?`
        : `A light rod carries ${nf(ma, l)} kg at ${nf(ra, l)} m and ${nf(mb, l)} kg at ${nf(rb, l)} m from the axis. What is J (in kg·m²)?`,
    ),
    answer: j,
    unit: 'kg·m²',
    solution: both((l) => `J = Σ m·r² = ${nf(ma, l)} · ${nf(ra, l)}² + ${nf(mb, l)} · ${nf(rb, l)}² = ${show(j, l)} kg·m².`),
    photo: 'hantel',
    extra: ['stab', 'stosskugel'],
  };
}

function torqueTask(rand: Rand): Body {
  const r = pick([0.2, 0.25, 0.4, 0.6, 0.8], rand);
  const f = pick([20, 40, 50, 100, 150], rand);
  const b = pick([30, 45, 60, 90, 120], rand);
  const m = torque(r, f, b);
  return {
    question: both((l) =>
      l === 'de'
        ? `An einem Schraubenschlüssel wirkt die Kraft ${nf(f, l)} N im Abstand ${nf(r, l)} m von der Achse. Der Winkel zwischen r und F ist ${nf(b, l)}°. Wie groß ist das Drehmoment (in N·m)?`
        : `A force of ${nf(f, l)} N acts on a spanner ${nf(r, l)} m from the axis. The angle between r and F is ${nf(b, l)}°. What is the torque (in N·m)?`,
    ),
    answer: m,
    unit: 'N·m',
    solution: both((l) => `M = r·F·sin β = ${nf(r, l)} m · ${nf(f, l)} N · sin ${nf(b, l)}° = ${show(m, l)} N·m.`),
    photo: 'schluessel',
    extra: ['tuer', 'schubkarre'],
  };
}

function alphaTask(rand: Rand, round: number): Body {
  const j = pick([0.5, 2, 4, 5, 8], rand);
  const m = pick([1, 2, 4, 10, 12], rand);
  const a = m / j;
  if (round % 2 === 0)
    return {
      question: both((l) => (l === 'de' ? `Auf ein Schwungrad mit J = ${nf(j, l)} kg·m² wirkt das Drehmoment M = ${nf(m, l)} N·m. Wie groß ist die Winkelbeschleunigung α (in rad/s²)?` : `A torque M = ${nf(m, l)} N·m acts on a flywheel with J = ${nf(j, l)} kg·m². What is the angular acceleration α (in rad/s²)?`)),
      answer: a,
      unit: 'rad/s²',
      solution: both((l) => `α = M / J = ${nf(m, l)} N·m / ${nf(j, l)} kg·m² = ${show(a, l)} rad/s².`),
      photo: 'schwungrad',
      extra: ['turbine', 'windrad'],
    };
  const t = pick([2, 3, 4, 5], rand);
  const w = a * t;
  return {
    question: both((l) => (l === 'de' ? `Ein Schwungrad (J = ${nf(j, l)} kg·m²) startet aus der Ruhe und erfährt ${nf(t, l)} s lang M = ${nf(m, l)} N·m. Wie groß ist danach ω (in rad/s)?` : `A flywheel (J = ${nf(j, l)} kg·m²) starts from rest and gets M = ${nf(m, l)} N·m for ${nf(t, l)} s. What is ω afterwards (in rad/s)?`)),
    answer: w,
    unit: 'rad/s',
    solution: both((l) => `α = M / J = ${show(a, l)} rad/s², ω = α·t = ${show(w, l)} rad/s.`),
    photo: 'schwungrad',
    extra: ['windrad', 'wagenrad'],
  };
}

function spinTask(rand: Rand): Body {
  const m = pick([1, 2, 3, 4], rand);
  const r1 = pick([0.8, 0.9], rand);
  const r2 = pick([0.2, 0.3], rand);
  const n1 = pick([0.4, 0.5, 0.8, 1], rand);
  const j1 = chairInertia(m, r1);
  const j2 = chairInertia(m, r2);
  const n2 = (j1 * n1) / j2;
  return {
    question: both((l) =>
      l === 'de'
        ? `Drehstuhl: Mit ausgestreckten Armen ist J₁ = ${show(j1, l)} kg·m² bei der Drehzahl n₁ = ${nf(n1, l)} 1/s. Mit angezogenen Armen ist J₂ = ${show(j2, l)} kg·m². Wie viele Umdrehungen je Sekunde sind es dann?`
        : `Swivel chair: with arms out J₁ = ${show(j1, l)} kg·m² at the rotation rate n₁ = ${nf(n1, l)} 1/s. With arms in J₂ = ${show(j2, l)} kg·m². How many revolutions per second is it then?`,
    ),
    answer: n2,
    unit: '1/s',
    solution: both((l) => `J₁·ω₁ = J₂·ω₂ → n₂ = n₁·J₁/J₂ = ${nf(n1, l)} · ${show(j1, l)} / ${show(j2, l)} = ${show(n2, l)} 1/s.`),
    photo: 'stuhl',
    extra: ['hantel', 'laeuferin'],
  };
}

function rollTask(rand: Rand, round: number): Body {
  const id = pick(['kugel', 'zylinder', 'ring', 'hohlkugel'] as const, rand);
  const alpha = pick([10, 15, 20, 30], rand);
  const r = roll(id, alpha, 1);
  const names: Record<typeof id, Txt> = {
    kugel: { de: 'Eine Vollkugel (J/(m·r²) = 2/5)', en: 'A solid ball (J/(m·r²) = 2/5)' },
    zylinder: { de: 'Ein Vollzylinder (J/(m·r²) = 1/2)', en: 'A solid cylinder (J/(m·r²) = 1/2)' },
    ring: { de: 'Ein dünner Ring (J/(m·r²) = 1)', en: 'A thin hoop (J/(m·r²) = 1)' },
    hohlkugel: { de: 'Eine dünne Hohlkugel (J/(m·r²) = 2/3)', en: 'A thin hollow sphere (J/(m·r²) = 2/3)' },
  };
  if (round % 2 === 0) {
    const t = rollTime(r.a);
    return {
      question: both((l) => (l === 'de' ? `${names[id].de} rollt aus der Ruhe 2 m eine Rampe mit ${nf(alpha, l)}° hinab, ohne zu gleiten (g = 9,81 m/s²). Wie lange dauert das (in s)?` : `${names[id].en} rolls from rest 2 m down a ramp of ${nf(alpha, l)}° without slipping (g = 9.81 m/s²). How long does it take (in s)?`)),
      answer: t,
      unit: 's',
      solution: both((l) => `a = g·sin α / (1 + k) = ${show(r.a, l)} m/s², t = √(2s/a) = ${show(t, l)} s.`),
      photo: id === 'kugel' ? 'stahlkugel' : id === 'zylinder' ? 'dose' : id === 'ring' ? 'ring' : 'pingpong',
      extra: ['wagenrad', 'stoppuhr'],
    };
  }
  const k = r.k;
  const share = (k / (1 + k)) * 100;
  return {
    question: both((l) => (l === 'de' ? `${names[id].de} rollt, ohne zu gleiten. Wie viel Prozent seiner Bewegungsenergie steckt in der Drehung?` : `${names[id].en} rolls without slipping. What percentage of its kinetic energy is rotational?`)),
    answer: share,
    unit: '%',
    solution: both((l) => `E_rot / (E_trans + E_rot) = k / (1 + k) = ${show(share, l)} %.`),
    photo: 'stoppuhr',
    extra: ['fussball', 'dose'],
  };
}

function collisionTask(rand: Rand, round: number): Body {
  // Gegensinnig nur mit großer unterer Scheibe, damit nie L = 0 herauskommt
  const j1 = pick(round % 3 === 2 ? [0.6, 1] : [0.2, 0.4, 0.6, 1], rand);
  const j2 = pick([0.1, 0.2, 0.3, 0.5], rand);
  const w1 = pick([10, 12, 20, 30], rand);
  const w2 = round % 3 === 2 ? -pick([4, 6, 8], rand) : 0;
  const c = discCollision(j1, w1, j2, w2);
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Scheibe (J₁ = ${nf(j1, l)} kg·m², ω₁ = ${nf(w1, l)} rad/s) wird von einer zweiten Scheibe (J₂ = ${nf(j2, l)} kg·m², ω₂ = ${nf(w2, l)} rad/s) auf derselben Achse getroffen, beide haften. Wie groß ist die gemeinsame Winkelgeschwindigkeit (in rad/s)?`
        : `A disc (J₁ = ${nf(j1, l)} kg·m², ω₁ = ${nf(w1, l)} rad/s) is joined by a second disc (J₂ = ${nf(j2, l)} kg·m², ω₂ = ${nf(w2, l)} rad/s) on the same axle; they stick. What is the common angular velocity (in rad/s)?`,
    ),
    answer: c.w,
    unit: 'rad/s',
    solution: both((l) => `ω = (J₁ω₁ + J₂ω₂)/(J₁ + J₂) = ${show(c.L, l)} / ${show(j1 + j2, l)} = ${show(c.w, l)} rad/s.`),
    photo: 'plattenspieler',
    extra: ['cd', 'schwungrad'],
  };
}

function heatTask(rand: Rand): Body {
  const j1 = pick([0.4, 0.5, 1, 2], rand);
  const j2 = pick([0.4, 0.5, 1], rand);
  const w1 = pick([10, 20, 30], rand);
  const c = discCollision(j1, w1, j2, 0);
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine ruhende Scheibe (J₂ = ${nf(j2, l)} kg·m²) fällt auf eine drehende (J₁ = ${nf(j1, l)} kg·m², ω = ${nf(w1, l)} rad/s) und haftet. Wie viel Rotationsenergie wird zu Wärme (in J)?`
        : `A disc at rest (J₂ = ${nf(j2, l)} kg·m²) drops onto a spinning one (J₁ = ${nf(j1, l)} kg·m², ω = ${nf(w1, l)} rad/s) and sticks. How much rotational energy becomes heat (in J)?`,
    ),
    answer: c.heat,
    unit: 'J',
    solution: both((l) => `E₁ = ½J₁ω² = ${show(c.e1, l)} J, ω' = ${show(c.w, l)} rad/s, E' = ${show(c.after, l)} J, Q = E₁ − E' = ${show(c.heat, l)} J.`),
    photo: 'schwungrad',
    extra: ['cd', 'plattenspieler'],
  };
}

function carouselTask(rand: Rand): Body {
  const mk = pick([100, 150, 200], rand);
  const r = pick([1, 1.5, 2], rand);
  const mp = pick([30, 40, 50], rand);
  const v = pick([2, 3, 4], rand);
  const c = carouselJump(mk, r, 0, mp, v, 90);
  const n = rpsOf(c.w);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Kind (${nf(mp, l)} kg) läuft mit ${nf(v, l)} m/s tangential auf ein ruhendes Karussell (Scheibe, ${nf(mk, l)} kg, R = ${nf(r, l)} m) und springt am Rand auf. Wie groß ist danach ω (in rad/s)?`
        : `A child (${nf(mp, l)} kg) runs tangentially at ${nf(v, l)} m/s onto a resting roundabout (disc, ${nf(mk, l)} kg, R = ${nf(r, l)} m) and jumps on at the rim. What is ω afterwards (in rad/s)?`,
    ),
    answer: c.w,
    unit: 'rad/s',
    solution: both((l) => `ω = m·v·R / (½M·R² + m·R²) = ${show(c.L, l)} / ${show(c.j1 + c.j2, l)} = ${show(c.w, l)} rad/s (${show(n, l)} 1/s).`),
    photo: 'karussell',
    extra: ['wagenrad', 'schubkarre'],
  };
}

function gyroTask(rand: Rand, round: number): Body {
  if (round % 2 === 0) {
    const m = pick([1, 2, 3], rand);
    const radius = pick([0.25, 0.3], rand);
    const d = pick([0.1, 0.15, 0.2], rand);
    const rps = pick([4, 5, 8], rand);
    const p = precession(m, radius, d, rps);
    return {
      question: both((l) =>
        l === 'de'
          ? `Eine Radfelge (${nf(m, l)} kg, R = ${nf(radius, l)} m, ganze Masse am Rand) hängt ${nf(d, l)} m neben ihrem Schwerpunkt am Seil und dreht sich ${nf(rps, l)}-mal je Sekunde. Wie groß ist die Präzessionsgeschwindigkeit Ω (in rad/s, g = 9,81 m/s²)?`
          : `A bicycle rim (${nf(m, l)} kg, R = ${nf(radius, l)} m, all mass at the rim) hangs on a rope ${nf(d, l)} m beside its centre of mass and spins ${nf(rps, l)} times per second. What is the precession rate Ω (in rad/s, g = 9.81 m/s²)?`,
      ),
      answer: p.omega!,
      unit: 'rad/s',
      solution: both((l) => `Ω = m·g·r / (m·R²·2πn) = ${show(p.M, l)} N·m / ${show(p.L, l)} kg·m²/s = ${show(p.omega!, l)} rad/s.`),
      photo: 'felge',
      extra: ['gyroskop', 'kreisel'],
    };
  }
  const e = pick([0.5, 0.6, 0.8], rand);
  const a = pick([1, 2, 3, 4], rand);
  const o = orbit(a, e);
  const vp = Math.round(o.vp / 100) / 10;
  const va = (o.rp * vp) / o.ra;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Komet ist im Perihel ${show(o.rp, l)} AE von der Sonne entfernt und ${nf(vp, l)} km/s schnell; im Aphel ist er ${show(o.ra, l)} AE entfernt. Wie schnell ist er dort (in km/s)?`
        : `A comet is ${show(o.rp, l)} au from the Sun at perihelion, moving at ${nf(vp, l)} km/s; at aphelion it is ${show(o.ra, l)} au away. How fast is it there (in km/s)?`,
    ),
    answer: va,
    unit: 'km/s',
    solution: both((l) => `r_P·v_P = r_A·v_A → v_A = ${show(o.rp, l)} · ${nf(vp, l)} km/s / ${show(o.ra, l)} = ${show(va, l)} km/s.`),
    photo: 'komet',
    extra: ['sonne', 'erde'],
  };
}

/** Begriffe im Wechsel mit dem Satz von Steiner (gerade Runde: Begriff). */
function advancedConcept(rand: Rand, round: number): Body {
  if (round % 2 === 0) return conceptTask(CONCEPTS_ADVANCED, rand, round / 2);
  const m = pick([1, 2, 4], rand);
  const r = pick([0.1, 0.2, 0.3], rand);
  const d = pick([0.2, 0.3, 0.5], rand);
  const js = 0.5 * m * r * r;
  const j = steiner(js, m, d);
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Vollscheibe (${nf(m, l)} kg, R = ${nf(r, l)} m) dreht sich um eine Achse, die ${nf(d, l)} m neben ihrem Mittelpunkt parallel zur Symmetrieachse liegt. Wie groß ist J (in kg·m²)?`
        : `A solid disc (${nf(m, l)} kg, R = ${nf(r, l)} m) turns about an axis parallel to its symmetry axis, ${nf(d, l)} m from its centre. What is J (in kg·m²)?`,
    ),
    answer: j,
    unit: 'kg·m²',
    solution: both((l) => `J = J_S + m·d² = ½·m·R² + m·d² = ${show(js, l)} + ${show(m * d * d, l)} = ${show(j, l)} kg·m².`),
    photo: 'cd',
    extra: ['rolle', 'schwungrad'],
  };
}

type Gen = (rand: Rand, round: number) => Body;

const KINDS: readonly Gen[] = [
  omegaTask,
  (r) => pointTask(r),
  (r) => torqueTask(r),
  alphaTask,
  (r) => spinTask(r),
  (r, round) => conceptTask(CONCEPTS_BASIC, r, round),
  rollTask,
  collisionTask,
  (r) => heatTask(r),
  (r) => carouselTask(r),
  gyroTask,
  advancedConcept,
];

export function makeTask(n: number): Task {
  const i = Math.max(1, Math.min(999, Math.round(n) || 1));
  const kind = (i - 1) % TASK_COUNT;
  const round = Math.floor((i - 1) / TASK_COUNT);
  const rand = seededRandom(i * 6151 + 29);
  rand();
  return { n: i, kind, level: kind < 6 ? 'basic' : 'advanced', ...KINDS[kind]!(rand, round) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Antwort prüfen: Nummer der Antwortmöglichkeit oder Zahl (Komma oder Punkt, Einheit erlaubt). */
export function checkTask(task: Task, answer: string): Verdict {
  const s = answer.trim();
  if (task.options) {
    if (!/^[0-9]$/.test(s)) return 'invalid';
    const v = Number(s);
    if (v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  const unit = task.unit ?? '';
  const raw = unit && s.endsWith(unit) ? s.slice(0, -unit.length).trim() : s;
  const t = raw.replace('−', '-').replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  const v = Number(t);
  const tol = Math.abs(task.answer) * 0.011 + 1e-9;
  return Math.abs(v - task.answer) <= tol ? 'ok' : 'wrong';
}
