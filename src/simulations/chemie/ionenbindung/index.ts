import { defineSimulation, ease, formatNumber, Surface, TapTarget, Tween, type KeyTarget } from '../../../sim-core';
import type { ChemTheme } from '../../../sim-core/chem';
import { drawFormationScene, saltPhoto, type FormationHits } from './bildung';
import { drawPropertyScene, propertyAt, type PropertyHits } from './eigenschaften';
import { drawFormulaScene, type FormulaHits } from './formel';
import { drawLatticeScene, ionAt, type LatticeHits } from './gitter';
import {
  anionOption,
  ANIONS,
  cationOption,
  CATIONS,
  checkFormula,
  conducts,
  COUNT_MAX,
  ionText,
  LATTICE_MAX,
  LATTICE_MIN,
  quizTask,
  SALT_CASES,
  SALT_POINTS,
  saltCase,
  saltEnergy,
  saltPoint,
  signed,
  subscript,
  transferCount,
  transferState,
  type Level,
  type Phase,
} from './model';
import { answerAt, drawQuizScene, type QuizHits } from './quiz';
import { L, type Lang } from './util';

/**
 * Ionenbindung und Salze (Chemie, Schwerpunkt Nr. 48).
 *
 * Elektronenübergang vom Metall zum Nichtmetall im Schalenmodell (vertieft mit
 * Energiebilanz nach Born-Haber), Verhältnisformel aus den Ionenladungen (auch
 * mit zusammengesetzten Ionen), drehbares Natriumchlorid-Gitter mit Nachbarn,
 * Elementarzelle und verschiebbarer Schicht, Leitfähigkeit und
 * Schmelztemperaturen; Übung. Tabellenwerte im Kern (`chem/data/salts.ts`,
 * `thermo.ts`, `elements.ts`); Steckbrief `docs/chemie/steckbriefe/ionenbindung.md`.
 */

const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));

/** Sekunden je Elektronenübergang beim Abspielen. */
const STEP_SECONDS = 1.4;
/** Dauer der Elektronen-Animation in ms. */
const MOVE_MS = 900;
/** Dauer von Verschieben und Brechen in ms. */
const BREAK_MS = 2200;
/** Neigung des Gitters (rad). */
const PITCH = 0.42;

const ionLabel = (o: { formula: string; charge: number; name: { de: string; en: string } }) => L(`${ionText(o.formula, o.charge)} ${o.name.de}`, `${ionText(o.formula, o.charge)} ${o.name.en}`);

export default defineSimulation({
  id: 'ionenbindung',
  animated: true,
  layout: { aspect: 16 / 10, aspectNarrow: 0.5 },
  images: {
    bench: 'labortisch.webp',
    bulb: 'gluehlampe.webp',
    crystal: 'steinsalz.webp',
    reaction: 'natrium-chlor.webp',
    melt: 'salzschmelze.webp',
    fluorit: 'fluorit.webp',
    magnesiumchlorid: 'magnesiumchlorid.webp',
    aluminiumoxid: 'aluminiumoxid.webp',
    branntkalk: 'branntkalk.webp',
  },
  groups: [
    { id: 'what', label: L('Auswahl', 'Selection') },
    { id: 'view', label: L('Darstellung', 'Display') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bildung', label: L('Bildung', 'Formation') },
        { value: 'formel', label: L('Formel', 'Formula') },
        { value: 'gitter', label: L('Gitter', 'Lattice') },
        { value: 'eigenschaften', label: L('Eigenschaften', 'Properties') },
        { value: 'uebung', label: L('Übung', 'Practice') },
      ],
      default: 'bildung',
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
              'Energiebilanz der Salzbildung (Born-Haber), Kreuzregel, Elementarzelle, alle Schmelztemperaturen mit Coulomb-Maß und schwierigere Übungsaufgaben.',
              'Energy balance of salt formation (Born-Haber), criss-cross rule, unit cell, all melting points with Coulomb measure and harder practice tasks.',
            )
          : null,
    },
    {
      key: 's',
      type: 'choice',
      label: L('Salz', 'Salt'),
      options: SALT_CASES.map((s) => ({
        value: s.id,
        label: L(`${subscript(s.formula)} aus ${s.metal.name.de} und ${s.nonmetal.name.de}`, `${subscript(s.formula)} from ${s.metal.name.en} and ${s.nonmetal.name.en}`),
      })),
      default: 'NaCl',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('bildung'),
    },
    { key: 'k', type: 'number', label: L('Übertragene Elektronen', 'Electrons transferred'), min: 0, max: 6, step: 1, default: 0, group: 'what', visibleIf: inMode('bildung') },
    {
      key: 'cat',
      type: 'choice',
      label: L('Kation', 'Cation'),
      options: CATIONS.map((c) => ({ value: c.id, label: ionLabel(c) })),
      default: 'Ca',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('formel'),
    },
    {
      key: 'an',
      type: 'choice',
      label: L('Anion', 'Anion'),
      options: ANIONS.map((c) => ({ value: c.id, label: ionLabel(c) })),
      default: 'Cl',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('formel'),
    },
    { key: 'nc', type: 'number', label: L('Zahl der Kationen', 'Number of cations'), min: 1, max: COUNT_MAX, step: 1, default: 1, group: 'what', visibleIf: inMode('formel') },
    { key: 'na', type: 'number', label: L('Zahl der Anionen', 'Number of anions'), min: 1, max: COUNT_MAX, step: 1, default: 1, group: 'what', visibleIf: inMode('formel') },
    { key: 'n', type: 'number', label: L('Ionen je Kante', 'Ions per edge'), min: LATTICE_MIN, max: LATTICE_MAX, step: 1, default: 3, group: 'view', visibleIf: inMode('gitter') },
    { key: 'rot', type: 'number', label: L('Drehung', 'Rotation'), min: 0, max: 355, step: 5, default: 30, unit: '°', group: 'view', visibleIf: inMode('gitter') },
    { key: 'sph', type: 'boolean', label: L('Kugelmodell', 'Sphere model'), default: true, group: 'view', visibleIf: inMode('gitter') },
    { key: 'cell', type: 'boolean', label: L('Elementarzelle', 'Unit cell'), default: false, group: 'view', visibleIf: inMode('gitter') },
    { key: 'sel', type: 'number', label: L('Ausgewähltes Ion', 'Selected ion'), min: -1, max: LATTICE_MAX ** 3 - 1, step: 1, default: -1, group: 'view', visibleIf: () => false },
    { key: 'sh', type: 'boolean', label: L('Schicht verschoben', 'Layer shifted'), default: false, group: 'view', visibleIf: inMode('gitter') },
    {
      key: 'ph',
      type: 'choice',
      label: L('Zustand', 'State'),
      options: [
        { value: 'fest', label: L('fest', 'solid') },
        { value: 'schmelze', label: L('Schmelze', 'melt') },
        { value: 'loesung', label: L('Lösung in Wasser', 'solution in water') },
      ],
      default: 'fest',
      group: 'what',
      visibleIf: inMode('eigenschaften'),
    },
    {
      key: 'sz',
      type: 'choice',
      label: L('Salz im Vergleich', 'Salt in the comparison'),
      options: SALT_POINTS.map((s) => ({ value: s.formula, label: L(subscript(s.formula), subscript(s.formula)) })),
      default: 'NaCl',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('eigenschaften'),
    },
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
    { key: 'num', type: 'boolean', label: L('Lösungen zeigen', 'Show solutions'), default: true, group: 'show', visibleIf: (v) => !inMode('uebung')(v) },
  ],
  resultsParam: 'num',
  readouts: [
    { key: 'salt', label: L('Salz', 'Salt') },
    { key: 'ions', label: L('Ionen', 'Ions'), spoiler: true },
    { key: 'e', label: L('Elektronen', 'Electrons') },
    { key: 'charge', label: L('Gesamtladung', 'Total charge') },
    { key: 'ratio', label: L('Verhältnisformel', 'Empirical formula'), spoiler: true },
    { key: 'lat', label: L('Gitterenthalpie', 'Lattice enthalpy'), spoiler: true },
    { key: 'cn', label: L('Koordinationszahl', 'Coordination number'), spoiler: true },
    { key: 'mp', label: L('Schmelztemperatur', 'Melting point'), spoiler: true },
    { key: 'cond', label: L('Leitfähigkeit', 'Conductivity'), spoiler: true },
    { key: 'score', label: L('Übung', 'Practice') },
  ],
  presets: [
    { id: 'nacl', label: L('Natrium und Chlor: ein Elektron wechselt', 'Sodium and chlorine: one electron moves'), values: { mode: 'bildung', s: 'NaCl', k: 0 } },
    { id: 'mgo', label: L('Magnesiumoxid: zwei Elektronen', 'Magnesium oxide: two electrons'), values: { mode: 'bildung', s: 'MgO', k: 0 } },
    { id: 'cacl2', label: L('Calciumchlorid: ein Ca, zwei Cl', 'Calcium chloride: one Ca, two Cl'), values: { mode: 'bildung', s: 'CaCl2', k: 0 } },
    { id: 'al2o3', label: L('Aluminiumoxid: sechs Elektronen', 'Aluminium oxide: six electrons'), values: { mode: 'bildung', s: 'Al2O3', k: 0 } },
    { id: 'energy', label: L('Energiebilanz von Natriumchlorid', 'Energy balance of sodium chloride'), values: { mode: 'bildung', lvl: 'adv', s: 'NaCl', k: 1 } },
    { id: 'formula', label: L('Formel finden: Calcium und Chlorid', 'Find the formula: calcium and chloride'), values: { mode: 'formel', cat: 'Ca', an: 'Cl', nc: 1, na: 1 } },
    { id: 'alo', label: L('Formel finden: Aluminium und Oxid', 'Find the formula: aluminium and oxide'), values: { mode: 'formel', cat: 'Al', an: 'O', nc: 1, na: 1 } },
    { id: 'phosphate', label: L('Calciumphosphat mit Klammern', 'Calcium phosphate with brackets'), values: { mode: 'formel', lvl: 'adv', cat: 'Ca', an: 'PO4', nc: 1, na: 1 } },
    { id: 'lattice', label: L('Gitter: sechs Nachbarn', 'Lattice: six neighbours'), values: { mode: 'gitter', n: 3, sel: 13, sph: true, sh: false, cell: false } },
    { id: 'cell', label: L('Elementarzelle im Linienmodell', 'Unit cell in the line model'), values: { mode: 'gitter', lvl: 'adv', n: 3, sel: -1, sph: false, cell: true, sh: false } },
    { id: 'brittle', label: L('Hammerschlag: Kristall bricht', 'Hammer blow: crystal breaks'), values: { mode: 'gitter', n: 4, sel: -1, sph: true, sh: true, cell: false } },
    { id: 'melt', label: L('Leitfähigkeit: Schmelze', 'Conductivity: melt'), values: { mode: 'eigenschaften', ph: 'schmelze', sz: 'NaCl' } },
    { id: 'mp', label: L('Schmelztemperaturen: Magnesiumoxid', 'Melting points: magnesium oxide'), values: { mode: 'eigenschaften', lvl: 'adv', ph: 'fest', sz: 'MgO' } },
    { id: 'practice', label: L('Übung: Ionenbindung', 'Practice: ionic bonding'), values: { mode: 'uebung', q: 1 } },
  ],
  actions: [
    { id: 'step', label: L('Elektron übertragen', 'Transfer electron'), primary: true, visibleIf: inMode('bildung') },
    { id: 'all', label: L('Alle übertragen', 'Transfer all'), visibleIf: inMode('bildung') },
    { id: 'back', label: L('Von vorn', 'Start again'), visibleIf: inMode('bildung') },
    { id: 'balance', label: L('Ausgleichen', 'Balance'), primary: true, visibleIf: inMode('formel') },
    { id: 'one', label: L('Zurück auf 1 : 1', 'Back to 1 : 1'), visibleIf: inMode('formel') },
    { id: 'hammer', label: L('Schicht verschieben', 'Shift layer'), primary: true, visibleIf: (v) => inMode('gitter')(v) && v.sh !== true },
    { id: 'restore', label: L('Kristall heil', 'Crystal whole'), visibleIf: (v) => inMode('gitter')(v) && v.sh === true },
    { id: 'nosel', label: L('Auswahl aufheben', 'Clear selection'), visibleIf: (v) => inMode('gitter')(v) && Number(v.sel) >= 0 },
    { id: 'nextph', label: L('Nächster Zustand', 'Next state'), primary: true, visibleIf: inMode('eigenschaften') },
    { id: 'new', label: L('Neue Aufgabe', 'New task'), primary: true, visibleIf: inMode('uebung') },
  ],
  hint: (v) =>
    v.mode === 'bildung'
      ? L(
          'Elektron übertragen (oder Abspielen): Wer gibt ab, wer nimmt auf – bis alle Außenschalen voll sind.',
          'Transfer an electron (or press play): who gives, who takes – until all outer shells are full.',
        )
      : v.mode === 'formel'
        ? L('Mit + und − Ionen dazunehmen, bis die Ladungen sich ausgleichen.', 'Add ions with + and − until the charges balance.')
        : v.mode === 'gitter'
          ? L(
              'Ion antippen: Nachbarn zeigen. Abspielen dreht das Gitter. „Schicht verschieben“ zeigt, warum Salze spröde sind.',
              'Tap an ion: show its neighbours. Play rotates the lattice. “Shift layer” shows why salts are brittle.',
            )
          : v.mode === 'eigenschaften'
            ? L(
                'Zustand wählen: Wann leuchtet die Lampe? Balken antippen: Warum schmilzt dieses Salz so hoch?',
                'Choose a state: when does the lamp light up? Tap a bar: why does this salt melt so high?',
              )
            : L('Tippe die richtige Antwort an. Die falschen Antworten enthalten typische Fehler.', 'Tap the correct answer. The wrong answers contain typical mistakes.'),
  strings: {
    de: {
      canvas:
        'Ionenbindung: Metall- und Nichtmetallatome im Schalenmodell mit Elektronenübergang und Energietreppe, Kationen und Anionen mit Ladungsleiste und Formel, drehbares Natriumchlorid-Gitter, Leitfähigkeitsprüfer und Schmelztemperaturen oder Übung.',
    },
    en: {
      canvas:
        'Ionic bonding: metal and non-metal atoms in the shell model with electron transfer and energy staircase, cations and anions with charge bar and formula, rotatable sodium chloride lattice, conductivity tester and melting points, or practice.',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(960, 600);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const de = lang === 'de';
    const th = () => ctx.theme as unknown as ChemTheme;
    const level = (): Level => (p.lvl === 'adv' ? 'adv' : 'basic');
    const img = (k: string) => ctx.images.get(k);
    const fmt = (x: number, d: number) => formatNumber(x, lang, { decimals: d });

    let time = 0;
    let stepAcc = 0;
    let spin = 0;
    // Animationen nach einem Ereignis
    const move = new Tween(MOVE_MS, ease.outCubic);
    let moveKind: 'transfer' | 'c' | 'a' | null = null;
    const crack = new Tween(BREAK_MS, ease.inOutCubic);
    let cracking = false;
    // Übung
    let given: number | null = null;
    let answeredAt = 0;
    let right = 0;
    let total = 0;
    let streak = 0;
    // Treffer
    let formationHits: FormationHits = { atoms: [] };
    let formulaHits: FormulaHits = { buttons: [] };
    let latticeHits: LatticeHits = { ions: [] };
    let propertyHits: PropertyHits = { bars: [], phases: [] };
    let quizHits: QuizHits = { buttons: [] };

    const clampInt = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(Number(x) || 0)));
    const salt = () => saltCase(String(p.s));
    const transfers = () => clampInt(p.k, 0, transferCount(salt()));
    const cat = () => cationOption(String(p.cat));
    const an = () => anionOption(String(p.an));
    const nc = () => clampInt(p.nc, 1, COUNT_MAX);
    const na = () => clampInt(p.na, 1, COUNT_MAX);
    const size = () => clampInt(p.n, LATTICE_MIN, LATTICE_MAX);
    const selected = () => {
      const s = clampInt(p.sel, -1, LATTICE_MAX ** 3 - 1);
      return s < size() ** 3 ? s : -1;
    };
    const phase = (): Phase => (p.ph === 'schmelze' || p.ph === 'loesung' ? (p.ph as Phase) : 'fest');
    const startMove = (kind: NonNullable<typeof moveKind>) => {
      moveKind = kind;
      move.play();
      ctx.requestRender();
    };

    /* -------------------------------------------------------------- */
    /* Messwerte                                                       */
    /* -------------------------------------------------------------- */

    const updateReadouts = () => {
      for (const k of ['salt', 'ions', 'e', 'charge', 'ratio', 'lat', 'cn', 'mp', 'cond', 'score']) ctx.readout(k, null);
      if (p.mode === 'bildung') {
        const s = salt();
        const k = transfers();
        ctx.readout('salt', subscript(s.formula));
        ctx.readout('e', de ? `${k} von ${transferCount(s)} übertragen` : `${k} of ${transferCount(s)} transferred`);
        ctx.readout('ions', `${s.nc} ${ionText(s.metal.symbol, s.qc)} + ${s.na} ${ionText(s.nonmetal.symbol, s.qa)}`);
        const st = transferState(s, k);
        const q = [...st.metalCharge, ...st.nonmetalCharge].reduce((a, b) => a + b, 0);
        ctx.readout('charge', signed(q));
        const en = saltEnergy(s);
        if (en && level() === 'adv') ctx.readout('lat', `${en.lattice < 0 ? '−' : '+'}${fmt(Math.abs(Math.round(en.lattice)), 0)} kJ/mol`);
      } else if (p.mode === 'formel') {
        const c = checkFormula(cat(), an(), nc(), na());
        ctx.readout('salt', `${nc()} ${ionText(cat().formula, cat().charge)} + ${na()} ${ionText(an().formula, an().charge)}`);
        ctx.readout('charge', signed(c.charge));
        ctx.readout('ratio', `${subscript(c.formula)}${c.name ? ` (${c.name[lang]})` : ''}`);
      } else if (p.mode === 'gitter') {
        const n = size();
        ctx.readout('salt', de ? 'Natriumchlorid NaCl' : 'sodium chloride NaCl');
        ctx.readout('ions', `${n ** 3}`);
        ctx.readout('cn', '6');
      } else if (p.mode === 'eigenschaften') {
        const s = saltPoint(String(p.sz));
        ctx.readout('salt', subscript(s.formula));
        ctx.readout('mp', `${fmt(s.meltingPoint, 0)} °C`);
        ctx.readout('cond', conducts(phase()) ? (de ? 'leitet (Ionen beweglich)' : 'conducts (ions mobile)') : de ? 'leitet nicht (Ionen fest)' : 'does not conduct (ions fixed)');
      } else {
        ctx.readout('score', de ? `${right} von ${total} richtig` : `${right} of ${total} correct`);
      }
    };

    /* -------------------------------------------------------------- */
    /* Antippen und Tastatur                                           */
    /* -------------------------------------------------------------- */

    const inside = (b: { x: number; y: number; w: number; h: number }, x: number, y: number) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

    new TapTarget(surface, {
      hit: (x, y) => {
        if (ctx.locked) return null;
        if (p.mode === 'bildung') for (const a of formationHits.atoms) if (inside(a.box, x, y)) return 'step';
        if (p.mode === 'formel') for (const b of formulaHits.buttons) if (inside(b.box, x, y)) return `btn:${b.id}`;
        if (p.mode === 'gitter') {
          const i = ionAt(latticeHits, x, y);
          if (i !== null) return `ion:${i}`;
        }
        if (p.mode === 'eigenschaften') return propertyAt(propertyHits, x, y);
        if (p.mode === 'uebung') {
          const b = answerAt(quizHits, x, y);
          if (b !== null) return `answer:${b}`;
        }
        return null;
      },
      onTap: (id) => activate(id),
    });

    function activate(id: string) {
      const [kind, a] = id.split(':') as [string, string | undefined];
      if (kind === 'step') doAction('step');
      if (kind === 'btn') {
        if (a === 'c+' && nc() < COUNT_MAX) {
          ctx.set({ nc: nc() + 1 });
          startMove('c');
        }
        if (a === 'c-' && nc() > 1) ctx.set({ nc: nc() - 1 });
        if (a === 'a+' && na() < COUNT_MAX) {
          ctx.set({ na: na() + 1 });
          startMove('a');
        }
        if (a === 'a-' && na() > 1) ctx.set({ na: na() - 1 });
      }
      if (kind === 'ion') {
        const i = Number(a);
        ctx.set({ sel: selected() === i ? -1 : i });
      }
      if (kind === 'phase') ctx.set({ ph: a as Phase });
      if (kind === 'salt') ctx.set({ sz: a! });
      if (kind === 'answer' && given === null) {
        given = Number(a);
        answeredAt = time;
        total += 1;
        const task = quizTask(p.q, level());
        if (task.options[given]!.kind === 'right') {
          right += 1;
          streak += 1;
        } else streak = 0;
      }
      updateReadouts();
      ctx.requestRender();
    }

    const keyTargets = () => {
      const list: KeyTarget[] = [];
      if (p.mode === 'formel') for (const b of formulaHits.buttons) list.push({ id: `btn:${b.id}`, label: b.label, rect: b.box, activate: () => activate(`btn:${b.id}`) });
      if (p.mode === 'gitter') {
        // nur die vordersten Ionen (sonst zu viele Ziele)
        const front = [...latticeHits.ions].sort((x, y) => y.depth - x.depth).slice(0, 9);
        for (const f of front)
          list.push({
            id: `ion:${f.index}`,
            label: f.q > 0 ? (de ? 'Natrium-Ion' : 'sodium ion') : de ? 'Chlorid-Ion' : 'chloride ion',
            rect: { x: f.x - f.r, y: f.y - f.r, w: 2 * f.r, h: 2 * f.r },
            activate: () => activate(`ion:${f.index}`),
          });
      }
      if (p.mode === 'eigenschaften') {
        for (const ph of propertyHits.phases) list.push({ id: `phase:${ph.phase}`, label: ph.label, rect: ph.box, activate: () => activate(`phase:${ph.phase}`) });
        for (const b of propertyHits.bars) list.push({ id: `salt:${b.formula}`, label: subscript(b.formula), rect: b.box, activate: () => activate(`salt:${b.formula}`) });
      }
      if (p.mode === 'uebung') {
        const task = quizTask(p.q, level());
        for (const b of quizHits.buttons) list.push({ id: `answer:${b.index}`, label: task.options[b.index]!.label[lang], rect: b.box, activate: () => activate(`answer:${b.index}`) });
      }
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Aktionen                                                        */
    /* -------------------------------------------------------------- */

    function doAction(id: string) {
      if (id === 'step') {
        const k = transfers();
        if (k < transferCount(salt())) {
          ctx.set({ k: k + 1 });
          startMove('transfer');
        }
      }
      if (id === 'all') {
        ctx.set({ k: transferCount(salt()) });
        moveKind = null;
      }
      if (id === 'back') {
        ctx.set({ k: 0 });
        moveKind = null;
        stepAcc = 0;
      }
      if (id === 'balance') {
        const c = checkFormula(cat(), an(), 1, 1);
        ctx.set({ nc: c.counts.cations, na: c.counts.anions });
      }
      if (id === 'one') ctx.set({ nc: 1, na: 1 });
      if (id === 'hammer') {
        ctx.set({ sh: true });
        cracking = true;
        crack.play();
      }
      if (id === 'restore') {
        ctx.set({ sh: false });
        cracking = false;
      }
      if (id === 'nosel') ctx.set({ sel: -1 });
      if (id === 'nextph') {
        const order: Phase[] = ['fest', 'schmelze', 'loesung'];
        ctx.set({ ph: order[(order.indexOf(phase()) + 1) % order.length]! });
      }
      if (id === 'new' && p.mode === 'uebung') {
        given = null;
        ctx.set({ q: (p.q % 999) + 1 });
      }
    }

    /* -------------------------------------------------------------- */
    /* Zeichnen                                                        */
    /* -------------------------------------------------------------- */

    function render() {
      const g = surface.begin();
      const W = surface.width;
      const H = surface.height;
      const narrow = W / H < 1.2;
      const box = { x: 10, y: 10, w: W - 20, h: H - 20 };
      const t = th();
      const hide = ctx.isHidden('res');
      const adv = level() === 'adv';
      const running = moveKind !== null && move.running;
      const f = running ? move.value : 1;
      formationHits = { atoms: [] };
      formulaHits = { buttons: [] };
      latticeHits = { ions: [] };
      propertyHits = { bars: [], phases: [] };
      quizHits = { buttons: [] };
      let busy = running;
      switch (p.mode) {
        case 'formel': {
          const arriving = running && (moveKind === 'c' || moveKind === 'a') ? { side: moveKind, f } : null;
          formulaHits = drawFormulaScene(g, { box, theme: t, lang, narrow, cation: cat(), anion: an(), nc: nc(), na: na(), arriving, time, hide, adv });
          break;
        }
        case 'gitter': {
          const c = cracking && crack.running ? crack.value : p.sh ? 1 : 0;
          if (cracking && crack.running) busy = true;
          else cracking = false;
          const shift = Math.min(1, c * 1.6);
          const lift = Math.max(0, (c - 0.62) / 0.38);
          const yaw = ((Number(p.rot) || 0) * Math.PI) / 180 + spin;
          latticeHits = drawLatticeScene(g, {
            box,
            theme: t,
            lang,
            narrow,
            size: size(),
            yaw,
            pitch: PITCH,
            spheres: p.sph !== false,
            cell: p.cell === true,
            selected: selected(),
            shift,
            lift,
            time,
            hide,
            adv,
            photo: img('crystal'),
          });
          break;
        }
        case 'eigenschaften':
          propertyHits = drawPropertyScene(g, { box, theme: t, lang, narrow, phase: phase(), salt: String(p.sz), time, hide, adv, photo: img('melt'), bench: img('bench'), bulb: img('bulb'), dpr: surface.dpr });
          break;
        case 'uebung':
          quizHits = drawQuizScene(g, { box, theme: t, lang, narrow, task: quizTask(p.q, level()), given, right, total, streak, since: time - answeredAt });
          break;
        default: {
          const k = transfers();
          const animating = running && moveKind === 'transfer' && k > 0;
          formationHits = drawFormationScene(g, { box, theme: t, lang, narrow, salt: salt(), done: animating ? k - 1 : k, moving: animating ? f : null, time, hide, adv, photo: img(saltPhoto(salt().id)?.key ?? 'reaction') });
        }
      }
      keyTargets();
      if (busy) ctx.requestRender();
      else moveKind = null;
    }

    return {
      update(changed, source) {
        if (changed.has('q')) given = null;
        if (source === 'input') {
          if (changed.has('s')) ctx.set({ k: 0 });
          if (changed.has('cat') || changed.has('an')) ctx.set({ nc: 1, na: 1 });
          if (changed.has('n')) ctx.set({ sel: -1 });
          if (changed.has('sh') && p.sh) {
            cracking = true;
            crack.play();
          }
        }
        updateReadouts();
        keyTargets();
      },
      tick(dt) {
        time += dt;
        if (p.mode === 'bildung') {
          stepAcc += dt;
          if (stepAcc >= STEP_SECONDS) {
            stepAcc = 0;
            if (transfers() >= transferCount(salt())) ctx.clock.pause();
            else doAction('step');
          }
        } else if (p.mode === 'gitter') spin += dt * 0.45;
        updateReadouts();
      },
      resetTime() {
        time = 0;
        stepAcc = 0;
        spin = 0;
      },
      render,
      action(id) {
        if (ctx.locked) return;
        doAction(id);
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
