import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'web', label: L('Webseite anfordern: verpacken', 'Request a web page: wrap it'), values: val({ mode: 'packen', an: 'web', te: '', ro: 1, vt: 'zeigen', st: '1', kp: '' }) },
  { id: 'router', label: L('Zwei Router: Was ändert sich?', 'Two routers: what changes?'), values: val({ mode: 'packen', an: 'web', te: '', ro: 2, vt: 'zeigen', st: '8', kp: 'l' }) },
  { id: 'dns', label: L('Namensfrage über UDP', 'Name query over UDP'), values: val({ mode: 'packen', an: 'dns', te: '', ro: 1, vt: 'zeigen', st: '2', kp: 't' }) },
  { id: 'fields', label: L('Kopffelder selbst zuordnen', 'Sort the header fields yourself'), values: val({ mode: 'packen', vt: 'zuordnen', rn: 1, zu: '', si: '' }) },
  { id: 'layers', label: L('Protokolle und Fragen den Schichten zuordnen', 'Sort protocols and questions into layers'), values: val({ mode: 'schichten', sch: 'prot', rn: 1, zu: '', si: '' }) },
  { id: 'osi', label: L('OSI (7) und TCP/IP (4) vergleichen', 'Compare OSI (7) and TCP/IP (4)'), values: val({ mode: 'schichten', sch: 'osi', zu: '', si: '' }) },
  { id: 'tcp', label: L('TCP ohne Verlust', 'TCP without loss'), values: val({ mode: 'tcp', np: 3, fn: '4', vl: '', st: '0' }) },
  { id: 'tcp-lost', label: L('TCP: Daten 2 geht verloren', 'TCP: data 2 gets lost'), values: val({ mode: 'tcp', np: 4, fn: '4', vl: 'd2.1', st: '0' }) },
  { id: 'tcp-ack', label: L('TCP: eine Bestätigung geht verloren', 'TCP: an acknowledgement gets lost'), values: val({ mode: 'tcp', np: 3, fn: '4', vl: 'a2.1', st: '0' }) },
  { id: 'tcp-syn', label: L('TCP: schon das SYN geht verloren', 'TCP: even the SYN gets lost'), values: val({ mode: 'tcp', np: 2, fn: '4', vl: 's0.1', st: '0' }) },
  { id: 'stop-wait', label: L('Ein Paket, dann warten', 'One packet, then wait'), values: val({ mode: 'tcp', np: 3, fn: '1', vl: '', st: '0' }) },
  { id: 'call', label: L('Videoanruf: TCP oder UDP?', 'Video call: TCP or UDP?'), values: val({ mode: 'vergleich', au: 'anruf', sw: 8, pv: 20, wa: '' }) },
  { id: 'file', label: L('Datei herunterladen: TCP oder UDP?', 'Download a file: TCP or UDP?'), values: val({ mode: 'vergleich', au: 'datei', sw: 8, pv: 20, wa: '' }) },
  { id: 'one-byte', label: L('Overhead: 1 Byte verschicken', 'Overhead: send 1 byte'), values: val({ mode: 'overhead', nl: 1, tr: 'udp' }) },
  { id: 'small', label: L('Overhead: 100 Byte', 'Overhead: 100 bytes'), values: val({ mode: 'overhead', nl: 100, tr: 'tcp' }) },
  { id: 'big', label: L('Overhead: ein Foto mit 50 000 Byte', 'Overhead: a photo of 50,000 bytes'), values: val({ mode: 'overhead', nl: 50000, tr: 'tcp' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
