/**
 * Gezeichnete Geräte der Simulation „Radioaktivität“: Kernbild aus Protonen
 * und Neutronen, Teilchen (α, Elektron, Positron, γ), Nuklidkarte mit
 * Farben je Zerfallsart, Sprungschema, Zählrohr mit Anzeige, Würfel,
 * Achsenkreuz mit Kurven. Fotos stehen nur dort, wo ein Bild deklariert
 * ist; sonst bleibt die gezeichnete Ersatzgrafik.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawSphere, labelColorOn, mixColor } from '../../../sim-core/chem';
import { label, legendItem, measure, modeColor, neutronColor, protonColor, T, type View } from './common';
import { CHART_N_MAX, CHART_Z_MAX, chartNuclide, MODE_SHIFT, symbolOf, type DecayMode, type ParticleKind } from './model';

export type ShieldKind = 'paper' | 'aluminium' | 'lead';

/** Füllfarbe der Abschirmung aus dem Theme (Papier hell, Aluminium mittel, Blei dunkel). */
export function shieldFill(v: View, kind: ShieldKind): string {
  const dark = v.th.dark;
  const t = kind === 'paper' ? (dark ? 0.85 : 0.02) : kind === 'aluminium' ? (dark ? 0.6 : 0.22) : dark ? 0.38 : 0.62;
  return mixColor(v.th.bg, v.th.text, t);
}

export interface TileItem {
  id: string;
  text: string;
  sel: boolean;
  /** Foto-Schlüssel */
  image?: string;
  /** gezeichnetes Symbol in das Rechteck */
  icon?: (box: Rect) => void;
  /** gesperrt (blass) */
  dim?: boolean;
}

/** Kachelreihe (bei vielen Kacheln und wenig Breite zweizeilig). */
export function drawTiles(v: View, r: Rect, items: TileItem[], accent?: string): void {
  const g = v.g;
  const n = items.length;
  const gap = 8;
  const rows = n > 4 && r.w / n < 72 ? 2 : 1;
  const perRow = Math.ceil(n / rows);
  const tw = (r.w - gap * (perRow - 1)) / perRow;
  const th = (r.h - gap * (rows - 1)) / rows;
  const acc = accent ?? v.th.series[0]!;
  items.forEach((it, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const t: Rect = { x: r.x + col * (tw + gap), y: r.y + row * (th + gap), w: tw, h: th };
    g.save();
    if (it.dim) g.globalAlpha = 0.5;
    roundRect(g, t.x, t.y, t.w, t.h, 10);
    g.fillStyle = it.sel ? withAlpha(acc, v.th.dark ? 0.26 : 0.12) : v.th.bg;
    g.fill();
    g.strokeStyle = it.sel ? acc : withAlpha(v.th.text, 0.16);
    g.lineWidth = it.sel ? 2.4 : 1;
    g.stroke();
    g.restore();
    // weiches Trennzeichen (\u00AD) erlaubt bei langen Einzelwörtern eine Trennung
    const plain = it.text.replace(/\u00AD/g, '');
    let size = 13;
    while (size > 12 && measure(v, plain, size, 700) > t.w - 8) size -= 0.5;
    const twoLines = measure(v, plain, size, 700) > t.w - 8 && (plain.includes(' ') || it.text.includes('\u00AD'));
    const textH = twoLines ? 28 : 18;
    const iconBox: Rect = { x: t.x + 6, y: t.y + 5, w: t.w - 12, h: t.h - textH - 8 };
    let drawn = false;
    if (iconBox.h > 16) {
      const img = it.image ? v.image(it.image) : null;
      if (img && img.width > 0) {
        const s = Math.min(iconBox.w / img.width, iconBox.h / img.height);
        const w = img.width * s;
        const h = img.height * s;
        g.drawImage(img, iconBox.x + (iconBox.w - w) / 2, iconBox.y + (iconBox.h - h) / 2, w, h);
        drawn = true;
      } else if (it.icon) {
        it.icon(iconBox);
        drawn = true;
      }
    }
    const weight = it.sel ? 700 : 500;
    if (twoLines) {
      let a: string;
      let b: string;
      if (plain.includes(' ')) {
        const words = plain.split(' ');
        const half = Math.ceil(words.length / 2);
        a = words.slice(0, half).join(' ');
        b = words.slice(half).join(' ');
      } else {
        const k = it.text.indexOf('\u00AD');
        a = it.text.slice(0, k) + '-';
        b = it.text.slice(k + 1).replace(/\u00AD/g, '');
      }
      let s2 = size;
      while (s2 > 12 && Math.max(measure(v, a, s2, 700), measure(v, b, s2, 700)) > t.w - 8) s2 -= 0.5;
      const y0 = drawn ? t.y + t.h - 23 : t.y + t.h / 2 - 7;
      label(v, a, t.x + t.w / 2, y0, { size: s2, align: 'center', weight });
      label(v, b, t.x + t.w / 2, y0 + 14, { size: s2, align: 'center', weight });
    } else label(v, plain, t.x + t.w / 2, drawn ? t.y + t.h - 11 : t.y + t.h / 2, { size, align: 'center', weight });
    v.hit(it.id, t, plain);
  });
}

/** Warnhinweis mit Dreieck; gibt die Höhe zurück */
export function safetyNote(v: View, x: number, y: number, w: number, text: string): number {
  const g = v.g;
  const size = 12;
  const h = 24;
  g.save();
  roundRect(g, x, y, w, h, 6);
  g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.2 : 0.12);
  g.fill();
  g.strokeStyle = withAlpha(v.th.series[3]!, 0.6);
  g.lineWidth = 1;
  g.stroke();
  const cx = x + 13;
  const cy = y + h / 2;
  g.beginPath();
  g.moveTo(cx, cy - 7);
  g.lineTo(cx + 7, cy + 5);
  g.lineTo(cx - 7, cy + 5);
  g.closePath();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
  label(v, '!', cx, cy + 0.5, { size: 9, align: 'center', weight: 800, color: v.th.series[3] });
  let s = size;
  while (s > 11.5 && measure(v, text, s, 600) > w - 30) s -= 0.5;
  label(v, text, x + 25, cy, { size: s, weight: 600 });
  return h;
}


/* ------------------------------------------------------------------ */
/* Kernbild und Teilchen                                               */
/* ------------------------------------------------------------------ */

/**
 * Kern aus Protonen (rot) und Neutronen (grau) in einer Spirale. Bei mehr
 * als `max` Teilchen wird eine anteilige Auswahl gezeichnet (vereinfacht).
 * Gibt zurück, ob vereinfacht wurde.
 */
export function drawNucleus(v: View, cx: number, cy: number, R: number, z: number, n: number, alpha = 1, max = 26): boolean {
  const a = z + n;
  if (a <= 0) return false;
  let sp = z;
  let m = a;
  const reduced = a > max;
  if (reduced) {
    sp = Math.max(1, Math.round((z * max) / a));
    m = max;
  }
  const c = m === 1 ? 0 : R / (Math.sqrt(m) + 0.6);
  const rr = m === 1 ? R * 0.8 : Math.min(R * 0.5, c * 0.62);
  const golden = 2.399963;
  const pts: { x: number; y: number; p: boolean }[] = [];
  let given = 0;
  for (let i = 0; i < m; i++) {
    const p = Math.floor(((i + 1) * sp) / m) > Math.floor((i * sp) / m);
    if (p) given++;
    const rad = c * Math.sqrt(i + 0.5);
    pts.push({ x: cx + Math.cos(i * golden) * rad, y: cy + Math.sin(i * golden) * rad, p });
  }
  void given;
  const g = v.g;
  if (reduced) {
    g.save();
    g.globalAlpha = alpha * 0.6;
    g.setLineDash([3, 4]);
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(cx, cy, R + 3, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
  for (let i = m - 1; i >= 0; i--) {
    const q = pts[i]!;
    drawSphere(g, q.x, q.y, rr, q.p ? protonColor(v) : neutronColor(v), { dark: v.th.dark, alpha });
  }
  return reduced;
}

/** Kleines Teilchen (α, Elektron, Positron, Neutron, Proton, γ, Neutrino) mit Mittelpunkt (x, y) */
export function drawParticleIcon(v: View, kind: ParticleKind, x: number, y: number, r: number, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  if (kind === 'alpha') {
    const q = r * 0.5;
    drawSphere(g, x - q, y - q * 0.55, q, protonColor(v), { dark: v.th.dark });
    drawSphere(g, x + q, y - q * 0.55, q, neutronColor(v), { dark: v.th.dark });
    drawSphere(g, x - q, y + q * 0.8, q, neutronColor(v), { dark: v.th.dark });
    drawSphere(g, x + q, y + q * 0.8, q, protonColor(v), { dark: v.th.dark });
  } else if (kind === 'electron' || kind === 'positron') {
    const col = kind === 'electron' ? v.th.series[0]! : v.th.series[1]!;
    drawSphere(g, x, y, r * 0.55, col, { dark: v.th.dark });
    label(v, kind === 'electron' ? '−' : '+', x, y, { size: Math.max(12, r * 0.9), weight: 800, color: labelColorOn(col, v.th), align: 'center' });
  } else if (kind === 'neutron') drawSphere(g, x, y, r * 0.6, neutronColor(v), { dark: v.th.dark });
  else if (kind === 'proton') drawSphere(g, x, y, r * 0.6, protonColor(v), { dark: v.th.dark });
  else if (kind === 'gamma') {
    g.strokeStyle = v.th.series[4]!;
    g.lineWidth = 2.4;
    g.lineCap = 'round';
    g.beginPath();
    const w = r * 2.2;
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const px = x - w / 2 + t * w;
      const py = y + Math.sin(t * Math.PI * 4) * r * 0.45;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.stroke();
  } else {
    g.setLineDash([2, 3]);
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(x, y, r * 0.35, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Nuklidkarte                                                         */
/* ------------------------------------------------------------------ */

export interface ChartState {
  sel: { z: number; n: number } | null;
  /** Zeile (Protonenzahl) hervorheben */
  row: boolean;
  /** Nachbarkern (Tochter) markieren */
  target?: { z: number; n: number } | null;
}

/** Legende der Zerfallsarten; gibt die Höhe zurück (bei `draw = false` nur messen). */
export function chartLegend(v: View, r: Rect, draw = true): number {
  const items: [DecayMode | 'none', string][] = [
    ['stable', T(v, 'stabil', 'stable')],
    ['betaMinus', 'β⁻'],
    ['betaPlus', T(v, 'β⁺ / Einfang', 'β⁺ / capture')],
    ['alpha', 'α'],
    ['none', T(v, 'kein Kern bekannt', 'no known nucleus')],
  ];
  let x = r.x;
  let y = r.y + 8;
  let rows = 1;
  for (const [m, text] of items) {
    const w = 15 + measure(v, text, 12) + 14;
    if (x + w > r.x + r.w + 2 && x > r.x) {
      x = r.x;
      y += 18;
      rows++;
    }
    if (draw) {
      if (m === 'none') {
        v.g.save();
        v.g.setLineDash([2, 2]);
        v.g.strokeStyle = withAlpha(v.th.text, 0.4);
        v.g.lineWidth = 1;
        roundRect(v.g, x, y - 6, 12, 12, 3);
        v.g.stroke();
        v.g.restore();
        label(v, text, x + 15, y, { size: 12, color: v.th.muted });
      } else legendItem(v, x, y, modeColor(v, m), text, 'box');
    }
    x += w;
  }
  return rows * 18 + 6;
}

/** Ausschnitt der Nuklidkarte (Z 1–8 senkrecht, N 0–10 waagerecht); Zellen sind Tippflächen `c:z:n`. */
export function drawChart(v: View, r: Rect, s: ChartState): number {
  const g = v.g;
  const lw = 36;
  const bh = 20;
  const legH = chartLegend(v, { x: r.x, y: 0, w: r.w, h: 0 }, false);
  const cols = CHART_N_MAX + 1;
  const rows = CHART_Z_MAX;
  const cell = Math.floor(Math.min((r.w - lw) / cols, (r.h - bh - legH) / rows));
  const gw = cell * cols;
  const gh = cell * rows;
  const x0 = r.x + lw + Math.floor((r.w - lw - gw) / 2);
  const y0 = r.y;
  const cx = (n: number) => x0 + n * cell;
  const cy = (z: number) => y0 + (CHART_Z_MAX - z) * cell;
  const accent = v.th.series[5]!;
  if (s.row && s.sel) {
    roundRect(g, x0 - lw + 2, cy(s.sel.z) - 1, gw + lw - 2, cell + 2, 6);
    g.fillStyle = withAlpha(accent, v.th.dark ? 0.3 : 0.2);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 1.5;
    g.stroke();
  }
  for (let z = 1; z <= CHART_Z_MAX; z++) {
    label(v, `${z} ${symbolOf(z)}`, x0 - 5, cy(z) + cell / 2, { size: 12, align: 'right', weight: s.sel?.z === z ? 800 : 500, color: s.sel?.z === z ? v.th.text : v.th.muted });
    for (let n = 0; n <= CHART_N_MAX; n++) {
      const c = chartNuclide(z, n);
      const rect: Rect = { x: cx(n) + 1, y: cy(z) + 1, w: cell - 2, h: cell - 2 };
      const isSel = s.sel?.z === z && s.sel?.n === n;
      const isTarget = s.target?.z === z && s.target?.n === n;
      if (c) {
        const fill = modeColor(v, c.mode);
        roundRect(g, rect.x, rect.y, rect.w, rect.h, 3);
        g.fillStyle = fill;
        g.fill();
        const tc = labelColorOn(fill, v.th);
        if (cell >= 40) {
          label(v, symbolOf(z), rect.x + rect.w / 2, rect.y + rect.h * 0.38, { size: 14, weight: 700, align: 'center', color: tc });
          label(v, String(z + n), rect.x + rect.w / 2, rect.y + rect.h * 0.72, { size: 12, align: 'center', color: tc });
        } else label(v, String(z + n), rect.x + rect.w / 2, rect.y + rect.h / 2, { size: 12, weight: 600, align: 'center', color: tc });
      } else {
        g.save();
        roundRect(g, rect.x, rect.y, rect.w, rect.h, 3);
        g.fillStyle = withAlpha(v.th.text, 0.04);
        g.fill();
        g.setLineDash([2, 3]);
        g.strokeStyle = withAlpha(v.th.text, 0.25);
        g.lineWidth = 1;
        g.stroke();
        g.restore();
      }
      if (isSel || isTarget) {
        roundRect(g, rect.x - 1, rect.y - 1, rect.w + 2, rect.h + 2, 4);
        g.strokeStyle = isSel ? v.th.text : v.th.series[2]!;
        g.lineWidth = 3;
        g.stroke();
      }
      const nm = c ? `${symbolOf(z)}-${z + n}` : T(v, `Z ${z}, N ${n}: kein Kern`, `Z ${z}, N ${n}: no nucleus`);
      v.hit(`c:${z}:${n}`, rect, nm);
    }
  }
  for (let n = 0; n <= CHART_N_MAX; n++) label(v, String(n), cx(n) + cell / 2, y0 + gh + 11, { size: 12, align: 'center', color: s.sel?.n === n ? v.th.text : v.th.muted, weight: s.sel?.n === n ? 800 : 500 });
  chartLegend(v, { x: x0 - lw + 2, y: y0 + gh + bh, w: gw + lw - 2, h: 0 }, true);
  return y0 + gh + bh + legH;
}

/**
 * Sprungschema: 5 × 5 Kästchen um den Ausgangskern. Echte Farben, wenn der
 * Ausschnitt in der Karte liegt (`real`), sonst nur Umrisse.
 */
export function drawJump(v: View, r: Rect, o: { z: number; n: number; mode: DecayMode; parent: string; daughter: string; real: boolean; done: boolean; hide?: boolean }): void {
  const g = v.g;
  const cell = Math.floor(Math.min(r.w - 18, r.h - 18) / 5);
  const x0 = r.x + 16 + Math.floor((r.w - 16 - cell * 5) / 2);
  const y0 = r.y + Math.floor((r.h - 16 - cell * 5) / 2);
  const sh = MODE_SHIFT[o.mode];
  for (let j = -2; j <= 2; j++) {
    for (let i = -2; i <= 2; i++) {
      const zz = o.z - j;
      const nn = o.n + i;
      const rect = { x: x0 + (i + 2) * cell + 1, y: y0 + (j + 2) * cell + 1, w: cell - 2, h: cell - 2 };
      const c = o.real ? chartNuclide(zz, nn) : undefined;
      roundRect(g, rect.x, rect.y, rect.w, rect.h, 3);
      if (c) {
        g.fillStyle = withAlpha(modeColor(v, c.mode), 0.85);
        g.fill();
      } else {
        g.fillStyle = withAlpha(v.th.text, 0.04);
        g.fill();
        g.strokeStyle = withAlpha(v.th.text, 0.2);
        g.lineWidth = 1;
        g.stroke();
      }
    }
  }
  const mid = (i: number, j: number) => ({ x: x0 + (i + 2.5) * cell, y: y0 + (j + 2.5) * cell });
  const p = mid(0, 0);
  const t = mid(sh.dn, -sh.dz);
  const startRect = { x: x0 + 2 * cell, y: y0 + 2 * cell, w: cell, h: cell };
  roundRect(g, startRect.x + 1, startRect.y + 1, cell - 2, cell - 2, 4);
  g.strokeStyle = v.th.text;
  g.lineWidth = 3;
  g.stroke();
  label(v, o.parent, p.x, p.y, { size: 12, weight: 800, align: 'center', color: o.real ? labelColorOn(modeColor(v, chartNuclide(o.z, o.n)?.mode ?? 'stable'), v.th) : v.th.text });
  // hide: Vermutung noch offen, Ziel und Pfeil würden die Antwort verraten
  if (!o.hide && (sh.dn !== 0 || sh.dz !== 0)) {
    const tr = { x: x0 + (sh.dn + 2) * cell, y: y0 + (2 - sh.dz) * cell, w: cell, h: cell };
    roundRect(g, tr.x + 1, tr.y + 1, cell - 2, cell - 2, 4);
    g.strokeStyle = v.th.series[2]!;
    g.lineWidth = 3;
    g.stroke();
    label(v, o.done ? o.daughter : '?', t.x, t.y, { size: 12, weight: 800, align: 'center', color: v.th.text, halo: true });
    // Pfeil vom Rand zu Rand
    const ang = Math.atan2(t.y - p.y, t.x - p.x);
    const len = Math.hypot(t.x - p.x, t.y - p.y);
    const a0 = { x: p.x + Math.cos(ang) * cell * 0.42, y: p.y + Math.sin(ang) * cell * 0.42 };
    const a1 = { x: p.x + Math.cos(ang) * (len - cell * 0.42), y: p.y + Math.sin(ang) * (len - cell * 0.42) };
    g.save();
    g.strokeStyle = v.th.series[2]!;
    g.fillStyle = v.th.series[2]!;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(a0.x, a0.y);
    g.lineTo(a1.x, a1.y);
    g.stroke();
    g.beginPath();
    g.moveTo(a1.x, a1.y);
    g.lineTo(a1.x - Math.cos(ang - 0.45) * 9, a1.y - Math.sin(ang - 0.45) * 9);
    g.lineTo(a1.x - Math.cos(ang + 0.45) * 9, a1.y - Math.sin(ang + 0.45) * 9);
    g.closePath();
    g.fill();
    g.restore();
  }
  label(v, 'N →', x0 + cell * 5, y0 + cell * 5 + 11, { size: 12, align: 'right', color: v.th.muted });
  label(v, 'Z ↑', x0 - 4, y0 + 6, { size: 12, align: 'right', color: v.th.muted });
}

/* ------------------------------------------------------------------ */
/* Zählrohr und Abschirmung                                            */
/* ------------------------------------------------------------------ */

/** Zählrohr: Foto oder gezeichnetes Gerät links, Anzeige mit Ziffern rechts. */
export function drawCounter(v: View, r: Rect, rate: number, on: boolean): void {
  const g = v.g;
  const img = v.image('zaehlrohr');
  const iw = Math.min(r.h * 1.4, r.w * 0.45);
  const box: Rect = { x: r.x, y: r.y, w: iw, h: r.h };
  if (img && img.width > 0) {
    const s = Math.min(box.w / img.width, box.h / img.height);
    g.drawImage(img, box.x + (box.w - img.width * s) / 2, box.y + (box.h - img.height * s) / 2, img.width * s, img.height * s);
  } else {
    // Geiger-Müller-Zählrohr: Glasrohr mit Zähldraht und Endkappen, Kabel zum Zählgerät
    g.save();
    const ink = withAlpha(v.th.text, 0.6);
    const tubeH = Math.min(box.h * 0.3, box.w * 0.2);
    const tubeX = box.x + 2;
    const tubeW = box.w * 0.7;
    const tubeY = box.y + box.h * 0.2;
    roundRect(g, tubeX, tubeY, tubeW, tubeH, tubeH * 0.4);
    g.fillStyle = mixColor(v.th.series[0]!, v.th.bg, v.th.dark ? 0.7 : 0.82);
    g.fill();
    g.strokeStyle = ink;
    g.lineWidth = 1.4;
    g.stroke();
    // Zähldraht in der Mitte
    g.beginPath();
    g.moveTo(tubeX + tubeW * 0.1, tubeY + tubeH / 2);
    g.lineTo(tubeX + tubeW * 0.95, tubeY + tubeH / 2);
    g.lineWidth = 1.6;
    g.stroke();
    // Endkappe mit Anschluss
    roundRect(g, tubeX + tubeW * 0.9, tubeY - 2, tubeW * 0.1 + 6, tubeH + 4, 3);
    g.fillStyle = mixColor(v.th.muted, v.th.bg, 0.3);
    g.fill();
    g.lineWidth = 1.2;
    g.stroke();
    // Kabel zum Zählgerät
    const cx0 = tubeX + tubeW + 6;
    const cy0 = tubeY + tubeH / 2;
    const boxX = box.x + box.w * 0.25;
    const boxY = box.y + box.h * 0.62;
    const boxW = box.w * 0.7;
    const boxH = box.h * 0.34;
    g.beginPath();
    g.moveTo(cx0, cy0);
    g.bezierCurveTo(cx0 + 8, cy0 + box.h * 0.2, boxX + boxW * 0.8, boxY - box.h * 0.12, boxX + boxW * 0.8, boxY);
    g.lineWidth = 2;
    g.stroke();
    // Zählgerät mit kleinem Anzeigefeld und Knopf
    roundRect(g, boxX, boxY, boxW, boxH, 5);
    g.fillStyle = mixColor(v.th.muted, v.th.bg, v.th.dark ? 0.4 : 0.6);
    g.fill();
    g.lineWidth = 1.4;
    g.stroke();
    roundRect(g, boxX + boxW * 0.08, boxY + boxH * 0.2, boxW * 0.52, boxH * 0.6, 2);
    g.fillStyle = mixColor(v.th.bg, v.th.series[2]!, 0.25);
    g.fill();
    g.lineWidth = 1;
    g.stroke();
    g.beginPath();
    g.arc(boxX + boxW * 0.82, boxY + boxH / 2, boxH * 0.2, 0, Math.PI * 2);
    g.fillStyle = v.th.series[3]!;
    g.fill();
    g.stroke();
    g.restore();
  }
  const dx = r.x + iw + 8;
  const d: Rect = { x: dx, y: r.y + 2, w: r.x + r.w - dx, h: r.h - 4 };
  roundRect(g, d.x, d.y, d.w, d.h, 8);
  // Gerätefarben (LCD des Zählrohrs) bewusst fest: Material, nicht Theme
  g.fillStyle = v.th.dark ? '#0b1410' : '#dfe8d8';
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.6;
  g.stroke();
  const lcd = v.th.dark ? '#7ee7a0' : '#1f3a26';
  const big = Math.max(18, Math.min(34, d.h * 0.46, d.w / 5.2));
  label(v, on ? v.fmt.num(rate, 0) : '—', d.x + d.w / 2, d.y + d.h * 0.4, { size: big, weight: 700, align: 'center', color: lcd });
  label(v, T(v, 'Impulse pro Minute', 'counts per minute'), d.x + d.w / 2, d.y + d.h * 0.8, { size: 12, align: 'center', color: lcd });
}

/** Strahlen vom Präparat durch die Abschirmung zum Zählrohr; `pass` je Strahlenart 0…1 */
export function drawBeams(v: View, r: Rect, rays: { type: 'alpha' | 'beta' | 'gamma'; pass: number }[], shield: 'none' | 'paper' | 'aluminium' | 'lead', time: number, still: boolean): void {
  const g = v.g;
  const midY = r.y + r.h / 2;
  const sx = r.x + 22;
  const wx = r.x + r.w * 0.5;
  const cx = r.x + r.w - 20;
  // Präparat
  roundRect(g, sx - 16, midY - 13, 24, 26, 4);
  g.fillStyle = mixColor(v.th.muted, v.th.bg, v.th.dark ? 0.2 : 0.35);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.2;
  g.stroke();
  g.beginPath();
  g.arc(sx - 4, midY, 4, 0, Math.PI * 2);
  g.fillStyle = v.th.series[3]!;
  g.fill();
  // Abschirmung
  if (shield !== 'none') {
    const wide = shield === 'paper' ? 4 : shield === 'aluminium' ? 9 : 18;
    const col = shieldFill(v, shield);
    roundRect(g, wx - wide / 2, r.y + 3, wide, r.h - 6, 2);
    g.fillStyle = col;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.6);
    g.lineWidth = 1.2;
    g.stroke();
  }
  // Zählrohr-Ende
  roundRect(g, cx - 4, midY - 16, 14, 32, 4);
  g.fillStyle = mixColor(v.th.series[3]!, v.th.bg, 0.5);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.stroke();
  const n = rays.length;
  rays.forEach((ray, i) => {
    const y = midY + (i - (n - 1) / 2) * 14;
    const col = ray.type === 'alpha' ? modeColor(v, 'alpha') : ray.type === 'beta' ? v.th.series[0]! : v.th.series[4]!;
    const stop = ray.pass < 0.05;
    const x1 = stop ? (shield === 'none' ? cx - 6 : wx - 4) : cx - 8;
    const drawWave = ray.type === 'gamma';
    g.save();
    g.strokeStyle = col;
    g.fillStyle = col;
    g.lineWidth = ray.type === 'alpha' ? 4.5 : 2.2;
    g.globalAlpha = stop ? 0.9 : 0.35 + 0.65 * ray.pass;
    g.lineCap = 'round';
    g.beginPath();
    const off = still ? 0 : (time * 24) % 12;
    for (let x = sx + 10; x <= x1; x += 2) {
      const yy = drawWave ? y + Math.sin((x - off) * 0.5) * 3 : y;
      if (x === sx + 10) g.moveTo(x, yy);
      else g.lineTo(x, yy);
    }
    if (ray.type === 'beta') g.setLineDash([7, 4]);
    if (ray.type === 'beta') g.lineDashOffset = -off;
    g.stroke();
    g.restore();
    if (stop && shield !== 'none') label(v, '×', x1 + 7, y, { size: 16, weight: 800, color: col });
    label(v, ray.type === 'alpha' ? 'α' : ray.type === 'beta' ? 'β' : 'γ', sx + 20, y - 8, { size: 12, weight: 700, color: col });
  });
}

/* ------------------------------------------------------------------ */
/* Würfel                                                              */
/* ------------------------------------------------------------------ */

const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};

export type DieState = 'alive' | 'out' | 'six';

/** Würfel im Quadrat (x, y, s); Foto, wenn vorhanden, sonst gezeichnet. */
export function drawDie(v: View, x: number, y: number, s: number, face: number, state: DieState, marked: boolean): void {
  const g = v.g;
  const img = v.image('wuerfel');
  const pad = Math.max(1, s * 0.06);
  g.save();
  if (state === 'out') {
    g.globalAlpha = 0.28;
  }
  if (img && img.width > 0 && s >= 12) {
    // Seitenverhältnis des Fotos erhalten (nicht ins Quadrat strecken)
    const box = s - 2 * pad;
    const k = Math.min(box / img.width, box / img.height);
    const dw = img.width * k;
    const dh = img.height * k;
    g.drawImage(img, x + pad + (box - dw) / 2, y + pad + (box - dh) / 2, dw, dh);
  } else {
    roundRect(g, x + pad, y + pad, s - 2 * pad, s - 2 * pad, s * 0.18);
    // Würfel bleibt weiß (Gegenstand, nicht Theme); Augen dunkel
    g.fillStyle = v.th.dark ? '#e8edf4' : '#ffffff';
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 1;
    g.stroke();
  }
  if (state !== 'out' && face > 0 && s >= 15) {
    const d = (s - 2 * pad) * 0.24;
    const pr = Math.max(1.1, s * 0.07);
    g.fillStyle = state === 'six' ? v.th.series[1]! : '#1b2330';
    for (const [px, py] of PIPS[face]!) {
      g.beginPath();
      g.arc(x + s / 2 + px * d, y + s / 2 + py * d, pr, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  if (state === 'out' && s >= 10) {
    g.save();
    g.strokeStyle = withAlpha(v.th.muted, 0.9);
    g.lineWidth = Math.max(1.2, s * 0.08);
    g.lineCap = 'round';
    const q = s * 0.28;
    g.beginPath();
    g.moveTo(x + q, y + q);
    g.lineTo(x + s - q, y + s - q);
    g.moveTo(x + s - q, y + q);
    g.lineTo(x + q, y + s - q);
    g.stroke();
    g.restore();
  }
  if (marked) {
    roundRect(g, x + 0.5, y + 0.5, s - 1, s - 1, s * 0.2);
    g.strokeStyle = v.th.series[2]!;
    g.lineWidth = 2.6;
    g.stroke();
  }
}

/* ------------------------------------------------------------------ */
/* Achsenkreuz und Kurven                                              */
/* ------------------------------------------------------------------ */

export interface AxisSpec {
  min: number;
  max: number;
  ticks: { v: number; text: string }[];
  title: string;
}

export interface Frame {
  plot: Rect;
  px: (x: number) => number;
  py: (y: number) => number;
}

/** Achsen, Gitter und Beschriftung; gibt die Umrechnung zurück. */
export function chartFrame(v: View, r: Rect, xa: AxisSpec, ya: AxisSpec): Frame {
  const g = v.g;
  const left = 42;
  const bottom = 40;
  const plot: Rect = { x: r.x + left, y: r.y + 10, w: r.w - left - 12, h: r.h - bottom - 10 };
  const px = (x: number) => plot.x + ((x - xa.min) / (xa.max - xa.min)) * plot.w;
  const py = (y: number) => plot.y + plot.h - ((y - ya.min) / (ya.max - ya.min)) * plot.h;
  g.save();
  g.lineWidth = 1;
  for (const t of ya.ticks) {
    g.strokeStyle = v.th.grid;
    g.beginPath();
    g.moveTo(plot.x, py(t.v));
    g.lineTo(plot.x + plot.w, py(t.v));
    g.stroke();
    label(v, t.text, plot.x - 5, py(t.v), { size: 12, align: 'right', color: v.th.muted });
  }
  for (const t of xa.ticks) {
    g.strokeStyle = v.th.grid;
    g.beginPath();
    g.moveTo(px(t.v), plot.y);
    g.lineTo(px(t.v), plot.y + plot.h);
    g.stroke();
    label(v, t.text, px(t.v), plot.y + plot.h + 11, { size: 12, align: 'center', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(plot.x, plot.y);
  g.lineTo(plot.x, plot.y + plot.h);
  g.lineTo(plot.x + plot.w, plot.y + plot.h);
  g.stroke();
  g.restore();
  label(v, xa.title, plot.x + plot.w, plot.y + plot.h + 29, { size: 12, align: 'right', color: v.th.muted });
  label(v, ya.title, r.x + 2, r.y + 1, { size: 12, align: 'left', color: v.th.muted });
  return { plot, px, py };
}

/** Linie durch Punkte (im Zeichenbereich geklemmt) */
export function polyline(v: View, pts: [number, number][], color: string, width = 2.4, dash?: number[]): void {
  if (pts.length < 2) return;
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  if (dash) g.setLineDash(dash);
  g.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
  g.stroke();
  g.restore();
}

/** Punkt mit Rand */
export function dot(v: View, x: number, y: number, rad: number, color: string): void {
  const g = v.g;
  g.beginPath();
  g.arc(x, y, rad, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 1.5;
  g.stroke();
}

/** Gestrichelte Hilfslinie mit Beschriftung */
export function guide(v: View, x0: number, y0: number, x1: number, y1: number, color: string): void {
  const g = v.g;
  g.save();
  g.setLineDash([4, 4]);
  g.strokeStyle = color;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  g.restore();
}
