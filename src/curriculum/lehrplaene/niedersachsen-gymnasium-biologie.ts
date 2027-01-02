import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Niedersachsen (Kerncurriculum).
 * Aufbereitung: docs/lehrplaene/niedersachsen-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const niedersachsenGymnasiumBiologie: StateCurriculum = {
  id: "niedersachsen-gymnasium-biologie",
  subject: "biologie",
  slug: L("niedersachsen-gymnasium", "lower-saxony-gymnasium"),
  state: L("Niedersachsen", "Lower Saxony"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Kerncurriculum",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.cuvo.nibis.de/",
      note: L("Biologischer Teil des Kerncurriculums Naturwissenschaften (Jahrgänge 5–10). Gegliedert nach den Basiskonzepten FW 1–8, Unterbereiche eigene Gliederung. Die Zuordnung der Kompetenzen zu den Doppeljahrgängen ist aus den nebeneinanderstehenden Spalten des Textes erschlossen (Entwurf, bitte am Lehrplan prüfen).", "Biology part of the core curriculum for the sciences (grades 5–10). Organised by the basic concepts FW 1–8, sub-units are our own breakdown. The assignment of competences to the two-year blocks is inferred from the side-by-side columns in the text (draft, please check against the curriculum)."),
      units: [
        {
          code: "FW1",
          title: L("Struktur und Funktion", "Structure and function"),
          summary: L("Einfache sichtbare Strukturen von Organen mit ihrer Funktion verbinden, Oberflächenvergrößerung etwa an Wurzelhaaren.", "Linking simple visible structures of organs to their function, surface enlargement for example in root hairs."),
          simulations: ["pflanzenorgane"],
        },
        {
          code: "FW2",
          title: L("Kompartimentierung", "Compartmentalisation"),
          summary: L("Arbeitsteilung im Körper am Beispiel ausgewählter Organe.", "Division of labour in the body, using selected organs."),
        },
        {
          code: "FW3",
          title: L("Steuerung und Regelung", "Control and regulation"),
          summary: L("Tiere als gleichwarm oder wechselwarm einordnen.", "Classifying animals as warm-blooded or cold-blooded."),
        },
        {
          code: "FW4",
          title: L("Stoff- und Energieumwandlung", "Conversion of matter and energy"),
          summary: L("Was Pflanzen und Tiere zum Leben brauchen.", "What plants and animals need to live."),
          parts: [
            {
              code: "FW4.1",
              title: L("Bedürfnisse der Pflanzen", "What plants need"),
              summary: L("Licht, Mineralstoffe und Wasser als wichtige Faktoren für Pflanzen.", "Light, minerals and water as important factors for plants."),
              simulations: ["pflanzenorgane"],
            },
            {
              code: "FW4.2",
              title: L("Nahrung, Körpertemperatur und Bewegung", "Food, body temperature and movement"),
              summary: L("Energiereiche Nahrung als Voraussetzung für Bewegung und Körperwärme; Körpertemperatur und Beweglichkeit von Tieren.", "Energy-rich food as the basis for movement and body heat; body temperature and how fast animals move."),
              simulations: ["angepasstheit"],
            },
          ],
        },
        {
          code: "FW5",
          title: L("Information und Kommunikation", "Information and communication"),
          summary: L("Verständigung und Sinne.", "Communication and senses."),
          parts: [
            {
              code: "FW5.1",
              title: L("Verständigung bei Tieren", "Communication among animals"),
              summary: L("Artgenossen verständigen sich mit arttypischen Signalen.", "Animals of one species communicate with typical signals."),
            },
            {
              code: "FW5.2",
              title: L("Wahrnehmungswelten", "Worlds of perception"),
              summary: L("Unterschiedliche Sinnesleistungen bei Mensch und Tieren.", "Different sensory abilities of humans and animals."),
              simulations: ["sinne"],
            },
          ],
        },
        {
          code: "FW6",
          title: L("Reproduktion", "Reproduction"),
          summary: L("Entwicklung und Fortpflanzung.", "Development and reproduction."),
          parts: [
            {
              code: "FW6.1",
              title: L("Entwicklung von Blütenpflanzen", "Development of flowering plants"),
              summary: L("Lebenslauf einer Blütenpflanze von Keimung bis Blüte und Frucht.", "The life cycle of a flowering plant from germination to flower and fruit."),
              simulations: ["bluetenpflanzen"],
            },
            {
              code: "FW6.2",
              title: L("Entwicklung und Fortpflanzung des Menschen", "Human development and reproduction"),
              summary: L("Befruchtung, Entwicklung im Mutterleib und Pubertät.", "Fertilisation, development in the womb and puberty."),
              simulations: ["zyklus"],
            },
          ],
        },
        {
          code: "FW7",
          title: L("Variabilität und Angepasstheit", "Variation and adaptedness"),
          summary: L("Unterschiede innerhalb von Arten und Passung zur Umwelt.", "Differences within species and fit to the environment."),
          parts: [
            {
              code: "FW7.1",
              title: L("Variation und Züchtung", "Variation and breeding"),
              summary: L("Individuen einer Art unterscheiden sich; Züchtung durch Auswahl geeigneter Varianten.", "Individuals of a species differ; breeding by selecting suitable variants."),
              simulations: ["haustiere"],
            },
            {
              code: "FW7.2",
              title: L("Artenkenntnis und Jahreszeiten", "Knowing species and the seasons"),
              summary: L("Arten einer ausgewählten Gruppe kennen; Angepasstheit von Lebewesen an die Jahreszeiten und an ihre Lebensweise.", "Knowing species of a selected group; adaptedness of living things to the seasons and their way of life."),
              simulations: ["bestimmen", "angepasstheit"],
            },
            {
              code: "FW7.3",
              title: L("Anpassung durch Beanspruchung", "Adaptation through use"),
              summary: L("Organe wie Muskeln verändern sich durch Beanspruchung oder Nichtbenutzung.", "Organs such as muscles change through use or lack of use."),
            },
          ],
        },
        {
          code: "FW8",
          title: L("Geschichte und Verwandtschaft", "History and relationships"),
          summary: L("Ähnlichkeit als Zeichen von Verwandtschaft.", "Similarity as a sign of relationship."),
          parts: [
            {
              code: "FW8.1",
              title: L("Verwandtschaft bei Familie und Haustieren", "Relationships in families and pets"),
              summary: L("Ähnlichkeiten in der Familie und zwischen Haustieren und Wildformen durch gemeinsame Vorfahren.", "Similarities within families and between domestic animals and wild forms due to common ancestors."),
              simulations: ["haustiere"],
            },
            {
              code: "FW8.2",
              title: L("Wirbeltiergruppen", "Groups of vertebrates"),
              summary: L("Merkmale von Säugetieren, Vögeln, Reptilien, Amphibien und Fischen.", "Features of mammals, birds, reptiles, amphibians and fish."),
              simulations: ["wirbeltiere"],
            },
          ],
        },
      ],
    },
    {
      grade: 7,
      toGrade: 8,
      sourceUrl: "https://www.cuvo.nibis.de/",
      note: L("Zusätzliche Kompetenzen bis Ende Jahrgang 8. Die Zuordnung der Kompetenzen zu den Doppeljahrgängen ist aus den nebeneinanderstehenden Spalten des Textes erschlossen (Entwurf, bitte am Lehrplan prüfen).", "Additional competences by the end of grade 8. The assignment of competences to the two-year blocks is inferred from the side-by-side columns in the text (draft, please check against the curriculum)."),
      units: [
        {
          code: "FW1",
          title: L("Struktur und Funktion", "Structure and function"),
          summary: L("Bau von Geweben und Organen und ihre Funktion; Schlüssel-Schloss-Prinzip bei Verdauungsenzymen.", "Structure and function of tissues and organs; lock-and-key principle in digestive enzymes."),
          simulations: ["verdauung"],
        },
        {
          code: "FW2",
          title: L("Kompartimentierung", "Compartmentalisation"),
          summary: L("Zellen und Organsysteme.", "Cells and organ systems."),
          parts: [
            {
              code: "FW2.1",
              title: L("Zellen als Grundeinheiten", "Cells as basic units"),
              summary: L("Zellbestandteile, Vergleich von Tier- und Pflanzenzelle im Lichtmikroskop.", "Cell components, comparing animal and plant cells under the light microscope."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "FW2.2",
              title: L("Zusammenspiel der Organsysteme", "Interplay of organ systems"),
              summary: L("Atmung, Verdauung und Kreislauf arbeiten im Körper zusammen.", "Breathing, digestion and circulation work together in the body."),
              simulations: ["atmung", "herz-kreislauf", "verdauung"],
            },
          ],
        },
        {
          code: "FW3",
          title: L("Steuerung und Regelung", "Control and regulation"),
          summary: L("Körpereigene Regelmechanismen, etwa die Pupillenreaktion.", "Control mechanisms of the body, for example the pupil reflex."),
          simulations: ["auge"],
        },
        {
          code: "FW4",
          title: L("Stoff- und Energieumwandlung", "Conversion of matter and energy"),
          summary: L("Aufbau und Abbau energiereicher Stoffe und Stoffkreisläufe.", "Building up and breaking down energy-rich substances and material cycles."),
          parts: [
            {
              code: "FW4.1",
              title: L("Fotosynthese", "Photosynthesis"),
              summary: L("Pflanzen stellen mit Licht eigene energiereiche Nährstoffe her (Wortgleichung).", "Plants use light to make their own energy-rich nutrients (word equation)."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "FW4.2",
              title: L("Verdauung und Zellatmung", "Digestion and cellular respiration"),
              summary: L("Nährstoffe werden aufnehmbar gemacht; die Zellatmung stellt Energie bereit.", "Nutrients are broken down for absorption; cellular respiration releases energy."),
              simulations: ["verdauung", "zellatmung"],
            },
            {
              code: "FW4.3",
              title: L("Nahrungsbeziehungen und Stoffkreislauf", "Feeding relationships and material cycle"),
              summary: L("Produzenten, Konsumenten, Destruenten und Nahrungsnetze; menschliche Einflüsse auf die Artenvielfalt.", "Producers, consumers, decomposers and food webs; human impact on biodiversity."),
              simulations: ["nahrungsnetz", "biodiversitaet"],
            },
          ],
        },
        {
          code: "FW5",
          title: L("Information und Kommunikation", "Information and communication"),
          summary: L("Vom Reiz zur Erregung und Weiterleitung zum Gehirn; Aufgaben von Sinnesorganen.", "From stimulus to excitation and transmission to the brain; the role of sense organs."),
          simulations: ["auge"],
        },
        {
          code: "FW7",
          title: L("Variabilität und Angepasstheit", "Variation and adaptedness"),
          summary: L("Verschiedene Arten können nebeneinander leben, weil sie unterschiedliche Ansprüche an den Lebensraum haben.", "Different species can coexist because they make different demands on the habitat."),
          simulations: ["oekologische-nische"],
        },
        {
          code: "FW8",
          title: L("Geschichte und Verwandtschaft", "History and relationships"),
          summary: L("Arten nach Ähnlichkeiten im Körperbau in ein gestuftes System einordnen.", "Arranging species in a hierarchical system according to similarities in body structure."),
          simulations: ["bestimmen"],
        },
      ],
    },
    {
      grade: 9,
      toGrade: 10,
      sourceUrl: "https://www.cuvo.nibis.de/",
      note: L("Zusätzliche Kompetenzen bis Ende Jahrgang 10. Der Anhang zeigt eine unverbindliche Themenfolge, in der etwa Infektionskrankheiten schon früher liegen. Die Zuordnung der Kompetenzen zu den Doppeljahrgängen ist aus den nebeneinanderstehenden Spalten des Textes erschlossen (Entwurf, bitte am Lehrplan prüfen).", "Additional competences by the end of grade 10. The appendix shows a non-binding sequence in which, for example, infectious diseases come earlier. The assignment of competences to the two-year blocks is inferred from the side-by-side columns in the text (draft, please check against the curriculum)."),
      units: [
        {
          code: "FW1",
          title: L("Struktur und Funktion", "Structure and function"),
          summary: L("Schlüssel-Schloss-Prinzip auf neue Fälle anwenden, etwa Antigen und Antikörper bei Infektionen.", "Applying the lock-and-key principle to new cases such as antigen and antibody in infections."),
          simulations: ["immunsystem"],
        },
        {
          code: "FW2",
          title: L("Kompartimentierung", "Compartmentalisation"),
          summary: L("Unterschiede zwischen Zellen ohne und mit Zellkern (Prokaryoten und Eukaryoten).", "Differences between cells without and with a nucleus (prokaryotes and eukaryotes)."),
          simulations: ["zelle-mikroskop"],
        },
        {
          code: "FW4",
          title: L("Stoff- und Energieumwandlung", "Conversion of matter and energy"),
          summary: L("Enzyme als Biokatalysatoren für bestimmte Stoffwechselvorgänge.", "Enzymes as biocatalysts for specific metabolic processes."),
          simulations: ["enzyme"],
        },
        {
          code: "FW5",
          title: L("Information und Kommunikation", "Information and communication"),
          summary: L("Hormone als Botenstoffe am Beispiel der Sexualhormone.", "Hormones as messengers, using sex hormones as the example."),
          simulations: ["zyklus"],
        },
        {
          code: "FW6",
          title: L("Reproduktion", "Reproduction"),
          summary: L("Zellteilung, Vererbung und Merkmale.", "Cell division, inheritance and traits."),
          parts: [
            {
              code: "FW6.1",
              title: L("Mitose und Klonen", "Mitosis and cloning"),
              summary: L("Erbgleichheit der Körperzellen durch Mitose; Kerntransfer als Grundidee des Klonens.", "Body cells are genetically identical because of mitosis; nuclear transfer as the basic idea of cloning."),
              simulations: ["mitose", "klonen"],
            },
            {
              code: "FW6.2",
              title: L("Meiose und Rekombination", "Meiosis and recombination"),
              summary: L("Geschlechtliche und ungeschlechtliche Fortpflanzung, Neukombination bei der Meiose.", "Sexual and asexual reproduction, recombination in meiosis."),
              simulations: ["meiose"],
            },
            {
              code: "FW6.3",
              title: L("Familienstammbäume", "Family pedigrees"),
              summary: L("Folgen von doppeltem Chromosomensatz und Rekombination an Stammbäumen erklären.", "Explaining the effects of diploidy and recombination using pedigrees."),
              simulations: ["mendel", "humangenetik"],
            },
            {
              code: "FW6.4",
              title: L("Gene, Merkmale und Umwelt", "Genes, traits and environment"),
              summary: L("Gene als Chromosomenabschnitte mit Bauanleitungen; Gene und Umwelt prägen den Phänotyp.", "Genes as chromosome sections carrying building instructions; genes and environment shape the phenotype."),
            },
          ],
        },
        {
          code: "FW7",
          title: L("Variabilität und Angepasstheit", "Variation and adaptedness"),
          summary: L("Variation, Selektion und Artbegriff.", "Variation, selection and the species concept."),
          parts: [
            {
              code: "FW7.1",
              title: L("Mutation, Rekombination und Selektion", "Mutation, recombination and selection"),
              summary: L("Angepasstheit als Ergebnis der Evolution; erbliche und nicht erbliche Veränderungen unterscheiden.", "Adaptedness as a result of evolution; telling heritable from non-heritable changes."),
              simulations: ["selektion"],
            },
            {
              code: "FW7.2",
              title: L("Artbegriff", "Species concept"),
              summary: L("Arten als Fortpflanzungsgemeinschaften unterscheiden.", "Distinguishing species as reproductive communities."),
              simulations: ["artbildung"],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://www.cuvo.nibis.de/",
      note: L("Einführungsphase (Jahrgang 11). Codes nach den Inhaltsbereichen EP 1 und EP 2.", "Introductory phase (grade 11). Codes follow the content areas EP 1 and EP 2."),
      units: [
        {
          code: "EP1",
          title: L("Biologie der Zelle", "Cell biology"),
          summary: L("Membranen und Enzyme.", "Membranes and enzymes."),
          parts: [
            {
              code: "EP1.1",
              title: L("Biomembranen und Stofftransport", "Biomembranes and transport"),
              summary: L("Pflanzliche Zelle und Gewebe mikroskopieren, Diffusion, Osmose, Plasmolyse, Bau der Membran, aktiver und passiver Transport.", "Microscopy of plant cells and tissues, diffusion, osmosis, plasmolysis, membrane structure, active and passive transport."),
              simulations: ["osmose", "zelle-mikroskop", "biomembran"],
            },
            {
              code: "EP1.2",
              title: L("Enzyme", "Enzymes"),
              summary: L("Proteinstruktur, Spezifität und Hemmung, Einfluss von Temperatur, pH-Wert und Substratmenge.", "Protein structure, specificity and inhibition, influence of temperature, pH and substrate concentration."),
              simulations: ["enzyme"],
            },
          ],
        },
        {
          code: "EP2",
          title: L("Zelluläre und molekulare Vorgänge der Immunabwehr", "Cellular and molecular processes of immune defence"),
          summary: L("Abwehr von Viren und Immunität.", "Defence against viruses and immunity."),
          parts: [
            {
              code: "EP2.1",
              title: L("Immunreaktion", "Immune response"),
              summary: L("Phagozytose, Antigenpräsentation, Antikörperbildung und zytotoxische T-Zellen bei einer Virusinfektion.", "Phagocytosis, antigen presentation, antibody production and cytotoxic T cells in a viral infection."),
              simulations: ["immunsystem"],
            },
            {
              code: "EP2.2",
              title: L("Immunität und Impfung", "Immunity and vaccination"),
              summary: L("Gedächtniszellen, Erst- und Zweitantwort; Impfkritik und Impfpflicht bewerten.", "Memory cells, primary and secondary response; assessing vaccine criticism and compulsory vaccination."),
              simulations: ["immunsystem"],
            },
          ],
        },
      ],
    },
    {
      grade: 12,
      toGrade: 13,
      sourceUrl: "https://www.cuvo.nibis.de/",
      note: L("Qualifikationsphase mit den Inhaltsbereichen QP 1–4; Nummern wie im Kerncurriculum. Kompetenzen nur für das erhöhte Anforderungsniveau sind im KC fett gedruckt; das ist im Text nicht erkennbar, darum nicht gekennzeichnet (Entwurf, bitte am Lehrplan prüfen).", "Qualification phase with the content areas QP 1–4; numbering as in the core curriculum. Competences for the advanced level only are printed in bold there; this cannot be seen in the text, so they are not marked (draft, please check against the curriculum)."),
      units: [
        {
          code: "QP1",
          title: L("Leben und Energie", "Life and energy"),
          summary: L("Energiestoffwechsel.", "Energy metabolism."),
          parts: [
            {
              code: "QP1.1",
              title: L("Energie für Lebensprozesse", "Energy for life processes"),
              summary: L("Kopplung über ATP/ADP und Wärmeabgabe als Energieentwertung.", "Coupling via ATP/ADP and heat release as energy dissipation."),
            },
            {
              code: "QP1.2",
              title: L("Oxidation von Nährstoffen", "Oxidation of nutrients"),
              summary: L("Redoxreaktionen, Teilschritte und Bilanz der Zellatmung, Mitochondrium und chemiosmotische ATP-Bildung.", "Redox reactions, stages and balance of respiration, mitochondrion and chemiosmotic ATP synthesis."),
              simulations: ["zellatmung"],
            },
            {
              code: "QP1.3",
              title: L("Gärung", "Fermentation"),
              summary: L("Milchsäure- und alkoholische Gärung unter Sauerstoffmangel.", "Lactic acid and alcoholic fermentation without oxygen."),
              simulations: ["zellatmung"],
            },
            {
              code: "QP1.4",
              title: L("Fotosynthese", "Photosynthesis"),
              summary: L("Pigmente, Chromatografie, Licht- und Calvin-Reaktionen, Einfluss von Licht, Temperatur und CO₂.", "Pigments, chromatography, light reactions and Calvin cycle, influence of light, temperature and CO₂."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "QP1.5",
              title: L("Angepasstheiten von Laubblättern", "Adaptations of foliage leaves"),
              summary: L("Blattquerschnitt, Sonnen- und Schattenblatt, Trockenheitsanpassungen, C3- und C4-Pflanzen.", "Leaf cross-section, sun and shade leaves, adaptations to drought, C3 and C4 plants."),
              simulations: ["fotosynthese-faktoren"],
            },
          ],
        },
        {
          code: "QP2",
          title: L("Vielfalt des Lebens", "Diversity of life"),
          summary: L("Genetik, Evolution und Verhalten.", "Genetics, evolution and behaviour."),
          parts: [
            {
              code: "QP2.1",
              title: L("DNA und Proteinbiosynthese", "DNA and protein synthesis"),
              summary: L("Bau und Verdopplung der DNA, Transkription, Translation und Spleißen.", "Structure and replication of DNA, transcription, translation and splicing."),
              simulations: ["dna-replikation", "proteinbiosynthese"],
            },
            {
              code: "QP2.2",
              title: L("Steuerung der Genexpression", "Control of gene expression"),
              summary: L("Hormone als Transkriptionsfaktoren, Methylierung, Histonveränderung und RNA-Interferenz.", "Hormones as transcription factors, methylation, histone modification and RNA interference."),
              simulations: ["epigenetik"],
            },
            {
              code: "QP2.3",
              title: L("Mutationen und Gendiagnostik", "Mutations and genetic diagnosis"),
              summary: L("Genmutationen, Stammbäume, Gentests, Beratung und Gentherapie.", "Gene mutations, pedigrees, genetic tests, counselling and gene therapy."),
              simulations: ["mutation", "humangenetik"],
            },
            {
              code: "QP2.4",
              title: L("Krebs", "Cancer"),
              summary: L("Fehlgesteuerter Zellzyklus, Krebsgene und personalisierte Medizin.", "A faulty cell cycle, cancer genes and personalised medicine."),
              simulations: ["krebs"],
            },
            {
              code: "QP2.5",
              title: L("Verwandtschaft und Stammbäume", "Relationships and phylogenetic trees"),
              summary: L("PCR und Gelelektrophorese, molekulare Homologien, Stammbäume aus ursprünglichen und abgeleiteten Merkmalen.", "PCR and gel electrophoresis, molecular homologies, trees based on ancestral and derived characters."),
              simulations: ["gentechnik", "verwandtschaft"],
            },
            {
              code: "QP2.6",
              title: L("Evolution von Populationen", "Evolution of populations"),
              summary: L("Mutation, Rekombination, Selektion, Isolation, Drift, Fitness, Artbildung, Artbegriff und Koevolution.", "Mutation, recombination, selection, isolation, drift, fitness, speciation, species concept and coevolution."),
              simulations: ["selektion", "artbildung"],
            },
            {
              code: "QP2.7",
              title: L("Verhalten und Fitness", "Behaviour and fitness"),
              summary: L("Kosten und Nutzen von Verhalten, Sozial- und Paarungsverhalten bei Primaten.", "Costs and benefits of behaviour, social and mating behaviour of primates."),
              simulations: ["verhalten"],
            },
            {
              code: "QP2.8",
              title: L("Evolution des Menschen", "Human evolution"),
              summary: L("Ursprung und Ausbreitung des Menschen, Fossilfunde, Stammbäume und kulturelle Evolution.", "Origin and dispersal of humans, fossil finds, phylogenetic trees and cultural evolution."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
        {
          code: "QP3",
          title: L("Lebewesen in ihrer Umwelt", "Organisms in their environment"),
          summary: L("Ökologie.", "Ecology."),
          parts: [
            {
              code: "QP3.1",
              title: L("Ökosysteme und Biodiversität", "Ecosystems and biodiversity"),
              summary: L("Biotop und Biozönose, Toleranz und ökologische Potenz, Beziehungen zwischen Arten, Nische, Freilandarbeit.", "Biotope and biocoenosis, tolerance and ecological potency, relationships between species, niche, fieldwork."),
              simulations: ["oekologische-nische", "raeuber-beute", "biodiversitaet"],
            },
            {
              code: "QP3.2",
              title: L("Populationswachstum", "Population growth"),
              summary: L("Exponentielles und logistisches Wachstum, r- und K-Strategien.", "Exponential and logistic growth, r and K strategies."),
              simulations: ["populationswachstum"],
            },
            {
              code: "QP3.3",
              title: L("Stoff- und Energieflüsse", "Flows of matter and energy"),
              summary: L("Nahrungsnetze, Biomasse und Energie, Kohlenstoff- und Stickstoffkreislauf, Treibhauseffekt.", "Food webs, biomass and energy, carbon and nitrogen cycles, greenhouse effect."),
              simulations: ["nahrungsnetz", "stickstoffkreislauf"],
            },
            {
              code: "QP3.4",
              title: L("Nutzung und Nachhaltigkeit", "Use and sustainability"),
              summary: L("Nachhaltige Nutzung von Ressourcen, Erhaltung und Renaturierung.", "Sustainable use of resources, conservation and restoration."),
              simulations: ["biodiversitaet", "populationswachstum"],
            },
          ],
        },
        {
          code: "QP4",
          title: L("Informationsverarbeitung in Lebewesen", "Information processing in organisms"),
          summary: L("Nerven, Hormone und Lernen.", "Nerves, hormones and learning."),
          parts: [
            {
              code: "QP4.1",
              title: L("Nervenzellen, Synapsen und Sinne", "Nerve cells, synapses and senses"),
              summary: L("Ruhe- und Aktionspotenzial, Erregungsleitung, erregende und hemmende Synapsen, Verrechnung, Rezeptorpotenzial.", "Resting and action potential, conduction, excitatory and inhibitory synapses, integration, receptor potential."),
              simulations: ["aktionspotenzial", "synapse"],
            },
            {
              code: "QP4.2",
              title: L("Neuronale und hormonelle Information", "Neural and hormonal information"),
              summary: L("Wirkung von Peptid- und Steroidhormonen und ihre Verknüpfung mit dem Nervensystem.", "Action of peptide and steroid hormones and their link with the nervous system."),
              simulations: ["stress-hormone"],
            },
            {
              code: "QP4.3",
              title: L("Lernen und Gehirn", "Learning and the brain"),
              summary: L("Neuronale Plastizität als Umbau beim Lernen.", "Neuronal plasticity as remodelling during learning."),
              simulations: ["gehirn-lernen"],
            },
          ],
        },
      ],
    },
  ],
};
