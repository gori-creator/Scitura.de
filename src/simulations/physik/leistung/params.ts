/** Regler der Simulation. Schlüssel und Werte stehen in geteilten Links und bleiben stabil. */
import type { ParamDef } from '../../../sim-core';

const L = (de: string, en: string) => ({ de, en });

const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));

export const PARAMS = [
  {
    key: 'mode',
    type: 'choice',
    label: L('Ansicht', 'View'),
    options: [
      { value: 'treppe', label: L('Treppe: deine Leistung', 'Stairs: your power') },
      { value: 'heben', label: L('Heben: Kran und Aufzug', 'Lifting: crane and lift') },
      { value: 'diagramm', label: L('Diagramm: zwei Läufer', 'Graph: two runners') },
      { value: 'energie', label: L('Energie im Haushalt', 'Energy at home') },
      { value: 'wasser', label: L('Wasserkraftwerk', 'Hydroelectric plant') },
      { value: 'fahrrad', label: L('Fahrrad: P = F · v', 'Bicycle: P = F · v') },
      { value: 'wirkung', label: L('Wirkungsgrad: Nutzen und Verlust', 'Efficiency: useful and wasted') },
      { value: 'ueben', label: L('Üben: Aufgaben', 'Practice: tasks') },
    ],
    default: 'treppe',
    display: 'menu',
  },
  { key: 'm', type: 'number', label: L('Masse', 'Mass'), min: 20, max: 120, step: 1, default: 55, unit: 'kg', visibleIf: inMode('treppe', 'energie') },
  { key: 'h', type: 'number', label: L('Höhe der Treppe', 'Height of the stairs'), min: 1, max: 20, step: 0.5, default: 6, unit: 'm', visibleIf: inMode('treppe', 'diagramm') },
  { key: 't', type: 'number', label: L('Zeit', 'Time'), min: 2, max: 60, step: 0.5, default: 8, unit: 's', visibleIf: inMode('treppe') },
  /* Heben */
  { key: 'lm', type: 'number', label: L('Last', 'Load'), min: 50, max: 2000, step: 50, default: 500, unit: 'kg', visibleIf: inMode('heben') },
  { key: 'lh', type: 'number', label: L('Hubhöhe', 'Lifting height'), min: 2, max: 40, step: 1, default: 12, unit: 'm', visibleIf: inMode('heben') },
  { key: 'lp', type: 'number', label: L('Motorleistung', 'Motor power'), min: 500, max: 20000, step: 500, default: 5000, unit: 'W', visibleIf: inMode('heben') },
  /* Diagramm */
  {
    key: 'gd',
    type: 'choice',
    label: L('Diagramm', 'Graph'),
    options: [
      { value: 'wt', label: L('Arbeit über der Zeit', 'Work against time') },
      { value: 'pt', label: L('Leistung über der Zeit', 'Power against time') },
    ],
    default: 'wt',
    visibleIf: inMode('diagramm'),
  },
  { key: 'ma', type: 'number', label: L('Anna: Masse', 'Anna: mass'), min: 20, max: 120, step: 1, default: 50, unit: 'kg', visibleIf: inMode('diagramm') },
  { key: 'ta', type: 'number', label: L('Anna: Zeit', 'Anna: time'), min: 2, max: 30, step: 0.5, default: 6, unit: 's', visibleIf: inMode('diagramm') },
  { key: 'mb', type: 'number', label: L('Ben: Masse', 'Ben: mass'), min: 20, max: 120, step: 1, default: 80, unit: 'kg', visibleIf: inMode('diagramm') },
  { key: 'tb', type: 'number', label: L('Ben: Zeit', 'Ben: time'), min: 2, max: 30, step: 0.5, default: 10, unit: 's', visibleIf: inMode('diagramm') },
  /* Energie */
  {
    key: 'dv',
    type: 'choice',
    label: L('Gerät', 'Device'),
    options: [
      { value: 'led', label: L('LED-Lampe (10 W)', 'LED lamp (10 W)') },
      { value: 'handy', label: L('Handy laden (15 W)', 'Charging a phone (15 W)') },
      { value: 'laptop', label: L('Laptop (50 W)', 'Laptop (50 W)') },
      { value: 'tv', label: L('Fernseher (100 W)', 'TV (100 W)') },
      { value: 'staub', label: L('Staubsauger (700 W)', 'Vacuum cleaner (700 W)') },
      { value: 'kocher', label: L('Wasserkocher (2000 W)', 'Kettle (2000 W)') },
      { value: 'wasch', label: L('Waschmaschine (2200 W)', 'Washing machine (2200 W)') },
    ],
    default: 'tv',
    display: 'menu',
    visibleIf: inMode('energie'),
  },
  { key: 'dur', type: 'number', label: L('Laufzeit', 'Running time'), min: 1, max: 240, step: 1, default: 60, unit: 'min', visibleIf: inMode('energie') },
  /* Wasser */
  { key: 'q', type: 'number', label: L('Wassermenge pro Sekunde', 'Water flow per second'), min: 0.5, max: 100, step: 0.5, default: 10, unit: 'm³/s', visibleIf: inMode('wasser') },
  { key: 'wh', type: 'number', label: L('Fallhöhe', 'Head (drop height)'), min: 2, max: 300, step: 1, default: 20, unit: 'm', visibleIf: inMode('wasser') },
  /* Fahrrad */
  { key: 'bm', type: 'number', label: L('Masse Fahrer + Rad', 'Mass rider + bike'), min: 50, max: 120, step: 1, default: 85, unit: 'kg', visibleIf: inMode('fahrrad') },
  { key: 'bs', type: 'number', label: L('Steigung', 'Gradient'), min: 0, max: 15, step: 0.5, default: 5, unit: '%', visibleIf: inMode('fahrrad') },
  { key: 'bv', type: 'number', label: L('Tempo', 'Speed'), min: 5, max: 40, step: 1, default: 15, unit: 'km/h', visibleIf: inMode('fahrrad') },
  /* Wirkungsgrad */
  {
    key: 'wk',
    type: 'choice',
    label: L('Betrachtung', 'Look at'),
    options: [
      { value: 'einzeln', label: L('Ein Gerät', 'One device') },
      { value: 'kette', label: L('Kette vom Kraftwerk', 'Chain from the power plant') },
    ],
    default: 'einzeln',
    visibleIf: inMode('wirkung'),
  },
  {
    key: 'eff',
    type: 'choice',
    label: L('Gerät', 'Device'),
    options: [
      { value: 'gluehlampe', label: L('Glühlampe', 'incandescent bulb') },
      { value: 'led', label: L('LED-Lampe', 'LED lamp') },
      { value: 'motor', label: L('Elektromotor', 'electric motor') },
      { value: 'auto', label: L('Benzinmotor', 'petrol engine') },
      { value: 'kohle', label: L('Kohlekraftwerk', 'coal power plant') },
      { value: 'solar', label: L('Solarzelle', 'solar cell') },
      { value: 'mensch', label: L('Mensch (Muskeln)', 'human (muscles)') },
    ],
    default: 'gluehlampe',
    display: 'menu',
    visibleIf: (v: { mode?: unknown; wk?: unknown }) => v.mode === 'wirkung' && v.wk !== 'kette',
  },
  {
    key: 'ke',
    type: 'choice',
    label: L('Am Ende der Kette', 'End of the chain'),
    options: [
      { value: 'gluehlampe', label: L('Glühlampe', 'incandescent bulb') },
      { value: 'led', label: L('LED-Lampe', 'LED lamp') },
      { value: 'motor', label: L('Elektromotor', 'electric motor') },
    ],
    default: 'gluehlampe',
    visibleIf: (v: { mode?: unknown; wk?: unknown }) => v.mode === 'wirkung' && v.wk === 'kette',
  },
  { key: 'pin', type: 'number', label: L('Aufgenommene Leistung', 'Power taken in'), min: 10, max: 2000, step: 10, default: 60, unit: 'W', visibleIf: inMode('wirkung') },
  /* Üben */
  { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: inMode('ueben') },
  { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: inMode('ueben') },
] as const satisfies readonly ParamDef[];
