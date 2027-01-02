import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Brandenburg (Rahmenlehrplan).
 * Aufbereitung: docs/lehrplaene/brandenburg-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const brandenburgGymnasiumBiologie: StateCurriculum = {
  id: "brandenburg-gymnasium-biologie",
  subject: "biologie",
  slug: L("brandenburg-gymnasium", "brandenburg-gymnasium"),
  state: L("Brandenburg", "Brandenburg"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Rahmenlehrplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://bildungsserver.berlin-brandenburg.de/",
      note: L("Biologie ist in 5/6 kein eigenes Fach; erfasst sind nur die biologischen Inhalte des Fachs Naturwissenschaften 5/6. In Brandenburg liegen die Jahrgangsstufen 5/6 in der Regel an der Grundschule; Leistungs- und Begabungsklassen an Gymnasien beginnen mit 5. Codes = Themenfeld-Nummern des Plans, Unterbereiche eigene Gliederung.", "Biology is not a separate subject in grades 5/6; only the biology content of Natural Sciences 5/6 is listed. In Brandenburg grades 5/6 are usually at primary school; Fast-track and gifted classes at Gymnasien start in grade 5. Codes are the topic field numbers of the curriculum, sub-units are our own breakdown."),
      units: [
        {
          code: "3.1",
          title: L("Von den Sinnen zum Messen", "From the senses to measuring"),
          summary: L("Sinnesorgane nehmen Reize auf, aus denen eine Wahrnehmung entsteht; Sinne sind auf bestimmte Reize spezialisiert und haben Grenzen.", "Sense organs take in stimuli that lead to perception; each sense is specialised for certain stimuli and has limits."),
          simulations: ["sinne"],
        },
        {
          code: "3.2",
          title: L("Stoffe im Alltag", "Substances in everyday life"),
          summary: L("Stoffe mit den Sinnen nach Aussehen, Geruch und Geschmack wahrnehmen; Kompostierung als Stoffumwandlung durch Lebewesen.", "Perceiving substances by appearance, smell and taste; composting as a change of substances caused by living things."),
        },
        {
          code: "3.3",
          title: L("Die Sonne als Energiequelle", "The sun as a source of energy"),
          summary: L("Wie Lebewesen mit Licht und Wärme der Sonne umgehen.", "How living things deal with the light and warmth of the sun."),
          parts: [
            {
              code: "3.3.1",
              title: L("Pflanzenwachstum und Gasaustausch", "Plant growth and gas exchange"),
              summary: L("Pflanzen wandeln Lichtenergie um (erste Vorstellung von der Fotosynthese); Pflanzen und Tiere tauschen Sauerstoff und Kohlenstoffdioxid aus.", "Plants convert light energy (a first idea of photosynthesis); plants and animals exchange oxygen and carbon dioxide."),
              simulations: ["fotosynthese-faktoren", "pflanzenorgane"],
            },
            {
              code: "3.3.2",
              title: L("Wärmeisolation und Sonnenschutz", "Heat insulation and sun protection"),
              summary: L("Wie sich Lebewesen vor Wärmeverlust schützen und wie die Haut auf Sonnenstrahlung reagiert.", "How living things protect themselves against heat loss and how skin responds to sunlight."),
            },
          ],
        },
        {
          code: "3.4",
          title: L("Welt des Großen – Welt des Kleinen", "World of the large – world of the small"),
          summary: L("Mit Lupe und Mikroskop arbeiten, Präparate herstellen, Pflanzenzellen und Einzeller aus dem Heuaufguss betrachten.", "Working with magnifier and microscope, preparing slides, observing plant cells and single-celled organisms from a hay infusion."),
          simulations: ["zelle-mikroskop", "einzeller"],
        },
        {
          code: "3.5",
          title: L("Pflanzen, Tiere, Lebensräume", "Plants, animals, habitats"),
          summary: L("Lebewesen untersuchen, ordnen und in ihrem Lebensraum verstehen.", "Examining and classifying living things and understanding them in their habitat."),
          parts: [
            {
              code: "3.5.1",
              title: L("Merkmale von Tieren und Pflanzen", "Characteristics of animals and plants"),
              summary: L("Merkmale des Lebens, Körperbau, Fortpflanzung, Entwicklung und Verhalten; Arten mit einfachen Hilfen bestimmen.", "Signs of life, body structure, reproduction, development and behaviour; identifying species with simple keys."),
              simulations: ["bestimmen", "verhalten", "wirbeltiere"],
            },
            {
              code: "3.5.2",
              title: L("Angepasstheit an Jahreszeiten und Lebensraum", "Adaptation to seasons and habitat"),
              summary: L("Winterschlaf, Winterruhe und Winterstarre, Tierwanderungen, Frühblüher sowie Wachstumsbedingungen von Pflanzen.", "Hibernation, winter rest and winter torpor, animal migration, early-flowering plants and the conditions plants need to grow."),
              simulations: ["angepasstheit"],
            },
            {
              code: "3.5.3",
              title: L("Früchte und Samen", "Fruits and seeds"),
              summary: L("Wie Pflanzen Früchte und Samen verbreiten, auch mit Modellen von Flugfrüchten.", "How plants disperse fruits and seeds, including models of winged fruits."),
              simulations: ["bluetenpflanzen"],
            },
            {
              code: "3.5.4",
              title: L("Nahrungsbeziehungen und Einfluss des Menschen", "Feeding relationships and human impact"),
              summary: L("Wer frisst wen in einem Lebensraum, und wie der Mensch Lebewesen und Lebensräume verändert.", "Who eats whom in a habitat, and how humans change living things and their habitats."),
              simulations: ["nahrungsnetz"],
            },
          ],
        },
        {
          code: "3.6",
          title: L("Bewegung zu Wasser, zu Lande und in der Luft", "Movement in water, on land and in the air"),
          summary: L("Fortbewegung als Angepasstheit und beim Menschen.", "Locomotion as adaptation and in humans."),
          parts: [
            {
              code: "3.6.1",
              title: L("Fortbewegung von Tieren", "How animals move"),
              summary: L("Gehen, Laufen, Fliegen und Schwimmen; Vogelkörper, Flügel, Federn und Schwimmblase als Angepasstheiten.", "Walking, running, flying and swimming; bird body, wings, feathers and swim bladder as adaptations."),
              simulations: ["vogelflug"],
            },
            {
              code: "3.6.2",
              title: L("Bewegung beim Menschen", "Human movement"),
              summary: L("Zusammenspiel von Muskeln, Sehnen und Knochen beim Heben, Werfen und Schieben; Folgerungen für die Gesunderhaltung.", "How muscles, tendons and bones work together in lifting, throwing and pushing; what this means for staying healthy."),
              simulations: ["bewegung", "skelett"],
            },
          ],
        },
        {
          code: "3.7",
          title: L("Körper und Gesundheit", "Body and health"),
          summary: L("Bewegungsapparat, Ernährung und Suchtvorbeugung.", "Locomotor system, nutrition and addiction prevention."),
          parts: [
            {
              code: "3.7.1",
              title: L("Bewegungsapparat des Menschen", "The human locomotor system"),
              summary: L("Aufbau und Aufgaben von Skelett, Gelenken und Muskeln.", "Structure and functions of the skeleton, joints and muscles."),
              simulations: ["bewegung", "skelett"],
            },
            {
              code: "3.7.2",
              title: L("Verdauung und Ernährung", "Digestion and nutrition"),
              summary: L("Verdauungsorgane, Nährstoffe und ihr Nachweis, ausgewogene Ernährung, Energiebedarf der Zellen.", "Digestive organs, nutrients and how to test for them, a balanced diet, the energy needs of cells."),
              simulations: ["verdauung", "ernaehrung"],
            },
            {
              code: "3.7.3",
              title: L("Körper bei Belastung", "The body under strain"),
              summary: L("Bei Anstrengung brauchen die Zellen mehr Nährstoffe, Atem- und Pulsfrequenz steigen; Nährstoffspeicher.", "During exercise the cells need more nutrients and breathing and pulse rates rise; nutrient stores."),
              simulations: ["herz-kreislauf"],
            },
            {
              code: "3.7.4",
              title: L("Suchtprävention", "Preventing addiction"),
              summary: L("Stoffliche und nichtstoffliche Suchtmittel und Strategien, sich gegen Suchtverhalten zu schützen.", "Substance and non-substance addictions and strategies to protect oneself from addictive behaviour."),
            },
          ],
        },
        {
          code: "3.8",
          title: L("Sexualerziehung", "Sex education"),
          summary: L("Körperliche Veränderungen, Verhütung und Vielfalt.", "Physical changes, contraception and diversity."),
          parts: [
            {
              code: "3.8.1",
              title: L("Wachstum, Pubertät und Identität", "Growth, puberty and identity"),
              summary: L("Veränderungen des Körpers in der Pubertät, Körpergefühl, Geschlechtsidentität, sexuelle Orientierungen, Rollenbilder, Medien und Respekt.", "Bodily changes in puberty, body awareness, gender identity, sexual orientations, role models, media and respect."),
              simulations: ["zyklus"],
            },
            {
              code: "3.8.2",
              title: L("Verhütung und Schutz", "Contraception and protection"),
              summary: L("Zeugung, Schwangerschaft und Empfängnisverhütung, Schutz vor sexuell übertragbaren Krankheiten, Beratungsstellen.", "Conception, pregnancy and contraception, protection against sexually transmitted diseases, advice centres."),
              simulations: ["zyklus"],
            },
          ],
        },
        {
          code: "3.9",
          title: L("Technik", "Technology"),
          summary: L("Gelenke als biologisches Vorbild beim Untersuchen von Geräten und Maschinen.", "Joints as a biological model when examining devices and machines."),
          simulations: ["bewegung"],
        },
      ],
    },
    {
      grade: 7,
      toGrade: 8,
      sourceUrl: "https://bildungsserver.berlin-brandenburg.de/",
      note: L("Themenfelder 3.1–3.4 für die Doppeljahrgangsstufe 7/8. Je nach Stundenvolumen darf ein gekennzeichnetes Themenfeld auch in 9/10 liegen; welches, ist im Text nicht erkennbar (Entwurf, bitte am Lehrplan prüfen). Unterbereiche eigene Gliederung.", "Topic fields 3.1–3.4 for grades 7/8. Depending on teaching time a marked topic field may move to 9/10; which one cannot be told from the text (draft, please check against the curriculum). Sub-units are our own breakdown."),
      units: [
        {
          code: "3.1",
          title: L("Die Zelle – kleinste Funktionseinheit des Lebendigen", "The cell – the smallest functional unit of life"),
          summary: L("Zellen und ihre Organisationsebenen.", "Cells and levels of organisation."),
          parts: [
            {
              code: "3.1.1",
              title: L("Bau von Pflanzen- und Tierzelle", "Structure of plant and animal cells"),
              summary: L("Zellbestandteile und ihre Aufgaben, Präparate mikroskopieren und zeichnen, Zellmodelle bauen.", "Cell components and their functions, examining and drawing slides under the microscope, building cell models."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "3.1.2",
              title: L("Kennzeichen des Lebendigen und Organisationsebenen", "Signs of life and levels of organisation"),
              summary: L("Woran man Lebendiges erkennt und wie Zellen Gewebe, Organe und Organismen bilden; Einzeller und spezialisierte Zellen.", "How living things can be recognised and how cells form tissues, organs and organisms; single-celled organisms and specialised cells."),
              simulations: ["kennzeichen-lebendiges", "einzeller"],
            },
          ],
        },
        {
          code: "3.2",
          title: L("Lebensräume und ihre Bewohner – vielfältige Wechselwirkungen", "Habitats and their inhabitants – diverse interactions"),
          summary: L("Aufbau und Beziehungen in Ökosystemen.", "Structure of and relationships in ecosystems."),
          parts: [
            {
              code: "3.2.1",
              title: L("Gliederung eines Ökosystems und Umweltfaktoren", "Structure of an ecosystem and environmental factors"),
              summary: L("Belebte und unbelebte Faktoren, Konkurrenz, Symbiose und Parasitismus; Arten bestimmen und im Gelände untersuchen.", "Living and non-living factors, competition, symbiosis and parasitism; identifying species and fieldwork."),
              simulations: ["oekologische-nische", "bestimmen", "wald"],
            },
            {
              code: "3.2.2",
              title: L("Nahrungsnetze, Energiefluss und Stoffkreisläufe", "Food webs, energy flow and material cycles"),
              summary: L("Produzenten, Konsumenten und Destruenten, Nahrungsketten und -netze, Trophiestufen und Kreisläufe.", "Producers, consumers and decomposers, food chains and webs, trophic levels and cycles."),
              simulations: ["nahrungsnetz"],
            },
            {
              code: "3.2.3",
              title: L("Bedeutung der Fotosynthese", "Importance of photosynthesis"),
              summary: L("Pflanzen bauen mit Licht energiereiche Stoffe auf und sind Grundlage des Ökosystems.", "Plants use light to build energy-rich substances and form the basis of the ecosystem."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "3.2.4",
              title: L("Eingriffe des Menschen und Nachhaltigkeit", "Human impact and sustainability"),
              summary: L("Jahreszeitliche und langfristige Veränderungen, Bedeutung der Ökosysteme für den Menschen, Umweltschutz.", "Seasonal and long-term changes, the importance of ecosystems for people, environmental protection."),
              simulations: ["biodiversitaet", "gewaesser"],
            },
          ],
        },
        {
          code: "3.3",
          title: L("Stoffwechsel des Menschen", "Human metabolism"),
          summary: L("Ernährung, Verdauung, Transport und Atmung.", "Nutrition, digestion, transport and breathing."),
          parts: [
            {
              code: "3.3.1",
              title: L("Ernährung und Verdauung", "Nutrition and digestion"),
              summary: L("Nähr- und Zusatzstoffe und ihr Nachweis, Energiegehalt, Bau und Funktion der Verdauungsorgane.", "Nutrients and additives and tests for them, energy content, structure and function of the digestive organs."),
              simulations: ["verdauung"],
            },
            {
              code: "3.3.2",
              title: L("Enzyme", "Enzymes"),
              summary: L("Wie Enzyme nach dem Schlüssel-Schloss-Prinzip Nährstoffe zerlegen.", "How enzymes break down nutrients according to the lock-and-key principle."),
              simulations: ["verdauung"],
            },
            {
              code: "3.3.3",
              title: L("Herz, Blutgefäße und Blut", "Heart, blood vessels and blood"),
              summary: L("Bau von Herz und Kreislauf mit Erkrankungen, Blutbestandteile und Blutgruppen; Puls und Blutdruck messen.", "Structure of heart and circulation including diseases, blood components and blood groups; measuring pulse and blood pressure."),
              simulations: ["herz-kreislauf", "blut"],
            },
            {
              code: "3.3.4",
              title: L("Atmung", "Breathing"),
              summary: L("Bau und Funktion der Atmungsorgane, Atembewegungen und Lungenmodell.", "Structure and function of the respiratory organs, breathing movements and a lung model."),
              simulations: ["atmung"],
            },
            {
              code: "3.3.5",
              title: L("Zellatmung", "Cellular respiration"),
              summary: L("Das Prinzip, mit dem Zellen chemisch gebundene Energie nutzbar machen.", "The principle by which cells make chemically bound energy usable."),
              simulations: ["zellatmung"],
            },
          ],
        },
        {
          code: "3.4",
          title: L("Sexualität, Fortpflanzung und Entwicklung", "Sexuality, reproduction and development"),
          summary: L("Menschliche Sexualität und Entwicklung.", "Human sexuality and development."),
          parts: [
            {
              code: "3.4.1",
              title: L("Geschlechtsorgane, Pubertät und Hormone", "Reproductive organs, puberty and hormones"),
              summary: L("Bau und Funktion der Geschlechtsorgane, Hormonwirkung und Zyklus, Liebe, Partnerschaft und Selbstbestimmung.", "Structure and function of the reproductive organs, hormone effects and the cycle, love, partnership and self-determination."),
              simulations: ["zyklus"],
            },
            {
              code: "3.4.2",
              title: L("Verhütung", "Contraception"),
              summary: L("Methoden der Verhütung mit Vor- und Nachteilen, Schutz vor übertragbaren Krankheiten.", "Contraceptive methods with their pros and cons, protection against transmissible diseases."),
              simulations: ["zyklus"],
            },
            {
              code: "3.4.3",
              title: L("Schwangerschaft und Geburt", "Pregnancy and birth"),
              summary: L("Befruchtung, Entwicklung von Embryo und Fetus, Geburt und vorgeburtliche Untersuchungen.", "Fertilisation, development of embryo and fetus, birth and prenatal tests."),
              simulations: ["zyklus"],
            },
          ],
        },
      ],
    },
    {
      grade: 9,
      toGrade: 10,
      sourceUrl: "https://bildungsserver.berlin-brandenburg.de/",
      note: L("Themenfelder 3.5–3.8 für die Doppeljahrgangsstufe 9/10. Das Wahlpflichtfach (3.9) wird schulintern gestaltet und ist nicht abgebildet.", "Topic fields 3.5–3.8 for grades 9/10. The elective subject (3.9) is designed by each school and not listed."),
      units: [
        {
          code: "3.5",
          title: L("Gesundheit – Krankheit", "Health – disease"),
          summary: L("Krankheitserreger und Abwehr.", "Pathogens and defence."),
          parts: [
            {
              code: "3.5.1",
              title: L("Bakterien, Viren und Infektionskrankheiten", "Bacteria, viruses and infectious diseases"),
              summary: L("Merkmale von Bakterien, Bau und Vermehrung von Viren, Antibiotika und Beispiele für Infektionen.", "Features of bacteria, structure and reproduction of viruses, antibiotics and examples of infections."),
              simulations: ["bakterien-viren"],
            },
            {
              code: "3.5.2",
              title: L("Immunsystem und Immunisierung", "Immune system and immunisation"),
              summary: L("Unspezifische und spezifische Abwehr, Antigen und Antikörper, aktive und passive Impfung, Allergien.", "Innate and adaptive defence, antigen and antibody, active and passive immunisation, allergies."),
              simulations: ["immunsystem", "allergien"],
            },
          ],
        },
        {
          code: "3.6",
          title: L("Bau und Funktion des Nervensystems", "Structure and function of the nervous system"),
          summary: L("Sinne, Nerven und Sucht.", "Senses, nerves and addiction."),
          parts: [
            {
              code: "3.6.1",
              title: L("Sinnesorgane", "Sense organs"),
              summary: L("Reizarten, Bau und Funktion eines ausgewählten Sinnesorgans und seine Störungen.", "Types of stimuli, structure and function of a selected sense organ and its disorders."),
              simulations: ["auge"],
            },
            {
              code: "3.6.2",
              title: L("Nervenzelle und Nervensystem", "Nerve cell and nervous system"),
              summary: L("Bau der Nervenzelle und Synapse, zentrales, peripheres und vegetatives System, Reflex und Reiz-Reaktions-Schema, Lernen und Stress.", "Structure of the nerve cell and synapse, central, peripheral and autonomic system, reflex and stimulus-response scheme, learning and stress."),
              simulations: ["gehirn-lernen", "stress-hormone"],
            },
            {
              code: "3.6.3",
              title: L("Sucht und Suchtprävention", "Addiction and prevention"),
              summary: L("Legale und illegale Drogen, Wege in die Abhängigkeit und Vorbeugung.", "Legal and illegal drugs, routes into dependency and prevention."),
              simulations: ["sucht"],
            },
          ],
        },
        {
          code: "3.7",
          title: L("Genetik", "Genetics"),
          summary: L("Chromosomen, Vererbungsregeln und Genetik des Menschen.", "Chromosomes, rules of inheritance and human genetics."),
          parts: [
            {
              code: "3.7.1",
              title: L("Chromosomen und Zellteilung", "Chromosomes and cell division"),
              summary: L("Chromosomen als Träger der Erbanlagen, Ablauf und Bedeutung von Mitose und Meiose.", "Chromosomes as carriers of hereditary information, stages and significance of mitosis and meiosis."),
              simulations: ["mitose", "meiose"],
            },
            {
              code: "3.7.2",
              title: L("Mendelsche Regeln", "Mendel's laws"),
              summary: L("Kreuzungsversuche, Genotyp und Phänotyp, Erbgänge und Kreuzungsschemata.", "Crossing experiments, genotype and phenotype, modes of inheritance and crossing diagrams."),
              simulations: ["mendel"],
            },
            {
              code: "3.7.3",
              title: L("Vererbung beim Menschen", "Human inheritance"),
              summary: L("Stammbäume und Karyogramme, Blutgruppen, Geschlechtsvererbung, genetische Beratung.", "Pedigrees and karyograms, blood groups, sex determination, genetic counselling."),
              simulations: ["mendel", "humangenetik"],
            },
            {
              code: "3.7.4",
              title: L("Mutation und Modifikation", "Mutation and modification"),
              summary: L("Veränderungen des Erbguts und genetisch bedingte Krankheiten, Abgrenzung zur umweltbedingten Merkmalsänderung.", "Changes in genetic material and genetic disorders, distinguished from environmentally caused changes in traits."),
              simulations: ["mutation"],
            },
          ],
        },
        {
          code: "3.8",
          title: L("Evolution", "Evolution"),
          summary: L("Entstehung der Vielfalt und Stellung des Menschen.", "Origin of diversity and the place of humans."),
          parts: [
            {
              code: "3.8.1",
              title: L("Evolutionstheorien und Evolutionsfaktoren", "Theories and factors of evolution"),
              summary: L("Lamarck und Darwin im Vergleich; Variabilität, Mutation, Selektion und Isolation.", "Lamarck and Darwin compared; variation, mutation, selection and isolation."),
              simulations: ["selektion"],
            },
            {
              code: "3.8.2",
              title: L("Indizien für die Evolution", "Evidence for evolution"),
              summary: L("Fossilien, Brückentiere, Rudimente, Homologie und Analogie, Verwandtschaft in Stammbäumen.", "Fossils, transitional forms, vestiges, homology and analogy, relationships in phylogenetic trees."),
              simulations: ["verwandtschaft", "fossilien"],
            },
            {
              code: "3.8.3",
              title: L("Evolution des Menschen", "Human evolution"),
              summary: L("Abstammung des Menschen, Vergleich von Schädeln.", "Human descent, comparing skulls."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://bildungsserver.berlin-brandenburg.de/",
      note: L("Q1/Q2 (Gymnasium mit Abitur nach 12: Jahrgangsstufe 11). Zuordnung zu den Kurshalbjahren verbindlich; Grund- und Leistungskurs in einem Eintrag. Die Wahlpflichtthemen der Einführungsphase (3.1.1–3.1.5) gelten für dreijährige Oberstufen und sind nicht abgebildet.", "Q1/Q2 (grade 11 at Gymnasien with Abitur after year 12). The allocation to half-years is binding; basic and advanced course in one entry. The elective topics of the introductory phase (3.1.1–3.1.5) apply to three-year upper schools and are not listed."),
      units: [
        {
          code: "3.2.1",
          title: L("Stoffwechsel und Informationsverarbeitung auf zellulärer Ebene", "Metabolism and information processing at cell level"),
          summary: L("Transport, Energiestoffwechsel und Nervenzellen (Q1).", "Transport, energy metabolism and nerve cells (Q1)."),
          parts: [
            {
              code: "3.2.1.1",
              title: L("Biomembran und Stofftransport", "Biomembrane and transport"),
              summary: L("Kompartimentierung, Diffusion, Osmose und Plasmolyse, aktiver und passiver Transport, Endo- und Exocytose.", "Compartments, diffusion, osmosis and plasmolysis, active and passive transport, endocytosis and exocytosis."),
              simulations: ["osmose", "biomembran"],
            },
            {
              code: "3.2.1.2",
              title: L("Enzyme und Stoffwechselregulation", "Enzymes and metabolic regulation"),
              summary: L("Substrat- und Wirkspezifität, Hemmung und Regulation der Enzymaktivität. Im Leistungskurs zusätzlich: Einflüsse wie Temperatur und pH untersuchen, Michaelis-Menten-Konstante.", "Substrate and reaction specificity, inhibition and regulation of enzyme activity. Advanced course additionally: investigating influences such as temperature and pH, Michaelis-Menten constant."),
              simulations: ["enzyme"],
            },
            {
              code: "3.2.1.3",
              title: L("Abbauender Stoffwechsel", "Catabolism"),
              summary: L("Feinbau des Mitochondriums, Stoff- und Energiebilanz von Glykolyse bis Atmungskette, ATP. Im Leistungskurs zusätzlich: Modell der Atmungskette, Gärungen.", "Fine structure of the mitochondrion, material and energy balance from glycolysis to the respiratory chain, ATP. Advanced course additionally: model of the respiratory chain, fermentation."),
              simulations: ["zellatmung"],
            },
            {
              code: "3.2.1.4",
              title: L("Nervenzelle und Potenziale", "Nerve cell and potentials"),
              summary: L("Bau der Nervenzelle, Ruhe- und Aktionspotenzial, Erregungsleitung, Potenzialmessung.", "Structure of the nerve cell, resting and action potential, conduction of excitation, measuring potentials."),
              simulations: ["aktionspotenzial"],
            },
            {
              code: "3.2.1.5",
              title: L("Synapsen", "Synapses"),
              summary: L("Erregende chemische und neuromuskuläre Synapse, Wirkung von Stoffen. Im Leistungskurs zusätzlich: hemmende Synapse, räumliche und zeitliche Summation.", "Excitatory chemical and neuromuscular synapse, effects of substances. Advanced course additionally: inhibitory synapse, spatial and temporal summation."),
              simulations: ["synapse"],
            },
            {
              code: "3.2.1.6",
              title: L("Sinne, Hormone und Lernen (Leistungskurs)", "Senses, hormones and learning (advanced course)"),
              summary: L("Nur im Leistungskurs: Sinneszellen und Rezeptorpotenzial, Hormonwirkung und Verschränkung mit dem Nervensystem, zelluläre Grundlagen des Lernens und Störungen.", "Advanced course only: sensory cells and receptor potential, hormone action and its link with the nervous system, cellular basis of learning and disorders."),
              simulations: ["gehirn-lernen", "stress-hormone", "lichtsinneszelle"],
            },
          ],
        },
        {
          code: "3.2.2",
          title: L("Lebewesen in ihrer Umwelt", "Organisms in their environment"),
          summary: L("Ökologie und Fotosynthese (Q2).", "Ecology and photosynthesis (Q2)."),
          parts: [
            {
              code: "3.2.2.1",
              title: L("Ökosysteme und abiotische Umwelt", "Ecosystems and abiotic environment"),
              summary: L("Biotop und Biozönose, Toleranzkurven und ökologische Potenz, Temperatur und Licht. Im Leistungskurs zusätzlich: Klimaregeln und Wasser.", "Biotope and biocoenosis, tolerance curves and ecological potency, temperature and light. Advanced course additionally: ecogeographical rules and water."),
              simulations: ["oekologische-nische", "angepasstheit"],
            },
            {
              code: "3.2.2.2",
              title: L("Aufbauender Stoffwechsel: Fotosynthese", "Anabolism: photosynthesis"),
              summary: L("Blattaufbau und Chloroplast, Absorptions- und Wirkungsspektrum, Calvin-Zyklus, abiotische Einflüsse. Im Leistungskurs zusätzlich: Modell der Lichtreaktion, C4-Pflanzen, Tracer-Methode.", "Leaf structure and chloroplast, absorption and action spectrum, Calvin cycle, abiotic influences. Advanced course additionally: model of the light reactions, C4 plants, tracer method."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "3.2.2.3",
              title: L("Beziehungen zwischen Lebewesen und Populationen", "Relationships between organisms and populations"),
              summary: L("Konkurrenz, Parasitismus, Symbiose, Räuber-Beute-Beziehungen und Lotka-Volterra-Regeln. Im Leistungskurs zusätzlich: Wachstumsmodelle, K- und r-Strategie.", "Competition, parasitism, symbiosis, predator-prey relationships and Lotka-Volterra rules. Advanced course additionally: growth models, K and r strategies."),
              simulations: ["raeuber-beute", "oekologische-nische", "populationswachstum"],
            },
            {
              code: "3.2.2.4",
              title: L("Nische, Stoffkreisläufe und Energiefluss", "Niche, material cycles and energy flow"),
              summary: L("Ökologische Nische, Kohlenstoffkreislauf, Nahrungsnetz, Freilanduntersuchungen. Im Leistungskurs zusätzlich: Stickstoffkreislauf, quantitative Erfassung von Arten.", "Ecological niche, carbon cycle, food web, field studies. Advanced course additionally: nitrogen cycle, quantitative species surveys."),
              simulations: ["nahrungsnetz", "oekologische-nische", "stickstoffkreislauf"],
            },
            {
              code: "3.2.2.5",
              title: L("Mensch, Nachhaltigkeit und Biodiversität", "Humans, sustainability and biodiversity"),
              summary: L("Folgen des Treibhauseffekts, Ökosystemmanagement, Renaturierung und Artenvielfalt. Im Leistungskurs zusätzlich: hormonartig wirkende Stoffe, ökologischer Fußabdruck.", "Consequences of the greenhouse effect, ecosystem management, restoration and biodiversity. Advanced course additionally: hormone-like substances, ecological footprint."),
              simulations: ["biodiversitaet"],
            },
          ],
        },
      ],
    },
    {
      grade: 12,
      sourceUrl: "https://bildungsserver.berlin-brandenburg.de/",
      note: L("Q3/Q4 = Jahrgangsstufe 12. Grund- und Leistungskurs in einem Eintrag; LK-Zusätze sind gekennzeichnet.", "Q3/Q4 = grade 12. Basic and advanced course in one entry; advanced-course additions are marked."),
      units: [
        {
          code: "3.2.3",
          title: L("Molekulargenetische Grundlagen des Lebens", "Molecular genetic basis of life"),
          summary: L("Von der DNA zum Merkmal (Q3).", "From DNA to trait (Q3)."),
          parts: [
            {
              code: "3.2.3.1",
              title: L("DNA, RNA und Replikation", "DNA, RNA and replication"),
              summary: L("Bau von DNA und RNA und semikonservative Verdopplung.", "Structure of DNA and RNA and semiconservative replication."),
              simulations: ["dna-replikation"],
            },
            {
              code: "3.2.3.2",
              title: L("Proteinbiosynthese und Genmutationen", "Protein synthesis and gene mutations"),
              summary: L("Transkription, RNA-Prozessierung, Translation, genetischer Code und Arten von Genmutationen.", "Transcription, RNA processing, translation, genetic code and types of gene mutations."),
              simulations: ["proteinbiosynthese"],
            },
            {
              code: "3.2.3.3",
              title: L("Regulation der Genaktivität, Epigenetik und Krebs", "Gene regulation, epigenetics and cancer"),
              summary: L("Transkriptionsfaktoren und Methylierung bei Eukaryoten. Im Leistungskurs zusätzlich: RNA-Interferenz, Histonmodifikation, Krebszellen und Onkogene.", "Transcription factors and methylation in eukaryotes. Advanced course additionally: RNA interference, histone modification, cancer cells and oncogenes."),
              simulations: ["krebs", "epigenetik"],
            },
            {
              code: "3.2.3.4",
              title: L("Genetik menschlicher Erkrankungen", "Genetics of human diseases"),
              summary: L("Familienstammbäume, Gentests und Beratung, Gentherapie, personalisierte Medizin.", "Family pedigrees, genetic tests and counselling, gene therapy, personalised medicine."),
              simulations: ["humangenetik"],
            },
            {
              code: "3.2.3.5",
              title: L("Gentechnische Verfahren (Leistungskurs)", "Genetic engineering methods (advanced course)"),
              summary: L("Nur im Leistungskurs: PCR, Gelelektrophorese, Restriktionsenzyme, Plasmide, gentechnisch veränderte Organismen und Geneditierung.", "Advanced course only: PCR, gel electrophoresis, restriction enzymes, plasmids, genetically modified organisms and gene editing."),
              simulations: ["gentechnik", "gentechnik-nutzen"],
            },
          ],
        },
        {
          code: "3.2.4",
          title: L("Vielfalt und Entwicklung des Lebens", "Diversity and development of life"),
          summary: L("Evolution (Q4).", "Evolution (Q4)."),
          parts: [
            {
              code: "3.2.4.1",
              title: L("Synthetische Evolutionstheorie", "Modern synthesis of evolution"),
              summary: L("Mutation, Rekombination, Selektion, Drift und Isolation, Fitness; Abgrenzung von nichtwissenschaftlichen Vorstellungen.", "Mutation, recombination, selection, drift and isolation, fitness; distinction from non-scientific ideas."),
              simulations: ["selektion"],
            },
            {
              code: "3.2.4.2",
              title: L("Artbildung und Koevolution", "Speciation and coevolution"),
              summary: L("Artbegriffe, allopatrische Artbildung, adaptive Radiation und Koevolution. Im Leistungskurs zusätzlich: sympatrische Artbildung, Isolationsmechanismen.", "Species concepts, allopatric speciation, adaptive radiation and coevolution. Advanced course additionally: sympatric speciation, isolating mechanisms."),
              simulations: ["artbildung"],
            },
            {
              code: "3.2.4.3",
              title: L("Belege der Evolution und Stammbäume", "Evidence for evolution and phylogenetic trees"),
              summary: L("Homologien und Analogien, molekularbiologische Homologien, ursprüngliche und abgeleitete Merkmale.", "Homologies and analogies, molecular homologies, ancestral and derived characters."),
              simulations: ["verwandtschaft", "fossilien"],
            },
            {
              code: "3.2.4.4",
              title: L("Verhalten und Evolution", "Behaviour and evolution"),
              summary: L("Anpassungswert von Verhalten und Kosten-Nutzen-Betrachtung. Im Leistungskurs zusätzlich: Sozial- und Fortpflanzungsverhalten bei Primaten.", "Adaptive value of behaviour and cost-benefit analysis. Advanced course additionally: social and reproductive behaviour of primates."),
              simulations: ["verhalten"],
            },
            {
              code: "3.2.4.5",
              title: L("Evolution des Menschen (Leistungskurs)", "Human evolution (advanced course)"),
              summary: L("Nur im Leistungskurs: Ursprung, Fossilgeschichte und Verbreitung des Menschen, kulturelle Evolution.", "Advanced course only: origin, fossil record and spread of humans, cultural evolution."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
      ],
    },
  ],
};
