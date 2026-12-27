/** Erfundene Datensätze (fest eingebaut, keine echten Messungen). */
import type { Point } from './model';

export type Txt = { de: string; en: string };
export const txt = (de: string, en: string): Txt => ({ de, en });

export interface DataSet {
  id: string;
  label: Txt;
  /** Größe und Einheit der Achsen. */
  xName: Txt;
  yName: Txt;
  /** Kurze Namen ohne Einheit (Tabellen, Sätze). */
  xShort: Txt;
  yShort: Txt;
  xUnit: Txt;
  yUnit: Txt;
  points: readonly Point[];
  /** Einheit der umgerechneten Achse beim Abstieg. */
  unit: number;
  /** Sichtbarer Bereich im Diagramm. */
  view: { x: readonly [number, number]; y: readonly [number, number] };
  /** Startwerte: eigene Gerade, Vorhersagestelle und Ausreißer. */
  start: { m: number; b: number; xv: number; ox: number; oy: number };
  photo: string;
}

export const SETS: readonly DataSet[] = [
  {
    id: 'eis',
    label: txt('Eisverkauf und Temperatur', 'Ice cream sales and temperature'),
    xName: txt('Temperatur in °C', 'temperature in °C'),
    yName: txt('verkaufte Eiskugeln', 'scoops sold'),
    xShort: txt('Temperatur', 'temperature'),
    yShort: txt('Kugeln', 'scoops'),
    xUnit: txt('°C', '°C'),
    yUnit: txt('Kugeln', 'scoops'),
    points: [[14, 52], [15, 50], [17, 70], [19, 90], [21, 82], [22, 96], [24, 100], [26, 114], [27, 108], [29, 138]],
    unit: 10,
    view: { x: [12, 31], y: [20, 180] },
    start: { m: 3, b: 20, xv: 35, ox: 28, oy: 40 },
    photo: 'eisbecher',
  },
  {
    id: 'blume',
    label: txt('Höhe einer Sonnenblume', 'Height of a sunflower'),
    xName: txt('Alter in Tagen', 'age in days'),
    yName: txt('Höhe in cm', 'height in cm'),
    xShort: txt('Alter', 'age'),
    yShort: txt('Höhe', 'height'),
    xUnit: txt('Tagen', 'days'),
    yUnit: txt('cm', 'cm'),
    points: [[8, 20], [12, 31], [16, 33], [20, 47], [24, 50], [28, 66], [32, 70], [36, 81], [40, 88]],
    unit: 20,
    view: { x: [4, 44], y: [0, 110] },
    start: { m: 1, b: 20, xv: 90, ox: 36, oy: 30 },
    photo: 'sonnenblume',
  },
  {
    id: 'rad',
    label: txt('Fahrzeit mit dem Fahrrad', 'Cycling time'),
    xName: txt('Strecke in km', 'distance in km'),
    yName: txt('Fahrzeit in min', 'time in min'),
    xShort: txt('Strecke', 'distance'),
    yShort: txt('Fahrzeit', 'time'),
    xUnit: txt('km', 'km'),
    yUnit: txt('min', 'min'),
    points: [[1, 6], [2, 11], [3, 11], [4, 18], [5, 21], [6, 24], [8, 30], [9, 38], [11, 41]],
    unit: 5,
    view: { x: [0, 13], y: [0, 55] },
    start: { m: 2, b: 10, xv: 40, ox: 10, oy: 12 },
    photo: 'fahrrad',
  },
  {
    id: 'heizung',
    label: txt('Heizenergie und Außentemperatur', 'Heating energy and outdoor temperature'),
    xName: txt('Außentemperatur in °C', 'outdoor temperature in °C'),
    yName: txt('Heizenergie in kWh pro Tag', 'heating energy in kWh per day'),
    xShort: txt('Außentemperatur', 'outdoor temperature'),
    yShort: txt('Energie', 'energy'),
    xUnit: txt('°C', '°C'),
    yUnit: txt('kWh', 'kWh'),
    points: [[-6, 84], [-3, 70], [-1, 68], [1, 55], [3, 56], [6, 42], [8, 36], [11, 24], [13, 22]],
    unit: 10,
    view: { x: [-9, 16], y: [0, 100] },
    start: { m: -1, b: 60, xv: 30, ox: 11, oy: 85 },
    photo: 'heizkoerper',
  },
];

export const setOf = (id: string): DataSet => SETS.find((s) => s.id === id) ?? SETS[0]!;

export interface CurveSet {
  id: string;
  label: Txt;
  xName: Txt;
  yName: Txt;
  train: readonly Point[];
  test: readonly Point[];
  view: { x: readonly [number, number]; y: readonly [number, number] };
  photo: string;
}

export const CURVES: readonly CurveSet[] = [
  {
    id: 'giessen',
    label: txt('Gießen und Wachstum', 'Watering and growth'),
    xName: txt('Wasser pro Tag in dl', 'water per day in dl'),
    yName: txt('Zuwachs in cm', 'growth in cm'),
    train: [[1, 7.5], [2, 10.8], [3, 17.5], [4, 19.3], [5, 24.5], [6, 23.9], [7, 23.2], [8, 19.7], [9, 16.7]],
    test: [[1.5, 8], [2.5, 16.4], [3.5, 19.5], [4.5, 23.7], [5.5, 25.5], [6.5, 23], [7.5, 23.3], [8.5, 18.7]],
    view: { x: [0.5, 9.5], y: [0, 35] },
    photo: 'giesskanne',
  },
  {
    id: 'brems',
    label: txt('Bremsweg und Tempo', 'Braking distance and speed'),
    xName: txt('Tempo in km/h', 'speed in km/h'),
    yName: txt('Bremsweg in m', 'braking distance in m'),
    train: [[20, 4.3], [30, 7.2], [40, 14.6], [50, 25.2], [60, 41.3], [70, 50.7], [80, 66.4], [90, 82.6], [100, 104.8]],
    test: [[25, 7.6], [35, 13.2], [45, 22.6], [55, 32.7], [65, 44.4], [75, 57.9], [85, 73], [95, 95.7]],
    view: { x: [15, 105], y: [-10, 130] },
    photo: 'fahrrad',
  },
  {
    id: 'strom',
    label: txt('Stromverbrauch und Temperatur', 'Power use and temperature'),
    xName: txt('Außentemperatur in °C', 'outdoor temperature in °C'),
    yName: txt('Strom in kWh pro Tag', 'electricity in kWh per day'),
    train: [[-4, 18.6], [0, 13.4], [3, 12.5], [7, 9.5], [10, 10.3], [14, 9], [18, 9.2], [21, 9], [24, 10.4]],
    test: [[-2, 15.1], [1.5, 14.1], [5, 11.4], [8.5, 10.8], [12, 10.2], [16, 8.6], [19.5, 10], [22.5, 9.9]],
    view: { x: [-5, 25], y: [0, 25] },
    photo: 'thermometer',
  },
];

export const curveOf = (id: string): CurveSet => CURVES.find((s) => s.id === id) ?? CURVES[0]!;

/** Tage mit Temperatur, verkauften Eiskugeln und verkauften Sonnenbrillen. */
export const WEATHER: readonly (readonly [number, number, number])[] = [
  [14, 52, 7], [15, 62, 9], [16, 56, 6], [17, 76, 8], [18, 66, 13], [19, 88, 15], [20, 78, 12], [21, 96, 14],
  [22, 90, 19], [23, 112, 21], [24, 100, 18], [25, 120, 20], [26, 110, 25], [27, 130, 27], [28, 122, 24], [29, 140, 26],
];
export const icePairs: readonly Point[] = WEATHER.map((d) => [d[1], d[2]] as const);
export const iceByTemp: readonly Point[] = WEATHER.map((d) => [d[0], d[1]] as const);
export const glassesByTemp: readonly Point[] = WEATHER.map((d) => [d[0], d[2]] as const);
