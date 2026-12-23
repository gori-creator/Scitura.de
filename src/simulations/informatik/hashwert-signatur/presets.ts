import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'one-char', label: L('Ein Zeichen anders: ganz anderer Hashwert', 'One character differs: a very different hash'), values: val({ mode: 'hash', hp: 'vergleich', t1: 'Hallo Bob!', t2: 'Hallo Bob?', hb: '16' }) },
  { id: 'long', label: L('Kurzer und langer Text: gleich langer Wert', 'Short and long text: same length of hash'), values: val({ mode: 'hash', hp: 'vergleich', t1: 'A', t2: 'Ein sehr langer Satz mit vielen Wörtern', hb: '16' }) },
  { id: 'bits32', label: L('32 Bit statt 16', '32 bits instead of 16'), values: val({ mode: 'hash', hp: 'vergleich', t1: 'Note: 2', t2: 'Note: 1', hb: '32' }) },
  { id: 'way', label: L('Rechenweg Zeichen für Zeichen', 'The calculation character by character'), values: val({ mode: 'hash', hp: 'weg', t1: 'Kuchen', hb: '16' }) },
  { id: 'reverse', label: L('Rückwärts rechnen? Nur probieren', 'Calculate backwards? Only trying helps'), values: val({ mode: 'hash', hp: 'rueck', t1: 'Kuchen', rv: '0' }) },
  { id: 'coll8', label: L('Kollision bei 8 Bit', 'Collision with 8 bits'), values: val({ mode: 'kollision', ar: 'paar', kb: '8', se: 1, st: '45' }) },
  { id: 'coll16', label: L('16 Bit: viel mehr Versuche', '16 bits: many more tries'), values: val({ mode: 'kollision', ar: 'paar', kb: '16', se: 1, st: '12' }) },
  { id: 'target', label: L('Zweiten Text zu einem Brief suchen', 'Find a second text for a letter'), values: val({ mode: 'kollision', ar: 'ziel', kb: '12', se: 2, st: '1' }) },
  { id: 'download', label: L('Datei unterwegs beschädigt', 'File damaged on the way'), values: val({ mode: 'integritaet', an: 'zufall', wo: 'mit', st: '1' }) },
  { id: 'forger', label: L('Fälscher tauscht Datei und Hashwert', 'A forger swaps file and hash'), values: val({ mode: 'integritaet', an: 'faelscher', wo: 'mit', st: '5' }) },
  { id: 'separate', label: L('Hashwert auf eigenem Weg: Fälschung fällt auf', 'Hash on its own path: forgery is caught'), values: val({ mode: 'integritaet', an: 'faelscher', wo: 'getrennt', st: '5' }) },
  { id: 'sign', label: L('Alice unterschreibt, Bob prüft', 'Alice signs, Bob checks'), values: val({ mode: 'signatur', sa: 'keiner', nm: 1, st: '1' }) },
  { id: 'sig-text', label: L('Nachricht unterwegs geändert', 'Message changed on the way'), values: val({ mode: 'signatur', sa: 'text', nm: 1, st: '5' }) },
  { id: 'sig-public', label: L('Mit dem öffentlichen Schlüssel „unterschreiben“?', '“Signing” with the public key?'), values: val({ mode: 'signatur', sa: 'oeffentlich', nm: 2, st: '5' }) },
  { id: 'sig-coll', label: L('Gleicher Hashwert, anderer Text', 'Same hash value, different text'), values: val({ mode: 'signatur', sa: 'kollision', nm: 1, st: '5' }) },
  { id: 'cert-ok', label: L('Zertifikatskette prüfen', 'Check a certificate chain'), values: val({ mode: 'zertifikat', zf: 'ok', st: '1' }) },
  { id: 'cert-old', label: L('Zertifikat abgelaufen', 'Certificate expired'), values: val({ mode: 'zertifikat', zf: 'abgelaufen', st: '4' }) },
  { id: 'cert-phish', label: L('Schloss trotz Betrug', 'A padlock despite fraud'), values: val({ mode: 'zertifikat', zf: 'phishing', st: '4' }) },
  { id: 'pass-hash', label: L('Passwörter als Hashwert', 'Passwords as hash values'), values: val({ mode: 'passwort', sp: 'hash', pw: 'sonne123' }) },
  { id: 'pass-salt', label: L('Mit Salt: gleiche Passwörter, andere Werte', 'With salt: same passwords, different values'), values: val({ mode: 'passwort', sp: 'salt', pw: 'sonne123' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
