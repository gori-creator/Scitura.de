/**
 * Ansicht „Einflüsse“: Substrat, Abgangsgruppe, Nucleophil und Lösemittel
 * bestimmen, ob SN1 oder SN2 überwiegt. Links der Blick von der Rückseite
 * (sterische Hinderung) und das Carbokation mit +I-Pfeilen, rechts die
 * Geschwindigkeiten beider Wege (logarithmisch), Anteil und Begründungen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawElectronArrow } from '../../../sim-core/chem';
import { card, cardTitle, equationText, label, loc, paragraph, type View } from './common';
import {
  alkylCount,
  factorModel,
  factorReasons,
  haloalkaneName,
  substitutionEquation,
  substitutionProduct,
  SUBSTRATE_CLASS,
  umbrella,
  type LeavingGroup,
  type Nucleophile,
  type Solvent,
  type Substrate,
} from './model';
import { Builder, drawModel, v3, type Camera } from './space';

export interface FactorState {
  substrate: Substrate;
  lg: LeavingGroup;
  nu: Nucleophile;
  solvent: Solvent;
  numbers: boolean;
  /** angetippter Balken: 2 (SN2), 1 (SN1) oder null */
  selected: 1 | 2 | null;
}

/** Gruppen am Zentrum je Substratklasse. */
function groupsFor(s: Substrate): ('H' | 'Me')[] {
  return { me: ['H', 'H', 'H'], prim: ['Me', 'H', 'H'], sek: ['Me', 'Me', 'H'], tert: ['Me', 'Me', 'Me'] }[s] as ('H' | 'Me')[];
}

/** Halogenalkan mit Abgangsgruppe bei +x, Schirm nach −x (u = −1/3) oder eben (Kation, u = 0). */
function substrateModel(s: Substrate, lg: LeavingGroup | null): Builder {
  const b = new Builder();
  const c = b.atom('C', v3(0, 0, 0), { id: 'C', charge: lg ? 0 : 1 });
  const u = lg ? -1 / 3 : 0;
  groupsFor(s).forEach((grp, i) => b.group(c, grp, umbrella(u, [90, 210, 330][i]!), { phase: 60, id: grp === 'Me' ? `R${i}` : undefined }));
  if (lg) {
    const x = b.atom(lg, v3(lg === 'I' ? 1.45 : lg === 'Br' ? 1.3 : 1.18, 0, 0), { id: 'X' });
    b.bond(c, x);
  }
  return b;
}

export function drawFactors(v: View, r: Rect, s: FactorState): void {
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const gap = 12;
  const leftW = narrow ? r.w : (r.w - gap) * 0.5;
  const leftR: Rect = narrow ? { x: r.x, y: r.y, w: r.w, h: r.h * 0.46 } : { x: r.x, y: r.y, w: leftW, h: r.h };
  const rightR: Rect = narrow ? { x: r.x, y: r.y + leftR.h + 10, w: r.w, h: r.h - leftR.h - 10 } : { x: r.x + leftW + gap, y: r.y, w: r.w - leftW - gap, h: r.h };
  const res = factorModel(s.substrate, s.lg, s.nu, s.solvent);
  const n = alkylCount(s.substrate);

  // Linke Karte: zwei Teilbilder
  card(v, leftR);
  let y = cardTitle(v, leftR, `${loc(v, haloalkaneName(s.substrate, s.lg))} (${loc(v, SUBSTRATE_CLASS[s.substrate])})`, v.th.series[0]);
  const halfH = (leftR.y + leftR.h - y - 8) / 2;
  const sub: Rect = narrow ? { x: leftR.x + 8, y, w: (leftR.w - 24) / 2, h: halfH * 2 } : { x: leftR.x + 8, y, w: leftR.w - 16, h: halfH };
  const cat: Rect = narrow ? { x: sub.x + sub.w + 8, y, w: sub.w, h: sub.h } : { x: leftR.x + 8, y: y + halfH + 4, w: leftR.w - 16, h: halfH };

  // Blick von hinten: das Nucleophil kommt von links (−x) und muss am Schirm vorbei
  label(v, v.tr(narrow ? 'fxBackShort' : 'fxBack'), sub.x + 6, sub.y + 8, { size: 12, weight: 650, color: v.th.series[0] });
  const unit = Math.max(16, Math.min(sub.w / 5.6, (sub.h - 30) / 3.4, 52));
  const camS: Camera = { cx: sub.x + sub.w * 0.58, cy: sub.y + sub.h * 0.56, unit, yaw: -58, pitch: 12 };
  drawModel(v, substrateModel(s.substrate, s.lg).model(), camS);
  // Nucleophil mit Pfeil (blockiert bei vielen Alkylgruppen)
  const blocked = n >= 3;
  const hindered = n === 2;
  const nuX = sub.x + Math.max(20, sub.w * 0.1);
  const nuY = camS.cy - unit * 0.1;
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.series[1]!, 0.18);
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(nuX, nuY, Math.max(10, unit * 0.32), 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
  label(v, s.nu === 'H2O' ? 'H_{2}O' : s.nu === 'CN' ? 'CN⁻' : 'OH⁻', nuX, nuY, { size: 11.5, align: 'center', weight: 650 });
  const tipX = camS.cx - unit * (blocked ? 0.9 : 0.35);
  drawElectronArrow(g, { from: { x: nuX + unit * 0.35, y: nuY - 4 }, to: { x: tipX, y: camS.cy - 6 }, kind: 'pair', bend: -0.25, color: blocked ? v.th.muted : v.th.series[1]!, lineWidth: 2, head: 9 });
  if (blocked) {
    const cx = (nuX + tipX) / 2 + 6;
    const cy = camS.cy - unit * 0.55;
    g.save();
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cx - 8, cy - 8);
    g.lineTo(cx + 8, cy + 8);
    g.moveTo(cx + 8, cy - 8);
    g.lineTo(cx - 8, cy + 8);
    g.stroke();
    g.restore();
  }
  const sterTxt = blocked ? v.tr('fxBlocked') : hindered ? v.tr('fxHindered') : v.tr('fxFree');
  paragraph(v, sterTxt, sub.x + 6, sub.y + sub.h - (narrow ? 44 : 22), sub.w - 12, { size: 11.5, color: blocked ? v.th.series[1] : v.th.muted, maxLines: narrow ? 3 : 1 });

  // Carbokation mit +I-Pfeilen
  label(v, v.tr(narrow ? 'fxCationShort' : 'fxCation'), cat.x + 6, cat.y + 8, { size: 12, weight: 650, color: v.th.series[4] });
  const unitC = Math.max(16, Math.min(cat.w / 5, (cat.h - 30) / 3.2, 50));
  const camC: Camera = { cx: cat.x + cat.w * 0.5, cy: cat.y + cat.h * 0.55, unit: unitC, yaw: -78, pitch: 8 };
  const catB = substrateModel(s.substrate, null);
  const { byId } = drawModel(v, catB.model(), camC);
  const c0 = byId.C!;
  for (let i = 0; i < 3; i++) {
    const p = byId[`R${i}`];
    if (!p) continue;
    // +I: Pfeil von der Alkylgruppe zum Kation
    const mx = p.x + (c0.x - p.x) * 0.25;
    const my = p.y + (c0.y - p.y) * 0.25;
    const ex = p.x + (c0.x - p.x) * 0.68;
    const ey = p.y + (c0.y - p.y) * 0.68;
    g.save();
    g.strokeStyle = v.th.series[2]!;
    g.fillStyle = v.th.series[2]!;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(mx, my);
    g.lineTo(ex, ey);
    g.stroke();
    const a = Math.atan2(ey - my, ex - mx);
    g.beginPath();
    g.moveTo(ex + Math.cos(a) * 3, ey + Math.sin(a) * 3);
    g.lineTo(ex - Math.cos(a - 0.5) * 8, ey - Math.sin(a - 0.5) * 8);
    g.lineTo(ex - Math.cos(a + 0.5) * 8, ey - Math.sin(a + 0.5) * 8);
    g.closePath();
    g.fill();
    g.restore();
    label(v, '+I', (mx + ex) / 2 + 8, (my + ey) / 2 - 8, { size: 11, weight: 700, color: v.th.series[2], halo: true });
  }
  const stab = [v.tr('fxStab0'), v.tr('fxStab1'), v.tr('fxStab2'), v.tr('fxStab3')][n]!;
  paragraph(v, stab, cat.x + 6, cat.y + cat.h - (narrow ? 44 : 22), cat.w - 12, { size: 11.5, color: n >= 3 ? v.th.series[2] : v.th.muted, maxLines: narrow ? 3 : 1 });

  // Rechte Karte: Geschwindigkeiten (logarithmisch)
  card(v, rightR);
  let ry = cardTitle(v, rightR, v.tr('fxRates'), v.th.series[3]);
  const lo = -14;
  const hi = 2;
  const bx = rightR.x + 70;
  const bw = rightR.w - 70 - 70;
  const bars: [1 | 2, string, number, string][] = [
    [2, 'SN2', res.lg2, v.th.series[0]!],
    [1, 'SN1', res.lg1, v.th.series[4]!],
  ];
  for (const [id, name, lg, color] of bars) {
    const frac = Math.max(0, Math.min(1, (lg - lo) / (hi - lo)));
    const gg = v.g;
    const sel = s.selected === id;
    gg.save();
    gg.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.06);
    roundRect(gg, bx, ry, bw, 22, 4);
    gg.fill();
    gg.fillStyle = color;
    roundRect(gg, bx, ry, Math.max(4, frac * bw), 22, 4);
    gg.fill();
    if (sel) {
      gg.strokeStyle = v.th.text;
      gg.lineWidth = 1.5;
      roundRect(gg, bx - 2, ry - 2, bw + 4, 26, 5);
      gg.stroke();
    }
    gg.restore();
    label(v, name, rightR.x + 14, ry + 11, { size: 13, weight: 650, color });
    const val = lg < -10 ? v.tr('fxPractically0') : s.numbers ? `≈ 10${superscript(String(Math.round(lg)))}` : '';
    label(v, val, bx + bw + 8, ry + 11, { size: 12, weight: 600 });
    v.hit(`fx-${id}`, { x: rightR.x + 8, y: ry - 3, w: rightR.w - 16, h: 28 }, name);
    ry += 32;
  }
  label(v, v.tr('fxScale'), bx, ry + 2, { size: 11, color: v.th.muted });
  ry += 20;

  // Anteil SN2 : SN1
  label(v, v.tr('fxShare'), rightR.x + 14, ry + 9, { size: 12.5, weight: 650 });
  ry += 22;
  {
    const gg = v.g;
    const w = rightR.w - 28;
    const f = res.shareSN2;
    gg.save();
    gg.fillStyle = v.th.series[4]!;
    roundRect(gg, rightR.x + 14, ry, w, 20, 4);
    gg.fill();
    gg.fillStyle = v.th.series[0]!;
    roundRect(gg, rightR.x + 14, ry, Math.max(0, f * w), 20, 4);
    gg.fill();
    gg.restore();
    const pct = (x: number) => (x > 0.999 ? '> 99,9 %' : x < 0.001 ? '< 0,1 %' : `${v.fmt.num(x * 100, x > 0.99 || x < 0.01 ? 1 : 0)} %`);
    const p2 = v.lang === 'en' ? pct(f).replace(',', '.') : pct(f);
    const p1 = v.lang === 'en' ? pct(1 - f).replace(',', '.') : pct(1 - f);
    label(v, `SN2 ${p2}`, rightR.x + 18, ry + 31, { size: 11.5, color: v.th.series[0], weight: 600 });
    label(v, `SN1 ${p1}`, rightR.x + 14 + w - 4, ry + 31, { size: 11.5, color: v.th.series[4], weight: 600, align: 'right' });
    ry += 46;
  }
  const verdict = v.tr(res.path === 'SN2' ? 'fxVerdict2' : 'fxVerdict1');
  label(v, verdict, rightR.x + 14, ry + 8, { size: 14, weight: 700, color: res.path === 'SN2' ? v.th.series[0] : v.th.series[4] });
  ry += 22;
  label(v, equationText(substitutionEquation(s.substrate, s.lg, s.nu)), rightR.x + 14, ry + 8, { size: 12.5 });
  ry += 18;
  label(v, `${v.tr('product')}: ${loc(v, substitutionProduct(s.substrate, s.nu))}`, rightR.x + 14, ry + 8, { size: 12.5, color: v.th.muted });
  ry += 24;
  if (s.selected !== null) {
    paragraph(v, v.tr(s.selected === 2 ? 'fxExplain2' : 'fxExplain1'), rightR.x + 14, ry, rightR.w - 28, { size: 12, maxLines: 6 });
    return;
  }
  for (const reason of factorReasons(s.substrate, s.lg, s.nu, s.solvent)) {
    if (ry + 30 > rightR.y + rightR.h) break;
    label(v, '•', rightR.x + 16, ry + 8, { size: 12 });
    ry += paragraph(v, loc(v, reason), rightR.x + 28, ry, rightR.w - 42, { size: 11.5, maxLines: narrow ? 3 : 3 }) + 4;
  }
  if (s.substrate === 'tert' && s.nu !== 'H2O' && ry + 30 < rightR.y + rightR.h) {
    paragraph(v, v.tr('fxElim'), rightR.x + 14, ry + 2, rightR.w - 28, { size: 11.5, color: v.th.series[1], maxLines: 2 });
  }
}

/** Hochgestellte Ziffern für Zehnerpotenzen (subText kennt nur Tiefstellung). */
function superscript(s: string): string {
  const map: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '−': '⁻' };
  return [...s].map((c) => map[c] ?? c).join('');
}
