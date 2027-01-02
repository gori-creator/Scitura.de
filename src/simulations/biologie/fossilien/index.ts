import { defineSimulation, prefersReducedMotion, type Rect } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { pic, PICS } from './art';
import { ANIMALS, FEATURES, FINDS, MAX_SHIFT, ORGANS, overlap, PLACES, preserved, rightCount, SITES, STAGE_AT, stageOf, writeChoice, coreOf, match, type Animal, type Find, type Organ, type Place, type Side, type Site } from './model';
import { ANIMAL, FIND, ORGAN, PLACE, RESULT } from './names';
import { drawOrigin } from './scene-entsteh';
import { drawWindow } from './scene-leit';
import { drawRudiment } from './scene-rudi';
import { drawStrata } from './scene-schicht';
import { drawLink } from './scene-ueber';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  pic(v, f.pic, { x: r.x + 14, y: r.y + r.h * 0.15, w: r.w - 28, h: r.h * 0.7 });
};
const findOptions = FINDS.map((f) => ({ value: f, label: FIND[f] }));
const optional = [{ value: 'kein', label: L('kein weiterer', 'no other') }, ...findOptions];
const chosen = (p: { f1: string; f2: string; f3: string }): Find[] => [p.f1, p.f2, p.f3].filter((f) => f !== 'kein') as Find[];

/**
 * Fossilien und Belege der Evolution: Entstehung, Schichten, Zeitfenster,
 * Übergangsformen, Rudimente, Aufgaben. Stammbäume und Homologie: `verwandtschaft`,
 * ¹⁴C-Datierung: `radioaktivitaet`.
 */
export default defineSimulation({
  id: 'fossilien',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  animated: true,
  animatedIf: (v) => v.mode === 'entsteh',
  images: Object.fromEntries(PICS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'entsteh', label: L('Ein Fossil entsteht', 'A fossil forms') },
        { value: 'schicht', label: L('Schichten lesen', 'Reading layers') },
        { value: 'leit', label: L('Zeitfenster', 'Time window') },
        { value: 'ueber', label: L('Übergangsformen', 'Transitional forms') },
        { value: 'rudi', label: L('Rudimente', 'Vestiges') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'entsteh',
    },
    { key: 'ort', type: 'choice', label: L('Wo stirbt das Tier?', 'Where does the animal die?'), options: PLACES.map((p) => ({ value: p, label: PLACE[p] })), default: '3', visibleIf: is('entsteh') },
    { key: 'tempo', type: 'number', label: L('Tempo der Bedeckung', 'Speed of burial'), unit: '%', min: 0, max: 100, step: 5, default: 80, visibleIf: is('entsteh') },
    { key: 't', type: 'number', label: L('Zeit', 'Time'), unit: '%', min: 0, max: 100, step: 1, default: 0, visibleIf: is('entsteh') },
    { key: 'a', type: 'choice', label: L('Linker Fundort', 'Left site'), options: SITES.map((s) => ({ value: s, label: L(`Fundort ${s}`, `Site ${s}`) })), default: '1', visibleIf: is('schicht') },
    { key: 'b', type: 'choice', label: L('Rechter Fundort', 'Right site'), options: SITES.map((s) => ({ value: s, label: L(`Fundort ${s}`, `Site ${s}`) })), default: '3', visibleIf: is('schicht') },
    { key: 'v', type: 'number', label: L('Rechten Kern verschieben', 'Move right core'), min: -MAX_SHIFT, max: MAX_SHIFT, step: 1, default: 0, visibleIf: is('schicht') },
    { key: 'falt', type: 'boolean', label: L('Rechts gefaltete Schichten', 'folded layers on the right'), default: false, visibleIf: is('schicht') },
    { key: 'f1', type: 'choice', label: L('Fund 1', 'Find 1'), options: findOptions, default: 'trilobit', visibleIf: is('leit') },
    { key: 'f2', type: 'choice', label: L('Fund 2', 'Find 2'), options: optional, default: 'ammonit', visibleIf: is('leit') },
    { key: 'f3', type: 'choice', label: L('Fund 3', 'Find 3'), options: optional, default: 'farn', visibleIf: is('leit') },
    { key: 'tier', type: 'choice', label: L('Fund', 'Find'), options: ANIMALS.map((a) => ({ value: a, label: ANIMAL[a].name })), default: 'tikt', visibleIf: is('ueber') },
    { key: 'm', type: 'number', label: L('Merkmal Nr.', 'Feature no.'), min: 0, max: 6, step: 1, default: 0, visibleIf: is('ueber') },
    { key: 'z', type: 'text', label: L('Zuordnung', 'assignment'), default: '', maxLength: 6, control: false },
    { key: 'o', type: 'choice', label: L('Organ', 'Organ'), options: ORGANS.map((o) => ({ value: o, label: ORGAN[o].name })), default: 'wal', visibleIf: is('rudi') },
    { key: 's', type: 'number', label: L('Vom vollen Organ zum Rest', 'From full organ to remnant'), unit: '%', min: 0, max: 100, step: 5, default: 0, visibleIf: is('rudi') },
    ...QUIZ_PARAMS,
  ],
  actions: [{ id: 'lauf', label: L('Zeit laufen lassen', 'Let time pass'), primary: true, visibleIf: is('entsteh') }, ...QUIZ_ACTIONS],
  hint: (v) =>
    v.mode === 'entsteh'
      ? L('Wähle Ort und Tempo. Lass dann die Zeit laufen.', 'Choose place and speed. Then let time pass.')
      : v.mode === 'schicht'
        ? L('Ziehe den rechten Bohrkern, bis die Leitfossilien zusammenpassen.', 'Drag the right drill core until the index fossils match.')
        : v.mode === 'leit'
          ? L('Wähle Funde aus einer Schicht und suche den gemeinsamen Zeitraum.', 'Choose finds from one layer and look for the shared period.')
          : v.mode === 'ueber'
            ? L('Tippe ein Merkmal an und ordne es einer Gruppe zu.', 'Tap a feature and assign it to a group.')
            : v.mode === 'rudi'
              ? L('Ziehe vom voll ausgebildeten Organ zum Rest.', 'Drag from the full organ to the remnant.')
              : QUIZ_HINT,
  readouts: [
    { key: 'erg', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'passt', label: L('Passende Leitfossil-Arten', 'Matching index fossil kinds'), spoiler: true },
    { key: 'alter', label: L('Alter der Schicht', 'Age of the layer'), spoiler: true },
    { key: 'merk', label: L('Richtig zugeordnet', 'Correctly assigned'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'meer', label: L('Ammonit im Meer', 'Ammonite in the sea'), values: { mode: 'entsteh', ort: '3', tempo: 80, t: 100 } },
    { id: 'langsam', label: L('Zu langsam bedeckt', 'Buried too slowly'), values: { mode: 'entsteh', ort: '1', tempo: 20, t: 30 } },
    { id: 'harz', label: L('Mücke im Harz', 'Gnat in resin'), values: { mode: 'entsteh', ort: '4', tempo: 90, t: 100 } },
    { id: 'passt', label: L('Kerne passen', 'Cores match'), values: { mode: 'schicht', a: '1', b: '3', v: 2 } },
    { id: 'luecke', label: L('Schichtlücke', 'Gap in the layers'), values: { mode: 'schicht', a: '1', b: '4', v: 0 } },
    { id: 'falte', label: L('Gefaltete Schichten', 'Folded layers'), values: { mode: 'schicht', a: '1', b: '2', falt: true, v: 0 } },
    { id: 'fenster', label: L('Trilobit und Farn', 'Trilobite and fern'), values: { mode: 'leit', f1: 'trilobit', f2: 'farn', f3: 'kein' } },
    { id: 'leer', label: L('Kein gemeinsamer Zeitraum', 'No shared period'), values: { mode: 'leit', f1: 'trilobit', f2: 'archaeo', f3: 'kein' } },
    { id: 'tikt', label: L('Tiktaalik', 'Tiktaalik'), values: { mode: 'ueber', tier: 'tikt', m: 5, z: '' } },
    { id: 'arch', label: L('Archaeopteryx zugeordnet', 'Archaeopteryx assigned'), values: { mode: 'ueber', tier: 'arch', m: 1, z: 'aaabb' } },
    { id: 'wal', label: L('Wal-Becken', 'Whale pelvis'), values: { mode: 'rudi', o: 'wal', s: 100 } },
    { id: 'steiss', label: L('Steißbein', 'Tailbone'), values: { mode: 'rudi', o: 'steiss', s: 100 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    // Lauf der Zeit: null, wenn nichts läuft
    let run: number | null = null;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode === 'entsteh',
      tick(dt) {
        if (run === null || p.mode !== 'entsteh') return;
        run = Math.min(100, run + dt * 11);
        ctx.set({ t: Math.round(run) });
        if (run >= 100) run = null;
      },
      reset() {
        run = null;
      },
      update(changed, source) {
        if (source === 'input' && changed.has('tier') && (p.z !== '' || p.m !== 0)) ctx.set({ z: '', m: 0 });
        // eigenes Ziehen am Regler hält den Lauf an
        if (run !== null && (changed.has('mode') || changed.has('ort') || (changed.has('t') && p.t !== Math.round(run)))) run = null;
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('ort-')) ctx.set({ ort: k as Place, t: 0 });
        else if (id.startsWith('st-')) ctx.set({ t: k === '4' ? 100 : STAGE_AT[Number(k)]! + 10 });
        else if (id.startsWith('schieb-')) ctx.set({ v: Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, p.v + Number(k))) });
        else if (id.startsWith('mk-')) ctx.set({ m: Number(k) });
        else if (id.startsWith('tier-') && k !== p.tier) ctx.set({ tier: k as Animal, z: '', m: 0 });
        else if (id.startsWith('grp-') && p.m >= 1 && p.m <= FEATURES[p.tier as Animal].length) ctx.set({ z: writeChoice(p.z, p.tier as Animal, p.m - 1, k as Side) });
        else if (id.startsWith('org-')) ctx.set({ o: k as Organ });
      },
      action(id) {
        if (id !== 'lauf') return;
        if (prefersReducedMotion()) {
          // ohne Bewegung: ein Schritt weiter
          const next = stageOf(p.t) + 1;
          ctx.set({ t: p.t >= 100 ? 0 : next >= 4 ? 100 : STAGE_AT[next]! });
          return;
        }
        run = p.t >= 100 ? 0 : p.t;
        ctx.set({ t: run });
        ctx.clock.play();
      },
      readouts(mode) {
        const place = p.ort as Place;
        ctx.readout('erg', mode === 'entsteh' && stageOf(p.t) === 4 ? (preserved(place, p.tempo) ? RESULT[place].name[ctx.lang === 'en' ? 'en' : 'de'] : ctx.lang === 'en' ? 'no fossil' : 'kein Fossil') : null);
        const m = match(coreOf(p.a as Site, false), coreOf(p.b as Site, p.falt), p.v);
        ctx.readout('passt', mode === 'schicht' ? `${m.hit} / ${m.common.length}` : null);
        const w = overlap(chosen(p));
        const unit = ctx.lang === 'en' ? 'million years' : 'Mio. Jahre';
        ctx.readout('alter', mode === 'leit' ? (w ? `${w[1]} – ${w[0]} ${unit}` : ctx.lang === 'en' ? 'no shared period' : 'kein gemeinsamer Zeitraum') : null);
        ctx.readout('merk', mode === 'ueber' ? `${rightCount(p.z, p.tier as Animal)} / ${FEATURES[p.tier as Animal].length}` : null);
      },
      draw(v, r, mode) {
        if (mode === 'entsteh') drawOrigin(v, r, p.ort as Place, p.tempo, p.t);
        else if (mode === 'schicht') drawStrata(v, r, p.a as Site, p.b as Site, p.v, p.falt, (x) => ctx.set({ v: x }));
        else if (mode === 'leit') drawWindow(v, r, chosen(p));
        else if (mode === 'ueber') drawLink(v, r, p.tier as Animal, p.m, p.z);
        else drawRudiment(v, r, p.o as Organ, p.s, (s) => ctx.set({ s }));
      },
    });
  },
});
