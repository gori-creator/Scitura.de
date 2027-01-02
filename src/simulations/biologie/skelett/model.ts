/** Rechenmodell: Knochen zuordnen, Stoffe im Knochen, Stoß an der Wirbelsäule, Heben, gleiche Knochen bei Tieren. */

/* ---------- Knochen finden ---------- */
export const BONES = 10;
const LETTERS = 'abcdefghij';
/** Stand als Text: je Nummer der Buchstabe des gewählten Namens oder „-“ */
export const nameAt = (state: string, spot: number): number => LETTERS.indexOf(state[spot] ?? '-');
export function withName(state: string, spot: number, name: number): string {
  const a = state.padEnd(BONES, '-').slice(0, BONES).split('');
  a[spot] = LETTERS[name] ?? '-';
  return a.join('');
}
export const found = (state: string): number => Array.from({ length: BONES }, (_, i) => nameAt(state, i) === i).filter(Boolean).length;
/** nächste Nummer, die noch nicht stimmt; im Aufgabenmodus die nächste ohne Antwort */
export function nextSpot(state: string, spot: number, hidden: boolean): number {
  for (let k = 1; k <= BONES; k++) {
    const j = (spot + k + BONES) % BONES;
    const n = nameAt(state, j);
    if (hidden ? n < 0 : n !== j) return j;
  }
  return (spot + 1) % BONES;
}
/** Knochen einer Hand: Handwurzel, Mittelhand, Finger */
export const HAND = [8, 5, 14] as const;
export const VERTEBRAE = { neck: 7, chest: 12, loin: 5 } as const;

/* ---------- Im Knochen ---------- */
export const LOAD_MAX = 500;
/** Anteile nach Gewicht: Mineral, Fasern, Wasser */
export const PARTS = { mineral: 65, fibre: 25, water: 10 } as const;
/** 0 unbehandelt, 1 in Essig, 2 ausgeglüht */
export const has = (kind: number): { mineral: boolean; fibre: boolean } => ({ mineral: kind !== 1, fibre: kind !== 2 });
/** der ausgeglühte Knochen bricht ab dieser Last (g) */
export const BREAK = 100;
export const broken = (kind: number, load: number): boolean => kind === 2 && load >= BREAK;
/** Neigung am Ende in Grad */
export const bend = (kind: number, load: number): number => (kind === 1 ? 85 * (load / LOAD_MAX) ** 0.7 : kind === 0 ? (3 * load) / LOAD_MAX : 0);

/* ---------- Federn ---------- */
export const DROP = 5;
/** Federweg in cm: Bandscheiben dünn oder dick, Form gerade oder geschwungen */
export const travel = (curved: boolean, thick: boolean): number => (thick ? 1.5 : 1) + (curved ? 2.5 : 0);
/** Stoß als Vielfaches des Gewichts */
export const shock = (way: number, drop = DROP): number => 1 + drop / way;
export const combo = (curved: boolean, thick: boolean): number => (curved ? 2 : 0) + (thick ? 1 : 0);
export const tested = (state: string, i: number): boolean => state[i] === '1';
export function withTest(state: string, i: number): string {
  const a = state.padEnd(4, '0').slice(0, 4).split('');
  a[i] = '1';
  return a.join('');
}

/* ---------- Heben ---------- */
/** Abstand der Rückenmuskeln von der Mitte der Wirbelsäule in cm */
export const LEVER = 5;
/** Zug der Rückenmuskeln, ausgedrückt als Masse, die gleich stark zieht (kg) */
export const pull = (load: number, distance: number): number => (load * distance) / LEVER;

/* ---------- Tierskelette ---------- */
export const SAME = 6;
/** Nummer, die an Knochen k steht (ab 0) */
export const MARK = [3, 0, 4, 1, 5, 2] as const;
export const foundAt = (state: string, animal: number, bone: number): number | null => {
  const c = state[animal * SAME + bone];
  return c === undefined || c === '-' ? null : Number(c);
};
export function withFind(state: string, animal: number, bone: number, spot: number): string {
  const a = state.padEnd(2 * SAME, '-').slice(0, 2 * SAME).split('');
  a[animal * SAME + bone] = String(spot);
  return a.join('');
}
export const findOk = (state: string, animal: number, bone: number): boolean | null => {
  const s = foundAt(state, animal, bone);
  return s === null ? null : MARK[bone] === s;
};
