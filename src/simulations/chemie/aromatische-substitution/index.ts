import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { MechAutoplay, readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  activating,
  activationEnergy,
  additionEnthalpy,
  addBromine,
  checkTask,
  directing,
  ENERGY_PATHS,
  halogenationEnthalpy,
  makeTask,
  newBench,
  observation,
  POSITIONS,
  reaction,
  REACTION_IDS,
  stepBench,
  STEP_COUNT,
  STEP_IDS,
  SUB_IDS,
  substituent,
  substitutionProfile,
  TUBE_KINDS,
  tubeRate,
  type Bench,
  type EnergyPath,
  type Localized,
  type Position,
  type SeTask,
} from './model';
import { drawDirecting, positionName } from './scene-directing';
import { drawEnergy } from './scene-energy';
import { drawExperiment } from './scene-experiment';
import { drawMechanism, mechanismAnnouncement } from './scene-mechanism';
import { drawQuiz } from './scene-quiz';
import { STRINGS } from './strings';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'mech' | 'energie' | 'zweit' | 'versuch' | 'ueben';

/** Dauer des Einblendens nach einem Schrittwechsel (s). */
const STEP_TIME = 3.2;

/**
 * Elektrophile aromatische Substitution auf drei Ebenen: Versuch mit Toluol
 * und Phenol (Stoff), π-Komplex, Teilchen im Glas (Teilchen),
 * Mechanismus mit Elektronenpaar-Pfeilen, Grenzformeln des σ-Komplexes,
 * Energieprofil und Zweitsubstitution (Symbol); dazu 14 Übungsaufgaben.
 */
export default defineSimulation({
  id: 'aromatische-substitution',
  images: {
    abzug: 'abzug.webp',
    staender: 'staender.webp',
    tropfflasche: 'tropfflasche.webp',
    lampe: 'lampe.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'mech' || v.mode === 'versuch',
  layout: { aspect: 1.65, aspectNarrow: 0.45, aspectPhone: 0.48 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'mech', label: L('Mechanismus (SE-Ar)', 'Mechanism (SEAr)') },
        { value: 'energie', label: L('Energie: Substitution statt Addition', 'Energy: substitution, not addition') },
        { value: 'zweit', label: L('Zweitsubstitution (erhöhtes Niveau)', 'Second substitution (advanced)') },
        { value: 'versuch', label: L('Versuch: Toluol und Phenol mit Brom', 'Experiment: toluene and phenol with bromine') },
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
      key: 'rx',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: REACTION_IDS.map((id) => ({ value: id, label: reaction(id).name })),
      default: 'brom',
      display: 'menu',
      visibleIf: (v) => v.mode === 'mech',
    },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 0, max: STEP_COUNT - 1, step: 1, default: 0, visibleIf: (v) => v.mode === 'mech' },
    { key: 'gf', type: 'boolean', label: L('Grenzformeln des σ-Komplexes', 'Resonance structures of the σ complex'), default: false, visibleIf: (v) => v.mode === 'mech' && v.lvl === 'vertieft' },
    { key: 'wrong', type: 'boolean', label: L('Pfeilprüfung: falscher Pfeil', 'Arrow check: wrong arrow'), default: false, visibleIf: (v) => v.mode === 'mech' && v.lvl === 'vertieft' },
    {
      key: 'ep',
      type: 'choice',
      label: L('Vergleich', 'Compare with'),
      options: [
        { value: 'sub', label: L('nur Substitution', 'substitution only') },
        { value: 'add', label: L('gedachte Addition', 'imagined addition') },
        { value: 'kat', label: L('ohne Katalysator', 'without catalyst') },
      ],
      default: 'add',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'energie',
    },
    {
      key: 'sub',
      type: 'choice',
      label: L('Erstsubstituent', 'First substituent'),
      options: SUB_IDS.map((id) => {
        const s = substituent(id);
        return { value: id, label: L(`–${s.label} (${s.compound.de})`, `–${s.label} (${s.compound.en})`) };
      }),
      default: 'ch3',
      display: 'menu',
      visibleIf: (v) => v.mode === 'zweit',
    },
    {
      key: 'pos',
      type: 'choice',
      label: L('Angriff', 'Attack'),
      options: [
        { value: 'o', label: L('ortho', 'ortho') },
        { value: 'm', label: L('meta', 'meta') },
        { value: 'p', label: L('para', 'para') },
      ],
      default: 'p',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'zweit',
    },
    { key: 'fe', type: 'boolean', label: L('Eisen in Glas 2', 'Iron in tube 2'), default: true, visibleIf: (v) => v.mode === 'versuch' },
    { key: 'uv', type: 'boolean', label: L('Lampe an Glas 3 (Licht und Wärme)', 'Lamp at tube 3 (light and heat)'), default: true, visibleIf: (v) => v.mode === 'versuch' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'mech'
      ? L('Gehe mit „Nächster Schritt“ durch den Mechanismus. Tippe auf einen roten Pfeil: Er zeigt, wohin ein Elektronenpaar wandert.', 'Go through the mechanism with “Next step”. Tap a red arrow: it shows where an electron pair moves.')
      : v.mode === 'energie'
        ? L('Vergleiche die Wege und tippe auf Maxima und Minima des Profils.', 'Compare the paths and tap the maxima and minima of the profile.')
        : v.mode === 'zweit'
          ? L('Wähle einen Substituenten und tippe auf o, m oder p am Ring. Achte auf die Grenzformel mit der Ladung neben dem Substituenten.', 'Choose a substituent and tap o, m or p on the ring. Look for the structure with the charge next to the substituent.')
          : v.mode === 'versuch'
            ? L('Wähle ein Glas und gib Brom zu. Schalte Eisen und Lampe ein und aus.', 'Choose a tube and add bromine. Switch iron and lamp on and off.')
            : L('Tippe eine Antwort an oder gib die Zahl ein und drücke „Prüfen“.', 'Tap an answer or enter the value and press “Check”.'),
  actions: [
    { id: 'sprev', label: L('Voriger Schritt', 'Previous step'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'snext', label: L('Nächster Schritt', 'Next step'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'mall', label: L('Alles abspielen', 'Play all'), primary: true, visibleIf: (v) => v.mode === 'mech' },
    { id: 'add', label: L('Brom zugeben', 'Add bromine'), primary: true, visibleIf: (v) => v.mode === 'versuch' },
    { id: 'all', label: L('Alle Gläser: Brom zugeben', 'All tubes: add bromine'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'restart', label: L('Neu ansetzen', 'Start again'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Kennzahl', 'Key value'), spoiler: true },
  ],
  presets: [
    { id: 'brom', label: L('Bromierung von Benzol: Mechanismus', 'Bromination of benzene: mechanism'), values: { mode: 'mech', rx: 'brom', st: 0, gf: false, wrong: false } },
    { id: 'sigma', label: L('σ-Komplex: drei Grenzformeln', 'σ complex: three resonance structures'), values: { mode: 'mech', rx: 'brom', st: 3, gf: true, lvl: 'vertieft' } },
    { id: 'nitro', label: L('Nitrierung: das Nitronium-Ion', 'Nitration: the nitronium ion'), values: { mode: 'mech', rx: 'nitro', st: 1, gf: false } },
    { id: 'acyl', label: L('Friedel-Crafts-Acylierung', 'Friedel–Crafts acylation'), values: { mode: 'mech', rx: 'acyl', st: 0, gf: false } },
    { id: 'pfeil', label: L('Pfeilprüfung: Wohin zeigt der Pfeil?', 'Arrow check: where does the arrow point?'), values: { mode: 'mech', rx: 'brom', st: 2, wrong: true, lvl: 'vertieft' } },
    { id: 'addition', label: L('Warum Substitution statt Addition?', 'Why substitution and not addition?'), values: { mode: 'energie', ep: 'add' } },
    { id: 'kat', label: L('Ohne Katalysator: hohe Aktivierungsenergie', 'Without catalyst: high activation energy'), values: { mode: 'energie', ep: 'kat' } },
    { id: 'toluol', label: L('Toluol: ortho/para', 'Toluene: ortho/para'), values: { mode: 'zweit', sub: 'ch3', pos: 'p', lvl: 'vertieft' } },
    { id: 'nitrobenzol', label: L('Nitrobenzol: meta', 'Nitrobenzene: meta'), values: { mode: 'zweit', sub: 'no2', pos: 'o', lvl: 'vertieft' } },
    { id: 'phenol', label: L('Phenol: stark aktiviert', 'Phenol: strongly activated'), values: { mode: 'zweit', sub: 'oh', pos: 'o', lvl: 'vertieft' } },
    { id: 'chlor', label: L('Chlorbenzol: desaktiviert, aber ortho/para', 'Chlorobenzene: deactivated, but ortho/para'), values: { mode: 'zweit', sub: 'cl', pos: 'p', lvl: 'vertieft' } },
    { id: 'kkk', label: L('Versuch: Kern oder Seitenkette (KKK/SSS)', 'Experiment: ring or side chain'), values: { mode: 'versuch', fe: true, uv: true } },
    { id: 'ohne', label: L('Ohne Licht und Eisen: keine Reaktion', 'Without light and iron: no reaction'), values: { mode: 'versuch', fe: false, uv: false } },
    { id: 'quiz', label: L('Üben: 14 Aufgaben', 'Practice: 14 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasM'));
    const p = ctx.params;
    const fmt = ctx.fmt;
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
    // „Alles abspielen“: läuft ohne Sprung durch alle Schritte
    const auto = new MechAutoplay();
    let selectedArrow: number | null = null;
    // Energie
    let selectedStage: number | null = null;
    let selectedSecond = false;
    // Zweitsubstitution
    let dirSelected: number | null = null;
    // Versuch
    let bench: Bench = newBench(p.fe, p.uv);
    let tubeSel = 1;
    // Üben
    let task: SeTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl === 'einfach';
    const numbers = () => !simple() && p.nums;
    const still = () => prefersReducedMotion();
    const stage = () => Math.max(0, Math.min(STEP_COUNT - 1, Math.round(p.st)));

    const play = () => {
      if (!still()) ctx.clock.play();
    };
    const benchBusy = () => bench.tubes.some((t) => tubeRate(bench, t) > 0 && t.br > 0.005 && !(t.kind === 'phenol' && t.phenol <= 1e-3));

    function tap(id: string): void {
      if (id.startsWith('st-')) {
        auto.stop();
        ctx.set({ st: Number(id.slice(3)) });
        return;
      } else if (id.startsWith('arr-')) {
        const k = id.slice(4);
        if (k === 'wrong') ctx.announce(ctx.lang === 'de' ? 'Falscher Pfeil' : 'Wrong arrow');
        else selectedArrow = selectedArrow === Number(k) ? null : Number(k);
      } else if (id.startsWith('ep-')) {
        const e = id.slice(3) as EnergyPath;
        ctx.set({ ep: p.ep === e ? 'sub' : e });
        return;
      } else if (id.startsWith('pf-')) {
        const i = Number(id.slice(3));
        selectedStage = selectedStage === i && !selectedSecond ? null : i;
        selectedSecond = false;
      } else if (id.startsWith('ps-')) {
        const i = Number(id.slice(3));
        selectedStage = selectedStage === i && selectedSecond ? null : i;
        selectedSecond = selectedStage !== null;
      } else if (id.startsWith('pos-')) {
        ctx.set({ pos: id.slice(4) as Position });
        return;
      } else if (id.startsWith('dgf-')) {
        const i = Number(id.slice(4));
        dirSelected = dirSelected === i ? null : i;
      } else if (id.startsWith('tube-')) tubeSel = Number(id.slice(5));
      else if (id.startsWith('row-')) tubeSel = Number(id.slice(4));
      else if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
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
      let key = '–';
      if (p.mode === 'mech') {
        const r = reaction(p.rx);
        ctx.readout('info', tr('rdStep', { name: r.name[l], k: stage() + 1, step: tr(`step_${STEP_IDS[stage()]}`) }));
        key = tr('rdEa', { e: fmt.num(activationEnergy(substitutionProfile(true)), 0) });
      } else if (p.mode === 'energie') {
        ctx.readout('info', tr('rdPath', { s: fmt.signed(halogenationEnthalpy('Br'), 0), a: fmt.signed(additionEnthalpy(), 0) }));
        key = p.ep === 'kat' ? tr('rdUncat', { e: fmt.num(activationEnergy(substitutionProfile(false)), 0) }) : tr('rdEa', { e: fmt.num(activationEnergy(substitutionProfile(true)), 0) });
      } else if (p.mode === 'zweit') {
        const s = substituent(p.sub);
        ctx.readout('info', tr('rdDir', { c: s.compound[l], d: tr(directing(s) === 'op' ? 'dPrefOp' : 'dPrefM'), a: tr(activating(s) ? 'dActivating' : 'dDeactivating') }));
        key = s.nitration ? tr('rdDist', { p: positionName({ lang: l } as View, p.pos as Position), x: fmt.num(s.nitration[p.pos as Position], 0) }) : tr('rdNoDist');
      } else if (p.mode === 'versuch') {
        const t = bench.tubes[tubeSel]!;
        ctx.readout('info', tr('rdTube', { n: tubeSel + 1, name: tr(`obs_${observation(bench, t)}`) }));
        key = tr('rdTubes', { n: bench.tubes.filter((x) => x.hbr > 0.02).length });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { mech: 'canvasM', energie: 'canvasE', zweit: 'canvasD', versuch: 'canvasV', ueben: 'canvasQ' }[p.mode as Mode];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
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
        if (changed.has('rx') && source === 'input' && p.st !== 0) ctx.set({ st: 0 });
        if ((source === 'input' && changed.has('st')) || fresh || changed.has('rx') || changed.has('mode')) auto.stop();
        if (changed.has('st') || changed.has('rx')) {
          selectedArrow = null;
          progress = !fresh && !still() ? 0 : 1;
          if (p.mode === 'mech' && !fresh) ctx.announce(mechanismAnnouncement({ tr, lang: ctx.lang }, p.rx as (typeof REACTION_IDS)[number], stage()));
          if (progress < 1) play();
        }
        if (changed.has('ep')) {
          selectedStage = null;
          selectedSecond = false;
        }
        if (changed.has('sub') || changed.has('pos')) dirSelected = null;
        if (changed.has('fe')) bench.iron = p.fe;
        if (changed.has('uv')) bench.light = p.uv;
        if ((changed.has('fe') || changed.has('uv')) && benchBusy()) play();
        if (fresh) bench = newBench(p.fe, p.uv);
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id !== 'mall') auto.stop();
        if (id === 'mall') {
          if (still()) return;
          auto.start();
          if (stage() !== 0) {
            ctx.set({ st: 0 });
            return;
          }
          progress = 0;
          play();
        } else if (id === 'snext') {
          ctx.set({ st: stage() >= STEP_COUNT - 1 ? 0 : stage() + 1 });
          return;
        } else if (id === 'sprev') {
          ctx.set({ st: Math.max(0, stage() - 1) });
          return;
        } else if (id === 'add') {
          addBromine(bench, tubeSel);
          play();
        } else if (id === 'all') {
          TUBE_KINDS.forEach((_, i) => addBromine(bench, i));
          play();
        } else if (id === 'restart') bench = newBench(p.fe, p.uv);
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
          if (auto.next(h, progress, stage() >= STEP_COUNT - 1)) ctx.set({ st: stage() + 1 });
          busy = progress < 1 || auto.active;
        } else if (p.mode === 'versuch') {
          stepBench(bench, h);
          busy = benchBusy();
        }
        if (!busy) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        progress = 1;
        if (p.mode === 'versuch') bench = newBench(p.fe, p.uv);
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
            drawMechanism(v, r, { reaction: reaction(p.rx).id, stage: stage(), progress: still() ? 1 : progress, resonance: p.gf, wrong: p.wrong, numbers: numbers(), simple: simple(), selectedArrow, time });
            break;
          case 'energie':
            drawEnergy(v, r, { path: (ENERGY_PATHS as readonly string[]).includes(p.ep) ? (p.ep as EnergyPath) : 'sub', selected: selectedStage, selectedSecond, numbers: numbers(), simple: simple() });
            break;
          case 'zweit':
            drawDirecting(v, r, { sub: substituent(p.sub).id, pos: (POSITIONS as readonly string[]).includes(p.pos) ? (p.pos as Position) : 'p', numbers: numbers(), selected: dirSelected });
            break;
          case 'versuch':
            drawExperiment(v, r, { bench, selected: tubeSel, numbers: numbers(), time });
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

