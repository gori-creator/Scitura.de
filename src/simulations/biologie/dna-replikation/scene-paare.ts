/** Ansicht „Basen paaren“: den Partnerstrang legen, Wasserstoffbrücken und Chargaff-Regel. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { baseColor, card, cardTitle, complementDna, drawNucleotide, hydrogenBonds, label, paragraph, type BioView, type DnaBase } from '../../../sim-core/bio';
import { dnaColors, rod, tag } from './common';
import { baseShares } from './model';

export interface PairState {
  seq: string;
  /** gelegte Basen, `-` = leer */
  partner: string;
  /** ausgewählter Platz */
  slot: number;
  /** gezogene Base mit Zeigerposition (logisch) */
  drag: { base: DnaBase; x: number; y: number } | null;
  /** zuletzt abgelehnte Base und wie lange die Meldung noch steht */
  wrong: { slot: number; base: DnaBase; age: number } | null;
  hide: boolean;
}

const PALETTE: readonly DnaBase[] = ['A', 'T', 'G', 'C'];

export interface PairLayout {
  slots: Rect[];
  palette: Rect[];
}

export function drawPairView(v: BioView, r: Rect, s: PairState): PairLayout {
  const narrow = r.w < 620;
  const T = (de: string, en: string) => (v.lang === 'de' ? de : en);
  const col = dnaColors(v.th);
  const g = v.g;
  const n = s.seq.length;
  const pad = 10;
  const side = narrow ? 0 : Math.min(270, r.w * 0.3);
  const main: Rect = { x: pad, y: pad, w: r.w - 2 * pad - (side ? side + 10 : 0), h: narrow ? r.h * 0.66 : r.h - 2 * pad };
  const info: Rect = narrow ? { x: pad, y: main.y + main.h + 8, w: main.w, h: r.h - main.h - pad * 2 - 8 } : { x: main.x + main.w + 10, y: pad, w: side, h: main.h };
  card(v, main, col.fresh);
  cardTitle(v, main, T('Lege den Partnerstrang', 'Build the partner strand'), col.fresh);

  const pitch = Math.min((main.w - 64) / n, narrow ? 42 : 62);
  const h = Math.min(narrow ? 72 : 118, main.h * 0.2);
  const gap = narrow ? 14 : 20;
  const x0 = main.x + (main.w - n * pitch) / 2 + pitch / 2;
  const palW = Math.min(64, (main.w - 40) / 4 - 8);
  const palH = Math.min(h + 34, 110);
  const palY = main.y + main.h - palH - 14;
  const room = palY - (main.y + 46) - 40;
  const topY = main.y + 46 + Math.max(14, (room - 2 * h - gap) / 2);
  const botY = topY + 2 * h + gap;

  // Rückgrate
  rod(g, [{ x: x0 - pitch / 2, y: topY }, { x: x0 + (n - 0.5) * pitch, y: topY }], 9, col.old);
  rod(g, [{ x: x0 - pitch / 2, y: botY }, { x: x0 + (n - 0.5) * pitch, y: botY }], 9, withAlpha(col.fresh, 1));
  tag(v, '5′', x0 - pitch / 2 - 14, topY, { color: col.old, size: 13, min: main.x + 4 });
  tag(v, '3′', x0 + (n - 0.5) * pitch + 14, topY, { color: col.old, size: 13, max: main.x + main.w - 4 });
  tag(v, '3′', x0 - pitch / 2 - 14, botY, { color: col.fresh, size: 13, min: main.x + 4 });
  tag(v, '5′', x0 + (n - 0.5) * pitch + 14, botY, { color: col.fresh, size: 13, max: main.x + main.w - 4 });

  const slots: Rect[] = [];
  const next = s.partner.indexOf('-');
  for (let i = 0; i < n; i++) {
    const x = x0 + i * pitch;
    const b = s.seq[i] as DnaBase;
    drawNucleotide(g, v.th, b, x, topY, { pitch, height: h, dir: 1, backbone: 'transparent' });
    const slot: Rect = { x: x - pitch / 2, y: topY + h, w: pitch, h: h + gap + 6 };
    slots.push(slot);
    const p = s.partner[i];
    if (p && p !== '-') {
      drawNucleotide(g, v.th, p as DnaBase, x, botY, { pitch, height: h, dir: -1, backbone: 'transparent' });
      bonds(v, x, topY, botY, h, pitch, b, p as DnaBase);
    } else {
      const active = i === (s.slot >= 0 && s.partner[s.slot] === '-' ? s.slot : next);
      g.save();
      roundRect(g, x - pitch * 0.37, botY - h, pitch * 0.74, h - 5, 6);
      g.fillStyle = withAlpha(col.fresh, active ? 0.18 : 0.05);
      g.fill();
      g.setLineDash([5, 4]);
      g.strokeStyle = withAlpha(col.fresh, active ? 1 : 0.5);
      g.lineWidth = active ? 2.2 : 1.2;
      g.stroke();
      g.restore();
      label(v, '?', x, botY - h / 2, { size: Math.min(18, pitch * 0.55), align: 'center', color: v.th.muted });
      v.hit(`slot${i}`, slot, T(`Platz ${i + 1}, gegenüber ${b}`, `position ${i + 1}, opposite ${b}`));
    }
  }
  const w = s.wrong;
  if (w && w.slot < n) {
    const x = x0 + w.slot * pitch + (v.still ? 0 : Math.sin(w.age * 40) * 4 * Math.max(0, 1 - w.age * 2));
    drawNucleotide(g, v.th, w.base, x, botY + 4, { pitch, height: h, dir: -1, backbone: v.th.series[1]!, alpha: 0.65 });
    tag(v, T(`${w.base} passt nicht zu ${s.seq[w.slot]}`, `${w.base} does not pair with ${s.seq[w.slot]}`), x, botY + 22, { color: v.th.series[1], size: 13, min: main.x + 8, max: main.x + main.w - 8 });
  } else if (next < 0) {
    label(v, T('Fertig: Alle Basen sind gepaart.', 'Done: all bases are paired.'), main.x + main.w / 2, botY + 22, { size: 14, weight: 700, align: 'center', color: v.th.series[2] });
  }

  // Vorrat zum Antippen oder Ziehen
  const palette: Rect[] = [];
  const px0 = main.x + main.w / 2 - (4 * palW + 3 * 10) / 2;
  PALETTE.forEach((b, i) => {
    const rr: Rect = { x: px0 + i * (palW + 10), y: palY, w: palW, h: palH };
    palette.push(rr);
    g.save();
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 10);
    g.fillStyle = withAlpha(baseColor(v.th, b), 0.1);
    g.fill();
    g.strokeStyle = withAlpha(baseColor(v.th, b), 0.55);
    g.lineWidth = 1.5;
    g.stroke();
    g.restore();
    drawNucleotide(g, v.th, b, rr.x + rr.w / 2, rr.y + rr.h - 14, { pitch: rr.w * 0.9, height: rr.h - 30, dir: -1, backbone: col.fresh });
    v.hit(`base_${b}`, rr, T(`Base ${b} einsetzen`, `insert base ${b}`));
  });
  if (s.drag) drawNucleotide(g, v.th, s.drag.base, s.drag.x, s.drag.y + h / 2, { pitch, height: h, dir: -1, backbone: col.fresh, alpha: 0.85 });

  drawInfo(v, info, s, narrow);
  return { slots, palette };
}

/** Wasserstoffbrücken als gestrichelte Linien in der Lücke */
function bonds(v: BioView, x: number, topY: number, botY: number, h: number, pitch: number, a: DnaBase, b: DnaBase): void {
  const k = hydrogenBonds(a, b);
  const g = v.g;
  // die Spitze bzw. Kerbe liegt je nach Base etwas anders
  const upper = topY + h * (a === 'A' || a === 'G' ? 1.12 : 0.88) - Math.min(h * 0.16, pitch * 0.22);
  const lower = botY - h * (b === 'A' || b === 'G' ? 1.12 : 0.88) + Math.min(h * 0.16, pitch * 0.22);
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.setLineDash([3, 3]);
  for (let i = 0; i < k; i++) {
    const dx = (i - (k - 1) / 2) * pitch * 0.2;
    g.beginPath();
    g.moveTo(x + dx, Math.min(upper, lower));
    g.lineTo(x + dx, Math.max(upper, lower));
    g.stroke();
  }
  g.restore();
}

function drawInfo(v: BioView, r: Rect, s: PairState, narrow: boolean): void {
  const T = (de: string, en: string) => (v.lang === 'de' ? de : en);
  const col = dnaColors(v.th);
  card(v, r, col.old);
  let y = cardTitle(v, r, T('Chargaff-Regel', 'Chargaff’s rule'), col.old);
  const shares = baseShares(s.seq, s.partner);
  const total = s.seq.length;
  const barH = narrow ? Math.max(12, Math.min(20, (r.h - 92) / 4)) : 20;
  const full = s.seq.length === shares.pairs;
  for (const b of ['A', 'T', 'G', 'C'] as const) {
    const x = r.x + 34;
    const w = r.w - 34 - 66;
    label(v, b, r.x + 18, y + barH / 2, { size: 14, weight: 700 });
    roundRect(v.g, x, y + 2, w, barH - 4, 5);
    v.g.fillStyle = withAlpha(v.th.text, 0.07);
    v.g.fill();
    if (!s.hide && shares[b] > 0) {
      roundRect(v.g, x, y + 2, Math.max(8, w * Math.min(1, shares[b] * 2)), barH - 4, 5);
      v.g.fillStyle = baseColor(v.th, b);
      v.g.fill();
    }
    label(v, s.hide ? '?' : shares.pairs ? `${v.fmt.num(shares[b] * 100, 0)} %` : '–', r.x + r.w - 14, y + barH / 2, { size: 14, weight: 700, align: 'right' });
    y += barH + 3;
  }
  y += 6;
  const h = complementDna(s.seq).split('').reduce((sum, p, i) => (s.partner[i] === p ? sum + hydrogenBonds(s.seq[i] as DnaBase, p as DnaBase) : sum), 0);
  if (r.y + r.h - y > 20) {
    label(v, T('H-Brücken', 'H bonds'), r.x + 14, y + 6, { size: 13, color: v.th.muted });
    label(v, s.hide ? '?' : String(h), r.x + r.w - 14, y + 6, { size: 15, weight: 700, align: 'right' });
    y += 24;
  }
  const rest = r.y + r.h - y - 8;
  if (rest > 30 && !narrow) {
    paragraph(
      v,
      s.hide
        ? T('Welche Base passt zu welcher? Was folgt für die Anteile?', 'Which base pairs with which? What follows for the percentages?')
        : full
          ? T(`${total} Basenpaare: A und T sind gleich häufig, G und C auch. A–T hat 2, G–C 3 Wasserstoffbrücken.`, `${total} base pairs: A and T are equally frequent, so are G and C. A–T has 2 hydrogen bonds, G–C has 3.`)
          : T('Tippe unten eine Base an oder ziehe sie auf einen Platz. Gezählt werden beide Stränge der fertigen Paare.', 'Tap a base below or drag it onto a position. Both strands of the finished pairs are counted.'),
      r.x + 14,
      y + 4,
      r.w - 28,
      { size: 13.5, maxH: rest },
    );
  }
}
