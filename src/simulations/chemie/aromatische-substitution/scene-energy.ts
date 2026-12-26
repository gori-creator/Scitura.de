/**
 * Ansicht „Energie“: Energieprofil der Bromierung von Benzol mit zwei
 * Übergangszuständen und dem σ-Komplex; zum Vergleich der gedachte
 * Additionsweg oder die Reaktion ohne Katalysator. Rechts die Rechnung aus
 * Bindungsenthalpien und Mesomerieenergie.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, measure, paragraph, wrap, type View } from './common';
import {
  activationEnergy,
  ADD_ALKENE,
  additionEnthalpy,
  additionProfile,
  BOND,
  CONJUGATION,
  halogenationEnthalpy,
  RESONANCE,
  secondProfile,
  substitutionProfile,
  type EnergyPath,
} from './model';
import { drawProfile } from './profile';
import { drawRing } from './ring';

export interface EnergyState {
  path: EnergyPath;
  selected: number | null;
  /** angetippte Stufe gehört zum zweiten Weg */
  selectedSecond: boolean;
  numbers: boolean;
  simple: boolean;
}

export function drawEnergy(v: View, r: Rect, s: EnergyState): void {
  const pad = 12;
  // Breit nach Seitenverhältnis (Handbuch): bei 700 px Fenster ≈ 610 × 370, gestapelt würde alles flachgedrückt
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const left: Rect = wide ? { x: r.x + pad, y: r.y + pad, w: r.w * 0.6 - pad * 1.5, h: r.h - 2 * pad } : { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: Math.min(r.h * 0.5, 400) };
  const right: Rect = wide ? { x: left.x + left.w + pad, y: r.y + pad, w: r.w - left.w - 3 * pad, h: r.h - 2 * pad } : { x: r.x + pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad };
  drawProfileCard(v, left, s);
  drawNumbers(v, right, s);
}

function drawProfileCard(v: View, c: Rect, s: EnergyState): void {
  const accent = v.th.series[0]!;
  card(v, c, accent);
  const y = cardTitle(v, c, v.tr('eTitle'), accent);
  const main = substitutionProfile(true);
  const second = secondProfile(s.path);
  // Legende als Knöpfe
  const items: { id: EnergyPath; text: string; color: string; dash: boolean }[] = [
    { id: 'sub', text: v.tr('eSub'), color: v.th.series[0]!, dash: false },
    { id: 'add', text: v.tr('eAdd'), color: v.th.series[1]!, dash: true },
    { id: 'kat', text: v.tr('eUncat'), color: v.th.series[4]!, dash: true },
  ];
  let lx = c.x + 16;
  let ly = y + 4;
  items.forEach((it) => {
    const active = it.id === 'sub' || it.id === s.path;
    const tw = measure(v, it.text, 12, 600);
    const w = Math.max(90, tw + 46);
    if (lx + w > c.x + c.w - 10) {
      lx = c.x + 16;
      ly += 24;
    }
    v.g.save();
    v.g.strokeStyle = active ? it.color : withAlpha(v.th.text, 0.3);
    v.g.lineWidth = 2.4;
    if (it.dash) v.g.setLineDash([6, 4]);
    v.g.beginPath();
    v.g.moveTo(lx, ly + 8);
    v.g.lineTo(lx + 22, ly + 8);
    v.g.stroke();
    v.g.restore();
    label(v, it.text, lx + 28, ly + 8, { size: 12, color: active ? v.th.text : v.th.muted, weight: active ? 600 : 400 });
    if (it.id !== 'sub') v.hit(`ep-${it.id}`, { x: lx - 4, y: ly - 4, w: w, h: 24 }, it.text);
    lx += w + 10;
  });
  // Namen in einer eigenen Zeile unterhalb der Achse; passt einer nicht in seine Spalte,
  // wird er auf zwei Zeilen verteilt (Handy, Englisch) und das Diagramm etwas niedriger
  const states = main.filter((stage) => stage.kind === 'state' && stage.label);
  const step = (c.w - 62) / states.length;
  const names = states.map((stage) => {
    const name = loc(v, stage.label!);
    const size = measure(v, name, 12, 500) <= step - 5 ? 12 : 11;
    return { size, lines: wrap(v, name, step - 5, size, 500) };
  });
  const extra = 13 * (Math.max(...names.map((n) => n.lines.length)) - 1);
  const pr: Rect = { x: c.x + 8, y: ly + 26, w: c.w - 16, h: c.y + c.h - ly - 48 - extra };
  const at = drawProfile(v, pr, {
    stages: main,
    second: second ?? undefined,
    color: v.th.series[0],
    secondColor: s.path === 'kat' ? v.th.series[4] : v.th.series[1],
    dH: s.numbers && !s.simple ? halogenationEnthalpy('Br') : null,
    labels: false,
    hitPrefix: 'pf',
    selected: s.selectedSecond ? null : s.selected,
  });
  const xStart = pr.x + 30;
  names.forEach(({ size, lines }, i) => {
    lines.forEach((ln, k) => label(v, ln, xStart + step * (i + 0.5), pr.y + pr.h + 3 + k * 13, { size, align: 'center', color: v.th.text }));
  });
  // Tippflächen für den zweiten Weg (nur dort, wo er abweicht)
  if (second) {
    second.forEach((st, i) => {
      if (st.energy === main[i]!.energy) return;
      const p = at(i, true);
      v.hit(`ps-${i}`, { x: p.x - 16, y: p.y - 16, w: 32, h: 32 }, st.kind === 'ts' ? v.tr('tsLabel') : st.label ? loc(v, st.label) : v.tr('stateLabel'));
      if (s.selectedSecond && s.selected === i) {
        v.g.save();
        v.g.strokeStyle = v.th.text;
        v.g.setLineDash([3, 3]);
        v.g.lineWidth = 1.6;
        v.g.beginPath();
        v.g.arc(p.x, p.y, 12, 0, Math.PI * 2);
        v.g.stroke();
        v.g.restore();
      }
    });
  }
  // kleine Formeln an den Zuständen: σ-Komplex und Produkt
  const sig = at(2);
  const R = Math.max(9, Math.min(16, pr.h * 0.05));
  if (pr.w > 360) {
    drawRing(v, sig.x, sig.y + R * 3.6, R, { lineWidth: 1.3, doubles: [1, 3] });
    label(v, '⊕', sig.x, sig.y + R * 3.6, { size: R * 0.8, align: 'center', color: v.th.text });
    const end = at(4);
    drawRing(v, end.x - R * 5, end.y - R * 1.4, R, { circle: true, subs: ['Br', null, null, null, null, null], subSize: R * 0.8, lineWidth: 1.3 });
  }
  // Aktivierungsenergien
  if (s.numbers && !s.simple && pr.w >= 420) {
    const ea = activationEnergy(main);
    const p = at(1);
    // über dem Maximum (samt ‡): links davon läge die Schrift auf der ansteigenden Kurve
    const eaText = v.tr('eEa', { e: v.fmt.num(ea, 0) });
    label(v, eaText, Math.max(p.x, pr.x + 40 + measure(v, eaText, 11.5) / 2), p.y - 24, { size: 11.5, align: 'center', color: v.th.series[0], halo: true });
    if (second && s.path === 'kat') {
      const q = at(1, true);
      label(v, v.tr('eEa', { e: v.fmt.num(activationEnergy(second), 0) }), q.x + 14, q.y - 4, { size: 11.5, color: v.th.series[4], halo: true });
    }
    if (second && s.path === 'add') {
      const q = at(4, true);
      label(v, `Δ_{r}H = ${v.fmt.signed(additionEnthalpy(), 0)} kJ/mol`, q.x - 62, q.y + 30, { size: 11.5, align: 'right', color: v.th.series[1], halo: true });
    }
  }
}

function drawNumbers(v: View, c: Rect, s: EnergyState): void {
  const accent = v.th.series[4]!;
  card(v, c, accent);
  let y = cardTitle(v, c, v.tr('eWhy'), accent);
  const x0 = c.x + 16;
  const w = c.w - 32;
  const bottom = c.y + c.h - 10;
  // Erklärung der angetippten Stufe
  if (s.selected !== null) {
    const stages = s.selectedSecond ? (secondProfile(s.path) ?? substitutionProfile(true)) : substitutionProfile(true);
    const key = stageKey(s.path, s.selectedSecond, s.selected, stages.length);
    y += paragraph(v, v.tr(key), x0, y, w, { size: 13, maxLines: 5, color: v.th.series[3] }) + 10;
  } else {
    y += paragraph(v, v.tr(s.path === 'add' ? 'eTextAdd' : s.path === 'kat' ? 'eTextKat' : 'eTextSub'), x0, y, w, { size: 13, maxLines: 6 }) + 10;
  }
  if (s.simple || !s.numbers) {
    if (y < bottom - 40) paragraph(v, v.tr('eSimple'), x0, y, w, { size: 12.5, color: v.th.muted, maxLines: 5 });
    return;
  }
  const modelH = wrap(v, v.tr('eModel'), w, 11.5).length * 16 + 8;
  const limit = bottom - modelH;
  // Rechnung 1: Substitution aus Bindungsenthalpien
  const row = (a: string, b: string, o: { bold?: boolean; color?: string } = {}) => {
    const wt = o.bold ? 650 : 400;
    // Passen Text und Wert nicht nebeneinander, steht der Wert rechts in der nächsten Zeile
    const apart = measure(v, a, 12.5, wt) + measure(v, b, 12.5, wt) + 12 > w;
    if (y + (apart ? 17 : 0) > limit - 16) {
      y = limit + 99; // voll: auch alle folgenden Zeilen entfallen
      return;
    }
    label(v, a, x0, y + 7, { size: 12.5, weight: wt, color: o.color });
    if (apart) y += 17;
    label(v, b, x0 + w, y + 7, { size: 12.5, align: 'right', weight: wt, color: o.color });
    y += 19;
  };
  const kj = (x: number) => `${v.fmt.signed(x, 0)} kJ/mol`;
  y += paragraph(v, v.tr('eCalcSub'), x0, y, w, { size: 12.5, weight: 650, maxLines: 2 }) + 4;
  row(v.tr('eBroken', { b: 'C–H + Br–Br' }), kj(BOND.CH + BOND.BrBr));
  row(v.tr('eFormed', { b: 'C–Br + H–Br' }), kj(-(BOND.CBr + BOND.HBr)));
  row('Δ_{r}H', kj(halogenationEnthalpy('Br')), { bold: true, color: v.th.series[0] });
  y += 8;
  // Zweite Rechnung nur, wenn Überschrift und mindestens eine Zeile passen
  if (y < limit - 52) y += paragraph(v, v.tr('eCalcAdd'), x0, y, w, { size: 12.5, weight: 650, maxLines: 2 }) + 4;
  else y = limit + 99;
  row(v.tr('eAddAlkene'), kj(ADD_ALKENE));
  row(v.tr('eLostRes'), kj(RESONANCE));
  row(v.tr('eConj'), kj(-CONJUGATION));
  row('Δ_{r}H', kj(additionEnthalpy()), { bold: true, color: v.th.series[1] });
  y += 8;
  if (y < limit - 40) {
    const ea1 = activationEnergy(substitutionProfile(true));
    const ea0 = activationEnergy(substitutionProfile(false));
    const eaAdd = activationEnergy(additionProfile());
    row(v.tr('eEaCat'), `${v.fmt.num(ea1, 0)} kJ/mol`);
    row(v.tr('eEaUncat'), `${v.fmt.num(ea0, 0)} kJ/mol`);
    if (s.path === 'add') row(v.tr('eEaAdd'), `${v.fmt.num(eaAdd, 0)} kJ/mol`);
  }
  // Modellgrenze steht immer ganz unten und wird nie gekürzt (die Zahlenzeilen darüber weichen)
  paragraph(v, v.tr('eModel'), x0, bottom - modelH + 4, w, { size: 11.5, color: v.th.muted });
}

/** Schlüssel der Erklärung zu einer angetippten Stufe. */
export function stageKey(path: EnergyPath, second: boolean, i: number, n: number): string {
  if (second && path === 'add') return i === n - 1 ? 'eStAddProduct' : 'eStAddTs';
  if (second && path === 'kat') return i === 2 ? 'eStUncatSigma' : 'eStUncatTs';
  if (i === 0) return 'eStStart';
  if (i === 1) return 'eStTs1';
  if (i === 2) return 'eStSigma';
  if (i === 3) return 'eStTs2';
  return 'eStEnd';
}
