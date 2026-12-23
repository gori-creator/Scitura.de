const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

/** Alle Beispiele setzen auch Start, Längen und Massen, damit sie unabhängig von der Vorgeschichte sind. */
const eq = { l1: 1, l2: 1, m1: 1, m2: 1 } as const;

export const PRESETS = [
  { id: 'wild', label: L('Weit ausgelenkt: wild', 'Far out: wild'), values: val({ mode: 'pendel', ...eq, a1: 120, a2: 120, t: 8, spur: true, einfach: false }) },
  { id: 'calm', label: L('Kleine Ausschläge: ruhig', 'Small swings: calm'), values: val({ mode: 'pendel', ...eq, a1: 12, a2: 12, t: 8, spur: true, einfach: false }) },
  { id: 'compare', label: L('Vergleich: einfaches Pendel', 'Compare: simple pendulum'), values: val({ mode: 'pendel', ...eq, a1: 60, a2: 60, t: 6, spur: false, einfach: true }) },
  { id: 'heavy', label: L('Kleine zweite Masse', 'Small second mass'), values: val({ mode: 'pendel', l1: 1, l2: 0.3, m1: 3, m2: 0.1, a1: 40, a2: 0, t: 6, spur: true, einfach: true }) },
  { id: 'modeIn', label: L('Gleichsinnige Eigenschwingung', 'In-phase normal mode'), values: val({ mode: 'klein', ...eq, amp: 2, mo: 'gleich', t: 1.5, nl: false }) },
  { id: 'modeOut', label: L('Gegensinnige Eigenschwingung', 'Opposite normal mode'), values: val({ mode: 'klein', ...eq, amp: 2, mo: 'gegen', t: 1.5, nl: false }) },
  { id: 'mix', label: L('Überlagerung: regelmäßig', 'Superposition: regular'), values: val({ mode: 'klein', ...eq, amp: 2, mo: 'mix', t: 4, nl: true }) },
  { id: 'large', label: L('Größere Amplitude: Näherung bricht', 'Larger amplitude: approximation breaks'), values: val({ mode: 'klein', ...eq, amp: 8, mo: 'gegen', t: 4, nl: true }) },
  { id: 'butterfly', label: L('Schmetterlingseffekt: 0,001°', 'Butterfly effect: 0.001°'), values: val({ mode: 'empfind', ...eq, a1: 120, a2: 120, dk: '3', np: '2', t: 20 }) },
  { id: 'many', label: L('24 Pendel, fast gleich', '24 pendulums, almost equal'), values: val({ mode: 'empfind', ...eq, a1: 120, a2: 120, dk: '3', np: '24', t: 14 }) },
  { id: 'same', label: L('Gleicher Start: gleiche Bahn', 'Same start: same path'), values: val({ mode: 'empfind', ...eq, a1: 120, a2: 120, dk: 'gleich', np: '2', t: 20 }) },
  { id: 'regular', label: L('Kleine Winkel: kein Chaos', 'Small angles: no chaos'), values: val({ mode: 'empfind', ...eq, a1: 12, a2: 12, dk: '3', np: '8', t: 30 }) },
  { id: 'forecast', label: L('Wie lange hält die Vorhersage?', 'How long does the forecast hold?'), values: val({ mode: 'vorher', ...eq, a1: 120, a2: 120, dk: '3', tol: 10, vgl: 'start' }) },
  { id: 'computer', label: L('Auch der Rechner ist ungenau', 'The computer is inexact too'), values: val({ mode: 'vorher', ...eq, a1: 120, a2: 120, dk: '3', tol: 10, vgl: 'rechnung' }) },
  { id: 'conserve', label: L('Energie bleibt erhalten', 'Energy is conserved'), values: val({ mode: 'energie', ...eq, a1: 120, a2: 120, gam: 0, vf: 'fein', t: 12 }) },
  { id: 'friction', label: L('Reibung beendet das Chaos', 'Friction ends the chaos'), values: val({ mode: 'energie', ...eq, a1: 120, a2: 120, gam: 0.3, vf: 'fein', t: 25 }) },
  { id: 'euler', label: L('Schlechtes Verfahren: Energie wächst', 'Poor method: energy grows'), values: val({ mode: 'energie', ...eq, a1: 90, a2: 90, gam: 0, vf: 'euler', t: 20 }) },
  { id: 'map', label: L('Karte: Ordnung und Chaos', 'Map: order and chaos'), values: val({ mode: 'karte', ...eq, a1: 90, a2: 90, kt: 'flip' }) },
  { id: 'period4', label: L('Logistisch: Periode 4', 'Logistic: period 4'), values: val({ mode: 'karte', kt: 'log', r: 3.5, x0: 0.3 }) },
  { id: 'chaosLog', label: L('Logistisch: Chaos bei r = 4', 'Logistic: chaos at r = 4'), values: val({ mode: 'karte', kt: 'log', r: 4, x0: 0.3 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
