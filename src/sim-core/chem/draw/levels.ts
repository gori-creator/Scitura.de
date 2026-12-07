/**
 * Enthalpie-Niveauschema (Satz von Hess, Born-Haber-Kreisprozess,
 * Bindungsenthalpien): waagrechte Niveaus auf einer senkrechten
 * Enthalpie-Achse und senkrechte Pfeile zwischen ihnen. Pfeile nach oben:
 * Energie wird zugeführt (endotherm), nach unten: Energie wird frei
 * (exotherm). Ein Pfeil kann teilweise gezeichnet werden (`progress`), damit
 * eine Simulation einen Weg Schritt für Schritt ablaufen lassen kann.
 */
import type { Lang } from "../../../i18n/config";
import {
  drawArrowHead,
  measureSubText,
  roundRect,
  subText,
  withAlpha,
} from "../../draw";
import { formatNumber, NBSP } from "../../format";
import type { ChemTheme } from "./atoms";

export interface LevelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface EnthalpyLevel {
  id: string;
  /** Enthalpie in kJ/mol (Bezugspunkt beliebig, z. B. Elemente = 0). */
  H: number;
  /** Beschriftung in `subText`-Schreibweise (z. B. „CO(g) + ½ O_2(g)“). */
  label: string;
  /** Waagrechte Lage als Anteil der Zeichenbreite (0 … 1). */
  x0: number;
  x1: number;
  color?: string;
  /** Beschriftung links statt über der Linie. */
  labelLeft?: boolean;
  /** Beschriftung rechts neben dem Linienende statt über der Linie. */
  labelRight?: boolean;
  /** Beschriftung unter der Linie statt darüber (wenn darüber ein Pfeil beginnt). */
  labelBelow?: boolean;
  /** Linie dicker zeichnen (Anfangs- und Endzustand). */
  strong?: boolean;
  /** Nicht zeichnen, aber für Maßstab und Pfeile verwenden (z. B. beim Abspielen noch nicht erreicht). */
  hidden?: boolean;
}

export interface EnthalpyArrow {
  id: string;
  from: string;
  to: string;
  /** Waagrechte Lage als Anteil der Zeichenbreite. */
  x: number;
  /** Zusatz vor dem Wert, z. B. „Δ_fH°“ oder „1. Ionisierung“. */
  label?: string;
  color?: string;
  dashed?: boolean;
  /** Hervorheben (dicker, mit Hintergrund). */
  highlight?: boolean;
  /** Anteil der Pfeillänge, der gezeichnet wird (0 … 1); Standard 1. */
  progress?: number;
  /** Beschriftung links vom Pfeil. */
  labelLeft?: boolean;
  /** Wert verdecken („?“). */
  hideValue?: boolean;
  /**
   * Höhe der Beschriftung: Anteil der Pfeillänge ab dem Start (Standard 0,5 =
   * Mitte) oder 'gap' = Mitte der größten Lücke zwischen den Niveaus, an
   * denen der Pfeil vorbeiläuft (lange Pfeile über viele Stufen).
   */
  labelAt?: number | "gap";
}

export interface LevelDiagramOptions {
  theme: ChemTheme;
  lang: Lang;
  levels: readonly EnthalpyLevel[];
  arrows: readonly EnthalpyArrow[];
  /** Einheit der Pfeilwerte; Standard „kJ/mol“. */
  unit?: string;
  /** Nachkommastellen der Pfeilwerte; Standard 1. */
  decimals?: number;
  /** Beschriftung der Achse; Standard „H“. */
  axisLabel?: string;
  /** Gestrichelte Nulllinie mit dieser Beschriftung zeichnen (z. B. „Elemente“). */
  zeroLabel?: string;
  /** Schriftgröße (Standard aus der Breite). */
  size?: number;
  /**
   * Mindestabstand benachbarter Niveaus in Pixeln. Liegen Niveaus enger,
   * wird die Achse stückweise gedehnt (nicht mehr maßstäblich), damit
   * Beschriftungen nicht übereinanderliegen.
   */
  minGap?: number;
  /** Hinweis unten rechts, falls die Achse gedehnt wurde (z. B. „nicht maßstäblich“). */
  scaleNote?: string;
}

export interface LevelDiagramResult {
  /** Enthalpie → Bild-y. */
  Y: (H: number) => number;
  /** Bild-x zu einem Anteil der Zeichenbreite. */
  X: (f: number) => number;
  /** Trefferflächen der Pfeile (zum Antippen). */
  arrows: { id: string; x: number; y0: number; y1: number }[];
  /** Trefferflächen der Niveaus. */
  levels: { id: string; x0: number; x1: number; y: number }[];
  /** true, wenn die Achse wegen `minGap` nicht maßstäblich ist. */
  distorted: boolean;
}

/** Lage der Niveaus: Enthalpiebereich mit Rand, damit Beschriftungen Platz haben. */
export function levelRange(
  levels: readonly { H: number }[],
  zero = false,
): [number, number] {
  const hs = levels.map((l) => l.H);
  if (zero) hs.push(0);
  let lo = Math.min(...hs);
  let hi = Math.max(...hs);
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [0, 1];
  if (hi - lo < 1e-9) {
    lo -= 1;
    hi += 1;
  }
  const pad = (hi - lo) * 0.08;
  return [lo - pad, hi + pad];
}

/**
 * Enthalpie → Bild-y mit Mindestabstand: stückweise linear durch die
 * sortierten Niveauwerte. Jeder Abstand ist max(k·ΔH, minGap); k wird so
 * gewählt, dass alles (mit Rand) genau in [top, bottom] passt. Ohne nötige
 * Dehnung ist die Abbildung linear wie ohne `minGap`.
 */
export function levelScale(
  values: readonly number[],
  top: number,
  bottom: number,
  minGap = 0,
): { Y: (H: number) => number; distorted: boolean } {
  const [lo, hi] = levelRange(values.map((H) => ({ H })));
  const linear = (H: number) =>
    bottom - ((H - lo) / (hi - lo)) * (bottom - top);
  const v = [...new Set(values.filter(Number.isFinite))].sort((p, q) => p - q);
  const gaps: number[] = [];
  for (let i = 1; i < v.length; i++) gaps.push(v[i]! - v[i - 1]!);
  if (
    minGap <= 0 ||
    gaps.length === 0 ||
    gaps.every((d) => (d / (hi - lo)) * (bottom - top) >= minGap - 1e-9)
  )
    return { Y: linear, distorted: false };
  const first = v[0]!;
  const last = v[v.length - 1]!;
  const span = bottom - top;
  const pad = (last - first) * 0.08;
  const total = (k: number) =>
    2 * pad * k + gaps.reduce((sum, d) => sum + Math.max(d * k, minGap), 0);
  let k = 0;
  let gap = minGap;
  if (total(0) >= span) {
    // Selbst gleichmäßig verteilt reicht der Platz nicht: gleiche Abstände
    gap = span / (gaps.length + 1);
  } else {
    let a = 0;
    let b = span / (last - first);
    for (let i = 0; i < 60; i++) {
      const m = (a + b) / 2;
      if (total(m) > span) b = m;
      else a = m;
    }
    k = a;
  }
  const ys = [bottom - (k === 0 ? gap / 2 : pad * k)];
  for (const d of gaps) ys.push(ys[ys.length - 1]! - Math.max(d * k, gap));
  const slope = k === 0 ? gap / Math.min(...gaps) : k;
  const Y = (H: number) => {
    if (H <= first) return ys[0]! + (first - H) * slope;
    for (let i = 1; i < v.length; i++) {
      const h0 = v[i - 1]!;
      const h1 = v[i]!;
      if (H <= h1)
        return ys[i - 1]! + ((H - h0) / (h1 - h0)) * (ys[i]! - ys[i - 1]!);
    }
    return ys[ys.length - 1]! - (H - last) * slope;
  };
  return { Y, distorted: true };
}

/** Wert eines Pfeils mit Vorzeichen und Einheit (echtes Minus, Dezimalkomma). */
export function arrowValueText(
  dH: number,
  lang: Lang,
  unit = "kJ/mol",
  decimals = 1,
): string {
  return `${formatNumber(dH, lang, { decimals, fixed: true, signed: true })}${NBSP}${unit}`;
}

/** Zeichnet das Niveauschema und gibt Maßstab und Trefferflächen zurück. */
export function drawLevelDiagram(
  g: CanvasRenderingContext2D,
  rect: LevelRect,
  o: LevelDiagramOptions,
): LevelDiagramResult {
  const t = o.theme;
  const size = o.size ?? Math.max(10.5, Math.min(13.5, rect.w / 46));
  const unit = o.unit ?? "kJ/mol";
  const decimals = o.decimals ?? 1;
  const byId = new Map(o.levels.map((l) => [l.id, l]));
  const ax = rect.x + size * 1.6;
  const top = rect.y + size * 1.4;
  const bottom = rect.y + rect.h - size * 0.6;
  const values = o.levels.map((l) => l.H);
  if (o.zeroLabel !== undefined) values.push(0);
  const { Y, distorted } = levelScale(values, top, bottom, o.minGap ?? 0);
  const x0 = ax + size * 0.8;
  const X = (f: number) => x0 + f * (rect.x + rect.w - x0);
  const st = (
    color: string,
    align: CanvasTextAlign = "left",
    bold = false,
  ) => ({
    size,
    family: t.font,
    color,
    align,
    halo: t.bg,
    weight: bold ? 600 : 400,
  });

  g.save();
  // Achse
  g.strokeStyle = t.axis;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(ax, bottom);
  g.lineTo(ax, top - size * 0.2);
  g.stroke();
  drawArrowHead(g, ax, top - size * 0.8, -Math.PI / 2, 9, t.axis);
  subText(g, o.axisLabel ?? "H", ax - size * 0.5, top - size * 0.6, {
    ...st(t.muted, "right"),
    size: size * 1.05,
  });

  // Nulllinie
  if (o.zeroLabel !== undefined) {
    const y = Y(0);
    g.strokeStyle = withAlpha(t.muted, 0.7);
    g.lineWidth = 1;
    g.setLineDash([4, 5]);
    g.beginPath();
    g.moveTo(ax, y);
    g.lineTo(rect.x + rect.w, y);
    g.stroke();
    g.setLineDash([]);
    if (o.zeroLabel)
      subText(
        g,
        o.zeroLabel,
        rect.x + rect.w - 2,
        y - size * 0.5,
        st(t.muted, "right"),
      );
  }

  // Niveaus
  const levelHits: LevelDiagramResult["levels"] = [];
  for (const l of o.levels) {
    if (l.hidden) continue;
    const y = Y(l.H);
    const a = X(l.x0);
    const b = X(l.x1);
    g.strokeStyle = l.color ?? t.text;
    g.lineWidth = l.strong ? 3.2 : 2.2;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(a, y);
    g.lineTo(b, y);
    g.stroke();
    if (l.labelLeft)
      subText(
        g,
        l.label,
        a - size * 0.5,
        y + size * 0.35,
        st(l.color ?? t.text, "right", l.strong),
      );
    else if (l.labelRight)
      subText(
        g,
        l.label,
        b + size * 0.5,
        y + size * 0.35,
        st(l.color ?? t.text, "left", l.strong),
      );
    else if (l.labelBelow)
      subText(
        g,
        l.label,
        (a + b) / 2,
        y + size * 1.25,
        st(l.color ?? t.text, "center", l.strong),
      );
    else
      subText(
        g,
        l.label,
        (a + b) / 2,
        y - size * 0.55,
        st(l.color ?? t.text, "center", l.strong),
      );
    levelHits.push({ id: l.id, x0: a, x1: b, y });
  }

  // Pfeile
  const arrowHits: LevelDiagramResult["arrows"] = [];
  const labels: {
    color: string;
    lines: string[];
    lx: number;
    w: number;
    left: boolean;
    strong: boolean;
    candidates: { y: number; room: number }[];
  }[] = [];
  for (const ar of o.arrows) {
    const from = byId.get(ar.from);
    const to = byId.get(ar.to);
    if (!from || !to) continue;
    const x = X(ar.x);
    const ya = Y(from.H);
    const yb = Y(to.H);
    arrowHits.push({
      id: ar.id,
      x,
      y0: Math.min(ya, yb),
      y1: Math.max(ya, yb),
    });
    const p = Math.max(0, Math.min(1, ar.progress ?? 1));
    if (p <= 0) continue;
    const yEnd = ya + (yb - ya) * p;
    const color = ar.color ?? t.text;
    const dir = yb < ya ? -1 : 1;
    const head = Math.min(10, Math.abs(yb - ya) * 0.4);
    if (ar.highlight) {
      g.fillStyle = withAlpha(color, t.dark ? 0.2 : 0.12);
      roundRect(
        g,
        x - size * 0.9,
        Math.min(ya, yEnd) - 2,
        size * 1.8,
        Math.abs(yEnd - ya) + 4,
        5,
      );
      g.fill();
    }
    g.strokeStyle = color;
    g.lineWidth = ar.highlight ? 3.4 : 2.3;
    if (ar.dashed) g.setLineDash([6, 5]);
    g.beginPath();
    g.moveTo(x, ya);
    g.lineTo(x, yEnd - dir * (p >= 1 ? head * 0.6 : 0));
    g.stroke();
    g.setLineDash([]);
    if (Math.abs(yb - ya) > 2)
      drawArrowHead(
        g,
        x,
        yEnd,
        dir < 0 ? -Math.PI / 2 : Math.PI / 2,
        head,
        color,
      );
    if (p >= 1) {
      const value = ar.hideValue
        ? "?"
        : arrowValueText(to.H - from.H, o.lang, unit, decimals);
      // Kurzer Pfeil: Zusatz und Wert in eine Zeile, damit nichts übersteht
      const short = Math.abs(yb - ya) < size * 4;
      const lines = ar.label
        ? short
          ? [`${ar.label}${NBSP}${value}`]
          : [ar.label, value]
        : [value];
      const candidates: { y: number; room: number }[] = [];
      if (ar.labelAt === "gap") {
        const lo = Math.min(ya, yb);
        const hi = Math.max(ya, yb);
        const ys = [
          lo,
          hi,
          ...levelHits
            .map((l) => l.y)
            .filter((y) => y > lo + 0.5 && y < hi - 0.5),
        ].sort((p, q) => p - q);
        for (let i = 1; i < ys.length; i++)
          candidates.push({
            y: (ys[i]! + ys[i - 1]!) / 2,
            room: ys[i]! - ys[i - 1]!,
          });
        candidates.sort((p, q) => q.room - p.room);
      } else
        candidates.push({
          y:
            ya +
            (yb - ya) *
              (typeof ar.labelAt === "number"
                ? Math.max(0, Math.min(1, ar.labelAt))
                : 0.5),
          room: Math.abs(yb - ya),
        });
      const lx = ar.labelLeft ? x - size * 0.6 : x + size * 0.6;
      const w = Math.max(
        ...lines.map((line) => measureSubText(g, line, st(color))),
      );
      labels.push({
        color,
        lines,
        lx,
        w,
        left: !!ar.labelLeft,
        strong: !!ar.highlight,
        candidates,
      });
    }
  }

  // Pfeilbeschriftungen: erst die ohne Wahl, dann die mit mehreren Lücken so,
  // dass sie keine schon gesetzte Beschriftung überdecken.
  const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
  const order = labels
    .map((l, i) => i)
    .sort(
      (p, q) =>
        labels[p]!.candidates.length - labels[q]!.candidates.length || p - q,
    );
  for (const i of order) {
    const l = labels[i]!;
    const h = l.lines.length * size * 1.2;
    const box = (y: number) => ({
      x0: l.left ? l.lx - l.w : l.lx,
      x1: l.left ? l.lx : l.lx + l.w,
      y0: y - h / 2,
      y1: y + h / 2,
    });
    const free = (bx: ReturnType<typeof box>) =>
      placed.every(
        (q) => bx.x1 < q.x0 || bx.x0 > q.x1 || bx.y1 < q.y0 || bx.y0 > q.y1,
      );
    const pick = l.candidates.find((c) => free(box(c.y))) ?? l.candidates[0];
    if (!pick) continue;
    placed.push(box(pick.y));
    const align: CanvasTextAlign = l.left ? "right" : "left";
    l.lines.forEach((line, k) =>
      subText(
        g,
        line,
        l.lx,
        pick.y + (k - (l.lines.length - 1) / 2) * size * 1.2 + size * 0.35,
        st(l.color, align, l.strong && k === l.lines.length - 1),
      ),
    );
  }
  if (distorted && o.scaleNote)
    subText(g, o.scaleNote, rect.x + rect.w - 2, rect.y + rect.h - 2, {
      ...st(t.muted, "right"),
      size: size * 0.85,
    });
  g.restore();
  return { Y, X, arrows: arrowHits, levels: levelHits, distorted };
}

/** Breite einer Beschriftung im Diagramm (für Platzplanung der Aufrufer). */
export function levelLabelWidth(
  g: CanvasRenderingContext2D,
  label: string,
  theme: ChemTheme,
  size: number,
): number {
  return measureSubText(g, label, {
    size,
    family: theme.font,
    color: theme.text,
  });
}
