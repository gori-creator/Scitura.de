/** Beispielseiten, eingebaute Fehler, Gestaltungen und die Dateien der Beispiel-Website. */
import { txt, type Txt } from '../../../sim-core/info';
import type { Lang } from './common';
import { elementsOf, parse, type Dom, type ElementNode } from './dom';

export const DOC_IDS = ['tier', 'rezept', 'geruest'] as const;
export type DocId = (typeof DOC_IDS)[number];
export const docId = (s: string): DocId => ((DOC_IDS as readonly string[]).find((d) => d === s) as DocId | undefined) ?? 'tier';

const same = (s: string): Txt => txt(s, s);
const li = (de: string, en: string, cls = ''): Txt => txt(`  <li${cls}>${de}</li>`, `  <li${cls}>${en}</li>`);
const KEY = ' class="wichtig"';
const KEY_EN = ' class="key"';
/** Name der Klasse in den Beispielen (auf Englisch ein anderes Wort). */
export const CLASS_NAME: Txt = txt('wichtig', 'key');

export const DOCS: Record<DocId, { name: Txt; address: string; lines: readonly Txt[] }> = {
  tier: {
    name: txt('Steckbrief', 'Profile'),
    address: 'luna.html',
    lines: [
      same('<h1>Luna</h1>'),
      txt('<img src="hund.jpg" alt="brauner Hund">', '<img src="hund.jpg" alt="brown dog">'),
      txt('<p>Ein <strong>junger</strong> Hund.</p>', '<p>A <strong>young</strong> dog.</p>'),
      txt('<h2>Sie mag</h2>', '<h2>She likes</h2>'),
      same('<ul>'),
      li('Bälle', 'balls'),
      txt(`  <li${KEY}>Wasser</li>`, `  <li${KEY_EN}>water</li>`),
      same('</ul>'),
    ],
  },
  rezept: {
    name: txt('Rezept', 'Recipe'),
    address: 'rezept.html',
    lines: [
      txt('<h1>Pfannkuchen</h1>', '<h1>Pancakes</h1>'),
      txt('<img src="teller.jpg" alt="Pfannkuchen">', '<img src="teller.jpg" alt="pancakes">'),
      txt('<p>Für <em>zwei</em> Personen.</p>', '<p>For <em>two</em> people.</p>'),
      same('<ol>'),
      li('Eier und Milch verrühren', 'Stir eggs and milk'),
      txt(`  <li${KEY}>Mehl dazugeben</li>`, `  <li${KEY_EN}>Add flour</li>`),
      li('In der Pfanne backen', 'Bake in the pan'),
      same('</ol>'),
      txt('<p><a href="tipps.html">Mehr Tipps</a></p>', '<p><a href="tipps.html">More tips</a></p>'),
    ],
  },
  geruest: {
    name: txt('Grundgerüst', 'Skeleton'),
    address: 'index.html',
    lines: [
      same('<html>'),
      same('<head>'),
      txt('  <title>Radclub</title>', '  <title>Bike club</title>'),
      same('</head>'),
      same('<body>'),
      txt('  <h1>Willkommen</h1>', '  <h1>Welcome</h1>'),
      txt('  <p>Wir fahren am', '  <p>We ride on'),
      txt('    <strong>Freitag</strong>.</p>', '    <strong>Friday</strong>.</p>'),
      txt(`  <p${KEY}>Helm mitbringen!</p>`, `  <p${KEY_EN}>Bring a helmet!</p>`),
      same('</body>'),
      same('</html>'),
    ],
  },
};
/** Längste Beispielseite in Elementen (Wurzel mitgezählt). */
export const MAX_ELEMENTS = 15;

export const FAULTS = ['ohne', 'titel', 'fett', 'erfunden'] as const;
export type Fault = (typeof FAULTS)[number];
export const faultId = (s: string): Fault => ((FAULTS as readonly string[]).find((f) => f === s) as Fault | undefined) ?? 'ohne';
/** Erfundener Tag-Name für den Fehler „erfunden“. */
export const FAKE_TAG: Txt = txt('titel', 'heading');

/** Quelltext einer Beispielseite, auf Wunsch mit einem Fehler. */
export function sourceOf(id: DocId, fault: Fault, lang: Lang): string[] {
  const lines = DOCS[id].lines.map((l) => l[lang]);
  const change = (find: RegExp, to: string) => {
    const at = lines.findIndex((l) => find.test(l));
    if (at >= 0) lines[at] = lines[at]!.replace(find, to);
  };
  if (fault === 'titel') change(/<\/h1>/, '');
  else if (fault === 'fett') change(/<\/(strong|em)>/, '');
  else if (fault === 'erfunden') {
    change(/<h1>/, `<${FAKE_TAG[lang]}>`);
    change(/<\/h1>/, `</${FAKE_TAG[lang]}>`);
  }
  return lines;
}
export interface DocView {
  id: DocId;
  fault: Fault;
  lines: string[];
  dom: Dom;
  els: ElementNode[];
  /** Gewähltes Element (ab 0). */
  sel: number;
}
export function docView(id: string, fault: string, sel: number, lang: Lang): DocView {
  const doc = docId(id);
  const f = faultId(fault);
  const lines = sourceOf(doc, f, lang);
  const dom = parse(lines.join('\n'));
  const els = elementsOf(dom.root);
  return { id: doc, fault: f, lines, dom, els, sel: Math.min(els.length, Math.max(1, Math.round(sel) || 1)) - 1 };
}
/** Element, das in einer Zeile des Quelltexts beginnt (sonst das umgebende). */
export function elementAt(els: readonly ElementNode[], line: number): number {
  const starts = els.findIndex((e) => e.line === line && e.parent && !e.added);
  if (starts >= 0) return starts;
  let best = 0;
  els.forEach((e, i) => {
    if (e.line <= line && e.endLine >= line && !e.added) best = i;
  });
  return best;
}

/* ---------------- Gestaltungen ---------------- */
export const SHEET_IDS = ['ohne', 'schlicht', 'bunt', 'plakat'] as const;
export type SheetId = (typeof SHEET_IDS)[number];
export const sheetId = (s: string): SheetId => ((SHEET_IDS as readonly string[]).find((d) => d === s) as SheetId | undefined) ?? 'schlicht';
/** Eine Regel je Zeile, damit jede Zeile für sich gelesen werden kann. */
export const SHEETS: Record<SheetId, readonly string[]> = {
  ohne: [],
  schlicht: ['h1 { color: blue; }', 'h2 { color: gray; }', '.wichtig { color: crimson; }'],
  bunt: ['body { background: lightblue; }', 'body { color: purple; }', 'h1 { background: moccasin; }', 'li { color: green; }', '.wichtig { background: mistyrose; }'],
  plakat: ['body { text-align: center; }', 'body { font-size: 20px; }', 'h1 { color: crimson; }', 'p { font-size: 14px; }'],
};

/* ---------------- Dateien der Website ---------------- */
export type FileKind = 'folder' | 'page' | 'image' | 'style';
export interface FileEntry {
  /** Pfad ab dem Hauptordner. */
  path: string;
  name: string;
  depth: number;
  kind: FileKind;
}
const FILE_LIST: readonly [string, FileKind][] = [
  ['index.html', 'page'],
  ['stil.css', 'style'],
  ['tiere', 'folder'],
  ['tiere/luna.html', 'page'],
  ['tiere/momo.html', 'page'],
  ['bilder', 'folder'],
  ['bilder/hund.jpg', 'image'],
  ['bilder/katze.jpg', 'image'],
];
export const FILES: readonly FileEntry[] = FILE_LIST.map(([path, kind]) => ({ path, kind, name: path.split('/').at(-1)!, depth: path.split('/').length - 1 }));
export const PAGES = ['index.html', 'tiere/luna.html', 'tiere/momo.html'] as const;
export const pageId = (s: string): (typeof PAGES)[number] => PAGES.find((p) => p === s) ?? 'index.html';
export const PAGE_TITLES: Record<(typeof PAGES)[number], Txt> = {
  'index.html': txt('Unsere Tiere', 'Our animals'),
  'tiere/luna.html': txt('Luna, der Hund', 'Luna the dog'),
  'tiere/momo.html': txt('Momo, die Katze', 'Momo the cat'),
};
