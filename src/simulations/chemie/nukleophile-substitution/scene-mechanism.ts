/**
 * Ansicht „Mechanismus“: räumliches Modell von SN2 (Rückseitenangriff,
 * Übergangszustand, Regenschirm) bzw. SN1 (Heterolyse, ebenes Carbokation,
 * Angriff von beiden Seiten, Deprotonierung) mit Elektronenpaar-Pfeilen,
 * Partialladungen, Gleichung mit Bilanz und Energieprofil.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawChargeBadge, drawDelta, drawElectronArrow, drawGlow, drawGrowingArrow, drawStepTimeline, drawTransitionBrackets, mechTiming, span01 } from '../../../sim-core/chem';
import { card, cardTitle, equationText, label, loc, paragraph, pill, type Lang, type View } from './common';
import { ELECTROPHILE, LEAVING_GROUP, mechanismProfile, mechanismSteps, NUCLEOPHILE, PRODUCT_NAME, profileIndexForStep, rateLaw, sideCharge, stepBalanced, SUBSTRATE_NAME, umbrella, type Reaction, type StepKind } from './model';
import { drawProfile, stageExplanation } from './profile';
import { add3, Builder, drawModel, drawPlane, lerp3, norm3, scale3, v3, type Camera, type Model3, type ModelStyle, type Projected } from './space';

export interface MechState {
  reaction: Reaction;
  step: number;
  partial: boolean;
  numbers: boolean;
  simple: boolean;
  /** 0…1 innerhalb des Schritts */
  progress: number;
  /**
   * Schritt wurde abgespielt: Dann zeigt die Ansicht den Ablauf (Pfeile
   * wachsen, Modell bewegt sich) und bleibt am Ende stehen. Sonst (geteilter
   * Link, reduzierte Bewegung) den Anfang des Schritts mit allen Pfeilen.
   */
  played: boolean;
  selected: number | null;
  /** Drehung des Modells in Grad */
  yaw: number;
  /** laufende Zeit in s (Pulsieren) */
  time?: number;
  /** Darstellung des Modells */
  style?: ModelStyle;
}

const STEP_SHORT: Record<StepKind, { de: string; en: string }> = {
  approach: { de: 'Angriff', en: 'attack' },
  ts: { de: 'Übergangszustand', en: 'transition state' },
  product: { de: 'Produkt', en: 'product' },
  ionize: { de: 'Heterolyse', en: 'heterolysis' },
  attack: { de: 'Angriff', en: 'attack' },
  deprot: { de: 'H⁺ ab', en: 'H⁺ off' },
  sum: { de: 'Summe', en: 'overall' },
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** Teilstück von `phase` zwischen a und b, auf 0…1 abgebildet. */
const seg = (phase: number, a: number, b: number) => clamp01((phase - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);

/** Pfeil zwischen zwei benannten Stellen (Atom oder Bindungsmitte „a|b“). */
export interface ArrowSpec {
  from: string;
  to: string;
  bend?: number;
}

export interface MechFrame {
  model: Model3;
  arrows: ArrowSpec[];
  /** δ+ und δ− an benannten Atomen */
  deltas: { id: string; sign: 1 | -1 }[];
  /** Übergangszustand: Klammern um alles mit Ladung */
  brackets: string | null;
  /** Ebene des Carbokations zeigen */
  plane: boolean;
  /** halbdurchsichtiger zweiter Angriff (SN1, Seite gegenüber) */
  ghost: boolean;
}

/**
 * Modell zum Zeitpunkt `phase` (0 … 3, durchgehend: Schritt k zeigt k → k+1,
 * die Summe den Endzustand).
 */
export function mechFrame(r: Reaction, phase: number): MechFrame {
  return r === 'sn1' ? sn1Frame(phase) : sn2Frame(r, phase);
}

function sn2Frame(r: Reaction, phase: number): MechFrame {
  const b = new Builder();
  // Schirm: −1/3 (vom Br weg) → 0 (eben, Übergangszustand) → +1/3 (vom OH weg)
  const u = phase < 1 ? -1 / 3 : phase < 2 ? -1 / 3 + ease(seg(phase, 1, 2)) / 3 : ease(seg(phase, 2, 3)) / 3;
  const c = b.atom('C', v3(0, 0, 0), { id: 'C' });
  const groups: ('H' | 'Me')[] = r === 'sn2b' ? ['Me', 'H', 'H'] : ['H', 'H', 'H'];
  [90, 210, 330].forEach((phi, i) => b.group(c, groups[i]!, umbrella(u, phi), { phase: 60 }));
  const brX = phase < 1 ? 1.3 : phase < 2 ? 1.3 + 0.35 * ease(seg(phase, 1, 2)) : 1.65 + 1.9 * ease(seg(phase, 2, 3));
  const oX = phase < 1 ? -3.6 + 1.3 * ease(seg(phase, 0, 1)) : phase < 2 ? -2.3 + 0.7 * ease(seg(phase, 1, 2)) : -1.6 + 0.65 * ease(seg(phase, 2, 3));
  const late = phase >= 2.55;
  const br = b.atom('Br', v3(brX, brX > 2 ? -0.35 * seg(phase, 2.2, 3) : 0, 0), { id: 'Br', charge: late ? -1 : 0 });
  const o = b.atom('O', v3(oX, 0, 0), { id: 'O', charge: late ? 0 : -1 });
  b.atom('H', add3(b.atoms[o]!.p, scale3(norm3(v3(-0.45, 0.85, 0.25)), 0.72)));
  b.bond(o, b.atoms.length - 1);
  const ts = phase >= 1.5 && phase < 2.55;
  if (phase < 1.5) b.bond(c, br);
  else if (ts) {
    b.bond(c, br, 'partial');
    b.bond(c, o, 'partial');
  } else b.bond(c, o);
  const arrows: ArrowSpec[] = phase < 1.5 ? [{ from: 'O', to: 'C', bend: -0.3 }, { from: 'C|Br', to: 'Br', bend: 0.5 }] : [];
  return { model: b.model(), arrows, deltas: phase < 1.5 ? [{ id: 'C', sign: 1 }, { id: 'Br', sign: -1 }] : [], brackets: ts && phase > 1.7 ? '−' : null, plane: false, ghost: false };
}

function sn1Frame(phase: number): MechFrame {
  const b = new Builder();
  // Schirm: −1/3 → 0 (Kation eben) → +1/3 (nach dem Angriff von links)
  const u = phase < 1 ? -1 / 3 + ease(seg(phase, 0, 1)) / 3 : phase < 2 ? ease(seg(phase, 1.3, 2)) / 3 : 1 / 3;
  const ionized = phase >= 0.55;
  const bonded = phase >= 1.6;
  const c = b.atom('C', v3(0, 0, 0), { id: 'C', charge: ionized && !bonded ? 1 : 0 });
  [90, 210, 330].forEach((phi) => b.group(c, 'Me', umbrella(u, phi), { phase: 60 }));
  const brOut = ease(seg(phase, 0, 1));
  const br = b.atom('Br', v3(1.3 + 1.9 * brOut, -0.9 * brOut, 0.5 * brOut), { id: 'Br', charge: ionized ? -1 : 0 });
  if (!ionized) b.bond(c, br);
  // angreifendes Wasser (links)
  const oX = phase < 1 ? -3.4 : phase < 2 ? -3.4 + 2.43 * ease(seg(phase, 1, 1.8)) : -0.97;
  const o1 = b.atom('O', v3(oX, 0, 0), { id: 'O', charge: bonded && phase < 2.55 ? 1 : 0 });
  const ha = b.atom('H', add3(b.atoms[o1]!.p, scale3(norm3(v3(-0.45, 0.8, 0.35)), 0.72)));
  b.bond(o1, ha);
  // das abgegebene H wandert zum zweiten Wasser
  const o2p = v3(-2.1, -0.95, 1.05);
  const hbStart = add3(b.atoms[o1]!.p, scale3(norm3(v3(-0.45, -0.75, -0.4)), 0.72));
  const hbEnd = add3(o2p, scale3(norm3(v3(1.3, 0.85, -0.6)), 0.72));
  const tr = ease(seg(phase, 2, 2.8));
  const hb = b.atom('H', lerp3(hbStart, hbEnd, tr), { id: 'Hb' });
  if (phase < 2.4) b.bond(o1, hb);
  if (bonded) b.bond(c, o1);
  const showW2 = phase >= 1.8;
  const w2a = showW2 ? clamp01((phase - 1.8) / 0.3) : 0;
  const o2 = b.atom('O', o2p, { id: 'O2', alpha: w2a, charge: phase >= 2.55 ? 1 : 0 });
  for (const d of [v3(-0.75, -0.2, 0.6), v3(-0.3, -0.7, -0.6)]) {
    const h = b.atom('H', add3(o2p, scale3(norm3(d), 0.72)), { alpha: w2a });
    b.bond(o2, h, 'single', w2a);
  }
  if (phase >= 2.4) b.bond(o2, hb);
  // zweiter möglicher Angriff von rechts (nur Schritt 2)
  const ghost = phase >= 1 && phase < 2;
  let arrows: ArrowSpec[] = [];
  if (phase < 1) arrows = [{ from: 'C|Br', to: 'Br', bend: 0.5 }];
  else if (phase < 2) arrows = [{ from: 'O', to: 'C', bend: -0.35 }];
  else if (phase < 3) arrows = [{ from: 'O2', to: 'Hb', bend: 0.4 }, { from: 'O|Hb', to: 'O', bend: -0.5 }];
  return { model: b.model(), arrows, deltas: phase < 0.55 ? [{ id: 'C', sign: 1 }, { id: 'Br', sign: -1 }] : [], brackets: null, plane: phase >= 0.7 && phase < 1.7, ghost };
}

/** Atome leicht zittern lassen (Wärmebewegung); jedes Atom mit eigener Frequenz. */
function jiggle(f: MechFrame, time: number, amp: number): MechFrame {
  const atoms = f.model.atoms.map((a, i) => ({
    ...a,
    p: {
      x: a.p.x + amp * Math.sin(time * 9.1 + i * 1.7),
      y: a.p.y + amp * Math.sin(time * 7.3 + i * 2.9),
      z: a.p.z + amp * Math.sin(time * 8.2 + i * 0.6),
    },
  }));
  return { ...f, model: { ...f.model, atoms } };
}

/** Bildschirmlage einer benannten Stelle (Atom oder Bindungsmitte „a|b“). */
function spot(byId: Record<string, Projected>, key: string): { x: number; y: number; r: number } | null {
  if (key.includes('|')) {
    const [a, b] = key.split('|');
    const A = byId[a!];
    const B = byId[b!];
    if (!A || !B) return null;
    return { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, r: 2 };
  }
  const p = byId[key];
  return p ? { x: p.x, y: p.y, r: p.r } : null;
}

export function drawMechanism(v: View, r: Rect, s: MechState): void {
  const g = v.g;
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const steps = mechanismSteps(s.reaction);
  const step = steps[Math.max(0, Math.min(steps.length - 1, s.step))]!;
  const pad = 10;

  // Schrittknöpfe
  const chipH = 30;
  const chipGap = 6;
  const chipW = Math.min(180, (r.w - pad * 2 - chipGap * 3) / 4);
  const chipRects: Rect[] = [];
  steps.forEach((st, i) => {
    const text = narrow ? (i === 3 ? 'Σ' : `${i + 1}`) : i === 3 ? loc(v, STEP_SHORT.sum) : `${i + 1} ${loc(v, STEP_SHORT[st.kind])}`;
    const cr = { x: r.x + pad + i * (chipW + chipGap), y: r.y + 6, w: chipW, h: chipH };
    chipRects.push(cr);
    pill(v, `st${i}`, cr, text, { active: i === s.step });
  });
  drawStepTimeline(g, chipRects, s.step, s.played ? s.progress : 1, v.th.series[1]!, withAlpha(v.th.text, 0.1));

  const top = r.y + chipH + 16;
  const sideW = narrow ? r.w : Math.max(260, r.w * 0.33);
  const mainR: Rect = narrow ? { x: r.x, y: top, w: r.w, h: (r.h - (top - r.y)) * 0.62 } : { x: r.x, y: top, w: r.w - sideW - 12, h: r.h - (top - r.y) };
  const sideR: Rect = narrow ? { x: r.x, y: mainR.y + mainR.h + 10, w: r.w, h: r.y + r.h - (mainR.y + mainR.h + 10) } : { x: r.x + r.w - sideW, y: top, w: sideW, h: mainR.h };

  card(v, mainR);
  const y = cardTitle(v, mainR, loc(v, step.title), step.slow ? v.th.series[1] : v.th.series[0]);
  if (step.slow && !narrow) label(v, v.tr('slowStep'), mainR.x + mainR.w - 14, mainR.y + 22, { size: 11.5, align: 'right', color: v.th.series[1] });

  const eqH = 56;
  const textH = narrow ? 76 : 60;
  const area: Rect = { x: mainR.x + 10, y: y + 2, w: mainR.w - 20, h: mainR.h - (y - mainR.y) - eqH - textH - 4 };
  // Durchgehender Ablauf: Pfeile wachsen, Elektronen fließen, während sich das Modell umordnet
  let phase: number;
  let grow = 1;
  let flow: number | undefined;
  let arrowAlpha = 1;
  let arrowPhase: number;
  const tm = mechTiming(s.progress);
  if (s.step >= 3) {
    phase = 3;
    arrowPhase = 3;
    arrowAlpha = 0;
  } else if (!s.played) {
    // Ruhebild: SN2 zeigt Angriff, Übergangszustand, Produkt; SN1 den Anfang jedes Schritts mit Pfeilen
    phase = s.reaction === 'sn1' ? s.step : [0, 2, 3][s.step]!;
    arrowPhase = phase;
  } else {
    const p = clamp01(s.progress);
    grow = tm.grow;
    flow = tm.flow;
    arrowAlpha = 1 - span01(p, 0.8, 0.97);
    phase = s.step + tm.move;
    arrowPhase = s.step;
  }
  const rawFrame = mechFrame(s.reaction, phase);
  // Beim Abspielen: Wärmebewegung der Atome und eine langsame Kamerafahrt (beides 0 an den Schrittgrenzen)
  const live = s.played && s.step < 3 ? Math.sin(Math.PI * clamp01(s.progress)) : 0;
  const frame = live > 0 ? jiggle(rawFrame, s.time ?? 0, 0.06 * live) : rawFrame;
  const arrowFrame = arrowPhase === phase ? frame : mechFrame(s.reaction, arrowPhase);
  // SN2 reicht von x ≈ −3,6 (Nucleophil) bis +1,3 (Br), SN1 von −3,4 bis +3,2
  const sn1 = s.reaction === 'sn1';
  const unit = Math.max(22, Math.min(area.w / (sn1 ? 8 : 6), area.h / 3.4, 82));
  const cam: Camera = { cx: area.x + area.w / 2 + unit * (sn1 ? 0.45 : 1.1), cy: area.y + area.h * 0.52, unit, style: s.style, yaw: s.yaw + 14 * live, pitch: 14 };
  const time = s.time ?? 0;

  if (frame.plane) drawPlane(v, cam, 1.25, v.th.series[0]!, 0.1);
  // Zweiter, gleichwertiger Angriff von rechts (SN1)
  if (frame.ghost) drawGhostWater(v, cam, unit);
  // Schein um den Übergangszustand (pulsiert)
  if (frame.brackets) drawGlow(g, cam.cx, cam.cy, unit * 2.4, v.th.series[1]!, 1, time);
  const { byId } = drawModel(v, frame.model, cam);
  // Ladung des Carbokations gut sichtbar über dem Zentrum (die Kugel selbst ist oft verdeckt)
  const cAtom = frame.model.atoms.find((a) => a.id === 'C');
  if (cAtom?.charge && byId.C) drawChargeBadge(g, byId.C.x, byId.C.y - byId.C.r - unit * 0.55, cAtom.charge, 10, v.th);

  // Partialladungen
  if (s.partial) {
    for (const d of frame.deltas) {
      const p = byId[d.id];
      if (p) drawDelta(g, p.x + (d.sign > 0 ? -p.r * 0.2 : p.r * 0.4), p.y - p.r - 10, d.sign, 14, v.th);
    }
  }
  // Elektronenpaar-Pfeile: wachsen entlang der Kurve, folgen den Atomen, Elektronen fließen
  const n = arrowFrame.arrows.length;
  arrowFrame.arrows.forEach((a, i) => {
    const local = clamp01(grow * n - i);
    if (local <= 0 || arrowAlpha <= 0) return;
    const f = spot(byId, a.from);
    const t = spot(byId, a.to);
    if (!f || !t) return;
    const dx = t.x - f.x;
    const dy = t.y - f.y;
    const L = Math.hypot(dx, dy) || 1;
    const from = a.from.includes('|') ? { x: f.x, y: f.y - 6 } : { x: f.x + (dx / L) * f.r * 0.9, y: f.y + (dy / L) * f.r * 0.9 - f.r * 0.5 };
    const to = { x: t.x - (dx / L) * t.r * 1.05, y: t.y - (dy / L) * t.r * 1.05 - t.r * 0.35 };
    if (flow !== undefined && flow > 0 && flow < 1) drawGlow(g, t.x, t.y, t.r * 2.2, v.th.series[1]!, Math.sin(Math.PI * flow) * arrowAlpha, time);
    drawGrowingArrow(g, { halo: v.th.bg, from, to, kind: 'pair', bend: a.bend ?? 0.35, color: v.th.series[1]!, lineWidth: 2.2, head: 10, grow: local, flow, glow: flow !== undefined ? 1 - arrowAlpha * 0.4 : 0, alpha: arrowAlpha });
  });
  // Übergangszustand in eckigen Klammern
  if (frame.brackets) {
    const xs = Object.values(byId);
    const minX = Math.min(...xs.map((p) => p.x - p.r)) - unit * 0.55;
    const maxX = Math.min(area.x + area.w - 34, Math.max(...xs.map((p) => p.x + p.r)) + unit * 0.15);
    const h = unit * 2.6;
    drawTransitionBrackets(g, { x: minX, y: cam.cy - h / 2, w: maxX - minX, h }, { theme: v.th, dagger: true, charge: frame.brackets });
  }
  // Seitenangabe
  if (s.reaction !== 'sn1' && s.step === 0 && !narrow) {
    label(v, v.tr('backside'), area.x + 6, area.y + area.h - 8, { size: 11.5, color: v.th.muted });
  }

  // Gleichung mit Bilanz
  const eqY = mainR.y + mainR.h - eqH - textH + 4;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.12);
  g.beginPath();
  g.moveTo(mainR.x + 12, eqY - 4);
  g.lineTo(mainR.x + mainR.w - 12, eqY - 4);
  g.stroke();
  g.restore();
  if (step.equation) {
    label(v, equationText(step.equation), mainR.x + mainR.w / 2, eqY + 14, { size: narrow ? 13.5 : 16, align: 'center', weight: 600 });
    const ok = stepBalanced(step);
    const q = (n: number) => (n === 0 ? '0' : n > 0 ? `+${n}` : `−${-n}`);
    const vars = { ok: ok ? '✓' : '✗', l: q(sideCharge(step.equation, 'left')), r: q(sideCharge(step.equation, 'right')) };
    label(v, v.tr(narrow ? 'balanceShort' : 'balance', vars), mainR.x + mainR.w / 2, eqY + 36, { size: 12, align: 'center', color: ok ? v.th.series[2] : v.th.series[1] });
  } else {
    paragraph(v, v.tr(step.kind === 'ts' ? 'noEquationTs' : 'noEquationApproach'), mainR.x + 14, eqY + 2, mainR.w - 28, { size: 12.5, color: v.th.muted, maxLines: 2 });
  }
  paragraph(v, loc(v, step.text), mainR.x + 14, mainR.y + mainR.h - textH + 2, mainR.w - 28, { size: 12.5, maxLines: narrow ? 5 : 3 });

  // Seitenkarte: Energieprofil und Steckbrief
  card(v, sideR);
  let sy = cardTitle(v, sideR, v.tr('profileTitle'), v.th.series[3]);
  const stages = mechanismProfile(s.reaction);
  const profH = Math.min(190, sideR.h * (narrow ? 0.48 : 0.45));
  drawProfile(v, { x: sideR.x + 8, y: sy, w: sideR.w - 16, h: profH }, {
    stages,
    highlight: profileIndexForStep(s.reaction, s.step),
    // beim Abspielen wandert die Markierung entlang der Kurve
    marker: s.played && s.step < 3 ? (sn1 ? 2 * phase : phase < 2 ? phase / 2 : phase - 1) : s.step >= 3 ? stages.length - 1 : profileIndexForStep(s.reaction, s.step),
    dH: null,
    hitPrefix: 'pf',
    selected: s.selected,
    small: true,
  });
  sy += profH + 6;
  if (s.selected !== null && stages[s.selected]) {
    sy += paragraph(v, stageExplanation(v, stages, s.selected), sideR.x + 14, sy, sideR.w - 28, { size: 12, maxLines: 4 }) + 4;
  } else {
    label(v, v.tr('profileHint'), sideR.x + 14, sy + 8, { size: 11.5, color: v.th.muted });
    sy += 22;
  }
  const rows: [string, string][] = [
    [v.tr('substrate'), loc(v, SUBSTRATE_NAME[s.reaction])],
    [v.tr('nucleophile'), NUCLEOPHILE[s.reaction]],
    [v.tr('electrophile'), loc(v, ELECTROPHILE[s.reaction])],
    [v.tr('leavingGroup'), LEAVING_GROUP],
    [v.tr('product'), loc(v, PRODUCT_NAME[s.reaction])],
    [v.tr('rateLaw'), rateLaw(s.reaction)],
  ];
  const keyW = Math.min(108, sideR.w * 0.36);
  for (const [k, val] of rows) {
    if (sy + 20 > sideR.y + sideR.h - 6) break;
    label(v, k, sideR.x + 14, sy + 9, { size: 12, color: v.th.muted });
    const hgt = paragraph(v, val, sideR.x + 14 + keyW, sy, sideR.w - 28 - keyW, { size: 12.5, weight: 600, maxLines: 2 });
    sy += Math.max(20, hgt) + 3;
  }
}

/** Halbdurchsichtiges zweites Wassermolekül rechts mit gestricheltem Pfeil: Angriff auch von dieser Seite. */
function drawGhostWater(v: View, cam: Camera, unit: number): void {
  const b = new Builder();
  const o = b.atom('O', v3(2.1, 0.55, 0), { alpha: 0.4 });
  for (const d of [v3(0.6, 0.6, 0.4), v3(0.6, 0.2, -0.7)]) {
    const h = b.atom('H', add3(v3(2.1, 0.55, 0), scale3(norm3(d), 0.72)), { alpha: 0.4 });
    b.bond(o, h, 'single', 0.4);
  }
  const { pos } = drawModel(v, b.model(), cam);
  const p = pos[0]!;
  const target = { x: cam.cx + unit * 0.35, y: cam.cy - unit * 0.1 };
  v.g.save();
  v.g.globalAlpha = 0.55;
  v.g.setLineDash([5, 4]);
  drawElectronArrow(v.g, { from: { x: p.x - p.r, y: p.y - p.r * 0.4 }, to: target, kind: 'pair', bend: 0.3, color: v.th.series[1]!, lineWidth: 1.8, head: 9 });
  v.g.restore();
  label(v, v.tr('otherSide'), p.x, p.y - p.r - 14, { size: 11, align: 'center', color: v.th.muted, halo: true });
}

/** Ansage für Bildschirmleser beim Schrittwechsel. */
export function mechanismAnnouncement(lang: Lang, r: Reaction, step: number): string {
  const st = mechanismSteps(r)[step];
  return st ? `${st.title[lang]}. ${st.text[lang]}` : '';
}
