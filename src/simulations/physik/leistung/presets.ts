/** Beispiele; Kennungen und Werte der früheren Beispiele bleiben erhalten. */
const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'gehen', label: L('Gemütlich gehen', 'Walking calmly'), values: val({ mode: 'treppe', m: 55, h: 6, t: 15 }) },
  { id: 'rennen', label: L('Hochrennen', 'Running up'), values: val({ mode: 'treppe', m: 55, h: 6, t: 5 }) },
  { id: 'turm', label: L('Kirchturm (20 m)', 'Church tower (20 m)'), values: val({ mode: 'treppe', m: 70, h: 20, t: 60 }) },
  { id: 'kran', label: L('Baukran: 1 t auf 20 m', 'Tower crane: 1 t up 20 m'), values: val({ mode: 'heben', lm: 1000, lh: 20, lp: 10000 }) },
  { id: 'aufzug', label: L('Aufzug mit 8 Personen', 'Lift with 8 people'), values: val({ mode: 'heben', lm: 600, lh: 15, lp: 6000 }) },
  { id: 'schwach', label: L('Schwacher Motor: gleiche Arbeit, mehr Zeit', 'Weak motor: same work, more time'), values: val({ mode: 'heben', lm: 600, lh: 15, lp: 1000 }) },
  { id: 'zwei', label: L('Anna gegen Ben', 'Anna versus Ben'), values: val({ mode: 'diagramm', h: 6, ma: 50, ta: 6, mb: 80, tb: 10, gd: 'wt' }) },
  { id: 'gleich', label: L('Gleiche Leistung, andere Zeit', 'Same power, different time'), values: val({ mode: 'diagramm', h: 6, ma: 40, ta: 5, mb: 80, tb: 10, gd: 'wt' }) },
  { id: 'halb', label: L('Gleiche Arbeit in halber Zeit', 'Same work in half the time'), values: val({ mode: 'diagramm', h: 6, ma: 60, ta: 10, mb: 60, tb: 5, gd: 'wt' }) },
  { id: 'flaeche', label: L('Die Fläche ist die Arbeit', 'The area is the work'), values: val({ mode: 'diagramm', h: 6, ma: 60, ta: 10, mb: 60, tb: 5, gd: 'pt' }) },
  { id: 'handy', label: L('Handy laden: 2 Stunden', 'Charging a phone: 2 hours'), values: val({ mode: 'energie', dv: 'handy', dur: 120, m: 55 }) },
  { id: 'tv', label: L('Fernsehabend', 'An evening of TV'), values: val({ mode: 'energie', dv: 'tv', dur: 180, m: 55 }) },
  { id: 'tee', label: L('Wasserkocher: 3 Minuten', 'Kettle: 3 minutes'), values: val({ mode: 'energie', dv: 'kocher', dur: 3, m: 55 }) },
  { id: 'gleichE', label: L('Fernseher 1 h = Kocher 3 min', 'TV 1 h = kettle 3 min'), values: val({ mode: 'energie', dv: 'tv', dur: 60, m: 55 }) },
  { id: 'bach', label: L('Kleines Wasserrad am Bach', 'Small water wheel on a stream'), values: val({ mode: 'wasser', q: 0.5, wh: 3 }) },
  { id: 'fluss', label: L('Flusskraftwerk', 'River power plant'), values: val({ mode: 'wasser', q: 100, wh: 10 }) },
  { id: 'stausee', label: L('Stausee in den Alpen', 'Alpine reservoir'), values: val({ mode: 'wasser', q: 20, wh: 300 }) },
  { id: 'flach', label: L('Fahrrad in der Ebene, 20 km/h', 'Bicycle on the flat, 20 km/h'), values: val({ mode: 'fahrrad', bm: 85, bs: 0, bv: 20 }) },
  { id: 'berg', label: L('Fahrrad bergauf, 8 %', 'Bicycle uphill, 8 %'), values: val({ mode: 'fahrrad', bm: 85, bs: 8, bv: 12 }) },
  { id: 'schnell', label: L('Schnell in der Ebene: Luftwiderstand', 'Fast on the flat: air resistance'), values: val({ mode: 'fahrrad', bm: 85, bs: 0, bv: 35 }) },
  { id: 'gluehlampe', label: L('Glühlampe: 95 % Wärme', 'Incandescent bulb: 95 % heat'), values: val({ mode: 'wirkung', wk: 'einzeln', eff: 'gluehlampe', pin: 60 }) },
  { id: 'led', label: L('LED-Lampe', 'LED lamp'), values: val({ mode: 'wirkung', wk: 'einzeln', eff: 'led', pin: 10 }) },
  { id: 'emotor', label: L('Elektromotor gegen Benzinmotor', 'Electric motor versus petrol engine'), values: val({ mode: 'wirkung', wk: 'einzeln', eff: 'motor', pin: 1000 }) },
  { id: 'kette', label: L('Vom Kohlekraftwerk zur Glühlampe', 'From coal plant to incandescent bulb'), values: val({ mode: 'wirkung', wk: 'kette', ke: 'gluehlampe', pin: 1000 }) },
  { id: 'ketteled', label: L('Dieselbe Kette mit LED', 'The same chain with an LED'), values: val({ mode: 'wirkung', wk: 'kette', ke: 'led', pin: 1000 }) },
  { id: 'quiz', label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
