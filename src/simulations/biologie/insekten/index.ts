import { defineSimulation } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT } from '../../../sim-core/bio';
import { AGE_MAX, ANIMALS, answer, bodyLength, D_AIR, D_WATER, DAYS, DEPTH_MAX, diffusionTime, EATERS, EYES, FLYERS, job, moults, nextEmpty, nextOpen, ORDER_OF, PARTS, pixels, SYSTEMS, WAY_MAX, withAnswer, type Eater, type Eye, type Flyer, type Order, type Part, type Species, type System } from './model';
import { ANIMAL_NAMES, JOB_NAMES, PART_NAMES, SPECIES_NAMES, SYSTEM_NAMES } from './names';
import { drawBody, drawFlight, drawGrowth, drawMouth, drawOrders, drawTongues, figurePhoto } from './scene-aussen';
import { drawCastes, drawEye, drawInside, drawWay, drawWork } from './scene-innen';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const MOVING = ['mund', 'flug', 'innen', 'luft', 'arbeit'];
const PHOTOS = [...ANIMALS, 'tagpfauenauge-eier', 'tagpfauenauge-raupe', 'tagpfauenauge-puppe', 'heuschrecke-larve', 'bienenkoenigin', 'bienenwabe', 'facettenauge', 'sonnenblume'];

/**
 * Insekten: Körperbau, Ordnungen, Verwandlung, Mundwerkzeuge, Rüssellänge, Fliegen, Innenbau,
 * Tracheen und Körpergröße, Facettenauge, Bienenstaat, Aufgaben.
 * Bestimmungsschlüssel: `bestimmen`; Bestäubung: `bluetenpflanzen`; Verhalten: `verhalten`.
 */
export default defineSimulation({
  id: 'insekten',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  animated: true,
  animatedIf: (v) => MOVING.includes(String(v.mode)),
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'koerper', label: L('Körperbau', 'Body plan') },
        { value: 'ordnen', label: L('Welche Ordnung?', 'Which order?') },
        { value: 'wandel', label: L('Verwandlung', 'Metamorphosis') },
        { value: 'mund', label: L('Mundwerkzeuge', 'Mouthparts') },
        { value: 'ruessel', label: L('Wer kommt an den Nektar?', 'Who reaches the nectar?') },
        { value: 'flug', label: L('Fliegen', 'Flying') },
        { value: 'innen', label: L('Blick ins Innere', 'A look inside') },
        { value: 'luft', label: L('Warum sind Insekten klein?', 'Why are insects small?') },
        { value: 'auge', label: L('Facettenauge', 'Compound eye') },
        { value: 'arbeit', label: L('Ein Bienenleben', 'A bee’s life') },
        { value: 'volk', label: L('Königin, Arbeiterin, Drohn', 'Queen, worker, drone') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'koerper',
    },
    { key: 'teil', type: 'choice', label: L('Körperteil', 'Part of the body'), options: PARTS.map((k) => ({ value: k, label: PART_NAMES[k] })), default: 'brust', visibleIf: is('koerper') },
    { key: 'zug', type: 'number', label: L('Abschnitte auseinanderziehen', 'Pull the sections apart'), unit: '%', min: 0, max: 100, step: 5, default: 40, visibleIf: is('koerper') },
    { key: 'tier', type: 'number', label: L('Tier', 'Animal'), min: 1, max: ANIMALS.length, step: 1, default: 1, visibleIf: is('ordnen') },
    { key: 'zu', type: 'text', label: L('Zuordnung', 'assignment'), default: '', maxLength: ANIMALS.length, control: false },
    { key: 'art', type: 'choice', label: L('Insekt', 'Insect'), options: (['falter', 'schrecke'] as const).map((k) => ({ value: k, label: SPECIES_NAMES[k] })), default: 'falter', visibleIf: is('wandel') },
    { key: 'tag', type: 'number', label: L('Tag', 'Day'), min: 0, max: DAYS, step: 1, default: 18, visibleIf: is('wandel') },
    { key: 'mund', type: 'choice', label: L('Insekt', 'Insect'), options: EATERS.map((k) => ({ value: k, label: ANIMAL_NAMES[k] })), default: 'heuschrecke', visibleIf: is('mund') },
    { key: 'tiefe', type: 'number', label: L('Tiefe des Nektars', 'Depth of the nectar'), unit: 'mm', min: 1, max: DEPTH_MAX, step: 1, default: 8, visibleIf: is('ruessel') },
    { key: 'flieger', type: 'choice', label: L('Insekt', 'Insect'), options: FLYERS.map((k) => ({ value: k, label: ANIMAL_NAMES[k] })), default: 'honigbiene', visibleIf: is('flug') },
    { key: 'system', type: 'choice', label: L('Organe', 'Organs'), options: SYSTEMS.map((k) => ({ value: k, label: SYSTEM_NAMES[k] })), default: 'tracheen', visibleIf: is('innen') },
    { key: 'weg', type: 'number', label: L('Weg des Sauerstoffs', 'Distance for oxygen'), unit: 'mm', min: 0.5, max: WAY_MAX, step: 0.5, default: 5, visibleIf: is('luft') },
    { key: 'auge', type: 'choice', label: L('Auge', 'Eye'), options: EYES.map((k) => ({ value: k, label: ANIMAL_NAMES[k] })), default: 'honigbiene', visibleIf: is('auge') },
    { key: 'd', type: 'number', label: L('Abstand zur Blüte', 'Distance to the flower'), unit: 'cm', min: 10, max: 200, step: 5, default: 30, visibleIf: is('auge') },
    { key: 'alter', type: 'number', label: L('Alter in Tagen', 'Age in days'), min: 1, max: AGE_MAX, step: 1, default: 7, visibleIf: is('arbeit') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'weiter', label: L('Nächstes Tier', 'Next animal'), primary: true, visibleIf: is('ordnen') },
    { id: 'neu', label: L('Von vorn', 'Start again'), visibleIf: is('ordnen') },
    { id: 'woche', label: L('Eine Woche weiter', 'One week on'), primary: true, visibleIf: is('wandel') },
    { id: 'aelter', label: L('Drei Tage älter', 'Three days older'), primary: true, visibleIf: is('arbeit') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'koerper'
      ? L('Tippe die Schilder am Foto an und ziehe die Abschnitte auseinander.', 'Tap the labels on the photo and pull the sections apart.')
      : v.mode === 'ordnen'
        ? L('Lies die Merkmale und tippe die passende Gruppe an.', 'Read the features and tap the right group.')
        : v.mode === 'wandel'
          ? L('Ziehe im Diagramm durch die Tage und vergleiche beide Insekten.', 'Drag through the days in the diagram and compare both insects.')
          : v.mode === 'ruessel'
            ? L('Ziehe den Nektar nach oben oder unten.', 'Drag the nectar up or down.')
            : v.mode === 'luft'
              ? L('Ziehe im Diagramm den Weg des Sauerstoffs.', 'Drag the distance for oxygen in the diagram.')
              : v.mode === 'auge'
                ? L('Ändere den Abstand und wechsle das Auge.', 'Change the distance and switch the eye.')
                : v.mode === 'arbeit'
                  ? L('Ziehe im Diagramm das Alter der Biene.', 'Drag the age of the bee in the diagram.')
                  : v.mode === 'volk'
                    ? L('Vergleiche Lebensdauer, Aufgabe und Entwicklung.', 'Compare life span, task and development.')
                    : v.mode === 'ueben'
                      ? QUIZ_HINT
                      : L('Tippe die Knöpfe nacheinander an und vergleiche.', 'Tap the buttons one after the other and compare.'),
  readouts: [
    { key: 'richtig', label: L('Richtig zugeordnet', 'Assigned correctly'), spoiler: true },
    { key: 'laenge', label: L('Körperlänge', 'Body length'), spoiler: true },
    { key: 'haut', label: L('Häutungen', 'Moults'), spoiler: true },
    { key: 'luft', label: L('Zeit in Luft', 'Time in air'), spoiler: true },
    { key: 'wasser', label: L('Zeit in Wasser', 'Time in water'), spoiler: true },
    { key: 'punkteBild', label: L('Bildpunkte quer', 'Picture points across'), spoiler: true },
    { key: 'arbeit', label: L('Aufgabe', 'Task'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'start', label: L('Die Honigbiene', 'The honeybee'), values: { mode: 'koerper', teil: 'brust', zug: 40 } },
    { id: 'spinne', label: L('Ist die Spinne ein Insekt?', 'Is the spider an insect?'), values: { mode: 'ordnen', tier: 7 } },
    { id: 'raupe', label: L('Die Raupe wächst', 'The caterpillar grows'), values: { mode: 'wandel', art: 'falter', tag: 22 } },
    { id: 'puppe', label: L('In der Puppe', 'Inside the pupa'), values: { mode: 'wandel', art: 'falter', tag: 35 } },
    { id: 'schrecke', label: L('Ohne Puppe: Grashüpfer', 'Without a pupa: grasshopper'), values: { mode: 'wandel', art: 'schrecke', tag: 30 } },
    { id: 'stechen', label: L('Die Mücke sticht', 'The mosquito bites'), values: { mode: 'mund', mund: 'stechmuecke' } },
    { id: 'tief', label: L('Tiefe Blüte', 'Deep flower'), values: { mode: 'ruessel', tiefe: 14 } },
    { id: 'muecke', label: L('Warum die Mücke summt', 'Why the mosquito hums'), values: { mode: 'flug', flieger: 'stechmuecke' } },
    { id: 'herz', label: L('Offener Kreislauf', 'Open circulation'), values: { mode: 'innen', system: 'kreislauf' } },
    { id: 'gross', label: L('20 mm Weg für Sauerstoff', '20 mm for oxygen'), values: { mode: 'luft', weg: 20 } },
    { id: 'sehen', label: L('Blüte mit Bienenaugen', 'A flower through bee eyes'), values: { mode: 'auge', auge: 'honigbiene', d: 50 } },
    { id: 'sammeln', label: L('Die Sammlerin', 'The forager'), values: { mode: 'arbeit', alter: 25 } },
    { id: 'volk', label: L('Drei Bienen im Vergleich', 'Three bees compared'), values: { mode: 'volk' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const num = (x: number, d = 0) => ctx.fmt.num(x, d);
    const time = (s: number) => (s < 90 ? `${num(s, s < 1 ? 3 : 1)} s` : s < 5400 ? `${num(s / 60)} min` : `${num(s / 3600, 1)} h`);
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => figurePhoto(v, r, f.pics),
      moving: (mode) => MOVING.includes(mode),
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('zu-')) {
          const i = p.tier - 1;
          ctx.set({ zu: withAnswer(p.zu, i, k as Order) });
          if (!ctx.hidden) ctx.announce(ctx.t(answer(p.zu, i) === ORDER_OF[ANIMALS[i]!] ? 'sayRight' : 'sayWrong'));
        } else if (id.startsWith('tier-')) ctx.set({ tier: Number(k) });
        else if (id.startsWith('teil-')) ctx.set({ teil: k as Part });
        else if (id.startsWith('art-')) ctx.set({ art: k as Species });
        else if (id.startsWith('mund-')) ctx.set({ mund: k as Eater });
        else if (id.startsWith('flug-')) ctx.set({ flieger: k as Flyer });
        else if (id.startsWith('system-')) ctx.set({ system: k as System });
        else if (id.startsWith('auge-')) ctx.set({ auge: k as Eye });
      },
      readouts(mode) {
        const s = p.art as Species;
        ctx.readout('richtig', mode === 'ordnen' ? ctx.t('ofTwelve').replace('#', String(ANIMALS.filter((a, i) => answer(p.zu, i) === ORDER_OF[a]).length)) : null);
        ctx.readout('laenge', mode === 'wandel' ? `${num(bodyLength(s, p.tag))} mm` : null);
        ctx.readout('haut', mode === 'wandel' ? num(moults(s, p.tag)) : null);
        ctx.readout('luft', mode === 'luft' ? time(diffusionTime(p.weg, D_AIR)) : null);
        ctx.readout('wasser', mode === 'luft' ? time(diffusionTime(p.weg, D_WATER)) : null);
        ctx.readout('punkteBild', mode === 'auge' ? num(pixels(p.auge as Eye, p.d)) : null);
        ctx.readout('arbeit', mode === 'arbeit' ? JOB_NAMES[job(p.alter)][ctx.lang === 'en' ? 'en' : 'de'] : null);
      },
      action(id) {
        if (id === 'weiter') {
          const i = p.tier - 1;
          const j = ctx.hidden ? nextEmpty(p.zu, i) : nextOpen(p.zu, i);
          ctx.set({ tier: (j === i ? (i + 1) % ANIMALS.length : j) + 1 });
        } else if (id === 'neu') ctx.set({ zu: '', tier: 1 });
        else if (id === 'woche') ctx.set({ tag: p.tag >= DAYS ? 0 : Math.min(DAYS, p.tag + 7) });
        else if (id === 'aelter') ctx.set({ alter: p.alter >= AGE_MAX ? 1 : Math.min(AGE_MAX, p.alter + 3) });
      },
      draw(v, r, mode) {
        if (mode === 'koerper') drawBody(v, r, p.teil as Part, p.zug / 100);
        else if (mode === 'ordnen') drawOrders(v, r, p.tier - 1, p.zu);
        else if (mode === 'wandel') drawGrowth(v, r, p.art as Species, p.tag, (tag) => ctx.set({ tag }));
        else if (mode === 'mund') drawMouth(v, r, p.mund as Eater);
        else if (mode === 'ruessel') drawTongues(v, r, p.tiefe, (tiefe) => ctx.set({ tiefe }));
        else if (mode === 'flug') drawFlight(v, r, p.flieger as Flyer);
        else if (mode === 'innen') drawInside(v, r, p.system as System);
        else if (mode === 'luft') drawWay(v, r, p.weg, (weg) => ctx.set({ weg }));
        else if (mode === 'auge') drawEye(v, r, p.auge as Eye, p.d);
        else if (mode === 'arbeit') drawWork(v, r, p.alter, (alter) => ctx.set({ alter }));
        else drawCastes(v, r);
      },
    });
  },
});
