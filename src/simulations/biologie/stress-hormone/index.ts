import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, photo, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { CAUSES, course, daily, HORMONES, LASTS, organ, ORGANS, REF, STEP_COUNT, T_END, TARGETS, valueAt, type Cause, type Hormone, type Organ, type Way } from './model';
import { CAUSE, HORMONE, ORGAN, QUANTITY, WAY } from './names';
import { drawDay, drawOrgans, drawTargets } from './scene-organ';
import { drawCourse, drawLoop, drawWays } from './scene-weg';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  photo(v, f.pic, { x: r.x + 14, y: r.y + r.h * 0.2, w: r.w - 28, h: r.h * 0.6 });
};

/**
 * Hormone und Stress: schneller und langsamer Weg, Verlauf im Blut, Organe bei Alarm,
 * passende Empfänger, Regelkreis, Tagesverlauf, Aufgaben. Blutzucker-Regelung: `blutzucker`.
 */
export default defineSimulation({
  id: 'stress-hormone',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  images: Object.fromEntries(['koerper', 'hund', 'mikrofon', 'basketball', 'schluessel'].map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'weg', label: L('Zwei Wege', 'Two pathways') },
        { value: 'verlauf', label: L('Schnell und langsam', 'Fast and slow') },
        { value: 'organe', label: L('Ruhe oder Alarm?', 'Rest or alarm?') },
        { value: 'ziel', label: L('Passende Empfänger', 'Matching receptors') },
        { value: 'regel', label: L('Die Bremse', 'The brake') },
        { value: 'tag', label: L('Cortisol am Tag', 'Cortisol during the day') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'weg',
    },
    { key: 'weg', type: 'choice', label: L('Weg', 'Pathway'), options: [{ value: 'nerv', label: WAY.nerv }, { value: 'hormon', label: WAY.hormon }], default: 'nerv', visibleIf: is('weg') },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 1, max: 5, step: 1, default: 3, visibleIf: is('weg') },
    { key: 'aus', type: 'choice', label: L('Auslöser', 'Trigger'), options: CAUSES.map((c) => ({ value: c, label: CAUSE[c] })), default: 'referat', visibleIf: is('verlauf') },
    { key: 'd', type: 'number', label: L('Dauer der Belastung', 'Duration of the strain'), unit: 'min', min: 5, max: 60, step: 5, default: 60, visibleIf: is('regel') },
    { key: 'br', type: 'boolean', label: L('Cortisol bremst', 'cortisol brakes'), default: true, visibleIf: is('regel') },
    { key: 't', type: 'number', label: L('Zeit', 'Time'), unit: 'min', min: 0, max: T_END, step: 1, default: 25, visibleIf: is('verlauf', 'regel') },
    { key: 'org', type: 'choice', label: L('Organ', 'Organ'), options: ORGANS.map((o) => ({ value: o, label: ORGAN[o] })), default: 'herz', visibleIf: is('organe') },
    { key: 's', type: 'number', label: L('Alarm', 'Alarm'), unit: '%', min: 0, max: 100, step: 1, default: 70, visibleIf: is('organe') },
    { key: 'ho', type: 'choice', label: L('Hormon', 'Hormone'), options: HORMONES.map((h) => ({ value: h, label: HORMONE[h] })), default: 'adrenalin', visibleIf: is('ziel') },
    { key: 'g', type: 'text', label: L('Vermutung', 'guess'), default: '', maxLength: 48, control: false },
    { key: 'h', type: 'number', label: L('Uhrzeit', 'Time of day'), min: 0, max: 24, step: 0.5, default: 7, visibleIf: is('tag') },
    ...QUIZ_PARAMS,
  ],
  actions: [{ id: 'weiter', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('weg') }, ...QUIZ_ACTIONS],
  hint: (v) =>
    v.mode === 'weg'
      ? L('Tippe die Schritte der Reihe nach an und vergleiche beide Wege.', 'Tap the steps one after another and compare both pathways.')
      : v.mode === 'verlauf'
        ? L('Ziehe die Zeit im Diagramm und beobachte das Blut.', 'Drag the time in the diagram and watch the blood.')
        : v.mode === 'organe'
          ? L('Ziehe von Ruhe zu Alarm und wähle ein Organ.', 'Drag from rest to alarm and choose an organ.')
          : v.mode === 'ziel'
            ? L('Wähle ein Hormon. Welche Zellen haben passende Empfänger?', 'Choose a hormone. Which cells have matching receptors?')
            : v.mode === 'regel'
              ? L('Schalte die Bremse aus und vergleiche die Kurven.', 'Switch off the brake and compare the curves.')
              : v.mode === 'tag'
                ? L('Ziehe die Uhrzeit durch den Tag.', 'Drag the time through the day.')
                : QUIZ_HINT,
  readouts: [
    { key: 'adr', label: L('Adrenalin', 'Adrenaline'), spoiler: true },
    { key: 'cor', label: L('Cortisol', 'Cortisol'), spoiler: true },
    { key: 'wert', label: L('Organ', 'Organ'), spoiler: true },
    { key: 'ziele', label: L('Reagierende Zellarten', 'Reacting cell types'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'nerv', label: L('Schneller Weg', 'Fast pathway'), values: { mode: 'weg', weg: 'nerv', st: 3 } },
    { id: 'hormon', label: L('Langsamer Weg', 'Slow pathway'), values: { mode: 'weg', weg: 'hormon', st: 3 } },
    { id: 'schreck', label: L('Kurzer Schreck', 'Short fright'), values: { mode: 'verlauf', aus: 'schreck', t: 3 } },
    { id: 'referat', label: L('Referat', 'Talk'), values: { mode: 'verlauf', aus: 'referat', t: 25 } },
    { id: 'herz', label: L('Herz bei Alarm', 'Heart during alarm'), values: { mode: 'organe', org: 'herz', s: 100 } },
    { id: 'darm', label: L('Darm in Ruhe', 'Intestine at rest'), values: { mode: 'organe', org: 'verdauung', s: 0 } },
    { id: 'acth', label: L('Ziel von ACTH', 'Target of ACTH'), values: { mode: 'ziel', ho: 'acth' } },
    { id: 'bremse', label: L('Mit Bremse', 'With brake'), values: { mode: 'regel', d: 60, br: true, t: 60 } },
    { id: 'ohne', label: L('Ohne Bremse', 'Without brake'), values: { mode: 'regel', d: 60, br: false, t: 60 } },
    { id: 'morgen', label: L('Am Morgen', 'In the morning'), values: { mode: 'tag', h: 7.5 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode !== 'ueben',
      update(changed, source) {
        if (source === 'input' && changed.has('weg') && p.st > STEP_COUNT[p.weg as Way]) ctx.set({ st: STEP_COUNT[p.weg as Way] });
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('weg-')) ctx.set({ weg: k as Way, st: 1 });
        else if (id.startsWith('st-')) ctx.set({ st: Number(k) });
        else if (id.startsWith('aus-')) ctx.set({ aus: k as Cause });
        else if (id.startsWith('org-')) ctx.set({ org: k as Organ });
        else if (id.startsWith('horm-')) ctx.set({ ho: k as Hormone, g: '' });
        else if (id.startsWith('zelle-') && ctx.hidden) {
          const old = p.g.split('.').filter(Boolean);
          ctx.set({ g: (old.includes(k) ? old.filter((x) => x !== k) : [...old, k]).join('.') });
        }
      },
      action(id) {
        if (id === 'weiter') ctx.set({ st: (Math.min(p.st, STEP_COUNT[p.weg as Way]) % STEP_COUNT[p.weg as Way]) + 1 });
      },
      readouts(mode) {
        const n = (x: number, d = 0) => ctx.fmt.num(x, d);
        const c = mode === 'verlauf' ? course(LASTS[p.aus as Cause]) : mode === 'regel' ? course(p.d, p.br) : null;
        ctx.readout('adr', c && mode === 'verlauf' ? `${n(valueAt(c.a, p.t) * 100)} %` : null);
        ctx.readout('cor', c ? `${n((valueAt(c.c, p.t) / REF) * 100)} %` : mode === 'tag' ? `${n(Math.round(daily(p.h) / 10) * 10)} nmol/l` : null);
        const o = p.org as Organ;
        ctx.readout('wert', mode === 'organe' ? `${ORGAN[o][ctx.lang]}: ${n(organ(o, p.s), QUANTITY[o][2])}${QUANTITY[o][1] ? ` ${QUANTITY[o][1]}` : ''}` : null);
        ctx.readout('ziele', mode === 'ziel' ? `${TARGETS[p.ho as Hormone].length}` : null);
      },
      draw(v, r, mode) {
        if (mode === 'weg') drawWays(v, r, p.weg as Way, p.st);
        else if (mode === 'verlauf') drawCourse(v, r, p.aus as Cause, p.t, (t) => ctx.set({ t }));
        else if (mode === 'organe') drawOrgans(v, r, p.org as Organ, p.s, (s) => ctx.set({ s }));
        else if (mode === 'ziel') drawTargets(v, r, p.ho as Hormone, p.g);
        else if (mode === 'regel') drawLoop(v, r, p.d, p.br, p.t, (t) => ctx.set({ t }));
        else drawDay(v, r, p.h, (h) => ctx.set({ h }));
      },
    });
  },
});
