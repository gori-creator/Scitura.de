import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, photoRow, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { ALL_DROPS, complete, CONTACT_STEPS, DIARIES, dropped, effect, EMERGENCY as EMERGENCY_COUNT, FIELDS, order, person, PLANTS, reaction, symptoms, level, withDrop, B_MAX, type Plant } from './model';
import { EMERGENCY, FIELD, MONTH, PLANT, VERDICT } from './names';
import { contactStep, drawContact } from './scene-kontakt';
import { drawMast } from './scene-mast';
import { drawCalendar } from './scene-pollen';
import { drawTest } from './scene-test';
import { drawEmergency } from './scene-notfall';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => photoRow(v, r, f.pics);

/**
 * Allergien: Sensibilisierung und Reaktion, Mastzelle mit IgE und Histamin, Pollenkalender,
 * Hauttest und Notfall. Abwehr und Impfung allgemein: `immunsystem`.
 */
export default defineSimulation({
  id: 'allergien',
  layout: { aspect: 1.55, aspectNarrow: 0.42 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  images: {
    hazel: 'haselkaetzchen.webp',
    birch: 'birkenkaetzchen.webp',
    pollen: 'pollen-rem.webp',
    mite: 'hausstaubmilbe-rem.webp',
    peanut: 'erdnuesse.webp',
    nuts: 'nuesse.webp',
    cat: 'katze.webp',
    wasp: 'wespe.webp',
    pen: 'notfall-pen.webp',
    spray: 'nasenspray.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'kontakt', label: L('Erster und weiterer Kontakt', 'First and later contact') },
        { value: 'mast', label: L('An der Mastzelle', 'At the mast cell') },
        { value: 'pollen', label: L('Pollenkalender', 'Pollen calendar') },
        { value: 'test', label: L('Testfelder', 'Test fields') },
        { value: 'notfall', label: L('Notfall erkennen', 'Spot an emergency') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'kontakt',
    },
    { key: 'k', type: 'number', label: L('Kontakt', 'Contact'), min: 1, max: 3, step: 1, default: 1, visibleIf: is('kontakt') },
    { key: 's', type: 'number', label: L('Schritt', 'Step'), min: 0, max: CONTACT_STEPS - 1, step: 1, default: 0, visibleIf: is('kontakt') },
    { key: 'b', type: 'number', label: L('Allergenmenge b', 'Allergen amount b'), min: 0, max: B_MAX, step: 0.5, default: 1, visibleIf: is('mast') },
    { key: 'e', type: 'number', label: L('IgE-Beladung e', 'IgE loading e'), min: 0, max: 1, step: 0.25, default: 1, visibleIf: is('mast') },
    { key: 'block', type: 'boolean', label: L('Blocker an der Andockstelle', 'Blocker at the docking site'), default: false, visibleIf: is('mast') },
    { key: 'm', type: 'number', label: L('Monat', 'Month'), min: 1, max: 12, step: 1, default: 4, visibleIf: is('pollen') },
    {
      key: 'wetter',
      type: 'choice',
      label: L('Wetter', 'Weather'),
      options: [
        { value: 'trocken', label: L('trocken', 'dry') },
        { value: 'regen', label: L('Regen', 'rain') },
      ],
      default: 'trocken',
      visibleIf: is('pollen'),
    },
    { key: 'fall', type: 'number', label: L('Tagebuch von Person', 'Diary of person'), min: 1, max: DIARIES.length, step: 1, default: 1, visibleIf: is('pollen') },
    { key: 'tip', type: 'text', label: L('Vermutung', 'guess'), default: '', maxLength: 8, control: false },
    { key: 'person', type: 'number', label: L('Person (1 = A … 4 = D)', 'Person (1 = A … 4 = D)'), min: 1, max: 4, step: 1, default: 1, visibleIf: is('test') },
    { key: 'd', type: 'text', label: L('Tropfen', 'drops'), default: '', maxLength: 8, control: false },
    { key: 'u', type: 'text', label: L('Urteil', 'judgement'), default: '', maxLength: 1, control: false },
    {
      key: 'art',
      type: 'choice',
      label: L('Notfall', 'Emergency'),
      options: [
        { value: 'story', label: L('Geschichte', 'story') },
        { value: 'ordnen', label: L('Schritte ordnen', 'order the steps') },
      ],
      default: 'story',
      visibleIf: is('notfall'),
    },
    { key: 'n', type: 'number', label: L('Bild', 'Picture'), min: 1, max: EMERGENCY_COUNT, step: 1, default: 1, visibleIf: (v) => v.mode === 'notfall' && v.art === 'story' },
    { key: 'o', type: 'text', label: L('Reihenfolge', 'order'), default: '', maxLength: 5, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'kontakt' || (v.mode === 'notfall' && v.art === 'story') },
    { id: 'all', label: L('Alle Tropfen setzen', 'Place all drops'), primary: true, visibleIf: is('test') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'kontakt'
      ? L('Ziehe das Pollenkorn auf die Schleimhaut und tippe dich durch die Schritte.', 'Drag the pollen grain onto the lining and tap through the steps.')
      : v.mode === 'mast'
        ? L('Ziehe im Diagramm an der Allergenmenge, ändere die IgE-Beladung, schalte den Blocker.', 'Drag the allergen amount in the chart, change the IgE loading, switch the blocker.')
        : v.mode === 'pollen'
          ? L('Ziehe über den Kalender und finde den Auslöser im Tagebuch.', 'Drag across the calendar and find the trigger in the diary.')
          : v.mode === 'test'
            ? L('Tippe jedes Feld an und urteile danach.', 'Tap every field and then judge.')
            : v.mode === 'notfall'
              ? L('Sieh dir die Bilder an oder ordne die Schritte.', 'Look at the pictures or put the steps in order.')
              : QUIZ_HINT,
  readouts: [
    { key: 'schritt', label: L('Schritt', 'Step'), spoiler: true },
    { key: 'frei', label: L('Histamin R', 'Histamine R'), spoiler: true },
    { key: 'wirkung', label: L('Wirkung', 'Effect'), spoiler: true },
    { key: 'pollen', label: L('Pollen unterwegs', 'Pollen flying'), spoiler: true },
    { key: 'befund', label: L('Quaddeln', 'Wheals'), spoiler: true },
    { key: 'urteil', label: L('Urteil', 'Judgement'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'erst', label: L('Erster Kontakt', 'First contact'), values: { mode: 'kontakt', k: 1, s: 0 } },
    { id: 'ige', label: L('IgE auf Mastzellen', 'IgE on mast cells'), values: { mode: 'kontakt', k: 1, s: 3 } },
    { id: 'zweit', label: L('Zweiter Kontakt: Niesen', 'Second contact: sneezing'), values: { mode: 'kontakt', k: 2, s: 3 } },
    { id: 'histamin', label: L('Histamin wird frei', 'Histamine is released'), values: { mode: 'mast', b: 3, e: 1, block: false } },
    { id: 'ohneige', label: L('Ohne IgE', 'Without IgE'), values: { mode: 'mast', b: 3, e: 0, block: false } },
    { id: 'blocker', label: L('Mit Blocker', 'With blocker'), values: { mode: 'mast', b: 3, e: 1, block: true } },
    { id: 'birkenzeit', label: L('April: Birke', 'April: birch'), values: { mode: 'pollen', m: 4, wetter: 'trocken', fall: 2, tip: '' } },
    { id: 'graeserzeit', label: L('Juni bei Regen', 'June in the rain'), values: { mode: 'pollen', m: 6, wetter: 'regen', fall: 1, tip: '' } },
    { id: 'testA', label: L('Test: Person A', 'Test: person A'), values: { mode: 'test', person: 1, d: ALL_DROPS, u: '' } },
    { id: 'testD', label: L('Test: Person D', 'Test: person D'), values: { mode: 'test', person: 4, d: ALL_DROPS, u: '' } },
    { id: 'notfall', label: L('Notfall: Zeichen', 'Emergency: signs'), values: { mode: 'notfall', art: 'story', n: 1 } },
    { id: 'ordnen', label: L('Notfall: ordnen', 'Emergency: order'), values: { mode: 'notfall', art: 'ordnen', o: '' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    /** gezogenes Pollenkorn */
    let drag: { x: number; y: number } | null = null;
    const lang = () => (ctx.lang === 'en' ? 'en' : 'de');

    const setContact = (k: number, s: number) => {
      ctx.set({ k, s });
      ctx.announce(ctx.hidden ? `${s + 1}` : contactStep(k, s).title[lang()]);
    };
    const drop = (i: number) => {
      ctx.set({ d: withDrop(p.d, i) });
      ctx.announce(FIELD[FIELDS[i]!][lang()]);
    };
    const sortStep = (step: number) => {
      const o = order(p.o);
      if (o.includes(step) || o.length >= EMERGENCY_COUNT) return;
      o.push(step);
      ctx.set({ o: o.join('') });
      ctx.announce(`${o.length}: ${EMERGENCY[step - 1]!.title[lang()]}`);
    };

    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      reset() {
        drag = null;
      },
      update(changed, source) {
        if (changed.has('mode') || changed.has('k') || changed.has('s')) drag = null;
        if (source !== 'input') return;
        if (changed.has('person') && (p.d !== '' || p.u !== '')) ctx.set({ d: '', u: '' });
        if (changed.has('fall') && p.tip !== '') ctx.set({ tip: '' });
        if (changed.has('art') && p.o !== '') ctx.set({ o: '' });
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('k-')) setContact(Number(k), 0);
        else if (id.startsWith('s-')) setContact(p.k, Number(k));
        else if (id === 'drop') setContact(p.k, 1);
        else if (id.startsWith('blk-')) ctx.set({ block: k === '1' });
        else if (id.startsWith('m-')) ctx.set({ m: Number(k) });
        else if (id.startsWith('w-')) ctx.set({ wetter: k === 'regen' ? 'regen' : 'trocken' });
        else if (id.startsWith('f-')) ctx.set({ fall: Number(k), tip: '' });
        else if (id.startsWith('tip-')) ctx.set({ tip: k });
        else if (id.startsWith('drop-')) drop(Number(k));
        else if (id.startsWith('p-')) ctx.set({ person: Number(k), d: '', u: '' });
        else if (id.startsWith('u-')) ctx.set({ u: k });
        else if (id.startsWith('n-')) ctx.set({ n: Number(k) });
        else if (id === 'o-neu') ctx.set({ o: '' });
        else if (id.startsWith('o-')) sortStep(Number(k));
      },
      action(id) {
        if (id === 'step') {
          if (p.mode === 'kontakt') {
            if (p.s >= CONTACT_STEPS - 1) setContact(p.k >= 3 ? 1 : p.k + 1, 0);
            else setContact(p.k, p.s + 1);
          } else {
            const n = (p.n % EMERGENCY_COUNT) + 1;
            ctx.set({ n });
            ctx.announce(ctx.hidden ? `${n}` : EMERGENCY[n - 1]!.title[lang()]);
          }
        } else if (id === 'all') ctx.set({ d: ALL_DROPS });
      },
      readouts(mode) {
        const l = lang();
        const n = (x: number) => ctx.fmt.num(x, 2);
        ctx.readout(
          'schritt',
          mode === 'kontakt' ? `${contactStep(p.k, p.s).title[l]}${symptoms(p.k, p.s) ? (l === 'de' ? ' (mit Beschwerden)' : ' (with symptoms)') : ''}` : mode === 'notfall' && p.art === 'story' ? EMERGENCY[p.n - 1]!.title[l] : null,
        );
        ctx.readout('frei', mode === 'mast' ? n(reaction(p.b, p.e)) : null);
        ctx.readout('wirkung', mode === 'mast' ? n(effect(p.b, p.e, p.block)) : null);
        const flying = PLANTS.filter((x: Plant) => level(x, p.m) > 0).map((x) => PLANT[x].short[l]);
        ctx.readout('pollen', mode === 'pollen' ? `${MONTH[p.m - 1]![l]}: ${flying.join(', ') || (l === 'de' ? 'keine der vier Gruppen' : 'none of the four groups')}` : null);
        const wheals = FIELDS.filter((f, i) => dropped(p.d, i) && person(p.person).positive.includes(f)).map((f) => FIELD[f][l]);
        ctx.readout('befund', mode === 'test' ? wheals.join(', ') || (l === 'de' ? 'keine' : 'none') : null);
        const u = p.u === 'a' || p.u === 'n' || p.u === 'x' ? p.u : null;
        ctx.readout('urteil', mode === 'test' && complete(p.d) && u ? VERDICT[u].name[l] : null);
      },
      draw(v, r, mode) {
        if (mode === 'kontakt')
          drawContact(v, r, {
            k: p.k,
            s: p.s,
            drag,
            move: (x, y) => (drag = { x, y }),
            drop: (on) => {
              drag = null;
              if (on) setContact(p.k, 1);
            },
          });
        else if (mode === 'mast') drawMast(v, r, { b: p.b, e: p.e, block: p.block, setB: (b) => ctx.set({ b }) });
        else if (mode === 'pollen') drawCalendar(v, r, { m: p.m, rain: p.wetter === 'regen', fall: p.fall, tip: p.tip, setMonth: (m) => ctx.set({ m }) });
        else if (mode === 'test') drawTest(v, r, { person: p.person, d: p.d, u: p.u });
        else drawEmergency(v, r, { s: p.n, sort: p.art === 'ordnen', o: p.o });
      },
    });
  },
});
