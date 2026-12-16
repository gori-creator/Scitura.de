import type { StateCurriculum } from './types';

/**
 * Thüringen, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/thueringen-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const thueringenGymnasiumChemie: StateCurriculum = {
  id: "thueringen-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "thueringen-gymnasium",
    en: "thuringia-gymnasium"
  },
  state: {
    de: "Thüringen",
    en: "Thuringia"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "Lehrplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      units: [
        {
          code: "MNT1",
          title: {
            de: "MNT 5/6: Stoffe und ihre Eigenschaften",
            en: "MNT 5/6: substances and their properties"
          },
          summary: {
            de: "Reinstoffe an Eigenschaften beschreiben, Kugelteilchenmodell und Aggregatzustände, Stoffgemische (auch Luft) und Trennverfahren.",
            en: "Describing pure substances by their properties, particle model and states of matter, mixtures (including air) and separation methods."
          },
          parts: [
            {
              code: "MNT1.1",
              title: {
                de: "Eigenschaften und Verwendung von Reinstoffen",
                en: "Properties and uses of pure substances"
              },
              summary: {
                de: "Mit den Sinnen und mit Hilfsmitteln ermittelte Eigenschaften (Leitfähigkeit, Löslichkeit, Schmelz- und Siedetemperatur); Eigenschaft und Verwendung.",
                en: "Properties found by the senses and with tools (conductivity, solubility, melting and boiling point); property and use."
              },
              simulations: ["stoffeigenschaften",
                // Entwurf
                "kristalle"
              ]
            },
            {
              code: "MNT1.2",
              title: {
                de: "Kugelteilchenmodell und Aggregatzustände",
                en: "Particle model and states of matter"
              },
              summary: {
                de: "Modellbegriff; Anordnung und Bewegung der Teilchen; Schmelzen, Verdampfen, Kondensieren, Gefrieren am Beispiel Wasser.",
                en: "The idea of a model; arrangement and motion of particles; melting, evaporating, condensing, freezing of water."
              },
              simulations: [
                "aggregatzustaende",
                "loesen-diffusion"
              ]
            },
            {
              code: "MNT1.3",
              title: {
                de: "Reinstoffe und Stoffgemische",
                en: "Pure substances and mixtures"
              },
              summary: {
                de: "Gemische im Kugelteilchenmodell: Zucker- und Ethanol-Wasser-Lösung, Luft aus Stickstoff, Sauerstoff und Kohlenstoffdioxid.",
                en: "Mixtures in the particle model: sugar and ethanol solutions, air as nitrogen, oxygen and carbon dioxide."
              },
              simulations: [
                "stoffeigenschaften",
                "luft"
              ]
            },
            {
              code: "MNT1.4",
              title: {
                de: "Trennen von Stoffgemischen",
                en: "Separating mixtures"
              },
              summary: {
                de: "Sortieren, Sedimentieren, Dekantieren, Filtrieren, Eindampfen, Papierchromatographie; Trennverfahren mit Stoffeigenschaften begründen.",
                en: "Sorting, sedimenting, decanting, filtering, evaporating, paper chromatography; justifying the method by properties."
              },
              simulations: [
                "trennverfahren"
              ]
            }
          ]
        },
        {
          code: "MNT2",
          title: {
            de: "MNT 5/6: Chemische Reaktionen",
            en: "MNT 5/6: chemical reactions"
          },
          summary: {
            de: "Verbrennung als Stoff- und Energieumwandlung mit Sauerstoff; chemische Reaktion und physikalischer Vorgang unterscheiden.",
            en: "Combustion as change of substance and energy with oxygen; telling chemical reactions from physical changes."
          },
          parts: [
            {
              code: "MNT2.1",
              title: {
                de: "Verbrennung als chemische Reaktion",
                en: "Combustion as a chemical reaction"
              },
              summary: {
                de: "Neue Stoffe unter Beteiligung von Sauerstoff; chemische Energie wird zu Wärme und Licht; Verbrennungen von Holzspan, Zucker, Wunderkerze, Eisenwolle.",
                en: "New substances with oxygen involved; chemical energy becomes heat and light; burning wood, sugar, sparklers, steel wool."
              },
              simulations: [
                "stoffumwandlung",
                // Entwurf
                "zellatmung-fotosynthese"
              ]
            },
            {
              code: "MNT2.2",
              title: {
                de: "Chemische Reaktion und physikalischer Vorgang",
                en: "Chemical reaction and physical change"
              },
              summary: {
                de: "Stoff- und Energieumwandlung abgrenzen von Aggregatzustandsänderung, Mischen und Trennen.",
                en: "Distinguishing change of substance and energy from change of state, mixing and separating."
              },
              simulations: ["aggregatzustaende"]
            }
          ]
        },
        {
          code: "MNT3",
          title: {
            de: "MNT 5/6: Nachweis von Stoffen",
            en: "MNT 5/6: identifying substances"
          },
          summary: {
            de: "Stärke mit Iod-Kaliumiodid-Lösung und Fett mit der Fettfleckprobe nachweisen.",
            en: "Testing for starch with iodine solution and for fat with the grease-spot test."
          },
          simulations: [
            "naehrstoffe"
          ]
        }
      ],
      note: {
        de: "Verbundfach aus Biologie, Chemie, Physik; erfasst sind nur die chemischen Inhalte. Alle Lernbereiche sind bis zum Ende der Klassenstufe 6 zu erreichen. Übergang: Der Lehrplan MNT 2026 gilt ab 2026/27 für Klasse 5 und ab 2027/28 für Klasse 6; im Schuljahr 2026/27 lernt Klasse 6 noch nach dem Lehrplan MNT 2015 (Module „Aufbau und Umwandlung von Stoffen“, „Stoffe als Energieträger“). Die Nummern sind von uns vergeben.",
        en: "Combined science subject (biology, chemistry, physics); only the chemistry content is listed. All areas are to be reached by the end of year 6. Transition: the 2026 MNT curriculum applies to year 5 from 2026/27 and to year 6 from 2027/28; in 2026/27 year 6 still follows the 2015 MNT curriculum. The numbering is ours."
      }
    },
    {
      grade: 7,
      toGrade: 8,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      units: [
        {
          code: "2.1.1.1",
          title: {
            de: "Chemie – eine Naturwissenschaft",
            en: "Chemistry – a natural science"
          },
          summary: {
            de: "Stoffe und Stoffumwandlungen, Energieformen, exo- und endotherme Reaktionen, Aktivierungsenergie, Katalysator, Experimentieren und Brenner.",
            en: "Substances and their changes, forms of energy, exo- and endothermic reactions, activation energy, catalyst, experimenting and burner."
          },
          parts: [
            {
              code: "2.1.1.1.1",
              title: {
                de: "Stoffe und Stoffumwandlungen",
                en: "Substances and their changes"
              },
              summary: {
                de: "Chemie als Naturwissenschaft, Gefahrenkennzeichnung, chemische Reaktion und physikalischer Vorgang, Wortgleichungen.",
                en: "Chemistry as a natural science, hazard labels, chemical vs physical change, word equations."
              },
              simulations: [
                "reaktionsgleichung",
                "gefahrstoffe"
              ]
            },
            {
              code: "2.1.1.1.2",
              title: {
                de: "Energie bei chemischen Reaktionen",
                en: "Energy in chemical reactions"
              },
              summary: {
                de: "Energieformen und Umwandlungen, Energieschemata exo- und endotherm, Aktivierungsenergie, Katalysator im Energieschema.",
                en: "Forms of energy, energy diagrams exo/endothermic, activation energy, catalyst in the diagram."
              },
              simulations: [
                "chemische-reaktion",
                "aktivierungsenergie"
              ]
            },
            {
              code: "2.1.1.1.3",
              title: {
                de: "Das Experiment als Methode",
                en: "The experiment as a method"
              },
              summary: {
                de: "Versuchsprotokoll, Geräte, Brenner sicher nutzen; Stoff- und Energieumwandlung im Schülerexperiment.",
                en: "Lab report, equipment, safe use of the burner; change of substance and energy in a pupil experiment."
              },
              method: true
            }
          ]
        },
        {
          code: "2.1.1.2",
          title: {
            de: "Atombau – Periodensystem der Elemente",
            en: "Atomic structure – periodic table"
          },
          summary: {
            de: "Atommodelle, Element und Elementsymbol, Stoffmenge und molare Masse, PSE, Valenzelektronen, Ionen und Moleküle.",
            en: "Atomic models, element and symbol, amount of substance and molar mass, periodic table, valence electrons, ions and molecules."
          },
          parts: [
            {
              code: "2.1.1.2.1",
              title: {
                de: "Atommodelle",
                en: "Atomic models"
              },
              summary: {
                de: "Kugelteilchen-, Kern-Hülle- und Schalenmodell; Protonen, Neutronen, Elektronen.",
                en: "Ball, nuclear and shell model; protons, neutrons, electrons."
              },
              simulations: [
                "atombau",
                "schalenmodell",
                "periodensystem"
              ]
            },
            {
              code: "2.1.1.2.2",
              title: {
                de: "Stoffmenge und molare Masse",
                en: "Amount of substance and molar mass"
              },
              summary: {
                de: "n und M definieren; Masse, molare Masse und Stoffmenge berechnen.",
                en: "Defining n and M; calculating mass, molar mass and amount."
              },
              simulations: [
                "stoffmenge",
                // Entwurf
                "massenspektrometrie"
              ]
            },
            {
              code: "2.1.1.2.3",
              title: {
                de: "Periodensystem und Atombau",
                en: "Periodic table and atomic structure"
              },
              summary: {
                de: "Ordnungszahl, Periode, Hauptgruppe; Schalenbesetzung der ersten 20 Elemente, Lewis-Formeln, Metalle und Nichtmetalle.",
                en: "Atomic number, period, main group; shell filling of the first 20 elements, Lewis symbols, metals and non-metals."
              },
              simulations: ["periodensystem", "schalenmodell"]
            },
            {
              code: "2.1.1.2.4",
              title: {
                de: "Ionen und Moleküle",
                en: "Ions and molecules"
              },
              summary: {
                de: "Anion, Kation, Molekül; Ionenbildung mit der Oktettregel; Symbole und Formeln.",
                en: "Anion, cation, molecule; ion formation with the octet rule; symbols and formulas."
              },
              simulations: ["ionenbindung", "elektronenpaarbindung"]
            }
          ]
        },
        {
          code: "2.1.1.3",
          title: {
            de: "Molekülsubstanzen",
            en: "Molecular substances"
          },
          summary: {
            de: "Sauerstoff, Wasserstoff und Wasser: Elektronenpaarbindung, Oxidation, Nachweise, Wasser als Dipol, Wasserstoffbrücken, Begriffssystem der Stoffe.",
            en: "Oxygen, hydrogen and water: covalent bonding, oxidation, tests, water as dipole, hydrogen bonds, classification of substances."
          },
          parts: [
            {
              code: "2.1.1.3.1",
              title: {
                de: "Sauerstoff",
                en: "Oxygen"
              },
              summary: {
                de: "Zusammensetzung der Luft, Molekülbau, Oxidation und Oxide, Glimmspanprobe, Brandschutz.",
                en: "Composition of air, molecule, oxidation and oxides, glowing-splint test, fire safety."
              },
              simulations: [
                "verbrennung",
                "elektronenpaarbindung"
              ]
            },
            {
              code: "2.1.1.3.2",
              title: {
                de: "Wasserstoff",
                en: "Hydrogen"
              },
              summary: {
                de: "Molekülbau, Knallgasprobe, Synthese und Zersetzung des Wassers, Wasserstoff als Energieträger und Katalysator.",
                en: "Molecule, pop test, synthesis and decomposition of water, hydrogen as energy carrier and catalyst."
              },
              simulations: [
                "wasser"
              ]
            },
            {
              code: "2.1.1.3.3",
              title: {
                de: "Wasser",
                en: "Water"
              },
              summary: {
                de: "Dipolmolekül mit polarer Bindung und Partialladungen, Elektronegativitätsdifferenz, Wasserstoffbrücken, Löseverhalten.",
                en: "Dipole with polar bond and partial charges, electronegativity difference, hydrogen bonds, dissolving."
              },
              simulations: [
                "polaritaet",
                "zwischenmolekulare-kraefte"
              ]
            },
            {
              code: "2.1.1.3.4",
              title: {
                de: "Systematisierung der Stoffe",
                en: "Classification of substances"
              },
              summary: {
                de: "Reinstoff, Element, Verbindung, Gemischarten; Molekülsubstanzen als Stoffgruppe.",
                en: "Pure substance, element, compound, types of mixture; molecular substances as a group."
              },
              simulations: [
                "stoffeigenschaften"
              ]
            }
          ]
        },
        {
          code: "2.1.1.4",
          title: {
            de: "Metalle",
            en: "Metals"
          },
          summary: {
            de: "Metallbindung, Metalloxide als Ionensubstanzen, Massenerhaltung, Redoxreaktion als Sauerstoffübertragung, Hochofen, Korrosionsschutz und Stahl.",
            en: "Metallic bonding, metal oxides as ionic substances, conservation of mass, redox as oxygen transfer, blast furnace, corrosion protection and steel."
          },
          parts: [
            {
              code: "2.1.1.4.1",
              title: {
                de: "Metalle und Metallbindung",
                en: "Metals and metallic bonding"
              },
              summary: {
                de: "Metall-Ionen und Elektronengas; Struktur, Eigenschaften und Verwendung von Metallen und Legierungen.",
                en: "Metal ions and electron gas; structure, properties and use of metals and alloys."
              },
              simulations: [
                "metallbindung"
              ]
            },
            {
              code: "2.1.1.4.2",
              title: {
                de: "Metalloxide als Ionensubstanzen",
                en: "Metal oxides as ionic substances"
              },
              summary: {
                de: "Ionenbildung am Magnesiumoxid, Ionenbindung, Formeln, Gesetz von der Erhaltung der Masse.",
                en: "Ion formation in magnesium oxide, ionic bonding, formulas, conservation of mass."
              },
              simulations: [
                "massenerhaltung",
                "ionenbindung"
              ]
            },
            {
              code: "2.1.1.4.3",
              title: {
                de: "Herstellung der Metalle",
                en: "Producing metals"
              },
              summary: {
                de: "Reduktion von Metalloxiden, Redox als Sauerstoffübertragung, Hochofen, Korrosionsschutz von Eisen, Stahl und Altmetall als Rohstoff.",
                en: "Reduction of metal oxides, redox as oxygen transfer, blast furnace, corrosion protection of iron, steel and scrap metal as a resource."
              },
              simulations: [
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen",
                // Entwurf
                "technische-verfahren"
              ]
            }
          ]
        },
        {
          code: "2.1.1.5",
          title: {
            de: "Säuren und saure Lösungen",
            en: "Acids and acidic solutions"
          },
          summary: {
            de: "Säuren und Säurerest-Ionen, Dissoziation nach Arrhenius, Eigenschaften saurer Lösungen, Bildung aus Nichtmetalloxiden.",
            en: "Acids and acid-residue ions, Arrhenius dissociation, properties of acidic solutions, formation from non-metal oxides."
          },
          simulations: [
            "saeuren-laugen"
          ]
        },
        {
          code: "2.1.1.6",
          title: {
            de: "Basen und basische Lösungen",
            en: "Bases and basic solutions"
          },
          summary: {
            de: "Metallhydroxide, Dissoziation zu Hydroxid-Ionen, Eigenschaften basischer Lösungen, Bildung aus Metallen und Metalloxiden.",
            en: "Metal hydroxides, dissociation into hydroxide ions, properties of basic solutions, formation from metals and oxides."
          },
          simulations: ["saeuren-laugen"]
        },
        {
          code: "2.1.1.7",
          title: {
            de: "Neutralisation",
            en: "Neutralisation"
          },
          summary: {
            de: "Reaktion von Wasserstoff- und Hydroxid-Ionen, Ionengleichung, Neutralisation mit Farbindikator.",
            en: "Reaction of hydrogen and hydroxide ions, ionic equation, neutralisation with indicator."
          },
          simulations: [
            "neutralisation",
            // Entwurf
            "rotkohl"
          ]
        },
        {
          code: "2.1.1.8",
          title: {
            de: "Salze",
            en: "Salts"
          },
          summary: {
            de: "Formeln, Ionengitter, Struktur und Eigenschaften, Lösen als Hydratation, Salzbildung auch in Ionenschreibweise, Fällungsnachweise für Chlorid und Sulfat.",
            en: "Formulas, ionic lattice, structure and properties, dissolving as hydration, salt formation also in ionic notation, precipitation tests for chloride and sulfate."
          },
          simulations: [
            "ionenbindung"
          ]
        },
        {
          code: "2.1.1.9",
          title: {
            de: "Systematisierung",
            en: "Overview"
          },
          summary: {
            de: "Teilchenarten, Bindungsarten und Stoffgruppen vergleichen; Merkmale chemischer Reaktionen.",
            en: "Comparing particle types, bond types and groups of substances; features of chemical reactions."
          },
          simulations: ["ionenbindung", "metallbindung", "elektronenpaarbindung"]
        }
      ],
      note: {
        de: "Doppelklassenstufe: Die Kompetenzen sind bis zum Ende der Klassenstufe 8 zu erwerben; die Lernbereiche stehen deshalb bei 7 und 8 gleich. Die genannten Schülerexperimente sind verbindlich. Übergang: Klasse 7 lernt ab 2026/27 nach dem Lehrplan Chemie 2026, Klasse 8 erst ab 2027/28; im Schuljahr 2026/27 gilt für Klasse 8 noch der Lehrplan Chemie 2024 (inhaltlich fast gleich).",
        en: "Double year: the competences are to be reached by the end of year 8, so the areas are the same for 7 and 8. The listed pupil experiments are compulsory. Transition: year 7 follows the 2026 curriculum from 2026/27, year 8 only from 2027/28; in 2026/27 year 8 still follows the 2024 curriculum (almost the same content)."
      }
    },
    {
      grade: 9,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      units: [
        {
          code: "2.2.1.1",
          title: {
            de: "Kohlenstoff, Kohlenstoffoxide",
            en: "Carbon, carbon oxides"
          },
          summary: {
            de: "Kohlenstoff im PSE, Diamant und Graphit, Kohlenstoffdioxid und -monooxid, CO₂ in der Natur, molares Volumen und Stöchiometrie.",
            en: "Carbon in the periodic table, diamond and graphite, carbon dioxide and monoxide, CO₂ in nature, molar volume and stoichiometry."
          },
          parts: [
            {
              code: "2.2.1.1.1",
              title: {
                de: "Kohlenstoff und Kohlenstoffoxide",
                en: "Carbon and carbon oxides"
              },
              summary: {
                de: "Diamant und Graphit, CO₂ (polare Bindungen, kein Dipol) und CO aus vollständiger bzw. unvollständiger Verbrennung, Fotosynthese, Treibhausgas, Kalkwasserprobe.",
                en: "Diamond and graphite, CO₂ (polar bonds, no dipole) and CO from complete or incomplete combustion, photosynthesis, greenhouse gas, limewater test."
              },
              simulations: [
                "kohlenstoffkreislauf",
                "kalk"
              ]
            },
            {
              code: "2.2.1.1.2",
              title: {
                de: "Molares Volumen und Stöchiometrie",
                en: "Molar volume and stoichiometry"
              },
              summary: {
                de: "Vm definieren; Massen- und Volumenberechnungen mit Reaktionsgleichungen.",
                en: "Defining Vm; mass and volume calculations from equations."
              },
              simulations: [
                "molares-volumen"
              ]
            }
          ]
        },
        {
          code: "2.2.1.2",
          title: {
            de: "Kohlenwasserstoffe",
            en: "Hydrocarbons"
          },
          summary: {
            de: "Alkane, Alkene und Alkine: Molekülbau, homologe Reihe, Nomenklatur, Van-der-Waals-Kräfte, Reaktionen, Polymerisation.",
            en: "Alkanes, alkenes and alkynes: structure, homologous series, naming, van der Waals forces, reactions, polymerisation."
          },
          parts: [
            {
              code: "2.2.1.2.1",
              title: {
                de: "Alkane",
                en: "Alkanes"
              },
              summary: {
                de: "Organisch und anorganisch, homologe Reihe, IUPAC-Namen bis Decan, Isomere, Van-der-Waals-Kräfte, Siedetemperatur und Löslichkeit, Verbrennung, Substitution, Eliminierung.",
                en: "Organic vs inorganic, homologous series, IUPAC names up to decane, isomers, van der Waals forces, boiling point and solubility, combustion, substitution, elimination."
              },
              simulations: [
                "zwischenmolekulare-kraefte",
                "alkane",
                "isomerie",
                "chiralitaet",
                // Entwurf
                "erdoel"
              ]
            },
            {
              code: "2.2.1.2.2",
              title: {
                de: "Alkene und Alkine",
                en: "Alkenes and alkynes"
              },
              summary: {
                de: "Ethen und Ethin, Mehrfachbindung als funktionelle Gruppe, Addition, Polymerisation, Recycling von PE und PP, Bromwasserprobe.",
                en: "Ethene and ethyne, multiple bond as functional group, addition, polymerisation, recycling PE and PP, bromine water test."
              },
              simulations: [
                "nachweise",
                "alkene-alkine",
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Übergang: Der Lehrplan Chemie 2026 gilt für Klasse 9 ab dem Schuljahr 2028/29. Bis einschließlich 2027/28 lernt Klasse 9 nach dem Lehrplan Chemie 2024 (Doppelklassenstufe 9/10 mit Kohlenstoffverbindungen, Donator-Akzeptor-Prinzip und Verlauf chemischer Reaktionen). Die genannten Schülerexperimente sind verbindlich.",
        en: "Transition: the 2026 curriculum applies to year 9 from 2028/29. Up to and including 2027/28, year 9 follows the 2024 curriculum (double year 9/10). The listed pupil experiments are compulsory."
      }
    },
    {
      grade: 10,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      units: [
        {
          code: "2.3.1.1",
          title: {
            de: "Alkohole und Carbonsäuren",
            en: "Alcohols and carboxylic acids"
          },
          summary: {
            de: "Ethanol aus Addition und Gärung, Hydroxygruppe, Alkanole benennen; Ethansäure aus Essigsäuregärung, Carboxygruppe, saure Lösung.",
            en: "Ethanol by addition and fermentation, hydroxy group, naming alkanols; ethanoic acid by fermentation, carboxyl group, acidic solution."
          },
          parts: [
            {
              code: "2.3.1.1.1",
              title: {
                de: "Alkohole",
                en: "Alcohols"
              },
              summary: {
                de: "Ethanol-Molekül mit Hydroxygruppe und Partialladungen, Löslichkeit, IUPAC-Namen der Alkanole, Glycerin und Sorbit.",
                en: "Ethanol molecule with hydroxy group and partial charges, solubility, IUPAC names of alkanols, glycerol and sorbitol."
              },
              simulations: [
                "alkohole"
              ]
            },
            {
              code: "2.3.1.1.2",
              title: {
                de: "Carbonsäuren",
                en: "Carboxylic acids"
              },
              summary: {
                de: "Ethansäure mit Carboxygruppe, pH-Wert und Salzbildung; Reaktion mit unedlem Metall und Calciumcarbonat im Schülerexperiment.",
                en: "Ethanoic acid with carboxyl group, pH and salt formation; reaction with a base metal and calcium carbonate in a pupil experiment."
              },
              simulations: [
                "carbonsaeuren"
              ]
            }
          ]
        },
        {
          code: "2.3.1.2",
          title: {
            de: "Donator-Akzeptor-Prinzip",
            en: "Donor–acceptor principle"
          },
          summary: {
            de: "Ammoniak, Säure-Base-Theorie nach Brønsted, Redoxreaktionen als Elektronenübertragung, Oxidationszahlen, Daniell-Element.",
            en: "Ammonia, Brønsted acid–base theory, redox as electron transfer, oxidation numbers, Daniell cell."
          },
          parts: [
            {
              code: "2.3.1.2.1",
              title: {
                de: "Ammoniak und Säure-Base nach Brønsted",
                en: "Ammonia and Brønsted acids and bases"
              },
              summary: {
                de: "Protonenübergang, korrespondierende Paare, Ampholyt, Abgrenzung zu Arrhenius, Nachweis von Ammonium-Ionen.",
                en: "Proton transfer, conjugate pairs, amphoteric species, contrast with Arrhenius, test for ammonium ions."
              },
              simulations: [
                "nachweise",
                "saeurestaerke"
              ]
            },
            {
              code: "2.3.1.2.2",
              title: {
                de: "Redoxreaktionen",
                en: "Redox reactions"
              },
              summary: {
                de: "Elektronenübertragung, Oxidations- und Reduktionsmittel, Oxidationszahlen, Redoxpaare, Redoxreihe der Metalle.",
                en: "Electron transfer, oxidising and reducing agents, oxidation numbers, redox pairs, reactivity series of metals."
              },
              simulations: [
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen"
              ]
            },
            {
              code: "2.3.1.2.3",
              title: {
                de: "Galvanische Zelle (Daniell-Element)",
                en: "Galvanic cell (Daniell cell)"
              },
              summary: {
                de: "Getrennte Teilreaktionen, Elektrolyt, geschlossener Stromkreis; Daniell-Element mit LED im Schülerexperiment.",
                en: "Separated half-reactions, electrolyte, closed circuit; Daniell cell with LED in a pupil experiment."
              },
              simulations: [
                "galvanische-zelle"
              ]
            }
          ]
        },
        {
          code: "2.3.1.3",
          title: {
            de: "Verlauf chemischer Reaktionen",
            en: "Course of chemical reactions"
          },
          summary: {
            de: "Abhängigkeit der Reaktionsgeschwindigkeit von Konzentration, Temperatur, Zerteilungsgrad und Katalysator.",
            en: "Dependence of the rate of reaction on concentration, temperature, surface area and catalyst."
          },
          parts: [
            {
              code: "2.3.1.3.1",
              title: {
                de: "Reaktionsgeschwindigkeit",
                en: "Rate of reaction"
              },
              summary: {
                de: "An einem Beispiel beschreiben; im Schülerexperiment verdünnte und konzentrierte Säure mit unedlem Metall sowie Temperatur, Zerteilungsgrad oder Katalysator untersuchen.",
                en: "Described for one example; pupil experiments with dilute and concentrated acid and a base metal, and on temperature, surface area or catalyst."
              },
              simulations: [
                "reaktionsgeschwindigkeit"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Übergang: Der Lehrplan Chemie 2026 gilt für Klasse 10 ab dem Schuljahr 2029/30. Bis einschließlich 2028/29 lernt Klasse 10 nach dem Lehrplan Chemie 2024 (Doppelklassenstufe 9/10); dort gehören zusätzlich Massenerhaltung, einfache Stöchiometrie und das Konzentrations-Zeit-Diagramm zum Verlauf chemischer Reaktionen. Die genannten Schülerexperimente sind verbindlich.",
        en: "Transition: the 2026 curriculum applies to year 10 from 2029/30. Up to and including 2028/29, year 10 follows the 2024 curriculum (double year 9/10), which also includes conservation of mass, simple stoichiometry and the concentration–time graph. The listed pupil experiments are compulsory."
      }
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      units: [
        {
          code: "4.1.1",
          title: {
            de: "Atombau, chemische Bindungen",
            en: "Atomic structure, chemical bonding"
          },
          summary: {
            de: "Orbitalmodell, Elektronenkonfiguration und PSE, Bindungsarten, EPA-Modell, Wechselwirkungen, Struktur und Eigenschaften; im eA Emissionsspektren, Hybridisierung, Nanomaterialien und Komplexe.",
            en: "Orbital model, electron configuration and periodic table, bond types, VSEPR, interactions, structure and properties; at advanced level emission spectra, hybridisation, nanomaterials and complexes."
          },
          parts: [
            {
              code: "4.1.1.1",
              title: {
                de: "Orbitalmodell und Elektronenkonfiguration",
                en: "Orbital model and electron configuration"
              },
              summary: {
                de: "s-, p-, d-, f-Unterniveaus, Besetzungsregeln, Flammenfärbung, Haupt- und Nebengruppen, Oxidationsstufen, Grenzen von Modellen.",
                en: "s, p, d, f sublevels, filling rules, flame colours, main and transition groups, oxidation states, limits of models."
              },
              simulations: ["periodensystem", "nachweise", "orbitalmodell", "atomspektren"]
            },
            {
              code: "4.1.1.2",
              title: {
                de: "Bindungsarten und Molekülbau",
                en: "Bond types and molecular shape"
              },
              summary: {
                de: "Bindungen vergleichen, Gitter, Valenzstrichformeln, EPA-Modell; Wechselwirkungen bis Ionen-Dipol; Struktur, Eigenschaften und Verwendung.",
                en: "Comparing bonds, lattices, Lewis structures, VSEPR; interactions up to ion–dipole; structure, properties and use."
              },
              simulations: [
                "zwischenmolekulare-kraefte",
                "molekuelgeometrie"
              ]
            },
            {
              code: "4.1.1.3 (eA)",
              title: {
                de: "Emissionsspektren, Formalladungen, Hybridisierung",
                en: "Emission spectra, formal charges, hybridisation"
              },
              summary: {
                de: "Emissionsspektren, Formalladungen, quadratisch-planarer und oktaedrischer Bau, Hybridorbitale, σ- und π-Bindungen.",
                en: "Emission spectra, formal charges, square-planar and octahedral shapes, hybrid orbitals, σ and π bonds."
              },
              simulations: ["orbitalmodell", "atomspektren"]
            },
            {
              code: "4.1.1.4 (eA)",
              title: {
                de: "Nanomaterialien",
                en: "Nanomaterials"
              },
              summary: {
                de: "Größe und Eigenschaften, Anwendungen wie Fotokatalyse oder Gold- und Silbernanopartikel, Chancen und Risiken.",
                en: "Size and properties, uses such as photocatalysis or gold and silver nanoparticles, benefits and risks."
              },
              simulations: ["nanomaterialien"]
            },
            {
              code: "4.1.1.5 (eA)",
              title: {
                de: "Komplexe",
                en: "Complexes"
              },
              summary: {
                de: "Aquakomplexe, Aufbau von Komplexen, koordinative Bindung, Ligandenaustausch, Nachweis von Fe³⁺ und Cu²⁺.",
                en: "Aqua complexes, structure of complexes, coordinate bond, ligand exchange, tests for Fe³⁺ and Cu²⁺."
              },
              simulations: ["komplexe"]
            }
          ]
        },
        {
          code: "4.1.2",
          title: {
            de: "Energetische Betrachtungen chemischer Reaktionen",
            en: "Energetics of chemical reactions"
          },
          summary: {
            de: "Erster Hauptsatz, Enthalpie, Kalorimetrie, Reaktionsenthalpien aus Bildungsenthalpien; im eA Lösungsenthalpie, Entropie und freie Enthalpie.",
            en: "First law, enthalpy, calorimetry, reaction enthalpies from enthalpies of formation; at advanced level enthalpy of solution, entropy and free enthalpy."
          },
          parts: [
            {
              code: "4.1.2.1",
              title: {
                de: "Erster Hauptsatz und Enthalpie",
                en: "First law and enthalpy"
              },
              summary: {
                de: "Innere Energie, System und Umgebung, isochor und isobar, Wärme und Volumenarbeit, ΔH, ΔrH, ΔfH°.",
                en: "Internal energy, system and surroundings, constant volume and pressure, heat and work, ΔH, ΔrH, ΔfH°."
              },
              simulations: ["kalorimetrie", "hess"]
            },
            {
              code: "4.1.2.2",
              title: {
                de: "Kalorimetrie und Satz von Hess",
                en: "Calorimetry and Hess's law"
              },
              summary: {
                de: "Kalorimetrische Grundgleichung, Neutralisationswärme messen, Reaktionsenthalpien aus Bildungsenthalpien berechnen, Effizienz von Brennstoffen.",
                en: "Calorimetry equation, measuring heat of neutralisation, enthalpies of reaction from enthalpies of formation, efficiency of fuels."
              },
              simulations: [
                "kalorimetrie",
                "hess"
              ]
            },
            {
              code: "4.1.2.3 (eA)",
              title: {
                de: "Lösungsenthalpie und Energiediagramme",
                en: "Enthalpy of solution and energy diagrams"
              },
              summary: {
                de: "Hess als Anwendung des ersten Hauptsatzes, Gitter- und Hydratationsenthalpie, Lösewärme kalorimetrisch.",
                en: "Hess as an application of the first law, lattice and hydration enthalpy, heat of solution by calorimetry."
              },
              simulations: ["hess", "kalorimetrie"]
            },
            {
              code: "4.1.2.4 (eA)",
              title: {
                de: "Entropie und freie Enthalpie",
                en: "Entropy and free enthalpy"
              },
              summary: {
                de: "S°, ΔrS aus Standardentropien, zweiter Hauptsatz, ΔG und Gibbs-Helmholtz-Gleichung, exergonisch und endergonisch.",
                en: "S°, ΔrS from standard entropies, second law, ΔG and Gibbs–Helmholtz equation, exergonic and endergonic."
              },
              simulations: [
                "entropie",
                "freie-enthalpie"
              ]
            }
          ]
        },
        {
          code: "4.1.3",
          title: {
            de: "Kinetik und chemisches Gleichgewicht",
            en: "Kinetics and chemical equilibrium"
          },
          summary: {
            de: "Konzentration, Reaktionsgeschwindigkeit und Stoßtheorie, Katalyse, Gleichgewicht, Le Chatelier, MWG; im eA Ammoniaksynthese, Kc-Rechnungen und Löslichkeitsprodukt.",
            en: "Concentration, rate and collision theory, catalysis, equilibrium, Le Chatelier, law of mass action; at advanced level ammonia synthesis, Kc calculations and solubility product."
          },
          parts: [
            {
              code: "4.1.3.1",
              title: {
                de: "Reaktionsgeschwindigkeit und Katalyse",
                en: "Rate of reaction and catalysis"
              },
              summary: {
                de: "Stoffmengenkonzentration, Geschwindigkeit, Stoßtheorie, Temperatur und Konzentration, homogene und heterogene Katalyse; im eA Messwerte im c-t-Diagramm auswerten.",
                en: "Concentration, rate, collision theory, temperature and concentration, homogeneous and heterogeneous catalysis; at advanced level evaluating data in a c–t graph."
              },
              simulations: [
                "konzentration",
                "reaktionsgeschwindigkeit",
                "katalyse"
              ]
            },
            {
              code: "4.1.3.2",
              title: {
                de: "Chemisches Gleichgewicht",
                en: "Chemical equilibrium"
              },
              summary: {
                de: "Dynamisches Gleichgewicht, Merkmale, c-t- und v-t-Diagramm, Le Chatelier, Katalysator, MWG und Kc.",
                en: "Dynamic equilibrium, features, c–t and v–t graphs, Le Chatelier, catalyst, law of mass action and Kc."
              },
              simulations: [
                "gleichgewicht",
                "le-chatelier"
              ]
            },
            {
              code: "4.1.3.3 (eA)",
              title: {
                de: "Ammoniaksynthese und Gleichgewichtsrechnungen",
                en: "Ammonia synthesis and equilibrium calculations"
              },
              summary: {
                de: "Haber-Bosch-Verfahren mit Syntheseofen, Kc aus Stoffumsätzen, Stoffumsätze aus Kc (Stöchiometriezahldifferenz null).",
                en: "Haber–Bosch process with reactor, Kc from conversions, conversions from Kc (no change in amount of gas)."
              },
              simulations: [
                "gleichgewicht",
                "haber-bosch"
              ]
            },
            {
              code: "4.1.3.4 (eA)",
              title: {
                de: "Löslichkeitsgleichgewichte",
                en: "Solubility equilibria"
              },
              summary: {
                de: "Gesättigte Lösung als heterogenes Gleichgewicht, Löslichkeitsprodukt, Löslichkeit berechnen, gleichionischer Zusatz, Nachweis von Cl⁻, Br⁻, I⁻ und Ag⁺.",
                en: "Saturated solution as heterogeneous equilibrium, solubility product, calculating solubility, common-ion effect, tests for Cl⁻, Br⁻, I⁻ and Ag⁺."
              },
              simulations: [
                "loeslichkeitsprodukt"
              ]
            }
          ]
        },
        {
          code: "4.1.4",
          title: {
            de: "Säure-Base-Gleichgewichte",
            en: "Acid–base equilibria"
          },
          summary: {
            de: "Brønsted, Ampholyte, Salzlösungen, Autoprotolyse, Ks/Kb, pH bei vollständiger Protolyse, Titration stark/stark; im eA schwache Säuren, Puffer und Titrationskurven.",
            en: "Brønsted, amphoteric species, salt solutions, autoprotolysis, Ka/Kb, pH for complete protolysis, strong/strong titration; at advanced level weak acids, buffers and titration curves."
          },
          parts: [
            {
              code: "4.1.4.1",
              title: {
                de: "Protonenübertragung und Säurestärke",
                en: "Proton transfer and acid strength"
              },
              summary: {
                de: "Korrespondierende Paare, Ampholyte, saure und basische Salzlösungen, Kw, Ks, Kb und ihre p-Werte; im eA hydratisierte Metall-Kationen.",
                en: "Conjugate pairs, amphoteric species, acidic and basic salt solutions, Kw, Ka, Kb and their p-values; at advanced level hydrated metal cations."
              },
              simulations: [
                "saeurestaerke"
              ]
            },
            {
              code: "4.1.4.2",
              title: {
                de: "pH-Berechnung",
                en: "pH calculation"
              },
              summary: {
                de: "pH bei vollständiger Protolyse und Ionenkonzentrationen aus dem pH-Wert, Bedeutung des pH-Werts im Alltag; im eA auch bei unvollständiger Protolyse.",
                en: "pH for complete protolysis and ion concentrations from pH, everyday importance of pH; at advanced level also for incomplete protolysis."
              },
              simulations: [
                "ph-wert"
              ]
            },
            {
              code: "4.1.4.3",
              title: {
                de: "Titration sehr starker Säuren und Basen",
                en: "Titration of very strong acids and bases"
              },
              summary: {
                de: "Titration mit Farbindikator, Stoffmengenkonzentration berechnen; im eA Massenkonzentration und Massenanteil.",
                en: "Titration with indicator, calculating concentration; at advanced level mass concentration and mass fraction."
              },
              simulations: ["titration"]
            },
            {
              code: "4.1.4.4 (eA)",
              title: {
                de: "Puffersysteme",
                en: "Buffer systems"
              },
              summary: {
                de: "Zusammensetzung und Wirkung, Henderson-Hasselbalch-Gleichung, Pufferkapazität.",
                en: "Composition and action, Henderson–Hasselbalch equation, buffer capacity."
              },
              simulations: [
                "puffer"
              ]
            },
            {
              code: "4.1.4.5 (eA)",
              title: {
                de: "Indikatoren und Titrationskurven",
                en: "Indicators and titration curves"
              },
              summary: {
                de: "Indikatoren als Gleichgewichte und ihre Auswahl, potentiometrische und konduktometrische Titration, Ionenbeweglichkeit, pH an Start-, Äquivalenz- und Halbäquivalenzpunkt.",
                en: "Indicators as equilibria and their choice, potentiometric and conductometric titration, ion mobility, pH at start, equivalence and half-equivalence point."
              },
              simulations: [
                "titration",
                "leitfaehigkeitstitration"
              ]
            }
          ]
        },
        {
          code: "4.1.5",
          title: {
            de: "Redoxgleichgewichte und Elektrolyse",
            en: "Redox equilibria and electrolysis"
          },
          summary: {
            de: "Oxidationszahlen, Redoxgleichungen, Spannungsreihe, galvanische Elemente, Spannungsquellen, Korrosion, Elektrolyse; im eA Redoxtitration, Nernst, Faraday.",
            en: "Oxidation numbers, redox equations, electrochemical series, galvanic cells, power sources, corrosion, electrolysis; at advanced level redox titration, Nernst, Faraday."
          },
          parts: [
            {
              code: "4.1.5.1",
              title: {
                de: "Elektronenübertragungsreaktionen",
                en: "Electron-transfer reactions"
              },
              summary: {
                de: "Oxidationszahlen, Redoxpaare, Teilgleichungen mit Eisen- und Manganverbindungen, Vergleich mit Säure-Base-Reaktionen.",
                en: "Oxidation numbers, redox pairs, half-equations with iron and manganese compounds, comparison with acid–base reactions."
              },
              simulations: [
                "oxidationszahlen"
              ]
            },
            {
              code: "4.1.5.2 (eA)",
              title: {
                de: "Permanganat, organische Redoxreaktionen, Redoxtitration",
                en: "Permanganate, organic redox, redox titration"
              },
              summary: {
                de: "pH-Abhängigkeit des Permanganats, Oxidation von Propan-1-ol, manganometrische Titration.",
                en: "pH dependence of permanganate, oxidation of propan-1-ol, manganometric titration."
              },
              simulations: [
                "oxidation-alkohole",
                "redoxtitration"
              ]
            },
            {
              code: "4.1.5.3",
              title: {
                de: "Galvanische Elemente und Spannungsreihe",
                en: "Galvanic cells and electrochemical series"
              },
              summary: {
                de: "Doppelschicht und Elektrodenpotenzial, Standardwasserstoffelektrode, Standardpotenziale, Zellspannung ΔE°.",
                en: "Double layer and electrode potential, standard hydrogen electrode, standard potentials, cell voltage ΔE°."
              },
              simulations: [
                "galvanische-zelle",
                "spannungsreihe"
              ]
            },
            {
              code: "4.1.5.4 (eA)",
              title: {
                de: "Nernst-Gleichung",
                en: "Nernst equation"
              },
              summary: {
                de: "Potenziale bei anderen Konzentrationen und pH-Werten; Konzentrationselement messen.",
                en: "Potentials at other concentrations and pH values; measuring a concentration cell."
              },
              simulations: [
                "nernst"
              ]
            },
            {
              code: "4.1.5.5",
              title: {
                de: "Elektrochemische Spannungsquellen",
                en: "Electrochemical power sources"
              },
              summary: {
                de: "Primär-, Sekundär- und Tertiärelemente (Brennstoffzelle), Energiespeicher, Recycling.",
                en: "Primary, secondary and tertiary cells (fuel cell), energy storage, recycling."
              },
              simulations: [
                "batterien-akkus",
                "brennstoffzelle"
              ]
            },
            {
              code: "4.1.5.6",
              title: {
                de: "Korrosion",
                en: "Corrosion"
              },
              summary: {
                de: "Säure- und Sauerstoffkorrosion, Bedingungen, Korrosionsschutz.",
                en: "Acid and oxygen corrosion, conditions, protection."
              },
              simulations: [
                "korrosion"
              ]
            },
            {
              code: "4.1.5.7",
              title: {
                de: "Elektrolyse",
                en: "Electrolysis"
              },
              summary: {
                de: "Erzwungene Redoxreaktion, Vergleich mit galvanischer Zelle, Zersetzungsspannung, Kupferraffination.",
                en: "Forced redox, comparison with galvanic cell, decomposition voltage, copper refining."
              },
              simulations: [
                "elektrolyse",
                "faraday"
              ]
            },
            {
              code: "4.1.5.8 (eA)",
              title: {
                de: "Überspannung, Schmelzflusselektrolyse, Faraday",
                en: "Overpotential, fused-salt electrolysis, Faraday"
              },
              summary: {
                de: "Überspannung bei der Elektrolyse von Natriumchlorid-Lösung, Aluminiumherstellung, Faraday-Gesetze mit Wirkungsgrad.",
                en: "Overpotential in brine electrolysis, aluminium production, Faraday's laws with efficiency."
              },
              simulations: [
                "elektrolyse",
                "faraday",
                "metallgewinnung"
              ]
            }
          ]
        },
        {
          code: "4.1.6",
          title: {
            de: "Organische Chemie",
            en: "Organic chemistry"
          },
          summary: {
            de: "Stoffklassen und Nomenklatur, Struktur und Eigenschaften, Nachweise, Reaktionstypen, Mechanismen SR und AE; im eA Fette, Aromaten, SE, SN1, Estersynthese.",
            en: "Substance classes and naming, structure and properties, tests, reaction types, SR and AE mechanisms; at advanced level fats, aromatics, SE, SN1, ester synthesis."
          },
          parts: [
            {
              code: "4.1.6.1",
              title: {
                de: "Struktur und Eigenschaften",
                en: "Structure and properties"
              },
              summary: {
                de: "Alkane bis Amine systematisieren, Siedetemperatur und Löslichkeit, Nachweise von Aldehyd-, Carboxygruppe und Mehrfachbindung, IUPAC, Skelettformeln, EPA-Modell.",
                en: "Classifying alkanes to amines, boiling point and solubility, tests for aldehyde, carboxyl and multiple bonds, IUPAC, skeletal formulas, VSEPR."
              },
              simulations: [
                "nachweise"
              ]
            },
            {
              code: "4.1.6.2",
              title: {
                de: "Reaktionen und Mechanismen",
                en: "Reactions and mechanisms"
              },
              summary: {
                de: "Substitution, Addition, Eliminierung zuordnen; Esterbildung und -spaltung als Gleichgewicht; Mechanismen SR und AE.",
                en: "Assigning substitution, addition, elimination; ester formation and hydrolysis as equilibrium; SR and AE mechanisms."
              },
              simulations: [
                "carbonsaeuren",
                "veresterung",
                "radikalische-substitution",
                "elektrophile-addition",
                "eliminierung"
              ]
            },
            {
              code: "4.1.6.3 (eA)",
              title: {
                de: "Fette, SN1 und Estersynthese",
                en: "Fats, SN1 and ester synthesis"
              },
              summary: {
                de: "Fette als Ester aus Glycerin und gesättigten bzw. ungesättigten Fettsäuren; Teilschritte von SN1 und Estersynthese formulieren.",
                en: "Fats as esters of glycerol and saturated or unsaturated fatty acids; writing the steps of SN1 and ester synthesis."
              },
              simulations: [
                "nukleophile-substitution",
                "veresterung",
                "fette",
                // Entwurf
                "tenside"
              ]
            },
            {
              code: "4.1.6.4 (eA)",
              title: {
                de: "Aromatische Systeme",
                en: "Aromatic systems"
              },
              summary: {
                de: "Benzen mit mesomeren Grenzstrukturen, Stabilität gegenüber Addition, elektrophile Erstsubstitution (SE).",
                en: "Benzene with resonance structures, stability against addition, electrophilic first substitution (SE)."
              },
              simulations: [
                "aromatische-substitution",
                "benzol-mesomerie"
              ]
            }
          ]
        },
        {
          code: "4.1.7",
          title: {
            de: "Proteine und Kohlenhydrate",
            en: "Proteins and carbohydrates"
          },
          summary: {
            de: "Aminosäuren und Proteine; im eA Chiralität, Chromatographie und Kohlenhydrate.",
            en: "Amino acids and proteins; at advanced level chirality, chromatography and carbohydrates."
          },
          parts: [
            {
              code: "4.1.7.1",
              title: {
                de: "Aminosäuren und Proteine",
                en: "Amino acids and proteins"
              },
              summary: {
                de: "Bau der Aminosäuren, amphotere Eigenschaften, Biuret-Nachweis, Peptide, Strukturebenen, Denaturierung.",
                en: "Structure of amino acids, amphoteric properties, biuret test, peptides, structural levels, denaturation."
              },
              simulations: [
                "proteine"
              ]
            },
            {
              code: "4.1.7.2 (eA)",
              title: {
                de: "Chiralität, Zwitter-Ionen, Chromatographie",
                en: "Chirality, zwitterions, chromatography"
              },
              summary: {
                de: "Chiralitätszentrum, Fischer-Projektion und D/L, isoelektrischer Punkt, Ninhydrin-Nachweis, Dünnschichtchromatographie mit Rf-Werten.",
                en: "Chiral centre, Fischer projection and D/L, isoelectric point, ninhydrin test, thin-layer chromatography with Rf values."
              },
              simulations: [
                "isomerie",
                "chiralitaet",
                "chromatografie"
              ]
            },
            {
              code: "4.1.7.3 (eA)",
              title: {
                de: "Kohlenhydrate",
                en: "Carbohydrates"
              },
              summary: {
                de: "Glucose und Fructose in Fischer- und Haworth-Projektion, Halbacetalbildung, Keto-Enol-Tautomerie, glycosidische Bindung, Di- und Polysaccharide, Nachweise.",
                en: "Glucose and fructose in Fischer and Haworth projection, hemiacetal formation, keto–enol tautomerism, glycosidic bond, di- and polysaccharides, tests."
              },
              simulations: [
                "kohlenhydrate"
              ]
            }
          ]
        },
        {
          code: "4.1.8",
          title: {
            de: "Kunststoffe",
            en: "Plastics"
          },
          summary: {
            de: "Kunststoffe als Polymere, Kunststoffe aus nachwachsenden Rohstoffen, Recycling; im eA Polykondensation, Mechanismus der Kettenpolymerisation und PET-Kreislauf.",
            en: "Plastics as polymers, bio-based plastics, recycling; at advanced level condensation polymerisation, chain-polymerisation mechanism and the PET cycle."
          },
          parts: [
            {
              code: "4.1.8.1",
              title: {
                de: "Struktur, Eigenschaften, Verwendung",
                en: "Structure, properties, use"
              },
              summary: {
                de: "Kunststoffe als Polymere, Struktur und Eigenschaften, Herstellung aus nachwachsenden Rohstoffen bewerten.",
                en: "Plastics as polymers, structure and properties, assessing production from renewable raw materials."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            },
            {
              code: "4.1.8.2 (eA)",
              title: {
                de: "Synthesen",
                en: "Syntheses"
              },
              summary: {
                de: "Polykondensation, Mechanismus der radikalischen Kettenpolymerisation, Reaktionstypen vergleichen, einen Kunststoff herstellen.",
                en: "Condensation polymerisation, mechanism of radical chain polymerisation, comparing reaction types, making a plastic."
              },
              simulations: [
                "polymerisation",
                "kunststoffe",
                "polykondensation"
              ]
            },
            {
              code: "4.1.8.3",
              title: {
                de: "Recycling",
                en: "Recycling"
              },
              summary: {
                de: "Energetisches, werkstoffliches, rohstoffliches Recycling bewerten; im eA Wertstoffkreislauf von PET.",
                en: "Assessing energy, material and feedstock recycling; at advanced level the PET cycle."
              },
              simulations: ["kunststoffe",
                // Entwurf
                "nachhaltigkeit"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Linke Spalte des Lehrplans: grundlegendes Anforderungsniveau, gilt für beide Kurse; rechte Spalte: zusätzlich für das erhöhte Niveau, hier mit (eA) markiert. Gilt ab 2026/27 für die Klassenstufen 11 und 12. Die genannten Schülerexperimente sind verbindlich. Die Einführungsphase für Klassenstufe 11S (Kap. 3) ist nicht abgebildet.",
        en: "Left column: basic level, valid for both courses; right column: additional content for the advanced level, marked (eA). Applies from 2026/27 to years 11 and 12. The listed pupil experiments are compulsory. The introductory phase for year 11S (chapter 3) is not included."
      }
    }
  ]
};
