/** Punkt vor Strich mit Vorzeichen, Schritt für Schritt. */
import { drawCard, roundRect, text, withAlpha } from '../../../sim-core';
import { baseSize, kit, type View } from './common';
import type { Expr } from './model';

export function drawPunktScene(v: View, W: number, H: number, expr: Expr, pStep: number): void {
  const { g, th, p, say, tr } = v;
  const { n, par, font, colOf, fitText, fitWrap, numberCard, dot } = kit(v);
  void say;
  const NOTE_KEY = { start: 'pStart', dot: 'pDot', signs: 'pSigns', sum: 'pSum' } as const;
  /* ---------- Punkt vor Strich ---------- */
  function drawPunkt(g: CanvasRenderingContext2D, W: number, H: number): void {
    const th = v.th;
    const S = baseSize(W, H);
    const narrow = W < 560;
    const m = S * 1.2;
    const steps = expr.steps.length;
    const fs = S * (narrow ? 1.45 : 1.7);
    const lh = Math.min(narrow ? fs * 3.6 : fs * 2.8, (H - S * 4) / steps);
    const blockH = lh * steps;
    let y = Math.max(m + fs, (H - S * 3 - blockH) / 2 + lh / 2);
    const card = { x: m * 0.6, y: y - lh / 2 - S * 0.4, w: W - m * 1.2, h: blockH + S * 0.8 };
    drawCard(g, card, th, th.series[0]);
    const noteX = narrow ? 0 : W * 0.58;
    for (let i = 0; i < steps; i++) {
      const visible = i <= pStep && !(v.veiled && i > 0);
      const cur = i === pStep;
      const last = i === steps - 1;
      const s0 = (i === 0 ? '' : '= ') + expr.steps[i]!;
      if (!visible) fitText(v.veiled && i <= pStep ? '= ?' : '= …', m + S * 0.4, narrow ? y - fs * 0.35 : y, W - m * 2, 600, fs, withAlpha(th.text, 0.18));
      if (visible) {
        if (cur) {
          g.fillStyle = withAlpha(last ? th.series[2]! : th.series[0]!, 0.1);
          roundRect(g, card.x + S * 0.4, y - lh / 2 + S * 0.25, card.w - S * 0.8, lh - S * 0.5, S * 0.5);
          g.fill();
        }
        fitText(s0, m + S * 0.4, narrow ? y - fs * 0.35 : y, (narrow ? W : noteX) - m * 2, cur ? 800 : 600, fs, cur ? (last ? th.series[2]! : th.series[0]!) : withAlpha(th.text, 0.55));
        const note = tr(NOTE_KEY[expr.notes[i]!]);
        if (!narrow) fitText(note, noteX, y, W - noteX - m, 500, S * 0.85, cur ? th.text : th.muted);
        else fitText(note, m + S * 0.4, y + fs * 0.75, W - m * 2, 500, S * 0.75, th.muted);
      }
      y += lh;
    }
    text(g, tr('pStep', { i: pStep + 1, n: steps }), m, H - m, { font: font(700, S * 0.85), color: th.muted, align: 'left' });
    for (let i = 0; i < steps; i++) {
      g.beginPath();
      g.arc(W - m - (steps - 1 - i) * S * 1.4, H - m, S * 0.38, 0, Math.PI * 2);
      g.fillStyle = i <= pStep ? th.series[0]! : withAlpha(th.muted, 0.25);
      g.fill();
    }
  }

  drawPunkt(v.g, W, H);
}
