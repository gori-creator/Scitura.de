/**
 * Ansicht „Lösen“: Löffel für Löffel Kochsalz, Alaun oder Zucker in 100 g
 * Wasser geben. Ab einer Grenze bleibt Bodensatz liegen: Die Lösung ist
 * gesättigt. Wärmeres Wasser löst (meist) mehr. Vertieft mit Balken der
 * Löslichkeit bei 20, 40, 60 und 80 °C.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { card, cardTitle, label, loc, measure, statusLine, T, type View } from './common';
import { crystalColor, drawBench, drawContactShadow, drawFalling, drawGlass, drawSediment, drawSolubilityBars, drawSpoon, drawSubstanceTiles, drawTemp, glassHalfWidth, solutionColor } from './devices';
import { dissolveState, dissolvedMax, LOES_RIGHT, solubility, SUBSTANCE, SUBSTANCES, TEMPS, type SubstanceId } from './model';
import { drawSide, testLayout, type GuessOption } from './scene-side';

export interface LoesState {
  id: SubstanceId;
  temp: number;
  spoons: number;
  /** Löffel wird gerade geschüttet (0…1) oder null */
  pour: number | null;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export function loesOptions(v: View): GuessOption[] {
  return [
    { id: 'immer', text: T(v, 'Es löst sich immer weiter.', 'It keeps dissolving.') },
    { id: 'grenze', text: T(v, 'Irgendwann bleibt etwas liegen.', 'At some point some stays at the bottom.') },
    { id: 'fest', text: T(v, 'Das Wasser wird fest.', 'The water turns solid.') },
  ];
}

/** Löffel, ab dem Bodensatz liegen bleibt */
export const firstRestSpoon = (id: SubstanceId, temp: number): number => dissolveState(id, temp, 0).fullSpoons + 1;

export function loesHead(v: View, id: SubstanceId, temp: number): string {
  const n = firstRestSpoon(id, temp);
  return T(v, `Ab dem ${n}. Löffel bleibt etwas liegen.`, `From spoon ${n} on, some stays at the bottom.`);
}

export function loesExplain(v: View, id: SubstanceId, temp: number, simple: boolean): string {
  const name = loc(v, SUBSTANCE[id].name);
  let t = T(
    v,
    `In 100 g Wasser löst sich nur eine bestimmte Menge ${name}. Ist die Grenze erreicht, heißt die Lösung gesättigt. Was mehr ist, bleibt als Bodensatz liegen – auch wenn man lange rührt.`,
    `Only a certain amount of ${name.toLowerCase()} dissolves in 100 g of water. When this limit is reached, the solution is called saturated. Anything more stays at the bottom – even if you stir for a long time.`,
  );
  if (id === 'alaun') t += T(v, ' In warmem Wasser löst sich viel mehr Alaun.', ' Much more alum dissolves in warm water.');
  else if (id === 'zucker') t += T(v, ' In warmem Wasser löst sich deutlich mehr Zucker.', ' Clearly more sugar dissolves in warm water.');
  else t += T(v, ' Bei Kochsalz macht die Temperatur kaum einen Unterschied.', ' For table salt the temperature makes hardly any difference.');
  if (!simple) {
    const max = dissolvedMax(id, temp);
    const sp = SUBSTANCE[id].spoon;
    t += T(
      v,
      ` Bei ${temp} °C lösen sich ${v.fmt.num(max, max < 100 ? 1 : 0)} g in 100 g Wasser. Ein Löffel sind ${sp} g, also ${Math.floor(max / sp + 1e-9) === 1 ? 'passt 1 voller' : `passen ${Math.floor(max / sp + 1e-9)} volle`} Löffel.`,
      ` At ${temp} °C, ${v.fmt.num(max, max < 100 ? 1 : 0)} g dissolve in 100 g of water. One spoon is ${sp} g, so ${Math.floor(max / sp + 1e-9) === 1 ? '1 full spoon fits' : `${Math.floor(max / sp + 1e-9)} full spoons fit`}.`,
    );
  }
  return t;
}

export function drawLoesView(v: View, r: Rect, s: LoesState): void {
  const lay = testLayout(r, 1, true);
  drawSubstanceTiles(v, lay.tiles, SUBSTANCES, s.id);
  drawLoesCard(v, lay.exp, s);
  const st = dissolveState(s.id, s.temp, s.spoons);
  drawSide(v, lay.side, {
    accent: v.th.series[0]!,
    question: T(v, `Du gibst Löffel für Löffel ${loc(v, SUBSTANCE[s.id].name)} in 100 g Wasser und rührst. Was passiert?`, `You add ${loc(v, SUBSTANCE[s.id].name).toLowerCase()} spoon by spoon to 100 g of water and stir. What happens?`),
    options: loesOptions(v),
    guess: s.guess,
    ask: s.ask,
    done: st.saturated,
    started: s.spoons > 0,
    hintIdle: T(v, 'Dann „Löffel dazu“, bis etwas liegen bleibt.', 'Then “Add a spoon” until some stays at the bottom.'),
    hintRun: T(v, 'Noch alles gelöst. Weiter mit „Löffel dazu“.', 'Everything dissolved so far. Go on with “Add a spoon”.'),
    warn: s.warn,
    result: { swatch: crystalColor(v, s.id), head: loesHead(v, s.id, s.temp), right: LOES_RIGHT, text: loesExplain(v, s.id, s.temp, s.simple) },
  });
}

function drawLoesCard(v: View, r: Rect, s: LoesState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const name = loc(v, SUBSTANCE[s.id].name);
  const y0 = cardTitle(v, r, T(v, `${name} in 100 g Wasser`, `${name} in 100 g of water`), accent, name);
  const st = dissolveState(s.id, s.temp, s.spoons);
  const sp = SUBSTANCE[s.id].spoon;
  const f = (x: number) => v.fmt.num(x, x < 10 && x % 1 ? 1 : 0);
  const status = st.saturated
    ? s.simple
      ? T(v, `${s.spoons} Löffel: Es bleibt etwas liegen – gesättigt.`, `${s.spoons} spoons: some stays at the bottom – saturated.`)
      : T(v, `${s.spoons} Löffel = ${f(st.added)} g: ${f(st.dissolved)} g gelöst, ${f(st.rest)} g Bodensatz.`, `${s.spoons} spoons = ${f(st.added)} g: ${f(st.dissolved)} g dissolved, ${f(st.rest)} g at the bottom.`)
    : s.spoons > 0
      ? s.simple
        ? T(v, `${s.spoons} Löffel: alles gelöst, die Lösung ist klar.`, `${s.spoons} spoons: all dissolved, the solution is clear.`)
        : T(v, `${s.spoons} Löffel = ${f(st.added)} g: alles gelöst.`, `${s.spoons} spoons = ${f(st.added)} g: all dissolved.`)
      : T(v, `Ein Löffel = ${sp} g ${name}.`, `One spoon = ${sp} g of ${name.toLowerCase()}.`);
  const stLines = statusLine(v, r, status, undefined, false);
  const chartH = !s.simple && r.h > 330 ? Math.min(130, r.h * 0.3) : 0;
  const bottom = r.y + r.h - 22 - stLines * 17 - chartH;
  // Temperatur-Knöpfe oben rechts (Treffer `lt:<°C>`)
  const chipW = 50;
  const chipH = 26;
  const chipsW = TEMPS.length * chipW + (TEMPS.length - 1) * 6;
  const chipsInTitle = r.w - 28 - chipsW > measure(v, `${name} in 100 g Wasser`, 15, 700) + 40;
  const cy = chipsInTitle ? r.y + 8 : y0 + 2;
  const cx0 = r.x + r.w - 14 - chipsW;
  TEMPS.forEach((t, i) => {
    const b: Rect = { x: cx0 + i * (chipW + 6), y: cy, w: chipW, h: chipH };
    const sel = s.temp === t;
    const g = v.g;
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 13);
    g.fillStyle = sel ? withAlpha(v.th.series[3]!, v.th.dark ? 0.35 : 0.18) : v.th.dark ? '#141b26' : '#ffffff';
    g.fill();
    g.strokeStyle = sel ? v.th.series[3]! : withAlpha(v.th.text, 0.2);
    g.lineWidth = sel ? 2 : 1;
    g.stroke();
    g.restore();
    label(v, `${t} °C`, b.x + b.w / 2, b.y + b.h / 2 + 0.5, { size: 12.5, align: 'center', weight: sel ? 700 : 500 });
    v.hit(`lt:${t}`, b, `${t} °C`);
  });
  const top = chipsInTitle ? y0 + 4 : y0 + chipH + 8;
  const sc: Rect = { x: r.x + 14, y: top, w: r.w - 28, h: Math.max(60, bottom - top - 6) };
  const base = drawBench(v, { x: r.x + 8, y: top - 2, w: r.w - 16, h: bottom - top });
  const gh = Math.min((base - sc.y) * 0.8, sc.w * 0.55, 230);
  const cx = sc.x + sc.w * 0.48;
  // Lösung wird mit mehr gelöstem Stoff etwas kräftiger (Zucker gelblich)
  const strength = Math.min(1, st.dissolved / Math.max(1, solubility(s.id, 80)));
  drawContactShadow(v, cx, base, gh * 0.42);
  const surf = drawGlass(v, cx, base, gh, solutionColor(v, s.id, 0.5 + strength), 0.72);
  const hw = glassHalfWidth(gh);
  drawSediment(v, cx, base, hw, st.rest, crystalColor(v, s.id));
  if (s.pour !== null) drawFalling(v, cx, surf, base - 6, crystalColor(v, s.id), s.pour);
  // Löffel rechts oben
  const sl = Math.min(80, gh * 0.5);
  drawSpoon(v, cx + hw * 0.2, base - gh - sl * 0.15, sl, mixColor(crystalColor(v, s.id), v.th.text, 0.1), s.pour !== null ? Math.min(1, s.pour * 2) : 0, s.pour === null || s.pour < 0.5);
  if (sc.w > 220) drawTemp(v, cx + hw + 34, base - gh * 0.95, base - 6, s.temp);
  // Löffelzähler links
  if (sc.w > 260) {
    const pw = Math.max(56, measure(v, T(v, 'Löffel', 'Spoons'), 12.5) + 20);
    v.g.save();
    roundRect(v.g, sc.x, sc.y + 2, pw, s.simple ? 54 : 74, 8);
    v.g.fillStyle = withAlpha(v.th.bg, 0.94);
    v.g.fill();
    v.g.restore();
    label(v, T(v, 'Löffel', 'Spoons'), sc.x + 10, sc.y + 14, { size: 12.5, color: v.th.muted });
    label(v, String(s.spoons), sc.x + 10, sc.y + 38, { size: 26, weight: 700 });
    if (!s.simple) label(v, `${f(st.added)} g`, sc.x + 10, sc.y + 62, { size: 13, color: v.th.muted });
  }
  if (chartH) drawSolubilityBars(v, { x: r.x + 14, y: bottom + 2, w: r.w - 28, h: chartH - 6 }, s.id, TEMPS, s.temp, st.added);
  statusLine(v, r, status, st.saturated ? v.th.series[0] : v.th.muted);
}
