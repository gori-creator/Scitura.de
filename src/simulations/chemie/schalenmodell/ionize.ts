/**
 * Ansicht „Ionisierung“: Elektronen eines Atoms nacheinander entfernen. Links das
 * Atom, das jeweils sein äußerstes Elektron verliert; rechts die aufeinander-
 * folgenden Ionisierungsenergien als Balken (logarithmische Achse), gefärbt nach
 * der Schale, aus der das Elektron kommt. Der große Sprung ist markiert.
 */

import { formatNumber, roundRect, subText, withAlpha } from '../../../sim-core';
import { elementByZ, successiveIonization } from '../../../sim-core/chem';
import { drawShellAtom } from './atom';
import { chargeSup, ionizationRatios, jumpIndex, LOG_MAX, LOG_MIN, logFraction, numText, removable, SHELL_NAMES, shellOfNext, shellsAfterRemoval, shellText, SUBSTANCE_COLORS, toEv } from './model';
import { card, drawLines, fitBottom, fitFont, pillWidth, roleColors, solidPill, type Box, type CardLine, type Lang, type Theme } from './util';

export interface IonizeSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  z: number;
  /** schon entfernte Elektronen */
  removed: number;
  /** Elektron, das gerade geht (0 … 1), sonst null */
  leaving: number | null;
  time: number;
  hide: boolean;
  adv: boolean;
  lamp: CanvasImageSource | null;
}

/** Farbe je Schale (K, L, M, N) aus dem Theme. */
export function shellColor(t: Theme, i: number): string {
  return [t.series[3]!, t.series[0]!, t.series[2]!, t.series[4]!][i] ?? t.muted;
}

export function drawIonizeScene(g: CanvasRenderingContext2D, o: IonizeSceneOptions): void {
  const b = o.box;
  if (o.narrow) {
    const ah = b.h * 0.33;
    const ch = b.h * 0.4;
    drawAtomPanel(g, { x: b.x, y: b.y, w: b.w, h: ah }, o);
    drawChart(g, { x: b.x, y: b.y + ah + 8, w: b.w, h: ch }, o);
    drawInfo(g, { x: b.x, y: b.y + ah + ch + 16, w: b.w, h: b.h - ah - ch - 16 }, o);
  } else {
    const aw = b.w * 0.36;
    const ih = b.h * 0.3;
    drawAtomPanel(g, { x: b.x, y: b.y, w: aw, h: b.h - ih - 10 }, o);
    drawInfo(g, { x: b.x, y: b.y + b.h - ih, w: aw, h: ih }, o);
    drawChart(g, { x: b.x + aw + 12, y: b.y, w: b.w - aw - 12, h: b.h }, o);
  }
}

function drawAtomPanel(g: CanvasRenderingContext2D, b: Box, o: IonizeSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const el = elementByZ(o.z)!;
  card(g, t, b);
  const q = o.removed;
  const title = `${el.symbol}${chargeSup(q)}`;
  subText(g, title, b.x + 14, b.y + 24, { size: 17, family: t.font, weight: 800, color: t.text, align: 'left' });
  const shells = shellsAfterRemoval(o.z, o.removed);
  subText(g, shellText(shells), b.x + b.w - 14, b.y + 24, { size: 13, family: t.font, weight: 700, color: t.muted, align: 'right' });
  const area: Box = { x: b.x + 10, y: b.y + 36, w: b.w - 20, h: b.h - 46 };
  const R = Math.max(28, Math.min(area.w, area.h) / 2 - 10);
  const leaving = o.leaving !== null && o.removed < removable(o.z) ? { shell: shellOfNext(o.z, o.removed), f: o.leaving } : null;
  drawShellAtom(g, {
    cx: area.x + area.w / 2,
    cy: area.y + area.h / 2,
    R,
    theme: t,
    z: o.z,
    symbol: el.symbol,
    shells,
    minShells: Math.max(1, shellOfNext(o.z, 0) + 1),
    highlightOuter: true,
    leaving,
    time: o.time,
  });
  if (o.removed > 0)
    subText(g, de ? `${o.removed} Elektron${o.removed === 1 ? '' : 'en'} entfernt` : `${o.removed} electron${o.removed === 1 ? '' : 's'} removed`, b.x + b.w / 2, b.y + b.h - 10, {
      size: 11.5,
      family: t.font,
      weight: 600,
      color: t.muted,
    });
}

function drawChart(g: CanvasRenderingContext2D, b: Box, o: IonizeSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const ie = successiveIonization(o.z);
  const jump = jumpIndex(o.z);
  card(g, t, b);
  const longTitle = de ? 'Ionisierungsenergien nacheinander (kJ/mol, logarithmisch)' : 'Successive ionisation energies (kJ/mol, logarithmic)';
  // kurzer Titel schmal oder wenn der lange nicht in die Karte passt
  const title = o.narrow || fitFont(g, longTitle, b.w - 28, 13.5, t.font) < 13.5
    ? de
      ? 'Ionisierungsenergien (kJ/mol, log.)'
      : 'Ionisation energies (kJ/mol, log.)'
    : de
      ? 'Ionisierungsenergien nacheinander (kJ/mol, logarithmisch)'
      : 'Successive ionisation energies (kJ/mol, logarithmic)';
  subText(g, title, b.x + 14, b.y + 22, {
    size: o.narrow ? 11.5 : 13.5,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
  });
  const plot: Box = { x: b.x + 62, y: b.y + 44, w: b.w - 76, h: b.h - 44 - (o.narrow ? 46 : 58) };
  // Achse mit Zehnerpotenzen
  for (let p = LOG_MIN; p <= LOG_MAX; p++) {
    const y = plot.y + plot.h - ((p - LOG_MIN) / (LOG_MAX - LOG_MIN)) * plot.h;
    g.save();
    g.strokeStyle = withAlpha(t.grid, 0.9);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(plot.x, y);
    g.lineTo(plot.x + plot.w, y);
    g.stroke();
    g.restore();
    subText(g, formatNumber(10 ** p, o.lang, { decimals: 0 }), plot.x - 6, y + 4, { size: 10.5, family: t.font, weight: 600, color: t.muted, align: 'right' });
  }
  const n = ie.length;
  const slot = plot.w / Math.max(4, n);
  const bw = Math.min(46, slot * 0.68);
  for (let i = 0; i < n; i++) {
    const x = plot.x + slot * i + (slot - bw) / 2;
    const done = i < o.removed;
    const next = i === o.removed;
    const visible = done || !o.hide || (next && o.leaving !== null);
    const f = logFraction(ie[i]!);
    const grow = next && o.leaving !== null ? o.leaving : 1;
    const h = f * plot.h * (done ? 1 : grow);
    const col = shellColor(t, shellOfNext(o.z, i));
    g.save();
    if (visible) {
      g.fillStyle = withAlpha(col, done ? 0.85 : next ? 0.45 : 0.18);
      roundRect(g, x, plot.y + plot.h - h, bw, h, 3);
      g.fill();
      if (next) {
        g.strokeStyle = col;
        g.lineWidth = 2;
        g.setLineDash([4, 3]);
        roundRect(g, x, plot.y + plot.h - f * plot.h, bw, f * plot.h, 3);
        g.stroke();
      }
    } else {
      g.strokeStyle = withAlpha(t.muted, 0.4);
      g.setLineDash([3, 4]);
      roundRect(g, x, plot.y + plot.h - 24, bw, 24, 3);
      g.stroke();
    }
    g.restore();
    subText(g, `${i + 1}.`, x + bw / 2, plot.y + plot.h + 14, { size: 11, family: t.font, weight: 700, color: next ? t.text : t.muted });
    if (visible && (done || !o.hide)) {
      const val = numText(ie[i]!, o.lang);
      const size = bw < 30 ? 9 : 10.5;
      g.save();
      g.translate(x + bw / 2, plot.y + plot.h - h - 6);
      if (bw < 34) g.rotate(-Math.PI / 2);
      subText(g, val, 0, bw < 34 ? 3.5 : 0, { size, family: t.font, weight: 700, color: t.text, align: bw < 34 ? 'left' : 'center' });
      g.restore();
    }
  }
  // Sprung markieren
  if (jump !== null && jump < n && (!o.hide || o.removed > jump)) {
    const x = plot.x + slot * jump;
    g.save();
    g.strokeStyle = rc.warn;
    g.lineWidth = 2;
    g.setLineDash([6, 4]);
    g.beginPath();
    g.moveTo(x, plot.y - 4);
    g.lineTo(x, plot.y + plot.h);
    g.stroke();
    g.restore();
    const ratio = ie[jump]! / ie[jump - 1]!;
    const label = de ? `Sprung ×${formatNumber(ratio, 'de', { decimals: 1 })}` : `jump ×${formatNumber(ratio, 'en', { decimals: 1 })}`;
    const lw = pillWidth(g, t, label, 11.5);
    const lx = x > plot.x + plot.w * 0.7 ? x - lw / 2 - 4 : x + lw / 2 + 4;
    solidPill(g, t, label, lx, plot.y + plot.h - 14, rc.warn, 11.5);
  }
  // Legende: Schalen
  const used = Array.from(new Set(ie.map((_, i) => shellOfNext(o.z, i)))).sort((a, b2) => b2 - a);
  let lx = plot.x;
  const ly = b.y + b.h - (o.narrow ? 14 : 18);
  subText(g, de ? 'Elektron aus Schale:' : 'Electron from shell:', lx, ly, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'left' });
  lx += o.narrow ? 118 : 130;
  for (const s of used) {
    g.fillStyle = withAlpha(shellColor(t, s), 0.85);
    g.fillRect(lx, ly - 9, 12, 12);
    subText(g, SHELL_NAMES[s]!, lx + 16, ly + 1, { size: 11.5, family: t.font, weight: 700, color: t.text, align: 'left' });
    lx += 40;
  }
  if (ie.length < o.z && !o.narrow)
    subText(g, de ? `weitere ${o.z - ie.length} Werte nicht gezeigt` : `${o.z - ie.length} more values not shown`, b.x + b.w - 14, ly, {
      size: 10.5,
      family: t.font,
      weight: 600,
      color: t.muted,
      align: 'right',
    });
}

function drawInfo(g: CanvasRenderingContext2D, b: Box, o: IonizeSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const ie = successiveIonization(o.z);
  const jump = jumpIndex(o.z);
  const el = elementByZ(o.z)!;
  card(g, t, b, rc.accent);
  const lines: CardLine[] = [];
  if (o.removed < ie.length) {
    const next = ie[o.removed]!;
    const from = shellOfNext(o.z, o.removed);
    lines.push({
      text: o.hide
        ? de
          ? `Nächstes: ${o.removed + 1}. Elektron von Schale ${SHELL_NAMES[from]}.`
          : `Next: electron ${o.removed + 1} from shell ${SHELL_NAMES[from]}.`
        : de
          ? `Nächstes: ${o.removed + 1}. Elektron von Schale ${SHELL_NAMES[from]}: ${numText(next, 'de')} kJ/mol`
          : `Next: electron ${o.removed + 1} from shell ${SHELL_NAMES[from]}: ${numText(next, 'en')} kJ/mol`,
      bold: true,
    });
    if (o.adv && !o.hide) lines.push({ text: de ? `= ${formatNumber(toEv(next), 'de', { decimals: 1 })} eV je Atom` : `= ${formatNumber(toEv(next), 'en', { decimals: 1 })} eV per atom`, head: true });
  } else lines.push({ text: de ? 'Alle Werte der Tabelle gezeigt.' : 'All values of the table shown.', bold: true });
  if (jump !== null && o.removed >= jump && !o.hide)
    lines.push({
      text: de
        ? `Nach ${jump} Elektron${jump === 1 ? '' : 'en'} kommt der Sprung: ${el.name.de} hat ${jump} Außenelektron${jump === 1 ? '' : 'en'}. Das nächste sitzt auf einer inneren Schale, näher am Kern.`
        : `After ${jump} electron${jump === 1 ? '' : 's'} comes the jump: ${el.name.en} has ${jump} outer electron${jump === 1 ? '' : 's'}. The next one sits on an inner shell, closer to the nucleus.`,
      color: rc.warn,
    });
  else
    lines.push({
      text: de
        ? 'Jedes weitere Elektron kostet mehr: Das Ion wird positiver und hält die übrigen Elektronen fester.'
        : 'Each further electron costs more: the ion becomes more positive and holds the remaining electrons more tightly.',
    });
  if (o.adv && o.removed >= 2) {
    const r = ionizationRatios(o.z)[o.removed - 2];
    if (r !== undefined && !o.hide)
      lines.push({ text: de ? `Verhältnis zum vorigen Wert: ×${formatNumber(r, 'de', { decimals: 2 })}` : `Ratio to the previous value: ×${formatNumber(r, 'en', { decimals: 2 })}`, head: true });
  }
  // Foto nur, wenn daneben genug Breite für den Text bleibt
  const pw0 = Math.min(b.w * 0.36, (b.h - 20) * 0.75);
  const photo = o.z === 11 && !o.narrow && b.w - 40 - pw0 >= 150;
  const pw = photo ? pw0 : 0;
  drawLines(g, t, { x: b.x + 18, y: b.y + 10, w: b.w - 30 - (pw ? pw + 10 : 0), h: b.h - 18 }, lines, o.narrow ? 12.5 : 12.5);
  if (photo) {
    const ib: Box = { x: b.x + b.w - pw - 10, y: b.y + 10, w: pw, h: b.h - 20 };
    if (o.lamp) {
      const fb = fitBottom(o.lamp as { width: number; height: number }, ib);
      g.drawImage(o.lamp, fb.x, fb.y, fb.w, fb.h);
    } else drawLampFallback(g, t, ib);
    solidPill(g, t, de ? 'Natriumdampflampe' : 'sodium vapour lamp', ib.x + ib.w / 2, ib.y + ib.h - 10, rc.accent, 9.5);
  }
}

/** Gezeichneter Ersatz: Natriumdampflampe (gelber Glaskolben). */
function drawLampFallback(g: CanvasRenderingContext2D, t: Theme, b: Box): void {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h * 0.45;
  g.save();
  const grad = g.createRadialGradient(cx, cy, 2, cx, cy, b.w * 0.45);
  grad.addColorStop(0, withAlpha(SUBSTANCE_COLORS.sodium, 0.95));
  grad.addColorStop(1, withAlpha(SUBSTANCE_COLORS.sodium, 0));
  g.fillStyle = grad;
  g.fillRect(b.x, b.y, b.w, b.h);
  g.fillStyle = withAlpha(SUBSTANCE_COLORS.sodium, 0.9);
  roundRect(g, cx - b.w * 0.12, cy - b.h * 0.25, b.w * 0.24, b.h * 0.5, b.w * 0.1);
  g.fill();
  g.fillStyle = withAlpha(t.muted, 0.85);
  g.fillRect(cx - b.w * 0.08, cy + b.h * 0.25, b.w * 0.16, b.h * 0.16);
  g.restore();
}
