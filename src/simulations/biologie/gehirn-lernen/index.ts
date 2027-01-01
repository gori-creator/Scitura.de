import { defineSimulation, prefersReducedMotion, type Rect } from '../../../sim-core';
import { bioStage, L, photo, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { ACTS, AREA_OF, DAYS, digits, fallen, known, reaction, RULER, strength, T_END, total, type Act, type Way } from './model';
import { ACT, AREA, WAY } from './names';
import { drawAreas, drawReflex, drawRuler, type Phase } from './scene-hirn';
import { drawForget, drawLink, drawSpan, type Span } from './scene-lernen';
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
 * Gehirn und Lernen: Bereiche, Reflex und bewusste Reaktion, Fall-Lineal, Merkspanne,
 * Vergessen und Wiederholen, Synapsen beim Lernen, Aufgaben. Ablauf an der Synapse: `synapse`; Lernen bei Tieren: `verhalten`.
 */
export default defineSimulation({
  id: 'gehirn-lernen',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  animated: true,
  animatedIf: (v) => v.mode !== 'vergessen' && v.mode !== 'ueben',
  images: Object.fromEntries(['hand-offen', 'hand-haelt', 'fussball', 'buch', 'trompete', 'vogelfeder', 'fahrrad', 'landkarte', 'schlafmaske', 'reflexhammer'].map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bereiche', label: L('Was macht welcher Teil?', 'Which part does what?') },
        { value: 'reflex', label: L('Reflex oder bewusst?', 'Reflex or conscious?') },
        { value: 'lineal', label: L('Reaktionstest', 'Reaction test') },
        { value: 'merken', label: L('Merken', 'Memory span') },
        { value: 'vergessen', label: L('Vergessen und wiederholen', 'Forgetting and repeating') },
        { value: 'verbindung', label: L('Lernen an der Synapse', 'Learning at the synapse') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bereiche',
    },
    { key: 'akt', type: 'choice', label: L('Tätigkeit', 'Activity'), options: ACTS.map((a) => ({ value: a, label: ACT[a] })), default: 'lesen', visibleIf: is('bereiche') },
    { key: 'b', type: 'text', label: L('Vermutung', 'guess'), default: '', maxLength: 12, control: false },
    { key: 'weg', type: 'choice', label: L('Art der Bewegung', 'Kind of movement'), options: [{ value: 'reflex', label: WAY.reflex }, { value: 'bewusst', label: WAY.bewusst }], default: 'reflex', visibleIf: is('reflex') },
    { key: 'z', type: 'number', label: L('Zeit', 'Time'), unit: 'ms', min: 0, max: T_END, step: 1, default: 12, visibleIf: is('reflex') },
    { key: 's', type: 'number', label: L('Fallstrecke', 'Distance fallen'), unit: 'cm', min: 0.5, max: RULER, step: 0.5, default: 20, visibleIf: is('lineal') },
    { key: 'n', type: 'number', label: L('Zahl der Ziffern', 'Number of digits'), min: 3, max: 12, step: 1, default: 5, visibleIf: is('merken') },
    { key: 'gr', type: 'boolean', label: L('in Dreiergruppen', 'in groups of three'), default: false, visibleIf: is('merken') },
    { key: 'tag', type: 'number', label: L('Tag', 'Day'), min: 0, max: DAYS, step: 1, default: 20, visibleIf: is('vergessen') },
    { key: 'w', type: 'number', label: L('Wiederholungen', 'Repetitions'), min: 0, max: 4, step: 1, default: 0, visibleIf: is('vergessen') },
    { key: 'ab', type: 'number', label: L('Abstand in Tagen', 'Gap in days'), min: 0, max: 7, step: 1, default: 3, visibleIf: (v) => v.mode === 'vergessen' && Number(v.w) > 0 },
    { key: 'u', type: 'number', label: L('Übungen', 'Practice sessions'), min: 0, max: 30, step: 1, default: 8, visibleIf: is('verbindung') },
    { key: 'p', type: 'number', label: L('Pause danach in Wochen', 'Break afterwards in weeks'), min: 0, max: 20, step: 1, default: 0, visibleIf: is('verbindung') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'ablauf', label: L('Signal starten', 'Start the signal'), primary: true, visibleIf: is('reflex') },
    { id: 'fallen', label: L('Lineal fallen lassen', 'Drop the ruler'), primary: true, visibleIf: is('lineal') },
    { id: 'zeigen', label: L('Neue Ziffern zeigen', 'Show new digits'), primary: true, visibleIf: is('merken') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'bereiche'
      ? L('Wähle eine Tätigkeit oder tippe einen Bereich des Gehirns an.', 'Choose an activity or tap an area of the brain.')
      : v.mode === 'reflex'
        ? L('Ziehe die Zeit auf der Achse und verfolge das Signal.', 'Drag the time on the axis and follow the signal.')
        : v.mode === 'lineal'
          ? L('Lass das Lineal fallen und tippe auf das Bild, sobald es sich bewegt.', 'Drop the ruler and tap the picture as soon as it moves.')
          : v.mode === 'merken'
            ? L('Präge dir die Ziffern ein und tippe sie danach ein.', 'Memorise the digits and then type them in.')
            : v.mode === 'vergessen'
              ? L('Ziehe im Diagramm durch die Tage und ändere die Wiederholungen.', 'Drag through the days in the diagram and change the repetitions.')
              : v.mode === 'verbindung'
                ? L('Ziehe im Diagramm die Zahl der Übungen.', 'Drag the number of practice sessions in the diagram.')
                : QUIZ_HINT,
  readouts: [
    { key: 'bereich', label: L('Besonders beteiligt', 'Especially involved'), spoiler: true },
    { key: 'dauer', label: L('Gesamte Dauer', 'Total duration'), spoiler: true },
    { key: 'zeit', label: L('Reaktionszeit', 'Reaction time'), spoiler: true },
    { key: 'kann', label: L('Noch gekonnt', 'Still known'), spoiler: true },
    { key: 'staerke', label: L('Stärke der Verbindung', 'Strength of the connection'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'lesen', label: L('Lesen', 'Reading'), values: { mode: 'bereiche', akt: 'lesen' } },
    { id: 'rad', label: L('Balancieren', 'Balancing'), values: { mode: 'bereiche', akt: 'rad' } },
    { id: 'knie', label: L('Kniesehnenreflex', 'Knee-jerk reflex'), values: { mode: 'reflex', weg: 'reflex', z: 12 } },
    { id: 'schuss', label: L('Bewusst schießen', 'Kicking consciously'), values: { mode: 'reflex', weg: 'bewusst', z: 80 } },
    { id: 'test', label: L('Reaktionstest', 'Reaction test'), values: { mode: 'lineal', s: 20 } },
    { id: 'einzeln', label: L('Ziffern einzeln', 'Single digits'), values: { mode: 'merken', n: 6, gr: false } },
    { id: 'gruppen', label: L('Ziffern in Gruppen', 'Digits in groups'), values: { mode: 'merken', n: 9, gr: true } },
    { id: 'nie', label: L('Nie wiederholt', 'Never repeated'), values: { mode: 'vergessen', w: 0, tag: 20 } },
    { id: 'stueck', label: L('Alles an einem Tag', 'All on one day'), values: { mode: 'vergessen', w: 3, ab: 0, tag: 20 } },
    { id: 'verteilt', label: L('Verteilt wiederholt', 'Spaced repetition'), values: { mode: 'vergessen', w: 3, ab: 3, tag: 20 } },
    { id: 'synapse', label: L('Starke Verbindung', 'Strong connection'), values: { mode: 'verbindung', u: 20, p: 0 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    // Ablauf des Signals, 1 s Anzeige entspricht 25 ms
    let running = false;
    let exact = 0;
    // Reaktionstest
    let phase: Phase = 'bereit';
    let wait = 0;
    let tries = 0;
    let started = 0;
    let down = 0;
    let caught: number[] = [];
    // Merkspanne
    let span: Span = 'bereit';
    let round = 1;
    let typed = '';
    let left = 1;
    const best: [number, number] = [0, 0];

    const drop = (): void => {
      if (prefersReducedMotion()) return;
      tries++;
      phase = 'warten';
      wait = 1.2 + ((tries * 0.618 + performance.now() / 977) % 1) * 2.4; // unvorhersehbare Wartezeit
      down = 0;
    };
    const grab = (): void => {
      if (phase === 'warten') {
        phase = 'frueh';
        ctx.announce(ctx.t('sayEarly'));
      } else if (phase === 'faellt') {
        const s = Math.max(0.5, Math.round(fallen(performance.now() - started) * 2) / 2);
        if (s > RULER) phase = 'vorbei';
        else {
          phase = 'gefangen';
          caught = [...caught, s].slice(-10);
          ctx.set({ s });
          if (!ctx.hidden) ctx.announce(`${ctx.fmt.num(reaction(s), 0)} ms`);
        }
      } else drop();
      ctx.requestRender();
    };
    const show = (): void => {
      round++;
      typed = '';
      span = 'zeigen';
      left = 1;
    };
    const seq = (): string => digits(round, p.n);

    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode === 'bereiche' || mode === 'verbindung' || (mode === 'reflex' && running) || (mode === 'lineal' && (phase === 'warten' || phase === 'faellt')) || (mode === 'merken' && span === 'zeigen'),
      tick(dt) {
        if (p.mode === 'reflex' && running) {
          exact += dt * (p.weg === 'reflex' ? 12 : 45);
          const end = total(p.weg as Way) + 20;
          if (exact >= end) running = false;
          ctx.set({ z: Math.min(end, Math.round(exact)) });
        } else if (p.mode === 'lineal') {
          if (phase === 'warten') {
            wait -= dt;
            if (wait <= 0) {
              phase = 'faellt';
              started = performance.now();
              ctx.announce(ctx.t('sayGrab'));
            }
          } else if (phase === 'faellt') {
            down = fallen(performance.now() - started);
            if (down > RULER + 12) phase = 'vorbei';
          }
        } else if (p.mode === 'merken' && span === 'zeigen') {
          left -= dt / (1.5 + p.n * 0.6);
          if (left <= 0) span = 'eingabe';
        }
      },
      update(changed, _source, info) {
        if (info.fresh || info.entered) {
          running = false;
          phase = 'bereit';
          span = 'bereit';
        }
        if (changed.has('n') || changed.has('gr')) span = 'bereit';
        if (changed.has('weg')) running = false;
        // Fallstrecke von Hand verstellt
        if (changed.has('s') && phase !== 'gefangen') phase = 'bereit';
      },
      reset() {
        caught = [];
        best[0] = best[1] = 0;
        phase = 'bereit';
        span = 'bereit';
        running = false;
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('akt-')) ctx.set({ akt: k as Act, b: '' });
        else if (id.startsWith('bereich-')) {
          if (ctx.hidden) ctx.set({ b: k });
          else ctx.set({ akt: ACTS.find((a) => AREA_OF[a] === k)! });
        } else if (id.startsWith('weg-')) ctx.set({ weg: k as Way, z: 0 });
        else if (id === 'greifen') grab();
        else if (id === 'zeigen') show();
        else if (id === 'verdecken') span = 'eingabe';
        else if (id === 'loeschen') typed = typed.slice(0, -1);
        else if (id.startsWith('ziffer-') && span === 'eingabe') {
          typed += k;
          if (typed.length === p.n) {
            const ok = typed === seq();
            span = ok ? 'richtig' : 'falsch';
            if (ok) best[p.gr ? 1 : 0] = Math.max(best[p.gr ? 1 : 0], p.n);
            ctx.announce(ctx.t(ok ? 'sayRight' : 'sayWrong'));
          }
        }
      },
      readouts(mode) {
        const n = (x: number, d = 0) => ctx.fmt.num(x, d);
        ctx.readout('bereich', mode === 'bereiche' ? AREA[AREA_OF[p.akt as Act]][ctx.lang] : null);
        ctx.readout('dauer', mode === 'reflex' ? `${total(p.weg as Way)} ms` : null);
        ctx.readout('zeit', mode === 'lineal' ? `${n(reaction(p.s))} ms` : null);
        ctx.readout('kann', mode === 'vergessen' ? `${n(known(p.tag, p.w, p.ab) * 100)} %` : null);
        ctx.readout('staerke', mode === 'verbindung' ? n(strength(p.u, p.p), 1) : null);
      },
      action(id) {
        if (id === 'ablauf') {
          if (prefersReducedMotion()) {
            // ohne Animation in festen Schritten weiter
            const end = total(p.weg as Way) + 20;
            ctx.set({ z: p.z >= end ? 0 : Math.min(end, p.z + (p.weg === 'reflex' ? 5 : 20)) });
          } else {
            exact = 0;
            running = true;
            ctx.set({ z: 0 });
          }
        } else if (id === 'fallen') drop();
        else if (id === 'zeigen') show();
      },
      draw(v, r, mode) {
        if (mode === 'bereiche') drawAreas(v, r, p.akt as Act, p.b);
        else if (mode === 'reflex')
          drawReflex(v, r, p.weg as Way, p.z, (z) => {
            running = false;
            ctx.set({ z });
          });
        else if (mode === 'lineal')
          drawRuler(v, r, phase, phase === 'faellt' ? down : phase === 'vorbei' ? RULER : p.s, caught, (s) => {
            phase = 'bereit';
            ctx.set({ s });
          });
        else if (mode === 'merken') drawSpan(v, r, span, seq(), typed, p.gr, best, Math.max(0, left));
        else if (mode === 'vergessen') drawForget(v, r, p.tag, p.w, p.ab, (tag) => ctx.set({ tag }));
        else drawLink(v, r, p.u, p.p, (u) => ctx.set({ u }));
      },
    });
  },
});
