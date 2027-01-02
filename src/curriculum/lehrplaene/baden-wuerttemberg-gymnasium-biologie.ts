import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Baden-Württemberg (Bildungsplan 2016).
 * Aufbereitung: docs/lehrplaene/baden-wuerttemberg-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const badenWuerttembergGymnasiumBiologie: StateCurriculum = {
  id: "baden-wuerttemberg-gymnasium-biologie",
  subject: "biologie",
  slug: L("baden-wuerttemberg-gymnasium", "baden-wuerttemberg-gymnasium"),
  state: L("Baden-Württemberg", "Baden-Württemberg"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Bildungsplan 2016",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.bildungsplaene-bw.de",
      note: L("BNT 5/6 ist ein Fächerverbund; erfasst sind nur die Lernbereiche mit biologischem Inhalt (Zeilen unterhalb der Bereiche sind eigene Gliederung). Grundlage ist der Bildungsplan 2016; der neue G9-Bildungsplan ist noch nicht berücksichtigt. Entwurf, bitte am Lehrplan prüfen.", "BNT 5/6 is a combined subject; only areas with biological content are captured (subdivisions are our own). Based on the 2016 curriculum; the new nine-year (G9) curriculum is not yet included. Draft, please check against the curriculum."),
      units: [
        {
          code: "3.1.1",
          title: L("Denk- und Arbeitsweisen der Naturwissenschaften und der Technik (biologischer Anteil)", "Ways of thinking and working in science and technology (biological part)"),
          summary: L("Arbeitsgeräte nutzen, beobachten und experimentieren, Wirbellose untersuchen, Pflanzen bestimmen und archivieren, Modelle kritisch betrachten.", "Using lab equipment, observing and experimenting, examining invertebrates, identifying and archiving plants, and judging models critically."),
          method: true,
          simulations: ["bestimmen", "wirbellose"],
        },
        {
          code: "3.1.2",
          title: L("Materialien trennen – Umwelt schützen: Recycling in der Natur", "Separating materials and protecting the environment: recycling in nature"),
          summary: L("Wie Laub und andere Reste in der Natur durch Destruenten abgebaut werden; ein Destruent wird näher untersucht.", "How leaf litter and other remains are broken down by decomposers; one decomposer is examined more closely."),
          simulations: ["nahrungsnetz"],
        },
        {
          code: "3.1.3",
          title: L("Wasser – ein lebenswichtiger Stoff: Fische", "Water, a vital substance: fish"),
          summary: L("Bedeutung des Wassers für Lebewesen und die Merkmale der Fische als Angepasstheit an Atmen, Schwimmen und Schweben.", "Why water matters for living things, and the features of fish as adaptations for breathing, swimming and buoyancy."),
          simulations: ["wirbeltiere"],
        },
        {
          code: "3.1.4",
          title: L("Energie effizient nutzen (biologischer Anteil)", "Using energy efficiently (biological part)"),
          summary: L("Energie in Natur und Nutzpflanzen sowie Angepasstheiten von Tieren.", "Energy in nature and crop plants, and adaptations of animals."),
          parts: [
            {
              code: "3.1.4.1",
              title: L("Energieübertragung und Nutzpflanzen", "Energy transfer and crop plants"),
              summary: L("Energieketten von der Sonne über Pflanzen zum Menschen und die Bedeutung von Nutzpflanzen als Energiequelle.", "Energy chains from the sun via plants to humans, and crop plants as a source of energy."),
              simulations: ["nahrungsnetz"],
            },
            {
              code: "3.1.4.2",
              title: L("Überwinterung und energiesparende Fortbewegung", "Overwintering and energy-saving locomotion"),
              summary: L("Wie Tiere durch das Jahr kommen (Winterschlaf, Kältestarre, Vogelzug) und wie Körperform und Skelett beim Schwimmen und Fliegen Energie sparen.", "How animals get through the year (hibernation, torpor, migration) and how body shape and skeleton save energy in swimming and flying."),
              simulations: ["angepasstheit", "vogelflug"],
            },
          ],
        },
        {
          code: "3.1.5",
          title: L("Wirbeltiere", "Vertebrates"),
          summary: L("Kennzeichen des Lebendigen, Säugetiere, Tierhaltung und die Wirbeltiergruppen.", "Characteristics of life, mammals, animal husbandry and the vertebrate groups."),
          parts: [
            {
              code: "3.1.5.1",
              title: L("Kennzeichen der Lebewesen", "Characteristics of living things"),
              summary: L("Lebewesen an gemeinsamen Merkmalen erkennen und von Unbelebtem abgrenzen.", "Recognising living things by shared characteristics and distinguishing them from non-living objects."),
              simulations: ["kennzeichen-lebendiges"],
            },
            {
              code: "3.1.5.2",
              title: L("Haus- und Nutztiere", "Pets and farm animals"),
              summary: L("Körperbau und Lebensweise von Säugetieren in menschlicher Obhut vergleichen und Haltungsbedingungen bewerten.", "Comparing body structure and way of life of domestic mammals and judging how they are kept."),
              simulations: ["haustiere"],
            },
            {
              code: "3.1.5.3",
              title: L("Heimische Säugetiere und Einfluss des Menschen", "Native mammals and human influence"),
              summary: L("Körperbau heimischer Säugetiere als Angepasstheit erklären und veränderte Lebensweisen, etwa bei Kulturfolgern, bewerten.", "Explaining the body structure of native mammals as adaptation and assessing changed ways of life, e.g. of species living near humans."),
            },
            {
              code: "3.1.5.4",
              title: L("Wirbeltierklassen, Fortpflanzung und Amphibienschutz", "Vertebrate classes, reproduction and amphibian protection"),
              summary: L("Die fünf Wirbeltiergruppen nach Merkmalen ordnen, Fortpflanzung und Jungentypen vergleichen, Gefährdung und Schutz der Amphibien.", "Sorting the five vertebrate groups by features, comparing reproduction and types of young, threats to amphibians and their protection."),
              simulations: ["wirbeltiere"],
            },
          ],
        },
        {
          code: "3.1.6",
          title: L("Entwicklung des Menschen", "Human development"),
          summary: L("Geschlechtsorgane, Veränderungen in der Pubertät, Menstruationszyklus, Zeugung, Schwangerschaft, Geburt und Intimhygiene.", "Reproductive organs, changes during puberty, the menstrual cycle, conception, pregnancy, birth and intimate hygiene."),
          simulations: ["zyklus"],
        },
        {
          code: "3.1.7",
          title: L("Wirbellose", "Invertebrates"),
          summary: L("Gruppen der Wirbellosen und die Insekten als Beispiel.", "Groups of invertebrates with insects as an example."),
          parts: [
            {
              code: "3.1.7.1",
              title: L("Vielfalt der Wirbellosen", "Diversity of invertebrates"),
              summary: L("Heimische Wirbellose nennen und begründet Gruppen zuordnen.", "Naming native invertebrates and assigning them to groups with reasons."),
              simulations: ["bestimmen", "wirbellose"],
            },
            {
              code: "3.1.7.2",
              title: L("Insekten", "Insects"),
              summary: L("Körperbau im Vergleich zu Wirbeltieren, vollständige und unvollständige Verwandlung, Angepasstheiten und die Beziehung zu Blütenpflanzen.", "Body structure compared with vertebrates, complete and incomplete metamorphosis, adaptations and the relationship with flowering plants."),
              simulations: ["insekten"],
            },
          ],
        },
        {
          code: "3.1.8",
          title: L("Pflanzen", "Plants"),
          summary: L("Bau, Keimung, Fortpflanzung und Vielfalt der Blütenpflanzen.", "Structure, germination, reproduction and diversity of flowering plants."),
          parts: [
            {
              code: "3.1.8.1",
              title: L("Blütenpflanzen: Organe, Keimung und Fortpflanzung", "Flowering plants: organs, germination and reproduction"),
              summary: L("Organe und Blütenbau, Keimungsversuche, Bestäubung, Befruchtung, Fruchtbildung, Samenausbreitung und ungeschlechtliche Vermehrung.", "Organs and flower structure, germination experiments, pollination, fertilisation, fruit formation, seed dispersal and asexual reproduction."),
              simulations: ["bluetenpflanzen", "pflanzenorgane"],
            },
            {
              code: "3.1.8.2",
              title: L("Pflanzenfamilien und Bäume bestimmen", "Identifying plant families and trees"),
              summary: L("Vertreter von Pflanzenfamilien am Blütenbau erkennen und heimische Laub- und Nadelbäume bestimmen.", "Recognising members of plant families by flower structure and identifying native broadleaf and coniferous trees."),
              simulations: ["bestimmen"],
            },
          ],
        },
        {
          code: "3.1.9",
          title: L("Ökologie", "Ecology"),
          summary: L("Organismen eines Lebensraums bestimmen und jahreszeitliche Veränderungen mit Umweltfaktoren erklären.", "Identifying organisms of a habitat and explaining seasonal changes with environmental factors."),
          simulations: ["bestimmen", "wald"],
        },
      ],
    },
    {
      grade: 7,
      toGrade: 8,
      sourceUrl: "https://www.bildungsplaene-bw.de",
      note: L("Unterbereiche ohne Plannummer sind eigene Gliederung; die Informationssysteme (Plan 3.2.2.4) sind in drei Zeilen 3.2.2.4.1–3.2.2.4.3 aufgeteilt. Grundlage ist der Bildungsplan 2016; der neue G9-Bildungsplan ist noch nicht berücksichtigt.", "Subdivisions without curriculum numbers are our own; information systems (plan 3.2.2.4) are split into three rows 3.2.2.4.1–3.2.2.4.3. Based on the 2016 curriculum; the new nine-year (G9) curriculum is not yet included."),
      units: [
        {
          code: "3.2.1",
          title: L("Zelle und Stoffwechsel", "Cells and metabolism"),
          summary: L("Zellen, Gewebe und die Stoffwechselprozesse der Pflanzen und Tiere.", "Cells, tissues and metabolic processes of plants and animals."),
          parts: [
            {
              code: "3.2.1.1",
              title: L("Zellen, Zellteilung und Organe", "Cells, cell division and organs"),
              summary: L("Tier- und Pflanzenzellen mikroskopieren, Zellbestandteile, Zellteilung und Wachstum, Gewebe im Laubblatt.", "Examining animal and plant cells under the microscope, cell components, cell division and growth, tissues of a leaf."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "3.2.1.2",
              title: L("Fotosynthese und Zellatmung", "Photosynthesis and cellular respiration"),
              summary: L("Versuche zur Fotosynthese; beide Prozesse als Wortgleichungen und ihre Bedeutung.", "Photosynthesis experiments; both processes as word equations and their importance."),
              simulations: ["fotosynthese-faktoren", "zellatmung"],
            },
          ],
        },
        {
          code: "3.2.2",
          title: L("Humanbiologie", "Human biology"),
          summary: L("Bau und Funktion des menschlichen Körpers und Gesundheit.", "Structure and function of the human body, and health."),
          parts: [
            {
              code: "3.2.2.1",
              title: L("Ernährung und Verdauung", "Nutrition and digestion"),
              summary: L("Nährstoffe, Energiebedarf, gesunde Ernährung, Essstörungen, Verdauungsorgane und Enzyme.", "Nutrients, energy requirements, healthy eating, eating disorders, digestive organs and enzymes."),
              simulations: ["verdauung", "enzyme", "ernaehrung"],
            },
            {
              code: "3.2.2.2",
              title: L("Atmung, Blut und Kreislaufsystem", "Breathing, blood and circulatory system"),
              summary: L("Weg der Atemluft, Blutbestandteile, Herz und Kreislauf, Messungen unter Belastung und Gefahren des Rauchens.", "Path of inhaled air, blood components, heart and circulation, measurements during exercise and the dangers of smoking."),
              simulations: ["atmung", "herz-kreislauf", "blut"],
            },
            {
              code: "3.2.2.3",
              title: L("Fortpflanzung und Entwicklung", "Reproduction and development"),
              summary: L("Befruchtung, Schwangerschaft, Verhütung, Schutz vor sexuell übertragbaren Infektionen, sexuelle Vielfalt und Partnerschaft.", "Fertilisation, pregnancy, contraception, protection against sexually transmitted infections, sexual diversity and partnership."),
              simulations: ["zyklus"],
            },
            {
              code: "3.2.2.4.1",
              title: L("Informationssysteme: Sinne und Auge", "Information systems: senses and the eye"),
              summary: L("Reiz-Reaktions-Schema, Sinnesorgane und Sinneszellen, Bau des Auges, Akkommodation, Fehlsichtigkeit und Schutz.", "Stimulus-response chain, sense organs and sensory cells, structure of the eye, accommodation, vision defects and protection."),
              simulations: ["auge"],
            },
            {
              code: "3.2.2.4.2",
              title: L("Informationssysteme: Hormone, Blutzucker und Stress", "Information systems: hormones, blood sugar and stress"),
              summary: L("Hormone als Botenstoffe, Regelung des Blutzuckers, Diabetes sowie Stressreaktion und Stressbewältigung.", "Hormones as messengers, blood sugar regulation, diabetes, the stress response and coping with stress."),
              simulations: ["blutzucker", "stress-hormone"],
            },
            {
              code: "3.2.2.4.3",
              title: L("Informationssysteme: Sucht", "Information systems: addiction"),
              summary: L("Wie Sucht durch Stoffe oder Verhalten entsteht.", "How addiction to substances or behaviours develops."),
              simulations: ["sucht"],
            },
            {
              code: "3.2.2.5",
              title: L("Immunbiologie", "Immunology"),
              summary: L("Bakterien und Viren, Verlauf einer Infektion, angeborene und erworbene Abwehr sowie aktive und passive Immunisierung.", "Bacteria and viruses, course of an infection, innate and acquired defence, active and passive immunisation."),
              simulations: ["immunsystem", "bakterien-viren"],
            },
          ],
        },
      ],
    },
    {
      grade: 9,
      toGrade: 10,
      sourceUrl: "https://www.bildungsplaene-bw.de",
      note: L("Die Unterbereiche sind eigene Gliederung. Grundlage ist der Bildungsplan 2016; der neue G9-Bildungsplan ist noch nicht berücksichtigt.", "Subdivisions are our own. Based on the 2016 curriculum; the new nine-year (G9) curriculum is not yet included."),
      units: [
        {
          code: "3.3.1",
          title: L("Evolution", "Evolution"),
          summary: L("Entwicklung des Lebens am Beispiel der Wirbeltiere und des Menschen.", "The development of life using vertebrates and humans."),
          parts: [
            {
              code: "3.3.1.1",
              title: L("Belege für Verwandtschaft", "Evidence for common descent"),
              summary: L("Homologie, rudimentäre Organe, Fossilien und Mosaikformen; Angepasstheiten stammesgeschichtlich erklären.", "Homology, vestigial organs, fossils and transitional forms; explaining adaptations through evolutionary history."),
              simulations: ["verwandtschaft", "fossilien"],
            },
            {
              code: "3.3.1.2",
              title: L("Darwins Evolutionstheorie", "Darwin’s theory of evolution"),
              summary: L("Variation, Überproduktion, Konkurrenz, natürliche Auslese und Anpassung.", "Variation, overproduction, competition, natural selection and adaptation."),
              simulations: ["selektion"],
            },
            {
              code: "3.3.1.3",
              title: L("Evolution des Menschen", "Human evolution"),
              summary: L("Der Weg zum modernen Menschen anhand ausgewählter Fossilfunde.", "The path to modern humans based on selected fossil finds."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
        {
          code: "3.3.2",
          title: L("Genetik", "Genetics"),
          summary: L("Erbinformation, Zellteilungen, Vererbung und Gentechnik.", "Genetic information, cell divisions, inheritance and genetic engineering."),
          parts: [
            {
              code: "3.3.2.1",
              title: L("Chromosomen und Mitose", "Chromosomes and mitosis"),
              summary: L("Chromosomen als Träger der Erbinformation, Zellzyklus und Mitose.", "Chromosomes as carriers of genetic information, cell cycle and mitosis."),
              simulations: ["mitose"],
            },
            {
              code: "3.3.2.2",
              title: L("Struktur der DNA", "Structure of DNA"),
              summary: L("Einfaches DNA-Modell: Speichern, Verdoppeln und Verändern der Information.", "A simple DNA model: storing, copying and changing information."),
              simulations: ["dna-replikation"],
            },
            {
              code: "3.3.2.3",
              title: L("Meiose und Geschlechtsbestimmung", "Meiosis and sex determination"),
              summary: L("Ablauf und Bedeutung der Meiose, Vergleich mit der Mitose und Geschlechtschromosomen.", "Process and significance of meiosis, comparison with mitosis, sex chromosomes."),
              simulations: ["meiose"],
            },
            {
              code: "3.3.2.4",
              title: L("Erbgänge, Stammbäume und Beratung", "Inheritance patterns, pedigrees and counselling"),
              summary: L("Dominant-rezessive, autosomale und gonosomale Erbgänge, Stammbaumanalyse, genetische Beratung.", "Dominant-recessive, autosomal and sex-linked inheritance, pedigree analysis, genetic counselling."),
              simulations: ["mendel", "humangenetik"],
            },
            {
              code: "3.3.2.5",
              title: L("Mutationen", "Mutations"),
              summary: L("Veränderungen der Erbinformation und ihre Folgen an Beispielen wie Trisomie 21.", "Changes in genetic information and their consequences, e.g. trisomy 21."),
              simulations: ["meiose"],
            },
            {
              code: "3.3.2.6",
              title: L("Einsatz der Gentechnik", "Uses of genetic engineering"),
              summary: L("Anwendungen etwa in Landwirtschaft, Medikamentenherstellung und Tierzucht beurteilen.", "Assessing applications, e.g. in agriculture, drug production and animal breeding."),
              simulations: ["gentechnik-nutzen"],
            },
          ],
        },
        {
          code: "3.3.3",
          title: L("Ökologie", "Ecology"),
          summary: L("Ökosysteme untersuchen und menschliche Eingriffe bewerten.", "Investigating ecosystems and assessing human impact."),
          parts: [
            {
              code: "3.3.3.1",
              title: L("Ökosysteme und Umweltfaktoren", "Ecosystems and environmental factors"),
              summary: L("Biosphäre, Biotop und Biozönose, abiotische Faktoren messen, Zeigerarten und Angepasstheiten.", "Biosphere, biotope and community, measuring abiotic factors, indicator species and adaptations."),
              simulations: ["oekologische-nische", "angepasstheit"],
            },
            {
              code: "3.3.3.2",
              title: L("Nahrungsbeziehungen, Energie und Stoffkreisläufe", "Food relationships, energy and matter cycles"),
              summary: L("Nahrungsnetze, Biomassepyramide, Energiefluss sowie Kohlenstoff- oder Stickstoffkreislauf.", "Food webs, biomass pyramid, energy flow, carbon or nitrogen cycle."),
              simulations: ["nahrungsnetz", "stickstoffkreislauf"],
            },
            {
              code: "3.3.3.3",
              title: L("Beziehungen zwischen Lebewesen", "Relationships between organisms"),
              summary: L("Konkurrenz, Räuber-Beute-Beziehung, Parasitismus und Symbiose.", "Competition, predator-prey relationships, parasitism and symbiosis."),
              simulations: ["raeuber-beute", "oekologische-nische", "parasiten"],
            },
            {
              code: "3.3.3.4",
              title: L("Nachhaltigkeit und Biodiversität", "Sustainability and biodiversity"),
              summary: L("Neobiota, Artenschutz und nachhaltiges Handeln lokal und global.", "Invasive species, species conservation and sustainable action locally and globally."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.bildungsplaene-bw.de",
      note: L("Kursstufe 11/12 (G8): Basisfach (3.4) und Leistungsfach (3.5) zusammengefasst; Codes meist nach dem Basisfach, Nur-Leistungsfach-Bereiche mit 3.5-Codes, Unterbereiche eigene Gliederung. Grundlage ist der Bildungsplan 2016; der neue G9-Bildungsplan ist noch nicht berücksichtigt. Entwurf, bitte am Lehrplan prüfen.", "Upper school years 11/12 (eight-year Gymnasium): basic (3.4) and advanced course (3.5) combined; codes mostly follow the basic course, advanced-only areas use 3.5 codes, subdivisions are our own. Based on the 2016 curriculum; the new nine-year (G9) curriculum is not yet included. Draft, please check against the curriculum."),
      units: [
        {
          code: "3.4.1",
          title: L("System Zelle (Basis- und Leistungsfach)", "The cell as a system (basic and advanced course)"),
          summary: L("Zellorganellen, Kompartimentierung und Biomembran.", "Cell organelles, compartmentalisation and the biomembrane."),
          parts: [
            {
              code: "3.4.1.1",
              title: L("Zellorganellen und Zelltypen", "Organelles and cell types"),
              summary: L("Aufbau und Aufgaben der Organellen, Zelle als offenes System, Pro- und Eukaryoten. Im Leistungsfach zusätzlich: Strukturen in elektronenmikroskopischen Bildern zuordnen.", "Structure and function of organelles, the cell as an open system, prokaryotes and eukaryotes. Advanced course also: identifying structures in electron micrographs."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "3.4.1.2",
              title: L("Biomembran und Stofftransport", "Biomembrane and transport"),
              summary: L("Membranmodell, Osmose und Plasmolyse, aktiver und passiver Transport, Membranfluss. Im Leistungsfach zusätzlich: Membranmodelle anhand von Versuchsbefunden beurteilen.", "Membrane model, osmosis and plasmolysis, active and passive transport, membrane flow. Advanced course also: evaluating membrane models against experimental evidence."),
              simulations: ["osmose", "biomembran"],
            },
          ],
        },
        {
          code: "3.5.1.3",
          title: L("Stoffwechselprozesse (nur Leistungsfach)", "Metabolic processes (advanced course only)"),
          summary: L("Fotosynthese und Zellatmung mit Summenformeln, Teilschritte in den Reaktionsräumen und ATP als Energieüberträger.", "Photosynthesis and respiration with molecular equations, partial steps in their compartments and ATP as energy carrier."),
          simulations: ["zellatmung"],
        },
        {
          code: "3.4.2",
          title: L("Biomoleküle und molekulare Genetik", "Biomolecules and molecular genetics"),
          summary: L("Proteine, Enzyme und die Weitergabe der Erbinformation.", "Proteins, enzymes and the transmission of genetic information."),
          parts: [
            {
              code: "3.4.2.1",
              title: L("Proteine und Enzyme", "Proteins and enzymes"),
              summary: L("Makromoleküle, Proteinstrukturen, aktives Zentrum, Einflüsse auf die Enzymaktivität, Hemmung und Regulation.", "Macromolecules, protein structures, active site, factors affecting enzyme activity, inhibition and regulation."),
              simulations: ["enzyme"],
            },
            {
              code: "3.4.2.2",
              title: L("DNA und Replikation", "DNA and replication"),
              summary: L("Merkmale der Doppelhelix und Verdopplung der DNA. Im Leistungsfach zusätzlich: DNA selbst isolieren.", "Features of the double helix and DNA replication. Advanced course also: isolating DNA experimentally."),
              simulations: ["dna-replikation"],
            },
            {
              code: "3.4.2.3",
              title: L("Proteinbiosynthese und Mutationen", "Protein biosynthesis and mutations"),
              summary: L("Transkription, Translation, genetischer Code und Folgen von Mutationen. Im Leistungsfach zusätzlich: Unterschiede bei Pro- und Eukaryoten und Wirkung von Antibiotika.", "Transcription, translation, the genetic code and effects of mutations. Advanced course also: differences between prokaryotes and eukaryotes and the action of antibiotics."),
              simulations: ["proteinbiosynthese"],
            },
            {
              code: "3.4.2.4",
              title: L("Genregulation (nur Leistungsfach)", "Gene regulation (advanced course only)"),
              summary: L("Differenzielle Genaktivität und Regulation bei Prokaryoten.", "Differential gene activity and regulation in prokaryotes."),
              simulations: ["genregulation"],
            },
          ],
        },
        {
          code: "3.4.3",
          title: L("Nervensystem", "Nervous system"),
          summary: L("Informationsverarbeitung durch Nervenzellen und Sinne.", "Information processing by nerve cells and senses."),
          parts: [
            {
              code: "3.4.3.1",
              title: L("Nervenzelle und Potenziale", "Neuron and potentials"),
              summary: L("Bau des Motoneurons, Ruhe- und Aktionspotenzial. Im Leistungsfach zusätzlich: kontinuierliche und saltatorische Erregungsleitung.", "Structure of the motor neuron, resting and action potential. Advanced course also: continuous and saltatory conduction."),
              simulations: ["aktionspotenzial"],
            },
            {
              code: "3.4.3.2",
              title: L("Synapse", "Synapse"),
              summary: L("Erregungsübertragung an der Synapse. Im Leistungsfach zusätzlich: Verrechnung erregender und hemmender Signale.", "Transmission at the synapse. Advanced course also: integration of excitatory and inhibitory signals."),
              simulations: ["synapse"],
            },
            {
              code: "3.4.3.3",
              title: L("Sinneszelle und Wahrnehmung", "Sensory cell and perception"),
              summary: L("Reizaufnahme und Transduktion sowie Entstehung der Wahrnehmung im Gehirn. Im Leistungsfach zusätzlich: Second-Messenger-Prinzip an der Lichtsinneszelle.", "Stimulus reception, transduction and how perception arises in the brain. Advanced course also: second messenger principle in photoreceptors."),
              simulations: ["lichtsinneszelle"],
            },
          ],
        },
        {
          code: "3.5.4.2",
          title: L("Hormonsystem (nur Leistungsfach)", "Hormone system (advanced course only)"),
          summary: L("Hormonelle Regelung des Stoffwechsels und Wirkung über Rezeptoren in Membran oder Zellplasma.", "Hormonal control of metabolism and action via membrane or cytoplasmic receptors."),
          simulations: ["blutzucker", "stress-hormone"],
        },
        {
          code: "3.5.4.3",
          title: L("Immunsystem (nur Leistungsfach)", "Immune system (advanced course only)"),
          summary: L("Humorale und zelluläre Abwehr, Vielfalt der Antikörper, MHC, Allergie und Transplantation, HIV mit ELISA-Test und Therapieansätzen.", "Humoral and cellular defence, antibody diversity, MHC, allergy and transplantation, HIV with ELISA test and therapies."),
          simulations: ["immunsystem"],
        },
        {
          code: "3.4.4",
          title: L("Molekularbiologische Verfahren und Gentechnik", "Molecular biology techniques and genetic engineering"),
          summary: L("Werkzeuge der Molekularbiologie und ihre Anwendungen.", "Tools of molecular biology and their applications."),
          parts: [
            {
              code: "3.4.4.1",
              title: L("Werkzeuge, PCR und genetischer Fingerabdruck", "Tools, PCR and DNA profiling"),
              summary: L("Restriktionsenzyme, Plasmide, PCR, Gelelektrophorese und Fingerabdruck. Im Leistungsfach zusätzlich: ein eigenes molekularbiologisches Experiment.", "Restriction enzymes, plasmids, PCR, gel electrophoresis and DNA profiling. Advanced course also: carrying out a molecular biology experiment."),
              simulations: ["gentechnik"],
            },
            {
              code: "3.4.4.2",
              title: L("Transgene Organismen und Bewertung", "Transgenic organisms and evaluation"),
              summary: L("Genübertragung und Selektion, Chancen und Risiken in Medizin und Landwirtschaft. Im Basisfach auch moderne Therapieansätze.", "Gene transfer and selection, opportunities and risks in medicine and agriculture. Basic course also covers modern therapies."),
              simulations: ["gentechnik-nutzen"],
            },
          ],
        },
        {
          code: "3.4.5",
          title: L("Reproduktionsbiologie", "Reproductive biology"),
          summary: L("Geschlechtliche und ungeschlechtliche Fortpflanzung, Klonen, künstliche Befruchtung, Keimbahntherapie und Pränataldiagnostik bewerten. Im Leistungsfach zusätzlich: Präimplantationsdiagnostik und ein moderner Therapieansatz (etwa bei Krebs oder mit Stammzellen).", "Sexual and asexual reproduction; cloning, in-vitro fertilisation, germline therapy and prenatal diagnosis. Advanced course also: preimplantation diagnosis and a modern therapy (e.g. for cancer or with stem cells)."),
          simulations: ["klonen"],
        },
        {
          code: "3.4.6",
          title: L("Evolution und Ökologie", "Evolution and ecology"),
          summary: L("Synthetische Evolutionstheorie und Biodiversität.", "Synthetic theory of evolution and biodiversity."),
          parts: [
            {
              code: "3.4.6.1",
              title: L("Verwandtschaft und Stammbäume", "Relationships and phylogenetic trees"),
              summary: L("Merkmale und DNA-Vergleiche für Stammbäume nutzen. Im Leistungsfach zusätzlich: Homologie und Analogie, Artenvielfalt nach Kriterien ordnen.", "Using morphology and DNA comparisons to build trees. Advanced course also: homology and analogy, ordering species diversity by criteria."),
              simulations: ["verwandtschaft"],
            },
            {
              code: "3.4.6.2",
              title: L("Evolutionsfaktoren", "Factors of evolution"),
              summary: L("Mutation, Rekombination, Selektion und Isolation wirken auf den Genpool. Im Leistungsfach zusätzlich: abiotische und biotische Selektionsfaktoren.", "Mutation, recombination, selection and isolation act on the gene pool. Advanced course also: abiotic and biotic selection pressures."),
              simulations: ["selektion"],
            },
            {
              code: "3.4.6.3",
              title: L("Artbildung", "Speciation"),
              summary: L("Entstehung neuer Arten und Angepasstheiten. Im Leistungsfach zusätzlich: ökologische Einnischung.", "Origin of new species and adaptations. Advanced course also: ecological niche formation."),
              simulations: ["artbildung"],
            },
            {
              code: "3.4.6.4",
              title: L("Biodiversität und Nachhaltigkeit", "Biodiversity and sustainability"),
              summary: L("Vielfalt von Genen, Arten und Ökosystemen und die Verantwortung für ihren Erhalt.", "Diversity of genes, species and ecosystems and responsibility for conserving it."),
              simulations: ["biodiversitaet"],
            },
            {
              code: "3.4.6.5",
              title: L("Evolution des Menschen (nur Leistungsfach)", "Human evolution (advanced course only)"),
              summary: L("Besonderheiten der menschlichen Evolution und Bedeutung der kulturellen Evolution.", "Special features of human evolution and the role of cultural evolution."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
      ],
    },
  ],
};
