/**
 * Ansicht „Kalkkreislauf“: Kalkstein brennen, Branntkalk löschen, Mörtel
 * abbinden lassen. Oben die vier Stoffe als Kette, darunter der gerade
 * laufende Schritt (Ofen, Schale, Mauer) und eine Waage für die Masse des
 * Feststoffs. Rechts Vermutung und Ergebnis.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawDigitalBalance, drawThermometer } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, measure, paragraph, T, wrap, type View } from './common';
import { drawDish, drawKiln, drawPowder, drawSteam, drawStone, drawWall, gasArrow, safetyNote, safetyNoteH, stoneColor, waterColor, whiteColor } from './devices';
import {
  cycleState,
  ease,
  H_BURN,
  H_SLAKE,
  hash,
  KILN_T,
  massChange,
  SLAKE_HEAT,
  slakeTemp,
  STEP_ACTION,
  STEP_EQ,
  STEP_FORMULA,
  STEP_SOLID,
  STEP_WORD_EQ,
  type CycleStep,
  type HeatChange,
  type MassChange,
} from './model';
import { drawSide, testLayout, type GuessOption, type SideSpec } from './scene-side';

export interface KreisState {
  step: CycleStep;
  /** läuft gerade der Schritt zu step + 1? Fortschritt 0…1 */
  anim: number | null;
  ask: boolean;
  /** Vermutungen: Brennen, Löschen, Abbinden */
  guesses: [string, string, string];
  simple: boolean;
  warn: boolean;
}

export const MASS_NAME: Record<MassChange, { de: string; en: string }> = {
  leichter: { de: 'wird leichter', en: 'gets lighter' },
  gleich: { de: 'bleibt gleich schwer', en: 'stays the same' },
  schwerer: { de: 'wird schwerer', en: 'gets heavier' },
};

export const HEAT_NAME: Record<HeatChange, { de: string; en: string }> = {
  heiss: { de: 'wird heiß', en: 'gets hot' },
  gleich: { de: 'bleibt gleich warm', en: 'stays the same' },
  kalt: { de: 'wird kalt', en: 'gets cold' },
};

/** richtige Vermutung für den Schritt 1, 2 oder 3 */
export function stepRight(s: 1 | 2 | 3): string {
  return s === 2 ? SLAKE_HEAT : massChange(s);
}

export function stepQuestion(v: View, s: 1 | 2 | 3): string {
  if (s === 1) return T(v, 'Kalkstein wird im Ofen stark erhitzt. Was zeigt die Waage danach?', 'Limestone is heated strongly in the kiln. What does the balance show afterwards?');
  if (s === 2) return T(v, 'Auf den Branntkalk kommt Wasser. Was passiert mit der Temperatur?', 'Water is poured onto the quicklime. What happens to the temperature?');
  return T(v, 'Mörtel aus Löschkalk härtet an der Luft. Was zeigt die Waage für den Kalk darin?', 'Mortar made from slaked lime hardens in the air. What does the balance show for the lime in it?');
}

export function stepOptions(v: View, s: 1 | 2 | 3): GuessOption[] {
  if (s === 2) return (['heiss', 'gleich', 'kalt'] as HeatChange[]).map((h) => ({ id: h, text: loc(v, HEAT_NAME[h]) }));
  return (['leichter', 'gleich', 'schwerer'] as MassChange[]).map((m) => ({ id: m, text: loc(v, MASS_NAME[m]) }));
}

export function stepHead(v: View, s: 1 | 2 | 3): string {
  if (s === 1) return T(v, 'Der Stein wird um 44 % leichter.', 'The stone gets 44 % lighter.');
  if (s === 2) return T(v, 'Es wird heiß, Wasser zischt und dampft.', 'It gets hot, water hisses and steams.');
  return T(v, 'Der Kalk wird wieder schwerer.', 'The lime gets heavier again.');
}

export function stepExplain(v: View, s: 1 | 2 | 3, simple: boolean): string {
  const f = v.fmt;
  if (s === 1) {
    const t = T(
      v,
      'Beim Brennen zerfällt der Kalkstein. Kohlenstoffdioxid entweicht durch den Schornstein, zurück bleibt Branntkalk – ein neuer, weißer Stoff. Dafür muss man viel Energie hineinstecken.',
      'Burning breaks the limestone down. Carbon dioxide escapes through the chimney and quicklime is left – a new, white substance. This needs a lot of energy.',
    );
    return simple ? t : `${t} ${T(v, `Je 100 g Kalkstein etwa ${f.num(H_BURN, 0)} kJ.`, `About ${f.num(H_BURN, 0)} kJ per 100 g of limestone.`)}`;
  }
  if (s === 2) {
    const t = T(
      v,
      'Branntkalk reagiert heftig mit Wasser. Dabei wird so viel Energie frei, dass Wasser verdampft. Es entsteht Löschkalk, ein weißes Pulver. Branntkalk und Löschkalk sind ätzend.',
      'Quicklime reacts violently with water. So much energy is released that water boils off. Slaked lime forms, a white powder. Quicklime and slaked lime are corrosive.',
    );
    return simple ? t : `${t} ${T(v, `Je 56 g Branntkalk werden etwa ${f.num(-H_SLAKE, 0)} kJ frei.`, `About ${f.num(-H_SLAKE, 0)} kJ are released per 56 g of quicklime.`)}`;
  }
  return T(
    v,
    'Mörtel wird nicht nur trocken. Der Löschkalk nimmt Kohlenstoffdioxid aus der Luft auf und wird wieder zu Kalkstein; Wasser wird frei. Der Kreis ist geschlossen. Das dauert Tage bis Jahre.',
    'Mortar does not just dry. The slaked lime takes up carbon dioxide from the air and turns back into limestone; water is released. The cycle is closed. This takes days to years.',
  );
}

/** Masse auf der Waage beim Übergang (g) */
export function shownMass(step: CycleStep, anim: number | null): number {
  const a = cycleState(step).solid;
  if (anim === null || step >= 3) return a;
  const b = cycleState((step + 1) as CycleStep).solid;
  return a + (b - a) * ease(anim);
}

/** Ergebnis des letzten Schritts zeigen (ohne Vermutung oder am Ende)? */
export function showsResult(s: KreisState): boolean {
  return s.anim === null && s.step >= 1 && (s.step === 3 || !s.ask);
}

/** Welcher Schritt ist im Bild zu sehen, mit welchem Fortschritt 0…1? */
export function stageOf(s: KreisState): { target: 1 | 2 | 3; p: number } {
  if (s.anim !== null) return { target: (s.step + 1) as 1 | 2 | 3, p: s.anim };
  if (showsResult(s)) return { target: s.step as 1 | 2 | 3, p: 1 };
  return { target: (s.step + 1) as 1 | 2 | 3, p: 0 };
}

export function drawKreisView(v: View, r: Rect, s: KreisState): void {
  const lay = testLayout(r, 1, false);
  drawCycle(v, lay.exp, s);
  drawSide(v, lay.side, sideSpec(v, s));
}

function sideSpec(v: View, s: KreisState): SideSpec {
  const accent = v.th.series[3]!;
  const target = (s.anim !== null ? s.step + 1 : s.step < 3 ? s.step + 1 : 3) as 1 | 2 | 3;
  const last = (s.anim !== null ? s.step : s.step) as CycleStep;
  const base = { accent, warn: s.warn, ask: s.ask };
  // Ergebnis des letzten Schritts (ohne Vermutung oder ganz am Ende)
  if (showsResult(s)) {
    const done = last as 1 | 2 | 3;
    const a = cycleState((done - 1) as CycleStep);
    const b = cycleState(done);
    const f = v.fmt;
    const g = (x: number) => `${f.num(x, 1)} g`;
    const gas = done === 1 ? `− ${g(b.co2Out)} CO₂` : done === 3 ? `+ ${g(b.co2In)} CO₂` : T(v, `+ ${g(b.waterIn)} Wasser`, `+ ${g(b.waterIn)} water`);
    const rows: [string, string, string, boolean][] = [
      [T(v, 'Stoff', 'Substance'), loc(v, STEP_SOLID[(done - 1) as CycleStep]), loc(v, STEP_SOLID[done]), true],
      [T(v, 'Masse', 'Mass'), g(a.solid), g(b.solid), true],
      [T(v, 'Gas, Wasser', 'Gas, water'), '–', gas, true],
    ];
    if (done === 2) rows.push([T(v, 'Temperatur', 'Temperature'), '20 °C', T(v, 'bis 100 °C', 'up to 100 °C'), true]);
    const text = stepExplain(v, done, s.simple) + (done < 3 ? ` ${T(v, 'Weiter mit „Nächster Schritt“.', 'Continue with “Next step”.')}` : '');
    return {
      ...base,
      question: '',
      options: [],
      guess: s.guesses[done - 1]!,
      ask: s.ask,
      done: true,
      started: true,
      hintIdle: '',
      result: { head: stepHead(v, done), right: stepRight(done), text },
      table: { head: ['', T(v, 'vorher', 'before'), T(v, 'nachher', 'after')], rows },
    };
  }
  // Vermutung für den nächsten Schritt; davor kurz das Ergebnis des letzten
  let q = stepQuestion(v, target);
  if (s.anim === null && last >= 1 && last < 3) {
    const prev = last as 1 | 2;
    const gp = s.guesses[prev - 1]!;
    const mark = gp === 'offen' ? '' : gp === stepRight(prev) ? '✓ ' : '✗ ';
    q = `${mark}${loc(v, STEP_ACTION[prev])}: ${stepHead(v, prev)} ${q}`;
  }
  return {
    ...base,
    question: q,
    options: stepOptions(v, target),
    guess: s.guesses[target - 1]!,
    done: false,
    started: s.anim !== null,
    hintIdle: T(v, 'Jetzt „Nächster Schritt“ antippen.', 'Now tap “Next step”.'),
    hintRun: target === 3 ? T(v, 'Der Mörtel bindet ab … (im Zeitraffer)', 'The mortar sets … (time-lapse)') : target === 2 ? T(v, 'Wasser kommt dazu …', 'Water is added …') : T(v, `Der Ofen heizt auf ${KILN_T} °C …`, `The kiln heats up to ${KILN_T} °C …`),
    result: { head: '', right: stepRight(target), text: '' },
  };
}

function drawCycle(v: View, r: Rect, s: KreisState): void {
  card(v, r, v.th.series[3]!);
  let y = cardTitle(v, r, T(v, 'Kalkkreislauf: vom Stein zum Mörtel und zurück', 'Lime cycle: from stone to mortar and back'), v.th.series[3]!, T(v, 'Kalkkreislauf', 'Lime cycle'));
  clipTo(v, r, () => {
    const pad = 14;
    const inner: Rect = { x: r.x + pad, y, w: r.w - 2 * pad, h: r.y + r.h - y - 10 };
    const chainH = Math.min(86, Math.max(58, inner.h * 0.22));
    drawChain(v, { x: inner.x, y: inner.y, w: inner.w, h: chainH }, s);
    y = inner.y + chainH + 8;
    // Wortgleichung des gezeigten Schritts: bei wenig Platz kleiner oder zweizeilig
    const target = stageOf(s).target;
    const word = `${loc(v, STEP_ACTION[target])}: ${loc(v, STEP_WORD_EQ[target])}`;
    let ws = 13;
    while (ws > 11 && measure(v, word, ws, 650) > inner.w) ws -= 0.5;
    const wordLines = measure(v, word, ws, 650) > inner.w ? wrap(v, word, inner.w, ws, 650).slice(0, 2) : [word];
    const wordH = wordLines.length * ws * 1.3;
    const eqH = wordH + (s.simple ? 4 : 22);
    const noteText = T(v, 'Branntkalk und Löschkalk sind ätzend: Schutzbrille, Handschuhe.', 'Quicklime and slaked lime are corrosive: goggles, gloves.');
    const noteH = inner.h > 330 ? safetyNoteH(v, inner.w, noteText) + 6 : 0;
    const scene: Rect = { x: inner.x, y, w: inner.w, h: inner.y + inner.h - y - eqH - noteH - 6 };
    drawStage(v, scene, s);
    // Gleichung des gezeigten Schritts
    const ey = scene.y + scene.h + 6;
    wordLines.forEach((ln, i) => label(v, ln, inner.x, ey + 9 + i * ws * 1.3, { size: ws, weight: 650 }));
    if (!s.simple) label(v, STEP_EQ[target], inner.x, ey + wordH + 11, { size: 13.5, weight: 600, color: v.th.series[4] });
    if (noteH) safetyNote(v, inner.x, ey + eqH + 4, inner.w, noteText);
  });
}

/** Foto je Glied der Kette */
const NODE_IMAGE = ['kalkstein', 'branntkalk', 'loeschkalk', 'kalkstein'];

/** Kette Kalkstein → Branntkalk → Löschkalk → Kalkstein */
function drawChain(v: View, r: Rect, s: KreisState): void {
  const n = 4;
  // schmal: nur Pfeile ohne Beschriftung, damit die Stoffnamen Platz haben
  const wideArrow = Math.max(36, Math.min(110, r.w * 0.14));
  const narrow = (r.w - (n - 1) * wideArrow) / n < 52;
  const arrowW = narrow ? 18 : wideArrow;
  const nodeW = (r.w - (n - 1) * arrowW) / n;
  const reached = s.step;
  const g = v.g;
  for (let i = 0; i < n; i++) {
    const x = r.x + i * (nodeW + arrowW);
    const on = i === reached && s.anim === null;
    const done = i <= reached;
    const box: Rect = { x, y: r.y, w: nodeW, h: r.h - 4 };
    g.save();
    g.fillStyle = on ? withAlpha(v.th.series[3]!, v.th.dark ? 0.24 : 0.12) : withAlpha(v.th.text, done ? 0.05 : 0.02);
    g.strokeStyle = on ? v.th.series[3]! : withAlpha(v.th.text, done ? 0.25 : 0.12);
    g.lineWidth = on ? 2 : 1;
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fill();
    g.stroke();
    g.restore();
    const iconR = Math.min(14, box.h * 0.2, nodeW * 0.18);
    const iy = box.y + iconR + 6;
    const photo = v.image(NODE_IMAGE[i]!);
    if (photo && photo.width > 0) {
      // Foto des Stoffs (Kalkstein, Branntkalk, Löschkalk) statt der gezeichneten Probe
      const ps = Math.min(box.h * 0.4, nodeW * 0.45, 32);
      g.drawImage(photo, box.x + box.w / 2 - ps / 2, iy - ps / 2 + 2, ps, ps);
    } else if (i === 0 || i === 3) drawStone(v, box.x + box.w / 2, iy, iconR, stoneColor(v), i + 1);
    else drawPowder(v, box.x + box.w / 2, iy + iconR * 0.8, iconR * 2.6, iconR * 1.5, whiteColor(v), i === 2);
    const name = loc(v, STEP_SOLID[i as CycleStep]).replace(/ \(.*\)$/, '');
    let size = 12.5;
    while (size > 9.5 && measure(v, name, size, 650) > box.w - 6) size -= 0.5;
    label(v, name, box.x + box.w / 2, iy + iconR + 12, { size, align: 'center', weight: 650, color: done ? v.th.text : v.th.muted });
    if (!s.simple && box.h > 62) label(v, STEP_FORMULA[i as CycleStep], box.x + box.w / 2, iy + iconR + 27, { size: 11.5, align: 'center', color: v.th.series[4] });
    if (i < n - 1) {
      const ax = x + nodeW + 4;
      const ay = r.y + r.h * 0.42;
      const active = s.anim !== null && s.step === i;
      const col = active ? v.th.series[3]! : i < reached ? v.th.text : v.th.muted;
      g.save();
      g.strokeStyle = col;
      g.fillStyle = col;
      g.lineWidth = active ? 2.6 : 1.6;
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(ax + arrowW - 11, ay);
      g.stroke();
      g.beginPath();
      g.moveTo(ax + arrowW - 6, ay);
      g.lineTo(ax + arrowW - 13, ay - 5);
      g.lineTo(ax + arrowW - 13, ay + 5);
      g.closePath();
      g.fill();
      g.restore();
      if (narrow) continue;
      const act = loc(v, STEP_ACTION[(i + 1) as 1 | 2 | 3]);
      let as = 11.5;
      while (as > 9 && measure(v, act, as, 600) > arrowW - 6) as -= 0.5;
      label(v, act, ax + (arrowW - 8) / 2, ay - 11, { size: as, align: 'center', weight: 600, color: col });
      const extra = i === 0 ? '+ CO₂ ↑' : i === 1 ? T(v, '+ Wasser', '+ water') : '+ CO₂';
      if (measure(v, extra, 10.5) < arrowW - 6) label(v, extra, ax + (arrowW - 8) / 2, ay + 12, { size: 10.5, align: 'center', color: v.th.muted });
    }
  }
}

/** Bühne: der laufende bzw. zuletzt gezeigte Schritt und die Waage */
function drawStage(v: View, r: Rect, s: KreisState): void {
  if (r.h < 60) return;
  const { target, p } = stageOf(s);
  const balW = Math.min(r.w * 0.36, 190);
  const scene: Rect = { x: r.x, y: r.y, w: r.w - balW - 10, h: r.h };
  const bal: Rect = { x: r.x + r.w - balW, y: r.y, w: balW, h: r.h };
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.025);
  roundRect(g, scene.x, scene.y, scene.w, scene.h, 8);
  g.fill();
  g.restore();
  if (target === 1) drawBurn(v, scene, p);
  else if (target === 2) drawSlake(v, scene, p, s.simple);
  else drawSet(v, scene, p);
  // Waage: Masse des Feststoffs
  const mass = shownMass(s.step, s.anim);
  const bh = Math.min(bal.h * 0.5, bal.w * 0.72);
  const bx: Rect = { x: bal.x, y: bal.y + bal.h - bh - 16, w: bal.w, h: bh };
  const geo = drawDigitalBalance(v.g, { ...bx, theme: v.th, value: `${v.fmt.num(mass, 1)} g`, image: (v.image('waage') as HTMLImageElement | null) ?? undefined });
  const solidStep = (s.anim !== null && ease(s.anim) > 0.5 ? s.step + 1 : s.step) as CycleStep;
  const lumpR = Math.min(geo.panWidth * 0.28, 20);
  if (solidStep === 0 || solidStep === 3) {
    drawStone(v, geo.pan.x - lumpR * 0.7, geo.pan.y - lumpR * 0.62, lumpR, stoneColor(v), 3);
    drawStone(v, geo.pan.x + lumpR * 0.8, geo.pan.y - lumpR * 0.55, lumpR * 0.8, stoneColor(v), 5);
  } else if (solidStep === 1) {
    drawStone(v, geo.pan.x - lumpR * 0.6, geo.pan.y - lumpR * 0.55, lumpR * 0.9, whiteColor(v), 3);
    drawStone(v, geo.pan.x + lumpR * 0.75, geo.pan.y - lumpR * 0.5, lumpR * 0.72, whiteColor(v), 5);
  } else drawPowder(v, geo.pan.x, geo.pan.y, geo.panWidth * 0.8, lumpR * 1.3, whiteColor(v));
  label(v, T(v, 'Waage: nur der Kalk', 'Balance: only the lime'), bal.x + bal.w / 2, bx.y - 10, { size: 11.5, align: 'center', color: v.th.muted });
  if (!s.simple) {
    const n = cycleState(solidStep);
    label(v, `${loc(v, STEP_SOLID[solidStep]).replace(/ \(.*\)$/, '')}: ${v.fmt.num(n.solid, 1)} g`, bal.x + bal.w / 2, bx.y - 28, { size: 12, align: 'center', weight: 650 });
  }
}

function drawBurn(v: View, r: Rect, p: number): void {
  const kw = Math.min(r.w * 0.5, r.h * 0.75);
  const kh = Math.min(r.h - 40, kw * 1.25);
  const cx = r.x + r.w * 0.42;
  const base = r.y + r.h - 10;
  const heat = p <= 0 ? 0 : Math.min(1, p * 3) * (p >= 1 ? 0.35 : 1);
  const inner = drawKiln(v, cx, base, kw, kh, heat, v.time);
  // Steine im Ofen, werden weiß
  const col = p < 0.5 ? stoneColor(v) : whiteColor(v);
  const sr = Math.min(inner.w / 7, 16);
  for (let i = 0; i < 6; i++) {
    const x = inner.x + sr + (i % 3) * (inner.w - 2 * sr) / 2;
    const y = inner.y + inner.h * 0.35 + Math.floor(i / 3) * sr * 1.9;
    drawStone(v, x, y, sr * (p > 0.5 ? 0.88 : 1), col, i + 2);
  }
  // Temperatur
  const t = Math.round(20 + (KILN_T - 20) * Math.min(1, p * 3) * (p >= 1 ? 0 : 1));
  label(v, p > 0 && p < 1 ? `${t} °C` : p >= 1 ? T(v, 'fertig gebrannt', 'burnt') : T(v, 'kalt', 'cold'), cx + kw * 0.42 - 12, base - kh - 12, { size: 13, align: 'right', weight: 700, color: p > 0 && p < 1 ? v.th.series[3] : v.th.muted, halo: true });
  const gasName = T(v, 'Kohlenstoffdioxid', 'carbon dioxide');
  const gasFits = cx + kw * 0.42 + 12 + measure(v, gasName, 12.5, 650) < r.x + r.w + 40;
  if (p > 0.15) gasArrow(v, cx + kw * 0.42, base - kh + 10, Math.min(40, r.h * 0.18), true, gasFits ? gasName : 'CO₂', v.th.series[4]!);
}

function drawSlake(v: View, r: Rect, p: number, simple: boolean): void {
  const dw = Math.min(r.w * 0.6, r.h * 1.4, 260);
  const cx = r.x + r.w * 0.45;
  const base = r.y + r.h - 16;
  const water = p <= 0 ? 0 : Math.min(1, p * 2.5) * (1 - ease(Math.max(0, (p - 0.4) / 0.6)) * 0.85);
  const dish = drawDish(v, cx, base, dw, waterColor(v), water * 0.7);
  // Brocken zerfallen zu Pulver
  const crumble = ease(Math.max(0, (p - 0.3) / 0.6));
  const sr = Math.min(dw * 0.07, 16);
  for (let i = 0; i < 5; i++) {
    const x = cx - dw * 0.2 + (i * dw * 0.4) / 4;
    const y = Math.min(dish.surface, base - 4) - sr * 0.6 + hash(i) * 3;
    if (crumble < 0.95) drawStone(v, x, y, sr * (1 - crumble * 0.6), whiteColor(v), i + 7);
  }
  if (crumble > 0.05) drawPowder(v, cx, base - 3, dw * 0.55 * crumble, sr * 1.6 * crumble, whiteColor(v));
  // Wasser kommt aus dem Becherglas
  if (p > 0 && p < 0.45) {
    const g = v.g;
    g.save();
    g.strokeStyle = withAlpha(v.th.series[0]!, 0.7);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cx - dw * 0.35, r.y + 22);
    g.quadraticCurveTo(cx - dw * 0.3, base - 40, cx - dw * 0.15, base - 10);
    g.stroke();
    g.restore();
    label(v, T(v, 'Wasser', 'water'), cx - dw * 0.38, r.y + 14, { size: 12, weight: 650, color: v.th.series[0] });
  }
  const temp = p <= 0 ? 20 : slakeTemp(p);
  drawSteam(v, cx, base - 18, dw * 0.6, temp > 90 ? (temp - 90) / 10 : 0, v.time);
  // Thermometer
  const tx = r.x + r.w - 26;
  drawThermometer(v.g, { x: tx, top: r.y + 18, bottom: r.y + r.h - 10, theme: v.th, lang: v.lang, value: temp, min: 0, max: 120, labelStep: 40, step: 10, scale: !simple || r.h > 160 });
  label(v, `${v.fmt.num(temp, 0)} °C`, tx - 18, r.y + 12, { size: 12.5, weight: 700, align: 'right', color: temp > 60 ? v.th.series[1] : v.th.text, halo: true });
}

function drawSet(v: View, r: Rect, p: number): void {
  const ww = Math.min(r.w * 0.62, 300);
  const wh = Math.min(r.h - 50, ww * 0.6);
  const wall: Rect = { x: r.x + 16, y: r.y + r.h - wh - 10, w: ww, h: wh };
  drawWall(v, wall, p);
  if (p > 0.02 && p < 1) {
    for (let i = 0; i < 3; i++) {
      const x = wall.x + wall.w * (0.2 + i * 0.3);
      const ph = v.still ? 0.5 : (v.time * 0.4 + i * 0.33) % 1;
      label(v, 'CO₂', x, wall.y - 30 + ph * 24, { size: 12, weight: 700, align: 'center', color: v.th.series[4], halo: true });
    }
  }
  if (p > 0.3) gasArrow(v, wall.x + wall.w + 18, wall.y + wall.h * 0.5, Math.min(36, wall.h * 0.4), true, T(v, 'Wasser', 'water'), v.th.series[0]!);
  const days = p >= 1 ? T(v, 'nach Wochen: fest', 'after weeks: hard') : p > 0 ? T(v, 'Mörtel bindet ab …', 'mortar is setting …') : T(v, 'frischer Mörtel', 'fresh mortar');
  label(v, days, wall.x, r.y + 12, { size: 13, weight: 700, color: p >= 1 ? v.th.series[2] : v.th.muted });
  if (wall.x + ww + 20 < r.x + r.w - 60 && r.h > 120) paragraph(v, T(v, 'Mörtel = Löschkalk + Sand + Wasser', 'mortar = slaked lime + sand + water'), wall.x + ww + 36, wall.y + wall.h - 40, r.x + r.w - (wall.x + ww + 44), { size: 11.5, color: v.th.muted, maxH: 44 });
}
