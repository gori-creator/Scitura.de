/**
 * Ansicht „Mutation“: eine Base tauschen, einfügen oder entfernen, Original und
 * Folge untereinander, Beurteilung aus der Rechnung.
 */
import { drawImageFit, mixColor, roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { AMINO_ACIDS, baseColor, bioColors, card, cardTitle, label, paragraph, templateOf, T, type AminoCode, type BioView, type RnaBase } from '../../../sim-core/bio';
import { aaColor, chip, fitLabel, glossy } from './common';
import { assess, HBB_MRNA, mutate, SICKLE_POS, type Assessment, type MutKind, type Mutation } from './model';

export interface MutationState {
  mrna: string;
  gene: 'hbb' | 'bsp';
  kind: MutKind;
  /** ab 0 */
  pos: number;
  base: RnaBase;
  hidden: boolean;
}

const KIND_NAME: Record<MutKind, [string, string]> = {
  tausch: ['Base tauschen', 'substitute'],
  ein: ['1 einfügen', 'insert 1'],
  weg: ['1 entfernen', 'delete 1'],
  ein3: ['3 einfügen', 'insert 3'],
  weg3: ['3 entfernen', 'delete 3'],
};

export function verdictText(v: BioView, a: Assessment, m: Mutation, mrna: string): { title: string; text: string; tone: number } {
  const aa = (c: AminoCode | undefined): string => (c ? AMINO_ACIDS[c][v.lang] : T(v, 'keine', 'none'));
  const n = a.first;
  switch (a.verdict) {
    case 'gleich':
      return { title: T(v, 'Keine Änderung', 'No change'), text: T(v, 'Die Basenfolge ist dieselbe wie vorher. Wähle eine andere Base.', 'The base sequence is the same as before. Choose another base.'), tone: 2 };
    case 'stumm':
      return { title: T(v, 'Stumme Mutation', 'Silent mutation'), text: T(v, 'Das Codon ändert sich, bedeutet aber dasselbe wie vorher. Das Protein bleibt gleich.', 'The codon changes but has the same meaning as before. The protein stays the same.'), tone: 2 };
    case 'ohneFolge':
      return { title: T(v, 'Ohne Folge für das Protein', 'No effect on the protein'), text: T(v, 'Die Aminosäurekette, die hier entsteht, bleibt gleich.', 'The amino acid chain made here stays the same.'), tone: 2 };
    case 'tausch':
      return { title: T(v, 'Aminosäure ausgetauscht', 'Amino acid exchanged'), text: T(v, `An Stelle ${n + 1} (mit Start gezählt) steht jetzt ${aa(a.after.chain[n])} statt ${aa(a.before.chain[n])}. Ob das Protein noch funktioniert, hängt von der Stelle ab.`, `Position ${n + 1} (counting the start) now has ${aa(a.after.chain[n])} instead of ${aa(a.before.chain[n])}. Whether the protein still works depends on the position.`), tone: 3 };
    case 'stopp':
      return { title: T(v, 'Vorzeitiger Stopp', 'Premature stop'), text: T(v, `Ein Stoppcodon steht zu früh: Die Kette hat nur ${a.after.chain.length} statt ${a.before.stopped ? '' : 'mindestens '}${a.before.chain.length} Aminosäuren.`, `A stop codon comes too early: the chain has only ${a.after.chain.length} instead of ${a.before.stopped ? '' : 'at least '}${a.before.chain.length} amino acids.`), tone: 1 };
    case 'stoppVerlust':
      return { title: T(v, 'Stoppcodon verloren', 'Stop codon lost'), text: a.after.stopped ? T(v, 'Das Ribosom liest über die alte Stelle hinaus bis zum nächsten Stoppcodon: Die Kette wird länger.', 'The ribosome reads past the old position to the next stop codon: the chain gets longer.') : T(v, 'Das Ribosom liest über die alte Stelle hinaus. Im gezeigten Stück folgt kein weiteres Stoppcodon.', 'The ribosome reads past the old position. No further stop codon follows in the piece shown.'), tone: 1 };
    case 'raster':
      return { title: T(v, 'Leserasterverschiebung', 'Frameshift'), text: T(v, `${m.delta > 0 ? 'Eine eingefügte' : 'Eine fehlende'} Base verschiebt die Dreiergruppen: Ab hier werden alle Codons anders gelesen.${a.after.stopped && a.after.chain.length < a.before.chain.length ? ' Dabei entsteht früh ein Stoppcodon.' : ''}`, `${m.delta > 0 ? 'One inserted' : 'One missing'} base shifts the groups of three: from here on all codons are read differently.${a.after.stopped && a.after.chain.length < a.before.chain.length ? ' An early stop codon appears.' : ''}`), tone: 1 };
    case 'mehr':
      return { title: T(v, 'Kette länger', 'Chain longer'), text: T(v, `Das Leseraster bleibt erhalten. Die Kette hat ${a.after.chain.length} statt ${a.before.chain.length} Aminosäuren.`, `The reading frame is kept. The chain has ${a.after.chain.length} instead of ${a.before.chain.length} amino acids.`), tone: 3 };
    case 'weniger':
      return { title: T(v, 'Kette kürzer', 'Chain shorter'), text: T(v, `Das Leseraster bleibt erhalten. Die Kette hat ${a.after.chain.length} statt ${a.before.chain.length} Aminosäuren.`, `The reading frame is kept. The chain has ${a.after.chain.length} instead of ${a.before.chain.length} amino acids.`), tone: 3 };
    case 'startVerlust':
      return {
        title: T(v, 'Startcodon verloren', 'Start codon lost'),
        text: a.after.start < 0 ? T(v, 'Es gibt kein AUG mehr: Die Übersetzung beginnt nicht, es entsteht kein Protein.', 'There is no AUG left: translation does not start and no protein is made.') : T(v, 'Am alten Startcodon beginnt die Übersetzung nicht mehr. Erst ein späteres AUG kann dienen: Es entsteht eine andere Kette.', 'Translation no longer starts at the old start codon. Only a later AUG can be used: a different chain is made.'),
        tone: 1,
      };
    case 'neuStart':
      return { title: T(v, 'Neues Startcodon', 'New start codon'), text: T(v, 'Weiter vorn ist ein AUG entstanden. Die Übersetzung beginnt dort, die Kette ändert sich.', 'An AUG has appeared further upstream. Translation starts there and the chain changes.'), tone: 1 };
    default:
      return { title: T(v, 'Kein Startcodon', 'No start codon'), text: T(v, `Schon die ursprüngliche mRNA ${mrna.slice(0, 9)} … hat kein AUG: Es entsteht kein Protein.`, `Even the original mRNA ${mrna.slice(0, 9)} … has no AUG: no protein is made.`), tone: 1 };
  }
}

interface RowOpts {
  mutated: boolean;
  m: Mutation;
  a: Assessment;
}

/** Platz der Basen in Zeilen: Codons ab Start, davor und danach Restgruppen */
function groups(mrna: string, start: number): { from: number; len: number; codon: boolean }[] {
  const out: { from: number; len: number; codon: boolean }[] = [];
  const s = Math.max(0, start);
  if (s % 3) out.push({ from: 0, len: s % 3, codon: false });
  for (let i = s % 3; i < mrna.length; i += 3) out.push({ from: i, len: Math.min(3, mrna.length - i), codon: i >= s && i + 3 <= mrna.length });
  return out;
}

function sequence(v: BioView, r: Rect, mrna: string, s: MutationState, o: RowOpts, cols: number, cw: number): number {
  const ROW = cw < 50 ? 62 : 70;
  const g = v.g;
  const t = o.mutated ? o.a.after : o.a.before;
  const list = groups(mrna, t.start);
  const bw = Math.min(19, (cw - 6) / 3);
  const hbb = s.gene === 'hbb';
  let stopped = false;
  list.forEach((grp, k) => {
    const x = r.x + (k % cols) * cw;
    const y = r.y + Math.floor(k / cols) * ROW;
    const idx = t.start >= 0 && grp.from >= t.start ? (grp.from - t.start) / 3 : -1;
    const aa = idx >= 0 && grp.codon ? t.chain[idx] : undefined;
    const isStop = !stopped && t.stopped && idx === t.chain.length;
    if (isStop) stopped = true;
    const differs = o.mutated && !s.hidden && idx >= 0 && idx < Math.max(t.chain.length, o.a.before.chain.length) && o.a.before.chain[idx] !== t.chain[idx];
    roundRect(g, x + 1, y - 2, cw - 4, ROW - 6, 8);
    g.fillStyle = differs ? withAlpha(v.th.series[1]!, v.th.dark ? 0.25 : 0.13) : withAlpha(v.th.text, grp.codon ? (v.th.dark ? 0.07 : 0.04) : 0);
    g.fill();
    const x0 = x + (cw - 2 - bw * grp.len) / 2;
    // codogener Strang der DNA
    fitLabel(v, templateOf(mrna.slice(grp.from, grp.from + grp.len)), x + cw / 2 - 1, y + 7, cw - 8, 10.5, { align: 'center', color: v.th.muted });
    for (let j = 0; j < grp.len; j++) {
      const i = grp.from + j;
      const b = mrna[i] as RnaBase;
      const col = baseColor(v.th, b);
      const bx = x0 + j * bw;
      roundRect(g, bx + 0.8, y + 15, bw - 1.6, 22, 4);
      g.fillStyle = col;
      g.fill();
      label(v, b, bx + bw / 2, y + 26.5, { size: Math.min(13.5, bw * 0.8), weight: 800, align: 'center', color: textOn(col, v.th) });
      const hit = o.mutated
        ? s.kind === 'tausch'
          ? i === o.m.pos
          : (s.kind === 'ein' || s.kind === 'ein3') && i >= o.m.pos && i < o.m.pos + o.m.delta
        : s.kind === 'weg' || s.kind === 'weg3'
          ? i >= o.m.pos && i < o.m.pos - o.m.delta
          : i === o.m.pos;
      if (hit) {
        g.strokeStyle = v.th.text;
        g.lineWidth = 2.5;
        roundRect(g, bx - 0.2, y + 13.5, bw + 0.4, 25, 5);
        g.stroke();
      }
      if (!o.mutated) v.hit(`pos:${i}`, { x: bx, y: y + 12, w: bw, h: 30 }, `${T(v, 'Base', 'base')} ${i + 1}: ${b}`);
    }
    const hide = s.hidden && o.mutated;
    if (aa || isStop) {
      const col = hide ? v.th.muted : aa ? aaColor(v, aa) : v.th.series[1]!;
      roundRect(g, x + 4, y + 41, cw - 10, 18, 9);
      g.fillStyle = mixColor(col, v.th.bg, hide ? 0.7 : 0.1);
      g.fill();
      const name = hide ? '?' : aa ? AMINO_ACIDS[aa].short : T(v, 'Stopp', 'stop');
      // β-Globin: Nummer ohne das Start-Methionin
      const num = hbb && aa && !hide && idx > 0 ? `${idx} ` : '';
      fitLabel(v, `${num}${name}`, x + cw / 2 - 1, y + 50.5, cw - 12, 12, { align: 'center', weight: 700, color: hide ? v.th.text : textOn(col, v.th) });
    }
  });
  return Math.ceil(list.length / cols) * ROW;
}

/** rotes Blutkörperchen: rund (Scheibe mit Delle) oder sichelförmig; Foto, sonst gezeichnet */
function bloodCell(v: BioView, x: number, y: number, rad: number, sickle: boolean): void {
  const g = v.g;
  const img = v.image(sickle ? 'cellSickle' : 'cellRound');
  if (img) {
    // Zellen füllen das quadratische Foto bis auf einen schmalen Rand
    const s = rad * (sickle ? 2.5 : 2.2);
    drawImageFit(g, img, { x: x - s / 2, y: y - s / 2, w: s, h: s });
    return;
  }
  const red = mixColor(bioColors(v.th).mitochondrion, '#b00000', 0.45);
  g.save();
  g.beginPath();
  if (sickle) {
    g.moveTo(x - rad * 1.25, y + rad * 0.35);
    g.quadraticCurveTo(x, y - rad * 1.55, x + rad * 1.25, y + rad * 0.45);
    g.quadraticCurveTo(x, y - rad * 0.35, x - rad * 1.25, y + rad * 0.35);
  } else g.ellipse(x, y, rad, rad * 0.9, 0, 0, Math.PI * 2);
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 6;
  g.shadowOffsetY = 2;
  g.fillStyle = glossy(v, red, x, y, rad);
  g.fill();
  g.shadowColor = 'transparent';
  if (!sickle) {
    g.beginPath();
    g.ellipse(x, y, rad * 0.46, rad * 0.4, 0, 0, Math.PI * 2);
    g.fillStyle = withAlpha('#000000', 0.18);
    g.fill();
  }
  g.restore();
}

export function drawMutationView(v: BioView, r: Rect, s: MutationState): void {
  const c: Rect = { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 20 };
  const accent = v.th.series[3]!;
  card(v, c, accent);
  let y = cardTitle(v, c, s.gene === 'hbb' ? T(v, 'Mutation im Gen für β-Globin (Anfang)', 'Mutation in the β-globin gene (start)') : T(v, 'Mutation im eigenen Gen', 'Mutation in your own gene'), accent, T(v, 'Mutation', 'Mutation'));
  const x = c.x + 14;
  const w = c.w - 28;
  const narrow = c.w < 560;
  const m = mutate(s.mrna, s.kind, s.pos, s.base);
  const a = assess(s.mrna, m);

  // Knöpfe: Art der Mutation, neue Base, Gen
  const kinds = Object.keys(KIND_NAME) as MutKind[];
  const perRow = narrow ? 3 : 5;
  const kw = narrow ? (w - 2 * 6) / 3 : Math.min(108, (w - 210 - 4 * 6) / 5);
  kinds.forEach((k, i) => chip(v, { x: x + (i % perRow) * (kw + 6), y: y + Math.floor(i / perRow) * 34, w: kw, h: 29 }, KIND_NAME[k][v.lang === 'de' ? 0 : 1], `kind:${k}`, s.kind === k, accent, undefined, 12.5));
  const needsBase = s.kind === 'tausch' || s.kind === 'ein' || s.kind === 'ein3';
  const bx = narrow ? x : x + 5 * (kw + 6) + 14;
  const byy = narrow ? y + 68 : y;
  if (needsBase) (['A', 'C', 'G', 'U'] as const).forEach((b, i) => chip(v, { x: bx + i * 40, y: byy, w: 34, h: 29 }, b, `nb:${b}`, s.base === b, baseColor(v.th, b), `${T(v, 'neue Base', 'new base')} ${b}`, 14));
  y += narrow ? 106 : 40;

  const cols = narrow ? 6 : Math.max(3, Math.min(12, Math.floor(w / 56)));
  const cw = Math.min(66, w / cols);
  label(v, T(v, 'Original – tippe eine Base an', 'Original – tap a base'), x, y + 6, { size: 12.5, weight: 700 });
  if (!narrow) label(v, T(v, 'oben codogene DNA (3′→5′), darunter mRNA (5′→3′)', 'top: template DNA (3′→5′), below: mRNA (5′→3′)'), x + w, y + 6, { size: 11.5, align: 'right', color: v.th.muted });
  y += 20;
  y += sequence(v, { x, y, w, h: 0 }, s.mrna, s, { mutated: false, m, a }, cols, cw);
  label(v, T(v, 'Nach der Mutation', 'After the mutation'), x, y + 8, { size: 12.5, weight: 700 });
  y += 22;
  y += sequence(v, { x, y, w, h: 0 }, m.mutated, s, { mutated: true, m, a }, cols, cw) + 6;

  // Beurteilung
  const bottom = c.y + c.h - 10;
  const box: Rect = { x: x - 4, y, w: w + 8, h: Math.max(60, Math.min(narrow ? 250 : 180, bottom - y)) };
  const sickle = s.gene === 'hbb' && s.mrna === HBB_MRNA && s.kind === 'tausch' && m.pos === SICKLE_POS && s.base === 'U';
  const info = verdictText(v, a, m, s.mrna);
  const col = s.hidden ? v.th.muted : v.th.series[info.tone]!;
  roundRect(v.g, box.x, box.y, box.w, box.h, 12);
  v.g.fillStyle = withAlpha(col, v.th.dark ? 0.16 : 0.09);
  v.g.fill();
  const tx = box.x + 12;
  let tw = box.w - 24;
  let ty = box.y + 16;
  const cells = sickle && !s.hidden && (!narrow || box.h > 180);
  if (cells && !narrow) tw -= 230;
  if (s.hidden) {
    paragraph(v, T(v, 'Beurteile selbst: stumm, Aminosäure getauscht, Stopp oder Leserasterverschiebung?', 'Judge for yourself: silent, amino acid exchanged, stop or frameshift?'), tx, box.y + 10, tw, { size: 14.5, weight: 600, maxH: box.h - 16 });
    return;
  }
  fitLabel(v, info.title, tx, ty, tw, 17, { weight: 750 });
  ty += 14;
  const text = sickle
    ? T(v, 'Sichelzell-Hämoglobin: Die 6. Aminosäure der β-Kette (ohne Start-Methionin gezählt) ist Valin statt Glutaminsäure (GAG → GUG). Bei Sauerstoffmangel können die Hämoglobine verkleben; die roten Blutkörperchen werden sichelförmig.', 'Sickle-cell haemoglobin: amino acid 6 of the β chain (not counting the start methionine) is valine instead of glutamic acid (GAG → GUG). When oxygen is low, the haemoglobin molecules can stick together and red blood cells become sickle-shaped.')
    : info.text;
  const cellsH = cells && narrow ? 62 : 0;
  ty += paragraph(v, text, tx, ty, tw, { size: 13.5, maxH: box.y + box.h - ty - cellsH - 6 });
  if (cells) {
    const cy = narrow ? box.y + box.h - 38 : box.y + box.h / 2 - 6;
    const x1 = narrow ? box.x + box.w * 0.3 : box.x + box.w - 180;
    const x2 = narrow ? box.x + box.w * 0.7 : box.x + box.w - 68;
    const rad = narrow ? 18 : 30;
    bloodCell(v, x1, cy, rad, false);
    bloodCell(v, x2, cy, rad, true);
    label(v, T(v, 'rund', 'round'), x1, cy + rad + 12, { size: 11.5, align: 'center', color: v.th.muted });
    label(v, T(v, 'sichelförmig', 'sickle-shaped'), x2, cy + rad + 12, { size: 11.5, align: 'center', color: v.th.muted });
  }
}
