/**
 * Ansicht „Gleichung“: Redoxgleichung nach der Halbreaktionsmethode in
 * sieben Schritten. Links der Versuch (Foto oder gezeichnet) und die
 * Schrittliste, rechts die Arbeitsfläche mit dem aktuellen Schritt: Was neu
 * hinzukommt, ist farbig hinterlegt; nach jedem Schritt eine Probe von
 * Atomen und Ladung.
 */
import { drawImageFit, roundRect, subText, withAlpha } from '../../../sim-core';
import { checkBalance, drawTestTube, oxidationByRules, oxidationText, type Equation, type HalfEquation, type RedoxEquation, type RedoxMedium, type Term } from '../../../sim-core/chem';
import { drawEquationFit, equationWidth, fmtFormula, termFormula, type Annotation } from './formula-draw';
import { EQ_STEPS, halfAt, skeleton, STEP_TITLE, SUBSTANCE_COLORS, type Reaction } from './model';
import type { OxStyle } from './rules';
import { arrow, card, drawLines, inBox, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

export interface EquationSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  reaction: Reaction;
  medium: RedoxMedium;
  solved: RedoxEquation;
  step: number;
  time: number;
  style: OxStyle;
  hide: boolean;
  adv: boolean;
  img: (CanvasImageSource & { width: number; height: number }) | null;
}

export interface EquationHits {
  steps: { step: number; box: Box }[];
}

const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0');

/** Oxidationszahl eines Elements in einem Teilchen (Regeln), als Text. */
function ozOf(term: Term, el: string, style: OxStyle): string | null {
  if (term.formula.electron) return null;
  const r = oxidationByRules(term.formula);
  const v = r.values[el];
  return v ? oxidationText(v, style) : null;
}

/** Teilchen eines Schritts, die neu sind oder deren Koeffizient sich geändert hat. */
function changedKeys(prev: Equation | null, cur: Equation): Set<string> {
  const out = new Set<string>();
  const key = (t: Term, s: number) => `${s}:${termFormula(t)}`;
  const before = new Map<string, number>();
  if (prev) {
    prev.reactants.forEach((t) => before.set(key(t, 0), t.coefficient));
    prev.products.forEach((t) => before.set(key(t, 1), t.coefficient));
  }
  cur.reactants.forEach((t) => before.get(key(t, 0)) !== t.coefficient && out.add(key(t, 0)));
  cur.products.forEach((t) => before.get(key(t, 1)) !== t.coefficient && out.add(key(t, 1)));
  return out;
}

export function drawEquationScene(g: CanvasRenderingContext2D, o: EquationSceneOptions): EquationHits {
  const { theme: t, lang, box, narrow } = o;
  const hits: EquationHits = { steps: [] };
  const work: Box = narrow ? { x: box.x, y: box.y, w: box.w, h: box.h * 0.5 } : { x: box.x + box.w * 0.37 + 2, y: box.y, w: box.w * 0.63 - 2, h: box.h };
  const left: Box = narrow ? { x: box.x, y: work.y + work.h + 8, w: box.w, h: box.h - work.h - 8 } : { x: box.x, y: box.y, w: box.w * 0.37 - 6, h: box.h };
  const sceneH = narrow ? left.h * 0.42 : left.h * 0.44;
  const scene: Box = narrow ? { x: left.x, y: left.y + left.h - sceneH, w: left.w, h: sceneH } : { x: left.x, y: left.y, w: left.w, h: sceneH };
  const stepsBox: Box = narrow ? { x: left.x, y: left.y, w: left.w, h: left.h - sceneH - 8 } : { x: left.x, y: left.y + sceneH + 8, w: left.w, h: left.h - sceneH - 8 };

  drawExperiment(g, o, scene);
  drawStepList(g, o, stepsBox, hits);
  drawWork(g, o, work);
  return hits;
}

/* ------------------------------------------------------------------ */
/* Versuch                                                             */
/* ------------------------------------------------------------------ */

function drawExperiment(g: CanvasRenderingContext2D, o: EquationSceneOptions, b: Box): void {
  const { theme: t, lang, reaction: r } = o;
  card(g, t, b);
  subText(g, r.name[lang], b.x + 14, b.y + 20, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left' });
  const obsH = Math.min(58, b.h * 0.34);
  const pic: Box = { x: b.x + 10, y: b.y + 28, w: b.w - 20, h: b.h - 34 - obsH };
  drawLines(g, t, { x: b.x + 14, y: b.y + b.h - obsH - 2, w: b.w - 28, h: obsH - 4 }, [{ text: r.observation[lang], color: t.muted }], 11.5);
  if (o.img) {
    g.save();
    g.beginPath();
    g.rect(pic.x, pic.y, pic.w, pic.h);
    g.clip();
    drawImageFit(g, o.img, pic, 'contain');
    g.restore();
    return;
  }
  // Gezeichneter Ersatz
  const de = lang === 'de';
  if (r.colors) {
    const tubeH = pic.h - 18;
    const x1 = pic.x + pic.w * 0.28;
    const x2 = pic.x + pic.w * 0.72;
    const after = r.colors.after;
    const before = r.colors.before;
    drawTestTube(g, { x: x1, y: pic.y + pic.h, h: tubeH, w: tubeH * 0.2, theme: t, level: 0.6, liquid: before === 'none' ? withAlpha(t.muted, 0.16) : SUBSTANCE_COLORS[before] });
    drawTestTube(g, { x: x2, y: pic.y + pic.h, h: tubeH, w: tubeH * 0.2, theme: t, level: 0.6, liquid: after === 'none' ? withAlpha(t.muted, 0.16) : SUBSTANCE_COLORS[after] });
    arrow(g, x1 + tubeH * 0.16, pic.y + tubeH * 0.5, x2 - tubeH * 0.16, pic.y + tubeH * 0.5, withAlpha(t.text, 0.6), 2, 9);
    subText(g, de ? 'vorher' : 'before', x1, pic.y + 10, { size: 11, family: t.font, weight: 600, color: t.muted });
    subText(g, de ? 'nachher' : 'after', x2, pic.y + 10, { size: 11, family: t.font, weight: 600, color: t.muted });
    // Metallstück im Glas (Zink, Kupfer)
    if (r.id === 'zn-cu' || r.id.startsWith('cu-hno3')) {
      const metal = r.id === 'zn-cu' ? SUBSTANCE_COLORS.zinc : SUBSTANCE_COLORS.copper;
      for (const [x, i] of [
        [x1, 0],
        [x2, 1],
      ] as const) {
        g.save();
        g.fillStyle = metal;
        roundRect(g, x - tubeH * 0.035, pic.y + tubeH * 0.42, tubeH * 0.07, tubeH * 0.5, 2);
        g.fill();
        if (i === 1 && r.id === 'zn-cu') {
          g.fillStyle = SUBSTANCE_COLORS.copper;
          for (let k2 = 0; k2 < 7; k2++) {
            g.beginPath();
            g.arc(x + (k2 % 2 ? 1 : -1) * tubeH * 0.04, pic.y + tubeH * (0.5 + k2 * 0.055), tubeH * 0.018, 0, Math.PI * 2);
            g.fill();
          }
        }
        g.restore();
      }
      if (r.id.startsWith('cu-hno3')) drawBubbles(g, x2, pic.y + tubeH * 0.42, tubeH * 0.3, o.time, r.id === 'cu-hno3c' ? SUBSTANCE_COLORS.no2 : withAlpha(t.text, 0.45));
    }
    if (r.id === 'ox-mno4' || r.id === 'so3-mno4') drawBubbles(g, x2, pic.y + tubeH * 0.42, tubeH * 0.3, o.time, withAlpha(t.text, 0.4));
    return;
  }
  // Flamme bzw. Glut (Verbrennung, Thermit) oder Schaum (Peroxid)
  const cx = pic.x + pic.w / 2;
  const cy = pic.y + pic.h * 0.62;
  const s = Math.min(pic.w, pic.h) * 0.42;
  if (r.id === 'h2o2') {
    drawTestTube(g, { x: cx, y: pic.y + pic.h * 0.96, h: pic.h * 0.92, w: pic.h * 0.2, theme: t, level: 0.5, liquid: withAlpha(t.muted, 0.18) });
    drawBubbles(g, cx, pic.y + pic.h * 0.5, pic.h * 0.44, o.time, withAlpha(t.text, 0.5), 14);
    return;
  }
  const flame = r.id === 'na-cl' ? '#f4c430' : SUBSTANCE_COLORS.glow;
  const k = 0.85 + 0.15 * Math.sin(o.time * 7);
  g.save();
  const grad = g.createRadialGradient(cx, cy, 2, cx, cy, s * k);
  grad.addColorStop(0, withAlpha(SUBSTANCE_COLORS.shine, 0.95));
  grad.addColorStop(0.35, withAlpha(flame, 0.9));
  grad.addColorStop(1, withAlpha(flame, 0));
  g.fillStyle = grad;
  g.beginPath();
  g.ellipse(cx, cy - s * 0.2, s * 0.62 * k, s * k, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // Tiegel bzw. Löffel
  g.save();
  g.fillStyle = withAlpha(t.text, 0.55);
  g.beginPath();
  g.moveTo(cx - s * 0.5, cy + s * 0.25);
  g.lineTo(cx + s * 0.5, cy + s * 0.25);
  g.lineTo(cx + s * 0.32, cy + s * 0.62);
  g.lineTo(cx - s * 0.32, cy + s * 0.62);
  g.closePath();
  g.fill();
  g.restore();
}

function drawBubbles(g: CanvasRenderingContext2D, x: number, y: number, h: number, time: number, color: string, n = 8): void {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 1.2;
  for (let i = 0; i < n; i++) {
    const f = (time * 0.5 + i / n) % 1;
    const bx = x + Math.sin(i * 2.3 + f * 6) * h * 0.06;
    const by = y + h * 0.9 - f * h;
    g.globalAlpha = Math.sin(f * Math.PI);
    g.beginPath();
    g.arc(bx, by, 1.5 + (i % 3), 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Schrittliste                                                        */
/* ------------------------------------------------------------------ */

function drawStepList(g: CanvasRenderingContext2D, o: EquationSceneOptions, b: Box, hits: EquationHits): void {
  const { theme: t, lang } = o;
  const de = lang === 'de';
  const rc = roleColors(t);
  card(g, t, b, rc.unknown);
  subText(g, de ? 'Schritte (antippen)' : 'Steps (tap)', b.x + 18, b.y + 20, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left' });
  const rowH = Math.min(28, (b.h - 30) / EQ_STEPS);
  const fs = Math.max(11, Math.min(12.5, rowH * 0.5));
  for (let i = 1; i <= EQ_STEPS; i++) {
    const y = b.y + 28 + (i - 1) * rowH;
    const row: Box = { x: b.x + 10, y, w: b.w - 20, h: rowH - 2 };
    const active = i === o.step;
    const done = i < o.step;
    if (active) {
      g.save();
      g.fillStyle = withAlpha(rc.unknown, t.dark ? 0.28 : 0.14);
      roundRect(g, row.x, row.y, row.w, row.h, 6);
      g.fill();
      g.restore();
    }
    // Nummer im Kreis
    const r = Math.min(10, Math.max(8.5, rowH * 0.4));
    g.save();
    g.fillStyle = active ? rc.unknown : done ? withAlpha(rc.ok, 0.85) : withAlpha(t.muted, 0.3);
    g.beginPath();
    g.arc(row.x + 12, y + row.h / 2, r, 0, Math.PI * 2);
    g.fill();
    g.restore();
    subText(g, done ? '✓' : String(i), row.x + 12, y + row.h / 2, { size: Math.max(11, r * 1.25), family: t.font, weight: 700, color: t.bg });
    let title = STEP_TITLE[i - 1]![lang];
    if (i === 4 && (o.medium === 'none' || o.medium === 'oxide')) title = de ? 'Ladung prüfen' : 'Check the charge';
    if (i === 5 && o.medium === 'oxide') title = de ? 'Sauerstoff mit O²⁻ ausgleichen' : 'Balance oxygen with O²⁻';
    if (i === 5 && o.medium === 'none') title = de ? 'Atome prüfen' : 'Check the atoms';
    g.save();
    g.font = `${active ? 700 : 500} ${fs}px ${t.font}`;
    let txt = title;
    while (txt.length > 6 && g.measureText(txt).width > row.w - 32) txt = `${txt.slice(0, -2)}…`;
    g.restore();
    subText(g, txt, row.x + 28, y + row.h / 2 + fs * 0.35, { size: fs, family: t.font, weight: active ? 700 : 500, color: active ? t.text : done ? t.text : t.muted, align: 'left' });
    hits.steps.push({ step: i, box: row });
  }
}

/* ------------------------------------------------------------------ */
/* Arbeitsfläche                                                       */
/* ------------------------------------------------------------------ */

function drawWork(g: CanvasRenderingContext2D, o: EquationSceneOptions, b: Box): void {
  const { theme: t, lang, solved: s, step } = o;
  const de = lang === 'de';
  const rc = roleColors(t);
  card(g, t, b, rc.unknown);
  const x = b.x + 18;
  const w = b.w - 32;
  subText(g, `${step}. ${STEP_TITLE[step - 1]![lang]}`, x, b.y + 22, { size: 14.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  const size = o.narrow ? 16 : 21;
  let y = b.y + 72;
  const lines: CardLine[] = [];
  const hl = (keys: Set<string>) => (term: Term, side: 0 | 1) => (keys.has(`${side}:${termFormula(term)}`) ? rc.unknown : term.formula.electron ? rc.electron : null);
  const elOx = s.ox.element;
  const elRed = s.red.element;

  if (step === 1) {
    const sk = skeleton(o.reaction, o.medium);
    const r = drawEquationFit(g, t, sk, { x, w }, y, {
      size: size + 2,
      min: 11,
      family: t.font,
      color: t.text,
      align: 'center',
      annotate: (term, _side, el): Annotation | null => {
        const z = ozOf(term, el, o.style);
        if (!z) return null;
        const changes = el === elOx || el === elRed;
        if (o.hide && changes && _side === 1) return { text: '?', color: rc.unknown, boxed: true };
        const color = changes ? (el === elOx && inHalf(term, s.ox, _side) ? rc.ox : el === elRed && inHalf(term, s.red, _side) ? rc.red : t.muted) : t.muted;
        return { text: z, color };
      },
    });
    y = r.lastY + 22;
    lines.push({ text: de ? 'Wessen Oxidationszahl ändert sich?' : 'Whose oxidation number changes?', head: true });
    const ox = s.ox;
    const red = s.red;
    if (!o.hide) {
      lines.push({
        text: de
          ? `${ox.element}: ${oxidationText(ox.from, o.style)} → ${oxidationText(ox.to, o.style)}, steigt: Oxidation (Elektronenabgabe)`
          : `${ox.element}: ${oxidationText(ox.from, o.style)} → ${oxidationText(ox.to, o.style)}, rises: oxidation (electron release)`,
        color: rc.ox,
      });
      lines.push({
        text: de
          ? `${red.element}: ${oxidationText(red.from, o.style)} → ${oxidationText(red.to, o.style)}, sinkt: Reduktion (Elektronenaufnahme)`
          : `${red.element}: ${oxidationText(red.from, o.style)} → ${oxidationText(red.to, o.style)}, falls: reduction (electron uptake)`,
        color: rc.red,
      });
      const v = o.reaction.variants[o.medium]!;
      lines.push({ text: de ? 'Rollen' : 'Roles', head: true });
      lines.push({ text: de ? `Reduktionsmittel: ${fmtFormula(v.ox[0])} (wird oxidiert)` : `Reducing agent: ${fmtFormula(v.ox[0])} (is oxidised)` });
      lines.push({ text: de ? `Oxidationsmittel: ${fmtFormula(v.red[0])} (wird reduziert)` : `Oxidising agent: ${fmtFormula(v.red[0])} (is reduced)` });
      if (o.reaction.kind === 'disproportionation')
        lines.push({
          text: de ? 'Disproportionierung: Ein Teilchen ist zugleich Oxidations- und Reduktionsmittel.' : 'Disproportionation: one particle is both oxidising and reducing agent.',
          color: rc.warn,
        });
      if (o.reaction.kind === 'comproportionation')
        lines.push({
          text: de ? 'Komproportionierung: Zwei Stufen desselben Elements treffen sich in der Mitte.' : 'Comproportionation: two levels of the same element meet in the middle.',
          color: rc.warn,
        });
    } else lines.push({ text: de ? 'Bestimme die Oxidationszahlen rechts selbst.' : 'Work out the oxidation numbers on the right yourself.' });
  } else if (step <= 5) {
    for (const [h, label, color] of [
      [s.ox, de ? 'Oxidation' : 'Oxidation', rc.ox],
      [s.red, de ? 'Reduktion' : 'Reduction', rc.red],
    ] as const) {
      const cur = halfAt(h, step);
      const prev = step > 2 ? halfAt(h, step - 1) : null;
      const keys = changedKeys(prev, cur);
      subText(g, `${label}:`, x, y - 22, { size: 13, family: t.font, weight: 700, color, align: 'left' });
      const r = drawEquationFit(g, t, cur, { x: x + 8, w: w - 8 }, y + size * 0.85, {
        size,
        min: 10,
        family: t.font,
        color: t.text,
        termColor: hl(keys),
        annotate: (term, side, el) => (el === h.element && !term.formula.electron ? { text: ozOf(term, el, o.style) ?? '', color: side === 0 ? rc.unknown : color } : null),
      });
      const c = checkBalance(cur);
      const chL = chargeOf(cur.reactants);
      const chR = chargeOf(cur.products);
      const atomOk = Object.keys(c.atomDifference).length === 0;
      subText(g, `${de ? 'Atome' : 'Atoms'} ${atomOk ? '✓' : '✗'} · ${de ? 'Ladung' : 'Charge'}: ${signed(chL)} | ${signed(chR)} ${chL === chR ? '✓' : '✗'}`, x + 8, r.lastY + size * 1.1, {
        size: 12,
        family: t.font,
        weight: 600,
        color: atomOk && chL === chR ? rc.ok : t.muted,
        align: 'left',
      });
      y = r.lastY + size * 1.1 + 48;
    }
    lines.push(...stepExplain(o, step));
  } else if (step === 6) {
    for (const [h, f, color] of [
      [s.ox, s.factorOx, rc.ox],
      [s.red, s.factorRed, rc.red],
    ] as const) {
      const eq = scaleEq(h.eq, f);
      subText(g, `· ${f}`, x, y - 16, { size: 14, family: t.font, weight: 700, color, align: 'left' });
      const r = drawEquationFit(g, t, eq, { x: x + 8, w: w - 8 }, y + 8, {
        size,
        min: 10,
        family: t.font,
        color: t.text,
        termColor: (term) => (term.formula.electron ? rc.electron : null),
        coefColor: () => (f > 1 ? color : null),
      });
      y = r.lastY + 52;
    }
    lines.push({ text: de ? 'Gleich viele Elektronen' : 'Equal numbers of electrons', head: true });
    lines.push({
      text: o.hide
        ? de
          ? 'Abgegebene = aufgenommene Elektronen: kleinstes gemeinsames Vielfaches suchen.'
          : 'Released = taken-up electrons: find the lowest common multiple.'
        : de
          ? `kgV(${s.ox.electrons}, ${s.red.electrons}) = ${s.lcm}: Oxidation · ${s.factorOx}, Reduktion · ${s.factorRed}`
          : `LCM(${s.ox.electrons}, ${s.red.electrons}) = ${s.lcm}: oxidation · ${s.factorOx}, reduction · ${s.factorRed}`,
      color: rc.electron,
      bold: true,
    });
  } else {
    // Schritt 7: Summe mit Streichungen, dann Ergebnis
    const struck = cancelledKeys(s.summed);
    const r1 = drawEquationFit(g, t, s.summed, { x, w }, y - 6, {
      size: size - 2,
      min: 9,
      family: t.font,
      color: withAlpha(t.text, 0.8),
      termColor: (term) => (term.formula.electron ? rc.electron : null),
      struck: (term, side) => struck.has(`${side}:${termFormula(term)}`),
      // zweizeilig: Hoch- und Tiefstellungen brauchen Abstand
      lineGap: (size - 2) * 1.9,
    });
    y = r1.lastY + size * 2.4;
    if (o.hide) {
      subText(g, de ? 'Gesamtgleichung: selbst aufstellen, dann aufdecken.' : 'Overall equation: work it out, then reveal.', x, y, {
        size: 13,
        family: t.font,
        weight: 600,
        color: t.muted,
        align: 'left',
      });
      y += 20;
    } else {
      // Kasten nur so hoch wie die Gleichung (eine oder zwei Zeilen)
      const twoLines = equationWidth(g, s.eq, 10, t.font, 700) > w - 4;
      g.save();
      g.fillStyle = withAlpha(rc.ok, t.dark ? 0.16 : 0.08);
      roundRect(g, x - 6, y - size * 1.35, w + 4, size * 2.0 + (twoLines ? size * 1.6 : 0), 8);
      g.fill();
      g.restore();
      const r2 = drawEquationFit(g, t, s.eq, { x, w: w - 4 }, y, { size: size + 1, min: 10, family: t.font, color: t.text, weight: 700, align: 'center' });
      y = r2.lastY + 24;
    }
    // Probe
    const c = checkBalance(s.eq);
    const els = [...new Set([...s.eq.reactants, ...s.eq.products].flatMap((x2) => Object.keys(x2.formula.atoms)))];
    const count = (terms: Term[], el: string) => terms.reduce((a, x2) => a + (x2.formula.atoms[el] ?? 0) * x2.coefficient, 0);
    lines.push({ text: de ? 'Probe' : 'Check', head: true });
    if (!o.hide) {
      lines.push({ text: els.map((el) => `${el}: ${count(s.eq.reactants, el)} | ${count(s.eq.products, el)}`).join(' · '), color: c.balanced ? rc.ok : rc.warn });
      lines.push({ text: `${de ? 'Ladung' : 'Charge'}: ${signed(chargeOf(s.eq.reactants))} | ${signed(chargeOf(s.eq.products))}`, color: c.balanced ? rc.ok : rc.warn });
    } else lines.push({ text: de ? 'Atome und Ladung links und rechts vergleichen.' : 'Compare atoms and charge on the left and right.' });
    if (o.reaction.salt && !o.hide) lines.push({ text: `${o.reaction.salt.text[lang]} (${fmtFormula(o.reaction.salt.formula)})`, color: t.muted });
    if (o.adv && !o.hide)
      lines.push({
        text: de ? `Übertragen: ${s.lcm} Elektronen je Formelumsatz (vor dem Kürzen).` : `Transferred: ${s.lcm} electrons per formula turnover (before cancelling).`,
        color: rc.electron,
      });
  }
  const ly = Math.min(y, b.y + b.h - 40);
  drawLines(g, t, { x, y: ly, w, h: b.y + b.h - 10 - ly }, lines, o.narrow ? 13 : 15);
}

/** Steht das Teilchen in der Teilgleichung `h` (Ausgangs- bzw. Endteilchen)? */
function inHalf(term: Term, h: HalfEquation, side: 0 | 1): boolean {
  const f = termFormula(term);
  return side === 0 ? f === termFormula(h.steps[0]!.eq.reactants[0]!) : f === termFormula(h.steps[0]!.eq.products[0]!);
}

const chargeOf = (terms: Term[]) => terms.reduce((a, x) => a + x.formula.charge * x.coefficient, 0);

function scaleEq(eq: Equation, k: number): Equation {
  return { reactants: eq.reactants.map((x) => ({ ...x, coefficient: x.coefficient * k })), products: eq.products.map((x) => ({ ...x, coefficient: x.coefficient * k })), arrow: eq.arrow };
}

/** Teilchen der Summe, die beim Kürzen (teilweise) wegfallen. */
function cancelledKeys(summed: Equation): Set<string> {
  const out = new Set<string>();
  const left = new Map(summed.reactants.map((x) => [termFormula(x), x.coefficient]));
  const right = new Map(summed.products.map((x) => [termFormula(x), x.coefficient]));
  for (const [k] of left) if (right.has(k)) (out.add(`0:${k}`), out.add(`1:${k}`));
  return out;
}

/** Erklärung zu den Schritten 2 … 5. */
function stepExplain(o: EquationSceneOptions, step: number): CardLine[] {
  const de = o.lang === 'de';
  const rc = roleColors(o.theme);
  const s = o.solved;
  const out: CardLine[] = [];
  if (step === 2)
    out.push({
      text: de ? 'Erst nur die Atome ausgleichen, deren Oxidationszahl sich ändert.' : 'First balance only the atoms whose oxidation number changes.',
    });
  if (step === 3)
    out.push({
      text: o.hide
        ? de
          ? 'Elektronen = Änderung der Oxidationszahl · Zahl der Atome.'
          : 'Electrons = change in oxidation number · number of atoms.'
        : de
          ? `Oxidation: ${s.ox.electrons} e⁻ rechts (abgegeben). Reduktion: ${s.red.electrons} e⁻ links (aufgenommen).`
          : `Oxidation: ${s.ox.electrons} e⁻ on the right (released). Reduction: ${s.red.electrons} e⁻ on the left (taken up).`,
      color: rc.electron,
    });
  if (step === 4) {
    if (o.medium === 'acidic') out.push({ text: de ? 'Saure Lösung: fehlende positive Ladung mit H⁺ ergänzen.' : 'Acidic solution: add H⁺ where positive charge is missing.' });
    else if (o.medium === 'basic') out.push({ text: de ? 'Alkalische Lösung: fehlende negative Ladung mit OH⁻ ergänzen.' : 'Alkaline solution: add OH⁻ where negative charge is missing.' });
    else out.push({ text: de ? 'Ohne Lösung: Die Ladung stimmt schon, es kommt nichts hinzu.' : 'No solution: the charge already balances, nothing is added.' });
  }
  if (step === 5) {
    if (o.medium === 'oxide') out.push({ text: de ? 'Schmelze/Feststoff: Sauerstoff als Oxid-Ion O²⁻ ausgleichen.' : 'Melt/solid: balance oxygen as oxide ion O²⁻.' });
    else if (o.medium === 'none') out.push({ text: de ? 'Kein Sauerstoff zu ergänzen.' : 'No oxygen to add.' });
    else out.push({ text: de ? 'Fehlende O-Atome mit H₂O ergänzen; dann stimmt auch Wasserstoff.' : 'Add H₂O for missing O atoms; then hydrogen also balances.' });
  }
  return out;
}

/** Schritt unter dem Finger. */
export function stepAt(h: EquationHits, x: number, y: number): number | null {
  for (const s of h.steps) if (inBox(s.box, x, y)) return s.step;
  return null;
}
