/**
 * Bühne für den animierten Oxidationsschritt: Das Molekül wandelt sich in der
 * gewählten Darstellung (Struktur-, Skelettformel, Kugel-Stab) um, die
 * beteiligten H- und O-Atome fliegen zwischen Molekül und einer Lupe auf die
 * Kupferoxid-Oberfläche des Drahts, Elektronen wandern zum Cu²⁺, der Draht
 * färbt sich um und die Oxidationszahl zählt hoch. Gezeichnet wird nur; alle
 * Zeitfenster und die Art des Schritts stehen in `model.ts`.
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
import { oxAt, oxidationNumber, oxPhaseIndex, oxPhases, oxWin, roman, type OxStep } from './model';

type Pt = { x: number; y: number };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpP = (a: Pt, b: Pt, k: number): Pt => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const quad = (a: Pt, c: Pt, b: Pt, k: number): Pt => {
  const u = 1 - k;
  return { x: u * u * a.x + 2 * u * k * c.x + k * k * b.x, y: u * u * a.y + 2 * u * k * c.y + k * k * b.y };
};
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
  /** Zeit seit Start in Sekunden */
  t: number;
  build: (c: OxStep['from']) => Molecule;
  /** Platz für das Molekül */
  box: { x: number; y: number; w: number; h: number };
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
  style: MoleculeStyle;
  bond: number;
  fm: Molecule;
  tm: Molecule;
  Pf: Pt[];
  Pt: Pt[];
  nhF: number;
  fromH: number[][];
  toH: number[][];
  /** abgehende H-Atome (Index in `fm`) mit zugehörigem Schweratom */
  leave: { h: number; atom: number }[];
  /** H-Atom, das beim O-Einschub von C an das neue O wandert (Index in `fm`), sonst −1 */
  move: number;
  /** übrig bleibende H-Atome: Index in `fm` → Index in `tm` */
  surv: Map<number, number>;
  shieldDir: number;
  ox0: number;
  ox1: number;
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
  const lists = hLists(mol, nh);
  lists.forEach((hs, i) => {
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
  const bond = Math.min(fitMolecule(fm, style, box.w, box.h * 0.86, env.narrow ? 62 : 96), fitMolecule(tm, style, box.w, box.h * 0.86, env.narrow ? 62 : 96));
  const o = { style, cx: box.x + box.w / 2, cy: box.y + box.h / 2, bond };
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
    const rest = fromH[i]!.filter((h) => !skip.has(h));
    rest.forEach((h, k) => {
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
  cache = { key, style, bond, fm, tm, Pf, Pt, nhF, fromH, toH, leave, move, surv, shieldDir, ox0: oxidationNumber(info.from, fc), ox1: oxidationNumber(info.to, fc) };
  return cache;
}

/** Strichlängen, an denen Bindungen vor dem Etikett enden, und Abstand der Doppelbindungslinien je Darstellung */
function bondMetrics(style: MoleculeStyle, bond: number): { cut: number; gap: number; stick: number } {
  if (style === 'lewis') return { cut: Math.max(10, Math.min(30, bond * 0.42)) * 0.55, gap: Math.max(3, bond * 0.12), stick: 0 };
  if (style === 'skeletal') return { cut: Math.max(10, Math.min(28, bond * 0.38)) * 0.6, gap: Math.max(3, bond * 0.14), stick: 0 };
  return { cut: 0, gap: Math.max(2, bond * 0.09) * 0.7 * 1.2, stick: Math.max(2, bond * 0.09) };
}

export function drawOxStage(env: StageEnv): void {
  const { g, theme: t, colors, info, style, box, t: time, narrow } = env;
  const tx = (de: string, en: string) => (env.lang === 'de' ? de : en);
  const P = prepare(env);
  const kind = info.kind;
  const w = (k: Parameters<typeof oxWin>[1]) => oxWin(kind, k, time);
  const bondPx = P.bond;
  const fc = info.from.fc;
  const U = easeInOut(w('bond'));
  const idle = kind === 'none';
  const shake = idle ? Math.sin(time * 34) * 3.2 * Math.sin(Math.PI * Math.min(1, w('pulse'))) : 0;
  const ink = (el: string) => atomColor(colors, el);
  const hRMol = style === 'ballstick' ? 0.2 * bondPx : Math.max(7, Math.min(16, bondPx * 0.27));
  const dark = t.dark;

  /* ---------- Geometrie der Lupe ---------- */
  const R = narrow ? 76 : 92;
  const lensCx = narrow ? Math.max(env.tube.x + 24 + R + 18, (env.tube.x + env.W) / 2 + 10) : env.tube.x + 44 + R + 30;
  const lensCy = env.tube.bottom - env.tube.h * 0.55 + (narrow ? 18 : 0);
  const bandTop = lensCy + 0.3 * R;
  const rCu = 0.18 * R;
  const rO = 0.23 * R;
  const rH = Math.max(7, 0.115 * R);
  const cuPos: Pt = { x: lensCx - 0.3 * R + shake * 0.5, y: bandTop - rCu };
  const oPos: Pt = { x: lensCx + 0.2 * R + shake * 0.5, y: bandTop - rO };
  const hDir = [(-112 * Math.PI) / 180, (-38 * Math.PI) / 180];
  const hAtO = (k: number): Pt => ({ x: oPos.x + Math.cos(hDir[k]!) * (rO + rH * 0.85), y: oPos.y + Math.sin(hDir[k]!) * (rO + rH * 0.85) });

  /* ---------- Molekül in Bewegung ---------- */
  const mShake = shake;
  const heavy = (i: number): Pt => {
    const a = P.Pf[i]!;
    const b = P.Pt[i] ?? a;
    const q = lerpP(a, b, U);
    return { x: q.x + mShake, y: q.y };
  };
  /** Lage eines mitgeführten H-Atoms (bleibt am Schweratom, wandert zu seinem Platz im Produkt) */
  const hFollow = (h: number, atom: number): Pt => {
    const target = P.surv.get(h);
    const a = P.Pf[h]!;
    const b = target !== undefined ? P.Pt[target]! : a;
    const q = lerpP(a, b, U);
    void atom;
    return { x: q.x + mShake, y: q.y };
  };
  /** H-Atom, das noch am Molekül hängt (Ausgangslage mit der Bewegung des Schweratoms) */
  const hHome = (h: number, atom: number): Pt => {
    const hp = P.Pf[h]!;
    const ap = P.Pf[atom]!;
    const c = heavy(atom);
    return { x: c.x + hp.x - ap.x, y: c.y + hp.y - ap.y };
  };

  const pulseK = Math.sin(Math.PI * Math.min(1, w('pulse')));
  const fly1 = easeInOut(w('fly1'));
  const fly2 = easeInOut(w('fly2'));
  const hop1 = w('hop1');
  const hop2 = w('hop2');
  const wireK = kind === 'none' ? 0 : easeInOut(w('wire'));
  const oxK = w('ox');
  const joinK = easeInOut(w('join'));
  const floatK = w('float');

  // Ladungen in der Lupe
  const cuCharge = kind === 'none' ? 2 : 2 - (hop1 >= 1 ? 1 : 0) - (hop2 >= 1 ? 1 : 0);
  const cuFrac = kind === 'none' ? 0 : (hop1 >= 1 ? 0.5 : hop1 > 0.6 ? 0.25 : 0) + (hop2 >= 1 ? 0.5 : hop2 > 0.6 ? 0.25 : 0);

  /* ---------- Überschrift ---------- */
  const phases = oxPhases(info);
  const pi = oxPhaseIndex(info, time);
  const headSize = narrow ? 13 : 16;
  const headText = `${tx('Schritt', 'Step')} ${env.stepNo} · ${pi >= 0 ? phases[pi]!.text[env.lang] : tx('Oxidieren', 'Oxidising')}`;
  {
    g.save();
    let size = headSize;
    g.font = `800 ${size}px ${t.font}`;
    const maxW = env.W - 2 * env.pad;
    const wd = g.measureText(headText).width;
    if (wd > maxW) size = Math.max(11, Math.floor((size * maxW) / wd));
    g.font = `800 ${size}px ${t.font}`;
    g.fillStyle = kind === 'none' ? t.series[3]! : t.series[0]!;
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    g.fillText(headText, env.pad, env.pad + 12);
    g.restore();
  }

  /* ---------- Reagenzglas und Lupe ---------- */
  const wireColor = mixColor(env.cuoColor, env.cuColor, wireK);
  env.drawTube(wireColor, wireK > 0.5 ? tx('Cu, kupferrot', 'Cu, copper red') : kind === 'none' && w('cross') > 0.3 ? tx('bleibt schwarz', 'stays black') : tx('CuO, schwarz', 'CuO, black'), wireK > 0.5 ? t.series[1]! : t.muted);
  const wireMark: Pt = { x: env.tube.x, y: env.tube.bottom - env.tube.h * 0.3 };
  g.save();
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
  g.beginPath();
  g.arc(lensCx, lensCy, R, 0, Math.PI * 2);
  g.clip();
  g.fillStyle = mixColor(t.bg, t.series[5]!, dark ? 0.12 : 0.07);
  g.fillRect(lensCx - R, lensCy - R, 2 * R, 2 * R);
  // Drahtoberfläche mit Atomgitter
  g.fillStyle = wireColor;
  g.fillRect(lensCx - R, bandTop, 2 * R, R * 1.1);
  g.fillStyle = withAlpha(mixColor(wireColor, '#ffffff', 0.22), 0.55);
  for (let row = 0; row < 3; row++) {
    for (let col = -5; col <= 5; col++) {
      const x = lensCx + (col + (row % 2) * 0.5) * 0.3 * R;
      const y = bandTop + (row + 0.7) * 0.27 * R;
      g.beginPath();
      g.arc(x, y, 0.1 * R, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  g.save();
  g.strokeStyle = t.muted;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(lensCx, lensCy, R, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  // Beschriftung der Lupe
  g.save();
  g.font = `600 ${narrow ? 11 : 12}px ${t.font}`;
  g.fillStyle = t.muted;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.fillText(tx('Teilchen am Draht', 'Particles on the wire'), lensCx, lensCy - R - 6);
  g.restore();

  const cuColor = mixColor(colors.cu2, env.cuColor, cuFrac * 2 > 1 ? 1 : cuFrac * 2);
  const drawCu = (): void => {
    const glow = kind === 'none' ? 0 : pulseK * 0.9 * (cuCharge > 0 ? 1 : 0) * (kind === 'insertO' ? 0.3 : 0.6);
    if (glow > 0.02) drawGlow(g, cuPos.x, cuPos.y, rCu * 3.2, t.series[0]!, glow, time * 3);
    drawSphere(g, cuPos.x, cuPos.y, rCu, cuColor, { dark });
    drawSphereLabel(g, 'Cu', cuPos.x, cuPos.y, rCu, cuColor, t);
    if (cuCharge > 0) drawChargeBadge(g, cuPos.x + rCu * 0.85, cuPos.y - rCu * 0.85, cuCharge, Math.max(7, rCu * 0.46), t);
  };
  drawCu();

  /* ---------- Sauerstoff-Teilchen der Lupe ---------- */
  const oColor = ink('O');
  const protons = kind === 'dehydro' ? (hop1 > 0 ? 1 : 0) + (hop2 > 0 ? 1 : 0) : 0;
  const waterFloat = easeInOut(floatK);
  const waterOff: Pt = { x: R * 0.75 * waterFloat + Math.sin(floatK * 9) * 4 * waterFloat, y: -R * 1.2 * waterFloat };
  const waterAlpha = kind === 'dehydro' ? 1 - span01(floatK, 0.3, 0.95) : 1;
  let oCenter: Pt = oPos;
  let oAlpha = 1;
  let oRadius = rO;
  let oFlying = false;
  if (kind === 'insertO') {
    const target = P.Pt[info.newO]!;
    const c = arcControl(oPos, target, 0.22);
    oCenter = quad(oPos, c, target, fly1);
    oRadius = lerp(rO, hRMol * 1.35, fly1);
    oFlying = fly1 < 1;
  } else if (kind === 'dehydro') {
    oCenter = { x: oPos.x + waterOff.x, y: oPos.y + waterOff.y };
    oAlpha = waterAlpha;
  }
  const oLabelCharge = kind === 'dehydro' ? -2 + protons : kind === 'insertO' ? -2 : -2;
  {
    // Glühen vor dem Start
    if (kind === 'insertO' && pulseK > 0.02 && fly1 < 0.3) drawGlow(g, oCenter.x, oCenter.y, rO * 3, t.series[3]!, pulseK, time * 3);
    if (kind === 'none') drawGlow(g, oCenter.x, oCenter.y, rO * 2.6, t.series[3]!, pulseK * 0.5, time * 3);
    if (!(kind === 'insertO' && fly1 >= 1)) {
      g.save();
      g.globalAlpha *= oAlpha;
      drawSphere(g, oCenter.x, oCenter.y, oRadius, oColor, { dark });
      drawSphereLabel(g, 'O', oCenter.x, oCenter.y, oRadius, oColor, t);
      const showBadge = oLabelCharge !== 0 && (kind !== 'insertO' || fly1 < 0.3);
      if (showBadge) drawChargeBadge(g, oCenter.x + oRadius * 0.85, oCenter.y - oRadius * 0.85, oLabelCharge, Math.max(7, oRadius * 0.46), t);
      g.restore();
    }
  }

  /* ---------- Molekül ---------- */
  const mid = { atoms: [] as { el: string; x: number; y: number }[], bonds: [] as { a: number; b: number; order: 1 | 2 | 3 }[] };
  const map = new Map<number, number>();
  const add = (key: number, el: string, p: Pt) => {
    map.set(key, mid.atoms.length);
    mid.atoms.push({ el, x: p.x, y: p.y });
  };
  const leaveSet = new Set(P.leave.map((l) => l.h));
  const bondOrderNow = kind === 'dehydro' && w('bond') >= 1 ? 2 : 1;
  for (let i = 0; i < P.nhF; i++) add(i, P.fm.atoms[i]!.el, heavy(i));
  // H-Atome, die bleiben
  for (let h = P.nhF; h < P.fm.atoms.length; h++) {
    if (leaveSet.has(h) || h === P.move) continue;
    const b = P.fm.bonds.find((bd) => bd.a === h || bd.b === h)!;
    add(h, 'H', hFollow(h, b.a === h ? b.b : b.a));
  }
  // beim O-Einschub: neues O (und das gewanderte H) werden Teil des Moleküls, sobald sie angekommen sind
  const newOIn = kind === 'insertO' && fly1 >= 1;
  const moveIn = kind === 'insertO' && fly2 >= 1;
  const newOKey = 10000;
  const moveKey = 10001;
  if (newOIn) add(newOKey, 'O', { x: P.Pt[info.newO]!.x + mShake, y: P.Pt[info.newO]!.y });
  if (moveIn) add(moveKey, 'H', { x: P.Pt[P.toH[info.newO]![0]!]!.x + mShake, y: P.Pt[P.toH[info.newO]![0]!]!.y });
  // Bindungen
  for (const b of P.fm.bonds) {
    const a = map.get(b.a);
    const c = map.get(b.b);
    if (a === undefined || c === undefined) continue;
    const isCO = (b.a === fc && b.b === info.oxygen) || (b.b === fc && b.a === info.oxygen);
    mid.bonds.push({ a, b: c, order: isCO && kind === 'dehydro' ? bondOrderNow : b.order });
  }
  if (newOIn) mid.bonds.push({ a: map.get(fc)!, b: map.get(newOKey)!, order: 1 });
  if (moveIn) mid.bonds.push({ a: map.get(newOKey)!, b: map.get(moveKey)!, order: 1 });

  // Hervorhebung der funktionellen Gruppe
  const cPos = heavy(fc);
  const oAtomPos = kind === 'dehydro' ? heavy(info.oxygen) : info.oxygen >= 0 ? heavy(info.oxygen) : null;
  g.save();
  g.fillStyle = withAlpha(t.series[0]!, 0.15);
  for (const q of [cPos, oAtomPos, newOIn && !oFlying ? { x: P.Pt[info.newO]!.x + mShake, y: P.Pt[info.newO]!.y } : null]) {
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
    g.lineWidth = style === 'ballstick' ? width : Math.max(1.3, Math.min(2.6, bondPx * 0.045));
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    g.restore();
  };

  // zweite C=O-Linie wächst aus der Einfachbindung
  if (kind === 'dehydro' && w('bond') < 1) {
    const k = easeInOut(span01(w('bond'), 0.1, 1));
    const A = heavy(fc);
    const B = heavy(info.oxygen);
    const len = Math.hypot(B.x - A.x, B.y - A.y) || 1;
    const ux = (B.x - A.x) / len;
    const uy = (B.y - A.y) / len;
    const mx = (A.x + B.x) / 2 - uy * 0 + 0;
    const my = (A.y + B.y) / 2;
    const half = Math.max(0, (len - 2 * bm.cut) / 2) * k;
    const off = bm.gap * 1.0 + (bm.stick ? bm.stick * 0.6 : 0);
    const nx = -uy * off;
    const ny = ux * off;
    const hot = withAlpha(t.series[3]!, 0.45 * (1 - k));
    stick({ x: mx - ux * half + nx, y: my - uy * half + ny }, { x: mx + ux * half + nx, y: my + uy * half + ny }, bm.stick * 0.7, Math.min(1, k * 3));
    if (k > 0) {
      g.save();
      g.strokeStyle = hot;
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(mx - ux * half + nx, my - uy * half + ny);
      g.lineTo(mx + ux * half + nx, my + uy * half + ny);
      g.stroke();
      g.restore();
    }
  }
  // Blitz, wenn die Doppelbindung fertig ist
  if (kind === 'dehydro') {
    const f = span01(time, 2.2, 2.55);
    if (f > 0 && f < 1 && oAtomPos) {
      g.save();
      g.strokeStyle = withAlpha(t.series[3]!, 0.8 * (1 - f));
      g.lineWidth = 3;
      g.beginPath();
      g.arc((cPos.x + oAtomPos.x) / 2, (cPos.y + oAtomPos.y) / 2, bondPx * (0.3 + f * 0.7), 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  }

  /** H-Kugel (frei, mit Schein) */
  const drawH = (p: Pt, r: number, glow: number, charge: number, alpha = 1): void => {
    if (alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    if (glow > 0.02) drawGlow(g, p.x, p.y, r * 3.4, t.series[3]!, glow, time * 3);
    const col = ink('H');
    drawSphere(g, p.x, p.y, r, col, { dark });
    drawSphereLabel(g, 'H', p.x, p.y, r, col, t);
    if (charge !== 0) drawChargeBadge(g, p.x + r * 0.85, p.y - r * 0.85, charge, Math.max(6, r * 0.5), t);
    g.restore();
  };

  /* ---------- abgehende H-Atome (Alkohol → Aldehyd/Keton) ---------- */
  if (kind === 'dehydro') {
    const flights = [fly1, fly2];
    P.leave.forEach((l, k) => {
      const f = flights[k]!;
      const home = hHome(l.h, l.atom);
      const target = hAtO(k);
      const c = arcControl(home, target, k === 0 ? 0.18 : -0.12);
      const p = f <= 0 ? home : quad(home, c, target, f);
      const r = lerp(hRMol, rH, f);
      const hop = k === 0 ? hop1 : hop2;
      const chg = hop > 0 ? 1 : 0;
      const alpha = waterAlpha;
      // Bindung zum Mutteratom streckt sich und reißt
      const bondFade = 1 - span01(f, 0.05, 0.4);
      if (bondFade > 0.02) {
        const a = heavy(l.atom);
        stick(a, p, Math.max(2, bondPx * 0.09), bondFade * (style === 'ballstick' ? 1 : 0.9));
      }
      const wp = { x: p.x + (f >= 1 ? waterOff.x : 0), y: p.y + (f >= 1 ? waterOff.y : 0) };
      // H-Atom im Wasser-Molekül: O–H-Bindung
      if (joinK > 0 && f >= 1) {
        g.save();
        g.globalAlpha *= waterAlpha * joinK;
        g.strokeStyle = t.text;
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(oCenter.x, oCenter.y);
        g.lineTo(wp.x, wp.y);
        g.stroke();
        g.restore();
      }
      drawH(wp, r, pulseK * (f < 0.05 ? 1 : Math.max(0, 1 - f * 3)), joinK > 0.5 ? 0 : chg, alpha);
    });
    // Beschriftung H₂O
    if (floatK > 0.02) {
      g.save();
      g.globalAlpha *= waterAlpha;
      g.font = `800 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText('H₂O', oCenter.x + rO + rH + 6, oCenter.y);
      g.restore();
    }
  }

  /* ---------- H-Atom wandert von C zum neuen O (O-Einschub) ---------- */
  if (kind === 'insertO' && !moveIn) {
    const home = hHome(P.move, fc);
    const target = { x: P.Pt[P.toH[info.newO]![0]!]!.x + mShake, y: P.Pt[P.toH[info.newO]![0]!]!.y };
    const c = arcControl(home, target, -0.35);
    const p = fly2 <= 0 ? home : quad(home, c, target, fly2);
    if (fly2 < 0.4) stick(heavy(fc), p, Math.max(2, bondPx * 0.09), 1 - span01(fly2, 0.05, 0.4));
    drawH(p, hRMol, pulseK * (fly2 < 0.05 ? 1 : 0.6), 0);
  }
  // O fliegt zum Molekül
  if (kind === 'insertO' && oFlying) {
    // Bindungslinie C–O entsteht während der Annäherung
    const f = span01(fly1, 0.55, 1);
    if (f > 0) stick(heavy(fc), oCenter, Math.max(2, bondPx * 0.09), f * 0.9);
  }
  // Ankunft: kurzer Blitz am O
  if (kind === 'insertO') {
    const f = span01(time, 2.05, 2.45);
    if (f > 0 && f < 1) {
      const q = P.Pt[info.newO]!;
      g.save();
      g.strokeStyle = withAlpha(t.series[3]!, 0.8 * (1 - f));
      g.lineWidth = 3;
      g.beginPath();
      g.arc(q.x + mShake, q.y, bondPx * (0.25 + f * 0.6), 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  }
  // H-Atome bleiben beim Pulsieren im Molekül sichtbar (Skelettformel blendet sie sonst aus)
  if (kind === 'dehydro' && fly1 <= 0) {
    // abgehende H-Atome vor dem Flug zeichnen (sie sind nicht Teil des Moleküls oben)
    P.leave.forEach((l, k) => {
      if ((k === 0 ? fly1 : fly2) > 0) return;
      drawH(hHome(l.h, l.atom), hRMol, pulseK, 0, Math.min(1, w('in') * 3 + 0.3));
    });
  } else if (kind === 'dehydro' && fly2 <= 0) {
    drawH(hHome(P.leave[1]!.h, P.leave[1]!.atom), hRMol, pulseK, 0);
  }

  /* ---------- Elektronen ---------- */
  const eCol = t.series[0]!;
  const drawE = (p: Pt, label: boolean, alpha: number): void => {
    g.save();
    g.globalAlpha *= alpha;
    drawGlow(g, p.x, p.y, 15, eCol, 1.4, time * 5);
    g.fillStyle = eCol;
    g.beginPath();
    g.arc(p.x, p.y, narrow ? 4 : 5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = t.bg;
    g.lineWidth = 1.4;
    g.stroke();
    if (label) {
      g.font = `800 ${narrow ? 11 : 13}px ${t.font}`;
      g.fillStyle = eCol;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText('e⁻', p.x + 9, p.y - 7);
    }
    g.restore();
  };
  const eFlash = (p: Pt, f: number): void => {
    if (f <= 0 || f >= 1) return;
    g.save();
    g.strokeStyle = withAlpha(eCol, 0.8 * (1 - f));
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(p.x, p.y, rCu * (1.1 + f * 0.9), 0, Math.PI * 2);
    g.stroke();
    g.restore();
  };
  if (kind === 'dehydro') {
    [hop1, hop2].forEach((h, k) => {
      if (h <= 0 || h >= 1) {
        eFlash(cuPos, h >= 1 ? span01(h, 1, 1) : 0);
        return;
      }
      const a = hAtO(k);
      const c = { x: (a.x + cuPos.x) / 2 - 0.12 * R, y: Math.min(a.y, cuPos.y) - 0.28 * R };
      drawE(quad(a, c, cuPos, easeInOut(h)), k === 0, 1 - span01(h, 0.9, 1));
    });
    eFlash(cuPos, span01(time, 2.5, 2.85) < 1 ? span01(time, 2.5, 2.85) : 0);
    eFlash(cuPos, span01(time, 2.65, 3.0) < 1 ? span01(time, 2.65, 3.0) : 0);
  } else if (kind === 'insertO') {
    const src = heavy(fc);
    [hop1, hop2].forEach((h, k) => {
      if (h <= 0 || h >= 1) return;
      const c = { x: (src.x + cuPos.x) / 2 + (k ? 0.12 : -0.05) * env.W, y: (src.y + cuPos.y) / 2 };
      drawE(quad(src, c, cuPos, easeInOut(h)), k === 0, 1 - span01(h, 0.92, 1));
    });
    eFlash(cuPos, span01(time, 3.0, 3.35) < 1 ? span01(time, 3.0, 3.35) : 0);
    eFlash(cuPos, span01(time, 3.2, 3.55) < 1 ? span01(time, 3.2, 3.55) : 0);
  }
  // Flug des O-Atoms über allen Ebenen (Funke)
  if (kind === 'insertO' && oFlying && fly1 > 0.02) {
    drawGlow(g, oCenter.x, oCenter.y, oRadius * 3, t.series[3]!, 0.9, time * 4);
    drawSphere(g, oCenter.x, oCenter.y, oRadius, oColor, { dark });
    drawSphereLabel(g, 'O', oCenter.x, oCenter.y, oRadius, oColor, t);
  }

  /* ---------- Schild mit der Oxidationszahl ---------- */
  const oxNow = oxAt(P.ox0, P.ox1, kind === 'none' ? 0 : oxK);
  {
    const q = cPos;
    const label = roman(oxNow);
    const fs = Math.max(9, Math.min(14, bondPx * 0.36));
    // Aufblitzen bei jeder Änderung
    const n = Math.abs(P.ox1 - P.ox0);
    let pop = 0;
    for (let i = 1; i <= n; i++) {
      const f = (oxK - i / (n + 1)) / 0.14;
      if (f >= 0 && f < 1) pop = Math.max(pop, 1 - f);
    }
    const sc = 1 + 0.35 * pop;
    g.save();
    g.font = `800 ${Math.max(11, fs)}px ${t.font}`;
    const wd = (g.measureText(label).width + 8) * sc;
    const dist = bondPx * 0.62 + wd * 0.2;
    const bx = q.x + Math.cos(P.shieldDir) * dist;
    const by = q.y + Math.sin(P.shieldDir) * dist;
    if (pop > 0) {
      g.fillStyle = withAlpha(t.series[3]!, 0.5 * pop);
      g.beginPath();
      g.arc(bx, by, fs * (1.3 + (1 - pop) * 1.4), 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = pop > 0.3 ? mixColor(t.series[1]!, t.series[3]!, pop) : t.series[1]!;
    roundRect(g, bx - wd / 2, by - fs * 0.75 * sc, wd, fs * 1.5 * sc, fs * 0.75 * sc);
    g.fill();
    g.fillStyle = t.bg;
    g.font = `800 ${Math.max(11, fs) * sc}px ${t.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, bx, by + 0.5);
    g.restore();
  }

  /* ---------- keine Reaktion ---------- */
  if (kind === 'none') {
    const f = easeOutBack(w('cross'));
    if (f > 0) {
      const c: Pt = { x: (cPos.x + (oAtomPos ? oAtomPos.x : cPos.x)) / 2, y: (cPos.y + (oAtomPos ? oAtomPos.y : cPos.y)) / 2 };
      const s = bondPx * 0.5 * f;
      g.save();
      g.lineCap = 'round';
      g.strokeStyle = t.series[3]!;
      g.lineWidth = Math.max(4, bondPx * 0.12);
      g.beginPath();
      g.moveTo(c.x - s, c.y - s);
      g.lineTo(c.x + s, c.y + s);
      g.moveTo(c.x + s, c.y - s);
      g.lineTo(c.x - s, c.y + s);
      g.stroke();
      g.restore();
      const label = tx('keine Reaktion', 'no reaction');
      g.save();
      g.globalAlpha *= Math.min(1, f);
      g.font = `800 ${narrow ? 13 : 16}px ${t.font}`;
      const wd = g.measureText(label).width + 22;
      const lx = lensCx + R + 24;
      const bx = narrow ? env.W / 2 : Math.min(env.W - env.pad - wd / 2, lx + wd / 2);
      const by = box.y + box.h + (narrow ? 6 : 6);
      g.fillStyle = t.series[3]!;
      roundRect(g, bx - wd / 2, by - 13, wd, 26, 13);
      g.fill();
      g.fillStyle = t.bg;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(label, bx, by + 0.5);
      g.restore();
    }
  }

  /* ---------- Phasenliste ---------- */
  {
    const fs = narrow ? 12 : 15;
    const rowH = narrow ? 24 : 32;
    const x0 = narrow ? env.pad + 4 : lensCx + R + 40;
    const y0 = narrow ? lensCy + R + 28 : lensCy - rowH * 1.2;
    const maxW = env.W - env.pad - x0 - 30;
    phases.forEach((ph, i) => {
      const y = y0 + i * rowH;
      const active = i === pi;
      const done = i < pi;
      const future = i > pi;
      g.save();
      g.globalAlpha *= future ? 0.45 : 1;
      g.fillStyle = active ? (kind === 'none' ? t.series[3]! : t.series[0]!) : done ? t.series[2]! : withAlpha(t.muted, 0.35);
      g.beginPath();
      g.arc(x0 + 10, y, 10, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = t.bg;
      g.font = `800 12px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(done ? '✓' : String(i + 1), x0 + 10, y + 0.5);
      let size = fs;
      g.font = `${active ? 800 : 600} ${size}px ${t.font}`;
      const text = ph.text[env.lang];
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
