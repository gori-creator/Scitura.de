/**
 * Rechenlogik „Merkmale der chemischen Reaktion“.
 *
 * - Stoffe mit Eigenschaften (Farbe, Glanz, Magnetismus, Verformbarkeit,
 *   Schmelztemperatur) und Vorgänge (fünf Reaktionen, Schwefel schmelzen als
 *   Vergleich).
 * - Versuchsmodell: Temperatur T und Umsatz X des Stoffs im Reagenzglas.
 *   Der Brenner heizt, die Umgebung kühlt (Newton), die Reaktion läuft nach
 *   einem Arrhenius-artigen Ansatz (Geschwindigkeit wächst exponentiell mit T)
 *   und gibt Wärme ab (exotherm) oder nimmt sie auf (endotherm).
 * - Teilchenbilder: Atome mit Start- und Endlage (Umgruppierung), Atomzähler.
 * - Energiediagramm mit Modellwerten für E_A und Tabellenwerten für Δ_rH;
 *   Kugel-über-den-Berg-Modell für den Anstoß.
 * - Alltagsvorgänge zum Einordnen, Übungsaufgaben.
 *
 * Alle Zahlen zu Zündtemperatur, Heizleistung und E_A sind Modellwerte in der
 * richtigen Größenordnung (Steckbrief: `docs/chemie/steckbriefe/chemische-reaktion.md`).
 */

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ------------------------------------------------------------------ */
/* Stoffe                                                              */
/* ------------------------------------------------------------------ */

export type SubstanceId = 'fe' | 's' | 'fes' | 'cu' | 'cu2s' | 'mg' | 'o2' | 'mgo' | 'ag2o' | 'ag' | 'cuco3' | 'cuo' | 'co2' | 'sl';
/** Materialfarbe (Schlüssel für draw.ts, dort mit hell/dunkel-Variante) */
export type MaterialColor = 'grey' | 'yellow' | 'black' | 'copper' | 'blueblack' | 'silver' | 'white' | 'brownblack' | 'green' | 'none' | 'amber';
export type Phase = 's' | 'l' | 'g';

export interface Substance {
  id: SubstanceId;
  name: Loc;
  /** Formel in `subText`-Schreibweise */
  formula: string;
  color: MaterialColor;
  /** Farbe in Worten */
  colorName: Loc;
  phase: Phase;
  /** metallischer Glanz */
  shiny: boolean;
  /** vom Magneten angezogen */
  magnetic: boolean;
  /** verformbar (biegsam, hämmerbar) statt spröde; bei Gasen null */
  ductile: boolean | null;
  /** Schmelztemperatur in °C; null = zersetzt sich vorher */
  mp: number | null;
  /** Bemerkung zur Schmelztemperatur (z. B. „zersetzt sich ab 200 °C“) */
  mpNote?: Loc;
}

export const SUBSTANCES: Readonly<Record<SubstanceId, Substance>> = {
  fe: { id: 'fe', name: L('Eisen', 'Iron'), formula: 'Fe', color: 'grey', colorName: L('grau', 'grey'), phase: 's', shiny: true, magnetic: true, ductile: true, mp: 1538 },
  s: { id: 's', name: L('Schwefel', 'Sulfur'), formula: 'S', color: 'yellow', colorName: L('gelb', 'yellow'), phase: 's', shiny: false, magnetic: false, ductile: false, mp: 119 },
  fes: {
    id: 'fes',
    name: L('Eisensulfid', 'Iron sulfide'),
    formula: 'FeS',
    color: 'black',
    colorName: L('grauschwarz', 'grey-black'),
    phase: 's',
    shiny: false,
    magnetic: false,
    ductile: false,
    mp: 1194,
  },
  cu: { id: 'cu', name: L('Kupfer', 'Copper'), formula: 'Cu', color: 'copper', colorName: L('rotbraun', 'reddish brown'), phase: 's', shiny: true, magnetic: false, ductile: true, mp: 1085 },
  cu2s: {
    id: 'cu2s',
    name: L('Kupfersulfid', 'Copper sulfide'),
    formula: 'Cu_2S',
    color: 'blueblack',
    colorName: L('blauschwarz', 'blue-black'),
    phase: 's',
    shiny: false,
    magnetic: false,
    ductile: false,
    mp: 1130,
  },
  mg: { id: 'mg', name: L('Magnesium', 'Magnesium'), formula: 'Mg', color: 'silver', colorName: L('silbrig', 'silvery'), phase: 's', shiny: true, magnetic: false, ductile: true, mp: 650 },
  o2: { id: 'o2', name: L('Sauerstoff', 'Oxygen'), formula: 'O_2', color: 'none', colorName: L('farblos', 'colourless'), phase: 'g', shiny: false, magnetic: false, ductile: null, mp: -219 },
  mgo: {
    id: 'mgo',
    name: L('Magnesiumoxid', 'Magnesium oxide'),
    formula: 'MgO',
    color: 'white',
    colorName: L('weiß', 'white'),
    phase: 's',
    shiny: false,
    magnetic: false,
    ductile: false,
    mp: 2852,
  },
  ag2o: {
    id: 'ag2o',
    name: L('Silberoxid', 'Silver oxide'),
    formula: 'Ag_2O',
    color: 'brownblack',
    colorName: L('schwarzbraun', 'brownish black'),
    phase: 's',
    shiny: false,
    magnetic: false,
    ductile: false,
    mp: null,
    mpNote: L('zersetzt sich', 'decomposes'),
  },
  ag: { id: 'ag', name: L('Silber', 'Silver'), formula: 'Ag', color: 'silver', colorName: L('silberweiß', 'silvery white'), phase: 's', shiny: true, magnetic: false, ductile: true, mp: 962 },
  cuco3: {
    id: 'cuco3',
    name: L('Kupfercarbonat', 'Copper carbonate'),
    formula: 'CuCO_3',
    color: 'green',
    colorName: L('grün', 'green'),
    phase: 's',
    shiny: false,
    magnetic: false,
    ductile: false,
    mp: null,
    mpNote: L('zersetzt sich', 'decomposes'),
  },
  cuo: { id: 'cuo', name: L('Kupferoxid', 'Copper oxide'), formula: 'CuO', color: 'black', colorName: L('schwarz', 'black'), phase: 's', shiny: false, magnetic: false, ductile: false, mp: 1326 },
  co2: {
    id: 'co2',
    name: L('Kohlenstoffdioxid', 'Carbon dioxide'),
    formula: 'CO_2',
    color: 'none',
    colorName: L('farblos', 'colourless'),
    phase: 'g',
    shiny: false,
    magnetic: false,
    ductile: null,
    mp: null,
    mpNote: L('sublimiert', 'sublimes'),
  },
  sl: {
    id: 'sl',
    name: L('Schwefel (flüssig)', 'Sulfur (liquid)'),
    formula: 'S',
    color: 'amber',
    colorName: L('gelbbraun', 'yellow-brown'),
    phase: 'l',
    shiny: false,
    magnetic: false,
    ductile: null,
    mp: 119,
  },
};

/* ------------------------------------------------------------------ */
/* Vorgänge                                                            */
/* ------------------------------------------------------------------ */

export type ReactionId = 'fes' | 'cus' | 'mgo' | 'ago' | 'cuco' | 'smelt';
export const REACTION_IDS: readonly ReactionId[] = ['fes', 'cus', 'mgo', 'ago', 'cuco', 'smelt'];

export interface Reaction {
  id: ReactionId;
  name: Loc;
  /** Wortgleichung */
  word: Loc;
  /** Formelgleichung in `subText`-Schreibweise (Ausblick) */
  formula: string;
  reactants: SubstanceId[];
  products: SubstanceId[];
  /** chemische Reaktion (false = nur Aggregatzustandsänderung) */
  chemical: boolean;
  /** Reaktionsenthalpie in kJ je Formelumsatz wie unter `formula` geschrieben (Tabellenwert) */
  dH: number;
  /** Δ_rH bezogen auf 1 mol des Hauptprodukts (bzw. Edukts bei Zersetzungen) für das Energiediagramm */
  dHmol: number;
  /** Aktivierungsenergie in kJ/mol (Modellwert) */
  ea: number;
  /** Zündtemperatur bzw. Zersetzungs-/Schmelztemperatur in °C (Modellwert) */
  ignition: number;
  /**
   * Wärmetönung im Versuchsmodell: Temperaturänderung (°C), die ein voller
   * Umsatz ohne Verluste bewirken würde (+ exotherm, − endotherm).
   */
  heat: number;
  /** größte Geschwindigkeit (Anteil je s), begrenzt durch Wärmeleitung im Stoff */
  rMax: number;
  /** Heizleistung des Brenners an dieser Stelle (°C/s ohne Verluste) */
  power: number;
  /** Lichterscheinung */
  light: 'glow' | 'flash' | 'none';
  /** Gas, das entweicht */
  gas?: SubstanceId;
  /** Gerät: Reagenzglas oder Tiegelzange (Magnesiumband direkt in der Flamme) */
  holder: 'tube' | 'tongs';
  /** Atombilanz der Formelgleichung (Edukte = Produkte) */
  atoms: Record<string, number>;
  /** Hinweis zur Sicherheit */
  safety: Loc;
  /** höchste Temperatur im Versuch (z. B. Schwefel nur schwach erhitzen) */
  maxT?: number;
}

export const REACTIONS: Readonly<Record<ReactionId, Reaction>> = {
  fes: {
    id: 'fes',
    name: L('Eisen + Schwefel', 'Iron + sulfur'),
    word: L('Eisen + Schwefel → Eisensulfid', 'iron + sulfur → iron sulfide'),
    formula: 'Fe + S → FeS',
    reactants: ['fe', 's'],
    products: ['fes'],
    chemical: true,
    dH: -100,
    dHmol: -100,
    ea: 130,
    ignition: 450,
    heat: 900,
    rMax: 0.22,
    power: 90,
    light: 'glow',
    holder: 'tube',
    atoms: { Fe: 1, S: 1 },
    safety: L('Im Abzug arbeiten: Schwefeldämpfe und Schwefeldioxid reizen.', 'Work in a fume cupboard: sulfur vapour and sulfur dioxide are irritating.'),
  },
  cus: {
    id: 'cus',
    name: L('Kupfer + Schwefel', 'Copper + sulfur'),
    word: L('Kupfer + Schwefel → Kupfersulfid', 'copper + sulfur → copper sulfide'),
    formula: '2 Cu + S → Cu_2S',
    reactants: ['cu', 's'],
    products: ['cu2s'],
    chemical: true,
    dH: -80,
    dHmol: -80,
    ea: 110,
    ignition: 350,
    heat: 700,
    rMax: 0.28,
    power: 90,
    light: 'glow',
    holder: 'tube',
    atoms: { Cu: 2, S: 1 },
    safety: L('Im Abzug arbeiten: Schwefeldämpfe reizen.', 'Work in a fume cupboard: sulfur vapour is irritating.'),
  },
  mgo: {
    id: 'mgo',
    name: L('Magnesium verbrennen', 'Burning magnesium'),
    word: L('Magnesium + Sauerstoff → Magnesiumoxid', 'magnesium + oxygen → magnesium oxide'),
    formula: '2 Mg + O_2 → 2 MgO',
    reactants: ['mg', 'o2'],
    products: ['mgo'],
    chemical: true,
    dH: -1202,
    dHmol: -601,
    ea: 200,
    ignition: 620,
    heat: 2400,
    rMax: 0.3,
    power: 220,
    light: 'flash',
    holder: 'tongs',
    atoms: { Mg: 2, O: 2 },
    safety: L('Nicht direkt in die Flamme sehen (grelles Licht mit UV-Anteil).', 'Do not look straight into the flame (dazzling light with UV).'),
  },
  ago: {
    id: 'ago',
    name: L('Silberoxid zersetzen', 'Decomposing silver oxide'),
    word: L('Silberoxid → Silber + Sauerstoff', 'silver oxide → silver + oxygen'),
    formula: '2 Ag_2O → 4 Ag + O_2',
    reactants: ['ag2o'],
    products: ['ag', 'o2'],
    chemical: true,
    dH: 62,
    dHmol: 31,
    ea: 120,
    ignition: 250,
    heat: -260,
    rMax: 0.16,
    power: 90,
    light: 'none',
    gas: 'o2',
    holder: 'tube',
    atoms: { Ag: 4, O: 2 },
    safety: L('Silberverbindungen färben Haut und Kleidung; Schutzbrille.', 'Silver compounds stain skin and clothes; wear goggles.'),
  },
  cuco: {
    id: 'cuco',
    name: L('Kupfercarbonat zersetzen', 'Decomposing copper carbonate'),
    word: L('Kupfercarbonat → Kupferoxid + Kohlenstoffdioxid', 'copper carbonate → copper oxide + carbon dioxide'),
    formula: 'CuCO_3 → CuO + CO_2',
    reactants: ['cuco3'],
    products: ['cuo', 'co2'],
    chemical: true,
    dH: 47,
    dHmol: 47,
    ea: 150,
    ignition: 290,
    heat: -300,
    rMax: 0.16,
    power: 90,
    light: 'none',
    gas: 'co2',
    holder: 'tube',
    atoms: { Cu: 1, C: 1, O: 3 },
    safety: L('Schutzbrille; Reagenzglas schräg und von Personen weg halten.', 'Wear goggles; hold the test tube at an angle, pointing away from people.'),
  },
  smelt: {
    id: 'smelt',
    name: L('Schwefel schmelzen (Vergleich)', 'Melting sulfur (comparison)'),
    word: L('Schwefel (fest) → Schwefel (flüssig)', 'sulfur (solid) → sulfur (liquid)'),
    formula: 'S (s) → S (l)',
    reactants: ['s'],
    products: ['sl'],
    chemical: false,
    dH: 1.7,
    dHmol: 1.7,
    ea: 0,
    ignition: 119,
    heat: -360,
    maxT: 150,
    rMax: 0.2,
    power: 90,
    light: 'none',
    holder: 'tube',
    atoms: { S: 1 },
    safety: L('Nur schwach erhitzen; geschmolzener Schwefel kann sich entzünden.', 'Heat only gently; molten sulfur can catch fire.'),
  },
};

/** Gibt die Reaktion Wärme ab? (Schmelzen: nein) */
export const isExothermic = (r: Reaction): boolean => r.dH < 0;

/** Zahl der Atome je Element links und rechts der Formelgleichung (zur Prüfung der Daten). */
export function equationAtoms(formula: string): { left: Record<string, number>; right: Record<string, number> } {
  const [l, r] = formula.split('→').map((s) => s.trim()) as [string, string];
  const side = (s: string) => {
    const out: Record<string, number> = {};
    for (const term of s.split(' + ')) {
      const m = /^(\d+)?\s*(.+?)(\s*\([slg]\))?$/.exec(term.trim());
      if (!m) continue;
      const coeff = m[1] ? Number(m[1]) : 1;
      const f = m[2]!.replace(/_/g, '');
      const re = /([A-Z][a-z]?)(\d*)/g;
      let a: RegExpExecArray | null;
      while ((a = re.exec(f))) out[a[1]!] = (out[a[1]!] ?? 0) + coeff * (a[2] ? Number(a[2]) : 1);
    }
    return out;
  };
  return { left: side(l), right: side(r) };
}

/* ------------------------------------------------------------------ */
/* Versuchsmodell                                                      */
/* ------------------------------------------------------------------ */

/** Raumtemperatur in °C */
export const T_ROOM = 20;
/** Wärmeverlust an die Umgebung (1/s) */
export const LOSS = 0.08;
/** Geschwindigkeit an der Zündtemperatur (Anteil je s) */
export const R_IGNITION = 0.02;
/** Temperaturspanne, über die sich die Geschwindigkeit e-fach ändert (°C) */
export const R_WIDTH = 25;
/** Umsatz, ab dem die Reaktion als „läuft“ gilt (Zündung erkannt) */
export const IGNITED_RATE = 0.05;

export interface RunState {
  /** Zeit seit Start in s */
  t: number;
  /** Temperatur des Stoffs in °C */
  T: number;
  /** Umsatz 0 … 1 (beim Schmelzen: geschmolzener Anteil) */
  X: number;
  /** momentane Geschwindigkeit (Anteil je s) */
  rate: number;
  /** Zeitpunkt der Zündung (s) oder null */
  ignitedAt: number | null;
  /** höchste erreichte Temperatur */
  Tmax: number;
}

export function freshRun(): RunState {
  return { t: 0, T: T_ROOM, X: 0, rate: 0, ignitedAt: null, Tmax: T_ROOM };
}

/**
 * Geschwindigkeit der Reaktion bei T und Umsatz X (Anteil je s): exponentiell
 * mit der Temperatur, begrenzt durch `rMax`, gegen Ende linear auf null.
 */
export function reactionRate(r: Reaction, T: number, X: number): number {
  if (X >= 1) return 0;
  const k = Math.min(r.rMax, R_IGNITION * Math.exp((T - r.ignition) / R_WIDTH));
  return k * Math.min(1, (1 - X) / 0.08);
}

/**
 * Ein Zeitschritt des Versuchsmodells. `burner` = Brenner unter dem Glas.
 * Exotherm: Wärme aus der Reaktion hält die Temperatur über der Zündtemperatur,
 * die Reaktion läuft auch ohne Brenner weiter. Endotherm: Ohne Brenner kühlt der
 * Stoff ab und die Reaktion bleibt stehen.
 * Schmelzen (kein `chemical`): Beim Schmelzpunkt geht die Wärme ins Schmelzen;
 * beim Abkühlen wird der Schwefel wieder fest (umkehrbar).
 */
export function stepRun(r: Reaction, s: RunState, burner: boolean, dt: number): RunState {
  const steps = Math.max(1, Math.ceil(dt / 0.01));
  const h = dt / steps;
  let { T, X, rate, ignitedAt, Tmax } = s;
  let t = s.t;
  for (let i = 0; i < steps; i++) {
    t += h;
    const heatIn = (burner ? r.power : 0) - LOSS * (T - T_ROOM);
    if (!r.chemical) {
      // Schmelzwärme: Pufferzone am Schmelzpunkt (latent ≙ |heat| °C)
      const latent = Math.abs(r.heat);
      if (T >= r.ignition && heatIn > 0 && X < 1) {
        X = Math.min(1, X + (heatIn * h) / latent);
        T = r.ignition;
        rate = heatIn / latent;
      } else if (T <= r.ignition && heatIn < 0 && X > 0) {
        X = Math.max(0, X + (heatIn * h) / latent);
        T = r.ignition;
        rate = heatIn / latent;
      } else {
        T += heatIn * h;
        rate = 0;
      }
      // „Zündung“ beim Schmelzen: der erste Tropfen
      if (ignitedAt === null && X > 0) ignitedAt = t;
    } else {
      rate = reactionRate(r, T, X);
      X = Math.min(1, X + rate * h);
      T += (heatIn + r.heat * rate) * h;
      if (ignitedAt === null && rate >= IGNITED_RATE) ignitedAt = t;
    }
    T = Math.max(T_ROOM - 1e-9, Math.min(r.maxT ?? Infinity, T));
    Tmax = Math.max(Tmax, T);
  }
  return { t, T, X, rate, ignitedAt, Tmax };
}

/** Simuliert einen ganzen Versuch: Brenner an, nach der Zündung (+ `delay` s) optional weg. */
export function simulateRun(r: Reaction, o: { removeAfterIgnition: boolean; delay?: number; duration?: number; dt?: number }): RunState[] {
  const dt = o.dt ?? 0.05;
  const out: RunState[] = [];
  let s = freshRun();
  const end = o.duration ?? 40;
  while (s.t < end) {
    const removed = o.removeAfterIgnition && s.ignitedAt !== null && s.t >= s.ignitedAt + (o.delay ?? 0);
    s = stepRun(r, s, !removed, dt);
    out.push(s);
  }
  return out;
}

/** Endumsatz eines Versuchs, bei dem der Brenner nach der Zündung weggenommen wird */
export function finalConversionWithoutBurner(r: Reaction, delay = 0.5): number {
  const run = simulateRun(r, { removeAfterIgnition: true, delay, duration: 60 });
  return run[run.length - 1]!.X;
}

/** Glühfarbe-Stärke 0 … 1 aus der Temperatur (Rotglut ab ≈ 525 °C) */
export function glowStrength(T: number): number {
  return Math.max(0, Math.min(1, (T - 525) / 500));
}

/* ------------------------------------------------------------------ */
/* Eigenschaften vergleichen                                           */
/* ------------------------------------------------------------------ */

export type PropertyKey = 'color' | 'shiny' | 'magnetic' | 'ductile' | 'phase' | 'mp';
export const PROPERTY_KEYS: readonly PropertyKey[] = ['color', 'phase', 'shiny', 'magnetic', 'ductile', 'mp'];

export const PROPERTY_NAMES: Readonly<Record<PropertyKey, Loc>> = {
  color: L('Farbe', 'Colour'),
  phase: L('Zustand', 'State'),
  shiny: L('Glanz', 'Lustre'),
  magnetic: L('magnetisch', 'magnetic'),
  ductile: L('verformbar', 'malleable'),
  mp: L('schmilzt bei', 'melts at'),
};

const PHASE_NAMES: Readonly<Record<Phase, Loc>> = { s: L('fest', 'solid'), l: L('flüssig', 'liquid'), g: L('gasförmig', 'gas') };

/** Eigenschaft eines Stoffs als Text (mit deutschem Minus und Dezimalkomma) */
export function propertyText(id: SubstanceId, key: PropertyKey): Loc {
  const s = SUBSTANCES[id];
  const yesNo = (b: boolean | null): Loc => (b === null ? L('–', '–') : b ? L('ja', 'yes') : L('nein', 'no'));
  switch (key) {
    case 'color':
      return s.colorName;
    case 'phase':
      return PHASE_NAMES[s.phase];
    case 'shiny':
      return s.shiny ? L('metallisch', 'metallic') : L('matt', 'dull');
    case 'magnetic':
      return yesNo(s.magnetic);
    case 'ductile':
      return s.ductile === null ? L('–', '–') : s.ductile ? L('verformbar', 'malleable') : L('spröde', 'brittle');
    case 'mp': {
      if (s.mp === null) return s.mpNote ?? L('–', '–');
      const v = String(s.mp).replace('-', '−');
      return L(`${v.replace('.', ',')} °C`, `${v} °C`);
    }
  }
}

/**
 * Welche Eigenschaften unterscheiden sich zwischen Edukten und Produkten?
 * Verglichen wird jeweils das erste feste Produkt mit jedem Edukt.
 */
export function changedProperties(r: Reaction): PropertyKey[] {
  const prod = r.products[0]!;
  return PROPERTY_KEYS.filter((k) => r.reactants.every((e) => propertyText(e, k).de !== propertyText(prod, k).de));
}

/** Anteil eines Gemischs, den der Magnet herauszieht (nur unumgesetztes Eisen) */
export function magnetPull(r: Reaction, X: number): number {
  const magneticReactant = r.reactants.some((e) => SUBSTANCES[e].magnetic);
  const magneticProduct = r.products.some((e) => SUBSTANCES[e].magnetic);
  return (magneticReactant ? 1 - X : 0) + (magneticProduct ? X : 0);
}

/* ------------------------------------------------------------------ */
/* Teilchenbilder                                                      */
/* ------------------------------------------------------------------ */

export interface ParticleAtom {
  el: string;
  /** Startlage (Edukte), Einheitsquadrat-ähnliche Koordinaten 0 … 1 */
  x0: number;
  y0: number;
  /** Endlage (Produkte) */
  x1: number;
  y1: number;
}

export interface ParticleScene {
  atoms: ParticleAtom[];
  /** Bindungen (Atomindizes) in den Edukten bzw. Produkten */
  bonds0: [number, number][];
  bonds1: [number, number][];
  /** Beschriftung der Gruppen vorher/nachher (Mitte, Text) */
  labels0: { x: number; y: number; text: Loc }[];
  labels1: { x: number; y: number; text: Loc }[];
}

/** Abstand zwischen Gitterplätzen */
const GRID = 0.1;

/** Punkte eines Gitters mit `cols` × `rows` um (cx, cy) */
function gridPoints(cx: number, cy: number, cols: number, rows: number, d = GRID): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) out.push({ x: cx + (i - (cols - 1) / 2) * d, y: cy + (j - (rows - 1) / 2) * d });
  return out;
}

/** Ring aus n Atomen (z. B. S₈), leicht gewellt dargestellt */
function ringPoints(cx: number, cy: number, n: number, rad: number, rot = 0): { x: number; y: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const a = rot + (i / n) * Math.PI * 2;
    const rr = rad * (i % 2 === 0 ? 1 : 0.86);
    return { x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr * 0.8 };
  });
}

/** Kleiner deterministischer Zufall für die ungeordnete Flüssigkeit */
function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const ringBonds = (start: number, n: number): [number, number][] => Array.from({ length: n }, (_, i) => [start + i, start + ((i + 1) % n)] as [number, number]);

/** Ordnet Elementsymbole eines Musters auf Gitterplätze; gibt je Element die Plätze zurück */
function patternSlots(points: { x: number; y: number }[], pattern: string[]): Record<string, { x: number; y: number }[]> {
  const out: Record<string, { x: number; y: number }[]> = {};
  points.forEach((p, i) => {
    const el = pattern[i % pattern.length]!;
    (out[el] ??= []).push(p);
  });
  return out;
}

/** Schachbrett-Muster AB/BA für ein Gitter mit `cols` Spalten */
function checker(cols: number, rows: number, a: string, b: string): string[] {
  const out: string[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) out.push((i + j) % 2 === 0 ? a : b);
  return out;
}

export function particleScene(id: ReactionId): ParticleScene {
  const atoms: ParticleAtom[] = [];
  const bonds0: [number, number][] = [];
  const bonds1: [number, number][] = [];
  const add = (el: string, a: { x: number; y: number }, b: { x: number; y: number }) => atoms.push({ el, x0: a.x, y0: a.y, x1: b.x, y1: b.y }) - 1;
  switch (id) {
    case 'fes': {
      const fe0 = gridPoints(0.25, 0.5, 4, 2);
      const s0 = ringPoints(0.72, 0.5, 8, 0.13);
      const slots = patternSlots(gridPoints(0.5, 0.5, 4, 4), checker(4, 4, 'Fe', 'S'));
      fe0.forEach((p, i) => add('Fe', p, slots.Fe![i]!));
      const s = atoms.length;
      s0.forEach((p, i) => add('S', p, slots.S![i]!));
      bonds0.push(...ringBonds(s, 8));
      return {
        atoms,
        bonds0,
        bonds1,
        labels0: [
          { x: 0.25, y: 0.3, text: L('Eisen (Metallgitter)', 'Iron (metal lattice)') },
          { x: 0.72, y: 0.3, text: L('Schwefel (S₈-Ring)', 'Sulfur (S₈ ring)') },
        ],
        labels1: [{ x: 0.5, y: 0.2, text: L('Eisensulfid (Gitter aus Fe und S)', 'Iron sulfide (lattice of Fe and S)') }],
      };
    }
    case 'cus': {
      const cu0 = gridPoints(0.24, 0.5, 4, 4);
      const s0 = ringPoints(0.76, 0.5, 8, 0.13);
      const slots = patternSlots(gridPoints(0.5, 0.5, 6, 4), ['Cu', 'S', 'Cu', 'Cu', 'S', 'Cu']);
      cu0.forEach((p, i) => add('Cu', p, slots.Cu![i]!));
      const s = atoms.length;
      s0.forEach((p, i) => add('S', p, slots.S![i]!));
      bonds0.push(...ringBonds(s, 8));
      return {
        atoms,
        bonds0,
        bonds1,
        labels0: [
          { x: 0.24, y: 0.25, text: L('Kupfer (Metallgitter)', 'Copper (metal lattice)') },
          { x: 0.76, y: 0.3, text: L('Schwefel (S₈-Ring)', 'Sulfur (S₈ ring)') },
        ],
        labels1: [{ x: 0.5, y: 0.25, text: L('Kupfersulfid Cu₂S: zwei Cu je S', 'Copper sulfide Cu₂S: two Cu per S') }],
      };
    }
    case 'mgo': {
      const mg0 = gridPoints(0.26, 0.55, 3, 2);
      const slots = patternSlots(gridPoints(0.5, 0.55, 4, 3), checker(4, 3, 'Mg', 'O'));
      mg0.forEach((p, i) => add('Mg', p, slots.Mg![i]!));
      // drei O₂-Moleküle in der Luft rechts oben
      [
        { x: 0.66, y: 0.32 },
        { x: 0.8, y: 0.48 },
        { x: 0.68, y: 0.66 },
      ].forEach((c, k) => {
        const a = add('O', { x: c.x - 0.033, y: c.y }, slots.O![2 * k]!);
        const b = add('O', { x: c.x + 0.033, y: c.y }, slots.O![2 * k + 1]!);
        bonds0.push([a, b]);
      });
      return {
        atoms,
        bonds0,
        bonds1,
        labels0: [
          { x: 0.26, y: 0.38, text: L('Magnesium', 'Magnesium') },
          { x: 0.74, y: 0.18, text: L('Sauerstoff O₂ (aus der Luft)', 'Oxygen O₂ (from air)') },
        ],
        labels1: [{ x: 0.5, y: 0.36, text: L('Magnesiumoxid (Gitter aus Mg und O)', 'Magnesium oxide (lattice of Mg and O)') }],
      };
    }
    case 'ago': {
      // Silberoxid: Reihen Ag O Ag (4 Reihen) → 8 Ag als Gitter unten, 2 O₂ steigen auf
      const pts = gridPoints(0.5, 0.58, 3, 4);
      const slots0 = patternSlots(pts, ['Ag', 'O', 'Ag']);
      const ag1 = gridPoints(0.5, 0.68, 4, 2);
      slots0.Ag!.forEach((p, i) => add('Ag', p, ag1[i]!));
      const gas = [
        { x: 0.3, y: 0.2 },
        { x: 0.7, y: 0.16 },
      ];
      const o = slots0.O!.map((p, i) => {
        const c = gas[Math.floor(i / 2)]!;
        return add('O', p, { x: c.x + (i % 2 === 0 ? -0.033 : 0.033), y: c.y });
      });
      bonds1.push([o[0]!, o[1]!], [o[2]!, o[3]!]);
      return {
        atoms,
        bonds0,
        bonds1,
        labels0: [{ x: 0.5, y: 0.37, text: L('Silberoxid (Gitter aus Ag und O)', 'Silver oxide (lattice of Ag and O)') }],
        labels1: [
          { x: 0.5, y: 0.53, text: L('Silber (Metallgitter)', 'Silver (metal lattice)') },
          { x: 0.5, y: 0.08, text: L('Sauerstoff O₂ entweicht', 'Oxygen O₂ escapes') },
        ],
      };
    }
    case 'cuco': {
      // vier Formeleinheiten CuCO₃ nebeneinander
      const cuo = patternSlots(gridPoints(0.5, 0.7, 4, 2), checker(4, 2, 'Cu', 'O'));
      const gasC = [
        { x: 0.2, y: 0.22 },
        { x: 0.42, y: 0.14 },
        { x: 0.62, y: 0.24 },
        { x: 0.82, y: 0.15 },
      ];
      for (let k = 0; k < 4; k++) {
        const cx = 0.185 + k * 0.21;
        const cy = 0.55;
        add('Cu', { x: cx - 0.075, y: cy - 0.02 }, cuo.Cu![k]!);
        const c = add('C', { x: cx + 0.045, y: cy }, gasC[k]!);
        // drei O um das C (120°): eines wandert ins Kupferoxid, zwei bleiben am C (CO₂)
        const oA = add('O', { x: cx + 0.045, y: cy - 0.07 }, cuo.O![k]!);
        const oB = add('O', { x: cx - 0.016, y: cy + 0.035 }, { x: gasC[k]!.x - 0.06, y: gasC[k]!.y });
        const oC = add('O', { x: cx + 0.106, y: cy + 0.035 }, { x: gasC[k]!.x + 0.06, y: gasC[k]!.y });
        bonds0.push([c, oA], [c, oB], [c, oC]);
        bonds1.push([c, oB], [c, oC]);
      }
      return {
        atoms,
        bonds0,
        bonds1,
        labels0: [{ x: 0.5, y: 0.38, text: L('Kupfercarbonat: Cu und CO₃-Gruppen', 'Copper carbonate: Cu and CO₃ groups') }],
        labels1: [
          { x: 0.5, y: 0.55, text: L('Kupferoxid (Gitter aus Cu und O)', 'Copper oxide (lattice of Cu and O)') },
          { x: 0.5, y: 0.07, text: L('Kohlenstoffdioxid CO₂ entweicht', 'Carbon dioxide CO₂ escapes') },
        ],
      };
    }
    case 'smelt': {
      // zwei S₈-Ringe: geordnet nebeneinander → verschoben und gedreht (Flüssigkeit)
      const rnd = lcg(11);
      const centres0 = [
        { x: 0.36, y: 0.5 },
        { x: 0.64, y: 0.5 },
      ];
      const centres1 = [
        { x: 0.3 + rnd() * 0.06, y: 0.62 + rnd() * 0.06 },
        { x: 0.62 + rnd() * 0.06, y: 0.42 + rnd() * 0.06 },
      ];
      centres0.forEach((c0, k) => {
        const c1 = centres1[k]!;
        const p0 = ringPoints(c0.x, c0.y, 8, 0.11, 0);
        const p1 = ringPoints(c1.x, c1.y, 8, 0.11, 0.9 + k * 1.7);
        const start = atoms.length;
        p0.forEach((p, i) => add('S', p, p1[i]!));
        bonds0.push(...ringBonds(start, 8));
        bonds1.push(...ringBonds(start, 8));
      });
      return {
        atoms,
        bonds0,
        bonds1,
        labels0: [{ x: 0.5, y: 0.3, text: L('fester Schwefel: S₈-Ringe geordnet', 'solid sulfur: S₈ rings ordered') }],
        labels1: [{ x: 0.5, y: 0.22, text: L('flüssig: dieselben S₈-Ringe, ungeordnet', 'liquid: the same S₈ rings, disordered') }],
      };
    }
  }
}

/** Zählt die Atome je Element (gleich vor und nach der Umgruppierung). */
export function countAtoms(scene: ParticleScene): Record<string, number> {
  const out: Record<string, number> = {};
  for (const a of scene.atoms) out[a.el] = (out[a.el] ?? 0) + 1;
  return out;
}

/** Sanfter Übergang 0 … 1 */
export const ease = (u: number): number => {
  const x = Math.max(0, Math.min(1, u));
  return x * x * (3 - 2 * x);
};

/**
 * Lage eines Atoms beim Fortschritt p: Bis 0,25 schwingt es nur (Erwärmen),
 * 0,25 … 0,85 Umgruppierung, danach Endlage.
 */
export function atomAt(a: ParticleAtom, p: number): { x: number; y: number } {
  const u = ease((p - 0.25) / 0.6);
  return { x: a.x0 + (a.x1 - a.x0) * u, y: a.y0 + (a.y1 - a.y0) * u };
}

/** Deckkraft der Edukt- bzw. Produktbindungen beim Fortschritt p */
export function bondAlpha(p: number): { before: number; after: number } {
  return { before: 1 - ease((p - 0.25) / 0.2), after: ease((p - 0.65) / 0.2) };
}

/* ------------------------------------------------------------------ */
/* Energiediagramm und Anstoß                                          */
/* ------------------------------------------------------------------ */

/** Stufen des Energiediagramms (Edukte bei 0). Schmelzen: ohne Berg (nur zwei Zustände). */
export function energyStages(r: Reaction): { kind: 'state' | 'ts'; energy: number }[] {
  if (!r.chemical) return [
    { kind: 'state', energy: 0 },
    { kind: 'ts', energy: r.dHmol + 0.5 },
    { kind: 'state', energy: r.dHmol },
  ];
  return [
    { kind: 'state', energy: 0 },
    { kind: 'ts', energy: r.ea },
    { kind: 'state', energy: r.dHmol },
  ];
}

/** Aktivierungsenergie der Rückreaktion */
export const reverseEa = (ea: number, dH: number): number => ea - dH;

/** Reicht der Anstoß (zugeführte Energie je mol, Modell) für den Berg? */
export const pushSucceeds = (r: Reaction, push: number): boolean => !r.chemical || push >= r.ea;

/* ------------------------------------------------------------------ */
/* Alltagsvorgänge                                                     */
/* ------------------------------------------------------------------ */

export type ProcessIcon = 'candle' | 'ice' | 'sugar' | 'rust' | 'toast' | 'steam' | 'egg' | 'fizz' | 'bulb' | 'salt' | 'milk' | 'butter';

export interface Process {
  id: ProcessIcon;
  name: Loc;
  chemical: boolean;
  /** Was ist danach da? */
  after: Loc;
  /** Energie: was beobachtet man? */
  energy: Loc;
  /** Erklärung nach dem Kriterium „neuer Stoff“ */
  why: Loc;
}

export const PROCESSES: readonly Process[] = [
  {
    id: 'candle',
    name: L('Eine Kerze brennt', 'A candle burns'),
    chemical: true,
    after: L('Kohlenstoffdioxid und Wasser(dampf), Ruß', 'carbon dioxide and water (vapour), soot'),
    energy: L('Wärme und Licht werden abgegeben', 'heat and light are given off'),
    why: L('Das Wachs verbrennt mit Sauerstoff zu neuen Stoffen. (Dass Wachs auch schmilzt, ist dagegen keine Reaktion.)', 'The wax burns with oxygen to form new substances. (The wax also melting is not a reaction.)'),
  },
  {
    id: 'ice',
    name: L('Eis schmilzt', 'Ice melts'),
    chemical: false,
    after: L('flüssiges Wasser – derselbe Stoff', 'liquid water – the same substance'),
    energy: L('Wärme wird aufgenommen', 'heat is taken in'),
    why: L('Nur der Aggregatzustand ändert sich. Beim Abkühlen entsteht wieder Eis.', 'Only the state changes. Cooling turns it back into ice.'),
  },
  {
    id: 'sugar',
    name: L('Zucker löst sich im Tee', 'Sugar dissolves in tea'),
    chemical: false,
    after: L('Zuckerlösung: Zucker und Wasser', 'sugar solution: sugar and water'),
    energy: L('kaum spürbar', 'hardly noticeable'),
    why: L('Der Zucker ist noch da (süß), er verteilt sich nur. Eindampfen gibt ihn zurück.', 'The sugar is still there (sweet), it only spreads out. Evaporating gives it back.'),
  },
  {
    id: 'rust',
    name: L('Ein Eisennagel rostet', 'An iron nail rusts'),
    chemical: true,
    after: L('Rost: rotbraun, bröselig, nicht mehr magnetisch', 'rust: reddish brown, crumbly, no longer magnetic'),
    energy: L('Wärme wird abgegeben – aber sehr langsam', 'heat is given off – but very slowly'),
    why: L('Rost hat ganz andere Eigenschaften als Eisen: ein neuer Stoff.', 'Rust has completely different properties from iron: a new substance.'),
  },
  {
    id: 'toast',
    name: L('Brot wird im Toaster braun', 'Bread browns in the toaster'),
    chemical: true,
    after: L('braune, duftende Röststoffe', 'brown, fragrant roast compounds'),
    energy: L('Wärme muss dauernd zugeführt werden', 'heat must be supplied all the time'),
    why: L('Neue Stoffe mit neuer Farbe und neuem Geruch; Abkühlen macht das Brot nicht wieder weiß.', 'New substances with a new colour and smell; cooling does not make the bread white again.'),
  },
  {
    id: 'steam',
    name: L('Wasser verdampft', 'Water evaporates'),
    chemical: false,
    after: L('Wasserdampf – derselbe Stoff', 'water vapour – the same substance'),
    energy: L('Wärme wird aufgenommen', 'heat is taken in'),
    why: L('Der Dampf kondensiert an einer kalten Scheibe wieder zu Wasser.', 'The vapour condenses back into water on a cold window.'),
  },
  {
    id: 'egg',
    name: L('Ein Ei wird hart gekocht', 'An egg is hard-boiled'),
    chemical: true,
    after: L('festes, weißes Eiweiß', 'solid, white egg white'),
    energy: L('Wärme muss zugeführt werden', 'heat must be supplied'),
    why: L('Das Eiweiß verändert sich dauerhaft (es wird nicht wieder flüssig und klar).', 'The egg white changes for good (it does not become liquid and clear again).'),
  },
  {
    id: 'fizz',
    name: L('Brausetablette in Wasser', 'Fizzy tablet in water'),
    chemical: true,
    after: L('Gasbläschen (Kohlenstoffdioxid)', 'gas bubbles (carbon dioxide)'),
    energy: L('das Wasser wird etwas kühler', 'the water gets slightly cooler'),
    why: L('Ein Gas entsteht, das vorher nicht da war: ein neuer Stoff.', 'A gas forms that was not there before: a new substance.'),
  },
  {
    id: 'bulb',
    name: L('Glühdraht einer Lampe leuchtet', 'A lamp filament glows'),
    chemical: false,
    after: L('derselbe Draht (Wolfram)', 'the same wire (tungsten)'),
    energy: L('Licht und Wärme werden abgegeben', 'light and heat are given off'),
    why: L('Licht und Wärme allein beweisen keine Reaktion: Der Draht bleibt derselbe Stoff, die Energie kommt aus dem Strom.', 'Light and heat alone prove no reaction: the wire stays the same substance, the energy comes from the current.'),
  },
  {
    id: 'salt',
    name: L('Kochsalz löst sich in Wasser', 'Table salt dissolves in water'),
    chemical: false,
    after: L('Salzlösung: schmeckt salzig', 'salt solution: tastes salty'),
    energy: L('kaum spürbar', 'hardly noticeable'),
    why: L('Beim Eindampfen bleibt das Salz zurück: kein neuer Stoff.', 'Evaporating leaves the salt behind: no new substance.'),
  },
  {
    id: 'milk',
    name: L('Milch wird sauer', 'Milk turns sour'),
    chemical: true,
    after: L('saure, flockige Milch', 'sour, curdled milk'),
    energy: L('kaum spürbar', 'hardly noticeable'),
    why: L('Bakterien bilden Milchsäure, ein neuer Stoff mit neuem Geschmack.', 'Bacteria form lactic acid, a new substance with a new taste.'),
  },
  {
    id: 'butter',
    name: L('Butter schmilzt in der Pfanne', 'Butter melts in the pan'),
    chemical: false,
    after: L('flüssige Butter – im Kühlschrank wieder fest', 'liquid butter – solid again in the fridge'),
    energy: L('Wärme wird aufgenommen', 'heat is taken in'),
    why: L('Nur der Zustand ändert sich. (Wird sie braun und riecht anders, beginnt eine Reaktion.)', 'Only the state changes. (If it turns brown and smells different, a reaction begins.)'),
  },
];

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export const TASK_KINDS = ['merkmal', 'classify', 'exoendo', 'magnet', 'atoms', 'predict', 'dh', 'reverse', 'push', 'mass', 'count', 'why'] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export interface ReactionTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  /** relative Toleranz für Zahlen */
  tol: number;
  unit?: string;
  solution: Loc;
  /** Vorhersage-Aufgabe (erst vermuten, dann im Versuch prüfen) */
  predict?: boolean;
}

function rng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong.slice(0, 3)];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

export function numText(x: number, d: number): Loc {
  const s = x.toFixed(d);
  return { de: s.replace('.', ',').replace('-', '−'), en: s.replace('-', '−') };
}

const pickOf = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;

/** Gleichungen für die Zählaufgabe: Formel, Element, Zahl der Atome auf jeder Seite */
const COUNT_EQUATIONS: readonly { formula: string; el: string; n: number; name: Loc }[] = [
  { formula: '2 Mg + O_2 → 2 MgO', el: 'O', n: 2, name: L('Sauerstoff-Atome', 'oxygen atoms') },
  { formula: '2 Cu + S → Cu_2S', el: 'Cu', n: 2, name: L('Kupfer-Atome', 'copper atoms') },
  { formula: '2 Ag_2O → 4 Ag + O_2', el: 'Ag', n: 4, name: L('Silber-Atome', 'silver atoms') },
  { formula: 'CuCO_3 → CuO + CO_2', el: 'O', n: 3, name: L('Sauerstoff-Atome', 'oxygen atoms') },
  { formula: 'C + O_2 → CO_2', el: 'O', n: 2, name: L('Sauerstoff-Atome', 'oxygen atoms') },
  { formula: '2 H_2 + O_2 → 2 H_2O', el: 'H', n: 4, name: L('Wasserstoff-Atome', 'hydrogen atoms') },
];

export function makeTask(n: number): ReactionTask {
  const idx = Math.max(1, Math.round(n)) - 1;
  const kind = TASK_KINDS[idx % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 211);
  const level: 1 | 2 = TASK_KINDS.indexOf(kind) < 6 ? 1 : 2;
  switch (kind) {
    case 'merkmal': {
      const s = shuffle(r, L('Es entsteht ein neuer Stoff mit neuen Eigenschaften.', 'A new substance with new properties forms.'), [
        L('Die Farbe ändert sich.', 'The colour changes.'),
        L('Es wird warm oder es leuchtet.', 'It gets warm or it glows.'),
        L('Der Stoff wird flüssig.', 'The substance becomes liquid.'),
      ]);
      return {
        kind,
        level,
        text: L('Woran erkennt man sicher, dass eine chemische Reaktion abgelaufen ist?', 'How can you be sure that a chemical reaction has taken place?'),
        ...s,
        tol: 0,
        solution: L(
          'Nur ein neuer Stoff ist ein sicheres Merkmal. Farbe, Wärme und Licht ändern sich auch beim Schmelzen von Schwefel oder bei einer Glühlampe – ohne neuen Stoff.',
          'Only a new substance is a sure sign. Colour, heat and light also change when sulfur melts or a light bulb glows – without a new substance.',
        ),
      };
    }
    case 'classify': {
      const pr = pickOf(r, PROCESSES);
      return {
        kind,
        level,
        text: L(`„${pr.name.de}“ – ist das eine chemische Reaktion?`, `“${pr.name.en}” – is this a chemical reaction?`),
        choices: [L('ja, chemische Reaktion', 'yes, a chemical reaction'), L('nein, kein neuer Stoff', 'no, no new substance')],
        answer: pr.chemical ? 1 : 2,
        tol: 0,
        solution: L(`${pr.chemical ? 'Ja' : 'Nein'}: ${pr.why.de}`, `${pr.chemical ? 'Yes' : 'No'}: ${pr.why.en}`),
      };
    }
    case 'exoendo': {
      const rid = pickOf(r, ['fes', 'cus', 'mgo', 'ago', 'cuco'] as const);
      const rx = REACTIONS[rid];
      const exo = isExothermic(rx);
      const obs = exo
        ? L('glüht weiter, bis alles umgesetzt ist', 'keeps glowing until everything has reacted')
        : L('hört sofort auf, sobald der Brenner weg ist', 'stops as soon as the burner is removed');
      return {
        kind,
        level,
        text: L(`Versuch „${rx.name.de}“: Die Reaktion ${obs.de}. Ist sie exotherm oder endotherm?`, `Experiment “${rx.name.en}”: the reaction ${obs.en}. Is it exothermic or endothermic?`),
        choices: [L('exotherm (gibt Wärme ab)', 'exothermic (gives off heat)'), L('endotherm (braucht dauernd Wärme)', 'endothermic (needs heat all the time)')],
        answer: exo ? 1 : 2,
        tol: 0,
        solution: exo
          ? L('Exotherm: Die freiwerdende Wärme hält die Reaktion am Laufen.', 'Exothermic: the heat released keeps the reaction going.')
          : L('Endotherm: Ohne Wärme von außen bleibt die Reaktion stehen.', 'Endothermic: without heat from outside the reaction stops.'),
      };
    }
    case 'magnet': {
      const s = shuffle(r, L('Ein neuer Stoff ist entstanden, der nicht magnetisch ist.', 'A new substance has formed that is not magnetic.'), [
        L('Das Eisen ist verdampft.', 'The iron has evaporated.'),
        L('Der Schwefel verdeckt das Eisen nur.', 'The sulfur only covers the iron.'),
        L('Der Magnet ist durch die Hitze schwächer geworden.', 'The heat has made the magnet weaker.'),
      ]);
      return {
        kind,
        level,
        text: L(
          'Aus dem Gemisch von Eisen und Schwefel zieht ein Magnet die Eisenspäne heraus. Nach dem Erhitzen zieht er nichts mehr heraus. Warum?',
          'A magnet pulls the iron filings out of a mixture of iron and sulfur. After heating, it pulls nothing out. Why?',
        ),
        ...s,
        tol: 0,
        solution: L(
          'Eisensulfid ist ein neuer Stoff mit eigenen Eigenschaften – ein Gemisch ließe sich mit dem Magneten trennen, eine Verbindung nicht.',
          'Iron sulfide is a new substance with its own properties – a mixture could be separated with a magnet, a compound cannot.',
        ),
      };
    }
    case 'atoms': {
      const nFe = pickOf(r, [6, 8, 10, 12, 15, 20]);
      return {
        kind,
        level,
        text: L(
          `Im Teilchenbild liegen vor der Reaktion ${nFe} Eisen-Atome und ${nFe} Schwefel-Atome. Wie viele Eisen-Atome enthält das Eisensulfid danach?`,
          `In the particle picture there are ${nFe} iron atoms and ${nFe} sulfur atoms before the reaction. How many iron atoms does the iron sulfide contain afterwards?`,
        ),
        answer: nFe,
        tol: 0,
        solution: L(
          `${nFe}. Bei einer Reaktion verschwinden keine Atome und es entstehen keine neuen – sie ordnen sich nur neu an.`,
          `${nFe}. In a reaction no atoms disappear and none are created – they are only rearranged.`,
        ),
      };
    }
    case 'predict': {
      const rid = pickOf(r, ['fes', 'ago', 'cus', 'cuco'] as const);
      const rx = REACTIONS[rid];
      const exo = isExothermic(rx);
      return {
        kind,
        level,
        predict: true,
        text: L(
          `Vermute zuerst: Beim Versuch „${rx.name.de}“ nimmst du den Brenner weg, sobald die Reaktion begonnen hat. Was passiert? Prüfe danach in der Ansicht „Versuch“.`,
          `Predict first: in the experiment “${rx.name.en}” you take the burner away as soon as the reaction has started. What happens? Then check in the “Experiment” view.`,
        ),
        choices: [L('Die Reaktion läuft von selbst weiter.', 'The reaction keeps going by itself.'), L('Die Reaktion hört auf.', 'The reaction stops.')],
        answer: exo ? 1 : 2,
        tol: 0,
        solution: exo
          ? L(`Sie läuft weiter: Die Reaktion ist exotherm (Δ_rH < 0) und liefert die Wärme für den Anstoß selbst.`, `It keeps going: the reaction is exothermic (Δ_rH < 0) and supplies the heat for the push itself.`)
          : L(`Sie hört auf: Die Zersetzung ist endotherm (Δ_rH > 0) und braucht dauernd Wärme von außen.`, `It stops: the decomposition is endothermic (Δ_rH > 0) and needs heat from outside all the time.`),
      };
    }
    case 'dh': {
      const e1 = pickOf(r, [20, 40, 60, 80]);
      const exo = r() < 0.6;
      const d = pickOf(r, [30, 50, 70, 90, 120]);
      const e2 = exo ? e1 - d : e1 + d;
      const ea = Math.max(e1, e2) + pickOf(r, [40, 60, 80]);
      return {
        kind,
        level,
        text: L(
          `Im Energiediagramm liegen die Edukte bei ${e1} kJ/mol, der Gipfel bei ${ea} kJ/mol und die Produkte bei ${numText(e2, 0).de} kJ/mol. Wie groß ist Δ_rH (mit Vorzeichen)?`,
          `In the energy diagram the reactants are at ${e1} kJ/mol, the peak at ${ea} kJ/mol and the products at ${numText(e2, 0).en} kJ/mol. What is Δ_rH (with sign)?`,
        ),
        answer: e2 - e1,
        tol: 0,
        unit: 'kJ/mol',
        solution: L(
          `Δ_rH = E(Produkte) − E(Edukte) = ${numText(e2, 0).de} − ${e1} = ${numText(e2 - e1, 0).de} kJ/mol (${exo ? 'exotherm' : 'endotherm'}). Der Gipfel spielt dafür keine Rolle.`,
          `Δ_rH = E(products) − E(reactants) = ${numText(e2, 0).en} − ${e1} = ${numText(e2 - e1, 0).en} kJ/mol (${exo ? 'exothermic' : 'endothermic'}). The peak plays no part in this.`,
        ),
      };
    }
    case 'reverse': {
      const ea = pickOf(r, [80, 100, 120, 150]);
      const dH = pickOf(r, [-100, -60, -40, 30, 50]);
      const rev = reverseEa(ea, dH);
      return {
        kind,
        level,
        text: L(
          `Eine Reaktion hat E_A = ${ea} kJ/mol und Δ_rH = ${numText(dH, 0).de} kJ/mol. Wie groß ist die Aktivierungsenergie der Rückreaktion?`,
          `A reaction has E_A = ${ea} kJ/mol and Δ_rH = ${numText(dH, 0).en} kJ/mol. What is the activation energy of the reverse reaction?`,
        ),
        answer: rev,
        tol: 0,
        unit: 'kJ/mol',
        solution: L(
          `Von den Produkten aus ist der Berg E_A − Δ_rH = ${ea} − (${numText(dH, 0).de}) = ${rev} kJ/mol hoch.`,
          `Seen from the products the hill is E_A − Δ_rH = ${ea} − (${numText(dH, 0).en}) = ${rev} kJ/mol high.`,
        ),
      };
    }
    case 'push': {
      const ea = pickOf(r, [100, 120, 150, 200]);
      const push = ea + pickOf(r, [-50, -30, -10, 10, 30]);
      const ok = push >= ea;
      return {
        kind,
        level,
        predict: true,
        text: L(
          `Vermute zuerst: Eine exotherme Reaktion hat E_A = ${ea} kJ/mol. Du führst als Anstoß ${push} kJ/mol zu. Startet die Reaktion? Prüfe danach in der Ansicht „Energie“.`,
          `Predict first: an exothermic reaction has E_A = ${ea} kJ/mol. You supply ${push} kJ/mol as a push. Does the reaction start? Then check in the “Energy” view.`,
        ),
        choices: [L('ja, die Kugel kommt über den Berg', 'yes, the ball gets over the hill'), L('nein, sie rollt zurück', 'no, it rolls back')],
        answer: ok ? 1 : 2,
        tol: 0,
        solution: ok
          ? L(`Ja: ${push} ≥ ${ea}. Danach gibt die Reaktion selbst Energie ab.`, `Yes: ${push} ≥ ${ea}. After that the reaction gives off energy itself.`)
          : L(`Nein: ${push} < ${ea}. Auch eine exotherme Reaktion braucht einen genügend großen Anstoß.`, `No: ${push} < ${ea}. Even an exothermic reaction needs a big enough push.`),
      };
    }
    case 'mass': {
      const k = pickOf(r, [1, 2, 3, 0.5, 1.5]);
      const fe = 7 * k;
      const s = 4 * k;
      return {
        kind,
        level,
        text: L(
          `${numText(fe, 1).de} g Eisen reagieren mit ${numText(s, 1).de} g Schwefel vollständig zu Eisensulfid. Wie viel Gramm Eisensulfid entstehen?`,
          `${numText(fe, 1).en} g of iron react completely with ${numText(s, 1).en} g of sulfur to form iron sulfide. How many grams of iron sulfide form?`,
        ),
        answer: fe + s,
        tol: 0.01,
        unit: 'g',
        solution: L(
          `${numText(fe, 1).de} g + ${numText(s, 1).de} g = ${numText(fe + s, 1).de} g. Die Atome bleiben erhalten, also auch die Masse (mehr dazu in „Massenerhaltung“).`,
          `${numText(fe, 1).en} g + ${numText(s, 1).en} g = ${numText(fe + s, 1).en} g. The atoms are kept, and so is the mass (more in “Conservation of mass”).`,
        ),
      };
    }
    case 'count': {
      const eq = pickOf(r, COUNT_EQUATIONS);
      return {
        kind,
        level,
        text: L(`Wie viele ${eq.name.de} stehen auf der rechten Seite von ${eq.formula}?`, `How many ${eq.name.en} are on the right-hand side of ${eq.formula}?`),
        answer: eq.n,
        tol: 0,
        solution: L(
          `${eq.n} – genauso viele wie links. Die Zahl vor einer Formel zählt alle Atome der Formel, die kleine Zahl gilt nur für das Atom davor.`,
          `${eq.n} – exactly as many as on the left. The number in front of a formula counts all its atoms; the small number applies only to the atom before it.`,
        ),
      };
    }
    case 'why': {
      const s = shuffle(r, L('Die Teilchen brauchen einen Anstoß (Aktivierungsenergie), damit die Reaktion beginnt.', 'The particles need a push (activation energy) for the reaction to start.'), [
        L('Der Schwefel muss erst verdampfen.', 'The sulfur has to evaporate first.'),
        L('Die Wärme des Brenners steckt danach im Produkt.', 'The burner’s heat ends up stored in the product.'),
        L('Exotherme Reaktionen laufen nur in heißen Gefäßen.', 'Exothermic reactions only run in hot vessels.'),
      ]);
      return {
        kind,
        level,
        text: L(
          'Eisen und Schwefel reagieren exotherm. Warum muss man das Gemisch trotzdem zuerst erhitzen?',
          'Iron and sulfur react exothermically. Why do you still have to heat the mixture first?',
        ),
        ...s,
        tol: 0,
        solution: L(
          'Bei Raumtemperatur reicht die Energie der Teilchen nicht über den „Berg“ E_A. Ist die Reaktion einmal angestoßen, liefert sie die Energie für die nächsten Teilchen selbst.',
          'At room temperature the particles do not have enough energy to get over the “hill” E_A. Once started, the reaction supplies the energy for the next particles itself.',
        ),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const s = input.trim().replace(',', '.').replace('−', '-');
  if (!s) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: ReactionTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.choices) return Math.round(x) === task.answer;
  return Math.abs(x - task.answer) <= Math.max(task.tol * Math.abs(task.answer), 1e-9);
}
