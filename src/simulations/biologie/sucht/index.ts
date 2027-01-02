import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { account, CHANGES, craving, expectation, MOODS, newPath, oldPath, PAUSE_MAX, PLACES, PLANS, recovered, REPEATS, ROUNDS, TIMES, TRIALS, WEEKS, type Change, type Plan } from './model';
import { ashtray, cup, glass, machine, phone } from './draw';
import { drawHabituation } from './scene-gewoehn';
import { drawLearning } from './scene-lernen';
import { CHANGE, drawLoop, MOOD, PLACE, TIME } from './scene-schleife';
import { drawExit, HELP } from './scene-weg';
import { drawChance, points } from './scene-zufall';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  const box: Rect = { x: r.x + 8, y: r.y + 6, w: r.w - 16, h: r.h - 12 };
  // Stoffbeispiele bewusst klein (sie sollen nicht wie Werbung wirken)
  const s = Math.min(box.w, box.h, f.pic === 'ash' || f.pic === 'beer' ? 104 : 190);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const img = v.image(f.pic);
  if (img) {
    const k = Math.min(s / img.width, s / img.height);
    v.g.drawImage(img, cx - (img.width * k) / 2, cy - (img.height * k) / 2, img.width * k, img.height * k);
    return;
  }
  if (f.pic === 'slot') machine(v, cx, cy, s * 0.9);
  else if (f.pic === 'phone') phone(v, cx, cy, s * 0.9);
  else if (f.pic === 'cup') cup(v, cx, cy, s * 0.9);
  else if (f.pic === 'ash') ashtray(v, cx, cy, s * 0.9);
  else glass(v, cx, cy, s * 0.9);
};

/**
 * Wie Sucht entsteht: Erwartung und Überraschung, Gewöhnung, Auslöser-Schleife,
 * unregelmäßige Belohnung und der Weg heraus. Bewusst ohne Stoffkunde.
 * Lernen am Erfolg bei Tieren: `verhalten`; Wirkorte von Giften: `synapse`.
 */
export default defineSimulation({
  id: 'sucht',
  layout: { aspect: 1.5, aspectNarrow: 0.43 },
  animated: true,
  animatedIf: (v) => v.mode === 'gewoehn',
  images: {
    slot: 'spielautomat.webp',
    phone: 'handy.webp',
    cup: 'kaffeetasse.webp',
    ash: 'aschenbecher.webp',
    beer: 'bierglas.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'lernen', label: L('Besser als erwartet', 'Better than expected') },
        { value: 'gewoehn', label: L('Gewöhnung', 'Habituation') },
        { value: 'schleife', label: L('Auslöser-Schleife', 'Cue loop') },
        { value: 'zufall', label: L('Warum Automaten fesseln', 'Why machines grip') },
        { value: 'ausstieg', label: L('Der Weg heraus', 'The way out') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'lernen',
    },
    {
      key: 'plan',
      type: 'choice',
      label: L('Belohnung kommt', 'The reward comes'),
      options: [
        { value: 'immer', label: L('immer', 'always') },
        { value: 'manchmal', label: L('manchmal', 'sometimes') },
        { value: 'nie', label: L('nie', 'never') },
      ],
      default: PLANS[0],
      visibleIf: is('lernen'),
    },
    { key: 'n', type: 'number', label: L('Durchgänge bisher', 'Trials so far'), min: 0, max: TRIALS, step: 1, default: 5, visibleIf: is('lernen') },
    { key: 'm', type: 'number', label: L('Wiederholungen', 'Repetitions'), min: 0, max: REPEATS, step: 1, default: 8, visibleIf: is('gewoehn') },
    { key: 'pause', type: 'number', label: L('Länge der Pause', 'Length of the pause'), min: 0, max: PAUSE_MAX, step: 1, default: 0, visibleIf: is('gewoehn') },
    {
      key: 'bsp',
      type: 'choice',
      label: L('Gewohnheit', 'Habit'),
      options: [
        { value: '0', label: L('aufs Handy schauen', 'checking the phone') },
        { value: '1', label: L('Kaffee holen (Erwachsene)', 'getting coffee (adults)') },
      ],
      default: '0',
      visibleIf: is('schleife'),
    },
    { key: 'ort', type: 'choice', label: L('Ort', 'Place'), options: PLACES.map((x) => ({ value: x, label: PLACE[x]! })), default: 'sofa', visibleIf: is('schleife') },
    { key: 'zeit', type: 'choice', label: L('Zeit', 'Time'), options: TIMES.map((x) => ({ value: x, label: TIME[x]! })), default: 'abend', visibleIf: is('schleife') },
    { key: 'stimmung', type: 'choice', label: L('Stimmung', 'Mood'), options: MOODS.map((x) => ({ value: x, label: MOOD[x]! })), default: 'langeweile', visibleIf: is('schleife') },
    { key: 'glied', type: 'choice', label: L('Schleife ändern', 'Change the loop'), options: CHANGES.map((x) => ({ value: x, label: CHANGE[x] })), default: 'nichts', visibleIf: is('schleife') },
    { key: 'r', type: 'number', label: L('Runden', 'Rounds'), min: 0, max: ROUNDS, step: 10, default: 0, visibleIf: is('zufall') },
    { key: 'q', type: 'number', label: L('Auszahlungsquote', 'Payout rate'), unit: '%', min: 50, max: 100, step: 5, default: 90, visibleIf: is('zufall') },
    { key: 'seed', type: 'number', label: L('Versuch Nr.', 'Run no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('zufall') },
    { key: 'w', type: 'number', label: L('Woche', 'Week'), min: 0, max: WEEKS, step: 1, default: 4, visibleIf: is('ausstieg') },
    { key: 'hilfe', type: 'choice', label: L('Unterstützung', 'Support'), options: HELP.map((label, i) => ({ value: String(i), label })), default: '1', visibleIf: is('ausstieg') },
    {
      key: 'rueck',
      type: 'choice',
      label: L('Rückfall in dieser Woche', 'Relapse this week'),
      options: [
        { value: '0', label: L('nein', 'no') },
        { value: '1', label: L('ja', 'yes') },
      ],
      default: '0',
      visibleIf: is('ausstieg'),
    },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'run', label: L('1000 Runden berechnen', 'Calculate 1000 rounds'), primary: true, visibleIf: is('zufall') },
    { id: 'again', label: L('Neuer Versuch', 'New run'), visibleIf: is('zufall') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'lernen'
      ? L('Ziehe in der Kurve oder wähle, wie oft die Belohnung kommt.', 'Drag in the curve or choose how often the reward comes.')
      : v.mode === 'gewoehn'
        ? L('Wiederhole den Ton und lege dann eine Pause ein. Der Ton ist nur gezeichnet.', 'Repeat the tone, then add a pause. The tone is only drawn.')
        : v.mode === 'schleife'
          ? L('Ändere Ort, Zeit und Stimmung oder tippe ein Glied der Schleife an.', 'Change place, time and mood or tap a link of the loop.')
          : v.mode === 'zufall'
            ? L('Lass 1000 Runden berechnen und ändere die Auszahlungsquote.', 'Calculate 1000 rounds and change the payout rate.')
            : v.mode === 'ausstieg'
              ? L('Gehe Woche für Woche weiter und wähle die Unterstützung.', 'Move on week by week and choose the support.')
              : QUIZ_HINT,
  readouts: [
    { key: 'erwartung', label: L('Erwartung', 'Expectation'), spoiler: true },
    { key: 'antwortstark', label: L('Antwort', 'Response'), spoiler: true },
    { key: 'verlangen', label: L('Verlangen', 'Craving'), spoiler: true },
    { key: 'konto', label: L('Gewonnen/verloren', 'Won/lost'), spoiler: true },
    { key: 'alt', label: L('Alter Weg', 'Old path'), spoiler: true },
    { key: 'neu', label: L('Neuer Weg', 'New path'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'start', label: L('Erstes Mal', 'First time'), values: { mode: 'lernen', plan: 'immer', n: 0 } },
    { id: 'gewohnt', label: L('Längst erwartet', 'Long expected'), values: { mode: 'lernen', plan: 'immer', n: 15 } },
    { id: 'manchmal', label: L('Nur manchmal', 'Only sometimes'), values: { mode: 'lernen', plan: 'manchmal', n: 12 } },
    { id: 'toene', label: L('Zwölf Töne', 'Twelve tones'), values: { mode: 'gewoehn', m: 12, pause: 0 } },
    { id: 'erholt', label: L('Nach der Pause', 'After the pause'), values: { mode: 'gewoehn', m: 12, pause: 6 } },
    { id: 'gelernt', label: L('Gelernte Lage', 'Learned situation'), values: { mode: 'schleife', ort: 'sofa', zeit: 'abend', stimmung: 'langeweile', glied: 'nichts' } },
    { id: 'anders', label: L('Andere Handlung', 'Different action'), values: { mode: 'schleife', glied: 'handlung' } },
    { id: 'wegraeumen', label: L('Auslöser wegräumen', 'Remove the cue'), values: { mode: 'schleife', glied: 'ausloeser' } },
    { id: 'tausend', label: L('1000 Runden', '1000 rounds'), values: { mode: 'zufall', r: 1000, q: 90, seed: 1 } },
    { id: 'quote', label: L('Quote 70 %', 'Payout 70 %'), values: { mode: 'zufall', r: 1000, q: 70, seed: 3 } },
    { id: 'anfang', label: L('Erste Woche', 'First week'), values: { mode: 'ausstieg', w: 1, hilfe: '1', rueck: '0' } },
    { id: 'spaeter', label: L('Nach zwölf Wochen', 'After twelve weeks'), values: { mode: 'ausstieg', w: 12, hilfe: '3', rueck: '0' } },
    { id: 'rueckfall', label: L('Rückfall', 'Relapse'), values: { mode: 'ausstieg', w: 8, hilfe: '2', rueck: '1' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode === 'gewoehn',
      tap(id) {
        if (id.startsWith('gl-')) ctx.set({ glied: id.slice(3) as Change });
      },
      action(id) {
        if (id === 'run') {
          ctx.set({ r: ROUNDS });
          if (!ctx.hidden) ctx.announce(`${ctx.lang === 'en' ? 'After 1000 rounds' : 'Nach 1000 Runden'}: ${points(account(p.seed, p.q)[ROUNDS]!)}`);
        } else if (id === 'again') ctx.set({ seed: p.seed >= 99 ? 1 : p.seed + 1 });
      },
      readouts(mode) {
        const n = (x: number, d = 0) => ctx.fmt.num(x, d);
        ctx.readout('erwartung', mode === 'lernen' ? ctx.fmt.fixed(expectation(p.plan as Plan, p.n), 2) : null);
        ctx.readout('antwortstark', mode === 'gewoehn' ? `${n(recovered(p.m, p.pause) * 100)} %` : null);
        ctx.readout('verlangen', mode === 'schleife' ? `${n(craving(p.ort, p.zeit, p.stimmung, p.glied as Change) * 100)} %` : null);
        ctx.readout('konto', mode === 'zufall' ? points(account(p.seed, p.q)[p.r]!) : null);
        ctx.readout('alt', mode === 'ausstieg' ? `${n(oldPath(p.w, p.rueck === '1') * 100)} %` : null);
        ctx.readout('neu', mode === 'ausstieg' ? `${n(newPath(p.w, Number(p.hilfe)) * 100)} %` : null);
      },
      draw(v, r, mode) {
        // beim ersten Aufbau ist die Fläche kurz noch winzig
        if (r.w < 240 || r.h < 320) return;
        if (mode === 'lernen') drawLearning(v, r, p.plan as Plan, p.n, (k) => ctx.set({ n: k }));
        else if (mode === 'gewoehn') drawHabituation(v, r, p.m, p.pause);
        else if (mode === 'schleife') drawLoop(v, r, { ort: p.ort, zeit: p.zeit, stimmung: p.stimmung, glied: p.glied as Change, bsp: p.bsp });
        else if (mode === 'zufall') drawChance(v, r, p.r, p.q, p.seed, (k) => ctx.set({ r: k }));
        else drawExit(v, r, p.w, Number(p.hilfe), p.rueck === '1');
      },
    });
  },
});
