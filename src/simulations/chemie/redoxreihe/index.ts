import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import { ACID_T_MAX, ALL_CELLS, CELLS, hydrogenVolume, isMetal, isOxide, isOxMetal, matrixText, METAL, METALS, OXIDE, oxideReaction, OX_METALS, OX_T_MAX, OXIDES, parseMatrix, reacts, rowCounts, saltBalance, saltProgress, SALT_T_MAX, sub, acidProgress, type Localized, type MetalId, type OxideId, type OxMetalId } from './model';
import { blechStatus, drawBlech } from './scene-blech';
import { drawOxideScene, oxideStatus } from './scene-oxide';
import { drawQuiz } from './scene-quiz';
import { drawReihe } from './scene-reihe';
import { acidStatus, drawSaeure } from './scene-saeure';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'blech' | 'reihe' | 'saeure' | 'oxide' | 'ueben';

/** Zeitraffer: Modellzeit je Sekunde Echtzeit */
const SALT_SPEED = 2;
const ACID_SPEED = 15;
const OX_SPEED = 1.5;

const metalOptions = METALS.map((m) => ({ value: m, label: L(`${METAL[m].name.de.charAt(0).toUpperCase()}${METAL[m].name.de.slice(1)} (${METAL[m].symbol})`, `${METAL[m].name.en} (${METAL[m].symbol})`) }));
const solutionOptions = METALS.map((m) => ({ value: m, label: L(`${METAL[m].solution.de} (${METAL[m].ion})`, `${METAL[m].solution.en} (${METAL[m].ion})`) }));
const oxMetalOptions = OX_METALS.map((m) => ({ value: m, label: L(`${METAL[m].name.de.charAt(0).toUpperCase()}${METAL[m].name.de.slice(1)} (${METAL[m].symbol})`, `${METAL[m].name.en} (${METAL[m].symbol})`) }));
const oxideOptions = OXIDES.map((m) => ({ value: m, label: L(`${OXIDE[m].name.de} (${sub(OXIDE[m].formula)})`, `${OXIDE[m].name.en} (${sub(OXIDE[m].formula)})`) }));

/**
 * Redoxreihe der Metalle auf drei Ebenen: Blech in Salzlösung, Tüpfelplatte,
 * Reagenzgläser mit Salzsäure, Gemisch aus Metall und Oxid über dem Brenner
 * (Stoff); Atome geben Elektronen ab, Ionen nehmen sie auf, Sauerstoff
 * wechselt den Partner (Teilchen); Teilgleichungen, Elektronenbilanz,
 * Redoxreihe, Massen, Gasvolumen und Reaktionsenthalpie (Symbol); 12 Aufgaben.
 */
export default defineSimulation({
  id: 'redoxreihe',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'reihe',
  layout: { aspect: 1.65, aspectNarrow: 0.5 },
  // Foto des Bunsenbrenners (Runde 18); das Luftloch und die Flamme bleiben gezeichnet
  images: {
    bunsenbrenner: 'bunsenbrenner.webp',
    syringe: 'kolbenprober.webp',
    bench: 'labortisch.webp',
    rack: 'staender.webp',
    stand: 'stativ.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'blech', label: L('Metall in Salzlösung', 'Metal in salt solution') },
        { value: 'reihe', label: L('Redoxreihe: Versuchsmatrix', 'Redox series: test matrix') },
        { value: 'saeure', label: L('Metalle in Säure', 'Metals in acid') },
        { value: 'oxide', label: L('Metall und Metalloxid', 'Metal and metal oxide') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'blech',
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
    { key: 'me', type: 'choice', label: L('Metall', 'Metal'), options: metalOptions, default: 'fe', visibleIf: (v) => v.mode === 'blech' },
    { key: 'io', type: 'choice', label: L('Salzlösung', 'Salt solution'), options: solutionOptions, default: 'cu', visibleIf: (v) => v.mode === 'blech' },
    { key: 't', type: 'number', label: L('Zeit seit dem Eintauchen', 'Time since dipping in'), min: 0, max: SALT_T_MAX, step: 0.5, default: SALT_T_MAX, unit: 'min', visibleIf: (v) => v.mode === 'blech' },
    { key: 'm', type: 'number', label: L('Masse des Blechs', 'Mass of the plate'), min: 0.1, max: 5, step: 0.01, default: 2, unit: 'g', visibleIf: (v) => v.mode === 'blech' && v.lvl === 'vertieft' },
    { key: 'vl', type: 'number', label: L('Volumen der Lösung', 'Volume of the solution'), min: 10, max: 200, step: 10, default: 50, unit: 'mL', visibleIf: (v) => v.mode === 'blech' && v.lvl === 'vertieft' },
    { key: 'c', type: 'number', label: L('Konzentration', 'Concentration'), min: 0.05, max: 1, step: 0.05, default: 0.1, unit: 'mol/L', visibleIf: (v) => v.mode === 'blech' && v.lvl === 'vertieft' },
    { key: 'tz', type: 'boolean', label: L('Teilchen-Zoom', 'Particle zoom'), default: true, visibleIf: (v) => v.mode === 'blech' || v.mode === 'oxide' },
    { key: 'mx', type: 'text', label: L('Aufgedeckte Felder', 'Uncovered cells'), default: '', visibleIf: () => false },
    { key: 'ms', type: 'choice', label: L('Metall', 'Metal'), options: metalOptions, default: 'mg', visibleIf: (v) => v.mode === 'saeure' },
    { key: 'ma', type: 'number', label: L('Masse des Metalls', 'Mass of the metal'), min: 0.01, max: 0.15, step: 0.01, default: 0.1, unit: 'g', visibleIf: (v) => v.mode === 'saeure' && v.lvl === 'vertieft' },
    { key: 'st', type: 'number', label: L('Zeit seit der Säurezugabe', 'Time since adding the acid'), min: 0, max: ACID_T_MAX, step: 5, default: 60, unit: 's', visibleIf: (v) => v.mode === 'saeure' },
    { key: 'om', type: 'choice', label: L('Metallpulver', 'Metal powder'), options: oxMetalOptions, default: 'zn', visibleIf: (v) => v.mode === 'oxide' },
    { key: 'ox', type: 'choice', label: L('Metalloxid', 'Metal oxide'), options: oxideOptions, default: 'cu', visibleIf: (v) => v.mode === 'oxide' },
    { key: 'mo', type: 'number', label: L('Masse des Oxids', 'Mass of the oxide'), min: 1, max: 20, step: 0.5, default: 1, unit: 'g', visibleIf: (v) => v.mode === 'oxide' && v.lvl === 'vertieft' },
    { key: 'ht', type: 'number', label: L('Zeit beim Erhitzen', 'Heating time'), min: 0, max: OX_T_MAX, step: 0.5, default: OX_T_MAX, unit: 's', visibleIf: (v) => v.mode === 'oxide' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'reihe' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'blech'
      ? L('Metall und Salzlösung wählen, dann „Eintauchen“. Bildet sich ein Belag?', 'Choose a metal and a salt solution, then "Dip in". Does a coating form?')
      : v.mode === 'reihe'
        ? L('Felder der Tüpfelplatte antippen. Welches Metall reagiert mit den meisten Salzlösungen?', 'Tap the cells of the spotting tile. Which metal reacts with the most salt solutions?')
        : v.mode === 'saeure'
          ? L('„Säure zugeben“ und die Gläser vergleichen; ein Glas antippen, um es auszuwählen.', '"Add acid" and compare the tubes; tap a tube to select it.')
          : v.mode === 'oxide'
            ? L('Metall und Oxid wählen, dann „Erhitzen“. Glüht das Gemisch auf?', 'Choose a metal and an oxide, then "Heat". Does the mixture glow up?')
            : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then "Check".'),
  actions: [
    { id: 'dip', label: L('Eintauchen', 'Dip in'), primary: true, visibleIf: (v) => v.mode === 'blech' },
    { id: 'all', label: L('Alle aufdecken', 'Uncover all'), primary: true, visibleIf: (v) => v.mode === 'reihe' },
    { id: 'clear', label: L('Neue Tüpfelplatte', 'New spotting tile'), visibleIf: (v) => v.mode === 'reihe' },
    { id: 'acid', label: L('Säure zugeben', 'Add acid'), primary: true, visibleIf: (v) => v.mode === 'saeure' },
    { id: 'heat', label: L('Erhitzen', 'Heat'), primary: true, visibleIf: (v) => v.mode === 'oxide' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Kennzahl', 'Key value'), spoiler: true },
  ],
  presets: [
    { id: 'nagel', label: L('Eisennagel in Kupfersulfatlösung', 'Iron nail in copper sulfate solution'), values: { mode: 'blech', me: 'fe', io: 'cu', t: 20 } },
    { id: 'kupfer-eisen', label: L('Kupfer in Eisensulfatlösung: nichts passiert', 'Copper in iron sulfate solution: nothing happens'), values: { mode: 'blech', me: 'cu', io: 'fe', t: 20 } },
    { id: 'silberbaum', label: L('Kupfer in Silbernitratlösung: Silberbaum', 'Copper in silver nitrate solution: silver tree'), values: { mode: 'blech', me: 'cu', io: 'ag', t: 20 } },
    { id: 'aluminium', label: L('Aluminium in Kupfersulfatlösung: erst die Oxidschicht', 'Aluminium in copper sulfate solution: the oxide layer first'), values: { mode: 'blech', me: 'al', io: 'cu', t: 3, lvl: 'vertieft' } },
    { id: 'matrix', label: L('Versuchsmatrix aufdecken', 'Uncover the test matrix'), values: { mode: 'reihe', mx: ALL_CELLS } },
    { id: 'salzsaeure', label: L('Magnesium, Zink und Kupfer in Salzsäure', 'Magnesium, zinc and copper in hydrochloric acid'), values: { mode: 'saeure', ms: 'zn', st: 60 } },
    { id: 'wasserstoff', label: L('Wasserstoff aus 0,1 g Magnesium', 'Hydrogen from 0.1 g of magnesium'), values: { mode: 'saeure', ms: 'mg', ma: 0.1, st: 180, lvl: 'vertieft', nums: true } },
    { id: 'thermit', label: L('Thermitreaktion', 'Thermite reaction'), values: { mode: 'oxide', om: 'al', ox: 'fe', mo: 10, ht: 6 } },
    { id: 'kupferoxid', label: L('Kupferoxid und Zink', 'Copper oxide and zinc'), values: { mode: 'oxide', om: 'zn', ox: 'cu', mo: 1, ht: 12 } },
    { id: 'zinkoxid', label: L('Kupfer und Zinkoxid: keine Reaktion', 'Copper and zinc oxide: no reaction'), values: { mode: 'oxide', om: 'cu', ox: 'zn', ht: 12 } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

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
          if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id;
        }
        return null;
      },
      onTap: (id) => tap(id),
    });

    // Zeitraffer: läuft der Ablauf, gilt runT statt des Zeitreglers
    let running = false;
    let runT = 0;
    let runEnd = 0;
    // Versuchsmatrix: ausgewählte Zelle
    let sel = -1;
    // Üben
    let task: QuizTask = makeTask(1);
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

    const metal = (): MetalId => (isMetal(p.me) ? p.me : 'fe');
    const salt = (): MetalId => (isMetal(p.io) ? p.io : 'cu');
    const acidMetal = (): MetalId => (isMetal(p.ms) ? p.ms : 'mg');
    const oxMetal = (): OxMetalId => (isOxMetal(p.om) ? p.om : 'zn');
    const oxide = (): OxideId => (isOxide(p.ox) ? p.ox : 'cu');
    const mass = () => (simple() ? 2 : p.m);
    const vol = () => (simple() ? 50 : p.vl);
    const conc = () => (simple() ? 0.1 : p.c);
    const acidMass = () => (simple() ? 0.1 : p.ma);
    const oxMass = () => (simple() ? 1 : p.mo);
    const timeKey = (): 't' | 'st' | 'ht' => (p.mode === 'saeure' ? 'st' : p.mode === 'oxide' ? 'ht' : 't');
    const now = (key: 't' | 'st' | 'ht') => (running ? runT : (p[key] as number));
    const cells = () => parseMatrix(String(p.mx ?? ''));
    const view = (): View => ({ lang: ctx.lang }) as View;
    const T = (de: string, en: string) => (ctx.lang === 'de' ? de : en);

    function tap(id: string): void {
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      if (id.startsWith('c')) {
        const k = Number(id.slice(1));
        if (Number.isInteger(k) && k >= 0 && k < CELLS) {
          sel = k;
          const c = cells();
          if (!c[k]) {
            c[k] = true;
            ctx.set({ mx: matrixText(c) });
            return;
          }
        }
      } else if (id.startsWith('a_')) {
        const m = id.slice(2);
        if (isMetal(m) && m !== p.ms) {
          ctx.set({ ms: m });
          return;
        }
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
      const v = view();
      const mode = p.mode as Mode;
      if (mode === 'blech') {
        const s = { m: metal(), n: salt(), t: now('t'), mass: mass(), V: vol(), c: conc(), zoom: p.tz, numbers: numbers(), simple: simple() };
        ctx.readout('info', blechStatus(v, s));
        if (!reacts(s.m, s.n)) key = s.m === s.n ? '–' : T(`${METAL[s.m].symbol} ist edler als ${METAL[s.n].symbol}`, `${METAL[s.m].symbol} is nobler than ${METAL[s.n].symbol}`);
        else {
          const b = saltBalance(s.m, s.n, s.mass, s.V, s.c, saltProgress(s.m, s.n, s.t));
          key = numbers() ? T(`Blech ${fmt.fixed(b.plate, 3)} g (${fmt.signed(b.plate - s.mass, 3)} g)`, `plate ${fmt.fixed(b.plate, 3)} g (${fmt.signed(b.plate - s.mass, 3)} g)`) : T(`${METAL[s.m].symbol} ist unedler als ${METAL[s.n].symbol}`, `${METAL[s.m].symbol} is less noble than ${METAL[s.n].symbol}`);
        }
      } else if (mode === 'reihe') {
        const c = cells();
        const open = c.filter((x, k) => x && Math.floor(k / METALS.length) !== k % METALS.length).length;
        ctx.readout('info', T(`${open} von 30 Versuchen gemacht`, `${open} of 30 tests done`));
        const counts = rowCounts(c);
        if (counts.every((x) => x !== null)) key = [...METALS].sort((a, b) => counts[METALS.indexOf(b)]! - counts[METALS.indexOf(a)]!).map((m) => METAL[m].symbol).join(' < ');
      } else if (mode === 'saeure') {
        const s = { sel: acidMetal(), mass: acidMass(), t: now('st'), numbers: numbers(), simple: simple() };
        ctx.readout('info', acidStatus(v, s));
        key = `V(H₂) = ${fmt.num(hydrogenVolume(s.sel, s.mass) * acidProgress(s.sel, s.t), 1)} mL`;
      } else if (mode === 'oxide') {
        const s = { m: oxMetal(), n: oxide(), mo: oxMass(), t: now('ht'), zoom: p.tz, numbers: numbers(), simple: simple() };
        ctx.readout('info', oxideStatus(v, s));
        const x = oxideReaction(s.m, s.n);
        key = x.ok ? (numbers() ? `ΔrH = ${fmt.num(x.dH, 1)} kJ/mol` : T(`${METAL[s.m].symbol} ist unedler als ${METAL[s.n].symbol}`, `${METAL[s.m].symbol} is less noble than ${METAL[s.n].symbol}`)) : T('keine Reaktion', 'no reaction');
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { blech: 'canvasB', reihe: 'canvasR', saeure: 'canvasS', oxide: 'canvasO', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasB';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    /** Ablauf im Zeitraffer von 0 bis end starten; ohne Bewegung gleich ans Ende */
    const start = (key: 't' | 'st' | 'ht', end: number) => {
      runEnd = end;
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
        if (fresh && !cells().some((x) => x)) sel = -1;
        // eigene Änderungen (beim Start eines Ablaufs) halten den Zeitraffer nicht an
        if (!fresh && source === 'input' && ['t', 'st', 'ht', 'mode', 'me', 'io', 'ms', 'om', 'ox'].some((k) => changed.has(k))) running = false;
        if (p.mode !== 'ueben' && p.mode !== 'reihe') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'dip') return start('t', SALT_T_MAX);
        if (id === 'acid') return start('st', ACID_T_MAX);
        if (id === 'heat') return start('ht', OX_T_MAX);
        if (id === 'all') {
          ctx.set({ mx: ALL_CELLS });
          return;
        }
        if (id === 'clear') {
          sel = -1;
          if (p.mx !== '') {
            ctx.set({ mx: '' });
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
        if (running) {
          const speed = p.mode === 'saeure' ? ACID_SPEED : p.mode === 'oxide' ? OX_SPEED : SALT_SPEED;
          runT = Math.min(runEnd, runT + h * speed);
          if (runT >= runEnd) {
            running = false;
            const key = timeKey();
            if (p[key] !== runEnd) ctx.set({ [key]: runEnd });
          }
        }
        if (still() && !running) ctx.clock.pause();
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
          hide: ctx.isHidden('key'),
          dpr: surfaceEl.dpr * k,
        };
        switch (p.mode as Mode) {
          case 'blech':
            drawBlech(v, r, { m: metal(), n: salt(), t: now('t'), mass: mass(), V: vol(), c: conc(), zoom: p.tz, numbers: numbers(), simple: simple() });
            break;
          case 'reihe':
            drawReihe(v, r, { cells: cells(), sel, simple: simple() });
            break;
          case 'saeure':
            drawSaeure(v, r, { sel: acidMetal(), mass: acidMass(), t: now('st'), numbers: numbers(), simple: simple() });
            break;
          case 'oxide':
            drawOxideScene(v, r, { m: oxMetal(), n: oxide(), mo: oxMass(), t: now('ht'), zoom: p.tz, numbers: numbers(), simple: simple() });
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
      destroy: () => surfaceEl.destroy(),
    };
  },
});
