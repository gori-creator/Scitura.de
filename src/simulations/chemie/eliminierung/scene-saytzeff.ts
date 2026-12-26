/**
 * Ansicht „Saytzeff“: Halogenalkan mit markierten β-C-Atomen, die
 * möglichen Alkene mit Zahl der Alkylgruppen an der Doppelbindung, Anteil
 * (Balken) im Vergleich zum rein statistischen Anteil (Strich), Stabilität
 * über die Hydrierenthalpie und Hauptprodukt mit sperriger bzw. kleiner Base.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, hbar, label, loc, measure, paragraph, pill, type View } from './common';
import { byStability, hofmannAlkene, mainAlkene, SAY_SUBSTRATES, sayShare, saytzeffAlkene, statisticalShare, type SayBase, type SaySubstrate } from './model';
import { drawSkeleton, SKELETONS } from './skeleton';

export interface SayState {
  substrate: SaySubstrate;
  base: SayBase;
  numbers: boolean;
  simple: boolean;
  /** angetipptes Alken (id) oder null */
  selected: string | null;
}

/** Farbe je β-C-Atom (C1 bzw. C3). */
function betaColor(v: View, c: number): string {
  return c === 1 ? v.th.series[4]! : v.th.series[0]!;
}

export function drawSaytzeff(v: View, r: Rect, s: SayState): void {
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const info = SAY_SUBSTRATES[s.substrate];
  const pad = 10;
  const leftW = narrow ? r.w : Math.max(300, r.w * 0.38);
  const subH = narrow ? 250 : r.h;
  const left: Rect = { x: r.x, y: r.y, w: leftW, h: subH };
  const right: Rect = narrow ? { x: r.x, y: r.y + subH + pad, w: r.w, h: r.h - subH - pad } : { x: r.x + leftW + 12, y: r.y, w: r.w - leftW - 12, h: r.h };

  // linke Karte: Substrat und Base
  card(v, left);
  let y = cardTitle(v, left, v.tr('sayTitle', { s: loc(v, info.name) }), v.th.series[0]);
  const texts = [loc(v, SAY_SUBSTRATES.bb.name), loc(v, SAY_SUBSTRATES.bmb.name), v.tr('baseSmall'), v.tr('baseBulky')];
  // Breite je Zeile nach Textlänge teilen; Schrift so, dass der längste Text passt (mindestens 11 px)
  const room = left.w - 28 - 8;
  const need = texts.map((t) => measure(v, t, 12, 650) + 16);
  const widths = [0, 2].flatMap((k) => {
    const first = (room * need[k]!) / (need[k]! + need[k + 1]!);
    return [first, room - first];
  });
  const fs = Math.max(11, Math.min(12, ...need.map((n, k) => (12 * (widths[k]! - 12)) / Math.max(1, n - 16))));
  pill(v, 'sub-bb', { x: left.x + 14, y, w: widths[0]!, h: 28 }, texts[0]!, { active: s.substrate === 'bb', size: fs });
  pill(v, 'sub-bmb', { x: left.x + 22 + widths[0]!, y, w: widths[1]!, h: 28 }, texts[1]!, { active: s.substrate === 'bmb', size: fs });
  y += 36;
  pill(v, 'base-small', { x: left.x + 14, y, w: widths[2]!, h: 28 }, texts[2]!, { active: s.base === 'small', color: v.th.series[2], size: fs });
  pill(v, 'base-bulky', { x: left.x + 22 + widths[2]!, y, w: widths[3]!, h: 28 }, texts[3]!, { active: s.base === 'bulky', color: v.th.series[2], size: fs });
  y += 38;
  // Skelettformel mit β-C-Atomen (Abstand für die Atomnummern)
  y += 6;
  const selAlk = info.alkenes.find((a) => a.id === s.selected) ?? null;
  const rings: Record<number, string> = {};
  for (const b of info.beta) {
    if (selAlk && selAlk.betaC !== b.c) continue;
    rings[b.c === 1 ? 0 : 2] = betaColor(v, b.c);
    if (s.substrate === 'bmb' && b.c === 1) rings[5] = betaColor(v, 1);
  }
  const skH = narrow ? 92 : Math.min(150, left.h * 0.3);
  const unit = Math.min(skH / 2.2, (left.w - 60) / 3.4, 58);
  const P = drawSkeleton(v, SKELETONS[s.substrate]!, left.x + left.w / 2, y + skH / 2, unit, { rings, numbers: true });
  // α-Markierung
  label(v, 'α', P[1]!.x - unit * 0.42, P[1]!.y + 2, { size: 13, weight: 700, color: v.th.series[1] });
  y += skH + 4;
  label(v, info.condensed, left.x + left.w / 2, y + 6, { size: 12.5, align: 'center', color: v.th.muted });
  y += 20;
  for (const b of info.beta) {
    if (y + 18 > left.y + left.h - 8) break;
    v.g.save();
    v.g.fillStyle = betaColor(v, b.c);
    v.g.beginPath();
    v.g.arc(left.x + 20, y + 8, 5, 0, Math.PI * 2);
    v.g.fill();
    v.g.restore();
    label(v, v.tr('betaRow', { c: loc(v, b.label), h: b.h }), left.x + 32, y + 8, { size: 12.5 });
    y += 20;
  }
  if (!narrow && y + 40 < left.y + left.h) {
    y += 6;
    paragraph(v, v.tr(s.base === 'small' ? 'sayRuleSmall' : 'sayRuleBulky'), left.x + 14, y, left.w - 28, { size: 12.5, maxLines: Math.max(2, Math.floor((left.y + left.h - y - 10) / 17)) });
  }

  // rechte Karte: Alkene
  card(v, right);
  let ry = cardTitle(v, right, v.tr('sayProducts'), v.th.series[3]);
  const main = mainAlkene(s.substrate, s.base);
  const say = saytzeffAlkene(s.substrate);
  const hof = hofmannAlkene(s.substrate);
  const n = info.alkenes.length;
  const footer = narrow ? 96 : s.numbers ? 150 : 70;
  const rowH = Math.max(narrow ? 60 : 74, Math.min(96, (right.h - (ry - right.y) - footer) / n));
  const skW = narrow ? 86 : Math.min(140, right.w * 0.24);
  const ladderFits = s.numbers && !narrow && ry + n * rowH + 2 + (s.simple ? 0 : 18) + 70 < right.y + right.h;
  info.alkenes.forEach((a, i) => {
    const rr: Rect = { x: right.x + 10, y: ry + i * rowH, w: right.w - 20, h: rowH - 6 };
    const sel = s.selected === a.id;
    v.g.save();
    v.g.fillStyle = sel ? withAlpha(betaColor(v, a.betaC), 0.14) : a.id === main.id ? withAlpha(v.th.series[2]!, 0.08) : 'transparent';
    v.g.strokeStyle = sel ? betaColor(v, a.betaC) : withAlpha(v.th.text, 0.12);
    v.g.lineWidth = sel ? 2 : 1;
    roundRect(v.g, rr.x, rr.y, rr.w, rr.h, 8);
    v.g.fill();
    v.g.stroke();
    v.g.restore();
    v.hit(`alk-${a.id}`, rr, loc(v, a.name));
    const sk = SKELETONS[a.id]!;
    const u = Math.min((rr.h - 14) / 1.9, (skW - 16) / 2.8, 34);
    drawSkeleton(v, sk, rr.x + skW / 2, rr.y + rr.h / 2, u, { doubleColor: betaColor(v, a.betaC), width: 2 });
    const tx = rr.x + skW + 4;
    const tw = rr.w - skW - 12;
    label(v, loc(v, a.name) + (a.id === main.id ? ` – ${v.tr('mainProduct')}` : ''), tx, rr.y + 14, { size: 13.5, weight: 650 });
    const tag = a.id === say.id && a.id !== hof.id ? v.tr('tagSaytzeff') : a.id === hof.id ? v.tr('tagHofmann') : '';
    let facts = v.tr('alkylCount', { n: a.alkyl }) + (tag && !narrow ? ` · ${tag}` : '');
    // ΔH nur in der Zeile, wenn darunter keine Stabilitätsleiter Platz hat (dort stehen die Werte)
    if (s.numbers && !narrow && !ladderFits) facts += ` · Δ_{H}H = ${v.fmt.num(a.dHhyd, 0)}\u00a0kJ/mol`;
    label(v, facts, tx, rr.y + 32, { size: 11.5, color: v.th.muted });
    const share = sayShare(s.substrate, s.base, a.id);
    // statistischer Anteil: β-H dieses C-Atoms, bei E/Z auf beide verteilt
    const twins = info.alkenes.filter((b) => b.betaC === a.betaC).length;
    const stat = statisticalShare(s.substrate, a.betaC) / twins;
    hbar(v, tx, rr.y + rr.h - 22, tw, 12, share / 100, a.id === main.id ? v.th.series[2]! : betaColor(v, a.betaC), { value: `${v.fmt.num(share, 0)} %`, ghost: s.simple ? undefined : stat / 100 });
  });
  ry += n * rowH + 2;
  if (!s.simple) {
    ry += paragraph(v, v.tr('statLegend'), right.x + 16, ry - 2, right.w - 32, { size: 11, lineHeight: 14, color: v.th.muted }) + 4;
  }
  // Stabilitätsleiter (Hydrierenthalpie)
  if (s.numbers && !narrow && ry + 70 < right.y + right.h) {
    const ladder: Rect = { x: right.x + 16, y: ry + 4, w: right.w - 32, h: Math.min(130, right.y + right.h - ry - 14) };
    drawStabilityLadder(v, ladder, s.substrate);
  } else {
    paragraph(v, v.tr(s.base === 'small' ? 'sayVerdictSmall' : 'sayVerdictBulky', { a: loc(v, main.name) }), right.x + 16, ry + 2, right.w - 32, { size: 12.5, maxLines: 3 });
  }
}

/** Waagerechte Energieniveaus: weniger Hydrierenthalpie = stabiler (tiefer). */
function drawStabilityLadder(v: View, r: Rect, sub: SaySubstrate): void {
  const g = v.g;
  const alk = byStability(sub);
  const eMin = Math.min(...alk.map((a) => -a.dHhyd));
  const eMax = Math.max(...alk.map((a) => -a.dHhyd));
  label(v, v.tr('ladderTitle'), r.x, r.y + 8, { size: 12, weight: 650 });
  const top = r.y + 32;
  const bottom = r.y + r.h - 8;
  const Y = (e: number) => (eMax === eMin ? (top + bottom) / 2 : bottom - ((e - eMin) / (eMax - eMin)) * (bottom - top));
  const x0 = r.x + 8;
  const lw = Math.min(120, r.w * 0.3);
  alk.forEach((a, i) => {
    const yy = Y(-a.dHhyd);
    const x = x0 + i * (lw * 0.5);
    g.save();
    g.strokeStyle = betaColor(v, a.betaC);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x, yy);
    g.lineTo(x + lw, yy);
    g.stroke();
    g.restore();
    label(v, `${loc(v, a.name)}: ${v.fmt.num(a.dHhyd, 0)} kJ/mol`, x + lw + 8, yy, { size: 11.5 });
  });
  label(v, v.tr('ladderNote'), r.x + r.w, r.y + 8, { size: 11, align: 'right', color: v.th.muted });
}
