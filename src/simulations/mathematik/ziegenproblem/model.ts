/**
 * Rechenlogik „Ziegenproblem“ (verallgemeinert auf n Türen): Nach der ersten
 * Wahl öffnet die Moderation alle Türen außer der gewählten und einer weiteren –
 * und dabei nie die Tür mit dem Auto.
 */

/** Welche Tür bleibt neben der gewählten geschlossen? */
export function remainingDoor(doors: number, car: number, chosen: number, random: () => number): number {
  if (chosen !== car) return car;
  const others = Array.from({ length: doors }, (_, i) => i).filter((i) => i !== chosen);
  return others[Math.floor(random() * others.length)]!;
}

/** Türen, die die Moderation öffnet (alle außer gewählter und verbleibender). */
export function openedDoors(doors: number, chosen: number, remaining: number): number[] {
  return Array.from({ length: doors }, (_, i) => i).filter((i) => i !== chosen && i !== remaining);
}

/** Ein komplettes Spiel: Gewinnt „Bleiben“ bzw. „Wechseln“? */
export function playRound(doors: number, random: () => number): { stayWins: boolean; switchWins: boolean } {
  const car = Math.floor(random() * doors);
  const chosen = Math.floor(random() * doors);
  const remaining = remainingDoor(doors, car, chosen, random);
  return { stayWins: chosen === car, switchWins: remaining === car };
}

/** Theoretische Gewinnwahrscheinlichkeiten. */
export function winProbabilities(doors: number): { stay: number; switch: number } {
  return { stay: 1 / doors, switch: (doors - 1) / doors };
}

/**
 * „=“ für Prozentwerte, die beim Runden auf `decimals` Nachkommastellen exakt
 * bleiben (1/4 = 25 %), sonst „≈“ (1/3 ≈ 33,3 %).
 */
export function relationSign(probability: number, decimals = 1): '=' | '≈' {
  const percent = probability * 100;
  const factor = 10 ** decimals;
  return Math.abs(Math.round(percent * factor) / factor - percent) < 1e-9 ? '=' : '≈';
}

/**
 * Variante „Die Moderation weiß nicht, wo das Auto steht“ (Aufgabe 4 im
 * Lernmaterial): Sie öffnet zufällig alle Türen außer der gewählten und einer
 * weiteren. Zeigt sie dabei das Auto, ist das Spiel ungültig (`valid: false`).
 */
export function playRoundUninformed(
  doors: number,
  random: () => number,
): { valid: boolean; stayWins: boolean; switchWins: boolean } {
  const car = Math.floor(random() * doors);
  const chosen = Math.floor(random() * doors);
  const others = Array.from({ length: doors }, (_, i) => i).filter((i) => i !== chosen);
  const remaining = others[Math.floor(random() * others.length)]!;
  const valid = openedDoors(doors, chosen, remaining).every((d) => d !== car);
  return { valid, stayWins: chosen === car, switchWins: remaining === car };
}

/**
 * Theoretische Gewinnchancen, wenn die Moderation nicht weiß, wo das Auto steht,
 * und nur gültige Spiele (Auto nicht versehentlich gezeigt) zählen: Gültig ist
 * ein Spiel mit Wahrscheinlichkeit 2/n; dann gewinnen Bleiben und Wechseln je zur Hälfte.
 */
export function winProbabilitiesUninformed(doors: number): { stay: number; switch: number; valid: number } {
  return { stay: 0.5, switch: 0.5, valid: 2 / doors };
}

/**
 * Wechselgewinn, wenn von n Türen nur k geöffnet werden (die Moderation kennt
 * das Auto) und man zu einer bestimmten der übrigen n − 1 − k Türen wechselt.
 * Für k = n − 2 ergibt sich (n − 1)/n.
 */
export function switchProbabilityPartial(doors: number, opened: number): number {
  return (doors - 1) / (doors * (doors - 1 - opened));
}

/* ---------- Regeln der Moderation (3 Türen, gewählt ist immer Tür 1) ---------- */

export type Rule = 'knows' | 'random' | 'mean' | 'nice' | 'lazy';
export const RULES: readonly Rule[] = ['knows', 'random', 'mean', 'nice', 'lazy'];

/** Ein Feld im Einheitsquadrat: Auto hinter `car` (0–2), Moderation verhält sich so. */
export interface RuleCell {
  car: number;
  /** Geöffnete Tür (1 oder 2) oder null, wenn kein Wechsel angeboten wird. */
  opened: number | null;
  /** Anteil an allen Spielen in Sechsteln. */
  sixths: number;
  /** false: Die zufällig geöffnete Tür zeigt das Auto, das Spiel zählt nicht. */
  valid: boolean;
}

export function ruleCells(rule: Rule): RuleCell[] {
  const cells: RuleCell[] = [];
  for (let car = 0; car < 3; car++) {
    const add = (opened: number | null, sixths: number, valid = true) => cells.push({ car, opened, sixths, valid });
    if (rule === 'random') {
      add(1, 1, car !== 1);
      add(2, 1, car !== 2);
    } else if ((rule === 'mean' && car !== 0) || (rule === 'nice' && car === 0)) add(null, 2);
    else if (car === 0) {
      if (rule === 'lazy') add(2, 2);
      else {
        add(1, 1);
        add(2, 1);
      }
    } else add(car === 1 ? 2 : 1, 2);
  }
  return cells;
}

/** Zählt das Feld zur gefragten Bedingung (Wechsel angeboten, Spiel gültig, ggf. bestimmte Tür offen)? */
export const counts = (c: RuleCell, opened?: number): boolean => c.valid && c.opened !== null && (opened === undefined || c.opened === opened);

export interface Fraction {
  num: number;
  den: number;
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a || 1);
export const fraction = (num: number, den: number): Fraction => {
  const d = gcd(num, den);
  return { num: num / d, den: den / d };
};

/** Exakte bedingte Gewinnchance beim Wechseln bzw. Bleiben unter der Regel. */
export function ruleChance(rule: Rule, opened?: number): { stay: Fraction; switch: Fraction } {
  let all = 0;
  let stay = 0;
  for (const c of ruleCells(rule)) {
    if (!counts(c, opened)) continue;
    all += c.sixths;
    if (c.car === 0) stay += c.sixths;
  }
  return { stay: fraction(stay, all), switch: fraction(all - stay, all) };
}

/** Ein Spiel nach der Regel; `random` liefert erst das Auto, dann das Verhalten der Moderation. */
export function playRule(rule: Rule, random: () => number): RuleCell {
  const car = Math.floor(random() * 3);
  const own = ruleCells(rule).filter((c) => c.car === car);
  return own[own.length > 1 ? Math.floor(random() * own.length) : 0]!;
}

export interface RuleTally {
  games: number;
  /** Spiele, die zur Bedingung zählen */
  counted: number;
  switchWins: number;
  /** getrennt nach geöffneter Tür (Index 1 und 2) */
  byDoor: [{ n: number; w: number }, { n: number; w: number }];
}

export const emptyTally = (): RuleTally => ({
  games: 0,
  counted: 0,
  switchWins: 0,
  byDoor: [
    { n: 0, w: 0 },
    { n: 0, w: 0 },
  ],
});

export function runRule(rule: Rule, count: number, random: () => number, t: RuleTally): void {
  for (let i = 0; i < count; i++) {
    const c = playRule(rule, random);
    t.games++;
    if (!counts(c)) continue;
    const win = c.car !== 0 ? 1 : 0;
    t.counted++;
    t.switchWins += win;
    const d = t.byDoor[c.opened! - 1]!;
    d.n++;
    d.w += win;
  }
}

/* ---------- 100 Türen ---------- */

export const MANY = 100;

/** Autotür und (bei richtiger Wahl) die verbleibende Tür des Spiels Nr. `game`, Türen 0–99. */
export function hundredGame(game: number, chosen: number, make: (seed: number) => () => number): { car: number; remaining: number } {
  const r = make(game * 7717 + 13);
  r();
  const car = Math.floor(r() * MANY);
  return { car, remaining: remainingDoor(MANY, car, chosen, r) };
}

/* ---------- Verwandte Rätsel ---------- */

/** Drei Schachteln mit je zwei Münzen; true = Gold. */
export const BOXES: readonly (readonly [boolean, boolean])[] = [
  [true, true],
  [true, false],
  [false, false],
];

/** Auszählen aller sechs Münzen: Wie oft ist bei Gold in der Hand die andere auch Gold? */
export function bertrand(): Fraction {
  let gold = 0;
  let both = 0;
  for (const box of BOXES)
    for (const k of [0, 1] as const) {
      if (!box[k]) continue;
      gold++;
      if (box[1 - k]) both++;
    }
  return fraction(both, gold);
}

export function drawCoin(random: () => number, fixed?: number): { box: number; coin: 0 | 1; gold: boolean; otherGold: boolean } {
  const box = fixed ?? Math.floor(random() * 3);
  const coin = (random() < 0.5 ? 0 : 1) as 0 | 1;
  return { box, coin, gold: BOXES[box]![coin], otherGold: BOXES[box]![1 - coin]! };
}

/**
 * Drei Gefangene A, B, C: Einer (0–2) wird begnadigt. A fragt nach einem der
 * anderen, der nicht freikommt; bei zwei Möglichkeiten wählt die Wache zufällig.
 */
export function guardRound(random: () => number): { pardoned: number; named: 1 | 2 } {
  const pardoned = Math.floor(random() * 3);
  const named = (pardoned === 0 ? (random() < 0.5 ? 1 : 2) : pardoned === 1 ? 2 : 1) as 1 | 2;
  return { pardoned, named };
}

/** Wahrscheinlichkeiten, wenn die Wache „B“ genannt hat. */
export const PRISONERS = { a: { num: 1, den: 3 }, c: { num: 2, den: 3 } } as const;
