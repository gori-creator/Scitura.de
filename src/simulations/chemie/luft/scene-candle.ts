/**
 * Ansicht „Kerze unter dem Glas“: eine oder zwei Kerzen, darüber ein Glas
 * mit wählbarem Volumen. Eine Anzeige zeigt den Sauerstoff im Glas; bei
 * etwa 16 % erlischt die Flamme. Unter dem doppelt so großen Glas brennt
 * die Kerze doppelt so lange.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { benchStage, clipTo, label, pill, statusLine, T, timer, type View } from './common';
import { drawCandle, oxygenGauge } from './devices';
import { AIR, burnTime, CANDLE_LIMIT, candleAt, hash } from './model';
import { drawSide, testLayout, type GuessOption } from './scene-side';

export interface CandleViewState {
  /** Glasvolumen A und B in Liter */
  va: number;
  vb: number;
  /** zwei Gläser vergleichen */
  two: boolean;
  t: number;
  running: boolean;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

/** längste Zeit im Regler (s) */
export const CANDLE_T = 80;

export function candleEnd(s: Pick<CandleViewState, 'va' | 'vb' | 'two'>): number {
  return burnTime(s.two ? Math.max(s.va, s.vb) : s.va);
}

export function candleDone(s: Pick<CandleViewState, 'va' | 'vb' | 'two' | 't'>): boolean {
  return s.t >= candleEnd(s) - 1e-6;
}

export function candleOptions(v: View): GuessOption[] {
  return [
    { id: 'leer', text: T(v, 'kein Sauerstoff mehr (0 %)', 'no oxygen left (0%)') },
    { id: 'rest', text: T(v, 'noch viel Sauerstoff (etwa 16 %)', 'still a lot of oxygen (about 16%)') },
    { id: 'voll', text: T(v, 'so viel wie vorher (21 %)', 'as much as before (21%)') },
  ];
}

export function candleExplain(v: View, s: CandleViewState): string {
  const nf = (x: number) => v.fmt.num(x, x < 10 ? 1 : 0);
  const parts: string[] = [];
  parts.push(T(v, 'Die Flamme braucht Sauerstoff. Unter dem Glas kommt keine frische Luft nach. Sinkt der Sauerstoff auf etwa 16 %, geht die Flamme aus. Im Glas bleibt also noch viel Sauerstoff.', 'The flame needs oxygen. Under the glass no fresh air gets in. When the oxygen drops to about 16%, the flame goes out. So a lot of oxygen stays in the glass.'));
  if (s.two && Math.abs(s.va - s.vb) > 1e-9) {
    const big = s.va > s.vb ? 'A' : 'B';
    const ratio = Math.max(s.va, s.vb) / Math.min(s.va, s.vb);
    parts.push(T(v, `Unter Glas ${big} ist mehr Luft, also auch mehr Sauerstoff: Die Kerze brennt ${Math.abs(ratio - Math.round(ratio)) < 0.05 ? `${nf(Math.round(ratio))}-mal` : `${nf(ratio)}-mal`} so lange.`, `Glass ${big} holds more air and so more oxygen: the candle burns ${nf(ratio)} times as long.`));
  }
  parts.push(T(v, 'Dabei entstehen Kohlenstoffdioxid und Wasserdampf (beschlagenes Glas).', 'Carbon dioxide and water vapour form (misted glass).'));
  if (!s.simple) {
    parts.push(T(v, `Modell: Die Kerze verbraucht 0,2 L Sauerstoff pro Minute. Glas A (${nf(s.va)} L): (20,95 % − 16 %) · ${nf(s.va)} L = ${v.fmt.num(((AIR.o2 - CANDLE_LIMIT) / 100) * s.va, 3)} L Sauerstoff → ${nf(burnTime(s.va))} s.`, `Model: the candle uses 0.2 L of oxygen per minute. Glass A (${nf(s.va)} L): (20.95% − 16%) · ${nf(s.va)} L = ${v.fmt.num(((AIR.o2 - CANDLE_LIMIT) / 100) * s.va, 3)} L of oxygen → ${nf(burnTime(s.va))} s.`));
  }
  return parts.join(' ');
}

export function drawCandleView(v: View, r: Rect, s: CandleViewState): void {
  const lay = testLayout(r, 1, false);
  clipTo(v, lay.exp, () => drawExp(v, lay.exp, s));
  const done = candleDone(s);
  const nf = (x: number) => v.fmt.num(x, x < 10 ? 1 : 0);
  const head = s.two ? T(v, `A: aus nach ${nf(burnTime(s.va))} s · B: aus nach ${nf(burnTime(s.vb))} s`, `A: out after ${nf(burnTime(s.va))} s · B: out after ${nf(burnTime(s.vb))} s`) : T(v, `Aus nach ${nf(burnTime(s.va))} s, noch 16 % Sauerstoff`, `Out after ${nf(burnTime(s.va))} s, still 16% oxygen`);
  clipTo(v, lay.side, () =>
    drawSide(v, lay.side, {
      accent: v.th.series[1]!,
      question: T(v, 'Wie viel Sauerstoff ist noch im Glas, wenn die Kerze ausgeht?', 'How much oxygen is left in the glass when the candle goes out?'),
      options: candleOptions(v),
      guess: s.guess,
      ask: s.ask,
      done,
      started: s.running || s.t > 0,
      hintIdle: T(v, 'Dann „Glas überstülpen“.', 'Then “Put the glass over”.'),
      hintRun: T(v, 'Beobachte Flamme und Anzeige …', 'Watch the flame and the gauge …'),
      warn: s.warn,
      result: { head, right: 'rest', text: candleExplain(v, s) },
      scale: {
        colors: [v.th.series[1]!, withAlpha(v.th.series[1]!, 0.45), withAlpha(v.th.series[2]!, 0.45), v.th.series[2]!],
        words: ['0 %', '10 %', '16 %', '21 %'],
        hit: done ? 2 : null,
        // unter 16 % brennt die Kerze nicht mehr
        icon: (i, b) => {
          const w = Math.min(b.w * 0.76, b.h * 0.7);
          drawCandle(v, b.x + b.w / 2, b.y + b.h - 5, b.h * 0.5, !done || i === 3 ? 1 : 0, false);
          drawBell(v, b.x + b.w / 2, b.y + 8, w, b.h - 13, 0);
          // Vor dem Ergebnis nicht verraten, bei welchem Anteil die Flamme ausgeht
          if (!done && i < 3) pill(v, '?', b.x + b.w / 2, b.y + 24, { size: 14, color: v.th.text, weight: 800 });
        },
      },
    }),
  );
}

function drawExp(v: View, r: Rect, s: CandleViewState): void {
  const accent = v.th.series[1]!;
  const started = s.running || s.t > 0;
  const glasses = s.two ? [s.va, s.vb] : [s.va];
  const n = glasses.length;
  const colW = (r.w - 20) / n;
  const gaugeR = Math.max(24, Math.min(40, colW * 0.16, r.h * 0.075));
  const done = candleDone(s);
  const st = done ? (n > 1 ? T(v, 'Beide Flammen sind aus – Sauerstoff im Glas: 16 %', 'Both flames are out – oxygen in the glass: 16%') : T(v, 'Die Flamme ist aus – Sauerstoff im Glas: 16 %', 'The flame is out – oxygen in the glass: 16%')) : started ? T(v, 'Die Kerze brennt unter dem Glas …', 'The candle burns under the glass …') : T(v, 'Das Glas ist noch offen: frische Luft kommt nach.', 'The glass is still open: fresh air gets in.');
  const stLines = statusLine(v, r, st, undefined, false);
  // Platz unter der Kerze: Volumen, Anzeige, „aus nach …“, Statuszeile
  const bottom = r.y + r.h - gaugeR * 1.15 - 98 - stLines * 17;
  const y0 = benchStage(v, r, T(v, 'Kerze unter dem Glas', 'Candle under a glass'), bottom - r.h * 0.07, bottom + 6);
  const maxV = Math.max(...glasses, 1);
  const maxH = Math.max(60, bottom - y0 - 18);
  glasses.forEach((vol, i) => {
    const cx = r.x + 10 + colW * (i + 0.5);
    const st = candleAt(vol, s.t);
    // Glasgröße wächst mit der dritten Wurzel des Volumens
    const scale = Math.cbrt(vol / maxV);
    const gh = Math.min(maxH, colW * 1.1) * Math.max(0.35, scale);
    const gw = gh * 0.78;
    const candleH = Math.min(gh * 0.62, 130);
    drawCandle(v, cx, bottom, candleH, started ? st.flame : 1, started && !st.burning);
    // Glas: von oben herab (umgedrehtes Becherglas)
    // angehoben, aber nie über den Kartentitel hinaus
    const drop = started ? 0 : Math.max(0, Math.min(gh * 0.55 + 18, bottom - gh - y0 - 6));
    const top = bottom - gh - drop;
    drawBell(v, cx, top, gw, gh, started && st.usedL > 0 ? Math.min(1, (AIR.o2 - st.o2) / (AIR.o2 - CANDLE_LIMIT)) : 0);
    if (s.two) pill(v, i === 0 ? 'A' : 'B', cx, top + 16, { size: 15, color: accent, weight: 800 });
    const out = started && !st.burning;
    const nf = (x: number) => v.fmt.num(x, x < 10 ? 1 : 0);
    const size = `${v.fmt.num(vol, vol % 1 ? 2 : 0)} L`;
    label(v, out ? `${size} · ${T(v, `aus nach ${nf(burnTime(vol))} s`, `out after ${nf(burnTime(vol))} s`)}` : size, cx, bottom + 18, { size: 13.5, align: 'center', weight: 700, color: out ? v.th.series[1] : undefined });
    const gy = bottom + 38 + gaugeR * 1.15;
    oxygenGauge(v, cx, gy, gaugeR, st.o2, CANDLE_LIMIT, s.simple);
  });
  if (started && r.w >= 450) timer(v, r.x + 34, y0 + 24, 18, Math.min(1, s.t / Math.max(1, candleEnd(s))), `${v.fmt.num(s.t, s.t < 10 && s.t % 1 ? 1 : 0)} s`);
  statusLine(v, r, st, done ? v.th.series[1] : v.th.muted);
}

/** umgedrehtes Glas (offene Seite unten) mit Beschlag (`mist` 0 … 1) */
function drawBell(v: View, cx: number, top: number, w: number, h: number, mist: number): void {
  const g = v.g;
  const x = cx - w / 2;
  g.save();
  roundRect(g, x, top, w, h, Math.min(10, w * 0.08));
  const glass = g.createLinearGradient(x, 0, x + w, 0);
  const c = v.th.dark ? '190,215,245' : '225,240,255';
  glass.addColorStop(0, `rgba(${c},0.5)`);
  glass.addColorStop(0.18, `rgba(${c},0.14)`);
  glass.addColorStop(0.8, `rgba(${c},0.12)`);
  glass.addColorStop(1, `rgba(${c},0.45)`);
  g.fillStyle = glass;
  g.fill();
  g.strokeStyle = v.th.dark ? 'rgba(200,225,250,0.6)' : 'rgba(70,100,130,0.75)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x, top + h);
  g.lineTo(x, top + 10);
  g.quadraticCurveTo(x, top, x + 10, top);
  g.lineTo(x + w - 10, top);
  g.quadraticCurveTo(x + w, top, x + w, top + 10);
  g.lineTo(x + w, top + h);
  g.stroke();
  // Glanz
  g.strokeStyle = 'rgba(255,255,255,0.8)';
  g.lineWidth = Math.max(4, w * 0.035);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x + w * 0.14, top + h * 0.15);
  g.lineTo(x + w * 0.14, top + h * 0.6);
  g.stroke();
  // Beschlag: kleine Tröpfchen oben
  if (mist > 0.05) {
    g.fillStyle = withAlpha(v.th.dark ? '#cfe3f5' : '#9fb8cc', 0.55 * mist);
    const k = Math.round(40 * mist);
    for (let i = 0; i < k; i++) {
      const px = x + 6 + hash(i * 3.3) * (w - 12);
      const py = top + 5 + hash(i * 7.7 + 1) * h * 0.35;
      g.beginPath();
      g.arc(px, py, 1 + hash(i) * 1.6, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}
