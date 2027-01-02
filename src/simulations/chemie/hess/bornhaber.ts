/**
 * Ansicht „Born-Haber“ (vertieft): Kreisprozess vom Metall und Nichtmetall
 * über gasförmige Atome und Ionen zum Ionengitter als Treppe im
 * Niveauschema; an jeder Stufe ein kleines Teilchenbild (Metallgitter,
 * Atome, Ionen, Ionengitter). Abspielen geht Stufe für Stufe. Rechts
 * Stoffkarten, Rechenweg und die Gitterenthalpien aller Salze als Balken
 * (antippen wählt das Salz).
 */
import { drawCard, subText, withAlpha } from '../../../sim-core';
import { drawLevelDiagram, levelLabelWidth, type BornHaberStepId, type EnthalpyArrow, type EnthalpyLevel } from '../../../sim-core/chem';
import { ionText, revealedSteps, saltCycle, SALTS, species, type Salt } from './model';
import { drawSpeciesStrip } from './samples';
import { bornHaberLines, latticeSymbol, stepName } from './texts';
import { drawLevelLabels, ownLevels, drawPanel, inset, kj, num, splitX, splitY, wrap, type Box, type Lang } from './util';
import { textContext, type View } from './view';

export interface BornHaberState {
  salt: Salt;
  /** Abspielen in Stufen (0 = ruhig, alles gezeigt). */
  u: number;
  focus: string | null;
}

/** Teilchenbild eines Zustands im Kreisprozess. */
export type Glyph = 'elements' | 'atoms' | 'cation' | 'ions' | 'lattice';

/** Zustand nach einer Stufe: Beschriftung und Teilchenbild. */
export function stateAfter(id: BornHaberStepId | 'start', s: Salt): { label: string; glyph: Glyph } {
  const M = s.metal;
  const X = s.nonmetal;
  const n = s.anions;
  const nX = n === 1 ? '' : `${n} `;
  const half = X === 'O' ? '½ O₂(g)' : n === 1 ? '½ Cl₂(g)' : 'Cl₂(g)';
  const cat1 = ionText(M, 1, 1);
  const cat = ionText(M, s.cationCharge, 1);
  const an1 = ionText(X, 1, -1);
  const an = ionText(X, s.anionCharge, -1);
  const e = (k: number) => (k === 1 ? 'e⁻' : `${k} e⁻`);
  switch (id) {
    case 'start':
      return { label: `${M}(s) + ${half}`, glyph: 'elements' };
    case 'atomize-metal':
      return { label: `${M}(g) + ${half}`, glyph: 'atoms' };
    case 'atomize-nonmetal':
      return { label: `${M}(g) + ${nX}${X}(g)`, glyph: 'atoms' };
    case 'ionize-1':
      return { label: `${cat1}(g) + ${nX}${X}(g) + ${e(1)}`, glyph: 'cation' };
    case 'ionize-2':
      return { label: `${cat}(g) + ${nX}${X}(g) + ${e(2)}`, glyph: 'cation' };
    case 'affinity-1':
      return {
        label: s.anionCharge === 2 ? `${cat}(g) + ${an1}(g) + e⁻` : `${cat}(g) + ${nX}${an1}(g)`,
        glyph: 'ions',
      };
    case 'affinity-2':
      return { label: `${cat}(g) + ${an}(g)`, glyph: 'ions' };
    case 'lattice':
      return { label: species(s.saltKey).text, glyph: 'lattice' };
  }
}

/** Niveaus und Pfeile der Treppe (ohne Zeichnen, testbar). */
export function bornHaberDiagram(
  v: Pick<View, 'lang' | 'colors' | 'hide'>,
  s: BornHaberState,
): {
  levels: EnthalpyLevel[];
  arrows: EnthalpyArrow[];
  glyphs: { id: string; glyph: Glyph }[];
} {
  const cyc = saltCycle(s.salt);
  const n = cyc.steps.length;
  const shown = s.u > 0 ? revealedSteps(s.u, n) : { full: n, partial: 0 };
  // Treppe: alle Niveaus gleich lang links, Beschriftung rechts daneben;
  // Stufenpfeile versetzt über den Linien, Gitterenthalpie ganz rechts,
  // Bildungsenthalpie ganz links.
  const L0 = 0.1;
  const L1 = 0.5;
  const x = (i: number) => 0.16 + (i * 0.3) / Math.max(1, n - 2);
  const levels: EnthalpyLevel[] = [
    {
      id: 'L0',
      H: 0,
      label: stateAfter('start', s.salt).label,
      x0: L0,
      x1: L1,
      strong: true,
      labelRight: true,
    },
  ];
  const glyphs: { id: string; glyph: Glyph }[] = [{ id: 'L0', glyph: 'elements' }];
  const arrows: EnthalpyArrow[] = [];
  cyc.steps.forEach((st, i) => {
    const last = st.id === 'lattice';
    const after = stateAfter(st.id, s.salt);
    // Alle Niveaus bestimmen den Maßstab (er springt beim Abspielen nicht);
    // noch nicht erreichte werden nur nicht gezeichnet.
    const reached = i < shown.full || s.u === 0;
    levels.push({
      id: `L${i + 1}`,
      H: st.level,
      label: after.label,
      x0: last ? 0.02 : L0,
      x1: last ? 1 : L1,
      strong: last,
      labelRight: !last,
      hidden: !reached,
    });
    if (reached) glyphs.push({ id: `L${i + 1}`, glyph: after.glyph });
    if (i > shown.full) return;
    const progress = s.u === 0 ? 1 : i < shown.full ? 1 : shown.partial;
    if (progress <= 0) return;
    arrows.push({
      id: st.id,
      from: `L${i}`,
      to: `L${i + 1}`,
      x: last ? 0.985 : x(i),
      label: last ? latticeSymbol(v.lang) : undefined,
      color: st.dH < 0 ? v.colors.exo : v.colors.endo,
      progress,
      highlight: s.focus === st.id,
      hideValue: last && v.hide,
      labelLeft: last,
      labelAt: 'gap',
    });
  });
  if (shown.full >= n || s.u === 0)
    arrows.push({
      id: 'formation',
      from: 'L0',
      to: `L${n}`,
      x: 0.05,
      label: 'Δ_{f}H°',
      color: v.colors.accent,
      highlight: s.focus === 'formation',
      dashed: true,
    });
  return { levels, arrows, glyphs };
}

/** Kleines Teilchenbild rechts an einem Niveau. */
function drawGlyph(v: View, kind: Glyph, x: number, y: number, s: Salt): void {
  const { g, t } = v;
  const r = 4;
  const metal = withAlpha(t.muted, 0.85);
  const nonmetal = v.colors.accent;
  const dot = (cx: number, cy: number, col: string, sign = '') => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
    if (sign)
      subText(g, sign, cx, cy - 0.5, {
        size: 7.5,
        family: t.font,
        weight: 700,
        color: t.bg,
        align: 'center',
        baseline: 'middle',
      });
  };
  g.save();
  if (kind === 'elements') {
    // Metallgitter (2×2) und ein Molekül
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) dot(x + i * 8, y - 12 + j * 8, metal);
    dot(x + 20, y - 8, nonmetal);
    dot(x + 26, y - 8, nonmetal);
  } else if (kind === 'atoms') {
    dot(x + 2, y - 8, metal);
    dot(x + 16, y - 10, nonmetal);
    if (s.anions === 2) dot(x + 26, y - 6, nonmetal);
  } else if (kind === 'cation' || kind === 'ions') {
    // erst nur das Metall geladen, nach der Elektronenaffinität auch das Nichtmetall
    const sign = kind === 'ions' ? '−' : '';
    dot(x + 2, y - 8, metal, '+');
    dot(x + 16, y - 10, nonmetal, sign);
    if (s.anions === 2) dot(x + 26, y - 6, nonmetal, sign);
  } else {
    // Ionengitter 3×2 abwechselnd
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) dot(x + i * 8, y - 14 + j * 8, (i + j) % 2 ? nonmetal : metal);
  }
  g.restore();
}

/** Balken der Gitterenthalpien aller Salze (Betrag), gewähltes hervorgehoben. */
function drawLatticeBars(v: View, b: Box, current: Salt): void {
  const { g, t } = v;
  const de = v.lang === 'de';
  const values = SALTS.map((s) => ({ s, U: saltCycle(s).lattice }));
  const max = Math.max(...values.map((x) => Math.abs(x.U)));
  const top = b.y + 32;
  const note = de ? 'Doppelte Ladungen: etwa viermal so stark. Kleinere Ionen: stärker.' : 'Double charges: about four times as strong. Smaller ions: stronger.';
  g.font = `500 11px ${t.font}`;
  let noteLines = wrap(g, note, b.w - 24, g.font);
  let rh = Math.min(24, (b.h - 46 - noteLines.length * 14) / values.length);
  // Zeilen nie enger als die Schrift: erst den Hinweis weglassen, sonst die Balken ganz
  if (rh < 16) {
    noteLines = [];
    rh = Math.min(24, (b.h - 46) / values.length);
  }
  if (rh < 15) return;
  drawCard(g, b, t);
  subText(g, de ? `Gitterenthalpien ${latticeSymbol(v.lang)} im Vergleich` : `Lattice enthalpies ${latticeSymbol(v.lang)} compared`, b.x + 12, b.y + 17, {
    size: 13,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
    baseline: 'middle',
  });
  const labelW = 58;
  const barW = b.w - labelW - 110;
  values.forEach(({ s, U }, i) => {
    const y = top + i * rh;
    const on = s.key === current.key;
    if (on) {
      g.fillStyle = withAlpha(v.colors.exo, t.dark ? 0.16 : 0.08);
      g.fillRect(b.x + 6, y, b.w - 12, rh);
    }
    subText(g, species(s.saltKey).text.replace('(s)', ''), b.x + 12, y + rh / 2, {
      size: 12,
      family: t.font,
      weight: on ? 700 : 600,
      color: t.text,
      align: 'left',
      baseline: 'middle',
    });
    const w = (Math.abs(U) / max) * barW;
    g.fillStyle = withAlpha(v.colors.exo, on ? 0.85 : 0.45);
    g.fillRect(b.x + labelW, y + rh * 0.22, w, rh * 0.56);
    const hidden = v.hide && on;
    subText(g, hidden ? '?' : kj(U, v.lang, 0), b.x + labelW + w + 6, y + rh / 2, {
      size: 11,
      family: t.font,
      weight: 600,
      color: t.text,
      align: 'left',
      baseline: 'middle',
    });
    v.hits.push({
      id: `salt:${s.key}`,
      label: species(s.saltKey).name[v.lang],
      rect: { x: b.x + 6, y, w: b.w - 12, h: rh },
    });
  });
  const noteTop = top + values.length * rh + 12;
  noteLines.forEach((line, i) => {
    const y = noteTop + i * 14;
    if (y < b.y + b.h - 4)
      subText(g, line, b.x + 12, y, {
        size: 11,
        family: t.font,
        weight: 500,
        color: t.muted,
        align: 'left',
        baseline: 'middle',
      });
  });
}

/** Zeichnet die Ansicht „Born-Haber“. */
export function renderBornHaber(v: View, area: Box, s: BornHaberState): void {
  const { g, t } = v;
  const narrow = area.w / area.h < 1.2;
  const sl = s.salt;
  const cyc = saltCycle(sl);
  let diagram: Box;
  let strip: Box | null = null;
  let card: Box;
  let bars: Box | null = null;
  if (narrow) {
    const [top, rest] = splitY(area, 0.54);
    diagram = top;
    card = rest;
  } else {
    const [left, right] = splitX(area, 0.6, 10);
    diagram = left;
    const [st, rest] = splitY(right, 0.22);
    strip = st;
    const [cd, br] = splitY(rest, 0.58);
    card = cd;
    bars = br;
  }
  drawCard(g, diagram, t);
  const title = `Born-Haber: ${species(sl.saltKey).name[v.lang]}`;
  subText(g, title, diagram.x + 12, diagram.y + 18, {
    size: 13.5,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
    baseline: 'middle',
  });
  const inner: Box = {
    x: diagram.x + 6,
    y: diagram.y + 34,
    w: diagram.w - 12,
    h: diagram.h - 40,
  };
  const { levels, arrows, glyphs } = bornHaberDiagram(v, s);
  const res = drawLevelDiagram(g, inner, {
    theme: t,
    lang: v.lang,
    levels: ownLevels(levels),
    arrows,
    decimals: 1,
    size: narrow ? 10 : undefined,
    minGap: narrow ? 28 : 38,
    scaleNote: v.lang === 'de' ? 'nicht maßstäblich' : 'not to scale',
  });
  drawLevelLabels(g, t, levels, res, arrows, inner, narrow ? 11 : undefined);
  // Teilchenbild hinter der Beschriftung, solange es nicht in den Gitterpfeil ragt
  const size = narrow ? 10 : Math.max(10.5, Math.min(13.5, inner.w / 46));
  const limit = res.X(0.985) - 12;
  for (const gl of glyphs) {
    const lv = res.levels.find((l) => l.id === gl.id);
    const level = levels.find((l) => l.id === gl.id);
    if (!lv || !level) continue;
    const end = level.labelRight ? lv.x1 + size * 0.5 + levelLabelWidth(g, level.label, t, size) + 8 : lv.x1 - 40;
    if (end + 30 <= limit) drawGlyph(v, gl.glyph, end, lv.y + size * 0.4, sl);
  }
  for (const a of res.arrows) {
    const name = a.id === 'formation' ? 'Δ_fH°' : stepName(a.id as BornHaberStepId, sl, v.lang);
    v.hits.push({
      id: `arrow:${a.id}`,
      label: name,
      rect: { x: a.x - 14, y: a.y0, w: 28, h: Math.max(16, a.y1 - a.y0) },
    });
  }
  const shown = s.u > 0 ? revealedSteps(s.u, cyc.steps.length).full : cyc.steps.length;
  if (strip)
    drawSpeciesStrip(
      g,
      t,
      inset(strip, 2),
      [
        [sl.metalKey, 1],
        [sl.nonmetalKey, sl.nonmetal === 'O' ? 0.5 : sl.anions / 2],
      ],
      [[sl.saltKey, 1]],
      v.img,
      v.lang,
      (n) => (n === 1 ? '' : n === 0.5 ? '½' : String(n)),
    );
  drawPanel(g, t, card, v.lang === 'de' ? 'Stufen des Kreisprozesses' : 'Steps of the cycle', bornHaberLines(textContext(v), sl, shown), v.colors.exo, v.compact);
  if (bars && bars.h > 90) drawLatticeBars(v, bars, sl);
}

/** Gitterenthalpie als Text (für Ergebnisse). */
export function latticeText(s: Salt, lang: Lang): string {
  return `${latticeSymbol(lang)}(${species(s.saltKey).text.replace('(s)', '')}) = ${kj(saltCycle(s).lattice, lang)}`;
}

/** Schmelztemperatur als Text. */
export function meltingText(s: Salt, lang: Lang): string {
  return `${num(s.melting, lang, 0)} °C`;
}
