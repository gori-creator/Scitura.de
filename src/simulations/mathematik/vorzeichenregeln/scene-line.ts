/** Zahlenstrahl-Ansichten: Sprünge, Muster, Schuldenmodell, Dividieren. */
import { drawArrowHead, drawCard, ease, roundRect, text, textOn, withAlpha } from '../../../sim-core';
import { baseSize, clamp, kit, seg, type View } from './common';
import { balanceAfter, jumps, patternRows, quotient, sign } from './model';

export function drawLineViews(v: View, W: number, H: number, u: number): void {
  const { g, th, p, say, tr, fmt } = v;
  const { n, par, font, colOf, fitText, fitWrap, numberCard, dot } = kit(v);
  const veil = v.veiled;
  const qDec = (q: number) => (fmt.isExact(q, 0) ? 0 : 2);
  /** Die beiden Zahlen, deren Vorzeichen die Regel bestimmen. */
  const operands = (): [number, number] => (v.mode === 'schulden' ? [p.k, p.w] : v.mode === 'teilen' ? [p.dd, p.dv] : [p.a, p.b]);
  void say;
  /* ---------------- Zahlenstrahl-Ansichten ---------------- */

  function niceRange(vals: number[]): number {
    const m = Math.max(6, ...vals.map((v) => Math.abs(v))) + 1;
    if (m <= 10) return Math.ceil(m / 2) * 2;
    if (m <= 20) return Math.ceil(m / 4) * 4;
    return Math.ceil(m / 10) * 10;
  }

  interface Jump {
    from: number;
    to: number;
  }
  interface Scene {
    jumps: Jump[];
    mirror: Jump | null;
    result: number | null;
    start: number;
    extra: number[];
    label: string;
    col: string;
  }

  function scene(): Scene {
    const th = v.th;
    if (v.mode === 'schulden') {
      const step = p.k < 0 ? -p.w : p.w;
      const js = Array.from({ length: Math.abs(p.k) }, (_, i) => ({ from: p.st + i * step, to: p.st + (i + 1) * step }));
      const d = p.k * p.w;
      if (veil) return { jumps: [], mirror: null, result: null, start: p.st, extra: [p.st], label: '', col: th.series[2]! };
      return { jumps: js, mirror: null, result: balanceAfter(p.st, p.k, p.w), start: p.st, extra: [p.st], label: (step > 0 ? '+' : '') + n(step), col: d >= 0 ? th.series[2]! : th.series[1]! };
    }
    if (v.mode === 'muster') {
      const rows = patternRows(p.b, Math.max(3, p.a), Math.min(-3, p.a));
      return { jumps: [], mirror: null, result: p.a * p.b || 0, start: 0, extra: rows.map((r) => r.value), label: '', col: th.series[0]! };
    }
    let a = p.a;
    let b = p.b;
    if (v.mode === 'teilen') {
      const q = quotient(p.dd, p.dv);
      if (q === null) return { jumps: [], mirror: null, result: null, start: 0, extra: [p.dd], label: '', col: th.series[0]! };
      a = p.dv;
      b = q;
      if (veil) return { jumps: [], mirror: null, result: null, start: 0, extra: [p.dd], label: '', col: th.series[0]! };
    }
    if (veil) {
      // verdeckt: nur ein Sprung der Länge b, ohne Spiegelung und Ergebnis
      return { jumps: a === 0 ? [] : [{ from: 0, to: b }], mirror: null, result: null, start: 0, extra: [], label: par(b), col: th.series[0]! };
    }
    const js = jumps(a, b);
    const end = Math.abs(a) * b;
    const mirror = a < 0 && end !== 0 ? { from: end, to: -end } : null;
    return { jumps: js, mirror, result: a * b === 0 ? 0 : a * b, start: 0, extra: [end], label: par(b, v.mode === 'teilen' ? qDec(b) : 0), col: th.series[0]! };
  }

  const sceneHasMirror = () => (v.mode === 'strahl' && p.a < 0 && p.b !== 0) || (v.mode === 'teilen' && p.dv < 0 && p.dd !== 0);

  /** Zahlenstrahl mit Sprüngen und beweglichem Punkt. */
  function drawNumberLine(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, S: number, u: number): void {
    const th = v.th;
    const sc = scene();
    const R = niceRange([...sc.extra, sc.result ?? 0, sc.start, ...sc.jumps.map((j) => j.to)]);
    const x0 = r.x + S;
    const x1 = r.x + r.w - S * 1.4;
    const lineY = r.y + r.h * (sceneHasMirror() ? 0.52 : 0.62);
    const px = (v: number) => x0 + ((v + R) / (2 * R)) * (x1 - x0);
    const unit = (x1 - x0) / (2 * R);

    // Strahl mit Pfeil
    g.strokeStyle = th.axis;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x0 - S * 0.5, lineY);
    g.lineTo(x1 + S * 0.6, lineY);
    g.stroke();
    drawArrowHead(g, x1 + S * 1.0, lineY, 0, S * 0.75, th.axis);
    // Positive und negative Hälfte zart einfärben
    g.fillStyle = withAlpha(th.series[1]!, th.dark ? 0.1 : 0.06);
    g.fillRect(x0, lineY - S * 0.35, px(0) - x0, S * 0.7);
    g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.1 : 0.06);
    g.fillRect(px(0), lineY - S * 0.35, x1 - px(0), S * 0.7);
    g.font = font(500, S * 0.8);
    const labW = g.measureText(n(-R)).width + S * 0.6;
    const steps = [1, 2, 4, 5, 10, 20];
    const labStep = steps.find((s) => s * unit >= labW) ?? 20;
    for (let v = -R; v <= R; v++) {
      const big = v % labStep === 0;
      if (!big && unit < 6) continue;
      g.strokeStyle = big ? th.axis : withAlpha(th.axis, 0.4);
      g.lineWidth = v === 0 ? 2.5 : big ? 1.5 : 1;
      const tl = v === 0 ? S * 0.6 : big ? S * 0.4 : S * 0.22;
      g.beginPath();
      g.moveTo(px(v), lineY - tl);
      g.lineTo(px(v), lineY + tl);
      g.stroke();
      if (big) text(g, n(v), px(v), lineY + S * 1.25, { font: font(v === 0 ? 800 : 500, S * 0.8), color: v === 0 ? th.text : th.muted });
    }

    // Muster: die Ergebnisse der Tabelle erscheinen nacheinander
    if (v.mode === 'muster') {
      const rows = patternRows(p.b, Math.max(3, p.a), Math.min(-3, p.a));
      const shown = u >= 1 ? rows.length : Math.max(1, Math.floor(u * rows.length) + 1);
      rows.forEach((row, i) => {
        if (i >= shown || (veil && row.a < 0)) return;
        const cur = i === shown - 1;
        dot(px(row.value), lineY, cur ? S * 0.5 : S * 0.32, withAlpha(colOf(row.a), cur ? 1 : 0.45));
        if (i > 0 && p.b !== 0 && i < shown && !(veil && row.a < 0)) {
          // kleiner Pfeil: von Zeile zu Zeile um −b weiter
          const a0 = px(rows[i - 1]!.value);
          const b0 = px(row.value);
          const h = Math.min(r.h * 0.22, 6 + Math.abs(b0 - a0) * 0.3);
          g.strokeStyle = withAlpha(th.series[2]!, 0.8);
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(a0, lineY - 4);
          g.quadraticCurveTo((a0 + b0) / 2, lineY - 4 - 2 * h, b0, lineY - 4);
          g.stroke();
        }
      });
      const last = veil ? rows[Math.min(shown - 1, rows.findIndex((row) => row.a === 0))]! : rows[shown - 1]!;
      const lx = clamp(px(last.value), r.x + S * 5, r.x + r.w - S * 5);
      text(g, `${par(last.a)} · ${par(p.b)} = ${n(last.value)}`, lx, r.y + S * 0.4, { font: font(800, S * 1.1), color: colOf(last.value) });
      return;
    }

    // Start- und Endmarke im Schuldenmodell
    if (v.mode === 'schulden') {
      dot(px(sc.start), lineY, S * 0.38, th.muted);
      text(g, tr('before'), px(sc.start), lineY + S * 2.4, { font: font(600, S * 0.75), color: th.muted });
    }

    // Sprünge: erscheinen nacheinander, ein Punkt hüpft mit
    const nj = sc.jumps.length;
    const jumpEnd = sc.mirror ? 0.68 : 1;
    const uj = seg(u, 0, jumpEnd);
    const maxH = r.h * 0.5;
    let mover = null as [number, number] | null;
    const faded = sc.mirror !== null && u > jumpEnd;
    for (let i = 0; i < nj; i++) {
      const j = sc.jumps[i]!;
      const local = clamp(uj * nj - i, 0, 1);
      if (local <= 0) continue;
      const a = px(j.from);
      const b = px(j.to);
      const h = Math.min(maxH, S * 0.6 + Math.abs(b - a) * 0.42);
      const col = faded ? withAlpha(sc.col, 0.35) : sc.col;
      g.strokeStyle = col;
      g.lineWidth = Math.max(2, S * 0.14);
      g.beginPath();
      // Bogen nur bis zum aktuellen Fortschritt zeichnen
      const N = 24;
      for (let k = 0; k <= N * local; k++) {
        const t = k / N;
        const x = a + (b - a) * t;
        const y = lineY - 3 - 4 * h * t * (1 - t);
        if (k === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
      if (local >= 1) {
        drawArrowHead(g, b, lineY - 3, Math.atan2(4 * h, b - a), S * 0.6, col);
      } else mover = [a + (b - a) * local, lineY - 3 - 4 * h * local * (1 - local)];
      if (i === 0 && sc.label) text(g, sc.label, (a + b) / 2, lineY - h - S * 0.9, { font: font(800, S * 0.95), color: col });
    }
    if (!mover && nj > 0 && u <= jumpEnd) mover = [px(sc.jumps[Math.min(nj - 1, Math.floor(uj * nj))]!.to), lineY];

    // Spiegeln an der Null (Gegenzahl)
    if (sc.mirror && u > jumpEnd) {
      const um = ease.inOutCubic(seg(u, jumpEnd, 0.95));
      const a = px(sc.mirror.from);
      const b = px(sc.mirror.to);
      const h = Math.min(r.h * 0.14, S * 0.8 + Math.abs(b - a) * 0.08);
      const yb = lineY + S * 2.1;
      // senkrechte Hilfsstriche von den Punkten zum Bogen
      g.strokeStyle = withAlpha(th.series[1]!, 0.45);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(a, lineY + S * 1.9);
      g.lineTo(a, yb);
      g.moveTo(b, lineY + S * 1.9);
      g.lineTo(b, yb);
      g.stroke();
      g.strokeStyle = th.series[1]!;
      g.lineWidth = Math.max(2, S * 0.13);
      g.setLineDash([S * 0.45, S * 0.3]);
      g.beginPath();
      const N = 30;
      for (let k = 0; k <= N * um; k++) {
        const t = k / N;
        const x = a + (b - a) * t;
        const y = yb + 4 * h * t * (1 - t);
        if (k === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
      g.setLineDash([]);
      if (um >= 1) {
        const ang = Math.atan2(-4 * h, b - a);
        drawArrowHead(g, b, yb, ang, S * 0.6, th.series[1]!);
        text(g, tr('mirror'), (a + b) / 2, yb + h + S * 0.95, { font: font(700, S * 0.8), color: th.series[1]! });
      } else mover = [a + (b - a) * um, yb + 4 * h * um * (1 - um)];
      dot(px(sc.mirror.from), lineY, S * 0.32, withAlpha(sc.col, 0.5));
    }

    // Ergebnis
    if (sc.result !== null && u >= 1) {
      const col = colOf(v.mode === 'schulden' ? sc.result - sc.start : sc.result);
      dot(px(sc.result), lineY, S * 0.5, col);
      const lab = v.mode === 'schulden' ? tr('euro', { v: n(sc.result) }) : n(sc.result);
      g.save();
      roundRect(g, px(sc.result) - S * 1.6, lineY - S * 2.75, S * 3.2, S * 1.5, S * 0.4);
      g.fillStyle = col;
      g.fill();
      g.restore();
      fitText(lab, px(sc.result), lineY - S * 2, S * 3, 800, S * 0.95, textOn(col, th), 'center');
      if (v.mode === 'schulden') text(g, tr('after'), px(sc.result), lineY + S * 2.4, { font: font(700, S * 0.75), color: th.text });
    } else if (mover) dot(mover[0], mover[1], S * 0.42, sc.col);
  }

  /** Erklärung zur Rechnung in einer Karte, Zeilen erscheinen mit der Animation. */
  function drawExplain(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, S: number, u: number): void {
    const th = v.th;
    drawCard(g, r, th, th.series[0]);
    const lines: { t: string; c: string; b?: boolean; at: number }[] = [];
    if (veil) {
      if (v.mode === 'strahl') {
        lines.push({ t: tr('jumpsLine', { n: Math.abs(p.a), b: par(p.b) }), c: th.text, at: 0 });
        lines.push({ t: `${par(p.a)} · ${par(p.b)} = ?`, c: th.text, b: true, at: 0 });
      } else {
        lines.push({ t: `${n(p.dd)} : ${par(p.dv)} = ?`, c: th.text, b: true, at: 0 });
        if (p.dv !== 0) lines.push({ t: tr('ask', { b: par(p.dv), a: n(p.dd) }), c: th.muted, at: 0 });
      }
    } else if (v.mode === 'strahl') {
      const a = p.a;
      const b = p.b;
      const neg = a < 0;
      lines.push({ t: a === 0 ? tr('noJump') : tr('jumpsLine', { n: Math.abs(a), b: par(b) }), c: th.text, at: 0 });
      if (a !== 0) lines.push({ t: `${Math.abs(a)} · ${par(b)} = ${n(Math.abs(a) * b)}`, c: colOf(Math.abs(a) * b), b: true, at: neg ? 0.6 : 0.9 });
      if (a !== 0) lines.push({ t: tr(neg ? 'negFirst' : 'posFirst'), c: th.muted, at: neg ? 0.7 : 0.95 });
      if (neg) lines.push({ t: `${par(a)} · ${par(b)} = ${n(a * b)}`, c: colOf(a * b), b: true, at: 0.97 });
    } else if (v.mode === 'teilen') {
      const q = quotient(p.dd, p.dv);
      lines.push({ t: `${n(p.dd)} : ${par(p.dv)} = ?`, c: th.text, b: true, at: 0 });
      if (p.dv === 0) {
        lines.push({ t: tr('divZero'), c: th.series[1]!, at: 0 });
        lines.push({ t: p.dd === 0 ? tr('divNoZ') : tr('divNo', { a: n(p.dd) }), c: th.muted, at: 0 });
      } else if (q !== null) {
        const d = qDec(q);
        lines.push({ t: tr('ask', { b: par(p.dv), a: n(p.dd) }), c: th.muted, at: 0 });
        lines.push({ t: tr('check', { c: par(q, d), b: par(p.dv), a: n(p.dd) }), c: th.text, at: 0.7 });
        lines.push({ t: `${n(p.dd)} : ${par(p.dv)} ${fmt.rel(q, 2)} ${n(q, d)}`, c: colOf(q), b: true, at: 0.97 });
      }
    }
    const pad = S * 1.1;
    const lh = Math.min(S * 2.1, (r.h - pad * 2) / Math.max(lines.length, 1));
    const y0 = r.y + (r.h - lh * lines.length) / 2 + lh / 2;
    lines.forEach((l, i) => {
      if (u < l.at) return;
      fitText(l.t, r.x + pad, y0 + lh * i, r.w - pad * 2, l.b ? 800 : 500, l.b ? S * 1.25 : S, l.c);
    });
  }

  /** Zahlenmuster: Zeilen erscheinen nacheinander, die Änderung steht daneben. */
  function drawPattern(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, S: number, u: number): void {
    const th = v.th;
    drawCard(g, r, th, th.series[0]);
    const rows = patternRows(p.b, Math.max(3, p.a), Math.min(-3, p.a));
    const shown = u >= 1 ? rows.length : Math.max(1, Math.floor(u * rows.length) + 1);
    const pad = S * 0.6;
    const rh = Math.min(S * 1.9, (r.h - pad * 2) / rows.length);
    const size = Math.min(S * 1.05, rh * 0.62);
    const y0 = r.y + (r.h - rh * rows.length) / 2;
    const xEq = r.x + r.w * 0.5;
    rows.forEach((row, i) => {
      if (i >= shown) return;
      const y = y0 + rh * (i + 0.5);
      const sel = row.a === p.a && u >= 1;
      const cur = i === shown - 1 && u < 1;
      if (sel || cur) {
        g.fillStyle = withAlpha(colOf(row.a), 0.14);
        roundRect(g, r.x + pad, y - rh / 2 + 1, r.w - pad * 2, rh - 2, 6);
        g.fill();
      }
      const col = row.a < 0 ? th.series[1]! : th.text;
      text(g, `${par(row.a)} · ${par(p.b)}`, xEq - size * 0.4, y, { font: font(sel ? 800 : 600, size), color: col, align: 'right' });
      text(g, veil && row.a < 0 ? '= ?' : `= ${n(row.value)}`, xEq, y, { font: font(sel ? 800 : 600, size), color: !veil && colOf(row.value) === th.muted ? th.muted : col, align: 'left' });
      if (i > 0 && p.b !== 0) {
        const xs = r.x + r.w - pad - S * 0.4;
        text(g, (p.b < 0 ? '+' : '−') + n(Math.abs(p.b)), xs, y - rh / 2, { font: font(700, size * 0.85), color: th.series[2]!, align: 'right' });
      }
      if (row.a === 0 && i < rows.length - 1) {
        g.strokeStyle = withAlpha(th.text, 0.25);
        g.lineWidth = 1;
        g.setLineDash([4, 4]);
        g.beginPath();
        g.moveTo(r.x + pad, y + rh / 2);
        g.lineTo(r.x + r.w - pad, y + rh / 2);
        g.stroke();
        g.setLineDash([]);
      }
    });
  }

  /** Schuldscheine bzw. Guthabenkarten, die dazukommen oder weggenommen werden. */
  function drawCards(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, S: number, u: number): void {
    const th = v.th;
    drawCard(g, r, th, th.series[3]);
    const k = p.k;
    const w = p.w;
    const pad = S * 1.1;
    const head = k === 0 ? tr('noCards') : tr(k > 0 ? 'add' : 'remove', { n: Math.abs(k) });
    fitText(head, r.x + pad, r.y + pad + S * 0.5, r.w - pad * 2, 800, S * 1.05, k < 0 ? th.series[3]! : th.series[2]!);
    const m = Math.abs(k);
    const cw = Math.min(S * 4.4, (r.w - pad * 2 - (m - 1) * S * 0.5) / Math.max(1, m));
    const ch = Math.min(cw * 0.66, r.h * 0.32);
    const cy = r.y + pad + S * 1.5;
    const colCard = colOf(w);
    for (let i = 0; i < m; i++) {
      const x = r.x + pad + i * (cw + S * 0.5);
      const local = clamp(u * m - i, 0, 1);
      if (k > 0) {
        // neue Karte gleitet hinein
        if (local <= 0) continue;
        numberCard(x, cy - (1 - ease.outCubic(local)) * S * 2, cw, ch, tr('euro', { v: (w > 0 ? '+' : '') + n(w) }), colCard, { alpha: local });
      } else {
        // Karte wird durchgestrichen und blasser
        numberCard(x, cy, cw, ch, tr('euro', { v: (w > 0 ? '+' : '') + n(w) }), colCard, { alpha: 1 - 0.5 * local });
        if (local > 0) {
          g.strokeStyle = th.series[3]!;
          g.lineWidth = Math.max(2.5, S * 0.18);
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(x + S * 0.4, cy + ch - S * 0.4);
          g.lineTo(x + S * 0.4 + (cw - S * 0.8) * local, cy + ch - S * 0.4 - (ch - S * 0.8) * local);
          g.stroke();
          g.lineCap = 'butt';
        }
      }
    }
    if (u < 1) return;
    if (veil) {
      fitText(`${par(k)} · ${par(w)} = ?`, r.x + pad, cy + ch + S * 1.7, r.w - pad * 2, 800, S * 1.25, th.text);
      return;
    }
    const d = k * w;
    const msg = d === 0 ? tr('same') : tr(d > 0 ? 'better' : 'worse', { d: n(Math.abs(d)) });
    const y2 = cy + ch + S * 1.7;
    fitText(`${par(k)} · ${par(w)} = ${n(d)}`, r.x + pad, y2, r.w - pad * 2, 800, S * 1.25, colOf(d));
    fitText(msg, r.x + pad, y2 + S * 1.7, r.w - pad * 2, 500, S, th.muted);
  }

  /** Vorzeichentabelle: Zeile = erste Zahl, Spalte = zweite Zahl. */
  function drawSignTable(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, S: number, show: boolean): void {
    const th = v.th;
    drawCard(g, r, th);
    const [x, y] = operands();
    const op = v.mode === 'teilen' ? ':' : '·';
    const valid = !(v.mode === 'teilen' && y === 0) && x !== 0 && y !== 0;
    const sx = sign(x);
    const sy = sign(y);
    const pad = S * 0.8;
    text(g, tr('table'), r.x + r.w / 2, r.y + pad + S * 0.4, { font: font(700, S * 0.9), color: th.muted });
    const top = r.y + pad + S * 1.3;
    const cs = Math.min((r.w - pad * 2) / 3, (r.y + r.h - pad - top) / 3);
    const gx = r.x + (r.w - 3 * cs) / 2;
    const gy = top + (r.y + r.h - pad - top - 3 * cs) / 2;
    const cells = [
      ['', '+', '−'],
      ['+', '+', '−'],
      ['−', '−', '+'],
    ];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const cx = gx + j * cs;
        const cy = gy + i * cs;
        if (i === 0 && j === 0) {
          text(g, op, cx + cs / 2, cy + cs / 2, { font: font(800, cs * 0.5), color: th.muted });
          continue;
        }
        const head = i === 0 || j === 0;
        const val = cells[i]![j]!;
        const pos = val === '+';
        const col = pos ? th.series[0]! : th.series[1]!;
        const hit = show && valid && i > 0 && j > 0 && (i === 1 ? 1 : -1) === sx && (j === 1 ? 1 : -1) === sy;
        const hitRow = show && i > 0 && j === 0 && x !== 0 && (i === 1 ? 1 : -1) === sx;
        const hitCol = show && j > 0 && i === 0 && y !== 0 && (j === 1 ? 1 : -1) === sy;
        roundRect(g, cx + 3, cy + 3, cs - 6, cs - 6, Math.min(10, cs * 0.2));
        g.fillStyle = hit ? col : head ? withAlpha(th.text, hitRow || hitCol ? 0.16 : 0.05) : withAlpha(col, 0.1);
        g.fill();
        text(g, val, cx + cs / 2, cy + cs / 2 + 1, { font: font(800, cs * 0.46), color: hit ? textOn(col, th) : head ? th.text : col });
      }
    }
  }

  function drawLineViews(g: CanvasRenderingContext2D, W: number, H: number, u: number): void {
    const S = baseSize(W, H);
    const narrow = W < 560;
    const m = S * 0.9;
    const lineR = { x: m, y: m, w: W - 2 * m, h: H * (narrow ? 0.34 : 0.44) };
    drawNumberLine(g, lineR, S, u);
    const top = lineR.y + lineR.h + S * (v.mode === 'schulden' || v.mode === 'muster' ? 0.6 : 1.4);
    const bottom = H - m;
    if (narrow) {
      const tableH = Math.min(S * 9, (bottom - top) * 0.42);
      const main = { x: m, y: top, w: W - 2 * m, h: bottom - top - tableH - S * 0.8 };
      drawMain(g, main, S, u);
      drawSignTable(g, { x: m + (W - 2 * m) * 0.2, y: bottom - tableH, w: (W - 2 * m) * 0.6, h: tableH }, S, u >= 1 && !veil);
    } else {
      const tw = Math.min(S * 12, (W - 2 * m) * 0.3);
      drawMain(g, { x: m, y: top, w: W - 2 * m - tw - S, h: bottom - top }, S, u);
      drawSignTable(g, { x: W - m - tw, y: top, w: tw, h: bottom - top }, S, u >= 1 && !veil);
    }
  }

  function drawMain(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, S: number, u: number): void {
    if (v.mode === 'muster') drawPattern(g, r, S, u);
    else if (v.mode === 'schulden') drawCards(g, r, S, u);
    else drawExplain(g, r, S, u);
  }

  drawLineViews(v.g, W, H, u);
}
