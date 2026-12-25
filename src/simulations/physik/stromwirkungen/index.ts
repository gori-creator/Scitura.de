import { defineSimulation, prefersReducedMotion, Plot, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { type Chart, type Lang, type Params, type View } from './common';
import {
  bodyResistance,
  BREAKER,
  cost,
  heatPower,
  cableResistance,
  householdCurrent,
  layerThickness,
  platedMass,
  power,
  R_PATH,
  type Device,
  type Metal,
} from './model';
import { PRESETS } from './presets';
import { circuit, drawWirkungen } from './scene-wirkungen';
import { dangerState, drawGefahr } from './scene-gefahr';
import { drawGalvanik, AREA } from './scene-galvanik';
import { drawHaushalt, HOME, onList, totalPower } from './scene-haushalt';
import { craneState, drawKran } from './scene-kran';
import { drawQuiz, showSolution, type Verdict } from './scene-quiz';
import { diffText, drawSchutz, protectState } from './scene-schutz';
import { birdVoltage, drawVogel } from './scene-vogel';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type CurrentTask } from './tasks';
import { IMAGES, type ImageKey } from './tiles';

const L = (de: string, en: string) => ({ de, en });

/**
 * Wirkungen des elektrischen Stroms: Licht, Wärme, Magnetismus und Chemie, Sicherung und
 * Kurzschluss, Gefahren für den Menschen, Haushalt, Schutzmaßnahmen, Vogel auf der Leitung,
 * Galvanisieren, Schrottkran und eine Übung.
 */
export default defineSimulation({
  id: 'stromwirkungen',
  images: { ...IMAGES },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && !(v.mode === 'haushalt' && v.hsicht === 'energie'),
  layout: { aspect: 1.25, aspectNarrow: 0.62, aspectPhone: 0.43 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'wirkungen', label: L('Wirkungen des Stroms', 'Effects of current') },
        { value: 'gefahr', label: L('Gefahr für den Menschen', 'Danger to people') },
        { value: 'haushalt', label: L('Haushalt: Mehrfachsteckdose und Sicherung', 'Home: power strip and breaker') },
        { value: 'schutz', label: L('Schutzleiter und FI-Schalter', 'Protective earth and RCD') },
        { value: 'vogel', label: L('Warum dem Vogel auf der Leitung nichts passiert', 'Why the bird on the wire is safe') },
        { value: 'galvanik', label: L('Verkupfern: chemische Wirkung', 'Copper plating: chemical effect') },
        { value: 'kran', label: L('Schrottkran: Elektromagnet', 'Scrap crane: electromagnet') },
        { value: 'ueben', label: L('Üben: Aufgaben zum Strom', 'Practice: tasks on current') },
      ],
      default: 'wirkungen',
      display: 'menu',
    },
    {
      key: 'geraet',
      type: 'choice',
      label: L('Gerät', 'Device'),
      options: [
        { value: 'lampe', label: L('Glühlampe', 'light bulb') },
        { value: 'heiz', label: L('Heizdraht', 'heating wire') },
        { value: 'spule', label: L('Spule mit Eisenkern', 'coil with iron core') },
        { value: 'wasser', label: L('Salzwasser', 'salt water') },
      ],
      default: 'lampe',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'wirkungen',
    },
    { key: 'U', type: 'number', label: L('Spannung', 'Voltage'), min: 0, max: 12, step: 0.5, default: 6, unit: 'V', visibleIf: (v) => v.mode === 'wirkungen' },
    {
      key: 'sich',
      type: 'choice',
      label: L('Sicherung', 'Fuse'),
      options: [
        { value: '1', label: L('1 A', '1 A') },
        { value: '2', label: L('2 A', '2 A') },
        { value: '5', label: L('5 A', '5 A') },
      ],
      default: '2',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'wirkungen',
    },
    { key: 'kurz', type: 'boolean', label: L('Kurzschluss', 'Short circuit'), default: false, visibleIf: (v) => v.mode === 'wirkungen' },
    {
      key: 'quelle',
      type: 'choice',
      label: L('Spannungsquelle', 'Voltage source'),
      options: [
        { value: 'bat', label: L('Batterie 1,5 V', 'battery 1.5 V') },
        { value: 'block', label: L('9-V-Block', '9 V battery') },
        { value: 'auto', label: L('Autobatterie 12 V', 'car battery 12 V') },
        { value: 'trafo', label: L('Spielzeugtrafo 24 V', 'toy transformer 24 V') },
        { value: 'netz', label: L('Steckdose 230 V', 'mains socket 230 V') },
        { value: 'stark', label: L('Starkstrom 400 V', 'three-phase 400 V') },
      ],
      default: 'netz',
      display: 'menu',
      visibleIf: (v) => v.mode === 'gefahr',
    },
    { key: 'nass', type: 'boolean', label: L('nasse Haut', 'wet skin'), default: false, visibleIf: (v) => v.mode === 'gefahr' },
    { key: 'fi', type: 'boolean', label: L('FI-Schutzschalter', 'residual-current device (RCD)'), default: false, visibleIf: (v) => v.mode === 'gefahr' || v.mode === 'schutz' },
    {
      key: 'hsicht',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'leiste', label: L('Mehrfachsteckdose', 'power strip') },
        { value: 'energie', label: L('Energie an einem Tag', 'energy in one day') },
      ],
      default: 'leiste',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'haushalt',
    },
    { key: 'kocher', type: 'boolean', label: L('Wasserkocher 2000 W', 'Kettle 2000 W'), default: true, visibleIf: (v) => v.mode === 'haushalt' && v.hsicht !== 'energie' },
    { key: 'foehn', type: 'boolean', label: L('Föhn 1800 W', 'Hair dryer 1800 W'), default: false, visibleIf: (v) => v.mode === 'haushalt' && v.hsicht !== 'energie' },
    { key: 'toaster', type: 'boolean', label: L('Toaster 900 W', 'Toaster 900 W'), default: true, visibleIf: (v) => v.mode === 'haushalt' && v.hsicht !== 'energie' },
    { key: 'heizer', type: 'boolean', label: L('Heizlüfter 2000 W', 'Fan heater 2000 W'), default: false, visibleIf: (v) => v.mode === 'haushalt' && v.hsicht !== 'energie' },
    { key: 'lampe', type: 'boolean', label: L('LED-Lampe 10 W', 'LED lamp 10 W'), default: true, visibleIf: (v) => v.mode === 'haushalt' && v.hsicht !== 'energie' },
    { key: 'laden', type: 'boolean', label: L('Ladegerät 20 W', 'Charger 20 W'), default: true, visibleIf: (v) => v.mode === 'haushalt' && v.hsicht !== 'energie' },
    { key: 'kmin', type: 'number', label: L('Wasserkocher pro Tag', 'Kettle per day'), unit: 'min', min: 0, max: 30, step: 1, default: 5, visibleIf: (v) => v.mode === 'haushalt' && v.hsicht === 'energie' },
    { key: 'lh', type: 'number', label: L('LED-Lampe pro Tag', 'LED lamp per day'), unit: 'h', min: 0, max: 24, step: 1, default: 5, visibleIf: (v) => v.mode === 'haushalt' && v.hsicht === 'energie' },
    {
      key: 'fall',
      type: 'choice',
      label: L('Fall', 'Case'),
      options: [
        { value: 'defekt', label: L('Defekt am Gehäuse', 'fault at the casing') },
        { value: 'ueberlast', label: L('Überlast', 'overload') },
        { value: 'beide', label: L('L und N berührt', 'L and N touched') },
      ],
      default: 'defekt',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'schutz',
    },
    { key: 'pe', type: 'boolean', label: L('Schutzleiter angeschlossen', 'Protective earth connected'), default: true, visibleIf: (v) => v.mode === 'schutz' },
    { key: 'fehl', type: 'boolean', label: L('Defekt: Draht berührt das Gehäuse', 'Fault: wire touches the casing'), default: true, visibleIf: (v) => v.mode === 'schutz' && v.fall !== 'ueberlast' && v.fall !== 'beide' },
    {
      key: 'kon',
      type: 'choice',
      label: L('Berührung', 'Contact'),
      options: [
        { value: 'eins', label: L('Vogel auf einem Seil', 'bird on one wire') },
        { value: 'zwei', label: L('großer Vogel berührt zwei Seile', 'big bird touches two wires') },
        { value: 'boden', label: L('Drachenschnur: Seil und Erde', 'kite string: wire and earth') },
      ],
      default: 'eins',
      visibleIf: (v) => v.mode === 'vogel',
    },
    { key: 'vd', type: 'number', label: L('Abstand der Füße', 'Distance between the feet'), unit: 'cm', min: 2, max: 60, step: 1, default: 5, visibleIf: (v) => v.mode === 'vogel' && v.kon === 'eins' },
    { key: 'vi', type: 'number', label: L('Strom in der Leitung', 'Current in the line'), unit: 'A', min: 50, max: 600, step: 50, default: 200, visibleIf: (v) => v.mode === 'vogel' && v.kon === 'eins' },
    {
      key: 'gmet',
      type: 'choice',
      label: L('Metall', 'Metal'),
      options: [
        { value: 'cu', label: L('Kupfer', 'copper') },
        { value: 'ag', label: L('Silber', 'silver') },
        { value: 'ni', label: L('Nickel', 'nickel') },
      ],
      default: 'cu',
      visibleIf: (v) => v.mode === 'galvanik',
    },
    { key: 'gi', type: 'number', label: L('Stromstärke I', 'Current I'), unit: 'A', min: 0.1, max: 3, step: 0.1, default: 1, visibleIf: (v) => v.mode === 'galvanik' },
    { key: 'gt', type: 'number', label: L('Zeit t', 'Time t'), unit: 'min', min: 5, max: 180, step: 5, default: 30, visibleIf: (v) => v.mode === 'galvanik' },
    { key: 'kn', type: 'number', label: L('Windungen N', 'Turns N'), min: 100, max: 1000, step: 50, default: 500, visibleIf: (v) => v.mode === 'kran' },
    { key: 'ki', type: 'number', label: L('Stromstärke I', 'Current I'), unit: 'A', min: 0, max: 5, step: 0.1, default: 3, visibleIf: (v) => v.mode === 'kran' },
    { key: 'kl', type: 'number', label: L('Schrott', 'Scrap'), unit: 'kg', min: 100, max: 1200, step: 50, default: 600, visibleIf: (v) => v.mode === 'kran' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'haushalt'
      ? v.hsicht === 'energie'
        ? L('Vergleiche Leistung und Energie: Welches Gerät braucht an einem Tag am meisten?', 'Compare power and energy: which device uses the most in one day?')
        : L(
          'Tippe die Geräte an, um sie einzuschalten. Ihre Ströme addieren sich – über 16 A schaltet die Sicherung den Stromkreis ab.',
          'Tap devices to switch them on. Their currents add up – above 16 A the breaker switches the circuit off.',
        )
      : v.mode === 'schutz'
        ? L(
            'Wähle einen Fall: Was merkt die Sicherung, was der FI-Schalter – und was der Schutzleiter?',
            'Choose a case: what does the breaker notice, what the RCD – and what does the earth wire do?',
          )
        : v.mode === 'vogel'
          ? L('Gefährlich ist nicht die hohe Spannung allein, sondern ein Spannungsunterschied am Körper.', 'What is dangerous is not the high voltage alone but a voltage difference across the body.')
          : v.mode === 'galvanik'
            ? L(
                'Strom zerlegt die Salzlösung: Am Minuspol scheidet sich Metall ab. Je mehr Strom und je länger, desto dicker die Schicht.',
                'Current splits the salt solution: metal is deposited at the negative pole. The more current and the longer, the thicker the layer.',
              )
            : v.mode === 'kran'
              ? L(
                  'Mehr Windungen und mehr Strom machen den Magneten stärker. Schaltest du den Strom ab, fällt der Schrott herunter.',
                  'More turns and more current make the magnet stronger. Switch the current off and the scrap drops.',
                )
              : v.mode === 'ueben'
                ? L('Gib die Nummer der richtigen Antwort oder die Zahl ein und drücke „Prüfen“.', 'Enter the number of the correct answer or the value and press “Check”.')
                : v.mode === 'gefahr'
                  ? L(
                      'Wie viel Strom durch den Körper fließt, hängt von der Spannung und von der Haut ab. Schon wenige Milliampere sind gefährlich.',
                      'How much current flows through the body depends on the voltage and on the skin. Just a few milliamperes are dangerous.',
                    )
                  : L(
                      'Drücke Start, wähle ein Gerät und erhöhe die Spannung. Was passiert bei einem Kurzschluss?',
                      'Press play, choose a device and raise the voltage. What happens in a short circuit?',
                    ),
  actions: [
    { id: 'touch', label: L('Gehäuse berühren', 'Touch the casing'), primary: true, visibleIf: (v) => v.mode === 'schutz' && v.fall !== 'ueberlast' },
    { id: 'reset', label: L('Wieder einschalten', 'Switch back on'), visibleIf: (v) => v.mode === 'schutz' || (v.mode === 'haushalt' && v.hsicht !== 'energie') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Erklärung', 'Explanation') },
    { key: 'I', label: L('Stromstärke', 'Current'), spoiler: true },
    { key: 'P', label: L('Leistung im Gerät', 'Power in the device'), spoiler: true },
    { key: 'fuse', label: L('Sicherung', 'Fuse'), spoiler: true },
    { key: 'Ib', label: L('Strom durch den Körper', 'Current through the body'), spoiler: true },
    { key: 'eff', label: L('Wirkung', 'Effect'), spoiler: true },
    { key: 'fiS', label: L('FI-Schalter', 'RCD'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 600);
    const p = ctx.params as unknown as Params;
    const lang = ctx.lang as Lang;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const fmt = ctx.fmt;

    let chartRect: Rect = { x: 0, y: 0, w: 100, h: 100 };
    const plot = new Plot(surface, { x: [0, 20], y: [0, 100], equalAspect: false, pan: false, zoom: false, controls: false, region: () => chartRect });
    const chart: Chart = (r, spec, draw) => {
      if (r.w < 80 || r.h < 60) return;
      chartRect = r;
      plot.resize();
      plot.setRangePadded(spec.x, spec.y, { left: 46, right: 14, top: 22, bottom: 26 });
      plot.setAxes({ x: { label: spec.xLabel, numbers: spec.xNumbers ?? true }, y: { label: spec.yLabel } });
      plot.begin();
      plot.grid({ minor: false });
      plot.axes();
      draw(plot);
      plot.end();
    };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let anim = 0;
    /** Schutz: hat die Person das Gehäuse bzw. die Leiter berührt? */
    let touched = false;
    /** Haushalt: Hat die Sicherung ausgelöst (bleibt bis „Wieder einschalten“)? */
    let tripped = false;
    /** Kran: Höhe der Last (0 unten, 1 oben). */
    let lift = 0;
    let task: CurrentTask = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const t = () => (prefersReducedMotion() ? 1.3 : anim);
    const liftGoal = () => (craneState(p).lifts ? 1 : 0);
    const overloaded = () => householdCurrent(onList(p)) > BREAKER;

    function updateReadouts(): void {
      for (const k of ['info', 'I', 'P', 'fuse', 'Ib', 'eff', 'fiS']) ctx.readout(k, null);
      if (p.mode === 'wirkungen') {
        const s = circuit(p);
        ctx.readout('I', tr('IVal', { I: fmt.num(s.blown ? 0 : s.I, 2) }));
        ctx.readout('P', p.kurz ? ctx.t('Pshort') : tr('PVal', { P: fmt.num(s.blown ? 0 : power(p.U, p.geraet as Device, false), 1) }));
        ctx.readout('fuse', tr(s.blown ? 'fuseBlown' : 'fuseOk', { r: p.sich }));
      } else if (p.mode === 'gefahr') {
        const s = dangerState(p);
        ctx.readout('Ib', tr('IbVal', { I: fmt.num(s.mA, s.mA < 10 ? 1 : 0), R: fmt.num(bodyResistance(p.nass), 0) }));
        ctx.readout('eff', ctx.t(s.effect));
        ctx.readout('fiS', !p.fi ? ctx.t('fiOff') : ctx.t(s.tripped ? 'fiTrip' : 'fiStay'));
        if (s.U <= 24) ctx.readout('info', ctx.t('msg_lowU'));
      } else if (p.mode === 'haushalt') {
        if (p.hsicht === 'energie') return;
        const P = totalPower(p);
        const I = householdCurrent(onList(p));
        ctx.readout('I', tr('hhI', { P: fmt.num(P, 0), I: fmt.num(I, 1) }));
        ctx.readout('fuse', ctx.t(tripped ? 'hhTrip' : 'hhOk'));
        ctx.readout('P', tr('hhCost', { c: fmt.num(cost(P, 1), 2) }));
        ctx.readout('eff', tr('PVal', { P: fmt.num(heatPower(I, cableResistance()), 0) }));
        ctx.readout('info', ctx.t('hhInfo'));
      } else if (p.mode === 'schutz') {
        const s = protectState(p, touched);
        const c = s.c;
        if (s.touching) ctx.readout('Ib', tr('IbVal', { I: fmt.num(c.bodyMA, 0), R: fmt.num(R_PATH, 0) }));
        ctx.readout('fuse', ctx.t(c.breaker ? 'breakerTrip' : 'breakerHolds'));
        ctx.readout('fiS', !p.fi ? ctx.t('fiOff') : ctx.t(c.rcd ? 'fiTrip' : 'fiStay'));
        ctx.readout('I', tr('diff', { d: diffText(view(), c.diffMA) }));
      } else if (p.mode === 'vogel') {
        const U = birdVoltage(p);
        ctx.readout('I', p.kon === 'eins' ? tr('vEins', { U: fmt.num(U * 1000, 1) }) : ctx.t(p.kon === 'zwei' ? 'vZwei' : 'vBoden'));
        ctx.readout('info', ctx.t('vInfo'));
      } else if (p.mode === 'galvanik') {
        const met = p.gmet as Metal;
        const m = platedMass(p.gi, p.gt, met);
        ctx.readout('I', tr('gMass', { m: fmt.num(m, 2), metal: ctx.t(met), t: fmt.num(p.gt, 0) }));
        ctx.readout('P', tr('gLayer', { d: fmt.num(layerThickness(m, met, AREA), 1) }));
        ctx.readout('eff', tr('gPerAh', { m: fmt.num(platedMass(1, 60, met), 2) }));
        ctx.readout('info', ctx.t('gInfo'));
      } else if (p.mode === 'kran') {
        const s = craneState(p);
        ctx.readout('I', tr('kF', { F: fmt.num(s.F / 1000, 1) }));
        ctx.readout('P', tr('kG', { G: fmt.num(s.G / 1000, 1) }));
        ctx.readout('fuse', ctx.t(p.ki <= 0 ? 'kOff' : s.lifts ? 'kLift' : 'kDrop'));
        ctx.readout('info', ctx.t('kInfo'));
      } else if (p.mode === 'ueben') {
        ctx.readout('info', tr('quizScore', { k: score.right, n: score.total, s: score.streak }));
      }
    }

    /** Zeichenzugriff (auch für Texte außerhalb des Bildes). */
    function view(): View {
      return {
        g: surface.g,
        th: ctx.theme,
        lang,
        fmt,
        tr,
        hit: (id, r, label) => hits.push({ id, r, label }),
        compact: surface.width < 560,
        image: (k: ImageKey) => ctx.images.get(k) ?? null,
        dpr: surface.dpr,
        t: t(),
        veiled: ctx.hidden,
      };
    }

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = verdict === 'ok';
      verdict = res === null ? 'invalid' : res ? 'ok' : 'wrong';
      if (res === null || solved) return;
      tries++;
      if (tries === 1) {
        score.total++;
        if (res) {
          score.right++;
          score.streak++;
        } else score.streak = 0;
      }
      const solution = showSolution({ verdict, tries, veiled: ctx.taskMode }) ? task.solution[lang] : '';
      ctx.announce(`${tr(res ? 'quizOk' : 'quizNo')} ${solution}`.trim());
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${p.mode}`));
      updateReadouts();
      ctx.requestRender();
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind, a = ''] = id.split('-');
      if (kind === 'opt') ctx.set({ qa: a });
      else if (kind === 'dev' && (HOME as readonly string[]).includes(a)) {
        const key = a as (typeof HOME)[number];
        ctx.set({ [key]: !p[key] });
      }
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || ['mode', 'pe', 'fi', 'fehl', 'fall'].some((k) => changed.has(k))) touched = false;
        if (fresh || changed.has('mode') || changed.has('hsicht')) tripped = false;
        if (overloaded()) tripped = true;
        if (!ctx.clock.playing || prefersReducedMotion()) lift = liftGoal();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },

      action(id) {
        if (id === 'touch') touched = true;
        else if (id === 'reset') {
          touched = false;
          tripped = overloaded();
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        }
        refresh();
      },

      tick(dt) {
        if (p.mode === 'ueben') {
          ctx.clock.pause();
          return;
        }
        const step = Math.min(dt, 0.05);
        anim += step;
        const goal = liftGoal();
        lift += Math.sign(goal - lift) * Math.min(Math.abs(goal - lift), step * (goal > lift ? 0.6 : 2));
        ctx.requestRender();
      },

      resetTime() {
        anim = 0;
        lift = 0;
        refresh();
      },

      hiddenChange: refresh,

      render() {
        surface.begin();
        hits = [];
        const v = view();
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        if (p.mode === 'ueben') drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
        else if (p.mode === 'gefahr') drawGefahr(v, r, p, chart);
        else if (p.mode === 'haushalt') drawHaushalt(v, r, p, chart, tripped);
        else if (p.mode === 'schutz') drawSchutz(v, r, p, touched);
        else if (p.mode === 'vogel') drawVogel(v, r, p, chart);
        else if (p.mode === 'galvanik') drawGalvanik(v, r, p, chart, 1);
        else if (p.mode === 'kran') drawKran(v, r, p, chart, ctx.clock.playing ? lift : liftGoal());
        else drawWirkungen(v, r, p, chart);
        // Antworten und Geräte im Bild sind auch über die Tastatur erreichbar
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },

      destroy: () => surface.destroy(),
    };
  },
});
