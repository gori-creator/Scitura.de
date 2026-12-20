/**
 * Ansicht „Konkurrenz“: Teilchen in Lösung (Ethen, Br₂, Bromonium-Ionen,
 * Br⁻, Cl⁻, Na⁺, Produkte; Wasser nur angedeutet). Rechts die gezählten
 * Produkte, die Anteile aus dem Konkurrenzmodell und die Zeile
 * „1,2-Dichlorethan: 0“ als Beleg für den Mechanismus in zwei Schritten.
 */
import { offscreenCanvas, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawMolecule, drawSmallCharge, fitMolecule, moleculeById, type Molecule } from '../../../sim-core/chem';
import { card, cardTitle, diatomic, ethane12, haloniumIon, hbar, ion, label, loc, paragraph, type View } from './common';
import { COMPETITION_FORMULA, COMPETITION_PRODUCT, competitionShares, type Nucleophile } from './model';
import { P_RADIUS, type CompetitionReactor, type PKind } from './particles';

export interface CompetitionView {
  reactor: CompetitionReactor;
  nacl: number;
  numbers: boolean;
  simple: boolean;
}

function particleMolecule(kind: PKind): Molecule {
  switch (kind) {
    case 'E':
      return moleculeById('ethene')!;
    case 'B':
      return diatomic('Br2');
    case 'I':
      return haloniumIon('Br');
    case 'Br':
      return ion('Br-');
    case 'Cl':
      return ion('Cl-');
    case 'Na':
      return ion('Na+');
    case 'PBr':
      return ethane12('Br', 'Br');
    case 'PCl':
      return ethane12('Br', 'Cl');
    case 'POH':
      return ethane12('Br', 'O');
    case 'H':
      return moleculeById('oxonium')!;
  }
}

const sprites = new Map<string, { canvas: HTMLCanvasElement; size: number }>();

function sprite(v: View, kind: PKind, px: number): { canvas: HTMLCanvasElement; size: number } {
  const key = `${kind}|${Math.round(px)}|${v.th.dark ? 1 : 0}|${v.dpr}`;
  let hit = sprites.get(key);
  if (!hit) {
    if (sprites.size > 60) sprites.clear();
    const size = Math.ceil(px * 2 + 6);
    const { canvas, g } = offscreenCanvas(size, size, v.dpr);
    const mol = particleMolecule(kind);
    const bond = fitMolecule(mol, 'ballstick', size - 4, size - 4, 40);
    drawMolecule(g, mol, { style: 'ballstick', cx: size / 2, cy: size / 2, bond, colors: v.colors, theme: v.th });
    const charge = kind === 'Br' || kind === 'Cl' ? -1 : kind === 'Na' || kind === 'I' || kind === 'H' ? 1 : 0;
    if (charge !== 0) {
      const radius = Math.max(3, size * 0.17);
      drawSmallCharge(g, size - radius - 1, radius + 1, radius, charge, v.th);
    }
    hit = { canvas, size };
    sprites.set(key, hit);
  }
  return hit;
}

export const KIND_LABEL: Record<PKind, string> = {
  E: 'C_{2}H_{4}',
  B: 'Br_{2}',
  I: 'C_{2}H_{4}Br⁺',
  Br: 'Br⁻',
  Cl: 'Cl⁻',
  Na: 'Na⁺',
  PBr: 'C_{2}H_{4}Br_{2}',
  PCl: 'C_{2}H_{4}BrCl',
  POH: 'C_{2}H_{4}BrOH',
  H: 'H_{3}O⁺',
};

/** Kasten mit Teilchen; gibt das Rechteck zurück. */
function drawBox(v: View, r: Rect, s: CompetitionView): Rect {
  const g = v.g;
  const re = s.reactor;
  const scale = Math.min(r.w, r.h / re.aspect);
  const bw = scale;
  const bh = scale * re.aspect;
  const bx = r.x + (r.w - bw) / 2;
  const by = r.y + (r.h - bh) / 2;
  g.save();
  roundRect(g, bx, by, bw, bh, 10);
  g.fillStyle = v.th.dark ? '#0e1622' : '#f2f7fb';
  g.fill();
  // Bromfarbe der Lösung nimmt mit dem Verbrauch ab
  const n0 = Math.max(1, re.count('B') + re.counts.add);
  g.fillStyle = withAlpha(v.th.series[1]!, 0.16 * (re.count('B') / n0));
  g.fill();
  g.clip();
  // Wasser angedeutet (feste Punkte)
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.22 : 0.16);
  for (let i = 0; i < 160; i++) {
    const x = bx + ((i * 97) % 101) / 101 * bw;
    const y = by + ((i * 53) % 89) / 89 * bh;
    g.beginPath();
    g.arc(x, y, 1.6, 0, Math.PI * 2);
    g.fill();
  }
  for (const p of re.particles) {
    const px = P_RADIUS[p.kind] * bw;
    const sp = sprite(v, p.kind, px);
    const x = bx + p.x * bw;
    const y = by + p.y * bw;
    if (p.age < 0.5) {
      g.fillStyle = withAlpha(v.th.series[3]!, 0.35 * (1 - p.age / 0.5));
      g.beginPath();
      g.arc(x, y, px * 1.8, 0, Math.PI * 2);
      g.fill();
    }
    if (p.kind === 'I') {
      g.strokeStyle = v.th.series[1]!;
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(x, y, px * 1.25, 0, Math.PI * 2);
      g.stroke();
    }
    g.drawImage(sp.canvas, x - sp.size / 2, y - sp.size / 2, sp.size, sp.size);
  }
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.lineWidth = 1.2;
  roundRect(g, bx, by, bw, bh, 10);
  g.stroke();
  g.restore();
  return { x: bx, y: by, w: bw, h: bh };
}

export function drawCompetition(v: View, r: Rect, s: CompetitionView): void {
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const re = s.reactor;
  const sideW = narrow ? r.w : Math.max(280, r.w * 0.37);
  const mainR: Rect = narrow ? { x: r.x, y: r.y, w: r.w, h: r.h * 0.5 } : { x: r.x, y: r.y, w: r.w - sideW - 12, h: r.h };
  const sideR: Rect = narrow ? { x: r.x, y: r.y + mainR.h + 10, w: r.w, h: r.h - mainR.h - 10 } : { x: r.x + r.w - sideW, y: r.y, w: sideW, h: r.h };

  card(v, mainR);
  const y = cardTitle(v, mainR, v.tr('compTitle', { c: v.fmt.num(s.nacl, 1) }), v.th.series[0]);
  const legendH = narrow ? 58 : 40;
  drawBox(v, { x: mainR.x + 10, y: y + 2, w: mainR.w - 20, h: mainR.y + mainR.h - y - legendH - 10 }, s);
  // Legende mit kleinen Teilchenbildern
  const kinds: PKind[] = ['E', 'B', 'I', 'Br', 'Cl', 'Na', 'PBr', 'PCl', 'POH'];
  let lx = mainR.x + 14;
  let ly = mainR.y + mainR.h - legendH + 8;
  for (const k of kinds) {
    if (s.nacl === 0 && (k === 'Cl' || k === 'Na' || k === 'PCl')) continue;
    const text = KIND_LABEL[k];
    const w = 22 + text.length * 6.2;
    if (lx + w > mainR.x + mainR.w - 10) {
      lx = mainR.x + 14;
      ly += 18;
    }
    const sp = sprite(v, k, 8);
    v.g.drawImage(sp.canvas, lx, ly - sp.size / 2, sp.size, sp.size);
    label(v, text, lx + sp.size + 2, ly, { size: 11 });
    lx += w + 6;
  }


  // Seitenkarte
  card(v, sideR);
  let sy = cardTitle(v, sideR, v.tr('compCounted'), v.th.series[3]);
  const sh = re.shares();
  const nucs: Nucleophile[] = ['Br', 'Cl', 'H2O'];
  const color: Record<Nucleophile, string> = { Br: v.th.series[1]!, Cl: v.th.series[2]!, H2O: v.th.series[0]! };
  const counted: Record<Nucleophile, number> = { Br: re.counts.PBr, Cl: re.counts.PCl, H2O: re.counts.POH };
  const shareOf: Record<Nucleophile, number> = { Br: sh.PBr, Cl: sh.PCl, H2O: sh.POH };
  const nameW = Math.min(170, sideR.w * 0.52);
  for (const nu of nucs) {
    label(v, loc(v, COMPETITION_PRODUCT[nu]), sideR.x + 14, sy + 8, { size: 12.5, weight: 600 });
    label(v, COMPETITION_FORMULA[nu], sideR.x + sideR.w - 14, sy + 8, { size: 11.5, align: 'right', color: v.th.muted });
    sy += 18;
    hbar(v, sideR.x + 14, sy, sideR.w - 28, 12, shareOf[nu], color[nu], { value: `${counted[nu]}` });
    sy += 20;
  }
  // die streng verbotene Zeile
  label(v, v.tr('dichloro'), sideR.x + 14, sy + 8, { size: 12.5, weight: 600 });
  label(v, 'ClCH_{2}CH_{2}Cl', sideR.x + sideR.w - 14, sy + 8, { size: 11.5, align: 'right', color: v.th.muted });
  sy += 18;
  hbar(v, sideR.x + 14, sy, sideR.w - 28, 12, 0, v.th.muted, { value: '0' });
  sy += 22;
  sy += paragraph(v, v.tr('dichloroWhy'), sideR.x + 14, sy, sideR.w - 28, { size: 12, maxLines: 4 }) + 8;
  if (!s.simple && s.numbers && sy + 70 < sideR.y + sideR.h) {
    label(v, v.tr('compModel'), sideR.x + 14, sy + 8, { size: 12.5, weight: 650 });
    sy += 20;
    // effektive Bromid-Konzentration: im Modell 0,05 mol/L (aus dem ersten Schritt)
    const model = competitionShares(s.nacl, 0.05, re.water);
    for (const nu of nucs) {
      if (sy + 16 > sideR.y + sideR.h - 4) break;
      hbar(v, sideR.x + 14, sy, sideR.w - 28, 11, model[nu], withAlpha(color[nu], 0.7), { name: loc(v, COMPETITION_PRODUCT[nu]), nameW, value: `${v.fmt.num(model[nu] * 100, 1)} %` });
      sy += 17;
    }
    if (sy + 30 < sideR.y + sideR.h) paragraph(v, v.tr('compModelNote'), sideR.x + 14, sy + 2, sideR.w - 28, { size: 11, color: v.th.muted, maxLines: 3 });
  }
}
