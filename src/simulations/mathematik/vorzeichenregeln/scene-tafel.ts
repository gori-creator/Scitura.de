/** Einmaleins-Tafel mit Vorzeichen; ein Feld antippen wählt die Aufgabe. */
import { drawCard, roundRect, text, textOn, withAlpha } from '../../../sim-core';
import { baseSize, clamp, kit, seg, type View } from './common';
import { sign } from './model';

export function drawTafelScene(v: View, W: number, H: number, u: number): void {
  const { g, th, p, say, tr } = v;
  const { n, par, font, colOf, fitText, fitWrap, numberCard, dot } = kit(v);
  void say;
  const veil = v.veiled;
  /* ---------- Einmaleins-Tafel ---------- */
  function drawTafel(g: CanvasRenderingContext2D, W: number, H: number, u: number): void {
    const th = v.th;
    const S = baseSize(W, H);
    const narrow = W < 560;
    const N = 6;
    const cells = 2 * N + 2;
    const m = S * 0.8;
    // Tafel links (bzw. oben), Erklärung rechts (bzw. unten)
    const sideW = narrow ? 0 : Math.min(S * 15, W * 0.34);
    const areaW = W - 2 * m - (narrow ? 0 : sideW + S);
    const areaH = narrow ? H * 0.68 : H - 2 * m - S * 1.6;
    const cs = Math.min(areaW / cells, areaH / cells);
    const gx = m + (areaW - cells * cs) / 2;
    const gy = m + S * 1.6 + (areaH - cells * cs) / 2;
    text(g, tr('tTitle'), gx + (cells * cs) / 2, m + S * 0.6, { font: font(800, S * 1.05), color: th.text });
    const fsz = clamp(cs * 0.42, 9, S * 1.05);
    // Viertel erscheinen nacheinander: + · +, − · −, + · −, − · +
    const quarterAt = (a: number, b: number) => (a > 0 && b > 0 ? 0 : a < 0 && b < 0 ? 0.22 : a > 0 && b < 0 ? 0.44 : 0.66);
    for (let i = 0; i < cells; i++) {
      for (let j = 0; j < cells; j++) {
        const a = N - (i - 1);
        const b = j - 1 - N;
        const x = gx + j * cs;
        const y = gy + i * cs;
        if (i === 0 && j === 0) {
          text(g, '·', x + cs / 2, y + cs / 2, { font: font(800, fsz * 1.4), color: th.muted });
          continue;
        }
        if (i === 0 || j === 0) {
          const v = i === 0 ? b : a;
          const sel = (i === 0 && b === p.b) || (j === 0 && a === p.a);
          roundRect(g, x + 1, y + 1, cs - 2, cs - 2, Math.min(6, cs * 0.2));
          g.fillStyle = sel ? withAlpha(th.text, 0.2) : withAlpha(th.text, 0.06);
          g.fill();
          text(g, n(v), x + cs / 2, y + cs / 2 + 1, { font: font(800, fsz), color: colOf(v) === th.muted ? th.text : colOf(v) });
          continue;
        }
        const res = a * b;
        v.hit(`t:${a}:${b}`, { x, y, w: cs, h: cs }, `${par(a)} · ${par(b)}`);
        if (veil) {
          roundRect(g, x + 1, y + 1, cs - 2, cs - 2, Math.min(5, cs * 0.18));
          g.fillStyle = withAlpha(th.text, a === p.a || b === p.b ? 0.14 : 0.05);
          g.fill();
          if (a === p.a && b === p.b) text(g, '?', x + cs / 2, y + cs / 2 + 1, { font: font(800, fsz), color: th.text });
          continue;
        }
        const appear = res === 0 ? 1 : seg(u, quarterAt(a, b), quarterAt(a, b) + 0.2);
        const sel = a === p.a && b === p.b;
        const line = a === p.a || b === p.b;
        const col = colOf(res);
        roundRect(g, x + 1, y + 1, cs - 2, cs - 2, Math.min(5, cs * 0.18));
        g.fillStyle = res === 0 ? withAlpha(th.text, 0.04) : withAlpha(col, (sel && u >= 1 ? 1 : line ? 0.24 : 0.11) * appear);
        g.fill();
        if (appear > 0.05 && (cs > 21 || sel)) {
          g.save();
          g.globalAlpha = appear;
          text(g, n(res), x + cs / 2, y + cs / 2 + 1, { font: font(sel ? 800 : 600, fsz), color: sel && u >= 1 ? textOn(col, th) : res === 0 ? th.muted : col });
          g.restore();
        }
      }
    }
    // Erklärung der vier Viertel
    const box = narrow ? { x: m, y: gy + cells * cs + S, w: W - 2 * m, h: H - (gy + cells * cs + S) - m } : { x: W - m - sideW, y: gy, w: sideW, h: cells * cs };
    if (box.h < S * 4) return;
    drawCard(g, box, th, th.series[0]);
    const pad = S;
    const rules: [string, number, number][] = [
      ['+ · + = +', 1, 0],
      ['− · − = +', 1, 0.22],
      ['+ · − = −', -1, 0.44],
      ['− · + = −', -1, 0.66],
    ];
    const eq = `${par(p.a)} · ${par(p.b)} = ${veil ? '?' : n(p.a * p.b)}`;
    if (narrow) {
      const cw = (box.w - pad * 2) / 2;
      rules.forEach(([t, s0, at], i) => {
        if (u < at) return;
        text(g, t, box.x + pad + cw * (i % 2) + cw / 2, box.y + pad + S * 0.6 + Math.floor(i / 2) * S * 1.6, { font: font(800, S), color: colOf(s0) });
      });
      if (u >= 1) fitText(eq, box.x + box.w / 2, box.y + box.h - pad - S * 0.4, box.w - pad * 2, 800, S * 1.3, veil ? th.text : colOf(p.a * p.b), 'center');
      return;
    }
    const lh = Math.min(S * 2.2, (box.h - pad * 2) / 7);
    rules.forEach(([t, s0, at], i) => {
      if (u < at) return;
      text(g, t, box.x + pad, box.y + pad + lh * (i + 0.5), { font: font(800, S * 1.15), color: colOf(s0), align: 'left' });
    });
    if (u >= 1) {
      const y = box.y + pad + lh * 5.2;
      g.strokeStyle = withAlpha(th.text, 0.12);
      g.beginPath();
      g.moveTo(box.x + pad, y - lh * 0.6);
      g.lineTo(box.x + box.w - pad, y - lh * 0.6);
      g.stroke();
      fitText(eq, box.x + pad, y, box.w - pad * 2, 800, S * 1.35, veil ? th.text : colOf(p.a * p.b));
      const s0 = sign(p.a) * sign(p.b);
      if (!veil) fitText(s0 === 0 ? tr('ruleZero') : tr(s0 > 0 ? 'ruleSame' : 'ruleDiff'), box.x + pad, y + lh, box.w - pad * 2, 500, S * 0.85, th.muted);
    }
  }

  drawTafel(v.g, W, H, u);
}
