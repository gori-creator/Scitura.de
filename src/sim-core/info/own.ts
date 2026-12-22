/**
 * Eigene Zahlenlisten: Hat das Einlesen etwas weggelassen oder verändert?
 * Trenner sind Leerzeichen, Komma und Strichpunkt. „-5“, „3.5“, „150“ oder
 * mehr Zahlen als erlaubt werden nicht wörtlich übernommen.
 */
export function ownChanged(raw: string, read: readonly number[]): boolean {
  const tokens = raw.split(/[\s,;]+/).filter(Boolean);
  return tokens.length !== read.length || tokens.some((t, i) => !/^\d+$/.test(t) || Number(t) !== read[i]);
}
