/**
 * Bühne für den animierten Oxidationsschritt: Das Molekül steht groß in der Mitte
 * und wandelt sich in der gewählten Darstellung (Struktur-, Skelettformel,
 * Kugel-Stab) um. Beteiligte H-Atome glühen, die Bindung dehnt sich, zittert und
 * reißt mit einem Funken-Burst; die Atome fliegen mit Lichtspur davon, leuchtende
 * Elektronen ziehen zum Kupferdraht, die neue C=O-Linie wächst mit einer
 * Lichtwelle, die Oxidationszahl zählt mit „Pop“ hoch. Optional zeigt eine Lupe
 * die Teilchen am Draht. Gezeichnet wird nur; Zeitfenster und Schrittart stehen
 * in `model.ts`. Farben nur aus dem Theme.
 */
import { roundRect, withAlpha } from '../../../sim-core';
import {
  atomColor,
  drawChargeBadge,
  drawGlow,
  drawMolecule,
  drawSphere,
  drawSphereLabel,
  easeInOut,
  easeOutBack,
  fitMolecule,
  freeDirections,
  mixColor,
  moleculeExtent,
  moleculeLayout,
  span01,
  type AtomColors,
  type ChemTheme,
  type Molecule,
  type MoleculeStyle,
} from '../../../sim-core/chem';
import { OX_TIMELINE, oxAt, oxidationNumber, oxPhaseIndex, oxPhases, oxWin, roman, type OxStep } from './model';

type Pt = { x: number; y: number };
export interface Spot {
  cx: number;
  cy: number;
  bond: number;
}
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpP = (a: Pt, b: Pt, k: number): Pt => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const quad = (a: Pt, c: Pt, b: Pt, k: number): Pt => {
  const u = 1 - k;
  return { x: u * u * a.x + 2 * u * k * c.x + k * k * b.x, y: u * u * a.y + 2 * u * k * c.y + k * k * b.y };
};
/** Schwungvolles Ankommen: überschwingt und federt nach */
const spring = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.exp(-5.5 * t) * Math.cos(11 * t));
/** Kontrollpunkt eines flachen Bogens (nach rechts ausgebeult) */
const arcControl = (a: Pt, b: Pt, bulge: number): Pt => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  if (nx < 0) {
    nx = -nx;
    ny = -ny;
  }
  return { x: (a.x + b.x) / 2 + nx * len * bulge, y: (a.y + b.y) / 2 + ny * len * bulge };
};

export interface StageEnv {
  g: CanvasRenderingContext2D;
  W: number;
  H: number;
  theme: ChemTheme;
  colors: AtomColors;
  lang: 'de' | 'en';
  info: OxStep;
  /** Nummer des Oxidationsschritts (1–2) für die Überschrift */
  stepNo: number;
  style: MoleculeStyle;
  /** Zeit seit Start in Sekunden (Animationszeit) */
  t: number;
  /** Lupe „Teilchen am Draht“ und Phasenliste zeigen */
  lupe: boolean;
  build: (c: OxStep['from']) => Molecule;
  /** Platz für das Molekül */
  box: { x: number; y: number; w: number; h: number };
  /** Lage und Größe des Moleküls im Ruhebild davor und danach (sanftes Ein- und Ausfahren) */
  spotIn: Spot;
  spotOut: Spot;
  /** Reagenzglas: Mitte, Boden, Höhe */
  tube: { x: number; bottom: number; h: number };
  narrow: boolean;
  pad: number;
  /** Zeichnet das Reagenzglas mit Draht in der angegebenen Drahtfarbe */
  drawTube: (wire: string, label: string, labelColor: string) => void;
  cuoColor: string;
  cuColor: string;
}

interface Prep {
  key: string;
  bond: number;
  fm: Molecule;
  tm: Molecule;
  Pf: Pt[];
  Pt: Pt[];
  nhF: number;
  toH: number[][];
  leave: { h: number; atom: number }[];
  move: number;
  surv: Map<number, number>;
  shieldDir: number;
  ox0: number;
  ox1: number;
  center: Pt;
}

let cache: Prep | null = null;

function hLists(mol: Molecule, nh: number): number[][] {
  const out: number[][] = Array.from({ length: nh }, () => []);
  for (let h = nh; h < mol.atoms.length; h++) {
    const b = mol.bonds.find((bd) => bd.a === h || bd.b === h);
    if (!b) continue;
    const j = b.a === h ? b.b : b.a;
    if (j < nh) out[j]!.push(h);
  }
  return out;
}

/** Skelettformel: versteckte H-Atome in die freie Lücke um ihr Schweratom setzen (nicht in den Knick) */
function skeletalHPositions(mol: Molecule, P: Pt[], nh: number, bond: number): void {
  hLists(mol, nh).forEach((hs, i) => {
    if (!hs.length) return;
    const taken = mol.bonds
      .filter((b) => (b.a === i && b.b < nh) || (b.b === i && b.a < nh))
      .map((b) => {
        const j = b.a === i ? b.b : b.a;
        return Math.atan2(P[j]!.y - P[i]!.y, P[j]!.x - P[i]!.x);
      });
    const dirs = freeDirections(taken, hs.length, Math.PI);
    hs.forEach((h, k) => {
      P[h] = { x: P[i]!.x + Math.cos(dirs[k]!) * bond * 0.74, y: P[i]!.y + Math.sin(dirs[k]!) * bond * 0.74 };
    });
  });
}

function prepare(env: StageEnv): Prep {
  const { info, box, style } = env;
  const key = `${info.from.id}>${info.to.id}|${info.kind}|${style}|${Math.round(box.x)},${Math.round(box.y)},${Math.round(box.w)},${Math.round(box.h)}`;
  if (cache?.key === key) return cache;
  const fm = env.build(info.from);
  const tm = env.build(info.to);
  const max = env.narrow ? 78 : 120;
  const bond = Math.min(fitMolecule(fm, style, box.w, box.h * 0.8, max), fitMolecule(tm, style, box.w, box.h * 0.8, max));
  const center = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
  const o = { style, cx: center.x, cy: center.y, bond };
  const Pf = moleculeLayout(fm, o).map((p) => ({ x: p.x, y: p.y }));
  const Pt = moleculeLayout(tm, o).map((p) => ({ x: p.x, y: p.y }));
  const nhF = info.from.atoms.length;
  const nhT = info.to.atoms.length;
  if (style === 'skeletal') {
    skeletalHPositions(fm, Pf, nhF, bond);
    skeletalHPositions(tm, Pt, nhT, bond);
  }
  const fromH = hLists(fm, nhF);
  const toH = hLists(tm, nhT);
  const fc = info.from.fc;
  const leave: Prep['leave'] = [];
  let move = -1;
  const skip = new Set<number>();
  if (info.kind === 'dehydro') {
    const ho = fromH[info.oxygen]![0]!;
    const cands = fromH[fc]!;
    // das untere H am C-Atom geht (zum Draht hin)
    const hc = cands.reduce((best, h) => (Pf[h]!.y >= Pf[best]!.y ? h : best), cands[0]!);
    leave.push({ h: ho, atom: info.oxygen }, { h: hc, atom: fc });
    skip.add(ho).add(hc);
  } else if (info.kind === 'insertO') {
    const ang = Math.atan2(Pt[info.newO]!.y - Pt[fc]!.y, Pt[info.newO]!.x - Pt[fc]!.x);
    const diff = (h: number) => Math.abs(((Math.atan2(Pf[h]!.y - Pf[fc]!.y, Pf[h]!.x - Pf[fc]!.x) - ang + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
    const cands = fromH[fc]!;
    move = cands.reduce((best, h) => (diff(h) > diff(best) ? h : best), cands[0]!);
    skip.add(move);
  }
  const surv = new Map<number, number>();
  for (let i = 0; i < nhF; i++) {
    fromH[i]!.filter((h) => !skip.has(h)).forEach((h, k) => {
      const target = toH[i]![k];
      if (target !== undefined) surv.set(h, target);
    });
  }
  // Schild der Oxidationszahl in die freieste Richtung (Nachbarn vor und nach dem Schritt)
  const nbAng: number[] = [];
  for (const [mol, P, nh] of [[fm, Pf, nhF], [tm, Pt, nhT]] as const) {
    for (const b of mol.bonds) {
      if ((b.a !== fc && b.b !== fc) || b.a >= nh || b.b >= nh) continue;
      const j = b.a === fc ? b.b : b.a;
      nbAng.push(Math.atan2(P[j]!.y - P[fc]!.y, P[j]!.x - P[fc]!.x));
    }
  }
  const gap = (a: number) => Math.min(Math.PI, ...nbAng.map((n) => Math.abs(((a - n + 3 * Math.PI) % (2 * Math.PI)) - Math.PI)));
  const shieldDir = [45, 135, 90, -45, -135, -90, 0, 180].map((d) => (d * Math.PI) / 180).reduce((best, a) => (gap(a) > gap(best) + 0.05 ? a : best));
  cache = { key, bond, fm, tm, Pf, Pt, nhF, toH, leave, move, surv, shieldDir, ox0: oxidationNumber(info.from, fc), ox1: oxidationNumber(info.to, fc), center };
  return cache;
}

/** Strichlängen, an denen Bindungen vor dem Etikett enden, und Abstand der Doppelbindungslinien je Darstellung */
function bondMetrics(style: MoleculeStyle, bond: number): { cut: number; gap: number; stick: number } {
  if (style === 'lewis') return { cut: Math.max(10, Math.min(30, bond * 0.42)) * 0.55, gap: Math.max(3, bond * 0.12), stick: 0 };
  if (style === 'skeletal') return { cut: Math.max(10, Math.min(28, bond * 0.38)) * 0.6, gap: Math.max(3, bond * 0.14), stick: 0 };
  return { cut: 0, gap: Math.max(2, bond * 0.09) * 0.84, stick: Math.max(2, bond * 0.09) };
}

export function drawOxStage(env: StageEnv): void {
  const { g, theme: t, colors, info, style, box, t: time, narrow, lupe } = env;
  const tx = (de: string, en: string) => (env.lang === 'de' ? de : en);
  const P = prepare(env);
  const kind = info.kind;
  const w = (k: Parameters<typeof oxWin>[1]) => oxWin(kind, k, time);
  const bondPx = P.bond;
  const fc = info.from.fc;
  const dark = t.dark;
  const ink = (el: string) => atomColor(colors, el);
  const hot = t.series[3]!;
  const glowCol = t.series[0]!;

  const inK = easeInOut(w('in'));
  const outK = easeInOut(w('out'));
  const ui = inK * (1 - outK);

  const U = spring(w('bond'));
  const pulseW = w('pulse');
  const pulseK = Math.sin(Math.PI * Math.min(1, pulseW));
  // Rütteln (nur „keine Reaktion“): deutlich, am stärksten in der Mitte der Versuchsphase
  const rattle = kind === 'none' ? Math.sin(Math.PI * Math.min(1, pulseW)) : 0;
  const shk: Pt = { x: Math.sin(time * 41) * 0.085 * bondPx * rattle, y: Math.cos(time * 33) * 0.035 * bondPx * rattle };
  const hRMol = style === 'ballstick' ? 0.2 * bondPx : Math.max(8, Math.min(20, bondPx * 0.27));

  /* ---------- Geometrie von Draht, Lupe und Zielpunkt ---------- */
  const wireMark: Pt = { x: env.tube.x, y: env.tube.bottom - env.tube.h * 0.3 };
  const R = narrow ? 76 : 92;
  const lensCx = narrow ? Math.max(env.tube.x + 24 + R + 18, (env.tube.x + env.W) / 2 + 10) : env.tube.x + 44 + R + 30;
  const lensCy = env.tube.bottom - env.tube.h * 0.55 + (narrow ? 18 : 0);
  const bandTop = lensCy + 0.3 * R;
  const rCu = 0.18 * R;
  const rO = 0.23 * R;
  const rH = Math.max(7, 0.115 * R);
  const cuPos: Pt = { x: lensCx - 0.3 * R + shk.x * 0.3, y: bandTop - rCu };
  const oPos: Pt = { x: lensCx + 0.2 * R + shk.x * 0.3, y: bandTop - rO };
  const hDir = [(-112 * Math.PI) / 180, (-38 * Math.PI) / 180];
  const hAtO = (k: number): Pt => ({ x: oPos.x + Math.cos(hDir[k]!) * (rO + rH * 0.85), y: oPos.y + Math.sin(hDir[k]!) * (rO + rH * 0.85) });
  const tgtH = (k: number): Pt => (lupe ? hAtO(k) : wireMark);
  const tgtE: Pt = lupe ? cuPos : wireMark;
  const oStart: Pt = lupe ? oPos : wireMark;

  /* ---------- Molekül in Bewegung ---------- */
  const heavy = (i: number): Pt => {
    const q = lerpP(P.Pf[i]!, P.Pt[i] ?? P.Pf[i]!, U);
    return { x: q.x + shk.x, y: q.y + shk.y };
  };
  const hFollow = (h: number): Pt => {
    const target = P.surv.get(h);
    const a = P.Pf[h]!;
    const q = lerpP(a, target !== undefined ? P.Pt[target]! : a, U);
    return { x: q.x + shk.x, y: q.y + shk.y };
  };
  /** Dehnung der Bindung zum abgehenden H vor dem Bruch (mit Zittern) */
  const stretchK = easeInOut(span01(pulseW, 0.35, 1)) ;
  const hHome = (h: number, atom: number, stretch = stretchK): Pt => {
    const hp = P.Pf[h]!;
    const ap = P.Pf[atom]!;
    const c = heavy(atom);
    const f = 1 + 0.5 * stretch;
    const tremble = stretch > 0 && stretch < 1.01 ? Math.sin(time * 70 + h) * bondPx * 0.02 * stretch : 0;
    return { x: c.x + (hp.x - ap.x) * f + tremble, y: c.y + (hp.y - ap.y) * f - tremble };
  };

  const fly1 = easeInOut(w('fly1'));
  const fly2 = easeInOut(w('fly2'));
  const hop1 = w('hop1');
  const hop2 = w('hop2');
  const wireK = kind === 'none' ? 0 : easeInOut(w('wire'));
  const oxK = w('ox');
  const joinK = easeInOut(w('join'));
  const floatK = w('float');
  const cuCharge = kind === 'none' ? 2 : 2 - (hop1 >= 1 ? 1 : 0) - (hop2 >= 1 ? 1 : 0);
  const cuFrac = kind === 'none' ? 0 : (hop1 >= 1 ? 0.5 : hop1 > 0.6 ? 0.25 : 0) + (hop2 >= 1 ? 0.5 : hop2 > 0.6 ? 0.25 : 0);

  /* ---------- Hilfen: Lichtspur, Funken, Elektronen ---------- */
  const trail = (at: (f: number) => Pt, f: number, col: string, r: number, n = 10): void => {
    for (let i = n; i >= 1; i--) {
      const ff = f - i * 0.03;
      if (ff <= 0) continue;
      const p = at(ff);
      const k = 1 - i / (n + 1);
      g.fillStyle = withAlpha(col, 0.5 * k * k);
      g.beginPath();
      g.arc(p.x, p.y, Math.max(1, r * (0.35 + 0.65 * k)), 0, Math.PI * 2);
      g.fill();
    }
  };
  /** Funken-Burst und Ring an einem Punkt; age in Sekunden seit dem Bruch */
  const burst = (p: Pt, age: number): void => {
    if (age <= 0 || age > 0.7) return;
    const k = age / 0.7;
    g.save();
    for (let i = 0; i < 14; i++) {
      const ang = i * 2.399 + 0.3;
      const sp = bondPx * (0.9 + (i % 3) * 0.45);
      const d = sp * (1 - Math.exp(-5 * age)) * 0.75;
      g.fillStyle = withAlpha(i % 2 ? hot : glowCol, 0.9 * (1 - k));
      g.beginPath();
      g.arc(p.x + Math.cos(ang) * d, p.y + Math.sin(ang) * d, Math.max(0.8, (3.4 - 2.6 * k) * (narrow ? 0.8 : 1)), 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = withAlpha(hot, 0.8 * (1 - k));
    g.lineWidth = 3 * (1 - k) + 1;
    g.beginPath();
    g.arc(p.x, p.y, bondPx * (0.15 + 0.6 * (1 - Math.exp(-6 * age))), 0, Math.PI * 2);
    g.stroke();
    g.restore();
  };
  const drawE = (at: (f: number) => Pt, f: number, label: boolean): void => {
    const p = at(f);
    const a = 1 - span01(f, 0.92, 1);
    g.save();
    g.globalAlpha *= a;
    trail(at, f, glowCol, narrow ? 4 : 5, 12);
    drawGlow(g, p.x, p.y, 20, glowCol, 1.6, time * 5);
    g.fillStyle = glowCol;
    g.beginPath();
    g.arc(p.x, p.y, narrow ? 4 : 5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = t.bg;
    g.lineWidth = 1.4;
    g.stroke();
    if (label) {
      g.font = `800 ${narrow ? 11 : 14}px ${t.font}`;
      g.fillStyle = glowCol;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText('e⁻', p.x + 9, p.y - 8);
    }
    g.restore();
  };
  const ringAt = (p: Pt, f: number, r: number, col: string): void => {
    if (f <= 0 || f >= 1) return;
    g.save();
    g.strokeStyle = withAlpha(col, 0.85 * (1 - f));
    g.lineWidth = 3 * (1 - f) + 1;
    g.beginPath();
    g.arc(p.x, p.y, r * (0.4 + f * 1.4), 0, Math.PI * 2);
    g.stroke();
    g.restore();
  };

  /* ---------- Überschrift ---------- */
  const phases = oxPhases(info);
  const pi = oxPhaseIndex(info, time);
  {
    g.save();
    g.globalAlpha *= ui;
    let size = narrow ? 13 : 16;
    const headText = `${tx('Schritt', 'Step')} ${env.stepNo} · ${pi >= 0 ? phases[pi]!.text[env.lang] : tx('Oxidieren', 'Oxidising')}`;
    g.font = `800 ${size}px ${t.font}`;
    const maxW = env.W - 2 * env.pad;
    const wd = g.measureText(headText).width;
    if (wd > maxW) size = Math.max(11, Math.floor((size * maxW) / wd));
    g.font = `800 ${size}px ${t.font}`;
    g.fillStyle = kind === 'none' ? hot : t.series[0]!;
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    g.fillText(headText, env.pad, env.pad + 12);
    g.restore();
  }

  /* ---------- Reagenzglas (immer) ---------- */
  const wireColor = mixColor(env.cuoColor, env.cuColor, wireK);
  env.drawTube(wireColor, wireK > 0.5 ? tx('Cu, kupferrot', 'Cu, copper red') : kind === 'none' && w('cross') > 0.3 ? tx('bleibt schwarz', 'stays black') : tx('CuO, schwarz', 'CuO, black'), wireK > 0.5 ? t.series[1]! : t.muted);
  // Aufleuchten des Drahts beim Eintreffen der Teilchen
  if (!lupe && kind !== 'none') {
    const tw = OX_TIMELINE[kind].win;
    const hit = (at: number) => span01(time, at, at + 0.4);
    const hits = kind === 'dehydro' ? [hit(tw.fly1![1]), hit(tw.fly2![1]), hop1 >= 1 ? hit(tw.hop1![1]) : 0] : [hop1 >= 1 ? hit(tw.hop1![1]) : 0];
    hits.forEach((f) => {
      if (f > 0 && f < 1) drawGlow(g, wireMark.x, wireMark.y, 38 * (0.6 + f), hot, 1 - f, time * 4);
    });
  }

  /* ---------- Lupe ---------- */
  const oColor = ink('O');
  const protons = kind === 'dehydro' ? (hop1 > 0 ? 1 : 0) + (hop2 > 0 ? 1 : 0) : 0;
  const waterFloat = easeInOut(floatK);
  const waterOff: Pt = { x: R * 0.75 * waterFloat + Math.sin(floatK * 9) * 4 * waterFloat, y: -R * 1.2 * waterFloat };
  const waterAlpha = kind === 'dehydro' ? 1 - span01(floatK, 0.3, 0.95) : 1;
  const cuColor = mixColor(colors.cu2, env.cuColor, cuFrac * 2 > 1 ? 1 : cuFrac * 2);
  if (lupe) {
    g.save();
    g.globalAlpha *= ui;
    g.strokeStyle = withAlpha(t.muted, 0.7);
    g.lineWidth = 1.4;
    g.setLineDash([4, 4]);
    const ang = Math.atan2(wireMark.y - lensCy, wireMark.x - lensCx);
    g.beginPath();
    g.moveTo(wireMark.x + 8, wireMark.y - 2);
    g.lineTo(lensCx + Math.cos(ang) * R, lensCy + Math.sin(ang) * R);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.arc(wireMark.x, wireMark.y, 9, 0, Math.PI * 2);
    g.stroke();
    g.restore();
    g.save();
    g.globalAlpha *= ui;
    g.beginPath();
    g.arc(lensCx, lensCy, R, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = mixColor(t.bg, t.series[5]!, dark ? 0.12 : 0.07);
    g.fillRect(lensCx - R, lensCy - R, 2 * R, 2 * R);
    g.fillStyle = wireColor;
    g.fillRect(lensCx - R, bandTop, 2 * R, R * 1.1);
    g.fillStyle = withAlpha(mixColor(wireColor, '#ffffff', 0.22), 0.55);
    for (let row = 0; row < 3; row++) {
      for (let col = -5; col <= 5; col++) {
        g.beginPath();
        g.arc(lensCx + (col + (row % 2) * 0.5) * 0.3 * R, bandTop + (row + 0.7) * 0.27 * R, 0.1 * R, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
    g.save();
    g.globalAlpha *= ui;
    g.strokeStyle = t.muted;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(lensCx, lensCy, R, 0, Math.PI * 2);
    g.stroke();
    g.font = `600 ${narrow ? 11 : 12}px ${t.font}`;
    g.fillStyle = t.muted;
    g.textAlign = 'center';
    g.fillText(tx('Teilchen am Draht', 'Particles on the wire'), lensCx, lensCy - R - 6);
    // Cu und O der Lupe
    const glow = kind === 'none' ? 0 : pulseK * (cuCharge > 0 ? 1 : 0) * (kind === 'insertO' ? 0.3 : 0.6);
    if (glow > 0.02) drawGlow(g, cuPos.x, cuPos.y, rCu * 3.2, glowCol, glow, time * 3);
    drawSphere(g, cuPos.x, cuPos.y, rCu, cuColor, { dark });
    drawSphereLabel(g, 'Cu', cuPos.x, cuPos.y, rCu, cuColor, t);
    if (cuCharge > 0) drawChargeBadge(g, cuPos.x + rCu * 0.85, cuPos.y - rCu * 0.85, cuCharge, Math.max(7, rCu * 0.46), t);
    let oC: Pt = oPos;
    let oA = 1;
    let oR = rO;
    if (kind === 'insertO') {
      oC = quad(oPos, arcControl(oPos, P.Pt[info.newO]!, 0.22), P.Pt[info.newO]!, fly1);
      oR = lerp(rO, hRMol * 1.35, fly1);
    } else if (kind === 'dehydro') {
      oC = { x: oPos.x + waterOff.x, y: oPos.y + waterOff.y };
      oA = waterAlpha;
    }
    if (kind === 'insertO' ? fly1 < 0.02 : true) {
      if (kind === 'insertO' && pulseK > 0.02) drawGlow(g, oC.x, oC.y, rO * 3, hot, pulseK, time * 3);
      if (kind === 'none') drawGlow(g, oC.x, oC.y, rO * 2.6, hot, pulseK * 0.5, time * 3);
      g.globalAlpha *= oA;
      drawSphere(g, oC.x, oC.y, oR, oColor, { dark });
      drawSphereLabel(g, 'O', oC.x, oC.y, oR, oColor, t);
      const lc = kind === 'dehydro' ? -2 + protons : -2;
      if (lc !== 0) drawChargeBadge(g, oC.x + oR * 0.85, oC.y - oR * 0.85, lc, Math.max(7, oR * 0.46), t);
    }
    g.restore();
  }

  /* ---------- Molekül-Ebene (mit sanftem Ein- und Ausfahren) ---------- */
  g.save();
  {
    const spot = outK > 0 ? env.spotOut : env.spotIn;
    const k = outK > 0 ? outK : 1 - inK;
    if (k > 0) {
      const sc = lerp(1, spot.bond / bondPx, k);
      g.translate(lerp(P.center.x, spot.cx, k), lerp(P.center.y, spot.cy, k));
      g.scale(sc, sc);
      g.translate(-P.center.x, -P.center.y);
    }
  }

  const mid = { atoms: [] as { el: string; x: number; y: number }[], bonds: [] as { a: number; b: number; order: 1 | 2 | 3 }[] };
  const map = new Map<number, number>();
  const add = (key: number, el: string, p: Pt) => {
    map.set(key, mid.atoms.length);
    mid.atoms.push({ el, x: p.x, y: p.y });
  };
  const leaveSet = new Set(P.leave.map((l) => l.h));
  const bondOrderNow = kind === 'dehydro' && w('bond') >= 0.6 ? 2 : 1;
  for (let i = 0; i < P.nhF; i++) add(i, P.fm.atoms[i]!.el, heavy(i));
  for (let h = P.nhF; h < P.fm.atoms.length; h++) {
    if (leaveSet.has(h) || h === P.move) continue;
    add(h, 'H', hFollow(h));
  }
  const newOIn = kind === 'insertO' && fly1 >= 1;
  const moveIn = kind === 'insertO' && fly2 >= 1;
  const newOKey = 10000;
  const moveKey = 10001;
  const toHpos = (): Pt => {
    const q = P.Pt[P.toH[info.newO]![0]!]!;
    return { x: q.x + shk.x, y: q.y + shk.y };
  };
  if (newOIn) add(newOKey, 'O', { x: P.Pt[info.newO]!.x + shk.x, y: P.Pt[info.newO]!.y + shk.y });
  if (moveIn) add(moveKey, 'H', toHpos());
  for (const b of P.fm.bonds) {
    const a = map.get(b.a);
    const c = map.get(b.b);
    if (a === undefined || c === undefined) continue;
    const isCO = (b.a === fc && b.b === info.oxygen) || (b.b === fc && b.a === info.oxygen);
    mid.bonds.push({ a, b: c, order: isCO && kind === 'dehydro' ? bondOrderNow : b.order });
  }
  if (newOIn) mid.bonds.push({ a: map.get(fc)!, b: map.get(newOKey)!, order: 1 });
  if (moveIn) mid.bonds.push({ a: map.get(newOKey)!, b: map.get(moveKey)!, order: 1 });

  const cPos = heavy(fc);
  const oAtomPos = info.oxygen >= 0 ? heavy(info.oxygen) : null;
  const newOPos: Pt | null = newOIn ? { x: P.Pt[info.newO]!.x + shk.x, y: P.Pt[info.newO]!.y + shk.y } : null;

  // Aufglühen der Atome, deren Oxidationszahl sich ändert (C-Atom), mit Puls
  const oxGlow = kind === 'none' ? 0 : Math.sin(Math.PI * oxK);
  if (oxGlow > 0.01) drawGlow(g, cPos.x, cPos.y, bondPx * (1.3 + 0.5 * oxGlow), hot, oxGlow, time * 3);
  // Hervorhebung der funktionellen Gruppe
  g.save();
  g.fillStyle = withAlpha(t.series[0]!, 0.15);
  for (const q of [cPos, oAtomPos, newOPos]) {
    if (!q) continue;
    g.beginPath();
    g.arc(q.x, q.y, bondPx * 0.62, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  const mol: Molecule = {
    id: 'ox-anim',
    name: { de: '', en: '' },
    formula: '',
    atoms: mid.atoms.map((a) => ({ el: a.el, x: a.x / bondPx, y: a.y / bondPx })),
    bonds: mid.bonds,
  };
  const ext = moleculeExtent(mol, style);
  drawMolecule(g, mol, { style, cx: ((ext.minX + ext.maxX) / 2) * bondPx, cy: ((ext.minY + ext.maxY) / 2) * bondPx, bond: bondPx, colors, theme: t, colorLabels: true });

  const bm = bondMetrics(style, bondPx);
  const stick = (a: Pt, b: Pt, width: number, alpha: number) => {
    g.save();
    g.globalAlpha *= alpha;
    g.lineCap = 'round';
    g.strokeStyle = style === 'ballstick' ? mixColor(t.muted, '#000000', 0.2) : t.text;
    g.lineWidth = style === 'ballstick' ? width : Math.max(1.3, Math.min(2.8, bondPx * 0.045));
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    g.restore();
  };

  // zweite C=O-Linie wächst aus der Einfachbindung, begleitet von einer Lichtwelle
  if (kind === 'dehydro' && oAtomPos) {
    const bw = w('bond');
    const A = cPos;
    const B = oAtomPos;
    const len = Math.hypot(B.x - A.x, B.y - A.y) || 1;
    const ux = (B.x - A.x) / len;
    const uy = (B.y - A.y) / len;
    if (bw < 0.6) {
      const k = easeInOut(span01(bw, 0, 0.6));
      const half = Math.max(0, (len - 2 * bm.cut) / 2) * k;
      const off = bm.gap + (bm.stick ? bm.stick * 0.6 : 0);
      const mx = (A.x + B.x) / 2;
      const my = (A.y + B.y) / 2;
      const p1 = { x: mx - ux * half - uy * off, y: my - uy * half + ux * off };
      const p2 = { x: mx + ux * half - uy * off, y: my + uy * half + ux * off };
      stick(p1, p2, bm.stick * 0.7, Math.min(1, k * 3));
      if (k > 0 && k < 1) {
        // Lichtwelle läuft vom Zentrum zu beiden Enden
        for (const p of [p1, p2]) drawGlow(g, p.x, p.y, bondPx * 0.55, hot, 1.3, time * 6);
      }
    }
    // Schockwelle um das C-Atom, wenn die Doppelbindung steht
    const sw = span01(w('bond'), 0.5, 0.95);
    ringAt(cPos, sw, bondPx * 0.9, hot);
    ringAt(cPos, span01(w('bond'), 0.62, 1), bondPx * 0.9, glowCol);
  }
  if (kind === 'insertO') {
    // Schockwelle, sobald das O sitzt (Ende des Fensters `bond`)
    const b1 = OX_TIMELINE.insertO.win.bond![1];
    const sw = span01(time, b1 - 0.05, b1 + 0.6);
    if (newOPos) ringAt(newOPos, sw, bondPx * 0.8, hot);
    ringAt(cPos, span01(time, b1 + 0.05, b1 + 0.7), bondPx * 0.9, glowCol);
  }

  /** H-Kugel (frei, mit Schein) */
  const drawH = (p: Pt, r: number, glow: number, charge: number, alpha = 1): void => {
    if (alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    if (glow > 0.02) drawGlow(g, p.x, p.y, r * 3.6, hot, glow, time * 4);
    const col = ink('H');
    drawSphere(g, p.x, p.y, r, col, { dark });
    drawSphereLabel(g, 'H', p.x, p.y, r, col, t);
    if (charge !== 0) drawChargeBadge(g, p.x + r * 0.85, p.y - r * 0.85, charge, Math.max(6, r * 0.5), t);
    g.restore();
  };

  /* ---------- abgehende H-Atome (Alkohol → Aldehyd/Keton) ---------- */
  if (kind === 'dehydro') {
    const flights = [fly1, fly2];
    const starts = [OX_TIMELINE.dehydro.win.fly1![0], OX_TIMELINE.dehydro.win.fly2![0]];
    P.leave.forEach((l, k) => {
      const f = flights[k]!;
      const home = hHome(l.h, l.atom);
      const target = tgtH(k);
      const ctl = arcControl(home, target, k === 0 ? 0.2 : -0.14);
      const at = (ff: number): Pt => quad(home, ctl, target, easeInOut(Math.min(1, ff)));
      const p = f <= 0 ? home : quad(home, ctl, target, f);
      const hop = k === 0 ? hop1 : hop2;
      // Bindung streckt sich, zittert und reißt
      const bondFade = 1 - span01(f, 0, 0.1);
      if (bondFade > 0.02) stick(heavy(l.atom), p, Math.max(2, bondPx * 0.09), bondFade);
      // Funken-Burst im Moment des Bruchs
      burst(home, time - starts[k]!);
      const r = lerp(hRMol, lupe ? rH : hRMol * 0.6, f);
      const glow = pulseK * (f < 0.05 ? 1 : 0) + (f > 0 && f < 1 ? 0.9 : 0);
      if (f > 0 && f < 1) trail(at, f, hot, r, 11);
      if (lupe) {
        const wp = { x: p.x + (f >= 1 ? waterOff.x : 0), y: p.y + (f >= 1 ? waterOff.y : 0) };
        if (joinK > 0 && f >= 1) {
          g.save();
          g.globalAlpha *= waterAlpha * joinK;
          g.strokeStyle = t.text;
          g.lineWidth = 2.4;
          g.beginPath();
          g.moveTo(oPos.x + waterOff.x, oPos.y + waterOff.y);
          g.lineTo(wp.x, wp.y);
          g.stroke();
          g.restore();
        }
        drawH(wp, r, glow, joinK > 0.5 ? 0 : hop > 0 ? 1 : 0, waterAlpha);
      } else if (f < 1) {
        drawH(p, r, glow, 0, 1 - span01(f, 0.85, 1));
      }
    });
    if (lupe && floatK > 0.02) {
      g.save();
      g.globalAlpha *= waterAlpha;
      g.font = `800 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText('H₂O', oPos.x + waterOff.x + rO + rH + 6, oPos.y + waterOff.y);
      g.restore();
    }
  }

  /* ---------- H-Atom wandert von C zum neuen O (O-Einschub) ---------- */
  if (kind === 'insertO' && !moveIn) {
    const home = hHome(P.move, fc);
    const target = toHpos();
    const ctl = arcControl(home, target, -0.35);
    const at = (ff: number): Pt => quad(home, ctl, target, easeInOut(Math.min(1, ff)));
    const p = fly2 <= 0 ? home : quad(home, ctl, target, fly2);
    if (fly2 < 0.1) stick(heavy(fc), p, Math.max(2, bondPx * 0.09), 1 - span01(fly2, 0, 0.1));
    burst(home, time - OX_TIMELINE.insertO.win.fly2![0]);
    if (fly2 > 0 && fly2 < 1) trail(at, fly2, hot, hRMol, 10);
    drawH(p, hRMol, pulseK * (fly2 < 0.05 ? 1 : 0.6) + (fly2 > 0 ? 0.6 : 0), 0);
  }
  // O fliegt aus dem Draht ins Molekül (mit Lichtspur)
  if (kind === 'insertO' && fly1 > 0 && fly1 < 1) {
    const target = P.Pt[info.newO]!;
    const ctl = arcControl(oStart, target, 0.22);
    const at = (ff: number): Pt => quad(oStart, ctl, target, easeInOut(Math.min(1, ff)));
    const oc = quad(oStart, ctl, target, fly1);
    const orad = lerp(lupe ? rO : hRMol * 0.8, hRMol * 1.35, fly1);
    const f = span01(fly1, 0.55, 1);
    if (f > 0) stick(cPos, oc, Math.max(2, bondPx * 0.09), f * 0.9);
    trail(at, fly1, hot, orad, 12);
    drawGlow(g, oc.x, oc.y, orad * 3.2, hot, 0.9, time * 4);
    drawSphere(g, oc.x, oc.y, orad, oColor, { dark });
    drawSphereLabel(g, 'O', oc.x, oc.y, orad, oColor, t);
  } else if (kind === 'insertO' && fly1 <= 0 && !lupe) {
    drawGlow(g, wireMark.x, wireMark.y, 30, hot, pulseK, time * 3);
  }

  /* ---------- Elektronen mit Schweif ---------- */
  if (kind === 'dehydro') {
    [hop1, hop2].forEach((h, k) => {
      if (h <= 0 || h >= 1) return;
      const a = lupe ? hAtO(k) : lerpP(cPos, oAtomPos ?? cPos, 0.5);
      const c = lupe ? { x: (a.x + cuPos.x) / 2 - 0.12 * R, y: Math.min(a.y, cuPos.y) - 0.28 * R } : arcControl(a, tgtE, 0.25);
      drawE((ff) => quad(a, c, tgtE, easeInOut(Math.min(1, ff))), h, k === 0);
    });
    if (lupe) {
      // Ringe, wenn die Elektronen am Cu²⁺ ankommen (Ende von hop1/hop2)
      for (const hk of ['hop1', 'hop2'] as const) {
        const e = OX_TIMELINE.dehydro.win[hk]![1];
        ringAt(cuPos, span01(time, e - 0.15, e + 0.2), rCu * 1.6, glowCol);
      }
    }
  } else if (kind === 'insertO') {
    [hop1, hop2].forEach((h, k) => {
      if (h <= 0 || h >= 1) return;
      const c = { x: (cPos.x + tgtE.x) / 2 + (k ? 0.12 : -0.05) * env.W, y: (cPos.y + tgtE.y) / 2 };
      drawE((ff) => quad(cPos, c, tgtE, easeInOut(Math.min(1, ff))), h, k === 0);
    });
    if (lupe) {
      // Ringe, wenn die Elektronen am Cu²⁺ ankommen (Ende von hop1/hop2)
      for (const hk of ['hop1', 'hop2'] as const) {
        const e = OX_TIMELINE.insertO.win[hk]![1];
        ringAt(cuPos, span01(time, e - 0.15, e + 0.2), rCu * 1.6, glowCol);
      }
    }
  }

  /* ---------- Schild mit der Oxidationszahl (Pop) ---------- */
  {
    const label = roman(oxAt(P.ox0, P.ox1, kind === 'none' ? 0 : oxK));
    const fs = Math.max(10, Math.min(18, bondPx * 0.34));
    const n = Math.abs(P.ox1 - P.ox0);
    let pop = 0;
    for (let i = 1; i <= n; i++) {
      const f = (oxK - i / (n + 1)) / 0.2;
      if (f >= 0 && f < 1) pop = Math.max(pop, 1 - f);
    }
    // Überschwingen: erst groß, dann zurückfedern
    const sc = 1 + 0.8 * pop * Math.cos((1 - pop) * 3);
    g.save();
    g.font = `800 ${fs}px ${t.font}`;
    const wd = (g.measureText(label).width + 10) * sc;
    const dist = bondPx * 0.62 + wd * 0.2;
    const bx = cPos.x + Math.cos(P.shieldDir) * dist;
    const by = cPos.y + Math.sin(P.shieldDir) * dist;
    if (pop > 0) {
      g.fillStyle = withAlpha(hot, 0.55 * pop);
      g.beginPath();
      g.arc(bx, by, fs * (1.3 + (1 - pop) * 1.8), 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = pop > 0.3 ? mixColor(t.series[1]!, hot, pop) : t.series[1]!;
    roundRect(g, bx - wd / 2, by - fs * 0.8 * sc, wd, fs * 1.6 * sc, fs * 0.8 * sc);
    g.fill();
    g.fillStyle = t.bg;
    g.font = `800 ${fs * sc}px ${t.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, bx, by + 0.5);
    g.restore();
  }
  g.restore();

  /* ---------- keine Reaktion: Kreuz neben dem Molekül, nicht auf den Atomen ---------- */
  if (kind === 'none') {
    const f = easeOutBack(w('cross'));
    if (f > 0) {
      let bottom = -Infinity;
      for (const q of P.Pf) bottom = Math.max(bottom, q.y);
      const s = bondPx * 0.42 * f;
      const cx = P.center.x;
      const cy = Math.min(bottom + bondPx * 0.95, box.y + box.h - s - 8);
      g.save();
      g.globalAlpha *= 1 - outK;
      drawGlow(g, cx, cy, s * 3, hot, 0.7 * Math.min(1, f), time * 3);
      g.lineCap = 'round';
      g.strokeStyle = hot;
      g.lineWidth = Math.max(5, bondPx * 0.14);
      g.beginPath();
      g.moveTo(cx - s, cy - s);
      g.lineTo(cx + s, cy + s);
      g.moveTo(cx + s, cy - s);
      g.lineTo(cx - s, cy + s);
      g.stroke();
      const label = tx('keine Reaktion', 'no reaction');
      g.font = `800 ${narrow ? 14 : 18}px ${t.font}`;
      const wd = g.measureText(label).width + 24;
      const bx = Math.min(env.W - env.pad - wd / 2, cx + s + 16 + wd / 2);
      g.globalAlpha *= Math.min(1, f);
      g.fillStyle = hot;
      roundRect(g, bx - wd / 2, cy - 15, wd, 30, 15);
      g.fill();
      g.fillStyle = t.bg;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(label, bx, cy + 0.5);
      g.restore();
    }
  }

  /* ---------- Phasenliste (nur mit Lupe) ---------- */
  if (lupe) {
    const fs = narrow ? 12 : 15;
    const rowH = narrow ? 24 : 32;
    const x0 = narrow ? env.pad + 4 : lensCx + R + 40;
    const y0 = narrow ? lensCy + R + 28 : lensCy - rowH * 1.2;
    const maxW = env.W - env.pad - x0 - 30;
    phases.forEach((ph, i) => {
      const y = y0 + i * rowH;
      const active = i === pi;
      const done = i < pi;
      g.save();
      g.globalAlpha *= (i > pi ? 0.45 : 1) * ui;
      g.fillStyle = active ? (kind === 'none' ? hot : t.series[0]!) : done ? t.series[2]! : withAlpha(t.muted, 0.35);
      g.beginPath();
      g.arc(x0 + 10, y, 10, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = t.bg;
      g.font = `800 12px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(done ? '✓' : String(i + 1), x0 + 10, y + 0.5);
      let size = fs;
      const text = ph.text[env.lang];
      g.font = `${active ? 800 : 600} ${size}px ${t.font}`;
      const wd = g.measureText(text).width;
      if (wd > maxW) size = Math.max(11, Math.floor((size * maxW) / wd));
      g.font = `${active ? 800 : 600} ${size}px ${t.font}`;
      g.fillStyle = active ? t.text : t.muted;
      g.textAlign = 'left';
      g.fillText(text, x0 + 28, y + 0.5);
      g.restore();
    });
  }
}
