import { txt as L } from './tasks';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'car', label: L('Ein Auto mit halber Lichtgeschwindigkeit', 'A car at half the speed of light'), values: val({ mode: 'lesen', ob: 'gleich', vb: 0.5, x0: -1, tn: 3, lk: false }) },
  { id: 'steep', label: L('Irrtum: Steil heißt schnell?', 'Misconception: steep means fast?'), values: val({ mode: 'lesen', ob: 'gleich', vb: 0.2, x0: 1, tn: 4, lk: false }) },
  { id: 'cone', label: L('Lichtkegel um ein Ereignis', 'Light cone around an event'), values: val({ mode: 'lesen', ob: 'anfahr', vb: 0.5, x0: -2, tn: 3, lk: true }) },
  { id: 'read', label: L('Ein Ereignis in zwei Systemen', 'One event in two frames'), values: val({ mode: 'system', th: 'ereignis', b: 0.6, ex: 2, et: 3, pa: true, lot: false }) },
  { id: 'lot', label: L('Irrtum: Mit dem Lot ablesen', 'Misconception: reading with a perpendicular'), values: val({ mode: 'system', th: 'ereignis', b: 0.5, ex: 3, et: 2, pa: true, lot: true }) },
  { id: 'onlight', label: L('Ein Ereignis auf der Lichtlinie', 'An event on the light line'), values: val({ mode: 'system', th: 'ereignis', b: 0.6, ex: 3, et: 3, pa: true, lot: false }) },
  { id: 'units', label: L('Einheiten über Hyperbeln', 'Units from hyperbolas'), values: val({ mode: 'system', th: 'einheiten', b: 0.6, hy: true, eq: false }) },
  { id: 'circle', label: L('Irrtum: Gleich lang auf dem Papier?', 'Misconception: equal length on paper?'), values: val({ mode: 'system', th: 'einheiten', b: 0.6, hy: true, eq: true }) },
  { id: 'add', label: L('0,6 c plus 0,6 c', '0.6 c plus 0.6 c'), values: val({ mode: 'system', th: 'addition', b: 0.6, u: 0.6 }) },
  { id: 'strikes', label: L('Zwei Blitze am Bahnsteig gleichzeitig', 'Two strikes, simultaneous on the platform'), values: val({ mode: 'gleich', gb: 0.6, gl: 4, gw: 'bahn', gs: true, gt: 2 }) },
  { id: 'intrain', label: L('Gleichzeitig im Zug', 'Simultaneous in the train'), values: val({ mode: 'gleich', gb: 0.6, gl: 4, gw: 'zug', gs: true, gt: 2 }) },
  { id: 'clock', label: L('Bewegte Uhr geht langsamer', 'A moving clock runs slow'), values: val({ mode: 'masse', mw: 'uhr', mr: 'sp', mb: 0.6, ml: 2, mh: true }) },
  { id: 'clock2', label: L('Und umgekehrt', 'And the other way round'), values: val({ mode: 'masse', mw: 'uhr', mr: 's', mb: 0.6, ml: 2, mh: false }) },
  { id: 'rod', label: L('Ein Stab wird kürzer gemessen', 'A rod is measured shorter'), values: val({ mode: 'masse', mw: 'stab', mr: 'sp', mb: 0.6, ml: 3, mh: true }) },
  { id: 'timelike', label: L('Zeitartig: Ursache möglich', 'Timelike: a cause is possible'), values: val({ mode: 'kausal', kx: 2, kt: 4, kb: 0.5 }) },
  { id: 'order', label: L('Irrtum: Die Reihenfolge ist für alle gleich', 'Misconception: the order is the same for all'), values: val({ mode: 'kausal', kx: 4, kt: 2, kb: 0.8 }) },
  { id: 'twins', label: L('Zwillinge: 4 Lj mit 0,8 c', 'Twins: 4 ly at 0.8 c'), values: val({ mode: 'zwillinge', zb: 0.8, zd: 4, zt: 7, zl: 'none' }) },
  { id: 'jump', label: L('Umkehr: Das „Jetzt“ springt', 'Turnaround: “now” jumps'), values: val({ mode: 'zwillinge', zb: 0.8, zd: 4, zt: 5, zl: 'gleich' }) },
  { id: 'signals', label: L('Jedes Jahr ein Funkgruß', 'A radio greeting every year'), values: val({ mode: 'zwillinge', zb: 0.6, zd: 3, zt: 10, zl: 'erde' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
