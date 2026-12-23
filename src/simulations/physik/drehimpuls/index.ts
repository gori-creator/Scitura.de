import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { num, q, type Lang, type Tv, type View } from './common';
import { BODY_IDS, chairInertia, omegaOf, rad, rollTime, ROLLERS, rpsOf, TAU, type BodyId, type RollerId } from './model';
import { PRESETS } from './presets';
import { compareMessage, compareValues, drawCompare, T_MAX, type CompareState } from './scene-compare';
import { drawHit, hitCollision, hitMessage, HIT_TOPICS, type HitState, type HitTopic } from './scene-hit';
import { bodyValues, drawInertia, inertiaMessage, INERTIA_TOPICS, momentValues, rodValues, type InertiaState, type InertiaTopic } from './scene-inertia';
import { drawQuiz, showSolution } from './scene-quiz';
import { drawRoll, rollMessage, rollOf, type RollViewState } from './scene-roll';
import { drawSpin, spinMessage, spinRadius, spinValues, type SpinState } from './scene-spin';
import { drawTop, flyValues, gyroValues, planetValues, topMessage, TOP_TOPICS, type TopState, type TopTopic } from './scene-top';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'vergleich' | 'traegheit' | 'pirouette' | 'stoss' | 'rollen' | 'kreisel' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const tt = (...t: InertiaTopic[]) => (v: Values) => is('traegheit')(v) && t.includes(v.tt as InertiaTopic);
const st = (t: HitTopic) => (v: Values) => is('stoss')(v) && v.st === t;
const kt = (t: TopTopic) => (v: Values) => is('kreisel')(v) && v.kt === t;

/** Bewegt „Abspielen“ etwas? Beim Üben nicht, beim Drehmoment an der Tür auch nicht. */
export const moves = (v: Values): boolean => v.mode !== 'ueben' && !(v.mode === 'traegheit' && v.tt === 'moment') && !(v.mode === 'traegheit' && v.tt === 'koerper');

const range = <const K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, visibleIf: (v: Values) => boolean, unit?: string) =>
  ({ key, type: 'number' as const, label, min, max, step, default: def, unit, visibleIf });

/**
 * Drehimpuls und Trägheitsmoment: Vergleich mit der geraden Bewegung, Trägheitsmoment,
 * Drehstuhl, Drehstoß, Wettrollen, Kreisel und Bahnen, Aufgaben.
 */
export default defineSimulation({
  id: 'drehimpuls',
  animated: true,
  animatedIf: moves,
  layout: { aspect: 1.2, aspectNarrow: 0.56, aspectPhone: 0.45 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'vergleich', label: L('Gerade und Drehung', 'Straight and rotation') },
        { value: 'traegheit', label: L('Trägheitsmoment', 'Moment of inertia') },
        { value: 'pirouette', label: L('Drehstuhl', 'Swivel chair') },
        { value: 'stoss', label: L('Drehstoß', 'Rotational collision') },
        { value: 'rollen', label: L('Wettrollen', 'Rolling race') },
        { value: 'kreisel', label: L('Kreisel und Bahnen', 'Gyroscope and orbits') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'vergleich',
    },
    // Vergleich
    range('m', L('Masse m', 'Mass m'), 1, 10, 0.5, 2, is('vergleich'), 'kg'),
    range('F', L('Kraft F', 'Force F'), 1, 20, 0.5, 4, is('vergleich'), 'N'),
    range('J', L('Trägheitsmoment J', 'Moment of inertia J'), 0.5, 10, 0.5, 2, is('vergleich'), 'kg·m²'),
    range('M', L('Drehmoment M', 'Torque M'), 1, 20, 0.5, 4, is('vergleich'), 'N·m'),
    range('t', L('Zeit t', 'Time t'), 0, T_MAX, 0.1, 2, is('vergleich'), 's'),
    // Trägheitsmoment
    { key: 'tt', type: 'choice', label: L('Thema', 'Topic'), options: INERTIA_TOPICS.map((k) => ({ value: k, label: L(STRINGS.de[`tt_${k}`], STRINGS.en[`tt_${k}`]) })), default: 'stange', visibleIf: is('traegheit') },
    range('ma', L('Masse A', 'Mass A'), 0.5, 5, 0.5, 2, tt('stange'), 'kg'),
    range('ra', L('Abstand der Masse A', 'Distance of mass A'), 0, 1, 0.05, 0.8, tt('stange'), 'm'),
    range('mb', L('Masse B', 'Mass B'), 0.5, 5, 0.5, 2, tt('stange'), 'kg'),
    range('rb', L('Abstand der Masse B', 'Distance of mass B'), 0, 1, 0.05, 0.8, tt('stange'), 'm'),
    range('ms', L('Masse der Stange (2 m)', 'Mass of the rod (2 m)'), 0, 4, 0.5, 1, tt('stange'), 'kg'),
    range('md', L('Antreibendes Drehmoment', 'Driving torque'), 0.5, 10, 0.5, 2, tt('stange'), 'N·m'),
    { key: 'kb', type: 'choice', label: L('Körper', 'Body'), options: BODY_IDS.map((k) => ({ value: k, label: L(STRINGS.de[`bn_${k}`], STRINGS.en[`bn_${k}`]) })), default: 'zylinder', visibleIf: tt('koerper') },
    range('mk', L('Masse m', 'Mass m'), 0.5, 10, 0.5, 2, tt('koerper'), 'kg'),
    range('rk', L('Radius R (Stab: halbe Länge)', 'Radius R (rod: half length)'), 0.05, 0.5, 0.05, 0.2, tt('koerper'), 'm'),
    range('ax', L('Achse neben dem Schwerpunkt d', 'Axis offset from the centre d'), 0, 1, 0.05, 0, tt('koerper'), 'm'),
    range('fk', L('Kraft F', 'Force F'), 5, 200, 5, 50, tt('moment'), 'N'),
    range('rm', L('Abstand r von der Angel', 'Distance r from the hinge'), 0.05, 0.9, 0.05, 0.8, tt('moment'), 'm'),
    range('bw', L('Winkel β zwischen r und F', 'Angle β between r and F'), 0, 180, 5, 90, tt('moment'), '°'),
    // Drehstuhl
    range('hm', L('Masse je Hantel', 'Mass of each dumbbell'), 0, 5, 0.5, 3, is('pirouette'), 'kg'),
    range('r1', L('Abstand am Anfang', 'Distance at the start'), 0.2, 0.9, 0.05, 0.9, is('pirouette'), 'm'),
    range('r2', L('Abstand am Ende', 'Distance at the end'), 0.1, 0.9, 0.05, 0.2, is('pirouette'), 'm'),
    range('n1', L('Drehzahl am Anfang', 'Rotation rate at the start'), 0.2, 1.5, 0.1, 0.5, is('pirouette'), '1/s'),
    range('ph', L('Arme bewegen (Anfang → Ende)', 'Move the arms (start → end)'), 0, 100, 5, 100, is('pirouette'), '%'),
    { key: 'gr', type: 'choice', label: L('Diagramm', 'Graph'), options: [{ value: 'omega', label: L('Drehzahl', 'Rotation rate') }, { value: 'force', label: L('Armkraft', 'Arm force') }], default: 'omega', visibleIf: is('pirouette') },
    { key: 'ff', type: 'boolean', label: L('Vergleich: „Energie bleibt gleich“', 'Compare: “energy stays the same”'), default: false, visibleIf: is('pirouette') },
    // Drehstoß
    { key: 'st', type: 'choice', label: L('Versuch', 'Experiment'), options: HIT_TOPICS.map((k) => ({ value: k, label: L(STRINGS.de[`st_${k}`], STRINGS.en[`st_${k}`]) })), default: 'scheiben', visibleIf: is('stoss') },
    range('m1', L('Masse der unteren Scheibe', 'Mass of the lower disc'), 1, 10, 0.5, 4, st('scheiben'), 'kg'),
    range('d1', L('Radius der unteren Scheibe', 'Radius of the lower disc'), 0.1, 0.5, 0.05, 0.3, st('scheiben'), 'm'),
    range('s1', L('Drehzahl unten', 'Rotation rate below'), -5, 5, 0.5, 3, st('scheiben'), '1/s'),
    range('m2', L('Masse der oberen Scheibe', 'Mass of the upper disc'), 1, 10, 0.5, 2, st('scheiben'), 'kg'),
    range('d2', L('Radius der oberen Scheibe', 'Radius of the upper disc'), 0.1, 0.5, 0.05, 0.3, st('scheiben'), 'm'),
    range('s2', L('Drehzahl oben', 'Rotation rate above'), -5, 5, 0.5, 0, st('scheiben'), '1/s'),
    range('km', L('Masse des Karussells', 'Mass of the roundabout'), 50, 300, 10, 150, st('karussell'), 'kg'),
    range('kr', L('Radius des Karussells', 'Radius of the roundabout'), 1, 2.5, 0.1, 1.5, st('karussell'), 'm'),
    range('nk', L('Drehzahl vorher', 'Rotation rate before'), -1, 1, 0.05, 0, st('karussell'), '1/s'),
    range('pm', L('Masse der Person', 'Mass of the person'), 20, 100, 5, 40, st('karussell'), 'kg'),
    range('pv', L('Lauftempo v', 'Running speed v'), 0, 5, 0.1, 3, st('karussell'), 'm/s'),
    range('bet', L('Winkel β zum Radius', 'Angle β to the radius'), 0, 90, 5, 90, st('karussell'), '°'),
    range('sp', L('Ablauf (Kontakt bei 50 %)', 'Progress (contact at 50 %)'), 0, 100, 1, 100, is('stoss'), '%'),
    // Rollen
    range('al', L('Neigung α', 'Slope α'), 5, 45, 1, 15, is('rollen'), '°'),
    range('bm', L('Masse der Körper', 'Mass of the bodies'), 0.2, 5, 0.2, 1, is('rollen'), 'kg'),
    range('br', L('Radius der Körper', 'Radius of the bodies'), 2, 20, 1, 5, is('rollen'), 'cm'),
    range('mu', L('Haftreibungszahl μ', 'Static friction coefficient μ'), 0.05, 1, 0.05, 0.5, is('rollen')),
    { key: 'bk', type: 'choice', label: L('Körper für die Werte', 'Body for the values'), options: ROLLERS.map((k) => ({ value: k, label: L(STRINGS.de[`rn_${k}`], STRINGS.en[`rn_${k}`]) })), default: 'kugel', visibleIf: is('rollen') },
    { key: 'zw', type: 'boolean', label: L('Zweite Kugel: doppelte Masse, halber Radius', 'Second ball: twice the mass, half the radius'), default: false, visibleIf: is('rollen') },
    range('tr', L('Zeit seit dem Start', 'Time since the start'), 0, 3, 0.02, 1.2, is('rollen'), 's'),
    // Kreisel und Bahnen
    { key: 'kt', type: 'choice', label: L('Thema', 'Topic'), options: TOP_TOPICS.map((k) => ({ value: k, label: L(STRINGS.de[`kt_${k}`], STRINGS.en[`kt_${k}`]) })), default: 'felge', visibleIf: is('kreisel') },
    range('wm', L('Masse der Felge', 'Mass of the rim'), 1, 5, 0.5, 2, kt('felge'), 'kg'),
    range('wr', L('Radius der Felge', 'Radius of the rim'), 0.2, 0.35, 0.01, 0.3, kt('felge'), 'm'),
    range('wd', L('Abstand Seil – Radmitte', 'Distance rope – wheel centre'), 0.05, 0.3, 0.01, 0.15, kt('felge'), 'm'),
    range('wn', L('Eigendrehung', 'Spin'), 0, 10, 0.5, 5, kt('felge'), '1/s'),
    range('ps', L('Stellung der Achse', 'Position of the axle'), 0, 360, 5, 30, kt('felge'), '°'),
    range('pa', L('Große Halbachse a', 'Semi-major axis a'), 0.5, 5, 0.1, 2, kt('planet'), 'AE'),
    range('pe', L('Exzentrizität e', 'Eccentricity e'), 0, 0.9, 0.05, 0.6, kt('planet')),
    range('pp', L('Zeit (Anteil der Umlaufzeit)', 'Time (fraction of the period)'), 0, 100, 1, 10, kt('planet'), '%'),
    range('vm', L('Masse m', 'Mass m'), 0.5, 5, 0.5, 2, kt('vorbei'), 'kg'),
    range('vv', L('Geschwindigkeit v', 'Speed v'), 0.5, 5, 0.5, 3, kt('vorbei'), 'm/s'),
    range('vb', L('Abstand der Bahn b', 'Distance of the path b'), 0, 3, 0.25, 1.5, kt('vorbei'), 'm'),
    range('vx', L('Ort x auf der Geraden', 'Position x on the line'), -4, 4, 0.25, -2, kt('vorbei'), 'm'),
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('vergleich')(v)
      ? L('Stelle m = J und F = M ein: Beide Bewegungen laufen mit denselben Zahlen.', 'Set m = J and F = M: both motions run with the same numbers.')
      : is('traegheit')(v)
        ? L('Verschiebe Massen oder Achse: Was macht J groß?', 'Move masses or axis: what makes J large?')
        : is('pirouette')(v)
          ? L('Sage voraus, was mit der Energie passiert, bevor du die Arme heranziehst.', 'Predict what happens to the energy before pulling the arms in.')
          : is('stoss')(v)
            ? L('Zieh den Ablauf von „vorher“ zu „nachher“. Welche Größe bleibt?', 'Move the progress from “before” to “after”. Which quantity stays?')
            : is('rollen')(v)
              ? L('Tippe vorher, wer zuerst unten ist, dann „Abspielen“.', 'Guess the winner first, then press “Play”.')
              : is('kreisel')(v)
                ? L('Wähle Radfelge, Komet oder Vorbeiflug.', 'Choose bicycle rim, comet or fly-by.')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 640);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv: Tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Sekunden, die seit „Abspielen“ vergangen sind (Vergleich, Rollen, Stoß, Komet). */
    let run = 0;
    /** Zusätzlicher Drehwinkel durch das Abspielen (rad). */
    let spin = 0;
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const playing = () => run !== 0 || spin !== 0;

    const compareState = (): CompareState => ({
      mass: Number(p.m),
      force: Number(p.F),
      j: Number(p.J),
      torque: Number(p.M),
      // Beim Abspielen läuft die Zeit von 0 bis zum Ende und beginnt von vorn
      t: playing() ? Math.min(T_MAX, Math.round(((Number(p.t) + run) % (T_MAX + 0.6)) * 10) / 10) : Number(p.t),
      hidden: veiled(),
    });
    const inertiaState = (): InertiaState => {
      const s: InertiaState = {
        topic: p.tt as InertiaTopic,
        rodMass: Number(p.ms),
        ma: Number(p.ma),
        ra: Number(p.ra),
        mb: Number(p.mb),
        rb: Number(p.rb),
        md: Number(p.md),
        body: p.kb as BodyId,
        mass: Number(p.mk),
        radius: Number(p.rk),
        d: Number(p.ax),
        force: Number(p.fk),
        r: Number(p.rm),
        beta: Number(p.bw),
        doorMass: 20,
        angle: 0.55,
        hidden: veiled(),
      };
      // Die Stange dreht sich in Zeitlupe; je größer J, desto langsamer
      s.angle = 0.55 + (spin * Math.min(3, rodValues(s).alpha)) / 2;
      return s;
    };
    const spinState = (): SpinState => ({
      mass: Number(p.hm),
      r1: Number(p.r1),
      r2: Number(p.r2),
      part: Number(p.ph) / 100,
      n1: Number(p.n1),
      graph: p.gr === 'force' ? 'force' : 'omega',
      wrong: Boolean(p.ff),
      angle: 0.3 + spin,
      hidden: veiled(),
    });
    const hitState = (): HitState => ({
      topic: p.st as HitTopic,
      m1: Number(p.m1),
      r1: Number(p.d1),
      n1: Number(p.s1),
      m2: Number(p.m2),
      r2: Number(p.d2),
      n2: Number(p.s2),
      mk: Number(p.km),
      rk: Number(p.kr),
      nk: Number(p.nk),
      mp: Number(p.pm),
      vp: Number(p.pv),
      beta: Number(p.bet),
      // Beim Abspielen läuft der Stoß in 4 Sekunden durch und beginnt von vorn
      progress: playing() ? Math.min(1, (((Number(p.sp) / 100) * 4 + run) % 5) / 4) : Number(p.sp) / 100,
      angle: spin,
      hidden: veiled(),
    });
    const rollState = (): RollViewState => {
      const s: RollViewState = {
        alpha: Number(p.al),
        mass: Number(p.bm),
        radius: Number(p.br) / 100,
        mu: Number(p.mu),
        body: p.bk as RollerId,
        second: Boolean(p.zw),
        t: Number(p.tr),
        hidden: veiled(),
      };
      if (playing()) {
        const slowest = Math.max(...ROLLERS.map((id) => rollTime(rollOf(s, id).a)));
        s.t = Math.round(((Number(p.tr) + run) % (slowest + 0.8)) * 50) / 50;
      }
      return s;
    };
    const topState = (): TopState => {
      const s: TopState = {
        topic: p.kt as TopTopic,
        wm: Number(p.wm),
        wr: Number(p.wr),
        wd: Number(p.wd),
        wn: Number(p.wn),
        psi: rad(Number(p.ps)),
        pa: Number(p.pa),
        pe: Number(p.pe),
        phase: (Number(p.pp) / 100 + run / 8) % 1,
        vm: Number(p.vm),
        vv: Number(p.vv),
        vb: Number(p.vb),
        vx: Number(p.vx),
        hidden: veiled(),
      };
      // Präzession in Echtzeit, aber höchstens eine Runde in 4 Sekunden
      const omega = gyroValues(s).omega;
      if (omega !== null) s.psi += Math.min(TAU / 4, omega) * run;
      // Das Teilchen läuft auf seiner Geraden hin und wieder von vorn
      if (playing()) s.vx = ((((Number(p.vx) + 4 + s.vv * run * 0.5) % 8) + 8) % 8) - 4;
      return s;
    };

    function message(): string {
      switch (mode()) {
        case 'vergleich':
          return compareMessage(tv, compareState()).text;
        case 'traegheit':
          return inertiaMessage(tv, inertiaState()).text;
        case 'pirouette':
          return spinMessage(tv, spinState()).text;
        case 'stoss':
          return hitMessage(tv, hitState()).text;
        case 'rollen':
          return rollMessage(tv, rollState()).text;
        case 'kreisel':
          return topMessage(tv, topState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }
    function result(): string | null {
      switch (mode()) {
        case 'vergleich': {
          const { lin, rot } = compareValues(compareState());
          return `v = ${q(tv, lin.vel, 'm/s')}, ω = ${q(tv, rot.vel, 'rad/s')}, p = ${q(tv, lin.momentum, 'kg·m/s')}, L = ${q(tv, rot.momentum, 'kg·m²/s')}`;
        }
        case 'traegheit': {
          const s = inertiaState();
          if (s.topic === 'stange') {
            const w = rodValues(s);
            return `J = ${q(tv, w.total, 'kg·m²')}, α = ${q(tv, w.alpha, 'rad/s²')}`;
          }
          if (s.topic === 'koerper') return `J = ${q(tv, bodyValues(s).j, 'kg·m²')}`;
          const w = momentValues(s);
          return `M = ${q(tv, w.m, 'N·m')}, h = ${q(tv, w.h, 'm')}`;
        }
        case 'pirouette': {
          const s = spinState();
          const w = spinValues(s);
          return `r = ${q(tv, spinRadius(s), 'm')}: J = ${q(tv, chairInertia(s.mass, spinRadius(s)), 'kg·m²')}, n = ${q(tv, rpsOf(w.w2), '1/s')}, W = ${q(tv, w.work, 'J')}`;
        }
        case 'stoss': {
          const c = hitCollision(hitState());
          return `ω = ${q(tv, c.w, 'rad/s')}, L = ${q(tv, c.L, 'kg·m²/s')}, Q = ${q(tv, c.heat, 'J')}`;
        }
        case 'rollen': {
          const s = rollState();
          const w = rollOf(s);
          return `${tr(`rn_${s.body}`)}: a = ${q(tv, w.a, 'm/s²')}, t = ${q(tv, rollTime(w.a), 's')}`;
        }
        case 'kreisel': {
          const s = topState();
          if (s.topic === 'felge') {
            const g = gyroValues(s);
            return g.omega === null ? `L = ${num(tv, 0)}` : `Ω = ${q(tv, g.omega, 'rad/s')}, L = ${q(tv, g.L, 'kg·m²/s')}`;
          }
          if (s.topic === 'planet') {
            const { o } = planetValues(s);
            return `v_P = ${q(tv, o.vp / 1000, 'km/s')}, v_A = ${q(tv, o.va / 1000, 'km/s')}`;
          }
          return `L = ${q(tv, flyValues(s).L, 'kg·m²/s')}`;
        }
        default:
          return null;
      }
    }
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      run = 0;
      spin = 0;
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'opt') ctx.set({ qa: a });
      else if (ctx.locked) return;
      else if (kind === 'tt') ctx.set({ tt: a as 'stange' });
      else if (kind === 'st') ctx.set({ st: a as 'scheiben' });
      else if (kind === 'kt') ctx.set({ kt: a as 'felge' });
      else if (kind === 'bk') ctx.set({ bk: a as 'kugel' });
      refresh();
      if (mode() !== 'ueben') ctx.announce(message());
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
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
      const solution = showSolution({ verdict, tries, veiled: ctx.taskMode }) ? task.solution[lang] : '';
      ctx.announce(`${tr(res === 'ok' ? 'qOk' : 'qNo')} ${solution}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        // Jede Änderung der Einstellungen hält die Bewegung an und zeigt den gewählten Zustand
        if (fresh || changed.size > 0) halt();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!moves(p as unknown as Values)) {
          ctx.clock.pause();
          return;
        }
        const step = Math.min(dt, 0.2) * (prefersReducedMotion() ? 0.3 : 1);
        run += step;
        // Drehwinkel: Bildgeschwindigkeit gedeckelt, damit man die Drehung verfolgen kann
        if (mode() === 'pirouette') spin += step * Math.min(9, omegaOf(Number(p.n1)) * (chairInertia(Number(p.hm), Number(p.r1)) / chairInertia(Number(p.hm), spinRadius(spinState()))));
        else if (mode() === 'stoss') {
          const s = hitState();
          const c = hitCollision(s);
          const w = s.progress >= 0.5 ? c.w : c.L1 / c.j1;
          spin += step * Math.max(-8, Math.min(8, w));
        } else spin += step * 1.6;
        refresh();
      },
      resetTime() {
        halt();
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
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'vergleich') drawCompare(v, r, compareState());
        else if (m === 'traegheit') drawInertia(v, r, inertiaState());
        else if (m === 'pirouette') drawSpin(v, r, spinState());
        else if (m === 'stoss') drawHit(v, r, hitState());
        else if (m === 'rollen') drawRoll(v, r, rollState());
        else if (m === 'kreisel') drawTop(v, r, topState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score, veiled: ctx.taskMode });
        // Alle Knöpfe im Bild sind auch über die Tastatur erreichbar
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
