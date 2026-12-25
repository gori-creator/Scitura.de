/** Beispiele; die Kennungen der früheren Beispiele bleiben erhalten. */
const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'start', label: L('Ungedämpft', 'Undamped'), values: val({}) },
  { id: 'energie', label: L('Energie wechselt den Ort', 'Energy changes place'), values: val({ mode: 'lc', bild: 'energie', tp: 0.25 }) },
  { id: 'weak', label: L('Schwach gedämpft', 'Weakly damped'), values: val({ R: 400 }) },
  { id: 'critical', label: L('Aperiodischer Grenzfall', 'Critically damped'), values: val({ R: 7070 }) },
  { id: 'slow', label: L('Größeres C: langsamer', 'Larger C: slower'), values: val({ C: 160 }) },
  { id: 'thomson', label: L('Thomson: vierfaches C', 'Thomson: four times C'), values: val({ mode: 'lc', bild: 'thomson', C: 40 }) },
  { id: 'daempf', label: L('Dämpfung: drei Fälle', 'Damping: three cases'), values: val({ mode: 'daempf', R: 1000 }) },
  { id: 'stark', label: L('Kriechfall', 'Overdamped'), values: val({ mode: 'lc', R: 8000 }) },
  { id: 'krieg', label: L('Deutlicher Kriechfall', 'Strongly overdamped'), values: val({ mode: 'daempf', C: 200, Lh: 100, R: 8000 }) },
  { id: 'pendel', label: L('Federpendel im Vergleich', 'Spring pendulum'), values: val({ mode: 'pendel' }) },
  { id: 'spule', label: L('Selbstinduktion', 'Self-induction'), values: val({ mode: 'spule' }) },
  { id: 'aus', label: L('Spule ausschalten', 'Switching a coil off'), values: val({ mode: 'spule', sw: 'aus', tz: 0 }) },
  { id: 'tau', label: L('Große Zeitkonstante', 'Long time constant'), values: val({ mode: 'spule', Lh: 1000, Rz: 50 }) },
  { id: 'pop', label: L('Radio: Pop bei 1000 kHz', 'Radio: pop at 1000 kHz'), values: val({ mode: 'radio', dc: 127, rr: 20 }) },
  { id: 'klassik', label: L('Radio: Klassik bei 800 kHz', 'Radio: classical at 800 kHz'), values: val({ mode: 'radio', dc: 198, rr: 20 }) },
  { id: 'unscharf', label: L('Radio: schlechte Trennschärfe', 'Radio: poor selectivity'), values: val({ mode: 'radio', dc: 127, rr: 200 }) },
  { id: 'ohne', label: L('Ohne Rückkopplung', 'Without feedback'), values: val({ mode: 'rueck', R: 400, rk: false }) },
  { id: 'mit', label: L('Mit Rückkopplung', 'With feedback'), values: val({ mode: 'rueck', R: 400, rk: true }) },
  { id: 'quiz', label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
