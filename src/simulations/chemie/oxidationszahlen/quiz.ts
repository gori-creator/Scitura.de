/**
 * Ansicht „Übung“: Ein Teilchen mit markiertem Element; die Oxidationszahl
 * wird auf einer Knopfreihe (−IV … +VIII) angetippt. Danach Rückmeldung
 * mit typischem Fehler und dem Rechenweg nach den Regeln, dazu der Zähler.
 */
import { roundRect, subText, withAlpha } from '../../../sim-core';
import { oxidationByRules, oxidationText } from '../../../sim-core/chem';
import { drawFormula, formulaWidth } from './formula-draw';
import { QUIZ_MAX, QUIZ_MIN, quizFeedback, RULE_TEXT, type QuizItem } from './model';
import { sumLine, type OxStyle } from './rules';
import { card, drawLines, inBox, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

export interface QuizSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  item: QuizItem;
  number: number;
  /** gegebene Antwort oder null */
  given: number | null;
  right: number;
  total: number;
  /** Folge richtiger Antworten */
  streak: number;
  style: OxStyle;
  time: number;
  /** Zeit seit der Antwort (s) */
  since: number;
}

export interface QuizHits {
  buttons: { value: number; box: Box }[];
}

export function drawQuizScene(g: CanvasRenderingContext2D, o: QuizSceneOptions): QuizHits {
  const { theme: t, lang, box, narrow, item } = o;
  const de = lang === 'de';
  const rc = roleColors(t);
  const hits: QuizHits = { buttons: [] };
  const answered = o.given !== null;
  const correct = answered && o.given === item.answer;

  const topH = narrow ? box.h * 0.3 : box.h * 0.36;
  const top: Box = { x: box.x, y: box.y, w: box.w, h: topH };
  const rows = narrow ? 2 : 1;
  const btnArea: Box = { x: box.x, y: top.y + top.h + 8, w: box.w, h: narrow ? 108 : 64 };
  const fb: Box = { x: box.x, y: btnArea.y + btnArea.h + 8, w: box.w, h: box.y + box.h - (btnArea.y + btnArea.h + 8) };

  /* --- Aufgabe ----------------------------------------------------- */
  card(g, t, top, answered ? (correct ? rc.ok : rc.warn) : rc.unknown);
  subText(g, de ? `Aufgabe ${o.number}` : `Task ${o.number}`, top.x + 18, top.y + 22, { size: 13, family: t.font, weight: 700, color: t.muted, align: 'left' });
  subText(g, de ? `Richtig: ${o.right} von ${o.total}` : `Correct: ${o.right} of ${o.total}`, top.x + top.w - 16, top.y + 22, {
    size: 13,
    family: t.font,
    weight: 700,
    color: o.total ? rc.ok : t.muted,
    align: 'right',
  });
  if (o.streak >= 3)
    subText(g, de ? `${o.streak} richtig in Folge` : `${o.streak} correct in a row`, top.x + top.w - 16, top.y + 40, { size: 11.5, family: t.font, weight: 600, color: rc.ok, align: 'right' });
  const question = de ? `Welche Oxidationszahl hat ${item.element} in` : `What is the oxidation number of ${item.element} in`;
  subText(g, question, top.x + top.w / 2, top.y + 48, { size: narrow ? 13 : 15, family: t.font, weight: 600, color: t.text });
  let size = Math.min(50, (top.h - 66) * 0.5);
  while (size > 18 && formulaWidth(g, item.formula, size, t.font) > top.w - 40) size -= 1;
  const fw = formulaWidth(g, item.formula, size, t.font);
  // Grundlinie so hoch, dass auch die Tiefzahlen frei über dem Kartenrand stehen
  const pulse = answered ? 0 : 0.5 + 0.5 * Math.sin(o.time * 3);
  drawFormula(g, t, item.formula, top.x + (top.w - fw) / 2, top.y + top.h - Math.max(16, size * 0.24 + 14), {
    size,
    family: t.font,
    color: t.text,
    highlight: (el) => (el === item.element ? rc.unknown : null),
    elementColor: (el) => (el === item.element && !answered ? withAlpha(t.text, 0.75 + 0.25 * pulse) : null),
    annotate: (el) =>
      el === item.element ? (answered ? { text: oxidationText(item.answer, o.style), color: correct ? rc.ok : rc.warn, boxed: true } : { text: '?', color: rc.unknown, boxed: true }) : null,
  });

  /* --- Knöpfe ------------------------------------------------------ */
  const values: number[] = [];
  for (let v = QUIZ_MIN; v <= QUIZ_MAX; v++) values.push(v);
  const perRow = Math.ceil(values.length / rows);
  const gap = 6;
  const bw = (btnArea.w - gap * (perRow - 1)) / perRow;
  const bh = (btnArea.h - gap * (rows - 1)) / rows;
  // eine Schriftgröße für alle Knöpfe, nach der breitesten Zahl
  g.save();
  g.font = `700 100px ${t.font}`;
  const widest = Math.max(...values.map((v) => g.measureText(oxidationText(v, o.style)).width)) / 100;
  g.restore();
  const fs = Math.max(11, Math.min(18, (bw - 8) / widest, bh * 0.42));
  values.forEach((v, i) => {
    const r = Math.floor(i / perRow);
    const c = i % perRow;
    const b: Box = { x: btnArea.x + c * (bw + gap), y: btnArea.y + r * (bh + gap), w: bw, h: bh };
    const isGiven = o.given === v;
    const isAnswer = answered && v === item.answer;
    const color = isAnswer ? rc.ok : isGiven ? rc.warn : null;
    g.save();
    g.fillStyle = color ? withAlpha(color, t.dark ? 0.35 : 0.2) : withAlpha(t.text, t.dark ? 0.1 : 0.05);
    g.strokeStyle = color ?? withAlpha(t.text, 0.25);
    g.lineWidth = color ? 2 : 1;
    roundRect(g, b.x, b.y, b.w, b.h, 8);
    g.fill();
    g.stroke();
    g.restore();
    const label = oxidationText(v, o.style);
    subText(g, label, b.x + b.w / 2, b.y + b.h / 2 + 0.5, { size: fs, family: t.font, weight: 700, color: color ?? t.text });
    hits.buttons.push({ value: v, box: b });
  });

  /* --- Rückmeldung ------------------------------------------------- */
  card(g, t, fb, answered ? (correct ? rc.ok : rc.warn) : undefined);
  const lines: CardLine[] = [];
  if (!answered) {
    lines.push({ text: de ? 'Tippe die Oxidationszahl an.' : 'Tap the oxidation number.', bold: true });
    lines.push({ text: de ? 'Tipp: Regeln anwenden, Rest aus der Summe = Ladung.' : 'Hint: apply the rules, the rest from sum = charge.', color: t.muted });
  } else {
    lines.push({
      text: correct ? (de ? 'Richtig!' : 'Correct!') : de ? `Leider nicht: ${oxidationText(o.given!, o.style)}` : `Not quite: ${oxidationText(o.given!, o.style)}`,
      bold: true,
      color: correct ? rc.ok : rc.warn,
    });
    const hint = quizFeedback(item, o.given!);
    if (hint) lines.push({ text: hint[lang], color: rc.warn });
    const r = oxidationByRules(item.formula);
    lines.push({ text: de ? 'Rechenweg' : 'Working', head: true });
    for (const s of r.steps) {
      const txt = s.rule === 'sum' ? (de ? 'aus der Summe' : 'from the sum') : RULE_TEXT[s.rule]![lang].replace(/:\s*[−+]?[IVX0]+$/, '');
      lines.push({ text: `${s.element}: ${txt} → ${oxidationText(s.value, o.style)}`, color: s.element === item.element ? rc.unknown : undefined });
    }
    if (r.steps.length > 1 && r.steps.at(-1)?.rule === 'sum') {
      const sl = sumLine(r, lang);
      lines.push({ text: `${sl.line}${sl.result ? `  →  ${sl.result}` : ''}`, color: t.muted });
    }
    if (r.conflict)
      lines.push({
        text: de ? `Ausnahme: ${RULE_TEXT[r.conflict.rule]!.de} gilt hier nicht.` : `Exception: ${RULE_TEXT[r.conflict.rule]!.en} does not apply here.`,
        color: rc.warn,
      });
    lines.push({ text: de ? 'Weiter mit „Neue Aufgabe“.' : 'Continue with “New task”.', color: t.muted });
  }
  drawLines(g, t, { x: fb.x + 18, y: fb.y + 12, w: fb.w - 32, h: fb.h - 20 }, lines);
  if (answered && o.since < 1.2) {
    // kurzes Aufleuchten des Rahmens
    g.save();
    g.strokeStyle = withAlpha(correct ? rc.ok : rc.warn, 1 - o.since / 1.2);
    g.lineWidth = 4;
    roundRect(g, top.x + 2, top.y + 2, top.w - 4, top.h - 4, 12);
    g.stroke();
    g.restore();
  }
  return hits;
}

/** Knopf unter dem Finger. */
export function buttonAt(h: QuizHits, x: number, y: number): number | null {
  for (const b of h.buttons) if (inBox(b.box, x, y)) return b.value;
  return null;
}
