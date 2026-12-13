/**
 * Rechenmodell „Stoffe verändern sich“ (Klasse 5/6): acht Alltagsvorgänge
 * mit Eigenschaften vorher und nachher, Kennzeichen, Energie, Rückweg und
 * Masse auf der Waage (offen und geschlossen), zwölf Sortierkarten und
 * sechs Fälle für die Kennzeichen-Ansicht. Alle Zahlen sind Modellwerte
 * (Prüfwerte im Steckbrief `docs/chemie/steckbriefe/stoffumwandlung.md`).
 */

export interface Localized {
  de: string;
  en: string;
}

const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Massenverhältnisse (gerundet, Prüfwerte)                            */
/* ------------------------------------------------------------------ */

/** Molare Massen in g/mol (gerundet) */
export const M = {
  fe: 55.85,
  fe2o3: 159.7,
  natron: 84,
  co2: 44,
  h2o: 18,
  ch2: 14,
  o2: 32,
  sucrose: 342.3,
  c: 12,
} as const;

/** Rost (Eisenoxid) je Gramm Eisen: 159,7 / (2 · 55,85) ≈ 1,43 */
export const RUST_PER_IRON = M.fe2o3 / (2 * M.fe);
/** Kohlenstoffdioxid je Gramm Natron: 44 / 84 */
export const CO2_PER_NATRON = M.co2 / M.natron;
/** Natron in einer Brausetablette (Modell): 1,68 g in 4 g, also 42 % */
export const TABLET_G = 4;
export const TABLET_NATRON = 1.68;
export const NATRON_SHARE = TABLET_NATRON / TABLET_G;
/** Anteil der Tablettenmasse, der als Gas entweicht: 0,42 · 44/84 = 0,22 */
export const TABLET_GAS_SHARE = NATRON_SHARE * CO2_PER_NATRON;
/** Kohle je Gramm Zucker: 12 · 12 / 342,3 ≈ 0,42 */
export const CARBON_PER_SUGAR = (12 * M.c) / M.sucrose;
/** Kerzenwachs als Kette aus CH₂-Gliedern: je 14 g Wachs 44 g CO₂, 18 g Wasser, 48 g Sauerstoff */
export const CO2_PER_WAX = M.co2 / M.ch2;
export const WATER_PER_WAX = M.h2o / M.ch2;
export const O2_PER_WAX = (1.5 * M.o2) / M.ch2;
/** Liter Gas je Mol bei 20 °C (gerundet) */
export const MOLAR_VOLUME = 24;
/** Wasser, in dem das Salz gelöst wird (Waage) */
export const SALT_WATER_G = 100;

/** Gramm Rost aus m Gramm Eisen (vollständig) */
export function rustFromIron(m: number): number {
  return m * RUST_PER_IRON;
}
/** Gramm Gas, das aus einer Brausetablette von m Gramm entweicht */
export function gasFromTablet(m: number): number {
  return m * TABLET_GAS_SHARE;
}
/** Liter Gas aus g Gramm Kohlenstoffdioxid */
export function co2Litres(g: number): number {
  return (g / M.co2) * MOLAR_VOLUME;
}
/** Gramm Kohle, die höchstens aus m Gramm Zucker übrig bleibt */
export function carbonFromSugar(m: number): number {
  return m * CARBON_PER_SUGAR;
}
/** Kerze: Produkte und Sauerstoff aus m Gramm Wachs */
export function candleProducts(m: number): { co2: number; water: number; o2: number } {
  return { co2: m * CO2_PER_WAX, water: m * WATER_PER_WAX, o2: m * O2_PER_WAX };
}

/* ------------------------------------------------------------------ */
/* Vorgänge                                                            */
/* ------------------------------------------------------------------ */

export type ProcId = 'kerze' | 'rosten' | 'brause' | 'zucker' | 'eis' | 'salz' | 'mischen' | 'wachs';
export const PROCS: readonly ProcId[] = ['kerze', 'rosten', 'brause', 'zucker', 'eis', 'salz', 'mischen', 'wachs'];
export const isProc = (s: unknown): s is ProcId => typeof s === 'string' && (PROCS as readonly string[]).includes(s);

/** neuer Stoff (chemische Reaktion) oder gleicher Stoff */
export type Kind = 'neu' | 'gleich';

export type SignId = 'farbe' | 'gas' | 'waerme' | 'licht' | 'geruch' | 'feststoff';
export const SIGNS: readonly SignId[] = ['farbe', 'gas', 'waerme', 'licht', 'geruch', 'feststoff'];
export const SIGN_NAME: Record<SignId, Localized> = {
  farbe: L('neue Farbe', 'new colour'),
  gas: L('Gas, Blasen', 'gas, bubbles'),
  waerme: L('wird warm', 'gets warm'),
  licht: L('Licht', 'light'),
  geruch: L('neuer Geruch', 'new smell'),
  feststoff: L('neuer Feststoff', 'new solid'),
};
export const SIGN_SHORT: Record<SignId, Localized> = {
  farbe: L('Farbe', 'colour'),
  gas: L('Gas', 'gas'),
  waerme: L('Wärme', 'heat'),
  licht: L('Licht', 'light'),
  geruch: L('Geruch', 'smell'),
  feststoff: L('Feststoff', 'solid'),
};

/** Energie: Wärme wird frei, muss zugeführt werden, oder kaum etwas */
export type Energy = 'frei' | 'noetig' | 'kaum';

export interface Prop {
  name: Localized;
  before: Localized;
  after: Localized;
  changed: boolean;
}

export interface Proc {
  name: Localized;
  short: Localized;
  kind: Kind;
  /** Stoffe vorher (Wortschema) */
  from: Localized;
  /** Stoffe nachher (Wortschema) */
  to: Localized;
  props: Prop[];
  signs: Record<SignId, boolean>;
  energy: Energy;
  /** Lässt sich der Ausgangsstoff einfach zurückgewinnen? */
  backEasy: boolean;
  back: Localized;
  /** Wie lange dauert es in Wirklichkeit? */
  real: Localized;
  /** Erklärung für Klasse 5/6 */
  explain: Localized;
  /** Stufen im Zeitraffer: ab welchem Fortschritt, was man sieht */
  stages: { at: number; text: Localized }[];
  /** Waage: Was beim offenen Gefäß passiert */
  massOpen: 'mehr' | 'weniger' | 'gleich';
  massWhy: Localized;
  /** Startmenge auf der Waage (g), wenn nichts eingestellt ist */
  mass0: number;
}

const sign = (...on: SignId[]): Record<SignId, boolean> => ({
  farbe: on.includes('farbe'),
  gas: on.includes('gas'),
  waerme: on.includes('waerme'),
  licht: on.includes('licht'),
  geruch: on.includes('geruch'),
  feststoff: on.includes('feststoff'),
});

const P = (name: Localized, before: Localized, after: Localized, changed = true): Prop => ({ name, before, after, changed });
const N = {
  look: L('Aussehen', 'Appearance'),
  state: L('Zustand', 'State'),
  smell: L('Geruch', 'Smell'),
  magnet: L('Magnet', 'Magnet'),
  burn: L('brennbar', 'burns'),
  taste: L('Geschmack (nur gedacht!)', 'Taste (only imagined!)'),
  water: L('in Wasser', 'in water'),
  hard: L('Härte', 'Hardness'),
};

export const PROC: Record<ProcId, Proc> = {
  kerze: {
    name: L('Kerze brennt', 'A candle burns'),
    short: L('Kerze', 'Candle'),
    kind: 'neu',
    from: L('Kerzenwachs, Sauerstoff', 'candle wax, oxygen'),
    to: L('Kohlenstoffdioxid, Wasser', 'carbon dioxide, water'),
    props: [
      P(N.look, L('weiß, fest', 'white, solid'), L('unsichtbare Gase', 'invisible gases')),
      P(N.burn, L('ja', 'yes'), L('nein', 'no')),
      P(L('Kalkwasser', 'Limewater'), L('bleibt klar', 'stays clear'), L('wird milchig', 'turns milky')),
    ],
    signs: sign('licht', 'waerme', 'gas'),
    energy: 'frei',
    backEasy: false,
    back: L('Aus den Gasen wird kein Wachs mehr.', 'The gases do not turn back into wax.'),
    real: L('In Wirklichkeit brennt eine Kerze Stunden lang.', 'In reality a candle burns for hours.'),
    explain: L(
      'Das Wachs verschwindet nicht einfach: Es reagiert mit Sauerstoff aus der Luft. Es entstehen neue Stoffe, Kohlenstoffdioxid und Wasser. Sie sind unsichtbar, aber ein kaltes Glas beschlägt und Kalkwasser wird milchig. Dabei wird Wärme und Licht frei.',
      'The wax does not simply vanish: it reacts with oxygen from the air. New substances form, carbon dioxide and water. They are invisible, but a cold glass mists up and limewater turns milky. Heat and light are given off.',
    ),
    stages: [
      { at: 0, text: L('Kerze noch aus', 'candle not lit yet') },
      { at: 0.02, text: L('Flamme brennt, Wachs wird weniger', 'flame burns, wax gets less') },
      { at: 0.98, text: L('viel Wachs verbrannt', 'a lot of wax burnt') },
    ],
    massOpen: 'weniger',
    massWhy: L('Die Gase entweichen in die Luft. Im geschlossenen Glas bleiben sie auf der Waage.', 'The gases escape into the air. In a closed glass they stay on the balance.'),
    mass0: 2,
  },
  rosten: {
    name: L('Eisenwolle rostet', 'Steel wool rusts'),
    short: L('Rosten', 'Rusting'),
    kind: 'neu',
    from: L('Eisen, Sauerstoff, Wasser', 'iron, oxygen, water'),
    to: L('Rost', 'rust'),
    props: [
      P(N.look, L('grau, glänzend', 'grey, shiny'), L('rotbraun, matt', 'red-brown, dull')),
      P(N.magnet, L('wird angezogen', 'is attracted'), L('kaum', 'hardly')),
      P(N.hard, L('biegsam', 'bendy'), L('bröselig', 'crumbly')),
    ],
    signs: sign('farbe', 'feststoff'),
    energy: 'frei',
    backEasy: false,
    back: L('Aus Rost wird nur im Hochofen wieder Eisen.', 'Rust only turns back into iron in a blast furnace.'),
    real: L('In Wirklichkeit dauert das Tage bis Wochen (feucht schneller).', 'In reality this takes days to weeks (faster when damp).'),
    explain: L(
      'Rost ist kein Schmutz auf dem Eisen: Eisen reagiert mit Sauerstoff und Wasser aus der Luft zu einem neuen Stoff. Rost ist rotbraun, bröselig und wird vom Magneten kaum angezogen. Weil Sauerstoff dazukommt, wird die Eisenwolle schwerer.',
      'Rust is not dirt on the iron: iron reacts with oxygen and water from the air to form a new substance. Rust is red-brown, crumbly and hardly attracted by a magnet. Because oxygen is added, the steel wool gets heavier.',
    ),
    stages: [
      { at: 0, text: L('grau und glänzend', 'grey and shiny') },
      { at: 0.15, text: L('erste braune Flecken', 'first brown spots') },
      { at: 0.6, text: L('überall rotbraun', 'red-brown all over') },
    ],
    massOpen: 'mehr',
    massWhy: L('Sauerstoff aus der Luft wird eingebaut. Im geschlossenen Kolben kommt er aus der Luft im Kolben, die schon mitgewogen wird.', 'Oxygen from the air is built in. In a closed flask it comes from the air inside the flask, which is already being weighed.'),
    mass0: 10,
  },
  brause: {
    name: L('Brausetablette in Wasser', 'Fizzy tablet in water'),
    short: L('Brause', 'Fizzy tablet'),
    kind: 'neu',
    from: L('Natron, Zitronensäure, Wasser', 'baking soda, citric acid, water'),
    to: L('Kohlenstoffdioxid, Salz-Lösung', 'carbon dioxide, salt solution'),
    props: [
      P(N.look, L('weiße Tablette', 'white tablet'), L('Gasblasen, Lösung', 'gas bubbles, solution')),
      P(N.state, L('fest', 'solid'), L('Gas und gelöst', 'gas and dissolved')),
      P(L('Kalkwasser', 'Limewater'), L('–', '–'), L('Gas trübt es', 'gas clouds it')),
    ],
    signs: sign('gas'),
    energy: 'kaum',
    backEasy: false,
    back: L('Das Gas ist weg; die Tablette kommt nicht zurück.', 'The gas is gone; the tablet does not come back.'),
    real: L('In Wirklichkeit etwa eine Minute.', 'In reality about one minute.'),
    explain: L(
      'Natron und Zitronensäure reagieren im Wasser. Es entsteht ein neuer Stoff, das Gas Kohlenstoffdioxid: Es sprudelt heraus. Anders als beim Lösen von Zucker kommt die Tablette beim Eindampfen nicht wieder.',
      'Baking soda and citric acid react in the water. A new substance forms, the gas carbon dioxide: it fizzes out. Unlike dissolving sugar, the tablet does not come back when the water is boiled off.',
    ),
    stages: [
      { at: 0, text: L('Tablette über dem Glas', 'tablet above the glass') },
      { at: 0.05, text: L('es sprudelt stark', 'it fizzes strongly') },
      { at: 0.85, text: L('Tablette aufgebraucht', 'tablet used up') },
    ],
    massOpen: 'weniger',
    massWhy: L('Das Gas entweicht aus dem offenen Glas. Mit einem Luftballon über der Öffnung bleibt es auf der Waage.', 'The gas escapes from the open glass. With a balloon over the opening it stays on the balance.'),
    mass0: 4,
  },
  zucker: {
    name: L('Zucker erhitzen', 'Heating sugar'),
    short: L('Zucker', 'Sugar'),
    kind: 'neu',
    from: L('Zucker', 'sugar'),
    to: L('Karamell, Kohle, Wasserdampf', 'caramel, charcoal, water vapour'),
    props: [
      P(N.look, L('weiß, Kristalle', 'white crystals'), L('braun, dann schwarz', 'brown, then black')),
      P(N.smell, L('kaum', 'hardly any'), L('nach Karamell, dann verbrannt', 'of caramel, then burnt')),
      P(N.water, L('löst sich', 'dissolves'), L('Kohle löst sich nicht', 'charcoal does not dissolve')),
    ],
    signs: sign('farbe', 'geruch', 'gas', 'feststoff'),
    energy: 'noetig',
    backEasy: false,
    back: L('Abkühlen macht aus Kohle keinen Zucker.', 'Cooling does not turn charcoal into sugar.'),
    real: L('In Wirklichkeit einige Minuten über der Flamme.', 'In reality a few minutes over the flame.'),
    explain: L(
      'Zuerst schmilzt der Zucker nur. Dann wird er braun und riecht nach Karamell, am Ende bleibt schwarze Kohle, und Wasserdampf steigt auf. Das sind neue Stoffe: Beim Abkühlen wird daraus kein Zucker mehr. Ohne Flamme hört es auf: Die Wärme muss zugeführt werden.',
      'First the sugar only melts. Then it turns brown and smells of caramel; in the end black charcoal remains and water vapour rises. These are new substances: on cooling they do not become sugar again. Without the flame it stops: the heat has to be supplied.',
    ),
    stages: [
      { at: 0, text: L('weißer Zucker', 'white sugar') },
      { at: 0.2, text: L('schmilzt (noch Zucker)', 'melts (still sugar)') },
      { at: 0.4, text: L('wird braun: Karamell', 'turns brown: caramel') },
      { at: 0.75, text: L('schwarz: Kohle, Dampf steigt auf', 'black: charcoal, vapour rises') },
    ],
    massOpen: 'weniger',
    massWhy: L('Wasserdampf entweicht. Im verschlossenen Reagenzglas mit Ballon bleibt er auf der Waage.', 'Water vapour escapes. In a sealed test tube with a balloon it stays on the balance.'),
    mass0: 10,
  },
  eis: {
    name: L('Eis schmilzt', 'Ice melts'),
    short: L('Eis', 'Ice'),
    kind: 'gleich',
    from: L('Eis (festes Wasser)', 'ice (solid water)'),
    to: L('flüssiges Wasser', 'liquid water'),
    props: [
      P(N.look, L('fest, durchsichtig', 'solid, clear'), L('flüssig, durchsichtig', 'liquid, clear')),
      P(N.state, L('fest', 'solid'), L('flüssig', 'liquid')),
      P(L('Stoff', 'Substance'), L('Wasser', 'water'), L('Wasser', 'water'), false),
    ],
    signs: sign(),
    energy: 'noetig',
    backEasy: true,
    back: L('Ins Gefrierfach: Es wird wieder Eis.', 'Into the freezer: it becomes ice again.'),
    real: L('In Wirklichkeit etwa eine halbe Stunde im Zimmer.', 'In reality about half an hour in the room.'),
    explain: L(
      'Eis und flüssiges Wasser sind derselbe Stoff, nur in einem anderen Zustand. Die Teilchen bleiben gleich, sie ordnen sich nur anders an. Im Gefrierfach wird das Wasser wieder zu Eis. Kein neuer Stoff: keine chemische Reaktion.',
      'Ice and liquid water are the same substance, only in a different state. The particles stay the same; they are just arranged differently. In the freezer the water turns back into ice. No new substance: no chemical reaction.',
    ),
    stages: [
      { at: 0, text: L('Eiswürfel', 'ice cube') },
      { at: 0.1, text: L('Pfütze wird größer', 'puddle grows') },
      { at: 0.95, text: L('nur noch Wasser', 'only water left') },
    ],
    massOpen: 'gleich',
    massWhy: L('Es kommt nichts dazu und es geht nichts weg (das Verdunsten ist sehr langsam).', 'Nothing is added and nothing leaves (evaporation is very slow).'),
    mass0: 20,
  },
  salz: {
    name: L('Salz löst sich in Wasser', 'Salt dissolves in water'),
    short: L('Salz', 'Salt'),
    kind: 'gleich',
    from: L('Kochsalz, Wasser', 'table salt, water'),
    to: L('Salzwasser (Lösung)', 'salt water (solution)'),
    props: [
      P(N.look, L('weiße Körner', 'white grains'), L('unsichtbar gelöst', 'invisibly dissolved')),
      P(N.taste, L('salzig', 'salty'), L('salzig', 'salty'), false),
      P(L('Wasser verdunsten', 'Evaporate the water'), L('–', '–'), L('Salz kommt zurück', 'salt comes back')),
    ],
    signs: sign(),
    energy: 'kaum',
    backEasy: true,
    back: L('Wasser verdunsten lassen: Das Salz bleibt zurück.', 'Let the water evaporate: the salt stays behind.'),
    real: L('In Wirklichkeit unter Rühren etwa eine Minute.', 'In reality about one minute with stirring.'),
    explain: L(
      'Das Salz verschwindet nicht: Seine Teilchen verteilen sich zwischen den Wasserteilchen. Das Wasser schmeckt salzig, und die Waage zeigt die volle Masse. Lässt man das Wasser verdunsten, bleibt das Salz zurück. Kein neuer Stoff.',
      'The salt does not vanish: its particles spread out between the water particles. The water tastes salty and the balance shows the full mass. If the water evaporates, the salt stays behind. No new substance.',
    ),
    stages: [
      { at: 0, text: L('Salz über dem Wasser', 'salt above the water') },
      { at: 0.05, text: L('Körner werden kleiner', 'grains get smaller') },
      { at: 0.9, text: L('alles gelöst, Wasser klar', 'all dissolved, water clear') },
    ],
    massOpen: 'gleich',
    massWhy: L('Das Salz ist noch da, nur gelöst: Masse von Salz und Wasser zusammen.', 'The salt is still there, only dissolved: the mass of salt and water together.'),
    mass0: 10,
  },
  mischen: {
    name: L('Sand und Salz mischen', 'Mixing sand and salt'),
    short: L('Mischen', 'Mixing'),
    kind: 'gleich',
    from: L('Sand, Salz', 'sand, salt'),
    to: L('Gemisch aus Sand und Salz', 'mixture of sand and salt'),
    props: [
      P(N.look, L('zwei Häufchen', 'two heaps'), L('ein Gemisch', 'one mixture')),
      P(L('Sand', 'Sand'), L('gelbe Körner', 'yellow grains'), L('gelbe Körner', 'yellow grains'), false),
      P(L('Salz', 'Salt'), L('weiße Körner', 'white grains'), L('weiße Körner', 'white grains'), false),
    ],
    signs: sign(),
    energy: 'kaum',
    backEasy: true,
    back: L('In Wasser lösen, filtern, eindampfen: Sand und Salz sind wieder getrennt.', 'Dissolve in water, filter, evaporate: sand and salt are separate again.'),
    real: L('In Wirklichkeit ein paar Sekunden Rühren.', 'In reality a few seconds of stirring.'),
    explain: L(
      'Beim Mischen liegen die Körner nur durcheinander. Unter der Lupe siehst du noch jedes Sandkorn und jedes Salzkorn. Mit Wasser, Filter und Eindampfen lassen sie sich wieder trennen. Kein neuer Stoff.',
      'When mixing, the grains just lie mixed up. Under a magnifier you can still see every grain of sand and of salt. With water, a filter and evaporation they can be separated again. No new substance.',
    ),
    stages: [
      { at: 0, text: L('zwei Häufchen', 'two heaps') },
      { at: 0.1, text: L('wird gerührt', 'being stirred') },
      { at: 0.9, text: L('gut gemischt', 'well mixed') },
    ],
    massOpen: 'gleich',
    massWhy: L('Beide Stoffe sind noch da: Masse von Sand und Salz zusammen.', 'Both substances are still there: the mass of sand and salt together.'),
    mass0: 10,
  },
  wachs: {
    name: L('Kerzenwachs schmilzt', 'Candle wax melts'),
    short: L('Wachs', 'Wax'),
    kind: 'gleich',
    from: L('festes Wachs', 'solid wax'),
    to: L('flüssiges Wachs', 'liquid wax'),
    props: [
      P(N.look, L('weiß, undurchsichtig', 'white, opaque'), L('klar, flüssig', 'clear, liquid')),
      P(N.state, L('fest', 'solid'), L('flüssig', 'liquid')),
      P(L('Abkühlen', 'Cooling'), L('–', '–'), L('wieder festes Wachs', 'solid wax again')),
    ],
    signs: sign(),
    energy: 'noetig',
    backEasy: true,
    back: L('Abkühlen lassen: Das Wachs wird wieder fest.', 'Let it cool: the wax becomes solid again.'),
    real: L('In Wirklichkeit eine Minute über dem Teelicht.', 'In reality one minute over a tealight.'),
    explain: L(
      'Das Wachs im Löffel schmilzt, brennt aber nicht. Beim Abkühlen wird es wieder fest und ist dasselbe Wachs wie vorher. Anders bei der brennenden Kerze: Dort reagiert das Wachs in der Flamme zu neuen Stoffen.',
      'The wax in the spoon melts but does not burn. On cooling it becomes solid again and is the same wax as before. A burning candle is different: there the wax reacts in the flame to form new substances.',
    ),
    stages: [
      { at: 0, text: L('Wachsstückchen im Löffel', 'pieces of wax in the spoon') },
      { at: 0.2, text: L('Ränder werden klar', 'edges turn clear') },
      { at: 0.8, text: L('alles flüssig', 'all liquid') },
    ],
    massOpen: 'gleich',
    massWhy: L('Nur der Zustand ändert sich, es geht nichts weg.', 'Only the state changes; nothing leaves.'),
    mass0: 5,
  },
};

/* ------------------------------------------------------------------ */
/* Zeitraffer                                                          */
/* ------------------------------------------------------------------ */

/** Dauer eines Versuchs im Zeitraffer (s) */
export const RUN_T = 10;

/** Fortschritt 0 … 1 nach t Sekunden Zeitraffer */
export function progressAt(id: ProcId, t: number): number {
  const x = Math.max(0, Math.min(1, t / RUN_T));
  // Rosten und Lösen beginnen schnell und werden langsamer
  if (id === 'rosten' || id === 'salz' || id === 'brause') return 1 - (1 - x) * (1 - x);
  if (id === 'kerze') return x;
  return ease(x);
}

/** Stufe, die man bei Fortschritt p sieht */
export function stageAt(id: ProcId, p: number): Localized {
  const st = PROC[id].stages;
  let s = st[0]!.text;
  for (const e of st) if (p >= e.at) s = e.text;
  return s;
}

/** Zuckerfarbe: 0 weiß, 1 geschmolzen hell, 2 braun, 3 schwarz (stetig) */
export function sugarShade(p: number): number {
  if (p < 0.2) return 0;
  if (p < 0.4) return ((p - 0.2) / 0.2) * 1;
  if (p < 0.75) return 1 + ((p - 0.4) / 0.35) * 1;
  return 2 + Math.min(1, (p - 0.75) / 0.25);
}

/** Anteil, der bei Fortschritt p wirklich umgesetzt ist (für Masse und Teilchen) */
export function reactedAt(id: ProcId, p: number): number {
  if (id === 'zucker') return Math.max(0, Math.min(1, (p - 0.4) / 0.6));
  return Math.max(0, Math.min(1, p));
}

/* ------------------------------------------------------------------ */
/* Waage                                                               */
/* ------------------------------------------------------------------ */

export interface MassState {
  /** angezeigte Masse (g), Gefäß ist austariert */
  shown: number;
  /** Masse am Anfang */
  start: number;
  /** Unterschied zu vorher (g) */
  diff: number;
  /** woher der Unterschied kommt */
  what: 'gas-weg' | 'sauerstoff-dazu' | 'nichts';
}

/** Masse auf der Waage bei Fortschritt p. `m` = Startmenge des Stoffs, `closed` = Gefäß geschlossen. */
export function massAt(id: ProcId, m: number, p: number, closed: boolean): MassState {
  const r = reactedAt(id, p);
  const base = id === 'salz' ? m + SALT_WATER_G : m;
  if (closed) return { shown: base, start: base, diff: 0, what: 'nichts' };
  let shown = base;
  let what: MassState['what'] = 'nichts';
  if (id === 'kerze') {
    shown = m * (1 - r);
    what = 'gas-weg';
  } else if (id === 'rosten') {
    shown = m + r * (rustFromIron(m) - m);
    what = 'sauerstoff-dazu';
  } else if (id === 'brause') {
    shown = m - r * gasFromTablet(m);
    what = 'gas-weg';
  } else if (id === 'zucker') {
    shown = m - r * (m - carbonFromSugar(m));
    what = 'gas-weg';
  }
  return { shown, start: base, diff: shown - base, what: Math.abs(shown - base) < 1e-9 ? 'nichts' : what };
}

/** Richtige Vermutung zur Waage (offen/geschlossen) */
export function massTrend(id: ProcId, closed: boolean): 'mehr' | 'weniger' | 'gleich' {
  return closed ? 'gleich' : PROC[id].massOpen;
}

/* ------------------------------------------------------------------ */
/* Sortierkarten                                                       */
/* ------------------------------------------------------------------ */

export interface SortCard {
  id: string;
  name: Localized;
  kind: Kind;
  why: Localized;
  /** einfaches Bildzeichen */
  icon: 'toast' | 'milch' | 'nagel' | 'apfel' | 'ei' | 'holz' | 'butter' | 'tee' | 'kochen' | 'papier' | 'saft' | 'fenster';
}

export const CARDS: readonly SortCard[] = [
  { id: 'toast', icon: 'toast', kind: 'neu', name: L('Brot toasten', 'Toasting bread'), why: L('Braune Kruste, neuer Geruch und Geschmack: neue Stoffe.', 'Brown crust, new smell and taste: new substances.') },
  { id: 'butter', icon: 'butter', kind: 'gleich', name: L('Butter schmilzt', 'Butter melts'), why: L('Im Kühlschrank wird sie wieder fest: gleicher Stoff.', 'In the fridge it becomes solid again: same substance.') },
  { id: 'milch', icon: 'milch', kind: 'neu', name: L('Milch wird sauer', 'Milk goes sour'), why: L('Neuer Geruch, sie flockt aus: neue Stoffe.', 'New smell, it curdles: new substances.') },
  { id: 'tee', icon: 'tee', kind: 'gleich', name: L('Zucker löst sich im Tee', 'Sugar dissolves in tea'), why: L('Der Tee schmeckt süß, der Zucker ist noch da: gleicher Stoff.', 'The tea tastes sweet, the sugar is still there: same substance.') },
  { id: 'nagel', icon: 'nagel', kind: 'neu', name: L('Nagel rostet', 'A nail rusts'), why: L('Rotbrauner Rost ist ein neuer Stoff.', 'Red-brown rust is a new substance.') },
  { id: 'kochen', icon: 'kochen', kind: 'gleich', name: L('Wasser kocht', 'Water boils'), why: L('Die Blasen sind Wasserdampf; er wird wieder zu Wasser: gleicher Stoff.', 'The bubbles are water vapour; it turns back into water: same substance.') },
  { id: 'apfel', icon: 'apfel', kind: 'neu', name: L('Apfel wird braun', 'An apple turns brown'), why: L('Die braune Farbe entsteht mit Sauerstoff aus der Luft: neuer Stoff.', 'The brown colour forms with oxygen from the air: new substance.') },
  { id: 'papier', icon: 'papier', kind: 'gleich', name: L('Papier zerreißen', 'Tearing paper'), why: L('Kleinere Stücke, aber immer noch Papier: gleicher Stoff.', 'Smaller pieces, but still paper: same substance.') },
  { id: 'ei', icon: 'ei', kind: 'neu', name: L('Ei kochen', 'Boiling an egg'), why: L('Das Eiweiß wird weiß und fest und nie wieder flüssig: neuer Stoff.', 'The egg white turns white and firm and never liquid again: new substance.') },
  { id: 'saft', icon: 'saft', kind: 'gleich', name: L('Saft verdünnen', 'Diluting juice'), why: L('Saft und Wasser sind nur gemischt: gleiche Stoffe.', 'Juice and water are just mixed: same substances.') },
  { id: 'holz', icon: 'holz', kind: 'neu', name: L('Holz brennt', 'Wood burns'), why: L('Asche, Rauch und Gase entstehen, Wärme und Licht werden frei: neue Stoffe.', 'Ash, smoke and gases form, heat and light are given off: new substances.') },
  { id: 'fenster', icon: 'fenster', kind: 'gleich', name: L('Fenster beschlägt', 'A window mists up'), why: L('Wasserdampf aus der Luft wird zu Tröpfchen: gleicher Stoff.', 'Water vapour from the air turns into droplets: same substance.') },
];

export const CARD_COUNT = CARDS.length;
export const EMPTY_SORT = '0'.repeat(CARD_COUNT);

/** Sortierstand aus dem Text (je Karte '0' offen, 'n' neuer Stoff, 'g' gleicher Stoff) */
export function parseSort(s: unknown): ('0' | 'n' | 'g')[] {
  const str = typeof s === 'string' ? s : '';
  return CARDS.map((_, i) => {
    const c = str.charAt(i);
    return c === 'n' || c === 'g' ? c : '0';
  });
}

export function sortText(a: readonly ('0' | 'n' | 'g')[]): string {
  return a.join('');
}

export interface SortScore {
  placed: number;
  right: number;
  wrong: number;
}

export function sortScore(a: readonly ('0' | 'n' | 'g')[]): SortScore {
  let placed = 0;
  let right = 0;
  a.forEach((c, i) => {
    if (c === '0') return;
    placed++;
    if ((c === 'n') === (CARDS[i]!.kind === 'neu')) right++;
  });
  return { placed, right, wrong: placed - right };
}

/* ------------------------------------------------------------------ */
/* Kennzeichen: sechs Fälle, zwei davon ohne neuen Stoff               */
/* ------------------------------------------------------------------ */

export type CaseId = 'kerze' | 'brause' | 'rosten' | 'zucker' | 'kochen' | 'lampe';
export const CASES: readonly CaseId[] = ['kerze', 'brause', 'rosten', 'zucker', 'kochen', 'lampe'];
export const isCase = (s: unknown): s is CaseId => typeof s === 'string' && (CASES as readonly string[]).includes(s);

export interface SignCase {
  name: Localized;
  kind: Kind;
  signs: Record<SignId, boolean>;
  /** Was entscheidet? */
  decide: Localized;
}

export const CASE: Record<CaseId, SignCase> = {
  kerze: { name: PROC.kerze.name, kind: 'neu', signs: PROC.kerze.signs, decide: L('Neue Stoffe: Kohlenstoffdioxid und Wasser (Kalkwasser, beschlagenes Glas).', 'New substances: carbon dioxide and water (limewater, misted glass).') },
  brause: { name: PROC.brause.name, kind: 'neu', signs: PROC.brause.signs, decide: L('Das Gas ist ein neuer Stoff, der vorher nicht da war.', 'The gas is a new substance that was not there before.') },
  rosten: { name: PROC.rosten.name, kind: 'neu', signs: PROC.rosten.signs, decide: L('Rost hat ganz andere Eigenschaften als Eisen.', 'Rust has completely different properties from iron.') },
  zucker: { name: PROC.zucker.name, kind: 'neu', signs: PROC.zucker.signs, decide: L('Kohle und Karamell werden beim Abkühlen nicht wieder Zucker.', 'Charcoal and caramel do not become sugar again on cooling.') },
  kochen: {
    name: L('Wasser kocht', 'Water boils'),
    kind: 'gleich',
    signs: sign('gas', 'waerme'),
    decide: L('Die Blasen sind Wasserdampf. Am kalten Deckel wird er wieder zu Wasser: kein neuer Stoff.', 'The bubbles are water vapour. On a cold lid it turns back into water: no new substance.'),
  },
  lampe: {
    name: L('Glühlampe leuchtet', 'A light bulb glows'),
    kind: 'gleich',
    signs: sign('licht', 'waerme'),
    decide: L('Der Draht glüht durch Strom und bleibt derselbe Draht: kein neuer Stoff.', 'The wire glows because of the current and stays the same wire: no new substance.'),
  },
};

/** Wie viele der sechs Kennzeichen sieht man? */
export function signCount(s: Record<SignId, boolean>): number {
  return SIGNS.filter((k) => s[k]).length;
}

/* ------------------------------------------------------------------ */
/* Teilchen                                                            */
/* ------------------------------------------------------------------ */

/** Was passiert mit den Teilchen? */
export type ParticleFate = 'gleich' | 'neu' | 'weg';

export function particleFate(id: ProcId): ParticleFate {
  return PROC[id].kind === 'neu' ? 'neu' : 'gleich';
}

/* ------------------------------------------------------------------ */
/* Hilfen                                                              */
/* ------------------------------------------------------------------ */

/** Pseudozufall mit Startwert (reproduzierbar) */
export function rng(seed: number): () => number {
  let s = (Math.abs(Math.round(seed)) * 2654435761) % 4294967296 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Pseudozufall 0 … 1 aus einer Zahl */
export function hash(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function ease(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export function clamp(x: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, x));
}
