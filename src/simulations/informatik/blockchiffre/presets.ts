const L = (de: string, en: string) => ({ de, en });
/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'start', label: L('„Hi“ verschlüsseln, Schritt für Schritt', 'Encrypt “Hi” step by step'), values: val({ mode: 'runde', t: '4869', k: 'CDD6', r: 4, d: 'enc', st: '0' }) },
  { id: 'subst', label: L('Ersetzen mit der Tabelle', 'Substitution with the table'), values: val({ mode: 'runde', t: '4869', k: 'CDD6', r: 4, d: 'enc', st: '2' }) },
  { id: 'permute', label: L('Vertauschen: Zeilen werden Spalten', 'Permutation: rows become columns'), values: val({ mode: 'runde', t: '4869', k: 'CDD6', r: 4, d: 'enc', st: '3' }) },
  { id: 'decrypt', label: L('Entschlüsseln: alles rückwärts', 'Decrypt: everything backwards'), values: val({ mode: 'runde', t: '30B9', k: 'CDD6', r: 4, d: 'dec', st: '0' }) },
  { id: 'aval', label: L('Ein Klartextbit kippen', 'Flip one plaintext bit'), values: val({ mode: 'lawine', t: '4869', k: 'CDD6', r: 4, fl: 16, fw: 'text' }) },
  { id: 'aval-key', label: L('Ein Schlüsselbit kippen, 6 Runden', 'Flip one key bit, 6 rounds'), values: val({ mode: 'lawine', t: '4869', k: 'CDD6', r: 6, fl: 7, fw: 'key' }) },
  { id: 'aval-one', label: L('Nur 1 Runde: kaum Wirkung', 'Only 1 round: hardly any effect'), values: val({ mode: 'lawine', t: '4869', k: 'CDD6', r: 1, fl: 1, fw: 'text' }) },
  { id: 'nosub', label: L('Ohne Ersetzen: vorhersagbar', 'Without substitution: predictable'), values: val({ mode: 'wirrung', v: 'nosub', t: '4869', u: '1234', w: 'F0A5', k: 'CDD6', r: 3, fl: 6 }) },
  { id: 'noperm', label: L('Ohne Vertauschen: Gruppen bleiben getrennt', 'Without permutation: groups stay apart'), values: val({ mode: 'wirrung', v: 'noperm', t: '4869', u: '1234', w: 'F0A5', k: 'CDD6', r: 4, fl: 6 }) },
  { id: 'ecb', label: L('ECB: Das Schloss bleibt erkennbar', 'ECB: the padlock stays recognisable'), values: val({ mode: 'betrieb', bild: 'schloss', bm: 'ecb', k: 'CDD6', r: 4, iv: '5C1B', bk: 0 }) },
  { id: 'cbc', label: L('CBC: Das Muster verschwindet', 'CBC: the pattern disappears'), values: val({ mode: 'betrieb', bild: 'schloss', bm: 'cbc', k: 'CDD6', r: 4, iv: '5C1B', bk: 0 }) },
  { id: 'tamper', label: L('Unbemerkt verändert im Zählerbetrieb', 'Changed unnoticed in counter mode'), values: val({ mode: 'betrieb', bild: 'haus', bm: 'ctr', k: 'CDD6', r: 4, iv: '5C1B', bk: 41 }) },
  { id: 'length', label: L('16 Bit gegen 128 Bit', '16 bits against 128 bits'), values: val({ mode: 'laenge', n: '128', sp: 9 }) },
  { id: 'short', label: L('Unser Lernmodell: 16 Bit sind sofort durchprobiert', 'Our learning model: 16 bits are tried in no time'), values: val({ mode: 'laenge', n: '16', sp: 9 }) },
  { id: 'myth', label: L('Irrtum: Das Verfahren muss geheim bleiben', 'Misconception: the method must stay secret'), values: val({ mode: 'irrtum', ir: 1 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
