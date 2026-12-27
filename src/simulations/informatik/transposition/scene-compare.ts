/**
 * Ansicht „Vergleich“: dieselbe Nachricht mit einer Transposition und mit
 * Caesar, darunter die Häufigkeit der Buchstaben als Säulen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { LETTER_FREQUENCY } from '../../../sim-core/info';
import { banner, cipherColor, doneColor, label, paragraph, plainColor, text, wrap, type Tone, type View } from './common';
import { counts } from './model';
import { drawTile } from './tiles';

export type Stage = 'klar' | 'trans' | 'caesar';

export interface CompareState {
  stage: Stage;
  plain: string;
  trans: string;
  caesar: string;
  /** Erläuterung zum Verfahren, z. B. „Skytale, Dicke 4“. */
  transName: string;
  shift: number;
  hidden: boolean;
  message: string;
  tone: Tone;
}

export function drawCompare(v: View, r: Rect, s: CompareState): void {
  const pad = 8;
  const x = r.x + pad;
  const full = r.w - 2 * pad;
  const bottom = r.y + r.h - pad;
  let y = r.y + pad;
  y += banner(v, x, y, full, s.message, s.tone, v.compact ? 56 : 40) + 8;

  const rows: { id: Stage; name: string; text: string; color: string }[] = [
    { id: 'klar', name: v.tr('plain'), text: s.plain, color: plainColor(v) },
    { id: 'trans', name: s.transName, text: s.hidden ? '?' : s.trans, color: cipherColor(v) },
    { id: 'caesar', name: v.tr('vCaesar', { k: s.shift }), text: s.hidden ? '?' : s.caesar, color: v.th.series[4]! },
  ];
  const nameW = v.compact ? 0 : 160;
  for (const row of rows) {
    const active = row.id === s.stage;
    const lines = wrap(v, row.text, full - nameW - 16, 14, 700, true);
    const h = lines.length * 18 + 10 + (nameW ? 0 : 17);
    const g = v.g;
    g.save();
    roundRect(g, x, y, full, h, 8);
    g.fillStyle = withAlpha(row.color, active ? (v.th.dark ? 0.24 : 0.14) : 0.04);
    g.fill();
    g.strokeStyle = active ? row.color : withAlpha(v.th.text, 0.18);
    g.lineWidth = active ? 2.5 : 1;
    g.stroke();
    g.restore();
    text(v, (active ? '▶ ' : '') + row.name, x + 8, y + 18, { size: 12.5, weight: 700 });
    lines.forEach((ln, i) => text(v, ln, x + 8 + nameW, y + 18 + i * 18 + (nameW ? 0 : 17), { size: 14, weight: 700, mono: true }));
    v.hit(`stage-${row.id}`, { x, y, w: full, h }, `${row.name}: ${row.text}`);
    y += h + 5;
  }
  y += 4;

  const shown = s.stage === 'trans' ? s.trans : s.stage === 'caesar' ? s.caesar : s.plain;
  const barColor = s.stage === 'trans' ? cipherColor(v) : s.stage === 'caesar' ? v.th.series[4]! : plainColor(v);
  y += label(v, x, y, v.tr('vBars'));
  const base = counts(s.plain);
  const now = s.hidden && s.stage !== 'klar' ? null : counts(shown);
  const expected = LETTER_FREQUENCY[v.lang].map((p) => (p / 100) * s.plain.length);
  const per = v.compact ? 13 : 26;
  const blocks = 26 / per;
  const max = Math.max(3, ...base, ...(now ?? []), ...expected.map(Math.ceil));
  const legendH = v.compact ? 54 : 22;
  const blockH = Math.min(150, Math.max(70, (bottom - y - legendH - 6) / blocks));
  const barsH = blockH - 34;
  const cw = full / per;
  for (let i = 0; i < 26; i++) {
    const cx = x + (i % per) * cw;
    const floor = y + Math.floor(i / per) * blockH + 14 + barsH;
    const g = v.g;
    const hOf = (n: number): number => (n / max) * barsH;
    g.save();
    // Umriss: Klartext
    g.strokeStyle = withAlpha(v.th.text, 0.6);
    g.lineWidth = 1.5;
    if (base[i]) g.strokeRect(cx + 1.5, floor - hOf(base[i]!), cw - 3, hOf(base[i]!));
    if (now?.[i]) {
      g.fillStyle = withAlpha(barColor, 0.6);
      g.fillRect(cx + 3, floor - hOf(now[i]!), cw - 6, hOf(now[i]!));
    }
    // Strich: so oft kommt der Buchstabe in der Sprache etwa vor
    g.fillStyle = doneColor(v);
    g.fillRect(cx + 1, floor - hOf(expected[i]!) - 1, cw - 2, 2.5);
    g.fillStyle = withAlpha(v.th.text, 0.4);
    g.fillRect(cx, floor, cw, 1);
    g.restore();
    if (now?.[i]) {
      // Der Strich darf nicht durch die Zahl laufen: dann steht sie darüber
      const over = hOf(expected[i]!) - hOf(now[i]!);
      text(v, String(now[i]), cx + cw / 2, floor - hOf(now[i]!) - (over > 0 && over < 17 ? over + 5 : 4), { size: 12, align: 'center', weight: 700 });
    }
    text(v, String.fromCharCode(65 + i), cx + cw / 2, floor + 15, { size: 12.5, align: 'center', weight: 700, mono: true });
  }
  y += blocks * blockH + 2;
  const legend = v.tr('vLegend');
  y += paragraph(v, legend, x, y, full, { size: 12.5, color: v.th.muted, maxLines: 4 }) + 6;
  if (bottom - y >= 60) {
    const n = v.compact ? 2 : 3;
    const w = (full - (n - 1) * 10) / n;
    const h = Math.min(130, bottom - y);
    drawTile(v, { x, y, w, h }, 'karten', h > 90 && !s.hidden ? v.tr('capCards') : '');
    drawTile(v, { x: x + w + 10, y, w, h }, 'steine', h > 90 && !s.hidden ? v.tr('capTiles') : '');
    if (n === 3) drawTile(v, { x: x + 2 * (w + 10), y, w, h }, 'lupe', h > 90 && !s.hidden ? v.tr('capLens') : '');
  }
}
