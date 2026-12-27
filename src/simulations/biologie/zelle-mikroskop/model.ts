/**
 * Rechenlogik „Zellen unter dem Mikroskop“ (ohne Zeichnen): Vergrößerung und
 * Sehfeld, Schärfentiefe und Helligkeit (Modell), Auflösungsgrenze, Vorkommen
 * der Zellbestandteile und die Größenleiter von 0,1 nm bis 1 mm.
 */
export interface Localized {
  de: string;
  en: string;
}
const L = (de: string, en: string): Localized => ({ de, en });

/* ---------------------------------------------------------------- Mikroskop */

export const EYEPIECE = 10;
/** Sehfeldzahl des Okulars in mm */
export const FIELD_NUMBER = 18;
export const OBJECTIVES = [4, 10, 40] as const;
export type Objective = (typeof OBJECTIVES)[number];
/** Numerische Apertur der Objektive (übliche Schulobjektive) */
export const APERTURE: Record<Objective, number> = { 4: 0.1, 10: 0.25, 40: 0.65 };
/** Schärfentiefe in µm (Richtwerte) */
export const DEPTH: Record<Objective, number> = { 4: 55, 10: 8.5, 40: 1.5 };

export const toObjective = (v: string | number): Objective => (Number(v) === 40 ? 40 : Number(v) === 10 ? 10 : 4);
export const totalMagnification = (objective: number, eyepiece = EYEPIECE): number => objective * eyepiece;
/** Durchmesser des Sehfelds in mm */
export const fieldDiameterMm = (objective: number): number => FIELD_NUMBER / objective;
/** Zellgröße aus Sehfeld und Zahl der Zellen im Durchmesser (mm) */
export const cellSizeFromField = (fieldMm: number, count: number): number => (count > 0 ? fieldMm / count : NaN);
/** Abbildungsmaßstab: Bildgröße : wahre Größe */
export const imageScale = (imageMm: number, realUm: number): number => (realUm > 0 ? (imageMm * 1000) / realUm : NaN);
/** Kleinster noch trennbarer Abstand in µm (Abbe, grünes Licht 550 nm) */
export const resolutionUm = (na: number, wavelengthNm = 550): number => wavelengthNm / (2 * na) / 1000;

/**
 * Unschärfe als Anteil (0 = scharf): Abstand der Ebene `z` von der Schärfeebene
 * `focus` (beides µm), gemessen an der Schärfentiefe.
 */
export function defocus(focus: number, z: number, objective: Objective): number {
  const d = DEPTH[objective];
  return Math.max(0, Math.abs(focus - z) - d / 2) / d;
}
/** Unschärfe-Radius in Pixeln für ein Sehfeld mit Radius `radius` px */
export function blurRadius(focus: number, z: number, objective: Objective, radius: number): number {
  return Math.min(radius / 14, defocus(focus, z, objective) * (radius / 90));
}

/**
 * Helligkeit (0…1) und Schleier (0…1, weniger Kontrast) aus Blende (10…100 %)
 * und Objektiv: Stärkere Vergrößerung zeigt ein dunkleres Bild.
 */
export function illumination(aperture: number, objective: Objective): { bright: number; veil: number } {
  const a = Math.max(10, Math.min(100, aperture)) / 100;
  const f = objective === 4 ? 1 : objective === 10 ? 0.95 : 0.87;
  return { bright: Math.min(1, (0.36 + 1.2 * a) * f), veil: Math.max(0, a - 0.5) * 1.1 };
}

/** Länge des Maßstrichs in µm */
export const BAR_UM: Record<Objective, number> = { 4: 1000, 10: 500, 40: 100 };

export type SpecimenId = 'zwiebel' | 'wasserpest' | 'mund' | 'bakterien';

export interface Specimen {
  id: SpecimenId;
  name: Localized;
  stain: Localized;
  /** typische Zellgröße in µm (Länge) */
  cellUm: number;
  size: Localized;
  see: Record<Objective, Localized>;
}

export const SPECIMENS: Specimen[] = [
  {
    id: 'zwiebel',
    name: L('Zwiebelhaut', 'onion skin'),
    stain: L('gefärbt mit Iod-Lösung', 'stained with iodine solution'),
    cellUm: 300,
    size: L('Zelle 0,2–0,4 mm lang', 'cell 0.2–0.4 mm long'),
    see: {
      4: L('Viele längliche Zellen wie Mauersteine.', 'Many elongated cells like bricks.'),
      10: L('Zellwände und Zellkerne sind zu erkennen.', 'Cell walls and nuclei can be seen.'),
      40: L('Zellkern mit Kernkörperchen. Chloroplasten hat die Zwiebelhaut keine.', 'Nucleus with nucleolus. Onion skin has no chloroplasts.'),
    },
  },
  {
    id: 'wasserpest',
    name: L('Wasserpest-Blatt', 'waterweed leaf'),
    stain: L('ungefärbt, die Chloroplasten sind grün', 'unstained, the chloroplasts are green'),
    cellUm: 100,
    size: L('Zelle etwa 0,1 mm lang', 'cell about 0.1 mm long'),
    see: {
      4: L('Das ganze Blatt mit gezähntem Rand und Mittelrippe.', 'The whole leaf with serrated edge and midrib.'),
      10: L('Rechteckige Zellen voller grüner Körner.', 'Rectangular cells full of green grains.'),
      40: L('Chloroplasten wandern mit der Plasmaströmung an der Zellwand entlang (Abspielen).', 'Chloroplasts move along the cell wall with cytoplasmic streaming (play).'),
    },
  },
  {
    id: 'mund',
    name: L('Mundschleimhaut', 'cheek cells'),
    stain: L('gefärbt mit Methylenblau', 'stained with methylene blue'),
    cellUm: 55,
    size: L('Zelle etwa 50–60 µm', 'cell about 50–60 µm'),
    see: {
      4: L('Nur winzige blaue Flecken.', 'Only tiny blue spots.'),
      10: L('Flache, unregelmäßige Zellen, einzeln oder in Häufchen.', 'Flat, irregular cells, single or in clumps.'),
      40: L('Zellkern, körniges Zellplasma, keine Zellwand. Die kleinen Punkte sind Bakterien.', 'Nucleus, grainy cytoplasm, no cell wall. The small dots are bacteria.'),
    },
  },
  {
    id: 'bakterien',
    name: L('Bakterien', 'bacteria'),
    stain: L('gefärbter Ausstrich', 'stained smear'),
    cellUm: 2,
    size: L('Bakterium 1–5 µm', 'bacterium 1–5 µm'),
    see: {
      4: L('Nichts zu erkennen außer einem zarten Schleier.', 'Nothing to see but a faint haze.'),
      10: L('Feine Körnchen, die Formen bleiben unklar.', 'Fine grain, the shapes stay unclear.'),
      40: L('Winzige Stäbchen und Kugeln. Ein Zellinneres ist nicht zu sehen.', 'Tiny rods and spheres. No inner structure can be seen.'),
    },
  },
];
export const specimen = (id: string): Specimen => SPECIMENS.find((s) => s.id === id) ?? SPECIMENS[0]!;

/** Wie viele Zellen passen (etwa) nebeneinander in den Durchmesser? */
export const cellsAcross = (id: SpecimenId, objective: Objective): number => (fieldDiameterMm(objective) * 1000) / specimen(id).cellUm;

/* ---------------------------------------------------------------- Zellbestandteile */

export type CellType = 'tier' | 'pflanze' | 'bakterium';
export const CELL_TYPES: CellType[] = ['tier', 'pflanze', 'bakterium'];
export const CELL_NAMES: Record<CellType, Localized> = {
  tier: L('Tierzelle', 'animal cell'),
  pflanze: L('Pflanzenzelle', 'plant cell'),
  bakterium: L('Bakterienzelle', 'bacterial cell'),
};

export type PartId = 'membrane' | 'cytoplasm' | 'nucleus' | 'mitochondrion' | 'wall' | 'chloroplast' | 'vacuole' | 'dna' | 'flagellum' | 'ribosome' | 'er' | 'golgi';

export interface Part {
  id: PartId;
  name: Localized;
  task: Localized;
  cells: CellType[];
  /** Zusatz zum Vorkommen */
  note?: Localized;
  /** erst im Niveau „vertieft“ */
  deep?: boolean;
}

export const PARTS: Part[] = [
  { id: 'membrane', name: L('Zellmembran', 'cell membrane'), task: L('Dünne Haut um die Zelle. Sie bestimmt, welche Stoffe hinein- und hinausgelangen.', 'Thin skin around the cell. It controls which substances get in and out.'), cells: ['tier', 'pflanze', 'bakterium'] },
  { id: 'cytoplasm', name: L('Zellplasma', 'cytoplasm'), task: L('Wässrige Flüssigkeit in der Zelle. Hier laufen viele Stoffwechselvorgänge ab.', 'Watery fluid inside the cell. Many metabolic processes happen here.'), cells: ['tier', 'pflanze', 'bakterium'] },
  { id: 'nucleus', name: L('Zellkern', 'nucleus'), task: L('Enthält die Erbinformation (DNA) und steuert die Zelle.', 'Holds the genetic information (DNA) and controls the cell.'), cells: ['tier', 'pflanze'], note: L('Bakterien haben keinen Zellkern.', 'Bacteria have no nucleus.') },
  { id: 'mitochondrion', name: L('Mitochondrium', 'mitochondrion'), task: L('Zellatmung: Energie aus Traubenzucker und Sauerstoff nutzbar machen.', 'Cellular respiration: makes energy from glucose and oxygen usable.'), cells: ['tier', 'pflanze'], note: L('Auch Pflanzenzellen haben Mitochondrien.', 'Plant cells have mitochondria too.') },
  { id: 'wall', name: L('Zellwand', 'cell wall'), task: L('Feste Hülle außerhalb der Membran. Sie stützt und schützt die Zelle.', 'Firm layer outside the membrane. It supports and protects the cell.'), cells: ['pflanze', 'bakterium'], note: L('Pflanze: aus Zellulose. Bakterium: aus Murein.', 'Plant: made of cellulose. Bacterium: made of murein.') },
  { id: 'chloroplast', name: L('Chloroplast', 'chloroplast'), task: L('Fotosynthese: stellt mit Licht Traubenzucker und Sauerstoff her.', 'Photosynthesis: makes glucose and oxygen using light.'), cells: ['pflanze'], note: L('Nur in grünen Pflanzenzellen (nicht in der Zwiebelhaut).', 'Only in green plant cells (not in onion skin).') },
  { id: 'vacuole', name: L('Vakuole', 'vacuole'), task: L('Großer Saftraum mit Wasser und gelösten Stoffen. Er hält die Zelle prall.', 'Large sap space with water and dissolved substances. It keeps the cell firm.'), cells: ['pflanze'] },
  { id: 'dna', name: L('DNA ohne Kern', 'DNA without nucleus'), task: L('Die Erbinformation liegt frei im Zellplasma, meist als ein ringförmiges Molekül.', 'The genetic information lies free in the cytoplasm, mostly as one ring-shaped molecule.'), cells: ['bakterium'], note: L('Manche Bakterien haben zusätzlich kleine DNA-Ringe (Plasmide).', 'Some bacteria also have small DNA rings (plasmids).') },
  { id: 'flagellum', name: L('Geißel', 'flagellum'), task: L('Dreht sich und treibt das Bakterium an.', 'Rotates and drives the bacterium.'), cells: ['bakterium'], note: L('Nur manche Bakterien haben Geißeln.', 'Only some bacteria have flagella.') },
  { id: 'ribosome', name: L('Ribosom', 'ribosome'), task: L('Baut Proteine nach der Bauanleitung der DNA.', 'Builds proteins following the instructions of the DNA.'), cells: ['tier', 'pflanze', 'bakterium'], note: L('Bakterien haben etwas kleinere Ribosomen.', 'Bacteria have somewhat smaller ribosomes.'), deep: true },
  { id: 'er', name: L('Endoplasmatisches Retikulum (ER)', 'endoplasmic reticulum (ER)'), task: L('Netz aus Membranen: stellt Stoffe her und transportiert sie.', 'Network of membranes: makes and transports substances.'), cells: ['tier', 'pflanze'], deep: true },
  { id: 'golgi', name: L('Golgi-Apparat', 'Golgi apparatus'), task: L('Verändert, sortiert und verpackt Stoffe in Bläschen.', 'Modifies, sorts and packs substances into vesicles.'), cells: ['tier', 'pflanze'], deep: true },
];
export const part = (id: string): Part | undefined => PARTS.find((p) => p.id === id);
export const partsFor = (deep: boolean): Part[] => PARTS.filter((p) => deep || !p.deep);
export const occurs = (id: PartId, cell: CellType): boolean => part(id)!.cells.includes(cell);

/* ---------------------------------------------------------------- Organellen-Ansicht */

export type DetailId = 'nucleus' | 'mitochondrion' | 'chloroplast' | 'vacuole' | 'wall' | 'membrane' | 'er' | 'golgi' | 'ribosome';

export interface Detail {
  id: DetailId;
  size: Localized;
  build: Localized;
  compare: Localized;
  limit: Localized;
}

export const DETAILS: Detail[] = [
  { id: 'nucleus', size: L('etwa 5–10 µm', 'about 5–10 µm'), build: L('Doppelte Kernhülle mit Poren, darin DNA (Chromatin) und Kernkörperchen.', 'Double nuclear envelope with pores, inside DNA (chromatin) and nucleolus.'), compare: L('wie die Schaltzentrale mit den Bauplänen', 'like a control centre holding the blueprints'), limit: L('Der Kern denkt nicht: Er enthält Information, die abgelesen wird.', 'The nucleus does not think: it holds information that is read.') },
  { id: 'mitochondrion', size: L('etwa 0,5–10 µm', 'about 0.5–10 µm'), build: L('Zwei Membranen. Die innere ist gefaltet (Cristae) und hat so eine große Fläche.', 'Two membranes. The inner one is folded (cristae), giving a large area.'), compare: L('wie ein Kraftwerk der Zelle', 'like a power station of the cell'), limit: L('Energie wird nicht erzeugt, nur umgewandelt und nutzbar gemacht.', 'Energy is not created, only converted into a usable form.') },
  { id: 'chloroplast', size: L('etwa 4–10 µm', 'about 4–10 µm'), build: L('Doppelte Hülle, innen Membranstapel (Grana) mit grünem Chlorophyll.', 'Double envelope, inside membrane stacks (grana) with green chlorophyll.'), compare: L('wie eine kleine Solaranlage', 'like a small solar plant'), limit: L('Er liefert keinen Strom, sondern baut Traubenzucker auf.', 'It delivers no electricity; it builds glucose.') },
  { id: 'vacuole', size: L('füllt oft den größten Teil der Pflanzenzelle', 'often fills most of a plant cell'), build: L('Von einer Membran umgebener Raum mit Zellsaft.', 'A space filled with cell sap, surrounded by a membrane.'), compare: L('wie ein prall gefüllter Wasserballon in einem Karton', 'like a full water balloon inside a box'), limit: L('Sie ist kein leerer Raum und speichert auch Farb- und Abfallstoffe.', 'It is not empty space and also stores pigments and waste.') },
  { id: 'wall', size: L('etwa 0,1 bis wenige µm dick', 'about 0.1 to a few µm thick'), build: L('Geflecht aus Zellulosefasern in mehreren Schichten, durchlässig für Wasser.', 'Mesh of cellulose fibres in several layers, permeable to water.'), compare: L('wie ein stabiler Karton um die Zelle', 'like a sturdy box around the cell'), limit: L('Sie ist nicht dicht: Wasser und gelöste Stoffe kommen hindurch.', 'It is not sealed: water and dissolved substances pass through.') },
  { id: 'membrane', size: L('etwa 7–8 nm dick', 'about 7–8 nm thick'), build: L('Doppelschicht aus Lipiden mit eingebauten Proteinen.', 'Double layer of lipids with built-in proteins.'), compare: L('wie eine bewachte Grenze mit Toren', 'like a guarded border with gates'), limit: L('Sie ist nicht starr: Die Teilchen darin bewegen sich.', 'It is not rigid: the particles in it move.') },
  { id: 'er', size: L('durchzieht das Zellplasma', 'runs through the cytoplasm'), build: L('Flache Säcke und Röhren aus Membran, teils mit Ribosomen besetzt (raues ER).', 'Flat sacs and tubes of membrane, partly covered with ribosomes (rough ER).'), compare: L('wie ein Netz von Förderbändern und Werkstätten', 'like a network of conveyor belts and workshops'), limit: L('Es ist kein festes Band: Das Netz baut sich ständig um.', 'It is no fixed belt: the network keeps rebuilding itself.') },
  { id: 'golgi', size: L('Stapel von etwa 1 µm', 'stack of about 1 µm'), build: L('Stapel flacher Membransäcke, an den Rändern schnüren sich Bläschen ab.', 'Stack of flat membrane sacs; vesicles bud off at the edges.'), compare: L('wie eine Versandstelle', 'like a dispatch centre'), limit: L('Niemand sortiert: Das geschieht durch passende Moleküle.', 'Nobody sorts: matching molecules do it.') },
  { id: 'ribosome', size: L('etwa 20–30 nm', 'about 20–30 nm'), build: L('Zwei Untereinheiten aus RNA und Proteinen, ohne Membran.', 'Two subunits of RNA and protein, without membrane.'), compare: L('wie eine Werkbank für Proteine', 'like a workbench for proteins'), limit: L('Sie arbeiten ohne Arbeiter: Alles läuft durch Molekülformen ab.', 'There are no workers: molecular shapes do it all.') },
];
export const detail = (id: string): Detail => DETAILS.find((d) => d.id === id) ?? DETAILS[0]!;

/* ---------------------------------------------------------------- Größen */

export type Instrument = 'auge' | 'lm' | 'em';
/** Kleinste noch trennbare Größe in m */
export const RESOLUTION_M: Record<Instrument, number> = { auge: 1e-4, lm: 2e-7, em: 1e-10 };

export interface SizeItem {
  id: string;
  name: Localized;
  /** typische Größe in m */
  m: number;
  size: Localized;
}

export const SIZES: SizeItem[] = [
  { id: 'atom', name: L('Wasserstoffatom', 'hydrogen atom'), m: 1.1e-10, size: L('≈ 0,1 nm', '≈ 0.1 nm') },
  { id: 'glucose', name: L('Glucose-Molekül', 'glucose molecule'), m: 1e-9, size: L('≈ 1 nm', '≈ 1 nm') },
  { id: 'dna', name: L('DNA (Dicke)', 'DNA (thickness)'), m: 2e-9, size: L('2 nm dick', '2 nm thick') },
  { id: 'membran', name: L('Zellmembran (Dicke)', 'cell membrane (thickness)'), m: 7.5e-9, size: L('≈ 7–8 nm', '≈ 7–8 nm') },
  { id: 'ribosom', name: L('Ribosom', 'ribosome'), m: 2.5e-8, size: L('20–30 nm', '20–30 nm') },
  { id: 'virus', name: L('Virus', 'virus'), m: 1e-7, size: L('≈ 20–300 nm', '≈ 20–300 nm') },
  { id: 'mito', name: L('Mitochondrium', 'mitochondrion'), m: 1e-6, size: L('0,5–10 µm', '0.5–10 µm') },
  { id: 'bakterium', name: L('Bakterium', 'bacterium'), m: 2.2e-6, size: L('1–5 µm', '1–5 µm') },
  { id: 'chloro', name: L('Chloroplast', 'chloroplast'), m: 5e-6, size: L('4–10 µm', '4–10 µm') },
  { id: 'blut', name: L('rotes Blutkörperchen', 'red blood cell'), m: 7.5e-6, size: L('7,5 µm', '7.5 µm') },
  { id: 'mund', name: L('Mundschleimhautzelle', 'cheek cell'), m: 5.5e-5, size: L('≈ 50–60 µm', '≈ 50–60 µm') },
  { id: 'eizelle', name: L('menschliche Eizelle', 'human egg cell'), m: 1.2e-4, size: L('≈ 0,12 mm', '≈ 0.12 mm') },
  { id: 'zwiebel', name: L('Zwiebelzelle (Länge)', 'onion cell (length)'), m: 3e-4, size: L('0,2–0,4 mm lang', '0.2–0.4 mm long') },
];

/** Regler 0…70 (Zehntel einer Zehnerpotenz) ↔ Größe in m: 0 → 0,1 nm, 70 → 1 mm */
export const SCALE_STEPS = 70;
export const sizeAt = (step: number): number => 10 ** (-10 + step / 10);
export const stepOf = (m: number): number => (Math.log10(m) + 10) * 10;
/** nächstgelegenes Beispiel auf der Leiter */
export function nearestSize(m: number): SizeItem {
  let best = SIZES[0]!;
  for (const s of SIZES) if (Math.abs(Math.log10(s.m / m)) < Math.abs(Math.log10(best.m / m))) best = s;
  return best;
}
/** Womit ist eine Größe (m) zu sehen? */
export function instrumentFor(m: number): Instrument | null {
  const eps = 1 - 1e-9;
  return m >= RESOLUTION_M.auge * eps ? 'auge' : m >= RESOLUTION_M.lm * eps ? 'lm' : m >= RESOLUTION_M.em * eps ? 'em' : null;
}
/** Größe in passender Einheit: { wert, einheit } */
export function sizeUnit(m: number): { value: number; unit: 'nm' | 'µm' | 'mm' } {
  return m < 1e-6 ? { value: m * 1e9, unit: 'nm' } : m < 1e-3 * (1 - 1e-9) ? { value: m * 1e6, unit: 'µm' } : { value: m * 1e3, unit: 'mm' };
}
/** Zahl auf zwei gültige Stellen mit passender Zahl an Nachkommastellen */
export function twoDigits(v: number): { value: number; decimals: number } {
  if (!(v > 0)) return { value: 0, decimals: 0 };
  const e = Math.floor(Math.log10(v)) - 1;
  const value = Math.round(v / 10 ** e) * 10 ** e;
  return { value, decimals: value >= 10 ? 0 : value >= 1 ? (Math.abs(value - Math.round(value)) < 1e-9 ? 0 : 1) : 2 };
}
