/** Ansichten „Stammbaum lesen“ und „Erbgang finden“. */
import { mixColor, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, paragraph, split, T, wrap, type PanelView } from '../../../sim-core/bio';
import { drawTree, markColor, salivaTube, symbol } from './draw';
import { CASES, explain, FAMILIES, MODES, solve, type Mode, type Person } from './model';
import { genoText, MODE_NAME, TRAITS, whyText } from './names';

/** Zeichenerklärung, gibt die Höhe zurück */
function key(v: PanelView, x: number, y: number, w: number): void {
  const items: [string, 'm' | 'f', boolean][] = [
    [T(v, 'männlich', 'male'), 'm', false],
    [T(v, 'weiblich', 'female'), 'f', false],
    [T(v, 'betroffen', 'affected'), 'f', true],
  ];
  const iw = Math.min(118, w / 3);
  items.forEach(([text, sex, aff], i) => {
    const cx = x + (w - iw * 3) / 2 + i * iw + 10;
    symbol(v, sex, aff, cx, y, 13);
    label(v, text, cx + 13, y + 1, { size: fit(v, text, 12.5, iw - 26) });
  });
}

function relatives(ped: readonly Person[], p: Person): { parents: number[]; kids: number[] } {
  return { parents: p.parents ? [...p.parents] : [], kids: ped.filter((c) => c.parents?.includes(p.id)).map((c) => c.id) };
}

export function drawRead(v: PanelView, r: Rect, bsp: number, sel: number): void {
  const f = frame(r);
  const [left, right] = split(r, f, 0.63, 0.6);
  const fam = FAMILIES[bsp - 1]!;
  const accent = markColor(v);
  const trait = TRAITS[fam.trait]![v.lang];
  card(v, left, accent);
  const top = cardTitle(v, left, T(v, `Familie ${bsp}: ${trait}`, `Family ${bsp}: ${trait}`), accent, trait);
  label(v, T(v, 'erfundene Familie', 'made-up family'), left.x + 22, top + 2, { size: 12, color: v.th.muted });
  const persons = fam.ped;
  const p = persons.find((q) => q.id === sel) ?? persons[0]!;
  drawTree(v, { x: left.x + 8, y: top + 12, w: left.w - 16, h: left.h - (top - left.y) - 44 }, persons, {
    selected: p.id,
    hit: (q) => T(v, `Person ${q.id}`, `Person ${q.id}`),
    maxSize: 44,
  });
  key(v, left.x + 8, left.y + left.h - 17, left.w - 16);

  card(v, right, v.th.series[3]!);
  let y = cardTitle(v, right, `Person ${p.id}`, v.th.series[3]!) + 6;
  const x = right.x + 14;
  const w = right.w - 28;
  const rel = relatives(persons, p);
  const geno = solve(persons, fam.mode)!.get(p.id)!;
  const rows: [string, string][] = [
    [T(v, 'Geschlecht', 'Sex'), p.sex === 'm' ? T(v, 'männlich (XY)', 'male (XY)') : T(v, 'weiblich (XX)', 'female (XX)')],
    [T(v, 'Merkmal', 'Trait'), p.aff ? T(v, 'betroffen', 'affected') : T(v, 'nicht betroffen', 'not affected')],
    [T(v, 'Eltern', 'Parents'), rel.parents.length ? rel.parents.join(T(v, ' und ', ' and ')) : T(v, 'nicht im Stammbaum', 'not in the pedigree')],
    [T(v, 'Kinder', 'Children'), rel.kids.length ? rel.kids.join(', ') : T(v, 'keine', 'none')],
    [T(v, 'Erbgang', 'Inheritance'), v.hide ? '?' : MODE_NAME[fam.mode][v.lang]],
    [T(v, 'Genotyp', 'Genotype'), v.hide ? '?' : genoText(geno, fam.mode, p.sex)],
  ];
  const avail = right.y + right.h - y - 8;
  const rh = Math.min(30, Math.max(19, (avail - (f.narrow ? 0 : 90)) / rows.length));
  rows.forEach(([name, val], i) => {
    const yy = y + i * rh + rh / 2;
    label(v, name, x, yy, { size: 13, color: v.th.muted });
    const vw = w - 88;
    label(v, val, x + 88, yy, { size: fit(v, val, i === 5 ? 16 : 13.5, vw, 650), weight: 650 });
  });
  y += rows.length * rh + 8;
  // Speichelprobe: woher Genotypen wirklich bekannt würden. Schmal: klein neben der Überschrift.
  if (f.narrow) salivaTube(v, { x: right.x + right.w - 52, y: right.y + 6, w: 40, h: 40 });
  const picH = f.narrow ? 0 : Math.min(130, right.y + right.h - y - 130);
  if (picH >= 60) {
    const py = right.y + right.h - picH - 44;
    salivaTube(v, { x, y: py, w, h: picH });
    paragraph(v, T(v, 'Aus einer Speichelprobe lässt sich DNA gewinnen.', 'DNA can be obtained from a saliva sample.'), x, py + picH + 6, w, { size: 12, color: v.th.muted, maxH: 34 });
  }
  const room = right.y + right.h - y - 10 - (picH >= 60 ? picH + 48 : 0);
  if (room > 30) {
    const open = geno.size > 1;
    const text = v.hide
      ? T(v, 'Bestimme den Genotyp. Nutze Eltern und Kinder.', 'Find the genotype. Use parents and children.')
      : open
        ? T(v, '„?“ heißt: Aus diesem Stammbaum lässt sich das zweite Allel nicht bestimmen.', '“?” means: this pedigree does not tell which the second allele is.')
        : T(v, 'A: dominantes Allel, a: rezessives Allel. Hier ist der Genotyp eindeutig.', 'A: dominant allele, a: recessive allele. Here the genotype is certain.');
    paragraph(v, text, x, y, w, { size: 13, color: v.th.muted, maxH: room });
  }
}

export function drawHunt(v: PanelView, r: Rect, bsp: number, hyp: Mode, rare: boolean, tried: ReadonlySet<Mode>): void {
  const f = frame(r);
  const [left, right] = split(r, f, 0.6, 0.55);
  const ped = CASES[bsp - 1]!;
  const accent = markColor(v);
  const ok = solve(ped, hyp, { rare });
  const fail = ok ? null : explain(ped, hyp, rare);
  card(v, left, accent);
  let top = cardTitle(v, left, T(v, `Stammbaum ${bsp}`, `Pedigree ${bsp}`), accent);
  if (rare) {
    const t = T(v, 'Angabe: Das Merkmal ist selten.', 'Given: the trait is rare.');
    label(v, t, left.x + 22, top + 2, { size: fit(v, t, 12.5, left.w - 36), color: v.th.muted });
    top += 10;
  }
  drawTree(v, { x: left.x + 8, y: top + 2, w: left.w - 16, h: left.y + left.h - top - 34 }, ped, {
    note: v.hide ? undefined : (p) => (ok ? genoText(ok.get(p.id)!, hyp, p.sex) : null),
    mark: !v.hide && fail ? new Set(fail.persons) : undefined,
    maxSize: 40,
  });
  key(v, left.x + 8, left.y + left.h - 17, left.w - 16);

  card(v, right, v.th.series[2]!);
  let y = cardTitle(v, right, T(v, 'Welcher Erbgang passt?', 'Which inheritance fits?'), v.th.series[2]!, T(v, 'Erbgang?', 'Inheritance?'));
  const x = right.x + 12;
  const w = right.w - 24;
  const two = f.narrow;
  const bw = two ? (w - 8) / 2 : w;
  const bh = two ? 38 : 40;
  MODES.forEach((m, i) => {
    const rr = two ? { x: x + (i % 2) * (bw + 8), y: y + Math.floor(i / 2) * (bh + 6), w: bw, h: bh } : { x, y: y + i * (bh + 7), w, h: bh };
    const known = !v.hide && tried.has(m);
    const fits = solve(ped, m, { rare }) !== null;
    const color = known ? (fits ? v.th.series[2]! : v.th.series[1]!) : v.th.series[0]!;
    const name = MODE_NAME[m][v.lang];
    const text = `${known ? (fits ? '✓ ' : '✗ ') : ''}${two ? name.replace('chromosomal', 'chr.').replace('autosomal', 'autos.').replace('X-linked', 'X').replace('autosomal', 'autos.') : name}`;
    chip(v, rr, text, m === hyp, color, 13.5);
    v.hit(`hyp-${m}`, rr, name);
  });
  y += two ? 2 * (bh + 6) + 6 : 4 * (bh + 7) + 8;

  const bottom = right.y + right.h - 10;
  if (v.hide) {
    paragraph(v, T(v, 'Prüfe selbst: Setze Genotypen ein und suche Widersprüche. Welche Erbgänge bleiben übrig?', 'Check it yourself: fill in genotypes and look for contradictions. Which kinds of inheritance remain?'), x, y, w, { size: 13.5, maxH: bottom - y });
    return;
  }
  const remain = MODES.filter((m) => solve(ped, m, { rare }));
  const done = MODES.every((m) => tried.has(m));
  const summary = !done
    ? T(v, 'Prüfe auch die anderen Erbgänge.', 'Check the other kinds of inheritance too.')
    : remain.length === 1
      ? T(v, `Nur ${MODE_NAME[remain[0]!].de} passt.`, `Only ${MODE_NAME[remain[0]!].en} fits.`)
      : T(v, `${remain.length} Erbgänge passen. Der Stammbaum legt ihn nicht fest.`, `${remain.length} kinds fit. The pedigree does not decide it.`);
  const sh = Math.min(3, wrap(v, summary, w, 13, 650).length) * 17 + 6;
  const verdict = ok ? T(v, 'Passt: Genotypen stehen unter den Zeichen.', 'Fits: genotypes are shown below the symbols.') : T(v, 'Passt nicht:', 'Does not fit:');
  const color = ok ? v.th.series[2]! : v.th.series[1]!;
  const vh = wrap(v, verdict, w, 14, 700).length * 18;
  y += paragraph(v, verdict, x, y, w, { size: 14, weight: 700, color: mixColor(color, v.th.text, 0.25), maxH: vh }) + 4;
  if (fail) paragraph(v, whyText(fail.why, ped, v.lang), x, y, w, { size: 13, maxH: Math.max(30, bottom - sh - y) });
  const sy = bottom - sh + 2;
  v.g.strokeStyle = withAlpha(v.th.muted, 0.35);
  v.g.beginPath();
  v.g.moveTo(x, sy - 3);
  v.g.lineTo(x + w, sy - 3);
  v.g.stroke();
  paragraph(v, summary, x, sy, w, { size: 13, weight: 650, maxH: sh });
}
