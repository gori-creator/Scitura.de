/** „Linear oder exponentiell?“: Wertetabelle einer Situation zuordnen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { classify, differences, quotients, type SequenceKind } from './model';
import { SITUATIONS, type PictureId } from './situations';
import { box3d, card, chip, label, para, photo, tone, type View } from './ui';

export interface KindState {
  nr: number;
  guess: number;
  show: boolean;
}

export const KINDS: readonly SequenceKind[] = ['linear', 'exp', 'neither'];
export const kindName = (v: Pick<View, 'say'>, k: SequenceKind): string =>
  k === 'linear' ? v.say('linear', 'linear') : k === 'exp' ? v.say('exponentiell', 'exponential') : v.say('weder noch', 'neither');

export const situationOf = (nr: number) => SITUATIONS[(Math.max(1, Math.round(nr)) - 1) % SITUATIONS.length]!;
export const isRevealed = (s: KindState): boolean => s.show || KINDS[s.guess - 1] === situationOf(s.nr).kind;

const PHOTO: Partial<Record<PictureId, string>> = {
  taxi: 'taxi',
  kerze: 'candle',
  muenzen: 'coins',
  auto: 'car',
  sparschwein: 'pig',
  tabletten: 'pills',
  buch: 'book',
  bakterien: 'dish',
  haus: 'house',
};

/** Gezeichnetes Bild zur Situation (auch Ersatz für die Fotos). */
export function picture(v: View, id: PictureId, r: Rect): void {
  const key = PHOTO[id];
  if (key && photo(v, key, r)) return;
  const g = v.g;
  const th = v.th;
  const s = Math.min(r.w, r.h * 1.4) * 0.9;
  const cx = r.x + r.w / 2;
  const base = r.y + r.h * 0.92;
  const c = th.series;
  if (id === 'treppe' || id === 'stein') {
    if (id === 'treppe') for (let i = 0; i < 4; i++) box3d(v, cx - s * 0.4 + i * s * 0.2, base - (i + 1) * s * 0.14, s * 0.2, (i + 1) * s * 0.14, s * 0.06, c[0]!);
    else {
      box3d(v, cx - s * 0.35, base - 8, s * 0.6, 8, 10, th.muted);
      g.fillStyle = tone(th.muted, -0.15);
      g.beginPath();
      g.ellipse(cx, r.y + r.h * 0.34, s * 0.14, s * 0.12, 0.3, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = c[1]!;
      g.lineWidth = 2;
      for (const dx of [-0.08, 0, 0.08]) {
        g.beginPath();
        g.moveTo(cx + dx * s, r.y + r.h * 0.02);
        g.lineTo(cx + dx * s, r.y + r.h * 0.2);
        g.stroke();
      }
    }
  } else if (id === 'quadrat') {
    const u = s / 5;
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = withAlpha(c[0]!, i === 3 || j === 3 ? 0.35 : 0.7);
        g.fillRect(cx - 2 * u + i * u + 1, base - (j + 1) * u * 0.8 + 1, u - 2, u * 0.8 - 2);
      }
  } else if (id === 'wanne') {
    g.fillStyle = withAlpha(c[5]!, 0.55);
    g.beginPath();
    roundRect(g, cx - s * 0.4, base - s * 0.22, s * 0.8, s * 0.2, 12);
    g.fill();
    g.strokeStyle = th.text;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cx - s * 0.45, base - s * 0.34);
    g.lineTo(cx - s * 0.4, base);
    g.lineTo(cx + s * 0.4, base);
    g.lineTo(cx + s * 0.45, base - s * 0.34);
    g.stroke();
  } else if (id === 'ball') {
    for (let i = 0; i < 4; i++) {
      const h = s * 0.55 * 0.6 ** i;
      const x = cx - s * 0.36 + i * s * 0.24;
      g.strokeStyle = withAlpha(th.text, 0.4);
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(x - s * 0.1, base);
      g.quadraticCurveTo(x, base - h * 2, x + s * 0.1, base);
      g.stroke();
      g.setLineDash([]);
      const grad = g.createRadialGradient(x - 4, base - h - 4, 1, x, base - h, 11);
      grad.addColorStop(0, tone(c[1]!, 0.6));
      grad.addColorStop(1, c[1]!);
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, base - h, 9, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    box3d(v, cx - s * 0.25, base - s * 0.3, s * 0.5, s * 0.3, s * 0.08, c[3]!);
  }
}

export function drawKind(v: View, r: Rect, s: KindState): void {
  const th = v.th;
  const g = v.g;
  const sit = situationOf(s.nr);
  const lang = v.lang;
  const inner = card(v, r, v.say('Linear oder exponentiell?', 'Linear or exponential?'), th.series[4]);
  const revealed = !v.veiled && isRevealed(s);
  const narrow = v.compact;
  const picW = narrow ? inner.w * 0.34 : Math.min(170, inner.w * 0.24);
  const picH = narrow ? 92 : 150;
  /** Freie Höhe auf großen Bühnen gleichmäßig verteilen */
  const air = Math.max(0, Math.min(narrow ? 20 : 26, (inner.h - (narrow ? 470 : 430)) / 4));
  picture(v, sit.picture, { x: inner.x + inner.w - picW, y: inner.y, w: picW, h: picH });
  const tw = inner.w - picW - 10;
  label(v, v.say(`Situation ${s.nr}: ${sit.title.de}`, `Situation ${s.nr}: ${sit.title.en}`), inner.x, inner.y + 18, tw, { size: 16, weight: 700, color: th.series[4]! });
  const used = para(v, sit.text[lang], inner.x, inner.y + 28, tw, { size: narrow ? 14 : 15, maxLines: 5 });
  let y = inner.y + Math.max(picH, used + 28) + (narrow ? 12 : 18) + air;

  // Wertetabelle: Kopfzeile, Werte, Differenzen, Quotienten
  const headW = narrow ? 0 : Math.min(120, inner.w * 0.18);
  const colW = (inner.w - headW) / 5;
  const x0 = inner.x + headW;
  const rowH = 34;
  g.fillStyle = withAlpha(th.text, th.dark ? 0.1 : 0.05);
  roundRect(g, inner.x, y, inner.w, narrow ? 96 : 68, 10);
  g.fill();
  const rows: [string, (i: number) => string][] = [
    [sit.x[lang], (i) => String(i)],
    [sit.y[lang], (i) => v.fmt.num(sit.values[i]!, 2)],
  ];
  rows.forEach(([name, cell], k) => {
    const yy = y + (narrow ? 18 + k * 48 : 22 + k * rowH);
    if (narrow) label(v, name, inner.x + 6, yy, inner.w - 12, { size: 12, color: th.muted, weight: 700 });
    else label(v, name, inner.x + 8, yy, headW - 10, { size: 13, color: th.muted, weight: 700 });
    for (let i = 0; i < 5; i++) label(v, cell(i), x0 + colW * (i + 0.5), yy + (narrow ? 22 : 0), colW - 4, { size: k ? 15 : 13, weight: k ? 700 : 500, align: 'center' });
  });
  y += (narrow ? 104 : 76) + air;

  // Pfeile mit Differenz bzw. Quotient zwischen den Spalten
  const d = differences(sit.values);
  const q = quotients(sit.values);
  const lines: [string, string, string[]][] = [
    [v.say('Differenzen', 'differences'), th.series[0]!, d.map((x) => `${x < 0 ? '−' : '+'}${v.fmt.num(Math.abs(x), 2)}`)],
    [v.say('Quotienten', 'quotients'), th.series[3]!, q.map((x) => (Number.isFinite(x) ? `${v.say('·', '×')} ${v.fmt.num(x, 2)}` : '–'))],
  ];
  const kind = classify(sit.values);
  lines.forEach(([name, color, cells], k) => {
    label(v, name, inner.x + 6, y + 14, narrow ? inner.w - 12 : headW - 8, { size: 12.5, weight: 700, color });
    const top = narrow ? y + 20 : y;
    cells.forEach((text, i) => {
      const x = x0 + colW * (i + 1);
      const same = revealed && ((k === 0 && kind === 'linear') || (k === 1 && kind === 'exp'));
      const box: Rect = { x: x - colW / 2 + 3, y: top, w: colW - 6, h: 24 };
      g.fillStyle = withAlpha(color, same ? 0.28 : 0.09);
      roundRect(g, box.x, box.y, box.w, box.h, 12);
      g.fill();
      label(v, revealed ? text : '?', x, top + 17, box.w - 4, { size: 13, weight: same ? 700 : 500, align: 'center' });
    });
    y += narrow ? 52 : 32;
  });
  y += (narrow ? 4 : 12) + air;

  // Antworten
  const gap = 8;
  const bw = (inner.w - 2 * gap) / 3;
  KINDS.forEach((k, i) => {
    const chosen = s.guess === i + 1;
    const right = revealed && k === sit.kind;
    const color = right ? th.series[2]! : chosen ? th.series[1]! : th.series[4]!;
    chip(v, { x: inner.x + i * (bw + gap), y, w: bw, h: narrow ? 36 : 44 }, `${right ? '✓ ' : ''}${kindName(v, k)}`, color, { active: chosen || right, id: `sg:${i + 1}`, aria: kindName(v, k) });
  });
  y += (narrow ? 48 : 58) + air / 2;
  let message = v.say('Tippe deine Antwort an.', 'Tap your answer.');
  if (s.guess && !v.veiled) {
    message = KINDS[s.guess - 1] === sit.kind ? v.say('✓ Richtig!', '✓ Correct!') : v.say('✗ Noch nicht. Sieh dir Differenzen und Quotienten an.', '✗ Not yet. Look at differences and quotients.');
  }
  if (revealed) {
    message +=
      sit.kind === 'linear'
        ? v.say(' Die Differenzen sind gleich: linear.', ' The differences are equal: linear.')
        : sit.kind === 'exp'
          ? v.say(' Die Quotienten sind gleich: exponentiell.', ' The quotients are equal: exponential.')
          : v.say(' Weder Differenzen noch Quotienten sind gleich.', ' Neither differences nor quotients are equal.');
  }
  para(v, message, inner.x, y, inner.w, { size: 14, weight: 700, maxLines: 4 });
}
