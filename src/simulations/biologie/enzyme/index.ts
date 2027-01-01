import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { EnzView } from './common';
import { ENZYMES, fits, inhibitedRate, phPercent, PRETREAT, rateAt, saturation, STEP_AT, SUBSTRATES, tempFactor, tempPercent, type EnzymeId, type InhibitorKind, type Pretreat, type SubstrateId } from './model';
import { drawAmount } from './scene-amount';
import { drawInhibit } from './scene-inhibit';
import { drawModel, substrateAt, type ModelGeometry } from './scene-model';
import { drawPh } from './scene-ph';
import { drawTaskFigure } from './scene-quiz';
import { drawTemp } from './scene-temp';
import { drawTest, seenClear, testDuration, type TestRun } from './scene-test';
import { STRINGS } from './strings';
import { checkTask, makeTask, type EnzTask, type Level } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'modell' | 'temp' | 'ph' | 'menge' | 'hemm' | 'versuch' | 'ueben';
/** Ansichten mit dauernd bewegten Teilchen */
const FIELD: readonly string[] = ['temp', 'ph', 'menge', 'hemm'];
/** Dauer einer ganzen Messung im Bild (s) */
const RUN_SECONDS = 9;
const T_END = 22;

/**
 * Enzyme: Schlüssel und Schloss, Temperatur, pH-Wert, Substratmenge, Hemmung,
 * Versuch zum Stärkeabbau und Aufgaben. Aktivierungsenergie: Simulation `katalyse`.
 */
export default defineSimulation({
  id: 'enzyme',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: { bench: 'labortisch.webp', rack: 'staender.webp', potato: 'kartoffel.webp', bread: 'brot.webp', milk: 'milch.webp', malt: 'malz.webp', sugar: 'zuckerwuerfel.webp', eggRaw: 'rohes-ei.webp', eggSet: 'spiegelei.webp', dropper: 'iodloesung.webp', plate: 'tuepfelplatte.webp' },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'modell', label: L('Schlüssel und Schloss', 'Lock and key') },
        { value: 'temp', label: L('Temperatur', 'Temperature') },
        { value: 'ph', label: L('pH-Wert', 'pH value') },
        { value: 'menge', label: L('Substratmenge', 'Amount of substrate') },
        { value: 'hemm', label: L('Hemmung (Vertiefung)', 'Inhibition (in depth)') },
        { value: 'versuch', label: L('Versuch: Stärkeabbau', 'Experiment: breaking down starch') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'modell',
    },
    {
      key: 'sub',
      type: 'choice',
      label: L('Substrat', 'Substrate'),
      options: [
        { value: 'lactose', label: L('Milchzucker', 'Milk sugar') },
        { value: 'maltose', label: L('Malzzucker', 'Malt sugar') },
        { value: 'saccharose', label: L('Haushaltszucker', 'Table sugar') },
      ],
      default: 'lactose',
      visibleIf: (v) => v.mode === 'modell',
    },
    { key: 'ip', type: 'boolean', label: L('Induzierte Passform zeigen', 'Show induced fit'), default: false, visibleIf: (v) => v.mode === 'modell' },
    { key: 'ab', type: 'number', label: L('Ablauf in %', 'Progress in %'), min: 0, max: 100, step: 1, default: 0, visibleIf: (v) => v.mode === 'modell' },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), min: 0, max: 80, step: 1, default: 30, unit: '°C', visibleIf: (v) => v.mode === 'temp' || v.mode === 'versuch' },
    {
      key: 'vor',
      type: 'choice',
      label: L('Vorher 10 Minuten', 'Before, for 10 minutes'),
      options: [
        { value: 'ohne', label: L('nichts', 'nothing') },
        { value: 'kalt', label: L('in Eiswasser', 'in iced water') },
        { value: 'heiss', label: L('bei 80 °C', 'at 80 °C') },
      ],
      default: 'ohne',
      visibleIf: (v) => v.mode === 'temp',
    },
    {
      key: 'enz',
      type: 'choice',
      label: L('Enzym', 'Enzyme'),
      options: [
        { value: 'amylase', label: L('Speichelamylase', 'Salivary amylase') },
        { value: 'pepsin', label: L('Pepsin', 'Pepsin') },
        { value: 'trypsin', label: L('Trypsin', 'Trypsin') },
      ],
      default: 'amylase',
      visibleIf: (v) => v.mode === 'ph',
    },
    { key: 'pH', type: 'number', label: L('pH-Wert', 'pH value'), min: 0, max: 12, step: 0.1, default: 6.8, visibleIf: (v) => v.mode === 'ph' || v.mode === 'versuch' },
    {
      key: 'art',
      type: 'choice',
      label: L('Hemmstoff', 'Inhibitor'),
      options: [
        { value: 'ohne', label: L('ohne', 'none') },
        { value: 'komp', label: L('kompetitiv', 'competitive') },
        { value: 'nicht', label: L('nicht kompetitiv', 'non-competitive') },
      ],
      default: 'komp',
      visibleIf: (v) => v.mode === 'hemm',
    },
    { key: 'I', type: 'number', label: L('Hemmstoff in mmol/L', 'Inhibitor in mmol/L'), min: 0, max: 5, step: 0.5, default: 1, visibleIf: (v) => v.mode === 'hemm' && v.art !== 'ohne' },
    { key: 'S', type: 'number', label: L('Substrat in mmol/L', 'Substrate in mmol/L'), min: 0, max: 20, step: 0.5, default: 4, visibleIf: (v) => v.mode === 'menge' || v.mode === 'hemm' },
    { key: 'E', type: 'number', label: L('Zahl der Enzyme', 'Number of enzymes'), min: 5, max: 20, step: 5, default: 10, visibleIf: (v) => v.mode === 'menge' },
    {
      key: 'takt',
      type: 'choice',
      label: L('Eine Probe alle', 'One sample every'),
      options: [
        { value: '30', label: L('30 s', '30 s') },
        { value: '60', label: L('1 min', '1 min') },
        { value: '120', label: L('2 min', '2 min') },
      ],
      default: '60',
      visibleIf: (v) => v.mode === 'versuch',
    },
    { key: 'zeit', type: 'number', label: L('Zeit seit dem Mischen in min', 'Time since mixing in min'), min: 0, max: T_END, step: 0.5, default: 0, visibleIf: (v) => v.mode === 'versuch' },
    {
      key: 'niv',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'grund', label: L('Grundniveau', 'Basic') },
        { value: 'erhoeht', label: L('erhöhtes Niveau', 'Advanced') },
      ],
      default: 'grund',
      visibleIf: (v) => v.mode === 'ueben',
    },
    { key: 'nr', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'antwort', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'go', label: L('Substrat hineinbringen', 'Move substrate in'), primary: true, visibleIf: (v) => v.mode === 'modell' },
    { id: 'newSub', label: L('Neues Substrat', 'New substrate'), visibleIf: (v) => v.mode === 'modell' },
    { id: 'run', label: L('Versuch starten', 'Start experiment'), primary: true, visibleIf: (v) => v.mode === 'versuch' },
    { id: 'zero', label: L('Neu ansetzen', 'Set up again'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'modell'
      ? L('Zieh das Substrat ins aktive Zentrum oder tippe auf einen Schritt.', 'Drag the substrate into the active site or tap a step.')
      : v.mode === 'temp'
        ? L('Zieh im Diagramm nach links und rechts, um die Temperatur zu ändern.', 'Drag left and right in the graph to change the temperature.')
        : v.mode === 'ph'
          ? L('Tippe auf ein Enzym. Zieh im Diagramm, um den pH-Wert zu ändern.', 'Tap an enzyme. Drag in the graph to change the pH.')
          : v.mode === 'menge' || v.mode === 'hemm'
            ? L('Zieh im Diagramm, um die Substratmenge zu ändern.', 'Drag in the graph to change the amount of substrate.')
            : v.mode === 'versuch'
              ? L('Stelle Temperatur und pH-Wert ein und starte den Versuch.', 'Set temperature and pH and start the experiment.')
              : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'passt', label: L('Passt ins aktive Zentrum', 'Fits the active site'), spoiler: true },
    { key: 'v', label: L('Geschwindigkeit', 'Rate'), spoiler: true },
    { key: 'besetzt', label: L('besetzte aktive Zentren im Mittel', 'occupied active sites on average'), spoiler: true },
    { key: 'vohne', label: L('ohne Hemmstoff', 'without inhibitor'), spoiler: true },
    { key: 'klar', label: L('Zeit bis zur Entfärbung', 'Time to decolourisation'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'schloss', label: L('Schlüssel passt ins Schloss', 'The key fits the lock'), values: { mode: 'modell', sub: 'lactose', ab: 47 } },
    { id: 'falsch', label: L('Haushaltszucker und Lactase', 'Table sugar and lactase'), values: { mode: 'modell', sub: 'saccharose', ab: 45 } },
    { id: 'passform', label: L('Induzierte Passform', 'Induced fit'), values: { mode: 'modell', sub: 'lactose', ip: true, ab: 20 } },
    { id: 'optimum', label: L('Temperaturoptimum des Modellenzyms', 'Temperature optimum of the model enzyme'), values: { mode: 'temp', T: 48 } },
    { id: 'hitze', label: L('Zu heiß: denaturiert', 'Too hot: denatured'), values: { mode: 'temp', T: 65 } },
    { id: 'eis', label: L('Aus dem Eiswasser zurück auf 30 °C', 'From iced water back to 30 °C'), values: { mode: 'temp', T: 30, vor: 'kalt' } },
    { id: 'gekocht', label: L('Nach 80 °C zurück auf 30 °C', 'From 80 °C back to 30 °C'), values: { mode: 'temp', T: 30, vor: 'heiss' } },
    { id: 'magen', label: L('Pepsin im Magen', 'Pepsin in the stomach'), values: { mode: 'ph', enz: 'pepsin', pH: 2 } },
    { id: 'mundmagen', label: L('Speichelamylase im Magen', 'Salivary amylase in the stomach'), values: { mode: 'ph', enz: 'amylase', pH: 2 } },
    { id: 'halb', label: L('Halb besetzt: S = K_M', 'Half occupied: S = K_M'), values: { mode: 'menge', S: 2 } },
    { id: 'satt', label: L('Fast alle Zentren besetzt', 'Almost all sites occupied'), values: { mode: 'menge', S: 18 } },
    { id: 'komp', label: L('Kompetitive Hemmung', 'Competitive inhibition'), values: { mode: 'hemm', art: 'komp', I: 1, S: 2 } },
    { id: 'nicht', label: L('Nicht kompetitive Hemmung', 'Non-competitive inhibition'), values: { mode: 'hemm', art: 'nicht', I: 1, S: 18 } },
    { id: 'staerke', label: L('Stärkeabbau bei 20 °C', 'Breaking down starch at 20 °C'), values: { mode: 'versuch', T: 20, pH: 6.8, takt: '60', zeit: 11 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(740, 475);
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ antwort: String(i + 1) }));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const mode = () => p.mode as Mode;
    const still = () => prefersReducedMotion();
    const tr = (key: string, vars: Record<string, string | number> = {}): string => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));

    /* ---------- Zeiger: Tippen und Ziehen ---------- */
    interface Hit {
      id: string;
      r: Rect;
      label?: string;
    }
    interface Grab {
      id: string;
      r: Rect;
      move: (x: number, y: number) => void;
      end?: () => void;
    }
    let hits: Hit[] = [];
    let grabs: Grab[] = [];
    let active: { id: string; moved: boolean } | null = null;
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => inside(h.r, x, y)));
    const grabAt = (x: number, y: number) => (ctx.locked ? undefined : grabs.find((h) => inside(h.r, x, y)));
    const pointer: Parameters<Surface['addTarget']>[0] = {
      contains: (x, y) => !!hitAt(x, y) || !!grabAt(x, y),
      pointerDown(e) {
        const h = hitAt(e.px, e.py);
        if (h) {
          tap(h.id);
          return true;
        }
        const g = grabAt(e.px, e.py);
        if (!g) return false;
        active = { id: g.id, moved: false };
        g.move(e.px, e.py);
        ctx.requestRender();
        return true;
      },
      pointerMove(e) {
        if (!active) return;
        active.moved = true;
        grabs.find((g) => g.id === active!.id)?.move(e.px, e.py);
        ctx.requestRender();
      },
      pointerUp() {
        const g = active && grabs.find((x) => x.id === active!.id);
        active = null;
        g?.end?.();
        ctx.requestRender();
      },
      hover(e) {
        surface.setCursor(e ? (hitAt(e.px, e.py) ? 'pointer' : grabAt(e.px, e.py) ? 'grab' : '') : '');
      },
      wheel: () => false,
    };
    surface.addTarget(pointer);

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    // Schlüssel und Schloss
    let progress = 0;
    let offset = { x: 0, y: 0 };
    let once = false;
    let settle = false;
    let count = 0;
    // Versuch
    let testT = 0;
    let log: TestRun[] = [];
    // Üben
    let task: EnzTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    const subPair = () => SUBSTRATES[(p.sub in SUBSTRATES ? p.sub : 'lactose') as SubstrateId];
    const step = () => Number(p.takt) / 60;
    const enzyme = (): EnzymeId => (ENZYMES.includes(p.enz as EnzymeId) ? (p.enz as EnzymeId) : 'amylase');
    const pre = (): Pretreat => (p.vor in PRETREAT ? (p.vor as Pretreat) : 'ohne');
    const pct = (x: number) => fmt.num(x, 1);

    /** Ablauf einmal von vorn (oder ab der jetzigen Stelle) laufen lassen */
    function startOnce(from = progress): void {
      progress = from >= 99 ? 0 : from;
      once = true;
      settle = false;
      if (still()) return finishModel();
      ctx.clock.play();
    }
    function finishModel(): void {
      const ok = fits(subPair());
      if (ok) count++;
      progress = 100;
      offset = { x: 0, y: 0 };
      const single = once;
      once = false;
      if (single && !ctx.hidden) ctx.announce(ctx.t(ok ? 'sayFit' : 'sayNoFit'));
      if (single || still()) {
        ctx.clock.pause();
        ctx.set({ ab: 100 });
      }
    }
    function finishTest(): void {
      const max = testDuration(step());
      testT = max;
      const s = { T: p.T, pH: p.pH, step: step(), t: max };
      log = [...log.filter((x) => x.T !== s.T || x.pH !== s.pH || x.max !== max), { T: s.T, pH: s.pH, t: seenClear(s), max }].slice(-8);
      ctx.announce(ctx.t('sayRun'));
      ctx.clock.pause();
      ctx.set({ zeit: max });
    }

    function tap(id: string): void {
      if (id.startsWith('step')) {
        const at = [0, 47, 60, 85][Number(id.slice(4))] ?? 0;
        once = false;
        offset = { x: 0, y: 0 };
        ctx.clock.pause();
        ctx.set({ ab: at });
      } else if (id.startsWith('enz_')) ctx.set({ enz: id.slice(4) as EnzymeId });
      else if (id === 'substrat') startOnce();
      ctx.requestRender();
    }

    function drag(x: number, y: number, g: ModelGeometry): void {
      once = false;
      settle = false;
      ctx.clock.pause();
      const all = Math.hypot(g.start.x - g.dock.x, g.start.y - g.dock.y);
      const d = Math.min(1, Math.hypot(x - g.dock.x, y - g.dock.y) / all);
      progress = Math.round((STEP_AT.dock - 1) * (1 - d));
      const at = substrateAt(progress, fits(subPair()), g);
      offset = { x: x - at.x, y: y - at.y };
      if (p.ab !== progress) ctx.set({ ab: progress });
    }
    function drop(g: ModelGeometry): void {
      const at = substrateAt(progress, fits(subPair()), g);
      const x = at.x + offset.x;
      const y = at.y + offset.y;
      const near = Math.min(Math.hypot(x - g.site.x, y - g.site.y), Math.hypot(x - g.dock.x, y - g.dock.y)) < g.R * 0.55;
      if (near) return startOnce(30);
      if (still()) offset = { x: 0, y: 0 };
      else {
        settle = true;
        ctx.clock.play();
      }
    }

    function updateReadouts(): void {
      const m = mode();
      ctx.readout('passt', m === 'modell' ? ctx.t(fits(subPair()) ? 'yes' : 'no') : null);
      ctx.readout(
        'v',
        m === 'temp'
          ? tr(tempFactor(p.T, pre()) < 0.01 ? 'rdTempLow' : 'rdTemp', { p: pct(tempPercent(p.T, pre())), f: fmt.num(tempFactor(p.T, pre()), 2) })
          : m === 'ph'
            ? tr('rdOwn', { p: pct(phPercent(enzyme(), p.pH)) })
            : m === 'menge'
              ? tr('rdVmax', { p: pct(rateAt(p.S, p.E)) })
              : m === 'hemm'
                ? tr('rdVmax', { p: pct(inhibitedRate(p.S, p.art as InhibitorKind, p.I)) })
                : null,
      );
      ctx.readout('besetzt', m === 'menge' ? tr('rdOf', { k: pct(saturation(p.S) * p.E), n: p.E }) : null);
      ctx.readout('vohne', m === 'hemm' ? tr('rdVmax', { p: pct(rateAt(p.S)) }) : null);
      if (m === 'versuch') {
        const s = { T: p.T, pH: p.pH, step: step(), t: testT };
        const c = seenClear(s);
        ctx.readout('klar', c !== null ? `${fmt.num(c, 1)} min` : testT >= testDuration(s.step) ? tr('rdMore', { t: fmt.num(testDuration(s.step), 1) }) : ctx.t('rdNot'));
      } else ctx.readout('klar', null);
      ctx.readout('punkte', m === 'ueben' ? tr('qScore', { r: score.right, n: score.all }) : null);
    }

    function runCheck(): void {
      const res = checkTask(task, p.antwort);
      if (res === null) {
        badInput = true;
        ctx.announce(ctx.t('qBad'));
        return;
      }
      badInput = false;
      if (verdict === true) return;
      verdict = res;
      tries++;
      if (tries === 1) score = { right: score.right + (res ? 1 : 0), all: score.all + 1 };
      ctx.announce(ctx.t(res ? 'qOk' : 'qNo'));
    }

    const offClock = ctx.clock.onChange((playing) => {
      const m = mode();
      if (playing) {
        if (m === 'modell' && progress >= 100) progress = 0;
        if (m === 'versuch' && testT >= testDuration(step())) testT = 0;
        return;
      }
      // Angehalten: Stand in den Regler (und damit in den Link) übernehmen
      settle = false;
      if (m === 'modell') {
        const at = Math.round(progress);
        if (p.ab !== at) ctx.set({ ab: at });
      } else if (m === 'versuch') {
        const at = Math.round(testT * 2) / 2;
        if (p.zeit !== at) ctx.set({ zeit: at });
      }
    });

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const m = mode();
        if (fresh || changed.has('mode')) {
          // Uhr passend zur Ansicht: Teilchenansichten laufen, die anderen warten
          once = false;
          settle = false;
          progress = p.ab;
          testT = Math.min(p.zeit, testDuration(step()));
          offset = { x: 0, y: 0 };
          if (FIELD.includes(m) && !still()) ctx.clock.play();
          else ctx.clock.pause();
        }
        if (changed.has('sub')) {
          count = 0;
          offset = { x: 0, y: 0 };
          if (source === 'input') {
            progress = 0;
            once = false;
            ctx.clock.pause();
            if (p.ab !== 0) ctx.set({ ab: 0 });
          }
        }
        if (changed.has('ab') && Math.round(progress) !== p.ab) {
          progress = p.ab;
          offset = { x: 0, y: 0 };
          if (source === 'input') {
            once = false;
            ctx.clock.pause();
          }
        }
        if (m === 'versuch' && source === 'input' && ['T', 'pH', 'takt'].some((k) => changed.has(k))) {
          // andere Bedingungen: neu ansetzen
          testT = 0;
          ctx.clock.pause();
          if (p.zeit !== 0) ctx.set({ zeit: 0 });
        } else if (changed.has('zeit') && Math.abs(testT - p.zeit) > 0.26) testT = Math.min(p.zeit, testDuration(step()));
        if (fresh || changed.has('nr') || changed.has('niv')) {
          task = makeTask(p.nr, (p.niv === 'erhoeht' ? 'erhoeht' : 'grund') as Level);
          verdict = null;
          badInput = false;
          tries = 0;
          if (source === 'input' && p.antwort !== '') ctx.set({ antwort: '' });
        }
        if (changed.has('antwort')) {
          badInput = false;
          if (verdict === false) verdict = null;
        }
        surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${m}`));
        updateReadouts();
      },
      action(id) {
        if (id === 'go') startOnce();
        else if (id === 'newSub') {
          once = false;
          offset = { x: 0, y: 0 };
          progress = 0;
          ctx.clock.pause();
          if (p.ab !== 0) ctx.set({ ab: 0 });
        } else if (id === 'run') {
          testT = 0;
          if (still()) finishTest();
          else ctx.clock.play();
        } else if (id === 'zero') {
          testT = 0;
          ctx.clock.pause();
          if (p.zeit !== 0) ctx.set({ zeit: 0 });
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ nr: p.nr >= 999 ? 1 : p.nr + 1, antwort: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        time += h;
        const m = mode();
        if (m === 'modell') {
          if (still()) return finishModel();
          if (settle) {
            // losgelassen: Substrat gleitet auf seinen Weg zurück
            offset = { x: offset.x * (1 - 7 * h), y: offset.y * (1 - 7 * h) };
            if (Math.hypot(offset.x, offset.y) < 0.6) {
              offset = { x: 0, y: 0 };
              ctx.clock.pause();
            }
            return;
          }
          offset = { x: offset.x * (1 - 8 * h), y: offset.y * (1 - 8 * h) };
          progress = Math.min(100, progress + h * 17);
          if (progress >= 100) {
            finishModel();
            if (ctx.clock.playing) progress = 0;
          }
        } else if (m === 'versuch') {
          if (still()) return finishTest();
          const max = testDuration(step());
          testT = Math.min(max, testT + (h * max) / RUN_SECONDS);
          if (testT >= max) finishTest();
          updateReadouts();
        } else if (still() || m === 'ueben') ctx.clock.pause();
      },
      resetTime() {
        time = 0;
        once = false;
        offset = { x: 0, y: 0 };
        if (mode() === 'modell') {
          progress = 0;
          count = 0;
          if (p.ab !== 0) ctx.set({ ab: 0 });
        } else if (mode() === 'versuch') {
          testT = 0;
          if (p.zeit !== 0) ctx.set({ zeit: 0 });
        }
      },
      hiddenChange: () => updateReadouts(),
      render() {
        const g = surface.begin();
        const W = surface.width;
        const H = surface.height;
        hits = [];
        grabs = [];
        const v: EnzView = {
          g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          grab: (id, r, move, end) => grabs.push({ id, r, move, end }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: still(),
          hide: ctx.hidden,
        };
        const m = mode();
        if (m === 'ueben') {
          keySig = '';
          const lang = ctx.lang === 'en' ? 'en' : 'de';
          const f = task.figure;
          sheet.draw(W, H, {
            n: p.nr,
            advanced: task.level === 'erhoeht',
            question: task.question[lang],
            choices: task.choices?.map((c) => c[lang]) ?? null,
            unit: task.unit,
            answer: p.antwort,
            badInput,
            verdict,
            tries,
            solution: task.solution[lang],
            score,
            figure: f ? (r) => drawTaskFigure(v, r, f) : null,
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        if (m === 'modell') drawModel(v, r, { sub: p.sub as SubstrateId, induced: p.ip, progress, offset, count, drag, drop });
        else if (m === 'temp') drawTemp(v, r, { T: p.T, pre: pre(), setT: (T) => ctx.set({ T }) });
        else if (m === 'ph') drawPh(v, r, { pH: p.pH, enzyme: enzyme(), setPh: (pH) => ctx.set({ pH }) });
        else if (m === 'menge') drawAmount(v, r, { S: p.S, E: p.E, setS: (S) => ctx.set({ S }) });
        else if (m === 'hemm') drawInhibit(v, r, { kind: p.art as InhibitorKind, I: p.I, S: p.S, setS: (S) => ctx.set({ S }) });
        else drawTest(v, r, { T: p.T, pH: p.pH, step: step(), t: testT, log });
        // Tastatur: Tasten im Bild und das Substrat
        const targets: Hit[] = ctx.locked ? [] : hits.filter((h) => h.label);
        const sub = grabs.find((x) => x.id === 'substrat');
        if (sub && !ctx.locked) targets.unshift({ id: 'substrat', r: sub.r, label: tr(`sub_${p.sub}`) });
        const sig = `${m}|${targets.map((h) => `${h.id}:${h.label}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|')}`;
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) })));
        }
      },
      destroy() {
        offClock();
        surface.destroy();
      },
    };
  },
});
