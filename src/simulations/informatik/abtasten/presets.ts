/** Voreinstellungen (Beispiele) für jede Ansicht. */
const L = (de: string, en: string) => ({ de, en });
const val = (values: Record<string, string | number | boolean>) => values;

export const PRESETS = [
  { id: 'sort', label: L('Zehn Karten zuordnen', 'Sort ten cards'), values: val({ mode: 'zuordnen', di: 1, da: '' }) },
  { id: 'tone', label: L('Reiner Ton mit 16 Messwerten', 'Pure tone with 16 samples'), values: val({ mode: 'abtasten', sc: 'ton', sn: 16, sk: 3 }) },
  { id: 'dense', label: L('Klang mit 64 Messwerten', 'Sound with 64 samples'), values: val({ mode: 'abtasten', sc: 'klang', sn: 64, sk: 10 }) },
  { id: 'day', label: L('Temperatur: stündlich gemessen', 'Temperature: measured every hour'), values: val({ mode: 'abtasten', sc: 'temp', sn: 24, sk: 16 }) },
  { id: 'heart', label: L('Herzschlag: Die Spitze fehlt', 'Heartbeat: the peak is missing'), values: val({ mode: 'abtasten', sc: 'herz', sn: 10, sk: 2 }) },
  { id: 'join', label: L('Messpunkte gerade verbinden', 'Join the samples with lines'), values: val({ mode: 'abtasten', sc: 'ton', sn: 16, sk: 3, sf: 'linie' }) },
  { id: 'two', label: L('2 Bit: nur vier Stufen', '2 bits: only four levels'), values: val({ mode: 'quant', sc: 'ton', sn: 16, sk: 3, sb: 2 }) },
  { id: 'four', label: L('Temperatur mit 4 Bit', 'Temperature with 4 bits'), values: val({ mode: 'quant', sc: 'temp', sn: 24, sk: 16, sb: 4 }) },
  { id: 'eight', label: L('8 Bit: Stufen kaum zu sehen', '8 bits: levels hardly visible'), values: val({ mode: 'quant', sc: 'klang', sn: 32, sk: 5, sb: 8 }) },
  { id: 'enough', label: L('400 Hz: Abtastrate reicht', '400 Hz: sampling rate is enough'), values: val({ mode: 'alias', af: 400, ar: 1000 }) },
  { id: 'wrong', label: L('700 Hz: falscher Ton', '700 Hz: wrong tone'), values: val({ mode: 'alias', af: 700, ar: 1000 }) },
  { id: 'silent', label: L('Genau die halbe Rate: Stille', 'Exactly half the rate: silence'), values: val({ mode: 'alias', af: 500, ar: 1000 }) },
  { id: 'cd', label: L('Eine Minute in CD-Qualität', 'One minute in CD quality'), values: val({ mode: 'groesse', gr: '44100', gb: '16', gc: '2', gs: 60 }) },
  { id: 'phone', label: L('Eine Minute wie am Telefon', 'One minute as on the telephone'), values: val({ mode: 'groesse', gr: '8000', gb: '8', gc: '1', gs: 60 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
