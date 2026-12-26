/**
 * Ansicht „Herstellen“: Rotkohlsaft in fünf Schritten (bereitlegen,
 * schneiden, heißes Wasser, ziehen lassen, abgießen). Oben die Schritte als
 * Kacheln, links das Bild des Schritts mit Sicherheitshinweis, rechts die
 * Vermutung „Welche Farbe bekommt der Saft?“ und das Ergebnis.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { bench, card, cardTitle, label, loc, measure, paragraph, plate, statusLine, T, timer, type View } from './common';
import { cabbageColor, drawCabbage, drawGlass, drawKettle, drawKnife, drawSieve, safetyNote, steam, waterColor } from './devices';
import { ease, extractAt, RUN_T, SAFT, SAFT_STEPS, type SaftGuess } from './model';
import { drawSide, testLayout, type GuessOption } from './scene-side';

export interface SaftState {
  step: number;
  /** Zeit beim Ziehen lassen (0 … RUN_T) */
  t: number;
  running: boolean;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export function saftOptions(v: View): GuessOption[] {
  const o: [SaftGuess, string, string][] = [
    ['rot', 'rot', 'red'],
    ['violett', 'violett', 'violet'],
    ['blau', 'blau', 'blue'],
    ['gruen', 'grün', 'green'],
  ];
  return o.map(([id, de, en]) => ({ id, text: T(v, de, en) }));
}

export const saftDone = (step: number): boolean => step >= SAFT_STEPS - 1;

export function saftExplain(v: View, simple: boolean): string {
  const a = T(
    v,
    'Rotkohl enthält einen Farbstoff. Er löst sich im heißen Wasser. In Leitungswasser ist er violett. In sauren Lösungen wird er rot, in alkalischen blau oder grün – deshalb kann man mit Rotkohlsaft prüfen, ob etwas sauer ist. So ein Stoff heißt Anzeiger (Indikator).',
    'Red cabbage contains a dye. It dissolves in the hot water. In tap water it is violet. In acidic solutions it turns red, in alkaline ones blue or green – so you can use red cabbage juice to test whether something is acidic. Such a substance is called an indicator.',
  );
  if (simple) return a;
  return (
    a +
    T(
      v,
      ' Der Farbstoff gehört zu den Anthocyanen; sie färben auch Heidelbeeren und rote Trauben. Weil der Saft in leicht alkalischem Wasser bläulich wird, heißt Rotkohl in manchen Gegenden auch Blaukraut. Mengen: etwa 100 g Rotkohl und 200 mL Wasser.',
      ' The dye belongs to the anthocyanins; they also colour blueberries and red grapes. Because the juice turns bluish in slightly alkaline water, red cabbage is called “blue cabbage” in some regions. Amounts: about 100 g of red cabbage and 200 mL of water.',
    )
  );
}

export function drawSaftView(v: View, r: Rect, s: SaftState): void {
  const lay = testLayout(r, 1, true);
  drawStepTiles(v, lay.tiles, s.step, lay.narrow);
  drawStepCard(v, lay.exp, s);
  const done = saftDone(s.step);
  const step = SAFT[Math.min(s.step, SAFT_STEPS - 1)]!;
  drawSide(v, lay.side, {
    accent: v.th.series[4]!,
    question: T(v, 'Welche Farbe bekommt der Saft?', 'What colour will the juice be?'),
    options: saftOptions(v),
    guess: s.guess,
    ask: s.ask,
    done,
    started: s.step > 0,
    hintIdle: `${loc(v, step.title)}: ${loc(v, step.text)} ${T(v, 'Weiter mit „Nächster Schritt“.', 'Continue with “Next step”.')}`,
    warn: s.warn,
    result: { swatch: cabbageColor(v, 7.4), head: T(v, 'Der Saft ist violett.', 'The juice is violet.'), right: 'violett', text: saftExplain(v, s.simple) },
  });
}

/** Schritt-Kacheln 1 … 5 (Treffer `step:i`) */
function drawStepTiles(v: View, r: Rect, cur: number, narrow: boolean): void {
  const g = v.g;
  const n = SAFT_STEPS;
  const rows = narrow ? 2 : 1;
  const per = Math.ceil(n / rows);
  const gap = 6;
  const tw = (r.w - (per - 1) * gap) / per;
  const th = (r.h - (rows - 1) * gap) / rows;
  SAFT.forEach((st, i) => {
    const t: Rect = { x: r.x + (i % per) * (tw + gap), y: r.y + Math.floor(i / per) * (th + gap), w: tw, h: th };
    const sel = i === cur;
    const past = i < cur;
    g.save();
    roundRect(g, t.x, t.y, t.w, t.h, 10);
    g.fillStyle = sel ? withAlpha(v.th.series[4]!, v.th.dark ? 0.26 : 0.12) : v.th.dark ? '#141b26' : '#ffffff';
    g.fill();
    g.strokeStyle = sel ? v.th.series[4]! : withAlpha(v.th.text, 0.16);
    g.lineWidth = sel ? 2.4 : 1;
    g.stroke();
    // Nummer im Kreis
    const cr = Math.min(14, t.h * 0.2);
    g.beginPath();
    g.arc(t.x + t.w / 2, t.y + 8 + cr, cr, 0, Math.PI * 2);
    g.fillStyle = past ? v.th.series[2]! : sel ? v.th.series[4]! : withAlpha(v.th.text, 0.15);
    g.fill();
    g.restore();
    label(v, past ? '✓' : String(i + 1), t.x + t.w / 2, t.y + 8 + cr + 0.5, { size: Math.max(11, cr), align: 'center', weight: 700, color: past || sel ? '#ffffff' : v.th.text });
    const name = loc(v, st.title);
    let size = 12.5;
    while (size > 10 && measure(v, name, size, 600) > t.w - 8) size -= 0.5;
    const lines = measure(v, name, size, 600) > t.w - 8 ? name.split(' ') : [name];
    const shown = lines.length > 2 ? [lines.slice(0, Math.ceil(lines.length / 2)).join(' '), lines.slice(Math.ceil(lines.length / 2)).join(' ')] : lines;
    shown.forEach((ln, k) => label(v, ln, t.x + t.w / 2, t.y + t.h - 10 - (shown.length - 1 - k) * 14, { size, align: 'center', weight: sel ? 700 : 500 }));
    v.hit(`step:${i}`, t, `${i + 1}: ${name}`);
  });
}

function drawStepCard(v: View, r: Rect, s: SaftState): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const step = Math.max(0, Math.min(SAFT_STEPS - 1, s.step));
  const st = SAFT[step]!;
  const y0 = cardTitle(v, r, T(v, `Schritt ${step + 1}: ${loc(v, st.title)}`, `Step ${step + 1}: ${loc(v, st.title)}`), accent, loc(v, st.title));
  const status = step === 3 ? T(v, `Ziehen lassen: ${Math.round((s.t / RUN_T) * 10)} von 10 Minuten`, `Steeping: ${Math.round((s.t / RUN_T) * 10)} of 10 minutes`) : loc(v, st.text);
  const stLines = statusLine(v, r, status, undefined, false);
  const safeH = st.safety ? 34 : 0;
  const bottom = r.y + r.h - 22 - stLines * 17 - safeH;
  const sc: Rect = { x: r.x + 14, y: y0 + 4, w: r.w - 28, h: Math.max(60, bottom - y0 - 8) };
  bench(v, { x: r.x + 8, y: y0 + 2, w: r.w - 16, h: sc.y + sc.h + 2 - y0 - 2 }, sc.y + sc.h - 14);
  drawStepScene(v, sc, step, s);
  if (step === 3 && r.w >= 360) timer(v, r.x + 34, y0 + 26, 16, Math.min(1, s.t / RUN_T), `${Math.round((s.t / RUN_T) * 10)} min`);
  if (st.safety) {
    const text = loc(v, st.safety);
    const w = r.w - 28;
    // passt der Satz nicht in eine Zeile, wird er kleiner gesetzt
    const fits = measure(v, text, 12.5, 600) <= w - 40;
    if (fits) safetyNote(v, { x: r.x + 14, y: bottom + 2, w, h: 28 }, text, step === 2);
    else {
      safetyNote(v, { x: r.x + 14, y: bottom + 2, w, h: 28 }, '', step === 2);
      paragraph(v, text, r.x + 46, bottom + 4, w - 40, { size: 11, weight: 600, lineHeight: 12, maxH: 26 });
    }
  }
  statusLine(v, r, status, step === SAFT_STEPS - 1 ? v.th.series[4] : v.th.muted);
}

function drawStepScene(v: View, sc: Rect, step: number, s: SaftState): void {
  const base = sc.y + sc.h - 18;
  const size = Math.min(sc.h * 0.62, sc.w * 0.36, 160);
  const water = waterColor(v);
  const juice = cabbageColor(v, 7.4);
  const glassH = Math.min(sc.h * 0.7, 150);
  if (step === 0) {
    drawCabbage(v, sc.x + sc.w * 0.32, base - size / 2 - 4, size, 0);
    drawGlass(v, sc.x + sc.w * 0.74, base, glassH, water, 0);
    plate(v, T(v, '100 g', '100 g'), sc.x + sc.w * 0.32, base + 6, { size: 12, color: v.th.muted });
    return;
  }
  if (step === 1) {
    drawCabbage(v, sc.x + sc.w * 0.42, base - size * 0.28, size * 1.2, 1);
    const sway = v.still ? 0 : Math.sin(v.time * 4) * 0.08;
    drawKnife(v, sc.x + sc.w * 0.7, base - size * 0.65, size * 0.75, 2.6 + sway);
    return;
  }
  const gx = sc.x + sc.w * (step === 4 ? 0.26 : 0.5);
  const pieces = (lv: number) => {
    // Stücke im Glas
    const g = v.g;
    g.save();
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const fx = a - Math.floor(a);
      const b = Math.sin(i * 4.1) * 999.1;
      const fy = b - Math.floor(b);
      const x = gx - glassH * 0.3 + fx * glassH * 0.6;
      const y = base - 6 - fy * glassH * 0.8 * lv * 0.8;
      g.beginPath();
      g.ellipse(x, y, glassH * 0.06, glassH * 0.035, fx * 3, 0, Math.PI * 2);
      g.fillStyle = mixColor(v.pal.violet, v.th.dark ? '#2b1838' : '#3d1f52', 0.35 + (i % 3) * 0.1);
      g.fill();
    }
    g.restore();
  };
  if (step === 2) {
    const tilt = v.still ? 0.5 : 0.45 + Math.sin(v.time * 1.5) * 0.05;
    const lv = 0.7;
    drawGlass(v, gx, base, glassH, mixColor(water, juice, 0.12), lv);
    pieces(lv);
    drawKettle(v, gx + glassH * 0.75, base - glassH * 0.75, glassH * 0.5, tilt);
    steam(v, gx, base - glassH * 0.85, glassH * 0.35, v.time);
    return;
  }
  if (step === 3) {
    const f = ease(extractAt(3, s.t / RUN_T));
    const lv = 0.7;
    drawGlass(v, gx, base, glassH, mixColor(water, juice, 0.12 + 0.88 * f), lv);
    pieces(lv);
    if (f < 0.9) steam(v, gx, base - glassH * 0.85, glassH * 0.25 * (1 - f), v.time);
    return;
  }
  // Schritt 5: abgießen durch das Sieb in ein zweites Glas
  drawGlass(v, gx, base, glassH * 0.9, mixColor(water, juice, 0.5), 0.12);
  pieces(0.2);
  const name = T(v, 'Rotkohlsaft', 'Red cabbage juice');
  const tw = measure(v, name, 13, 700);
  // Glas so weit nach links schieben, dass das Etikett rechts daneben noch Platz hat
  const jx = Math.max(gx + glassH * 0.85, Math.min(sc.x + sc.w * 0.72, sc.x + sc.w - glassH * 0.5 - tw - 6));
  drawGlass(v, jx, base, glassH, juice, 0.62);
  drawSieve(v, jx, base - glassH * 0.95, glassH * 0.55);
  if (jx + glassH * 0.5 + tw + 4 <= sc.x + sc.w) {
    plate(v, name, jx + glassH * 0.5, base - glassH * 0.45, { size: 13, align: 'left', weight: 700, color: v.th.series[4] });
  } else {
    plate(v, name, jx, base - glassH * 1.12, { size: 12, weight: 700, color: v.th.series[4] });
  }
}
