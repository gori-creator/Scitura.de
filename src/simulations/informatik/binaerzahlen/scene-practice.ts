/**
 * Ansicht „Üben“: Aufgabe, Antwortzeile, Rückmeldung mit Rechenweg.
 *
 * Die Antwort tippt man in das Eingabefeld unter der Bühne (`qa`), „Prüfen“
 * wertet sie aus. Die Rückmeldung nennt bei falschen Ziffern den Grund; nach
 * der richtigen Antwort oder dem zweiten Versuch erscheint der Rechenweg.
 */
import { drawCard, roundRect, withAlpha } from '../../../sim-core';
import { DIGITS, drawBitLamps, monoFont } from '../../../sim-core/info';
import { drawBanner, drawPanel, drawWrapped, fitSize, isNarrow, label, mono, padOf, wrapLines, type Env } from './common';
import { lampGrid } from './scene-lamps';
import { drawSideTile, drawStackTile } from './tiles';
import { placeValues, power, type Task, type Verdict } from './model';

export interface PracticeState {
  task: Task;
  qn: number;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  /** Ergebnis der letzten Aufgaben (erster Versuch): true = richtig. */
  history: boolean[];
}

/** Rückmeldung in Worten (auch für Bildschirmleser). */
export function verdictSentence(v: Verdict, lang: 'de' | 'en'): string {
  if (v.status === 'correct') return lang === 'de' ? 'Richtig!' : 'Correct!';
  if (v.status === 'invalid') return v.reason[lang];
  const base = lang === 'de' ? 'Noch nicht richtig. Versuche es noch einmal.' : 'Not correct yet. Try again.';
  return v.hint ? `${base} ${v.hint[lang]}` : base;
}

export function drawPractice(env: Env, s: PracticeState): void {
  const { g, W, H, theme } = env;
  const narrow = isNarrow(env);
  const edge = padOf(env);
  // Karte um die ganze Aufgabe, darin der Inhalt mit etwas Luft
  drawCard(g, { x: edge / 2, y: edge / 2, w: W - edge, h: H - edge }, theme, theme.series[0]!);
  const pad = edge + (narrow ? 6 : 8);
  // Breite Bühne: links Aufgabe und Rückmeldung, rechts eine Merkhilfe (verrät die Lösung nicht)
  const split = !narrow && W >= 720;
  const maxW = split ? Math.round((W - 2 * pad) * 0.56) : Math.min(W - 2 * pad, 820);
  if (split) drawHelp(env, s.task.type, pad + maxW + 24, pad, W - pad - (pad + maxW + 24), H - 2 * pad);
  let y = pad;
  const lv = s.task.level === 1 ? env.tx('Grundniveau', 'Basic level') : env.tx('erhöhtes Niveau', 'Advanced level');
  label(env, `${env.tx('Aufgabe', 'Task')} ${s.qn} · ${lv}`, pad, y, { size: narrow ? 13 : 15, weight: 700, color: theme.series[0]! });
  y += narrow ? 24 : 30;

  const fs = narrow ? 15 : 18;
  g.font = `600 ${fs}px ${theme.font}`;
  g.fillStyle = theme.text;
  y = drawWrapped(env, s.task.text[env.lang], pad, y, maxW, fs * 1.35) + 8;

  if (s.task.lamps) {
    const grid = lampGrid(8, maxW, narrow ? 190 : 150, !narrow);
    const labels = placeValues(8).map(String);
    for (let row = 0; row < grid.rows; row++) {
      const from = row * grid.cols;
      drawBitLamps(g, theme, { x: pad, y: y + row * grid.pitch, w: maxW, h: grid.h, bits: s.task.lamps.slice(from, from + grid.cols), labels: labels.slice(from, from + grid.cols) });
    }
    y += grid.rows * grid.pitch + 4;
  }

  g.font = `500 ${narrow ? 13 : 14}px ${theme.font}`;
  g.fillStyle = theme.muted;
  y = drawWrapped(env, s.task.format[env.lang], pad, y, maxW, narrow ? 18 : 20) + 2;

  // Antwortfeld: füllt sich beim Tippen
  const ans = s.answer.trim();
  const boxH = narrow ? 46 : 54;
  const color = s.verdict?.status === 'correct' ? theme.series[2]! : s.verdict?.status === 'wrong' ? theme.series[1]! : theme.series[0]!;
  y += 4;
  g.save();
  g.fillStyle = withAlpha(color, ans ? (theme.dark ? 0.2 : 0.09) : 0.04);
  roundRect(g, pad, y, maxW, boxH, 10);
  g.fill();
  g.strokeStyle = withAlpha(color, ans ? 1 : 0.55);
  g.lineWidth = ans ? 2 : 1.5;
  if (!ans) g.setLineDash([6, 4]);
  g.stroke();
  g.restore();
  if (ans) {
    const cap = env.tx('Deine Antwort', 'Your answer');
    label(env, cap, pad + 14, y + boxH / 2 - 8, { size: 13 });
    g.font = `500 13px ${theme.font}`;
    const room = maxW - 44 - g.measureText(cap).width;
    mono(env, ans, pad + maxW - 14, y + boxH / 2 + 1, { size: fitSize(g, ans, room, narrow ? 22 : 26, 11, (n) => monoFont(n, 700)), weight: 700, align: 'right', base: 'middle' });
  } else {
    label(env, env.tx('Antwort unten eintippen, dann „Prüfen“', 'Type your answer below, then “Check”'), pad + 14, y + boxH / 2 - 8, { size: 13 });
  }
  y += boxH + 12;

  const bsize = narrow ? 13 : 15;
  if (s.verdict) {
    const v = s.verdict;
    const role = v.status === 'correct' ? 'done' : v.status === 'wrong' ? 'error' : 'compare';
    const text = verdictSentence(v, env.lang);
    y += drawBanner(env, role, text, pad, y, maxW, bsize) + 8;
    if (v.status === 'correct' || s.tries >= 2) {
      const solText = `${env.tx('Richtige Antwort', 'Correct answer')}: ${s.task.shown}. ${env.tx('Rechenweg', 'Working')}: ${s.task.solution[env.lang]}`;
      g.font = `500 ${narrow ? 13 : 14}px ${theme.font}`;
      const lines = wrapLines(g, solText, maxW - 24);
      const lh = (narrow ? 13 : 14) * 1.4;
      const h = lines.length * lh + 18;
      const room = H - y - 40;
      if (h <= room + 40) {
        drawPanel(env, pad, y, maxW, h);
        g.fillStyle = theme.text;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        lines.forEach((l, i) => g.fillText(l, pad + 12, y + 9 + i * lh));
        y += h + 8;
      }
    }
  }

  // Freier Platz: am Handy die Merkhilfe, am PC ein Foto aus dem Alltag
  const free = H - edge - 56 - y;
  if (!split) {
    if (!s.verdict && free >= 230) drawHelp(env, s.task.type, pad, y, W - 2 * pad, Math.min(free, 330));
  } else if (free >= 110) {
    const ph = Math.min(150, free - 10);
    drawSideTile(env, 'abakus', pad, H - edge - 52 - ph, ph, 150);
  }

  // Verlauf der letzten Aufgaben: ✓ richtig im ersten Versuch, ✗ nicht
  const last = s.history.slice(-10);
  const cw = 22;
  const mid = split ? pad + maxW / 2 : W / 2;
  const x0 = mid - (last.length * cw) / 2 + cw / 2;
  last.forEach((ok, i) => {
    mono(env, ok ? '✓' : '✗', x0 + i * cw, H - edge - 10, { size: 15, weight: 700, color: ok ? theme.series[2]! : theme.series[1]!, align: 'center', base: 'middle' });
  });
  if (last.length) label(env, env.tx('Letzte Aufgaben', 'Recent tasks'), mid, H - edge - 36, { size: 12, align: 'center' });
}

/**
 * Merkhilfe für breite Bühnen: Stellenwerte der Basen 2 und 16 und die
 * Hex-Ziffern mit ihren Werten; füllt die sonst leere rechte Hälfte. Zeilen,
 * die bei einer Aufgabenart die Lösung verraten würden, entfallen.
 */
/** Aufgabenarten, deren Lösung in einer Zeile der Merkhilfe stünde: diese Zeile fehlt dann. */
const HIDE_BINARY = new Set(['placevalue', 'count', 'maxval', 'bitsneeded']);
const HIDE_HEX_PLACES = new Set(['maxhex']);
const HIDE_HEX_DIGITS = new Set(['hexdigit', 'nibble2hex']);

function drawHelp(env: Env, type: string, x: number, y: number, w: number, h: number): void {
  const { theme } = env;
  if (w < 220 || h < 200) return;
  drawPanel(env, x, y, w, h);
  const ix = x + 16;
  const iw = w - 32;
  let cy = y + 14;
  label(env, env.tx('Merkhilfe', 'Reminder'), ix, cy, { size: 15, weight: 700, color: theme.text });
  cy += 30;
  const row = (title: string, base: number, count: number): void => {
    label(env, title, ix, cy, { size: 13 });
    cy += 22;
    const cw = iw / count;
    for (let i = 0; i < count; i++) {
      const e = count - 1 - i;
      const cx = ix + i * cw + cw / 2;
      mono(env, power(base, e), cx, cy, { size: 13, color: theme.muted, align: 'center' });
      mono(env, String(base ** e), cx, cy + 20, { size: count > 6 ? 14 : 16, weight: 700, color: theme.series[0]!, align: 'center' });
    }
    cy += 52;
  };
  if (!HIDE_BINARY.has(type)) row(env.tx('Stellenwerte zur Basis 2', 'Place values in base 2'), 2, 8);
  if (!HIDE_HEX_PLACES.has(type)) row(env.tx('Stellenwerte zur Basis 16', 'Place values in base 16'), 16, 4);
  // Foto ganz unten in der Merkhilfe: nur wenn Platz bleibt
  const tape = (): void => {
    const picH = Math.min(80, y + h - cy - 28);
    if (picH >= 44) drawStackTile(env, 'lochstreifen', ix + iw / 2, cy + 4, Math.min(iw, picH * 3), iw);
  };
  if (HIDE_HEX_DIGITS.has(type)) return tape();
  label(env, env.tx('Hex-Ziffern und ihr Wert', 'Hex digits and their value'), ix, cy, { size: 13 });
  cy += 22;
  const cols = 8;
  const cw = iw / cols;
  for (let d = 0; d < 16; d++) {
    const cx = ix + (d % cols) * cw + cw / 2;
    const ry = cy + Math.floor(d / cols) * 44;
    mono(env, DIGITS[d]!, cx, ry, { size: 16, weight: 700, color: d >= 10 ? theme.series[4]! : theme.text, align: 'center' });
    mono(env, String(d), cx, ry + 20, { size: 12, color: theme.muted, align: 'center' });
  }
  cy += 92;
  if (cy + 40 < y + h) {
    env.g.font = `500 13px ${theme.font}`;
    env.g.fillStyle = theme.muted;
    cy = drawWrapped(
      env,
      env.tx(
        'Eine Hex-Ziffer steht für genau vier Bits. Dezimal → binär: fortlaufend durch 2 teilen und die Reste von unten nach oben lesen.',
        'One hex digit stands for exactly four bits. Decimal → binary: keep dividing by 2 and read the remainders from bottom to top.',
      ),
      ix,
      cy,
      iw,
      19,
    );
  }
  tape();
}
