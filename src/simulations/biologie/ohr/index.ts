import { defineSimulation, prefersReducedMotion } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT } from '../../../sim-core/bio';
import { allowedMinutes, audible, dose, heardLevel, HZ_MAX, HZ_MIN, mmFromBase, MOVES, PART_IDS, PHASE, SOURCES, timeDifference, upperLimit, felt, type Move, type PartId, type Source } from './model';
import { MOVE, PART, SOURCE, STEPS } from './names';
import { drawBau } from './scene-bau';
import { drawGleich } from './scene-gleich';
import { drawOrt } from './scene-ort';
import { drawTaskFigure } from './scene-quiz';
import { drawRichtung } from './scene-richtung';
import { drawSchutz, duration } from './scene-schutz';
import { drawWeg, stepOf } from './scene-weg';
import { STRINGS } from './strings';
import { makeTask } from './tasks';
import { toneMaker } from './tone';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const MOVING = ['weg', 'ort', 'richtung', 'gleich'];
const stepT = (i: number): number => Math.round(((i + 0.65) / STEPS.length) * 100);

/**
 * Ohr und Hören: Bau, Weg des Schalls, Tonhöhe und Ort in der Hörschnecke, Lärm und
 * Hörschutz, Richtungshören, Gleichgewicht und Aufgaben. Schallwellen und Dezibel: `schall`.
 */
export default defineSimulation({
  id: 'ohr',
  layout: { aspect: 1.55, aspectNarrow: 0.54 },
  animated: true,
  animatedIf: (v) => MOVING.includes(String(v.mode)),
  images: {
    modell: 'ohrmodell.webp',
    gabel: 'stimmgabel.webp',
    glocke: 'kirchenglocke.webp',
    boxen: 'lautsprecherturm.webp',
    hammer: 'presslufthammer.webp',
    kopfhoerer: 'kopfhoerer.webp',
    kapsel: 'gehoerschutz.webp',
    stoepsel: 'ohrstoepsel.webp',
    hoergeraet: 'hoergeraet.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bau', label: L('Aufbau des Ohrs', 'Structure of the ear') },
        { value: 'weg', label: L('Weg des Schalls', 'Path of sound') },
        { value: 'ort', label: L('Tonhöhe und Ort', 'Pitch and place') },
        { value: 'schutz', label: L('Hörschutz', 'Hearing protection') },
        { value: 'richtung', label: L('Richtung hören', 'Hearing direction') },
        { value: 'gleich', label: L('Gleichgewicht', 'Balance') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bau',
    },
    { key: 'teil', type: 'choice', label: L('Teil des Ohrs', 'Part of the ear'), options: PART_IDS.map((p) => ({ value: p, label: PART[p] })), default: 'trommelfell', display: 'menu', spoiler: true, visibleIf: is('bau') },
    { key: 't', type: 'number', label: L('Weg des Signals', 'Path of the signal'), unit: '%', min: 0, max: 100, step: 1, default: 0, visibleIf: is('weg') },
    { key: 'hz', type: 'number', label: L('Frequenz', 'Frequency'), unit: 'Hz', min: HZ_MIN, max: HZ_MAX, step: 10, default: 1000, visibleIf: is('weg', 'ort') },
    { key: 'db', type: 'number', label: L('Lautstärke', 'Loudness'), unit: 'dB', min: 20, max: 100, step: 5, default: 60, visibleIf: is('weg') },
    { key: 'alter', type: 'number', label: L('Alter', 'Age'), min: 10, max: 70, step: 5, default: 15, visibleIf: is('ort') },
    { key: 'q', type: 'choice', label: L('Quelle', 'Source'), options: SOURCES.map((q) => ({ value: q, label: SOURCE[q] })), default: 'konzert', visibleIf: is('schutz') },
    { key: 'min', type: 'number', label: L('Dauer am Tag', 'Duration per day'), unit: 'min', min: 5, max: 480, step: 5, default: 120, visibleIf: is('schutz') },
    { key: 'stoepsel', type: 'boolean', label: L('Gehörschutz tragen', 'Wear hearing protection'), default: false, visibleIf: is('schutz') },
    { key: 'w', type: 'number', label: L('Richtung (0° vorn, 90° rechts)', 'Direction (0° front, 90° right)'), unit: '°', min: -180, max: 180, step: 5, default: 60, visibleIf: is('richtung') },
    { key: 'bew', type: 'choice', label: L('Bewegung', 'Movement'), options: MOVES.map((m) => ({ value: m, label: MOVE[m] })), default: 'start', visibleIf: is('gleich') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'part', label: L('Nächster Teil', 'Next part'), primary: true, visibleIf: is('bau') },
    { id: 'lauf', label: L('Signal loslaufen lassen', 'Send the signal'), primary: true, visibleIf: is('weg') },
    { id: 'ton', label: L('Ton abspielen', 'Play the tone'), primary: true, visibleIf: is('ort') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'bau'
      ? L('Tippe einen Teil des Ohrs an.', 'Tap a part of the ear.')
      : v.mode === 'weg'
        ? L('Folge dem Signal oder tippe eine Station an.', 'Follow the signal or tap a station.')
        : v.mode === 'ort'
          ? L('Ziehe auf dem Streifen oder stelle die Frequenz ein. Ton leise stellen.', 'Drag on the strip or set the frequency. Keep the volume low.')
          : v.mode === 'schutz'
            ? L('Wähle eine Quelle und die Dauer. Probiere den Gehörschutz aus.', 'Choose a source and the duration. Try hearing protection.')
            : v.mode === 'richtung'
              ? L('Ziehe die Glocke um den Kopf.', 'Drag the bell around the head.')
              : v.mode === 'gleich'
                ? L('Wähle eine Bewegung und beobachte die Kuppel.', 'Choose a movement and watch the cupula.')
                : QUIZ_HINT,
  readouts: [
    { key: 'teil', label: L('Teil', 'Part'), spoiler: true },
    { key: 'station', label: L('Station', 'Station'), spoiler: true },
    { key: 'ort', label: L('Ort ab Steigbügel', 'Place from the stirrup'), spoiler: true },
    { key: 'grenze', label: L('Hörgrenze (Richtwert)', 'Hearing limit (guide value)'), spoiler: true },
    { key: 'pegel', label: L('Pegel am Ohr', 'Level at the ear') },
    { key: 'zeit', label: L('Grenze nach', 'Limit after'), spoiler: true },
    { key: 'dosis', label: L('Tagesdosis', 'Daily dose'), spoiler: true },
    { key: 'lauf', label: L('Zeitunterschied', 'Time difference'), spoiler: true },
    { key: 'spueren', label: L('Empfinden', 'Sensation'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'bau', label: L('Aufbau', 'Structure'), values: { mode: 'bau', teil: 'trommelfell' } },
    { id: 'steig', label: L('Steigbügel', 'Stirrup'), values: { mode: 'bau', teil: 'steigbuegel' } },
    { id: 'weg', label: L('Weg des Schalls', 'Path of sound'), values: { mode: 'weg', t: 0, hz: 1000, db: 60 } },
    { id: 'knochen', label: L('Knöchelchen', 'Ossicles'), values: { mode: 'weg', t: 44, hz: 1000, db: 70 } },
    { id: 'hoch', label: L('Hoher Ton', 'High tone'), values: { mode: 'ort', hz: 8000, alter: 15 } },
    { id: 'tief', label: L('Tiefer Ton', 'Low tone'), values: { mode: 'ort', hz: 100, alter: 15 } },
    { id: 'alter', label: L('15 000 Hz mit 50 Jahren', '15,000 Hz at age 50'), values: { mode: 'ort', hz: 15000, alter: 50 } },
    { id: 'konzert', label: L('Konzert ohne Schutz', 'Concert without protection'), values: { mode: 'schutz', q: 'konzert', min: 120, stoepsel: false } },
    { id: 'schutz', label: L('Konzert mit Schutz', 'Concert with protection'), values: { mode: 'schutz', q: 'konzert', min: 120, stoepsel: true } },
    { id: 'gespraech', label: L('Langes Gespräch', 'Long conversation'), values: { mode: 'schutz', q: 'gespraech', min: 480, stoepsel: false } },
    { id: 'seite', label: L('Von rechts', 'From the right'), values: { mode: 'richtung', w: 90 } },
    { id: 'hinten', label: L('Von hinten', 'From behind'), values: { mode: 'richtung', w: 180 } },
    { id: 'start', label: L('Drehung beginnt', 'Rotation starts'), values: { mode: 'gleich', bew: 'start' } },
    { id: 'stopp', label: L('Anhalten', 'Stopping'), values: { mode: 'gleich', bew: 'stopp' } },
    { id: 'neigen', label: L('Kopf neigen', 'Tilting'), values: { mode: 'gleich', bew: 'neigen' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const tone = toneMaker((on) => ctx.setAction('ton', { label: ctx.t(on ? 'tonAus' : 'tonAn') }));
    /** Sekunden, seit der Weg bzw. die Bewegung läuft */
    let run = 0;
    /** Weg des Schalls: Signal steht an der gewählten Stelle */
    let held = false;
    let sync = 0;
    const playing = () => ctx.clock.playing && !prefersReducedMotion();
    const progress = (): number => (held || !playing() ? p.t : (p.t + run * 8) % 101);
    const moveTime = (): number => {
      if (p.bew === 'neigen') return 0;
      const ph = PHASE[p.bew as Exclude<Move, 'neigen'>];
      // eine Sekunde am Ende stehen bleiben, dann von vorn
      return playing() ? Math.min(ph.to, ph.from + (run % (ph.to - ph.from + 1.5))) : ph.still;
    };
    let last = '';

    const readouts = (mode: string): void => {
      const lang = ctx.lang === 'en' ? 'en' : 'de';
      const n = (x: number, d = 0) => ctx.fmt.num(x, d);
      ctx.readout('teil', mode === 'bau' ? PART[p.teil as PartId][lang] : null);
      ctx.readout('station', mode === 'weg' ? STEPS[stepOf(progress())]!.name[lang] : null);
      ctx.readout('ort', mode === 'ort' ? `${n(mmFromBase(p.hz))} mm` : null);
      ctx.readout('grenze', mode === 'ort' ? `${n(upperLimit(p.alter))} Hz${audible(p.hz, p.alter) ? '' : ctx.lang === 'en' ? ' (tone above)' : ' (Ton darüber)'}` : null);
      const db = heardLevel(p.q as Source, p.stoepsel);
      ctx.readout('pegel', mode === 'schutz' ? `${db} dB` : null);
      ctx.readout('zeit', mode === 'schutz' ? duration(allowedMinutes(db), lang) : null);
      const d = dose(db, p.min);
      ctx.readout('dosis', mode === 'schutz' ? `${n(d * 100)} %` : null);
      ctx.readout('lauf', mode === 'richtung' ? `${n(Math.abs(timeDifference(p.w)) * 1000, 2)} ms` : null);
      const f = mode === 'gleich' && p.bew !== 'neigen' ? felt(moveTime()) : null;
      const feel = { de: ['rückwärts', 'keine Drehung', 'Drehung'], en: ['turning back', 'no rotation', 'turning'] }[lang];
      ctx.readout('spueren', mode !== 'gleich' ? null : f === null ? (lang === 'de' ? 'Neigung' : 'tilt') : feel[f + 1]!);
    };

    const stage = bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => MOVING.includes(mode),
      update(changed, source, { fresh, entered }) {
        if (entered || changed.has('bew')) run = 0;
        if (fresh) held = p.t !== 0;
        else if (entered) held = false;
        if (source === 'input' && changed.has('t')) held = true;
        if (entered || changed.has('hz')) tone.stop();
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('teil-')) {
          ctx.set({ teil: k as PartId });
          ctx.announce(ctx.hidden ? String(PART_IDS.indexOf(k as PartId) + 1) : PART[k as PartId][ctx.lang === 'en' ? 'en' : 'de']);
        } else if (id.startsWith('st-')) {
          held = true;
          ctx.set({ t: stepT(Number(k)) });
        } else if (id.startsWith('q-')) ctx.set({ q: k as Source });
        else if (id === 'plug') ctx.set({ stoepsel: !p.stoepsel });
        else if (id.startsWith('bew-')) {
          run = 0;
          ctx.set({ bew: k as Move });
        }
        readouts(p.mode);
      },
      action(id) {
        if (id === 'part') ctx.set({ teil: PART_IDS[(PART_IDS.indexOf(p.teil as PartId) + 1) % PART_IDS.length]! });
        else if (id === 'lauf') {
          held = false;
          run = 0;
          ctx.set({ t: 0 });
        } else if (id === 'ton') {
          if (tone.playing()) tone.stop();
          else tone.play(p.hz);
        }
      },
      tick(dt) {
        run += dt;
        sync += dt;
        if (sync < 0.2) return;
        sync = 0;
        const key = p.mode === 'weg' ? String(stepOf(progress())) : p.mode === 'gleich' && p.bew !== 'neigen' ? String(felt(moveTime())) : '';
        if (key !== last) {
          last = key;
          readouts(p.mode);
        }
      },
      reset() {
        run = 0;
        held = p.t !== 0;
      },
      readouts,
      draw(v, r, mode) {
        const phase = v.still ? 0.35 : v.time;
        if (mode === 'bau') drawBau(v, r, p.teil as PartId);
        else if (mode === 'weg') drawWeg(v, r, { t: progress(), hz: p.hz, db: p.db, phase });
        else if (mode === 'ort') drawOrt(v, r, { hz: p.hz, age: p.alter, phase }, (hz) => {
          tone.stop();
          ctx.set({ hz: Math.round(hz / 10) * 10 });
          readouts('ort');
        });
        else if (mode === 'schutz') drawSchutz(v, r, { q: p.q as Source, min: p.min, plugs: p.stoepsel, phase });
        else if (mode === 'richtung') drawRichtung(v, r, { w: p.w, phase }, (w) => {
          ctx.set({ w });
          readouts('richtung');
        });
        else drawGleich(v, r, { move: p.bew as Move, t: moveTime(), phase });
      },
    });
    return {
      ...stage,
      destroy() {
        tone.stop();
        stage.destroy?.();
      },
    };
  },
});
