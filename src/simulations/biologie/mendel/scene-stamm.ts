/** Stammbaum: Familie mit einem erfundenen Merkmal, Erbgang begründen. */
import { type Rect } from '../../../sim-core';
import { card, cardTitle, label, paragraph, pedigreeFlow, pedigreeLayout, pedigreeLinks, pedigreeSymbol, type BioView } from '../../../sim-core/bio';
import { button, fit, WIDE } from './common';
import { drawGenotype } from './draw';
import { keyFamily, pedigreeAnswer, pedigreeGenotypes, PEDIGREES, type Answer } from './model';

export interface TreeState {
  nr: number;
  answer: string;
  /** richtige Lösung und Begründung zeigen */
  reveal: boolean;
}

export const answerName = (lang: 'de' | 'en', a: Answer): string =>
  ({
    dom: 'dominant',
    rez: lang === 'de' ? 'rezessiv' : 'recessive',
    beide: lang === 'de' ? 'beides möglich' : 'both possible',
  })[a];

/** Begründung zur richtigen Antwort */
export function reason(lang: 'de' | 'en', nr: number): string {
  const ped = PEDIGREES[nr - 1]!;
  const ans = pedigreeAnswer(ped);
  const fam = keyFamily(ped);
  const de = lang === 'de';
  if (ans === 'beide' || !fam)
    return de
      ? 'Beide Erbgänge passen zu allen Personen. Diese Familie reicht nicht, um zu entscheiden: Man bräuchte zum Beispiel zwei Eltern mit gleichem Erscheinungsbild und ein abweichendes Kind.'
      : 'Both kinds of inheritance fit every person. This family is not enough to decide: you would need, for example, two parents who look alike and a child who differs.';
  const [a, b] = fam.parents;
  return ans === 'rez'
    ? de
      ? `Die Eltern ${a} und ${b} haben das Merkmal nicht, ihr Kind ${fam.child} hat es. Beide Eltern tragen das Allel verdeckt: rezessiv.`
      : `Parents ${a} and ${b} do not have the trait, their child ${fam.child} does. Both parents carry the allele hidden: recessive.`
    : de
      ? `Die Eltern ${a} und ${b} haben das Merkmal, ihr Kind ${fam.child} nicht. Beide sind mischerbig, das Kind bekam zweimal das andere Allel: dominant.`
      : `Parents ${a} and ${b} have the trait, their child ${fam.child} does not. Both are heterozygous and the child received the other allele twice: dominant.`;
}

export function drawTree(v: BioView, r: Rect, s: TreeState): void {
  const de = v.lang === 'de';
  const ped = PEDIGREES[s.nr - 1]!;
  const truth = pedigreeAnswer(ped);
  const fam = keyFamily(ped);
  const wide = r.w >= WIDE;
  const pad = 8;
  const rw = wide ? Math.max(220, Math.min(300, r.w * 0.31)) : r.w - 2 * pad;
  const ph = wide ? r.h - 2 * pad : Math.min(r.h * 0.55, r.w * 1.25);
  const tree: Rect = { x: pad, y: pad, w: wide ? r.w - rw - 3 * pad : r.w - 2 * pad, h: ph };
  const side: Rect = wide ? { x: r.w - rw - pad, y: pad, w: rw, h: r.h - 2 * pad } : { x: pad, y: ph + 2 * pad, w: rw, h: r.h - ph - 3 * pad };
  const accent = v.th.series[4]!;
  card(v, tree, accent);
  const top = cardTitle(v, tree, de ? `Familie ${s.nr}: Merkmal M (erfunden)` : `Family ${s.nr}: trait M (made up)`, accent, de ? `Familie ${s.nr}` : `Family ${s.nr}`);
  const legendH = 34;
  const area: Rect = { x: tree.x + 10, y: top + 4, w: tree.w - 20, h: tree.y + tree.h - top - legendH - 8 };
  const gens = Math.max(...ped.map((p) => p.gen)) + 1;
  const size = Math.max(24, Math.min(56, area.w * 0.11, area.h / (gens * 2.4)));
  const height = Math.min(area.h, gens * size * 3.6);
  const box = { x: area.x, y: area.y + (area.h - height) / 2, w: area.w, h: height };
  const at = pedigreeLayout(ped, box, size);
  const paths = pedigreeLinks(v, ped, at, size);
  pedigreeFlow(v, paths, v.th.series[5]!);
  // mögliche Genotypen (nach der Auflösung, nur bei eindeutigem Erbgang)
  const genos = s.reveal && truth !== 'beide' ? pedigreeGenotypes(ped, truth) : null;
  const mark = s.reveal && fam ? [...fam.parents, fam.child] : [];
  for (const p of ped) {
    const q = at.get(p.id)!;
    pedigreeSymbol(v, p, q.x, q.y, size, { color: v.th.series[4]!, mark: mark.includes(p.id) ? v.th.series[3]! : undefined });
    if (genos) {
      const set = [...genos.get(p.id)!];
      const txt = set.join('/');
      const y = q.y + size * 0.54 + 12;
      if (set.length === 1) drawGenotype(v, q.x, y, Math.max(7, Math.min(9, size * 0.18)), set[0]!);
      else label(v, txt, q.x, y, { size: 12, weight: 700, align: 'center', halo: true });
    }
  }
  // Zeichenerklärung
  const ly = tree.y + tree.h - 18;
  const g = v.g;
  const items: [string, 'm' | 'f', boolean][] = [
    [de ? 'Mann' : 'male', 'm', false],
    [de ? 'Frau' : 'female', 'f', false],
    [de ? 'hat M' : 'has M', 'f', true],
  ];
  const itemW = Math.min(110, (tree.w - 16) / 3);
  items.forEach(([text, sex, aff], i) => {
    const x = tree.x + (tree.w - itemW * 3) / 2 + i * itemW + 10;
    g.fillStyle = aff ? v.th.series[4]! : v.th.bg;
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.5;
    g.beginPath();
    if (sex === 'm') g.rect(x - 7, ly - 7, 14, 14);
    else g.arc(x, ly, 7.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    label(v, text, x + 13, ly + 1, { size: fit(v, text, itemW - 26, 12.5) });
  });

  card(v, side, v.th.series[2]!);
  const t2 = cardTitle(v, side, de ? 'Wie wird M vererbt?' : 'How is M inherited?', v.th.series[2]!, de ? 'Erbgang?' : 'Inheritance?');
  const x = side.x + 12;
  const w = side.w - 24;
  const opts: [Answer, string][] = [
    ['dom', 'dominant'],
    ['rez', de ? 'rezessiv' : 'recessive'],
    ['beide', de ? 'beides möglich' : 'both possible'],
  ];
  const bh = 40;
  opts.forEach(([a, text], i) => {
    const rr = wide ? { x, y: t2 + i * (bh + 8), w, h: bh } : i < 2 ? { x: x + i * ((w - 8) / 2 + 8), y: t2, w: (w - 8) / 2, h: bh } : { x, y: t2 + bh + 8, w, h: bh };
    const right = s.reveal && truth === a;
    const wrong = !s.reveal && s.answer === a && a !== truth;
    button(v, rr, text, `st${a}`, { good: right, bad: wrong, size: 14.5 });
  });
  const y = t2 + (wide ? 3 : 2) * (bh + 8) + 6;
  let msg: string;
  let color: string | undefined;
  if (s.reveal) {
    msg = reason(v.lang, s.nr);
    color = undefined;
  } else if (s.answer) {
    msg = de ? 'Noch nicht richtig. Suche zwei Eltern, die gleich aussehen, und ein Kind, das anders ist.' : 'Not right yet. Look for two parents who look alike and a child who differs.';
    color = v.th.series[1];
  } else msg = de ? 'Entscheide und begründe. Annahme: Das Gen liegt auf keinem Geschlechtschromosom.' : 'Decide and give a reason. Assumption: the gene is not on a sex chromosome.';
  paragraph(v, msg, x, y, w, { size: 13.5, color, maxH: side.y + side.h - y - 8 });
}
