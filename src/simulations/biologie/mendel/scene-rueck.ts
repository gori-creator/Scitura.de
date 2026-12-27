/** Rückkreuzung: unbekannte Pflanze × reinerbig rezessive Testpflanze. */
import { type Rect } from '../../../sim-core';
import { card, cardTitle, label, paragraph, type BioView } from '../../../sim-core/bio';
import { button, fit, question, WIDE } from './common';
import { drawGenotype, drawPeaPlant, palette } from './draw';
import { drawPheno } from './scene-kreuzung';
import { probAllDominant, TRAITS, type Trait } from './model';

export interface TestState {
  trait: Trait;
  plant: number;
  kids: readonly string[];
  /** wie viele Nachkommen schon erschienen sind (0 … kids.length) */
  shown: number;
  answer: string;
  truth: 'AA' | 'Aa';
  /** Genotyp aufdecken (richtig beantwortet oder Lösung aufgedeckt) */
  reveal: boolean;
}

function plantCard(v: BioView, r: Rect, s: TestState, tester: boolean): void {
  const de = v.lang === 'de';
  const accent = v.th.series[tester ? 2 : 0]!;
  card(v, r, accent);
  const title = tester ? (de ? 'Testpflanze' : 'Test plant') : de ? `Pflanze Nr. ${s.plant}` : `Plant no. ${s.plant}`;
  const top = cardTitle(v, r, title, accent);
  const geno = tester ? 'aa' : s.reveal ? s.truth : null;
  const chip = 11;
  const textY = r.y + r.h - 14;
  const genoY = textY - 24;
  const picH = Math.max(30, Math.min(genoY - chip - top - 6, r.w * 0.9));
  const cy = (top + genoY - chip) / 2;
  const p = palette(v);
  const dom = !tester;
  if (s.trait === 'bluete') drawPeaPlant(v, r.x + r.w / 2, cy + picH / 2, picH, { color: dom ? p.purple : p.white, time: v.time, phase: tester ? 2 : 0 });
  else {
    const seed = { yellow: s.trait === 'farbe' ? dom : true, wrinkled: s.trait === 'form' ? !dom : false };
    drawPeaPlant(v, r.x + r.w / 2 - picH * 0.14, cy + picH / 2, picH, { color: p.purple, time: v.time, phase: tester ? 2 : 0, pod: [seed, seed, seed, seed] });
  }
  if (geno) drawGenotype(v, r.x + r.w / 2, genoY, chip, geno);
  else {
    drawGenotype(v, r.x + r.w / 2 - 13, genoY, chip, 'A');
    question(v, r.x + r.w / 2 + 13, genoY, 22);
  }
  const txt = dom ? TRAITS[s.trait].dom[v.lang] : TRAITS[s.trait].rez[v.lang];
  label(v, txt, r.x + r.w / 2, textY, { size: fit(v, txt, r.w - 12, 12.5), align: 'center', color: v.th.muted });
}

function kidsCard(v: BioView, r: Rect, s: TestState): void {
  const de = v.lang === 'de';
  card(v, r);
  const top = cardTitle(v, r, de ? `Nachkommen der Testkreuzung: ${s.shown}` : `Offspring of the test cross: ${s.shown}`, undefined, de ? `Nachkommen: ${s.shown}` : `Offspring: ${s.shown}`);
  const box = { x: r.x + 12, y: top, w: r.w - 24, h: r.y + r.h - top - 34 };
  const dom = s.kids.slice(0, s.shown).filter((g) => g.includes('A')).length;
  if (s.shown === 0) {
    paragraph(v, de ? 'Noch keine Nachkommen. Drücke „1 Nachkomme“ oder „10 Nachkommen“.' : 'No offspring yet. Press “1 offspring” or “10 offspring”.', box.x, box.y + box.h / 3, box.w, { size: 14, color: v.th.muted, maxH: box.h / 2 });
  } else {
    const n = Math.max(10, s.shown);
    let cols = Math.max(1, Math.round(Math.sqrt((n * box.w) / box.h)));
    while (cols < n && Math.ceil(n / cols) * (box.w / cols) > box.h) cols++;
    const cell = Math.min(box.w / cols, box.h / Math.ceil(n / cols), 110);
    const rows = Math.ceil(n / cols);
    const x0 = box.x + (box.w - cell * cols) / 2;
    const y0 = box.y + Math.max(0, (box.h - cell * rows) / 2);
    for (let i = 0; i < s.shown; i++) {
      drawPheno(v, s.trait, s.kids[i]!, x0 + (i % cols) * cell + cell / 2, y0 + Math.floor(i / cols) * cell + cell / 2, cell * 1.05, 1, i % 7);
    }
  }
  const names = TRAITS[s.trait];
  const txt = `${names.dom[v.lang]}: ${dom} · ${names.rez[v.lang]}: ${s.shown - dom}`;
  label(v, txt, r.x + r.w / 2, r.y + r.h - 18, { size: fit(v, txt, r.w - 20, 13.5, 600), weight: 600, align: 'center' });
}

function verdict(v: BioView, s: TestState): [string, string | undefined] {
  const de = v.lang === 'de';
  const rez = s.kids.slice(0, s.shown).filter((g) => !g.includes('A')).length;
  const good = v.th.series[2];
  const bad = v.th.series[1];
  if (s.answer && s.shown === 0 && !s.reveal) return [de ? 'Ziehe zuerst Nachkommen. Ohne sie lässt sich nichts entscheiden.' : 'Draw offspring first. Without them you cannot decide.', undefined];
  if (s.reveal) {
    if (s.truth === 'Aa')
      return [
        rez > 0
          ? de ? 'Richtig: Aa. Ein Nachkomme zeigt das rezessive Merkmal, also hat er von der unbekannten Pflanze ein a bekommen.' : 'Right: Aa. An offspring shows the recessive trait, so it received an a from the unknown plant.'
          : de ? 'Die Pflanze ist Aa, obwohl bisher kein Nachkomme das rezessive Merkmal zeigt.' : 'The plant is Aa, although no offspring shows the recessive trait yet.',
        good,
      ];
    const p = v.fmt.num(probAllDominant(s.shown) * 100, s.shown > 10 ? 4 : 2);
    return [de ? `Die Pflanze ist AA. Ganz sicher wird man nie: Eine Aa-Pflanze hätte mit ${p} % auch ${s.shown}-mal nur das dominante Merkmal weitergegeben.` : `The plant is AA. You can never be fully certain: an Aa plant would also give only the dominant trait ${s.shown} times with ${p}% probability.`, good];
  }
  if (s.answer === 'AA' && s.truth === 'Aa') {
    return [
      rez > 0
        ? de ? 'Noch nicht richtig: Es gibt einen Nachkommen mit dem rezessiven Merkmal. Von wem stammt sein a?' : 'Not right yet: one offspring shows the recessive trait. Where does its a come from?'
        : de ? 'Noch nicht richtig. Ziehe mehr Nachkommen.' : 'Not right yet. Draw more offspring.',
      bad,
    ];
  }
  if (s.answer === 'Aa' && s.truth === 'AA') return [de ? 'Noch nicht richtig. Gibt es einen Beweis für ein a? Ziehe mehr Nachkommen.' : 'Not right yet. Is there proof of an a? Draw more offspring.', bad];
  return [
    de
      ? 'Die Testpflanze ist reinerbig rezessiv (aa). Was die Nachkommen zeigen, verrät die Keimzellen der unbekannten Pflanze. Entscheide: AA oder Aa?'
      : 'The test plant is homozygous recessive (aa). What the offspring show reveals the gametes of the unknown plant. Decide: AA or Aa?',
    undefined,
  ];
}

function decide(v: BioView, r: Rect, s: TestState): void {
  const de = v.lang === 'de';
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const top = cardTitle(v, r, de ? 'Welcher Genotyp?' : 'Which genotype?', accent);
  const x = r.x + 14;
  const w = r.w - 28;
  const bw = (w - 10) / 2;
  (['AA', 'Aa'] as const).forEach((g, i) => {
    const right = s.reveal && s.truth === g;
    const wrong = !s.reveal && s.shown > 0 && s.answer === g && g !== s.truth;
    button(v, { x: x + i * (bw + 10), y: top, w: bw, h: 44 }, g, `ans${g}`, { good: right, bad: wrong, size: 19, aria: `${de ? 'Antwort' : 'Answer'} ${g}` });
  });
  const [txt, color] = verdict(v, s);
  paragraph(v, txt, x, top + 56, w, { size: 13.5, color, maxH: r.y + r.h - top - 64 });
}

export function drawTest(v: BioView, r: Rect, s: TestState): void {
  const pad = 8;
  if (r.w >= WIDE) {
    const lw = Math.max(170, Math.min(230, r.w * 0.23));
    const rw = Math.max(200, Math.min(270, r.w * 0.28));
    const h = (r.h - 3 * pad) / 2;
    plantCard(v, { x: pad, y: pad, w: lw, h }, s, false);
    plantCard(v, { x: pad, y: h + 2 * pad, w: lw, h }, s, true);
    kidsCard(v, { x: lw + 2 * pad, y: pad, w: r.w - lw - rw - 4 * pad, h: r.h - 2 * pad }, s);
    decide(v, { x: r.w - rw - pad, y: pad, w: rw, h: r.h - 2 * pad }, s);
  } else {
    const ph = Math.min(210, r.h * 0.28);
    const pw = (r.w - 3 * pad) / 2;
    plantCard(v, { x: pad, y: pad, w: pw, h: ph }, s, false);
    plantCard(v, { x: pw + 2 * pad, y: pad, w: pw, h: ph }, s, true);
    label(v, '×', r.w / 2, ph / 2, { size: 26, align: 'center', color: v.th.muted, halo: true });
    const dh = Math.min(240, r.h * 0.33);
    kidsCard(v, { x: pad, y: ph + 2 * pad, w: r.w - 2 * pad, h: r.h - ph - dh - 4 * pad }, s);
    decide(v, { x: pad, y: r.h - dh - pad, w: r.w - 2 * pad, h: dh }, s);
  }
}

