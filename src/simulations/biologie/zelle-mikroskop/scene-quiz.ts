/**
 * Ansicht „Üben“: Frage, Bild (falls vorhanden), Antworten zum Antippen oder
 * Zahleneingabe; Lösungsweg nach richtiger Antwort oder zwei Versuchen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, drawOrganelle, label, loc, paragraph, wrap, type BioView, type OrganelleId } from '../../../sim-core/bio';
import { drawCell } from './cells';
import type { Picture, QuizTask } from './tasks';

export interface QuizState {
  task: QuizTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

function picture(v: BioView, p: Picture, box: Rect): void {
  const g = v.g;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  if (p.kind === 'organelle') drawOrganelle(g, v.th, p.id as OrganelleId, cx, cy, Math.min(box.w * 0.42, box.h * 0.62));
  else if (p.kind === 'cell') drawCell(g, v.th, p.type, box, { deep: false });
  else {
    // Sehfeld mit gleich langen Zellen im Durchmesser
    const R = Math.min(box.w, box.h) / 2 - 4;
    g.save();
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fillStyle = '#fbf8ee';
    g.fill();
    g.clip();
    const len = (2 * R) / p.count;
    const h = Math.min(len * 0.7, R * 0.3);
    g.strokeStyle = '#8a6420';
    g.fillStyle = 'rgba(184,120,20,0.14)';
    g.lineWidth = 1.5;
    for (let row = -4; row <= 4; row++) {
      const shift = row ? ((row * 0.37) % 1) * len : 0;
      for (let k = -1; k <= p.count; k++) {
        roundRect(g, cx - R + k * len + shift, cy + (row - 0.5) * h, len, h, Math.min(5, len * 0.2));
        g.fill();
        g.stroke();
      }
    }
    g.strokeStyle = '#14181f';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx - R, cy);
    g.lineTo(cx + R, cy);
    g.stroke();
    g.restore();
    g.strokeStyle = '#232a35';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.stroke();
  }
}

export function drawQuiz(v: BioView, r: Rect, s: QuizState): void {
  const pad = 10;
  const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const accent = s.task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  const wide = c.w >= 620;
  let y = cardTitle(v, c, `${v.tr('qTitle', { n: s.task.n })} · ${v.tr(s.task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, accent);
  const bottom = c.y + c.h - 10;
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (c.w >= 560) label(v, score, c.x + c.w - 16, c.y + 22, { size: 12.5, align: 'right', color: v.th.muted });
  else {
    label(v, score, c.x + 16, y + 2, { size: 12.5, color: v.th.muted });
    y += 20;
  }
  const x0 = c.x + 16;
  let w = c.w - 32;
  const pic = s.task.picture;
  if (pic && wide) {
    const pw = c.w * 0.42;
    picture(v, pic, { x: c.x + c.w - pw - 14, y: y + 6, w: pw, h: bottom - y - 20 });
    w -= pw + 14;
  }
  y += paragraph(v, loc(v, s.task.question), x0, y, w, { size: wide ? 17 : 15, weight: 600 }) + 10;
  if (pic && !wide) {
    const ph = Math.min(180, c.h * 0.26);
    picture(v, pic, { x: x0, y, w, h: ph });
    y += ph + 12;
  }
  if (s.task.options) {
    y += paragraph(v, v.tr('qHow'), x0, y, w, { size: 12.5, color: v.th.muted }) + 6;
    s.task.options.forEach((o, i) => {
      const lines = Math.min(3, wrap(v, loc(v, o), w - 46, 14.5).length);
      const h = Math.max(40, 18 + lines * 19);
      const selected = s.answer.trim() === String(i + 1);
      const correct = s.verdict === 'ok' && i === s.task.answer;
      const rr = { x: x0, y, w, h };
      roundRect(v.g, rr.x, rr.y, rr.w, rr.h, 10);
      v.g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.16) : selected ? withAlpha(accent, v.th.dark ? 0.22 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
      v.g.fill();
      v.g.strokeStyle = correct ? v.th.series[2]! : selected ? accent : withAlpha(v.th.text, 0.15);
      v.g.lineWidth = selected || correct ? 2 : 1;
      v.g.stroke();
      label(v, String(i + 1), rr.x + 17, rr.y + rr.h / 2, { size: 15, weight: 700, align: 'center', color: accent });
      paragraph(v, loc(v, o), rr.x + 36, rr.y + (rr.h - lines * 19) / 2 + 1, rr.w - 46, { size: 14.5, lineHeight: 19, maxH: 3 * 19 });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${loc(v, o)}`);
      y += h + 6;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum', { unit: s.task.unit === 'µm' ? ' (µm)' : '' }), x0, y, w, { size: 13, color: v.th.muted }) + 8;
    const box = { x: x0, y, w: Math.min(260, w), h: 46 };
    roundRect(v.g, box.x, box.y, box.w, box.h, 10);
    v.g.fillStyle = withAlpha(v.th.text, 0.04);
    v.g.fill();
    v.g.strokeStyle = withAlpha(v.th.text, 0.2);
    v.g.lineWidth = 1;
    v.g.stroke();
    label(v, s.answer.trim() ? v.tr('qYour', { a: `${s.answer.trim()} ${s.task.unit}` }) : `? ${s.task.unit}`, box.x + 14, box.y + box.h / 2, { size: 17, weight: 650 });
    y += box.h + 8;
  }
  y += 4;
  if (s.verdict) {
    const col = s.verdict === 'ok' ? v.th.series[2] : v.th.series[1];
    y += paragraph(v, v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qBad'), x0, y, w, { size: 15, weight: 700, color: col, maxH: Math.max(14, bottom - y) }) + 8;
  }
  if ((s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2)) && bottom - y > 34) {
    label(v, v.tr('qSol'), x0, y + 6, { size: 14, weight: 700 });
    y += 16;
    paragraph(v, loc(v, s.task.solution), x0, y, w, { size: 14, maxH: Math.max(20, bottom - y) });
  }
}
