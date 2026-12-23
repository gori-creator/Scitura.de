/** Beispiele: je Ansicht typische Fälle. */
const L = (de: string, en: string) => ({ de, en });
type Values = Record<string, string | number | boolean>;
const val = (values: Values) => values;
export const PRESETS = [
  { id: 'fuellen', label: L('Becken füllt sich', 'Tank fills up'), values: val({ mode: 'bestand', b0: 20, zu: 8, af: 'fest', ab: 3, n: 0 }) },
  { id: 'gleich', label: L('Gleich viel zu und ab', 'Equal inflow and outflow'), values: val({ mode: 'bestand', b0: 100, zu: 12, af: 'fest', ab: 12, n: 5 }) },
  { id: 'fliess', label: L('Von selbst ins Gleichgewicht', 'Balance by itself'), values: val({ mode: 'bestand', b0: 0, zu: 15, af: 'anteil', ab: 15, n: 0 }) },
  { id: 'kaninchen', label: L('Kaninchen: verstärkend', 'Rabbits: reinforcing'), values: val({ mode: 'rueck', sy: 'kaninchen', rt: 20, rn: 0 }) },
  { id: 'tee', label: L('Tee: ausgleichend', 'Tea: balancing'), values: val({ mode: 'rueck', sy: 'tee', rt: 20, rn: 0 }) },
  { id: 'geruecht', label: L('Gerücht: erst schnell, dann langsam', 'Rumour: first fast, then slow'), values: val({ mode: 'rueck', sy: 'geruecht', rt: 50, rn: 0 }) },
  { id: 'fein', label: L('Kleiner Zeitschritt', 'Small time step'), values: val({ mode: 'schritt', es: 'tee', dt: '1' }) },
  { id: 'grob', label: L('Viel zu großer Zeitschritt', 'Far too large time step'), values: val({ mode: 'schritt', es: 'tee', dt: '15' }) },
  { id: 'expo', label: L('Exponentiell, Rate verdoppelt', 'Exponential, rate doubled'), values: val({ mode: 'wachstum', wm: 'expo', w0: 50, wr: 5, wv: 'rate' }) },
  { id: 'logi', label: L('Logistisch mit Grenze 600', 'Logistic with limit 600'), values: val({ mode: 'wachstum', wm: 'logi', w0: 20, wr: 25, wk: 600, wv: 'aus' }) },
  { id: 'bauen', label: L('Modell für heißen Tee', 'Model for hot tea'), values: val({ mode: 'bauen', bd: 'tee', bz: 'kein', bo: 'fest' }) },
  { id: 'fische', label: L('Modell für Fische im Teich', 'Model for fish in a pond'), values: val({ mode: 'bauen', bd: 'fische', bz: 'anteil', bo: 'kein' }) },
  { id: 'practice', label: L('Üben', 'Practice'), values: val({ mode: 'ueben', qn: 1 }) },
];
