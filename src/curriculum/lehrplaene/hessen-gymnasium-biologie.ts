import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Hessen (Lehrplan und Kerncurriculum).
 * Aufbereitung: docs/lehrplaene/hessen-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const hessenGymnasiumBiologie: StateCurriculum = {
  id: "hessen-gymnasium-biologie",
  subject: "biologie",
  slug: L("hessen-gymnasium", "hessen-gymnasium"),
  state: L("Hessen", "Hesse"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Lehrplan und Kerncurriculum",
  grades: [
    {
      grade: 5,
      sourceUrl: "https://kultus.hessen.de",
      note: L("Maßgeblich ist das Kerncurriculum Sek. I; weil es kaum Jahrgänge nennt, folgen Verteilung, Themen und Stunden dem G9-Lehrplan. Codes = Themennummern dieses Lehrplans. Die Unterbereiche sind eigene Gliederung. Entwurf, bitte am Lehrplan prüfen.", "The lower secondary core curriculum is authoritative; because it hardly assigns year groups, the distribution, topics and hours follow the G9 syllabus. Codes are its topic numbers. Subdivisions are our own. Draft, please check against the curriculum."),
      units: [
        {
          code: "5.1",
          title: L("Grundlagen der Naturwissenschaft Biologie (6 Std.)", "Foundations of biology (6 h)"),
          summary: L("Kennzeichen der Lebewesen, Artenvielfalt und Artenschutz, Sammeln und Ordnen, Reiche und Wirbeltierklassen.", "Characteristics of life, species diversity and protection, collecting and classifying, kingdoms and vertebrate classes."),
          parts: [
            {
              code: "5.1.1",
              title: L("Kennzeichen der Lebewesen", "Characteristics of living things"),
              summary: L("Was Biologie untersucht und woran man Lebewesen erkennt.", "What biology studies and how living things are recognised."),
              simulations: ["kennzeichen-lebendiges"],
            },
            {
              code: "5.1.2",
              title: L("Vielfalt ordnen und Artenschutz", "Classifying diversity and protecting species"),
              summary: L("Artbegriff, Aussterben, Ordnen in Reiche und Wirbeltierklassen, Fossilien.", "Species concept, extinction, sorting into kingdoms and vertebrate classes, fossils."),
              simulations: ["biodiversitaet", "bestimmen", "wirbeltiere"],
            },
          ],
        },
        {
          code: "5.2",
          title: L("Das Lebensbild eines Säugetiers (12 Std.)", "Portrait of a mammal (12 h)"),
          summary: L("Gestalt, Verhalten, Abstammung des Hundes, Skelett und Organe, Gebiss und Verdauung sowie Fortpflanzung im Vergleich.", "Body form, behaviour, descent of the dog, skeleton and organs, teeth and digestion, and reproduction compared."),
          simulations: ["verhalten", "haustiere"],
        },
        {
          code: "5.3",
          title: L("Mensch (20 Std.)", "The human (20 h)"),
          summary: L("Bewegung, Ernährung, Blut und Atmung.", "Movement, nutrition, blood and breathing."),
          parts: [
            {
              code: "5.3.1",
              title: L("Körperhaltung und Bewegung", "Posture and movement"),
              summary: L("Bewegungsapparat aus Skelett, Gelenken, Muskeln, Sehnen und Bändern und Haltungsschäden.", "Musculoskeletal system of skeleton, joints, muscles, tendons and ligaments, and posture problems."),
              simulations: ["bewegung"],
            },
            {
              code: "5.3.2",
              title: L("Ernährung und Verdauung", "Nutrition and digestion"),
              summary: L("Nährstoffe und einfache Nachweise, ausgewogene Ernährung, Verdauungsweg und Aufnahme ins Blut.", "Nutrients and simple tests, balanced diet, the digestive tract and absorption into the blood."),
              simulations: ["verdauung", "ernaehrung"],
            },
            {
              code: "5.3.3",
              title: L("Blutkreislauf und Atmung", "Circulation and breathing"),
              summary: L("Atemluft und Atemweg, Herz, Lungen- und Körperkreislauf, Puls und Schäden durch Rauchen.", "Breathed air and airways, the heart, pulmonary and systemic circulation, pulse and harm from smoking."),
              simulations: ["atmung", "herz-kreislauf"],
            },
          ],
        },
        {
          code: "5.4",
          title: L("Der Lebenszyklus einer Blütenpflanze (16 Std.)", "Life cycle of a flowering plant (16 h)"),
          summary: L("Keimung, Organe, Fotosynthese als Wortgleichung, Blüte, Bestäubung, Früchte und Bestimmen.", "Germination, organs, photosynthesis as a word equation, flowers, pollination, fruits and identification."),
          simulations: ["bluetenpflanzen", "bestimmen", "pflanzenorgane"],
        },
      ],
    },
    {
      grade: 6,
      sourceUrl: "https://kultus.hessen.de",
      note: L("Maßgeblich ist das Kerncurriculum Sek. I; weil es kaum Jahrgänge nennt, folgen Verteilung, Themen und Stunden dem G9-Lehrplan. Codes = Themennummern dieses Lehrplans. Entwurf, bitte am Lehrplan prüfen.", "The lower secondary core curriculum is authoritative; because it hardly assigns year groups, the distribution, topics and hours follow the G9 syllabus. Codes are its topic numbers. Draft, please check against the curriculum."),
      units: [
        {
          code: "6.1",
          title: L("Sexualität des Menschen (12 Std.)", "Human sexuality (12 h)"),
          summary: L("Geschlechtsmerkmale, Pubertät, Zeugung, Entwicklung vor der Geburt, Geburt, Familienplanung und Schutz vor Missbrauch.", "Sex characteristics, puberty, conception, prenatal development, birth, family planning and protection from abuse."),
          simulations: ["zyklus"],
        },
        {
          code: "6.2",
          title: L("Angepasstheit: Vögel oder Fische (22 Std.)", "Adaptation: birds or fish (22 h)"),
          summary: L("Eine Gruppe vertieft (Leichtbau und Feder oder Stromlinie, Kiemen, Schwimmblase), Wanderung, Orientierung und Fortpflanzung.", "One group in depth (lightweight construction and feathers, or streamlining, gills and swim bladder), migration, orientation and reproduction."),
          simulations: ["wirbeltiere", "vogelflug"],
        },
        {
          code: "6.3",
          title: L("Angepasstheit: Reptilien (8 Std.)", "Adaptation: reptiles (8 h)"),
          summary: L("Wechselwarme Tiere, Temperaturregulation, Wärmesinn und ausgestorbene Saurier.", "Ectothermic animals, temperature regulation, heat sense and extinct dinosaurs."),
          simulations: ["wirbeltiere"],
        },
        {
          code: "6.4",
          title: L("Angepasstheit: Amphibien (8 Std.)", "Adaptation: amphibians (8 h)"),
          summary: L("Haut- und Lungenatmung, Metamorphose, Brutpflege und Gefährdung.", "Skin and lung breathing, metamorphosis, parental care and threats."),
          simulations: ["wirbeltiere"],
        },
        {
          code: "6.5",
          title: L("Haltung und Pflege von Tieren (4 Std.)", "Keeping and caring for animals (4 h)"),
          summary: L("Artgerechte Haltung von Heim- und Nutztieren und Verantwortung.", "Species-appropriate keeping of pets and farm animals, and responsibility."),
          simulations: ["haustiere"],
        },
      ],
    },
    {
      grade: 7,
      sourceUrl: "https://kultus.hessen.de",
      note: L("Maßgeblich ist das Kerncurriculum Sek. I; weil es kaum Jahrgänge nennt, folgen Verteilung, Themen und Stunden dem G9-Lehrplan. Codes = Themennummern dieses Lehrplans. Im G9-Lehrplan folgt Biologie auf Jahrgang 7 erst wieder in Jahrgang 9. Entwurf, bitte am Lehrplan prüfen.", "The lower secondary core curriculum is authoritative; because it hardly assigns year groups, the distribution, topics and hours follow the G9 syllabus. Codes are its topic numbers. In this syllabus biology resumes in year 9 after year 7. Draft, please check against the curriculum."),
      units: [
        {
          code: "7.1",
          title: L("Zellen und Gewebe – Einführung in die Mikroskopie (16 Std.)", "Cells and tissues: introduction to microscopy (16 h)"),
          summary: L("Mikroskopieren, Pflanzen- und Tierzellen vergleichen, Einzeller und Bakterien.", "Using the microscope, comparing plant and animal cells, single-celled organisms and bacteria."),
          simulations: ["zelle-mikroskop", "einzeller"],
        },
        {
          code: "7.2",
          title: L("Fotosynthese und Zellatmung (14 Std.)", "Photosynthesis and respiration (14 h)"),
          summary: L("Versuche zum Lichtbedarf und Einflüssen auf die Fotosynthese, Nachweise, Wortgleichung und Atmung der Pflanzen.", "Experiments on light and other factors, chemical tests, the word equation and respiration in plants."),
          simulations: ["fotosynthese-faktoren", "zellatmung"],
        },
        {
          code: "7.3",
          title: L("Ökosystem: Wald oder Gewässer (24 Std.)", "Ecosystem: forest or water body (24 h)"),
          summary: L("Ein Lebensraum wird untersucht.", "One habitat is investigated."),
          parts: [
            {
              code: "7.3.1",
              title: L("Lebensraum und Arten erkunden", "Exploring habitat and species"),
              summary: L("Aufbau von Wald oder Gewässer, typische Arten, Exkursion und Überblick über die Reiche.", "Structure of forest or water body, typical species, field trip and overview of the kingdoms."),
              simulations: ["wald", "gewaesser"],
            },
            {
              code: "7.3.2",
              title: L("Beziehungen, Nahrungsnetze und Stoffkreisläufe", "Relationships, food webs and matter cycles"),
              summary: L("Räuber und Beute, Parasitismus, Symbiose, Nahrungsketten, Kreisläufe und abiotische Faktoren.", "Predators and prey, parasitism, symbiosis, food chains, cycles and abiotic factors."),
              simulations: ["nahrungsnetz", "raeuber-beute", "parasiten"],
            },
            {
              code: "7.3.3",
              title: L("Bedeutung und Naturschutz", "Importance and conservation"),
              summary: L("Nutzen des Ökosystems, Schädigungen und Biotop- und Artenschutz.", "Value of the ecosystem, damage and protection of habitats and species."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: "https://kultus.hessen.de",
      note: L("Maßgeblich ist das Kerncurriculum Sek. I; weil es kaum Jahrgänge nennt, folgen Verteilung, Themen und Stunden dem G9-Lehrplan. Codes = Themennummern dieses Lehrplans. Die Zeilen „KC“ sind eigene Codes für Inhalte des Kerncurriculums bis Ende 9/10; ihre Zuordnung zu Jahrgang 9 ist eine Annahme. Entwurf, bitte am Lehrplan prüfen.", "The lower secondary core curriculum is authoritative; because it hardly assigns year groups, the distribution, topics and hours follow the G9 syllabus. Codes are its topic numbers. Rows “KC” use our own codes for core curriculum content due by years 9/10; placing them in year 9 is an assumption. Draft, please check against the curriculum."),
      units: [
        {
          code: "9.1",
          title: L("Aufnahme und Verarbeitung von Informationen: Auge oder Ohr (14 Std.)", "Receiving and processing information: eye or ear (14 h)"),
          summary: L("Ein Sinnesorgan und das Nervensystem.", "One sense organ and the nervous system."),
          parts: [
            {
              code: "9.1.1",
              title: L("Auge", "Eye"),
              summary: L("Bau, Abbildung, Akkommodation, Fehlsichtigkeit, Netzhaut und Schutz.", "Structure, image formation, accommodation, vision defects, retina and protection."),
              simulations: ["auge"],
            },
            {
              code: "9.1.2",
              title: L("Ohr", "Ear"),
              summary: L("Schallleitung, Haarzellen, Gleichgewichtssinn und Schutz.", "Sound conduction, hair cells, sense of balance and protection."),
              simulations: ["ohr"],
            },
            {
              code: "9.1.3",
              title: L("Nervensystem, Störungen und Drogen", "Nervous system, disorders and drugs"),
              summary: L("Aufgaben des Großhirns und Wirkung von Narkose, Medikamenten, Giften und Drogen.", "Functions of the cerebrum and effects of anaesthesia, medicines, toxins and drugs."),
              simulations: ["gehirn-lernen"],
            },
          ],
        },
        {
          code: "9.2",
          title: L("Blut und Immunsystem (14 Std.)", "Blood and immune system (14 h)"),
          summary: L("Blutbestandteile, Gerinnung, Blutgruppen, Immunabwehr, Impfung sowie HIV und AIDS.", "Blood components, clotting, blood groups, immune defence, vaccination, HIV and AIDS."),
          simulations: ["immunsystem", "blut"],
        },
        {
          code: "9.3",
          title: L("Sexualität und Hormone (12 Std.)", "Sexuality and hormones (12 h)"),
          summary: L("Hormonelle Steuerung von Pubertät und Zyklus, Familienplanung, Verhütung, Schwangerschaft und sexuelle Lebensformen.", "Hormonal control of puberty and the cycle, family planning, contraception, pregnancy and sexual orientations."),
          simulations: ["zyklus"],
        },
        {
          code: "9.4",
          title: L("Vererbung (14 Std.)", "Inheritance (14 h)"),
          summary: L("Keimzellen, Erbgänge, genetisch bedingte Erkrankungen und Gentechnik.", "Gametes, inheritance, genetic disorders and genetic engineering."),
          parts: [
            {
              code: "9.4.1",
              title: L("Mitose, Meiose und Chromosomen", "Mitosis, meiosis and chromosomes"),
              summary: L("Zellteilungen, Keimzellbildung, Karyogramm und Abweichungen der Chromosomenzahl.", "Cell divisions, gamete formation, karyogram and changes in chromosome number."),
              simulations: ["mitose", "meiose"],
            },
            {
              code: "9.4.2",
              title: L("Erbgänge und Stammbäume", "Inheritance patterns and pedigrees"),
              summary: L("Dominant und rezessiv, Kreuzungen und Stammbäume, Erbkrankheiten.", "Dominant and recessive, crosses and pedigrees, hereditary diseases."),
              simulations: ["mendel", "humangenetik"],
            },
            {
              code: "9.4.3",
              title: L("Methoden der Gentechnik", "Methods of genetic engineering"),
              summary: L("Gentest, Gentherapie und Klonen und ethische Fragen.", "Genetic testing, gene therapy, cloning and ethical questions."),
              simulations: ["gentechnik-nutzen", "klonen"],
            },
          ],
        },
        {
          code: "KC",
          title: L("Kerncurriculum: weitere Inhalte bis Ende 9/10", "Core curriculum: further content by the end of years 9/10"),
          summary: L("Inhalte des Kerncurriculums, die im G9-Lehrplan nicht oder nur am Rand stehen.", "Core curriculum content that the G9 syllabus covers only marginally or not at all."),
          parts: [
            {
              code: "KC.1",
              title: L("Evolution und Abstammung", "Evolution and descent"),
              summary: L("Variabilität, Mutation, Rekombination und Selektion, Veränderung von Arten, Stammbäume und Abstammung des Menschen.", "Variation, mutation, recombination and selection, change of species, phylogenetic trees and human descent."),
              simulations: ["selektion", "verwandtschaft", "evolution-mensch"],
            },
            {
              code: "KC.2",
              title: L("Verhalten", "Behaviour"),
              summary: L("Verhalten bei Tieren und Menschen, auch innerhalb und zwischen Arten.", "Behaviour of animals and humans, within and between species."),
              simulations: ["verhalten"],
            },
            {
              code: "KC.3",
              title: L("Regulation, Hormone und Stoffkreisläufe", "Regulation, hormones and matter cycles"),
              summary: L("Regelkreise, Hormone als Botenstoffe, globale Kreisläufe wie der Kohlenstoffkreislauf und Bakterien und Viren.", "Control loops, hormones as messengers, global cycles such as the carbon cycle, bacteria and viruses."),
              simulations: ["blutzucker", "nahrungsnetz", "stress-hormone", "bakterien-viren"],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://kultus.hessen.de",
      note: L("Kerncurriculum gymnasiale Oberstufe. Grund- und Leistungskurs sind zusammengefasst; Codes = Themenfelder. E.1–E.3 sind verbindlich. Die Zuordnung der Einführungsphase zu Jahrgang 11 ist eine Annahme (G9-Zählung). Entwurf, bitte am Lehrplan prüfen.", "Upper school core curriculum. Basic and advanced courses are combined; codes are topic fields. E.1–E.3 are compulsory. Assigning the introductory phase to year 11 is an assumption (G9 count). Draft, please check against the curriculum."),
      units: [
        {
          code: "E.1",
          title: L("Struktur und Funktion von Zellen", "Structure and function of cells"),
          summary: L("Organisationsstufen, Zelltypen, Organellen, Endosymbiose, Biomembran und Stofftransport.", "Levels of organisation, cell types, organelles, endosymbiosis, biomembranes and transport."),
          parts: [
            {
              code: "E.1.1",
              title: L("Zelltypen und Organellen", "Cell types and organelles"),
              summary: L("Kennzeichen des Lebens, pro- und eukaryotische Zellen unter dem Mikroskop, Organellen und Einzeller bis Vielzeller.", "Characteristics of life, prokaryotic and eukaryotic cells under the microscope, organelles, unicellular to multicellular."),
              simulations: ["zelle-mikroskop", "entstehung-leben"],
            },
            {
              code: "E.1.2",
              title: L("Biomembran, Osmose und Transport", "Biomembrane, osmosis and transport"),
              summary: L("Lipide und Kohlenhydrate, Membranmodelle, Diffusion, Osmose, Plasmolyse, aktiver und passiver Transport, Endo- und Exozytose.", "Lipids and carbohydrates, membrane models, diffusion, osmosis, plasmolysis, active and passive transport, endo- and exocytosis."),
              simulations: ["osmose", "biomembran"],
            },
          ],
        },
        {
          code: "E.2",
          title: L("Struktur und Funktion von Proteinen und Enzymen", "Structure and function of proteins and enzymes"),
          summary: L("Proteinaufbau, Enzymwirkung, Einflussfaktoren, Hemmung und Enzyme im Alltag.", "Protein structure, enzyme action, influencing factors, inhibition and enzymes in daily life."),
          simulations: ["enzyme"],
        },
        {
          code: "E.3",
          title: L("Humanbiologische Aspekte der Zellbiologie", "Human aspects of cell biology"),
          summary: L("Zellzyklus, Mitose und Meiose, Trisomie 21, Geschlechtsfestlegung, frühe Entwicklung und embryonale Schädigungen.", "Cell cycle, mitosis and meiosis, trisomy 21, sex determination, early development and embryonic damage."),
          simulations: ["mitose", "meiose"],
        },
        {
          code: "E.4",
          title: L("Entwicklungsbiologie A – Tierentwicklung (nicht verbindlich)", "Developmental biology A: animals (optional)"),
          summary: L("Zellteilung, Differenzierung und Gestaltbildung an Beispielen und Modellorganismen.", "Cell division, differentiation and morphogenesis with examples and model organisms."),
        },
        {
          code: "E.5",
          title: L("Entwicklungsbiologie B – Pflanzenentwicklung (nicht verbindlich)", "Developmental biology B: plants (optional)"),
          summary: L("Wachstum und Differenzierung bei Pflanzen, Meristeme und Signale zwischen Zellen.", "Growth and differentiation in plants, meristems and signalling between cells."),
        },
      ],
    },
    {
      grade: 12,
      sourceUrl: "https://kultus.hessen.de",
      note: L("Kerncurriculum gymnasiale Oberstufe. Grund- und Leistungskurs sind zusammengefasst; Codes = Themenfelder. Q1: verbindlich Q1.1–Q1.3; Q2: verbindlich Q2.1 und Q2.3; Schwerpunkte legt ein Erlass fest. Entwurf, bitte am Lehrplan prüfen.", "Upper school core curriculum. Basic and advanced courses are combined; codes are topic fields. Q1: Q1.1–Q1.3 compulsory; Q2: Q2.1 and Q2.3 compulsory; priorities are set by decree. Draft, please check against the curriculum."),
      units: [
        {
          code: "Q1.1",
          title: L("Speicherung und Realisierung genetischer Information", "Storage and expression of genetic information"),
          summary: L("DNA, Replikation, Proteinbiosynthese, Code-Sonne, Genmutationen und Rekombination.", "DNA, replication, protein synthesis, the codon wheel, gene mutations and recombination."),
          simulations: ["dna-replikation", "proteinbiosynthese"],
        },
        {
          code: "Q1.2",
          title: L("Gene und Gentechnik", "Genes and genetic engineering"),
          summary: L("Transkriptionsfaktoren, DNA-Methylierung, PCR und Gelelektrophorese. Im Leistungskurs zusätzlich: Histonmodifikation, Bakterien, Plasmide, Klonierung, GVO und RNA-Interferenz.", "Transcription factors, DNA methylation, PCR and gel electrophoresis. Advanced course also: histone modification, bacteria, plasmids, cloning, GMOs and RNA interference."),
          simulations: ["gentechnik", "epigenetik"],
        },
        {
          code: "Q1.3",
          title: L("Humangenetik", "Human genetics"),
          summary: L("Stammbäume, Gentest und Beratung, Gentherapie. Im Leistungskurs zusätzlich: Krebsgene und personalisierte Medizin.", "Pedigrees, genetic testing and counselling, gene therapy. Advanced course also: cancer genes and personalised medicine."),
          simulations: ["mendel", "humangenetik"],
        },
        {
          code: "Q1.4",
          title: L("Anwendungsgebiete der Gentechnik und ihre Herausforderungen (nicht verbindlich)", "Applications of genetic engineering and their challenges (optional)"),
          summary: L("Präimplantationsdiagnostik und Ethik. Im Leistungskurs zusätzlich: CRISPR/Cas, Chancen und Risiken und Medikamentenherstellung.", "Preimplantation diagnosis and ethics. Advanced course also: CRISPR/Cas, benefits and risks, drug production."),
          simulations: ["gentechnik-nutzen"],
        },
        {
          code: "Q1.5",
          title: L("Modelle zur Steuerung der Genaktivität (nicht verbindlich)", "Models of gene activity control (optional)"),
          summary: L("Krebs als unkontrollierte Zellteilung. Im Leistungskurs zusätzlich: Telomere, Alterung, Genaktivität in der Entwicklung und Homöobox-Gene.", "Cancer as uncontrolled cell division. Advanced course also: telomeres, ageing, gene activity during development, homeobox genes."),
          simulations: ["krebs"],
        },
        {
          code: "Q2.1",
          title: L("Entstehung und Entwicklung des Lebens", "Origin and development of life"),
          summary: L("Evolutionsbelege und -faktoren, synthetische Theorie, Stammbäume, Ursachen und Anpassungswert von Verhalten. Im Leistungskurs zusätzlich: Evolution des Menschen und Primatenverhalten.", "Evidence and factors of evolution, synthetic theory, trees, causes and adaptive value of behaviour. Advanced course also: human evolution and primate behaviour."),
          simulations: ["selektion", "artbildung", "verwandtschaft", "evolution-mensch", "verhalten"],
        },
        {
          code: "Q2.2",
          title: L("Spannungsfeld Evolutionstheorie (nicht verbindlich)", "Debates around evolutionary theory (optional)"),
          summary: L("Ethische Fragen und Verhältnis von Wissenschaft und Religion. Im Leistungskurs zusätzlich: Missbrauch der Evolutionstheorie.", "Ethical questions and the relation of science and religion. Advanced course also: misuse of evolutionary theory."),
        },
        {
          code: "Q2.3",
          title: L("Neurobiologie", "Neurobiology"),
          summary: L("Nervenzellen und Synapsen.", "Neurons and synapses."),
          parts: [
            {
              code: "Q2.3.1",
              title: L("Nervenzelle und Potenziale", "Neuron and potentials"),
              summary: L("Ruhe- und Aktionspotenzial, Erregungsleitung und Messverfahren.", "Resting and action potential, conduction and measurement."),
              simulations: ["aktionspotenzial"],
            },
            {
              code: "Q2.3.2",
              title: L("Synapsen und Stoffwirkungen", "Synapses and drug effects"),
              summary: L("Acetylcholin-Synapse, neuromuskuläre Synapse und Gifte. Im Leistungskurs zusätzlich: EPSP, IPSP und Summation.", "Acetylcholine synapse, neuromuscular synapse and toxins. Advanced course also: EPSP, IPSP and summation."),
              simulations: ["synapse"],
            },
            {
              code: "Q2.3.3",
              title: L("Hormone, Lernen und Störungen (Leistungskurs)", "Hormones, learning and disorders (advanced course)"),
              summary: L("Rezeptorpotenzial und Sinneszellen, Hormonwirkung, Lernen, neurologische Erkrankungen und bildgebende Verfahren.", "Receptor potential and sensory cells, hormone action, learning, neurological diseases and imaging methods."),
              simulations: ["gehirn-lernen", "stress-hormone", "lichtsinneszelle"],
            },
          ],
        },
        {
          code: "Q2.4",
          title: L("Sinnesorgane und Gehirn (nicht verbindlich)", "Sense organs and brain (optional)"),
          summary: L("Aufbau und Signalumwandlung eines Sinnesorgans. Im Leistungskurs zusätzlich: Aufbau und Funktion des Gehirns.", "Structure and signal transduction of a sense organ. Advanced course also: structure and function of the brain."),
          simulations: ["gehirn-lernen"],
        },
      ],
    },
    {
      grade: 13,
      sourceUrl: "https://kultus.hessen.de",
      note: L("Kerncurriculum gymnasiale Oberstufe. Grund- und Leistungskurs sind zusammengefasst; Codes = Themenfelder. Q3: verbindlich Q3.1 und Q3.2; Q4: verbindlich Q4.1. Entwurf, bitte am Lehrplan prüfen.", "Upper school core curriculum. Basic and advanced courses are combined; codes are topic fields. Q3: Q3.1 and Q3.2 compulsory; Q4: Q4.1 compulsory. Draft, please check against the curriculum."),
      units: [
        {
          code: "Q3.1",
          title: L("Strukturen und Zusammenhänge in Ökosystemen", "Structures and relationships in ecosystems"),
          summary: L("Biotop, Biozönose, abiotische und biotische Faktoren, Nische, Kohlenstoffkreislauf, Energiefluss und Artenerfassung. Im Leistungskurs zusätzlich: Stickstoffkreislauf, Populationswachstum, r- und K-Strategien.", "Biotope, community, abiotic and biotic factors, niche, carbon cycle, energy flow and species surveys. Advanced course also: nitrogen cycle, population growth, r and K strategies."),
          simulations: ["oekologische-nische", "nahrungsnetz", "raeuber-beute", "populationswachstum", "stickstoffkreislauf"],
        },
        {
          code: "Q3.2",
          title: L("Fotosynthese und Grundlagen der Zellatmung", "Photosynthesis and basics of respiration"),
          summary: L("Aufbauender und abbauender Stoffwechsel.", "Anabolic and catabolic metabolism."),
          parts: [
            {
              code: "Q3.2.1",
              title: L("Fotosynthese", "Photosynthesis"),
              summary: L("Blatt und Chloroplast, Absorptionsspektren, Chromatografie, Außenfaktoren, Licht- und Dunkelreaktionen. Im Leistungskurs zusätzlich: Lichtsammelkomplex, Z-Schema, C4-Pflanzen und Tracer-Methode.", "Leaf and chloroplast, absorption spectra, chromatography, external factors, light-dependent and Calvin cycle reactions. Advanced course also: light-harvesting complex, Z scheme, C4 plants, tracer method."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "Q3.2.2",
              title: L("Zellatmung und Regulation", "Respiration and regulation"),
              summary: L("Mitochondrium, Glykolyse bis Atmungskette, Bilanz, chemiosmotische ATP-Bildung und Regulation. Im Leistungskurs zusätzlich: Atmungskette im Energiemodell und Gärungen.", "Mitochondrion, glycolysis to respiratory chain, balance, chemiosmotic ATP formation and regulation. Advanced course also: energy model of the respiratory chain and fermentation."),
              simulations: ["zellatmung"],
            },
          ],
        },
        {
          code: "Q3.3",
          title: L("Adaptationen von Pflanzen und Tieren an ihre Umwelt (nicht verbindlich)", "Adaptations of plants and animals to their environment (optional)"),
          summary: L("Thermoregulation und Wasserhaushalt der Pflanzen. Im Leistungskurs zusätzlich: Torpor und Winterschlaf.", "Thermoregulation and plant water balance. Advanced course also: torpor and hibernation."),
          simulations: ["angepasstheit"],
        },
        {
          code: "Q4.1",
          title: L("Einfluss des Menschen auf Ökosysteme, Nachhaltigkeit, Biodiversität", "Human impact on ecosystems, sustainability, biodiversity"),
          summary: L("Folgen des Treibhauseffekts, Ökosystemmanagement, Biodiversität und Naturschutz. Im Leistungskurs zusätzlich: ökologischer Fußabdruck und hormonartig wirkende Substanzen.", "Effects of the greenhouse effect, ecosystem management, biodiversity and conservation. Advanced course also: ecological footprint and endocrine disruptors."),
          simulations: ["biodiversitaet"],
        },
        {
          code: "Q4.2",
          title: L("Dynamik von Lebensgemeinschaften (nicht verbindlich)", "Dynamics of communities (optional)"),
          summary: L("Sukzession. Im Leistungskurs zusätzlich: Artenvielfalt im Verlauf der Sukzession.", "Succession. Advanced course also: species diversity during succession."),
        },
      ],
    },
  ],
};
