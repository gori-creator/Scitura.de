import { defineSimulation, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  economy,
  ENERGY_CASES,
  energyBalance,
  energyCase,
  lowerCo2,
  PAIRS,
  pairById,
  PRODUCT_IDS,
  PRODUCTS,
  routeValues,
  type EnergyCaseId,
  type Localized,
  type ProductId,
} from './model';
import { drawAtomView, PAIR_SHORT } from './scene-atom';
import { CASE_NAME, drawEnergieView } from './scene-energie';
import { drawQuiz } from './scene-quiz';
import { drawWegeView, GUESS_NAME } from './scene-wege';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'wege' | 'atom' | 'energie' | 'ueben';

const isProduct = (x: unknown): x is ProductId => PRODUCT_IDS.includes(x as ProductId);
const isPair = (x: unknown): boolean => PAIRS.some((p) => p.id === x);
const isCase = (x: unknown): x is EnergyCaseId => ENERGY_CASES.some((c) => c.id === x);

/** Beispiel „Wege“ mit allen Zuständen der Vermutung zurückgesetzt */
const W = { mode: 'wege', ask: false, vw: 'offen', rv: false } as const;

/**
 * Nachhaltigkeit und Energiebilanz (Klasse 11–13): zwei Herstellungswege
 * (Energie und CO₂ je Kilogramm), Atomökonomie und E-Faktor, Energiebilanz
 * mit Mindestbedarf und Abwärme. Alle Werte sind Modellwerte in der
 * Größenordnung veröffentlichter Ökobilanzen.
 */
export default defineSimulation({
  id: 'nachhaltigkeit',
  layout: { aspect: 1.35, aspectNarrow: 0.42 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'wege', label: L('Wege vergleichen', 'Compare routes') },
        { value: 'atom', label: L('Atomökonomie und E-Faktor', 'Atom economy and E factor') },
        { value: 'energie', label: L('Energiebilanz', 'Energy balance') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'wege',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Grundlagen', 'basic') },
        { value: 'vertieft', label: L('vertieft', 'advanced') },
      ],
      default: 'einfach',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'ask', type: 'boolean', label: L('Erst vermuten', 'Predict first'), default: true, visibleIf: (v) => v.mode === 'wege' },
    // Wege vergleichen
    {
      key: 'pd',
      type: 'choice',
      label: L('Produkt', 'Product'),
      options: PRODUCT_IDS.map((id) => ({ value: id, label: PRODUCTS[id].name })),
      default: 'pet',
      visibleIf: (v) => v.mode === 'wege',
    },
    { key: 'rc', type: 'number', label: L('Recyclinganteil', 'Recycled share'), min: 0, max: 100, step: 5, default: 0, unit: '%', visibleIf: (v) => v.mode === 'wege' && v.pd !== 'nh3' },
    { key: 'gr', type: 'number', label: L('CO₂ je kWh Strom', 'CO₂ per kWh of electricity'), min: 0, max: 800, step: 10, default: 380, unit: 'g/kWh', visibleIf: (v) => v.mode === 'wege' && v.pd === 'nh3' },
    {
      key: 'vw',
      type: 'choice',
      label: L('Deine Vermutung: weniger CO₂', 'Your prediction: less CO₂'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'a', label: GUESS_NAME.a },
        { value: 'b', label: GUESS_NAME.b },
        { value: 'gleich', label: GUESS_NAME.gleich },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'wege' && !!v.ask,
    },
    { key: 'rv', type: 'boolean', label: L('CO₂ aufgedeckt', 'CO₂ revealed'), default: false, visibleIf: () => false },
    // Atomökonomie
    {
      key: 'rp',
      type: 'choice',
      label: L('Reaktionspaar', 'Reaction pair'),
      options: PAIRS.map((p) => ({ value: p.id, label: PAIR_SHORT[p.id]! })),
      default: 'eo',
      visibleIf: (v) => v.mode === 'atom',
    },
    { key: 'yi', type: 'number', label: L('Ausbeute', 'Yield'), min: 10, max: 100, step: 5, default: 100, unit: '%', visibleIf: (v) => v.mode === 'atom' },
    { key: 'ax', type: 'number', label: L('Hilfsstoffe (Lösungsmittel …)', 'Auxiliaries (solvent …)'), min: 0, max: 20, step: 0.5, default: 0, unit: 'kg/kg', visibleIf: (v) => v.mode === 'atom' },
    // Energiebilanz
    {
      key: 'ec',
      type: 'choice',
      label: L('Fall', 'Case'),
      options: ENERGY_CASES.map((c) => ({ value: c.id, label: CASE_NAME[c.id]! })),
      default: 'alu-prim',
      visibleIf: (v) => v.mode === 'energie',
    },
    { key: 'wr', type: 'number', label: L('Abwärme genutzt', 'Waste heat used'), min: 0, max: 60, step: 5, default: 0, unit: '%', visibleIf: (v) => v.mode === 'energie' },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'wege'
      ? v.ask
        ? L('Vermute, welcher Weg weniger CO₂ verursacht, dann „CO₂ aufdecken“.', 'Predict which route causes less CO₂, then “Reveal CO₂”.')
        : L('Produkt wählen und die Balken von Weg A und Weg B vergleichen.', 'Choose a product and compare the bars of route A and route B.')
      : v.mode === 'atom'
        ? L('Reaktionspaar wählen; Ausbeute und Hilfsstoffe ändern den E-Faktor.', 'Choose a reaction pair; yield and auxiliaries change the E factor.')
        : v.mode === 'energie'
          ? L('Fall wählen und die genutzte Abwärme verändern.', 'Choose a case and change the waste heat used.')
          : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'reveal', label: L('CO₂ aufdecken', 'Reveal CO₂'), primary: true, visibleIf: (v) => v.mode === 'wege' && !!v.ask && !v.rv },
    { id: 'again', label: L('Neu vermuten', 'Predict again'), visibleIf: (v) => v.mode === 'wege' && !!v.ask && !!v.rv },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Lösung', 'Answer'), spoiler: true },
  ],
  presets: [
    { id: 'pet', label: L('PET: neu gegen recycelt', 'PET: new versus recycled'), values: { ...W, pd: 'pet', rc: 0 } },
    { id: 'pet50', label: L('PET-Flasche mit 50 % Recyclinganteil', 'PET bottle with 50 % recycled share'), values: { ...W, pd: 'pet', rc: 50 } },
    { id: 'alu', label: L('Aluminium: primär gegen recycelt', 'Aluminium: primary versus recycled'), values: { ...W, pd: 'alu', rc: 0 } },
    { id: 'wind', label: L('Grüner Ammoniak mit Windstrom (10 g/kWh)', 'Green ammonia with wind power (10 g/kWh)'), values: { ...W, pd: 'nh3', gr: 10 } },
    { id: 'mix', label: L('Grüner Ammoniak mit dem Strommix (380 g/kWh)', 'Green ammonia with the grid mix (380 g/kWh)'), values: { ...W, pd: 'nh3', gr: 380 } },
    { id: 'eo', label: L('Ethylenoxid: zwei Wege', 'Ethylene oxide: two routes'), values: { mode: 'atom', rp: 'eo', yi: 100, ax: 0 } },
    { id: 'ethanol', label: L('Ethanol: Gärung gegen Hydratisierung', 'Ethanol: fermentation versus hydration'), values: { mode: 'atom', rp: 'ethanol', yi: 100, ax: 0 } },
    { id: 'wasserstoff', label: L('Wasserstoff: Dampfreformierung gegen Elektrolyse', 'Hydrogen: steam reforming versus electrolysis'), values: { mode: 'atom', rp: 'h2', yi: 100, ax: 0 } },
    { id: 'efaktor', label: L('E-Faktor mit 80 % Ausbeute und 5 kg Lösungsmittel', 'E factor with 80 % yield and 5 kg of solvent'), values: { mode: 'atom', rp: 'eo', yi: 80, ax: 5, lvl: 'vertieft' } },
    { id: 'alu-energie', label: L('Energiebilanz Aluminium primär', 'Energy balance of primary aluminium'), values: { mode: 'energie', ec: 'alu-prim', wr: 0 } },
    { id: 'abwaerme', label: L('Ammoniak: Abwärme nutzen', 'Ammonia: using the waste heat'), values: { mode: 'energie', ec: 'nh3-grau', wr: 40 } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    pet: 'pet.webp',
    dose: 'dose.webp',
    duenger: 'duengersack.webp',
    ballen: 'pet-ballen.webp',
    schrott: 'alu-schrott.webp',
    rohoel: 'rohoel.webp',
    bauxit: 'bauxit.webp',
    erdgas: 'erdgas.webp',
    windrad: 'windrad.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasW'));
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

    let warn = false;
    let warnTimer: ReturnType<typeof setTimeout> | undefined;
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const simple = () => p.lvl !== 'vertieft';
    const product = (): ProductId => (isProduct(p.pd) ? p.pd : 'pet');
    const pair = () => pairById(String(p.rp));
    const caseId = (): EnergyCaseId => (isCase(p.ec) ? p.ec : 'alu-prim');

    const flash = () => {
      warn = true;
      if (warnTimer) clearTimeout(warnTimer);
      warnTimer = setTimeout(() => {
        warn = false;
        ctx.requestRender();
      }, 2500);
      ctx.requestRender();
    };
    const askFirst = () => {
      ctx.announce(ctx.t('guessFirst'));
      flash();
    };

    function tap(id: string): void {
      const [kind, val] = id.split(':');
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      if (!val) return;
      if (kind === 'pd' && isProduct(val)) ctx.set({ pd: val, rv: false, vw: 'offen' });
      else if (kind === 'guess') {
        if (!p.rv && (val === 'a' || val === 'b' || val === 'gleich')) ctx.set({ vw: val });
      } else if (kind === 'gr') ctx.set({ gr: Number(val) });
      else if (kind === 'rp' && isPair(val)) ctx.set({ rp: val });
      else if (kind === 'ec' && isCase(val)) ctx.set({ ec: val });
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
      if (mode === 'wege') {
        const pr = PRODUCTS[product()];
        const [a, b] = pr.routes.map((rt) => routeValues(rt, p.gr).energy);
        ctx.readout('info', tr('rdWege', { a: fmt.num(a!, 1), b: fmt.num(b!, 1) }));
        const w = lowerCo2(pr, p.gr);
        const name = w === -1 ? (lang === 'de' ? 'beide etwa gleich' : 'both about the same') : `${GUESS_NAME[w === 0 ? 'a' : 'b'][lang]}: ${pr.routes[w === 0 ? 0 : 1].name[lang]}`;
        key = tr('keyWege', { w: name });
      } else if (mode === 'atom') {
        const [a, b] = pair().reactions.map((rx) => economy(rx).ae * 100);
        ctx.readout('info', ctx.isHidden('key') ? null : tr('rdAtom', { a: fmt.num(a!, 1), b: fmt.num(b!, 1) }));
        key = tr('keyAtom', { w: pair().lesson[lang] });
      } else if (mode === 'energie') {
        const c = energyCase(caseId());
        const bal = energyBalance(c, p.wr / 100);
        ctx.readout('info', ctx.isHidden('key') ? null : tr('rdEnergie', { c: CASE_NAME[c.id]![lang], e: fmt.num(bal.efficiency * 100, 0) }));
        key = tr('keyEnergie', { m: fmt.num(bal.min, 1) });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { wege: 'canvasW', atom: 'canvasA', energie: 'canvasE', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasW';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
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
        // anderes Produkt über den Regler: Vermutung von vorn (nicht bei geteilten Links)
        if (source === 'input' && changed.has('pd') && !changed.has('rv')) ctx.set({ rv: false, vw: 'offen' });
        // Vermutung wieder ausschalten: Balken sichtbar
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'reveal') {
          if (p.vw === 'offen') {
            askFirst();
            return;
          }
          ctx.set({ rv: true });
          return;
        }
        if (id === 'again') {
          ctx.set({ rv: false, vw: 'offen' });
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
          time: 0,
          still: true,
        };
        const mode = p.mode as Mode;
        const hide = ctx.isHidden('key');
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'wege') {
          drawWegeView(v, r, { product: product(), rc: p.rc, gr: p.gr, ask: !!p.ask, guess: String(p.vw), revealed: !!p.rv, simple: simple(), warn, hide });
        } else if (mode === 'atom') {
          drawAtomView(v, r, { pair: pair().id, yi: p.yi, ax: p.ax, simple: simple(), hide });
        } else if (mode === 'energie') {
          drawEnergieView(v, r, { ec: caseId(), wr: p.wr, simple: simple(), hide });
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
      hiddenChange() {
        updateReadouts();
        ctx.requestRender();
      },
      destroy: () => {
        if (warnTimer) clearTimeout(warnTimer);
        surfaceEl.destroy();
      },
    };
  },
});

