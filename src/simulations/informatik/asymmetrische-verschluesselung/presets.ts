import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'line', label: L('Schlüssel über die Leitung: Eve liest mit', 'Key over the line: Eve reads along'), values: val({ mode: 'austausch', wg: 'leitung', st: '1' }) },
  { id: 'meet', label: L('Schlüssel beim Treffen übergeben', 'Hand over the key in person'), values: val({ mode: 'austausch', wg: 'treffen', st: '1' }) },
  { id: 'count5', label: L('5 Personen: gleich viele Schlüssel', '5 people: the same number of keys'), values: val({ mode: 'anzahl', n: 5, pe: '0' }) },
  { id: 'count20', label: L('20 Personen: 190 gegen 40 Schlüssel', '20 people: 190 versus 40 keys'), values: val({ mode: 'anzahl', n: 20, pe: '0' }) },
  { id: 'padlock', label: L('Das Schloss-Prinzip Schritt für Schritt', 'The padlock principle step by step'), values: val({ mode: 'schloss', sq: 'ablauf', st: '1' }) },
  { id: 'try-pub', label: L('Ausprobieren: Bobs öffentlicher Schlüssel', 'Try it: Bob’s public key'), values: val({ mode: 'schloss', sq: 'test', lk: '1', ok: '0' }) },
  { id: 'try-priv', label: L('Ausprobieren: mit dem privaten verschlüsseln', 'Try it: encrypt with the private key'), values: val({ mode: 'schloss', sq: 'test', lk: '4', ok: '0' }) },
  { id: 'sign', label: L('Alice unterschreibt, Bob prüft', 'Alice signs, Bob checks'), values: val({ mode: 'signatur', an: 'keiner', nm: 1, st: '1' }) },
  { id: 'tamper', label: L('Eve ändert den Text', 'Eve changes the text'), values: val({ mode: 'signatur', an: 'text', nm: 1, st: '4' }) },
  { id: 'forge', label: L('Eve fälscht eine Unterschrift', 'Eve forges a signature'), values: val({ mode: 'signatur', an: 'falsch', nm: 2, st: '1' }) },
  { id: 'mitm', label: L('Eve tauscht den öffentlichen Schlüssel aus', 'Eve swaps the public key'), values: val({ mode: 'echt', zk: 'ohne', st: '1' }) },
  { id: 'cert', label: L('Zertifikat: der Angriff fällt auf', 'Certificate: the attack is noticed'), values: val({ mode: 'echt', zk: 'mit', st: '1' }) },
  { id: 'clock33', label: L('Rechnen auf der Uhr mit 33 Stunden', 'Calculating on the clock with 33 hours'), values: val({ mode: 'zahlen', zt: 'rechnen', pq: '33', m: 4, wy: 'ver', st: '1' }) },
  { id: 'clock-sign', label: L('Unterschreiben mit kleinen Zahlen', 'Signing with small numbers'), values: val({ mode: 'zahlen', zt: 'rechnen', pq: '33', m: 2, wy: 'sig', st: '1' }) },
  { id: 'factor', label: L('Angriff: n in Primzahlen zerlegen', 'Attack: factorise n into primes'), values: val({ mode: 'zahlen', zt: 'angriff', gz: '10403' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
