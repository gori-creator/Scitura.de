import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Biologie am Gymnasium in Sachsen (Lehrplan).
 * Aufbereitung: docs/lehrplaene/sachsen-gymnasium-biologie.json, Übersicht: docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Verbindlich ist der Originaltext.
 */
export const sachsenGymnasiumBiologie: StateCurriculum = {
  id: "sachsen-gymnasium-biologie",
  subject: "biologie",
  slug: L("sachsen-gymnasium", "saxony-gymnasium"),
  state: L("Sachsen", "Saxony"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Lehrplan",
  grades: [
    {
      grade: 5,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      note: L("Pflicht-Lernbereiche mit Zeitrichtwerten; die Wahlbereiche jeder Stufe sind als eine Zeile zusammengefasst. Die Codes LB und WB folgen der Bezeichnung „Lernbereich“ bzw. „Wahlbereich“ im Plan.", "Compulsory areas with suggested lesson numbers; the electives of each year are combined into one row. Codes LB and WB follow the plan’s “learning area” and “elective area”."),
      units: [
        {
          code: "LB1",
          title: L("LB 1: Merkmale des Lebens", "Area 1: characteristics of life"),
          summary: L("Lebewesen von Unbelebtem unterscheiden und erste Arbeitsweisen der Biologie kennenlernen.", "Telling living things from non-living ones and first methods of biology."),
          simulations: ["kennzeichen-lebendiges"],
        },
        {
          code: "LB2",
          title: L("LB 2: Fische in ihren Lebensräumen", "Area 2: fish in their habitats"),
          summary: L("Bau, Kiemenatmung und Fortpflanzung der Fische als Angepasstheit ans Wasser; Schutz der Bestände.", "Structure, gill breathing and reproduction of fish as adaptations to water; protecting stocks."),
          simulations: ["wirbeltiere"],
        },
        {
          code: "LB3",
          title: L("LB 3: Lurche in ihren Lebensräumen", "Area 3: amphibians in their habitats"),
          summary: L("Merkmale, Metamorphose, Wanderung zum Laichgewässer und Schutz heimischer Lurche.", "Features, metamorphosis, migration to breeding waters and protection of native amphibians."),
          simulations: ["wirbeltiere"],
        },
        {
          code: "LB4",
          title: L("LB 4: Kriechtiere in ihren Lebensräumen", "Area 4: reptiles in their habitats"),
          summary: L("Hornhaut, Lungenatmung und Eiablage an Land als Angepasstheit; heimische und ausgestorbene Formen, Artenschutz.", "Horny skin, lung breathing and egg-laying on land as adaptations; native and extinct forms, species protection."),
          simulations: ["wirbeltiere"],
        },
        {
          code: "LB5",
          title: L("LB 5: Vögel in ihren Lebensräumen", "Area 5: birds in their habitats"),
          summary: L("Federn, Körperbau und Luftsäcke für das Fliegen, Schnabelformen, Fortpflanzung mit Hühnerei, Verhalten und Vogelschutz.", "Feathers, body plan and air sacs for flight, beak shapes, reproduction and the hen’s egg, behaviour and bird protection."),
          simulations: ["verhalten", "wirbeltiere", "vogelflug"],
        },
        {
          code: "LB6",
          title: L("LB 6: Säugetiere in ihren Lebensräumen", "Area 6: mammals in their habitats"),
          summary: L("Merkmale, Verhalten und Angepasstheit der Säugetiere; Übertragung auf den Menschen.", "Features, behaviour and adaptations of mammals, applied to humans."),
          parts: [
            {
              code: "LB6.1",
              title: L("Merkmale, Haustiere und Wildtiere", "Features, domestic and wild animals"),
              summary: L("Typische Merkmale, heimische Wildtiere, Haustierrassen und ihre Abstammung, Schutz.", "Typical features, native wild animals, domestic breeds and their ancestry, protection."),
              simulations: ["haustiere"],
            },
            {
              code: "LB6.2",
              title: L("Verhalten der Säugetiere", "Behaviour of mammals"),
              summary: L("Sinnesleistungen, Verständigung und Zusammenleben, beobachtet an Haus- und Wildtieren.", "Senses, communication and social life, observed in domestic and wild animals."),
              simulations: ["verhalten"],
            },
            {
              code: "LB6.3",
              title: L("Angepasstheit: Gliedmaßen, Gebiss, Lunge", "Adaptations: limbs, teeth, lungs"),
              summary: L("Gliedmaßen und Gebisse passend zu Lebensraum und Nahrung; Lungenbläschen und Gasaustausch.", "Limbs and teeth suited to habitat and food; alveoli and gas exchange."),
            },
            {
              code: "LB6.4",
              title: L("Skelett von Säugetier und Mensch", "Skeleton of mammals and humans"),
              summary: L("Körpergliederung und Skelett im Vergleich.", "Comparing body plan and skeleton."),
              simulations: ["bewegung"],
            },
            {
              code: "LB6.5",
              title: L("Fortpflanzung des Menschen und Pubertät", "Human reproduction and puberty"),
              summary: L("Geschlechtsorgane, Pubertät, Eltern-Kind-Beziehung und Schutz vor Missbrauch.", "Reproductive organs, puberty, parent–child relationship and protection from abuse."),
              simulations: ["zyklus"],
            },
          ],
        },
        {
          code: "LB7",
          title: L("LB 7: Systematisierung", "Area 7: systematic review"),
          summary: L("Wirbeltierklassen nach Atmung, Körperbedeckung und Fortpflanzung in Bezug zum Lebensraum vergleichen.", "Comparing the vertebrate classes by breathing, body covering and reproduction in relation to habitat."),
          simulations: ["wirbeltiere"],
        },
        {
          code: "WB",
          title: L("Wahlbereiche: Überwinterung, Saurier, Tierhaltung", "Electives: overwintering, dinosaurs, animal care"),
          summary: L("Wahlthemen zu Überwinterungsstrategien, ausgestorbenen Kriechtieren und artgerechter Haltung.", "Options on overwintering strategies, extinct reptiles and species-appropriate keeping."),
          simulations: ["angepasstheit", "haustiere"],
        },
      ],
    },
    {
      grade: 6,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "LB1",
          title: L("LB 1: Samenpflanzen", "Area 1: seed plants"),
          summary: L("Bau und Aufgaben der Pflanzenorgane, Blütenbiologie und ausgewählte Pflanzenfamilien.", "Structure and functions of plant organs, flower biology and selected plant families."),
          parts: [
            {
              code: "LB1.1",
              title: L("Organe und Fotosynthese", "Organs and photosynthesis"),
              summary: L("Wurzel, Sprossachse und Laubblatt mit ihren Aufgaben; Ausgangsstoffe, Produkte und Bedingungen der Fotosynthese.", "Root, stem and leaf and their jobs; reactants, products and conditions of photosynthesis."),
              simulations: ["fotosynthese-faktoren", "pflanzenorgane"],
            },
            {
              code: "LB1.2",
              title: L("Blüte, Bestäubung und Samenbildung", "Flower, pollination and seed formation"),
              summary: L("Blütenteile, Bestäubung, Befruchtung und Samenbildung.", "Parts of the flower, pollination, fertilisation and seed formation."),
              simulations: ["bluetenpflanzen"],
            },
            {
              code: "LB1.3",
              title: L("Pflanzenfamilien und Herbarium", "Plant families and herbarium"),
              summary: L("Kreuz-, Lippen- und Schmetterlingsblütler untersuchen, mit Schlüssel bestimmen und ein Herbar anlegen.", "Examining three flowering plant families, identifying with a key and making a herbarium."),
              simulations: ["bestimmen"],
            },
          ],
        },
        {
          code: "LB2",
          title: L("LB 2: Wirbellose Tiere in ihren Lebensräumen", "Area 2: invertebrates in their habitats"),
          summary: L("Vielfalt der Wirbellosen mit Regenwurm, Insekten und Parasiten.", "Diversity of invertebrates with earthworm, insects and parasites."),
          parts: [
            {
              code: "LB2.1",
              title: L("Regenwurm, Parasiten und Vielfalt", "Earthworm, parasites and diversity"),
              summary: L("Überblick über Tiergruppen, Angepasstheit des Regenwurms und Gesundheitsrisiken durch Parasiten.", "Overview of animal groups, adaptations of the earthworm and health risks from parasites."),
              simulations: ["wirbellose", "parasiten"],
            },
            {
              code: "LB2.2",
              title: L("Insekten und Bienenstaat", "Insects and the bee colony"),
              summary: L("Insektenordnungen, Metamorphose, Angepasstheiten und Arbeitsteilung bei der Honigbiene.", "Insect orders, metamorphosis, adaptations and division of labour in honeybees."),
              simulations: ["insekten"],
            },
          ],
        },
        {
          code: "LB3",
          title: L("LB 3: Systematisierung", "Area 3: systematic review"),
          summary: L("Wirbellose und Wirbeltiere nach Skelett, Atmungsorganen und Fortpflanzung vergleichen.", "Comparing invertebrates and vertebrates by skeleton, respiratory organs and reproduction."),
          simulations: ["bestimmen", "wirbeltiere", "wirbellose"],
        },
        {
          code: "LB4",
          title: L("LB 4: Wald als Lebensgemeinschaft", "Area 4: the forest community"),
          summary: L("Aufbau des Waldes, seine Lebewesen, Beziehungen und Schutz.", "Structure of the forest, its organisms, relationships and protection."),
          parts: [
            {
              code: "LB4.1",
              title: L("Schichten, Pilze, Moose, Farne und Waldschutz", "Layers, fungi, mosses, ferns and forest protection"),
              summary: L("Stockwerke und Jahreszeiten im Mischwald, Sporenpflanzen und Pilze, Gefährdung und Erhalt.", "Layers and seasons of a mixed forest, spore plants and fungi, threats and conservation."),
              simulations: ["wald"],
            },
            {
              code: "LB4.2",
              title: L("Nahrungsbeziehungen im Wald", "Feeding relationships in the forest"),
              summary: L("Nahrungsnetze aus Pflanzen, Pflanzenfressern, Fleischfressern und Zersetzern.", "Food webs of plants, herbivores, carnivores and decomposers."),
              simulations: ["nahrungsnetz"],
            },
          ],
        },
        {
          code: "LB5",
          title: L("LB 5: Pflanzliche und tierische Zellen", "Area 5: plant and animal cells"),
          summary: L("Geschichte der Zellenlehre, Lichtmikroskop, Zellbestandteile und eigene Präparate.", "History of cell theory, light microscope, cell components and own slides."),
          simulations: ["zelle-mikroskop"],
        },
        {
          code: "WB",
          title: L("Wahlbereiche: Spinnen, Weichtiere, Heilpflanzen, Pfütze", "Electives: spiders, molluscs, medicinal plants, puddle life"),
          summary: L("Wahlthemen zu weiteren Tiergruppen, Heilpflanzen und Mikroskopieren von Gewässerproben.", "Options on further animal groups, medicinal plants and microscopy of water samples."),
          simulations: ["wirbellose"],
        },
      ],
    },
    {
      grade: 7,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "LB1",
          title: L("LB 1: Bakterien und Viren", "Area 1: bacteria and viruses"),
          summary: L("Bau, Vermehrung und Bedeutung von Bakterien und Viren.", "Structure, reproduction and importance of bacteria and viruses."),
          parts: [
            {
              code: "LB1.1",
              title: L("Bakterien", "Bacteria"),
              summary: L("Formen, Zellbau, ungeschlechtliche Vermehrung und Bedeutung; Züchtungsversuche.", "Shapes, cell structure, asexual reproduction and importance; culture experiments."),
              simulations: ["zelle-mikroskop", "bakterien-viren"],
            },
            {
              code: "LB1.2",
              title: L("Viren", "Viruses"),
              summary: L("Aufbau der Viren und ihre Rolle als Krankheitserreger.", "Structure of viruses and their role as pathogens."),
              simulations: ["bakterien-viren"],
            },
          ],
        },
        {
          code: "LB2",
          title: L("LB 2: Blutkreislauf des Menschen und Immunbiologie", "Area 2: human circulation and immunology"),
          summary: L("Blut, Kreislauf und Abwehr des Körpers.", "Blood, circulation and the body’s defences."),
          parts: [
            {
              code: "LB2.1",
              title: L("Blut, Herz und Kreislauf", "Blood, heart and circulation"),
              summary: L("Blutbestandteile, Gefäße, Herz, Körper- und Lungenkreislauf, Puls und Blutdruck, Herzgesundheit.", "Blood components, vessels, heart, systemic and pulmonary circulation, pulse, blood pressure, heart health."),
              simulations: ["herz-kreislauf", "blut"],
            },
            {
              code: "LB2.2",
              title: L("Immunsystem und Impfung", "Immune system and vaccination"),
              summary: L("Überblick über die Abwehr, Antikörper, aktive und passive Immunisierung, Vorbeugung.", "Overview of defences, antibodies, active and passive immunisation, prevention."),
              simulations: ["immunsystem"],
            },
          ],
        },
        {
          code: "LB3",
          title: L("LB 3: Ernährung, Verdauung und Ausscheidung beim Menschen", "Area 3: human nutrition, digestion and excretion"),
          summary: L("Nahrung, ihr Abbau und die Organe, die Stoffe abgeben.", "Food, how it is broken down and the organs that release substances."),
          parts: [
            {
              code: "LB3.1",
              title: L("Nahrungsbestandteile und gesunde Ernährung", "Food components and healthy diet"),
              summary: L("Nährstoffe und Ergänzungsstoffe, Ernährungsformen und Essstörungen.", "Nutrients and supplementary substances, diets and eating disorders."),
              simulations: ["ernaehrung"],
            },
            {
              code: "LB3.2",
              title: L("Verdauung", "Digestion"),
              summary: L("Weg der Nahrung, Abbau durch Enzyme und Aufnahme der Bausteine.", "Path of food, breakdown by enzymes and absorption."),
              simulations: ["verdauung"],
            },
            {
              code: "LB3.3",
              title: L("Lunge und Atmung", "Lungs and breathing"),
              summary: L("Bau der Lunge, Gasaustausch und Atembewegungen unter Belastung.", "Lung structure, gas exchange and breathing movements under exertion."),
              simulations: ["atmung"],
            },
            {
              code: "LB3.4",
              title: L("Haut, Nieren und Gesunderhaltung", "Skin, kidneys and staying healthy"),
              summary: L("Ausscheidung über Haut und Nieren, Rauchen, Hautkrebs, Dialyse und Organspende.", "Excretion through skin and kidneys, smoking, skin cancer, dialysis and organ donation."),
              simulations: ["niere"],
            },
          ],
        },
        {
          code: "LB4",
          title: L("LB 4: Stütz- und Bewegungssystem des Menschen", "Area 4: the human musculoskeletal system"),
          summary: L("Skelett, Knochen, Gelenke und Muskeln als Gegenspieler; Haltungsschäden vorbeugen.", "Skeleton, bones, joints and antagonistic muscles; preventing postural damage."),
          simulations: ["bewegung"],
        },
        {
          code: "WB",
          title: L("Wahlbereiche: Ernährung, Fitness, Mikroben", "Electives: nutrition, fitness, microbes"),
          summary: L("Wahlthemen zu Essverhalten, Gesundheit durch Lebensweise und Bedeutung von Mikroorganismen.", "Options on eating behaviour, healthy lifestyle and the role of microorganisms."),
        },
      ],
    },
    {
      grade: 8,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "LB1",
          title: L("LB 1: Sinnesorgane, Nerven- und Hormonsystem des Menschen", "Area 1: human senses, nervous and hormone systems"),
          summary: L("Reizaufnahme, Informationsverarbeitung und Regulation im Körper.", "Receiving stimuli, processing information and regulation in the body."),
          parts: [
            {
              code: "LB1.1",
              title: L("Sinne und Auge", "Senses and the eye"),
              summary: L("Überblick über die Sinne; Strahlengang, Nah- und Ferneinstellung, Helligkeitsanpassung und Augenschutz.", "Overview of the senses; ray path, accommodation, adaptation and eye protection."),
              simulations: ["auge"],
            },
            {
              code: "LB1.2",
              title: L("Nervensystem, Reflexe und Gesunderhaltung", "Nervous system, reflexes and health"),
              summary: L("Gehirn, Rückenmark, peripheres und vegetatives Nervensystem, Reflexe, Schlaf und Stress.", "Brain, spinal cord, peripheral and autonomic system, reflexes, sleep and stress."),
              simulations: ["gehirn-lernen", "stress-hormone"],
            },
            {
              code: "LB1.3",
              title: L("Nervenzelle und Synapse", "Neuron and synapse"),
              summary: L("Wie Erregungen elektrisch geleitet und durch Botenstoffe übertragen werden.", "How signals travel electrically and are passed on by transmitters."),
              simulations: ["synapse"],
            },
            {
              code: "LB1.4",
              title: L("Suchtgefahren", "Addiction risks"),
              summary: L("Suchtmittel und Mediensucht mit ihren Folgen beurteilen.", "Judging drugs and media addiction and their consequences."),
            },
            {
              code: "LB1.5",
              title: L("Hormone und Blutzucker", "Hormones and blood sugar"),
              summary: L("Hormondrüsen, Wirkprinzip, Regelkreis, Zusammenspiel mit dem Nervensystem und Diabetes.", "Endocrine glands, mode of action, feedback loop, interplay with the nervous system and diabetes."),
              simulations: ["blutzucker", "stress-hormone"],
            },
          ],
        },
        {
          code: "LB2",
          title: L("LB 2: Sexualität des Menschen", "Area 2: human sexuality"),
          summary: L("Fortpflanzung, Entwicklung und verantwortlicher Umgang mit Sexualität.", "Reproduction, development and responsible sexuality."),
          parts: [
            {
              code: "LB2.1",
              title: L("Geschlechtsorgane, Zyklus und Vielfalt", "Reproductive organs, cycle and diversity"),
              summary: L("Geschlechtsorgane, Keimzellen, Menstruationszyklus, sexuelle Vielfalt und Schutz vor Missbrauch.", "Reproductive organs, gametes, menstrual cycle, sexual diversity and protection from abuse."),
              simulations: ["zyklus"],
            },
            {
              code: "LB2.2",
              title: L("Befruchtung, Schwangerschaft und Geburt", "Fertilisation, pregnancy and birth"),
              summary: L("Vorgeburtliche Entwicklung, Geburt und Verantwortung für das Kind.", "Prenatal development, birth and responsibility for the child."),
              simulations: ["zyklus"],
            },
            {
              code: "LB2.3",
              title: L("Verhütung und Schutz vor Krankheiten", "Contraception and disease prevention"),
              summary: L("Verhütungsmethoden, Schwangerschaftsabbruch und sexuell übertragbare Krankheiten.", "Contraceptive methods, abortion and sexually transmitted diseases."),
              simulations: ["zyklus"],
            },
          ],
        },
        {
          code: "WB",
          title: L("Wahlbereiche: Stress, Sinne, Erste Hilfe", "Electives: stress, senses, first aid"),
          summary: L("Wahlthemen zu Stressbewältigung, Sinneswahrnehmung und Erster Hilfe.", "Options on coping with stress, sensory perception and first aid."),
          simulations: ["stress-hormone"],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "LB1",
          title: L("LB 1: Anatomie und Physiologie der Samenpflanzen", "Area 1: anatomy and physiology of seed plants"),
          summary: L("Organisationsebenen, Bau der Organe sowie Stoff- und Energiewechsel der Pflanze.", "Levels of organisation, organ structure and plant metabolism."),
          parts: [
            {
              code: "LB1.1",
              title: L("Bestimmen, Herbarisieren und Blüte", "Identification, herbarium and flower"),
              summary: L("Pflanzenfamilien bestimmen; Blütenbau, Bestäubung, Fruchtbildung und Samenverbreitung.", "Identifying plant families; flower structure, pollination, fruit formation and seed dispersal."),
              simulations: ["bluetenpflanzen", "bestimmen"],
            },
            {
              code: "LB1.2",
              title: L("Wurzel, Diffusion und Osmose", "Root, diffusion and osmosis"),
              summary: L("Bau der Wurzel und Wasseraufnahme über Wurzelhaare.", "Root structure and water uptake through root hairs."),
              simulations: ["osmose", "pflanzenorgane"],
            },
            {
              code: "LB1.3",
              title: L("Sprossachse und Laubblatt", "Stem and leaf"),
              summary: L("Gewebe mikroskopieren und zeichnen; Stofftransport, Transpiration und Spaltöffnungen.", "Microscopy and drawing of tissues; transport, transpiration and stomata."),
              simulations: ["pflanzenorgane"],
            },
            {
              code: "LB1.4",
              title: L("Fotosynthese", "Photosynthesis"),
              summary: L("Chloroplasten, Bruttogleichung, Reaktionsbedingungen, Teilreaktionen und Bedeutung für das Leben.", "Chloroplasts, overall equation, conditions, partial reactions and importance for life."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "LB1.5",
              title: L("Zellatmung und Vergleich", "Cellular respiration and comparison"),
              summary: L("Mitochondrien, Gleichung und Nachweise der Zellatmung; Assimilation und Dissimilation vergleichen.", "Mitochondria, equation and evidence of respiration; comparing assimilation and dissimilation."),
              simulations: ["zellatmung"],
            },
          ],
        },
        {
          code: "LB2",
          title: L("LB 2: Zusammenhänge im Ökosystem", "Area 2: relationships in ecosystems"),
          summary: L("Stehendes Gewässer als Ökosystem, Umweltfaktoren, Kreisläufe und Einfluss des Menschen.", "A still water body as ecosystem, environmental factors, cycles and human impact."),
          parts: [
            {
              code: "LB2.1",
              title: L("Lebensraum See und Verlandung", "The lake habitat and succession"),
              summary: L("Zonierung, Zirkulation, typische Arten, Plankton und Sukzession.", "Zonation, mixing, typical species, plankton and succession."),
              simulations: ["gewaesser"],
            },
            {
              code: "LB2.2",
              title: L("Abiotische Umweltfaktoren", "Abiotic factors"),
              summary: L("Toleranzbereich sowie Licht, Temperatur und Wasser mit den Angepasstheiten.", "Tolerance range and light, temperature and water with the related adaptations."),
              simulations: ["oekologische-nische", "angepasstheit"],
            },
            {
              code: "LB2.3",
              title: L("Beziehungen zwischen Lebewesen", "Interactions between organisms"),
              summary: L("Konkurrenz, Partnerschaft und Verbände, ökologische Nische, Symbiose, Parasitismus, Räuber und Beute.", "Competition, mating and groups, ecological niche, symbiosis, parasitism, predator and prey."),
              simulations: ["oekologische-nische", "raeuber-beute", "parasiten"],
            },
            {
              code: "LB2.4",
              title: L("Nahrungsnetze, Energiefluss und Kohlenstoffkreislauf", "Food webs, energy flow and carbon cycle"),
              summary: L("Produzenten, Konsumenten, Destruenten, Treibhauseffekt und Klimafolgen.", "Producers, consumers, decomposers, greenhouse effect and climate impacts."),
              simulations: ["nahrungsnetz"],
            },
            {
              code: "LB2.5",
              title: L("Gewässeruntersuchung und Gewässerschutz", "Water study and protection"),
              summary: L("Eutrophierung, Abwasserklärung, Artenschutz; Exkursion mit Messungen und Präsentation.", "Eutrophication, sewage treatment, species protection; field trip with measurements and presentation."),
              simulations: ["gewaesser"],
            },
          ],
        },
        {
          code: "WB",
          title: L("Wahlbereiche: Wiese, Pilze, Bierbrauen", "Electives: meadow, fungi, brewing"),
          summary: L("Wahlthemen zum Ökosystem Wiese, zu Pilzen und zur alkoholischen Gärung beim Brauen.", "Options on the meadow ecosystem, fungi and alcoholic fermentation in brewing."),
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "LB1",
          title: L("LB 1: Genetik", "Area 1: genetics"),
          summary: L("Vererbung vom Chromosom bis zur Anwendung beim Menschen und in der Züchtung.", "Inheritance from chromosomes to applications in humans and breeding."),
          parts: [
            {
              code: "LB1.1",
              title: L("Genotyp, Phänotyp und Mendel", "Genotype, phenotype and Mendel"),
              summary: L("Mutation und Modifikation unterscheiden; Mendelsche Regeln mit Kreuzungsschemata.", "Mutation versus modification; Mendel’s laws with crossing diagrams."),
              simulations: ["mendel"],
            },
            {
              code: "LB1.2",
              title: L("Chromosomen, Mitose und Meiose", "Chromosomes, mitosis and meiosis"),
              summary: L("Chromosomensätze, Bildung von Körper- und Keimzellen und genetische Vielfalt.", "Chromosome sets, formation of body and sex cells and genetic variety."),
              simulations: ["mitose", "meiose"],
            },
            {
              code: "LB1.3",
              title: L("DNA und Replikation", "DNA and replication"),
              summary: L("Nukleinsäuren, Verdopplung an der Replikationsgabel und Forschungsgeschichte.", "Nucleic acids, copying at the replication fork and history of discovery."),
              simulations: ["dna-replikation"],
            },
            {
              code: "LB1.4",
              title: L("Proteinsynthese", "Protein synthesis"),
              summary: L("Vom Gen über den genetischen Code zum Merkmal.", "From gene via the genetic code to the trait."),
              simulations: ["proteinbiosynthese"],
            },
            {
              code: "LB1.5",
              title: L("Mutationen", "Mutations"),
              summary: L("Mutagene sowie Gen-, Chromosomen- und Genommutationen.", "Mutagens and gene, chromosome and genome mutations."),
            },
            {
              code: "LB1.6",
              title: L("Humangenetik", "Human genetics"),
              summary: L("Stammbäume, Blutgruppen, Geschlecht, Erbkrankheiten und ethische Fragen der Beratung.", "Pedigrees, blood groups, sex determination, genetic disorders and ethics of counselling."),
              simulations: ["mendel", "humangenetik"],
            },
            {
              code: "LB1.7",
              title: L("Züchtung und Gentechnik", "Breeding and genetic engineering"),
              summary: L("Klassische Züchtungsmethoden und Prinzip der gentechnischen Veränderung.", "Classical breeding and the principle of genetic modification."),
              simulations: ["gentechnik-nutzen"],
            },
          ],
        },
        {
          code: "LB2",
          title: L("LB 2: Entstehung der Artenvielfalt", "Area 2: origin of species diversity"),
          summary: L("Evolutionstheorien, Entwicklungstendenzen und Belege.", "Theories of evolution, trends and evidence."),
          parts: [
            {
              code: "LB2.1",
              title: L("Evolutionsfaktoren und Artbildung", "Factors of evolution and speciation"),
              summary: L("Historische Vorstellungen, Art und Population, Mutation, Rekombination, Selektion, Isolation.", "Historical ideas, species and population, mutation, recombination, selection, isolation."),
              simulations: ["selektion", "artbildung"],
            },
            {
              code: "LB2.2",
              title: L("Entwicklungstendenzen und Angepasstheit", "Evolutionary trends and adaptation"),
              summary: L("Höherentwicklung an Geweben und Lungen, Spezialisierungen und Koanpassung.", "Increasing complexity in tissues and lungs, specialisation and co-adaptation."),
            },
            {
              code: "LB2.3",
              title: L("Ursachen des Verhaltens", "Causes of behaviour"),
              summary: L("Unmittelbare und evolutionäre Ursachen von angeborenem Verhalten und Lernen.", "Proximate and ultimate causes of innate behaviour and learning."),
              simulations: ["verhalten"],
            },
            {
              code: "LB2.4",
              title: L("Belege für die Evolution", "Evidence for evolution"),
              summary: L("Fossilien, Zwischenformen und homologe Merkmale.", "Fossils, transitional forms and homologous features."),
              simulations: ["verwandtschaft", "fossilien"],
            },
          ],
        },
        {
          code: "LB3",
          title: L("LB 3: Stammesgeschichte des Menschen", "Area 3: human evolution"),
          summary: L("Erdgeschichte, Vergleich mit Menschenaffen, Vorfahren des Menschen sowie biologische und kulturelle Evolution.", "Earth history, comparison with apes, human ancestors and biological and cultural evolution."),
          simulations: ["evolution-mensch"],
        },
        {
          code: "WB",
          title: L("Wahlbereiche: Transgene Organismen, Entstehung des Lebens, Lernen", "Electives: transgenic organisms, origin of life, learning"),
          summary: L("Wahlthemen zu Gentechnikanwendungen, Hypothesen zur Lebensentstehung und Gedächtnis.", "Options on uses of genetic engineering, hypotheses on the origin of life and memory."),
          simulations: ["gehirn-lernen", "gentechnik-nutzen", "entstehung-leben"],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      note: L("Grund- und Leistungskurs sind hier zusammengefasst; Zusätze des Leistungskurses stehen am Ende der Beschreibung oder sind im Titel genannt.", "Basic and advanced course are combined; advanced additions are at the end of the description or named in the title."),
      units: [
        {
          code: "LB1",
          title: L("LB 1: Zellen, Gewebe und Organe und deren funktionsbezogene Differenzierung", "Area 1: cells, tissues and organs and their functional differentiation"),
          summary: L("Von der Zelle über Membran und Erbinformation bis zu Enzymen.", "From the cell through membrane and genetic information to enzymes."),
          parts: [
            {
              code: "LB1.1",
              title: L("Organisationsstufen und Zellbau", "Levels of organisation and cell structure"),
              summary: L("Organisationsebenen und Zellbestandteile im elektronenmikroskopischen Bild; Mikroskopieren. Im Leistungskurs zusätzlich: Procyte und Eucyte.", "Levels of organisation and cell components in electron-microscope view; microscopy. Advanced course also: procyte and eucyte."),
              simulations: ["zelle-mikroskop"],
            },
            {
              code: "LB1.2",
              title: L("Biomembran und Stofftransport", "Biomembrane and transport"),
              summary: L("Flüssig-Mosaik-Modell, Diffusion, Osmose, Plasmolyse, passiver und aktiver Transport. Im Leistungskurs zusätzlich: Zellwand, Endo- und Exocytose, Wasserpotenzial.", "Fluid mosaic model, diffusion, osmosis, plasmolysis, passive and active transport. Advanced course also: cell wall, endo- and exocytosis, water potential."),
              simulations: ["osmose", "biomembran"],
            },
            {
              code: "LB1.3",
              title: L("Pflanzengewebe und Wassertransport", "Plant tissues and water transport"),
              summary: L("Gewebe von Wurzel, Spross und Blatt präparieren und den Wassertransport erklären. Im Leistungskurs zusätzlich: Bildungs- und Dauergewebe, Assimilattransport.", "Preparing root, stem and leaf tissues and explaining water transport. Advanced course also: meristems and permanent tissues, assimilate transport."),
            },
            {
              code: "LB1.4",
              title: L("Replikation und Proteinbiosynthese", "Replication and protein synthesis"),
              summary: L("Semikonservative Replikation, Transkription und Translation. Im Leistungskurs zusätzlich: Vergleich von Pro- und Eukaryoten, Spleißen.", "Semiconservative replication, transcription and translation. Advanced course also: prokaryotes versus eukaryotes, splicing."),
              simulations: ["dna-replikation", "proteinbiosynthese"],
            },
            {
              code: "LB1.5",
              title: L("Genregulation und Epigenetik", "Gene regulation and epigenetics"),
              summary: L("Steuerung der Genaktivität bei Eukaryoten durch Transkriptionsfaktoren und DNA-Methylierung. Im Leistungskurs zusätzlich: Operonmodell, Histonmodifikation, RNA-Interferenz.", "Control of gene activity in eukaryotes by transcription factors and DNA methylation. Advanced course also: operon model, histone modification, RNA interference."),
              simulations: ["genregulation", "epigenetik"],
            },
            {
              code: "LB1.6",
              title: L("Enzyme", "Enzymes"),
              summary: L("Spezifität, Aktivierungsenergie, Einfluss von Temperatur und pH, Hemmtypen, Experimente. Im Leistungskurs zusätzlich: Klassifizierung und technische Nutzung.", "Specificity, activation energy, effect of temperature and pH, inhibition, experiments. Advanced course also: classification and technical uses."),
              simulations: ["enzyme"],
            },
          ],
        },
        {
          code: "LB2",
          title: L("LB 2: Assimilation und Dissimilation – Redoxprozesse zellulärer Strukturen", "Area 2: assimilation and dissimilation – redox processes in cell structures"),
          summary: L("Aufbauender und abbauender Stoffwechsel.", "Anabolic and catabolic metabolism."),
          parts: [
            {
              code: "LB2.1",
              title: L("Lichtreaktion und Calvin-Zyklus", "Light reactions and Calvin cycle"),
              summary: L("Bau der Chloroplasten, Pigmente, Primär- und Sekundärreaktion, Nachweise. Im Leistungskurs zusätzlich: Lichtsammelkomplexe, Tracer-Methode, C3- und C4-Pflanzen.", "Chloroplast structure, pigments, light and dark reactions, tests. Advanced course also: light-harvesting complexes, tracer method, C3 and C4 plants."),
            },
            {
              code: "LB2.2",
              title: L("Umwelteinflüsse auf die Fotosynthese", "Environmental effects on photosynthesis"),
              summary: L("Fotosyntheserate in Abhängigkeit von Licht, Kohlenstoffdioxid und Temperatur.", "Rate of photosynthesis depending on light, carbon dioxide and temperature."),
              simulations: ["fotosynthese-faktoren"],
            },
            {
              code: "LB2.3",
              title: L("Zellatmung", "Cellular respiration"),
              summary: L("Mitochondrium, Glykolyse, Citratzyklus, Atmungskette und Energiebilanz.", "Mitochondrion, glycolysis, citric acid cycle, respiratory chain and energy balance."),
              simulations: ["zellatmung"],
            },
            {
              code: "LB2.4",
              title: L("Chemosynthese und Gärung (Leistungskurs)", "Chemosynthesis and fermentation (advanced)"),
              summary: L("Nur im Leistungskurs: Stickstoffbakterien, Milchsäure- und alkoholische Gärung im Vergleich zur Atmung.", "Advanced course only: nitrifying bacteria, lactic and alcoholic fermentation compared with respiration."),
              simulations: ["zellatmung", "stickstoffkreislauf"],
            },
            {
              code: "LB2.5",
              title: L("Verdauung als heterotrophe Assimilation (Leistungskurs)", "Digestion as heterotrophic assimilation (advanced)"),
              summary: L("Nur im Leistungskurs: Enzyme der Verdauung, Nachweisversuche und Aufbau körpereigener Stoffe.", "Advanced course only: digestive enzymes, tests and building the body’s own substances."),
              simulations: ["verdauung"],
            },
          ],
        },
        {
          code: "LB3",
          title: L("LB 3: Ökologie und Nachhaltigkeit", "Area 3: ecology and sustainability"),
          summary: L("Ein naturnahes Landökosystem untersuchen und schützen.", "Studying and protecting a near-natural land ecosystem."),
          parts: [
            {
              code: "LB3.1",
              title: L("Abiotische Faktoren und Angepasstheit", "Abiotic factors and adaptation"),
              summary: L("Biotop und Biozönose, Toleranzbereich, Temperatur, Wasser und Licht.", "Biotope and community, tolerance range, temperature, water and light."),
              simulations: ["oekologische-nische"],
            },
            {
              code: "LB3.2",
              title: L("Biotische Faktoren und ökologische Nische", "Biotic factors and ecological niche"),
              summary: L("Konkurrenz, Symbiose, Parasitismus, Räuber-Beute und Nischenbildung.", "Competition, symbiosis, parasitism, predation and niches."),
              simulations: ["oekologische-nische", "raeuber-beute"],
            },
            {
              code: "LB3.3",
              title: L("Populationswachstum (Leistungskurs)", "Population growth (advanced)"),
              summary: L("Nur im Leistungskurs: exponentielles und logistisches Wachstum, Fortpflanzungsstrategien, Lotka-Volterra-Regeln.", "Advanced course only: exponential and logistic growth, reproductive strategies, Lotka–Volterra rules."),
              simulations: ["raeuber-beute", "populationswachstum"],
            },
            {
              code: "LB3.4",
              title: L("Nahrungsnetz, Energiefluss und Stoffkreisläufe", "Food web, energy flow and nutrient cycles"),
              summary: L("Trophiestufen, Energieentwertung und Kohlenstoffkreislauf. Im Leistungskurs zusätzlich: Stickstoffkreislauf.", "Trophic levels, energy loss and carbon cycle. Advanced course also: nitrogen cycle."),
              simulations: ["nahrungsnetz", "stickstoffkreislauf"],
            },
            {
              code: "LB3.5",
              title: L("Schutz, Management und Nachhaltigkeit", "Protection, management and sustainability"),
              summary: L("Naturschutz, Klimawandel, Ökosystemmanagement, Schädlingsbekämpfung. Im Leistungskurs zusätzlich: Monokultur, ökologischer Fußabdruck, hormonartige Umweltstoffe.", "Conservation, climate change, ecosystem management, pest control. Advanced course also: monoculture, ecological footprint, endocrine disruptors."),
              simulations: ["biodiversitaet", "klimawandel-lebewesen"],
            },
            {
              code: "LB3.6",
              title: L("Ökologische Exkursion", "Ecology field trip"),
              summary: L("Abiotische Faktoren messen, Arten bestimmen und den Zustand eines Ökosystems einschätzen.", "Measuring abiotic factors, identifying species and assessing an ecosystem."),
              method: true,
              simulations: ["bestimmen"],
            },
          ],
        },
        {
          code: "WB",
          title: L("Wahlbereiche: Wüste, Energiehaushalt, Gärung, Gewässer und weitere", "Electives: desert, energy budget, fermentation, waters and more"),
          summary: L("Grundkurs: Wüste, Energiehaushalt, Gärung, Fließgewässer. Leistungskurs: Wüste, Stadtökologie, Bioindikation, invasive Arten, nachwachsende Rohstoffe, Energiehaushalt.", "Basic: desert, energy budget, fermentation, running waters. Advanced: desert, urban ecology, bioindication, invasive species, renewable raw materials, energy budget."),
          simulations: ["angepasstheit"],
        },
      ],
    },
    {
      grade: 12,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      note: L("Grund- und Leistungskurs sind zusammengefasst. Die Nummern LB 3 bis LB 5 folgen dem Leistungskurs; im Grundkurs gehören Verhalten und Evolution zum dortigen LB 3 „Biodiversität und ihre Entstehung“.", "Basic and advanced course are combined. Numbers LB 3 to LB 5 follow the advanced course; in the basic course behaviour and evolution belong to its area 3 on biodiversity."),
      units: [
        {
          code: "LB1",
          title: L("LB 1: Grundlagen, Anwendungen und Perspektiven der Genetik", "Area 1: principles, applications and prospects of genetics"),
          summary: L("Vererbung, Humangenetik und Gentechnik.", "Inheritance, human genetics and genetic engineering."),
          parts: [
            {
              code: "LB1.1",
              title: L("Erbgänge und Variabilität", "Inheritance patterns and variability"),
              summary: L("Mendelsche Regeln bei nicht gekoppelten Genen. Im Leistungskurs zusätzlich: Mutationsformen, Rekombination in der Meiose, Genkopplung.", "Mendel’s laws for unlinked genes. Advanced course also: types of mutation, recombination in meiosis, linkage."),
              simulations: ["mendel", "meiose"],
            },
            {
              code: "LB1.2",
              title: L("Arbeitstechniken der Humangenetik", "Techniques in human genetics"),
              summary: L("Stammbaumanalyse, Hybridisierung, PCR, Sequenzierung, Gelelektrophorese und Diagnostik. Im Leistungskurs zusätzlich: Karyogramm.", "Pedigree analysis, hybridisation, PCR, sequencing, gel electrophoresis and diagnosis. Advanced course also: karyogram."),
              simulations: ["mendel", "gentechnik", "humangenetik"],
            },
            {
              code: "LB1.3",
              title: L("Gentherapie und Stammzellen", "Gene therapy and stem cells"),
              summary: L("Somatische Gentherapie, Vektoren, Stammzellen, Embryonenschutz und Präimplantationsdiagnostik.", "Somatic gene therapy, vectors, stem cells, embryo protection and preimplantation diagnosis."),
            },
            {
              code: "LB1.4",
              title: L("Krebs (Leistungskurs)", "Cancer (advanced)"),
              summary: L("Nur im Leistungskurs: Onkogene, Tumorsuppressorgene und personalisierte Medizin.", "Advanced course only: oncogenes, tumour suppressor genes and personalised medicine."),
            },
            {
              code: "LB1.5",
              title: L("Gentechnik mit Bakterien und Viren (Leistungskurs)", "Genetic engineering with bacteria and viruses (advanced)"),
              summary: L("Nur im Leistungskurs: Vektoren, Genaustausch bei Bakterien, Vermehrung von Viren und transgene Organismen.", "Advanced course only: vectors, bacterial gene transfer, viral replication and transgenic organisms."),
              simulations: ["gentechnik-nutzen"],
            },
          ],
        },
        {
          code: "LB2",
          title: L("LB 2: Kommunikation zwischen Zellen", "Area 2: communication between cells"),
          summary: L("Immunsystem, Nervensystem und Hormone.", "Immune system, nervous system and hormones."),
          parts: [
            {
              code: "LB2.1",
              title: L("Immunbiologie", "Immunology"),
              summary: L("Unspezifische und spezifische Abwehr, Immunisierung. Im Leistungskurs zusätzlich: Infektionskrankheiten, Antibiotikaresistenz, Abstoßung von Transplantaten.", "Innate and adaptive defence, immunisation. Advanced course also: infectious diseases, antibiotic resistance, transplant rejection."),
              simulations: ["immunsystem"],
            },
            {
              code: "LB2.2",
              title: L("Ruhe- und Aktionspotenzial, Erregungsleitung", "Resting and action potential, conduction"),
              summary: L("Ionenverteilung, Potenzialmessung und Leitung an Axonen. Im Leistungskurs zusätzlich: Sinneszellen und Rezeptorpotenzial, Experimente.", "Ion distribution, potential measurement and conduction along axons. Advanced course also: sensory cells and receptor potential, experiments."),
              simulations: ["aktionspotenzial", "lichtsinneszelle"],
            },
            {
              code: "LB2.3",
              title: L("Synapsen und Neurotoxine", "Synapses and neurotoxins"),
              summary: L("Erregungsübertragung an Nerven- und Muskelzelle, Transmitter, Drogen und Gifte. Im Leistungskurs zusätzlich: Verrechnung durch Summation.", "Transmission to neurons and muscle, transmitters, drugs and toxins. Advanced course also: summation."),
              simulations: ["synapse"],
            },
            {
              code: "LB2.4",
              title: L("Lernen, Hormone und Stress (Leistungskurs)", "Learning, hormones and stress (advanced)"),
              summary: L("Nur im Leistungskurs: neuronale Plastizität, Messverfahren wie EEG, Zusammenspiel von Hormon- und Nervensystem.", "Advanced course only: neuronal plasticity, methods such as EEG, interplay of hormones and nerves."),
              simulations: ["gehirn-lernen", "stress-hormone"],
            },
          ],
        },
        {
          code: "LB3",
          title: L("LB 3: Verhalten von Tier und Mensch", "Area 3: animal and human behaviour"),
          summary: L("Ursachen und Anpassungswert von Verhalten. Im Leistungskurs zusätzlich: Methoden der Verhaltensforschung und Sozialverhalten von Primaten.", "Causes and adaptive value of behaviour. Advanced course also: methods of ethology and primate social behaviour."),
          simulations: ["verhalten"],
        },
        {
          code: "LB4",
          title: L("LB 4: Biodiversität und ihre Entstehung", "Area 4: biodiversity and its origin"),
          summary: L("Artbegriff, synthetische Evolutionstheorie, Belege und Stammbäume.", "Species concept, synthetic theory of evolution, evidence and phylogenetic trees."),
          parts: [
            {
              code: "LB4.1",
              title: L("Evolutionsfaktoren und Artbildung", "Factors of evolution and speciation"),
              summary: L("Mutation, Rekombination, Selektion, Isolation, Migration, Gendrift, Koevolution; Abgrenzung zu nicht-naturwissenschaftlichen Auffassungen.", "Mutation, recombination, selection, isolation, migration, genetic drift, coevolution; distinction from non-scientific views."),
              simulations: ["selektion", "artbildung"],
            },
            {
              code: "LB4.2",
              title: L("Molekulare Belege und Stammbäume", "Molecular evidence and phylogenetic trees"),
              summary: L("Sequenzvergleiche, ursprüngliche und abgeleitete Merkmale.", "Sequence comparison, ancestral and derived features."),
              simulations: ["verwandtschaft"],
            },
            {
              code: "LB4.3",
              title: L("Evolution des Menschen (Leistungskurs)", "Human evolution (advanced)"),
              summary: L("Nur im Leistungskurs: Fossilgeschichte, Ausbreitung, kulturelle Evolution und Gleichartigkeit heutiger Menschen.", "Advanced course only: fossil record, dispersal, cultural evolution and equality of modern humans."),
              simulations: ["evolution-mensch"],
            },
          ],
        },
        {
          code: "LB5",
          title: L("LB 5: Systematisierung und Vernetztheit (Leistungskurs)", "Area 5: review and interconnections (advanced)"),
          summary: L("Nur im Leistungskurs: Inhalte über die Systemebenen hinweg ordnen und präsentieren.", "Advanced course only: organising and presenting content across levels of biological systems."),
          method: true,
        },
        {
          code: "WB",
          title: L("Wahlbereiche: Allergien, Krebs, Nervensysteme, Verhalten, Gentechnik und weitere", "Electives: allergies, cancer, nervous systems, behaviour, genetics and more"),
          summary: L("Grundkurs: Allergien, Krebs, Nervensysteme, Verhaltenspraktikum, Grüne Gentechnik. Leistungskurs: Allergien/Autoimmunität, Stoffwechselevolution, Gefäßpflanzen, Verhalten, Genetik-Praktikum.", "Basic: allergies, cancer, nervous systems, behaviour lab, plant biotechnology. Advanced: allergy/autoimmunity, evolution of metabolism, vascular plants, behaviour, genetics lab."),
          simulations: ["gentechnik-nutzen"],
        },
      ],
    },
  ],
};
