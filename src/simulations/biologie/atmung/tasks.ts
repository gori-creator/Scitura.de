/**
 * Übungsaufgaben „Atmung und Lunge“: sieben Arten je Niveau, zusammen vierzehn.
 * Zahlen, Bilder und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { DEAD, perDay, STATIONS, type StationId } from './model';
import { STRINGS, type TextKey } from './strings';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'ordnen' | 'station' | 'muskel' | 'amv' | 'gas' | 'aussage' | 'glocke' | 'tag' | 'o2' | 'blaeschenluft' | 'volumen' | 'kurve' | 'diffusion' | 'faktor';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['ordnen', 'station', 'muskel', 'amv', 'gas', 'aussage', 'glocke'],
  erhoeht: ['tag', 'o2', 'blaeschenluft', 'volumen', 'kurve', 'diffusion', 'faktor'],
};

export type GlockePart = 'rohr' | 'ballon' | 'glocke' | 'haut';
export const GLOCKE_PARTS: readonly GlockePart[] = ['rohr', 'ballon', 'glocke', 'haut'];
export type VolumeId = 'azv' | 'irv' | 'erv' | 'rv';

export type TaskFigure =
  | { type: 'liste'; items: readonly StationId[] }
  | { type: 'station'; station: number }
  | { type: 'glocke'; part: GlockePart }
  | { type: 'brust' }
  | { type: 'spiro'; letters: readonly VolumeId[] }
  | { type: 'blase' };

export interface BreathTask {
  n: number;
  level: Level;
  kind: TaskKind;
  question: Loc;
  choices: Loc[] | null;
  /** Nummer der richtigen Antwort (ab 1) oder Zahlenwert */
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
  figure?: TaskFigure;
  /** Ausgangswerte, mit denen Tests die Lösung nachrechnen */
  data: Record<string, number | string>;
}

const L = (de: string, en: string): Loc => ({ de, en });
const T = (k: TextKey): Loc => ({ de: STRINGS.de[k]!, en: STRINGS.en[k]! });
type Rand = () => number;
const pick = <A>(r: Rand, a: readonly A[]): A => a[Math.floor(r() * a.length) % a.length]!;

function mix<A>(r: Rand, items: readonly A[]): A[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Zahl in beiden Sprachen, ohne überflüssige Nullen */
export function num(x: number, lang: 'de' | 'en', digits = 2): string {
  const s = String(Number(x.toFixed(digits))).replace('-', '−');
  return lang === 'de' ? s.replace('.', ',') : s;
}
/** große ganze Zahl mit schmalem Leerzeichen als Trennung */
const big = (x: number): string => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ' ');

interface Choice {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}

const MUSCLE: readonly Choice[] = [
  {
    q: L('Was passiert beim Einatmen mit dem Zwerchfell?', 'What happens to the diaphragm when you breathe in?'),
    right: L('Es zieht sich zusammen und wird flacher.', 'It contracts and becomes flatter.'),
    wrong: [L('Es erschlafft und wölbt sich nach oben.', 'It relaxes and bulges upwards.'), L('Es bleibt still und hält nur die Lunge.', 'It stays still and only holds the lungs.'), L('Es dehnt sich und drückt Luft hinein.', 'It stretches and pushes air inwards.')],
    why: L('Das Zwerchfell ist ein Muskel. Zieht es sich zusammen, wird die Kuppel flacher und der Brustraum größer.', 'The diaphragm is a muscle. When it contracts, the dome flattens and the chest space gets bigger.'),
  },
  {
    q: L('Warum strömt beim Einatmen Luft in die Lunge?', 'Why does air flow into the lungs when you breathe in?'),
    right: L('Der Druck in der Lunge ist kleiner als außen.', 'The pressure in the lungs is lower than outside.'),
    wrong: [L('Die Lunge hat eigene Muskeln und saugt selbst.', 'The lungs have their own muscles and suck.'), L('Der Druck in der Lunge ist größer als außen.', 'The pressure in the lungs is higher than outside.'), L('Das Herz zieht die Luft in die Lunge hinein.', 'The heart pulls the air into the lungs itself.')],
    why: L('Der Brustraum wird größer, der Druck sinkt ein wenig. Luft strömt von selbst zum niedrigeren Druck.', 'The chest space gets bigger and the pressure drops a little. Air flows to the lower pressure.'),
  },
  {
    q: L('Wie heben sich beim Brustatmen die Rippen?', 'How are the ribs lifted in chest breathing?'),
    right: L('Die Zwischenrippenmuskeln ziehen sie hoch.', 'The intercostal muscles pull them up.'),
    wrong: [L('Die einströmende Luft drückt sie nach oben.', 'The incoming air pushes them upwards.'), L('Die Lunge wird größer und schiebt sie weg.', 'The lungs get bigger and push them away.'), L('Das Herz schlägt stärker und hebt sie an.', 'The heart beats harder and lifts them.')],
    why: L('Erst heben Muskeln die Rippen, dann strömt Luft ein. Nicht umgekehrt.', 'First muscles lift the ribs, then air flows in. Not the other way round.'),
  },
];

const GAS: readonly Choice[] = [
  {
    q: L('Wie viel Sauerstoff enthält die ausgeatmete Luft etwa?', 'About how much oxygen does exhaled air contain?'),
    right: L('etwa 17 %', 'about 17%'),
    wrong: [L('etwa 0 %', 'about 0%'), L('etwa 4 %', 'about 4%'), L('etwa 78 %', 'about 78%')],
    why: L('Von 21 % bleiben etwa 17 %. Der Körper nimmt nur einen Teil auf.', 'Of 21% about 17% remain. The body takes up only part of it.'),
  },
  {
    q: L('Welcher Anteil bleibt beim Atmen gleich?', 'Which share stays the same when you breathe?'),
    right: L('der Stickstoff', 'the nitrogen'),
    wrong: [L('der Sauerstoff', 'the oxygen'), L('der Wasserdampf', 'the water vapour'), L('das Kohlenstoffdioxid', 'the carbon dioxide')],
    why: L('Stickstoff wird nicht verbraucht: etwa 78 % rein und 78 % raus.', 'Nitrogen is not used up: about 78% in and 78% out.'),
  },
  {
    q: L('Wie viel Kohlenstoffdioxid enthält die Ausatemluft etwa?', 'About how much carbon dioxide does exhaled air contain?'),
    right: L('etwa 4 %', 'about 4%'),
    wrong: [L('etwa 17 %', 'about 17%'), L('etwa 21 %', 'about 21%'), L('etwa 78 %', 'about 78%')],
    why: L('Die eingeatmete Luft enthält nur 0,04 %, die ausgeatmete etwa 4 %.', 'Inhaled air contains only 0.04%, exhaled air about 4%.'),
  },
];

const RIGHT: readonly Loc[] = [
  L('Nach dem Ausatmen bleibt noch Luft in der Lunge.', 'After breathing out, air stays in the lungs.'),
  L('Die Ausatemluft enthält noch viel Sauerstoff.', 'Exhaled air still contains a lot of oxygen.'),
  L('Zum Atmen braucht die Lunge Muskeln außerhalb.', 'To breathe, the lungs need muscles outside.'),
  L('Die Nase wärmt und befeuchtet die Atemluft.', 'The nose warms and moistens the breathed air.'),
  L('Flimmerhärchen schieben Schleim nach oben.', 'Cilia push mucus upwards in the airways.'),
];
const WRONG: readonly Loc[] = [
  L('Die Lunge bläst sich mit eigenen Muskeln auf.', 'The lungs blow themselves up with own muscles.'),
  L('Wir atmen reines Kohlenstoffdioxid wieder aus.', 'We breathe out pure carbon dioxide again.'),
  L('Nach dem Ausatmen ist die Lunge völlig leer.', 'After breathing out the lungs are completely empty.'),
  L('Die Luft hebt beim Einatmen erst den Brustkorb.', 'The air lifts the chest first when you breathe in.'),
  L('Die Luftröhre ist ein weicher Schlauch ohne Halt.', 'The windpipe is a soft tube without any support.'),
  L('Sauerstoff wird aktiv ins Blut gepumpt.', 'Oxygen is actively pumped into the blood.'),
];

const DIFF: readonly Choice[] = [
  {
    q: L('Warum wandert Sauerstoff aus dem Bläschen ins Blut?', 'Why does oxygen move from the air sac into the blood?'),
    right: L('Im Bläschen ist mehr Sauerstoff als im Blut.', 'There is more oxygen in the air sac than in blood.'),
    wrong: [L('Die Wand pumpt Sauerstoff aktiv hinüber.', 'The wall actively pumps the oxygen across.'), L('Das Blut saugt ihn an, weil es dünner ist.', 'The blood sucks it in because it is thinner.'), L('Die Einatmung presst ihn durch die Wand.', 'Breathing in pushes it through the wall.')],
    why: L('Diffusion: Netto wandern Teilchen von viel nach wenig. Ankommendes Blut hat etwa 40 mmHg O₂, das Bläschen 100.', 'Diffusion: the net movement goes from much to little. Arriving blood has about 40 mmHg O₂, the air sac 100.'),
  },
  {
    q: L('Warum geht Kohlenstoffdioxid vom Blut in die Luft?', 'Why does carbon dioxide go from blood into air?'),
    right: L('Im Blut ist sein Druck höher als im Bläschen.', 'Its pressure is higher in blood than in the sac.'),
    wrong: [L('Die Lunge holt es mit Muskeln aus dem Blut.', 'The lungs pull it out with their muscles.'), L('Es ist schwerer und sinkt durch die Wand ab.', 'It is heavier and sinks down through the wall.'), L('Sauerstoff schiebt es mit Gewalt nach außen.', 'Oxygen pushes it out with force.')],
    why: L('Im ankommenden Blut sind es etwa 46 mmHg, im Bläschen 40. So wandert netto CO₂ in die Luft.', 'Arriving blood has about 46 mmHg, the air sac 40. So on balance CO₂ moves into the air.'),
  },
  {
    q: L('Was macht den Gasaustausch in der Lunge so schnell?', 'What makes gas exchange in the lungs so fast?'),
    right: L('Die Fläche ist groß und die Wand sehr dünn.', 'The surface is large and the wall very thin.'),
    wrong: [L('Die Fläche ist klein und die Wand sehr dick.', 'The surface is small and the wall very thick.'), L('Die Luft wird in der Lunge stark erhitzt.', 'The air is strongly heated in the lungs.'), L('Das Blut steht in den Bläschen lange still.', 'The blood stands still in the air sacs.')],
    why: L('Etwa 100 m² Fläche und eine Wand unter 0,001 mm: Das sind kurze Wege und viel Platz.', 'About 100 m² of surface and a wall under 0.001 mm: short paths and lots of room.'),
  },
];

/** Volumina (in L) für die Rechenaufgabe */
export const VOLUME_DATA = { irv: [2.6, 2.8, 3.0, 3.2], erv: [1.0, 1.1, 1.3], rv: [1.1, 1.2, 1.4] } as const;

export function makeTask(n: number, level: Level): BreathTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 53 : 6011));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: BreathTask['data'] = {}, figure?: TaskFigure): BreathTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const numeric = (question: Loc, answer: number, tol: number, unit: string, solution: Loc, data: BreathTask['data'], figure?: TaskFigure): BreathTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data, figure });
  const from = (list: readonly Choice[], figure?: TaskFigure): BreathTask => {
    const i = round % list.length;
    const c = list[i]!;
    return choice(c.q, c.right, c.wrong, c.why, { item: i }, figure);
  };
  switch (kind) {
    case 'ordnen': {
      const s = Math.floor(r() * (STATIONS.length - 3));
      const next = STATIONS.slice(s, s + 4);
      let items = mix(r, next);
      if (items.join() === next.join()) items = [...items].reverse();
      const digits = next.map((x) => items.indexOf(x) + 1).join('');
      // Das Beispiel in der Frage darf nie die Lösung sein
      const example = digits === '2143' ? '3142' : '2143';
      const way = (lang: 'de' | 'en') => next.map((x) => STRINGS[lang][`st_${x}`]).join(' → ');
      return numeric(
        L(`Ordne den Weg beim Einatmen. Gib die vier Ziffern in der Reihenfolge ein, in der die Luft ankommt (z. B. ${example}).`, `Put the way of the inhaled air in order. Enter the four digits in the order in which the air arrives (e.g. ${example}).`),
        Number(digits),
        0,
        '',
        L(`${way('de')}. Also ${digits}.`, `${way('en')}. So ${digits}.`),
        { start: s, items: items.join() },
        { type: 'liste', items },
      );
    }
    case 'station': {
      const i = (round + 3) % STATIONS.length;
      const id = STATIONS[i]!;
      const others = mix(r, STATIONS.filter((x) => x !== id)).slice(0, 3);
      return choice(L('Welche Station ist mit dem Fragezeichen markiert?', 'Which station is marked with the question mark?'), T(`st_${id}`), others.map((x) => T(`st_${x}`)), T(`w_${id}`), { i }, { type: 'station', station: i });
    }
    case 'muskel':
      return from(MUSCLE, { type: 'brust' });
    case 'amv': {
      const f = pick(r, [12, 14, 15, 16, 18, 20] as const);
      const v = pick(r, [0.4, 0.5, 0.6] as const);
      const a = f * v;
      return numeric(
        L(`Jemand atmet ${f}-mal pro Minute, jeder Atemzug hat ${num(v, 'de')} L. Wie viele Liter sind das pro Minute?`, `Someone takes ${f} breaths per minute, each of ${num(v, 'en')} L. How many litres is that per minute?`),
        a,
        0.051,
        'L/min',
        L(`${f} · ${num(v, 'de')} L = ${num(a, 'de')} L pro Minute. Das ist das Atemminutenvolumen.`, `${f} · ${num(v, 'en')} L = ${num(a, 'en')} L per minute. This is the breathing volume per minute.`),
        { f, v },
      );
    }
    case 'gas':
      return from(GAS);
    case 'aussage': {
      const right = RIGHT[(round + 1) % RIGHT.length]!;
      return choice(L('Welche Aussage stimmt?', 'Which statement is correct?'), right, mix(r, WRONG).slice(0, 3), L(`Richtig ist: ${right.de}`, `Correct: ${right.en}`), { right: right.de });
    }
    case 'glocke': {
      const i = (round + 1) % GLOCKE_PARTS.length;
      const part = GLOCKE_PARTS[i]!;
      const name: Record<GlockePart, Loc> = {
        rohr: L('die Luftröhre', 'the windpipe'),
        ballon: L('die Lungenflügel', 'the lungs'),
        glocke: L('den Brustkorb', 'the chest wall'),
        haut: L('das Zwerchfell', 'the diaphragm'),
      };
      const why: Record<GlockePart, Loc> = {
        rohr: L('Durch das Rohr gelangt Luft in die Ballons wie durch die Luftröhre in die Lunge.', 'Air reaches the balloons through the tube, like through the windpipe into the lungs.'),
        ballon: L('Die Ballons stehen für die Lungenflügel. Sie haben selbst keine Muskeln.', 'The balloons stand for the lungs. They have no muscles of their own.'),
        glocke: L('Die Glocke umschließt den Raum wie der Brustkorb. Anders als er ist sie aber starr.', 'The jar encloses the space like the chest wall. Unlike the chest it is rigid.'),
        haut: L('Zieht man die Gummihaut nach unten, wird der Raum größer wie beim Zwerchfell.', 'Pulling the rubber sheet down makes the space bigger, like the diaphragm.'),
      };
      return choice(L('Wofür steht der mit „?“ markierte Teil des Glockenmodells?', 'What does the part marked “?” of the bell jar model stand for?'), name[part], GLOCKE_PARTS.filter((x) => x !== part).map((x) => name[x]), why[part], { part }, { type: 'glocke', part });
    }
    case 'tag': {
      const m = pick(r, [6, 7, 8, 9] as const);
      const a = perDay(m);
      return numeric(
        L(`Ein Mensch atmet in Ruhe ${m} L Luft pro Minute. Wie viele Liter sind das an einem Tag?`, `A person at rest breathes ${m} L of air per minute. How many litres is that in one day?`),
        a,
        0.5,
        'L',
        L(`Ein Tag hat 24 · 60 = 1440 Minuten: ${m} L · 1440 = ${big(a)} L.`, `One day has 24 · 60 = 1440 minutes: ${m} L · 1440 = ${big(a)} L.`),
        { m },
      );
    }
    case 'o2': {
      const m = pick(r, [6, 7, 8, 10] as const);
      const a = (m * 4) / 100;
      return numeric(
        L(`Atemminutenvolumen ${m} L. Eingeatmet: 21 % Sauerstoff, ausgeatmet: 17 %. Wie viele Liter Sauerstoff nimmt der Körper pro Minute auf?`, `Breathing volume ${m} L per minute. Inhaled: 21% oxygen, exhaled: 17%. How many litres of oxygen does the body take up per minute?`),
        a,
        0.0051,
        'L/min',
        L(`21 % − 17 % = 4 %. 4 % von ${m} L sind ${num(a, 'de')} L pro Minute.`, `21% − 17% = 4%. 4% of ${m} L is ${num(a, 'en')} L per minute.`),
        { m },
      );
    }
    case 'blaeschenluft': {
      const f = pick(r, [12, 14, 15, 16] as const);
      const v = pick(r, [0.4, 0.5, 0.6] as const);
      const a = f * (v - DEAD);
      return numeric(
        L(`${f} Atemzüge pro Minute mit je ${num(v, 'de')} L. Je Atemzug bleiben 0,15 L in den Atemwegen. Wie viele Liter erreichen pro Minute die Bläschen?`, `${f} breaths per minute of ${num(v, 'en')} L each. With each breath 0.15 L stays in the airways. How many litres reach the air sacs per minute?`),
        a,
        0.051,
        'L/min',
        L(`Je Atemzug: ${num(v, 'de')} L − 0,15 L = ${num(v - DEAD, 'de')} L. Mal ${f} = ${num(a, 'de')} L pro Minute.`, `Per breath: ${num(v, 'en')} L − 0.15 L = ${num(v - DEAD, 'en')} L. Times ${f} = ${num(a, 'en')} L per minute.`),
        { f, v },
      );
    }
    case 'volumen': {
      const irv = pick(r, VOLUME_DATA.irv);
      const erv = pick(r, VOLUME_DATA.erv);
      const rv = pick(r, VOLUME_DATA.rv);
      const vt = 0.5;
      const vk = irv + erv + vt;
      const what = round % 3;
      if (what === 0)
        return numeric(
          L(`Atemzugvolumen 0,5 L, Einatemreserve ${num(irv, 'de')} L, Ausatemreserve ${num(erv, 'de')} L. Wie groß ist die Vitalkapazität?`, `Tidal volume 0.5 L, inspiratory reserve ${num(irv, 'en')} L, expiratory reserve ${num(erv, 'en')} L. How large is the vital capacity?`),
          vk,
          0.051,
          'L',
          L(`${num(irv, 'de')} L + 0,5 L + ${num(erv, 'de')} L = ${num(vk, 'de')} L.`, `${num(irv, 'en')} L + 0.5 L + ${num(erv, 'en')} L = ${num(vk, 'en')} L.`),
          { what, irv, erv, rv },
        );
      if (what === 1)
        return numeric(
          L(`Vitalkapazität ${num(vk, 'de')} L, Restvolumen ${num(rv, 'de')} L. Wie viel Luft fasst die Lunge höchstens?`, `Vital capacity ${num(vk, 'en')} L, residual volume ${num(rv, 'en')} L. How much air can the lungs hold at most?`),
          vk + rv,
          0.051,
          'L',
          L(`${num(vk, 'de')} L + ${num(rv, 'de')} L = ${num(vk + rv, 'de')} L. Das Restvolumen kann man nicht ausatmen.`, `${num(vk, 'en')} L + ${num(rv, 'en')} L = ${num(vk + rv, 'en')} L. The residual volume cannot be breathed out.`),
          { what, irv, erv, rv },
        );
      return numeric(
        L(`Vitalkapazität ${num(vk, 'de')} L, Atemzugvolumen 0,5 L, Ausatemreserve ${num(erv, 'de')} L. Wie groß ist die Einatemreserve?`, `Vital capacity ${num(vk, 'en')} L, tidal volume 0.5 L, expiratory reserve ${num(erv, 'en')} L. How large is the inspiratory reserve?`),
        irv,
        0.051,
        'L',
        L(`${num(vk, 'de')} L − 0,5 L − ${num(erv, 'de')} L = ${num(irv, 'de')} L.`, `${num(vk, 'en')} L − 0.5 L − ${num(erv, 'en')} L = ${num(irv, 'en')} L.`),
        { what, irv, erv, rv },
      );
    }
    case 'kurve': {
      const ids: VolumeId[] = ['azv', 'irv', 'erv', 'rv'];
      const want = ids[(round + 1) % 4]!;
      const letters = mix(r, ids);
      const name: Record<VolumeId, Loc> = { azv: T('vAzv'), irv: T('vIrv'), erv: T('vErv'), rv: T('vRv') };
      const why: Record<VolumeId, Loc> = {
        azv: L('Die kleinen Wellen zeigen das ruhige Atmen. Ihre Höhe ist das Atemzugvolumen.', 'The small waves show calm breathing. Their height is the tidal volume.'),
        irv: L('Die Einatemreserve liegt über den ruhigen Wellen bis zum höchsten Punkt.', 'The inspiratory reserve lies above the calm waves up to the highest point.'),
        erv: L('Die Ausatemreserve liegt unter den ruhigen Wellen bis zum tiefsten Punkt.', 'The expiratory reserve lies below the calm waves down to the lowest point.'),
        rv: L('Unter dem tiefsten Punkt bleibt das Restvolumen. Man kann es nicht ausatmen.', 'Below the lowest point the residual volume remains. It cannot be breathed out.'),
      };
      const all = ['A', 'B', 'C', 'D'].map((x) => L(x, x));
      return { ...base, question: L(`Welcher Buchstabe zeigt ${want === 'irv' || want === 'erv' ? 'die' : 'das'} ${name[want].de}?`, `Which letter shows the ${name[want].en}?`), choices: all, answer: letters.indexOf(want) + 1, tol: 0, solution: why[want], data: { want, letters: letters.join() }, figure: { type: 'spiro', letters } };
    }
    case 'diffusion':
      return from(DIFF, { type: 'blase' });
    case 'faktor': {
      const f = pick(r, [30, 35, 40] as const);
      const v = pick(r, [1.5, 2, 2.5] as const);
      const a = (f * v) / 7;
      return numeric(
        L(`In Ruhe: 14 Atemzüge mit je 0,5 L. Beim Sport: ${f} Atemzüge mit je ${num(v, 'de')} L. Auf das Wievielfache steigt das Atemminutenvolumen (eine Stelle nach dem Komma)?`, `At rest: 14 breaths of 0.5 L. During exercise: ${f} breaths of ${num(v, 'en')} L. By what factor does the volume per minute rise (one decimal place)?`),
        a,
        0.06,
        '',
        L(`Ruhe: 14 · 0,5 L = 7 L. Sport: ${f} · ${num(v, 'de')} L = ${num(f * v, 'de')} L. Verhältnis ≈ ${num(a, 'de', 1)}.`, `Rest: 14 · 0.5 L = 7 L. Exercise: ${f} · ${num(v, 'en')} L = ${num(f * v, 'en')} L. Ratio ≈ ${num(a, 'en', 1)}.`),
        { f, v },
      );
    }
  }
}

/** Prüft eine Eingabe; null = keine Zahl. Tausendertrennung und Einheiten sind erlaubt. */
export function checkTask(task: BreathTask, raw: string): boolean | null {
  const s = joinThousands(raw, task.answer)
    .trim()
    .replace(/\s*(%|L\/min|L|s)$/i, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return task.choices ? x === task.answer : Math.abs(x - task.answer) <= task.tol + 1e-9;
}
