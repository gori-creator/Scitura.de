/**
 * Ansicht „Formel“: Kationen und Anionen zusammenstellen, bis die Ladungen sich
 * ausgleichen. Oben die Ionen als Kugeln mit Ladung, in der Mitte eine
 * Ladungsleiste (Plus gegen Minus), unten Formel, Name und Rückmeldung.
 */

import { roundRect, subText, withAlpha } from '../../../sim-core';
import { drawSphere, labelColorOn } from '../../../sim-core/chem';
import { drawButton } from './atom';
import { checkFormula, COUNT_MAX, crossUnreduced, ionText, signed, subscript, type IonOption } from './model';
import { saltFormula } from '../../../sim-core/chem';
import { card, drawLines, ionColors, linesCard, roleColors, solidPill, wrapLines, type Box, type CardLine, type Lang, type Theme } from './util';

export interface FormulaSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  cation: IonOption;
  anion: IonOption;
  nc: number;
  na: number;
  /** Ion, das gerade dazukommt: 'c' oder 'a' mit Fortschritt */
  arriving: { side: 'c' | 'a'; f: number } | null;
  time: number;
  hide: boolean;
  adv: boolean;
}

export interface FormulaHits {
  buttons: { id: string; label: string; box: Box }[];
}

/** Kugelradius im Bild aus dem Ionenradius (pm); zusammengesetzte Ionen etwas größer. */
export function ionDrawRadius(ion: IonOption, unit: number): number {
  const pm: Record<string, number> = { Li: 76, Na: 102, K: 138, Mg: 72, Ca: 100, Al: 53.5, F: 133, Cl: 181, Br: 196, O: 140, S: 184, N: 146 };
  const r = pm[ion.formula] ?? 200;
  return unit * (0.45 + r / 260);
}

/** Positionen von n Kugeln in einem Feld (Reihen zu höchstens 3). */
export function particleGrid(b: Box, n: number, r: number, spaceY = r * 2.5): { x: number; y: number }[] {
  const perRow = Math.min(3, Math.max(1, n));
  const rows = Math.ceil(n / perRow);
  const out: { x: number; y: number }[] = [];
  const gapX = Math.min(r * 2.5, b.w / perRow);
  const gapY = Math.min(spaceY, b.h / Math.max(1, rows));
  const y0 = b.y + b.h / 2 - ((rows - 1) * gapY) / 2;
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, n - row * perRow);
    const col = i % perRow;
    const x0 = b.x + b.w / 2 - ((inRow - 1) * gapX) / 2;
    out.push({ x: x0 + col * gapX, y: y0 + row * gapY });
  }
  return out;
}

export function drawFormulaScene(g: CanvasRenderingContext2D, o: FormulaSceneOptions): FormulaHits {
  const b = o.box;
  const hits: FormulaHits = { buttons: [] };
  if (o.narrow) {
    const ph = b.h * 0.42;
    // zwei Leistenzeilen plus bis zu zwei Textzeilen müssen hineinpassen
    const bh = Math.max(b.h * 0.18, 126);
    drawParticles(g, { x: b.x, y: b.y, w: b.w, h: ph }, o, hits);
    drawBalance(g, { x: b.x, y: b.y + ph + 10, w: b.w, h: bh }, o);
    drawResult(g, { x: b.x, y: b.y + ph + bh + 20, w: b.w, h: b.h - ph - bh - 20 }, o);
  } else {
    const ph = b.h * 0.64;
    const rw = b.w * 0.34;
    drawParticles(g, { x: b.x, y: b.y, w: b.w - rw - 12, h: ph }, o, hits);
    drawBalance(g, { x: b.x, y: b.y + ph + 10, w: b.w - rw - 12, h: b.h - ph - 10 }, o);
    drawResult(g, { x: b.x + b.w - rw, y: b.y, w: rw, h: b.h }, o);
  }
  return hits;
}

function drawParticles(g: CanvasRenderingContext2D, b: Box, o: FormulaSceneOptions, hits: FormulaHits): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const ic = ionColors(t);
  const rc = roleColors(t);
  card(g, t, b);
  const half = (b.w - 30) / 2;
  const sides: { side: 'c' | 'a'; ion: IonOption; n: number; x: number; col: string; title: string }[] = [
    { side: 'c', ion: o.cation, n: o.nc, x: b.x + 10, col: ic.cation, title: de ? 'Kationen' : 'Cations' },
    { side: 'a', ion: o.anion, n: o.na, x: b.x + 20 + half, col: ic.anion, title: de ? 'Anionen' : 'Anions' },
  ];
  // Trennlinie
  g.save();
  g.strokeStyle = withAlpha(t.muted, 0.25);
  g.beginPath();
  g.moveTo(b.x + b.w / 2, b.y + 14);
  g.lineTo(b.x + b.w / 2, b.y + b.h - 14);
  g.stroke();
  g.restore();
  const btn = o.narrow ? 34 : 38;
  const fieldW = half - 12;
  const fieldH = b.h - 60 - btn - 8;
  // Ionen so groß wie möglich; beide Seiten im selben Maßstab
  const unit = Math.min(
    o.narrow ? 36 : 52,
    ...sides.map((s) => {
      const n = Math.max(1, s.n);
      const rows = Math.ceil(n / 3);
      // zusammengesetzte Ionen tragen ein Schild darunter
      const rMax = Math.min(fieldW / (Math.min(3, n) * 2.3), s.ion.poly ? (fieldH / rows - 26) / 2.1 : fieldH / (rows * 2.4));
      return Math.max(8, rMax) / ionDrawRadius(s.ion, 1);
    }),
  );
  for (const s of sides) {
    subText(g, `${s.title}: ${ionText(s.ion.formula, s.ion.charge)}`, s.x + 10, b.y + 22, { size: o.narrow ? 13 : 14.5, family: t.font, weight: 800, color: s.col, align: 'left' });
    subText(g, s.ion.name[o.lang], s.x + 10, b.y + 40, { size: 11.5, family: t.font, weight: 600, color: t.muted, align: 'left' });
    const field: Box = { x: s.x + 6, y: b.y + 50, w: half - 12, h: b.h - 60 - btn - 8 };
    const r = ionDrawRadius(s.ion, unit);
    // unter zusammengesetzten Ionen braucht das Schild Platz bis zur nächsten Reihe
    const pts = particleGrid(field, Math.max(1, s.n), r, s.ion.poly ? r * 2.1 + 26 : r * 2.5);
    pts.forEach((p, i) => {
      if (i >= s.n) return;
      const last = i === s.n - 1 && o.arriving && o.arriving.side === s.side;
      const f = last ? o.arriving!.f : 1;
      const py = p.y - (1 - f) * 40;
      g.save();
      g.globalAlpha = 0.25 + 0.75 * f;
      if (s.ion.poly) {
        // zusammengesetztes Ion: kleine Gruppe von Kugeln mit gemeinsamer Hülle
        g.fillStyle = withAlpha(s.col, t.dark ? 0.2 : 0.12);
        g.beginPath();
        g.arc(p.x, py, r * 1.05, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = withAlpha(s.col, 0.8);
        g.lineWidth = 1.5;
        g.stroke();
        const k = Math.min(5, Math.max(2, s.ion.formula.replace(/\d/g, '').length + 1));
        for (let j = 0; j < k; j++) {
          const a = (j / k) * Math.PI * 2 - Math.PI / 2;
          drawSphere(g, p.x + Math.cos(a) * r * 0.45, py + Math.sin(a) * r * 0.45, r * 0.32, s.col, { dark: t.dark });
        }
      } else drawSphere(g, p.x, py, r, s.col, { dark: t.dark });
      g.restore();
      const label = ionText(s.ion.formula, s.ion.charge);
      if (s.ion.poly) solidPill(g, t, label, p.x, py + r + 12, s.col, Math.max(10, Math.min(13, r * 0.55)));
      else subText(g, label, p.x, py + 1, { size: Math.max(11, Math.min(20, r * 0.55)), family: t.font, weight: 800, color: labelColorOn(s.col, t) });
    });
    // Knöpfe
    const by = b.y + b.h - btn - 10;
    const minus = drawButton(g, t, { x: s.x + half / 2 - btn - 34, y: by, w: btn, h: btn }, '−', s.col, s.n > 1);
    subText(g, String(s.n), s.x + half / 2 - 2, by + btn / 2 + 1, { size: 20, family: t.font, weight: 800, color: t.text });
    const plus = drawButton(g, t, { x: s.x + half / 2 + 30, y: by, w: btn, h: btn }, '+', s.col, s.n < COUNT_MAX);
    const nm = s.ion.formula;
    hits.buttons.push({ id: `${s.side}-`, label: de ? `ein ${nm} weniger` : `one ${nm} fewer`, box: minus });
    hits.buttons.push({ id: `${s.side}+`, label: de ? `ein ${nm} mehr` : `one ${nm} more`, box: plus });
  }
  void rc;
}

/** Ladungsleiste: je Elementarladung ein Kästchen, oben plus, unten minus. */
function drawBalance(g: CanvasRenderingContext2D, b: Box, o: FormulaSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const ic = ionColors(t);
  const rc = roleColors(t);
  card(g, t, b);
  const pos = o.nc * o.cation.charge;
  const neg = o.na * -o.anion.charge;
  const max = Math.max(pos, neg, 6);
  const x0 = b.x + (o.narrow ? 74 : 96);
  const cell = Math.min(40, (b.w - (x0 - b.x) - 14) / max);
  const rowH = Math.min(o.narrow ? 30 : 40, (b.h - 30) / 2.6);
  const y1 = b.y + 14;
  const y2 = y1 + rowH + 6;
  const row = (y: number, n: number, col: string, sign: string, label: string) => {
    subText(g, label, b.x + 14, y + rowH / 2 + 1, { size: 12, family: t.font, weight: 700, color: col, align: 'left' });
    for (let i = 0; i < n; i++) {
      const x = x0 + i * cell;
      g.save();
      g.fillStyle = withAlpha(col, t.dark ? 0.4 : 0.25);
      roundRect(g, x + 1, y, cell - 2, rowH, 4);
      g.fill();
      g.strokeStyle = withAlpha(col, 0.8);
      g.stroke();
      g.restore();
      if (cell > 14) subText(g, sign, x + cell / 2, y + rowH / 2 + 1, { size: Math.min(18, cell * 0.6), family: t.font, weight: 800, color: t.text });
    }
  };
  row(y1, pos, ic.cation, '+', de ? `plus ${pos}` : `plus ${pos}`);
  row(y2, neg, ic.anion, '−', de ? `minus ${neg}` : `minus ${neg}`);
  const diff = pos - neg;
  const ok = diff === 0;
  const msg = ok
    ? de
      ? 'Ladungen gleichen sich aus: Gesamtladung 0'
      : 'Charges balance: total charge 0'
    : de
      ? `Gesamtladung ${signed(diff)} – ${diff > 0 ? 'mehr Anionen oder weniger Kationen' : 'mehr Kationen oder weniger Anionen'}`
      : `Total charge ${signed(diff)} – ${diff > 0 ? 'more anions or fewer cations' : 'more cations or fewer anions'}`;
  // Zu lang für eine Zeile: nach dem Gedankenstrich umbrechen
  const fs = o.narrow ? 12 : 13;
  const parts = wrapLines(g, msg, b.w - 28, `700 ${fs}px ${t.font}`).length > 1 ? msg.split(' – ').map((s, k) => (k ? `– ${s}` : s)) : [msg];
  const my = Math.min(b.y + b.h - 12 - (parts.length - 1) * (fs + 4), y2 + rowH + 22);
  parts.forEach((ln, k) => subText(g, ln, b.x + 14, my + k * (fs + 4), { size: fs, family: t.font, weight: 700, color: ok ? rc.ok : rc.warn, align: 'left' }));
}

function drawResult(g: CanvasRenderingContext2D, b: Box, o: FormulaSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const c = checkFormula(o.cation, o.anion, o.nc, o.na);
  const raw = saltFormula(o.cation.formula, o.nc, o.anion.formula, o.na);
  const lines: CardLine[] = [];
  lines.push({ text: de ? 'Deine Zusammenstellung' : 'Your combination', head: true });
  lines.push({ text: `${o.nc} ${ionText(o.cation.formula, o.cation.charge)} + ${o.na} ${ionText(o.anion.formula, o.anion.charge)} → ${subscript(raw)}`, bold: true });
  const good = c.neutral && !c.reducible;
  if (good) {
    lines.push({ text: de ? 'Verhältnisformel' : 'Empirical formula', head: true });
    lines.push({ text: subscript(c.formula), color: rc.ok });
    if (c.name) lines.push({ text: c.name[o.lang], bold: true });
    lines.push({
      text: de
        ? `Die Formel nennt das Zahlenverhältnis der Ionen im Gitter (${c.counts.cations} : ${c.counts.anions}), nicht ein einzelnes Molekül.`
        : `The formula gives the ratio of ions in the lattice (${c.counts.cations} : ${c.counts.anions}), not a single molecule.`,
    });
    if (o.cation.poly || o.anion.poly)
      lines.push({
        text: de ? 'Zusammengesetzte Ionen bleiben als Ganzes erhalten; mehrere davon stehen in Klammern.' : 'Polyatomic ions stay whole; several of them go in brackets.',
        head: true,
      });
  } else if (c.neutral && c.reducible) {
    lines.push({ text: de ? 'Fast!' : 'Almost!', head: true });
    lines.push({
      text: de
        ? `Neutral, aber die Zahlen lassen sich noch kürzen.${o.hide ? '' : ` Kleinstes Verhältnis: ${c.counts.cations} : ${c.counts.anions}.`}`
        : `Neutral, but the numbers can still be reduced.${o.hide ? '' : ` Smallest ratio: ${c.counts.cations} : ${c.counts.anions}.`}`,
      color: rc.warn,
    });
  } else {
    lines.push({ text: de ? 'Noch nicht neutral' : 'Not neutral yet', head: true });
    lines.push({
      text: de ? 'Ein Salz ist insgesamt ungeladen. Ändere die Zahl der Kationen oder Anionen.' : 'A salt has no overall charge. Change the number of cations or anions.',
    });
    if (!o.hide)
      lines.push({
        text: de ? `Tipp: kleinstes gemeinsames Vielfaches von ${o.cation.charge} und ${-o.anion.charge}.` : `Hint: lowest common multiple of ${o.cation.charge} and ${-o.anion.charge}.`,
        head: true,
      });
  }
  if (o.adv) {
    lines.push({ text: de ? 'Kreuzregel' : 'Criss-cross rule', head: true });
    const cross = crossUnreduced(o.cation, o.anion);
    lines.push({
      text: de
        ? `Ladungszahlen über Kreuz als Indizes: ${subscript(cross)}${cross !== c.formula ? ` → gekürzt ${o.hide ? '?' : subscript(c.formula)}` : ''}.`
        : `Charge numbers crossed over as subscripts: ${subscript(cross)}${cross !== c.formula ? ` → reduced ${o.hide ? '?' : subscript(c.formula)}` : ''}.`,
    });
  }
  linesCard(g, t, b, de ? 'Formel' : 'Formula', lines, good ? rc.ok : c.neutral ? rc.warn : rc.accent, o.narrow ? 13 : 14);
  if (!o.narrow && good) {
    const y = b.y + b.h - 36;
    drawLines(g, t, { x: b.x + 18, y, w: b.w - 30, h: 30 }, [{ text: de ? 'Probiere ein anderes Ionenpaar im Menü.' : 'Try another pair of ions in the menu.', head: true }], 11);
  }
}
