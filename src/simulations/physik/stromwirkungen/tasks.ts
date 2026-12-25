/**
 * Übung: zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer
 * reproduzierbar erzeugt. Die Reihenfolge wechselt zwischen Grundniveau und
 * erhöhtem Niveau. Skizzen und Fotos zeigen nur, was gegeben ist, nie die Lösung.
 */
import {
  bodyCurrent,
  BREAKER,
  cost,
  heat,
  HOME_POWER,
  householdCurrent,
  MAINS,
  platedMass,
  type HomeDevice,
  type Loc,
  type Metal,
} from './model';
import type { ImageKey } from './tiles';

export type TaskKind = 'effect' | 'plate' | 'I' | 'magnet' | 'safety' | 'heat' | 'body' | 'rcd' | 'fuse' | 'ohm' | 'cost' | 'concept';

/** Reihenfolge der Aufgabenarten: abwechselnd Grundniveau und erhöhtes Niveau. */
export const KINDS: readonly TaskKind[] = ['effect', 'plate', 'I', 'magnet', 'safety', 'heat', 'body', 'rcd', 'fuse', 'ohm', 'cost', 'concept'];

export type SketchId = 'frage' | 'geraet' | 'leiste' | 'koerper' | 'galvanik' | 'spulen' | 'leitung' | 'fi' | 'kosten';

export interface CurrentTask {
  kind: TaskKind;
  level: 'basic' | 'advanced';
  text: Loc;
  /** Zahl in `unit` bzw. Nummer der richtigen Antwort (ab 1). */
  answer: number;
  unit: string;
  /** Zulässige relative Abweichung (0 = genau) */
  tol: number;
  choices: Loc[] | null;
  solution: Loc;
  sketch: SketchId;
  /** Beschriftungen der Skizze (nur Gegebenes). */
  labels: Loc[];
  photos: ImageKey[];
}

type Body = Omit<CurrentTask, 'kind' | 'level'>;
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
const de = (x: number, d = 2) => round(x, d).toString().replace('.', ',').replace('-', '−');
const en = (x: number, d = 2) => round(x, d).toString().replace('-', '−');
const fx = (x: number, d: number, lang: 'de' | 'en') => (lang === 'de' ? x.toFixed(d).replace('.', ',') : x.toFixed(d));
/** Beschriftung, die in beiden Sprachen nur aus Zahl und Einheit besteht. */
const num = (x: number, unit: string, d = 2): Loc => txt(`${de(x, d)}\u00a0${unit}`, `${en(x, d)}\u00a0${unit}`);
const N = '\u00a0';

function shuffle<T>(list: readonly T[], r: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const DEVICE: Record<HomeDevice, { name: Loc; art: Loc; photo: ImageKey }> = {
  kocher: { name: txt('Wasserkocher', 'kettle'), art: txt('Ein Wasserkocher', 'A kettle'), photo: 'kettle' },
  foehn: { name: txt('Föhn', 'hair dryer'), art: txt('Ein Föhn', 'A hair dryer'), photo: 'dryer' },
  toaster: { name: txt('Toaster', 'toaster'), art: txt('Ein Toaster', 'A toaster'), photo: 'toaster' },
  heizer: { name: txt('Heizlüfter', 'fan heater'), art: txt('Ein Heizlüfter', 'A fan heater'), photo: 'heater' },
  lampe: { name: txt('LED-Lampe', 'LED lamp'), art: txt('Eine LED-Lampe', 'An LED lamp'), photo: 'led' },
  laden: { name: txt('Ladegerät', 'charger'), art: txt('Ein Ladegerät', 'A charger'), photo: 'charger' },
};

/* ---------------- Wirkungen zuordnen ---------------- */

export const EFFECTS: readonly { q: Loc; kind: 1 | 2 | 3 | 4; photos: ImageKey[] }[] = [
  { q: txt('Ein Toaster bräunt das Brot.', 'A toaster browns the bread.'), kind: 1, photos: ['toaster'] },
  { q: txt('Ein Bügeleisen wird heiß.', 'An iron gets hot.'), kind: 1, photos: ['iron'] },
  { q: txt('Eine LED leuchtet.', 'An LED lights up.'), kind: 2, photos: ['led'] },
  { q: txt('Eine Taschenlampe leuchtet.', 'A torch shines.'), kind: 2, photos: ['torch'] },
  { q: txt('Ein Elektromagnet hebt Schrott.', 'An electromagnet lifts scrap metal.'), kind: 3, photos: ['liftMagnet', 'scrapyard'] },
  { q: txt('Eine Klingel schlägt an.', 'A bell rings.'), kind: 3, photos: ['bell'] },
  { q: txt('Ein Motor dreht einen Propeller.', 'A motor spins a propeller.'), kind: 3, photos: ['motor'] },
  { q: txt('Ein Löffel wird in einem Bad versilbert.', 'A spoon is silver-plated in a bath.'), kind: 4, photos: ['spoon', 'beaker'] },
  { q: txt('Ein Akku wird aufgeladen.', 'A rechargeable battery is being charged.'), kind: 4, photos: ['charger'] },
];

const EFFECT_NAMES: Loc[] = [txt('Wärmewirkung', 'heating effect'), txt('Lichtwirkung', 'lighting effect'), txt('magnetische Wirkung', 'magnetic effect'), txt('chemische Wirkung', 'chemical effect')];

/* ---------------- Schutzmaßnahmen ---------------- */

export const MEASURES: readonly { q: Loc; kind: 1 | 2 | 3 | 4; why: Loc }[] = [
  {
    q: txt('Das Metallgehäuse eines Geräts ist über den grün-gelben Leiter mit der Erde verbunden.', 'The metal casing of a device is connected to earth by the green-yellow wire.'),
    kind: 1,
    why: txt('Schutzleiter: Bei einem Fehler fließt der Strom zur Erde, die Sicherung löst aus.', 'Protective earth: in a fault the current flows to earth and the breaker trips.'),
  },
  {
    q: txt('Ein Schalter vergleicht den hin- und den zurückfließenden Strom und schaltet bei 30 mA Unterschied ab.', 'A switch compares the outgoing and returning current and switches off at a difference of 30 mA.'),
    kind: 2,
    why: txt('FI-Schutzschalter (Fehlerstrom-Schutzschalter).', 'Residual-current device (RCD).'),
  },
  {
    q: txt('Ein dünner Draht schmilzt, wenn zu viel Strom fließt.', 'A thin wire melts when too much current flows.'),
    kind: 3,
    why: txt('Schmelzsicherung.', 'Fuse.'),
  },
  {
    q: txt('Ein Schalter im Sicherungskasten trennt den Stromkreis, wenn mehr als 16 A fließen.', 'A switch in the consumer unit disconnects the circuit when more than 16 A flow.'),
    kind: 3,
    why: txt('Leitungsschutzschalter (Sicherungsautomat) – er arbeitet wie eine Sicherung, die man wieder einschalten kann.', 'Circuit breaker – it works like a fuse that can be switched back on.'),
  },
  {
    q: txt('Das Gerät hat ein Gehäuse aus Kunststoff und trägt das Zeichen aus zwei Quadraten ineinander.', 'The device has a plastic casing and carries the symbol of a square inside a square.'),
    kind: 4,
    why: txt('Schutzisolierung.', 'Double insulation.'),
  },
];

const MEASURE_NAMES: Loc[] = [txt('Schutzleiter', 'protective earth'), txt('FI-Schalter', 'RCD'), txt('Sicherung / Leitungsschutzschalter', 'fuse / circuit breaker'), txt('Schutzisolierung', 'double insulation')];

/* ---------------- Fehlvorstellungen ---------------- */

export interface Concept {
  q: Loc;
  right: Loc;
  wrong: Loc[];
  why: Loc;
  photos: ImageKey[];
}

export const CONCEPTS: readonly Concept[] = [
  {
    q: txt('In einem Stromkreis mit einer Lampe misst man vor und hinter der Lampe die Stromstärke. Was stimmt?', 'In a circuit with a lamp the current is measured before and after the lamp. Which is true?'),
    right: txt('Beide Werte sind gleich groß.', 'Both values are equal.'),
    wrong: [txt('Hinter der Lampe ist sie kleiner, weil Strom verbraucht wurde.', 'It is smaller after the lamp because current was used up.'), txt('Hinter der Lampe fließt kein Strom mehr.', 'No current flows after the lamp.')],
    why: txt('Ladungen gehen nicht verloren. Die Lampe wandelt Energie um, nicht Strom.', 'Charge is not lost. The lamp converts energy, not current.'),
    photos: ['bulb'],
  },
  {
    q: txt('Wovon hängt ab, wie gefährlich ein Stromschlag ist?', 'What determines how dangerous an electric shock is?'),
    right: txt('Von Stromstärke, Dauer und Weg durch den Körper.', 'On current, duration and path through the body.'),
    wrong: [txt('Nur von der Spannung – auf die Stromstärke kommt es nicht an.', 'Only on the voltage – the current does not matter.'), txt('Nur von der Leistung der Stromquelle.', 'Only on the power rating of the source.')],
    why: txt('Die Spannung treibt den Strom, aber entscheidend ist, wie viel Strom wie lange durch Herz und Muskeln fließt. Nasse Haut senkt den Widerstand.', 'The voltage drives the current, but what counts is how much current flows through heart and muscles for how long. Wet skin lowers the resistance.'),
    photos: ['socket'],
  },
  {
    q: txt('Warum passiert einem Vogel auf einer einzelnen Leitung nichts?', 'Why is a bird on a single power line unharmed?'),
    right: txt('Zwischen seinen Füßen liegt fast keine Spannung.', 'There is almost no voltage between its feet.'),
    wrong: [txt('Vögel leiten keinen Strom, sie sind Isolatoren.', 'Birds do not conduct, they are insulators.'), txt('In der Leitung fließt gerade kein Strom, wenn ein Vogel darauf sitzt.', 'No current flows in the line while a bird sits on it.')],
    why: txt('Der Vogel leitet sehr wohl. Aber der kurze Drahtabschnitt zwischen den Füßen hat fast keinen Widerstand, also fällt dort fast keine Spannung ab.', 'The bird does conduct. But the short piece of wire between its feet has almost no resistance, so almost no voltage drops across it.'),
    photos: ['sparrow'],
  },
  {
    q: txt('Zu viele Geräte laufen an einer Steckdosenleiste. Welcher Schalter schützt die Leitung vor Überlast?', 'Too many devices run on one power strip. Which switch protects the cable from overload?'),
    right: txt('Die Sicherung bzw. der Leitungsschutzschalter.', 'The fuse or circuit breaker.'),
    wrong: [txt('Der FI-Schalter.', 'The RCD.'), txt('Der Schutzleiter.', 'The protective earth.')],
    why: txt('Der FI-Schalter vergleicht nur hin- und zurückfließenden Strom. Bei Überlast sind beide gleich groß, er merkt nichts.', 'The RCD only compares outgoing and returning current. In an overload both are equal, so it notices nothing.'),
    photos: ['strip'],
  },
  {
    q: txt('Kann eine 16-A-Sicherung einen Menschen vor einem Stromschlag schützen?', 'Can a 16 A breaker protect a person from an electric shock?'),
    right: txt('Nein. Schon ein Bruchteil von 16 A ist lebensgefährlich, ohne dass sie auslöst.', 'No. A tiny fraction of 16 A is already deadly without tripping it.'),
    wrong: [txt('Ja, sie schaltet ab, sobald ein Mensch den Draht berührt.', 'Yes, it switches off as soon as a person touches the wire.'), txt('Ja, weil sie immer vor dem FI-Schalter auslöst.', 'Yes, because it always trips before the RCD.')],
    why: txt('16 A sind 16 000 mA. Gefährlich wird es schon ab etwa 10 bis 50 mA. Die Sicherung schützt Leitungen, der FI-Schalter schützt Menschen (in vielen Fällen).', '16 A is 16,000 mA. Danger begins at about 10 to 50 mA. The breaker protects cables; the RCD protects people (in many cases).'),
    photos: ['breaker'],
  },
  {
    q: txt('Ein Wasserkocher (2000 W) läuft 3 Minuten am Tag, ein Kühlschrank mit im Mittel 17 W den ganzen Tag. Was stimmt?', 'A kettle (2000 W) runs 3 minutes a day, a fridge averaging 17 W all day. Which is true?'),
    right: txt('Der Kühlschrank braucht an diesem Tag mehr Energie.', 'The fridge uses more energy that day.'),
    wrong: [txt('Der Wasserkocher, weil er viel mehr Watt hat.', 'The kettle, because it has far more watts.'), txt('Beide brauchen gleich viel Energie.', 'Both use the same energy.')],
    why: txt('E = P · t: Kocher 2 kW · 0,05 h = 0,1 kWh, Kühlschrank 0,017 kW · 24 h ≈ 0,41 kWh.', 'E = P · t: kettle 2 kW · 0.05 h = 0.1 kWh, fridge 0.017 kW · 24 h ≈ 0.41 kWh.'),
    photos: ['fridge', 'kettle'],
  },
  {
    q: txt('Jemand erleidet einen Stromunfall und hängt noch an der Leitung. Was tut man zuerst?', 'Someone has an electrical accident and is still touching the wire. What do you do first?'),
    right: txt('Den Strom abschalten (Sicherung, Stecker), dann den Notruf 112 wählen.', 'Switch off the power (breaker, plug), then call the emergency number 112.'),
    wrong: [txt('Die Person sofort am Arm wegziehen.', 'Pull the person away by the arm at once.'), txt('Wasser über die Stelle gießen.', 'Pour water over the spot.')],
    why: txt('Wer die Person anfasst, während Strom fließt, wird selbst durchströmt. Zuerst abschalten, dann helfen und 112 rufen.', 'Anyone touching the person while current flows gets a shock too. Switch off first, then help and call 112.'),
    photos: ['fusebox'],
  },
];

const BUILD: Record<TaskKind, (r: Rand) => Body> = {
  effect: (r) => {
    const e = pick(EFFECTS, r);
    return {
      text: txt(`Welche Wirkung des Stroms wird genutzt? „${e.q.de}“`, `Which effect of current is used? “${e.q.en}”`),
      answer: e.kind,
      unit: '',
      tol: 0,
      choices: EFFECT_NAMES,
      solution: txt(`${EFFECT_NAMES[e.kind - 1]!.de}.`, `${EFFECT_NAMES[e.kind - 1]!.en}.`),
      sketch: 'frage',
      labels: [],
      photos: e.photos,
    };
  },

  plate: (r) => {
    const m = pick(['cu', 'ag', 'ni'] as Metal[], r);
    const I = pick([0.5, 1, 1.5, 2], r);
    const t = pick([20, 30, 45, 60, 90], r);
    const perAh = round(platedMass(1, 60, m), 2);
    const name = { cu: txt('Kupfer', 'copper'), ag: txt('Silber', 'silver'), ni: txt('Nickel', 'nickel') }[m];
    const Ah = (I * t) / 60;
    return {
      text: txt(
        `Ein Werkstück wird ${t}${N}Minuten lang mit ${de(I, 1)}${N}A beschichtet. Pro Amperestunde scheiden sich etwa ${de(perAh)}${N}g ${name.de} ab. Wie viel Gramm sind es?`,
        `A workpiece is plated for ${t}${N}minutes at ${en(I, 1)}${N}A. About ${en(perAh)}${N}g of ${name.en} are deposited per ampere-hour. How many grams is that?`,
      ),
      answer: platedMass(I, t, m),
      unit: 'g',
      tol: 0.03,
      choices: null,
      solution: txt(
        `Ladung ${de(I, 1)}${N}A · ${de(t / 60)}${N}h = ${de(Ah)}${N}Ah; m ≈ ${de(Ah)} · ${de(perAh)}${N}g ≈ ${de(platedMass(I, t, m))}${N}g`,
        `Charge ${en(I, 1)}${N}A · ${en(t / 60)}${N}h = ${en(Ah)}${N}Ah; m ≈ ${en(Ah)} · ${en(perAh)}${N}g ≈ ${en(platedMass(I, t, m))}${N}g`,
      ),
      sketch: 'galvanik',
      labels: [num(I, 'A', 1), num(t, 'min', 0)],
      photos: m === 'cu' ? ['copper', 'key'] : m === 'ag' ? ['silver', 'spoon'] : ['nickel', 'tap'],
    };
  },

  I: (r) => {
    const d = pick(['kocher', 'foehn', 'toaster', 'heizer'] as HomeDevice[], r);
    const I = HOME_POWER[d] / MAINS;
    return {
      text: txt(
        `${DEVICE[d].art.de} hat ${HOME_POWER[d]}${N}W und hängt an ${MAINS}${N}V. Wie groß ist die Stromstärke in A?`,
        `${DEVICE[d].art.en} is rated ${HOME_POWER[d]}${N}W and runs on ${MAINS}${N}V. What is the current in A?`,
      ),
      answer: I,
      unit: 'A',
      tol: 0.03,
      choices: null,
      solution: txt(`I = P : U = ${HOME_POWER[d]}${N}W : ${MAINS}${N}V ≈ ${de(I, 1)}${N}A`, `I = P / U = ${HOME_POWER[d]}${N}W / ${MAINS}${N}V ≈ ${en(I, 1)}${N}A`),
      sketch: 'geraet',
      labels: [num(MAINS, 'V', 0), num(HOME_POWER[d], 'W', 0), txt('I = ?', 'I = ?')],
      photos: [DEVICE[d].photo],
    };
  },

  magnet: (r) => {
    const N1 = pick([200, 300, 400, 500], r);
    const I1 = pick([1, 1.5, 2, 3], r);
    const N2 = pick(
      [600, 800, 1000, 1200].filter((x) => x !== N1 * 2),
      r,
    );
    const I2 = (N1 * I1) / N2;
    return {
      text: txt(
        `Ein Elektromagnet hat ${N1}${N}Windungen und ${de(I1, 1)}${N}A. Ein zweiter, gleich gebauter Magnet hat ${N2}${N}Windungen. Bei welcher Stromstärke in A ist er genauso stark?`,
        `An electromagnet has ${N1}${N}turns and ${en(I1, 1)}${N}A. A second magnet of the same build has ${N2}${N}turns. At what current in A is it just as strong?`,
      ),
      answer: I2,
      unit: 'A',
      tol: 0.03,
      choices: null,
      solution: txt(
        `Gleich stark bei gleichem Produkt aus Windungen und Strom: ${N1} · ${de(I1, 1)}${N}A = ${N2} · I, also I ≈ ${de(I2)}${N}A`,
        `Equally strong for the same product of turns and current: ${N1} · ${en(I1, 1)}${N}A = ${N2} · I, so I ≈ ${en(I2)}${N}A`,
      ),
      sketch: 'spulen',
      labels: [txt(`N = ${N1}`, `N = ${N1}`), num(I1, 'A', 1), txt(`N = ${N2}`, `N = ${N2}`), txt('I = ?', 'I = ?')],
      photos: ['coil', 'liftMagnet'],
    };
  },

  safety: (r) => {
    const m = pick(MEASURES, r);
    return {
      text: txt(`Welche Schutzmaßnahme ist das? „${m.q.de}“`, `Which safety measure is this? “${m.q.en}”`),
      answer: m.kind,
      unit: '',
      tol: 0,
      choices: MEASURE_NAMES,
      solution: m.why,
      sketch: 'frage',
      labels: [],
      photos: ['washer'],
    };
  },

  heat: (r) => {
    const R = pick([0.2, 0.3, 0.5], r);
    const I = pick([8, 10, 12, 16], r);
    const min = pick([2, 5, 10], r);
    const Q = heat(I, R, min * 60) / 1000;
    return {
      text: txt(
        `Eine Zuleitung hat den Widerstand ${de(R)}${N}Ω. ${min}${N}Minuten lang fließen ${I}${N}A. Wie viel Wärme entsteht in der Leitung (in kJ)?`,
        `A supply cable has a resistance of ${en(R)}${N}Ω. A current of ${I}${N}A flows for ${min}${N}minutes. How much heat is produced in the cable (in kJ)?`,
      ),
      answer: Q,
      unit: 'kJ',
      tol: 0.03,
      choices: null,
      solution: txt(
        `Q = R · I² · t = ${de(R)}${N}Ω · (${I}${N}A)² · ${min * 60}${N}s ≈ ${de(Q, 1)}${N}kJ`,
        `Q = R · I² · t = ${en(R)}${N}Ω · (${I}${N}A)² · ${min * 60}${N}s ≈ ${en(Q, 1)}${N}kJ`,
      ),
      sketch: 'leitung',
      labels: [txt(`R = ${de(R)}${N}Ω`, `R = ${en(R)}${N}Ω`), num(I, 'A', 0), num(min, 'min', 0), txt('Q = ?', 'Q = ?')],
      photos: ['cable', 'strip'],
    };
  },

  body: (r) => {
    const U = pick([24, 50, 230], r);
    const wet = r() < 0.5;
    const R = wet ? 1000 : 3000;
    const mA = bodyCurrent(U, wet);
    const tail = U === 24 ? txt(' (Modell; bei kleiner Spannung leitet die Haut in Wirklichkeit schlechter)', ' (model; at low voltage skin really conducts less well)') : mA >= 50 ? txt(' – lebensgefährlich', ' – deadly') : mA >= 10 ? txt(' – Muskelkrampf, gefährlich', ' – muscle cramp, dangerous') : txt('', '');
    return {
      text: txt(
        `Eine Person mit ${wet ? 'nasser' : 'trockener'} Haut (Körperwiderstand etwa ${R}${N}Ω) berührt ${U}${N}V. Wie groß ist der Körperstrom in mA?`,
        `A person with ${wet ? 'wet' : 'dry'} skin (body resistance about ${R}${N}Ω) touches ${U}${N}V. What is the current through the body in mA?`,
      ),
      answer: mA,
      unit: 'mA',
      tol: 0.03,
      choices: null,
      solution: txt(`I = U : R = ${U}${N}V : ${R}${N}Ω ≈ ${de(mA, 0)}${N}mA${tail.de}`, `I = U / R = ${U}${N}V / ${R}${N}Ω ≈ ${en(mA, 0)}${N}mA${tail.en}`),
      sketch: 'koerper',
      labels: [num(U, 'V', 0), num(R, 'Ω', 0), txt('I = ?', 'I = ?')],
      photos: U === 230 ? ['socket'] : U === 24 ? ['supply'] : ['cable'],
    };
  },

  rcd: (r) => {
    const load = pick([2, 3, 4, 5], r);
    const diff = pick([5, 10, 45, 80, 115], r);
    const L = load + diff / 1000;
    const trips = diff >= 30;
    return {
      text: txt(
        `Ein FI-Schalter misst: Im Außenleiter fließen ${fx(L, 3, 'de')}${N}A hin, im Neutralleiter ${fx(load, 3, 'de')}${N}A zurück. Wie groß ist der Fehlerstrom in mA?`,
        `An RCD measures ${fx(L, 3, 'en')}${N}A in the live conductor and ${fx(load, 3, 'en')}${N}A returning in the neutral. What is the residual current in mA?`,
      ),
      answer: diff,
      unit: 'mA',
      tol: 0.01,
      choices: null,
      solution: txt(
        `ΔI = ${fx(L, 3, 'de')}${N}A − ${fx(load, 3, 'de')}${N}A = ${diff}${N}mA. ${trips ? 'Mindestens 30 mA: Der FI schaltet ab.' : 'Unter 30 mA: Ein 30-mA-FI muss noch nicht abschalten.'}`,
        `ΔI = ${fx(L, 3, 'en')}${N}A − ${fx(load, 3, 'en')}${N}A = ${diff}${N}mA. ${trips ? 'At least 30 mA: the RCD trips.' : 'Below 30 mA: a 30 mA RCD need not trip yet.'}`,
      ),
      sketch: 'fi',
      labels: [txt(`${fx(L, 3, 'de')}${N}A`, `${fx(L, 3, 'en')}${N}A`), txt(`${fx(load, 3, 'de')}${N}A`, `${fx(load, 3, 'en')}${N}A`)],
      photos: ['rcd'],
    };
  },

  fuse: (r) => {
    const a = pick(['kocher', 'heizer'] as HomeDevice[], r);
    const b = pick(['foehn', 'toaster'] as HomeDevice[], r);
    const c = pick((['toaster', 'lampe', 'laden'] as HomeDevice[]).filter((x) => x !== b), r);
    const list = [a, b, c];
    const P = list.reduce((s, d) => s + HOME_POWER[d], 0);
    const I = householdCurrent(list);
    const trips = I > BREAKER;
    return {
      text: txt(
        `An einer Mehrfachsteckdose (Stromkreis mit ${BREAKER}-A-Sicherung) laufen ${DEVICE[a].name.de} (${HOME_POWER[a]}${N}W), ${DEVICE[b].name.de} (${HOME_POWER[b]}${N}W) und ${DEVICE[c].name.de} (${HOME_POWER[c]}${N}W). Löst die Sicherung aus?`,
        `A power strip (circuit with a ${BREAKER}${N}A breaker) runs a ${DEVICE[a].name.en} (${HOME_POWER[a]}${N}W), a ${DEVICE[b].name.en} (${HOME_POWER[b]}${N}W) and a ${DEVICE[c].name.en} (${HOME_POWER[c]}${N}W). Does the breaker trip?`,
      ),
      answer: trips ? 1 : 2,
      unit: '',
      tol: 0,
      choices: [txt('ja', 'yes'), txt('nein', 'no')],
      solution: txt(
        `I = ${P}${N}W : ${MAINS}${N}V ≈ ${de(I, 1)}${N}A – ${trips ? 'mehr' : 'weniger'} als ${BREAKER}${N}A.`,
        `I = ${P}${N}W / ${MAINS}${N}V ≈ ${en(I, 1)}${N}A – ${trips ? 'more' : 'less'} than ${BREAKER}${N}A.`,
      ),
      sketch: 'leiste',
      labels: list.map((d) => num(HOME_POWER[d], 'W', 0)),
      photos: [DEVICE[a].photo, DEVICE[b].photo, DEVICE[c].photo],
    };
  },

  ohm: (r) => {
    const P = pick([500, 1000, 1500, 2000], r);
    const I = P / MAINS;
    const R = MAINS / I;
    return {
      text: txt(
        `Ein Heizgerät hat bei ${MAINS}${N}V die Leistung ${P}${N}W. Wie groß ist sein Widerstand in Ω?`,
        `A heater is rated ${P}${N}W at ${MAINS}${N}V. What is its resistance in Ω?`,
      ),
      answer: R,
      unit: 'Ω',
      tol: 0.03,
      choices: null,
      solution: txt(
        `I = P : U ≈ ${de(I)}${N}A, dann R = U : I ≈ ${de(R, 1)}${N}Ω`,
        `I = P / U ≈ ${en(I)}${N}A, then R = U / I ≈ ${en(R, 1)}${N}Ω`,
      ),
      sketch: 'geraet',
      labels: [num(MAINS, 'V', 0), num(P, 'W', 0), txt('R = ?', 'R = ?')],
      photos: ['immersion', 'heater'],
    };
  },

  cost: (r) => {
    const d = pick(['kocher', 'heizer', 'foehn'] as HomeDevice[], r);
    const h = pick([0.5, 1, 2, 3], r);
    const c = cost(HOME_POWER[d], h);
    const E = (HOME_POWER[d] / 1000) * h;
    const hours = h === 1 ? txt('eine Stunde', 'for one hour') : txt(`${de(h, 1)}${N}Stunden`, `for ${en(h, 1)}${N}hours`);
    return {
      text: txt(
        `${DEVICE[d].art.de} (${HOME_POWER[d]}${N}W) läuft ${hours.de}. Was kostet das in Euro bei 0,35${N}€ pro kWh?`,
        `${DEVICE[d].art.en} (${HOME_POWER[d]}${N}W) runs ${hours.en}. What does that cost in euros at €0.35 per kWh?`,
      ),
      answer: c,
      unit: '€',
      tol: 0.03,
      choices: null,
      solution: txt(
        `E = P · t = ${de(HOME_POWER[d] / 1000, 1)}${N}kW · ${de(h, 1)}${N}h = ${de(E)}${N}kWh; Kosten ≈ ${de(c)}${N}€`,
        `E = P · t = ${en(HOME_POWER[d] / 1000, 1)}${N}kW · ${en(h, 1)}${N}h = ${en(E)}${N}kWh; cost ≈ €${en(c)}`,
      ),
      sketch: 'kosten',
      labels: [num(HOME_POWER[d], 'W', 0), num(h, 'h', 1), txt(`0,35${N}€/kWh`, `€0.35/kWh`)],
      photos: [DEVICE[d].photo, 'meter'],
    };
  },

  concept: (r) => {
    const c = pick(CONCEPTS, r);
    const opts = shuffle([c.right, ...c.wrong], r);
    return {
      text: c.q,
      answer: opts.indexOf(c.right) + 1,
      unit: '',
      tol: 0,
      choices: opts,
      solution: txt(`${c.right.de} ${c.why.de}`, `${c.right.en} ${c.why.en}`),
      sketch: 'frage',
      labels: [],
      photos: c.photos,
    };
  },
};

const BASIC: ReadonlySet<TaskKind> = new Set(['effect', 'I', 'safety', 'body', 'fuse', 'cost']);

export const MAX_TASK = 999;

/** Übungsaufgabe Nummer n (1–999; andere Werte werden eingegrenzt). */
export function makeTask(n: number): CurrentTask {
  const no = Number.isFinite(n) ? Math.min(MAX_TASK, Math.max(1, Math.round(n))) : 1;
  const kind = KINDS[(no - 1) % KINDS.length]!;
  return { kind, level: BASIC.has(kind) ? 'basic' : 'advanced', ...BUILD[kind](rng(no * 73 + 41)) };
}

export function checkTask(task: CurrentTask, input: string): boolean | null {
  const s = input
    .trim()
    .replace(/\s/g, '')
    .replace(',', '.')
    .replace(/[a-zA-ZΩ€]+$/, '');
  if (!/^\d*\.?\d+$/.test(s)) return null;
  const x = Number(s);
  if (task.tol === 0) return x === task.answer;
  return Math.abs(x - task.answer) <= task.tol * Math.abs(task.answer) + 1e-9;
}
