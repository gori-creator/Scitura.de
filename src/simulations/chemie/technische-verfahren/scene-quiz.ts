import { text, wrapLines, withAlpha, font, type V } from './common';
import { type Task } from './model';

export interface QuizState {
  n: number;
  task: Task;
  answer: string;
  verdict: boolean | null;
  tries: number;
  bad: boolean;
  score: { right: number; all: number };
}

export function drawQuiz(v: V, s: QuizState): void {
  const g = v.g;
  const t = v.th;
  const narrow = v.W < 600;
  const pad = narrow ? 18 : 32;
  const maxW = Math.min(v.W - 2 * pad, 760);
  const lang = v.lang;
  const tx = (de: string, en: string) => (lang === 'de' ? de : en);
  let y = pad;
  const par = (str: string, size: number, weight: number, color: string, x = pad, w = maxW): void => {
    g.save();
    g.font = font(v, size, weight);
    g.fillStyle = color;
    g.textAlign = 'left';
    g.textBaseline = 'top';
    for (const l of wrapLines(g, str, w)) {
      g.fillText(l, x, y);
      y += size * 1.38;
    }
    g.restore();
  };
  par(`${tx('Aufgabe', 'Task')} ${s.n} · ${s.task.level === 1 ? tx('Grundniveau', 'Basic level') : tx('erhöhtes Niveau', 'Advanced level')}`, narrow ? 13 : 15, 700, t.series[0]!);
  y += 6;
  const fs = narrow ? 15 : 17;
  par(s.task.text[lang], fs, 600, t.text);
  y += 6;
  if (s.task.choices.length) {
    s.task.choices.forEach((c, i) => par(`(${i + 1})  ${c[lang]}`, fs - 2, 600, t.series[4]!, pad + 10, maxW - 10));
    y += 4;
  }
  const ans = s.answer.trim();
  const hint = s.task.choices.length ? tx('Gib die Nummer der richtigen Antwort ein und tippe auf „Prüfen“.', 'Enter the number of the right answer and tap “Check”.') : tx('Gib deine Antwort unten ein und tippe auf „Prüfen“.', 'Enter your answer below and tap “Check”.');
  par(ans ? `${tx('Deine Antwort', 'Your answer')}: ${ans}` : hint, narrow ? 13 : 15, 500, t.muted);
  y += 6;
  if (s.bad) {
    par(tx('Bitte eine Zahl eingeben.', 'Please enter a number.'), 14, 600, t.series[3]!);
    y += 4;
  }
  if (s.verdict !== null) {
    par(s.verdict ? tx('Richtig!', 'Correct!') : tx('Noch nicht. Versuch es noch einmal.', 'Not yet. Try again.'), narrow ? 19 : 23, 800, s.verdict ? t.series[2]! : t.series[3]!);
    y += 4;
    if (s.verdict || s.tries >= 2) {
      par(`${tx('Lösung', 'Solution')}:`, narrow ? 13 : 15, 700, t.text);
      par(s.task.solution[lang], narrow ? 13 : 14, 500, t.text);
    }
  }
  const n = Math.min(10, s.score.all);
  const sx = v.W / 2 - 90;
  for (let i = 0; i < 10; i++) {
    g.beginPath();
    g.arc(sx + i * 20, v.H - 20, 6, 0, Math.PI * 2);
    g.fillStyle = i < n ? (i < s.score.right ? t.series[2]! : t.series[3]!) : withAlpha(t.muted, 0.25);
    g.fill();
  }
  text(v, tx('Punkte der ersten zehn Versuche', 'Points of the first ten tries'), v.W / 2, v.H - 38, { size: 11, weight: 500, color: t.muted, align: 'center' });
}
