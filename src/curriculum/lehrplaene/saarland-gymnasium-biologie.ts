import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Saarland (Lehrplan).
 * Aufbereitung: docs/lehrplaene/saarland-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const saarlandGymnasiumBiologie: StateCurriculum = {
  id: "saarland-gymnasium-biologie",
  subject: "biologie",
  slug: L("saarland-gymnasium", "saarland-gymnasium"),
  state: L("Saarland", "Saarland"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Lehrplan",
  grades: [
    {
      grade: 5,
      sourceUrl: "https://www.saarland.de/mbk",
      note: L("Fach Naturwissenschaften der Klassen 5 und 6, überwiegend biologisch; erfasst sind die biologischen Themenfelder. Die Codes sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.", "Integrated science in grades 5 and 6, mainly biological; the biological topic areas are listed. The codes are ours. Draft, please check against the curriculum."),
      units: [
        {
          code: "NW5.1",
          title: L("NaWi 5: Lebewesen bestehen aus Zellen", "Integrated science 5: living things are made of cells"),
          summary: L("Kennzeichen des Lebens und erste Zellbetrachtungen (10 %).", "Characteristics of life and first look at cells (10 %)."),
          parts: [
            {
              code: "NW5.1.1",
              title: L("Kennzeichen der Lebewesen", "Characteristics of living things"),
              summary: L("Belebtes und Unbelebtes anhand von Merkmalen unterscheiden.", "Telling living from non-living things by their features."),
              simulations: ["kennzeichen-lebendiges"],
            },
            {
              code: "NW5.1.2",
              title: L("Mikroskop und Zellen", "Microscope and cells"),
              summary: L("Lupe und Lichtmikroskop nutzen, Tier- und Pflanzenzellen vergleichen, Zellmodell bauen.", "Using magnifier and light microscope, comparing animal and plant cells, building a cell model."),
              simulations: ["zelle-mikroskop"],
            },
          ],
        },
        {
          code: "NW5.2",
          title: L("NaWi 5: Der Mensch als System: Bewegung und Ernährung", "Integrated science 5: movement and nutrition"),
          summary: L("Bewegungsapparat und Verdauung (40 %).", "Locomotor system and digestion (40 %)."),
          parts: [
            {
              code: "NW5.2.1",
              title: L("Bewegung", "Movement"),
              summary: L("Skelett, Knochen, Gelenke und Muskeln; Vorsorge für den Bewegungsapparat.", "Skeleton, bones, joints and muscles; looking after the locomotor system."),
              simulations: ["bewegung"],
            },
            {
              code: "NW5.2.2",
              title: L("Nährstoffe und gesunde Ernährung", "Nutrients and healthy eating"),
              summary: L("Energie und Baustoffe, Nährstoffnachweise und Krankheiten vorbeugen.", "Energy and building materials, nutrient tests and preventing disease."),
              simulations: ["ernaehrung"],
            },
            {
              code: "NW5.2.3",
              title: L("Zähne und Verdauung", "Teeth and digestion"),
              summary: L("Zahnarten und Zerlegung der Nahrung in kleinste Bestandteile.", "Types of teeth and breaking food down into its smallest parts."),
              simulations: ["verdauung"],
            },
          ],
        },
        {
          code: "NW5.3",
          title: L("NaWi 5: Säugetiere in ihrem Lebensraum", "Integrated science 5: mammals in their habitats"),
          summary: L("Merkmale, Haltung und Angepasstheiten der Säugetiere (50 %).", "Features, husbandry and adaptations of mammals (50 %)."),
          parts: [
            {
              code: "NW5.3.1",
              title: L("Haustiere", "Pets"),
              summary: L("Kennzeichen der Säugetiere, Recherche zu einem Haustier und artgerechte Haltung.", "Features of mammals, research on a pet and appropriate husbandry."),
              simulations: ["wirbeltiere", "haustiere"],
            },
            {
              code: "NW5.3.2",
              title: L("Jäger und Nutztiere", "Predators and farm animals"),
              summary: L("Hund und Katze als Jäger, Rind und Pferd, Züchtung und Folgen der Nutztierhaltung.", "Dogs and cats as hunters, cattle and horses, breeding and effects of livestock farming."),
              simulations: ["haustiere"],
            },
            {
              code: "NW5.3.3",
              title: L("Lebensräume der Säugetiere", "Mammal habitats"),
              summary: L("Fledermaus und Blauwal, Überleben in der Kälte, Artenschutz.", "Bats and blue whales, surviving the cold, species protection."),
            },
          ],
        },
      ],
    },
    {
      grade: 6,
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "NW6.1",
          title: L("NaWi 6: Atmung", "Integrated science 6: breathing"),
          summary: L("Luft, Atmungsorgane, Gasaustausch, Zellatmung und Rauchen (gemeinsam mit dem Blutkreislauf 25 %).", "Air, respiratory organs, gas exchange, cellular respiration and smoking (25 % together with circulation)."),
          simulations: ["atmung"],
        },
        {
          code: "NW6.2",
          title: L("NaWi 6: Blutkreislauf", "Integrated science 6: circulation"),
          summary: L("Blut als Transportmittel, Herz, Zusammenspiel der Organsysteme und Herz-Kreislauf-Erkrankungen.", "Blood as a transport medium, heart, interaction of organ systems and cardiovascular diseases."),
          simulations: ["herz-kreislauf"],
        },
        {
          code: "NW6.3",
          title: L("NaWi 6: Wiederbelebung", "Integrated science 6: resuscitation"),
          summary: L("Herzstillstand erkennen und Wiederbelebung durch Ersthelfer üben (5 %).", "Recognising cardiac arrest and practising bystander resuscitation (5 %)."),
        },
        {
          code: "NW6.4",
          title: L("NaWi 6: Erwachsen werden", "Integrated science 6: growing up"),
          summary: L("Körper, Pubertät, Zyklus, Schwangerschaft, Partnerschaft und Schutz vor Übergriffen (25 %).", "The body, puberty, menstrual cycle, pregnancy, relationships and protection against abuse (25 %)."),
          simulations: ["zyklus"],
        },
        {
          code: "NW6.5",
          title: L("NaWi 6: Wirbeltiere in ihrem Lebensraum", "Integrated science 6: vertebrates in their habitats"),
          summary: L("Vögel, Reptilien, Amphibien und Fische mit Angepasstheiten, Entwicklung und Artenschutz (45 %).", "Birds, reptiles, amphibians and fish with adaptations, development and protection (45 %)."),
          parts: [
            {
              code: "NW6.5.1",
              title: L("Vögel", "Birds"),
              summary: L("Bau des Vogelkörpers für den Flug, Entwicklung und Schutz.", "Bird anatomy for flight, development and protection."),
              simulations: ["wirbeltiere", "vogelflug"],
            },
            {
              code: "NW6.5.2",
              title: L("Reptilien und Amphibien", "Reptiles and amphibians"),
              summary: L("Leben an Land und im Wasser, Individual- und Stammesentwicklung, Bedrohung.", "Life on land and in water, individual and evolutionary development, threats."),
              simulations: ["wirbeltiere"],
            },
            {
              code: "NW6.5.3",
              title: L("Fische", "Fish"),
              summary: L("Angepasstheiten an das Wasser, Entwicklung und Artenschutz.", "Adaptations to water, development and protection."),
              simulations: ["wirbeltiere"],
            },
          ],
        },
      ],
    },
    {
      grade: 7,
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "W",
          title: L("Wiederbelebung – Wiederholung aus Klassenstufe 6", "Resuscitation – revision from grade 6"),
          summary: L("Maßnahmen der Wiederbelebung wiederholen und üben (5 %).", "Revising and practising resuscitation (5 %)."),
        },
        {
          code: "E",
          title: L("Evolution: Evolutionstheorie von Darwin", "Evolution: Darwin’s theory"),
          summary: L("Wie sich Arten nach Darwin durch Variation und Auslese entwickeln (5 %).", "How species develop through variation and selection according to Darwin (5 %)."),
          simulations: ["selektion"],
        },
        {
          code: "B",
          title: L("Samenpflanzen: Bau und Fortpflanzung", "Seed plants: structure and reproduction"),
          summary: L("Organe, Vermehrung, Samen und Stoffwechsel der Pflanzen (50 %).", "Organs, reproduction, seeds and metabolism of plants (50 %)."),
          parts: [
            {
              code: "B.1",
              title: L("Bau der Samenpflanzen", "Structure of seed plants"),
              summary: L("Grundorgane und ihre Aufgaben.", "Basic organs and their functions."),
              simulations: ["pflanzenorgane"],
            },
            {
              code: "B.2",
              title: L("Fortpflanzung und Vermehrung", "Reproduction"),
              summary: L("Ungeschlechtliche Vermehrung, Blüten, Bestäubung und Samenverbreitung.", "Asexual reproduction, flowers, pollination and seed dispersal."),
              simulations: ["bluetenpflanzen"],
            },
            {
              code: "B.3",
              title: L("Bau und Keimung von Samen", "Seed structure and germination"),
              summary: L("Embryo im Samen und Bedingungen der Keimung.", "The embryo in the seed and conditions for germination."),
              simulations: ["bluetenpflanzen"],
            },
            {
              code: "B.4",
              title: L("Wasseraufnahme und Stofftransport", "Water uptake and transport"),
              summary: L("Aufnahme durch die Wurzel und Leitung in der Sprossachse.", "Uptake by roots and transport in the stem."),
              simulations: ["pflanzenorgane"],
            },
            {
              code: "B.5",
              title: L("Fotosynthese und Zellatmung", "Photosynthesis and respiration"),
              summary: L("Blätter als Ort der Fotosynthese, Nährstoffbildung mit Licht, Atmung der Pflanzen.", "Leaves as the site of photosynthesis, making nutrients with light, respiration in plants."),
              simulations: ["fotosynthese-faktoren", "zellatmung"],
            },
          ],
        },
        {
          code: "I",
          title: L("Insekten", "Insects"),
          summary: L("Körperbau, Staatenbildung und Schutz (25 %).", "Body plan, social life and protection (25 %)."),
          parts: [
            {
              code: "I.1",
              title: L("Körperbau der Insekten", "Insect body plan"),
              summary: L("Gemeinsame Merkmale der artenreichsten Tiergruppe.", "Shared features of the most species-rich animal group."),
              simulations: ["insekten"],
            },
            {
              code: "I.2",
              title: L("Bienen und Artenschutz", "Bees and protection"),
              summary: L("Leben im Bienenstaat, Bedrohung und Schutz von Insekten.", "Life in a bee colony, threats to insects and their protection."),
              simulations: ["biodiversitaet", "insekten"],
            },
          ],
        },
        {
          code: "Ö",
          title: L("Ökosystem Wald", "The forest ecosystem"),
          summary: L("Vielfalt, Nahrungsbeziehungen, Schichten und Bedrohung des Waldes (15 %).", "Diversity, feeding relationships, layers and threats in the forest (15 %)."),
          parts: [
            {
              code: "Ö.1",
              title: L("Nahrungsbeziehungen und Stoffkreisläufe", "Feeding relationships and matter cycles"),
              summary: L("Nahrungsnetze, Symbiose, Parasitismus, Konkurrenz, Energiefluss und Kreisläufe.", "Food webs, symbiosis, parasitism, competition, energy flow and cycles."),
              simulations: ["nahrungsnetz", "parasiten"],
            },
            {
              code: "Ö.2",
              title: L("Stockwerke und Gefährdung", "Forest layers and threats"),
              summary: L("Lebewesen im Mischwald, Stockwerke und Bedrohung des Waldes.", "Organisms in mixed forest, its layers and threats to it."),
              simulations: ["biodiversitaet", "wald"],
            },
          ],
        },
      ],
    },
    {
      grade: 8,
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "F",
          title: L("Fitness und Gesundheit", "Fitness and health"),
          summary: L("Training, Ernährung, Diabetes und Stress (50 %).", "Training, nutrition, diabetes and stress (50 %)."),
          parts: [
            {
              code: "F.1",
              title: L("Fitnesstraining aus biologischer Sicht", "The biology of fitness training"),
              summary: L("Ausdauer- und Krafttraining, Sauerstoffversorgung der Muskeln, Muskelsucht und Doping.", "Endurance and strength training, oxygen supply to muscles, muscle addiction and doping."),
            },
            {
              code: "F.2",
              title: L("Ernährung und Fitness", "Nutrition and fitness"),
              summary: L("Zusammenhang von Sport, Ernährung und Gesundheit.", "Links between sport, nutrition and health."),
              simulations: ["ernaehrung"],
            },
            {
              code: "F.3",
              title: L("Blutzucker und Diabetes", "Blood sugar and diabetes"),
              summary: L("Zuckerkonsum, hormonelle Regulation des Blutzuckers und Vorbeugung von Diabetes.", "Sugar intake, hormonal control of blood sugar and preventing diabetes."),
              simulations: ["blutzucker"],
            },
            {
              code: "F.4",
              title: L("Stress und Entspannung (fakultativ)", "Stress and relaxation (optional)"),
              summary: L("Hormonelle Stressreaktion und Entspannungstechniken.", "Hormonal stress response and relaxation techniques."),
              simulations: ["stress-hormone"],
            },
            {
              code: "F.5",
              title: L("Berufsbilder", "Careers"),
              summary: L("Berufe rund um Sport, Ernährung und Gesundheit vorstellen.", "Presenting careers in sport, nutrition and health."),
              method: true,
            },
          ],
        },
        {
          code: "M",
          title: L("Das Meer beginnt hier", "The sea starts here"),
          summary: L("Meere als Ökosysteme und ihre Gefährdung (50 %).", "Seas as ecosystems and the threats to them (50 %)."),
          parts: [
            {
              code: "M.1",
              title: L("Bedeutung der Meere", "Importance of the seas"),
              summary: L("Verbindung des Menschen zum Meer und das größte zusammenhängende Ökosystem.", "Our connection with the sea, the largest continuous ecosystem."),
            },
            {
              code: "M.2",
              title: L("Marine Ökosysteme", "Marine ecosystems"),
              summary: L("Vielfalt und Vernetzung mariner Lebensräume an Beispielen.", "Diversity and complexity of marine habitats, using examples."),
              simulations: ["gewaesser"],
            },
            {
              code: "M.3",
              title: L("Meere in Gefahr", "Seas under threat"),
              summary: L("Belastungen der Meere und Schutzmöglichkeiten.", "Pressures on the oceans and ways to protect them."),
            },
          ],
        },
        {
          code: "FM",
          title: L("Methodenpraktikum (fakultativ)", "Methods course (optional)"),
          summary: L("Naturwissenschaftlicher Erkenntnisweg, Hypothesen, Theorien und eigene Experimente.", "The scientific method, hypotheses, theories and designing experiments."),
          method: true,
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: "https://www.saarland.de/mbk",
      note: L("Klassenstufe 9 mit den Lehrplänen aller Zweige und des naturwissenschaftlichen Zweigs in einer Stufe; Zusätze stehen als eigene Zeilen mit „NW-Zweig“. Die Codes sind teils von uns vergeben. Entwurf, bitte am Lehrplan prüfen.", "Grade 9 combines the general curriculum and that of the science track; additions are separate lines marked “Science track”. Some codes are ours. Draft, please check against the curriculum."),
      units: [
        {
          code: "N",
          title: L("Nervensystem – Unser Körper verarbeitet Informationen", "Nervous system – how the body processes information"),
          summary: L("Sinne und Nervenzellen (40 %).", "Senses and nerve cells (40 %)."),
          parts: [
            {
              code: "N.1",
              title: L("Sinnesorgane und Ohr", "Sense organs and the ear"),
              summary: L("Umwandlung von Reizen und Hören mit den Haarzellen.", "Converting stimuli and hearing with hair cells."),
              simulations: ["ohr"],
            },
            {
              code: "N.2",
              title: L("Erregungsleitung und Drogen", "Signal conduction and drugs"),
              summary: L("Nerven leiten zum Gehirn; Drogen stören die Weiterleitung.", "Nerves carry signals to the brain; drugs disrupt transmission."),
              simulations: ["synapse"],
            },
            {
              code: "N.3",
              title: L("NW-Zweig: Auge und Sinnesexperimente", "Science track: the eye and sense experiments"),
              summary: L("Bau und Leistung des Auges, Sinne experimentell untersuchen; fakultativ Reizreaktionen bei Pflanzen.", "Structure and function of the eye, experiments on the senses; optionally plant responses to stimuli."),
              simulations: ["auge"],
            },
            {
              code: "N.4",
              title: L("NW-Zweig: Drogen und Sucht", "Science track: drugs and addiction"),
              summary: L("Legale und illegale Drogen und Formen der Sucht.", "Legal and illegal drugs and forms of addiction."),
              simulations: ["sucht"],
            },
            {
              code: "N.5",
              title: L("NW-Zweig: Lernen und Gehirn", "Science track: learning and the brain"),
              summary: L("Veränderung des Gehirns beim Lernen und Lernstress.", "How learning changes the brain, and study stress."),
              simulations: ["gehirn-lernen"],
            },
          ],
        },
        {
          code: "S",
          title: L("Sexualkunde – Aufgeklärt und selbstbestimmt", "Sex education – informed and self-determined"),
          summary: L("Pubertät und verantwortlicher Umgang mit Sexualität (30 %, im NW-Zweig 20 %).", "Puberty and responsible sexuality (30 %, science track 20 %)."),
          parts: [
            {
              code: "S.1",
              title: L("Pubertät und Hormone", "Puberty and hormones"),
              summary: L("Körperliche und seelische Veränderungen unter dem Einfluss von Hormonen.", "Physical and emotional changes driven by hormones."),
              simulations: ["zyklus"],
            },
            {
              code: "S.2",
              title: L("Selbstbestimmung und Verhütung", "Consent and contraception"),
              summary: L("Keine Sexualität unter Zwang; Folgen von ungeschütztem Verkehr.", "No forced sexuality; consequences of unprotected sex."),
              simulations: ["zyklus"],
            },
            {
              code: "S.3",
              title: L("NW-Zweig: Zyklus, Vielfalt und Krankheiten", "Science track: cycle, diversity and diseases"),
              summary: L("Hormonsteuerung des Zyklus, sexuelle Identitäten und sexuell übertragbare Krankheiten.", "Hormonal control of the cycle, sexual identities and sexually transmitted infections."),
              simulations: ["zyklus"],
            },
          ],
        },
        {
          code: "I",
          title: L("Immunsystem – Unser Körper kann sich wehren", "Immune system – how the body defends itself"),
          summary: L("Erreger und ihre Abwehr (30 %, im NW-Zweig 40 %).", "Pathogens and defence (30 %, science track 40 %)."),
          parts: [
            {
              code: "I.1",
              title: L("Bakterien und Viren", "Bacteria and viruses"),
              summary: L("Krankheitserreger und Wirkung von Antibiotika.", "Pathogens and the effect of antibiotics."),
              simulations: ["bakterien-viren"],
            },
            {
              code: "I.2",
              title: L("Immunabwehr und Impfung", "Immune defence and vaccination"),
              summary: L("Abwehr durch das Immunsystem, aktive und passive Impfung.", "Defence by the immune system, active and passive vaccination."),
              simulations: ["immunsystem"],
            },
            {
              code: "I.3",
              title: L("NW-Zweig: Seuchen und HIV", "Science track: epidemics and HIV"),
              summary: L("Verlauf und Ausbreitung von Infektionen; wie HIV das Immunsystem schwächt.", "Course and spread of infections; how HIV weakens the immune system."),
            },
            {
              code: "I.4",
              title: L("NW-Zweig: Allergien und Autoimmunerkrankungen", "Science track: allergies and autoimmune diseases"),
              summary: L("Fehlreaktionen des Immunsystems gegen harmlose Stoffe oder eigenes Gewebe.", "Misguided immune reactions against harmless substances or the body’s own tissue."),
              simulations: ["allergien"],
            },
          ],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "O",
          title: L("Organspenden können Leben retten", "Organ donation saves lives"),
          summary: L("Transplantation und Blutspende (20 %).", "Transplants and blood donation (20 %)."),
          parts: [
            {
              code: "O.1",
              title: L("Organ- und Gewebetransplantation", "Organ and tissue transplants"),
              summary: L("Voraussetzungen, Leben mit Spenderorgan und Entscheidung zum Spendeausweis.", "Requirements, living with a donor organ and the donor card decision."),
            },
            {
              code: "O.2",
              title: L("Blutspende und Blutgruppen", "Blood donation and blood groups"),
              summary: L("Bedarf an Blutspenden und wer spenden kann.", "The need for blood donations and who can give."),
              simulations: ["blut"],
            },
          ],
        },
        {
          code: "V",
          title: L("Vererbung und Evolution", "Inheritance and evolution"),
          summary: L("Gene, Chromosomen, Erbgänge und Evolution (80 %).", "Genes, chromosomes, inheritance patterns and evolution (80 %)."),
          parts: [
            {
              code: "V.1",
              title: L("Gene und Stammbäume", "Genes and pedigrees"),
              summary: L("Vererbung von Genen in Stammbäumen darstellen.", "Showing inheritance of genes in family trees."),
              simulations: ["mendel", "humangenetik"],
            },
            {
              code: "V.2",
              title: L("Chromosomen und Zellteilung", "Chromosomes and cell division"),
              summary: L("Chromosomen mikroskopieren, ordnen und an Tochterzellen weitergeben.", "Viewing chromosomes, arranging them and passing them to daughter cells."),
              simulations: ["mitose", "meiose"],
            },
            {
              code: "V.3",
              title: L("Mendel, Erbgänge und Blutgruppen", "Mendel, inheritance and blood groups"),
              summary: L("Vorhersagen mit Mendels Regeln, Stammbaumanalyse und Blutgruppenvererbung.", "Predictions with Mendel’s laws, pedigree analysis and blood group inheritance."),
              simulations: ["mendel", "humangenetik"],
            },
            {
              code: "V.4",
              title: L("Rekombination und Evolution", "Recombination and evolution"),
              summary: L("Vielfalt durch Neukombination homologer Chromosomen.", "Variety through recombination of homologous chromosomes."),
              simulations: ["meiose", "selektion"],
            },
            {
              code: "V.5",
              title: L("Evolution des Menschen", "Human evolution"),
              summary: L("Stammesgeschichte des Menschen.", "The evolutionary history of humans."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://www.saarland.de/mbk",
      note: L("Einführungsphase der gymnasialen Oberstufe. Entwurf, bitte am Lehrplan prüfen.", "Introductory phase of upper secondary school. Draft, please check against the curriculum."),
      units: [
        {
          code: "Z",
          title: L("Zytologie – Lebewesen bestehen aus Zellen", "Cytology – living things are made of cells"),
          summary: L("Zellen, Membranen, Organellen und Stammzellen (60 %).", "Cells, membranes, organelles and stem cells (60 %)."),
          parts: [
            {
              code: "Z.1",
              title: L("Zellen und Zellspezialisierung", "Cells and specialisation"),
              summary: L("Tier- und Pflanzenzelle, Bakterien als Anfang, spezialisierte Zellen und Zellverbände.", "Animal and plant cells, bacteria at the beginning, specialised cells and tissues."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "Z.2",
              title: L("Biomembranen", "Biomembranes"),
              summary: L("Dynamik, selektive Permeabilität und Transport.", "Dynamics, selective permeability and transport."),
              simulations: ["osmose", "biomembran"],
            },
            {
              code: "Z.3",
              title: L("Zellorganellen", "Organelles"),
              summary: L("Mitochondrien, Chloroplasten und Zellkern mit ihrer Bedeutung.", "Mitochondria, chloroplasts and nucleus and their roles."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "Z.4",
              title: L("Stammzellen", "Stem cells"),
              summary: L("Möglichkeiten und ethische Fragen der Stammzellforschung.", "Potential and ethical questions of stem cell research."),
            },
          ],
        },
        {
          code: "G",
          title: L("Genetik – Variabilität führt zu Vielfalt", "Genetics – variability creates diversity"),
          summary: L("DNA, Vererbung und Entstehung von Vielfalt (40 %).", "DNA, inheritance and origin of diversity (40 %)."),
          parts: [
            {
              code: "G.1",
              title: L("DNA, Gene und Replikation", "DNA, genes and replication"),
              summary: L("DNA als Erbinformation, Gene codieren Enzyme, enzymatische Verdopplung.", "DNA as genetic information, genes coding for enzymes, enzyme-driven copying."),
              simulations: ["dna-replikation", "enzyme"],
            },
            {
              code: "G.2",
              title: L("Meiose", "Meiosis"),
              summary: L("Genetische Vielfalt durch die Reifeteilung.", "Genetic diversity through meiotic division."),
              simulations: ["meiose"],
            },
            {
              code: "G.3",
              title: L("Stammbäume und Erbkrankheiten", "Pedigrees and inherited diseases"),
              summary: L("Erbgänge aus Stammbäumen ableiten, Folgen genetisch bedingter Krankheiten.", "Deducing inheritance from pedigrees and consequences of genetic diseases."),
              simulations: ["mendel", "humangenetik"],
            },
            {
              code: "G.4",
              title: L("Variabilität und Selektion", "Variability and selection"),
              summary: L("Mutation, Rekombination und natürliche Selektion als Motor der Evolution.", "Mutation, recombination and natural selection as the engine of evolution."),
              simulations: ["selektion"],
            },
          ],
        },
      ],
    },
    {
      grade: 12,
      sourceUrl: "https://www.saarland.de/mbk",
      note: L("Hauptphase, 1. und 2. Halbjahr; Grundkurs (Fassung 2026) und Leistungskurs in einem Eintrag. Die Codes der Zeilen sind aus den Themenfeldern vereinfacht. Entwurf, bitte am Lehrplan prüfen.", "Main phase, first and second half-years; basic course (2026 edition) and advanced course in one entry. Row codes are simplified from the topic fields. Draft, please check against the curriculum."),
      units: [
        {
          code: "G",
          title: L("Genetik", "Genetics"),
          summary: L("Molekulargenetik, Genregulation, Mutationen und Gendiagnostik (1. Halbjahr, 80 %).", "Molecular genetics, gene regulation, mutations and genetic diagnosis (first half-year, 80 %)."),
          parts: [
            {
              code: "G.1",
              title: L("Struktur und Verdopplung der DNA", "Structure and copying of DNA"),
              summary: L("Bau der DNA und exakte Kopie. Im Leistungskurs zusätzlich: Vervielfältigung im Reagenzglas.", "Structure of DNA and exact copying. Advanced course also: amplification in vitro."),
              simulations: ["dna-replikation"],
            },
            {
              code: "G.2",
              title: L("Vom Gen zum Merkmal", "From gene to trait"),
              summary: L("Ablesen und Übersetzen der Erbinformation und Ausprägung von Merkmalen.", "Transcription and translation and the expression of traits."),
              simulations: ["proteinbiosynthese"],
            },
            {
              code: "G.3",
              title: L("Steuerung der Genaktivität", "Control of gene activity"),
              summary: L("Regulation des Ablesens. Im Leistungskurs zusätzlich: Umwelteinflüsse auf Gene.", "Regulating transcription. Advanced course also: environmental effects on genes."),
              simulations: ["genregulation"],
            },
            {
              code: "G.4",
              title: L("Mutationen", "Mutations"),
              summary: L("Äußere Einflüsse und Arten der Genveränderung. Im Leistungskurs zusätzlich: unterschiedliche Folgen.", "External influences and types of genetic change. Advanced course also: differing consequences."),
              simulations: ["mutation"],
            },
            {
              code: "G.5",
              title: L("Gendiagnostik und Eingriffe in Gene", "Genetic diagnosis and gene modification"),
              summary: L("Diagnose und Therapie genetischer Krankheiten. Im Leistungskurs zusätzlich: Untersuchungsverfahren und gezielte Genveränderung mit Chancen und Risiken.", "Diagnosis and therapy of genetic diseases. Advanced course also: analysis methods and targeted gene editing with opportunities and risks."),
              simulations: ["gentechnik"],
            },
          ],
        },
        {
          code: "S",
          title: L("Stoffwechsel", "Metabolism"),
          summary: L("Enzyme, Zellatmung, Fotosynthese und Kohlenstoffkreislauf (ab 1. Halbjahr, Schwerpunkt 2. Halbjahr).", "Enzymes, respiration, photosynthesis and the carbon cycle (from the first half-year, mainly the second)."),
          parts: [
            {
              code: "S.1",
              title: L("Enzyme", "Enzymes"),
              summary: L("Biokatalysatoren: Struktur, Funktion, Einflussfaktoren und Coenzyme.", "Biocatalysts: structure, function, influencing factors and coenzymes."),
              simulations: ["enzyme"],
            },
            {
              code: "S.2",
              title: L("Dissimilation", "Catabolism"),
              summary: L("Zellatmung und ATP. Im Leistungskurs zusätzlich: Nährstoffspaltung und Gärung.", "Cellular respiration and ATP. Advanced course also: digestion of nutrients and fermentation."),
              simulations: ["zellatmung"],
            },
            {
              code: "S.3",
              title: L("Fotosynthese: Bedingungen", "Photosynthesis: conditions"),
              summary: L("Sauerstoffbildung, Abhängigkeit von Außenfaktoren und Assimilation.", "Oxygen release, dependence on external factors and assimilation."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "S.4",
              title: L("Fotosynthese: Blatt und Reaktionen", "Photosynthesis: leaf and reactions"),
              summary: L("Blatt und Chloroplast, Pigmente, Primär- und Sekundärreaktionen. Im Leistungskurs zusätzlich: räumlich getrennte CO₂-Fixierung.", "Leaf and chloroplast, pigments, light-dependent and light-independent reactions. Advanced course also: spatially separated CO₂ fixation."),
              simulations: ["fotosynthese-reaktionen"],
            },
            {
              code: "S.5",
              title: L("Stoffwechsel und Energiefluss", "Metabolism and energy flow"),
              summary: L("Kopplung von Auf- und Abbau im Kohlenstoffkreislauf.", "Coupling of build-up and breakdown in the carbon cycle."),
              simulations: ["zellatmung"],
            },
          ],
        },
      ],
    },
    {
      grade: 13,
      sourceUrl: "https://www.saarland.de/mbk",
      note: L("Hauptphase, 3. und 4. Halbjahr; Ökologie beginnt laut Plan schon im 2. Halbjahr und ist hier zusammen eingetragen. Entwurf, bitte am Lehrplan prüfen.", "Main phase, third and fourth half-years; ecology already starts in the second half-year according to the plan and is listed here in one place. Draft, please check against the curriculum."),
      units: [
        {
          code: "Ö",
          title: L("Ökologie", "Ecology"),
          summary: L("Aufbau und Veränderung von Ökosystemen (2./3. Halbjahr).", "Structure and change of ecosystems (second and third half-years)."),
          parts: [
            {
              code: "Ö.1",
              title: L("Faktoren und Modelle von Ökosystemen", "Factors and models of ecosystems"),
              summary: L("Modelle, abiotische und biotische Faktoren und ihr Zusammenwirken.", "Models, abiotic and biotic factors and how they interact."),
              simulations: ["oekologische-nische", "nahrungsnetz"],
            },
            {
              code: "Ö.2",
              title: L("Wechselbeziehungen und ökologische Nische", "Interactions and ecological niche"),
              summary: L("Beziehungen zwischen Lebewesen und Einnischung.", "Relationships between organisms and niche formation."),
              simulations: ["oekologische-nische", "raeuber-beute"],
            },
            {
              code: "Ö.3",
              title: L("Populationsdynamik", "Population dynamics"),
              summary: L("Im Leistungskurs zusätzlich: Wachstum und Veränderung von Populationen.", "Advanced course also: growth and change of populations."),
              simulations: ["raeuber-beute", "populationswachstum"],
            },
            {
              code: "Ö.4",
              title: L("Veränderung und Management von Ökosystemen", "Change and management of ecosystems"),
              summary: L("Einflüsse des Menschen, Erhaltung und Biodiversität. Im Leistungskurs zusätzlich: eigene Handlungsmöglichkeiten.", "Human influence, conservation and biodiversity. Advanced course also: personal options for action."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
        {
          code: "E",
          title: L("Evolution", "Evolution"),
          summary: L("Artwandel, Verwandtschaft und Mensch (3. Halbjahr).", "Change of species, relatedness and humans (third half-year)."),
          parts: [
            {
              code: "E.1",
              title: L("Vielfalt, Fitness und Evolutionstheorie", "Diversity, fitness and evolutionary theory"),
              summary: L("Biodiversität, Angepasstheit, Selektion und Bausteine der Theorie.", "Biodiversity, adaptation, selection and building blocks of the theory."),
              simulations: ["selektion", "biodiversitaet"],
            },
            {
              code: "E.2",
              title: L("Koevolution und Verhalten", "Coevolution and behaviour"),
              summary: L("Wechselseitige Anpassung und Verhalten als Ergebnis der Evolution.", "Mutual adaptation and behaviour as a product of evolution."),
              simulations: ["verhalten"],
            },
            {
              code: "E.3",
              title: L("Stammesgeschichte und Verwandtschaft", "Phylogeny and relatedness"),
              summary: L("Konvergenz, Stammbäume und wissenschaftliche Kontroversen.", "Convergence, trees and scientific controversies."),
              simulations: ["verwandtschaft"],
            },
            {
              code: "E.4",
              title: L("Evolution des Menschen", "Human evolution"),
              summary: L("Im Leistungskurs zusätzlich: Vergleich mit Menschenaffen und Stellung des Menschen.", "Advanced course also: comparison with apes and the position of humans."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
        {
          code: "Inf",
          title: L("Informationsverarbeitung in Lebewesen", "Information processing in living things"),
          summary: L("Reize, Nervenzellen, Synapsen und Steuerung (4. Halbjahr).", "Stimuli, neurons, synapses and control (fourth half-year)."),
          parts: [
            {
              code: "Inf.1",
              title: L("Reizbarkeit und Membranpotenzial", "Irritability and membrane potential"),
              summary: L("Reaktionen, Nervenzellen und Ruhepotenzial. Im Leistungskurs zusätzlich: Rezeptorpotenzial.", "Responses, neurons and resting potential. Advanced course also: receptor potential."),
              simulations: ["aktionspotenzial"],
            },
            {
              code: "Inf.2",
              title: L("Aktionspotenzial und Erregungsleitung", "Action potential and conduction"),
              summary: L("Weiterleitung über das Axon und ihre Geschwindigkeit.", "Conduction along the axon and its speed."),
              simulations: ["aktionspotenzial"],
            },
            {
              code: "Inf.3",
              title: L("Synapsen", "Synapses"),
              summary: L("Übertragung an Nerven- und Muskelzellen, neuroaktive Stoffe. Im Leistungskurs zusätzlich: Verrechnung.", "Transmission to neurons and muscle cells, neuroactive substances. Advanced course also: integration."),
              simulations: ["synapse"],
            },
            {
              code: "Inf.4",
              title: L("Lernen und Erkrankungen", "Learning and disorders"),
              summary: L("Im Leistungskurs zusätzlich: Wirkung des Lernens auf Synapsen und Krankheiten des Nervensystems. Fakultativ: Sucht, Emotionen und im Grundkurs auch Nervenkrankheiten.", "Advanced course also: effect of learning on synapses and diseases of the nervous system. Optional: addiction, emotions and, in the basic course, nervous diseases as well."),
              simulations: ["gehirn-lernen"],
            },
            {
              code: "Inf.5",
              title: L("Nerven- und Hormonsystem", "Nervous and hormonal system"),
              summary: L("Im Leistungskurs zusätzlich: vegetatives Nervensystem, Hormone und Stress. Im Grundkurs fakultativ: vegetatives Nervensystem.", "Advanced course also: autonomic nervous system, hormones and stress. Optional in the basic course: autonomic nervous system."),
              simulations: ["stress-hormone"],
            },
          ],
        },
      ],
    },
  ],
};
