import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { coord, speed, type Lang, type View } from './common';
import { addVelocities, classify, deltaPrime, interval, lorentz, positionAt, twins, velocityAt, type Motion } from './model';
import { PRESETS } from './presets';
import { causalMessage, drawCausal, separationName, type CausalState } from './scene-causal';
import { drawFrame, frameMessage, type FrameState, type FrameTopic } from './scene-frame';
import { drawMeasure, measureMessage, measureValues, type MeasureState } from './scene-measure';
import { drawQuiz, scoreText, showSolution } from './scene-quiz';
import { drawRead, motionName, readMessage, T_MAX, type ReadState } from './scene-read';
import { drawSimul, simulMessage, simulRows, timeRange, type SimulState } from './scene-simul';
import { drawTwins, twinMessage, twinTimes, type TwinLines, type TwinState } from './scene-twins';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'lesen' | 'system' | 'gleich' | 'masse' | 'kausal' | 'zwillinge' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const topic = (...t: FrameTopic[]) => (v: Values) => is('system')(v) && t.includes(v.th as FrameTopic);
const moving = (v: Values) => is('lesen')(v) && (v.ob === 'gleich' || v.ob === 'umkehr' || v.ob === 'licht' || v.ob === 'anfahr');
const option = <T extends string>(value: T, de: string, en = de) => ({ value, label: L(de, en) });

/**
 * Minkowski-Diagramme: Weltlinien lesen, ein zweites Bezugssystem, Gleichzeitigkeit,
 * Zeitdilatation und Längenkontraktion, Kausalität, Zwillinge und Aufgaben.
 */
export default defineSimulation({
  id: 'minkowski',
  animated: true,
  animatedIf: is('lesen', 'gleich', 'zwillinge'),
  layout: { aspect: 1.25, aspectNarrow: 0.6, aspectPhone: 0.45 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        option('lesen', 'Diagramm lesen', 'Reading'),
        option('system', 'Zweites System', 'Second frame'),
        option('gleich', 'Gleichzeitigkeit', 'Simultaneity'),
        option('masse', 'Zeit und Länge', 'Time and length'),
        option('kausal', 'Kausalität', 'Causality'),
        option('zwillinge', 'Zwillinge', 'Twins'),
        option('ueben', 'Üben', 'Practice'),
      ],
      default: 'lesen',
    },
    { key: 'ob', type: 'choice', label: L('Weltlinie', 'World line'), options: [option('ruhe', 'ruht', 'at rest'), option('gleich', 'gleichförmig', 'uniform'), option('licht', 'Licht', 'light'), option('umkehr', 'hin und zurück', 'there and back'), option('anfahr', 'beschleunigt', 'accelerating')], default: 'gleich', visibleIf: is('lesen') },
    { key: 'vb', type: 'number', label: L('Geschwindigkeit β = v/c', 'Speed β = v/c'), min: -0.9, max: 0.9, step: 0.1, default: 0.5, visibleIf: moving },
    { key: 'x0', type: 'number', label: L('Startort x₀', 'Start position x₀'), min: -3, max: 3, step: 0.5, default: -1, unit: 'Ls', visibleIf: is('lesen') },
    { key: 'tn', type: 'number', label: L('Zeitpunkt ct', 'Time ct'), min: 0, max: T_MAX, step: 0.1, default: 3, unit: 'Ls', visibleIf: is('lesen') },
    { key: 'lk', type: 'boolean', label: L('Lichtkegel', 'Light cone'), default: false, visibleIf: is('lesen') },
    { key: 'th', type: 'choice', label: L('Thema', 'Topic'), options: [option('ereignis', 'Ereignis ablesen', 'Read an event'), option('einheiten', 'Einheiten', 'Units'), option('addition', 'Geschwindigkeiten addieren', 'Adding velocities')], default: 'ereignis', visibleIf: is('system') },
    { key: 'b', type: 'number', label: L('Geschwindigkeit von S′, β', 'Speed of S′, β'), min: -0.8, max: 0.8, step: 0.05, default: 0.5, visibleIf: is('system') },
    { key: 'ex', type: 'number', label: L('Ereignis: Ort x', 'Event: position x'), min: -4, max: 5, step: 0.5, default: 2, unit: 'Ls', visibleIf: topic('ereignis') },
    { key: 'et', type: 'number', label: L('Ereignis: Zeit ct', 'Event: time ct'), min: -2, max: 6, step: 0.5, default: 3, unit: 'Ls', visibleIf: topic('ereignis') },
    { key: 'pa', type: 'boolean', label: L('Parallelen zum Ablesen', 'Parallels for reading'), default: true, visibleIf: topic('ereignis') },
    { key: 'lot', type: 'boolean', label: L('Falsches Ablesen mit Lot', 'Wrong reading with perpendicular'), default: false, visibleIf: topic('ereignis') },
    { key: 'hy', type: 'boolean', label: L('Einheitshyperbeln', 'Unit hyperbolas'), default: true, visibleIf: topic('einheiten') },
    { key: 'eq', type: 'boolean', label: L('Falsche Vermutung: Kreis', 'Wrong guess: circle'), default: false, visibleIf: topic('einheiten') },
    { key: 'u', type: 'number', label: L('Geschwindigkeit in S′, u′', 'Speed in S′, u′'), min: -0.95, max: 0.95, step: 0.05, default: 0.6, unit: 'c', visibleIf: topic('addition') },
    { key: 'gb', type: 'number', label: L('Geschwindigkeit des Zugs β', 'Speed of the train β'), min: 0, max: 0.8, step: 0.05, default: 0.6, visibleIf: is('gleich') },
    { key: 'gl', type: 'number', label: L('Ruhelänge des Zugs (× 300 m)', 'Rest length of the train (× 300 m)'), min: 2, max: 6, step: 1, default: 4, visibleIf: is('gleich') },
    { key: 'gw', type: 'choice', label: L('Gleichzeitig …', 'Simultaneous …'), options: [option('bahn', 'am Bahnsteig', 'on the platform'), option('zug', 'im Zug', 'in the train')], default: 'bahn', visibleIf: is('gleich') },
    { key: 'gs', type: 'boolean', label: L('Lichtsignale', 'Light signals'), default: true, visibleIf: is('gleich') },
    { key: 'gt', type: 'number', label: L('Zeitpunkt ct (µs)', 'Time ct (µs)'), min: -6, max: 10, step: 0.1, default: 2, visibleIf: is('gleich') },
    { key: 'mw', type: 'choice', label: L('Was wird gemessen?', 'What is measured?'), options: [option('uhr', 'Uhr', 'clock'), option('stab', 'Stab', 'rod')], default: 'uhr', visibleIf: is('masse') },
    { key: 'mr', type: 'choice', label: L('Es ruht in', 'It rests in'), options: [option('sp', 'S′'), option('s', 'S')], default: 'sp', visibleIf: is('masse') },
    { key: 'mb', type: 'number', label: L('Geschwindigkeit β', 'Speed β'), min: 0, max: 0.8, step: 0.05, default: 0.6, visibleIf: is('masse') },
    { key: 'ml', type: 'number', label: L('Uhrzeit τ (s) bzw. Ruhelänge L₀ (Ls)', 'Clock reading τ (s) or rest length L₀ (ls)'), min: 1, max: 4, step: 0.5, default: 2, visibleIf: is('masse') },
    { key: 'mh', type: 'boolean', label: L('Einheitshyperbel', 'Hyperbola'), default: true, visibleIf: is('masse') },
    { key: 'kx', type: 'number', label: L('Ereignis B: Δx', 'Event B: Δx'), min: -5, max: 5, step: 0.5, default: 2, unit: 'Ls', visibleIf: is('kausal') },
    { key: 'kt', type: 'number', label: L('Ereignis B: Δct', 'Event B: Δct'), min: -5, max: 5, step: 0.5, default: 4, unit: 'Ls', visibleIf: is('kausal') },
    { key: 'kb', type: 'number', label: L('Geschwindigkeit von S′, β', 'Speed of S′, β'), min: -0.95, max: 0.95, step: 0.05, default: 0.5, visibleIf: is('kausal') },
    { key: 'zb', type: 'number', label: L('Reisegeschwindigkeit β', 'Travel speed β'), min: 0.4, max: 0.95, step: 0.05, default: 0.8, visibleIf: is('zwillinge') },
    { key: 'zd', type: 'number', label: L('Entfernung bis zur Umkehr', 'Distance to the turnaround'), min: 2, max: 6, step: 0.5, default: 4, unit: 'Lj', visibleIf: is('zwillinge') },
    { key: 'zt', type: 'number', label: L('Erdzeit (Jahre)', 'Earth time (years)'), min: 0, max: 30, step: 0.5, default: 7, visibleIf: is('zwillinge') },
    { key: 'zl', type: 'choice', label: L('Linien', 'Lines'), options: [option('none', 'nur Wege', 'paths only'), option('gleich', 'Gleichzeitigkeit', 'simultaneity'), option('erde', 'Signale der Erde', 'signals from Earth'), option('schiff', 'Signale an die Erde', 'signals to Earth')], default: 'none', visibleIf: is('zwillinge') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: MAX_TASK, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('lesen')(v)
      ? L('Wähle eine Weltlinie und lass die Zeit laufen: Oben das Diagramm, unten der Raum.', 'Choose a world line and let time run: the diagram above, space below.')
      : is('system')(v)
        ? L('Ändere β und sieh, wie die Achsen von S′ kippen.', 'Change β and watch the axes of S′ tilt.')
        : is('gleich')(v)
          ? L('Welche Blitze sind gleichzeitig? Lass die Zeit laufen.', 'Which strikes are simultaneous? Let time run.')
          : is('masse')(v)
            ? L('Vergleiche Uhr und Stab, ruhend in S′ oder in S.', 'Compare clock and rod, resting in S′ or in S.')
            : is('kausal')(v)
              ? L('Verschiebe B und ändere β: Wann kehrt sich die Reihenfolge um?', 'Move B and change β: when is the order reversed?')
              : is('zwillinge')(v)
                ? L('Sage zuerst, wer jünger ist, dann prüfe es an den Eigenzeiten.', 'First say who is younger, then check with the proper times.')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 600);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const fmt = ctx.fmt;
    const tv = { lang, fmt, tr: (k: string) => ctx.t(k) };
    const mode = () => p.mode as Mode;
    const veiled = () => ctx.isHidden('res');

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    /** Gezeigter Zeitpunkt der drei bewegten Ansichten. */
    const play = { tn: Number(p.tn), gt: Number(p.gt), zt: Number(p.zt) };
    const score = { right: 0, total: 0, streak: 0 };

    const readState = (): ReadState => ({ obj: p.ob as Motion, beta: Number(p.vb), x0: Number(p.x0), now: Math.round(play.tn * 10) / 10, cone: Boolean(p.lk), hidden: veiled() });
    const frameState = (): FrameState => ({ topic: p.th as FrameTopic, beta: Number(p.b), ex: Number(p.ex), et: Number(p.et), par: Boolean(p.pa), lot: Boolean(p.lot), hyp: Boolean(p.hy), eq: Boolean(p.eq), u: Number(p.u), hidden: veiled() });
    const simulState = (): SimulState => ({ beta: Number(p.gb), l0: Number(p.gl), inTrain: p.gw === 'zug', now: Math.round(play.gt * 10) / 10, signals: Boolean(p.gs), hidden: veiled() });
    const measureState = (): MeasureState => ({ what: p.mw as 'uhr' | 'stab', inPrime: p.mr === 'sp', beta: Number(p.mb), size: Number(p.ml), hyp: Boolean(p.mh), hidden: veiled() });
    const causalState = (): CausalState => ({ dx: Number(p.kx), dct: Number(p.kt), beta: Number(p.kb), hidden: veiled() });
    const twinState = (): TwinState => ({ beta: Number(p.zb), d: Number(p.zd), now: Math.round(play.zt * 10) / 10, lines: p.zl as TwinLines, hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'lesen') return readMessage(tv, readState()).text;
      if (m === 'system') return frameMessage(tv, frameState()).text;
      if (m === 'gleich') return simulMessage(tv, simulState()).text;
      if (m === 'masse') return measureMessage(tv, measureState()).text;
      if (m === 'kausal') return causalMessage(tv, causalState()).text;
      if (m === 'zwillinge') return twinMessage(tv, twinState()).text;
      return scoreText(tv, score);
    }

    function result(): string | null {
      const m = mode();
      if (m === 'lesen') {
        const s = readState();
        return `${motionName(tv, s.obj)}: ct = ${fmt.num(s.now, 1)} Ls, x = ${coord(tv, positionAt(s.obj, s.x0, s.beta, s.now))} Ls, β = ${fmt.num(velocityAt(s.obj, s.beta, s.now), 2)}`;
      }
      if (m === 'system') {
        const s = frameState();
        if (s.topic === 'addition') return `u = ${speed(tv, addVelocities(s.u, s.beta))}`;
        if (s.topic === 'einheiten') return `1 ${lang === 'de' ? 'Einheit' : 'unit'} ≙ ${fmt.num(Math.sqrt((1 + s.beta * s.beta) / (1 - s.beta * s.beta)), 3)}`;
        const e = lorentz(s.ex, s.et, s.beta);
        return `x′ = ${coord(tv, e.x)} Ls, ct′ = ${coord(tv, e.ct)} Ls, s² = ${coord(tv, interval(s.ex, s.et))} Ls²`;
      }
      if (m === 'gleich') {
        const rows = simulRows(tv, simulState());
        return `Δt: S ${rows[2]![1]}, S′ ${rows[2]![2]}`;
      }
      if (m === 'masse') {
        const s = measureState();
        const v = measureValues(s);
        return `γ = ${fmt.num(v.factor, 3)}, ${coord(tv, v.rest)} → ${coord(tv, v.other)} ${s.what === 'uhr' ? 's' : 'Ls'}`;
      }
      if (m === 'kausal') {
        const s = causalState();
        const q = deltaPrime(s.dx, s.dct, s.beta);
        return `${separationName(tv, classify(s.dx, s.dct))}, Δct′ = ${coord(tv, q.ct)} Ls, Δx′ = ${coord(tv, q.x)} Ls`;
      }
      if (m === 'zwillinge') {
        const s = twinState();
        const t = twinTimes(s.beta, s.d);
        const yr = lang === 'de' ? 'a' : 'yr';
        return `${lang === 'de' ? 'Erde' : 'Earth'} ${fmt.num(t.earth, 1)} ${yr}, ${lang === 'de' ? 'Reisende' : 'traveller'} ${fmt.num(t.ship, 1)} ${yr}`;
      }
      return null;
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }

    function tap(id: string): void {
      const i = id.indexOf('-');
      const kind = id.slice(0, i);
      const a = id.slice(i + 1);
      if (ctx.locked) return;
      const on = a === '1';
      if (kind === 'ob') ctx.set({ ob: a as Motion });
      else if (kind === 'lk') ctx.set({ lk: on });
      else if (kind === 'th') ctx.set({ th: a as FrameTopic });
      else if (kind === 'pa') ctx.set({ pa: on });
      else if (kind === 'lot') ctx.set({ lot: on });
      else if (kind === 'hy') ctx.set({ hy: on });
      else if (kind === 'eq') ctx.set({ eq: on });
      else if (kind === 'gw') ctx.set({ gw: a as 'bahn' | 'zug' });
      else if (kind === 'gs') ctx.set({ gs: on });
      else if (kind === 'mw') ctx.set({ mw: a as 'uhr' | 'stab' });
      else if (kind === 'mr') ctx.set({ mr: a as 'sp' | 's' });
      else if (kind === 'mh') ctx.set({ mh: on });
      else if (kind === 'zl') ctx.set({ zl: a as TwinLines });
      else if (kind === 'k') {
        const [kx, kt] = a === 'zeit' ? [1, 3] : a === 'licht' ? [3, 3] : a === 'raum' ? [4, 2] : [1, -3];
        ctx.set({ kx, kt });
      } else if (kind === 'opt') ctx.set({ qa: a });
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let k = hits.length - 1; k >= 0; k--) {
          const { r } = hits[k]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[k]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = verdict === 'ok';
      verdict = res;
      if (res === 'invalid' || solved) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      const head = res === 'ok' ? (lang === 'de' ? 'Richtig!' : 'Correct!') : lang === 'de' ? 'Noch nicht richtig.' : 'Not yet right.';
      ctx.announce(`${head} ${showSolution({ verdict, tries }) ? task.solution[lang] : ''}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        for (const key of ['tn', 'gt', 'zt'] as const) if (fresh || changed.has(key) || changed.has('mode')) play[key] = Number(p[key]);
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= MAX_TASK ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (m !== 'lesen' && m !== 'gleich' && m !== 'zwillinge') {
          ctx.clock.pause();
          return;
        }
        if (prefersReducedMotion()) return;
        const step = Math.min(dt, 0.1);
        if (m === 'lesen') {
          play.tn += step * 0.9;
          if (play.tn > T_MAX) play.tn = 0;
        } else if (m === 'gleich') {
          const range = timeRange(simulState());
          play.gt += step * 1.2;
          if (play.gt > range.to || play.gt < range.from) play.gt = range.from;
        } else {
          const total = twins(Number(p.zb), Number(p.zd)).earth;
          play.zt += (step * total) / 10;
          if (play.zt > total) play.zt = 0;
        }
        ctx.readout('res', result());
        ctx.requestRender();
      },
      resetTime() {
        play.tn = Number(p.tn);
        play.gt = Number(p.gt);
        play.zt = Number(p.zt);
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt,
          tr: tv.tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'lesen') drawRead(v, r, readState());
        else if (m === 'system') drawFrame(v, r, frameState());
        else if (m === 'gleich') drawSimul(v, r, simulState());
        else if (m === 'masse') drawMeasure(v, r, measureState());
        else if (m === 'kausal') drawCausal(v, r, causalState());
        else if (m === 'zwillinge') drawTwins(v, r, twinState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
