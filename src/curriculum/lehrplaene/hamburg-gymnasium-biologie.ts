import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Hamburg (Bildungsplan).
 * Aufbereitung: docs/lehrplaene/hamburg-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const hamburgGymnasiumBiologie: StateCurriculum = {
  id: "hamburg-gymnasium-biologie",
  subject: "biologie",
  slug: L("hamburg-gymnasium", "hamburg-gymnasium"),
  state: L("Hamburg", "Hamburg"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Bildungsplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.hamburg.de/bildungsplaene",
      note: L("Biologie ist in 5/6 Teil des Lernbereichs Naturwissenschaften/Technik; erfasst sind nur Themenfelder bzw. Teile mit biologischem Inhalt. Der Plan nummeriert die Themenfelder nicht; die Codes sind eigene Codes. „Pflanzen – Tiere – Lebensräume“ und „Luft und Wasser“ gehören zu Jahrgang 5, „Körper und Ernährung“ zu 6, die Sinnesthemen zu 5/6.", "In grades 5/6 biology is part of the integrated area science/technology; only topics or parts with biology content are listed. The curriculum does not number the topics; the codes are our own. Plants–animals–habitats and air and water belong to grade 5, body and nutrition to grade 6, the sense topics to 5/6."),
      units: [
        {
          code: "PTL",
          title: L("Pflanzen – Tiere – Lebensräume", "Plants – animals – habitats"),
          summary: L("Vielfalt des Lebens in Jahrgang 5.", "The diversity of life in grade 5."),
          parts: [
            {
              code: "PTL.1",
              title: L("Kennzeichen des Lebendigen", "Signs of life"),
              summary: L("Woran man Lebewesen erkennt, an Beispielen.", "How living things are recognised, using examples."),
              simulations: ["kennzeichen-lebendiges"],
            },
            {
              code: "PTL.2",
              title: L("Samenpflanzen", "Seed plants"),
              summary: L("Bau, Fortpflanzung und Bedeutung von Samenpflanzen, Keimungsversuche. Optional: Herbarium und Bestimmungsschlüssel.", "Structure, reproduction and importance of seed plants, germination experiments. Optional: herbarium and identification key."),
              simulations: ["bluetenpflanzen", "bestimmen", "pflanzenorgane"],
            },
            {
              code: "PTL.3",
              title: L("Die fünf Klassen der Wirbeltiere", "The five classes of vertebrates"),
              summary: L("Wirbeltierklassen und ihre Anpassungen an den Lebensraum. Optional: Gefährdung von Arten und Lebensräumen.", "Vertebrate classes and their adaptations to habitats. Optional: threats to species and habitats."),
              simulations: ["wirbeltiere"],
            },
            {
              code: "PTL.4",
              title: L("Züchtung – Auslese durch den Menschen", "Breeding – selection by humans"),
              summary: L("Wie gezielte Auslese Arten verändert, etwa beim Hund. Optional: natürliche Auslese.", "How targeted selection changes species, for example dogs. Optional: natural selection."),
              simulations: ["haustiere"],
            },
          ],
        },
        {
          code: "LW",
          title: L("Luft und Wasser", "Air and water"),
          summary: L("Biologische Inhalte des Themenfelds: Atmung und Atmungsorgane sowie der kleine Kohlenstoffkreislauf zwischen Atmung und Fotosynthese.", "Biology content of the topic: breathing and respiratory organs and the short carbon cycle linking respiration and photosynthesis."),
          simulations: ["atmung"],
        },
        {
          code: "SI",
          title: L("Sinne und Beobachten", "Senses and observing"),
          summary: L("Sinnesleistungen beim Hören, Sehen und Beobachten.", "What our senses do in hearing, seeing and observing."),
          parts: [
            {
              code: "SI.1",
              title: L("Hören und das Ohr", "Hearing and the ear"),
              summary: L("Funktionsmodelle des Ohrs im Themenfeld Schall, Licht und Sinne.", "Working models of the ear in the topic sound, light and the senses."),
              simulations: ["ohr"],
            },
            {
              code: "SI.2",
              title: L("Sinne, Grenzen der Wahrnehmung und Mikrokosmos", "Senses, limits of perception and the microcosm"),
              summary: L("Sehvorgang, Wahrnehmungsgrenzen bei Mensch und Tier, Sinnestäuschungen; Beobachtungen mit Vergrößerung, z. B. Wasserfloh, Pollen und Zellen.", "How we see, limits of perception in humans and animals, sensory illusions; magnified observations, e.g. water fleas, pollen and cells."),
              simulations: ["zelle-mikroskop"],
            },
          ],
        },
        {
          code: "KE",
          title: L("Körper und Ernährung", "Body and nutrition"),
          summary: L("Ernährung und Kreislauf in Jahrgang 6.", "Nutrition and circulation in grade 6."),
          parts: [
            {
              code: "KE.1",
              title: L("Nahrung liefert Baustoffe und Energie", "Food supplies building materials and energy"),
              summary: L("Nahrungsbestandteile, Bau der Verdauungsorgane und enzymatische Verdauung; gesunde und nachhaltige Ernährung.", "Components of food, structure of the digestive organs and digestion by enzymes; healthy and sustainable eating."),
              simulations: ["verdauung", "ernaehrung"],
            },
            {
              code: "KE.2",
              title: L("Blut transportiert Stoffe und Wärme", "Blood transports substances and heat"),
              summary: L("Blutgefäße und Herz, Messungen von Puls, Blutdruck und Körpertemperatur.", "Blood vessels and heart, measuring pulse, blood pressure and body temperature."),
              simulations: ["herz-kreislauf"],
            },
          ],
        },
      ],
    },
    {
      grade: 7,
      toGrade: 9,
      sourceUrl: "https://www.hamburg.de/bildungsplaene",
      note: L("Themen 1.1–3.2 sind dem Bereich 7–9 zugeordnet, ohne Aufteilung auf einzelne Jahrgänge. Codes = Nummern der Themenbereiche und Themen; die dritte Ebene ist eigene Gliederung.", "Topics 1.1–3.2 are assigned to grades 7–9 without a split by year. Codes are the numbers of the topic areas and topics; the third level is our own breakdown."),
      units: [
        {
          code: "1",
          title: L("Lebewesen bestehen aus Zellen", "Living things consist of cells"),
          summary: L("Zellen und Stoffwechsel.", "Cells and metabolism."),
          parts: [
            {
              code: "1.1",
              title: L("Zellen als kleinste lebende Einheit", "Cells as the smallest living unit"),
              summary: L("Pflanzen-, Tier- und Bakterienzelle, Zellbestandteile, Systemebenen, Präparate mikroskopieren.", "Plant, animal and bacterial cells, cell components, levels of organisation, examining slides."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "1.2",
              title: L("Stoff- und Energieumwandlung bei Lebewesen", "Conversion of matter and energy in organisms"),
              summary: L("Fotosynthese und Zellatmung vereinfacht als Wortgleichungen, Fotosyntheseversuche. Optional: Gärung.", "Photosynthesis and respiration in simplified word equations, photosynthesis experiments. Optional: fermentation."),
              simulations: ["fotosynthese-faktoren", "zellatmung"],
            },
          ],
        },
        {
          code: "2",
          title: L("Lebewesen und ihre Umwelt", "Organisms and their environment"),
          summary: L("Lebensräume und Ökosysteme.", "Habitats and ecosystems."),
          parts: [
            {
              code: "2.1.1",
              title: L("Pflanzen und Tiere eines Ökosystems", "Plants and animals of an ecosystem"),
              summary: L("Arten bestimmen; Bau, Fortpflanzung und Bedeutung der Insekten. Optional: weitere Wirbellose, Parasiten und Symbionten.", "Identifying species; structure, reproduction and importance of insects. Optional: other invertebrates, parasites and symbionts."),
              simulations: ["bestimmen", "insekten", "wirbellose", "parasiten"],
            },
            {
              code: "2.1.2",
              title: L("Struktur und Dynamik eines Ökosystems", "Structure and dynamics of an ecosystem"),
              summary: L("Wechselbeziehungen, Trophiestufen, Energiefluss und Umweltfaktoren an einem schulnahen Ökosystem.", "Interactions, trophic levels, energy flow and environmental factors in an ecosystem near the school."),
              simulations: ["nahrungsnetz", "oekologische-nische", "wald", "gewaesser"],
            },
            {
              code: "2.1.3",
              title: L("Ökosysteme im Wandel (optional)", "Changing ecosystems (optional)"),
              summary: L("Ernährung, Umwelt und Klima, ökologischer Fußabdruck, Folgen des Klimawandels und Schutz der Artenvielfalt.", "Diet, environment and climate, ecological footprint, effects of climate change and protecting biodiversity."),
              simulations: ["biodiversitaet", "klimawandel-lebewesen"],
            },
          ],
        },
        {
          code: "3",
          title: L("Systeme mehrzelliger Organismen", "Systems of multicellular organisms"),
          summary: L("Abwehr, Blut und Regulation.", "Defence, blood and regulation."),
          parts: [
            {
              code: "3.1.1",
              title: L("Immunsystem und Infektionskrankheiten", "Immune system and infectious diseases"),
              summary: L("Bakterien und Viren, Ausbreitung von Infektionen, Antigen-Antikörper-Reaktion, Impfungen; Schutz vor Geschlechtskrankheiten und Verhütung.", "Bacteria and viruses, spread of infections, antigen-antibody reaction, vaccination; protection against sexually transmitted diseases and contraception."),
              simulations: ["immunsystem", "bakterien-viren"],
            },
            {
              code: "3.1.2",
              title: L("Blut", "Blood"),
              summary: L("Zusammensetzung und Aufgaben des Blutes, Verträglichkeit der Blutgruppen. Optional: Blut- und Organspende.", "Composition and functions of blood, compatibility of blood groups. Optional: blood and organ donation."),
              simulations: ["herz-kreislauf", "blut"],
            },
            {
              code: "3.2.1",
              title: L("Sinne und Hormone", "Senses and hormones"),
              summary: L("Reizarten und ein Sinnesorgan, etwa das Auge; hormonelle Steuerung, z. B. Blutzucker oder Zyklus. Optional: Nervensystem und Reflexe.", "Types of stimuli and one sense organ such as the eye; hormonal control, e.g. blood sugar or the cycle. Optional: nervous system and reflexes."),
              simulations: ["auge", "blutzucker", "zyklus", "stress-hormone"],
            },
            {
              code: "3.2.2",
              title: L("Drogen und Suchtprävention", "Drugs and addiction prevention"),
              summary: L("Wirkung von Drogen und Vorbeugung gegen Sucht.", "Effects of drugs and preventing addiction."),
              simulations: ["sucht"],
            },
            {
              code: "3.2.3",
              title: L("Erbinformationen", "Genetic information"),
              summary: L("Chromosomen und DNA, Fortpflanzung, Zellzyklus, Mitose und Meiose in Grundzügen, Erbkrankheiten und Beratung. Optional: Mendelsche Regeln.", "Chromosomes and DNA, reproduction, basics of the cell cycle, mitosis and meiosis, genetic disorders and counselling. Optional: Mendel's laws."),
              simulations: ["mitose", "meiose"],
            },
            {
              code: "3.2.4",
              title: L("Verwandtschaft und Stammesgeschichte des Menschen", "Relationships and phylogeny of humans"),
              summary: L("Einordnung des Menschen in die Stammesgeschichte.", "The place of humans in phylogeny."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.hamburg.de/bildungsplaene",
      note: L("Themen 1.3, 4.1 und 4.2 sind Jahrgang 10 zugeordnet.", "Topics 1.3, 4.1 and 4.2 are assigned to grade 10."),
      units: [
        {
          code: "1.3",
          title: L("Zelle als lebendes System", "The cell as a living system"),
          summary: L("Feinbau und Membranen.", "Fine structure and membranes."),
          parts: [
            {
              code: "1.3.1",
              title: L("Aufbau der Zelle", "Structure of the cell"),
              summary: L("Feinbau pro- und eukaryotischer Zellen.", "Fine structure of prokaryotic and eukaryotic cells."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "1.3.2",
              title: L("Biomembranen als Grenzen in Zellen", "Biomembranes as boundaries in cells"),
              summary: L("Flüssig-Mosaik-Modell, aktiver und passiver Transport, Diffusion und Osmose. Optional: Kohlenhydrate, Lipide, Proteine.", "Fluid mosaic model, active and passive transport, diffusion and osmosis. Optional: carbohydrates, lipids, proteins."),
              simulations: ["osmose", "biomembran"],
            },
          ],
        },
        {
          code: "4.1",
          title: L("Weitergabe von Erbinformationen", "Transmission of genetic information"),
          summary: L("Molekulargenetik und Vererbung.", "Molecular genetics and inheritance."),
          parts: [
            {
              code: "4.1.1",
              title: L("DNA, RNA und Replikation", "DNA, RNA and replication"),
              summary: L("Bau der Nucleinsäuren und semikonservative Verdopplung.", "Structure of nucleic acids and semiconservative replication."),
              simulations: ["dna-replikation"],
            },
            {
              code: "4.1.2",
              title: L("Transkription und Translation", "Transcription and translation"),
              summary: L("Vom Gen zum Protein.", "From gene to protein."),
              simulations: ["proteinbiosynthese"],
            },
            {
              code: "4.1.3",
              title: L("Zellzyklus, Vererbungsregeln und Mutationen", "Cell cycle, rules of inheritance and mutations"),
              summary: L("Mitose und Meiose, Kreuzungsschemata, Chromosomen- und Genommutationen.", "Mitosis and meiosis, crossing diagrams, chromosome and genome mutations."),
              simulations: ["mitose", "meiose", "mendel"],
            },
          ],
        },
        {
          code: "4.2",
          title: L("Entstehung des Lebens und Entwicklung der Arten", "Origin of life and development of species"),
          summary: L("Belege durch molekularbiologische Homologien, synthetische Evolutionstheorie, Stammbäume und Stammesgeschichte des Menschen.", "Evidence from molecular homologies, modern synthesis, phylogenetic trees and human phylogeny."),
          simulations: ["verwandtschaft", "selektion", "evolution-mensch"],
        },
      ],
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.hamburg.de/bildungsplaene",
      note: L("Studienstufe mit vier Themenbereichen ohne verbindliche Semesterfolge. Grundlegendes und erhöhtes Anforderungsniveau in einem Eintrag; Inhalte des erhöhten Niveaus (im Plan kursiv, im Text nicht erkennbar, zugeordnet nach den Überschriften „zusätzlich im erhöhten Anforderungsniveau“): Entwurf, bitte am Lehrplan prüfen. Unterbereiche eigene Gliederung.", "Upper school with four topic areas and no binding order of semesters. Basic and advanced level in one entry; the assignment of advanced-level content follows the headings “additionally at advanced level” (draft, please check against the curriculum). Sub-units are our own breakdown."),
      units: [
        {
          code: "1",
          title: L("Leben und Energie", "Life and energy"),
          summary: L("Stoffwechsel auf zellulärer Ebene.", "Metabolism at cell level."),
          parts: [
            {
              code: "1.1",
              title: L("Enzyme, Membrantransport und ATP", "Enzymes, membrane transport and ATP"),
              summary: L("Regulation durch Enzyme, Transport an Membranen, ATP-Bildung und Redoxreaktionen. Auf erhöhtem Niveau zusätzlich: Hemmung, Transportsysteme.", "Regulation by enzymes, transport across membranes, ATP synthesis and redox reactions. Advanced level additionally: inhibition, transport systems."),
              simulations: ["enzyme", "osmose"],
            },
            {
              code: "1.2",
              title: L("Aufbauender Stoffwechsel", "Anabolism"),
              summary: L("Blatt und Chloroplast, Absorption, Chromatografie, Umweltfaktoren, Foto- und Calvin-Reaktionen. Auf erhöhtem Niveau zusätzlich: Lichtreaktionsmodell, C4-Pflanzen, Tracer.", "Leaf and chloroplast, absorption, chromatography, environmental factors, light reactions and Calvin cycle. Advanced level additionally: model of the light reactions, C4 plants, tracers."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "1.3",
              title: L("Abbauender Stoffwechsel", "Catabolism"),
              summary: L("Mitochondrium, Stoff- und Energiebilanz der Zellatmung. Auf erhöhtem Niveau zusätzlich: Modell der Atmungskette, Gärungen.", "Mitochondrion, material and energy balance of respiration. Advanced level additionally: model of the respiratory chain, fermentation."),
              simulations: ["zellatmung"],
            },
          ],
        },
        {
          code: "2",
          title: L("Informationsverarbeitung in Lebewesen", "Information processing in organisms"),
          summary: L("Nerven, Synapsen und Hormone.", "Nerves, synapses and hormones."),
          parts: [
            {
              code: "2.1",
              title: L("Nervenzellen und Potenziale", "Nerve cells and potentials"),
              summary: L("Potenzialmessung, Ruhe- und Aktionspotenzial, Erregungsleitung.", "Measuring potentials, resting and action potential, conduction."),
              simulations: ["aktionspotenzial"],
            },
            {
              code: "2.2",
              title: L("Synapsen", "Synapses"),
              summary: L("Erregende und neuromuskuläre Synapse, Wirkung von Stoffen. Auf erhöhtem Niveau zusätzlich: hemmende Synapse und Summation.", "Excitatory and neuromuscular synapse, effects of substances. Advanced level additionally: inhibitory synapse and summation."),
              simulations: ["synapse"],
            },
            {
              code: "2.3",
              title: L("Sinne, Hormone und Plastizität (erhöhtes Niveau)", "Senses, hormones and plasticity (advanced level)"),
              summary: L("Nur erhöhtes Niveau: Sinneszellen, Rezeptorpotenzial, Hormonwirkung, Störungen, zelluläres Lernen und Untersuchungsverfahren.", "Advanced level only: sensory cells, receptor potential, hormone action, disorders, cellular learning and investigation methods."),
              simulations: ["gehirn-lernen", "stress-hormone", "lichtsinneszelle"],
            },
          ],
        },
        {
          code: "3",
          title: L("Lebewesen in ihrer Umwelt", "Organisms in their environment"),
          summary: L("Ökologie.", "Ecology."),
          parts: [
            {
              code: "3.1",
              title: L("Abiotische Faktoren und Nische", "Abiotic factors and niche"),
              summary: L("Biotop und Biozönose, Toleranzkurven, ökologische Potenz und Nische.", "Biotope and biocoenosis, tolerance curves, ecological potency and niche."),
              simulations: ["oekologische-nische"],
            },
            {
              code: "3.2",
              title: L("Wechselbeziehungen und Populationen", "Interactions and populations"),
              summary: L("Konkurrenz, Parasitismus, Symbiose, Räuber und Beute. Auf erhöhtem Niveau zusätzlich: Wachstumsmodelle, r- und K-Strategien.", "Competition, parasitism, symbiosis, predator and prey. Advanced level additionally: growth models, r and K strategies."),
              simulations: ["raeuber-beute", "populationswachstum"],
            },
            {
              code: "3.3",
              title: L("Stoffkreisläufe, Energiefluss und Arterfassung", "Material cycles, energy flow and species surveys"),
              summary: L("Kohlenstoffkreislauf, Trophiestufen, Nahrungsnetz, Erfassung im Freiland. Auf erhöhtem Niveau zusätzlich: Stickstoffkreislauf, quantitative Erfassung.", "Carbon cycle, trophic levels, food web, field surveys. Advanced level additionally: nitrogen cycle, quantitative surveys."),
              simulations: ["nahrungsnetz", "stickstoffkreislauf"],
            },
            {
              code: "3.4",
              title: L("Mensch, Nachhaltigkeit und Biodiversität", "Humans, sustainability and biodiversity"),
              summary: L("Treibhauseffekt, Ökosystemmanagement und Renaturierung. Auf erhöhtem Niveau zusätzlich: ökologischer Fußabdruck, hormonartige Stoffe.", "Greenhouse effect, ecosystem management and restoration. Advanced level additionally: ecological footprint, hormone-like substances."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
        {
          code: "4",
          title: L("Vielfalt des Lebens", "Diversity of life"),
          summary: L("Genetik und Evolution.", "Genetics and evolution."),
          parts: [
            {
              code: "4.1",
              title: L("Genregulation, Mutationen und Humangenetik", "Gene regulation, mutations and human genetics"),
              summary: L("Transkriptionsfaktoren und Methylierung, Genmutationen, Stammbäume, Gentests und Gentherapie. Auf erhöhtem Niveau zusätzlich: Histone, RNA-Interferenz, Krebs.", "Transcription factors and methylation, gene mutations, pedigrees, genetic tests and gene therapy. Advanced level additionally: histones, RNA interference, cancer."),
              simulations: ["humangenetik", "epigenetik", "mutation"],
            },
            {
              code: "4.2",
              title: L("Gentechnik (erhöhtes Niveau)", "Genetic engineering (advanced level)"),
              summary: L("Nur erhöhtes Niveau: PCR, Gelelektrophorese, Einbau von DNA und gentechnisch veränderte Organismen.", "Advanced level only: PCR, gel electrophoresis, inserting DNA and genetically modified organisms."),
              simulations: ["gentechnik", "gentechnik-nutzen"],
            },
            {
              code: "4.3",
              title: L("Evolution", "Evolution"),
              summary: L("Molekulare Homologien, Evolutionsfaktoren, Artbildung und Koevolution, synthetische Theorie, Anpassungswert von Verhalten.", "Molecular homologies, evolutionary factors, speciation and coevolution, modern synthesis, adaptive value of behaviour."),
              simulations: ["selektion", "artbildung", "verwandtschaft", "verhalten"],
            },
            {
              code: "4.4",
              title: L("Evolution des Menschen und Primaten (erhöhtes Niveau)", "Human evolution and primates (advanced level)"),
              summary: L("Nur erhöhtes Niveau: Stammesgeschichte und Ausbreitung des Menschen, kulturelle Evolution, Sozialverhalten der Primaten.", "Advanced level only: human phylogeny and dispersal, cultural evolution, social behaviour of primates."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
      ],
    },
  ],
};
