import { defineSimulation, Surface, TapTarget, Tween, type KeyTarget } from '../../../sim-core';
import { equationText, oxidationText, type ChemTheme } from '../../../sim-core/chem';
import { drawEquationScene, stepAt, type EquationHits } from './equation';
import { fmtFormula } from './formula-draw';
import { drawLadderScene, type LadderHits } from './ladder';
import {
  applyRules,
  defaultAtom,
  EQ_STEPS,
  ladder,
  ladderHalf,
  LADDERS,
  mediumFor,
  nearestLevel,
  OWN_FORMULA,
  quizItem,
  reaction,
  reactionMedia,
  REACTIONS,
  RULE_SPECIES,
  ruleSpecies,
  solveReaction,
  STRUCTURES,
  structure,
  structureOxidation,
  type Level,
} from './model';
import { buttonAt, drawQuizScene, type QuizHits } from './quiz';
import { drawRulesScene, type OxStyle } from './rules';
import { atomAt, drawStructureScene, molFormula, type StructureHits } from './structure';
import { inBox, L, type Lang } from './util';

/**
 * Oxidationszahlen und Redoxgleichungen (Chemie, Schwerpunkt Nr. 35).
 *
 * Regeln (Formel → Oxidationszahlen mit Schritten, Ausnahmen, Mittelwerte),
 * Struktur (Bindungselektronen zum elektronegativeren Partner), Leiter der
 * Oxidationsstufen eines Elements, Redoxgleichung in sieben Schritten und
 * eine Übung. Rechnung im Kern (`calc/oxidation.ts`), Daten in `model.ts`;
 * Steckbrief `docs/chemie/steckbriefe/oxidationszahlen.md`.
 */

const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));

/** Stufen −IV … +VIII als Werte für die Menüs der Leiter. */
const LEVEL_VALUES = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8] as const;
const levelKey = (v: number) => (v < 0 ? `m${-v}` : v > 0 ? `p${v}` : '0');
const levelOf = (key: string) => (key === '0' ? 0 : key.startsWith('m') ? -Number(key.slice(1)) : Number(key.slice(1)) || 0);
const LEVEL_OPTIONS = LEVEL_VALUES.map((v) => ({ value: levelKey(v), label: L(oxidationText(v), oxidationText(v)) }));
type LevelKey = (typeof LEVEL_OPTIONS)[number]['value'];

/** Automatisches Weiterschalten der Gleichungsschritte beim Abspielen (s je Schritt). */
const STEP_SECONDS = 3.2;
/** Aufdecken der Regel-Schritte beim Abspielen (s je Schritt). */
const RULE_SECONDS = 1.2;

export default defineSimulation({
  id: 'oxidationszahlen',
  animated: true,
  layout: { aspect: 16 / 10, aspectNarrow: 0.5 },
  images: {
    permanganate: 'permanganat.webp',
    dichromate: 'dichromat.webp',
    copperNitric: 'kupfer-salpetersaeure.webp',
    zincCopper: 'zink-kupfersulfat.webp',
    sodiumChlorine: 'natrium-chlor.webp',
    bleach: 'bleichlauge.webp',
    thermite: 'thermit.webp',
    peroxide: 'wasserstoffperoxid-iodid.webp',
    magnetite: 'magnetit.webp',
    iron3: 'eisen3-loesung.webp',
    copperStages: 'kupfer-stufen.webp',
    sulfurCloud: 'schwefel-truebung.webp',
    nitrogenDioxide: 'no2-kolben.webp',
    sulfurPowder: 'schwefel.webp',
    chlorineFlask: 'chlor.webp',
  },
  groups: [
    { id: 'what', label: L('Teilchen und Reaktion', 'Particle and reaction') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'regeln', label: L('Regeln', 'Rules') },
        { value: 'struktur', label: L('Struktur', 'Structure') },
        { value: 'leiter', label: L('Leiter', 'Ladder') },
        { value: 'gleichung', label: L('Gleichung', 'Equation') },
        { value: 'uebung', label: L('Übung', 'Practice') },
      ],
      default: 'regeln',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'basic', label: L('Einstieg', 'Basic') },
        { value: 'adv', label: L('Vertieft', 'Advanced') },
      ],
      default: 'basic',
      help: (v) =>
        v.lvl === 'adv'
          ? L(
              'Formalladung zum Vergleich, mehr Teilchen in der Struktur und in der Übung, Elektronenzahl je Formelumsatz.',
              'Formal charge for comparison, more particles in the structure view and in practice, electrons per formula turnover.',
            )
          : null,
    },
    {
      key: 'sp',
      type: 'choice',
      label: L('Teilchen', 'Particle'),
      options: [
        ...RULE_SPECIES.map((s) => ({ value: s.id, label: L(`${fmtFormula(s.formula)} (${s.name.de})`, `${fmtFormula(s.formula)} (${s.name.en})`) })),
        { value: OWN_FORMULA, label: L('Eigene Formel …', 'Your own formula …') },
      ],
      default: 'kmno4',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('regeln'),
    },
    {
      key: 'f',
      type: 'text',
      label: L('Formel', 'Formula'),
      default: 'H2SO4',
      maxLength: 24,
      placeholder: L('z. B. KMnO4 oder SO4^2-', 'e.g. KMnO4 or SO4^2-'),
      group: 'what',
      visibleIf: (v) => inMode('regeln')(v) && v.sp === OWN_FORMULA,
      help: () => L('Ladung mit ^ am Ende: NH4+, SO4^2-, Fe^3+', 'Charge with ^ at the end: NH4+, SO4^2-, Fe^3+'),
    },
    {
      key: 'mol',
      type: 'choice',
      label: L('Molekül oder Ion', 'Molecule or ion'),
      options: STRUCTURES.map((s) => {
        const m = structure(s.id);
        return { value: s.id, label: L(`${m.name.de} (${molFormula(m.formula)})`, `${m.name.en} (${molFormula(m.formula)})`) };
      }),
      default: 'methanol',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('struktur'),
    },
    {
      key: 'split',
      type: 'boolean',
      label: L('Bindungselektronen zuordnen', 'Assign bonding electrons'),
      default: true,
      group: 'what',
      visibleIf: inMode('struktur'),
      help: () => L('Jedes Bindungselektronenpaar geht an den elektronegativeren Partner.', 'Each bonding pair goes to the more electronegative partner.'),
    },
    {
      key: 'el',
      type: 'choice',
      label: L('Element', 'Element'),
      options: LADDERS.map((l) => ({ value: l.id, label: L(`${l.name.de} (${l.symbol})`, `${l.name.en} (${l.symbol})`) })),
      default: 'n',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('leiter'),
    },
    { key: 'from', type: 'choice', label: L('Von Stufe', 'From level'), options: LEVEL_OPTIONS, default: 'm3', group: 'what', display: 'menu', visibleIf: inMode('leiter') },
    { key: 'to', type: 'choice', label: L('Nach Stufe', 'To level'), options: LEVEL_OPTIONS, default: 'p5', group: 'what', display: 'menu', visibleIf: inMode('leiter') },
    {
      key: 'rx',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: REACTIONS.map((r) => ({ value: r.id, label: r.name })),
      default: 'fe-mno4',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('gleichung'),
    },
    {
      key: 'med',
      type: 'choice',
      label: L('Lösung', 'Solution'),
      options: [
        { value: 'acidic', label: L('sauer', 'acidic') },
        { value: 'basic', label: L('alkalisch', 'alkaline') },
      ],
      default: 'acidic',
      group: 'what',
      visibleIf: (v) => inMode('gleichung')(v) && reactionMedia(reaction(String(v.rx))).length > 1,
    },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 1, max: EQ_STEPS, step: 1, default: 1, group: 'what', visibleIf: inMode('gleichung') },
    {
      key: 'q',
      type: 'number',
      label: L('Aufgabe Nr.', 'Task no.'),
      min: 1,
      max: 999,
      step: 1,
      default: 1,
      group: 'what',
      visibleIf: inMode('uebung'),
      help: () => L('Gleiche Nummer, gleiche Aufgabe – auch im geteilten Link.', 'Same number, same task – also in a shared link.'),
    },
    {
      key: 'style',
      type: 'choice',
      label: L('Schreibweise', 'Notation'),
      options: [
        { value: 'roman', label: L('römisch (+IV)', 'Roman (+IV)') },
        { value: 'arabic', label: L('arabisch (+4)', 'Arabic (+4)') },
      ],
      default: 'roman',
      group: 'show',
    },
    { key: 'num', type: 'boolean', label: L('Lösungen zeigen', 'Show solutions'), default: true, group: 'show', visibleIf: (v) => !inMode('uebung')(v) },
  ],
  resultsParam: 'num',
  readouts: [
    { key: 'oz', label: L('Oxidationszahl', 'Oxidation number'), spoiler: true },
    { key: 'e', label: L('Elektronen', 'Electrons'), spoiler: true },
    { key: 'agent', label: L('Oxidationsmittel', 'Oxidising agent'), spoiler: true },
    { key: 'eq', label: L('Gleichung', 'Equation'), spoiler: true },
    { key: 'score', label: L('Übung', 'Practice') },
  ],
  presets: [
    { id: 'water', label: L('Wasser: Regeln für H und O', 'Water: rules for H and O'), values: { mode: 'regeln', sp: 'h2o' } },
    { id: 'permanganate', label: L('Kaliumpermanganat: Mangan aus der Summe', 'Potassium permanganate: manganese from the sum'), values: { mode: 'regeln', sp: 'kmno4' } },
    { id: 'peroxide', label: L('Wasserstoffperoxid: Sauerstoff mit −I', 'Hydrogen peroxide: oxygen with −I'), values: { mode: 'regeln', sp: 'h2o2' } },
    { id: 'magnetite', label: L('Fe₃O₄: Mittelwert +8/3', 'Fe₃O₄: mean value +8/3'), values: { mode: 'regeln', sp: 'fe3o4' } },
    { id: 'carbon', label: L('Kohlenstoff von Methan bis Kohlenstoffdioxid', 'Carbon from methane to carbon dioxide'), values: { mode: 'struktur', mol: 'methanol', split: true } },
    { id: 'ethanol', label: L('Ethanol, Ethanal, Essigsäure', 'Ethanol, ethanal, acetic acid'), values: { mode: 'struktur', mol: 'ethanol', split: true } },
    { id: 'nitrogen', label: L('Stickstoff: von −III bis +V', 'Nitrogen: from −III to +V'), values: { mode: 'leiter', el: 'n', from: 'm3', to: 'p5' } },
    { id: 'manganese', label: L('Mangan: Farben der Stufen', 'Manganese: colours of the levels'), values: { mode: 'leiter', el: 'mn', from: 'p7', to: 'p2' } },
    { id: 'zn-cu', label: L('Zink und Kupfer(II)-Ionen', 'Zinc and copper(II) ions'), values: { mode: 'gleichung', rx: 'zn-cu', st: 1 } },
    { id: 'fe-mno4', label: L('Permanganat und Eisen(II) in saurer Lösung', 'Permanganate and iron(II) in acidic solution'), values: { mode: 'gleichung', rx: 'fe-mno4', st: 1 } },
    { id: 'cu-hno3', label: L('Kupfer und Salpetersäure', 'Copper and nitric acid'), values: { mode: 'gleichung', lvl: 'adv', rx: 'cu-hno3', st: 1 } },
    { id: 'bleach', label: L('Chlor in Natronlauge (Disproportionierung)', 'Chlorine in sodium hydroxide (disproportionation)'), values: { mode: 'gleichung', lvl: 'adv', rx: 'cl2-oh', st: 7 } },
    {
      id: 'sulfite',
      label: L('Permanganat und Sulfit in alkalischer Lösung', 'Permanganate and sulfite in alkaline solution'),
      values: { mode: 'gleichung', lvl: 'adv', rx: 'so3-mno4', med: 'basic', st: 5 },
    },
    { id: 'practice', label: L('Übung: Oxidationszahlen bestimmen', 'Practice: determine oxidation numbers'), values: { mode: 'uebung', q: 1 } },
  ],
  actions: [
    { id: 'prev', label: L('Schritt zurück', 'Step back'), visibleIf: inMode('gleichung') },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: inMode('gleichung', 'regeln') },
    { id: 'restart', label: L('Von vorn', 'From the start'), visibleIf: inMode('gleichung', 'regeln', 'struktur') },
    { id: 'new', label: L('Neue Aufgabe', 'New task'), primary: true, visibleIf: inMode('uebung') },
  ],
  hint: (v) =>
    v.mode === 'regeln'
      ? L(
          'Regeln der Reihe nach anwenden, der Rest folgt aus der Summe. „Von vorn“ zeigt die Schritte einzeln.',
          'Apply the rules in order; the rest follows from the sum. “From the start” shows the steps one by one.',
        )
      : v.mode === 'struktur'
        ? L('Tippe ein Atom an: Rechnung für dieses Atom. Unten wechselst du in der Reihe.', 'Tap an atom: calculation for this atom. Switch along the series below.')
        : v.mode === 'leiter'
          ? L('Tippe zwei Stufen an: Teilgleichung mit Elektronen.', 'Tap two levels: half-equation with electrons.')
          : v.mode === 'gleichung'
            ? L('Schritt für Schritt zur Redoxgleichung. Abspielen geht die Schritte von selbst durch.', 'Step by step to the redox equation. Play goes through the steps by itself.')
            : L('Tippe die Oxidationszahl des markierten Elements an.', 'Tap the oxidation number of the marked element.'),
  strings: {
    de: { canvas: 'Oxidationszahlen: Regeln an einer Formel, Strukturformel mit zugeordneten Elektronen, Leiter der Oxidationsstufen, Redoxgleichung in Schritten oder Übung.' },
    en: { canvas: 'Oxidation numbers: rules applied to a formula, structural formula with assigned electrons, ladder of oxidation states, redox equation in steps or practice.' },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(960, 600);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const de = lang === 'de';
    const th = () => ctx.theme as unknown as ChemTheme;
    const style = (): OxStyle => (p.style === 'arabic' ? 'arabic' : 'roman');
    const level = (): Level => (p.lvl === 'adv' ? 'adv' : 'basic');
    const img = (k: string | undefined) => (k ? ctx.images.get(k) : null);

    // Zustand
    let time = 0;
    /** Regeln: Zahl sichtbarer Schritte (Infinity = alle) */
    let shown = Infinity;
    let ruleClock = 0;
    let stepClock = 0;
    const shift = new Tween(1300);
    let selAtom = defaultAtom(structure(p.mol));
    // Übung
    let given: number | null = null;
    let answeredAt = 0;
    let right = 0;
    let total = 0;
    let streak = 0;
    // Treffer
    let structHits: StructureHits = { atoms: [], chips: [] };
    let ladderHits: LadderHits = { levels: [] };
    let eqHits: EquationHits = { steps: [] };
    let quizHits: QuizHits = { buttons: [] };

    const formula = () => (p.sp === OWN_FORMULA ? String(p.f ?? '').trim() : ruleSpecies(p.sp).formula);
    const currentReaction = () => reaction(p.rx);
    const medium = () => mediumFor(currentReaction(), p.med);
    const ladderNow = () => ladder(p.el);
    const fromValue = () => nearestLevel(ladderNow(), levelOf(p.from)).value;
    const toValue = () => nearestLevel(ladderNow(), levelOf(p.to)).value;
    const step = () => Math.max(1, Math.min(EQ_STEPS, Math.round(p.st)));

    /* -------------------------------------------------------------- */
    /* Messwerte                                                       */
    /* -------------------------------------------------------------- */

    const updateReadouts = () => {
      for (const k of ['oz', 'e', 'agent', 'eq', 'score']) ctx.readout(k, null);
      const st = style();
      if (p.mode === 'regeln') {
        const r = applyRules(formula());
        if ('result' in r && r.result.ok) {
          const last = r.result.steps.at(-1)!;
          ctx.readout('oz', `${last.element}: ${oxidationText(last.value, st)}`);
        }
      } else if (p.mode === 'struktur') {
        const { mol, atoms } = structureOxidation(p.mol);
        const i = Math.min(selAtom, mol.atoms.length - 1);
        ctx.readout('oz', `${mol.atoms[i]!.el}: ${oxidationText(atoms[i]!.value, st)}`);
      } else if (p.mode === 'leiter') {
        const l = ladderNow();
        const h = ladderHalf(l, fromValue(), toValue());
        ctx.readout('oz', `${l.symbol}: ${oxidationText(fromValue(), st)} → ${oxidationText(toValue(), st)}`);
        if (h) {
          ctx.readout('e', `${h.electrons} e⁻ ${h.kind === 'ox' ? (de ? 'abgegeben' : 'released') : de ? 'aufgenommen' : 'taken up'}`);
          ctx.readout('eq', equationText(h.eq));
        }
      } else if (p.mode === 'gleichung') {
        const r = currentReaction();
        const s = solveReaction(r, medium());
        const v = r.variants[medium()]!;
        ctx.readout('oz', `${s.ox.element}: ${oxidationText(s.ox.from, st)} → ${oxidationText(s.ox.to, st)}; ${s.red.element}: ${oxidationText(s.red.from, st)} → ${oxidationText(s.red.to, st)}`);
        ctx.readout('e', `${s.lcm} e⁻`);
        ctx.readout('agent', fmtFormula(v.red[0]));
        ctx.readout('eq', equationText(s.eq));
      } else {
        ctx.readout('score', de ? `${right} von ${total} richtig` : `${right} of ${total} correct`);
      }
    };

    /* -------------------------------------------------------------- */
    /* Antippen und Tastatur                                           */
    /* -------------------------------------------------------------- */

    new TapTarget(surface, {
      hit: (x, y) => {
        if (ctx.locked) return null;
        if (p.mode === 'struktur') {
          const a = atomAt(structHits, x, y);
          if (a !== null) return `atom:${a}`;
          for (const c of structHits.chips) if (inBox(c.box, x, y)) return `mol:${c.id}`;
        }
        if (p.mode === 'leiter') for (const h of ladderHits.levels) if (inBox(h.box, x, y)) return `level:${h.value}`;
        if (p.mode === 'gleichung') {
          const s = stepAt(eqHits, x, y);
          if (s !== null) return `step:${s}`;
        }
        if (p.mode === 'uebung') {
          const b = buttonAt(quizHits, x, y);
          if (b !== null) return `answer:${b}`;
        }
        return null;
      },
      onTap: (id) => activate(id),
    });

    function activate(id: string) {
      const [kind, value] = id.split(':') as [string, string];
      if (kind === 'atom') selAtom = Number(value);
      if (kind === 'mol') {
        const entry = STRUCTURES.find((s) => s.id === value);
        if (entry) ctx.set({ mol: entry.id });
      }
      if (kind === 'level') {
        const v = Number(value);
        // Erst „nach“ setzen; tippt man die Zielstufe nochmal an, wird sie zur Ausgangsstufe
        if (v === toValue() && v !== fromValue()) ctx.set({ from: levelKey(v) as LevelKey, to: levelKey(fromValue()) as LevelKey });
        else if (v !== fromValue()) ctx.set({ to: levelKey(v) as LevelKey });
      }
      if (kind === 'step') {
        stepClock = 0;
        ctx.set({ st: Number(value) });
      }
      if (kind === 'answer' && given === null) {
        given = Number(value);
        answeredAt = time;
        total += 1;
        const item = quizItem(p.q, level());
        if (given === item.answer) {
          right += 1;
          streak += 1;
        } else streak = 0;
      }
      updateReadouts();
      keyTargets();
      ctx.requestRender();
    }

    const keyTargets = () => {
      const list: KeyTarget[] = [];
      if (p.mode === 'struktur') {
        const mol = structure(p.mol);
        for (const h of structHits.atoms) list.push({ id: `atom:${h.index}`, label: `${mol.atoms[h.index]!.el} (${h.index + 1})`, rect: h.box, activate: () => activate(`atom:${h.index}`) });
        for (const c of structHits.chips) list.push({ id: `mol:${c.id}`, label: structure(c.id).name[lang], rect: c.box, activate: () => activate(`mol:${c.id}`) });
      }
      if (p.mode === 'leiter')
        for (const h of ladderHits.levels) list.push({ id: `level:${h.value}`, label: oxidationText(h.value, style()), rect: h.box, activate: () => activate(`level:${h.value}`) });
      if (p.mode === 'gleichung')
        for (const s of eqHits.steps) list.push({ id: `step:${s.step}`, label: de ? `Schritt ${s.step}` : `Step ${s.step}`, rect: s.box, activate: () => activate(`step:${s.step}`) });
      if (p.mode === 'uebung')
        for (const b of quizHits.buttons) list.push({ id: `answer:${b.value}`, label: oxidationText(b.value, style()), rect: b.box, activate: () => activate(`answer:${b.value}`) });
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Zeichnen                                                        */
    /* -------------------------------------------------------------- */

    const wideOf = (w: number, h: number) => w / h >= 1.2;

    function render() {
      const g = surface.begin();
      const W = surface.width;
      const H = surface.height;
      const narrow = !wideOf(W, H);
      const box = { x: 10, y: 10, w: W - 20, h: H - 20 };
      const t = th();
      structHits = { atoms: [], chips: [] };
      ladderHits = { levels: [] };
      eqHits = { steps: [] };
      quizHits = { buttons: [] };
      switch (p.mode) {
        case 'struktur': {
          if (selAtom >= structure(p.mol).atoms.length) selAtom = defaultAtom(structure(p.mol));
          structHits = drawStructureScene(g, {
            box,
            theme: t,
            lang,
            narrow,
            molId: p.mol,
            split: p.split,
            shift: shift.value,
            selected: selAtom,
            style: style(),
            hide: ctx.isHidden('oz'),
            adv: level() === 'adv',
            fmt: (v, d) => ctx.fmt.fixed(v, d),
          });
          if (shift.running) ctx.requestRender();
          break;
        }
        case 'leiter': {
          const l = ladderNow();
          ladderHits = drawLadderScene(g, {
            box,
            theme: t,
            lang,
            narrow,
            ladder: l,
            from: fromValue(),
            to: toValue(),
            half: ladderHalf(l, fromValue(), toValue()),
            style: style(),
            hide: ctx.isHidden('oz'),
            time,
            img: img(l.image),
          });
          break;
        }
        case 'gleichung': {
          const r = currentReaction();
          eqHits = drawEquationScene(g, {
            box,
            theme: t,
            lang,
            narrow,
            reaction: r,
            medium: medium(),
            solved: solveReaction(r, medium()),
            step: step(),
            time,
            style: style(),
            hide: ctx.isHidden('eq'),
            adv: level() === 'adv',
            img: img(r.image),
          });
          break;
        }
        case 'uebung': {
          quizHits = drawQuizScene(g, {
            box,
            theme: t,
            lang,
            narrow,
            item: quizItem(p.q, level()),
            number: p.q,
            given,
            right,
            total,
            streak,
            style: style(),
            time,
            since: time - answeredAt,
          });
          break;
        }
        default: {
          const sp = p.sp === OWN_FORMULA ? null : ruleSpecies(p.sp);
          const f = formula();
          const r = applyRules(f);
          drawRulesScene(g, {
            box,
            theme: t,
            lang,
            narrow,
            formula: f,
            name: sp ? sp.name[lang] : '',
            result: 'result' in r ? r.result : null,
            error: 'error' in r ? r.error : null,
            species: sp,
            style: style(),
            shown,
            hide: ctx.isHidden('oz'),
            img: img(sp?.image),
            time,
          });
        }
      }
      keyTargets();
    }

    const ruleStepCount = () => {
      const r = applyRules(formula());
      return 'result' in r ? r.result.steps.length : 0;
    };

    return {
      update(changed, source) {
        if (changed.has('mol')) selAtom = defaultAtom(structure(p.mol));
        if (changed.has('split') && p.split && source === 'input') shift.play();
        if (changed.has('sp') || changed.has('f')) shown = Infinity;
        if (changed.has('q')) given = null;
        if (changed.has('el') && source === 'input') {
          const l = ladder(p.el);
          const vals = l.levels.map((x) => x.value);
          ctx.set({ from: levelKey(Math.min(...vals)) as LevelKey, to: levelKey(Math.max(...vals)) as LevelKey });
        }
        updateReadouts();
        keyTargets();
      },
      tick(dt) {
        time += dt;
        if (p.mode === 'regeln' && Number.isFinite(shown)) {
          ruleClock += dt;
          if (ruleClock >= RULE_SECONDS) {
            ruleClock = 0;
            shown += 1;
            if (shown > ruleStepCount()) shown = Infinity;
          }
        }
        if (p.mode === 'gleichung' && step() < EQ_STEPS) {
          stepClock += dt;
          if (stepClock >= STEP_SECONDS) {
            stepClock = 0;
            ctx.set({ st: step() + 1 });
          }
        }
      },
      resetTime() {
        time = 0;
        stepClock = 0;
        ruleClock = 0;
      },
      render,
      action(id) {
        if (ctx.locked) return;
        if (id === 'next') {
          if (p.mode === 'gleichung') {
            stepClock = 0;
            ctx.set({ st: Math.min(EQ_STEPS, step() + 1) });
          } else if (p.mode === 'regeln') {
            ruleClock = 0;
            if (!Number.isFinite(shown)) shown = 1;
            else {
              shown += 1;
              if (shown > ruleStepCount()) shown = Infinity;
            }
          }
        }
        if (id === 'prev' && p.mode === 'gleichung') {
          stepClock = 0;
          ctx.set({ st: Math.max(1, step() - 1) });
        }
        if (id === 'restart') {
          if (p.mode === 'gleichung') {
            stepClock = 0;
            ctx.set({ st: 1 });
          }
          if (p.mode === 'regeln') {
            shown = 1;
            ruleClock = 0;
          }
          if (p.mode === 'struktur' && p.split) shift.play();
        }
        if (id === 'new' && p.mode === 'uebung') {
          given = null;
          ctx.set({ q: (p.q % 999) + 1 });
        }
        updateReadouts();
        ctx.requestRender();
      },
      hiddenChange() {
        updateReadouts();
      },
      destroy: () => surface.destroy(),
    };
  },
});
