import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  airMass,
  breath,
  burnTime,
  candleAt,
  GAS,
  GASES,
  isGas,
  isRoom,
  jarLime,
  LIME_END,
  LIME_T,
  LIME_WORDS,
  limeAt,
  limeLevel,
  limeMethod,
  mysteryGas,
  MYSTERY,
  partVolume,
  ROOM,
  ROOMS,
  SPLINT_T,
  SPLINT_WORDS,
  splint,
  type GasId,
  type Localized,
} from './model';
import { drawAirView, type AirView } from './scene-air';
import { drawBreathView } from './scene-breath';
import { CANDLE_T, candleEnd, drawCandleView } from './scene-candle';
import { drawDetective } from './scene-detective';
import { drawLimeView } from './scene-lime';
import { drawQuiz } from './scene-quiz';
import { drawSplintView, splintDone } from './scene-splint';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'teile' | 'span' | 'kalk' | 'atem' | 'kerze' | 'detektiv' | 'ueben';
type TimeKey = 'tg' | 'tk' | 'tc';

const gasOptions = GASES.map((g) => ({ value: g, label: GAS[g].name }));
const roomOptions = ROOMS.map((r) => ({ value: r, label: ROOM[r].name }));
const isMode = (m: unknown, ...ms: Mode[]) => (ms as string[]).includes(String(m));
const askModes: Mode[] = ['teile', 'span', 'kalk', 'atem', 'kerze'];

/**
 * Luft und ihre Bestandteile (Klasse 5–7): Zusammensetzung als Kreis,
 * Balken und Teilchenbild, Glimmspanprobe, Kalkwasser, Einatem- und
 * Ausatemluft, Kerze unter dem Glas und ein Gas-Detektiv; immer erst
 * vermuten, dann prüfen. Dazu 12 Aufgaben.
 */
export default defineSimulation({
  id: 'luft',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  layout: { aspect: 1.5, aspectNarrow: 0.5 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'teile', label: L('Woraus besteht Luft?', 'What is air made of?') },
        { value: 'span', label: L('Glimmspanprobe', 'Glowing-splint test') },
        { value: 'kalk', label: L('Kalkwasserprobe', 'Limewater test') },
        { value: 'atem', label: L('Einatmen und Ausatmen', 'Breathing in and out') },
        { value: 'kerze', label: L('Kerze unter dem Glas', 'Candle under a glass') },
        { value: 'detektiv', label: L('Gas-Detektiv', 'Gas detective') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'teile',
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
    { key: 'ask', type: 'boolean', label: L('Erst vermuten', 'Predict first'), default: true, visibleIf: (v) => isMode(v.mode, ...askModes) },
    // Zusammensetzung
    {
      key: 'dar',
      type: 'choice',
      label: L('Darstellung', 'Display'),
      options: [
        { value: 'kreis', label: L('Kreis', 'pie') },
        { value: 'balken', label: L('Balken', 'bars') },
        { value: 'teilchen', label: L('Teilchen', 'particles') },
      ],
      default: 'kreis',
      visibleIf: (v) => v.mode === 'teile',
    },
    {
      key: 'vt',
      type: 'choice',
      label: L('Deine Vermutung', 'Your prediction'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'o2', label: L('Sauerstoff', 'oxygen') },
        { value: 'n2', label: L('Stickstoff', 'nitrogen') },
        { value: 'co2', label: L('Kohlenstoffdioxid', 'carbon dioxide') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'teile' && !!v.ask,
    },
    { key: 'rm', type: 'choice', label: L('Raum voll Luft', 'Space full of air'), options: roomOptions, default: 'glas', visibleIf: (v) => v.mode === 'teile' },
    { key: 'zt', type: 'boolean', label: L('2500 Teilchen', '2500 particles'), default: false, visibleIf: (v) => v.mode === 'teile' && v.dar === 'teilchen' && v.lvl === 'vertieft' },
    // Glimmspan
    { key: 'ga', type: 'choice', label: L('Gas im Zylinder', 'Gas in the jar'), options: gasOptions, default: 'luft', visibleIf: (v) => v.mode === 'span' },
    {
      key: 'vs',
      type: 'choice',
      label: L('Deine Vermutung', 'Your prediction'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'auf', label: L('flammt auf', 'bursts into flame') },
        { value: 'glimmt', label: L('glimmt weiter', 'keeps glowing') },
        { value: 'aus', label: L('erlischt', 'goes out') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'span' && !!v.ask,
    },
    { key: 'tg', type: 'number', label: L('Zeit im Zylinder', 'Time in the jar'), min: 0, max: SPLINT_T, step: 0.1, default: 0, unit: 's', visibleIf: (v) => v.mode === 'span' },
    // Kalkwasser
    { key: 'gk', type: 'choice', label: L('Gas ins Kalkwasser', 'Gas into limewater'), options: gasOptions, default: 'ausatem', visibleIf: (v) => v.mode === 'kalk' },
    {
      key: 'vk',
      type: 'choice',
      label: L('Deine Vermutung', 'Your prediction'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'ja', label: L('wird trüb', 'turns cloudy') },
        { value: 'nein', label: L('bleibt klar', 'stays clear') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'kalk' && !!v.ask,
    },
    { key: 'tk', type: 'number', label: L('Zeit', 'Time'), min: 0, max: LIME_T, step: 1, default: 0, unit: 's', visibleIf: (v) => v.mode === 'kalk' },
    { key: 'tl', type: 'boolean', label: L('Teilchenbild', 'Particle picture'), default: true, visibleIf: (v) => isMode(v.mode, 'span', 'kalk', 'atem') },
    // Atmen
    {
      key: 'va',
      type: 'choice',
      label: L('Deine Vermutung', 'Your prediction'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'kein', label: L('kein Sauerstoff', 'no oxygen') },
        { value: 'weniger', label: L('etwas weniger', 'a bit less') },
        { value: 'gleich', label: L('genauso viel', 'just as much') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'atem' && !!v.ask,
    },
    { key: 'af', type: 'number', label: L('Atemzüge pro Minute', 'Breaths per minute'), min: 8, max: 40, step: 1, default: 15, visibleIf: (v) => v.mode === 'atem' && v.lvl === 'vertieft' },
    { key: 'av', type: 'number', label: L('Luft je Atemzug', 'Air per breath'), min: 0.3, max: 2, step: 0.1, default: 0.5, unit: 'L', visibleIf: (v) => v.mode === 'atem' && v.lvl === 'vertieft' },
    // Kerze
    { key: 'zw', type: 'boolean', label: L('Zwei Gläser vergleichen', 'Compare two glasses'), default: true, visibleIf: (v) => v.mode === 'kerze' },
    { key: 'vg', type: 'number', label: L('Glas A', 'Glass A'), min: 0.25, max: 5, step: 0.25, default: 1, unit: 'L', visibleIf: (v) => v.mode === 'kerze' },
    { key: 'vh', type: 'number', label: L('Glas B', 'Glass B'), min: 0.25, max: 5, step: 0.25, default: 2, unit: 'L', visibleIf: (v) => v.mode === 'kerze' && !!v.zw },
    {
      key: 'vc',
      type: 'choice',
      label: L('Deine Vermutung', 'Your prediction'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'leer', label: L('kein Sauerstoff mehr', 'no oxygen left') },
        { value: 'rest', label: L('noch etwa 16 %', 'still about 16%') },
        { value: 'voll', label: L('noch 21 %', 'still 21%') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'kerze' && !!v.ask,
    },
    { key: 'tc', type: 'number', label: L('Zeit unter dem Glas', 'Time under the glass'), min: 0, max: CANDLE_T, step: 0.5, default: 0, unit: 's', visibleIf: (v) => v.mode === 'kerze' },
    // Detektiv
    { key: 'ux', type: 'number', label: L('Nummer des Gases', 'Gas number'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => v.mode === 'detektiv' },
    { key: 'ds', type: 'number', label: L('Erledigte Proben', 'Tests done'), min: 0, max: 2, step: 1, default: 0, visibleIf: (v) => v.mode === 'detektiv' },
    { key: 'rt', type: 'choice', label: L('Dein Tipp', 'Your guess'), options: [{ value: 'offen', label: L('noch offen', 'not yet') }, ...MYSTERY.map((g) => ({ value: g, label: GAS[g].name }))], default: 'offen', visibleIf: (v) => v.mode === 'detektiv' },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'teile'
      ? L('Erst vermuten, dann Darstellung und Raum wählen.', 'Predict first, then choose a display and a space.')
      : v.mode === 'span'
        ? L('Gas antippen, vermuten, dann „Span hineinhalten“.', 'Tap a gas, predict, then “Insert the splint”.')
        : v.mode === 'kalk'
          ? L('Gas antippen, vermuten, dann „Gas einleiten“.', 'Tap a gas, predict, then “Pass the gas in”.')
          : v.mode === 'atem'
            ? L('Vermute, wie viel Sauerstoff in der Ausatemluft ist.', 'Predict how much oxygen is in exhaled air.')
            : v.mode === 'kerze'
              ? L('Vermuten, dann „Glas überstülpen“. Glasgröße mit A und B ändern.', 'Predict, then “Put the glass over”. Change the glass size with A and B.')
              : v.mode === 'detektiv'
                ? L('„Nächste Probe“ macht einen Test nach dem anderen, dann tippen.', '“Next test” does one test after the other, then guess.')
                : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'insert', label: L('Span hineinhalten', 'Insert the splint'), primary: true, visibleIf: (v) => v.mode === 'span' },
    { id: 'flow', label: L('Gas einleiten', 'Pass the gas in'), primary: true, visibleIf: (v) => v.mode === 'kalk' },
    { id: 'cover', label: L('Glas überstülpen', 'Put the glass over'), primary: true, visibleIf: (v) => v.mode === 'kerze' },
    { id: 'again', label: L('Neu anfangen', 'Start again'), visibleIf: (v) => isMode(v.mode, 'span', 'kalk', 'kerze', 'teile', 'atem') },
    { id: 'next', label: L('Nächste Probe', 'Next test'), primary: true, visibleIf: (v) => v.mode === 'detektiv' },
    { id: 'mystery', label: L('Neues Gas', 'New gas'), visibleIf: (v) => v.mode === 'detektiv' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Richtwert', 'Typical value'), spoiler: true },
  ],
  presets: [
    { id: 'kreis', label: L('Luft: vier Fünftel Stickstoff', 'Air: four fifths nitrogen'), values: { mode: 'teile', ask: false, dar: 'kreis', rm: 'glas' } },
    { id: 'teilchen', label: L('100 Teilchen Luft', '100 particles of air'), values: { mode: 'teile', ask: false, dar: 'teilchen', rm: 'glas' } },
    { id: 'sauerstoff', label: L('Glimmspan in Sauerstoff', 'Glowing splint in oxygen'), values: { mode: 'span', ga: 'sauerstoff', ask: false, vs: 'offen', tg: SPLINT_T, tl: true } },
    { id: 'co2span', label: L('Glimmspan in Kohlenstoffdioxid', 'Glowing splint in carbon dioxide'), values: { mode: 'span', ga: 'co2', ask: false, vs: 'offen', tg: SPLINT_T, tl: true } },
    { id: 'pusten', label: L('Ausatemluft trübt Kalkwasser', 'Exhaled air turns limewater cloudy'), values: { mode: 'kalk', gk: 'ausatem', ask: false, vk: 'offen', tk: LIME_END.atem, tl: true } },
    { id: 'pumpe', label: L('Zimmerluft trübt Kalkwasser kaum', 'Room air hardly clouds limewater'), values: { mode: 'kalk', gk: 'luft', ask: false, vk: 'offen', tk: LIME_END.pumpe, tl: true } },
    { id: 'atem', label: L('Ausatemluft enthält noch Sauerstoff', 'Exhaled air still contains oxygen'), values: { mode: 'atem', ask: false, va: 'offen', tl: true } },
    { id: 'zweiglaeser', label: L('Kerze unter kleinem und großem Glas', 'Candle under a small and a large glass'), values: { mode: 'kerze', ask: false, vc: 'offen', zw: true, vg: 1, vh: 2, tc: Math.ceil(burnTime(2) * 2) / 2 } },
    { id: 'kerze16', label: L('Kerze erlischt bei 16 % Sauerstoff', 'Candle goes out at 16% oxygen'), values: { mode: 'kerze', lvl: 'vertieft', ask: false, vc: 'offen', zw: false, vg: 1, tc: Math.ceil(burnTime(1) * 2) / 2 } },
    { id: 'detektiv', label: L('Gas-Detektiv', 'Gas detective'), values: { mode: 'detektiv', ux: 1, ds: 0, rt: 'offen' } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    bench: 'labortisch.webp',
    himmel: 'himmel-huegel.webp',
    kerze: 'kerze.webp',
    holzspan: 'holzspan.webp',
    strohhalm: 'strohhalm.webp',
    luftpumpe: 'luftpumpe.webp',
    glas: 'luft-glas.webp',
    eimer: 'luft-eimer.webp',
    wanne: 'luft-badewanne.webp',
    auto: 'luft-auto-innen.webp',
    klasse: 'luft-klassenzimmer.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasT'));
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
    const gasOf = (k: string, fallback: GasId): GasId => (isGas(k) ? k : fallback);
    const ga = () => gasOf(p.ga, 'luft');
    const gk = () => gasOf(p.gk, 'ausatem');
    const timeKey = (): TimeKey | null => (p.mode === 'span' ? 'tg' : p.mode === 'kalk' ? 'tk' : p.mode === 'kerze' ? 'tc' : null);
    const endOf = (key: TimeKey): number => (key === 'tg' ? SPLINT_T : key === 'tk' ? LIME_END[limeMethod(gk())] : Math.min(CANDLE_T, candleEnd({ va: p.vg, vb: p.vh, two: p.zw })));
    /** Zeitraffer: Modellzeit je Sekunde Echtzeit */
    const speedOf = (key: TimeKey): number => (key === 'tg' ? 1 : Math.max(1.5, endOf(key) / 6));
    const now = (key: TimeKey) => (running && timeKey() === key ? runT : (p[key] as number));
    const guessKey = (): 'vt' | 'vs' | 'vk' | 'va' | 'vc' | null => (p.mode === 'teile' ? 'vt' : p.mode === 'span' ? 'vs' : p.mode === 'kalk' ? 'vk' : p.mode === 'atem' ? 'va' : p.mode === 'kerze' ? 'vc' : null);
    const guess = (): string => {
      const k = guessKey();
      return k ? String(p[k]) : 'offen';
    };
    const detGas = (): GasId => mysteryGas(p.ux);

    function tap(id: string): void {
      const [kind, val] = id.split(':');
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      if (kind === 'gas' && val && isGas(val)) {
        running = false;
        if (p.mode === 'span') ctx.set({ ga: val, vs: 'offen', tg: 0 });
        else if (p.mode === 'kalk') ctx.set({ gk: val, vk: 'offen', tk: 0 });
        return;
      }
      if (kind === 'guess' && val) {
        const k = guessKey();
        if (!k) return;
        const key = timeKey();
        if (key && now(key) > 0) return; // während und nach dem Versuch nicht mehr ändern
        ctx.set({ [k]: val });
        return;
      }
      if (kind === 'room' && val && isRoom(val)) {
        ctx.set({ rm: val });
        return;
      }
      if (kind === 'rt' && val && isGas(val)) {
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

    const nf = (x: number, d = 1) => fmt.num(x, x >= 100 ? 0 : d);
    const capf = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

    const updateReadouts = () => {
      const mode = p.mode as Mode;
      let key = '–';
      if (mode === 'teile') {
        const room = isRoom(p.rm) ? p.rm : 'glas';
        const litres = ROOM[room].litres;
        ctx.readout('info', tr('rdAir', { r: capf(ROOM[room].name[ctx.lang]), n: `${nf(partVolume('n2', litres, simple()), 2)} L`, o: `${nf(partVolume('o2', litres, simple()), 2)} L` }));
        const m = airMass(litres);
        key = tr('keyAir', { m: m >= 1000 ? `${nf(m / 1000, 1)} kg` : `${nf(m, 1)} g` });
      } else if (mode === 'span') {
        const g = ga();
        const t = now('tg');
        ctx.readout('info', t > 0 ? tr('rdSplint', { g: capf(GAS[g].short[ctx.lang]), r: splintDone(t) ? SPLINT_WORDS[splint(GAS[g].mix.o2)][ctx.lang] : '…' }) : tr('rdWait', { g: capf(GAS[g].short[ctx.lang]) }));
        key = tr('keyO2', { o: nf(GAS[g].mix.o2, GAS[g].mix.o2 % 1 ? 1 : 0) });
      } else if (mode === 'kalk') {
        const g = gk();
        const t = now('tk');
        ctx.readout('info', t > 0 ? tr('rdLime', { g: capf(GAS[g].short[ctx.lang]), r: LIME_WORDS[limeLevel(limeAt(g, t, !simple()))][ctx.lang], t: fmt.num(t, t % 1 ? 1 : 0) }) : tr('rdWait', { g: capf(GAS[g].short[ctx.lang]) }));
        key = tr('keyCo2', { c: fmt.num(GAS[g].mix.co2, GAS[g].mix.co2 < 1 ? 2 : 1) });
      } else if (mode === 'atem') {
        ctx.readout('info', tr('rdBreath', { o: fmt.num(16, 0), c: fmt.num(4, 0) }));
        const b = breath(simple() ? 15 : p.af, simple() ? 0.5 : p.av);
        key = tr('keyBreath', { o: fmt.num(b.o2PerMin, 2), c: fmt.num(b.co2PerMin, 2) });
      } else if (mode === 'kerze') {
        const t = now('tc');
        const st = candleAt(p.vg, t);
        ctx.readout('info', tr('rdCandle', { o: fmt.num(st.o2, 1), t: fmt.num(t, t % 1 ? 1 : 0) }));
        key = tr('keyCandle', { a: fmt.num(burnTime(p.vg), 1), b: p.zw ? ` · ${fmt.num(burnTime(p.vh), 1)} s` : '' });
      } else if (mode === 'detektiv') {
        const g = detGas();
        ctx.readout('info', tr('rdDet', { n: p.ux, k: Math.max(0, Math.min(2, p.ds)) }));
        const s = splint(GAS[g].mix.o2);
        key = tr('keyDet', { a: p.ds >= 1 ? SPLINT_WORDS[s === 'schwach' ? 'glimmt' : s][ctx.lang] : '?', b: p.ds >= 2 ? LIME_WORDS[jarLime(g)][ctx.lang] : '?' });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { teile: 'canvasT', span: 'canvasS', kalk: 'canvasK', atem: 'canvasA', kerze: 'canvasC', detektiv: 'canvasD', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasT';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    /** Versuch im Zeitraffer starten; ohne Bewegung gleich ans Ende */
    const start = (key: TimeKey) => {
      if (p.ask && guess() === 'offen') {
        warnUntil = time + 2.5;
        ctx.announce(ctx.t('guessFirst'));
        play();
        ctx.requestRender();
        return;
      }
      const end = endOf(key);
      if (still()) {
        running = false;
        ctx.set({ [key]: end });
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
        if (!fresh && source === 'input' && ['tg', 'tk', 'tc', 'mode', 'ga', 'gk', 'vg', 'vh', 'zw'].some((k) => changed.has(k))) running = false;
        // Anderes Gas bzw. Glas: neue Vermutung, Versuch von vorn (nur bei eigener Eingabe, nicht bei geteilten Links)
        if (source === 'input') {
          if (changed.has('ga') && !changed.has('vs')) ctx.set({ vs: 'offen', tg: 0 });
          if (changed.has('gk') && !changed.has('vk')) ctx.set({ vk: 'offen', tk: 0 });
          if ((changed.has('vg') || changed.has('vh') || changed.has('zw')) && !changed.has('tc')) ctx.set({ tc: 0 });
          if (changed.has('ux') && !changed.has('ds')) ctx.set({ ds: 0, rt: 'offen' });
        }
        if (p.mode !== 'ueben') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'insert') return start('tg');
        if (id === 'flow') return start('tk');
        if (id === 'cover') return start('tc');
        if (id === 'again') {
          running = false;
          const k = guessKey();
          ctx.set({ ...(k ? { [k]: 'offen' } : {}), tg: 0, tk: 0, tc: 0 });
          return;
        }
        if (id === 'next') {
          ctx.set({ ds: p.ds >= 2 ? 0 : p.ds + 1 });
          return;
        }
        if (id === 'mystery') {
          ctx.set({ ux: p.ux >= 99 ? 1 : p.ux + 1, ds: 0, rt: 'offen' });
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
        const key = timeKey();
        if (running && key) {
          const end = endOf(key);
          runT = Math.min(end, runT + h * speedOf(key));
          if (runT >= end) {
            running = false;
            if (p[key] !== end) ctx.set({ [key]: end });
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
        const warn = time < warnUntil;
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'teile') {
          const view: AirView = p.dar === 'balken' || p.dar === 'teilchen' ? p.dar : 'kreis';
          drawAirView(v, r, { view, room: isRoom(p.rm) ? p.rm : 'glas', many: p.zt, ask: p.ask, guess: p.vt, simple: simple(), warn });
        } else if (mode === 'span') {
          drawSplintView(v, r, { gas: ga(), t: now('tg'), running, ask: p.ask, guess: p.vs, particles: p.tl, simple: simple(), warn });
        } else if (mode === 'kalk') {
          drawLimeView(v, r, { gas: gk(), t: now('tk'), running, ask: p.ask, guess: p.vk, particles: p.tl, simple: simple(), warn });
        } else if (mode === 'atem') {
          drawBreathView(v, r, { perMin: simple() ? 15 : p.af, volume: simple() ? 0.5 : p.av, ask: p.ask, guess: p.va, particles: p.tl, simple: simple(), warn });
        } else if (mode === 'kerze') {
          drawCandleView(v, r, { va: p.vg, vb: p.vh, two: p.zw, t: now('tc'), running, ask: p.ask, guess: p.vc, simple: simple(), warn });
        } else if (mode === 'detektiv') {
          drawDetective(v, r, { gas: detGas(), done: Math.max(0, Math.min(2, Math.round(p.ds))), n: p.ux, guess: p.rt, simple: simple() });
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

