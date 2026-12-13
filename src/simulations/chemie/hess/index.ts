/**
 * Satz von Hess und Bildungsenthalpien.
 *
 * Fünf Ansichten: zwei Wege im Kreisprozess (Enthalpie als Zustandsgröße),
 * Gleichungen mit Faktoren kombinieren, Δ_rH° aus Bildungsenthalpien „über
 * die Elemente“, Abschätzung über Bindungsenthalpien (vertieft) und der
 * Born-Haber-Kreisprozess für Ionengitter (vertieft). Alle Werte aus der
 * Kern-Tabelle, damit jeder Weg auf denselben Wert führt.
 */
import { defineSimulation, Surface, TapTarget } from '../../../sim-core';
import { readAtomColors, solveFactors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { renderBonds } from './bonds';
import { latticeText, renderBornHaber } from './bornhaber';
import { renderCombine } from './combine';
import { renderFormation } from './formation';
import {
  bondResult,
  bondReaction,
  BOND_REACTIONS,
  cycle,
  cycleValues,
  CYCLES,
  factorValue,
  FACTORS,
  formation,
  formationResult,
  FORMATIONS,
  heatingValues,
  puzzle,
  puzzleState,
  PUZZLES,
  salt,
  saltCycle,
  SALTS,
  species,
  WALK_SPEED,
  type FactorText,
} from './model';
import { inBox, kj, num, type Box, type Hit } from './util';
import { viewColors, type View } from './view';
import { renderWays } from './ways';

const L = (de: string, en: string) => ({ de, en });

const ADV = L(' (vertieft)', ' (advanced)');
const advLabel = (l: { de: string; en: string }, adv: boolean) => (adv ? L(`${l.de}${ADV.de}`, `${l.en}${ADV.en}`) : l);

const CY_OPTIONS = CYCLES.map((c) => ({
  value: c.key,
  label: advLabel(c.title, c.adv),
}));
const PZ_OPTIONS = PUZZLES.map((p) => ({
  value: p.key,
  label: advLabel(p.title, p.adv),
}));
const RX_OPTIONS = FORMATIONS.map((r) => ({ value: r.key, label: r.title }));
const BD_OPTIONS = BOND_REACTIONS.map((r) => ({
  value: r.key,
  label: r.title,
}));
const SALT_OPTIONS = SALTS.map((s) => ({
  value: s.key,
  label: L(`${species(s.saltKey).text.replace('(s)', '')} – ${species(s.saltKey).name.de}`, `${species(s.saltKey).text.replace('(s)', '')} – ${species(s.saltKey).name.en}`),
}));
const FACTOR_OPTIONS = FACTORS.map((f) => ({
  value: f,
  label: L(f === '0' ? '0 (weglassen)' : f.replace('-', '−').replace('.', ','), f === '0' ? '0 (leave out)' : f.replace('-', '−')),
}));

/** Ansichten, die zum vertieften Niveau gehören. */
const ADV_MODES = ['bindungen', 'bornhaber'];

/** Ablaufgeschwindigkeiten: Bindungen (Phasen je s), Born-Haber (Stufen je s). */
const BOND_SPEED = 0.45;
const STEP_SPEED = 0.8;

const inMode =
  (...m: string[]) =>
  (v: Record<string, unknown>) =>
    m.includes(v.mode as string);

export default defineSimulation({
  id: 'hess',
  animated: true,
  layout: { aspect: 16 / 10, aspectNarrow: 0.5 },
  images: {
    berg: 'berg.webp',
    graphite: 'graphit.webp',
    diamond: 'diamant.webp',
    sulfur: 'schwefel.webp',
    limestone: 'kalkstein.webp',
    quicklime: 'branntkalk.webp',
    salt: 'kochsalz.webp',
    sodium: 'natrium.webp',
    chlorine: 'chlor.webp',
    magnesium: 'magnesium.webp',
    mgo: 'magnesiumoxid.webp',
    rust: 'eisenoxid.webp',
    aluminium: 'aluminium.webp',
    iron: 'eisen.webp',
    flame: 'gasflamme.webp',
    glucose: 'traubenzucker.webp',
    calcium: 'calcium.webp',
    calciumchlorid: 'calciumchlorid.webp',
  },
  groups: [
    { id: 'task', label: L('Beispiel', 'Example') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'wege', label: L('Zwei Wege', 'Two routes') },
        { value: 'kombinieren', label: L('Kombinieren', 'Combine') },
        {
          value: 'bildung',
          label: L('Bildungsenthalpien', 'Enthalpies of formation'),
        },
        { value: 'bindungen', label: L('Bindungen', 'Bonds') },
        { value: 'bornhaber', label: L('Born-Haber', 'Born–Haber') },
      ],
      default: 'wege',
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
      help: L('Vertieft: Bindungsenthalpien, Born-Haber-Kreisprozess, Diamant und weitere Beispiele.', 'Advanced: bond enthalpies, Born–Haber cycle, diamond and more examples.'),
    },
    {
      key: 'cy',
      type: 'choice',
      label: L('Kreisprozess', 'Cycle'),
      options: CY_OPTIONS,
      default: 'co2',
      display: 'menu',
      group: 'task',
      visibleIf: inMode('wege'),
    },
    {
      key: 'path',
      type: 'choice',
      label: L('Weg', 'Route'),
      options: [
        { value: 'ab', label: L('beide', 'both') },
        { value: 'a', label: L('A direkt', 'A direct') },
        { value: 'b', label: L('B in Schritten', 'B in steps') },
      ],
      default: 'ab',
      group: 'task',
      visibleIf: inMode('wege'),
    },
    {
      key: 'ana',
      type: 'boolean',
      label: L('Berg-Vergleich', 'Mountain analogy'),
      default: true,
      group: 'show',
      visibleIf: inMode('wege'),
    },
    {
      key: 'pz',
      type: 'choice',
      label: L('Aufgabe', 'Task'),
      options: PZ_OPTIONS,
      default: 'co',
      display: 'menu',
      group: 'task',
      visibleIf: inMode('kombinieren'),
    },
    {
      key: 'f1',
      type: 'choice',
      label: L('Faktor Gleichung 1', 'Factor equation 1'),
      options: FACTOR_OPTIONS,
      default: '0',
      display: 'menu',
      group: 'task',
      visibleIf: inMode('kombinieren'),
    },
    {
      key: 'f2',
      type: 'choice',
      label: L('Faktor Gleichung 2', 'Factor equation 2'),
      options: FACTOR_OPTIONS,
      default: '0',
      display: 'menu',
      group: 'task',
      visibleIf: inMode('kombinieren'),
    },
    {
      key: 'f3',
      type: 'choice',
      label: L('Faktor Gleichung 3', 'Factor equation 3'),
      options: FACTOR_OPTIONS,
      default: '0',
      display: 'menu',
      group: 'task',
      visibleIf: inMode('kombinieren'),
    },
    {
      key: 'rx',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: RX_OPTIONS,
      default: 'ch4',
      display: 'menu',
      group: 'task',
      visibleIf: inMode('bildung'),
    },
    {
      key: 'wz',
      type: 'choice',
      label: L('Wasser im Produkt', 'Water in the product'),
      options: [
        { value: 'l', label: L('flüssig', 'liquid') },
        { value: 'g', label: L('Dampf', 'steam') },
      ],
      default: 'l',
      group: 'task',
      visibleIf: (v) => v.mode === 'bildung' && !!formation(v.rx as string).waterSwitch,
      help: L('Flüssig: Brennwert. Dampf: Heizwert – die Kondensationswärme fehlt.', 'Liquid: gross value. Steam: net value – the heat of condensation is missing.'),
    },
    {
      key: 'bd',
      type: 'choice',
      label: L('Gasreaktion', 'Gas reaction'),
      options: BD_OPTIONS,
      default: 'hcl',
      display: 'menu',
      group: 'task',
      visibleIf: inMode('bindungen'),
    },
    {
      key: 'salt',
      type: 'choice',
      label: L('Salz', 'Salt'),
      options: SALT_OPTIONS,
      default: 'nacl',
      display: 'menu',
      group: 'task',
      visibleIf: inMode('bornhaber'),
    },
  ],
  readouts: [
    { key: 'dH', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'ref', label: L('Vergleich', 'Comparison'), spoiler: true },
  ],
  presets: [
    {
      id: 'carbon',
      label: L('Kohlenstoff verbrennen: direkt oder über CO', 'Burning carbon: directly or via CO'),
      values: { mode: 'wege', cy: 'co2', path: 'ab', ana: true },
    },
    {
      id: 'water',
      label: L('Wasser: flüssig oder als Dampf', 'Water: liquid or as steam'),
      values: { mode: 'wege', cy: 'h2o', path: 'ab' },
    },
    {
      id: 'co',
      label: L('Bildungsenthalpie von CO kombinieren', 'Combine the enthalpy of formation of CO'),
      values: { mode: 'kombinieren', pz: 'co', f1: '0', f2: '0', f3: '0' },
    },
    {
      id: 'methane',
      label: L('Methan aus den Elementen – nicht direkt messbar', 'Methane from the elements – not measurable directly'),
      values: { mode: 'kombinieren', pz: 'ch4', f1: '0', f2: '0', f3: '0' },
    },
    {
      id: 'thermite',
      label: L('Thermitreaktion', 'Thermite reaction'),
      values: {
        mode: 'kombinieren',
        pz: 'thermite',
        f1: '0',
        f2: '0',
        f3: '0',
      },
    },
    {
      id: 'diamond',
      label: L('Graphit → Diamant (vertieft)', 'Graphite → diamond (advanced)'),
      values: { mode: 'wege', lvl: 'adv', cy: 'diamond', path: 'ab' },
    },
    {
      id: 'heating',
      label: L('Brennwert und Heizwert von Methan', 'Gross and net heating value of methane'),
      values: { mode: 'bildung', rx: 'ch4', wz: 'g' },
    },
    {
      id: 'lime',
      label: L('Kalkbrennen', 'Lime burning'),
      values: { mode: 'bildung', rx: 'caco3' },
    },
    {
      id: 'hcl',
      label: L('Chlorwasserstoff aus Bindungsenthalpien (vertieft)', 'Hydrogen chloride from bond enthalpies (advanced)'),
      values: { mode: 'bindungen', lvl: 'adv', bd: 'hcl' },
    },
    {
      id: 'methanebonds',
      label: L('Methan verbrennen: Bindungen gegen Tabelle (vertieft)', 'Burning methane: bonds versus table (advanced)'),
      values: { mode: 'bindungen', lvl: 'adv', bd: 'ch4' },
    },
    {
      id: 'nacl',
      label: L('Born-Haber: Kochsalz (vertieft)', 'Born–Haber: table salt (advanced)'),
      values: { mode: 'bornhaber', lvl: 'adv', salt: 'nacl' },
    },
    {
      id: 'mgo',
      label: L('MgO gegen NaCl: doppelte Ladung (vertieft)', 'MgO versus NaCl: double charge (advanced)'),
      values: { mode: 'bornhaber', lvl: 'adv', salt: 'mgo' },
    },
  ],
  actions: [
    {
      id: 'solve',
      label: L('Lösung zeigen', 'Show solution'),
      visibleIf: inMode('kombinieren'),
    },
    {
      id: 'clear',
      label: L('Faktoren auf 0', 'Factors to 0'),
      visibleIf: inMode('kombinieren'),
    },
  ],
  hint: (v) =>
    v.mode === 'wege'
      ? L('Abspielen: Die Markierung läuft Weg A und Weg B ab und summiert ΔH. Pfeile antippen.', 'Play: the marker walks route A and route B and adds up ΔH. Tap the arrows.')
      : v.mode === 'kombinieren'
        ? L(
            'Faktoren antippen: umkehren (−), vervielfachen (2, ½) oder weglassen (0), bis die Summe die Zielgleichung ist.',
            'Tap the factors: reverse (−), multiply (2, ½) or leave out (0) until the sum is the target equation.',
          )
        : v.mode === 'bildung'
          ? L('Elemente liegen auf null. Pfeile antippen: Edukte zerlegen, Produkte bilden.', 'Elements lie at zero. Tap the arrows: decompose the reactants, form the products.')
          : v.mode === 'bindungen'
            ? L('Abspielen: erst alle Bindungen spalten, dann die neuen bilden.', 'Play: first break all bonds, then form the new ones.')
            : L('Abspielen: Stufe für Stufe vom Element zum Ionengitter. Balken antippen wählt das Salz.', 'Play: step by step from the elements to the ionic lattice. Tap a bar to choose the salt.'),
  strings: {
    de: {
      canvas:
        'Enthalpie-Niveauschema mit Pfeilen für die Teilschritte, daneben Stoffkarten, Gleichungen mit Faktoren, Tabelle der Bildungsenthalpien, Strukturformeln oder Born-Haber-Kreisprozess mit Rechenweg.',
    },
    en: {
      canvas:
        'Enthalpy level diagram with arrows for the individual steps, alongside substance cards, equations with factors, a table of enthalpies of formation, structural formulas or the Born–Haber cycle with working.',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(960, 600);
    const p = ctx.params;
    const lang = ctx.lang;
    const de = lang === 'de';

    /** Fortschritt des Abspielens (je Ansicht verschieden gezählt). */
    let u = 0;
    /** Angetippter Pfeil. */
    let focus: string | null = null;
    let hits: Hit[] = [];
    let atoms: AtomColors = readAtomColors();

    const adv = () => p.lvl === 'adv';
    const factors = () => [factorValue(p.f1), factorValue(p.f2), factorValue(p.f3)];
    const uMax = () => {
      if (p.mode === 'wege') return p.path === 'ab' ? 2 : 1;
      if (p.mode === 'bindungen') return 2;
      if (p.mode === 'bornhaber') return saltCycle(salt(p.salt)).steps.length;
      return 0;
    };

    const updateReadouts = () => {
      const hide = (k: string) => ctx.isHidden(k);
      let main = '';
      let ref = '';
      if (p.mode === 'wege') {
        const v = cycleValues(cycle(p.cy));
        main = `Δ_{r}H = ${kj(v.direct, lang)}`;
        ref = de ? `Weg B: ${kj(v.step1, lang)} + (${kj(v.step2, lang)})` : `Route B: ${kj(v.step1, lang)} + (${kj(v.step2, lang)})`;
      } else if (p.mode === 'kombinieren') {
        const st = puzzleState(puzzle(p.pz), factors());
        main = st.solved ? `Δ_{r}H = ${kj(st.sum.dH, lang)}` : de ? 'noch nicht gelöst' : 'not solved yet';
        ref = de ? `${st.used} von 3 Gleichungen benutzt` : `${st.used} of 3 equations used`;
      } else if (p.mode === 'bildung') {
        const r = formation(p.rx);
        const res = formationResult(r, p.wz);
        main = `Δ_{r}H° = ${kj(res.dH, lang)}`;
        const hv = heatingValues(r);
        ref = hv
          ? de
            ? `Brennwert ${num(hv.gross, lang)} kJ/g, Heizwert ${num(hv.net, lang)} kJ/g`
            : `gross ${num(hv.gross, lang)} kJ/g, net ${num(hv.net, lang)} kJ/g`
          : `Σ_{P} ${kj(res.sumP, lang)} · Σ_{E} ${kj(res.sumE, lang)}`;
      } else if (p.mode === 'bindungen') {
        const res = bondResult(bondReaction(p.bd));
        main = `Δ_{r}H ≈ ${kj(res.estimate.dH, lang, 0)}`;
        ref = de ? `Tabelle: ${kj(res.exact, lang)}` : `Table: ${kj(res.exact, lang)}`;
      } else {
        const s = salt(p.salt);
        main = latticeText(s, lang);
        ref = `Δ_{f}H° = ${kj(species(s.saltKey).dHf, lang)}`;
      }
      ctx.readout('dH', hide('dH') ? '?' : main);
      ctx.readout('ref', hide('ref') ? '?' : ref);
    };

    /* -------------------------------------------------------------- */
    /* Antippen                                                        */
    /* -------------------------------------------------------------- */

    const choose = (id: string) => {
      const [k, val] = id.split(':') as [string, string];
      if (k === 'arrow') focus = focus === val ? null : val;
      else if (k === 'f1' || k === 'f2' || k === 'f3') ctx.set({ [k]: val as FactorText } as Partial<typeof p>);
      else if (k === 'salt') {
        ctx.set({ salt: val as typeof p.salt });
        u = 0;
      }
      updateReadouts();
      ctx.requestRender();
    };

    new TapTarget(surface, {
      hit: (x, y) => {
        if (ctx.locked) return null;
        const h = hits.find((q) => inBox(q.rect, x, y, 2));
        return h ? h.id : null;
      },
      onTap: (id) => choose(id),
    });

    const keyTargets = () =>
      ctx.setKeyTargets(
        hits.map((h) => ({
          id: h.id,
          label: h.label,
          rect: h.rect,
          activate: () => choose(h.id),
        })),
      );

    return {
      update(changed, source) {
        if (['mode', 'cy', 'path', 'bd', 'salt', 'rx', 'pz'].some((k) => changed.has(k))) {
          u = 0;
          focus = null;
          ctx.clock.pause();
        }
        if (source === 'input') {
          // Vertiefte Ansichten und Beispiele schalten das Niveau mit
          const needAdv = (changed.has('mode') && ADV_MODES.includes(p.mode)) || (changed.has('cy') && cycle(p.cy).adv) || (changed.has('pz') && puzzle(p.pz).adv);
          if (needAdv && !adv()) ctx.set({ lvl: 'adv' });
          // Neue Aufgabe: Faktoren zurück auf 0
          if (changed.has('pz')) ctx.set({ f1: '0', f2: '0', f3: '0' });
        }
        updateReadouts();
      },
      tick(dt) {
        const max = uMax();
        if (max <= 0) {
          ctx.clock.pause();
          return;
        }
        if (u >= max) u = 0;
        const speed = p.mode === 'wege' ? WALK_SPEED : p.mode === 'bindungen' ? BOND_SPEED : STEP_SPEED;
        u = Math.min(max, u + dt * speed);
        if (u >= max) ctx.clock.pause();
      },
      resetTime() {
        u = 0;
        updateReadouts();
      },
      render() {
        const g = surface.begin();
        atoms = readAtomColors(surface.canvas);
        const t = ctx.theme as unknown as ChemTheme;
        const W = surface.width;
        const H = surface.height;
        const narrow = W / H < 1.2;
        hits = [];
        const v: View = {
          g,
          t,
          lang,
          adv: adv(),
          compact: narrow,
          hide: ctx.isHidden('dH'),
          img: (k) => ctx.images.get(k),
          atoms,
          colors: viewColors(t),
          hits,
        };
        const area: Box = { x: 10, y: 10, w: W - 20, h: H - 20 };
        if (p.mode === 'wege')
          renderWays(v, area, {
            cycle: cycle(p.cy),
            path: p.path,
            u: Math.min(u, uMax()),
            analogy: p.ana,
            focus,
          });
        else if (p.mode === 'kombinieren') {
          const pz = puzzle(p.pz);
          const f = factors();
          renderCombine(v, area, {
            puzzle: pz,
            factors: f,
            factorTexts: [p.f1, p.f2, p.f3],
            state: puzzleState(pz, f),
          });
        } else if (p.mode === 'bildung')
          renderFormation(v, area, {
            reaction: formation(p.rx),
            water: p.wz,
            focus,
          });
        else if (p.mode === 'bindungen') renderBonds(v, area, { reaction: bondReaction(p.bd), u, focus });
        else renderBornHaber(v, area, { salt: salt(p.salt), u, focus });
        keyTargets();
      },
      action(id) {
        if (ctx.locked) return;
        if (id === 'solve') {
          const pz = puzzle(p.pz);
          const sol = solveFactors(pz.given, pz.target.species, FACTORS.map(factorValue));
          if (sol)
            ctx.set({
              f1: String(sol[0]) as FactorText,
              f2: String(sol[1]) as FactorText,
              f3: String(sol[2]) as FactorText,
            });
        } else if (id === 'clear') ctx.set({ f1: '0', f2: '0', f3: '0' });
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

// Nur für Tests: Hilfen ohne Zustand
export const _internal = {
  CY_OPTIONS,
  PZ_OPTIONS,
  RX_OPTIONS,
  BD_OPTIONS,
  SALT_OPTIONS,
  FACTOR_OPTIONS,
  ADV_MODES,
  BOND_SPEED,
  STEP_SPEED,
};
