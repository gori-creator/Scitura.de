/** Rechnungen „Stickstoffkreislauf“: Wege, Bodenbakterien, Topfversuch, Acker, weltweite Zufuhr. */

/* ---------- Reise ---------- */
export const PLACES = ['luft', 'ammonium', 'nitrat', 'pflanze', 'tier', 'reste', 'wasser'] as const;
export type Place = (typeof PLACES)[number];
export interface Way {
  /** ein Zeichen für den Link */
  id: string;
  from: Place;
  to: Place;
}
export const WAYS: readonly Way[] = [
  { id: 'a', from: 'luft', to: 'ammonium' },
  { id: 'b', from: 'luft', to: 'nitrat' },
  { id: 'c', from: 'ammonium', to: 'nitrat' },
  { id: 'd', from: 'ammonium', to: 'pflanze' },
  { id: 'e', from: 'nitrat', to: 'pflanze' },
  { id: 'f', from: 'nitrat', to: 'luft' },
  { id: 'g', from: 'nitrat', to: 'wasser' },
  { id: 'h', from: 'pflanze', to: 'tier' },
  { id: 'i', from: 'pflanze', to: 'reste' },
  { id: 'j', from: 'tier', to: 'reste' },
  { id: 'k', from: 'reste', to: 'ammonium' },
  { id: 'l', from: 'wasser', to: 'luft' },
  { id: 'm', from: 'wasser', to: 'reste' },
];
export const TRIP = 24;
/** gültige Schritte ab der Luft; unpassende Zeichen beenden die Spur */
export function trip(text: string): Way[] {
  const out: Way[] = [];
  let here: Place = 'luft';
  for (const c of text) {
    const w = WAYS.find((x) => x.id === c && x.from === here);
    if (!w) break;
    out.push(w);
    here = w.to;
  }
  return out;
}
export const choices = (from: Place): readonly Way[] => WAYS.filter((w) => w.from === from);

/* ---------- Bodenbakterien ---------- */
/** höchster Sauerstoffgehalt der Bodenluft in % */
export const AIR = 20;
export interface Stock {
  nh: number;
  no: number;
  gas: number;
}
export const nitrify = (o: number): number => 0.25 * Math.min(1, o / AIR);
export const denitrify = (o: number): number => 0.25 * Math.max(0, 1 - o / AIR);
export function day(s: Stock, o: number): Stock {
  const up = s.nh * nitrify(o);
  const off = s.no * denitrify(o);
  return { nh: s.nh - up, no: s.no + up - off, gas: s.gas + off };
}

/* ---------- Topfversuch ---------- */
export const WEEKS = 8;
export interface Pot {
  clover: boolean;
  bacteria: boolean;
  fertiliser: boolean;
}
/** acht Töpfe: erst Klee, dann Gras; je ohne alles, mit Bakterien, mit Dünger, mit beidem */
export const POTS: readonly Pot[] = [true, false].flatMap((clover) => [0, 1, 2, 3].map((k) => ({ clover, bacteria: k % 2 === 1, fertiliser: k >= 2 })));
export const fed = (p: Pot): boolean => p.fertiliser || (p.clover && p.bacteria);
/** Größe 0 … 1 nach t Wochen */
export const size = (p: Pot, t: number): number => 0.25 + (fed(p) ? 0.75 : 0.13) * (1 - Math.exp(-((t / 4) ** 2)));
/** Knöllchen 0 … 1; mit viel Dünger bildet Klee wenige */
export const nodules = (p: Pot): number => (p.clover && p.bacteria ? (p.fertiliser ? 0.25 : 1) : 0);

/* ---------- Acker ---------- */
export const CROPS = ['w', 'm', 'k'] as const;
export type Crop = (typeof CROPS)[number];
export const TOP: Record<Crop, number> = { w: 160, m: 180, k: 80 };
export const FIX = 100;
export const AIRBORNE = 10;
export const COVER = 20;
export interface Year {
  crop: Crop;
  fertiliser: number;
  fix: number;
  harvest: number;
  cover: number;
  leach: number;
}
/** Anteil des Angebots, den die Ernte höchstens aufnimmt */
const USE = 0.85;
export function year(crop: Crop, dose: number, cover: boolean): Year {
  const fertiliser = crop === 'k' ? 0 : dose;
  const fix = crop === 'k' ? FIX : 0;
  const supply = fertiliser + fix + AIRBORNE;
  const harvest = Math.min(TOP[crop], supply * USE);
  const rest = supply - harvest;
  const kept = cover ? Math.min(COVER, rest) : 0;
  return { crop, fertiliser, fix, harvest, cover: kept, leach: rest - kept };
}
export const rotation = (text: string): Crop[] => Array.from({ length: 4 }, (_, i) => (CROPS as readonly string[]).includes(text[i] ?? '') ? (text[i] as Crop) : 'w');
/** mg Nitrat je L aus kg N je ha und mm Sickerwasser */
export const nitrate = (leach: number, water: number): number => (443 * leach) / water;
export const LIMIT = 50;

/* ---------- Welt ---------- */
/** Millionen t Stickstoff im Jahr */
export const SOURCES = [
  { id: 'land', amount: 58, human: false },
  { id: 'blitz', amount: 5, human: false },
  { id: 'meer', amount: 140, human: false },
  { id: 'fabrik', amount: 120, human: true },
  { id: 'rest', amount: 90, human: true },
] as const;
export type Source = (typeof SOURCES)[number]['id'];
export const isOn = (text: string, i: number): boolean => text[i] !== '0';
export const total = (text: string, human?: boolean): number => SOURCES.reduce((s, x, i) => s + (isOn(text, i) && (human === undefined || x.human === human) ? x.amount : 0), 0);
