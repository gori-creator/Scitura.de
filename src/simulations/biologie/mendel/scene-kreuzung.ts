/**
 * Kreuzungsschema mit zwei Eltern (Ansichten „Ein Merkmal“ und „Intermediär“):
 * Keimzellen antippen oder ins Schema ziehen, die Felder füllen sich mit Nachkommen.
 */
import { drawImageFit, ease, mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, paragraph, type BioView } from '../../../sim-core/bio';
import { centered, fit, keepRatios, question, WIDE } from './common';
import { drawBloodCell, drawGamete, drawGenotype, drawPeaFlower, drawPeaPlant, drawSeed, drawWonderFlower, palette } from './draw';
import { alleles, bloodType, countBy, flowerColor, square, TRAITS, type Trait } from './model';

export type CrossKind = Trait | 'blume' | 'blut';

export interface CrossState {
  kind: CrossKind;
  p1: string;
  p2: string;
  /** Bit i: Keimzelle i steht im Schema (0, 1 Spalten; 2, 3 Zeilen) */
  filled: number;
  /** Gezogene Keimzelle: Nummer und Lage */
  drag: { slot: number; x: number; y: number } | null;
  hidden: boolean;
  /** Wachsen der Nachkommen in Feld (Spalte, Zeile), 0 … 1 */
  grow: (col: number, row: number) => number;
}

/** Name des Phänotyps (Schlüssel für das Zählen und Text) */
export function phenoName(lang: 'de' | 'en', kind: CrossKind, geno: string): string {
  const de = lang === 'de';
  if (kind === 'blume') return { rot: de ? 'rot' : 'red', rosa: de ? 'rosa' : 'pink', weiss: de ? 'weiß' : 'white' }[flowerColor(geno)];
  if (kind === 'blut') return `${de ? 'Blutgruppe' : 'blood group'} ${bloodType(geno)}`;
  return geno.includes('A') ? TRAITS[kind].dom[lang] : TRAITS[kind].rez[lang];
}

function zygosity(v: BioView, kind: CrossKind, geno: string): string {
  const de = v.lang === 'de';
  if (geno[0] === geno[1]) return de ? 'reinerbig' : 'homozygous';
  return de ? 'mischerbig' : 'heterozygous';
}

/** Bild eines Nachkommen (Phänotyp) */
export function drawPheno(v: BioView, kind: CrossKind, geno: string, x: number, y: number, size: number, grow = 1, variant = 0): void {
  const p = palette(v);
  const s = size * Math.max(0, grow);
  if (s <= 0.5) return;
  if (kind === 'blume') {
    const c = flowerColor(geno);
    drawWonderFlower(v, x, y, s * 0.46, c === 'rot' ? p.red : c === 'rosa' ? p.pink : p.white, variant * 0.3);
  } else if (kind === 'blut') {
    const t = bloodType(geno);
    drawBloodCell(v, x, y, s * 0.35, t === 'A' || t === 'AB', t === 'B' || t === 'AB');
  } else if (kind === 'bluete') {
    const color = geno.includes('A') ? p.purple : p.white;
    const g = v.g;
    g.save();
    g.strokeStyle = p.stem;
    g.lineWidth = Math.max(1.5, s * 0.05);
    g.beginPath();
    g.moveTo(x, y + s * 0.5);
    g.quadraticCurveTo(x - s * 0.08, y + s * 0.25, x, y + s * 0.05);
    g.stroke();
    g.fillStyle = p.leaf;
    for (const d of [-1, 1]) {
      g.beginPath();
      g.ellipse(x + d * s * 0.18, y + s * 0.38, s * 0.18, s * 0.075, -d * 0.45, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    drawPeaFlower(v, x, y - s * 0.05, s * 0.36, color);
  } else {
    const dom = geno.includes('A');
    drawSeed(v, x, y, s * 0.36, kind === 'farbe' ? dom : true, kind === 'form' ? !dom : false, variant);
  }
}

/** Elternpflanze bzw. Elternblüte/-blutzelle; Mitte (cx, cy), Höhe h */
function drawParentPicture(v: BioView, kind: CrossKind, geno: string, cx: number, cy: number, h: number, phase: number): void {
  const p = palette(v);
  if (kind === 'bluete') {
    drawPeaPlant(v, cx, cy + h * 0.5, h, { color: geno.includes('A') ? p.purple : p.white, time: v.time, phase });
  } else if (kind === 'farbe' || kind === 'form') {
    const dom = geno.includes('A');
    const seed = { yellow: kind === 'farbe' ? dom : true, wrinkled: kind === 'form' ? !dom : false };
    drawPeaPlant(v, cx - h * 0.14, cy + h * 0.5, h, { color: p.purple, time: v.time, phase, pod: [seed, seed, seed, seed] });
  } else if (kind === 'blume') {
    const c = flowerColor(geno);
    const sway = v.still ? 0 : Math.sin(v.time * 1.2 + phase) * 0.05;
    drawWonderFlower(v, cx, cy, h * 0.44, c === 'rot' ? p.red : c === 'rosa' ? p.pink : p.white, sway);
  } else {
    const t = bloodType(geno);
    const bob = v.still ? 0 : Math.sin(v.time * 1.3 + phase) * h * 0.025;
    drawBloodCell(v, cx, cy + bob, h * 0.36, t === 'A' || t === 'AB', t === 'B' || t === 'AB');
  }
}

function parentTitle(v: BioView, kind: CrossKind, i: number): [string, string] {
  const de = v.lang === 'de';
  if (kind === 'blut') return i === 0 ? [de ? 'Elternteil 1' : 'Parent 1', 'P1'] : [de ? 'Elternteil 2' : 'Parent 2', 'P2'];
  return i === 0 ? [de ? 'Pollen-Pflanze' : 'Pollen plant', de ? 'Pollen' : 'Pollen'] : [de ? 'Eizellen-Pflanze' : 'Egg-cell plant', de ? 'Eizellen' : 'Egg cells'];
}

/** Elternkarte mit Bild, Genotyp und den zwei Keimzellen */
function parentCard(v: BioView, r: Rect, s: CrossState, i: 0 | 1): void {
  const geno = i === 0 ? s.p1 : s.p2;
  const accent = v.th.series[i === 0 ? 0 : 2]!;
  card(v, r, accent);
  const [title, short] = parentTitle(v, s.kind, i);
  const top = cardTitle(v, r, title, accent, short);
  const gr = Math.max(14, Math.min(23, r.h * 0.085));
  const chip = Math.max(9, Math.min(13, r.h * 0.052));
  const trayY = r.y + r.h - gr - 8;
  const textY = trayY - gr - 12;
  const genoY = textY - chip - 12;
  const picH = Math.max(30, Math.min(genoY - chip - top - 4, r.w * 0.85));
  const cy = (top + genoY - chip) / 2;
  drawParentPicture(v, s.kind, geno, r.x + r.w / 2, cy, picH, i * 2);
  v.hit(`p${i}`, { x: r.x, y: r.y, w: r.w, h: textY - r.y + 8 }, `${title}: ${geno}, ${v.tr('tapParent')}`);
  drawGenotype(v, r.x + r.w / 2, genoY, chip, geno);
  const txt = `${zygosity(v, s.kind, geno)} · ${phenoName(v.lang, s.kind, geno)}`;
  label(v, txt, r.x + r.w / 2, textY, { size: fit(v, txt, r.w - 12, 12.5), align: 'center', color: v.th.muted });
  // Keimzellen
  const a = alleles(geno);
  for (let k = 0; k < 2; k++) {
    const slot = i * 2 + k;
    const x = r.x + r.w / 2 + (k === 0 ? -1 : 1) * (gr + 8);
    const used = (s.filled >> slot) & 1;
    const dragging = s.drag?.slot === slot;
    drawGamete(v, x, trayY, gr, a[k]!, used || dragging ? 0.28 : 1);
    v.hit(`gam${slot}`, { x: x - gr - 3, y: trayY - gr - 3, w: 2 * gr + 6, h: 2 * gr + 6 }, v.tr(used ? 'gamUsed' : 'gamPlace', { a: a[k]!, p: i + 1 }));
  }
}

function drawSquare(v: BioView, r: Rect, s: CrossState): void {
  card(v, r);
  const de = v.lang === 'de';
  const top = cardTitle(v, r, de ? 'Kreuzungsschema' : 'Punnett square', undefined, de ? 'Schema' : 'Square');
  const side = Math.max(60, Math.min(r.w - 20, r.y + r.h - top - 12));
  const x0 = r.x + (r.w - side) / 2;
  const y0 = top + Math.max(0, (r.y + r.h - 8 - top - side) / 2);
  const hs = side * 0.19;
  const cs = (side - hs) / 2;
  const g = v.g;
  v.hit('square', { x: x0, y: y0, w: side, h: side });
  const cells = square(s.p1, s.p2);
  const gam = [...alleles(s.p1), ...alleles(s.p2)];
  // Kopf: Keimzellen
  for (let slot = 0; slot < 4; slot++) {
    const col = slot < 2;
    const k = slot % 2;
    const x = col ? x0 + hs + cs * (k + 0.5) : x0 + hs / 2;
    const y = col ? y0 + hs / 2 : y0 + hs + cs * (k + 0.5);
    const rad = hs * 0.43;
    if ((s.filled >> slot) & 1) {
      drawGamete(v, x, y, rad, gam[slot]!);
      v.hit(`head${slot}`, { x: x - rad, y: y - rad, w: 2 * rad, h: 2 * rad }, v.tr('gamBack', { a: gam[slot]! }));
    } else {
      g.save();
      g.setLineDash([4, 4]);
      g.strokeStyle = s.drag && Math.floor(s.drag.slot / 2) === Math.floor(slot / 2) ? v.th.series[2]! : withAlpha(v.th.text, 0.35);
      g.lineWidth = s.drag?.slot === slot ? 3 : 1.5;
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.stroke();
      g.restore();
      question(v, x, y, rad * 0.9);
    }
  }
  label(v, '×', x0 + hs / 2, y0 + hs / 2, { size: hs * 0.5, align: 'center', color: v.th.muted });
  // Felder
  for (let row = 0; row < 2; row++)
    for (let col = 0; col < 2; col++) {
      const x = x0 + hs + col * cs + 3;
      const y = y0 + hs + row * cs + 3;
      const w = cs - 6;
      const full = ((s.filled >> col) & 1) && ((s.filled >> (2 + row)) & 1);
      const geno = cells[row]![col]!;
      roundRect(g, x, y, w, w, 12);
      g.fillStyle = mixColor(v.th.bg, v.th.series[5]!, full ? 0.1 : 0.04);
      g.fill();
      g.strokeStyle = withAlpha(v.th.text, full ? 0.3 : 0.16);
      g.lineWidth = 1.5;
      g.stroke();
      if (!full || s.hidden) {
        question(v, x + w / 2, y + w / 2, w * 0.32);
        continue;
      }
      const grow = ease.outBack(s.grow(col, row));
      const chip = Math.max(8, Math.min(15, w * 0.1));
      drawPheno(v, s.kind, geno, x + w / 2, y + (w - chip * 2 - 8) / 2 + 2, w - chip * 2 - 14, grow, col + 2 * row);
      drawGenotype(v, x + w / 2, y + w - chip - 6, chip, geno);
    }
}

function ruleText(v: BioView, s: CrossState): string {
  const de = v.lang === 'de';
  const cells = square(s.p1, s.p2).flat();
  const kinds = countBy(cells.map((c) => phenoName(v.lang, s.kind, c))).size;
  const het1 = s.p1[0] !== s.p1[1];
  const het2 = s.p2[0] !== s.p2[1];
  if (s.kind === 'blut') {
    return de ? 'A und B sind kodominant: Bei AB sind beide Merkmale auf der Zelle. 0 ist rezessiv.' : 'A and B are codominant: with AB both markers are on the cell. 0 is recessive.';
  }
  if (s.kind === 'blume') {
    if (het1 && het2) return de ? 'Spaltung 1 : 2 : 1. Rot und weiß tauchen wieder auf: Die Allele haben sich nicht vermischt.' : 'Ratio 1 : 2 : 1. Red and white reappear: the alleles did not blend.';
    if (!het1 && !het2 && s.p1 !== s.p2) return de ? 'Alle Nachkommen sind rosa. Keines der beiden Allele ist dominant.' : 'All offspring are pink. Neither allele is dominant.';
    return de ? 'Intermediär: Mischerbige sehen anders aus als beide reinerbigen Formen.' : 'Incomplete dominance: heterozygotes differ from both homozygous forms.';
  }
  const rez = cells.filter((c) => !c.includes('A')).length;
  if (!het1 && !het2)
    return s.p1 !== s.p2
      ? de ? 'Uniformitätsregel: Reinerbige Eltern, alle Nachkommen sind gleich (Aa).' : 'Law of uniformity: homozygous parents, all offspring are alike (Aa).'
      : de ? 'Gleiche reinerbige Eltern: Die Nachkommen sehen genauso aus.' : 'Identical homozygous parents: the offspring look the same.';
  if (het1 && het2) return de ? 'Spaltungsregel: Zwei Mischerbige, Verhältnis 3 : 1. Das rezessive Merkmal taucht wieder auf.' : 'Law of segregation: two heterozygotes, ratio 3 : 1. The recessive trait reappears.';
  if (kinds === 2 && rez === 2) return de ? 'Mischerbig × reinerbig rezessiv: Verhältnis 1 : 1.' : 'Heterozygous × homozygous recessive: ratio 1 : 1.';
  return de ? 'Alle Nachkommen zeigen das dominante Merkmal, die Hälfte trägt a verdeckt.' : 'All offspring show the dominant trait; half carry a hidden.';
}

/** Klostergarten mit Erbsen, solange die Karte „Nachkommen“ noch leer ist */
function gardenPhoto(v: BioView, r: Rect): void {
  const img = v.image('garden');
  const h = Math.min(r.h - 34, r.w * 1.1, 240);
  if (!img || h < 60) return;
  const g = v.g;
  const w = Math.min(r.w, h * 1.78);
  const x = r.x + (r.w - w) / 2;
  g.save();
  roundRect(g, x, r.y, w, h, 10);
  g.clip();
  drawImageFit(g, img, { x, y: r.y, w, h }, 'cover');
  g.restore();
  const text = v.lang === 'de' ? 'Klostergarten mit Erbsen, nachgestellt' : 'Monastery garden with peas, illustration';
  centered(v, text, r.x + r.w / 2, r.y + h + 12, r.w, 12, v.th.muted);
}

function results(v: BioView, r: Rect, s: CrossState): void {
  const de = v.lang === 'de';
  const accent = v.th.series[3]!;
  card(v, r, accent);
  let y = cardTitle(v, r, de ? 'Nachkommen' : 'Offspring', accent);
  const x = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 8;
  if (s.filled !== 15 || s.hidden) {
    const msg = s.filled !== 15
      ? de ? 'Tippe auf die Keimzellen oder ziehe sie in das Schema.' : 'Tap the gametes or drag them into the square.'
      : de ? 'Wie verteilen sich die Nachkommen? Überlege zuerst.' : 'How are the offspring distributed? Think first.';
    const used = paragraph(v, msg, x, y, w, { size: 13.5, color: v.th.muted, maxH: bottom - y });
    if (s.kind !== 'blume' && s.kind !== 'blut') gardenPhoto(v, { x, y: y + used + 12, w, h: bottom - y - used - 12 });
    return;
  }
  const cells = square(s.p1, s.p2).flat();
  const byPheno = new Map<string, string[]>();
  for (const c of cells) {
    const key = phenoName(v.lang, s.kind, c);
    byPheno.set(key, [...(byPheno.get(key) ?? []), c]);
  }
  const rows = [...byPheno.entries()];
  // Auf flachen Karten stehen die Gruppen in zwei Spalten.
  const cols = bottom - y < 170 && rows.length > 2 ? 2 : 1;
  const lines = Math.ceil(rows.length / cols);
  const rowH = Math.max(22, Math.min(46, (bottom - y - 70) / lines));
  const colW = w / cols;
  rows.forEach(([name, list], i) => {
    const cx = x + (i % cols) * colW;
    const cy = y + Math.floor(i / cols) * (rowH + 2);
    const icon = Math.min(34, rowH - 2);
    drawPheno(v, s.kind, list[0]!, cx + icon / 2, cy + rowH / 2, icon * 1.1);
    const tx = cx + icon + 6;
    const tw = cx + colW - 4 - tx;
    const short = cols === 2 && s.kind === 'blut' ? name.replace(/^(Blutgruppe|blood group) /, v.lang === 'de' ? 'Gr. ' : 'group ') : name;
    const txt = `${list.length} ${de ? 'von' : 'of'} 4: ${short}`;
    label(v, txt, tx, cy + rowH / 2 - (rowH > 30 ? 6 : 0), { size: fit(v, txt, tw, 13.5, 600), weight: 600 });
    if (rowH > 30) {
      const g = v.g;
      roundRect(g, tx, cy + rowH / 2 + 5, tw, 6, 3);
      g.fillStyle = withAlpha(v.th.text, 0.1);
      g.fill();
      roundRect(g, tx, cy + rowH / 2 + 5, (tw * list.length) / 4, 6, 3);
      g.fillStyle = v.th.series[i % 6]!;
      g.fill();
    }
  });
  y += lines * (rowH + 2);
  y += 6;
  const genos = [...countBy(cells).entries()].sort((a, b) => cells.indexOf(a[0]) - cells.indexOf(b[0]));
  if (bottom - y > 100) {
    label(v, de ? 'Genotypen' : 'Genotypes', x, y + 6, { size: 12, color: v.th.muted });
    y += 22;
    const chip = 9;
    const each = w / Math.max(1, genos.length);
    genos.forEach(([geno, n], i) => {
      const cx = x + each * i + each / 2;
      drawGenotype(v, cx, y, chip, geno);
      centered(v, `${n}/4`, cx, y + chip + 10, each, 12, v.th.muted);
    });
    y += chip + 24;
  }
  if (bottom - y > 14) paragraph(v, keepRatios(ruleText(v, s)), x, y, w, { size: 13, maxH: bottom - y });
}

export function drawCross(v: BioView, r: Rect, s: CrossState): void {
  const pad = 8;
  const wide = r.w >= WIDE;
  if (wide) {
    const lw = Math.max(170, Math.min(235, r.w * 0.24));
    const rw = Math.max(180, Math.min(250, r.w * 0.26));
    const h = (r.h - 3 * pad) / 2;
    parentCard(v, { x: pad, y: pad, w: lw, h }, s, 0);
    parentCard(v, { x: pad, y: 2 * pad + h, w: lw, h }, s, 1);
    drawSquare(v, { x: lw + 2 * pad, y: pad, w: r.w - lw - rw - 4 * pad, h: r.h - 2 * pad }, s);
    results(v, { x: r.w - rw - pad, y: pad, w: rw, h: r.h - 2 * pad }, s);
  } else {
    const ph = Math.min(230, Math.max(180, r.h * 0.3));
    const pw = (r.w - 3 * pad) / 2;
    parentCard(v, { x: pad, y: pad, w: pw, h: ph }, s, 0);
    parentCard(v, { x: 2 * pad + pw, y: pad, w: pw, h: ph }, s, 1);
    const sh = Math.min(r.w + 24, r.h * 0.45);
    drawSquare(v, { x: pad, y: ph + 2 * pad, w: r.w - 2 * pad, h: sh }, s);
    const y = ph + sh + 3 * pad;
    results(v, { x: pad, y, w: r.w - 2 * pad, h: r.h - y - pad }, s);
  }
  if (s.drag) {
    const a = [...alleles(s.p1), ...alleles(s.p2)][s.drag.slot]!;
    drawGamete(v, s.drag.x, s.drag.y, 24, a, 0.95);
  }
}

