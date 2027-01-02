/**
 * Übungsaufgaben: 12 Arten, 1 bis 6 auf dem Grundniveau, 7 bis 12 auf erhöhtem
 * Niveau. Die Werte wechseln mit der Aufgabennummer (reproduzierbar); alle
 * Lösungen werden aus den gezeigten Werten berechnet.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { txt, type Txt } from './data';
import { BITS_PER_COLOR, indexBits, storage } from './image';
import { assign, countsOf, dist2, means, sse, type Pt } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface TaskTable {
  head: Txt[];
  rows: Txt[][];
}
export interface TaskMap {
  points: readonly Pt[];
  centers: readonly Pt[];
  labels: readonly number[] | null;
  domain: number;
}
export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  table: TaskTable | null;
  map: TaskMap | null;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  photo: ImageKey;
}

type Rand = () => number;
const both = (f: (l: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));
/** Zahl mit Dezimalkomma (deutsch) und echtem Minuszeichen. */
export const num = (x: number): Txt => {
  const s = String(Math.round(x * 100) / 100).replace('-', '−');
  return txt(s.replace('.', ','), s);
};
const at = (p: Pt, l: 'de' | 'en') => `(${num(p[0]!)[l]} | ${num(p[1]!)[l]})`;
const int = (rand: Rand, lo: number, hi: number): number => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}

type Body = Omit<Task, 'n' | 'kind' | 'level'>;
const base = { table: null, map: null, options: null } as const;
const centreName = (i: number): Txt => txt(`Zentrum ${i + 1}`, `centre ${i + 1}`);

/** Zentren und ein Punkt, dessen nächstes Zentrum eindeutig ist. */
function clearCase(rand: Rand, k: number): { centers: number[][]; point: number[]; d: number[] } {
  for (;;) {
    const centers = Array.from({ length: k }, () => [int(rand, 1, 9), int(rand, 1, 9)]);
    const point = [int(rand, 1, 9), int(rand, 1, 9)];
    const d = centers.map((c) => dist2(point, c));
    const sorted = [...d].sort((a, b) => a - b);
    const apart = centers.every((c, i) => centers.every((e, j) => i === j || dist2(c, e) >= 9));
    if (apart && sorted[0]! > 0 && sorted[1]! - sorted[0]! >= 3) return { centers, point, d };
  }
}

/** Punkte, die je eindeutig zu einem von zwei Zentren gehören. */
function twoGroups(rand: Rand, size: number): { points: number[][]; centers: number[][]; labels: number[] } {
  for (;;) {
    const centers = [
      [int(rand, 1, 4), int(rand, 1, 9)],
      [int(rand, 6, 9), int(rand, 1, 9)],
    ];
    const points = Array.from({ length: size }, () => [int(rand, 1, 9), int(rand, 1, 9)]);
    const labels = assign(points, centers);
    const distinct = new Set(points.map((p) => p.join('|'))).size === size;
    const clear = points.every((p) => Math.abs(dist2(p, centers[0]!) - dist2(p, centers[1]!)) >= 2 && centers.every((c) => dist2(p, c) > 0));
    const counts = countsOf(labels, 2);
    if (distinct && clear && counts[0]! >= 2 && counts[1]! >= 2) return { points, centers, labels };
  }
}

/** Drei oder vier Punkte, deren Mittelwerte höchstens zwei Nachkommastellen haben (`whole`: ganze Zahlen). */
function meanPoints(rand: Rand, whole = false): number[][] {
  const m = rand() < 0.5 ? 3 : 4;
  for (;;) {
    const list = Array.from({ length: m }, () => [int(rand, 1, 9), int(rand, 1, 9)]);
    const fine = [0, 1].every((d) => (m === 4 && !whole) || list.reduce((s, p) => s + p[d]!, 0) % m === 0);
    if (fine) return list;
  }
}

const pointTable = (points: readonly Pt[]): TaskTable => ({
  head: [txt('Punkt', 'point'), txt('x', 'x'), txt('y', 'y')],
  rows: points.map((p, i) => [num(i + 1), num(p[0]!), num(p[1]!)]),
});
const sumText = (values: readonly number[], l: 'de' | 'en') => values.map((x) => num(x)[l]).join(' + ');

interface Fact {
  q: Txt;
  /** Die erste Antwort ist die richtige. */
  items: readonly [Txt, Txt, Txt];
  why: Txt;
}

/** Was folgt worauf? */
const ORDER: readonly Fact[] = [
  {
    q: txt('Die Zentren sind gesetzt. Was kommt als Nächstes?', 'The centres have been placed. What comes next?'),
    items: [txt('Jeder Punkt kommt zum nächsten Zentrum.', 'Each point joins the nearest centre.'), txt('Jedes Zentrum rückt in die Mitte aller Punkte.', 'Each centre moves to the middle of all points.'), txt('Das Verfahren ist zu Ende.', 'The method is finished.')],
    why: txt('Erst wenn die Punkte verteilt sind, gibt es Gruppen, deren Mitte man berechnen kann.', 'Only once the points are distributed are there groups whose middle can be calculated.'),
  },
  {
    q: txt('Alle Punkte sind zugeordnet. Was kommt als Nächstes?', 'All points have been assigned. What comes next?'),
    items: [txt('Jedes Zentrum rückt in die Mitte seiner Gruppe.', 'Each centre moves to the middle of its group.'), txt('Es kommen neue Punkte dazu.', 'New points are added.'), txt('Die Gruppen bekommen Namen.', 'The groups get names.')],
    why: txt('Der neue Ort ist der Mittelwert der x-Werte und der Mittelwert der y-Werte der Gruppe.', 'The new place is the mean of the x values and the mean of the y values of the group.'),
  },
  {
    q: txt('Die Zentren wurden gerade verschoben. Was kommt als Nächstes?', 'The centres have just been moved. What comes next?'),
    items: [txt('Alle Punkte werden neu zugeordnet.', 'All points are assigned again.'), txt('Die Zentren werden noch einmal verschoben.', 'The centres are moved once more.'), txt('Jeder Punkt behält für immer seine Gruppe.', 'Each point keeps its group for good.')],
    why: txt('Nach dem Verschieben kann ein anderes Zentrum näher sein als bisher.', 'After moving, another centre can be closer than before.'),
  },
  {
    q: txt('Beim Zuordnen wechselt kein einziger Punkt die Gruppe. Was bedeutet das?', 'In an assignment step not a single point changes its group. What does that mean?'),
    items: [txt('Das Verfahren ist fertig.', 'The method is finished.'), txt('Die Fehlersumme ist jetzt 0.', 'The error sum is now 0.'), txt('Es wurde das beste Ergebnis überhaupt gefunden.', 'The best result possible has been found.')],
    why: txt('Gleiche Gruppen geben gleiche Mittelpunkte: Nichts ändert sich mehr. Besser kann ein anderer Start trotzdem sein.', 'Same groups give same middles: nothing changes any more. Another start can still be better.'),
  },
];

const BASICS: readonly Fact[] = [
  {
    q: txt('Welche Angaben braucht k-Means zu den Punkten?', 'What information about the points does k-means need?'),
    items: [txt('Nur ihre Werte, keine Beschriftung.', 'Only their values, no labels.'), txt('Zu jedem Punkt den richtigen Gruppennamen.', 'The correct group name for each point.'), txt('Für jede Gruppe ein Beispielfoto.', 'An example photo for each group.')],
    why: txt('Das nennt man unüberwachtes Lernen: Niemand sagt vorher, welcher Punkt wohin gehört.', 'This is called unsupervised learning: nobody says beforehand which point belongs where.'),
  },
  {
    q: txt('Was legt die Zahl k fest?', 'What does the number k set?'),
    items: [txt('Wie viele Gruppen gebildet werden.', 'How many groups are formed.'), txt('Wie viele Punkte jede Gruppe hat.', 'How many points each group has.'), txt('Wie viele Nachbarn befragt werden.', 'How many neighbours are asked.')],
    why: txt('k gibt man vor. Die Befragung von Nachbarn gehört zu „k-nächste Nachbarn“, einem anderen Verfahren.', 'You choose k. Asking neighbours belongs to “k-nearest neighbours”, a different method.'),
  },
  {
    q: txt('Ein Zentrum hat nach dem Zuordnen keinen einzigen Punkt. Was passiert in dieser Simulation?', 'After assigning, a centre has not a single point. What happens in this simulation?'),
    items: [txt('Es bleibt stehen; seine Gruppe ist leer.', 'It stays where it is; its group is empty.'), txt('Es rückt an den Ursprung (0 | 0).', 'It moves to the origin (0 | 0).'), txt('Das Verfahren bricht mit einem Fehler ab.', 'The method stops with an error.')],
    why: txt('Ohne Punkte gibt es keinen Mittelwert. Manche Programme setzen ein solches Zentrum stattdessen neu.', 'Without points there is no mean. Some programs place such a centre anew instead.'),
  },
  {
    q: txt('k-Means hat drei Gruppen gefunden. Was weiß man jetzt über ihre Bedeutung?', 'k-means has found three groups. What do we now know about their meaning?'),
    items: [txt('Nichts: Menschen müssen die Gruppen deuten.', 'Nothing: people have to interpret the groups.'), txt('Gruppe 1 ist immer die wichtigste.', 'Group 1 is always the most important.'), txt('Das Programm kennt die Namen der Gruppen.', 'The program knows the names of the groups.')],
    why: txt('k-Means rechnet nur mit Abständen. Die Nummern hängen vom Start ab.', 'k-means only calculates with distances. The numbers depend on the start.'),
  },
];

const LIMITS: readonly Fact[] = [
  {
    q: txt('Ein Merkmal reicht von 100 bis 200, das andere von 0 bis 10. Was passiert ohne Umrechnen?', 'One feature ranges from 100 to 200, the other from 0 to 10. What happens without rescaling?'),
    items: [txt('Das Merkmal mit den großen Zahlen bestimmt fast allein die Gruppen.', 'The feature with the large numbers decides the groups almost alone.'), txt('Beide Merkmale zählen genau gleich viel.', 'Both features count exactly the same.'), txt('k-Means lässt sich nicht starten.', 'k-means cannot be started.')],
    why: txt('Im Abstand zählt der Zahlenunterschied, nicht die Einheit.', 'The distance counts the difference in numbers, not the unit.'),
  },
  {
    q: txt('Welche Form von Gruppen findet k-Means gut?', 'Which shape of groups does k-means find well?'),
    items: [txt('Rundliche, ähnlich große Gruppen mit Abstand.', 'Roundish groups of similar size with space between.'), txt('Zwei Ringe ineinander.', 'Two rings inside one another.'), txt('Zwei lange, dünne Streifen nebeneinander.', 'Two long, thin strips next to one another.')],
    why: txt('Jeder Punkt geht zum nächsten Zentrum. Dadurch entstehen Gebiete mit geraden Grenzen.', 'Each point goes to the nearest centre. This creates regions with straight borders.'),
  },
  {
    q: txt('Die Daten sind reine Zufallspunkte. Was liefert k-Means mit k = 3?', 'The data are pure random points. What does k-means return with k = 3?'),
    items: [txt('Trotzdem drei Gruppen.', 'Three groups all the same.'), txt('Die Meldung „keine Gruppen“.', 'The message “no groups”.'), txt('Eine einzige Gruppe.', 'A single group.')],
    why: txt('k-Means prüft nicht, ob es Gruppen gibt. Es teilt immer in k Teile.', 'k-means does not check whether there are groups. It always splits into k parts.'),
  },
  {
    q: txt('Ein Punkt liegt sehr weit von allen anderen. Warum kann er stören?', 'One point lies very far from all others. Why can it disturb?'),
    items: [txt('Er zieht ein Zentrum zu sich, weil Abstände quadriert zählen.', 'It pulls a centre towards itself because distances count squared.'), txt('Er wird nie einer Gruppe zugeordnet.', 'It is never assigned to a group.'), txt('Er ändert die Zahl k.', 'It changes the number k.')],
    why: txt('Ein doppelt so großer Abstand zählt viermal so viel.', 'Twice the distance counts four times as much.'),
  },
];

function body(kind: number, rand: Rand, round: number): Body {
  switch (kind) {
    case 0: {
      const { centers, point, d } = clearCase(rand, 3);
      const best = d.indexOf(Math.min(...d));
      return {
        ...base,
        question: both((l) =>
          l === 'de'
            ? `Zu welchem Zentrum kommt der Punkt ${at(point, l)}? Zentrum 1 ${at(centers[0]!, l)}, Zentrum 2 ${at(centers[1]!, l)}, Zentrum 3 ${at(centers[2]!, l)}.`
            : `Which centre does the point ${at(point, l)} join? Centre 1 ${at(centers[0]!, l)}, centre 2 ${at(centers[1]!, l)}, centre 3 ${at(centers[2]!, l)}.`,
        ),
        map: { points: [point], centers, labels: null, domain: 10 },
        options: [0, 1, 2].map(centreName),
        answer: best,
        solution: both((l) => (l === 'de' ? `Abstand²: ${d.map((x, i) => `zu ${i + 1}: ${x}`).join(', ')}. Am kleinsten ist Zentrum ${best + 1}.` : `Distance²: ${d.map((x, i) => `to ${i + 1}: ${x}`).join(', ')}. The smallest is centre ${best + 1}.`)),
        photo: pick<ImageKey>(['nadel', 'pinnwand'], rand),
      };
    }
    case 1: {
      const c = [int(rand, 1, 9), int(rand, 1, 9)];
      const p = [int(rand, 1, 9), c[1]! > 5 ? c[1]! - int(rand, 1, 4) : c[1]! + int(rand, 1, 4)];
      const [dx, dy] = [Math.abs(p[0]! - c[0]!), Math.abs(p[1]! - c[1]!)];
      const d = dx * dx + dy * dy;
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Berechne das Quadrat des Abstands zwischen dem Punkt ${at(p, l)} und dem Zentrum ${at(c, l)}.` : `Calculate the square of the distance between the point ${at(p, l)} and the centre ${at(c, l)}.`)),
        map: { points: [p], centers: [c], labels: null, domain: 10 },
        answer: d,
        solution: both((l) => `${dx}² + ${dy}² = ${dx * dx} + ${dy * dy} = ${d}${l === 'de' ? '. Die Wurzel braucht man zum Vergleichen nicht.' : '. No square root is needed for comparing.'}`),
        photo: 'stadtplan',
      };
    }
    case 2: {
      const points = meanPoints(rand);
      const d = rand() < 0.5 ? 0 : 1;
      const values = points.map((p) => p[d]!);
      const mean = values.reduce((a, b) => a + b, 0) / values.length;
      const axis = d ? 'y' : 'x';
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Diese Punkte bilden eine Gruppe. Welchen ${axis}-Wert bekommt ihr neues Zentrum?` : `These points form a group. Which ${axis} value does its new centre get?`)),
        table: pointTable(points),
        answer: mean,
        solution: both((l) => `${axis} = (${sumText(values, l)}) ${l === 'de' ? ':' : '÷'} ${values.length} = ${num(mean)[l]}`),
        photo: pick<ImageKey>(['obstkorb', 'obstschale'], rand),
      };
    }
    case 3: {
      const g = twoGroups(rand, 7);
      const which = rand() < 0.5 ? 0 : 1;
      const counts = countsOf(g.labels, 2);
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Ordne jeden der 7 Punkte dem näheren Zentrum zu. Wie viele Punkte bekommt Zentrum ${which + 1}? (1: ${at(g.centers[0]!, l)}, 2: ${at(g.centers[1]!, l)}; Kreis = 1, Quadrat = 2)` : `Assign each of the 7 points to the nearer centre. How many points does centre ${which + 1} get? (1: ${at(g.centers[0]!, l)}, 2: ${at(g.centers[1]!, l)}; circle = 1, square = 2)`)),
        map: { points: g.points, centers: g.centers, labels: null, domain: 10 },
        answer: counts[which]!,
        solution: both((l) => (l === 'de' ? `Zu Zentrum ${which + 1} gehören: ${g.points.filter((_, i) => g.labels[i] === which).map((p) => at(p, l)).join(', ')}. Das sind ${counts[which]}.` : `Centre ${which + 1} gets: ${g.points.filter((_, i) => g.labels[i] === which).map((p) => at(p, l)).join(', ')}. That makes ${counts[which]}.`)),
        photo: 'knopfdose',
      };
    }
    case 4: {
      const f = ORDER[round % ORDER.length]!;
      return { ...base, question: f.q, ...choice(f.items, rand), solution: f.why, photo: (['stuecke', 'regal', 'stapel', 'waesche'] as const)[round % 4]! };
    }
    case 5: {
      const f = BASICS[round % BASICS.length]!;
      return { ...base, question: f.q, ...choice(f.items, rand), solution: f.why, photo: (['murmeln', 'knopfdose', 'haltestelle', 'obstkorb'] as const)[round % 4]! };
    }
    case 6: {
      for (;;) {
        const g = twoGroups(rand, 5);
        const which = rand() < 0.5 ? 0 : 1;
        const members = g.points.filter((_, i) => g.labels[i] === which);
        const d = rand() < 0.5 ? 0 : 1;
        const values = members.map((p) => p[d]!);
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        if (Math.abs(mean * 100 - Math.round(mean * 100)) > 1e-9) continue;
        const axis = d ? 'y' : 'x';
        return {
          ...base,
          question: both((l) => (l === 'de' ? `Zentrum A liegt bei ${at(g.centers[0]!, l)}, Zentrum B bei ${at(g.centers[1]!, l)}. Ordne die Punkte zu und verschiebe die Zentren. Welchen ${axis}-Wert hat das neue Zentrum ${'AB'[which]}?` : `Centre A is at ${at(g.centers[0]!, l)}, centre B at ${at(g.centers[1]!, l)}. Assign the points and move the centres. Which ${axis} value does the new centre ${'AB'[which]} have?`)),
          table: pointTable(g.points),
          answer: mean,
          solution: both((l) => `${l === 'de' ? 'Zu' : 'To'} ${'AB'[which]}: ${members.map((p) => at(p, l)).join(', ')}. ${axis} = (${sumText(values, l)}) ${l === 'de' ? ':' : '÷'} ${values.length} = ${num(mean)[l]}`),
          photo: 'stadtplan',
        };
      }
    }
    case 7: {
      const points = meanPoints(rand, true);
      const c = means(points, points.map(() => 0), [[0, 0]]).centers[0]!;
      const terms = points.map((p) => dist2(p, c));
      const total = sse(points, [c], points.map(() => 0));
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Das Zentrum der Gruppe liegt bei ${at(c, l)}. Wie groß ist die Summe der quadrierten Abstände?` : `The centre of the group is at ${at(c, l)}. What is the sum of the squared distances?`)),
        table: pointTable(points),
        answer: total,
        solution: both((l) => `${sumText(terms, l)} = ${num(total)[l]}`),
        photo: pick<ImageKey>(['murmeln', 'murmel'], rand),
      };
    }
    case 8: {
      const knee = int(rand, 2, 4);
      const values: number[] = [];
      let e = int(rand, 30, 40) * 10;
      for (let k = 1; k <= 5; k++) {
        values.push(e);
        // Der letzte Abfall vor dem Knick ist auch in der Kurve der deutlichste
    const drop = k === knee - 1 ? 0.82 : k === 1 ? 0.42 : 0.48;
    e -= k < knee ? Math.round(e * (drop + rand() * 0.04)) : Math.max(1, Math.round(e * (0.08 + rand() * 0.05)));
      }
      const others = [1, 2, 3, 4, 5].filter((k) => k !== knee);
      const wrong = shuffle(others.filter((k) => k !== 5), rand).slice(0, 1);
      const items = [knee, 5, ...wrong];
      return {
        ...base,
        question: txt('Bei welchem k liegt der Knick (der „Ellenbogen“) der Fehlersumme?', 'At which k is the bend (the “elbow”) of the error sum?'),
        table: { head: [txt('k', 'k'), txt('Fehlersumme', 'error sum')], rows: values.map((x, i) => [num(i + 1), num(x)]) },
        ...choice(items.map((k) => txt(`k = ${k}`, `k = ${k}`)), rand),
        solution: both((l) => (l === 'de' ? `Bis k = ${knee} sinkt die Fehlersumme stark, danach nur noch wenig. Dass sie bei k = 5 am kleinsten ist, spricht nicht für k = 5: Sie sinkt mit k immer weiter.` : `Up to k = ${knee} the error sum falls steeply, after that only a little. Being smallest at k = 5 does not argue for k = 5: it keeps falling as k grows.`)),
        photo: 'regal',
      };
    }
    case 9: {
      const [w, h] = pick([[20, 10], [30, 20], [40, 30], [50, 20], [60, 40], [100, 50]] as const, rand);
      const k = pick([2, 4, 8, 16] as const, rand);
      const st = storage(w * h, k);
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Ein Bild hat ${w} · ${h} Pixel und nur noch ${k} Farben. Gespeichert werden je Pixel die Farbnummer und eine Palette mit ${BITS_PER_COLOR} Bit je Farbe. Wie viele Bit sind das zusammen?` : `A picture has ${w} · ${h} pixels and only ${k} colours left. For each pixel the colour number is stored, plus a palette with ${BITS_PER_COLOR} bits per colour. How many bits is that in total?`)),
        answer: st.after,
        solution: both((l) => `${w} · ${h} · ${indexBits(k)} + ${k} · ${BITS_PER_COLOR} = ${st.image} + ${st.palette} = ${st.after}${l === 'de' ? ` Bit (vorher ${st.before} Bit)` : ` bits (before: ${st.before} bits)`}`),
        photo: pick<ImageKey>(['farbkasten', 'faecher', 'stifte'], rand),
      };
    }
    case 10: {
      const best = int(rand, 30, 80) / 2;
      const list = shuffle([best, best + int(rand, 6, 30), best + int(rand, 32, 60)], rand);
      const winner = list.indexOf(best);
      return {
        ...base,
        question: txt('Dieselben Daten, dasselbe k, drei verschiedene Starts. Welches Ergebnis nimmst du?', 'Same data, same k, three different starts. Which result do you take?'),
        table: { head: [txt('Start', 'start'), txt('Fehlersumme', 'error sum')], rows: list.map((x, i) => [num(i + 1), num(x)]) },
        options: list.map((_, i) => txt(`Start ${i + 1}`, `start ${i + 1}`)),
        answer: winner,
        solution: both((l) => (l === 'de' ? `Start ${winner + 1} mit ${num(best)[l]}: Die kleinste Fehlersumme ist die beste. Die anderen Starts sind in einem örtlichen Minimum hängen geblieben.` : `Start ${winner + 1} with ${num(best)[l]}: the smallest error sum is best. The other starts got stuck in a local minimum.`)),
        photo: 'haltestelle',
      };
    }
    default: {
      const f = LIMITS[round % LIMITS.length]!;
      return { ...base, question: f.q, ...choice(f.items, rand), solution: f.why, photo: (['apfel', 'knopf', 'waesche', 'bus'] as const)[round % 4]! };
    }
  }
}

export function makeTask(n: number): Task {
  const nr = Number.isFinite(n) ? Math.max(1, Math.min(999, Math.floor(n))) : 1;
  const kind = (nr - 1) % TASK_COUNT;
  const round = Math.floor((nr - 1) / TASK_COUNT);
  return { n: nr, kind, level: kind < 6 ? 'basic' : 'advanced', ...body(kind, seededRandom(nr * 7907 + 13), round) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

export function checkTask(task: Task, answer: string): Verdict {
  answer = joinThousands(answer, task.answer);
  const s = String(answer).trim();
  if (task.options) {
    const i = /^\d$/.test(s) ? Number(s) - 1 : -1;
    if (i < 0 || i >= task.options.length) return 'invalid';
    return i === task.answer ? 'ok' : 'wrong';
  }
  const t = s.replace(/\s/g, '').replace(',', '.').replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  return Math.abs(Number(t) - task.answer) < 0.006 ? 'ok' : 'wrong';
}
