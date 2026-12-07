/**
 * Ansicht „Übung“: Rechenaufgabe mit vier Antworten. Die falschen Antworten
 * entstehen aus typischen Fehlern; die Rückmeldung nennt den Fehler und zeigt
 * den Rechenweg.
 */

import { formatNumber, roundRect, subText, withAlpha } from '../../../sim-core';
import { MISTAKE_TEXT, type QuizTask } from './model';
import { card, drawLines, inBox, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

export interface QuizSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  task: QuizTask;
  /** gewählte Antwort (Index) oder null */
  given: number | null;
  right: number;
  total: number;
  streak: number;
  /** Zeit seit der Antwort (s) */
  since: number;
}

export interface QuizHits {
  buttons: { index: number; box: Box }[];
}

/** Zahl einer Antwort mit sinnvollen Stellen. */
export function answerText(value: number, digits: number, unit: string, lang: Lang): string {
  const abs = Math.abs(value);
  // bei sehr kleinen oder großen Werten Stellen anpassen, damit die Zahl lesbar bleibt
  const d = abs >= 100 ? Math.min(digits, 1) : abs >= 1 ? Math.min(digits, 3) : abs >= 0.01 ? Math.max(digits, 3) : Math.max(digits, 5);
  return `${formatNumber(value, lang, { decimals: d })} ${unit}`;
}

export function drawQuizScene(g: CanvasRenderingContext2D, o: QuizSceneOptions): QuizHits {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const lang = o.lang;
  const q = o.task;
  const hits: QuizHits = { buttons: [] };

  // Kopf: Aufgabe und Zähler
  const top: Box = { x: o.box.x, y: o.box.y, w: o.box.w, h: Math.min(o.narrow ? 230 : 190, o.box.h * (o.narrow ? 0.4 : 0.36)) };
  card(g, t, top, rc.unknown);
  subText(g, de ? `Aufgabe ${q.n}` : `Task ${q.n}`, top.x + 18, top.y + 22, { size: 14, family: t.font, weight: 700, color: t.text, align: 'left' });
  subText(g, de ? `Richtig: ${o.right} von ${o.total}` : `Correct: ${o.right} of ${o.total}`, top.x + top.w - 16, top.y + 22, {
    size: 12.5,
    family: t.font,
    weight: 700,
    color: rc.ok,
    align: 'right',
  });
  if (o.streak >= 2)
    subText(g, de ? `${o.streak} richtig in Folge` : `${o.streak} correct in a row`, top.x + top.w - 16, top.y + 40, { size: 11.5, family: t.font, weight: 600, color: rc.ok, align: 'right' });
  drawLines(g, t, { x: top.x + 18, y: top.y + 44, w: top.w - 36, h: top.h - 52 }, [{ text: q.text[lang] }], o.narrow ? 14 : 16);

  // Antwortknöpfe: 2 × 2
  const btnArea: Box = { x: o.box.x, y: top.y + top.h + 12, w: o.box.w, h: Math.min(o.narrow ? 150 : 130, o.box.h * 0.26) };
  const cols = 2;
  const bw = (btnArea.w - 12) / cols;
  const bh = (btnArea.h - 10) / 2;
  q.options.forEach((opt, i) => {
    const r: Box = { x: btnArea.x + (i % cols) * (bw + 12), y: btnArea.y + Math.floor(i / cols) * (bh + 10), w: bw, h: bh };
    hits.buttons.push({ index: i, box: r });
    const chosen = o.given === i;
    const answered = o.given !== null;
    const right = opt.kind === 'right';
    const col = answered && right ? rc.ok : chosen ? rc.warn : t.muted;
    g.save();
    g.fillStyle = answered && (right || chosen) ? withAlpha(col, t.dark ? 0.3 : 0.15) : withAlpha(t.text, t.dark ? 0.06 : 0.035);
    roundRect(g, r.x, r.y, r.w, r.h, 10);
    g.fill();
    g.strokeStyle = withAlpha(col, answered && (right || chosen) ? 0.9 : 0.45);
    g.lineWidth = answered && (right || chosen) ? 2 : 1.2;
    g.stroke();
    g.restore();
    subText(g, `${'ABCD'[i]}`, r.x + 16, r.y + r.h / 2 + 5, { size: 13, family: t.font, weight: 700, color: t.muted });
    subText(g, answerText(opt.value, q.digits, q.unit, lang), r.x + r.w / 2 + 6, r.y + r.h / 2 + 6, { size: o.narrow ? 15 : 17, family: t.font, weight: 700, color: t.text });
  });

  // Rückmeldung
  const fb: Box = { x: o.box.x, y: btnArea.y + btnArea.h + 12, w: o.box.w, h: o.box.y + o.box.h - (btnArea.y + btnArea.h + 12) };
  if (fb.h < 40) return hits;
  if (o.given === null) {
    card(g, t, fb);
    drawLines(g, t, { x: fb.x + 18, y: fb.y + 12, w: fb.w - 36, h: fb.h - 20 }, [
      { text: de ? 'Tippe die richtige Antwort an.' : 'Tap the correct answer.', bold: true },
      {
        text: de
          ? 'Tipp: Stoffmenge der Maßlösung n = c · V, dann das Verhältnis aus der Gleichung, dann Verdünnung und Einheit.'
          : 'Hint: amount of titrant n = c · V, then the ratio from the equation, then dilution and unit.',
        head: true,
      },
    ]);
    return hits;
  }
  const kind = q.options[o.given]!.kind;
  const ok = kind === 'right';
  card(g, t, fb, ok ? rc.ok : rc.warn);
  const pulse = Math.max(0, 1 - o.since * 2);
  const lines: CardLine[] = [
    { text: ok ? MISTAKE_TEXT.right[lang] : `${de ? 'Leider nicht.' : 'Not quite.'} ${MISTAKE_TEXT[kind][lang]}`, color: ok ? rc.ok : rc.warn, bold: true },
    { text: de ? 'Rechenweg' : 'Working', head: true },
    { text: q.solution[lang] },
    { text: de ? '„Neue Aufgabe“ für die nächste.' : '“New task” for the next one.', head: true },
  ];
  drawLines(g, t, { x: fb.x + 20 + pulse * 4, y: fb.y + 12, w: fb.w - 40, h: fb.h - 20 }, lines, o.narrow ? 13 : 14);
  return hits;
}

export function answerAt(h: QuizHits, x: number, y: number): number | null {
  for (const b of h.buttons) if (inBox(b.box, x, y)) return b.index;
  return null;
}
