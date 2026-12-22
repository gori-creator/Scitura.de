/**
 * Fehler der Lehrsprache mit Meldungen in ganzen Sätzen (Deutsch und Englisch).
 *
 * Regel (docs/agenten/QUALITAET-INFORMATIK.md 2.2): Zeile nennen, Hinweis geben,
 * keine Parser-Fachsprache. Jeder Fehler hat einen festen Code, damit Tests und
 * Simulationen ihn erkennen, und Angaben (`params`) für den Satz.
 */
import type { Lang } from '../../../i18n/config';

export type ErrorKind = 'syntax' | 'runtime' | 'limit';

export type ErrorParams = Record<string, string | number>;

export class LangError extends Error {
  constructor(
    readonly code: string,
    readonly kind: ErrorKind,
    /** Zeile (1-basiert), 0 = ganzes Programm. */
    public line: number,
    readonly params: ErrorParams = {},
  ) {
    super(`${code} (Zeile ${line})`);
    this.name = 'LangError';
  }
}

/** Fehler eines eingebauten Befehls mit eigenem Satz (z. B. „Wand vor dem Roboter“). */
export function customError(de: string, en: string): LangError {
  return new LangError('custom', 'runtime', 0, { de, en });
}

type Template = { de: string; en: string };

/**
 * Satzvorlagen. `{name}` wird durch die Angabe ersetzt; `{line}` ist die Zeile.
 * Code in Backticks wird in der Oberfläche als Code gesetzt (oder bleibt stehen).
 */
const MESSAGES: Record<string, Template> = {
  // Schreibweise (vor dem Ausführen)
  badChar: {
    de: 'In Zeile {line} steht das Zeichen „{ch}“, das die Lehrsprache nicht kennt.',
    en: 'Line {line} contains the character “{ch}”, which the teaching language does not know.',
  },
  unterminatedString: {
    de: 'In Zeile {line} fehlt das Anführungszeichen am Ende des Textes.',
    en: 'In line {line} the closing quotation mark of the text is missing.',
  },
  badIndent: {
    de: 'In Zeile {line} passt die Einrückung zu keiner Zeile darüber. Rücke genau so weit ein wie die anderen Zeilen desselben Blocks.',
    en: 'The indentation in line {line} does not match any line above. Indent exactly as far as the other lines of the same block.',
  },
  unexpectedIndent: {
    de: 'Zeile {line} ist eingerückt, obwohl davor keine Zeile mit `if`, `while`, `for` oder `def` und Doppelpunkt steht.',
    en: 'Line {line} is indented although there is no line with `if`, `while`, `for` or `def` and a colon before it.',
  },
  expectedIndent: {
    de: 'Nach `{kw} …:` in Zeile {line} muss die nächste Zeile eingerückt sein (4 Leerzeichen).',
    en: 'After `{kw} …:` in line {line} the next line must be indented (4 spaces).',
  },
  missingColon: {
    de: 'In Zeile {line} fehlt der Doppelpunkt am Ende der Zeile mit `{kw}`.',
    en: 'In line {line} the colon at the end of the line with `{kw}` is missing.',
  },
  assignInCondition: {
    de: 'In Zeile {line} steht `=` in der Bedingung. `=` weist einen Wert zu; zum Vergleichen schreibt man `==`.',
    en: 'Line {line} has `=` in the condition. `=` assigns a value; to compare, write `==`.',
  },
  unclosed: {
    de: 'In Zeile {line} wird die Klammer „{open}“ nicht wieder geschlossen.',
    en: 'In line {line} the bracket “{open}” is never closed.',
  },
  unexpectedClose: {
    de: 'In Zeile {line} steht eine schließende Klammer „{ch}“ zu viel.',
    en: 'Line {line} has one closing bracket “{ch}” too many.',
  },
  unexpected: {
    de: 'Zeile {line} ist bei „{tok}“ nicht verständlich. Prüfe Klammern, Kommas und Rechenzeichen.',
    en: 'Line {line} cannot be understood at “{tok}”. Check brackets, commas and operators.',
  },
  expectedExpr: {
    de: 'In Zeile {line} fehlt nach „{tok}“ ein Wert oder eine Rechnung.',
    en: 'In line {line} a value or calculation is missing after “{tok}”.',
  },
  elseWithoutIf: {
    de: 'Zu `{kw}` in Zeile {line} gehört ein `if` direkt darüber, gleich weit eingerückt.',
    en: '`{kw}` in line {line} needs an `if` directly above it with the same indentation.',
  },
  badTarget: {
    de: 'In Zeile {line} steht links vom `=` etwas, dem man keinen Wert zuweisen kann. Links steht ein Variablenname (oder `liste[i]`).',
    en: 'In line {line} the left side of `=` cannot receive a value. The left side must be a variable name (or `list[i]`).',
  },
  breakOutside: {
    de: '`{kw}` in Zeile {line} steht außerhalb einer Schleife.',
    en: '`{kw}` in line {line} is outside of a loop.',
  },
  returnOutside: {
    de: '`return` in Zeile {line} steht außerhalb eines eigenen Befehls (`def`).',
    en: '`return` in line {line} is outside of a function (`def`).',
  },
  defNotTop: {
    de: '`def` in Zeile {line} muss ganz links stehen, nicht eingerückt.',
    en: '`def` in line {line} must start at the left edge, not indented.',
  },
  forSyntax: {
    de: 'In Zeile {line} hat die `for`-Schleife nicht die Form `for i in range(n):` oder `for x in liste:`.',
    en: 'In line {line} the `for` loop does not have the form `for i in range(n):` or `for x in list:`.',
  },
  defSyntax: {
    de: 'In Zeile {line} hat `def` nicht die Form `def name(a, b):`.',
    en: 'In line {line} `def` does not have the form `def name(a, b):`.',
  },
  unsupported: {
    de: '„{what}“ in Zeile {line} gibt es in der Lehrsprache nicht.',
    en: '“{what}” in line {line} does not exist in the teaching language.',
  },
  keywordArg: {
    de: 'In Zeile {line}: Benannte Angaben wie `{name}=` gibt es in der Lehrsprache nicht.',
    en: 'In line {line}: named arguments such as `{name}=` do not exist in the teaching language.',
  },
  reservedName: {
    de: '`{name}` in Zeile {line} ist ein reserviertes Wort und kann kein Name sein.',
    en: '`{name}` in line {line} is a reserved word and cannot be used as a name.',
  },
  duplicateParam: {
    de: 'In Zeile {line} kommt die Angabe „{name}“ zweimal vor.',
    en: 'In line {line} the parameter “{name}” appears twice.',
  },
  tooLong: {
    de: 'Das Programm ist zu lang (höchstens {max} Zeichen).',
    en: 'The program is too long (at most {max} characters).',
  },
  // Beim Ausführen
  unknownName: {
    de: 'In Zeile {line} kenne ich den Namen „{name}“ nicht. Wurde ihm vorher ein Wert zugewiesen oder ist er falsch geschrieben?',
    en: 'In line {line} the name “{name}” is unknown. Was it assigned a value before, or is it misspelt?',
  },
  unboundLocal: {
    de: 'In Zeile {line} wird „{name}“ im eigenen Befehl benutzt, bevor es dort einen Wert bekommt.',
    en: 'In line {line} “{name}” is used inside the function before it gets a value there.',
  },
  notCallable: {
    de: 'In Zeile {line}: {what} ist kein Befehl und lässt sich nicht mit Klammern aufrufen.',
    en: 'In line {line}: {what} is not a function and cannot be called with brackets.',
  },
  callNeedsParens: {
    de: 'In Zeile {line} steht „{name}“ ohne Klammern. Zum Ausführen schreibt man `{name}()`.',
    en: 'Line {line} has “{name}” without brackets. To run it, write `{name}()`.',
  },
  argCount: {
    de: 'In Zeile {line}: „{name}“ braucht {want} in den Klammern, angegeben: {got}.',
    en: 'In line {line}: “{name}” needs {want} in the brackets, given: {got}.',
  },
  typeOp: {
    de: 'In Zeile {line} lassen sich {a} und {b} nicht durch „{op}“ verknüpfen.',
    en: 'In line {line} {a} cannot be combined with {b} using “{op}”.',
  },
  typeUnary: {
    de: 'In Zeile {line} geht „{op}“ nicht: Der Wert ist {a}.',
    en: 'In line {line} “{op}” does not work: the value is {a}.',
  },
  cannotCompare: {
    de: 'In Zeile {line} lassen sich {a} und {b} nicht der Größe nach vergleichen.',
    en: 'In line {line} {a} cannot be compared by size with {b}.',
  },
  divZero: {
    de: 'In Zeile {line} wird durch null geteilt.',
    en: 'Line {line} divides by zero.',
  },
  indexRange: {
    de: 'In Zeile {line} gibt es den Index {i} nicht: {what} hat {n} Elemente, gültig sind 0 bis {last}.',
    en: 'In line {line} index {i} does not exist: {what} has {n} elements, valid are 0 to {last}.',
  },
  indexEmpty: {
    de: 'In Zeile {line} gibt es den Index {i} nicht: {what} ist leer.',
    en: 'In line {line} index {i} does not exist: {what} is empty.',
  },
  indexType: {
    de: 'In Zeile {line} muss der Index in eckigen Klammern eine ganze Zahl sein. Hier ist er {a}.',
    en: 'In line {line} the index in square brackets must be a whole number. Here it is {a}.',
  },
  notIndexable: {
    de: 'In Zeile {line} hat {a} keine Elemente, die man mit [ ] abrufen kann.',
    en: 'In line {line} {a} has no elements that can be accessed with [ ].',
  },
  notIterable: {
    de: 'In Zeile {line} lässt sich {a} nicht Element für Element durchlaufen. Möglich sind eine Liste, ein Text oder `range(…)`.',
    en: 'In line {line} {a} cannot be gone through element by element (only a list, a text or `range(…)`).',
  },
  numberTooBig: {
    de: 'In Zeile {line} wird eine Zahl zu groß für die Lehrsprache.',
    en: 'In line {line} a number gets too large for the teaching language.',
  },
  listTooLong: {
    de: 'In Zeile {line} wird eine Liste länger als {max} Elemente (Grenze der Lehrsprache).',
    en: 'In line {line} a list gets longer than {max} elements (limit of the teaching language).',
  },
  nestLimit: {
    de: 'In Zeile {line} sind Listen zu tief ineinander verschachtelt oder zusammen zu groß (höchstens {max} Ebenen und {n} Elemente). Enthält sich eine Liste selbst?',
    en: 'In line {line} lists are nested too deeply or too large in total (at most {max} levels and {n} elements). Does a list contain itself?',
  },
  tooDeep: {
    de: 'In Zeile {line} sind zu viele Klammern oder Vorzeichen ineinander verschachtelt.',
    en: 'In line {line} too many brackets or signs are nested inside each other.',
  },
  outputLimit: {
    de: 'Angehalten nach {max} Ausgabezeilen (Zeile {line}). Vielleicht endet eine Schleife nie: Ändert sich ihre Bedingung?',
    en: 'Stopped after {max} lines of output (line {line}). Maybe a loop never ends: does its condition change?',
  },
  notInList: {
    de: 'In Zeile {line} wird {a} in der Liste gesucht, kommt dort aber nicht vor.',
    en: 'In line {line} {a} is searched in the list but does not occur there.',
  },
  strTooLong: {
    de: 'In Zeile {line} wird ein Text länger als {max} Zeichen (Grenze der Lehrsprache).',
    en: 'In line {line} a text gets longer than {max} characters (limit of the teaching language).',
  },
  stepLimit: {
    de: 'Angehalten nach {n} Schritten (Schrittgrenze). Vielleicht endet eine Schleife nie: Ändert sich ihre Bedingung?',
    en: 'Stopped after {n} steps (step limit). Maybe a loop never ends: does its condition change?',
  },
  recursionLimit: {
    de: 'In Zeile {line} sind mehr als {n} eigene Befehle gleichzeitig aufgerufen (Aufruftiefe). Fehlt ein Abbruch?',
    en: 'In line {line} more than {n} functions are running at once (call depth). Is a stopping case missing?',
  },
  redefineBuiltin: {
    de: 'In Zeile {line}: „{name}“ ist ein eingebauter Befehl und kann nicht neu festgelegt werden.',
    en: 'In line {line}: “{name}” is a built-in function and cannot be redefined.',
  },
  noMethod: {
    de: 'In Zeile {line} hat {a} keine Methode „{name}“.',
    en: 'In line {line} {a} has no method “{name}”.',
  },
  popEmpty: {
    de: 'In Zeile {line} ist die Liste leer, es gibt nichts zu entfernen.',
    en: 'In line {line} the list is empty, there is nothing to remove.',
  },
  badConvert: {
    de: 'In Zeile {line} lässt sich {a} nicht in {b} umwandeln.',
    en: 'In line {line} {a} cannot be converted to {b}.',
  },
  rangeStep: {
    de: 'In Zeile {line} darf die Schrittweite von `range` nicht 0 sein.',
    en: 'In line {line} the step of `range` must not be 0.',
  },
  emptyArgs: {
    de: 'In Zeile {line} braucht „{name}“ mindestens einen Wert.',
    en: 'In line {line} “{name}” needs at least one value.',
  },
  unpackCount: {
    de: 'In Zeile {line} stehen links {left} Namen, rechts aber {right} Werte.',
    en: 'In line {line} there are {left} names on the left but {right} values on the right.',
  },
};

/** Zusätze an eine Meldung (z. B. „Meintest du …?“). */
const HINTS: Record<string, Template> = {
  didYouMean: { de: 'Meintest du „{hint}“?', en: 'Did you mean “{hint}”?' },
  strPlusNumber: { de: 'Tipp: `str(…)` macht aus einer Zahl einen Text.', en: 'Tip: `str(…)` turns a number into text.' },
};

/**
 * Namen der Werte-Arten. Angaben, die mit `@` beginnen (z. B. `@int`), werden
 * beim Füllen in die Sprache der Oberfläche übersetzt.
 */
const TYPE_NAMES: Record<string, Template> = {
  int: { de: 'eine ganze Zahl', en: 'a whole number' },
  float: { de: 'eine Kommazahl', en: 'a decimal number' },
  str: { de: 'ein Text', en: 'a text' },
  bool: { de: 'ein Wahrheitswert', en: 'a truth value' },
  none: { de: '`None`', en: '`None`' },
  list: { de: 'eine Liste', en: 'a list' },
  range: { de: '`range(…)`', en: '`range(…)`' },
  func: { de: 'ein Befehl', en: 'a function' },
  theList: { de: 'die Liste', en: 'the list' },
  theStr: { de: 'der Text', en: 'the text' },
  theRange: { de: 'der Bereich', en: 'the range' },
  num: { de: 'eine Zahl', en: 'a number' },
  eol: { de: 'Zeilenende', en: 'end of line' },
  indent: { de: 'Einrückung', en: 'indentation' },
  value: { de: 'ein Wert', en: 'a value' },
  oneValue: { de: 'einen Wert', en: 'one value' },
  noValue: { de: 'keinen Wert', en: 'no value' },
};

function fill(template: string, params: ErrorParams, lang: Lang): string {
  return template.replace(/\{(\w+)\}/g, (all, key: string) => {
    if (!(key in params)) return all;
    const value = String(params[key]);
    if (value.startsWith('@count:')) {
      // „@count:2“ → „2 Werte“, „@count:1-3“ → „1 bis 3 Werte“
      const [lo, hi] = value.slice(7).split('-');
      if (hi === undefined) {
        if (lo === '0') return TYPE_NAMES.noValue![lang];
        if (lo === '1') return TYPE_NAMES.oneValue![lang];
        return lang === 'de' ? `${lo} Werte` : `${lo} values`;
      }
      return lang === 'de' ? `${lo} bis ${hi} Werte` : `${lo} to ${hi} values`;
    }
    if (value.startsWith('@')) return TYPE_NAMES[value.slice(1)]?.[lang] ?? value.slice(1);
    return value;
  });
}

/** Meldung als ganzer Satz in der Sprache der Oberfläche. */
export function errorMessage(err: LangError, lang: Lang): string {
  if (err.code === 'custom') {
    const text = String(err.params[lang] ?? err.params.de ?? '');
    return err.line > 0 ? (lang === 'de' ? `Zeile ${err.line}: ${text}` : `Line ${err.line}: ${text}`) : text;
  }
  const template = MESSAGES[err.code];
  const params: ErrorParams = { ...err.params, line: err.line };
  let text = template ? fill(template[lang], params, lang) : `${err.code} (${err.line})`;
  const hintKey = err.params.hintKey;
  if (typeof hintKey === 'string' && HINTS[hintKey]) text += ' ' + fill(HINTS[hintKey]![lang], params, lang);
  return text;
}

/** Ist dieser Code bekannt (für Tests: jeder geworfene Code hat einen Satz)? */
export function hasMessage(code: string): boolean {
  return code === 'custom' || code in MESSAGES;
}

/** Alle Codes mit Satz (für Tests). */
export const ERROR_CODES: readonly string[] = Object.keys(MESSAGES);
