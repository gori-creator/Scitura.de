import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { MechAutoplay, readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import type { ModelStyle } from './space';
import {
  AG_SERIES,
  agTau,
  checkTask,
  configuration,
  factorModel,
  initialRate,
  kineticWindow,
  makeTask,
  mechanismSteps,
  STEP_COUNT,
  VISIBLE,
  sn2Geometry,
  type AgSeries,
  type LeavingGroup,
  type Localized,
  type Nucleophile,
  type Path,
  type Reaction,
  type SnTask,
  type Solvent,
  type Substrate,
} from './model';
import { drawExperiment, formatTime } from './scene-experiment';
import { drawFactors } from './scene-factors';
import { drawKinetics } from './scene-kinetics';
import { drawMechanism, mechanismAnnouncement } from './scene-mechanism';
import { drawQuiz } from './scene-quiz';
import { drawStereo, type Side, type StereoPath } from './scene-stereo';
import { STRINGS } from './strings';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'mech' | 'kinetik' | 'einfluss' | 'stereo' | 'versuch' | 'ueben';

/** Dauer eines Mechanismus-Schritts, der Stereo-Animation und der Kinetik-Messung (s). */
const STEP_TIME = 3.2;
const STEREO_TIME = 5;
const KIN_TIME = 6;

/**
 * Nukleophile Substitution (SN1/SN2) auf drei Ebenen: Silbernitrat-Probe
 * (Stoff), räumliches Modell mit Rückseitenangriff, Carbokation und
 * Walden-Umkehr (Teilchen), Teilgleichungen, Energieprofile und
 * Geschwindigkeitsgesetze (Symbol); dazu Einflüsse auf den Weg und
 * 14 Übungsaufgaben.
 */
export default defineSimulation({
  id: 'nukleophile-substitution',
  images: {
    abzug: 'abzug.webp',
    staender: 'staender.webp',
    tropfflasche: 'tropfflasche.webp',
    wasserbad: 'wasserbad.webp',
    polarimeter: 'polarimeter.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'mech' || v.mode === 'stereo' || v.mode === 'versuch' || v.mode === 'kinetik',
  layout: { aspect: 1.65, aspectNarrow: 0.45 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'mech', label: L('Mechanismus: SN2 und SN1', 'Mechanism: SN2 and SN1') },
        { value: 'kinetik', label: L('Kinetik: Geschwindigkeitsgesetz', 'Kinetics: rate law') },
        { value: 'versuch', label: L('Versuch: Silbernitrat-Probe', 'Experiment: silver nitrate test') },
        { value: 'einfluss', label: L('Einflüsse: SN1 oder SN2? (erhöhtes Niveau)', 'Factors: SN1 or SN2? (advanced)') },
        { value: 'stereo', label: L('Stereochemie: Walden-Umkehr (erhöhtes Niveau)', 'Stereochemistry: Walden inversion (advanced)') },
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
        { value: 'sn2', label: L('Brommethan + OH⁻ (SN2)', 'bromomethane + OH⁻ (SN2)') },
        { value: 'sn2b', label: L('Bromethan + OH⁻ (SN2)', 'bromoethane + OH⁻ (SN2)') },
        { value: 'sn1', label: L('2-Brom-2-methylpropan + H₂O (SN1)', '2-bromo-2-methylpropane + H₂O (SN1)') },
      ],
      default: 'sn2',
      display: 'menu',
      visibleIf: (v) => v.mode === 'mech',
    },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 3, step: 1, default: 0, visibleIf: (v) => v.mode === 'mech' },
    {
      key: 'darst',
      type: 'choice',
      label: L('Darstellung', 'Representation'),
      options: [
        { value: 'struct', label: L('Strukturformel', 'Structural formula') },
        { value: 'ballstick', label: L('Kugel-Stab', 'Ball-and-stick') },
        { value: 'spacefill', label: L('Kalotten', 'Space-filling') },
      ],
      default: 'ballstick',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'mech',
    },
    { key: 'pc', type: 'boolean', label: L('Partialladungen δ+/δ−', 'Partial charges δ+/δ−'), default: true, visibleIf: (v) => v.mode === 'mech' },
    { key: 'rot', type: 'number', label: L('Modell drehen', 'Rotate model'), min: -60, max: 60, step: 5, default: 20, unit: '°', visibleIf: (v) => v.mode === 'mech' },
    {
      key: 'weg',
      type: 'choice',
      label: L('Weg', 'Path'),
      options: [
        { value: 'SN2', label: L('SN2 (Brommethan)', 'SN2 (bromomethane)') },
        { value: 'SN1', label: L('SN1 (tert-Butylbromid)', 'SN1 (tert-butyl bromide)') },
      ],
      default: 'SN2',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'kinetik',
    },
    { key: 'crx', type: 'number', label: L('c₀(Halogenalkan)', 'c₀(haloalkane)'), min: 0.02, max: 0.2, step: 0.01, default: 0.1, unit: 'mol/L', visibleIf: (v) => v.mode === 'kinetik' },
    { key: 'cnu', type: 'number', label: L('c₀(OH⁻)', 'c₀(OH⁻)'), min: 0.02, max: 0.4, step: 0.01, default: 0.2, unit: 'mol/L', visibleIf: (v) => v.mode === 'kinetik' },
    {
      key: 'sub',
      type: 'choice',
      label: L('Substrat', 'Substrate'),
      options: [
        { value: 'me', label: L('Methyl', 'methyl') },
        { value: 'prim', label: L('primär', 'primary') },
        { value: 'sek', label: L('sekundär', 'secondary') },
        { value: 'tert', label: L('tertiär', 'tertiary') },
      ],
      default: 'sek',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'einfluss',
    },
    {
      key: 'lg',
      type: 'choice',
      label: L('Abgangsgruppe', 'Leaving group'),
      options: [
        { value: 'Cl', label: L('Cl', 'Cl') },
        { value: 'Br', label: L('Br', 'Br') },
        { value: 'I', label: L('I', 'I') },
      ],
      default: 'Br',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'einfluss',
    },
    {
      key: 'nu',
      type: 'choice',
      label: L('Nucleophil', 'Nucleophile'),
      options: [
        { value: 'OH', label: L('OH⁻', 'OH⁻') },
        { value: 'CN', label: L('CN⁻', 'CN⁻') },
        { value: 'H2O', label: L('H₂O', 'H₂O') },
      ],
      default: 'OH',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'einfluss',
    },
    {
      key: 'lm',
      type: 'choice',
      label: L('Lösemittel', 'Solvent'),
      options: [
        { value: 'protic', label: L('protisch (Wasser, Ethanol)', 'protic (water, ethanol)') },
        { value: 'aprotic', label: L('aprotisch (Aceton)', 'aprotic (acetone)') },
      ],
      default: 'protic',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'einfluss',
    },
    {
      key: 'sw',
      type: 'choice',
      label: L('Weg', 'Path'),
      options: [
        { value: 'sn2', label: L('SN2', 'SN2') },
        { value: 'sn1', label: L('SN1', 'SN1') },
      ],
      default: 'sn2',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'stereo',
    },
    {
      key: 'seite',
      type: 'choice',
      label: L('Angriff', 'Attack'),
      options: [
        { value: 'hinten', label: L('von hinten', 'from the back') },
        { value: 'vorn', label: L('von vorn', 'from the front') },
      ],
      default: 'hinten',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'stereo' && v.sw === 'sn2',
    },
    {
      key: 'reihe',
      type: 'choice',
      label: L('Versuchsreihe', 'Series'),
      options: [
        { value: 'abgang', label: L('Abgangsgruppe', 'leaving group') },
        { value: 'substrat', label: L('Substrat', 'substrate') },
      ],
      default: 'abgang',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'versuch',
    },
    { key: 'bad', type: 'boolean', label: L('Wasserbad (etwa 60 °C)', 'Water bath (about 60 °C)'), default: false, visibleIf: (v) => v.mode === 'versuch' },
    { key: 'tempo', type: 'number', label: L('Zeitraffer', 'Time lapse'), min: 1, max: 60, step: 1, default: 10, unit: '×', visibleIf: (v) => v.mode === 'versuch' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'mech' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'mech'
      ? L('Gehe mit „Schritt vor“ durch den Mechanismus. Tippe auf das Energieprofil für Erklärungen.', 'Step through the mechanism with “Next step”. Tap the energy profile for explanations.')
      : v.mode === 'kinetik'
        ? L('Ändere c₀(OH⁻): Bei SN2 ändert sich die Geschwindigkeit, bei SN1 nicht.', 'Change c₀(OH⁻): the rate changes for SN2, not for SN1.')
        : v.mode === 'einfluss'
          ? L('Wähle Substrat, Abgangsgruppe, Nucleophil und Lösemittel. Tippe auf einen Balken für die Erklärung.', 'Choose substrate, leaving group, nucleophile and solvent. Tap a bar for the explanation.')
          : v.mode === 'stereo'
            ? L('Wähle den Weg und drücke „Abspielen“.', 'Choose the path and press “Play”.')
            : v.mode === 'versuch'
              ? L('Drücke „Start“ und beobachte, in welchem Glas es zuerst trüb wird.', 'Press “Start” and watch which tube turns cloudy first.')
              : L('Tippe eine Antwort an oder gib die Zahl ein und drücke „Prüfen“.', 'Tap an answer or enter the value and press “Check”.'),
  actions: [
    { id: 'prev', label: L('Schritt zurück', 'Previous step'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'step', label: L('Schritt vor', 'Next step'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'replay', label: L('Schritt abspielen', 'Play this step'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'all', label: L('Alles abspielen', 'Play all'), primary: true, visibleIf: (v) => v.mode === 'mech' },
    { id: 'measure', label: L('Messung neu', 'Measure again'), primary: true, visibleIf: (v) => v.mode === 'kinetik' },
    { id: 'play', label: L('Abspielen', 'Play'), primary: true, visibleIf: (v) => v.mode === 'stereo' },
    { id: 'start', label: L('Start / Pause', 'Start / pause'), primary: true, visibleIf: (v) => v.mode === 'versuch' },
    { id: 'restart', label: L('Neu ansetzen', 'Start again'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'path', label: L('Weg', 'Path'), spoiler: true },
  ],
  presets: [
    { id: 'sn2', label: L('Brommethan + OH⁻: Rückseitenangriff', 'Bromomethane + OH⁻: backside attack'), values: { mode: 'mech', r: 'sn2', st: 0, pc: true } },
    { id: 'ts', label: L('Übergangszustand im Blick', 'A closer look at the transition state'), values: { mode: 'mech', r: 'sn2', st: 1 } },
    { id: 'ethanol', label: L('Bromethan → Ethanol', 'Bromoethane → ethanol'), values: { mode: 'mech', r: 'sn2b', st: 0 } },
    { id: 'sn1', label: L('tert-Butylbromid in Wasser: SN1', 'tert-Butyl bromide in water: SN1'), values: { mode: 'mech', r: 'sn1', st: 0 } },
    { id: 'kation', label: L('Carbokation als Zwischenstufe', 'Carbocation as intermediate'), values: { mode: 'mech', r: 'sn1', st: 1 } },
    { id: 'kin2', label: L('Kinetik: SN2 zweiter Ordnung', 'Kinetics: SN2 second order'), values: { mode: 'kinetik', weg: 'SN2', crx: 0.1, cnu: 0.2 } },
    { id: 'kin1', label: L('Kinetik: SN1 – OH⁻ ohne Einfluss', 'Kinetics: SN1 – OH⁻ has no effect'), values: { mode: 'kinetik', weg: 'SN1', crx: 0.1, cnu: 0.2 } },
    { id: 'sek', label: L('Sekundär: Das Lösemittel entscheidet', 'Secondary: the solvent decides'), values: { mode: 'einfluss', sub: 'sek', lg: 'Br', nu: 'H2O', lm: 'protic', lvl: 'vertieft' } },
    { id: 'tert', label: L('Tertiär + Wasser: SN1', 'Tertiary + water: SN1'), values: { mode: 'einfluss', sub: 'tert', lg: 'Br', nu: 'H2O', lm: 'protic', lvl: 'vertieft' } },
    { id: 'walden', label: L('Walden-Umkehr', 'Walden inversion'), values: { mode: 'stereo', sw: 'sn2', seite: 'hinten', lvl: 'vertieft' } },
    { id: 'racemat', label: L('Racemat bei SN1', 'Racemate in SN1'), values: { mode: 'stereo', sw: 'sn1', lvl: 'vertieft' } },
    { id: 'agabgang', label: L('Silbernitrat: Abgangsgruppen', 'Silver nitrate: leaving groups'), values: { mode: 'versuch', reihe: 'abgang', bad: false, tempo: 10 } },
    { id: 'agsub', label: L('Silbernitrat: Substrate im Vergleich', 'Silver nitrate: substrates compared'), values: { mode: 'versuch', reihe: 'substrat', bad: true, tempo: 10 } },
    { id: 'quiz', label: L('Üben: 14 Aufgaben', 'Practice: 14 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasM'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    // nur übergebene Platzhalter ersetzen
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

    // Mechanismus
    let progress = 1;
    let played = false;
    // „Alles abspielen“: läuft ohne Sprung durch alle Schritte
    const auto = new MechAutoplay();
    let selectedStage: number | null = null;
    // Kinetik: Zeitmarke der Messung (s im Versuch)
    let kinT = Infinity;
    // Einflüsse
    let fxSelected: 1 | 2 | null = null;
    // Stereo
    let stereoProgress = 1;
    // Versuch
    let agTime = 0;
    let agRunning = false;
    let extent: number[] = [];
    let cloudAt: (number | null)[] = [];
    let agSelected = 0;
    // Üben
    let task: SnTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl === 'einfach';
    const numbers = () => !simple() && p.nums;
    const reaction = () => p.r as Reaction;
    const series = () => p.reihe as AgSeries;
    const still = () => prefersReducedMotion();

    const resetAg = () => {
      const n = AG_SERIES[series()].length;
      agTime = 0;
      agRunning = false;
      extent = new Array<number>(n).fill(0);
      cloudAt = new Array<number | null>(n).fill(null);
      agSelected = Math.min(agSelected, n - 1);
    };
    resetAg();

    const play = () => {
      if (!still()) ctx.clock.play();
    };

    const startKinetics = () => {
      kinT = still() ? Infinity : 0;
      play();
    };

    const stepTo = (n: number) => ctx.set({ st: Math.max(0, Math.min(STEP_COUNT - 1, n)) });

    function tap(id: string): void {
      if (id.startsWith('st')) {
        auto.stop();
        stepTo(Number(id.slice(2)));
      } else if (id.startsWith('pf-')) {
        const i = Number(id.slice(3));
        selectedStage = selectedStage === i ? null : i;
      } else if (id === 'weg-sn2') ctx.set({ weg: 'SN2' });
      else if (id === 'weg-sn1') ctx.set({ weg: 'SN1' });
      else if (id.startsWith('fx-')) {
        const k = Number(id.slice(3)) as 1 | 2;
        fxSelected = fxSelected === k ? null : k;
      } else if (id.startsWith('side-')) ctx.set({ seite: id.slice(5) as Side });
      else if (id === 'warm') ctx.set({ bad: !p.bad });
      else if (id.startsWith('tube-')) agSelected = Number(id.slice(5));
      else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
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
      let path = '–';
      if (p.mode === 'mech') {
        const st = mechanismSteps(reaction())[p.st]!;
        ctx.readout('info', tr('rdMech', { t: st.title[l] }));
        path = reaction() === 'sn1' ? 'SN1' : 'SN2';
      } else if (p.mode === 'kinetik') {
        ctx.readout('info', tr('rdKin', { v: fmt.num(initialRate(p.weg as Path, p.crx, p.cnu) * 1000, 2) }));
        path = p.weg;
      } else if (p.mode === 'einfluss') {
        const res = factorModel(p.sub as Substrate, p.lg as LeavingGroup, p.nu as Nucleophile, p.lm as Solvent);
        ctx.readout('info', tr('rdFx', { p: res.path, s: fmt.num(res.shareSN2 * 100, 0) }));
        path = res.path;
      } else if (p.mode === 'stereo') {
        const end = p.sw === 'sn1' ? tr('racemate') : p.seite === 'vorn' ? '–' : `(${configuration(sn2Geometry(1).groups)})`;
        ctx.readout('info', tr('rdSt', { t: `(${configuration(sn2Geometry(0).groups)}) → ${end}` }));
        path = p.sw === 'sn1' ? 'SN1' : 'SN2';
      } else if (p.mode === 'versuch') {
        const n = cloudAt.filter((c) => c !== null).length;
        ctx.readout('info', tr('rdExp', { t: formatTime({ fmt }, agTime), n, m: cloudAt.length }));
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('path', path);
    };

    const canvasLabel = () => {
      const key = { mech: 'canvasM', kinetik: 'canvasK', einfluss: 'canvasF', stereo: 'canvasSt', versuch: 'canvasV', ueben: 'canvasQ' }[p.mode as Mode];
      surface.canvas.setAttribute('aria-label', ctx.t(key));
    };

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if ((source === 'input' && changed.has('st')) || fresh || changed.has('r') || changed.has('mode')) auto.stop();
        if (fresh || changed.has('st') || changed.has('r') || changed.has('mode')) {
          selectedStage = null;
          // Abspielen nur bei eigener Eingabe; geteilte Links zeigen den ruhenden Schritt mit Pfeilen
          played = !fresh && changed.has('st') && !still();
          progress = played ? 0 : 1;
          if (p.mode === 'mech' && !fresh) ctx.announce(mechanismAnnouncement(ctx.lang, reaction(), p.st));
        }
        if (fresh || ['weg', 'crx', 'cnu'].some((k) => changed.has(k)) || (changed.has('mode') && p.mode === 'kinetik')) {
          if (p.mode === 'kinetik' && !fresh) startKinetics();
          else kinT = Infinity;
        }
        if (['sub', 'lg', 'nu', 'lm'].some((k) => changed.has(k))) fxSelected = null;
        if (changed.has('sw') || changed.has('seite') || (changed.has('mode') && p.mode === 'stereo')) {
          stereoProgress = fresh || still() ? 1 : 0;
        }
        if (fresh || changed.has('reihe')) resetAg();
        if (!still() && ((p.mode === 'mech' && progress < 1) || (p.mode === 'stereo' && stereoProgress < 1) || (p.mode === 'versuch' && agRunning))) ctx.clock.play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id !== 'all') auto.stop();
        if (id === 'all') {
          if (still()) return;
          auto.start();
          if (p.st !== 0) {
            stepTo(0);
            return;
          }
          played = true;
          progress = 0;
          play();
        } else if (id === 'step') {
          stepTo(p.st + 1 > STEP_COUNT - 1 ? 0 : p.st + 1);
          return;
        } else if (id === 'prev') {
          stepTo(p.st - 1);
          return;
        } else if (id === 'replay') {
          played = !still();
          progress = played ? 0 : 1;
          play();
        } else if (id === 'measure') startKinetics();
        else if (id === 'play') {
          stereoProgress = still() ? 1 : 0;
          play();
        } else if (id === 'start') {
          agRunning = !agRunning;
          if (agRunning) ctx.clock.play();
        } else if (id === 'restart') {
          resetAg();
        } else if (id === 'check') runCheck();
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
        } else if (p.mode === 'kinetik') {
          const tEnd = kineticWindow(p.weg as Path, p.crx, p.cnu);
          if (kinT < tEnd) kinT = Math.min(tEnd, kinT + (h * tEnd) / KIN_TIME);
          busy = kinT < tEnd;
        } else if (p.mode === 'stereo') {
          stereoProgress = Math.min(1, stereoProgress + h / STEREO_TIME);
          busy = stereoProgress < 1;
        } else if (p.mode === 'versuch') {
          if (agRunning) {
            const dtSim = h * p.tempo;
            const samples = AG_SERIES[series()];
            agTime += dtSim;
            extent = extent.map((f, i) => {
              const next = 1 - (1 - f) * Math.exp(-dtSim / agTau(samples[i]!, p.bad));
              if (cloudAt[i] === null && next >= VISIBLE) {
                // Zeitpunkt der Schwelle innerhalb des Schritts nachrechnen
                const tau = agTau(samples[i]!, p.bad);
                const need = -tau * Math.log((1 - VISIBLE) / (1 - f));
                cloudAt[i] = agTime - dtSim + Math.max(0, need);
              }
              return next;
            });
            if (agTime > 3600) agRunning = false;
          }
          busy = agRunning || p.bad;
        }
        if (!busy) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        progress = 1;
        played = false;
        stereoProgress = 1;
        kinT = Infinity;
        if (p.mode === 'versuch') resetAg();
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
          still: still(),
          dpr: surface.dpr * k,
        };
        switch (p.mode as Mode) {
          case 'mech':
            drawMechanism(v, r, { reaction: reaction(), step: p.st, partial: p.pc, numbers: numbers(), simple: simple(), progress: still() ? 1 : progress, played: played && !still(), selected: selectedStage, yaw: p.rot, time, style: p.darst as ModelStyle });
            break;
          case 'kinetik':
            drawKinetics(v, r, { path: p.weg as Path, cRX: p.crx, cNu: p.cnu, t: kinT, numbers: numbers(), simple: simple() });
            break;
          case 'einfluss':
            drawFactors(v, r, { substrate: p.sub as Substrate, lg: p.lg as LeavingGroup, nu: p.nu as Nucleophile, solvent: p.lm as Solvent, numbers: numbers(), selected: fxSelected });
            break;
          case 'stereo':
            drawStereo(v, r, { path: p.sw as StereoPath, side: p.seite as Side, progress: still() ? 1 : stereoProgress, numbers: numbers() });
            break;
          case 'versuch':
            drawExperiment(v, r, { series: series(), warm: p.bad, time: agTime, extent, cloudAt, selected: agSelected, running: agRunning, numbers: numbers() });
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
