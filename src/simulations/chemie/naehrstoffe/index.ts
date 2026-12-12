import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import { DROP_T, DRY_T, energy, FOOD, FOODS, isFood, LEVEL_WORDS, levelSign, mysteryFood, STRIP_WAIT, TEST_KINDS, testLevel, type FoodId, type Localized, type TestKind } from './model';
import { drawDetective } from './scene-detective';
import { drawEnergy } from './scene-energy';
import { drawQuiz } from './scene-quiz';
import { drawTest, finished, type Guess } from './scene-test';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'staerke' | 'fett' | 'zucker' | 'detektiv' | 'brennwert' | 'ueben';

/** Zeitraffer: Modellzeit je Sekunde Echtzeit */
const SPEED: Record<'ts' | 'tf' | 'tz', number> = { ts: 1.2, tf: 2.2, tz: 13 };

const foodOptions = FOODS.map((f) => ({ value: f, label: FOOD[f].name }));
const isTest = (m: string): m is TestKind => m === 'staerke' || m === 'fett' || m === 'zucker';
const timeKey = (m: TestKind): 'ts' | 'tf' | 'tz' => (m === 'staerke' ? 'ts' : m === 'fett' ? 'tf' : 'tz');
const END: Record<'ts' | 'tf' | 'tz', number> = { ts: DROP_T, tf: DRY_T, tz: STRIP_WAIT };

/**
 * Nährstoffe nachweisen (Klasse 5–7): Stärke mit Iod-Kaliumiodid-Lösung,
 * Fettfleckprobe und Traubenzucker-Teststreifen an 20 Lebensmitteln, erst
 * vermuten, dann prüfen (Stoff); Stärke-Schraube mit Iod, Papierfasern mit
 * Fett, Zuckerringe und das Schloss des Streifens (Teilchen); Ergebnistabelle,
 * Nährwerte und Brennwert-Balken (Symbol); dazu 12 Aufgaben.
 */
export default defineSimulation({
  id: 'naehrstoffe',
  animated: true,
  animatedIf: (v) => v.mode === 'staerke' || v.mode === 'fett' || v.mode === 'zucker',
  layout: { aspect: 1.65, aspectNarrow: 0.5 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'staerke', label: L('Stärke nachweisen', 'Testing for starch') },
        { value: 'fett', label: L('Fettfleckprobe', 'Grease-spot test') },
        { value: 'zucker', label: L('Traubenzucker-Teststreifen', 'Glucose test strip') },
        { value: 'detektiv', label: L('Lebensmittel-Detektiv', 'Food detective') },
        { value: 'brennwert', label: L('Brennwert vergleichen', 'Comparing energy values') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'staerke',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Einstieg', 'basic') },
        { value: 'vertieft', label: L('vertieft', 'advanced') },
      ],
      default: 'einfach',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'ld', type: 'choice', label: L('Lebensmittel', 'Food'), options: foodOptions, default: 'kartoffel', visibleIf: (v) => v.mode === 'staerke' || v.mode === 'fett' || v.mode === 'zucker' || (v.mode === 'detektiv' && !v.ub) },
    { key: 'ask', type: 'boolean', label: L('Erst vermuten', 'Predict first'), default: true, visibleIf: (v) => v.mode === 'staerke' || v.mode === 'fett' || v.mode === 'zucker' },
    {
      key: 'vm',
      type: 'choice',
      label: L('Deine Vermutung', 'Your prediction'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'ja', label: L('Nachweis klappt', 'test is positive') },
        { value: 'nein', label: L('Nachweis klappt nicht', 'test is negative') },
      ],
      default: 'offen',
      visibleIf: (v) => (v.mode === 'staerke' || v.mode === 'fett' || v.mode === 'zucker') && !!v.ask,
    },
    { key: 'ts', type: 'number', label: L('Zeit nach dem Tropfen', 'Time after the drop'), min: 0, max: DROP_T, step: 0.5, default: 0, unit: 's', visibleIf: (v) => v.mode === 'staerke' },
    { key: 'tf', type: 'number', label: L('Trockenzeit', 'Drying time'), min: 0, max: DRY_T, step: 1, default: 0, unit: 'min', visibleIf: (v) => v.mode === 'fett' },
    { key: 'li', type: 'boolean', label: L('Gegen das Licht halten', 'Hold up to the light'), default: false, visibleIf: (v) => v.mode === 'fett' },
    { key: 'tz', type: 'number', label: L('Wartezeit des Streifens', 'Waiting time of the strip'), min: 0, max: STRIP_WAIT, step: 5, default: 0, unit: 's', visibleIf: (v) => v.mode === 'zucker' },
    { key: 'tl', type: 'boolean', label: L('Teilchenbild', 'Particle picture'), default: true, visibleIf: (v) => v.mode === 'staerke' || v.mode === 'fett' || v.mode === 'zucker' },
    { key: 'ub', type: 'boolean', label: L('Unbekannte Probe', 'Unknown sample'), default: false, visibleIf: (v) => v.mode === 'detektiv' },
    { key: 'ux', type: 'number', label: L('Nummer der Probe', 'Sample number'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => v.mode === 'detektiv' && !!v.ub },
    { key: 'ds', type: 'number', label: L('Erledigte Proben', 'Tests done'), min: 0, max: 3, step: 1, default: 0, visibleIf: (v) => v.mode === 'detektiv' },
    { key: 'rt', type: 'choice', label: L('Dein Tipp', 'Your guess'), options: [{ value: 'offen', label: L('noch offen', 'not yet') }, ...foodOptions], default: 'offen', visibleIf: (v) => v.mode === 'detektiv' && !!v.ub },
    { key: 'la', type: 'choice', label: L('Lebensmittel A', 'Food A'), options: foodOptions, default: 'schokolade', visibleIf: (v) => v.mode === 'brennwert' },
    { key: 'lb', type: 'choice', label: L('Lebensmittel B', 'Food B'), options: foodOptions, default: 'apfel', visibleIf: (v) => v.mode === 'brennwert' },
    { key: 'pa', type: 'number', label: L('Portion A', 'Portion A'), min: 10, max: 300, step: 5, default: 100, unit: 'g', visibleIf: (v) => v.mode === 'brennwert' && v.lvl === 'vertieft' },
    { key: 'pb', type: 'number', label: L('Portion B', 'Portion B'), min: 10, max: 300, step: 5, default: 100, unit: 'g', visibleIf: (v) => v.mode === 'brennwert' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'staerke'
      ? L('Lebensmittel antippen, vermuten, dann „Tropfen geben“.', 'Tap a food, predict, then “Add a drop”.')
      : v.mode === 'fett'
        ? L('Lebensmittel antippen, vermuten, dann „Trocknen lassen“ und gegen das Licht halten.', 'Tap a food, predict, then “Let it dry” and hold it up to the light.')
        : v.mode === 'zucker'
          ? L('Lebensmittel antippen, vermuten, dann „Streifen eintauchen“.', 'Tap a food, predict, then “Dip the strip”.')
          : v.mode === 'detektiv'
            ? L('„Nächste Probe“ macht einen Test nach dem anderen. Oder: „Unbekannte Probe“ und raten.', '“Next test” does one test after the other. Or: “Unknown sample” and guess.')
            : v.mode === 'brennwert'
              ? L('Tippe A oder B an und dann ein Lebensmittel oben.', 'Tap A or B and then a food at the top.')
              : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'drop', label: L('Tropfen geben', 'Add a drop'), primary: true, visibleIf: (v) => v.mode === 'staerke' },
    { id: 'dry', label: L('Trocknen lassen', 'Let it dry'), primary: true, visibleIf: (v) => v.mode === 'fett' },
    { id: 'light', label: L('Gegen das Licht', 'Up to the light'), visibleIf: (v) => v.mode === 'fett' },
    { id: 'dip', label: L('Streifen eintauchen', 'Dip the strip'), primary: true, visibleIf: (v) => v.mode === 'zucker' },
    { id: 'again', label: L('Neu anfangen', 'Start again'), visibleIf: (v) => v.mode === 'staerke' || v.mode === 'fett' || v.mode === 'zucker' },
    { id: 'next', label: L('Nächste Probe', 'Next test'), primary: true, visibleIf: (v) => v.mode === 'detektiv' },
    { id: 'all', label: L('Alle Proben', 'All tests'), visibleIf: (v) => v.mode === 'detektiv' },
    { id: 'mystery', label: L('Unbekannte Probe', 'Unknown sample'), visibleIf: (v) => v.mode === 'detektiv' },
    { id: 'swap', label: L('A und B tauschen', 'Swap A and B'), visibleIf: (v) => v.mode === 'brennwert' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Richtwert', 'Typical value'), spoiler: true },
  ],
  presets: [
    { id: 'kartoffel', label: L('Kartoffel: Stärke wird blauschwarz', 'Potato: starch turns blue-black'), values: { mode: 'staerke', ld: 'kartoffel', ask: false, vm: 'offen', ts: DROP_T, tl: true } },
    { id: 'apfel', label: L('Apfel: kein Stärkenachweis', 'Apple: no starch'), values: { mode: 'staerke', ld: 'apfel', ask: false, vm: 'offen', ts: DROP_T, tl: true } },
    { id: 'butter', label: L('Butter hinterlässt einen Fettfleck', 'Butter leaves a grease spot'), values: { mode: 'fett', ld: 'butter', ask: false, vm: 'offen', tf: DRY_T, li: true, tl: true } },
    { id: 'wasser', label: L('Wasser verdunstet, Fett bleibt', 'Water evaporates, fat stays'), values: { mode: 'fett', ld: 'milch', ask: false, vm: 'offen', tf: 2, li: false, tl: true } },
    { id: 'honig', label: L('Honig enthält Traubenzucker', 'Honey contains glucose'), values: { mode: 'zucker', ld: 'honig', ask: false, vm: 'offen', tz: STRIP_WAIT, tl: true } },
    { id: 'zucker', label: L('Haushaltszucker: Der Streifen bleibt gelb', 'Table sugar: the strip stays yellow'), values: { mode: 'zucker', ld: 'zucker', ask: false, vm: 'offen', tz: STRIP_WAIT, tl: true } },
    { id: 'chips', label: L('Chips untersuchen: Stärke und Fett', 'Testing crisps: starch and fat'), values: { mode: 'detektiv', ld: 'chips', ub: false, ds: 3 } },
    { id: 'raetsel', label: L('Unbekannte Probe erraten', 'Guess an unknown sample'), values: { mode: 'detektiv', ub: true, ux: 3, ds: 0, rt: 'offen' } },
    { id: 'schoko', label: L('Brennwert: Schokolade gegen Apfel', 'Energy: chocolate versus apple'), values: { mode: 'brennwert', la: 'schokolade', lb: 'apfel', pa: 100, pb: 100 } },
    { id: 'nuesse', label: L('Nüsse: wenig Gramm, viel Energie', 'Nuts: few grams, a lot of energy'), values: { mode: 'brennwert', lvl: 'vertieft', la: 'nuesse', lb: 'gummibaerchen', pa: 30, pb: 30 } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    kartoffel: 'kartoffel.webp',
    brot: 'brot.webp',
    nudeln: 'nudeln.webp',
    haferflocken: 'haferflocken.webp',
    apfel: 'apfel.webp',
    banane: 'banane.webp',
    traubenzucker: 'traubenzucker.webp',
    zucker: 'zucker.webp',
    honig: 'honig.webp',
    gummibaerchen: 'gummibaerchen.webp',
    milch: 'milch.webp',
    butter: 'butter.webp',
    oel: 'oel.webp',
    nuesse: 'nuesse.webp',
    chips: 'chips.webp',
    kaese: 'kaese.webp',
    schokolade: 'schokolade.webp',
    gurke: 'gurke.webp',
    apfelsaft: 'apfelsaft.webp',
    wasser: 'wasser.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasS'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    let colors = readAtomColors();

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    new TapTarget(surfaceEl, {
      hit: (px, py) => {
        const x = px / scale;
        const y = py / scale;
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i]!;
          if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id;
        }
        return null;
      },
      onTap: (id) => tap(id),
    });

    let running = false;
    let runT = 0;
    let warnUntil = 0;
    let slot: 'a' | 'b' = 'b';
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl !== 'vertieft';
    const still = () => prefersReducedMotion();
    const play = () => {
      if (!still()) ctx.clock.play();
    };
    const foodOf = (k: string, fallback: FoodId): FoodId => (isFood(k) ? k : fallback);
    const ld = () => foodOf(p.ld, 'kartoffel');
    const detFood = (): FoodId => (p.ub ? mysteryFood(p.ux) : ld());
    const now = (key: 'ts' | 'tf' | 'tz') => (running ? runT : (p[key] as number));
    const guess = (): Guess => (p.vm === 'ja' || p.vm === 'nein' ? p.vm : 'offen');

    function tap(id: string): void {
      const [kind, val] = id.split(':');
      if (kind === 'opt' || id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      if (kind === 'food' && val && isFood(val)) {
        if (p.mode === 'brennwert') {
          ctx.set(slot === 'a' ? { la: val } : { lb: val });
          return;
        }
        running = false;
        ctx.set({ ld: val, vm: 'offen', ts: 0, tf: 0, tz: 0, ds: 0, li: false });
        return;
      }
      if (kind === 'slot' && (val === 'a' || val === 'b')) {
        slot = val;
        ctx.requestRender();
        return;
      }
      if (kind === 'guess' && (val === 'ja' || val === 'nein')) {
        if (isTest(p.mode) && !finished({ kind: p.mode, t: now(timeKey(p.mode)) })) ctx.set({ vm: val });
        return;
      }
      if (kind === 'rt' && val && isFood(val)) {
        ctx.set({ rt: val });
        return;
      }
    }

    const runCheck = () => {
      const res = checkTask(task, p.qa);
      verdict = res;
      if (res === 'invalid') return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(ctx.t(res === 'ok' ? 'qOk' : 'qNo'));
    };

    const word = (kind: TestKind, f: FoodId) => LEVEL_WORDS[kind][testLevel(kind, f)]![ctx.lang];
    const nf = (x: number) => fmt.num(x, x < 10 && x % 1 ? 1 : 0);

    const updateReadouts = () => {
      const mode = p.mode as Mode;
      let key = '–';
      if (isTest(mode)) {
        const f = ld();
        const name = FOOD[f].short[ctx.lang];
        const tk = timeKey(mode);
        const t = now(tk);
        const done = finished({ kind: mode, t });
        const cap = name.charAt(0).toUpperCase() + name.slice(1);
        if (mode === 'staerke') ctx.readout('info', t > 0 ? tr('rdStarch', { f: cap, r: done ? word(mode, f) : '…' }) : tr('rdWait', { f: cap }));
        else if (mode === 'fett') ctx.readout('info', tr('rdFat', { f: cap, t: fmt.num(t, 0), r: done ? word(mode, f) : '…' }));
        else ctx.readout('info', t > 0 ? tr('rdSugar', { f: cap, t: fmt.num(t, 0), r: done ? word(mode, f) : '…' }) : tr('rdWait', { f: cap }));
        const fd = FOOD[f];
        key = tr(mode === 'staerke' ? 'keyStarch' : mode === 'fett' ? 'keyFat' : 'keySugar', { s: nf(mode === 'staerke' ? fd.starch : mode === 'fett' ? fd.fat : fd.glucose) });
      } else if (mode === 'detektiv') {
        const f = detFood();
        const name = p.ub ? '?' : FOOD[f].short[ctx.lang];
        ctx.readout('info', tr('rdDet', { f: name.charAt(0).toUpperCase() + name.slice(1), k: Math.max(0, Math.min(3, p.ds)) }));
        const [a, b, c] = TEST_KINDS.map((k, i) => (i < p.ds ? levelSign(testLevel(k, f)) : '?'));
        key = tr('keyDet', { a: a!, b: b!, c: c! });
      } else if (mode === 'brennwert') {
        const a = foodOf(p.la, 'schokolade');
        const b = foodOf(p.lb, 'apfel');
        const ma = simple() ? 100 : p.pa;
        const mb = simple() ? 100 : p.pb;
        ctx.readout('info', tr('rdEnergy', { a: `${FOOD[a].short[ctx.lang]} (${fmt.num(ma, 0)} g)`, ka: fmt.num(Math.round(energy(a, ma).kj), 0), b: `${FOOD[b].short[ctx.lang]} (${fmt.num(mb, 0)} g)`, kb: fmt.num(Math.round(energy(b, mb).kj), 0) }));
        key = tr('keyEnergy', { a: fmt.num(Math.round(energy(a).kj), 0), b: fmt.num(Math.round(energy(b).kj), 0) });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { staerke: 'canvasS', fett: 'canvasF', zucker: 'canvasZ', detektiv: 'canvasD', brennwert: 'canvasE', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasS';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    /** Probe im Zeitraffer starten; ohne Bewegung gleich ans Ende */
    const start = (key: 'ts' | 'tf' | 'tz') => {
      if (p.ask && guess() === 'offen') {
        warnUntil = time + 2.5;
        ctx.announce(ctx.t('guessFirst'));
        play();
        ctx.requestRender();
        return;
      }
      if (still()) {
        running = false;
        ctx.set({ [key]: END[key] });
        return;
      }
      running = true;
      runT = 0;
      if (p[key] !== 0) ctx.set({ [key]: 0 });
      play();
    };

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (!fresh && source === 'input' && ['ts', 'tf', 'tz', 'mode', 'ld'].some((k) => changed.has(k))) running = false;
        // Anderes Lebensmittel: neue Vermutung, Probe von vorn (nur bei eigener Eingabe, nicht bei geteilten Links)
        if (source === 'input' && changed.has('ld') && !changed.has('vm')) ctx.set({ vm: 'offen', ts: 0, tf: 0, tz: 0, ds: 0 });
        if (source === 'input' && (changed.has('ux') || changed.has('ub')) && !changed.has('ds')) ctx.set({ ds: 0, rt: 'offen' });
        if (isTest(p.mode)) play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'drop') return start('ts');
        if (id === 'dry') return start('tf');
        if (id === 'dip') return start('tz');
        if (id === 'light') {
          ctx.set({ li: !p.li });
          return;
        }
        if (id === 'again') {
          running = false;
          ctx.set({ vm: 'offen', ts: 0, tf: 0, tz: 0, li: false });
          return;
        }
        if (id === 'next') {
          ctx.set({ ds: p.ds >= 3 ? 0 : p.ds + 1 });
          return;
        }
        if (id === 'all') {
          ctx.set({ ds: 3 });
          return;
        }
        if (id === 'mystery') {
          ctx.set({ ub: true, ux: p.ub ? (p.ux >= 99 ? 1 : p.ux + 1) : p.ux, ds: 0, rt: 'offen' });
          return;
        }
        if (id === 'swap') {
          ctx.set({ la: p.lb, lb: p.la, pa: p.pb, pb: p.pa });
          return;
        }
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        time += h;
        if (running && isTest(p.mode)) {
          const key = timeKey(p.mode);
          runT = Math.min(END[key], runT + h * SPEED[key]);
          if (runT >= END[key]) {
            running = false;
            if (p[key] !== END[key]) ctx.set({ [key]: END[key] });
          }
        }
        if (still() && !running && time > warnUntil) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        running = false;
      },
      render() {
        const g = surfaceEl.begin();
        colors = readAtomColors(surfaceEl.canvas);
        const k = Math.max(1, Math.min(1.5, Math.min(surfaceEl.width / 900, surfaceEl.height / 520)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surfaceEl.width / k, h: surfaceEl.height / k };
        hits = [];
        const v: View = {
          g,
          th: ctx.theme,
          colors,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: still(),
        };
        const mode = p.mode as Mode;
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (isTest(mode)) {
          const key = timeKey(mode);
          drawTest(v, r, {
            kind: mode,
            food: ld(),
            t: now(key),
            running,
            ask: p.ask,
            guess: guess(),
            particles: p.tl,
            simple: simple(),
            light: p.li,
            warn: time < warnUntil,
          });
        } else if (mode === 'detektiv') {
          drawDetective(v, r, { food: detFood(), done: Math.max(0, Math.min(3, Math.round(p.ds))), unknown: p.ub, n: p.ux, guess: p.rt, simple: simple() });
        } else if (mode === 'brennwert') {
          drawEnergy(v, r, { a: foodOf(p.la, 'schokolade'), b: foodOf(p.lb, 'apfel'), ma: simple() ? 100 : p.pa, mb: simple() ? 100 : p.pb, slot, simple: simple() });
        } else {
          drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries: qTries, score });
        }
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => tap(h.id) })));
        }
      },
      destroy: () => surfaceEl.destroy(),
    };
  },
});
