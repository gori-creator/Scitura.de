/**
 * Gemeinsamer Rahmen der drei Proben (Stärke, Fett, Traubenzucker):
 * Kachelleiste oben, links der Versuch (eigene Datei je Probe), rechts
 * Vermutung, Ergebnis mit Erklärung und die Farbskala.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bigButton, cap, card, cardTitle, clipTo, label, loc, measure, paragraph, type View } from './common';
import { drawTiles } from './food-draw';
import { DROP_T, DRY_T, FOOD, IODINE, LEVEL_WORDS, STRIP_COLORS, STRIP_WAIT, testLevel, TILES, type FoodId, type Level, type TestKind } from './model';
import { drawFatExp } from './scene-fat';
import { drawStarchExp } from './scene-starch';
import { drawSugarExp } from './scene-sugar';

export type Guess = 'offen' | 'ja' | 'nein';

export interface TestState {
  kind: TestKind;
  food: FoodId;
  /** Zeit seit Beginn der Probe (s bzw. min beim Fleck) */
  t: number;
  running: boolean;
  /** Vermutung abfragen */
  ask: boolean;
  guess: Guess;
  /** Teilchenbild zeigen */
  particles: boolean;
  simple: boolean;
  /** Papier gegen das Licht (Fettfleck) */
  light: boolean;
  /** Hinweis „erst vermuten“ blinkt */
  warn: boolean;
}

/** Endzeit der Probe */
export function endTime(kind: TestKind): number {
  return kind === 'staerke' ? DROP_T : kind === 'fett' ? DRY_T : STRIP_WAIT;
}

/** Ist das Ergebnis ablesbar? */
export function finished(s: { kind: TestKind; t: number }): boolean {
  return s.t >= endTime(s.kind) - 1e-6;
}

/** Hat die Probe begonnen? (Fettfleck: Das Lebensmittel ist immer schon auf das Papier gerieben.) */
export function started(s: { kind: TestKind; t: number; running: boolean }): boolean {
  return s.kind === 'fett' || s.t > 0 || s.running;
}

const T = (v: View, de: string, en: string) => (v.lang === 'de' ? de : en);

export interface TestLayout {
  tiles: Rect;
  rows: number;
  exp: Rect;
  side: Rect;
  narrow: boolean;
}

export function testLayout(r: Rect): TestLayout {
  const pad = 10;
  const narrow = r.w < 560;
  if (!narrow) {
    const th = Math.round(Math.max(64, Math.min(96, r.h * 0.17)));
    const y = pad + th + pad;
    const h = r.h - y - pad;
    const ew = Math.round((r.w - 3 * pad) * 0.56);
    return { tiles: { x: pad, y: pad, w: r.w - 2 * pad, h: th }, rows: 1, exp: { x: pad, y, w: ew, h }, side: { x: 2 * pad + ew, y, w: r.w - 3 * pad - ew, h }, narrow };
  }
  const th = Math.round(Math.max(130, Math.min(176, r.w * 0.42)));
  const y = pad + th + pad;
  const rest = r.h - y - pad;
  const eh = Math.round((rest - pad) * 0.56);
  return { tiles: { x: pad, y: pad, w: r.w - 2 * pad, h: th }, rows: 2, exp: { x: pad, y, w: r.w - 2 * pad, h: eh }, side: { x: pad, y: y + eh + pad, w: r.w - 2 * pad, h: rest - eh - pad }, narrow };
}

/** Wörter für die Vermutung je Probe */
export function guessWords(kind: TestKind): { ja: [string, string]; nein: [string, string]; q: [string, string] } {
  if (kind === 'staerke') return { q: ['Was passiert mit der braunen Lösung?', 'What happens to the brown solution?'], ja: ['wird blauschwarz', 'turns blue-black'], nein: ['bleibt braun', 'stays brown'] };
  if (kind === 'fett') return { q: ['Bleibt nach dem Trocknen ein Fleck?', 'Is a spot left after drying?'], ja: ['Fleck bleibt', 'spot stays'], nein: ['Fleck verschwindet', 'spot disappears'] };
  return { q: ['Wird der Teststreifen grün?', 'Does the test strip turn green?'], ja: ['wird grün', 'turns green'], nein: ['bleibt gelb', 'stays yellow'] };
}

/** Erklärung des Ergebnisses (kurz für die Einstiegsstufe, mit Werten für „vertieft“) */
export function explain(v: View, kind: TestKind, id: FoodId, simple: boolean): string {
  const f = FOOD[id];
  const lvl = testLevel(kind, id);
  const name = loc(v, f.short);
  const nf = (x: number) => v.fmt.num(x, x < 10 && x % 1 ? 1 : 0);
  const parts: string[] = [];
  if (kind === 'staerke') {
    if (lvl === 2) parts.push(T(v, `${cap(name)} enthält Stärke. Die Iod-Teilchen schlüpfen in die gewundene Stärke-Kette; dort sehen sie blauschwarz aus.`, `${cap(name)} contains starch. The iodine particles slip into the coiled starch chain; there they look blue-black.`));
    else if (lvl === 1) parts.push(T(v, `Nur etwas dunkler: ${name} enthält wenig Stärke.`, `Only a little darker: ${name} contains little starch.`));
    else parts.push(T(v, `Die Lösung bleibt braun: In ${name} ist keine Stärke nachweisbar.`, `The solution stays brown: no starch can be detected in ${name}.`));
    if (id === 'zucker' || id === 'traubenzucker') parts.push(T(v, 'Zucker ist zwar ein Kohlenhydrat, aber keine Stärke.', 'Sugar is a carbohydrate, but not starch.'));
    if (id === 'apfel') parts.push(T(v, 'Ein reifer Apfel enthält Zucker statt Stärke; ein unreifer färbt sich etwas.', 'A ripe apple contains sugar instead of starch; an unripe one turns a little dark.'));
    if (id === 'banane') parts.push(T(v, 'In einer reifen Banane ist der größte Teil der Stärke schon zu Zucker geworden.', 'In a ripe banana most of the starch has already turned into sugar.'));
    if (id === 'wasser') parts.push(T(v, 'Blindprobe: So sieht „keine Stärke“ aus.', 'Blank test: this is what “no starch” looks like.'));
    if (!simple) parts.push(T(v, `Richtwert: ${nf(f.starch)} g Stärke in 100 g.`, `Typical value: ${nf(f.starch)} g starch in 100 g.`));
  } else if (kind === 'fett') {
    if (lvl === 2) parts.push(T(v, `Ein durchscheinender Fleck bleibt: ${name} enthält viel Fett.`, `A see-through spot remains: ${name} contains a lot of fat.`));
    else if (lvl === 1) parts.push(T(v, `Ein schwacher Fleck bleibt: ${name} enthält etwas Fett.`, `A faint spot remains: ${name} contains some fat.`));
    else parts.push(T(v, `Kein Fleck bleibt: ${cap(name)} enthält kaum Fett.`, `No spot remains: ${name} contains hardly any fat.`));
    if (f.water > 30) parts.push(T(v, 'Der nasse Fleck vom Wasser verschwindet beim Trocknen. Wasser verdunstet, Fett nicht.', 'The wet spot from the water disappears while drying. Water evaporates, fat does not.'));
    if (lvl > 0) parts.push(T(v, 'Fett füllt die Luftlücken zwischen den Papierfasern, deshalb geht Licht hindurch.', 'Fat fills the air gaps between the paper fibres, so light passes through.'));
    if (!simple) parts.push(T(v, `Richtwert: ${nf(f.fat)} g Fett in 100 g.`, `Typical value: ${nf(f.fat)} g fat in 100 g.`));
  } else {
    if (lvl >= 2) parts.push(T(v, `Der Streifen wird ${lvl === 3 ? 'dunkelgrün' : 'grün'}: ${name} enthält Traubenzucker.`, `The strip turns ${lvl === 3 ? 'dark green' : 'green'}: ${name} contains glucose.`));
    else if (lvl === 1) parts.push(T(v, `Der Streifen wird hellgrün: ${name} enthält wenig Traubenzucker.`, `The strip turns light green: ${name} contains a little glucose.`));
    else parts.push(T(v, `Der Streifen bleibt gelb: kein Traubenzucker.`, `The strip stays yellow: no glucose.`));
    parts.push(T(v, `${cap(name)} enthält ${loc(v, f.sugars)}.`, `${cap(name)} contains ${loc(v, f.sugars)}.`));
    if (lvl === 0 && f.sugar > 1) parts.push(T(v, 'Der Teststreifen erkennt nur Traubenzucker. Andere Zucker passen nicht in sein „Schloss“.', 'The test strip only recognises glucose. Other sugars do not fit its “lock”.'));
    if (lvl === 0 && f.starch > 1) parts.push(T(v, 'Auch Stärke zeigt er nicht an: Die lange Kette passt nicht ins Schloss.', 'It does not show starch either: the long chain does not fit the lock.'));
    if (!simple) parts.push(T(v, `Richtwert: ${v.fmt.num(f.glucose, f.glucose < 10 && f.glucose % 1 ? 1 : 0)} g Traubenzucker in 100 g.`, `Typical value: ${v.fmt.num(f.glucose, f.glucose < 10 && f.glucose % 1 ? 1 : 0)} g glucose in 100 g.`));
  }
  return parts.join(' ');
}

/** Farbe eines Ergebnisses für Farbfeld und Skala */
export function levelColor(v: View, kind: TestKind, lvl: Level): string {
  if (kind === 'staerke') return lvl === 2 || lvl === 3 ? IODINE.blue : lvl === 1 ? IODINE.violet : IODINE.brown;
  if (kind === 'zucker') return STRIP_COLORS[lvl]!;
  return lvl === 0 ? (v.th.dark ? '#c8c2b4' : '#f3efe4') : lvl === 1 ? '#e8dcae' : '#d9c26a';
}

export function drawTest(v: View, r: Rect, s: TestState): void {
  const lay = testLayout(r);
  drawTiles(v, lay.tiles, TILES[s.kind], [s.food], { rows: lay.rows });
  clipTo(v, lay.exp, () => {
    if (s.kind === 'staerke') drawStarchExp(v, lay.exp, s);
    else if (s.kind === 'fett') drawFatExp(v, lay.exp, s);
    else drawSugarExp(v, lay.exp, s);
  });
  clipTo(v, lay.side, () => drawSide(v, lay.side, s));
}

function drawSide(v: View, r: Rect, s: TestState): void {
  const accent = v.th.series[s.kind === 'staerke' ? 4 : s.kind === 'fett' ? 3 : 2]!;
  card(v, r, accent);
  const done = finished(s);
  const lvl = testLevel(s.kind, s.food);
  const words = guessWords(s.kind);
  const title = done ? T(v, 'Ergebnis', 'Result') : s.ask ? T(v, 'Deine Vermutung', 'Your prediction') : T(v, 'Beobachte', 'Watch');
  let y = cardTitle(v, r, title, accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  // Farbskala unten
  const scaleH = r.h > 200 ? 46 : 0;
  const bottom = r.y + r.h - 10 - scaleH;
  if (scaleH) drawScale(v, { x: x0, y: bottom + 2, w, h: scaleH - 4 }, s.kind, done ? lvl : null);
  if (!done) {
    const q = T(v, words.q[0], words.q[1]);
    y += paragraph(v, q, x0, y, w, { size: 14, weight: 600, maxH: 44 }) + 8;
    if (s.ask) {
      const bh = Math.max(36, Math.min(48, (bottom - y - 50) / 2));
      const st = (k: Guess): 0 | 1 => (s.guess === k ? 1 : 0);
      bigButton(v, { x: x0, y, w, h: bh }, T(v, words.ja[0], words.ja[1]), 'guess:ja', st('ja'), accent, s.kind === 'fett' ? undefined : levelColor(v, s.kind, s.kind === 'zucker' ? 2 : 2));
      y += bh + 6;
      bigButton(v, { x: x0, y, w, h: bh }, T(v, words.nein[0], words.nein[1]), 'guess:nein', st('nein'), accent, s.kind === 'fett' ? undefined : levelColor(v, s.kind, 0));
      y += bh + 10;
    }
    const hint =
      s.ask && s.guess === 'offen'
        ? T(v, 'Tippe erst deine Vermutung an.', 'Tap your prediction first.')
        : s.running || started(s)
          ? s.kind === 'fett'
            ? T(v, '„Trocknen lassen“ und dann gegen das Licht halten.', '“Let it dry”, then hold it up to the light.')
            : T(v, 'Warte, bis die Zeit um ist …', 'Wait until the time is up …')
          : s.kind === 'staerke'
            ? T(v, 'Dann „Tropfen geben“.', 'Then “Add a drop”.')
            : T(v, 'Dann „Streifen eintauchen“.', 'Then “Dip the strip”.');
    if (y < bottom - 16) paragraph(v, hint, x0, y, w, { size: 13.5, color: s.warn ? v.th.series[1] : v.th.muted, weight: s.warn ? 700 : 400, maxH: bottom - y - 4 });
    return;
  }
  // Ergebnis: Farbfeld und Wort
  const word = loc(v, LEVEL_WORDS[s.kind][lvl]!);
  const sw = 26;
  const g = v.g;
  g.save();
  roundRect(g, x0, y, sw, sw, 6);
  g.fillStyle = levelColor(v, s.kind, lvl);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  const posText = lvl > 0 ? T(v, 'positiv', 'positive') : T(v, 'negativ', 'negative');
  const head = `${cap(word)} · ${posText}`;
  label(v, measure(v, head, 16, 700) <= w - sw - 10 ? head : cap(word), x0 + sw + 10, y + sw / 2, { size: 16, weight: 700 });
  y += sw + 10;
  if (s.ask && s.guess !== 'offen') {
    const ok = (s.guess === 'ja') === lvl > 0;
    const fb = ok ? T(v, '✓ Deine Vermutung stimmt.', '✓ Your prediction is right.') : T(v, '✗ Deine Vermutung stimmt nicht.', '✗ Your prediction is not right.');
    label(v, fb, x0, y + 8, { size: 14, weight: 700, color: ok ? v.th.series[2] : v.th.series[1] });
    y += 24;
  }
  paragraph(v, explain(v, s.kind, s.food, s.simple), x0, y, w, { size: 13.5, maxH: bottom - y - 4 });
}

/** kurze Wörter unter der Skala */
const SCALE_WORDS: Record<TestKind, [string, string][]> = {
  staerke: [
    ['braun', 'brown'],
    ['dunkel', 'dark'],
    ['blauschwarz', 'blue-black'],
  ],
  fett: [
    ['kein Fleck', 'no spot'],
    ['schwach', 'faint'],
    ['deutlich', 'clear'],
  ],
  zucker: [
    ['kein', 'none'],
    ['wenig', 'little'],
    ['mittel', 'medium'],
    ['viel', 'a lot'],
  ],
};

/** Vergleichsskala unten in der Ergebniskarte; der erreichte Wert ist umrandet. */
function drawScale(v: View, r: Rect, kind: TestKind, lvl: Level | null): void {
  const steps: Level[] = kind === 'zucker' ? [0, 1, 2, 3] : [0, 1, 2];
  const gap = 5;
  const bw = (r.w - gap * (steps.length - 1)) / steps.length;
  const g = v.g;
  label(v, T(v, 'Vergleich:', 'Compare:'), r.x, r.y + 6, { size: 11.5, color: v.th.muted });
  steps.forEach((s, i) => {
    const x = r.x + i * (bw + gap);
    const y = r.y + 14;
    const h = Math.max(10, r.h - 30);
    g.save();
    roundRect(g, x, y, bw, h, 4);
    g.fillStyle = levelColor(v, kind, s);
    g.fill();
    const hit = lvl !== null && (lvl === s || (kind !== 'zucker' && lvl === 3 && s === 2));
    g.strokeStyle = hit ? v.th.text : withAlpha(v.th.text, 0.25);
    g.lineWidth = hit ? 2.5 : 1;
    g.stroke();
    g.restore();
    const word = SCALE_WORDS[kind][s]![v.lang === 'de' ? 0 : 1];
    let size = 11.5;
    while (size > 11 && measure(v, word, size) > bw) size -= 0.5;
    if (measure(v, word, size) <= bw + gap) label(v, word, x + bw / 2, y + h + 8, { size, align: 'center', color: hit ? v.th.text : v.th.muted, weight: hit ? 700 : 400 });
  });
}
