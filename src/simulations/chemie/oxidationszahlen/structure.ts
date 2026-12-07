/**
 * Ansicht „Struktur“: Lewis-Formel mit allen Valenzelektronen als Punkten.
 * Mit „Elektronen zuordnen“ wandern die Bindungselektronen zum
 * elektronegativeren Partner (bei gleicher Elektronegativität je eins);
 * über jedem Atom steht dann seine Oxidationszahl. Dazu die Rechnung für
 * ein angetipptes Atom und eine Reihe verwandter Teilchen zum Wechseln.
 */
import { roundRect, subText, withAlpha } from '../../../sim-core';
import {
  bondElectronsTo,
  doubleBondSide,
  drawCircledCharge,
  drawDelta,
  electronSlots,
  elementBySymbol,
  fitMolecule,
  freeDirections,
  neighborAngles,
  moleculeLayout,
  oxidationText,
  partialCharges,
  type AtomOxidation,
  type Molecule,
} from '../../../sim-core/chem';
import { drawAnnotation, fmtFormula } from './formula-draw';
import { SERIES_NAME, STRUCTURES, structure, structureEntry, structureOxidation } from './model';
import type { OxStyle } from './rules';
import { card, ease, inBox, linesCard, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

export interface StructureSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  molId: string;
  /** Bindungselektronen zuordnen */
  split: boolean;
  /** Fortschritt der Zuordnung 0 … 1 */
  shift: number;
  selected: number;
  style: OxStyle;
  hide: boolean;
  adv: boolean;
  fmt: (v: number, d: number) => string;
}

export interface StructureHits {
  atoms: { index: number; box: Box }[];
  chips: { id: string; box: Box }[];
}

const EN = (el: string) => elementBySymbol(el)?.electronegativity ?? 0;

/** Farbe eines Atoms für seine Elektronen (gleiches Element → gleiche Farbe). */
function atomInk(t: Theme, el: string): string {
  const rc = roleColors(t);
  if (el === 'O') return rc.ox;
  if (el === 'H') return withAlpha(t.text, 0.75);
  if (el === 'N' || el === 'F' || el === 'Cl') return rc.red;
  return rc.electron;
}

export function drawStructureScene(g: CanvasRenderingContext2D, o: StructureSceneOptions): StructureHits {
  const { theme: t, lang, box, narrow } = o;
  const de = lang === 'de';
  const rc = roleColors(t);
  const hits: StructureHits = { atoms: [], chips: [] };
  const { mol, atoms: ox } = structureOxidation(o.molId);

  const chipH = narrow ? 116 : 80;
  const main: Box = narrow ? { x: box.x, y: box.y, w: box.w, h: box.h * 0.46 } : { x: box.x, y: box.y, w: box.w * 0.6 - 6, h: box.h - chipH - 8 };
  const side: Box = narrow ? { x: box.x, y: main.y + main.h + 8, w: box.w, h: box.h - main.h - chipH - 16 } : { x: box.x + box.w * 0.6 + 2, y: box.y, w: box.w * 0.4 - 2, h: box.h - chipH - 8 };
  const chips: Box = { x: box.x, y: box.y + box.h - chipH, w: box.w, h: chipH };

  card(g, t, main, rc.electron);
  subText(g, `${mol.name[lang]} (${molFormula(mol.formula)})`, main.x + 16, main.y + 22, { size: 14, family: t.font, weight: 700, color: t.text, align: 'left' });
  subText(
    g,
    o.split ? (de ? 'Bindungselektronen zugeordnet' : 'Bonding electrons assigned') : de ? 'Elektronen gemeinsam (δ: echte Verschiebung)' : 'Electrons shared (δ: real shift)',
    main.x + 16,
    main.y + 40,
    { size: 11.5, family: t.font, weight: 600, color: t.muted, align: 'left' },
  );
  const area: Box = { x: main.x + 16, y: main.y + 52, w: main.w - 32, h: main.h - 64 };
  const bond = fitMolecule(mol, 'lewis', area.w, area.h, narrow ? 92 : 118) * 0.92;
  const P = moleculeLayout(mol, { style: 'lewis', cx: area.x + area.w / 2, cy: area.y + area.h / 2, bond });
  drawLewisElectrons(g, t, mol, P, bond, o, ox, hits);

  /* --- Rechnung für das gewählte Atom ------------------------------ */
  const sel = Math.max(0, Math.min(mol.atoms.length - 1, o.selected));
  const a = mol.atoms[sel]!;
  const r = ox[sel]!;
  const lines: CardLine[] = [];
  const name = elementBySymbol(a.el)?.name[lang] ?? a.el;
  lines.push({ text: `Atom: ${name} (${a.el})`, head: true });
  lines.push({ text: de ? `Valenzelektronen des Atoms: ${r.valence}` : `Valence electrons of the atom: ${r.valence}` });
  if (r.nonbonding) lines.push({ text: de ? `Freie Elektronen: ${r.nonbonding}` : `Lone electrons: ${r.nonbonding}` });
  for (const b of mol.bonds) {
    if (b.a !== sel && b.b !== sel) continue;
    const other = mol.atoms[b.a === sel ? b.b : b.a]!;
    const mine = bondElectronsTo(a.el, other.el, b.order);
    const bondName = `${a.el}${b.order === 2 ? '=' : b.order === 3 ? '≡' : '–'}${other.el}`;
    const why = EN(a.el) === EN(other.el) ? (de ? 'gleiche EN: geteilt' : 'same EN: shared') : `EN ${o.fmt(EN(a.el), 2)} ${EN(a.el) > EN(other.el) ? '>' : '<'} ${o.fmt(EN(other.el), 2)}`;
    lines.push({ text: `${bondName}: ${mine} e⁻ (${why})`, color: mine > b.order ? rc.red : mine < b.order ? rc.ox : undefined });
  }
  const value = o.hide ? '?' : oxidationText(r.value, o.style);
  lines.push({ text: de ? 'Oxidationszahl = Valenzelektronen − zugeordnete' : 'Oxidation number = valence electrons − assigned', head: true });
  lines.push({ text: `${r.valence} − ${r.assigned} = ${o.hide ? '?' : r.value > 0 ? `+${r.value}` : r.value < 0 ? `−${-r.value}` : '0'}  →  ${value}`, bold: true, color: rc.unknown });
  if (o.adv) {
    const charge = a.charge ?? 0;
    const shared = mol.bonds.filter((b) => b.a === sel || b.b === sel).reduce((s, b) => s + b.order, 0);
    lines.push({
      text: de
        ? `Formalladung zum Vergleich: ${r.valence} − ${r.nonbonding} − ${shared} = ${charge > 0 ? '+' : charge < 0 ? '−' : ''}${Math.abs(charge)} (Bindungselektronen hälftig)`
        : `Formal charge for comparison: ${r.valence} − ${r.nonbonding} − ${shared} = ${charge > 0 ? '+' : charge < 0 ? '−' : ''}${Math.abs(charge)} (bonding electrons split evenly)`,
      color: t.muted,
    });
  }
  const sum = ox.reduce((s, x) => s + x.value, 0);
  lines.push({ text: de ? 'Probe' : 'Check', head: true });
  lines.push({
    text: o.hide
      ? de
        ? 'Summe aller Oxidationszahlen = Ladung'
        : 'Sum of all oxidation numbers = charge'
      : `${de ? 'Summe' : 'Sum'}: ${ox.map((x) => (x.value < 0 ? `(−${-x.value})` : `(+${x.value})`).replace('(+0)', '0')).join(' + ')} = ${sum < 0 ? '−' : sum > 0 ? '+' : ''}${Math.abs(sum)}`,
  });
  linesCard(g, t, side, de ? 'Rechnung (Atom antippen)' : 'Calculation (tap an atom)', lines, rc.unknown);

  /* --- Reihe verwandter Teilchen ----------------------------------- */
  drawSeriesChips(g, o, chips, hits);
  return hits;
}

function drawLewisElectrons(
  g: CanvasRenderingContext2D,
  t: Theme,
  mol: Molecule,
  P: { x: number; y: number }[],
  bond: number,
  o: StructureSceneOptions,
  ox: AtomOxidation[],
  hits: StructureHits,
): void {
  const rc = roleColors(t);
  const size = Math.max(13, Math.min(30, bond * 0.4));
  const labelR = size * 0.62;
  const dot = Math.max(2, Math.min(3.6, bond * 0.04));
  const f = o.split ? ease(o.shift) : 0;
  const placed: Molecule = { ...mol, atoms: mol.atoms.map((a, i) => ({ ...a, x: P[i]!.x, y: P[i]!.y })) };
  const dotAt = (x: number, y: number, color: string) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, dot, 0, Math.PI * 2);
    g.fill();
  };

  // Bindungen: Strich (gemeinsam) verblasst beim Zuordnen; Elektronen als Punktpaare
  g.save();
  g.lineCap = 'round';
  for (const b of mol.bonds) {
    const A = P[b.a]!;
    const B = P[b.b]!;
    const len = Math.hypot(B.x - A.x, B.y - A.y) || 1;
    const ux = (B.x - A.x) / len;
    const uy = (B.y - A.y) / len;
    const nx = -uy;
    const ny = ux;
    const side = b.order === 2 ? doubleBondSide(placed, b.a, b.b) : 0;
    const gap = Math.max(5, bond * 0.13);
    const offsets = b.order === 1 ? [0] : b.order === 2 ? (side === 0 ? [-0.5, 0.5] : [0, side]) : [-1, 0, 1];
    // Strich
    g.strokeStyle = withAlpha(t.text, 0.85 - 0.6 * f);
    g.lineWidth = Math.max(1.2, bond * 0.04);
    if (o.split) g.setLineDash([4, 4]);
    for (const k of offsets) {
      g.beginPath();
      g.moveTo(A.x + ux * labelR + nx * gap * k, A.y + uy * labelR + ny * gap * k);
      g.lineTo(B.x - ux * labelR + nx * gap * k, B.y - uy * labelR + ny * gap * k);
      g.stroke();
    }
    g.setLineDash([]);
    // Elektronenpaare der Bindung: zwei Punkte quer zur Linie in der Mitte
    if (!o.split) continue;
    const toA = bondElectronsTo(mol.atoms[b.a]!.el, mol.atoms[b.b]!.el, b.order);
    const mx = (A.x + B.x) / 2;
    const my = (A.y + B.y) / 2;
    const near = Math.max(labelR + dot * 2.2, len * 0.3);
    offsets.forEach((k) => {
      for (const e of [0, 1]) {
        const along = (e === 0 ? -1 : 1) * dot * 1.4;
        const sx = mx + nx * gap * k + ux * along;
        const sy = my + ny * gap * k + uy * along;
        // Ziel: Atom A, wenn A beide (toA = 2·order) bzw. je eines bei Gleichstand
        const goesA = toA === 2 * b.order ? true : toA === 0 ? false : e === 0;
        const T = goesA ? A : B;
        const dir = goesA ? -1 : 1;
        const tx = T.x - dir * ux * near + nx * gap * k + ux * along * 0.6;
        const ty = T.y - dir * uy * near + ny * gap * k + uy * along * 0.6;
        const x = sx + (tx - sx) * f;
        const y = sy + (ty - sy) * f;
        dotAt(x, y, atomInk(t, mol.atoms[goesA ? b.a : b.b]!.el));
      }
    });
  }
  g.restore();

  // Atome, freie Elektronen, Ladungen, Oxidationszahlen
  const partial = !o.split ? partialCharges(mol) : null;
  mol.atoms.forEach((a, i) => {
    const p = P[i]!;
    const selected = i === o.selected;
    if (selected) {
      g.save();
      g.fillStyle = withAlpha(rc.unknown, t.dark ? 0.26 : 0.14);
      g.strokeStyle = withAlpha(rc.unknown, 0.8);
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(p.x, p.y, size * 0.78, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
    }
    subText(g, a.el, p.x, p.y + size * 0.36, { size, family: t.font, weight: 600, color: t.text, align: 'center', baseline: 'alphabetic' });
    const slots = electronSlots(placed, i);
    const ink = o.split ? atomInk(t, a.el) : t.text;
    for (const ang of slots.pairs) {
      const d = size * 0.78;
      const cx = p.x + Math.cos(ang) * d;
      const cy = p.y + Math.sin(ang) * d;
      const px = -Math.sin(ang) * dot * 1.6;
      const py = Math.cos(ang) * dot * 1.6;
      g.fillStyle = ink;
      for (const s of [-1, 1]) {
        g.beginPath();
        g.arc(cx + px * s, cy + py * s, dot, 0, Math.PI * 2);
        g.fill();
      }
    }
    for (const ang of slots.radicals) {
      g.fillStyle = ink;
      g.beginPath();
      g.arc(p.x + Math.cos(ang) * size * 0.78, p.y + Math.sin(ang) * size * 0.78, dot, 0, Math.PI * 2);
      g.fill();
    }
    // Ladung / δ in einer freien Richtung (oben rechts, sonst gegenüber)
    const charge = a.charge ?? 0;
    const pc = partial?.[i] ?? 0;
    if (charge !== 0) drawCircledCharge(g, p.x + size * 0.74, p.y - size * 0.74, charge, size * 0.3, t, 1.3);
    else if (pc !== 0) drawDelta(g, p.x + size * 0.82, p.y - size * 0.78, pc, size * 0.6, t);
    // Oxidationszahl
    if (o.split && f > 0.6) {
      const v = ox[i]!.value;
      const txt = o.hide ? '?' : oxidationText(v, o.style);
      const color = o.hide ? rc.unknown : v > 0 ? rc.ox : v < 0 ? rc.red : t.muted;
      const taken = [...neighborAngles(placed, i), ...slots.pairs, ...slots.radicals];
      const dir = freeDirections(taken, 1, -Math.PI / 2)[0] ?? -Math.PI / 2;
      const bs = Math.max(10.5, size * 0.46);
      const ax = p.x + Math.cos(dir) * size * 1.25;
      const ay = p.y + Math.sin(dir) * size * 1.25 + bs * 0.35;
      g.save();
      g.globalAlpha = Math.min(1, (f - 0.6) / 0.3);
      drawAnnotation(g, t, { text: txt, color, boxed: true }, ax, ay, bs, t.font);
      g.restore();
    }
    hits.atoms.push({ index: i, box: { x: p.x - size * 0.8, y: p.y - size * 0.8, w: size * 1.6, h: size * 1.6 } });
  });
}

function drawSeriesChips(g: CanvasRenderingContext2D, o: StructureSceneOptions, b: Box, hits: StructureHits): void {
  const { theme: t, lang } = o;
  const de = lang === 'de';
  const rc = roleColors(t);
  const series = structureEntry(o.molId).series;
  const list = STRUCTURES.filter((s) => s.series === series && (o.adv || s.level === 'basic'));
  card(g, t, b);
  subText(g, `${SERIES_NAME[series][lang]}:`, b.x + 14, b.y + 18, { size: 12, family: t.font, weight: 700, color: t.text, align: 'left' });
  const key = series === 'n' ? 'N' : series === 'o' ? 'O' : 'C';
  subText(g, de ? `Oxidationszahl von ${key} steigt →` : `Oxidation number of ${key} rises →`, b.x + b.w - 14, b.y + 18, { size: 11.5, family: t.font, weight: 600, color: rc.ox, align: 'right' });
  const rows = o.narrow && list.length > 3 ? 2 : 1;
  const perRow = Math.ceil(list.length / rows);
  const cw = (b.w - 20) / perRow;
  const ch = (b.h - 30) / rows;
  // Reihenfolge nach Oxidationszahl des Schlüsselelements
  const valueOf = (id: string) => {
    const r = structureOxidation(id);
    const vals = r.mol.atoms.map((a, i) => (a.el === key ? r.atoms[i]!.value : null)).filter((v): v is number => v !== null);
    return vals;
  };
  const sorted = [...list].sort((x, y) => avg(valueOf(x.id)) - avg(valueOf(y.id)));
  sorted.forEach((s, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const cb: Box = { x: b.x + 10 + col * cw + 3, y: b.y + 26 + row * ch + 2, w: cw - 6, h: ch - 4 };
    const active = s.id === o.molId;
    g.save();
    g.fillStyle = active ? withAlpha(rc.unknown, t.dark ? 0.3 : 0.16) : withAlpha(t.text, t.dark ? 0.08 : 0.04);
    g.strokeStyle = active ? rc.unknown : withAlpha(t.text, 0.2);
    g.lineWidth = active ? 1.8 : 1;
    roundRect(g, cb.x, cb.y, cb.w, cb.h, 7);
    g.fill();
    g.stroke();
    g.restore();
    const m = structure(s.id);
    const vals = valueOf(s.id);
    const label = o.hide && !active ? '' : [...new Set(vals)].map((v) => oxidationText(v, o.style)).join('/');
    const fs = Math.max(9, Math.min(13, cb.w / 7, cb.h * 0.32));
    subText(g, molFormula(m.formula), cb.x + cb.w / 2, cb.y + cb.h * 0.44, { size: fs + 0.5, family: t.font, weight: 700, color: t.text });
    if (label && !o.hide) subText(g, `${key}: ${label}`, cb.x + cb.w / 2, cb.y + cb.h * 0.84, { size: fs - 0.5, family: t.font, weight: 600, color: rc.unknown });
    hits.chips.push({ id: s.id, box: cb });
  });
}

/** Formel der Molekül-Bibliothek („CH_3COOH“) als Unicode-Text. */
export const molFormula = (f: string): string => fmtFormula(f.replace(/_/g, ''));

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** Atom unter dem Finger (für das Antippen). */
export function atomAt(h: StructureHits, x: number, y: number): number | null {
  for (const a of h.atoms) if (inBox(a.box, x, y)) return a.index;
  return null;
}
