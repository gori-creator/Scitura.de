/** Gezeichnete Teile: Zellen unter dem Mikroskop, Embryo, Pipetten, Mitochondrien, Waage. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { drawChromosome, photo, type PanelView } from '../../../sim-core/bio';
import { CHROMOSOMES } from './model';

export const TAU = Math.PI * 2;
export const SHEEP = ['schaf-weiss', 'schaf-schwarzkopf'] as const;
/** Farbe des Erbguts je Rasse */
export const breedColor = (v: PanelView, b: number): string => v.th.series[b ? 3 : 0]!;
export const chromColor = (v: PanelView, c: number): string => [v.th.series[0]!, v.th.series[5] ?? '#2a9d8f', v.th.series[1]!, v.th.series[3]!][c]!;

export function disc(v: PanelView, x: number, y: number, r: number, fill: string, edge?: string, lw = 1.5): void {
  const g = v.g;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = fill;
  g.fill();
  if (!edge) return;
  g.strokeStyle = edge;
  g.lineWidth = lw;
  g.stroke();
}
/** Mitochondrium als Bohne */
export function bean(v: PanelView, x: number, y: number, s: number, angle: number, color: string): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  roundRect(g, -s, -s * 0.5, 2 * s, s, s * 0.5);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = mixColor(color, '#000000', 0.45);
  g.lineWidth = Math.max(0.8, s * 0.14);
  g.stroke();
  if (s > 5) {
    g.beginPath();
    for (let i = -2; i <= 2; i++) g.lineTo(i * s * 0.32, (i % 2 ? -1 : 1) * s * 0.24);
    g.stroke();
  }
  g.restore();
}
export function nucleus(v: PanelView, x: number, y: number, r: number, color: string): void {
  disc(v, x, y, r, mixColor(color, '#ffffff', 0.35), mixColor(color, '#000000', 0.25), Math.max(1.5, r * 0.12));
  const g = v.g;
  const rnd = seededRandom(5);
  g.strokeStyle = mixColor(color, '#000000', 0.25);
  g.lineWidth = Math.max(1, r * 0.1);
  for (let i = 0; i < 4; i++) {
    const a = rnd() * TAU;
    g.beginPath();
    g.arc(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4, r * 0.28, a, a + 2.6);
    g.stroke();
  }
}
export interface CellLook {
  /** Farbe des Kerns; ohne: kein Kern */
  nuc?: string;
  /** Eizelle mit Hülle */
  egg?: boolean;
  mito: string;
  /** Lage des Kerns, Anteil des Radius */
  at?: readonly [number, number];
}
/** Zelle; eine Eizelle ist körnig und hat eine Hülle */
export function cell(v: PanelView, x: number, y: number, r: number, o: CellLook): void {
  const g = v.g;
  const body = o.egg ? r * 0.8 : r;
  if (o.egg) disc(v, x, y, r, '#e9e3d3', '#b6a98c', 2);
  const c = g.createRadialGradient(x - body * 0.3, y - body * 0.35, body * 0.1, x, y, body);
  c.addColorStop(0, o.egg ? '#fff6e2' : '#ffe9e6');
  c.addColorStop(1, o.egg ? '#e6cf9e' : '#efb9b2');
  g.beginPath();
  // Körperzelle unregelmäßig, Eizelle rund
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * TAU;
    const q = o.egg ? body : body * (0.9 + 0.08 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 5));
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = o.egg ? '#a98a4f' : '#b5675e';
  g.lineWidth = 2;
  g.stroke();
  const rnd = seededRandom(11);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + rnd() * 0.5;
    const d = body * (0.58 + rnd() * 0.18);
    bean(v, x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(2.4, body * 0.085), a + 1 + rnd(), o.mito);
  }
  if (o.nuc) nucleus(v, x + (o.at?.[0] ?? 0) * body, y + (o.at?.[1] ?? 0) * body, body * (o.egg ? 0.24 : 0.34), o.nuc);
}
/** Embryo aus n Zellen in der Eihülle; `colors`: ein oder zwei Farben je Kern */
export function embryo(v: PanelView, x: number, y: number, r: number, n: number, colors: readonly string[]): void {
  const g = v.g;
  const pair = (px: number, py: number, q: number) => {
    disc(v, px, py, q, colors[0]!);
    if (colors[1]) {
      g.beginPath();
      g.arc(px, py, q, -Math.PI / 2, Math.PI / 2);
      g.fillStyle = colors[1];
      g.fill();
    }
    g.beginPath();
    g.arc(px, py, q, 0, TAU);
    g.strokeStyle = 'rgba(40,40,60,0.55)';
    g.lineWidth = Math.max(0.8, q * 0.16);
    g.stroke();
  };
  disc(v, x, y, r, '#e9e3d3', '#b6a98c', 2);
  disc(v, x, y, r * 0.86, '#faf5ea');
  const put = (px: number, py: number, q: number) => {
    disc(v, px, py, q, '#f3ddb0', '#b0925a', Math.max(0.8, q * 0.08));
    pair(px, py, q * 0.34);
  };
  if (n >= 60) {
    // Keimblase: Rand aus flachen Zellen, innen ein Zellhaufen und Flüssigkeit
    disc(v, x, y, r * 0.84, '#dcebf3');
    for (let i = 0; i < 26; i++) put(x + Math.cos((i / 26) * TAU) * r * 0.76, y + Math.sin((i / 26) * TAU) * r * 0.76, r * 0.11);
    for (const [a, d] of [[2.6, 0.58], [3.1, 0.56], [3.6, 0.58], [2.8, 0.4], [3.35, 0.39], [3.1, 0.25]] as const) put(x + Math.cos(a) * r * d, y + Math.sin(a) * r * d, r * 0.12);
    return;
  }
  if (n === 1) return put(x, y, r * 0.78);
  const q = r * (n <= 2 ? 0.43 : n <= 4 ? 0.38 : n <= 8 ? 0.32 : 0.19);
  const spots: [number, number][] = [];
  const ring = (k: number, d: number, a0: number) => {
    for (let i = 0; i < k; i++) spots.push([Math.cos(a0 + (i / k) * TAU) * d, Math.sin(a0 + (i / k) * TAU) * d]);
  };
  if (n <= 2) ring(2, 0.4, 0);
  else if (n <= 4) ring(4, 0.42, 0.6);
  else if (n <= 8) {
    ring(7, 0.52, 0.2);
    ring(1, 0, 0);
  } else {
    ring(16, 0.63, 0.1);
    ring(11, 0.4, 0.3);
    ring(5, 0.17, 0);
  }
  for (const [a, b] of spots) put(x + a * r, y + b * r, q);
}
/** Glaspipette: Spitze bei (x, y), Schaft in Richtung `angle` */
export function needle(v: PanelView, x: number, y: number, len: number, w: number, angle: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(len * 0.35, -w * 0.5);
  g.lineTo(len, -w * 0.5);
  g.lineTo(len, w * 0.5);
  g.lineTo(len * 0.35, w * 0.5);
  g.closePath();
  g.fillStyle = 'rgba(190,215,232,0.75)';
  g.fill();
  g.strokeStyle = '#5b7c93';
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
}
/** Haltepipette links der Zelle */
export function holder(v: PanelView, x: number, y: number, len: number, w: number): void {
  const g = v.g;
  roundRect(g, x - len, y - w / 2, len, w, w * 0.3);
  g.fillStyle = 'rgba(190,215,232,0.75)';
  g.fill();
  g.strokeStyle = '#5b7c93';
  g.lineWidth = 1.6;
  g.stroke();
  g.beginPath();
  g.moveTo(x - len, y);
  g.lineTo(x - 2, y);
  g.stroke();
}
export function sperm(v: PanelView, x: number, y: number, s: number, angle: number, color: string, wave = 0): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.beginPath();
  for (let i = 0; i <= 14; i++) g.lineTo(-s - i * s * 0.42, Math.sin(i * 0.8 + wave) * s * 0.3 * (i / 10));
  g.strokeStyle = '#6d7686';
  g.lineWidth = Math.max(1.2, s * 0.2);
  g.stroke();
  g.beginPath();
  g.ellipse(0, 0, s, s * 0.62, 0, 0, TAU);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = mixColor(color, '#000000', 0.35);
  g.stroke();
  g.restore();
}
export function bolt(v: PanelView, x: number, y: number, s: number): void {
  const g = v.g;
  g.beginPath();
  for (const [a, b] of [[0.1, -1], [-0.5, 0.15], [-0.05, 0.15], [-0.15, 1], [0.5, -0.2], [0.05, -0.2]] as const) g.lineTo(x + a * s, y + b * s);
  g.closePath();
  g.fillStyle = '#f5b800';
  g.fill();
  g.strokeStyle = '#8a6500';
  g.lineWidth = 1.4;
  g.stroke();
}
export function arrow(v: PanelView, x1: number, y1: number, x2: number, y2: number, color: string): void {
  const g = v.g;
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2 - Math.cos(a) * 7, y2 - Math.sin(a) * 7);
  g.stroke();
  g.beginPath();
  g.moveTo(x2, y2);
  g.lineTo(x2 - Math.cos(a - 0.5) * 11, y2 - Math.sin(a - 0.5) * 11);
  g.lineTo(x2 - Math.cos(a + 0.5) * 11, y2 - Math.sin(a + 0.5) * 11);
  g.closePath();
  g.fill();
}
/** Foto des Schafs, ohne Bild eine farbige Scheibe */
export function sheep(v: PanelView, breed: number, r: Rect): void {
  if (!photo(v, SHEEP[breed]!, r)) disc(v, r.x + r.w / 2, r.y + r.h * 0.6, Math.min(r.w, r.h) * 0.3, withAlpha(breedColor(v, breed), 0.5), breedColor(v, breed));
}
/** drei Chromosomenpaare eines Tiers */
export function chromosomes(v: PanelView, r: Rect, pair: number, who: number): void {
  const set = CHROMOSOMES[pair]![who]!;
  const len = Math.min(r.h * 0.9, r.w * 0.24);
  set.forEach((c, i) => {
    const group = Math.floor(i / 2);
    const l = len * (1 - group * 0.2);
    const x = r.x + r.w * ((group + 0.5) / 3) + (i % 2 ? 1 : -1) * Math.min(r.w * 0.055, len * 0.24);
    drawChromosome(v.g, v.th, x, r.y + r.h / 2, { length: l, width: Math.max(5, Math.min(13, len * 0.2)), chromatids: [[{ to: 1, color: chromColor(v, c) }]] });
  });
}
