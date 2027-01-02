import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { count, DAYS, doubling, effective, EXAMPLES, phase, share, STEPS, T_END, threshold, course, type Example } from './model';
import { EXAMPLE, PART, PARTS, PHASE, STEP, type Part } from './names';
import { drawBacterium, drawVirus, rod } from './draw';
import { drawAntibiotic } from './scene-anti';
import { drawStructure } from './scene-bau';
import { big, drawGrowth } from './scene-kurve';
import { drawUseful } from './scene-nutzen';
import { drawSpread } from './scene-r';
import { drawCycle } from './scene-virus';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

/** Sekunden je Durchlauf eines Virusschritts */
const LOOP = 4.5;

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  const box: Rect = { x: r.x + 8, y: r.y + 6, w: r.w - 16, h: r.h - 12 };
  const img = v.image(f.pic);
  if (img) {
    const k = Math.min(box.w / img.width, box.h / img.height);
    v.g.drawImage(img, box.x + (box.w - img.width * k) / 2, box.y + (box.h - img.height * k) / 2, img.width * k, img.height * k);
    return;
  }
  const s = Math.min(box.w, box.h);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  if (f.pic === 'virus') drawVirus(v, cx, cy, s * 0.25, null);
  else if (f.pic === 'rods') drawBacterium(v, cx + s * 0.1, cy, s * 0.6, s * 0.25, null);
  else rod(v, cx, cy, s * 0.5, s * 0.2, 0.4, v.th.series[2]!);
};

/**
 * Bakterien und Viren: Bau und Größe, Wachstum, Vermehrung eines Virus, Antibiotika
 * und Resistenz, Ausbreitung, Nutzen. Abwehr und Impfung: `immunsystem`.
 */
export default defineSimulation({
  id: 'bakterien-viren',
  layout: { aspect: 1.55, aspectNarrow: 0.44 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  images: {
    rods: 'staebchen-rem.webp',
    cocci: 'kokken-rem.webp',
    virus: 'virusmodell.webp',
    dish: 'petrischale-kolonien.webp',
    pills: 'tabletten.webp',
    hemm: 'hemmhof.webp',
    mold: 'schimmel-penicillium.webp',
    mask: 'mund-nasen-schutz.webp',
    soap: 'fluessigseife-spender.webp',
    tick: 'zecke.webp',
    mosq: 'stechmuecke.webp',
    yog: 'joghurt.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bau', label: L('Bau und Größe', 'Structure and size') },
        { value: 'kurve', label: L('Wachstum', 'Growth') },
        { value: 'virus', label: L('Virus in der Zelle', 'A virus in a cell') },
        { value: 'anti', label: L('Antibiotikum', 'Antibiotic') },
        { value: 'r', label: L('Ausbreitung', 'Spread') },
        { value: 'nutzen', label: L('Nützlich oder nicht?', 'Helpful or not?') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bau',
    },
    { key: 'teil', type: 'choice', label: L('Teil', 'Part'), options: PARTS.map((p) => ({ value: p, label: PART[p] })), default: 'wand', visibleIf: is('bau') },
    { key: 'zoom', type: 'number', label: L('Vergrößern', 'Zoom in'), unit: '%', min: 0, max: 100, step: 1, default: 35, visibleIf: is('bau') },
    { key: 't', type: 'number', label: L('Zeit', 'Time'), unit: 'h', min: 0, max: T_END, step: 0.25, default: 5, visibleIf: is('kurve') },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), unit: '°C', min: 4, max: 45, step: 1, default: 37, visibleIf: is('kurve') },
    { key: 'schritt', type: 'number', label: L('Schritt (0 = Andocken)', 'Step (0 = attachment)'), min: 0, max: STEPS.length - 1, step: 1, default: 0, visibleIf: is('virus') },
    {
      key: 'mittel',
      type: 'choice',
      label: L('Antibiotikum bei', 'Antibiotic against'),
      options: [
        { value: '0', label: L('Bakterien', 'bacteria') },
        { value: '1', label: L('Viren', 'viruses') },
      ],
      default: '0',
      visibleIf: is('anti'),
    },
    { key: 'tag', type: 'number', label: L('Tag', 'Day'), min: 0, max: DAYS, step: 1, default: 3, visibleIf: is('anti') },
    { key: 'abbruch', type: 'number', label: L('Einnahme bis Tag (0 = keine)', 'Taken up to day (0 = none)'), min: 0, max: DAYS, step: 1, default: 10, visibleIf: is('anti') },
    { key: 'seed', type: 'number', label: L('Versuch Nr.', 'Run no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => v.mode === 'anti' && v.mittel === '0' },
    { key: 'r0', type: 'number', label: L('Ansteckungszahl R₀', 'Reproduction number R₀'), min: 1, max: 18, step: 1, default: 4, visibleIf: is('r') },
    { key: 'immun', type: 'number', label: L('Anteil Immuner', 'Share immune'), unit: '%', min: 0, max: 100, step: 1, default: 50, visibleIf: is('r') },
    { key: 'n', type: 'number', label: L('Runden', 'Rounds'), min: 1, max: 8, step: 1, default: 5, visibleIf: is('r') },
    { key: 'bsp', type: 'choice', label: L('Beispiel', 'Example'), options: EXAMPLES.map((e) => ({ value: e, label: EXAMPLE[e].name })), default: 'darm', visibleIf: is('nutzen') },
    { key: 'g', type: 'text', label: L('Vermutung', 'guess'), default: '', maxLength: 4, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('virus') },
    { id: 'again', label: L('Neuer Versuch', 'New run'), primary: true, visibleIf: (v) => v.mode === 'anti' && v.mittel === '0' },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'bau'
      ? L('Tippe ein Teil an. Ziehe im Maßstab, um zu vergrößern.', 'Tap a part. Drag in the scale box to zoom in.')
      : v.mode === 'kurve'
        ? L('Ziehe die Zeit in der Kurve und ändere die Temperatur.', 'Drag the time in the curve and change the temperature.')
        : v.mode === 'virus'
          ? L('Tippe die Schritte der Reihe nach an.', 'Tap the steps one after another.')
          : v.mode === 'anti'
            ? L('Ziehe die Tage und wähle, wie lange das Antibiotikum genommen wird.', 'Drag through the days and choose how long the antibiotic is taken.')
            : v.mode === 'r'
              ? L('Ziehe den Anteil der Immunen und wähle R₀.', 'Drag the share of immune people and choose R₀.')
              : v.mode === 'nutzen'
                ? L('Wähle ein Beispiel.', 'Choose an example.')
                : QUIZ_HINT,
  readouts: [
    { key: 'teil', label: L('Teil', 'Part'), spoiler: true },
    { key: 'anzahl', label: L('Bakterien', 'Bacteria'), spoiler: true },
    { key: 'phase', label: L('Phase', 'Phase'), spoiler: true },
    { key: 'gen', label: L('Verdopplungszeit', 'Doubling time'), spoiler: true },
    { key: 'schritt', label: L('Schritt', 'Step'), spoiler: true },
    { key: 'res', label: L('Anteil resistent', 'Share resistant'), spoiler: true },
    { key: 'rr', label: L('Neue je Person', 'New per person'), spoiler: true },
    { key: 'schwelle', label: L('Schwelle', 'Threshold'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'bakterium', label: L('Bau des Bakteriums', 'Structure of a bacterium'), values: { mode: 'bau', teil: 'dna', zoom: 35 } },
    { id: 'virusbau', label: L('Bau eines Virus', 'Structure of a virus'), values: { mode: 'bau', teil: 'kapsid', zoom: 90 } },
    { id: 'zellgroesse', label: L('Im Vergleich zur Zelle', 'Compared with a cell'), values: { mode: 'bau', teil: 'wand', zoom: 0 } },
    { id: 'warm', label: L('Bei 37 °C', 'At 37 °C'), values: { mode: 'kurve', t: 5, T: 37 } },
    { id: 'kalt', label: L('Im Kühlschrank', 'In the fridge'), values: { mode: 'kurve', t: 12, T: 4 } },
    { id: 'zimmer', label: L('Bei 20 °C', 'At 20 °C'), values: { mode: 'kurve', t: 12, T: 20 } },
    { id: 'andocken', label: L('Virus dockt an', 'Virus attaches'), values: { mode: 'virus', schritt: 0 } },
    { id: 'frei', label: L('Neue Viren', 'New viruses'), values: { mode: 'virus', schritt: 5 } },
    { id: 'ganz', label: L('Volle Einnahme', 'Taken all the way'), values: { mode: 'anti', mittel: '0', abbruch: 10, tag: 8, seed: 1 } },
    { id: 'frueh', label: L('Nach 1 Tag abgesetzt', 'Stopped after 1 day'), values: { mode: 'anti', mittel: '0', abbruch: 1, tag: 8, seed: 1 } },
    { id: 'viren', label: L('Gegen Viren', 'Against viruses'), values: { mode: 'anti', mittel: '1', abbruch: 10, tag: 4 } },
    { id: 'grippe', label: L('R₀ = 2 (etwa Grippe)', 'R₀ = 2 (about flu)'), values: { mode: 'r', r0: 2, immun: 30, n: 5 } },
    { id: 'masern', label: L('R₀ = 15 (etwa Masern)', 'R₀ = 15 (about measles)'), values: { mode: 'r', r0: 15, immun: 95, n: 5 } },
    { id: 'joghurt', label: L('Joghurt', 'Yoghurt'), values: { mode: 'nutzen', bsp: 'joghurt' } },
    { id: 'knoellchen', label: L('Wurzelknöllchen', 'Root nodules'), values: { mode: 'nutzen', bsp: 'knoellchen' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    /** Fortschritt im Virusschritt, seit dem Wechsel */
    let stepTime = 0;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      tick(dt) {
        stepTime += dt;
      },
      reset() {
        stepTime = 0;
      },
      update(changed, source) {
        if (changed.has('schritt') || changed.has('mode')) stepTime = 0;
        if (source === 'input' && changed.has('bsp') && p.g !== '') ctx.set({ g: '' });
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('teil-')) ctx.set({ teil: k as Part });
        else if (id.startsWith('st-')) {
          ctx.set({ schritt: Number(k) });
          stepTime = 0;
        } else if (id.startsWith('bis-')) ctx.set({ abbruch: Number(k) });
        else if (id.startsWith('bsp-')) ctx.set({ bsp: k as Example, g: '' });
        else if (id.startsWith('g-')) ctx.set({ g: k });
      },
      action(id) {
        if (id === 'step') {
          ctx.set({ schritt: (p.schritt + 1) % STEPS.length });
          stepTime = 0;
          ctx.announce(ctx.hidden ? `${p.schritt + 1}` : STEP[STEPS[p.schritt]!][ctx.lang === 'en' ? 'en' : 'de']);
        } else if (id === 'again') ctx.set({ seed: p.seed >= 99 ? 1 : p.seed + 1 });
      },
      readouts(mode) {
        const lang = ctx.lang === 'en' ? 'en' : 'de';
        const n = (x: number, d = 0) => ctx.fmt.num(x, d);
        const v = { fmt: ctx.fmt, lang } as unknown as PanelView;
        const gen = doubling(p.T);
        const day = course(p.seed, p.abbruch)[p.tag]!;
        ctx.readout('teil', mode === 'bau' ? PART[p.teil as Part][lang] : null);
        ctx.readout('anzahl', mode === 'kurve' ? big(v, count(p.t, p.T)) : null);
        ctx.readout('phase', mode === 'kurve' ? PHASE[phase(p.t, p.T)][lang] : null);
        ctx.readout('gen', mode === 'kurve' ? (gen === null || gen > 999 ? '–' : `${n(gen)} min`) : null);
        ctx.readout('schritt', mode === 'virus' ? STEP[STEPS[p.schritt]!][lang] : null);
        ctx.readout('res', mode === 'anti' && p.mittel === '0' ? `${n(share(day) * 100)} %` : null);
        const r = effective(p.r0, p.immun);
        ctx.readout('rr', mode === 'r' ? n(r, Number.isInteger(Math.round(r * 100) / 100) ? 0 : 2) : null);
        ctx.readout('schwelle', mode === 'r' ? `${n(threshold(p.r0) * 100, 1)} %` : null);
      },
      draw(v, r, mode) {
        if (mode === 'bau') drawStructure(v, r, p.teil as Part, p.zoom, (zoom) => ctx.set({ zoom }));
        else if (mode === 'kurve') drawGrowth(v, r, p.t, p.T, (t) => ctx.set({ t }));
        else if (mode === 'virus') drawCycle(v, r, p.schritt, v.still ? 0.9 : Math.min(1, (stepTime % (LOOP + 1.2)) / LOOP));
        else if (mode === 'anti') drawAntibiotic(v, r, { day: p.tag, virus: p.mittel === '1', stop: p.abbruch, seed: p.seed, setDay: (tag) => ctx.set({ tag }) });
        else if (mode === 'r') drawSpread(v, r, p.r0, p.immun, p.n, (immun) => ctx.set({ immun }));
        else drawUseful(v, r, p.bsp as Example, p.g);
      },
    });
  },
});
