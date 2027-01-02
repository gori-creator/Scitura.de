import { defineSimulation } from '../../../sim-core';
import { bioStage, drawSorter, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, sortNext, sortRight, T, withSortAnswer } from '../../../sim-core/bio';
import { ANIMALS, CATCH, CLASSES, classOf, counts, DAYS, DEPTH, index, lake, light, river, sight } from './model';
import { DWELLERS, HABITATS, SITES } from './names';
import { drawCatch, drawLake, drawNutrients, drawRiver, drawSalt, drawTaskPic } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const PHOTOS = [...ANIMALS, 'kescher', 'secchi-scheibe', 'algenbluete', 'kieselalgen', 'wasserlinsen', 'hecht', 'schilf', 'wasserfloh', 'karpfen', 'forelle', 'seerose', 'qualle', 'seestern', 'miesmuschel'];
const ONES = '1'.repeat(10);

/**
 * Bach und See: Kescherprobe mit Zeigertieren, Schichtung des Sees im Jahr, Nährstoffe und
 * Sichttiefe, Selbstreinigung, Salz und Licht, Lebensräume, Aufgaben.
 * Nahrungsnetz im See: `nahrungsnetz`; Vögel und Fische am See: `oekologische-nische`.
 */
export default defineSimulation({
  id: 'gewaesser',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  animated: true,
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'guete', label: L('Kescherprobe', 'Net sample') },
        { value: 'see', label: L('See im Jahr', 'Lake through the year') },
        { value: 'naehr', label: L('Nährstoffe und Sicht', 'Nutrients and visibility') },
        { value: 'fluss', label: L('Selbstreinigung', 'Self-purification') },
        { value: 'meer', label: L('Süß oder salzig', 'Fresh or salty') },
        { value: 'ort', label: L('Bach, See oder Meer', 'Stream, lake or sea') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'guete',
    },
    { key: 'ort', type: 'choice', label: L('Stelle', 'Place'), options: SITES.map((s, i) => ({ value: String(i + 1), label: s })), default: '1', visibleIf: is('guete') },
    { key: 'fang', type: 'text', label: L('gezählte Tiere', 'counted animals'), default: '', maxLength: 10, control: false },
    { key: 'mon', type: 'number', label: L('Monat', 'Month'), min: 1, max: 12, step: 1, default: 7, visibleIf: is('see') },
    { key: 'wind', type: 'number', label: L('Wind', 'Wind'), unit: 'm/s', min: 0, max: 10, step: 1, default: 4, visibleIf: is('see') },
    { key: 'z', type: 'number', label: L('Messtiefe', 'Depth'), unit: 'm', min: 0, max: DEPTH, step: 1, default: 15, control: false },
    { key: 'p', type: 'number', label: L('Phosphor', 'Phosphorus'), unit: 'µg/L', min: 5, max: 100, step: 5, default: 10, visibleIf: is('naehr') },
    { key: 'zs', type: 'number', label: L('Tiefe der Scheibe', 'Depth of the disc'), unit: 'm', min: 0, max: 12, step: 0.25, default: 2, control: false },
    { key: 'l', type: 'number', label: L('Abwasser', 'Waste water'), min: 0, max: 40, step: 2, default: 20, visibleIf: is('fluss') },
    { key: 'x', type: 'number', label: L('Fließzeit', 'Time of flow'), min: 0, max: DAYS, step: 0.25, default: 0, control: false },
    { key: 'weit', type: 'number', label: L('gemessen bis', 'measured up to'), min: 0, max: DAYS, step: 0.25, default: 0, control: false },
    { key: 's', type: 'number', label: L('Salz', 'Salt'), unit: 'g/kg', min: 0, max: 40, step: 1, default: 35, visibleIf: is('meer') },
    { key: 't2', type: 'number', label: L('Tiefe', 'Depth'), unit: 'm', min: 0, max: 50, step: 1, default: 10, control: false },
    { key: 'i', type: 'number', label: L('Lebewesen', 'living thing'), min: 0, max: DWELLERS.length - 1, step: 1, default: 0, control: false },
    { key: 'zu', type: 'text', label: L('Zuordnung', 'sorting'), default: '', maxLength: DWELLERS.length, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'alle', label: L('Alle Tiere zählen', 'Count all animals'), primary: true, visibleIf: is('guete') },
    { id: 'leer', label: L('Neu zählen', 'Count again'), visibleIf: is('guete') },
    { id: 'naechstes', label: L('Nächstes Lebewesen', 'Next living thing'), primary: true, visibleIf: is('ort') },
    { id: 'zurueck', label: L('Von vorn', 'Start again'), visibleIf: is('ort', 'fluss') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'guete'
      ? L('Tippe die Tiere an und zähle sie. Wechsle dann die Stelle.', 'Tap the animals to count them. Then change the place.')
      : v.mode === 'see'
        ? L('Ändere Monat und Wind und ziehe den Fühler in die Tiefe.', 'Change month and wind and pull the sensor down.')
        : v.mode === 'naehr'
          ? L('Lass die Scheibe hinab, bis sie verschwindet. Erhöhe dann den Phosphor.', 'Lower the disc until it vanishes. Then increase the phosphorus.')
          : v.mode === 'fluss'
            ? L('Ziehe das Boot flussabwärts und miss den Sauerstoff.', 'Drag the boat downstream and measure the oxygen.')
            : v.mode === 'meer'
              ? L('Gib Salz dazu und beobachte die Messspindel. Ziehe rechts in die Tiefe.', 'Add salt and watch the hydrometer. Drag on the right to go deeper.')
              : v.mode === 'ort'
                ? L('Lies den Hinweis und wähle den Lebensraum.', 'Read the hint and choose the habitat.')
                : QUIZ_HINT,
  readouts: [
    { key: 'index', label: L('Güteindex', 'Quality index'), spoiler: true },
    { key: 'klasse', label: L('Güteklasse', 'Quality class'), spoiler: true },
    { key: 'temp', label: L('Temperatur', 'Temperature'), spoiler: true },
    { key: 'o2', label: L('Sauerstoff', 'Oxygen'), spoiler: true },
    { key: 'sicht', label: L('Sichttiefe', 'Visibility'), spoiler: true },
    { key: 'hell', label: L('Licht im klaren Ozean', 'Light in the clear ocean'), spoiler: true },
    { key: 'richtig', label: L('Richtig zugeordnet', 'Sorted correctly'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'bach', label: L('Sauberer Waldbach', 'Clean forest stream'), values: { mode: 'guete', ort: '1', fang: ONES } },
    { id: 'abfluss', label: L('Unter dem Abfluss', 'Below the outflow'), values: { mode: 'guete', ort: '3', fang: ONES } },
    { id: 'sommer', label: L('See im Juli', 'Lake in July'), values: { mode: 'see', mon: 7, wind: 4, z: 15 } },
    { id: 'herbst', label: L('Herbststurm', 'Autumn storm'), values: { mode: 'see', mon: 11, wind: 9, z: 15 } },
    { id: 'eis', label: L('Unter dem Eis', 'Under the ice'), values: { mode: 'see', mon: 1, wind: 4, z: 15 } },
    { id: 'klar', label: L('Klarer See', 'Clear lake'), values: { mode: 'naehr', p: 5, zs: 7 } },
    { id: 'gruen', label: L('Algenblüte', 'Algal bloom'), values: { mode: 'naehr', p: 90, zs: 1 } },
    { id: 'viel', label: L('Zu viel Abwasser', 'Too much waste water'), values: { mode: 'fluss', l: 36, x: 2, weit: DAYS } },
    { id: 'ozean', label: L('Meerwasser', 'Sea water'), values: { mode: 'meer', s: 35, t2: 10 } },
    { id: 'ort', label: L('Wer lebt wo?', 'Who lives where?'), values: { mode: 'ort', i: 0, zu: '' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const num = (x: number, d = 0) => ctx.fmt.num(x, d);
    const site = () => Number(p.ort) - 1;
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => drawTaskPic(v, r, f.pics),
      moving: (mode) => mode !== 'ort',
      update(changed, source) {
        if (source !== 'input') return;
        if (changed.has('ort') && p.fang) ctx.set({ fang: '' });
        if (changed.has('x') && p.x > p.weit) ctx.set({ weit: p.x });
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('ort-')) ctx.set({ ort: k, fang: '' });
        else if (id.startsWith('tier-')) {
          const a = CATCH[site()]!.map((_, i) => (p.fang[i] === '1' ? '1' : '0'));
          a[Number(k)] = a[Number(k)] === '1' ? '0' : '1';
          ctx.set({ fang: a.join('').replace(/0+$/, '') });
        } else if (id.startsWith('zu-')) ctx.set({ zu: withSortAnswer(p.zu, p.i, k) });
        else if (id.startsWith('ding-')) ctx.set({ i: Number(k) - 1 });
      },
      readouts(mode) {
        const S = mode === 'guete' ? index(counts(site(), p.fang)) : null;
        ctx.readout('index', S ? num(S, 2) : null);
        ctx.readout('klasse', S ? CLASSES[classOf(S)]! : null);
        const here = lake(p.mon, p.wind, p.z);
        ctx.readout('temp', mode === 'see' ? `${num(here.t, 1)} °C` : null);
        ctx.readout('o2', mode === 'see' ? `${num(here.o2, 1)} mg/L` : mode === 'fluss' ? `${num(river(p.l, p.x), 1)} mg/L` : null);
        ctx.readout('sicht', mode === 'naehr' ? `${num(sight(p.p), 1)} m` : null);
        ctx.readout('hell', mode === 'meer' ? `${num(light('ozean', p.t2) * 100)} %` : null);
        ctx.readout('richtig', mode === 'ort' ? `${sortRight(DWELLERS, p.zu)} / ${DWELLERS.length}` : null);
      },
      action(id) {
        if (id === 'alle') ctx.set({ fang: ONES.slice(0, CATCH[site()]!.length) });
        else if (id === 'leer') ctx.set({ fang: '' });
        else if (id === 'naechstes') ctx.set({ i: sortNext(DWELLERS, p.zu, p.i, ctx.hidden) });
        else if (id === 'zurueck') ctx.set(p.mode === 'fluss' ? { x: 0, weit: 0 } : { zu: '', i: 0 });
      },
      draw(v, r, mode) {
        if (mode === 'guete') drawCatch(v, r, site(), p.fang);
        else if (mode === 'see') drawLake(v, r, p.mon, p.wind, p.z, (x) => ctx.set(x));
        else if (mode === 'naehr') drawNutrients(v, r, p.p, p.zs, (x) => ctx.set(x));
        else if (mode === 'fluss')
          drawRiver(v, r, p.l, p.x, Math.max(p.weit, p.x), (x) => ctx.set(x.x === undefined ? x : { ...x, weit: Math.max(p.weit, x.x) }));
        else if (mode === 'meer') drawSalt(v, r, p.s, p.t2, (x) => ctx.set(x));
        else {
          const groups = HABITATS.map((h, i) => ({ ...h, color: [v.th.series[2]!, v.th.series[4]!, v.th.series[0]!][i]! }));
          drawSorter(v, r, DWELLERS, groups, p.i, p.zu, {
            all: T(v, 'Alle Lebewesen', 'All living things'),
            right: T(v, `${sortRight(DWELLERS, p.zu)} von ${DWELLERS.length} richtig`, `${sortRight(DWELLERS, p.zu)} of ${DWELLERS.length} correct`),
            ok: T(v, '✓ Passt.', '✓ Correct.'),
            no: T(v, 'Passt nicht. Denke an Strömung und Salz.', 'Does not fit. Think of current and salt.'),
            think: T(v, 'Gemerkt. Begründe deine Wahl.', 'Noted. Give reasons for your choice.'),
          });
        }
      },
    });
  },
});
