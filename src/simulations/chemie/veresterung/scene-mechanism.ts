/**
 * Ansicht „Mechanismus“: säurekatalysierte Veresterung (sieben Stufen) bzw.
 * alkalische Esterhydrolyse (vier Stufen) mit Elektronenpaar-Pfeilen,
 * Überblendung zwischen den Stufen, ¹⁸O-Markierung, Grenzformeln,
 * Pfeilprüfung, Schrittliste, Gesamtgleichung und Atombilanz je Stufe.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawGlow, drawGrowingArrow, drawProcessThread, drawReactionArrow, easeInOut, electronArrowPoint, span01 } from '../../../sim-core/chem';
import { card, cardTitle, equationText, label, loc, measure, paragraph, wrap, type View } from './common';
import { drawFormula, isoColor, resonanceStage, stageExtent, type FormulaGeometry, type FormulaModel, type Pt } from './formula';
import { carbonHybrid, equationBalanced, overallEquation, stageCharge, stageComposition, stages, type Anchor, type ArrowSpec, type Direction, type Stage } from './model';

export interface MechState {
  dir: Direction;
  stage: number;
  /** 0–1 nach einem Schrittwechsel (Überblendung) */
  progress: number;
  /** Stufe, von der aus überblendet wird */
  from: number | null;
  iso: boolean;
  resonance: boolean;
  wrong: boolean;
  simple: boolean;
  selectedArrow: number | null;
  /** laufende Zeit in s (Pulsieren) */
  time?: number;
  /** Darstellung der Formel */
  model?: FormulaModel;
}

/** Reihenfolge der Pfeile bei der Pfeilprüfung (falscher Pfeil an fester, aber wechselnder Stelle). */
export function arrowList(s: Stage, wrong: boolean, stageIndex: number): { spec: ArrowSpec; wrong: boolean }[] {
  const list = s.arrows.map((spec) => ({ spec, wrong: false }));
  if (wrong && s.wrong) list.splice(stageIndex % (list.length + 1), 0, { spec: s.wrong, wrong: true });
  return list;
}

function shorten(from: Pt, to: Pt, d: number): Pt {
  const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return { x: to.x - ((to.x - from.x) / len) * d, y: to.y - ((to.y - from.y) / len) * d };
}

/** Zeichnet die Pfeile einer Stufe; gibt die Mittelpunkte (für Nummern und Tippflächen) zurück. */
function drawArrows(
  v: View,
  geo: FormulaGeometry,
  list: { spec: ArrowSpec; wrong: boolean }[],
  unit: number,
  alpha: number,
  selected: number | null,
  anim: { grow: number; flow?: number; time: number } = { grow: 1, time: 0 },
): Pt[] {
  const color = v.th.series[1]!;
  const mids: Pt[] = [];
  list.forEach((it, i) => {
    let from = geo.anchor(it.spec.from);
    let to = geo.anchor(it.spec.to);
    if (!from || !to) {
      mids.push({ x: NaN, y: NaN });
      return;
    }
    const size = Math.max(11, Math.min(22, unit * 0.42));
    // Bindung → eigenes Atom (oder umgekehrt): seitlich versetzt, damit der Bogen sichtbar wird
    const bondAtom = (b: Anchor, at: Anchor) => 'bond' in b && 'atom' in at && b.bond.includes(at.atom);
    const side = Math.sign(it.spec.bend ?? 0.35) || 1;
    const offsetShort = (bondAn: { bond: [string, string] }, atomId: string): { p: Pt; q: Pt } | null => {
      const T = geo.atom(atomId);
      const M = geo.bond(bondAn.bond[0], bondAn.bond[1]);
      if (!T || !M) return null;
      // Normale auf der Seite der Krümmung (links der Laufrichtung Mitte → Atom)
      const ux = (T.x - M.x) / (Math.hypot(T.x - M.x, T.y - M.y) || 1);
      const uy = (T.y - M.y) / (Math.hypot(T.x - M.x, T.y - M.y) || 1);
      const nx = uy * side;
      const ny = -ux * side;
      const off = Math.max(10, unit * 0.32);
      return { p: { x: M.x + nx * off - ux * off * 0.3, y: M.y + ny * off - uy * off * 0.3 }, q: { x: T.x + nx * off * 1.25, y: T.y + ny * off * 1.25 } };
    };
    let fixed = false;
    if (bondAtom(it.spec.from, it.spec.to)) {
      const o = offsetShort(it.spec.from as { bond: [string, string] }, (it.spec.to as { atom: string }).atom);
      if (o) {
        from = o.p;
        to = o.q;
        fixed = true;
      }
    } else if (bondAtom(it.spec.to, it.spec.from)) {
      const o = offsetShort(it.spec.to as { bond: [string, string] }, (it.spec.from as { atom: string }).atom);
      if (o) {
        from = o.q;
        to = o.p;
        fixed = true;
      }
    }
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    if (!fixed && 'atom' in it.spec.to) to = shorten(from, to, Math.min(size * 0.75, dist * 0.3));
    if (!fixed && 'atom' in it.spec.from) from = shorten(to, from, Math.min(size * 0.7, dist * 0.3));
    const raw = it.spec.bend ?? 0.35;
    const bend = fixed ? side * 0.55 : dist < size * 2.6 ? side * 0.9 : raw;
    // Pfeile wachsen nacheinander entlang ihrer Kurve, dann fließen die Elektronen
    const local = Math.max(0, Math.min(1, anim.grow * list.length - i));
    const flow = anim.flow;
    v.g.save();
    v.g.globalAlpha *= alpha;
    if (flow !== undefined && flow > 0 && flow < 1) drawGlow(v.g, to.x, to.y, size * 1.5, color, Math.sin(Math.PI * flow), anim.time);
    drawGrowingArrow(v.g, { halo: v.th.bg, from, to, bend, color, lineWidth: selected === i ? 3 : 2.2, head: Math.max(9, size * 0.55), grow: local, flow, glow: flow !== undefined ? 0.7 : 0 });
    v.g.restore();
    if (local < 1) {
      mids.push({ x: NaN, y: NaN });
      return;
    }
    // Nummer außen neben dem Bogen
    const cm = electronArrowPoint(from, to, 0.5, bend);
    const chord = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    const dl = Math.hypot(cm.x - chord.x, cm.y - chord.y) || 1;
    const out = unit < 40 ? 16 : 11;
    const mid = { x: cm.x + ((cm.x - chord.x) / dl) * out, y: cm.y + ((cm.y - chord.y) / dl) * out };
    mids.push(mid);
    if (list.length > 1) {
      // Nummer am Pfeil
      v.g.save();
      v.g.globalAlpha *= alpha;
      v.g.fillStyle = v.th.bg;
      v.g.strokeStyle = color;
      v.g.lineWidth = 1.5;
      v.g.beginPath();
      v.g.arc(mid.x, mid.y, 9, 0, Math.PI * 2);
      v.g.fill();
      v.g.stroke();
      v.g.restore();
      label(v, String(i + 1), mid.x, mid.y + 0.5, { size: 11, weight: 700, align: 'center', color });
    }
    v.hit(`arr-${i}`, { x: mid.x - 16, y: mid.y - 16, w: 32, h: 32 }, `${v.tr('arrowN', { n: i + 1 })}: ${loc(v, it.spec.text)}`);
  });
  return mids;
}

/** Ansage beim Schrittwechsel. */
export function mechanismAnnouncement(v: Pick<View, 'tr' | 'lang'>, dir: Direction, i: number): string {
  const list = stages(dir);
  const s = list[Math.max(0, Math.min(list.length - 1, i))]!;
  return `${v.tr('stageN', { k: i + 1, n: list.length })}: ${s.name[v.lang]}. ${s.step[v.lang]}`;
}

function compositionText(v: View, s: Stage): string {
  const c = stageComposition(s);
  const q = stageCharge(s);
  const parts = Object.entries(c).map(([el, n]) => `${el} ${n}`);
  return `${parts.join(' · ')} · ${v.tr('charge')} ${q > 0 ? '+' : q < 0 ? '−' : ''}${Math.abs(q)}`;
}

export function drawMechanism(v: View, r: Rect, m: MechState): void {
  const g = v.g;
  const list = stages(m.dir);
  const i = Math.max(0, Math.min(list.length - 1, m.stage));
  const s = list[i]!;
  const prev = m.from !== null && m.from !== i && m.progress < 1 ? list[m.from]! : null;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const pad = 12;
  const sideW = narrow ? r.w - 2 * pad : Math.min(330, r.w * 0.33);
  const main: Rect = narrow ? { x: pad, y: pad, w: r.w - 2 * pad, h: Math.max(330, r.h * 0.52) } : { x: pad, y: pad, w: r.w - sideW - 3 * pad, h: r.h - 2 * pad };
  const side: Rect = narrow ? { x: pad, y: main.y + main.h + pad, w: sideW, h: r.h - main.h - 3 * pad } : { x: main.x + main.w + pad, y: pad, w: sideW, h: r.h - 2 * pad };

  // ---------------- Hauptkarte: Formel ----------------
  card(v, main, v.th.series[1]);
  const title = `${v.tr(m.dir === 'ver' ? 'dirVer' : 'dirSap')} · ${v.tr('stageN', { k: i + 1, n: list.length })}: ${loc(v, s.name)}`;
  let y = cardTitle(v, { ...main, w: main.w }, measure(v, title, 14, 650) > main.w - 40 ? `${v.tr('stageN', { k: i + 1, n: list.length })}: ${loc(v, s.name)}` : title, v.th.series[1]);

  // Fläche der Formel: unten Platz für Teilchennamen, Gleichung und Bilanz
  const showRes = m.resonance && !m.simple && !!s.resonance;
  const footer = narrow ? 104 : 92;
  const fr: Rect = { x: main.x + 14, y: y + 4, w: main.w - 28, h: main.y + main.h - footer - y - 8 };
  // gleiches Raster für alle Stufen einer Richtung (kein Springen)
  const ext = list.map((st) => stageExtent(st)).reduce((acc, e) => ({ minX: Math.min(acc.minX, e.minX), maxX: Math.max(acc.maxX, e.maxX), minY: Math.min(acc.minY, e.minY), maxY: Math.max(acc.maxY, e.maxY) }));
  const resW = showRes ? 0.36 : 0;
  const availW = fr.w * (1 - resW);
  const unit = Math.min(availW / (ext.maxX - ext.minX + 2.0), fr.h / (ext.maxY - ext.minY + 1.25), 74);
  const ox = fr.x + (availW - (ext.maxX - ext.minX) * unit) / 2 - ext.minX * unit;
  const oy = fr.y + (fr.h - (ext.maxY - ext.minY) * unit) / 2 - ext.minY * unit;
  // Ablauf je Stufe: erst Überblendung aus der vorigen Stufe, dann wachsen die Pfeile, dann fließen die
  // Elektronen – ihre Ankunft leitet die Überblendung in die nächste Stufe ein (durchgehender Film)
  const p = Math.max(0, Math.min(1, m.progress));
  const t = prev ? easeInOut(span01(p, 0, 0.32)) : 1;
  const geo = drawFormula(v, s, { unit, ox, oy, iso: m.iso, model: m.model }, prev, t);
  const arrows = arrowList(s, m.wrong && !m.simple, i);
  const playing = p < 1;
  const anim = { grow: playing ? easeInOut(span01(p, 0.3, 0.62)) : 1, flow: playing ? span01(p, 0.6, 0.98) : undefined, time: m.time ?? 0 };
  if (arrows.length) drawArrows(v, geo, arrows, unit, 1, m.selectedArrow, anim);

  // Hybridisierung am Carbonyl-C
  const cpos = geo.atom('C');
  if (cpos && !m.simple && unit >= 38) {
    const hyb = carbonHybrid(s);
    label(v, hyb === 'sp3' ? 'sp³' : 'sp²', cpos.x - unit * 0.55, cpos.y - unit * 0.38, { size: 11.5, weight: 650, color: hyb === 'sp3' ? v.th.series[3] : v.th.muted });
  }

  // Grenzformel rechts daneben
  if (showRes) {
    const rs = resonanceStage(s)!;
    const only = [s.resonance!.mol];
    const e2 = stageExtent(rs, only);
    const rx = fr.x + availW + 10;
    const rw = fr.w - availW - 10;
    const u2 = Math.min((rw - 30) / (e2.maxX - e2.minX + 2.2), fr.h / (e2.maxY - e2.minY + 2.4), unit * 0.85);
    const ox2 = rx + 30 + (rw - 30 - (e2.maxX - e2.minX) * u2) / 2 - e2.minX * u2;
    const oy2 = fr.y + (fr.h - (e2.maxY - e2.minY) * u2) / 2 - e2.minY * u2 + 8;
    g.save();
    roundRect(g, rx - 4, fr.y, rw + 4, fr.h, 10);
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.1 : 0.05);
    g.fill();
    g.restore();
    label(v, v.tr('resTitle'), rx + 6, fr.y + 14, { size: 12, weight: 650, color: v.th.series[0] });
    drawReactionArrow(g, rx + 4, oy2, rx + 30, oy2, { kind: 'resonance', color: v.th.text, lineWidth: 1.8, head: 8 });
    drawFormula(v, rs, { unit: u2, ox: ox2, oy: oy2, iso: m.iso, only });
  }

  // Teilchennamen unter der Formel
  let fy = main.y + main.h - footer + 4;
  const names = s.species.map((sp) => loc(v, sp.name));
  const nameLine = names.join('  ·  ');
  paragraph(v, nameLine, main.x + 16, fy, main.w - 32, { size: 12.5, color: v.th.muted, maxLines: 2 });
  fy += wrap(v, nameLine, main.w - 32, 12.5).length > 1 ? 36 : 20;
  const eq = overallEquation(m.dir);
  const ok = equationBalanced(eq);
  const eqLine = `${v.tr('overall')}: ${equationText(eq)}`;
  let eqSize = narrow ? 12.5 : 13.5;
  while (eqSize > 9 && measure(v, eqLine, eqSize, 600) > main.w - 32) eqSize -= 0.5;
  label(v, eqLine, main.x + 16, fy + 8, { size: eqSize, weight: 600 });
  fy += 24;
  const comp = compositionText(v, s);
  const compLine = `${v.tr('balanceStage')}: ${comp}`;
  const balLine = ok ? v.tr('balanced') : v.tr('notBalanced');
  label(v, compLine, main.x + 16, fy + 6, { size: 12, color: v.th.muted });
  // „Bilanz ausgeglichen“ rechts daneben, wenn Platz ist – sonst (breit) in eigener Zeile, schmal entfällt es wie bisher
  const sideBySide = measure(v, compLine, 12) + measure(v, balLine, 12, 650) + 24 < main.w - 32;
  if (sideBySide) label(v, balLine, main.x + main.w - 16, fy + 6, { size: 12, weight: 650, align: 'right', color: ok ? v.th.series[2] : v.th.series[1] });
  else if (!narrow && fy + 26 < main.y + main.h - 4) {
    fy += 18;
    label(v, balLine, main.x + 16, fy + 6, { size: 12, weight: 650, color: ok ? v.th.series[2] : v.th.series[1] });
  }
  if (m.iso) {
    fy += 20;
    label(v, v.tr(m.dir === 'ver' ? 'isoNoteVer' : 'isoNoteSap'), main.x + 16, fy + 6, { size: 12, weight: 600, color: isoColor(v) });
  }

  // ---------------- Seitenkarte: Schritte und Erklärung ----------------
  card(v, side, v.th.series[0]);
  let sy = cardTitle(v, side, v.tr('stepsTitle'), v.th.series[0]);
  const rowH = narrow ? 24 : 26;
  const sx = side.x + 14;
  const sw = side.w - 26;
  drawProcessThread(g, side.x + 7, sy, rowH, list.length, i, m.progress, v.th.series[1]!, withAlpha(v.th.text, 0.12));
  list.forEach((st, k) => {
    const rr = { x: sx, y: sy, w: sw, h: rowH - 3 };
    const active = k === i;
    g.save();
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 7);
    g.fillStyle = active ? withAlpha(v.th.series[0]!, v.th.dark ? 0.26 : 0.13) : withAlpha(v.th.text, k < i ? 0.05 : 0.02);
    g.fill();
    g.restore();
    label(v, `${k + 1}`, rr.x + 12, rr.y + rr.h / 2, { size: 12, weight: 700, align: 'center', color: active ? v.th.series[0] : v.th.muted });
    const txt = loc(v, st.name);
    // zu lang für die Zeile: erst 11 px, dann mit „…“ gekürzt (der volle Name steht in der Bildschirmleser-Beschriftung)
    const avail = rr.w - 32;
    const wt = active ? 650 : 400;
    const tsz = measure(v, txt, 12.5, wt) <= avail ? 12.5 : 11;
    let shown = txt;
    while (shown.length > 4 && measure(v, shown === txt ? txt : `${shown}…`, tsz, wt) > avail) shown = shown.slice(0, -1);
    label(v, shown === txt ? txt : `${shown.trimEnd()}…`, rr.x + 26, rr.y + rr.h / 2, { size: tsz, weight: wt, color: k <= i ? v.th.text : v.th.muted });
    v.hit(`st-${k}`, rr, `${v.tr('stageN', { k: k + 1, n: list.length })}: ${txt}`);
    sy += rowH;
  });
  sy += 6;
  const textW = sw;
  const bottom = side.y + side.h - 10;
  const lines = (size: number) => Math.max(1, Math.floor((bottom - sy) / (size * 1.38)));
  if (m.selectedArrow !== null && arrows[m.selectedArrow]) {
    const a = arrows[m.selectedArrow]!;
    const head = `${v.tr('arrowN', { n: m.selectedArrow + 1 })}${a.wrong ? ` – ${v.tr('wrongArrow')}` : arrows.length > 1 ? ` – ${v.tr('rightArrow')}` : ''}`;
    label(v, head, sx, sy + 8, { size: 13, weight: 700, color: a.wrong ? v.th.series[1] : v.th.series[2] });
    sy += 22;
    const body = a.wrong && 'why' in a.spec ? loc(v, (a.spec as ArrowSpec & { why: { de: string; en: string } }).why) : loc(v, a.spec.text);
    sy += paragraph(v, body, sx, sy, textW, { size: 12.5, maxLines: lines(12.5), whole: true }) + 6;
  } else {
    // Überschrift nur, wenn darunter der Text (ganze Sätze) noch Platz hat
    if (wrap(v, loc(v, s.step), textW, 12.5).length * 12.5 * 1.38 > bottom - sy - 22) return;
    label(v, v.tr('nextStep'), sx, sy + 8, { size: 13, weight: 700 });
    sy += 22;
    sy += paragraph(v, loc(v, s.step), sx, sy, textW, { size: 12.5, maxLines: Math.min(5, lines(12.5)), whole: true }) + 8;
    if (sy < bottom - 30) {
      sy += paragraph(v, loc(v, s.note), sx, sy, textW, { size: 12.5, color: v.th.muted, maxLines: lines(12.5), whole: true });
    }
  }
  if (m.wrong && !m.simple && s.wrong && m.selectedArrow === null && sy < bottom - 18) {
    label(v, v.tr('wrongTask'), sx, bottom - 6, { size: 12, weight: 650, color: v.th.series[1] });
  }
}
