/**
 * Ernährung und Energiebedarf: Lebensmittel mit Richtwerten je 100 g, Brennwert,
 * Tagesumsatz erfundener Modellpersonen und ein Keimvermehrungs-Modell.
 * Reine Rechenlogik ohne Zeichnen.
 *
 * Brennwert nach Verordnung (EU) Nr. 1169/2011, Anhang XIV: Fett 37 kJ (9 kcal),
 * Kohlenhydrate und Eiweiß 17 kJ (4 kcal), Ballaststoffe 8 kJ (2 kcal) je Gramm.
 * Alle Nährwerte sind gerundete Richtwerte (Modellwerte), echte Produkte weichen ab.
 */
import type { BiText } from '../../../sim-core/bio';

const L = (de: string, en: string): BiText => ({ de, en });

export const KJ_PER_KCAL = 4.184;
/** Zucker je Würfel in g */
export const CUBE = 3;

export interface Nutrients {
  /** Kohlenhydrate, davon Zucker, Fett, Eiweiß, Ballaststoffe in g */
  kh: number;
  zucker: number;
  fett: number;
  eiweiss: number;
  ballast: number;
}
const N = (kh: number, zucker: number, fett: number, eiweiss: number, ballast: number): Nutrients => ({ kh, zucker, fett, eiweiss, ballast });

export const kcalOf = (n: Nutrients): number => 9 * n.fett + 4 * n.kh + 4 * n.eiweiss + 2 * n.ballast;
export const kjOf = (n: Nutrients): number => 37 * n.fett + 17 * n.kh + 17 * n.eiweiss + 8 * n.ballast;
/** Nährstoffe einer Menge in g aus den Werten je 100 g */
export const scale = (n: Nutrients, grams: number): Nutrients => {
  const k = grams / 100;
  return N(n.kh * k, n.zucker * k, n.fett * k, n.eiweiss * k, n.ballast * k);
};
export const sum = (list: readonly Nutrients[]): Nutrients => list.reduce((a, b) => N(a.kh + b.kh, a.zucker + b.zucker, a.fett + b.fett, a.eiweiss + b.eiweiss, a.ballast + b.ballast), N(0, 0, 0, 0, 0));

/* ---------- Lebensmittel für den Teller ---------- */
export const GROUPS = ['pflanze', 'getreide', 'eiweiss', 'getraenk'] as const;
export type Group = (typeof GROUPS)[number];
export const GROUP: Record<Group, { name: BiText; missing: BiText }> = {
  pflanze: { name: L('Gemüse, Obst', 'vegetables, fruit'), missing: L('Gemüse oder Obst würde noch passen.', 'Some vegetables or fruit would go well.') },
  getreide: { name: L('Getreide, Kartoffeln', 'grains, potatoes'), missing: L('Etwas aus Getreide oder Kartoffeln würde noch passen.', 'Something made from grains or potatoes would go well.') },
  eiweiss: { name: L('Eiweißreiches', 'protein-rich'), missing: L('Etwas Eiweißreiches würde noch passen, etwa Linsen, Tofu, Ei oder Joghurt.', 'Something rich in protein would go well, such as lentils, tofu, egg or yoghurt.') },
  getraenk: { name: L('Getränk', 'a drink'), missing: L('Ein Glas Wasser würde noch dazu passen.', 'A glass of water would go well with it.') },
};

export const FOODS = ['vollkornbrot', 'reis', 'nudeln', 'kartoffel', 'muesli', 'linsen', 'tofu', 'haehnchen', 'ei', 'joghurt', 'kaese', 'nuesse', 'brokkoli', 'tomate', 'apfel', 'banane', 'hamburger', 'pommes', 'schokoriegel', 'wasser'] as const;
export type FoodId = (typeof FOODS)[number];
export type Shape = 'brot' | 'schale' | 'block' | 'rund' | 'banane' | 'keil' | 'glas' | 'riegel' | 'burger';

export interface Food {
  name: BiText;
  /** kurzer Name für die Kacheln */
  short: BiText;
  /** Bilddatei ohne Endung */
  file: string;
  /** Anteil der Bildbreite, den das Lebensmittel im Foto füllt */
  fill: number;
  /** sichtbare Breite in cm (für richtige Größenverhältnisse) */
  cm: number;
  /** Menge auf dem Teller in g */
  grams: number;
  groups: readonly Group[];
  per100: Nutrients;
  shape: Shape;
  /** Stofffarbe der Ersatzgrafik */
  color: string;
}
const F = (de: string, en: string, sde: string, sen: string, file: string, fill: number, cm: number, grams: number, groups: readonly Group[], per100: Nutrients, shape: Shape, color: string): Food => ({ name: L(de, en), short: L(sde, sen), file, fill, cm, grams, groups, per100, shape, color });

export const FOOD: Record<FoodId, Food> = {
  vollkornbrot: F('Vollkornbrot', 'wholegrain bread', 'Brot', 'bread', 'vollkornbrot', 0.92, 13, 100, ['getreide'], N(39, 3, 1.5, 7, 8), 'brot', '#8a6038'),
  reis: F('Reis, gekocht', 'cooked rice', 'Reis', 'rice', 'reis-gekocht', 0.92, 12, 150, ['getreide'], N(28, 0, 0.3, 2.5, 0.5), 'schale', '#f2efe4'),
  nudeln: F('Nudeln, gekocht', 'cooked pasta', 'Nudeln', 'pasta', 'nudeln', 0.8, 12, 150, ['getreide'], N(28, 1, 1, 5, 2), 'schale', '#e8c766'),
  kartoffel: F('Kartoffeln, gekocht', 'boiled potatoes', 'Kartoffel', 'potato', 'kartoffel', 0.8, 12, 150, ['getreide'], N(15, 1, 0.1, 2, 1.5), 'rund', '#c9a265'),
  muesli: F('Müsli', 'muesli', 'Müsli', 'muesli', 'muesli', 0.92, 13, 60, ['getreide'], N(62, 18, 9, 10, 8), 'schale', '#c7a16a'),
  linsen: F('Linsen, gekocht', 'cooked lentils', 'Linsen', 'lentils', 'linsen', 0.92, 11, 150, ['eiweiss'], N(17, 1, 0.5, 9, 5), 'schale', '#8b6a38'),
  tofu: F('Tofu', 'tofu', 'Tofu', 'tofu', 'tofu', 0.92, 11, 100, ['eiweiss'], N(2, 0.5, 8, 15, 1), 'block', '#eee6d2'),
  haehnchen: F('Hähnchen, paniert', 'breaded chicken', 'Hähnchen', 'chicken', 'haehnchenfilet', 0.92, 13, 120, ['eiweiss'], N(12, 0.5, 11, 20, 1), 'rund', '#b87b32'),
  ei: F('Spiegelei', 'fried egg', 'Ei', 'egg', 'spiegelei', 0.92, 10, 60, ['eiweiss'], N(1, 1, 10, 13, 0), 'rund', '#f4efdc'),
  joghurt: F('Joghurt', 'yoghurt', 'Joghurt', 'yoghurt', 'joghurt', 0.7, 7, 150, ['eiweiss'], N(4.5, 4.5, 3.5, 3.5, 0), 'glas', '#f3f1ea'),
  kaese: F('Käse (Gouda)', 'cheese (Gouda)', 'Käse', 'cheese', 'kaese', 0.8, 8, 30, ['eiweiss'], N(0, 0, 29, 25, 0), 'keil', '#efbc3d'),
  nuesse: F('Walnüsse', 'walnuts', 'Nüsse', 'nuts', 'nuesse', 0.8, 8, 25, ['eiweiss'], N(11, 3, 63, 14, 6), 'rund', '#a8743f'),
  brokkoli: F('Brokkoli, gegart', 'cooked broccoli', 'Brokkoli', 'broccoli', 'brokkoli', 0.92, 12, 150, ['pflanze'], N(3, 2, 0.4, 3, 3), 'rund', '#4d8c3a'),
  tomate: F('Tomate', 'tomato', 'Tomate', 'tomato', 'tomate', 0.86, 7, 80, ['pflanze'], N(2.6, 2.6, 0.2, 1, 1), 'rund', '#d2362b'),
  apfel: F('Apfel', 'apple', 'Apfel', 'apple', 'apfel', 0.69, 8, 150, ['pflanze'], N(11, 10, 0.4, 0.3, 2), 'rund', '#c23b34'),
  banane: F('Banane', 'banana', 'Banane', 'banana', 'banane', 0.8, 18, 120, ['pflanze'], N(20, 17, 0.2, 1.1, 2), 'banane', '#f0cb3c'),
  hamburger: F('Hamburger', 'hamburger', 'Burger', 'burger', 'hamburger', 0.92, 11, 200, ['getreide', 'eiweiss'], N(25, 5, 12, 13, 1.5), 'burger', '#c98d45'),
  pommes: F('Pommes frites', 'French fries', 'Pommes', 'fries', 'pommes', 0.92, 14, 120, ['getreide'], N(35, 0.5, 14, 3.5, 3), 'schale', '#e5b84a'),
  schokoriegel: F('Schokoriegel', 'chocolate bar', 'Riegel', 'choc bar', 'schokoriegel', 0.92, 9, 50, [], N(65, 55, 20, 5, 1), 'riegel', '#6d4126'),
  wasser: F('Wasser', 'water', 'Wasser', 'water', 'wasserglas', 0.64, 7, 200, ['getraenk'], N(0, 0, 0, 0, 0), 'glas', '#9cc7e8'),
};
export const isFood = (x: string): x is FoodId => (FOODS as readonly string[]).includes(x);
export const PLATE_MAX = 6;
export const PLATE_CM = 31;

/** gewählte Lebensmittel aus dem Link: ohne Doppelte, Wasser zählt nicht zu den Plätzen auf dem Teller */
export function chosen(text: string): FoodId[] {
  const list = [...new Set(text.split('.').filter(isFood))];
  let n = 0;
  return list.filter((f) => f === 'wasser' || ++n <= PLATE_MAX);
}
export const plateFull = (list: readonly FoodId[]): boolean => list.filter((f) => f !== 'wasser').length >= PLATE_MAX;
export const meal = (list: readonly FoodId[]): Nutrients => sum(list.map((f) => scale(FOOD[f].per100, FOOD[f].grams)));
export const missing = (list: readonly FoodId[]): Group[] => GROUPS.filter((g) => !list.some((f) => FOOD[f].groups.includes(g)));

/* ---------- Packungen ---------- */
export const PRODUCTS = ['muesli', 'brot', 'joghurt', 'kaese', 'kaeseleicht', 'riegel', 'cola'] as const;
export type Product = (typeof PRODUCTS)[number];
export interface Pack {
  name: BiText;
  short: BiText;
  pic: string;
  per100: Nutrients;
  /** übliche Portion in g oder mL */
  portion: number;
  /** Getränk: Angaben je 100 mL */
  liquid?: boolean;
}
export const PACK: Record<Product, Pack> = {
  muesli: { name: L('Müsli', 'Muesli'), short: L('Müsli', 'muesli'), pic: 'muesli', per100: FOOD.muesli.per100, portion: 60 },
  brot: { name: L('Vollkornbrot', 'Wholegrain bread'), short: L('Brot', 'bread'), pic: 'vollkornbrot', per100: FOOD.vollkornbrot.per100, portion: 50 },
  joghurt: { name: L('Joghurt', 'Yoghurt'), short: L('Joghurt', 'yoghurt'), pic: 'joghurt', per100: FOOD.joghurt.per100, portion: 150 },
  kaese: { name: L('Gouda', 'Gouda'), short: L('Gouda', 'Gouda'), pic: 'kaese', per100: FOOD.kaese.per100, portion: 30 },
  kaeseleicht: { name: L('Gouda „leicht“', '“Light” Gouda'), short: L('„leicht“', '“light”'), pic: 'kaese', per100: N(0, 0, 15, 30, 0), portion: 30 },
  riegel: { name: L('Schokoriegel', 'Chocolate bar'), short: L('Riegel', 'choc bar'), pic: 'schokoriegel', per100: FOOD.schokoriegel.per100, portion: 50 },
  cola: { name: L('Cola', 'Cola'), short: L('Cola', 'cola'), pic: 'cola', per100: N(10.6, 10.6, 0, 0, 0), portion: 250, liquid: true },
};
export const G_MIN = 10;
export const G_MAX = 500;

/* ---------- Aufgaben der Nährstoffe ---------- */
export const NUTRIENTS = ['kh', 'fett', 'eiweiss', 'vitamine', 'mineral', 'ballast', 'wasser'] as const;
export type Nutrient = (typeof NUTRIENTS)[number];
/** Punkte in Bildpunkten des Körperbildes (432 × 630) */
export const SPOTS = {
  gehirn: [215, 50],
  auge: [198, 68],
  zaehne: [215, 100],
  hals: [215, 142],
  herz: [228, 262],
  haut: [297, 238],
  muskel: [120, 262],
  leber: [178, 360],
  magen: [248, 348],
  darm: [206, 462],
  dickdarm: [262, 416],
  niere: [182, 398],
  knochen: [180, 560],
  blut: [216, 320],
} as const;
export type Spot = keyof typeof SPOTS;
export interface Duty {
  at: Spot;
  title: BiText;
  text: BiText;
}
const D = (at: Spot, de: string, en: string, tde: string, ten: string): Duty => ({ at, title: L(de, en), text: L(tde, ten) });
export const NUTRIENT: Record<Nutrient, { name: BiText; short: BiText; energy: number; foods: readonly FoodId[]; duties: readonly Duty[] }> = {
  kh: {
    name: L('Kohlenhydrate', 'Carbohydrates'), short: L('Kohlenhydrate', 'carbs'), energy: 17, foods: ['vollkornbrot', 'reis', 'banane'],
    duties: [
      D('gehirn', 'Gehirn', 'Brain', 'Nervenzellen gewinnen ihre Energie vor allem aus Traubenzucker.', 'Nerve cells get their energy mainly from glucose.'),
      D('muskel', 'Muskeln', 'Muscles', 'Beim Bewegen liefert Zucker schnell Energie.', 'During movement sugar supplies energy quickly.'),
      D('leber', 'Leber', 'Liver', 'Sie speichert Zucker als Glykogen.', 'It stores sugar as glycogen.'),
    ],
  },
  fett: {
    name: L('Fette', 'Fats'), short: L('Fette', 'fats'), energy: 37, foods: ['nuesse', 'kaese', 'ei'],
    duties: [
      D('gehirn', 'Zellmembranen', 'Cell membranes', 'Jede Zelle braucht Fettbausteine für ihre Hülle, auch im Gehirn.', 'Every cell needs fat building blocks for its envelope, in the brain too.'),
      D('haut', 'Unter der Haut', 'Under the skin', 'Fett speichert Energie und schützt vor Kälte.', 'Fat stores energy and protects against cold.'),
      D('darm', 'Darm', 'Intestine', 'Mit Fett werden die Vitamine A, D, E und K aufgenommen.', 'With fat the vitamins A, D, E and K are taken up.'),
    ],
  },
  eiweiss: {
    name: L('Eiweiße', 'Proteins'), short: L('Eiweiße', 'proteins'), energy: 17, foods: ['linsen', 'tofu', 'haehnchen'],
    duties: [
      D('muskel', 'Muskeln', 'Muscles', 'Eiweiße sind Baustoff für Muskeln, Haut und Haare.', 'Proteins are building material for muscles, skin and hair.'),
      D('blut', 'Blut', 'Blood', 'Hämoglobin trägt Sauerstoff, Antikörper wehren Erreger ab.', 'Haemoglobin carries oxygen, antibodies fight off germs.'),
      D('darm', 'Verdauung', 'Digestion', 'Enzyme sind Eiweiße. Sie zerlegen die Nahrung.', 'Enzymes are proteins. They break down food.'),
    ],
  },
  vitamine: {
    name: L('Vitamine', 'Vitamins'), short: L('Vitamine', 'vitamins'), energy: 0, foods: ['brokkoli', 'tomate', 'apfel'],
    duties: [
      D('auge', 'Augen (Vitamin A)', 'Eyes (vitamin A)', 'Vitamin A gehört zum Sehfarbstoff.', 'Vitamin A is part of the visual pigment.'),
      D('blut', 'Blut (Vitamin K)', 'Blood (vitamin K)', 'Vitamin K wird für die Blutgerinnung gebraucht.', 'Vitamin K is needed for blood clotting.'),
      D('haut', 'Haut (Vitamin D, C)', 'Skin (vitamins D, C)', 'Mit Sonnenlicht bildet die Haut Vitamin D. Vitamin C hilft beim Aufbau von Bindegewebe.', 'With sunlight the skin makes vitamin D. Vitamin C helps to build connective tissue.'),
    ],
  },
  mineral: {
    name: L('Mineralstoffe', 'Minerals'), short: L('Mineralstoffe', 'minerals'), energy: 0, foods: ['kaese', 'linsen', 'brokkoli'],
    duties: [
      D('knochen', 'Knochen (Calcium)', 'Bones (calcium)', 'Calcium macht Knochen und Zähne fest.', 'Calcium makes bones and teeth hard.'),
      D('blut', 'Blut (Eisen)', 'Blood (iron)', 'Eisen steckt im Hämoglobin.', 'Iron is part of haemoglobin.'),
      D('hals', 'Schilddrüse (Iod)', 'Thyroid (iodine)', 'Die Schilddrüse braucht Iod für ihre Hormone.', 'The thyroid needs iodine for its hormones.'),
    ],
  },
  ballast: {
    name: L('Ballaststoffe', 'Dietary fibre'), short: L('Ballaststoffe', 'fibre'), energy: 8, foods: ['vollkornbrot', 'linsen', 'apfel'],
    duties: [
      D('darm', 'Dünndarm', 'Small intestine', 'Ballaststoffe werden hier nicht zerlegt.', 'Fibre is not broken down here.'),
      D('dickdarm', 'Dickdarm', 'Large intestine', 'Darmbakterien nutzen einen Teil davon.', 'Gut bacteria use part of it.'),
      D('magen', 'Satt sein', 'Feeling full', 'Ballaststoffe quellen und füllen den Magen.', 'Fibre swells and fills the stomach.'),
    ],
  },
  wasser: {
    name: L('Wasser', 'Water'), short: L('Wasser', 'water'), energy: 0, foods: ['wasser', 'tomate', 'apfel'],
    duties: [
      D('blut', 'Blut', 'Blood', 'Wasser transportiert Stoffe durch den Körper.', 'Water carries substances through the body.'),
      D('haut', 'Haut', 'Skin', 'Schweiß verdunstet und kühlt.', 'Sweat evaporates and cools.'),
      D('niere', 'Nieren', 'Kidneys', 'Mit dem Urin werden Abfallstoffe ausgeschieden.', 'Waste is removed with the urine.'),
    ],
  },
};

/* ---------- Ein Tag ---------- */
export const PERSONS = ['mika', 'lea'] as const;
export type Person = (typeof PERSONS)[number];
/** erfundene Modellpersonen; Grundumsatz als Spanne in kcal je Tag (Modellwert) */
export const PERSON: Record<Person, { name: string; about: BiText; basal: readonly [number, number]; ref: readonly [number, number] }> = {
  mika: { name: 'Mika', about: L('Junge, 14 Jahre, erfunden', 'boy, 14 years old, made up'), basal: [1550, 1750], ref: [2300, 2900] },
  lea: { name: 'Lea', about: L('Mädchen, 14 Jahre, erfunden', 'girl, 14 years old, made up'), basal: [1300, 1500], ref: [1900, 2500] },
};
export const DOINGS = ['schlafen', 'sitzen', 'schule', 'gehen', 'rad', 'fussball'] as const;
export type Doing = (typeof DOINGS)[number];
/** Faktor auf den Grundumsatz je Stunde (Modellwerte) */
export const DOING: Record<Doing, { name: BiText; factor: number }> = {
  schlafen: { name: L('Schlafen', 'sleeping'), factor: 0.95 },
  sitzen: { name: L('Sitzen', 'sitting'), factor: 1.4 },
  schule: { name: L('Schule (sitzen)', 'school (sitting)'), factor: 1.4 },
  gehen: { name: L('Gehen', 'walking'), factor: 3 },
  rad: { name: L('Radfahren', 'cycling'), factor: 6 },
  fussball: { name: L('Fußball', 'football'), factor: 7 },
};
export const ACTIVITIES = ['gehen', 'rad', 'fussball'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const activities = (text: string): Activity[] => ACTIVITIES.filter((a) => text.split('.').includes(a));
export interface Slot {
  from: number;
  to: number;
  doing: Doing;
}
/** 24 Stunden als Abschnitte; Bewegung ersetzt Sitzen */
export function day(list: readonly Activity[]): Slot[] {
  const walk = list.includes('gehen') ? 'gehen' : 'sitzen';
  const plan: [number, number, Doing][] = [
    [0, 7, 'schlafen'],
    [7, 7.5, 'sitzen'],
    [7.5, 8, walk],
    [8, 13, 'schule'],
    [13, 13.5, walk],
    [13.5, 15, 'sitzen'],
    [15, 16, list.includes('rad') ? 'rad' : 'sitzen'],
    [16, 17, 'sitzen'],
    [17, 18.5, list.includes('fussball') ? 'fussball' : 'sitzen'],
    [18.5, 22, 'sitzen'],
    [22, 24, 'schlafen'],
  ];
  return plan.map(([from, to, doing]) => ({ from, to, doing }));
}
export const slotAt = (slots: readonly Slot[], h: number): Slot => slots.find((s) => h >= s.from && h < s.to) ?? slots[slots.length - 1]!;
/** Tagesmittel der Faktoren (PAL im Modell) */
export const palOf = (slots: readonly Slot[]): number => slots.reduce((a, s) => a + (s.to - s.from) * DOING[s.doing].factor, 0) / 24;
export const round = (x: number, step: number): number => Math.round(x / step) * step;
export interface Turnover {
  basal: readonly [number, number];
  total: readonly [number, number];
  pal: number;
}
export function turnover(p: Person, list: readonly Activity[]): Turnover {
  const pal = palOf(day(list));
  const b = PERSON[p].basal;
  return { basal: b, total: [round(b[0] * pal, 50), round(b[1] * pal, 50)], pal };
}
export const toKj = (kcal: number): number => round(kcal * KJ_PER_KCAL, 100);

/* ---------- Haltbar machen ---------- */
export const METHODS = ['warm', 'kuehlen', 'gefrieren', 'trocknen', 'erhitzen', 'einlegen'] as const;
export type Method = (typeof METHODS)[number];
export const START = 1000;
/** größte Keimzahl je g im Modell (Nahrung und Platz reichen nicht weiter) */
export const CAP = 1e9;
export const DAYS = 7;
export interface MethodInfo {
  name: BiText;
  short: BiText;
  temp: BiText;
  /** Keimzahl je g zu Beginn */
  start: number;
  /** Verdopplungszeit in Stunden, null = keine Vermehrung */
  doubling: number | null;
  text: BiText;
}
export const METHOD: Record<Method, MethodInfo> = {
  warm: { name: L('warm stehen lassen', 'leave it warm'), short: L('Warm', 'warm'), temp: L('30 °C', '30 °C'), start: START, doubling: 0.5, text: L('Bei Wärme, Wasser und Nahrung verdoppeln sich viele Bakterien etwa alle 30 Minuten.', 'With warmth, water and food many bacteria double about every 30 minutes.') },
  kuehlen: { name: L('Kühlen', 'cooling'), short: L('Kühlen', 'cool'), temp: L('7 °C', '7 °C'), start: START, doubling: 8, text: L('Im Kühlschrank vermehren sich die Keime viel langsamer. Sie hören aber nicht auf.', 'In the fridge germs multiply much more slowly. But they do not stop.') },
  gefrieren: { name: L('Einfrieren', 'freezing'), short: L('Einfrieren', 'freeze'), temp: L('−18 °C', '−18 °C'), start: START, doubling: null, text: L('Im Gefrierfach vermehren sie sich nicht. Sie sterben aber kaum ab und wachsen nach dem Auftauen weiter.', 'In the freezer they do not multiply. But hardly any die, and they grow again after thawing.') },
  trocknen: { name: L('Trocknen', 'drying'), short: L('Trocknen', 'dry'), temp: L('ohne Wasser', 'without water'), start: START, doubling: null, text: L('Ohne Wasser können sich Keime nicht vermehren. Viele überstehen das Trocknen.', 'Without water germs cannot multiply. Many survive drying.') },
  erhitzen: { name: L('Erhitzen, dann kühlen', 'heating, then cooling'), short: L('Erhitzen', 'heat'), temp: L('erst über 70 °C, dann 7 °C', 'first above 70 °C, then 7 °C'), start: 10, doubling: 8, text: L('Starkes Erhitzen tötet die meisten Keime. Einige bleiben, deshalb danach kühlen.', 'Strong heating kills most germs. Some remain, so cool the food afterwards.') },
  einlegen: { name: L('Einlegen', 'pickling'), short: L('Einlegen', 'pickle'), temp: L('in Essig oder Salzlake', 'in vinegar or brine'), start: START, doubling: null, text: L('Säure oder viel Salz hindern die meisten Keime am Vermehren.', 'Acid or a lot of salt stops most germs from multiplying.') },
};
/** Keimzahl je g nach d Tagen: begrenztes Wachstum, anfangs verdoppelt sie sich je Verdopplungszeit */
export function germs(m: Method, days: number): number {
  const { start, doubling } = METHOD[m];
  if (doubling === null) return start;
  const n = (days * 24) / doubling;
  return CAP / (1 + (CAP / start - 1) * 2 ** -n);
}
/** auf zwei geltende Stellen gerundet */
export const coarse = (x: number): number => {
  const k = 10 ** (Math.floor(Math.log10(x)) - 1);
  return Math.round(x / k) * k;
};
