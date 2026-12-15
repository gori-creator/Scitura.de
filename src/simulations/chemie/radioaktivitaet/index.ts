import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { type View } from './common';
import {
  c14Age,
  CASES,
  caseById,
  chartNuclide,
  countRate,
  daughter,
  DICE_HALF_LIFE,
  diceExpected,
  elementName,
  nuclideName,
  remaining,
  rollDice,
  SAMPLES,
  sampleById,
  TRACERS,
  tracerById,
  type DecayCase,
  type Localized,
  type Shield,
} from './model';
import { drawHalbView, TT_MAX, ttTime, unitName, type HalbPart } from './scene-halbwert';
import { drawKernView } from './scene-kern';
import { drawQuiz } from './scene-quiz';
import { drawZerfallView } from './scene-zerfall';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'kern' | 'zerfall' | 'halbwert' | 'ueben';
type AnimKind = 'decay' | 'roll';

const DUR: Record<AnimKind, number> = { decay: 2.6, roll: 0.8 };
const MAX_THROWS = 30;
const SHIELDS: Shield[] = ['none', 'paper', 'aluminium', 'lead'];
const PARTS: HalbPart[] = ['wuerfel', 'alter', 'medizin'];

const hash = (n: number): number => {
  let h = (n * 2654435761) >>> 0;
  h ^= h >>> 15;
  return ((Math.imul(h, 2246822519) >>> 0) % 10000) / 10000;
};

/** angezeigte Zählrate mit kleiner, reproduzierbarer Streuung (wie beim echten Zählrohr etwa √N) */
function noisyRate(c: DecayCase, shield: Shield, slot: number): number {
  const base = countRate(c, shield);
  const salt = [...c.id].reduce((s, ch) => s + ch.charCodeAt(0), 0) + SHIELDS.indexOf(shield) * 101;
  const delta = (hash(slot * 17 + salt) - 0.5) * 2 * Math.sqrt(base) * 0.9;
  return Math.max(0, Math.round(base + delta));
}

const decayFor = (z: number, n: number): DecayCase | undefined => CASES.find((c): c is DecayCase => c.kind === 'decay' && !c.meta && c.z === z && c.a - c.z === n);

/**
 * Radioaktivität (Klasse 9–10, Wahlthema): Nuklidkarte mit Isotopen,
 * Zerfallsarten mit Kerngleichung und Abschirmung, Halbwertszeit am
 * Würfelmodell, Altersbestimmung mit C-14 und Tracer in der Medizin.
 * Immer erst vermuten, welches Element beim Zerfall entsteht.
 */
export default defineSimulation({
  id: 'radioaktivitaet',
  animated: true,
  animatedIf: (v) => v.mode === 'zerfall',
  layout: { aspect: 1.65, aspectNarrow: 0.42 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'kern', label: L('Kerne und Isotope', 'Nuclei and isotopes') },
        { value: 'zerfall', label: L('Strahlung und Zerfall', 'Radiation and decay') },
        { value: 'halbwert', label: L('Halbwertszeit', 'Half-life') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'kern',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Einstieg', 'basic') },
        { value: 'vertieft', label: L('vertieft', 'advanced') },
      ],
      default: 'einfach',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'ask', type: 'boolean', label: L('Erst vermuten', 'Predict first'), default: true, visibleIf: (v) => v.mode === 'zerfall' && caseById(String(v.nu)).kind === 'decay' },
    // Kerne und Isotope
    { key: 'z', type: 'number', label: L('Protonen', 'Protons'), min: 1, max: 8, step: 1, default: 6, visibleIf: (v) => v.mode === 'kern' },
    { key: 'n', type: 'number', label: L('Neutronen', 'Neutrons'), min: 0, max: 10, step: 1, default: 8, visibleIf: (v) => v.mode === 'kern' },
    // Strahlung und Zerfall
    {
      key: 'nu',
      type: 'choice',
      label: L('Nuklid oder Kernreaktion', 'Nuclide or nuclear reaction'),
      options: CASES.map((c) => ({ value: c.id, label: c.kind === 'decay' ? nuclideName(c.z, c.a, false, c.meta) : c.title })),
      default: 'ra226',
      visibleIf: (v) => v.mode === 'zerfall',
    },
    {
      key: 'vt',
      type: 'choice',
      label: L('Vermutung: Welches Element entsteht?', 'Prediction: which element forms?'),
      options: [{ value: '0', label: L('noch offen', 'not yet') }, ...Array.from({ length: 100 }, (_, i) => ({ value: String(i + 1), label: elementName(i + 1) }))],
      default: '0',
      visibleIf: (v) => v.mode === 'zerfall' && !!v.ask && caseById(String(v.nu)).kind === 'decay',
    },
    { key: 'dc', type: 'boolean', label: L('Zerfallen', 'Decayed'), default: false, visibleIf: (v) => v.mode === 'zerfall' && caseById(String(v.nu)).kind === 'decay' },
    {
      key: 'sh',
      type: 'choice',
      label: L('Abschirmung', 'Shielding'),
      options: [
        { value: 'none', label: L('keine', 'none') },
        { value: 'paper', label: L('Papier', 'paper') },
        { value: 'aluminium', label: L('Aluminium', 'aluminium') },
        { value: 'lead', label: L('Blei', 'lead') },
      ],
      default: 'none',
      visibleIf: (v) => v.mode === 'zerfall' && caseById(String(v.nu)).kind === 'decay',
    },
    { key: 'zt', type: 'choice', label: L('Reiter (schmale Ansicht)', 'Tab (narrow view)'), options: [{ value: 'zerfall', label: L('Zerfall', 'Decay') }, { value: 'gleichung', label: L('Gleichung', 'Equation') }, { value: 'schirm', label: L('Abschirmung', 'Shielding') }], default: 'zerfall', visibleIf: () => false },
    { key: 'ik', type: 'boolean', label: L('Im Kern zeigen', 'Show inside the nucleus'), default: false, visibleIf: (v) => v.mode === 'zerfall' && v.lvl !== 'vertieft' && caseById(String(v.nu)).kind === 'decay' },
    // Halbwertszeit
    {
      key: 'ht',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'wuerfel', label: L('Würfelmodell', 'Dice model') },
        { value: 'alter', label: L('Altersbestimmung C-14', 'Dating with C-14') },
        { value: 'medizin', label: L('Medizin', 'Medicine') },
      ],
      default: 'wuerfel',
      visibleIf: (v) => v.mode === 'halbwert',
    },
    { key: 'dn', type: 'number', label: L('Anzahl Würfel', 'Number of dice'), min: 20, max: 400, step: 10, default: 100, visibleIf: (v) => v.mode === 'halbwert' && v.ht === 'wuerfel' },
    { key: 'dk', type: 'number', label: L('Würfe', 'Throws'), min: 0, max: MAX_THROWS, step: 1, default: 0, visibleIf: (v) => v.mode === 'halbwert' && v.ht === 'wuerfel' },
    { key: 'seed', type: 'number', label: L('Zufallszahl (Startwert)', 'Random seed'), min: 1, max: 999, step: 1, default: 7, visibleIf: (v) => v.mode === 'halbwert' && v.ht === 'wuerfel' },
    { key: 'pr', type: 'choice', label: L('Probe', 'Sample'), options: SAMPLES.map((s) => ({ value: s.id, label: s.name })), default: 'holzkohle', visibleIf: (v) => v.mode === 'halbwert' && v.ht === 'alter' },
    { key: 'pc', type: 'number', label: L('Anteil C-14', 'C-14 share'), min: 1, max: 100, step: 1, default: 25, unit: '%', visibleIf: (v) => v.mode === 'halbwert' && v.ht === 'alter' },
    { key: 'tr', type: 'choice', label: L('Präparat', 'Tracer'), options: TRACERS.map((t) => ({ value: t.id, label: nuclideName(caseById(t.caseId).kind === 'decay' ? (caseById(t.caseId) as DecayCase).z : 1, (caseById(t.caseId) as DecayCase).a, false, (caseById(t.caseId) as DecayCase).meta) })), default: 'tc99m', visibleIf: (v) => v.mode === 'halbwert' && v.ht === 'medizin' },
    { key: 'tt', type: 'number', label: L('Zeit in Schritten', 'Time in steps'), min: 0, max: TT_MAX, step: 1, default: 24, visibleIf: (v) => v.mode === 'halbwert' && v.ht === 'medizin' },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'kern'
      ? L('Kästchen antippen oder Protonen und Neutronen wählen.', 'Tap a box or choose protons and neutrons.')
      : v.mode === 'zerfall'
        ? L('Nuklid wählen, vermuten, dann „Zerfallen lassen“. Abschirmung antippen.', 'Choose a nuclide, predict, then “Let it decay”. Tap a shield.')
        : v.mode === 'halbwert'
          ? v.ht === 'wuerfel'
            ? L('„Würfeln“: Jede Sechs fliegt raus.', '“Throw”: every six is removed.')
            : v.ht === 'alter'
              ? L('Probe antippen oder Anteil C-14 einstellen.', 'Tap a sample or set the C-14 share.')
              : L('Präparat wählen und die Zeit einstellen.', 'Choose a tracer and set the time.')
          : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'tozerfall', label: L('Zerfall ansehen', 'Show the decay'), primary: true, visibleIf: (v) => v.mode === 'kern' && !!decayFor(Math.round(Number(v.z)), Math.round(Number(v.n))) },
    { id: 'decay', label: L('Zerfallen lassen', 'Let it decay'), primary: true, visibleIf: (v) => v.mode === 'zerfall' && caseById(String(v.nu)).kind === 'decay' },
    { id: 'roll', label: L('Würfeln', 'Throw'), primary: true, visibleIf: (v) => v.mode === 'halbwert' && v.ht === 'wuerfel' },
    { id: 'again', label: L('Noch einmal', 'Once more'), visibleIf: (v) => v.mode === 'zerfall' && caseById(String(v.nu)).kind === 'decay' },
    { id: 'new', label: L('Neu', 'New'), visibleIf: (v) => v.mode === 'halbwert' && v.ht === 'wuerfel' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Lösung', 'Answer'), spoiler: true },
  ],
  presets: [
    { id: 'c14-isotope', label: L('Kohlenstoff-12 und Kohlenstoff-14: Isotope', 'Carbon-12 and carbon-14: isotopes'), values: { mode: 'kern', z: 6, n: 8 } },
    { id: 'wasserstoff', label: L('Wasserstoff, Deuterium, Tritium', 'Hydrogen, deuterium, tritium'), values: { mode: 'kern', z: 1, n: 2 } },
    { id: 'radium', label: L('Radium-226 zerfällt (α)', 'Radium-226 decays (alpha)'), values: { mode: 'zerfall', nu: 'ra226', dc: true, ask: false, vt: '0', sh: 'none' } },
    { id: 'papier', label: L('Papier hält α-Strahlung auf', 'Paper stops alpha radiation'), values: { mode: 'zerfall', nu: 'ra226', dc: false, ask: false, vt: '0', sh: 'paper' } },
    { id: 'c14-zerfall', label: L('Kohlenstoff-14 zerfällt (β⁻)', 'Carbon-14 decays (beta-minus)'), values: { mode: 'zerfall', nu: 'c14', dc: true, ask: false, vt: '0', sh: 'none' } },
    { id: 'f18', label: L('Fluor-18 für die PET (β⁺, vertieft)', 'Fluorine-18 for PET (beta-plus, advanced)'), values: { mode: 'zerfall', nu: 'f18', dc: true, ask: false, vt: '0', sh: 'none', lvl: 'vertieft' } },
    { id: 'tc99m', label: L('Technetium-99m (γ)', 'Technetium-99m (gamma)'), values: { mode: 'zerfall', nu: 'tc99m', dc: true, ask: false, vt: '0', sh: 'none' } },
    { id: 'spaltung', label: L('Kernspaltung von Uran-235', 'Fission of uranium-235'), values: { mode: 'zerfall', nu: 'spaltung' } },
    { id: 'fusion', label: L('Kernfusion: Deuterium + Tritium', 'Fusion: deuterium + tritium'), values: { mode: 'zerfall', nu: 'fusion' } },
    { id: 'wuerfel', label: L('Würfelmodell mit 100 Würfeln', 'Dice model with 100 dice'), values: { mode: 'halbwert', ht: 'wuerfel', dn: 100, dk: 4, seed: 7 } },
    { id: 'holzkohle', label: L('Holzkohle mit 25 % C-14: 11 460 Jahre', 'Charcoal with 25 % C-14: 11 460 years'), values: { mode: 'halbwert', ht: 'alter', pr: 'holzkohle', pc: 25 } },
    { id: 'tc-24h', label: L('Technetium-99m nach 24 Stunden', 'Technetium-99m after 24 hours'), values: { mode: 'halbwert', ht: 'medizin', tr: 'tc99m', tt: 24 } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    zaehlrohr: 'zaehlrohr.webp',
    papier: 'papier.webp',
    aluplatte: 'aluplatte.webp',
    bleiblock: 'bleiblock.webp',
    uranerz: 'uranerz.webp',
    holzkohle: 'holzkohle.webp',
    holzbalken: 'holzbalken.webp',
    leinenstoff: 'leinenstoff.webp',
    mammutknochen: 'mammutknochen.webp',
    wuerfel: 'wuerfel-blank.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasK'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    new TapTarget(surfaceEl, {
      hit: (px, py) => {
        const x = px / scale;
        const y = py / scale;
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i]!;
          if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id;
        }
        return null;
      },
      onTap: (id) => tap(id),
    });

    let anim: { kind: AnimKind; t: number } | null = null;
    let warnUntil = 0;
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl !== 'vertieft';
    const still = () => prefersReducedMotion();
    const play = () => {
      if (!still()) ctx.clock.play();
    };
    const mode = () => p.mode as Mode;
    const cs = () => caseById(String(p.nu));
    const shield = (): Shield => (SHIELDS.includes(p.sh as Shield) ? (p.sh as Shield) : 'none');
    const part = (): HalbPart => (PARTS.includes(p.ht as HalbPart) ? (p.ht as HalbPart) : 'wuerfel');
    const guessZ = () => Math.round(Number(p.vt)) || 0;
    const throws = () => Math.max(0, Math.min(MAX_THROWS, Math.round(p.dk)));
    const prog = (k: AnimKind): number | null => (anim && anim.kind === k ? Math.min(1, anim.t / DUR[k]) : null);
    const needGuess = () => !!p.ask && guessZ() === 0;
    const busy = () => anim !== null;
    const warn = () => {
      warnUntil = time + 2.5;
      play();
      ctx.requestRender();
    };
    const say = (key: string) => {
      ctx.announce(ctx.t(key));
      warn();
    };

    function tap(id: string): void {
      const parts = id.split(':');
      const kind = parts[0];
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      if (busy()) return;
      if (kind === 'c') ctx.set({ z: Number(parts[1]), n: Number(parts[2]) });
      else if (kind === 'guess') {
        if (!p.dc) ctx.set({ vt: String(parts[1]) });
      } else if (kind === 'sh' && parts[1] && SHIELDS.includes(parts[1] as Shield)) ctx.set({ sh: parts[1] as Shield });
      else if (kind === 'zt' && parts[1]) ctx.set({ zt: parts[1] as 'zerfall' | 'gleichung' | 'schirm' });
      else if (kind === 'ik') ctx.set({ ik: !p.ik });
      else if (kind === 'ht' && parts[1] && PARTS.includes(parts[1] as HalbPart)) ctx.set({ ht: parts[1] as HalbPart });
      else if (kind === 'pr' && parts[1]) ctx.set({ pr: parts[1], pc: sampleById(parts[1]).percent });
      else if (kind === 'tr' && parts[1]) ctx.set({ tr: parts[1] });
    }

    const runCheck = () => {
      const res = checkTask(task, p.qa);
      verdict = res;
      if (res === 'invalid') return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(ctx.t(res === 'ok' ? 'qOk' : 'qNo'));
    };

    const updateReadouts = () => {
      const lang = ctx.lang;
      let key = '–';
      const m = mode();
      if (m === 'kern') {
        const a = p.z + p.n;
        const known = chartNuclide(p.z, p.n);
        const state = known ? (known.mode === 'stable' ? (lang === 'de' ? 'stabil' : 'stable') : lang === 'de' ? 'radioaktiv' : 'radioactive') : lang === 'de' ? 'gibt es nicht' : 'does not exist';
        ctx.readout('info', tr('rdKern', { n: nuclideName(p.z, a)[lang], s: state }));
        key = known ? (known.mode === 'stable' ? (lang === 'de' ? 'Stabiler Kern.' : 'Stable nucleus.') : `${known.mode}`) : '–';
        if (known && known.mode !== 'stable') key = lang === 'de' ? 'Radioaktiv: zerfällt von selbst.' : 'Radioactive: decays by itself.';
      } else if (m === 'zerfall') {
        const c = cs();
        if (c.kind === 'decay') {
          const d = daughter(c.z, c.a, c.mode);
          ctx.readout('info', tr('rdZerfall', { n: nuclideName(c.z, c.a, false, c.meta)[lang], s: p.dc ? nuclideName(d.z, d.a)[lang] : '?' }));
          key = nuclideName(d.z, d.a)[lang];
        } else {
          ctx.readout('info', tr('rdZerfallR', { n: c.title[lang] }));
          key = c.use[lang];
        }
      } else if (m === 'halbwert') {
        const pt = part();
        if (pt === 'wuerfel') {
          const run = rollDice(p.dn, throws(), p.seed);
          ctx.readout('info', tr('rdWuerfel', { k: throws(), c: run.counts[throws()]!, n: p.dn }));
          key = `${fmt.num(diceExpected(p.dn, throws()), 1)} · T½ ≈ ${fmt.num(DICE_HALF_LIFE, 1)}`;
        } else if (pt === 'alter') {
          const age = Math.round(c14Age(p.pc / 100) / 10) * 10;
          ctx.readout('info', tr('rdAlter', { p: fmt.num(p.pc, 0), t: fmt.num(age, 0) }));
          key = `${fmt.num(age, 0)} ${lang === 'de' ? 'Jahre' : 'years'}`;
        } else {
          const t = tracerById(String(p.tr));
          const time2 = ttTime(t, p.tt);
          const left = 100 * remaining(time2, t.hl.value);
          const nm = t.id === 'tc99m' ? 'Tc-99m' : t.id === 'f18' ? 'F-18' : 'I-131';
          const u = { ...({} as object) };
          void u;
          ctx.readout('info', tr('rdMed', { n: nm, t: fmt.num(time2, 0), u: unitNameText(t.hl.unit, lang), p: fmt.num(left, left < 10 ? 1 : 0) }));
          key = `${fmt.num(left, left < 10 ? 1 : 0)} %`;
        }
      } else ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      ctx.readout('key', key);
    };

    const unitNameText = (u: string, lang: 'de' | 'en'): string => {
      const m: Record<string, [string, string]> = { h: ['Stunden', 'hours'], min: ['Minuten', 'minutes'], d: ['Tage', 'days'], a: ['Jahre', 'years'], s: ['Sekunden', 'seconds'], ms: ['ms', 'ms'] };
      return m[u]![lang === 'de' ? 0 : 1];
    };
    void unitName;

    const canvasLabel = () => {
      const k = { kern: 'canvasK', zerfall: 'canvasZ', halbwert: 'canvasH', ueben: 'canvasQ' }[mode()] ?? 'canvasK';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    function finish(kind: AnimKind): void {
      anim = null;
      if (kind === 'decay') ctx.set({ dc: true });
      else ctx.set({ dk: Math.min(MAX_THROWS, throws() + 1) });
    }

    function begin(kind: AnimKind): void {
      if (still()) {
        finish(kind);
        return;
      }
      anim = { kind, t: 0 };
      play();
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (!fresh && source === 'input' && ['mode', 'nu', 'ht', 'dn', 'seed'].some((k) => changed.has(k))) anim = null;
        if (source === 'input') {
          if (changed.has('nu') && !changed.has('dc')) ctx.set({ dc: false, vt: '0' });
          if (changed.has('dn') && !changed.has('dk')) ctx.set({ dk: 0 });
          if (changed.has('pr') && !changed.has('pc')) ctx.set({ pc: sampleById(String(p.pr)).percent });
          if (changed.has('lvl') && !simple()) ctx.set({ ik: false });
        }
        if (mode() === 'zerfall') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'tozerfall') {
          const c = decayFor(Math.round(p.z), Math.round(p.n));
          if (c) ctx.set({ mode: 'zerfall', nu: c.id, dc: false, vt: '0' });
          else say('noCase');
          return;
        }
        if (id === 'decay') {
          if (busy()) return;
          if (p.dc) return say('decayDone');
          if (needGuess()) return say('guessFirst');
          begin('decay');
          return;
        }
        if (id === 'again') {
          anim = null;
          ctx.set({ dc: false, vt: '0' });
          return;
        }
        if (id === 'roll') {
          if (busy()) return;
          if (throws() >= MAX_THROWS) return say('maxThrows');
          begin('roll');
          return;
        }
        if (id === 'new') {
          anim = null;
          ctx.set({ dk: 0, seed: (Math.round(p.seed) % 999) + 1 });
          return;
        }
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        time += h;
        if (anim) {
          anim.t += h;
          if (anim.t >= DUR[anim.kind]) finish(anim.kind);
        }
        if ((still() || mode() !== 'zerfall') && !anim && time > warnUntil) ctx.clock.pause();
        if (mode() === 'zerfall') ctx.requestRender();
      },
      resetTime() {
        time = 0;
        anim = null;
      },
      render() {
        const g = surfaceEl.begin();
        const k = Math.max(1, Math.min(1.5, Math.min(surfaceEl.width / 900, surfaceEl.height / 520)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surfaceEl.width / k, h: surfaceEl.height / k };
        hits = [];
        const v: View = {
          g,
          th: ctx.theme,
          colors: undefined as never,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: still(),
        };
        const m = mode();
        const w = time < warnUntil;
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (m === 'kern') {
          drawKernView(v, r, { z: Math.round(p.z), n: Math.round(p.n), simple: simple() });
        } else if (m === 'zerfall') {
          const c = cs();
          const slot = still() ? 0 : Math.floor(time * 1.5);
          drawZerfallView(v, r, {
            c,
            done: !!p.dc,
            anim: prog('decay'),
            ask: !!p.ask,
            guess: guessZ(),
            shield: shield(),
            simple: simple(),
            inKern: !!p.ik,
            rate: c.kind === 'decay' ? noisyRate(c, shield(), slot) : 0,
            warn: w,
            tab: p.zt === 'gleichung' || p.zt === 'schirm' ? p.zt : 'zerfall',
          });
        } else if (m === 'halbwert') {
          drawHalbView(v, r, { part: part(), simple: simple(), dn: Math.round(p.dn), dk: throws(), seed: Math.round(p.seed), roll: prog('roll'), sample: String(p.pr), pc: p.pc, tracer: String(p.tr), tt: Math.round(p.tt) });
        } else {
          drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries: qTries, score });
        }
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => tap(h.id) })));
        }
      },
      destroy: () => surfaceEl.destroy(),
    };
  },
});
