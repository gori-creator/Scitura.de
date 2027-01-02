import { defineSimulation, groupThousands, type Rect } from '../../../sim-core';
import { bioStage, L, photoRow, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { drawRod } from './draw';
import { addRecorded, cgmp, effect, move, order, orderText, OUTS, rightPlaces, SENSES, START_ORDER, threshold, T_ADAPT, visibleSpots, voltage, type Out, type Sense } from './model';
import { LINK, SENSE } from './names';
import { drawAdaptation } from './scene-adapt';
import { drawCompare } from './scene-vergl';
import { drawCascade } from './scene-verst';
import { drawChain, newDrag } from './scene-kette';
import { drawVoltage } from './scene-span';
import { drawCell } from './scene-zelle';
import { STRINGS } from './strings';
import { makeTask, normalize, type TaskFigure } from './tasks';
import { CHAIN } from './model';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

/** Sekunden für den Übergang hell/dunkel und für das Schreiben der Spur */
const FADE = 0.6;
const TRACE = 2.4;

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  if (f.pic !== 'rod' && v.image(f.pic)) {
    photoRow(v, r, [f.pic]);
    return;
  }
  const box = { x: r.x + 6, y: r.y + 4, w: r.w - 12, h: r.h - 8 };
  if (box.h <= box.w * 1.2) {
    drawRod(v, box, 0, false);
    return;
  }
  // hohe Bildfläche: Zelle senkrecht, Außenglied oben
  const g = v.g;
  g.save();
  g.translate(box.x + box.w / 2, box.y + box.h / 2);
  g.rotate(Math.PI / 2);
  drawRod(v, { x: -box.h / 2, y: -box.w / 2, w: box.h, h: box.w }, 0, false);
  g.restore();
};

/**
 * Vom Licht zum Nervensignal: eine einzelne Lichtsinneszelle (Stäbchen) und ihre
 * Signalkette. Netzhaut und Farbsehen: `auge`; Synapse: `synapse`.
 */
export default defineSimulation({
  id: 'lichtsinneszelle',
  layout: { aspect: 1.55, aspectNarrow: 0.44 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'verst' && v.mode !== 'adapt',
  images: {
    karotten: 'karotten.webp',
    flakon: 'parfuemflakon.webp',
    gabel: 'stimmgabel.webp',
    feder: 'vogelfeder.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zelle', label: L('Hell und dunkel', 'Light and dark') },
        { value: 'kette', label: L('Signalkette', 'Signal chain') },
        { value: 'verst', label: L('Verstärkung', 'Amplification') },
        { value: 'span', label: L('Membranspannung', 'Membrane voltage') },
        { value: 'adapt', label: L('Ins Dunkle gehen', 'Into the dark') },
        { value: 'vergl', label: L('Andere Sinneszellen', 'Other sensory cells') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'zelle',
    },
    {
      key: 'licht',
      type: 'choice',
      label: L('Licht', 'Light'),
      options: [
        { value: '0', label: L('aus (dunkel)', 'off (dark)') },
        { value: '1', label: L('an', 'on') },
      ],
      default: '0',
      visibleIf: is('zelle'),
    },
    { key: 's', type: 'number', label: L('Schritt (0 = ordnen)', 'Step (0 = ordering)'), min: 0, max: 6, step: 1, default: 0, visibleIf: is('kette') },
    {
      key: 'aus',
      type: 'choice',
      label: L('Ausfall', 'Failure'),
      options: OUTS.map((o) => ({ value: o, label: o === 'nein' ? L('nichts', 'nothing') : o === 'rho' ? L('Rhodopsin', 'rhodopsin') : o === 'trans' ? L('Transducin', 'transducin') : o === 'pde' ? L('Phosphodiesterase', 'phosphodiesterase') : L('Kanal', 'channel') })),
      default: 'nein',
      visibleIf: is('kette'),
    },
    { key: 'p', type: 'number', label: L('Lichtteilchen', 'Photons'), min: 1, max: 5, step: 1, default: 1, visibleIf: is('verst') },
    { key: 'v1', type: 'number', label: L('Transducine je Rhodopsin (Modell)', 'Transducins per rhodopsin (model)'), min: 50, max: 300, step: 50, default: 100, visibleIf: is('verst') },
    { key: 'v2', type: 'number', label: L('cGMP je Transducin (Modell)', 'cGMP per transducin (model)'), min: 100, max: 500, step: 100, default: 100, visibleIf: is('verst') },
    { key: 'i', type: 'number', label: L('Lichtteilchen je Blitz', 'Photons per flash'), min: 0, max: 1000, step: 1, default: 30, visibleIf: is('span') },
    { key: 'dauer', type: 'number', label: L('Dauer des Blitzes', 'Flash duration'), unit: 'ms', min: 10, max: 500, step: 10, default: 100, visibleIf: is('span') },
    { key: 't', type: 'number', label: L('Zeit im Dunkeln', 'Time in the dark'), unit: 'min', min: 0, max: T_ADAPT, step: 0.5, default: 3, visibleIf: is('adapt') },
    { key: 'typ', type: 'choice', label: L('Sinneszelle', 'Sensory cell'), options: SENSES.map((s) => ({ value: s, label: SENSE[s].name })), default: 'riechen', visibleIf: is('vergl') },
    { key: 'g', type: 'text', label: L('Vermutung', 'guess'), default: '', maxLength: 8, control: false },
    { key: 'ord', type: 'text', label: L('Reihenfolge', 'order'), default: START_ORDER, maxLength: 6, control: false },
    { key: 'pk', type: 'text', label: L('Messpunkte', 'points'), default: '', maxLength: 80, control: false },
    { key: 'k', type: 'number', label: L('Gemerkter Knick (−1 = keiner)', 'Marked kink (−1 = none)'), min: -1, max: T_ADAPT, step: 0.5, default: -1, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'schalten', label: L('Licht an/aus', 'Light on/off'), primary: true, visibleIf: is('zelle') },
    { id: 'naechster', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'kette' && Number(v.s) >= 1 },
    { id: 'mischen', label: L('Karten neu legen', 'Reset the cards'), visibleIf: (v) => v.mode === 'kette' && Number(v.s) === 0 },
    { id: 'blitz', label: L('Blitz auslösen', 'Fire flash'), primary: true, visibleIf: is('span') },
    { id: 'loeschen', label: L('Messpunkte löschen', 'Clear points'), visibleIf: is('span') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'zelle'
      ? L('Schalte das Licht an und aus und vergleiche.', 'Switch the light on and off and compare.')
      : v.mode === 'kette'
        ? Number(v.s) === 0
          ? L('Ziehe die Karten oder tippe zwei an, um sie zu tauschen.', 'Drag the cards, or tap two to swap them.')
          : L('Gehe die Schritte durch und lass ein Glied ausfallen.', 'Step through the chain and let one link fail.')
        : v.mode === 'verst'
          ? L('Ziehe die Regler und zähle die Punkte.', 'Move the sliders and count the dots.')
          : v.mode === 'span'
            ? L('Wähle eine Blitzstärke und löse Blitze aus.', 'Choose a flash strength and fire flashes.')
            : v.mode === 'adapt'
              ? L('Ziehe die Zeit und suche den Knick.', 'Drag the time and find the kink.')
              : v.mode === 'vergl'
                ? L('Wähle eine Sinneszelle und vermute: öffnen oder schließen?', 'Choose a sensory cell and guess: open or close?')
                : QUIZ_HINT,
  readouts: [
    { key: 'spannung', label: L('Spannung', 'Voltage'), spoiler: true },
    { key: 'kanal', label: L('Kanäle', 'Channels'), spoiler: true },
    { key: 'glut', label: L('Botenstoff', 'Transmitter'), spoiler: true },
    { key: 'folge', label: L('Am richtigen Platz', 'In the right place'), spoiler: true },
    { key: 'schritt', label: L('Schritt', 'Step'), spoiler: true },
    { key: 'wirkung', label: L('Folge', 'Outcome'), spoiler: true },
    { key: 'cgmp', label: L('cGMP', 'cGMP'), spoiler: true },
    { key: 'schwelle', label: L('Schwelle (Modell)', 'Threshold (model)'), spoiler: true },
    { key: 'sicht', label: L('Sichtbare Punkte', 'Visible spots'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'dunkel', label: L('Stäbchen im Dunkeln', 'Rod in the dark'), values: { mode: 'zelle', licht: '0' } },
    { id: 'hell', label: L('Stäbchen im Licht', 'Rod in the light'), values: { mode: 'zelle', licht: '1' } },
    { id: 'ordnen', label: L('Kette ordnen', 'Order the chain'), values: { mode: 'kette', s: 0, ord: START_ORDER } },
    { id: 'ansehen', label: L('Kette Schritt für Schritt', 'Chain step by step'), values: { mode: 'kette', s: 1, aus: 'nein' } },
    { id: 'ausfall', label: L('Phosphodiesterase fällt aus', 'Phosphodiesterase fails'), values: { mode: 'kette', s: 6, aus: 'pde', g: '' } },
    { id: 'verst', label: L('Ein Lichtteilchen', 'One photon'), values: { mode: 'verst', p: 1, v1: 100, v2: 100 } },
    { id: 'lawine', label: L('Fünf Lichtteilchen', 'Five photons'), values: { mode: 'verst', p: 5, v1: 200, v2: 300 } },
    { id: 'schwach', label: L('Schwacher Blitz', 'Weak flash'), values: { mode: 'span', i: 1, dauer: 100, pk: '' } },
    { id: 'kurve', label: L('Kennlinie mit Punkten', 'Response curve with points'), values: { mode: 'span', i: 300, dauer: 100, pk: '1,10,30,100,300' } },
    { id: 'anfang', label: L('Gerade ins Dunkle', 'Just entered the dark'), values: { mode: 'adapt', t: 0.5, k: -1 } },
    { id: 'spaet', label: L('Nach 30 Minuten', 'After 30 minutes'), values: { mode: 'adapt', t: 30, k: -1 } },
    { id: 'riechen', label: L('Riechen', 'Smell'), values: { mode: 'vergl', typ: 'riechen', g: '' } },
    { id: 'hoeren', label: L('Hören', 'Hearing'), values: { mode: 'vergl', typ: 'hoeren', g: '' } },
    { id: 'tasten', label: L('Tasten', 'Touch'), values: { mode: 'vergl', typ: 'tasten', g: '' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const drag = newDrag();
    /** Sekunden seit dem letzten Lichtwechsel bzw. Blitz */
    let since = 99;
    let flashed = 99;
    const state = () => ({ step: p.s, out: p.aus as Out, ord: p.ord, guess: p.g });
    const flash = () => {
      flashed = 0;
      ctx.set({ pk: addRecorded(p.pk, p.i) });
      ctx.announce(ctx.hidden ? (ctx.lang === 'en' ? 'Flash' : 'Blitz') : `${ctx.fmt.num(voltage(p.i), 1)} mV`);
    };
    const toStep = (s: number) => ctx.set({ s: Math.max(0, Math.min(6, s)) });
    const stage = bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      tick(dt) {
        since += dt;
        flashed += dt;
      },
      reset() {
        since = 99;
        flashed = 99;
      },
      update(changed, source) {
        if (source === 'init' || source === 'replace') {
          since = 99;
          flashed = 99;
        }
        if (changed.has('licht') && (source === 'input' || source === 'sim')) since = 0;
        if (changed.has('mode')) drag.picked = null;
        if (source === 'input' && (changed.has('typ') || changed.has('aus')) && p.g !== '') ctx.set({ g: '' });
      },
      tap(id) {
        const at = id.indexOf('-');
        const head = at < 0 ? id : id.slice(0, at);
        const rest = at < 0 ? '' : id.slice(at + 1);
        if (head === 'licht') ctx.set({ licht: rest as '0' | '1' });
        else if (head === 'schritt') toStep(Number(rest));
        else if (head === 'schieb') {
          const i = Number(rest.charAt(0));
          const dir = rest.endsWith('-1') ? -1 : 1;
          drag.picked = null;
          ctx.set({ ord: move(p.ord, i, i + dir) });
        } else if (head === 'aus') ctx.set({ aus: rest as Out, g: '' });
        else if (head === 'g') ctx.set({ g: rest });
        else if (head === 'typ') ctx.set({ typ: rest as Sense, g: '' });
        else if (head === 'i') ctx.set({ i: Number(rest) });
        else if (id === 'blitz') flash();
        else if (id === 'knick') ctx.set({ k: p.t });
      },
      action(id) {
        if (id === 'schalten') ctx.set({ licht: p.licht === '1' ? '0' : '1' });
        else if (id === 'naechster') toStep(p.s >= 6 ? 1 : p.s + 1);
        else if (id === 'mischen') {
          drag.picked = null;
          ctx.set({ ord: START_ORDER });
        } else if (id === 'blitz') flash();
        else if (id === 'loeschen') ctx.set({ pk: '' });
      },
      readouts(mode) {
        const lang = ctx.lang === 'en' ? 'en' : 'de';
        const de = lang === 'de';
        const n = (x: number, d = 0) => ctx.fmt.num(x, d);
        const lit = p.licht === '1';
        ctx.readout('spannung', mode === 'zelle' ? `${n(voltage(lit ? 1e9 : 0), 0)} mV` : mode === 'span' ? `${n(voltage(p.i), 1)} mV` : null);
        ctx.readout('kanal', mode === 'zelle' ? (lit ? (de ? 'zu' : 'closed') : de ? 'offen' : 'open') : null);
        ctx.readout('glut', mode === 'zelle' ? (lit ? (de ? 'wenig' : 'little') : de ? 'viel' : 'much') : null);
        ctx.readout('folge', mode === 'kette' && p.s === 0 ? `${rightPlaces(p.ord)} / 6` : null);
        ctx.readout('schritt', mode === 'kette' && p.s > 0 ? LINK[CHAIN[p.s - 1]!].name[lang] : null);
        const e = effect(p.aus as Out);
        ctx.readout(
          'wirkung',
          mode === 'kette' && p.aus !== 'nein' && p.g !== ''
            ? e === 'bleibt'
              ? de
                ? 'Kanäle bleiben offen'
                : 'channels stay open'
              : e === 'immer'
                ? de
                  ? 'wie im Licht'
                  : 'as in light'
                : '–'
            : null,
        );
        ctx.readout('cgmp', mode === 'verst' ? groupThousands(String(cgmp(p.p, p.v1, p.v2))) : null);
        ctx.readout('schwelle', mode === 'adapt' ? n(threshold(p.t), 1) : null);
        ctx.readout('sicht', mode === 'adapt' ? `${visibleSpots(p.t)} / 6` : null);
      },
      draw(v, r, mode) {
        if (mode === 'zelle') {
          const lit = p.licht === '1';
          const k = v.still ? 1 : Math.min(1, since / FADE);
          drawCell(v, r, lit, lit ? k : 1 - k);
        } else if (mode === 'kette') {
          drawChain(v, r, state(), drag, {
            move: (from, to) => ctx.set({ ord: move(p.ord, from, to) }),
            swap: (a, b) => {
              const o = order(p.ord);
              [o[a], o[b]] = [o[b]!, o[a]!];
              ctx.set({ ord: orderText(o) });
            },
          });
        } else if (mode === 'verst') drawCascade(v, r, { p: p.p, v1: p.v1, v2: p.v2 }, (key, x) => ctx.set({ [key]: Math.round(x) } as Partial<typeof p>));
        else if (mode === 'span') drawVoltage(v, r, { i: p.i, dauer: p.dauer, pk: p.pk, shown: v.still ? 1 : Math.min(1, flashed / TRACE) }, (i) => ctx.set({ i }), flash);
        else if (mode === 'adapt') drawAdaptation(v, r, p.t, p.k, (t) => ctx.set({ t }));
        else drawCompare(v, r, p.typ as Sense, p.g);
      },
    });
    return {
      ...stage,
      action(id: string) {
        // „10 000“ zählt wie „10000“
        if (id === 'check' && p.mode === 'ueben') {
          const t = makeTask(p.nr, p.niv === 'erhoeht' ? 'erhoeht' : 'grund');
          const s = normalize(p.antwort, t);
          if (s !== p.antwort) ctx.set({ antwort: s });
        }
        stage.action?.(id);
      },
    };
  },
});
