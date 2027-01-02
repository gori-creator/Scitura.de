import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Mecklenburg-Vorpommern (Rahmenplan).
 * Aufbereitung: docs/lehrplaene/mecklenburg-vorpommern-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const mecklenburgVorpommernGymnasiumBiologie: StateCurriculum = {
  id: "mecklenburg-vorpommern-gymnasium-biologie",
  subject: "biologie",
  slug: L("mecklenburg-vorpommern-gymnasium", "mecklenburg-western-pomerania-gymnasium"),
  state: L("Mecklenburg-Vorpommern", "Mecklenburg-Western Pomerania"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Rahmenplan",
  grades: [
    {
      grade: 5,
      sourceUrl: "https://www.bildung-mv.de/",
      note: L("Rahmenplan Biologie der Orientierungsstufe (Jahrgangsstufen 5 und 6). Die Nummern der Themen sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.", "Biology framework curriculum of the orientation stage (grades 5 and 6). Topic numbering is ours. Draft, please check against the curriculum."),
      units: [
        {
          code: "5.1",
          title: L("Lebendes und Nichtlebendes", "Living and non-living things"),
          summary: L("Lebewesen von Unbelebtem unterscheiden, Merkmale des Lebens und Überblick über Wirbeltiere in ihren Lebensräumen (ca. 5 Std.).", "Telling living from non-living things, features of life and an overview of vertebrates in their habitats (approx. 5 lessons)."),
          simulations: ["wirbeltiere", "kennzeichen-lebendiges"],
        },
        {
          code: "5.2",
          title: L("Wirbeltierklasse Fische", "Vertebrate class: fish"),
          summary: L("Körperbau, Anpassungen an das Wasserleben, Kiemenatmung, Ernährung, Fortpflanzung und Schutz der Gewässer (ca. 8 Std.).", "Body structure, adaptations to life in water, gill breathing, feeding, reproduction and protecting waters (approx. 8 lessons)."),
          simulations: ["wirbeltiere"],
        },
        {
          code: "5.3",
          title: L("Wirbeltierklasse Lurche", "Vertebrate class: amphibians"),
          summary: L("Schwanz- und Froschlurche, Atmung, Wechselwärme, Metamorphose und Schutz (ca. 7 Std.).", "Newts and frogs, breathing, being cold-blooded, metamorphosis and conservation (approx. 7 lessons)."),
          simulations: ["wirbeltiere"],
        },
        {
          code: "5.4",
          title: L("Wirbeltierklasse Kriechtiere", "Vertebrate class: reptiles"),
          summary: L("Anpassungen an das Landleben, Lunge, innere Befruchtung, Eiablage, Überwinterung und Naturschutz (ca. 7 Std.).", "Adaptations to life on land, lungs, internal fertilisation, egg laying, overwintering and conservation (approx. 7 lessons)."),
          simulations: ["wirbeltiere", "angepasstheit"],
        },
        {
          code: "5.5",
          title: L("Wirbeltierklasse Vögel", "Vertebrate class: birds"),
          summary: L("Körperbau und Fliegen, Gefieder, Vogellunge, Gleichwärme, Ei, Brutpflege, Vogelzug und Haltung (ca. 11 Std.).", "Body structure and flight, plumage, bird lung, being warm-blooded, egg, brood care, migration and husbandry (approx. 11 lessons)."),
          simulations: ["wirbeltiere", "vogelflug"],
        },
        {
          code: "5.6",
          title: L("Wirbeltierklasse Säugetiere und der Mensch", "Vertebrate class: mammals and humans"),
          summary: L("Säugetiere im Überblick und der Mensch als Säugetier (ca. 22 Std.).", "Overview of mammals and humans as mammals (approx. 22 lessons)."),
          parts: [
            {
              code: "5.6.1",
              title: L("Säugetiere und Haustiere", "Mammals and pets"),
              summary: L("Gemeinsame Merkmale und Vielfalt der Säugetiere, Gebisstypen, artgerechte Haustierhaltung.", "Shared features and diversity of mammals, types of teeth, keeping pets appropriately."),
              simulations: ["wirbeltiere", "haustiere"],
            },
            {
              code: "5.6.2",
              title: L("Atmung der Säugetiere", "Breathing in mammals"),
              summary: L("Bau der Lunge, Oberflächenvergrößerung und Gasaustausch.", "Structure of the lungs, increased surface area and gas exchange."),
              simulations: ["atmung"],
            },
            {
              code: "5.6.3",
              title: L("Ernährung und Verdauung des Menschen", "Human nutrition and digestion"),
              summary: L("Nährstoffe und ihr Nachweis, Weg der Nahrung durch den Verdauungstrakt, gesunde Lebensweise.", "Nutrients and how to test for them, the path of food through the digestive tract, healthy living."),
              simulations: ["verdauung", "ernaehrung"],
            },
            {
              code: "5.6.4",
              title: L("Pubertät und Sexualität", "Puberty and sexuality"),
              summary: L("Geschlechtsorgane, Menstruation, Schwangerschaft, Verhütung und Körperhygiene; Fortpflanzung bei Säugetieren.", "Sex organs, menstruation, pregnancy, contraception and hygiene; reproduction in mammals."),
              simulations: ["zyklus"],
            },
          ],
        },
      ],
    },
    {
      grade: 6,
      sourceUrl: "https://www.bildung-mv.de/",
      units: [
        {
          code: "6.1",
          title: L("Samenpflanzen", "Seed plants"),
          summary: L("Bau, Vielfalt und Fortpflanzung der Samenpflanzen (ca. 20 Std.).", "Structure, diversity and reproduction of seed plants (approx. 20 lessons)."),
          parts: [
            {
              code: "6.1.1",
              title: L("Bau der Sprosspflanze", "Structure of flowering plants"),
              summary: L("Wurzel, Sprossachse, Laubblatt und Blüte mit ihren Aufgaben.", "Root, stem, leaf and flower and their functions."),
              simulations: ["pflanzenorgane"],
            },
            {
              code: "6.1.2",
              title: L("Pflanzenfamilien", "Plant families"),
              summary: L("Merkmale wichtiger Familien, Nackt- und Bedecktsamer, Bestimmungsübungen, Nutzung und Züchtung.", "Features of important families, gymnosperms and angiosperms, identification, use and breeding."),
              simulations: ["bestimmen"],
            },
            {
              code: "6.1.3",
              title: L("Fortpflanzung und Verbreitung", "Reproduction and dispersal"),
              summary: L("Bestäubung, Befruchtung, Fruchtbildung, Fruchtverbreitung und Keimungsversuche.", "Pollination, fertilisation, fruit formation, dispersal and germination experiments."),
              simulations: ["bluetenpflanzen"],
            },
          ],
        },
        {
          code: "6.2",
          title: L("Lebensgemeinschaft Wald", "The forest community"),
          summary: L("Schichten des Waldes, Nahrungsketten und -netze, Bedeutung und Schutz der Wälder (ca. 6 Std.).", "Forest layers, food chains and webs, importance and protection of forests (approx. 6 lessons)."),
          parts: [
            {
              code: "6.2.1",
              title: L("Aufbau und Schutz des Waldes", "Structure and protection of forests"),
              summary: L("Waldarten, Stockwerke und ihre Bewohner, Monokultur und Waldumbau.", "Forest types, layers and their inhabitants, monocultures and forest conversion."),
              simulations: ["wald"],
            },
            {
              code: "6.2.2",
              title: L("Nahrungsbeziehungen", "Feeding relationships"),
              summary: L("Nahrungsketten und Nahrungsnetze im Wald.", "Food chains and food webs in the forest."),
              simulations: ["nahrungsnetz"],
            },
          ],
        },
        {
          code: "6.3",
          title: L("Zellen und Mikroskopie", "Cells and microscopy"),
          summary: L("Handhabung des Mikroskops, Präparate und Zeichnungen, Tier- und Pflanzenzellen, Ernährung und Vermehrung von Zellen (ca. 14 Std.).", "Using the microscope, slides and drawings, animal and plant cells, nutrition and division of cells (approx. 14 lessons)."),
          parts: [
            {
              code: "6.3.1",
              title: L("Mikroskop und Zellen", "Microscope and cells"),
              summary: L("Präparate herstellen und zeichnen, pflanzliche und tierische Zellen vergleichen.", "Preparing and drawing specimens, comparing plant and animal cells."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "6.3.2",
              title: L("Einzeller", "Single-celled organisms"),
              summary: L("Tierische und pflanzliche Einzeller, autotrophe und heterotrophe Lebensweise.", "Animal-like and plant-like single-celled organisms, autotrophic and heterotrophic lifestyles."),
              simulations: ["einzeller"],
            },
          ],
        },
        {
          code: "6.4",
          title: L("Wirbellose", "Invertebrates"),
          summary: L("Hohltiere, Gliedertiere und Plattwürmer (ca. 20 Std.).", "Cnidarians, segmented animals, arthropods and flatworms (approx. 20 lessons)."),
          parts: [
            {
              code: "6.4.1",
              title: L("Hohltiere", "Cnidarians and sponges"),
              summary: L("Polypen, Quallen, Korallen und Schwämme: Bau, Beutefang und Nervensystem.", "Polyps, jellyfish, corals and sponges: structure, catching prey and nervous system."),
            },
            {
              code: "6.4.2",
              title: L("Ringelwürmer", "Segmented worms"),
              summary: L("Bau, Lebensweise und ökologische Bedeutung des Regenwurms mit Versuchen.", "Structure, way of life and ecological role of the earthworm, with experiments."),
              simulations: ["wirbellose"],
            },
            {
              code: "6.4.3",
              title: L("Gliederfüßer und Insekten", "Arthropods and insects"),
              summary: L("Krebs-, Spinnentiere und Insekten, Honigbiene, Metamorphose und Insektenschutz.", "Crustaceans, arachnids and insects, the honeybee, metamorphosis and insect protection."),
              simulations: ["insekten", "wirbellose"],
            },
            {
              code: "6.4.4",
              title: L("Plattwürmer", "Flatworms"),
              summary: L("Parasitische Würmer wie der Schweinefinnenbandwurm und Hygienemaßnahmen.", "Parasitic worms such as the pork tapeworm and hygiene measures."),
              simulations: ["parasiten"],
            },
          ],
        },
      ],
    },
    {
      grade: 7,
      sourceUrl: "https://www.bildung-mv.de/",
      note: L("Rahmenplan Biologie Gymnasium 7–10, Fassung ab 2027. Daneben gibt es eine ältere, auslaufende Fassung, die hier nicht erfasst ist. Die Nummern der Themen sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.", "Biology framework curriculum for Gymnasium grades 7–10, edition from 2027. There is also an older edition being phased out, which is not listed here. Topic numbering is ours. Draft, please check against the curriculum."),
      units: [
        {
          code: "7.1",
          title: L("Lebewesen bestehen aus Zellen", "Living things are made of cells"),
          summary: L("Merkmale des Lebendigen, Systemebenen und eukaryotische Zellen (ca. 5 Std.).", "Features of life, levels of organisation and eukaryotic cells (approx. 5 lessons)."),
          parts: [
            {
              code: "7.1.1",
              title: L("Kennzeichen des Lebendigen", "Characteristics of life"),
              summary: L("Belebtes und Unbelebtes, Zusammenhang von Zelle, Gewebe, Organ und Organsystem.", "Living and non-living, links between cell, tissue, organ and organ system."),
              simulations: ["kennzeichen-lebendiges"],
            },
            {
              code: "7.1.2",
              title: L("Tier- und Pflanzenzelle", "Animal and plant cells"),
              summary: L("Zellbestandteile vergleichen und Zellen und Gewebe mikroskopieren.", "Comparing cell structures and examining cells and tissues under the microscope."),
              simulations: ["zelle-mikroskop"],
            },
          ],
        },
        {
          code: "7.2",
          title: L("Ernährung und Verdauung", "Nutrition and digestion"),
          summary: L("Nahrungsbestandteile und Nachweise, Enzymreaktionen, Verdauungsorgane, Resorption und Unverträglichkeiten (ca. 9 Std.).", "Components of food and tests, enzyme reactions, digestive organs, absorption and intolerances (approx. 9 lessons)."),
          simulations: ["verdauung"],
        },
        {
          code: "7.3",
          title: L("Herz-Kreislauf-System", "Cardiovascular system"),
          summary: L("Blut, Herz, Lunge, Kreislauf und Zellatmung (ca. 12 Std.).", "Blood, heart, lungs, circulation and cellular respiration (approx. 12 lessons)."),
          parts: [
            {
              code: "7.3.1",
              title: L("Blut", "Blood"),
              summary: L("Aufgaben der Blutbestandteile und AB0-Blutgruppen.", "Functions of blood components and ABO blood groups."),
              simulations: ["blut"],
            },
            {
              code: "7.3.2",
              title: L("Herz und Kreislauf", "Heart and circulation"),
              summary: L("Bau und Funktion des Herzens, Gesunderhaltung und Zusammenspiel mit Verdauung und Atmung.", "Structure and function of the heart, staying healthy and interaction with digestion and breathing."),
              simulations: ["herz-kreislauf"],
            },
            {
              code: "7.3.3",
              title: L("Lunge", "Lungs"),
              summary: L("Atembewegungen, Gasaustausch in den Alveolen, Folgen des Rauchens, Lungenmodell.", "Breathing movements, gas exchange in the alveoli, effects of smoking, lung model."),
              simulations: ["atmung"],
            },
            {
              code: "7.3.4",
              title: L("Zellatmung", "Cellular respiration"),
              summary: L("Energiebereitstellung in den Mitochondrien im Überblick, ATP.", "Overview of energy release in mitochondria, ATP."),
              simulations: ["zellatmung"],
            },
          ],
        },
        {
          code: "7.4",
          title: L("Grundlagenwissen der Ersten Hilfe", "Basic first aid"),
          summary: L("Prüfen, Rufen, Drücken, Wiederbelebung am Modell, stabile Seitenlage und Verbände (ca. 4 Std.).", "Check, call, compress, resuscitation on a manikin, recovery position and dressings (approx. 4 lessons)."),
        },
      ],
    },
    {
      grade: 8,
      sourceUrl: "https://www.bildung-mv.de/",
      units: [
        {
          code: "8.1",
          title: L("Sexualbildung", "Sex education"),
          summary: L("Sexualität, Entwicklung und Verhütung (ca. 10 Std.).", "Sexuality, development and contraception (approx. 10 lessons)."),
          parts: [
            {
              code: "8.1.1",
              title: L("Pubertät, Geschlechtsorgane und Zyklus", "Puberty, sex organs and cycle"),
              summary: L("Sexuelle Vielfalt, Geschlechtsorgane, hormonelle Steuerung und Menstruationszyklus.", "Sexual diversity, sex organs, hormonal control and the menstrual cycle."),
              simulations: ["zyklus"],
            },
            {
              code: "8.1.2",
              title: L("Befruchtung und Schwangerschaft", "Fertilisation and pregnancy"),
              summary: L("Befruchtung, Schwangerschaft, Geburt und Schwangerschaftsabbruch.", "Fertilisation, pregnancy, birth and abortion."),
              simulations: ["zyklus"],
            },
            {
              code: "8.1.3",
              title: L("Verhütung", "Contraception"),
              summary: L("Hormonelle und Barrieremethoden, Schutz vor Krankheiten.", "Hormonal and barrier methods, protection against diseases."),
              simulations: ["zyklus"],
            },
          ],
        },
        {
          code: "8.2",
          title: L("Mechanismen der Immunabwehr", "Mechanisms of immune defence"),
          summary: L("Infektionen, Abwehr, Bakterien, Viren, Impfung und Allergie (ca. 10 Std.).", "Infections, defence, bacteria, viruses, vaccination and allergy (approx. 10 lessons)."),
          parts: [
            {
              code: "8.2.1",
              title: L("Immunreaktion und Impfung", "Immune response and vaccination"),
              summary: L("Verlauf von Infektionen, unspezifische und spezifische Abwehr, aktive und passive Immunisierung.", "Course of infections, non-specific and specific defence, active and passive immunisation."),
              simulations: ["immunsystem"],
            },
            {
              code: "8.2.2",
              title: L("Bakterien und Viren", "Bacteria and viruses"),
              summary: L("Bau und Lebensweise von Bakterien, Antibiotika und Resistenzen, Bau und Vermehrung von Viren.", "Structure and life of bacteria, antibiotics and resistance, structure and replication of viruses."),
              simulations: ["bakterien-viren"],
            },
            {
              code: "8.2.3",
              title: L("Allergie", "Allergy"),
              summary: L("Ablauf allergischer Reaktionen, Umgang im Alltag und Notfallmaßnahmen.", "How allergic reactions happen, everyday management and emergency measures."),
              simulations: ["allergien"],
            },
          ],
        },
        {
          code: "8.3",
          title: L("Grundlagen der Neurobiologie und Sinnesorgane", "Basics of neurobiology and sense organs"),
          summary: L("Reize, Nervenzellen, Synapsen und ein Sinnesorgan (ca. 10 Std.).", "Stimuli, nerve cells, synapses and one sense organ (approx. 10 lessons)."),
          parts: [
            {
              code: "8.3.1",
              title: L("Nervenzellen und Erregungsübertragung", "Nerve cells and signal transmission"),
              summary: L("Reiz-Reaktions-Schema, Reflexe, Bau der Nervenzelle und chemische Synapse.", "Stimulus and response, reflexes, structure of the nerve cell and the chemical synapse."),
              simulations: ["synapse", "gehirn-lernen"],
            },
            {
              code: "8.3.2",
              title: L("Sinnesorgan nach Wahl", "A chosen sense organ"),
              summary: L("Auge, Nase, Ohr oder Haut: Bau, Funktion, Störungen und Schutz.", "Eye, nose, ear or skin: structure, function, disorders and protection."),
              simulations: ["auge", "ohr"],
            },
          ],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: "https://www.bildung-mv.de/",
      units: [
        {
          code: "9.1",
          title: L("Wechselbeziehungen zwischen Lebewesen und ihrer Umwelt", "Relationships between organisms and their environment"),
          summary: L("Ökosystemtypen, Untersuchung eines Ökosystems und Umweltfaktoren (ca. 13 Std.).", "Types of ecosystems, field study of an ecosystem and environmental factors (approx. 13 lessons)."),
          parts: [
            {
              code: "9.1.1",
              title: L("Vielfalt von Ökosystemen", "Diversity of ecosystems"),
              summary: L("Natürliche und vom Menschen geprägte Ökosysteme, Exkursion, Artenkenntnis und Datenerfassung.", "Natural and human-shaped ecosystems, field trip, species identification and data collection."),
              simulations: ["bestimmen", "gewaesser"],
            },
            {
              code: "9.1.2",
              title: L("Abiotische Umweltfaktoren", "Abiotic factors"),
              summary: L("Angepasstheiten an Licht und weitere Faktoren, Toleranzkurven.", "Adaptations to light and other factors, tolerance curves."),
              simulations: ["oekologische-nische"],
            },
            {
              code: "9.1.3",
              title: L("Biotische Umweltfaktoren", "Biotic factors"),
              summary: L("Konkurrenz, Räuber-Beute-Beziehungen, Mutualismus und Parasitismus.", "Competition, predator–prey relationships, mutualism and parasitism."),
              simulations: ["oekologische-nische", "raeuber-beute", "parasiten"],
            },
          ],
        },
        {
          code: "9.2",
          title: L("Dynamik von Ökosystemen", "Ecosystem dynamics"),
          summary: L("Energiefluss, Fotosynthese, Zellatmung, Stoffkreislauf und Schutz (ca. 17 Std.).", "Energy flow, photosynthesis, respiration, matter cycles and conservation (approx. 17 lessons)."),
          parts: [
            {
              code: "9.2.1",
              title: L("Energiefluss und Trophiestufen", "Energy flow and trophic levels"),
              summary: L("Nahrungsketten und -netze, Stoff- und Energiefluss, Kohlenstoffkreislauf.", "Food chains and webs, flow of matter and energy, the carbon cycle."),
              simulations: ["nahrungsnetz"],
            },
            {
              code: "9.2.2",
              title: L("Fotosynthese und Zellatmung", "Photosynthesis and respiration"),
              summary: L("Zusammenspiel von Licht- und Dunkelreaktion, Zellatmung im Überblick, Blattgewebe mikroskopieren.", "How light-dependent and light-independent reactions link, overview of respiration, microscopy of leaf tissue."),
              simulations: ["zellatmung"],
            },
            {
              code: "9.2.3",
              title: L("Schutz von Ökosystemen", "Protecting ecosystems"),
              summary: L("Biodiversität, Naturschutz, Nachhaltigkeit und Folgen des Klimawandels.", "Biodiversity, nature conservation, sustainability and effects of climate change."),
              simulations: ["biodiversitaet", "klimawandel-lebewesen"],
            },
          ],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.bildung-mv.de/",
      units: [
        {
          code: "10.1",
          title: L("Genetische Variabilität", "Genetic variability"),
          summary: L("Zellkern, Erbinformation, Zellzyklus und Meiose (ca. 18 Std.).", "Nucleus, genetic information, cell cycle and meiosis (approx. 18 lessons)."),
          parts: [
            {
              code: "10.1.1",
              title: L("Zellkern, Chromosomen und DNA", "Nucleus, chromosomes and DNA"),
              summary: L("Funktion des Zellkerns, Chromosomensätze, Aufbau von DNA und RNA, Replikation.", "Role of the nucleus, chromosome sets, structure of DNA and RNA, replication."),
              simulations: ["dna-replikation"],
            },
            {
              code: "10.1.2",
              title: L("Genetischer Code und Proteinbiosynthese", "Genetic code and protein synthesis"),
              summary: L("Code-Sonne, Transkription und Translation im Überblick.", "Codon wheel, overview of transcription and translation."),
              simulations: ["proteinbiosynthese"],
            },
            {
              code: "10.1.3",
              title: L("Mitose und Meiose", "Mitosis and meiosis"),
              summary: L("Zellzyklus, Ablauf und Vergleich beider Teilungen, genetische Variabilität.", "Cell cycle, stages and comparison of both divisions, genetic variability."),
              simulations: ["mitose", "meiose"],
            },
          ],
        },
        {
          code: "10.2",
          title: L("Vererbung", "Inheritance"),
          summary: L("Mendelsche Regeln, Mutation und Vererbung beim Menschen (ca. 15 Std.).", "Mendel’s laws, mutation and human inheritance (approx. 15 lessons)."),
          parts: [
            {
              code: "10.2.1",
              title: L("Mendelsche Regeln", "Mendel’s laws"),
              summary: L("Uniformitäts-, Spaltungs- und Unabhängigkeitsregel, Rückkreuzung.", "Laws of uniformity, segregation and independent assortment, test cross."),
              simulations: ["mendel"],
            },
            {
              code: "10.2.2",
              title: L("Mutation und Modifikation", "Mutation and modification"),
              summary: L("Gen-, Chromosomen- und Genommutationen im Vergleich zur Modifikation.", "Gene, chromosome and genome mutations compared with modification."),
              simulations: ["mutation"],
            },
            {
              code: "10.2.3",
              title: L("Vererbung beim Menschen", "Human inheritance"),
              summary: L("Stammbäume, genetische Beratung und Missbrauch der Genetik im Nationalsozialismus.", "Pedigrees, genetic counselling and the abuse of genetics under National Socialism."),
              simulations: ["mendel", "humangenetik"],
            },
          ],
        },
        {
          code: "10.3",
          title: L("Vielfalt und Veränderungen von Lebewesen", "Diversity and change of living things"),
          summary: L("Gruppen der Lebewesen, synthetische Evolutionstheorie und Artbildung (ca. 15 Std.).", "Groups of organisms, the modern synthesis and speciation (approx. 15 lessons)."),
          parts: [
            {
              code: "10.3.1",
              title: L("Evolutionstheorien und Selektion", "Theories of evolution and selection"),
              summary: L("Lamarck, Darwin, Weismann; Mutation, Rekombination und Selektionstypen.", "Lamarck, Darwin, Weismann; mutation, recombination and types of selection."),
              simulations: ["selektion"],
            },
            {
              code: "10.3.2",
              title: L("Isolation und Artbildung", "Isolation and speciation"),
              summary: L("Biologischer Artbegriff, allopatrische und sympatrische Artbildung.", "Biological species concept, allopatric and sympatric speciation."),
              simulations: ["artbildung"],
            },
            {
              code: "10.3.3",
              title: L("Biodiversität", "Biodiversity"),
              summary: L("Artenvielfalt, Verlust der Biodiversität und Klimafolgen.", "Species richness, loss of biodiversity and climate impacts."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
        {
          code: "10.4",
          title: L("Stammesgeschichte und Verwandtschaft", "Phylogeny and relationships"),
          summary: L("Belege der Verwandtschaft und Entwicklung des Menschen (ca. 12 Std.).", "Evidence of relatedness and human evolution (approx. 12 lessons)."),
          parts: [
            {
              code: "10.4.1",
              title: L("Homologie und Stammbäume", "Homology and phylogenetic trees"),
              summary: L("Homologie und Konvergenz, Fossilien und Stammbäume.", "Homology and convergence, fossils and trees."),
              simulations: ["verwandtschaft", "fossilien"],
            },
            {
              code: "10.4.2",
              title: L("Anthropogenese", "Human evolution"),
              summary: L("Entwicklung des Menschen, kulturelle Evolution und Widerlegung von Rassenkonzepten.", "Origin of humans, cultural evolution and refuting race concepts."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.bildung-mv.de/",
      note: L("Qualifikationsphase nach dem Rahmenplan Biologie, Erprobungsfassung 2022, als Doppeljahrgang 11/12 eingetragen; der Plan teilt nicht auf die Jahre auf. Grund- und Leistungskurs in einem Eintrag, Stunden als GK/LK. Die Codes sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.", "Qualification phase according to the biology framework curriculum, trial version 2022, entered as double grade 11/12; the plan does not split it by year. Basic and advanced course in one entry, lessons given as basic/advanced. The codes are ours. Draft, please check against the curriculum."),
      units: [
        {
          code: "Z",
          title: L("Zytologie", "Cytology"),
          summary: L("Zellbestandteile, Biomembran und Transport (ca. 9/15 Std.).", "Cell structures, biomembrane and transport (approx. 9/15 lessons)."),
          parts: [
            {
              code: "Z.1",
              title: L("Zellen und Zellbestandteile", "Cells and cell structures"),
              summary: L("Zellarten und Organellen, die Zelle als offenes System. Im Leistungskurs zusätzlich: Plastiden.", "Cell types and organelles, the cell as an open system. Advanced course also: plastids."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "Z.2",
              title: L("Biomembran", "Biomembrane"),
              summary: L("Aufbau, Flüssig-Mosaik-Modell und Funktionen. Im Leistungskurs zusätzlich: Geschichte der Membranmodelle, Glykoproteine und Glykolipide.", "Structure, fluid mosaic model and functions. Advanced course also: history of membrane models, glycoproteins and glycolipids."),
              simulations: ["biomembran"],
            },
            {
              code: "Z.3",
              title: L("Zelluläre Transportvorgänge und Osmose", "Cellular transport and osmosis"),
              summary: L("Diffusion, Osmose, passiver und aktiver Transport, Endo- und Exozytose, Plasmolyse. Im Leistungskurs zusätzlich: sekundär aktiver Transport.", "Diffusion, osmosis, passive and active transport, endo- and exocytosis, plasmolysis. Advanced course also: secondary active transport."),
              simulations: ["osmose"],
            },
          ],
        },
        {
          code: "S",
          title: L("Stoffwechselphysiologie", "Metabolism"),
          summary: L("Enzymatik, Assimilation und Dissimilation (ca. 23/38 Std.).", "Enzymes, anabolism and catabolism (approx. 23/38 lessons)."),
          parts: [
            {
              code: "S.1",
              title: L("Überblick und Enzymatik", "Overview and enzymes"),
              summary: L("Stoffwechselbegriffe, Bau und Wirkung der Enzyme, Hemmung. Im Leistungskurs zusätzlich: Thermodynamik, Einflüsse auf die Aktivität und technische Nutzung.", "Metabolic terms, structure and action of enzymes, inhibition. Advanced course also: thermodynamics, factors affecting activity and technical uses."),
              simulations: ["enzyme"],
            },
            {
              code: "S.2",
              title: L("Fotosynthese", "Photosynthesis"),
              summary: L("Chloroplast, lichtabhängige Reaktion und Calvin-Zyklus. Im Leistungskurs zusätzlich: Pigmente, Absorptionsspektren und C4-Pflanzen.", "Chloroplast, light-dependent reactions and Calvin cycle. Advanced course also: pigments, absorption spectra and C4 plants."),
              simulations: ["fotosynthese-reaktionen"],
            },
            {
              code: "S.3",
              title: L("Umwelteinflüsse auf die Fotosynthese", "Environmental effects on photosynthesis"),
              summary: L("Wirkung von Licht, Kohlenstoffdioxid, Wasser und Temperatur.", "Effects of light, carbon dioxide, water and temperature."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "S.4",
              title: L("Heterotrophe Assimilation", "Heterotrophic assimilation"),
              summary: L("Verdauung als Voraussetzung: Nährstoffspaltung, Orte und Enzyme. Im Leistungskurs zusätzlich: Resorption und Transport.", "Digestion as a prerequisite: breakdown of nutrients, sites and enzymes. Advanced course also: absorption and transport."),
              simulations: ["verdauung"],
            },
            {
              code: "S.5",
              title: L("Dissimilation: Zellatmung und Gärung", "Catabolism: respiration and fermentation"),
              summary: L("Mitochondrium, Teilschritte und Bilanz der Zellatmung, alkoholische Gärung. Im Leistungskurs zusätzlich: Abläufe im Detail und Milchsäuregärung.", "Mitochondrion, stages and balance of respiration, alcoholic fermentation. Advanced course also: detailed steps and lactic acid fermentation."),
              simulations: ["zellatmung"],
            },
          ],
        },
        {
          code: "N",
          title: L("Neurophysiologie", "Neurophysiology"),
          summary: L("Nervenzellen, Erregung, Synapse, Nervensystem und Hormone (ca. 13/22 Std.).", "Nerve cells, excitation, synapses, nervous system and hormones (approx. 13/22 lessons)."),
          parts: [
            {
              code: "N.1",
              title: L("Grundlagen der Neurophysiologie", "Basics of neurophysiology"),
              summary: L("Reiz, Sinneszelle und Bau der Nervenzelle. Im Leistungskurs zusätzlich: Reizarten, Myelin und Codierung.", "Stimulus, sensory cell and structure of the neuron. Advanced course also: types of stimuli, myelin and coding."),
              simulations: ["lichtsinneszelle"],
            },
            {
              code: "N.2",
              title: L("Membranpotenziale und Erregungsleitung", "Membrane potentials and conduction"),
              summary: L("Ruhe- und Aktionspotenzial, kontinuierliche und saltatorische Leitung.", "Resting and action potential, continuous and saltatory conduction."),
              simulations: ["aktionspotenzial"],
            },
            {
              code: "N.3",
              title: L("Synapse und Synapsengifte", "Synapses and synaptic poisons"),
              summary: L("Erregungsübertragung, Gifte und Drogen. Im Leistungskurs zusätzlich: erregende und hemmende Synapsen, Verrechnung.", "Synaptic transmission, poisons and drugs. Advanced course also: excitatory and inhibitory synapses, integration."),
              simulations: ["synapse"],
            },
            {
              code: "N.4",
              title: L("Zentrales Nervensystem und Hormone", "Central nervous system and hormones"),
              summary: L("Im Leistungskurs zusätzlich: neurodegenerative Erkrankungen, Hormondrüsen, Hormonwirkung und Verschränkung mit dem Nervensystem.", "Advanced course also: neurodegenerative diseases, endocrine glands, hormone action and links with the nervous system."),
              simulations: ["stress-hormone"],
            },
          ],
        },
        {
          code: "O",
          title: L("Ökologie", "Ecology"),
          summary: L("Umweltfaktoren, Populationen, Ökosysteme und ihre Gefährdung (ca. 45/75 Std.).", "Environmental factors, populations, ecosystems and threats to them (approx. 45/75 lessons)."),
          parts: [
            {
              code: "O.1",
              title: L("Faktoren der unbelebten Umwelt", "Abiotic factors"),
              summary: L("Toleranzbereich, ökologische Potenz, Temperatur, Licht, Wasser und Minimumgesetz. Im Leistungskurs zusätzlich: physiologische Potenz, Lichtkurven und Salzpflanzen.", "Tolerance range, ecological potency, temperature, light, water and law of the minimum. Advanced course also: physiological potency, light curves and halophytes."),
              simulations: ["oekologische-nische", "fotosynthese-faktoren"],
            },
            {
              code: "O.2",
              title: L("Faktoren der belebten Umwelt", "Biotic factors"),
              summary: L("Konkurrenz, ökologische Nische, Parasitismus, Symbiose und Neobiota. Im Leistungskurs zusätzlich: Abwehrstoffe, Mimese und Mimikry.", "Competition, ecological niche, parasitism, symbiosis and invasive species. Advanced course also: defence chemicals, camouflage and mimicry."),
              simulations: ["oekologische-nische", "biodiversitaet"],
            },
            {
              code: "O.3",
              title: L("Populationsökologie", "Population ecology"),
              summary: L("Populationswachstum und Räuber-Beute-Beziehung mit Lotka-Volterra-Regeln. Im Leistungskurs zusätzlich: Wachstumsmodelle, Vermehrungsstrategien und Dichteregulation.", "Population growth and predator–prey relationships with the Lotka–Volterra rules. Advanced course also: growth models, reproductive strategies and density regulation."),
              simulations: ["raeuber-beute", "populationswachstum"],
            },
            {
              code: "O.4",
              title: L("Systemökologie", "Systems ecology"),
              summary: L("Ökosystem Wald, Trophieebenen, Stoff- und Energiestrom, Kohlenstoffkreislauf. Im Leistungskurs zusätzlich: Stickstoffkreislauf, Sukzession und weitere Ökosysteme.", "Forest ecosystem, trophic levels, flow of matter and energy, carbon cycle. Advanced course also: nitrogen cycle, succession and other ecosystems."),
              simulations: ["nahrungsnetz", "stickstoffkreislauf"],
            },
            {
              code: "O.5",
              title: L("Gefährdungen von Ökosystemen", "Threats to ecosystems"),
              summary: L("Schadstoffe, Schädlingsbekämpfung, Treibhauseffekt und Naturschutz. Im Leistungskurs zusätzlich: Eutrophierung, saurer Regen und Nachhaltigkeit.", "Pollutants, pest control, greenhouse effect and conservation. Advanced course also: eutrophication, acid rain and sustainability."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
        {
          code: "G",
          title: L("Genetik", "Genetics"),
          summary: L("Molekulare Grundlagen, Vererbungslehre und Gentechnik (ca. 30/50 Std.).", "Molecular basis, inheritance and genetic engineering (approx. 30/50 lessons)."),
          parts: [
            {
              code: "G.1",
              title: L("Chromosomen, Nukleinsäuren und Replikation", "Chromosomes, nucleic acids and replication"),
              summary: L("Karyogramm, Bau von DNA und RNA, semikonservative Replikation.", "Karyotype, structure of DNA and RNA, semi-conservative replication."),
              simulations: ["dna-replikation"],
            },
            {
              code: "G.2",
              title: L("Proteinbiosynthese und Genregulation", "Protein synthesis and gene regulation"),
              summary: L("Genetischer Code, Transkription, Translation, Transkriptionsfaktoren und Methylierung. Im Leistungskurs zusätzlich: Spleißen und weitere epigenetische Mechanismen.", "Genetic code, transcription, translation, transcription factors and methylation. Advanced course also: splicing and further epigenetic mechanisms."),
              simulations: ["proteinbiosynthese", "epigenetik"],
            },
            {
              code: "G.3",
              title: L("Zellzyklus, Mitose und Meiose", "Cell cycle, mitosis and meiosis"),
              summary: L("Phasen des Zellzyklus, beide Teilungen und Rekombination.", "Phases of the cell cycle, both divisions and recombination."),
              simulations: ["mitose", "meiose"],
            },
            {
              code: "G.4",
              title: L("Krebs", "Cancer"),
              summary: L("Im Leistungskurs zusätzlich: Entstehung von Krebs, Onkogene und Therapieansätze.", "Advanced course also: origin of cancer, oncogenes and therapies."),
              simulations: ["krebs"],
            },
            {
              code: "G.5",
              title: L("Vererbungslehre", "Inheritance"),
              summary: L("Mendelsche Regeln und Stammbäume. Im Leistungskurs zusätzlich: Rückkreuzung.", "Mendel’s laws and pedigrees. Advanced course also: test cross."),
              simulations: ["mendel"],
            },
            {
              code: "G.6",
              title: L("Mutation, Modifikation und Humangenetik", "Mutation, modification and human genetics"),
              summary: L("Reaktionsnorm, Mutationsarten, Erbkrankheiten und pränatale Diagnostik. Im Leistungskurs zusätzlich: Chromosomen- und Genommutationen.", "Norm of reaction, mutation types, inherited diseases and prenatal diagnosis. Advanced course also: chromosome and genome mutations."),
              simulations: ["mutation"],
            },
            {
              code: "G.7",
              title: L("Gentechnik", "Genetic engineering"),
              summary: L("Werkzeuge, Hybridplasmid, Transformation, Selektion und Anwendungen. Im Leistungskurs zusätzlich: PCR, Gelelektrophorese, genetischer Fingerabdruck und Gentransfer.", "Tools, recombinant plasmids, transformation, selection and uses. Advanced course also: PCR, gel electrophoresis, DNA fingerprinting and gene transfer."),
              simulations: ["gentechnik", "gentechnik-nutzen"],
            },
            {
              code: "G.8",
              title: L("CRISPR-Cas", "CRISPR-Cas"),
              summary: L("Im Leistungskurs zusätzlich: Grundprinzip, Chancen und Risiken der Genschere.", "Advanced course also: principle, opportunities and risks of gene editing."),
              simulations: ["gentechnik-nutzen"],
            },
          ],
        },
        {
          code: "E",
          title: L("Evolution", "Evolution"),
          summary: L("Entstehung des Lebens, Evolutionsfaktoren und Anthropogenese (ca. 30/50 Std.).", "Origin of life, evolutionary factors and human evolution (approx. 30/50 lessons)."),
          parts: [
            {
              code: "E.1",
              title: L("Entstehung von Leben", "Origin of life"),
              summary: L("Uratmosphäre, Miller-Urey-Experiment, Endosymbiontentheorie und Vielzeller. Im Leistungskurs zusätzlich: Archaeen.", "Early atmosphere, Miller–Urey experiment, endosymbiosis and multicellularity. Advanced course also: archaea."),
              simulations: ["entstehung-leben"],
            },
            {
              code: "E.2",
              title: L("Evolutionsfaktoren", "Factors of evolution"),
              summary: L("Mutation, Rekombination, Selektion, Isolation und Evolutionstheorien. Im Leistungskurs zusätzlich: Selektionsformen und Vergleich der Theorien.", "Mutation, recombination, selection, isolation and theories of evolution. Advanced course also: forms of selection and comparison of theories."),
              simulations: ["selektion"],
            },
            {
              code: "E.3",
              title: L("Art und adaptive Radiation", "Species and adaptive radiation"),
              summary: L("Artbegriff und Auffächerung am Beispiel der Darwinfinken. Im Leistungskurs zusätzlich: Isolationsformen.", "Species concept and radiation using Darwin’s finches. Advanced course also: types of isolation."),
              simulations: ["artbildung"],
            },
            {
              code: "E.4",
              title: L("Ergebnisse und Belege der Evolution", "Results and evidence of evolution"),
              summary: L("Homologe und analoge Organe, Übergangsformen. Im Leistungskurs zusätzlich: Rückbildungen, Atavismen und Fossilien.", "Homologous and analogous organs, transitional forms. Advanced course also: vestigial structures, atavisms and fossils."),
              simulations: ["verwandtschaft", "fossilien"],
            },
            {
              code: "E.5",
              title: L("Anthropogenese", "Human evolution"),
              summary: L("Stammbaum des Menschen, Vergleich mit Menschenaffen und kulturelle Evolution. Im Leistungskurs zusätzlich: Ursprung des modernen Menschen, Sprache und Sozialverhalten.", "Human family tree, comparison with apes and cultural evolution. Advanced course also: origin of modern humans, language and social behaviour."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
      ],
    },
  ],
};
