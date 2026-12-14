/**
 * GHS-Gefahrenpiktogramme GHS01–GHS09 als Vektorzeichnungen (vereinfacht,
 * aber in Aufbau und Anordnung wie die Vorlagen der UN/CLP-Verordnung).
 *
 * Ausnahme von „Farben nur über das Theme“: Die Piktogramme sind genormte
 * Zeichen (roter Rahmen, schwarzes Symbol, weißer Grund) und sehen deshalb im
 * hellen und dunklen Modus gleich aus – wie ein Aufkleber auf einer Flasche.
 */
import type { Localized } from '../../../i18n/config';

export type GhsCode = 'GHS01' | 'GHS02' | 'GHS03' | 'GHS04' | 'GHS05' | 'GHS06' | 'GHS07' | 'GHS08' | 'GHS09';

export const GHS_CODES: readonly GhsCode[] = ['GHS01', 'GHS02', 'GHS03', 'GHS04', 'GHS05', 'GHS06', 'GHS07', 'GHS08', 'GHS09'];

/** Bezeichnung (Symbol), Gefahrenklasse und ein Wort als Kurzbeschriftung. */
export const GHS_INFO: Readonly<Record<GhsCode, { symbol: Localized; hazard: Localized; short: Localized }>> = {
  GHS01: { symbol: { de: 'Explodierende Bombe', en: 'Exploding bomb' }, hazard: { de: 'explosiv', en: 'explosive' }, short: { de: 'explosiv', en: 'explosive' } },
  GHS02: { symbol: { de: 'Flamme', en: 'Flame' }, hazard: { de: 'entzündbar', en: 'flammable' }, short: { de: 'entzündbar', en: 'flammable' } },
  GHS03: { symbol: { de: 'Flamme über einem Kreis', en: 'Flame over circle' }, hazard: { de: 'oxidierend (brandfördernd)', en: 'oxidising' }, short: { de: 'brandfördernd', en: 'oxidising' } },
  GHS04: { symbol: { de: 'Gasflasche', en: 'Gas cylinder' }, hazard: { de: 'Gase unter Druck', en: 'gases under pressure' }, short: { de: 'Gas unter Druck', en: 'gas under pressure' } },
  GHS05: { symbol: { de: 'Ätzwirkung', en: 'Corrosion' }, hazard: { de: 'ätzend', en: 'corrosive' }, short: { de: 'ätzend', en: 'corrosive' } },
  GHS06: { symbol: { de: 'Totenkopf mit gekreuzten Knochen', en: 'Skull and crossbones' }, hazard: { de: 'akut giftig', en: 'acutely toxic' }, short: { de: 'giftig', en: 'toxic' } },
  GHS07: { symbol: { de: 'Ausrufezeichen', en: 'Exclamation mark' }, hazard: { de: 'gesundheitsschädlich, reizend', en: 'harmful, irritant' }, short: { de: 'reizend', en: 'irritant' } },
  GHS08: { symbol: { de: 'Gesundheitsgefahr', en: 'Health hazard' }, hazard: { de: 'schwere Gesundheitsgefahr', en: 'serious health hazard' }, short: { de: 'gesundheitsgefährdend', en: 'health hazard' } },
  GHS09: { symbol: { de: 'Umwelt', en: 'Environment' }, hazard: { de: 'gewässergefährdend', en: 'hazardous to the aquatic environment' }, short: { de: 'umweltgefährlich', en: 'environmental hazard' } },
};

/** Genormte Farben (siehe Kopfkommentar). */
const RED = '#e2001a';
const BLACK = '#000000';
const WHITE = '#ffffff';

/**
 * Zeichnet ein Piktogramm. (x, y) ist die Mitte, `size` die Breite der Raute
 * (Ecke zu Ecke) in px.
 */
export function drawGhsPictogram(g: CanvasRenderingContext2D, code: GhsCode, x: number, y: number, size: number): void {
  g.save();
  g.translate(x, y);
  g.scale(size / 100, size / 100);
  g.translate(-50, -50);
  // Raute: roter Rahmen, weißer Grund (Ecken leicht gerundet)
  g.lineJoin = 'round';
  g.fillStyle = RED;
  diamond(g, 50, 50, 48);
  g.fill();
  g.strokeStyle = RED;
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = WHITE;
  diamond(g, 50, 50, 39);
  g.fill();
  g.fillStyle = BLACK;
  g.strokeStyle = BLACK;
  SYMBOLS[code](g);
  g.restore();
}

function diamond(g: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  g.beginPath();
  g.moveTo(cx, cy - r);
  g.lineTo(cx + r, cy);
  g.lineTo(cx, cy + r);
  g.lineTo(cx - r, cy);
  g.closePath();
}

/** Flamme, Fuß bei (cx, by), Höhe etwa 42 · s. */
function flame(g: CanvasRenderingContext2D, cx: number, by: number, s: number): void {
  const P = (dx: number, dy: number): [number, number] => [cx + dx * s, by + dy * s];
  const c = (a: [number, number], b: [number, number], e: [number, number]) => g.bezierCurveTo(a[0], a[1], b[0], b[1], e[0], e[1]);
  g.beginPath();
  g.moveTo(...P(0, 0));
  c(P(-13, 0), P(-17, -10), P(-13, -19));
  c(P(-11, -24), P(-8, -26), P(-9, -33));
  c(P(-4, -29), P(-3, -25), P(-3, -21));
  c(P(0, -28), P(2, -34), P(0, -42));
  c(P(7, -36), P(12, -28), P(11, -22));
  c(P(13, -24), P(14, -26), P(14, -29));
  c(P(19, -20), P(17, -6), P(0, 0));
  g.closePath();
  g.fillStyle = BLACK;
  g.fill();
  // heller Kern
  g.beginPath();
  g.moveTo(...P(0, -2.5));
  c(P(-6, -2.5), P(-8, -8), P(-5, -13));
  c(P(-3, -10), P(-1, -10), P(0, -15));
  c(P(2, -11), P(5, -11), P(5, -13));
  c(P(8, -8), P(6, -2.5), P(0, -2.5));
  g.closePath();
  g.fillStyle = WHITE;
  g.fill();
  g.fillStyle = BLACK;
}

function bar(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  g.fillRect(x, y, w, h);
}

function polygon(g: CanvasRenderingContext2D, pts: readonly (readonly [number, number])[]): void {
  g.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? g.moveTo(px, py) : g.lineTo(px, py)));
  g.closePath();
  g.fill();
}

const SYMBOLS: Record<GhsCode, (g: CanvasRenderingContext2D) => void> = {
  // Explodierende Bombe: Kugel mit Zündschnur, Splitter und Strahlen
  GHS01(g) {
    g.beginPath();
    g.arc(44, 60, 11, 0, Math.PI * 2);
    g.fill();
    g.save();
    g.translate(52, 50);
    g.rotate(-0.7);
    g.fillRect(-2, -5, 4, 5);
    g.restore();
    g.lineWidth = 2.2;
    g.lineCap = 'round';
    for (const [x1, y1, x2, y2] of [
      [56, 46, 61, 37],
      [58, 49, 67, 45],
      [59, 53, 68, 55],
      [54, 44, 54, 34],
    ] as const) {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }
    polygon(g, [[60, 30], [65, 27], [64, 33]]);
    polygon(g, [[69, 38], [74, 40], [69, 43]]);
    polygon(g, [[70, 50], [76, 52], [71, 55]]);
    polygon(g, [[47, 32], [51, 28], [52, 34]]);
    polygon(g, [[66, 60], [71, 61], [67, 65]]);
    polygon(g, [[38, 40], [41, 36], [43, 42]]);
  },
  // Flamme
  GHS02(g) {
    flame(g, 50, 69, 1);
    bar(g, 33, 71.5, 34, 4);
  },
  // Flamme über einem Kreis
  GHS03(g) {
    flame(g, 50, 58, 0.72);
    g.lineWidth = 4;
    g.beginPath();
    g.arc(50, 64, 8.5, 0, Math.PI * 2);
    g.stroke();
    bar(g, 36, 75, 28, 3.5);
  },
  // Gasflasche (liegend, leicht geneigt)
  GHS04(g) {
    g.save();
    g.translate(48, 56);
    g.rotate(-0.32);
    g.beginPath();
    g.moveTo(-18, -8);
    g.lineTo(12, -8);
    g.arc(12, 0, 8, -Math.PI / 2, Math.PI / 2);
    g.lineTo(-18, 8);
    g.arc(-18, 0, 8, Math.PI / 2, (3 * Math.PI) / 2);
    g.closePath();
    g.fill();
    g.fillRect(19, -3.2, 5, 6.4);
    g.fillRect(24, -6, 3.5, 12);
    g.fillStyle = WHITE;
    g.fillRect(-16, -4.5, 24, 1.6);
    g.restore();
  },
  // Ätzwirkung: zwei Reagenzgläser tropfen auf Hand und Metall
  GHS05(g) {
    for (const [cx, rot] of [[38, 0.75], [60, -0.75]] as const) {
      g.save();
      g.translate(cx, 34);
      g.rotate(rot);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-3.5, -9);
      g.lineTo(-3.5, 6);
      g.arc(0, 6, 3.5, Math.PI, 0, true);
      g.lineTo(3.5, -9);
      g.stroke();
      g.restore();
    }
    // Tropfen
    for (const [dx, dy] of [[37, 46], [37, 52], [62, 46], [62, 52]] as const) {
      g.beginPath();
      g.moveTo(dx, dy - 3);
      g.quadraticCurveTo(dx + 2.2, dy + 0.5, dx, dy + 1.8);
      g.quadraticCurveTo(dx - 2.2, dy + 0.5, dx, dy - 3);
      g.fill();
    }
    // Hand (links): Handfläche mit Fingern, angefressen
    polygon(g, [[26, 64], [44, 61], [45, 64], [41, 65], [44, 67], [40, 68], [42, 70], [27, 70]]);
    g.fillStyle = WHITE;
    g.beginPath();
    g.arc(37, 60.5, 3, 0, Math.PI);
    g.fill();
    g.fillStyle = BLACK;
    // Metallstück (rechts) mit Kerbe
    polygon(g, [[54, 61], [74, 61], [74, 69], [54, 69], [54, 65], [58, 63.5], [54, 63]]);
    g.fillStyle = WHITE;
    g.beginPath();
    g.arc(62, 60.5, 3, 0, Math.PI);
    g.fill();
    g.fillStyle = BLACK;
    // Fuß
    bar(g, 33, 72, 34, 4.5);
  },
  // Totenkopf mit gekreuzten Knochen
  GHS06(g) {
    g.lineCap = 'round';
    for (const [x1, y1, x2, y2] of [
      [35, 58, 65, 74],
      [65, 58, 35, 74],
    ] as const) {
      g.lineWidth = 4.2;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const nx = -Math.sin(ang) * 2.4;
      const ny = Math.cos(ang) * 2.4;
      for (const [ex, ey] of [[x1, y1], [x2, y2]] as const) {
        for (const k of [-1, 1]) {
          g.beginPath();
          g.arc(ex + nx * k, ey + ny * k, 2.6, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
    g.beginPath();
    g.arc(50, 41, 12, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(43, 47);
    g.lineTo(57, 47);
    g.lineTo(56, 57);
    g.lineTo(44, 57);
    g.closePath();
    g.fill();
    g.fillStyle = WHITE;
    for (const ex of [45, 55]) {
      g.beginPath();
      g.ellipse(ex, 42, 3.4, 3.8, 0, 0, Math.PI * 2);
      g.fill();
    }
    polygon(g, [[50, 46], [48.2, 50], [51.8, 50]]);
    for (const tx of [46.5, 50, 53.5]) g.fillRect(tx - 0.6, 53, 1.2, 4);
    g.fillStyle = BLACK;
  },
  // Ausrufezeichen
  GHS07(g) {
    g.beginPath();
    g.moveTo(44.5, 30);
    g.quadraticCurveTo(50, 24, 55.5, 30);
    g.lineTo(52.4, 60);
    g.lineTo(47.6, 60);
    g.closePath();
    g.fill();
    g.beginPath();
    g.arc(50, 68, 4.6, 0, Math.PI * 2);
    g.fill();
  },
  // Gesundheitsgefahr: Oberkörper mit Stern auf der Brust
  GHS08(g) {
    g.beginPath();
    g.arc(50, 31, 6.5, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(35, 74);
    g.lineTo(36.5, 51);
    g.quadraticCurveTo(37, 41, 46, 40);
    g.lineTo(54, 40);
    g.quadraticCurveTo(63, 41, 63.5, 51);
    g.lineTo(65, 74);
    g.closePath();
    g.fill();
    g.fillStyle = WHITE;
    g.beginPath();
    for (let k = 0; k < 16; k++) {
      const r = k % 2 === 0 ? 9 : 3.6;
      const a = -Math.PI / 2 + (k * Math.PI) / 8;
      const px = 50 + Math.cos(a) * r;
      const py = 58 + Math.sin(a) * r;
      if (k === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    g.fillStyle = BLACK;
  },
  // Umwelt: abgestorbener Baum und toter Fisch
  GHS09(g) {
    g.lineCap = 'round';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(38, 70);
    g.lineTo(39, 36);
    g.stroke();
    g.lineWidth = 1.8;
    for (const [x1, y1, x2, y2] of [
      [38.6, 52, 30, 44],
      [38.8, 46, 46, 37],
      [38.9, 40, 33, 32],
      [38.5, 58, 45, 52],
      [38.9, 42, 43, 31],
    ] as const) {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }
    // Boden
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(28, 71);
    g.lineTo(72, 71);
    g.stroke();
    // Fisch auf dem Rücken
    g.beginPath();
    g.ellipse(58, 64, 10, 4.6, 0, 0, Math.PI * 2);
    g.fill();
    polygon(g, [[66, 64], [73, 59], [73, 69]]);
    g.fillStyle = WHITE;
    g.beginPath();
    g.arc(52, 63, 1.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = BLACK;
  },
};
