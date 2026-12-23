/** Beispiele: je Maschine typische Rechnungen. */
const L = (de: string, en: string) => ({ de, en });
type Values = Record<string, string | number | boolean>;
const val = (values: Values) => values;
export const PRESETS = [
  { id: 'lesen', label: L('Abakus: Zahl ablesen', 'Abacus: read the number'), values: val({ mode: 'abakus', aa: '2706', ab: 0, at: 0 }) },
  { id: 'uebertrag', label: L('Abakus: 358 + 467', 'Abacus: 358 + 467'), values: val({ mode: 'abakus', aa: '358', ab: 467, at: 0 }) },
  { id: 'kette', label: L('Abakus: 999 + 1', 'Abacus: 999 + 1'), values: val({ mode: 'abakus', aa: '999', ab: 1, at: 1 }) },
  { id: 'einstellig', label: L('Rechenstäbchen: 425 · 6', 'Napier’s bones: 425 · 6'), values: val({ mode: 'staebchen', nm: 425, nf: 6 }) },
  { id: 'zweistellig', label: L('Rechenstäbchen: 425 · 36', 'Napier’s bones: 425 · 36'), values: val({ mode: 'staebchen', nm: 425, nf: 36 }) },
  { id: 'kurbeln', label: L('Staffelwalze: 34 einstellen', 'Stepped drum: set 34'), values: val({ mode: 'walze', wd: 34, wv: 0, wr: '', wz: '' }) },
  { id: 'schlitten', label: L('Staffelwalze: 34 · 12', 'Stepped drum: 34 · 12'), values: val({ mode: 'walze', wd: 34, wv: 1, wr: '408', wz: '12' }) },
  { id: 'relais', label: L('Relais: 6 + 7', 'Relays: 6 + 7'), values: val({ mode: 'relais', ra: 6, rb: 7, rp: 1 }) },
  { id: 'wandern', label: L('Relais: Übertrag wandert (15 + 1)', 'Relays: the carry travels (15 + 1)'), values: val({ mode: 'relais', ra: 15, rb: 1, rp: 3 }) },
  { id: 'leibniz', label: L('Zeitleiste: Staffelwalze', 'Timeline: stepped drum'), values: val({ mode: 'zeit', zt: 'staffelwalze' }) },
  { id: 'z3', label: L('Zeitleiste: Z3', 'Timeline: Z3'), values: val({ mode: 'zeit', zt: 'z3' }) },
  { id: 'practice', label: L('Üben', 'Practice'), values: val({ mode: 'ueben', qn: 1 }) },
];
