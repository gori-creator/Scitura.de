/** Ansicht „Text“: Satz für Satz von der Geschichte zu den Ungleichungen. */
import { type Rect } from '../../../sim-core';
import { badge, box, colorOf, footer, inequality, linear, panel, paragraph, paraHeight, table, titleRow, text, type Base, type Message, type View } from './common';
import { Column, goalText, legend } from './layout';
import { fillTiles } from './tiles';
import { STORIES, type Story } from './stories';

export interface TextState {
  story: Story;
  /** 0: Variablen, 1 … n: Bedingungen, n + 1: Ziel */
  step: number;
}

export const textSteps = (s: Story): number => s.cons.length + 1;
const clampStep = (s: TextState) => Math.max(0, Math.min(textSteps(s.story), s.step));

export function textMessage(b: Base, s: TextState): Message {
  const st = clampStep(s);
  const n = s.story.cons.length;
  if (st === 0) return { tone: 'info', text: b.say('Zuerst festlegen: Wofür stehen x und y? Beide sind nie negativ.', 'First decide: what do x and y stand for? Neither is negative.') };
  if (st <= n) {
    const k = s.story.cons[st - 1]!;
    const word = k.ge ? b.say('„mindestens“ heißt ≥', '“at least” means ≥') : b.say('„höchstens“ oder „es gibt nur“ heißt ≤', '“at most” or “there are only” means ≤');
    return { tone: 'info', text: b.veiled ? b.say('Stelle die Ungleichung selbst auf.', 'Write down the inequality yourself.') : `${b.say('Satz', 'Sentence')} ${st}: ${inequality(b, k)}. ${word}.` };
  }
  return { tone: 'ok', text: b.say('Alles übersetzt: Ungleichungen für das Erlaubte, eine Zielfunktion für das Gewünschte.', 'All translated: inequalities for what is allowed, an objective function for what is wanted.') };
}

export function textResult(b: Base, s: TextState): string {
  const c = s.story.cons.map((k) => inequality(b, k)).join(';  ');
  return `${c};  x ≥ 0, y ≥ 0;  z = ${linear(b, s.story.p, s.story.q)} → ${s.story.goal}`;
}

export function drawText(v: View, r: Rect, s: TextState): void {
  const story = s.story;
  const st = clampStep(s);
  const n = story.cons.length;
  titleRow(v, story.title[v.lang], r.w);
  const bottom = footer(v, r, textMessage(v, s));
  const top = v.top!;
  const wide = !v.compact;
  const lw = wide ? Math.round((r.w - 24) * 0.55) : r.w - 16;
  const left = new Column(v, { x: 8, y: top, w: lw, h: bottom - top });
  const lang = v.lang;

  // Geschichte: breit alle schon gelesenen Sätze, schmal nur der aktuelle
  const sentence = (i: number) => (i === 0 ? `${story.intro[lang]}` : i <= n ? story.sentences[i - 1]![lang] : story.aim[lang]);
  const which = wide ? Array.from({ length: n + 2 }, (_, i) => i).filter((i) => i <= st) : st === 0 ? [0] : [0, st];
  for (const i of which) {
    const size = wide ? 14.5 : 13;
    const tx = i >= 1 && i <= n ? 30 : 10;
    const s_ = sentence(i);
    const h = paraHeight(v, s_, lw - tx - 8, size) + 12;
    const rect = left.rect(h);
    const color = i >= 1 && i <= n ? colorOf(v, i - 1) : v.th.series[1]!;
    if (i === st) box(v, rect, color, { active: true, fill: 0.1 });
    else panel(v, rect);
    if (i >= 1 && i <= n) badge(v, rect.x + 15, rect.y + 6 + size * 0.7, i, color);
    paragraph(v, s_, rect.x + tx, rect.y + 5, lw - tx - 8, { size });
  }
  if (!wide && st === 0) left.note(v.say(`x = ${story.xName.de}, y = ${story.yName.de}`, `x = ${story.xName.en}, y = ${story.yName.en}`), { weight: 700 });

  const right = wide ? new Column(v, { x: lw + 16, y: top, w: r.w - lw - 24, h: bottom - top }) : left;
  if (wide) right.note(v.say(`x = ${story.xName.de}, y = ${story.yName.de}`, `x = ${story.xName.en}, y = ${story.yName.en}`), { weight: 700 });
  const t = story.table;
  const rows = t.rows.map((row) => [row.name[lang], row.x, row.y, row.limit[lang]]);
  if (right.left > 110) {
    const h = table(v, { x: right.r.x, y: right.y, w: right.r.w, h: 110 }, ['', t.xHead[lang], t.yHead[lang], t.limitHead[lang]], rows, st >= 1 && st <= n ? [st - 1] : []);
    right.y += h + 6;
  }
  legend(right, story.cons, { show: Math.min(st, n), active: st - 1, veil: v.veiled, names: story.names });
  if (st > n && right.left > 40) right.note(v.veiled ? v.say('Ziel: Stelle z selbst auf.', 'Goal: write down z yourself.') : goalText(v, story.p, story.q, story.goal, story.zName), { weight: 700 });
  if (right.left >= 56) fillTiles(v, { x: right.r.x, y: right.y, w: right.r.w, h: right.left }, st === 0 ? story.tiles : st <= n ? story.tiles : story.more);
  if (wide && left.left >= 70) fillTiles(v, { x: left.r.x, y: left.y, w: left.r.w, h: Math.min(left.left, 190) }, story.more);
}

export const storyFor = (id: string): Story => STORIES[(id === 'eigen' ? 'werk' : id) as keyof typeof STORIES] ?? STORIES.werk;
