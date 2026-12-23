/** Ansicht „Wirkung“: Schwellenschäden und stochastische Schäden, sachlich eingeordnet. */
import { withAlpha, type Rect } from '../../../sim-core';
import { paragraph, badColor, banner, card, chips, columns, line, mainColor, msvText, nice, okColor, say, table, text, title, warnColor, type Message, type View } from './common';
import { BASELINE_CANCER, DOSE_STEPS, deterministicEffect, EPI_LIMIT, LIMITS, modelCases, NATURAL_TOTAL, type Threshold } from './model';
import { photoGrid } from './tiles';

export interface EffectState {
  /** Gewählte Dosis in mSv (kurzzeitige Ganzkörperdosis). */
  dose: number;
  hidden: boolean;
}

export const EFFECT_NAMES: Record<Threshold['id'], [string, string]> = {
  none: ['keine sofortigen Beschwerden', 'no immediate complaints'],
  blood: ['erste Veränderungen im Blutbild', 'first changes in the blood count'],
  sickness: ['Strahlenkrankheit (Übelkeit, Schwäche)', 'radiation sickness (nausea, weakness)'],
  severe: ['schwere Strahlenkrankheit, ohne Behandlung oft tödlich', 'severe radiation sickness, often fatal without treatment'],
};

/** Wie sich die Zahl der rechnerischen Fälle angeben lässt. */
export type CaseInfo = 'tooSmall' | 'model' | 'tooHigh';
export const caseInfo = (msv: number): CaseInfo => (msv < 10 ? 'tooSmall' : msv > 1000 ? 'tooHigh' : 'model');

export function caseText(v: Pick<View, 'lang' | 'fmt'>, msv: number): string {
  const info = caseInfo(msv);
  if (info === 'tooSmall')
    return say(v, 'zu klein: Hier rechnet man keine Fallzahlen aus', 'too small: case numbers are not computed here');
  if (info === 'tooHigh') return say(v, 'Modell gilt für so hohe Kurzzeitdosen nicht', 'model does not apply to such high short-term doses');
  return say(v, `rund ${nice(v, modelCases(msv))} zusätzliche Krebsfälle`, `about ${nice(v, modelCases(msv))} extra cancer cases`);
}

export function effectMessage(v: Pick<View, 'lang' | 'fmt'>, s: EffectState): Message {
  if (s.hidden) return { tone: 'info', text: say(v, 'Überlege: Gibt es hier eine Schwelle, oder ändert sich nur die Wahrscheinlichkeit?', 'Think: is there a threshold, or does only the probability change?') };
  const d = s.dose;
  if (d >= 500) return { tone: 'no', text: say(v, 'Oberhalb einer Schwelle wachsen die Schäden mit der Dosis. Solche Dosen kommen nur bei schweren Unfällen vor.', 'Above a threshold the damage grows with the dose. Such doses only occur in serious accidents.') };
  if (d > LIMITS.public)
    return {
      tone: 'info',
      text: say(v, `Über dem Grenzwert ist man nicht sofort krank. Grenzwerte begrenzen das Risiko mit Abstand: Sie sind keine Linie zwischen „harmlos“ und „krank“.`, 'Above the limit one is not immediately ill. Limits keep the risk low with a margin: they are not a line between “harmless” and “ill”.'),
    };
  return { tone: 'info', text: say(v, 'Unter dem Grenzwert ist das zusätzliche Risiko sehr klein, aber im Schutzmodell nicht null.', 'Below the limit the extra risk is very small, but in the protection model it is not zero.') };
}

/** Logarithmische Dosisachse mit Vergleichswerten. */
function axis(v: View, rr: Rect, s: EffectState): void {
  const g = v.g;
  const lo = Math.log10(0.01);
  const hi = Math.log10(8000);
  const x0 = rr.x + 14;
  const x1 = rr.x + rr.w - 14;
  const X = (m: number) => x0 + ((x1 - x0) * (Math.log10(m) - lo)) / (hi - lo);
  const y = rr.y + rr.h - 42;
  g.save();
  g.fillStyle = withAlpha(okColor(v), 0.2);
  g.fillRect(x0, y - 14, X(EPI_LIMIT) - x0, 14);
  g.fillStyle = withAlpha(warnColor(v), 0.3);
  g.fillRect(X(EPI_LIMIT), y - 14, X(500) - X(EPI_LIMIT), 14);
  g.fillStyle = withAlpha(badColor(v), 0.35);
  g.fillRect(X(500), y - 14, x1 - X(500), 14);
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(x1, y);
  g.stroke();
  g.restore();
  for (const m of [0.01, 1, 100, 1000]) {
    g.save();
    g.strokeStyle = v.th.text;
    g.beginPath();
    g.moveTo(X(m), y);
    g.lineTo(X(m), y + 5);
    g.stroke();
    g.restore();
    text(v, m >= 1000 ? '1 Sv' : `${v.fmt.num(m, 2)}`, X(m), y + 18, { align: 'center', color: v.th.muted });
  }
  text(v, say(v, 'mSv (logarithmisch)', 'mSv (logarithmic)'), (x0 + x1) / 2, y + 36, { align: 'center', color: v.th.muted });
  const marks: { m: number; label: string; level: number }[] = [
    { m: LIMITS.public, label: say(v, 'Grenzwert 1', 'limit 1'), level: 0 },
    { m: NATURAL_TOTAL, label: say(v, 'natürlich 2,1', 'natural 2.1'), level: 1 },
    { m: LIMITS.worker, label: say(v, 'Beruf 20', 'work 20'), level: 0 },
    { m: EPI_LIMIT, label: '100', level: 1 },
    { m: 1000, label: say(v, 'Krankheit', 'sickness'), level: 0 },
  ];
  for (const mk of marks) {
    const top = rr.y + 16 + mk.level * 17;
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.setLineDash([3, 3]);
    g.beginPath();
    g.moveTo(X(mk.m), top + 4);
    g.lineTo(X(mk.m), y - 14);
    g.stroke();
    g.restore();
    text(v, mk.label, X(mk.m), top, { align: 'center', size: 12 });
  }
  const sx = X(s.dose);
  g.save();
  g.fillStyle = mainColor(v);
  g.beginPath();
  g.moveTo(sx, y - 2);
  g.lineTo(sx - 9, y - 22);
  g.lineTo(sx + 9, y - 22);
  g.closePath();
  g.fill();
  g.strokeStyle = v.th.bg;
  g.stroke();
  g.restore();
}

/** Lineares Modell: rechnerische Zusatzfälle über der Dosis, unter 100 mSv gestrichelt. */
function model(v: View, rr: Rect, s: EffectState): void {
  const g = v.g;
  const px = rr.x + 44;
  const pw = rr.w - 56;
  const py = rr.y + 24;
  const ph = rr.h - 62;
  const max = 500;
  const top = modelCases(max);
  const X = (m: number) => px + (pw * m) / max;
  const Y = (n: number) => py + ph - (ph * n) / top;
  line(v, say(v, 'Zusatzfälle je 10 000 (Modellannahme)', 'extra cases per 10,000 (model assumption)'), rr.x + 8, rr.y + 15, rr.w - 16, { color: v.th.muted });
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.7);
  g.beginPath();
  g.moveTo(px, py);
  g.lineTo(px, py + ph);
  g.lineTo(px + pw, py + ph);
  g.stroke();
  g.strokeStyle = mainColor(v);
  g.lineWidth = 2.6;
  g.setLineDash([7, 5]);
  g.beginPath();
  g.moveTo(X(0), Y(0));
  g.lineTo(X(EPI_LIMIT), Y(modelCases(EPI_LIMIT)));
  g.stroke();
  g.setLineDash([]);
  g.beginPath();
  g.moveTo(X(EPI_LIMIT), Y(modelCases(EPI_LIMIT)));
  g.lineTo(X(max), Y(top));
  g.stroke();
  if (s.dose <= max && !s.hidden) {
    g.fillStyle = warnColor(v);
    g.beginPath();
    g.arc(X(s.dose), Y(modelCases(s.dose)), 6, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  for (const n of [0, top / 2, top]) text(v, v.fmt.num(n, 0), px - 6, Y(n) + 4, { align: 'right', color: v.th.muted });
  for (const m of [0, 100, 300, 500]) text(v, String(m), X(m), py + ph + 16, { align: 'center', color: v.th.muted });
  text(v, 'mSv', px + pw / 2, py + ph + 34, { align: 'center', color: v.th.muted });
}

export function drawEffect(v: View, r: Rect, s: EffectState): void {
  title(v, say(v, 'Wirkung auf den Körper', 'Effects on the body'), r.w, msvText(v, s.dose));
  const w = r.w - 16;
  let y = r.y + 30;
  y += chips(
    v,
    r.x + 8,
    y,
    w,
    DOSE_STEPS.map((d) => ({ id: `ed-${d}`, label: msvText(v, d), active: s.dose === d, aria: msvText(v, d) })),
    v.compact ? 4 : 7,
    v.compact ? 28 : 32,
  ) + 8;
  const col = columns(v, r, y, 0.52);
  const bottom = r.y + r.h - 6;
  const axisH = 130;
  card(v, { x: col.left.x, y, w: col.left.w, h: axisH });
  axis(v, { x: col.left.x, y, w: col.left.w, h: axisH }, s);
  let yl = y + axisH + 8;
  if (col.wide) {
    const mh = Math.min(230, bottom - yl - 130);
    card(v, { x: col.left.x, y: yl, w: col.left.w, h: mh });
    model(v, { x: col.left.x, y: yl, w: col.left.w, h: mh }, s);
    yl += mh + 8;
  }
  const tx = col.wide ? col.right.x : col.left.x;
  const tw = col.wide ? col.right.w : col.left.w;
  let yr = col.wide ? y : yl;
  const q = (x: string) => (s.hidden ? '?' : x);
  yr += paragraph(v, `${say(v, 'Mit Schwelle', 'With threshold')}: ${q(say(v, ...EFFECT_NAMES[deterministicEffect(s.dose)]))}`, tx, yr, tw, { size: 13, weight: 700 }) + 6;
  yr += paragraph(v, say(v, 'Ohne Schwelle angenommen (stochastisch), je 10 000 Menschen:', 'Without threshold, assumed (stochastic), per 10,000 people:'), tx, yr, tw, { size: 12, color: v.th.muted }) + 4;
  const rows = [
    [say(v, 'Ohne Zusatzdosis (Richtwert)', 'Without extra dose (approx.)'), `≈ ${v.fmt.num(BASELINE_CANCER, 0)}`],
    [say(v, 'Zusätzlich (Modell)', 'Extra (model)'), q(caseInfo(s.dose) === 'model' ? `≈ ${nice(v, modelCases(s.dose))}` : say(v, 'keine Angabe', 'not stated'))],
  ];
  yr += table(v, tx, yr, tw, [say(v, 'Krebserkrankungen im Leben', 'Cancers in a lifetime'), say(v, 'Anzahl', 'number')], rows, { widths: [2, 1], rowH: col.wide ? 24 : 21 }) + 8;
  if (caseInfo(s.dose) !== 'model') {
    line(v, q(caseText(v, s.dose)), tx, yr + 12, tw, { size: 12.5, color: v.th.muted });
    yr += 20;
  }
  yr += banner(v, tx, yr, tw, effectMessage(v, s)) + 8;
  const list = [
    { key: 'zeichen' as const, caption: say(v, 'Warnzeichen für Strahlung', 'radiation warning sign') },
    { key: 'dosimeter' as const, caption: say(v, 'misst die Dosis', 'measures the dose') },
    { key: 'krankenwagen' as const, caption: say(v, 'Hilfe bei Unfällen', 'help after accidents') },
  ];
  if (col.wide) {
    photoGrid(v, col.left.x, yl, col.left.w, bottom, list, 180);
    if (bottom - yr > 90)
      photoGrid(v, tx, yr, tw, bottom, [
        { key: 'roentgen' as const, caption: say(v, 'Nutzen abwägen', 'weigh the benefit') },
        { key: 'ct' as const, caption: say(v, 'CT: höhere Dosis', 'CT: higher dose') },
        { key: 'behaelter' as const, caption: say(v, 'Quellen sichern', 'secure sources') },
      ], 170);
  } else photoGrid(v, tx, yr, tw, bottom, list, 120);
}
