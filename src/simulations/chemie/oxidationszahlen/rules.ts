/**
 * Ansicht „Regeln“: Formel mit Oxidationszahlen über den Symbolen,
 * Schrittliste (Regel für Regel, zuletzt die Summe), Rechnung der Summe,
 * Regeltafel und Hinweiskarte mit Bild oder gezeichnetem Ersatz.
 */
import { drawImageFit, subText, withAlpha } from '../../../sim-core';
import { drawTestTube, mixColor, oxidationText, oxValue, type OxResult } from '../../../sim-core/chem';
import { drawAnnotation, drawFormula, formulaWidth } from './formula-draw';
import { RULE_ORDER, RULE_TEXT, SUBSTANCE_COLORS, sumTerms, type Localized, type RuleSpecies, type SubstanceColor } from './model';
import { card, linesCard, roleColors, wrapLines, type Box, type CardLine, type Lang, type Theme } from './util';

export type OxStyle = 'roman' | 'arabic';

export interface RulesSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  /** Formel in Kern-Schreibweise */
  formula: string;
  /** Name des Teilchens (eigene Formel: leer) */
  name: string;
  result: OxResult | null;
  error: Localized | null;
  species: RuleSpecies | null;
  style: OxStyle;
  /** Zahl der sichtbaren Schritte (Infinity: alle) */
  shown: number;
  /** Lösung verdecken (Aufgabenmodus) */
  hide: boolean;
  img: (CanvasImageSource & { width: number; height: number }) | null;
  /** Zeit für kleine Bewegungen */
  time: number;
}

/** Farbe einer Oxidationszahl je nach Herkunft: Regel, Summe oder Widerspruch. */
function stepColor(t: Theme, rule: string, conflict: boolean): string {
  const rc = roleColors(t);
  if (conflict) return rc.warn;
  return rule === 'sum' ? rc.unknown : rc.rule;
}

/** Arabische Zahl mit Vorzeichen in Klammern für Rechenzeilen: „(+1)“, „(−2)“. */
const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0');

/** Rechenzeile der Summe, z. B. „(+1) + x + 4 · (−2) = 0“. */
export function sumLine(r: OxResult, lang: Lang): { line: string; result: string | null } {
  const parts = sumTerms(r).map((p) => {
    const v = p.value === null ? 'x' : `(${signed(p.value)})`;
    return p.count === 1 ? v : `${p.count} · ${v}`;
  });
  const charge = r.formula.charge;
  const line = `${parts.join(' + ')} = ${signed(charge)}`;
  const last = r.steps.at(-1);
  if (!r.ok || last?.rule !== 'sum') return { line, result: null };
  const value = last.value;
  const res = value.den === 1 ? `x = ${signed(value.num)}` : `x = ${value.num < 0 ? '−' : '+'}${Math.abs(value.num)}/${value.den}`;
  return { line, result: lang === 'de' ? res.replace('.', ',') : res };
}

/** Kurztext eines Schritts: „K: Alkalimetall: +I“. */
function stepText(r: OxResult, i: number, lang: Lang, style: OxStyle, hide: boolean): string {
  const s = r.steps[i]!;
  const val = hide && s.rule === 'sum' ? '?' : oxidationText(s.value, style);
  if (s.rule === 'sum') return lang === 'de' ? `${s.element}: aus der Summe → ${val}` : `${s.element}: from the sum → ${val}`;
  const txt = RULE_TEXT[s.rule]![lang];
  return `${s.element}: ${txt.replace(/:\s*[−+]?[IVX0]+$/, '')} → ${val}`;
}

export function drawRulesScene(g: CanvasRenderingContext2D, o: RulesSceneOptions): void {
  const { theme: t, lang, box, narrow } = o;
  const de = lang === 'de';
  const rc = roleColors(t);
  const r = o.result;

  // Bereiche
  const top: Box = narrow ? { x: box.x, y: box.y, w: box.w, h: box.h * 0.22 } : { x: box.x, y: box.y, w: box.w * 0.6 - 6, h: box.h * 0.38 };
  const steps: Box = narrow ? { x: box.x, y: top.y + top.h + 8, w: box.w, h: box.h * 0.3 - 8 } : { x: box.x, y: top.y + top.h + 8, w: top.w, h: box.h - top.h - 8 };
  const side: Box = narrow ? { x: box.x, y: steps.y + steps.h + 8, w: box.w, h: box.y + box.h - (steps.y + steps.h + 8) } : { x: box.x + box.w * 0.6 + 2, y: box.y, w: box.w * 0.4 - 2, h: box.h };

  /* --- Formel ------------------------------------------------------ */
  card(g, t, top, r && !r.ok ? rc.warn : rc.rule);
  if (o.error || !r) {
    subText(g, o.formula || '—', top.x + top.w / 2, top.y + top.h * 0.42, { size: 26, family: t.font, weight: 700, color: t.muted });
    subText(g, o.error ? o.error[lang] : '', top.x + top.w / 2, top.y + top.h * 0.72, { size: 13, family: t.font, weight: 600, color: rc.warn });
  } else {
    const visible = new Set(r.steps.slice(0, Number.isFinite(o.shown) ? o.shown : r.steps.length).map((s) => s.element));
    const stepOf = (el: string) => r.steps.find((s) => s.element === el);
    // Größe so wählen, dass Formel mit Beschriftung passt
    let size = Math.min(72, top.h * (narrow ? 0.3 : 0.36));
    while (size > 18 && formulaWidth(g, o.formula, size, t.font) > top.w - 40) size -= 1;
    const w = formulaWidth(g, o.formula, size, t.font);
    const baseY = top.y + Math.max(top.h * 0.6, 30 + size * 1.5);
    drawFormula(g, t, o.formula, top.x + (top.w - w) / 2, baseY, {
      size,
      family: t.font,
      color: t.text,
      weight: 600,
      annotate: (el) => {
        const s = stepOf(el);
        if (!s) return r.unknown.includes(el) ? { text: '?', color: rc.warn, boxed: true } : null;
        if (!visible.has(el)) return { text: ' ', color: t.muted, boxed: true };
        const conflict = !!r.conflict && r.conflict.element === el;
        if (o.hide && s.rule === 'sum') return { text: '?', color: rc.unknown, boxed: true };
        return { text: oxidationText(s.value, o.style), color: stepColor(t, s.rule, conflict) };
      },
      elementColor: (el) => (stepOf(el)?.rule === 'sum' && visible.has(el) ? rc.unknown : null),
    });
    if (o.name) subText(g, o.name, top.x + top.w / 2, top.y + top.h - 12, { size: 12.5, family: t.font, weight: 600, color: t.muted });
    // kleine Legende
    const lx = top.x + 14;
    const ly = top.y + 18;
    const leg: [string, string][] = [
      [de ? 'Regel' : 'rule', rc.rule],
      [de ? 'Summe' : 'sum', rc.unknown],
    ];
    if (r.conflict) leg.push([de ? 'Ausnahme' : 'exception', rc.warn]);
    let cx = lx;
    for (const [label, color] of leg) {
      g.save();
      g.fillStyle = color;
      g.beginPath();
      g.arc(cx + 5, ly - 4, 4.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
      cx += 12 + subText(g, label, cx + 13, ly, { size: 11.5, family: t.font, weight: 600, color: t.muted, align: 'left', baseline: 'alphabetic' }) + 12;
    }
  }

  /* --- Schritte und Summe ------------------------------------------ */
  const lines: CardLine[] = [];
  if (r && !o.error) {
    const n = Number.isFinite(o.shown) ? Math.min(o.shown, r.steps.length) : r.steps.length;
    r.steps.forEach((s, i) => {
      if (i >= n) return;
      const conflict = !!r.conflict && r.conflict.element === s.element;
      lines.push({ text: `${i + 1}. ${stepText(r, i, lang, o.style, o.hide)}`, color: stepColor(t, s.rule, conflict), bold: s.rule === 'sum' });
    });
    if (n < r.steps.length) lines.push({ text: '…', color: t.muted });
    if (n >= r.steps.length && r.steps.length > 1) {
      const sl = sumLine(r, lang);
      lines.push({ text: de ? 'Summe = Ladung des Teilchens' : 'Sum = charge of the particle', head: true });
      lines.push({ text: sl.line });
      if (sl.result) lines.push({ text: o.hide ? 'x = ?' : sl.result, bold: true, color: rc.unknown });
    }
    if (r.conflict && n >= r.steps.length) {
      const c = r.conflict;
      const sumNow = oxValue(c.sumWithRule);
      const ruleName = RULE_TEXT[c.rule]![lang];
      lines.push({ text: de ? 'Widerspruch' : 'Contradiction', head: true });
      lines.push({
        text: de
          ? `Mit „${ruleName}“ wäre die Summe ${signed(sumNow)}, nicht ${signed(r.formula.charge)}. Diese Regel gilt hier nicht: ${c.element} folgt aus der Summe.`
          : `With “${ruleName}” the sum would be ${signed(sumNow)}, not ${signed(r.formula.charge)}. This rule does not apply here: ${c.element} follows from the sum.`,
        color: rc.warn,
      });
    }
    if (!r.ok) {
      lines.push({ text: de ? 'Nicht eindeutig' : 'Not unique', head: true });
      lines.push({
        text: de ? `Unbekannt: ${r.unknown.join(', ')}. Mit einer Summe lassen sich nicht zwei Unbekannte bestimmen.` : `Unknown: ${r.unknown.join(', ')}. One sum cannot determine two unknowns.`,
        color: rc.warn,
      });
    }
    if (r.average && r.ok && !o.hide) lines.push({ text: de ? 'Bruch: nur ein Mittelwert über alle Atome dieses Elements.' : 'Fraction: only a mean over all atoms of this element.', color: rc.warn });
  } else if (o.error) {
    lines.push({ text: de ? 'Beispiele: H2O, KMnO4, SO4^2-, Fe^3+, C2H5OH' : 'Examples: H2O, KMnO4, SO4^2-, Fe^3+, C2H5OH' });
    lines.push({ text: de ? 'Ladung mit ^ am Ende, z. B. NH4+ oder Cr2O7^2-.' : 'Charge with ^ at the end, e.g. NH4+ or Cr2O7^2-.', color: t.muted });
  }
  linesCard(g, t, steps, de ? 'Schritt für Schritt' : 'Step by step', lines, rc.unknown, narrow ? 13 : 15);

  /* --- Regeltafel und Hinweis -------------------------------------- */
  const used = new Set(r?.steps.map((s) => s.rule) ?? []);
  if (used.has('hydride')) used.add('hydrogen');
  const boardH = narrow ? side.h * 0.64 : side.h * 0.52;
  const board: Box = { x: side.x, y: side.y, w: side.w, h: boardH };
  card(g, t, board, rc.rule);
  subText(g, de ? 'Regeln (in dieser Reihenfolge)' : 'Rules (in this order)', board.x + 16, board.y + 20, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left' });
  const rows = RULE_ORDER.map((id) => {
    const txt = id === 'hydrogen' && r?.steps.some((s) => s.rule === 'hydride') ? RULE_TEXT.hydride! : RULE_TEXT[id]!;
    return { id, text: id === 'sum' ? (de ? 'Summe aller Oxidationszahlen = Ladung' : 'Sum of all oxidation numbers = charge') : txt[lang] };
  });
  const rowH = Math.min(22, (board.h - 34) / rows.length);
  const fs = Math.max(9.5, Math.min(12.5, rowH * 0.62));
  rows.forEach((row, i) => {
    const y = board.y + 32 + i * rowH + rowH * 0.66;
    const on = used.has(row.id as never) || (row.id === 'oxygen' && !!r?.conflict && r.conflict.rule === 'oxygen');
    const crossed = !!r?.conflict && r.conflict.rule === row.id;
    const color = crossed ? rc.warn : on ? (row.id === 'sum' ? rc.unknown : rc.rule) : withAlpha(t.muted, 0.9);
    g.save();
    g.fillStyle = on ? color : withAlpha(t.muted, 0.35);
    g.beginPath();
    g.arc(board.x + 20, y - fs * 0.32, 3.6, 0, Math.PI * 2);
    g.fill();
    g.restore();
    const tw = subText(g, row.text, board.x + 30, y, { size: fs, family: t.font, weight: on ? 700 : 500, color, align: 'left', baseline: 'alphabetic' });
    if (crossed) {
      g.save();
      g.strokeStyle = rc.warn;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(board.x + 28, y - fs * 0.3);
      g.lineTo(board.x + 32 + tw, y - fs * 0.3);
      g.stroke();
      g.restore();
    }
  });

  const noteBox: Box = { x: side.x, y: board.y + board.h + 8, w: side.w, h: side.h - board.h - 8 };
  drawNoteCard(g, o, noteBox);
}

/** Stoff, den der gezeichnete Ersatz zeigt: Lösung im Reagenzglas oder Feststoff. */
const FALLBACK: Record<string, { color: SubstanceColor; solid?: boolean }> = {
  kmno4: { color: 'permanganate' },
  k2cr2o7: { color: 'dichromate' },
  h2o2: { color: 'none' },
  naclo: { color: 'none' },
  fe3o4: { color: 'magnetite', solid: true },
  fe3: { color: 'fe3' },
  fe2o3: { color: 'fe3', solid: true },
  cuo: { color: 'magnetite', solid: true },
  pyrite: { color: 'sulfur', solid: true },
};

function drawNoteCard(g: CanvasRenderingContext2D, o: RulesSceneOptions, b: Box): void {
  const { theme: t, lang } = o;
  const de = lang === 'de';
  const rc = roleColors(t);
  const note = o.species?.note?.[lang] ?? null;
  card(g, t, b, note ? rc.warn : undefined);
  const title = o.species ? o.species.name[lang] : de ? 'Eigene Formel' : 'Your own formula';
  subText(g, title.charAt(0).toUpperCase() + title.slice(1), b.x + 16, b.y + 20, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left' });
  const fb = o.species ? FALLBACK[o.species.id] : undefined;
  const hasPic = !!o.img || !!fb;
  let picW = hasPic ? Math.min(b.w * 0.36, b.h - 40, 140) : 0;
  let textW = b.w - 32 - (hasPic ? picW + 10 : 0);
  const body =
    note ??
    (o.result && o.result.ok
      ? de
        ? 'Die Summe aller Oxidationszahlen (Anzahl · Zahl) ergibt die Ladung des Teilchens.'
        : 'The sum of all oxidation numbers (count · number) gives the charge of the particle.'
      : de
        ? 'Tippe eine Formel ein, z. B. H2SO4 oder NH4+.'
        : 'Type a formula, e.g. H2SO4 or NH4+.');
  let size = 12.5;
  // hohe Karte: Bild groß unter den Text statt klein daneben
  const full = wrapLines(g, body, b.w - 32, `500 ${size}px ${t.font}`);
  const textEnd = 42 + full.length * size * 1.35;
  const stacked = hasPic && b.h - textEnd >= 100;
  if (stacked) {
    textW = b.w - 32;
    picW = b.w - 24;
  }
  let rows = wrapLines(g, body, textW, `500 ${size}px ${t.font}`);
  while (rows.length * size * 1.35 > b.h - 40 && size > 9.5) {
    size -= 0.5;
    rows = wrapLines(g, body, textW, `500 ${size}px ${t.font}`);
  }
  rows.forEach((line, i) => subText(g, line, b.x + 16, b.y + 42 + i * size * 1.35, { size, family: t.font, weight: 500, color: note ? t.text : t.muted, align: 'left' }));
  if (!hasPic || picW < 40) return;
  const pic: Box = stacked ? { x: b.x + 12, y: b.y + textEnd, w: picW, h: b.h - textEnd - 10 } : { x: b.x + b.w - picW - 12, y: b.y + 30, w: picW, h: b.h - 40 };
  if (o.img) {
    g.save();
    g.beginPath();
    g.rect(pic.x, pic.y, pic.w, pic.h);
    g.clip();
    drawImageFit(g, o.img, pic, 'contain');
    g.restore();
    return;
  }
  drawSubstance(g, t, pic, fb!.color, !!fb!.solid, o.time);
}

/** Gezeichneter Ersatz: Lösung im Reagenzglas oder Feststoff auf einem Uhrglas. */
export function drawSubstance(g: CanvasRenderingContext2D, t: Theme, b: Box, color: SubstanceColor, solid: boolean, time = 0): void {
  const c = SUBSTANCE_COLORS[color];
  if (!solid) {
    const h = Math.min(b.h * 0.95, b.w * 2.6);
    drawTestTube(g, { x: b.x + b.w / 2, y: b.y + b.h - 2, h, theme: t, level: 0.55, liquid: color === 'none' ? withAlpha(t.muted, 0.18) : c });
    return;
  }
  // Uhrglas mit Häufchen
  const cx = b.x + b.w / 2;
  const by = b.y + b.h * 0.78;
  const rw = Math.min(b.w * 0.46, b.h * 0.7);
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.4);
  g.lineWidth = 1.4;
  g.beginPath();
  g.ellipse(cx, by, rw, rw * 0.22, 0, 0, Math.PI);
  g.stroke();
  const grains = 34;
  for (let i = 0; i < grains; i++) {
    const a = (i * 2.399) % (Math.PI * 2);
    const rr = rw * 0.62 * Math.sqrt(((i * 37) % grains) / grains);
    const x = cx + Math.cos(a) * rr;
    const y = by - rw * 0.32 * (1 - rr / (rw * 0.7)) + Math.sin(a) * rr * 0.12;
    const s = rw * (0.08 + 0.03 * Math.sin(i * 1.7 + time * 0.0));
    g.fillStyle = mixColor(c, i % 3 === 0 ? SUBSTANCE_COLORS.shine : SUBSTANCE_COLORS.shade, i % 3 === 0 ? 0.18 : 0.12);
    g.beginPath();
    g.ellipse(x, y, s, s * 0.8, a, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Oxidationszahl-Schild (z. B. für die Legende). */
export function drawOxBadge(g: CanvasRenderingContext2D, t: Theme, text: string, x: number, y: number, color: string, size = 12): void {
  drawAnnotation(g, t, { text, color, boxed: true }, x, y, size, t.font);
}
