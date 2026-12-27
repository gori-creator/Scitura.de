/**
 * Eingaben in Aufgaben: Tausendertrennung gelten lassen.
 *
 * Bei Lösungen ab 1000 schreiben viele „28 800“, „28.800“ oder „28,800“. Ohne
 * diese Hilfe wird daraus 28,8 oder „keine Zahl“. Zusammengefasst werden nur
 * saubere Dreiergruppen, und nur wenn die Lösung vom Betrag her mindestens 1000 ist:
 * „1.250“ bleibt bei der Lösung 1,25 eine Dezimalzahl. Ist die Lösung keine ganze
 * Zahl, dürfen Nachkommastellen folgen („1.027,6“).
 */
export function joinThousands(input: string, answer: unknown): string {
  if (typeof answer !== 'number' || !Number.isFinite(answer) || Math.abs(answer) < 999.5) return input;
  const m = /^\s*([+\-−]?)(\d{1,3}(?:([.,'’\s])\d{3})(?:\3\d{3})*)(?=$|[^\d.,]|([.,])\d)/u.exec(input);
  if (!m) return input;
  if (m[4] !== undefined && (m[4] === m[3] || Number.isInteger(answer))) return input;
  return m[1]! + m[2]!.replace(/\D/g, '') + input.slice(m[0].length);
}
