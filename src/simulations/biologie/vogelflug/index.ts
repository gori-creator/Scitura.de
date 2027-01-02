import { defineSimulation } from '../../../sim-core';
import { bioStage, drawSorter, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, sortNext, sortRight, T, withSortAnswer } from '../../../sim-core/bio';
import { AREA_KEYS, AREAS, flight, GAPS, GLIDERS, lift, liftOff, STALL, stiffness, STYLES, T_MAX, type Area, type Glider, type Style } from './model';
import { AREA_NAMES, BIRDS, FEATHER_NAMES, GLIDER_NAMES, STYLE_NAMES, WAYS, type Feather } from './names';
import { drawBones, drawFeather, drawGlide, drawStyles, drawTaskPic, drawWind } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const PHOTOS = ['albatros', 'bussard-segelnd', 'daunenfeder', 'kolibri', 'mauersegler', 'schwungfeder', 'taube-flug', 'vogelknochen', 'vogelskelett', 'pinguin', 'strauss', 'storch'];

/**
 * Vögel und Fliegen: Federn unter der Lupe, Flügel im Wind, Gleiten und Segeln,
 * Flugarten, hohle Knochen, Flügelformen, Aufgaben.
 * Strömung am Tragflügel genauer: `stroemung`; Vogel als Wirbeltier: `wirbeltiere`.
 */
export default defineSimulation({
  id: 'vogelflug',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  animated: true,
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'feder', label: L('Federn', 'Feathers') },
        { value: 'wind', label: L('Flügel im Wind', 'Wing in the wind') },
        { value: 'gleiten', label: L('Gleiten und Segeln', 'Gliding and soaring') },
        { value: 'schlag', label: L('Flugarten', 'Ways of flying') },
        { value: 'knochen', label: L('Skelett und Knochen', 'Skeleton and bones') },
        { value: 'form', label: L('Flügelformen', 'Wing shapes') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'feder',
    },
    { key: 'art', type: 'choice', label: L('Feder', 'Feather'), options: (['schwung', 'daune'] as const).map((k) => ({ value: k, label: FEATHER_NAMES[k] })), default: 'schwung', visibleIf: is('feder') },
    { key: 'riss', type: 'number', label: L('offene Lücken', 'open gaps'), min: 0, max: GAPS, step: 1, default: 4, control: false },
    { key: 'v', type: 'number', label: L('Wind', 'Wind'), unit: 'm/s', min: 0, max: 20, step: 1, default: 6, visibleIf: is('wind') },
    { key: 'w', type: 'number', label: L('Anstellwinkel', 'Angle of the wing'), unit: '°', min: 0, max: 20, step: 1, default: 6, visibleIf: is('wind') },
    { key: 'a', type: 'choice', label: L('Flügelfläche', 'Wing area'), options: AREA_KEYS.map((k) => ({ value: k, label: AREA_NAMES[k] })), default: 'normal', visibleIf: is('wind') },
    { key: 'vogel', type: 'choice', label: L('Vogel', 'Bird'), options: GLIDERS.map((k) => ({ value: k, label: GLIDER_NAMES[k] })), default: 'bussard', visibleIf: is('gleiten') },
    { key: 'h', type: 'number', label: L('Starthöhe', 'Starting height'), unit: 'm', min: 20, max: 100, step: 10, default: 100, visibleIf: is('gleiten') },
    { key: 'auf', type: 'number', label: L('Aufwind', 'Rising air'), unit: 'm/s', min: 0, max: 3, step: 0.5, default: 0, visibleIf: is('gleiten') },
    { key: 't', type: 'number', label: L('Zeit', 'time'), unit: 's', min: 0, max: T_MAX, step: 1, default: 0, control: false },
    { key: 'flug', type: 'choice', label: L('Flugart', 'Way of flying'), options: STYLES.map((k) => ({ value: k, label: STYLE_NAMES[k] })), default: 'schlagen', visibleIf: is('schlag') },
    { key: 'bild', type: 'choice', label: L('Foto', 'Photo'), options: [{ value: 'skelett', label: L('Skelett', 'Skeleton') }, { value: 'knochen', label: L('Knochen innen', 'Inside a bone') }], default: 'knochen', visibleIf: is('knochen') },
    { key: 'q', type: 'number', label: L('Hohlraum', 'Hollow part'), min: 0, max: 0.8, step: 0.05, default: 0.6, visibleIf: is('knochen') },
    { key: 'last', type: 'number', label: L('Gewicht', 'Weight'), min: 0, max: 5, step: 1, default: 4, visibleIf: is('knochen') },
    { key: 'i', type: 'number', label: L('Vogel', 'bird'), min: 0, max: BIRDS.length - 1, step: 1, default: 0, control: false },
    { key: 'zu', type: 'text', label: L('Zuordnung', 'sorting'), default: '', maxLength: BIRDS.length, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'riss', label: L('Fahne aufreißen', 'Tear the vane open'), primary: true, visibleIf: (v) => v.mode === 'feder' && v.art === 'schwung' },
    { id: 'los', label: L('Loslassen', 'Let go'), primary: true, visibleIf: is('gleiten') },
    { id: 'naechster', label: L('Nächster Vogel', 'Next bird'), primary: true, visibleIf: is('form') },
    { id: 'zurueck', label: L('Von vorn', 'Start again'), visibleIf: is('gleiten', 'form') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'feder'
      ? L('Reiße die Fahne auf und streiche sie von unten nach oben glatt.', 'Tear the vane open and stroke it smooth from bottom to top.')
      : v.mode === 'wind'
        ? L('Stelle Wind und Winkel ein, bis der Bussard abhebt.', 'Set wind and angle until the buzzard lifts off.')
        : v.mode === 'gleiten'
          ? L('Lass den Vogel los. Versuche es danach mit Aufwind.', 'Let the bird go. Then try it with rising air.')
          : v.mode === 'schlag'
            ? L('Tippe die Flugarten an und vergleiche die Flügelschläge.', 'Tap the ways of flying and compare the wingbeats.')
            : v.mode === 'knochen'
              ? L('Vergrößere den Hohlraum und hänge mehr Gewicht an.', 'Make the hollow part larger and hang on more weight.')
              : v.mode === 'form'
                ? L('Sieh dir die Flügel an und ordne zu, wie der Vogel lebt.', 'Look at the wings and choose how the bird lives.')
                : QUIZ_HINT,
  readouts: [
    { key: 'auftrieb', label: L('Auftrieb', 'Lift'), spoiler: true },
    { key: 'ab', label: L('Hebt ab bei', 'Lifts off at'), spoiler: true },
    { key: 'hoehe', label: L('Höhe', 'Height'), spoiler: true },
    { key: 'weg', label: L('Strecke', 'Distance'), spoiler: true },
    { key: 'steif', label: L('Rohr steifer als Stab', 'Tube stiffer than rod'), spoiler: true },
    { key: 'richtig', label: L('Richtig zugeordnet', 'Sorted correctly'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'riss', label: L('Aufgerissene Fahne', 'Torn vane'), values: { mode: 'feder', art: 'schwung', riss: GAPS } },
    { id: 'daune', label: L('Daune', 'Down feather'), values: { mode: 'feder', art: 'daune' } },
    { id: 'hebt', label: L('Der Bussard hebt ab', 'The buzzard lifts off'), values: { mode: 'wind', v: 11, w: 6, a: 'normal' } },
    { id: 'steil', label: L('Zu steil', 'Too steep'), values: { mode: 'wind', v: 9, w: 20, a: 'normal' } },
    { id: 'weit', label: L('Albatros gleitet weit', 'Albatross glides far'), values: { mode: 'gleiten', vogel: 'albatros', h: 100, auf: 0, t: 131 } },
    { id: 'thermik', label: L('Kreisen im Aufwind', 'Circling in rising air'), values: { mode: 'gleiten', vogel: 'bussard', h: 80, auf: 2, t: 120 } },
    { id: 'kolibri', label: L('Kolibri schwirrt', 'Hummingbird hovers'), values: { mode: 'schlag', flug: 'schwirren' } },
    { id: 'rohr', label: L('Hohler Knochen', 'Hollow bone'), values: { mode: 'knochen', bild: 'knochen', q: 0.8, last: 5 } },
    { id: 'skelett', label: L('Brustbeinkamm', 'Keel'), values: { mode: 'knochen', bild: 'skelett', q: 0.6, last: 4 } },
    { id: 'form', label: L('Flügel zuordnen', 'Sort the wings'), values: { mode: 'form', i: 0, zu: '' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const num = (x: number, d = 0) => ctx.fmt.num(x, d);
    /** Zeit läuft nach „Loslassen“, zehnmal schneller */
    let runs = false;
    let clock = 0;
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => drawTaskPic(v, r, f.pics),
      moving: (mode) => mode !== 'knochen' && mode !== 'form',
      tick(dt) {
        if (!runs || p.mode !== 'gleiten') return;
        clock += dt * 10;
        const t = Math.min(T_MAX, Math.round(clock));
        if (t !== p.t) ctx.set({ t });
        if (t >= T_MAX || flight(p.vogel as Glider, p.h, p.auf, t).landed) runs = false;
      },
      update(changed, source) {
        // neuer Versuch: Vogel zurück an den Start
        if (source === 'input' && (changed.has('vogel') || changed.has('h')) && p.t > 0) {
          runs = false;
          ctx.set({ t: 0 });
        }
        if (changed.has('mode')) runs = false;
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('feder-')) ctx.set({ art: k as Feather });
        else if (id.startsWith('vogel-')) {
          runs = false;
          ctx.set({ vogel: k as Glider, t: 0 });
        } else if (id.startsWith('art-')) ctx.set({ flug: k as Style });
        else if (id.startsWith('bild-')) ctx.set({ bild: k as 'skelett' });
        else if (id.startsWith('zu-')) ctx.set({ zu: withSortAnswer(p.zu, p.i, k) });
        else if (id.startsWith('ding-')) ctx.set({ i: Number(k) - 1 });
      },
      readouts(mode) {
        const A = AREAS[p.a as Area];
        ctx.readout('auftrieb', mode === 'wind' ? `${num(lift(p.v, p.w, A), 1)} N` : null);
        ctx.readout('ab', mode === 'wind' && p.w > 0 && p.w <= STALL ? `${num(liftOff(p.w, A), 1)} m/s` : null);
        const f = flight(p.vogel as Glider, p.h, p.auf, p.t);
        ctx.readout('hoehe', mode === 'gleiten' ? `${num(f.y)} m` : null);
        ctx.readout('weg', mode === 'gleiten' ? `${num(f.x)} m` : null);
        ctx.readout('steif', mode === 'knochen' ? `${num(stiffness(p.q), 1)}×` : null);
        ctx.readout('richtig', mode === 'form' ? `${sortRight(BIRDS, p.zu)} / ${BIRDS.length}` : null);
      },
      action(id) {
        if (id === 'riss') ctx.set({ riss: GAPS });
        else if (id === 'los') {
          const landed = flight(p.vogel as Glider, p.h, p.auf, p.t).landed || p.t >= T_MAX;
          clock = landed ? 0 : p.t;
          ctx.set({ t: Math.round(clock) });
          runs = true;
        } else if (id === 'naechster') ctx.set({ i: sortNext(BIRDS, p.zu, p.i, ctx.hidden) });
        else if (id === 'zurueck') {
          runs = false;
          if (p.mode === 'gleiten') ctx.set({ t: 0 });
          else ctx.set({ zu: '', i: 0 });
        }
      },
      draw(v, r, mode) {
        if (mode === 'feder') drawFeather(v, r, p.art as Feather, p.riss, (riss) => riss < p.riss && ctx.set({ riss }));
        else if (mode === 'wind') drawWind(v, r, p.v, p.w, p.a as Area, (x) => ctx.set(x));
        else if (mode === 'gleiten')
          drawGlide(v, r, p.vogel as Glider, p.h, p.auf, p.t, (x) => {
            if (x.t !== undefined) runs = false;
            ctx.set(x);
          });
        else if (mode === 'schlag') drawStyles(v, r, p.flug as Style);
        else if (mode === 'knochen') drawBones(v, r, p.bild as 'skelett', p.q, p.last, (x) => ctx.set(x));
        else {
          const groups = WAYS.map((w, i) => ({ ...w, color: v.th.series[i]! }));
          drawSorter(v, r, BIRDS, groups, p.i, p.zu, {
            all: T(v, 'Alle Vögel', 'All birds'),
            right: T(v, `${sortRight(BIRDS, p.zu)} von ${BIRDS.length} richtig`, `${sortRight(BIRDS, p.zu)} of ${BIRDS.length} correct`),
            ok: T(v, '✓ Passt.', '✓ Correct.'),
            no: T(v, 'Passt nicht. Sieh dir die Flügel an.', 'Does not fit. Look at the wings.'),
            think: T(v, 'Gemerkt. Begründe deine Wahl.', 'Noted. Give reasons for your choice.'),
          });
        }
      },
    });
  },
});
