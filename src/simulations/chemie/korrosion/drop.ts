/**
 * Wassertropfen auf Stahl im Schnitt: Teilchen der Sauerstoff- oder
 * Säurekorrosion, Elektronen im Metall, Ferroxylindikator (blau an der Anode,
 * rosa an der Kathode) und der Rostring dazwischen.
 */

import { drawImageFit, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawSphere, drawSphereShadow, labelColorOn, liquidColor, mixColor } from '../../../sim-core/chem';
import { dropParticles, indicatorLevel, SUBSTANCE_COLORS, T_OXIDATION, T_PRECIPITATE, T_REDUCTION, T_RUST, type DropEnv, type Particle, type ParticleKind } from './model';
import { arrow, pillWidth, roleColors, solidPill, type Box, type Lang, type Theme } from './util';

type Img = HTMLImageElement | null | undefined;

export interface DropSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  env: DropEnv;
  /** Lage im Teilchenzyklus 0 … 1. */
  s: number;
  /** Bisher abgelaufene Formelumsätze (für Indikator und Rostring). */
  cycles: number;
  indicator: boolean;
  roles: boolean;
  ox: boolean;
  sheet: Img;
}

export const PARTICLE_LABEL: Record<ParticleKind, string> = {
  fe: 'Fe',
  fe2: 'Fe²⁺',
  e: 'e⁻',
  o2: 'O₂',
  h2o: 'H₂O',
  oh: 'OH⁻',
  feoh2: 'Fe(OH)₂',
  feooh: 'FeO(OH)',
  hplus: 'H⁺',
  h2: 'H₂',
  na: 'Na⁺',
  cl: 'Cl⁻',
};

/** Oxidationszahl des wichtigen Atoms (Fe bzw. O bzw. H). */
export const PARTICLE_OX: Partial<Record<ParticleKind, string>> = {
  fe: '0',
  fe2: '+II',
  o2: '0',
  oh: '−II',
  feoh2: '+II',
  feooh: '+III',
  hplus: '+I',
  h2: '0',
};

export function particleColor(kind: ParticleKind, t: Theme): string {
  const rc = roleColors(t);
  switch (kind) {
    case 'fe':
      return SUBSTANCE_COLORS.iron;
    case 'fe2':
      return SUBSTANCE_COLORS.fe2;
    case 'e':
      return rc.electron;
    case 'o2':
      return SUBSTANCE_COLORS.oxygen;
    case 'h2o':
      return SUBSTANCE_COLORS.water;
    case 'oh':
      return rc.anion;
    case 'feoh2':
      return SUBSTANCE_COLORS.feoh2;
    case 'feooh':
      return SUBSTANCE_COLORS.rust;
    case 'hplus':
      return rc.cation;
    case 'h2':
      return SUBSTANCE_COLORS.hydrogen;
    case 'na':
      return SUBSTANCE_COLORS.sodium;
    case 'cl':
      return SUBSTANCE_COLORS.chloride;
  }
}

/** Größe eines Teilchens relativ zur Grundgröße. */
const SIZE: Record<ParticleKind, number> = { fe: 1, fe2: 0.95, e: 0.5, o2: 1, h2o: 0.95, oh: 0.9, feoh2: 1.25, feooh: 1.3, hplus: 0.7, h2: 0.95, na: 0.85, cl: 0.9 };

/** Ein Teilchen als Kugel mit Beschriftung. */
export function drawParticle(g: CanvasRenderingContext2D, t: Theme, kind: ParticleKind, x: number, y: number, base: number, alpha = 1, ox = false, label = true): void {
  const r = base * SIZE[kind];
  const color = particleColor(kind, t);
  g.save();
  if (kind === 'feoh2' || kind === 'feooh') {
    // Feststoff (Niederschlag): abgerundeter Block mit Verlauf und Glanzkante
    g.globalAlpha = alpha;
    const rg = g.createLinearGradient(x - r, y - r * 0.8, x + r * 0.8, y + r * 0.8);
    rg.addColorStop(0, mixColor(color, '#ffffff', 0.4));
    rg.addColorStop(0.5, color);
    rg.addColorStop(1, mixColor(color, '#000000', 0.3));
    g.fillStyle = rg;
    roundRect(g, x - r * 1.3, y - r * 0.8, r * 2.6, r * 1.6, r * 0.5);
    g.fill();
    g.strokeStyle = withAlpha(t.text, 0.35);
    g.lineWidth = 0.8;
    g.stroke();
  } else {
    drawSphereShadow(g, x, y, r, t.dark, alpha);
    drawSphere(g, x, y, r, color, { dark: t.dark, alpha });
    g.globalAlpha = alpha;
  }
  const text = PARTICLE_LABEL[kind];
  const size = Math.max(7.5, Math.min(13, r * (text.length > 4 ? 0.52 : text.length > 2 ? 0.72 : 0.9)));
  if (label) subText(g, text, x, y + 0.5, { size, family: t.font, weight: 700, color: labelColorOn(color, t) });
  if (ox && PARTICLE_OX[kind]) subText(g, PARTICLE_OX[kind]!, x, y - r - 7, { size: 9.5, family: t.font, weight: 800, color: t.text, halo: t.bg, haloWidth: 2.5 });
  g.restore();
}

export interface DropLayout {
  cx: number;
  surface: number;
  R: number;
  H: number;
  metal: Box;
}

/** Schritt im Zyklus (0 … 3) für die Gleichungskarte. */
export function dropStep(env: DropEnv, s: number): number {
  const x = ((s % 1) + 1) % 1;
  if (env === 'acid') return x < T_OXIDATION ? 0 : x < 0.45 ? 1 : 2;
  if (x < T_REDUCTION) return 0;
  if (x < T_PRECIPITATE) return 1;
  if (x < T_RUST) return 2;
  return 3;
}

export function drawDropScene(g: CanvasRenderingContext2D, o: DropSceneOptions): DropLayout {
  const t = o.theme;
  const r = o.box;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  const metalH = Math.max(40, r.h * 0.17);
  const surface = r.y + r.h - metalH - 6;
  const cx = r.x + r.w / 2;
  const R = Math.min(r.w * 0.46, (surface - r.y - 40) * 1.4);
  const H = Math.min(surface - r.y - 40, R * (r.w < 520 ? 0.95 : 0.7));
  const metal: Box = { x: r.x + 4, y: surface, w: r.w - 8, h: metalH };
  // Metall (Foto oder gezeichnet)
  g.save();
  roundRect(g, metal.x, metal.y, metal.w, metal.h, 6);
  g.clip();
  if (o.sheet) drawImageFit(g, o.sheet, metal, 'cover');
  else {
    const lg = g.createLinearGradient(0, metal.y, 0, metal.y + metal.h);
    lg.addColorStop(0, mixColor(SUBSTANCE_COLORS.iron, SUBSTANCE_COLORS.shine, 0.25));
    lg.addColorStop(1, SUBSTANCE_COLORS.ironDark);
    g.fillStyle = lg;
    g.fillRect(metal.x, metal.y, metal.w, metal.h);
  }
  g.restore();
  subText(g, de ? 'Eisen (Stahl)' : 'iron (steel)', metal.x + 10, metal.y + metal.h - 12, {
    size: 11.5,
    family: t.font,
    weight: 700,
    color: labelColorOn(SUBSTANCE_COLORS.ironDark, t),
    align: 'left',
    halo: SUBSTANCE_COLORS.ironDark,
    haloWidth: 3,
  });

  // Indikatorfarben und Rost auf dem Metall unter dem Tropfen
  const ind = indicatorLevel(o.env, o.cycles);
  if (ind.rust > 0.01) {
    g.save();
    g.fillStyle = withAlpha(SUBSTANCE_COLORS.rust, Math.min(0.85, ind.rust));
    for (const side of [-1, 1]) {
      g.beginPath();
      g.ellipse(cx + side * R * 0.47, surface + 2, R * 0.13, 4 + ind.rust * 4, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  // Mulde in der Mitte, wo Eisen sich auflöst
  const pit = Math.min(1, o.cycles * 0.04);
  if (pit > 0.01) {
    g.save();
    g.fillStyle = withAlpha(SUBSTANCE_COLORS.ironDark, 0.9);
    g.beginPath();
    g.ellipse(cx, surface, R * 0.22, 3 + pit * 6, 0, 0, Math.PI);
    g.fill();
    g.restore();
  }

  // Tropfen
  const water = liquidColor(t, 0);
  g.save();
  g.beginPath();
  g.moveTo(cx - R, surface);
  g.bezierCurveTo(cx - R * 0.92, surface - H * 1.33, cx + R * 0.92, surface - H * 1.33, cx + R, surface);
  g.closePath();
  let fill = o.env === 'acid' ? mixColor(water, t.series[4]!, 0.12) : water;
  if (o.env === 'salt') fill = mixColor(fill, t.bg, 0.12);
  g.fillStyle = withAlpha(fill, t.dark ? 0.45 : 0.38);
  g.fill();
  g.clip();
  if (o.indicator && o.env !== 'acid') {
    // blau (Fe²⁺ mit Kaliumhexacyanidoferrat) in der Mitte, rosa (OH⁻ mit Phenolphthalein) am Rand
    const blue = g.createRadialGradient(cx, surface, 0, cx, surface, R * 0.4);
    blue.addColorStop(0, withAlpha(SUBSTANCE_COLORS.prussian, 0.7 * ind.blue));
    blue.addColorStop(1, withAlpha(SUBSTANCE_COLORS.prussian, 0));
    g.fillStyle = blue;
    g.fillRect(cx - R, surface - H * 1.1, R * 2, H * 1.1);
    for (const side of [-1, 1]) {
      const pink = g.createRadialGradient(cx + side * R * 0.9, surface, 0, cx + side * R * 0.9, surface, R * 0.38);
      pink.addColorStop(0, withAlpha(SUBSTANCE_COLORS.pink, 0.6 * ind.pink));
      pink.addColorStop(1, withAlpha(SUBSTANCE_COLORS.pink, 0));
      g.fillStyle = pink;
      g.fillRect(cx - R, surface - H * 1.1, R * 2, H * 1.1);
    }
  }
  if (o.indicator && o.env === 'acid') {
    const blue = g.createRadialGradient(cx, surface, 0, cx, surface, R * 0.9);
    blue.addColorStop(0, withAlpha(SUBSTANCE_COLORS.prussian, 0.55 * ind.blue));
    blue.addColorStop(1, withAlpha(SUBSTANCE_COLORS.prussian, 0.1 * ind.blue));
    g.fillStyle = blue;
    g.fillRect(cx - R, surface - H * 1.1, R * 2, H * 1.1);
  }
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(mixColor(water, t.text, 0.3), 0.9);
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(cx - R, surface);
  g.bezierCurveTo(cx - R * 0.92, surface - H * 1.33, cx + R * 0.92, surface - H * 1.33, cx + R, surface);
  g.stroke();
  g.restore();

  // Luft über dem Tropfen
  subText(g, de ? 'Luft (Sauerstoff)' : 'air (oxygen)', r.x + 12, r.y + 14, { size: 11.5, family: t.font, weight: 600, color: t.muted, align: 'left' });

  // Teilchen
  const base = Math.max(8, Math.min(18, R * 0.07));
  const map = (p: Particle) => ({ x: cx + p.u * R, y: p.v < 0 ? surface - p.v * metalH * 1.4 : surface - p.v * H * 0.95 - base * 0.6 });
  const list = dropParticles(o.env, o.s);
  // Elektronen zuerst (im Metall), dann alles andere
  for (const p of list.filter((q) => q.kind === 'e')) {
    const q = map(p);
    drawParticle(g, t, 'e', q.x, q.y, base, p.alpha);
  }
  // Pfeil der Elektronen im Metall
  if (o.roles && list.some((p) => p.kind === 'e')) {
    const y = surface + metalH * 0.3;
    const reach = o.env === 'acid' ? 0.5 : 0.75;
    arrow(g, cx - R * 0.12, y, cx - R * reach, y, rc.electron, 2.2, 9);
    arrow(g, cx + R * 0.12, y, cx + R * reach, y, rc.electron, 2.2, 9);
  }
  for (const p of list.filter((q) => q.kind !== 'e')) {
    const q = map(p);
    drawParticle(g, t, p.kind, q.x, q.y, base, p.alpha, o.ox);
  }

  // Rollen: Anode in der Mitte, Kathode am Rand
  if (o.roles) {
    const yl = surface + metalH * 0.38;
    const short = r.w < 520;
    solidPill(g, t, short ? 'Anode' : de ? 'Anode: Oxidation' : 'anode: oxidation', cx, yl, rc.ox, 11.5);
    if (o.env === 'acid') {
      solidPill(g, t, de ? 'Kathode' : 'cathode', cx - R * 0.55, yl, rc.red, 11.5);
      solidPill(g, t, de ? 'Kathode' : 'cathode', cx + R * 0.55, yl, rc.red, 11.5);
    } else {
      const w = pillWidth(g, t, short ? (de ? 'Kathode' : 'cathode') : de ? 'Kathode: Reduktion' : 'cathode: reduction', 11.5);
      const x = Math.min(cx + R * 0.8, r.x + r.w - w / 2 - 6);
      solidPill(g, t, short ? (de ? 'Kathode' : 'cathode') : de ? 'Kathode: Reduktion' : 'cathode: reduction', x, yl, rc.red, 11.5);
      if (cx - R * 0.8 - w / 2 > r.x + 4) solidPill(g, t, short ? (de ? 'Kathode' : 'cathode') : de ? 'Kathode: Reduktion' : 'cathode: reduction', cx - R * 0.8, yl, rc.red, 11.5);
    }
  }
  return { cx, surface, R, H, metal };
}

/** Teilchen-Legende in einer Zeile (umbrechend). */
export function drawParticleLegend(g: CanvasRenderingContext2D, t: Theme, kinds: readonly ParticleKind[], box: Box): void {
  const base = 8;
  let x = box.x + 10;
  let y = box.y + 14;
  for (const k of kinds) {
    const label = PARTICLE_LABEL[k];
    g.save();
    g.font = `600 11px ${t.font}`;
    const half = base * SIZE[k] * (k === 'feoh2' || k === 'feooh' ? 1.3 : 1);
    const w = g.measureText(label).width + half * 2 + 20;
    g.restore();
    if (x + w > box.x + box.w - 6) {
      x = box.x + 10;
      y += 22;
    }
    drawParticle(g, t, k, x + half, y, base, 1, false, false);
    subText(g, label, x + half * 2 + 5, y, { size: 11, family: t.font, weight: 600, color: t.text, align: 'left' });
    x += w;
  }
}

export function legendKinds(env: DropEnv): ParticleKind[] {
  if (env === 'acid') return ['fe', 'fe2', 'e', 'hplus', 'h2'];
  const list: ParticleKind[] = ['fe', 'fe2', 'e', 'o2', 'h2o', 'oh', 'feoh2', 'feooh'];
  return env === 'salt' ? [...list, 'na', 'cl'] : list;
}
