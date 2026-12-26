/**
 * Ansicht „Zutropfen“: Essig in Natronlösung mit Rotkohlsaft. Es sprudelt,
 * die Farbe geht von blau über violett nach pink; ist das Natron
 * aufgebraucht, hört das Sprudeln auf. Vertieft: Farbverlauf über die Menge
 * Essig, Zahl und Gasmenge.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { bench, card, cardTitle, label, loc, plate, statusLine, T, type View } from './common';
import { bubbles, cabbageColor, drawBottle, drawDropper, drawGlass, hueColorText, waterColor } from './devices';
import { cabbageHue, fizzing, gasMl, HUE_NAME, mixPH, NATRON_G, NATRON_PER_ML, VINEGAR_MAX, vinegarToUseUp, type MixGuess } from './model';
import { drawSide, testLayout, type GuessOption } from './scene-side';

/** Menge, ab der das Ergebnis gezeigt wird (mL) */
export const MIX_DONE = 40;

export interface MixState {
  ml: number;
  running: boolean;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export const mixDone = (ml: number): boolean => ml >= MIX_DONE - 1e-9;

export function mixOptions(v: View): GuessOption[] {
  const o: [MixGuess, string, string][] = [
    ['blau', 'Sie bleibt blau.', 'It stays blue.'],
    ['pink', 'Erst violett, dann pink.', 'First violet, then pink.'],
    ['gruen', 'Sie wird grün.', 'It turns green.'],
  ];
  return o.map(([id, de, en]) => ({ id, text: T(v, de, en) }));
}

export function mixExplain(v: View, simple: boolean): string {
  const a = T(
    v,
    'Natronlösung ist alkalisch: Rotkohlsaft ist darin blau. Essig ist sauer. Beim Zutropfen reagieren beide miteinander, dabei sprudelt Kohlenstoffdioxid heraus. Die Lösung wird violett (neutral) und am Ende pink (sauer), sobald das Natron aufgebraucht ist – dann sprudelt es auch nicht mehr. Sauer und alkalisch heben sich gegenseitig auf.',
    'Baking soda solution is alkaline: red cabbage juice is blue in it. Vinegar is acidic. When you add it drop by drop, the two react and carbon dioxide fizzes out. The solution turns violet (neutral) and finally pink (acidic) once the baking soda is used up – then the fizzing stops too. Acidic and alkaline cancel each other out.',
  );
  if (simple) return a;
  const end = vinegarToUseUp();
  return (
    a +
    T(
      v,
      ` 1 mL Essig verbraucht etwa ${v.fmt.num(NATRON_PER_ML, 2)} g Natron. In der Lösung sind ${v.fmt.num(NATRON_G, 0)} g Natron, also hört das Sprudeln nach etwa ${v.fmt.num(end, 1)} mL Essig auf.`,
      ` 1 mL of vinegar uses up about ${v.fmt.num(NATRON_PER_ML, 2)} g of baking soda. The solution contains ${v.fmt.num(NATRON_G, 0)} g of baking soda, so the fizzing stops after about ${v.fmt.num(end, 1)} mL of vinegar.`,
    )
  );
}

export function drawMixView(v: View, r: Rect, s: MixState): void {
  const lay = testLayout(r, 1, false);
  drawMixCard(v, lay.exp, s);
  const done = mixDone(s.ml);
  drawSide(v, lay.side, {
    accent: v.th.series[3]!,
    question: T(v, 'Natronlösung mit Rotkohlsaft ist blau. Was passiert mit der Farbe, wenn du Essig zutropfst?', 'Baking soda solution with red cabbage juice is blue. What happens to the colour when you add vinegar drop by drop?'),
    options: mixOptions(v),
    guess: s.guess,
    ask: s.ask,
    done,
    started: s.running || s.ml > 0,
    hintIdle: T(v, 'Dann „Zutropfen“ oder „+ 2 mL Essig“.', 'Then “Add drop by drop” or “+ 2 mL vinegar”.'),
    hintRun: T(v, 'Beobachte die Farbe und die Bläschen.', 'Watch the colour and the bubbles.'),
    warn: s.warn,
    result: { swatch: cabbageColor(v, mixPH(s.ml)), head: T(v, 'Erst violett, dann pink', 'First violet, then pink'), right: 'pink', text: mixExplain(v, s.simple) },
  });
}

function drawMixCard(v: View, r: Rect, s: MixState): void {
  const accent = v.th.series[3]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Essig in Natronlösung', 'Vinegar into baking soda solution'), accent, T(v, 'Essig in Natron', 'Vinegar into soda'));
  const pH = mixPH(s.ml);
  const hue = cabbageHue(pH);
  const hueWord = loc(v, HUE_NAME[hue]);
  const fz = fizzing(s.ml);
  const mlText = `${v.fmt.num(s.ml, s.ml % 1 ? 1 : 0)} mL`;
  const st =
    s.ml <= 0
      ? T(v, 'Vorher: blau – Natronlösung ist alkalisch.', 'Before: blue – baking soda solution is alkaline.')
      : fz
        ? T(v, `${mlText} Essig: es sprudelt, Farbe ${hueWord}`, `${mlText} vinegar: fizzing, colour ${hueWord}`)
        : T(v, `${mlText} Essig: kein Sprudeln mehr, Farbe ${hueWord}`, `${mlText} vinegar: no more fizzing, colour ${hueWord}`);
  const stLines = statusLine(v, r, st, undefined, false);
  const graphH = !s.simple && r.h > 320 ? 74 : 0;
  const bottom = r.y + r.h - 22 - stLines * 17 - graphH;
  const sc: Rect = { x: r.x + 14, y: y0 + 4, w: r.w - 28, h: Math.max(60, bottom - y0 - 8) };
  const base = sc.y + sc.h - 22;
  // Pipette (etwa 0,45 · gh lang) soll unter der Überschrift bleiben
  const gh = Math.min(sc.h * 0.7, 160, (sc.h - 26) / 1.45);
  const gx = sc.x + sc.w * 0.55;
  const level = Math.min(0.95, 0.5 + s.ml / 200);
  bench(v, { x: r.x + 8, y: y0 + 2, w: r.w - 16, h: sc.y + sc.h + 2 - y0 - 2 }, base + 4);
  const col = cabbageColor(v, pH);
  const top = drawGlass(v, gx, base, gh, col, level);
  if (fz && !v.still) {
    const bw = gh * 0.62;
    bubbles(v, { x: gx - bw / 2, y: top + 4, w: bw, h: base - top - 10 }, 18, v.time);
    // Schaum oben
    const g = v.g;
    g.save();
    roundRect(g, gx - bw / 2, top - 5, bw, 8, 4);
    g.fillStyle = withAlpha(mixColor(col, '#ffffff', 0.6), 0.8);
    g.fill();
    g.restore();
  } else if (fz) plate(v, T(v, 'sprudelt', 'fizzing'), gx, top - 12, { size: 12, color: v.th.muted });
  // Essigflasche und Pipette
  const bw = Math.min(sc.w * 0.2, gh * 0.5);
  drawBottle(v, 'essig', { x: sc.x + sc.w * 0.16 - bw / 2, y: base - gh * 0.95, w: bw, h: gh * 0.95 });
  plate(v, T(v, 'Essig', 'Vinegar'), sc.x + sc.w * 0.16, base + 12, { size: 12 });
  const frac = s.running ? (v.time * 2.5) % 1 : null;
  drawDropper(v, gx, base - gh - 6, Math.min(60, gh * 0.4), waterColor(v), frac);
  // Anzeige Menge
  plate(v, `${T(v, 'Essig', 'Vinegar')}: ${mlText}`, sc.x + sc.w - 4, sc.y + 12, { size: 14, weight: 700, align: 'right' });
  if (!s.simple) {
    plate(v, T(v, `Gas: ${v.fmt.num(gasMl(s.ml), 0)} mL`, `Gas: ${v.fmt.num(gasMl(s.ml), 0)} mL`), sc.x + sc.w - 4, sc.y + 33, { size: 12.5, align: 'right', color: v.th.muted });
  }
  if (graphH) drawMixGraph(v, { x: r.x + 18, y: bottom + 4, w: r.w - 36, h: graphH - 8 }, s.ml);
  statusLine(v, r, st, s.ml > 0 ? hueColorText(v, hue) : v.th.muted);
}

/** Farbband über die Menge Essig 0 … VINEGAR_MAX mit Marke und Ende des Sprudelns */
function drawMixGraph(v: View, r: Rect, ml: number): void {
  const g = v.g;
  const bandY = r.y + 14;
  const bandH = Math.max(12, r.h - 36);
  const n = 60;
  label(v, T(v, 'Farbe beim Zutropfen', 'Colour while adding'), r.x, r.y + 4, { size: 11.5, color: v.th.muted });
  g.save();
  roundRect(g, r.x, bandY, r.w, bandH, 5);
  g.clip();
  for (let i = 0; i < n; i++) {
    const m = (VINEGAR_MAX * (i + 0.5)) / n;
    g.fillStyle = cabbageColor(v, mixPH(m));
    g.fillRect(r.x + (r.w * i) / n, bandY, r.w / n + 1, bandH);
  }
  g.restore();
  const xAt = (m: number) => r.x + (r.w * Math.min(VINEGAR_MAX, m)) / VINEGAR_MAX;
  const end = vinegarToUseUp();
  g.save();
  g.setLineDash([3, 3]);
  g.strokeStyle = v.th.text;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(xAt(end), bandY - 3);
  g.lineTo(xAt(end), bandY + bandH + 3);
  g.stroke();
  g.setLineDash([]);
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(xAt(ml), bandY - 4);
  g.lineTo(xAt(ml), bandY + bandH + 4);
  g.stroke();
  g.restore();
  for (let m = 0; m <= VINEGAR_MAX; m += r.w > 380 ? 10 : 20) label(v, String(m), xAt(m), bandY + bandH + 10, { size: 10.5, align: 'center', color: v.th.muted });
  label(v, 'mL', r.x + r.w, bandY + bandH + 22, { size: 10.5, align: 'right', color: v.th.muted });
  label(v, T(v, 'Sprudeln hört auf', 'fizzing stops'), xAt(end) + 4, r.y + 4, { size: 11, color: v.th.text });
}
