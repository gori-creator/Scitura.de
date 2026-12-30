/** Ansicht „Homolog oder analog?“: Knochen der Vordergliedmaßen und analoge Paare. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, type PanelView } from '../../../sim-core/bio';
import { boneColor, drawCricketLeg, drawLimb, drawMoleHand, type LimbId } from './bones';
import { BONES, JUDGE, PAIR_IDS, type Bone, type Kinship, type PairId } from './model';
import { drawSpecies } from './species';
import { badge, dots, say, stage } from './ui';

export type Example = 'vorder' | PairId;
export const EXAMPLES: readonly Example[] = ['vorder', ...PAIR_IDS];

export interface HomoState {
  bsp: Example;
  /** hervorgehobene Knochenart beim Abspielen */
  focus: Bone | null;
  /** gewählte Antworten: Schlüssel der Frage → Wahl */
  judged: ReadonlyMap<string, Kinship>;
  /** Flügelschlag −1 … 1 */
  flap: number;
}

/** Beschriftete Schaltflächen in Zeilen; gibt die Unterkante zurück */
export function chipRows(v: PanelView, items: readonly { id: string; text: string; on: boolean; label: string }[], x: number, y: number, w: number, color: string, h = 30, size = 13): number {
  const widths = items.map((i) => Math.min(w, (size < 13 ? 18 : 26) + textWidth(v, i.text, size)));
  const rows: number[][] = [[]];
  let used = 0;
  widths.forEach((wi, i) => {
    if (used + wi > w && rows[rows.length - 1]!.length) {
      rows.push([]);
      used = 0;
    }
    rows[rows.length - 1]!.push(i);
    used += wi + 6;
  });
  rows.forEach((row, k) => {
    const total = row.reduce((a, i) => a + widths[i]!, 0) + (row.length - 1) * 6;
    let cx = x + Math.max(0, (w - total) / 2);
    for (const i of row) {
      const r = { x: cx, y: y + k * (h + 6), w: widths[i]!, h };
      chip(v, r, items[i]!.text, items[i]!.on, color, size);
      v.hit(items[i]!.id, r, items[i]!.label);
      cx += widths[i]! + 6;
    }
  });
  return y + rows.length * (h + 6) - 6;
}

function textWidth(v: PanelView, s: string, size: number): number {
  v.g.save();
  v.g.font = `650 ${size}px ${v.th.font}`;
  const w = v.g.measureText(s).width;
  v.g.restore();
  return w;
}

function pane(v: PanelView, r: Rect, title: string): Rect {
  card(v, r);
  const size = 14;
  label(v, title, r.x + r.w / 2, r.y + 17, { size: fit(v, title, size, r.w - 16, 700), weight: 700, align: 'center' });
  return { x: r.x + 8, y: r.y + 32, w: r.w - 16, h: r.h - 40 };
}

export const boneLegend = (v: PanelView, list: readonly Bone[] = BONES) => list.map((b) => ({ color: boneColor(v, b), text: v.tr(`b_${b}`) }));

function legendBlock(v: PanelView, x: number, y: number, w: number): number {
  return dots(v, boneLegend(v), x, y, w, 12.5);
}

const limbTitle: Record<LimbId, string> = { mensch: 'a_mensch', hund: 'a_hund', wal: 'a_wal', fledermaus: 'a_fledermaus', vogel: 'a_vogel' };

function limbPane(v: PanelView, r: Rect, id: LimbId, focus: Bone | null): void {
  const inner = pane(v, r, v.tr(limbTitle[id]));
  drawLimb(v, inner, id, focus);
}

export function drawHomo(v: PanelView, r: Rect, s: HomoState): void {
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const chips = chipRows(
    v,
    EXAMPLES.map((e) => ({ id: `ex_${e}`, text: v.tr(`ex_${e}`), on: e === s.bsp, label: v.tr('pickEx', { s: v.tr(`ex_${e}`) }) })),
    f.pad,
    f.pad,
    W,
    v.th.series[0]!,
    f.narrow ? 26 : 30,
    f.narrow ? 12 : 13,
  );
  const top = chips + f.gap;
  const bottom = r.h - f.pad;

  if (s.bsp === 'vorder') {
    const textH = f.narrow ? 112 : 70;
    const picsH = bottom - top - textH - f.gap;
    const ids = ['mensch', 'hund', 'wal', 'fledermaus'] as const;
    if (f.narrow) {
      const cw = (W - f.gap) / 2;
      const ch = (picsH - f.gap) / 2;
      ids.forEach((id, i) => limbPane(v, { x: f.pad + (i % 2) * (cw + f.gap), y: top + Math.floor(i / 2) * (ch + f.gap), w: cw, h: ch }, id, s.focus));
    } else {
      // der Fledermausflügel ist breit und bekommt mehr Platz
      const unit = (W - 3 * f.gap) / 4.6;
      let x = f.pad;
      for (const id of ids) {
        const cw = unit * (id === 'fledermaus' ? 1.6 : 1);
        limbPane(v, { x, y: top, w: cw, h: picsH }, id, s.focus);
        x += cw + f.gap;
      }
    }
    const tr = { x: f.pad, y: bottom - textH, w: W, h: textH };
    card(v, tr);
    let y = tr.y + 10;
    y += legendBlock(v, tr.x + f.inner, y, tr.w - 2 * f.inner) + 6;
    if (!v.hide) say(v, v.tr('sameBones'), tr.x + f.inner, y, tr.w - 2 * f.inner, { size: 13, weight: 650, maxH: tr.y + tr.h - y - 2 });
    return;
  }

  const id = s.bsp;
  const questions = JUDGE[id];
  const judgeH = f.narrow ? Math.min(330, Math.round((bottom - top) * (questions.length > 1 ? 0.48 : 0.36))) : questions.length > 1 ? 182 : 146;
  const picsH = bottom - top - judgeH - f.gap;
  const stacked = f.narrow && (id === 'form' || id === 'insekt');
  const a: Rect = stacked ? { x: f.pad, y: top, w: W, h: (picsH - f.gap) / 2 } : { x: f.pad, y: top, w: (W - f.gap) / 2, h: picsH };
  const b: Rect = stacked ? { x: f.pad, y: top + a.h + f.gap, w: W, h: a.h } : { x: f.pad + a.w + f.gap, y: top, w: a.w, h: picsH };

  if (id === 'arm') {
    limbPane(v, a, 'mensch', s.focus);
    limbPane(v, b, 'wal', s.focus);
  } else if (id === 'bein') {
    limbPane(v, a, 'fledermaus', s.focus);
    limbPane(v, b, 'hund', s.focus);
  } else if (id === 'fluegel') {
    limbPane(v, a, 'vogel', s.focus);
    limbPane(v, b, 'fledermaus', s.focus);
  } else if (id === 'insekt') {
    limbPane(v, a, 'vogel', s.focus);
    const inner = pane(v, b, v.tr('a_falter'));
    stage(v, inner, v.th.series[3]!);
    drawSpecies(v, 'schmetterling', { x: inner.x + 8 + Math.max(0, s.flap) * 8, y: inner.y + 8, w: inner.w - 16 - Math.max(0, s.flap) * 16, h: inner.h - 40 });
    say(v, `${v.tr('noBones')} · ${v.tr('veins')}`, inner.x + 8, inner.y + inner.h - 32, inner.w - 16, { size: 12.5, color: v.th.muted, maxH: 34, gap: 0 });
  } else if (id === 'form') {
    for (const [rect, kind, key] of [
      [a, 'delfin', 'a_delfin'],
      [b, 'hai', 'a_hai'],
    ] as const) {
      const inner = pane(v, rect, v.tr(key));
      stage(v, inner, v.th.series[0]!);
      const h = Math.min(inner.h - 30, inner.w * 0.55);
      const cy = inner.y + (inner.h - 16) / 2;
      const g = v.g;
      g.save();
      g.setLineDash([6, 5]);
      g.strokeStyle = withAlpha(v.th.series[3]!, 0.9);
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(inner.x + inner.w / 2 + inner.w * 0.02, cy, inner.w * 0.4, h * 0.34, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
      // das Delfinbild ist quadratisch mit Rand, daher größer; der Hai füllt seine Fläche ganz aus
      const zoom = kind === 'delfin' ? 1.18 : 1;
      const bw = inner.w * (kind === 'delfin' ? 0.98 : 0.86);
      drawSpecies(v, kind, { x: inner.x + (inner.w - bw) / 2, y: cy - (h * zoom) / 2 + s.flap * 2, w: bw, h: h * zoom }, { tilt: kind === 'delfin' ? 0.62 : 0 });
      label(v, v.tr('outline'), inner.x + inner.w / 2, inner.y + inner.h - 9, { size: 12, color: v.th.muted, align: 'center' });
    }
  } else {
    for (const [rect, kind, key, cap] of [
      [a, 'maulwurf', 'a_maulwurf', 'mole_hand'],
      [b, 'grille', 'a_grille', 'cricket_leg'],
    ] as const) {
      const inner = pane(v, rect, v.tr(key));
      const h1 = inner.h * 0.38;
      stage(v, { x: inner.x, y: inner.y, w: inner.w, h: h1 }, v.th.series[2]!);
      drawSpecies(v, kind, { x: inner.x + 6, y: inner.y + 4, w: inner.w - 12, h: h1 - 8 });
      const leg = { x: inner.x, y: inner.y + h1 + 6, w: inner.w, h: inner.h - h1 - 24 };
      if (kind === 'maulwurf') drawMoleHand(v, leg);
      else drawCricketLeg(v, leg);
      label(v, v.tr(cap), inner.x + inner.w / 2, inner.y + inner.h - 8, { size: 12, color: v.th.muted, align: 'center' });
    }
  }

  /* ---------- Urteil ---------- */
  const jr = { x: f.pad, y: bottom - judgeH, w: W, h: judgeH };
  card(v, jr, v.th.series[3]);
  let y = cardTitle(v, jr, v.tr('judgeHead'), v.th.series[3]);
  const x = jr.x + f.inner;
  const w = jr.w - 2 * f.inner;
  const btnW = f.narrow ? (w - 8) / 2 : 130;
  let allRight = true;
  for (const q of questions) {
    const chosen = s.judged.get(q.key);
    if (chosen !== q.right) allRight = false;
    let bx = x;
    if (f.narrow) y = say(v, v.tr(q.key), x, y, w, { size: 13.5, weight: 600, gap: 4 });
    else {
      const qw = Math.min(w - 2 * btnW - 120, 330);
      label(v, v.tr(q.key), x, y + 16, { size: fit(v, v.tr(q.key), 14.5, qw, 600), weight: 600 });
      bx = x + qw + 12;
    }
    (['homolog', 'analog'] as const).forEach((c, i) => {
      const br = { x: bx + i * (btnW + 8), y, w: btnW, h: 32 };
      chip(v, br, v.tr(c), chosen === c, chosen === c ? (c === q.right ? v.th.series[2]! : v.th.series[1]!) : v.th.series[0]!, 14);
      v.hit(`judge_${q.key}_${c}`, br, `${v.tr(q.key)} ${v.tr(c)}`);
    });
    if (chosen && !f.narrow) badge(v, v.tr(chosen === q.right ? 'right' : 'wrong'), bx + 2 * (btnW + 8) + 6, y + 16, chosen === q.right ? v.th.series[2]! : v.th.series[1]!, 13);
    else if (chosen) {
      roundRect(v.g, bx + (chosen === 'homolog' ? 0 : btnW + 8), y + 33, btnW, 3, 1.5);
      v.g.fillStyle = chosen === q.right ? v.th.series[2]! : v.th.series[1]!;
      v.g.fill();
    }
    y += 40;
  }
  const rest = jr.y + jr.h - y - 6;
  if (allRight) say(v, `${f.narrow ? `${v.tr('right')} ` : ''}${v.tr(`r_${id}`)}`, x, y, w, { size: 13.5, maxH: rest });
  else say(v, v.tr(questions.some((q) => s.judged.has(q.key) && s.judged.get(q.key) !== q.right) ? 'wrong' : 'judgeHow'), x, y, w, { size: 13, color: v.th.muted, maxH: rest });
}
