import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { L, type View } from './common';
import { drawKineticView, KIN_GUESS, statsOf, verdictOf } from './scene-kinetik';
import { drawQuiz } from './scene-quiz';
import { drawSynthView } from './scene-synthese';
import { drawWirkView, pctText } from './scene-wirkort';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';
import { activeEnzyme, decomposedImpurity, ENZYME_BLOCKED, isViolet, OLD_TABLET_DECOMPOSED, SITES, synthesis, unchargedCount, unchargedFraction, type Dosing, type Site } from './model';

type Mode = 'synthese' | 'wirkort' | 'kinetik' | 'ueben';
type AnimKind = 'run' | 'fe' | 'give' | 'take';

/** Dauer der Abläufe (s) */
const DUR: Record<AnimKind, number> = { run: 2.6, fe: 2.2, give: 1.5, take: 3 };

const STEPS = ['rinde', 'sal', 'ass'] as const;
type Step = (typeof STEPS)[number];
const isStep = (s: unknown): s is Step => (STEPS as readonly string[]).includes(String(s));
const isSite = (s: unknown): s is Site => s === 'magen' || s === 'darm' || s === 'blut';

/**
 * Arzneimittel (Klasse 11–13, Wahlthema): von der Weidenrinde über die
 * Salicylsäure zur Acetylsalicylsäure (Synthese, Reinheitsprobe), Wirkort
 * (Enzym), Aufnahme im Körper, Weg zum Medikament und die Konzentrations-
 * Zeit-Kurve eines Modellwirkstoffs. Immer erst vermuten.
 */
export default defineSimulation({
  id: 'arzneimittel',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  layout: { aspect: 1.65, aspectNarrow: 0.44, aspectPhone: 0.44 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'synthese', label: L('Vom Weidenbaum zur Tablette', 'From willow tree to tablet') },
        { value: 'wirkort', label: L('Wirkort und Aufnahme', 'Site of action and uptake') },
        { value: 'kinetik', label: L('Dosis und Zeit', 'Dose and time') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'synthese',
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
    { key: 'ask', type: 'boolean', label: L('Erst vermuten', 'Predict first'), default: true, visibleIf: (v) => (v.mode === 'synthese' && v.st === 'ass') || v.mode === 'kinetik' },
    // Vom Weidenbaum zur Tablette
    {
      key: 'st',
      type: 'choice',
      label: L('Stufe', 'Step'),
      options: [
        { value: 'rinde', label: L('Weidenrinde', 'Willow bark') },
        { value: 'sal', label: L('Salicylsäure', 'Salicylic acid') },
        { value: 'ass', label: L('Acetylsalicylsäure (ASS)', 'Acetylsalicylic acid (ASA)') },
      ],
      default: 'rinde',
      visibleIf: (v) => v.mode === 'synthese',
    },
    { key: 'pr', type: 'choice', label: L('Probe', 'Sample'), options: [{ value: 'frisch', label: L('frisch hergestelltes Produkt', 'freshly made product') }, { value: 'alt', label: L('alte Tablette', 'old tablet') }], default: 'frisch', visibleIf: (v) => v.mode === 'synthese' && v.st === 'ass' },
    { key: 'ms', type: 'number', label: L('Masse Salicylsäure', 'Mass of salicylic acid'), min: 1, max: 5, step: 0.5, default: 2, unit: 'g', visibleIf: (v) => v.mode === 'synthese' && v.st === 'ass' && v.pr === 'frisch' },
    { key: 'cv', type: 'number', label: L('Umsatz', 'Conversion'), min: 50, max: 100, step: 5, default: 95, unit: '%', help: L('Wie viel der Salicylsäure reagiert. Unter 100 % bleibt Salicylsäure im Produkt.', 'How much of the salicylic acid reacts. Below 100 % some stays in the product.'), visibleIf: (v) => v.mode === 'synthese' && v.st === 'ass' && v.pr === 'frisch' },
    { key: 'rs', type: 'boolean', label: L('Reaktion gestartet', 'Reaction started'), default: false, visibleIf: () => false },
    { key: 'pt', type: 'boolean', label: L('Eisen(III)-chlorid zugegeben', 'Iron(III) chloride added'), default: false, visibleIf: () => false },
    { key: 'vg', type: 'choice', label: L('Vermutung Probe', 'Prediction test'), options: [{ value: 'offen', label: L('noch offen', 'not yet') }, { value: 'violett', label: L('violett', 'violet') }, { value: 'nicht', label: L('nicht violett', 'not violet') }], default: 'offen', visibleIf: () => false },
    // Wirkort und Aufnahme
    {
      key: 'tw',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'enzym', label: L('Enzym', 'Enzyme') },
        { value: 'aufnahme', label: L('Aufnahme im Körper', 'Uptake in the body') },
        { value: 'weg', label: L('Weg zum Medikament', 'Path to a medicine') },
      ],
      default: 'enzym',
      visibleIf: (v) => v.mode === 'wirkort',
    },
    { key: 'gv', type: 'boolean', label: L('ASS gegeben', 'ASA given'), default: false, visibleIf: () => false },
    { key: 'hr', type: 'number', label: L('Stunden nach der Gabe', 'Hours after the dose'), min: 0, max: 24, step: 1, default: 0, unit: 'h', visibleIf: (v) => v.mode === 'wirkort' && v.tw === 'enzym' && !!v.gv },
    {
      key: 'si',
      type: 'choice',
      label: L('Ort im Körper', 'Place in the body'),
      options: [
        { value: 'magen', label: L('Magen (pH 1,5)', 'Stomach (pH 1.5)') },
        { value: 'darm', label: L('Dünndarm (pH 6,5)', 'Small intestine (pH 6.5)') },
        { value: 'blut', label: L('Blut (pH 7,4)', 'Blood (pH 7.4)') },
      ],
      default: 'magen',
      visibleIf: (v) => v.mode === 'wirkort' && v.tw === 'aufnahme',
    },
    // Dosis und Zeit
    { key: 'ds', type: 'number', label: L('Dosis je Tablette', 'Dose per tablet'), min: 250, max: 1500, step: 250, default: 500, unit: 'mg', visibleIf: (v) => v.mode === 'kinetik' },
    { key: 'nt', type: 'number', label: L('Zahl der Tabletten', 'Number of tablets'), min: 1, max: 6, step: 1, default: 1, visibleIf: (v) => v.mode === 'kinetik' },
    { key: 'iv', type: 'number', label: L('Abstand der Einnahme', 'Time between tablets'), min: 2, max: 12, step: 1, default: 6, unit: 'h', visibleIf: (v) => v.mode === 'kinetik' && Number(v.nt) > 1 },
    { key: 'hl', type: 'number', label: L('Halbwertszeit', 'Half-life'), min: 1, max: 8, step: 1, default: 2, unit: 'h', help: L('Leber und Niere arbeiten langsamer: Die Halbwertszeit wird länger.', 'Slower liver and kidneys make the half-life longer.'), visibleIf: (v) => v.mode === 'kinetik' },
    { key: 'rt', type: 'boolean', label: L('Verzögert freigesetzt (Retard)', 'Slow release (retard)'), default: false, visibleIf: (v) => v.mode === 'kinetik' },
    { key: 'ex', type: 'boolean', label: L('Eingenommen', 'Taken'), default: false, visibleIf: () => false },
    { key: 'vk', type: 'choice', label: L('Vermutung Kurve', 'Prediction curve'), options: [{ value: 'offen', label: L('noch offen', 'not yet') }, ...KIN_GUESS.map((o) => ({ value: o.id, label: L(o.de, o.en) }))], default: 'offen', visibleIf: () => false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'synthese'
      ? L('Tippe die drei Stufen an, bei ASS dann „Reaktion starten“.', 'Tap the three steps, then “Start reaction” for ASA.')
      : v.mode === 'wirkort'
        ? v.tw === 'enzym'
          ? v.gv
            ? L('Ändere die Stunden nach der Gabe.', 'Change the hours after the dose.')
            : L('Schau dem Enzym zu, dann „ASS geben“.', 'Watch the enzyme, then “Give ASA”.')
          : v.tw === 'aufnahme'
            ? L('Tippe Magen, Dünndarm und Blut an und zähle die ungeladenen Teilchen.', 'Tap stomach, small intestine and blood and count the uncharged particles.')
            : L('Von der Suche bis zur Zulassung dauert es 10 bis 15 Jahre.', 'From the search to approval takes 10 to 15 years.')
        : v.mode === 'kinetik'
          ? L('Dosis einstellen, vermuten, dann „Einnehmen“.', 'Set the dose, predict, then “Take”.')
          : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'next', label: L('Weiter', 'Next'), primary: true, visibleIf: (v) => v.mode === 'synthese' && v.st !== 'ass' },
    { id: 'run', label: L('Reaktion starten', 'Start reaction'), primary: true, visibleIf: (v) => v.mode === 'synthese' && v.st === 'ass' && v.pr === 'frisch' && !v.rs },
    { id: 'fecl', label: L('Eisen(III)-chlorid zugeben', 'Add iron(III) chloride'), primary: true, visibleIf: (v) => v.mode === 'synthese' && v.st === 'ass' && !v.pt && (v.pr === 'alt' || !!v.rs) },
    { id: 'give', label: L('ASS geben', 'Give ASA'), primary: true, visibleIf: (v) => v.mode === 'wirkort' && v.tw === 'enzym' && !v.gv },
    { id: 'take', label: L('Einnehmen', 'Take'), primary: true, visibleIf: (v) => v.mode === 'kinetik' && !v.ex },
    { id: 'again', label: L('Neu anfangen', 'Start again'), visibleIf: (v) => (v.mode === 'synthese' && v.st === 'ass') || (v.mode === 'wirkort' && v.tw === 'enzym') || v.mode === 'kinetik' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: [
    { id: 'weide', label: L('Von der Weidenrinde zur ASS', 'From willow bark to ASA'), values: { mode: 'synthese', st: 'rinde', lvl: 'einfach', ask: false, rs: false, pt: false, vg: 'offen' } },
    { id: 'herstellen', label: L('ASS herstellen: 2,0 g Salicylsäure (vertieft)', 'Making ASA: 2.0 g salicylic acid (advanced)'), values: { mode: 'synthese', st: 'ass', pr: 'frisch', ms: 2, cv: 100, lvl: 'vertieft', ask: false, rs: true, pt: false, vg: 'offen' } },
    { id: 'rein', label: L('Ist das Produkt rein? Eisen(III)-chlorid-Probe', 'Is the product pure? Iron(III) chloride test'), values: { mode: 'synthese', st: 'ass', pr: 'frisch', ms: 2, cv: 80, lvl: 'einfach', ask: false, rs: true, pt: true, vg: 'offen' } },
    { id: 'alt', label: L('Alte Tablette riecht nach Essig', 'Old tablet smells of vinegar'), values: { mode: 'synthese', st: 'ass', pr: 'alt', lvl: 'einfach', ask: false, rs: false, pt: true, vg: 'offen' } },
    { id: 'enzym', label: L('ASS blockiert das Enzym', 'ASA blocks the enzyme'), values: { mode: 'wirkort', tw: 'enzym', gv: true, hr: 0, lvl: 'einfach', ask: false } },
    { id: 'magen', label: L('Aufnahme im Magen (vertieft)', 'Uptake in the stomach (advanced)'), values: { mode: 'wirkort', tw: 'aufnahme', si: 'magen', lvl: 'vertieft', ask: false } },
    { id: 'weg', label: L('Vom Wirkstoff zum Medikament', 'From active substance to medicine'), values: { mode: 'wirkort', tw: 'weg', lvl: 'einfach', ask: false } },
    { id: 'eine', label: L('Eine Tablette: Kurve und Fenster', 'One tablet: curve and window'), values: { mode: 'kinetik', ds: 500, nt: 1, iv: 6, hl: 2, rt: false, lvl: 'einfach', ask: false, ex: true, vk: 'offen' } },
    { id: 'doppelt', label: L('Doppelte Dosis: erst vermuten', 'Double dose: predict first'), values: { mode: 'kinetik', ds: 1000, nt: 1, iv: 6, hl: 2, rt: false, lvl: 'einfach', ask: true, ex: false, vk: 'offen' } },
    { id: 'zufrueh', label: L('Zu früh nachgenommen: 500 mg alle 2 h', 'Taken again too soon: 500 mg every 2 h'), values: { mode: 'kinetik', ds: 500, nt: 4, iv: 2, hl: 2, rt: false, lvl: 'einfach', ask: true, ex: false, vk: 'offen' } },
    { id: 'richtig', label: L('Richtig dosiert: 500 mg alle 6 h', 'Dosed correctly: 500 mg every 6 h'), values: { mode: 'kinetik', ds: 500, nt: 4, iv: 6, hl: 2, rt: false, lvl: 'einfach', ask: false, ex: true, vk: 'offen' } },
    { id: 'retard', label: L('Retardtablette: langsam freigesetzt', 'Slow-release tablet'), values: { mode: 'kinetik', ds: 500, nt: 4, iv: 6, hl: 2, rt: true, lvl: 'einfach', ask: false, ex: true, vk: 'offen' } },
    { id: 'niere', label: L('Niere arbeitet langsamer: Halbwertszeit 6 h', 'Slower kidneys: half-life 6 h'), values: { mode: 'kinetik', ds: 500, nt: 4, iv: 6, hl: 6, rt: false, lvl: 'vertieft', ask: false, ex: true, vk: 'offen' } },
  ],
  strings: STRINGS,
  images: {
    weidenrinde: 'weidenrinde.webp',
    kristalle: 'ass-kristalle.webp',
    tablette: 'tablette.webp',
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

    /** laufender Ablauf (Kristalle fallen, Tropfen, Kurve zeichnen …) */
    let anim: { kind: AnimKind; t: number } | null = null;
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
    const step = (): Step => (isStep(p.st) ? p.st : 'rinde');
    const site = (): Site => (isSite(p.si) ? p.si : 'magen');
    const prog = (k: AnimKind): number | null => (anim && anim.kind === k ? Math.min(1, anim.t / DUR[k]) : null);
    const busy = () => anim !== null;
    const hide = () => ctx.isHidden('key');
    const dosing = (): Dosing => ({ dose: p.ds, interval: p.iv, count: Math.max(1, Math.round(p.nt)), halfLife: p.hl, retard: !!p.rt });
    const sample = (): 'frisch' | 'alt' => (p.pr === 'alt' ? 'alt' : 'frisch');

    /** Schlüssel der Vermutung der Ansicht (oder null) */
    const guessKey = (): 'vg' | 'vk' | null => (p.mode === 'synthese' ? 'vg' : p.mode === 'kinetik' ? 'vk' : null);
    const needGuess = (what: 'fecl' | 'take') => {
      const k = what === 'fecl' ? 'vg' : 'vk';
      return !!p.ask && String(p[k]) === 'offen';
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
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      const [kind, val] = id.split(':');
      if (!val) return;
      if (kind === 'guess') {
        const k = guessKey();
        if (!k || busy()) return;
        // nach der Probe bzw. dem Einnehmen nicht mehr ändern
        if (k === 'vg' && (p.pt || (sample() === 'frisch' && !p.rs))) return;
        if (k === 'vk' && p.ex) return;
        ctx.set({ [k]: val });
        return;
      }
      if (kind === 'tile' && !busy()) {
        if (p.mode === 'synthese' && isStep(val)) ctx.set({ st: val });
        else if (p.mode === 'wirkort' && isSite(val)) ctx.set({ si: val });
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

    const updateReadouts = () => {
      const mode = p.mode as Mode;
      const lang = ctx.lang;
      const de = lang === 'de';
      let info = '–';
      let key = '–';
      if (mode === 'synthese') {
        const s = step();
        if (s === 'rinde') info = de ? 'Weidenrinde: Salicin, seit der Antike gegen Schmerzen' : 'Willow bark: salicin, used against pain since antiquity';
        else if (s === 'sal') info = de ? 'Salicylsäure: wirksam, aber bitter und magenreizend' : 'Salicylic acid: effective, but bitter and irritating to the stomach';
        else if (sample() === 'alt') {
          info = de ? 'Alte Tablette: Essiggeruch' : 'Old tablet: vinegar smell';
          key = p.pt ? (isViolet(decomposedImpurity(OLD_TABLET_DECOMPOSED)) ? (de ? 'Probe wird violett: Salicylsäure ist entstanden' : 'Test turns violet: salicylic acid has formed') : (de ? 'Probe bleibt gelblich' : 'Test stays yellowish')) : '–';
        } else {
          const r = synthesis(p.ms, p.cv / 100);
          info = de ? `${fmt.fixed(p.ms, 1)} g Salicylsäure, Umsatz ${fmt.num(p.cv, 0)} %` : `${fmt.fixed(p.ms, 1)} g salicylic acid, conversion ${fmt.num(p.cv, 0)} %`;
          if (p.rs) {
            const viol = isViolet(r.impurity);
            key = de ? `Rohprodukt ${fmt.fixed(r.ass + r.leftover, 2)} g, davon ASS ${fmt.fixed(r.ass, 2)} g${p.pt ? (viol ? '; Probe violett' : '; Probe gelblich') : ''}` : `Crude product ${fmt.fixed(r.ass + r.leftover, 2)} g, of which ASA ${fmt.fixed(r.ass, 2)} g${p.pt ? (viol ? '; test violet' : '; test yellowish') : ''}`;
          }
        }
      } else if (mode === 'wirkort') {
        if (p.tw === 'enzym') {
          info = p.gv ? (de ? `ASS gegeben, ${fmt.num(p.hr, 0)} h danach` : `ASA given, ${fmt.num(p.hr, 0)} h later`) : de ? 'Das Enzym arbeitet ungehemmt' : 'The enzyme works unhindered';
          const b = p.gv ? ENZYME_BLOCKED : 0;
          key = de ? `Aktiv: Körperzelle ${fmt.num(activeEnzyme(b, p.hr, true) * 100, 0)} %, Blutplättchen ${fmt.num(activeEnzyme(b, p.hr, false) * 100, 0)} %` : `Active: body cell ${fmt.num(activeEnzyme(b, p.hr, true) * 100, 0)} %, platelet ${fmt.num(activeEnzyme(b, p.hr, false) * 100, 0)} %`;
        } else if (p.tw === 'aufnahme') {
          const s = SITES[site()];
          info = `${s.name[lang]}: pH ${fmt.num(s.ph, 1)}`;
          key = de ? `Ungeladen: ${unchargedCount(s.ph)} von 100 Teilchen (${pctText(viewForText(), unchargedFraction(s.ph))} %)` : `Uncharged: ${unchargedCount(s.ph)} of 100 particles (${pctText(viewForText(), unchargedFraction(s.ph))} %)`;
        } else info = de ? 'Von der Suche bis zur Zulassung: 10 bis 15 Jahre' : 'From search to approval: 10 to 15 years';
      } else if (mode === 'kinetik') {
        const d = dosing();
        info = de ? `${fmt.num(d.dose, 0)} mg, ${d.count} Tablette${d.count > 1 ? `n alle ${fmt.num(d.interval, 0)} h` : ''}, t½ = ${fmt.num(d.halfLife, 0)} h` : `${fmt.num(d.dose, 0)} mg, ${d.count} tablet${d.count > 1 ? `s every ${fmt.num(d.interval, 0)} h` : ''}, t½ = ${fmt.num(d.halfLife, 0)} h`;
        if (p.ex) {
          const st = statsOf(d);
          const vd = verdictOf(d);
          const vt = vd === 'ok' ? (de ? 'im Fenster' : 'in the window') : vd === 'toxic' ? (de ? 'über der Giftgrenze' : 'above the toxic limit') : de ? 'unter dem Fenster' : 'below the window';
          key = de ? `Höchstwert ${fmt.fixed(st.cmax, 1)} mg/L nach ${fmt.num(st.tmax, 1)} h, ${fmt.num(st.inWindow, 1)} h im Fenster: ${vt}` : `Peak ${fmt.fixed(st.cmax, 1)} mg/L after ${fmt.num(st.tmax, 1)} h, ${fmt.num(st.inWindow, 1)} h in the window: ${vt}`;
        }
      } else info = tr('qScore', { k: score.right, n: score.total, s: score.streak });
      ctx.readout('info', info);
      ctx.readout('key', key);
    };

    /** Formatter ohne Zeichenfläche für Texte der Anzeige */
    const viewForText = (): View => ({ fmt } as View);

    const canvasLabel = () => {
      const k = { synthese: 'canvasS', wirkort: 'canvasW', kinetik: 'canvasK', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasS';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    /** Ablauf zu Ende: Zustand in die Parameter schreiben */
    function finish(kind: AnimKind): void {
      anim = null;
      if (kind === 'run') ctx.set({ rs: true });
      else if (kind === 'fe') ctx.set({ pt: true });
      else if (kind === 'give') ctx.set({ gv: true });
      else ctx.set({ ex: true });
    }

    function begin(kind: AnimKind): void {
      if (still()) {
        finish(kind);
        return;
      }
      anim = { kind, t: 0 };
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
        if (!fresh && source === 'input' && ['mode', 'st', 'pr', 'ms', 'cv', 'rs', 'pt', 'tw', 'gv', 'ex'].some((k) => changed.has(k))) anim = null;
        // Andere Auswahl über die Regler: Versuch von vorn (nur bei eigener Eingabe, nicht bei geteilten Links)
        if (source === 'input') {
          if ((changed.has('pr') || changed.has('ms') || changed.has('cv')) && !changed.has('rs') && !changed.has('pt')) ctx.set({ rs: false, pt: false, vg: 'offen' });
          if (changed.has('mode') && p.mode === 'kinetik' && !changed.has('ex') && !p.ex && p.vk !== 'offen') ctx.set({ vk: 'offen' });
        }
        if (p.mode !== 'ueben') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'next') {
          const i = STEPS.indexOf(step());
          ctx.set({ st: STEPS[Math.min(STEPS.length - 1, i + 1)]! });
          return;
        }
        if (busy() && id !== 'again') return;
        if (id === 'run') return begin('run');
        if (id === 'fecl') {
          if (needGuess('fecl')) return askFirst();
          return begin('fe');
        }
        if (id === 'give') return begin('give');
        if (id === 'take') {
          if (needGuess('take')) return askFirst();
          return begin('take');
        }
        if (id === 'again') {
          anim = null;
          const mode = p.mode as Mode;
          if (mode === 'synthese') ctx.set({ rs: false, pt: false, vg: 'offen' });
          else if (mode === 'wirkort') ctx.set({ gv: false, hr: 0 });
          else if (mode === 'kinetik') ctx.set({ ex: false, vk: 'offen' });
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
        if (anim) {
          anim.t += h;
          if (anim.t >= DUR[anim.kind]) finish(anim.kind);
        }
        if ((still() || p.mode === 'ueben') && !anim && time > warnUntil) ctx.clock.pause();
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
        } else if (mode === 'synthese') {
          drawSynthView(v, r, {
            st: STEPS.indexOf(step()),
            mass: p.ms,
            conv: p.cv / 100,
            sample: sample(),
            started: !!p.rs,
            dropped: !!p.pt,
            guess: String(p.vg),
            ask: !!p.ask,
            simple: simple(),
            hide: hide(),
            run: prog('run'),
            fe: prog('fe'),
            warn: w,
          });
        } else if (mode === 'wirkort') {
          drawWirkView(v, r, { part: p.tw === 'aufnahme' || p.tw === 'weg' ? p.tw : 'enzym', given: !!p.gv, hours: p.hr, give: prog('give'), site: site(), simple: simple(), hide: hide(), warn: w });
        } else if (mode === 'kinetik') {
          drawKineticView(v, r, { dose: dosing(), taken: !!p.ex, anim: prog('take'), guess: String(p.vk), ask: !!p.ask, simple: simple(), hide: hide(), warn: w });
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
