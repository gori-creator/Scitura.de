import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, photo, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { closed, growth, N_TOUCH, opening, result, touches, trap, T_MAX, WINDOW } from './model';
import { BEND_NAME, EXPERIMENTS } from './names';
import { drawTrap } from './scene-falle';
import { drawJoint } from './scene-gelenk';
import { drawLight } from './scene-licht';
import { drawVine } from './scene-ranke';
import { drawGravity } from './scene-schwer';
import { drawTip } from './scene-spitze';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  photo(v, f.pic, { x: r.x + 8, y: r.y + 6, w: r.w - 16, h: r.h - 12 });
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/**
 * Pflanzen bewegen sich: Krümmung zum Licht, Versuche mit der Keimspitze, Schwerkraft,
 * Mimose und Tulpe, Venusfliegenfalle, Ranke. Dass Pflanzen auf Reize antworten,
 * zeigt schon `kennzeichen-lebendiges`; hier geht es um das Wie.
 */
export default defineSimulation({
  id: 'pflanzenbewegung',
  layout: { aspect: 1.55, aspectNarrow: 0.44 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  // mimose-offen und mimose-zu liegen bereit, werden aber noch nicht gezeigt (neue Fotos bestellt)
  images: {
    cressUp: 'kresse-gerade.webp',
    cressSide: 'kresse-licht.webp',
    tulipOpen: 'tulpe-offen.webp',
    tulipShut: 'tulpe-zu.webp',
    flytrap: 'venusfliegenfalle.webp',
    pea: 'erbsenranke.webp',
    sunflower: 'sonnenblume.webp',
    pot: 'blumentopf.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'licht', label: L('Zum Licht', 'Towards the light') },
        { value: 'spitze', label: L('Versuche mit der Spitze', 'Experiments with the tip') },
        { value: 'schwer', label: L('Oben und unten', 'Up and down') },
        { value: 'gelenk', label: L('Mimose und Tulpe', 'Mimosa and tulip') },
        { value: 'falle', label: L('Falle', 'Trap') },
        { value: 'ranke', label: L('Ranke', 'Tendril') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'licht',
    },
    { key: 'w', type: 'number', label: L('Lichtrichtung', 'Light direction'), unit: '°', min: -90, max: 90, step: 5, default: 60, visibleIf: is('licht') },
    { key: 't', type: 'number', label: L('Zeit', 'Time'), unit: 'h', min: 0, max: T_MAX, step: 0.25, default: 4, visibleIf: is('licht') },
    { key: 'v', type: 'number', label: L('Versuch', 'Experiment'), min: 1, max: EXPERIMENTS.length, step: 1, default: 1, visibleIf: is('spitze') },
    { key: 'g', type: 'text', label: L('Vermutung', 'guess'), default: '', maxLength: 6, control: false },
    { key: 'lauf', type: 'number', label: L('Versuch gelaufen', 'Experiment run'), min: 0, max: 1, step: 1, default: 0, control: false },
    { key: 'dreh', type: 'number', label: L('Gekippt um', 'Tilted by'), unit: '°', min: 0, max: 180, step: 5, default: 90, visibleIf: (v) => v.mode === 'schwer' && !v.rot },
    {
      key: 'rot',
      type: 'number',
      label: L('Drehscheibe (0 = aus, 1 = an)', 'Rotating disc (0 = off, 1 = on)'),
      min: 0,
      max: 1,
      step: 1,
      default: 0,
      visibleIf: is('schwer'),
    },
    {
      key: 'reiz',
      type: 'choice',
      label: L('Reiz', 'Stimulus'),
      options: [
        { value: 'beruehr', label: L('Berührung (Mimose)', 'Touch (mimosa)') },
        { value: 'waerme', label: L('Wärme (Tulpe)', 'Warmth (tulip)') },
      ],
      default: 'beruehr',
      visibleIf: is('gelenk'),
    },
    { key: 'zu', type: 'number', label: L('Mimose berührt', 'Mimosa touched'), min: 0, max: 1, step: 1, default: 0, control: false },
    { key: 'temp', type: 'number', label: L('Temperatur', 'Temperature'), unit: '°C', min: 5, max: 25, step: 1, default: 18, visibleIf: (v) => v.mode === 'gelenk' && v.reiz === 'waerme' },
    { key: 'n', type: 'number', label: L('Reize', 'Stimuli'), min: 0, max: N_TOUCH, step: 1, default: 0, visibleIf: is('falle') },
    { key: 'dt', type: 'number', label: L('Abstand der Reize', 'Time between stimuli'), unit: 's', min: 1, max: 60, step: 1, default: 10, visibleIf: is('falle') },
    { key: 'x', type: 'number', label: L('Abstand des Stabs', 'Distance of the stick'), unit: 'cm', min: 2, max: 10, step: 0.5, default: 9, visibleIf: is('ranke') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'run', label: L('Laufen lassen', 'Run'), primary: true, visibleIf: is('spitze') },
    { id: 'touch', label: L('Blatt antippen', 'Touch the leaf'), primary: true, visibleIf: (v) => v.mode === 'gelenk' && v.reiz === 'beruehr' },
    { id: 'stim', label: L('Haar berühren', 'Touch a hair'), primary: true, visibleIf: is('falle') },
    { id: 'open', label: L('Zurücksetzen', 'Reset'), visibleIf: is('falle') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'licht'
      ? L('Ziehe die Lampe um den Keimling und stelle die Zeit ein.', 'Drag the lamp around the seedling and set the time.')
      : v.mode === 'spitze'
        ? L('Wähle einen Versuch, tippe eine Vermutung an, dann „Laufen lassen“.', 'Choose an experiment, tap a guess, then “Run”.')
        : v.mode === 'schwer'
          ? L('Kippe den Keimling durch Ziehen oder schalte die Drehscheibe ein.', 'Tilt the seedling by dragging or switch on the rotating disc.')
          : v.mode === 'gelenk'
            ? v.reiz === 'waerme'
              ? L('Ändere die Temperatur.', 'Change the temperature.')
              : L('Tippe das Blatt an.', 'Touch the leaf.')
            : v.mode === 'falle'
              ? L('Tippe ein Sinneshaar zweimal an. Die Zeit dazwischen zählt.', 'Tap a trigger hair twice. The time in between counts.')
              : v.mode === 'ranke'
                ? L('Schiebe den Stab zur suchenden Ranke.', 'Move the stick towards the searching tendril.')
                : QUIZ_HINT,
  readouts: [
    { key: 'winkel', label: L('Krümmung', 'Bend'), spoiler: true },
    { key: 'seite', label: L('Längere Seite', 'Longer side'), spoiler: true },
    { key: 'ergebnis', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'zustand', label: L('Zustand', 'State'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'rechts', label: L('Licht von rechts', 'Light from the right'), values: { mode: 'licht', w: 90, t: 6 } },
    { id: 'oben', label: L('Licht von oben', 'Light from above'), values: { mode: 'licht', w: 0, t: 6 } },
    { id: 'anfang', label: L('Nach 1 Stunde', 'After 1 hour'), values: { mode: 'licht', w: -60, t: 1 } },
    { id: 'kappe', label: L('Versuch: Kappe', 'Experiment: cap'), values: { mode: 'spitze', v: 3, g: '', lauf: 0 } },
    { id: 'gelatine', label: L('Versuch: Gelatine', 'Experiment: gelatine'), values: { mode: 'spitze', v: 4, g: 'rechts', lauf: 1 } },
    { id: 'went', label: L('Versuch: Agarblock', 'Experiment: agar block'), values: { mode: 'spitze', v: 6, g: '', lauf: 0 } },
    { id: 'liegen', label: L('Topf liegt', 'Pot lying down'), values: { mode: 'schwer', dreh: 90, rot: 0 } },
    { id: 'scheibe', label: L('Drehscheibe', 'Rotating disc'), values: { mode: 'schwer', dreh: 90, rot: 1 } },
    { id: 'mimose', label: L('Mimose berührt', 'Mimosa touched'), values: { mode: 'gelenk', reiz: 'beruehr', zu: 1 } },
    { id: 'kuehl', label: L('Tulpe im Kühlen', 'Tulip in the cool'), values: { mode: 'gelenk', reiz: 'waerme', temp: 8 } },
    { id: 'warm', label: L('Tulpe im Warmen', 'Tulip in the warm'), values: { mode: 'gelenk', reiz: 'waerme', temp: 22 } },
    { id: 'zwei', label: L('Zwei Reize', 'Two stimuli'), values: { mode: 'falle', n: 2, dt: 10 } },
    { id: 'spaet', label: L('Zu lange Pause', 'Too long a pause'), values: { mode: 'falle', n: 2, dt: 45 } },
    { id: 'fuenf', label: L('Fünf Reize', 'Five stimuli'), values: { mode: 'falle', n: 5, dt: 10 } },
    { id: 'sucht', label: L('Ranke sucht', 'Tendril searching'), values: { mode: 'ranke', x: 9 } },
    { id: 'wickelt', label: L('Ranke wickelt', 'Tendril coiling'), values: { mode: 'ranke', x: 5 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    /** Sekunden seit der letzten Änderung, für Krümmen, Klappen und Wickeln */
    let age = 0;
    /** Sekunden seit dem ersten Reiz (nur durch Antippen) */
    let since: number | null = null;
    let phase = 0;
    let fold = 0;
    let shut = 0;
    let spin = 0;

    const stimulate = () => {
      if (p.n === 1 && since !== null) {
        ctx.set({ dt: Math.max(1, Math.min(60, Math.round(since))), n: 2 });
        since = null;
      } else if (p.n === 0) {
        ctx.set({ n: 1 });
        since = 0;
      } else ctx.set({ n: Math.min(N_TOUCH, p.n + 1) });
      ctx.announce(ctx.hidden ? `${p.n}` : closed(trap(p.n, p.dt)) ? (ctx.lang === 'en' ? 'Shut' : 'Zu') : ctx.lang === 'en' ? 'Open' : 'Offen');
    };
    const run = () => {
      ctx.set({ lauf: 1 });
      age = 0;
      ctx.announce(ctx.hidden ? '…' : BEND_NAME[result(p.v)][ctx.lang === 'en' ? 'en' : 'de']);
    };

    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      tick(dt) {
        age += dt;
        phase += dt * 0.9;
        spin += dt * 24;
        if (since !== null) since += dt;
        fold += Math.sign((p.zu ? 1 : 0) - fold) * Math.min(Math.abs((p.zu ? 1 : 0) - fold), dt / (p.zu ? 1.2 : 4));
        const target = closed(trap(p.n, p.dt)) ? 1 : 0;
        shut += Math.sign(target - shut) * Math.min(Math.abs(target - shut), dt / 0.5);
      },
      reset() {
        age = 0;
        since = null;
        phase = 0;
        spin = 0;
        fold = p.zu;
        shut = closed(trap(p.n, p.dt)) ? 1 : 0;
      },
      update(changed, source, { fresh, entered }) {
        if (fresh || entered) {
          fold = p.zu;
          shut = closed(trap(p.n, p.dt)) ? 1 : 0;
          since = null;
          // geteilte Links zeigen gleich den fertigen Zustand
          age = fresh ? 99 : 0;
        }
        if (changed.has('dreh') || changed.has('rot') || changed.has('x')) age = fresh ? 99 : 0;
        if (source === 'input' && changed.has('v') && (p.g !== '' || p.lauf)) ctx.set({ g: '', lauf: 0 });
        if (source === 'input' && changed.has('n') && p.n !== 1) since = null;
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('ex-')) ctx.set({ v: Number(k), g: '', lauf: 0 });
        else if (id.startsWith('g-')) ctx.set({ g: k, lauf: 0 });
        else if (id === 'run') run();
        else if (id === 'touch') ctx.set({ zu: p.zu ? 0 : 1 });
        else if (id.startsWith('reiz-')) ctx.set({ reiz: k as 'beruehr' | 'waerme' });
        else if (id.startsWith('hair-')) stimulate();
      },
      action(id) {
        if (id === 'run') run();
        else if (id === 'touch') ctx.set({ zu: p.zu ? 0 : 1 });
        else if (id === 'stim') stimulate();
        else if (id === 'open') {
          ctx.set({ n: 0 });
          since = null;
        }
      },
      readouts(mode) {
        const lang = ctx.lang === 'en' ? 'en' : 'de';
        const gz = growth(p.w, p.t);
        const deg = Math.round(Math.abs(gz.angle));
        const en = lang === 'en';
        ctx.readout('winkel', mode === 'licht' ? `${deg}°` : null);
        ctx.readout('seite', mode === 'licht' ? (deg === 0 ? (en ? 'equal' : 'gleich') : gz.left > gz.right ? (en ? 'left (shade)' : 'links (Schatten)') : en ? 'right (shade)' : 'rechts (Schatten)') : null);
        ctx.readout('ergebnis', mode === 'spitze' ? (p.lauf ? BEND_NAME[result(p.v)][lang] : '–') : null);
        const state =
          mode === 'schwer'
            ? p.rot
              ? en ? 'grows straight' : 'wächst gerade'
              : p.dreh === 0
                ? en ? 'upright' : 'aufrecht'
                : en ? 'shoot up, root down' : 'Spross hoch, Wurzel runter'
            : mode === 'gelenk'
              ? p.reiz === 'waerme'
                ? opening(p.temp) >= 0.5 ? (en ? 'flower open' : 'Blüte offen') : en ? 'flower shut' : 'Blüte zu'
                : p.zu ? (en ? 'folded' : 'zusammengeklappt') : en ? 'spread' : 'ausgebreitet'
              : mode === 'falle'
                ? closed(trap(p.n, p.dt)) ? (trap(p.n, p.dt) === 'verdaut' ? (en ? 'shut, digesting' : 'zu, verdaut') : en ? 'shut' : 'zu') : en ? 'open' : 'offen'
                : mode === 'ranke'
                  ? touches(p.x) ? (en ? 'coiling' : 'wickelt') : en ? 'searching' : 'sucht'
                  : null;
        ctx.readout('zustand', state);
      },
      draw(v, r, mode) {
        const still = v.still;
        if (mode === 'licht') drawLight(v, r, p.w, p.t, (w) => ctx.set({ w }));
        else if (mode === 'spitze') drawTip(v, r, { ex: p.v, guess: p.g, run: !!p.lauf, k: still ? 1 : clamp01(age / 2.2) });
        else if (mode === 'schwer') {
          const rot = !!p.rot;
          drawGravity(v, r, { tilt: p.dreh, rot, k: still ? 1 : clamp01((age - 0.3) / 3.5), angle: rot ? (still ? 90 : spin % 360) : p.dreh }, (dreh) => ctx.set({ dreh, rot: 0 }));
        } else if (mode === 'gelenk') drawJoint(v, r, { warm: p.reiz === 'waerme', fold: still ? p.zu : fold, temp: p.temp });
        else if (mode === 'falle') drawTrap(v, r, { n: p.n, dt: p.dt, shut: still ? (closed(trap(p.n, p.dt)) ? 1 : 0) : shut, since: still ? null : since === null ? null : Math.min(since, WINDOW * 10) });
        else drawVine(v, r, { x: p.x, phase: still ? 0.5 : phase, wind: still ? 1 : clamp01(age / 3) }, (x) => ctx.set({ x }));
      },
    });
  },
});
