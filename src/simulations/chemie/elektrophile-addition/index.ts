import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { MechAutoplay, readAtomColors, type MoleculeStyle } from '../../../sim-core/chem';
import { type View } from './common';
import {
  addDrop,
  advanceTube,
  bondEnergetics,
  checkTask,
  emptyTube,
  freeBromine,
  makeTask,
  markovnikovProducts,
  mechanismSteps,
  SAMPLE_NAME,
  SAMPLES,
  STEP_COUNT,
  stereoOutcome,
  type Addend,
  type AeTask,
  type Alkene,
  type AttackSide,
  type Localized,
  type Reaction,
  type Reagent,
  type Sample,
  type StereoSubstrate,
  type TubeState,
} from './model';
import { CompetitionReactor } from './particles';
import { drawCompetition } from './scene-competition';
import { drawEnergy } from './scene-energy';
import { drawExperiment } from './scene-experiment';
import { drawMarkovnikov } from './scene-markownikow';
import { drawMechanism, mechanismAnnouncement } from './scene-mechanism';
import { drawQuiz } from './scene-quiz';
import { drawStereo } from './scene-stereo';
import { STRINGS } from './strings';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'mech' | 'mark' | 'stereo' | 'versuch' | 'konk' | 'energie' | 'ueben';

/** Dauer der Animation eines Mechanismus-Schritts bzw. der Stereo-Ansicht in s. */
const STEP_TIME = 3.2;
const STEREO_TIME = 4.5;

/**
 * Elektrophile Addition an Alkene auf drei Ebenen: Bromwasser-Probe (Stoff),
 * Teilchen im Konkurrenzversuch, Mechanismus mit Elektronenpaar-Pfeilen und
 * Bilanz (Symbol); dazu Markownikow-Regel, anti-Addition, Energetik aus
 * Bindungsenthalpien und 14 Übungsaufgaben.
 */
export default defineSimulation({
  id: 'elektrophile-addition',
  images: {
    abzug: 'abzug.webp',
    // Ständerfoto wird nicht gezeichnet (passt nicht zu den großen Gläsern), die Datei bleibt als Vorlage für andere Simulationen
    staender: 'staender.webp',
    tropfflasche: 'tropfflasche.webp',
    // Fotos (Runde 20): Pflanzenöl und Kokosfett neben dem Teilchenbild der Probe
    oel: 'oel.webp',
    kokos: 'kokosfett.webp',
    fette: 'fette.webp',
    pvc: 'pvc.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'mech' || v.mode === 'stereo' || v.mode === 'versuch' || v.mode === 'konk',
  layout: { aspect: 1.65, aspectNarrow: 0.45, aspectPhone: 0.45 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'mech', label: L('Mechanismus: Schritt für Schritt', 'Mechanism: step by step') },
        { value: 'versuch', label: L('Versuch: Bromwasser-Probe', 'Experiment: bromine water test') },
        { value: 'konk', label: L('Konkurrenzversuch: Teilchen', 'Competition experiment: particles') },
        { value: 'energie', label: L('Energie und Bindungsenthalpien', 'Energy and bond enthalpies') },
        { value: 'mark', label: L('Markownikow-Regel (erhöhtes Niveau)', "Markovnikov's rule (advanced)") },
        { value: 'stereo', label: L('Stereochemie: anti-Addition (erhöhtes Niveau)', 'Stereochemistry: anti addition (advanced)') },
        { value: 'ueben', label: L('Üben: 14 Aufgaben', 'Practice: 14 tasks') },
      ],
      default: 'mech',
      display: 'menu',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Einstieg', 'basic') },
        { value: 'vertieft', label: L('vertieft', 'advanced') },
      ],
      default: 'vertieft',
      display: 'buttons',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    {
      key: 'r',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: [
        { value: 'br2', label: L('Ethen + Br₂', 'ethene + Br₂') },
        { value: 'hbr', label: L('Ethen + HBr', 'ethene + HBr') },
        { value: 'h2o', label: L('Ethen + H₂O (Säure)', 'ethene + H₂O (acid)') },
        { value: 'hcl', label: L('Ethin + HCl (Vinylchlorid)', 'ethyne + HCl (vinyl chloride)') },
      ],
      default: 'br2',
      display: 'menu',
      visibleIf: (v) => v.mode === 'mech',
    },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 3, step: 1, default: 0, visibleIf: (v) => v.mode === 'mech' },
    {
      key: 'darst',
      type: 'choice',
      label: L('Darstellung', 'Representation'),
      options: [
        { value: 'lewis', label: L('Strukturformel', 'Structural formula') },
        { value: 'ballstick', label: L('Kugel-Stab', 'Ball-and-stick') },
        { value: 'spacefill', label: L('Kalotten', 'Space-filling') },
      ],
      default: 'lewis',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'mech',
    },
    { key: 'pc', type: 'boolean', label: L('Partialladungen δ+/δ−', 'Partial charges δ+/δ−'), default: true, visibleIf: (v) => v.mode === 'mech' },
    { key: 'het', type: 'boolean', label: L('Vergleich Heterolyse/Homolyse', 'Compare heterolysis/homolysis'), default: false, visibleIf: (v) => v.mode === 'mech' && v.lvl === 'vertieft' },
    {
      key: 'alk',
      type: 'choice',
      label: L('Alken', 'Alkene'),
      options: [
        { value: 'propen', label: L('Propen', 'propene') },
        { value: 'methylpropen', label: L('2-Methylpropen', '2-methylpropene') },
      ],
      default: 'propen',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'mark',
    },
    {
      key: 'rg',
      type: 'choice',
      label: L('Reagenz', 'Reagent'),
      options: [
        { value: 'HBr', label: L('HBr', 'HBr') },
        { value: 'HCl', label: L('HCl', 'HCl') },
        { value: 'H2O', label: L('H₂O (Säure)', 'H₂O (acid)') },
      ],
      default: 'HBr',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'mark',
    },
    {
      key: 'tip',
      type: 'choice',
      label: L('Deine Vorhersage', 'Your prediction'),
      options: [
        { value: 'none', label: L('noch offen', 'not yet') },
        { value: 'M', label: L('Weg A', 'path A') },
        { value: 'anti', label: L('Weg B', 'path B') },
      ],
      default: 'none',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'mark',
    },
    {
      key: 'sub',
      type: 'choice',
      label: L('Alken', 'Alkene'),
      options: [
        { value: 'cyclohexen', label: L('Cyclohexen', 'cyclohexene') },
        { value: 'zbuten', label: L('(Z)-But-2-en', '(Z)-but-2-ene') },
        { value: 'ebuten', label: L('(E)-But-2-en', '(E)-but-2-ene') },
      ],
      default: 'cyclohexen',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'stereo',
    },
    {
      key: 'seite',
      type: 'choice',
      label: L('Angriff des Bromid-Ions', 'Attack of the bromide ion'),
      options: [
        { value: 'unten', label: L('von unten', 'from below') },
        { value: 'oben', label: L('von oben', 'from above') },
      ],
      default: 'unten',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'stereo',
    },
    {
      key: 'licht',
      type: 'choice',
      label: L('Licht', 'Light'),
      options: [
        { value: 'an', label: L('an', 'on') },
        { value: 'aus', label: L('aus (dunkel)', 'off (dark)') },
      ],
      default: 'aus',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'versuch',
    },
    {
      key: 'probe',
      type: 'choice',
      label: L('Blick auf', 'Look at'),
      options: [
        { value: 'hexan', label: L('Hexan', 'hexane') },
        { value: 'hexen', label: L('Hex-1-en', 'hex-1-ene') },
        { value: 'oel', label: L('Pflanzenöl', 'vegetable oil') },
        { value: 'kokos', label: L('Kokosfett', 'coconut fat') },
      ],
      default: 'hexen',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'versuch',
    },
    { key: 'nacl', type: 'number', label: L('c(Natriumchlorid)', 'c(sodium chloride)'), min: 0, max: 2, step: 0.1, default: 1, unit: 'mol/L', visibleIf: (v) => v.mode === 'konk' },
    { key: 'wa', type: 'boolean', label: L('Lösemittel Wasser (sonst Dichlormethan)', 'Solvent water (else dichloromethane)'), default: true, visibleIf: (v) => v.mode === 'konk' && v.lvl === 'vertieft' },
    { key: 'tempo', type: 'number', label: L('Tempo', 'Speed'), min: 0.25, max: 3, step: 0.25, default: 1, visibleIf: (v) => v.mode === 'konk' },
    {
      key: 'add',
      type: 'choice',
      label: L('Reagenz', 'Reagent'),
      options: [
        { value: 'br2', label: L('Br₂', 'Br₂') },
        { value: 'cl2', label: L('Cl₂', 'Cl₂') },
        { value: 'hbr', label: L('HBr', 'HBr') },
        { value: 'hcl', label: L('HCl', 'HCl') },
        { value: 'h2o', label: L('H₂O', 'H₂O') },
        { value: 'h2', label: L('H₂ (Hydrierung)', 'H₂ (hydrogenation)') },
        { value: 'c2h2-hcl', label: L('Ethin + HCl', 'ethyne + HCl') },
      ],
      default: 'br2',
      display: 'menu',
      visibleIf: (v) => v.mode === 'energie',
    },
    { key: 'hess', type: 'boolean', label: L('Vergleich mit Bildungsenthalpien', 'Compare with enthalpies of formation'), default: true, visibleIf: (v) => v.mode === 'energie' && v.lvl === 'vertieft' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numerical values'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number or value'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'mech'
      ? L('Tippe auf einen Schritt oder nutze „Schritt vor“. Vollpfeile zeigen, wohin ein Elektronenpaar wandert.', 'Tap a step or use “Next step”. Full arrows show where an electron pair moves.')
      : v.mode === 'versuch'
        ? L('Tippe auf ein Reagenzglas, um einen Tropfen Bromwasser zuzugeben. Vergleiche im Dunkeln und im Licht.', 'Tap a test tube to add a drop of bromine water. Compare in the dark and in light.')
        : v.mode === 'konk'
          ? L('Ethen reagiert nur mit Br₂. Wer öffnet danach das Bromonium-Ion? Ändere die Menge Natriumchlorid.', 'Ethene reacts only with Br₂. Who opens the bromonium ion afterwards? Change the amount of sodium chloride.')
          : v.mode === 'energie'
            ? L('Wähle ein Reagenz: Welche Bindungen brechen, welche entstehen? Tippe auf Maxima und Minima.', 'Choose a reagent: which bonds break, which form? Tap maxima and minima.')
            : v.mode === 'mark'
              ? L('Vermute zuerst, welcher Weg gewinnt, und tippe dann „Dieser Weg“.', 'First guess which path wins, then tap “This path”.')
              : v.mode === 'stereo'
                ? L('Wähle die Seite, von der das Bromid-Ion angreift, und spiele die Addition ab.', 'Choose the face from which the bromide ion attacks and play the addition.')
                : L('Tippe eine Antwort an oder gib die Zahl ein und drücke „Prüfen“.', 'Tap an answer or enter the value and press “Check”.'),
  actions: [
    { id: 'prev', label: L('Schritt zurück', 'Previous step'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'step', label: L('Schritt vor', 'Next step'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'all', label: L('Alles abspielen', 'Play all'), primary: true, visibleIf: (v) => v.mode === 'mech' },
    { id: 'play', label: L('Abspielen', 'Play'), primary: true, visibleIf: (v) => v.mode === 'stereo' },
    { id: 'restart', label: L('Neu ansetzen', 'Start again'), visibleIf: (v) => v.mode === 'versuch' || v.mode === 'konk' },
    { id: 'retip', label: L('Neu vorhersagen', 'Predict again'), visibleIf: (v) => v.mode === 'mark' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'dH', label: L('Reaktionsenthalpie', 'Reaction enthalpy'), spoiler: true },
    { key: 'share', label: L('Hauptprodukt', 'Main product'), spoiler: true },
  ],
  presets: [
    { id: 'brom', label: L('Brom an Ethen', 'Bromine adds to ethene'), values: { mode: 'mech', r: 'br2', st: 0, darst: 'lewis', pc: true } },
    { id: 'bromonium', label: L('Bromonium-Ion im Blick', 'A closer look at the bromonium ion'), values: { mode: 'mech', r: 'br2', st: 1, darst: 'lewis', pc: true } },
    { id: 'hbr', label: L('HBr an Ethen: Carbokation', 'HBr adds to ethene: carbocation'), values: { mode: 'mech', r: 'hbr', st: 1 } },
    { id: 'wasser', label: L('Wasser an Ethen mit Säure als Katalysator', 'Water adds to ethene with acid catalyst'), values: { mode: 'mech', r: 'h2o', st: 0, lvl: 'vertieft' } },
    { id: 'vinyl', label: L('Vinylchlorid aus Ethin und HCl', 'Vinyl chloride from ethyne and HCl'), values: { mode: 'mech', r: 'hcl', st: 1 } },
    { id: 'hetero', label: L('Heterolyse statt Homolyse', 'Heterolysis instead of homolysis'), values: { mode: 'mech', r: 'br2', st: 1, het: true, lvl: 'vertieft' } },
    { id: 'markprop', label: L('Markownikow: HBr an Propen', 'Markovnikov: HBr adds to propene'), values: { mode: 'mark', alk: 'propen', rg: 'HBr', tip: 'none' } },
    { id: 'marktert', label: L('2-Methylpropen + Wasser: tertiäres Kation', '2-Methylpropene + water: tertiary cation'), values: { mode: 'mark', alk: 'methylpropen', rg: 'H2O', tip: 'none' } },
    { id: 'trans', label: L('trans-Addition am Cyclohexen', 'trans addition to cyclohexene'), values: { mode: 'stereo', sub: 'cyclohexen', seite: 'unten' } },
    { id: 'meso', label: L('(E)-But-2-en → meso-Form', '(E)-but-2-ene → meso form'), values: { mode: 'stereo', sub: 'ebuten', seite: 'unten' } },
    { id: 'probe', label: L('Bromwasser-Probe im Dunkeln', 'Bromine water test in the dark'), values: { mode: 'versuch', licht: 'aus', probe: 'hexen' } },
    { id: 'fette', label: L('Pflanzenöl gegen Kokosfett', 'Vegetable oil versus coconut fat'), values: { mode: 'versuch', licht: 'aus', probe: 'oel' } },
    { id: 'hexanlicht', label: L('Hexan im Licht: Substitution', 'Hexane in light: substitution'), values: { mode: 'versuch', licht: 'an', probe: 'hexan' } },
    { id: 'konk', label: L('Konkurrenzversuch mit viel Natriumchlorid', 'Competition experiment with much sodium chloride'), values: { mode: 'konk', nacl: 2, wa: true } },
    { id: 'ohnecl', label: L('Bromwasser ohne Natriumchlorid', 'Bromine water without sodium chloride'), values: { mode: 'konk', nacl: 0, wa: true } },
    { id: 'energie', label: L('Reaktionsenthalpien im Vergleich', 'Reaction enthalpies compared'), values: { mode: 'energie', add: 'br2', hess: true } },
    { id: 'hydrierung', label: L('Hydrierung: Bindungsenthalpien gegen Hess', 'Hydrogenation: bond enthalpies versus Hess'), values: { mode: 'energie', add: 'h2', hess: true, lvl: 'vertieft' } },
    { id: 'quiz', label: L('Üben: 14 Aufgaben', 'Practice: 14 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasM'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    // nur übergebene Platzhalter ersetzen (sonst bliebe z. B. von „Δ_{r}H“ nur „Δ_H“)
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    let colors = readAtomColors();

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    new TapTarget(surface, {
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

    // Mechanismus und Stereo: Fortschritt der Animation
    let progress = 1;
    // „Alles abspielen“: läuft ohne Sprung durch alle Schritte
    const auto = new MechAutoplay();
    let stereoProgress = 1;
    let selectedStage: number | null = null;
    // Versuch
    let tubes: TubeState[] = SAMPLES.map(() => emptyTube());
    let dropAge: number[] = SAMPLES.map(() => 9);
    // Konkurrenz
    let reactor = new CompetitionReactor({ nacl: p.nacl, water: p.wa, seed: 5 });
    // Üben
    let task: AeTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl === 'einfach';
    const numbers = () => !simple() && p.nums;
    const reaction = () => p.r as Reaction;

    const resetTubes = () => {
      tubes = SAMPLES.map(() => emptyTube());
      dropAge = SAMPLES.map(() => 9);
    };
    const resetReactor = () => {
      reactor = new CompetitionReactor({ nacl: p.nacl, water: simple() ? true : p.wa, seed: 5 });
    };

    const stepTo = (n: number) => ctx.set({ st: Math.max(0, Math.min(STEP_COUNT - 1, n)) });

    const play = () => {
      if (!prefersReducedMotion()) ctx.clock.play();
    };

    function tap(id: string): void {
      if (id.startsWith('st')) {
        auto.stop();
        stepTo(Number(id.slice(2)));
      } else if (id.startsWith('pf-') || id.startsWith('pe-')) {
        const i = Number(id.slice(3));
        selectedStage = selectedStage === i ? null : i;
      } else if (id.startsWith('tip-')) ctx.set({ tip: id.slice(4) as 'M' | 'anti' });
      else if (id.startsWith('side-')) {
        ctx.set({ seite: id.slice(5) as AttackSide });
      } else if (id.startsWith('tube-')) {
        const i = Number(id.slice(5));
        const sample = SAMPLES[i]!;
        tubes[i] = addDrop(tubes[i]!, sample);
        dropAge[i] = 0;
        if (p.probe !== sample) ctx.set({ probe: sample });
        ctx.announce(`${SAMPLE_NAME[sample][ctx.lang]}: ${tr('drops', { n: tubes[i]!.added })}`);
        play();
      } else if (id === 'licht') ctx.set({ licht: p.licht === 'an' ? 'aus' : 'an' });
      else if (id.startsWith('add-')) {
        ctx.set({ add: id.slice(4) as Addend });
        selectedStage = null;
      } else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      updateReadouts();
      ctx.requestRender();
    }

    const runCheck = () => {
      const res = checkTask(task, p.qa);
      verdict = res;
      if (res === 'invalid') return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(ctx.t(res === 'ok' ? 'qOk' : 'qNo'));
    };

    const updateReadouts = () => {
      const l = ctx.lang;
      let dH: number | null = null;
      let share = '–';
      if (p.mode === 'mech') {
        const st = mechanismSteps(reaction())[p.st]!;
        ctx.readout('info', tr('rdMech', { t: st.title[l] }));
        dH = bondEnergetics(reaction() === 'hcl' ? 'c2h2-hcl' : (reaction() as Addend)).dH;
      } else if (p.mode === 'mark') {
        const pr = markovnikovProducts(p.alk as Alkene, p.rg as Reagent);
        ctx.readout('info', p.tip === 'none' ? tr('mkHint') : tr('rdMk', { p: pr.M[l] }));
        share = p.tip === 'none' ? '–' : pr.M[l];
      } else if (p.mode === 'stereo') {
        ctx.readout('info', tr('rdSt', { p: stereoOutcome(p.sub as StereoSubstrate, p.seite as AttackSide).product[l] }));
      } else if (p.mode === 'versuch') {
        const n = tubes.reduce((s, t) => s + t.added, 0);
        const d = tubes.filter((t) => t.added > 0 && freeBromine(t) < 0.15).length;
        ctx.readout('info', tr('rdExp', { n, d }));
      } else if (p.mode === 'konk') {
        const sh = reactor.shares();
        ctx.readout('info', tr('rdComp', { n: reactor.products(), c: fmt.num(sh.PCl * 100, 0) }));
      } else if (p.mode === 'energie') {
        dH = bondEnergetics(p.add as Addend).dH;
        ctx.readout('info', tr('rdEnergy', { h: fmt.signed(dH, 0) }));
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('dH', dH === null ? '–' : `ΔH ≈ ${fmt.signed(dH, 0)} kJ/mol`);
      ctx.readout('share', share);
    };

    const canvasLabel = () => {
      const key = { mech: 'canvasM', mark: 'canvasMk', stereo: 'canvasSt', versuch: 'canvasV', konk: 'canvasK', energie: 'canvasE', ueben: 'canvasQ' }[p.mode as Mode];
      surface.canvas.setAttribute('aria-label', ctx.t(key));
    };

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || ['nacl', 'wa', 'lvl'].some((k) => changed.has(k)) || (changed.has('mode') && p.mode === 'konk')) resetReactor();
        if (fresh || (changed.has('mode') && p.mode === 'versuch')) resetTubes();
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if ((source === 'input' && changed.has('st')) || fresh || changed.has('r') || changed.has('mode')) auto.stop();
        if (fresh || changed.has('st') || changed.has('r') || changed.has('mode')) {
          selectedStage = null;
          progress = prefersReducedMotion() || fresh ? 1 : 0;
          if (p.mode === 'mech' && !fresh) ctx.announce(mechanismAnnouncement(ctx.lang, reaction(), p.st));
        }
        if (changed.has('add')) selectedStage = null;
        if (changed.has('sub') || changed.has('seite') || (changed.has('mode') && p.mode === 'stereo')) {
          stereoProgress = prefersReducedMotion() || fresh ? 1 : 0;
          if (p.mode === 'stereo' && source === 'input') ctx.announce(stereoOutcome(p.sub as StereoSubstrate, p.seite as AttackSide).product[ctx.lang]);
        }
        if (changed.has('tip') && p.tip !== 'none' && source === 'input') {
          ctx.announce(p.tip === 'M' ? tr('tipRight') : tr('tipWrong'));
        }
        if (source === 'input' && (changed.has('alk') || changed.has('rg')) && p.tip !== 'none') ctx.set({ tip: 'none' });
        if (!prefersReducedMotion() && ((p.mode === 'mech' && progress < 1) || (p.mode === 'stereo' && stereoProgress < 1) || (p.mode === 'konk' && !fresh && changed.has('mode')))) ctx.clock.play();
        if (!prefersReducedMotion() && p.mode === 'konk' && source !== 'init') ctx.clock.play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id !== 'all') auto.stop();
        if (id === 'all') {
          if (prefersReducedMotion()) return;
          auto.start();
          if (p.st !== 0) {
            stepTo(0);
            return;
          }
          progress = 0;
          play();
        } else if (id === 'step') stepTo(p.st + 1 > STEP_COUNT - 1 ? 0 : p.st + 1);
        else if (id === 'prev') stepTo(p.st - 1);
        else if (id === 'play') {
          stereoProgress = prefersReducedMotion() ? 1 : 0;
          play();
        } else if (id === 'restart') {
          if (p.mode === 'versuch') resetTubes();
          else resetReactor();
          play();
        } else if (id === 'retip') ctx.set({ tip: 'none' });
        else if (id === 'check') runCheck();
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
        let busy = false;
        if (p.mode === 'mech') {
          progress = Math.min(1, progress + h / STEP_TIME);
          if (auto.next(h, progress, p.st >= STEP_COUNT - 1)) stepTo(p.st + 1);
          busy = progress < 1 || auto.active;
        } else if (p.mode === 'stereo') {
          stereoProgress = Math.min(1, stereoProgress + h / STEREO_TIME);
          busy = stereoProgress < 1;
        } else if (p.mode === 'versuch') {
          const light = p.licht === 'an' ? 1 : 0;
          tubes = tubes.map((t) => advanceTube(t, light, h));
          dropAge = dropAge.map((a) => a + h);
          busy = light > 0 || dropAge.some((a) => a < 0.6);
        } else if (p.mode === 'konk') {
          reactor.step(h * p.tempo);
          busy = reactor.t < 400;
        }
        if (!busy) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        if (p.mode === 'konk') resetReactor();
        if (p.mode === 'versuch') resetTubes();
        progress = 1;
        stereoProgress = 1;
      },
      render() {
        const g = surface.begin();
        colors = readAtomColors(surface.canvas);
        const k = Math.max(1, Math.min(1.5, Math.min(surface.width / 900, surface.height / 520)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surface.width / k, h: surface.height / k };
        hits = [];
        const v: View = {
          g,
          th: ctx.theme,
          colors,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: prefersReducedMotion(),
          dpr: surface.dpr * k,
        };
        switch (p.mode as Mode) {
          case 'mech':
            drawMechanism(v, r, {
              reaction: reaction(),
              step: p.st,
              style: p.darst as MoleculeStyle,
              hetero: p.het,
              partial: p.pc,
              numbers: numbers(),
              simple: simple(),
              progress: prefersReducedMotion() ? 1 : progress,
              selected: selectedStage,
              time,
            });
            break;
          case 'mark':
            drawMarkovnikov(v, r, { alkene: p.alk as Alkene, reagent: p.rg as Reagent, tip: p.tip === 'none' ? '' : (p.tip as 'M' | 'anti'), numbers: numbers() });
            break;
          case 'stereo':
            drawStereo(v, r, { substrate: p.sub as StereoSubstrate, side: p.seite as AttackSide, progress: prefersReducedMotion() ? 1 : stereoProgress });
            break;
          case 'versuch':
            drawExperiment(v, r, { tubes, light: p.licht === 'an' ? 1 : 0, selected: p.probe as Sample, dropAge, numbers: numbers() });
            break;
          case 'konk':
            drawCompetition(v, r, { reactor, nacl: p.nacl, numbers: numbers(), simple: simple() });
            break;
          case 'energie':
            drawEnergy(v, r, { addend: p.add as Addend, hess: p.hess, simple: simple(), selected: selectedStage });
            break;
          case 'ueben':
            drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
            break;
        }
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => tap(h.id) })));
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
