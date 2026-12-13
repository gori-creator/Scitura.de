/**
 * Energieprofil mit Markierung: Kurve aus den Kern-Stufen (`profileEnergy`),
 * Beschriftung der Zustände, Δ_rH-Pfeil, optional ein zweiter Weg zum
 * Vergleich (Markownikow) und eine hervorgehobene Stufe (aktueller Schritt im
 * Mechanismus). Tippflächen auf Maxima und Minima.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { profileEnergy, stagePosition, type EnergyStage } from '../../../sim-core/chem';
import { label, loc, type View } from './common';

export interface ProfileOptions {
  stages: readonly EnergyStage[];
  /** zweiter Weg (gestrichelt), gleiche Zahl an Stufen */
  second?: readonly EnergyStage[];
  color?: string;
  secondColor?: string;
  /** hervorgehobene Stufe (Index) */
  highlight?: number;
  /** Lage der Markierung als gebrochene Stufennummer (wandert entlang der Kurve) */
  marker?: number;
  /** Δ_rH mit Zahl (kJ/mol) anzeigen */
  dH?: number | null;
  /** Beschriftung der Zustände */
  labels?: boolean;
  /** Tippflächen mit Präfix (z. B. „pf“ → „pf-ts-1“, „pf-st-2“) */
  hitPrefix?: string;
  /** zusätzliche Erklärung zu einer angetippten Stufe */
  selected?: number | null;
  /** schmale Schrift */
  small?: boolean;
}

/** Zeichnet das Profil; gibt die Funktion zurück, die eine Stufe auf Bildschirmkoordinaten abbildet. */
export function drawProfile(v: View, r: Rect, o: ProfileOptions): (i: number, second?: boolean) => { x: number; y: number } {
  const g = v.g;
  const size = o.small ? 11 : 12;
  const all = [...o.stages, ...(o.second ?? [])].map((s) => s.energy);
  const eMin = Math.min(...all);
  const eMax = Math.max(...all);
  const span = eMax - eMin || 1;
  const ax = r.x + 22;
  const ay = r.y + r.h - 20;
  const top = r.y + 10;
  const right = r.x + r.w - (o.dH !== undefined && o.dH !== null ? 70 : 14);
  const y0 = ay - 22;
  const y1 = top + 22;
  const Y = (e: number) => y0 - ((e - eMin) / span) * (y0 - y1);
  const x0 = ax + 14;
  const x1 = right;
  const X = (s: number) => x0 + s * (x1 - x0);
  const color = o.color ?? v.th.series[0]!;
  const secondColor = o.secondColor ?? v.th.series[1]!;

  // Achsen
  g.save();
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(ax, top);
  g.lineTo(ax, ay);
  g.lineTo(r.x + r.w - 6, ay);
  g.stroke();
  g.fillStyle = v.th.axis;
  g.beginPath();
  g.moveTo(ax, top - 6);
  g.lineTo(ax - 4, top + 2);
  g.lineTo(ax + 4, top + 2);
  g.fill();
  g.beginPath();
  g.moveTo(r.x + r.w, ay);
  g.lineTo(r.x + r.w - 8, ay - 4);
  g.lineTo(r.x + r.w - 8, ay + 4);
  g.fill();
  g.restore();
  g.save();
  g.translate(ax - 10, (top + ay) / 2);
  g.rotate(-Math.PI / 2);
  label(v, v.tr('energy'), 0, 0, { size: 11, align: 'center', color: v.th.muted });
  g.restore();
  label(v, v.tr('coordinate'), r.x + r.w - 6, ay + 11, { size: 11, align: 'right', color: v.th.muted });

  const curve = (stages: readonly EnergyStage[], c: string, dash: number[]) => {
    g.save();
    g.strokeStyle = c;
    g.lineWidth = 2.6;
    g.setLineDash(dash);
    g.lineJoin = 'round';
    g.beginPath();
    const n = 120;
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      const px = X(s);
      const py = Y(profileEnergy(stages, s));
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.stroke();
    g.restore();
  };
  if (o.second) curve(o.second, secondColor, [6, 5]);
  curve(o.stages, color, []);

  const at = (i: number, second = false) => {
    const st = (second && o.second ? o.second : o.stages)[i]!;
    return { x: X(stagePosition(o.stages, i)), y: Y(st.energy) };
  };

  // Beschriftung und Tippflächen
  o.stages.forEach((st, i) => {
    const p = at(i);
    if (o.labels !== false && st.kind === 'state' && st.label) {
      const last = i === o.stages.length - 1;
      if (i === 0) label(v, loc(v, st.label), p.x - 12, p.y - 12, { size, align: 'left', color: v.th.text, halo: true });
      else if (last) label(v, loc(v, st.label), p.x + 4, p.y + 13, { size, align: 'right', color: v.th.text, halo: true });
      else label(v, loc(v, st.label), p.x, p.y + 13, { size, align: 'center', color: v.th.text, halo: true });
    }
    if (st.kind === 'ts') label(v, '‡', p.x + 9, p.y - 8, { size: 13, align: 'left', color: v.th.muted });
    if (o.hitPrefix) v.hit(`${o.hitPrefix}-${i}`, { x: p.x - 18, y: p.y - 18, w: 36, h: 36 }, st.kind === 'ts' ? v.tr('tsLabel') : st.label ? loc(v, st.label) : v.tr('stateLabel'));
  });
  if (o.second && o.labels !== false) {
    o.second.forEach((st, i) => {
      if (st.kind !== 'state' || !st.label || i === 0 || i === o.second!.length - 1 || st.energy === o.stages[i]?.energy) return;
      const p = at(i, true);
      label(v, loc(v, st.label), p.x, p.y - 13, { size, align: 'center', color: secondColor, halo: true });
    });
  }

  // hervorgehobene Stufe
  if (o.highlight !== undefined || o.marker !== undefined) {
    let p = at(o.highlight ?? 0);
    if (o.marker !== undefined) {
      const i0 = Math.max(0, Math.min(o.stages.length - 1, Math.floor(o.marker)));
      const i1 = Math.min(o.stages.length - 1, i0 + 1);
      const sPos = stagePosition(o.stages, i0) + (stagePosition(o.stages, i1) - stagePosition(o.stages, i0)) * (o.marker - i0);
      p = { x: X(sPos), y: Y(profileEnergy(o.stages, sPos)) };
      // zurückgelegter Weg: leuchtende Spur vom Start bis zur Markierung
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      for (const [lw, a] of [[9, 0.18], [4, 0.9]] as const) {
        g.strokeStyle = withAlpha(v.th.series[3]!, a);
        g.lineWidth = lw;
        g.beginPath();
        const n = 60;
        for (let k = 0; k <= n; k++) {
          const sk = (sPos * k) / n;
          const px = X(sk);
          const py = Y(profileEnergy(o.stages, sk));
          if (k === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.stroke();
      }
      g.restore();
    }
    g.save();
    g.fillStyle = withAlpha(v.th.series[3]!, 0.25);
    g.beginPath();
    g.arc(p.x, p.y, 13, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = v.th.series[3]!;
    g.beginPath();
    g.arc(p.x, p.y, 5.5, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  if (o.selected !== undefined && o.selected !== null && o.stages[o.selected]) {
    const p = at(o.selected);
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.6;
    g.setLineDash([3, 3]);
    g.beginPath();
    g.arc(p.x, p.y, 12, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }

  // Δ_rH-Pfeil rechts
  if (o.dH !== undefined && o.dH !== null) {
    const e0 = o.stages[0]!.energy;
    const e1 = o.stages[o.stages.length - 1]!.energy;
    const xa = right + 18;
    g.save();
    g.strokeStyle = v.th.muted;
    g.setLineDash([3, 3]);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(X(0), Y(e0));
    g.lineTo(xa + 6, Y(e0));
    g.moveTo(X(1), Y(e1));
    g.lineTo(xa + 6, Y(e1));
    g.stroke();
    g.setLineDash([]);
    g.strokeStyle = v.th.series[1]!;
    g.fillStyle = v.th.series[1]!;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(xa, Y(e0));
    g.lineTo(xa, Y(e1));
    g.stroke();
    const dir = e1 < e0 ? 1 : -1;
    g.beginPath();
    g.moveTo(xa, Y(e1));
    g.lineTo(xa - 4, Y(e1) - dir * 8);
    g.lineTo(xa + 4, Y(e1) - dir * 8);
    g.fill();
    g.restore();
    const my = (Y(e0) + Y(e1)) / 2;
    label(v, 'Δ_{r}H', xa + 7, my - 8, { size: 12, weight: 600 });
    label(v, `${v.fmt.signed(o.dH, 0)}`, xa + 7, my + 8, { size: 11.5 });
    label(v, 'kJ/mol', xa + 7, my + 22, { size: 10.5, color: v.th.muted });
  }
  return at;
}

/** Erklärung zu einer Stufe (Übergangszustand oder Zustand). */
export function stageExplanation(v: View, stages: readonly EnergyStage[], i: number): string {
  const st = stages[i];
  if (!st) return '';
  if (st.kind === 'ts') return v.tr('tsExplain');
  if (i === 0) return v.tr('reactantsExplain');
  if (i === stages.length - 1) return v.tr('productExplain');
  return v.tr('intermediateExplain');
}
