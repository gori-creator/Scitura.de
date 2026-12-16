import type { StateCurriculum } from './types';

/**
 * Rheinland-Pfalz, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/rheinland-pfalz-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const rheinlandPfalzGymnasiumChemie: StateCurriculum = {
  id: "rheinland-pfalz-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "rheinland-pfalz-gymnasium",
    en: "rhineland-palatinate-gymnasium"
  },
  state: {
    de: "Rheinland-Pfalz",
    en: "Rhineland-Palatinate"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "Lehrplan",
  grades: [
    {
      grade: 7,
      toGrade: 9,
      sourceUrl: "https://bm.rlp.de/",
      units: [
        {
          code: "TF1",
          title: {
            de: "Themenfeld 1: Chemikers Vorstellungen von den Stoffen",
            en: "Topic field 1: how chemists think about substances"
          },
          summary: {
            de: "Stoffe und ihre Eigenschaften, Elemente und Verbindungen, chemische Reaktion als Stoffumwandlung und ein einfaches Atommodell.",
            en: "Substances and properties, elements and compounds, chemical reaction as change of substances and a simple atomic model."
          },
          parts: [
            {
              code: "TF1.1",
              title: {
                de: "Stoffe, Elemente und Verbindungen",
                en: "Substances, elements and compounds"
              },
              summary: {
                de: "Stoffeigenschaften untersuchen; Elemente und Verbindungen mit Symbolen und Formeln; Periodensystem als Ordnung.",
                en: "Investigating properties; elements and compounds with symbols and formulas; periodic table as an order."
              },
              simulations: [
                "stoffeigenschaften",
                "schalenmodell",
                "periodensystem",
                // Entwurf
                "aggregatzustaende",
                // Entwurf
                "naehrstoffe"
              ]
            },
            {
              code: "TF1.2",
              title: {
                de: "Chemische Reaktion und Verbrennung",
                en: "Chemical reaction and combustion"
              },
              summary: {
                de: "Edukte und Produkte, Verbrennung als Reaktion mit Sauerstoff.",
                en: "Reactants and products, combustion as reaction with oxygen."
              },
              simulations: [
                "chemische-reaktion",
                // Entwurf
                "luft",
                // Entwurf
                "zellatmung-fotosynthese"
              ]
            },
            {
              code: "TF1.3",
              title: {
                de: "Einfaches Atommodell und Massenerhaltung",
                en: "Simple atomic model and conservation of mass"
              },
              summary: {
                de: "Reaktionen als Umgruppierung von Atomen; Erhaltung der Masse.",
                en: "Reactions as rearrangement of atoms; conservation of mass."
              },
              simulations: [
                "massenerhaltung"
              ]
            }
          ]
        },
        {
          code: "TF2",
          title: {
            de: "Themenfeld 2: Von der Saline zum Kochsalz",
            en: "Topic field 2: from saltworks to table salt"
          },
          summary: {
            de: "Trennverfahren, Salze und Ionen, Ionenbindung und Ionengitter mit dem Kern-Hülle-Modell.",
            en: "Separation methods, salts and ions, ionic bonding and lattices with the nuclear model."
          },
          parts: [
            {
              code: "TF2.1",
              title: {
                de: "Gewinnung von Salz: Trennverfahren",
                en: "Obtaining salt: separation methods"
              },
              summary: {
                de: "Lösen, Filtrieren, Eindampfen und weitere Trennverfahren.",
                en: "Dissolving, filtering, evaporating and other separation methods."
              },
              simulations: [
                "trennverfahren",
                "kristalle"
              ]
            },
            {
              code: "TF2.2",
              title: {
                de: "Atombau: Kern-Hülle-Modell",
                en: "Atomic structure: nuclear model"
              },
              summary: {
                de: "Protonen, Neutronen, Elektronen; Oktettregel.",
                en: "Protons, neutrons, electrons; octet rule."
              },
              simulations: [
                "atombau",
                // Entwurf
                "radioaktivitaet"
              ]
            },
            {
              code: "TF2.3",
              title: {
                de: "Ionen, Ionenbindung und Ionengitter",
                en: "Ions, ionic bonding and lattices"
              },
              summary: {
                de: "Bildung von Ionen, Ionengitter, Eigenschaften von Salzen wie die Leitfähigkeit ihrer Schmelzen und Lösungen.",
                en: "Formation of ions, ionic lattices, properties of salts such as conductivity of melts and solutions."
              },
              simulations: [
                "ionenbindung"
              ]
            }
          ]
        },
        {
          code: "TF3",
          title: {
            de: "Themenfeld 3: Heizen und Antreiben",
            en: "Topic field 3: heating and propulsion"
          },
          summary: {
            de: "Wasserstoff und Methan als Energieträger, Verbrennung, Energieumsatz mit Energiediagrammen und Elektronenpaarbindung.",
            en: "Hydrogen and methane as fuels, combustion, energy change with energy diagrams and covalent bonding."
          },
          parts: [
            {
              code: "TF3.1",
              title: {
                de: "Verbrennung und Brandbekämpfung",
                en: "Combustion and fire fighting"
              },
              summary: {
                de: "Verbrennungsbedingungen und Brandbekämpfung; Brennwert.",
                en: "Conditions for combustion and fire fighting; calorific value."
              },
              simulations: [
                "verbrennung"
              ]
            },
            {
              code: "TF3.2",
              title: {
                de: "Energie bei Reaktionen",
                en: "Energy in reactions"
              },
              summary: {
                de: "Exotherm und endotherm, Aktivierungsenergie und Reaktionsenergie in Energiediagrammen.",
                en: "Exothermic and endothermic, activation energy and reaction energy in energy diagrams."
              },
              simulations: [
                "aktivierungsenergie"
              ]
            },
            {
              code: "TF3.3",
              title: {
                de: "Wasser: Analyse und Synthese",
                en: "Water: analysis and synthesis"
              },
              summary: {
                de: "Zerlegung und Bildung von Wasser; Reaktionsgleichung.",
                en: "Decomposition and formation of water; chemical equation."
              },
              simulations: [
                "wasser",
                // Entwurf
                "molares-volumen"
              ]
            },
            {
              code: "TF3.4",
              title: {
                de: "Elektronenpaarbindung und Molekül",
                en: "Covalent bond and molecule"
              },
              summary: {
                de: "Moleküle von Wasserstoff, Wasser und Methan mit Elektronenpaarbindungen.",
                en: "Molecules of hydrogen, water and methane with covalent bonds."
              },
              simulations: [
                "elektronenpaarbindung"
              ]
            }
          ]
        },
        {
          code: "TF4",
          title: {
            de: "Themenfeld 4: Vom Erz zum Metall",
            en: "Topic field 4: from ore to metal"
          },
          summary: {
            de: "Metallgewinnung aus Oxiden, Reaktionsgleichungen sowie Metallbindung und Metalleigenschaften.",
            en: "Extracting metals from oxides, chemical equations, metallic bonding and properties of metals."
          },
          parts: [
            {
              code: "TF4.1",
              title: {
                de: "Metallgewinnung",
                en: "Metal extraction"
              },
              summary: {
                de: "Metalloxide reduzieren; Reaktionsgleichungen aufstellen.",
                en: "Reducing metal oxides; writing equations."
              },
              simulations: [
                "reaktionsgleichung",
                "metallgewinnung"
              ]
            },
            {
              code: "TF4.2",
              title: {
                de: "Metallbindung und Metalleigenschaften",
                en: "Metallic bonding and properties"
              },
              summary: {
                de: "Metallgitter, Leitfähigkeit und Dichte.",
                en: "Metal lattice, conductivity and density."
              },
              simulations: [
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen",
                "metallbindung"
              ]
            }
          ]
        },
        {
          code: "TF5",
          title: {
            de: "Themenfeld 5: Sauber und schön",
            en: "Topic field 5: clean and beautiful"
          },
          summary: {
            de: "Wasser, Alkane und Alkanole als Lösungsmittel; Polarität und funktionelle Gruppe.",
            en: "Water, alkanes and alkanols as solvents; polarity and functional group."
          },
          parts: [
            {
              code: "TF5.1",
              title: {
                de: "Wasser als Lösungsmittel",
                en: "Water as solvent"
              },
              summary: {
                de: "Polare Bindung, Dipol, Wasserstoffbrücken.",
                en: "Polar bond, dipole, hydrogen bonds."
              },
              simulations: [
                "polaritaet",
                "loesen-diffusion"
              ]
            },
            {
              code: "TF5.2",
              title: {
                de: "Alkane und Alkanole",
                en: "Alkanes and alkanols"
              },
              summary: {
                de: "Homologe Reihe, funktionelle Gruppe; hydrophil und lipophil.",
                en: "Homologous series, functional group; hydrophilic and lipophilic."
              },
              simulations: [
                "zwischenmolekulare-kraefte",
                "alkane",
                "isomerie",
                "alkohole"
              ]
            }
          ]
        },
        {
          code: "TF6",
          title: {
            de: "Themenfeld 6: Säuren und Laugen",
            en: "Topic field 6: acids and alkalis"
          },
          summary: {
            de: "Saure und alkalische Lösungen, Indikatoren, pH-Wert, Neutralisation und Protonenübertragung.",
            en: "Acidic and alkaline solutions, indicators, pH, neutralisation and proton transfer."
          },
          parts: [
            {
              code: "TF6.1",
              title: {
                de: "Indikatoren und pH-Wert",
                en: "Indicators and pH"
              },
              summary: {
                de: "Saure, neutrale und alkalische Lösungen mit Indikatoren unterscheiden; Oxonium- und Hydroxid-Ionen.",
                en: "Distinguishing acidic, neutral and alkaline solutions with indicators; oxonium and hydroxide ions."
              },
              simulations: [
                "saeuren-laugen",
                "rotkohl"
              ]
            },
            {
              code: "TF6.2",
              title: {
                de: "Neutralisation und Protonenübertragung",
                en: "Neutralisation and proton transfer"
              },
              summary: {
                de: "Säure-Base-Reaktion als Donator-Akzeptor-Reaktion; Reaktionen mit Kalk und Metallen.",
                en: "Acid–base reaction as donor–acceptor reaction; reactions with limestone and metals."
              },
              simulations: [
                "neutralisation"
              ]
            }
          ]
        },
        {
          code: "TF7",
          title: {
            de: "Themenfeld 7: Schöne neue Kunststoffwelt",
            en: "Topic field 7: brave new world of plastics"
          },
          summary: {
            de: "Thermoplaste, Duroplaste und Elastomere, Makromoleküle und Polyreaktionen.",
            en: "Thermoplastics, thermosets and elastomers, macromolecules and polymerisation reactions."
          },
          parts: [
            {
              code: "TF7.1",
              title: {
                de: "Kunststoffklassen",
                en: "Classes of plastics"
              },
              summary: {
                de: "Eigenschaften von Thermoplasten, Duroplasten und Elastomeren aus dem Bau erklären.",
                en: "Explaining properties of thermoplastics, thermosets and elastomers from their structure."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            },
            {
              code: "TF7.2",
              title: {
                de: "Makromoleküle und Polyreaktion",
                en: "Macromolecules and polymerisation"
              },
              summary: {
                de: "Vom Monomer zum Makromolekül.",
                en: "From monomer to macromolecule."
              },
              simulations: ["polymerisation"]
            }
          ]
        },
        {
          code: "TF8",
          title: {
            de: "Themenfeld 8: Vom Reagenzglas zum Reaktor",
            en: "Topic field 8: from test tube to reactor"
          },
          summary: {
            de: "Technische Verfahren mit Ausbeute, Energiebilanz, Gegenstromprinzip und Katalysator.",
            en: "Industrial processes with yield, energy balance, countercurrent principle and catalyst."
          },
          parts: [
            {
              code: "TF8.1",
              title: {
                de: "Technische Verfahren",
                en: "Industrial processes"
              },
              summary: {
                de: "Ausbeute, Energiebilanz und Gegenstromprinzip.",
                en: "Yield, energy balance and countercurrent principle."
              },
              simulations: ["technische-verfahren",
                // Entwurf
                "kalk"
              ]
            },
            {
              code: "TF8.2",
              title: {
                de: "Katalysator und Aktivierungsenergie",
                en: "Catalyst and activation energy"
              },
              summary: {
                de: "Katalysatoren senken die Aktivierungsenergie.",
                en: "Catalysts lower the activation energy."
              },
              simulations: ["katalyse", "aktivierungsenergie"]
            },
            {
              code: "TF8.3",
              title: {
                de: "Betriebserkundung",
                en: "Company visit"
              },
              summary: {
                de: "Ein chemisches oder verfahrenstechnisches Unternehmen erkunden.",
                en: "Exploring a chemical or process company."
              },
              method: true
            }
          ]
        }
      ],
      note: {
        de: "Der Lehrplan legt keine Klassenstufen fest; die zwölf Themenfelder haben eine verbindliche Reihenfolge, je Themenfeld rechnet er mit etwa 15 Stunden. Im Kapitel „Zeitansätze“ heißt es, dass Schülerinnen und Schüler, die die Schule mit der Berufsreife nach Klasse 9 verlassen, die Themenfelder 9–12 „in der Regel so nicht kennen lernen“. Daraus folgt: Themenfelder 1–8 in den Klassen 7–9, Themenfelder 9–12 in Klasse 10.",
        en: "The curriculum names no grades; the twelve topic fields have a fixed order, with about 15 lessons each. The chapter on time allocation says that pupils who leave school after grade 9 “as a rule do not meet” topic fields 9–12 in this form. Hence: topic fields 1–8 in grades 7–9, topic fields 9–12 in grade 10."
      }
    },
    {
      grade: 10,
      sourceUrl: "https://bm.rlp.de/",
      units: [
        {
          code: "TF9",
          title: {
            de: "Themenfeld 9: Den Stoffen auf der Spur",
            en: "Topic field 9: tracking down substances"
          },
          summary: {
            de: "Analytische Verfahren am Beispiel der Wasseranalytik: Maßanalyse, Kolorimetrie und Chromatografie.",
            en: "Analytical methods in water analysis: titration, colorimetry and chromatography."
          },
          parts: [
            {
              code: "TF9.1",
              title: {
                de: "Maßanalyse und Konzentration",
                en: "Titration and concentration"
              },
              summary: {
                de: "Gehalte durch Titration bestimmen.",
                en: "Determining contents by titration."
              },
              simulations: [
                "konzentration"
              ]
            },
            {
              code: "TF9.2",
              title: {
                de: "Kolorimetrie und Nachweisgrenze",
                en: "Colorimetry and detection limit"
              },
              summary: {
                de: "Konzentrationen durch Farbvergleich abschätzen; Nachweisgrenze.",
                en: "Estimating concentrations by colour comparison; detection limit."
              },
              simulations: ["fotometrie"]
            },
            {
              code: "TF9.3",
              title: {
                de: "Chromatografie",
                en: "Chromatography"
              },
              summary: {
                de: "Gemische chromatografisch trennen und Stoffe identifizieren.",
                en: "Separating mixtures by chromatography and identifying substances."
              },
              simulations: [
                "chromatografie"
              ]
            }
          ]
        },
        {
          code: "TF10",
          title: {
            de: "Themenfeld 10: Gefährliche Stoffe",
            en: "Topic field 10: hazardous substances"
          },
          summary: {
            de: "Gefahrstoffe, ihre Kennzeichnung und Giftigkeit (LD50) sowie Explosivstoffe.",
            en: "Hazardous substances, labelling and toxicity (LD50), and explosives."
          },
          simulations: [
            "gefahrstoffe"
          ]
        },
        {
          code: "TF11",
          title: {
            de: "Themenfeld 11: Stoffe im Fokus von Umwelt und Klima",
            en: "Topic field 11: substances, environment and climate"
          },
          summary: {
            de: "Kohlenstoffkreislauf, Treibhauseffekt sowie fossile und regenerative Energieträger.",
            en: "Carbon cycle, greenhouse effect and fossil and renewable energy carriers."
          },
          simulations: [
            "kohlenstoffkreislauf",
            "erdoel"
          ]
        },
        {
          code: "TF12",
          title: {
            de: "Themenfeld 12: Mobile Energieträger",
            en: "Topic field 12: mobile energy sources"
          },
          summary: {
            de: "Galvanisches Element, Redoxreihe, Oxidation und Reduktion als Elektronenübertragung, Batterie und Akkumulator ohne vertiefte Elektrodenprozesse.",
            en: "Galvanic cell, redox series, oxidation and reduction as electron transfer, battery and accumulator without detailed electrode processes."
          },
          parts: [
            {
              code: "TF12.1",
              title: {
                de: "Redoxreaktion als Elektronenübertragung",
                en: "Redox as electron transfer"
              },
              summary: {
                de: "Oxidation und Reduktion als Elektronenabgabe und -aufnahme; Redoxreihe der Metalle.",
                en: "Oxidation and reduction as loss and gain of electrons; redox series of metals."
              },
              simulations: ["redox-elektronen", "redoxreihe"]
            },
            {
              code: "TF12.2",
              title: {
                de: "Galvanisches Element, Batterie und Akku",
                en: "Galvanic cell, battery and accumulator"
              },
              summary: {
                de: "Aufbau und Funktion im Überblick.",
                en: "Structure and function in overview."
              },
              simulations: [
                "galvanische-zelle",
                "batterien-akkus"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Der Lehrplan legt keine Klassenstufen fest; die zwölf Themenfelder haben eine verbindliche Reihenfolge, je Themenfeld rechnet er mit etwa 15 Stunden. Im Kapitel „Zeitansätze“ heißt es, dass Schülerinnen und Schüler, die die Schule mit der Berufsreife nach Klasse 9 verlassen, die Themenfelder 9–12 „in der Regel so nicht kennen lernen“. Daraus folgt: Themenfelder 1–8 in den Klassen 7–9, Themenfelder 9–12 in Klasse 10.",
        en: "The curriculum names no grades; the twelve topic fields have a fixed order, with about 15 lessons each. The chapter on time allocation says that pupils who leave school after grade 9 “as a rule do not meet” topic fields 9–12 in this form. Hence: topic fields 1–8 in grades 7–9, topic fields 9–12 in grade 10."
      }
    },
    {
      grade: 11,
      toGrade: 13,
      sourceUrl: "https://bm.rlp.de/",
      units: [
        {
          code: "IP",
          title: {
            de: "Integrationsphase",
            en: "Integration phase"
          },
          summary: {
            de: "Aufbau der Materie, chemische Bindungen, Struktur und Eigenschaften sowie Stöchiometrie wiederholen und erweitern.",
            en: "Revising and extending the structure of matter, bonding, structure–property relations and stoichiometry."
          },
          parts: [
            {
              code: "IP.1",
              title: {
                de: "Aufbau der Materie und Bindungen",
                en: "Structure of matter and bonding"
              },
              summary: {
                de: "Atombau, Ionen-, Elektronenpaar- und Metallbindung.",
                en: "Atomic structure, ionic, covalent and metallic bonding."
              },
              simulations: ["periodensystem", "molekuelgeometrie",
                "atomspektren"
              ]
            },
            {
              code: "IP.2",
              title: {
                de: "Wechselwirkungen und Eigenschaften",
                en: "Interactions and properties"
              },
              summary: {
                de: "Zwischenmolekulare Wechselwirkungen und ihre Folgen für Schmelz- und Siedetemperatur und Löslichkeit.",
                en: "Intermolecular interactions and their effect on melting and boiling points and solubility."
              },
              simulations: ["zwischenmolekulare-kraefte"]
            },
            {
              code: "IP.3",
              title: {
                de: "Reaktionsgleichungen und chemisches Rechnen",
                en: "Equations and chemical calculations"
              },
              summary: {
                de: "Gleichungen auf Stoff-, Teilchen- und Formelebene; Grundlagen der Stöchiometrie, die in allen Bausteinen angewandt werden.",
                en: "Equations at substance, particle and formula level; basics of stoichiometry used throughout."
              },
              simulations: [
                "stoffmenge"
              ]
            }
          ]
        },
        {
          code: "RB1",
          title: {
            de: "Analytik",
            en: "Analytics"
          },
          summary: {
            de: "Chromatografie, Maßanalyse, Massenspektrometrie, nasschemische Analyse und Spektroskopie.",
            en: "Chromatography, titration, mass spectrometry, wet-chemical analysis and spectroscopy."
          },
          parts: [
            {
              code: "RB1.1 (LK)",
              title: {
                de: "Chromatografie (LK Pflicht)",
                en: "Chromatography (advanced, compulsory)"
              },
              summary: {
                de: "Chromatografische Trennung und Retentionsfaktor.",
                en: "Chromatographic separation and retention factor."
              },
              simulations: [
                "chromatografie"
              ]
            },
            {
              code: "RB1.2",
              title: {
                de: "Maßanalyse",
                en: "Titration"
              },
              summary: {
                de: "GK: Säure-Base-Titration einprotoniger Säuren mit Indikator; LK zusätzlich mehrprotonige Säuren, Titrationskurven berechnen, pH-Elektrode und Redoxtitration.",
                en: "Basic: acid–base titration of monoprotic acids with indicator; advanced also polyprotic acids, calculated titration curves, pH electrode and redox titration."
              },
              simulations: [
                "titration",
                "redoxtitration",
                "leitfaehigkeitstitration"
              ]
            },
            {
              code: "RB1.3 (W)",
              title: {
                de: "Massenspektrometrie (LK Wahl)",
                en: "Mass spectrometry (advanced, elective)"
              },
              summary: {
                de: "Prinzip und Auswertung von Massenspektren.",
                en: "Principle and interpretation of mass spectra."
              },
              simulations: ["massenspektrometrie"]
            },
            {
              code: "RB1.4",
              title: {
                de: "Nasschemische Analyse",
                en: "Wet-chemical analysis"
              },
              summary: {
                de: "Nachweise von Ionen und funktionellen Gruppen.",
                en: "Tests for ions and functional groups."
              },
              simulations: [
                "nachweise"
              ]
            },
            {
              code: "RB1.5 (W)",
              title: {
                de: "Spektroskopie (Wahl)",
                en: "Spectroscopy (elective)"
              },
              summary: {
                de: "Grundlagen; Fotometrie (UV/VIS-Spektroskopie).",
                en: "Basics; photometry (UV/VIS spectroscopy)."
              },
              simulations: [
                "fotometrie"
              ]
            }
          ]
        },
        {
          code: "RB2 (W)",
          title: {
            de: "Arzneimittel (Wahl)",
            en: "Pharmaceuticals (elective)"
          },
          summary: {
            de: "Grundlagen der Arzneimittelkunde, Pharmakokinetik und Arzneimittelforschung.",
            en: "Basics of pharmaceuticals, pharmacokinetics and drug research."
          },
          simulations: [
            "arzneimittel"
          ]
        },
        {
          code: "RB3",
          title: {
            de: "Carbonylverbindungen",
            en: "Carbonyl compounds"
          },
          summary: {
            de: "Alkanale, Alkanone, Carbonsäuren und Ester.",
            en: "Alkanals, alkanones, carboxylic acids and esters."
          },
          parts: [
            {
              code: "RB3.1",
              title: {
                de: "Alkanale und Alkanone",
                en: "Alkanals and alkanones"
              },
              summary: {
                de: "Struktur und Nachweise mit Fehling-, Tollens- und Benedict-Probe.",
                en: "Structure and tests with Fehling, Tollens and Benedict."
              },
              simulations: [
                "nachweise",
                "oxidation-alkohole"
              ]
            },
            {
              code: "RB3.2",
              title: {
                de: "Carbonsäuren",
                en: "Carboxylic acids"
              },
              summary: {
                de: "Struktur, Eigenschaften und Säurestärke.",
                en: "Structure, properties and acid strength."
              },
              simulations: ["carbonsaeuren", "saeurestaerke"]
            },
            {
              code: "RB3.3",
              title: {
                de: "Esterbildung",
                en: "Ester formation"
              },
              summary: {
                de: "GK: Veresterung und Hydrolyse; LK zusätzlich Mechanismus als nukleophile Substitution (Addition–Eliminierung), saure und alkalische Esterhydrolyse.",
                en: "Basic: esterification and hydrolysis; advanced also the mechanism as nucleophilic substitution (addition–elimination), acidic and alkaline hydrolysis."
              },
              simulations: [
                "carbonsaeuren",
                "veresterung"
              ]
            }
          ]
        },
        {
          code: "RB4",
          title: {
            de: "Elektronenübertragungsreaktionen",
            en: "Electron-transfer reactions"
          },
          summary: {
            de: "Redoxreaktionen, galvanische Zellen, Elektrolyse, Energiespeicherung und Korrosion.",
            en: "Redox reactions, galvanic cells, electrolysis, energy storage and corrosion."
          },
          parts: [
            {
              code: "RB4.1",
              title: {
                de: "Redoxreaktionen und Oxidationszahlen",
                en: "Redox reactions and oxidation numbers"
              },
              summary: {
                de: "Oxidationszahlen und Redoxgleichungen; LK zusätzlich Disproportionierung und Redoxtitration.",
                en: "Oxidation numbers and redox equations; advanced also disproportionation and redox titration."
              },
              simulations: [
                "oxidationszahlen"
              ]
            },
            {
              code: "RB4.2",
              title: {
                de: "Galvanische Zellen",
                en: "Galvanic cells"
              },
              summary: {
                de: "Elektrochemische Doppelschicht, Standardwasserstoffhalbzelle, Spannungsreihe und Zellspannung; LK zusätzlich Konzentrationszellen und Nernst-Gleichung mit pH-Abhängigkeit.",
                en: "Electrochemical double layer, standard hydrogen electrode, electrochemical series and cell voltage; advanced also concentration cells and the Nernst equation including pH."
              },
              simulations: [
                "galvanische-zelle",
                "spannungsreihe",
                "nernst"
              ]
            },
            {
              code: "RB4.3",
              title: {
                de: "Elektrolysezellen",
                en: "Electrolytic cells"
              },
              summary: {
                de: "Elektrolyse; LK zusätzlich Faraday-Gesetze, Zersetzungsspannung und Überspannung.",
                en: "Electrolysis; advanced also Faraday's laws, decomposition voltage and overpotential."
              },
              simulations: [
                "elektrolyse",
                "faraday"
              ]
            },
            {
              code: "RB4.4",
              title: {
                de: "Chemische Energiespeicherung",
                en: "Chemical energy storage"
              },
              summary: {
                de: "Primär- und Sekundärelemente und Brennstoffzelle.",
                en: "Primary and secondary cells and fuel cell."
              },
              simulations: [
                "batterien-akkus",
                "brennstoffzelle"
              ]
            },
            {
              code: "RB4.5",
              title: {
                de: "Korrosion",
                en: "Corrosion"
              },
              summary: {
                de: "Korrosion und Korrosionsschutz.",
                en: "Corrosion and corrosion protection."
              },
              simulations: [
                "korrosion"
              ]
            },
            {
              code: "RB4.6 (W)",
              title: {
                de: "Solarzellen oder Leuchtmittel (Wahl)",
                en: "Solar cells or light sources (elective)"
              },
              summary: {
                de: "Leiter, Halbleiter und Isolator; Schwerpunkt Solarzellen oder Leuchtmittel.",
                en: "Conductors, semiconductors and insulators; focus on solar cells or light sources."
              },
              simulations: [
                "halbleiter-solarzelle",
                "leuchtmittel"
              ]
            }
          ]
        },
        {
          code: "RB5",
          title: {
            de: "Energetik",
            en: "Energetics"
          },
          summary: {
            de: "Energie und Enthalpie; im Leistungskurs zusätzlich Entropie und freie Enthalpie.",
            en: "Energy and enthalpy; in the advanced course also entropy and free enthalpy."
          },
          parts: [
            {
              code: "RB5.1",
              title: {
                de: "Energie",
                en: "Energy"
              },
              summary: {
                de: "Systeme und erster Hauptsatz.",
                en: "Systems and first law."
              },
              simulations: ["kalorimetrie", "hess"]
            },
            {
              code: "RB5.2",
              title: {
                de: "Enthalpie (LK: und Entropie)",
                en: "Enthalpy (advanced: and entropy)"
              },
              summary: {
                de: "Reaktionsenthalpie, Kalorimetrie, Bindungs- und Bildungsenthalpien, Satz von Hess; LK zusätzlich zweiter Hauptsatz, Entropieberechnung, freie Enthalpie mit Gibbs-Helmholtz, exergon und endergon.",
                en: "Reaction enthalpy, calorimetry, bond and formation enthalpies, Hess's law; advanced also second law, entropy calculations, free enthalpy with Gibbs–Helmholtz, exergonic and endergonic."
              },
              simulations: [
                "kalorimetrie",
                "hess",
                "entropie",
                "freie-enthalpie"
              ]
            }
          ]
        },
        {
          code: "RB6 (W)",
          title: {
            de: "Farbmittel (GK Wahl, LK Wahlpflicht 6.1–6.3)",
            en: "Colourants (basic elective; advanced elective-compulsory 6.1–6.3)"
          },
          summary: {
            de: "Farbigkeit, organische Farbmittelklassen, ihr Einsatz und ihre Geschichte.",
            en: "Colour, classes of organic colourants, their use and history."
          },
          parts: [
            {
              code: "RB6 (W).1",
              title: {
                de: "Grundlagen von Farbigkeit",
                en: "Basics of colour"
              },
              summary: {
                de: "Elektromagnetische Strahlung, Farbmischung, Chromophor; LK zusätzlich auxochrome Gruppen.",
                en: "Electromagnetic radiation, colour mixing, chromophore; advanced also auxochromes."
              },
              simulations: [
                "farbstoffe"
              ]
            },
            {
              code: "RB6 (W).2",
              title: {
                de: "Organische Farbmittelklassen",
                en: "Classes of organic colourants"
              },
              summary: {
                de: "Ausgewählte Klassen; LK zusätzlich Azofarbstoffe mit dem Mechanismus ihrer Synthese.",
                en: "Selected classes; advanced also azo dyes with the mechanism of their synthesis."
              },
              simulations: ["farbstoffe"]
            },
            {
              code: "RB6 (W).3",
              title: {
                de: "Einsatz organischer Farbmittel",
                en: "Use of organic colourants"
              },
              summary: {
                de: "Färben von Textilien und weitere Verwendungen; ökologische und gesundheitliche Aspekte.",
                en: "Dyeing textiles and further uses; ecological and health aspects."
              },
              simulations: ["farbstoffe"]
            },
            {
              code: "RB6 (W).4",
              title: {
                de: "Geschichte und weitere Aspekte (Wahl)",
                en: "History and further aspects (elective)"
              },
              summary: {
                de: "Vorindustrielle Farbmittel, Kohlenteer und Anilin (6.4–6.5).",
                en: "Pre-industrial colourants, coal tar and aniline (6.4–6.5)."
              },
              simulations: ["farbstoffe"]
            }
          ]
        },
        {
          code: "RB7",
          title: {
            de: "Gleichgewicht und Kinetik",
            en: "Equilibrium and kinetics"
          },
          summary: {
            de: "Chemisches Gleichgewicht, Reaktionsgeschwindigkeit, Massenwirkungsgesetz, Löslichkeit und technische Verfahren.",
            en: "Chemical equilibrium, reaction rate, law of mass action, solubility and industrial processes."
          },
          parts: [
            {
              code: "RB7.1",
              title: {
                de: "Chemisches Gleichgewicht",
                en: "Chemical equilibrium"
              },
              summary: {
                de: "Dynamisches Gleichgewicht und Prinzip von Le Chatelier.",
                en: "Dynamic equilibrium and Le Chatelier's principle."
              },
              simulations: [
                "gleichgewicht",
                "le-chatelier"
              ]
            },
            {
              code: "RB7.2",
              title: {
                de: "Reaktionsgeschwindigkeit",
                en: "Reaction rate"
              },
              summary: {
                de: "RGT-Regel, homogene und heterogene Katalyse, Stoßtheorie, Geschwindigkeitsgesetz, kinetische Deutung des Gleichgewichts; LK zusätzlich c-t-Diagramme und Boltzmann-Verteilung.",
                en: "Rule of thumb for temperature, homogeneous and heterogeneous catalysis, collision theory, rate law, kinetic view of equilibrium; advanced also c–t diagrams and Boltzmann distribution."
              },
              simulations: [
                "reaktionsgeschwindigkeit",
                "katalyse"
              ]
            },
            {
              code: "RB7.3",
              title: {
                de: "Massenwirkungsgesetz",
                en: "Law of mass action"
              },
              summary: {
                de: "Kc als Verhältnis der Geschwindigkeitskonstanten; Gleichgewichtsrechnungen.",
                en: "Kc as ratio of rate constants; equilibrium calculations."
              },
              simulations: [
                "reaktionsgeschwindigkeit",
                "gleichgewicht"
              ]
            },
            {
              code: "RB7.4 (LK)",
              title: {
                de: "Löslichkeit (LK Pflicht)",
                en: "Solubility (advanced, compulsory)"
              },
              summary: {
                de: "Löslichkeitsprodukt KL und pKL.",
                en: "Solubility product KL and pKL."
              },
              simulations: [
                "loeslichkeitsprodukt"
              ]
            },
            {
              code: "RB7.5",
              title: {
                de: "Angewandte Verfahren",
                en: "Applied processes"
              },
              summary: {
                de: "Haber-Bosch-Verfahren sowie Kontakt- oder Ostwald-Verfahren nach Auswahl.",
                en: "Haber–Bosch process and contact or Ostwald process by choice."
              },
              simulations: [
                "haber-bosch"
              ]
            }
          ]
        },
        {
          code: "RB8",
          title: {
            de: "(Halogen-)Kohlenwasserstoffe",
            en: "(Halogenated) hydrocarbons"
          },
          summary: {
            de: "Alkane, Alkene und Alkine mit Reaktionsmechanismen; Aromaten, fossile Energieträger, Halogenkohlenwasserstoffe und Orbitalmodell als Wahl.",
            en: "Alkanes, alkenes and alkynes with reaction mechanisms; aromatics, fossil fuels, halogenated hydrocarbons and orbital model as electives."
          },
          parts: [
            {
              code: "RB8.1",
              title: {
                de: "Alkane",
                en: "Alkanes"
              },
              summary: {
                de: "Mechanismus der radikalischen Substitution; LK zusätzlich Konformation, Regioselektivität und induktiver Effekt.",
                en: "Mechanism of radical substitution; advanced also conformation, regioselectivity and inductive effect."
              },
              simulations: [
                "alkane",
                "isomerie",
                "radikalische-substitution"
              ]
            },
            {
              code: "RB8.2",
              title: {
                de: "Alkene und Alkine",
                en: "Alkenes and alkynes"
              },
              summary: {
                de: "Bromnachweis, Mechanismus der elektrophilen Addition, cis-trans-Isomerie; LK zusätzlich Chiralität mit R/S, Addition von Halogenwasserstoffen (Markownikow) und Wasser, Mechanismus der Eliminierung.",
                en: "Bromine test, mechanism of electrophilic addition, cis–trans isomerism; advanced also chirality with R/S, addition of hydrogen halides (Markovnikov) and water, elimination mechanism."
              },
              simulations: [
                "nachweise",
                "alkene-alkine",
                "elektrophile-addition",
                "eliminierung",
                "isomerie",
                "chiralitaet"
              ]
            },
            {
              code: "RB8.3",
              title: {
                de: "Aromaten I (GK Wahl, LK Pflicht)",
                en: "Aromatics I (basic elective, advanced compulsory)"
              },
              summary: {
                de: "Benzol, Mesomerie und elektrophile aromatische Substitution.",
                en: "Benzene, mesomerism and electrophilic aromatic substitution."
              },
              simulations: [
                "benzol-mesomerie",
                "aromatische-substitution"
              ]
            },
            {
              code: "RB8.4 (W)",
              title: {
                de: "Aromaten II (LK Wahl)",
                en: "Aromatics II (advanced, elective)"
              },
              summary: {
                de: "Weiterführende Aromatenchemie.",
                en: "Further aromatic chemistry."
              },
              simulations: [
                "benzol-mesomerie"
              ]
            },
            {
              code: "RB8.5 (W)",
              title: {
                de: "Fossile Energieträger (Wahl)",
                en: "Fossil fuels (elective)"
              },
              summary: {
                de: "Erdöl, Erdgas und Kohle als Rohstoffe und Energieträger.",
                en: "Crude oil, natural gas and coal as raw materials and fuels."
              },
              simulations: [
                "erdoel"
              ]
            },
            {
              code: "RB8.6 (W)",
              title: {
                de: "Halogenkohlenwasserstoffe (LK Wahl)",
                en: "Halogenated hydrocarbons (advanced, elective)"
              },
              summary: {
                de: "Mechanismus der nukleophilen Substitution an Halogenalkanen.",
                en: "Mechanism of nucleophilic substitution at haloalkanes."
              },
              simulations: [
                "nukleophile-substitution"
              ]
            },
            {
              code: "RB8.7 (W)",
              title: {
                de: "Orbitalmodell (LK Wahl)",
                en: "Orbital model (advanced, elective)"
              },
              summary: {
                de: "Orbitale und Hybridisierung.",
                en: "Orbitals and hybridisation."
              },
              simulations: ["orbitalmodell"]
            }
          ]
        },
        {
          code: "RB9 (LK)",
          title: {
            de: "Komplexchemie (LK)",
            en: "Complex chemistry (advanced)"
          },
          summary: {
            de: "Aufbau, Benennung und Eigenschaften von Komplexen; Teil II als Wahl.",
            en: "Structure, naming and properties of complexes; part II elective."
          },
          parts: [
            {
              code: "RB9 (LK).1",
              title: {
                de: "Komplexchemie I (LK Pflicht)",
                en: "Complex chemistry I (advanced, compulsory)"
              },
              summary: {
                de: "Zentralteilchen, Liganden und koordinative Bindung.",
                en: "Central particle, ligands and coordinate bond."
              },
              simulations: ["komplexe"]
            },
            {
              code: "RB9 (LK).2",
              title: {
                de: "Komplexchemie II (LK Wahl)",
                en: "Complex chemistry II (advanced, elective)"
              },
              summary: {
                de: "Weiterführende Komplexchemie.",
                en: "Further complex chemistry."
              },
              simulations: ["komplexe"]
            }
          ]
        },
        {
          code: "RB10 (WP)",
          title: {
            de: "Lipide (Wahlpflicht)",
            en: "Lipids (elective-compulsory)"
          },
          summary: {
            de: "Mono-, Di- und Triester mit Struktur, Eigenschaften, Vorkommen und Verwendung.",
            en: "Mono-, di- and triesters: structure, properties, occurrence and use."
          },
          simulations: [
            "fette"
          ]
        },
        {
          code: "RB11 (WP)",
          title: {
            de: "Makromoleküle I – Kohlenhydrate (Wahlpflicht)",
            en: "Macromolecules I – carbohydrates (elective-compulsory)"
          },
          summary: {
            de: "Monosaccharide, Di- und Polysaccharide; LK zusätzlich Mechanismen der nukleophilen Addition (Halbacetale) und Substitution (Vollacetale).",
            en: "Monosaccharides, di- and polysaccharides; advanced also mechanisms of nucleophilic addition (hemiacetals) and substitution (acetals)."
          },
          simulations: [
            "kohlenhydrate"
          ]
        },
        {
          code: "RB12 (WP)",
          title: {
            de: "Makromoleküle II – Proteine (Wahlpflicht)",
            en: "Macromolecules II – proteins (elective-compulsory)"
          },
          summary: {
            de: "Aminosäuren, Peptidbindung, Proteinstruktur, Denaturierung und Nachweise; LK zusätzlich Zwitterion, isoelektrischer Punkt und Mesomerie der Peptidbindung.",
            en: "Amino acids, peptide bond, protein structure, denaturation and tests; advanced also zwitterion, isoelectric point and mesomerism of the peptide bond."
          },
          simulations: [
            "proteine"
          ]
        },
        {
          code: "RB13",
          title: {
            de: "Makromoleküle III – Kunststoffe",
            en: "Macromolecules III – plastics"
          },
          summary: {
            de: "Synthese, Struktur und Eigenschaften, Spezialkunststoffe und ökologisch-ökonomische Betrachtung.",
            en: "Synthesis, structure and properties, special plastics and ecological–economic aspects."
          },
          parts: [
            {
              code: "RB13.1",
              title: {
                de: "Syntheseverfahren",
                en: "Synthesis methods"
              },
              summary: {
                de: "Mechanismus der radikalischen Polymerisation, Polykondensation; LK-Additum: Mechanismus der Polyester- und Polyamidbildung.",
                en: "Mechanism of radical polymerisation, polycondensation; advanced add-on: mechanism of polyester and polyamide formation."
              },
              simulations: [
                "polymerisation",
                "kunststoffe",
                "polykondensation"
              ]
            },
            {
              code: "RB13.2",
              title: {
                de: "Struktur und Eigenschaften",
                en: "Structure and properties"
              },
              summary: {
                de: "Thermoplaste, Duroplaste und Elastomere.",
                en: "Thermoplastics, thermosets and elastomers."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            },
            {
              code: "RB13.3 (W)",
              title: {
                de: "Spezialkunststoffe (Wahl)",
                en: "Special plastics (elective)"
              },
              summary: {
                de: "Ausgewählte Kunststoffe mit besonderen Eigenschaften.",
                en: "Selected plastics with special properties."
              },
              simulations: ["kunststoffe"]
            },
            {
              code: "RB13.4",
              title: {
                de: "Ökologisch-ökonomische Betrachtungen",
                en: "Ecological and economic aspects"
              },
              summary: {
                de: "Müll, Recyclingarten, Biokunststoffe, Additive, Mikro- und Nanoplastik.",
                en: "Waste, types of recycling, bioplastics, additives, micro- and nanoplastics."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation",
                // Entwurf
                "nachhaltigkeit"
              ]
            }
          ]
        },
        {
          code: "RB14",
          title: {
            de: "Moderne Werkstoffe (GK Wahl, LK Pflicht 14.1–14.3)",
            en: "Modern materials (basic elective, advanced compulsory 14.1–14.3)"
          },
          summary: {
            de: "Nanomaterialien: Struktur, Eigenschaften, Anwendungen, Chancen und Risiken; weitere innovative Materialien als Wahl.",
            en: "Nanomaterials: structure, properties, applications, opportunities and risks; further innovative materials as elective."
          },
          parts: [
            {
              code: "RB14.1",
              title: {
                de: "Struktur und Eigenschaften von Nanomaterialien",
                en: "Structure and properties of nanomaterials"
              },
              summary: {
                de: "Definition, natürliche Vorkommen, Nanostrukturen und ihre Eigenschaften wie der Lotus-Effekt.",
                en: "Definition, natural occurrence, nanostructures and properties such as the lotus effect."
              },
              simulations: ["nanomaterialien"]
            },
            {
              code: "RB14.2",
              title: {
                de: "Anwendungen von Nanomaterialien",
                en: "Applications of nanomaterials"
              },
              summary: {
                de: "Mindestens zwei Anwendungen.",
                en: "At least two applications."
              },
              simulations: ["nanomaterialien"]
            },
            {
              code: "RB14.3",
              title: {
                de: "Potenziale und Risiken",
                en: "Potential and risks"
              },
              summary: {
                de: "Persistenz, Bioakkumulation, Freisetzung und Umweltbelastung.",
                en: "Persistence, bioaccumulation, release and environmental impact."
              },
              simulations: ["nanomaterialien"]
            },
            {
              code: "RB14.4 (W)",
              title: {
                de: "Weitere innovative Materialien (Wahl)",
                en: "Further innovative materials (elective)"
              },
              summary: {
                de: "Moderne, zukunftsträchtige Materialien nach Wahl.",
                en: "Modern, promising materials by choice."
              },
              simulations: ["nanomaterialien"]
            }
          ]
        },
        {
          code: "RB15",
          title: {
            de: "Protonenübertragungsreaktionen",
            en: "Proton-transfer reactions"
          },
          summary: {
            de: "Säure-Base-Theorie nach Brønsted, pH-Berechnungen, Indikatoren und Puffer.",
            en: "Brønsted acid–base theory, pH calculations, indicators and buffers."
          },
          parts: [
            {
              code: "RB15.1",
              title: {
                de: "Säure-Base-Theorie nach Brønsted",
                en: "Brønsted theory"
              },
              summary: {
                de: "Protolyse, Autoprotolyse des Wassers und Ionenprodukt Kw.",
                en: "Protolysis, autoprotolysis of water and ion product Kw."
              },
              simulations: [
                "saeurestaerke"
              ]
            },
            {
              code: "RB15.2",
              title: {
                de: "Lösungen von Säuren und Basen",
                en: "Solutions of acids and bases"
              },
              summary: {
                de: "pH und pOH, Ks/pKs und Kb, pH starker Säuren und Basen; LK zusätzlich pH schwacher Säuren und Basen und von Salzlösungen.",
                en: "pH and pOH, Ka/pKa and Kb, pH of strong acids and bases; advanced also weak acids and bases and salt solutions."
              },
              simulations: [
                "saeurestaerke",
                "ph-wert"
              ]
            },
            {
              code: "RB15.3",
              title: {
                de: "Indikatoren",
                en: "Indicators"
              },
              summary: {
                de: "Indikatoren als Säure-Base-Paare; LK zusätzlich Indikatorgleichung und Umschlagsbereich.",
                en: "Indicators as acid–base pairs; advanced also indicator equation and transition range."
              },
              simulations: ["titration", "saeurestaerke"]
            },
            {
              code: "RB15.4",
              title: {
                de: "Puffer",
                en: "Buffers"
              },
              summary: {
                de: "GK qualitativ; LK Henderson-Hasselbalch-Gleichung, Pufferbereich und Pufferkapazität.",
                en: "Basic qualitative; advanced Henderson–Hasselbalch equation, buffer range and capacity."
              },
              simulations: [
                "puffer"
              ]
            }
          ]
        },
        {
          code: "RB16 (W)",
          title: {
            de: "Tenside (Wahl)",
            en: "Surfactants (elective)"
          },
          summary: {
            de: "Einteilung, Eigenschaften, Herstellung und Verwendung von Tensiden.",
            en: "Classification, properties, production and use of surfactants."
          },
          simulations: [
            "tenside"
          ]
        },
        {
          code: "RB17",
          title: {
            de: "Umweltchemie",
            en: "Environmental chemistry"
          },
          summary: {
            de: "Umweltprobleme als Pflicht, Umweltanalytik als Wahl.",
            en: "Environmental problems compulsory, environmental analysis elective."
          },
          parts: [
            {
              code: "RB17.1",
              title: {
                de: "Umweltprobleme",
                en: "Environmental problems"
              },
              summary: {
                de: "Kohlenstoffkreislauf, Treibhauseffekt und Versauerung (GK 12, LK 18 Stunden).",
                en: "Carbon cycle, greenhouse effect and acidification (12 or 18 lessons)."
              },
              simulations: [
                "kohlenstoffkreislauf"
              ]
            },
            {
              code: "RB17.2 (W)",
              title: {
                de: "Umweltanalytik (Wahl)",
                en: "Environmental analysis (elective)"
              },
              summary: {
                de: "Analytische Verfahren an Umweltproben.",
                en: "Analytical methods on environmental samples."
              },
              simulations: ["fotometrie", "chromatografie",
                // Entwurf
                "boden"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Bausteinprinzip: Pflicht-, Wahlpflicht- und Wahlbausteine, Reihenfolge frei. Grundkurs 243 Std. (Pflicht 142, Wahlpflicht mind. 9, Wahl mind. 35), Leistungskurs 405 Std. (Pflicht 228, Wahlpflicht mind. 30, Wahl mind. 50). Ohne Zusatz gilt ein Baustein für beide Kurse als Pflicht; „(LK)“ = nur Leistungskurs, „(WP)“ = Wahlpflicht, „(W)“ = Wahl.",
        en: "Module system with compulsory, elective-compulsory and elective modules in free order. Basic course 243 lessons, advanced course 405. Without a mark a module is compulsory for both; \"(LK)\" = advanced only, \"(WP)\" = elective-compulsory, \"(W)\" = elective."
      }
    }
  ]
};
