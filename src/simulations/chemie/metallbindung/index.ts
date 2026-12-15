import { defineSimulation, ease, Surface, TapTarget, Tween, type KeyTarget } from '../../../sim-core';
import { elementBySymbol, type ChemTheme } from '../../../sim-core/chem';
import { drawPropertyScene, type PropertyHits } from './eigenschaften';
import { drawWireScene, heatPartner, type WireHits } from './leitung';
import {
  ALLOY_MAX,
  alloySites,
  blockersOnPlane,
  celsiusText,
  CHART_ADV,
  chargeBalance,
  chartMetal,
  ionText,
  likeChargesAfterShift,
  MODEL_METALS,
  modelMetal,
  num,
  PIECE_SIZES,
  pieceSize,
  PROPERTIES,
  PROPERTY_LABEL,
  propertyText,
  quizTask,
  signed,
  slipDistance,
  T_MAX,
  T_MIN,
  WIRE_METAL_IDS,
  wireState,
  type Level,
  type Property,
} from './model';
import { drawModelScene, type ModelHits } from './modell';
import { answerAt, drawQuizScene, type QuizHits } from './quiz';
import { L, type Lang } from './util';
import { drawDeformScene, type DeformHits } from './verformung';

/**
 * Metallbindung (Chemie, Schwerpunkt Nr. 49).
 *
 * Elektronengasmodell (Atome geben Valenzelektronen ab, Rümpfe und
 * Elektronengas, Ladungsbilanz, Anziehung in alle Richtungen), elektrische
 * Leitung mit Temperatureinfluss und Wärmeleitung, Verformung im Vergleich zum
 * Ionengitter (vertieft mit Legierung), Metalle im Vergleich und Übung.
 * Tabellenwerte im Kern (`chem/data/metals.ts`, `element-properties.ts`,
 * `elements.ts`); Steckbrief `docs/chemie/steckbriefe/metallbindung.md`.
 */

const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));

/** Dauer des Übergangs Atome → Elektronengas in ms. */
const GAS_MS = 1800;
/** Dauer des Hammerschlags in ms. */
const HIT_MS = 2600;
/** Längste Modellzeit beim Erwärmen (s). */
const HEAT_MAX = 60;

const elementLabel = (s: string) => {
  const e = elementBySymbol(s)!;
  return L(`${e.name.de} (${s})`, `${e.name.en} (${s})`);
};

/** Metalle des Modells, für die ein eigenes Foto im Ordner liegt (Schlüssel = Elementsymbol). */
const MODEL_PHOTOS = ['Na', 'K', 'Mg', 'Ca', 'Al'];

export default defineSimulation({
  id: 'metallbindung',
  animated: true,
  layout: { aspect: 16 / 10, aspectNarrow: 0.5 },
  images: {
    metals: 'metallproben.webp',
    wire: 'kupferdraht.webp',
    forge: 'schmieden.webp',
    // Kennbild des Metalls in der Eigenschaften-Karte (Schlüssel = Elementsymbol)
    Cu: 'probe-kupfer.webp',
    Ag: 'blech-silber.webp',
    Au: 'probe-gold.webp',
    Al: 'probe-aluminium.webp',
    Na: 'natrium.webp',
    W: 'wolfram.webp',
    Fe: 'probe-eisen.webp',
    Pb: 'blech-blei.webp',
    Ca: 'calcium.webp',
    Mg: 'blech-magnesium.webp',
    Zn: 'blech-zink.webp',
    K: 'kalium.webp',
    rods: 'metallstaebe.webp',
    brass: 'messing.webp',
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
        { value: 'modell', label: L('Modell', 'Model') },
        { value: 'leitung', label: L('Leitung', 'Conduction') },
        { value: 'verformung', label: L('Verformung', 'Deformation') },
        { value: 'eigenschaften', label: L('Eigenschaften', 'Properties') },
        { value: 'uebung', label: L('Übung', 'Practice') },
      ],
      default: 'modell',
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
              'Metall- und Rumpfradius, Packung, Formel für den Widerstand, Legierungen, mehr Metalle mit Gittertyp, Trend der Schmelztemperatur und schwierigere Übungsaufgaben.',
              'Metallic and core radius, packing, formula for the resistance, alloys, more metals with lattice type, melting-point trend and harder practice tasks.',
            )
          : null,
    },
    {
      key: 'm',
      type: 'choice',
      label: L('Metall', 'Metal'),
      options: MODEL_METALS.map((m) => ({ value: m.id, label: elementLabel(m.id) })),
      default: 'Na',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('modell'),
    },
    { key: 'g', type: 'number', label: L('Größe des Stücks', 'Size of the piece'), min: 1, max: PIECE_SIZES.length, step: 1, default: 2, group: 'view', visibleIf: inMode('modell') },
    { key: 'e', type: 'boolean', label: L('Elektronengas', 'Electron gas'), default: false, group: 'view', visibleIf: inMode('modell') },
    { key: 'sel', type: 'number', label: L('Angetippter Rumpf', 'Selected core'), min: -1, max: 23, step: 1, default: -1, group: 'view', visibleIf: () => false },
    {
      key: 'lm',
      type: 'choice',
      label: L('Metall des Drahts', 'Wire metal'),
      options: WIRE_METAL_IDS.map((s) => ({ value: s, label: elementLabel(s) })),
      default: 'Cu',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('leitung'),
    },
    { key: 'w', type: 'boolean', label: L('Wärmeleitung statt Strom', 'Heat conduction instead of current'), default: false, group: 'what', visibleIf: inMode('leitung') },
    { key: 'on', type: 'boolean', label: L('Spannung an', 'Voltage on'), default: false, group: 'what', visibleIf: (v) => inMode('leitung')(v) && v.w !== true },
    {
      key: 'T',
      type: 'number',
      label: L('Temperatur', 'Temperature'),
      min: T_MIN,
      max: T_MAX,
      step: 10,
      default: 20,
      unit: '°C',
      group: 'what',
      visibleIf: (v) => inMode('leitung')(v) && v.w !== true,
    },
    { key: 'cmp', type: 'boolean', label: L('Salz zum Vergleich', 'Salt for comparison'), default: true, group: 'view', visibleIf: inMode('verformung') },
    {
      key: 'fa',
      type: 'number',
      label: L('Fremdatome (Legierung)', 'Foreign atoms (alloy)'),
      min: 0,
      max: ALLOY_MAX,
      step: 5,
      default: 0,
      unit: '%',
      group: 'what',
      visibleIf: (v) => inMode('verformung')(v) && v.lvl === 'adv',
    },
    { key: 'hit', type: 'boolean', label: L('Hammerschlag', 'Hammer blow'), default: false, group: 'what', visibleIf: inMode('verformung') },
    {
      key: 'pr',
      type: 'choice',
      label: L('Eigenschaft', 'Property'),
      options: PROPERTIES.map((p) => ({ value: p, label: PROPERTY_LABEL[p] })),
      default: 'el',
      group: 'what',
      visibleIf: inMode('eigenschaften'),
    },
    {
      key: 'em',
      type: 'choice',
      label: L('Metall im Vergleich', 'Metal in the comparison'),
      options: CHART_ADV.map((s) => ({ value: s, label: elementLabel(s) })),
      default: 'Cu',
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
    { key: 'metal', label: L('Metall', 'Metal') },
    { key: 'cores', label: L('Atomrümpfe', 'Atomic cores') },
    { key: 'electrons', label: L('Elektronengas', 'Electron gas'), spoiler: true },
    { key: 'charge', label: L('Gesamtladung', 'Total charge'), spoiler: true },
    { key: 'rho', label: L('Spez. Widerstand', 'Resistivity'), spoiler: true },
    { key: 'sigma', label: L('Leitfähigkeit', 'Conductivity'), spoiler: true },
    { key: 'current', label: L('Stromstärke (Cu, 20 °C = 100 %)', 'Current (Cu, 20 °C = 100 %)'), spoiler: true },
    { key: 'slip', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'value', label: L('Wert', 'Value'), spoiler: true },
    { key: 'class', label: L('Einordnung', 'Classification'), spoiler: true },
    { key: 'score', label: L('Übung', 'Practice') },
  ],
  presets: [
    { id: 'na', label: L('Natrium: ein Elektron je Atom', 'Sodium: one electron per atom'), values: { mode: 'modell', m: 'Na', e: true, sel: -1 } },
    { id: 'al', label: L('Aluminium: drei Elektronen je Atom', 'Aluminium: three electrons per atom'), values: { mode: 'modell', m: 'Al', e: true, sel: -1 } },
    { id: 'attract', label: L('Anziehung in alle Richtungen', 'Attraction in all directions'), values: { mode: 'modell', m: 'Mg', g: 2, e: true, sel: 6 } },
    { id: 'wire', label: L('Kupferdraht mit Spannung', 'Copper wire with voltage'), values: { mode: 'leitung', lm: 'Cu', w: false, on: true, T: 20 } },
    { id: 'hot', label: L('Heißer Draht leitet schlechter', 'A hot wire conducts worse'), values: { mode: 'leitung', lm: 'Cu', w: false, on: true, T: 400 } },
    { id: 'heat', label: L('Wärmeleitung: Kupfer gegen Eisen', 'Heat conduction: copper versus iron'), values: { mode: 'leitung', lm: 'Cu', w: true } },
    { id: 'hammer', label: L('Hammerschlag: Metall gegen Salz', 'Hammer blow: metal versus salt'), values: { mode: 'verformung', cmp: true, hit: true, fa: 0 } },
    { id: 'alloy', label: L('Legierung: Fremdatome bremsen', 'Alloy: foreign atoms slow sliding'), values: { mode: 'verformung', lvl: 'adv', cmp: false, hit: true, fa: 10 } },
    { id: 'cond', label: L('Leitfähigkeit von Metallen', 'Conductivity of metals'), values: { mode: 'eigenschaften', pr: 'el', em: 'Cu' } },
    { id: 'dens', label: L('Leicht- und Schwermetalle', 'Light and heavy metals'), values: { mode: 'eigenschaften', pr: 'rho', em: 'Al' } },
    { id: 'trend', label: L('Schmelztemperatur und Valenzelektronen', 'Melting point and valence electrons'), values: { mode: 'eigenschaften', lvl: 'adv', pr: 'mp', em: 'Na' } },
    { id: 'practice', label: L('Übung: Metallbindung', 'Practice: metallic bonding'), values: { mode: 'uebung', q: 1 } },
  ],
  actions: [
    { id: 'release', label: L('Elektronen abgeben', 'Release electrons'), primary: true, visibleIf: (v) => inMode('modell')(v) && v.e !== true },
    { id: 'reset', label: L('Von vorn', 'Start again'), visibleIf: (v) => inMode('modell')(v) && v.e === true },
    { id: 'nosel', label: L('Auswahl aufheben', 'Clear selection'), visibleIf: (v) => inMode('modell')(v) && Number(v.sel) >= 0 },
    { id: 'switch', label: L('Schalter', 'Switch'), primary: true, visibleIf: (v) => inMode('leitung')(v) && v.w !== true },
    { id: 'reheat', label: L('Neu erwärmen', 'Heat again'), primary: true, visibleIf: (v) => inMode('leitung')(v) && v.w === true },
    { id: 'hammer', label: L('Hammerschlag', 'Hammer blow'), primary: true, visibleIf: (v) => inMode('verformung')(v) && v.hit !== true },
    { id: 'unhit', label: L('Von vorn', 'Start again'), visibleIf: (v) => inMode('verformung')(v) && v.hit === true },
    { id: 'nextpr', label: L('Nächste Eigenschaft', 'Next property'), primary: true, visibleIf: inMode('eigenschaften') },
    { id: 'new', label: L('Neue Aufgabe', 'New task'), primary: true, visibleIf: inMode('uebung') },
  ],
  hint: (v) =>
    v.mode === 'modell'
      ? L('„Elektronen abgeben“: Was wird aus den Valenzelektronen? Danach einen Rumpf antippen.', '“Release electrons”: what becomes of the valence electrons? Then tap a core.')
      : v.mode === 'leitung'
        ? v.w === true
          ? L('Abspielen: Wo wird der Stab zuerst warm, wann fällt die Wachsperle?', 'Press play: where does the rod get warm first, when does the wax bead drop?')
          : L('Schalter antippen, dann Temperatur ändern: Wann fließt mehr Strom?', 'Tap the switch, then change the temperature: when does more current flow?')
        : v.mode === 'verformung'
          ? L('Hammerschlag: Das Metall verformt sich, das Salz zerbricht – warum?', 'Hammer blow: the metal deforms, the salt shatters – why?')
          : v.mode === 'eigenschaften'
            ? L('Reiter wählen und Balken antippen: Welches Metall wofür?', 'Choose a tab and tap a bar: which metal for what?')
            : L('Tippe die richtige Antwort an. Die falschen Antworten enthalten typische Fehler.', 'Tap the correct answer. The wrong answers contain typical mistakes.'),
  strings: {
    de: {
      canvas:
        'Metallbindung: Atomrümpfe und Elektronengas mit Ladungsbilanz, Draht im Stromkreis mit Elektronendrift und Temperatur, Wärmeleitung in zwei Stäben, Hammerschlag auf Metall und Salz, Metalle im Balkenvergleich oder Übung.',
    },
    en: {
      canvas:
        'Metallic bonding: atomic cores and electron gas with charge balance, wire in a circuit with electron drift and temperature, heat conduction in two rods, hammer blow on metal and salt, metals compared in bars, or practice.',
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

    let time = 0;
    let heatTime = 0;
    const gasTween = new Tween(GAS_MS, ease.inOutCubic);
    let gasAnim = false;
    const hitTween = new Tween(HIT_MS, ease.linear);
    let hitAnim = false;
    // Übung
    let given: number | null = null;
    let answeredAt = 0;
    let right = 0;
    let total = 0;
    let streak = 0;
    // Treffer
    let modelHits: ModelHits = { cores: [] };
    let wireHits: WireHits = { switchBox: null };
    let deformHits: DeformHits = { panels: [] };
    let propertyHits: PropertyHits = { tabs: [], bars: [] };
    let quizHits: QuizHits = { buttons: [] };

    const clampInt = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(Number(x) || 0)));
    const metal = () => modelMetal(String(p.m));
    const atoms = () => {
      const [c, r] = pieceSize(p.g);
      return c * r;
    };
    const selected = () => {
      const s = clampInt(p.sel, -1, 23);
      return s < atoms() ? s : -1;
    };
    const wire = () => ((WIRE_METAL_IDS as readonly string[]).includes(String(p.lm)) ? String(p.lm) : 'Cu');
    const celsius = () => Math.max(T_MIN, Math.min(T_MAX, Number(p.T) || 0));
    const alloy = () => (level() === 'adv' ? clampInt(p.fa, 0, ALLOY_MAX) : 0);
    const property = (): Property => ((PROPERTIES as readonly string[]).includes(String(p.pr)) ? (p.pr as Property) : 'el');
    const chartSymbol = () => ((CHART_ADV as readonly string[]).includes(String(p.em)) ? String(p.em) : 'Cu');
    const gasValue = () => (gasAnim && gasTween.running ? gasTween.value : p.e ? 1 : 0);
    const hitValue = () => (hitAnim && hitTween.running ? hitTween.value : p.hit ? 1 : 0);

    /* -------------------------------------------------------------- */
    /* Messwerte                                                       */
    /* -------------------------------------------------------------- */

    const updateReadouts = () => {
      for (const k of ['metal', 'cores', 'electrons', 'charge', 'rho', 'sigma', 'current', 'slip', 'value', 'class', 'score']) ctx.readout(k, null);
      if (p.mode === 'modell') {
        const m = metal();
        const bal = chargeBalance(m, atoms());
        ctx.readout('metal', `${m.element.name[lang]} (${m.id})`);
        ctx.readout('cores', `${bal.cores} × ${ionText(m.id, m.valence)} = ${signed(bal.coreCharge)}`);
        if (p.e) {
          ctx.readout('electrons', de ? `${bal.electrons} Elektronen = ${signed(-bal.electrons)}` : `${bal.electrons} electrons = ${signed(-bal.electrons)}`);
          ctx.readout('charge', `${signed(bal.total)}`);
        } else ctx.readout('electrons', de ? 'noch an den Atomen' : 'still on the atoms');
      } else if (p.mode === 'leitung') {
        const id = wire();
        ctx.readout('metal', `${elementBySymbol(id)!.name[lang]} (${id})`);
        if (p.w) {
          ctx.readout('value', de ? `Vergleich mit ${elementBySymbol(heatPartner(id))!.name.de}` : `compared with ${elementBySymbol(heatPartner(id))!.name.en}`);
        } else {
          const st = wireState(id, celsius());
          ctx.readout('rho', `${num(st.rho, lang, 1, true)} nΩ·m (${celsiusText(st.celsius, lang)})`);
          ctx.readout('sigma', `${num(st.sigma, lang, 1, true)} MS/m`);
          ctx.readout('current', p.on ? `${num(Math.round(st.relCurrent * 100), lang)} %` : de ? 'Schalter offen' : 'switch open');
        }
      } else if (p.mode === 'verformung') {
        const a = alloy();
        ctx.readout('metal', a > 0 ? (de ? `Legierung, ${a} % Fremdatome` : `alloy, ${a} % foreign atoms`) : de ? 'reines Metall' : 'pure metal');
        if (p.hit) {
          const reach = slipDistance(blockersOnPlane(alloySites(a)));
          ctx.readout(
            'slip',
            de
              ? `Metall gleitet ${num(Math.round(reach * 100), lang)} % einer Teilung${p.cmp ? `; Salz: ${likeChargesAfterShift(1)} gleichnamige Paare → Bruch` : ''}`
              : `metal slides ${num(Math.round(reach * 100), lang)} % of a spacing${p.cmp ? `; salt: ${likeChargesAfterShift(1)} like pairs → fracture` : ''}`,
          );
        }
      } else if (p.mode === 'eigenschaften') {
        const m = chartMetal(chartSymbol());
        ctx.readout('metal', `${m.element.name[lang]} (${m.symbol})`);
        ctx.readout('value', `${PROPERTY_LABEL[property()][lang]}: ${propertyText(m, property(), lang)}`);
        ctx.readout('class', m.heavy ? (de ? 'Schwermetall' : 'heavy metal') : de ? 'Leichtmetall' : 'light metal');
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
        if (p.mode === 'modell') {
          let best: { index: number; d: number } | null = null;
          for (const c of modelHits.cores) {
            const d = Math.hypot(x - c.x, y - c.y);
            if (d <= c.r && (!best || d < best.d)) best = { index: c.index, d };
          }
          if (best) return `core:${best.index}`;
        }
        if (p.mode === 'leitung' && wireHits.switchBox && inside(wireHits.switchBox, x, y)) return 'switch';
        if (p.mode === 'verformung') for (const b of deformHits.panels) if (inside(b, x, y)) return p.hit ? null : 'hammer';
        if (p.mode === 'eigenschaften') {
          for (const tb of propertyHits.tabs) if (inside(tb.box, x, y)) return `pr:${tb.property}`;
          for (const b of propertyHits.bars) if (inside(b.box, x, y)) return `em:${b.symbol}`;
        }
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
      if (kind === 'core') {
        const i = Number(a);
        ctx.set({ sel: selected() === i ? -1 : i });
      }
      if (kind === 'switch') doAction('switch');
      if (kind === 'hammer') doAction('hammer');
      if (kind === 'pr') ctx.set({ pr: a as Property });
      if (kind === 'em') ctx.set({ em: a as (typeof CHART_ADV)[number] });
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
      if (p.mode === 'modell') {
        // nur die erste Reihe (sonst zu viele Ziele)
        const [cols] = pieceSize(p.g);
        for (const c of modelHits.cores.slice(0, cols))
          list.push({
            id: `core:${c.index}`,
            label: de ? `Atomrumpf ${c.index + 1}` : `atomic core ${c.index + 1}`,
            rect: { x: c.x - c.r, y: c.y - c.r, w: 2 * c.r, h: 2 * c.r },
            activate: () => activate(`core:${c.index}`),
          });
      }
      if (p.mode === 'leitung' && wireHits.switchBox) list.push({ id: 'switch', label: de ? 'Schalter' : 'switch', rect: wireHits.switchBox, activate: () => activate('switch') });
      if (p.mode === 'eigenschaften') {
        for (const tb of propertyHits.tabs) list.push({ id: `pr:${tb.property}`, label: tb.label, rect: tb.box, activate: () => activate(`pr:${tb.property}`) });
        for (const b of propertyHits.bars) list.push({ id: `em:${b.symbol}`, label: elementBySymbol(b.symbol)!.name[lang], rect: b.box, activate: () => activate(`em:${b.symbol}`) });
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

    function startGas() {
      gasAnim = true;
      gasTween.play();
    }
    function startHit() {
      hitAnim = true;
      hitTween.play();
    }

    function doAction(id: string) {
      if (id === 'release' && !p.e) {
        ctx.set({ e: true });
        startGas();
      }
      if (id === 'reset') {
        ctx.set({ e: false, sel: -1 });
        gasAnim = false;
      }
      if (id === 'nosel') ctx.set({ sel: -1 });
      if (id === 'switch') ctx.set({ on: !p.on });
      if (id === 'reheat') {
        heatTime = 0;
        ctx.clock.play();
      }
      if (id === 'hammer' && !p.hit) {
        ctx.set({ hit: true });
        startHit();
      }
      if (id === 'unhit') {
        ctx.set({ hit: false });
        hitAnim = false;
      }
      if (id === 'nextpr') ctx.set({ pr: PROPERTIES[(PROPERTIES.indexOf(property()) + 1) % PROPERTIES.length]! });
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
      let busy = false;
      modelHits = { cores: [] };
      wireHits = { switchBox: null };
      deformHits = { panels: [] };
      propertyHits = { tabs: [], bars: [] };
      quizHits = { buttons: [] };
      switch (p.mode) {
        case 'leitung':
          wireHits = drawWireScene(g, { box, theme: t, lang, narrow, metal: wire(), celsius: celsius(), on: p.on === true, heat: p.w === true, heatTime, time, hide, adv, photo: img(p.w === true ? 'rods' : 'wire'), heatPhoto: p.w === true });
          break;
        case 'verformung': {
          if (hitAnim && hitTween.running) busy = true;
          else hitAnim = false;
          deformHits = drawDeformScene(g, { box, theme: t, lang, narrow, hit: hitValue(), compare: p.cmp !== false, alloy: alloy(), time, hide, adv, photo: img(alloy() > 0 ? 'brass' : 'forge'), alloyPhoto: alloy() > 0 });
          break;
        }
        case 'eigenschaften':
          propertyHits = drawPropertyScene(g, { box, theme: t, lang, narrow, property: property(), metal: chartSymbol(), hide, adv, photo: img(chartSymbol()) });
          break;
        case 'uebung':
          quizHits = drawQuizScene(g, { box, theme: t, lang, narrow, task: quizTask(p.q, level()), given, right, total, streak, since: time - answeredAt });
          break;
        default: {
          if (gasAnim && gasTween.running) busy = true;
          else gasAnim = false;
          modelHits = drawModelScene(g, { box, theme: t, lang, narrow, metal: metal(), size: Number(p.g), gas: gasValue(), selected: selected(), time, hide, adv, photo: img(MODEL_PHOTOS.includes(metal().id) ? metal().id : 'metals'), metalPhoto: MODEL_PHOTOS.includes(metal().id) ? metal().id : null });
        }
      }
      keyTargets();
      if (busy) ctx.requestRender();
    }

    return {
      update(changed, source) {
        if (changed.has('q')) given = null;
        if (source === 'input') {
          if (changed.has('e') && p.e) startGas();
          if (changed.has('e') && !p.e) gasAnim = false;
          if (changed.has('hit') && p.hit) startHit();
          if (changed.has('hit') && !p.hit) hitAnim = false;
          if (changed.has('m') || changed.has('g')) ctx.set({ sel: -1 });
        }
        if (changed.has('w') || changed.has('lm')) heatTime = 0;
        updateReadouts();
        keyTargets();
      },
      tick(dt) {
        time += dt;
        if (p.mode === 'leitung' && p.w) heatTime = Math.min(HEAT_MAX, heatTime + dt);
        updateReadouts();
      },
      resetTime() {
        time = 0;
        heatTime = 0;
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
