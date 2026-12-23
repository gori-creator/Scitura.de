/** Beispiele: Jedes setzt alle Werte seiner Ansicht, damit es genau den Namen zeigt. */
const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'bare', label: L('Erde ohne Atmosphäre (Albedo 0,30)', 'Earth without atmosphere (albedo 0.30)'), values: val({ mode: 'bilanz', alb: 0.3, sol: 1361 }) },
  { id: 'snow', label: L('Schneeball: Albedo 0,60', 'Snowball: albedo 0.60'), values: val({ mode: 'bilanz', alb: 0.6, sol: 1361 }) },
  { id: 'today', label: L('Heute: ε = 0,78', 'Today: ε = 0.78'), values: val({ mode: 'schicht', alb: 0.3, eps: 0.78, mir: false }) },
  { id: 'none', label: L('Keine Treibhausgase: ε = 0', 'No greenhouse gases: ε = 0'), values: val({ mode: 'schicht', alb: 0.3, eps: 0, mir: false }) },
  { id: 'full', label: L('Alles wird aufgenommen: ε = 1', 'Everything absorbed: ε = 1'), values: val({ mode: 'schicht', alb: 0.3, eps: 1, mir: false }) },
  { id: 'mirror', label: L('Spiegel-Idee mit ε = 0,78', 'Mirror idea with ε = 0.78'), values: val({ mode: 'schicht', alb: 0.3, eps: 0.78, mir: true }) },
  { id: 'co2band', label: L('CO₂ bei 15 µm', 'CO₂ at 15 µm'), values: val({ mode: 'gase', gas: 'co2', lam: 15, te: 288 }) },
  { id: 'window', label: L('Atmosphärisches Fenster: 11 µm', 'Atmospheric window: 11 µm'), values: val({ mode: 'gase', gas: 'all', lam: 11, te: 288 }) },
  { id: 'ozone', label: L('Ozon und UV bei 0,25 µm', 'Ozone and UV at 0.25 µm'), values: val({ mode: 'gase', gas: 'o3', lam: 0.25, te: 288 }) },
  { id: 'double', label: L('CO₂ verdoppelt: 560 ppm', 'CO₂ doubled: 560 ppm'), values: val({ mode: 'co2', c: 560, ecs: '3' }) },
  { id: 'now', label: L('Rund 420 ppm (Anfang der 2020er)', 'About 420 ppm (early 2020s)'), values: val({ mode: 'co2', c: 420, ecs: '3' }) },
  { id: 'loop', label: L('Rückkopplungen nach 12 Runden', 'Feedbacks after 12 rounds'), values: val({ mode: 'rueck', fw: 0.4, fi: 0.11, fc: 0.13, it: 12 }) },
  { id: 'noloop', label: L('Ohne weitere Rückkopplungen', 'Without further feedbacks'), values: val({ mode: 'rueck', fw: 0, fi: 0, fc: 0, it: 12 }) },
  { id: 'venus', label: L('Venus: heißer als erwartet', 'Venus: hotter than expected'), values: val({ mode: 'vergleich', vt: 'planeten', ort: 'venus' }) },
  { id: 'moon', label: L('Mond: keine Luft', 'Moon: no air'), values: val({ mode: 'vergleich', vt: 'planeten', ort: 'moon' }) },
  { id: 'house', label: L('Gewächshaus mit offenem Fenster', 'Glasshouse with open window'), values: val({ mode: 'vergleich', vt: 'haus', dach: true }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
