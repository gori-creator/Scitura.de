/** Klammern auflösen: Karten wandern und klappen um. */
import { ease, text } from '../../../sim-core';
import { baseSize, kit, seg, type View } from './common';
import { bracketText, expandBracket, sumText } from './model';

export function drawKlammerScene(v: View, W: number, H: number, u: number): void {
  const { g, th, p, say, tr } = v;
  const { n, par, font, colOf, fitText, fitWrap, numberCard, dot } = kit(v);
  void say;
  const kTerms = () => [p.k1, p.k2, p.k3];
  /* ---------- Klammern auflösen ---------- */
  function drawKlammer(g: CanvasRenderingContext2D, W: number, H: number, u: number): void {
    const th = v.th;
    const S = baseSize(W, H);
    const narrow = W < 560;
    const t = kTerms();
    const out = expandBracket(p.kf, t);
    const gap = S * (narrow ? 0.7 : 1.2);
    const labelW = narrow ? 0 : S * 6;
    const cw = Math.min(S * 7.5, H * 0.3, (W - S * 2 - labelW - 2 * gap) / 3);
    const ch = cw * 0.66;
    const total = 3 * cw + 2 * gap;
    const x0 = (W - total) / 2 + labelW / 2;
    const y1 = H * 0.3;
    const y2 = H * 0.62;
    fitText(bracketText(p.kf, t), W / 2, S * 1.6, W - S * 2, 800, S * 1.6, th.text, 'center');
    if (!narrow) {
      text(g, tr('kBefore'), x0 - S, y1, { font: font(700, S * 0.85), color: th.muted, align: 'right' });
      text(g, tr('kAfter'), x0 - S, y2, { font: font(700, S * 0.85), color: th.muted, align: 'right' });
    }
    const card = (x: number, y: number, num: number, scaleX: number) => {
      g.save();
      g.translate(x + cw / 2, y);
      g.scale(Math.max(0.02, Math.abs(scaleX)), 1);
      numberCard(-cw / 2, -ch / 2, cw, ch, Math.abs(scaleX) > 0.25 ? (num > 0 ? '+' : '') + n(num) : '', colOf(num));
      g.restore();
    };
    t.forEach((num, i) => card(x0 + i * (cw + gap), y1, num, 1));
    // Karten wandern nach unten und klappen bei negativem Faktor um
    out.forEach((val, i) => {
      if (v.veiled) {
        numberCard(x0 + i * (cw + gap), y2 - ch / 2, cw, ch, '?', th.muted);
        return;
      }
      const x = x0 + i * (cw + gap);
      const y = y1 + (y2 - y1) * ease.inOutCubic(Math.min(1, u * 1.6));
      const flipU = seg(u, 0.5, 1);
      const flips = p.kf < 0;
      const sx = flips ? Math.cos(flipU * Math.PI) : 1;
      const shown = flips ? (u < 0.75 ? t[i]! : val) : u < 0.5 ? t[i]! : val;
      card(x, y, shown, sx);
      if (u >= 1 && p.kf !== 1 && p.kf !== -1) text(g, `${par(p.kf)} · ${par(t[i]!)}`, x + cw / 2, y + ch / 2 + S, { font: font(500, S * 0.8), color: th.muted });
    });
    if (u >= 1 && !v.veiled) {
      const fs2 = S * 1.35;
      const yR = y2 + ch / 2 + S * 3.2;
      fitText(`= ${sumText(out)} = ${n(out[0]! + out[1]! + out[2]!)}`, W / 2, yR, W - S * 2, 800, fs2, colOf(out[0]! + out[1]! + out[2]!), 'center');
      fitText(tr('kCheck', { k: par(p.kf), s: n(t[0]! + t[1]! + t[2]!), r: n(p.kf * (t[0]! + t[1]! + t[2]!)) }), W / 2, yR + fs2 * 1.5, W - S * 2, 500, S * 0.9, th.muted, 'center');
    }
  }

  drawKlammer(v.g, W, H, u);
}
