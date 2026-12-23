import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'sub-trick', label: L('Adresse: bekannter Name als Unterdomain', 'Address: known name as subdomain'), values: val({ mode: 'adressen', ak: 'web', ad: 2, st: '1' }) },
  { id: 'at-trick', label: L('Adresse: das Zeichen @', 'Address: the @ sign'), values: val({ mode: 'adressen', ak: 'web', ad: 7, st: '99' }) },
  { id: 'lookalike', label: L('Adresse: ähnliche Zeichen', 'Address: look-alike characters'), values: val({ mode: 'adressen', ak: 'web', ad: 4, st: '99' }) },
  { id: 'real-port', label: L('Adresse: echt, mit Port und Pfad', 'Address: genuine, with port and path'), values: val({ mode: 'adressen', ak: 'web', ad: 10, st: '99' }) },
  { id: 'sender', label: L('Absender: Name gegen Adresse', 'Sender: name against address'), values: val({ mode: 'adressen', ak: 'post', sn: 1, st: '1' }) },
  { id: 'msg-bank', label: L('Nachricht: „Konto gesperrt“', 'Message: “account locked”'), values: val({ mode: 'nachricht', ms: 1, mk: '', tp: '0', ju: 'offen', au: false }) },
  { id: 'msg-code', label: L('Nachricht: „Schick mir den Code“', 'Message: “send me the code”'), values: val({ mode: 'nachricht', ms: 5, mk: '', tp: '0', ju: 'offen', au: false }) },
  { id: 'msg-genuine', label: L('Nachricht: echt, aber mit Tippfehler', 'Message: genuine but with a typo'), values: val({ mode: 'nachricht', ms: 9, mk: '', tp: '0', ju: 'offen', au: false }) },
  { id: 'msg-solved', label: L('Nachricht: aufgelöst', 'Message: solved'), values: val({ mode: 'nachricht', ms: 3, mk: '', tp: '0', ju: 'b', au: true }) },
  { id: 'do-password', label: L('Was tun? Passwort eingegeben', 'What to do? Password entered'), values: val({ mode: 'tun', sz: 3, st: '1' }) },
  { id: 'goals-ransom', label: L('Schutzziele: Erpressungsprogramm', 'Security goals: ransomware'), values: val({ mode: 'ziele', in: 5, gl: 'f', pr: '1' }) },
  { id: 'malware', label: L('Schadprogramme: Trojaner', 'Malware: Trojan'), values: val({ mode: 'backup', bx: 'schad', sk: 3 }) },
  { id: 'backup-connected', label: L('Backup: Festplatte mitverschlüsselt', 'Backup: disk encrypted too'), values: val({ mode: 'backup', bx: 'sicher', bk: 'dauer', ev: 'erpresser', d: 10, st: '99' }) },
  { id: 'backup-321', label: L('Backup: 3-2-1 bei Brand', 'Backup: 3-2-1 in a fire'), values: val({ mode: 'backup', bx: 'sicher', bk: 'drei', ev: 'brand', d: 10, st: '99' }) },
  { id: 'myth', label: L('Irrtum: Fehler verraten den Betrug', 'Myth: typos reveal fraud'), values: val({ mode: 'irrtum', ir: 1 }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
