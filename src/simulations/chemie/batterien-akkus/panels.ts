/**
 * Seitenfelder: Reaktionskarte (Elektrodenreaktionen mit Rollen und
 * Oxidationszahlen, Bauteil-Info), Entladediagramm U(Q) mit gemerkten
 * Kurven und Ladediagramm (Spannung und Strom über der Zeit).
 */
import { subText } from '../../../sim-core';
import type { ChargeStep } from '../../../sim-core/chem';
import { battery, electrodeRole, ionMoveNote, OX_CHANGES, oxText, partText, reactions, SHORT_NAME, type BatteryId, type ChargeState, type Direction, type DischargeRun, type PartId } from './model';
import { cardFill, drawChart, linesCard, roleColors, type Box, type CardLine, type Lang, type Series, type Theme } from './util';

export interface ReactionCardOptions {
  id: BatteryId;
  dir: Direction;
  lang: Lang;
  hideRoles: boolean;
  ox: boolean;
  part: PartId | null;
  /** Nur die beiden Elektrodenreaktionen (wenig Platz). */
  compact?: boolean;
  /** Aufgabenmodus: Gleichungen und Erklärungen verdecken. */
  hideEq?: boolean;
}

/** Elektrodenreaktionen der Zelle in der gewählten Richtung. */
export function drawReactionCard(g: CanvasRenderingContext2D, t: Theme, r: Box, o: ReactionCardOptions): void {
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const b = battery(o.id);
  const rx = reactions(o.id, o.dir);
  const lines: CardLine[] = [];
  if (o.part) {
    const p = partText(o.id, o.part);
    lines.push({ label: p.name[o.lang], text: p.text[o.lang], bold: true, color: rc.electron });
  }
  for (const pole of ['minus', 'plus'] as const) {
    const role = electrodeRole(pole, o.dir);
    const poleName = pole === 'minus' ? (de ? 'Minuspol' : 'Negative pole') : de ? 'Pluspol' : 'Positive pole';
    const roleName = role.role === 'anode' ? (de ? 'Anode, Oxidation' : 'anode, oxidation') : de ? 'Kathode, Reduktion' : 'cathode, reduction';
    const label = o.hideRoles ? `${poleName}: ?` : `${poleName} (${roleName})`;
    lines.push({ label, text: pole === 'minus' ? rx.minus : rx.plus, color: o.hideRoles ? t.text : role.process === 'ox' ? rc.ox : rc.red, bold: true, hidden: o.hideEq });
    if (o.ox) lines.push({ text: `${de ? 'Oxidationszahl' : 'Oxidation number'} ${oxText(OX_CHANGES[o.id][pole], o.dir)}`, color: t.muted, hidden: o.hideRoles });
  }
  if (o.compact) {
    linesCard(g, t, r, `${SHORT_NAME[o.id][o.lang]} · ${de ? 'Laden' : 'charging'}`, lines, rc.red);
    return;
  }
  lines.push({ label: de ? 'Gesamtreaktion' : 'Overall reaction', text: rx.overall, bold: true, hidden: o.hideEq });
  lines.push({ label: de ? 'Im Elektrolyten' : 'In the electrolyte', text: ionMoveNote(o.id, o.dir)[o.lang], color: t.muted, hidden: o.hideEq });
  if (o.hideEq) {
    // Aufgabenmodus: Die Begründung ist Teil der Aufgabe.
  } else if (o.dir === 'charge' && !b.rechargeable) {
    lines.push({
      text: de
        ? 'Primärzelle: Die Rückreaktion läuft nicht sauber ab (Zink scheidet sich als Bäumchen ab, Gas entsteht) – nicht laden!'
        : 'Primary cell: the reverse reaction does not run cleanly (zinc grows as dendrites, gas forms) – do not charge!',
      color: rc.warn,
      bold: true,
    });
  } else if (o.dir === 'charge') {
    lines.push({
      text: de
        ? 'Beim Laden erzwingt das Ladegerät die Rückreaktion (Elektrolyse). Die Pole bleiben, Anode und Kathode tauschen.'
        : 'When charging, the charger forces the reverse reaction (electrolysis). The poles stay, anode and cathode swap.',
      color: t.muted,
    });
  }
  const title = `${SHORT_NAME[o.id][o.lang]} · ${o.dir === 'discharge' ? (de ? 'Entladen' : 'discharging') : de ? 'Laden' : 'charging'}`;
  linesCard(g, t, r, title, lines, o.dir === 'discharge' ? rc.ox : rc.red);
}

/** Gemerkte Entladekurve. */
export interface KeptCurve {
  label: string;
  points: [number, number][];
}

export interface DischargeChartOptions {
  id: BatteryId;
  run: DischargeRun;
  kept: KeptCurve[];
  /** Ruhespannung zeigen (vertieft). */
  showRest: boolean;
  current: number;
  lang: Lang;
  fmt: (v: number, d: number) => string;
  hideEnd: boolean;
  /** Erwarteter Verlauf als blasse Vorschau (nur am Anfang, nicht bei Aufgaben). */
  preview?: [number, number][];
}

/** Entladekurve U(Q) mit Entladeschluss, Ruhespannung und gemerkten Kurven. */
export function drawDischargeChart(g: CanvasRenderingContext2D, t: Theme, r: Box, o: DischargeChartOptions): void {
  const de = o.lang === 'de';
  const b = battery(o.id);
  const xMax = Math.max(b.capacity * 1.08, ...o.kept.map((k) => k.points[k.points.length - 1]?.[0] ?? 0), o.run.q * 1.05);
  const top = (b.ocv[b.ocv.length - 1]?.[1] ?? b.nominal) * 1.06;
  const yMin = Math.max(0, b.cutoff - (top - b.cutoff) * 0.25);
  const ahUnit = b.capacity < 10;
  const series: Series[] = [];
  o.kept.forEach((k, i) => series.push({ label: k.label, color: t.series[(i + 2) % t.series.length]!, points: k.points, dash: [5, 3], width: 2 }));
  if (o.showRest) {
    // Ruhespannung über der entnommenen Ladung (bei kleinem Strom)
    const pts: [number, number][] = [];
    for (let i = 0; i <= 40; i++) {
      const soc = 1 - i / 40;
      let u = b.ocv[0]![1];
      for (let k = 1; k < b.ocv.length; k++) {
        const [s0, u0] = b.ocv[k - 1]!;
        const [s1, u1] = b.ocv[k]!;
        if (soc <= s1) {
          u = u0 + ((u1 - u0) * (soc - s0)) / (s1 - s0 || 1);
          break;
        }
      }
      pts.push([(1 - soc) * b.capacity, u]);
    }
    series.push({ label: de ? 'Ruhespannung' : 'open-circuit voltage', color: t.muted, points: pts, dash: [2, 3], width: 1.6 });
  }
  series.push({
    label: de ? `Klemmenspannung bei ${o.fmt(o.current, o.current < 1 ? 2 : 1)} A` : `terminal voltage at ${o.fmt(o.current, o.current < 1 ? 2 : 1)} A`,
    color: t.series[0]!,
    points: o.run.points,
  });
  const last = o.run.points[o.run.points.length - 1];
  drawChart(g, t, r, {
    title: de ? 'Entladekurve' : 'Discharge curve',
    xLabel: ahUnit ? (de ? 'entnommene Ladung Q in Ah' : 'charge drawn Q in Ah') : de ? 'Q in Ah' : 'Q in Ah',
    yLabel: 'U in V',
    xMax,
    yMin,
    yMax: top,
    series,
    fmtX: (v) => o.fmt(v, xMax < 3 ? 1 : 0),
    fmtY: (v) => o.fmt(v, top - yMin < 1 ? 2 : 1),
    hLines: [{ y: b.cutoff, label: de ? 'Entladeschluss' : 'cut-off', color: t.series[1]! }],
    preview: o.preview ? { points: o.preview, color: t.series[0]!, label: de ? 'Vorschau' : 'preview' } : undefined,
    head: last ? { x: last[0], y: last[1], color: t.series[0]! } : undefined,
  });
  if (o.run.done && !o.hideEnd) {
    const msg = de ? `„leer“ bei U = ${o.fmt(b.cutoff, 2)} V – die Spannung ist nicht null!` : `“empty” at U = ${o.fmt(b.cutoff, 2)} V – the voltage is not zero!`;
    subText(g, msg, r.x + r.w - 16, r.y + r.h * 0.32, { size: 12, family: t.font, weight: 700, color: t.series[1]!, align: 'right', halo: cardFill(t), haloWidth: 4 });
  }
}

export interface ChargeChartOptions {
  id: BatteryId;
  curve: readonly ChargeStep[];
  state: ChargeState;
  /** Zeitachse bis (h). */
  tMax: number;
  lang: Lang;
  fmt: (v: number, d: number) => string;
  current: number;
}

/** Ladekurve: Spannung und Strom über der Zeit (zwei Diagramme). */
export function drawChargeChart(g: CanvasRenderingContext2D, t: Theme, r: Box, o: ChargeChartOptions): void {
  const de = o.lang === 'de';
  const b = battery(o.id);
  const upto = o.curve.filter((s) => s.t <= o.state.t);
  const uPts: [number, number][] = upto.map((s) => [s.t, s.u]);
  const iPts: [number, number][] = upto.map((s) => [s.t, s.current]);
  if (o.state.t > (o.curve[o.curve.length - 1]?.t ?? 0)) {
    // nach dem Ende: Gasen oder Abschalten
    const end = o.curve[o.curve.length - 1];
    if (end) {
      uPts.push([end.t, end.u], [end.t + 1e-6, o.state.u], [o.state.t, o.state.u]);
      iPts.push([end.t, end.current], [end.t + 1e-6, o.state.current], [o.state.t, o.state.current]);
    }
  } else {
    uPts.push([o.state.t, o.state.u]);
    iPts.push([o.state.t, o.state.current]);
  }
  const gap = 8;
  const h1 = (r.h - gap) * 0.55;
  const uMax = Math.max(b.chargeMax ?? b.nominal, o.state.u) * 1.06;
  const uMin = Math.max(0, (b.ocv[0]?.[1] ?? b.cutoff) - 0.15 * uMax);
  drawChart(
    g,
    t,
    { x: r.x, y: r.y, w: r.w, h: h1 },
    {
      title: de ? 'Spannung beim Laden' : 'Voltage while charging',
      xLabel: 't in h',
      yLabel: 'U in V',
      xMax: o.tMax,
      yMin: uMin,
      yMax: uMax,
      series: [{ label: 'U', color: t.series[0]!, points: uPts }],
      fmtX: (v) => o.fmt(v, o.tMax < 3 ? 1 : 0),
      fmtY: (v) => o.fmt(v, 1),
      hLines: b.chargeMax ? [{ y: b.chargeMax, label: de ? 'Ladeschluss' : 'end-of-charge', color: t.series[1]! }] : [],
      head: { x: o.state.t, y: o.state.u, color: t.series[0]! },
    },
  );
  drawChart(
    g,
    t,
    { x: r.x, y: r.y + h1 + gap, w: r.w, h: r.h - h1 - gap },
    {
      title: de ? 'Ladestrom' : 'Charging current',
      xLabel: 't in h',
      yLabel: 'I in A',
      xMax: o.tMax,
      yMin: 0,
      yMax: o.current * 1.25,
      series: [{ label: 'I', color: t.series[4]!, points: iPts }],
      fmtX: (v) => o.fmt(v, o.tMax < 3 ? 1 : 0),
      fmtY: (v) => o.fmt(v, o.current < 2 ? 1 : 0),
      head: { x: o.state.t, y: o.state.current, color: t.series[4]! },
    },
  );
  // Phasen beschriften
  const phase =
    o.state.phase === 'cc'
      ? de
        ? 'Phase 1: konstanter Strom (CC)'
        : 'phase 1: constant current (CC)'
      : o.state.phase === 'cv'
        ? de
          ? 'Phase 2: konstante Spannung (CV), Strom sinkt'
          : 'phase 2: constant voltage (CV), current falls'
        : o.state.phase === 'gas'
          ? de
            ? 'Überladen: Wasser wird zersetzt (Gasen)'
            : 'overcharging: water is split (gassing)'
          : de
            ? 'voll – Ladegerät schaltet ab'
            : 'full – charger switches off';
  // Passt der Text nicht neben den Diagrammtitel (Handy), steht er unten links neben der Zeitachse
  g.save();
  g.font = `700 11.5px ${t.font}`;
  const beside = g.measureText(phase).width < r.w - 150;
  g.restore();
  subText(g, phase, beside ? r.x + r.w - 16 : r.x + 14, beside ? r.y + h1 + gap + 16 : r.y + r.h - 9, {
    size: 11.5,
    family: t.font,
    weight: 700,
    color: o.state.phase === 'gas' ? t.series[1]! : t.text,
    align: beside ? 'right' : 'left',
    halo: cardFill(t),
    haloWidth: 3,
  });
}
