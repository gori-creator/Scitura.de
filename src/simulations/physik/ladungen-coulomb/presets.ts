/** Beispiele; die Kennungen und Werte der früheren Beispiele bleiben erhalten. */
const L = (de: string, en: string) => ({ de, en });
/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'pvc', label: L('Kunststoff an Wolle', 'Plastic on wool'), values: val({ mode: 'reiben', ma: 'pvc', mb: 'wool' }) },
  { id: 'glass', label: L('Glas an Seide', 'Glass on silk'), values: val({ mode: 'reiben', ma: 'glass', mb: 'silk' }) },
  { id: 'amber', label: L('Bernstein an Wolle', 'Amber on wool'), values: val({ mode: 'reiben', ma: 'amber', mb: 'wool' }) },
  { id: 'skop', label: L('Elektroskop', 'Electroscope'), values: val({ mode: 'skop', ma: 'pvc', mb: 'wool', nah: false }) },
  { id: 'skopNah', label: L('Stab nur in die Nähe halten', 'Hold the rod nearby only'), values: val({ mode: 'skop', ma: 'glass', mb: 'silk', nah: true }) },
  { id: 'attract', label: L('Anziehung', 'Attraction'), values: val({ mode: 'coulomb', q1: 2, q2: -1, r: 20 }) },
  { id: 'repel', label: L('Abstoßung', 'Repulsion'), values: val({ mode: 'coulomb', q1: 2, q2: 2, r: 20 }) },
  { id: 'double', label: L('Doppelter Abstand: ein Viertel', 'Double distance: a quarter'), values: val({ mode: 'coulomb', q1: 2, q2: 2, r: 40 }) },
  { id: 'unequal', label: L('Ungleiche Ladungen, gleiche Kräfte', 'Unequal charges, equal forces'), values: val({ mode: 'coulomb', q1: 5, q2: -0.5, r: 20 }) },
  { id: 'ind', label: L('Influenz: Stab nähern', 'Induction: bring the rod close'), values: val({ mode: 'influenz', sgn: 'minus', d: 8 }) },
  { id: 'indfar', label: L('Influenz: Stab weit weg', 'Induction: rod far away'), values: val({ mode: 'influenz', sgn: 'minus', d: 40 }) },
  { id: 'indplus', label: L('Influenz mit positivem Stab', 'Induction with a positive rod'), values: val({ mode: 'influenz', sgn: 'plus', d: 6 }) },
  { id: 'dipole', label: L('Feld: Dipol (+ und −)', 'Field: dipole (+ and −)'), values: val({ mode: 'feld', q1: 2, q2: -2 }) },
  { id: 'same', label: L('Feld: zwei gleiche Ladungen', 'Field: two equal charges'), values: val({ mode: 'feld', q1: 2, q2: 2 }) },
  { id: 'uneq', label: L('Feld: ungleich stark', 'Field: unequal strength'), values: val({ mode: 'feld', q1: 4, q2: -1 }) },
  { id: 'atom', label: L('Wasserstoffatom (53 pm)', 'Hydrogen atom (53 pm)'), values: val({ mode: 'atom', rp: 53 }) },
  { id: 'ballonNah', label: L('Ballon nah an den Schnipseln', 'Balloon close to the scraps'), values: val({ mode: 'ballon', qb: 15, db: 2 }) },
  { id: 'ballonFern', label: L('Ballon zu weit weg', 'Balloon too far away'), values: val({ mode: 'ballon', qb: 15, db: 6 }) },
  { id: 'mitStab', label: L('Gewitter mit Blitzableiter', 'Thunderstorm with lightning rod'), values: val({ mode: 'gewitter', qw: 20, hw: 2, stab: true }) },
  { id: 'ohneStab', label: L('Gewitter ohne Blitzableiter', 'Thunderstorm without lightning rod'), values: val({ mode: 'gewitter', qw: 20, hw: 2, stab: false }) },
  { id: 'starkes', label: L('Starkes Gewitter: Blitz in den Baum', 'Strong storm: lightning hits the tree'), values: val({ mode: 'gewitter', qw: 40, hw: 1.5, stab: false }) },
  { id: 'quiz', label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve kinds of task'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
