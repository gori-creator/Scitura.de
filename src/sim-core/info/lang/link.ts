/**
 * Kompakte Schreibweise eines Programms für Links (eine Zeile, ohne Steuerzeichen).
 *
 * Zeilen werden durch `|` getrennt, je 4 Leerzeichen Einrückung am Zeilenanfang
 * werden zu einem `>`. Im Inhalt werden `\`, `|` und ein führendes `>` mit `\`
 * geschützt. Beim Öffnen eines Links wird das Programm nur gelesen, nie
 * ausgeführt (docs/agenten/QUALITAET-INFORMATIK.md 3.5).
 */

export function encodeSource(source: string): string {
  return source
    .replace(/\r\n?/g, '\n')
    .replace(/\t/g, '    ')
    .split('\n')
    .map((line) => {
      const trimmed = line.replace(/\s+$/, '');
      const spaces = trimmed.length - trimmed.trimStart().length;
      const levels = Math.floor(spaces / 4);
      let rest = ' '.repeat(spaces - levels * 4) + trimmed.trimStart();
      rest = rest.replace(/\\/g, '\\\\').replace(/\|/g, '\\|');
      if (rest.startsWith('>')) rest = '\\' + rest;
      return '>'.repeat(levels) + rest;
    })
    .join('|')
    .replace(/\|+$/, '');
}

export function decodeSource(encoded: string): string {
  const lines: string[] = [];
  let cur = '';
  let i = 0;
  let atStart = true;
  let levels = 0;
  while (i < encoded.length) {
    const ch = encoded[i]!;
    if (atStart && ch === '>') {
      levels++;
      i++;
      continue;
    }
    if (atStart) {
      cur = '    '.repeat(levels);
      atStart = false;
    }
    if (ch === '\\' && i + 1 < encoded.length) {
      cur += encoded[i + 1];
      i += 2;
      continue;
    }
    if (ch === '|') {
      lines.push(cur);
      cur = '';
      levels = 0;
      atStart = true;
      i++;
      continue;
    }
    cur += ch;
    i++;
  }
  if (atStart) cur = '    '.repeat(levels);
  lines.push(cur);
  return lines.join('\n').replace(/\s+$/, '');
}
