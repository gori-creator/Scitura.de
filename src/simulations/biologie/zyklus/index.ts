import { defineSimulation, prefersReducedMotion, type Rect } from '../../../sim-core';
import { bioStage, curve, L, label, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { hormone, lengthAt, massAt, METHODS, ovulation, PASSAGE, RATES, stageAt, SUBSTANCES, type Method, type Substance } from './model';
import { drawGrowth, drawPlacenta, particle, SUB_NAMES } from './scene-kind';
import { drawMethods, drawPuberty, M_NAMES } from './scene-leben';
import { drawCycle, drawJourney, germ, hColor } from './scene-zyklus';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  if (f.type === 'germ') {
    germ(v, r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) * 0.4, f.stage, 0);
  } else if (f.type === 'curve') {
    const col = hColor(v, 'oestrogen');
    const ax = { left: r.x + 10, right: r.x + r.w - 14, top: r.y + 12, bottom: r.y + r.h - 24 };
    const X = (d: number) => ax.left + ((d - 1) / 27) * (ax.right - ax.left);
    const Y = (y: number) => ax.bottom - (y / 105) * (ax.bottom - ax.top);
    const g = v.g;
    g.strokeStyle = v.th.axis;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(ax.left, ax.top - 4);
    g.lineTo(ax.left, ax.bottom);
    g.lineTo(ax.right, ax.bottom);
    g.stroke();
    for (const d of [1, 7, 14, 21, 28]) label(v, `${d === 1 ? (v.lang === 'de' ? 'Tag ' : 'day ') : ''}${d}`, X(d), ax.bottom + 13, { size: 12, align: d === 1 ? 'left' : d === 28 ? 'right' : 'center', color: v.th.muted });
    curve(v, { ...ax, X, Y, invX: (x) => x }, 28, (d) => hormone(f.hormone, d, 28), col, { x0: 1, fill: true });
  } else {
    particle(v, f.sub, r.x + r.w / 2, r.y + r.h / 2 - 12, Math.min(34, r.h * 0.2));
    label(v, SUB_NAMES[f.sub][v.lang], r.x + r.w / 2, r.y + r.h - 20, { size: 15, weight: 700, align: 'center' });
  }
}

/**
 * Pubertät, Zyklus und Schwangerschaft: Altersspannen, Hormonkurven mit Schema der
 * Gebärmutter, Weg der Eizelle, Entwicklung vor der Geburt, Plazenta, Verhütung, Aufgaben.
 * Sachlich und nur mit schematischen Zeichnungen. Blutzuckerhormone: `blutzucker`; Keimzellen: `meiose`.
 */
export default defineSimulation({
  id: 'zyklus',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: { kondom: 'kondom.webp', pille: 'pille.webp', spirale: 'spirale.webp', apfel: 'apfel.webp', kirsche: 'kirsche.webp' },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'pubertaet' && v.mode !== 'schutz',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'pubertaet', label: L('Pubertät', 'Puberty') },
        { value: 'zyklus', label: L('Zyklus und Hormone', 'Cycle and hormones') },
        { value: 'befruchtung', label: L('Vom Ei zur Einnistung', 'From egg to implantation') },
        { value: 'schwanger', label: L('Entwicklung vor der Geburt', 'Development before birth') },
        { value: 'plazenta', label: L('Plazenta', 'Placenta') },
        { value: 'schutz', label: L('Verhütung vergleichen', 'Comparing contraception') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'zyklus',
    },
    {
      key: 'wer',
      type: 'choice',
      label: L('Körper', 'Body'),
      options: [
        { value: 'm', label: L('Mädchen', 'Girls') },
        { value: 'j', label: L('Jungen', 'Boys') },
      ],
      default: 'm',
      visibleIf: is('pubertaet'),
    },
    { key: 'alter', type: 'number', label: L('Alter in Jahren', 'Age in years'), min: 8, max: 18, step: 0.5, default: 12, visibleIf: is('pubertaet') },
    { key: 'tag', type: 'number', label: L('Zyklustag', 'Day of the cycle'), min: 1, max: 35, step: 1, default: 12, visibleIf: is('zyklus') },
    { key: 'len', type: 'number', label: L('Zykluslänge in Tagen', 'Cycle length in days'), min: 24, max: 35, step: 1, default: 28, visibleIf: is('zyklus') },
    { key: 'bf', type: 'boolean', label: L('Eizelle wird befruchtet', 'Egg cell is fertilised'), default: false, visibleIf: is('zyklus') },
    { key: 'zeit', type: 'number', label: L('Tage nach dem Eisprung', 'Days after ovulation'), min: 0, max: 10, step: 0.5, default: 0, visibleIf: is('befruchtung') },
    { key: 'wo', type: 'number', label: L('Schwangerschaftswoche', 'Week of pregnancy'), min: 4, max: 40, step: 1, default: 20, visibleIf: is('schwanger') },
    { key: 'stoff', type: 'choice', label: L('Stoff', 'Substance'), options: SUBSTANCES.map((s) => ({ value: s, label: SUB_NAMES[s] })), default: 'sauerstoff', visibleIf: is('plazenta') },
    { key: 'weg', type: 'choice', label: L('Methode', 'Method'), options: METHODS.map((m) => ({ value: m, label: M_NAMES[m] })), default: 'ohne', visibleIf: is('schutz') },
    {
      key: 'anw',
      type: 'choice',
      label: L('Anwendung', 'Use'),
      options: [
        { value: 'alltag', label: L('im Alltag', 'in everyday life') },
        { value: 'genau', label: L('ohne jeden Fehler', 'without any mistake') },
      ],
      default: 'alltag',
      visibleIf: is('schutz'),
    },
    ...QUIZ_PARAMS,
  ],
  actions: [{ id: 'play', label: L('Abspielen / Anhalten', 'Play / Pause'), primary: true, visibleIf: is('zyklus', 'befruchtung', 'schwanger') }, ...QUIZ_ACTIONS],
  hint: (v) =>
    v.mode === 'pubertaet' || v.mode === 'zyklus' || v.mode === 'schwanger'
      ? L('Zieh im Diagramm nach links und rechts.', 'Drag left and right in the graph.')
      : v.mode === 'befruchtung'
        ? L('Zieh den Punkt auf der Zeitleiste.', 'Drag the point on the timeline.')
        : v.mode === 'plazenta'
          ? L('Tippe einen Stoff an.', 'Tap a substance.')
          : v.mode === 'schutz'
            ? L('Tippe eine Methode an.', 'Tap a method.')
            : v.mode === 'ueben'
              ? QUIZ_HINT
              : null,
  readouts: [
    { key: 'eisprung', label: L('Eisprung im Modell', 'Ovulation in the model'), spoiler: true },
    { key: 'zellen', label: L('Zellen', 'Cells'), spoiler: true },
    { key: 'laenge', label: L('Länge', 'Length'), spoiler: true },
    { key: 'masse', label: L('Masse', 'Mass'), spoiler: true },
    { key: 'richtung', label: L('Weg', 'Direction'), spoiler: true },
    { key: 'rate', label: L('Schwangerschaften je 100 Paare und Jahr', 'Pregnancies per 100 couples and year'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'zwoelf', label: L('Mädchen mit 12 Jahren', 'Girls aged 12'), values: { mode: 'pubertaet', wer: 'm', alter: 12 } },
    { id: 'vierzehn', label: L('Jungen mit 14 Jahren', 'Boys aged 14'), values: { mode: 'pubertaet', wer: 'j', alter: 14 } },
    { id: 'blutung', label: L('Menstruation: Tag 3', 'Menstruation: day 3'), values: { mode: 'zyklus', tag: 3, len: 28, bf: false } },
    { id: 'eisprung', label: L('Eisprung', 'Ovulation'), values: { mode: 'zyklus', tag: 14, len: 28, bf: false } },
    { id: 'lang', label: L('Langer Zyklus: 34 Tage', 'Long cycle: 34 days'), values: { mode: 'zyklus', tag: 20, len: 34, bf: false } },
    { id: 'ja', label: L('Mit Befruchtung', 'With fertilisation'), values: { mode: 'zyklus', tag: 25, len: 28, bf: true } },
    { id: 'ei', label: L('Eizelle im Eileiter', 'Egg cell in the Fallopian tube'), values: { mode: 'befruchtung', zeit: 0 } },
    { id: 'vier', label: L('Vier Zellen', 'Four cells'), values: { mode: 'befruchtung', zeit: 2 } },
    { id: 'nest', label: L('Einnistung', 'Implantation'), values: { mode: 'befruchtung', zeit: 8 } },
    { id: 'w8', label: L('Woche 8', 'Week 8'), values: { mode: 'schwanger', wo: 8 } },
    { id: 'w20', label: L('Woche 20', 'Week 20'), values: { mode: 'schwanger', wo: 20 } },
    { id: 'w40', label: L('Woche 40', 'Week 40'), values: { mode: 'schwanger', wo: 40 } },
    { id: 'o2', label: L('Plazenta: Sauerstoff', 'Placenta: oxygen'), values: { mode: 'plazenta', stoff: 'sauerstoff' } },
    { id: 'alkohol', label: L('Plazenta: Alkohol', 'Placenta: alcohol'), values: { mode: 'plazenta', stoff: 'alkohol' } },
    { id: 'kondom', label: L('Kondom im Alltag', 'Condom in everyday use'), values: { mode: 'schutz', weg: 'kondom', anw: 'alltag' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const lang = ctx.lang === 'en' ? 'en' : 'de';
    /** laufende Zeit beim Abspielen in der Einheit des Reglers, sonst null */
    let run: number | null = null;
    const range = (mode: string): [number, number, number] => (mode === 'zyklus' ? [1, p.len, 2.4] : mode === 'befruchtung' ? [0, 10, 0.9] : [4, 40, 3]);
    const value = (mode: string) => (mode === 'zyklus' ? Math.min(p.tag, p.len) : mode === 'befruchtung' ? p.zeit : p.wo);
    const put = (mode: string, x: number) => ctx.set(mode === 'zyklus' ? { tag: Math.round(x) } : mode === 'befruchtung' ? { zeit: Math.round(x * 2) / 2 } : { wo: Math.round(x) });
    const at = (mode: string) => run ?? value(mode);
    const drag = (mode: string) => (x: number) => {
      run = null;
      put(mode, x);
    };

    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (m) => m === 'plazenta' || m === 'befruchtung' || run !== null,
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('stoff-')) ctx.set({ stoff: k as Substance });
        else if (id.startsWith('weg-')) ctx.set({ weg: k as Method });
      },
      update(changed, source, { entered }) {
        // ein Regler, der bewegt wird, beendet das Abspielen
        if (entered || (source === 'input' && ['tag', 'zeit', 'wo', 'len'].some((k) => changed.has(k)))) run = null;
        if (source === 'input' && p.tag > p.len) ctx.set({ tag: p.len });
      },
      readouts(mode) {
        const q = RATES[p.weg as Method];
        const genau = p.anw === 'genau';
        const w = PASSAGE[p.stoff as Substance];
        const days = { de: 'Tag', en: 'day' }[lang];
        ctx.readout('eisprung', mode === 'zyklus' ? `${days} ${ovulation(p.len)}` : null);
        ctx.readout('zellen', mode === 'befruchtung' ? String(stageAt(p.zeit).cells) : null);
        ctx.readout('laenge', mode === 'schwanger' ? `${ctx.fmt.num(lengthAt(p.wo), p.wo < 12 ? 1 : 0)} cm` : null);
        ctx.readout('masse', mode === 'schwanger' ? (massAt(p.wo) < 1 ? '< 1 g' : `${ctx.fmt.num(Math.round(massAt(p.wo)), 0)} g`) : null);
        ctx.readout('richtung', mode === 'plazenta' ? { kind: L('zum Kind', 'to the child'), mutter: L('zur Mutter', 'to the mother'), nein: L('kommt nicht hindurch', 'does not get through') }[w][lang] : null);
        ctx.readout('rate', mode === 'schutz' ? `${(genau ? q.underP : q.underT) ? '< ' : ''}${genau ? q.perfect : q.typical}` : null);
      },
      action(id) {
        if (id !== 'play') return;
        const [a, b] = range(p.mode);
        if (prefersReducedMotion()) {
          // ohne Bewegung: schrittweise weiter
          const x = value(p.mode);
          put(p.mode, x >= b ? a : Math.min(b, x + (p.mode === 'befruchtung' ? 0.5 : p.mode === 'zyklus' ? 1 : 2)));
        } else if (run !== null) {
          const x = run;
          run = null;
          put(p.mode, x);
        } else run = value(p.mode) >= b ? a : value(p.mode);
      },
      tick(dt) {
        if (run === null) return;
        const [, b, speed] = range(p.mode);
        run += dt * speed;
        if (run < b) return;
        run = null;
        put(p.mode, b);
        ctx.announce(ctx.t('sayEnd'));
      },
      reset() {
        run = null;
      },
      draw(v, r, mode) {
        if (mode === 'pubertaet') drawPuberty(v, r, p.wer === 'j' ? 'j' : 'm', p.alter, (x) => ctx.set({ alter: x }));
        else if (mode === 'zyklus') drawCycle(v, r, at(mode), p.len, p.bf, drag(mode));
        else if (mode === 'befruchtung') drawJourney(v, r, at(mode), drag(mode));
        else if (mode === 'schwanger') drawGrowth(v, r, at(mode), drag(mode));
        else if (mode === 'plazenta') drawPlacenta(v, r, p.stoff as Substance);
        else drawMethods(v, r, p.weg as Method, p.anw === 'genau');
      },
    });
  },
});
