/**
 * Werte in Texte einsetzen, mit Einzahl und Mehrzahl.
 *
 * `{n}` setzt den Wert ein, `{n|Zug|Züge}` wählt danach das Wort: die erste Form
 * nur, wenn der (bereits formatierte) Wert genau „1“ ist.
 */
export type FillVars = Record<string, string | number>;

export const fill = (s: string, vars: FillVars = {}): string =>
  s
    .replace(/\{(\w+)\|([^|{}]*)\|([^|{}]*)\}/g, (_m: string, k: string, one: string, many: string) => (String(vars[k]) === '1' ? one : many))
    .replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));

/** Zahl mit passendem Wort für direkt gebaute Texte: `count(1, 'Wert', 'Werte')` ergibt „1 Wert“. */
export const count = (n: number | string, one: string, many: string): string => `${n} ${String(n) === '1' ? one : many}`;
