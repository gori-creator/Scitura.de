/** Diagramm des Tafel-Kerns mit etwas mehr Platz für den Achsennamen. */
import type { Rect } from '../../../sim-core';
import { drawChart as drawBoardChart, type ChartSpec } from '../../../sim-core/math-board';
import type { View } from './common';

export { niceStep, sample, sampleLog, type ChartSpec, type Pt, type Series } from '../../../sim-core/math-board';

export const drawChart = (v: View, r: Rect, c: ChartSpec): ReturnType<typeof drawBoardChart> => drawBoardChart(v, r, { head: 29, ...c });
