import type { StateCurriculum } from './types';

/**
 * Hessen, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/hessen-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const hessenGymnasiumChemie: StateCurriculum = {
  id: "hessen-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "hessen-gymnasium",
    en: "hessen-gymnasium"
  },
  state: {
    de: "Hessen",
    en: "Hesse"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "Lehrplan und Kerncurriculum",
  grades: [
    {
      grade: 8,
      sourceUrl: "https://kultus.hessen.de",
      units: [
        {
          code: "8.1",
          title: {
            de: "Stoffe – Strukturen – Eigenschaften (30 Std.)",
            en: "Substances – structures – properties (30 h)"
          },
          summary: {
            de: "Arbeitsweisen und Sicherheit, Stoffeigenschaften, Aggregatzustände, Lösungen, Indikatoren, Gefahrstoffe, Teilchenmodell und Trennverfahren.",
            en: "Working methods and safety, properties of substances, states of matter, solutions, indicators, hazardous substances, the particle model and separation methods."
          },
          parts: [
            {
              code: "8.1.1",
              title: {
                de: "Arbeitsweisen der Chemie",
                en: "Working methods in chemistry"
              },
              summary: {
                de: "Experimentelles Arbeiten an Beispielen wie Gasbrenner und Kerze, Sicherheitsregeln.",
                en: "Experimental work with examples such as the gas burner and the candle, safety rules."
              },
              method: true,
              simulations: [
                "gefahrstoffe"
              ]
            },
            {
              code: "8.1.2",
              title: {
                de: "Stoffe und ihre Eigenschaften",
                en: "Substances and their properties"
              },
              summary: {
                de: "Stoffbegriff, wahrnehmbare und messbare Eigenschaften, Aggregatzustände und Übergänge, Lösungen mit Massen- und Volumenanteil, saure und alkalische Lösungen mit Indikatoren und pH-Skala, Gefahrstoffkennzeichnung, Stoffgruppen.",
                en: "Concept of substance, perceptible and measurable properties, states of matter and changes, solutions with mass and volume fractions, acidic and alkaline solutions with indicators and the pH scale, hazard labelling, groups of substances."
              },
              simulations: [
                "stoffeigenschaften",
                "konzentration",
                "saeuren-laugen"
              ]
            },
            {
              code: "8.1.3",
              title: {
                de: "Teilchenmodell der Materie",
                en: "Particle model of matter"
              },
              summary: {
                de: "Einfaches Teilchenmodell für feste, flüssige und gasförmige Stoffe; Deutung von Aggregatzuständen, Dichte, Diffusion und Lösen.",
                en: "Simple particle model for solids, liquids and gases; explaining states of matter, density, diffusion and dissolving."
              },
              simulations: [
                "aggregatzustaende",
                "loesen-diffusion"
              ]
            },
            {
              code: "8.1.4",
              title: {
                de: "Trennverfahren für Stoffgemische",
                en: "Separating mixtures"
              },
              summary: {
                de: "Reinstoff, homogene und heterogene Gemische; Destillation, Abdampfen, Abscheiden, Filtration und Extraktion.",
                en: "Pure substance, homogeneous and heterogeneous mixtures; distillation, evaporation, settling, filtration and extraction."
              },
              simulations: [
                "trennverfahren"
              ]
            }
          ]
        },
        {
          code: "8.2",
          title: {
            de: "Die chemische Reaktion – Stoffumsatz und Energieumsatz (24 Std.)",
            en: "The chemical reaction – change of substance and energy (24 h)"
          },
          summary: {
            de: "Merkmale chemischer Reaktionen, Oxidation und Reduktion, Luft, Energiediagramme, Verbrennung und Brandschutz, Wasser und Wasserstoff sowie Massenerhaltung.",
            en: "Features of chemical reactions, oxidation and reduction, air, energy diagrams, combustion and fire safety, water and hydrogen, and conservation of mass."
          },
          parts: [
            {
              code: "8.2.1",
              title: {
                de: "Einführung in die chemische Reaktion",
                en: "Introduction to the chemical reaction"
              },
              summary: {
                de: "Neue Stoffe mit neuen Eigenschaften, Metalle und Nichtmetalle mit Sauerstoff, Sauerstoffanteil der Luft, Wortgleichungen, Energiediagramme, Aktivierungsenergie, Synthese und Zerlegung, Reduktion, Verbrennung und Brandschutz.",
                en: "New substances with new properties, metals and non-metals with oxygen, oxygen content of air, word equations, energy diagrams, activation energy, synthesis and decomposition, reduction, combustion and fire safety."
              },
              simulations: [
                "stoffeigenschaften",
                "chemische-reaktion",
                "aktivierungsenergie",
                "verbrennung",
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen"
              ]
            },
            {
              code: "8.2.2",
              title: {
                de: "Wasser und Wasserstoff",
                en: "Water and hydrogen"
              },
              summary: {
                de: "Eigenschaften und Bedeutung des Wassers, Wassersynthese, Wasserstoff, Katalysatoren, Wasserkreislauf, Wasserstoff als Energieträger.",
                en: "Properties and importance of water, synthesis of water, hydrogen, catalysts, the water cycle, hydrogen as an energy carrier."
              },
              simulations: [
                "aktivierungsenergie",
                "wasser"
              ]
            },
            {
              code: "8.2.3",
              title: {
                de: "Gesetz von der Erhaltung der Masse",
                en: "Law of conservation of mass"
              },
              summary: {
                de: "Quantitative Versuche im offenen und geschlossenen System.",
                en: "Quantitative experiments in open and closed systems."
              },
              simulations: [
                "massenerhaltung"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Chemie beginnt im G9 in Jahrgang 8. Jahrgänge, Themen und Stundenansätze stammen aus dem Lehrplan G9; das Kerncurriculum Sek I nennt keine Jahrgänge, sondern Schwerpunkte für das „1. Lernjahr“ und „nach Abschluss 9/10“ (siehe Protokoll). Codes = Themennummer + Nummer des verbindlichen Inhalts im Lehrplan.",
        en: "Chemistry starts in grade 8 of the nine-year Gymnasium. Grades, topics and suggested hours come from the G9 syllabus; the core curriculum for lower secondary gives no grades, only focal points for the “first year” and “after grade 9/10” (see report). Codes = topic number + number of the compulsory content in the syllabus."
      }
    },
    {
      grade: 9,
      sourceUrl: "https://kultus.hessen.de",
      units: [
        {
          code: "9.1",
          title: {
            de: "Einführung in die chemische Symbolsprache und ihre Anwendung (32 Std.)",
            en: "Introduction to chemical symbols and their use (32 h)"
          },
          summary: {
            de: "Konstante Massenverhältnisse, Dalton, Stoffmenge und molare Masse, Verhältnis- und Molekülformeln, Avogadro und molares Volumen, Oxidationszahlen, Reaktionsgleichungen und Redoxreaktionen.",
            en: "Constant mass ratios, Dalton, amount of substance and molar mass, empirical and molecular formulae, Avogadro and molar volume, oxidation numbers, chemical equations and redox reactions."
          },
          parts: [
            {
              code: "9.1.1",
              title: {
                de: "Bausteine der Materie",
                en: "Building blocks of matter"
              },
              summary: {
                de: "Gesetz der konstanten Massenverhältnisse, Atomhypothese von Dalton, Elementsymbole und Periodensystem, Atommasse, Stoffmenge, Avogadro-Konstante und molare Masse.",
                en: "Law of constant proportions, Dalton's atomic hypothesis, element symbols and the periodic table, atomic mass, amount of substance, Avogadro constant and molar mass."
              },
              simulations: [
                "massenerhaltung",
                "stoffmenge"
              ]
            },
            {
              code: "9.1.2",
              title: {
                de: "Chemische Formeln und Reaktionsgleichungen",
                en: "Chemical formulae and equations"
              },
              summary: {
                de: "Verhältnisformel experimentell, kinetisches Gasmodell, Avogadro und molares Volumen, zweiatomige Gasmoleküle, Molekülformeln, Oxidationszahl und Reaktionsgleichungen in Symbolschreibweise.",
                en: "Empirical formula by experiment, kinetic gas model, Avogadro and molar volume, diatomic gas molecules, molecular formulae, oxidation number and equations in symbols."
              },
              simulations: [
                "stoffmenge",
                "molares-volumen",
                "reaktionsgleichung",
                // Entwurf
                "technische-verfahren"
              ]
            },
            {
              code: "9.1.3",
              title: {
                de: "Redoxreaktionen",
                en: "Redox reactions"
              },
              summary: {
                de: "Redoxreaktionen von Metall- und Nichtmetalloxiden, Redoxbegriff als Sauerstoffübertragung, Affinitätsreihe zum Sauerstoff und Metallgewinnung.",
                en: "Redox reactions of metal and non-metal oxides, redox as oxygen transfer, affinity series towards oxygen and metal extraction."
              },
              simulations: [
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen",
                "metallgewinnung"
              ]
            }
          ]
        },
        {
          code: "9.2",
          title: {
            de: "Elementgruppen (14 Std.)",
            en: "Groups of elements (14 h)"
          },
          summary: {
            de: "Alkalimetalle mit Laugen sowie Halogene mit Salzbildung und Hydrogenhalogeniden.",
            en: "Alkali metals with alkalis, and halogens with salt formation and hydrogen halides."
          },
          parts: [
            {
              code: "9.2.1",
              title: {
                de: "Alkalimetalle",
                en: "Alkali metals"
              },
              summary: {
                de: "Eigenschaften, Verwendung und Reaktionen, Alkalimetalle und ihre Oxide mit Wasser, Hydroxide, Gefahren von Laugen.",
                en: "Properties, uses and reactions, alkali metals and their oxides with water, hydroxides, hazards of alkalis."
              },
              simulations: [
                "periodensystem"
              ]
            },
            {
              code: "9.2.2",
              title: {
                de: "Halogene",
                en: "Halogens"
              },
              summary: {
                de: "Eigenschaften und Verwendung, Reaktion mit Metallen und Salzbegriff, Hydrogenhalogenide und Salzsäure.",
                en: "Properties and uses, reaction with metals and the concept of salt, hydrogen halides and hydrochloric acid."
              },
              simulations: ["periodensystem"]
            }
          ]
        },
        {
          code: "9.3",
          title: {
            de: "Elektrolyse und Ionenbegriff (8 Std.)",
            en: "Electrolysis and ions (8 h)"
          },
          summary: {
            de: "Leitfähigkeit, Ionen als Ladungsträger und Elektrolyse einer Metallhalogenid-Lösung.",
            en: "Conductivity, ions as charge carriers and electrolysis of a metal halide solution."
          },
          parts: [
            {
              code: "9.3.1",
              title: {
                de: "Leiter und Nichtleiter",
                en: "Conductors and insulators"
              },
              summary: {
                de: "Leitfähigkeitsmessungen an festen, flüssigen und gelösten Stoffen.",
                en: "Measuring the conductivity of solids, liquids and solutions."
              },
              simulations: ["elektrolyse",
                // Entwurf
                "metallbindung"
              ]
            },
            {
              code: "9.3.2",
              title: {
                de: "Ionen als Ladungsträger",
                en: "Ions as charge carriers"
              },
              summary: {
                de: "Ionenwanderung, Kathode und Kation, Anode und Anion, Elektrolyt und Elektrode.",
                en: "Ion migration, cathode and cation, anode and anion, electrolyte and electrode."
              },
              simulations: ["elektrolyse"]
            },
            {
              code: "9.3.3",
              title: {
                de: "Elektrolyse einer wässrigen Metallhalogenid-Lösung",
                en: "Electrolysis of an aqueous metal halide solution"
              },
              summary: {
                de: "Zum Beispiel Zinkbromid oder Kupferchlorid; vereinfachte Elektrodengleichungen und Modellvorstellungen.",
                en: "For example zinc bromide or copper chloride; simplified electrode equations and models."
              },
              simulations: [
                "elektrolyse"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Codes = Themennummer + Nummer des verbindlichen Inhalts im Lehrplan. Das Vorziehen des differenzierten Atommodells (10.1) nach 9 ist nach Absprache mit Physik möglich.",
        en: "Codes = topic number + number of the compulsory content in the syllabus. The refined atomic model (10.1) may be moved to grade 9 in agreement with physics."
      }
    },
    {
      grade: 10,
      sourceUrl: "https://kultus.hessen.de",
      units: [
        {
          code: "10.1",
          title: {
            de: "Atombau, Periodensystem und Ionenbindung (16 Std.)",
            en: "Atomic structure, periodic table and ionic bonding (16 h)"
          },
          summary: {
            de: "Kern-Hülle-Modell, Energiestufenmodell, Aufbau des Periodensystems, Ionenbildung und Ionengitter.",
            en: "Nucleus–shell model, energy level model, structure of the periodic table, ion formation and ionic lattices."
          },
          parts: [
            {
              code: "10.1.1",
              title: {
                de: "Kern-Hülle-Modell",
                en: "Nucleus–shell model"
              },
              summary: {
                de: "Rutherford-Streuversuch, Atombausteine, Atommasse, Isotope und Grenzen des Modells.",
                en: "Rutherford scattering, atomic particles, atomic mass, isotopes and limits of the model."
              },
              simulations: [
                "atombau",
                "massenspektrometrie",
                // Entwurf
                "radioaktivitaet"
              ]
            },
            {
              code: "10.1.2",
              title: {
                de: "Energiestufenmodell",
                en: "Energy level model"
              },
              summary: {
                de: "Bohr, Energiestufen und Besetzung, Flammenfärbung, Schalenmodelle der Hauptgruppen, Edelgaskonfiguration und Valenzschale.",
                en: "Bohr, energy levels and their occupation, flame colours, shell models of main-group atoms, noble gas configuration and valence shell."
              },
              simulations: [
                "schalenmodell",
                "periodensystem",
                "atomspektren"
              ]
            },
            {
              code: "10.1.3",
              title: {
                de: "Periodensystem der Elemente",
                en: "Periodic table"
              },
              summary: {
                de: "Aufbauprinzip mit Ordnungszahl, Hauptgruppen und Perioden.",
                en: "Building principle with atomic number, main groups and periods."
              },
              simulations: [
                "schalenmodell",
                "periodensystem"
              ]
            },
            {
              code: "10.1.4",
              title: {
                de: "Ionenbildung",
                en: "Ion formation"
              },
              summary: {
                de: "Bildung von Kationen und Anionen, Ionenformeln.",
                en: "Formation of cations and anions, ionic formulae."
              },
              simulations: ["ionenbindung", "schalenmodell"]
            },
            {
              code: "10.1.5",
              title: {
                de: "Ionenbindung",
                en: "Ionic bonding"
              },
              summary: {
                de: "Natriumchlorid-Gitter und andere Ionengitter, Koordinationszahl, Eigenschaften von Ionenverbindungen.",
                en: "Sodium chloride lattice and other ionic lattices, coordination number, properties of ionic compounds."
              },
              simulations: [
                "ionenbindung"
              ]
            }
          ]
        },
        {
          code: "10.2",
          title: {
            de: "Elektronenpaarbindung / Atombindung (10 Std.)",
            en: "Covalent bonding (10 h)"
          },
          summary: {
            de: "Lewis-Formeln, Elektronegativität und Dipol, räumlicher Bau nach dem EPA-Modell und Wasser als Dipol mit Wasserstoffbrücken.",
            en: "Lewis formulae, electronegativity and dipole, shape by the VSEPR model, and water as a dipole with hydrogen bonds."
          },
          parts: [
            {
              code: "10.2.1",
              title: {
                de: "Valenzelektronenformel",
                en: "Valence electron formula"
              },
              summary: {
                de: "Besetzungsregeln und Lewis-Schreibweise.",
                en: "Occupation rules and Lewis notation."
              },
              simulations: ["elektronenpaarbindung"]
            },
            {
              code: "10.2.2",
              title: {
                de: "Lewis-Formeln",
                en: "Lewis formulae"
              },
              summary: {
                de: "Element- und Verbindungsmoleküle, Elektronegativität, polare Elektronenpaarbindung, permanente Dipole, Tetraeder- bzw. Elektronenpaarabstoßungsmodell.",
                en: "Element and compound molecules, electronegativity, polar covalent bond, permanent dipoles, tetrahedral or VSEPR model."
              },
              simulations: [
                "elektronenpaarbindung",
                "polaritaet",
                "molekuelgeometrie"
              ]
            },
            {
              code: "10.2.3",
              title: {
                de: "Wassermolekül als Dipol",
                en: "Water molecule as a dipole"
              },
              summary: {
                de: "Ablenkung eines Flüssigkeitsstrahls, räumlicher Bau, Wasser als Lösemittel (Hydratation) und Wasserstoffbrücken.",
                en: "Deflecting a liquid stream, molecular shape, water as a solvent (hydration) and hydrogen bonds."
              },
              simulations: [
                "wasser",
                "zwischenmolekulare-kraefte"
              ]
            }
          ]
        },
        {
          code: "10.3",
          title: {
            de: "Säuren, Laugen, Salze; Protolysereaktionen (16 Std.)",
            en: "Acids, alkalis, salts; protolysis (16 h)"
          },
          summary: {
            de: "Herstellung und Eigenschaften von Laugen und Säuren, Brønsted-Theorie, Titration, Neutralisation und Salzbildung.",
            en: "Production and properties of alkalis and acids, Brønsted theory, titration, neutralisation and salt formation."
          },
          parts: [
            {
              code: "10.3.1",
              title: {
                de: "Herstellung und Eigenschaften von Laugen",
                en: "Production and properties of alkalis"
              },
              summary: {
                de: "Hydroxid- und Metall-Ionen, Ionengleichungen.",
                en: "Hydroxide and metal ions, ionic equations."
              },
              simulations: ["saeuren-laugen",
                // Entwurf
                "kalk"
              ]
            },
            {
              code: "10.3.2",
              title: {
                de: "Herstellung und Eigenschaften von Säuren",
                en: "Production and properties of acids"
              },
              summary: {
                de: "Salzsäure, schweflige Säure, Schwefel- oder Salpetersäure, Verwendung und Gefahren, saure Niederschläge.",
                en: "Hydrochloric acid, sulphurous acid, sulphuric or nitric acid, uses and hazards, acid rain."
              },
              simulations: ["saeuren-laugen"]
            },
            {
              code: "10.3.3",
              title: {
                de: "Säure-Base-Theorie nach Brønsted",
                en: "Brønsted acid–base theory"
              },
              summary: {
                de: "Protonendonator und -akzeptor, korrespondierende Säure-Base-Paare, Wasser als Ampholyt.",
                en: "Proton donor and acceptor, conjugate acid–base pairs, water as an ampholyte."
              },
              simulations: [
                "saeurestaerke"
              ]
            },
            {
              code: "10.3.4",
              title: {
                de: "Anwendungen der Säure-Base-Theorie",
                en: "Applications of acid–base theory"
              },
              summary: {
                de: "Stoffmengenkonzentration, Maßanalyse durch Titration mit Rechnung, Neutralisation mit H3O+-Ionen, Salzbildung, Kalkkreislauf und Düngemittel.",
                en: "Molar concentration, volumetric analysis by titration with calculations, neutralisation with H3O+ ions, salt formation, lime cycle and fertilisers."
              },
              simulations: [
                "konzentration",
                "neutralisation",
                "titration",
                "leitfaehigkeitstitration"
              ]
            }
          ]
        },
        {
          code: "10.4",
          title: {
            de: "Brennstoffe: Erdöl und Erdgas (12 Std.)",
            en: "Fuels: crude oil and natural gas (12 h)"
          },
          summary: {
            de: "Erdöl und Erdgas als Energieträger und Rohstoffe sowie gesättigte Kohlenwasserstoffe.",
            en: "Crude oil and natural gas as energy sources and raw materials, and saturated hydrocarbons."
          },
          parts: [
            {
              code: "10.4.1",
              title: {
                de: "Erdöl und Erdgas als Energieträger und Rohstoffe",
                en: "Crude oil and natural gas as energy sources and raw materials"
              },
              summary: {
                de: "Bildung, fraktionierte Destillation, Cracken, Vergleich von Energieträgern, wirtschaftliche Aspekte und Umweltschutz.",
                en: "Formation, fractional distillation, cracking, comparing energy sources, economic aspects and environmental protection."
              },
              simulations: [
                "erdoel",
                // Entwurf
                "kohlenstoffkreislauf"
              ]
            },
            {
              code: "10.4.2",
              title: {
                de: "Gesättigte Kohlenwasserstoffe",
                en: "Saturated hydrocarbons"
              },
              summary: {
                de: "Eigenschaften und Reaktionen der Alkane, qualitative Elementaranalyse, Bindungsverhältnisse und Strukturformeln.",
                en: "Properties and reactions of alkanes, qualitative elemental analysis, bonding and structural formulae."
              },
              simulations: [
                "alkane",
                "isomerie",
                "nachweise"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Codes = Themennummer + Nummer des verbindlichen Inhalts im Lehrplan.",
        en: "Codes = topic number + number of the compulsory content in the syllabus."
      }
    },
    {
      grade: 11,
      sourceUrl: "https://kultus.hessen.de",
      units: [
        {
          code: "E.1",
          title: {
            de: "Redoxreaktionen",
            en: "Redox reactions"
          },
          summary: {
            de: "Redox als Elektronenübergang, Metall- und Ionenbindung, Redoxreihe der Metalle, Spannungsreihe mit Standard-Wasserstoff-Halbzelle und Zellspannung, galvanisches Element, Oxidationszahlen und eine Elektrolyse.",
            en: "Redox as electron transfer, metallic and ionic bonding, redox series of metals, electrochemical series with the standard hydrogen half-cell and cell voltage, galvanic cell, oxidation numbers and one electrolysis."
          },
          simulations: [
            "oxidationszahlen",
            "spannungsreihe",
            "galvanische-zelle",
            "elektrolyse",
            "faraday"
          ]
        },
        {
          code: "E.2",
          title: {
            de: "Protolysereaktionen",
            en: "Protolysis reactions"
          },
          summary: {
            de: "Säuren, Basen und ihre Salze, Stoffmengen- und Konzentrationsrechnung, pH-Wert starker Säuren und Basen, Titration mit Umschlagspunkt und Brønsted-Theorie.",
            en: "Acids, bases and their salts, calculations with amount and concentration, pH of strong acids and bases, titration with an end point, and Brønsted theory."
          },
          simulations: [
            "ph-wert",
            "konzentration",
            "saeurestaerke"
          ]
        },
        {
          code: "E.3",
          title: {
            de: "Einführung in die Chemie organischer Verbindungen",
            en: "Introduction to organic chemistry"
          },
          summary: {
            de: "Bindung und Molekülgeometrie, homologe Reihen der Alkane und Alkene, radikalische Substitution mit Mechanismus, Van-der-Waals-Kräfte und Ethanol.",
            en: "Bonding and molecular geometry, homologous series of alkanes and alkenes, radical substitution with mechanism, van der Waals forces and ethanol."
          },
          simulations: [
            "alkane",
            "isomerie",
            "alkene-alkine",
            "radikalische-substitution",
            "alkohole"
          ]
        },
        {
          code: "E.4",
          title: {
            de: "Erdöl und Erdgas – Brennstoffe in der Diskussion (nicht verbindlich)",
            en: "Crude oil and natural gas – fuels under discussion (not compulsory)"
          },
          summary: {
            de: "Lagerstätten und Förderung, fraktionierte Destillation und Cracken, Beispiele wie Methan, Propan und Isooctan, Verbrennung im Vergleich.",
            en: "Deposits and extraction, fractional distillation and cracking, examples such as methane, propane and isooctane, comparing combustion."
          },
          simulations: [
            "erdoel"
          ]
        },
        {
          code: "E.5",
          title: {
            de: "Mobile Energiewandler (nicht verbindlich)",
            en: "Mobile energy converters (not compulsory)"
          },
          summary: {
            de: "Wasserstoff-Sauerstoff-Brennstoffzelle, Wasserstoff aus Elektrolyse, Lithium-Ionen- und Blei-Akkumulator vereinfacht.",
            en: "Hydrogen–oxygen fuel cell, hydrogen from electrolysis, lithium-ion and lead accumulators in simplified form."
          },
          simulations: [
            "brennstoffzelle",
            "batterien-akkus"
          ]
        }
      ],
      note: {
        de: "Kurshalbjahre E1/E2 „Redoxreaktionen, Protolysereaktionen und ausgewählte organische Verbindungen“. Verbindlich sind E.1–E.3; E.4 und E.5 sind nicht verbindlich. Die Zuordnung zu Jahrgang 11 ist eine Annahme (G9-Zählung wie bei Physik); der Plan nennt nur Kurshalbjahre.",
        en: "Course semesters E1/E2 “redox reactions, protolysis and selected organic compounds”. E.1–E.3 are compulsory; E.4 and E.5 are not. The assignment to grade 11 is an assumption (nine-year count as for physics); the plan only names course semesters."
      }
    },
    {
      grade: 12,
      sourceUrl: "https://kultus.hessen.de",
      units: [
        {
          code: "Q1.1",
          title: {
            de: "Chemische Bindung und Strukturen ausgewählter anorganischer und organischer Stoffe",
            en: "Chemical bonding and structures of selected inorganic and organic substances"
          },
          summary: {
            de: "Bindungsarten und zwischenmolekulare Kräfte, Kohlenwasserstoffe, Verbrennung mit Nachweisen und die Mechanismen SR und AE; im Leistungskurs Markovnikov, Eliminierung, Benzol und SE-Ar.",
            en: "Bond types and intermolecular forces, hydrocarbons, combustion with tests and the SR and AE mechanisms; in the advanced course Markovnikov, elimination, benzene and SE-Ar."
          },
          parts: [
            {
              code: "Q1.1 (gN)",
              title: {
                de: "Grundlegendes Niveau",
                en: "Basic level"
              },
              summary: {
                de: "Alkane, Alkene, Alkine mit Nomenklatur und Isomerie, Van-der-Waals-Kräfte, vollständige Oxidation mit Nachweis von Wasser und CO2, radikalische Substitution und elektrophile Addition von X2.",
                en: "Alkanes, alkenes, alkynes with nomenclature and isomerism, van der Waals forces, complete oxidation with tests for water and CO2, radical substitution and electrophilic addition of X2."
              },
              simulations: [
                "alkane",
                "isomerie",
                "nachweise",
                "alkene-alkine",
                "radikalische-substitution",
                "elektrophile-addition",
                "chiralitaet",
                "benzol-mesomerie",
                // Entwurf
                "orbitalmodell"
              ]
            },
            {
              code: "Q1.1 (eN)",
              title: {
                de: "Erhöhtes Niveau (nur LK)",
                en: "Higher level (LK only)"
              },
              summary: {
                de: "E/Z-Isomerie, induktive Effekte, elektrophile Addition von HX mit Markovnikov-Regel, Eliminierung, Benzol im Mesomeriemodell und Bromierung als elektrophile Substitution.",
                en: "E/Z isomerism, inductive effects, electrophilic addition of HX with Markovnikov's rule, elimination, benzene in the resonance model and bromination as electrophilic substitution."
              },
              simulations: [
                "eliminierung",
                "benzol-mesomerie",
                "aromatische-substitution"
              ]
            }
          ]
        },
        {
          code: "Q1.2",
          title: {
            de: "Alkanole und Carbonylverbindungen",
            en: "Alkanols and carbonyl compounds"
          },
          summary: {
            de: "Alkanole, nukleophile Substitution, partielle Oxidation, mehrwertige Alkohole, Aldehyde mit Fehling-Probe und Ketone; im Leistungskurs SN1/SN2 und koordinative Bindung.",
            en: "Alkanols, nucleophilic substitution, partial oxidation, polyhydric alcohols, aldehydes with Fehling's test and ketones; in the advanced course SN1/SN2 and coordinate bonds."
          },
          parts: [
            {
              code: "Q1.2 (gN)",
              title: {
                de: "Grundlegendes Niveau",
                en: "Basic level"
              },
              summary: {
                de: "Alkanole mit Struktur-Eigenschafts-Beziehungen, Reaktionsgleichungen der nukleophilen Substitution mit Halogenidnachweis, Oxidation primärer und sekundärer Alkanole mit Oxidationszahlen, Alkanale und Alkanone.",
                en: "Alkanols with structure–property relations, equations of nucleophilic substitution with halide test, oxidation of primary and secondary alkanols with oxidation numbers, alkanals and alkanones."
              },
              simulations: [
                "nachweise",
                "alkohole",
                "nukleophile-substitution",
                "oxidation-alkohole"
              ]
            },
            {
              code: "Q1.2 (eN)",
              title: {
                de: "Erhöhtes Niveau (nur LK)",
                en: "Higher level (LK only)"
              },
              summary: {
                de: "Koordinative Bindung am Kupfer(II)-tartrat der Fehling-Probe; Mechanismen SN1 und SN2 mit induktiven und sterischen Effekten.",
                en: "Coordinate bond in copper(II) tartrate of Fehling's test; SN1 and SN2 mechanisms with inductive and steric effects."
              },
              simulations: ["nukleophile-substitution", "komplexe"]
            }
          ]
        },
        {
          code: "Q1.3",
          title: {
            de: "Alkansäuren und ihre Derivate",
            en: "Alkanoic acids and their derivatives"
          },
          summary: {
            de: "Carbonsäuren, Acidität und Mesomerie des Carboxylations, Hydroxy- und Aminosäuren, Ester mit Mechanismus der Estersynthese und Esterhydrolyse.",
            en: "Carboxylic acids, acidity and resonance of the carboxylate ion, hydroxy and amino acids, esters with the mechanism of ester synthesis and ester hydrolysis."
          },
          parts: [
            {
              code: "Q1.3 (gN)",
              title: {
                de: "Grundlegendes Niveau",
                en: "Basic level"
              },
              summary: {
                de: "Carbonsäuren mit Nachweis, Acidität und induktive Effekte, Mesomerie des Carboxylations, Hydroxy- und Aminosäuren, Ester, Kondensation mit mechanistischer Betrachtung, saure und alkalische Hydrolyse.",
                en: "Carboxylic acids with test, acidity and inductive effects, resonance of the carboxylate ion, hydroxy and amino acids, esters, condensation with mechanism, acidic and alkaline hydrolysis."
              },
              simulations: [
                "nachweise",
                "benzol-mesomerie",
                "carbonsaeuren",
                "veresterung"
              ]
            },
            {
              code: "Q1.3 (eN)",
              title: {
                de: "Erhöhtes Niveau (nur LK)",
                en: "Higher level (LK only)"
              },
              summary: {
                de: "Mechanismus der alkalischen Esterhydrolyse, Di- und Tricarbonsäuren.",
                en: "Mechanism of alkaline ester hydrolysis, di- and tricarboxylic acids."
              },
              simulations: ["veresterung"]
            }
          ]
        },
        {
          code: "Q1.4",
          title: {
            de: "Seifen (nicht verbindlich)",
            en: "Soaps (not compulsory)"
          },
          summary: {
            de: "Seifenherstellung, Bau und Eigenschaften, Waschvorgang mit Micellen und Kalkseifen; im Leistungskurs Wasserhärte.",
            en: "Making soap, structure and properties, washing with micelles and lime soaps; in the advanced course water hardness."
          },
          simulations: ["tenside"]
        },
        {
          code: "Q1.5",
          title: {
            de: "Konservierungsstoffe (nicht verbindlich)",
            en: "Preservatives (not compulsory)"
          },
          summary: {
            de: "Lebensmittelkonservierung, Nachweis von Ascorbinsäure, Sorbinsäure; im Leistungskurs quantitative Ascorbinsäurebestimmung und Parabene.",
            en: "Food preservation, test for ascorbic acid, sorbic acid; in the advanced course quantitative determination of ascorbic acid and parabens."
          },
          simulations: ["redoxtitration"]
        },
        {
          code: "Q2.1",
          title: {
            de: "Naturstoffe",
            en: "Natural products"
          },
          summary: {
            de: "Aminosäuren und Proteine, Kohlenhydrate und Fette; im Leistungskurs zusätzlich isoelektrischer Punkt, Chromatografie, Polarimetrie und Halbacetalbildung.",
            en: "Amino acids and proteins, carbohydrates and fats; in the advanced course also isoelectric point, chromatography, polarimetry and hemiacetal formation."
          },
          parts: [
            {
              code: "Q2.1 (gN)",
              title: {
                de: "Grundlegendes Niveau",
                en: "Basic level"
              },
              summary: {
                de: "Aminosäuren mit Zwitterion, Chiralität und Fischer-Projektion, Peptidbindung, Proteinstrukturen, Biuret-Nachweis; Mono-, Di- und Polysaccharide, Fehling- und Iod-Stärke-Probe; Fette, Fettsäuren und Fetthärtung.",
                en: "Amino acids with zwitterion, chirality and Fischer projection, peptide bond, protein structures, biuret test; mono-, di- and polysaccharides, Fehling's and iodine–starch tests; fats, fatty acids and hardening of fats."
              },
              simulations: [
                "nachweise",
                "isomerie",
                "chiralitaet",
                "tenside",
                "proteine",
                "kohlenhydrate",
                "fette"
              ]
            },
            {
              code: "Q2.1 (eN)",
              title: {
                de: "Erhöhtes Niveau (nur LK)",
                en: "Higher level (LK only)"
              },
              summary: {
                de: "Isoelektrischer Punkt, Dünnschichtchromatografie mit Rf-Werten, optische Aktivität und Polarimetrie, Keto-Enol-Tautomerie, Diastereomere, Halbacetalbildung, Tensidwirkung und Umesterung.",
                en: "Isoelectric point, thin-layer chromatography with Rf values, optical activity and polarimetry, keto–enol tautomerism, diastereomers, hemiacetal formation, surfactant action and transesterification."
              },
              simulations: [
                "chromatografie"
              ]
            }
          ]
        },
        {
          code: "Q2.2",
          title: {
            de: "Grundlagen der Kunststoffchemie",
            en: "Basics of polymer chemistry"
          },
          summary: {
            de: "Kunststoffklassen, Polymerisation mit radikalischem Mechanismus, Polykondensation, Polyester und Nylon, Recycling und Nanopartikel; im Leistungskurs Polyaddition und Wertstoffkreisläufe.",
            en: "Classes of plastics, polymerisation with radical mechanism, polycondensation, polyesters and nylon, recycling and nanoparticles; in the advanced course polyaddition and material cycles."
          },
          parts: [
            {
              code: "Q2.2 (gN)",
              title: {
                de: "Grundlegendes Niveau",
                en: "Basic level"
              },
              summary: {
                de: "Duro-, Thermoplaste und Elastomere, Polymerisation und Polykondensation, Mechanismus der radikalischen Polymerisation, Ethen durch Cracken, Polyethylen, Polyester, Nylon, Recycling, Silber-Nanopartikel in Verpackungen.",
                en: "Thermosets, thermoplastics and elastomers, polymerisation and polycondensation, mechanism of radical polymerisation, ethene by cracking, polyethylene, polyesters, nylon, recycling, silver nanoparticles in packaging."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            },
            {
              code: "Q2.2 (eN)",
              title: {
                de: "Erhöhtes Niveau (nur LK)",
                en: "Higher level (LK only)"
              },
              summary: {
                de: "Polyaddition am Beispiel der Polyurethane, Hydrolyse von Polykondensaten, Wertstoffkreislauf des Polyethylens.",
                en: "Polyaddition with polyurethanes, hydrolysis of polycondensates, material cycle of polyethylene."
              },
              simulations: ["polykondensation", "kunststoffe"]
            }
          ]
        },
        {
          code: "Q2.3",
          title: {
            de: "Chemie der Aromaten (nicht verbindlich)",
            en: "Chemistry of aromatics (not compulsory)"
          },
          summary: {
            de: "Benzol im Mesomeriemodell und Halogenierung als SE-Ar; im Leistungskurs Orbitalmodell, Nitrierung und Zweitsubstitution.",
            en: "Benzene in the resonance model and halogenation as SE-Ar; in the advanced course orbital model, nitration and second substitution."
          },
          simulations: [
            "benzol-mesomerie",
            "aromatische-substitution"
          ]
        },
        {
          code: "Q2.4",
          title: {
            de: "Organische Werkstoffe (nicht verbindlich)",
            en: "Organic materials (not compulsory)"
          },
          summary: {
            de: "Polymilchsäure und Copolymere; im Leistungskurs Kautschuk mit Vulkanisation und Viskose.",
            en: "Polylactic acid and copolymers; in the advanced course rubber with vulcanisation and viscose."
          },
          simulations: ["polykondensation"]
        }
      ],
      note: {
        de: "Q1: verbindlich Q1.1–Q1.3 (Q1.4, Q1.5 nicht verbindlich); Q2: verbindlich sind die durch Erlass festgelegten Inhalte in Q2.1 und Q2.2 (Q2.3, Q2.4 nicht verbindlich). Unterbereiche „grundlegendes Niveau“ gelten für Grund- und Leistungskurs, „erhöhtes Niveau“ nur für den Leistungskurs. Zuordnung zu Jahrgang 12 ist eine Annahme (G9-Zählung).",
        en: "Q1: compulsory Q1.1–Q1.3 (Q1.4, Q1.5 not compulsory); Q2: compulsory is the content fixed by decree in Q2.1 and Q2.2 (Q2.3, Q2.4 not compulsory). Sub-units “basic level” apply to basic and advanced courses, “higher level” only to the advanced course. The assignment to grade 12 is an assumption (nine-year count)."
      }
    },
    {
      grade: 13,
      sourceUrl: "https://kultus.hessen.de",
      units: [
        {
          code: "Q3.1",
          title: {
            de: "Chemische Gleichgewichte und ihre Einstellung",
            en: "Chemical equilibria and how they are reached"
          },
          summary: {
            de: "Dynamisches Gleichgewicht am Ester- und Ammoniakgleichgewicht, vereinfachtes MWG, Le Chatelier und Katalyse; im Leistungskurs Haber-Bosch, erweitertes MWG mit Rechnungen und KL.",
            en: "Dynamic equilibrium with the ester and ammonia equilibria, simplified law of mass action, Le Chatelier and catalysis; in the advanced course Haber–Bosch, extended law of mass action with calculations and Ksp."
          },
          parts: [
            {
              code: "Q3.1 (gN)",
              title: {
                de: "Grundlegendes Niveau",
                en: "Basic level"
              },
              summary: {
                de: "Nachweis von Edukten und Produkten nebeneinander, Hin- und Rückreaktion, MWG bei gleicher Summe der Faktoren, Kc, Le Chatelier für Druck, Temperatur und Konzentration, homogene und heterogene Katalyse.",
                en: "Showing reactants and products side by side, forward and back reaction, law of mass action with equal sums of coefficients, Kc, Le Chatelier for pressure, temperature and concentration, homogeneous and heterogeneous catalysis."
              },
              simulations: [
                "gleichgewicht",
                "le-chatelier",
                "katalyse"
              ]
            },
            {
              code: "Q3.1 (eN)",
              title: {
                de: "Erhöhtes Niveau (nur LK)",
                en: "Higher level (LK only)"
              },
              summary: {
                de: "Haber-Bosch-Verfahren, erweitertes MWG mit Berechnung von Kc und Gleichgewichtskonzentrationen (quadratische Gleichungen), Interpretation von KL-Werten.",
                en: "Haber–Bosch process, extended law of mass action with calculation of Kc and equilibrium concentrations (quadratic equations), interpreting Ksp values."
              },
              simulations: [
                "haber-bosch",
                "loeslichkeitsprodukt"
              ]
            }
          ]
        },
        {
          code: "Q3.2",
          title: {
            de: "Protolysegleichgewichte",
            en: "Protolysis equilibria"
          },
          summary: {
            de: "Brønsted, Ks/pKs, pH starker Säuren und Basen und Titration mit Umschlagspunkt; im Leistungskurs schwache Säuren, Titrationskurven und Puffer qualitativ.",
            en: "Brønsted, Ka/pKa, pH of strong acids and bases and titration with an end point; in the advanced course weak acids, titration curves and buffers qualitatively."
          },
          parts: [
            {
              code: "Q3.2 (gN)",
              title: {
                de: "Grundlegendes Niveau",
                en: "Basic level"
              },
              summary: {
                de: "Korrespondierende Säure-Base-Paare, pH-Wert, Säure- und Basenstärke qualitativ mit Ks/pKs und Kb/pKb, pH bei vollständiger Protolyse, Titration Salzsäure/Natronlauge mit Konzentrationsrechnung.",
                en: "Conjugate acid–base pairs, pH, acid and base strength qualitatively with Ka/pKa and Kb/pKb, pH for complete protolysis, titration of hydrochloric acid with sodium hydroxide with concentration calculation."
              },
              simulations: [
                "ph-wert",
                "titration",
                "saeurestaerke"
              ]
            },
            {
              code: "Q3.2 (eN)",
              title: {
                de: "Erhöhtes Niveau (nur LK)",
                en: "Higher level (LK only)"
              },
              summary: {
                de: "pH schwacher Säuren und Basen, Titrationskurven schwacher und mehrprotoniger Säuren mit Anfangs-, Äquivalenz- und Halbäquivalenzpunkt, Essigsäure-Acetat-Puffer qualitativ.",
                en: "pH of weak acids and bases, titration curves of weak and polyprotic acids with starting, equivalence and half-equivalence points, acetic acid–acetate buffer qualitatively."
              },
              simulations: [
                "titration",
                "puffer"
              ]
            }
          ]
        },
        {
          code: "Q3.3",
          title: {
            de: "Redoxgleichgewichte",
            en: "Redox equilibria"
          },
          summary: {
            de: "Redoxpaare, Daniell-Element, Spannungsreihe, Elektrolyse, Wasserstoff als Energiespeicher und Korrosion; im Leistungskurs Nernst, Überspannung, Faraday und Manganometrie.",
            en: "Redox couples, Daniell cell, electrochemical series, electrolysis, hydrogen as energy storage and corrosion; in the advanced course Nernst, overpotential, Faraday and permanganometry."
          },
          parts: [
            {
              code: "Q3.3 (gN)",
              title: {
                de: "Grundlegendes Niveau",
                en: "Basic level"
              },
              summary: {
                de: "Redoxgleichungen auch in saurer Lösung, Daniell-Element, Standardpotenziale und Zellspannung, Elektrolyse einer Kupfer(II)-chlorid-Lösung, Wasserstoff aus Solarstrom, Lokalelement, Sauerstoff- und Säurekorrosion, Opferanode.",
                en: "Redox equations also in acidic solution, Daniell cell, standard potentials and cell voltage, electrolysis of copper(II) chloride solution, hydrogen from solar power, local cell, oxygen and acid corrosion, sacrificial anode."
              },
              simulations: [
                "oxidationszahlen",
                "spannungsreihe",
                "galvanische-zelle",
                "elektrolyse",
                "faraday",
                "korrosion"
              ]
            },
            {
              code: "Q3.3 (eN)",
              title: {
                de: "Erhöhtes Niveau (nur LK)",
                en: "Higher level (LK only)"
              },
              summary: {
                de: "Nernst-Gleichung mit Rechnungen (ohne pH- und Temperaturabhängigkeit), Konzentrationszelle, Überspannung und Zersetzungsspannung, Faraday-Gesetze ohne Rechnung, Manganometrie als Redoxtitration.",
                en: "Nernst equation with calculations (without pH and temperature dependence), concentration cell, overpotential and decomposition voltage, Faraday's laws without calculations, permanganometry as redox titration."
              },
              simulations: [
                "nernst",
                "faraday",
                "redoxtitration"
              ]
            }
          ]
        },
        {
          code: "Q3.4",
          title: {
            de: "Puffersysteme – Säure-Base-Puffer (nicht verbindlich)",
            en: "Buffer systems – acid–base buffers (not compulsory)"
          },
          summary: {
            de: "Phosphatpuffer und Bedeutung für Organismen; im Leistungskurs Blutpuffer, Ammoniumpuffer und Henderson-Hasselbalch-Rechnungen.",
            en: "Phosphate buffer and its importance for organisms; in the advanced course blood buffer, ammonium buffer and Henderson–Hasselbalch calculations."
          },
          simulations: [
            "puffer"
          ]
        },
        {
          code: "Q3.5",
          title: {
            de: "Geschwindigkeit chemischer Reaktionen (nicht verbindlich)",
            en: "Rate of chemical reactions (not compulsory)"
          },
          summary: {
            de: "Mittlere und momentane Geschwindigkeit, c-t-Diagramme, Einflussfaktoren, Aktivierungsenergie und Katalyse; im Leistungskurs Autokatalyse und Enzyme.",
            en: "Average and instantaneous rate, c–t diagrams, influencing factors, activation energy and catalysis; in the advanced course autocatalysis and enzymes."
          },
          simulations: [
            "reaktionsgeschwindigkeit"
          ]
        },
        {
          code: "Q4.1",
          title: {
            de: "Energetische und kinetische Aspekte chemischer Reaktionen",
            en: "Energetic and kinetic aspects of chemical reactions"
          },
          summary: {
            de: "1. Hauptsatz, Enthalpie mit Satz von Hess, Kalorimetrie, Stoßtheorie und RGT-Regel; im Leistungskurs Entropie und Gibbs-Helmholtz.",
            en: "First law, enthalpy with Hess's law, calorimetry, collision theory and the 10-degree rule; in the advanced course entropy and Gibbs–Helmholtz."
          },
          parts: [
            {
              code: "Q4.1 (gN)",
              title: {
                de: "Grundlegendes Niveau",
                en: "Basic level"
              },
              summary: {
                de: "1. Hauptsatz qualitativ mit offenen, geschlossenen und isolierten Systemen, innere Energie, Standardreaktionsenthalpien, Satz von Hess, Kalorimetrie (Prinzip), Reaktionsgeschwindigkeit mit Stoßtheorie und RGT-Regel.",
                en: "First law qualitatively with open, closed and isolated systems, internal energy, standard reaction enthalpies, Hess's law, calorimetry (principle), reaction rate with collision theory and the 10-degree rule."
              },
              simulations: [
                "reaktionsgeschwindigkeit",
                "kalorimetrie",
                "hess"
              ]
            },
            {
              code: "Q4.1 (eN)",
              title: {
                de: "Erhöhtes Niveau (nur LK)",
                en: "Higher level (LK only)"
              },
              summary: {
                de: "2. Hauptsatz, Entropie und Berechnung von Reaktionsentropien, freie Enthalpie mit der Gibbs-Helmholtz-Gleichung.",
                en: "Second law, entropy and calculating reaction entropies, free enthalpy with the Gibbs–Helmholtz equation."
              },
              simulations: [
                "entropie",
                "freie-enthalpie"
              ]
            }
          ]
        },
        {
          code: "Q4.2",
          title: {
            de: "Nachhaltige Chemie und Energieumwandlung in der Technik (nicht verbindlich)",
            en: "Sustainable chemistry and energy conversion in technology (not compulsory)"
          },
          summary: {
            de: "Brennstoffzelle, Pflanzenölkraftstoffe und Bioethanol; im Leistungskurs Lithium-Ionen-Akku, Biodiesel und Stärkekunststoffe.",
            en: "Fuel cell, vegetable oil fuels and bioethanol; in the advanced course lithium-ion accumulator, biodiesel and starch-based plastics."
          },
          simulations: [
            "batterien-akkus",
            "nachhaltigkeit"
          ]
        },
        {
          code: "Q4.3",
          title: {
            de: "Nachhaltige Chemie am Beispiel eines modernen Waschmittels (nicht verbindlich)",
            en: "Sustainable chemistry with a modern detergent (not compulsory)"
          },
          summary: {
            de: "Tenside, Bestandteile von Waschmitteln und Nachhaltigkeit; im Leistungskurs Ionentauscher und biologischer Abbau von Tensiden.",
            en: "Surfactants, detergent components and sustainability; in the advanced course ion exchangers and biodegradation of surfactants."
          },
          simulations: [
            "tenside"
          ]
        }
      ],
      note: {
        de: "Q3: verbindlich sind die durch Erlass festgelegten Inhalte in Q3.1–Q3.3 (Q3.4, Q3.5 nicht verbindlich); Q4: verbindlich sind die durch Erlass festgelegten Inhalte in Q4.1 (Q4.2, Q4.3 nicht verbindlich). „Erhöhtes Niveau“ gilt nur für den Leistungskurs. Zuordnung zu Jahrgang 13 ist eine Annahme (G9-Zählung).",
        en: "Q3: compulsory is the content fixed by decree in Q3.1–Q3.3 (Q3.4, Q3.5 not compulsory); Q4: compulsory is the content fixed by decree in Q4.1 (Q4.2, Q4.3 not compulsory). “Higher level” applies only to the advanced course. The assignment to grade 13 is an assumption (nine-year count)."
      }
    }
  ]
};
