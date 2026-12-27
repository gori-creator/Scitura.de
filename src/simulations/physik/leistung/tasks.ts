/**
 * Übung: zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt.
 * Die Reihenfolge wechselt zwischen Grundniveau und erhöhtem Niveau. Die Skizzen zeigen nur die
 * gegebenen Zahlen, nie das Ergebnis.
 */
import { joinThousands } from '../../../sim-core';
import { DEVICES, EFFICIENCY, ETA_GRID, ETA_HYDRO, PRICE_KWH, PS, energyKWh, hydroPower, liftTime, power, work, type DeviceId, type EffId } from './physics';
import type { ImageKey } from './tiles';

export type Loc = { de: string; en: string };
export type TaskKind = 'work' | 'time' | 'power' | 'cost' | 'ps' | 'fv' | 'compare' | 'area' | 'eta' | 'chain' | 'concept' | 'hydro';
export type SketchId = 'stairs' | 'crane' | 'clock' | 'socket' | 'engine' | 'bike' | 'race' | 'pt' | 'flow' | 'chain' | 'dam' | 'frage';

/** Reihenfolge der Aufgabenarten: abwechselnd Grundniveau und erhöhtes Niveau. */
export const KINDS: readonly TaskKind[] = ['work', 'time', 'power', 'cost', 'ps', 'fv', 'compare', 'area', 'eta', 'chain', 'concept', 'hydro'];
const ADVANCED: ReadonlySet<TaskKind> = new Set(['time', 'cost', 'fv', 'area', 'chain', 'hydro']);

export interface PowerTask {
  kind: TaskKind;
  level: 'basic' | 'advanced';
  text: Loc;
  /** Zahl in `unit` bzw. Nummer der richtigen Antwort (ab 1). */
  answer: number;
  unit: string;
  /** zulässige relative Abweichung (0 = genau) */
  tol: number;
  /** Antworten zum Antippen; `null` bei Rechenaufgaben. */
  choices: Loc[] | null;
  solution: Loc;
  sketch: SketchId;
  /** Zahlen der Aufgabe für die Skizze (Reihenfolge je Skizze). */
  values: number[];
  photos: ImageKey[];
}

type Body = Omit<PowerTask, 'kind' | 'level'>;
type Rand = () => number;

function rng(seed: number): Rand {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(xs: readonly T[], r: Rand): T => xs[Math.floor(r() * xs.length)]!;
const txt = (de: string, en: string): Loc => ({ de, en });
const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;
/** Zahl mit Dezimalkomma (de) bzw. Punkt (en), ohne Tausendertrennzeichen. */
export function numText(x: number, lang: 'de' | 'en', d = 2): string {
  const s = String(round(x, d));
  return lang === 'de' ? s.replace('.', ',') : s;
}
const nt = numText;
/** Geschütztes Leerzeichen zwischen Zahl und Einheit. */
const U = '\u00a0';
/** „=“ nur bei genauen Werten, sonst „≈“. */
const eq = (x: number, d: number) => (Math.abs(x - round(x, d)) < 1e-9 ? '=' : '≈');
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

function shuffle<T>(list: readonly T[], r: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const number = (answer: number, unit: string, tol: number, text: Loc, solution: Loc, sketch: SketchId, values: number[], photos: ImageKey[]): Body => ({
  answer,
  unit,
  tol,
  text,
  solution,
  sketch,
  values,
  photos,
  choices: null,
});

/* ---------------- Hubarbeit und Leistung ---------------- */

function workTask(r: Rand): Body {
  const h = pick([3, 4, 5, 6, 10, 12], r);
  const variant = pick(['person', 'crate', 'bricks'] as const, r);
  const m = variant === 'person' ? pick([40, 50, 60, 70, 80], r) : variant === 'crate' ? pick([15, 20, 25, 30], r) : pick([200, 300, 500], r);
  const what = {
    person: [`Eine Person (${m}${U}kg) steigt ${h}${U}m hoch.`, `A person (${m}${U}kg) climbs ${h}${U}m.`],
    crate: [`Ein Sack mit ${m}${U}kg wird ${h}${U}m hoch getragen.`, `A sack of ${m}${U}kg is carried ${h}${U}m up.`],
    bricks: [`Ein Kran hebt eine Palette Ziegel (${m}${U}kg) ${h}${U}m hoch.`, `A crane lifts a pallet of bricks (${m}${U}kg) ${h}${U}m up.`],
  }[variant];
  const W = work(m, h);
  return number(
    W,
    'J',
    0.02,
    txt(`${what[0]} Wie groß ist die Hubarbeit in J? (g = 9,81${U}N/kg)`, `${what[1]} How much work is done lifting, in J? (g = 9.81${U}N/kg)`),
    txt(`W = m·g·h = ${m}${U}kg · 9,81${U}N/kg · ${h}${U}m ${eq(W, 0)} ${nt(W, 'de', 0)}${U}J`, `W = m·g·h = ${m}${U}kg · 9.81${U}N/kg · ${h}${U}m ${eq(W, 0)} ${nt(W, 'en', 0)}${U}J`),
    variant === 'bricks' ? 'crane' : 'stairs',
    [m, h],
    variant === 'bricks' ? ['pallet', 'construction'] : variant === 'crate' ? ['stairs', 'climber'] : ['climber', 'stairs'],
  );
}

function powerTask(r: Rand): Body {
  const W = pick([1200, 1800, 2400, 3000, 6000], r);
  const t = pick([4, 5, 6, 8, 10, 12], r);
  const P = W / t;
  return number(
    P,
    'W',
    0.02,
    txt(`Beim Treppenlaufen werden ${W}${U}J Arbeit in ${t}${U}s verrichtet. Wie groß ist die Leistung in W?`, `Running up the stairs takes ${W}${U}J of work in ${t}${U}s. What is the power in W?`),
    txt(`P = W : t = ${W}${U}J : ${t}${U}s ${eq(P, 1)} ${nt(P, 'de', 1)}${U}W`, `P = W / t = ${W}${U}J / ${t}${U}s ${eq(P, 1)} ${nt(P, 'en', 1)}${U}W`),
    'clock',
    [W, t],
    ['stopwatch', 'climber'],
  );
}

function timeTask(r: Rand): Body {
  const m = pick([200, 500, 800, 1000], r);
  const h = pick([5, 10, 20], r);
  const P = pick([2000, 5000, 10000], r);
  const t = liftTime(m, h, P);
  return number(
    t,
    's',
    0.03,
    txt(
      `Ein Kran mit ${P}${U}W Motorleistung hebt ${m}${U}kg um ${h}${U}m. Wie viele Sekunden braucht er mindestens? (g = 9,81${U}N/kg)`,
      `A crane with a ${P}${U}W motor lifts ${m}${U}kg by ${h}${U}m. How many seconds does it take at least? (g = 9.81${U}N/kg)`,
    ),
    txt(
      `W = m·g·h ${eq(work(m, h), 0)} ${nt(work(m, h), 'de', 0)}${U}J; t = W : P ${eq(t, 1)} ${nt(t, 'de', 1)}${U}s (ohne Reibung).`,
      `W = m·g·h ${eq(work(m, h), 0)} ${nt(work(m, h), 'en', 0)}${U}J; t = W / P ${eq(t, 1)} ${nt(t, 'en', 1)}${U}s (without friction).`,
    ),
    'crane',
    [m, h, P],
    ['crane', 'pallet'],
  );
}

/* ---------------- Energie, Kosten, PS, P = F · v ---------------- */

function costTask(r: Rand): Body {
  const d = pick(['tv', 'laptop', 'led'] as DeviceId[], r);
  const hours = pick([1, 2, 3], r);
  const days = pick([30, 100, 365], r);
  const kWh = energyKWh(DEVICES[d].P, hours * 60 * days);
  const c = kWh * PRICE_KWH;
  const photo: ImageKey = d === 'tv' ? 'tv' : d === 'laptop' ? 'laptop' : 'ledlamp';
  return number(
    c,
    '€',
    0.02,
    txt(
      `${DEVICES[d].de} (${DEVICES[d].P}${U}W) läuft ${days} Tage lang je ${hours}${U}h. Was kostet der Strom in Euro bei 0,35${U}€ pro kWh?`,
      `${cap(DEVICES[d].en)} (${DEVICES[d].P}${U}W) runs ${hours}${U}h a day for ${days} days. What does the electricity cost in euros at €0.35 per kWh?`,
    ),
    txt(
      `E = ${nt(DEVICES[d].P / 1000, 'de', 2)}${U}kW · ${hours * days}${U}h = ${nt(kWh, 'de', 2)}${U}kWh; Kosten = ${nt(kWh, 'de', 2)} · 0,35${U}€ ${eq(c, 2)} ${nt(c, 'de', 2)}${U}€`,
      `E = ${nt(DEVICES[d].P / 1000, 'en', 2)}${U}kW · ${hours * days}${U}h = ${nt(kWh, 'en', 2)}${U}kWh; cost = ${nt(kWh, 'en', 2)} · €0.35 ${eq(c, 2)} €${nt(c, 'en', 2)}`,
    ),
    'socket',
    [DEVICES[d].P, hours, days],
    [photo, 'meter'],
  );
}

function psTask(r: Rand): Body {
  const P = pick([7355, 14710, 36775, 73550, 110325], r);
  const ps = P / PS;
  return number(
    ps,
    'PS',
    0.02,
    txt(`Ein Motor leistet ${nt(P / 1000, 'de', 3)}${U}kW. Wie viel PS sind das? (1${U}PS ≈ 735,5${U}W)`, `An engine delivers ${nt(P / 1000, 'en', 3)}${U}kW. How many horsepower is that? (1${U}hp ≈ 735.5${U}W)`),
    txt(`${P}${U}W : 735,5${U}W ≈ ${nt(ps, 'de', 0)}${U}PS`, `${P}${U}W / 735.5${U}W ≈ ${nt(ps, 'en', 0)}${U}hp`),
    'engine',
    [P / 1000],
    ['car', 'horse'],
  );
}

function fvTask(r: Rand): Body {
  const F = pick([20, 30, 40, 50], r);
  const vk = pick([18, 27, 36], r);
  const P = F * (vk / 3.6);
  return number(
    P,
    'W',
    0.02,
    txt(
      `Eine Radfahrerin muss gegen eine Kraft von ${F}${U}N antreten und fährt ${vk}${U}km/h. Welche Leistung in W bringt sie auf?`,
      `A cyclist has to push against a force of ${F}${U}N and rides at ${vk}${U}km/h. What power in W does she deliver?`,
    ),
    txt(
      `v = ${vk}${U}km/h : 3,6 = ${nt(vk / 3.6, 'de', 1)}${U}m/s; P = F · v = ${F}${U}N · ${nt(vk / 3.6, 'de', 1)}${U}m/s = ${nt(P, 'de', 0)}${U}W`,
      `v = ${vk}${U}km/h / 3.6 = ${nt(vk / 3.6, 'en', 1)}${U}m/s; P = F · v = ${F}${U}N · ${nt(vk / 3.6, 'en', 1)}${U}m/s = ${nt(P, 'en', 0)}${U}W`,
    ),
    'bike',
    [F, vk],
    ['cyclist', 'ebike'],
  );
}

/* ---------------- Vergleich und Flächendiagramm ---------------- */

function compareTask(r: Rand): Body {
  const mA = pick([45, 50, 60], r);
  const tA = pick([6, 8, 10], r);
  const mB = pick([65, 75, 85], r);
  let tB = pick([7, 9, 12, 14], r);
  const h = 6;
  if (Math.abs(power(mA, h, tA) - power(mB, h, tB)) < 1) tB += 1;
  const PA = power(mA, h, tA);
  const PB = power(mB, h, tB);
  return {
    answer: PA > PB ? 1 : 2,
    unit: '',
    tol: 0,
    text: txt(
      `Anna (${mA}${U}kg) läuft eine ${h}${U}m hohe Treppe in ${tA}${U}s hoch, Ben (${mB}${U}kg) in ${tB}${U}s. Wer hat die größere Leistung?`,
      `Anna (${mA}${U}kg) runs up ${h}${U}m of stairs in ${tA}${U}s, Ben (${mB}${U}kg) in ${tB}${U}s. Who has the greater power?`,
    ),
    choices: [txt('Anna', 'Anna'), txt('Ben', 'Ben')],
    solution: txt(`Anna: ${nt(PA, 'de', 0)}${U}W, Ben: ${nt(PB, 'de', 0)}${U}W.`, `Anna: ${nt(PA, 'en', 0)}${U}W, Ben: ${nt(PB, 'en', 0)}${U}W.`),
    sketch: 'race',
    values: [mA, tA, mB, tB],
    photos: ['climber', 'stairs'],
  };
}

function areaTask(r: Rand): Body {
  const dev = pick([
    [100, 'tv'],
    [500, 'washer'],
    [1000, 'toaster'],
    [1500, 'vacuum'],
    [2000, 'kettle'],
  ] as const, r);
  const P = dev[0];
  const h = pick([0.5, 2, 3, 4], r);
  const E = (P / 1000) * h;
  return number(
    E,
    'kWh',
    0.02,
    txt('Das Diagramm zeigt, welche Leistung ein Gerät wie lange aufnimmt. Wie viel Energie in kWh setzt es dabei um?', 'The graph shows which power a device draws for how long. How much energy in kWh does it convert?'),
    txt(
      `E = P · t = ${nt(P / 1000, 'de', 1)}${U}kW · ${nt(h, 'de', 1)}${U}h = ${nt(E, 'de', 2)}${U}kWh (Fläche unter der Kurve)`,
      `E = P · t = ${nt(P / 1000, 'en', 1)}${U}kW · ${nt(h, 'en', 1)}${U}h = ${nt(E, 'en', 2)}${U}kWh (area under the curve)`,
    ),
    'pt',
    [P, h],
    [dev[1], 'meter'],
  );
}

/* ---------------- Wirkungsgrad und Wasserkraft ---------------- */

function etaTask(r: Rand): Body {
  const d = pick(['gluehlampe', 'led', 'motor', 'auto'] as EffId[], r);
  const lamp = d === 'gluehlampe' || d === 'led';
  const Pin = pick(lamp ? [40, 60, 100] : [1000, 2000], r);
  const use = EFFICIENCY[d].eta * Pin;
  const photo: ImageKey = d === 'gluehlampe' ? 'bulb' : d === 'led' ? 'ledlamp' : d === 'motor' ? 'motor' : 'car';
  return number(
    use,
    'W',
    0.02,
    txt(
      `${EFFICIENCY[d].de} nimmt ${Pin}${U}W auf und hat einen Wirkungsgrad von ${nt(EFFICIENCY[d].eta * 100, 'de', 0)}${U}%. Wie viel Watt werden genutzt?`,
      `${cap(EFFICIENCY[d].en)} takes in ${Pin}${U}W and has an efficiency of ${nt(EFFICIENCY[d].eta * 100, 'en', 0)}${U}%. How many watts are put to use?`,
    ),
    txt(
      `P_nutz = η · P_zu = ${nt(EFFICIENCY[d].eta, 'de')} · ${Pin}${U}W = ${nt(use, 'de', 1)}${U}W; die übrigen ${nt(Pin - use, 'de', 1)}${U}W werden zu Wärme.`,
      `P_useful = η · P_in = ${nt(EFFICIENCY[d].eta, 'en')} · ${Pin}${U}W = ${nt(use, 'en', 1)}${U}W; the other ${nt(Pin - use, 'en', 1)}${U}W become heat.`,
    ),
    'flow',
    [Pin, EFFICIENCY[d].eta * 100],
    [photo, 'meter'],
  );
}

const CHAINS: readonly { a: [string, string, number]; b: [string, string, number]; photos: ImageKey[] }[] = [
  { a: ['Kohlekraftwerk', 'coal power plant', EFFICIENCY.kohle.eta], b: ['Stromnetz', 'power grid', ETA_GRID], photos: ['coalplant', 'pylon'] },
  { a: ['Elektromotor', 'electric motor', EFFICIENCY.motor.eta], b: ['Pumpe', 'pump', 0.7], photos: ['motor', 'pump'] },
  { a: ['Ladegerät', 'charger', 0.9], b: ['Elektromotor', 'electric motor', EFFICIENCY.motor.eta], photos: ['charger', 'ecar'] },
  { a: ['Solarzelle', 'solar cell', EFFICIENCY.solar.eta], b: ['Wechselrichter', 'inverter', 0.95], photos: ['solarpanel', 'meter'] },
];

function chainTask(r: Rand): Body {
  const c = pick(CHAINS, r);
  const total = c.a[2] * c.b[2] * 100;
  const a = c.a[2] * 100;
  const b = c.b[2] * 100;
  return number(
    total,
    '%',
    0.02,
    txt(
      `Zwei Stufen hintereinander: ${c.a[0]} (η = ${nt(a, 'de', 0)}${U}%) und ${c.b[0]} (η = ${nt(b, 'de', 0)}${U}%). Wie groß ist der Wirkungsgrad der ganzen Kette in %?`,
      `Two stages in a row: ${c.a[1]} (η = ${nt(a, 'en', 0)}${U}%) and ${c.b[1]} (η = ${nt(b, 'en', 0)}${U}%). What is the efficiency of the whole chain in %?`,
    ),
    txt(
      `η = η₁ · η₂ = ${nt(c.a[2], 'de')} · ${nt(c.b[2], 'de')} ${eq(total / 100, 3)} ${nt(total, 'de', 1)}${U}%. Die Wirkungsgrade werden multipliziert, nicht addiert.`,
      `η = η₁ · η₂ = ${nt(c.a[2], 'en')} · ${nt(c.b[2], 'en')} ${eq(total / 100, 3)} ${nt(total, 'en', 1)}${U}%. Efficiencies are multiplied, not added.`,
    ),
    'chain',
    [a, b],
    c.photos,
  );
}

function hydroTask(r: Rand): Body {
  const Q = pick([2, 5, 10, 20], r);
  const h = pick([10, 20, 50, 100], r);
  const P = hydroPower(Q, h) / 1000;
  return number(
    P,
    'kW',
    0.02,
    txt(
      `Durch eine Turbine fallen ${Q}${U}m³ Wasser pro Sekunde aus ${h}${U}m Höhe. Wirkungsgrad ${nt(ETA_HYDRO * 100, 'de', 0)}${U}%, Dichte 1000${U}kg/m³, g = 9,81${U}N/kg. Welche elektrische Leistung in kW entsteht?`,
      `${Q}${U}m³ of water per second fall ${h}${U}m onto a turbine. Efficiency ${nt(ETA_HYDRO * 100, 'en', 0)}${U}%, density 1000${U}kg/m³, g = 9.81${U}N/kg. What electric power in kW is produced?`,
    ),
    txt(
      `P = η·ρ·g·Q·h = 0,85 · 1000 · 9,81 · ${Q} · ${h}${U}W ≈ ${nt(P, 'de', 0)}${U}kW`,
      `P = η·ρ·g·Q·h = 0.85 · 1000 · 9.81 · ${Q} · ${h}${U}W ≈ ${nt(P, 'en', 0)}${U}kW`,
    ),
    'dam',
    [Q, h],
    ['reservoir', 'turbine'],
  );
}

/* ---------------- Begriffsfragen mit Fehlvorstellungen ---------------- */

export interface Concept {
  q: Loc;
  right: Loc;
  wrong: Loc[];
  why: Loc;
  photos: ImageKey[];
}

export const CONCEPTS: readonly Concept[] = [
  {
    q: txt('Zwei gleich schwere Kinder steigen dieselbe Treppe hoch, eines langsam, eines schnell. Wer verrichtet mehr Hubarbeit?', 'Two equally heavy children climb the same stairs, one slowly, one quickly. Who does more work lifting?'),
    right: txt('beide gleich viel', 'both the same'),
    wrong: [txt('das schnelle Kind', 'the quick child'), txt('das langsame Kind', 'the slow child')],
    why: txt('Die Hubarbeit W = m·g·h hängt nur von Masse und Höhe ab. Das schnelle Kind hat die größere Leistung, nicht die größere Arbeit.', 'The work W = m·g·h depends only on mass and height. The quick child has more power, not more work.'),
    photos: ['climber', 'stairs'],
  },
  {
    q: txt('Auf der Stromrechnung stehen „3500 kWh“. Was ist das?', 'The electricity bill shows “3500 kWh”. What is that?'),
    right: txt('eine Energiemenge', 'an amount of energy'),
    wrong: [txt('eine Leistung', 'a power'), txt('eine Leistung pro Stunde', 'a power per hour')],
    why: txt('1 kWh ist die Energie, die ein Gerät mit 1 kW in 1 h umsetzt: 1000 W · 3600 s = 3,6 MJ. „kW pro Stunde“ gibt es hier nicht.', '1 kWh is the energy a 1 kW device converts in 1 h: 1000 W · 3600 s = 3.6 MJ. There is no “kW per hour” here.'),
    photos: ['meter', 'socket'],
  },
  {
    q: txt('Ein Wasserkocher mit 2000 W läuft 3 Minuten, ein Fernseher mit 100 W läuft 1 Stunde. Wer setzt mehr Energie um?', 'A 2000 W kettle runs for 3 minutes, a 100 W TV for 1 hour. Which converts more energy?'),
    right: txt('beide gleich viel', 'both the same'),
    wrong: [txt('der Wasserkocher, er hat mehr Leistung', 'the kettle, it has more power'), txt('der Fernseher, er läuft länger', 'the TV, it runs longer')],
    why: txt('Energie = Leistung · Zeit: 2 kW · 0,05 h = 0,1 kWh und 0,1 kW · 1 h = 0,1 kWh. Mehr Leistung heißt nicht automatisch mehr Energie.', 'Energy = power · time: 2 kW · 0.05 h = 0.1 kWh and 0.1 kW · 1 h = 0.1 kWh. More power does not automatically mean more energy.'),
    photos: ['kettle', 'tv'],
  },
  {
    q: txt('Eine Glühlampe macht nur 5 % der Energie zu Licht. Was geschieht mit dem Rest?', 'An incandescent bulb turns only 5 % of the energy into light. What happens to the rest?'),
    right: txt('er wird Wärme in Lampe und Raum', 'it becomes heat in lamp and room'),
    wrong: [txt('er verschwindet', 'it disappears'), txt('er bleibt in der Leitung gespeichert', 'it stays stored in the wire')],
    why: txt('Energie verschwindet nie. Der Rest wird zu Wärme, die sich im Raum verteilt und kaum noch nutzbar ist: Die Energie wird entwertet.', 'Energy never disappears. The rest becomes heat that spreads through the room and is hardly usable any more: the energy is degraded.'),
    photos: ['bulb', 'ledlamp'],
  },
  {
    q: txt('Ein Gerät hat „700 W“ auf dem Typenschild. Was sagt das aus?', 'A device has “700 W” on its rating plate. What does that tell you?'),
    right: txt('wie viel Energie es je Sekunde umsetzt', 'how much energy it converts per second'),
    wrong: [txt('wie viel Energie es insgesamt braucht', 'how much energy it needs in total'), txt('wie lange es läuft', 'how long it runs')],
    why: txt('Leistung ist Energie je Zeit: 700 W bedeutet 700 J in jeder Sekunde. Die Gesamtenergie hängt zusätzlich von der Laufzeit ab.', 'Power is energy per time: 700 W means 700 J every second. The total energy also depends on the running time.'),
    photos: ['vacuum', 'meter'],
  },
  {
    q: txt('Ein Kran mit doppelt so starkem Motor hebt dieselbe Last auf dieselbe Höhe. Was ändert sich?', 'A crane with a motor twice as powerful lifts the same load to the same height. What changes?'),
    right: txt('nur die Zeit: halb so lang', 'only the time: half as long'),
    wrong: [txt('die Arbeit: doppelt so groß', 'the work: twice as large'), txt('Arbeit und Zeit: beide halbiert', 'work and time: both halved')],
    why: txt('W = m·g·h bleibt gleich; t = W : P wird halbiert. Doppelte Leistung heißt gleiche Arbeit in der halben Zeit.', 'W = m·g·h stays the same; t = W / P is halved. Twice the power means the same work in half the time.'),
    photos: ['crane', 'pallet'],
  },
];

function conceptTask(n: number, r: Rand): Body {
  const c = CONCEPTS[Math.floor((n - 1) / KINDS.length) % CONCEPTS.length]!;
  const choices = shuffle([c.right, ...c.wrong], r);
  return { answer: choices.indexOf(c.right) + 1, unit: '', tol: 0, text: c.q, choices, solution: c.why, sketch: 'frage', values: [], photos: c.photos };
}

const BUILD: Record<TaskKind, (r: Rand, n: number) => Body> = {
  work: workTask,
  time: timeTask,
  power: powerTask,
  cost: costTask,
  ps: psTask,
  fv: fvTask,
  compare: compareTask,
  area: areaTask,
  eta: etaTask,
  chain: chainTask,
  concept: (r, n) => conceptTask(n, r),
  hydro: hydroTask,
};

/** Übungsaufgabe Nummer n (gleiche Nummer → gleiche Aufgabe). */
export function makeTask(n: number): PowerTask {
  const i = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = KINDS[(i - 1) % KINDS.length]!;
  return { kind, level: ADVANCED.has(kind) ? 'advanced' : 'basic', ...BUILD[kind](rng(i), i) };
}

/** Antwort prüfen: null bei unlesbarer Eingabe. */
export function checkTask(task: PowerTask, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const s = input
    .trim()
    .replace(/\s/g, '')
    .replace(',', '.')
    .replace(/[a-zA-Z€%]+$/, '');
  if (!/^\d*\.?\d+$/.test(s)) return null;
  const x = Number(s);
  if (task.tol === 0) return x === task.answer;
  // Geldbeträge werden auf Cent gerundet eingegeben
  if (task.kind === 'cost' && Math.abs(x - task.answer) <= 0.0051) return true;
  return Math.abs(x - task.answer) <= task.tol * Math.abs(task.answer) + 1e-9;
}
