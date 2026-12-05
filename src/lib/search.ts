/**
 * Suchregel für die Schnellsuche (Lupe, Startseite, Fachseiten) und den Katalog – beide
 * nutzen genau diese Funktionen, damit „Alle Treffer anzeigen“ dieselben Treffer zeigt.
 *
 * Verzeihend gegenüber Schreibweisen:
 * - Groß/klein, Akzente und ß sind egal („grosse zahlen“ findet „Gesetz der großen Zahlen“).
 * - ae/oe/ue gelten wie ä/ö/ü („Brueche“ findet „Brüche“), π wie „pi“.
 * - Satzzeichen trennen nur Wörter („Pendel?“, „Box-Plot“, „sin(x)“).
 * - Einfache Endungen dürfen fehlen oder zu viel sein („Dreiecke“, „Vektoren“, „lenses“).
 * - „Klasse 8“, „8. Klasse“, „Jahrgang 8“, „grade 8“, „year 8“ filtern nach der Klassenstufe.
 * - Ohne genaue Treffer helfen ähnliche Schreibweisen weiter („Pendl“, „Parabell“).
 */

/** Text für den Vergleich vereinheitlichen. */
export function normalizeSearch(text: string, lang = 'de'): string {
  return (
    text
      .toLocaleLowerCase(lang)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/ß/g, 'ss')
      .replace(/π/g, 'pi')
      // ä → a (oben), ae → a: beide Schreibweisen fallen zusammen
      .replace(/([aou])e/g, '$1')
  );
}

/** Suchbegriff in einzelne, vereinheitlichte Wörter zerlegen (Satzzeichen trennen nur). */
export function searchWords(query: string, lang = 'de'): string[] {
  return normalizeSearch(query, lang)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/** Zerlegte Suchanfrage: Wörter und (falls angegeben) die Klassenstufe. */
export interface ParsedQuery {
  words: string[];
  grade: number | null;
}

// „Klasse 8“, „Kl. 8“, „Jahrgang 8“, „Jgst 8“, „Stufe 8“, „grade 8“, „class 8“, „year 8“ (nach dem
// Vereinheitlichen). „year“ meint wie „grade“ die deutsche Klassenstufe (deutsche Schulen mit Englisch).
const GRADE_WORD = '(?:klassen?|kl|jahrgangs?(?:stufe)?|jgst|stufe|grade|class|year|yr)';
const GRADE_BEFORE = new RegExp(`(?:^|[^\\p{L}\\p{N}])${GRADE_WORD}[^\\p{L}\\p{N}]*(\\d{1,2})(?![\\p{N}])`, 'u');
// „8. Klasse“, „8th grade“
const GRADE_AFTER = new RegExp(`(?:^|[^\\p{L}\\p{N}])(\\d{1,2})(?:st|nd|rd|th)?[^\\p{L}\\p{N}]*${GRADE_WORD}(?![\\p{L}])`, 'u');

/** Suchanfrage zerlegen: Klassenstufe herauslösen, Rest in Wörter. */
export function parseQuery(query: string, lang = 'de'): ParsedQuery {
  let text = normalizeSearch(query, lang);
  let grade: number | null = null;
  const m = GRADE_BEFORE.exec(text) ?? GRADE_AFTER.exec(text);
  if (m) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 13) {
      grade = n;
      text = text.slice(0, m.index) + ' ' + text.slice(m.index + m[0].length);
    }
  }
  return { words: text.split(/[^\p{L}\p{N}]+/u).filter(Boolean), grade };
}

/** Passt die Klassenstufe (null = keine angegeben) zum Bereich von–bis? */
export function matchesGrade(grade: number | null, from: number, to: number): boolean {
  return grade === null || (from <= grade && grade <= to);
}

// Endungen, die beim Vergleich fehlen dürfen (Mehrzahl, Beugung) – längste zuerst
const ENDINGS = ['ern', 'en', 'er', 'es', 'e', 'n', 's'];

/** Wortformen, unter denen ein Suchwort auch gefunden wird (das Wort selbst zuerst). */
export function wordForms(word: string): string[] {
  const forms = [word];
  for (const end of ENDINGS) {
    // Stamm mindestens 5 Buchstaben, sonst passt zu viel („Masse“ → „Mass“ fände „Maßstab“)
    if (word.endsWith(end) && word.length - end.length >= 5) forms.push(word.slice(0, -end.length));
  }
  return forms;
}

/** Kommen alle Wörter (oder eine ihrer Formen) im (bereits vereinheitlichten) Text vor? */
export function matchesWords(normalizedText: string, words: readonly string[]): boolean {
  return words.every((w) => wordForms(w).some((f) => normalizedText.includes(f)));
}

/** Wörter eines (bereits vereinheitlichten) Textes, für den Vergleich ähnlicher Schreibweisen. */
export function textTokens(normalizedText: string): string[] {
  return [...new Set(normalizedText.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3))];
}

/** Abstand zweier Wörter (Einfügen, Löschen, Ersetzen, Vertauschen), abgebrochen ab max + 1. */
export function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, prev2[j - 2]! + 1);
      cur.push(d);
      rowMin = Math.min(rowMin, d);
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length]!;
}

/**
 * Kleinster Abstand des Worts zu einem beliebigen Stück von `text` (für zusammengesetzte
 * Wörter: „pendl“ steckt fast in „fadenpendel“). Abgebrochen ab max + 1.
 */
export function partDistance(word: string, text: string, max: number): number {
  // Zeile = Wort, Spalte = Text; Anfang im Text ist frei (erste Zeile 0)
  let prev = new Array<number>(text.length + 1).fill(0);
  for (let i = 1; i <= word.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= text.length; j++) {
      const d = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (word[i - 1] === text[j - 1] ? 0 : 1));
      cur.push(d);
      rowMin = Math.min(rowMin, d);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return Math.min(...prev);
}

/**
 * Abstand der Suchwörter zum Text bei ähnlicher Schreibweise (kleiner = ähnlicher,
 * Infinity = passt nicht). Je Wort: genau enthalten 0; sonst Tippfehler zu einem ganzen
 * Wort des Textes (1 Fehler, ab 9 Buchstaben 2); zu einem Stück eines Worts (zusammengesetzte
 * Wörter, „pendl“ in „fadenpendel“) zählt einen halben Fehler mehr. Wörter unter
 * 4 Buchstaben müssen genau passen.
 */
export function fuzzyScore(normalizedText: string, tokens: readonly string[], words: readonly string[]): number {
  let sum = 0;
  for (const w of words) {
    if (wordForms(w).some((f) => normalizedText.includes(f))) continue;
    if (w.length < 4) return Infinity;
    const max = w.length >= 9 ? 2 : 1;
    let best = Infinity;
    for (const t of tokens) {
      if (t.length < w.length - max) continue;
      const d = editDistance(w, t, max);
      if (d <= max) best = Math.min(best, d);
      else {
        const p = partDistance(w, t, max);
        if (p <= max) best = Math.min(best, p + 0.5);
      }
      if (best <= 1) break;
    }
    if (best === Infinity) return Infinity;
    sum += best;
  }
  return sum;
}

/** Passt der Text bei ähnlicher Schreibweise? */
export function matchesWordsFuzzy(normalizedText: string, tokens: readonly string[], words: readonly string[]): boolean {
  return fuzzyScore(normalizedText, tokens, words) < Infinity;
}

/**
 * Treffer bei ähnlicher Schreibweise: nur die ähnlichsten (kleinster Abstand), damit
 * „Parabell“ die Parabeln findet und nicht alles mit „parallel“.
 */
export function fuzzyBest<T>(items: readonly T[], text: (item: T) => string, tokens: (item: T) => readonly string[], words: readonly string[]): T[] {
  if (!words.length) return [];
  const scored = items.map((item) => ({ item, score: fuzzyScore(text(item), tokens(item), words) })).filter((x) => x.score < Infinity);
  if (!scored.length) return [];
  const min = Math.min(...scored.map((x) => x.score));
  return scored.filter((x) => x.score === min).map((x) => x.item);
}
