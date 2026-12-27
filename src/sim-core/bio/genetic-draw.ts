/**
 * Chromosomen und Nukleotide zeichnen.
 *
 * Chromosomen sind Modellbilder: Farben zeigen die Herkunft (väterlich, mütterlich),
 * nicht das Aussehen unter dem Mikroskop. Ein Chromatid kann aus mehreren Farbstücken
 * bestehen (nach einem Crossing-over).
 */
import { textOn } from '../draw';
import type { Theme } from '../theme';
import { mixColor } from '../view3d';
import type { Base } from './genetic-code';

/** Farbstück eines Chromatids: von der vorigen Grenze bis `to` (0 = oben, 1 = unten) */
export interface ChromatidPiece {
  to: number;
  color: string;
}

export interface ChromosomeOptions {
  /** Länge und Dicke eines Chromatids (px) */
  length: number;
  width: number;
  /** ein Chromatid oder zwei (Zwei-Chromatiden-Chromosom); je Chromatid die Farbstücke */
  chromatids: readonly (readonly ChromatidPiece[])[];
  /** Lage des Centromers, 0 = oben, 1 = unten (Standard 0,42) */
  centromere?: number;
  angle?: number;
  /** Biegung der Arme beim Auseinanderziehen, −1 bis 1: Das Centromer läuft in Richtung −x (1) voraus */
  pull?: number;
  alpha?: number;
}

/** Punkt auf einem Chromatid, bezogen auf das Centromer; `side` −1, 0 oder 1 */
export function chromatidPoint(t: number, side: -1 | 0 | 1, o: Pick<ChromosomeOptions, 'length' | 'width' | 'centromere' | 'pull'>): { x: number; y: number } {
  const c = o.centromere ?? 0.42;
  const d = t - c;
  const arm = d < 0 ? c : 1 - c;
  const u = arm > 0 ? Math.abs(d) / arm : 0;
  // Schwesterchromatiden liegen am Centromer aneinander und spreizen sich zu den Enden
  const spread = side * o.width * (0.5 + 0.62 * Math.min(1, u * 1.35) ** 1.5);
  return { x: spread + (o.pull ?? 0) * u * u * o.length * 0.32, y: d * o.length };
}

export function drawChromosome(g: CanvasRenderingContext2D, th: Theme, x: number, y: number, o: ChromosomeOptions): void {
  if (!(o.length > 0) || !(o.width > 0)) return;
  g.save();
  g.translate(x, y);
  if (o.angle) g.rotate(o.angle);
  g.globalAlpha *= o.alpha ?? 1;
  g.lineJoin = 'round';
  const STEPS = 22;
  const two = o.chromatids.length === 2;
  const trace = (side: -1 | 0 | 1, from: number, to: number): void => {
    g.beginPath();
    const n = Math.max(2, Math.round((to - from) * STEPS));
    for (let i = 0; i <= n; i++) {
      const p = chromatidPoint(from + ((to - from) * i) / n, side, o);
      if (i === 0) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    }
  };
  o.chromatids.forEach((pieces, k) => {
    const side = two ? (k === 0 ? -1 : 1) : 0;
    const edge = Math.max(0.8, o.width * 0.12);
    // Umriss, dann Farbstücke, dann Glanz
    g.lineCap = 'round';
    g.strokeStyle = mixColor(pieces[0]?.color ?? th.text, '#000000', 0.45);
    g.lineWidth = o.width + edge * 2;
    trace(side, 0, 1);
    g.stroke();
    let from = 0;
    pieces.forEach((piece, i) => {
      const to = Math.max(from, Math.min(1, piece.to));
      g.strokeStyle = piece.color;
      g.lineWidth = o.width;
      // runde Enden nur außen, an den Bruchstellen gerade
      g.lineCap = 'butt';
      if (to > from) {
        trace(side, from, to);
        g.stroke();
      }
      g.fillStyle = piece.color;
      for (const end of [i === 0 ? 0 : -1, i === pieces.length - 1 ? 1 : -1]) {
        if (end < 0) continue;
        const p = chromatidPoint(end, side, o);
        g.beginPath();
        g.arc(p.x, p.y, o.width / 2, 0, Math.PI * 2);
        g.fill();
      }
      from = to;
    });
    if (o.width >= 5) {
      g.save();
      g.translate(-o.width * 0.18, 0);
      g.globalAlpha *= 0.35;
      g.strokeStyle = '#ffffff';
      g.lineCap = 'round';
      g.lineWidth = o.width * 0.2;
      trace(side, 0.04, 0.96);
      g.stroke();
      g.restore();
    }
  });
  // Centromer
  g.fillStyle = th.dark ? '#e8edf5' : '#2a3342';
  g.beginPath();
  g.ellipse(0, 0, o.width * (two ? 0.62 : 0.42), o.width * 0.42, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Farbe je Base; T und U teilen sich die Farbe, weil sie denselben Partner haben. */
export function baseColor(th: Theme, base: Base): string {
  const s = th.series;
  return base === 'A' ? s[2]! : base === 'G' ? s[3]! : base === 'C' ? s[0]! : s[1]!;
}

export interface NucleotideOptions {
  /** Breite je Base (Abstand zum Nachbarn, px) */
  pitch: number;
  /** Länge der Base vom Rückgrat bis zur Mitte des Paars (px) */
  height: number;
  /** 1: Base zeigt nach unten (oberer Strang), −1: nach oben */
  dir: 1 | -1;
  /** Farbe des Rückgrats (Zucker und Phosphat) */
  backbone: string;
  alpha?: number;
  /** Buchstabe weglassen (z. B. gesuchte Base) */
  blank?: boolean;
}

/**
 * Ein Nukleotid: Rückgratstück und Base mit Buchstabe. Purine (A, G) sind länger als
 * Pyrimidine (C, T, U); Paare greifen mit Spitze (A, G) und Kerbe (C, T, U) ineinander.
 * `(x, y)` ist die Mitte des Rückgratstücks.
 */
export function drawNucleotide(g: CanvasRenderingContext2D, th: Theme, base: Base, x: number, y: number, o: NucleotideOptions): void {
  const color = baseColor(th, base);
  const w = o.pitch * 0.74;
  const purine = base === 'A' || base === 'G';
  const bar = Math.max(3, o.pitch * 0.2);
  // zusammen immer 2 · height, damit alle Paare gleich lang sind
  const len = o.height * (purine ? 1.12 : 0.88) - bar / 2;
  const tip = Math.min(o.height * 0.16, w * 0.3);
  g.save();
  g.translate(x, y);
  g.globalAlpha *= o.alpha ?? 1;
  g.fillStyle = o.backbone;
  g.fillRect(-o.pitch / 2 - 0.4, -bar / 2, o.pitch + 0.8, bar);
  g.scale(1, o.dir);
  const y0 = bar / 2;
  const y1 = y0 + len;
  const round = base === 'G' || base === 'C';
  g.beginPath();
  g.moveTo(-w / 2, y0);
  g.lineTo(-w / 2, y1 - (purine ? tip : 0));
  const apex = purine ? y1 : y1 - tip;
  const side = purine ? y1 - tip : y1;
  // A–T/U: spitz; G–C: rund, so passt nur das richtige Paar
  if (round) g.quadraticCurveTo(0, 2 * apex - side, w / 2, side);
  else {
    g.lineTo(0, apex);
    g.lineTo(w / 2, side);
  }
  g.lineTo(w / 2, y0);
  g.closePath();
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = mixColor(color, '#000000', 0.3);
  g.lineWidth = 1;
  g.stroke();
  g.scale(1, o.dir);
  if (!o.blank && o.pitch >= 11) {
    g.fillStyle = textOn(color, th);
    g.font = `700 ${Math.min(o.pitch * 0.58, o.height * 0.6)}px ${th.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(base, 0, o.dir * (y0 + (len - tip) * 0.52) + 0.5);
  }
  g.restore();
}
