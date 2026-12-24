/** Beispiele im Menü; jedes zeigt genau, was sein Name sagt. */
import { L } from './common';

/** Behält die genauen Auswahlwerte im Typ. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: L(de, en), values });

export const PRESETS = [
  preset('haus', 'Haus mit Satteldach in drei Ansichten', 'Gable-roofed house in three views', { mode: 'tafeln', body: 'haus', a: 10, b: 6, h: 3, d: 3, pt: 0 }),
  preset('rinne', 'Verdeckte Kanten: Quader mit Rinne', 'Hidden edges: block with a groove', { mode: 'tafeln', body: 'nut', a: 10, b: 6, h: 4, d: 3, pt: 0 }),
  preset('punkt', 'Punkt P am First verfolgen', 'Follow point P on the ridge', { mode: 'tafeln', body: 'haus', a: 10, b: 6, h: 3, d: 3, pt: 9 }),
  preset('kavalier', 'Schrägbild: 45° und k = ½', 'Oblique drawing: 45° and k = ½', { mode: 'schraeg', body: 'quader', a: 6, b: 4, h: 4, al: 45, k: 0.5, iso: false }),
  preset('iso', 'Schrägbild neben Isometrie', 'Oblique next to isometric', { mode: 'schraeg', body: 'quader', a: 6, b: 6, h: 6, al: 45, k: 0.5, iso: true }),
  preset('wohnung', 'Wohnung im Maßstab 1 : 100', 'Flat at scale 1 : 100', { mode: 'grundriss', fp: 'wohnung', ms: '100', rm: 'wohnen', pm: false }),
  preset('bett', 'Passt das Doppelbett ins Schlafzimmer?', 'Does the double bed fit the bedroom?', { mode: 'grundriss', fp: 'wohnung', ms: '50', rm: 'schlafen', mo: 'doppelbett', mx: 62, my: 8, md: false }),
  preset('sattel', 'Satteldach umklappen', 'Unfold a gable roof', { mode: 'dach', rt: 'sattel', ra: 10, rb: 6, beta: 40, kl: 0 }),
  preset('walm', 'Walmdach: vier Flächen', 'Hip roof: four surfaces', { mode: 'dach', rt: 'walm', ra: 12, rb: 8, beta: 35, kl: 100 }),
  preset('hundert', '100 % Neigung sind 45°', 'A 100 % pitch is 45°', { mode: 'dach', rt: 'pult', ra: 10, rb: 6, beta: 45, kl: 100 }),
  preset('treppe', 'Treppe: 16 Stufen, Auftritt 28 cm', 'Stairs: 16 steps, going 28 cm', { mode: 'schnitt', cut: 'quer', ge: 2, gh: 2.8, st: 16, au: 28 }),
  preset('plan', 'So entsteht der Grundriss', 'How a floor plan is made', { mode: 'schnitt', cut: 'waag' }),
  preset('eindeutig', 'Würfel: die Ansichten legen alles fest', 'Cubes: the views fix everything', { mode: 'wuerfel', wb: '001/011/223', gleich: false }),
  preset('mehrdeutig', 'Gleiche Ansichten, anderer Körper', 'Same views, different solid', { mode: 'wuerfel', wb: '221/231/122', gleich: true, nr: 1 }),
];
