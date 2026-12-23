/** Voreinstellungen (Beispiele) für jede Ansicht. */
const L = (de: string, en: string) => ({ de, en });
const val = (values: Record<string, string | number | boolean>) => values;

export const PRESETS = [
  { id: 'pc', label: L('PC: der Prozessor', 'PC: the processor'), values: val({ mode: 'teile', tg: 'pc', tb: 'p' }) },
  { id: 'phone', label: L('Handy: der Touchscreen', 'Phone: the touchscreen'), values: val({ mode: 'teile', tg: 'handy', tb: 't' }) },
  { id: 'calc', label: L('Taschenrechner: 7 + 5', 'Calculator: 7 + 5'), values: val({ mode: 'eva', eg: 'rechner', ez: 5, es: 1 }) },
  { id: 'cold', label: L('Waschmaschine: Wasser zu kalt', 'Washing machine: water too cold'), values: val({ mode: 'eva', eg: 'wasch', ez: 18, es: 3 }) },
  { id: 'warm', label: L('Waschmaschine: Wasser warm genug', 'Washing machine: water warm enough'), values: val({ mode: 'eva', eg: 'wasch', ez: 40, es: 3 }) },
  { id: 'till', label: L('Kasse: drei Brötchen', 'Checkout: three rolls'), values: val({ mode: 'eva', eg: 'kasse', ez: 3, es: 4 }) },
  { id: 'sort', label: L('Zwölf Geräte zuordnen', 'Sort twelve devices'), values: val({ mode: 'zuordnen', yi: 1, ya: '' }) },
  { id: 'both', label: L('Karte 3: Touchscreen', 'Card 3: touchscreen'), values: val({ mode: 'zuordnen', yi: 3, ya: '' }) },
  { id: 'lost', label: L('Strom weg ohne Speichern', 'Power cut without saving'), values: val({ mode: 'speichern', sa: 'ottx' }) },
  { id: 'saved', label: L('Erst speichern, dann Strom aus', 'Save first, then power off'), values: val({ mode: 'speichern', sa: 'ottsx' }) },
  { id: 'half', label: L('Nach dem Speichern weitergetippt', 'Typed on after saving'), values: val({ mode: 'speichern', sa: 'otstx' }) },
  { id: 'fits', label: L('16 GB: Browser und Spiel', '16 GB: browser and game'), values: val({ mode: 'platz', pp: 'bg', pr: '16', pm: 'ssd' }) },
  { id: 'tight', label: L('8 GB: Browser und Spiel', '8 GB: browser and game'), values: val({ mode: 'platz', pp: 'bg', pr: '8', pm: 'ssd' }) },
  { id: 'slow', label: L('Alte Festplatte, viel offen', 'Old hard disk, a lot open'), values: val({ mode: 'platz', pp: 'bwv', pr: '8', pm: 'hdd' }) },
  { id: 'practice', label: L('Üben: Ladezeit berechnen', 'Practice: work out loading time'), values: val({ mode: 'ueben', qn: 7, qa: '' }) },
];
