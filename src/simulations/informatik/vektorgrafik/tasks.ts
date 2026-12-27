/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { COLORS, contains, fresh, svgLine, type Kind, type Shape } from './drawing';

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

/** Namen der Klassen und Farben in beiden Sprachen (für Aufgabentexte). */
const CLASS: Record<Kind, readonly [string, string]> = { k: ['Kreis', 'circle'], r: ['Rechteck', 'rectangle'], d: ['Dreieck', 'triangle'], l: ['Linie', 'line'] };
const PLURAL: Record<Kind, readonly [string, string]> = { k: ['Kreise', 'circles'], r: ['Rechtecke', 'rectangles'], d: ['Dreiecke', 'triangles'], l: ['Linien', 'lines'] };
const COLOR_DE = ['weiß', 'gelb', 'orange', 'rot', 'grün', 'blau', 'braun', 'grau', 'schwarz'] as const;
const COLOR_EN = COLORS.map(([name]) => (name === 'gray' ? 'grey' : name));
/** Zahl wie in den Ansichten: erst ab fünf Stellen gruppiert. */
const num = (n: number): Txt => {
  const o = { useGrouping: n >= 10_000 };
  return txt(n.toLocaleString('de-DE', o).replace(/\./g, '\u202f'), n.toLocaleString('en-GB', o));
};

/* ---------------- Grundniveau ---------------- */
/** Wie viele Objekte einer Klasse hat die Zeichnung? */
function kindCount(rand: Rand): Draft {
  const [kind, ...rest] = shuffle(['k', 'r', 'd', 'l'] as const, rand) as [Kind, ...Kind[]];
  const n = int(rand, 1, 4);
  const kinds = shuffle([...Array.from({ length: n }, () => kind), ...Array.from({ length: 6 - n }, () => pick(rest, rand))], rand);
  return {
    question: txt(`Die Liste beschreibt eine Zeichnung. Wie viele ${PLURAL[kind][0]} hat sie?`, `The list describes a drawing. How many ${PLURAL[kind][1]} does it have?`),
    figure: kinds.map((k) => {
      const c = int(rand, 1, 8);
      return txt(`${CLASS[k][0]}, ${COLOR_DE[c]}`, `${CLASS[k][1]}, ${COLOR_EN[c]!}`);
    }),
    answer: n,
    solution: txt(`Klasse ${CLASS[kind][0].toUpperCase()}: ${n} ${n === 1 ? 'Objekt' : 'Objekte'} von insgesamt ${kinds.length}.`, `Class ${CLASS[kind][1].toUpperCase()}: ${n} ${n === 1 ? 'object' : 'objects'} out of ${kinds.length}.`),
  };
}
const kindFacts = fact([
  {
    q: txt('Was speichert eine Vektorgrafik?', 'What does a vector graphic store?'),
    o: [
      txt('Objekte mit ihren Attributwerten.', 'Objects with their attribute values.'),
      txt('Die Farbe jedes einzelnen Pixels.', 'The colour of every single pixel.'),
      txt('Ein Foto der Zeichnung.', 'A photo of the drawing.'),
      txt('Nur die Namen der Farben.', 'Only the names of the colours.'),
    ],
    s: txt('Zum Beispiel: ein Kreis, Mittelpunkt (16, 12), Radius 5, rot. Gezeichnet wird erst beim Anzeigen.', 'For example: a circle, centre (16, 12), radius 5, red. It is only drawn when displayed.'),
  },
  {
    q: txt('Was speichert eine Rastergrafik?', 'What does a raster graphic store?'),
    o: [
      txt('Für jeden Pixel eine Farbe.', 'A colour for every pixel.'),
      txt('Mittelpunkt und Radius der Kreise.', 'Centre and radius of the circles.'),
      txt('Nur die Umrisse.', 'Only the outlines.'),
      txt('Die Reihenfolge der Objekte.', 'The order of the objects.'),
    ],
    s: txt('Welche Pixel zu einem Kreis gehören, weiß die Datei nicht mehr.', 'The file no longer knows which pixels belong to a circle.'),
  },
  {
    q: txt('Bei kreis1.radius = 4: Was ist der Attributwert?', 'In circle1.radius = 4: what is the attribute value?'),
    o: [txt('4', '4'), txt('radius', 'radius'), txt('kreis1', 'circle1'), txt('KREIS', 'CIRCLE')],
    s: txt('kreis1 ist das Objekt, radius das Attribut, 4 der Attributwert. KREIS wäre die Klasse.', 'circle1 is the object, radius the attribute, 4 the attribute value. CIRCLE would be the class.'),
  },
  {
    q: txt('Zwei Kreise haben gleiche Radien, aber andere Farben. Was gilt?', 'Two circles have equal radii but different colours. What is true?'),
    o: [
      txt('Zwei Objekte der Klasse KREIS.', 'Two objects of the class CIRCLE.'),
      txt('Zwei verschiedene Klassen.', 'Two different classes.'),
      txt('Ein Objekt mit zwei Farben.', 'One object with two colours.'),
      txt('Zwei Attribute eines Objekts.', 'Two attributes of one object.'),
    ],
    s: txt('Objekte einer Klasse haben dieselben Attribute, aber jedes hat eigene Werte.', 'Objects of a class have the same attributes, but each has its own values.'),
  },
  {
    q: txt('Welche Angabe braucht ein Rechteck, ein Kreis aber nicht?', 'Which attribute does a rectangle need but a circle does not?'),
    o: [txt('Breite', 'Width'), txt('Füllfarbe', 'Fill colour'), txt('Lage auf dem Blatt', 'Position on the page'), txt('Radius', 'Radius')],
    s: txt('Lage und Farbe brauchen beide. Den Radius braucht nur der Kreis.', 'Both need position and colour. Only the circle needs a radius.'),
  },
  {
    q: txt('Bei Bildschirm und SVG liegt der Nullpunkt oben links. Wohin wandert ein Objekt, wenn y größer wird?', 'On screens and in SVG the origin is at the top left. Where does an object move when y gets larger?'),
    o: [txt('Nach unten', 'Down'), txt('Nach oben', 'Up'), txt('Nach rechts', 'To the right'), txt('Nach links', 'To the left')],
    s: txt('y zählt dort von oben nach unten. In Mathe zeigt die y-Achse dagegen nach oben.', 'There y counts from top to bottom. In maths the y-axis points up instead.'),
  },
]);

/** Reihenfolge: Welches Objekt liegt ganz vorn oder ganz hinten? */
function kindFront(rand: Rand, round: number): Draft {
  const order = shuffle(['k', 'r', 'd', 'l'] as const, rand);
  const front = round % 2 === 0;
  const target = front ? order[3]! : order[0]!;
  const name = (k: Kind) => txt(CLASS[k][0], CLASS[k][1][0]!.toUpperCase() + CLASS[k][1].slice(1));
  return {
    question: front
      ? txt('Vier Objekte überlappen sich. Gezeichnet wird von oben nach unten in dieser Liste. Welches liegt ganz vorn?', 'Four objects overlap. They are drawn from top to bottom of this list. Which one is right at the front?')
      : txt('Vier Objekte überlappen sich. Gezeichnet wird von oben nach unten in dieser Liste. Welches liegt ganz hinten?', 'Four objects overlap. They are drawn from top to bottom of this list. Which one is right at the back?'),
    figure: order.map((k, i) => txt(`${i + 1}. ${CLASS[k][0]}`, `${i + 1}. ${CLASS[k][1]}`)),
    ...choice([target, ...order.filter((k) => k !== target)].map(name), rand),
    solution: txt('Jedes neue Objekt wird über die schon gezeichneten gemalt. Das letzte liegt also ganz vorn.', 'Every new object is painted over those already drawn. So the last one is right at the front.'),
  };
}
/** Pixel zählen: Breite mal Höhe. */
function kindPixels(rand: Rand): Draft {
  const [w, h] = pick(
    [
      [16, 10],
      [20, 15],
      [32, 20],
      [40, 30],
      [12, 8],
      [60, 40],
      [50, 20],
      [80, 60],
    ] as const,
    rand,
  );
  return {
    question: txt(`Ein Pixelbild ist ${w} Pixel breit und ${h} Pixel hoch. Aus wie vielen Pixeln besteht es?`, `A pixel picture is ${w} pixels wide and ${h} pixels high. How many pixels does it consist of?`),
    answer: w * h,
    solution: txt(`${w} · ${h} = ${num(w * h).de} Pixel.`, `${w} · ${h} = ${num(w * h).en} pixels.`),
  };
}
/** Wie groß erscheint ein Pixel nach dem Vergrößern? */
function kindZoom(rand: Rand): Draft {
  const f = pick([2, 3, 4, 5, 8, 10], rand);
  return {
    question: txt(
      `Ein Pixelbild wird ${f}-fach vergrößert, also ${f}-mal so breit und ${f}-mal so hoch. Wie viele Punkte des Bildschirms belegt dann ein Pixel des Bildes? Vorher war es einer.`,
      `A pixel picture is magnified ${f} times, so it is ${f} times as wide and ${f} times as high. How many points of the screen does one pixel of the picture cover then? Before it was one.`,
    ),
    answer: f * f,
    solution: txt(
      `${f} nebeneinander und ${f} untereinander: ${f} · ${f} = ${f * f}. Alle haben dieselbe Farbe, darum sieht man Kästchen.`,
      `${f} side by side and ${f} below each other: ${f} · ${f} = ${f * f}. All have the same colour, so you see boxes.`,
    ),
  };
}
const kindChoose = fact([
  {
    q: txt('Ein Verein will sein Logo auf Stifte und auf ein großes Banner drucken. Welche Grafik passt?', 'A club wants to print its logo on pens and on a large banner. Which graphic fits?'),
    o: [
      txt('Vektorgrafik, denn sie bleibt in jeder Größe scharf.', 'Vector graphic, because it stays sharp at every size.'),
      txt('Rastergrafik, denn sie bleibt in jeder Größe scharf.', 'Raster graphic, because it stays sharp at every size.'),
      txt('Rastergrafik, denn sie hat keine Pixel.', 'Raster graphic, because it has no pixels.'),
      txt('Vektorgrafik, denn sie besteht aus sehr vielen Pixeln.', 'Vector graphic, because it consists of very many pixels.'),
    ],
    s: txt('Ein Logo hat wenige Formen. Sie werden für jede Größe neu berechnet.', 'A logo has few shapes. They are recalculated for every size.'),
  },
  {
    q: txt('Du fotografierst einen Papagei. Welche Grafik entsteht in der Kamera?', 'You take a photo of a parrot. Which graphic is created in the camera?'),
    o: [
      txt('Eine Rastergrafik, denn der Sensor misst Pixel für Pixel.', 'A raster graphic, because the sensor measures pixel by pixel.'),
      txt('Eine Vektorgrafik, denn der Papagei ist ein Objekt.', 'A vector graphic, because the parrot is an object.'),
      txt('Eine Vektorgrafik, denn Fotos sind immer scharf.', 'A vector graphic, because photos are always sharp.'),
      txt('Keine, denn Fotos sind keine Grafiken.', 'None, because photos are not graphics.'),
    ],
    s: txt('Der Sensor hat viele kleine Messstellen. Jede liefert die Helligkeit für einen Teil des Bildes.', 'The sensor has many small measuring points. Each gives the brightness for a part of the picture.'),
  },
  {
    q: txt('Ein Schneideplotter fährt mit einem Messer am Rand der Form entlang. Welche Grafik braucht er?', 'A cutting plotter moves a knife along the edge of the shape. Which graphic does it need?'),
    o: [
      txt('Vektorgrafik, denn darin stehen die Umrisse.', 'Vector graphic, because it contains the outlines.'),
      txt('Rastergrafik, denn darin stehen die Umrisse.', 'Raster graphic, because it contains the outlines.'),
      txt('Eine beliebige, das ist egal.', 'Any, it does not matter.'),
      txt('Ein Foto in hoher Auflösung.', 'A photo in high resolution.'),
    ],
    s: txt('Aus Pixeln müsste man die Umrisse erst berechnen.', 'From pixels the outlines would first have to be calculated.'),
  },
  {
    q: txt('Du willst auf einer Karte im Handy weit hineinzoomen. Was spricht für Vektordaten?', 'You want to zoom far into a map on your phone. What speaks for vector data?'),
    o: [
      txt('Straßen werden für jede Vergrößerung neu gezeichnet.', 'Roads are redrawn for every magnification.'),
      txt('Die Karte hat dann mehr Farben.', 'The map then has more colours.'),
      txt('Vektordaten sind Fotos aus der Luft.', 'Vector data are photos from the air.'),
      txt('Zoomen geht nur mit Fotos.', 'Zooming only works with photos.'),
    ],
    s: txt('Eine Straße ist als Linie mit Punkten gespeichert. So bleibt sie beim Zoomen scharf.', 'A road is stored as a line with points. So it stays sharp when zooming.'),
  },
  {
    q: txt('Du willst in einem Foto einen kleinen Kratzer übermalen. Welches Programm passt?', 'You want to paint over a small scratch in a photo. Which program fits?'),
    o: [
      txt('Ein Pixelprogramm, denn es ändert einzelne Bildpunkte.', 'A pixel editor, because it changes single picture points.'),
      txt('Ein Vektorprogramm, denn es ändert einzelne Bildpunkte.', 'A vector editor, because it changes single picture points.'),
      txt('Eine Textverarbeitung.', 'A word processor.'),
      txt('Gar keines, Fotos kann man nicht ändern.', 'None, photos cannot be changed.'),
    ],
    s: txt('Fotos sind Rastergrafiken. Man bearbeitet sie Pixel für Pixel oder mit dem Pinsel.', 'Photos are raster graphics. You edit them pixel by pixel or with a brush.'),
  },
  {
    q: txt('Ein Plakat soll aus einem kleinen Bild von 300 × 200 Pixeln entstehen. Was passiert?', 'A poster is to be made from a small picture of 300 × 200 pixels. What happens?'),
    o: [
      txt('Man sieht große Kästchen oder ein unscharfes Bild.', 'You see large boxes or a blurred picture.'),
      txt('Das Bild wird beim Drucken von selbst scharf.', 'The picture gets sharp by itself when printed.'),
      txt('Es kommen neue Einzelheiten dazu.', 'New details are added.'),
      txt('Das Plakat wird automatisch zur Vektorgrafik.', 'The poster automatically becomes a vector graphic.'),
    ],
    s: txt('Mehr Einzelheiten als gespeichert kann kein Drucker zeigen.', 'No printer can show more detail than was stored.'),
  },
]);

/* ---------------- Erhöhtes Niveau ---------------- */
/** Speicherbedarf ohne Kompression. */
function kindBytes(rand: Rand): Draft {
  const [w, h] = pick(
    [
      [100, 50],
      [200, 100],
      [40, 30],
      [80, 50],
      [300, 200],
      [60, 20],
    ] as const,
    rand,
  );
  return {
    question: txt(`Ein Pixelbild hat ${w} × ${h} Pixel und 3 Byte je Pixel. Wie viele Byte sind das ohne Kompression?`, `A pixel picture has ${w} × ${h} pixels and 3 bytes per pixel. How many bytes is that without compression?`),
    answer: w * h * 3,
    solution: txt(`${w} · ${h} · 3 = ${num(w * h * 3).de} Byte. Eine Vektorgrafik aus zehn Formen braucht nur etwa 500 Byte.`, `${w} · ${h} · 3 = ${num(w * h * 3).en} bytes. A vector graphic made of ten shapes needs only about 500 bytes.`),
  };
}
/** Kantenglättung: Anteil in Prozent. */
function kindShare(rand: Rand): Draft {
  // Wie in der Ansicht 4 × 4 Messpunkte oder feiner 5 × 5; das Ergebnis ist immer ganz
  const all = pick([16, 25], rand);
  const k = all === 16 ? 4 * int(rand, 1, 3) : int(rand, 2, 23);
  const free = int(rand, 0, 1) === 1;
  return {
    question: free
      ? txt(
          `Von den ${all} Messpunkten eines Pixels liegen ${all - k} außerhalb der Form. Zu wie viel Prozent wird der Pixel gefärbt?`,
          `Of the ${all} sample points of a pixel, ${all - k} lie outside the shape. What percentage of the full colour does the pixel get?`,
        )
      : txt(`Von den ${all} Messpunkten eines Pixels liegen ${k} in der Form. Zu wie viel Prozent wird der Pixel gefärbt?`, `Of the ${all} sample points of a pixel, ${k} lie inside the shape. What percentage of the full colour does the pixel get?`),
    answer: (100 * k) / all,
    solution: txt(
      `${free ? `${all} − ${all - k} = ${k} liegen in der Form. ` : ''}${k} von ${all} sind ${(100 * k) / all} %.`,
      `${free ? `${all} − ${all - k} = ${k} lie inside the shape. ` : ''}${k} out of ${all} is ${(100 * k) / all}%.`,
    ),
  };
}
/** Welcher Pixel-Mittelpunkt liegt im Kreis? */
function kindInside(rand: Rand): Draft {
  const [mx, my, r] = [int(rand, 6, 12), int(rand, 6, 12), 5];
  const s: Shape = { kind: 'k', id: 1, a: mx, b: my, c: r, d: 0, color: 0 };
  const [sx, sy] = [int(rand, 0, 1) ? 1 : -1, int(rand, 0, 1) ? 1 : -1];
  const flip = int(rand, 0, 1) === 1;
  // Nur (3, 3) liegt drin: Abstand etwa 4,2. Die anderen sind weiter als 5 weg.
  const at = ([x, y]: readonly [number, number]) => (flip ? [mx + sx * y, my + sy * x] : [mx + sx * x, my + sy * y]);
  const points = [
    [3, 3],
    [5, 1],
    [4, 4],
    [2, 5],
  ].map((p) => at(p as unknown as readonly [number, number]));
  const good = points.filter(([x, y]) => contains(s, x!, y!));
  if (good.length !== 1) throw new Error('Aufgabe nicht eindeutig');
  return {
    question: txt(`Ein Kreis hat den Mittelpunkt (${mx} | ${my}) und den Radius ${r}. Welcher Punkt liegt im Kreis?`, `A circle has the centre (${mx} | ${my}) and the radius ${r}. Which point lies inside the circle?`),
    ...choice(
      points.map(([x, y]) => both(`(${x} | ${y})`)),
      rand,
    ),
    solution: txt(
      `Bei (${points[0]![0]} | ${points[0]![1]}) sind es 3 Kästchen zur Seite und 3 nach oben oder unten: 3² + 3² = 18, das ist kleiner als 5² = 25. Bei den anderen kommt mehr als 25 heraus.`,
      `For (${points[0]![0]} | ${points[0]![1]}) it is 3 squares sideways and 3 up or down: 3² + 3² = 18, which is less than 5² = 25. The others give more than 25.`,
    ),
  };
}
/** Doppelte Breite und Höhe: Speicher wächst quadratisch. */
function kindDouble(rand: Rand): Draft {
  const f = pick([2, 3, 4, 5, 10], rand);
  const kb = int(rand, 2, 9) * 10;
  return {
    question: txt(
      `Ein Pixelbild braucht ${kb} kB. Du speicherst es mit ${f}-facher Breite und ${f}-facher Höhe neu, ohne Kompression. Wie viele kB braucht es dann?`,
      `A pixel picture needs ${kb} kB. You save it again with ${f} times the width and ${f} times the height, without compression. How many kB does it need then?`,
    ),
    answer: kb * f * f,
    solution: txt(
      `${f} · ${f} = ${f * f}-mal so viele Pixel: ${kb} · ${f * f} = ${num(kb * f * f).de} kB. Eine Vektorgrafik bliebe gleich groß.`,
      `${f} · ${f} = ${f * f} times as many pixels: ${kb} · ${f * f} = ${num(kb * f * f).en} kB. A vector graphic would stay the same size.`,
    ),
  };
}
/** SVG lesen: Welche Zeile beschreibt das Objekt? */
function kindSvg(rand: Rand): Draft {
  const color = int(rand, 1, 5);
  const [x, y, c, d] = [int(rand, 2, 9), int(rand, 11, 16), int(rand, 3, 5), int(rand, 6, 8)];
  const round = int(rand, 0, 1) === 1;
  const s: Shape = { ...fresh([], round ? 'k' : 'r'), a: x, b: y, c, d: round ? 0 : d, color };
  const other = (color % 5) + 1;
  // Falsch: x und y vertauscht, Größe geändert, andere Farbe
  const wrong: Shape[] = [{ ...s, a: y, b: x }, round ? { ...s, c: c * 2 } : { ...s, c: d, d: c }, { ...s, color: other }];
  return {
    question: round
      ? txt(
          `Welche Zeile zeichnet einen Kreis in der Farbe ${COLOR_DE[color]} mit Mittelpunkt x = ${x}, y = ${y} und Durchmesser ${2 * c}?`,
          `Which line draws a circle in the colour ${COLOR_EN[color]!} with centre x = ${x}, y = ${y} and diameter ${2 * c}?`,
        )
      : txt(
          `Welche Zeile zeichnet ein Rechteck in der Farbe ${COLOR_DE[color]}, Ecke bei x = ${x}, y = ${y}, ${c} breit und ${d} hoch?`,
          `Which line draws a rectangle in the colour ${COLOR_EN[color]!}, corner at x = ${x}, y = ${y}, ${c} wide and ${d} high?`,
        ),
    ...choice(
      [s, ...wrong].map((o) => both(svgLine(o))),
      rand,
    ),
    solution: round
      ? txt(`cx und cy sind der Mittelpunkt, r ist der Radius: ${2 * c} : 2 = ${c}.`, `cx and cy are the centre, r is the radius: ${2 * c} ÷ 2 = ${c}.`)
      : txt('x und y sind die Ecke oben links, width ist die Breite, height die Höhe.', 'x and y are the top left corner, then come width and height.'),
  };
}
const kindExpert = fact([
  {
    q: txt('Was tut Kantenglättung?', 'What does anti-aliasing do?'),
    o: [
      txt('Randpixel bekommen Mischfarben.', 'Edge pixels get mixed colours.'),
      txt('Es kommen mehr Pixel dazu.', 'More pixels are added.'),
      txt('Der Umriss wird verschoben.', 'The outline is moved.'),
      txt('Das Bild wird zur Vektorgrafik.', 'The picture becomes a vector graphic.'),
    ],
    s: txt('Je nach Anteil der Fläche wird der Randpixel mehr oder weniger gefärbt. Die Stufen fallen dann weniger auf.', 'Depending on the share of the area, the edge pixel is coloured more or less. The steps are then less noticeable.'),
  },
  {
    q: txt('Eine Vektorgrafik wird auf dem Bildschirm gezeigt. Was geschieht?', 'A vector graphic is shown on the screen. What happens?'),
    o: [
      txt('Sie wird in Pixel umgerechnet.', 'It is converted into pixels.'),
      txt('Der Bildschirm zeigt echte Kreise ohne Pixel.', 'The screen shows real circles without pixels.'),
      txt('Sie wird für immer zur Rastergrafik.', 'It becomes a raster graphic forever.'),
      txt('Die Datei wird größer.', 'The file gets bigger.'),
    ],
    s: txt('Bildschirme haben nur Pixel. Die Datei bleibt aber unverändert, darum kann man beliebig zoomen.', 'Screens have only pixels. But the file stays unchanged, so you can zoom as you like.'),
  },
  {
    q: txt('Aus einem Pixelbild soll wieder eine Vektorgrafik werden. Warum ist das schwer?', 'A pixel picture is to become a vector graphic again. Why is that difficult?'),
    o: [
      txt('Die Objekte stehen nicht mehr in der Datei.', 'The objects are no longer in the file.'),
      txt('Pixel haben keine Farbe.', 'Pixels have no colour.'),
      txt('Das verbietet der Computer.', 'The computer forbids it.'),
      txt('Pixelbilder sind immer zu klein.', 'Pixel pictures are always too small.'),
    ],
    s: txt('Ein Programm muss raten, welche Pixel zusammen eine Form bilden. Das heißt Vektorisieren.', 'A program has to guess which pixels form a shape together. This is called vectorising.'),
  },
  {
    q: txt('Warum speichert man Fotos kaum als Vektorgrafik?', 'Why are photos hardly ever stored as vector graphics?'),
    o: [
      txt('Man bräuchte riesig viele kleine Flächen.', 'You would need a huge number of small areas.'),
      txt('Vektorgrafiken können keine Farben.', 'Vector graphics cannot have colours.'),
      txt('Fotos haben keine Kanten.', 'Photos have no edges.'),
      txt('Vektorgrafiken sind immer schwarz-weiß.', 'Vector graphics are always black and white.'),
    ],
    s: txt('Farben ändern sich in einem Foto fast überall ein wenig. Dafür ist ein Pixelraster besser.', 'In a photo the colours change a little almost everywhere. A pixel grid is better for that.'),
  },
  {
    q: txt('Ein Pixelbild wird 4-fach vergrößert angezeigt. Wie ändert sich die Datei?', 'A pixel picture is displayed magnified 4 times. How does the file change?'),
    o: [txt('Gar nicht.', 'Not at all.'), txt('Sie wird 4-mal so groß.', 'It becomes 4 times as big.'), txt('Sie wird 16-mal so groß.', 'It becomes 16 times as big.'), txt('Sie enthält mehr Einzelheiten.', 'It contains more details.')],
    s: txt('Nur die Anzeige ändert sich: Jeder Pixel wird als größeres Kästchen gezeigt.', 'Only the display changes: every pixel is shown as a larger box.'),
  },
  {
    q: txt('Ein Objekt ist gespeichert, aber im Bild nicht zu sehen. Woran kann das liegen?', 'An object is stored but cannot be seen in the picture. What can be the reason?'),
    o: [
      txt('Ein späteres Objekt liegt davor.', 'A later object lies in front of it.'),
      txt('Es hat zu viele Attribute.', 'It has too many attributes.'),
      txt('Seine Klasse ist verdeckt.', 'Its class is hidden.'),
      txt('Der erste Eintrag wird nie gezeichnet.', 'The first entry is never drawn.'),
    ],
    s: txt('Objekte werden der Reihe nach gezeichnet. Spätere können frühere ganz verdecken.', 'Objects are drawn one after the other. Later ones can cover earlier ones completely.'),
  },
]);

const MAKERS: readonly Maker[] = [kindCount, kindFacts, kindFront, kindPixels, kindZoom, kindChoose, kindBytes, kindShare, kindInside, kindDouble, kindSvg, kindExpert];

/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const i = (Math.max(1, Math.floor(n)) - 1) % TASK_COUNT;
  const round = Math.floor((Math.max(1, Math.floor(n)) - 1) / TASK_COUNT);
  const draft = MAKERS[i]!(seededRandom(n * 149 + 31), round);
  return { figure: null, options: null, ...draft, n, kind: i + 1, level: i < BASIC ? 'basic' : 'advanced' };
}

/* ---------------- Prüfen ---------------- */
export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: Task, answer: string): Verdict {
  answer = joinThousands(answer, task.answer);
  const raw = answer.replace(/%\s*$/, '').trim();
  if (!/^\d+$/.test(raw)) return 'invalid';
  const n = Number(raw);
  if (task.options) return n < 1 || n > task.options.length ? 'invalid' : n - 1 === task.answer ? 'ok' : 'wrong';
  return n === task.answer ? 'ok' : 'wrong';
}
