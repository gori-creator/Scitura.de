import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Bayern (LehrplanPLUS).
 * Aufbereitung: docs/lehrplaene/bayern-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const bayernGymnasiumBiologie: StateCurriculum = {
  id: "bayern-gymnasium-biologie",
  subject: "biologie",
  slug: L("bayern-gymnasium", "bavaria-gymnasium"),
  state: L("Bayern", "Bavaria"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "LehrplanPLUS",
  grades: [
    {
      grade: 5,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Natur und Technik ist ein Fächerverbund; erfasst ist nur der Schwerpunkt Biologie. Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile. Entwurf, bitte am Lehrplan prüfen.", "Science and Technology is a combined subject; only the biology strand is captured. Codes are our own short codes based on the LehrplanPLUS area numbers. The area on inquiry, communication and evaluation appears as a method row. Draft, please check against the curriculum."),
      units: [
        {
          code: "NT5 2.1",
          title: L("Erkenntnisse gewinnen – kommunizieren – bewerten", "Gaining knowledge, communicating, evaluating"),
          summary: L("Naturwissenschaftlich arbeiten: Fragen stellen, Versuche planen und auswerten, Darstellungen und Quellen nutzen und begründet bewerten.", "Working scientifically: asking questions, planning and evaluating experiments, using representations and sources and giving reasoned judgements."),
          method: true,
        },
        {
          code: "NT5 2.2",
          title: L("Biologie – die Wissenschaft von den Lebewesen", "Biology, the science of living things"),
          summary: L("Lebewesen von Unbelebtem abgrenzen, Gewebe mikroskopieren und Tier- mit Pflanzenzellen vergleichen.", "Distinguishing living from non-living things, examining tissues under the microscope and comparing animal and plant cells."),
          simulations: ["zelle-mikroskop", "kennzeichen-lebendiges"],
        },
        {
          code: "NT5 2.3",
          title: L("Der Mensch als Lebewesen", "The human being as a living organism"),
          summary: L("Sinne, Bewegung, Stoffwechsel und Fortpflanzung des Menschen.", "Human senses, movement, metabolism and reproduction."),
          parts: [
            {
              code: "NT5 2.3.1",
              title: L("Informationsaufnahme, -verarbeitung und Reaktion", "Receiving and processing information, reacting"),
              summary: L("Sinnesorgane im Überblick, Reiz-Reaktions-Kette, Schutz der Sinne und Einfluss von Suchtmitteln auf die Reaktion.", "Overview of the sense organs, stimulus-response chain, protecting the senses and effects of drugs on reaction."),
              simulations: ["sinne"],
            },
            {
              code: "NT5 2.3.2",
              title: L("Aktive Bewegung", "Active movement"),
              summary: L("Skelett, Gelenktypen, Muskeln als Gegenspieler und Gesundheit des Bewegungsapparats.", "Skeleton, types of joint, antagonistic muscles and healthy musculoskeletal system."),
              simulations: ["bewegung"],
            },
            {
              code: "NT5 2.3.3",
              title: L("Stoffwechsel: Ernährung, Verdauung und Zellatmung", "Metabolism: nutrition, digestion and respiration"),
              summary: L("Nährstoffe und Energiegehalt, ausgewogene Ernährung, Verdauungsorgane und ein einfaches Schema der Zellatmung.", "Nutrients and energy content, balanced diet, digestive organs and a simple scheme of cellular respiration."),
              simulations: ["verdauung", "ernaehrung"],
            },
            {
              code: "NT5 2.3.4",
              title: L("Stoffwechsel: Gasaustausch und Blutkreislauf", "Metabolism: gas exchange and circulation"),
              summary: L("Gasaustausch in Lunge und Gewebe, Herz und Gefäße, Puls und Atmung bei Belastung, Folgen des Rauchens.", "Gas exchange in lungs and tissues, heart and vessels, pulse and breathing during exercise, effects of smoking."),
              simulations: ["atmung", "herz-kreislauf"],
            },
            {
              code: "NT5 2.3.5",
              title: L("Fortpflanzung, Wachstum und Entwicklung", "Reproduction, growth and development"),
              summary: L("Geschlechtsorgane, Befruchtung, vereinfachter Zyklus, Pubertät, Hygiene und Schutz vor Missbrauch.", "Reproductive organs, fertilisation, a simplified cycle, puberty, hygiene and protection from abuse."),
              simulations: ["zyklus"],
            },
          ],
        },
        {
          code: "NT5 2.4",
          title: L("Samenpflanzen als Lebewesen", "Seed plants as living things"),
          summary: L("Blütenbau und Blütendiagramme, Bestäubung durch Wind und Tiere, Befruchtung und zwei Pflanzenfamilien.", "Flower structure and floral diagrams, wind and animal pollination, fertilisation and two plant families."),
          simulations: ["bluetenpflanzen"],
        },
        {
          code: "NT5 2.5",
          title: L("Ökosystem Grünland", "Grassland ecosystem"),
          summary: L("Pflanzen bestimmen, Umweltfaktoren messen und intensive mit extensiver Bewirtschaftung vergleichen.", "Identifying plants, measuring environmental factors and comparing intensive with extensive land use."),
          simulations: ["bestimmen"],
        },
      ],
    },
    {
      grade: 6,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Natur und Technik ist ein Fächerverbund; erfasst ist nur der Schwerpunkt Biologie. Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile. Entwurf, bitte am Lehrplan prüfen.", "Science and Technology is a combined subject; only the biology strand is captured. Codes are our own short codes based on the LehrplanPLUS area numbers. The area on inquiry, communication and evaluation appears as a method row. Draft, please check against the curriculum."),
      units: [
        {
          code: "NT6 1.1",
          title: L("Erkenntnisse gewinnen – kommunizieren – bewerten", "Gaining knowledge, communicating, evaluating"),
          summary: L("Naturwissenschaftlich arbeiten: Fragen stellen, Versuche planen und auswerten, Darstellungen und Quellen nutzen und begründet bewerten.", "Working scientifically: asking questions, planning and evaluating experiments, using representations and sources and giving reasoned judgements."),
          method: true,
        },
        {
          code: "NT6 1.2",
          title: L("Samenpflanzen als Lebewesen", "Seed plants as living things"),
          summary: L("Fortpflanzung, Stoffwechsel und Reizbarkeit der Pflanzen.", "Reproduction, metabolism and responsiveness of plants."),
          parts: [
            {
              code: "NT6 1.2.1",
              title: L("Früchte, Samen und Keimung", "Fruits, seeds and germination"),
              summary: L("Samenbau, Ausbreitungsstrategien, Bionik, ungeschlechtliche Vermehrung und Einflüsse auf Keimung und Wachstum.", "Seed structure, dispersal strategies, bionics, asexual reproduction and factors affecting germination and growth."),
              simulations: ["bluetenpflanzen"],
            },
            {
              code: "NT6 1.2.2",
              title: L("Fotosynthese und Zellatmung", "Photosynthesis and respiration"),
              summary: L("Aufgaben von Wurzel, Spross und Blatt, beide Prozesse auf Teilchenebene und ihre Bedeutung.", "Functions of root, stem and leaf, both processes at particle level and their importance."),
              simulations: ["fotosynthese-faktoren", "pflanzenorgane"],
            },
            {
              code: "NT6 1.2.3",
              title: L("Reizbarkeit der Pflanzen", "Responsiveness of plants"),
              summary: L("Reaktionen auf Licht wie die Krümmung zum Licht und Vergleich mit der Reiz-Reaktions-Kette.", "Responses to light such as bending towards it, compared with the stimulus-response chain."),
            },
          ],
        },
        {
          code: "NT6 1.3",
          title: L("Biodiversität bei Wirbeltieren – Variabilität und Angepasstheit", "Vertebrate biodiversity: variation and adaptation"),
          summary: L("Wirbeltiere in Bewegung, Stoffwechsel, Fortpflanzung und Sinnen vergleichen.", "Comparing vertebrates in movement, metabolism, reproduction and senses."),
          parts: [
            {
              code: "NT6 1.3.1",
              title: L("Aktive Bewegung", "Active movement"),
              summary: L("Fortbewegung im Wasser, an Land und in der Luft und Übertragung auf Technik.", "Locomotion in water, on land and in air, and its transfer to technology."),
            },
            {
              code: "NT6 1.3.2",
              title: L("Stoffaufnahme und Energiehaushalt", "Uptake of substances and energy budget"),
              summary: L("Nahrungserwerb, Atmung in Wasser und Luft, Körpertemperatur und Überwinterung.", "Feeding strategies, breathing in water and air, body temperature and overwintering."),
              simulations: ["angepasstheit"],
            },
            {
              code: "NT6 1.3.3",
              title: L("Fortpflanzung und Individualentwicklung", "Reproduction and development"),
              summary: L("Befruchtung, Eier, Metamorphose, Jungentypen, Brutpflege und Signale bei der Balz.", "Fertilisation, eggs, metamorphosis, types of young, parental care and courtship signals."),
            },
            {
              code: "NT6 1.3.4",
              title: L("Informationsaufnahme", "Sensing information"),
              summary: L("Besondere Sinnesleistungen wie Ultraschallortung oder Seitenlinienorgan.", "Special senses such as echolocation or the lateral line organ."),
              simulations: ["sinne"],
            },
          ],
        },
        {
          code: "NT6 1.4",
          title: L("Verwandtschaft der Wirbeltiere und Evolution", "Vertebrate relationships and evolution"),
          summary: L("Wirbeltierklassen nach Merkmalen ordnen, einfaches Evolutionsmodell, Züchtung und tiergerechte Haltung.", "Classifying vertebrates by features, a simple model of evolution, breeding and animal welfare."),
          parts: [
            {
              code: "NT6 1.4.1",
              title: L("Wirbeltierklassen und einfache Evolution", "Vertebrate classes and simple evolution"),
              summary: L("Merkmale der Klassen und Vorteile durch veränderte Merkmale.", "Features of the classes and advantages of varied traits."),
              simulations: ["wirbeltiere"],
            },
            {
              code: "NT6 1.4.2",
              title: L("Züchtung, Nutz- und Heimtiere", "Breeding, farm animals and pets"),
              summary: L("Züchtung mit natürlicher Evolution vergleichen und Haltung bewerten.", "Comparing breeding with natural evolution and judging animal husbandry."),
              simulations: ["haustiere"],
            },
          ],
        },
        {
          code: "NT6 1.5",
          title: L("Ökosystem Gewässer", "Aquatic ecosystem"),
          summary: L("Abiotische Faktoren messen, Arten bestimmen, Nahrungsnetz und Einflüsse des Menschen.", "Measuring abiotic factors, identifying species, the food web and human influences."),
          simulations: ["nahrungsnetz", "bestimmen", "gewaesser"],
        },
      ],
    },
    {
      grade: 8,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile.", "Codes are our own short codes based on the LehrplanPLUS area numbers. The area on inquiry, communication and evaluation appears as a method row."),
      units: [
        {
          code: "B8 1",
          title: L("Erkenntnisse gewinnen – kommunizieren – bewerten", "Gaining knowledge, communicating, evaluating"),
          summary: L("Naturwissenschaftlich arbeiten: Fragen stellen, Versuche planen und auswerten, Darstellungen und Quellen nutzen und begründet bewerten.", "Working scientifically: asking questions, planning and evaluating experiments, using representations and sources and giving reasoned judgements."),
          method: true,
        },
        {
          code: "B8 2",
          title: L("Informationsaufnahme, -verarbeitung und Reaktion beim Menschen", "Human information reception, processing and response"),
          summary: L("Nervensystem, Sinne und Hormone.", "Nervous system, senses and hormones."),
          parts: [
            {
              code: "B8 2.1",
              title: L("Nervenzelle und Synapse", "Neuron and synapse"),
              summary: L("Bau der Nervenzelle, chemische Synapse und Weiterleitung in der Reiz-Reaktions-Kette.", "Structure of a neuron, chemical synapse and transmission along the stimulus-response chain."),
              simulations: ["synapse"],
            },
            {
              code: "B8 2.2",
              title: L("Auge und Sehen", "The eye and vision"),
              summary: L("Lichtbrechung, Akkommodation, Sehfehler, Sehsinneszellen und Wahrnehmung im Gehirn.", "Refraction, accommodation, vision defects, photoreceptors and perception in the brain."),
              simulations: ["auge"],
            },
            {
              code: "B8 2.3",
              title: L("Hören und Lärmschutz", "Hearing and noise protection"),
              summary: L("Grundlagen des Hörens und Vermeidung von Hörschäden.", "Basics of hearing and preventing hearing damage."),
              simulations: ["ohr"],
            },
            {
              code: "B8 2.4",
              title: L("Hormone, Blutzucker und Stress", "Hormones, blood sugar and stress"),
              summary: L("Wirkung von Hormonen, Blutzuckerregelung und Diabetes, Stressreaktion, Vergleich mit dem Nervensystem.", "How hormones act, blood sugar control and diabetes, the stress response, comparison with the nervous system."),
              simulations: ["blutzucker", "stress-hormone"],
            },
          ],
        },
        {
          code: "B8 3",
          title: L("Fortpflanzung und Individualentwicklung des Menschen", "Human reproduction and development"),
          summary: L("Sexualität, Pubertät, Zyklus mit Hormonen, Schwangerschaft, Empfängnisregelung und Schutz vor sexuell übertragbaren Krankheiten.", "Sexuality, puberty, the hormonal cycle, pregnancy, contraception and protection against sexually transmitted diseases."),
          simulations: ["zyklus"],
        },
        {
          code: "B8 4",
          title: L("Verhalten – genetisch bedingt und erlernt", "Behaviour: innate and learned"),
          summary: L("Auslösende Reize und innere Faktoren, angeborenes Verhalten, Prägung und Konditionierung.", "Triggering stimuli and internal factors, innate behaviour, imprinting and conditioning."),
          simulations: ["verhalten"],
        },
        {
          code: "B8 5",
          title: L("Suchtgefahren und Gesundheit", "Risks of addiction and health"),
          summary: L("Genuss und Sucht unterscheiden, Suchtformen und Ursachen, Lebenskompetenzen.", "Distinguishing enjoyment from addiction, forms and causes of addiction, life skills."),
          simulations: ["sucht"],
        },
        {
          code: "B8 6",
          title: L("Ökosysteme unter dem Einfluss des Menschen", "Ecosystems under human influence"),
          summary: L("Sukzession, Eingriffe in ein ortsnahes Ökosystem, Nachhaltigkeit und ökologischer Fußabdruck.", "Succession, human intervention in a local ecosystem, sustainability and ecological footprint."),
          simulations: ["biodiversitaet"],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile.", "Codes are our own short codes based on the LehrplanPLUS area numbers. The area on inquiry, communication and evaluation appears as a method row."),
      units: [
        {
          code: "B9 1",
          title: L("Erkenntnisse gewinnen – kommunizieren – bewerten", "Gaining knowledge, communicating, evaluating"),
          summary: L("Naturwissenschaftlich arbeiten: Fragen stellen, Versuche planen und auswerten, Darstellungen und Quellen nutzen und begründet bewerten.", "Working scientifically: asking questions, planning and evaluating experiments, using representations and sources and giving reasoned judgements."),
          method: true,
        },
        {
          code: "B9 2",
          title: L("Mikroorganismen in der Biotechnologie", "Microorganisms in biotechnology"),
          summary: L("Bakterien und Pilze, Vermehrung, Gärungen und Zellatmung, Lebensmittelherstellung und Konservierung.", "Bacteria and fungi, reproduction, fermentation and respiration, food production and preservation."),
          simulations: ["zellatmung", "bakterien-viren"],
        },
        {
          code: "B9 3",
          title: L("Genetik und Gentechnik", "Genetics and genetic engineering"),
          summary: L("Vom Gen zum Merkmal, Vervielfältigung und Neukombination der Erbinformation.", "From gene to trait, copying and recombining genetic information."),
          parts: [
            {
              code: "B9 3.1",
              title: L("Proteine, DNA und Proteinbiosynthese", "Proteins, DNA and protein synthesis"),
              summary: L("Vielfalt der Proteine, DNA-Modell und Grundprinzip vom Gen zum Merkmal.", "Diversity of proteins, a DNA model and the basic path from gene to trait."),
              simulations: ["proteinbiosynthese"],
            },
            {
              code: "B9 3.2",
              title: L("Organisation und Vervielfältigung genetischer Information", "Organisation and copying of genetic information"),
              summary: L("Chromosomen und Plasmid, Replikation, Zellzyklus und Mitose.", "Chromosomes and plasmids, replication, cell cycle and mitosis."),
              simulations: ["mitose", "dna-replikation"],
            },
            {
              code: "B9 3.3",
              title: L("Veränderung und Neukombination genetischer Information", "Change and recombination of genetic information"),
              summary: L("Meiose und Befruchtung, Trisomie 21, vorgeburtliche Diagnostik, Einbau von Fremd-DNA und ethische Fragen.", "Meiosis and fertilisation, trisomy 21, prenatal diagnosis, insertion of foreign DNA and ethical issues."),
              simulations: ["meiose"],
            },
          ],
        },
        {
          code: "B9 4",
          title: L("Evolution", "Evolution"),
          summary: L("Fossilreihen und Brückentiere, erweiterte Evolutionstheorie mit Variabilität, Selektion und Isolation.", "Fossil series and transitional forms, extended theory of evolution with variation, selection and isolation."),
          simulations: ["selektion", "artbildung", "fossilien"],
        },
        {
          code: "B9 5",
          title: L("Biodiversität bei Wirbellosen – Variabilität und Angepasstheit", "Invertebrate biodiversity: variation and adaptation"),
          summary: L("Insekten und andere Wirbellose vergleichen.", "Comparing insects and other invertebrates."),
          parts: [
            {
              code: "B9 5.1",
              title: L("Aktive Bewegung", "Active movement"),
              summary: L("Außenskelett aus Chitin, Muskeln und Fortbewegung der Insekten.", "Chitin exoskeleton, muscles and insect locomotion."),
              simulations: ["insekten"],
            },
            {
              code: "B9 5.2",
              title: L("Stoffwechsel", "Metabolism"),
              summary: L("Tracheen, offener Kreislauf, Mundwerkzeuge und Bedeutung für den Menschen.", "Tracheae, open circulation, mouthparts and relevance to humans."),
              simulations: ["insekten"],
            },
            {
              code: "B9 5.3",
              title: L("Fortpflanzung und Entwicklung", "Reproduction and development"),
              summary: L("Fortpflanzungsformen, Häutung und Verwandlung.", "Forms of reproduction, moulting and metamorphosis."),
              simulations: ["insekten"],
            },
            {
              code: "B9 5.4",
              title: L("Sinne, Nervensystem und Kommunikation", "Senses, nervous system and communication"),
              summary: L("Strickleiternervensystem, Facettenauge, Signale, Tarnung und Staatenbildung.", "Ladder-like nervous system, compound eyes, signals, camouflage and social colonies."),
              simulations: ["insekten"],
            },
          ],
        },
        {
          code: "B9 6",
          title: L("Ökosystem Boden", "Soil ecosystem"),
          summary: L("Bodeneigenschaften, Nahrungsnetz, Humusbildung, Kohlenstoffkreislauf und Bodenschutz.", "Soil properties, food web, humus formation, carbon cycle and soil protection."),
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile.", "Codes are our own short codes based on the LehrplanPLUS area numbers. The area on inquiry, communication and evaluation appears as a method row."),
      units: [
        {
          code: "B10 1",
          title: L("Erkenntnisse gewinnen – kommunizieren – bewerten", "Gaining knowledge, communicating, evaluating"),
          summary: L("Naturwissenschaftlich arbeiten: Fragen stellen, Versuche planen und auswerten, Darstellungen und Quellen nutzen und begründet bewerten.", "Working scientifically: asking questions, planning and evaluating experiments, using representations and sources and giving reasoned judgements."),
          method: true,
        },
        {
          code: "B10 2",
          title: L("Ökosystem Mensch", "The human as an ecosystem"),
          summary: L("Symbionten, Parasiten, Bakterien und Viren, Hygiene, unspezifische und spezifische Abwehr, Impfung und Antibiotikaresistenz.", "Symbionts, parasites, bacteria and viruses, hygiene, innate and adaptive defence, vaccination and antibiotic resistance."),
          simulations: ["immunsystem", "bakterien-viren", "parasiten"],
        },
        {
          code: "B10 3",
          title: L("Stoff- und Energieumwandlung im Menschen", "Conversion of matter and energy in humans"),
          summary: L("Nährstoffe, Verdauung, Gastransport und Energiegewinnung.", "Nutrients, digestion, gas transport and energy supply."),
          parts: [
            {
              code: "B10 3.1",
              title: L("Biomoleküle als Energieträger und Baustoffe", "Biomolecules as fuels and building materials"),
              summary: L("Kohlenhydrate, Fette, Proteine, Vitamine und Mineralsalze und ausgewogene Ernährung.", "Carbohydrates, fats, proteins, vitamins and minerals, and a balanced diet."),
              simulations: ["ernaehrung"],
            },
            {
              code: "B10 3.2",
              title: L("Verdauung", "Digestion"),
              summary: L("Enzyme als Biokatalysatoren und Einflüsse auf ihre Aktivität, Verdauungswege und Resorption im Dünndarm.", "Enzymes as biocatalysts and factors affecting their activity, the digestive tract and absorption in the small intestine."),
              simulations: ["enzyme", "verdauung"],
            },
            {
              code: "B10 3.3",
              title: L("Gasaustausch und Atemgastransport", "Gas exchange and transport of respiratory gases"),
              summary: L("Diffusion, Hämoglobin, Herz und Kreislauf, Gesundheit und Erkrankungen.", "Diffusion, haemoglobin, heart and circulation, health and disease."),
              simulations: ["atmung", "herz-kreislauf"],
            },
            {
              code: "B10 3.4",
              title: L("Energiebereitstellung durch Stoffwechsel", "Energy supply by metabolism"),
              summary: L("ATP, Zellatmung und Milchsäuregärung im Vergleich und Sportphysiologie.", "ATP, comparison of respiration and lactic acid fermentation, sports physiology."),
              simulations: ["zellatmung"],
            },
          ],
        },
        {
          code: "B10 4",
          title: L("Vergangenheit und Zukunft des Menschen", "The past and future of humans"),
          summary: L("Systematik der Lebewesen, Fossilfunde und Hypothesen zur Menschwerdung, Populationsentwicklung und kulturelle Evolution.", "Classification of organisms, fossil finds and hypotheses on human origins, population growth and cultural evolution."),
          simulations: ["evolution-mensch"],
        },
      ],
    },
    {
      grade: 12,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile. Grundlegendes und erhöhtes Anforderungsniveau sind zusammengefasst. Der Fachlehrplan für Klasse 11 lag als Quelle nicht vor und fehlt deshalb hier. Entwurf, bitte am Lehrplan prüfen.", "Codes are our own short codes based on the LehrplanPLUS area numbers. The area on inquiry, communication and evaluation appears as a method row. Basic and advanced level are combined. The curriculum for grade 11 was not available as a source and is therefore missing here. Draft, please check against the curriculum."),
      units: [
        {
          code: "B12 1",
          title: L("Erkenntnisse gewinnen – kommunizieren – bewerten", "Gaining knowledge, communicating, evaluating"),
          summary: L("Naturwissenschaftlich arbeiten: Fragen stellen, Versuche planen und auswerten, Darstellungen und Quellen nutzen und begründet bewerten.", "Working scientifically: asking questions, planning and evaluating experiments, using representations and sources and giving reasoned judgements."),
          method: true,
        },
        {
          code: "B12 2",
          title: L("Genetik und Gentechnik", "Genetics and genetic engineering"),
          summary: L("Speicherung, Regulation, Weitergabe und Veränderung der Erbinformation.", "Storage, regulation, transmission and alteration of genetic information."),
          parts: [
            {
              code: "B12 2.1",
              title: L("Speicherung und Realisierung genetischer Information", "Storage and expression of genetic information"),
              summary: L("DNA und RNA, genetischer Code und Proteinbiosynthese bei Eukaryoten. Auf erhöhtem Niveau zusätzlich: alternatives Spleißen, HIV, Antisense-RNA, Antibiotika und Knock-out-Organismen.", "DNA and RNA, the genetic code and protein synthesis in eukaryotes. Advanced level also: alternative splicing, HIV, antisense RNA, antibiotics and knock-out organisms."),
              simulations: ["proteinbiosynthese"],
            },
            {
              code: "B12 2.2",
              title: L("Regulation der Genaktivität", "Regulation of gene activity"),
              summary: L("Transkriptionsfaktoren, DNA-Methylierung und Stammzellen. Auf erhöhtem Niveau zusätzlich: RNA-Interferenz und Histonmodifikation.", "Transcription factors, DNA methylation and stem cells. Advanced level also: RNA interference and histone modification."),
              simulations: ["epigenetik"],
            },
            {
              code: "B12 2.3",
              title: L("Vervielfältigung genetischer Information", "Copying genetic information"),
              summary: L("Replikation, PCR, Zellzyklus und Mitose. Auf erhöhtem Niveau zusätzlich: DNA-Reparatur, Apoptose und Tumorbildung.", "Replication, PCR, cell cycle and mitosis. Advanced level also: DNA repair, apoptosis and tumour formation."),
              simulations: ["dna-replikation", "mitose", "gentechnik"],
            },
            {
              code: "B12 2.4",
              title: L("Neukombination und Veränderung genetischer Information", "Recombination and alteration of genetic information"),
              summary: L("Meiose, Genom- und Genmutationen, Veränderung von Erbanlagen (u. a. CRISPR/Cas), Anwendungen der Gentechnik und Ethik. Auf erhöhtem Niveau zusätzlich: gonosomale Abweichungen, Polyploidie und Krebsgene.", "Meiosis, genome and gene mutations, altering genes (e.g. CRISPR/Cas), applications of genetic engineering and ethics. Advanced level also: sex chromosome anomalies, polyploidy and cancer genes."),
              simulations: ["meiose", "gentechnik-nutzen"],
            },
            {
              code: "B12 2.5",
              title: L("Weitergabe genetischer Information", "Inheritance"),
              summary: L("Mendelsche Regeln und ihre zellbiologischen Grundlagen, Ein- und Zweifaktorerbgänge, Rhesus- und AB0-System. Auf erhöhtem Niveau zusätzlich: Genkopplung und Crossing-over, epigenetische Vererbung.", "Mendelian rules and their cell biological basis, mono- and dihybrid crosses, Rhesus and AB0 systems. Advanced level also: gene linkage and crossing over, epigenetic inheritance."),
              simulations: ["mendel"],
            },
            {
              code: "B12 2.6",
              title: L("Genetik menschlicher Erkrankungen und DNA-Analytik", "Human genetic disorders and DNA analysis"),
              summary: L("Erbgänge und Stammbaumanalyse, Familienberatung, Gelelektrophorese, Fingerabdruck und Sequenzierung. Auf erhöhtem Niveau zusätzlich: Präimplantationsdiagnostik und personalisierte Medizin.", "Inheritance patterns and pedigrees, genetic counselling, gel electrophoresis, DNA profiling and sequencing. Advanced level also: preimplantation diagnosis and personalised medicine."),
              simulations: ["mendel", "gentechnik", "humangenetik"],
            },
          ],
        },
        {
          code: "B12 3",
          title: L("Evolution", "Evolution"),
          summary: L("Stammesgeschichte erforschen und Mechanismen der Evolution erklären.", "Investigating phylogeny and explaining mechanisms of evolution."),
          parts: [
            {
              code: "B12 3.1",
              title: L("Evolutionsforschung", "Evolutionary research"),
              summary: L("Molekulare Homologien, Stammbäume und Kladogramme, Bestimmen und Ordnen der Lebewesen. Auf erhöhtem Niveau zusätzlich: Evolution des Menschen.", "Molecular homologies, phylogenetic trees and cladograms, identifying and classifying organisms. Advanced level also: human evolution."),
              simulations: ["verwandtschaft", "evolution-mensch", "bestimmen"],
            },
            {
              code: "B12 3.2",
              title: L("Mechanismen der Evolution", "Mechanisms of evolution"),
              summary: L("Darwin und Lamarck, synthetische Theorie mit Selektion und Drift, Artbildung und Koevolution. Auf erhöhtem Niveau zusätzlich: kulturelle Evolution und menschliche Eingriffe.", "Darwin and Lamarck, synthetic theory with selection and drift, speciation and coevolution. Advanced level also: cultural evolution and human intervention."),
              simulations: ["selektion", "artbildung", "evolution-mensch"],
            },
          ],
        },
        {
          code: "B12 4",
          title: L("Verhaltensökologie – Evolution und Angepasstheit von Verhalten", "Behavioural ecology: evolution and adaptiveness of behaviour"),
          summary: L("Anpassungswert und Fitness, Kosten und Nutzen, Nahrungserwerb, Kooperation, Aggression und Fortpflanzung. Auf erhöhtem Niveau zusätzlich: Kommunikation und Sozialverhalten von Primaten.", "Adaptive value and fitness, costs and benefits, foraging, cooperation, aggression and reproduction. Advanced level also: communication and social behaviour of primates."),
          simulations: ["verhalten"],
        },
      ],
    },
    {
      grade: 13,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile. Grundlegendes und erhöhtes Anforderungsniveau sind zusammengefasst.", "Codes are our own short codes based on the LehrplanPLUS area numbers. The area on inquiry, communication and evaluation appears as a method row. Basic and advanced level are combined."),
      units: [
        {
          code: "B13 1",
          title: L("Erkenntnisse gewinnen – kommunizieren – bewerten", "Gaining knowledge, communicating, evaluating"),
          summary: L("Naturwissenschaftlich arbeiten: Fragen stellen, Versuche planen und auswerten, Darstellungen und Quellen nutzen und begründet bewerten.", "Working scientifically: asking questions, planning and evaluating experiments, using representations and sources and giving reasoned judgements."),
          method: true,
        },
        {
          code: "B13 2",
          title: L("Neuronale Informationsverarbeitung", "Neural information processing"),
          summary: L("Nervenzellen, Synapsen und Störungen.", "Neurons, synapses and disorders."),
          parts: [
            {
              code: "B13 2.1",
              title: L("Nervenzelle, Membran und Potenziale", "Neuron, membrane and potentials"),
              summary: L("Biomembran und Transport, Ruhe- und Aktionspotenzial, Erregungsleitung.", "Biomembrane and transport, resting and action potential, conduction of impulses."),
              simulations: ["aktionspotenzial", "biomembran"],
            },
            {
              code: "B13 2.2",
              title: L("Synapsen, Stoffwirkungen und Depression", "Synapses, drug action and depression"),
              summary: L("Erregende Synapse, Angriffsorte für Medikamente und Suchtmittel, Depression und ihre Therapie. Auf erhöhtem Niveau zusätzlich: hemmende Synapsen und Verrechnung (EPSP, IPSP).", "Excitatory synapse, targets of drugs, depression and its treatment. Advanced level also: inhibitory synapses and integration (EPSP, IPSP)."),
              simulations: ["synapse"],
            },
            {
              code: "B13 2.3",
              title: L("Lernen, Störungen, Stresshormone und Sinne (nur erhöhtes Niveau)", "Learning, disorders, stress hormones and senses (advanced level only)"),
              summary: L("Neuronale Plastizität, Messverfahren, Erkrankungen, Stressachsen und Cortisol, Signalumwandlung im Auge und Sehphänomene.", "Neural plasticity, recording methods, diseases, stress axes and cortisol, transduction in the eye and visual phenomena."),
              simulations: ["gehirn-lernen", "stress-hormone"],
            },
          ],
        },
        {
          code: "B13 3",
          title: L("Stoffwechselphysiologie der Zelle", "Cell metabolism"),
          summary: L("Aufbau, Umbau und Abbau energiereicher Stoffe.", "Building, converting and breaking down energy-rich substances."),
          parts: [
            {
              code: "B13 3.1",
              title: L("Aufbau energiereicher Stoffe (Fotosynthese)", "Building energy-rich substances (photosynthesis)"),
              summary: L("Abhängigkeit von Außenfaktoren, Pigmente, Blattbau, Licht- und Dunkelreaktionen. Auf erhöhtem Niveau zusätzlich: zyklischer Elektronentransport, Tracer-Methode und C4-Pflanzen.", "Effects of external factors, pigments, leaf structure, light-dependent and Calvin cycle reactions. Advanced level also: cyclic electron transport, tracer method and C4 plants."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "B13 3.2",
              title: L("Umbau von Stoffen und Enzymregulation", "Converting substances and enzyme regulation"),
              summary: L("Verwendung der Glucose, nachwachsende Rohstoffe, Enzymhemmung und Regulation. Auf erhöhtem Niveau zusätzlich: Versuche zur Enzymaktivität und sekundäre Pflanzenstoffe.", "Uses of glucose, renewable raw materials, enzyme inhibition and regulation. Advanced level also: enzyme activity experiments and secondary plant compounds."),
              simulations: ["enzyme"],
            },
            {
              code: "B13 3.3",
              title: L("Abbau energiereicher Stoffe (Gärung und Zellatmung)", "Breaking down energy-rich substances (fermentation and respiration)"),
              summary: L("Gärungen, Glykolyse bis Atmungskette, Vergleich mit der Fotosynthese und Energiebilanz. Auf erhöhtem Niveau zusätzlich: Fettsäureabbau und flexible Stoffwechselwege.", "Fermentation, glycolysis to the respiratory chain, comparison with photosynthesis and energy balance. Advanced level also: fatty acid oxidation and flexible pathways."),
              simulations: ["zellatmung"],
            },
          ],
        },
        {
          code: "B13 4",
          title: L("Ökologie und Biodiversität", "Ecology and biodiversity"),
          summary: L("Ökosysteme, menschliche Einflüsse und die Biosphäre.", "Ecosystems, human impact and the biosphere."),
          parts: [
            {
              code: "B13 4.1",
              title: L("Dynamische Prozesse in Ökosystemen", "Dynamic processes in ecosystems"),
              summary: L("Abiotische und biotische Faktoren, Toleranzkurven, Nische, Nahrungsnetz, Kreisläufe und Populationsentwicklung. Auf erhöhtem Niveau zusätzlich: Stickstoffkreislauf, r- und K-Strategie, Lotka-Volterra und Populationsschätzung.", "Abiotic and biotic factors, tolerance curves, niche, food web, cycles and population development. Advanced level also: nitrogen cycle, r and K strategies, Lotka-Volterra and population estimates."),
              simulations: ["oekologische-nische", "nahrungsnetz", "raeuber-beute", "populationswachstum", "stickstoffkreislauf"],
            },
            {
              code: "B13 4.2",
              title: L("Anthropogene Einflüsse und Wert der Biodiversität", "Human impact and the value of biodiversity"),
              summary: L("Folgen des Treibhauseffekts, Ökosystemleistungen, Nutzen-Kosten-Abwägungen und Bewertung der Natur.", "Effects of the greenhouse effect, ecosystem services, cost-benefit analyses and valuing nature."),
              simulations: ["biodiversitaet"],
            },
            {
              code: "B13 4.3",
              title: L("Ökologie der Biosphäre", "Ecology of the biosphere"),
              summary: L("Zusammenarbeit von Disziplinen und Abwägen von Handlungsoptionen bei globalen Veränderungen. Auf erhöhtem Niveau zusätzlich: Wechselwirkungen von Biomen, Umweltchemikalien, Mikroplastik und invasive Arten.", "Interdisciplinary study of global change and weighing options. Advanced level also: interactions between biomes, environmental chemicals, microplastics and invasive species."),
            },
          ],
        },
      ],
    },
  ],
};
