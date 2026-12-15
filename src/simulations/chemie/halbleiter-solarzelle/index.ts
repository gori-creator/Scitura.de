import { defineSimulation, formatNumber, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import { bandRight, BAND_GUESS_NAME, condWord, drawBandView, HEAT_TARGET, relConductivity, sci } from './scene-baender';
import { drawDopeView, HOLE_STEPS, JUNCTION_GUESS_NAME, PER_SIDE } from './scene-dotierung';
import { COLOR_GUESS_NAME, COLOR_RIGHT, drawSolarView, LOAD_OPEN, loadAtVoltage, cellOf, U_MAX, workPoint } from './scene-solarzelle';
import { drawQuiz } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';
import { classify, dope, efficiency, junction, MATERIAL_IDS, MATERIALS, maxPowerPoint, type Dopant, type Localized, type MaterialId } from './model';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'baender' | 'dotierung' | 'solarzelle' | 'ueben';
type AnimKind = 'heat' | 'build' | 'join';

/** Dauer der Abläufe (s) */
const DUR: Record<AnimKind, number> = { heat: 2.4, build: 1.6, join: 3.2 };

const guessOpts = (names: Record<string, Localized>) => [{ value: 'offen', label: L('noch offen', 'not yet') }, ...Object.entries(names).map(([value, label]) => ({ value, label }))];
const hidden = () => false;

const isMat = (m: unknown): m is MaterialId => MATERIAL_IDS.includes(m as MaterialId);
const isDopant = (m: unknown): m is Dopant => m === 'none' || m === 'p' || m === 'b';

/**
 * Halbleiter und Solarzelle (Klasse 11–13, Wahlthema): Bänderschema von Leiter,
 * Halbleiter und Isolator, Dotierung und p-n-Übergang, Solarzelle mit Kennlinie
 * und Farbe des Lichts; immer erst vermuten.
 */
export default defineSimulation({
  id: 'halbleiter-solarzelle',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  layout: { aspect: 1.65, aspectNarrow: 0.5, aspectPhone: 0.5 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'baender', label: L('Leiter, Halbleiter, Isolator', 'Conductor, semiconductor, insulator') },
        { value: 'dotierung', label: L('Dotierung und p-n-Übergang', 'Doping and p-n junction') },
        { value: 'solarzelle', label: L('Solarzelle', 'Solar cell') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'baender',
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
    {
      key: 'tp',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'dotieren', label: L('Dotieren', 'Doping') },
        { value: 'uebergang', label: L('p-n-Übergang', 'p-n junction') },
      ],
      default: 'dotieren',
      visibleIf: (v) => v.mode === 'dotierung',
    },
    {
      key: 'sp',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'kennlinie', label: L('Kennlinie und Leistung', 'Characteristic and power') },
        { value: 'farbe', label: L('Farbe des Lichts', 'Colour of the light') },
      ],
      default: 'kennlinie',
      visibleIf: (v) => v.mode === 'solarzelle',
    },
    { key: 'ask', type: 'boolean', label: L('Erst vermuten', 'Predict first'), default: true, visibleIf: (v) => v.mode === 'baender' || (v.mode === 'dotierung' && v.tp === 'uebergang') || (v.mode === 'solarzelle' && v.sp === 'farbe') },
    // Bänder
    { key: 'mt', type: 'choice', label: L('Stoff', 'Material'), options: MATERIAL_IDS.map((id) => ({ value: id, label: MATERIALS[id].name })), default: 'si', display: 'menu', visibleIf: (v) => v.mode === 'baender' },
    { key: 'tc', type: 'number', label: L('Temperatur', 'Temperature'), min: -50, max: 300, step: 5, default: 25, unit: '°C', visibleIf: (v) => v.mode === 'baender' },
    { key: 'lt', type: 'boolean', label: L('Licht an', 'Light on'), default: false, visibleIf: (v) => v.mode === 'baender' },
    { key: 'wl', type: 'number', label: L('Wellenlänge des Lichts', 'Wavelength of the light'), min: 300, max: 1500, step: 10, default: 600, unit: 'nm', visibleIf: (v) => (v.mode === 'baender' && !!v.lt) || (v.mode === 'solarzelle' && v.sp === 'farbe') },
    { key: 'vb', type: 'choice', label: L('Vermutung Bänder', 'Prediction bands'), options: guessOpts(BAND_GUESS_NAME), default: 'offen', visibleIf: hidden },
    { key: 'ht', type: 'boolean', label: L('Erwärmt', 'Heated'), default: false, visibleIf: hidden },
    // Dotierung und p-n-Übergang
    {
      key: 'dp',
      type: 'choice',
      label: L('Dotieratom', 'Dopant atom'),
      options: [
        { value: 'none', label: L('keins', 'none') },
        { value: 'p', label: L('Phosphor', 'phosphorus') },
        { value: 'b', label: L('Bor', 'boron') },
      ],
      default: 'p',
      visibleIf: (v) => v.mode === 'dotierung' && v.tp === 'dotieren',
    },
    { key: 'dn', type: 'number', label: L('Anzahl der Dotieratome', 'Number of dopant atoms'), min: 1, max: 3, step: 1, default: 2, visibleIf: (v) => v.mode === 'dotierung' && v.tp === 'dotieren' && v.dp !== 'none' },
    { key: 'dd', type: 'boolean', label: L('Eingebaut', 'Built in'), default: false, visibleIf: hidden },
    { key: 'hs', type: 'number', label: L('Schritte des Lochs', 'Hole steps'), min: 0, max: HOLE_STEPS, step: 1, default: 0, visibleIf: hidden },
    { key: 'vd', type: 'choice', label: L('Vermutung Dotierung', 'Prediction doping'), options: guessOpts(JUNCTION_GUESS_NAME), default: 'offen', visibleIf: hidden },
    // Solarzelle
    { key: 'ir', type: 'number', label: L('Lichtstärke', 'Light intensity'), min: 0, max: 1000, step: 50, default: 1000, unit: 'W/m²', visibleIf: (v) => v.mode === 'solarzelle' && v.sp === 'kennlinie' },
    {
      key: 'ld',
      type: 'number',
      label: L('Last (Widerstand)', 'Load (resistance)'),
      min: 0,
      max: LOAD_OPEN,
      step: 0.01,
      default: 0.16,
      display: (x, lang) => (x <= 0 ? (lang === 'de' ? '0 Ω (Kurzschluss)' : '0 Ω (short circuit)') : x >= LOAD_OPEN ? (lang === 'de' ? 'offen' : 'open') : `${formatNumber(x, lang, { decimals: 2, fixed: true })} Ω`),
      visibleIf: (v) => v.mode === 'solarzelle' && v.sp === 'kennlinie',
    },
    { key: 'ct', type: 'number', label: L('Temperatur der Zelle', 'Cell temperature'), min: 0, max: 75, step: 5, default: 25, unit: '°C', visibleIf: (v) => v.mode === 'solarzelle' && v.sp === 'kennlinie' && v.lvl === 'vertieft' },
    { key: 'on', type: 'boolean', label: L('Licht an', 'Light on'), default: false, visibleIf: hidden },
    { key: 'vs', type: 'choice', label: L('Vermutung Farbe', 'Prediction colour'), options: guessOpts(COLOR_GUESS_NAME), default: 'offen', visibleIf: hidden },
    { key: 'seed', type: 'number', label: L('Zufall', 'Random seed'), min: 1, max: 99, step: 1, default: 1, visibleIf: hidden },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'baender'
      ? L('Stoff wählen, vermuten, dann „Erwärmen“. Oder Temperatur und Licht selbst einstellen.', 'Choose a material, predict, then “Heat”. Or set temperature and light yourself.')
      : v.mode === 'dotierung'
        ? v.tp === 'dotieren'
          ? L('Dotieratom wählen, dann „Einbauen“.', 'Choose a dopant atom, then “Build in”.')
          : L('Vermuten, dann „Zusammenfügen“.', 'Predict, then “Join”.')
        : v.mode === 'solarzelle'
          ? v.sp === 'kennlinie'
            ? L('„Licht an“, dann Last ändern oder ins Diagramm tippen: Wo ist die Leistung am größten?', '“Light on”, then change the load or tap the chart: where is the power largest?')
            : L('Vermuten, dann „Licht an“ und die Wellenlänge ändern.', 'Predict, then “Light on” and change the wavelength.')
          : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'heat', label: L('Erwärmen', 'Heat'), primary: true, visibleIf: (v) => v.mode === 'baender' },
    { id: 'build', label: L('Einbauen', 'Build in'), primary: true, visibleIf: (v) => v.mode === 'dotierung' && v.tp === 'dotieren' },
    { id: 'hole', label: L('Loch wandert', 'Hole moves'), visibleIf: (v) => v.mode === 'dotierung' && v.tp === 'dotieren' && v.dp === 'b' && !!v.dd },
    { id: 'join', label: L('Zusammenfügen', 'Join'), primary: true, visibleIf: (v) => v.mode === 'dotierung' && v.tp === 'uebergang' },
    { id: 'light', label: L('Licht an', 'Light on'), primary: true, visibleIf: (v) => v.mode === 'solarzelle' },
    { id: 'mpp', label: L('Größte Leistung einstellen', 'Set maximum power'), visibleIf: (v) => v.mode === 'solarzelle' && v.sp === 'kennlinie' },
    { id: 'again', label: L('Neu anfangen', 'Start again'), visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'res', label: L('Leistung', 'Power'), spoiler: true },
    { key: 'key', label: L('Lösung', 'Answer'), spoiler: true },
  ],
  presets: [
    { id: 'baender', label: L('Kupfer, Silicium, Quarzglas im Bändermodell', 'Copper, silicon, fused quartz in the band model'), values: { mode: 'baender', mt: 'si', tc: 25, lt: false, ht: false, ask: false, vb: 'offen' } },
    { id: 'si-warm', label: L('Silicium wird erwärmt (erst vermuten)', 'Silicon is heated (predict first)'), values: { mode: 'baender', mt: 'si', tc: 25, lt: false, ht: false, ask: true, vb: 'offen' } },
    { id: 'cu-warm', label: L('Kupfer wird erwärmt', 'Copper is heated'), values: { mode: 'baender', mt: 'cu', tc: 150, lt: false, ht: true, ask: false, vb: 'offen' } },
    { id: 'si-licht', label: L('Licht auf Silicium: rot und infrarot (vertieft)', 'Light on silicon: red and infrared (advanced)'), values: { mode: 'baender', mt: 'si', tc: 25, lt: true, wl: 1200, lvl: 'vertieft', ht: false, ask: false, vb: 'offen' } },
    { id: 'n-dotierung', label: L('n-Dotierung mit Phosphor', 'n doping with phosphorus'), values: { mode: 'dotierung', tp: 'dotieren', dp: 'p', dn: 2, dd: true, hs: 0, ask: false, vd: 'offen' } },
    { id: 'p-dotierung', label: L('p-Dotierung mit Bor: Loch wandert', 'p doping with boron: hole moves'), values: { mode: 'dotierung', tp: 'dotieren', dp: 'b', dn: 1, dd: true, hs: 2, ask: false, vd: 'offen' } },
    { id: 'pn-uebergang', label: L('p-n-Übergang und Sperrschicht (erst vermuten)', 'p-n junction and depletion layer (predict first)'), values: { mode: 'dotierung', tp: 'uebergang', dd: false, ask: true, vd: 'offen' } },
    { id: 'volle-sonne', label: L('Solarzelle bei voller Sonne', 'Solar cell in full sun'), values: { mode: 'solarzelle', sp: 'kennlinie', on: true, ir: 1000, ld: 0.16, ct: 25, ask: false, vs: 'offen' } },
    { id: 'halbes-licht', label: L('Halbe Lichtstärke: Strom halbiert, Spannung kaum kleiner', 'Half the light: current halves, voltage hardly smaller'), values: { mode: 'solarzelle', sp: 'kennlinie', on: true, ir: 500, ld: 0.3, ct: 25, ask: false, vs: 'offen' } },
    { id: 'kurzschluss', label: L('Kurzschluss und Leerlauf', 'Short circuit and open circuit'), values: { mode: 'solarzelle', sp: 'kennlinie', on: true, ir: 1000, ld: 0, ct: 25, ask: false, vs: 'offen' } },
    { id: 'farbe', label: L('Blaues oder rotes Licht? (erst vermuten)', 'Blue or red light? (predict first)'), values: { mode: 'solarzelle', sp: 'farbe', on: false, wl: 450, ask: true, vs: 'offen' } },
    { id: 'heisse-zelle', label: L('Heiße Zelle: weniger Spannung (vertieft)', 'Hot cell: less voltage (advanced)'), values: { mode: 'solarzelle', sp: 'kennlinie', on: true, ir: 1000, ld: 0.13, ct: 75, lvl: 'vertieft', ask: false, vs: 'offen' } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    wafer: 'siliciumscheibe.webp',
    zelle: 'solarzelle.webp',
    kupfer: 'kupfer.webp',
    quarz: 'quarzglas.webp',
    diamant: 'diamant.webp',
    germanium: 'germanium.webp',
    galliumarsenid: 'galliumarsenid.webp',
    siliciumcarbid: 'siliciumcarbid.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasB'));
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
          if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id === 'chart' ? `chart:${((x - h.r.x) / h.r.w).toFixed(4)}` : h.id;
        }
        return null;
      },
      onTap: (id) => tap(id),
    });

    /** laufender Ablauf (Erwärmen, Einbauen, Zusammenfügen) */
    let anim: { kind: AnimKind; t: number; from: number } | null = null;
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
    const mat = (): MaterialId => (isMat(p.mt) ? p.mt : 'si');
    const dopant = (): Dopant => (isDopant(p.dp) ? p.dp : 'p');
    const count = () => Math.max(1, Math.min(3, Math.round(p.dn)));
    const prog = (k: AnimKind): number | null => (anim && anim.kind === k ? Math.min(1, anim.t / DUR[k]) : null);
    const busy = () => anim !== null;

    /** Vermutungs-Schlüssel der Ansicht */
    const guessKey = (): 'vb' | 'vd' | 'vs' | null => (p.mode === 'baender' ? 'vb' : p.mode === 'dotierung' && p.tp === 'uebergang' ? 'vd' : p.mode === 'solarzelle' && p.sp === 'farbe' ? 'vs' : null);
    /** Ergebnis der Vermutung schon sichtbar? */
    const guessLocked = () => (p.mode === 'baender' ? !!p.ht : p.mode === 'dotierung' ? !!p.dd : !!p.on);
    const needGuess = () => {
      const k = guessKey();
      return !!p.ask && !!k && String(p[k]) === 'offen';
    };
    const warn = () => {
      warnUntil = time + 2.5;
      play();
      ctx.requestRender();
    };
    const askFirst = () => {
      ctx.announce(ctx.t('guessFirst'));
      warn();
    };

    function tap(id: string): void {
      const parts = id.split(':');
      const kind = parts[0];
      const val = parts[1];
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      if (kind === 'chart' && val !== undefined) {
        const cs = cellOf({ ir: p.ir, ct: p.ct });
        ctx.set({ ld: loadAtVoltage(Number(val) * U_MAX, cs), on: true });
        play();
        return;
      }
      if (kind === 'guess' && val) {
        const k = guessKey();
        if (!k || busy() || guessLocked()) return;
        ctx.set({ [k]: val });
        return;
      }
      if (busy()) return;
      if (kind === 'mt' && val && isMat(val)) ctx.set({ mt: val, ht: false, vb: 'offen' });
      else if (kind === 'dp' && val && isDopant(val)) ctx.set({ dp: val, dd: false, hs: 0 });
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

    const updateReadouts = () => {
      const mode = p.mode as Mode;
      const lang = ctx.lang;
      let key = '–';
      ctx.readout('res', null);
      if (mode === 'baender') {
        const m = MATERIALS[mat()];
        const rel = relConductivity(mat(), p.tc, !!p.lt, p.wl);
        const word = m.gap <= 0 ? fmt.num(rel, 2) : simple() ? condWord({ lang, fmt } as View, mat(), rel) : `× ${sci({ fmt } as View, rel)}`;
        ctx.readout('info', tr('rdBand', { m: m.name[lang], t: fmt.num(p.tc, 0), c: word }));
        key = BAND_GUESS_NAME[bandRight(classify(m.gap))][lang];
      } else if (mode === 'dotierung') {
        if (p.tp === 'dotieren') {
          const d = dope(dopant(), count());
          const typeN = lang === 'de' ? 'n-Typ' : 'n type';
          const typeP = lang === 'de' ? 'p-Typ' : 'p type';
          const txt =
            d.type === 'n'
              ? lang === 'de'
                ? `n-Typ, ${d.freeElectrons} ${d.freeElectrons === 1 ? 'freies Elektron' : 'freie Elektronen'}`
                : `n type, ${d.freeElectrons} free electron${d.freeElectrons === 1 ? '' : 's'}`
              : d.type === 'p'
                ? lang === 'de'
                  ? `p-Typ, ${d.holes} ${d.holes === 1 ? 'Loch' : 'Löcher'}`
                  : `p type, ${d.holes} hole${d.holes === 1 ? '' : 's'}`
                : lang === 'de'
                  ? 'reines Silicium'
                  : 'pure silicon';
          const si = lang === 'de' ? 'Silicium' : 'Silicon';
          ctx.readout('info', tr('rdDope', { d: dopant() === 'p' ? (lang === 'de' ? 'Phosphor' : 'Phosphorus') : dopant() === 'b' ? (lang === 'de' ? 'Bor' : 'Boron') : si, r: txt }));
          key = d.type === 'n' ? typeN : d.type === 'p' ? typeP : '–';
        } else {
          const j = junction(PER_SIDE, !!p.dd);
          ctx.readout('info', lang === 'de' ? `p-n-Übergang: ${j.electrons} Elektronen, ${j.holes} Löcher, ${j.recombined} Paare verschwunden` : `p-n junction: ${j.electrons} electrons, ${j.holes} holes, ${j.recombined} pairs vanished`);
          key = JUNCTION_GUESS_NAME.links[lang];
        }
      } else if (mode === 'solarzelle') {
        const op = workPoint({ on: !!p.on, ir: p.ir, ct: p.ct, ld: p.ld });
        if (p.sp === 'kennlinie') {
          ctx.readout('info', tr('rdSolar', { i: fmt.num(op.i, 2), u: fmt.num(op.u, 3) }));
          ctx.readout('res', tr('rdRes', { p: fmt.num(op.p, 2), e: fmt.num(efficiency(op.p, p.ir) * 100, 1) }));
          const m = maxPowerPoint(cellOf({ ir: p.ir, ct: p.ct }));
          key = lang === 'de' ? `größte Leistung ${fmt.num(m.p, 2)} W bei ${fmt.num(m.r, 2)} Ω` : `maximum power ${fmt.num(m.p, 2)} W at ${fmt.num(m.r, 2)} Ω`;
        } else {
          ctx.readout('info', lang === 'de' ? `Photon mit ${fmt.num(p.wl, 0)} nm` : `Photon of ${fmt.num(p.wl, 0)} nm`);
          key = COLOR_GUESS_NAME[COLOR_RIGHT][lang];
        }
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { baender: 'canvasB', dotierung: 'canvasD', solarzelle: 'canvasS', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasB';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    const lightLabel = () => ctx.setAction('light', { label: ctx.lang === 'de' ? (p.on ? 'Licht aus' : 'Licht an') : p.on ? 'Light off' : 'Light on' });

    /** Ablauf zu Ende: Zustand in die Parameter schreiben */
    function finish(kind: AnimKind): void {
      anim = null;
      if (kind === 'heat') ctx.set({ tc: HEAT_TARGET, ht: true });
      else if (kind === 'build') ctx.set({ dd: true, hs: 0 });
      else ctx.set({ dd: true });
    }

    function begin(kind: AnimKind): void {
      if (still()) {
        finish(kind);
        return;
      }
      anim = { kind, t: 0, from: p.tc };
      play();
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (!fresh && source === 'input' && ['mode', 'tp', 'mt', 'dp', 'dn', 'sp'].some((k) => changed.has(k))) anim = null;
        // Andere Auswahl über die Regler: Versuch von vorn (nur bei eigener Eingabe, nicht bei geteilten Links)
        if (source === 'input') {
          if (changed.has('mt') && !changed.has('ht')) ctx.set({ ht: false, vb: 'offen' });
          if ((changed.has('dp') || changed.has('dn') || changed.has('tp')) && !changed.has('dd')) ctx.set({ dd: false, hs: 0, vd: 'offen' });
          if (changed.has('sp') && !changed.has('on')) ctx.set({ on: false, vs: 'offen' });
          if (changed.has('lvl') && simple() && p.ct !== 25) ctx.set({ ct: 25 });
        }
        if (p.mode !== 'ueben') play();
        canvasLabel();
        lightLabel();
        updateReadouts();
      },
      action(id) {
        const de = ctx.lang === 'de';
        if (id === 'heat') {
          if (busy()) return;
          if (p.lt) ctx.set({ lt: false });
          if (needGuess()) return askFirst();
          if (p.tc >= HEAT_TARGET) ctx.set({ ht: true });
          else begin('heat');
        } else if (id === 'build') {
          if (busy()) return;
          if (p.dd) {
            ctx.announce(de ? '„Neu anfangen“ baut frisch ein.' : '“Start again” builds in afresh.');
            return warn();
          }
          begin('build');
        } else if (id === 'hole') {
          if (busy() || !p.dd) return;
          ctx.set({ hs: p.hs >= HOLE_STEPS ? 0 : Math.round(p.hs) + 1 });
        } else if (id === 'join') {
          if (busy()) return;
          if (needGuess()) return askFirst();
          if (p.dd) {
            ctx.announce(de ? '„Neu anfangen“ trennt die Kristalle wieder.' : '“Start again” separates the crystals again.');
            return warn();
          }
          begin('join');
        } else if (id === 'light') {
          if (!p.on && p.sp === 'farbe' && needGuess()) return askFirst();
          ctx.set({ on: !p.on });
          play();
        } else if (id === 'mpp') {
          const m = maxPowerPoint(cellOf({ ir: p.ir, ct: p.ct }));
          if (m.p > 0) ctx.set({ ld: Math.round(m.r * 100) / 100, on: true });
        } else if (id === 'again') {
          anim = null;
          const mode = p.mode as Mode;
          if (mode === 'baender') ctx.set({ tc: 25, lt: false, ht: false, vb: 'offen' });
          else if (mode === 'dotierung') ctx.set({ dd: false, hs: 0, vd: 'offen' });
          else if (mode === 'solarzelle') ctx.set({ on: false, vs: 'offen', ...(p.sp === 'kennlinie' ? { ir: 1000, ld: 0.16, ct: 25 } : {}) });
          return;
        } else if (id === 'check') runCheck();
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
        if (anim) {
          anim.t += h;
          if (anim.t >= DUR[anim.kind]) finish(anim.kind);
          else if (anim.kind === 'heat') {
            const f = Math.min(1, anim.t / DUR.heat);
            const e = f * f * (3 - 2 * f);
            ctx.set({ tc: Math.round(anim.from + (HEAT_TARGET - anim.from) * e) });
          }
        }
        if ((still() || p.mode === 'ueben') && !anim && time > warnUntil) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        anim = null;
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
        const w = time < warnUntil;
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'baender') {
          drawBandView(v, r, { mat: mat(), tc: p.tc, light: !!p.lt, wl: p.wl, ask: !!p.ask, guess: String(p.vb), heated: !!p.ht, heating: prog('heat') !== null, simple: simple(), warn: w, seed: p.seed });
        } else if (mode === 'dotierung') {
          const an = prog('build') ?? prog('join');
          drawDopeView(v, r, { part: p.tp === 'uebergang' ? 'uebergang' : 'dotieren', dopant: dopant(), count: count(), done: !!p.dd, anim: an, holeStep: Math.round(p.hs), ask: !!p.ask, guess: String(p.vd), simple: simple(), warn: w });
        } else if (mode === 'solarzelle') {
          drawSolarView(v, r, { part: p.sp === 'farbe' ? 'farbe' : 'kennlinie', on: !!p.on, ir: p.ir, ld: p.ld, ct: p.ct, wl: p.wl, ask: !!p.ask, guess: String(p.vs), simple: simple(), warn: w, hide: ctx.isHidden('res') });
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
