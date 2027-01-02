import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Nordrhein-Westfalen (Kernlehrplan).
 * Aufbereitung: docs/lehrplaene/nordrhein-westfalen-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const nordrheinWestfalenGymnasiumBiologie: StateCurriculum = {
  id: "nordrhein-westfalen-gymnasium-biologie",
  subject: "biologie",
  slug: L("nordrhein-westfalen-gymnasium", "north-rhine-westphalia-gymnasium"),
  state: L("Nordrhein-Westfalen", "North Rhine-Westphalia"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Kernlehrplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.schulentwicklung.nrw.de/lehrplaene/",
      note: L("Kernlehrplan Sekundarstufe I (G9), Erprobungsstufe. Die Nummern der Schwerpunkte sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.", "Core curriculum for lower secondary (G9), orientation stage. The numbering of the focus topics is ours. Draft, please check against the curriculum."),
      units: [
        {
          code: "IF1",
          title: L("Inhaltsfeld 1: Vielfalt und Angepasstheiten von Lebewesen", "Content area 1: diversity and adaptations of living things"),
          summary: L("Merkmale des Lebens, Wirbeltiere und Samenpflanzen.", "Features of life, vertebrates and seed plants."),
          parts: [
            {
              code: "IF1.1",
              title: L("Merkmale von Lebewesen und Zellen", "Features of living things and cells"),
              summary: L("Kennzeichen des Lebendigen, Arbeitsweise der Biologie, Tier- und Pflanzenzellen mikroskopieren und zeichnen.", "Characteristics of life, how biology works, examining and drawing animal and plant cells."),
              simulations: ["zelle-mikroskop", "kennzeichen-lebendiges"],
            },
            {
              code: "IF1.2",
              title: L("Vielfalt der Wirbeltiere", "Diversity of vertebrates"),
              summary: L("Wirbeltierklassen vergleichen; Angepasstheiten von Säugetieren und Vögeln, auch am Knochenbau.", "Comparing vertebrate classes; adaptations of mammals and birds, including bone structure."),
              simulations: ["wirbeltiere", "vogelflug", "skelett"],
            },
            {
              code: "IF1.3",
              title: L("Züchtung und Nutztierhaltung", "Breeding and livestock farming"),
              summary: L("Wild- und Nutztiere vergleichen, Haltungsformen und Tierschutz bewerten.", "Comparing wild and farm animals, judging husbandry systems and animal welfare."),
              simulations: ["haustiere"],
            },
            {
              code: "IF1.4",
              title: L("Bau der Samenpflanzen und Fotosynthese", "Structure of seed plants and photosynthesis"),
              summary: L("Zusammenwirken der Pflanzenorgane, Fotosynthese als Wortschema und ihre Bedeutung.", "How plant organs work together, photosynthesis as a word equation and why it matters."),
              simulations: ["pflanzenorgane"],
            },
            {
              code: "IF1.5",
              title: L("Fortpflanzung, Ausbreitung und Keimung", "Reproduction, dispersal and germination"),
              summary: L("Blüten präparieren, Früchte und Samen, Keimungsversuche.", "Dissecting flowers, fruits and seeds, germination experiments."),
              simulations: ["bluetenpflanzen"],
            },
            {
              code: "IF1.6",
              title: L("Artenkenntnis", "Identifying species"),
              summary: L("Heimische Samenpflanzen mit einem Bestimmungsschlüssel bestimmen.", "Identifying native seed plants with a key."),
              simulations: ["bestimmen"],
            },
          ],
        },
        {
          code: "IF2",
          title: L("Inhaltsfeld 2: Mensch und Gesundheit", "Content area 2: humans and health"),
          summary: L("Bewegung, Ernährung, Atmung und Blutkreislauf.", "Movement, nutrition, breathing and circulation."),
          parts: [
            {
              code: "IF2.1",
              title: L("Bewegungssystem", "Locomotor system"),
              summary: L("Skelettabschnitte und das Zusammenspiel von Knochen und Muskeln.", "Parts of the skeleton and how bones and muscles work together."),
              simulations: ["bewegung", "skelett"],
            },
            {
              code: "IF2.2",
              title: L("Ernährung und Verdauung", "Nutrition and digestion"),
              summary: L("Nährstoffnachweise, Verdauungsorgane, Enzymmodelle, Oberflächenvergrößerung und ausgewogene Ernährung.", "Nutrient tests, digestive organs, enzyme models, surface enlargement and balanced diet."),
              simulations: ["verdauung", "ernaehrung"],
            },
            {
              code: "IF2.3",
              title: L("Atmung", "Breathing"),
              summary: L("Atmungsorgane, Atembewegungen, Gasaustausch und Folgen des Rauchens.", "Respiratory organs, breathing movements, gas exchange and effects of smoking."),
              simulations: ["atmung"],
            },
            {
              code: "IF2.4",
              title: L("Blut und Blutkreislauf", "Blood and circulation"),
              summary: L("Herz, Kreislauf, Blut als Transportmittel und Belastung.", "Heart, circulation, blood as a transport medium and physical exertion."),
              simulations: ["herz-kreislauf"],
            },
          ],
        },
        {
          code: "IF3",
          title: L("Inhaltsfeld 3: Sexualerziehung", "Content area 3: sex education"),
          summary: L("Pubertät, Geschlechtsorgane, Hygiene, Zyklus, Verhütung, Befruchtung, Schwangerschaft und Geburt.", "Puberty, sex organs, hygiene, cycle, contraception, fertilisation, pregnancy and birth."),
          simulations: ["zyklus"],
        },
      ],
    },
    {
      grade: 7,
      toGrade: 10,
      sourceUrl: "https://www.schulentwicklung.nrw.de/lehrplaene/",
      note: L("Bis zum Ende der Sekundarstufe I (Klassen 7 bis 10): Der Kernlehrplan legt keine Jahrgänge fest, die Verteilung regelt der schulinterne Lehrplan. Die Nummern der Schwerpunkte sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.", "Up to the end of lower secondary (grades 7 to 10): the core curriculum does not assign content to grades; the school’s own curriculum does. The numbering of the focus topics is ours. Draft, please check against the curriculum."),
      units: [
        {
          code: "IF4",
          title: L("Inhaltsfeld 4: Ökologie und Naturschutz", "Content area 4: ecology and conservation"),
          summary: L("Heimisches Ökosystem, Stoff- und Energiefluss und Naturschutz.", "A local ecosystem, flow of matter and energy, and conservation."),
          parts: [
            {
              code: "IF4.1",
              title: L("Merkmale eines Ökosystems", "Features of an ecosystem"),
              summary: L("Biotop und Biozönose erkunden, Arten bestimmen, Jahreslauf, Wirbellose und Pilze.", "Exploring habitat and community, identifying species, seasons, invertebrates and fungi."),
              simulations: ["bestimmen", "wirbellose", "wald", "gewaesser"],
            },
            {
              code: "IF4.2",
              title: L("Angepasstheiten und Wechselwirkungen", "Adaptations and interactions"),
              summary: L("Abiotische und biotische Faktoren, Parasitismus, Symbiose und Koexistenz von Arten.", "Abiotic and biotic factors, parasitism, symbiosis and coexistence of species."),
              simulations: ["oekologische-nische", "angepasstheit"],
            },
            {
              code: "IF4.3",
              title: L("Fotosynthese und Zellatmung", "Photosynthesis and respiration"),
              summary: L("Grundprinzip beider Vorgänge, historische Experimente, Blattpräparate.", "Principle of both processes, historical experiments, leaf specimens."),
              simulations: ["fotosynthese-faktoren", "zellatmung"],
            },
            {
              code: "IF4.4",
              title: L("Nahrungsnetze und Stoffkreisläufe", "Food webs and matter cycles"),
              summary: L("Produzenten, Konsumenten, Destruenten, Kohlenstoffkreislauf und Energieentwertung.", "Producers, consumers, decomposers, carbon cycle and energy degradation."),
              simulations: ["nahrungsnetz"],
            },
            {
              code: "IF4.5",
              title: L("Naturschutz und Nachhaltigkeit", "Conservation and sustainability"),
              summary: L("Sukzession, Eingriffe des Menschen, Biotop- und Artenschutz.", "Succession, human impact, protecting habitats and species."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
        {
          code: "IF5",
          title: L("Inhaltsfeld 5: Evolution", "Content area 5: evolution"),
          summary: L("Selektionstheorie, Geschichte des Lebens und Evolution des Menschen.", "Theory of selection, history of life and human evolution."),
          parts: [
            {
              code: "IF5.1",
              title: L("Grundzüge der Evolutionstheorie", "Basics of evolutionary theory"),
              summary: L("Variabilität, natürliche Selektion, Fortpflanzungserfolg und Vergleich mit Züchtung.", "Variation, natural selection, reproductive success and comparison with breeding."),
              simulations: ["selektion"],
            },
            {
              code: "IF5.2",
              title: L("Entwicklung des Lebens auf der Erde", "History of life on Earth"),
              summary: L("Erdzeitalter, Fossilien, Artbegriff und Verwandtschaft der Wirbeltiere.", "Geological eras, fossils, species concept and relatedness of vertebrates."),
              simulations: ["artbildung", "verwandtschaft", "fossilien"],
            },
            {
              code: "IF5.3",
              title: L("Evolution des Menschen", "Human evolution"),
              summary: L("Merkmalsänderungen bei den Hominiden anhand von Fossilfunden.", "Changes in hominid traits based on fossil finds."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
        {
          code: "IF6",
          title: L("Inhaltsfeld 6: Genetik", "Content area 6: genetics"),
          summary: L("Zytogenetik und Vererbungsregeln.", "Cytogenetics and rules of inheritance."),
          parts: [
            {
              code: "IF6.1",
              title: L("DNA und Proteinbiosynthese", "DNA and protein synthesis"),
              summary: L("DNA als Erbsubstanz und das Prinzip, nach dem aus Genen Proteine entstehen.", "DNA as genetic material and the principle by which genes give rise to proteins."),
              simulations: ["dna-replikation", "proteinbiosynthese"],
            },
            {
              code: "IF6.2",
              title: L("Zellzyklus, Mitose und Meiose", "Cell cycle, mitosis and meiosis"),
              summary: L("Zellteilung, Keimzellbildung und Rekombination.", "Cell division, formation of gametes and recombination."),
              simulations: ["mitose", "meiose"],
            },
            {
              code: "IF6.3",
              title: L("Karyogramm, Trisomie 21 und Pränataldiagnostik", "Karyotype, trisomy 21 and prenatal diagnosis"),
              summary: L("Chromosomensatz des Menschen, Genommutation und Grenzen der Diagnostik.", "Human chromosome set, genome mutation and limits of diagnosis."),
              simulations: ["meiose", "humangenetik"],
            },
            {
              code: "IF6.4",
              title: L("Regeln der Vererbung", "Rules of inheritance"),
              summary: L("Gen und Allel, einfache Erbgänge und Familienstammbäume.", "Genes and alleles, simple inheritance and family pedigrees."),
              simulations: ["mendel", "humangenetik"],
            },
          ],
        },
        {
          code: "IF7",
          title: L("Inhaltsfeld 7: Mensch und Gesundheit", "Content area 7: humans and health"),
          summary: L("Hormone, Immunbiologie und Neurobiologie.", "Hormones, immunology and neurobiology."),
          parts: [
            {
              code: "IF7.1",
              title: L("Hormonelle Regulation", "Hormonal control"),
              summary: L("Blutzuckerregulation und Diabetes Typ 1 und 2.", "Regulation of blood sugar and type 1 and type 2 diabetes."),
              simulations: ["blutzucker"],
            },
            {
              code: "IF7.2",
              title: L("Immunbiologie", "Immunology"),
              summary: L("Bakterien und Viren, Immunreaktion, Allergie, Impfung, Antibiotika und Transplantation.", "Bacteria and viruses, immune response, allergy, vaccination, antibiotics and transplants."),
              simulations: ["immunsystem", "bakterien-viren", "allergien"],
            },
            {
              code: "IF7.3",
              title: L("Neurobiologie", "Neurobiology"),
              summary: L("Reiz und Reaktion, Reflexe, einfache Modelle von Neuron und Synapse.", "Stimulus and response, reflexes, simple models of neuron and synapse."),
              simulations: ["synapse", "gehirn-lernen"],
            },
            {
              code: "IF7.4",
              title: L("Drogen und Stress", "Drugs and stress"),
              summary: L("Wirkungen von Suchtmitteln und Reaktionen des Körpers auf Stress.", "Effects of addictive substances and the body’s response to stress."),
              simulations: ["stress-hormone"],
            },
          ],
        },
        {
          code: "IF8",
          title: L("Inhaltsfeld 8: Sexualerziehung", "Content area 8: sex education"),
          summary: L("Zyklus, Entwicklung des Ungeborenen und Umgang mit Sexualität.", "Cycle, development of the unborn child and dealing with sexuality."),
          parts: [
            {
              code: "IF8.1",
              title: L("Zyklus und Schwangerschaft", "Cycle and pregnancy"),
              summary: L("Hormonelle Steuerung des Zyklus und Embryonalentwicklung.", "Hormonal control of the cycle and embryonic development."),
              simulations: ["zyklus"],
            },
            {
              code: "IF8.2",
              title: L("Verhütung und Verantwortung", "Contraception and responsibility"),
              summary: L("Verhütungsmethoden und Pearl-Index, Schwangerschaftsabbruch, sexuelle Vielfalt.", "Contraceptive methods and the Pearl index, abortion, sexual diversity."),
              simulations: ["zyklus"],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://www.schulentwicklung.nrw.de/lehrplaene/",
      note: L("Einführungsphase nach dem Kernlehrplan Sekundarstufe II „ab 2027“: Er tritt am 1. August 2027 mit der Einführungsphase in Kraft; bis dahin gilt die Fassung 2022. Die Codes sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.", "Introductory phase according to the upper-secondary core curriculum from 2027: it takes effect on 1 August 2027 starting with the introductory phase; until then the 2022 edition applies. The codes are ours. Draft, please check against the curriculum."),
      units: [
        {
          code: "EF",
          title: L("Inhaltsfeld Zellbiologie", "Content area: cell biology"),
          summary: L("Bau, Genetik, Biochemie und Physiologie der Zelle.", "Structure, genetics, biochemistry and physiology of the cell."),
          parts: [
            {
              code: "EF.1",
              title: L("Aufbau der Zelle", "Structure of the cell"),
              summary: L("Pro- und Eukaryoten, Organellen, Kompartimentierung, Endosymbiose und Zelldifferenzierung.", "Prokaryotes and eukaryotes, organelles, compartments, endosymbiosis and cell differentiation."),
              simulations: ["zelle-mikroskop", "entstehung-leben"],
            },
            {
              code: "EF.2",
              title: L("Genetik der Zelle", "Genetics of the cell"),
              summary: L("Zellzyklus und Mitose, Meiose, Rekombination, Karyogramm; Zytostatika und Stammzellen bewerten.", "Cell cycle and mitosis, meiosis, recombination, karyotype; judging cytostatics and stem cells."),
              simulations: ["mitose", "meiose"],
            },
            {
              code: "EF.3",
              title: L("Familienstammbäume", "Family pedigrees"),
              summary: L("Vererbungsregeln auf Grundlage der Meiose bei der Stammbaumanalyse anwenden.", "Applying rules of inheritance based on meiosis to pedigree analysis."),
              simulations: ["mendel", "humangenetik"],
            },
            {
              code: "EF.4",
              title: L("Stoffgruppen", "Classes of biomolecules"),
              summary: L("Kohlenhydrate, Lipide und Proteine.", "Carbohydrates, lipids and proteins."),
            },
            {
              code: "EF.5",
              title: L("Biomembranen und Stofftransport", "Biomembranes and transport"),
              summary: L("Aufbau, Transport, Diffusion und Osmose, Signalweitergabe und Zellerkennung.", "Structure, transport, diffusion and osmosis, signal transduction and cell recognition."),
              simulations: ["osmose", "biomembran"],
            },
            {
              code: "EF.6",
              title: L("Energieumwandlung und Enzyme", "Energy conversion and enzymes"),
              summary: L("ATP-ADP-System, auf- und abbauender Stoffwechsel, Enzymkinetik und -regulation.", "ATP–ADP system, anabolism and catabolism, enzyme kinetics and regulation."),
              simulations: ["enzyme", "zellatmung"],
            },
          ],
        },
      ],
    },
    {
      grade: 12,
      toGrade: 13,
      sourceUrl: "https://www.schulentwicklung.nrw.de/lehrplaene/",
      note: L("Qualifikationsphase nach dem Kernlehrplan „ab 2027“ (gilt aufsteigend, bis dahin die Fassung 2022). Grund- und Leistungskurs in einem Eintrag. Die Codes sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.", "Qualification phase according to the core curriculum from 2027 (phased in; until then the 2022 edition applies). Basic and advanced course in one entry. The codes are ours. Draft, please check against the curriculum."),
      units: [
        {
          code: "Q.1",
          title: L("Inhaltsfeld Neurobiologie", "Content area: neurobiology"),
          summary: L("Informationsverarbeitung in Nervensystem und Hormonsystem.", "Information processing in the nervous and hormonal systems."),
          parts: [
            {
              code: "Q.1.1",
              title: L("Nervenzellen und Potenziale", "Neurons and potentials"),
              summary: L("Ruhe- und Aktionspotenzial, Erregungsleitung und Potenzialmessung. Im Leistungskurs zusätzlich: Sinneszellen und Rezeptorpotenzial.", "Resting and action potential, conduction and measurement. Advanced course also: sensory cells and receptor potential."),
              simulations: ["aktionspotenzial", "lichtsinneszelle"],
            },
            {
              code: "Q.1.2",
              title: L("Synapse", "Synapse"),
              summary: L("Erregende und neuromuskuläre Synapse, Wirkung von Stoffen. Im Leistungskurs zusätzlich: hemmende Synapse und Summation.", "Excitatory and neuromuscular synapse, effects of substances. Advanced course also: inhibitory synapse and summation."),
              simulations: ["synapse"],
            },
            {
              code: "Q.1.3",
              title: L("Hormone, Lernen und Störungen", "Hormones, learning and disorders"),
              summary: L("Im Leistungskurs zusätzlich: Hormonwirkung und Verschränkung mit Nerven, zelluläre Lernprozesse und Störungen des Nervensystems.", "Advanced course also: hormone action and interplay with nerves, cellular basis of learning and disorders of the nervous system."),
              simulations: ["gehirn-lernen", "stress-hormone"],
            },
          ],
        },
        {
          code: "Q.2",
          title: L("Inhaltsfeld Stoffwechselphysiologie", "Content area: metabolism"),
          summary: L("Auf- und abbauender Stoffwechsel.", "Anabolic and catabolic metabolism."),
          parts: [
            {
              code: "Q.2.1",
              title: L("Zusammenhänge der Stoffwechselwege", "How metabolic pathways connect"),
              summary: L("Enzymregulation, Transport zwischen Kompartimenten, chemiosmotische ATP-Bildung und Redoxreaktionen. Im Leistungskurs zusätzlich: Tracer-Methoden.", "Enzyme regulation, transport between compartments, chemiosmotic ATP synthesis and redox reactions. Advanced course also: tracer methods."),
              simulations: ["enzyme", "zellatmung"],
            },
            {
              code: "Q.2.2",
              title: L("Fotosynthese: Blatt, Pigmente und Umweltfaktoren", "Photosynthesis: leaf, pigments and environmental factors"),
              summary: L("Angepasstheit von Blatt und Chloroplast, Absorptions- und Wirkungsspektrum, Chromatografie, abiotische Faktoren.", "Adaptations of leaf and chloroplast, absorption and action spectra, chromatography, abiotic factors."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "Q.2.3",
              title: L("Primär- und Sekundärreaktionen", "Light-dependent and light-independent reactions"),
              summary: L("Zusammenhang der Reaktionen und Calvin-Zyklus. Im Leistungskurs zusätzlich: Modell der Lichtreaktionen und C4-Pflanzen.", "How the reactions are linked and the Calvin cycle. Advanced course also: model of the light reactions and C4 plants."),
              simulations: ["fotosynthese-reaktionen"],
            },
            {
              code: "Q.2.4",
              title: L("Abbauender Stoffwechsel", "Catabolism"),
              summary: L("Mitochondrium, Glykolyse, Citratzyklus und Atmungskette. Im Leistungskurs zusätzlich: Vorgänge ohne Sauerstoff.", "Mitochondrion, glycolysis, citric acid cycle and respiratory chain. Advanced course also: anaerobic processes."),
              simulations: ["zellatmung"],
            },
          ],
        },
        {
          code: "Q.3",
          title: L("Inhaltsfeld Ökologie", "Content area: ecology"),
          summary: L("Ökosysteme und der Einfluss des Menschen.", "Ecosystems and human impact."),
          parts: [
            {
              code: "Q.3.1",
              title: L("Umweltfaktoren und ökologische Nische", "Environmental factors and ecological niche"),
              summary: L("Toleranzkurven, ökologische Potenz, Beziehungen zwischen Lebewesen und Nische.", "Tolerance curves, ecological potency, relationships between organisms and the niche."),
              simulations: ["oekologische-nische"],
            },
            {
              code: "Q.3.2",
              title: L("Populationen", "Populations"),
              summary: L("Räuber-Beute-Beziehungen. Im Leistungskurs zusätzlich: Fortpflanzungsstrategien, exponentielles und logistisches Wachstum.", "Predator–prey relationships. Advanced course also: reproductive strategies, exponential and logistic growth."),
              simulations: ["raeuber-beute", "populationswachstum"],
            },
            {
              code: "Q.3.3",
              title: L("Stoffkreisläufe und Energiefluss", "Matter cycles and energy flow"),
              summary: L("Nahrungsnetz und Kohlenstoffkreislauf, Erfassen von Arten. Im Leistungskurs zusätzlich: Stickstoffkreislauf.", "Food web and carbon cycle, recording species. Advanced course also: nitrogen cycle."),
              simulations: ["nahrungsnetz", "stickstoffkreislauf"],
            },
            {
              code: "Q.3.4",
              title: L("Mensch, Nachhaltigkeit und Biodiversität", "Humans, sustainability and biodiversity"),
              summary: L("Treibhauseffekt, Ökosystemmanagement, Renaturierung und Erhalt der Vielfalt.", "Greenhouse effect, ecosystem management, restoration and preserving diversity."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
        {
          code: "Q.4",
          title: L("Inhaltsfeld Genetik und Evolution", "Content area: genetics and evolution"),
          summary: L("Molekulargenetik, Humangenetik und Evolution.", "Molecular genetics, human genetics and evolution."),
          parts: [
            {
              code: "Q.4.1",
              title: L("DNA und Replikation", "DNA and replication"),
              summary: L("Bau der DNA und semikonservative Verdopplung.", "Structure of DNA and semi-conservative replication."),
              simulations: ["dna-replikation"],
            },
            {
              code: "Q.4.2",
              title: L("Proteinbiosynthese, Genregulation und Mutation", "Protein synthesis, gene regulation and mutation"),
              summary: L("Transkription, Translation, Transkriptionsfaktoren, DNA-Methylierung und Genmutationen. Im Leistungskurs zusätzlich: Histone und RNA-Interferenz.", "Transcription, translation, transcription factors, DNA methylation and gene mutations. Advanced course also: histones and RNA interference."),
              simulations: ["proteinbiosynthese", "epigenetik"],
            },
            {
              code: "Q.4.3",
              title: L("Genetik menschlicher Erkrankungen", "Genetics of human diseases"),
              summary: L("Stammbäume, Gentest, Beratung und Gentherapie.", "Pedigrees, genetic testing, counselling and gene therapy."),
              simulations: ["humangenetik"],
            },
            {
              code: "Q.4.4",
              title: L("Krebs", "Cancer"),
              summary: L("Im Leistungskurs zusätzlich: Krebszellen, Onkogene, Anti-Onkogene und personalisierte Medizin.", "Advanced course also: cancer cells, oncogenes, tumour suppressor genes and personalised medicine."),
              simulations: ["krebs"],
            },
            {
              code: "Q.4.5",
              title: L("Gentechnische Verfahren", "Genetic engineering methods"),
              summary: L("Im Leistungskurs zusätzlich: PCR, Gelelektrophorese, Einbau von DNA und Gentherapieverfahren.", "Advanced course also: PCR, gel electrophoresis, inserting DNA and gene therapy methods."),
              simulations: ["gentechnik", "gentechnik-nutzen"],
            },
            {
              code: "Q.4.6",
              title: L("Synthetische Evolutionstheorie", "Modern evolutionary synthesis"),
              summary: L("Evolutionsfaktoren, Fitness, Koevolution und Abgrenzung von nicht naturwissenschaftlichen Vorstellungen.", "Factors of evolution, fitness, coevolution and distinction from non-scientific ideas."),
              simulations: ["selektion"],
            },
            {
              code: "Q.4.7",
              title: L("Artbildung, Stammbäume und Verwandtschaft", "Speciation, trees and relatedness"),
              summary: L("Artbegriff, Isolation, molekulare Homologien und Merkmale.", "Species concept, isolation, molecular homologies and traits."),
              simulations: ["artbildung", "verwandtschaft"],
            },
            {
              code: "Q.4.8",
              title: L("Sozialverhalten der Primaten", "Social behaviour of primates"),
              summary: L("Im Leistungskurs zusätzlich: Ursachen des Verhaltens und Fortpflanzungsverhalten.", "Advanced course also: causes of behaviour and reproductive behaviour."),
              simulations: ["verhalten"],
            },
            {
              code: "Q.4.9",
              title: L("Evolution und kulturelle Evolution des Menschen", "Human biological and cultural evolution"),
              summary: L("Im Leistungskurs zusätzlich: Ursprung, Fossilien, Verbreitung, Werkzeuge und Sprache.", "Advanced course also: origin, fossils, dispersal, tools and language."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
      ],
    },
  ],
};
