import { defineSimulation, drawCard, Plot, prefersReducedMotion, roundRect, Surface, TapTarget, withAlpha, type Rect } from '../../../sim-core';
import {
  ELEMENTS,
  elementByZ,
  elementProperties,
  equationText,
  flameColor,
  glowColor,
  mainGroup,
  mixColor,
  parseEquation,
  readElementColors,
  readIndicatorColors,
  shellOccupancy,
  stateAt,
  valenceElectrons,
  type ChemTheme,
  type ElementPalette,
} from '../../../sim-core/chem';
import { FACTS } from './facts';
import {
  blockOf,
  CATEGORY_NAMES,
  CATEGORY_ORDER,
  checkTap,
  checkText,
  FAMILIES,
  familyReactivity,
  firstBigJump,
  groupMembers,
  ionShells,
  knownBy,
  lewisDots,
  mainGroupCharge,
  makeTask,
  metalClass,
  MNEMONICS,
  orbitalBoxes,
  periodMembers,
  predicted,
  PROPERTIES,
  propertyLevel,
  propertyValue,
  romanMainGroup,
  SALT_METALS,
  SALT_NONMETALS,
  saltFormula,
  saltName,
  shortConfiguration,
  SUCCESSIVE_IE,
  trendDirection,
  trendExceptions,
  unpairedElectrons,
  type Block,
  type FamilyId,
  type MetalClass,
  type PropertyKey,
  type Task,
} from './model';
import { drawAmpoules, drawFlame, drawOrbitalBoxes, drawShells, drawTubes, drawWaterReaction, halogenColors } from './scenes';
import { cellRect, columnRect, drawTable, drawTile, gapRect, heatColor, hitColumn, hitTable, inkOn, rowRect, tableGeometry, tableHeightFor, type CellStyle, type TableGeometry } from './table';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'tafel' | 'aufbau' | 'trends' | 'familien' | 'tipps' | 'ueben';
type ColorMode = 'cat' | 'block' | 'state' | 'metal' | 'disc' | 'mass';
type Tip = 'ionen' | 'salz' | 'esel' | 'wo';

/** Reihenfolge der Unterschalen nach Energie (Madelung), für das Kästchenschema. */
const ENERGY_ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];

interface Layout {
  table: Rect;
  lower: Rect;
  card: Rect;
  wide: boolean;
}

/** Tafel oben links, darunter die Arbeitsfläche, rechts (bzw. unten) die Karte. */
function layoutFor(w: number, h: number): Layout {
  if (w >= 600 && w / h >= 1.1) {
    const cw = Math.round(Math.min(390, Math.max(250, w * 0.32)));
    const lw = w - cw - 10;
    const th = Math.min(tableHeightFor(lw), Math.round(h * 0.6));
    return { table: { x: 0, y: 0, w: lw, h: th }, lower: { x: 0, y: th + 4, w: lw, h: h - th - 4 }, card: { x: lw + 10, y: 0, w: cw, h }, wide: true };
  }
  const th = tableHeightFor(w);
  const lh = Math.round((h - th) * 0.4);
  return { table: { x: 0, y: 0, w, h: th }, lower: { x: 0, y: th + 2, w, h: lh }, card: { x: 0, y: th + lh + 6, w, h: h - th - lh - 6 }, wide: false };
}

const SALT_METAL_OPTIONS = SALT_METALS.flatMap((m) => m.charges.map((c) => ({ symbol: m.symbol, charge: c, value: m.charges.length > 1 ? `${m.symbol}${c}` : m.symbol })));

export default defineSimulation({
  id: 'periodensystem',
  animated: true,
  images: {
    'roehre-He': 'edelgasroehre-helium.webp',
    'roehre-Ne': 'edelgasroehre-neon.webp',
    'roehre-Ar': 'edelgasroehre-argon.webp',
    'roehre-Kr': 'edelgasroehre-krypton.webp',
    'roehre-Xe': 'edelgasroehre-xenon.webp',
    'ampulle-F': 'ampulle-fluor.webp',
    'ampulle-Cl': 'ampulle-chlor.webp',
    'ampulle-Br': 'ampulle-brom.webp',
    'ampulle-I': 'ampulle-iod.webp',
  },
  animatedIf: (v) => v.mode === 'familien' || (v.mode === 'aufbau' && v.spin === true),
  layout: { aspect: 1.3, aspectNarrow: 0.45 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'tafel', label: L('Tafel: alle 118 Elemente', 'Table: all 118 elements') },
        { value: 'aufbau', label: L('Aufbau: Schalen füllen sich', 'Structure: shells fill up') },
        { value: 'trends', label: L('Trends: Eigenschaften im Vergleich', 'Trends: comparing properties') },
        { value: 'familien', label: L('Elementfamilien', 'Element groups') },
        { value: 'tipps', label: L('Merkhilfen: Ionen, Salze, Eselsbrücken', 'Memory aids: ions, salts, mnemonics') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'tafel',
    },
    { key: 'e', type: 'number', label: L('Element (Ordnungszahl)', 'Element (atomic number)'), min: 1, max: 118, step: 1, default: 11, visibleIf: (v) => v.mode === 'tafel' || v.mode === 'aufbau' || v.mode === 'trends' || (v.mode === 'tipps' && v.tip === 'ionen') },
    {
      key: 'col',
      type: 'choice',
      label: L('Färben nach', 'Colour by'),
      options: [
        { value: 'cat', label: L('Elementkategorie', 'Category') },
        { value: 'block', label: L('Block (s, p, d, f)', 'Block (s, p, d, f)') },
        { value: 'state', label: L('Aggregatzustand bei Temperatur t', 'State of matter at temperature t') },
        { value: 'metal', label: L('Metall – Halbmetall – Nichtmetall', 'Metal – metalloid – nonmetal') },
        { value: 'disc', label: L('Entdeckung (Geschichte)', 'Discovery (history)') },
        { value: 'mass', label: L('Molare Masse', 'Molar mass') },
      ],
      default: 'cat',
      display: 'menu',
      visibleIf: (v) => v.mode === 'tafel',
    },
    { key: 't', type: 'number', label: L('Temperatur t', 'Temperature t'), min: -270, max: 4000, step: 5, default: 25, unit: '°C', visibleIf: (v) => v.mode === 'tafel' && v.col === 'state' },
    { key: 'yr', type: 'number', label: L('Bekannt bis zum Jahr', 'Known by the year'), min: 1650, max: 2010, step: 1, default: 1869, visibleIf: (v) => v.mode === 'tafel' && v.col === 'disc' },
    { key: 'box', type: 'boolean', label: L('Kästchenschreibweise (Orbitale)', 'Orbital box diagram'), default: true, visibleIf: (v) => v.mode === 'aufbau' },
    { key: 'ies', type: 'boolean', label: L('Energiestufen: Ionisierungsenergien nacheinander', 'Energy levels: successive ionisation energies'), default: false, visibleIf: (v) => v.mode === 'aufbau' },
    { key: 'spin', type: 'boolean', label: L('Elektronen kreisen lassen (Modell!)', 'Let electrons circle (model!)'), default: false, visibleIf: (v) => v.mode === 'aufbau' },
    {
      key: 'pr',
      type: 'choice',
      label: L('Eigenschaft', 'Property'),
      options: (Object.keys(PROPERTIES) as PropertyKey[]).map((k) => ({ value: k, label: PROPERTIES[k].name })),
      default: 'ie',
      display: 'menu',
      visibleIf: (v) => v.mode === 'trends',
    },
    { key: 'circ', type: 'boolean', label: L('Als Kreise (Größe = Wert)', 'As circles (size = value)'), default: false, visibleIf: (v) => v.mode === 'trends' },
    { key: 'arr', type: 'boolean', label: L('Trendpfeile', 'Trend arrows'), default: true, visibleIf: (v) => v.mode === 'trends' },
    {
      key: 'sel',
      type: 'choice',
      label: L('Im Diagramm hervorheben', 'Highlight in the chart'),
      options: [
        { value: 'period', label: L('Periode des Elements', 'Period of the element') },
        { value: 'group', label: L('Gruppe des Elements', 'Group of the element') },
      ],
      default: 'period',
      visibleIf: (v) => v.mode === 'trends',
    },
    { key: 'gs', type: 'boolean', label: L('Erst vermuten: Wo ist der Wert am größten?', 'Guess first: where is the value largest?'), default: false, visibleIf: (v) => v.mode === 'trends' },
    {
      key: 'fam',
      type: 'choice',
      label: L('Familie', 'Group'),
      options: (Object.keys(FAMILIES) as FamilyId[]).map((k) => ({ value: k, label: FAMILIES[k].name })),
      default: 'alkali',
      visibleIf: (v) => v.mode === 'familien',
    },
    { key: 'fm', type: 'number', label: L('Element der Familie (von oben)', 'Member (from the top)'), min: 1, max: 6, step: 1, default: 2, visibleIf: (v) => v.mode === 'familien' },
    {
      key: 'fx',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'main', label: L('typische Reaktion', 'typical reaction') },
        { value: 'flame', label: L('Flammenfärbung', 'flame test') },
      ],
      default: 'main',
      visibleIf: (v) => v.mode === 'familien' && (v.fam === 'alkali' || v.fam === 'alkaline'),
    },
    {
      key: 'fp',
      type: 'choice',
      label: L('Balken zeigen', 'Bars show'),
      options: [
        { value: 'ie', label: PROPERTIES.ie.name },
        { value: 'radius', label: PROPERTIES.radius.name },
        { value: 'en', label: PROPERTIES.en.name },
        { value: 'mp', label: PROPERTIES.mp.name },
        { value: 'bp', label: PROPERTIES.bp.name },
        { value: 'density', label: PROPERTIES.density.name },
      ],
      default: 'ie',
      display: 'menu',
      visibleIf: (v) => v.mode === 'familien',
    },
    {
      key: 'tip',
      type: 'choice',
      label: L('Merkhilfe', 'Memory aid'),
      options: [
        { value: 'ionen', label: L('Ionenladung ablesen', 'Read off the ion charge') },
        { value: 'salz', label: L('Salzformel bauen', 'Build a salt formula') },
        { value: 'esel', label: L('Eselsbrücken für die Hauptgruppen', 'Mnemonics for the main groups') },
        { value: 'wo', label: L('Wo ist was? Metalle und Nichtmetalle', 'Where is what? Metals and nonmetals') },
      ],
      default: 'ionen',
      visibleIf: (v) => v.mode === 'tipps',
    },
    {
      key: 'sm',
      type: 'choice',
      label: L('Metall', 'Metal'),
      options: SALT_METAL_OPTIONS.map((o) => {
        const e = ELEMENTS.find((x) => x.symbol === o.symbol)!;
        const multi = o.value !== o.symbol;
        const roman = ['', 'I', 'II', 'III'][o.charge];
        return { value: o.value, label: L(`${e.name.de}${multi ? ` (${roman})` : ''}`, `${e.name.en}${multi ? ` (${roman})` : ''}`) };
      }),
      default: 'Al',
      display: 'menu',
      visibleIf: (v) => v.mode === 'tipps' && v.tip === 'salz',
    },
    {
      key: 'sn',
      type: 'choice',
      label: L('Nichtmetall', 'Nonmetal'),
      options: SALT_NONMETALS.map((n) => {
        const e = ELEMENTS.find((x) => x.symbol === n.symbol)!;
        return { value: n.symbol, label: e.name };
      }),
      default: 'O',
      display: 'menu',
      visibleIf: (v) => v.mode === 'tipps' && v.tip === 'salz',
    },
    {
      key: 'mg',
      type: 'choice',
      label: L('Hauptgruppe', 'Main group'),
      options: [1, 2, 13, 14, 15, 16, 17, 18].map((g, i) => ({ value: String(g), label: L(`${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][i]} (Gruppe ${g})`, `${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][i]} (group ${g})`) })),
      default: '1',
      display: 'menu',
      visibleIf: (v) => v.mode === 'tipps' && v.tip === 'esel',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('Antwort oder Element antippen', 'answer, or tap an element'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'prev', label: L('− 1 Elektron', '− 1 electron'), visibleIf: (v) => v.mode === 'aufbau' },
    { id: 'next', label: L('+ 1 Proton und Elektron', '+ 1 proton and electron'), primary: true, visibleIf: (v) => v.mode === 'aufbau' },
    { id: 'reveal', label: L('Aufdecken', 'Reveal'), primary: true, visibleIf: (v) => v.mode === 'trends' && v.gs === true },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'nextTask', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'tafel'
      ? L('Tippe ein Element an. Oben links: Ordnungszahl = Zahl der Protonen. Mit „Färben nach“ zeigst du Zustand, Blöcke oder die Geschichte.', 'Tap an element. Top left: atomic number = number of protons. “Colour by” shows states, blocks or the history.')
      : v.mode === 'aufbau'
        ? L('Mit jedem Schritt kommt ein Proton in den Kern und ein Elektron in die Hülle. Zahl der Schalen = Periode, Elektronen außen = Hauptgruppe.', 'Each step adds a proton to the nucleus and an electron to the shell. Number of shells = period, outer electrons = main group.')
        : v.mode === 'trends'
          ? L('Je kräftiger die Farbe, desto größer der Wert. Tippe ein Element an: Seine Periode oder Gruppe wird im Diagramm hervorgehoben.', 'The stronger the colour, the larger the value. Tap an element: its period or group is highlighted in the chart.')
          : v.mode === 'familien'
            ? L('Elemente einer Gruppe haben gleich viele Valenzelektronen – darum reagieren sie ähnlich. Tippe ein Element der Gruppe an.', 'Elements of a group have the same number of valence electrons – that is why they react alike. Tap an element of the group.')
            : v.mode === 'tipps'
              ? L('Tippe in der Tafel ein Element oder eine Gruppe an.', 'Tap an element or a group in the table.')
              : L('Antwort eintippen oder ein Element in der Tafel antippen.', 'Type the answer or tap an element in the table.'),
  readouts: [
    { key: 'el', label: L('Element', 'Element') },
    { key: 'cfg', label: L('Elektronenkonfiguration', 'Electron configuration') },
    { key: 'pos', label: L('Stellung', 'Position') },
    { key: 'val', label: L('Wert', 'Value') },
    { key: 'salt', label: L('Salz', 'Salt') },
  ],
  presets: [
    { id: 'start', label: L('Ganze Tafel nach Kategorien', 'Whole table by category'), values: { mode: 'tafel', col: 'cat', e: 11 } },
    { id: 'state25', label: L('Zustand bei 25 °C: nur 2 Flüssigkeiten', 'State at 25 °C: only 2 liquids'), values: { mode: 'tafel', col: 'state', t: 25, e: 35 } },
    { id: 'state1000', label: L('Zustand bei 1000 °C', 'State at 1000 °C'), values: { mode: 'tafel', col: 'state', t: 1000, e: 31 } },
    { id: 'mendeleev', label: L('Periodensystem um 1869 (Mendelejew)', 'Periodic table around 1869 (Mendeleev)'), values: { mode: 'tafel', col: 'disc', yr: 1869, e: 32 } },
    { id: 'blocks', label: L('s-, p-, d- und f-Block', 's, p, d and f block'), values: { mode: 'tafel', col: 'block', e: 26 } },
    { id: 'sodium', label: L('Aufbau: Natrium', 'Structure: sodium'), values: { mode: 'aufbau', e: 11, box: true, ies: false } },
    { id: 'chromium', label: L('Ausnahme Chrom: 3d⁵ 4s¹', 'Exception chromium: 3d⁵ 4s¹'), values: { mode: 'aufbau', e: 24, box: true, ies: false } },
    { id: 'levels', label: L('Energiestufen von Natrium', 'Energy levels of sodium'), values: { mode: 'aufbau', e: 11, ies: true } },
    { id: 'radius', label: L('Atomradius als Kreise', 'Atomic radius as circles'), values: { mode: 'trends', pr: 'radius', circ: true, arr: true, sel: 'period', e: 11, gs: false } },
    { id: 'ie', label: L('Ionisierungsenergie und ihre Ausnahmen', 'Ionisation energy and its exceptions'), values: { mode: 'trends', pr: 'ie', circ: false, arr: true, sel: 'period', e: 7, gs: false } },
    { id: 'en', label: L('Elektronegativität: Fluor ganz oben', 'Electronegativity: fluorine at the top'), values: { mode: 'trends', pr: 'en', circ: false, arr: true, sel: 'group', e: 9, gs: false } },
    { id: 'guess', label: L('Erst vermuten: größter Atomradius in Periode 3', 'Guess first: largest atom in period 3'), values: { mode: 'trends', pr: 'radius', circ: false, arr: false, sel: 'period', e: 14, gs: true } },
    { id: 'alkali', label: L('Alkalimetalle mit Wasser', 'Alkali metals with water'), values: { mode: 'familien', fam: 'alkali', fm: 2, fx: 'main', fp: 'ie' } },
    { id: 'flame', label: L('Flammenfärbung', 'Flame test'), values: { mode: 'familien', fam: 'alkali', fm: 3, fx: 'flame', fp: 'ie' } },
    { id: 'halogens', label: L('Halogene: vom Gas zum Feststoff', 'Halogens: from gas to solid'), values: { mode: 'familien', fam: 'halogen', fm: 2, fp: 'bp' } },
    { id: 'noble', label: L('Edelgase leuchten', 'Noble gases glow'), values: { mode: 'familien', fam: 'noble', fm: 2, fp: 'ie' } },
    { id: 'ions', label: L('Ionenladung aus der Hauptgruppe', 'Ion charge from the main group'), values: { mode: 'tipps', tip: 'ionen', e: 17 } },
    { id: 'salt', label: L('Salzformel: Aluminiumoxid', 'Salt formula: aluminium oxide'), values: { mode: 'tipps', tip: 'salz', sm: 'Al', sn: 'O' } },
    { id: 'quiz', label: L('Üben: dreizehn Aufgabenarten', 'Practice: thirteen kinds of tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Periodensystem der Elemente mit allen 118 Elementen; antippbare Zellen, darunter Arbeitsfläche und Elementkarte',
      z: 'Ordnungszahl',
      mass: 'Molare Masse',
      outerOnly: '{n} außen ({b}-Block)',
      massNo: 'Massenzahl (langlebigstes Isotop)',
      cat: 'Kategorie',
      groupPeriod: 'Gruppe · Periode',
      fBlock: 'f-Element (ohne Gruppennummer)',
      block: 'Block',
      mainGroup: 'Hauptgruppe',
      cfg: 'Konfiguration',
      shells: 'Schalen',
      valence: 'Valenzelektronen',
      ions: 'Typische Ionen',
      en: 'Elektronegativität',
      ie: '1. Ionisierungsenergie',
      radius: 'Atomradius',
      mpbp: 'Schmelz-/Siedetemp.',
      sublimes: 'sublimiert bei {t} °C',
      density: 'Dichte',
      state25: 'Zustand bei 25 °C',
      discovered: 'Entdeckt',
      antiquity: 'seit dem Altertum',
      unknown: 'unbekannt',
      predicted: 'nur vorhergesagt',
      none: '–',
      solid: 'fest',
      liquid: 'flüssig',
      gas: 'gasförmig',
      gasShort: 'Gas',
      stateUnknown: 'unbekannt',
      metal: 'Metall',
      metalloid: 'Halbmetall',
      nonmetal: 'Nichtmetall',
      predictedNote: 'Ab Rutherfordium (104) gibt es nur wenige Atome, die nach Sekunden bis Stunden zerfallen. Eigenschaften und Konfiguration sind vorhergesagt.',
      legendCat: 'Kategorien',
      legendBlock: 'Blöcke: zuletzt besetzte Unterschale',
      legendState: 'Bei {t} °C (Normaldruck)',
      legendMetal: 'Treppenlinie: links Metalle, rechts Nichtmetalle',
      legendDisc: '{n} von 118 Elementen bekannt bis {y}',
      legendMass: 'Molare Masse: kräftiger = schwerer. Rot umrandet: Paare, bei denen die Masse gegen die Ordnungszahl läuft.',
      mendeleev: 'Mendelejew ließ 1869 Lücken für noch unbekannte Elemente – z. B. „Eka-Silicium“ (Germanium, entdeckt 1886).',
      era0: 'Altertum',
      era1: 'bis 1800',
      era2: '1800–1899',
      era3: '1900–1949',
      era4: 'ab 1950',
      // Aufbau
      protons: '{z} Protonen im Kern, {z} Elektronen in der Hülle',
      shellsText: '{n} besetzte Schalen → Periode {p}',
      valenceText: '{v} Valenzelektron(en) außen → Hauptgruppe {g}',
      dElem: 'Die innere d- oder f-Unterschale wird gefüllt: Nebengruppe bzw. f-Block. Außen meist 2 Elektronen.',
      lastSub: 'Zuletzt besetzt: {s} → {b}-Block',
      exception: 'Ausnahme: {cfg}. Eine halb oder ganz gefüllte d-Unterschale ist günstiger.',
      unpaired: 'Ungepaarte Elektronen: {n}',
      hund: 'Kästchen = Orbital, höchstens 2 Elektronen mit entgegengesetztem Spin (↑↓). Hundsche Regel: gleichwertige Orbitale erst einzeln besetzen.',
      ieTitle: 'Ionisierungsenergien von {s} (kJ/mol, logarithmisch)',
      ieJump: 'Großer Sprung nach dem {j}. Elektron: Danach muss ein Elektron aus einer inneren, voll besetzten Schale entfernt werden. → {j} Valenzelektron(en).',
      ieNone: 'Energiestufen gibt es hier für Lithium (3) bis Silicium (14). Wähle eines dieser Elemente.',
      nthElectron: 'n-tes Elektron',
      // Trends
      trendRight: 'in der Periode →',
      trendDown: 'in der Gruppe ↓',
      grows: 'nimmt zu',
      shrinks: 'nimmt ab',
      noTrend: 'Kein einfacher Trend: Bindungsart und Struktur des Stoffs entscheiden.',
      chartX: 'Ordnungszahl Z',
      guessPrompt: 'Tippe in Periode {p} das Element an, bei dem der Wert am größten ist.',
      guessGroup: 'Tippe in Gruppe {g} das Element an, bei dem der Wert am größten ist.',
      guessRight: 'Richtig: {s} hat den größten Wert.',
      guessWrong: 'Nicht ganz: Am größten ist der Wert bei {s}.',
      guessHidden: 'Werte verdeckt – erst vermuten.',
      exceptions: 'Ausnahmen',
      reasonRadius: 'In der Periode bleibt die Zahl der Schalen gleich, die Kernladung steigt: Die Elektronen werden stärker angezogen, das Atom wird kleiner. In der Gruppe kommt je Periode eine Schale dazu: Das Atom wird größer.',
      reasonIe: 'Ionisierungsenergie = Energie, um ein Elektron abzutrennen. In der Periode steigt die Kernladung bei gleicher Schalenzahl: schwerer. In der Gruppe ist das äußere Elektron weiter weg und besser abgeschirmt: leichter. Edelgase am höchsten, Alkalimetalle am niedrigsten.',
      reasonEn: 'Elektronegativität = Fähigkeit eines Atoms, in einer Bindung Elektronen anzuziehen. Hohe Kernladung und kleiner Radius → hohe EN. Fluor hat den größten Wert (3,98), unten links die kleinsten. Edelgase ohne Wert.',
      reasonEa: 'Elektronenaffinität = Energie, die frei wird, wenn ein Atom ein Elektron aufnimmt. Halogene am größten: Mit einem Elektron mehr haben sie Edelgaskonfiguration. Edelgase, Be, Mg, N: kein stabiles Anion (hier 0).',
      reasonMp: 'Schmelztemperatur: hoch, wo viele starke Bindungen im ganzen Gitter sind (Kohlenstoff, Wolfram, Mitte der Nebengruppen), niedrig bei Molekülen (Halogene) und Edelgasen.',
      reasonBp: 'Siedetemperatur: ähnlich wie die Schmelztemperatur; Edelgase, Wasserstoff, Stickstoff und Sauerstoff sieden weit unter 0 °C.',
      reasonDensity: 'Dichte (log. Farbskala): Gase sind tausendmal leichter als Feststoffe. Am dichtesten sind Osmium und Iridium in der 6. Periode (schwere Atome, dicht gepackt).',
      reasonMass: 'Molare Masse wächst fast immer mit der Ordnungszahl. Die Ordnung nach Ordnungszahl (Protonen) ist aber die richtige: Ar/K, Co/Ni und Te/I sind „vertauscht“.',
      valueOf: '{s}: {v}',
      noValue: 'kein Wert',
      // Familien
      common: 'Gemeinsam',
      reaction: 'Typische Reaktion',
      reactivity: 'Reaktivität in der Gruppe',
      reactUp: 'nimmt nach unten zu: Das Valenzelektron wird leichter abgegeben (Ionisierungsenergie sinkt).',
      reactDown: 'nimmt nach unten ab: Das zusätzliche Elektron wird schwächer angezogen (Elektronegativität sinkt).',
      reactNone: 'sehr reaktionsträge: Die äußere Schale ist voll besetzt.',
      noReaction: 'keine Reaktion mit Wasser',
      hotWater: 'reagiert nur mit heißem Wasser',
      phenol: 'Wasser mit Phenolphthalein: rosa = alkalisch',
      flameTitle: 'Flammenfärbung von {s}',
      noFlame: '{s}: keine typische Flammenfärbung',
      notInFamily: 'Tippe ein Element der Gruppe {g} an.',
      radioactive: 'radioaktiv, nicht gezeigt',
      displace: 'Verdrängung: Cl₂ + 2 KBr → 2 KCl + Br₂. Chlor verdrängt Brom aus seinem Salz, umgekehrt reagiert nichts.',
      // Tipps
      ionRule: 'Hauptgruppen-Elemente bilden Ionen mit Edelgaskonfiguration: Metalle geben ihre Valenzelektronen ab, Nichtmetalle nehmen so viele auf, bis 8 außen sind (Oktettregel).',
      ionGives: 'gibt {n} {e} ab',
      ionTakes: 'nimmt {n} {e} auf',
      electron1: 'Elektron',
      electrons: 'Elektronen',
      ionNone: '{s} bildet keine einfachen Ionen aus der Hauptgruppen-Regel.',
      ionLike: 'gleiche Elektronenhülle wie {s}',
      atom: 'Atom',
      ion: 'Ion',
      saltTitle: 'Ladungsausgleich',
      saltSum: '{nc} · ({c}) + {na} · ({a}) = 0',
      saltElectrons: '{n} Elektronen gehen vom Metall zum Nichtmetall.',
      saltRule: 'Ein Salz ist nach außen neutral. Kleinstes gemeinsames Vielfaches der Ladungen suchen, dann die Anzahl der Ionen ablesen („über Kreuz“).',
      saltTap: 'Tippe ein Metall oder ein Nichtmetall in der Tafel an.',
      eselTitle: 'Eselsbrücke Hauptgruppe {r}',
      eselNote: 'Anfangsbuchstaben = Elementsymbole. Eigene Merksätze prägen sich oft noch besser ein!',
      woMetal: 'Metalle (fast 80 %): glänzen, leiten Strom und Wärme, verformbar; bilden Kationen.',
      woMetalloid: 'Halbmetalle: an der Treppenlinie; Halbleiter (Si, Ge).',
      woNonmetal: 'Nichtmetalle: oben rechts; viele Gase; bilden Anionen und Moleküle.',
      tipsTitle: 'So liest du die Tafel',
      tip1: 'Ordnungszahl = Protonen = Elektronen (neutrales Atom).',
      tip2: 'Periode (Zeile) = Zahl der besetzten Schalen.',
      tip3: 'Hauptgruppe I–VIII = Zahl der Valenzelektronen.',
      tip4: 'Ionenladung: I → +1, II → +2, III → +3, V → −3, VI → −2, VII → −1.',
      tip5: 'Links Metalle, rechts oben Nichtmetalle; dazwischen die Treppenlinie.',
      // Üben
      qfind: 'Tippe das Element mit der Ordnungszahl {z} an.',
      'qperiod-group': 'In welcher Periode und Hauptgruppe steht {name}? Antwort als „Periode/Hauptgruppe“, z. B. 2/5.',
      qvalence: 'Wie viele Valenzelektronen hat ein Atom {name}?',
      qparticles: 'Wie viele Elektronen hat ein neutrales Atom {name}?',
      qion: 'Welche Ladung hat das typische Ion von {name}? (z. B. 2+ oder 1−)',
      qsalt: 'Welche Formel hat das Salz aus {m} und {n}? (z. B. CaCl2)',
      qfamily: 'Tippe das {pos}. Element (von oben) der {fam} an.',
      qbigger: 'Welches Atom ist größer: {a} oder {b}? Tippe es an.',
      'qie-compare': 'Welches Atom hat die höhere 1. Ionisierungsenergie: {a} oder {b}? Tippe es an.',
      'qen-compare': 'Welches Atom hat die höhere Elektronegativität: {a} oder {b}? Tippe es an.',
      qsubshell: 'Wie viele Elektronen hat {name} in der Unterschale {sub}?',
      qjump: 'Ionisierungsenergien eines Elements (kJ/mol): {ies} … Wie viele Valenzelektronen hat es?',
      'qfrom-config': 'Welches Element hat die Konfiguration {cfg}? Tippe es an.',
      right: 'Richtig!',
      wrong: 'Leider falsch.',
      bad: 'Bitte eine Antwort eingeben.',
      solution: 'Lösung: {s}',
      levelBasic: 'Grundniveau',
      levelAdv: 'Erhöhtes Niveau',
      score: '{r} von {a} richtig',
      tapHint: 'Antippen in der Tafel',
    },
    en: {
      canvas: 'Periodic table with all 118 elements; tappable cells, below a work area and an element card',
      z: 'Atomic number',
      mass: 'Molar mass',
      outerOnly: '{n} outer ({b} block)',
      massNo: 'Mass number (longest-lived isotope)',
      cat: 'Category',
      groupPeriod: 'Group · period',
      fBlock: 'f element (no group number)',
      block: 'Block',
      mainGroup: 'Main group',
      cfg: 'Configuration',
      shells: 'Shells',
      valence: 'Valence electrons',
      ions: 'Typical ions',
      en: 'Electronegativity',
      ie: '1st ionisation energy',
      radius: 'Atomic radius',
      mpbp: 'Melting/boiling point',
      sublimes: 'sublimes at {t} °C',
      density: 'Density',
      state25: 'State at 25 °C',
      discovered: 'Discovered',
      antiquity: 'since antiquity',
      unknown: 'unknown',
      predicted: 'only predicted',
      none: '–',
      solid: 'solid',
      liquid: 'liquid',
      gas: 'gas',
      gasShort: 'gas',
      stateUnknown: 'unknown',
      metal: 'Metal',
      metalloid: 'Metalloid',
      nonmetal: 'Nonmetal',
      predictedNote: 'From rutherfordium (104) on, only a few atoms have been made, and they decay within seconds to hours. Properties and configuration are predicted.',
      legendCat: 'Categories',
      legendBlock: 'Blocks: subshell filled last',
      legendState: 'At {t} °C (standard pressure)',
      legendMetal: 'Staircase line: metals on the left, nonmetals on the right',
      legendDisc: '{n} of 118 elements known by {y}',
      legendMass: 'Molar mass: stronger = heavier. Red outline: pairs where the mass runs against the atomic number.',
      mendeleev: 'In 1869 Mendeleev left gaps for unknown elements – e.g. “eka-silicon” (germanium, discovered 1886).',
      era0: 'antiquity',
      era1: 'before 1800',
      era2: '1800–1899',
      era3: '1900–1949',
      era4: 'from 1950',
      protons: '{z} protons in the nucleus, {z} electrons in the shell',
      shellsText: '{n} occupied shells → period {p}',
      valenceText: '{v} valence electron(s) on the outside → main group {g}',
      dElem: 'An inner d or f subshell is being filled: transition metals or f block. Usually 2 electrons on the outside.',
      lastSub: 'Filled last: {s} → {b} block',
      exception: 'Exception: {cfg}. A half-filled or full d subshell is more favourable.',
      unpaired: 'Unpaired electrons: {n}',
      hund: 'Box = orbital, at most 2 electrons with opposite spin (↑↓). Hund’s rule: fill equivalent orbitals singly first.',
      ieTitle: 'Ionisation energies of {s} (kJ/mol, logarithmic)',
      ieJump: 'Big jump after the {j}. electron: then an electron must be removed from an inner, full shell. → {j} valence electron(s).',
      ieNone: 'Energy levels are available for lithium (3) to silicon (14). Choose one of these elements.',
      nthElectron: 'n-th electron',
      trendRight: 'across a period →',
      trendDown: 'down a group ↓',
      grows: 'increases',
      shrinks: 'decreases',
      noTrend: 'No simple trend: the type of bonding and structure of the substance decide.',
      chartX: 'atomic number Z',
      guessPrompt: 'Tap the element in period {p} with the largest value.',
      guessGroup: 'Tap the element in group {g} with the largest value.',
      guessRight: 'Correct: {s} has the largest value.',
      guessWrong: 'Not quite: the largest value is at {s}.',
      guessHidden: 'Values hidden – guess first.',
      exceptions: 'Exceptions',
      reasonRadius: 'Across a period the number of shells stays the same while the nuclear charge grows: the electrons are pulled in more strongly, the atom gets smaller. Down a group each period adds a shell: the atom gets larger.',
      reasonIe: 'Ionisation energy = energy needed to remove an electron. Across a period the nuclear charge grows with the same number of shells: harder. Down a group the outer electron is further away and better shielded: easier. Noble gases highest, alkali metals lowest.',
      reasonEn: 'Electronegativity = ability of an atom to attract electrons in a bond. High nuclear charge and small radius → high EN. Fluorine has the largest value (3.98), bottom left the smallest. Noble gases have no value.',
      reasonEa: 'Electron affinity = energy released when an atom gains an electron. Halogens largest: with one more electron they have a noble gas configuration. Noble gases, Be, Mg, N: no stable anion (shown as 0).',
      reasonMp: 'Melting point: high where many strong bonds run through the whole lattice (carbon, tungsten, middle of the transition metals), low for molecules (halogens) and noble gases.',
      reasonBp: 'Boiling point: similar to the melting point; noble gases, hydrogen, nitrogen and oxygen boil far below 0 °C.',
      reasonDensity: 'Density (log colour scale): gases are a thousand times lighter than solids. Densest are osmium and iridium in period 6 (heavy atoms, closely packed).',
      reasonMass: 'Molar mass almost always grows with the atomic number. Ordering by atomic number (protons) is the right one: Ar/K, Co/Ni and Te/I are “swapped”.',
      valueOf: '{s}: {v}',
      noValue: 'no value',
      common: 'In common',
      reaction: 'Typical reaction',
      reactivity: 'Reactivity in the group',
      reactUp: 'increases going down: the valence electron is given up more easily (ionisation energy falls).',
      reactDown: 'decreases going down: the extra electron is attracted less strongly (electronegativity falls).',
      reactNone: 'very unreactive: the outer shell is full.',
      noReaction: 'no reaction with water',
      hotWater: 'reacts only with hot water',
      phenol: 'water with phenolphthalein: pink = alkaline',
      flameTitle: 'Flame colour of {s}',
      noFlame: '{s}: no characteristic flame colour',
      notInFamily: 'Tap an element of group {g}.',
      radioactive: 'radioactive, not shown',
      displace: 'Displacement: Cl₂ + 2 KBr → 2 KCl + Br₂. Chlorine displaces bromine from its salt; the reverse does not react.',
      ionRule: 'Main-group elements form ions with a noble gas configuration: metals give up their valence electrons, nonmetals gain enough to have 8 on the outside (octet rule).',
      ionGives: 'gives up {n} {e}',
      ionTakes: 'gains {n} {e}',
      electron1: 'electron',
      electrons: 'electrons',
      ionNone: '{s} does not form simple ions by the main-group rule.',
      ionLike: 'same electron shell as {s}',
      atom: 'atom',
      ion: 'ion',
      saltTitle: 'Balancing the charges',
      saltSum: '{nc} · ({c}) + {na} · ({a}) = 0',
      saltElectrons: '{n} electrons move from the metal to the nonmetal.',
      saltRule: 'A salt is neutral overall. Find the least common multiple of the charges, then read off the number of ions (“crosswise”).',
      saltTap: 'Tap a metal or a nonmetal in the table.',
      eselTitle: 'Mnemonic main group {r}',
      eselNote: 'Initial letters = element symbols. Your own sentences often stick even better!',
      woMetal: 'Metals (almost 80 %): shiny, conduct electricity and heat, malleable; form cations.',
      woMetalloid: 'Metalloids: along the staircase line; semiconductors (Si, Ge).',
      woNonmetal: 'Nonmetals: top right; many gases; form anions and molecules.',
      tipsTitle: 'How to read the table',
      tip1: 'Atomic number = protons = electrons (neutral atom).',
      tip2: 'Period (row) = number of occupied shells.',
      tip3: 'Main group I–VIII = number of valence electrons.',
      tip4: 'Ion charge: I → +1, II → +2, III → +3, V → −3, VI → −2, VII → −1.',
      tip5: 'Metals on the left, nonmetals top right; the staircase line in between.',
      qfind: 'Tap the element with atomic number {z}.',
      'qperiod-group': 'In which period and main group is {name}? Answer as “period/main group”, e.g. 2/5.',
      qvalence: 'How many valence electrons does an atom of {name} have?',
      qparticles: 'How many electrons does a neutral atom of {name} have?',
      qion: 'What charge does the typical ion of {name} have? (e.g. 2+ or 1−)',
      qsalt: 'What is the formula of the salt of {m} and {n}? (e.g. CaCl2)',
      qfamily: 'Tap member no. {pos} (from the top) of the {fam}.',
      qbigger: 'Which atom is larger: {a} or {b}? Tap it.',
      'qie-compare': 'Which atom has the higher 1st ionisation energy: {a} or {b}? Tap it.',
      'qen-compare': 'Which atom has the higher electronegativity: {a} or {b}? Tap it.',
      qsubshell: 'How many electrons does {name} have in the {sub} subshell?',
      qjump: 'Ionisation energies of an element (kJ/mol): {ies} … How many valence electrons does it have?',
      'qfrom-config': 'Which element has the configuration {cfg}? Tap it.',
      right: 'Correct!',
      wrong: 'Sorry, wrong.',
      bad: 'Please enter an answer.',
      solution: 'Solution: {s}',
      levelBasic: 'Basic level',
      levelAdv: 'Advanced level',
      score: '{r} of {a} correct',
      tapHint: 'Tap in the table',
    },
  },
  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(900, 580, 1.5);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const lang = () => ctx.lang;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const num = (x: number, d = 0) => fmt.num(x, d);
    const name = (z: number) => elementByZ(z)!.name[lang()];
    const sym = (z: number) => elementByZ(z)!.symbol;

    let lay: Layout = layoutFor(surface.width || 900, surface.height || 580);
    let geo: TableGeometry = tableGeometry(lay.table);
    let time = 0;
    let task: Task = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let tapped: number | null = null;
    let score = { right: 0, all: 0 };
    let guess: number | null = null;
    let revealed = false;

    const plot = new Plot(surface, { x: [0, 120], y: [0, 1], equalAspect: false, pan: false, zoom: false, controls: false, region: () => chartRect() });

    // Farben des Periodensystems (bei Themenwechsel neu lesen)
    let palette: ElementPalette = readElementColors();
    let indicatorPink = readIndicatorColors().pink;
    let paletteKey = '';
    const pal = (): ElementPalette => {
      const key = `${ctx.theme.dark}${ctx.theme.bg}`;
      if (key !== paletteKey) {
        palette = readElementColors();
        indicatorPink = readIndicatorColors().pink;
        paletteKey = key;
      }
      return palette;
    };
    const chem = (): ChemTheme => ctx.theme;

    /** Fläche des Diagramms in der Arbeitsfläche (nur Trends und Energiestufen). */
    function chartRect(): Rect {
      const lo = lay.lower;
      if (p.mode === 'trends') return { x: lo.x, y: lo.y, w: lo.w, h: lo.h };
      if (p.mode === 'aufbau' && p.ies) {
        const left = Math.round(lo.w * (lay.wide ? 0.36 : 0.42));
        return { x: lo.x + left, y: lo.y, w: lo.w - left, h: lo.h };
      }
      return { x: 0, y: 0, w: 1, h: 1 };
    }

    /* -------------------------------------------------------------- */
    /* Antippen                                                       */
    /* -------------------------------------------------------------- */

    new TapTarget(surface, {
      hit: (px, py) => {
        const z = hitTable(geo, px, py);
        if (z !== null) return `z${z}`;
        if (p.mode === 'tipps' && p.tip === 'esel') {
          const col = hitColumn(geo, px, py);
          if (col !== null && (col <= 2 || col >= 13)) return `g${col}`;
        }
        return null;
      },
      onTap: (id) => {
        if (id.startsWith('g')) {
          ctx.set({ mg: id.slice(1) });
          return;
        }
        onElementTap(Number(id.slice(1)));
      },
    });

    function onElementTap(z: number): void {
      const mode = p.mode as Mode;
      if (mode === 'ueben') {
        if (task.answerType !== 'tap' || verdict === true) return;
        tapped = z;
        judge(checkTap(task, z));
        return;
      }
      if (mode === 'familien') {
        const fam = FAMILIES[p.fam as FamilyId];
        const i = fam.members.indexOf(z);
        if (i >= 0) ctx.set({ fm: i + 1 });
        else {
          const other = (Object.keys(FAMILIES) as FamilyId[]).find((k) => FAMILIES[k].members.includes(z));
          if (other) ctx.set({ fam: other, fm: FAMILIES[other].members.indexOf(z) + 1 });
        }
        return;
      }
      if (mode === 'tipps' && p.tip === 'salz') {
        const s = sym(z);
        const metal = SALT_METAL_OPTIONS.find((o) => o.symbol === s);
        if (metal) ctx.set({ sm: metal.value });
        else if (SALT_NONMETALS.some((n) => n.symbol === s)) ctx.set({ sn: s });
        return;
      }
      if (mode === 'tipps' && p.tip === 'esel') {
        const e = elementByZ(z)!;
        if (e.group !== null && (e.group <= 2 || e.group >= 13)) ctx.set({ mg: String(e.group) });
        return;
      }
      if (mode === 'trends' && p.gs && !revealed) {
        guess = z;
        revealed = true;
        ctx.set({ e: z });
        return;
      }
      ctx.set({ e: z });
    }

    function judge(r: boolean): void {
      verdict = r;
      tries += 1;
      if (tries === 1) score = { right: score.right + (r ? 1 : 0), all: score.all + 1 };
      ctx.requestRender();
    }

    /* -------------------------------------------------------------- */
    /* Hilfen                                                         */
    /* -------------------------------------------------------------- */

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number, draw = true): number {
      const g = surface.g;
      let line = '';
      for (const word of t.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (g.measureText(next).width > maxW && line) {
          if (draw) g.fillText(line, x, y);
          y += lh;
          line = word;
        } else line = next;
      }
      if (line && draw) g.fillText(line, x, y);
      return y + lh;
    }

    const categoryFill = (z: number) => {
      const th = ctx.theme;
      return mixColor(th.bg, pal()[elementByZ(z)!.category], th.dark ? 0.62 : 0.72);
    };

    const massText = (z: number) => {
      const e = elementByZ(z)!;
      return e.radioactiveOnly ? `[${e.molarMass}]` : num(e.molarMass, e.molarMass < 100 ? 3 : 2);
    };

    const stateName = (s: string) => ctx.t(s === 'unknown' ? 'stateUnknown' : s);

    const blockColor = (b: Block) => ctx.theme.series[{ s: 1, p: 3, d: 0, f: 2 }[b]]!;
    const metalColor = (m: MetalClass) => (m === 'metal' ? ctx.theme.series[0]! : m === 'metalloid' ? ctx.theme.series[4]! : ctx.theme.series[3]!);
    const stateColor = (s: string) => (s === 'solid' ? ctx.theme.series[0]! : s === 'liquid' ? ctx.theme.series[5]! : s === 'gas' ? ctx.theme.series[3]! : ctx.theme.muted);
    const eraOf = (y: number) => (y === 0 ? 0 : y < 1800 ? 1 : y < 1900 ? 2 : y < 1950 ? 3 : 4);
    const eraColor = (k: number) => mixColor(ctx.theme.bg, ctx.theme.series[4]!, [0.95, 0.75, 0.55, 0.38, 0.22][k]!);

    /** Hervorgehobene Ordnungszahlen der Periode bzw. Gruppe des gewählten Elements (Trends). */
    function trendSet(): number[] {
      const e = elementByZ(p.e)!;
      if (p.sel === 'group') return e.group === null ? [] : groupMembers(e.group);
      return periodMembers(e.period);
    }

    /** Element mit dem größten Wert in der hervorgehobenen Periode/Gruppe (für „erst vermuten“). */
    function trendMax(): number | null {
      let best: number | null = null;
      let bv = -Infinity;
      for (const z of trendSet()) {
        const v = propertyValue(z, p.pr as PropertyKey);
        if (v !== null && v > bv) {
          bv = v;
          best = z;
        }
      }
      return best;
    }

    /* -------------------------------------------------------------- */
    /* Zellen färben                                                  */
    /* -------------------------------------------------------------- */

    function cellStyle(z: number): CellStyle {
      const th = ctx.theme;
      const mode = p.mode as Mode;
      const e = elementByZ(z)!;
      const dashed = predicted(z);
      if (mode === 'tafel') {
        const col = p.col as ColorMode;
        if (col === 'cat') return { fill: categoryFill(z), dashed };
        if (col === 'block') return { fill: mixColor(th.bg, blockColor(blockOf(z)), th.dark ? 0.6 : 0.62), dashed };
        if (col === 'metal') return { fill: mixColor(th.bg, metalColor(metalClass(z)), th.dark ? 0.6 : 0.55), dashed };
        if (col === 'state') {
          const s = stateAt(z, p.t);
          return { fill: s === 'unknown' ? null : mixColor(th.bg, stateColor(s), th.dark ? 0.62 : 0.6), dashed: s === 'unknown' };
        }
        if (col === 'disc') {
          const y = elementProperties(z)!.discovered;
          if (y > p.yr) {
            const gap = p.yr >= 1869 && p.yr < 1886 && [21, 31, 32].includes(z) && y > p.yr;
            return { fill: null, faded: !gap, dashed: true, outline: gap ? th.series[1] : undefined };
          }
          return { fill: eraColor(eraOf(y)), note: y === 0 ? '' : String(y) };
        }
        // Masse
        const lv = propertyLevel(z, 'mass') ?? 0;
        const inv = [18, 19, 27, 28, 52, 53, 90, 91].includes(z);
        return { fill: heatColor(lv, th.series[0]!, th), outline: inv ? th.series[1] : undefined };
      }
      if (mode === 'aufbau') {
        const known = z <= p.e;
        return { fill: known ? mixColor(th.bg, blockColor(blockOf(z)), th.dark ? 0.6 : 0.55) : null, faded: !known };
      }
      if (mode === 'trends') {
        const key = p.pr as PropertyKey;
        const hide = p.gs && !revealed;
        const inSet = trendSet().includes(z);
        const outline = inSet ? th.series[1] : undefined;
        if (hide) return { fill: inSet ? mixColor(th.bg, th.series[1]!, 0.18) : null, faded: !inSet, outline };
        const lv = propertyLevel(z, key);
        if (lv === null) return { fill: null, dashed: true, faded: true };
        const v = propertyValue(z, key)!;
        const note = PROPERTIES[key].digits ? num(v, Math.min(2, PROPERTIES[key].digits)) : num(v, 0);
        if (p.circ) return { fill: null, circle: 0.18 + 0.82 * lv, circleColor: withAlpha(th.series[0]!, geo.c < 34 ? 0.55 : 0.85), outline, note };
        return { fill: heatColor(lv, key === 'radius' ? th.series[0]! : th.series[3]!, th), outline, note };
      }
      if (mode === 'familien') {
        const fam = FAMILIES[p.fam as FamilyId];
        const inFam = e.group === fam.group;
        return { fill: inFam ? categoryFill(z) : null, faded: !inFam, dashed: inFam && predicted(z) };
      }
      if (mode === 'tipps') {
        const tip = p.tip as Tip;
        if (tip === 'wo') return { fill: mixColor(th.bg, metalColor(metalClass(z)), th.dark ? 0.6 : 0.55), dashed };
        if (tip === 'ionen') {
          const c = mainGroupCharge(z);
          if (c === null) return { fill: null, faded: true };
          return { fill: mixColor(th.bg, c > 0 ? th.series[0]! : th.series[1]!, 0.28 + 0.14 * Math.abs(c)), note: c > 0 ? `${c}+` : `${-c}−` };
        }
        if (tip === 'salz') {
          const s = sym(z);
          const metal = SALT_METAL_OPTIONS.some((o) => o.symbol === s);
          const nonmetal = SALT_NONMETALS.some((n) => n.symbol === s);
          const chosen = s === saltMetal().symbol || s === p.sn;
          if (!metal && !nonmetal) return { fill: null, faded: true };
          return { fill: mixColor(th.bg, metal ? th.series[0]! : th.series[1]!, chosen ? 0.75 : 0.3), outline: chosen ? th.text : undefined };
        }
        // Eselsbrücke: gewählte Hauptgruppe hervorheben
        const inGroup = e.group === Number(p.mg);
        return { fill: inGroup ? mixColor(th.bg, th.series[4]!, 0.55) : categoryFill(z), faded: !inGroup };
      }
      // Üben: neutrale Tafel, nach der Antwort richtig/falsch markieren
      const fill = categoryFill(z);
      let outline: string | undefined;
      if (verdict !== null && task.answerType === 'tap') {
        if (z === task.tapAnswer && (verdict || tries >= 2)) outline = th.series[2];
        if (z === tapped && !verdict) outline = th.series[1];
      }
      return { fill: mixColor(th.bg, fill, 0.6), outline };
    }

    function selectedZ(): number | null {
      const mode = p.mode as Mode;
      if (mode === 'tafel' || mode === 'aufbau' || mode === 'trends') return p.mode === 'trends' && p.gs && !revealed ? null : p.e;
      if (mode === 'familien') return familyMember();
      if (mode === 'tipps' && p.tip === 'ionen') return p.e;
      return null;
    }

    /* -------------------------------------------------------------- */
    /* Tafel und Überlagerungen                                       */
    /* -------------------------------------------------------------- */

    function drawTableLayer(): void {
      const g = surface.g;
      const th = ctx.theme;
      drawTable(g, geo, th, lang(), cellStyle, selectedZ());
      const mode = p.mode as Mode;
      // Treppenlinie Metalle | Nichtmetalle
      if ((mode === 'tafel' && p.col === 'metal') || (mode === 'tipps' && p.tip === 'wo')) drawStaircase();
      // Periode und Gruppe des Elements im Aufbau
      if (mode === 'aufbau') {
        const e = elementByZ(p.e)!;
        const rr = rowRect(geo, e.period);
        g.save();
        g.strokeStyle = withAlpha(th.series[1]!, 0.7);
        g.lineWidth = 2;
        g.setLineDash([5, 4]);
        g.strokeRect(rr.x - 2, rr.y - 1, rr.w + 4, rr.h + 2);
        if (e.group !== null) {
          const cr = columnRect(geo, e.group);
          g.strokeStyle = withAlpha(th.series[4]!, 0.7);
          g.strokeRect(cr.x - 1, cr.y - 2, cr.w + 2, cr.h + 4);
        }
        g.restore();
      }
      if (mode === 'trends') drawTrendOverlay();
      if (mode === 'tipps' && p.tip === 'ionen') drawIonBadges();
    }

    /** Treppenlinie zwischen Metallen und Nichtmetallen (rechts der Halbmetalle B, Si, Ge, As, Sb, Te, links von At-Grenze). */
    function drawStaircase(): void {
      const g = surface.g;
      const c = geo.c;
      // Stufen: (Periode, erste Nichtmetall-Spalte rechts der Linie)
      const steps: [number, number][] = [[2, 13], [3, 14], [4, 15], [5, 16], [6, 17], [7, 18]];
      g.save();
      g.strokeStyle = ctx.theme.text;
      g.lineWidth = Math.max(2.5, c * 0.08);
      g.beginPath();
      steps.forEach(([per, col], i) => {
        const x = geo.x + (col - 1) * c;
        const y0 = geo.y + (per - 1) * c;
        if (i === 0) g.moveTo(x, y0);
        else g.lineTo(x, y0);
        g.lineTo(x, y0 + c);
      });
      g.stroke();
      g.restore();
    }

    /** Trends: Legende, Pfeile und „erst vermuten“ im freien Bereich über den Nebengruppen. */
    function drawTrendOverlay(): void {
      const g = surface.g;
      const th = ctx.theme;
      const key = p.pr as PropertyKey;
      const gap = gapRect(geo);
      const fs = Math.max(11, Math.min(14, geo.c * 0.33));
      g.save();
      g.font = `700 ${fs}px ${th.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillStyle = th.text;
      const title = `${PROPERTIES[key].name[lang()]}${PROPERTIES[key].unit ? ` in ${PROPERTIES[key].unit}` : ''}`;
      g.fillText(title, gap.x + 4, gap.y + 2);
      if (p.gs && !revealed) {
        g.font = `600 ${fs}px ${th.font}`;
        g.fillStyle = th.series[1]!;
        const e = elementByZ(p.e)!;
        wrapText(p.sel === 'group' && e.group !== null ? tr('guessGroup', { g: e.group }) : tr('guessPrompt', { p: e.period }), gap.x + 4, gap.y + fs * 1.6, gap.w - 8, fs * 1.3);
        g.restore();
        return;
      }
      // Farbskala
      const [lo, hi] = (() => {
        let a = Infinity;
        let b = -Infinity;
        for (const el of ELEMENTS) {
          const v = propertyValue(el.z, key);
          if (v === null || (PROPERTIES[key].log && v <= 0)) continue;
          a = Math.min(a, v);
          b = Math.max(b, v);
        }
        return [a, b];
      })();
      const compact = geo.c < 34;
      const barY = gap.y + fs * 1.5;
      const barW = Math.min(gap.w * (compact ? 0.4 : 0.55), 220);
      const barH = Math.max(8, fs * 0.7);
      const barX = compact ? gap.x + 4 + g.measureText('0000').width + 6 : gap.x + 4;
      if (!p.circ) {
        for (let i = 0; i < 40; i++) {
          g.fillStyle = heatColor(i / 39, key === 'radius' ? th.series[0]! : th.series[3]!, th);
          g.fillRect(barX + (barW * i) / 40, barY, barW / 40 + 0.5, barH);
        }
      } else {
        for (let i = 0; i < 4; i++) {
          g.beginPath();
          g.arc(barX + 6 + (barW * i) / 3, barY + barH / 2, 2 + i * (compact ? 2 : 3), 0, Math.PI * 2);
          g.fillStyle = th.series[0]!;
          g.fill();
        }
      }
      g.font = `500 ${Math.max(11, fs - 1)}px ${th.font}`;
      g.fillStyle = th.muted;
      const dg = PROPERTIES[key].digits;
      const loTxt = num(lo, lo < 1 ? 4 : dg);
      const hiTxt = num(hi, dg);
      const dir = trendDirection(key);
      if (compact) {
        // Zahlen links und rechts neben der Skala, Trend als eine Textzeile darunter
        g.textBaseline = 'middle';
        g.textAlign = 'right';
        g.fillText(loTxt, barX - 4, barY + barH / 2);
        g.textAlign = 'left';
        g.fillText(hiTxt, barX + barW + (p.circ ? 6 + 2 + 3 * 2 + 4 : 4), barY + barH / 2);
        if (p.arr && dir) {
          g.textBaseline = 'top';
          g.font = `700 ${Math.max(11, fs - 1)}px ${th.font}`;
          g.fillStyle = th.series[1]!;
          const t1 = `→ ${ctx.t(dir.right === 1 ? 'grows' : 'shrinks')}`;
          g.fillText(t1, gap.x + 4, barY + barH + 4);
          g.fillStyle = th.series[4]!;
          g.fillText(`↓ ${ctx.t(dir.down === 1 ? 'grows' : 'shrinks')}`, gap.x + 4 + g.measureText(t1).width + 14, barY + barH + 4);
        }
      } else {
        g.fillText(loTxt, gap.x + 4, barY + barH + 3);
        g.textAlign = 'right';
        g.fillText(hiTxt, gap.x + 4 + barW + (p.circ ? 6 + 11 : 0), barY + barH + 3);
      }
      // Trendpfeile
      if (!compact && p.arr && dir) {
        const ay = barY + barH + fs * 2.4;
        const ax = gap.x + 4;
        const len = Math.min(gap.w * 0.45, 150);
        g.textAlign = 'left';
        g.font = `600 ${Math.max(11, fs - 1)}px ${th.font}`;
        const arrowH = (x: number, y: number, l: number, toRight: boolean, color: string) => {
          g.strokeStyle = color;
          g.fillStyle = color;
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + l, y);
          g.stroke();
          const tip = toRight ? x + l : x;
          const d = toRight ? 1 : -1;
          g.beginPath();
          g.moveTo(tip + d * 6, y);
          g.lineTo(tip - d * 4, y - 6);
          g.lineTo(tip - d * 4, y + 6);
          g.closePath();
          g.fill();
        };
        arrowH(ax, ay, len, dir.right === 1, th.series[1]!);
        g.fillStyle = th.text;
        g.fillText(`${ctx.t('trendRight')} ${ctx.t(dir.right === 1 ? 'grows' : 'shrinks')}`, ax + len + 10, ay - fs * 0.55);
        // Pfeil nach unten an der rechten Kante der freien Fläche
        if (ay + fs * 2 < gap.y + gap.h) {
          const vy = ay + fs * 1.4;
          g.fillStyle = th.text;
          g.fillText(`${ctx.t('trendDown')} ${ctx.t(dir.down === 1 ? 'grows' : 'shrinks')}`, ax + 22, vy);
          g.strokeStyle = th.series[4]!;
          g.fillStyle = th.series[4]!;
          g.lineWidth = 3;
          const x = ax + 8;
          const top = vy - 2;
          const bot = Math.min(gap.y + gap.h - 2, vy + fs * 2.2);
          g.beginPath();
          g.moveTo(x, dir.down === 1 ? top : bot);
          g.lineTo(x, dir.down === 1 ? bot : top);
          g.stroke();
          const tip = dir.down === 1 ? bot : top;
          const d = dir.down === 1 ? 1 : -1;
          g.beginPath();
          g.moveTo(x, tip + d * 5);
          g.lineTo(x - 6, tip - d * 5);
          g.lineTo(x + 6, tip - d * 5);
          g.closePath();
          g.fill();
        }
      }
      // Ausnahmen in der Tafel markieren
      for (const ex of trendExceptions(key)) {
        for (const z of [ex.a, ex.b]) {
          const r = cellRect(geo, z);
          g.beginPath();
          g.arc(r.x + r.w - 5, r.y + 5, 3.5, 0, Math.PI * 2);
          g.fillStyle = th.series[1]!;
          g.fill();
        }
      }
      g.restore();
    }

    /** Merkhilfe Ionen: Ladung über jeder Hauptgruppe. */
    function drawIonBadges(): void {
      const g = surface.g;
      const th = ctx.theme;
      const labels: Record<number, string> = { 1: '+1', 2: '+2', 13: '+3', 14: '±4', 15: '−3', 16: '−2', 17: '−1', 18: '0' };
      const gap = gapRect(geo);
      g.save();
      g.font = `800 ${Math.max(11, geo.c * 0.34)}px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (const [gr, text] of Object.entries(labels)) {
        const col = Number(gr);
        const firstRow = col === 1 || col === 18 ? 1 : col <= 2 || col >= 13 ? 2 : 4;
        // Schild über der Gruppennummer; bei Gruppe 1 und 18 ist oben kein Platz → unter der Spalte
        const x = geo.x + (col - 0.5) * geo.c;
        const y = firstRow === 1 ? geo.y + geo.c * 7.35 : geo.y + (firstRow - (geo.labels ? 2 : 1.5)) * geo.c;
        const w = geo.c * 0.86;
        roundRect(g, x - w / 2, y - geo.c * 0.3, w, geo.c * 0.6, geo.c * 0.2);
        g.fillStyle = text.startsWith('+') ? withAlpha(th.series[0]!, 0.18) : text === '0' ? withAlpha(th.muted, 0.18) : withAlpha(th.series[1]!, 0.18);
        g.fill();
        g.fillStyle = text.startsWith('+') ? th.series[0]! : text === '0' ? th.muted : th.series[1]!;
        g.fillText(text, x, y);
      }
      g.font = `600 ${Math.max(11, geo.c * 0.3)}px ${th.font}`;
      g.fillStyle = th.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      // Ladung samt Pfeil bleibt in einer Zeile
      wrapText(ctx.t('tip4').replace(/ → /g, '\u00a0→\u00a0'), gap.x + 4, gap.y + 4, gap.w - 8, Math.max(13, geo.c * 0.4));
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Karte rechts bzw. unten                                        */
    /* -------------------------------------------------------------- */

    interface Row {
      label: string;
      value: string;
      color?: string;
    }

    /** Zeilen „Bezeichnung: Wert“; zweispaltig, wenn breit genug. Gibt die neue y-Position zurück. */
    function drawRows(rows: Row[], x: number, y: number, w: number, fs: number, maxY: number): number {
      const g = surface.g;
      const th = ctx.theme;
      const two = w > 420;
      const colW = two ? (w - 12) / 2 : w;
      const lh = fs * 1.4;
      g.save();
      g.textBaseline = 'top';
      let yy = y;
      rows.forEach((r, i) => {
        const cx = two ? x + (i % 2) * (colW + 12) : x;
        if (two && i % 2 === 0 && i > 0) yy += 0;
        const rowY = two ? y + Math.floor(i / 2) * lh * 2.05 : yy;
        if (rowY + lh * 2 > maxY) return;
        g.font = `500 ${fs - 1}px ${th.font}`;
        g.fillStyle = th.muted;
        g.textAlign = 'left';
        if (two || w < 190) {
          g.fillText(r.label, cx, rowY);
          g.font = `600 ${fs}px ${th.font}`;
          g.fillStyle = r.color ?? th.text;
          g.fillText(fit(r.value, colW), cx, rowY + lh * 0.9);
          if (!two) yy = rowY + lh * 2.05;
        } else {
          g.fillText(r.label, cx, rowY);
          g.font = `600 ${fs}px ${th.font}`;
          g.fillStyle = r.color ?? th.text;
          g.textAlign = 'right';
          g.fillText(fit(r.value, w * 0.58), x + w, rowY);
          yy = rowY + lh;
        }
      });
      g.restore();
      return two ? y + Math.ceil(rows.length / 2) * lh * 2.05 : yy;
    }

    /** Text auf Breite kürzen (mit …). */
    function fit(t: string, maxW: number): string {
      const g = surface.g;
      if (g.measureText(t).width <= maxW) return t;
      let s = t;
      while (s.length > 1 && g.measureText(`${s}…`).width > maxW) s = s.slice(0, -1);
      return `${s}…`;
    }

    /** Text in höchstens zwei Zeilen umbrechen; erst die zweite Zeile wird notfalls gekürzt. */
    function twoLines(t: string, maxW: number): string[] {
      const g = surface.g;
      if (g.measureText(t).width <= maxW) return [t];
      const words = t.split(' ');
      let first = '';
      let i = 0;
      for (; i < words.length; i++) {
        const next = first ? `${first} ${words[i]}` : words[i]!;
        if (first && g.measureText(next).width > maxW) break;
        first = next;
      }
      const rest = words.slice(i).join(' ');
      return rest ? [fit(first, maxW), fit(rest, maxW)] : [fit(first, maxW)];
    }

    function ionsText(z: number): string {
      const e = elementByZ(z)!;
      if (!e.ions.length) return ctx.t('none');
      return e.ions.map((i) => `${e.symbol}${i.charge === 1 ? '⁺' : i.charge === -1 ? '⁻' : `${superscript(Math.abs(i.charge))}${i.charge > 0 ? '⁺' : '⁻'}`}`).join(', ');
    }

    const superscript = (n: number) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);

    function elementRows(z: number): Row[] {
      const e = elementByZ(z)!;
      const pr = elementProperties(z)!;
      const pred = predicted(z);
      const unk = ctx.t(pred ? 'predicted' : 'unknown');
      const mp = pr.meltingPoint;
      const bp = pr.boilingPoint;
      const temp = pr.sublimes && bp !== null ? tr('sublimes', { t: num(bp) }) : mp === null && bp === null ? unk : `${mp === null ? '–' : num(mp, mp % 1 ? 1 : 0)} / ${bp === null ? '–' : num(bp, bp % 1 ? 1 : 0)} °C`;
      const st = stateAt(z, 25);
      const roman = romanMainGroup(e);
      return [
        { label: ctx.t('cat'), value: CATEGORY_NAMES[e.category][lang()] },
        { label: ctx.t('groupPeriod'), value: e.group === null ? `${ctx.t('fBlock')} · ${e.period}` : `${e.group}${roman ? ` (${roman})` : ''} · ${e.period}` },
        { label: ctx.t('cfg'), value: pred ? `${shortConfiguration(z)} (?)` : shortConfiguration(z) },
        { label: ctx.t('shells'), value: shellOccupancy(z).join(', ') },
        { label: ctx.t('valence'), value: valenceElectrons(e) === null ? tr('outerOnly', { n: shellOccupancy(z).at(-1) ?? 0, b: blockOf(z) }) : String(valenceElectrons(e)) },
        { label: ctx.t('ions'), value: ionsText(z) },
        { label: ctx.t('en'), value: e.electronegativity === null ? ctx.t('none') : num(e.electronegativity, 2) },
        { label: ctx.t('ie'), value: pr.ionization === null ? unk : `${num(pr.ionization)} kJ/mol` },
        { label: ctx.t('radius'), value: e.radius === null ? unk : `${num(e.radius)} pm` },
        { label: ctx.t('mpbp'), value: temp },
        { label: ctx.t('density'), value: pr.density === null ? unk : `${num(pr.density, pr.density < 0.01 ? 5 : pr.density < 1 ? 3 : 2)} g/cm³` },
        { label: ctx.t('state25'), value: stateName(st) },
        { label: ctx.t('discovered'), value: pr.discovered === 0 ? ctx.t('antiquity') : String(pr.discovered) },
      ];
    }

    /** Elementkarte: Kachel, Name, Daten, Kurzsteckbrief. */
    function drawElementCard(r: Rect, z: number, compact = false): void {
      const g = surface.g;
      const th = ctx.theme;
      const e = elementByZ(z)!;
      drawCard(g, r, th, pal()[e.category]);
      const pad = 14;
      const fs = r.w < 330 ? 12 : 13;
      const tile = Math.min(84, r.w * 0.24, r.h * 0.22);
      drawTile(g, { x: r.x + pad, y: r.y + pad, w: tile, h: tile }, z, categoryFill(z), th, massText(z));
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillStyle = th.text;
      g.font = `800 ${fs + 6}px ${th.font}`;
      const tx = r.x + pad + tile + 12;
      g.fillText(fit(e.name[lang()], r.w - tile - pad * 2 - 12), tx, r.y + pad + 2);
      g.font = `500 ${fs}px ${th.font}`;
      g.fillStyle = th.muted;
      g.fillText(`${ctx.t('z')} ${z}`, tx, r.y + pad + fs + 12);
      g.fillText(fit(e.radioactiveOnly ? `${ctx.t('massNo')}: ${massText(z)}` : `M = ${massText(z)} g/mol`, r.w - tile - pad * 2 - 12), tx, r.y + pad + fs * 2 + 16);
      g.restore();
      let y = r.y + pad + tile + 12;
      const rows = elementRows(z);
      const keep = compact ? rows.slice(0, 6) : rows;
      y = drawRows(keep, r.x + pad, y, r.w - pad * 2, fs, r.y + r.h - pad);
      // Kurzsteckbrief
      g.save();
      g.font = `500 ${fs}px ${th.font}`;
      g.fillStyle = th.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      const fact = FACTS[z - 1]![lang() === 'de' ? 0 : 1];
      const need = wrapText(fact, r.x + pad, y + 6, r.w - pad * 2, fs * 1.35, false) - (y + 6);
      if (y + 6 + need < r.y + r.h - 4) wrapText(fact, r.x + pad, y + 6, r.w - pad * 2, fs * 1.35);
      if (predicted(z) && y + need + fs * 5 < r.y + r.h) {
        g.fillStyle = th.muted;
        wrapText(ctx.t('predictedNote'), r.x + pad, y + need + 14, r.w - pad * 2, fs * 1.3);
      }
      g.restore();
    }

    /** Karte mit Titel und Absätzen (Erklärungen). */
    function drawTextCard(r: Rect, title: string, paragraphs: { text: string; color?: string; bold?: boolean }[], accent?: string): number {
      const g = surface.g;
      const th = ctx.theme;
      drawCard(g, r, th, accent);
      const pad = 14;
      const fs = r.w < 330 ? 12 : 13;
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillStyle = th.text;
      g.font = `800 ${fs + 3}px ${th.font}`;
      let y = wrapText(title, r.x + pad, r.y + pad, r.w - pad * 2, (fs + 3) * 1.3);
      y += 4;
      for (const para of paragraphs) {
        g.font = `${para.bold ? 700 : 500} ${fs}px ${th.font}`;
        g.fillStyle = para.color ?? th.text;
        const end = wrapText(para.text, r.x + pad, y, r.w - pad * 2, fs * 1.38, false);
        if (end > r.y + r.h - 4) break;
        y = wrapText(para.text, r.x + pad, y, r.w - pad * 2, fs * 1.38) + 4;
      }
      g.restore();
      return y;
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Tafel                                                  */
    /* -------------------------------------------------------------- */

    function drawTafelLower(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const z = p.e;
      const col = p.col as ColorMode;
      // links: Schalenmodell und Lewis, rechts: Legende
      const leftW = Math.min(r.w * 0.45, r.h * 1.1);
      const R = Math.min(leftW * 0.42, r.h * 0.4);
      const shells = shellOccupancy(z);
      drawShells(g, { cx: r.x + leftW / 2, cy: r.y + r.h * 0.48, r: R, shells, nucleus: `${z}+`, theme: chem(), valence: th.series[1]!, pairs: shells.length <= 3 });
      g.save();
      g.fillStyle = th.muted;
      g.font = `500 ${Math.max(11, Math.min(13, R * 0.16))}px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.fillText(`${ctx.t('shells')}: ${shells.join(', ')}`, r.x + leftW / 2, r.y + r.h * 0.48 + R + 8);
      g.restore();
      // Lewis-Schreibweise neben dem Modell
      const lw = lewisDots(z);
      // Lewis-Symbol nur, wenn neben der Legende genug Platz bleibt (schmal: Legende vollständig und ungekürzt)
      const lewisRoom = !!lw && r.w - leftW > 260;
      if (lw && lewisRoom) drawLewis(r.x + leftW + 36, r.y + 40, z, lw, Math.max(20, Math.min(30, r.h * 0.12)));
      const lx = r.x + leftW + (lewisRoom ? 90 : 12);
      drawLegend({ x: lx, y: r.y + 10, w: r.x + r.w - lx - 6, h: r.h - 14 }, col);
    }

    /** Lewis-Schreibweise: Symbol mit Valenzelektronen als Punkte. */
    function drawLewis(cx: number, cy: number, z: number, d: { single: number; pairs: number }, size: number): void {
      const g = surface.g;
      const th = ctx.theme;
      g.save();
      g.font = `800 ${size}px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = th.text;
      g.fillText(sym(z), cx, cy);
      const off = size * 0.75;
      const sides: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      const v = d.single + 2 * d.pairs;
      const per = [0, 0, 0, 0];
      for (let k = 0; k < v; k++) per[k % 4]! += 1;
      if (z === 2) per.splice(0, 4, 2, 0, 0, 0);
      per.forEach((m, s) => {
        const [dx, dy] = sides[s]!;
        for (let k = 0; k < m; k++) {
          const shift = m === 2 ? (k === 0 ? -4 : 4) : 0;
          g.beginPath();
          g.arc(cx + dx * off + (dy !== 0 ? shift : 0), cy + dy * off + (dx !== 0 ? shift : 0), 2.8, 0, Math.PI * 2);
          g.fillStyle = th.series[1]!;
          g.fill();
        }
      });
      g.font = `500 11px ${th.font}`;
      g.fillStyle = th.muted;
      g.fillText('Lewis', cx, cy + off + 16);
      g.restore();
    }

    /** Legende zum Farbmodus der Tafel. */
    function drawLegend(r: Rect, col: ColorMode): void {
      const g = surface.g;
      const th = ctx.theme;
      const fs = 12;
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      const items: { color: string; text: string; count?: number }[] = [];
      let title = '';
      if (col === 'cat') {
        title = ctx.t('legendCat');
        for (const c of CATEGORY_ORDER) items.push({ color: mixColor(th.bg, pal()[c], th.dark ? 0.62 : 0.72), text: CATEGORY_NAMES[c][lang()], count: ELEMENTS.filter((e) => e.category === c).length });
      } else if (col === 'block') {
        title = ctx.t('legendBlock');
        for (const b of ['s', 'p', 'd', 'f'] as Block[]) items.push({ color: mixColor(th.bg, blockColor(b), 0.62), text: `${b}-Block`, count: ELEMENTS.filter((e) => blockOf(e.z) === b).length });
      } else if (col === 'state') {
        title = tr('legendState', { t: num(p.t) });
        for (const s of ['solid', 'liquid', 'gas', 'unknown']) items.push({ color: s === 'unknown' ? mixColor(th.bg, th.muted, 0.12) : mixColor(th.bg, stateColor(s), 0.6), text: stateName(s), count: ELEMENTS.filter((e) => stateAt(e.z, p.t) === s).length });
      } else if (col === 'metal') {
        title = ctx.t('legendMetal');
        for (const m of ['metal', 'metalloid', 'nonmetal'] as MetalClass[]) items.push({ color: mixColor(th.bg, metalColor(m), 0.55), text: ctx.t(m), count: ELEMENTS.filter((e) => metalClass(e.z) === m).length });
      } else if (col === 'disc') {
        title = tr('legendDisc', { n: knownBy(p.yr).length, y: p.yr });
        for (let k = 0; k < 5; k++) items.push({ color: eraColor(k), text: ctx.t(`era${k}`) });
      } else title = ctx.t('legendMass');
      g.font = `700 ${fs + 1}px ${th.font}`;
      g.fillStyle = th.text;
      g.textBaseline = 'top';
      let y = wrapText(title, r.x, r.y, r.w, (fs + 1) * 1.3);
      g.textBaseline = 'middle';
      const lh = Math.min(22, Math.max(14, (r.h - (y - r.y)) / Math.max(items.length, 1)));
      const two = items.length > 6 && r.w > 300;
      const colW = two ? r.w / 2 : r.w;
      items.forEach((it, i) => {
        const cx = r.x + (two ? (i % 2) * colW : 0);
        const cy = y + (two ? Math.floor(i / 2) : i) * lh + lh / 2;
        if (cy > r.y + r.h - 4) return;
        const sw = Math.min(14, lh - 2);
        roundRect(g, cx, cy - sw / 2, sw, sw, 3);
        g.fillStyle = it.color;
        g.fill();
        g.fillStyle = th.text;
        // erst die Anzahl weglassen, dann kleiner (11 px), erst zuletzt kürzen
        const full = `${it.text}${it.count !== undefined ? ` (${it.count})` : ''}`;
        const avail = colW - 24;
        g.font = `500 ${fs}px ${th.font}`;
        let shown = full;
        if (g.measureText(full).width > avail) {
          shown = it.text;
          if (g.measureText(shown).width > avail) g.font = `500 11px ${th.font}`;
        }
        g.fillText(fit(shown, avail), cx + 20, cy);
      });
      y += (two ? Math.ceil(items.length / 2) : items.length) * lh + 6;
      if (col === 'disc' && p.yr >= 1869 && p.yr < 1886) {
        g.textBaseline = 'top';
        g.font = `600 ${fs}px ${th.font}`;
        g.fillStyle = th.series[1]!;
        if (y + fs * 3 < r.y + r.h) wrapText(ctx.t('mendeleev'), r.x, y, r.w, fs * 1.3);
      }
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Aufbau                                                 */
    /* -------------------------------------------------------------- */

    function drawAufbauLower(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const z = p.e;
      const shells = shellOccupancy(z);
      const leftW = p.ies || p.box ? Math.round(r.w * (lay.wide ? 0.36 : 0.42)) : r.w;
      const R = Math.min(leftW * 0.44, r.h * 0.42);
      drawShells(g, { cx: r.x + leftW / 2, cy: r.y + r.h * 0.47, r: R, shells, nucleus: `${z}+`, theme: chem(), valence: th.series[1]!, phase: p.spin && !prefersReducedMotion() ? time * 0.8 : 0 });
      g.save();
      g.fillStyle = th.muted;
      g.font = `600 12px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.fillText(`${sym(z)}: ${shells.join(', ')}`, r.x + leftW / 2, r.y + r.h * 0.47 + R + 6);
      g.restore();
      const rest = { x: r.x + leftW, y: r.y + 6, w: r.w - leftW - 6, h: r.h - 12 };
      if (p.ies) drawSuccessive(z);
      else if (p.box) {
        const boxes = orbitalBoxes(z);
        const last = ENERGY_ORDER.filter((l) => boxes.some((b) => b.label === l)).at(-1) ?? null;
        drawOrbitalBoxes(g, rest, boxes, ENERGY_ORDER, chem(), last);
        g.save();
        g.fillStyle = th.muted;
        g.font = `600 12px ${th.font}`;
        g.textAlign = 'right';
        g.textBaseline = 'top';
        g.fillText(lang() === 'de' ? 'Energie ↑' : 'energy ↑', rest.x + rest.w, rest.y);
        g.restore();
      }
    }

    function drawSuccessive(z: number): void {
      const th = ctx.theme;
      const ies = SUCCESSIVE_IE[z];
      const cr = chartRect();
      if (!ies) {
        const g = surface.g;
        g.save();
        g.fillStyle = th.muted;
        g.font = `600 13px ${th.font}`;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        wrapText(ctx.t('ieNone'), cr.x + 10, cr.y + 20, cr.w - 20, 18);
        g.restore();
        return;
      }
      const n = ies.length;
      plot.setAxes({ x: { label: ctx.t('nthElectron'), minStep: 1 }, y: { label: 'lg(E)', minStep: 0.5 } });
      plot.setRangePadded([0.4, n + 0.6], [2.5, 5.6], { left: 44, right: 12, top: 30, bottom: 26 });
      plot.begin();
      plot.grid();
      const jump = firstBigJump(ies);
      ies.forEach((v, i) => {
        const x = i + 1;
        const y = Math.log10(v);
        const color = jump !== null && i < jump ? th.series[1]! : th.series[0]!;
        plot.polygon([[x - 0.32, 2.5], [x + 0.32, 2.5], [x + 0.32, y], [x - 0.32, y]], { fill: withAlpha(color, 0.75) });
      });
      if (jump !== null) plot.vline(jump + 0.5, { color: th.series[4], width: 2, dash: [5, 4] });
      plot.text(0.6, 5.55, tr('ieTitle', { s: sym(z) }), { color: th.text, size: 12, weight: 'bold', align: 'left', baseline: 'top' });
      plot.axes();
      plot.end();
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Trends                                                 */
    /* -------------------------------------------------------------- */

    function drawTrendChart(): void {
      const th = ctx.theme;
      const key = p.pr as PropertyKey;
      const info = PROPERTIES[key];
      const pts: [number, number][] = [];
      for (const e of ELEMENTS) {
        const v = propertyValue(e.z, key);
        if (v === null) continue;
        pts.push([e.z, info.log ? Math.log10(v) : v]);
      }
      const ys = pts.map(([, y]) => y);
      const ymin = Math.min(0, ...ys);
      const ymax = Math.max(...ys);
      const xmax = Math.max(...pts.map(([x]) => x)) + 2;
      plot.setAxes({ x: { label: ctx.t('chartX'), minStep: 10 }, y: { label: info.log ? `lg(${info.unit})` : info.unit || 'EN', minStep: info.log ? 1 : undefined, format: info.log ? (v: number) => `10^${num(v)}` : undefined } });
      plot.setRangePadded([0, xmax], [ymin, ymax * 1.08], { left: 48, right: 14, top: 30, bottom: 26 });
      plot.begin();
      plot.grid();
      const hide = p.gs && !revealed;
      // Perioden-Grenzen (Edelgase)
      for (const zz of [2, 10, 18, 36, 54, 86]) if (zz < xmax) plot.vline(zz + 0.5, { color: withAlpha(th.muted, 0.35), width: 1, dash: [3, 4] });
      if (!hide) {
        // Linie über alle Elemente, mit Lücken bei fehlenden Werten
        let seg: [number, number][] = [];
        for (let i = 0; i < pts.length; i++) {
          if (i > 0 && pts[i]![0] - pts[i - 1]![0] > 1) {
            plot.polyline(seg, { color: withAlpha(th.series[0]!, 0.55), width: 1.6 });
            seg = [];
          }
          seg.push(pts[i]!);
        }
        plot.polyline(seg, { color: withAlpha(th.series[0]!, 0.55), width: 1.6 });
        // hervorgehobene Periode/Gruppe
        const set = trendSet()
          .map((zz) => [zz, propertyValue(zz, key)] as const)
          .filter(([, v]) => v !== null)
          .map(([zz, v]) => [zz, info.log ? Math.log10(v!) : v!] as [number, number]);
        plot.polyline(set, { color: th.series[1], width: 2.6 });
        for (const [x, y] of set) plot.point(x, y, { color: th.series[1], radius: 3.5 });
        // Ausnahmen beschriften
        for (const ex of trendExceptions(key)) {
          const va = propertyValue(ex.b, key);
          if (va === null) continue;
          plot.point(ex.b, info.log ? Math.log10(va) : va, { color: th.series[4], radius: 4.5, hollow: true });
        }
        // gewähltes Element
        const v = propertyValue(p.e, key);
        if (v !== null) {
          const y = info.log ? Math.log10(v) : v;
          plot.point(p.e, y, { color: th.text, radius: 5.5 });
          plot.text(p.e, y, `${sym(p.e)}: ${num(v, info.digits)}${info.unit ? ` ${info.unit}` : ''}`, { color: th.text, size: 12, weight: 'bold', align: p.e > xmax * 0.7 ? 'right' : 'left', offset: [p.e > xmax * 0.7 ? -10 : 10, -12], avoid: 30 });
        }
        // Edelgas-/Alkali-Spitzen beschriften (nur Ionisierungsenergie)
        if (key === 'ie') {
          for (const zz of [2, 10, 18, 36, 54]) {
            const vv = propertyValue(zz, key)!;
            plot.text(zz, vv, sym(zz), { color: th.muted, size: 11, baseline: 'bottom', offset: [0, -4] });
          }
        }
      }
      plot.axes();
      plot.end();
    }

    function drawTrendCard(r: Rect): void {
      const th = ctx.theme;
      const key = p.pr as PropertyKey;
      const paras: { text: string; color?: string; bold?: boolean }[] = [];
      if (p.gs) {
        if (!revealed) paras.push({ text: ctx.t('guessHidden'), color: th.muted });
        else if (guess !== null) {
          const best = trendMax();
          if (best !== null) paras.push({ text: tr(guess === best ? 'guessRight' : 'guessWrong', { s: `${name(best)} (${sym(best)})` }), color: guess === best ? th.series[2] : th.series[1], bold: true });
        }
      }
      const reason = { radius: 'reasonRadius', ie: 'reasonIe', en: 'reasonEn', ea: 'reasonEa', mp: 'reasonMp', bp: 'reasonBp', density: 'reasonDensity', mass: 'reasonMass' }[key];
      if (!p.gs || revealed) {
        const v = propertyValue(p.e, key);
        const info = PROPERTIES[key];
        paras.push({ text: tr('valueOf', { s: `${name(p.e)} (${sym(p.e)})`, v: v === null ? ctx.t('noValue') : `${num(v, info.digits)}${info.unit ? ` ${info.unit}` : ''}` }), bold: true });
        paras.push({ text: ctx.t(reason) });
        if (!trendDirection(key) && key !== 'mass') paras.push({ text: ctx.t('noTrend'), color: th.muted });
        const ex = trendExceptions(key);
        if (ex.length) {
          paras.push({ text: `${ctx.t('exceptions')}:`, bold: true, color: th.series[4] });
          for (const x of ex) paras.push({ text: `• ${x.why[lang()]}` });
        }
      }
      drawTextCard(r, PROPERTIES[key].name[lang()], paras, th.series[3]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Familien                                               */
    /* -------------------------------------------------------------- */

    function familyMember(): number {
      const fam = FAMILIES[p.fam as FamilyId];
      return fam.members[Math.min(fam.members.length, Math.max(1, p.fm)) - 1]!;
    }

    function drawFamilyLower(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const fam = FAMILIES[p.fam as FamilyId];
      const z = familyMember();
      const s = sym(z);
      const sceneW = Math.round(r.w * 0.56);
      const scene = { x: r.x, y: r.y + 4, w: sceneW, h: r.h - 8 };
      const tm = prefersReducedMotion() ? 2.5 : time;
      if (fam.id === 'alkali' || fam.id === 'alkaline') {
        if (p.fx === 'flame') {
          const fc = flameColor(pal(), s);
          drawFlame(g, scene, chem(), fc, tm, fc ? tr('flameTitle', { s: name(z) }) : tr('noFlame', { s: name(z) }));
        } else {
          const intensity = s === 'Be' ? 0 : s === 'Mg' ? 0.05 : familyReactivity(fam, z) * (fam.id === 'alkaline' ? 0.6 : 1);
          const flame = s === 'K' || s === 'Rb' || s === 'Cs' ? flameColor(pal(), s) : null;
          const dens = elementProperties(z)!.density ?? 2;
          drawWaterReaction(g, { r: scene, th: chem(), intensity, time: tm, flame, indicator: indicatorPink, floats: dens < 1, label: `${name(z)} + ${lang() === 'de' ? 'Wasser' : 'water'}` });
          g.save();
          g.fillStyle = th.muted;
          g.font = `500 11px ${th.font}`;
          g.textAlign = 'center';
          g.textBaseline = 'top';
          const note = s === 'Be' ? ctx.t('noReaction') : s === 'Mg' ? ctx.t('hotWater') : ctx.t('phenol');
          twoLines(note, scene.w - 8).forEach((ln, i) => g.fillText(ln, scene.x + scene.w / 2, scene.y + 2 + i * 14));
          g.restore();
        }
      } else if (fam.id === 'halogen') {
        drawAmpoules(
          g,
          scene,
          chem(),
          fam.members.map((m) => {
            const c = halogenColors(pal(), sym(m))!;
            const st = stateAt(m, 25);
            return { symbol: sym(m), color: c.color, vapor: c.vapor, state: st, label: stateName(st), shortLabel: st === 'gas' ? ctx.t('gasShort') : undefined, selected: m === z, photo: ctx.images.get(`ampulle-${sym(m)}`) };
          }),
        );
      } else {
        drawTubes(
          g,
          scene,
          chem(),
          fam.members.map((m) => ({ symbol: sym(m), color: sym(m) === 'Rn' ? null : glowColor(pal(), sym(m)), label: sym(m), selected: m === z, photo: ctx.images.get(`roehre-${sym(m)}`) })),
          tm,
        );
      }
      drawFamilyBars({ x: r.x + sceneW + 8, y: r.y + 6, w: r.w - sceneW - 12, h: r.h - 12 }, fam.members, z);
    }

    /** Balken einer Eigenschaft für die Elemente der Familie. */
    function drawFamilyBars(r: Rect, members: number[], selected: number): void {
      const g = surface.g;
      const th = ctx.theme;
      const key = p.fp as PropertyKey;
      const info = PROPERTIES[key];
      const vals = members.map((m) => propertyValue(m, key));
      const known = vals.filter((v): v is number => v !== null);
      const lo = Math.min(0, ...known);
      const hi = Math.max(...known, 1e-9);
      const fs = 12;
      g.save();
      g.font = `700 ${fs}px ${th.font}`;
      g.fillStyle = th.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      // Titel notfalls zweizeilig statt mit „…“ gekürzt
      const titleLines = twoLines(`${info.name[lang()]}${info.unit ? ` in ${info.unit}` : ''}`, r.w);
      titleLines.forEach((ln, i) => g.fillText(ln, r.x, r.y + i * (fs + 3)));
      const head = fs * 1.8 + (titleLines.length - 1) * (fs + 3);
      const top = r.y + head;
      const rowH = Math.min(28, (r.h - head) / members.length);
      const labelW = 30;
      const barMax = r.w - labelW - 52;
      members.forEach((m, i) => {
        const y = top + i * rowH;
        const v = vals[i] ?? null;
        g.font = `${m === selected ? 800 : 600} ${fs}px ${th.font}`;
        g.fillStyle = m === selected ? th.text : th.muted;
        g.textBaseline = 'middle';
        g.textAlign = 'left';
        g.fillText(sym(m), r.x, y + rowH / 2);
        if (v === null) {
          g.fillText(ctx.t('none'), r.x + labelW, y + rowH / 2);
          return;
        }
        const zero = r.x + labelW + (lo < 0 ? (barMax * -lo) / (hi - lo) : 0);
        const len = (barMax * v) / (hi - lo);
        g.fillStyle = m === selected ? th.series[1]! : withAlpha(th.series[0]!, 0.7);
        g.fillRect(Math.min(zero, zero + len), y + rowH * 0.18, Math.abs(len), rowH * 0.64);
        g.fillStyle = th.text;
        g.font = `500 ${fs}px ${th.font}`;
        g.fillText(num(v, info.digits === 2 ? 2 : 0), Math.max(zero, zero + len) + 4, y + rowH / 2);
      });
      g.restore();
    }

    function drawFamilyCard(r: Rect): void {
      const th = ctx.theme;
      const fam = FAMILIES[p.fam as FamilyId];
      const z = familyMember();
      const paras: { text: string; color?: string; bold?: boolean }[] = [];
      paras.push({ text: `${ctx.t('common')}:`, bold: true, color: th.series[0] });
      for (const c of fam.common) paras.push({ text: `• ${c[lang()]}` });
      paras.push({ text: `${ctx.t('reaction')}:`, bold: true, color: th.series[0] });
      paras.push({ text: fam.reaction[lang()] });
      const eq = fam.equation(sym(z));
      if (eq) paras.push({ text: equationText(parseEquation(eq)), bold: true });
      else if (fam.id === 'alkaline' && sym(z) === 'Be') paras.push({ text: `Be: ${ctx.t('noReaction')}`, color: th.muted });
      paras.push({ text: `${ctx.t('reactivity')} ${ctx.t(fam.reactivityDown === 1 ? 'reactUp' : fam.reactivityDown === -1 ? 'reactDown' : 'reactNone')}`, color: th.series[4] });
      if (fam.id === 'halogen') paras.push({ text: ctx.t('displace'), color: th.muted });
      drawTextCard(r, `${fam.name[lang()]} · ${name(z)} (${sym(z)})`, paras, pal()[elementByZ(z)!.category]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Merkhilfen                                             */
    /* -------------------------------------------------------------- */

    function saltMetal(): { symbol: string; charge: number } {
      return SALT_METAL_OPTIONS.find((o) => o.value === p.sm) ?? SALT_METAL_OPTIONS[0]!;
    }

    function drawTipsLower(r: Rect): void {
      const tip = p.tip as Tip;
      if (tip === 'ionen') drawIonCompare(r);
      else if (tip === 'salz') drawSaltBuilder(r);
      else if (tip === 'esel') drawMnemonic(r);
      else drawWhereIsWhat(r);
    }

    /** Atom und Ion nebeneinander (Schalenmodell), mit Pfeil und Edelgas-Vergleich. */
    function drawIonCompare(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const z = p.e;
      const c = mainGroupCharge(z);
      g.save();
      if (c === null) {
        g.fillStyle = th.muted;
        g.font = `600 13px ${th.font}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        wrapText(tr('ionNone', { s: name(z) }), r.x + r.w / 2 - Math.min(160, r.w / 2 - 10), r.y + r.h / 2, Math.min(320, r.w - 20), 18);
        g.restore();
        return;
      }
      const R = Math.min(r.w * 0.16, r.h * 0.34);
      const y = r.y + r.h * 0.46;
      const x1 = r.x + r.w * 0.22;
      const x2 = r.x + r.w * 0.78;
      drawShells(g, { cx: x1, cy: y, r: R, shells: shellOccupancy(z), nucleus: `${z}+`, theme: chem(), valence: th.series[1]!, pairs: true });
      const ion = ionShells(z, c);
      drawShells(g, { cx: x2, cy: y, r: R * (c > 0 ? 0.85 : 1.08), shells: ion, nucleus: `${z}+`, theme: chem(), valence: c > 0 ? th.series[0]! : th.series[1]!, pairs: true, charge: c > 0 ? `${c === 1 ? '' : c}+` : `${-c === 1 ? '' : -c}−` });
      // Pfeil
      g.strokeStyle = th.text;
      g.fillStyle = th.text;
      g.lineWidth = 2.5;
      const ax1 = x1 + R + 10;
      const ax2 = x2 - R - 14;
      g.beginPath();
      g.moveTo(ax1, y);
      g.lineTo(ax2, y);
      g.stroke();
      g.beginPath();
      g.moveTo(ax2 + 8, y);
      g.lineTo(ax2 - 2, y - 6);
      g.lineTo(ax2 - 2, y + 6);
      g.closePath();
      g.fill();
      g.font = `600 12px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'bottom';
      const n = Math.abs(c);
      const label = tr(c > 0 ? 'ionGives' : 'ionTakes', { n, e: ctx.t(n === 1 ? 'electron1' : 'electrons') });
      // passt der Text nicht zwischen die Modelle, steht er über dem Pfeil oberhalb der Kreise
      const between = g.measureText(label).width < ax2 - ax1 - 4;
      g.fillText(label, between ? (ax1 + ax2) / 2 : r.x + r.w / 2, between ? y - 8 : y - R - 14);
      const noble = [2, 10, 18, 36, 54, 86].find((n) => n === z - c);
      g.textBaseline = 'top';
      g.fillStyle = th.muted;
      g.font = `500 12px ${th.font}`;
      g.fillText(`${ctx.t('atom')} ${sym(z)}: ${shellOccupancy(z).join(', ')}`, x1, y + R + 8);
      g.fillText(`${ctx.t('ion')} ${sym(z)}${c > 0 ? (c === 1 ? '⁺' : `${superscript(c)}⁺`) : c === -1 ? '⁻' : `${superscript(-c)}⁻`}: ${ion.join(', ')}`, x2, y + R + 8);
      if (noble) {
        g.fillStyle = th.series[2]!;
        g.font = `700 12px ${th.font}`;
        // rechts nicht über den Rand: nach links rücken; zweizeilig nur, wenn die ganze Breite nicht reicht (unten ist wenig Platz)
        const like = tr('ionLike', { s: name(noble) });
        const maxW = Math.min(r.w * 0.6, 2 * (r.x + r.w - x2 - 2));
        const lines = g.measureText(like).width <= r.w - 8 ? [like] : twoLines(like, maxW);
        const lw = Math.max(...lines.map((ln) => g.measureText(ln).width));
        const cx = Math.min(x2, r.x + r.w - lw / 2 - 2);
        lines.forEach((ln, i) => g.fillText(ln, cx, y + R + 26 + i * 15));
      }
      g.restore();
    }

    /** Salz-Baukasten: Ionen als Kugeln, Ladungsausgleich und Formel. */
    function drawSaltBuilder(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const m = saltMetal();
      const nm = SALT_NONMETALS.find((n) => n.symbol === p.sn)!;
      const salt = saltFormula(m.symbol, m.charge, nm.symbol, nm.charge);
      const fs = 13;
      g.save();
      // Ionen zeichnen
      const total = salt.nCation + salt.nAnion;
      const rad = Math.min(26, (r.w - 40) / (total * 2.6), r.h * 0.16);
      const y = r.y + r.h * 0.34;
      let x = r.x + r.w / 2 - ((total - 1) * rad * 2.5) / 2;
      const ball = (label: string, charge: string, color: string) => {
        const grad = g.createRadialGradient(x - rad * 0.3, y - rad * 0.3, 2, x, y, rad);
        grad.addColorStop(0, mixColor(color, th.dark ? th.text : th.bg, 0.5));
        grad.addColorStop(1, color);
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.fillStyle = grad;
        g.fill();
        g.fillStyle = inkOn(color, th);
        g.font = `800 ${Math.max(11, rad * 0.62)}px ${th.font}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(label, x, y);
        g.fillStyle = th.text;
        g.font = `700 ${Math.max(11, rad * 0.5)}px ${th.font}`;
        g.fillText(charge, x + rad * 0.75, y - rad * 0.95);
        x += rad * 2.5;
      };
      const cTxt = (c: number) => (Math.abs(c) === 1 ? (c > 0 ? '+' : '−') : `${Math.abs(c)}${c > 0 ? '+' : '−'}`);
      for (let i = 0; i < salt.nCation; i++) ball(m.symbol, cTxt(m.charge), th.series[0]!);
      for (let i = 0; i < salt.nAnion; i++) ball(nm.symbol, cTxt(nm.charge), th.series[1]!);
      // Rechnung und Formel
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.fillStyle = th.text;
      g.font = `600 ${fs}px ${th.font}`;
      const sum = tr('saltSum', { nc: salt.nCation, c: `+${m.charge}`, na: salt.nAnion, a: `−${Math.abs(nm.charge)}` });
      g.fillText(sum, r.x + r.w / 2, y + rad + 16);
      g.font = `800 ${Math.min(34, r.h * 0.16)}px ${th.font}`;
      g.fillStyle = th.series[4]!;
      g.fillText(salt.formula, r.x + r.w / 2, y + rad + 16 + fs * 1.7);
      g.font = `600 ${fs}px ${th.font}`;
      g.fillStyle = th.text;
      g.fillText(saltName(m.symbol, m.charge, nm.symbol, lang()), r.x + r.w / 2, y + rad + 22 + fs * 1.7 + Math.min(34, r.h * 0.16));
      g.restore();
    }

    function drawMnemonic(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const gr = Number(p.mg);
      const m = MNEMONICS[gr]!;
      const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][gr <= 2 ? gr - 1 : gr - 11]!;
      const words = m[lang()].split(/([\s-]+)/);
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.font = `700 13px ${th.font}`;
      g.fillStyle = th.muted;
      g.fillText(tr('eselTitle', { r: roman }), r.x + 12, r.y + 8);
      // Satz mit farbigen Anfangsbuchstaben, so groß wie möglich
      let fs = Math.min(30, r.h * 0.16);
      const measure = () => {
        g.font = `600 ${fs}px ${th.font}`;
        return g.measureText(m[lang()]).width;
      };
      while (fs > 12 && measure() > r.w - 24) fs -= 1;
      let x = r.x + 12;
      const y = r.y + r.h * 0.3;
      let wi = 0;
      for (const part of words) {
        if (/^[\s-]+$/.test(part)) {
          g.font = `600 ${fs}px ${th.font}`;
          g.fillStyle = th.text;
          g.fillText(part, x, y);
          x += g.measureText(part).width;
          continue;
        }
        const s = m.symbols[wi] ?? '';
        const head = part.slice(0, s.length).toLowerCase() === s.toLowerCase() ? part.slice(0, s.length) : part.slice(0, 1);
        g.font = `800 ${fs}px ${th.font}`;
        g.fillStyle = th.series[1]!;
        g.fillText(head, x, y);
        x += g.measureText(head).width;
        g.font = `500 ${fs}px ${th.font}`;
        g.fillStyle = th.text;
        g.fillText(part.slice(head.length), x, y);
        x += g.measureText(part.slice(head.length)).width;
        wi++;
      }
      // Symbole darunter
      g.font = `700 ${Math.min(22, fs)}px ${th.font}`;
      g.fillStyle = th.series[4]!;
      g.fillText(m.symbols.join('  ·  '), r.x + 12, y + fs * 1.7);
      g.font = `500 12px ${th.font}`;
      g.fillStyle = th.muted;
      wrapText(ctx.t('eselNote'), r.x + 12, y + fs * 1.7 + 32, r.w - 24, 16);
      g.restore();
    }

    function drawWhereIsWhat(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const items: [MetalClass, string][] = [['metal', 'woMetal'], ['metalloid', 'woMetalloid'], ['nonmetal', 'woNonmetal']];
      const colW = r.w / 3;
      g.save();
      items.forEach(([m, key], i) => {
        const x = r.x + i * colW + 8;
        roundRect(g, x, r.y + 10, colW - 16, r.h - 20, 10);
        g.fillStyle = withAlpha(metalColor(m), 0.14);
        g.fill();
        g.fillStyle = metalColor(m);
        g.font = `800 14px ${th.font}`;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        g.fillText(`${ctx.t(m)} (${ELEMENTS.filter((e) => metalClass(e.z) === m).length})`, x + 10, r.y + 20);
        g.fillStyle = th.text;
        g.font = `500 12px ${th.font}`;
        wrapText(ctx.t(key), x + 10, r.y + 44, colW - 36, 16);
      });
      g.restore();
    }

    function drawTipsCard(r: Rect): void {
      const th = ctx.theme;
      const tip = p.tip as Tip;
      if (tip === 'ionen') {
        drawTextCard(r, ctx.t('tipsTitle'), [{ text: ctx.t('ionRule'), bold: true }, ...['tip1', 'tip2', 'tip3', 'tip4', 'tip5'].map((k) => ({ text: `• ${ctx.t(k)}` }))], th.series[0]);
      } else if (tip === 'salz') {
        const m = saltMetal();
        const nm = SALT_NONMETALS.find((n) => n.symbol === p.sn)!;
        const salt = saltFormula(m.symbol, m.charge, nm.symbol, nm.charge);
        drawTextCard(r, ctx.t('saltTitle'), [{ text: ctx.t('saltRule') }, { text: tr('saltElectrons', { n: salt.electrons }), bold: true }, { text: ctx.t('saltTap'), color: th.muted }], th.series[4]);
      } else if (tip === 'esel') {
        const gr = Number(p.mg);
        const members = groupMembers(gr).filter((z) => !predicted(z));
        drawTextCard(r, ctx.t('tipsTitle'), [{ text: members.map((z) => `${sym(z)} – ${name(z)}`).join(' · '), bold: true }, ...['tip1', 'tip2', 'tip3'].map((k) => ({ text: `• ${ctx.t(k)}` }))], th.series[4]);
      } else {
        drawTextCard(r, ctx.t('tipsTitle'), ['tip5', 'woMetal', 'woMetalloid', 'woNonmetal'].map((k) => ({ text: `• ${ctx.t(k)}` })), th.series[0]);
      }
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Üben                                                   */
    /* -------------------------------------------------------------- */

    function questionText(t: Task): string {
      const v = t.vars;
      const famName = (id: string) => FAMILIES[id as FamilyId].name[lang()];
      const salt = () => {
        const m = elementByZ(t.z)!;
        const n = elementByZ(t.z2!)!;
        return { m: m.name[lang()], n: n.name[lang()] };
      };
      switch (t.kind) {
        case 'find':
          return tr('qfind', { z: t.z });
        case 'period-group':
        case 'valence':
        case 'particles':
        case 'ion':
        case 'subshell':
          return tr(`q${t.kind}`, { name: name(t.z), sub: String(v.sub ?? '') });
        case 'salt':
          return tr('qsalt', salt());
        case 'family':
          return tr('qfamily', { pos: v.pos!, fam: famName(String(v.fam)) });
        case 'bigger':
        case 'ie-compare':
        case 'en-compare':
          return tr(`q${t.kind}`, { a: name(t.z), b: name(t.z2!) });
        case 'jump':
          return tr('qjump', { ies: String(v.ies).split('|').map((x) => num(Number(x))).join(' · ') });
        case 'from-config':
          return tr('qfrom-config', { cfg: String(v.cfg) });
      }
    }

    function solutionText(t: Task): string {
      if (t.answerType === 'tap') return `${name(t.tapAnswer!)} (${sym(t.tapAnswer!)})`;
      if (t.kind === 'salt') return String(t.vars.f);
      if (t.kind === 'ion') {
        const c = Number(t.vars.c);
        return `${Math.abs(c)}${c > 0 ? '+' : '−'}`;
      }
      return t.textAnswers![0]!;
    }

    function drawQuiz(lower: Rect, card: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      drawCard(g, { x: lower.x + 6, y: lower.y + 4, w: lower.w - 12, h: lower.h - 8 }, th, th.series[4]);
      g.save();
      const pad = 18;
      const fs = lower.w < 420 ? 14 : 17;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillStyle = th.muted;
      g.font = `600 12px ${th.font}`;
      g.fillText(`${ctx.t(task.level === 1 ? 'levelBasic' : 'levelAdv')} · ${tr('score', { r: score.right, a: score.all })}${task.answerType === 'tap' ? ` · ${ctx.t('tapHint')}` : ''}`, lower.x + pad, lower.y + pad);
      g.fillStyle = th.text;
      g.font = `700 ${fs}px ${th.font}`;
      let y = wrapText(questionText(task), lower.x + pad, lower.y + pad + 22, lower.w - pad * 2, fs * 1.35);
      if (badInput) {
        g.fillStyle = th.series[3]!;
        g.font = `600 14px ${th.font}`;
        wrapText(ctx.t('bad'), lower.x + pad, y + 6, lower.w - pad * 2, 18);
      } else if (verdict !== null) {
        g.font = `800 ${fs + 2}px ${th.font}`;
        g.fillStyle = verdict ? th.series[2]! : th.series[1]!;
        y = wrapText(ctx.t(verdict ? 'right' : 'wrong'), lower.x + pad, y + 6, lower.w - pad * 2, (fs + 2) * 1.3);
        if (verdict || tries >= 2) {
          g.font = `600 14px ${th.font}`;
          g.fillStyle = th.text;
          wrapText(tr('solution', { s: solutionText(task) }), lower.x + pad, y + 2, lower.w - pad * 2, 18);
        }
      }
      g.restore();
      // Karte: nach der Lösung das Element der Aufgabe zeigen, sonst Lesehilfe
      if (verdict === true || tries >= 2) drawElementCard(card, task.answerType === 'tap' ? task.tapAnswer! : task.z, !lay.wide);
      else drawTextCard(card, ctx.t('tipsTitle'), ['tip1', 'tip2', 'tip3', 'tip4', 'tip5'].map((k) => ({ text: `• ${ctx.t(k)}` })), th.series[4]);
    }

    function runCheck(): void {
      if (task.answerType === 'tap') {
        badInput = tapped === null;
        if (!badInput) judge(checkTap(task, tapped!));
        ctx.requestRender();
        return;
      }
      const r = checkText(task, p.qa);
      badInput = r === null;
      if (r !== null) judge(r);
      ctx.requestRender();
    }

    /* -------------------------------------------------------------- */
    /* Anzeigen                                                       */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      const mode = p.mode as Mode;
      const z = mode === 'familien' ? familyMember() : p.e;
      const showEl = mode !== 'ueben' && !(mode === 'tipps' && p.tip !== 'ionen') && !(mode === 'trends' && p.gs && !revealed);
      ctx.readout('el', showEl ? `${sym(z)} · ${name(z)} · Z = ${z}` : null);
      ctx.readout('cfg', showEl && (mode === 'tafel' || mode === 'aufbau') ? shortConfiguration(z) : null);
      const e = elementByZ(z)!;
      const mgp = mainGroup(e);
      ctx.readout('pos', showEl && mode === 'aufbau' ? `${lang() === 'de' ? 'Periode' : 'period'} ${e.period}${mgp ? ` · ${lang() === 'de' ? 'Hauptgruppe' : 'main group'} ${romanMainGroup(e)}` : ''} · ${blockOf(z)}-Block · ${tr('unpaired', { n: unpairedElectrons(z) })}` : null);
      const key = p.pr as PropertyKey;
      const v = propertyValue(z, key);
      ctx.readout('val', mode === 'trends' && showEl ? (v === null ? ctx.t('noValue') : `${PROPERTIES[key].name[lang()]}: ${num(v, PROPERTIES[key].digits)}${PROPERTIES[key].unit ? ` ${PROPERTIES[key].unit}` : ''}`) : null);
      if (mode === 'tipps' && p.tip === 'salz') {
        const m = saltMetal();
        const nm = SALT_NONMETALS.find((n) => n.symbol === p.sn)!;
        const s = saltFormula(m.symbol, m.charge, nm.symbol, nm.charge);
        ctx.readout('salt', `${s.formula} · ${saltName(m.symbol, m.charge, nm.symbol, lang())}`);
      } else ctx.readout('salt', null);
    }

    function aufbauText(): { text: string; color?: string; bold?: boolean }[] {
      const th = ctx.theme;
      const z = p.e;
      const e = elementByZ(z)!;
      const shells = shellOccupancy(z);
      const v = valenceElectrons(e);
      const boxes = orbitalBoxes(z);
      const last = ENERGY_ORDER.filter((l) => boxes.some((b) => b.label === l)).at(-1)!;
      const out: { text: string; color?: string; bold?: boolean }[] = [
        { text: tr('protons', { z }), bold: true },
        { text: tr('shellsText', { n: shells.length, p: e.period }) },
      ];
      if (v !== null && mainGroup(e) !== null) out.push({ text: tr('valenceText', { v, g: romanMainGroup(e)! }) });
      else out.push({ text: ctx.t('dElem') });
      out.push({ text: tr('lastSub', { s: last, b: blockOf(z) }) });
      const exceptional = [24, 29, 41, 42, 44, 45, 46, 47, 57, 58, 64, 78, 79, 89, 90, 91, 92, 93, 96, 103].includes(z);
      if (exceptional) out.push({ text: tr('exception', { cfg: shortConfiguration(z) }), color: th.series[4], bold: true });
      out.push({ text: tr('unpaired', { n: unpairedElectrons(z) }), color: th.muted });
      if (p.box && !p.ies) out.push({ text: ctx.t('hund'), color: th.muted });
      if (p.ies && SUCCESSIVE_IE[z]) {
        const j = firstBigJump(SUCCESSIVE_IE[z]!)!;
        out.push({ text: tr('ieJump', { j }), color: th.series[1] });
      }
      if (predicted(z)) out.push({ text: ctx.t('predictedNote'), color: th.muted });
      return out;
    }

    return {
      update(changed, source) {
        if (source === 'init' || source === 'replace' || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
          badInput = false;
          tapped = null;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        if (['gs', 'pr', 'sel', 'mode'].some((k) => changed.has(k)) || source === 'replace') {
          revealed = false;
          guess = null;
        }
        // Familie: Mitglied begrenzen
        if (changed.has('fam') || changed.has('fm')) {
          const n = FAMILIES[p.fam as FamilyId].members.length;
          if (p.fm > n && source === 'input') ctx.set({ fm: n });
        }
        surface.canvas.setAttribute('aria-label', `${ctx.t('canvas')}. ${sym(p.e)}, ${name(p.e)}`);
        updateReadouts();
        if (p.mode === 'familien' || (p.mode === 'aufbau' && p.spin)) {
          if (!prefersReducedMotion()) ctx.clock.play();
        }
      },
      action(id) {
        if (id === 'prev') return void ctx.set({ e: Math.max(1, p.e - 1) });
        if (id === 'next') return void ctx.set({ e: Math.min(118, p.e + 1) });
        if (id === 'reveal') {
          revealed = true;
          guess = null;
        } else if (id === 'check') runCheck();
        else if (id === 'nextTask') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        if (!(p.mode === 'familien' || (p.mode === 'aufbau' && p.spin))) {
          ctx.clock.pause();
          return;
        }
        time += Math.min(dt, 0.05);
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        lay = layoutFor(W, H);
        geo = tableGeometry(lay.table);
        plot.resize();
        surface.begin();
        const mode = p.mode as Mode;
        drawTableLayer();
        const lo = lay.lower;
        const card = lay.card;
        if (mode === 'tafel') {
          drawTafelLower(lo);
          drawElementCard(card, p.e);
        } else if (mode === 'aufbau') {
          drawAufbauLower(lo);
          drawTextCard(card, `${name(p.e)} (${sym(p.e)}) · ${shortConfiguration(p.e)}`, aufbauText(), blockColor(blockOf(p.e)));
        } else if (mode === 'trends') {
          drawTrendChart();
          drawTrendCard(card);
        } else if (mode === 'familien') {
          drawFamilyLower(lo);
          drawFamilyCard(card);
        } else if (mode === 'tipps') {
          drawTipsLower(lo);
          drawTipsCard(card);
        } else drawQuiz(lo, card);
      },
      destroy: () => surface.destroy(),
    };
  },
});
