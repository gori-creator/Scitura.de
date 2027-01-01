/** Modelle zu „Was lebt?“: Kennzeichen, Keimung, Atemversuch, Reaktion auf Licht, Wachstum. */

export const THINGS = ['hund', 'eiche', 'pilze', 'samen', 'schneckenhaus', 'kerze', 'roboter', 'auto', 'kristall', 'virus'] as const;
export type Thing = (typeof THINGS)[number];
export const SIGNS = ['stoff', 'bewegung', 'wachstum', 'fort', 'reiz', 'zellen'] as const;
export type Sign = (typeof SIGNS)[number];
/** ja, ruht (vorhanden, aber gerade fast nicht messbar), aehnlich (sieht nur so aus), nein */
export type Mark = 'ja' | 'ruht' | 'aehnlich' | 'nein';
export type Verdict = 'lebt' | 'ruht' | 'tot' | 'nie' | 'grenzfall';

const M: Record<string, Mark> = { j: 'ja', r: 'ruht', a: 'aehnlich', n: 'nein' };
const row = (s: string): readonly Mark[] => [...s].map((c) => M[c]!);
/** Reihenfolge wie SIGNS */
export const MARKS: Record<Thing, readonly Mark[]> = {
  hund: row('jjjjjj'),
  eiche: row('jjjjjj'),
  pilze: row('jjjjjj'),
  samen: row('rrrrjj'),
  schneckenhaus: row('nnnnnn'),
  kerze: row('aanaan'),
  roboter: row('aannan'),
  auto: row('aannan'),
  kristall: row('nnaann'),
  virus: row('nnnann'),
};
export const VERDICT: Record<Thing, Verdict> = { hund: 'lebt', eiche: 'lebt', pilze: 'lebt', samen: 'ruht', schneckenhaus: 'tot', kerze: 'nie', roboter: 'nie', auto: 'nie', kristall: 'nie', virus: 'grenzfall' };
export const has = (m: Mark): boolean => m === 'ja' || m === 'ruht';
/** Eintrag je Kennzeichen: j, n (selbst entschieden), z (gezeigt), - (offen) */
export const cleanGuess = (s: string): string => SIGNS.map((_, i) => ('jnz'.includes(s[i] ?? '-') ? s[i]! : '-')).join('');
export const setGuess = (s: string, i: number, c: string): string => [...cleanGuess(s)].map((x, k) => (k === i ? c : x)).join('');
export const rightGuess = (t: Thing, i: number, c: string): boolean => (c === 'j') === has(MARKS[t][i]!);
export const score = (t: Thing, s: string): number => [...cleanGuess(s)].filter((c, i) => (c === 'j' || c === 'n') && rightGuess(t, i, c)).length;

/* ---------- Keimung (Gartenbohne), Modellwerte ---------- */
export const JARS = ['feucht', 'trocken', 'kalt', 'gekocht'] as const;
export type Jar = (typeof JARS)[number];
export const DAYS = 10;
const ramp = (d: number, from: number, to: number): number => Math.max(0, Math.min(1, (d - from) / (to - from)));
/** Länge von Wurzel und Spross in cm nach `d` Tagen; nur feucht und warm keimt die Bohne */
export const root = (j: Jar, d: number): number => (j === 'feucht' ? 5 * ramp(d, 2, DAYS) ** 1.2 : 0);
export const shoot = (j: Jar, d: number): number => (j === 'feucht' ? 8 * ramp(d, 4, DAYS) ** 1.5 : 0);
/** Quellung: in feuchter Watte nimmt jeder Samen Wasser auf, auch ein toter */
export const swell = (j: Jar, d: number): number => (j === 'trocken' ? 1 : 1 + 0.28 * ramp(d, 0, 2));

/* ---------- Atemversuch: Gase im geschlossenen Glas (5 Liter), Modellwerte ---------- */
export const PROBES = ['kerze', 'keimend', 'trocken', 'kiesel'] as const;
export type Probe = (typeof PROBES)[number];
export const O2_AIR = 21;
/** Die Kerze erlischt bei rund 16 % Sauerstoff. */
export const O2_OUT = 16;
export const T_OUT = 75;
/** `t` läuft von 0 bis 24: Stunden; bei der Kerze je 5 Sekunden */
export const seconds = (t: number): number => t * 5;
export function oxygen(p: Probe, t: number): number {
  if (p === 'kerze') return O2_AIR - (O2_AIR - O2_OUT) * Math.min(1, seconds(t) / T_OUT);
  if (p === 'keimend') return O2_AIR - t / 6;
  return O2_AIR;
}
/** Paraffin: auf drei verbrauchte Sauerstoff-Teilchen kommen zwei Kohlenstoffdioxid-Teilchen; Keimlinge etwa 1 zu 1 */
export const carbon = (p: Probe, t: number): number => (O2_AIR - oxygen(p, t)) * (p === 'kerze' ? 2 / 3 : 1);
export const burning = (t: number): boolean => seconds(t) < T_OUT;

/* ---------- Reiz: Lampe von −1 (links) bis 1 (rechts) ---------- */
/** Krümmung des Keimlings in Grad: nach einigen Stunden zeigt die Spitze zur Lampe */
export const bend = (lamp: number, h: number): number => 62 * lamp * (1 - Math.exp(-h / 3));

/* ---------- Wachsen ---------- */
/** Zellen in der Lupe: je Tag eine Teilung */
export const cells = (d: number): number => 2 ** Math.round(d);
export const GROW_DAYS = 6;
/** Kristall: Schichten, die sich außen angelagert haben */
export const layers = (d: number): number => 1 + Math.round(d);
/** Teilchen im quadratischen Ausschnitt mit `n` Schichten um den Keim */
export const particles = (d: number): number => (2 * layers(d) + 1) ** 2;
