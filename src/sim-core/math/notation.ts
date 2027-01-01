/** Formeln im Fließtext zusammenhalten. */

/**
 * Formeln in Fließtext nicht mitten in der Zeile trennen („p = π“, „2 · sin(3x)“).
 * Ist eine Formel dafür zu lang, darf sie vor + und − (außerhalb von Klammern) und nach = umbrechen;
 * ein kurzes Ergebnis wie „= 36“ bleibt dabei am Gleichheitszeichen.
 */
export function holdFormulas(s: string, max = 24): string {
  const NB = '\u00a0';
  let depth = 0;
  let bound = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    // Nur Klammern direkt an einem Namen oder Term zählen: „sin(2x − 1)“, nicht „(nach rechts positiv)“
    if (ch === '(' && (depth > 0 || (i > 0 && !/\s/.test(s[i - 1]!)))) depth++;
    else if (ch === ')' && depth > 0) depth--;
    const nearOp = ch === ' ' && (/[=≈·×÷:+−<>]/.test(s[i + 1] ?? '') && s[i + 2] === ' ' ? true : /[=≈·×÷:+−<>]/.test(s[i - 1] ?? '') && s[i - 2] === ' ');
    bound += ch === ' ' && (depth > 0 || nearOp) ? NB : ch;
  }
  return bound
    .split(' ')
    .map((word) => {
      if (word.length <= max) return word;
      let d = 0;
      let out = '';
      for (let i = 0; i < word.length; i++) {
        const ch = word[i]!;
        if (ch === '(') d++;
        else if (ch === ')') d--;
        const breakable = d === 0 && ch === NB && (/[+−]/.test(word[i + 1] ?? '') || (word[i - 1] === '=' && word.length - i > 4));
        out += breakable ? ' ' : ch;
      }
      return out;
    })
    .join(' ');
}

/** Wie `holdFormulas`, dazu bleiben „sin α“, „cos 60°“ und „tan⁻¹(…)“ beisammen. */
export const holdTrig = (s: string): string => holdFormulas(s.replace(/(sin|cos|tan)(²?) (?=[α−\d(])/g, '$1$2\u00a0').replace(/([\dπ]) (?=(cm|m|rad|%)(?![a-zäöü]))/g, '$1\u00a0'));
