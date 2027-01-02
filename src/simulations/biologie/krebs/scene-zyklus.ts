/** Ansicht „Kontrollpunkte“: Ring des Zellzyklus, Zelle in der Mitte, p53 bei DNA-Schäden. */
import { mixColor, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, chip, fit, frame, label, loc, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { blob, odd, zigzag } from './draw';
import { CHECK_AT, cycleState, CYCLE, HOLD, PHASES, T_MAX, type CycleState } from './model';
import { PHASE } from './names';

export interface ZyklusState {
  t: number;
  damage: boolean;
  p53: boolean;
  severe: boolean;
}

const angle = (h: number): number => -Math.PI / 2 + (h / CYCLE) * Math.PI * 2;

function centre(v: PanelView, cx: number, cy: number, rad: number, st: CycleState, s: ZyklusState): void {
  const g = v.g;
  if (st.status === 'tod') {
    // Zelltod: Die Zelle schrumpft und zerfällt in kleine Päckchen
    const parts: [number, number, number][] = [
      [-0.05, 0, 0.5],
      [0.55, -0.35, 0.22],
      [-0.6, 0.35, 0.2],
      [0.45, 0.48, 0.17],
      [-0.45, -0.5, 0.15],
    ];
    for (const [dx, dy, k] of parts) blob(v, cx + dx * rad, cy + dy * rad, rad * k, rad * k * 0.92, mixColor(odd(v), v.th.dark ? '#4a5262' : '#b8bfcc', 0.55), true, 0.18, Math.round(k * 100));
    return;
  }
  const mutated = st.damaged;
  const splitting = st.status === 'lauf' && st.phase === 'm';
  const two = st.status === 'geteilt';
  const color = mixColor(bioColors(v.th).cytoplasm, mutated && two ? odd(v) : v.th.series[0]!, mutated && two ? 0.65 : 0.34);
  const spots = two ? [-0.5, 0.5] : [0];
  for (const k of spots) {
    const x = cx + k * rad;
    const rx = two ? rad * 0.48 : splitting ? rad * 0.98 : rad * 0.82;
    const ry = two ? rad * 0.55 : splitting ? rad * 0.7 : rad * 0.82;
    blob(v, x, cy, rx, ry, color);
    if (splitting) {
      // Einschnürung und zwei Chromosomensätze
      for (const side of [-1, 1]) blob(v, x + side * rx * 0.45, cy, rx * 0.24, ry * 0.45, bioColors(v.th).nucleus, false, 0.18, 4 + side);
      g.beginPath();
      g.moveTo(x, cy - ry);
      g.lineTo(x, cy + ry);
      g.strokeStyle = withAlpha(v.th.text, 0.35);
      g.setLineDash([4, 4]);
      g.stroke();
      g.setLineDash([]);
    } else {
      const grown = st.phase === 'g2' ? 1.15 : st.phase === 's' ? 1.06 : 1;
      blob(v, x, cy + ry * 0.08, rx * 0.5 * grown, ry * 0.46 * grown, bioColors(v.th).nucleus, false);
      if (st.damaged) zigzag(v, x - rx * 0.08, cy + ry * 0.08, Math.min(rx, ry) * 0.28, v.th.series[1]!);
    }
  }
  if (st.status === 'halt') {
    // p53 an der DNA
    const x = cx + rad * 0.3;
    const y = cy - rad * 0.2;
    blob(v, x, y, rad * 0.23, rad * 0.2, v.th.series[2]!, true, 0.12, 9);
    label(v, 'p53', x, y + 0.5, { size: Math.max(11, rad * 0.17), weight: 750, align: 'center', color: '#ffffff' });
  }
}

/** Sperre an einem Kontrollpunkt */
function barrier(v: PanelView, cx: number, cy: number, r0: number, r1: number, h: number, closed: boolean, broken: boolean): void {
  const g = v.g;
  const a = angle(h);
  g.save();
  g.lineCap = 'round';
  g.strokeStyle = v.th.dark ? '#10161f' : '#ffffff';
  g.lineWidth = 9;
  const col = broken ? withAlpha(v.th.text, 0.45) : closed ? v.th.series[1]! : v.th.text;
  for (let pass = 0; pass < 2; pass++) {
    g.beginPath();
    if (broken) {
      // durchbrochene Sperre: zwei Stummel
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a) * (r0 + (r1 - r0) * 0.2), cy + Math.sin(a) * (r0 + (r1 - r0) * 0.2));
      g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      g.lineTo(cx + Math.cos(a) * (r1 - (r1 - r0) * 0.2), cy + Math.sin(a) * (r1 - (r1 - r0) * 0.2));
    } else {
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    }
    if (pass) {
      g.strokeStyle = col;
      g.lineWidth = closed ? 6 : 4;
    }
    g.stroke();
  }
  g.restore();
}

function ring(v: PanelView, r: Rect, s: ZyklusState, st: CycleState, move: (t: number) => void): void {
  card(v, r, v.th.series[4]!);
  const top = cardTitle(v, r, T(v, 'Zellzyklus (Modell)', 'Cell cycle (model)'), v.th.series[4]!);
  const g = v.g;
  const bottom = r.y + r.h - 26;
  const cx = r.x + r.w / 2;
  const cy = (top + bottom) / 2 + 2;
  const R = Math.max(60, Math.min(r.w / 2 - 20, (bottom - top) / 2 - 22));
  const th = Math.max(18, R * 0.19);
  const colors = [v.th.series[0]!, v.th.series[2]!, v.th.series[3]!, v.th.series[4]!];
  let from = 0;
  PHASES.forEach((p, i) => {
    const active = !v.hide && st.status !== 'tod' && st.phase === p.id;
    g.beginPath();
    g.arc(cx, cy, R, angle(from), angle(from + p.h));
    g.arc(cx, cy, R - th, angle(from + p.h), angle(from), true);
    g.closePath();
    g.fillStyle = mixColor(colors[i]!, v.th.dark ? '#141c28' : '#ffffff', active ? 0.18 : 0.62);
    g.fill();
    g.strokeStyle = v.th.dark ? '#141c28' : '#ffffff';
    g.lineWidth = 2;
    g.stroke();
    const name = p.id === 'g1' ? 'G1' : p.id === 's' ? 'S' : p.id === 'g2' ? 'G2' : 'M';
    const mid = angle(from + p.h / 2);
    if (p.h >= 4) label(v, name, cx + Math.cos(mid) * (R - th / 2), cy + Math.sin(mid) * (R - th / 2), { size: 13, weight: 750, align: 'center', color: v.th.text });
    else label(v, name, cx + Math.cos(mid) * (R + 16), cy + Math.sin(mid) * (R + 16), { size: 13, weight: 750, align: 'center' });
    from += p.h;
  });
  // Kontrollpunkte: Ende G1, Ende G2, in der Mitose
  barrier(v, cx, cy, R - th - 5, R + 6, CHECK_AT, !v.hide && (st.status === 'halt' || st.status === 'tod'), !s.p53);
  barrier(v, cx, cy, R - th - 5, R + 6, 23, false, false);
  barrier(v, cx, cy, R - th - 5, R + 6, 23.55, false, false);
  // Marke der Zelle
  if (!v.hide) {
    const a = angle(st.pos);
    blob(v, cx + Math.cos(a) * (R - th / 2), cy + Math.sin(a) * (R - th / 2), th * 0.34, th * 0.34, st.status === 'tod' ? v.th.series[1]! : odd(v));
    centre(v, cx, cy, Math.min(R - th - 14, R * 0.62), st, s);
  } else label(v, '?', cx, cy, { size: 46, weight: 750, align: 'center', color: v.th.series[4] });
  const hours = `${T(v, 'Zeit', 'Time')}: ${v.fmt.num(s.t, 0)} h`;
  label(v, hours, r.x + r.w / 2, r.y + r.h - 13, { size: 12.5, align: 'center', color: v.th.muted });
  v.grab('ring', { x: cx - R - 14, y: cy - R - 14, w: 2 * R + 28, h: 2 * R + 28 }, (x, y) => {
    let a = Math.atan2(y - cy, x - cx) + Math.PI / 2;
    if (a < 0) a += Math.PI * 2;
    move(Math.min(T_MAX, Math.round((a / (Math.PI * 2)) * CYCLE)));
  });
}

function story(v: PanelView, s: ZyklusState, st: CycleState): [string, string] {
  if (v.hide) return [T(v, 'Was geschieht?', 'What happens?'), T(v, 'Überlege: Läuft die Zelle weiter, hält sie an, oder stirbt sie ab?', 'Think: does the cell go on, stop, or die?')];
  const de = v.lang === 'de';
  if (st.status === 'halt')
    return de
      ? ['Angehalten am Kontrollpunkt', 'p53 sammelt sich an. Über das Eiweiß p21 stoppt es den Übergang von G1 in die S-Phase. Jetzt bleibt Zeit für die Reparatur.']
      : ['Stopped at the checkpoint', 'p53 builds up. Through the protein p21 it stops the step from G1 into S phase. There is now time for repair.'];
  if (st.status === 'tod')
    return de
      ? ['Programmierter Zelltod', 'Der Schaden lässt sich nicht reparieren. Die Zelle baut sich geordnet ab (Apoptose). So wird der Fehler nicht weitergegeben.']
      : ['Programmed cell death', 'The damage cannot be repaired. The cell takes itself apart in an orderly way (apoptosis). So the error is not passed on.'];
  if (st.status === 'geteilt')
    return st.damaged
      ? de
        ? ['Fehler weitergegeben', 'Ohne p53 hat dieser Kontrollpunkt nicht angehalten. Im Modell tragen beide Tochterzellen die Veränderung. Das ist eine Mutation, noch kein Krebs.']
        : ['Error passed on', 'Without p53 this checkpoint did not stop the cell. In the model both daughter cells carry the change. That is a mutation, not yet cancer.']
      : de
        ? ['Zwei Tochterzellen', s.damage ? 'Der Schaden wurde repariert. Danach lief der Zyklus weiter, nur später.' : 'Alle Prüfungen waren in Ordnung. Aus einer Zelle sind zwei geworden.']
        : ['Two daughter cells', s.damage ? 'The damage was repaired. Then the cycle went on, just later.' : 'All checks passed. One cell has become two.'];
  if (st.damaged)
    return de
      ? ['DNA-Schaden', s.p53 ? 'Die DNA ist beschädigt. Am Ende von G1 wird geprüft.' : 'Die DNA ist beschädigt, aber p53 ist ausgefallen. Die Zelle läuft weiter.']
      : ['DNA damage', s.p53 ? 'The DNA is damaged. It is checked at the end of G1.' : 'The DNA is damaged, but p53 has failed. The cell carries on.'];
  if (s.damage && s.t >= CHECK_AT + HOLD) return de ? ['Repariert', `${loc(v, PHASE[st.phase])}. Der Zyklus läuft weiter.`] : ['Repaired', `${loc(v, PHASE[st.phase])}. The cycle goes on.`];
  return [loc(v, PHASE[st.phase]), de ? 'Bevor es weitergeht, wird an Kontrollpunkten geprüft.' : 'Before it goes on, checkpoints test the cell.'];
}

export function drawZyklus(v: PanelView, r: Rect, s: ZyklusState, move: (t: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.56);
  const st = cycleState(s.t, s.damage, s.p53, s.severe);
  ring(v, a, s, st, move);

  const accent = !v.hide && (st.damaged || st.status === 'tod') ? v.th.series[1]! : v.th.series[2]!;
  card(v, b, accent);
  const [title, text] = story(v, s, st);
  const x = b.x + 14;
  const w = b.w - 28;
  let y = b.y + 12;
  const opts: { id: string; name: string; on: boolean; color: string }[] = [
    { id: 'schaden', name: T(v, 'DNA-Schaden', 'DNA damage'), on: s.damage, color: v.th.series[1]! },
    { id: 'p53', name: s.p53 ? T(v, 'p53 intakt', 'p53 intact') : T(v, 'p53 ausgefallen', 'p53 failed'), on: s.p53, color: v.th.series[2]! },
  ];
  const bw = (w - 8) / 2;
  opts.forEach((o, i) => {
    const q = { x: x + i * (bw + 8), y, w: bw, h: 34 };
    chip(v, q, o.name, o.on, o.color, 14);
    v.hit(o.id, q, o.name);
  });
  y += 42;
  if (s.damage) {
    const q = { x, y, w, h: 30 };
    const name = s.severe ? T(v, 'Schaden: nicht reparierbar', 'Damage: cannot be repaired') : T(v, 'Schaden: reparierbar', 'Damage: repairable');
    chip(v, q, name, s.severe, v.th.series[3]!, 13);
    v.hit('severe', q, name);
    y += 40;
  }
  label(v, title, x, y + 9, { size: fit(v, title, 15.5, w, 700), weight: 700 });
  y += 26;
  const bottom = b.y + b.h - 10;
  const used = paragraph(v, text, x, y, w, { size: 14, maxH: bottom - y });
  y += used + 12;
  const note = T(v, 'Die Stunden sind Modellwerte für Zellen in Kultur.', 'The hours are model values for cells in culture.');
  const noteH = paragraph(v, note, x, 0, w, { size: 12, draw: false });
  // Übersicht der drei Prüfungen, wenn Platz ist
  const checks = [
    [T(v, 'Ende G1', 'end of G1'), T(v, 'DNA unbeschädigt?', 'DNA undamaged?')],
    [T(v, 'Ende G2', 'end of G2'), T(v, 'DNA vollständig kopiert?', 'DNA fully copied?')],
    [T(v, 'Mitose', 'mitosis'), T(v, 'alle Chromosomen an der Spindel?', 'all chromosomes on the spindle?')],
  ] as const;
  const head = T(v, 'Drei Kontrollpunkte (Striche im Ring)', 'Three checkpoints (bars on the ring)');
  if (bottom - y >= 20 + 3 * 22 + noteH) {
    label(v, head, x, y + 8, { size: fit(v, head, 13, w, 700), weight: 700, color: v.th.series[4] });
    y += 24;
    for (const [where, what] of checks) {
      const text = `${where}: ${what}`;
      const h = paragraph(v, text, x, y, w, { size: 13 });
      y += h + 5;
    }
    y += 4;
  }
  if (bottom - y >= noteH) paragraph(v, note, x, y, w, { size: 12, color: v.th.muted, maxH: bottom - y });
}
