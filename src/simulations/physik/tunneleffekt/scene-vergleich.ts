/** Ansicht „Klassisch gegen quantenphysikalisch“: Ball am Hügel und Elektronen an einer Barriere. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, dot, mainColor, okColor, polyline, prob, say, table, text, title, warnColor, altColor, type Message, type Tv, type View } from './common';
import { page, tail } from './layout';
import { countThrough, lnTransmission, shots, SHOTS, waveNumber } from './model';
import { shot, type Shot } from './tiles';

export interface CompareState {
  E: number;
  V: number;
  d: number;
  /** Nummer des Zählversuchs. */
  nr: number;
  hidden: boolean;
}

/** Durchlass in Prozent mit passender Stellenzahl (verträglich mit 100 − T). */
export function percentPair(ln: number): { T: number; R: number; digits: number } {
  const T = Math.exp(ln) * 100;
  const digits = T >= 10 ? 1 : T >= 0.1 ? 2 : T >= 0.01 ? 3 : 4;
  const shown = Number(T.toFixed(digits));
  return { T: shown, R: Number((100 - shown).toFixed(digits)), digits };
}

/** Anteil als Prozentzahl oder, bei winzigen Werten, als Zehnerpotenz. */
export function percentText(v: Pick<Tv, 'fmt'>, ln: number, which: 'T' | 'R' = 'T'): string {
  const p = percentPair(ln);
  if (p.T === 0) return which === 'T' ? prob(v, ln) : `100 % − ${prob(v, ln)}`;
  return `${v.fmt.fixed(which === 'T' ? p.T : p.R, p.digits)} %`;
}

export function compareRows(t: Pick<Tv, 'lang' | 'fmt'>, s: CompareState): string[][] {
  const ln = lnTransmission(s.E, s.V, s.d);
  const above = s.E > s.V;
  const q = (x: string): string => (s.hidden ? '?' : x);
  return [
    [say(t, 'kommt durch', 'gets through'), q(above ? say(t, 'immer', 'always') : say(t, 'nie', 'never')), q(percentText(t, ln))],
    [say(t, 'kehrt um', 'turns back'), q(s.E < s.V ? say(t, 'immer', 'always') : say(t, 'nie', 'never')), q(percentText(t, ln, 'R'))],
    [say(t, 'Energie danach', 'energy afterwards'), q(`${t.fmt.fixed(s.E, 1)} eV`), q(`${t.fmt.fixed(s.E, 1)} eV`)],
  ];
}

export function compareMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: CompareState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus: Wie viele Elektronen kommen durch?', 'Predict: how many electrons get through?') };
  const ln = lnTransmission(s.E, s.V, s.d);
  if (s.E > s.V)
    return {
      tone: 'info',
      text: say(
        t,
        `Klassisch kommt jeder Ball darüber. Quantenphysikalisch wird trotzdem der Anteil ${percentText(t, ln, 'R')} zurückgeworfen.`,
        `Classically every ball gets over. Quantum-mechanically still ${percentText(t, ln, 'R')} are reflected.`,
      ),
    };
  if (s.E === s.V)
    return { tone: 'info', text: say(t, `Grenzfall E = V: klassisch bleibt der Ball gerade noch auf der Kuppe; im Mittel kommen ${percentText(t, ln)} der Elektronen durch.`, `Borderline E = V: classically the ball just reaches the top; on average ${percentText(t, ln)} of the electrons get through.`) };
  return {
    tone: 'info',
    text: say(
      t,
      `Klassisch kommt nichts durch. Quantenphysikalisch findet man im Mittel ${percentText(t, ln)} der Elektronen dahinter, ohne Energieverlust.`,
      `Classically nothing gets through. Quantum-mechanically on average ${percentText(t, ln)} of the electrons are found behind it, with no loss of energy.`,
    ),
  };
}

export const compareShots = (): Shot[] => [shot('rampe'), shot('murmelbahn'), shot('fussball'), shot('tennis'), shot('berg'), shot('zaehlrohr')];

/** Weg des Balls: Anteil x (0…1) über die Laufzeit (0…1). */
export function ballPosition(E: number, V: number, phase: number): number {
  const hill = (x: number): number => Math.exp(-(((x - 0.55) / 0.13) ** 2)) * V;
  const n = 200;
  const times: number[] = [0];
  let turn = n;
  for (let i = 1; i <= n; i++) {
    const x = i / n;
    const kin = E - hill(x);
    if (E < V && kin <= 0.02 * V) {
      turn = i - 1;
      break;
    }
    // Grenzfall E = V: der Ball kommt gerade bis auf die Kuppe und bleibt dort
    if (E === V && x >= 0.55) {
      times.push(times[i - 1]! + 1 / n / Math.sqrt(0.08 * E));
      turn = i;
      break;
    }
    times.push(times[i - 1]! + 1 / n / Math.sqrt(Math.max(kin, 0.08 * E)));
  }
  const total = times[turn] ?? times[times.length - 1]!;
  const back = E < V;
  // hin und (bei E < V) zurück
  let t = back ? (phase < 0.5 ? phase * 2 : (1 - phase) * 2) * total : phase * total;
  t = Math.max(0, Math.min(total, t));
  let i = 0;
  while (i < times.length - 1 && times[i + 1]! < t) i++;
  const a = times[i]!;
  const b = times[i + 1] ?? a;
  return (i + (b > a ? (t - a) / (b - a) : 0)) / n;
}

function ballScene(v: View, r: Rect, s: CompareState, phase: number): void {
  card(v, r);
  const g = v.g;
  text(v, say(v, 'Klassisch: Ball am Hügel', 'Classical: ball on a hill'), r.x + 10, r.y + 18, { size: 13, weight: 700 });
  const base = r.y + r.h - 16;
  const top = r.y + 34;
  const scale = (base - top) / Math.max(s.V, s.E, 1) * 0.86;
  const X = (u: number): number => r.x + 14 + u * (r.w - 28);
  const hill = (u: number): number => base - Math.exp(-(((u - 0.55) / 0.13) ** 2)) * s.V * scale;
  g.save();
  g.beginPath();
  g.moveTo(X(0), base);
  for (let i = 0; i <= 80; i++) g.lineTo(X(i / 80), hill(i / 80));
  g.lineTo(X(1), base);
  g.closePath();
  g.fillStyle = withAlpha(okColor(v), v.th.dark ? 0.28 : 0.18);
  g.fill();
  g.restore();
  polyline(v, Array.from({ length: 81 }, (_, i): [number, number] => [X(i / 80), hill(i / 80)]), v.th.text, 2);
  const yE = base - s.E * scale;
  polyline(v, [[X(0), yE], [X(1), yE]], badColor(v), 1.4, [6, 4]);
  text(v, 'E', X(0) + 2, yE - 6, { size: 13, weight: 700, color: badColor(v), halo: true });
  // V über der Kuppe; läuft dort die E-Linie, rückt die Beschriftung in den Hügel
  const over = Math.min(hill(0.55) - 8, base - 6);
  text(v, 'V', X(0.55), Math.abs(over - 4 - yE) < 11 ? hill(0.55) + 18 : over, { size: 13, weight: 700, align: 'center', halo: true });
  const u = ballPosition(s.E, s.V, phase);
  const by = hill(u) - 9;
  dot(v, X(u), by, 9, warnColor(v));
  dot(v, X(u) - 3, by - 3, 3, withAlpha(v.th.bg, 0.8));
  if (s.E < s.V) text(v, say(v, 'kehrt um', 'turns back'), X(0.98), base - 6, { size: 12, color: v.th.muted, align: 'right' });
  else if (s.E === s.V) text(v, say(v, 'bleibt oben', 'stops on top'), X(0.98), base - 26, { size: 12, color: v.th.muted, align: 'right' });
  else text(v, say(v, 'rollt weiter', 'rolls on'), X(0.98), base - 26, { size: 12, color: v.th.muted, align: 'right' });
}

function electronScene(v: View, r: Rect, s: CompareState, phase: number): void {
  card(v, r, mainColor(v));
  const g = v.g;
  text(v, say(v, 'Quantenphysikalisch: Elektron', 'Quantum: electron'), r.x + 10, r.y + 18, { size: 13, weight: 700 });
  const stripH = Math.max(34, Math.min(64, r.h * 0.32));
  const base = r.y + r.h - stripH - 26;
  const top = r.y + 30;
  const bx = r.x + r.w * 0.54;
  const bw = Math.max(12, Math.min(46, r.w * 0.08 + s.d * 14));
  const scale = Math.min(1, s.V / 10);
  const bh = (base - top) * (0.35 + 0.6 * scale);
  g.save();
  roundRect(g, bx, base - bh, bw, bh, 3);
  g.fillStyle = withAlpha(altColor(v), 0.35);
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  polyline(v, [[r.x + 10, base], [r.x + r.w - 10, base]], withAlpha(v.th.text, 0.5), 1.5);
  // Wellenzug: ein, zurück (klein oder groß), durch
  const T = Math.exp(lnTransmission(s.E, s.V, s.d));
  const amp = (base - top) * 0.2;
  const k = 2 * Math.PI / Math.max(12, Math.min(44, (2 * Math.PI) / waveNumber(s.E) * 40));
  const wave = (cx: number, a: number, color: string): void => {
    if (a < 0.5) return;
    g.save();
    g.beginPath();
    g.rect(r.x + 4, top - 6, r.w - 8, base - top + 8);
    g.clip();
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.beginPath();
    for (let i = -40; i <= 40; i++) {
      const u = (i / 40) * 40;
      const y = base - amp * 0.9 - a * Math.exp(-((u / 22) ** 2)) * Math.sin(k * u);
      if (i === -40) g.moveTo(cx + u, y);
      else g.lineTo(cx + u, y);
    }
    g.stroke();
    g.restore();
  };
  const meet = 0.45;
  const left = r.x + 36;
  if (phase < meet) wave(left + (phase / meet) * (bx - 30 - left), amp * 0.8, mainColor(v));
  else {
    const u = (phase - meet) / (1 - meet);
    wave(bx - 30 - u * (bx - 30 - left), amp * 0.8 * Math.sqrt(Math.max(0, 1 - (s.hidden ? 0 : T))), badColor(v));
    if (!s.hidden) wave(bx + bw + 20 + u * (r.x + r.w - 40 - bx - bw - 20), amp * 0.8 * Math.sqrt(T), okColor(v));
  }
  // Zählstreifen: jedes Elektron einzeln
  const list = shots(T, s.nr);
  const shown = s.hidden ? 0 : Math.round(Math.min(1, phase * 1.25) * SHOTS);
  const cols = Math.max(20, Math.floor((r.w - 20) / 9));
  const rows = Math.ceil(SHOTS / cols);
  const cell = Math.min((r.w - 20) / cols, (stripH - 2) / rows);
  const sy = base + 8;
  const x0 = r.x + (r.w - cell * cols) / 2;
  for (let i = 0; i < SHOTS; i++) {
    const cx = x0 + (i % cols) * cell + cell / 2;
    const cy = sy + Math.floor(i / cols) * cell + cell / 2;
    if (i >= shown) dot(v, cx, cy, cell * 0.22, withAlpha(v.th.text, 0.18));
    else dot(v, cx, cy, cell * 0.38, list[i] ? okColor(v) : withAlpha(badColor(v), 0.45));
  }
  const through = countThrough(list.slice(0, shown));
  text(v, s.hidden ? say(v, `${SHOTS} Elektronen: ?`, `${SHOTS} electrons: ?`) : say(v, `${shown} Elektronen: ${through} durch`, `${shown} electrons: ${through} through`), r.x + r.w / 2, r.y + r.h - 7, { size: 12.5, weight: 600, align: 'center' });
}

export function drawCompare(v: View, r: Rect, s: CompareState, phase: number): void {
  const head0 = title(v, say(v, 'Kommt es durch?', 'Does it get through?'), r.w, `E = ${v.fmt.fixed(s.E, 1)} eV · V = ${v.fmt.fixed(s.V, 1)} eV · d = ${v.fmt.fixed(s.d, 2)} nm`);
  const y = r.y + head0;
  const p = page(v, r, y, 0.58);
  const rows = compareRows(v, s);
  const head = [say(v, 'ein Teilchen …', 'one particle …'), say(v, 'klassisch', 'classical'), say(v, 'Quanten', 'quantum')];
  const wide = p.wide;
  const picH = wide ? Math.min(240, (p.bottom - y - 16 - 96) / 2) : Math.min(160, (p.limit - y - 106) / 2);
  ballScene(v, { x: p.left.x, y, w: p.left.w, h: picH }, s, phase);
  electronScene(v, { x: p.left.x, y: y + picH + 8, w: p.left.w, h: picH }, s, phase);
  const yt = y + 2 * picH + 16;
  if (wide) {
    const rest = p.bottom - yt;
    table(v, p.left.x, yt, p.left.w, head, rows, { widths: [1.3, 0.8, 1.2], rowH: Math.max(20, Math.min(30, rest / 4)) });

    tail(v, p, y, compareMessage(v, s), compareShots());
  } else {
    const h = table(v, p.left.x, yt, p.left.w, head, rows, { widths: [1.25, 0.85, 1.2], rowH: 19 });
    tail(v, p, yt + h + 6, compareMessage(v, s), compareShots());
  }
}
