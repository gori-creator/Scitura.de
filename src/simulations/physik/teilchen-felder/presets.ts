/** Beispiele; die Kennungen und Werte der früheren Beispiele bleiben erhalten. */
const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'gun', label: L('Elektronenkanone', 'Electron gun'), values: val({ mode: 'laengs', Ua: 1000 }) },
  { id: 'braun', label: L('Ablenkung', 'Deflection'), values: val({ mode: 'quer', Ua: 1000, Ud: 100, teil: 'e' }) },
  { id: 'proton', label: L('Proton statt Elektron: gleich weit, andere Richtung', 'Proton instead of electron: same amount, other way'), values: val({ mode: 'quer', Ua: 1000, Ud: 100, teil: 'p' }) },
  { id: 'mil', label: L('Millikan', 'Millikan'), values: val({ mode: 'millikan', n: 3 }) },
  { id: 'cyc', label: L('Zyklotron', 'Cyclotron'), values: val({ mode: 'zyklotron', B: 1, Uz: 20, um: 10 }) },
  { id: 'hall', label: L('Hall-Sonde', 'Hall probe'), values: val({ mode: 'hall', stoff: 'hl', tr: 'n', B: 0.5, I: 1 }) },
  { id: 'loecher', label: L('Hall-Effekt mit positiven Ladungsträgern', 'Hall effect with positive carriers'), values: val({ mode: 'hall', stoff: 'hl', tr: 'p', B: 0.5, I: 1 }) },
  { id: 'hochspannung', label: L('5 kV: rund 14 % der Lichtgeschwindigkeit', '5 kV: about 14 % of the speed of light'), values: val({ mode: 'laengs', Ua: 5000 }) },
  { id: 'negativ', label: L('Ablenkung nach unten', 'Deflection downwards'), values: val({ mode: 'quer', Ua: 2000, Ud: -200, teil: 'e' }) },
  { id: 'mil5', label: L('Millikan: fünf Elementarladungen', 'Millikan: five elementary charges'), values: val({ mode: 'millikan', n: 5 }) },
  { id: 'kupfer', label: L('Hall-Effekt in Kupfer', 'Hall effect in copper'), values: val({ mode: 'hall', stoff: 'cu', B: 1, I: 5 }) },
  { id: 'chlor', label: L('Chlor-Isotope 35 und 37', 'Chlorine isotopes 35 and 37'), values: val({ mode: 'spektro', probe: 'chlor', B2: 0.5, ef: 20 }) },
  { id: 'c14', label: L('Kohlenstoff 12 und 13', 'Carbon 12 and 13'), values: val({ mode: 'spektro', probe: 'kohlenstoff', B2: 0.3, ef: 20 }) },
  { id: 'uran', label: L('Uran anreichern: 235 und 238', 'Enriching uranium: 235 and 238'), values: val({ mode: 'spektro', probe: 'uran', B2: 1.5, ef: 20 }) },
  { id: 'polar', label: L('Polarlicht: Schraubenbahn', 'Aurora: helical path'), values: val({ mode: 'spirale', al: 60, B: 1, teil: 'e' }) },
  { id: 'kreis', label: L('Senkrecht zum Feld: Kreis', 'Perpendicular to the field: circle'), values: val({ mode: 'spirale', al: 90, B: 1, teil: 'e' }) },
  { id: 'faden', label: L('Fadenstrahlrohr: 200 V, 1,5 A', 'Fine-beam tube: 200 V, 1.5 A'), values: val({ mode: 'faden', uf: 200, ih: 1.5 }) },
  { id: 'fadenGross', label: L('Zu schwaches Feld: Strahl trifft das Glas', 'Field too weak: beam hits the glass'), values: val({ mode: 'faden', uf: 300, ih: 0.8 }) },
  { id: 'saege', label: L('Oszilloskop: zwei Schwingungen sichtbar', 'Oscilloscope: two oscillations visible'), values: val({ mode: 'oszi', osaw: true, fr: 2, ay: 0.8 }) },
  { id: 'lissKreis', label: L('Lissajous: Kreis (1 : 1, 90°)', 'Lissajous: circle (1 : 1, 90°)'), values: val({ mode: 'oszi', osaw: false, fr: 1, ph: 90, ay: 1 }) },
  { id: 'acht', label: L('Lissajous: Acht (2 : 1)', 'Lissajous: figure of eight (2 : 1)'), values: val({ mode: 'oszi', osaw: false, fr: 2, ph: 0, ay: 1 }) },
  { id: 'quiz', label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
