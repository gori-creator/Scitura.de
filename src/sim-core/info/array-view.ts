/**
 * Feld- und Balkenansicht: eine Reihe von Werten als Balken, Karten oder
 * Zellen mit Index, Zeigern (i, j, min …) und Rollen-Markierungen.
 *
 * `arrayLayout` ist rein und liefert die Rechtecke (für Treffer beim Tippen
 * und für Tests), `drawArray` zeichnet.
 */
import type { Theme } from '../theme';
import { roundRect, withAlpha } from '../draw';
import { monoFont, roleColor, ROLE_STYLE, type Role } from './style';

export type ArrayStyle = 'bars' | 'cards' | 'cells';

export interface ArrayCell {
  /** Ganzes Feld des Elements (Treffer, Karten, Zellen). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Balken: Oberkante und Höhe (bei Karten/Zellen = Feld). */
  barY: number;
  barH: number;
}

export interface ArrayLayoutOptions {
  x: number;
  y: number;
  w: number;
  h: number;
  values: readonly number[];
  style: ArrayStyle;
  /** Größter Wert für die Balkenhöhe (Standard: Maximum der Werte). */
  max?: number;
  /** Abstand zwischen Elementen als Anteil der Breite (Standard 0,18). */
  gap?: number;
  /** Höchstbreite eines Elements (Standard: Karten 72, Zellen 64, Balken 56). */
  maxCell?: number;
}

/**
 * Rechtecke der Elemente, waagrecht mittig im Bereich. Balken stehen auf der
 * Unterkante; die Höhe ist proportional zum Wert (mindestens 4 px, damit 0
 * sichtbar bleibt).
 */
export function arrayLayout(o: ArrayLayoutOptions): ArrayCell[] {
  const n = o.values.length;
  if (n === 0) return [];
  const gapShare = o.gap ?? 0.18;
  const cap = o.maxCell ?? (o.style === 'cards' ? 72 : o.style === 'cells' ? 64 : 56);
  const slot = o.w / n;
  const cellW = Math.min(cap, slot * (1 - gapShare));
  const step = Math.min(slot, cellW / (1 - gapShare));
  const total = step * (n - 1) + cellW;
  const x0 = o.x + (o.w - total) / 2;
  const max = Math.max(1e-9, o.max ?? Math.max(...o.values.map((v) => Math.abs(v)), 1));
  const out: ArrayCell[] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * step;
    if (o.style === 'bars') {
      const barH = Math.max(4, (Math.abs(o.values[i]!) / max) * o.h);
      out.push({ x, y: o.y, w: cellW, h: o.h, barY: o.y + o.h - barH, barH });
    } else {
      const h = Math.min(o.h, o.style === 'cards' ? cellW * 1.35 : cellW);
      const y = o.y + (o.h - h) / 2;
      out.push({ x, y, w: cellW, h, barY: y, barH: h });
    }
  }
  return out;
}

/** Index des Elements unter (px, py) oder −1. */
export function hitArray(cells: readonly ArrayCell[], px: number, py: number): number {
  return cells.findIndex((c) => px >= c.x && px <= c.x + c.w && py >= c.y - 4 && py <= c.y + c.h + 4);
}

export interface ArrayPointer {
  index: number;
  label: string;
  /** Unter (Standard) oder über dem Feld. */
  side?: 'below' | 'above';
  /** Index in theme.series (Standard 0). */
  series?: number;
}

export interface DrawArrayOptions extends ArrayLayoutOptions {
  /** Rolle je Element (oder null). */
  roles?: readonly (Role | null | undefined)[];
  pointers?: readonly ArrayPointer[];
  /** Index unter jedem Element anzeigen (Standard true). */
  showIndex?: boolean;
  /** Wert im/über dem Element anzeigen (Standard true). */
  showValue?: boolean;
  /** Text für einen Wert (Standard: String(v)). */
  format?: (v: number) => string;
  /** Waagrechte Verschiebung je Element in px (ruhiges Tauschen). */
  offsets?: readonly number[];
  /** Grundfarbe der Elemente ohne Rolle (Standard: theme.muted, zart). */
  baseColor?: string;
  /** Hervorgehobenes Element (Tastaturfokus): gestrichelter Rahmen. */
  focus?: number;
  /** Ausgewähltes Element (beim Selbst-Sortieren angetippt). */
  selected?: number;
}

/**
 * Zeichnet die Reihe. Rollen sind dreifach erkennbar: Farbe, Rahmenart und
 * Zeichen über dem Element (▼ ? ⇄ ✓ ✗). Gibt die Rechtecke zurück.
 */
export function drawArray(g: CanvasRenderingContext2D, theme: Theme, o: DrawArrayOptions): ArrayCell[] {
  const cells = arrayLayout(o);
  const fmt = o.format ?? ((v: number) => String(v));
  const showIndex = o.showIndex ?? true;
  const showValue = o.showValue ?? true;
  const base = o.baseColor ?? theme.series[0]!;
  g.save();
  cells.forEach((c, i) => {
    const dx = o.offsets?.[i] ?? 0;
    const x = c.x + dx;
    const role = o.roles?.[i] ?? null;
    const color = role ? roleColor(theme, role) : base;
    const st = role ? ROLE_STYLE[role] : null;
    const r = Math.min(8, c.w * 0.18);
    // Füllung
    g.fillStyle = role ? withAlpha(color, theme.dark ? 0.45 : 0.3) : withAlpha(base, theme.dark ? 0.28 : 0.16);
    if (o.style === 'bars') roundRect(g, x, c.barY, c.w, c.barH, Math.min(r, c.barH / 2));
    else roundRect(g, x, c.y, c.w, c.h, r);
    g.fill();
    // Rahmen
    g.strokeStyle = role ? color : withAlpha(base, 0.8);
    g.lineWidth = st?.line ?? 1.5;
    g.setLineDash(st?.dash ?? []);
    g.stroke();
    g.setLineDash([]);
    if (o.selected === i) {
      g.strokeStyle = theme.text;
      g.lineWidth = 3;
      roundRect(g, x - 4, (o.style === 'bars' ? c.barY : c.y) - 4, c.w + 8, (o.style === 'bars' ? c.barH : c.h) + 8, r + 3);
      g.stroke();
    }
    if (o.focus === i) {
      g.strokeStyle = theme.series[0]!;
      g.lineWidth = 2;
      g.setLineDash([3, 3]);
      roundRect(g, x - 7, c.y - 7, c.w + 14, c.h + 14, r + 5);
      g.stroke();
      g.setLineDash([]);
    }
    // Wert
    const size = Math.max(12, Math.min(22, c.w * 0.42));
    if (showValue) {
      g.font = monoFont(size, 700);
      g.textAlign = 'center';
      if (o.style === 'bars') {
        const inside = c.barH > size * 1.6;
        g.textBaseline = inside ? 'top' : 'bottom';
        g.fillStyle = theme.text;
        g.fillText(fmt(o.values[i]!), x + c.w / 2, inside ? c.barY + 5 : c.barY - 3);
      } else {
        g.textBaseline = 'middle';
        g.fillStyle = theme.text;
        g.fillText(fmt(o.values[i]!), x + c.w / 2, c.y + c.h / 2 + 1);
      }
    }
    // Rollenzeichen oben
    if (st) {
      const ms = Math.max(13, Math.min(20, c.w * 0.38));
      g.font = `700 ${ms}px ${theme.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'bottom';
      g.fillStyle = color;
      const top = o.style === 'bars' ? Math.min(c.barY - (showValue && c.barH <= size * 1.6 ? size + 4 : 0), c.barY) : c.y;
      g.fillText(st.mark, x + c.w / 2, top - 4);
    }
    // Index unten
    if (showIndex) {
      g.font = monoFont(Math.max(11, Math.min(15, c.w * 0.3)));
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.fillStyle = theme.muted;
      g.fillText(String(i), x + c.w / 2, c.y + c.h + 6);
    }
  });
  // Zeiger
  const below = new Map<number, number>();
  const above = new Map<number, number>();
  for (const p of o.pointers ?? []) {
    const c = cells[p.index];
    if (!c) continue;
    const side = p.side ?? 'below';
    const stack = side === 'below' ? below : above;
    const level = stack.get(p.index) ?? 0;
    stack.set(p.index, level + 1);
    const color = theme.series[p.series ?? 0]!;
    const cx = c.x + (o.offsets?.[p.index] ?? 0) + c.w / 2;
    const fs = 14;
    g.fillStyle = color;
    g.font = monoFont(fs, 700);
    g.textAlign = 'center';
    if (side === 'below') {
      const y = c.y + c.h + (showIndex ? 26 : 8) + level * (fs + 10);
      g.beginPath();
      g.moveTo(cx, y);
      g.lineTo(cx - 6, y + 8);
      g.lineTo(cx + 6, y + 8);
      g.closePath();
      g.fill();
      g.textBaseline = 'top';
      g.fillText(p.label, cx, y + 10);
    } else {
      const y = c.y - 28 - level * (fs + 10);
      g.beginPath();
      g.moveTo(cx, y);
      g.lineTo(cx - 6, y - 8);
      g.lineTo(cx + 6, y - 8);
      g.closePath();
      g.fill();
      g.textBaseline = 'bottom';
      g.fillText(p.label, cx, y - 10);
    }
  }
  g.restore();
  return cells;
}

/** Legende der Rollen (Farbe + Zeichen + Wort). Gibt die belegte Breite zurück. */
export function drawRoleLegend(
  g: CanvasRenderingContext2D,
  theme: Theme,
  roles: readonly Role[],
  x: number,
  y: number,
  lang: 'de' | 'en',
  size = 13,
): number {
  g.save();
  g.font = `${Math.max(11, size)}px ${theme.font}`;
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  let cx = x;
  for (const role of roles) {
    const st = ROLE_STYLE[role];
    const color = roleColor(theme, role);
    g.fillStyle = color;
    g.font = `700 ${Math.max(11, size)}px ${theme.font}`;
    g.fillText(st.mark, cx, y);
    cx += g.measureText(st.mark).width + 4;
    g.font = `${Math.max(11, size)}px ${theme.font}`;
    g.fillStyle = theme.text;
    const label = st[lang];
    g.fillText(label, cx, y);
    cx += g.measureText(label).width + 14;
  }
  g.restore();
  return cx - x;
}
