import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, photo, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { ANIMALS, distance, felt, felt2, feeling, ILLUSIONS, PROBES, SENSES, SITES, STEPS, SWITCH, T_MAX, T_RANGE, type Animal, type Illusion, type Probe, type Sense, type Site, perceive } from './model';
import { ANIMAL, ILLUSION, PROBE_NAME, SENSE, SITE, TASTE } from './names';
import { drawNase } from './scene-nase';
import { drawTast } from './scene-tast';
import { drawTiere } from './scene-tiere';
import { drawTrug } from './scene-trug';
import { drawWarm, FEELING } from './scene-warm';
import { drawWeg, STEP_NAME } from './scene-weg';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const PHOTOS = ['zitrone', 'hund', 'parfuemflakon', 'zucker', 'vogelfeder', 'eiswuerfel', 'kochsalz', 'kaffee', 'kaese', 'minze', 'chili', 'fledermaus', 'hai', 'waldkauz', 'honigbiene', 'klapperschlange', 'hundenase', 'facettenauge', 'sandpapier'];

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  photo(v, f.pic, { x: r.x + 14, y: r.y + r.h * 0.12, w: r.w - 28, h: r.h * 0.76 });
};

/**
 * Sinne und Wahrnehmung: Reizweg, Warm-kalt-Versuch, Tastpunkte, Schmecken und Riechen,
 * Täuschungen, Sinne der Tiere, Aufgaben. Das Auge erklärt `auge` ausführlich.
 */
export default defineSimulation({
  id: 'sinne',
  layout: { aspect: 1.55, aspectNarrow: 0.56 },
  animated: true,
  animatedIf: (v) => ['weg', 'warm', 'nase', 'tiere'].includes(String(v.mode)),
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'weg', label: L('Vom Reiz zur Wahrnehmung', 'From stimulus to perception') },
        { value: 'warm', label: L('Drei Schüsseln', 'Three bowls') },
        { value: 'tast', label: L('Tastpunkte', 'Touch points') },
        { value: 'nase', label: L('Schmecken und riechen', 'Taste and smell') },
        { value: 'trug', label: L('Täuschungen', 'Illusions') },
        { value: 'tiere', label: L('Sinne der Tiere', 'Animal senses') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'weg',
    },
    { key: 's', type: 'choice', label: L('Sinn', 'Sense'), options: SENSES.map((s) => ({ value: s, label: SENSE[s].name })), default: 'sehen', visibleIf: is('weg') },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 1, max: STEPS, step: 1, default: 3, visibleIf: is('weg') },
    { key: 'l', type: 'number', label: L('Linke Schüssel', 'Left bowl'), unit: '°C', min: T_RANGE[0], max: T_RANGE[1], step: 1, default: 10, visibleIf: is('warm') },
    { key: 'r', type: 'number', label: L('Rechte Schüssel', 'Right bowl'), unit: '°C', min: T_RANGE[0], max: T_RANGE[1], step: 1, default: 40, visibleIf: is('warm') },
    { key: 't', type: 'number', label: L('Zeit', 'Time'), unit: 's', min: 0, max: T_MAX, step: 1, default: 60, visibleIf: is('warm') },
    { key: 'ort', type: 'choice', label: L('Körperstelle', 'Body part'), options: SITES.map((s) => ({ value: s, label: SITE[s] })), default: 'finger', visibleIf: is('tast') },
    { key: 'd', type: 'number', label: L('Abstand der Spitzen', 'Distance of the tips'), unit: 'mm', min: 1, max: 60, step: 1, default: 5, visibleIf: is('tast') },
    { key: 'probe', type: 'choice', label: L('Probe', 'Sample'), options: PROBES.map((p) => ({ value: p, label: PROBE_NAME[p].name })), default: 'kaffee', visibleIf: is('nase') },
    { key: 'zu', type: 'boolean', label: L('Nase zugehalten', 'nose held closed'), default: false, visibleIf: is('nase') },
    { key: 'bild', type: 'choice', label: L('Täuschung', 'Illusion'), options: ILLUSIONS.map((i) => ({ value: i, label: ILLUSION[i].name })), default: 'lyer', visibleIf: is('trug') },
    { key: 'h', type: 'boolean', label: L('Lineal oder Blende', 'ruler or mask'), default: false, visibleIf: is('trug') },
    { key: 'tier', type: 'choice', label: L('Tier', 'Animal'), options: ANIMALS.map((a) => ({ value: a, label: ANIMAL[a].name })), default: 'fledermaus', visibleIf: is('tiere') },
    { key: 'wie', type: 'boolean', label: L('Wie das Tier auswertet', 'as the animal uses it'), default: true, visibleIf: is('tiere') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'weiter', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('weg') },
    { id: 'lauf', label: L('Versuch ablaufen lassen', 'Run the experiment'), primary: true, visibleIf: is('warm') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'weg'
      ? L('Wähle einen Sinn und tippe die Schritte 1 bis 5 an.', 'Choose a sense and tap steps 1 to 5.')
      : v.mode === 'warm'
        ? L('Stelle die Schüsseln ein und starte den Versuch.', 'Set the bowls and start the experiment.')
        : v.mode === 'tast'
          ? L('Stelle den Abstand ein und vergleiche die Körperstellen.', 'Set the distance and compare the body parts.')
          : v.mode === 'nase'
            ? L('Wähle eine Probe und halte die Nase zu.', 'Choose a sample and hold the nose closed.')
            : v.mode === 'trug'
              ? L('Schätze zuerst, dann lege Lineal oder Blende auf.', 'Estimate first, then use ruler or mask.')
              : v.mode === 'tiere'
                ? L('Wähle ein Tier und schalte zwischen den beiden Ansichten um.', 'Choose an animal and switch between the two views.')
                : QUIZ_HINT,
  readouts: [
    { key: 'links', label: L('Linke Hand', 'Left hand'), spoiler: true },
    { key: 'rechts', label: L('Rechte Hand', 'Right hand'), spoiler: true },
    { key: 'spitzen', label: L('Gefühlt', 'Felt'), spoiler: true },
    { key: 'mund', label: L('Zunge meldet', 'Tongue reports'), spoiler: true },
    { key: 'duft', label: L('Duft', 'Aroma'), spoiler: true },
    { key: 'gleich', label: L('Nachgemessen', 'Measured'), spoiler: true },
    { key: 'sinn', label: L('Besonderer Sinn', 'Special sense'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'sehen', label: L('Eine Zitrone sehen', 'Seeing a lemon'), values: { mode: 'weg', s: 'sehen', st: 5 } },
    { id: 'hoeren', label: L('Ein Bellen hören', 'Hearing a bark'), values: { mode: 'weg', s: 'hoeren', st: 3 } },
    { id: 'kalt', label: L('Feder oder Eis auf der Haut', 'Cold on the skin'), values: { mode: 'weg', s: 'temperatur', st: 2 } },
    { id: 'vorher', label: L('Hände in kalt und warm', 'Hands in cold and warm'), values: { mode: 'warm', l: 10, r: 40, t: 20 } },
    { id: 'nachher', label: L('Beide lauwarm', 'Both lukewarm'), values: { mode: 'warm', l: 10, r: 40, t: 130 } },
    { id: 'finger', label: L('Fingerkuppe: 3 mm', 'Fingertip: 3 mm'), values: { mode: 'tast', ort: 'finger', d: 3 } },
    { id: 'ruecken', label: L('Rücken: 30 mm', 'Back: 30 mm'), values: { mode: 'tast', ort: 'ruecken', d: 30 } },
    { id: 'kaffee', label: L('Kaffee, Nase zu', 'Coffee, nose closed'), values: { mode: 'nase', probe: 'kaffee', zu: true } },
    { id: 'chili', label: L('Ist scharf ein Geschmack?', 'Is hot a taste?'), values: { mode: 'nase', probe: 'chili', zu: false } },
    { id: 'lineal', label: L('Pfeilstrecken mit Lineal', 'Arrow lines with ruler'), values: { mode: 'trug', bild: 'lyer', h: true } },
    { id: 'grau', label: L('Grau auf Grau', 'Grey on grey'), values: { mode: 'trug', bild: 'grau', h: false } },
    { id: 'fledermaus', label: L('Fledermaus ortet eine Motte', 'Bat locates a moth'), values: { mode: 'tiere', tier: 'fledermaus', wie: true } },
    { id: 'biene', label: L('Blüte im UV-Licht', 'Flower in UV light'), values: { mode: 'tiere', tier: 'biene', wie: true } },
    { id: 'schlange', label: L('Wärmebild der Schlange', 'Heat image of the snake'), values: { mode: 'tiere', tier: 'schlange', wie: true } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    let running = false;
    let clock = 0;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => ['weg', 'warm', 'nase', 'tiere'].includes(mode),
      update(changed, source) {
        if (source === 'input' && (changed.has('mode') || changed.has('l') || changed.has('r') || changed.has('t'))) running = false;
        if (source === 'init' || source === 'replace') running = false;
        // an der Fingerkuppe ist nur für kleine Abstände Platz
        if (source === 'input' && (changed.has('ort') || changed.has('d'))) {
          const d = distance(p.ort as Site, p.d);
          if (d !== p.d) ctx.set({ d });
        }
      },
      tick(dt) {
        if (!running || p.mode !== 'warm') return;
        clock += dt * 20;
        if (clock < 1) return;
        const step = Math.floor(clock);
        clock -= step;
        const t = Math.min(T_MAX, p.t + step);
        if (t >= T_MAX) running = false;
        ctx.set({ t });
      },
      reset() {
        running = false;
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('s-')) ctx.set({ s: k as Sense, st: 1 });
        else if (id.startsWith('st-')) ctx.set({ st: Number(k) });
        else if (id.startsWith('ort-')) ctx.set({ ort: k as Site, d: distance(k as Site, p.d) });
        else if (id.startsWith('probe-')) ctx.set({ probe: k as Probe });
        else if (id === 'zu') ctx.set({ zu: !p.zu });
        else if (id.startsWith('bild-')) ctx.set({ bild: k as Illusion, h: false });
        else if (id === 'help') ctx.set({ h: !p.h });
        else if (id.startsWith('tier-')) ctx.set({ tier: k as Animal });
        else if (id.startsWith('wie-')) ctx.set({ wie: k === '1' });
      },
      action(id) {
        if (id === 'weiter') {
          const next = (p.st % STEPS) + 1;
          ctx.set({ st: next });
          ctx.announce(`${next}. ${STEP_NAME[next - 1]![ctx.lang === 'en' ? 'en' : 'de']}`);
        } else if (id === 'lauf') {
          // bei reduzierter Bewegung gleich zum Wechsel springen
          if (matchMedia('(prefers-reduced-motion: reduce)').matches) ctx.set({ t: p.t >= SWITCH ? 0 : SWITCH + 5 });
          else {
            if (p.t >= T_MAX) ctx.set({ t: 0 });
            running = true;
            clock = 0;
          }
        }
      },
      readouts(mode) {
        const l = ctx.lang === 'en' ? 'en' : 'de';
        const warm = mode === 'warm';
        ctx.readout('links', warm ? FEELING[feeling(felt(p.l, p.t))][l] : null);
        ctx.readout('rechts', warm ? FEELING[feeling(felt(p.r, p.t))][l] : null);
        const two = felt2(p.ort as Site, p.d) === 2;
        ctx.readout('spitzen', mode === 'tast' ? (two ? (l === 'de' ? 'zwei Spitzen' : 'two tips') : l === 'de' ? 'eine Spitze' : 'one tip') : null);
        const got = perceive(p.probe as Probe, p.zu);
        ctx.readout('mund', mode === 'nase' ? (got.taste.length ? got.taste.map((t) => TASTE[t][l]).join(' + ') : l === 'de' ? 'keine der fünf Richtungen' : 'none of the five') : null);
        ctx.readout('duft', mode === 'nase' ? (got.aroma ? (l === 'de' ? 'kommt an' : 'arrives') : l === 'de' ? 'kommt nicht an' : 'does not arrive') : null);
        ctx.readout('gleich', mode === 'trug' && p.h ? (l === 'de' ? 'beide gleich' : 'both equal') : null);
        ctx.readout('sinn', mode === 'tiere' ? ANIMAL[p.tier as Animal].sense[l] : null);
      },
      draw(v, r, mode) {
        if (mode === 'weg') drawWeg(v, r, p.s as Sense, p.st);
        else if (mode === 'warm')
          drawWarm(v, r, p.l, p.r, p.t, (t) => {
            running = false;
            ctx.set({ t });
          });
        else if (mode === 'tast') drawTast(v, r, p.ort as Site, p.d);
        else if (mode === 'nase') drawNase(v, r, p.probe as Probe, p.zu);
        else if (mode === 'trug') drawTrug(v, r, p.bild as Illusion, p.h);
        else drawTiere(v, r, p.tier as Animal, p.wie);
      },
    });
  },
});
