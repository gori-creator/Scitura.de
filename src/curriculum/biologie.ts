import { L, area, planned, topic } from './helpers';
import type { Subject } from './types';

/**
 * Biologie: im Aufbau, nur per Link erreichbar (hidden), mit noindex.
 * Auftrag und Aufteilung: docs/agenten/AUFTRAG-BIOLOGIE-SITZUNG.md (Welle 1, 14 Simulationen).
 * Entwurf (26.12.2026): Die Lehrpläne sind noch nicht ausgewertet, Klassenstufen sind geschätzt.
 * Wer eine Simulation fertig baut, ersetzt nur ihren `planned(...)`-Eintrag durch den
 * vollständigen Eintrag (status 'ready', slug, summary, keywords); Bereiche und Themen
 * bleiben, damit parallel nichts kollidiert.
 */
export const biologie: Subject = {
  id: 'biologie',
  slug: L('biologie', 'biology'),
  title: L('Biologie', 'Biology'),
  description: L(
    'Zellen, Vererbung, Körper und Lebensräume: Biologie zum Ausprobieren, Schritt für Schritt.',
    'Cells, heredity, the body and habitats: biology to try out, step by step.',
  ),
  status: 'active',
  hidden: true,
  areas: [
    area({
      id: 'zelle',
      slug: L('zelle', 'cell'),
      title: L('Zelle', 'Cell'),
      description: L('Aufbau der Zelle, Membran und Stofftransport.', 'Cell structure, membranes and transport.'),
      kmk: [],
      topics: [
        topic('zellaufbau', L('Aufbau der Zelle', 'Cell structure'), [
          // Nr. 1
          planned('zelle-mikroskop', L('Zellen unter dem Mikroskop', 'Cells under the microscope'), [5, 11]),
        ]),
        topic('stofftransport', L('Membran und Stofftransport', 'Membranes and transport'), [
          // Nr. 2
          planned('osmose', L('Osmose: Wasser wandert durch die Membran', 'Osmosis: water moves through the membrane'), [9, 12]),
        ]),
      ],
    }),
    area({
      id: 'stoffwechsel',
      slug: L('stoffwechsel', 'metabolism'),
      title: L('Stoffwechsel', 'Metabolism'),
      description: L('Fotosynthese, Enzyme und Energie in Lebewesen.', 'Photosynthesis, enzymes and energy in living things.'),
      kmk: [],
      topics: [
        topic('fotosynthese', L('Fotosynthese', 'Photosynthesis'), [
          // Nr. 4
          planned('fotosynthese-faktoren', L('Fotosynthese: Licht, CO₂ und Temperatur', 'Photosynthesis: light, CO₂ and temperature'), [7, 12]),
        ]),
        topic('enzyme', L('Enzyme', 'Enzymes'), [
          // Nr. 3
          {
            id: 'enzyme',
            status: 'ready',
            slug: L('enzyme', 'enzymes'),
            title: L('Enzyme', 'Enzymes'),
            summary: L(
              'Zieh das Substrat ins aktive Zentrum und miss, wie Temperatur, pH-Wert, Substratmenge und Hemmstoffe die Geschwindigkeit ändern. Mit Versuch zum Stärkeabbau und Aufgaben.',
              'Drag the substrate into the active site and measure how temperature, pH, amount of substrate and inhibitors change the rate. With an experiment on breaking down starch and tasks.',
            ),
            grades: [9, 12],
            keywords: L(
              ['Enzyme', 'Schlüssel-Schloss-Modell', 'aktives Zentrum', 'Substratspezifität', 'Wirkungsspezifität', 'induzierte Passform', 'Denaturierung', 'RGT-Regel', 'Temperaturoptimum', 'pH-Optimum', 'Pepsin', 'Trypsin', 'Amylase', 'Lactase', 'Sättigung', 'Michaelis-Menten', 'Hemmung', 'kompetitiv', 'Iod-Stärke-Probe'],
              ['enzymes', 'lock and key', 'active site', 'substrate specificity', 'reaction specificity', 'induced fit', 'denaturation', 'Q10 rule', 'temperature optimum', 'pH optimum', 'pepsin', 'trypsin', 'amylase', 'lactase', 'saturation', 'Michaelis-Menten', 'inhibition', 'competitive', 'iodine-starch test'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'koerper-des-menschen',
      slug: L('koerper-des-menschen', 'human-body'),
      title: L('Körper des Menschen', 'Human body'),
      description: L('Organe und wie sie zusammenarbeiten.', 'Organs and how they work together.'),
      kmk: [],
      topics: [
        topic('herz-kreislauf', L('Herz und Blutkreislauf', 'Heart and circulation'), [
          // Nr. 5
          planned('herz-kreislauf', L('Herz und Blutkreislauf', 'Heart and blood circulation'), [5, 10]),
        ]),
      ],
    }),
    area({
      id: 'genetik',
      slug: L('genetik', 'genetics'),
      title: L('Genetik', 'Genetics'),
      description: L('Zellteilung, Vererbung, DNA und der Weg vom Gen zum Protein.', 'Cell division, heredity, DNA and the path from gene to protein.'),
      kmk: [],
      topics: [
        topic('zellteilung', L('Zellteilung', 'Cell division'), [
          // Nr. 6
          planned('mitose', L('Mitose und Zellzyklus', 'Mitosis and the cell cycle'), [9, 12]),
          // Nr. 7
          planned('meiose', L('Meiose', 'Meiosis'), [9, 12]),
        ]),
        topic('vererbung', L('Vererbung', 'Heredity'), [
          // Nr. 8
          planned('mendel', L('Mendelsche Regeln', 'Mendel’s laws'), [9, 12]),
        ]),
        topic('molekulargenetik', L('Molekulargenetik', 'Molecular genetics'), [
          // Nr. 9
          planned('dna-replikation', L('DNA: Aufbau und Verdopplung', 'DNA: structure and replication'), [9, 12]),
          // Nr. 10
          planned('proteinbiosynthese', L('Vom Gen zum Protein', 'From gene to protein'), [9, 12]),
        ]),
      ],
    }),
    area({
      id: 'neurobiologie',
      slug: L('neurobiologie', 'neurobiology'),
      title: L('Neurobiologie', 'Neurobiology'),
      description: L('Nervenzellen, elektrische Signale und Synapsen.', 'Nerve cells, electrical signals and synapses.'),
      kmk: [],
      topics: [
        topic('erregungsleitung', L('Erregung und Übertragung', 'Excitation and transmission'), [
          // Nr. 12
          planned('synapse', L('Synapse', 'Synapse'), [9, 13]),
          // Nr. 11
          planned('aktionspotenzial', L('Nervenzelle: Ruhe- und Aktionspotenzial', 'Nerve cell: resting and action potential'), [11, 13]),
        ]),
      ],
    }),
    area({
      id: 'oekologie',
      slug: L('oekologie', 'ecology'),
      title: L('Ökologie', 'Ecology'),
      description: L('Lebewesen und ihre Beziehungen im Lebensraum.', 'Living things and their relationships in a habitat.'),
      kmk: [],
      topics: [
        topic('populationen', L('Populationen', 'Populations'), [
          // Nr. 14
          planned('raeuber-beute', L('Räuber und Beute', 'Predators and prey'), [7, 13]),
        ]),
      ],
    }),
    area({
      id: 'evolution',
      slug: L('evolution', 'evolution'),
      title: L('Evolution', 'Evolution'),
      description: L('Wie sich Lebewesen über Generationen verändern.', 'How living things change over generations.'),
      kmk: [],
      topics: [
        topic('evolutionsfaktoren', L('Evolutionsfaktoren', 'Evolutionary factors'), [
          // Nr. 13
          planned('selektion', L('Natürliche Selektion', 'Natural selection'), [9, 13]),
        ]),
      ],
    }),
  ],
};
