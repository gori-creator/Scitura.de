import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { loc, type View } from './common';
import { BURNABLE, burn, CLASS, CLASSES, chainAfter, logModulus, PLASTIC, PLASTICS, purity, PYROLYSIS, separate, stateAt, strength, T_MAX, T_MIN, type ClassId, type Localized, type PlasticId, type RouteId, type SequenceId } from './model';
import { drawIdentify, fluids, type FluidMode } from './scene-identify';
import { drawQuiz } from './scene-quiz';
import { drawRecycling, MAX_PASSES } from './scene-recycling';
import { drawSort, sortDuration, STAGE_TIME } from './scene-sort';
import { drawStructure } from './scene-structure';
import { STRINGS } from './strings';
import { checkTask, makeTask, type PlasticTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'struktur' | 'erkennen' | 'recycling' | 'versuch' | 'ueben';

/** Dauer des Aufheizens im Zeitraffer (s) */
const HEAT_TIME = 12;
/** Dauer, bis alle Schnipsel zur Ruhe kommen (s) */
const DROP_TIME = 8;
/** Dauer der Trennung im Zeitraffer (s Echtzeit je Trennschritt) */
const SORT_SPEED = 2.5;
const SEQS: readonly SequenceId[] = ['wasser', 'ws', 'ews'];
const ROUTES: readonly RouteId[] = ['werk', 'roh', 'energie'];

const clsOptions = CLASSES.map((c) => ({ value: c, label: L(`${CLASS[c].name.de}: ${CLASS[c].example.de}`, `${CLASS[c].name.en}: ${CLASS[c].example.en}`) }));
const burnOptions = BURNABLE.map((id) => ({ value: id, label: L(`${PLASTIC[id].short} (${PLASTIC[id].name.de})`, `${PLASTIC[id].short} (${PLASTIC[id].name.en})`) }));

/**
 * Kunststoffe auf drei Ebenen: Proben auf der Heizplatte, im Spannrahmen und
 * in Trennflüssigkeiten (Stoff), Ketten mit Vernetzung und Kristallbereichen
 * (Teilchen), Modul-Temperatur-Kurve, Dichteskala, Verbrennungsgleichung und
 * Massenbilanz (Symbol); dazu 12 Aufgaben.
 */
export default defineSimulation({
  id: 'kunststoffe',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  layout: { aspect: 1.65, aspectNarrow: 0.5 },
  // Fotos typischer Gegenstände je Kunststoff (Runde 18) für den Schlüssel in „Erkennen“; ohne Fotos bleibt die Textliste
  images: {
    pet: 'kunststoff-pet.webp',
    pehd: 'kunststoff-pehd.webp',
    pvc: 'kunststoff-pvc.webp',
    peld: 'kunststoff-peld.webp',
    pp: 'kunststoff-pp.webp',
    ps: 'kunststoff-ps.webp',
    heizruehrer: 'heizruehrer.webp',
    labortisch: 'labortisch.webp',
    // Runde 20: Gegenstand je Klasse in „Struktur und Wärme“ (PS und PE-HD wie oben)
    gummiring: 'gummiring.webp',
    bakelit: 'bakelit.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'struktur', label: L('Struktur und Wärme', 'Structure and heat') },
        { value: 'erkennen', label: L('Erkennen: Schwimm-Sink-Probe', 'Identify: float-sink test') },
        { value: 'recycling', label: L('Recycling und Verwertung', 'Recycling and recovery') },
        { value: 'versuch', label: L('Versuch: Gemisch trennen', 'Experiment: separating a mixture') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'struktur',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Einstieg', 'basic') },
        { value: 'vertieft', label: L('vertieft', 'advanced') },
      ],
      default: 'vertieft',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'cls', type: 'choice', label: L('Kunststoffklasse', 'Class of plastic'), options: clsOptions, default: 'amorph', visibleIf: (v) => v.mode === 'struktur' },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), min: T_MIN, max: T_MAX, step: 5, default: 20, unit: '°C', visibleIf: (v) => v.mode === 'struktur' },
    { key: 'dehn', type: 'number', label: L('Dehnung', 'Strain'), min: 0, max: 200, step: 10, default: 0, unit: '%', visibleIf: (v) => v.mode === 'struktur' },
    { key: 'los', type: 'boolean', label: L('losgelassen', 'released'), default: false, visibleIf: (v) => v.mode === 'struktur' },
    {
      key: 'fl',
      type: 'choice',
      label: L('Flüssigkeit', 'Liquid'),
      options: [
        { value: 'drei', label: L('drei Standardflüssigkeiten', 'three standard liquids') },
        { value: 'salz', label: L('Kochsalzlösung selbst mischen', 'mix a salt solution') },
        { value: 'ethanol', label: L('Ethanol-Wasser selbst mischen', 'mix ethanol and water') },
      ],
      default: 'drei',
      visibleIf: (v) => v.mode === 'erkennen',
    },
    { key: 'ws', type: 'number', label: L('Massenanteil NaCl', 'Mass fraction NaCl'), min: 0, max: 26, step: 1, default: 26, unit: '%', visibleIf: (v) => v.mode === 'erkennen' && v.fl === 'salz' },
    { key: 'we', type: 'number', label: L('Massenanteil Ethanol', 'Mass fraction ethanol'), min: 0, max: 100, step: 5, default: 50, unit: '%', visibleIf: (v) => v.mode === 'erkennen' && v.fl === 'ethanol' },
    {
      key: 'weg',
      type: 'choice',
      label: L('Verwertungsweg', 'Recovery route'),
      options: [
        { value: 'werk', label: L('werkstofflich (einschmelzen)', 'mechanical (melting)') },
        { value: 'roh', label: L('rohstofflich (Pyrolyse)', 'feedstock (pyrolysis)') },
        { value: 'energie', label: L('energetisch (verbrennen)', 'energy recovery (burning)') },
      ],
      default: 'werk',
      visibleIf: (v) => v.mode === 'recycling',
    },
    { key: 'n', type: 'number', label: L('Durchgänge', 'Passes'), min: 0, max: MAX_PASSES, step: 1, default: 3, visibleIf: (v) => v.mode === 'recycling' && v.weg === 'werk' },
    { key: 'fr', type: 'number', label: L('Fremdkunststoff', 'Foreign plastic'), min: 0, max: 20, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'recycling' && v.weg === 'werk' && v.lvl === 'vertieft' },
    { key: 'kp', type: 'choice', label: L('Kunststoff', 'Plastic'), options: burnOptions, default: 'pehd', visibleIf: (v) => v.mode === 'recycling' && v.weg === 'energie' },
    { key: 'mk', type: 'number', label: L('Masse', 'Mass'), min: 0.5, max: 10, step: 0.5, default: 1, unit: 'kg', visibleIf: (v) => v.mode === 'recycling' && v.weg === 'energie' },
    {
      key: 'seq',
      type: 'choice',
      label: L('Trennflüssigkeiten', 'Separating liquids'),
      options: [
        { value: 'wasser', label: L('nur Wasser', 'water only') },
        { value: 'ws', label: L('Wasser, dann Salzlösung', 'water, then salt solution') },
        { value: 'ews', label: L('Wasser, Ethanol-Wasser, Salzlösung', 'water, ethanol-water, salt solution') },
      ],
      default: 'ews',
      visibleIf: (v) => v.mode === 'versuch',
    },
    { key: 'netz', type: 'boolean', label: L('Spülmittel zugeben', 'Add detergent'), default: true, visibleIf: (v) => v.mode === 'versuch' },
    { key: 'vt', type: 'number', label: L('Zeit seit dem Start', 'Time since the start'), min: 0, max: 3 * STAGE_TIME, step: 1, default: 3 * STAGE_TIME, unit: 's', visibleIf: (v) => v.mode === 'versuch' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'struktur'
      ? L('„Aufheizen“ lässt die Temperatur steigen. „Ziehen“ dehnt den Streifen, „Loslassen“ zeigt, ob er zurückspringt.', '"Heat" raises the temperature. "Pull" stretches the strip, "Release" shows whether it springs back.')
      : v.mode === 'erkennen'
        ? L('„Eintauchen“ wirft die Schnipsel neu in die Flüssigkeit. Mische eine Lösung, in der genau die gewünschten Kunststoffe schwimmen.', '"Drop in" puts the chips into the liquid again. Mix a solution in which exactly the plastics you want float.')
        : v.mode === 'recycling'
          ? L('Wähle einen Verwertungsweg und vergleiche, was mit dem Kunststoff geschieht.', 'Choose a recovery route and compare what happens to the plastic.')
          : v.mode === 'versuch'
            ? L('Start: Das Gemisch wird Schritt für Schritt getrennt. Probiere es ohne Spülmittel.', 'Start: the mixture is separated step by step. Try it without detergent.')
            : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then "Check".'),
  actions: [
    { id: 'heat', label: L('Aufheizen', 'Heat'), primary: true, visibleIf: (v) => v.mode === 'struktur' },
    { id: 'pull', label: L('Ziehen', 'Pull'), visibleIf: (v) => v.mode === 'struktur' },
    { id: 'release', label: L('Loslassen', 'Release'), visibleIf: (v) => v.mode === 'struktur' },
    { id: 'drop', label: L('Eintauchen', 'Drop in'), primary: true, visibleIf: (v) => v.mode === 'erkennen' },
    { id: 'run', label: L('Start', 'Start'), primary: true, visibleIf: (v) => v.mode === 'versuch' },
    { id: 'zero', label: L('Zurück auf 0', 'Back to 0'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Kennzahl', 'Key value'), spoiler: true },
  ],
  presets: [
    { id: 'thermoplast', label: L('Thermoplast wird beim Erwärmen weich', 'A thermoplastic softens on heating'), values: { mode: 'struktur', cls: 'amorph', T: 130, dehn: 0, los: false } },
    { id: 'duroplast', label: L('Duroplast zersetzt sich, statt zu schmelzen', 'A thermoset decomposes instead of melting'), values: { mode: 'struktur', cls: 'duroplast', T: 320, dehn: 0, los: false } },
    { id: 'elastomer', label: L('Elastomer springt nach dem Dehnen zurück', 'An elastomer springs back after stretching'), values: { mode: 'struktur', cls: 'elastomer', T: 20, dehn: 100, los: true } },
    { id: 'pe', label: L('Teilkristallines PE: zäh, dann klare Schmelze', 'Semi-crystalline PE: tough, then a clear melt'), values: { mode: 'struktur', cls: 'teilkrist', T: 150, dehn: 0, los: false, lvl: 'vertieft', nums: true } },
    { id: 'wasser', label: L('Schwimm-Sink-Probe in drei Flüssigkeiten', 'Float-sink test in three liquids'), values: { mode: 'erkennen', fl: 'drei' } },
    { id: 'salz', label: L('Salzlösung trennt PS von PET und PVC', 'Salt solution separates PS from PET and PVC'), values: { mode: 'erkennen', fl: 'salz', ws: 26 } },
    { id: 'pppe', label: L('PP und PE trennen: Ethanol-Wasser', 'Separating PP and PE: ethanol-water'), values: { mode: 'erkennen', fl: 'ethanol', we: 50, lvl: 'vertieft', nums: true } },
    { id: 'werk', label: L('Werkstoffliches Recycling: Ketten werden kürzer', 'Mechanical recycling: chains get shorter'), values: { mode: 'recycling', weg: 'werk', n: 4, fr: 0 } },
    { id: 'pe-brennt', label: L('Verbrennung von PE: Massenbilanz', 'Burning PE: mass balance'), values: { mode: 'recycling', weg: 'energie', kp: 'pehd', mk: 1 } },
    { id: 'pvc', label: L('Verbrennung von PVC: Chlorwasserstoff', 'Burning PVC: hydrogen chloride'), values: { mode: 'recycling', weg: 'energie', kp: 'pvc', mk: 1, lvl: 'vertieft', nums: true } },
    { id: 'gemisch', label: L('Gemisch trennen: vier sortenreine Fraktionen', 'Separating a mixture: four single-type fractions'), values: { mode: 'versuch', seq: 'ews', netz: true, vt: 3 * STAGE_TIME } },
    { id: 'blasen', label: L('Ohne Spülmittel: Luftblasen stören', 'Without detergent: air bubbles interfere'), values: { mode: 'versuch', seq: 'ws', netz: false, vt: 2 * STAGE_TIME } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasS'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    let colors = readAtomColors();

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    new TapTarget(surface, {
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

    // Aufheizen und Trennung im Zeitraffer
    let running = false;
    let runT = 0;
    // Sekunden seit dem Eintauchen (Erkennen)
    let dropT = DROP_TIME;
    // Üben
    let task: PlasticTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl === 'einfach';
    const numbers = () => !simple() && p.nums;
    const still = () => prefersReducedMotion();
    const play = () => {
      if (!still()) ctx.clock.play();
    };

    const cls = (): ClassId => ((CLASSES as readonly string[]).includes(p.cls) ? (p.cls as ClassId) : 'amorph');
    const fluid = (): FluidMode => (p.fl === 'salz' || p.fl === 'ethanol' ? p.fl : 'drei');
    const route = (): RouteId => ((ROUTES as readonly string[]).includes(p.weg) ? (p.weg as RouteId) : 'werk');
    const seq = (): SequenceId => ((SEQS as readonly string[]).includes(p.seq) ? (p.seq as SequenceId) : 'ews');
    const burnPlastic = (): PlasticId => ((BURNABLE as readonly string[]).includes(p.kp) ? (p.kp as PlasticId) : 'pehd');
    const foreign = () => (simple() ? 0 : p.fr / 100);
    const temp = () => (running && p.mode === 'struktur' ? runT : p.T);
    const sortT = () => (running && p.mode === 'versuch' ? runT : p.vt);

    function tap(id: string): void {
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      updateReadouts();
      ctx.requestRender();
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
      let key = '–';
      const mode = p.mode as Mode;
      if (mode === 'struktur') {
        const T = temp();
        const st = stateAt(cls(), T);
        ctx.readout('info', tr('rdState', { c: loc({ lang: ctx.lang } as View, CLASS[cls()].name), T: fmt.num(T, 0), s: ctx.t(`state_${st}`) }));
        const E = Math.pow(10, logModulus(cls(), T));
        key = st === 'zersetzt' ? '–' : tr('rdE', { e: E >= 1e9 ? `${fmt.num(E / 1e9, 1)} GPa` : E >= 1e6 ? `${fmt.num(E / 1e6, 0)} MPa` : `${fmt.num(E / 1e3, 0)} kPa` });
      } else if (mode === 'erkennen') {
        const list = fluids({ fluid: fluid(), ws: p.ws, we: p.we });
        const f = list.find((x) => x.id === 'wasser') ?? list[0]!;
        ctx.readout('info', tr('rdFloat', { l: ctx.t(`liq_${f.id}`), k: PLASTICS.filter((id) => PLASTIC[id].rho < f.rho).length }));
        key = tr('rdRho', { r: fmt.fixed(f.rho, 3) });
      } else if (mode === 'recycling') {
        const r = route();
        if (r === 'werk') {
          ctx.readout('info', tr('rdWerk', { n: p.n, q: fmt.num(strength(p.n, foreign()) * 100, 0) }));
          key = `${ctx.t('rowChain')}: ${fmt.num(chainAfter(p.n) * 100, 0)} %`;
        } else if (r === 'energie') {
          const b = burn(burnPlastic(), p.mk);
          ctx.readout('info', tr('rdBurn', { m: fmt.num(p.mk, 1), p: PLASTIC[burnPlastic()].short, c: fmt.fixed(b.co2, 2) }));
          key = tr('rdEnergy', { e: fmt.num(b.energy, 0) });
        } else ctx.readout('info', tr('rdRoh', { o: fmt.num(PYROLYSIS.oil * 100, 0) }));
      } else if (mode === 'versuch') {
        const t = sortT();
        const res = separate(seq(), p.netz);
        const done = res.fractions.filter((f) => t >= f.stage * STAGE_TIME + 7);
        ctx.readout('info', tr('rdSort', { t: fmt.num(Math.min(t, sortDuration(seq())), 0), k: done.length }));
        key = tr('rdPure', { k: res.fractions.filter((f) => purity(f.chips).share === 1).length, n: res.fractions.length });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { struktur: 'canvasS', erkennen: 'canvasE', recycling: 'canvasR', versuch: 'canvasV', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasS';
      surface.canvas.setAttribute('aria-label', ctx.t(k));
    };

    /** Schnipsel neu eintauchen */
    const drop = () => {
      dropT = still() ? DROP_TIME : 0;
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
        if (!fresh && ['T', 'cls', 'vt', 'seq', 'netz', 'mode'].some((k) => changed.has(k))) running = false;
        if (source === 'input' && ['fl', 'ws', 'we'].some((k) => changed.has(k))) drop();
        // Rauch, Fließen und Wackeln der Ketten bewegen sich weiter
        if (p.mode === 'struktur' || p.mode === 'recycling') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'heat') {
          running = !still();
          runT = Math.min(p.T, 20);
          if (still() && p.T !== T_MAX) {
            ctx.set({ T: T_MAX });
            return;
          }
          play();
        } else if (id === 'pull') {
          const target = p.dehn > 0 ? p.dehn : 100;
          if (p.dehn !== target || p.los) {
            ctx.set({ dehn: target, los: false });
            return;
          }
        } else if (id === 'release') {
          if (!p.los) {
            ctx.set({ los: true });
            return;
          }
        } else if (id === 'drop') drop();
        else if (id === 'run') {
          const end = sortDuration(seq());
          running = !still();
          runT = 0;
          if (still() && p.vt !== end) {
            ctx.set({ vt: end });
            return;
          }
          play();
        } else if (id === 'zero') {
          running = false;
          if (p.vt !== 0) {
            ctx.set({ vt: 0 });
            return;
          }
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
        let busy = false;
        if (p.mode === 'struktur') {
          if (running) {
            runT = Math.min(T_MAX, runT + (h * (T_MAX - 20)) / HEAT_TIME);
            if (runT >= T_MAX) {
              running = false;
              if (p.T !== T_MAX) ctx.set({ T: T_MAX });
            }
          }
          busy = !still();
        } else if (p.mode === 'erkennen') {
          if (dropT < DROP_TIME) dropT = Math.min(DROP_TIME, dropT + h);
          busy = dropT < DROP_TIME || !still();
        } else if (p.mode === 'versuch') {
          const end = sortDuration(seq());
          if (running) {
            runT = Math.min(end, runT + h * SORT_SPEED);
            if (runT >= end) {
              running = false;
              if (p.vt !== end) ctx.set({ vt: end });
            }
          }
          busy = running;
        } else if (p.mode === 'recycling') busy = !still();
        if (!busy) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        running = false;
      },
      render() {
        const g = surface.begin();
        colors = readAtomColors(surface.canvas);
        const k = Math.max(1, Math.min(1.5, Math.min(surface.width / 900, surface.height / 520)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surface.width / k, h: surface.height / k };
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
          dpr: surface.dpr * k,
        };
        switch (p.mode as Mode) {
          case 'struktur':
            drawStructure(v, r, { cls: cls(), T: temp(), e: p.dehn / 100, released: p.los, numbers: numbers(), simple: simple() });
            break;
          case 'erkennen':
            drawIdentify(v, r, { fluid: fluid(), ws: p.ws, we: p.we, t: dropT, numbers: numbers(), simple: simple() });
            break;
          case 'recycling':
            drawRecycling(v, r, { route: route(), passes: p.n, foreign: foreign(), plastic: burnPlastic(), mass: p.mk, numbers: numbers(), simple: simple() });
            break;
          case 'versuch':
            drawSort(v, r, { seq: seq(), wetting: p.netz, t: sortT(), numbers: numbers(), simple: simple() });
            break;
          case 'ueben':
            drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries: qTries, score });
            break;
        }
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => tap(h.id) })));
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
