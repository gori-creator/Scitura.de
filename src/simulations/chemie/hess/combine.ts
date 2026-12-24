/**
 * Ansicht „Kombinieren“: Zielgleichung und drei gegebene Gleichungen mit ΔH.
 * Je Gleichung ein Faktor (Knöpfe −2 … 2). Darunter die vervielfachten
 * Gleichungen mit durchgestrichenen (gekürzten) Teilchen, die Summe und der
 * Vergleich mit dem Ziel; rechts die ΔH-Bilanz als Balken.
 */
import { drawCard, subText, withAlpha } from '../../../sim-core';
import { scaleEquation, type HessEquation } from '../../../sim-core/chem';
import { balanceText, coefText, FACTORS, factorLabel, speciesText, type Puzzle, type PuzzleState } from './model';
import { combineLines } from './texts';
import { badge, drawChoiceRow, drawPanel, kj, splitX, splitY, strikeText, type Box, type Lang } from './util';
import { textContext, type View } from './view';

export interface CombineState {
  puzzle: Puzzle;
  factors: readonly number[];
  factorTexts: readonly string[];
  state: PuzzleState;
}

/** Teilstücke einer Gleichung zum Zeichnen: Text und ob gekürzt. */
export interface Token {
  text: string;
  key: string | null;
  strike: boolean;
}

/** Gleichung als Teilstücke (Edukte, Pfeil, Produkte); `cancelled` wird durchgestrichen. */
export function equationTokens(eq: HessEquation, lang: Lang, cancelled: readonly string[] = [], graphite = 'Cdia' in eq.species): Token[] {
  const left: Token[] = [];
  const right: Token[] = [];
  for (const [k, n] of Object.entries(eq.species)) {
    const c = coefText(n);
    const text = `${c ? `${lang === 'en' ? c.replace(',', '.') : c} ` : ''}${speciesText(k, lang, graphite)}`;
    (n < 0 ? left : right).push({
      text,
      key: k,
      strike: cancelled.includes(k),
    });
  }
  const out: Token[] = [];
  left.forEach((tk, i) => {
    if (i) out.push({ text: ' + ', key: null, strike: false });
    out.push(tk);
  });
  out.push({ text: ' → ', key: null, strike: false });
  right.forEach((tk, i) => {
    if (i) out.push({ text: ' + ', key: null, strike: false });
    out.push(tk);
  });
  return out;
}

/** Zeichnet Teilstücke in eine Zeile; die Schrift wird kleiner, bis sie passt. Gibt die Breite zurück. */
function drawTokens(v: View, tokens: readonly Token[], x: number, y: number, maxW: number, size0: number, color: string): number {
  const { g, t } = v;
  let size = size0;
  const measure = (sz: number) => {
    g.font = `600 ${sz}px ${t.font}`;
    return tokens.reduce((w, tk) => w + g.measureText(tk.text).width, 0);
  };
  while (measure(size) > maxW && size > 11) size -= 0.5;
  let cx = x;
  for (const tk of tokens) cx += strikeText(g, t, tk.text, cx, y, size, color, tk.strike);
  return cx - x;
}

const FACTOR_ITEMS = FACTORS.map((f) => ({
  value: f,
  label: f === '-0.5' ? '−½' : f === '0.5' ? '½' : f.replace('-', '−'),
}));

/** Zeichnet die Ansicht „Kombinieren“. */
export function renderCombine(v: View, area: Box, s: CombineState): void {
  const { g, t } = v;
  const de = v.lang === 'de';
  const narrow = area.w / area.h < 1.2;
  const [main, side] = narrow ? splitY(area, Math.min(0.72, (s.state.used ? 420 : 304) / area.h)) : splitX(area, 0.62, 10);
  const pz = s.puzzle;
  // Kommt Diamant im Rätsel vor, heißt Kohlenstoff überall „Graphit“
  const gr = [pz.target, ...pz.given].some((e) => 'Cdia' in e.species);
  const colors = [t.series[0]!, t.series[3]!, t.series[5] ?? t.series[2]!];

  // Ziel
  const rowH = narrow ? 74 : Math.max(50, Math.min(76, main.h / 6.2));
  const target: Box = {
    x: main.x,
    y: main.y,
    w: main.w,
    h: Math.min(56, rowH),
  };
  drawCard(g, target, t, v.colors.accent);
  badge(g, t, de ? 'Ziel' : 'Target', target.x + 10, target.y + target.h / 2, v.colors.accent, 11.5);
  drawTokens(v, equationTokens(pz.target, v.lang, [], gr), target.x + 62, target.y + target.h / 2 - 1, target.w - 74 - 110, 14, t.text);
  const goal = s.state.solved && !v.hide ? kj(s.state.sum.dH, v.lang) : 'ΔH = ?';
  subText(g, goal, target.x + target.w - 12, target.y + target.h / 2, {
    size: 13.5,
    family: t.font,
    weight: 700,
    color: s.state.solved ? v.colors.accent : t.muted,
    align: 'right',
    baseline: 'middle',
  });

  // Gegebene Gleichungen mit Faktor-Knöpfen
  let y = target.y + target.h + 8;
  pz.given.forEach((eq, i) => {
    const box: Box = { x: main.x, y, w: main.w, h: rowH };
    drawCard(g, box, t);
    const f = s.factors[i] ?? 0;
    const col = colors[i]!;
    badge(g, t, `(${i + 1})`, box.x + 8, box.y + 16, col, 11);
    const eqW = narrow ? box.w - 20 : box.w * 0.58;
    drawTokens(v, equationTokens(eq, v.lang, [], gr), box.x + 44, box.y + 16, eqW - 36, 13, f === 0 ? t.muted : t.text);
    subText(g, kj(eq.dH, v.lang), box.x + 44, box.y + 36, {
      size: 12,
      family: t.font,
      weight: 600,
      color: t.muted,
      align: 'left',
      baseline: 'middle',
    });
    const pills: Box = narrow
      ? { x: box.x + 8, y: box.y + box.h - 31, w: box.w - 16, h: 26 }
      : {
          x: box.x + box.w * 0.6,
          y: box.y + (box.h - 28) / 2,
          w: box.w * 0.38,
          h: 28,
        };
    v.hits.push(...drawChoiceRow(g, t, pills, `f${i + 1}`, FACTOR_ITEMS, s.factorTexts[i] ?? '0', col, de ? `Faktor für Gleichung ${i + 1}:` : `Factor for equation ${i + 1}:`));
    y += rowH + 6;
  });

  // Summe der vervielfachten Gleichungen
  const sumBox: Box = { x: main.x, y, w: main.w, h: main.y + main.h - y };
  if (sumBox.h > 50) {
    drawCard(g, sumBox, t, s.state.solved ? v.colors.accent : undefined);
    subText(g, de ? 'Vervielfacht und addiert' : 'Multiplied and added', sumBox.x + 12, sumBox.y + 17, {
      size: 13,
      family: t.font,
      weight: 700,
      color: t.text,
      align: 'left',
      baseline: 'middle',
    });
    let yy = sumBox.y + 38;
    const lh = Math.max(18, Math.min(24, (sumBox.h - 70) / 4));
    pz.given.forEach((eq, i) => {
      const f = s.factors[i] ?? 0;
      if (f === 0 || yy > sumBox.y + sumBox.h - lh * 2) return;
      const sc = scaleEquation(eq, f);
      const w = badge(g, t, factorLabel(f, v.lang), sumBox.x + 10, yy, colors[i]!, 10.5);
      drawTokens(v, equationTokens(sc, v.lang, s.state.sum.cancelled, gr), sumBox.x + 16 + w, yy, sumBox.w - w - (narrow ? 74 : 130), 12.5, t.text);
      // schmal ohne Einheit (sie steht in der Summenzeile), sonst läuft die Gleichung hinein
      subText(g, narrow ? kj(sc.dH, v.lang, 1, '').trim() : kj(sc.dH, v.lang), sumBox.x + sumBox.w - 12, yy, {
        size: 12,
        family: t.font,
        weight: 600,
        color: colors[i]!,
        align: 'right',
        baseline: 'middle',
      });
      yy += lh;
    });
    if (!s.state.used) {
      const msg = de ? 'Noch keine Gleichung gewählt: Faktor ≠ 0 antippen.' : 'No equation chosen yet: tap a factor other than 0.';
      subText(g, msg, sumBox.x + 12, yy, {
        size: 12,
        family: t.font,
        weight: 500,
        color: t.muted,
        align: 'left',
        baseline: 'middle',
      });
    }
    if (s.state.used) {
      g.strokeStyle = withAlpha(t.muted, 0.5);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(sumBox.x + 10, yy - lh * 0.45);
      g.lineTo(sumBox.x + sumBox.w - 10, yy - lh * 0.45);
      g.stroke();
      const net = Object.keys(s.state.sum.species).length ? balanceText(s.state.sum.species, v.lang) : de ? '(alles gekürzt)' : '(everything cancelled)';
      const mark = s.state.solved ? '✓' : '✗';
      const col = s.state.solved ? v.colors.accent : v.colors.exo;
      subText(g, `${mark}  ${net}`, sumBox.x + 12, yy + 2, {
        size: 13,
        family: t.font,
        weight: 700,
        color: col,
        align: 'left',
        baseline: 'middle',
      });
      const dh = v.hide && s.state.solved ? '?' : kj(s.state.sum.dH, v.lang);
      subText(g, dh, sumBox.x + sumBox.w - 12, yy + 2, {
        size: 13,
        family: t.font,
        weight: 700,
        color: col,
        align: 'right',
        baseline: 'middle',
      });
    }
  }

  // Rechts: Rechenweg und ΔH-Bilanz
  // Die Bilanz beginnt direkt unter der Rechenkarte und nutzt den ganzen Rest
  const [card] = splitY(side, narrow ? 0.62 : 0.58);
  const used = drawPanel(g, t, card, tr2(pz.title, v.lang), combineLines(textContext(v), pz, s.state, s.factors), v.colors.accent, v.compact);
  const by = side.y + used + 10;
  const bars: Box = { x: side.x, y: by, w: side.w, h: side.y + side.h - by };
  if (bars.h >= 96) drawBalanceBars(v, bars, s, colors);
}

const tr2 = (l: { de: string; en: string }, lang: Lang) => l[lang];

/** ΔH-Bilanz: Balken je vervielfachter Gleichung und die Summe (Nulllinie in der Mitte). */
function drawBalanceBars(v: View, b: Box, s: CombineState, colors: readonly string[]): void {
  const { g, t } = v;
  const de = v.lang === 'de';
  drawCard(g, b, t);
  subText(g, de ? 'ΔH-Bilanz' : 'ΔH balance', b.x + 12, b.y + 17, {
    size: 13,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
    baseline: 'middle',
  });
  const items = s.puzzle.given.map((eq, i) => ({
    label: `(${i + 1})`,
    value: (s.factors[i] ?? 0) * eq.dH,
    color: colors[i]!,
    used: (s.factors[i] ?? 0) !== 0,
    // blasse Vorschau: die Gleichung, wie sie dasteht (Faktor 1)
    base: eq.dH,
  }));
  const sum = s.state.sum.dH;
  const rows = [
    ...items,
    {
      label: 'Σ',
      value: sum,
      color: s.state.solved ? v.colors.accent : t.text,
      used: s.state.used > 0,
      base: 0,
    },
  ];
  const preview = items.some((r) => !r.used);
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.value)), ...rows.map((r) => (r.used ? 0 : Math.abs(r.base))));
  // Platz links für Beschriftung und negative Werte, rechts für positive
  const x0 = b.x + b.w * 0.56;
  const half = Math.max(10, Math.min(x0 - b.x - 40 - 50, b.x + b.w - x0 - 56));
  const top = b.y + 34;
  const noteH = preview && b.h > 140 ? 20 : 0;
  const rh = Math.min(52, (b.h - 44 - noteH) / rows.length);
  const barH = Math.min(30, rh * 0.6);
  const by = (rh - barH) / 2;
  g.strokeStyle = withAlpha(t.muted, 0.5);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x0, top - 4);
  g.lineTo(x0, top + rh * rows.length);
  g.stroke();
  rows.forEach((r, i) => {
    const y = top + i * rh;
    subText(g, r.label, b.x + 14, y + rh / 2, {
      size: 12,
      family: t.font,
      weight: 700,
      color: r.color,
      align: 'left',
      baseline: 'middle',
    });
    if (!r.used) {
      if (!r.base) return;
      const pw = (Math.abs(r.base) / max) * half;
      const px = r.base < 0 ? x0 - pw : x0;
      g.save();
      g.fillStyle = withAlpha(r.color, 0.12);
      g.fillRect(px, y + by, pw, barH);
      g.strokeStyle = withAlpha(r.color, 0.45);
      g.setLineDash([4, 3]);
      g.lineWidth = 1;
      g.strokeRect(px, y + by, pw, barH);
      g.restore();
      if (noteH && rh > 15)
        subText(g, kj(r.base, v.lang, 1, ''), r.base < 0 ? px - 4 : px + pw + 4, y + rh / 2, {
          size: 11,
          family: t.font,
          weight: 500,
          color: t.muted,
          align: r.base < 0 ? 'right' : 'left',
          baseline: 'middle',
        });
      return;
    }
    const hidden = v.hide && s.state.solved && r.label === 'Σ';
    const w = (Math.abs(r.value) / max) * half;
    g.fillStyle = withAlpha(r.color, hidden ? 0.2 : 0.75);
    if (r.value < 0) g.fillRect(x0 - w, y + by, w, barH);
    else g.fillRect(x0, y + by, w, barH);
    if (!hidden && rh > 15) {
      const tx = r.value < 0 ? x0 - w - 4 : x0 + w + 4;
      subText(g, kj(r.value, v.lang, 1, ''), tx, y + rh / 2, {
        size: 10.5,
        family: t.font,
        weight: 600,
        color: t.text,
        align: r.value < 0 ? 'right' : 'left',
        baseline: 'middle',
        halo: t.bg,
      });
    }
  });
  if (noteH)
    subText(g, de ? 'blass: Vorschau mit Faktor 1' : 'faint: preview with factor 1', b.x + 12, top + rh * rows.length + 14, {
      size: 11.5,
      family: t.font,
      weight: 500,
      color: t.muted,
      align: 'left',
      baseline: 'middle',
    });
}
