/**
 * Ansicht „Strahlung und Zerfall“: Nuklid oder Kernreaktion wählen, erst
 * vermuten, welches Element entsteht, dann zerfallen lassen. Bühne mit
 * Kern vorher/nachher und ausgesandtem Teilchen, Kerngleichung (Einstieg als
 * Wortgleichung mit Kernbildern, vertieft mit Kernsymbolen und Bilanz),
 * Sprungschema in der Nuklidkarte, Abschirmung mit Zählrohr.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bigButton, card, cardTitle, drawNucSymbol, label, loc, measure, nucSymbolWidth, paragraph, T, type View } from './common';
import { drawBeams, drawCounter, drawJump, drawNucleus, drawParticleIcon, drawTiles, safetyNote, shieldFill } from './devices';
import {
  balance,
  BACKGROUND_PER_MIN,
  caseEquations,
  chartNuclide,
  daughter,
  daughterChoices,
  elementName,
  nuclideName,
  symbolOf,
  TRANSMISSION,
  type DecayCase,
  type DecayMode,
  type Equation,
  type Particle,
  type ReactionCase,
  type Shield,
  type ZerfallCase,
} from './model';

export interface ZerfallState {
  c: ZerfallCase;
  done: boolean;
  /** Fortschritt des Zerfalls 0…1 oder null */
  anim: number | null;
  ask: boolean;
  /** vermutete Ordnungszahl, 0 = noch offen */
  guess: number;
  shield: Shield;
  simple: boolean;
  /** „Im Kern“ zeigen (auch im Einstieg) */
  inKern: boolean;
  /** angezeigte Zählrate */
  rate: number;
  warn: boolean;
  /** schmale Ansicht: Reiter */
  tab: 'zerfall' | 'gleichung' | 'schirm';
}

const smooth = (t: number): number => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

const MODE_NAME: Record<DecayMode, { de: string; en: string }> = {
  stable: { de: 'stabil', en: 'stable' },
  alpha: { de: 'α-Zerfall', en: 'alpha decay' },
  betaMinus: { de: 'β⁻-Zerfall', en: 'beta-minus decay' },
  betaPlus: { de: 'β⁺-Zerfall', en: 'beta-plus decay' },
  ec: { de: 'Elektroneneinfang', en: 'electron capture' },
  gamma: { de: 'γ-Übergang', en: 'gamma transition' },
};

const PARTICLE_NAME = (v: View, p: Particle, simple: boolean): string => {
  switch (p.kind) {
    case 'alpha':
      return T(v, 'α-Teilchen', 'alpha particle');
    case 'electron':
      return T(v, 'Elektron', 'electron');
    case 'positron':
      return T(v, 'Positron', 'positron');
    case 'neutron':
      return T(v, 'Neutron', 'neutron');
    case 'proton':
      return T(v, 'Proton', 'proton');
    case 'gamma':
      return T(v, 'γ-Strahlung', 'gamma ray');
    case 'neutrino':
      return T(v, 'Neutrino', 'neutrino');
    case 'antineutrino':
      return T(v, 'Antineutrino', 'antineutrino');
    default:
      return loc(v, nuclideName(p.z, p.a, false, p.excited === 'meta')) + (p.excited === 'star' ? T(v, ' (angeregt)', ' (excited)') : '') + (simple ? '' : '');
  }
};

/* ------------------------------------------------------------------ */
/* Aufteilung                                                          */
/* ------------------------------------------------------------------ */

interface Layout {
  tabs?: Rect;
  stage: Rect;
  guess: Rect;
  eq: Rect;
  jump: Rect | null;
  shield: Rect | null;
}

function layout(r: Rect, reaction: boolean, narrowTab: ZerfallState['tab']): Layout {
  const pad = 10;
  const narrow = r.w < 640;
  const H = r.h;
  if (!narrow) {
    const w1 = Math.floor((r.w - 3 * pad) * 0.5);
    const w2 = r.w - 3 * pad - w1;
    const x2 = 2 * pad + w1;
    if (reaction) {
      const sh = Math.round((H - 3 * pad) * 0.42);
      return { stage: { x: pad, y: pad, w: r.w - 2 * pad, h: sh }, eq: { x: pad, y: 2 * pad + sh, w: w1 + pad + Math.round(w2 * 0.2), h: H - 3 * pad - sh }, guess: { x: pad + w1 + 2 * pad + Math.round(w2 * 0.2) - pad, y: 2 * pad + sh, w: r.w - (pad + w1 + 2 * pad + Math.round(w2 * 0.2) - pad) - pad, h: H - 3 * pad - sh }, jump: null, shield: null };
    }
    const avail = H - 4 * pad;
    const sh = Math.round(avail * 0.33);
    const eh = Math.round(avail * 0.27);
    const jh = avail - sh - eh;
    const gh = Math.round((H - 3 * pad) * 0.4);
    return {
      stage: { x: pad, y: pad, w: w1, h: sh },
      eq: { x: pad, y: 2 * pad + sh, w: w1, h: eh },
      jump: { x: pad, y: 3 * pad + sh + eh, w: w1, h: jh },
      guess: { x: x2, y: pad, w: w2, h: gh },
      shield: { x: x2, y: 2 * pad + gh, w: w2, h: H - 3 * pad - gh },
    };
  }
  const w = r.w - 2 * pad;
  if (reaction) {
    const avail = H - 4 * pad;
    const a = Math.round(avail * 0.34);
    const b = Math.round(avail * 0.4);
    return { stage: { x: pad, y: pad, w, h: a }, eq: { x: pad, y: 2 * pad + a, w, h: b }, guess: { x: pad, y: 3 * pad + a + b, w, h: avail - a - b }, jump: null, shield: null };
  }
  // Handy: drei Reiter, jeweils zwei Karten
  const tabs: Rect = { x: pad, y: pad, w, h: 40 };
  const y0 = 2 * pad + tabs.h;
  const avail = H - y0 - 2 * pad;
  const tab = narrowTab;
  const none: Rect = { x: 0, y: 0, w: 0, h: 0 };
  if (tab === 'zerfall') {
    const h1 = Math.round(avail * 0.4);
    return { tabs, stage: { x: pad, y: y0, w, h: h1 }, guess: { x: pad, y: y0 + h1 + pad, w, h: avail - h1 - pad }, eq: none, jump: null, shield: null };
  }
  if (tab === 'gleichung') {
    const h1 = Math.round(avail * 0.5);
    return { tabs, stage: none, guess: none, eq: { x: pad, y: y0, w, h: h1 }, jump: { x: pad, y: y0 + h1 + pad, w, h: avail - h1 - pad }, shield: null };
  }
  return { tabs, stage: none, guess: none, eq: none, jump: null, shield: { x: pad, y: y0, w, h: avail } };
}

/* ------------------------------------------------------------------ */
/* Hauptansicht                                                        */
/* ------------------------------------------------------------------ */

export function drawZerfallView(v: View, r: Rect, s: ZerfallState): void {
  const reaction = s.c.kind === 'reaction';
  const L = layout(r, reaction, s.tab);
  if (s.c.kind === 'decay') {
    if (L.tabs) {
      const acc = v.th.series[3]!;
      drawTiles(
        v,
        L.tabs,
        [
          { id: 'zt:zerfall', text: T(v, 'Zerfall', 'Decay'), sel: s.tab === 'zerfall' },
          { id: 'zt:gleichung', text: T(v, 'Gleichung', 'Equation'), sel: s.tab === 'gleichung' },
          { id: 'zt:schirm', text: T(v, 'Abschirmung', 'Shielding'), sel: s.tab === 'schirm' },
        ],
        acc,
      );
    }
    if (L.stage.w > 0) drawStage(v, L.stage, s.c, s);
    if (L.guess.w > 0) drawGuess(v, L.guess, s.c, s);
    if (L.eq.w > 0) drawEquation(v, L.eq, s.c, s);
    if (L.jump) drawJumpCard(v, L.jump, s.c, s);
    if (L.shield) drawShield(v, L.shield, s.c, s);
  } else {
    drawReactionStage(v, L.stage, s.c, s);
    drawEquation(v, L.eq, s.c, s);
    drawReactionInfo(v, L.guess, s.c);
  }
}

/* ------------------------------------------------------------------ */
/* Bühne Kern vorher / nachher                                         */
/* ------------------------------------------------------------------ */

function particleOf(c: DecayCase): Particle | null {
  const eq = caseEquations(c, false)[0]!;
  return eq.right.find((p) => p.kind !== 'nucleus') ?? null;
}

function drawStage(v: View, r: Rect, c: DecayCase, s: ZerfallState): void {
  const g = v.g;
  card(v, r, v.th.series[3]);
  const name = nuclideName(c.z, c.a, false, c.meta);
  // Platz für den Schalter „Was passiert im Kern?“ oben rechts freihalten (sonst überlappt er den Titel am Handy)
  const chipText = s.inKern ? T(v, 'Im Kern ausblenden', 'Hide inside view') : T(v, 'Was passiert im Kern?', 'What happens inside?');
  const chipW = (c.mode === 'betaMinus' || c.mode === 'betaPlus') && s.simple ? measure(v, chipText, 12, 600) + 28 : 0;
  let y = cardTitle(v, { ...r, w: r.w - chipW }, `${loc(v, name)} · ${loc(v, MODE_NAME[c.mode])}`, v.th.series[3], loc(v, MODE_NAME[c.mode]));
  const d = daughter(c.z, c.a, c.mode);
  const dName = nuclideName(d.z, d.a);
  const showInner = (c.mode === 'betaMinus' || c.mode === 'betaPlus') && (!s.simple || s.inKern);
  const stripH = showInner ? 30 : 0;
  const reducedNote = c.a > 26;
  const capH = reducedNote ? 32 : 18;
  const bodyH = r.y + r.h - y - capH - stripH - 8;
  const R = Math.max(20, Math.min(46, bodyH / 2, r.w * 0.13));
  const cy = y + R + 2;
  const x1 = r.x + r.w * 0.2;
  const x2 = r.x + r.w * 0.55;
  const x3 = r.x + r.w * 0.86;
  const p = s.anim;
  const finished = s.done && p === null;
  const shake = p !== null && p < 0.35 ? Math.sin(p * 80) * 3 * (1 - p / 0.35) : 0;
  const dAlpha = finished ? 1 : p === null ? 0 : smooth((p - 0.4) / 0.4);
  const parentAlpha = finished || (p !== null && p > 0.5) ? 0.55 : 1;
  // Ausgangskern
  if (c.meta) {
    g.save();
    g.strokeStyle = v.th.series[3]!;
    g.lineWidth = 3;
    g.setLineDash([5, 4]);
    g.beginPath();
    g.arc(x1 + shake, cy, R + 6, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
  const reduced = drawNucleus(v, x1 + shake, cy, R, c.z, c.a - c.z, parentAlpha);
  label(v, loc(v, name), x1, cy + R + 14, { size: 12.5, weight: 650, align: 'center' });
  // Pfeil
  const ax0 = x1 + R + 10;
  const ax1 = x2 - R - 10;
  if (ax1 > ax0 + 16) {
    g.save();
    g.strokeStyle = v.th.muted;
    g.fillStyle = v.th.muted;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(ax0, cy);
    g.lineTo(ax1, cy);
    g.stroke();
    g.beginPath();
    g.moveTo(ax1 + 3, cy);
    g.lineTo(ax1 - 7, cy - 5);
    g.lineTo(ax1 - 7, cy + 5);
    g.fill();
    g.restore();
  }
  // Tochterkern
  if (finished || (p !== null && dAlpha > 0)) {
    drawNucleus(v, x2, cy, R, d.z, d.a - d.z, dAlpha);
    g.save();
    g.globalAlpha = dAlpha;
    label(v, loc(v, dName), x2, cy + R + 14, { size: 12.5, weight: 650, align: 'center' });
    g.restore();
  } else {
    g.save();
    g.setLineDash([5, 5]);
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(x2, cy, R, 0, Math.PI * 2);
    g.stroke();
    g.restore();
    label(v, '?', x2, cy, { size: 26, weight: 700, align: 'center', color: v.th.muted });
    label(v, T(v, 'Tochterkern', 'daughter nucleus'), x2, cy + R + 14, { size: 12.5, align: 'center', color: v.th.muted });
  }
  // Teilchen
  const part = particleOf(c);
  if (part && (finished || (p !== null && p >= 0.3))) {
    const t = finished ? 1 : smooth((p! - 0.3) / 0.7);
    const px = x1 + (x3 - x1) * t;
    const py = cy - Math.sin(t * Math.PI) * R * 0.5;
    drawParticleIcon(v, part.kind, px, py, Math.min(18, R * 0.55));
    if (finished) {
      const nameP = PARTICLE_NAME(v, part, s.simple);
      label(v, nameP, x3, cy + R + 14, { size: 12.5, weight: 650, align: 'center' });
    }
  }
  if (reduced) label(v, T(v, 'Kernbild vereinfacht (Auswahl der Teilchen)', 'simplified picture (a selection of particles)'), r.x + 12, r.y + r.h - 8 - stripH, { size: 12, color: v.th.muted });
  // Im Kern
  if (showInner && finished) {
    const sy = r.y + r.h - 20;
    const neg = c.mode === 'betaMinus';
    const a = neg ? 'neutron' : 'proton';
    const b = neg ? 'proton' : 'neutron';
    let x = r.x + 14;
    label(v, T(v, 'Im Kern:', 'Inside the nucleus:'), x, sy, { size: 13, weight: 650 });
    x += measure(v, T(v, 'Im Kern:', 'Inside the nucleus:'), 13, 650) + 18;
    drawParticleIcon(v, a, x, sy, 11);
    x += 18;
    label(v, '→', x, sy, { size: 15, align: 'center' });
    x += 18;
    drawParticleIcon(v, b, x, sy, 11);
    x += 16;
    label(v, '+', x, sy, { size: 15, align: 'center' });
    x += 16;
    drawParticleIcon(v, neg ? 'electron' : 'positron', x, sy, 11);
    x += 14;
    const tx = neg ? 'n → p + e⁻' : 'p → n + e⁺';
    label(v, tx, x, sy, { size: measure(v, tx, 12.5, 500) > r.x + r.w - x - 8 ? 12 : 12.5, color: v.th.muted });
  } else if (showInner && !finished) {
    label(v, T(v, 'Der Blick in den Kern folgt nach dem Zerfall.', 'A look inside the nucleus follows after the decay.'), r.x + 14, r.y + r.h - 20, { size: 12, color: v.th.muted });
  }
  // Uranerz als Schmuckbild
  const ore = c.id === 'u238' ? v.image('uranerz') : null;
  if (ore && ore.width > 0 && r.h >= 120) {
    const ow = 66;
    const oh = Math.round((ow * ore.height) / ore.width);
    g.save();
    roundRect(g, r.x + r.w - ow - 10, r.y + 8, ow, oh, 6);
    g.clip();
    g.drawImage(ore, r.x + r.w - ow - 10, r.y + 8, ow, oh);
    g.restore();
  }
  // Schalter „Im Kern?“ im Einstieg
  if ((c.mode === 'betaMinus' || c.mode === 'betaPlus') && s.simple) {
    const text = s.inKern ? T(v, 'Im Kern ausblenden', 'Hide inside view') : T(v, 'Was passiert im Kern?', 'What happens inside?');
    const w = measure(v, text, 12, 600) + 18;
    const b: Rect = { x: r.x + r.w - w - 10, y: r.y + 8, w, h: 24 };
    roundRect(g, b.x, b.y, b.w, b.h, 12);
    g.fillStyle = withAlpha(v.th.series[5]!, s.inKern ? 0.3 : 0.14);
    g.fill();
    g.strokeStyle = v.th.series[5]!;
    g.lineWidth = 1.4;
    g.stroke();
    label(v, text, b.x + b.w / 2, b.y + b.h / 2, { size: 12, weight: 600, align: 'center' });
    v.hit('ik', b, text);
  }
}

/* ------------------------------------------------------------------ */
/* Vermutung und Ergebnis                                              */
/* ------------------------------------------------------------------ */

function explain(v: View, c: DecayCase, simple: boolean): string {
  let t = '';
  if (c.mode === 'alpha') t = T(v, 'Der Kern sendet ein α-Teilchen aus (2 Protonen und 2 Neutronen). Er verliert 2 Protonen, deshalb ist es ein anderes Element.', 'The nucleus emits an alpha particle (2 protons and 2 neutrons). It loses 2 protons, so it becomes another element.');
  else if (c.mode === 'betaMinus') t = T(v, 'Im Kern wird ein Neutron zu einem Proton, ein Elektron fliegt aus dem Kern. Eine Protonenzahl mehr: ein anderes Element.', 'In the nucleus a neutron becomes a proton and an electron leaves the nucleus. One more proton: another element.');
  else if (c.mode === 'betaPlus') t = T(v, 'Im Kern wird ein Proton zu einem Neutron, ein Positron fliegt aus dem Kern. Eine Protonenzahl weniger: ein anderes Element.', 'In the nucleus a proton becomes a neutron and a positron leaves the nucleus. One proton fewer: another element.');
  else t = T(v, 'Der Kern bleibt längere Zeit angeregt (metastabil, Zeichen m) und gibt dann Energie als γ-Strahlung ab. Protonen und Neutronen bleiben: es entsteht kein neues Element.', 'The nucleus stays excited for a long time (metastable, symbol m) and then releases energy as gamma radiation. Protons and neutrons stay: no new element forms.');
  if (c.mode === 'betaPlus') t += T(v, ' Das Positron trifft bald auf ein Elektron; beide werden zu γ-Strahlung (Grundlage der PET).', ' The positron soon meets an electron; both turn into gamma radiation (the basis of PET).');
  if (c.gammaAfter) t += T(v, ' Danach gibt der angeregte Tochterkern γ-Strahlung ab.', ' Then the excited daughter nucleus emits gamma radiation.');
  if (!simple) {
    const d = daughter(c.z, c.a, c.mode);
    t += T(v, ` Massenzahl ${c.a} → ${d.a}, Ordnungszahl ${c.z} → ${d.z}.`, ` Mass number ${c.a} → ${d.a}, atomic number ${c.z} → ${d.z}.`);
  }
  return t;
}

function drawGuess(v: View, r: Rect, c: DecayCase, s: ZerfallState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const d = daughter(c.z, c.a, c.mode);
  const done = s.done && s.anim === null;
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  if (!done) {
    let y = cardTitle(v, r, s.ask ? T(v, 'Deine Vermutung', 'Your prediction') : T(v, 'Beobachte', 'Watch'), accent);
    const q = T(v, `Welches Element entsteht beim ${loc(v, MODE_NAME[c.mode])} von ${loc(v, nuclideName(c.z, c.a, false, c.meta))}?`, `Which element forms in the ${loc(v, MODE_NAME[c.mode])} of ${loc(v, nuclideName(c.z, c.a, false, c.meta))}?`);
    y += paragraph(v, q, x0, y, w, { size: 14, weight: 600, maxH: 56 }) + 8;
    if (s.ask) {
      const ch = daughterChoices(c);
      const room = bottom - y - 34;
      const cols = ch.length > 2 && room < ch.length * 38 ? 2 : 1;
      const rows = Math.ceil(ch.length / cols);
      const bw = (w - (cols - 1) * 8) / cols;
      const bh = Math.max(32, Math.min(44, (room - (rows - 1) * 6) / rows));
      ch.forEach((z, i) => {
        const yy = y + Math.floor(i / cols) * (bh + 6);
        if (yy + bh > bottom) return;
        const text = s.simple || s.guess === 0 ? loc(v, elementName(z)) : `${loc(v, elementName(z))} (Z = ${z})`;
        bigButton(v, { x: x0 + (i % cols) * (bw + 8), y: yy, w: bw, h: bh }, text, `guess:${z}`, s.guess === z ? 1 : 0, accent);
      });
      y += rows * (bh + 6) + 2;
    }
    const hint = s.ask && s.guess === 0 ? T(v, 'Tippe erst deine Vermutung an.', 'Tap your prediction first.') : s.anim !== null ? T(v, 'Der Kern zerfällt …', 'The nucleus decays …') : T(v, 'Jetzt „Zerfallen lassen“ drücken.', 'Now press “Let it decay”.');
    if (y < bottom - 12) paragraph(v, hint, x0, y, w, { size: 13.5, color: s.warn ? v.th.series[1] : v.th.muted, weight: s.warn ? 700 : 400, maxH: bottom - y });
    return;
  }
  let y = cardTitle(v, r, T(v, 'Ergebnis', 'Result'), accent);
  const head = T(v, `Es entsteht ${loc(v, nuclideName(d.z, d.a))}.`, `${loc(v, nuclideName(d.z, d.a))} forms.`);
  y += paragraph(v, head, x0, y, w, { size: 16, weight: 700, lineHeight: 20, maxH: 44 }) + 4;
  if (s.ask && s.guess !== 0) {
    const ok = s.guess === d.z;
    label(v, ok ? T(v, '✓ Deine Vermutung stimmt.', '✓ Your prediction is right.') : T(v, `✗ Du hattest ${loc(v, elementName(s.guess))} vermutet.`, `✗ You predicted ${loc(v, elementName(s.guess)).toLowerCase()}.`), x0, y + 8, { size: 14, weight: 700, color: ok ? v.th.series[2] : v.th.series[1] });
    y += 24;
  }
  y += paragraph(v, explain(v, c, s.simple), x0, y, w, { size: 13.5, maxH: Math.max(36, bottom - y - 40) }) + 6;
  if (y < bottom - 14) paragraph(v, T(v, `Bedeutung: ${loc(v, c.use)}.`, `Use: ${loc(v, c.use)}.`), x0, y, w, { size: 13, color: v.th.muted, maxH: bottom - y });
}

/* ------------------------------------------------------------------ */
/* Gleichung                                                           */
/* ------------------------------------------------------------------ */

type Tok = { kind: 'op'; text: string } | { kind: 'p'; p: Particle };

function tokens(eq: Equation): Tok[] {
  const out: Tok[] = [];
  eq.left.forEach((p, i) => {
    if (i) out.push({ kind: 'op', text: '+' });
    out.push({ kind: 'p', p });
  });
  out.push({ kind: 'op', text: '→' });
  eq.right.forEach((p, i) => {
    if (i) out.push({ kind: 'op', text: '+' });
    out.push({ kind: 'p', p });
  });
  return out;
}

const SYMBOL: Record<string, { a: number; z: number; sym: string }> = {
  alpha: { a: 4, z: 2, sym: 'He' },
  electron: { a: 0, z: -1, sym: 'e' },
  positron: { a: 0, z: 1, sym: 'e' },
  neutron: { a: 1, z: 0, sym: 'n' },
  proton: { a: 1, z: 1, sym: 'p' },
};

const fmtZ = (z: number): string => (z < 0 ? `−${-z}` : String(z));

/** Teilchen als Kernsymbol; Breite zurück (bei `draw = false` nur messen) */
function symbolToken(v: View, p: Particle, x: number, y: number, size: number, draw: boolean): number {
  const cnt = p.count && p.count > 1 ? `${p.count} ` : '';
  let w = 0;
  if (cnt) {
    w += measure(v, cnt, size, 600);
    if (draw) label(v, cnt, x, y, { size, weight: 600 });
  }
  if (p.kind === 'gamma' || p.kind === 'neutrino' || p.kind === 'antineutrino') {
    const t = p.kind === 'gamma' ? 'γ' : 'ν';
    if (draw) {
      label(v, t, x + w, y, { size, weight: 700 });
      if (p.kind === 'antineutrino') {
        v.g.save();
        v.g.strokeStyle = v.th.text;
        v.g.lineWidth = 1.4;
        v.g.beginPath();
        v.g.moveTo(x + w + 1, y - size * 0.45);
        v.g.lineTo(x + w + measure(v, t, size, 700) - 1, y - size * 0.45);
        v.g.stroke();
        v.g.restore();
      }
    }
    return w + measure(v, t, size, 700);
  }
  const info = p.kind === 'nucleus' ? { a: p.a, z: p.z, sym: symbolOf(p.z) } : SYMBOL[p.kind]!;
  const a: string | number = p.excited === 'meta' ? `${info.a}m` : info.a;
  const star = p.excited === 'star' ? '*' : '';
  const zs = p.kind === 'positron' ? '+1' : fmtZ(info.z);
  if (draw) drawNucSymbol(v, x + w, y, a, zs, info.sym, size, undefined, star);
  return w + nucSymbolWidth(v, a, zs, info.sym, size, star);
}

/** Wortgleichung-Token: Kernbild mit Beschriftung */
function wordToken(v: View, p: Particle, x: number, y: number, draw: boolean): number {
  const cap = PARTICLE_NAME(v, p, true);
  const words = cap.split(' ');
  const lines = cap.length > 12 && words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [cap];
  const cw = Math.max(...lines.map((l) => measure(v, l, 12, 600)));
  const cnt = p.count && p.count > 1 ? `${p.count} ×` : '';
  const cwid = cnt ? measure(v, cnt, 14, 700) + 6 : 0;
  const w = Math.max(40, cw + 4) + cwid;
  if (draw) {
    const cx = x + cwid + Math.max(40, cw + 4) / 2;
    if (cnt) label(v, cnt, x, y, { size: 14, weight: 700 });
    if (p.kind === 'nucleus') drawNucleus(v, cx, y, 16, p.z, p.a - p.z, 1, 12);
    else drawParticleIcon(v, p.kind, cx, y, 17);
    lines.forEach((l, i) => label(v, l, cx, y + 27 + i * 13, { size: 12, weight: 600, align: 'center' }));
  }
  return w;
}

/** Gleichung in Zeilen setzen; gibt die Höhe zurück */
function flow(v: View, toks: Tok[], x: number, y: number, w: number, simple: boolean, draw: boolean): number {
  const size = 21;
  const rowH = simple ? 72 : 38;
  const items = toks.map((t) => {
    if (t.kind === 'op') return { t, w: measure(v, t.text, size, 600) + 14 };
    return { t, w: (simple ? wordToken(v, t.p, 0, 0, false) : symbolToken(v, t.p, 0, 0, size, false)) + 6 };
  });
  let cx = x;
  let row = 0;
  for (const it of items) {
    if (cx + it.w > x + w && cx > x) {
      cx = x;
      row++;
    }
    const cy = y + row * rowH + (simple ? 20 : 17);
    if (draw) {
      if (it.t.kind === 'op') label(v, it.t.text, cx + it.w / 2, cy, { size, weight: 600, align: 'center', color: v.th.muted });
      else if (simple) wordToken(v, it.t.p, cx, cy, true);
      else symbolToken(v, it.t.p, cx, cy, size, true);
    }
    cx += it.w;
  }
  return (row + 1) * rowH;
}

const terms = (ps: Particle[], key: 'a' | 'z'): string =>
  ps
    .map((p) => {
      const val = p[key];
      const t = val < 0 ? `(−${-val})` : String(val);
      return p.count && p.count > 1 ? `${p.count}·${t}` : t;
    })
    .join(' + ');

function drawEquation(v: View, r: Rect, c: ZerfallCase, s: ZerfallState): void {
  const accent = v.th.series[2]!;
  card(v, r, accent);
  let y = cardTitle(v, r, s.simple ? T(v, 'Gleichung in Worten', 'Equation in words') : T(v, 'Kerngleichung', 'Nuclear equation'), accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 8;
  const reaction = c.kind === 'reaction';
  const visible = reaction || (s.done && s.anim === null);
  if (!visible) {
    paragraph(v, T(v, 'Die Gleichung erscheint nach dem Zerfall.', 'The equation appears after the decay.'), x0, y + 2, w, { size: 13.5, color: v.th.muted, maxH: bottom - y });
    return;
  }
  const eqs = caseEquations(c, !s.simple);
  eqs.forEach((eq, i) => {
    const h = flow(v, tokens(eq), x0, y, w, s.simple, false);
    if (y + h > bottom + 4 && i > 0) return;
    flow(v, tokens(eq), x0, y, w, s.simple, true);
    y += h;
    if (!s.simple && i === 0) {
      const b = balance(eq);
      const ok = b.ok ? '✓' : '✗';
      const col = b.ok ? v.th.series[2] : v.th.series[1];
      const la = `A: ${terms(eq.left, 'a')} = ${terms(eq.right, 'a')}  ${ok}`;
      const lz = `Z: ${terms(eq.left, 'z')} = ${terms(eq.right, 'z')}  ${ok}`;
      const both = `${la}      ${lz}`;
      if (measure(v, both, 13, 600) <= w) {
        label(v, both, x0, y + 8, { size: 13, weight: 600, color: col });
        y += 20;
      } else {
        label(v, la, x0, y + 8, { size: 13, weight: 600, color: col });
        label(v, lz, x0, y + 25, { size: 13, weight: 600, color: col });
        y += 36;
      }
    }
  });
  if (s.simple && y < bottom - 14) paragraph(v, T(v, 'Protonen und Neutronen zusammen bleiben erhalten.', 'Protons and neutrons together are conserved.'), x0, y, w, { size: 13, color: v.th.muted, maxH: bottom - y });
}

/* ------------------------------------------------------------------ */
/* Sprung in der Nuklidkarte                                           */
/* ------------------------------------------------------------------ */

function drawJumpCard(v: View, r: Rect, c: DecayCase, s: ZerfallState): void {
  const accent = v.th.series[5]!;
  card(v, r, accent);
  const y = cardTitle(v, r, T(v, 'Sprung in der Nuklidkarte', 'Jump on the chart of nuclides'), accent, T(v, 'Nuklidkarte', 'Chart'));
  const n = c.a - c.z;
  const d = daughter(c.z, c.a, c.mode);
  const real = c.z <= 8 && !!chartNuclide(c.z, n);
  // Vermutung offen: Sprungrichtung und Z-Änderung nicht verraten
  const veil = s.ask && s.guess === 0 && !(s.done && s.anim === null);
  const gridW = Math.min(r.h - (y - r.y) - 6, r.w * 0.45);
  drawJump(v, { x: r.x + 6, y, w: gridW, h: r.h - (y - r.y) }, { z: c.z, n, mode: c.mode, parent: symbolOf(c.z), daughter: symbolOf(d.z), real, done: s.done && s.anim === null, hide: veil });
  const tx = r.x + 6 + gridW + 10;
  const tw = r.x + r.w - tx - 12;
  const adv = !s.simple;
  const text = veil
    ? T(v, 'Wohin springt der Kern? Tippe zuerst deine Vermutung an.', 'Where does the nucleus jump? Tap your prediction first.')
    : 
    c.mode === 'alpha'
      ? T(v, `α: 2 Kästchen nach links unten${adv ? ' (N − 2, Z − 2)' : ''}.`, `alpha: 2 boxes down-left${adv ? ' (N − 2, Z − 2)' : ''}.`)
      : c.mode === 'betaMinus'
        ? T(v, `β⁻: 1 Kästchen nach links oben${adv ? ' (N − 1, Z + 1)' : ''}.`, `beta-minus: 1 box up-left${adv ? ' (N − 1, Z + 1)' : ''}.`)
        : c.mode === 'betaPlus'
          ? T(v, `β⁺: 1 Kästchen nach rechts unten${adv ? ' (N + 1, Z − 1)' : ''}.`, `beta-plus: 1 box down-right${adv ? ' (N + 1, Z − 1)' : ''}.`)
          : T(v, 'γ: bleibt im selben Kästchen, nur Energie wird abgegeben.', 'gamma: stays in the same box, only energy is released.');
  let ty = y + 2;
  ty += paragraph(v, text, tx, ty, tw, { size: 13.5, weight: 600, maxH: Math.max(40, r.y + r.h - ty - 8) }) + 4;
  if (!real && ty < r.y + r.h - 22) paragraph(v, T(v, 'Ausschnitt schematisch.', 'Excerpt is schematic.'), tx, ty, tw, { size: 12, color: v.th.muted, maxH: r.y + r.h - ty - 6 });
}

/* ------------------------------------------------------------------ */
/* Abschirmung und Zählrohr                                            */
/* ------------------------------------------------------------------ */

function drawShield(v: View, r: Rect, c: DecayCase, s: ZerfallState): void {
  const accent = v.th.series[3]!;
  card(v, r, accent);
  let y = cardTitle(v, r, T(v, 'Abschirmung und Zählrohr', 'Shielding and counter'), accent, T(v, 'Abschirmung', 'Shielding'));
  const x0 = r.x + 12;
  const w = r.w - 24;
  const bottom = r.y + r.h - 8;
  const th = Math.max(70, Math.min(96, (bottom - y) * 0.25));
  const icon = (kind: Shield) => (b: Rect) => {
    const g = v.g;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    if (kind === 'none') {
      g.save();
      g.setLineDash([3, 3]);
      g.strokeStyle = withAlpha(v.th.text, 0.45);
      g.lineWidth = 1.2;
      roundRect(g, cx - b.w * 0.18, cy - b.h * 0.4, b.w * 0.36, b.h * 0.8, 3);
      g.stroke();
      g.restore();
    } else {
      const wd = kind === 'paper' ? 4 : kind === 'aluminium' ? 9 : 18;
      roundRect(g, cx - wd / 2 - 8, cy - b.h * 0.42, wd + 16 - (kind === 'lead' ? 0 : 6), b.h * 0.84, 2);
      g.fillStyle = shieldFill(v, kind);
      g.fill();
      g.strokeStyle = withAlpha(v.th.text, 0.55);
      g.lineWidth = 1;
      g.stroke();
    }
  };
  drawTiles(
    v,
    { x: x0, y, w, h: th },
    [
      { id: 'sh:none', text: T(v, 'ohne', 'none'), sel: s.shield === 'none', icon: icon('none') },
      { id: 'sh:paper', text: T(v, 'Papier', 'Paper'), sel: s.shield === 'paper', image: 'papier', icon: icon('paper') },
      { id: 'sh:aluminium', text: T(v, 'Aluminium', 'Aluminium'), sel: s.shield === 'aluminium', image: 'aluplatte', icon: icon('aluminium') },
      { id: 'sh:lead', text: T(v, 'Blei', 'Lead'), sel: s.shield === 'lead', image: 'bleiblock', icon: icon('lead') },
    ],
    accent,
  );
  y += th + 8;
  const rays = c.emits.map((e) => ({ type: e.type, pass: TRANSMISSION[s.shield][e.type] }));
  const beamH = Math.min(100, Math.max(40, (bottom - y) * 0.3));
  drawBeams(v, { x: x0, y, w, h: beamH }, rays, s.shield, v.time, v.still);
  y += beamH + 6;
  const ch = Math.min(84, Math.max(44, (bottom - y) * 0.42));
  drawCounter(v, { x: x0, y, w, h: ch }, s.rate, true);
  y += ch + 6;
  const bg = s.rate <= BACKGROUND_PER_MIN * 1.3;
  const hint = bg ? T(v, 'Nur noch die Umgebung wird gezählt. Bestrahlte Gegenstände werden nicht selbst radioaktiv.', 'Only the background is counted. Irradiated objects do not become radioactive themselves.') : T(v, 'Bestrahlte Gegenstände werden nicht selbst radioaktiv.', 'Irradiated objects do not become radioactive themselves.');
  const room = bottom - y - 26;
  if (room >= 16) y += paragraph(v, hint, x0, y, w, { size: 12.5, color: v.th.muted, maxH: Math.min(room, 34) }) + 2;
  if (y + 24 <= bottom + 2) safetyNote(v, x0, bottom - 24, w, T(v, 'Nur die Lehrkraft nutzt Präparate. Abstand halten!', 'Only the teacher handles sources. Keep your distance!'));
}

/* ------------------------------------------------------------------ */
/* Kernreaktionen                                                      */
/* ------------------------------------------------------------------ */

function drawReactionStage(v: View, r: Rect, c: ReactionCase, s: ZerfallState): void {
  const accent = v.th.series[3]!;
  card(v, r, accent);
  const y = cardTitle(v, r, loc(v, c.title), accent);
  const eq = c.equation;
  const all = [...eq.left, ...eq.right];
  const n = all.length + 1;
  const slot = (r.w - 24) / n;
  const maxA = Math.max(...all.map((q) => (q.kind === 'nucleus' ? q.a : 0)), 1);
  const maxR = Math.max(14, Math.min((r.y + r.h - y - 40) / 2, slot * 0.46, 46));
  const rad = maxR * 0.6;
  const cy = y + (r.y + r.h - y - 22) / 2;
  let i = 0;
  const place = (p: Particle) => {
    const x = r.x + 12 + slot * (i + 0.5);
    i++;
    const rr = p.kind === 'nucleus' ? Math.max(11, maxR * Math.cbrt(p.a / maxA)) : rad * 0.5;
    if (p.kind === 'nucleus') drawNucleus(v, x, cy, rr, p.z, p.a - p.z, 1, 18);
    else drawParticleIcon(v, p.kind, x, cy, rr * 1.4);
    const name = p.kind === 'nucleus' ? `${symbolOf(p.z)}-${p.a}` : s.simple && slot >= 64 ? PARTICLE_NAME(v, p, true) : '';
    const text =
      p.count && p.count > 1 && p.kind === 'neutron' && (s.simple && slot >= 64)
        ? T(v, `${p.count} Neutronen`, `${p.count} neutrons`)
        : (p.count && p.count > 1 ? `${p.count} × ` : '') + (name || (p.kind === 'neutron' ? 'n' : p.kind === 'proton' ? 'p' : ''));
    label(v, text, x, cy + Math.max(rr, 18) + 14, { size: 12, weight: 650, align: 'center' });
  };
  eq.left.forEach(place);
  const ax = r.x + 12 + slot * (i + 0.5);
  i++;
  label(v, '→', ax, cy, { size: 24, align: 'center', color: v.th.muted });
  eq.right.forEach(place);
}

function drawReactionInfo(v: View, r: Rect, c: ReactionCase): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  let y = cardTitle(v, r, T(v, 'Kernreaktion', 'Nuclear reaction'), accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  y += paragraph(v, loc(v, c.use), x0, y, w, { size: 13.5, maxH: Math.max(36, r.y + r.h - y - 60) }) + 6;
  const note = T(v, 'Das ist kein Zerfall eines einzelnen Kerns: Hier werden Kerne gespalten oder verschmolzen. Mehr dazu in der Physik-Simulation „Kernspaltung“.', 'This is not the decay of a single nucleus: nuclei are split or fused. More in the physics simulation “Nuclear fission”.');
  if (y < r.y + r.h - 20) paragraph(v, note, x0, y, w, { size: 12.5, color: v.th.muted, maxH: r.y + r.h - y - 8 });
}
