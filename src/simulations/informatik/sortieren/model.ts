/**
 * Rechenlogik der Simulation „Sortierverfahren im Vergleich“: Die Algorithmen
 * stehen einmal im Informatik-Kern (`src/sim-core/info/sort`), damit alle
 * Sortier-Simulationen dieselben Schritte und Zahlen zeigen.
 */
export {
  ALGOS,
  INPUT_KINDS,
  MAX_N,
  CODE,
  LINES,
  ALGO_NAME,
  ALGO_SHORT,
  STABLE,
  moveCounter,
  counterNames,
  moves,
  clampN,
  makeInput,
  isInputKind,
  isAlgo,
  isSorted,
  inversions,
  minSwaps,
  runSort,
  pairs,
  comparisonsFormula,
  COST_KINDS,
  RANDOM_RUNS,
  cost,
  costCurve,
  stepTicks,
  stepAtTick,
  totalTicks,
  placements,
} from '../../../sim-core/info';
export {
  FIVE,
  ANY_SHORT,
  ANY_STABLE,
  anyCounterNames,
  runAny,
  workOf,
  anyCost,
  mergeBounds,
  bestQuick,
} from '../../../sim-core/info';
export type { Algo, InputKind, PointerMark, SortState, SortRun, RunOptions, CostKind, Metric, AnyAlgo, FiveAlgo, AnyRun, Work, PivotRule } from '../../../sim-core/info';
