/** Beispiele: je Ansicht ein typischer Fall und eine Falle. */
import { encodeSource } from '../../../sim-core/info';
import { levelById } from './levels';

const L = (de: string, en: string) => ({ de, en });
const val = (values: Record<string, string | number | boolean>) => values;
const run = (lv: string, prg: string, pt: number, pd = 1, ed = 'blocks') => val({ mode: 'programm', lv, prg: prg && encodeSource(prg), pt, pd, ed });
const heat = (rm: string, rg: number, rw: boolean) => val({ mode: 'regeln', rm, rt: 20, rg, ro: 5, rw, rs: 6 });
export const PRESETS = [
  { id: 'herz', label: L('Auftrag 1: Herzschlag', 'Job 1: heartbeat'), values: run('herz', '', 0) },
  { id: 'lauflicht', label: L('Lauflicht: Musterlösung', 'Running light: sample solution'), values: run('lauflicht', levelById('lauflicht').solution, 2) },
  { id: 'nachtlicht', label: L('Nachtlicht ohne Schleife', 'Night light without a loop'), values: run('nachtlicht', '', 12) },
  { id: 'regler', label: L('Lüfter mit zwei Schwellen', 'Fan with two thresholds'), values: run('regler', levelById('regler').solution, 13) },
  { id: 'haengt', label: L('Endlosschleife ohne wait', 'Endless loop without wait'), values: run('frei', 'while True:\n    show_heart()', 0, 1, 'text') },
  { id: 'dimmen', label: L('LED auf 30 % dimmen', 'Dim an LED to 30%'), values: val({ mode: 'pulse', ad: 30, af: '100' }) },
  { id: 'flackern', label: L('Zu langsame Pulse flackern', 'Pulses that are too slow flicker'), values: val({ mode: 'pulse', ad: 50, af: '10' }) },
  { id: 'grob', label: L('Drehregler mit nur 3 Bit', 'Rotary knob with only 3 bits'), values: val({ mode: 'sensor', ss: 'dreh', sx: 50, sb: 3 }) },
  { id: 'fein', label: L('Temperatur mit 10 Bit', 'Temperature with 10 bits'), values: val({ mode: 'sensor', ss: 'temperatur', sx: 55, sb: 10 }) },
  { id: 'zimmer', label: L('Messreihe im Klassenzimmer', 'Series of readings in the classroom'), values: val({ mode: 'messen', mc: 'zimmer', me: '30', ml: 22, mi: 1, mw: true }) },
  { id: 'verpasst', label: L('Kühlschrank: zu selten gemessen', 'Fridge: measured too rarely'), values: val({ mode: 'messen', mc: 'kuehlschrank', me: '60', ml: 7, mi: 1, mw: true }) },
  { id: 'uhr', label: L('Heizen nach der Uhr, Fenster offen', 'Heating by the clock, window open'), values: heat('steuern', 1, true) },
  { id: 'regeln', label: L('Heizen nach der Temperatur, Fenster offen', 'Heating by temperature, window open'), values: heat('regeln', 1, true) },
  { id: 'flattern', label: L('Regeln ohne Abstand', 'Closed loop without a gap'), values: heat('regeln', 0, false) },
  { id: 'iot', label: L('Bewegungsmelder am Server', 'Motion detector on the server'), values: val({ mode: 'iot', ie: '15', iw: 'server', il: 'ok' }) },
  { id: 'ausfall', label: L('Internet ausgefallen', 'Internet down'), values: val({ mode: 'iot', ie: '15', iw: 'server', il: 'aus' }) },
  { id: 'practice', label: L('Üben', 'Practice'), values: val({ mode: 'ueben', qn: 1 }) },
];
