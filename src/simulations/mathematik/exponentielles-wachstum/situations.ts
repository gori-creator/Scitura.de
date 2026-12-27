/** Situationen der Ansicht „Linear oder exponentiell?“; Werte zu t = 0 … 4. */
import type { SequenceKind } from './model';

export type PictureId = 'taxi' | 'bakterien' | 'kerze' | 'muenzen' | 'quadrat' | 'auto' | 'sparschwein' | 'tabletten' | 'wanne' | 'ball' | 'buch' | 'stein' | 'treppe' | 'haus';

export interface Situation {
  kind: SequenceKind;
  values: readonly [number, number, number, number, number];
  title: { de: string; en: string };
  text: { de: string; en: string };
  /** Kopfzeilen der Tabelle: Zeit bzw. Anzahl und Größe */
  x: { de: string; en: string };
  y: { de: string; en: string };
  picture: PictureId;
}

const S = (kind: SequenceKind, picture: PictureId, values: Situation['values'], title: [string, string], text: [string, string], x: [string, string], y: [string, string]): Situation => ({
  kind,
  picture,
  values,
  title: { de: title[0], en: title[1] },
  text: { de: text[0], en: text[1] },
  x: { de: x[0], en: x[1] },
  y: { de: y[0], en: y[1] },
});

export const SITUATIONS: readonly Situation[] = [
  S('linear', 'taxi', [4, 6, 8, 10, 12], ['Taxifahrt', 'Taxi ride'], ['4 € Grundgebühr, dazu 2 € für jeden Kilometer.', '€4 basic fare plus €2 for every kilometre.'], ['km', 'km'], ['Preis in €', 'price in €']),
  S('exp', 'bakterien', [50, 100, 200, 400, 800], ['Bakterien', 'Bacteria'], ['Die Anzahl verdoppelt sich jede Stunde.', 'The number doubles every hour.'], ['Stunden', 'hours'], ['Anzahl', 'number']),
  S('linear', 'kerze', [20, 18.5, 17, 15.5, 14], ['Kerze', 'Candle'], ['Eine Kerze brennt jede Stunde 1,5 cm ab.', 'A candle burns down 1.5 cm every hour.'], ['Stunden', 'hours'], ['Höhe in cm', 'height in cm']),
  S('exp', 'muenzen', [1000, 1030, 1060.9, 1092.727, 1125.50881], ['Sparbuch', 'Savings account'], ['3 % Zinsen im Jahr, die Zinsen werden mitverzinst.', '3 % interest a year, and the interest earns interest.'], ['Jahre', 'years'], ['Guthaben in €', 'balance in €']),
  S('neither', 'quadrat', [1, 4, 9, 16, 25], ['Quadrat', 'Square'], ['Flächeninhalt eines Quadrats mit Seitenlänge t + 1.', 'Area of a square with side length t + 1.'], ['t', 't'], ['Fläche', 'area']),
  S('exp', 'auto', [20000, 16000, 12800, 10240, 8192], ['Gebrauchtwagen', 'Used car'], ['Ein Auto verliert jedes Jahr 20 % seines Werts.', 'A car loses 20 % of its value every year.'], ['Jahre', 'years'], ['Wert in €', 'value in €']),
  S('linear', 'sparschwein', [12, 17, 22, 27, 32], ['Sparschwein', 'Piggy bank'], ['12 € sind drin, jede Woche kommen 5 € dazu.', '€12 inside, €5 more every week.'], ['Wochen', 'weeks'], ['Geld in €', 'money in €']),
  S('exp', 'tabletten', [400, 200, 100, 50, 25], ['Medikament', 'Medicine'], ['Alle 4 Stunden halbiert sich die Menge im Blut.', 'The amount in the blood halves every 4 hours.'], ['je 4 h', 'per 4 h'], ['Menge in mg', 'amount in mg']),
  S('linear', 'wanne', [120, 108, 96, 84, 72], ['Badewanne', 'Bathtub'], ['Jede Minute fließen 12 Liter ab.', '12 litres run out every minute.'], ['Minuten', 'minutes'], ['Wasser in l', 'water in l']),
  S('exp', 'ball', [200, 120, 72, 43.2, 25.92], ['Springender Ball', 'Bouncing ball'], ['Jeder Sprung erreicht 60 % der vorigen Höhe.', 'Every bounce reaches 60 % of the previous height.'], ['Sprünge', 'bounces'], ['Höhe in cm', 'height in cm']),
  S('exp', 'buch', [1, 2, 4, 8, 16], ['Papier falten', 'Folding paper'], ['Jedes Falten verdoppelt die Zahl der Lagen.', 'Every fold doubles the number of layers.'], ['Faltungen', 'folds'], ['Lagen', 'layers']),
  S('neither', 'stein', [0, 5, 20, 45, 80], ['Fallender Stein', 'Falling stone'], ['Ein Stein fällt; der Weg ist etwa 5 · t² Meter.', 'A stone falls; the distance is about 5 · t² metres.'], ['Sekunden', 'seconds'], ['Weg in m', 'distance in m']),
  S('linear', 'treppe', [0, 18, 36, 54, 72], ['Treppe', 'Staircase'], ['Jede Stufe ist 18 cm hoch.', 'Every step is 18 cm high.'], ['Stufen', 'steps'], ['Höhe in cm', 'height in cm']),
  S('exp', 'haus', [1000, 1010, 1020.1, 1030.301, 1040.60401], ['Kleinstadt', 'Small town'], ['Die Einwohnerzahl wächst um 1 % im Jahr.', 'The population grows by 1 % a year.'], ['Jahre', 'years'], ['Einwohner', 'residents']),
];
