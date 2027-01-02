/** Gemeinsames aller Ansichten: Bausteine aus dem Tafel-Kern und Eigenes dieser Simulation. */
import type { Rect } from '../../../sim-core';
import { card, lineHeights, panel, paragraph, wrap, type View } from '../../../sim-core/math-board';
export * from '../../../sim-core/math-board';

/** Einheiten und Wörter, die im Fließtext an der Zahl davor kleben. */
export const UNITS = 'm|km|cm|s';

export interface Areas {
  /** Koordinatensystem oder Zeichnung */
  plot: Rect;
  /** Karte mit der Rechnung */
  card: Rect;
  /** Zwei Fotokacheln */
  tiles: [Rect, Rect];
}
/**
 * Teilt die Fläche zwischen Überschrift und Meldung auf. Breit: Zeichnung
 * links, rechts Karte und darunter zwei Fotos. Schmal: Zeichnung, Karte,
 * Fotos nebeneinander. `plotShare` ist der Anteil der Höhe für die
 * Zeichnung auf schmalen Bühnen.
 */
export function areas(v: View, r: Rect, bottom: number, plotShare = 0.44): Areas {
  const top = v.top ?? 30;
  const height = bottom - top;
  if (v.compact) {
    const th = Math.min(128, Math.max(104, height * 0.19));
    const tw = (r.w - 24) / 2;
    const ph = Math.min(r.w * 0.95, height * plotShare);
    const y = bottom - th;
    return {
      plot: { x: 8, y: top, w: r.w - 16, h: ph },
      card: { x: 8, y: top + ph + 8, w: r.w - 16, h: y - top - ph - 16 },
      tiles: [
        { x: 8, y, w: tw, h: th },
        { x: 16 + tw, y, w: tw, h: th },
      ],
    };
  }
  const side = Math.min(360, Math.max(264, r.w * 0.4));
  const x = r.w - side - 8;
  const th = Math.min(170, Math.max(112, height * 0.3));
  const tw = (side - 8) / 2;
  return {
    plot: { x: 8, y: top, w: x - 18, h: height },
    card: { x, y: top, w: side, h: height - th - 8 },
    tiles: [
      { x, y: bottom - th, w: tw, h: th },
      { x: x + tw + 8, y: bottom - th, w: tw, h: th },
    ],
  };
}

export interface Line {
  s: string;
  color?: string;
  weight?: number;
  /** Zusatzabstand davor */
  gap?: number;
}

/**
 * Karte mit Textzeilen (mit Formeln). Die Schrift wird so klein gewählt
 * (mindestens 12 px), dass alles passt; was dann noch fehlt, entfällt
 * zeilenweise ab dem Ende, außer die Zeile ist fett (Ergebnis).
 */
export function rows(v: View, r: Rect, lines: readonly Line[], o: { size?: number; panel?: boolean } = {}): number {
  if (o.panel !== false) panel(v, r, 0.04);
  const width = r.w - 20;
  const measureAll = (list: readonly Line[], size: number) =>
    list.reduce((sum, l) => sum + (l.gap ?? 0) + lineHeights(v, wrap(v, l.s, width, size, l.weight), size, l.weight).reduce((t, h) => t + h.h, 0), 0);
  let size = o.size ?? (v.compact ? 14 : 15);
  let list = [...lines];
  while (size > 12 && measureAll(list, size) > r.h - 16) size -= 0.5;
  while (list.length > 1 && measureAll(list, size) > r.h - 12) {
    let k = list.length - 1;
    while (k > 0 && (list[k]!.weight ?? 400) >= 700) k--;
    list.splice(k, 1);
  }
  // Freier Platz wird als Zeilenabstand verteilt
  const used = measureAll(list, size);
  const extra = list.length > 1 ? Math.max(0, Math.min(10, (r.h - 20 - used) / (list.length - 1))) : 0;
  let y = r.y + 8;
  list.forEach((l, i) => {
    y += (l.gap ?? 0) + (i ? extra : 0);
    y += paragraph(v, l.s, r.x + 10, y, width, { size, weight: l.weight, color: l.color });
  });
  return y;
}

/** Zahl für die Anzeige: höchstens `d` Nachkommastellen, echtes Minus. */
export const nf = (v: Pick<View, 'fmt'>, x: number, d = 2): string => v.fmt.num(Math.abs(x) < 1e-9 ? 0 : x, d);
/** „= “, wenn die Anzeige genau ist, sonst „≈ “. */
export const eqs = (x: number, d = 2): string => (Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6 ? '=' : '≈');
/** Punkt „(3 | −4)“. */
export const pt = (v: Pick<View, 'fmt'>, p: readonly [number, number], d = 2): string => `(${nf(v, p[0], d)} | ${nf(v, p[1], d)})`;

/** Ersatz für Ergebnisse in Aufgabenlinks. */
export const veiledLine = (v: Pick<View, 'say'>): Line => ({
  s: v.say('Ergebnisse sind ausgeblendet, damit du selbst rechnen kannst.', 'Results are hidden so that you can do the calculation yourself.'),
  weight: 700,
});
