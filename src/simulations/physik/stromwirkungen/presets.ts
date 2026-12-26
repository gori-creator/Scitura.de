/** Beispiele; Kennungen und Werte der früheren Beispiele bleiben erhalten. */
const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'lampe', label: L('Glühlampe 6 V', 'Light bulb 6 V'), values: val({ mode: 'wirkungen', geraet: 'lampe', U: 6, sich: '2', kurz: false }) },
  { id: 'heiz', label: L('Heizdraht 12 V', 'Heating wire 12 V'), values: val({ mode: 'wirkungen', geraet: 'heiz', U: 12, sich: '5', kurz: false }) },
  { id: 'kurz', label: L('Kurzschluss', 'Short circuit'), values: val({ mode: 'wirkungen', geraet: 'lampe', U: 6, sich: '2', kurz: true }) },
  { id: 'netz', label: L('Steckdose, nasse Hände', 'Socket, wet hands'), values: val({ mode: 'gefahr', quelle: 'netz', nass: true, fi: false }) },
  { id: 'fi', label: L('Steckdose mit FI-Schalter', 'Socket with RCD'), values: val({ mode: 'gefahr', quelle: 'netz', nass: true, fi: true }) },
  { id: 'spule', label: L('Elektromagnet hebt Klammern', 'Electromagnet lifts clips'), values: val({ mode: 'wirkungen', geraet: 'spule', U: 9, sich: '5', kurz: false }) },
  { id: 'wasser', label: L('Strom durch Salzwasser', 'Current through salt water'), values: val({ mode: 'wirkungen', geraet: 'wasser', U: 12, sich: '2', kurz: false }) },
  {
    id: 'kitchen',
    label: L('Frühstück: Kocher + Toaster', 'Breakfast: kettle + toaster'),
    values: val({ mode: 'haushalt', hsicht: 'leiste', kocher: true, toaster: true, foehn: false, heizer: false, lampe: true, laden: true }),
  },
  {
    id: 'over',
    label: L('Überlast: Kocher, Föhn, Heizlüfter', 'Overload: kettle, dryer, heater'),
    values: val({ mode: 'haushalt', hsicht: 'leiste', kocher: true, foehn: true, heizer: true, toaster: false, lampe: true, laden: true }),
  },
  { id: 'energy', label: L('Viel Watt – viel Verbrauch?', 'Many watts – much energy?'), values: val({ mode: 'haushalt', hsicht: 'energie', kmin: 5, lh: 5 }) },
  { id: 'pe', label: L('Defekt mit Schutzleiter', 'Fault with protective earth'), values: val({ mode: 'schutz', fall: 'defekt', pe: true, fi: false, fehl: true }) },
  { id: 'nope', label: L('Defekt ohne Schutzleiter', 'Fault without protective earth'), values: val({ mode: 'schutz', fall: 'defekt', pe: false, fi: false, fehl: true }) },
  { id: 'rcd', label: L('Ohne Schutzleiter, aber mit FI', 'No earth, but with RCD'), values: val({ mode: 'schutz', fall: 'defekt', pe: false, fi: true, fehl: true }) },
  { id: 'overrcd', label: L('Überlast: Was merkt der FI?', 'Overload: what does the RCD see?'), values: val({ mode: 'schutz', fall: 'ueberlast', pe: true, fi: true }) },
  { id: 'both', label: L('Zwei Leiter berührt', 'Two conductors touched'), values: val({ mode: 'schutz', fall: 'beide', pe: true, fi: true }) },
  { id: 'bird', label: L('Vogel auf einem Seil', 'Bird on one wire'), values: val({ mode: 'vogel', kon: 'eins', vd: 5, vi: 200 }) },
  { id: 'stork', label: L('Storch an zwei Seilen', 'Stork on two wires'), values: val({ mode: 'vogel', kon: 'zwei' }) },
  { id: 'kite', label: L('Drachenschnur an der Leitung', 'Kite string on the line'), values: val({ mode: 'vogel', kon: 'boden' }) },
  { id: 'plate', label: L('Schlüssel verkupfern', 'Copper-plate a key'), values: val({ mode: 'galvanik', gmet: 'cu', gi: 1, gt: 30 }) },
  { id: 'silver', label: L('Löffel versilbern', 'Silver-plate a spoon'), values: val({ mode: 'galvanik', gmet: 'ag', gi: 0.5, gt: 60 }) },
  { id: 'crane', label: L('Schrottkran hebt 600 kg', 'Scrap crane lifts 600 kg'), values: val({ mode: 'kran', kn: 500, ki: 3, kl: 600 }) },
  { id: 'weak', label: L('Zu wenig Strom für 1000 kg', 'Too little current for 1000 kg'), values: val({ mode: 'kran', kn: 300, ki: 2, kl: 1000 }) },
  { id: 'quiz', label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve task types'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
