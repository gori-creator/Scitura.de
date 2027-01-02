/**
 * Ansicht „Leiter“: Oxidationsstufen eines Elements als senkrechter
 * Zahlenstrahl mit Beispielteilchen. Zwei Stufen sind gewählt; der Pfeil
 * dazwischen zeigt Oxidation (nach oben, Elektronen werden abgegeben) oder
 * Reduktion (nach unten). Rechts die Teilgleichung und die Farben der
 * Stufen (Mangan, Chrom, Eisen, Kupfer) als Foto oder gezeichnet.
 */
import { drawImageFit, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawTestTube, oxidationText, type HalfEquation } from '../../../sim-core/chem';
import { drawEquationFit, drawFormula, formulaWidth } from './formula-draw';
import { levelRole, nearestLevel, SUBSTANCE_COLORS, type Ladder } from './model';
import type { OxStyle } from './rules';
import { drawSubstance } from './rules';
import { arrow, card, drawLines, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

export interface LadderSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  ladder: Ladder;
  from: number;
  to: number;
  half: HalfEquation | null;
  style: OxStyle;
  hide: boolean;
  time: number;
  img: (CanvasImageSource & { width: number; height: number }) | null;
}

export interface LadderHits {
  levels: { value: number; box: Box }[];
}

export function drawLadderScene(g: CanvasRenderingContext2D, o: LadderSceneOptions): LadderHits {
  const { theme: t, lang, box, narrow, ladder: l } = o;
  const de = lang === 'de';
  const rc = roleColors(t);
  const hits: LadderHits = { levels: [] };
  const main: Box = narrow ? { x: box.x, y: box.y, w: box.w, h: box.h * 0.5 } : { x: box.x, y: box.y, w: box.w * 0.56 - 6, h: box.h };
  const side: Box = narrow ? { x: box.x, y: main.y + main.h + 8, w: box.w, h: box.h - main.h - 8 } : { x: box.x + box.w * 0.56 + 2, y: box.y, w: box.w * 0.44 - 2, h: box.h };

  card(g, t, main);
  subText(g, de ? `Oxidationsstufen: ${l.name.de} (${l.symbol})` : `Oxidation states: ${l.name.en} (${l.symbol})`, main.x + 16, main.y + 22, {
    size: 14,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
  });

  const values = l.levels.map((x) => x.value);
  const vMin = Math.min(...values) - 0.5;
  const vMax = Math.max(...values) + 0.5;
  const top = main.y + 46;
  const bottom = main.y + main.h - 22;
  const yOf = (v: number) => bottom - ((v - vMin) / (vMax - vMin)) * (bottom - top);
  const axisX = main.x + (narrow ? 64 : 84);
  const from = nearestLevel(l, o.from).value;
  const to = nearestLevel(l, o.to).value;

  // Achse mit allen ganzen Zahlen
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.5);
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(axisX, bottom + 6);
  g.lineTo(axisX, top - 8);
  g.stroke();
  g.restore();
  const rowH = (bottom - top) / (vMax - vMin);
  for (let v = Math.ceil(vMin); v <= Math.floor(vMax); v++) {
    const y = yOf(v);
    const has = values.includes(v);
    g.save();
    g.strokeStyle = withAlpha(t.text, has ? 0.7 : 0.3);
    g.lineWidth = has ? 2 : 1;
    g.beginPath();
    g.moveTo(axisX - (has ? 7 : 4), y);
    g.lineTo(axisX + (has ? 7 : 4), y);
    g.stroke();
    g.restore();
    const label = o.hide && has && v !== from ? '?' : oxidationText(v, o.style);
    subText(g, label, axisX - 14, y + 4.5, { size: has ? 13 : 11, family: t.font, weight: has ? 700 : 500, color: has ? t.text : withAlpha(t.muted, 0.8), align: 'right' });
  }

  // Stufen mit Teilchen
  const chipX = axisX + 22;
  const chipMaxW = main.x + main.w - 14 - chipX;
  for (const lv of l.levels) {
    const y = yOf(lv.value);
    const isFrom = lv.value === from;
    const isTo = lv.value === to;
    const accent = isFrom ? rc.unknown : isTo ? (to > from ? rc.ox : rc.red) : null;
    const ch = Math.min(34, rowH * 0.86);
    const rowBox: Box = { x: chipX - 6, y: y - ch / 2, w: chipMaxW + 6, h: ch };
    if (accent) {
      g.save();
      g.fillStyle = withAlpha(accent, t.dark ? 0.22 : 0.1);
      g.strokeStyle = accent;
      g.lineWidth = 1.6;
      roundRect(g, rowBox.x, rowBox.y, rowBox.w, rowBox.h, 7);
      g.fill();
      g.stroke();
      g.restore();
    }
    let cx = chipX;
    let fs = Math.max(10, Math.min(17, ch * 0.5));
    // Formeln nebeneinander, Namen nur wenn Platz
    const parts = lv.species.map((s) => s.formula);
    const totalW = (s: number) => parts.reduce((a, f) => a + formulaWidth(g, f, s, t.font) + 18, 0) + (lv.species.some((s) => s.color) ? 22 : 0);
    while (totalW(fs) > chipMaxW && fs > 9) fs -= 0.5;
    lv.species.forEach((s, i) => {
      if (s.color) {
        drawSwatch(g, t, cx + 7, y, Math.min(ch * 0.42, 9), s.color, s.phase === 's');
        cx += 20;
      }
      const w = drawFormula(g, t, s.formula, cx, y + fs * 0.36, { size: fs, family: t.font, color: t.text, weight: 600 }).width;
      cx += w + 6;
      if (i < lv.species.length - 1) {
        subText(g, ',', cx - 4, y + fs * 0.36, { size: fs, family: t.font, color: t.muted, align: 'left', baseline: 'alphabetic' });
        cx += 8;
      }
    });
    // Name der ersten Spezies, falls Platz
    const name = lv.species[0]!.name[lang];
    const room = chipX + chipMaxW - cx - 6;
    if (room > 60 && !narrow) {
      g.save();
      g.font = `500 11px ${t.font}`;
      let text = name;
      while (text.length > 4 && g.measureText(text).width > room) text = `${text.slice(0, -2)}…`;
      g.restore();
      subText(g, text, cx + 4, y + 4, { size: 11, family: t.font, weight: 500, color: t.muted, align: 'left' });
    }
    hits.levels.push({ value: lv.value, box: { x: main.x + 4, y: y - Math.max(ch, 26) / 2, w: main.w - 8, h: Math.max(ch, 26) } });
  }

  // Pfeil zwischen den Stufen
  if (from !== to) {
    const up = to > from;
    const color = up ? rc.ox : rc.red;
    const x = axisX - (narrow ? 44 : 58);
    const y1 = yOf(from);
    const y2 = yOf(to);
    arrow(g, x, y1, x, y2 + (up ? 6 : -6), color, 3, 11);
    // Elektronen wandern: bei Oxidation weg vom Teilchen (nach links), bei Reduktion hinzu
    const n = Math.min(6, o.half?.electrons ?? 1);
    for (let k = 0; k < n; k++) {
      const f = (o.time * 0.45 + k / n) % 1;
      const yy = y1 + (y2 - y1) * f;
      const xx = x;
      g.save();
      g.globalAlpha = 0.35 + 0.65 * Math.sin(f * Math.PI);
      g.fillStyle = rc.electron;
      g.beginPath();
      g.arc(xx, yy, 3.4, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    const label = up ? (de ? 'Oxidation' : 'oxidation') : de ? 'Reduktion' : 'reduction';
    g.save();
    g.translate(x - 16, (y1 + y2) / 2);
    g.rotate(-Math.PI / 2);
    subText(g, label, 0, 4, { size: 12.5, family: t.font, weight: 700, color, align: 'center' });
    g.restore();
  }
  // Rollen oben und unten
  const roleTop = de ? 'nur Oxidationsmittel' : 'oxidising agent only';
  const roleBottom = de ? 'nur Reduktionsmittel' : 'reducing agent only';
  if (!o.hide) subText(g, roleTop, main.x + main.w - 14, main.y + 40, { size: 11, family: t.font, weight: 600, color: rc.ox, align: 'right' });
  if (!o.hide) subText(g, roleBottom, main.x + main.w - 14, main.y + main.h - 8, { size: 11, family: t.font, weight: 600, color: rc.red, align: 'right' });

  drawLadderSide(g, o, side, from, to);
  return hits;
}

/** Kleine Farbprobe: Tropfen (Lösung) oder Klümpchen (Feststoff). */
function drawSwatch(g: CanvasRenderingContext2D, t: Theme, x: number, y: number, r: number, color: keyof typeof SUBSTANCE_COLORS, solid: boolean): void {
  g.save();
  g.fillStyle = SUBSTANCE_COLORS[color];
  g.strokeStyle = withAlpha(t.text, 0.35);
  g.lineWidth = 1;
  g.beginPath();
  if (solid) {
    roundRect(g, x - r, y - r * 0.8, r * 2, r * 1.6, r * 0.35);
  } else {
    g.moveTo(x, y - r * 1.2);
    g.bezierCurveTo(x + r * 1.1, y - r * 0.1, x + r, y + r, x, y + r);
    g.bezierCurveTo(x - r, y + r, x - r * 1.1, y - r * 0.1, x, y - r * 1.2);
  }
  g.fill();
  g.stroke();
  g.restore();
}

function drawLadderSide(g: CanvasRenderingContext2D, o: LadderSceneOptions, side: Box, from: number, to: number): void {
  const { theme: t, lang, ladder: l } = o;
  const de = lang === 'de';
  const rc = roleColors(t);
  const colored = l.levels.filter((lv) => lv.species.some((s) => s.color));
  const single = colored.length === 1 && !!o.img;
  const picH = colored.length >= 2 || single ? (o.narrow ? side.h * 0.29 : side.h * 0.36) : 0;
  const eqBox: Box = { x: side.x, y: side.y, w: side.w, h: side.h - (picH ? picH + 8 : 0) };

  // Teilgleichung
  card(g, t, eqBox, from === to ? undefined : to > from ? rc.ox : rc.red);
  const title = from === to ? (de ? 'Gleiche Stufe' : 'Same level') : to > from ? (de ? 'Oxidation' : 'Oxidation') : de ? 'Reduktion' : 'Reduction';
  subText(g, title, eqBox.x + 16, eqBox.y + 22, { size: 14, family: t.font, weight: 700, color: t.text, align: 'left' });
  let y = eqBox.y + 34;
  const lines: CardLine[] = [];
  const x0 = eqBox.x + (from === to ? 14 : 18);
  const w0 = eqBox.w - (from === to ? 26 : 30);
  if (o.half && from !== to) {
    const h = o.half;
    const r = drawEquationFit(g, t, h.eq, { x: x0, w: w0 }, y + 30, {
      size: o.narrow ? 15 : 17,
      min: 10,
      family: t.font,
      color: t.text,
      termColor: (term) => (term.formula.electron ? rc.electron : null),
      annotate: (term, s, el) => {
        if (el !== l.symbol || term.formula.electron) return null;
        const isFrom = s === 0;
        if (o.hide && !isFrom) return { text: '?', color: rc.unknown, boxed: true };
        return { text: oxidationText(isFrom ? h.from : h.to, o.style), color: isFrom ? rc.unknown : to > from ? rc.ox : rc.red };
      },
    });
    y = r.lastY + 14;
    const e = h.electrons;
    const per = Math.abs(to - from);
    const atoms = Math.round(e / per);
    lines.push({ text: de ? 'Elektronen' : 'Electrons', head: true });
    lines.push({
      text: o.hide
        ? de
          ? `Zahl der Elektronen = Änderung der Oxidationszahl · Zahl der ${l.symbol}-Atome`
          : `Number of electrons = change in oxidation number · number of ${l.symbol} atoms`
        : de
          ? `${per} je ${l.symbol}-Atom · ${atoms} ${atoms === 1 ? 'Atom' : 'Atome'} = ${e} e⁻ ${to > from ? 'abgegeben' : 'aufgenommen'}`
          : `${per} per ${l.symbol} atom · ${atoms} ${atoms === 1 ? 'atom' : 'atoms'} = ${e} e⁻ ${to > from ? 'released' : 'taken up'}`,
      color: rc.electron,
      bold: true,
    });
    if (h.steps.some((s) => s.kind === 'charge'))
      lines.push({
        text: de ? 'Ladung mit H⁺ ausgeglichen, Sauerstoff mit H₂O (saure Lösung).' : 'Charge balanced with H⁺, oxygen with H₂O (acidic solution).',
        color: t.muted,
      });
  } else {
    lines.push({ text: de ? 'Wähle zwei verschiedene Stufen (antippen oder Menü).' : 'Choose two different levels (tap or menu).' });
  }
  const role = levelRole(l, from);
  lines.push({ text: de ? 'Rolle der Ausgangsstufe' : 'Role of the starting level', head: true });
  lines.push({
    text: o.hide
      ? '?'
      : role === 'oxidant'
        ? de
          ? 'Höchste Stufe: Das Teilchen kann nur noch Elektronen aufnehmen – nur Oxidationsmittel.'
          : 'Highest level: the particle can only take up electrons – oxidising agent only.'
        : role === 'reductant'
          ? de
            ? 'Tiefste Stufe: Das Teilchen kann nur noch Elektronen abgeben – nur Reduktionsmittel.'
            : 'Lowest level: the particle can only release electrons – reducing agent only.'
          : de
            ? 'Mittlere Stufe: Oxidationsmittel und Reduktionsmittel; es kann auch disproportionieren.'
            : 'Middle level: oxidising and reducing agent; it can also disproportionate.',
  });
  lines.push({ text: l.note[lang], color: t.muted });
  drawLines(g, t, { x: x0, y, w: w0, h: eqBox.y + eqBox.h - 8 - y }, lines);

  if (!picH) return;
  const pic: Box = { x: side.x, y: side.y + side.h - picH, w: side.w, h: picH };
  card(g, t, pic);
  const oneName = colored[0]?.species.find((q) => q.color)?.name;
  subText(g, single && oneName ? oneName[lang] : de ? 'Farben der Stufen' : 'Colours of the levels', pic.x + 16, pic.y + 20, { size: 12.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  const inner: Box = { x: pic.x + 12, y: pic.y + 28, w: pic.w - 24, h: pic.h - 36 };
  if (o.img) {
    g.save();
    g.beginPath();
    g.rect(inner.x, inner.y, inner.w, inner.h);
    g.clip();
    drawImageFit(g, o.img, inner, 'contain');
    g.restore();
    return;
  }
  // Gezeichnet: ein Glas je farbiger Stufe
  const items = colored.flatMap((lv) => lv.species.filter((s) => s.color).map((s) => ({ s, v: lv.value })));
  const n = items.length;
  const cw = inner.w / n;
  items.forEach(({ s, v }, i) => {
    const cx = inner.x + cw * (i + 0.5);
    const tubeH = inner.h - 30;
    const active = v === from || v === to;
    if (s.phase === 's') drawSubstance(g, t, { x: cx - cw * 0.45, y: inner.y, w: cw * 0.9, h: tubeH }, s.color!, true);
    else drawTestTube(g, { x: cx, y: inner.y + tubeH, h: tubeH, w: Math.min(cw * 0.5, tubeH * 0.22), theme: t, level: 0.62, liquid: SUBSTANCE_COLORS[s.color!] });
    const fs = Math.max(8.5, Math.min(12, cw / 5.2));
    const fw = formulaWidth(g, s.formula, fs, t.font);
    drawFormula(g, t, s.formula, cx - fw / 2, inner.y + inner.h - 10, { size: fs, family: t.font, color: active ? t.text : t.muted, weight: active ? 700 : 500 });
    subText(g, o.hide ? '' : oxidationText(v, o.style), cx, inner.y + inner.h + 2, { size: fs - 1, family: t.font, weight: 600, color: rc.unknown });
  });
}
