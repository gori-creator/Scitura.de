/** Ansichten: Stammbaum lesen, Erbgang durch Ausschluss, Genotypen eintragen. */
import { type Rect } from '../../../sim-core';
import { T, card, cardTitle, chip, chipRow, fit, frame, label, loc, paragraph, pedigreeFlow, pedigreeLayout, pedigreeLinks, pedigreeSymbol, split, veil, type PanelView } from '../../../sim-core/bio';
import { analyse, conflict, family, genosOf, genoText, isDom, isRight, isX, MODES, plausibility, possibleModes, verdict, type Conflict, type Mode, type Person } from './model';
import { MODE_NAMES, RULE, WHY } from './names';
import { drawAllele } from './scene-erb';

export interface TreeOptions {
  mark?: readonly number[];
  markColor?: string;
  /** Text unter jeder Person */
  below?: (p: Person) => string | null;
  /** Personen antippbar */
  tap?: boolean;
  /** Keimzellen wandern entlang der Linien */
  flow?: boolean;
}
/** Stammbaum mit römischen Zahlen für die Generationen */
export function drawTree(v: PanelView, r: Rect, ped: readonly Person[], o: TreeOptions = {}): void {
  const size = Math.min(48, Math.max(24, Math.min(r.w * 0.088, r.h * 0.13)));
  const left = r.w < 420 ? 14 : 26;
  const box: Rect = { x: r.x + left, y: r.y, w: r.w - left, h: r.h };
  const at = pedigreeLayout(ped, box, size);
  const paths = pedigreeLinks(v, ped, at, size);
  if (o.flow) pedigreeFlow(v, paths, v.th.series[5]!);
  ['I', 'II', 'III'].forEach((n, gen) => {
    const p = ped.find((q) => q.gen === gen);
    if (p) label(v, n, r.x + 2, at.get(p.id)!.y, { size: 13, weight: 700, color: v.th.muted });
  });
  for (const p of ped) {
    const q = at.get(p.id)!;
    pedigreeSymbol(v, p, q.x, q.y, size, { color: v.th.series[4]!, mark: o.mark?.includes(p.id) ? (o.markColor ?? v.th.series[3]!) : undefined });
    const text = o.below?.(p);
    if (text) label(v, text, q.x, q.y + size * 0.54 + 11, { size: size < 34 ? 12 : 14.5, weight: 650, align: 'center' });
    if (o.tap) v.hit(`person-${p.id}`, { x: q.x - size * 0.62, y: q.y - size * 0.62, w: size * 1.24, h: size * 1.24 + (text ? 18 : 0) }, `${T(v, 'Person', 'Person')} ${p.id}`);
  }
}
const names = (v: PanelView, ids: readonly number[]): string => (ids.length ? ids.join(', ') : T(v, 'keine', 'none'));
export function whyText(v: PanelView, c: Conflict, ped: readonly Person[]): string {
  const sex = (s: 'm' | 'f') => String(c.parents.find((i) => ped.find((p) => p.id === i)!.sex === s));
  return loc(v, WHY[c.kind]).replace('{a}', String(c.parents[0])).replace('{b}', String(c.parents[1])).replace('{c}', String(c.child)).replace('{m}', sex('f')).replace('{v}', sex('m'));
}

/* ---------- Lesen ---------- */
export function relatives(ped: readonly Person[], id: number): { parents: number[]; partner: number[]; siblings: number[]; children: number[] } {
  const me = ped.find((p) => p.id === id)!;
  const kids = ped.filter((p) => p.parents?.includes(id));
  return {
    parents: me.parents ? [...me.parents] : [],
    partner: [...new Set(kids.map((k) => k.parents!.find((i) => i !== id)!))],
    siblings: me.parents ? ped.filter((p) => p.id !== id && p.parents?.join() === me.parents!.join()).map((p) => p.id) : [],
    children: kids.map((p) => p.id),
  };
}
export function drawReading(v: PanelView, r: Rect, fam: number, id: number): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.63, 0.5);
  const ped = family(fam);
  card(v, a, v.th.series[4]!);
  const y = cardTitle(v, a, T(v, `Familie ${fam} (erfunden): Tippe eine Person an`, `Family ${fam} (invented): tap a person`), v.th.series[4]!, T(v, `Familie ${fam}: Person antippen`, `Family ${fam}: tap a person`));
  drawTree(v, { x: a.x + f.inner, y: y + 6, w: a.w - 2 * f.inner, h: a.y + a.h - y - 10 }, ped, { mark: [id], tap: true });

  card(v, b, v.th.series[0]!);
  const p = ped.find((q) => q.id === id)!;
  let cy = cardTitle(v, b, `Person ${id}`, v.th.series[0]!) + 4;
  const x = b.x + f.inner;
  const w = b.w - 2 * f.inner;
  const bottom = b.y + b.h - f.inner;
  const keyH = 62;
  if (v.hide) veil(v, { x, y: cy, w, h: bottom - keyH - cy - 8 }, T(v, 'Lies selbst ab', 'Read it yourself'));
  else {
    const rel = relatives(ped, id);
    const rows: [string, string][] = [
      [T(v, 'Geschlecht', 'Sex'), p.sex === 'm' ? T(v, 'männlich (Quadrat)', 'male (square)') : T(v, 'weiblich (Kreis)', 'female (circle)')],
      [T(v, 'Merkmal', 'Trait'), p.affected ? T(v, 'ja (gefüllt)', 'yes (filled)') : T(v, 'nein (leer)', 'no (empty)')],
      [T(v, 'Eltern', 'Parents'), rel.parents.length ? names(v, rel.parents) : T(v, 'nicht im Stammbaum', 'not in the pedigree')],
      [T(v, 'Geschwister', 'Siblings'), rel.parents.length ? names(v, rel.siblings) : T(v, 'nicht im Stammbaum', 'not in the pedigree')],
      [T(v, 'Kinder mit', 'Children with'), rel.partner.length ? T(v, `Person ${rel.partner[0]}`, `person ${rel.partner[0]}`) : '–'],
      [T(v, 'Kinder', 'Children'), names(v, rel.children)],
    ];
    const step = Math.min(30, (bottom - keyH - 8 - cy) / rows.length);
    rows.forEach(([k, t], i) => {
      const yy = cy + step * (i + 0.5);
      label(v, k, x, yy, { size: 13.5, color: v.th.muted });
      label(v, t, x + 92, yy, { size: fit(v, t, 14.5, w - 92, 650), weight: 650 });
    });
    cy += step * rows.length + 8;
  }
  const ky = bottom - keyH + 4;
  (['m', 'f'] as const).forEach((sex, i) => {
    const yy = ky + 12 + i * 32;
    pedigreeSymbol(v, { id: 0, sex, affected: false }, x + 12, yy, 22, { color: v.th.series[4]!, text: ' ' });
    pedigreeSymbol(v, { id: 0, sex, affected: true }, x + 42, yy, 22, { color: v.th.series[4]!, text: ' ' });
    const t = sex === 'm' ? T(v, 'Mann ohne / mit Merkmal', 'man without / with trait') : T(v, 'Frau ohne / mit Merkmal', 'woman without / with trait');
    label(v, t, x + 64, yy, { size: fit(v, t, 13.5, w - 64) });
  });
}

/* ---------- Erbgang durch Ausschluss ---------- */
export function drawExclusion(v: PanelView, r: Rect, fam: number, mode: Mode, state: string): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.42);
  const ped = family(fam);
  const i = MODES.indexOf(mode);
  const c = conflict(ped, mode);
  const solved = !v.hide && verdict(state, i) !== null && isRight(ped, state, i);
  card(v, a, v.th.series[4]!);
  const y = cardTitle(v, a, T(v, `Familie ${fam}: Welche Erbgänge sind möglich?`, `Family ${fam}: which modes of inheritance are possible?`), v.th.series[4]!, T(v, `Familie ${fam}: Was ist möglich?`, `Family ${fam}: what is possible?`));
  drawTree(v, { x: a.x + f.inner, y: y + 6, w: a.w - 2 * f.inner, h: a.y + a.h - y - 10 }, ped, { mark: solved && c ? [c.child, ...c.parents] : [], markColor: v.th.series[1]! });

  card(v, b, v.th.series[0]!);
  const x = b.x + f.inner;
  const w = b.w - 2 * f.inner;
  const top = cardTitle(v, b, T(v, 'Entscheide für jeden Erbgang', 'Decide for each mode'), v.th.series[0]!) + 2;
  const bottom = b.y + b.h - f.inner;
  const textH = f.narrow ? 96 : 118;
  const step = Math.min(66, (bottom - textH - top) / 4);
  MODES.forEach((m, k) => {
    const yy = top + k * step;
    const now = verdict(state, k);
    const ok = now !== null && !v.hide ? isRight(ped, state, k) : null;
    label(v, loc(v, MODE_NAMES[m]), x, yy + 9, { size: 14, weight: m === mode ? 750 : 550, color: m === mode ? v.th.series[0]! : v.th.text });
    if (ok !== null) label(v, ok ? '✓' : '✗', x + w, yy + 9, { size: 16, weight: 800, align: 'right', color: ok ? v.th.series[2]! : v.th.series[1]! });
    const bw = (w - 8) / 2;
    (['j', 'n'] as const).forEach((z, n) => {
      const q: Rect = { x: x + n * (bw + 8), y: yy + 19, w: bw, h: Math.min(34, step - 25) };
      const t = z === 'j' ? T(v, 'möglich', 'possible') : T(v, 'ausgeschlossen', 'ruled out');
      chip(v, q, t, now === z, ok === false ? v.th.series[1]! : ok ? v.th.series[2]! : v.th.series[0]!, 13.5);
      v.hit(`urteil-${m}-${z}`, q, `${loc(v, MODE_NAMES[m])}: ${t}`);
    });
  });
  const ty = top + 4 * step + 2;
  const maxH = bottom - ty;
  const all = MODES.every((_, k) => !v.hide && isRight(ped, state, k));
  const left = possibleModes(ped);
  if (solved && c) paragraph(v, whyText(v, c, ped), x, ty, w, { size: 13.5, maxH });
  else if (all && left.length > 1) {
    const best = plausibility(ped);
    const top1 = [...left].sort((p, q) => best[q] - best[p])[0]!;
    const sure = best[top1] > 0.9;
    paragraph(v, T(v, `${left.length} Erbgänge bleiben möglich. ${sure ? `Ist das Merkmal selten (1 % der Allele), passt ${loc(v, MODE_NAMES[top1])} am besten.` : 'Erst weitere Verwandte oder ein Gentest entscheiden.'}`, `${left.length} modes remain possible. ${sure ? `If the trait is rare (1% of alleles), ${loc(v, MODE_NAMES[top1])} fits best.` : 'Only more relatives or a genetic test can decide.'}`), x, ty, w, { size: 13.5, maxH });
  } else if (all) paragraph(v, T(v, `Nur ${loc(v, MODE_NAMES[left[0]!])} bleibt übrig. Der Erbgang ist durch Ausschluss gefunden.`, `Only ${loc(v, MODE_NAMES[left[0]!])} remains. You found the mode by ruling out the others.`), x, ty, w, { size: 13.5, maxH });
  else if (solved) paragraph(v, T(v, `Kein Widerspruch: ${loc(v, MODE_NAMES[mode])} ist möglich, aber damit noch nicht bewiesen.`, `No contradiction: ${loc(v, MODE_NAMES[mode])} is possible, but that is no proof yet.`), x, ty, w, { size: 13.5, maxH });
  else paragraph(v, loc(v, RULE[mode]), x, ty, w, { size: 13.5, maxH });
}

/* ---------- Genotypen ---------- */
/** ablesbarer Genotyp; `?` steht für ein unbekanntes Allel */
export const knownText = (m: Mode, p: Person, g: ReadonlySet<number>): string => (g.size === 1 ? genoText(m, p.sex, [...g][0]!) : isX(m) ? 'X_{A}X_{?}' : 'A?');
export function genoReason(v: PanelView, ped: readonly Person[], m: Mode, p: Person, g: ReadonlySet<number>): string {
  const recessive = (q: Person): boolean => q.affected !== isDom(m);
  if (isX(m) && p.sex === 'm') return T(v, 'Ein Mann hat nur ein X-Chromosom. Sein Allel lässt sich immer am Merkmal ablesen.', 'A man has only one X chromosome. His allele can always be read from the trait.');
  if (recessive(p)) return T(v, 'Das rezessive Allel a bestimmt das Aussehen nur, wenn kein A da ist.', 'The recessive allele a only shows if there is no A.');
  if (g.size > 1) return T(v, 'Ein A ist sicher, das zweite Allel verrät der Stammbaum nicht.', 'One A is certain, the pedigree does not reveal the second allele.');
  const kid = ped.find((q) => q.parents?.includes(p.id) && recessive(q) && (!isX(m) || q.sex === 'm' || p.sex === 'f'));
  if (kid) return T(v, `Kind ${kid.id} hat ein a von hier bekommen. Also trägt Person ${p.id} auch ein a.`, `Child ${kid.id} got an a from here. So person ${p.id} carries an a, too.`);
  const parent = p.parents?.map((i) => ped.find((q) => q.id === i)!).find((q) => recessive(q));
  if (parent) return T(v, `Elternteil ${parent.id} kann nur a weitergeben. Also trägt Person ${p.id} ein a.`, `Parent ${parent.id} can only pass on a. So person ${p.id} carries an a.`);
  return T(v, 'Das folgt aus den Genotypen der Verwandten.', 'This follows from the genotypes of the relatives.');
}
export function drawGenotypes(v: PanelView, r: Rect, fam: number, mode: Mode, id: number): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.63, 0.5);
  const ped = family(fam);
  const c = conflict(ped, mode);
  const { genos } = analyse(ped, mode);
  card(v, a, v.th.series[4]!);
  const y = cardTitle(v, a, T(v, `Familie ${fam}: Genotypen eintragen`, `Family ${fam}: fill in genotypes`), v.th.series[4]!);
  drawTree(v, { x: a.x + f.inner, y: y + 6, w: a.w - 2 * f.inner, h: a.y + a.h - y - 10 }, ped, {
    mark: c ? (v.hide ? [] : [c.child, ...c.parents]) : [id],
    markColor: c ? v.th.series[1]! : undefined,
    tap: true,
    flow: !c && !v.hide,
    below: c || v.hide ? () => (v.hide ? '?' : null) : (p) => knownText(mode, p, genos.get(p.id)!),
  });
  card(v, b, v.th.series[0]!);
  const x = b.x + f.inner;
  const w = b.w - 2 * f.inner;
  let cy = cardTitle(v, b, loc(v, MODE_NAMES[mode]), v.th.series[0]!) + 4;
  cy += chipRow(v, x, cy, w, MODES.map((m) => ({ id: `erb-${m}`, name: { de: m === 'ad' ? 'autos.-dom.' : m === 'ar' ? 'autos.-rez.' : m === 'xd' ? 'X-dom.' : 'X-rez.', en: m === 'ad' ? 'autos. dom.' : m === 'ar' ? 'autos. rec.' : m === 'xd' ? 'X dom.' : 'X rec.' }, on: m === mode, color: v.th.series[0]! })), 2) + 12;
  const h = b.y + b.h - f.inner - cy;
  const p = ped.find((q) => q.id === id)!;
  if (v.hide) {
    veil(v, { x, y: cy, w, h: Math.min(h, 150) }, T(v, 'Bestimme die Genotypen selbst', 'Work out the genotypes yourself'));
    return;
  }
  if (c) {
    label(v, T(v, 'Ausgeschlossen', 'Ruled out'), x, cy + 10, { size: 17, weight: 750, color: v.th.series[1]! });
    paragraph(v, whyText(v, c, ped), x, cy + 28, w, { size: 14, maxH: h - 28 });
    return;
  }
  const g = genos.get(id)!;
  const options = genosOf(mode, p.sex).filter((n) => g.has(n)).map((n) => genoText(mode, p.sex, n));
  label(v, `Person ${id}`, x, cy + 10, { size: 14, weight: 650 });
  const text = options.join(T(v, ' oder ', ' or '));
  label(v, text, x, cy + 40, { size: fit(v, text, 28, w, 750), weight: 750, color: v.th.series[4]! });
  const used = paragraph(v, genoReason(v, ped, mode, p, g), x, cy + 66, w, { size: 14, maxH: h - 66 });
  // beide Chromosomen der Person, das unbekannte Allel als Fragezeichen
  const len = Math.min(120, h - 66 - used - 16);
  if (len < 50) return;
  const sure = g.size === 1 ? [...g][0]! : null;
  const big = isDom(mode) ? (sure ?? 1) : 2 - (sure ?? 1) - (isX(mode) && p.sex === 'm' ? 1 : 0);
  const pair: ('A' | 'a' | 'Y' | '?')[] = isX(mode) && p.sex === 'm' ? [big ? 'A' : 'a', 'Y'] : sure === null ? ['A', '?'] : [big >= 1 ? 'A' : 'a', big === 2 ? 'A' : 'a'];
  pair.forEach((k, i) => drawAllele(v, x + w * (0.25 + 0.4 * i), cy + 66 + used + 12 + len / 2, len, k, (k === 'A') === isDom(mode) ? v.th.series[4]! : v.th.series[2]!));
}
export const certain = (fam: number, mode: Mode): number => (conflict(family(fam), mode) ? 0 : [...analyse(family(fam), mode).genos.values()].filter((g) => g.size === 1).length);
