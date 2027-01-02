import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Schleswig-Holstein (Fachanforderungen).
 * Aufbereitung: docs/lehrplaene/schleswig-holstein-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const schleswigHolsteinGymnasiumBiologie: StateCurriculum = {
  id: "schleswig-holstein-gymnasium-biologie",
  subject: "biologie",
  slug: L("schleswig-holstein-gymnasium", "schleswig-holstein-gymnasium"),
  state: L("Schleswig-Holstein", "Schleswig-Holstein"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Fachanforderungen",
  grades: [
    {
      grade: 5,
      toGrade: 9,
      sourceUrl: "https://www.fachanforderungen.de/",
      note: L("Die Fachanforderungen 2026 legen die Verteilung auf die Jahrgangsstufen nicht fest; das regelt das schulinterne Fachcurriculum. Diese Stufe enthält die Aspekte der linken Tabellenspalte („bis zum ESA“), hier als Jahrgänge 5 bis 9 gedeutet; die Einzelinhalte sind aus den Basiskonzept-Tabellen ergänzt. Der Leitfaden wurde nicht verwendet. Die Nummern sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.", "The 2026 subject requirements do not distribute content over the years; the school curriculum does. This stage holds the left table column (“up to the first school leaving certificate”), read here as years 5 to 9; details are added from the basic-concept tables. The guidance handbook was not used. Numbering is ours. Draft, please check against the curriculum."),
      units: [
        {
          code: "A1",
          title: L("Lebewesen bestehen aus Zellen", "Living things are made of cells"),
          summary: L("Vom Lebendigen über die Zelle bis zu Stoffwechselvorgängen.", "From the features of life through the cell to metabolic processes."),
          parts: [
            {
              code: "A1.1",
              title: L("Kennzeichen des Lebendigen", "Characteristics of living things"),
              summary: L("Woran man Lebewesen erkennt.", "How living things can be recognised."),
              simulations: ["kennzeichen-lebendiges"],
            },
            {
              code: "A1.2",
              title: L("Zellen und Zellbestandteile", "Cells and their components"),
              summary: L("Bakterien, Pflanzen- und Tierzellen und ihre Organellen mikroskopisch untersuchen.", "Studying bacteria, plant and animal cells and their organelles by microscope."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "A1.3",
              title: L("Mitose", "Mitosis"),
              summary: L("Zellteilung als Grundlage für Wachstum und Vermehrung.", "Cell division as the basis of growth and reproduction."),
              simulations: ["mitose"],
            },
            {
              code: "A1.4",
              title: L("Fotosynthese", "Photosynthesis"),
              summary: L("Energieumwandlung in der Pflanze und Einflüsse darauf.", "Energy conversion in plants and influences on it."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "A1.5",
              title: L("Zellatmung", "Cellular respiration"),
              summary: L("Abbau energiereicher Stoffe zur Energiegewinnung.", "Breaking down energy-rich substances to release energy."),
              simulations: ["zellatmung"],
            },
            {
              code: "A1.6",
              title: L("Enzymreaktion und Biomoleküle", "Enzyme reactions and biomolecules"),
              summary: L("Enzyme spalten Stoffe; Kohlenhydrate, Eiweiße und Fette nachweisen.", "Enzymes break down substances; testing for carbohydrates, proteins and fats."),
              simulations: ["enzyme"],
            },
            {
              code: "A1.7",
              title: L("Bau und Entwicklung von Blütenpflanzen", "Structure and development of flowering plants"),
              summary: L("Blüte, Blatt, Spross, Wurzel sowie Keimung und Wachstum.", "Flower, leaf, stem, root, germination and growth."),
              simulations: ["bluetenpflanzen", "pflanzenorgane"],
            },
          ],
        },
        {
          code: "A2",
          title: L("Der Mensch als Lebewesen", "Humans as living beings"),
          summary: L("Organsysteme, Abwehr, Gesundheit und Fortpflanzung.", "Organ systems, defences, health and reproduction."),
          parts: [
            {
              code: "A2.1",
              title: L("Atmung", "Breathing"),
              summary: L("Atmungsorgane, Bauch- und Brustatmung, Gasaustausch.", "Respiratory organs, abdominal and chest breathing, gas exchange."),
              simulations: ["atmung"],
            },
            {
              code: "A2.2",
              title: L("Herz und Kreislauf", "Heart and circulation"),
              summary: L("Lungen- und Körperkreislauf, Puls und Belastung.", "Pulmonary and systemic circulation, pulse and exertion."),
              simulations: ["herz-kreislauf"],
            },
            {
              code: "A2.3",
              title: L("Verdauung und Nährstoffe", "Digestion and nutrients"),
              summary: L("Verdauungsorgane und Umwandlung von Nährstoffen.", "Digestive organs and conversion of nutrients."),
              simulations: ["verdauung"],
            },
            {
              code: "A2.4",
              title: L("Skelett und Bewegung", "Skeleton and movement"),
              summary: L("Bewegungsapparat im Vergleich bei Säugetieren.", "The musculoskeletal system compared across mammals."),
              simulations: ["bewegung", "skelett"],
            },
            {
              code: "A2.5",
              title: L("Sinne und Nervensystem", "Senses and nervous system"),
              summary: L("Reizaufnahme, Sinnesorgane, Nervenzellen und Reaktionen.", "Perception, sense organs, neurons and responses."),
              simulations: ["auge"],
            },
            {
              code: "A2.6",
              title: L("Hormone und Regulation", "Hormones and regulation"),
              summary: L("Hormondrüsen, Wirkung an Zielorganen und Regelung im Körper.", "Endocrine glands, action on target organs and regulation."),
              simulations: ["blutzucker"],
            },
            {
              code: "A2.7",
              title: L("Immunabwehr und Impfung", "Immune defence and vaccination"),
              summary: L("Antigen und Antikörper, Infektionskrankheiten und Impfschutz.", "Antigens and antibodies, infectious diseases and vaccination."),
              simulations: ["immunsystem"],
            },
            {
              code: "A2.8",
              title: L("Ernährung und Suchtprävention", "Nutrition and addiction prevention"),
              summary: L("Gesunde Lebensweise, Ernährungsstörungen und Sucht.", "Healthy living, eating disorders and addiction."),
              simulations: ["sucht"],
            },
            {
              code: "A2.9",
              title: L("Sexualbildung, Pubertät und Fortpflanzung", "Sex education, puberty and reproduction"),
              summary: L("Geschlechtsorgane, Zyklus, Schwangerschaft, Verhütung, Vielfalt und übertragbare Krankheiten.", "Reproductive organs, cycle, pregnancy, contraception, diversity and transmitted diseases."),
              simulations: ["zyklus"],
            },
          ],
        },
        {
          code: "A3",
          title: L("Vielfalt und Veränderung von Lebewesen", "Diversity and change of living things"),
          summary: L("Vererbung, Evolution und Verwandtschaft.", "Inheritance, evolution and relationships."),
          parts: [
            {
              code: "A3.1",
              title: L("Keimzellbildung und Vererbung", "Gamete formation and inheritance"),
              summary: L("Meiose, DNA, Gene und Allele, Mendelsche Regeln, genetische Variabilität.", "Meiosis, DNA, genes and alleles, Mendel’s laws, genetic variation."),
              simulations: ["meiose", "mendel"],
            },
            {
              code: "A3.2",
              title: L("Evolutionstheorie und Selektion", "Theory of evolution and selection"),
              summary: L("Darwin, Variation und Selektion.", "Darwin, variation and selection."),
              simulations: ["selektion"],
            },
            {
              code: "A3.3",
              title: L("Angepasstheit, Artbildung und Verwandtschaft", "Adaptation, speciation and relationships"),
              summary: L("Anpassungen vergleichen, Artbildung, Stammbäume und Systematik.", "Comparing adaptations, speciation, family trees and classification."),
              simulations: ["artbildung", "verwandtschaft", "bestimmen", "angepasstheit"],
            },
            {
              code: "A3.4",
              title: L("Stammesgeschichte des Menschen", "Human evolution"),
              summary: L("Vereinfachter Stammbaum und Vorfahren des Menschen.", "Simplified family tree and human ancestors."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
        {
          code: "A4",
          title: L("Lebewesen in ihrer Umwelt", "Organisms in their environment"),
          summary: L("Ökosysteme, Wechselbeziehungen und Schutz.", "Ecosystems, interactions and protection."),
          parts: [
            {
              code: "A4.1",
              title: L("Umweltfaktoren und Wechselbeziehungen", "Environmental factors and interactions"),
              summary: L("Abiotische und biotische Faktoren in einem Ökosystem.", "Abiotic and biotic factors in an ecosystem."),
              simulations: ["oekologische-nische", "raeuber-beute", "wald", "gewaesser"],
            },
            {
              code: "A4.2",
              title: L("Nahrungsnetze und Kohlenstoffkreislauf", "Food webs and carbon cycle"),
              summary: L("Produzenten, Konsumenten, Destruenten und Stoffkreisläufe.", "Producers, consumers, decomposers and cycles."),
              simulations: ["nahrungsnetz"],
            },
            {
              code: "A4.3",
              title: L("Artenkenntnis, Biodiversität und Naturschutz", "Species knowledge, biodiversity and conservation"),
              summary: L("Heimische Arten kennen und Vielfalt schützen.", "Knowing native species and protecting diversity."),
              simulations: ["biodiversitaet", "bestimmen"],
            },
            {
              code: "A4.4",
              title: L("Klimawandel und Nachhaltigkeit", "Climate change and sustainability"),
              summary: L("Folgen des Klimawandels und nachhaltiges Handeln.", "Consequences of climate change and sustainable action."),
            },
          ],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.fachanforderungen.de/",
      note: L("Aspekte der rechten Tabellenspalte („bis zum MSA“), die der Jahrgangsstufe 10 zugeordnet sind; Schulen dürfen sie auch anders verteilen. Die Nummern sind von uns vergeben.", "Aspects of the right table column (“up to the intermediate certificate”) assigned to year 10; schools may distribute them differently. Numbering is ours."),
      units: [
        {
          code: "B1",
          title: L("Evolutionstheorien und andere Erklärungsansätze", "Theories of evolution and other explanations"),
          summary: L("Naturwissenschaftliche Evolutionstheorie von anderen Deutungen abgrenzen; Fossilien als Belege.", "Distinguishing the scientific theory of evolution from other accounts; fossils as evidence."),
          simulations: ["fossilien"],
        },
        {
          code: "B2",
          title: L("Vererbung: Meiose, Stammbäume und Gentechnik", "Inheritance: meiosis, pedigrees and gene technology"),
          summary: L("Zelluläre Vorgänge der Keimzellbildung und Anwendungen.", "Cellular events of gamete formation and applications."),
          parts: [
            {
              code: "B2.1",
              title: L("Meiose und Chromosomen", "Meiosis and chromosomes"),
              summary: L("Ablauf der Meiose, Karyogramm und Genommutationen.", "Course of meiosis, karyogram and genome mutations."),
              simulations: ["meiose"],
            },
            {
              code: "B2.2",
              title: L("Stammbaumanalyse", "Pedigree analysis"),
              summary: L("Erbgänge beim Menschen erschließen.", "Working out patterns of inheritance in humans."),
              simulations: ["mendel", "humangenetik"],
            },
            {
              code: "B2.3",
              title: L("Gentechnologie und Züchtung", "Gene technology and breeding"),
              summary: L("Verfahren, Züchtung bei Tier und Pflanze sowie Bewertung.", "Methods, breeding of animals and plants and their assessment."),
              simulations: ["gentechnik-nutzen"],
            },
          ],
        },
        {
          code: "B3",
          title: L("Biodiversität, Nachhaltigkeit und Klimawandel", "Biodiversity, sustainability and climate change"),
          summary: L("Nachhaltigkeitsziele, Naturschutz und Klimafolgen vertiefen.", "Sustainability goals, conservation and climate impacts in depth."),
          simulations: ["biodiversitaet", "klimawandel-lebewesen"],
        },
        {
          code: "B4",
          title: L("Energiefluss und Trophiestufen", "Energy flow and trophic levels"),
          summary: L("Energieweitergabe und -verluste in Nahrungsnetzen.", "Transfer and loss of energy in food webs."),
          simulations: ["nahrungsnetz"],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://www.fachanforderungen.de/",
      note: L("Einführungsphase: verbindlich sind die Grundlagen der Zellbiologie. Weitere Inhalte der Qualifikationsphase können vorgezogen werden. Die Nummern sind von uns vergeben.", "Introductory phase: the basics of cell biology are compulsory. Further content of the qualification phase may be brought forward. Numbering is ours."),
      units: [
        {
          code: "E1",
          title: L("Biochemische Grundlagen der Zellbiologie", "Biochemical basics of cell biology"),
          summary: L("Kohlenhydrate, Lipide, Proteine und Nukleinsäuren.", "Carbohydrates, lipids, proteins and nucleic acids."),
        },
        {
          code: "E2",
          title: L("Zellen und deren Vielfalt", "Cells and their diversity"),
          summary: L("Zelltheorie, Bau und Herkunft der Zellen, Teilung.", "Cell theory, structure and origin of cells, division."),
          parts: [
            {
              code: "E2.1",
              title: L("Procyte, Eucyte und Endosymbiose", "Prokaryotic and eukaryotic cells, endosymbiosis"),
              summary: L("Kompartimente, Organellen, Vermehrung bei Bakterien und Endosymbiontentheorie.", "Compartments, organelles, bacterial reproduction and endosymbiotic theory."),
              simulations: ["zelle-mikroskop", "entstehung-leben"],
            },
            {
              code: "E2.2",
              title: L("Zellzyklus, Mitose, Meiose und Differenzierung", "Cell cycle, mitosis, meiosis and differentiation"),
              summary: L("Teilungen und Spezialisierung im Vielzeller.", "Divisions and specialisation in multicellular organisms."),
              simulations: ["mitose", "meiose"],
            },
          ],
        },
        {
          code: "E3",
          title: L("Biomembranen und Stofftransport", "Biomembranes and transport"),
          summary: L("Flüssig-Mosaik-Modell, Diffusion, Osmose und Transportvorgänge.", "Fluid mosaic model, diffusion, osmosis and transport."),
          simulations: ["osmose", "biomembran"],
        },
        {
          code: "E4",
          title: L("Mikroskopische Verfahren", "Microscopy techniques"),
          summary: L("Präparate erstellen, färben, mikroskopieren und zeichnen.", "Preparing, staining, viewing and drawing specimens."),
          method: true,
        },
      ],
    },
    {
      grade: 12,
      toGrade: 13,
      sourceUrl: "https://www.fachanforderungen.de/",
      note: L("Qualifikationsphase mit vier verpflichtenden Inhaltsbereichen (der vierte in 4a und 4b geteilt), ohne Bindung an Halbjahre. Grund- und erhöhtes Niveau sind zusammengefasst. Welche Inhalte nur zum erhöhten Niveau gehören, ist im Lehrplan durch Schriftart gekennzeichnet, die im Arbeitstext nicht erkennbar ist; sie sind daher nicht markiert (Entwurf, bitte am Lehrplan prüfen). Die Nummern sind von uns vergeben.", "Qualification phase with four compulsory content areas (the fourth split into 4a and 4b), not tied to terms. Basic and advanced level are combined. Advanced-only content is marked by typeface in the curriculum, which is not visible in the working text, so it is not marked here (draft, please check). Numbering is ours."),
      units: [
        {
          code: "IB1",
          title: L("Inhaltsbereich 1: Leben und Energie", "Content area 1: life and energy"),
          summary: L("Enzyme, aufbauender und abbauender Stoffwechsel.", "Enzymes, anabolism and catabolism."),
          parts: [
            {
              code: "IB1.1",
              title: L("Enzyme und Stoffwechselregulation", "Enzymes and metabolic regulation"),
              summary: L("Enzymaktivität und ihre Regelung, Kompartimente, Redoxreaktionen und ATP.", "Enzyme activity and its control, compartments, redox reactions and ATP."),
              simulations: ["enzyme"],
            },
            {
              code: "IB1.2",
              title: L("Fotosynthese und abiotische Faktoren", "Photosynthesis and abiotic factors"),
              summary: L("Blattaufbau und Einflüsse auf die Fotosyntheserate.", "Leaf structure and factors affecting the rate of photosynthesis."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "IB1.3",
              title: L("Lichtreaktionen und Calvin-Zyklus", "Light reactions and Calvin cycle"),
              summary: L("Chloroplast, Pigmentspektren, Primär- und Sekundärreaktion, C4-Pflanzen, Chromatografie.", "Chloroplast, pigment spectra, light and dark reactions, C4 plants, chromatography."),
              simulations: ["fotosynthese-reaktionen"],
            },
            {
              code: "IB1.4",
              title: L("Zellatmung und Gärung", "Cellular respiration and fermentation"),
              summary: L("Mitochondrium, Teilschritte mit Bilanzen, alkoholische und Milchsäuregärung.", "Mitochondrion, stages with balances, alcoholic and lactic fermentation."),
              simulations: ["zellatmung"],
            },
          ],
        },
        {
          code: "IB2",
          title: L("Inhaltsbereich 2: Informationsverarbeitung in Lebewesen", "Content area 2: information processing in organisms"),
          summary: L("Nerven, Synapsen, Sinne und Hormone.", "Nerves, synapses, senses and hormones."),
          parts: [
            {
              code: "IB2.1",
              title: L("Nervenzelle und Potenziale", "Neuron and potentials"),
              summary: L("Ruhe- und Aktionspotenzial, Erregungsleitung, Potenzialmessung.", "Resting and action potential, conduction, potential measurement."),
              simulations: ["aktionspotenzial"],
            },
            {
              code: "IB2.2",
              title: L("Synapsen und Verrechnung", "Synapses and integration"),
              summary: L("Erregende, hemmende und neuromuskuläre Synapse, Summation und Stoffwirkungen.", "Excitatory, inhibitory and neuromuscular synapses, summation and effects of substances."),
              simulations: ["synapse"],
            },
            {
              code: "IB2.3",
              title: L("Sinneszellen, Hormone und Lernen", "Sensory cells, hormones and learning"),
              summary: L("Rezeptorpotenzial, Hormonwirkung, neuronale Plastizität, Störungen und Messverfahren.", "Receptor potential, hormone action, neuronal plasticity, disorders and methods."),
              simulations: ["gehirn-lernen", "stress-hormone", "lichtsinneszelle"],
            },
          ],
        },
        {
          code: "IB3",
          title: L("Inhaltsbereich 3: Lebewesen in ihrer Umwelt", "Content area 3: organisms in their environment"),
          summary: L("Ökosysteme, Populationen und Einfluss des Menschen.", "Ecosystems, populations and human impact."),
          parts: [
            {
              code: "IB3.1",
              title: L("Abiotische Faktoren und ökologische Nische", "Abiotic factors and ecological niche"),
              summary: L("Toleranzkurven, ökologische Potenz und Einnischung.", "Tolerance curves, ecological tolerance and niche formation."),
              simulations: ["oekologische-nische"],
            },
            {
              code: "IB3.2",
              title: L("Beziehungen und Populationsentwicklung", "Interactions and population dynamics"),
              summary: L("Konkurrenz, Parasitismus, Symbiose, Räuber-Beute, Wachstumsmodelle, r- und K-Strategen.", "Competition, parasitism, symbiosis, predation, growth models, r and K strategists."),
              simulations: ["raeuber-beute", "populationswachstum"],
            },
            {
              code: "IB3.3",
              title: L("Stoffkreisläufe und Energiefluss", "Nutrient cycles and energy flow"),
              summary: L("Nahrungsnetz, Kohlenstoff- und Stickstoffkreislauf.", "Food web, carbon and nitrogen cycle."),
              simulations: ["nahrungsnetz", "stickstoffkreislauf"],
            },
            {
              code: "IB3.4",
              title: L("Einfluss des Menschen und Nachhaltigkeit", "Human impact and sustainability"),
              summary: L("Treibhauseffekt, Ökosystemmanagement, hormonartige Stoffe, Fußabdruck und Arterfassung.", "Greenhouse effect, ecosystem management, endocrine disruptors, footprint and species surveys."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
        {
          code: "IB4a",
          title: L("Inhaltsbereich 4a: Molekulargenetische Grundlagen des Lebens", "Content area 4a: molecular genetic basis of life"),
          summary: L("Erbinformation, ihre Steuerung und Anwendungen.", "Genetic information, its control and applications."),
          parts: [
            {
              code: "IB4a.1",
              title: L("DNA, Replikation und Proteinbiosynthese", "DNA, replication and protein synthesis"),
              summary: L("Bau der DNA, Verdopplung, Transkription, Translation und Genmutationen.", "Structure of DNA, replication, transcription, translation and gene mutations."),
              simulations: ["dna-replikation", "proteinbiosynthese"],
            },
            {
              code: "IB4a.2",
              title: L("Genregulation und Epigenetik", "Gene regulation and epigenetics"),
              summary: L("Transkriptionsfaktoren, Methylierung, Histonmodifikation, RNA-Interferenz; Operonmodell als Beispiel.", "Transcription factors, methylation, histone modification, RNA interference; operon model as an example."),
              simulations: ["genregulation", "epigenetik"],
            },
            {
              code: "IB4a.3",
              title: L("Humangenetik und Krebs", "Human genetics and cancer"),
              summary: L("Stammbäume, Gentest und Beratung, Gentherapie, Onkogene und Anti-Onkogene.", "Pedigrees, genetic testing and counselling, gene therapy, oncogenes and tumour suppressors."),
              simulations: ["mendel", "humangenetik"],
            },
            {
              code: "IB4a.4",
              title: L("Gentechnik und ihre Verfahren", "Genetic engineering and its methods"),
              summary: L("PCR, Gelelektrophorese, gentechnisch veränderte Organismen und Gentherapie.", "PCR, gel electrophoresis, genetically modified organisms and gene therapy."),
              simulations: ["gentechnik", "gentechnik-nutzen"],
            },
          ],
        },
        {
          code: "IB4b",
          title: L("Inhaltsbereich 4b: Entstehung und Entwicklung des Lebens", "Content area 4b: origin and development of life"),
          summary: L("Evolutionsmechanismen, Verwandtschaft und Mensch.", "Mechanisms of evolution, relationships and humans."),
          parts: [
            {
              code: "IB4b.1",
              title: L("Evolutionsfaktoren und Artbildung", "Factors of evolution and speciation"),
              summary: L("Synthetische Theorie, Fitness, Selektion, Drift, Isolation und Abgrenzung zu anderen Vorstellungen.", "Synthetic theory, fitness, selection, drift, isolation and distinction from other views."),
              simulations: ["selektion", "artbildung"],
            },
            {
              code: "IB4b.2",
              title: L("Stammbäume und molekulare Belege", "Phylogenetic trees and molecular evidence"),
              summary: L("Abgeleitete Merkmale und molekulare Homologien.", "Derived features and molecular homologies."),
              simulations: ["verwandtschaft"],
            },
            {
              code: "IB4b.3",
              title: L("Verhalten und Primaten", "Behaviour and primates"),
              summary: L("Anpassungswert von Verhalten, Kosten und Nutzen, Sozialverhalten.", "Adaptive value of behaviour, costs and benefits, social behaviour."),
              simulations: ["verhalten"],
            },
            {
              code: "IB4b.4",
              title: L("Evolution des Menschen", "Human evolution"),
              summary: L("Fossilgeschichte, Ausbreitung und kulturelle Evolution.", "Fossil record, dispersal and cultural evolution."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
      ],
    },
  ],
};
