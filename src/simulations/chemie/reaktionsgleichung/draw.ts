/**
 * Zeichenhilfen „Reaktionsgleichungen aufstellen“: Teilchen aus Layouts,
 * Plätze in einem Kasten, Säulenpaare der Atombilanz, Plus/Minus-Knöpfe.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawAtom, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { layoutExtent, layoutOf, type Layout } from './model';

/** Radius-Faktor je Element (Kugeln ungefähr nach Atomgröße) */
export function radFactor(el: string): number {
  return (
    (
      {
        H: 0.62,
        C: 0.88,
        N: 0.86,
        O: 0.82,
        Na: 1.12,
        Mg: 1.08,
        Al: 1.05,
        S: 1.02,
        Cl: 1,
        Fe: 1.08,
        Cu: 1.06,
        Ag: 1.1,
      } as Record<string, number>
    )[el] ?? 1
  );
}

/** Abstand der Atommitten in einem Teilchen bei Radius `rad` */
export const bondLen = (rad: number): number => rad * 1.7;

/** Größe eines Teilchens in px (Breite, Höhe) inklusive Kugeln */
export function particleSize(f: string, rad: number): { w: number; h: number } {
  const e = layoutExtent(layoutOf(f));
  const D = bondLen(rad);
  return { w: e.w * D + rad * 2.3, h: e.h * D + rad * 2.3 };
}

/** Ein Teilchen (Molekül oder Formeleinheit) an der Stelle (x, y) */
export function drawParticle(
  g: CanvasRenderingContext2D,
  o: {
    f?: string;
    layout?: Layout;
    x: number;
    y: number;
    rad: number;
    colors: AtomColors;
    theme: ChemTheme;
    alpha?: number;
    outline?: string;
  },
): void {
  const lay = o.layout ?? layoutOf(o.f!);
  const D = bondLen(o.rad);
  const t = o.theme;
  const alpha = o.alpha ?? 1;
  g.save();
  g.globalAlpha = alpha;
  if (lay.ionic && lay.atoms.length > 1) {
    // Formeleinheit: gestrichelter Rahmen statt Bindungsstrichen
    const e = layoutExtent(lay);
    g.setLineDash([3, 3]);
    g.strokeStyle = withAlpha(t.text, 0.35);
    g.lineWidth = 1;
    roundRect(g, o.x - (e.w * D) / 2 - o.rad * 1.25, o.y - (e.h * D) / 2 - o.rad * 1.25, e.w * D + o.rad * 2.5, e.h * D + o.rad * 2.5, o.rad * 0.8);
    g.stroke();
    g.setLineDash([]);
  }
  g.strokeStyle = withAlpha(t.text, 0.55);
  g.lineWidth = Math.max(2, o.rad * 0.3);
  g.lineCap = 'round';
  for (const [i, j] of lay.bonds) {
    const p = lay.atoms[i]!;
    const q = lay.atoms[j]!;
    g.beginPath();
    g.moveTo(o.x + p.x * D, o.y + p.y * D);
    g.lineTo(o.x + q.x * D, o.y + q.y * D);
    g.stroke();
  }
  // große Atome zuerst (H oben drauf)
  const order = lay.atoms.map((_, i) => i).sort((i, j) => radFactor(lay.atoms[j]!.el) - radFactor(lay.atoms[i]!.el));
  for (const i of order) {
    const q = lay.atoms[i]!;
    drawAtom(g, {
      symbol: q.el,
      x: o.x + q.x * D,
      y: o.y + q.y * D,
      scale: 1,
      radius: o.rad * radFactor(q.el),
      colors: o.colors,
      theme: t,
      label: o.rad >= 8.5,
      shadow: false,
    });
  }
  if (o.outline) {
    const e = layoutExtent(lay);
    g.strokeStyle = o.outline;
    g.lineWidth = 2;
    roundRect(g, o.x - (e.w * D) / 2 - o.rad * 1.4, o.y - (e.h * D) / 2 - o.rad * 1.4, e.w * D + o.rad * 2.8, e.h * D + o.rad * 2.8, o.rad);
    g.stroke();
  }
  g.restore();
}

export interface Slot {
  /** Formel */
  f: string;
  /** Species-Index */
  s: number;
  /** Nummer des Teilchens dieser Sorte */
  n: number;
  x: number;
  y: number;
}

/**
 * Plätze für Teilchen in einem Kasten: Sorten nebeneinander in Spalten-Gruppen,
 * je Sorte von oben nach unten. `rad` wird so gewählt, dass alles passt
 * (höchstens `maxRad`). Gibt Plätze und Radius zurück.
 */
export function packSlots(box: Rect, items: { f: string; s: number; k: number }[], maxRad: number): { slots: Slot[]; rad: number } {
  const total = items.reduce((acc, it) => acc + it.k, 0);
  if (!total) return { slots: [], rad: maxRad };
  for (let rad = maxRad; rad >= 3; rad -= 0.5) {
    const slots: Slot[] = [];
    // Gruppen: jede Sorte bekommt eine Spaltengruppe, Breite nach Teilchengröße
    const sizes = items.map((it) => particleSize(it.f, rad));
    const gap = rad * 0.9;
    const maxRows = Math.max(1, Math.floor((box.h - gap) / (Math.max(...sizes.map((s) => s.h)) + gap)));
    const groups = items.map((it, i) => {
      const cols = Math.max(1, Math.ceil(it.k / maxRows));
      const rows = Math.min(it.k, maxRows);
      return {
        cols,
        rows,
        w: cols * (sizes[i]!.w + gap),
        h: rows * (sizes[i]!.h + gap),
      };
    });
    const widthAll = groups.reduce((acc, gr) => acc + gr.w, 0) + gap * (groups.length - 1);
    if (widthAll > box.w) continue;
    let x0 = box.x + (box.w - widthAll) / 2;
    items.forEach((it, i) => {
      const gr = groups[i]!;
      const sz = sizes[i]!;
      const y0 = box.y + (box.h - gr.h) / 2;
      for (let n = 0; n < it.k; n++) {
        const c = Math.floor(n / gr.rows);
        const r = n % gr.rows;
        slots.push({
          f: it.f,
          s: it.s,
          n,
          x: x0 + c * (sz.w + gap) + (sz.w + gap) / 2,
          y: y0 + r * (sz.h + gap) + (sz.h + gap) / 2,
        });
      }
      x0 += gr.w + gap;
    });
    return { slots, rad };
  }
  return { slots: [], rad: 3 };
}

/** Kleiner runder Knopf mit Zeichen (+ oder −) */
export function drawRoundButton(g: CanvasRenderingContext2D, x: number, y: number, r: number, sign: '+' | '−', t: ChemTheme, enabled: boolean): void {
  g.save();
  g.fillStyle = enabled ? withAlpha(t.series[0]!, t.dark ? 0.35 : 0.14) : withAlpha(t.muted, 0.12);
  g.strokeStyle = enabled ? t.series[0]! : withAlpha(t.muted, 0.4);
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.strokeStyle = enabled ? t.series[0]! : withAlpha(t.muted, 0.5);
  g.lineWidth = 2.2;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - r * 0.45, y);
  g.lineTo(x + r * 0.45, y);
  if (sign === '+') {
    g.moveTo(x, y - r * 0.45);
    g.lineTo(x, y + r * 0.45);
  }
  g.stroke();
  g.restore();
}

/** Haken oder Kreuz */
export function drawMark(g: CanvasRenderingContext2D, x: number, y: number, size: number, ok: boolean, t: ChemTheme): void {
  g.save();
  g.strokeStyle = ok ? t.series[2]! : t.series[1]!;
  g.lineWidth = Math.max(2, size * 0.22);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  if (ok) {
    g.moveTo(x - size * 0.45, y);
    g.lineTo(x - size * 0.1, y + size * 0.35);
    g.lineTo(x + size * 0.5, y - size * 0.4);
  } else {
    g.moveTo(x - size * 0.38, y - size * 0.38);
    g.lineTo(x + size * 0.38, y + size * 0.38);
    g.moveTo(x + size * 0.38, y - size * 0.38);
    g.lineTo(x - size * 0.38, y + size * 0.38);
  }
  g.stroke();
  g.restore();
}

/**
 * Säulenpaare der Atombilanz: je Element links (Edukte) und rechts (Produkte),
 * Farbe des Elements, Haken bzw. Kreuz darunter.
 */
export function drawTallyBars(
  g: CanvasRenderingContext2D,
  r: Rect,
  rows: { el: string; left: number; right: number }[],
  o: {
    theme: ChemTheme;
    color: (el: string) => string;
    label: (t: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign, weight?: number) => void;
    leftText: string;
    rightText: string;
  },
): void {
  const t = o.theme;
  if (!rows.length) return;
  const max = Math.max(1, ...rows.flatMap((q) => [q.left, q.right]));
  const top = r.y + 32;
  const base = r.y + r.h - 34;
  const H = base - top;
  const groupW = r.w / rows.length;
  const bw = Math.min(26, groupW * 0.3);
  g.save();
  g.strokeStyle = withAlpha(t.axis, 0.6);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(r.x, base);
  g.lineTo(r.x + r.w, base);
  g.stroke();
  rows.forEach((q, i) => {
    const cx = r.x + groupW * (i + 0.5);
    const col = o.color(q.el);
    const ok = q.left === q.right;
    const bar = (x: number, v: number, hatch: boolean) => {
      const h = (v / max) * H;
      g.fillStyle = withAlpha(col, hatch ? 0.45 : 0.9);
      g.fillRect(x, base - h, bw, h);
      g.strokeStyle = withAlpha(t.text, 0.35);
      g.strokeRect(x, base - h, bw, h);
      o.label(String(v), x + bw / 2, base - h - 4, 11.5, t.text, 'center', 700);
    };
    bar(cx - bw - 2, q.left, false);
    bar(cx + 2, q.right, true);
    o.label(q.el, cx, base + 15, 12.5, t.text, 'center', 800);
    drawMark(g, cx, base + 26, 9, ok, t);
  });
  g.restore();
  o.label(o.leftText, r.x, r.y + 10, 11, t.muted, 'left', 600);
  o.label(o.rightText, r.x + r.w, r.y + 10, 11, t.muted, 'right', 600);
}
