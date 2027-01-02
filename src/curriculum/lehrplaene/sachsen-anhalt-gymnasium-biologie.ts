import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Sachsen-Anhalt (Fachlehrplan).
 * Aufbereitung: docs/lehrplaene/sachsen-anhalt-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const sachsenAnhaltGymnasiumBiologie: StateCurriculum = {
  id: "sachsen-anhalt-gymnasium-biologie",
  subject: "biologie",
  slug: L("sachsen-anhalt-gymnasium", "saxony-anhalt-gymnasium"),
  state: L("Sachsen-Anhalt", "Saxony-Anhalt"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Fachlehrplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.lisa.sachsen-anhalt.de/",
      note: L("Kompetenzschwerpunkte für den Doppeljahrgang 5/6; die Nummern sind von uns vergeben.", "Focus areas for the double year 5/6; numbering is ours."),
      units: [
        {
          code: "K1",
          title: L("Biologie als Lehre von den lebenden Systemen erläutern", "Explaining biology as the study of living systems"),
          summary: L("Merkmale von Lebewesen, Umgang mit der Lupe und verantwortliche Tierhaltung.", "Features of living things, using a hand lens and responsible animal keeping."),
          parts: [
            {
              code: "K1.1",
              title: L("Merkmale des Lebendigen", "Features of living things"),
              summary: L("Stoffwechsel, Bewegung, Reizbarkeit, Wachstum und Fortpflanzung.", "Metabolism, movement, response to stimuli, growth and reproduction."),
              simulations: ["kennzeichen-lebendiges"],
            },
            {
              code: "K1.2",
              title: L("Haus- und Nutztiere", "Pets and farm animals"),
              summary: L("Bedeutung von Nutztieren und art- und verhaltensgerechte Haltung.", "Importance of farm animals and species-appropriate keeping."),
              simulations: ["haustiere"],
            },
          ],
        },
        {
          code: "K2",
          title: L("Angepasstheit der Wirbeltiere an Lebensweise und Lebensraum erläutern", "Explaining how vertebrates are adapted to life and habitat"),
          summary: L("Wirbeltierklassen nach Bau, Lebensweise und Verwandtschaft vergleichen.", "Comparing vertebrate classes by structure, way of life and relationship."),
          parts: [
            {
              code: "K2.1",
              title: L("Merkmale, Fortpflanzung und Verwandtschaft", "Features, reproduction and relationships"),
              summary: L("Körperbau, Bedeckung, Atmung, Körpertemperatur, Entwicklung und stammesgeschichtliche Verwandtschaft.", "Body plan, covering, breathing, body temperature, development and evolutionary relationship."),
            },
            {
              code: "K2.2",
              title: L("Angepasstheiten an Lebensraum und Ernährung", "Adaptations to habitat and feeding"),
              summary: L("Säugetiere, Vögel, Fische, Lurche und Kriechtiere mit Modellversuchen und Sezieren.", "Mammals, birds, fish, amphibians and reptiles with model experiments and dissection."),
              simulations: ["wirbeltiere", "angepasstheit", "vogelflug"],
            },
            {
              code: "K2.3",
              title: L("Nahrungsketten", "Food chains"),
              summary: L("Nahrungsketten schematisch darstellen.", "Drawing simple food chains."),
              simulations: ["nahrungsnetz"],
            },
          ],
        },
        {
          code: "K3",
          title: L("Die Entwicklung des Menschen in der Pubertät beschreiben", "Describing human development during puberty"),
          summary: L("Geschlechtsorgane, Hygiene, Menstruationszyklus und sexuelle Selbstbestimmung.", "Reproductive organs, hygiene, menstrual cycle and sexual self-determination."),
          simulations: ["zyklus"],
        },
        {
          code: "K4",
          title: L("Samenpflanzen und ihre Entwicklung beschreiben", "Describing seed plants and their development"),
          summary: L("Bau, Stoffwechsel und Vermehrung von Samenpflanzen.", "Structure, metabolism and reproduction of seed plants."),
          parts: [
            {
              code: "K4.1",
              title: L("Organe, Blüte, Bestäubung und Keimung", "Organs, flower, pollination and germination"),
              summary: L("Pflanzenorgane, ungeschlechtliche und geschlechtliche Vermehrung, Bestäubung und Keimungsbedingungen.", "Plant organs, asexual and sexual reproduction, pollination and conditions for germination."),
              simulations: ["bluetenpflanzen", "pflanzenorgane"],
            },
            {
              code: "K4.2",
              title: L("Speicherstoffe von Kulturpflanzen", "Storage substances in crops"),
              summary: L("Stärke und Fett nachweisen und Versuche protokollieren.", "Testing for starch and fat and writing up experiments."),
            },
            {
              code: "K4.3",
              title: L("Pflanzen bestimmen und einordnen", "Identifying and classifying plants"),
              summary: L("Samenpflanzen nach Merkmalen bestimmen.", "Identifying seed plants by their features."),
              simulations: ["bestimmen"],
            },
          ],
        },
      ],
    },
    {
      grade: 7,
      toGrade: 8,
      sourceUrl: "https://www.lisa.sachsen-anhalt.de/",
      note: L("Kompetenzschwerpunkte für den Doppeljahrgang 7/8; die Verteilung auf die Jahre regelt die Schule. Die Nummern sind von uns vergeben.", "Focus areas for the double year 7/8; schools distribute them. Numbering is ours."),
      units: [
        {
          code: "K1",
          title: L("Zelluläre Strukturen und Prozesse beobachten und darstellen", "Observing and presenting cell structures and processes"),
          summary: L("Mikroskopieren, Zellbau, Ernährung, Zellteilung und Differenzierung.", "Microscopy, cell structure, nutrition, cell division and differentiation."),
          parts: [
            {
              code: "K1.1",
              title: L("Mikroskop und Zellbau", "Microscope and cell structure"),
              summary: L("Präparate anfertigen und Pflanzen- und Tierzellen mit ihren Bestandteilen beschreiben.", "Preparing slides and describing plant and animal cells and their components."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "K1.2",
              title: L("Zellteilung und Differenzierung", "Cell division and differentiation"),
              summary: L("Bedeutung der Zellteilung für Wachstum und Fortpflanzung, autotrophe und heterotrophe Zellen, Differenzierung.", "Role of cell division for growth and reproduction, autotrophic and heterotrophic cells, differentiation."),
            },
          ],
        },
        {
          code: "K2",
          title: L("Mikroorganismen und ihre Bedeutung für den Menschen darstellen", "Presenting microorganisms and their importance for humans"),
          summary: L("Bakterien und Hefen, Biotechnologie, Gärung und Infektionsschutz.", "Bacteria and yeasts, biotechnology, fermentation and infection control."),
          simulations: ["bakterien-viren"],
        },
        {
          code: "K3",
          title: L("Angepasstheit von wirbellosen Tieren an Lebensweise und Lebensraum erläutern", "Explaining how invertebrates are adapted to life and habitat"),
          summary: L("Vielfalt der Wirbellosen, besonders der Insekten.", "Diversity of invertebrates, especially insects."),
          parts: [
            {
              code: "K3.1",
              title: L("Gruppen der Wirbellosen und Naturschutz", "Invertebrate groups and conservation"),
              summary: L("Ringelwürmer, Spinnen, Krebse, Weichtiere, Biodiversität und Neozoen.", "Annelids, spiders, crustaceans, molluscs, biodiversity and introduced species."),
              simulations: ["biodiversitaet", "wirbellose"],
            },
            {
              code: "K3.2",
              title: L("Insekten", "Insects"),
              summary: L("Fortbewegung, Ernährung, Metamorphose, Honigbiene, Massenvermehrung.", "Movement, feeding, metamorphosis, honeybee, mass outbreaks."),
              simulations: ["insekten"],
            },
          ],
        },
        {
          code: "K4",
          title: L("System und Systemebenen am Beispiel des Menschen erklären", "Explaining systems and system levels using humans"),
          summary: L("Organsysteme, Stoffwechsel, Gesundheit und Fortpflanzung.", "Organ systems, metabolism, health and reproduction."),
          parts: [
            {
              code: "K4.1",
              title: L("Ernährung und Verdauung", "Nutrition and digestion"),
              summary: L("Nahrungsbestandteile, Enzyme, Verdauung, Nährstoffnachweise.", "Food components, enzymes, digestion, nutrient tests."),
              simulations: ["verdauung"],
            },
            {
              code: "K4.2",
              title: L("Atmung und Zellatmung", "Breathing and cellular respiration"),
              summary: L("Atmungssystem, Atemfrequenz und Energiebereitstellung durch Zellatmung.", "Respiratory system, breathing rate and energy release by cellular respiration."),
              simulations: ["atmung", "zellatmung"],
            },
            {
              code: "K4.3",
              title: L("Herz, Blut und Kreislauf", "Heart, blood and circulation"),
              summary: L("Stofftransport, Ausscheidung, Puls und Blutdruck.", "Transport, excretion, pulse and blood pressure."),
              simulations: ["herz-kreislauf", "blut", "niere"],
            },
            {
              code: "K4.4",
              title: L("Infektionskrankheiten und Abwehr", "Infectious diseases and defence"),
              summary: L("Krankheitsverlauf, Abwehr, Hygiene, Immunisierung und sexuell übertragbare Krankheiten.", "Course of disease, defences, hygiene, immunisation and sexually transmitted diseases."),
              simulations: ["immunsystem"],
            },
            {
              code: "K4.5",
              title: L("Schwangerschaft, Geburt und Verhütung", "Pregnancy, birth and contraception"),
              summary: L("Schutz des Ungeborenen, Entwicklung und Verhütungsmöglichkeiten; Hormone als Botenstoffe.", "Protecting the unborn child, development and contraception; hormones as messengers."),
              simulations: ["zyklus"],
            },
          ],
        },
        {
          code: "K5",
          title: L("System und Systemebenen am Beispiel von Samenpflanzen erklären", "Explaining systems and system levels using seed plants"),
          summary: L("Gewebe und Organe der Samenpflanze und ihr Stoffwechsel.", "Tissues and organs of seed plants and their metabolism."),
          parts: [
            {
              code: "K5.1",
              title: L("Wasserhaushalt: Diffusion und Osmose", "Water balance: diffusion and osmosis"),
              summary: L("Wurzel, Sprossachse und Blatt beim Aufnehmen und Leiten von Wasser.", "Root, stem and leaf in water uptake and transport."),
              simulations: ["osmose", "pflanzenorgane"],
            },
            {
              code: "K5.2",
              title: L("Fotosynthese, Atmung und Düngung", "Photosynthesis, respiration and fertilisation"),
              summary: L("Gleichungen und Einflussfaktoren der Fotosynthese, Assimilation und Dissimilation, Bedeutung der Pflanzen.", "Equations and influences on photosynthesis, assimilation and dissimilation, importance of plants."),
              simulations: ["fotosynthese-faktoren"],
            },
          ],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: "https://www.lisa.sachsen-anhalt.de/",
      note: L("Die Nummern sind von uns vergeben.", "Numbering is ours."),
      units: [
        {
          code: "K1",
          title: L("Wechselwirkungen zwischen Mensch und Umwelt darstellen", "Presenting interactions between humans and their environment"),
          summary: L("Reizaufnahme, Nervensystem, Regelung und Stress.", "Perception, nervous system, regulation and stress."),
          parts: [
            {
              code: "K1.1",
              title: L("Reize, Reflexe, Nervensysteme und Gehirn", "Stimuli, reflexes, nervous systems and brain"),
              summary: L("Reiz und Reaktion, Nervensystemtypen, Gehirnbereiche und Wirkung von Suchtstoffen.", "Stimulus and response, types of nervous system, brain regions and effects of drugs."),
              simulations: ["gehirn-lernen"],
            },
            {
              code: "K1.2",
              title: L("Sinnesorgane und Auge", "Sense organs and the eye"),
              summary: L("Auge und ein weiteres Sinnesorgan untersuchen.", "Studying the eye and one further sense organ."),
              simulations: ["auge"],
            },
            {
              code: "K1.3",
              title: L("Regelkreis, Blutzucker und Stress", "Feedback loop, blood sugar and stress"),
              summary: L("Regelung beim Menschen, Diabetes, Nerven und Hormone, Stressvermeidung.", "Regulation in humans, diabetes, nerves and hormones, avoiding stress."),
              simulations: ["blutzucker", "stress-hormone"],
            },
          ],
        },
        {
          code: "K2",
          title: L("Wechselwirkungen zwischen Organismen untereinander und mit ihrer Umwelt im Ökosystem", "Interactions among organisms and with their environment in ecosystems"),
          summary: L("Umweltfaktoren, Beziehungen und Ökosystem Wald.", "Environmental factors, relationships and the forest ecosystem."),
          parts: [
            {
              code: "K2.1",
              title: L("Umweltfaktoren und Toleranz", "Environmental factors and tolerance"),
              summary: L("Systemebenen, Licht bei Pflanzen und Temperatur bei Tieren.", "Levels of organisation, light for plants and temperature for animals."),
              simulations: ["oekologische-nische", "angepasstheit"],
            },
            {
              code: "K2.2",
              title: L("Beziehungen zwischen Lebewesen", "Relationships between organisms"),
              summary: L("Population, Konkurrenz, Tierstaat, Symbiose, Parasitismus, Räuber und Beute.", "Population, competition, animal societies, symbiosis, parasitism, predation."),
              simulations: ["raeuber-beute", "parasiten"],
            },
            {
              code: "K2.3",
              title: L("Ökosystem Wald: Nahrungsnetz und Kreislauf", "Forest ecosystem: food web and cycle"),
              summary: L("Aufbau des Waldes, Energiefluss und Kohlenstoffkreislauf, Schädlingsbekämpfung.", "Forest structure, energy flow and carbon cycle, pest control."),
              simulations: ["nahrungsnetz"],
            },
            {
              code: "K2.4",
              title: L("Bedeutung und Schutz", "Importance and protection"),
              summary: L("Bedeutung des Waldes, Biodiversität, Neobiota und Nachhaltigkeit.", "Importance of forests, biodiversity, introduced species and sustainability."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.lisa.sachsen-anhalt.de/",
      note: L("Einführungsphase. Die Nummern sind von uns vergeben.", "Introductory phase. Numbering is ours."),
      units: [
        {
          code: "K1",
          title: L("Vererbungsvorgänge darstellen und deren Gesetzmäßigkeiten anwenden", "Presenting inheritance and applying its rules"),
          summary: L("Von der DNA bis zur Humangenetik und Gentechnik.", "From DNA to human genetics and genetic engineering."),
          parts: [
            {
              code: "K1.1",
              title: L("DNA und Replikation", "DNA and replication"),
              summary: L("Doppelhelix, Basenpaarung und Verdopplung.", "Double helix, base pairing and copying."),
              simulations: ["dna-replikation"],
            },
            {
              code: "K1.2",
              title: L("Chromosomen, Mitose und Meiose", "Chromosomes, mitosis and meiosis"),
              summary: L("Zellteilungen und Neukombination.", "Cell divisions and recombination."),
              simulations: ["mitose", "meiose"],
            },
            {
              code: "K1.3",
              title: L("Proteinbiosynthese", "Protein synthesis"),
              summary: L("Grundlagen von Transkription und Translation.", "Basics of transcription and translation."),
              simulations: ["proteinbiosynthese"],
            },
            {
              code: "K1.4",
              title: L("Mendel, Geschlecht und Blutgruppen", "Mendel, sex and blood groups"),
              summary: L("Kreuzungsschemata und Vererbung beim Menschen.", "Crossing diagrams and inheritance in humans."),
              simulations: ["mendel"],
            },
            {
              code: "K1.5",
              title: L("Mutation, Erbkrankheiten und Beratung", "Mutation, genetic disorders and counselling"),
              summary: L("Mutagene, Genom- und Punktmutationen, Modifikation, Krebs, humangenetische Beratung.", "Mutagens, genome and point mutations, modification, cancer, genetic counselling."),
              simulations: ["mutation"],
            },
            {
              code: "K1.6",
              title: L("Gentechnik: Chancen und Risiken", "Genetic engineering: opportunities and risks"),
              summary: L("Prinzip gentechnisch veränderter Organismen und ihre Bewertung.", "Principle of genetically modified organisms and their assessment."),
              simulations: ["gentechnik-nutzen"],
            },
          ],
        },
        {
          code: "K2",
          title: L("Biologische Phänomene auf der Grundlage der Evolution interpretieren", "Interpreting biological phenomena in terms of evolution"),
          summary: L("Ordnung der Lebewesen, Evolutionstheorie und Belege.", "Classification of life, theory of evolution and evidence."),
          parts: [
            {
              code: "K2.1",
              title: L("Darwins Theorie, Selektion und Züchtung", "Darwin’s theory, selection and breeding"),
              summary: L("Variation und Selektion, Spezialisierung und Auslesezüchtung mit Modellversuch.", "Variation and selection, specialisation and selective breeding with a model experiment."),
              simulations: ["selektion"],
            },
            {
              code: "K2.2",
              title: L("Artbegriff und Ordnung der Lebewesen", "Species concept and classification"),
              summary: L("Biologischer Artbegriff, natürliche und künstliche Systeme, fünf Reiche.", "Biological species concept, natural and artificial systems, five kingdoms."),
              simulations: ["artbildung"],
            },
            {
              code: "K2.3",
              title: L("Belege und Verwandtschaft", "Evidence and relationships"),
              summary: L("Fossilien, Mosaikformen, homologe Organe und Verwandtschaft des Menschen.", "Fossils, mosaic forms, homologous organs and human relationships."),
              simulations: ["verwandtschaft", "evolution-mensch", "fossilien"],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.lisa.sachsen-anhalt.de/",
      note: L("gA = grundlegendes, eA = erhöhtes Anforderungsniveau, zusammengefasst; Gliederung nach dem eA. Im gA gehören Fotosynthese und Wasserhaushalt zum Schwerpunkt „Vom Umweltfaktor zum Ökosystem“. Das zweistündige Wahlpflichtfach (reduzierte Auswahl) ist nicht gesondert erfasst. Die Nummern sind von uns vergeben.", "gA = basic, eA = advanced level, combined; structure follows eA. In gA, photosynthesis and water balance belong to the ecosystem focus area. The two-hour elective course (a reduced selection) is not listed separately. Numbering is ours."),
      units: [
        {
          code: "K1",
          title: L("Von der Zelle zum Organismus I (eA) und Zellbiologie", "From cell to organism I (advanced) and cell biology"),
          summary: L("Zellbau, Membran, Enzyme und Energiestoffwechsel.", "Cell structure, membrane, enzymes and energy metabolism."),
          parts: [
            {
              code: "K1.1",
              title: L("Tierische Zelle und Biomembran", "Animal cell and biomembrane"),
              summary: L("Elektronenmikroskopisches Zellbild, Flüssig-Mosaik-Modell, Membranfluss und Transport.", "Electron-microscope view, fluid mosaic model, membrane flow and transport."),
              simulations: ["biomembran"],
            },
            {
              code: "K1.2",
              title: L("Enzyme", "Enzymes"),
              summary: L("Proteinstruktur, Reaktionsverlauf, Temperatur, pH und Hemmstoffe mit Experimenten.", "Protein structure, course of reactions, temperature, pH and inhibitors with experiments."),
              simulations: ["enzyme"],
            },
            {
              code: "K1.3",
              title: L("Zellatmung und Gärung", "Cellular respiration and fermentation"),
              summary: L("Mitochondrium, Teilschritte, ATP und Redoxreaktionen. Auf erhöhtem Niveau zusätzlich: Milchsäuregärung, Modell der Atmungskette, Tracer-Methode.", "Mitochondrion, stages, ATP and redox reactions. Advanced level also: lactic fermentation, respiratory chain model, tracer method."),
              simulations: ["zellatmung"],
            },
            {
              code: "K1.4",
              title: L("Verdauung und Blutzuckerregulation (eA)", "Digestion and blood sugar regulation (advanced)"),
              summary: L("Nur eA: Verdauung und Resorption der Kohlenhydrate, Nachweise, Regelkreis des Blutzuckers.", "eA only: digestion and absorption of carbohydrates, tests, blood sugar feedback loop."),
              simulations: ["verdauung", "blutzucker"],
            },
          ],
        },
        {
          code: "K2",
          title: L("Vom Reiz zur Reaktion", "From stimulus to response"),
          summary: L("Informationsverarbeitung auf zellulärer und physiologischer Ebene.", "Information processing at cellular and physiological level."),
          parts: [
            {
              code: "K2.1",
              title: L("Neuron, Ruhe- und Aktionspotenzial", "Neuron, resting and action potential"),
              summary: L("Marklose und markhaltige Neuronen, Erregungsleitung, Ionentheorie, Potenzialmessung.", "Unmyelinated and myelinated neurons, conduction, ionic theory, potential measurement."),
              simulations: ["aktionspotenzial"],
            },
            {
              code: "K2.2",
              title: L("Synapse und Reiz-Reaktions-Schema", "Synapse and stimulus-response"),
              summary: L("Erregende Synapse und Muskelsynapse. Auf erhöhtem Niveau zusätzlich: Hemmung, Summation, Stoffe an Synapsen.", "Excitatory and neuromuscular synapse. Advanced level also: inhibition, summation, substances acting on synapses."),
              simulations: ["synapse"],
            },
            {
              code: "K2.3",
              title: L("Sinneszellen, Hormone, Stress und Lernen (eA)", "Sensory cells, hormones, stress and learning (advanced)"),
              summary: L("Nur eA: Fotorezeptoren, Hormonwirkung, Stress, Reflex und Konditionierung, Schlüsselreize, neuronale Plastizität.", "eA only: photoreceptors, hormone action, stress, reflex and conditioning, sign stimuli, neuronal plasticity."),
              simulations: ["verhalten", "gehirn-lernen", "stress-hormone", "lichtsinneszelle"],
            },
          ],
        },
        {
          code: "K3",
          title: L("Von der DNA zum Merkmal – Konstanz und Variabilität der genetischen Information", "From DNA to trait – constancy and variability of genetic information"),
          summary: L("Speicherung, Weitergabe und Ausprägung der Erbinformation.", "Storage, transmission and expression of genetic information."),
          parts: [
            {
              code: "K3.1",
              title: L("Zellzyklus, Replikation und Rekombination", "Cell cycle, replication and recombination"),
              summary: L("Nukleinsäuren, Verdopplung, Zellzyklus. Auf erhöhtem Niveau zusätzlich: Karyogramm.", "Nucleic acids, replication, cell cycle. Advanced level also: karyogram."),
              simulations: ["dna-replikation", "mitose", "meiose"],
            },
            {
              code: "K3.2",
              title: L("Proteinbiosynthese und Genmutationen", "Protein synthesis and gene mutations"),
              summary: L("Genetischer Code, Gen und Merkmal, Mutagene.", "Genetic code, gene and trait, mutagens."),
              simulations: ["proteinbiosynthese"],
            },
            {
              code: "K3.3",
              title: L("Genregulation und Zelldifferenzierung", "Gene regulation and cell differentiation"),
              summary: L("Epigenom, Transkriptionsfaktoren, Stammzellen. Auf erhöhtem Niveau zusätzlich: Histon-Acetylierung, RNA-Interferenz, adulte Stammzellen.", "Epigenome, transcription factors, stem cells. Advanced level also: histone acetylation, RNA interference, adult stem cells."),
              simulations: ["epigenetik"],
            },
            {
              code: "K3.4",
              title: L("Erbgänge und Stammbäume", "Inheritance patterns and pedigrees"),
              summary: L("Mendelsche Regeln, Codominanz, Familienstammbäume.", "Mendel’s laws, codominance, family pedigrees."),
              simulations: ["mendel", "humangenetik"],
            },
            {
              code: "K3.5",
              title: L("Gentechnik und Gentherapie", "Genetic engineering and gene therapy"),
              summary: L("Gentest und Gentherapie. Auf erhöhtem Niveau zusätzlich: Krebs, Bakterien und Viren, Werkzeuge, PCR, Gelelektrophorese, genetischer Fingerabdruck.", "Genetic testing and gene therapy. Advanced level also: cancer, bacteria and viruses, tools, PCR, gel electrophoresis, DNA fingerprinting."),
              simulations: ["gentechnik", "gentechnik-nutzen"],
            },
          ],
        },
        {
          code: "K4",
          title: L("Von der Zelle zum Organismus II: Pflanze, Wasserhaushalt und Fotosynthese", "From cell to organism II: plants, water balance and photosynthesis"),
          summary: L("Pflanzenzelle, Osmose, Laubblatt und Fotosynthese.", "Plant cell, osmosis, leaf and photosynthesis."),
          parts: [
            {
              code: "K4.1",
              title: L("Pflanzenzelle, Osmose und Wassertransport", "Plant cell, osmosis and water transport"),
              summary: L("Osmotisches System, Transpiration. Auf erhöhtem Niveau zusätzlich: Plasmolyse und Saugspannung.", "Osmotic system, transpiration. Advanced level also: plasmolysis and suction force."),
              simulations: ["osmose"],
            },
            {
              code: "K4.2",
              title: L("Fotosynthese: Reaktionen", "Photosynthesis: reactions"),
              summary: L("Chloroplast, Absorptions- und Wirkungsspektrum, Calvin-Zyklus, Blattfarbstoffe. Auf erhöhtem Niveau zusätzlich: Lichtsammelkomplex, Energiemodell, C4-Pflanzen.", "Chloroplast, absorption and action spectrum, Calvin cycle, pigments. Advanced level also: light-harvesting complex, energy model, C4 plants."),
              simulations: ["fotosynthese-reaktionen"],
            },
            {
              code: "K4.3",
              title: L("Fotosynthese und Blattangepasstheit", "Photosynthesis and leaf adaptation"),
              summary: L("Sonnen- und Schattenblätter, Xero- und Hygrophyten, abiotische Einflüsse auf die Fotosyntheserate.", "Sun and shade leaves, xerophytes and hygrophytes, abiotic influences on photosynthetic rate."),
              simulations: ["fotosynthese-faktoren"],
            },
          ],
        },
        {
          code: "K5",
          title: L("Vom Umweltfaktor zum Ökosystem – Variabilität und Angepasstheit", "From environmental factor to ecosystem – variability and adaptation"),
          summary: L("Struktur, Energie und Beziehungen in Ökosystemen.", "Structure, energy and relationships in ecosystems."),
          parts: [
            {
              code: "K5.1",
              title: L("Toleranz, Nische und Beziehungen", "Tolerance, niche and relationships"),
              summary: L("Physiologische und ökologische Potenz, Konkurrenz, Symbiose, Parasitismus, Räuber-Beute.", "Physiological and ecological tolerance, competition, symbiosis, parasitism, predation."),
              simulations: ["oekologische-nische", "raeuber-beute"],
            },
            {
              code: "K5.2",
              title: L("Energiefluss, Stoffkreisläufe und Sukzession", "Energy flow, cycles and succession"),
              summary: L("Trophiestufen, Kohlenstoffkreislauf, Treibhauseffekt. Auf erhöhtem Niveau zusätzlich: Stickstoffkreislauf, Gewässerschutz, Gärung.", "Trophic levels, carbon cycle, greenhouse effect. Advanced level also: nitrogen cycle, water protection, fermentation."),
              simulations: ["nahrungsnetz", "stickstoffkreislauf"],
            },
            {
              code: "K5.3",
              title: L("Populationsentwicklung (eA)", "Population dynamics (advanced)"),
              summary: L("Nur eA: exponentielles und logistisches Wachstum, K- und r-Strategen, Wärmehaushalt der Tiere.", "eA only: exponential and logistic growth, K and r strategists, animal heat balance."),
              simulations: ["populationswachstum"],
            },
          ],
        },
        {
          code: "K6",
          title: L("Von der Entstehung des Lebens zur Biodiversität – Geschichte und Verwandtschaft", "From the origin of life to biodiversity – history and relationships"),
          summary: L("Synthetische Evolutionstheorie, Stammbäume und Verhalten.", "Synthetic theory of evolution, phylogenetic trees and behaviour."),
          parts: [
            {
              code: "K6.1",
              title: L("Evolutionsfaktoren und Artbildung", "Factors of evolution and speciation"),
              summary: L("Genpool, Selektionsformen, Gendrift, Genfluss, Isolation, Artbildung.", "Gene pool, types of selection, drift, gene flow, isolation, speciation."),
              simulations: ["selektion", "artbildung"],
            },
            {
              code: "K6.2",
              title: L("Stammbäume und Homologie", "Phylogenetic trees and homology"),
              summary: L("Abgeleitete Merkmale, molekulare Uhr, Analogie und Konvergenz.", "Derived features, molecular clock, analogy and convergence."),
              simulations: ["verwandtschaft"],
            },
            {
              code: "K6.3",
              title: L("Fitness und Verhalten", "Fitness and behaviour"),
              summary: L("Fitnesskonzept, Altruismus, Kosten-Nutzen, sexuelle Selektion und Koevolution. Auf erhöhtem Niveau zusätzlich: Klimaregeln.", "Fitness concept, altruism, cost–benefit, sexual selection and coevolution. Advanced level also: climate rules."),
              simulations: ["verhalten", "angepasstheit"],
            },
            {
              code: "K6.4",
              title: L("Evolution des Menschen und Primatenverhalten (eA)", "Human evolution and primate behaviour (advanced)"),
              summary: L("Nur eA: Fossilien, Ausbreitung, kulturelle Evolution und Sozialverhalten der Primaten.", "eA only: fossils, dispersal, cultural evolution and primate social behaviour."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
      ],
    },
  ],
};
