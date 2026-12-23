/** Beispiele: je Ansicht ein typischer Fall und eine Falle. */
const L = (de: string, en: string) => ({ de, en });
const val = (values: Record<string, string | number | boolean>) => values;
const own = (gw: string, ge: string, more: Record<string, string | number> = {}) => ({ gw, ge, gf: 'green', gz: 20, ga: 'left', ...more });
export const PRESETS = [
  { id: 'profile', label: L('Steckbrief: vom Tag zur Seite', 'Profile: from tag to page'), values: val({ mode: 'struktur', sd: 'tier', sf: 'ohne', se: 2 }) },
  { id: 'skeleton', label: L('Grundgerüst mit head und body', 'Skeleton with head and body'), values: val({ mode: 'struktur', sd: 'geruest', sf: 'ohne', se: 3 }) },
  { id: 'open-h1', label: L('Fehler: </h1> vergessen', 'Mistake: </h1> forgotten'), values: val({ mode: 'struktur', sd: 'tier', sf: 'titel', se: 1 }) },
  { id: 'open-bold', label: L('Fehler: </strong> vergessen', 'Mistake: </strong> forgotten'), values: val({ mode: 'struktur', sd: 'tier', sf: 'fett', se: 1 }) },
  { id: 'fake', label: L('Fehler: erfundenes Tag', 'Mistake: made-up tag'), values: val({ mode: 'struktur', sd: 'rezept', sf: 'erfunden', se: 1 }) },
  { id: 'tree', label: L('Elementbaum: Liste', 'Element tree: list'), values: val({ mode: 'baum', bd: 'tier', bf: 'ohne', be: 7 }) },
  { id: 'tree-open', label: L('Elementbaum mit vergessenem </h1>', 'Element tree with a forgotten </h1>'), values: val({ mode: 'baum', bd: 'tier', bf: 'titel', be: 2 }) },
  { id: 'plain', label: L('Seite ohne CSS', 'Page without CSS'), values: val({ mode: 'gestaltung', gd: 'tier', gs: 'ohne', gn: 2, ...own('aus', 'color') }) },
  { id: 'poster', label: L('Gleicher Inhalt als Plakat', 'Same content as a poster'), values: val({ mode: 'gestaltung', gd: 'tier', gs: 'plakat', gn: 2, ...own('aus', 'text-align') }) },
  { id: 'inherit', label: L('Vererbung: Farbe von body', 'Inheritance: colour of body'), values: val({ mode: 'gestaltung', gd: 'tier', gs: 'ohne', gn: 5, ...own('body', 'color') }) },
  { id: 'class', label: L('Klasse gewinnt gegen Tag-Name', 'Class wins against tag name'), values: val({ mode: 'gestaltung', gd: 'tier', gs: 'schlicht', gn: 9, ...own('li', 'color') }) },
  { id: 'link-in', label: L('Link in einen Unterordner', 'Link into a subfolder'), values: val({ mode: 'links', lv: 'index.html', lz: 'tiere/luna.html' }) },
  { id: 'link-up', label: L('Link mit ..', 'Link with ..'), values: val({ mode: 'links', lv: 'tiere/luna.html', lz: '../bilder/hund.jpg' }) },
  { id: 'link-dead', label: L('Toter Link', 'Dead link'), values: val({ mode: 'links', lv: 'tiere/luna.html', lz: 'bilder/hund.jpg' }) },
  { id: 'write', label: L('Selbst schreiben: Überschrift', 'Write yourself: heading'), values: val({ mode: 'schreiben', wn: 1, wt: '' }) },
  { id: 'practice', label: L('Üben', 'Practice'), values: val({ mode: 'ueben', qn: 1 }) },
];
