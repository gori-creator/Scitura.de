/** Namen und je zwei kurze Sätze zu jeder Phase. */
import type { BiText } from '../../../sim-core/bio';
import type { PhaseId, RootPhase } from './model';

const L = (de: string, en: string): BiText => ({ de, en });

export const PHASE_NAME: Record<PhaseId, BiText> = {
  g1: L('Interphase: G₁', 'Interphase: G₁'),
  s: L('Interphase: S', 'Interphase: S'),
  g2: L('Interphase: G₂', 'Interphase: G₂'),
  pro: L('Prophase', 'Prophase'),
  meta: L('Metaphase', 'Metaphase'),
  ana: L('Anaphase', 'Anaphase'),
  telo: L('Telophase', 'Telophase'),
  done: L('Zwei Tochterzellen', 'Two daughter cells'),
};

export function phaseText(id: PhaseId, plant: boolean): BiText {
  switch (id) {
    case 'g1':
      return L(
        'Die Zelle wächst und arbeitet. Jedes Chromosom besteht aus einem Chromatid und ist als langer, dünner Faden im Kern verteilt.',
        'The cell grows and works. Each chromosome consists of one chromatid and lies in the nucleus as a long, thin thread.',
      );
    case 's':
      return L(
        'Die DNA wird verdoppelt. Danach besteht jedes Chromosom aus zwei gleichen Schwesterchromatiden.',
        'The DNA is copied. Afterwards each chromosome consists of two identical sister chromatids.',
      );
    case 'g2':
      return plant
        ? L('Die Zelle wächst weiter und bereitet die Teilung vor. Sie enthält jetzt doppelt so viel DNA wie vorher.', 'The cell grows on and prepares for division. It now contains twice as much DNA as before.')
        : L('Die Zelle wächst weiter und bereitet die Teilung vor. Auch die Centriolen wurden verdoppelt.', 'The cell grows on and prepares for division. The centrioles have been doubled as well.');
    case 'pro':
      return plant
        ? L('Die Chromosomen verdichten sich und werden sichtbar, die Spindel entsteht. Die Kernhülle löst sich auf.', 'The chromosomes condense and become visible, the spindle forms. The nuclear envelope breaks down.')
        : L('Die Chromosomen verdichten sich und werden sichtbar, die Centriolen wandern zu den Polen. Die Kernhülle löst sich auf.', 'The chromosomes condense and become visible, the centrioles move to the poles. The nuclear envelope breaks down.');
    case 'meta':
      return L(
        'Die Chromosomen liegen in einer Ebene in der Mitte der Zelle. An jedem Chromatid setzt eine Spindelfaser von einem Pol an.',
        'The chromosomes lie in one plane in the middle of the cell. A spindle fibre from one pole is attached to each chromatid.',
      );
    case 'ana':
      return L(
        'Die Schwesterchromatiden trennen sich und werden zu den Polen gezogen. Jedes zählt jetzt als eigenes Chromosom.',
        'The sister chromatids separate and are pulled to the poles. Each one now counts as a chromosome of its own.',
      );
    case 'telo':
      return plant
        ? L('Um jede Gruppe entsteht eine neue Kernhülle, die Chromosomen entschrauben sich. In der Mitte wächst die Zellplatte.', 'A new nuclear envelope forms around each group and the chromosomes unwind. The cell plate grows in the middle.')
        : L('Um jede Gruppe entsteht eine neue Kernhülle, die Chromosomen entschrauben sich. Die Zelle schnürt sich in der Mitte ein.', 'A new nuclear envelope forms around each group and the chromosomes unwind. The cell pinches in at the middle.');
    default:
      return L(
        'Aus einer Zelle sind zwei erbgleiche Zellen geworden. Jede hat wieder 4 Chromosomen aus je einem Chromatid.',
        'One cell has become two genetically identical cells. Each has 4 chromosomes of one chromatid each again.',
      );
  }
}

/** Kurznamen für Zeitleiste und Wurzelspitze */
export const SHORT: Record<RootPhase | 'two', BiText> = {
  inter: L('Interphase', 'Interphase'),
  pro: L('Prophase', 'Prophase'),
  meta: L('Metaphase', 'Metaphase'),
  ana: L('Anaphase', 'Anaphase'),
  telo: L('Telophase', 'Telophase'),
  two: L('2 Zellen', '2 cells'),
};
