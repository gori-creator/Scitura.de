/**
 * Ansicht „Stereochemie“ (erhöhtes Niveau): anti-Addition von Brom.
 * Das Alken liegt als Ebene schräg im Bild (einfache Parallelprojektion).
 * Das Bromonium-Ion entsteht oberhalb der Ebene; das Bromid-Ion kann nur von
 * unten angreifen. Wer „von oben“ wählt, sieht den Angriff abprallen. Für
 * (E)- und (Z)-But-2-en folgt daraus meso-Form bzw. Racemat.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { atomColor, type AtomColors } from '../../../sim-core/chem';
import { card, cardTitle, label, loc, measure, paragraph, pill, type View } from './common';
import { stereoOutcome, SUBSTRATE_NAME, type AttackSide, type StereoSubstrate } from './model';

export interface StereoView {
  substrate: StereoSubstrate;
  side: AttackSide;
  /** 0…1: Annäherung, Bromonium-Ion, Angriff, Produkt */
  progress: number;
}

/** Atom im Raum: x nach rechts, d in die Tiefe (nach hinten), z nach oben (in Bindungslängen). */
interface Atom3 {
  el: string;
  x: number;
  d: number;
  z: number;
  /** Beschriftung statt Symbol (z. B. CH₃) */
  text?: string;
  r?: number;
}

type Bond3 = [number, number, number?];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smooth(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/** Lage der Atome zum Zeitpunkt der Reaktion (p = 0…1). */
function sceneAtoms(s: StereoView): { atoms: Atom3[]; bonds: Bond3[]; partial: [number, number][]; blocked: boolean; plane: { x: number; d: number }[] } {
  const ring = s.substrate === 'cyclohexen';
  const p = s.progress;
  const form = smooth(p / 0.35); // Bromonium-Ion bildet sich
  const attack = smooth((p - 0.4) / 0.4); // Bromid nähert sich
  const blocked = s.side === 'oben';
  const done = !blocked && p > 0.82;
  const atoms: Atom3[] = [];
  const bonds: Bond3[] = [];
  const partial: [number, number][] = [];
  // C1 (links) und C2 (rechts) der Doppelbindung
  atoms.push({ el: 'C', x: -0.65, d: 0, z: 0 }, { el: 'C', x: 0.65, d: 0, z: 0 });
  bonds.push([0, 1, done ? 1 : form > 0.5 ? 1 : 2]);
  let plane: { x: number; d: number }[];
  if (ring) {
    // übrige Ringatome nach hinten
    const back = [
      { x: -1.3, d: 1.1 },
      { x: -0.65, d: 2.2 },
      { x: 0.65, d: 2.2 },
      { x: 1.3, d: 1.1 },
    ];
    for (const b of back) atoms.push({ el: 'C', x: b.x, d: b.d, z: 0 });
    bonds.push([0, 2], [2, 3], [3, 4], [4, 5], [5, 1]);
    plane = [
      { x: -2.1, d: -0.9 },
      { x: 2.1, d: -0.9 },
      { x: 2.1, d: 2.9 },
      { x: -2.1, d: 2.9 },
    ];
    // H an C1 und C2 (vorn), kippen beim Angriff nach unten bzw. oben
    const tilt = done ? 1 : 0;
    atoms.push({ el: 'H', x: -1.1, d: -0.9, z: lerp(0, -0.6, tilt) }, { el: 'H', x: 1.1, d: -0.9, z: lerp(0, 0.6, tilt) });
    bonds.push([0, 6], [1, 7]);
  } else {
    const zCis = s.substrate === 'zbuten';
    // C1: CH3 hinten links, H vorn; C2: CH3 hinten (Z) oder vorn (E)
    atoms.push({ el: 'C', x: -1.6, d: 1.0, z: 0, text: 'CH₃', r: 0.42 }, { el: 'H', x: -1.15, d: -0.9, z: 0 });
    atoms.push(zCis ? { el: 'C', x: 1.5, d: 1.0, z: 0, text: 'CH₃', r: 0.42 } : { el: 'C', x: 1.6, d: -1.0, z: 0, text: 'CH₃', r: 0.42 }, zCis ? { el: 'H', x: 1.15, d: -0.9, z: 0 } : { el: 'H', x: 1.15, d: 0.9, z: 0 });
    bonds.push([0, 2], [0, 3], [1, 4], [1, 5]);
    plane = [
      { x: -2.1, d: -1.6 },
      { x: 2.1, d: -1.6 },
      { x: 2.1, d: 1.8 },
      { x: -2.1, d: 1.8 },
    ];
    if (done) {
      atoms[2]!.z = -0.45;
      atoms[3]!.z = -0.45;
      atoms[4]!.z = 0.45;
      atoms[5]!.z = 0.45;
    }
  }
  // Bromatom von oben (Br₂, dann Bromonium-Brom über der Bindungsmitte)
  const brTop = atoms.length;
  if (done) atoms.push({ el: 'Br', x: -0.75, d: 0, z: 1.45 });
  else atoms.push({ el: 'Br', x: lerp(0, 0, form), d: 0, z: lerp(3.0, 1.35, form) });
  const second = atoms.length;
  // zweites Br von Br₂: erst gebunden oberhalb, dann als Bromid weg und – je nach Seite – zum Angriff
  if (form < 0.98) {
    atoms.push({ el: 'Br', x: 0, d: 0, z: lerp(4.35, 4.9, form) });
    bonds.push([brTop, second]);
  } else if (done) {
    atoms.push({ el: 'Br', x: 0.75, d: 0, z: -1.45 });
  } else {
    const fromZ = blocked ? 4.6 : -3.6;
    const toZ = blocked ? 2.5 : -1.45;
    let z = lerp(fromZ, toZ, attack);
    if (blocked && p > 0.8) z = lerp(2.5, 4.4, smooth((p - 0.8) / 0.2));
    atoms.push({ el: 'Br', x: lerp(blocked ? 0.9 : 1.6, blocked ? 0.75 : 0.75, attack), d: 0, z, text: 'Br⁻' });
  }
  if (done) {
    bonds.push([0, brTop], [1, second]);
  } else if (form > 0.5) {
    partial.push([0, brTop], [1, brTop]);
  }
  return { atoms, bonds, partial, blocked, plane };
}

function ballColor(colors: AtomColors, el: string): string {
  return atomColor(colors, el);
}

export function drawStereo(v: View, r: Rect, s: StereoView): void {
  const g = v.g;
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const out = stereoOutcome(s.substrate, s.side);
  const sideW = narrow ? r.w : Math.max(260, r.w * 0.34);
  const mainR: Rect = narrow ? { x: r.x, y: r.y, w: r.w, h: r.h * 0.58 } : { x: r.x, y: r.y, w: r.w - sideW - 12, h: r.h };
  const sideR: Rect = narrow ? { x: r.x, y: r.y + mainR.h + 10, w: r.w, h: r.h - mainR.h - 10 } : { x: r.x + r.w - sideW, y: r.y, w: sideW, h: r.h };

  card(v, mainR);
  const y = cardTitle(v, mainR, `${loc(v, SUBSTRATE_NAME[s.substrate])} + Br_{2}`, v.th.series[0]);
  // Seitenwahl
  const pw = Math.min(150, (mainR.w - 36) / 2);
  // Passen die Knöpfe nicht neben die Überschrift, kommen sie darunter
  const title = `${loc(v, SUBSTRATE_NAME[s.substrate])} + Br_{2}`;
  const below = measure(v, title, 14, 650) + 36 + pw * 2 + 8 + 14 > mainR.w;
  const py = below ? y : mainR.y + 8;
  pill(v, 'side-unten', { x: mainR.x + mainR.w - 14 - pw * 2 - 8, y: py, w: pw, h: 26 }, v.tr('attackBelow'), { active: s.side === 'unten', size: 11.5 });
  pill(v, 'side-oben', { x: mainR.x + mainR.w - 14 - pw, y: py, w: pw, h: 26 }, v.tr('attackAbove'), { active: s.side === 'oben', size: 11.5 });
  const scene = sceneAtoms(s);
  const top = below ? y + 30 : y + 18;
  const area: Rect = { x: mainR.x + 10, y: top, w: mainR.w - 20, h: mainR.y + mainR.h - top - 52 };
  // Am Ende (Produkt) sind die Atome nah an der Ebene: dann größer zeichnen
  const grow = scene.blocked ? 0 : smooth((s.progress - 0.82) / 0.18);
  const u = lerp(Math.min(area.w / 6.8, area.h / 8.2), Math.min(area.w / 6.4, area.h / 5.8), grow);
  const cx = area.x + area.w / 2;
  const cy = area.y + area.h * 0.52;
  const P = (x: number, d: number, z: number) => ({ x: cx + (x + d * 0.3) * u, y: cy - z * u - d * 0.55 * u });

  // Ebene des Alkens
  g.save();
  g.beginPath();
  scene.plane.forEach((q, i) => {
    const pt = P(q.x, q.d, 0);
    if (i === 0) g.moveTo(pt.x, pt.y);
    else g.lineTo(pt.x, pt.y);
  });
  g.closePath();
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.12 : 0.08);
  g.fill();
  g.strokeStyle = withAlpha(v.th.series[0]!, 0.4);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  // Legende unten rechts (wie „unten“ links), dort liegen nie Kugeln
  const planeText = v.tr('planeLabel');
  const legendY = cy + 2.6 * u;
  const legendX = mainR.x + mainR.w - 16 - measure(v, planeText, 11);
  g.save();
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.25 : 0.18);
  g.strokeStyle = withAlpha(v.th.series[0]!, 0.6);
  g.fillRect(legendX - 20, legendY - 5, 14, 10);
  g.strokeRect(legendX - 20, legendY - 5, 14, 10);
  g.restore();
  label(v, planeText, legendX, legendY, { size: 11, color: v.th.muted });
  label(v, v.tr('above'), cx - 2.9 * u, cy - 2.6 * u, { size: 11.5, color: v.th.muted });
  label(v, v.tr('below'), cx - 2.9 * u, cy + 2.6 * u, { size: 11.5, color: v.th.muted });

  // Bindungen
  const pts = scene.atoms.map((a) => P(a.x, a.d, a.z));
  g.save();
  g.lineCap = 'round';
  for (const [a, b, order] of scene.bonds) {
    const pa = pts[a]!;
    const pb = pts[b]!;
    g.strokeStyle = v.th.text;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(pa.x, pa.y);
    g.lineTo(pb.x, pb.y);
    g.stroke();
    if (order === 2) {
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(pa.x, pa.y - 6);
      g.lineTo(pb.x, pb.y - 6);
      g.stroke();
    }
  }
  g.setLineDash([4, 4]);
  g.lineWidth = 2;
  g.strokeStyle = v.th.muted;
  for (const [a, b] of scene.partial) {
    g.beginPath();
    g.moveTo(pts[a]!.x, pts[a]!.y);
    g.lineTo(pts[b]!.x, pts[b]!.y);
    g.stroke();
  }
  g.restore();

  // Atome nach Tiefe (hinten zuerst)
  const order = scene.atoms.map((a, i) => ({ a, i })).sort((p, q) => q.a.d - p.a.d);
  for (const { a, i } of order) {
    const p = pts[i]!;
    const rad = (a.r ?? (a.el === 'H' ? 0.22 : a.el === 'Br' ? 0.42 : 0.3)) * u;
    const col = ballColor(v.colors, a.el);
    const grad = g.createRadialGradient(p.x - rad * 0.35, p.y - rad * 0.35, rad * 0.1, p.x, p.y, rad);
    grad.addColorStop(0, withAlpha('#ffffff', 0.75));
    grad.addColorStop(0.3, col);
    grad.addColorStop(1, col);
    g.save();
    g.fillStyle = grad;
    g.beginPath();
    g.arc(p.x, p.y, rad, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
    const txt = a.text ?? (a.el === 'Br' ? 'Br' : '');
    if (txt) label(v, txt, p.x, p.y, { size: Math.max(11, rad * 0.75), align: 'center', weight: 650, color: '#ffffff' });
  }

  // Bromonium-Ladung und Sperre
  if (s.progress > 0.3 && !(s.progress > 0.82 && !scene.blocked)) {
    const br = pts[s.substrate === 'cyclohexen' ? 8 : 6]!;
    label(v, '⊕', br.x + 0.55 * u, br.y - 0.3 * u, { size: 15, color: v.th.series[1] });
  }
  if (scene.blocked && s.progress > 0.62) {
    const top = P(0.9, 0, 2.9);
    g.save();
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(top.x - 10, top.y - 10);
    g.lineTo(top.x + 10, top.y + 10);
    g.moveTo(top.x + 10, top.y - 10);
    g.lineTo(top.x - 10, top.y + 10);
    g.stroke();
    g.restore();
  }
  // Angriffsrichtung
  if (s.progress > 0.35 && s.progress < 0.82) {
    const from = P(s.side === 'oben' ? 1.6 : 1.9, 0, s.side === 'oben' ? 4.2 : -3.3);
    const to = P(1.0, 0, s.side === 'oben' ? 2.7 : -1.7);
    g.save();
    g.strokeStyle = s.side === 'oben' ? v.th.series[1]! : v.th.series[2]!;
    g.lineWidth = 2;
    g.setLineDash([6, 4]);
    g.beginPath();
    g.moveTo(from.x, from.y);
    g.lineTo(to.x, to.y);
    g.stroke();
    g.restore();
  }
  const msg = s.progress < 0.35 ? v.tr('stFormBromonium') : s.progress < 0.82 ? (scene.blocked ? v.tr('stBlocked') : v.tr('stAttack')) : scene.blocked ? v.tr('stBlocked') : v.tr('stDone');
  paragraph(v, msg, mainR.x + 14, mainR.y + mainR.h - 48, mainR.w - 28, { size: 12.5, maxLines: 2, color: scene.blocked && s.progress > 0.6 ? v.th.series[1] : v.th.text });

  // Seitenkarte: Ergebnis
  card(v, sideR);
  let sy = cardTitle(v, sideR, v.tr('stResult'), v.th.series[3]);
  label(v, v.tr('relation'), sideR.x + 14, sy + 8, { size: 12, color: v.th.muted });
  label(v, out.possible ? v.tr('antiAdd') : v.tr('synAdd'), sideR.x + 14, sy + 28, { size: 14, weight: 650, color: out.possible ? v.th.series[2] : v.th.series[1] });
  sy += 44;
  label(v, v.tr('productLabel'), sideR.x + 14, sy + 8, { size: 12, color: v.th.muted });
  sy += 18;
  sy += paragraph(v, loc(v, out.product), sideR.x + 14, sy, sideR.w - 28, { size: 13, weight: 650, maxLines: 3 }) + 8;
  if (out.possible) {
    // kleines Formelbild: Ring bzw. Kette mit Keil (vorn/oben) und Strichkeil (hinten/unten)
    const fr: Rect = { x: sideR.x + 14, y: sy + 6, w: sideR.w - 28, h: Math.min(120, sideR.h * 0.28) };
    drawWedgeFormula(v, fr, s.substrate);
    sy += fr.h + 8;
  }
  const note = s.substrate === 'cyclohexen' ? v.tr('stNoteRing') : out.kind === 'meso' ? v.tr('stNoteMeso') : v.tr('stNoteRac');
  paragraph(v, out.possible ? note : v.tr('stNoteSyn'), sideR.x + 14, sy, sideR.w - 28, { size: 12, maxLines: 8 });
}

/** Keilstrichformel des Produkts (trans: ein Br nach vorn, eines nach hinten). */
function drawWedgeFormula(v: View, r: Rect, s: StereoSubstrate): void {
  const g = v.g;
  const b = Math.min(r.h / 3.4, r.w / 6);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h - b * 1.05;
  g.save();
  g.strokeStyle = v.th.text;
  g.fillStyle = v.th.text;
  g.lineWidth = 2;
  let c1: { x: number; y: number };
  let c2: { x: number; y: number };
  if (s === 'cyclohexen') {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      return { x: cx + Math.cos(a) * b, y: cy + Math.sin(a) * b };
    });
    g.beginPath();
    pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
    g.closePath();
    g.stroke();
    c1 = pts[4]!;
    c2 = pts[5]!;
  } else {
    c1 = { x: cx - b * 0.6, y: cy };
    c2 = { x: cx + b * 0.6, y: cy };
    g.beginPath();
    g.moveTo(c1.x - b * 0.9, cy + b * 0.5);
    g.lineTo(c1.x, c1.y);
    g.lineTo(c2.x, c2.y);
    g.lineTo(c2.x + b * 0.9, cy + b * 0.5);
    g.stroke();
    label(v, 'CH₃', c1.x - b * 0.95, cy + b * 0.75, { size: 11, align: 'center' });
    label(v, 'CH₃', c2.x + b * 0.95, cy + b * 0.75, { size: 11, align: 'center' });
  }
  // Keil (vorn) an C1 nach oben links, Strichkeil (hinten) an C2 nach oben rechts
  const w1 = { x: c1.x - b * 0.35, y: c1.y - b * 0.85 };
  const w2 = { x: c2.x + b * 0.35, y: c2.y - b * 0.85 };
  const ang = Math.atan2(w1.y - c1.y, w1.x - c1.x) + Math.PI / 2;
  g.beginPath();
  g.moveTo(c1.x, c1.y);
  g.lineTo(w1.x + Math.cos(ang) * 4, w1.y + Math.sin(ang) * 4);
  g.lineTo(w1.x - Math.cos(ang) * 4, w1.y - Math.sin(ang) * 4);
  g.closePath();
  g.fill();
  g.lineWidth = 1.4;
  for (let k = 1; k <= 5; k++) {
    const t = k / 5;
    const px = c2.x + (w2.x - c2.x) * t;
    const py = c2.y + (w2.y - c2.y) * t;
    const hw = 4 * t;
    g.beginPath();
    g.moveTo(px - hw, py - hw * 0.3);
    g.lineTo(px + hw, py + hw * 0.3);
    g.stroke();
  }
  g.restore();
  label(v, 'Br', w1.x - 4, w1.y - 8, { size: 12, align: 'center', weight: 650, color: v.th.series[1] });
  label(v, 'Br', w2.x + 4, w2.y - 8, { size: 12, align: 'center', weight: 650, color: v.th.series[1] });
}
