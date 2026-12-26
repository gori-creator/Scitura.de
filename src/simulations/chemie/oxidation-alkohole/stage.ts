/**
 * Bühne für den animierten Oxidationsschritt: Das Molekül steht groß in der Mitte
 * und wandelt sich in der gewählten Darstellung (Struktur-, Skelettformel,
 * Kugel-Stab) um. Ruhiger Stil nach `docs/BEWEGUNG.md`: genau drei Effekte
 * (Hervorheben, Weg zeigen, Aufploppen), drei Kurven, flache Atome. Ein dünner
 * gestrichelter Pfad zeigt, wohin ein Teilchen geht, dann gleitet es darauf; neue
 * Bindungen zeichnen sich als Strich, brechende ziehen sich zu ihren Atomen
 * zurück; Elektronen fahren den gezeichneten Elektronenpfeil entlang. Optional zeigt
 * eine Lupe die Teilchen am Draht. Gezeichnet wird nur; Zeitfenster und Schrittart
 * stehen in `model.ts`, die Kurven in `track.ts`. Farben nur aus dem Theme.
 */
import { motion, roundRect, withAlpha } from '../../../sim-core';
import {
  atomColor,
  ballRadius,
  drawChargeBadge,
  drawGrowingArrow,
  drawMolecule,
  drawSphereLabel,
  electronArrowPoint,
  fitMolecule,
  freeDirections,
  mixColor,
  moleculeExtent,
  moleculeLayout,
  type AtomColors,
  type ChemTheme,
  type Molecule,
  type MoleculeStyle,
} from '../../../sim-core/chem';
import { oxAt, oxidationNumber, oxPhaseIndex, oxPhases, oxWin, roman, type OxStep } from './model';
import { oxTrack } from './track';

type Pt = { x: number; y: number };
export interface Spot {
  cx: number;
  cy: number;
  bond: number;
}
const { move, enter, span, popScale, highlightDisc, showPath, curvePoint, arcControl, STROKE, SUBTITLE_SHIFT } = motion;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpP = (a: Pt, b: Pt, k: number): Pt => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });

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
  /** Richtung, in der Elektronenpfeile das Molekül verlassen (frei, bevorzugt nach unten, nicht die des Schildes) */
  exitDir: number;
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
      if ((b.a !== fc && b.b !== fc) || (style === 'skeletal' && (b.a >= nh || b.b >= nh))) continue;
      const j = b.a === fc ? b.b : b.a;
      nbAng.push(Math.atan2(P[j]!.y - P[fc]!.y, P[j]!.x - P[fc]!.x));
    }
  }
  const gap = (a: number) => Math.min(Math.PI, ...nbAng.map((n) => Math.abs(((a - n + 3 * Math.PI) % (2 * Math.PI)) - Math.PI)));
  const shieldDir = [45, 135, 90, -45, -135, -90, 0, 180].map((d) => (d * Math.PI) / 180).reduce((best, a) => (gap(a) > gap(best) + 0.05 ? a : best));
  const cand = [45, 135, 90, -45, -135, -90, 0, 180].map((d) => (d * Math.PI) / 180).filter((a) => a !== shieldDir);
  const exitDir = cand.reduce((best, a) => (gap(a) + (Math.sin(a) > 0.1 ? 0.35 : 0) > gap(best) + (Math.sin(best) > 0.1 ? 0.35 : 0) + 0.05 ? a : best));
  cache = { exitDir, key, bond, fm, tm, Pf, Pt, nhF, toH, leave, move, surv, shieldDir, ox0: oxidationNumber(info.from, fc), ox1: oxidationNumber(info.to, fc), center };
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
  const T = oxTrack(kind);
  const v = (key: string) => T.at(time, key);
  const bondPx = P.bond;
  const fc = info.from.fc;
  const ink = (el: string) => atomColor(colors, el);
  /** Akzentfarbe des Themes: Hervorheben, Pfade, Elektronen; Rot nur für „keine Reaktion“ */
  const accent = t.series[0]!;
  const warn = t.series[3]!;
  const ball = style !== 'lewis' && style !== 'skeletal';

  const inK = v('in');
  const outK = v('out');
  const ui = inK * (1 - outK);
  const hiIn = v('pulse');
  const hiOut = kind === 'none' ? outK : v('wire');
  const hi = hiIn * (1 - hiOut);

  const U = v('bond');
  // keine Reaktion: Molekül pendelt gedämpft wenige Male seitlich
  const swayT = kind === 'none' ? span(time, 1.0, 4.0) : 0;
  const sway = Math.sin(6 * Math.PI * swayT) * Math.exp(-2.4 * swayT) * 0.15 * bondPx;
  const hR = ball ? ballRadius('H') * bondPx : Math.max(8, Math.min(20, bondPx * 0.27));
  const oR = ball ? ballRadius('O') * bondPx : hR * 1.3;

  /* ---------- Geometrie von Draht, Lupe und Zielpunkt ---------- */
  const wireMark: Pt = { x: env.tube.x, y: env.tube.bottom - env.tube.h * 0.3 };
  const R = narrow ? 76 : 92;
  const lensCx = narrow ? Math.max(env.tube.x + 24 + R + 18, (env.tube.x + env.W) / 2 + 10) : env.tube.x + 44 + R + 30;
  const lensCy = env.tube.bottom - env.tube.h * 0.55 + (narrow ? 18 : 0);
  const bandTop = lensCy + 0.3 * R;
  const rCu = 0.18 * R;
  const rO = 0.23 * R;
  const rH = Math.max(7, 0.115 * R);
  const cuPos: Pt = { x: lensCx - 0.3 * R, y: bandTop - rCu };
  const oPos: Pt = { x: lensCx + 0.2 * R, y: bandTop - rO };
  const hDir = [(-112 * Math.PI) / 180, (-38 * Math.PI) / 180];
  const hAtO = (k: number): Pt => ({ x: oPos.x + Math.cos(hDir[k]!) * (rO + rH * 0.85), y: oPos.y + Math.sin(hDir[k]!) * (rO + rH * 0.85) });
  const tgtH = (k: number): Pt => (lupe ? hAtO(k) : { x: wireMark.x, y: wireMark.y + (k === 0 ? -16 : 16) });
  const tgtE: Pt = lupe ? cuPos : wireMark;
  const oStart: Pt = lupe ? oPos : wireMark;

  /* ---------- Molekül in Bewegung ---------- */
  const heavy = (i: number): Pt => {
    const q = lerpP(P.Pf[i]!, P.Pt[i] ?? P.Pf[i]!, U);
    return { x: q.x + sway, y: q.y };
  };
  const hFollow = (h: number): Pt => {
    const target = P.surv.get(h);
    const a = P.Pf[h]!;
    const q = lerpP(a, target !== undefined ? P.Pt[target]! : a, U);
    return { x: q.x + sway, y: q.y };
  };
  /** Ort eines H-Atoms an seinem Schweratom (folgt dem Atom während der Umordnung) */
  const hHome = (h: number, atom: number): Pt => {
    const c = heavy(atom);
    return { x: c.x + P.Pf[h]!.x - P.Pf[atom]!.x, y: c.y + P.Pf[h]!.y - P.Pf[atom]!.y };
  };
  const bm = bondMetrics(style, bondPx);
  const lineW = style === 'ballstick' ? Math.max(2, bondPx * 0.09) : Math.max(1.3, Math.min(2.8, bondPx * 0.045));
  const inkLine = style === 'ballstick' ? mixColor(t.muted, '#000000', 0.2) : t.text;

  /** Strich von Anteil f0 bis f1 der Strecke a→b (px-Kürzung `cut` an beiden Enden) */
  const seg = (a: Pt, b: Pt, f0: number, f1: number, width: number, alpha: number, color: string, cutA = bm.cut, cutB = cutA): void => {
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const s = Math.max(f0, cutA / len);
    const e = Math.min(f1, 1 - cutB / len);
    if (e <= s || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    g.lineCap = 'round';
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(lerp(a.x, b.x, s), lerp(a.y, b.y, s));
    g.lineTo(lerp(a.x, b.x, e), lerp(a.y, b.y, e));
    g.stroke();
    g.restore();
  };
  /** Strichende am Atom: Kugelrand im Kugel-Stab-Modell, sonst Abstand zum Elementsymbol */
  const cutOf = (el: string): number => (ball ? ballRadius(el) * bondPx * 0.92 : bm.cut);
  /** Brechende Bindung: beide Hälften werden dünner, blenden aus und ziehen sich zu ihren Atomen zurück (d: 0 … 1) */
  const breakBond = (a: Pt, b: Pt, d: number, elA: string): void => {
    if (d >= 1 || style === 'skeletal') return;
    const m = 0.5 * (1 - d);
    const wd = lineW * (1 - 0.55 * d);
    seg(a, b, 0, m, wd, 1 - d, inkLine, cutOf(elA), cutOf('H'));
    seg(a, b, 1 - m, 1, wd, 1 - d, inkLine, cutOf(elA), cutOf('H'));
  };

  /** Flaches Atom: Kreis in Elementfarbe, feine Kontur, Symbol; `ring` = Akzentring (hervorgehoben) */
  const flatAtom = (p: Pt, r: number, el: string, alpha = 1, ring = 0): void => {
    if (alpha <= 0.01 || r <= 0) return;
    const fill = ink(el);
    g.save();
    g.globalAlpha *= alpha;
    g.fillStyle = fill;
    g.beginPath();
    g.arc(p.x, p.y, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = mixColor(fill, t.text, 0.4);
    g.lineWidth = 1.2;
    g.stroke();
    if (ring > 0.01) {
      g.strokeStyle = withAlpha(accent, ring);
      g.lineWidth = STROKE.normal;
      g.beginPath();
      g.arc(p.x, p.y, r + 2.6, 0, Math.PI * 2);
      g.stroke();
    }
    drawSphereLabel(g, el, p.x, p.y, r, fill, t);
    g.restore();
  };
  /** Ladung als Schild, das beim Wechsel aufploppt: alte Zahl blendet aus, neue wächst 0,9 → 1,06 → 1 (k = 0 … 1 des Wechsels) */
  const badge = (p: Pt, r: number, from: number, to: number, k: number): void => {
    const draw = (c: number, a: number, sc: number) => {
      if (c === 0 || a <= 0.01) return;
      g.save();
      g.globalAlpha *= a;
      g.translate(p.x, p.y);
      g.scale(sc, sc);
      drawChargeBadge(g, 0, 0, c, r, t);
      g.restore();
    };
    draw(from, 1 - enter(span(k, 0, 0.5)), 1);
    draw(to, enter(span(k, 0, 0.5)), popScale(k));
  };
  /**
   * Elektron: Elektronenpfeil zeichnet sich, ein flacher Punkt fährt darauf entlang, der Pfeil
   * blendet danach aus. Ohne Lupe läuft der Pfeil außen um das Molekül (kubische Kurve mit
   * den Kontrollpunkten `c1`, `c2`), damit er keine Bindung und kein Atom schneidet.
   */
  const electron = (key: string, from: Pt, to: Pt, bend: number, label: boolean, route?: [Pt, Pt]): void => {
    const d = v(`${key}.draw`);
    const gl = v(`${key}.glide`);
    const st = v(`${key}.settle`);
    if (d <= 0.001 || st >= 1) return;
    let p: Pt;
    if (route) {
      const [c1, c2] = route;
      const at = (k: number): Pt => {
        const u = 1 - k;
        return { x: u * u * u * from.x + 3 * u * u * k * c1.x + 3 * u * k * k * c2.x + k * k * k * to.x, y: u * u * u * from.y + 3 * u * u * k * c1.y + 3 * u * k * k * c2.y + k * k * k * to.y };
      };
      g.save();
      g.globalAlpha *= (1 - st) * 0.9;
      g.strokeStyle = accent;
      g.fillStyle = accent;
      g.lineWidth = STROKE.thin + 0.3;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(from.x, from.y);
      const n = 60;
      for (let i = 1; i <= n; i++) {
        const q = at((i / n) * d);
        g.lineTo(q.x, q.y);
      }
      g.stroke();
      const tip = at(d);
      const back = at(Math.max(0, d - 0.03));
      const ang = Math.atan2(tip.y - back.y, tip.x - back.x);
      const hl = (narrow ? 8 : 10) * Math.min(1, d * 4);
      g.translate(tip.x, tip.y);
      g.rotate(ang);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-hl, -hl * 0.45);
      g.lineTo(-hl, hl * 0.45);
      g.closePath();
      g.fill();
      g.restore();
      p = at(gl);
    } else {
      drawGrowingArrow(g, { from, to, bend, kind: 'single', color: accent, grow: d, alpha: (1 - st) * 0.9, lineWidth: STROKE.thin + 0.3, head: narrow ? 8 : 10 });
      p = electronArrowPoint(from, to, gl, bend);
    }
    const a = span(d, 0.5, 1) * (1 - st);
    g.save();
    g.globalAlpha *= a;
    g.fillStyle = accent;
    g.beginPath();
    g.arc(p.x, p.y, narrow ? 3.2 : 4, 0, Math.PI * 2);
    g.fill();
    if (label) {
      g.font = `700 ${narrow ? 11 : 13}px ${t.font}`;
      g.fillStyle = accent;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText('e⁻', p.x + 8, p.y - 9);
    }
    g.restore();
  };
  /** Außenroute eines Elektronenpfeils: erst aus dem Molekül heraus, unter ihm entlang, dann zum Draht; k = 0, 1 laufen parallel mit Abstand */
  const outerRoute = (k: number, from: Pt): [Pt, Pt] => {
    let bottom = -Infinity;
    for (const q of [...P.Pf, ...P.Pt]) bottom = Math.max(bottom, q.y);
    const yLow = bottom + bondPx * (0.75 + 0.4 * k);
    const ex = Math.cos(P.exitDir);
    const ey = Math.sin(P.exitDir);
    const c1: Pt = { x: from.x + ex * bondPx * (1.3 + 0.4 * k), y: Math.max(from.y + ey * bondPx * (1.3 + 0.4 * k), yLow - bondPx * 0.2) };
    const c2: Pt = { x: tgtE.x + bondPx * (0.9 + 0.3 * k), y: yLow };
    return [c1, c2];
  };

  /* ---------- Überschrift: Untertitel gleiten weich ein und aus ---------- */
  const phases = oxPhases(info);
  const pi = oxPhaseIndex(info, time);
  {
    const subs = [{ at: 0, text: { de: 'Oxidieren', en: 'Oxidising' } }, ...phases.map((p) => ({ at: p.at, text: p.text }))];
    const prefix = `${tx('Schritt', 'Step')} ${env.stepNo} ·  `;
    let size = narrow ? 13 : 16;
    const widest = (s: number) => {
      g.font = `800 ${s}px ${t.font}`;
      const pw = g.measureText(prefix).width;
      return pw + Math.max(...subs.map((s2) => g.measureText(s2.text[env.lang]).width));
    };
    const maxW = env.W - 2 * env.pad;
    const wd = widest(size);
    if (wd > maxW) size = Math.max(11, Math.floor((size * maxW) / wd));
    g.save();
    g.globalAlpha *= ui;
    g.font = `800 ${size}px ${t.font}`;
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    g.fillStyle = kind === 'none' ? warn : accent;
    g.fillText(prefix, env.pad, env.pad + 8);
    const x0 = env.pad + g.measureText(prefix).width;
    g.fillStyle = t.text;
    subs.forEach((s, i) => {
      const next = subs[i + 1];
      // erst blendet der alte Text aus, dann gleitet der neue ein (nie beide zugleich)
      const aIn = i === 0 ? 1 : enter(span(time, s.at, s.at + 0.6));
      const aOut = next ? enter(span(time, next.at - 0.4, next.at)) : 0;
      const a = aIn * (1 - aOut);
      if (a <= 0.01) return;
      g.globalAlpha = ui * a;
      g.fillText(s.text[env.lang], x0, env.pad + 8 + (1 - aIn) * SUBTITLE_SHIFT - aOut * SUBTITLE_SHIFT);
    });
    g.restore();
  }

  /* ---------- Reagenzglas (immer) ---------- */
  const wireK = kind === 'none' ? 0 : v('wire');
  const wireColor = mixColor(env.cuoColor, env.cuColor, wireK);
  env.drawTube(wireColor, wireK > 0.5 ? tx('Cu, kupferrot', 'Cu, copper red') : kind === 'none' && v('cross.a') > 0.3 ? tx('bleibt schwarz', 'stays black') : tx('CuO, schwarz', 'CuO, black'), wireK > 0.5 ? t.series[1]! : t.muted);

  /* ---------- Lupe ---------- */
  const oColor = ink('O');
  const floatK = v('float');
  const waterFade = kind === 'dehydro' ? 1 - move(span(v('float.lin'), 0.3, 0.95)) : 1;
  const waterOff: Pt = { x: R * 0.75 * floatK, y: -R * 1.2 * floatK };
  const cuFrac = kind === 'none' ? 0 : kind === 'dehydro' ? 0.5 * v('hop1.settle') + 0.5 * v('hop2.settle') : 0.5 * v('hop1.settle') + 0.5 * v('hop2.settle');
  const cuColor = mixColor(colors.cu2, env.cuColor, cuFrac);
  if (lupe) {
    g.save();
    g.globalAlpha *= ui;
    g.strokeStyle = withAlpha(t.muted, 0.7);
    g.lineWidth = STROKE.thin;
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
    g.fillStyle = mixColor(t.bg, t.series[5]!, t.dark ? 0.12 : 0.07);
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
    g.lineWidth = STROKE.normal;
    g.beginPath();
    g.arc(lensCx, lensCy, R, 0, Math.PI * 2);
    g.stroke();
    // Beschriftung als Plakette, damit sie auf dem Labortisch und am Bildrand lesbar bleibt
    const cap = tx('Teilchen am Draht', 'Particles on the wire');
    g.font = `600 12px ${t.font}`;
    const capW = g.measureText(cap).width + 16;
    g.fillStyle = t.bg;
    roundRect(g, lensCx - capW / 2, lensCy - R - 24, capW, 20, 10);
    g.fill();
    g.fillStyle = t.text;
    g.textAlign = 'center';
    g.fillText(cap, lensCx, lensCy - R - 10);
    // Cu: Ladung ploppt bei jedem Elektron auf, das ankommt
    flatAtom(cuPos, rCu, 'Cu', 1, 0);
    {
      const s1 = v('hop1.settle');
      const s2 = v('hop2.settle');
      const bp = { x: cuPos.x + rCu * 0.85, y: cuPos.y - rCu * 0.85 };
      const br = Math.max(7, rCu * 0.46);
      if (kind === 'none' || s1 <= 0) badge(bp, br, 2, 2, 1);
      else if (s2 <= 0) badge(bp, br, 2, 1, s1);
      else badge(bp, br, 1, 0, s2);
    }
    // O²⁻ der Lupe (bei O-Einschub fliegt es später ins Molekül)
    const gone = kind === 'insertO' && v('fly1.glide') > 0;
    if (!gone) {
      const oc: Pt = kind === 'dehydro' ? { x: oPos.x + waterOff.x, y: oPos.y + waterOff.y } : oPos;
      g.globalAlpha *= waterFade;
      flatAtom(oc, rO, 'O', 1, kind === 'insertO' || kind === 'none' ? hi : 0);
      if (kind === 'dehydro') badge({ x: oc.x + rO * 0.85, y: oc.y - rO * 0.85 }, Math.max(7, rO * 0.46), -2, 0, v('join'));
      else drawChargeBadge(g, oc.x + rO * 0.85, oc.y - rO * 0.85, -2, Math.max(7, rO * 0.46), t);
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

  const cPos = heavy(fc);
  const oAtomPos = info.oxygen >= 0 ? heavy(info.oxygen) : null;

  // Moleküldaten dieses Moments: Atome und Bindungen
  const mid = { atoms: [] as { el: string; x: number; y: number }[], bonds: [] as { a: number; b: number; order: 1 | 2 | 3; grow?: number }[] };
  const map = new Map<number, number>();
  const add = (key: number, el: string, p: Pt) => {
    map.set(key, mid.atoms.length);
    mid.atoms.push({ el, x: p.x, y: p.y });
  };
  const leaveKey = (h: number): string | null => {
    const k = P.leave.findIndex((l) => l.h === h);
    return k >= 0 ? `fly${k + 1}` : h === P.move ? 'fly2' : null;
  };
  for (let i = 0; i < P.nhF; i++) add(i, P.fm.atoms[i]!.el, heavy(i));
  for (let h = P.nhF; h < P.fm.atoms.length; h++) {
    const lk = leaveKey(h);
    if (lk) {
      // das abgehende H bleibt im Molekül, bis es sich auf seinem Pfad löst (Bindung zeichnet das Brechen selbst)
      if (v(`${lk}.draw`) >= 0.999 || (style === 'skeletal' && hiIn > 0.4)) continue;
      const atom = P.leave.find((l) => l.h === h)?.atom ?? fc;
      add(h, 'H', hHome(h, atom));
    } else add(h, 'H', hFollow(h));
  }
  const newOIn = kind === 'insertO' && v('fly1.glide') > 0.999;
  const moveIn = kind === 'insertO' && v('fly2.glide') > 0.999;
  const newOKey = 10000;
  const moveKey = 10001;
  const toHpos = (): Pt => {
    const q = P.Pt[P.toH[info.newO]![0]!]!;
    return { x: q.x + sway, y: q.y };
  };
  const newOFinal: Pt | null = kind === 'insertO' ? { x: P.Pt[info.newO]!.x + sway, y: P.Pt[info.newO]!.y } : null;
  if (newOIn) add(newOKey, 'O', newOFinal!);
  if (moveIn) add(moveKey, 'H', toHpos());
  for (const b of P.fm.bonds) {
    const a = map.get(b.a);
    const c = map.get(b.b);
    if (a === undefined || c === undefined) continue;
    const isCO = (b.a === fc && b.b === info.oxygen) || (b.b === fc && b.a === info.oxygen);
    if (isCO && kind === 'dehydro') {
      // zweite C=O-Linie zeichnet sich von C nach O
      const ca = b.a === fc ? a : c;
      const co = b.a === fc ? c : a;
      mid.bonds.push({ a: ca, b: co, order: 2, grow: v('bond.lin') });
    } else mid.bonds.push({ a, b: c, order: b.order });
  }
  if (newOIn) mid.bonds.push({ a: map.get(fc)!, b: map.get(newOKey)!, order: 1, grow: v('fly1.settle') });
  if (moveIn) mid.bonds.push({ a: map.get(newOKey)!, b: map.get(moveKey)!, order: 1, grow: v('fly2.settle') });

  // Effekt 1, Hervorheben: flache Scheibe hinter der funktionellen Gruppe
  for (const q of [cPos, oAtomPos]) if (q) highlightDisc(g, q.x, q.y, bondPx * 0.62, accent, hi);
  if (newOIn) highlightDisc(g, newOFinal!.x, newOFinal!.y, bondPx * 0.62, accent, hi * v('fly1.settle'));

  const mol: Molecule = {
    id: 'ox-anim',
    name: { de: '', en: '' },
    formula: '',
    atoms: mid.atoms.map((a) => ({ el: a.el, x: a.x / bondPx, y: a.y / bondPx })),
    bonds: mid.bonds,
  };
  const ext = moleculeExtent(mol, style);
  drawMolecule(g, mol, { style, cx: ((ext.minX + ext.maxX) / 2) * bondPx, cy: ((ext.minY + ext.maxY) / 2) * bondPx, bond: bondPx, colors, theme: t, colorLabels: true });

  // hervorgehobene Bindung: Akzentfarbe, etwas dicker (C–O vor dem Umbau)
  if (oAtomPos && hi > 0.01) {
    const fade = kind === 'dehydro' ? 1 - span(v('bond.lin'), 0, 0.2) : 1;
    seg(cPos, oAtomPos, 0, 1, lineW + (ball ? 0 : 1.4), hi * fade * (ball ? 0.75 : 0.9), accent, cutOf('C'), cutOf('O'));
  }

  /** Teilchen, das auf einem gezeichneten Pfad vom Start zum Ziel gleitet; gibt seine Lage zurück */
  const flight = (key: string, from: Pt, to: Pt, bulge: number): { p: Pt; d: number; gl: number; st: number } => {
    const d = v(`${key}.draw`);
    const gl = v(`${key}.glide`);
    const st = v(`${key}.settle`);
    const ctl = arcControl(from, to, bulge);
    // Effekt 2, Weg zeigen: erst der Pfad, dann das Teilchen darauf
    showPath(g, from, ctl, to, d, accent, 1 - st);
    return { p: gl > 0 ? curvePoint(from, ctl, to, gl) : from, d, gl, st };
  };

  /* ---------- abgehende H-Atome (Alkohol → Aldehyd/Keton) ---------- */
  if (kind === 'dehydro') {
    P.leave.forEach((l, k) => {
      const home = hHome(l.h, l.atom);
      const f = flight(`fly${k + 1}`, home, tgtH(k), k === 0 ? 0.32 : 0.06);
      breakBond(heavy(l.atom), home, f.d, P.fm.atoms[l.atom]!.el);
      const r = lerp(hR, lupe ? rH : hR * 0.6, f.gl);
      const a = hiIn * (lupe ? 1 : 1 - f.st);
      highlightDisc(g, f.p.x, f.p.y, r * 2.1, accent, a * hi);
      const hop = v(`hop${k + 1}.draw`);
      const wp = lupe && floatK > 0 ? { x: f.p.x + waterOff.x, y: f.p.y + waterOff.y } : f.p;
      flatAtom(wp, r, 'H', a * (lupe ? waterFade : 1), hi);
      if (lupe && f.st > 0) {
        // H⁺, sobald sein Elektron unterwegs ist; beim Verbinden mit O zur Wasser-Bindung
        const bp = { x: wp.x + r * 0.85, y: wp.y - r * 0.85 };
        g.save();
        g.globalAlpha *= waterFade * (1 - v('join'));
        badge(bp, Math.max(6, r * 0.5), 0, 1, hop);
        g.restore();
        const jn = v('join');
        if (jn > 0) seg({ x: oPos.x + waterOff.x, y: oPos.y + waterOff.y }, wp, 0, jn, STROKE.normal + 0.4, waterFade, t.text, rO * 0.9);
      }
    });
    if (lupe && floatK > 0.02) {
      g.save();
      g.globalAlpha *= waterFade * enter(span(v('join'), 0.5, 1));
      g.font = `800 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText('H₂O', oPos.x + waterOff.x + rO + rH + 6, oPos.y + waterOff.y);
      g.restore();
    }
  }

  /* ---------- H-Atom wandert von C zum neuen O (O-Einschub) ---------- */
  if (kind === 'insertO') {
    const home = hHome(P.move, fc);
    const f = flight('fly2', home, toHpos(), -0.35);
    breakBond(heavy(fc), home, f.d, 'C');
    const a = hiIn * (1 - f.st);
    if (!moveIn) {
      highlightDisc(g, f.p.x, f.p.y, hR * 2.1, accent, a * hi);
      flatAtom(f.p, hR, 'H', a, hi);
    } else flatAtom(f.p, hR, 'H', a, hi * a);
    // O fliegt aus dem Draht ins Molekül
    const o = flight('fly1', oStart, newOFinal!, 0.22);
    if (o.gl > 0 || !lupe) {
      const r = lerp(lupe ? rO : oR * 0.8, oR, o.gl);
      const a2 = (lupe ? 1 : enter(o.d)) * (1 - o.st);
      highlightDisc(g, o.p.x, o.p.y, r * 1.9, accent, a2 * hi);
      flatAtom(o.p, r, 'O', a2, hi);
    }
  }

  /* ---------- Elektronen: fahren den Elektronenpfeil entlang ---------- */
  if (kind === 'dehydro' || kind === 'insertO') {
    [0, 1].forEach((k) => {
      let from: Pt;
      if (kind === 'dehydro') from = lupe ? hAtO(k) : lerpP(cPos, oAtomPos ?? cPos, 0.5);
      else from = lerpP(cPos, newOFinal ?? cPos, 0.5);
      if (lupe && kind === 'dehydro') electron(`hop${k + 1}`, from, tgtE, k === 0 ? -0.3 : 0.3, k === 0);
      else if (lupe) electron(`hop${k + 1}`, from, tgtE, k === 0 ? 0.25 : -0.2, k === 0);
      else {
        // Start knapp außerhalb der Bindungen in freier Richtung
        const st: Pt = { x: cPos.x + Math.cos(P.exitDir) * bondPx * 0.3, y: cPos.y + Math.sin(P.exitDir) * bondPx * 0.3 };
        electron(`hop${k + 1}`, st, tgtE, 0, k === 0, outerRoute(k, st));
      }
    });
  }

  /* ---------- Schild mit der Oxidationszahl: neue Zahl ploppt auf ---------- */
  {
    const n = Math.abs(P.ox1 - P.ox0);
    const lin = kind === 'none' ? 0 : v('ox');
    const labels = Array.from({ length: n + 1 }, (_, j) => roman(oxAt(P.ox0, P.ox1, (j + 0.01) / (n + 1))));
    const popLen = Math.min(0.28, 1 / (n + 1) - 0.03);
    const e = (j: number) => (j === 0 ? 1 : enter(span(lin, j / (n + 1), j / (n + 1) + popLen)));
    const fs = Math.max(11, Math.min(18, bondPx * 0.3));
    g.save();
    g.font = `800 ${fs}px ${t.font}`;
    const wd = Math.max(...labels.map((l) => g.measureText(l).width)) + 8;
    const dist = bondPx * 0.62 + wd * 0.2;
    const bx = cPos.x + Math.cos(P.shieldDir) * dist;
    const by = cPos.y + Math.sin(P.shieldDir) * dist;
    g.globalAlpha *= hiIn;
    g.fillStyle = t.series[1]!;
    roundRect(g, bx - wd / 2, by - fs * 0.8, wd, fs * 1.6, fs * 0.8);
    g.fill();
    g.fillStyle = t.bg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    labels.forEach((l, j) => {
      const a = e(j) * (j < n ? 1 - e(j + 1) : 1);
      if (a <= 0.01) return;
      const sc = j === 0 ? 1 : popScale(span(lin, j / (n + 1), j / (n + 1) + popLen));
      g.save();
      g.globalAlpha *= a;
      g.translate(bx, by + 0.5);
      g.scale(sc, sc);
      g.font = `800 ${fs}px ${t.font}`;
      g.fillText(l, 0, 0);
      g.restore();
    });
    g.restore();
  }
  g.restore();

  /* ---------- keine Reaktion: Kreuz neben dem Molekül, zwei Striche nacheinander ---------- */
  if (kind === 'none') {
    const a = v('cross.a');
    const b = v('cross.b');
    const pk = v('cross.pop');
    if (a > 0) {
      let bottom = -Infinity;
      for (const q of P.Pf) bottom = Math.max(bottom, q.y);
      const s = bondPx * 0.36;
      const cx = P.center.x;
      const cy = Math.min(bottom + bondPx * 0.95, box.y + box.h - s - 8);
      g.save();
      g.globalAlpha *= 1 - outK;
      g.lineCap = 'round';
      g.strokeStyle = warn;
      g.lineWidth = Math.max(3.5, bondPx * 0.06);
      g.beginPath();
      g.moveTo(cx - s, cy - s);
      g.lineTo(lerp(cx - s, cx + s, a), lerp(cy - s, cy + s, a));
      if (b > 0) {
        g.moveTo(cx + s, cy - s);
        g.lineTo(lerp(cx + s, cx - s, b), lerp(cy - s, cy + s, b));
      }
      g.stroke();
      if (pk > 0) {
        const label = tx('keine Reaktion', 'no reaction');
        g.font = `800 ${narrow ? 14 : 18}px ${t.font}`;
        const wd = g.measureText(label).width + 24;
        const bx = Math.min(env.W - env.pad - wd / 2, cx + s + 16 + wd / 2);
        const sc = popScale(pk);
        g.globalAlpha *= enter(span(pk, 0, 0.5));
        g.translate(bx, cy);
        g.scale(sc, sc);
        g.fillStyle = warn;
        roundRect(g, -wd / 2, -15, wd, 30, 15);
        g.fill();
        g.fillStyle = t.bg;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(label, 0, 0.5);
      }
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
      g.fillStyle = active ? (kind === 'none' ? warn : t.series[0]!) : done ? t.series[2]! : withAlpha(t.muted, 0.35);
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
