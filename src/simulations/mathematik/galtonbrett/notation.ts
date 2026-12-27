/**
 * Formeln in Fließtext nicht mitten in der Zeile trennen („P(X = 2) = 6 ÷ 16“).
 * Ist eine Formel dafür zu lang, darf sie vor + und − (außerhalb von Klammern)
 * und nach = umbrechen.
 */
export function holdFormulas(s: string, max = 24): string {
  const NB = '\u00a0';
  let depth = 0;
  let bound = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    // Nur Klammern direkt an einem Namen oder Term zählen: „P(X ≤ 2)“, nicht „(in Prozent)“
    if (ch === '(' && (depth > 0 || (i > 0 && !/\s/.test(s[i - 1]!)))) depth++;
    else if (ch === ')' && depth > 0) depth--;
    const nearOp = ch === ' ' && (/[=≈·×÷:+−≤≥]/.test(s[i + 1] ?? '') && s[i + 2] === ' ' ? true : /[=≈·×÷:+−≤≥]/.test(s[i - 1] ?? '') && s[i - 2] === ' ');
    const unit = ch === ' ' && s[i + 1] === '%' && /\d/.test(s[i - 1] ?? '');
    bound += ch === ' ' && (depth > 0 || nearOp || unit) ? NB : ch;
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
        const breakable = d === 0 && ch === NB && (/[+−]/.test(word[i + 1] ?? '') || word[i - 1] === '=');
        out += breakable ? ' ' : ch;
      }
      return out;
    })
    .join(' ');
}
