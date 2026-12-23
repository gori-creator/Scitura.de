import { txt as L } from './tasks';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'rules', label: L('Doppelter Abstand: ein Viertel', 'Twice the distance: a quarter'), values: val({ mode: 'regeln', th: 'regeln', r: 2, n: 0, t: 1, in: false }) },
  { id: 'all', label: L('Alle Regeln zusammen', 'All rules together'), values: val({ mode: 'regeln', th: 'regeln', r: 3, n: 3, t: 0.5, fa: 50, in: false }) },
  { id: 'intake', label: L('Aufgenommen: Abstand hilft nicht mehr', 'Taken in: distance no longer helps'), values: val({ mode: 'regeln', th: 'regeln', in: true }) },
  { id: 'apple', label: L('Irrtum: Macht Bestrahlung radioaktiv?', 'Misconception: does irradiation make things radioactive?'), values: val({ mode: 'regeln', th: 'probe', qu: false, wa: false }) },
  { id: 'series', label: L('Messreihe: Abstandsgesetz', 'Measurement series: inverse-square law'), values: val({ mode: 'abstand', c0: '400', d: 20, tm: '60', vm: false, nb: true }) },
  { id: 'wrong', label: L('Irrtum: Doppelter Abstand halbiert?', 'Misconception: twice the distance halves it?'), values: val({ mode: 'abstand', c0: '400', d: 20, tm: '60', vm: true, nb: true }) },
  { id: 'noise', label: L('Schwache Quelle: Streuung und Nullrate', 'Weak source: scatter and background'), values: val({ mode: 'abstand', c0: '40', d: 40, tm: '1', vm: false, nb: false }) },
  { id: 'paper', label: L('Alpha: ein Blatt Papier reicht', 'Alpha: a sheet of paper is enough'), values: val({ mode: 'abschirmung', ray: 'alpha', al: 'am241', ad: 1, pa: true }) },
  { id: 'betaal', label: L('Beta in Aluminium', 'Beta in aluminium'), values: val({ mode: 'abschirmung', ray: 'beta', be: 'sr90', bm: 'aluminium', bd: 2 }) },
  { id: 'betapb', label: L('Beta auf Blei: mehr Bremsstrahlung', 'Beta on lead: more bremsstrahlung'), values: val({ mode: 'abschirmung', ray: 'beta', be: 'sr90', bm: 'lead', bd: 1 }) },
  { id: 'gammapb', label: L('Gamma und Blei: nie null', 'Gamma and lead: never zero'), values: val({ mode: 'abschirmung', ray: 'gamma', ga: 'cs137', gm: 'lead', gd: 22 }) },
  { id: 'gammacc', label: L('Co-60 hinter 30 cm Beton', 'Co-60 behind 30 cm of concrete'), values: val({ mode: 'abschirmung', ray: 'gamma', ga: 'co60', gm: 'concrete', gd: 300 }) },
  { id: 'alphadose', label: L('Alpha in der Lunge', 'Alpha in the lungs'), values: val({ mode: 'dosis', ra: 'alpha', org: 'lung', dm: 1, ms: 1.2 }) },
  { id: 'wholedose', label: L('Ganzkörper: 1 mGy Gamma', 'Whole body: 1 mGy gamma'), values: val({ mode: 'dosis', ra: 'gamma', org: 'body', dm: 1, ms: 70 }) },
  { id: 'year', label: L('Ein normales Jahr in Deutschland', 'A normal year in Germany'), values: val({ mode: 'alltag', rn: 50, fl: 0, zn: 0, xr: 0, ct: 'none', vg: false }) },
  { id: 'medyear', label: L('Jahr mit Flug und CT', 'Year with a flight and a CT'), values: val({ mode: 'alltag', rn: 50, fl: 1, zn: 2, xr: 1, ct: 'chest', vg: false }) },
  { id: 'radon', label: L('Viel Radon im Keller', 'Much radon in the basement'), values: val({ mode: 'alltag', rn: 400, fl: 0, zn: 0, xr: 0, ct: 'none', vg: false }) },
  { id: 'same', label: L('Irrtum: Künstlich gefährlicher?', 'Misconception: artificial more dangerous?'), values: val({ mode: 'alltag', vg: true }) },
  { id: 'limit', label: L('Irrtum: Über dem Grenzwert sofort krank?', 'Misconception: ill above the limit?'), values: val({ mode: 'wirkung', ed: '10' }) },
  { id: 'accident', label: L('Schwerer Unfall: 4 Sv', 'Severe accident: 4 Sv'), values: val({ mode: 'wirkung', ed: '4000' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
