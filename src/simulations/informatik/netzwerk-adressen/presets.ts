import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

/** Heimnetz: alle Geräte richtig (DHCP) und Werte, die jedes Beispiel setzt. */
const home = {
  mode: 'heim',
  ge: '1',
  dc: true,
  v1: 'wlan',
  v2: 'wlan',
  v3: 'cable',
  v4: 'cable',
  q1: 'auto',
  q2: 'auto',
  q3: 'auto',
  q4: 'auto',
  a1: '192.168.1.20',
  a2: '192.168.1.21',
  a3: '192.168.1.30',
  a4: '192.168.1.40',
  n1: 24,
  n2: 24,
  n3: 24,
  n4: 24,
  g1: '192.168.1.1',
  g2: '192.168.1.1',
  g3: '192.168.1.1',
  g4: '192.168.1.1',
} as const;
const manual = { q1: 'manual', q2: 'manual', q3: 'manual', q4: 'manual' } as const;

export const PRESETS = [
  { id: 'home-ok', label: L('Heimnetz mit DHCP: alles richtig', 'Home network with DHCP: all correct'), values: val({ ...home }) },
  { id: 'home-double', label: L('Fehlersuche: doppelte Adresse', 'Troubleshooting: duplicate address'), values: val({ ...home, ...manual, ge: '3', a3: '192.168.1.20' }) },
  { id: 'home-net', label: L('Fehlersuche: falsches Netz', 'Troubleshooting: wrong network'), values: val({ ...home, ...manual, ge: '4', a4: '192.168.2.40' }) },
  { id: 'home-gw', label: L('Fehlersuche: falsches Gateway', 'Troubleshooting: wrong gateway'), values: val({ ...home, ...manual, ge: '1', g1: '192.168.1.2' }) },
  { id: 'home-nodhcp', label: L('DHCP ausgeschaltet: keine Adressen', 'DHCP switched off: no addresses'), values: val({ ...home, dc: false }) },
  { id: 'home-off', label: L('Selbst verbinden: alles abgezogen', 'Connect yourself: all unplugged'), values: val({ ...home, v1: 'none', v2: 'none', v3: 'none', v4: 'none' }) },
  { id: 'sub-24', label: L('Subnetz /24: gleiches Netz?', 'Subnet /24: same network?'), values: val({ mode: 'subnetz', ip: '192.168.1.77', ib: '192.168.1.200', pf: 24 }) },
  { id: 'sub-26', label: L('Maske /26 teilt das Netz', 'Mask /26 splits the network'), values: val({ mode: 'subnetz', ip: '192.168.1.77', ib: '192.168.1.200', pf: 26 }) },
  { id: 'sub-16', label: L('/16 gegen /24: die Maske entscheidet', '/16 against /24: the mask decides'), values: val({ mode: 'subnetz', ip: '172.16.5.9', ib: '172.16.9.5', pf: 16 }) },
  { id: 'sub-20', label: L('Präfix /20: Grenze mitten im Oktett', 'Prefix /20: boundary inside an octet'), values: val({ mode: 'subnetz', ip: '10.20.30.40', ib: '10.20.33.1', pf: 20 }) },
  { id: 'switch-learn', label: L('Switch lernt: erst an alle, dann gezielt', 'Switch learns: first to all, then directed'), values: val({ mode: 'mac', ma: 'switch', fr: 'ACCABA', st: '1' }) },
  { id: 'switch-many', label: L('Switch: alle vier Geräte senden', 'Switch: all four devices send'), values: val({ mode: 'mac', ma: 'switch', fr: 'ABBACDDCAD', st: '1' }) },
  { id: 'arp', label: L('ARP: Wer hat diese IP-Adresse?', 'ARP: who has this IP address?'), values: val({ mode: 'mac', ma: 'arp', an: 'C', st: '1' }) },
  { id: 'ping-ok', label: L('Ping an den Drucker', 'Ping to the printer'), values: val({ mode: 'ping', pz: 'ok', st: '1' }) },
  { id: 'ping-far', label: L('Ping zu einem Server im Internet', 'Ping to a server on the internet'), values: val({ mode: 'ping', pz: 'far', st: '1' }) },
  { id: 'ping-off', label: L('Kein Ping: Drucker ist aus', 'No ping: printer is off'), values: val({ mode: 'ping', pz: 'off', st: '1' }) },
  { id: 'ping-fire', label: L('Kein Ping, obwohl der Drucker läuft', 'No ping although the printer runs'), values: val({ mode: 'ping', pz: 'firewall', st: '1' }) },
  { id: 'ping-net', label: L('Kein Ping: PC im falschen Netz', 'No ping: PC in the wrong network'), values: val({ mode: 'ping', pz: 'net', st: '1' }) },
  { id: 'ping-gw', label: L('Kein Ping: falsches Gateway', 'No ping: wrong gateway'), values: val({ mode: 'ping', pz: 'gateway', st: '1' }) },
  { id: 'nat', label: L('NAT: zwei Geräte, eine öffentliche Adresse', 'NAT: two devices, one public address'), values: val({ mode: 'nat', na: 'nat', st: '1' }) },
  { id: 'homes', label: L('Zwei Wohnungen, gleiche private Adressen', 'Two flats, same private addresses'), values: val({ mode: 'nat', na: 'home', st: '1' }) },
  { id: 'v6', label: L('IPv6: Adresse kürzen', 'IPv6: shorten an address'), values: val({ mode: 'nat', na: 'v6', v6: '', st: '1' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
