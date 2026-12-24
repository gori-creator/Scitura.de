/**
 * Standardmodell der Teilchenphysik: Teilchentafel, Hadronen aus Quarks, Wechselwirkungen,
 * Erhaltungssätze, Beta-Zerfall im Quarkbild, Nachweis im Detektor und Aufgaben.
 */
import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import {
  analyse,
  BETA_CASES,
  BETA_IDS,
  betaResult,
  combine,
  DET_IDS,
  DETECTOR,
  FORCE_IDS,
  INTERACTIONS,
  PARTICLE_IDS,
  PARTICLES,
  pairKinetic,
  particle,
  PROBES,
  QUARK_IDS,
  quarkShare,
  REACTION_IDS,
  reaction,
  REACTIONS,
  type BetaId,
  type DetId,
  type ForceId,
  type Probe,
} from './model';
import { PRESETS } from './presets';
import { betaMessage, drawBeta, energyValue, type BetaState } from './scene-beta';
import { detectorMessage, drawDetector, radiusText, type DetectorState } from './scene-detector';
import { drawForce, EXP_MAX, EXP_MIN, forceMessage, type ForceState } from './scene-force';
import { CYCLE, drawHadron, hadronMessage, hadronName, QUICK, quarksOf, type HadronState } from './scene-hadron';
import { drawQuiz, scoreText, showSolution } from './scene-quiz';
import { drawReaction, equation, reactionMessage, revealed, type ReactionState } from './scene-reaction';
import { chargeOf, drawTable, nameOf, tableMessage, type TableState } from './scene-table';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';
import { charge3Text, massText } from './model';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'tafel' | 'hadron' | 'kraefte' | 'umwandlung' | 'beta' | 'detektor' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const option = <T extends string>(value: T, de: string, en = de) => ({ value, label: L(de, en) });
const quarkOptions = [
  option('0', 'leer', 'empty'),
  ...QUARK_IDS.map((q) => option(q, q.length === 2 ? `${particle(q[0]!).asym} (Anti-${q[0]})` : q, q.length === 2 ? `${particle(q[0]!).asym} (anti-${q[0]})` : q)),
];
/** Fester Stand der Animationen bei reduzierter Bewegung und nach dem Laden. */
const REST = 0.8;

export default defineSimulation({
  id: 'standardmodell',
  animated: true,
  animatedIf: (v) => is('hadron', 'kraefte', 'umwandlung', 'beta', 'detektor')(v),
  layout: { aspect: 1.25, aspectNarrow: 0.62, aspectPhone: 0.52 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        option('tafel', 'Teilchentafel', 'Particle table'),
        option('hadron', 'Quarks zu Hadronen', 'Quarks to hadrons'),
        option('kraefte', 'Wechselwirkungen', 'Interactions'),
        option('umwandlung', 'Erhaltungssätze', 'Conservation laws'),
        option('beta', 'Beta-Zerfall', 'Beta decay'),
        option('detektor', 'Nachweis', 'Detection'),
        option('ueben', 'Üben', 'Practice'),
      ],
      default: 'tafel',
    },
    { key: 'teil', type: 'choice', label: L('Teilchen', 'Particle'), options: PARTICLES.map((q) => ({ value: q.id, label: q.name })), default: 'e', visibleIf: is('tafel') },
    { key: 'anti', type: 'boolean', label: L('Antiteilchen', 'Antiparticles'), default: false, visibleIf: is('tafel') },
    { key: 'zeige', type: 'choice', label: L('In den Feldern', 'In the cells'), options: [option('m', 'Masse', 'mass'), option('q', 'Ladung', 'charge'), option('f', 'Wechselwirkungen', 'interactions')], default: 'm', visibleIf: is('tafel') },
    { key: 'q1', type: 'choice', label: L('Platz 1', 'Slot 1'), options: quarkOptions, default: 'u', visibleIf: is('hadron') },
    { key: 'q2', type: 'choice', label: L('Platz 2', 'Slot 2'), options: quarkOptions, default: 'u', visibleIf: is('hadron') },
    { key: 'q3', type: 'choice', label: L('Platz 3', 'Slot 3'), options: quarkOptions, default: 'd', visibleIf: is('hadron') },
    { key: 'farbe', type: 'boolean', label: L('Farbladung zeigen', 'Show colour charge'), default: true, visibleIf: is('hadron') },
    { key: 'ww', type: 'choice', label: L('Wechselwirkung', 'Interaction'), options: [option('st', 'stark', 'strong'), option('em', 'elektromagnetisch', 'electromagnetic'), option('sw', 'schwach', 'weak'), option('gr', 'Gravitation', 'gravity')], default: 'em', visibleIf: is('kraefte') },
    { key: 'pt', type: 'choice', label: L('Testteilchen', 'Test particle'), options: [option('e', 'Elektron', 'electron'), option('nu', 'Neutrino'), option('u', 'Up-Quark', 'up quark'), option('p', 'Proton', 'proton'), option('n', 'Neutron', 'neutron'), option('gamma', 'Photon', 'photon')], default: 'e', visibleIf: is('kraefte') },
    { key: 'd', type: 'number', label: L('Abstand 10^x m', 'Distance 10^x m'), min: EXP_MIN, max: EXP_MAX, step: 0.1, default: -15, visibleIf: is('kraefte') },
    { key: 'rk', type: 'choice', label: L('Umwandlung', 'Reaction'), options: REACTIONS.map((r) => ({ value: r.id, label: L(`${equation(r)} (${r.title.de})`, `${equation(r)} (${r.title.en})`) })), default: 'beta', visibleIf: is('umwandlung') },
    { key: 'vd', type: 'boolean', label: L('Erst selbst urteilen', 'Guess first'), default: false, visibleIf: is('umwandlung') },
    { key: 'ur', type: 'choice', label: L('Deine Vermutung', 'Your guess'), options: [option('', 'noch keine', 'none yet'), option('ja', 'erlaubt', 'allowed'), option('nein', 'verboten', 'forbidden')], default: '', visibleIf: (v) => is('umwandlung')(v) && v.vd === true },
    { key: 'bz', type: 'choice', label: L('Zerfall', 'Decay'), options: BETA_IDS.map((id) => ({ value: id, label: BETA_CASES[id].name })), default: 'n', visibleIf: is('beta') },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 3, step: 1, default: 0, visibleIf: is('beta') },
    { key: 'dt', type: 'choice', label: L('Nachweisgerät', 'Instrument'), options: [option('sch', 'Schichtendetektor', 'layered detector'), option('bk', 'Blasenkammer', 'bubble chamber')], default: 'sch', visibleIf: is('detektor') },
    { key: 'dp', type: 'choice', label: L('Teilchen', 'Particle'), options: DET_IDS.map((id) => ({ value: id, label: L(`${DETECTOR[id].name.de} ${DETECTOR[id].sym}`, `${DETECTOR[id].name.en} ${DETECTOR[id].sym}`) })), default: 'mu', visibleIf: (v) => is('detektor')(v) && v.dt === 'sch' },
    { key: 'pg', type: 'number', label: L('Impuls', 'Momentum'), min: 0.5, max: 100, step: 0.5, default: 10, unit: 'GeV/c', visibleIf: (v) => is('detektor')(v) && v.dt === 'sch' },
    { key: 'bf', type: 'number', label: L('Magnetfeld', 'Magnetic field'), min: 0, max: 4, step: 0.1, default: 3.8, unit: 'T', visibleIf: (v) => is('detektor')(v) && v.dt === 'sch' },
    { key: 'E', type: 'number', label: L('Energie des Photons', 'Photon energy'), min: 0.5, max: 10, step: 0.1, default: 4, unit: 'MeV', visibleIf: (v) => is('detektor')(v) && v.dt === 'bk' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: MAX_TASK, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'again', label: L('Nochmal abspielen', 'Play again'), primary: true, visibleIf: is('beta', 'detektor') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('tafel')(v)
      ? L('Tippe ein Teilchen an. Schalte auf Antiteilchen um: Was ändert sich?', 'Tap a particle. Switch to antiparticles: what changes?')
      : is('hadron')(v)
        ? L('Tippe einen Platz an, um das Quark zu wechseln. Wann entsteht ein Teilchen?', 'Tap a slot to change the quark. When is a particle formed?')
        : is('kraefte')(v)
          ? L('Vergleiche die Reichweiten und verschiebe den Abstand.', 'Compare the ranges and move the distance.')
          : is('umwandlung')(v)
            ? L('Prüfe jede Zahl vorher und nachher. Schalte „Erst selbst urteilen“ ein.', 'Check every number before and after. Turn on “Guess first”.')
            : is('beta')(v)
              ? L('Gehe die vier Schritte durch: Wann entstehen Elektron und Antineutrino?', 'Go through the four steps: when are electron and antineutrino created?')
              : is('detektor')(v)
                ? L('Wähle Teilchen, Impuls und Feld. Woran erkennt man es?', 'Choose particle, momentum and field. How is it recognised?')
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
    let phase = REST;
    const score = { right: 0, total: 0, streak: 0 };

    const clamp = (x: unknown, min: number, max: number, def: number): number => {
      const n = Number(x);
      return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : def;
    };
    const tableState = (): TableState => ({ id: particle(String(p.teil)).id, anti: Boolean(p.anti), show: p.zeige === 'q' || p.zeige === 'f' ? p.zeige : 'm' });
    const hadronState = (): HadronState => ({ slots: [p.q1, p.q2, p.q3].map((q) => ((CYCLE as readonly string[]).includes(String(q)) ? String(q) : '0')), colour: Boolean(p.farbe), hidden: veiled() });
    const forceState = (): ForceState => ({ force: (FORCE_IDS as readonly string[]).includes(String(p.ww)) ? (p.ww as ForceId) : 'em', probe: (PROBES as readonly string[]).includes(String(p.pt)) ? (p.pt as Probe) : 'e', exp: clamp(p.d, EXP_MIN, EXP_MAX, -15) });
    const reactionState = (): ReactionState => ({ id: REACTION_IDS.includes(String(p.rk)) ? String(p.rk) : 'beta', guess: p.vd ? String(p.ur) : '', veil: Boolean(p.vd), hidden: veiled() });
    const betaState = (): BetaState => ({ id: (BETA_IDS as readonly string[]).includes(String(p.bz)) ? (p.bz as BetaId) : 'n', step: Math.round(clamp(p.st, 0, 3, 0)), hidden: veiled() });
    const detState = (): DetectorState => ({ view: p.dt === 'bk' ? 'bk' : 'sch', particle: (DET_IDS as readonly string[]).includes(String(p.dp)) ? (p.dp as DetId) : 'mu', p: clamp(p.pg, 0.5, 100, 10), B: clamp(p.bf, 0, 4, 3.8), E: clamp(p.E, 0.5, 10, 4), hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'tafel') return tableMessage(tv, tableState()).text;
      if (m === 'hadron') return hadronMessage(tv, hadronState()).text;
      if (m === 'kraefte') return forceMessage(tv, forceState()).text;
      if (m === 'umwandlung') return reactionMessage(tv, reactionState()).text;
      if (m === 'beta') return betaMessage(tv, betaState()).text;
      if (m === 'detektor') return detectorMessage(tv, detState()).text;
      return scoreText(tv, score);
    }

    function result(): string | null {
      const m = mode();
      const de = lang === 'de';
      if (m === 'tafel') {
        const s = tableState();
        const q = particle(s.id);
        return `${nameOf(tv, q, s.anti)}: ${de ? 'Ladung' : 'charge'} ${charge3Text(chargeOf(q, s.anti))} e, ${de ? 'Masse' : 'mass'} ${massText(q.mass, (x, d) => fmt.num(x, d))}`;
      }
      if (m === 'hadron') {
        const h = combine(quarksOf(hadronState()));
        const share = quarkShare(h);
        return h.kind === 'none' ? null : `${hadronName(tv, h)}; Q = ${charge3Text(h.q3)} e${share === null ? '' : `; ${de ? 'Quarkmassen' : 'quark masses'} ${fmt.num(share * 100, share < 0.1 ? 1 : 0)} %`}`;
      }
      if (m === 'kraefte') {
        const it = INTERACTIONS[forceState().force];
        return `${it.name[lang]}: ${it.range[lang]}`;
      }
      if (m === 'umwandlung') {
        const s = reactionState();
        if (!revealed(s)) return null;
        const a = analyse(reaction(s.id));
        return a.verdict === 'forbidden' ? (de ? 'verboten' : 'forbidden') : a.verdict === 'osc' ? (de ? 'beobachtet (Oszillation)' : 'observed (oscillation)') : de ? 'erlaubt' : 'allowed';
      }
      if (m === 'beta') {
        const r = betaResult(betaState().id);
        return r.possible ? `${de ? 'Energie' : 'energy'} ${energyValue(tv, r.emax)}` : de ? 'nicht möglich' : 'not possible';
      }
      if (m === 'detektor') {
        const s = detState();
        if (s.view === 'bk') {
          const Ek = pairKinetic(s.E);
          return Ek > 0 ? `${de ? 'je Teilchen' : 'each particle'} ${fmt.num(Ek, 2)} MeV` : de ? 'keine Paarbildung' : 'no pair production';
        }
        return `${de ? 'Bahnradius' : 'radius'} ${radiusText(tv, s)}`;
      }
      return null;
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const i = id.indexOf('-');
      const kind = i < 0 ? id : id.slice(0, i);
      const a = i < 0 ? '' : id.slice(i + 1);
      if (ctx.locked) return;
      if (kind === 'teil' && PARTICLE_IDS.includes(a)) ctx.set({ teil: a as (typeof p)['teil'] });
      else if (kind === 'anti') ctx.set({ anti: !p.anti });
      else if (kind === 'show') ctx.set({ zeige: a as (typeof p)['zeige'] });
      else if (kind === 'colour') ctx.set({ farbe: !p.farbe });
      else if (kind === 'slot') {
        const key = (['q1', 'q2', 'q3'] as const)[Number(a)]!;
        const cur = (CYCLE as readonly string[]).indexOf(String(p[key]));
        ctx.set({ [key]: CYCLE[(cur + 1) % CYCLE.length] } as Partial<typeof p>);
      } else if (kind === 'had') {
        const q = QUICK.find((x) => x[0] === a);
        if (q) ctx.set({ q1: q[2][0], q2: q[2][1], q3: q[2][2] } as Partial<typeof p>);
      } else if (kind === 'ww') ctx.set({ ww: a as (typeof p)['ww'] });
      else if (kind === 'pt') ctx.set({ pt: a as (typeof p)['pt'] });
      else if (kind === 'veil') ctx.set({ vd: !p.vd, ur: '' });
      else if (kind === 'guess') ctx.set({ ur: a as (typeof p)['ur'] });
      else if (kind === 'rk') {
        const k = Math.max(0, REACTION_IDS.indexOf(String(p.rk)));
        const next = (k + (a === 'next' ? 1 : -1) + REACTION_IDS.length) % REACTION_IDS.length;
        ctx.set({ rk: REACTION_IDS[next] as (typeof p)['rk'], ur: '' });
      } else if (kind === 'bz') ctx.set({ bz: a as (typeof p)['bz'] });
      else if (kind === 'st') ctx.set({ st: Number(a) });
      else if (kind === 'dt') ctx.set({ dt: a as (typeof p)['dt'] });
      else if (kind === 'dp') ctx.set({ dp: a as (typeof p)['dp'] });
      else if (kind === 'opt') ctx.set({ qa: a });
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
      onTap: (id) => tap(id === 'anti-toggle' ? 'anti' : id),
    });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solvedBefore = verdict === 'ok';
      verdict = res;
      if (res === 'invalid' || solvedBefore) return;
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

    /** Animation neu starten; bei reduzierter Bewegung bleibt das fertige Bild stehen. */
    function restart(): void {
      if (prefersReducedMotion()) phase = REST;
      else {
        phase = 0;
        ctx.clock.play();
      }
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (source === 'input' && changed.has('rk') && !changed.has('ur') && p.ur !== '') ctx.set({ ur: '' });
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (fresh || changed.has('mode') || changed.has('st') || changed.has('dp') || changed.has('E') || changed.has('dt')) phase = REST;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= MAX_TASK ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'again') restart();
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (m === 'tafel' || m === 'ueben' || prefersReducedMotion()) return;
        const speed = m === 'detektor' ? 0.35 : m === 'beta' ? 0.45 : 0.22;
        phase = (phase + Math.min(dt, 0.1) * speed) % 1;
        ctx.requestRender();
      },
      resetTime() {
        phase = REST;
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
        if (m === 'tafel') drawTable(v, r, tableState());
        else if (m === 'hadron') drawHadron(v, r, hadronState(), phase);
        else if (m === 'kraefte') drawForce(v, r, forceState(), phase);
        else if (m === 'umwandlung') drawReaction(v, r, reactionState(), phase);
        else if (m === 'beta') drawBeta(v, r, betaState(), phase);
        else if (m === 'detektor') drawDetector(v, r, detState(), phase);
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id === 'anti-toggle' ? 'anti' : h.id) }));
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
