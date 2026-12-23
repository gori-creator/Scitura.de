/** Beispiele im Menü; jedes zeigt genau, was sein Name sagt. */
import { L } from './common';

/** Behält die genauen Auswahlwerte im Typ. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: L(de, en), values });

export const PRESETS = [
  preset('hand', 'Fall von Hand: Δt = 2 s', 'Fall by hand: Δt = 2 s', { mode: 'idee', im: 'fall', idt: '2', ik: 3 }),
  preset('fein', 'Fall fein gerechnet: Δt = 0,2 s', 'Fall in fine steps: Δt = 0.2 s', { mode: 'idee', im: 'fall', idt: '0.2', ik: 50 }),
  preset('bremsen', 'Vollbremsung Schritt für Schritt', 'Emergency braking step by step', { mode: 'idee', im: 'bremsen', idt: '0.5', ik: 12 }),
  preset('feder', 'Federschwingung von Hand', 'Spring oscillation by hand', { mode: 'idee', im: 'feder', idt: '0.2', ik: 20 }),
  preset('springer', 'Springer erreicht die Grenzgeschwindigkeit', 'Skydiver reaches terminal velocity', { mode: 'fall', fb: 'springer', ft: 100 }),
  preset('schwer', 'Fällt Schweres schneller? (2 × Masse)', 'Do heavy things fall faster? (2 × mass)', { mode: 'fall', fb: 'ball', fz: true, ft: 100 }),
  preset('vakuum', 'Fall ohne Luft', 'Fall without air', { mode: 'fall', fb: 'ball', fv: true, ft: 60 }),
  preset('regen', 'Warum Regen nicht weh tut', 'Why rain does not hurt', { mode: 'fall', fb: 'tropfen', ft: 80 }),
  preset('halbieren', 'Euler: Fehler und Δt', 'Euler: error and Δt', { mode: 'fehler', em: 'euler', edt: '1' }),
  preset('runden', 'Zu kleine Schritte mit 4 Ziffern', 'Too small steps with 4 digits', { mode: 'fehler', em: 'euler', edt: '0.001', er: true }),
  preset('aufschaukeln', 'Euler schaukelt die Feder auf', 'Euler blows up the spring', { mode: 'verfahren', vm: 'euler', vdt: '0.2', vn: 5 }),
  preset('cromer', 'Euler-Cromer bleibt beschränkt', 'Euler-Cromer stays bounded', { mode: 'verfahren', vm: 'cromer', vdt: '0.2', vn: 10 }),
  preset('fussball', 'Fußball: nicht 45°', 'Football: not 45°', { mode: 'wurf', wo: 'ball', wv: 25, wa: 45, wh: 0 }),
  preset('stoss', 'Kugelstoßen aus 2 m Höhe', 'Shot put from 2 m', { mode: 'wurf', wo: 'kugel', wv: 13, wa: 42, wh: 2 }),
  preset('tee', 'Tee kühlt ab (Programm)', 'Tea cools down (program)', { mode: 'programm', pa: 'kuehl', pd: '2', pz: 30 }),
  preset('kondensator', 'Kondensator entladen (Programm)', 'Discharging a capacitor (program)', { mode: 'programm', pa: 'kond', pd: '2', pz: 60 }),
];
