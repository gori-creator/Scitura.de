/** Beispiele: je Ansicht typische Fälle. */
const L = (de: string, en: string) => ({ de, en });
type Values = Record<string, string | number | boolean>;
const val = (values: Values) => values;
export const PRESETS = [
  { id: 'brief', label: L('Brief: Regel suchen', 'Letter: find the rule'), values: val({ mode: 'text', ta: 'mia', tp: 1 }) },
  { id: 'einbit', label: L('Verstecken mit 1 Bit', 'Hide with 1 bit'), values: val({ mode: 'verstecken', im: 'strand', kb: 1, px: 1 }) },
  { id: 'vierbit', label: L('Verstecken mit 4 Bits', 'Hide with 4 bits'), values: val({ mode: 'verstecken', im: 'wiese', kb: 4, px: 3 }) },
  { id: 'sechsbit', label: L('Zu viel: 6 Bits im Himmel', 'Too much: 6 bits in the sky'), values: val({ mode: 'verstecken', im: 'himmel', kb: 6, px: 2 }) },
  { id: 'lesen', label: L('Bild A auslesen', 'Read out picture A'), values: val({ mode: 'auslesen', fb: 'a', rs: 0 }) },
  { id: 'doppelt', label: L('Bild D: doppelt gesichert', 'Picture D: protected twice'), values: val({ mode: 'auslesen', fb: 'd', rs: 8 }) },
  { id: 'erstes', label: L('Bitebene mit dem Wert 128', 'Bit plane with the value 128'), values: val({ mode: 'ebenen', im: 'wiese', pl: 8, pm: 'ohne' }) },
  { id: 'verraten', label: L('Nachricht verrät sich im Himmel', 'Message gives itself away in the sky'), values: val({ mode: 'ebenen', im: 'himmel', pl: 1, pm: 'lang' }) },
  { id: 'gut', label: L('Gutes Versteck: Wiese', 'Good hiding place: meadow'), values: val({ mode: 'ebenen', im: 'wiese', pl: 1, pm: 'lang' }) },
  { id: 'krypt', label: L('Vergleich: verschlüsselt', 'Comparison: encrypted'), values: val({ mode: 'vergleich', vw: 'krypt', vs: 'blick' }) },
  { id: 'weg', label: L('Vergleich: mit Verlust komprimiert', 'Comparison: lossy compression'), values: val({ mode: 'vergleich', vw: 'steg', vs: 'komprimiert' }) },
  { id: 'practice', label: L('Üben', 'Practice'), values: val({ mode: 'ueben', qn: 1 }) },
];
