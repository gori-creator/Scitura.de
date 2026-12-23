/** Beispiele: je Ansicht ein typischer Fall und eine Falle. */
const L = (de: string, en: string) => ({ de, en });
const val = (values: Record<string, string | number | boolean>) => values;
const w = (rw: number, rt: number, rl: number, ra: number, more: Record<string, string | number | boolean> = {}) => val({ mode: 'ranking', rn: 'tiere', rw, rt, rl, ra, rs: false, rd: false, ...more });
export const PRESETS = [
  { id: 'crawl', label: L('Crawler: Start bei Seite 1', 'Crawler: start at page 1'), values: val({ mode: 'crawler', cn: 'tiere', cs: 1, ck: 2, cb: 0, cw: 'schlange' }) },
  { id: 'crawl-end', label: L('Eine Seite bleibt unentdeckt', 'One page stays undiscovered'), values: val({ mode: 'crawler', cn: 'tiere', cs: 1, ck: 8, cb: 0, cw: 'schlange' }) },
  { id: 'crawl-block', label: L('Gesperrte Seite', 'Blocked page'), values: val({ mode: 'crawler', cn: 'tiere', cs: 1, ck: 8, cb: 5, cw: 'schlange' }) },
  { id: 'crawl-stack', label: L('Neueste Links zuerst', 'Newest links first'), values: val({ mode: 'crawler', cn: 'rad', cs: 1, ck: 3, cb: 0, cw: 'stapel' }) },
  { id: 'index', label: L('Index nach zwei Seiten', 'Index after two pages'), values: val({ mode: 'index', in: 'tiere', ik: 2, iw: 5, is: false }) },
  { id: 'index-stop', label: L('Index mit Füllwörtern', 'Index with filler words'), values: val({ mode: 'index', in: 'tiere', ik: 7, iw: 1, is: true }) },
  { id: 'search-and', label: L('Suche mit zwei Wörtern', 'Search with two words'), values: val({ mode: 'suche', sn: 'tiere', sv: 'und', sp: 3 }) },
  { id: 'search-or', label: L('Dieselbe Suche mit ODER', 'The same search with OR'), values: val({ mode: 'suche', sn: 'tiere', sv: 'oder', sp: 4 }) },
  { id: 'rank-words', label: L('Rangfolge: nur Wörter zählen', 'Ranking: only count words'), values: w(1, 0, 0, 0) },
  { id: 'rank-spam', label: L('Trick: Wort oft wiederholen', 'Trick: repeat a word often'), values: w(1, 0, 0, 0, { rs: true }) },
  { id: 'rank-links', label: L('Links schlagen den Trick', 'Links beat the trick'), values: w(1, 1, 2, 0, { rs: true }) },
  { id: 'rank-ad', label: L('Anzeige über den Treffern', 'Ad above the hits'), values: w(1, 1, 1, 0, { rd: true }) },
  { id: 'share', label: L('Gewicht wandert über Links', 'Weight travels along links'), values: val({ mode: 'links', pn: 'tiere', pk: 1, pz: true, pa: 0, pb: 8, pw: 5 }) },
  { id: 'share-extra', label: L('Ein Link von der Startseite', 'A link from the start page'), values: val({ mode: 'links', pn: 'tiere', pk: 20, pz: true, pa: 1, pb: 8, pw: 8 }) },
  { id: 'practice', label: L('Üben', 'Practice'), values: val({ mode: 'ueben', qn: 1 }) },
];
