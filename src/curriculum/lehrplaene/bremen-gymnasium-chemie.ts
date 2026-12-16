import type { StateCurriculum } from './types';

/**
 * Bremen, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/bremen-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const bremenGymnasiumChemie: StateCurriculum = {
  id: "bremen-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "bremen-gymnasium",
    en: "bremen-gymnasium"
  },
  state: {
    de: "Bremen",
    en: "Bremen"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "Bildungsplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.bildung.bremen.de",
      units: [
        {
          code: "3.1",
          title: {
            de: "Naturwissenschaft 5/6: Stoffe erkunden",
            en: "Natural Science 5/6: exploring substances"
          },
          summary: {
            de: "Sicheres Arbeiten im Labor mit Gefahrensymbolen und Gasbrenner, Stoffe nach Eigenschaften ordnen, Reinstoffe und Gemische unterscheiden und passende Trennverfahren wählen.",
            en: "Working safely in the lab with hazard symbols and gas burner, sorting substances by their properties, telling pure substances from mixtures and choosing suitable separation methods."
          },
          simulations: [
            "stoffeigenschaften",
            "trennverfahren",
            "kristalle",
            // Entwurf
            "naehrstoffe",
            "stoffumwandlung"
          ]
        },
        {
          code: "5.1",
          title: {
            de: "Naturwissenschaft 5/6: Mit dem Wasser leben",
            en: "Natural Science 5/6: living with water"
          },
          summary: {
            de: "Schmelz- und Siedetemperatur des Wassers, Aggregatzustände und Lösen im einfachen Teilchenmodell, Lösemittel und gelöster Stoff, Wasserkreislauf.",
            en: "Melting and boiling point of water, states of matter and dissolving in a simple particle model, solvent and solute, the water cycle."
          },
          simulations: [
            "aggregatzustaende",
            "loesen-diffusion"
          ]
        }
      ],
      note: {
        de: "Chemie ist in 5/6 kein eigenes Fach; erfasst sind nur die mit „(Chemie)“ gekennzeichneten Standards des Verbundfachs Naturwissenschaft 5/6. Die Codes sind die Nummern der Standards im Plan.",
        en: "Chemistry is not a separate subject in grades 5/6; only the standards of the combined subject “Naturwissenschaft 5/6” marked “(Chemie)” are included. The codes are the numbers of the standards in the plan."
      }
    },
    {
      grade: 7,
      toGrade: 9,
      sourceUrl: "https://www.bildung.bremen.de",
      units: [
        {
          code: "1",
          title: {
            de: "Chemische Reaktionen",
            en: "Chemical reactions"
          },
          summary: {
            de: "Merkmale chemischer Reaktionen im Teilchenmodell, Luft und Verbrennung, Brandschutz, fossile Energieträger und Treibhauseffekt sowie Energie bei Reaktionen.",
            en: "Features of chemical reactions in the particle model, air and combustion, fire safety, fossil fuels and the greenhouse effect, and energy in reactions."
          },
          parts: [
            {
              code: "1.1",
              title: {
                de: "Merkmale der chemischen Reaktion",
                en: "Features of a chemical reaction"
              },
              summary: {
                de: "Erhaltung der Masse und Änderung der Stoffeigenschaften im einfachen Teilchenmodell; Atome und Moleküle unterscheiden.",
                en: "Conservation of mass and change of properties in the simple particle model; telling atoms from molecules."
              },
              simulations: [
                "massenerhaltung",
                // Entwurf
                "gefahrstoffe"
              ]
            },
            {
              code: "1.2",
              title: {
                de: "Luft, Sauerstoff und Verbrennung",
                en: "Air, oxygen and combustion"
              },
              summary: {
                de: "Luft als Gemisch aus N2, O2 und CO2 mit Gasnachweisen, Oxidbildung mit Wortgleichungen, Verbrennungsbedingungen, Zerteilungsgrad, Löschtechniken und Gefahren.",
                en: "Air as a mixture of N2, O2 and CO2 with gas tests, oxide formation with word equations, conditions for burning, degree of division, extinguishing and hazards."
              },
              simulations: [
                "verbrennung",
                "reaktionsgleichung",
                "luft",
                // Entwurf
                "zellatmung-fotosynthese"
              ]
            },
            {
              code: "1.3",
              title: {
                de: "Fossile Energieträger und Treibhauseffekt",
                en: "Fossil fuels and the greenhouse effect"
              },
              summary: {
                de: "Probleme der Nutzung fossiler Energieträger und ihr Zusammenhang mit dem anthropogenen Treibhauseffekt.",
                en: "Problems of using fossil fuels and their link to the man-made greenhouse effect."
              },
              simulations: ["kohlenstoffkreislauf", "erdoel"]
            },
            {
              code: "1.4",
              title: {
                de: "Energie bei chemischen Reaktionen",
                en: "Energy in chemical reactions"
              },
              summary: {
                de: "Exotherme und endotherme Reaktionen, Energiediagramme, Aktivierungsenergie und Katalyse; chemische, thermische und elektrische Energie.",
                en: "Exothermic and endothermic reactions, energy diagrams, activation energy and catalysis; chemical, thermal and electrical energy."
              },
              simulations: [
                "chemische-reaktion",
                "aktivierungsenergie"
              ]
            }
          ]
        },
        {
          code: "2",
          title: {
            de: "Bausteine des Universums",
            en: "Building blocks of the universe"
          },
          summary: {
            de: "Elemente und Verbindungen, Atombau und Periodensystem, Stoffmenge und Konzentration sowie Redoxreaktionen als Elektronenübertragung.",
            en: "Elements and compounds, atomic structure and the periodic table, amount of substance and concentration, and redox reactions as electron transfer."
          },
          parts: [
            {
              code: "2.1",
              title: {
                de: "Elemente, Atombau und Periodensystem",
                en: "Elements, atomic structure and periodic table"
              },
              summary: {
                de: "Elemente in Gruppen ordnen, Element und Verbindung, Kern und Hülle mit Protonen, Neutronen und Elektronen, differenziertes Atommodell und Stellung im Periodensystem.",
                en: "Sorting elements into groups, element and compound, nucleus and shell with protons, neutrons and electrons, refined atomic model and position in the periodic table."
              },
              simulations: [
                "atombau",
                "schalenmodell",
                "periodensystem"
              ]
            },
            {
              code: "2.2",
              title: {
                de: "Masse, Stoffmenge und Konzentration",
                en: "Mass, amount of substance and concentration"
              },
              summary: {
                de: "Masse in g und Stoffmenge in mol unterscheiden, einfache Umrechnungen und Konzentration in mol/L.",
                en: "Distinguishing mass in g from amount of substance in mol, simple conversions and concentration in mol/L."
              },
              simulations: [
                "stoffmenge",
                // Entwurf
                "technische-verfahren",
                "molares-volumen"
              ]
            },
            {
              code: "2.3",
              title: {
                de: "Redoxreaktionen bei Metallen",
                en: "Redox reactions of metals"
              },
              summary: {
                de: "Oxidation und Reduktion von Metallen mit Wortgleichungen; Redoxreaktion als Elektronenübertragung zwischen Donator und Akzeptor.",
                en: "Oxidation and reduction of metals with word equations; redox reaction as electron transfer between donor and acceptor."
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
          code: "3",
          title: {
            de: "Was die Stoffe zusammenhält – Chemische Bindungen",
            en: "What holds substances together – chemical bonds"
          },
          summary: {
            de: "Ionenbindung und Salze, Metallbindung, Elektronenpaarbindung mit räumlichem Bau, Polarität, Wasser und zwischenmolekulare Kräfte.",
            en: "Ionic bonding and salts, metallic bonding, covalent bonding with molecular shape, polarity, water and intermolecular forces."
          },
          parts: [
            {
              code: "3.1",
              title: {
                de: "Salze und Ionenbindung",
                en: "Salts and ionic bonding"
              },
              summary: {
                de: "Eigenschaften von Salzen, Ionenbildung und -bindung, Ionengitter und Symbolgleichungen zur Salzbildung.",
                en: "Properties of salts, ion formation and ionic bonding, ionic lattice and symbol equations for forming salts."
              },
              simulations: [
                "ionenbindung"
              ]
            },
            {
              code: "3.2",
              title: {
                de: "Metallbindung",
                en: "Metallic bonding"
              },
              summary: {
                de: "Beschreibung der Metallbindung.",
                en: "Description of metallic bonding."
              },
              simulations: ["metallbindung"]
            },
            {
              code: "3.3",
              title: {
                de: "Molekülverbindungen und Elektronenpaarbindung",
                en: "Molecular compounds and covalent bonding"
              },
              summary: {
                de: "Eigenschaften molekularer Stoffe, Elektronenpaarbindung, Elektronenpaarabstoßungsmodell und Valenzstrichformel.",
                en: "Properties of molecular substances, covalent bonding, electron pair repulsion model and line-bond formulae."
              },
              simulations: ["elektronenpaarbindung", "molekuelgeometrie"
              ]
            },
            {
              code: "3.4",
              title: {
                de: "Wasser: Analyse, Synthese und Eigenschaften",
                en: "Water: analysis, synthesis and properties"
              },
              summary: {
                de: "Zerlegung und Bildung von Wasser mit Energieumsatz, Knallgasprobe, Dipol und Wasserstoffbrücken, Dichteanomalie, Oberflächenspannung und Lösen von Salzen.",
                en: "Decomposition and formation of water with energy change, oxyhydrogen test, dipole and hydrogen bonds, density anomaly, surface tension and dissolving salts."
              },
              simulations: [
                "wasser"
              ]
            },
            {
              code: "3.5",
              title: {
                de: "Polarität und zwischenmolekulare Kräfte",
                en: "Polarity and intermolecular forces"
              },
              summary: {
                de: "Unpolare und polare Bindung und Ionenbindung über die Elektronegativitätsdifferenz; Van-der-Waals-Kräfte, Dipol-Dipol-Kräfte und Wasserstoffbrücken; Tenside im einfachen Modell.",
                en: "Non-polar, polar and ionic bonds from the electronegativity difference; van der Waals forces, dipole–dipole forces and hydrogen bonds; surfactants in a simple model."
              },
              simulations: [
                "polaritaet",
                "zwischenmolekulare-kraefte",
                "tenside"
              ]
            }
          ]
        },
        {
          code: "4",
          title: {
            de: "Mehr als nur ätzend – Säuren und Laugen",
            en: "More than just corrosive – acids and alkalis"
          },
          summary: {
            de: "Eigenschaften, pH-Wert und Gefahren saurer und alkalischer Lösungen, Säuren und Basen als Protonendonatoren und -akzeptoren sowie die Neutralisation.",
            en: "Properties, pH and hazards of acidic and alkaline solutions, acids and bases as proton donors and acceptors, and neutralisation."
          },
          parts: [
            {
              code: "4.1",
              title: {
                de: "Säuren und Laugen im Alltag",
                en: "Acids and alkalis in everyday life"
              },
              summary: {
                de: "Eigenschaften, Indikatoren und pH-Werte, Herstellung und Verwendung, Gefahren je nach Konzentration, pH-Werte von Reinigungs- und Pflegeprodukten.",
                en: "Properties, indicators and pH values, production and use, hazards depending on concentration, pH of cleaning and care products."
              },
              simulations: [
                "saeuren-laugen",
                "rotkohl"
              ]
            },
            {
              code: "4.2",
              title: {
                de: "Protonenübertragung und Neutralisation",
                en: "Proton transfer and neutralisation"
              },
              summary: {
                de: "Säuren und Basen als Protonendonatoren und -akzeptoren; Neutralisation als Protonenübertragung mit Symbolgleichungen.",
                en: "Acids and bases as proton donors and acceptors; neutralisation as proton transfer with symbol equations."
              },
              simulations: [
                "neutralisation"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Vier verbindliche Rahmenthemen für 7–9 in festgelegter Reihenfolge, ohne Zuordnung zu einzelnen Jahrgängen. Die Lernbereiche tragen die Nummern der Rahmenthemen; die Unterbereiche sind eine eigene Gliederung der Standards. Die Spalte „Mögliche Fachpraxis“ ist nicht verpflichtend.",
        en: "Four compulsory framework topics for grades 7–9 in a fixed order, not assigned to single grades. The units carry the numbers of the framework topics; the sub-units are our own grouping of the standards. The column “possible practical work” is not compulsory."
      }
    },
    {
      grade: 10,
      sourceUrl: "https://www.bildung.bremen.de",
      units: [
        {
          code: "E1",
          title: {
            de: "Atome – die Bausteine unserer Welt",
            en: "Atoms – the building blocks of our world"
          },
          summary: {
            de: "Atombau und Periodensystem, Bindungstypen über die Elektronegativität, zwischenmolekulare Kräfte, Hydrathülle sowie Stoffmenge und Konzentration mit Berechnungen.",
            en: "Atomic structure and periodic table, bond types from electronegativity, intermolecular forces, hydration shell, and amount of substance and concentration with calculations."
          },
          simulations: [
            "atombau",
            "schalenmodell",
            "periodensystem",
            "stoffmenge",
            "konzentration",
            "ionenbindung",
            "metallbindung",
            "elektronenpaarbindung",
            "polaritaet",
            "zwischenmolekulare-kraefte",
            "massenspektrometrie",
            // Entwurf
            "radioaktivitaet",
            // Entwurf
            "atomspektren"
          ]
        },
        {
          code: "E2",
          title: {
            de: "Organische Verbindungen – Eine Vielfalt aus Kohlenstoff, Wasserstoff & Co",
            en: "Organic compounds – a variety from carbon, hydrogen & co."
          },
          summary: {
            de: "Homologe Reihen, Strukturisomerie und IUPAC-Namen, räumlicher Bau der Alkane, funktionelle Gruppen und Eigenschaften sowie die Grundprinzipien der radikalischen Substitution und der elektrophilen Addition.",
            en: "Homologous series, structural isomerism and IUPAC names, shape of alkanes, functional groups and properties, and the basic principles of radical substitution and electrophilic addition."
          },
          simulations: [
            "nachweise",
            "erdoel",
            "molekuelgeometrie",
            "zwischenmolekulare-kraefte",
            "alkane",
            "isomerie",
            "alkene-alkine",
            "alkohole",
            "radikalische-substitution",
            "elektrophile-addition",
            "oxidation-alkohole"
          ]
        },
        {
          code: "E3",
          title: {
            de: "Chemie für mehr Nachhaltigkeit – Erste Einblicke in die Welt der Kunststoffe",
            en: "Chemistry for sustainability – first insights into plastics"
          },
          summary: {
            de: "Konzepte nachhaltiger Chemie, Makromoleküle aus Monomeren, Herstellung von Kunststoffen und Vergleich mit Kunststoffen aus nachwachsenden Rohstoffen.",
            en: "Concepts of sustainable chemistry, macromolecules from monomers, making plastics and comparing them with bio-based plastics."
          },
          simulations: ["kunststoffe", "polymerisation"]
        },
        {
          code: "E4",
          title: {
            de: "Geben und Nehmen – Grundtypen chemischer Reaktionen",
            en: "Give and take – basic types of chemical reactions"
          },
          summary: {
            de: "Säure-Base-Reaktionen nach Brønsted und Redoxreaktionen als Elektronenübertragung im Donator-Akzeptor-Konzept.",
            en: "Acid–base reactions after Brønsted and redox reactions as electron transfer in the donor–acceptor concept."
          },
          parts: [
            {
              code: "E4.A",
              title: {
                de: "Säure-Base-Reaktionen",
                en: "Acid–base reactions"
              },
              summary: {
                de: "Säuren und Basen nach Brønsted, Zusammenhang von Oxonium- und Hydroxid-Ionen-Konzentration mit dem pH-Wert, Neutralisation und Indikatoren.",
                en: "Acids and bases after Brønsted, link between oxonium and hydroxide ion concentration and pH, neutralisation and indicators."
              },
              simulations: [
                "saeuren-laugen",
                "saeurestaerke",
                "neutralisation",
                "titration",
                // Entwurf
                "kalk"
              ]
            },
            {
              code: "E4.B",
              title: {
                de: "Redoxreaktionen und Elektrochemie",
                en: "Redox reactions and electrochemistry"
              },
              summary: {
                de: "Elektronenübertragung, Oxidationszahl, Redoxreihe zur Vorhersage, galvanisches Element, Batterien und Akkus, Wasserelektrolyse und Brennstoffzelle.",
                en: "Electron transfer, oxidation number, redox series for predictions, galvanic cell, batteries and accumulators, electrolysis of water and fuel cell."
              },
              simulations: [
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen",
                "galvanische-zelle",
                "batterien-akkus",
                "brennstoffzelle",
                "elektrolyse"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Am Gymnasium endet die Sekundarstufe I mit Jahrgang 9; die Einführungsphase ist Jahrgang 10. Vier verbindliche Themenbereiche mit wiederholendem und vertiefendem Charakter. Die Themenbereiche sind im Plan nicht nummeriert; E1–E4 und A/B sind eigene Codes (A/B stehen so im Plan).",
        en: "At the Gymnasium lower secondary ends with grade 9; the introductory phase is grade 10. Four compulsory topic areas that revise and deepen. The topic areas are not numbered in the plan; E1–E4 are our own codes (A/B are as in the plan)."
      }
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.bildung.bremen.de",
      units: [
        {
          code: "1",
          title: {
            de: "Ablauf und Steuerung chemischer Reaktionen",
            en: "Course and control of chemical reactions"
          },
          summary: {
            de: "Chemisches Gleichgewicht, Protolysegleichgewichte sowie Reaktionskinetik und Katalyse.",
            en: "Chemical equilibrium, protolysis equilibria, and reaction kinetics and catalysis."
          },
          parts: [
            {
              code: "1.1",
              title: {
                de: "Grundlagen des chemischen Gleichgewichts",
                en: "Basics of chemical equilibrium"
              },
              summary: {
                de: "Umkehrbare Reaktionen und dynamisches Gleichgewicht, Le Chatelier, Massenwirkungsgesetz mit Berechnungen, Haber-Bosch-Verfahren und nachhaltige Chemie; nur LK: Löslichkeitsgleichgewichte.",
                en: "Reversible reactions and dynamic equilibrium, Le Chatelier, law of mass action with calculations, Haber–Bosch process and sustainable chemistry; LK only: solubility equilibria."
              },
              simulations: [
                "gleichgewicht",
                "le-chatelier",
                "haber-bosch",
                "loeslichkeitsprodukt"
              ]
            },
            {
              code: "1.2",
              title: {
                de: "Protolysegleichgewichte",
                en: "Protolysis equilibria"
              },
              summary: {
                de: "Brønsted-Theorie, MWG für Protolysen, Säurestärke, pH bei vollständiger Protolyse, pH-Titration und einfache Titrationskurven; nur LK: Puffer mit Henderson-Hasselbalch, pH schwacher Säuren, mehrprotonige Säuren, Konduktometrie, saure Metall-Aquakomplexe.",
                en: "Brønsted theory, law of mass action for protolysis, acid strength, pH for complete protolysis, pH titration and simple titration curves; LK only: buffers with Henderson–Hasselbalch, pH of weak acids, polyprotic acids, conductometry, acidic metal aqua complexes."
              },
              simulations: [
                "saeurestaerke",
                "ph-wert",
                "titration",
                "leitfaehigkeitstitration",
                "puffer"
              ]
            },
            {
              code: "1.3",
              title: {
                de: "Reaktionskinetik und Katalyse",
                en: "Reaction kinetics and catalysis"
              },
              summary: {
                de: "Reaktionsgeschwindigkeit aus Messwerten, Einfluss von Temperatur, Druck, Konzentration und Zerteilungsgrad, Stoßtheorie, Maxwell-Boltzmann-Verteilung, RGT-Regel und Katalyse; nur LK: Reaktionsordnung, SN1 und SN2.",
                en: "Reaction rate from data, influence of temperature, pressure, concentration and degree of division, collision theory, Maxwell–Boltzmann distribution, the 10-degree rule and catalysis; LK only: reaction order, SN1 and SN2."
              },
              simulations: [
                "reaktionsgeschwindigkeit",
                "katalyse",
                "nukleophile-substitution"
              ]
            }
          ]
        },
        {
          code: "2",
          title: {
            de: "Organische Naturstoffe und nachwachsende Rohstoffe (Wahlthemen)",
            en: "Natural organic substances and renewable raw materials (elective topics)"
          },
          summary: {
            de: "Kohlenhydrate, Aminosäuren und Proteine sowie Fette und Öle; jedes Thema ist ein Wahlthema.",
            en: "Carbohydrates, amino acids and proteins, and fats and oils; each topic is an elective."
          },
          parts: [
            {
              code: "2.1",
              title: {
                de: "Kohlenhydrate (Wahlthema)",
                en: "Carbohydrates (elective)"
              },
              summary: {
                de: "Mono-, Di- und Polysaccharide, Fischer- und Haworth-Projektion, Stereoisomerie, Ringbildung, Fehling-Probe und Polarimeter; nur LK: Drehwinkel-Berechnung, Konformation, Keto-Endiol-Tautomerie.",
                en: "Mono-, di- and polysaccharides, Fischer and Haworth projections, stereoisomerism, ring formation, Fehling's test and polarimeter; LK only: calculations with the rotation angle, conformation, keto–enediol tautomerism."
              },
              simulations: [
                "kohlenhydrate",
                "isomerie",
                "chiralitaet"
              ]
            },
            {
              code: "2.2",
              title: {
                de: "Aminosäuren und Proteine (Wahlthema)",
                en: "Amino acids and proteins (elective)"
              },
              summary: {
                de: "Bau und Stereochemie der Aminosäuren, Peptidbindung, Proteinstrukturen, Denaturierung, Nachweise, Elektrophorese und Dünnschichtchromatografie mit Rf-Werten; nur LK: R/S-Konfiguration.",
                en: "Structure and stereochemistry of amino acids, peptide bond, protein structures, denaturation, tests, electrophoresis and thin-layer chromatography with Rf values; LK only: R/S configuration."
              },
              simulations: [
                "isomerie",
                "chiralitaet",
                "proteine",
                "chromatografie"
              ]
            },
            {
              code: "2.3",
              title: {
                de: "Fette und Öle (Wahlthema)",
                en: "Fats and oils (elective)"
              },
              summary: {
                de: "Bau der Fette, gesättigte und ungesättigte Fettsäuren, Eigenschaften, Kennzahlen, Fetthärtung als Addition und Veresterung.",
                en: "Structure of fats, saturated and unsaturated fatty acids, properties, characteristic numbers, hardening of fats as addition, and esterification."
              },
              simulations: [
                "fette",
                "carbonsaeuren",
                "veresterung"
              ]
            }
          ]
        },
        {
          code: "3",
          title: {
            de: "Energie und Energiespeicherung",
            en: "Energy and energy storage"
          },
          summary: {
            de: "Energetik, Elektrochemie und nachwachsende Rohstoffe gegen den Klimawandel.",
            en: "Energetics, electrochemistry and renewable raw materials against climate change."
          },
          parts: [
            {
              code: "3.1",
              title: {
                de: "Energetik",
                en: "Energetics"
              },
              summary: {
                de: "Innere Energie, Systeme, Reaktions- und Bildungsenthalpie, 1. Hauptsatz, Satz von Hess und Kalorimetrie; nur LK: Entropie, 2. Hauptsatz und Gibbs-Helmholtz-Gleichung.",
                en: "Internal energy, systems, reaction and formation enthalpy, first law, Hess's law and calorimetry; LK only: entropy, second law and the Gibbs–Helmholtz equation."
              },
              simulations: [
                "kalorimetrie",
                "hess",
                "entropie",
                "freie-enthalpie"
              ]
            },
            {
              code: "3.2",
              title: {
                de: "Elektrochemie",
                en: "Electrochemistry"
              },
              summary: {
                de: "Galvanische Zellen und Elektrolysezellen, Standardpotenziale und Spannungsreihe, Alkali-Mangan-Zelle, Blei- und Li-Ionen-Akku, Korrosion; nur LK: Nernst-Gleichung, Konzentrationszelle, Redoxtitration, Faraday-Gesetze und Überspannung.",
                en: "Galvanic and electrolytic cells, standard potentials and electrochemical series, alkaline manganese cell, lead and Li-ion accumulators, corrosion; LK only: Nernst equation, concentration cell, redox titration, Faraday's laws and overpotential."
              },
              simulations: [
                "galvanische-zelle",
                "batterien-akkus",
                "spannungsreihe",
                "elektrolyse",
                "faraday",
                "korrosion",
                "nernst",
                "redoxtitration"
              ]
            },
            {
              code: "3.3",
              title: {
                de: "Mit nachwachsenden Rohstoffen gegen den Klimawandel",
                en: "Renewable raw materials against climate change"
              },
              summary: {
                de: "Photosynthese, Kohlenstoffkreislauf, Treibhauseffekt und Biotreibstoffe mit Umesterung; nur LK: Fischer-Tropsch-Verfahren.",
                en: "Photosynthesis, carbon cycle, greenhouse effect and biofuels with transesterification; LK only: Fischer–Tropsch process."
              },
              simulations: [
                "erdoel",
                "kohlenstoffkreislauf",
                // Entwurf
                "nachhaltigkeit"
              ]
            }
          ]
        },
        {
          code: "4",
          title: {
            de: "Chemie verändert die Welt",
            en: "Chemistry changes the world"
          },
          summary: {
            de: "Kunststoffe, Farbstoffe als Wahlthema und aromatische Systeme im Leistungskurs.",
            en: "Plastics, dyes as an elective, and aromatic systems in the advanced course."
          },
          parts: [
            {
              code: "4.1",
              title: {
                de: "Kunststoffe",
                en: "Plastics"
              },
              summary: {
                de: "Einteilung nach Eigenschaften und Struktur, Polymerisation, Polyaddition und Polykondensation, Recyclingmethoden; nur LK: Mechanismen der radikalischen Polymerisation und der Veresterung, Nanotechnologie.",
                en: "Classification by properties and structure, polymerisation, polyaddition and polycondensation, recycling methods; LK only: mechanisms of radical polymerisation and esterification, nanotechnology."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation",
                "veresterung"
              ]
            },
            {
              code: "4.2",
              title: {
                de: "Pflanzliche und synthetische Farbstoffe (Wahlthema)",
                en: "Plant and synthetic dyes (elective)"
              },
              summary: {
                de: "Farbigkeit als Wechselwirkung von Licht und Materie, Absorptionsspektren, Farbstoffklassen, Mesomerie, Chromophor und Auxochrom, Fotometrie und Lichtreaktion der Photosynthese.",
                en: "Colour as interaction of light and matter, absorption spectra, classes of dyes, mesomerism, chromophore and auxochrome, photometry and the light reaction of photosynthesis."
              },
              simulations: [
                "farbstoffe",
                "fotometrie",
                "benzol-mesomerie"
              ]
            },
            {
              code: "4.3",
              title: {
                de: "Aromatische Systeme in Natur- und Wirkstoffen (nur LK)",
                en: "Aromatic systems in natural products and drugs (LK only)"
              },
              summary: {
                de: "Benzol und Mesomerie, Aromatizität, elektrophile aromatische Substitution, Wirkstoffe und Molecular Modelling; Orbitalmodell des Benzols.",
                en: "Benzene and mesomerism, aromaticity, electrophilic aromatic substitution, active substances and molecular modelling; orbital model of benzene."
              },
              simulations: [
                "benzol-mesomerie",
                "aromatische-substitution",
                // Entwurf
                "orbitalmodell",
                // Entwurf
                "arzneimittel"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Vier Themenbereiche mit je drei Themen; die Kursfolge legt die Fachkonferenz fest, darum keine Zuordnung zu 11 oder 12. Verbindlich für alle Kurse: 1.1–1.3, 3.1–3.3 und 4.1; nur im Leistungskurs zusätzlich 4.3. Aus 2.1, 2.2, 2.3 und 4.2 wählt der Grundkurs ein Thema, der Leistungskurs zwei (Festlegung über einen Schwerpunktkatalog je Abiturjahrgang). Zusätze für den Leistungskurs sind mit „(nur LK)“ gekennzeichnet.",
        en: "Four topic areas with three topics each; the school decides the order, so there is no split into 11 and 12. Compulsory for all courses: 1.1–1.3, 3.1–3.3 and 4.1; the advanced course also takes 4.3. From 2.1, 2.2, 2.3 and 4.2 the basic course picks one topic, the advanced course two (fixed by a list of focus topics for each Abitur year). Additions for the advanced course are marked “(LK only)”."
      }
    }
  ]
};
