/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Inhalte wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { fileSize, HEADER, PER_TRIANGLE } from './mesh';
import { inModel, type Body, type Vec } from './solids';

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
function shuffle<T>(items: readonly T[], rand: Rand): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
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
const same = (s: string): Txt => txt(s, s);
const between = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(list: readonly T[], rand: Rand): T => list[between(rand, 0, list.length - 1)]!;
/** Zahl mit Dezimalkomma bzw. -punkt. */
const dec = (x: number): Txt => txt(String(x).replace('.', ','), String(x));

/* ---------------- Grundniveau ---------------- */
const OPERATIONS: readonly Fact[] = [
  {
    q: txt('Du willst ein rundes Loch durch eine Platte. Was tust du?', 'You want a round hole through a plate. What do you do?'),
    o: [txt('einen Zylinder abziehen', 'subtract a cylinder'), txt('einen Zylinder hinzufügen', 'add a cylinder'), txt('eine Kugel daneben stellen', 'place a sphere next to it'), txt('die Platte kleiner machen', 'make the plate smaller')],
    s: txt('Abziehen nimmt überall Material weg, wo der Zylinder liegt.', 'Subtracting takes away material wherever the cylinder lies.'),
  },
  {
    q: txt('Ein Würfel soll runde Ecken bekommen. Was hilft?', 'A cube should get rounded corners. What helps?'),
    o: [
      txt('mit einer etwas größeren Kugel schneiden', 'intersect it with a slightly larger sphere'),
      txt('eine kleine Kugel hinzufügen', 'add a small sphere'),
      txt('einen zweiten Würfel abziehen', 'subtract a second cube'),
      txt('den Würfel verschieben', 'move the cube'),
    ],
    s: txt('Beim Schneiden bleibt nur, was in beiden Körpern liegt. Die Ecken ragen aus der Kugel heraus und fallen weg.', 'Intersecting keeps only what lies in both solids. The corners stick out of the sphere and disappear.'),
  },
  {
    q: txt('Zwei Quader überlappen sich zur Hälfte und werden vereinigt. Was gilt für den Rauminhalt?', 'Two boxes overlap by half and are united. What is true of the volume?'),
    o: [
      txt('Er ist kleiner als die Summe beider Quader.', 'It is smaller than the sum of both boxes.'),
      txt('Er ist genau die Summe beider Quader.', 'It is exactly the sum of both boxes.'),
      txt('Er ist null.', 'It is zero.'),
      txt('Er ist größer als die Summe beider Quader.', 'It is larger than the sum of both boxes.'),
    ],
    s: txt('Der gemeinsame Teil zählt nur einmal.', 'The common part counts only once.'),
  },
];
/** Rauminhalt eines Quaders mit durchgehendem quaderförmigem Loch in cm³. */
function kindHole(rand: Rand, round: number): Draft {
  const [a, b, c] = [between(rand, 4, 8), between(rand, 4, 7), between(rand, 2, 6)];
  const [p, q] = [between(rand, 1, a - 2), between(rand, 1, b - 2)];
  const [full, hole] = [a * b * c, p * q * c];
  if (round % 2 === 0)
    return {
      question: txt(
        `Ein Quader misst ${a} × ${b} × ${c} cm. Von oben bis unten wird ein Loch von ${p} × ${q} cm abgezogen. Wie viele cm³ bleiben?`,
        `A box measures ${a} × ${b} × ${c} cm. A hole of ${p} × ${q} cm is subtracted from top to bottom. How many cm³ are left?`,
      ),
      answer: full - hole,
      solution: txt(`${full} − ${hole} = ${full - hole} cm³`, `${full} − ${hole} = ${full - hole} cm³`),
    };
  return {
    question: txt(
      `Auf einen Quader von ${a} × ${b} × ${c} cm wird ein zweiter von ${p} × ${q} × ${c} cm gestellt. Wie viele cm³ hat das vereinigte Modell?`,
      `A second box of ${p} × ${q} × ${c} cm is placed on top of a box of ${a} × ${b} × ${c} cm. How many cm³ does the united model have?`,
    ),
    answer: full + hole,
    solution: txt(`Nichts überlappt: ${full} + ${hole} = ${full + hole} cm³`, `Nothing overlaps: ${full} + ${hole} = ${full + hole} cm³`),
  };
}
function kindPlace(rand: Rand, round: number): Draft {
  // Die rechte Seite soll nicht negativ sein, denn eingetragen werden nur Ziffern
  const w = 2 * between(rand, 4, 16);
  const x = between(rand, Math.max(-10, 1 - w / 2), 20);
  if (round % 2 === 0)
    return {
      question: txt(
        `Ein Quader ist ${w} mm breit. Seine Mitte liegt bei x = ${String(x).replace('-', '−')}. Bei welchem x liegt seine rechte Seite?`,
        `A box is ${w} mm wide. Its centre lies at x = ${String(x).replace('-', '−')}. At which x is its right side?`,
      ),
      answer: x + w / 2,
      solution: txt(`Halbe Breite ${w / 2}: ${String(x).replace('-', '−')} + ${w / 2} = ${x + w / 2}`, `Half the width is ${w / 2}: ${String(x).replace('-', '−')} + ${w / 2} = ${x + w / 2}`),
    };
  return stacked(rand);
}
function stacked(rand: Rand): Draft {
  const [z, h, k] = [between(rand, 0, 6) * 2, between(rand, 5, 30), between(rand, 5, 25)];
  return {
    question: txt(
      `Ein Zylinder beginnt bei z = ${z} und ist ${h} mm hoch. Darauf soll eine Kugel mit ${k} mm Durchmesser liegen. Welches z hat ihre Unterkante?`,
      `A cylinder starts at z = ${z} and is ${h} mm high. A sphere with a diameter of ${k} mm should lie on top. Which z does its bottom have?`,
    ),
    answer: z + h,
    solution: txt(`${z} + ${h} = ${z + h}. Der Durchmesser der Kugel spielt keine Rolle.`, `${z} + ${h} = ${z + h}. The diameter of the sphere does not matter.`),
  };
}
function kindLayers(rand: Rand, round: number): Draft {
  const tenth = pick([1, 2, 3], rand);
  const h = dec(tenth / 10);
  const n = 10 * between(rand, 4, 20);
  const size = (n * tenth) / 10;
  if (round % 2 === 0)
    return {
      question: txt(`Ein Modell ist ${size} mm hoch. Jede Schicht ist ${h.de} mm dick. Wie viele Schichten druckt der Drucker?`, `A model is ${size} mm high. Each layer is ${h.en} mm thick. How many layers does the printer print?`),
      answer: n,
      solution: txt(`${size} : ${h.de} = ${n}`, `${size} ÷ ${h.en} = ${n}`),
    };
  return {
    question: txt(`Der Drucker hat ${n} Schichten zu je ${h.de} mm gelegt. Wie viele Millimeter hoch ist das Teil?`, `The printer has laid ${n} layers of ${h.en} mm each. How many millimetres high is the part?`),
    answer: size,
    solution: txt(`${n} · ${h.de} = ${size} mm`, `${n} · ${h.en} = ${size} mm`),
  };
}
const PRINTING: readonly Fact[] = [
  {
    q: txt('Welches Teil braucht beim Drucken Stützen?', 'Which part needs supports when printing?'),
    o: [
      txt('ein Tisch, der auf seinen Beinen steht', 'a table standing on its legs'),
      txt('ein Würfel', 'a cube'),
      txt('eine flache Scheibe', 'a flat disc'),
      txt('eine Pyramide mit der Spitze nach oben', 'a pyramid with the tip pointing up'),
    ],
    s: txt('Die Tischplatte beginnt in der Luft. Die anderen Teile stehen in jeder Schicht auf der Schicht darunter.', 'The table top starts in the air. The other parts rest on the layer below in every layer.'),
  },
  {
    q: txt('Wie sparst du bei einer Brücke mit gerader Fahrbahn Stützen?', 'How do you save supports for a bridge with a flat deck?'),
    o: [
      txt('Drehe sie auf die Seite, sodass kein Teil in der Luft beginnt.', 'Turn it on its side so that no part starts in the air.'),
      txt('Drucke sie in einer anderen Farbe.', 'Print it in another colour.'),
      txt('Mache die Schichten dünner.', 'Make the layers thinner.'),
      txt('Drucke sie doppelt so groß.', 'Print it twice as large.'),
    ],
    s: txt('Auf der Seite liegend sieht jede Schicht gleich aus. Dann trägt jede Schicht die nächste.', 'Lying on its side, every layer looks the same. Then each layer carries the next.'),
  },
  {
    q: txt('Du wählst halb so dicke Schichten. Was passiert?', 'You choose layers half as thick. What happens?'),
    o: [
      txt('Die Flächen werden glatter, der Druck dauert etwa doppelt so lang.', 'The surfaces get smoother, printing takes about twice as long.'),
      txt('Der Druck geht doppelt so schnell.', 'Printing is twice as fast.'),
      txt('Das Teil wird halb so hoch.', 'The part becomes half as high.'),
      txt('Es wird doppelt so viel Kunststoff gebraucht.', 'Twice as much plastic is needed.'),
    ],
    s: txt('Es sind doppelt so viele Schichten. Die Menge Kunststoff bleibt gleich.', 'There are twice as many layers. The amount of plastic stays the same.'),
  },
];
const ORDER: readonly Fact[] = [
  {
    q: txt('Eine Tasse soll innen leer sein. Der Henkel reicht bis in die Wand. Welcher Schritt kommt zuletzt?', 'A mug should be empty inside. The handle reaches into the wall. Which step comes last?'),
    o: [txt('das Innere abziehen', 'subtract the inside'), txt('den Henkel anbauen', 'add the handle'), txt('den äußeren Zylinder setzen', 'place the outer cylinder'), txt('die Reihenfolge ist egal', 'the order does not matter')],
    s: txt('Kommt der Henkel danach, ragt er in die Tasse hinein.', 'If the handle comes afterwards, it sticks into the mug.'),
  },
  {
    q: txt('Erst wird eine Kugel abgezogen, danach an derselben Stelle ein größerer Würfel hinzugefügt. Was siehst du?', 'First a sphere is subtracted, then a larger cube is added in the same place. What do you see?'),
    o: [
      txt('Der Würfel füllt das Loch ganz aus.', 'The cube fills the hole completely.'),
      txt('Das Loch bleibt im Würfel sichtbar.', 'The hole stays visible in the cube.'),
      txt('Der Würfel verschwindet.', 'The cube disappears.'),
      txt('Nur die Kugel bleibt übrig.', 'Only the sphere is left.'),
    ],
    s: txt('Jeder Schritt wirkt nur auf das, was vorher da war. Später Hinzugefügtes wird nicht mehr ausgehöhlt.', 'Each step only affects what was there before. Things added later are not hollowed out.'),
  },
  {
    q: txt('Mit welchen Grundkörpern baust du am einfachsten eine Spielfigur mit Kopf, Hals und Fuß?', 'Which basic solids make the simplest game piece with head, neck and foot?'),
    o: [
      txt('Kugel, schmaler Zylinder, breiter Zylinder', 'sphere, narrow cylinder, wide cylinder'),
      txt('drei Würfel nebeneinander', 'three cubes side by side'),
      txt('eine Kugel mit Loch', 'a sphere with a hole'),
      txt('zwei Quader übereinander', 'two boxes on top of each other'),
    ],
    s: txt('Der Kopf ist rund, Hals und Fuß sind Zylinder mit verschiedenem Durchmesser.', 'The head is round, neck and foot are cylinders with different diameters.'),
  },
];

/* ---------------- Erhöhtes Niveau ---------------- */
function kindTriangles(rand: Rand, round: number): Draft {
  const n = pick([5, 6, 8, 10, 12, 20], rand);
  if (round % 2 === 0)
    return {
      question: txt(
        `Ein Prisma hat ${n} Seitenflächen. Jede Seitenfläche besteht aus 2 Dreiecken, Boden und Deckel aus je ${n - 2}. Wie viele Dreiecke hat das Netz?`,
        `A prism has ${n} side faces. Each side face consists of 2 triangles, bottom and top of ${n - 2} each. How many triangles does the mesh have?`,
      ),
      answer: 4 * n - 4,
      solution: txt(`${n} · 2 + 2 · ${n - 2} = ${4 * n - 4}`, `${n} · 2 + 2 · ${n - 2} = ${4 * n - 4}`),
    };
  const t = 4 * n;
  return {
    question: txt(
      `Ein geschlossenes Netz hat ${t} Dreiecke. Jede Kante gehört zu genau zwei Dreiecken. Wie viele Kanten hat das Netz?`,
      `A closed mesh has ${t} triangles. Every edge belongs to exactly two triangles. How many edges does the mesh have?`,
    ),
    answer: (3 * t) / 2,
    solution: txt(`${t} · 3 = ${3 * t} Dreiecksseiten, je zwei bilden eine Kante: ${(3 * t) / 2}`, `${t} · 3 = ${3 * t} triangle sides, two of them form an edge: ${(3 * t) / 2}`),
  };
}
function kindFile(rand: Rand, round: number): Draft {
  const t = 4 * between(rand, 3, 60);
  const size = fileSize(t);
  if (round % 2 === 0)
    return {
      question: txt(
        `Eine Datei hat ${HEADER} Byte Kopf und ${PER_TRIANGLE} Byte je Dreieck. Wie groß ist sie bei ${t} Dreiecken?`,
        `A file has a header of ${HEADER} bytes and ${PER_TRIANGLE} bytes per triangle. How large is it for ${t} triangles?`,
      ),
      answer: size,
      solution: txt(`${t} · ${PER_TRIANGLE} + ${HEADER} = ${size} Byte`, `${t} · ${PER_TRIANGLE} + ${HEADER} = ${size} bytes`),
    };
  return {
    question: txt(
      `Eine Datei ist ${size} Byte groß: ${HEADER} Byte Kopf und ${PER_TRIANGLE} Byte je Dreieck. Wie viele Dreiecke enthält sie?`,
      `A file is ${size} bytes large: a header of ${HEADER} bytes and ${PER_TRIANGLE} bytes per triangle. How many triangles does it contain?`,
    ),
    answer: t,
    solution: txt(`(${size} − ${HEADER}) : ${PER_TRIANGLE} = ${t}`, `(${size} − ${HEADER}) ÷ ${PER_TRIANGLE} = ${t}`),
  };
}
function kindScale(rand: Rand, round: number): Draft {
  const k = pick([2, 3], rand);
  const v = between(rand, 2, 12);
  if (round % 2 === 0)
    return {
      question: txt(`Ein Modell braucht ${v} cm³ Kunststoff. Du vergrößerst alle Maße auf das ${k}-Fache. Wie viele cm³ sind es dann?`, `A model needs ${v} cm³ of plastic. You enlarge all sizes by a factor of ${k}. How many cm³ is it then?`),
      answer: v * k ** 3,
      solution: txt(`${k} · ${k} · ${k} = ${k ** 3}, also ${v} · ${k ** 3} = ${v * k ** 3} cm³`, `${k} · ${k} · ${k} = ${k ** 3}, so ${v} · ${k ** 3} = ${v * k ** 3} cm³`),
    };
  return {
    question: txt(`Nur die Höhe eines Quaders wird auf das ${k}-Fache gestreckt. Er hatte ${v * 5} cm³. Wie viele cm³ hat er jetzt?`, `Only the height of a box is stretched by a factor of ${k}. It had ${v * 5} cm³. How many cm³ does it have now?`),
    answer: v * 5 * k,
    solution: txt(`Nur eine Richtung ändert sich: ${v * 5} · ${k} = ${v * 5 * k} cm³`, `Only one direction changes: ${v * 5} · ${k} = ${v * 5 * k} cm³`),
  };
}
const vec = (p: Vec): string => `(${p.map((x) => String(x).replace('-', '−')).join('\u00a0|\u00a0')})`;
/** Welcher Punkt liegt im Material? Quader mit Loch, dazu ein Block daneben. */
function kindPoint(rand: Rand): Draft {
  const a = 2 * between(rand, 10, 20);
  const h = between(rand, 10, 30);
  const c = 2 * between(rand, 2, 6);
  const bodies: Body[] = [
    { k: 'q', op: '+', x: 0, y: 0, z: 0, a, b: a, c: h },
    { k: 'q', op: '-', x: 0, y: 0, z: 0, a: c, b: c, c: h },
  ];
  const good: Vec = [a / 2 - 2, 0, between(rand, 1, h - 1)];
  const bad: Vec[] = [
    [0, 0, between(rand, 1, h - 1)],
    [a / 2 + 3, 0, 5],
    [a / 2 - 2, 1, h + 4],
  ];
  if (!inModel(bodies, good) || bad.some((p) => inModel(bodies, p))) throw new Error('Punktaufgabe passt nicht');
  return {
    question: txt(
      'Der Block beginnt bei z = 0, seine Mitte liegt bei x = 0 und y = 0. Das Loch geht ganz hindurch. Welcher Punkt (x | y | z) liegt im Material?',
      'The block starts at z = 0, its centre lies at x = 0 and y = 0. The hole goes right through. Which point (x | y | z) lies in the material?',
    ),
    figure: [txt(`+ Quader ${a} × ${a} × ${h}`, `+ box ${a} × ${a} × ${h}`), txt(`− Quader ${c} × ${c} × ${h}`, `− box ${c} × ${c} × ${h}`)],
    ...choice(
      [good, ...bad].map((p) => same(vec(p))),
      rand,
    ),
    solution: txt(
      `Der Block reicht in x und y von −${a / 2} bis ${a / 2} und in z bis ${h}. Das Loch reicht von −${c / 2} bis ${c / 2}. ${vec(good)} liegt dazwischen.`,
      `The block reaches from −${a / 2} to ${a / 2} in x and y and up to ${h} in z. The hole reaches from −${c / 2} to ${c / 2}. ${vec(good)} lies in between.`,
    ),
  };
}
function kindTime(rand: Rand, round: number): Draft {
  const n = 10 * between(rand, 5, 20);
  const s = pick([12, 18, 24, 30, 36, 60], rand);
  if (round % 2 === 0)
    return {
      question: txt(`Ein Teil hat ${n} Schichten. Für jede braucht der Drucker ${s} Sekunden. Wie viele Minuten dauert der Druck?`, `A part has ${n} layers. The printer needs ${s} seconds for each. How many minutes does printing take?`),
      answer: (n * s) / 60,
      solution: txt(`${n} · ${s} = ${n * s} s, das sind ${(n * s) / 60} min`, `${n} · ${s} = ${n * s} s, that is ${(n * s) / 60} min`),
    };
  const v = 5 * between(rand, 2, 12);
  const f = pick([20, 40, 60, 80], rand);
  return {
    question: txt(
      `Ein Modell hat ${v} cm³ Rauminhalt, wird aber nur zu ${f} % gefüllt. Wie viele cm³ Kunststoff sind das (ohne Außenwände gerechnet)?`,
      `A model has a volume of ${v} cm³ but is only filled to ${f}%. How many cm³ of plastic is that (not counting outer walls)?`,
    ),
    answer: (v * f) / 100,
    solution: txt(`${v} · ${f} : 100 = ${(v * f) / 100} cm³`, `${v} · ${f} ÷ 100 = ${(v * f) / 100} cm³`),
  };
}
const MESHES: readonly Fact[] = [
  {
    q: txt('Eine Kugel wirkt am Bildschirm eckig. Was hilft?', 'A sphere looks angular on the screen. What helps?'),
    o: [txt('mehr und kleinere Dreiecke', 'more and smaller triangles'), txt('eine andere Farbe', 'another colour'), txt('ein Dreieck löschen', 'deleting a triangle'), txt('die Kugel verschieben', 'moving the sphere')],
    s: txt('Je kleiner die Dreiecke, desto näher liegen sie an der runden Fläche. Dafür wächst die Datei.', 'The smaller the triangles, the closer they are to the round surface. In return the file grows.'),
  },
  {
    q: txt('Im Netz fehlt ein Dreieck. Warum kann der Drucker damit nichts anfangen?', 'A triangle is missing in the mesh. Why is that a problem for the printer?'),
    o: [
      txt('Es ist nicht klar, was innen und was außen ist.', 'It is not clear what is inside and what is outside.'),
      txt('Die Datei ist dann zu groß.', 'The file is then too large.'),
      txt('Das Modell wird dadurch schwerer.', 'It makes the model heavier.'),
      txt('Dreiecke dürfen nur gerade Anzahl haben.', 'Triangles may only come in even numbers.'),
    ],
    s: txt('Nur ein geschlossenes Netz trennt innen und außen. Man sagt auch: Es muss wasserdicht sein.', 'Only a closed mesh separates inside and outside. People also say it must be watertight.'),
  },
  {
    q: txt('Warum ist ein Kugelnetz immer etwas kleiner als die echte Kugel?', 'Why is a sphere mesh always a little smaller than the true sphere?'),
    o: [
      txt('Die Ecken liegen auf der Kugel, die ebenen Dreiecke dazwischen innerhalb.', 'The corners lie on the sphere, the flat triangles between them inside it.'),
      txt('Der Computer rundet Zahlen immer ab.', 'The computer always rounds numbers down.'),
      txt('Beim Speichern geht Luft verloren.', 'Air gets lost when saving.'),
      txt('Dreiecke haben keinen Flächeninhalt.', 'Triangles have no area.'),
    ],
    s: txt('Jedes Dreieck schneidet eine kleine Kappe ab.', 'Every triangle cuts off a small cap.'),
  },
];
const MAKERS: readonly Maker[] = [fact(OPERATIONS), kindHole, kindPlace, kindLayers, fact(PRINTING), fact(ORDER), kindTriangles, kindFile, kindScale, kindPoint, kindTime, fact(MESHES)];

/** Aufgabe Nr. n (ab 1): Arten 1–6 Grundniveau, 7–12 erhöhtes Niveau, dann von vorn. */
export function makeTask(n: number): Task {
  const k = Math.max(1, Math.floor(n));
  const kind = ((k - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(k * 7919 + 13);
  return { n: k, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, ...MAKERS[kind - 1]!(rand, Math.floor((k - 1) / TASK_COUNT)) };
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
