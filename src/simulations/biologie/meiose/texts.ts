/** Namen und kurze Sätze zu jeder Phase. */
import type { BiText } from '../../../sim-core/bio';
import type { Kind, PhaseId } from './model';

const L = (de: string, en: string): BiText => ({ de, en });

export const PHASE_NAME: Record<PhaseId, BiText> = {
  inter: L('Vor der Meiose', 'Before meiosis'),
  pro1: L('Prophase I', 'Prophase I'),
  meta1: L('Metaphase I', 'Metaphase I'),
  ana1: L('Anaphase I', 'Anaphase I'),
  telo1: L('Telophase I', 'Telophase I'),
  pro2: L('Prophase II', 'Prophase II'),
  meta2: L('Metaphase II', 'Metaphase II'),
  ana2: L('Anaphase II', 'Anaphase II'),
  telo2: L('Telophase II', 'Telophase II'),
  done: L('Keimzellen', 'Gametes'),
};

/** Kurznamen für die Zeitleiste */
export const SHORT: Record<PhaseId, BiText> = {
  inter: L('Start', 'Start'),
  pro1: L('Pro I', 'Pro I'),
  meta1: L('Meta I', 'Meta I'),
  ana1: L('Ana I', 'Ana I'),
  telo1: L('Telo I', 'Telo I'),
  pro2: L('Pro II', 'Pro II'),
  meta2: L('Meta II', 'Meta II'),
  ana2: L('Ana II', 'Ana II'),
  telo2: L('Telo II', 'Telo II'),
  done: L('Ziel', 'End'),
};

export function phaseText(id: PhaseId, kind: Kind, co: boolean): BiText {
  switch (id) {
    case 'inter':
      return L(
        'Vor der Meiose wurde die DNA verdoppelt. Jedes der 4 Chromosomen besteht aus zwei gleichen Schwesterchromatiden.',
        'The DNA was copied before meiosis. Each of the 4 chromosomes consists of two identical sister chromatids.',
      );
    case 'pro1':
      return co
        ? L('Homologe Chromosomen legen sich paarweise aneinander. Nicht-Schwesterchromatiden tauschen Stücke aus (Crossing-over).', 'Homologous chromosomes pair up. Non-sister chromatids exchange pieces (crossing over).')
        : L('Homologe Chromosomen legen sich paarweise aneinander. In diesem Modell ist das Crossing-over ausgeschaltet.', 'Homologous chromosomes pair up. Crossing over is switched off in this model.');
    case 'meta1':
      return L(
        'Die Paare liegen in der Zellmitte. Welches Chromosom nach links zeigt, ist bei jedem Paar Zufall.',
        'The pairs lie in the middle of the cell. Which chromosome faces left is a matter of chance for each pair.',
      );
    case 'ana1':
      return L(
        'Die homologen Chromosomen werden getrennt. Die Schwesterchromatiden bleiben zusammen.',
        'The homologous chromosomes are separated. The sister chromatids stay together.',
      );
    case 'telo1':
      return kind === 'ei'
        ? L('Es entstehen eine große Zelle und ein kleines Polkörperchen. Jede hat nur noch 2 Chromosomen.', 'A large cell and a small polar body form. Each has only 2 chromosomes left.')
        : L('Zwei Zellen entstehen. Jede hat nur noch 2 Chromosomen: Der Satz ist halbiert.', 'Two cells form. Each has only 2 chromosomes: the set has been halved.');
    case 'pro2':
      return L(
        'Ohne neue Verdopplung der DNA beginnt die zweite Teilung. Neue Spindeln entstehen.',
        'Without copying the DNA again, the second division begins. New spindles form.',
      );
    case 'meta2':
      return L(
        'In jeder Zelle liegen die Chromosomen einzeln in einer Ebene, wie bei der Mitose.',
        'In each cell the chromosomes line up individually in one plane, as in mitosis.',
      );
    case 'ana2':
      return L(
        'Jetzt trennen sich die Schwesterchromatiden. Jedes zählt nun als eigenes Chromosom.',
        'Now the sister chromatids separate. Each one now counts as a chromosome of its own.',
      );
    case 'telo2':
      return kind === 'ei'
        ? L('Die große Zelle gibt ein zweites Polkörperchen ab. Auch das erste teilt sich im Modell.', 'The large cell releases a second polar body. In the model the first one divides too.')
        : L('Die Zellen teilen sich. Um die Chromosomen entsteht wieder eine Kernhülle.', 'The cells divide. A nuclear envelope forms around the chromosomes again.');
    default:
      return kind === 'ei'
        ? L('Aus einer Vorläuferzelle: eine große Eizelle mit dem Vorrat an Zellplasma und drei kleine Polkörperchen, die zugrunde gehen.', 'From one precursor cell: one large egg cell with the store of cytoplasm and three small polar bodies, which perish.')
        : L('Aus einer Vorläuferzelle sind vier Spermienzellen mit je 2 Chromosomen geworden.', 'One precursor cell has become four sperm cells with 2 chromosomes each.');
  }
}
