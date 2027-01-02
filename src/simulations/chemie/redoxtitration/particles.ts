/**
 * Ansicht „Teilchen“: Lupe in den Kolben. 30 Teilchen der Probe; die Maßlösung
 * im gleichen Maßstab. Elektronen springen vom Reduktionsmittel zum
 * Oxidationsmittel; daneben Zähltabelle und Teilgleichungen.
 */

import { formatNumber, seededRandom, subText, withAlpha } from '../../../sim-core';
import { drawSphere, drawSphereShadow, labelColorOn, mixColor } from '../../../sim-core/chem';
import { electronsPerAnalyte, electronsPerTitrant, equivalenceVolume, LENS_ANALYTE, particleCounts, productFormulas, type TitrationSystem } from './model';
import { card, fmtFormula, linesCard, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

export interface ParticleSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  system: TitrationSystem;
  v: number;
  time: number;
  hide: boolean;
  adv: boolean;
}

interface Placed {
  x: number;
  y: number;
  kind: 'aLeft' | 'aDone' | 'tEx' | 'tDone';
}

/** Feste Plätze in der Lupe (Polarkoordinaten, gemischt nach Nummer). */
function slots(n: number, seed: number): { r: number; a: number }[] {
  const rnd = seededRandom(seed);
  const out: { r: number; a: number }[] = [];
  // gleichmäßig auf Ringen, dann leicht verschoben
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt((i + 0.5) / n) * 0.86;
    out.push({ r: Math.min(0.88, r + (rnd() - 0.5) * 0.05), a: i * golden + (rnd() - 0.5) * 0.3 });
  }
  return out;
}

export function drawParticleScene(g: CanvasRenderingContext2D, o: ParticleSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const lang = o.lang;
  const fmt = (x: number, d: number) => formatNumber(x, lang, { decimals: d });
  const s = o.system;
  const pc = particleCounts(s, o.v);
  const prod = productFormulas(s);

  const lensBox: Box = o.narrow ? { x: o.box.x, y: o.box.y, w: o.box.w, h: o.box.h * 0.52 } : { x: o.box.x, y: o.box.y, w: o.box.w * 0.58, h: o.box.h };
  const side: Box = o.narrow
    ? { x: o.box.x, y: lensBox.y + lensBox.h + 10, w: o.box.w, h: o.box.h - lensBox.h - 10 }
    : { x: lensBox.x + lensBox.w + 12, y: o.box.y, w: o.box.w - lensBox.w - 12, h: o.box.h };

  card(g, t, lensBox);
  const cx = lensBox.x + lensBox.w / 2;
  const cy = lensBox.y + lensBox.h / 2 + 10;
  const R = Math.min(lensBox.w, lensBox.h - 44) / 2 - 10;
  subText(g, de ? `Lupe: ${fmt(o.v, 2)} mL Maßlösung zugegeben` : `Lens: ${fmt(o.v, 2)} mL titrant added`, lensBox.x + 14, lensBox.y + 22, {
    size: o.narrow ? 12.5 : 14,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
  });

  // Lupe
  g.save();
  g.fillStyle = withAlpha(mixColor(t.bg, t.series[5]!, 0.25), t.dark ? 0.35 : 0.5);
  g.strokeStyle = withAlpha(t.axis, 0.7);
  g.lineWidth = 3;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();

  // Teilchen platzieren: Probe auf festen Plätzen, Maßlösung dazwischen
  const aSlots = slots(LENS_ANALYTE, 11);
  const nT = pc.titrantDone + pc.titrantExcess;
  const tSlots = slots(Math.max(1, nT), 97).map((p) => ({ r: Math.min(0.9, p.r * 0.94 + 0.03), a: p.a + 0.17 }));
  const placed: Placed[] = [];
  const wob = (i: number) => ({ dx: Math.sin(o.time * 0.9 + i * 1.7) * R * 0.012, dy: Math.cos(o.time * 0.8 + i * 2.3) * R * 0.012 });
  const at = (p: { r: number; a: number }, i: number) => {
    const w = wob(i);
    return { x: cx + Math.cos(p.a) * p.r * R + w.dx, y: cy + Math.sin(p.a) * p.r * R + w.dy };
  };
  for (let i = 0; i < LENS_ANALYTE; i++) placed.push({ ...at(aSlots[i]!, i), kind: i < pc.analyteDone ? 'aDone' : 'aLeft' });
  for (let i = 0; i < nT; i++) placed.push({ ...at(tSlots[i]!, 100 + i), kind: i < pc.titrantDone ? 'tDone' : 'tEx' });

  const pr = Math.max(9, Math.min(17, R * 0.075));
  const aCol = analyteIsReductant(s) ? rc.red : rc.ox;
  const tCol = analyteIsReductant(s) ? rc.ox : rc.red;
  const colors = {
    aLeft: aCol,
    aDone: mixColor(aCol, t.bg, 0.55),
    tEx: tCol,
    tDone: mixColor(tCol, t.bg, 0.55),
  };
  const labels = {
    aLeft: fmtFormula(s.analyte.formula),
    aDone: fmtFormula(prod.analyte),
    tEx: fmtFormula(s.titrant.formula),
    tDone: fmtFormula(prod.titrant),
  };

  // Elektronen der zuletzt umgesetzten Gruppe: von den Probenteilchen zum Teilchen der Maßlösung
  if (pc.titrantDone > 0 && pc.analyteLeft > 0) {
    const tIdx = pc.titrantDone - 1;
    const target = placed[LENS_ANALYTE + tIdx]!;
    const per = Math.round(s.ratio[0] / s.ratio[1]);
    const from = Math.max(0, pc.analyteDone - Math.max(1, per));
    for (let i = from; i < pc.analyteDone; i++) {
      const a = placed[i]!;
      const ph = (o.time * 0.6 + i * 0.13) % 1;
      // Elektronen fließen vom Reduktionsmittel zum Oxidationsmittel
      const [p0, p1] = analyteIsReductant(s) ? [a, target] : [target, a];
      g.save();
      g.strokeStyle = withAlpha(rc.electron, 0.35);
      g.setLineDash([3, 4]);
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(target.x, target.y);
      g.stroke();
      g.restore();
      const k = electronsPerAnalyte(s);
      for (let e = 0; e < Math.max(1, Math.round(k)); e++) {
        const f = (ph + e * 0.18) % 1;
        drawSphere(g, p0.x + (p1.x - p0.x) * f, p0.y + (p1.y - p0.y) * f, Math.max(2.8, pr * 0.24), rc.electron, { dark: t.dark });
      }
    }
  }

  for (const p of placed) {
    const col = colors[p.kind];
    const big = p.kind === 'tEx' || p.kind === 'tDone' ? pr * 1.12 : pr;
    drawSphereShadow(g, p.x, p.y, big, t.dark);
    drawSphere(g, p.x, p.y, big, col, { dark: t.dark });
    const lab = labels[p.kind];
    const size = Math.max(7, Math.min(10.5, (big * 1.9) / Math.max(2.5, lab.length * 0.55)));
    const lc = labelColorOn(col, t);
    subText(g, lab, p.x, p.y + size * 0.35, { size, family: t.font, weight: 700, color: lc, ...(lc === '#ffffff' ? { halo: withAlpha(mixColor(col, '#000000', 0.55), 0.6), haloWidth: 2 } : {}) });
  }

  // Legende unter der Lupe
  const legY = lensBox.y + lensBox.h - 12;
  if (!o.narrow || lensBox.w > 330) {
    const items: [keyof typeof colors, string][] = [
      ['aLeft', labels.aLeft],
      ['aDone', labels.aDone],
      ['tEx', labels.tEx],
      ['tDone', labels.tDone],
    ];
    const step = Math.min(110, (lensBox.w - 28) / items.length);
    items.forEach(([k, lab], i) => {
      const x = lensBox.x + 20 + i * step;
      drawSphere(g, x, legY - 4, 5.5, colors[k], { dark: t.dark });
      subText(g, lab, x + 9, legY, { size: 11, family: t.font, color: t.text, align: 'left' });
    });
  }

  drawParticleSide(g, o, side, pc);
}

function drawParticleSide(g: CanvasRenderingContext2D, o: ParticleSceneOptions, side: Box, pc: ReturnType<typeof particleCounts>): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const lang = o.lang;
  const s = o.system;
  const prod = productFormulas(s);
  const zA = electronsPerAnalyte(s);
  const zT = electronsPerTitrant(s);
  const gap = 10;
  // Elektronenzeile: passt sie nicht in eine Zeile, steht sie auf zwei (Umbruch am „=“)
  const zAt0 = formatNumber(zA, lang, { decimals: zA % 1 ? 1 : 0 });
  const given = analyteIsReductant(s) ? `${pc.analyteDone} · ${zAt0}` : `${pc.titrantDone} · ${zT}`;
  const taken = analyteIsReductant(s) ? `${pc.titrantDone} · ${zT}` : `${pc.analyteDone} · ${zAt0}`;
  const eLine = de ? `Elektronen: ${given} abgegeben = ${taken} aufgenommen` : `Electrons: ${given} given = ${taken} taken`;
  g.save();
  g.font = `700 11.5px ${t.font}`;
  const eLines = g.measureText(eLine).width > side.w - 30 ? [eLine.slice(0, eLine.indexOf(' = ') + 2), eLine.slice(eLine.indexOf(' = ') + 3)] : [eLine];
  g.restore();
  // Mindesthöhe: Titel, vier Zeilen zu je 18 px, Elektronenzeile(n)
  const h1 = Math.max(128 + 14 * eLines.length, Math.min(o.narrow ? 132 : 168, side.h * 0.42));
  const r1: Box = { x: side.x, y: side.y, w: side.w, h: h1 };
  const r2: Box = { x: side.x, y: r1.y + h1 + gap, w: side.w, h: side.y + side.h - (r1.y + h1 + gap) };

  // Zähltabelle
  card(g, t, r1, rc.electron);
  subText(g, de ? 'Teilchen in der Lupe' : 'Particles in the lens', r1.x + 18, r1.y + 20, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  const aCol = analyteIsReductant(s) ? rc.red : rc.ox;
  const tCol = analyteIsReductant(s) ? rc.ox : rc.red;
  const rows: [string, number, string][] = [
    [fmtFormula(s.analyte.formula), pc.analyteLeft, aCol],
    [fmtFormula(prod.analyte), pc.analyteDone, mixColor(aCol, t.bg, 0.3)],
    [fmtFormula(s.titrant.formula), pc.titrantExcess, tCol],
    [fmtFormula(prod.titrant), pc.titrantDone, mixColor(tCol, t.bg, 0.3)],
  ];
  const rowH = Math.min(24, (r1.h - 52 - 14 * eLines.length) / rows.length);
  const colW = r1.w - 36;
  rows.forEach(([lab, n, col], i) => {
    const y = r1.y + 40 + i * rowH;
    subText(g, lab, r1.x + 18, y + rowH * 0.6, { size: 12.5, family: t.font, weight: 700, color: col, align: 'left' });
    const barX = r1.x + 18 + Math.min(110, colW * 0.36);
    const barW = r1.x + r1.w - 52 - barX;
    g.save();
    g.fillStyle = withAlpha(col, 0.75);
    g.fillRect(barX, y + rowH * 0.2, (barW * Math.min(n, 30)) / 30, rowH * 0.55);
    g.restore();
    subText(g, String(n), r1.x + r1.w - 18, y + rowH * 0.6, { size: 12.5, family: t.font, weight: 700, color: t.text, align: 'right' });
  });
  // Das Elektronenverhältnis ist in der Aufgabe die gesuchte Lösung
  if (!o.hide) eLines.forEach((line, k) => subText(g, line, r1.x + 18, r1.y + r1.h - 12 - (eLines.length - 1 - k) * 14, { size: 11.5, family: t.font, weight: 700, color: rc.electron, align: 'left' }));

  // Teilgleichungen und Deutung
  const lines: CardLine[] = [];
  const half = HALF[s.id];
  if (o.hide) {
    lines.push({ text: de ? 'Teilgleichungen verdeckt – erst selbst aufstellen.' : 'Half-equations hidden – write them yourself first.', head: true });
  } else {
    lines.push({ text: 'Oxidation', head: true }, { text: half.ox, color: rc.red });
    lines.push({ text: de ? 'Reduktion' : 'Reduction', head: true }, { text: half.red, color: rc.ox });
  }
  const vEq = equivalenceVolume(s);
  const where =
    o.v < vEq * 0.98
      ? de
        ? `Vor dem Äquivalenzpunkt: Jedes zugegebene ${fmtFormula(s.titrant.formula)} reagiert sofort; es bleibt keins übrig.`
        : `Before the equivalence point: each ${fmtFormula(s.titrant.formula)} added reacts at once; none is left over.`
      : o.v <= vEq * 1.02
        ? de
          ? 'Am Äquivalenzpunkt: Die Probe ist umgesetzt, die Maßlösung noch nicht im Überschuss.'
          : 'At the equivalence point: the sample has reacted, the titrant is not yet in excess.'
        : de
          ? `Nach dem Äquivalenzpunkt: ${fmtFormula(s.titrant.formula)} findet keinen Partner mehr und bleibt übrig.`
          : `After the equivalence point: ${fmtFormula(s.titrant.formula)} finds no partner and is left over.`;
  lines.push({ text: where, bold: true });
  if (o.adv) lines.push({ text: de ? 'H⁺ und H₂O sind in der Lupe nicht gezeichnet.' : 'H⁺ and H₂O are not drawn in the lens.', head: true });
  linesCard(g, t, r2, de ? 'Teilgleichungen' : 'Half-equations', lines, rc.unknown, o.narrow ? 12 : 13);
}

/** Ist die Probe das Reduktionsmittel? (Nur bei der Iodometrie wird ein Oxidationsmittel titriert.) */
export function analyteIsReductant(s: TitrationSystem): boolean {
  return s.id !== 'i2-s2o3';
}

/** Teilgleichungen je System (Unicode). */
const HALF: Record<TitrationSystem['id'], { ox: string; red: string }> = {
  'fe-mno4': { ox: 'Fe²⁺ → Fe³⁺ + e⁻   | · 5', red: 'MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O' },
  'fe-ce': { ox: 'Fe²⁺ → Fe³⁺ + e⁻', red: 'Ce⁴⁺ + e⁻ → Ce³⁺' },
  'fe-cr': { ox: 'Fe²⁺ → Fe³⁺ + e⁻   | · 6', red: 'Cr₂O₇²⁻ + 14 H⁺ + 6 e⁻ → 2 Cr³⁺ + 7 H₂O' },
  'ox-mno4': { ox: 'H₂C₂O₄ → 2 CO₂ + 2 H⁺ + 2 e⁻   | · 5', red: 'MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O   | · 2' },
  'h2o2-mno4': { ox: 'H₂O₂ → O₂ + 2 H⁺ + 2 e⁻   | · 5', red: 'MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O   | · 2' },
  'vitc-i2': { ox: 'C₆H₈O₆ → C₆H₆O₆ + 2 H⁺ + 2 e⁻', red: 'I₂ + 2 e⁻ → 2 I⁻' },
  'i2-s2o3': { ox: '2 S₂O₃²⁻ → S₄O₆²⁻ + 2 e⁻', red: 'I₂ + 2 e⁻ → 2 I⁻' },
};
