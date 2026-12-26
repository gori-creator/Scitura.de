/**
 * Energiediagramm entlang der Reaktionskoordinate: Edukte, Übergangszustände,
 * Zwischenstufen und Produkte als glatte Kurve; Pfeile für die Aktivierungsenergie
 * E_A und die Reaktionsenthalpie Δ_rH; optional eine zweite (gestrichelte) Kurve
 * mit Katalysator.
 */
import type { Lang, Localized } from '../../../i18n/config';
import { drawArrowHead, measureSubText, subText } from '../../draw';
import { formatNumber, NBSP } from '../../format';
import type { ChemTheme } from './atoms';

export interface EnergyStage {
  /** `state`: Edukte, Zwischenstufe oder Produkte (Minimum); `ts`: Übergangszustand (Maximum) */
  kind: 'state' | 'ts';
  /** Energie (z. B. in kJ/mol, relativ zu einem beliebigen Nullpunkt) */
  energy: number;
  /** Beschriftung in `subText`-Schreibweise, je Sprache */
  label?: Localized;
}

/**
 * Prüft den Ablauf: beginnt und endet mit `state`, dazwischen abwechselnd `ts`
 * und `state`; jeder Übergangszustand liegt höher als seine beiden Nachbarn.
 */
export function validProfile(stages: readonly EnergyStage[]): boolean {
  if (stages.length < 3 || stages.length % 2 === 0) return false;
  return stages.every((s, i) => {
    if (s.kind !== (i % 2 === 0 ? 'state' : 'ts')) return false;
    if (s.kind === 'ts') return s.energy > stages[i - 1]!.energy && s.energy > stages[i + 1]!.energy;
    return Number.isFinite(s.energy);
  });
}

/** Anteil des Abstands zwischen zwei Stufen, den ein Zustand als waagerechtes Plateau einnimmt. */
const PLATEAU = 0.34;

/**
 * Energie entlang der Reaktionskoordinate s ∈ [0, 1]. Stufen liegen gleichmäßig
 * verteilt; Zustände haben ein kurzes Plateau, dazwischen verläuft die Kurve als
 * Kosinus-Bogen (Steigung null an Minima und Maxima, also Maximum genau bei E(ts)).
 */
export function profileEnergy(stages: readonly EnergyStage[], s: number): number {
  const n = stages.length - 1;
  const pos = Math.max(0, Math.min(1, s)) * n;
  const i = Math.min(n - 1, Math.floor(pos));
  const a = stages[i]!;
  const b = stages[i + 1]!;
  let f = pos - i;
  // Plateau nur auf der Seite des Zustands (halbe Plateaubreite je Seite)
  const p = PLATEAU / 2;
  const lo = a.kind === 'state' ? p : 0;
  const hi = b.kind === 'state' ? 1 - p : 1;
  f = Math.max(0, Math.min(1, (f - lo) / (hi - lo)));
  const w = (1 - Math.cos(Math.PI * f)) / 2;
  return a.energy + (b.energy - a.energy) * w;
}

/** Reaktionskoordinate (0…1) einer Stufe. */
export function stagePosition(stages: readonly EnergyStage[], index: number): number {
  return index / (stages.length - 1);
}

/** Aktivierungsenergie (bezogen auf die Edukte: höchster Übergangszustand − Edukte). */
export function diagramActivationEnergy(stages: readonly EnergyStage[]): number {
  const top = Math.max(...stages.filter((s) => s.kind === 'ts').map((s) => s.energy));
  return top - stages[0]!.energy;
}

/** Reaktionsenthalpie: Produkte − Edukte (negativ = exotherm). */
export function reactionEnthalpy(stages: readonly EnergyStage[]): number {
  return stages[stages.length - 1]!.energy - stages[0]!.energy;
}

export interface EnergyDiagramOptions {
  stages: readonly EnergyStage[];
  /** Zweite Kurve mit Katalysator (gleiche Edukte und Produkte), gestrichelt */
  catalyzed?: readonly EnergyStage[];
  theme: ChemTheme;
  lang: Lang;
  /** Pfeil für E_A (Standard ja) */
  showEa?: boolean;
  /** Pfeil für Δ_rH (Standard ja) */
  showDeltaH?: boolean;
  /** Zahlenwerte mit Einheit an den Pfeilen (z. B. „kJ/mol“); ohne Angabe nur die Formelzeichen */
  unit?: string;
  /** Legende „ohne/mit Katalysator“ (Standard ja, wenn `catalyzed` gesetzt) */
  legend?: boolean;
}

const TEXT = {
  energy: { de: 'Energie', en: 'Energy' },
  coordinate: { de: 'Reaktionskoordinate', en: 'Reaction coordinate' },
  without: { de: 'ohne Katalysator', en: 'without catalyst' },
  with: { de: 'mit Katalysator', en: 'with catalyst' },
  eaCat: { de: 'E_{A,kat}', en: 'E_{A,cat}' },
} satisfies Record<string, Localized>;

type Box = { x: number; y: number; w: number; h: number };

/** Zeichnet das Energiediagramm in das Rechteck. */
export function drawEnergyDiagram(g: CanvasRenderingContext2D, rect: Box, o: EnergyDiagramOptions): void {
  const t = o.theme;
  const L = o.lang;
  const size = Math.max(11, Math.min(14, rect.w / 40));
  const style = (color: string, align: CanvasTextAlign = 'left') => ({ size, family: t.font, color, align, halo: t.bg });
  const fmtValue = (v: number) => (o.unit ? ` = ${formatNumber(v, L, { decimals: 0 })}${NBSP}${o.unit}` : '');
  const dhText = o.unit ? `${formatNumber(reactionEnthalpy(o.stages), L, { decimals: 0, signed: true })}${NBSP}${o.unit}` : '';
  // Rechts Platz für den Δ_rH-Pfeil und seine Beschriftung
  const showDh = o.showDeltaH !== false;
  const dhW = showDh ? Math.max(measureSubText(g, 'Δ_rH', style(t.text)), dhText ? measureSubText(g, dhText, { ...style(t.text), size: size * 0.9 }) : 0) + size * 2.2 : size;
  // Achsen
  const ax = rect.x + size * 1.9;
  const ay = rect.y + rect.h - size * 2.2;
  const top = rect.y + size * 0.8;
  const right = rect.x + rect.w - dhW;
  const all = [...o.stages, ...(o.catalyzed ?? [])].map((s) => s.energy);
  const eMin = Math.min(...all);
  const eMax = Math.max(...all);
  const span = eMax - eMin || 1;
  const legendH = o.catalyzed && o.legend !== false ? size * 3.2 : 0;
  const y0 = ay - size * 2.4;
  const y1 = top + size * 1.6 + legendH;
  const Y = (e: number) => y0 - ((e - eMin) / span) * (y0 - y1);
  const x0 = ax + size * 1.2;
  const x1 = right;
  const X = (s: number) => x0 + s * (x1 - x0);

  g.save();
  g.strokeStyle = t.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(ax, top + 8);
  g.moveTo(ax, ay);
  g.lineTo(rect.x + rect.w - 8, ay);
  g.stroke();
  drawArrowHead(g, ax, top, -Math.PI / 2, 10, t.axis);
  drawArrowHead(g, rect.x + rect.w, ay, 0, 10, t.axis);
  g.save();
  g.translate(ax - size * 0.9, (top + ay) / 2);
  g.rotate(-Math.PI / 2);
  subText(g, TEXT.energy[L], 0, 0, { size, family: t.font, color: t.muted });
  g.restore();
  subText(g, TEXT.coordinate[L], (ax + rect.x + rect.w) / 2, ay + size * 1.2, { size, family: t.font, color: t.muted });

  // Kurven (Punkte merken, damit Beschriftungen ihnen ausweichen)
  const points: { x: number; y: number }[] = [];
  const curve = (stages: readonly EnergyStage[], color: string, dashed: boolean) => {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = 2.6;
    g.lineJoin = 'round';
    if (dashed) g.setLineDash([8, 6]);
    g.beginPath();
    const n = 200;
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      const px = X(s);
      const py = Y(profileEnergy(stages, s));
      points.push({ x: px, y: py });
      if (k === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.stroke();
    g.restore();
  };
  const main = t.series[0]!;
  const cat = t.series[2]!;
  if (o.catalyzed) curve(o.catalyzed, cat, true);
  curve(o.stages, main, false);

  const taken: Box[] = [];
  const lines: Box[] = [];
  // Achsenbeschriftung und Legende freihalten
  taken.push({ x: rect.x, y: rect.y, w: ax - rect.x + 3, h: rect.h });
  if (legendH) taken.push({ x: rect.x + rect.w * 0.45, y: top - size * 0.6, w: rect.w * 0.55, h: legendH });
  type Cand = { x: number; y: number; align: CanvasTextAlign };
  /** Beste Stelle für eine Beschriftung (wenigste Überschneidungen mit Kurven, Pfeilen, anderen Texten). */
  const bestOf = (label: string, candidates: Cand[], st: ReturnType<typeof style>) => {
    const w = measureSubText(g, label, st);
    const h = st.size * 1.2;
    let best = candidates[0]!;
    let bestScore = Infinity;
    for (const c of candidates) {
      const bx = c.align === 'left' ? c.x : c.align === 'right' ? c.x - w : c.x - w / 2;
      const box = { x: bx - 2, y: c.y - h / 2 - 2, w: w + 4, h: h + 4 };
      let score = 0;
      for (const p of points) if (p.x >= box.x && p.x <= box.x + box.w && p.y >= box.y && p.y <= box.y + box.h) score++;
      for (const b of [...taken, ...lines]) if (overlap(box, b)) score += 40;
      if (box.x < rect.x || box.x + box.w > rect.x + rect.w || box.y < rect.y) score += 100;
      if (score < bestScore) {
        bestScore = score;
        best = c;
      }
    }
    return { best, score: bestScore, w, h };
  };
  const place = (label: string, candidates: Cand[], st: ReturnType<typeof style>) => {
    const { best, w, h } = bestOf(label, candidates, st);
    const bx = best.align === 'left' ? best.x : best.align === 'right' ? best.x - w : best.x - w / 2;
    taken.push({ x: bx, y: best.y - h / 2, w, h });
    subText(g, label, best.x, best.y, { ...st, align: best.align });
  };

  const guide = (xa: number, xb: number, y: number) => {
    g.save();
    g.strokeStyle = t.muted;
    g.lineWidth = 1;
    g.setLineDash([3, 4]);
    g.beginPath();
    g.moveTo(xa, y);
    g.lineTo(xb, y);
    g.stroke();
    g.restore();
  };
  const vArrow = (x: number, ya: number, yb: number, color: string) => {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = 1.8;
    const dir = Math.sign(yb - ya) || 1;
    g.beginPath();
    g.moveTo(x, ya);
    g.lineTo(x, yb - dir * 7);
    g.stroke();
    drawArrowHead(g, x, yb, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 10, color);
    g.restore();
    lines.push({ x: x - 3, y: Math.min(ya, yb), w: 6, h: Math.abs(yb - ya) });
  };

  const yStart = Y(o.stages[0]!.energy);
  const showEa = o.showEa !== false;
  const tsIndex = highestTs(o.stages);
  const xs = X(stagePosition(o.stages, tsIndex));
  const yTop = Y(o.stages[tsIndex]!.energy);
  const ci = o.catalyzed ? highestTs(o.catalyzed) : 0;
  const yc = o.catalyzed ? Y(o.catalyzed[ci]!.energy) : 0;
  if (showEa) {
    guide(X(0), xs + 6, yStart);
    vArrow(xs, yStart, yTop + 2, t.text);
  }
  const xEnd = X(1);
  const xh = xEnd + size * 1.4;
  const yEnd = Y(o.stages[o.stages.length - 1]!.energy);
  if (showDh) {
    guide(X(0.6), xh + 6, yStart);
    guide(xEnd, xh + 6, yEnd);
    if (Math.abs(yEnd - yStart) > 12) vArrow(xh, yStart, yEnd, t.text);
  }

  // Beschriftung der Stufen: Übergangszustände über, Zustände unter oder über der Kurve
  o.stages.forEach((s, i) => {
    if (!s.label) return;
    const px = X(stagePosition(o.stages, i));
    const py = Y(s.energy);
    const above = { x: px, y: py - size * 0.95, align: 'center' as const };
    const below = { x: px, y: py + size * 1.05, align: 'center' as const };
    place(s.label[L], s.kind === 'ts' ? [above] : [below, above], style(t.text, 'center'));
  });
  // zuerst neben dem Pfeil; läuft dort eine Kurve durch, über der Spitze oder unter dem Fuß
  const sideCandidates = (x: number, ya: number, yb: number) => {
    const out = Math.sign(yb - ya) || -1;
    return [
      ...[0.5, 0.35, 0.65, 0.2, 0.8].flatMap((f) => [
        { x: x + 6, y: ya + (yb - ya) * f, align: 'left' as const },
        { x: x - 6, y: ya + (yb - ya) * f, align: 'right' as const },
      ]),
      ...[yb + out * size * 1.1, ya - out * size * 1.1].flatMap((y) => [
        { x, y, align: 'center' as const },
        { x: x + size * 0.6, y, align: 'right' as const },
        { x: x + size * 1.3, y, align: 'right' as const },
        { x: x - size * 0.6, y, align: 'left' as const },
      ]),
    ];
  };
  if (showEa) {
    place(`E_A${fmtValue(diagramActivationEnergy(o.stages))}`, sideCandidates(xs, yStart, yTop), style(t.text));
    if (o.catalyzed) {
      // Pfeil links oder rechts neben dem Maximum, je nachdem, wo die Beschriftung besser Platz hat
      const label = `${TEXT.eaCat[L]}${fmtValue(diagramActivationEnergy(o.catalyzed))}`;
      const xm = X(stagePosition(o.catalyzed, ci));
      const options = [xm - size * 1.8, xm + size * 1.8].map((xc) => ({ xc, ...bestOf(label, sideCandidates(xc, yStart, yc), style(cat)) }));
      const pick = options[0]!.score <= options[1]!.score ? options[0]! : options[1]!;
      vArrow(pick.xc, yStart, yc + 2, cat);
      place(label, sideCandidates(pick.xc, yStart, yc), style(cat));
    }
  }
  if (showDh) {
    const mid = (yStart + yEnd) / 2;
    subText(g, 'Δ_rH', xh + 6, mid - (dhText ? size * 0.65 : 0), style(t.text));
    if (dhText) subText(g, dhText, xh + 6, mid + size * 0.65, { ...style(t.text), size: size * 0.9 });
  }
  if (o.catalyzed && o.legend !== false) {
    const lx = rect.x + rect.w - size * 0.5;
    let ly = top + size * 0.2;
    for (const [label, color, dashed] of [[TEXT.without[L], main, false], [TEXT.with[L], cat, true]] as const) {
      g.save();
      g.strokeStyle = color;
      g.lineWidth = 2.6;
      if (dashed) g.setLineDash([6, 4]);
      const w = measureSubText(g, label, style(t.text));
      g.beginPath();
      g.moveTo(lx - w - 34, ly);
      g.lineTo(lx - w - 8, ly);
      g.stroke();
      g.restore();
      subText(g, label, lx, ly, { size, family: t.font, color: t.text, align: 'right' });
      ly += size * 1.5;
    }
  }
  g.restore();
}

function overlap(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

function highestTs(stages: readonly EnergyStage[]): number {
  let best = 1;
  stages.forEach((s, i) => {
    if (s.kind === 'ts' && s.energy > stages[best]!.energy) best = i;
  });
  return best;
}
