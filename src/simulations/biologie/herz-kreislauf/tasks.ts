/**
 * Übungsaufgaben „Herz und Blutkreislauf“: sechs Arten je Niveau, zusammen zwölf.
 * Zahlen, Bilder und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { PHASES, phaseStarts, STATIONS, type Phase, type StationId, type VesselId } from './model';
import { STRINGS, type TextKey } from './strings';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'ordnen' | 'teil' | 'hmv' | 'gefaess' | 'aussage' | 'dauer' | 'phase' | 'tag' | 'auswurf' | 'kurve' | 'sport' | 'deutung';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['ordnen', 'teil', 'hmv', 'gefaess', 'aussage', 'dauer'],
  erhoeht: ['phase', 'tag', 'auswurf', 'kurve', 'sport', 'deutung'],
};

export type PartId = 'hohlvene' | 'rv' | 'rk' | 'lungenarterie' | 'lungenvenen' | 'lvh' | 'lka' | 'aorta';
export type TaskFigure =
  | { type: 'liste'; start: StationId; items: readonly StationId[] }
  | { type: 'teil'; part: PartId }
  | { type: 'phase'; x: number }
  | { type: 'quer'; kind: VesselId }
  | { type: 'kurve' };

export interface HeartTask {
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

const PARTS: Record<PartId, { name: Loc; why: Loc }> = {
  hohlvene: { name: L('Hohlvene', 'vena cava'), why: L('Die Hohlvenen bringen sauerstoffarmes Blut aus dem Körper zum rechten Vorhof.', 'The venae cavae bring oxygen-poor blood from the body to the right atrium.') },
  rv: { name: L('rechter Vorhof', 'right atrium'), why: L('Rechts und links gelten aus Sicht der Person. Der rechte Vorhof liegt im Bild oben links.', 'Right and left are seen from the person’s point of view. The right atrium is at the top left of the picture.') },
  rk: { name: L('rechte Kammer', 'right ventricle'), why: L('Die rechte Kammer liegt im Bild links und pumpt Blut in die Lungenarterie.', 'The right ventricle is on the left of the picture and pumps blood into the pulmonary artery.') },
  lungenarterie: { name: L('Lungenarterie', 'pulmonary artery'), why: L('Sie führt sauerstoffarmes Blut vom Herzen weg zur Lunge.', 'It carries oxygen-poor blood away from the heart to the lungs.') },
  lungenvenen: { name: L('Lungenvene', 'pulmonary vein'), why: L('Sie bringt sauerstoffreiches Blut von der Lunge zum linken Vorhof.', 'It brings oxygen-rich blood from the lungs to the left atrium.') },
  lvh: { name: L('linker Vorhof', 'left atrium'), why: L('Der linke Vorhof liegt im Bild oben rechts und nimmt das Blut aus der Lunge auf.', 'The left atrium is at the top right of the picture and receives the blood from the lungs.') },
  lka: { name: L('linke Kammer', 'left ventricle'), why: L('Die linke Kammer hat die dickste Wand und pumpt Blut in die Aorta.', 'The left ventricle has the thickest wall and pumps blood into the aorta.') },
  aorta: { name: L('Aorta', 'aorta'), why: L('Die Aorta führt sauerstoffreiches Blut aus der linken Kammer in den Körper.', 'The aorta carries oxygen-rich blood from the left ventricle into the body.') },
};
export const PART_IDS = Object.keys(PARTS) as PartId[];

const RIGHT: readonly Loc[] = [
  L('Die Lungenarterie führt sauerstoffarmes Blut.', 'The pulmonary artery carries oxygen-poor blood.'),
  L('Beide Kammern ziehen sich gleichzeitig zusammen.', 'Both ventricles contract at the same time.'),
  L('Arterien führen vom Herzen weg.', 'Arteries lead away from the heart.'),
  L('Herztöne entstehen, wenn Klappen schließen.', 'Heart sounds arise when valves shut.'),
  L('In den Kapillaren fließt das Blut am langsamsten.', 'Blood flows most slowly in the capillaries.'),
  L('Sauerstoffarmes Blut ist dunkelrot.', 'Oxygen-poor blood is dark red.'),
];
const WRONG: readonly Loc[] = [
  L('Arterien führen immer sauerstoffreiches Blut.', 'Arteries always carry oxygen-rich blood.'),
  L('Erst schlägt die rechte, dann die linke Herzhälfte.', 'First the right side of the heart beats, then the left.'),
  L('Blut in den Venen ist wirklich blau.', 'Blood in the veins really is blue.'),
  L('Venen führen vom Herzen weg.', 'Veins lead away from the heart.'),
  L('Beim Sport ändert sich nur der Puls, nicht das Schlagvolumen.', 'During exercise only the pulse changes, not the stroke volume.'),
  L('Klappen werden von Nerven geöffnet.', 'Valves are opened by nerves.'),
  L('In den Venen ist der Druck am höchsten.', 'Pressure is highest in the veins.'),
];

const VESSEL_WHY: Record<VesselId, Loc> = {
  arterie: L('Dicke Wand mit viel Muskulatur, enger Innenraum: Das hält dem hohen Druck stand.', 'Thick wall with a lot of muscle, narrow interior: this withstands the high pressure.'),
  vene: L('Dünne Wand und weiter Innenraum: Hier ist der Druck niedrig.', 'Thin wall and wide interior: the pressure here is low.'),
  kapillare: L('Die Wand ist nur eine Zellschicht dick, und nur ein Blutkörperchen passt hindurch.', 'The wall is just one cell layer thick, and only one blood cell fits through.'),
};

const PHASE_NAME: Record<Phase, Loc> = { anspannung: T('s_anspannung'), austreibung: T('s_austreibung'), entspannung: T('s_entspannung'), fuellung: T('s_fuellung') };

interface Meaning {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}
const MEANING: readonly Meaning[] = [
  {
    q: L('Wann öffnet die Taschenklappe zur Aorta?', 'When does the semilunar valve to the aorta open?'),
    right: L('Wenn der Druck in der Kammer höher ist als in der Aorta.', 'When the pressure in the ventricle is higher than in the aorta.'),
    wrong: [L('Wenn ein Nerv ihr den Befehl gibt.', 'When a nerve gives it the command.'), L('Wenn der Druck in der Aorta am höchsten ist.', 'When the pressure in the aorta is highest.'), L('Wenn sich der Vorhof zusammenzieht.', 'When the atrium contracts.')],
    why: L('Herzklappen sind Ventile. Sie folgen nur dem Druckunterschied.', 'Heart valves are one-way valves. They only follow the pressure difference.'),
  },
  {
    q: L('Warum bleibt das Volumen der Kammer in der Anspannungsphase gleich?', 'Why does the volume of the ventricle stay the same in the contraction phase?'),
    right: L('Alle Klappen sind geschlossen.', 'All valves are shut.'),
    wrong: [L('Der Muskel arbeitet nicht.', 'The muscle is not working.'), L('Es strömt gleich viel Blut hinein wie hinaus.', 'As much blood flows in as out.'), L('Die Kammer ist leer.', 'The ventricle is empty.')],
    why: L('Blut lässt sich kaum zusammendrücken. Ohne offene Klappe steigt nur der Druck.', 'Blood can hardly be compressed. Without an open valve only the pressure rises.'),
  },
  {
    q: L('Warum ist die Wand der linken Kammer dicker als die der rechten?', 'Why is the wall of the left ventricle thicker than that of the right?'),
    right: L('Sie erzeugt einen viel höheren Druck.', 'It produces a much higher pressure.'),
    wrong: [L('Sie pumpt viel mehr Blut pro Schlag.', 'It pumps much more blood per beat.'), L('Sie schlägt öfter.', 'It beats more often.'), L('Ihr Blut ist dickflüssiger.', 'Its blood is thicker.')],
    why: L('Beide Kammern pumpen gleich viel Blut. Im Körperkreislauf ist der Widerstand aber größer: links bis etwa 120 mmHg, rechts bis etwa 25.', 'Both ventricles pump the same amount of blood. But resistance in the systemic circuit is greater: up to about 120 mmHg on the left, about 25 on the right.'),
  },
  {
    q: L('Eine Klappe zwischen linkem Vorhof und linker Kammer schließt nicht dicht. Was geschieht in der Austreibungsphase?', 'A valve between left atrium and left ventricle does not shut tightly. What happens during the ejection phase?'),
    right: L('Ein Teil des Blutes strömt in den Vorhof zurück.', 'Some of the blood flows back into the atrium.'),
    wrong: [L('Alles Blut strömt in die Aorta.', 'All the blood flows into the aorta.'), L('Blut strömt aus der Aorta in die Kammer.', 'Blood flows from the aorta into the ventricle.'), L('Das Blut strömt in die rechte Kammer.', 'The blood flows into the right ventricle.')],
    why: L('In der Austreibung ist der Kammerdruck viel höher als der Vorhofdruck. Durch den Spalt fließt Blut zurück.', 'During ejection ventricular pressure is much higher than atrial pressure. Blood flows back through the gap.'),
  },
  {
    q: L('Warum fließt das Blut in den Kapillaren so langsam?', 'Why does blood flow so slowly in the capillaries?'),
    right: L('Alle Kapillaren zusammen haben einen riesigen Querschnitt.', 'All capillaries together have a huge cross-section.'),
    wrong: [L('Das Blut wird dort dicker.', 'The blood gets thicker there.'), L('Das Herz pumpt nur in die Arterien.', 'The heart pumps only into the arteries.'), L('Die Klappen in den Kapillaren bremsen.', 'The valves in the capillaries slow it down.')],
    why: L('Durch jeden Abschnitt fließt pro Minute gleich viel Blut. Ist der gesamte Querschnitt groß, reicht eine kleine Geschwindigkeit.', 'The same amount of blood passes through every section per minute. If the total cross-section is large, a low speed is enough.'),
  },
  {
    q: L('Warum strömt auch zwischen zwei Herzschlägen Blut durch die Arterien?', 'Why does blood flow through the arteries even between two heartbeats?'),
    right: L('Die gedehnte Aortenwand zieht sich zusammen und schiebt Blut weiter.', 'The stretched wall of the aorta recoils and pushes blood on.'),
    wrong: [L('Die Vorhöfe pumpen direkt in die Aorta.', 'The atria pump straight into the aorta.'), L('Die Taschenklappe bleibt immer offen.', 'The semilunar valve is always open.'), L('Der Druck in der Aorta fällt auf null.', 'The pressure in the aorta drops to zero.')],
    why: L('Die Aorta speichert bei jedem Schlag Blut und gibt es in der Diastole ab. Das nennt man Windkesselwirkung. Ihr Druck bleibt bei etwa 80 mmHg.', 'With every beat the aorta stores blood and releases it during diastole. This is called the Windkessel effect. Its pressure stays at about 80 mmHg.'),
  },
];

const RATES = [60, 65, 70, 75, 80, 90, 100, 120, 150] as const;
const STROKES = [60, 65, 70, 75, 80, 90, 100] as const;

export function makeTask(n: number, level: Level): HeartTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 41 : 6007));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: HeartTask['data'] = {}, figure?: TaskFigure): HeartTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const numeric = (question: Loc, answer: number, tol: number, unit: string, solution: Loc, data: HeartTask['data'], figure?: TaskFigure): HeartTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data, figure });
  switch (kind) {
    case 'ordnen': {
      const s = Math.floor(r() * STATIONS.length);
      const ids = STATIONS.map((x) => x.id);
      const next = [1, 2, 3, 4].map((k) => ids[(s + k) % ids.length]!);
      let items = mix(r, next);
      if (items.join() === next.join()) items = [...items].reverse();
      const digits = next.map((x) => items.indexOf(x) + 1).join('');
      // Das Beispiel in der Frage darf nie die Lösung sein
      const example = digits === '2143' ? '3142' : '2143';
      const way = (lang: 'de' | 'en') => next.map((x) => STRINGS[lang][`st_${x}`]).join(' → ');
      const st = T(`st_${ids[s]!}`);
      return numeric(
        L(`Weg des Blutes ordnen: Start ist „${st.de}“. Gib die vier Ziffern in der Reihenfolge ein, in der das Blut die Stationen erreicht (z. B. ${example}).`, `Put the path of the blood in order: it starts at “${st.en}”. Enter the four digits in the order in which the blood reaches the stations (e.g. ${example}).`),
        Number(digits),
        0,
        '',
        L(`${st.de} → ${way('de')}. Also ${digits}.`, `${st.en} → ${way('en')}. So ${digits}.`),
        { start: ids[s]!, items: items.join() },
        { type: 'liste', start: ids[s]!, items },
      );
    }
    case 'teil': {
      const part = PART_IDS[(round * 3 + nn) % PART_IDS.length]!;
      const others = mix(r, PART_IDS.filter((x) => x !== part)).slice(0, 3);
      return choice(L('Welcher Teil ist markiert?', 'Which part is marked?'), PARTS[part].name, others.map((x) => PARTS[x].name), PARTS[part].why, { part }, { type: 'teil', part });
    }
    case 'hmv': {
      const f = pick(r, RATES);
      const v = pick(r, STROKES);
      const a = (f * v) / 1000;
      return numeric(
        L(`Ein Herz schlägt ${f}-mal pro Minute und pumpt bei jedem Schlag ${v} mL Blut. Wie viele Liter sind das pro Minute?`, `A heart beats ${f} times per minute and pumps ${v} mL of blood with every beat. How many litres is that per minute?`),
        a,
        0.051,
        'L/min',
        L(`${f} · ${v} mL = ${f * v} mL = ${num(a, 'de', 3)} L pro Minute. Das ist das Herzminutenvolumen.`, `${f} · ${v} mL = ${f * v} mL = ${num(a, 'en', 3)} L per minute. This is the cardiac output.`),
        { f, v },
      );
    }
    case 'gefaess': {
      const all: VesselId[] = ['arterie', 'vene', 'kapillare'];
      const k = all[(round + 1) % 3]!;
      const nm = (x: VesselId) => T(`g_${x}`);
      return choice(L('Welches Blutgefäß ist hier im Querschnitt gezeichnet (nicht maßstäblich)?', 'Which blood vessel is drawn here in cross-section (not to scale)?'), nm(k), all.filter((x) => x !== k).map(nm), VESSEL_WHY[k], { k }, { type: 'quer', kind: k });
    }
    case 'aussage': {
      const right = RIGHT[(round * 5 + nn) % RIGHT.length]!;
      return choice(L('Welche Aussage stimmt?', 'Which statement is correct?'), right, mix(r, WRONG).slice(0, 3), L(`Richtig ist: ${right.de}`, `Correct: ${right.en}`), { right: right.de });
    }
    case 'dauer': {
      const s = pick(r, [10, 15, 20, 30] as const);
      const f = pick(r, [60, 66, 72, 78, 84, 90, 96, 108, 120] as const);
      const c = (f * s) / 60;
      return Number.isInteger(c)
        ? numeric(
            L(`Jemand zählt ${c} Pulsschläge in ${s} Sekunden. Wie viele sind das pro Minute?`, `Someone counts ${c} pulse beats in ${s} seconds. How many is that per minute?`),
            f,
            0.01,
            '',
            L(`Eine Minute hat ${60 / s}-mal ${s} Sekunden: ${c} · ${60 / s} = ${f}.`, `One minute is ${60 / s} times ${s} seconds: ${c} · ${60 / s} = ${f}.`),
            { s, f, c },
          )
        : numeric(
            L(`Das Herz schlägt ${f}-mal pro Minute. Wie viele Sekunden dauert ein Herzschlag (zwei Stellen nach dem Komma)?`, `The heart beats ${f} times per minute. How many seconds does one heartbeat last (two decimal places)?`),
            60 / f,
            0.0101,
            's',
            L(`60 s : ${f} ≈ ${num(60 / f, 'de')} s.`, `60 s ÷ ${f} ≈ ${num(60 / f, 'en')} s.`),
            { s: 0, f, c: 0 },
          );
    }
    case 'phase': {
      const st = phaseStarts();
      const p = PHASES[(round * 3 + 1) % 4]!;
      const end = p === 'fuellung' ? 1 : st[PHASES[PHASES.indexOf(p) + 1]!];
      // Anspannung und Entspannung sehen gleich aus bis auf die Füllung; der Hinweis steht in der Frage
      const hint =
        p === 'anspannung'
          ? L(' Der Druck in den Kammern steigt gerade.', ' The pressure in the ventricles is rising.')
          : p === 'entspannung'
            ? L(' Der Druck in den Kammern fällt gerade.', ' The pressure in the ventricles is falling.')
            : L('', '');
      const why: Record<Phase, Loc> = { anspannung: T('d_anspannung'), austreibung: T('d_austreibung'), entspannung: T('d_entspannung'), fuellung: T('d_fuellung') };
      return choice(L(`Welche Phase des Herzschlags ist gezeichnet?${hint.de}`, `Which phase of the heartbeat is drawn?${hint.en}`), PHASE_NAME[p], PHASES.filter((x) => x !== p).map((x) => PHASE_NAME[x]), why[p], { p }, { type: 'phase', x: (st[p] + end) / 2 });
    }
    case 'tag': {
      const f = pick(r, [60, 65, 70, 75, 80, 90] as const);
      const v = pick(r, [60, 70, 80] as const);
      const beats = f * 1440;
      if (r() < 0.5)
        return numeric(
          L(`Wie oft schlägt ein Herz an einem Tag, wenn der Puls im Mittel ${f} pro Minute beträgt?`, `How often does a heart beat in one day if the pulse averages ${f} per minute?`),
          beats,
          0.5,
          '',
          L(`Ein Tag hat 24 · 60 = 1440 Minuten: ${f} · 1440 = ${big(beats)}.`, `One day has 24 · 60 = 1440 minutes: ${f} · 1440 = ${big(beats)}.`),
          { f, v: 0 },
        );
      const a = (beats * v) / 1000;
      return numeric(
        L(`Puls ${f} pro Minute, Schlagvolumen ${v} mL: Wie viele Liter Blut pumpt die linke Kammer an einem Tag?`, `Pulse ${f} per minute, stroke volume ${v} mL: how many litres of blood does the left ventricle pump in one day?`),
        a,
        10,
        'L',
        L(`${f} · ${v} mL = ${num((f * v) / 1000, 'de')} L pro Minute. Mal 1440 Minuten: ${big(a)} L.`, `${f} · ${v} mL = ${num((f * v) / 1000, 'en')} L per minute. Times 1440 minutes: ${big(a)} L.`),
        { f, v },
      );
    }
    case 'auswurf': {
      const edv = pick(r, [110, 120, 130, 140, 150] as const);
      const esv = pick(r, [45, 50, 55, 60] as const);
      const a = ((edv - esv) / edv) * 100;
      return numeric(
        L(`Die gefüllte linke Kammer enthält ${edv} mL Blut, nach dem Auswurf noch ${esv} mL. Wie viel Prozent hat sie ausgeworfen?`, `The full left ventricle holds ${edv} mL of blood, and ${esv} mL are left after ejection. What percentage did it eject?`),
        a,
        0.6,
        '%',
        L(`Schlagvolumen: ${edv} − ${esv} = ${edv - esv} mL. ${edv - esv} : ${edv} ≈ ${num(a, 'de', 0)} %.`, `Stroke volume: ${edv} − ${esv} = ${edv - esv} mL. ${edv - esv} ÷ ${edv} ≈ ${num(a, 'en', 0)}%.`),
        { edv, esv },
      );
    }
    case 'kurve': {
      const EV: readonly { q: Loc; why: Loc }[] = [
        { q: L('schließt die Segelklappe', 'does the atrioventricular valve shut'), why: L('Bei A steigt der Kammerdruck über den Vorhofdruck. Die Segelklappe schließt, der 1. Herzton ist zu hören.', 'At A ventricular pressure rises above atrial pressure. The atrioventricular valve shuts and the 1st heart sound is heard.') },
        { q: L('öffnet die Taschenklappe', 'does the semilunar valve open'), why: L('Bei B steigt der Kammerdruck über den Aortendruck.', 'At B ventricular pressure rises above aortic pressure.') },
        { q: L('schließt die Taschenklappe', 'does the semilunar valve shut'), why: L('Bei C fällt der Kammerdruck unter den Aortendruck. Der 2. Herzton ist zu hören.', 'At C ventricular pressure falls below aortic pressure. The 2nd heart sound is heard.') },
        { q: L('öffnet die Segelklappe', 'does the atrioventricular valve open'), why: L('Bei D fällt der Kammerdruck unter den Vorhofdruck. Die Füllung beginnt.', 'At D ventricular pressure falls below atrial pressure. Filling begins.') },
      ];
      const i = (round * 3 + 1) % 4;
      const all = ['A', 'B', 'C', 'D'].map((x) => L(x, x));
      return { ...base, question: L(`Bei welchem Zeitpunkt ${EV[i]!.q.de}?`, `At which moment ${EV[i]!.q.en}?`), choices: all, answer: i + 1, tol: 0, solution: EV[i]!.why, data: { i }, figure: { type: 'kurve' } };
    }
    case 'sport': {
      const f1 = pick(r, [60, 70, 75, 80] as const);
      const v1 = pick(r, [60, 70, 80] as const);
      const f2 = pick(r, [140, 150, 160, 180] as const);
      const v2 = v1 + pick(r, [20, 30, 40] as const);
      const a = (f2 * v2) / (f1 * v1);
      return numeric(
        L(`In Ruhe: Puls ${f1}, Schlagvolumen ${v1} mL. Beim Laufen: Puls ${f2}, Schlagvolumen ${v2} mL. Auf das Wievielfache steigt das Herzminutenvolumen (eine Stelle nach dem Komma)?`, `At rest: pulse ${f1}, stroke volume ${v1} mL. While running: pulse ${f2}, stroke volume ${v2} mL. By what factor does cardiac output rise (one decimal place)?`),
        a,
        0.06,
        '',
        L(`Ruhe: ${num((f1 * v1) / 1000, 'de')} L/min. Laufen: ${num((f2 * v2) / 1000, 'de')} L/min. Verhältnis ≈ ${num(a, 'de', 1)}.`, `Rest: ${num((f1 * v1) / 1000, 'en')} L/min. Running: ${num((f2 * v2) / 1000, 'en')} L/min. Ratio ≈ ${num(a, 'en', 1)}.`),
        { f1, v1, f2, v2 },
      );
    }
    case 'deutung': {
      const m = MEANING[round % MEANING.length]!;
      return choice(m.q, m.right, m.wrong, m.why, { item: round % MEANING.length });
    }
  }
}

/** Prüft eine Eingabe; null = keine Zahl. Tausendertrennung ist erlaubt. */
export function checkTask(t: HeartTask, raw: string): boolean | null {
  const s = joinThousands(raw, t.answer)
    .trim()
    .replace(/\s*(%|L\/min|L|mL|s)$/i, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
