import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Thüringen (Lehrplan).
 * Aufbereitung: docs/lehrplaene/thueringen-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const thueringenGymnasiumBiologie: StateCurriculum = {
  id: "thueringen-gymnasium-biologie",
  subject: "biologie",
  slug: L("thueringen-gymnasium", "thuringia-gymnasium"),
  state: L("Thüringen", "Thuringia"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Lehrplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      note: L("Verbundfach Mensch-Natur-Technik; erfasst sind nur die biologischen Inhalte (Bionik mit biologischen Vorbildern). Die Lernbereiche sind bis zum Ende der Klassenstufe 6 zu erreichen. Übergang: MNT 2026 gilt ab 2026/27 für Klasse 5 und ab 2027/28 für Klasse 6; 2026/27 lernt Klasse 6 noch nach MNT 2015. Die Nummern sind von uns vergeben.", "Combined subject “Man–Nature–Technology”; only biological content is listed (bionics with biological models). The areas are to be reached by the end of year 6. Transition: MNT 2026 applies to year 5 from 2026/27 and to year 6 from 2027/28; in 2026/27 year 6 still follows MNT 2015. Numbering is ours."),
      units: [
        {
          code: "MNT1",
          title: L("MNT 5/6: Die Vielfalt der Lebewesen", "MNT 5/6: the diversity of living things"),
          summary: L("Lebewesen Gruppen zuordnen und von Unbelebtem abgrenzen.", "Sorting living things into groups and telling them apart from non-living ones."),
          simulations: ["bestimmen", "kennzeichen-lebendiges"],
        },
        {
          code: "MNT2",
          title: L("MNT 5/6: Samenpflanzen", "MNT 5/6: seed plants"),
          summary: L("Bau, Ernährung, Vermehrung, Ordnung und Nutzung der Samenpflanzen.", "Structure, nutrition, reproduction, classification and use of seed plants."),
          parts: [
            {
              code: "MNT2.1",
              title: L("Aufbau und Ernährung", "Structure and nutrition"),
              summary: L("Wurzel und Spross, Stofftransport und Fotosynthese mit einfachen Versuchen.", "Root and shoot, transport and photosynthesis with simple experiments."),
              simulations: ["fotosynthese-faktoren", "pflanzenorgane"],
            },
            {
              code: "MNT2.2",
              title: L("Blüte, Bestäubung, Samen und Keimung", "Flower, pollination, seeds and germination"),
              summary: L("Blütenbau, Wind- und Insektenbestäubung, Befruchtung, Frucht, Keimungsbedingungen und ungeschlechtliche Vermehrung.", "Flower structure, wind and insect pollination, fertilisation, fruit, germination and asexual reproduction."),
              simulations: ["bluetenpflanzen"],
            },
            {
              code: "MNT2.3",
              title: L("Pflanzenfamilien und Bedeutung", "Plant families and importance"),
              summary: L("Pflanzen nach Merkmalen in Familien ordnen; Bedeutung für Natur und Mensch.", "Grouping plants into families; importance for nature and people."),
              simulations: ["bestimmen"],
            },
          ],
        },
        {
          code: "MNT3",
          title: L("MNT 5/6: Wirbeltiere", "MNT 5/6: vertebrates"),
          summary: L("Fünf Wirbeltierklassen, Angepasstheit und Schutz.", "Five vertebrate classes, adaptation and protection."),
          parts: [
            {
              code: "MNT3.1",
              title: L("Wirbeltierklassen und Körperbau", "Vertebrate classes and body plan"),
              summary: L("Klassen zuordnen, Skelette vergleichen, Atmung, Körperbedeckung, Temperatur und Fortpflanzung gegenüberstellen.", "Assigning classes, comparing skeletons, breathing, covering, temperature and reproduction."),
              simulations: ["wirbeltiere", "skelett"],
            },
            {
              code: "MNT3.2",
              title: L("Angepasstheit an Lebensraum und Lebensweise", "Adaptation to habitat and way of life"),
              summary: L("Säugetiere, Fische, Lurche, Kriechtiere und Vögel am Beispiel, mit Modellversuchen.", "Mammals, fish, amphibians, reptiles and birds by example, with model experiments."),
              simulations: ["wirbeltiere", "angepasstheit", "vogelflug"],
            },
            {
              code: "MNT3.3",
              title: L("Schutz von Wirbeltieren", "Protecting vertebrates"),
              summary: L("Folgen von Eingriffen in Lebensräume und Schutzmaßnahmen.", "Effects of damage to habitats and protective measures."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
        {
          code: "MNT4",
          title: L("MNT 5/6: Der Mensch – Gesunderhaltung", "MNT 5/6: humans – staying healthy"),
          summary: L("Bewegung, Ernährung und Fortpflanzung.", "Movement, nutrition and reproduction."),
          parts: [
            {
              code: "MNT4.1",
              title: L("Bewegung und Körperhaltung", "Movement and posture"),
              summary: L("Skelett, Knochen, Gelenke und Muskeln; rückengerechtes Verhalten.", "Skeleton, bones, joints and muscles; looking after the back."),
              simulations: ["bewegung", "skelett"],
            },
            {
              code: "MNT4.2",
              title: L("Ernährung und Verdauung", "Nutrition and digestion"),
              summary: L("Nahrungsbestandteile, Weg der Nährstoffe und ausgewogene Ernährung.", "Food components, path of nutrients and a balanced diet."),
              simulations: ["verdauung", "ernaehrung"],
            },
            {
              code: "MNT4.3",
              title: L("Sexualität und Fortpflanzung", "Sexuality and reproduction"),
              summary: L("Geschlechtsorgane, Pubertät, Schwangerschaft, Geburt und Verhütung.", "Reproductive organs, puberty, pregnancy, birth and contraception."),
              simulations: ["zyklus"],
            },
          ],
        },
        {
          code: "MNT5",
          title: L("MNT 5/6: Bionik – vom Entdecken zum Erfinden", "MNT 5/6: bionics – from discovery to invention"),
          summary: L("Natürliche Vorbilder wie Klettfrucht oder Lotusblatt auf technische Lösungen übertragen.", "Transferring natural models such as burrs or lotus leaves to technical solutions."),
        },
      ],
    },
    {
      grade: 7,
      toGrade: 8,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      note: L("Lehrplan Biologie 2026; die Kompetenzen sind bis zum Ende der Klassenstufe 8 zu erwerben, die Lernbereiche stehen deshalb bei 7 und 8. Codes entsprechen den Gliederungsnummern. Übergang: Klasse 7 ab 2026/27, Klasse 8 ab 2027/28 nach diesem Lehrplan.", "2026 biology curriculum; competences are to be reached by the end of year 8, so the areas cover years 7 and 8. Codes follow the plan’s section numbers. Transition: year 7 from 2026/27 and year 8 from 2027/28."),
      units: [
        {
          code: "2.1.1.1",
          title: L("Wirbellose in ihren Lebensräumen", "Invertebrates in their habitats"),
          summary: L("Tiergruppen, Insekten und Schutz.", "Animal groups, insects and conservation."),
          parts: [
            {
              code: "2.1.1.1.1",
              title: L("Wirbellose als vielfältige Tiergruppe", "Invertebrates as a diverse group"),
              summary: L("Weichtiere, Ringelwürmer und Gliederfüßer, Bedeutung in der Natur und Schutz.", "Molluscs, annelids and arthropods, their role in nature and protection."),
              simulations: ["wirbellose"],
            },
            {
              code: "2.1.1.1.2",
              title: L("Insekten", "Insects"),
              summary: L("Bau, Atmung, Nervensystem, Ernährung, Metamorphose, Ordnungen und Insektenstaaten.", "Structure, breathing, nervous system, feeding, metamorphosis, orders and insect societies."),
              simulations: ["insekten"],
            },
          ],
        },
        {
          code: "2.1.1.2",
          title: L("Zellen als Lebensbausteine", "Cells as building blocks of life"),
          summary: L("Pflanzen-, Tier- und Bakterienzellen, Einzeller und Viren; Mikroskopieren.", "Plant, animal and bacterial cells, single-celled organisms and viruses; microscopy."),
          simulations: ["zelle-mikroskop", "einzeller"],
        },
        {
          code: "2.1.1.3",
          title: L("Biologie des Menschen", "Human biology"),
          summary: L("Fortpflanzung, Nervensystem und Organsysteme.", "Reproduction, nervous system and organ systems."),
          parts: [
            {
              code: "2.1.1.3.1",
              title: L("Fortpflanzung, Entwicklung und Sexualität", "Reproduction, development and sexuality"),
              summary: L("Hormone, Pubertät, Zyklus, vorgeburtliche Entwicklung, Vielfalt, Verhütung und übertragbare Krankheiten.", "Hormones, puberty, cycle, prenatal development, diversity, contraception and transmitted diseases."),
              simulations: ["zyklus"],
            },
            {
              code: "2.1.1.3.2",
              title: L("Nervensystem und Sinne", "Nervous system and senses"),
              summary: L("Auge oder Ohr, Reiz-Reaktions-Kette, Nervenzelle, Lernen und Gesunderhaltung.", "Eye or ear, stimulus–response chain, neuron, learning and staying healthy."),
              simulations: ["auge", "gehirn-lernen", "ohr"],
            },
            {
              code: "2.1.1.3.3",
              title: L("Verdauung und Blutzucker", "Digestion and blood sugar"),
              summary: L("Nährstoffe, enzymatischer Abbau, Resorption, Insulin und Glucagon, gesunde Ernährung.", "Nutrients, enzymatic breakdown, absorption, insulin and glucagon, healthy diet."),
              simulations: ["verdauung", "blutzucker"],
            },
            {
              code: "2.1.1.3.4",
              title: L("Atmung und Zellatmung", "Breathing and cellular respiration"),
              summary: L("Atmungsorgane, Gasaustausch, Gleichung der Zellatmung und Lungenschutz.", "Respiratory organs, gas exchange, equation of respiration and protecting the lungs."),
              simulations: ["atmung", "zellatmung"],
            },
            {
              code: "2.1.1.3.5",
              title: L("Ausscheidung", "Excretion"),
              summary: L("Niere, Haut und Lunge als Ausscheidungsorgane.", "Kidneys, skin and lungs as excretory organs."),
              simulations: ["niere"],
            },
            {
              code: "2.1.1.3.6",
              title: L("Blut und Herz-Kreislauf-System", "Blood and circulatory system"),
              summary: L("Kreislauf, Herz, Blutbestandteile, Blutgruppen und Zusammenwirken der Organsysteme.", "Circulation, heart, blood components, blood groups and interplay of organ systems."),
              simulations: ["herz-kreislauf", "blut"],
            },
            {
              code: "2.1.1.3.7",
              title: L("Abwehrsystem", "Defence system"),
              summary: L("Erreger, weiße Blutzellen, Antikörper, Immunisierung und Vorbeugung.", "Pathogens, white blood cells, antibodies, immunisation and prevention."),
              simulations: ["immunsystem"],
            },
          ],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      note: L("Übergang: Der Lehrplan 2026 gilt für Klasse 9 ab 2028/29; bis dahin gilt der Lehrplan 2024 (hier nicht erfasst).", "Transition: the 2026 curriculum applies to year 9 from 2028/29; until then the 2024 curriculum applies (not listed here)."),
      units: [
        {
          code: "2.2.1.1",
          title: L("Stoff- und Energiewechselprozesse von grünen Pflanzen und Pilzen", "Metabolism of green plants and fungi"),
          summary: L("Pflanzenphysiologie, Fotosynthese, Zellatmung und Pilze.", "Plant physiology, photosynthesis, respiration and fungi."),
          parts: [
            {
              code: "2.2.1.1.1",
              title: L("Stofftransport und Laubblatt", "Transport and the leaf"),
              summary: L("Organe, Diffusion, Osmose, Transpirationssog und Blattbau.", "Organs, diffusion, osmosis, transpiration pull and leaf structure."),
              simulations: ["osmose", "pflanzenorgane"],
            },
            {
              code: "2.2.1.1.2",
              title: L("Fotosynthese", "Photosynthesis"),
              summary: L("Gleichung, Stoffbildung, Einflussfaktoren und Gewächshaus.", "Equation, products, limiting factors and the greenhouse."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "2.2.1.1.3",
              title: L("Zellatmung", "Cellular respiration"),
              summary: L("Mitochondrien, ATP, Einflussfaktoren und Lagerung von Ernte.", "Mitochondria, ATP, influences and storing harvests."),
              simulations: ["zellatmung"],
            },
            {
              code: "2.2.1.1.4",
              title: L("Pilze und Systematisierung des Stoffwechsels", "Fungi and overview of metabolism"),
              summary: L("Hut-, Schimmel- und Hefepilze, Gärung; Assimilation und Dissimilation ordnen.", "Mushrooms, moulds and yeasts, fermentation; classifying assimilation and dissimilation."),
              simulations: ["zellatmung"],
            },
          ],
        },
        {
          code: "2.2.1.2",
          title: L("Ökologie", "Ecology"),
          summary: L("Umweltfaktoren, Ökosysteme und Einfluss des Menschen.", "Environmental factors, ecosystems and human impact."),
          parts: [
            {
              code: "2.2.1.2.1",
              title: L("Wechselwirkungen zwischen Organismen und Umwelt", "Interactions of organisms and environment"),
              summary: L("Toleranzbereich, Licht- und Schattenblätter, Räuber-Beute, Symbiose, Parasitismus, Konkurrenz.", "Tolerance range, sun and shade leaves, predation, symbiosis, parasitism, competition."),
              simulations: ["oekologische-nische", "raeuber-beute"],
            },
            {
              code: "2.2.1.2.2",
              title: L("Ökosystem", "Ecosystem"),
              summary: L("Biotop und Biozönose, Schichtung, Stoffkreislauf, Energiefluss, Selbstregulation.", "Biotope and community, layering, cycles, energy flow, self-regulation."),
              simulations: ["nahrungsnetz", "stickstoffkreislauf"],
            },
            {
              code: "2.2.1.2.3",
              title: L("Einfluss des Menschen und Exkursion", "Human impact and field trip"),
              summary: L("Monokultur, Renaturierung, Nachhaltigkeit; ökologische Exkursion.", "Monoculture, restoration, sustainability; ecology field trip."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      note: L("Übergang: Der Lehrplan 2026 gilt für Klasse 10 ab 2029/30; bis dahin gilt der Lehrplan 2024 (hier nicht erfasst).", "Transition: the 2026 curriculum applies to year 10 from 2029/30; until then the 2024 curriculum applies (not listed here)."),
      units: [
        {
          code: "2.3.1.1",
          title: L("Genetik", "Genetics"),
          summary: L("Speicherung, Weitergabe, Realisierung und Anwendung der Erbinformation.", "Storage, transmission, expression and use of genetic information."),
          parts: [
            {
              code: "2.3.1.1.1",
              title: L("DNA, Chromosomen und Replikation", "DNA, chromosomes and replication"),
              summary: L("Chromatin, Karyogramm, Versuche von Griffith und Avery, DNA-Bau, semikonservative Verdopplung.", "Chromatin, karyogram, Griffith and Avery, DNA structure, semiconservative copying."),
              simulations: ["dna-replikation"],
            },
            {
              code: "2.3.1.1.2",
              title: L("Mitose und Meiose", "Mitosis and meiosis"),
              summary: L("Zellzyklus und Keimzellbildung.", "Cell cycle and gamete formation."),
              simulations: ["mitose", "meiose"],
            },
            {
              code: "2.3.1.1.3",
              title: L("Mendelsche Regeln und Blutgruppen", "Mendel’s laws and blood groups"),
              summary: L("Erbgänge, Kreuzungsschemata, Blutgruppen und Geschlecht.", "Inheritance patterns, crossing diagrams, blood groups and sex."),
              simulations: ["mendel"],
            },
            {
              code: "2.3.1.1.4",
              title: L("Proteinbiosynthese und Variabilität", "Protein synthesis and variability"),
              summary: L("Genetischer Code, Transkription, Translation, Mutation, Rekombination, Modifikation.", "Genetic code, transcription, translation, mutation, recombination, modification."),
              simulations: ["proteinbiosynthese"],
            },
            {
              code: "2.3.1.1.5",
              title: L("Humangenetik", "Human genetics"),
              summary: L("Erbkrankheiten, Stammbäume, Trisomie 21 und Pränataldiagnostik.", "Genetic disorders, pedigrees, trisomy 21 and prenatal diagnosis."),
              simulations: ["humangenetik"],
            },
            {
              code: "2.3.1.1.6",
              title: L("Gentechnik", "Genetic engineering"),
              summary: L("Modellorganismen, Gentransfer (Insulin, Mais) und Bewertung.", "Model organisms, gene transfer (insulin, maize) and assessment."),
              simulations: ["gentechnik-nutzen"],
            },
          ],
        },
        {
          code: "2.3.1.2",
          title: L("Evolution", "Evolution"),
          summary: L("Synthetische Theorie, Belege und Mensch.", "Synthetic theory, evidence and humans."),
          parts: [
            {
              code: "2.3.1.2.1",
              title: L("Artentstehung nach der Synthetischen Theorie", "Speciation in the synthetic theory"),
              summary: L("Mutation, Selektion, Gendrift, Isolation, Artbildung und Darwin.", "Mutation, selection, drift, isolation, speciation and Darwin."),
              simulations: ["selektion", "artbildung"],
            },
            {
              code: "2.3.1.2.2",
              title: L("Belege für die Evolution", "Evidence for evolution"),
              summary: L("Fossilien, Mosaikformen, alte DNA, Homologie und Konvergenz.", "Fossils, mosaic forms, ancient DNA, homology and convergence."),
              simulations: ["verwandtschaft", "fossilien"],
            },
            {
              code: "2.3.1.2.3",
              title: L("Evolution des Menschen", "Human evolution"),
              summary: L("Hominiden-Kladogramm, kulturelle Evolution und Widerlegung des Rassenbegriffs.", "Hominid cladogram, cultural evolution and refuting the concept of human races."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      note: L("Qualifikationsphase. Linke Spalte: grundlegendes Niveau (beide Kurse), rechte Spalte: zusätzlich erhöhtes Niveau. Die Zuordnung zu den Spalten ist aus der Textlage erschlossen (Entwurf, bitte am Lehrplan prüfen); danach stehen Immunbiologie, Gentechnik und Evolution des Menschen nur im erhöhten Niveau. Gilt ab 2026/27. Die Einführungsphase für Schülerinnen und Schüler mit Realschulabschluss (Kap. 3) ist nicht erfasst.", "Qualification phase. Left column: basic level (both courses), right column: advanced additions. The column allocation is inferred from the text layout (draft, please check); accordingly immunology, genetic engineering and human evolution are advanced only. Applies from 2026/27. The introductory phase for pupils with the intermediate certificate (chapter 3) is not included."),
      units: [
        {
          code: "4.1.1",
          title: L("Inhaltsbereich Leben und Energie", "Content area: life and energy"),
          summary: L("Zellen, Enzyme und Stoffwechsel.", "Cells, enzymes and metabolism."),
          parts: [
            {
              code: "4.1.1.1",
              title: L("Grundlagen der Cytologie", "Basics of cytology"),
              summary: L("Procyte und Eucyte, Kompartimente, Biomembran, Transport und Plasmolyse. Im erhöhten Niveau zusätzlich: Natrium-Kalium-Pumpe, Membranfluss.", "Prokaryotic and eukaryotic cells, compartments, membrane, transport, plasmolysis. Advanced also: sodium–potassium pump, membrane flow."),
              simulations: ["zelle-mikroskop", "osmose", "biomembran"],
            },
            {
              code: "4.1.1.2",
              title: L("Enzymatik", "Enzymes"),
              summary: L("Bau, Spezifität, Katalyse, Temperatur und Schwermetalle. Im erhöhten Niveau zusätzlich: pH, Substratmenge, Hemmung, Regulation, Nutzung.", "Structure, specificity, catalysis, temperature, heavy metals. Advanced also: pH, substrate, inhibition, regulation, uses."),
              simulations: ["enzyme"],
            },
            {
              code: "4.1.1.3",
              title: L("Aufbauender und abbauender Stoffwechsel", "Anabolism and catabolism"),
              summary: L("Redoxreaktionen, ATP, Fotosynthese, Zellatmung und ihre Einflüsse. Im erhöhten Niveau zusätzlich: Z-Schema, C4-Pflanzen, Chemosynthese, Gärungen.", "Redox reactions, ATP, photosynthesis, respiration and influences. Advanced also: Z-scheme, C4 plants, chemosynthesis, fermentation."),
              simulations: ["fotosynthese-faktoren", "zellatmung"],
            },
          ],
        },
        {
          code: "4.1.2",
          title: L("Inhaltsbereich Informationsverarbeitung in Lebewesen", "Content area: information processing in organisms"),
          summary: L("Reizbarkeit, Nerven, Muskeln und Hormone.", "Response to stimuli, nerves, muscles and hormones."),
          parts: [
            {
              code: "4.1.2.1",
              title: L("Neuron und Potenziale", "Neuron and potentials"),
              summary: L("Reiz-Reaktions-Kette, Ruhe- und Aktionspotenzial, Erregungsleitung. Im erhöhten Niveau zusätzlich: Sinneszellen und Rezeptorpotenzial.", "Stimulus–response, resting and action potential, conduction. Advanced also: sensory cells and receptor potential."),
              simulations: ["aktionspotenzial", "lichtsinneszelle"],
            },
            {
              code: "4.1.2.2",
              title: L("Synapsen und Stoffwirkungen", "Synapses and effects of substances"),
              summary: L("Erregende Synapse, Synapsengifte, Methylphenidat. Im erhöhten Niveau zusätzlich: hemmende Synapse, Summation, Drogen.", "Excitatory synapse, synaptic toxins, methylphenidate. Advanced also: inhibitory synapse, summation, drugs."),
              simulations: ["synapse"],
            },
            {
              code: "4.1.2.3",
              title: L("Muskelkontraktion, Nervensystem und Lernen (eA)", "Muscle contraction, nervous system and learning (advanced)"),
              summary: L("Nur erhöhtes Niveau: Gleitfilamenttheorie, Aufbau des Nervensystems, Lernprozesse und Störungen.", "Advanced only: sliding filament theory, structure of the nervous system, learning and disorders."),
              simulations: ["bewegung", "gehirn-lernen"],
            },
            {
              code: "4.1.2.4",
              title: L("Hormone, Stress und Reizbarkeit bei Pflanzen (eA)", "Hormones, stress and plant responses (advanced)"),
              summary: L("Nur erhöhtes Niveau: Hormonwirkung, Blutzucker, Stressreaktion, Tropismen und Abwehrstoffe.", "Advanced only: hormone action, blood sugar, stress response, tropisms and plant defences."),
              simulations: ["blutzucker", "stress-hormone"],
            },
          ],
        },
        {
          code: "4.1.3",
          title: L("Inhaltsbereich Lebewesen in ihrer Umwelt", "Content area: organisms in their environment"),
          summary: L("Umweltfaktoren, Populationen, Ökosysteme und Mensch.", "Environmental factors, populations, ecosystems and humans."),
          parts: [
            {
              code: "4.1.3.1",
              title: L("Umweltfaktoren, Toleranz und Nische", "Environmental factors, tolerance and niche"),
              summary: L("Wasser, Temperatur, Toleranzkurven, biotische Beziehungen, Nische. Im erhöhten Niveau zusätzlich: Bioindikatoren.", "Water, temperature, tolerance curves, biotic relations, niche. Advanced also: bioindicators."),
              simulations: ["oekologische-nische", "raeuber-beute"],
            },
            {
              code: "4.1.3.2",
              title: L("Populationsökologie (eA)", "Population ecology (advanced)"),
              summary: L("Nur erhöhtes Niveau: Regulationsfaktoren, Wachstumsmodelle, r- und K-Strategie.", "Advanced only: regulating factors, growth models, r and K strategies."),
              simulations: ["populationswachstum"],
            },
            {
              code: "4.1.3.3",
              title: L("Struktur und Funktion von Ökosystemen", "Structure and function of ecosystems"),
              summary: L("Schichtung, Sukzession, Trophieebenen, Nahrungsnetz, Kohlenstoff- und Stickstoffkreislauf.", "Layering, succession, trophic levels, food web, carbon and nitrogen cycle."),
              simulations: ["nahrungsnetz", "stickstoffkreislauf"],
            },
            {
              code: "4.1.3.4",
              title: L("Einfluss des Menschen und Exkursion", "Human impact and field trip"),
              summary: L("Ökosystemmanagement, Treibhauseffekt, Arterfassung. Im erhöhten Niveau zusätzlich: Stadtökologie, hormonartige Stoffe, ökologischer Fußabdruck.", "Ecosystem management, greenhouse effect, species surveys. Advanced also: urban ecology, endocrine disruptors, footprint."),
            },
          ],
        },
        {
          code: "4.1.4",
          title: L("Inhaltsbereich Vielfalt des Lebens", "Content area: the diversity of life"),
          summary: L("Molekulargenetik, Immunbiologie und Evolution.", "Molecular genetics, immunology and evolution."),
          parts: [
            {
              code: "4.1.4.1",
              title: L("Molekulargenetische Grundlagen des Lebens", "Molecular genetic basis of life"),
              summary: L("DNA, Replikation, Zellzyklus, Meiose, Proteinbiosynthese, Mutation, Beratung und Gentherapie. Im erhöhten Niveau zusätzlich: Genregulation, Krebs, Gentechnik, PCR.", "DNA, replication, cell cycle, meiosis, protein synthesis, mutation, counselling and gene therapy. Advanced also: gene regulation, cancer, genetic engineering, PCR."),
              simulations: ["dna-replikation", "mitose", "meiose", "proteinbiosynthese", "mendel", "genregulation", "gentechnik"],
            },
            {
              code: "4.1.4.2",
              title: L("Immunbiologie (eA)", "Immunology (advanced)"),
              summary: L("Nur erhöhtes Niveau: Abwehr, Antikörper, Immunisierung, mRNA-Impfstoffe, Antibiotika, Allergie, Transplantation.", "Advanced only: defences, antibodies, immunisation, mRNA vaccines, antibiotics, allergy, transplantation."),
              simulations: ["immunsystem"],
            },
            {
              code: "4.1.4.3",
              title: L("Entwicklung des Lebens", "Development of life"),
              summary: L("Synthetische Evolutionstheorie, Belege, Stammbäume, Endosymbiose, Abgrenzung zu anderen Vorstellungen. Im erhöhten Niveau zusätzlich: Entstehung des Lebens, Verhalten, Evolution des Menschen.", "Synthetic theory, evidence, trees, endosymbiosis, other views. Advanced also: origin of life, behaviour, human evolution."),
              simulations: ["selektion", "artbildung", "verwandtschaft", "verhalten", "entstehung-leben"],
            },
          ],
        },
      ],
    },
  ],
};
