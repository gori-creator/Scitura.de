/**
 * Ansicht „Kettenreaktion“: Teilchen im Gasraum mit Lampe (Teilchen-Ebene),
 * Zähler für Lichtquanten, Kettenschritte und Produkte, Kettenlänge, und das
 * Konzentrations-Zeit-Diagramm aus dem Mechanismus (Symbol-Ebene), gekoppelt
 * an dieselbe Lampe.
 */
import { offscreenCanvas, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawLabLamp, drawLightCone, drawMolecule, fitMolecule, labLampGeometry, lightColor, mixColor, moleculeById, type Molecule } from '../../../sim-core/chem';
import { card, cardTitle, formulaSub, halogenMolecule, hbar, L, label, legend, loc, measure, miniPlot, plate, paragraph, pill, type View } from './common';
import { chainAdvance, chainInitial, KIN, type ChainState, type Halogen } from './model';
import { isRadicalKind, P_KINDS, P_RADIUS, type PKind, type Reactor } from './reactor';

export interface ChainView {
  x: Halogen;
  reactor: Reactor;
  /** Verlauf der Kinetik (Stützstellen) */
  history: readonly ChainState[];
  kin: ChainState;
  light: number;
  program: 'an' | 'aus' | 'blitz';
  experiment: 'mix' | 'ch4' | 'pre';
  simple: boolean;
  numbers: boolean;
  /** Mehrfachsubstitution eingeschaltet (für die Vorschau) */
  multi: boolean;
  /** Zeitfenster des Diagramms in s */
  window: number;
}

function particleMolecule(kind: PKind, x: Halogen): Molecule {
  switch (kind) {
    case 'CH4':
      return moleculeById('methane')!;
    case 'CH3':
      return moleculeById('methyl-radical')!;
    case 'C2H6':
      return moleculeById('ethane')!;
    default:
      return halogenMolecule(kind, x);
  }
}

const sprites = new Map<string, { canvas: HTMLCanvasElement; size: number }>();

/** Molekül als Kugel-Stab-Bild (zwischengespeichert, viele Teilchen je Bild). */
function sprite(v: View, kind: PKind, x: Halogen, px: number): { canvas: HTMLCanvasElement; size: number } {
  const key = `${kind}|${x}|${Math.round(px)}|${v.th.dark ? 1 : 0}|${v.dpr}`;
  let hit = sprites.get(key);
  if (!hit) {
    if (sprites.size > 80) sprites.clear();
    const size = Math.ceil(px * 2 + 6);
    const { canvas, g } = offscreenCanvas(size, size, v.dpr);
    const mol = particleMolecule(kind, x);
    const bond = fitMolecule(mol, 'ballstick', size - 4, size - 4, 40);
    drawMolecule(g, mol, { style: 'ballstick', cx: size / 2, cy: size / 2, bond, colors: v.colors, theme: v.th, radicalColor: v.th.series[1] });
    hit = { canvas, size };
    sprites.set(key, hit);
  }
  return hit;
}

export const KIND_LABEL: Record<PKind, string> = {
  CH4: 'CH4',
  X2: 'X2',
  X: 'X·',
  CH3: 'CH3·',
  HX: 'HX',
  CH3X: 'CH3X',
  CH2X: 'CH2X·',
  CH2X2: 'CH2X2',
  C2H6: 'C2H6',
};

/** Gasraum mit Teilchen, Lampe und Lichtkegel. Gibt das Rechteck des Kastens zurück. */
export function drawReactorBox(v: View, r: Rect, s: ChainView): Rect {
  const g = v.g;
  const lampW = Math.min(130, r.w * 0.23);
  const box: Rect = { x: r.x, y: r.y, w: r.w - lampW - 6, h: r.h };
  const aspect = s.reactor.aspect;
  // Kasten auf das Seitenverhältnis des Reaktors bringen
  const scale = Math.min(box.w, box.h / aspect);
  const bw = scale;
  const bh = scale * aspect;
  const bx = box.x + (box.w - bw) / 2;
  const by = box.y + (box.h - bh) / 2;
  // Gasfarbe: Halogen (gelbgrün Cl, rotbraun Br, violett I, blass F), schwindet mit dem Verbrauch
  const n0 = Math.max(1, s.reactor.particles.length);
  const share = s.reactor.count('X2') / n0;
  const gasBase = s.x === 'Cl' ? mixColor(v.th.series[2]!, v.th.series[3]!, 0.55) : s.x === 'Br' ? mixColor(v.th.series[1]!, v.th.series[3]!, 0.55) : s.x === 'I' ? v.th.series[4]! : mixColor(v.th.series[3]!, '#ffffff', 0.5);
  g.save();
  roundRect(g, bx, by, bw, bh, 10);
  g.fillStyle = v.th.dark ? '#0d131c' : '#f7f9fc';
  g.fill();
  g.fillStyle = withAlpha(gasBase, Math.min(0.35, share * 0.55));
  g.fill();
  g.clip();
  // Licht von rechts
  const lampY = by + bh * 0.62 + Math.min(70, lampW);
  // Lampe so groß und so weit links, dass das Foto ganz in der Lampenspalte bleibt
  let lampH = Math.min(bh * 0.6, lampW * 1.3);
  const wanted = labLampGeometry({ x: 0, y: lampY, h: lampH }).size * 3.2;
  if (wanted > lampW + 10) lampH *= (lampW + 10) / wanted;
  const photoH = labLampGeometry({ x: 0, y: lampY, h: lampH }).size * 3.2;
  const lampX = Math.min(bx + bw + lampW * 0.5, r.x + r.w - photoH * 0.7);
  const geo = labLampGeometry({ x: lampX, y: lampY, h: lampH });
  if (s.light > 0) {
    drawLightCone(g, { x: geo.mouthX, y: geo.mouthY, angle: Math.PI, length: bw * 1.1, spread: 0.32, width: geo.size * 0.8, intensity: s.light * 0.8, theme: v.th });
  }
  // Teilchen
  const px = (u: number) => bx + u * bw;
  const py = (u: number) => by + u * bw;
  for (const p of s.reactor.particles) {
    const rr = P_RADIUS[p.kind] * bw;
    const sp = sprite(v, p.kind, s.x, rr * 1.35);
    g.save();
    g.translate(px(p.x), py(p.y));
    if (isRadicalKind(p.kind)) {
      // Radikale hervorgehoben: Ring
      g.strokeStyle = v.th.series[1]!;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, 0, rr * 1.45, 0, Math.PI * 2);
      g.stroke();
    }
    if (p.fresh < 0.6) {
      g.fillStyle = withAlpha(v.th.series[3]!, 0.35 * (1 - p.fresh / 0.6));
      g.beginPath();
      g.arc(0, 0, rr * 2.2, 0, Math.PI * 2);
      g.fill();
    }
    g.rotate(p.angle);
    g.drawImage(sp.canvas, -sp.size / 2, -sp.size / 2, sp.size, sp.size);
    g.restore();
  }
  // Ereignisse: Startschritt als Lichtblitz
  for (const e of s.reactor.events) {
    if (e.kind !== 'start' || e.age > 1) continue;
    const k = 1 - e.age;
    g.strokeStyle = withAlpha(lightColor(v.th), k);
    g.lineWidth = 3;
    g.beginPath();
    g.arc(px(e.x), py(e.y), 10 + e.age * 40, 0, Math.PI * 2);
    g.stroke();
    label(v, 'hν', px(e.x) + 12, py(e.y) - 16, { size: 13, weight: 700, color: v.th.series[3], halo: true });
  }
  g.restore();
  g.save();
  g.strokeStyle = v.th.axis;
  g.lineWidth = 2;
  roundRect(g, bx, by, bw, bh, 10);
  g.stroke();
  g.restore();
  // Lampe: Foto oder Zeichnung
  const img = v.image('lampe');
  if (img) {
    const h = geo.size * 3.2;
    g.save();
    if (s.light <= 0) g.globalAlpha = 0.92;
    g.drawImage(img, lampX - h * 0.3, lampY - h, h, h);
    g.restore();
    if (s.light > 0) {
      g.fillStyle = withAlpha(lightColor(v.th), 0.7 * s.light);
      g.beginPath();
      g.ellipse(geo.mouthX, geo.mouthY, Math.max(0, geo.size * 0.16), Math.max(0, geo.size * 0.42), 0, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    drawLabLamp(g, { x: lampX, y: lampY, h: lampH, theme: v.th, on: s.light });
  }
  v.hit('lamp', { x: lampX - geo.size, y: geo.headY - geo.size, w: geo.size * 2, h: lampY - geo.headY + geo.size }, v.tr('lampTap'));
  return { x: bx, y: by, w: bw, h: bh };
}

/** Zähler: Lichtquanten, Kettenschritte, Produkte, Kettenlänge. */
function drawCounters(v: View, r: Rect, s: ChainView): number {
  const re = s.reactor;
  const rows: [string, string, string][] = [
    [v.tr('cPhotons'), String(re.photons), v.th.series[3]!],
    [v.tr('cChain'), String(re.chain1 + re.chain2), v.th.series[0]!],
    [v.tr('cProducts'), String(re.products()), v.th.series[2]!],
    [v.tr('cTerm'), String(re.terms), v.th.series[1]!],
  ];
  if (s.experiment === 'ch4') rows[0] = [v.tr('cPassed'), String(re.passed), v.th.series[3]!];
  const colW = r.w / 2;
  v.g.save();
  v.g.font = `400 11.5px ${v.th.font}`;
  const tooWide = rows.some(([name]) => v.g.measureText(name).width > colW - 18);
  v.g.restore();
  if (tooWide) {
    // Zu schmal für zwei Spalten: eine Liste „Wert Name“, je Zeile 21 px (gleiche Gesamthöhe)
    rows.forEach(([name, val, color], i) => {
      const cy = r.y + i * 21;
      v.g.fillStyle = color;
      roundRect(v.g, r.x, cy + 3, 4, 16, 2);
      v.g.fill();
      label(v, val, r.x + 12, cy + 11, { size: 14, weight: 700 });
      label(v, name, r.x + 48, cy + 11, { size: 11.5, color: v.th.muted });
    });
  } else {
    rows.forEach(([name, val, color], i) => {
      const cx = r.x + (i % 2) * colW;
      const cy = r.y + Math.floor(i / 2) * 40;
      v.g.fillStyle = color;
      roundRect(v.g, cx, cy + 4, 4, 30, 2);
      v.g.fill();
      label(v, val, cx + 12, cy + 13, { size: 19, weight: 700 });
      label(v, name, cx + 12, cy + 31, { size: 11.5, color: v.th.muted });
    });
  }
  const y = r.y + 94;
  const len = re.chainLength();
  label(v, v.tr('chainLen', { n: re.photons > 0 ? v.fmt.num(len, 1) : '–' }), r.x, y + 8, { size: 13, weight: 600 });
  return 122;
}

/** Teilchenzahlen je Sorte als kleine Balken. */
function drawSpeciesBars(v: View, r: Rect, s: ChainView): void {
  const re = s.reactor;
  const kinds = P_KINDS.filter((k) => k !== 'CH2X' || re.count('CH2X') > 0);
  const max = Math.max(1, ...kinds.map((k) => re.count(k)));
  const rowH = Math.min(18, (r.h - 4) / kinds.length);
  const barH = Math.max(6, rowH - 7);
  kinds.forEach((k, i) => {
    const color = isRadicalKind(k) ? v.th.series[1]! : k === 'CH4' ? v.th.series[0]! : k === 'X2' ? v.th.series[3]! : k === 'HX' ? v.th.series[5]! : v.th.series[2]!;
    hbar(v, r.x, r.y + i * rowH + 2, r.w, barH, re.count(k) / max, color, { name: formulaSub(KIND_LABEL[k], s.x), value: String(re.count(k)), nameW: 64 });
  });
}

/** Konzentrations-Zeit-Diagramm (Modellwerte). */
function drawKinetics(v: View, r: Rect, s: ChainView): void {
  const t0 = Math.max(0, s.kin.t - s.window);
  const pts = (idx: number, scale = 1) => s.history.filter((h) => h.t >= t0).map((h) => [h.t - t0, h.c[idx]! * scale] as [number, number]);
  const radScale = 100;
  const series = [
    { points: pts(KIN.CH4), color: v.th.series[0]!, label: formulaSub('CH4') },
    { points: pts(KIN.X2), color: v.th.series[3]!, label: formulaSub(`${s.x}2`) },
    { points: pts(KIN.CH3X), color: v.th.series[2]!, label: formulaSub(`CH3${s.x}`) },
    { points: pts(KIN.CH2X2), color: v.th.series[4]!, label: formulaSub(`CH2${s.x}2`), dash: [5, 3] },
    { points: pts(KIN.X, radScale), color: v.th.series[1]!, label: `${formulaSub(`${s.x}·`)} ×${radScale}`, width: 1.6 },
  ];
  const lg = legend(
    v,
    r.x + 4,
    r.y + 6,
    series.map((x) => ({ color: x.color, text: x.label, dash: !!x.dash })),
    r.w - 8,
  );
  const yMax = Math.max(1.05, ...s.history.map((h) => Math.max(h.c[KIN.X2]!, h.c[KIN.CH4]!)) ) * 1.05;
  miniPlot(v, { x: r.x, y: r.y + lg + 4, w: r.w, h: r.h - lg - 4 }, {
    xMax: s.window,
    yMax,
    xLabel: v.tr('tAxis'),
    yLabel: v.tr('cAxis'),
    series,
    xTicks: [0, s.window / 2, s.window],
    yTicks: [0, 0.5, 1],
    xFmt: (x) => v.fmt.num(x + t0, 0),
    yFmt: (y) => v.fmt.num(y, 1),
  });
  // Vor dem Start: blasse Vorschau des Modellverlaufs
  // gilt auch für die ersten Sekunden, solange die Kurven nur ein Stummel sind
  if (s.kin.t < s.window / 10 && s.experiment === 'mix') {
    const c0 = s.kin.c;
    const light = () => (s.program === 'aus' ? 0 : 1);
    const flash = (t: number) => (t < 2 ? light() : 0);
    const run = [chainInitial(c0[KIN.CH4]! > 0 ? c0[KIN.X2]! / c0[KIN.CH4]! : 1)];
    for (let i = 0; i < 60; i++) run.push(chainAdvance(run[i]!, s.x, s.program === 'blitz' ? flash : light, s.window / 60, s.multi));
    const box = { x: r.x + 34, y: r.y + lg + 28, w: r.w - 44, h: r.h - lg - 58 };
    const g = v.g;
    g.save();
    g.globalAlpha = 0.35;
    g.strokeStyle = v.th.muted;
    g.lineWidth = 2;
    for (const idx of [KIN.CH4, KIN.X2, KIN.CH3X, KIN.CH2X2]) {
      g.beginPath();
      run.forEach((h, i) => {
        const x = box.x + (h.t / s.window) * box.w;
        const y = box.y + box.h - (h.c[idx]! / yMax) * box.h;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      });
      g.stroke();
    }
    g.restore();
    const text = v.tr('preview');
    const w = measure(v, text, 12, 650) + 16;
    plate(v, { x: r.x + r.w - w - 8, y: box.y - 4, w, h: 22 });
    label(v, text, r.x + r.w - w / 2 - 8, box.y + 7, { size: 12, weight: 650, color: v.th.muted, align: 'center' });
  }
}

export function drawChain(v: View, r: Rect, s: ChainView): void {
  const pad = 12;
  // Breit nach Seitenverhältnis (Handbuch): bei 700 px Fenster ≈ 610 × 370, gestapelt würde alles flachgedrückt
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  // Lampen-Knöpfe
  const progs: ['an' | 'aus' | 'blitz', string][] = [
    ['an', v.tr('lightOn')],
    ['aus', v.tr('lightOff')],
    ['blitz', v.tr('lightFlash')],
  ];
  let bx = r.x + pad;
  const by = r.y + pad;
  v.g.font = `500 12.5px ${v.th.font}`;
  for (const [id, text] of progs) {
    const w = v.g.measureText(text).width + 28;
    pill(v, `light-${id}`, { x: bx, y: by, w, h: 28 }, text, { active: s.program === id, color: v.th.series[3] });
    bx += w + 6;
  }
  const status = s.experiment === 'ch4' ? v.tr('exCh4') : s.experiment === 'pre' ? (s.reactor.count('CH4') > 0 ? v.tr('exPreAdded') : v.tr('exPre')) : s.light > 0 ? v.tr('stLight') : v.tr('stDark');
  const top = by + 28 + 10;
  if (wide) {
    label(v, status, bx + 8, by + 14, { size: 12.5, color: v.th.muted });
    const leftW = r.w * 0.56;
    const boxR: Rect = { x: r.x + pad, y: top, w: leftW - pad, h: r.y + r.h - top - pad };
    const barsH = P_KINDS.filter((k) => k !== 'CH2X' || s.reactor.count('CH2X') > 0).length * 17 + 4;
    const boxH = boxR.h - barsH - 8;
    drawReactorBox(v, { x: boxR.x, y: boxR.y, w: boxR.w, h: boxH }, s);
    drawSpeciesBars(v, { x: boxR.x, y: boxR.y + boxH + 8, w: boxR.w * 0.62, h: barsH }, s);
    paragraph(v, loc(v, L('Radikale haben einen roten Ring. Ohne Licht entstehen keine neuen Radikale.', 'Radicals have a red ring. Without light no new radicals form.')), boxR.x + boxR.w * 0.65, boxR.y + boxH + 12, boxR.w * 0.35, { size: 12, color: v.th.muted, maxLines: 5 });
    const right: Rect = { x: r.x + leftW + pad, y: top, w: r.w - leftW - 2 * pad, h: boxR.h };
    card(v, right, v.th.series[0]);
    let y = cardTitle(v, right, v.tr('counters'), v.th.series[0]);
    y += drawCounters(v, { x: right.x + 14, y, w: right.w - 28, h: 100 }, s);
    if (!s.simple) {
      label(v, v.tr('kinTitle'), right.x + 14, y + 8, { size: 13, weight: 650 });
      drawKinetics(v, { x: right.x + 10, y: y + 20, w: right.w - 20, h: right.y + right.h - y - 70 }, s);
      paragraph(v, v.tr('kinNote'), right.x + 14, right.y + right.h - 50, right.w - 28, { size: 11.5, color: v.th.muted, maxLines: 3 });
    } else {
      paragraph(v, v.tr('chainSimple'), right.x + 14, y + 6, right.w - 28, { size: 13, maxLines: 8 });
    }
  } else {
    label(v, status, r.x + pad, top + 4, { size: 12, color: v.th.muted });
    const boxH = Math.min(r.w * 0.6, (r.h - top) * 0.45);
    drawReactorBox(v, { x: r.x + pad, y: top + 16, w: r.w - 2 * pad, h: boxH }, s);
    let y = top + 16 + boxH + 10;
    y += drawCounters(v, { x: r.x + pad, y, w: r.w - 2 * pad, h: 100 }, s);
    if (!s.simple) drawKinetics(v, { x: r.x + pad, y, w: r.w - 2 * pad, h: r.y + r.h - y - pad }, s);
    else drawSpeciesBars(v, { x: r.x + pad, y, w: r.w - 2 * pad, h: Math.min(160, r.y + r.h - y - pad) }, s);
  }
}
