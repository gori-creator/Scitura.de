/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { bytesPer, short, type Unit } from './size';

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
const both = (s: string): Txt => txt(s, s);
/** Text mit Zahlen in beiden Sprachen: `$1`, `$2` … stehen für die Zahlen. */
function say(de: string, en: string, ...nums: number[]): Txt {
  const put = (s: string, lang: 'de' | 'en') => s.replace(/\$(\d)/g, (_, i: string) => short(nums[Number(i) - 1]!, lang, 4));
  return txt(put(de, 'de'), put(en, 'en'));
}

/* ---------------- Grundniveau ---------------- */
function kindConvert(rand: Rand, round: number): Draft {
  const k = int(rand, 2, 40);
  if (round % 3 === 1)
    return {
      figure: [txt('8 Bit = 1 Byte', '8 bits = 1 byte')],
      question: say('Wie viele Byte sind $1 Bit?', 'How many bytes are $1 bits?', k * 8),
      answer: k,
      solution: say('$1 : 8 = $2 Byte.', '$1 ÷ 8 = $2 bytes.', k * 8, k),
    };
  const [big, small] = pick(
    [
      ['kB', 'Byte'],
      ['MB', 'kB'],
      ['GB', 'MB'],
      ['TB', 'GB'],
    ] as const,
    rand,
  );
  const word = small === 'Byte' ? 'bytes' : small;
  if (round % 3 === 2)
    return {
      figure: [txt(`1 ${big} = 1000 ${small}`, `1 ${big} = 1000 ${word}`)],
      question: say(`Wie viele ${big} sind $1 ${small}?`, `How many ${big} are $1 ${word}?`, k * 1000),
      answer: k,
      solution: say(`$1 : 1000 = $2 ${big}.`, `$1 ÷ 1000 = $2 ${big}.`, k * 1000, k),
    };
  return {
    figure: [txt(`1 ${big} = 1000 ${small}`, `1 ${big} = 1000 ${word}`)],
    question: say(`Wie viele ${small} sind $1 ${big}?`, `How many ${word} are $1 ${big}?`, k),
    answer: k * 1000,
    solution: say(`$1 · 1000 = $2 ${small}.`, `$1 · 1000 = $2 ${word}.`, k, k * 1000),
  };
}
/** Vier Angaben in verschiedenen Einheiten; die größte Zahl gehört nie zur größten Menge. */
function kindLargest(rand: Rand, round: number): Draft {
  const units = (round % 2 ? ['kB', 'MB', 'GB', 'TB'] : ['Byte', 'kB', 'MB', 'GB']) as Unit[];
  const values = [int(rand, 90, 99) * 10, int(rand, 40, 80) * 10, int(rand, 15, 60), int(rand, 2, 9)];
  const list = values.map((x, i) => ({ x, u: units[i]! }));
  const label = (e: { x: number; u: Unit }) => txt(`${e.x} ${e.u}`, `${e.x} ${e.u === 'Byte' ? 'bytes' : e.u}`);
  const large = round % 4 < 2;
  const order = large ? [...list].reverse() : list;
  const best = order[0]!;
  return {
    question: txt(`Welche Datenmenge ist die ${large ? 'größte' : 'kleinste'}?`, `Which amount of data is the ${large ? 'largest' : 'smallest'}?`),
    ...choice(order.map(label), rand),
    solution: txt(`${best.x} ${best.u}. Zuerst auf die Einheit achten: Jede ist 1000-mal so groß wie die vorige.`, `${label(best).en}. Look at the unit first: each one is 1000 times as large as the one before.`),
  };
}
function kindText(rand: Rand): Draft {
  const pages = int(rand, 3, 60) * 5;
  const chars = pick([1000, 2000, 3000], rand);
  const kb = (pages * chars) / 1000;
  return {
    figure: [say('$1 Seiten', '$1 pages', pages), say('je $1 Zeichen', '$1 characters each', chars), txt('1 Byte je Zeichen', '1 byte per character')],
    question: txt('Wie viele kB braucht der Text?', 'How many kB does the text need?'),
    answer: kb,
    solution: say('$1 · $2 = $3 Byte, geteilt durch 1000 sind das $4 kB.', '$1 · $2 = $3 bytes, divided by 1000 that is $4 kB.', pages, chars, pages * chars, kb),
  };
}
function kindGrow(rand: Rand, round: number): Draft {
  const mb = int(rand, 2, 9);
  const cases = [
    {
      f: 4,
      de: 'Ein Bild bekommt doppelt so viele Pixel in der Breite und doppelt so viele in der Höhe.',
      en: 'A picture gets twice as many pixels in width and twice as many in height.',
      sde: '2 · 2 = 4-mal so viele Pixel',
      sen: '2 · 2 = 4 times as many pixels',
    },
    { f: 3, de: 'Eine Tonaufnahme wird dreimal so lang.', en: 'A sound recording becomes three times as long.', sde: '3-mal so viele Messwerte', sen: '3 times as many samples' },
    {
      f: 9,
      de: 'Ein Bild bekommt dreimal so viele Pixel in der Breite und dreimal so viele in der Höhe.',
      en: 'A picture gets three times as many pixels in width and three times as many in height.',
      sde: '3 · 3 = 9-mal so viele Pixel',
      sen: '3 · 3 = 9 times as many pixels',
    },
    { f: 2, de: 'Eine Tonaufnahme wird in Stereo statt in Mono gespeichert.', en: 'A sound recording is stored in stereo instead of mono.', sde: 'zwei Kanäle statt einem', sen: 'two channels instead of one' },
  ];
  const c = cases[round % cases.length]!;
  return {
    figure: [txt(`vorher: ${mb} MB`, `before: ${mb} MB`), txt('nachher: ? MB', 'after: ? MB')],
    question: txt(`${c.de} Alles andere bleibt gleich. Wie viele MB sind es dann (unkomprimiert)?`, `${c.en} Everything else stays the same. How many MB is it then (uncompressed)?`),
    answer: mb * c.f,
    solution: txt(`Es sind ${c.sde}: ${mb} · ${c.f} = ${mb * c.f} MB.`, `There are ${c.sen}: ${mb} · ${c.f} = ${mb * c.f} MB.`),
  };
}
function kindSimpleTime(rand: Rand, round: number): Draft {
  const per = pick([2, 4, 5, 10, 20], rand);
  const s = int(rand, 3, 30);
  if (round % 2)
    return {
      figure: [txt(`${per} MB je Sekunde`, `${per} MB per second`), txt(`${s} Sekunden`, `${s} seconds`)],
      question: txt('Wie viele MB werden in dieser Zeit übertragen?', 'How many MB are transferred in this time?'),
      answer: per * s,
      solution: say('$1 · $2 = $3 MB.', '$1 · $2 = $3 MB.', per, s, per * s),
    };
  return {
    figure: [txt(`Datei: ${per * s} MB`, `File: ${per * s} MB`), txt(`${per} MB je Sekunde`, `${per} MB per second`)],
    question: txt('Wie viele Sekunden dauert die Übertragung?', 'How many seconds does the transfer take?'),
    answer: s,
    solution: say('$1 : $2 = $3 s.', '$1 ÷ $2 = $3 s.', per * s, per, s),
  };
}
const TERMS: readonly Fact[] = [
  {
    q: txt('Wie viele Bit hat ein Byte?', 'How many bits are in one byte?'),
    o: [both('8'), both('10'), both('100'), both('1000')],
    s: txt('1 Byte sind 8 Bit. Erst ab kB geht es in Tausenderschritten weiter.', '1 byte is 8 bits. Steps of a thousand only start with kB.'),
  },
  {
    q: txt('Was braucht unkomprimiert am meisten Speicher?', 'What needs the most storage, uncompressed?'),
    o: [txt('1 Minute Video', '1 minute of video'), txt('1 Minute Musik', '1 minute of music'), txt('ein Foto', 'one photo'), txt('der Text eines Buches', 'the text of a book')],
    s: txt('Ein Video besteht aus vielen Bildern: 25 oder mehr in jeder Sekunde.', 'A video consists of many pictures: 25 or more every second.'),
  },
  {
    q: txt('Ein Foto hat 4 MB, der Text eines Buches 600 kB. Was stimmt?', 'A photo has 4 MB, the text of a book 600 kB. What is true?'),
    o: [
      txt('Das Foto braucht mehr Speicher.', 'The photo needs more storage.'),
      txt('Das Buch braucht mehr Speicher.', 'The book needs more storage.'),
      txt('Beide brauchen gleich viel.', 'Both need the same.'),
      txt('Das kann man nicht vergleichen.', 'They cannot be compared.'),
    ],
    s: txt('4 MB sind 4000 kB, also mehr als 600 kB. Auf die Einheit kommt es an.', '4 MB is 4000 kB, which is more than 600 kB. The unit matters.'),
  },
  {
    q: txt('Was heißt „komprimieren“?', 'What does “compress” mean?'),
    o: [
      txt('Daten so umschreiben, dass sie weniger Speicher brauchen', 'Rewriting data so that it needs less storage'),
      txt('Daten auf einen anderen Speicher verschieben', 'Moving data to another storage device'),
      txt('Daten verschlüsseln', 'Encrypting data'),
      txt('Daten löschen', 'Deleting data'),
    ],
    s: txt('Fotos, Musik und Videos werden fast immer komprimiert gespeichert.', 'Photos, music and videos are almost always stored compressed.'),
  },
  {
    q: txt('Welche Angabe ist eine Bitrate?', 'Which of these is a bit rate?'),
    o: [both('50 Mbit/s'), both('50 MB'), both('50 s'), both('50 GiB')],
    s: txt('Die Bitrate sagt, wie viele Bit in jeder Sekunde übertragen werden.', 'The bit rate says how many bits are transferred every second.'),
  },
  {
    q: txt('In welcher Reihenfolge werden die Einheiten größer?', 'In which order do the units get larger?'),
    o: [both('kB, MB, GB, TB'), both('MB, kB, GB, TB'), both('kB, GB, MB, TB'), both('TB, GB, MB, kB')],
    s: txt('Kilo, Mega, Giga, Tera: Jede Einheit ist 1000-mal so groß wie die vorige.', 'Kilo, mega, giga, tera: each unit is 1000 times as large as the one before.'),
  },
  {
    q: txt('Ein Bild wird doppelt so breit und doppelt so hoch. Wie wächst der Speicherbedarf?', 'A picture becomes twice as wide and twice as high. How does the storage needed grow?'),
    o: [
      txt('Er wird viermal so groß.', 'It becomes four times as large.'),
      txt('Er wird doppelt so groß.', 'It doubles.'),
      txt('Er bleibt gleich.', 'It stays the same.'),
      txt('Er wird achtmal so groß.', 'It becomes eight times as large.'),
    ],
    s: txt('2 · 2 = 4: Es gibt viermal so viele Pixel, und jedes braucht gleich viel Speicher.', '2 · 2 = 4: there are four times as many pixels, and each needs the same storage.'),
  },
  {
    q: txt('Du willst wissen, ob ein Film noch auf den Stick passt. Was vergleichst du?', 'You want to know whether a film still fits on the stick. What do you compare?'),
    o: [
      txt('Größe des Films und freier Speicher', 'Size of the film and free storage'),
      txt('Größe des Films und Bitrate', 'Size of the film and bit rate'),
      txt('Dauer des Films und Größe des Sticks', 'Length of the film and size of the stick'),
      txt('Zahl der Dateien und Bitrate', 'Number of files and bit rate'),
    ],
    s: txt('Beides sind Datenmengen in Byte. Die Bitrate sagt nur, wie schnell das Kopieren geht.', 'Both are amounts of data in bytes. The bit rate only says how fast copying goes.'),
  },
  {
    q: txt('Ein Text braucht 2 MB, ein Foto auch. Was haben beide gemeinsam?', 'A text needs 2 MB, and so does a photo. What do they have in common?'),
    o: [
      txt('Sie bestehen aus gleich vielen Bit.', 'They consist of the same number of bits.'),
      txt('Sie zeigen denselben Inhalt.', 'They show the same content.'),
      txt('Sie haben gleich viele Pixel.', 'They have the same number of pixels.'),
      txt('Sie haben gleich viele Buchstaben.', 'They have the same number of letters.'),
    ],
    s: txt('Die Datenmenge sagt nur, wie viele Bit es sind, nicht, was sie bedeuten.', 'The amount of data only says how many bits there are, not what they mean.'),
  },
];

/* ---------------- Erhöhtes Niveau ---------------- */
function kindPicture(rand: Rand): Draft {
  const [w, h] = pick(
    [
      [200, 100],
      [400, 200],
      [400, 300],
      [800, 600],
      [1000, 500],
      [1200, 800],
    ] as const,
    rand,
  );
  const depth = pick([8, 16, 24, 1], rand);
  const bytes = (w * h * depth) / 8;
  const kb = bytes / 1000;
  return {
    figure: [txt(`${w} × ${h} Pixel`, `${w} × ${h} pixels`), txt(`${depth} Bit je Pixel`, `${depth} ${depth === 1 ? 'bit' : 'bits'} per pixel`)],
    question: txt('Wie viele kB braucht das Bild unkomprimiert?', 'How many kB does the picture need uncompressed?'),
    answer: kb,
    solution: say(`$1 · $2 · $3 = $4 Bit, geteilt durch 8 sind das $5 Byte = ${short(kb, 'de', 4)} kB.`, `$1 · $2 · $3 = $4 bits, divided by 8 that is $5 bytes = ${short(kb, 'en', 4)} kB.`, w, h, depth, bytes * 8, bytes),
  };
}
function kindBitrate(rand: Rand, round: number): Draft {
  const rate = pick([8, 16, 40, 80, 100, 200], rand);
  const s = int(rand, 2, 12) * 5;
  const mb = (rate / 8) * s;
  // Halbe MB vermeiden: dann doppelt so lange
  const t = Number.isInteger(mb) ? s : s * 2;
  const m = (rate / 8) * t;
  if (round % 2)
    return {
      figure: [`${rate} Mbit/s`],
      question: txt(`Wie viele Sekunden dauert es, ${short(m, 'de')} MB zu übertragen?`, `How many seconds does it take to transfer ${short(m, 'en')} MB?`),
      answer: t,
      solution: say('$1 MB sind $2 Mbit. $2 : $3 = $4 s.', '$1 MB is $2 Mbit. $2 ÷ $3 = $4 s.', m, m * 8, rate, t),
    };
  return {
    figure: [`${rate} Mbit/s`, txt(`${t} Sekunden`, `${t} seconds`)],
    question: txt('Wie viele MB werden in dieser Zeit übertragen?', 'How many MB are transferred in this time?'),
    answer: m,
    solution: say('$1 · $2 = $3 Mbit, geteilt durch 8 sind das $4 MB.', '$1 · $2 = $3 Mbit, divided by 8 that is $4 MB.', rate, t, m * 8, m),
  };
}
function kindBinary(rand: Rand, round: number): Draft {
  const k = int(rand, 2, 9);
  const bin = 'KiB';
  const dec = 'kB';
  if (round % 2)
    return {
      figure: [`${k} ${bin}`, `${k} ${dec}`],
      question: txt(`Um wie viele Byte ist ${k} ${bin} mehr als ${k} ${dec}?`, `By how many bytes is ${k} ${bin} more than ${k} ${dec}?`),
      answer: k * 24,
      solution: say(`$1 · 1024 = $2 und $1 · 1000 = $3. Der Unterschied ist $4 Byte.`, `$1 · 1024 = $2 and $1 · 1000 = $3. The difference is $4 bytes.`, k, k * bytesPer(bin), k * bytesPer(dec), k * 24),
    };
  const [a, b] = pick(
    [
      ['KiB', 'Byte'],
      ['MiB', 'KiB'],
      ['GiB', 'MiB'],
    ] as const,
    rand,
  );
  const word = b === 'Byte' ? 'bytes' : b;
  return {
    figure: [txt(`1 ${a} = 1024 ${b}`, `1 ${a} = 1024 ${word}`)],
    question: txt(`Wie viele ${b} sind ${k} ${a}?`, `How many ${word} are ${k} ${a}?`),
    answer: k * 1024,
    solution: say(`$1 · 1024 = $2 ${b}.`, `$1 · 1024 = $2 ${word}.`, k, k * 1024),
  };
}
function kindSound(rand: Rand): Draft {
  const rate = pick([8000, 16000, 48000], rand);
  const depth = pick([8, 16], rand);
  const ch = pick([1, 2], rand);
  const s = int(rand, 1, 6) * 10;
  const kb = (rate * depth * ch * s) / 8000;
  return {
    figure: [
      txt(`${rate} Messwerte je Sekunde`, `${rate} samples per second`),
      txt(`${depth} Bit je Messwert`, `${depth} bits per sample`),
      txt(ch === 1 ? '1 Kanal (mono)' : '2 Kanäle (stereo)', ch === 1 ? '1 channel (mono)' : '2 channels (stereo)'),
      txt(`${s} Sekunden`, `${s} seconds`),
    ],
    question: txt('Wie viele kB braucht die Aufnahme unkomprimiert?', 'How many kB does the recording need uncompressed?'),
    answer: kb,
    solution: txt(
      `${short(rate, 'de')} · ${depth} · ${ch} · ${s} = ${short(kb * 8000, 'de')} Bit, geteilt durch 8 und durch 1000: ${short(kb, 'de')} kB.`,
      `${short(rate, 'en')} · ${depth} · ${ch} · ${s} = ${short(kb * 8000, 'en')} bits, divided by 8 and by 1000: ${short(kb, 'en')} kB.`,
    ),
  };
}
function kindFit(rand: Rand, round: number): Draft {
  const gb = pick([8, 16, 32, 64], rand);
  const film = round % 2 === 1;
  const mb = film ? pick([500, 800, 2000], rand) : pick([2, 4, 5], rand);
  const n = (gb * 1000) / mb;
  return {
    figure: [txt(`Speicher: ${gb} GB`, `Storage: ${gb} GB`), txt(`${film ? 'Video' : 'Foto'}: ${mb} MB`, `${film ? 'Video' : 'Photo'}: ${mb} MB`)],
    question: txt(`Wie viele ${film ? 'solche Videos' : 'solche Fotos'} passen auf den leeren Speicher?`, `How many such ${film ? 'videos' : 'photos'} fit on the empty storage?`),
    answer: Math.floor(n),
    solution: say('$1 GB sind $2 MB. $2 : $3 = $4.', '$1 GB is $2 MB. $2 ÷ $3 = $4.', gb, gb * 1000, mb, n),
  };
}
const EXPERT: readonly Fact[] = [
  {
    q: txt('Die Leitung schafft 100 Mbit/s. Eine Datei mit 100 MB braucht …', 'The connection reaches 100 Mbit/s. A file with 100 MB takes …'),
    o: [both('8 s'), both('1 s'), both('10 s'), txt('0,8 s', '0.8 s')],
    s: txt('100 MB sind 800 Mbit. 800 : 100 = 8 s.', '100 MB is 800 Mbit. 800 ÷ 100 = 8 s.'),
  },
  {
    q: txt('Ein neuer Stick mit 64 GB zeigt nur etwa 59,6 GiB an. Warum?', 'A new 64 GB stick shows only about 59.6 GiB. Why?'),
    o: [
      txt('Es sind dieselben Bytes, nur in einer größeren Einheit gezählt.', 'They are the same bytes, just counted in a larger unit.'),
      txt('Der Stick ist kaputt.', 'The stick is broken.'),
      txt('4,4 GB sind schon mit Dateien belegt.', '4.4 GB are already filled with files.'),
      txt('Beim Verkauf wurde falsch gemessen.', 'It was measured wrongly when sold.'),
    ],
    s: txt('1 GiB hat 1 073 741 824 Byte, 1 GB hat 1 000 000 000 Byte.', '1 GiB has 1 073 741 824 bytes, 1 GB has 1 000 000 000 bytes.'),
  },
  {
    q: txt('Warum ist ein Film viel kleiner als die Rechnung Breite · Höhe · Farbtiefe · Bilder?', 'Why is a film much smaller than width · height · colour depth · frames suggests?'),
    o: [
      txt('Er ist komprimiert: Gleiches in aufeinanderfolgenden Bildern wird nicht neu gespeichert.', 'It is compressed: what stays the same between frames is not stored again.'),
      txt('Filme haben keine Farben.', 'Films have no colours.'),
      txt('Filme werden in Byte statt in Bit gespeichert.', 'Films are stored in bytes instead of bits.'),
      txt('Die Rechnung gilt nur für Fotos.', 'The calculation only holds for photos.'),
    ],
    s: txt('Die Rechnung liefert die Größe ohne Komprimierung. Bei Filmen spart Komprimieren besonders viel.', 'The calculation gives the size without compression. Compression saves a lot with films.'),
  },
  {
    q: txt('Welche Änderung vergrößert ein unkomprimiertes Bild am stärksten?', 'Which change makes an uncompressed picture grow the most?'),
    o: [
      txt('Breite und Höhe verdreifachen', 'Tripling width and height'),
      txt('Farbtiefe von 8 auf 24 Bit erhöhen', 'Raising the colour depth from 8 to 24 bits'),
      txt('Nur die Breite verdoppeln', 'Doubling only the width'),
      txt('Breite und Höhe verdoppeln', 'Doubling width and height'),
    ],
    s: txt('Verdreifachen in beide Richtungen: 3 · 3 = 9-mal so viel. Die anderen: 3-mal, 2-mal, 4-mal.', 'Tripling in both directions: 3 · 3 = 9 times as much. The others: 3 times, 2 times, 4 times.'),
  },
  {
    q: txt('Du lädst 1 GB. Welche Leitung braucht dafür ungefähr 80 Sekunden?', 'You download 1 GB. Which connection takes about 80 seconds?'),
    o: [both('100 Mbit/s'), both('10 Mbit/s'), both('16 Mbit/s'), both('1000 Mbit/s')],
    s: txt('1 GB sind 8000 Mbit. 8000 : 100 = 80 s.', '1 GB is 8000 Mbit. 8000 ÷ 100 = 80 s.'),
  },
  {
    q: txt('Was ist mehr: 1 TB oder 1 TiB?', 'Which is more: 1 TB or 1 TiB?'),
    o: [txt('1 TiB, etwa 10 % mehr', '1 TiB, about 10% more'), txt('1 TB, etwa 10 % mehr', '1 TB, about 10% more'), txt('Beide sind gleich.', 'They are equal.'), txt('1 TiB, etwa 1000-mal so viel', '1 TiB, about 1000 times as much')],
    s: txt('1024 · 1024 · 1024 · 1024 Byte sind rund 1,1 TB. Bei KiB sind es nur 2,4 % mehr.', '1024 · 1024 · 1024 · 1024 bytes is about 1.1 TB. For KiB it is only 2.4% more.'),
  },
  {
    q: txt('Eine Aufnahme wird mit 8 statt 16 Bit je Messwert und in mono statt stereo gespeichert. Wie groß ist sie?', 'A recording is stored with 8 instead of 16 bits per sample and in mono instead of stereo. How large is it?'),
    o: [txt('ein Viertel so groß', 'a quarter as large'), txt('halb so groß', 'half as large'), txt('gleich groß', 'the same size'), txt('ein Achtel so groß', 'an eighth as large')],
    s: txt('Zwei Faktoren werden halbiert: 2 · 2 = 4, also bleibt ein Viertel.', 'Two factors are halved: 2 · 2 = 4, so a quarter remains.'),
  },
  {
    q: txt('Ein Download zeigt „12 MB/s“. Welche Bitrate ist das?', 'A download shows “12 MB/s”. Which bit rate is that?'),
    o: [both('96 Mbit/s'), both('12 Mbit/s'), txt('1,5 Mbit/s', '1.5 Mbit/s'), both('120 Mbit/s')],
    s: txt('1 Byte sind 8 Bit: 12 · 8 = 96 Mbit/s.', '1 byte is 8 bits: 12 · 8 = 96 Mbit/s.'),
  },
  {
    q: txt('Ein Download ist auf 2000 s geschätzt, dauert aber länger. Welche Erklärung passt?', 'A download is estimated at 2000 s but takes longer. Which explanation fits?'),
    o: [
      txt('Die Bitrate schwankt und Zusatzdaten kommen dazu.', 'The bit rate varies and extra data is added.'),
      txt('Die Datei wird beim Laden größer.', 'The file grows while loading.'),
      txt('Beim Laden zählt 1 Byte als 10 Bit.', 'While loading, 1 byte counts as 10 bits.'),
      txt('Große Dateien haben eine kleinere Bitrate.', 'Large files have a lower bit rate.'),
    ],
    s: txt('Die Rechnung nimmt die volle Bitrate von Anfang bis Ende an. Das ist eine Vereinfachung.', 'The calculation assumes the full bit rate from start to end. That is a simplification.'),
  },
];

const MAKERS: readonly Maker[] = [kindConvert, kindLargest, kindText, kindGrow, kindSimpleTime, fact(TERMS), kindPicture, kindBitrate, kindBinary, kindSound, kindFit, fact(EXPERT)];
/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 6607 + 41);
  return { n, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, ...MAKERS[kind - 1]!(rand, round) };
}
export type Verdict = 'ok' | 'wrong' | 'invalid';
/** Zahl aus der Eingabe: Komma oder Punkt, Leerzeichen in großen Zahlen erlaubt. */
export function readNumber(raw: string): number | null {
  const s = raw
    .replace(/([kMGT]i?B|Byte|bytes?|bits?|Sekunden|seconds|s|sek)\s*$/i, '')
    .replace(/[\s\u202f\u00a0]/g, '')
    .replace(',', '.');
  return /^\d{1,9}(\.\d{1,3})?$/.test(s) ? Number(s) : null;
}
/** Einheit in einer Schreibweise: „Sekunden“ wie „s“, „bytes“ wie „Byte“. */
const unitOf = (raw: string): string => raw.toLowerCase().replace(/^(sekunden|seconds|sek)$/, 's').replace(/^(byte|bit)s$/, '$1');
/** Steht hinter der Zahl eine andere Einheit als die gefragte? „2000 MB“ sind nicht 2000 kB. */
function wrongUnit(task: Task, raw: string): boolean {
  const typed = raw.match(/\d\s*([a-z]+)\s*$/i)?.[1];
  const asked = task.question.en.match(/how many ([a-z]+)/i)?.[1];
  if (!typed || !asked) return false;
  return unitOf(typed) !== unitOf(asked) && /^([kmgt]i?b|byte|bit|s)$/.test(unitOf(asked));
}
/** Prüft die Eingabe: Nummer der Antwort oder eine Zahl. */
export function checkTask(task: Task, raw: string): Verdict {
  raw = joinThousands(raw, task.answer);
  const k = readNumber(raw);
  if (k === null) return 'invalid';
  if (!task.options && wrongUnit(task, raw)) return 'wrong';
  if (!task.options) return Math.abs(k - task.answer) < 1e-6 ? 'ok' : 'wrong';
  if (!Number.isInteger(k) || k < 1 || k > task.options.length) return 'invalid';
  return k - 1 === task.answer ? 'ok' : 'wrong';
}
