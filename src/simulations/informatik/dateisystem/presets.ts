/** Voreinstellungen (Beispiele) für jede Ansicht. */
const L = (de: string, en: string) => ({ de, en });
const val = (values: Record<string, string | number | boolean>) => values;

export const PRESETS = [
  { id: 'open', label: L('Ordner „bio“ öffnen', 'Open the folder “biology”'), values: val({ mode: 'baum', bt: 'schule', bs: 'b', bg: 'liste' }) },
  { id: 'tree', label: L('Alles als Baum', 'Everything as a tree'), values: val({ mode: 'baum', bt: 'schule', bs: 'h', bg: 'baum' }) },
  { id: 'game', label: L('Ordner eines Spiels', 'Folders of a game'), values: val({ mode: 'baum', bt: 'spiel', bs: 'g', bg: 'baum' }) },
  { id: 'down', label: L('Nur abwärts: kein ..', 'Only downwards: no ..'), values: val({ mode: 'pfad', bt: 'schule', ps: 'b', pz: 'h' }) },
  { id: 'cross', label: L('Quer durch den Baum', 'Across the tree'), values: val({ mode: 'pfad', bt: 'schule', ps: 'n', pz: 'h' }) },
  { id: 'up', label: L('Nur aufwärts', 'Only upwards'), values: val({ mode: 'pfad', bt: 'schule', ps: 'i', pz: 's' }) },
  { id: 'walk1', label: L('Auftrag 1: zu den Formeln', 'Mission 1: to the formulas'), values: val({ mode: 'gehen', gq: 1, gt: '' }) },
  { id: 'walk5', label: L('Auftrag 5: über zwei Ordner', 'Mission 5: across two folders'), values: val({ mode: 'gehen', gq: 5, gt: '..' }) },
  { id: 'all', label: L('Ganzer Ordner zieht um', 'The whole folder moves'), values: val({ mode: 'verschieben', vm: 'b', vt: 'l', va: 'verschieben', vl: 'rel' }) },
  { id: 'doc', label: L('Nur das Dokument zieht um', 'Only the document moves'), values: val({ mode: 'verschieben', vm: 'v', vt: 'm', va: 'verschieben', vl: 'rel' }) },
  { id: 'abs', label: L('Absoluter Verweis nach dem Umzug', 'Absolute link after the move'), values: val({ mode: 'verschieben', vm: 'b', vt: 'l', va: 'verschieben', vl: 'abs' }) },
  { id: 'copy', label: L('Bild kopieren statt verschieben', 'Copy the picture instead of moving it'), values: val({ mode: 'verschieben', vm: 'h', vt: 'o', va: 'kopieren', vl: 'rel' }) },
  { id: 'types', label: L('Zwölf Dateinamen zuordnen', 'Sort twelve file names'), values: val({ mode: 'typen', yi: 1, ya: '' }) },
  { id: 'trap', label: L('Achtung: rechnung.pdf.exe', 'Careful: invoice.pdf.exe'), values: val({ mode: 'typen', yi: 6, ya: '' }) },
  { id: 'practice', label: L('Üben: relative Pfade', 'Practice: relative paths'), values: val({ mode: 'ueben', qn: 7, qa: '' }) },
];
