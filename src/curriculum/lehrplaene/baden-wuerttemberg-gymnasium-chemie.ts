import type { StateCurriculum } from './types';

/**
 * Baden-Württemberg, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/baden-wuerttemberg-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const badenWuerttembergGymnasiumChemie: StateCurriculum = {
  id: "baden-wuerttemberg-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "baden-wuerttemberg-gymnasium",
    en: "baden-wuerttemberg-gymnasium"
  },
  state: {
    de: "Baden-Württemberg",
    en: "Baden-Württemberg"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "Bildungsplan 2016",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.bildungsplaene-bw.de",
      units: [
        {
          code: "3.1.1",
          title: {
            de: "BNT 5/6: Stoffe, Gemische und Verbrennung",
            en: "BNT 5/6: Substances, mixtures and combustion"
          },
          summary: {
            de: "Erster Zugang zur chemischen Reaktion über die Verbrennung; Stoffeigenschaften ermitteln und Gemische trennen.",
            en: "First approach to chemical reactions via combustion; determining properties of substances and separating mixtures."
          },
          simulations: ["stoffeigenschaften", "trennverfahren",
                "kristalle",
                "luft",
                // Entwurf
                "naehrstoffe",
                "stoffumwandlung",
                // Entwurf
                "rotkohl",
                // Entwurf
                "zellatmung-fotosynthese"
              ]
        }
      ],
      note: {
        de: "Chemie gibt es in 5/6 nicht als Fach; die chemischen Inhalte stehen im Fächerverbund Biologie, Naturphänomene und Technik (BNT). Erfasst ist nur der Hinweis aus dem Chemie-Plan, der BNT-Plan selbst wurde nicht geliefert. Entwurf, bitte am Lehrplan prüfen.",
        en: "Chemistry is not a separate subject in grades 5/6; the chemistry content is part of the combined subject Biology, Natural Phenomena and Technology (BNT). Only the note in the chemistry curriculum is captured; the BNT curriculum itself was not provided. Draft, please check against the curriculum."
      }
    },
    {
      grade: 8,
      toGrade: 10,
      sourceUrl: "https://www.bildungsplaene-bw.de",
      units: [
        {
          code: "3.2.1.1",
          title: {
            de: "Stoffe und ihre Eigenschaften",
            en: "Substances and their properties"
          },
          summary: {
            de: "Stoffe über Eigenschaftskombinationen beschreiben und ordnen, Gemische trennen, saure und alkalische Lösungen sowie erste organische Stoffe kennenlernen.",
            en: "Describing and classifying substances by combinations of properties, separating mixtures, and getting to know acidic and alkaline solutions and first organic substances."
          },
          parts: [
            {
              code: "3.2.1.1 (1)–(4)",
              title: {
                de: "Stoffeigenschaften, Gefahrstoffe und Trennen",
                en: "Properties, hazardous substances and separation"
              },
              summary: {
                de: "Eigenschaften wie Dichte, Leitfähigkeit, Schmelz- und Siedetemperatur untersuchen, Gefahrenpiktogramme deuten und eine Trennung planen.",
                en: "Investigating properties such as density, conductivity, melting and boiling point, interpreting hazard pictograms and planning a separation."
              },
              simulations: [
                "trennverfahren",
                "gefahrstoffe"
              ]
            },
            {
              code: "3.2.1.1 (5)–(7)",
              title: {
                de: "Gewinnung, Ordnung der Stoffe, Nanopartikel",
                en: "Production, classification of substances, nanoparticles"
              },
              summary: {
                de: "Weg eines Stoffs vom Rohstoff zur Verwendung, Einteilung in Element, Verbindung, Gemischarten und Einfluss der Partikelgröße.",
                en: "Path of a substance from raw material to use, classification into element, compound and types of mixture, and the effect of particle size."
              },
              simulations: [
                "stoffeigenschaften",
                "technische-verfahren",
                "nanomaterialien"
              ]
            },
            {
              code: "3.2.1.1 (8)–(10)",
              title: {
                de: "Saure und alkalische Lösungen, Luft",
                en: "Acidic and alkaline solutions, air"
              },
              summary: {
                de: "Lösungen mit der pH-Skala einordnen, Alltagsbeispiele nennen und die Zusammensetzung der Luft mit dem CO2-Anteil bewerten.",
                en: "Placing solutions on the pH scale, naming everyday examples and assessing the composition of air including its CO2 share."
              },
              simulations: ["saeuren-laugen"]
            },
            {
              code: "3.2.1.1 (11)–(15)",
              title: {
                de: "Organische Stoffe und homologe Reihen",
                en: "Organic substances and homologous series"
              },
              summary: {
                de: "Typische Eigenschaften und Verwendung organischer Stoffe, Ethanol, Trends in den homologen Reihen der Alkane und Alkanole.",
                en: "Typical properties and uses of organic substances, ethanol, trends in the homologous series of alkanes and alkanols."
              },
              simulations: [
                "alkane",
                "isomerie",
                "alkohole"
              ]
            }
          ]
        },
        {
          code: "3.2.1.2",
          title: {
            de: "Stoffe und ihre Teilchen",
            en: "Substances and their particles"
          },
          summary: {
            de: "Stoffe über ihre Teilchen ordnen, Phänomene mit dem Teilchenmodell beschreiben, Atombau und Periodensystem nutzen und organische Moleküle benennen.",
            en: "Classifying substances by their particles, describing phenomena with the particle model, using atomic structure and the periodic table and naming organic molecules."
          },
          parts: [
            {
              code: "3.2.1.2 (1)–(4)",
              title: {
                de: "Stoffteilchen und Teilchenmodell",
                en: "Particles of substances and particle model"
              },
              summary: {
                de: "Atome, Moleküle und Ionen unterscheiden; Aggregatzustände, Lösen, Diffusion und Brownsche Bewegung erklären; Größenordnungen vergleichen.",
                en: "Distinguishing atoms, molecules and ions; explaining states of matter, dissolving, diffusion and Brownian motion; comparing orders of magnitude."
              },
              simulations: [
                "aggregatzustaende",
                "loesen-diffusion"
              ]
            },
            {
              code: "3.2.1.2 (5)–(7)",
              title: {
                de: "Atommodelle und Periodensystem",
                en: "Atomic models and periodic table"
              },
              summary: {
                de: "Kern-Hülle- und Schalenmodell, Rutherfords Streuversuch, Ionenbildung und Zusammenhang von Atombau und Stellung im Periodensystem.",
                en: "Nucleus–shell and shell model, Rutherford's scattering experiment, ion formation and the link between atomic structure and position in the periodic table."
              },
              simulations: [
                "atombau",
                "schalenmodell",
                "periodensystem",
                // Entwurf
                "massenspektrometrie",
                // Entwurf
                "radioaktivitaet"
              ]
            },
            {
              code: "3.2.1.2 (8)–(11)",
              title: {
                de: "Oxonium- und Hydroxid-Ionen, Polymere, funktionelle Gruppen",
                en: "Oxonium and hydroxide ions, polymers, functional groups"
              },
              summary: {
                de: "Teilchen saurer und alkalischer Lösungen, Aufbau von Polymeren, funktionelle Gruppen und IUPAC-Namen organischer Moleküle.",
                en: "Particles in acidic and alkaline solutions, structure of polymers, functional groups and IUPAC names of organic molecules."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            }
          ]
        },
        {
          code: "3.2.1.3",
          title: {
            de: "Bindungs- und Wechselwirkungsmodelle",
            en: "Models of bonding and interaction"
          },
          summary: {
            de: "Ionen-, Metall- und Elektronenpaarbindung sowie zwischenmolekulare Kräfte erklären und damit Stoffeigenschaften begründen.",
            en: "Explaining ionic, metallic and covalent bonding and intermolecular forces, and using them to justify properties of substances."
          },
          parts: [
            {
              code: "3.2.1.3 (1)–(2)",
              title: {
                de: "Ionenbindung und Metallbindung",
                en: "Ionic and metallic bonding"
              },
              summary: {
                de: "Eigenschaften von Salzen und Metallen aus Ionengitter bzw. Metallbindung begründen.",
                en: "Justifying properties of salts and metals from the ionic lattice and metallic bonding."
              },
              simulations: [
                "ionenbindung",
                "metallbindung"
              ]
            },
            {
              code: "3.2.1.3 (3)–(7)",
              title: {
                de: "Elektronenpaarbindung, Polarität und Molekülbau",
                en: "Covalent bonding, polarity and molecular shape"
              },
              summary: {
                de: "Lewis-Formeln mit Edelgasregel, Elektronegativität, räumlicher Bau und Dipolcharakter einfacher Moleküle.",
                en: "Lewis structures with the octet rule, electronegativity, molecular shape and dipole character of simple molecules."
              },
              simulations: [
                "elektronenpaarbindung",
                "molekuelgeometrie",
                "polaritaet"
              ]
            },
            {
              code: "3.2.1.3 (8)–(12)",
              title: {
                de: "Zwischenmolekulare Wechselwirkungen und Wasser",
                en: "Intermolecular interactions and water"
              },
              summary: {
                de: "Dipol-Wechselwirkungen und Wasserstoffbrücken, besondere Eigenschaften des Wassers, Siedetemperatur, Löslichkeit und Hydratation.",
                en: "Dipole interactions and hydrogen bonds, special properties of water, boiling point, solubility and hydration."
              },
              simulations: [
                "zwischenmolekulare-kraefte",
                "wasser"
              ]
            }
          ]
        },
        {
          code: "3.2.2.1",
          title: {
            de: "Qualitative Aspekte chemischer Reaktionen",
            en: "Qualitative aspects of chemical reactions"
          },
          summary: {
            de: "Reaktionen auf Stoff- und Teilchenebene beschreiben, nach Typen ordnen (Redox, Säure-Base, organische Reaktionstypen) und für Nachweise nutzen.",
            en: "Describing reactions at substance and particle level, classifying them by type (redox, acid–base, organic reaction types) and using them for tests."
          },
          parts: [
            {
              code: "3.2.2.1 (1)–(4)",
              title: {
                de: "Merkmale und Teilchendeutung chemischer Reaktionen",
                en: "Features and particle interpretation of reactions"
              },
              summary: {
                de: "Beobachtbare Merkmale, Reaktionen mit Sauerstoff, Schwefel, Wasserstoff und Metallen, Umgruppierung von Teilchen, Synthese und Analyse.",
                en: "Observable features, reactions with oxygen, sulphur, hydrogen and metals, rearrangement of particles, synthesis and analysis."
              },
              simulations: [
                "chemische-reaktion"
              ]
            },
            {
              code: "3.2.2.1 (5)",
              title: {
                de: "Donator-Akzeptor-Prinzip: Redox und Säure-Base",
                en: "Donor–acceptor principle: redox and acid–base"
              },
              summary: {
                de: "Elektronenübergang bei Redoxreaktionen und Protonenübergang bei Säure-Base-Reaktionen einschließlich Neutralisation.",
                en: "Electron transfer in redox reactions and proton transfer in acid–base reactions including neutralisation."
              },
              simulations: [
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen",
                "saeurestaerke",
                "metallgewinnung",
                // Entwurf
                "korrosion"
              ]
            },
            {
              code: "3.2.2.1 (6)–(8)",
              title: {
                de: "Nachweise, Zerteilungsgrad, Indikatoren",
                en: "Tests, degree of division, indicators"
              },
              summary: {
                de: "Nachweise für Gase, Ionen und funktionelle Gruppen, Einfluss des Zerteilungsgrads und Indikatoren für saure und alkalische Lösungen.",
                en: "Tests for gases, ions and functional groups, effect of the degree of division and indicators for acidic and alkaline solutions."
              },
              simulations: [
                "saeuren-laugen",
                "nachweise",
                // Entwurf
                "kalk",
                "reaktionsgeschwindigkeit"
              ]
            },
            {
              code: "3.2.2.1 (9)–(11)",
              title: {
                de: "Organische Reaktionstypen und Kohlenstoffkreislauf",
                en: "Organic reaction types and carbon cycle"
              },
              summary: {
                de: "Substitution, Addition und Veresterung zuordnen, Alkohole stufenweise oxidieren und den Kohlenstoffkreislauf bewerten.",
                en: "Assigning substitution, addition and esterification, oxidising alcohols step by step and assessing the carbon cycle."
              },
              simulations: [
                "alkene-alkine",
                "oxidation-alkohole",
                "carbonsaeuren",
                "kohlenstoffkreislauf",
                "radikalische-substitution",
                "elektrophile-addition"
              ]
            }
          ]
        },
        {
          code: "3.2.2.2",
          title: {
            de: "Quantitative Aspekte chemischer Reaktionen",
            en: "Quantitative aspects of chemical reactions"
          },
          summary: {
            de: "Massenerhaltung, Formeln und Reaktionsgleichungen sowie stöchiometrische Rechnungen mit Stoffmenge, molarer Masse und Konzentration.",
            en: "Conservation of mass, formulae and equations, and stoichiometric calculations with amount of substance, molar mass and concentration."
          },
          parts: [
            {
              code: "3.2.2.2 (1)–(2)",
              title: {
                de: "Massenerhaltung und Massenverhältnisse",
                en: "Conservation of mass and mass ratios"
              },
              summary: {
                de: "Massen- und Atomanzahlerhaltung im Experiment zeigen und ein Massenverhältnis bestimmen.",
                en: "Showing conservation of mass and number of atoms experimentally and determining a mass ratio."
              },
              simulations: [
                "massenerhaltung"
              ]
            },
            {
              code: "3.2.2.2 (3)–(5)",
              title: {
                de: "Formeln und Reaktionsgleichungen",
                en: "Formulae and chemical equations"
              },
              summary: {
                de: "Reaktionsgleichungen sowie Verhältnis- und Molekülformeln aufstellen und den Informationsgehalt von Formeln erläutern.",
                en: "Writing chemical equations, empirical and molecular formulae, and explaining what formulae express."
              },
              simulations: [
                "reaktionsgleichung"
              ]
            },
            {
              code: "3.2.2.2 (6)–(7)",
              title: {
                de: "Titration und stöchiometrisches Rechnen",
                en: "Titration and stoichiometric calculation"
              },
              summary: {
                de: "Säure-Base-Titration durchführen; mit Stoffmenge, molarer Masse, molarem Volumen und Stoffmengenkonzentration rechnen.",
                en: "Performing an acid–base titration; calculating with amount of substance, molar mass, molar volume and concentration."
              },
              simulations: [
                "stoffmenge",
                "konzentration",
                "molares-volumen",
                "neutralisation",
                "titration"
              ]
            }
          ]
        },
        {
          code: "3.2.2.3",
          title: {
            de: "Energetische Aspekte chemischer Reaktionen",
            en: "Energetic aspects of chemical reactions"
          },
          summary: {
            de: "Energieumsatz bei Reaktionen, exotherm und endotherm, Aktivierungsenergie und Katalysator, Elektrolyse sowie Brennstoffe und Brandschutz.",
            en: "Energy changes in reactions, exothermic and endothermic, activation energy and catalyst, electrolysis, fuels and fire protection."
          },
          parts: [
            {
              code: "3.2.2.3 (1)–(3)",
              title: {
                de: "Energieumsatz, exotherm und endotherm",
                en: "Energy change, exothermic and endothermic"
              },
              summary: {
                de: "Umwandlung gespeicherter Energie in Licht, Wärme und Schall; energetische Lage von Edukten und Produkten vergleichen.",
                en: "Conversion of stored energy into light, heat and sound; comparing the energy of reactants and products."
              },
              simulations: ["aktivierungsenergie"]
            },
            {
              code: "3.2.2.3 (4)",
              title: {
                de: "Elektrolyse einer Metallsalzlösung",
                en: "Electrolysis of a metal salt solution"
              },
              summary: {
                de: "Elektrolyse durchführen und als Prinzip eines elektrochemischen Energiespeichers deuten.",
                en: "Carrying out an electrolysis and interpreting it as the principle of an electrochemical energy store."
              },
              simulations: [
                "elektrolyse"
              ]
            },
            {
              code: "3.2.2.3 (5)–(6)",
              title: {
                de: "Aktivierungsenergie und Katalysator",
                en: "Activation energy and catalyst"
              },
              summary: {
                de: "Energiezufuhr zum Start einer Reaktion und Senkung der Aktivierungsenergie durch Katalysatoren.",
                en: "Energy input to start a reaction and lowering of the activation energy by catalysts."
              },
              simulations: [
                "aktivierungsenergie",
                "katalyse"
              ]
            },
            {
              code: "3.2.2.3 (7)–(9)",
              title: {
                de: "Brandschutz, Erdöl und Energieträger",
                en: "Fire protection, crude oil and fuels"
              },
              summary: {
                de: "Modellexperimente zur Brandbekämpfung, Erdöl als Roh- und Brennstoff, CO2-Bilanz und Reaktionsenergie von Wasserstoff, Methan und Benzin.",
                en: "Model experiments on fire fighting, crude oil as raw material and fuel, CO2 balance and reaction energy of hydrogen, methane and petrol."
              },
              simulations: [
                "verbrennung",
                "erdoel"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Das Fach Chemie beginnt in Klasse 8; der Plan gilt für die Klassen 8, 9 und 10 gemeinsam, ohne Aufteilung auf einzelne Jahrgänge. Unterbereiche fassen die nummerierten Standards (1), (2) … zusammen; ihre Überschriften sind eigene Formulierungen. Ältere Fassung (Bildungsplan 2016, G8); für die neuen G9-Jahrgänge gilt der Bildungsplan 2016 V3.0 (2026), der nicht geliefert wurde – Neufassung prüfen.",
        en: "Chemistry starts in grade 8; the curriculum covers grades 8, 9 and 10 together without assigning content to single grades. Sub-areas group the numbered standards (1), (2) …; their headings are our own wording. Older version (curriculum 2016, 8-year Gymnasium); the new 9-year cohorts follow curriculum 2016 V3.0 (2026), which was not provided – check the new version."
      }
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.bildungsplaene-bw.de",
      units: [
        {
          code: "3.3.1",
          title: {
            de: "Chemische Gleichgewichte (zweistündig)",
            en: "Chemical equilibria (two-hour course)"
          },
          summary: {
            de: "Dynamisches Gleichgewicht am Ester-Gleichgewicht, Massenwirkungsgesetz, Le Chatelier und Ammoniaksynthese sowie Brønsted-Säuren und pH-Wert.",
            en: "Dynamic equilibrium using the ester equilibrium, law of mass action, Le Chatelier and ammonia synthesis, plus Brønsted acids and pH."
          },
          parts: [
            {
              code: "3.3.1 (1)–(5)",
              title: {
                de: "Gleichgewichtseinstellung, MWG, Le Chatelier",
                en: "Establishing equilibrium, law of mass action, Le Chatelier"
              },
              summary: {
                de: "Umkehrbare Reaktion, Ester-Gleichgewicht, Modellexperiment, homogene Gleichgewichte mit dem MWG und Beeinflussung nach Le Chatelier.",
                en: "Reversible reactions, ester equilibrium, model experiment, homogeneous equilibria with the law of mass action and shifts according to Le Chatelier."
              },
              simulations: [
                "gleichgewicht",
                "veresterung"
              ]
            },
            {
              code: "3.3.1 (6)–(7)",
              title: {
                de: "Ammoniaksynthese",
                en: "Ammonia synthesis"
              },
              summary: {
                de: "Reaktionsbedingungen für hohe Ausbeute begründen und die Bedeutung von Haber und Bosch darstellen.",
                en: "Justifying reaction conditions for high yield and presenting the significance of Haber and Bosch."
              },
              simulations: [
                "haber-bosch"
              ]
            },
            {
              code: "3.3.1 (8)–(10)",
              title: {
                de: "Brønsted-Säuren und pH-Wert",
                en: "Brønsted acids and pH"
              },
              summary: {
                de: "Säure-Base-Reaktionen nach Brønsted, Definition des pH-Werts, Autoprotolyse und pH starker einprotoniger Säuren.",
                en: "Acid–base reactions according to Brønsted, definition of pH, autoionisation and pH of strong monoprotic acids."
              },
              simulations: [
                "ph-wert"
              ]
            }
          ]
        },
        {
          code: "3.3.2",
          title: {
            de: "Naturstoffe (zweistündig)",
            en: "Natural products (two-hour course)"
          },
          summary: {
            de: "Bau von Fetten, Monosacchariden und Aminosäuren, Verknüpfung zu Makromolekülen, Nachweise und Funktionen im Organismus.",
            en: "Structure of fats, monosaccharides and amino acids, linking into macromolecules, tests and functions in the body."
          },
          parts: [
            {
              code: "3.3.2 (1)–(3)",
              title: {
                de: "Fette, Monosaccharide, Aminosäuren und ihre Verknüpfung",
                en: "Fats, monosaccharides, amino acids and how they link"
              },
              summary: {
                de: "Fettsäuren und Glycerin, Chiralität, Fischer- und Haworth-Formeln, Di- und Polysaccharide sowie Peptide.",
                en: "Fatty acids and glycerol, chirality, Fischer and Haworth projections, di- and polysaccharides and peptides."
              },
              simulations: [
                "fette"
              ]
            },
            {
              code: "3.3.2 (4)–(6)",
              title: {
                de: "Nachweise und Funktionen der Biomoleküle",
                en: "Tests and functions of biomolecules"
              },
              summary: {
                de: "GOD-Test, Benedict-Probe, Biuret- und Ninhydrin-Reaktion; Zuordnung und Funktion von Fetten, Kohlenhydraten, Proteinen und Nukleinsäuren.",
                en: "GOD test, Benedict's test, biuret and ninhydrin reactions; classifying fats, carbohydrates, proteins and nucleic acids and their functions."
              },
              simulations: [
                "kohlenhydrate"
              ]
            }
          ]
        },
        {
          code: "3.3.3",
          title: {
            de: "Kunststoffe (zweistündig)",
            en: "Plastics (two-hour course)"
          },
          summary: {
            de: "Thermoplaste, Duromere und Elastomere, Polymerisation und Polykondensation, eigener Syntheseversuch und Verwertung von Kunststoffabfällen.",
            en: "Thermoplastics, thermosets and elastomers, polymerisation and polycondensation, own synthesis experiment and recovery of plastic waste."
          },
          parts: [
            {
              code: "3.3.3 (1)–(3)",
              title: {
                de: "Struktur, Eigenschaften und Synthese",
                en: "Structure, properties and synthesis"
              },
              summary: {
                de: "Kunststoffgruppen ihren Molekülstrukturen zuordnen, Syntheseprinzipien und Herstellung eines Kunststoffs im Versuch.",
                en: "Matching groups of plastics to molecular structures, synthesis principles and making a plastic in an experiment."
              },
              simulations: ["kunststoffe", "polymerisation", "polykondensation"]
            },
            {
              code: "3.3.3 (4)–(6)",
              title: {
                de: "Bewertung und Recycling",
                en: "Assessment and recycling"
              },
              summary: {
                de: "Massenkunststoffe beurteilen, moderne Entwicklungen beschreiben und Verwertungswege vergleichen.",
                en: "Assessing commodity plastics, describing modern developments and comparing recovery routes."
              },
              simulations: ["kunststoffe"]
            }
          ]
        },
        {
          code: "3.3.4",
          title: {
            de: "Elektrische Energie und Chemie (zweistündig)",
            en: "Electrical energy and chemistry (two-hour course)"
          },
          summary: {
            de: "Elektrolyse als erzwungene und galvanische Zelle als freiwillige Redoxreaktion, Daniell-Element, Batterie, Akku und Brennstoffzelle.",
            en: "Electrolysis as forced and galvanic cell as spontaneous redox reaction, Daniell cell, battery, rechargeable battery and fuel cell."
          },
          parts: [
            {
              code: "3.3.4 (1)–(3)",
              title: {
                de: "Elektrolyse und galvanische Zelle",
                en: "Electrolysis and galvanic cell"
              },
              summary: {
                de: "Elektrolysen als erzwungene Redoxreaktionen, Aufbau des Daniell-Elements und Elektrodenreaktionen.",
                en: "Electrolyses as forced redox reactions, set-up of the Daniell cell and electrode reactions."
              },
              simulations: [
                "galvanische-zelle",
                "elektrolyse",
                "faraday"
              ]
            },
            {
              code: "3.3.4 (4)–(5)",
              title: {
                de: "Batterie, Akkumulator, Brennstoffzelle",
                en: "Battery, rechargeable battery, fuel cell"
              },
              summary: {
                de: "Redoxreaktionen in Stromquellen beschreiben und die Brennstoffzelle für die Energieversorgung bewerten.",
                en: "Describing redox reactions in power sources and assessing the fuel cell for energy supply."
              },
              simulations: [
                "batterien-akkus",
                "brennstoffzelle"
              ]
            }
          ]
        },
        {
          code: "3.4.1",
          title: {
            de: "Chemische Energetik (vierstündig)",
            en: "Chemical energetics (four-hour course)"
          },
          summary: {
            de: "Systeme, Kalorimetrie, Reaktions- und Bildungsenthalpien mit dem Satz von Hess, Entropie und freie Enthalpie nach Gibbs-Helmholtz.",
            en: "Systems, calorimetry, enthalpies of reaction and formation with Hess's law, entropy and free enthalpy with the Gibbs–Helmholtz equation."
          },
          parts: [
            {
              code: "3.4.1 (1)–(3)",
              title: {
                de: "Systeme, Brennwert und Kalorimetrie",
                en: "Systems, calorific value and calorimetry"
              },
              summary: {
                de: "Offene, geschlossene und isolierte Systeme; Reaktionsenthalpie kalorimetrisch messen.",
                en: "Open, closed and isolated systems; measuring enthalpy of reaction by calorimetry."
              },
              simulations: [
                "kalorimetrie"
              ]
            },
            {
              code: "3.4.1 (4)",
              title: {
                de: "Satz von Hess",
                en: "Hess's law"
              },
              summary: {
                de: "Reaktionsenthalpien aus Bildungsenthalpien mit dem Energieerhaltungssatz berechnen.",
                en: "Calculating enthalpies of reaction from enthalpies of formation using conservation of energy."
              },
              simulations: [
                "hess"
              ]
            },
            {
              code: "3.4.1 (5)–(8)",
              title: {
                de: "Entropie und freie Enthalpie",
                en: "Entropy and free enthalpy"
              },
              summary: {
                de: "Entropie als Zahl der Realisierungsmöglichkeiten, Gibbs-Helmholtz-Rechnungen mit Temperatureinfluss, Grenzen (metastabile Zustände).",
                en: "Entropy as number of microstates, Gibbs–Helmholtz calculations including temperature, limits (metastable states)."
              },
              simulations: [
                "entropie",
                "freie-enthalpie"
              ]
            }
          ]
        },
        {
          code: "3.4.2",
          title: {
            de: "Chemisches Gleichgewicht (vierstündig)",
            en: "Chemical equilibrium (four-hour course)"
          },
          summary: {
            de: "Gleichgewicht über gleiche Geschwindigkeiten von Hin- und Rückreaktion, Gleichgewichtskonzentrationen messen, Kc berechnen, Le Chatelier und Ammoniaksynthese.",
            en: "Equilibrium as equal rates of forward and reverse reaction, measuring equilibrium concentrations, calculating Kc, Le Chatelier and ammonia synthesis."
          },
          parts: [
            {
              code: "3.4.2 (1)–(4)",
              title: {
                de: "Einstellung des Gleichgewichts",
                en: "Establishing equilibrium"
              },
              summary: {
                de: "Umkehrbarkeit, Angleichung der Reaktionsgeschwindigkeiten, Gleichgewichtskonzentrationen im Experiment und Modellexperiment.",
                en: "Reversibility, rates becoming equal, equilibrium concentrations in experiments and a model experiment."
              },
              simulations: ["gleichgewicht"]
            },
            {
              code: "3.4.2 (5)–(6)",
              title: {
                de: "Massenwirkungsgesetz und Le Chatelier",
                en: "Law of mass action and Le Chatelier"
              },
              summary: {
                de: "Berechnungen mit Kc und Gleichgewichtskonzentrationen; Konzentrations-, Druck- und Temperaturänderung.",
                en: "Calculations with Kc and equilibrium concentrations; changes of concentration, pressure and temperature."
              },
              simulations: [
                "gleichgewicht",
                "le-chatelier",
                // Entwurf
                "loeslichkeitsprodukt"
              ]
            },
            {
              code: "3.4.2 (7)–(8)",
              title: {
                de: "Ammoniaksynthese",
                en: "Ammonia synthesis"
              },
              summary: {
                de: "Reaktionsbedingungen für hohe Ausbeute diskutieren, Haber und Bosch und gesellschaftliche Bedeutung.",
                en: "Discussing reaction conditions for high yield, Haber and Bosch and social significance."
              },
              simulations: ["haber-bosch", "le-chatelier"]
            }
          ]
        },
        {
          code: "3.4.3",
          title: {
            de: "Säure-Base-Gleichgewichte (vierstündig)",
            en: "Acid–base equilibria (four-hour course)"
          },
          summary: {
            de: "Brønsted-Theorie, Ks und pKs, pH-Berechnung starker und schwacher Säuren und Basen, Titrationskurven, Indikatoren und Puffer.",
            en: "Brønsted theory, Ka and pKa, pH calculations for strong and weak acids and bases, titration curves, indicators and buffers."
          },
          parts: [
            {
              code: "3.4.3 (1)–(4)",
              title: {
                de: "Säure-Base-Gleichgewichte und Säurestärke",
                en: "Acid–base equilibria and acid strength"
              },
              summary: {
                de: "Korrespondierende Paare, Ampholyt Wasser, Ks aus dem MWG, Einteilung nach pKs und pKb.",
                en: "Conjugate pairs, water as amphoteric, Ka from the law of mass action, classification by pKa and pKb."
              },
              simulations: [
                "saeurestaerke"
              ]
            },
            {
              code: "3.4.3 (5)–(8)",
              title: {
                de: "pH-Wert und pH-Berechnung",
                en: "pH and pH calculation"
              },
              summary: {
                de: "Definition des pH-Werts, Autoprotolyse, pH starker Säuren und Hydroxid-Lösungen, Näherung für schwache Säuren und Basen.",
                en: "Definition of pH, autoionisation, pH of strong acids and hydroxide solutions, approximation for weak acids and bases."
              },
              simulations: [
                "ph-wert"
              ]
            },
            {
              code: "3.4.3 (9)–(10)",
              title: {
                de: "Titration und Titrationskurven",
                en: "Titration and titration curves"
              },
              summary: {
                de: "Konzentrationsbestimmung; Titration von Salzsäure und Essigsäure mit Natronlauge und Verlauf der Titrationskurve.",
                en: "Determining concentration; titrating hydrochloric and acetic acid with sodium hydroxide and the shape of the titration curve."
              },
              simulations: [
                "titration",
                "leitfaehigkeitstitration"
              ]
            },
            {
              code: "3.4.3 (11)–(13)",
              title: {
                de: "Indikatoren, Chromatografie, Puffer",
                en: "Indicators, chromatography, buffers"
              },
              summary: {
                de: "Indikatoren als Säure-Base-Paare, Dünnschichtchromatografie des Universalindikators, Wirkungsweise von Puffern.",
                en: "Indicators as acid–base pairs, thin-layer chromatography of universal indicator, how buffers work."
              },
              simulations: [
                "chromatografie",
                "puffer"
              ]
            }
          ]
        },
        {
          code: "3.4.4",
          title: {
            de: "Naturstoffe (vierstündig)",
            en: "Natural products (four-hour course)"
          },
          summary: {
            de: "Chiralität und Fischer-Projektion, Kohlenhydrate vom Monosaccharid bis zur Cellulose, Fette und Proteine mit Nachweisen und Strukturebenen.",
            en: "Chirality and Fischer projection, carbohydrates from monosaccharides to cellulose, fats and proteins with tests and structural levels."
          },
          parts: [
            {
              code: "3.4.4 (1)–(2)",
              title: {
                de: "Chiralität und Fischer-Projektion",
                en: "Chirality and Fischer projection"
              },
              summary: {
                de: "Asymmetrisches Kohlenstoffatom, D- und L-Form.",
                en: "Asymmetric carbon atom, D and L forms."
              },
              simulations: [
                "isomerie",
                "chiralitaet"
              ]
            },
            {
              code: "3.4.4 (3)–(9)",
              title: {
                de: "Kohlenhydrate",
                en: "Carbohydrates"
              },
              summary: {
                de: "Ringschluss als Halbacetal, Haworth-Formeln, reduzierende Wirkung, GOD-Test, Di- und Polysaccharide, Cyclodextrine, nachwachsende Rohstoffe.",
                en: "Ring closure as hemiacetal, Haworth formulae, reducing properties, GOD test, di- and polysaccharides, cyclodextrins, renewable raw materials."
              },
              simulations: ["kohlenhydrate"]
            },
            {
              code: "3.4.4 (10)–(12)",
              title: {
                de: "Fette",
                en: "Fats"
              },
              summary: {
                de: "Bau, Eigenschaften und Halogenaddition; Fette und Kohlenhydrate als Energieträger.",
                en: "Structure, properties and halogen addition; fats and carbohydrates as energy sources."
              },
              simulations: ["fette"]
            },
            {
              code: "3.4.4 (13)–(17)",
              title: {
                de: "Aminosäuren und Proteine",
                en: "Amino acids and proteins"
              },
              summary: {
                de: "L-α-Aminosäuren, Peptidbindung, Nachweise, Strukturebenen und Denaturierung im Versuch.",
                en: "L-α-amino acids, peptide bond, tests, structural levels and denaturation experiments."
              },
              simulations: [
                "proteine"
              ]
            }
          ]
        },
        {
          code: "3.4.5",
          title: {
            de: "Aromaten (vierstündig)",
            en: "Aromatic compounds (four-hour course)"
          },
          summary: {
            de: "Benzol, Gesundheitsgefährdung, delokalisiertes Elektronensystem und Mesomerie, Substitution statt Addition und wichtige Aromaten.",
            en: "Benzene, health hazards, delocalised electron system and resonance, substitution instead of addition and important aromatic compounds."
          },
          parts: [
            {
              code: "3.4.5 (1)–(2)",
              title: {
                de: "Benzol und Gesundheitsgefährdung",
                en: "Benzene and health hazards"
              },
              summary: {
                de: "Eigenschaften, Vorkommen und Verwendung von Benzol; Expositions-Risiko-Beziehung.",
                en: "Properties, occurrence and use of benzene; exposure–risk relationship."
              },
              simulations: ["benzol-mesomerie"]
            },
            {
              code: "3.4.5 (3)–(4)",
              title: {
                de: "Bindung im Benzol und weitere Aromaten",
                en: "Bonding in benzene and other aromatics"
              },
              summary: {
                de: "Kekulé, Mesomeriestabilisierung, Substitution statt Addition; Benzoesäure, Styrol, Terephthalsäure, Phenylalanin.",
                en: "Kekulé, resonance stabilisation, substitution instead of addition; benzoic acid, styrene, terephthalic acid, phenylalanine."
              },
              simulations: [
                "benzol-mesomerie",
                "aromatische-substitution"
              ]
            }
          ]
        },
        {
          code: "3.4.6",
          title: {
            de: "Kunststoffe (vierstündig)",
            en: "Plastics (four-hour course)"
          },
          summary: {
            de: "Struktur-Eigenschafts-Beziehungen, Polymerisation, Polykondensation und Polyaddition, Mechanismus der radikalischen Polymerisation, Verarbeitung und Recycling.",
            en: "Structure–property relationships, polymerisation, polycondensation and polyaddition, mechanism of radical polymerisation, processing and recycling."
          },
          parts: [
            {
              code: "3.4.6 (1)–(3)",
              title: {
                de: "Struktur, Eigenschaften und Synthesetypen",
                en: "Structure, properties and types of synthesis"
              },
              summary: {
                de: "Vernetzungsgrad, kristalline und amorphe Bereiche; Formeln von Monomeren und Polymeren wichtiger Kunststoffe.",
                en: "Degree of cross-linking, crystalline and amorphous regions; formulae of monomers and polymers of important plastics."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            },
            {
              code: "3.4.6 (4)–(5)",
              title: {
                de: "Radikalische Polymerisation und Syntheseversuche",
                en: "Radical polymerisation and synthesis experiments"
              },
              summary: {
                de: "Mechanismus mit Kettenstart, Kettenwachstum und Kettenabbruch; Polymerisat und Polykondensat im Versuch herstellen.",
                en: "Mechanism with initiation, propagation and termination; making a polymer and a polycondensate in experiments."
              },
              simulations: [
                "polymerisation"
              ]
            },
            {
              code: "3.4.6 (6)–(9)",
              title: {
                de: "Eigenschaften steuern, Verarbeitung, Verwertung",
                en: "Controlling properties, processing, recovery"
              },
              summary: {
                de: "Monomere und Weichmacher, Spritzgießen und Extrudieren, Recycling und nachwachsende Rohstoffe.",
                en: "Monomers and plasticisers, injection moulding and extrusion, recycling and renewable raw materials."
              },
              simulations: ["kunststoffe"]
            }
          ]
        },
        {
          code: "3.4.7",
          title: {
            de: "Elektrochemie (vierstündig)",
            en: "Electrochemistry (four-hour course)"
          },
          summary: {
            de: "Redoxpaare und Oxidationszahlen, galvanische Zelle und Elektrolyse, Standardpotenziale, Konzentrationsabhängigkeit, Überspannung, Akkus und Brennstoffzellen.",
            en: "Redox pairs and oxidation numbers, galvanic cell and electrolysis, standard potentials, concentration dependence, overpotential, rechargeable batteries and fuel cells."
          },
          parts: [
            {
              code: "3.4.7 (1)–(3)",
              title: {
                de: "Redoxreaktionen und Oxidationszahlen",
                en: "Redox reactions and oxidation numbers"
              },
              summary: {
                de: "Donator-Akzeptor-Prinzip, Metalle in Metallsalzlösungen vergleichen, Redoxgleichungen mit Oxidationszahlen.",
                en: "Donor–acceptor principle, comparing metals in metal salt solutions, redox equations with oxidation numbers."
              },
              simulations: [
                "oxidationszahlen",
                // Entwurf
                "redoxtitration"
              ]
            },
            {
              code: "3.4.7 (4)–(7)",
              title: {
                de: "Galvanische Zelle und Elektrolysezelle",
                en: "Galvanic cell and electrolytic cell"
              },
              summary: {
                de: "Daniell-Element, Zellspannung messen, Elektrodenvorgänge, Zersetzungsspannung und elektrochemische Doppelschicht.",
                en: "Daniell cell, measuring cell voltage, electrode processes, decomposition voltage and electrochemical double layer."
              },
              simulations: [
                "galvanische-zelle",
                "elektrolyse",
                "faraday"
              ]
            },
            {
              code: "3.4.7 (8)–(11)",
              title: {
                de: "Standardpotenziale, Konzentration und Überspannung",
                en: "Standard potentials, concentration and overpotential"
              },
              summary: {
                de: "Standard-Wasserstoff-Halbzelle, Vorhersagen mit Standardpotenzialen, Konzentrationsabhängigkeit der Zellspannung, Überspannung.",
                en: "Standard hydrogen half-cell, predictions with standard potentials, concentration dependence of cell voltage, overpotential."
              },
              simulations: [
                "spannungsreihe",
                "nernst"
              ]
            },
            {
              code: "3.4.7 (12)–(13)",
              title: {
                de: "Batterien, Akkumulatoren, Brennstoffzellen",
                en: "Batteries, accumulators, fuel cells"
              },
              summary: {
                de: "Energiespeicherung am Bleiakku und aktuelle Entwicklungen wie Brennstoffzellen.",
                en: "Energy storage in the lead–acid battery and current developments such as fuel cells."
              },
              simulations: [
                "batterien-akkus"
              ]
            }
          ]
        },
        {
          code: "3.4.8",
          title: {
            de: "Chemie in Wissenschaft, Forschung und Anwendung (vierstündig)",
            en: "Chemistry in science, research and application (four-hour course)"
          },
          summary: {
            de: "Orbitalmodell für Atome und einfache Moleküle sowie ein Forschungsgebiet wie Farbstoffe, Pharmazeutika, Nanomaterialien oder Komplexe.",
            en: "Orbital model for atoms and simple molecules and one research field such as dyes, pharmaceuticals, nanomaterials or complexes."
          },
          parts: [
            {
              code: "3.4.8 (1)",
              title: {
                de: "Orbitalmodell",
                en: "Orbital model"
              },
              summary: {
                de: "Energiezustände der Elektronen und Bindung in einfachen Molekülen mit dem Orbitalmodell.",
                en: "Electron energy states and bonding in simple molecules with the orbital model."
              },
              simulations: ["orbitalmodell",
                // Entwurf
                "atomspektren"
              ]
            },
            {
              code: "3.4.8 (2)",
              title: {
                de: "Anwendungsorientierte Forschung an einer Stoffgruppe",
                en: "Applied research on a group of substances"
              },
              summary: {
                de: "Eine Stoffgruppe wählen (z. B. Farbstoffe, Waschmittel, Pharmazeutika, Nanomaterialien, Komplexe, Silikone) und historisch und aktuell darstellen.",
                en: "Choosing a group of substances (e.g. dyes, detergents, pharmaceuticals, nanomaterials, complexes, silicones) and presenting it historically and today."
              },
              simulations: [
                "farbstoffe",
                "tenside",
                "komplexe",
                "arzneimittel",
                // Entwurf
                "nachhaltigkeit"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Kursstufe des G8 (Klassen 11/12). In diesem Eintrag stehen der zweistündige Kurs (3.3, grundlegend) und der vierstündige Kurs (3.4, erhöht); die Fassung steht jeweils in der Überschrift. Unterbereiche fassen nummerierte Standards zusammen (eigene Überschriften). Ältere Fassung; im G9 wird die Kursstufe zu den Klassen 12/13, die neue Fassung wurde nicht geliefert – Neufassung prüfen.",
        en: "Course phase of the 8-year Gymnasium (grades 11/12). This entry contains the two-hour course (3.3, basic level) and the four-hour course (3.4, advanced level); the course is named in each heading. Sub-areas group numbered standards (own headings). Older version; in the 9-year Gymnasium the course phase becomes grades 12/13, the new version was not provided – check the new version."
      }
    }
  ]
};
