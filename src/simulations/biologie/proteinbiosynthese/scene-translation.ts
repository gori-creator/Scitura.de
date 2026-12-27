/**
 * Ansicht „Translation“: Das Ribosom wandert die mRNA entlang. Die Kamera
 * folgt ihm, deshalb gleitet die mRNA im Bild nach links.
 */
import { ease, mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { AMINO_ACIDS, anticodon, bioColors, card, cardTitle, drawNucleotide, label, paragraph, T, type AminoCode, type BioView } from '../../../sim-core/bio';
import { aaShort, bead, end, fitLabel, glossy, riboColor } from './common';
import { codonsOf, riboState, riboSteps, type Gene, type RiboState } from './model';

export interface TranslationState {
  t: number;
  gene: Gene;
  hidden: boolean;
}

interface Geo {
  cx: number;
  /** Rückgrat der mRNA */
  ym: number;
  cw: number;
  pitch: number;
  h: number;
  /** Höhe eines tRNA-Körpers */
  th: number;
  /** Radius einer Aminosäure */
  br: number;
  left: number;
  right: number;
  top: number;
}

/** Spitze der tRNA (Ansatz der Aminosäure) */
const tipY = (q: Geo): number => q.ym - 2 * q.h - q.th;

/** tRNA als Kleeblatt: Anticodon unten, zwei Arme mit Schleifen, Aminosäure wird oben am 3′-Ende angehängt */
function trna(v: BioView, q: Geo, x: number, dy: number, codon: string, color: string, alpha = 1): void {
  if (alpha <= 0.01) return;
  const g = v.g;
  const yb = q.ym - 2 * q.h + dy;
  const w = q.cw * 0.86;
  const H = q.th;
  g.save();
  g.globalAlpha *= alpha;
  // Kleeblatt aus einem Strang: rechts beginnt das 5′-Ende, links trägt das 3′-Ende die Aminosäure
  const a = w * 0.085;
  const armY = yb - H * 0.52;
  const loop = w * 0.19;
  const armX = w * 0.33;
  const turn = Math.asin(a / loop);
  const lw = Math.max(3, w * 0.055);
  const path = (): void => {
    g.beginPath();
    g.moveTo(x + a, yb - H * 0.86);
    g.quadraticCurveTo(x + a, armY - a * 1.6, x + a * 1.7, armY - a * 1.2);
    g.arc(x + armX, armY, loop, Math.PI + turn, Math.PI - turn);
    g.lineTo(x + a, armY + a);
    g.lineTo(x + a, yb - H * 0.27);
    g.bezierCurveTo(x + w * 0.4, yb - H * 0.27, x + w / 2, yb - H * 0.2, x + w / 2, yb - lw / 2);
    g.lineTo(x - w / 2, yb - lw / 2);
    g.bezierCurveTo(x - w / 2, yb - H * 0.2, x - w * 0.4, yb - H * 0.27, x - a, yb - H * 0.27);
    g.lineTo(x - a, armY + a);
    g.arc(x - armX, armY, loop, turn, -turn);
    g.lineTo(x - a * 1.7, armY - a * 1.2);
    g.quadraticCurveTo(x - a, armY - a * 1.6, x - a, yb - H * 0.66);
    g.lineTo(x - a, yb - H * 0.88);
    g.quadraticCurveTo(x - a, yb - H * 0.95, x, yb - H);
  };
  const dark = mixColor(color, '#000000', 0.3);
  path();
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 8;
  g.shadowOffsetY = 3;
  g.fillStyle = mixColor(color, '#ffffff', v.th.dark ? 0.25 : 0.5);
  g.fill();
  g.shadowColor = 'transparent';
  // Schleife mit dem Anticodon kräftig, damit 3′ und 5′ lesbar bleiben
  g.beginPath();
  g.moveTo(x - w / 2, yb - lw / 2);
  g.bezierCurveTo(x - w / 2, yb - H * 0.2, x - w * 0.4, yb - H * 0.27, x - a, yb - H * 0.27);
  g.lineTo(x + a, yb - H * 0.27);
  g.bezierCurveTo(x + w * 0.4, yb - H * 0.27, x + w / 2, yb - H * 0.2, x + w / 2, yb - lw / 2);
  g.closePath();
  g.fillStyle = dark;
  g.fill();
  // gepaarte Abschnitte: Sprossen in den vier Stielen
  g.strokeStyle = withAlpha(dark, 0.8);
  g.lineWidth = Math.max(1.2, lw * 0.45);
  g.beginPath();
  for (const f of [0.31, 0.37, 0.66, 0.72, 0.78, 0.84]) {
    g.moveTo(x - a, yb - H * f);
    g.lineTo(x + a, yb - H * f);
  }
  for (const side of [-1, 1]) {
    for (const f of [0.13]) {
      g.moveTo(x + side * w * f, armY - a);
      g.lineTo(x + side * w * f, armY + a);
    }
  }
  g.stroke();
  path();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.strokeStyle = dark;
  g.lineWidth = lw;
  g.stroke();
  const anti = anticodon(codon);
  for (let i = 0; i < 3; i++) {
    drawNucleotide(g, v.th, anti[i] as 'A', x + (i - 1) * q.pitch, yb, { pitch: q.pitch, height: q.h, dir: 1, backbone: mixColor(color, '#000000', 0.45) });
  }
  // Richtung des Anticodons: antiparallel zum Codon
  const s = Math.max(10, q.pitch * 0.38);
  label(v, '3′', x - w * 0.34, yb - s * 1.1, { size: s, weight: 800, align: 'center', color: '#ffffff' });
  label(v, '5′', x + w * 0.34, yb - s * 1.1, { size: s, weight: 800, align: 'center', color: '#ffffff' });
  g.restore();
}

/** Plätze der Kette: die jüngste Aminosäure sitzt an der tRNA, ältere schlängeln sich nach links oben */
function chainPath(q: Geo, x: number, y: number, n: number): { x: number; y: number }[] {
  const d = q.br * 1.86;
  const out = [{ x, y }];
  let cx = x;
  let cy = y;
  let dir = -1;
  for (let i = 1; i < n; i++) {
    if (i === 1) cy -= d;
    else if (cx + dir * d < q.left + q.br || cx + dir * d > q.right - q.br) {
      cy -= d;
      dir = -dir;
    } else cx += dir * d * 0.97;
    out.push({ x: cx, y: cy + (i > 1 ? Math.sin(i * 1.7) * q.br * 0.22 : 0) });
  }
  return out;
}

function chain(v: BioView, q: Geo, aas: AminoCode[], x: number, y: number, hidden: boolean, alpha = 1, ends = true): void {
  const n = aas.length;
  if (!n) return;
  const pts = chainPath(q, x, y, n);
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = Math.max(3, q.br * 0.3);
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.stroke();
  for (let i = n - 1; i >= 0; i--) bead(v, pts[i]!.x, pts[i]!.y, q.br, aas[n - 1 - i]!, hidden);
  if (ends && n > 1) {
    const old = pts[n - 1]!;
    label(v, T(v, 'Amino-Ende', 'amino end'), Math.max(q.left + 34, Math.min(q.right - 34, old.x)), old.y - q.br - 9, { size: 11, align: 'center', color: v.th.muted, halo: true });
    const beside = pts[0]!.x + q.br + 90 < q.right;
    label(v, T(v, 'Carboxyl-Ende', 'carboxyl end'), beside ? pts[0]!.x + q.br + 6 : pts[0]!.x, beside ? pts[0]!.y : pts[0]!.y + q.br + 10, { size: 11, color: v.th.muted, halo: true, align: beside ? 'left' : 'center' });
  }
  g.restore();
}

function largeSubunit(v: BioView, q: Geo, dy: number, alpha: number, labels: boolean): void {
  if (alpha <= 0.01) return;
  const g = v.g;
  const c = riboColor(v);
  const w = q.cw * 3.5;
  const x = q.cx - w / 2;
  const bottom = q.ym - q.h * 0.4 + dy;
  const top = tipY(q) - q.cw * 0.28 + dy;
  const H = bottom - top;
  g.save();
  g.globalAlpha *= alpha;
  g.beginPath();
  g.moveTo(x + w * 0.04, bottom);
  g.bezierCurveTo(x - w * 0.08, bottom - H * 0.55, x + w * 0.08, top + H * 0.02, x + w * 0.34, top + H * 0.02);
  g.bezierCurveTo(x + w * 0.46, top - H * 0.1, x + w * 0.66, top - H * 0.07, x + w * 0.74, top + H * 0.04);
  g.bezierCurveTo(x + w * 0.96, top + H * 0.08, x + w * 1.08, bottom - H * 0.5, x + w * 0.96, bottom);
  g.closePath();
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 18;
  g.shadowOffsetY = 6;
  g.fillStyle = glossy(v, c, q.cx, top + H * 0.45, w * 0.55);
  g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = mixColor(c, '#000000', 0.35);
  g.lineWidth = 2;
  g.stroke();
  // aufgeschnittener Innenraum mit den drei Bindungsstellen
  const names = ['E', 'P', 'A'];
  const sTop = top + H * 0.16;
  for (let i = 0; i < 3; i++) {
    const sx = q.cx + (i - 1) * q.cw;
    roundRect(g, sx - q.cw * 0.47, sTop, q.cw * 0.94, bottom - sTop, q.cw * 0.22);
    g.fillStyle = withAlpha(v.th.dark ? '#000000' : '#5b3a1e', v.th.dark ? 0.3 : 0.14);
    g.fill();
    if (labels) label(v, names[i]!, sx - q.cw * 0.33, sTop + Math.max(11, q.cw * 0.14), { size: Math.max(13, q.cw * 0.17), weight: 800, align: 'center', color: withAlpha(v.th.text, 0.75) });
  }
  g.restore();
}

function smallSubunit(v: BioView, q: Geo, dy: number, dx: number, alpha: number): void {
  if (alpha <= 0.01) return;
  const g = v.g;
  const c = mixColor(riboColor(v), bioColors(v.th).mitochondrion, 0.18);
  const w = q.cw * 3.3;
  const x = q.cx - w / 2 + dx;
  const top = q.ym - q.h * 0.5 + dy;
  const H = q.cw * 0.72;
  g.save();
  g.globalAlpha *= alpha;
  g.beginPath();
  g.moveTo(x, top + H * 0.2);
  g.bezierCurveTo(x + w * 0.06, top - H * 0.08, x + w * 0.3, top + H * 0.08, x + w * 0.5, top);
  g.bezierCurveTo(x + w * 0.72, top - H * 0.08, x + w * 0.98, top, x + w, top + H * 0.26);
  g.bezierCurveTo(x + w * 1.02, top + H * 0.86, x + w * 0.74, top + H * 1.04, x + w * 0.5, top + H * 0.96);
  g.bezierCurveTo(x + w * 0.22, top + H * 1.08, x - w * 0.03, top + H * 0.8, x, top + H * 0.2);
  g.closePath();
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 16;
  g.shadowOffsetY = 7;
  g.fillStyle = glossy(v, c, q.cx + dx, top + H * 0.3, w * 0.55);
  g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = mixColor(c, '#000000', 0.35);
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}

function mrnaStrand(v: BioView, q: Geo, gene: Gene, pos: number): void {
  const g = v.g;
  const start = Math.max(0, gene.start);
  /** linker Rand der Base i */
  const xOf = (i: number): number => q.cx + ((i - start) / 3 - pos) * q.cw - q.cw / 2 + q.pitch / 2;
  const n = gene.mrna.length;
  const x0 = xOf(0) - q.pitch * 1.4;
  const x1 = xOf(n - 1) + q.pitch * 1.4;
  g.save();
  g.lineCap = 'round';
  g.strokeStyle = v.th.series[4]!;
  g.lineWidth = Math.max(5, q.pitch * 0.24);
  g.beginPath();
  g.moveTo(Math.max(q.left, x0), q.ym);
  g.lineTo(Math.min(q.right, x1), q.ym);
  g.stroke();
  for (let i = 0; i < n; i++) {
    const x = xOf(i);
    if (x < q.left + q.pitch * 0.4 || x > q.right - q.pitch * 0.4) continue;
    drawNucleotide(g, v.th, gene.mrna[i] as 'A', x, q.ym, { pitch: q.pitch, height: q.h, dir: -1, backbone: v.th.series[4]! });
  }
  // Klammern unter den Codons
  codonsOf(gene.mrna, start).forEach((_, i) => {
    const x = q.cx + (i - pos) * q.cw;
    if (x - q.cw / 2 < q.left || x + q.cw / 2 > q.right) return;
    g.strokeStyle = withAlpha(v.th.text, 0.45);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x - q.cw * 0.44, q.ym + q.pitch * 0.34);
    g.lineTo(x - q.cw * 0.44, q.ym + q.pitch * 0.55);
    g.lineTo(x + q.cw * 0.44, q.ym + q.pitch * 0.55);
    g.lineTo(x + q.cw * 0.44, q.ym + q.pitch * 0.34);
    g.stroke();
  });
  g.restore();
  // Enden nur, wenn sie im Bild liegen
  if (x0 - 10 > q.left + 6) end(v, x0 - 10, q.ym, true);
  if (x1 + 10 < q.right - 6) end(v, x1 + 10, q.ym, false);
}

function release(v: BioView, q: Geo, x: number, dy: number, alpha: number): void {
  if (alpha <= 0.01) return;
  const g = v.g;
  const c = v.th.series[1]!;
  const yb = q.ym - q.h * 1.15 + dy;
  const H = q.th * 0.82;
  const w = q.cw * 0.82;
  g.save();
  g.globalAlpha *= alpha;
  roundRect(g, x - w / 2, yb - H, w, H, w * 0.34);
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 10;
  g.shadowOffsetY = 4;
  g.fillStyle = glossy(v, c, x, yb - H / 2, H * 0.7);
  g.fill();
  g.shadowColor = 'transparent';
  const size = Math.max(9.5, q.cw * 0.108);
  label(v, T(v, 'Freisetzungs-', 'release'), x, yb - H / 2 - size * 0.6, { size, weight: 700, align: 'center', color: '#ffffff' });
  label(v, T(v, 'faktor', 'factor'), x, yb - H / 2 + size * 0.6, { size, weight: 700, align: 'center', color: '#ffffff' });
  g.restore();
}

const tColor = (v: BioView, i: number): string => mixColor(v.th.series[[0, 5, 2, 4][i % 4]!]!, v.th.dark ? '#1a2230' : '#ffffff', 0.12);

/** Beschreibung des laufenden Schritts */
export function riboText(v: BioView, s: RiboState, gene: Gene, hidden: boolean): { title: string; text: string } {
  if (gene.start < 0) return { title: T(v, 'Kein Startcodon', 'No start codon'), text: T(v, 'Auf dieser mRNA steht kein AUG. Das Ribosom beginnt nicht mit der Übersetzung.', 'There is no AUG on this mRNA. The ribosome does not start translating.') };
  const codons = codonsOf(gene.mrna, gene.start);
  const name = (i: number): string => (hidden ? T(v, 'seine Aminosäure', 'its amino acid') : AMINO_ACIDS[gene.chain[i]!][v.lang]);
  const c = codons[s.k] ?? '';
  switch (s.phase) {
    case 'init':
      return {
        title: T(v, 'Start', 'Initiation'),
        text: T(v, `Die kleine Untereinheit bindet an die mRNA. Die Start-tRNA mit ${hidden ? 'ihrer Aminosäure' : 'Methionin'} setzt sich in der P-Stelle an das Codon AUG, dann folgt die große Untereinheit.`, `The small subunit binds to the mRNA. The initiator tRNA with ${hidden ? 'its amino acid' : 'methionine'} pairs with the codon AUG in the P site, then the large subunit joins.`),
      };
    case 'arrive':
      return { title: T(v, 'Neue tRNA in der A-Stelle', 'New tRNA enters the A site'), text: T(v, `Zum Codon ${c} passt das Anticodon 3′-${anticodon(c)}-5′. Die tRNA bringt ${hidden ? 'ihre Aminosäure' : name(s.k)} mit.`, `Codon ${c} is matched by the anticodon 3′-${anticodon(c)}-5′. The tRNA brings ${name(s.k)}.`) };
    case 'bond':
      return { title: T(v, 'Peptidbindung', 'Peptide bond'), text: T(v, 'Die Kette löst sich von der tRNA in der P-Stelle und wird mit der Aminosäure in der A-Stelle verbunden. Sie wächst am Carboxyl-Ende.', 'The chain leaves the tRNA in the P site and is joined to the amino acid in the A site. It grows at the carboxyl end.') };
    case 'move':
      return { title: T(v, 'Weiterrücken', 'Translocation'), text: T(v, 'Das Ribosom rückt um ein Codon zum 3′-Ende. Die leere tRNA kommt in die E-Stelle, die tRNA mit der Kette in die P-Stelle.', 'The ribosome moves one codon towards the 3′ end. The empty tRNA reaches the E site, the tRNA with the chain the P site.') };
    case 'term':
      return { title: T(v, 'Stopp', 'Termination'), text: T(v, `In der A-Stelle liegt das Stoppcodon ${c}. Dafür gibt es keine tRNA: Ein Freisetzungsfaktor bindet, die Kette wird frei und das Ribosom zerfällt in seine Untereinheiten.`, `The stop codon ${c} is in the A site. No tRNA matches it: a release factor binds, the chain is released and the ribosome splits into its subunits.`) };
    default:
      return { title: T(v, 'Ende ohne Stoppcodon', 'End without stop codon'), text: T(v, 'Die mRNA endet, ohne dass ein Stoppcodon kommt. Die Kette wird hier nicht regulär freigesetzt.', 'The mRNA ends before any stop codon. The chain is not released in the regular way.') };
  }
}

function overview(v: BioView, r: Rect, s: TranslationState, st: RiboState): void {
  const codons = codonsOf(s.gene.mrna, s.gene.start);
  const bw = Math.min(62, r.w / Math.max(1, codons.length));
  const x0 = r.x + (r.w - bw * codons.length) / 2;
  const n = s.gene.chain.length;
  const steps = riboSteps(n, s.gene.stopped);
  codons.forEach((c, i) => {
    const x = x0 + i * bw;
    const cur = i === Math.round(st.pos);
    const done = i < st.length;
    const coding = i < n;
    roundRect(v.g, x + 1.5, r.y, bw - 3, r.h, 6);
    v.g.fillStyle = cur ? withAlpha(v.th.series[4]!, v.th.dark ? 0.35 : 0.2) : withAlpha(v.th.text, v.th.dark ? 0.07 : 0.04);
    v.g.fill();
    fitLabel(v, c, x + bw / 2, r.y + r.h * 0.3, bw - 6, 12, { align: 'center', weight: 700 });
    const stop = s.gene.stopped && i === n;
    const under = coding ? (done ? (s.hidden ? '?' : aaShort(s.gene.chain[i]!)) : '·') : stop ? (s.hidden ? '?' : T(v, 'Stopp', 'stop')) : '';
    fitLabel(v, under, x + bw / 2, r.y + r.h * 0.73, bw - 5, 12, { align: 'center', color: v.th.muted });
    if (i <= n && (coding || stop)) {
      // Sprung zu diesem Codon: tRNA ist gerade angekommen
      const at = i === 0 ? steps[1]! : i < n ? steps[2 + (i - 1) * 3]! : steps[steps.length - 3]!;
      v.hit(`t:${at}`, { x, y: r.y, w: bw, h: r.h }, `${T(v, 'Codon', 'codon')} ${i + 1}: ${c}`);
    }
  });
}

export function drawTranslationView(v: BioView, r: Rect, s: TranslationState): void {
  const c: Rect = { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 20 };
  const accent = v.th.series[4]!;
  card(v, c, accent);
  let y = cardTitle(v, c, T(v, 'Translation im Zellplasma', 'Translation in the cytoplasm'), accent, T(v, 'Translation', 'Translation'));
  const gene = s.gene;
  const n = gene.chain.length;
  const st = riboState(s.t, n || 1, gene.stopped);
  const info = riboText(v, st, gene, s.hidden);
  const narrow = c.w < 560;
  label(v, info.title, c.x + 16, y + 6, { size: 14.5, weight: 700, color: accent });
  paragraph(v, info.text, c.x + 16, y + 18, c.w - 32, { size: 13.5, maxH: narrow ? 92 : 40 });
  y += narrow ? 116 : 64;

  const stripH = 40;
  const bottom = c.y + c.h - stripH - 16;
  const availH = bottom - y;
  const cw = Math.max(62, Math.min(132, c.w / 3.65, availH / 3.45));
  const pitch = cw / 3;
  const q: Geo = {
    cx: c.x + c.w / 2,
    ym: 0,
    cw,
    pitch,
    h: pitch * 0.72,
    th: cw * 1.12,
    br: Math.max(12, Math.min(21, cw * 0.165)),
    left: c.x + 6,
    right: c.x + c.w - 6,
    top: y,
  };
  // Ribosom im unteren Teil; darüber bleibt Platz für die Kette
  q.ym = bottom - cw * 0.8 - Math.max(0, (availH - cw * 3.9) * 0.35);
  const g = v.g;
  if (gene.start < 0) {
    // ohne Startcodon: nur die mRNA, kein Ribosom
    roundRect(g, c.x + 8, y, c.w - 16, bottom - y, 14);
    g.fillStyle = withAlpha(bioColors(v.th).cytoplasm, 0.75);
    g.fill();
    g.save();
    g.clip();
    q.ym = (y + bottom) / 2;
    mrnaStrand(v, q, gene, (gene.mrna.length / 3 - 1) / 2);
    g.restore();
    return;
  }
  g.save();
  g.beginPath();
  g.rect(c.x + 2, y - 4, c.w - 4, bottom - y + 8);
  g.clip();
  // Zellplasma
  roundRect(g, c.x + 8, y, c.w - 16, bottom - y, 14);
  g.fillStyle = withAlpha(bioColors(v.th).cytoplasm, 0.75);
  g.fill();

  const codons = codonsOf(gene.mrna, gene.start);
  const slotX = (i: number): number => q.cx + (i - st.pos) * q.cw;
  const tip = tipY(q);
  const away = q.cw * 1.6;
  const init = st.phase === 'init' ? st.p : 1;
  const term = st.phase === 'term' ? st.p : 0;
  const split = ease.inOutCubic(Math.max(0, (term - 0.68) / 0.32));
  const inSmall = ease.outCubic(Math.min(1, init / 0.3));
  const inLarge = ease.outCubic(Math.max(0, Math.min(1, (init - 0.62) / 0.38)));

  largeSubunit(v, { ...q, cx: q.cx - split * q.cw * 2.2 }, (1 - inLarge) * -away * 0.7 - split * q.cw * 0.2, Math.min(1, inLarge * 1.5) * (1 - split * 0.4), inLarge > 0.9 && split < 0.1);
  smallSubunit(v, q, split * q.cw * 0.12, (1 - inSmall) * -q.cw + split * q.cw * 2.2, inSmall * (1 - split * 0.4));
  mrnaStrand(v, q, gene, st.pos);

  // tRNAs
  if (st.phase === 'init') {
    const a = ease.outCubic(Math.max(0, Math.min(1, (init - 0.3) / 0.35)));
    const dy = (1 - a) * -q.cw * 1.4;
    if (a > 0) {
      trna(v, q, slotX(0), dy, codons[0]!, tColor(v, 0), a);
      chain(v, q, gene.chain.slice(0, 1), slotX(0), tip + dy - q.br * 0.7, s.hidden, a, false);
    }
  } else if (st.phase === 'arrive' || st.phase === 'bond') {
    const k = st.k;
    // leere tRNA verlässt die E-Stelle
    if (st.phase === 'arrive' && k >= 2) {
      const out = ease.inOutCubic(Math.min(1, st.p / 0.55));
      trna(v, q, slotX(k - 2) - out * q.cw * 0.9, -out * q.cw * 1.1, codons[k - 2]!, tColor(v, k - 2), 1 - out);
    }
    trna(v, q, slotX(k - 1), 0, codons[k - 1]!, tColor(v, k - 1));
    const a = st.phase === 'arrive' ? ease.outCubic(st.p) : 1;
    const ax = slotX(k) + (1 - a) * Math.min(q.cw * 1.3, q.right - slotX(k) - q.cw * 0.5);
    const ay = (1 - a) * -q.cw * 0.8;
    trna(v, q, ax, ay, codons[k]!, tColor(v, k));
    const newY = tip + ay - q.br * 0.7;
    if (st.phase === 'arrive') {
      chain(v, q, gene.chain.slice(0, k), slotX(k - 1), tip - q.br * 0.7, s.hidden);
      bead(v, ax, newY, q.br, gene.chain[k]!, s.hidden);
    } else {
      // die Kette wechselt von P auf die Aminosäure in A
      const m = ease.inOutCubic(st.p);
      const fromX = slotX(k - 1);
      const fromY = tip - q.br * 0.7;
      const toX = slotX(k);
      const toY = newY - q.br * 1.86;
      const hx = fromX + (toX - fromX) * m;
      const hy = fromY + (toY - fromY) * m - Math.sin(m * Math.PI) * q.br;
      if (m > 0.98) chain(v, q, gene.chain.slice(0, k + 1), slotX(k), newY, s.hidden);
      else {
        chain(v, q, gene.chain.slice(0, k), hx, hy, s.hidden, 1, false);
        bead(v, ax, newY, q.br, gene.chain[k]!, s.hidden);
      }
    }
  } else if (st.phase === 'move') {
    const k = st.k;
    // tRNAs bleiben an ihren Codons; das Ribosom gleitet über sie hinweg
    trna(v, q, slotX(k - 1), 0, codons[k - 1]!, tColor(v, k - 1));
    trna(v, q, slotX(k), 0, codons[k]!, tColor(v, k));
    chain(v, q, gene.chain.slice(0, k + 1), slotX(k), tip - q.br * 0.7, s.hidden);
  } else {
    const k = st.k - 1;
    const off = ease.inOutCubic(Math.max(0, Math.min(1, (term - 0.36) / 0.3)));
    if (n >= 2) {
      const out = st.phase === 'term' ? ease.inOutCubic(Math.min(1, term / 0.3)) : st.p;
      trna(v, q, slotX(k - 1) - out * q.cw * 0.9, -out * q.cw * 1.1, codons[k - 1]!, tColor(v, k - 1), 1 - out);
    }
    trna(v, q, slotX(k), split * -q.cw * 0.3, codons[k]!, tColor(v, k), 1 - split);
    if (st.phase === 'term') {
      const a = ease.outCubic(Math.min(1, term / 0.32));
      release(v, q, slotX(k + 1) + (1 - a) * q.cw * 1.2, (1 - a) * -q.cw * 1.4 - split * q.cw * 0.6, a * (1 - split));
    }
    // fertige Kette steigt auf
    const lift = off * q.cw * 0.45;
    const high = Math.max(q.top + q.br * 3, tip - q.br * 0.7 - lift);
    // nach dem Zerfall schwebt die Kette gut sichtbar in der Mitte
    const attach = slotX(k) + off * q.cw * 0.45;
    chain(v, q, gene.chain, attach + (q.cx + q.cw * 0.6 - attach) * split, high + (q.ym - q.cw * 1.25 - high) * split, s.hidden);
  }
  g.restore();
  if (st.phase === 'move' || st.phase === 'arrive') {
    label(v, T(v, 'Ribosom wandert → 3′', 'ribosome moves → 3′'), c.x + c.w - 18, bottom - 10, { size: 11.5, align: 'right', color: v.th.muted, halo: true });
  }
  overview(v, { x: c.x + 10, y: bottom + 8, w: c.w - 20, h: stripH }, s, st);
}
