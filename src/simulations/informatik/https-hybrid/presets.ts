import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

/** Jedes Beispiel setzt alle Werte, die es zeigt (kein Rest aus dem vorigen Zustand). */
const hyb = { mode: 'prinzip', kp: 'a', sd: 1, msg: 'Hallo Bob', st: '1' } as const;

export const PRESETS = [
  { id: 'start', label: L('Hybrides Prinzip: Schritt für Schritt', 'Hybrid principle: step by step'), values: val(hyb) },
  { id: 'end', label: L('Bob liest, Eve rät falsch', 'Bob reads, Eve guesses wrong'), values: val({ ...hyb, st: '7' }) },
  { id: 'other-pair', label: L('Größeres Schlüsselpaar, lange Nachricht', 'Larger key pair, long message'), values: val({ ...hyb, kp: 'd', sd: 5, msg: 'Treffpunkt: Aula', st: '7' }) },
  { id: 'why-big', label: L('10 MB: hybrid gegen asymmetrisch', '10 MB: hybrid versus asymmetric'), values: val({ mode: 'warum', wt: 'zeit', sz: 6, fk: '1000', np: 10 }) },
  { id: 'why-small', label: L('100 B: hier lohnt sich hybrid noch nicht', '100 B: hybrid does not pay off yet'), values: val({ mode: 'warum', wt: 'zeit', sz: 1, fk: '1000', np: 10 }) },
  { id: 'keys', label: L('Schlüsselzahl bei 20 Personen', 'Number of keys for 20 people'), values: val({ mode: 'warum', wt: 'anzahl', sz: 4, fk: '1000', np: 20 }) },
  { id: 'flow', label: L('HTTPS: Ablauf mit Diffie-Hellman', 'HTTPS: flow with Diffie-Hellman'), values: val({ mode: 'ablauf', ke: 'dh', st: '1' }) },
  { id: 'flow-old', label: L('HTTPS: ältere Art mit RSA', 'HTTPS: older way with RSA'), values: val({ mode: 'ablauf', ke: 'rsa', st: '4' }) },
  { id: 'cert-ok', label: L('Zertifikat in Ordnung', 'Certificate is fine'), values: val({ mode: 'zertifikat', nm: true, vl: true, ie: true, bt: false }) },
  { id: 'cert-expired', label: L('Abgelaufenes Zertifikat: Warnung', 'Expired certificate: warning'), values: val({ mode: 'zertifikat', nm: true, vl: false, ie: true, bt: false }) },
  { id: 'cert-fraud', label: L('Betrugsseite mit gültigem Schloss', 'Fraudulent site with a valid padlock'), values: val({ mode: 'zertifikat', nm: true, vl: true, ie: true, bt: true }) },
  { id: 'see-http', label: L('http: alles offen wie eine Postkarte', 'http: everything open like a postcard'), values: val({ mode: 'sicht', pr: 'http', ob: 'wlan' }) },
  { id: 'see-https', label: L('https: was das WLAN noch sieht', 'https: what the Wi-Fi network still sees'), values: val({ mode: 'sicht', pr: 'https', ob: 'wlan' }) },
  { id: 'transport', label: L('Transportverschlüsselung: Server liest mit', 'Transport encryption: the server reads along'), values: val({ mode: 'e2e', en: 'transport', st: '3' }) },
  { id: 'e2e', label: L('Ende-zu-Ende: Server liest nichts', 'End-to-end: the server reads nothing'), values: val({ mode: 'e2e', en: 'e2e', st: '5' }) },
  { id: 'myth', label: L('Irrtum: Schloss heißt ehrlich', 'Myth: padlock means honest'), values: val({ mode: 'irrtum', ir: 1 }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
