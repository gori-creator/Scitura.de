/**
 * Ansicht „Mechanismus“: räumliches Modell von E2 (Base am β-H,
 * anti-periplanar, ein Übergangszustand, Doppelbindung entsteht) bzw. E1
 * (Protonierung, Wasser geht, ebenes Carbokation, Proton geht) mit
 * Elektronenpaar-Pfeilen, Partialladungen, Gleichung mit Bilanz und
 * Energieprofil.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawDelta, drawGlow, drawGrowingArrow, drawStepTimeline, drawTransitionBrackets, mechTiming, span01 } from '../../../sim-core/chem';
import { card, cardTitle, equationText, label, loc, measure, paragraph, pill, wrap, type Lang, type View } from './common';
import { ease, mechFrame, type MechFrame } from './frames';
import { ALKENE_NAME, BASE, ELIMINATED, LEAVING, mechanismProfile, mechanismSteps, profileIndexForStep, rateLaw, sideCharge, stepBalanced, SUBSTRATE_NAME, type Reaction, type StepKind } from './model';
import { drawProfile, stageExplanation } from './profile';
import { drawModel, drawPlaneY, modelBounds, v3, type Camera, type ModelStyle, type Projected } from './space';

export interface MechState {
  reaction: Reaction;
  step: number;
  partial: boolean;
  numbers: boolean;
  simple: boolean;
  /** 0…1 innerhalb des Schritts */
  progress: number;
  /**
   * Schritt wurde abgespielt: Pfeile wachsen, das Modell bewegt sich und
   * bleibt am Ende stehen. Sonst (geteilter Link, reduzierte Bewegung) der
   * ruhende Zustand des Schritts mit allen Pfeilen.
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
  approach: { de: 'Base', en: 'base' },
  ts: { de: 'Übergangszustand', en: 'transition state' },
  product: { de: 'Produkte', en: 'products' },
  protonate: { de: 'H⁺ an', en: 'H⁺ on' },
  ionize: { de: 'Kation', en: 'cation' },
  deprot: { de: 'H⁺ ab', en: 'H⁺ off' },
  sum: { de: 'Summe', en: 'overall' },
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const seg = (phase: number, a: number, b: number) => clamp01((phase - a) / (b - a));

/** Ruhende Phase je Schritt: E2 zeigt Base am H, Übergangszustand, Produkte; E1 den Anfang jedes Schritts. */
export function restPhase(r: Reaction, step: number): number {
  if (step >= 3) return 3;
  return r === 'e1' ? step : [1, 2, 3][step]!;
}

/** Phase beim Abspielen: E2 läuft von k nach k + 1 (k = Schritt), E1 ebenso. */
export function playPhase(step: number, progress: number): number {
  return step + ease(seg(progress, 0.42, 0.92));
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

/**
 * Maßstab und Ursprung so, dass das Modell samt Pfeilen und Ladungen ganz in
 * `area` bleibt. Je Schlüsselbild berechnet und dazwischen überblendet.
 */
function fitCamera(reaction: Reaction, phase: number, area: Rect, yaw: number, style?: ModelStyle): { cx: number; cy: number; unit: number } {
  // Rand für Ladungen und Pfeile; auf kleiner Fläche knapper, damit die Atome groß bleiben
  const low = area.h < 200;
  const padX = 30;
  const padTop = low ? 8 : 18;
  const padBottom = low ? 14 : 30;
  const at = (k: number) => {
    const b = modelBounds(mechFrame(reaction, k).model, yaw, 12, style);
    const unit = Math.max(12, Math.min((area.w - 2 * padX) / (b.maxX - b.minX), (area.h - padTop - padBottom) / (b.maxY - b.minY), 84));
    return { unit, cx: area.x + area.w / 2 - ((b.minX + b.maxX) / 2) * unit, cy: area.y + padTop + (area.h - padTop - padBottom) / 2 - ((b.minY + b.maxY) / 2) * unit };
  };
  const k = Math.min(2, Math.floor(phase));
  const a = at(k);
  const b = at(k + 1);
  const u = ease(clamp01(phase - k));
  return { unit: a.unit + (b.unit - a.unit) * u, cx: a.cx + (b.cx - a.cx) * u, cy: a.cy + (b.cy - a.cy) * u };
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
  const mainR: Rect = narrow ? { x: r.x, y: top, w: r.w, h: (r.h - (top - r.y)) * 0.67 } : { x: r.x, y: top, w: r.w - sideW - 12, h: r.h - (top - r.y) };
  const sideR: Rect = narrow ? { x: r.x, y: mainR.y + mainR.h + 10, w: r.w, h: r.y + r.h - (mainR.y + mainR.h + 10) } : { x: r.x + r.w - sideW, y: top, w: sideW, h: mainR.h };

  card(v, mainR);
  const accent = step.slow ? v.th.series[1]! : v.th.series[0]!;
  const titleW = mainR.w - 34;
  let y: number;
  if (measure(v, loc(v, step.title), 14, 650) <= titleW) y = cardTitle(v, mainR, loc(v, step.title), accent);
  else {
    // lange Überschrift auf dem Handy umbrechen
    cardTitle(v, mainR, '', accent);
    y = mainR.y + 12 + paragraph(v, loc(v, step.title), mainR.x + 22, mainR.y + 12, titleW, { size: 14, weight: 650, maxLines: 2 }) + 8;
  }
  if (step.slow && !narrow) label(v, v.tr('slowStep'), mainR.x + mainR.w - 14, mainR.y + 22, { size: 11.5, align: 'right', color: v.th.series[1] });

  const eqH = 56;
  const textLines = wrap(v, loc(v, step.text), mainR.w - 28, 12.5).length;
  const textH = narrow ? Math.max(76, Math.min(7, textLines) * 17.25 + 8) : 60;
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
    phase = restPhase(s.reaction, s.step);
    arrowPhase = phase;
  } else {
    const p = clamp01(s.progress);
    grow = tm.grow;
    flow = tm.flow;
    arrowAlpha = 1 - span01(p, 0.8, 0.97);
    phase = playPhase(s.step, p);
    arrowPhase = s.step;
    // E2, Schritt 1: Die Base nähert sich erst, die Pfeile wachsen am Ende (Elektronen fließen im nächsten Schritt)
    if (s.reaction !== 'e1' && s.step === 0) {
      phase = ease(seg(p, 0, 0.55));
      arrowPhase = phase;
      grow = ease(seg(p, 0.6, 0.95));
      flow = undefined;
      arrowAlpha = 1;
    }
  }
  const rawFrame = mechFrame(s.reaction, phase);
  // Beim Abspielen: Wärmebewegung der Atome und eine langsame Kamerafahrt (beides 0 an den Schrittgrenzen)
  const live = s.played && s.step < 3 ? Math.sin(Math.PI * clamp01(s.progress)) : 0;
  const frame = live > 0 ? jiggle(rawFrame, s.time ?? 0, 0.06 * live) : rawFrame;
  const arrowFrame = arrowPhase === phase ? frame : mechFrame(s.reaction, arrowPhase);
  const cam: Camera = { ...fitCamera(s.reaction, phase, area, s.yaw + 14 * live, s.style), style: s.style, yaw: s.yaw + 14 * live, pitch: 12 };
  const unit = cam.unit;
  const time = s.time ?? 0;

  if (frame.plane) drawPlaneY(v, cam, v3(0.3, 0, 0), 1.5, v.th.series[0]!, 0.1);
  if (frame.brackets) drawGlow(g, cam.cx, cam.cy - unit * 0.3, unit * 2.6, v.th.series[1]!, 1, time);
  const { byId } = drawModel(v, frame.model, cam);
  // Partialladungen
  if (s.partial) {
    for (const d of frame.deltas) {
      const p = byId[d.id];
      // δ+ am C-Atom unten links (oben liegen die Pfeile), δ− oben rechts
      if (p) drawDelta(g, d.sign > 0 ? p.x - p.r * 0.9 : p.x + p.r * 0.9, d.sign > 0 ? p.y + p.r + 10 : p.y - p.r - 8, d.sign, 13, v.th);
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
    const from = a.from.includes('|') ? { x: f.x - 6, y: f.y } : { x: f.x + (dx / L) * f.r * 0.9, y: f.y + (dy / L) * f.r * 0.9 };
    const to = a.to.includes('|') ? { x: t.x, y: t.y - 5 } : { x: t.x - (dx / L) * t.r * 1.1, y: t.y - (dy / L) * t.r * 1.1 };
    if (flow !== undefined && flow > 0 && flow < 1) drawGlow(g, t.x, t.y, Math.max(14, t.r * 2.2), v.th.series[1]!, Math.sin(Math.PI * flow) * arrowAlpha, time);
    drawGrowingArrow(g, { halo: v.th.bg, from, to, kind: 'pair', bend: a.bend ?? 0.35, color: v.th.series[1]!, lineWidth: 2.2, head: 10, grow: local, flow, glow: flow !== undefined ? 1 - arrowAlpha * 0.4 : 0, alpha: arrowAlpha });
  });
  // Übergangszustand in eckigen Klammern
  if (frame.brackets) {
    const xs = Object.values(byId).filter((p) => p.r > 0);
    const minX = Math.min(...xs.map((p) => p.x - p.r)) - 6;
    const maxX = Math.max(...xs.map((p) => p.x + p.r)) + 6;
    const minY = Math.min(...xs.map((p) => p.y - p.r)) - 6;
    const maxY = Math.max(...xs.map((p) => p.y + p.r)) + 6;
    drawTransitionBrackets(g, { x: minX, y: minY, w: maxX - minX, h: maxY - minY }, { theme: v.th, dagger: true, charge: frame.brackets });
  }
  // Hinweis anti-periplanar
  if (s.reaction !== 'e1' && s.step === 0 && !narrow) {
    label(v, v.tr('antiNote'), area.x + 6, area.y + area.h - 8, { size: 11.5, color: v.th.muted });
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
    label(v, equationText(step.equation), mainR.x + mainR.w / 2, eqY + 14, { size: narrow ? 13 : 16, align: 'center', weight: 600 });
    const ok = stepBalanced(step);
    const q = (n: number) => (n === 0 ? '0' : n > 0 ? `+${n}` : `−${-n}`);
    const vars = { ok: ok ? '✓' : '✗', l: q(sideCharge(step.equation, 'left')), r: q(sideCharge(step.equation, 'right')) };
    label(v, v.tr(narrow ? 'balanceShort' : 'balance', vars), mainR.x + mainR.w / 2, eqY + 36, { size: 12, align: 'center', color: ok ? v.th.series[2] : v.th.series[1] });
  } else {
    paragraph(v, v.tr(step.kind === 'ts' ? 'noEquationTs' : 'noEquationApproach'), mainR.x + 14, eqY + 2, mainR.w - 28, { size: 12.5, color: v.th.muted, maxLines: 2 });
  }
  paragraph(v, loc(v, step.text), mainR.x + 14, mainR.y + mainR.h - textH + 2, mainR.w - 28, { size: 12.5, maxLines: narrow ? 7 : 3 });

  // Seitenkarte: Energieprofil und Steckbrief
  card(v, sideR);
  let sy = cardTitle(v, sideR, v.tr('profileTitle'), v.th.series[3]);
  const stages = mechanismProfile(s.reaction);
  const profH = Math.min(190, sideR.h * (narrow ? 0.48 : 0.45));
  drawProfile(v, { x: sideR.x + 8, y: sy, w: sideR.w - 16, h: profH }, {
    stages,
    highlight: profileIndexForStep(s.reaction, s.step),
    // beim Abspielen wandert die Markierung entlang der Kurve
    marker: s.played && s.step < 3 ? (s.reaction === 'e1' ? 2 * phase : Math.max(0, phase - 1)) : s.step >= 3 ? stages.length - 1 : profileIndexForStep(s.reaction, s.step),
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
    [v.tr('base'), BASE[s.reaction]],
    [v.tr('eliminated'), loc(v, ELIMINATED[s.reaction])],
    [v.tr('leavingGroup'), loc(v, LEAVING[s.reaction])],
    [v.tr('product'), loc(v, ALKENE_NAME[s.reaction])],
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

/** Ansage für Bildschirmleser beim Schrittwechsel. */
export function mechanismAnnouncement(lang: Lang, r: Reaction, step: number): string {
  const st = mechanismSteps(r)[step];
  return st ? `${st.title[lang]}. ${st.text[lang]}` : '';
}
