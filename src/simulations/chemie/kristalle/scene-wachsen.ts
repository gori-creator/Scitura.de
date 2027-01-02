/**
 * Ansicht „Wachsen“: Stoff und Weg wählen (Verdunsten in der Schale oder
 * Abkühlen im Glas mit Faden), vermuten, wie viel wieder zu Kristallen
 * wird, dann Zeitraffer. Langsam: wenige große, schnell: viele kleine
 * Kristalle. Rechts Vermutung und Ergebnis.
 */
import { type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, statusLine, T, timer, type View } from './common';
import { crystalColor, drawBench, drawContactShadow, drawCrystal, drawDish, drawGlass, drawPencilThread, drawSubstanceTiles, drawSun, drawTemp, drawVapour, glassHalfWidth, plate, solutionColor } from './devices';
import {
  AMOUNT_NAME,
  AMOUNTS,
  COLD,
  crystalCount,
  crystalSizes,
  growAmount,
  growAt,
  hash,
  HOT,
  RUN_T,
  SUBSTANCE,
  SUBSTANCES,
  WATER_END,
  type Amount,
  type Method,
  type Speed,
  type SubstanceId,
} from './model';
import { drawSide, testLayout, type GuessOption } from './scene-side';

export interface WachsState {
  id: SubstanceId;
  method: Method;
  speed: Speed;
  t: number;
  running: boolean;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export const growDone = (t: number): boolean => t >= RUN_T - 1e-9;

export const METHOD_NAME: Record<Method, { de: string; en: string }> = {
  verdunsten: { de: 'Verdunsten', en: 'Evaporate' },
  abkuehlen: { de: 'Abkühlen', en: 'Cool down' },
};

export function amountOptions(v: View): GuessOption[] {
  return AMOUNTS.map((a) => ({ id: a, text: loc(v, AMOUNT_NAME[a]) }));
}

/** Masse, auf die sich die Kristallgröße bezieht: größte Ausbeute des Stoffs */
export function refMass(id: SubstanceId): number {
  return Math.max(growAt(id, 'verdunsten', RUN_T).crystals, growAt(id, 'abkuehlen', RUN_T).crystals, 1);
}

export function growHead(v: View, a: Amount): string {
  if (a === 'meist') return T(v, 'Das meiste wird wieder zu Kristallen.', 'Most of it turns back into crystals.');
  if (a === 'teil') return T(v, 'Ein Teil wird wieder zu Kristallen.', 'Some of it turns back into crystals.');
  return T(v, 'Fast nichts wird zu Kristallen.', 'Hardly anything turns into crystals.');
}

export function growExplain(v: View, id: SubstanceId, method: Method, speed: Speed, simple: boolean): string {
  const name = loc(v, SUBSTANCE[id].name);
  let t: string;
  if (method === 'verdunsten') {
    t = T(
      v,
      `Das Wasser verdunstet, ${id === 'salz' ? 'das' : 'der'} ${name} bleibt zurück. Wenn zu wenig Wasser da ist, um alles gelöst zu halten, wachsen Kristalle. So gewinnt man Salz aus Meerwasser.`,
      `The water evaporates, the ${name.toLowerCase()} stays behind. When there is too little water to keep everything dissolved, crystals grow. This is how salt is made from sea water.`,
    );
    if (id === 'zucker') t += T(v, ' Zucker bildet dabei zuerst einen dicken Sirup.', ' Sugar first forms a thick syrup.');
  } else if (id === 'alaun') {
    t = T(
      v,
      'Warmes Wasser löst viel mehr Alaun als kaltes. Beim Abkühlen kann das Wasser nicht mehr alles gelöst halten – der Rest wächst als Kristall am Faden und am Boden.',
      'Warm water dissolves much more alum than cold water. When it cools, the water cannot keep all of it dissolved – the rest grows as crystals on the thread and at the bottom.',
    );
  } else if (id === 'salz') {
    t = T(
      v,
      'Kochsalz löst sich in kaltem und warmem Wasser fast gleich gut. Beim Abkühlen entstehen deshalb fast keine Kristalle. Für Salzkristalle lässt man das Wasser verdunsten.',
      'Table salt dissolves almost equally well in cold and warm water. So cooling gives hardly any crystals. For salt crystals you let the water evaporate.',
    );
  } else {
    t = T(
      v,
      'Warmes Wasser löst viel mehr Zucker als kaltes. Beim Abkühlen wächst ein Teil als Kandis am Faden. Oft dauert es Tage, bis die Kristalle anfangen.',
      'Warm water dissolves much more sugar than cold water. When it cools, some of it grows as rock candy on the thread. It often takes days before the crystals start.',
    );
  }
  t +=
    speed === 'langsam'
      ? T(v, ' Langsam gewachsen: wenige große Kristalle.', ' Grown slowly: a few large crystals.')
      : T(v, ' Schnell gewachsen: viele kleine Kristalle.', ' Grown quickly: many small crystals.');
  if (!simple) {
    const e = growAt(id, method, RUN_T);
    const pct = Math.round((e.crystals / Math.max(1e-9, e.start)) * 100);
    const f = v.fmt;
    if (method === 'abkuehlen') {
      t += T(
        v,
        ` In 100 g Wasser lösen sich bei ${HOT} °C ${f.num(e.start, 1)} g, bei ${COLD} °C nur ${f.num(e.dissolved, 1)} g. Kristalle: ${f.num(e.start, 1)} − ${f.num(e.dissolved, 1)} = ${f.num(e.crystals, 1)} g (${pct} %).`,
        ` In 100 g of water, ${f.num(e.start, 1)} g dissolve at ${HOT} °C, only ${f.num(e.dissolved, 1)} g at ${COLD} °C. Crystals: ${f.num(e.start, 1)} − ${f.num(e.dissolved, 1)} = ${f.num(e.crystals, 1)} g (${pct} %).`,
      );
    } else {
      t += T(
        v,
        ` Anfangs ${f.num(e.start, 0)} g in 100 g Wasser. Am Ende sind noch ${WATER_END} g Wasser da, darin bleiben ${f.num(e.dissolved, 1)} g gelöst. Kristalle: ${f.num(e.crystals, 1)} g (${pct} %).`,
        ` At first ${f.num(e.start, 0)} g in 100 g of water. At the end ${WATER_END} g of water are left, holding ${f.num(e.dissolved, 1)} g in solution. Crystals: ${f.num(e.crystals, 1)} g (${pct} %).`,
      );
    }
  }
  return t;
}

export function drawWachsView(v: View, r: Rect, s: WachsState): void {
  const lay = testLayout(r, 1, true);
  drawSubstanceTiles(v, lay.tiles, SUBSTANCES, s.id, [
    { id: 'wm:verdunsten', text: loc(v, METHOD_NAME.verdunsten), sel: s.method === 'verdunsten' },
    { id: 'wm:abkuehlen', text: loc(v, METHOD_NAME.abkuehlen), sel: s.method === 'abkuehlen' },
  ]);
  drawGrowCard(v, lay.exp, s);
  const done = growDone(s.t);
  const right = growAmount(s.id, s.method);
  drawSide(v, lay.side, {
    accent: v.th.series[5]!,
    question: T(
      v,
      `Wie viel vom gelösten ${loc(v, SUBSTANCE[s.id].name)} wird beim ${s.method === 'verdunsten' ? 'Verdunsten' : 'Abkühlen'} wieder zu Kristallen?`,
      `How much of the dissolved ${loc(v, SUBSTANCE[s.id].name).toLowerCase()} turns back into crystals when you ${s.method === 'verdunsten' ? 'let it evaporate' : 'cool it down'}?`,
    ),
    options: amountOptions(v),
    guess: s.guess,
    ask: s.ask,
    done,
    started: s.running || s.t > 0,
    hintIdle: T(v, 'Dann „Start“: Der Versuch läuft im Zeitraffer.', 'Then “Start”: the experiment runs in time-lapse.'),
    hintRun: T(v, 'Beobachte, wo die Kristalle wachsen.', 'Watch where the crystals grow.'),
    warn: s.warn,
    result: { swatch: crystalColor(v, s.id), head: growHead(v, right), right, text: growExplain(v, s.id, s.method, s.speed, s.simple) },
  });
}

function drawGrowCard(v: View, r: Rect, s: WachsState): void {
  const accent = v.th.series[5]!;
  card(v, r, accent);
  const name = loc(v, SUBSTANCE[s.id].name);
  const title = `${name} · ${loc(v, METHOD_NAME[s.method])}`;
  const y0 = cardTitle(v, r, title, accent, name);
  const st = growAt(s.id, s.method, s.t);
  const done = growDone(s.t);
  const started = s.running || s.t > 0;
  const status = statusText(v, s, st.water, st.temp, st.crystals, done, started);
  const stLines = statusLine(v, r, status, undefined, false);
  const bottom = r.y + r.h - 22 - stLines * 17;
  const sc: Rect = { x: r.x + 14, y: y0 + 4, w: r.w - 28, h: Math.max(60, bottom - y0 - 8) };
  const n = crystalCount(s.speed);
  const sizes = crystalSizes(st.crystals, n, refMass(s.id));
  const col = crystalColor(v, s.id);
  const shape = SUBSTANCE[s.id].shape;
  const table = drawBench(v, { x: r.x + 8, y: y0 + 2, w: r.w - 16, h: bottom - y0 - 2 });
  if (s.method === 'verdunsten') {
    const dw = Math.min(sc.w * 0.84, sc.h * 2.1, 460);
    const cx = sc.x + sc.w * 0.5;
    const fill = 0.15 + 0.85 * (st.water / 100);
    const unit = dw * 0.1;
    const d = drawDish(v, cx, table, dw, solutionColor(v, s.id, 1 + (1 - st.water / 100)), fill, (floor, halfW, halfH) => {
      // Kristalle am Boden der Schale
      sizes.forEach((e, i) => {
        if (e <= 0.02) return;
        const a = hash(i * 3.7 + n) - 0.5;
        const px = cx + a * halfW * 1.6;
        const py = floor + (hash(i * 1.9) - 0.5) * halfH * 1.4 * (1 - Math.abs(a)) - e * unit * 0.35;
        drawCrystal(v, shape, px, py, e * unit, col, (hash(i * 5.1) - 0.5) * 0.6);
      });
    });
    if (!v.still && s.running) drawVapour(v, cx, d.surface - 8, dw * 0.6, 1 - st.f * 0.5, v.time);
    const sr = Math.min(22, sc.h * 0.1);
    if (sc.w > 240) drawSun(v, sc.x + sc.w - sr * 1.8, sc.y + sr * 1.7, sr);
    if (!s.simple && sc.h > 120) plate(v, T(v, `Wasser: ${v.fmt.num(st.water, 0)} g`, `Water: ${v.fmt.num(st.water, 0)} g`), cx, Math.max(sc.y + 12, d.rim - dw * 0.085 - 16));
  } else {
    const gh = Math.min((table - sc.y) * 0.88, sc.w * 0.6, 250);
    const cx = sc.x + sc.w * 0.5;
    const base = table;
    drawContactShadow(v, cx, base, gh * 0.42);
    const surf = drawGlass(v, cx, base, gh, solutionColor(v, s.id), 0.82);
    const hw = glassHalfWidth(gh);
    // Faden mit Impfkristall
    const threadEnd = surf + (base - surf) * 0.55;
    drawPencilThread(v, cx, base - gh - 2, hw, threadEnd);
    const unit = hw * 0.42;
    sizes.forEach((e, i) => {
      const size = e * unit;
      if (i === 0) {
        // Impfkristall: auch am Anfang ein kleines Stück
        drawCrystal(v, shape, cx, threadEnd + Math.max(3, size * 0.6), Math.max(3, size), col, 0);
        return;
      }
      if (e <= 0.02) return;
      // am Faden (die ersten) und am Boden
      if (i <= 2 && s.speed === 'schnell') {
        drawCrystal(v, shape, cx + (i === 1 ? -1 : 1) * size * 0.7, threadEnd - 8 - i * size * 0.9, size * 0.8, col, (hash(i) - 0.5) * 0.8);
        return;
      }
      const px = cx + (hash(i * 2.3 + n) - 0.5) * hw * 1.6;
      drawCrystal(v, shape, px, base - 6 - size * 0.55, size, col, (hash(i * 4.4) - 0.5) * 0.6);
    });
    if (sc.w > 200) drawTemp(v, cx + hw + 34, base - gh * 0.95, base - 6, st.temp);
  }
  if (started && r.w >= 360) {
    const frac = Math.min(1, s.t / RUN_T);
    const unitText = s.method === 'verdunsten' ? T(v, `Tag ${Math.max(1, Math.ceil(frac * 7))}`, `day ${Math.max(1, Math.ceil(frac * 7))}`) : `${Math.round(st.temp)} °C`;
    timer(v, r.x + 34, y0 + 26, 16, frac, unitText);
  }
  statusLine(v, r, status, done ? v.th.series[5] : v.th.muted);
}

function statusText(v: View, s: WachsState, water: number, temp: number, crystals: number, done: boolean, started: boolean): string {
  const name = loc(v, SUBSTANCE[s.id].name);
  const e0 = growAt(s.id, s.method, 0);
  const g = (x: number) => v.fmt.num(x, x < 10 ? 1 : 0);
  if (!started) {
    if (s.method === 'verdunsten')
      return s.simple
        ? T(v, `Vorher: ${name} ist in Wasser gelöst. Die Schale steht an einem warmen Ort.`, `Before: ${name.toLowerCase()} is dissolved in water. The dish stands in a warm place.`)
        : T(v, `Vorher: ${g(e0.start)} g ${name} in 100 g Wasser gelöst.`, `Before: ${g(e0.start)} g of ${name.toLowerCase()} dissolved in 100 g of water.`);
    return s.simple
      ? T(v, `Vorher: heißes Wasser mit so viel ${name}, wie sich löst. Am Faden hängt ein kleiner Kristall.`, `Before: hot water with as much ${name.toLowerCase()} as will dissolve. A small crystal hangs on the thread.`)
      : T(v, `Vorher: ${HOT} °C, ${g(e0.start)} g ${name} in 100 g Wasser gelöst.`, `Before: ${HOT} °C, ${g(e0.start)} g of ${name.toLowerCase()} dissolved in 100 g of water.`);
  }
  if (done) {
    const a = growAmount(s.id, s.method);
    return s.simple
      ? T(v, `Ergebnis: ${loc(v, AMOUNT_NAME[a])} wird wieder Kristall.`, `Result: ${loc(v, AMOUNT_NAME[a])} turns back into crystals.`)
      : T(v, `Ergebnis: ${g(crystals)} g Kristalle.`, `Result: ${g(crystals)} g of crystals.`);
  }
  if (s.method === 'verdunsten') return T(v, `Wasser verdunstet … noch ${Math.round(water)} g`, `Water evaporates … ${Math.round(water)} g left`);
  return T(v, `Lösung kühlt ab … ${Math.round(temp)} °C`, `Solution cools … ${Math.round(temp)} °C`);
}
