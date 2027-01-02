import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Rheinland-Pfalz (Lehrplan).
 * Aufbereitung: docs/lehrplaene/rheinland-pfalz-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const rheinlandPfalzGymnasiumBiologie: StateCurriculum = {
  id: "rheinland-pfalz-gymnasium-biologie",
  subject: "biologie",
  slug: L("rheinland-pfalz-gymnasium", "rhineland-palatinate-gymnasium"),
  state: L("Rheinland-Pfalz", "Rhineland-Palatinate"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Lehrplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://bm.rlp.de/",
      note: L("Naturwissenschaften (NaWi) 5/6 ist ein Fächerverbund; erfasst sind nur die biologischen Inhalte der Themenfelder, TF 6 (Geräte) und TF 7 (Stoffe) entfallen. Unterbereiche sind eigene Gliederung. Entwurf, bitte am Lehrplan prüfen.", "Science (NaWi) 5/6 is a combined subject; only biological content is captured, topic fields 6 (devices) and 7 (substances) are omitted. Subdivisions are our own. Draft, please check against the curriculum."),
      units: [
        {
          code: "TF1",
          title: L("Themenfeld 1: Von den Sinnen zum Messen (biologischer Anteil)", "Topic field 1: from senses to measuring (biological part)"),
          summary: L("Sinnesorgane und ihre Grenzen, Wahrnehmung im Gehirn und Gesunderhaltung der Sinne.", "Sense organs and their limits, perception in the brain and keeping the senses healthy."),
          simulations: ["sinne"],
        },
        {
          code: "TF2",
          title: L("Themenfeld 2: Vom ganz Kleinen und ganz Großen (biologischer Anteil)", "Topic field 2: from the very small to the very large (biological part)"),
          summary: L("Zellen als Grundbausteine, Organellen im Lichtmikroskop und Arbeit mit dem Mikroskop.", "Cells as basic units, organelles under the light microscope and working with a microscope."),
          simulations: ["zelle-mikroskop"],
        },
        {
          code: "TF3",
          title: L("Themenfeld 3: Bewegung zu Wasser, zu Lande und in der Luft (biologischer Anteil)", "Topic field 3: movement in water, on land and in air (biological part)"),
          summary: L("Skelett, Gelenke und Muskeln als Gegenspieler, Energie aus Nährstoffen und Angepasstheit an Bewegung.", "Skeleton, joints and antagonistic muscles, energy from nutrients and adaptations for movement."),
          simulations: ["bewegung", "vogelflug", "skelett"],
        },
        {
          code: "TF4",
          title: L("Themenfeld 4: Pflanzen – Tiere – Lebensräume", "Topic field 4: plants, animals and habitats"),
          summary: L("Lebewesen ordnen, Nahrungsbeziehungen, Angepasstheit, Züchtung, Haltung und Artenschutz.", "Classifying organisms, food relationships, adaptation, breeding, animal husbandry and species protection."),
          parts: [
            {
              code: "TF4.1",
              title: L("Lebensräume und Nahrungsbeziehungen", "Habitats and food relationships"),
              summary: L("Nahrungsketten und -netze, Räuber und Beute, Angepasstheit und Arten bestimmen.", "Food chains and webs, predator and prey, adaptation and identifying species."),
              simulations: ["nahrungsnetz", "bestimmen"],
            },
            {
              code: "TF4.2",
              title: L("Nutz- und Haustiere, Züchtung und Schutz", "Domestic animals, breeding and protection"),
              summary: L("Vom Wildtier zum Haustier, artgerechte Haltung und Verantwortung für die Natur.", "From wild animal to pet, species-appropriate keeping and responsibility for nature."),
              simulations: ["haustiere"],
            },
          ],
        },
        {
          code: "TF5",
          title: L("Themenfeld 5: Sonne – Wetter – Jahreszeiten (biologischer Anteil)", "Topic field 5: sun, weather and seasons (biological part)"),
          summary: L("Pflanzenorgane und Fotosynthese, Keimen, Blühen und Fruchten im Jahreslauf und Überwinterung.", "Plant organs and photosynthesis, germination, flowering and fruiting over the year, and overwintering."),
          simulations: ["bluetenpflanzen", "fotosynthese-faktoren", "angepasstheit", "pflanzenorgane"],
        },
        {
          code: "TF8",
          title: L("Themenfeld 8: Körper und Gesundheit", "Topic field 8: body and health"),
          summary: L("Organsysteme, Ernährung und Entwicklung zum Erwachsenen.", "Organ systems, nutrition and growing up."),
          parts: [
            {
              code: "TF8.1",
              title: L("Atmung, Kreislauf und Belastung", "Breathing, circulation and exercise"),
              summary: L("Lunge, Herz und Blutgefäße, Puls und Atemfrequenz und Wirkung von Training.", "Lungs, heart and vessels, pulse and breathing rate, effects of training."),
              simulations: ["atmung", "herz-kreislauf"],
            },
            {
              code: "TF8.2",
              title: L("Verdauung und Ernährung", "Digestion and nutrition"),
              summary: L("Verdauungsorgane, Nährstoffe, Vitamine und Mineralstoffe und Folgen einseitiger Ernährung.", "Digestive organs, nutrients, vitamins and minerals, consequences of an unbalanced diet."),
              simulations: ["verdauung", "ernaehrung"],
            },
            {
              code: "TF8.3",
              title: L("Pubertät, Sexualität und Entwicklung", "Puberty, sexuality and development"),
              summary: L("Geschlechtsmerkmale, Zyklus, Keimzellen, Befruchtung, Schwangerschaft, Verhütung und Schutz vor Missbrauch.", "Sex characteristics, cycle, gametes, fertilisation, pregnancy, contraception and protection from abuse."),
              simulations: ["zyklus"],
            },
          ],
        },
      ],
    },
    {
      grade: 7,
      toGrade: 10,
      sourceUrl: "https://bm.rlp.de/",
      note: L("Biologie 7–10 hat zwölf Themenfelder in empfohlener Reihenfolge ohne Jahrgangsstufen; sie stehen hier gemeinsam. Entwurf, bitte am Lehrplan prüfen.", "Biology 7–10 has twelve topic fields in a suggested order without year groups; they are listed together here. Draft, please check against the curriculum."),
      units: [
        {
          code: "TF1",
          title: L("Themenfeld 1: Vielfalt", "Topic field 1: diversity"),
          summary: L("Kennzeichen des Lebendigen, Systematik und Artenkenntnis, Biodiversität.", "Characteristics of life, classification and species knowledge, biodiversity."),
          simulations: ["biodiversitaet", "bestimmen", "kennzeichen-lebendiges"],
        },
        {
          code: "TF2",
          title: L("Themenfeld 2: Vielfalt und Veränderung", "Topic field 2: diversity and change"),
          summary: L("Mutation, Variabilität und Selektion, Stammbäume und Evolutionstheorie.", "Mutation, variation and selection, phylogenetic trees and the theory of evolution."),
          simulations: ["selektion", "verwandtschaft"],
        },
        {
          code: "TF3",
          title: L("Themenfeld 3: Organismus, Organe, Zellen – Versorgung mit Stoffen und Energie", "Topic field 3: organism, organs, cells: supply of matter and energy"),
          summary: L("Atmung, Verdauung und Blutkreislauf versorgen die Zellen; Zellatmung und Oberflächenvergrößerung.", "Breathing, digestion and circulation supply the cells; cellular respiration and surface enlargement."),
          simulations: ["atmung", "verdauung", "herz-kreislauf"],
        },
        {
          code: "TF4",
          title: L("Themenfeld 4: Pflanze, Pflanzenorgane, Pflanzenzellen – Licht ermöglicht Stoffaufbau", "Topic field 4: plants, organs, cells: light drives synthesis"),
          summary: L("Pflanzenzellen mikroskopieren, Fotosynthese experimentell untersuchen und Naturstoffe nutzen.", "Examining plant cells, investigating photosynthesis experimentally and using natural substances."),
          simulations: ["fotosynthese-faktoren", "zelle-mikroskop"],
        },
        {
          code: "TF5",
          title: L("Themenfeld 5: Ökosysteme im Wandel", "Topic field 5: changing ecosystems"),
          summary: L("Umweltfaktoren, Trophiestufen, Stoffkreisläufe, Nachhaltigkeit und Eingriffe des Menschen.", "Environmental factors, trophic levels, matter cycles, sustainability and human impact."),
          simulations: ["nahrungsnetz", "oekologische-nische", "biodiversitaet", "klimawandel-lebewesen", "wald", "gewaesser"],
        },
        {
          code: "TF6",
          title: L("Themenfeld 6: Erwachsen werden", "Topic field 6: growing up"),
          summary: L("Hormone, Zyklus, Befruchtung, Sexualität, Verhütung und Verantwortung.", "Hormones, menstrual cycle, fertilisation, sexuality, contraception and responsibility."),
          simulations: ["zyklus"],
        },
        {
          code: "TF7",
          title: L("Themenfeld 7: Informationen empfangen, verarbeiten, speichern", "Topic field 7: receiving, processing and storing information"),
          summary: L("Ein Sinnesorgan, Nervenzelle und Synapse, Gehirn, Lernen und Wirkung von Drogen.", "A sense organ, neuron and synapse, brain, learning and the effects of drugs."),
          simulations: ["auge", "synapse", "gehirn-lernen"],
        },
        {
          code: "TF8",
          title: L("Themenfeld 8: Sport und Ernährung – Energiebilanz des Körpers", "Topic field 8: sport and nutrition: the body’s energy balance"),
          summary: L("Energiebilanz, ATP, Zellatmung, Bau und Arbeit des Muskels und Training.", "Energy balance, ATP, respiration, muscle structure and work, and training."),
          simulations: ["bewegung", "blutzucker", "zellatmung"],
        },
        {
          code: "TF9",
          title: L("Themenfeld 9: Krankheitserreger erkennen und abwehren", "Topic field 9: recognising and fighting pathogens"),
          summary: L("Erregertypen, Immunreaktion, Impfung, Antibiotika und Resistenz.", "Types of pathogens, immune response, vaccination, antibiotics and resistance."),
          simulations: ["immunsystem", "bakterien-viren"],
        },
        {
          code: "TF10",
          title: L("Themenfeld 10: Individualität und Entwicklung", "Topic field 10: individuality and development"),
          summary: L("Vom Gen zum Merkmal, DNA, Meiose, Befruchtung, Erbgänge und Kreuzungsschemata.", "From gene to trait, DNA, meiosis, fertilisation, inheritance and Punnett squares."),
          simulations: ["meiose", "mendel", "proteinbiosynthese"],
        },
        {
          code: "TF11",
          title: L("Themenfeld 11: Biowissenschaften und Gesellschaft", "Topic field 11: life sciences and society"),
          summary: L("Gentechnik, Gendiagnostik und Reproduktionsmedizin beurteilen.", "Assessing genetic engineering, genetic diagnostics and reproductive medicine."),
        },
        {
          code: "TF12",
          title: L("Themenfeld 12: Biologische Anthropologie", "Topic field 12: biological anthropology"),
          summary: L("Menschwerdung, Verhalten als Erbe der Evolution, kulturelle Evolution und Folgen menschlichen Handelns.", "Human origins, behaviour as an evolutionary legacy, cultural evolution and consequences of human action."),
          simulations: ["evolution-mensch"],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://bm.rlp.de/",
      note: L("Einführungsphase: die drei dafür gekennzeichneten Pflichtbausteine. Codes sind eigene Kurzcodes (LT = Leitthema). Grund- und Leistungsfach sind zusammengefasst. Entwurf, bitte am Lehrplan prüfen.", "Introductory phase: the three modules marked for it. Codes are our own (LT = core theme). Basic and advanced course are combined. Draft, please check against the curriculum."),
      units: [
        {
          code: "LT1",
          title: L("Leitthema 1: Leben und Energie (Einführungsphase)", "Core theme 1: life and energy (introductory phase)"),
          summary: L("Bausteine der Einführungsphase: Biosysteme, Biomembran und Enzyme.", "Introductory-phase modules: biosystems, biomembranes and enzymes."),
          parts: [
            {
              code: "LT1.1",
              title: L("Biosysteme und ihre Eigenschaften", "Biosystems and their properties"),
              summary: L("Kennzeichen des Lebendigen, Zellbau im Licht- und Elektronenmikroskop, Zelltypen, Mitose und Zellzyklus. Im Leistungsfach zusätzlich: Systematik, Zelldifferenzierung und Endosymbiontentheorie.", "Characteristics of life, cell structure in light and electron microscopy, cell types, mitosis and cell cycle. Advanced course also: classification, cell differentiation and endosymbiosis."),
              simulations: ["zelle-mikroskop", "mitose"],
            },
            {
              code: "LT1.2",
              title: L("Biomembranen und Stofftransport", "Biomembranes and transport"),
              summary: L("Fluid-Mosaik-Modell, Transportvorgänge, Endo- und Exozytose. Im Leistungsfach zusätzlich: neuere Membranmodelle, Zellkommunikation, sekundär aktiver Transport.", "Fluid mosaic model, transport processes, endo- and exocytosis. Advanced course also: recent membrane models, cell communication, secondary active transport."),
              simulations: ["osmose", "biomembran"],
            },
            {
              code: "LT1.3",
              title: L("Biochemische Grundlagen und Enzymatik", "Biochemical foundations and enzymes"),
              summary: L("Wasser, Proteine, Kohlenhydrate, Lipide, Enzymwirkung und Temperaturabhängigkeit. Im Leistungsfach zusätzlich: Polarität, Kondensation, pH- und Konzentrationsabhängigkeit und Hemmung.", "Water, proteins, carbohydrates, lipids, enzyme action and temperature dependence. Advanced course also: polarity, condensation, pH and concentration effects, inhibition."),
              simulations: ["enzyme"],
            },
          ],
        },
      ],
    },
    {
      grade: 12,
      toGrade: 13,
      sourceUrl: "https://bm.rlp.de/",
      note: L("Bausteinprinzip: Reihenfolge frei, daher Stufen 12 und 13 gemeinsam. Pflichtbausteine einzeln, Wahlpflichtbausteine je Leitthema gebündelt. Codes sind eigene Kurzcodes. Grund- und Leistungsfach sind zusammengefasst. Entwurf, bitte am Lehrplan prüfen.", "Modular design with free order, so years 12 and 13 are combined. Compulsory modules individually, electives bundled per theme. Codes are our own. Basic and advanced course are combined. Draft, please check against the curriculum."),
      units: [
        {
          code: "LT1",
          title: L("Leitthema 1: Leben und Energie (Qualifikationsphase)", "Core theme 1: life and energy (qualification phase)"),
          summary: L("Abbauender Stoffwechsel und Wahlpflichtbausteine.", "Catabolism and elective modules."),
          parts: [
            {
              code: "LT1.4",
              title: L("Zellatmung und Gärung – abbauende Stoffwechselprozesse", "Respiration and fermentation"),
              summary: L("ATP-System, Glykolyse bis Atmungskette, Regulation, Bilanz und Gärungen. Im Leistungsfach zusätzlich: gekoppelte Reaktionen und Energiemodell der Atmungskette.", "ATP system, glycolysis to respiratory chain, regulation, balance and fermentation. Advanced course also: coupled reactions and energy model of the respiratory chain."),
              simulations: ["zellatmung"],
            },
            {
              code: "LT1.W",
              title: L("Wahlpflichtbausteine zu Leben und Energie", "Elective modules on life and energy"),
              summary: L("Zwei werden gewählt: Vielzeller, Mikroskopie, Chemie, Wasserhaushalt, Energiehaushalt, Atmung und Kreislauf, Ernährung, Sport, Mikroorganismen, Zellverfahren, Biotechnologie.", "Two are chosen: multicellularity, microscopy, chemistry, water balance, energy budget, breathing and circulation, nutrition, sport, microorganisms, cell techniques, biotechnology."),
            },
            {
              code: "LT1.M",
              title: L("Fachliche Verfahren und Arbeitsweisen", "Techniques and ways of working"),
              summary: L("Praktika wie Präparate, Membranmodelle, Enzym- und Gärversuche.", "Practical work such as slides, membrane models, enzyme and fermentation experiments."),
              method: true,
            },
          ],
        },
        {
          code: "LT2",
          title: L("Leitthema 2: Genetische Grundlagen des Lebens", "Core theme 2: genetic basis of life"),
          summary: L("Molekulargenetik, Gentechnik, Vererbung.", "Molecular genetics, genetic engineering and inheritance."),
          parts: [
            {
              code: "LT2.1",
              title: L("Grundlagen der Molekulargenetik", "Basics of molecular genetics"),
              summary: L("DNA und RNA, Replikation, Proteinbiosynthese, Mutationen und Regulation bei Eukaryoten. Im Leistungsfach zusätzlich: Vergleich Pro- und Eukaryoten, Prozessierung, Operon-Modell, Histonmodifikation und RNA-Interferenz.", "DNA and RNA, replication, protein synthesis, mutations and eukaryotic regulation. Advanced course also: prokaryotes versus eukaryotes, processing, operon model, histone modification, RNA interference."),
              simulations: ["dna-replikation", "proteinbiosynthese", "genregulation", "epigenetik"],
            },
            {
              code: "LT2.2",
              title: L("Gentechnik und ihre Anwendung", "Genetic engineering and applications"),
              summary: L("Bakterien- und Virengenetik, Veränderung und Einbau von DNA, Restriktionsenzyme und Ligasen, gentechnisch veränderte Organismen und ihre Bewertung. Im Leistungsfach zusätzlich: Genome Editing (CRISPR-Cas9, Gene Drive) und Herstellungsverfahren.", "Genetics of bacteria and viruses, altering and inserting DNA, restriction enzymes and ligases, GM organisms and their evaluation. Advanced course also: genome editing (CRISPR-Cas9, gene drive) and production methods."),
              simulations: ["gentechnik", "gentechnik-nutzen"],
            },
            {
              code: "LT2.3",
              title: L("Vielfalt und Vererbung", "Diversity and inheritance"),
              summary: L("Meiose, Mutationen, Humangenetik, Stammbäume, Gentherapie und Beratung. Im Leistungsfach zusätzlich: Modifikation, polygene Vererbung, Stammzellen und Krebs.", "Meiosis, mutations, human genetics, pedigrees, gene therapy and counselling. Advanced course also: modification, polygenic inheritance, stem cells and cancer."),
              simulations: ["meiose", "mendel", "humangenetik"],
            },
            {
              code: "LT2.W",
              title: L("Wahlpflichtbausteine zur Genetik", "Elective modules on genetics"),
              summary: L("Zwei werden gewählt: Meilensteine, Züchtung, Gene und Umwelt, Entwicklung, Altern, Geschlecht, Fortpflanzung, Reproduktionsmedizin, Immunbiologie, Allergien, Diagnostik.", "Two are chosen: milestones, breeding, genes and environment, development, ageing, sex determination, reproduction, reproductive medicine, immunology, allergies, diagnostics."),
              simulations: ["klonen"],
            },
            {
              code: "LT2.M",
              title: L("Fachliche Verfahren und Arbeitsweisen", "Techniques and ways of working"),
              summary: L("DNA-Isolierung, DNA-Modell, PCR, Gelelektrophorese, Restriktionsenzyme im Modell und Stammbaumanalyse. Im Leistungsfach zusätzlich: DNA-Sequenzierung und Herstellung veränderter Organismen.", "DNA isolation, DNA model, PCR, gel electrophoresis, restriction enzymes as a model and pedigree analysis. Advanced course also: DNA sequencing and producing modified organisms."),
              simulations: ["humangenetik"],
              method: true,
            },
          ],
        },
        {
          code: "LT3",
          title: L("Leitthema 3: Entstehung und Entwicklung des Lebens", "Core theme 3: origin and development of life"),
          summary: L("Verwandtschaft, Biodiversität und Verhaltensökologie.", "Relationships, biodiversity and behavioural ecology."),
          parts: [
            {
              code: "LT3.1",
              title: L("Abstammung und Verwandtschaft", "Descent and relationships"),
              summary: L("Stammbäume, molekulare Homologien, Morphologie. Im Leistungsfach zusätzlich: Paläontologie, Biogeografie und Evolution des Menschen.", "Phylogenetic trees, molecular homologies, morphology. Advanced course also: palaeontology, biogeography and human evolution."),
              simulations: ["verwandtschaft", "evolution-mensch"],
            },
            {
              code: "LT3.2",
              title: L("Entstehung von Biodiversität", "Origin of biodiversity"),
              summary: L("Mutation, Selektion, Drift, Isolation, Artbildung und Evolutionstheorien. Im Leistungsfach zusätzlich: Artkonzepte, allopatrische und sympatrische Artbildung.", "Mutation, selection, drift, isolation, speciation and theories of evolution. Advanced course also: species concepts, allopatric and sympatric speciation."),
              simulations: ["selektion", "artbildung"],
            },
            {
              code: "LT3.3",
              title: L("Verhalten als Ergebnis von Evolution – Verhaltensökologie", "Behaviour as a product of evolution"),
              summary: L("Anpassungswert, proximate und ultimate Erklärungen, Sozialverhalten von Primaten. Im Leistungsfach zusätzlich: Ursachen von Verhalten, kulturelle Evolution und Paarungsstrategien.", "Adaptive value, proximate and ultimate explanations, primate social behaviour. Advanced course also: causes of behaviour, cultural evolution, mating strategies."),
              simulations: ["verhalten"],
            },
            {
              code: "LT3.W",
              title: L("Wahlpflichtbausteine zur Evolution", "Elective modules on evolution"),
              summary: L("Zwei werden gewählt: Entstehung des Lebens, Erdgeschichte, Landgang, Fossilien, Evo-Devo, Phylogenetik, Experimente, angewandte Evolution, Theoriegeschichte, Tarnen und Warnen.", "Two are chosen: origin of life, Earth history, colonising land, fossils, evo-devo, phylogenetics, experiments, applied evolution, history of the theory, camouflage and warning."),
              simulations: ["fossilien", "entstehung-leben"],
            },
            {
              code: "LT3.M",
              title: L("Fachliche Verfahren und Arbeitsweisen", "Techniques and ways of working"),
              summary: L("Praktische Verfahren, Modelle und Experimente zu den Pflichtbausteinen dieses Leitthemas.", "Practical techniques, models and experiments for the compulsory modules of this theme."),
              method: true,
            },
          ],
        },
        {
          code: "LT4",
          title: L("Leitthema 4: Lebewesen in ihrer Umwelt", "Core theme 4: organisms in their environment"),
          summary: L("Populationen, Ökosysteme, Anwendungen und Fotosynthese.", "Populations, ecosystems, applications and photosynthesis."),
          parts: [
            {
              code: "LT4.1",
              title: L("Umweltfaktoren, Ressourcen und Populationen", "Environmental factors, resources and populations"),
              summary: L("Toleranzkurven, biotische Beziehungen, Konkurrenz, Nische und Räuber-Beute. Im Leistungsfach zusätzlich: Wachstumsmodelle und r-/K-Strategien.", "Tolerance curves, biotic relationships, competition, niche and predator-prey. Advanced course also: growth models and r/K strategies."),
              simulations: ["oekologische-nische", "raeuber-beute", "populationswachstum"],
            },
            {
              code: "LT4.2",
              title: L("Dynamik von Ökosystemen", "Ecosystem dynamics"),
              summary: L("Biotop, Biozönose, Trophieebenen, Kohlenstoffkreislauf und Energiefluss. Im Leistungsfach zusätzlich: Nahrungspyramiden, Stickstoffkreislauf und Sukzession.", "Biotope, community, trophic levels, carbon cycle and energy flow. Advanced course also: food pyramids, nitrogen cycle and succession."),
              simulations: ["nahrungsnetz", "stickstoffkreislauf"],
            },
            {
              code: "LT4.3",
              title: L("Angewandte Aspekte der Ökologie (BNE)", "Applied ecology (sustainability)"),
              summary: L("Treibhauseffekt, Landnutzung, Bevölkerungswachstum, ökologischer Fußabdruck und Ökosystemmanagement. Im Leistungsfach zusätzlich: Umweltgifte und Naturschutz.", "Greenhouse effect, land use, population growth, ecological footprint and ecosystem management. Advanced course also: environmental toxins and conservation."),
              simulations: ["biodiversitaet"],
            },
            {
              code: "LT4.4",
              title: L("Fotosynthese – ein aufbauender Stoffwechselprozess", "Photosynthesis"),
              summary: L("Blatt und Chloroplast, Absorption, Lichtreaktion, Calvin-Zyklus und Außenfaktoren. Im Leistungsfach zusätzlich: Lichtsammelkomplex, Energiemodell, C4-Pflanzen.", "Leaf and chloroplast, absorption, light reaction, Calvin cycle and external factors. Advanced course also: light-harvesting complex, energy model, C4 plants."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "LT4.W",
              title: L("Wahlpflichtbausteine zur Ökologie", "Elective modules on ecology"),
              summary: L("Zwei werden gewählt, etwa extreme Standorte, Landwirtschaft, Neobiota, Rohstoffe, Ökosysteme, Kommunikation, Bionik, Mikrobiom, Waldschäden, Tierhaltung, Stadtökologie.", "Two are chosen, e.g. extreme habitats, agriculture, invasive species, raw materials, ecosystems, communication, bionics, microbiome, forest damage, animal husbandry, urban ecology."),
            },
            {
              code: "LT4.M",
              title: L("Fachliche Verfahren und Arbeitsweisen", "Techniques and ways of working"),
              summary: L("Praktische Verfahren, Modelle und Experimente zu den Pflichtbausteinen dieses Leitthemas.", "Practical techniques, models and experiments for the compulsory modules of this theme."),
              method: true,
            },
          ],
        },
        {
          code: "LT5",
          title: L("Leitthema 5: Informationsverarbeitung in Lebewesen", "Core theme 5: information processing in organisms"),
          summary: L("Nerven, Hormone und Leistungen des Gehirns.", "Nerves, hormones and brain functions."),
          parts: [
            {
              code: "LT5.1",
              title: L("Neuronale und hormonelle Kommunikation: Nervenzelle", "Neural and hormonal communication: neuron"),
              summary: L("Nervensystem, Neuronen und Gliazellen, Ruhe- und Aktionspotenzial, Erregungsleitung.", "Nervous system, neurons and glia, resting and action potential, conduction."),
              simulations: ["aktionspotenzial"],
            },
            {
              code: "LT5.2",
              title: L("Neuronale und hormonelle Kommunikation: Synapse und Hormone", "Neural and hormonal communication: synapses and hormones"),
              summary: L("Erregende und neuromuskuläre Synapse und Stoffwirkungen. Im Leistungsfach zusätzlich: Summation, Hormonwirkung, Second Messenger.", "Excitatory and neuromuscular synapse, effects of substances. Advanced course also: summation, hormone action, second messengers."),
              simulations: ["synapse", "stress-hormone"],
            },
            {
              code: "LT5.3",
              title: L("Leistungen des Gehirns – Wahrnehmung, Bewegung, Lernen", "Brain functions: perception, movement, learning"),
              summary: L("Sinnesorgan und Signalumwandlung, Muskulatur und Reflexe, Gehirn und Lernen. Im Leistungsfach zusätzlich: Sinneszelltypen, Lernen auf Zellebene, neurodegenerative Erkrankungen.", "Sense organ and transduction, muscles and reflexes, brain and learning. Advanced course also: types of sensory cells, cellular learning, neurodegenerative diseases."),
              simulations: ["gehirn-lernen"],
            },
            {
              code: "LT5.W",
              title: L("Wahlpflichtbausteine zur Informationsverarbeitung", "Elective modules on information processing"),
              summary: L("Zwei werden gewählt: Evolution, Stress, Emotionen, Schmerz, Sucht, Erkrankungen, Chronobiologie, Pflanzen und Einzeller, Sinnesleistungen, Sprache, Neuroethik, Psychoneuroimmunologie, Verhaltensforschung.", "Two are chosen: evolution, stress, emotions, pain, addiction, diseases, chronobiology, plants and protists, special senses, language, neuroethics, psychoneuroimmunology, behavioural research."),
              simulations: ["stress-hormone"],
            },
            {
              code: "LT5.M",
              title: L("Fachliche Verfahren und Arbeitsweisen", "Techniques and ways of working"),
              summary: L("Praktische Verfahren, Modelle und Experimente zu den Pflichtbausteinen dieses Leitthemas.", "Practical techniques, models and experiments for the compulsory modules of this theme."),
              method: true,
            },
          ],
        },
      ],
    },
  ],
};
