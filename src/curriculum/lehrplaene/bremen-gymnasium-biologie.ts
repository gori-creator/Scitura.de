import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Bremen (Bildungsplan).
 * Aufbereitung: docs/lehrplaene/bremen-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const bremenGymnasiumBiologie: StateCurriculum = {
  id: "bremen-gymnasium-biologie",
  subject: "biologie",
  slug: L("bremen-gymnasium", "bremen-gymnasium"),
  state: L("Bremen", "Bremen"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Bildungsplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.bildung.bremen.de",
      note: L("Biologie ist in 5/6 Teil des Verbundfachs Naturwissenschaft; erfasst sind nur die mit „(Biologie)“ gekennzeichneten Standards. Die Codes sind die Nummern der Standards im Plan, Unterbereiche eigene Gliederung.", "In grades 5/6 biology is part of the integrated science subject; only the standards marked “(Biologie)” are listed. Codes are the standard numbers of the curriculum, sub-units are our own breakdown."),
      units: [
        {
          code: "1",
          title: L("Pflanzen und Tiere in ihrem Lebensraum kennen lernen", "Getting to know plants and animals in their habitat"),
          summary: L("Vielfalt, Angepasstheit und Entwicklung von Lebewesen.", "Diversity, adaptation and development of living things."),
          parts: [
            {
              code: "1.1",
              title: L("Vielfalt ordnen", "Classifying diversity"),
              summary: L("Bedingungen für das Vorkommen von Lebewesen benennen und die Vielfalt ordnen.", "Naming the conditions under which living things occur and putting their diversity in order."),
              simulations: ["bestimmen"],
            },
            {
              code: "1.2",
              title: L("Angepasstheit und Überwinterung", "Adaptation and overwintering"),
              summary: L("Körperbau, Lebensraum und Lebensweise im Zusammenhang; Winterschlaf, Winterruhe, Winterstarre, Wanderungen und Versuche zur Wärmeisolation.", "Linking body structure, habitat and way of life; hibernation, winter rest, torpor, migration and experiments on heat insulation."),
              simulations: ["angepasstheit"],
            },
            {
              code: "1.3",
              title: L("Blütenpflanze, Keimung und Wachstum", "Flowering plant, germination and growth"),
              summary: L("Teile einer Blütenpflanze und ihre Aufgaben; Versuche zu Keimung und Wachstum.", "Parts of a flowering plant and their functions; experiments on germination and growth."),
              simulations: ["bluetenpflanzen", "pflanzenorgane"],
            },
          ],
        },
        {
          code: "2.1",
          title: L("Gesund bleiben", "Staying healthy"),
          summary: L("Bewegung, Hören und Ernährung.", "Movement, hearing and nutrition."),
          parts: [
            {
              code: "2.1.1",
              title: L("Knochen, Gelenke und Muskeln", "Bones, joints and muscles"),
              summary: L("Zusammenspiel des Bewegungsapparats erklären und modellieren.", "Explaining and modelling how the locomotor system works together."),
              simulations: ["bewegung", "skelett"],
            },
            {
              code: "2.1.2",
              title: L("Ohr", "The ear"),
              summary: L("Bau des Ohrs und Aufgaben seiner Teile.", "Structure of the ear and the functions of its parts."),
              simulations: ["ohr"],
            },
            {
              code: "2.1.3",
              title: L("Verdauungsorgane und Ernährung", "Digestive organs and nutrition"),
              summary: L("Lage und Aufgaben ausgewählter Verdauungsorgane; Mahlzeiten beurteilen.", "Position and functions of selected digestive organs; assessing meals."),
              simulations: ["verdauung", "ernaehrung"],
            },
          ],
        },
        {
          code: "7",
          title: L("Erwachsen werden", "Growing up"),
          summary: L("Beziehungen, Pubertät und Fortpflanzung.", "Relationships, puberty and reproduction."),
          parts: [
            {
              code: "7.1",
              title: L("Pubertät, Geschlechtsorgane und Identität", "Puberty, reproductive organs and identity"),
              summary: L("Körperliche Veränderungen, Bau der Geschlechtsorgane, Körperpflege, geschlechtliche Vielfalt, Rollenbilder, Medien und Schutz vor Übergriffen.", "Bodily changes, structure of the reproductive organs, personal hygiene, gender diversity, role models, media and protection against abuse."),
              simulations: ["zyklus"],
            },
            {
              code: "7.2",
              title: L("Schwangerschaft und Geburt", "Pregnancy and birth"),
              summary: L("Verlauf der Schwangerschaft bis zur Geburt.", "The course of pregnancy up to birth."),
              simulations: ["zyklus"],
            },
            {
              code: "7.3",
              title: L("Verhütung", "Contraception"),
              summary: L("Verhütungsmittel als Schutz vor ungewollter Schwangerschaft und Infektionen.", "Contraceptives as protection against unwanted pregnancy and infections."),
              simulations: ["zyklus"],
            },
          ],
        },
      ],
    },
    {
      grade: 7,
      toGrade: 9,
      sourceUrl: "https://www.bildung.bremen.de",
      note: L("Zwölf verbindliche Rahmenthemen in festgelegter Reihenfolge, ohne Zuordnung zu einzelnen Jahrgängen. Codes = Nummern der Rahmenthemen bzw. Abschnitte; wo der Plan keine Unternummern hat, ist die Gliederung eigen.", "Twelve compulsory themes in a fixed order, not assigned to individual grades. Codes are the theme and section numbers; where the curriculum has no sub-numbers the breakdown is our own."),
      units: [
        {
          code: "1",
          title: L("Lebewesen bestehen aus Zellen", "Living things consist of cells"),
          summary: L("Kennzeichen des Lebendigen und Zellbau.", "Signs of life and cell structure."),
          parts: [
            {
              code: "1.1",
              title: L("Kennzeichen des Lebendigen", "Signs of life"),
              summary: L("Kennzeichen und Organisationsebenen des Lebendigen; Tiere, Pflanzen und Pilze vergleichen.", "Signs of life and levels of organisation; comparing animals, plants and fungi."),
              simulations: ["kennzeichen-lebendiges"],
            },
            {
              code: "1.2",
              title: L("Zellbau", "Cell structure"),
              summary: L("Pro- und Eukaryotenzellen, Tier- und Pflanzenzellen, Organellen; Einzeller und Zellen mikroskopieren und zeichnen.", "Prokaryotic and eukaryotic cells, animal and plant cells, organelles; viewing and drawing single-celled organisms and cells."),
              simulations: ["zelle-mikroskop", "einzeller"],
            },
          ],
        },
        {
          code: "2",
          title: L("Von der Kenntnis der Arten zum Verständnis von Ökosystemen", "From knowing species to understanding ecosystems"),
          summary: L("Arten, Stoffwechsel und Beziehungen im Ökosystem.", "Species, metabolism and relationships in ecosystems."),
          parts: [
            {
              code: "2.1",
              title: L("Artenkenntnis und Biodiversität", "Species knowledge and biodiversity"),
              summary: L("Wirbellose, Wirbeltiere und Blütenpflanzen vergleichen; Aufbau eines Bestimmungsschlüssels.", "Comparing invertebrates, vertebrates and flowering plants; how an identification key is built."),
              simulations: ["biodiversitaet", "bestimmen", "wirbellose"],
            },
            {
              code: "2.2",
              title: L("Auf- und abbauender Stoffwechsel", "Anabolism and catabolism"),
              summary: L("Laubblatt, Stofftransport, Fotosynthese und Zellatmung als Wortgleichungen; Umweltfaktoren im Versuch.", "Foliage leaf, transport, photosynthesis and respiration as word equations; experiments on environmental factors."),
              simulations: ["fotosynthese-faktoren", "zellatmung", "pflanzenorgane"],
            },
            {
              code: "2.3",
              title: L("Wechselbeziehungen und Energiefluss", "Interactions and energy flow"),
              summary: L("Biotop, Biozönose und abiotische Faktoren, Trophieebenen, Nahrungsnetze, Biomassepyramide und Biodiversität.", "Biotope, biocoenosis and abiotic factors, trophic levels, food webs, biomass pyramid and biodiversity."),
              simulations: ["nahrungsnetz", "oekologische-nische", "biodiversitaet"],
            },
          ],
        },
        {
          code: "3",
          title: L("Der Einfluss des Menschen auf Lebensräume", "Human influence on habitats"),
          summary: L("Naturschutz und Klima.", "Nature conservation and climate."),
          parts: [
            {
              code: "3.1",
              title: L("Naturschutz", "Nature conservation"),
              summary: L("Folgen menschlicher Eingriffe, Schutzgebiete und Ausbau erneuerbarer Energien bewerten.", "Assessing the effects of human intervention, protected areas and the expansion of renewable energy."),
              simulations: ["biodiversitaet"],
            },
            {
              code: "3.2",
              title: L("Klimawandel", "Climate change"),
              summary: L("Kohlenstoffkreislauf und Treibhauseffekt, Folgen für Arten und eigene Handlungsmöglichkeiten.", "Carbon cycle and greenhouse effect, consequences for species and personal options for action."),
              simulations: ["klimawandel-lebewesen"],
            },
          ],
        },
        {
          code: "4",
          title: L("Leben in der Atmosphäre", "Life in the atmosphere"),
          summary: L("Atmungsorgane, Bauch- und Brustatmung, Gasaustausch und Folgen des Rauchens.", "Respiratory organs, abdominal and chest breathing, gas exchange and the effects of smoking."),
          simulations: ["atmung"],
        },
        {
          code: "5",
          title: L("Wahrnehmung und Verarbeitung", "Perception and processing"),
          summary: L("Sehen und Nervensystem.", "Vision and nervous system."),
          parts: [
            {
              code: "5.1",
              title: L("Das Auge", "The eye"),
              summary: L("Bau des Auges und Entstehung des Seheindrucks.", "Structure of the eye and how we see."),
              simulations: ["auge"],
            },
            {
              code: "5.2",
              title: L("Das Nervensystem", "The nervous system"),
              summary: L("Zentrales und peripheres Nervensystem, Reiz-Reaktions-Schema, Nervenzelle.", "Central and peripheral nervous system, stimulus-response scheme, nerve cell."),
              simulations: ["gehirn-lernen"],
            },
            {
              code: "5.3",
              title: L("Sucht", "Addiction"),
              summary: L("Entstehung von Sucht, stoffgebundene und stoffungebundene Süchte, Beratung.", "How addiction develops, substance and behavioural addictions, advice services."),
              simulations: ["sucht"],
            },
          ],
        },
        {
          code: "6",
          title: L("Herzkreislaufsystem und Immunität", "Circulatory system and immunity"),
          summary: L("Blut, Herz und Abwehr.", "Blood, heart and defence."),
          parts: [
            {
              code: "6.1",
              title: L("Blut und Herz", "Blood and heart"),
              summary: L("Blutbestandteile, AB0-Blutgruppen, Herz und Kreislauf, Pulsmessungen, Blut- und Organspende.", "Blood components, ABO blood groups, heart and circulation, pulse measurements, blood and organ donation."),
              simulations: ["herz-kreislauf", "blut"],
            },
            {
              code: "6.2",
              title: L("Grundlagen der Immunität", "Basics of immunity"),
              summary: L("Barrieren, Übertragungswege, Bakterien und Viren, Immunreaktion, Impfung und Antibiotika.", "Barriers, routes of transmission, bacteria and viruses, immune response, vaccination and antibiotics."),
              simulations: ["immunsystem", "bakterien-viren"],
            },
          ],
        },
        {
          code: "7",
          title: L("Ernährung und Verdauung", "Nutrition and digestion"),
          summary: L("Nahrung und ihre Verarbeitung.", "Food and how it is processed."),
          parts: [
            {
              code: "7.1",
              title: L("Nährstoffe und gesunde Ernährung", "Nutrients and healthy eating"),
              summary: L("Makromoleküle, Energiegehalt, Nachweise, Diäten, ernährungsbedingte Krankheiten und Nachhaltigkeit.", "Macromolecules, energy content, tests, diets, diet-related diseases and sustainability."),
              simulations: ["ernaehrung"],
            },
            {
              code: "7.2",
              title: L("Verdauung und Enzyme", "Digestion and enzymes"),
              summary: L("Bau des Verdauungssystems; Enzyme als Biokatalysatoren nach dem Schlüssel-Schloss-Prinzip.", "Structure of the digestive system; enzymes as biocatalysts following the lock-and-key principle."),
              simulations: ["verdauung"],
            },
          ],
        },
        {
          code: "8",
          title: L("Entwicklung, Vielfalt und Verantwortung", "Development, diversity and responsibility"),
          summary: L("Sexualität, Hormone und Verhütung.", "Sexuality, hormones and contraception."),
          parts: [
            {
              code: "8.1",
              title: L("Sexualität und Identität", "Sexuality and identity"),
              summary: L("Pubertät, sexuelle Orientierung, geschlechtliche Identität und Geschlechtsorgane.", "Puberty, sexual orientation, gender identity and reproductive organs."),
              simulations: ["zyklus"],
            },
            {
              code: "8.2",
              title: L("Hormonsystem", "Hormone system"),
              summary: L("Hormone als Botenstoffe, Sexualhormone und Steuerung des Menstruationszyklus, Umwelteinflüsse.", "Hormones as messengers, sex hormones and control of the menstrual cycle, environmental influences."),
              simulations: ["zyklus"],
            },
            {
              code: "8.3",
              title: L("Verhütung und Verantwortung", "Contraception and responsibility"),
              summary: L("Verhütungsmethoden, sexuell übertragbare Krankheiten, Schwangerschaft und Schwangerschaftsabbruch.", "Contraceptive methods, sexually transmitted diseases, pregnancy and abortion."),
              simulations: ["zyklus"],
            },
          ],
        },
        {
          code: "9",
          title: L("Vom Molekül zur Vielfalt des Lebens", "From molecule to the diversity of life"),
          summary: L("Genetik.", "Genetics."),
          parts: [
            {
              code: "9.1",
              title: L("Molekulare Genetik", "Molecular genetics"),
              summary: L("DNA und Chromosomen, Genotyp und Phänotyp, Mitose im Zellzyklus.", "DNA and chromosomes, genotype and phenotype, mitosis in the cell cycle."),
              simulations: ["mitose"],
            },
            {
              code: "9.2",
              title: L("Genetische Variabilität", "Genetic variation"),
              summary: L("Meiose, Karyogramme, Genom- und Genmutationen, Umwelteinfluss auf Gene.", "Meiosis, karyograms, genome and gene mutations, environmental influence on genes."),
              simulations: ["meiose"],
            },
            {
              code: "9.3",
              title: L("Klassische Genetik", "Classical genetics"),
              summary: L("Mendelsche Regeln, Kreuzungsschemata und Stammbaumanalyse.", "Mendel's laws, crossing diagrams and pedigree analysis."),
              simulations: ["mendel", "humangenetik"],
            },
          ],
        },
        {
          code: "10",
          title: L("Entwicklung des Lebens auf der Erde", "Development of life on Earth"),
          summary: L("Entstehung des Lebens, Erdzeitalter, Fossilbildung und Altersbestimmung.", "Origin of life, geological eras, fossil formation and dating methods."),
          simulations: ["fossilien"],
        },
        {
          code: "11",
          title: L("Verwandtschaft und evolutive Veränderung von Lebewesen", "Relationships and evolutionary change of organisms"),
          summary: L("Belege, Theorien und Artbildung.", "Evidence, theories and speciation."),
          parts: [
            {
              code: "11.1",
              title: L("Belege und Stammbäume", "Evidence and phylogenetic trees"),
              summary: L("Fossilien, Homologie und Analogie, Mosaikformen, Stammbäume der Wirbeltiere, Landgang.", "Fossils, homology and analogy, mosaic forms, vertebrate phylogeny, the move onto land."),
              simulations: ["verwandtschaft", "fossilien"],
            },
            {
              code: "11.2",
              title: L("Theorien, Evolutionsfaktoren und Artbildung", "Theories, evolutionary factors and speciation"),
              summary: L("Lamarck und Darwin, Artbegriffe, Evolutionsfaktoren, allopatrische Artbildung und Koevolution.", "Lamarck and Darwin, species concepts, evolutionary factors, allopatric speciation and coevolution."),
              simulations: ["selektion", "artbildung"],
            },
          ],
        },
        {
          code: "12",
          title: L("Stammesgeschichte des Menschen", "Human phylogeny"),
          summary: L("Vorkommen und Ausbreitung der Hominiden, Entwicklung zum Homo sapiens, Neandertaler und kulturelle Evolution.", "Occurrence and spread of hominids, development towards Homo sapiens, Neanderthals and cultural evolution."),
          simulations: ["evolution-mensch"],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.bildung.bremen.de",
      note: L("Einführungsphase (Jahrgang 10) mit dem Inhaltsbereich „Bau und Leistung von Zellen“. Codes EF, EF.1 usw. sind eigene Codes.", "Introductory phase (grade 10) with the content area “Structure and functions of cells”. Codes EF, EF.1 etc. are our own."),
      units: [
        {
          code: "EF",
          title: L("Bau und Leistung von Zellen", "Structure and functions of cells"),
          summary: L("Zellbiologie, Stoffwechsel und Genetik in der Einführungsphase.", "Cell biology, metabolism and genetics in the introductory phase."),
          parts: [
            {
              code: "EF.1",
              title: L("Cytologische Grundlagen", "Basics of cytology"),
              summary: L("Organisationsebenen, mikroskopische Präparate, elektronenmikroskopischer Zellbau, Differenzierung, Pro- und Eukaryoten.", "Levels of organisation, microscope slides, cell ultrastructure, differentiation, prokaryotes and eukaryotes."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "EF.2",
              title: L("Makromoleküle", "Macromolecules"),
              summary: L("Aufbau von Kohlenhydraten, Lipiden und Proteinen, Nachweise und Bedeutung für die Zelle.", "Structure of carbohydrates, lipids and proteins, tests and their importance for the cell."),
            },
            {
              code: "EF.3",
              title: L("Biomembran und Stofftransport", "Biomembrane and transport"),
              summary: L("Kompartimentierung, Membranmodelle, Transportarten, Plasmolyse, ATP.", "Compartments, membrane models, types of transport, plasmolysis, ATP."),
              simulations: ["osmose", "biomembran"],
            },
            {
              code: "EF.4",
              title: L("Enzyme", "Enzymes"),
              summary: L("Enzyme als Biokatalysatoren, Einflussfaktoren, Hemmung und Regulation.", "Enzymes as biocatalysts, influencing factors, inhibition and regulation."),
              simulations: ["enzyme"],
            },
            {
              code: "EF.5",
              title: L("Fotosynthese und Zellatmung", "Photosynthesis and respiration"),
              summary: L("Feinbau von Chloroplast und Mitochondrium, abiotische Einflüsse, Stoff- und Energiebilanzen.", "Fine structure of chloroplast and mitochondrion, abiotic influences, material and energy balances."),
              simulations: ["fotosynthese-faktoren", "zellatmung"],
            },
            {
              code: "EF.6",
              title: L("DNA, Zellteilung und Vererbung", "DNA, cell division and inheritance"),
              summary: L("Zellkern, DNA und Replikation, Mitose, Meiose mit Chromosomenfehlern, Mendelsche Regeln.", "Nucleus, DNA and replication, mitosis, meiosis with chromosome errors, Mendel's laws."),
              simulations: ["dna-replikation", "mitose", "meiose", "mendel"],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.bildung.bremen.de",
      note: L("Vier Themenblöcke der Qualifikationsphase; ihre Aufteilung ist laut Plan eine Anregung, darum keine Zuordnung zu 11 oder 12. Codes Q1–Q4 sind eigene Codes und keine Kurshalbjahre. Grund- und Leistungskurs in einem Eintrag; „Leistungskurs“ entspricht dem erhöhten Anforderungsniveau.", "Four topic blocks of the qualification phase; the curriculum offers this division as a suggestion, so nothing is assigned to grade 11 or 12. Codes Q1–Q4 are our own and not half-years. Basic and advanced course in one entry; “advanced course” means the higher level of requirement."),
      units: [
        {
          code: "Q1",
          title: L("Stoffwechsel I und Informationsverarbeitung in Lebewesen", "Metabolism I and information processing in organisms"),
          summary: L("Energiestoffwechsel und Nervensystem.", "Energy metabolism and nervous system."),
          parts: [
            {
              code: "Q1.1",
              title: L("Redoxreaktionen, ATP-Bildung und Zellatmung", "Redox reactions, ATP synthesis and respiration"),
              summary: L("Chemiosmose, Elektronentransportkette, Teilschritte und Bilanz der Zellatmung. Im Leistungskurs zusätzlich: Modell der Atmungskette, Gärungen.", "Chemiosmosis, electron transport chain, stages and balance of respiration. Advanced course additionally: model of the respiratory chain, fermentation."),
              simulations: ["zellatmung"],
            },
            {
              code: "Q1.2",
              title: L("Nervenzellen und Potenziale", "Nerve cells and potentials"),
              summary: L("Ruhe- und Aktionspotenzial, Ionenkanäle, Erregungsleitung und Potenzialmessung.", "Resting and action potential, ion channels, conduction and measuring potentials."),
              simulations: ["aktionspotenzial"],
            },
            {
              code: "Q1.3",
              title: L("Synapsen", "Synapses"),
              summary: L("Erregende und neuromuskuläre Synapse, Wirkung von Stoffen und Giften. Im Leistungskurs zusätzlich: hemmende Synapse und Verrechnung.", "Excitatory and neuromuscular synapse, effects of substances and toxins. Advanced course additionally: inhibitory synapse and integration."),
              simulations: ["synapse"],
            },
            {
              code: "Q1.4",
              title: L("Sinne, Lernen und Hormone (Leistungskurs)", "Senses, learning and hormones (advanced course)"),
              summary: L("Nur im Leistungskurs: Sinneszellen und Rezeptorpotenzial, neuronale Plastizität, Störungen, Hormonwirkung und Tracer-Methode.", "Advanced course only: sensory cells and receptor potential, neuronal plasticity, disorders, hormone action and the tracer method."),
              simulations: ["blutzucker", "gehirn-lernen", "stress-hormone", "lichtsinneszelle"],
            },
          ],
        },
        {
          code: "Q2",
          title: L("Stoffwechsel II und Lebewesen in ihrer Umwelt", "Metabolism II and organisms in their environment"),
          summary: L("Ökologie und Fotosynthese.", "Ecology and photosynthesis."),
          parts: [
            {
              code: "Q2.1",
              title: L("Abiotische Faktoren", "Abiotic factors"),
              summary: L("Biotop und Biozönose, Toleranzkurven und ökologische Potenz.", "Biotope and biocoenosis, tolerance curves and ecological potency."),
              simulations: ["oekologische-nische"],
            },
            {
              code: "Q2.2",
              title: L("Fotosynthese", "Photosynthesis"),
              summary: L("Blattaufbau, Absorptions- und Wirkungsspektrum, Chromatografie, Licht- und Calvin-Reaktionen. Im Leistungskurs zusätzlich: energetisches Modell der Lichtreaktionen, C4-Pflanzen.", "Leaf structure, absorption and action spectrum, chromatography, light reactions and Calvin cycle. Advanced course additionally: energy model of the light reactions, C4 plants."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "Q2.3",
              title: L("Beziehungen zwischen Arten und Populationen", "Relationships between species and populations"),
              summary: L("Konkurrenz, Parasitismus, Symbiose, Räuber und Beute, ökologische Nische, Populationswachstum. Im Leistungskurs zusätzlich: r- und K-Strategien.", "Competition, parasitism, symbiosis, predator and prey, ecological niche, population growth. Advanced course additionally: r and K strategies."),
              simulations: ["raeuber-beute", "oekologische-nische", "populationswachstum"],
            },
            {
              code: "Q2.4",
              title: L("Stoffkreisläufe und Freilandarbeit", "Material cycles and fieldwork"),
              summary: L("Kohlenstoffkreislauf, Energiefluss, Nahrungsnetz und Arterfassung. Im Leistungskurs zusätzlich: Stickstoffkreislauf, quantitative Erfassung.", "Carbon cycle, energy flow, food web and species surveys. Advanced course additionally: nitrogen cycle, quantitative surveys."),
              simulations: ["nahrungsnetz", "stickstoffkreislauf"],
            },
            {
              code: "Q2.5",
              title: L("Eingriffe des Menschen und Nachhaltigkeit", "Human impact and sustainability"),
              summary: L("Treibhauseffekt, Ökosystemmanagement und Biodiversität. Im Leistungskurs zusätzlich: hormonartig wirkende Stoffe, ökologischer Fußabdruck.", "Greenhouse effect, ecosystem management and biodiversity. Advanced course additionally: hormone-like substances, ecological footprint."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
        {
          code: "Q3",
          title: L("Molekulargenetische Grundlagen des Lebens", "Molecular genetic basis of life"),
          summary: L("Erbinformation, Regulation und Anwendungen.", "Genetic information, regulation and applications."),
          parts: [
            {
              code: "Q3.1",
              title: L("DNA und Replikation", "DNA and replication"),
              summary: L("Bau von DNA und RNA, semikonservative Replikation und klassische Experimente dazu.", "Structure of DNA and RNA, semiconservative replication and the classic experiments."),
              simulations: ["dna-replikation"],
            },
            {
              code: "Q3.2",
              title: L("Proteinbiosynthese und Genmutationen", "Protein synthesis and gene mutations"),
              summary: L("Transkription und Translation bei Pro- und Eukaryoten, Genwirkkette, Mutationstypen.", "Transcription and translation in prokaryotes and eukaryotes, gene-action chain, types of mutation."),
              simulations: ["proteinbiosynthese"],
            },
            {
              code: "Q3.3",
              title: L("Genregulation, Epigenetik und Krebs", "Gene regulation, epigenetics and cancer"),
              summary: L("Transkriptionsfaktoren und Methylierung bei Eukaryoten. Im Leistungskurs zusätzlich: Histonmodifikation, Krebsgene, RNA-Interferenz.", "Transcription factors and methylation in eukaryotes. Advanced course additionally: histone modification, cancer genes, RNA interference."),
              simulations: ["genregulation", "epigenetik"],
            },
            {
              code: "Q3.4",
              title: L("Genetik menschlicher Erkrankungen", "Genetics of human diseases"),
              summary: L("Stammbäume, Gentests, Beratung, vorgeburtliche Diagnostik und Gentherapie.", "Pedigrees, genetic tests, counselling, prenatal diagnosis and gene therapy."),
              simulations: ["humangenetik"],
            },
            {
              code: "Q3.5",
              title: L("Gentechnik (Leistungskurs)", "Genetic engineering (advanced course)"),
              summary: L("Nur im Leistungskurs: PCR und Gelelektrophorese, Veränderung und Einbau von DNA, transgene Organismen.", "Advanced course only: PCR and gel electrophoresis, modifying and inserting DNA, transgenic organisms."),
              simulations: ["gentechnik", "gentechnik-nutzen"],
            },
          ],
        },
        {
          code: "Q4",
          title: L("Evolutive Entstehung und Entwicklung der Vielfalt des Lebens", "Evolutionary origin and development of the diversity of life"),
          summary: L("Evolution.", "Evolution."),
          parts: [
            {
              code: "Q4.1",
              title: L("Stammbäume und Belege", "Phylogenetic trees and evidence"),
              summary: L("Ursprüngliche und abgeleitete Merkmale, molekularbiologische Homologien.", "Ancestral and derived characters, molecular homologies."),
              simulations: ["verwandtschaft"],
            },
            {
              code: "Q4.2",
              title: L("Evolutionsfaktoren und Artbildung", "Evolutionary factors and speciation"),
              summary: L("Mutation, Rekombination, Selektion, Isolation, Drift, Artbegriff, Artbildung und Koevolution; synthetische Theorie.", "Mutation, recombination, selection, isolation, drift, species concept, speciation and coevolution; modern synthesis."),
              simulations: ["selektion", "artbildung"],
            },
            {
              code: "Q4.3",
              title: L("Verhalten, Fitness und Primaten", "Behaviour, fitness and primates"),
              summary: L("Anpassungswert von Verhalten und Kosten-Nutzen-Analyse. Im Leistungskurs zusätzlich: Sozialverhalten der Primaten.", "Adaptive value of behaviour and cost-benefit analysis. Advanced course additionally: social behaviour of primates."),
              simulations: ["verhalten"],
            },
            {
              code: "Q4.4",
              title: L("Evolution des Menschen (Leistungskurs)", "Human evolution (advanced course)"),
              summary: L("Nur im Leistungskurs: Fossilgeschichte, Ausbreitung des Homo sapiens und kulturelle Evolution.", "Advanced course only: fossil record, spread of Homo sapiens and cultural evolution."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
      ],
    },
  ],
};
