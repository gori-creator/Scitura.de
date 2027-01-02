import { defineSimulation, formatNumber, Surface, TapTarget, type KeyTarget } from '../../../sim-core';
import type { ChemTheme } from '../../../sim-core/chem';
import { calcStepAt, drawCalcScene, type CalcHits } from './calc';
import { CURVE_MAX_V, drawCurveScene, type CurveHits } from './curve';
import { drawLabScene, labLayout } from './lab';
import { application, APPLICATIONS, CALC_STEPS, CURVE_SYSTEMS, equivalenceVolume, evaluate, fadeTime, flaskColor, flaskState, quizTask, sampleAmount, system, SYSTEMS, type Level } from './model';
import { drawParticleScene } from './particles';
import { answerAt, answerText, drawQuizScene, type QuizHits } from './quiz';
import { fmtFormula, inBox, L, type Lang } from './util';

/**
 * Redoxtitration (Chemie, Schwerpunkt Nr. 36).
 *
 * Versuch (Bürette, Farbe, Spannung), potentiometrische Kurve nach Nernst,
 * Teilchen in der Lupe, Auswertung echter Anwendungen und Übung.
 * Rechnung der Kurve im Kern (`calc/redox-titration.ts`), Daten in `model.ts`;
 * Steckbrief `docs/chemie/steckbriefe/redoxtitration.md`.
 */

const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));

/** Tropfenvolumen (mL, Richtwert für eine Bürette). */
const DROP_ML = 0.05;
/** Zugabe beim Abspielen (mL/s). */
const PLAY_RATE = 0.8;
/** Sekunden je Rechenschritt beim Abspielen. */
const STEP_SECONDS = 3;

export default defineSimulation({
  id: 'redoxtitration',
  animated: true,
  layout: { aspect: 16 / 10, aspectNarrow: 0.5 },
  images: {
    bench: 'labortisch.webp',
    stirrer: 'magnetruehrer.webp',
    stand: 'stativ.webp',
    endpoint: 'endpunkt-permanganat.webp',
    ferroin: 'ferroin.webp',
    starch: 'iod-staerke.webp',
    tablets: 'eisentabletten.webp',
    juice: 'orangensaft.webp',
    peroxide: 'desinfektionsloesung.webp',
    oxalic: 'oxalsaeure.webp',
    bleach: 'bleichlauge.webp',
    winkler: 'winkler-flasche.webp',
  },
  groups: [
    { id: 'what', label: L('Auswahl', 'Selection') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'versuch', label: L('Versuch', 'Experiment') },
        { value: 'kurve', label: L('Kurve', 'Curve') },
        { value: 'teilchen', label: L('Teilchen', 'Particles') },
        { value: 'rechnung', label: L('Rechnung', 'Calculation') },
        { value: 'uebung', label: L('Übung', 'Practice') },
      ],
      default: 'versuch',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'basic', label: L('Einstieg', 'Basic') },
        { value: 'adv', label: L('Vertieft', 'Advanced') },
      ],
      default: 'basic',
      help: (v) =>
        v.lvl === 'adv'
          ? L(
              'Stoffmengen im Kolben, pH und Phosphorsäure in der Kurve, Ableitung dE/dV und schwierigere Übungsaufgaben.',
              'Amounts in the flask, pH and phosphoric acid in the curve, derivative dE/dV and harder practice tasks.',
            )
          : null,
    },
    {
      key: 'sys',
      type: 'choice',
      label: L('Titration', 'Titration'),
      options: SYSTEMS.map((s) => ({ value: s.id, label: s.name })),
      default: 'fe-mno4',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('versuch', 'teilchen'),
    },
    {
      key: 'ks',
      type: 'choice',
      label: L('Titration', 'Titration'),
      options: CURVE_SYSTEMS.map((s) => ({ value: s.id, label: s.name })),
      default: 'fe-mno4',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('kurve'),
    },
    {
      key: 'v',
      type: 'number',
      label: L('Zugegebenes Volumen', 'Volume added'),
      min: 0,
      max: CURVE_MAX_V,
      step: 0.05,
      default: 0,
      unit: 'mL',
      group: 'what',
      visibleIf: inMode('versuch', 'teilchen', 'kurve'),
    },
    {
      key: 'warm',
      type: 'boolean',
      label: L('Auf 60 °C erwärmen', 'Warm to 60 °C'),
      default: true,
      group: 'what',
      visibleIf: (v) => inMode('versuch')(v) && v.sys === 'ox-mno4',
    },
    { key: 'cmp', type: 'boolean', label: L('Vergleich: alle drei Kurven', 'Compare: all three curves'), default: false, group: 'what', visibleIf: inMode('kurve') },
    { key: 'dv', type: 'boolean', label: L('Ableitung dE/dV', 'Derivative dE/dV'), default: false, group: 'what', visibleIf: (v) => inMode('kurve')(v) && v.lvl === 'adv' },
    {
      key: 'ph',
      type: 'number',
      label: L('pH der Lösung', 'pH of the solution'),
      min: 0,
      max: 2,
      step: 0.1,
      default: 0,
      group: 'what',
      visibleIf: (v) => inMode('kurve')(v) && v.lvl === 'adv' && v.ks === 'fe-mno4',
    },
    {
      key: 'phos',
      type: 'boolean',
      label: L('Phosphorsäure zugeben', 'Add phosphoric acid'),
      default: false,
      group: 'what',
      visibleIf: (v) => inMode('kurve')(v) && v.lvl === 'adv' && v.ks === 'fe-cr',
    },
    {
      key: 'app',
      type: 'choice',
      label: L('Anwendung', 'Application'),
      options: APPLICATIONS.map((a) => ({ value: a.id, label: a.name })),
      default: 'eisen',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('rechnung'),
    },
    { key: 'rs', type: 'number', label: L('Schritt', 'Step'), min: 1, max: CALC_STEPS, step: 1, default: 1, group: 'what', visibleIf: inMode('rechnung') },
    {
      key: 'q',
      type: 'number',
      label: L('Aufgabe Nr.', 'Task no.'),
      min: 1,
      max: 999,
      step: 1,
      default: 1,
      group: 'what',
      visibleIf: inMode('uebung'),
      help: () => L('Gleiche Nummer, gleiche Aufgabe – auch im geteilten Link.', 'Same number, same task – also in a shared link.'),
    },
    { key: 'num', type: 'boolean', label: L('Lösungen zeigen', 'Show solutions'), default: true, group: 'show', visibleIf: (v) => !inMode('uebung')(v) },
  ],
  resultsParam: 'num',
  readouts: [
    { key: 'vol', label: L('Volumen', 'Volume') },
    { key: 'E', label: L('Potenzial', 'Potential') },
    { key: 'veq', label: L('Äquivalenzvolumen', 'Equivalence volume'), spoiler: true },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'score', label: L('Übung', 'Practice') },
  ],
  presets: [
    { id: 'fe-mno4', label: L('Eisen(II) mit Permanganat', 'Iron(II) with permanganate'), values: { mode: 'versuch', sys: 'fe-mno4', v: 0 } },
    { id: 'endpoint', label: L('Kurz vor dem Endpunkt: der erste bleibende Rosaton', 'Just before the end point: the first permanent pink'), values: { mode: 'versuch', sys: 'fe-mno4', v: 19.9 } },
    { id: 'oxalic', label: L('Oxalsäure kalt und warm: Autokatalyse', 'Oxalic acid cold and warm: autocatalysis'), values: { mode: 'versuch', lvl: 'adv', sys: 'ox-mno4', v: 0, warm: false } },
    { id: 'vitc', label: L('Vitamin C mit Iod und Stärke', 'Vitamin C with iodine and starch'), values: { mode: 'versuch', sys: 'vitc-i2', v: 0 } },
    { id: 'curve', label: L('Potentiometrische Kurve Eisen/Permanganat', 'Potentiometric curve iron/permanganate'), values: { mode: 'kurve', ks: 'fe-mno4', v: 10 } },
    { id: 'compare', label: L('Cer und Permanganat im Vergleich', 'Cerium and permanganate compared'), values: { mode: 'kurve', ks: 'fe-ce', v: 20, cmp: true } },
    {
      id: 'dichromate',
      label: L('Dichromat: Indikator zu früh, Phosphorsäure hilft', 'Dichromate: indicator too early, phosphoric acid helps'),
      values: { mode: 'kurve', lvl: 'adv', ks: 'fe-cr', v: 19, phos: false },
    },
    { id: 'ph', label: L('pH und Äquivalenzpunkt bei Permanganat', 'pH and equivalence point with permanganate'), values: { mode: 'kurve', lvl: 'adv', ks: 'fe-mno4', v: 20, ph: 1 } },
    { id: 'particles', label: L('Teilchen: fünf Elektronen je Permanganat', 'Particles: five electrons per permanganate'), values: { mode: 'teilchen', sys: 'fe-mno4', v: 8 } },
    { id: 'tablet', label: L('Eisentablette auswerten', 'Evaluating an iron tablet'), values: { mode: 'rechnung', app: 'eisen', rs: 1 } },
    { id: 'peroxide', label: L('Wasserstoffperoxid in Desinfektionslösung', 'Hydrogen peroxide in disinfectant'), values: { mode: 'rechnung', lvl: 'adv', app: 'h2o2', rs: 1 } },
    { id: 'bleach', label: L('Bleichlauge iodometrisch', 'Bleach by iodometry'), values: { mode: 'rechnung', lvl: 'adv', app: 'bleiche', rs: 1 } },
    { id: 'winkler', label: L('Sauerstoff im Bachwasser nach Winkler', 'Oxygen in stream water by Winkler'), values: { mode: 'rechnung', lvl: 'adv', app: 'winkler', rs: 1 } },
    { id: 'practice', label: L('Übung: Titrationen auswerten', 'Practice: evaluating titrations'), values: { mode: 'uebung', q: 1 } },
  ],
  actions: [
    { id: 'add1', label: L('+1 mL', '+1 mL'), visibleIf: inMode('versuch', 'teilchen') },
    { id: 'add01', label: L('+0,1 mL', '+0.1 mL'), visibleIf: inMode('versuch', 'teilchen') },
    { id: 'drop', label: L('Tropfen', 'Drop'), primary: true, visibleIf: inMode('versuch') },
    { id: 'refill', label: L('Neu füllen', 'Refill'), visibleIf: inMode('versuch', 'teilchen') },
    { id: 'prev', label: L('Schritt zurück', 'Step back'), visibleIf: inMode('rechnung') },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: inMode('rechnung') },
    { id: 'new', label: L('Neue Aufgabe', 'New task'), primary: true, visibleIf: inMode('uebung') },
  ],
  hint: (v) =>
    v.mode === 'versuch'
      ? L('Tropfen zugeben und auf die Farbe achten. Abspielen tropft, bis der Endpunkt erreicht ist.', 'Add drops and watch the colour. Play adds drops until the end point is reached.')
      : v.mode === 'kurve'
        ? L('Tippe in die Kurve: Nernst-Gleichung für diesen Punkt. Abspielen fährt die Kurve ab.', 'Tap the curve: Nernst equation for this point. Play runs along the curve.')
        : v.mode === 'teilchen'
          ? L('Gib Maßlösung zu: Wie viele Teilchen der Probe braucht ein Teilchen der Maßlösung?', 'Add titrant: how many sample particles does one titrant particle need?')
          : v.mode === 'rechnung'
            ? L('Schritt für Schritt vom Verbrauch zum Gehalt der Probe.', 'Step by step from the volume used to the content of the sample.')
            : L('Tippe die richtige Antwort an. Die falschen Antworten enthalten typische Fehler.', 'Tap the correct answer. The wrong answers contain typical mistakes.'),
  strings: {
    de: { canvas: 'Redoxtitration: Bürette und Kolben mit Farbumschlag und Spannungsmesser, potentiometrische Kurve, Teilchen in der Lupe, Auswertung oder Übung.' },
    en: { canvas: 'Redox titration: burette and flask with colour change and voltmeter, potentiometric curve, particles in a lens, evaluation or practice.' },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(960, 600);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const de = lang === 'de';
    const th = () => ctx.theme as unknown as ChemTheme;
    const level = (): Level => (p.lvl === 'adv' ? 'adv' : 'basic');
    const img = (k: string | undefined) => (k ? ctx.images.get(k) : null);
    const fmt = (x: number, d: number) => formatNumber(x, lang, { decimals: d });

    // Zustand
    let time = 0;
    let stir = 0;
    let flash = 0;
    let drops: number[] = [];
    let playAcc = 0;
    let stepClock = 0;
    let points: { v: number; E: number }[] = [];
    // Übung
    let given: number | null = null;
    let answeredAt = 0;
    let right = 0;
    let total = 0;
    let streak = 0;
    // Treffer
    let curveHits: CurveHits | null = null;
    let calcHits: CalcHits = { steps: [] };
    let quizHits: QuizHits = { buttons: [] };

    const sys = () => system(p.sys);
    const curveSys = () => system(p.ks);
    const vNow = () => Math.max(0, Math.min(CURVE_MAX_V, p.v));
    const rs = () => Math.max(1, Math.min(CALC_STEPS, Math.round(p.rs)));
    const curveOpts = () => ({ pH: level() === 'adv' && p.ks === 'fe-mno4' ? p.ph : 0, phosphoric: level() === 'adv' && p.ks === 'fe-cr' && p.phos });

    /** Volumen zugeben (Aktion oder Abspielen). */
    function addVolume(dv: number) {
      const s = sys();
      const before = vNow();
      const after = Math.min(CURVE_MAX_V, Math.round((before + dv) / DROP_ML) * DROP_ML);
      if (after <= before) return;
      const st = flaskState(s, before);
      if (st.analyteLeft > 1e-9) flash = Math.min(1, flash + 0.25 + Math.min(0.6, dv * 0.6));
      drops.push(0);
      ctx.set({ v: after });
    }

    const recordPoint = () => {
      const s = sys();
      if (p.mode !== 'versuch' || !s.pairs) return;
      const st = flaskState(s, vNow());
      if (st.E === null) return;
      points = points.filter((q) => Math.abs(q.v - st.v) > 1e-6);
      points.push({ v: st.v, E: st.E });
    };

    /* -------------------------------------------------------------- */
    /* Messwerte                                                       */
    /* -------------------------------------------------------------- */

    const updateReadouts = () => {
      for (const k of ['vol', 'E', 'veq', 'res', 'score']) ctx.readout(k, null);
      if (p.mode === 'versuch' || p.mode === 'teilchen') {
        const s = sys();
        const st = flaskState(s, vNow());
        ctx.readout('vol', `V = ${fmt(st.v, 2)} mL`);
        if (st.E !== null) ctx.readout('E', `E = ${fmt(st.E * 1000, 0)} mV`);
        ctx.readout('veq', `${de ? 'V(ÄP)' : 'V(EP)'} = ${fmt(equivalenceVolume(s), 2)} mL`);
        ctx.readout('res', `n(${fmtFormula(s.analyte.formula)}) = ${fmt(sampleAmount(s), 2)} mmol`);
      } else if (p.mode === 'kurve') {
        const s = curveSys();
        const st = flaskState(s, vNow(), curveOpts());
        ctx.readout('vol', `V = ${fmt(st.v, 2)} mL`);
        if (st.E !== null) ctx.readout('E', `E = ${fmt(st.E, 3)} V`);
        ctx.readout('veq', `${de ? 'V(ÄP)' : 'V(EP)'} = ${fmt(equivalenceVolume(s), 2)} mL`);
      } else if (p.mode === 'rechnung') {
        const a = application(p.app);
        const e = evaluate(a);
        ctx.readout('vol', `V̄ = ${fmt(e.mean, 2)} mL`);
        const d = a.result === 'titrant' ? 5 : a.result === 'concentration' ? 3 : a.result === 'percent' ? 2 : 1;
        ctx.readout('res', `${fmt(e.value, d)} ${a.expected.unit}`);
      } else {
        ctx.readout('score', de ? `${right} von ${total} richtig` : `${right} of ${total} correct`);
      }
    };

    /* -------------------------------------------------------------- */
    /* Antippen und Tastatur                                           */
    /* -------------------------------------------------------------- */

    new TapTarget(surface, {
      hit: (x, y) => {
        if (ctx.locked) return null;
        if (p.mode === 'kurve' && curveHits && inBox(curveHits.chart.plot, x, y)) return `curve:${Math.round(curveHits.chart.vAt(x) / DROP_ML) * DROP_ML}`;
        if (p.mode === 'rechnung') {
          const s = calcStepAt(calcHits, x, y);
          if (s !== null) return `step:${s}`;
        }
        if (p.mode === 'uebung') {
          const b = answerAt(quizHits, x, y);
          if (b !== null) return `answer:${b}`;
        }
        if (p.mode === 'versuch') {
          const L0 = labLayout({ x: 10, y: 10, w: surface.width - 20, h: surface.height - 20 }, surface.width / surface.height < 1.2, !!img('stirrer'));
          if (inBox({ x: L0.burette.x - 30, y: L0.burette.top, w: 60, h: L0.burette.h }, x, y)) return 'drop';
        }
        return null;
      },
      onTap: (id) => activate(id),
    });

    function activate(id: string) {
      const [kind, value] = id.split(':') as [string, string | undefined];
      if (kind === 'curve') ctx.set({ v: Math.max(0, Math.min(CURVE_MAX_V, Number(value))) });
      if (kind === 'step') {
        stepClock = 0;
        ctx.set({ rs: Number(value) });
      }
      if (kind === 'drop') addVolume(DROP_ML);
      if (kind === 'answer' && given === null) {
        given = Number(value);
        answeredAt = time;
        total += 1;
        const task = quizTask(p.q, level());
        if (task.options[given]!.kind === 'right') {
          right += 1;
          streak += 1;
        } else streak = 0;
      }
      updateReadouts();
      keyTargets();
      ctx.requestRender();
    }

    const keyTargets = () => {
      const list: KeyTarget[] = [];
      if (p.mode === 'rechnung')
        for (const s of calcHits.steps) list.push({ id: `step:${s.step}`, label: de ? `Schritt ${s.step}` : `Step ${s.step}`, rect: s.box, activate: () => activate(`step:${s.step}`) });
      if (p.mode === 'uebung') {
        const task = quizTask(p.q, level());
        for (const b of quizHits.buttons)
          list.push({ id: `answer:${b.index}`, label: answerText(task.options[b.index]!.value, task.digits, task.unit, lang), rect: b.box, activate: () => activate(`answer:${b.index}`) });
      }
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Zeichnen                                                        */
    /* -------------------------------------------------------------- */

    function render() {
      const g = surface.begin();
      const W = surface.width;
      const H = surface.height;
      const narrow = W / H < 1.2;
      const box = { x: 10, y: 10, w: W - 20, h: H - 20 };
      const t = th();
      const hide = ctx.isHidden('res');
      curveHits = null;
      calcHits = { steps: [] };
      quizHits = { buttons: [] };
      switch (p.mode) {
        case 'kurve': {
          const s = curveSys();
          const o = curveOpts();
          curveHits = drawCurveScene(g, {
            box,
            theme: t,
            lang,
            narrow,
            system: s,
            v: vNow(),
            compare: p.cmp,
            deriv: level() === 'adv' && p.dv,
            pH: o.pH,
            phosphoric: o.phosphoric,
            hide,
            adv: level() === 'adv',
            img: img(s.image),
          });
          break;
        }
        case 'teilchen':
          drawParticleScene(g, { box, theme: t, lang, narrow, system: sys(), v: vNow(), time, hide, adv: level() === 'adv' });
          break;
        case 'rechnung': {
          const a = application(p.app);
          calcHits = drawCalcScene(g, { box, theme: t, lang, narrow, app: a, step: rs(), hide, img: img(a.image), time });
          break;
        }
        case 'uebung':
          quizHits = drawQuizScene(g, { box, theme: t, lang, narrow, task: quizTask(p.q, level()), given, right, total, streak, since: time - answeredAt });
          break;
        default: {
          const s = sys();
          const st = flaskState(s, vNow());
          drawLabScene(g, {
            box,
            theme: t,
            lang,
            narrow,
            system: s,
            state: st,
            color: flaskColor(s, st),
            flash,
            drops,
            stir,
            time,
            warm: !s.needsHeat || p.warm,
            points,
            hide,
            adv: level() === 'adv',
            bench: img('bench'),
            sample: img(s.image),
            stirrer: img('stirrer'),
            stand: img('stand'),
            dpr: surface.dpr,
          });
        }
      }
      keyTargets();
    }

    recordPoint();

    return {
      update(changed, source) {
        if (changed.has('sys') || changed.has('mode')) {
          points = [];
          flash = 0;
          drops = [];
        }
        if (changed.has('sys') && source === 'input') ctx.set({ v: 0 });
        if (changed.has('q')) given = null;
        if (changed.has('v') && source === 'input' && p.mode === 'versuch' && p.v < 1e-9) points = [];
        if (changed.has('v') || changed.has('sys') || changed.has('mode')) recordPoint();
        updateReadouts();
        keyTargets();
      },
      tick(dt) {
        time += dt;
        stir += dt * 9;
        drops = drops.map((d) => d + dt * 3.2).filter((d) => d < 1);
        if (p.mode === 'versuch') {
          const s = sys();
          const st = flaskState(s, vNow());
          const tau = fadeTime(s, st, !s.needsHeat || p.warm);
          flash *= Math.exp(-dt / Math.max(0.05, tau));
          if (ctx.clock.playing) {
            const color = flaskColor(s, st);
            if (color.endpoint || vNow() >= CURVE_MAX_V) ctx.clock.pause();
            // Wie im Labor: erst weiter tropfen, wenn sich der letzte Tropfen entfärbt hat
            else if (flash < 0.3) {
              playAcc += dt * PLAY_RATE;
              if (playAcc >= DROP_ML * 2) {
                addVolume(playAcc);
                playAcc = 0;
              }
            }
          }
        } else if (p.mode === 'teilchen' && ctx.clock.playing) {
          const vEnd = Math.min(CURVE_MAX_V, equivalenceVolume(sys()) * 1.2);
          if (vNow() >= vEnd) ctx.clock.pause();
          else {
            playAcc += dt * 1.2;
            if (playAcc >= 0.2) {
              ctx.set({ v: Math.min(vEnd, vNow() + playAcc) });
              playAcc = 0;
            }
          }
        } else if (p.mode === 'kurve' && ctx.clock.playing) {
          if (vNow() >= CURVE_MAX_V) ctx.clock.pause();
          else {
            playAcc += dt * 4;
            if (playAcc >= 0.2) {
              ctx.set({ v: Math.min(CURVE_MAX_V, vNow() + playAcc) });
              playAcc = 0;
            }
          }
        } else if (p.mode === 'rechnung' && ctx.clock.playing && rs() < CALC_STEPS) {
          stepClock += dt;
          if (stepClock >= STEP_SECONDS) {
            stepClock = 0;
            ctx.set({ rs: rs() + 1 });
          }
        }
      },
      resetTime() {
        time = 0;
        stepClock = 0;
        playAcc = 0;
      },
      render,
      action(id) {
        if (ctx.locked) return;
        if (id === 'add1') addVolume(1);
        if (id === 'add01') addVolume(0.1);
        if (id === 'drop') addVolume(DROP_ML);
        if (id === 'refill') {
          points = [];
          flash = 0;
          drops = [];
          ctx.set({ v: 0 });
        }
        if (id === 'next') {
          stepClock = 0;
          ctx.set({ rs: Math.min(CALC_STEPS, rs() + 1) });
        }
        if (id === 'prev') {
          stepClock = 0;
          ctx.set({ rs: Math.max(1, rs() - 1) });
        }
        if (id === 'new' && p.mode === 'uebung') {
          given = null;
          ctx.set({ q: (p.q % 999) + 1 });
        }
        updateReadouts();
        ctx.requestRender();
      },
      hiddenChange() {
        updateReadouts();
      },
      destroy: () => surface.destroy(),
    };
  },
});
