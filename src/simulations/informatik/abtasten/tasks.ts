/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { bitRate, codeOf, heardTone, levels, PROFILES } from './signal';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Angaben in fester Schriftbreite. */
  figure: readonly (string | Txt)[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}
type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;
const int = (rand: Rand, a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
function shuffle<T>(items: readonly T[], rand: Rand): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
const pick = <T>(items: readonly T[], rand: Rand): T => items[Math.floor(rand() * items.length)]!;
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
interface Fact {
  q: Txt;
  o: readonly Txt[];
  s: Txt;
}
const fact =
  (list: readonly Fact[]): Maker =>
  (rand, round) => {
    const f = list[round % list.length]!;
    return { question: f.q, ...choice(f.o, rand), solution: f.s };
  };

/** Zahl wie in den Ansichten: erst ab fünf Stellen gruppiert. */
const num = (n: number): Txt => {
  const o = { maximumFractionDigits: 4, useGrouping: Math.abs(n) >= 10_000 };
  return txt(n.toLocaleString('de-DE', o).replace(/\./g, '\u202f'), n.toLocaleString('en-US', o));
};

/* ---------------- Grundniveau ---------------- */
/** Messwerte zählen: Abtastrate mal Dauer. */
function kindCount(rand: Rand): Draft {
  const rate = pick([10, 20, 25, 40, 50, 100, 200], rand);
  const s = int(rand, 3, 9);
  return {
    question: txt(`Ein Sensor misst ${rate}-mal je Sekunde. Wie viele Messwerte entstehen in ${s} Sekunden?`, `A sensor measures ${rate} times per second. How many samples are taken in ${s} seconds?`),
    answer: rate * s,
    solution: txt(`${rate} · ${s} = ${rate * s}.`, `${rate} · ${s} = ${rate * s}.`),
  };
}
/** Stufen aus der Bittiefe. */
function kindLevels(rand: Rand, round: number): Draft {
  const b = [3, 4, 5, 6, 7, 8, 10][round % 7]!;
  const chain = Array.from({ length: b }, () => 2).join(' · ');
  return {
    question: txt(`Jeder Messwert wird mit ${b} Bit gespeichert. Wie viele Stufen gibt es?`, `Every sample is stored with ${b} bits. How many levels are there?`),
    answer: levels(b),
    solution: txt(`Jedes Bit verdoppelt die Zahl der Stufen: ${chain} = ${levels(b)}.`, `Every bit doubles the number of levels: ${chain} = ${levels(b)}.`),
  };
}
const kindFacts = fact([
  {
    q: txt('Was ist digital?', 'Which one is digital?'),
    o: [
      txt('Ein Wecker, der nur 07:15 oder 07:16 zeigt.', 'An alarm clock that shows only 07:15 or 07:16.'),
      txt('Eine Kerze, die langsam kürzer wird.', 'A candle that slowly gets shorter.'),
      txt('Ein Zeiger, der ohne Sprünge läuft.', 'A clock hand that moves without jumps.'),
      txt('Die Säule in einem Flüssigkeitsthermometer.', 'The column in a liquid thermometer.'),
    ],
    s: txt('Digital heißt: Es gibt nur einzelne Werte. Die anderen drei ändern sich stufenlos, sie sind analog.', 'Digital means: there are only separate values. The other three change without steps, they are analogue.'),
  },
  {
    q: txt('Was ist analog?', 'Which one is analogue?'),
    o: [
      txt('Die Höhe der Flüssigkeit in einem Thermometer.', 'The height of the liquid in a thermometer.'),
      txt('Die Ziffern auf einem Kassenzettel.', 'The digits on a receipt.'),
      txt('Die Augenzahl beim Würfeln.', 'The number shown by a die.'),
      txt('Eine Folge aus Nullen und Einsen.', 'A sequence of zeros and ones.'),
    ],
    s: txt('Die Höhe kann jeden Zwischenwert annehmen. Bei den anderen gibt es nur einzelne Werte.', 'The height can take any value in between. The others only have separate values.'),
  },
  {
    q: txt('Wo sind die Töne analog gespeichert?', 'Where is sound stored in analogue form?'),
    o: [txt('In der Rille einer Schallplatte.', 'In the groove of a vinyl record.'), txt('Auf einer CD.', 'On a CD.'), txt('In einer MP3-Datei.', 'In an MP3 file.'), txt('Beim Streaming im Internet.', 'In streaming on the internet.')],
    s: txt('Die Rille ist so gewellt wie der Schall. CD, MP3 und Streaming speichern oder senden Zahlen.', 'The groove is wavy like the sound itself. CD, MP3 and streaming store or send numbers.'),
  },
  {
    q: txt('Was passiert beim Abtasten?', 'What happens when sampling?'),
    o: [
      txt('Zu einzelnen Zeitpunkten wird gemessen.', 'Measurements are taken at separate points in time.'),
      txt('Die Werte werden auf Stufen gerundet.', 'The values are rounded to levels.'),
      txt('Die Datei wird gepackt.', 'The file is compressed.'),
      txt('Der Ton wird lauter.', 'The sound gets louder.'),
    ],
    s: txt('Abtasten teilt die Zeit ein. Das Runden der Werte heißt Quantisieren.', 'Sampling divides up time. Rounding the values is called quantising.'),
  },
  {
    q: txt('Was passiert beim Quantisieren?', 'What happens when quantising?'),
    o: [
      txt('Jeder Messwert wird auf eine Stufe gerundet.', 'Every sample is rounded to a level.'),
      txt('Es wird öfter gemessen.', 'Measurements are taken more often.'),
      txt('Falsche Messwerte werden gelöscht.', 'Wrong samples are deleted.'),
      txt('Die Aufnahme wird kürzer.', 'The recording gets shorter.'),
    ],
    s: txt('Die Nummer der Stufe wird als Bitfolge gespeichert.', 'The number of the level is stored as a sequence of bits.'),
  },
  {
    q: txt('Was weiß der Computer über die Zeit zwischen zwei Messungen?', 'What does the computer know about the time between two measurements?'),
    o: [
      txt('Nichts, es ist nichts gespeichert.', 'Nothing, nothing is stored.'),
      txt('Er kennt die ganze Kurve.', 'It knows the whole curve.'),
      txt('Er kennt den höchsten Wert.', 'It knows the highest value.'),
      txt('Er kennt den Mittelwert.', 'It knows the average.'),
    ],
    s: txt('Er kann nur vermuten, zum Beispiel dass der letzte Wert weiter gilt.', 'It can only guess, for example that the last value still holds.'),
  },
  {
    q: txt('Was stimmt über analog und digital?', 'What is true about analogue and digital?'),
    o: [
      txt('Digital geht auch ohne Strom, zum Beispiel beim Würfel.', 'Digital also works without electricity, for example with a die.'),
      txt('Digital ist alles, was Strom braucht.', 'Digital is everything that needs electricity.'),
      txt('Analog ist alles, was alt ist.', 'Analogue is everything that is old.'),
      txt('Analog heißt ungenau.', 'Analogue means inaccurate.'),
    ],
    s: txt('Es kommt nur darauf an, ob es Zwischenwerte gibt. Ein Würfel zeigt nie 3,5.', 'All that matters is whether there are values in between. A die never shows 3.5.'),
  },
  {
    q: txt('In welcher Reihenfolge wird aus Schall eine Datei?', 'In which order does sound become a file?'),
    o: [
      txt('Mikrofon, abtasten, quantisieren, speichern', 'Microphone, sample, quantise, store'),
      txt('Quantisieren, speichern, Mikrofon, abtasten', 'Quantise, store, microphone, sample'),
      txt('Lautsprecher, abtasten, speichern, Mikrofon', 'Loudspeaker, sample, store, microphone'),
      txt('Speichern, Mikrofon, quantisieren, abtasten', 'Store, microphone, quantise, sample'),
    ],
    s: txt('Erst entsteht eine Spannung, dann einzelne Messwerte, dann gerundete Stufen und zuletzt Bits.', 'First there is a voltage, then separate samples, then rounded levels and finally bits.'),
  },
]);
/** Runden: Welche Stufe ist am nächsten, und wie heißt sie als Bitfolge? */
function kindRound(rand: Rand): Draft {
  const k = int(rand, 1, 6);
  const tenth = pick([-4, -3, -2, 2, 3, 4], rand);
  const x = k + tenth / 10;
  const other = shuffle(
    [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => i !== k && i !== k + Math.sign(tenth)),
    rand,
  ).slice(0, 2);
  const show = (i: number) => txt(`${i}, also ${codeOf(i, 3)}`, `${i}, so ${codeOf(i, 3)}`);
  return {
    question: txt(`Es gibt die Stufen 0, 1, 2, … bis 7. Gemessen wird ${num(x).de}. Was wird gespeichert?`, `The levels are 0, 1, 2, … up to 7. The measured value is ${num(x).en}. What is stored?`),
    ...choice([k, k + Math.sign(tenth), ...other].map(show), rand),
    solution: txt(`${num(x).de} liegt am nächsten bei ${k}. Als Binärzahl mit 3 Bits: ${codeOf(k, 3)}.`, `${num(x).en} is closest to ${k}. As a binary number with 3 bits: ${codeOf(k, 3)}.`),
  };
}
/** Sensor misst alle m Minuten. */
function kindSensor(rand: Rand): Draft {
  const m = pick([5, 10, 15, 20, 30], rand);
  const h = int(rand, 3, 12);
  const n = (60 / m) * h;
  return {
    question: txt(`Eine Wetterstation speichert alle ${m} Minuten die Temperatur. Wie viele Werte sind das in ${h} Stunden?`, `A weather station stores the temperature every ${m} minutes. How many values is that in ${h} hours?`),
    answer: n,
    solution: txt(`In einer Stunde sind es 60 : ${m} = ${60 / m} Werte, in ${h} Stunden ${60 / m} · ${h} = ${n}.`, `In one hour there are 60 ÷ ${m} = ${60 / m} values, in ${h} hours ${60 / m} · ${h} = ${n}.`),
  };
}
const kindChoose = fact([
  {
    q: txt('Die Treppenkurve hat zu breite Stufen. Was hilft?', 'The steps of the staircase are too wide. What helps?'),
    o: [txt('Öfter messen.', 'Measure more often.'), txt('Mehr Bits je Messwert.', 'More bits per sample.'), txt('Lauter aufnehmen.', 'Record louder.'), txt('Länger aufnehmen.', 'Record for longer.')],
    s: txt('Die Breite der Stufen kommt vom Abstand der Messungen. Mehr Bits machen die Stufen nur weniger hoch.', 'The width of the steps comes from the time between measurements. More bits only make the steps less high.'),
  },
  {
    q: txt('Die gespeicherten Werte sind zu grob gerundet. Was hilft?', 'The stored values are rounded too coarsely. What helps?'),
    o: [txt('Mehr Bits je Messwert.', 'More bits per sample.'), txt('Öfter messen.', 'Measure more often.'), txt('Seltener messen.', 'Measure less often.'), txt('Eine kürzere Aufnahme.', 'A shorter recording.')],
    s: txt('Mehr Bits ergeben mehr Stufen. Dann liegt immer eine Stufe nah am Messwert.', 'More bits give more levels. Then there is always a level close to the sample.'),
  },
  {
    q: txt('Ein Herzschlag hat eine sehr schmale Spitze. Was passiert bei zu wenigen Messwerten?', 'A heartbeat has a very narrow peak. What happens with too few samples?'),
    o: [
      txt('Die Spitze kann ganz fehlen.', 'The peak can be missing completely.'),
      txt('Die Spitze wird breiter gemessen.', 'The peak is measured as wider.'),
      txt('Der Computer ergänzt die Spitze.', 'The computer adds the peak.'),
      txt('Das Herz schlägt langsamer.', 'The heart beats more slowly.'),
    ],
    s: txt('Liegt die Spitze zwischen zwei Messungen, taucht sie in den Daten nicht auf.', 'If the peak lies between two measurements, it does not appear in the data.'),
  },
  {
    q: txt('Welches Gerät macht aus Zahlen wieder Schall?', 'Which device turns numbers back into sound?'),
    o: [
      txt('Digital-Analog-Wandler und Lautsprecher', 'Digital-to-analogue converter and loudspeaker'),
      txt('Mikrofon und Analog-Digital-Wandler', 'Microphone and analogue-to-digital converter'),
      txt('Tastatur und Maus', 'Keyboard and mouse'),
      txt('Drucker und Scanner', 'Printer and scanner'),
    ],
    s: txt('Bei der Aufnahme ist es umgekehrt: Mikrofon und Analog-Digital-Wandler machen aus Schall Zahlen.', 'When recording it is the other way round: microphone and analogue-to-digital converter turn sound into numbers.'),
  },
  {
    q: txt('Was ist ein Vorteil digitaler Aufnahmen?', 'What is an advantage of digital recordings?'),
    o: [
      txt('Man kann sie ohne Verlust kopieren.', 'They can be copied without loss.'),
      txt('Sie enthalten jeden Zwischenwert.', 'They contain every value in between.'),
      txt('Sie brauchen keinen Speicher.', 'They need no storage.'),
      txt('Sie haben nie Rundungsfehler.', 'They never have rounding errors.'),
    ],
    s: txt('Zahlen lassen sich genau abschreiben. Zwischenwerte fehlen aber, und gerundet wird immer.', 'Numbers can be copied exactly. But values in between are missing, and there is always rounding.'),
  },
  {
    q: txt('Eine Aufnahme wird doppelt so lang, alles andere bleibt gleich. Was gilt für die Datei ohne Kompression?', 'A recording is twice as long, everything else stays the same. What is true for the file without compression?'),
    o: [
      txt('Sie wird doppelt so groß.', 'It becomes twice as big.'),
      txt('Sie bleibt gleich groß.', 'It stays the same size.'),
      txt('Sie wird viermal so groß.', 'It becomes four times as big.'),
      txt('Sie wird halb so groß.', 'It becomes half as big.'),
    ],
    s: txt('Doppelte Zeit heißt doppelt so viele Messwerte.', 'Twice the time means twice as many samples.'),
  },
]);

/* ---------------- Erhöhtes Niveau ---------------- */
/** Dateigröße in Byte. */
function kindSize(rand: Rand): Draft {
  const rate = pick([1000, 2000, 4000, 8000], rand);
  const by = pick([1, 2], rand);
  const s = int(rand, 3, 10);
  const n = rate * by * s;
  return {
    question: txt(
      `Eine Aufnahme hat ${num(rate).de} Messwerte je Sekunde zu je ${by * 8} Bit und einen Kanal. Wie viele Byte sind ${s} Sekunden?`,
      `A recording has ${num(rate).en} samples per second of ${by * 8} bits each and one channel. How many bytes are ${s} seconds?`,
    ),
    answer: n,
    solution: txt(`${by * 8} Bit sind ${by} Byte. ${num(rate).de} · ${by} · ${s} = ${num(n).de} Byte.`, `${by * 8} bits are ${by} ${by === 1 ? 'byte' : 'bytes'}. ${num(rate).en} · ${by} · ${s} = ${num(n).en} bytes.`),
  };
}
/** Abtasttheorem: Welche Rate reicht? */
function kindRate(rand: Rand): Draft {
  const f = pick([200, 300, 500, 1000, 2000, 5000, 10_000], rand);
  const unit = (x: number) => txt(`${num(x).de} je Sekunde`, `${num(x).en} per second`);
  return {
    question: txt(
      `Der höchste Ton einer Aufnahme hat ${num(f).de} Hz. Welche Abtastrate reicht, ohne dass ein falscher Ton entsteht?`,
      `The highest tone in a recording has ${num(f).en} Hz. Which sampling rate is enough so that no wrong tone appears?`,
    ),
    ...choice([f * 2.5, f * 1.5, f, f / 2].map(unit), rand),
    solution: txt(`Es müssen mehr als 2 · ${num(f).de} = ${num(2 * f).de} Messwerte je Sekunde sein.`, `There must be more than 2 · ${num(f).en} = ${num(2 * f).en} samples per second.`),
  };
}
/** Falscher Ton: Differenz zur Abtastrate. */
function kindWrong(rand: Rand): Draft {
  const rate = pick([1000, 2000, 5000, 8000], rand);
  const f = (rate / 10) * int(rand, 6, 9);
  const heard = heardTone(f, rate);
  return {
    question: txt(
      `Ein Ton mit ${num(f).de} Hz wird nur ${num(rate).de}-mal je Sekunde gemessen. Welche Frequenz hat der falsche Ton in Hz? Er ist die Differenz zur Abtastrate.`,
      `A tone of ${num(f).en} Hz is measured only ${num(rate).en} times per second. What is the frequency of the wrong tone in Hz? It is the difference from the sampling rate.`,
    ),
    answer: heard,
    solution: txt(
      `${num(rate).de} − ${num(f).de} = ${num(heard).de}. Nötig wären mehr als ${num(2 * f).de} Messwerte je Sekunde.`,
      `${num(rate).en} − ${num(f).en} = ${num(heard).en}. More than ${num(2 * f).en} samples per second would be needed.`,
    ),
  };
}
/** Wie viele Bits braucht man für n Stufen? */
function kindBits(rand: Rand): Draft {
  const b = int(rand, 3, 8);
  const n = int(rand, levels(b - 1) + 1, levels(b) - 1);
  return {
    question: txt(`Ein Sensor soll ${n} verschiedene Werte unterscheiden. Wie viele Bits braucht jeder Messwert mindestens?`, `A sensor has to tell ${n} different values apart. How many bits does each sample need at least?`),
    answer: b,
    solution: txt(`${b - 1} Bits reichen nur für ${levels(b - 1)} Stufen. Mit ${b} Bits sind es ${levels(b)}.`, `${b - 1} bits are only enough for ${levels(b - 1)} levels. With ${b} bits there are ${levels(b)}.`),
  };
}
/** Größter Rundungsfehler: eine halbe Stufe. */
function kindError(rand: Rand): Draft {
  const b = pick([2, 3, 4, 5], rand);
  const step = pick([2, 4, 6], rand);
  const top = (levels(b) - 1) * step;
  return {
    question: txt(
      `Temperaturen von 0 bis ${top} °C werden mit ${b} Bit gespeichert. Die erste Stufe ist 0 °C, die letzte ${top} °C. Wie groß ist der Rundungsfehler höchstens (in °C)?`,
      `Temperatures from 0 to ${top} °C are stored with ${b} bits. The first level is 0 °C, the last ${top} °C. How large is the rounding error at most (in °C)?`,
    ),
    answer: step / 2,
    solution: txt(
      `${levels(b)} Stufen haben ${levels(b) - 1} Abstände: ${top} : ${levels(b) - 1} = ${step}. Am weitesten weg ist man genau in der Mitte: ${step} : 2 = ${step / 2}.`,
      `${levels(b)} levels have ${levels(b) - 1} gaps: ${top} ÷ ${levels(b) - 1} = ${step}. You are furthest away exactly in the middle: ${step} ÷ 2 = ${step / 2}.`,
    ),
  };
}
const cd = bitRate({ ...PROFILES.cd, seconds: 1 });
const kindExpert = fact([
  {
    q: txt('Ein Ton ist zu hoch für die Abtastrate. Was hört man beim Abspielen?', 'A tone is too high for the sampling rate. What do you hear on playback?'),
    o: [
      txt('Einen falschen, tieferen Ton.', 'A wrong, lower tone.'),
      txt('Den richtigen Ton, nur leiser.', 'The right tone, only quieter.'),
      txt('Einen noch höheren Ton.', 'An even higher tone.'),
      txt('Denselben Ton zweimal.', 'The same tone twice.'),
    ],
    s: txt('Durch die wenigen Messpunkte passt auch eine langsamere Schwingung. Man nennt das Aliasing.', 'A slower oscillation also fits through the few sample points. This is called aliasing.'),
  },
  {
    q: txt('Menschen hören bis etwa 20 000 Hz. Warum hat die CD 44 100 Messwerte je Sekunde?', 'People hear up to about 20,000 Hz. Why does a CD have 44,100 samples per second?'),
    o: [
      txt('Das ist etwas mehr als das Doppelte.', 'It is a little more than twice as much.'),
      txt('Damit die Datei kleiner wird.', 'So that the file gets smaller.'),
      txt('Weil es zwei Kanäle gibt.', 'Because there are two channels.'),
      txt('Damit man leise Töne hört.', 'So that quiet sounds can be heard.'),
    ],
    s: txt('Mehr als 2 · 20 000 = 40 000 Messwerte sind nötig. Der Rest ist Reserve für den Filter.', 'More than 2 · 20,000 = 40,000 samples are needed. The rest is a margin for the filter.'),
  },
  {
    q: txt('Statt 8 Bit nimmt man 16 Bit je Messwert. Was gilt?', 'Instead of 8 bits you use 16 bits per sample. What is true?'),
    o: [
      txt('Doppelt so große Datei, 256-mal so viele Stufen.', 'File twice as big, 256 times as many levels.'),
      txt('Doppelt so große Datei, doppelt so viele Stufen.', 'File twice as big, twice as many levels.'),
      txt('256-mal so große Datei, doppelt so viele Stufen.', 'File 256 times as big, twice as many levels.'),
      txt('Gleich große Datei, mehr Stufen.', 'File the same size, more levels.'),
    ],
    s: txt('8 Bit: 256 Stufen. 16 Bit: 256 · 256 = 65 536 Stufen. Die Bits je Messwert verdoppeln sich nur.', '8 bits: 256 levels. 16 bits: 256 · 256 = 65,536 levels. The bits per sample only double.'),
  },
  {
    q: txt('Was macht ein Filter vor dem Abtasten?', 'What does a filter before sampling do?'),
    o: [
      txt('Er entfernt zu hohe Töne.', 'It removes tones that are too high.'),
      txt('Er entfernt leise Töne.', 'It removes quiet tones.'),
      txt('Er rundet die Messwerte.', 'It rounds the samples.'),
      txt('Er packt die Datei.', 'It compresses the file.'),
    ],
    s: txt('Töne über der halben Abtastrate würden sonst als falsche tiefe Töne in der Aufnahme landen.', 'Otherwise tones above half the sampling rate would end up in the recording as wrong low tones.'),
  },
  {
    q: txt('Wie viele Bits je Sekunde braucht eine CD (44 100 Messwerte, 16 Bit, 2 Kanäle)?', 'How many bits per second does a CD need (44,100 samples, 16 bits, 2 channels)?'),
    o: [cd, cd / 2, cd / 8, cd / 16].map(num),
    s: txt('44 100 · 16 · 2 = 1 411 200. Das sind 176 400 Byte je Sekunde.', '44,100 · 16 · 2 = 1,411,200. That is 176,400 bytes per second.'),
  },
  {
    q: txt('Eine Aufnahme mit 8000 Messwerten je Sekunde wird nachträglich auf 44 100 umgerechnet. Was gilt?', 'A recording with 8000 samples per second is later converted to 44,100. What is true?'),
    o: [
      txt('Die Datei wird größer, der Klang nicht besser.', 'The file gets bigger, the sound does not get better.'),
      txt('Die hohen Töne kommen zurück.', 'The high tones come back.'),
      txt('Die Datei wird kleiner.', 'The file gets smaller.'),
      txt('Die Aufnahme wird schneller abgespielt.', 'The recording is played faster.'),
    ],
    s: txt('Was nicht gemessen wurde, kann man später nur ausrechnen oder raten.', 'What was not measured can only be calculated or guessed later.'),
  },
  {
    q: txt('Ein EKG wird mit 5 statt 500 Messwerten je Sekunde aufgenommen. Was ist das Problem?', 'An ECG is recorded with 5 instead of 500 samples per second. What is the problem?'),
    o: [
      txt('Schmale Spitzen können fehlen.', 'Narrow peaks can be missing.'),
      txt('Die Datei wird zu groß.', 'The file gets too big.'),
      txt('Die Werte werden stärker gerundet.', 'The values are rounded more strongly.'),
      txt('Das Herz schlägt scheinbar lauter.', 'The heart seems to beat louder.'),
    ],
    s: txt(
      'Bei 5 Messwerten je Sekunde liegen 0,2 s zwischen zwei Messungen. Die Spitze ist viel schmaler. Gerundet wird genauso wie vorher.',
      'With 5 samples per second there are 0.2 s between two measurements. The peak is much narrower. Rounding stays the same as before.',
    ),
  },
]);

const MAKERS: readonly Maker[] = [kindCount, kindLevels, kindFacts, kindRound, kindSensor, kindChoose, kindSize, kindRate, kindWrong, kindBits, kindError, kindExpert];

export function makeTask(n: number): Task {
  const i = (Math.max(1, Math.floor(n)) - 1) % TASK_COUNT;
  const round = Math.floor((Math.max(1, Math.floor(n)) - 1) / TASK_COUNT);
  const draft = MAKERS[i]!(seededRandom(n * 151 + 29), round);
  return { figure: null, options: null, ...draft, n, kind: i + 1, level: i < BASIC ? 'basic' : 'advanced' };
}

/* ---------------- Prüfen ---------------- */
export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: Task, answer: string): Verdict {
  answer = joinThousands(answer, task.answer);
  const raw = answer.trim();
  if (!/^\d+$/.test(raw)) return 'invalid';
  const n = Number(raw);
  if (task.options) return n < 1 || n > task.options.length ? 'invalid' : n - 1 === task.answer ? 'ok' : 'wrong';
  return n === task.answer ? 'ok' : 'wrong';
}
