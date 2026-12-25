/** Viele Faktoren und Potenzen. */
import { roundRect, text, withAlpha } from '../../../sim-core';
import { baseSize, clamp, kit, type View } from './common';
import { partialProducts, product } from './model';

export function drawVieleScene(v: View, W: number, H: number, u: number): void {
  const { g, th, p, say, tr } = v;
  const { n, par, font, colOf, fitText, fitWrap, numberCard, dot } = kit(v);
  void say;
  const veil = v.veiled;
  const factors = (): number[] => {
    const nn = Math.min(p.nn, p.nf);
    return Array.from({ length: p.nf }, (_, i) => (i < nn ? -p.fv : p.fv));
  };
  /* ---------- Viele Faktoren ---------- */
  function drawViele(g: CanvasRenderingContext2D, W: number, H: number, u: number): void {
    const th = v.th;
    const S = baseSize(W, H);
    const f = factors();
    const parts = partialProducts(f);
    const k = f.filter((x) => x < 0).length;
    const m = S;
    text(g, tr('vTitle', { n: f.length, k }), W / 2, m + S * 0.5, { font: font(800, S * 1.05), color: th.text });
    const gap = S * 1.4;
    const cw = Math.min(S * 6, H * 0.2, (W - 2 * m - (f.length - 1) * gap) / f.length);
    const ch = cw * 0.78;
    const total = f.length * cw + (f.length - 1) * gap;
    const x0 = (W - total) / 2;
    const y0 = H * 0.2;
    const shown = u >= 1 ? f.length : Math.floor(u * f.length * 1.0001);
    // Faktoren
    f.forEach((x, i) => {
      const cx = x0 + i * (cw + gap);
      numberCard(cx, y0, cw, ch, n(x), colOf(x), { strong: i < shown && x < 0 });
      if (i > 0) text(g, '·', cx - gap / 2, y0 + ch / 2, { font: font(800, S * 1.3), color: th.muted });
    });
    // Zwischenergebnisse und Vorzeichen-Schalter darunter
    const yP = y0 + ch + S * 2.2;
    text(g, tr('vStep'), x0, yP - S * 1.2, { font: font(600, S * 0.75), color: th.muted, align: 'left' });
    f.forEach((x, i) => {
      if (i >= shown || veil) return;
      const cx = x0 + i * (cw + gap) + cw / 2;
      const v = parts[i]!;
      const col = colOf(v);
      const pw = Math.min(cw, S * 4.2);
      roundRect(g, cx - pw / 2, yP, pw, S * 1.8, S * 0.9);
      g.fillStyle = withAlpha(col, 0.14);
      g.fill();
      fitText(n(v), cx, yP + S * 0.92, pw - 6, 800, S * 1.05, col, 'center');
      if (x < 0 && i > 0) {
        // Passt der Hinweis nicht unter ein Kärtchen, stehen benachbarte Hinweise versetzt in zwei Reihen
        // bei schmalen Kärtchen nur das Zeichen, sonst überlappen die Hinweise
        const flip = cw < S * 3.4 ? '⇅' : `⇅ ${tr('vFlip')}`;
        g.font = font(600, Math.max(11, S * 0.72));
        const wide = g.measureText(flip).width > cw + gap * 0.9;
        const stagger = wide && i % 2 === 0 ? S * 1.15 : 0;
        // am Rand nach innen schieben, damit der Hinweis nicht abgeschnitten wird
        const maxW = wide ? 2 * (cw + gap) - 8 : cw + gap * 0.6;
        const half = Math.min(maxW, g.measureText(flip).width) / 2;
        fitText(flip, clamp(cx, half + 4, W - half - 4), yP + S * 2.6 + stagger, maxW, 600, S * 0.72, th.series[1]!, 'center');
      }
    });
    // Ergebnis groß, wenn alle Faktoren verrechnet sind
    if (veil) {
      text(g, '= ?', W / 2, Math.min(H * 0.74, yP + S * 6.5), { font: font(800, S * 2.3), color: th.text });
      return;
    }
    if (u < 1) return;
    const res = product(f);
    const yR = Math.min(H * 0.74, yP + S * 6.5);
    text(g, `= ${n(res)}`, W / 2, yR, { font: font(800, S * 2.3), color: colOf(res) });
    const extra = fitWrap(tr(k % 2 === 0 ? 'vEven' : 'vOdd', { k }), W / 2, yR + S * 2.1, W - 2 * m, 600, S, th.text);
    if (k === f.length || k === 0) {
      const b = f[0]!;
      const sup = String(f.length).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
      fitText(tr('vPow', { f: `${par(b)}${sup}`, p: n(res) }), W / 2, yR + S * 3.6 + extra, W - 2 * m, 500, S * 0.9, th.muted, 'center');
      // „−2⁴“ ohne Klammer: die Hochzahl gehört nur zur 2
      if (k === f.length && f.length % 2 === 0) fitWrap(tr('vNoPar', { b: n(-b), e: sup, r: n(-res) }), W / 2, yR + S * 5.2 + extra, W - 2 * m, 600, S * 0.9, th.series[1]!);
    }
  }

  drawViele(v.g, W, H, u);
}
