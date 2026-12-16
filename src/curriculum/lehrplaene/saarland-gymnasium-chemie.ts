import type { StateCurriculum } from './types';

/**
 * Saarland, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/saarland-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const saarlandGymnasiumChemie: StateCurriculum = {
  id: "saarland-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "saarland-gymnasium",
    en: "saarland-gymnasium"
  },
  state: {
    de: "Saarland",
    en: "Saarland"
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
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "NW5",
          title: {
            de: "NaWi 5: Nährstoffe in Lebensmitteln",
            en: "Integrated science 5: nutrients in food"
          },
          summary: {
            de: "Nährstoffe unterscheiden und mit Stärkenachweis und Fettfleckprobe nachweisen.",
            en: "Distinguishing nutrients and detecting them with the starch test and grease-spot test."
          },
          simulations: [
            "naehrstoffe"
          ]
        },
        {
          code: "NW6",
          title: {
            de: "NaWi 6: Luft als Stoffgemisch",
            en: "Integrated science 6: air as a mixture"
          },
          summary: {
            de: "Zusammensetzung der Luft; Nachweis von Sauerstoff und Kohlenstoffdioxid, auch in der Ausatemluft.",
            en: "Composition of air; tests for oxygen and carbon dioxide, also in exhaled air."
          },
          simulations: [
            "luft",
            // Entwurf
            "zellatmung-fotosynthese"
          ]
        }
      ],
      note: {
        de: "Das Fach Naturwissenschaften der Klassen 5 und 6 ist überwiegend biologisch ausgerichtet; erfasst sind nur die wenigen chemischen Inhalte.",
        en: "The integrated science subject in grades 5 and 6 is mainly biological; only the few chemistry contents are listed."
      }
    },
    {
      grade: 8,
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "A",
          title: {
            de: "A Chemie – eine Naturwissenschaft (10 %)",
            en: "A Chemistry – a natural science (10 %)"
          },
          summary: {
            de: "Sicheres Experimentieren und naturwissenschaftliche Arbeitsweise mit Versuchsprotokoll.",
            en: "Safe experimenting and scientific working with lab reports."
          },
          method: true,
          parts: [
            {
              code: "A.1",
              title: {
                de: "Experimentieren, aber sicher!",
                en: "Experimenting safely"
              },
              summary: {
                de: "Verhaltensregeln, Sicherheitseinrichtungen, GHS-Gefahrensymbole, Gasbrenner, Green Chemistry.",
                en: "Rules of conduct, safety equipment, GHS hazard symbols, gas burner, green chemistry."
              },
              method: true,
              simulations: [
                "gefahrstoffe"
              ]
            },
            {
              code: "A.2",
              title: {
                de: "Naturwissenschaftliches Arbeiten",
                en: "Scientific working"
              },
              summary: {
                de: "Versuchsdurchführung, Beobachtung und Erklärung trennen; Versuchsprotokoll.",
                en: "Separating procedure, observation and explanation; lab report."
              },
              method: true
            }
          ]
        },
        {
          code: "B",
          title: {
            de: "B Stoffe und Stoffgemische (20 %)",
            en: "B Substances and mixtures (20 %)"
          },
          summary: {
            de: "Stoffeigenschaften, Aggregatzustände, undifferenziertes Teilchenmodell, Gemischtypen und Trennverfahren.",
            en: "Properties, states of matter, simple particle model, types of mixtures and separation methods."
          },
          parts: [
            {
              code: "B.1",
              title: {
                de: "Stoffe und Stoffeigenschaften",
                en: "Substances and properties"
              },
              summary: {
                de: "Dichte, Leitfähigkeit, Löslichkeit, Schmelz- und Siedetemperatur, Aggregatzustandsänderungen.",
                en: "Density, conductivity, solubility, melting and boiling points, changes of state."
              },
              simulations: [
                "stoffeigenschaften"
              ]
            },
            {
              code: "B.2",
              title: {
                de: "Das undifferenzierte Teilchenmodell",
                en: "Simple particle model"
              },
              summary: {
                de: "Stoff- und Teilchenebene, Teilchenbewegung, Diffusion und Lösevorgang.",
                en: "Substance and particle level, particle motion, diffusion and dissolving."
              },
              simulations: [
                "aggregatzustaende",
                "loesen-diffusion"
              ]
            },
            {
              code: "B.3",
              title: {
                de: "Stoffgemische und Trennverfahren",
                en: "Mixtures and separation"
              },
              summary: {
                de: "Homogene und heterogene Gemische; Sedimentieren, Filtrieren, Extrahieren, Eindampfen, Destillieren, Chromatografieren.",
                en: "Homogeneous and heterogeneous mixtures; sedimenting, filtering, extracting, evaporating, distilling, chromatography."
              },
              simulations: [
                "trennverfahren",
                "chromatografie"
              ]
            }
          ]
        },
        {
          code: "C",
          title: {
            de: "C Ordnung der Elemente (25 %)",
            en: "C Order of the elements (25 %)"
          },
          summary: {
            de: "Periodensystem als Ordnung, Metalle und Nichtmetalle mit ihren Eigenschaften und Nachweisen.",
            en: "Periodic table as order, metals and non-metals with their properties and tests."
          },
          parts: [
            {
              code: "C.1",
              title: {
                de: "Das Periodensystem – Grundlagen der Ordnung",
                en: "Periodic table – basics of order"
              },
              summary: {
                de: "Elemente, Symbole, Perioden und Hauptgruppen; Atommodell von Dalton.",
                en: "Elements, symbols, periods and main groups; Dalton's atomic model."
              },
              simulations: [
                "schalenmodell",
                "periodensystem"
              ]
            },
            {
              code: "C.2",
              title: {
                de: "Metalle",
                en: "Metals"
              },
              summary: {
                de: "Eigenschaften, edle und unedle Metalle, Legierungen.",
                en: "Properties, noble and base metals, alloys."
              },
              simulations: [
                "metallbindung"
              ]
            },
            {
              code: "C.3",
              title: {
                de: "Nichtmetalle",
                en: "Non-metals"
              },
              summary: {
                de: "Modifikationen, Edelgase, Luft; Glimmspan- und Knallgasprobe.",
                en: "Allotropes, noble gases, air; glowing-splint and oxyhydrogen tests."
              },
              simulations: [
                "periodensystem",
                "nachweise"
              ]
            }
          ]
        },
        {
          code: "D",
          title: {
            de: "D Atommodelle (20 %)",
            en: "D Atomic models (20 %)"
          },
          summary: {
            de: "Vom Rosinenkuchenmodell über den Streuversuch zum Kern-Hülle-Modell, Energiestufen- und Schalenmodell.",
            en: "From the plum-pudding model via the scattering experiment to the nuclear model, energy-level and shell model."
          },
          parts: [
            {
              code: "D.1",
              title: {
                de: "Vom Rosinenkuchenmodell zum Kern-Hülle-Modell",
                en: "From plum pudding to nuclear model"
              },
              summary: {
                de: "Thomson, Streuversuch von Rutherford, Protonen, Neutronen, Isotope, Massenzahl.",
                en: "Thomson, Rutherford scattering, protons, neutrons, isotopes, mass number."
              },
              simulations: [
                "periodensystem",
                "atombau"
              ]
            },
            {
              code: "D.2",
              title: {
                de: "Energiestufenmodell und Schalenmodell",
                en: "Energy-level and shell model"
              },
              summary: {
                de: "Ionisierungsenergie, Energieniveaus, Elektronenkonfiguration, Valenzelektronen.",
                en: "Ionisation energy, energy levels, electron configuration, valence electrons."
              },
              simulations: [
                "schalenmodell",
                "periodensystem"
              ]
            },
            {
              code: "D.3",
              title: {
                de: "Atombau und Periodensystem",
                en: "Atomic structure and periodic table"
              },
              summary: {
                de: "Stellung im Periodensystem aus dem Atombau erklären.",
                en: "Explaining the position in the table from atomic structure."
              },
              simulations: ["periodensystem", "schalenmodell",
                // Entwurf
                "massenspektrometrie"
              ]
            }
          ]
        },
        {
          code: "E",
          title: {
            de: "E Chemische Reaktion (25 %)",
            en: "E Chemical reaction (25 %)"
          },
          summary: {
            de: "Stoff- und Energieumwandlung, Reaktionsgleichung, Redoxreaktion als Sauerstoffübertragung und Erhaltung der Masse.",
            en: "Change of substance and energy, chemical equation, redox as oxygen transfer and conservation of mass."
          },
          parts: [
            {
              code: "E.1",
              title: {
                de: "Stoffumwandlung und Energieumwandlung",
                en: "Change of substance and energy"
              },
              summary: {
                de: "Edukte und Produkte, Reaktionsgleichung, exotherm und endotherm, Aktivierungsenergie, Katalysator, Energiediagramm; Synthese, Analyse, Verbrennung, Redoxreaktion als Sauerstoffübertragung, Sauerstoffaffinitätsreihe.",
                en: "Reactants and products, equations, exothermic and endothermic, activation energy, catalyst, energy diagram; synthesis, analysis, combustion, redox as oxygen transfer, oxygen-affinity series."
              },
              simulations: [
                "chemische-reaktion",
                "aktivierungsenergie",
                "verbrennung",
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen",
                "reaktionsgleichung"
              ]
            },
            {
              code: "E.2",
              title: {
                de: "Erhaltung der Masse",
                en: "Conservation of mass"
              },
              summary: {
                de: "Gesetz der Erhaltung der Masse; Begriff Stoffmenge.",
                en: "Law of conservation of mass; the term amount of substance."
              },
              simulations: [
                "massenerhaltung"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Zeitanteile laut Lehrplan: A 10 %, B 20 %, C 25 %, D 20 %, E 25 %. Basisbegriffe und Kompetenzerwartungen sind verbindlich.",
        en: "Time shares: A 10 %, B 20 %, C 25 %, D 20 %, E 25 %. Key terms and expected competences are binding."
      }
    },
    {
      grade: 9,
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "A",
          title: {
            de: "A Wasser als Lösemittel – saure und alkalische Lösungen (10 %)",
            en: "A Water as solvent – acidic and alkaline solutions (10 %)"
          },
          summary: {
            de: "Wasser als Lösemittel, gesättigte Lösungen, Indikatoren und pH-Wert.",
            en: "Water as solvent, saturated solutions, indicators and pH."
          },
          parts: [
            {
              code: "A.1",
              title: {
                de: "Wasser als Lösemittel",
                en: "Water as solvent"
              },
              summary: {
                de: "Dichteanomalie, Löslichkeit, gesättigte Lösung, Massenkonzentration.",
                en: "Density anomaly, solubility, saturated solution, mass concentration."
              },
              simulations: [
                "wasser",
                "konzentration"
              ]
            },
            {
              code: "A.2",
              title: {
                de: "Saure und alkalische Lösungen",
                en: "Acidic and alkaline solutions"
              },
              summary: {
                de: "Indikatoren, pH-Skala, pH-Meter.",
                en: "Indicators, pH scale, pH meter."
              },
              simulations: [
                "saeuren-laugen"
              ]
            }
          ]
        },
        {
          code: "B",
          title: {
            de: "B Molekülverbindungen (15 %)",
            en: "B Molecular compounds (15 %)"
          },
          summary: {
            de: "Moleküle und Molekülformeln am Beispiel von Wasser, Wasserstoffperoxid und Kohlenstoffoxiden; Treibhauseffekt.",
            en: "Molecules and molecular formulas: water, hydrogen peroxide and carbon oxides; greenhouse effect."
          },
          simulations: ["elektronenpaarbindung", "molekuelgeometrie"]
        },
        {
          code: "C",
          title: {
            de: "C Chemische Reaktion: die Reaktionsgleichung (20 %)",
            en: "C Chemical reaction: the chemical equation (20 %)"
          },
          summary: {
            de: "Formeln über die Wertigkeit, Nomenklatur binärer Verbindungen, Reaktionsgleichungen mit Koeffizienten und Stoffmenge.",
            en: "Formulas from valency, naming binary compounds, equations with coefficients and amount of substance."
          },
          simulations: ["reaktionsgleichung", "stoffmenge",
                // Entwurf
                "technische-verfahren"
              ]
        },
        {
          code: "D",
          title: {
            de: "D Valenzelektronen bestimmen das chemische Verhalten (40 %)",
            en: "D Valence electrons determine chemical behaviour (40 %)"
          },
          summary: {
            de: "Edelgaskonfiguration, Elementfamilien und Salzbildung durch Elektronenübertragung.",
            en: "Noble-gas configuration, element groups and salt formation by electron transfer."
          },
          parts: [
            {
              code: "D.1",
              title: {
                de: "Edelgase und Edelgaskonfiguration",
                en: "Noble gases and configuration"
              },
              summary: {
                de: "Oktettregel und Edelgasregel.",
                en: "Octet rule and noble-gas rule."
              },
              simulations: ["schalenmodell", "ionenbindung"]
            },
            {
              code: "D.2",
              title: {
                de: "Halogene",
                en: "Halogens"
              },
              summary: {
                de: "Eigenschaften und Reaktionen; Halogenwasserstoffe und ihre Säuren.",
                en: "Properties and reactions; hydrogen halides and their acids."
              },
              simulations: ["periodensystem"]
            },
            {
              code: "D.3",
              title: {
                de: "Alkalimetalle und Erdalkalimetalle",
                en: "Alkali and alkaline-earth metals"
              },
              summary: {
                de: "Eigenschaften, Flammenfärbung, Hydroxide und Laugen.",
                en: "Properties, flame colours, hydroxides and alkaline solutions."
              },
              simulations: ["periodensystem", "nachweise", "atomspektren"]
            },
            {
              code: "D.4",
              title: {
                de: "Salzbildung",
                en: "Salt formation"
              },
              summary: {
                de: "Ionenbildung durch Elektronenübertragung (Donator-Akzeptor), Ionenladung, Neutralisation.",
                en: "Ion formation by electron transfer (donor–acceptor), ionic charge, neutralisation."
              },
              simulations: [
                "ionenbindung",
                "neutralisation"
              ]
            }
          ]
        },
        {
          code: "E",
          title: {
            de: "E Chemische Bindung (15 %)",
            en: "E Chemical bonding (15 %)"
          },
          summary: {
            de: "Ionenbindung, Atombindung mit Lewis-Formeln und Metallbindung im Überblick.",
            en: "Ionic bonding, covalent bonding with Lewis formulas and metallic bonding in overview."
          },
          parts: [
            {
              code: "E.1",
              title: {
                de: "Ionenbindung",
                en: "Ionic bonding"
              },
              summary: {
                de: "Ionengitter und elektrostatische Anziehung; Gittermodelle.",
                en: "Ionic lattice and electrostatic attraction; lattice models."
              },
              simulations: ["ionenbindung"]
            },
            {
              code: "E.2",
              title: {
                de: "Atombindung",
                en: "Covalent bonding"
              },
              summary: {
                de: "Bindende und freie Elektronenpaare, Lewis-Formel.",
                en: "Bonding and lone pairs, Lewis formula."
              },
              simulations: [
                "elektronenpaarbindung"
              ]
            },
            {
              code: "E.3",
              title: {
                de: "Übersicht chemische Bindung",
                en: "Overview of bonding"
              },
              summary: {
                de: "Ionen-, Atom- und Metallbindung (Elektronengasmodell) vergleichen.",
                en: "Comparing ionic, covalent and metallic bonding (electron-gas model)."
              },
              simulations: ["ionenbindung", "metallbindung", "elektronenpaarbindung"]
            }
          ]
        }
      ],
      note: {
        de: "Zeitanteile: A 10 %, B 15 %, C 20 %, D 40 %, E 15 %.",
        en: "Time shares: A 10 %, B 15 %, C 20 %, D 40 %, E 15 %."
      }
    },
    {
      grade: 10,
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "A",
          title: {
            de: "A Anorganische Säuren, ihre Salze und Basen (20 %)",
            en: "A Inorganic acids, their salts and bases (20 %)"
          },
          summary: {
            de: "Säure-Base-Konzept nach Arrhenius, wichtige Säuren und ihre Salze, Elektrolyse von Salzlösungen und Ammoniak.",
            en: "Arrhenius acid–base concept, important acids and their salts, electrolysis of salt solutions and ammonia."
          },
          parts: [
            {
              code: "A.1",
              title: {
                de: "Säure-Base-Konzept nach Arrhenius",
                en: "Arrhenius acid–base concept"
              },
              summary: {
                de: "Halogenwasserstoffsäuren, Hydroxide und ihre Dissoziation.",
                en: "Hydrohalic acids, hydroxides and their dissociation."
              },
              simulations: ["saeuren-laugen"]
            },
            {
              code: "A.2",
              title: {
                de: "Anorganische sauerstoffhaltige Säuren",
                en: "Inorganic oxoacids"
              },
              summary: {
                de: "Kohlensäure, Schwefelsäure mit Kontaktverfahren, schweflige Säure, Salpetersäure, Phosphorsäure; Dissoziationsstufen.",
                en: "Carbonic, sulfuric (contact process), sulfurous, nitric and phosphoric acid; dissociation steps."
              },
              simulations: ["saeuren-laugen"]
            },
            {
              code: "A.3",
              title: {
                de: "Salze und Elektrolyse",
                en: "Salts and electrolysis"
              },
              summary: {
                de: "Formeln und Dissoziation der Salze; Elektrolyse binärer Verbindungen und von Salzlösungen mit Elektrodenreaktionen.",
                en: "Formulas and dissociation of salts; electrolysis of binary compounds and salt solutions with electrode reactions."
              },
              simulations: [
                "elektrolyse"
              ]
            },
            {
              code: "A.4",
              title: {
                de: "Ammoniak und Ammoniumverbindungen",
                en: "Ammonia and ammonium compounds"
              },
              summary: {
                de: "Basische Reaktion von Ammoniak, Ammoniumsalze, Ammoniak als Grundchemikalie.",
                en: "Basic reaction of ammonia, ammonium salts, ammonia as a base chemical."
              },
              simulations: ["haber-bosch", "saeuren-laugen"]
            }
          ]
        },
        {
          code: "B",
          title: {
            de: "B Chemisches Rechnen (Stöchiometrie) (15 %)",
            en: "B Chemical calculations (stoichiometry) (15 %)"
          },
          summary: {
            de: "Stoffmenge, Avogadro-Konstante, molare Masse, molares Volumen, Stoffmengen- und Massenkonzentration.",
            en: "Amount of substance, Avogadro constant, molar mass, molar volume, molar and mass concentration."
          },
          simulations: [
            "stoffmenge",
            "molares-volumen"
          ]
        },
        {
          code: "C",
          title: {
            de: "C Wahlthemen (65 %, nur naturwissenschaftlicher Zweig)",
            en: "C Electives (65 %, science track only)"
          },
          summary: {
            de: "Mindestens drei von fünf Wahlthemen mit praktischen Übungen.",
            en: "At least three of five electives with practical work."
          },
          parts: [
            {
              code: "C.1",
              title: {
                de: "Komplexverbindungen (etwa 12 Std.)",
                en: "Complex compounds (about 12 lessons)"
              },
              summary: {
                de: "Zentralteilchen, Liganden, Koordinationszahl, Ligandenaustausch, Chelatkomplexe.",
                en: "Central particle, ligands, coordination number, ligand exchange, chelates."
              },
              simulations: ["komplexe"]
            },
            {
              code: "C.2",
              title: {
                de: "Eisen – Stahl – Aluminium (etwa 20 Std.)",
                en: "Iron – steel – aluminium (about 20 lessons)"
              },
              summary: {
                de: "Hochofen, Roheisen und Stahl; Aluminium als Werkstoff.",
                en: "Blast furnace, pig iron and steel; aluminium as a material."
              },
              simulations: ["metallgewinnung"]
            },
            {
              code: "C.3",
              title: {
                de: "Nanomaterialien (etwa 10 Std.)",
                en: "Nanomaterials (about 10 lessons)"
              },
              summary: {
                de: "Nanostrukturen und Modifikationen des Kohlenstoffs wie Graphen und Nanoröhren.",
                en: "Nanostructures and carbon allotropes such as graphene and nanotubes."
              },
              simulations: ["nanomaterialien"]
            },
            {
              code: "C.4",
              title: {
                de: "Analytische Chemie (etwa 25 Std.)",
                en: "Analytical chemistry (about 25 lessons)"
              },
              summary: {
                de: "Chromatografie mit Rf-Wert, Flammenfärbung, Fällungsreaktionen, Ionentrennungsgang, Gravimetrie, Kolorimetrie und Fotometrie.",
                en: "Chromatography with Rf value, flame tests, precipitation, ion separation scheme, gravimetry, colorimetry and photometry."
              },
              simulations: [
                "chromatografie",
                "atomspektren",
                // Entwurf
                "fotometrie"
              ]
            },
            {
              code: "C.5",
              title: {
                de: "Radioaktivität (etwa 20 Std.)",
                en: "Radioactivity (about 20 lessons)"
              },
              summary: {
                de: "Zerfallsarten, Halbwertszeit, Kernspaltung und Kernfusion, Anwendungen in der Medizin.",
                en: "Decay types, half-life, fission and fusion, medical applications."
              },
              simulations: ["radioaktivitaet"]
            }
          ]
        }
      ],
      note: {
        de: "Naturwissenschaftlicher Zweig: A 20 %, B 15 %, Wahlthemen C 65 % (etwa 60 Stunden, mindestens drei Wahlthemen). Der sprachliche Zweig hat nur A (55 %) und B (45 %) ohne Wahlthemen.",
        en: "Science track: A 20 %, B 15 %, electives C 65 % (about 60 lessons, at least three). The language track has only A (55 %) and B (45 %) without electives."
      }
    },
    {
      grade: 11,
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "A",
          title: {
            de: "A Anorganische Säuren und ihre Salze (20 %)",
            en: "A Inorganic acids and their salts (20 %)"
          },
          summary: {
            de: "Kohlenstoff und seine Oxide, Kohlensäure, Carbonate, Salpeter-, Schwefel- und Phosphorsäure mit technischen Verfahren.",
            en: "Carbon and its oxides, carbonic acid, carbonates, nitric, sulfuric and phosphoric acid with industrial processes."
          },
          parts: [
            {
              code: "A.1",
              title: {
                de: "Kohlenstoff, Kohlenstoffdioxid, Kohlensäure",
                en: "Carbon, carbon dioxide, carbonic acid"
              },
              summary: {
                de: "Modifikationen des Kohlenstoffs, vollständige und unvollständige Verbrennung, Treibhausgas, Kohlensäure als umkehrbare Reaktion.",
                en: "Carbon allotropes, complete and incomplete combustion, greenhouse gas, carbonic acid as reversible reaction."
              },
              simulations: ["kohlenstoffkreislauf"]
            },
            {
              code: "A.2",
              title: {
                de: "Carbonate und Hydrogencarbonate",
                en: "Carbonates and hydrogencarbonates"
              },
              summary: {
                de: "Kalk, Soda, Natron; Neutralisation.",
                en: "Limestone, soda, baking soda; neutralisation."
              },
              simulations: ["kalk"]
            },
            {
              code: "A.3",
              title: {
                de: "Salpetersäure, Schwefelsäure, Phosphorsäure und ihre Salze",
                en: "Nitric, sulfuric, phosphoric acid and salts"
              },
              summary: {
                de: "Doppelkontakt- und Ostwald-Verfahren; Nitrate, Sulfate, Phosphate.",
                en: "Double contact and Ostwald process; nitrates, sulfates, phosphates."
              },
              simulations: ["le-chatelier"]
            }
          ]
        },
        {
          code: "B",
          title: {
            de: "B Bindung und Struktur-Eigenschafts-Beziehungen in Kohlenwasserstoffen und Alkanolen (50 %)",
            en: "B Bonding and structure–property relations in hydrocarbons and alkanols (50 %)"
          },
          summary: {
            de: "Atombindung, zwischenmolekulare Kräfte, Orbitalmodell mit Hybridisierung, Alkane, Alkene, Alkine und Alkanole.",
            en: "Covalent bonding, intermolecular forces, orbital model with hybridisation, alkanes, alkenes, alkynes and alkanols."
          },
          parts: [
            {
              code: "B.1",
              title: {
                de: "Atombindung",
                en: "Covalent bond"
              },
              summary: {
                de: "Elektronegativität, polare Bindung, Lewis-Formel, EPA-Modell.",
                en: "Electronegativity, polar bond, Lewis formula, VSEPR model."
              },
              simulations: [
                "polaritaet",
                "molekuelgeometrie"
              ]
            },
            {
              code: "B.2",
              title: {
                de: "Zwischenmolekulare Kräfte",
                en: "Intermolecular forces"
              },
              summary: {
                de: "Van-der-Waals-Kräfte, Dipol-Dipol-Wechselwirkungen, Wasserstoffbrücken; Siedetemperatur und Löslichkeit.",
                en: "Van der Waals forces, dipole–dipole interactions, hydrogen bonds; boiling point and solubility."
              },
              simulations: [
                "zwischenmolekulare-kraefte"
              ]
            },
            {
              code: "B.3",
              title: {
                de: "Orbitalmodell ohne Hybridisierung",
                en: "Orbital model without hybridisation"
              },
              summary: {
                de: "Atomorbitale, Quantenzahlen, Besetzungsregeln (Hund, Pauli), Molekülorbitale.",
                en: "Atomic orbitals, quantum numbers, filling rules (Hund, Pauli), molecular orbitals."
              },
              simulations: ["orbitalmodell"]
            },
            {
              code: "B.4",
              title: {
                de: "Alkane und ihre Derivate",
                en: "Alkanes and derivatives"
              },
              summary: {
                de: "Homologe Reihe, Nomenklatur, Isomerie.",
                en: "Homologous series, nomenclature, isomerism."
              },
              simulations: [
                "alkane",
                "isomerie"
              ]
            },
            {
              code: "B.5",
              title: {
                de: "Alkene und Alkine und ihre Derivate",
                en: "Alkenes and alkynes and derivatives"
              },
              summary: {
                de: "Mehrfachbindungen, cis-trans-Isomerie, konjugierte Doppelbindungen.",
                en: "Multiple bonds, cis–trans isomerism, conjugated double bonds."
              },
              simulations: [
                "alkene-alkine"
              ]
            },
            {
              code: "B.6",
              title: {
                de: "Alkanole",
                en: "Alkanols"
              },
              summary: {
                de: "Hydroxygruppe, ein- und mehrwertige sowie primäre, sekundäre und tertiäre Alkohole.",
                en: "Hydroxy group, mono- and polyhydric as well as primary, secondary and tertiary alcohols."
              },
              simulations: [
                "alkohole"
              ]
            },
            {
              code: "B.7",
              title: {
                de: "Orbitalmodell mit Hybridisierung",
                en: "Orbital model with hybridisation"
              },
              summary: {
                de: "sp3-, sp2- und sp-Hybridisierung, Sigma- und Pi-Bindungen.",
                en: "sp3, sp2 and sp hybridisation, sigma and pi bonds."
              },
              simulations: ["orbitalmodell"]
            }
          ]
        },
        {
          code: "C",
          title: {
            de: "C Reaktionen der Kohlenwasserstoffe und Alkanole (20 %)",
            en: "C Reactions of hydrocarbons and alkanols (20 %)"
          },
          summary: {
            de: "Radikalische Substitution, Addition und Oxidationsreihe der Alkanole.",
            en: "Radical substitution, addition and oxidation series of alkanols."
          },
          parts: [
            {
              code: "C.1",
              title: {
                de: "Radikalische Substitution",
                en: "Radical substitution"
              },
              summary: {
                de: "Mechanismus mit Start, Kettenreaktion und Abbruch; Halogenalkane.",
                en: "Mechanism with initiation, propagation and termination; haloalkanes."
              },
              simulations: [
                "radikalische-substitution"
              ]
            },
            {
              code: "C.2",
              title: {
                de: "Addition an der Doppelbindung",
                en: "Addition at the double bond"
              },
              summary: {
                de: "Additionsreaktionen der Alkene.",
                en: "Addition reactions of alkenes."
              },
              simulations: ["elektrophile-addition"]
            },
            {
              code: "C.3",
              title: {
                de: "Oxidationsverhalten",
                en: "Oxidation behaviour"
              },
              summary: {
                de: "Verbrennung; Oxidation von Alkanolen zu Alkanalen, Alkanonen und Carbonsäuren mit Oxidationszahlen.",
                en: "Combustion; oxidation of alkanols to alkanals, alkanones and carboxylic acids with oxidation numbers."
              },
              simulations: [
                "oxidation-alkohole"
              ]
            }
          ]
        },
        {
          code: "D",
          title: {
            de: "D Bedeutung und Wirkung von Alkohol (5 %, nur naturwissenschaftlicher Zweig)",
            en: "D Alcohol and its effects (5 %, science track only)"
          },
          summary: {
            de: "Alkoholische Gärung, Wirkung von Ethanol, Promilleberechnung.",
            en: "Alcoholic fermentation, effects of ethanol, blood-alcohol calculation."
          },
          simulations: ["alkohole"]
        },
        {
          code: "E",
          title: {
            de: "E Fossile Brennstoffe und nachwachsende Rohstoffe (5 %, nur naturwissenschaftlicher Zweig)",
            en: "E Fossil fuels and renewable raw materials (5 %, science track only)"
          },
          summary: {
            de: "Kohle, Erdgas, Erdöl, fraktionierte Destillation, Biokraftstoffe, Dünger und Ionennachweise.",
            en: "Coal, natural gas, crude oil, fractional distillation, biofuels, fertilisers and ion tests."
          },
          simulations: [
            "erdoel"
          ]
        }
      ],
      note: {
        de: "Zeitanteile: A 20 %, B 50 %, C 20 %, D 5 %, E 5 %. Der sprachliche Zweig hat nur A (20 %), B (60 %) und C (20 %).",
        en: "Time shares: A 20 %, B 50 %, C 20 %, D 5 %, E 5 %. The language track has only A (20 %), B (60 %) and C (20 %)."
      }
    },
    {
      grade: 12,
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "A",
          title: {
            de: "A Geschwindigkeit chemischer Reaktionen",
            en: "A Rate of chemical reactions"
          },
          summary: {
            de: "Definition der Reaktionsgeschwindigkeit, Einflussgrößen, Stoßtheorie und Katalyse.",
            en: "Definition of reaction rate, influencing factors, collision theory and catalysis."
          },
          parts: [
            {
              code: "A.1",
              title: {
                de: "Reaktionsgeschwindigkeit: Definition",
                en: "Reaction rate: definition"
              },
              summary: {
                de: "Mittlere Reaktionsgeschwindigkeit aus Konzentrations-Zeit-Diagrammen; Geschwindigkeitsgleichung.",
                en: "Average rate from concentration–time graphs; rate equation."
              },
              simulations: [
                "reaktionsgeschwindigkeit"
              ]
            },
            {
              code: "A.2",
              title: {
                de: "Einflussgrößen der Kinetik",
                en: "Factors affecting rate"
              },
              summary: {
                de: "Konzentration, Temperatur (RGT-Regel), Zerteilungsgrad; Stoßtheorie; LK zusätzlich Maxwell-Boltzmann-Verteilung.",
                en: "Concentration, temperature (rule of thumb), surface area; collision theory; advanced also Maxwell–Boltzmann distribution."
              },
              simulations: [
                "reaktionsgeschwindigkeit"
              ]
            },
            {
              code: "A.3",
              title: {
                de: "Katalyse",
                en: "Catalysis"
              },
              summary: {
                de: "Homogene, heterogene und enzymatische Katalyse; Abgaskatalysator.",
                en: "Homogeneous, heterogeneous and enzymatic catalysis; catalytic converter."
              },
              simulations: [
                "katalyse"
              ]
            }
          ]
        },
        {
          code: "B",
          title: {
            de: "B Chemisches Gleichgewicht",
            en: "B Chemical equilibrium"
          },
          summary: {
            de: "Umkehrbare Reaktionen, dynamisches Gleichgewicht, Massenwirkungsgesetz und Prinzip von Le Chatelier.",
            en: "Reversible reactions, dynamic equilibrium, law of mass action and Le Chatelier's principle."
          },
          parts: [
            {
              code: "B.1",
              title: {
                de: "Umkehrbare Reaktionen und Gleichgewicht",
                en: "Reversible reactions and equilibrium"
              },
              summary: {
                de: "Offene und geschlossene Systeme; Modellexperiment zur Gleichgewichtseinstellung.",
                en: "Open and closed systems; model experiment on reaching equilibrium."
              },
              simulations: [
                "gleichgewicht"
              ]
            },
            {
              code: "B.2",
              title: {
                de: "Massenwirkungsgesetz",
                en: "Law of mass action"
              },
              summary: {
                de: "Gleichgewichtskonstante und Rechnungen.",
                en: "Equilibrium constant and calculations."
              },
              simulations: [
                "gleichgewicht"
              ]
            },
            {
              code: "B.3",
              title: {
                de: "Beeinflussung der Gleichgewichtslage",
                en: "Shifting the equilibrium"
              },
              summary: {
                de: "Prinzip von Le Chatelier und Braun; Haber-Bosch-Verfahren (im LK als Basisbegriff, im GK als Beispiel).",
                en: "Le Chatelier–Braun principle; Haber–Bosch process (key term in advanced, example in basic course)."
              },
              simulations: [
                "le-chatelier",
                "haber-bosch"
              ]
            }
          ]
        },
        {
          code: "C",
          title: {
            de: "C Energetische Betrachtung chemischer Reaktionen",
            en: "C Energetics of chemical reactions"
          },
          summary: {
            de: "Erster Hauptsatz, Enthalpie und Kalorimetrie; im Leistungskurs Satz von Hess, Entropie und freie Enthalpie.",
            en: "First law, enthalpy and calorimetry; in the advanced course Hess's law, entropy and free enthalpy."
          },
          parts: [
            {
              code: "C.1",
              title: {
                de: "Energie chemischer Reaktionen",
                en: "Energy of reactions"
              },
              summary: {
                de: "Systeme, innere Energie, erster Hauptsatz.",
                en: "Systems, internal energy, first law."
              },
              simulations: [
                "kalorimetrie"
              ]
            },
            {
              code: "C.2",
              title: {
                de: "Enthalpie",
                en: "Enthalpy"
              },
              summary: {
                de: "Reaktions-, Verbrennungs-, Neutralisations- und Standardbildungsenthalpie, Kalorimetrie; LK zusätzlich Satz von Hess.",
                en: "Reaction, combustion, neutralisation and standard formation enthalpy, calorimetry; advanced also Hess's law."
              },
              simulations: [
                "hess"
              ]
            },
            {
              code: "C.3 (LK)",
              title: {
                de: "Entropie (LK)",
                en: "Entropy (advanced)"
              },
              summary: {
                de: "Entropie als Maß der Unordnung, Standardentropie, zweiter Hauptsatz.",
                en: "Entropy as measure of disorder, standard entropy, second law."
              },
              simulations: [
                "entropie"
              ]
            },
            {
              code: "C.4 (LK)",
              title: {
                de: "Freie Enthalpie (LK)",
                en: "Free enthalpy (advanced)"
              },
              summary: {
                de: "Gibbs-Helmholtz-Gleichung, exergonisch und endergonisch.",
                en: "Gibbs–Helmholtz equation, exergonic and endergonic."
              },
              simulations: [
                "freie-enthalpie"
              ]
            }
          ]
        },
        {
          code: "D",
          title: {
            de: "D Säure-Base-Reaktionen und ihre Anwendungen",
            en: "D Acid–base reactions and applications"
          },
          summary: {
            de: "Brønsted-Theorie, Säurestärke, pH-Berechnung, Titration; im Leistungskurs Puffer und schwache Säuren.",
            en: "Brønsted theory, acid strength, pH calculation, titration; in the advanced course buffers and weak acids."
          },
          parts: [
            {
              code: "D.1",
              title: {
                de: "Säure-Base-Theorie nach Brønsted",
                en: "Brønsted theory"
              },
              summary: {
                de: "Protolyse, korrespondierende Säure-Base-Paare, Ampholyte.",
                en: "Protolysis, conjugate acid–base pairs, ampholytes."
              },
              simulations: [
                "saeurestaerke"
              ]
            },
            {
              code: "D.2",
              title: {
                de: "MWG bei Säure-Base-Reaktionen",
                en: "Mass action in acid–base reactions"
              },
              summary: {
                de: "Autoprotolyse und Ionenprodukt des Wassers.",
                en: "Autoprotolysis and ion product of water."
              },
              simulations: ["ph-wert"]
            },
            {
              code: "D.3",
              title: {
                de: "pH- und pOH-Wert",
                en: "pH and pOH"
              },
              summary: {
                de: "pH-Skala und Berechnung.",
                en: "pH scale and calculation."
              },
              simulations: ["ph-wert"]
            },
            {
              code: "D.4",
              title: {
                de: "Stärke von Säuren und Basen",
                en: "Strength of acids and bases"
              },
              summary: {
                de: "Ks, pKs, Kb, pKb; pH starker Säuren und Basen; Protolyse in Salzlösungen; LK zusätzlich pH schwacher Säuren und Basen sowie saure Aquakomplexe mit koordinativer Bindung.",
                en: "Ka, pKa, Kb, pKb; pH of strong acids and bases; protolysis in salt solutions; advanced also weak acids and bases and acidic aqua complexes with coordinate bonds."
              },
              simulations: [
                "ph-wert",
                "saeurestaerke"
              ]
            },
            {
              code: "D.5 (LK)",
              title: {
                de: "Puffersysteme (LK)",
                en: "Buffer systems (advanced)"
              },
              summary: {
                de: "Henderson-Hasselbalch-Gleichung, Pufferbereich und Pufferpunkt.",
                en: "Henderson–Hasselbalch equation, buffer range and buffer point."
              },
              simulations: [
                "puffer"
              ]
            },
            {
              code: "D.6",
              title: {
                de: "Neutralisation und Säure-Base-Titration",
                en: "Neutralisation and titration"
              },
              summary: {
                de: "Titrationskurven, Indikatoren, Äquivalenzpunkt, pH-Sprung; LK zusätzlich Halbäquivalenzpunkt.",
                en: "Titration curves, indicators, equivalence point, pH jump; advanced also half-equivalence point."
              },
              simulations: [
                "titration",
                "leitfaehigkeitstitration"
              ]
            }
          ]
        },
        {
          code: "E (LK)",
          title: {
            de: "E Lösungsgleichgewichte (LK)",
            en: "E Solubility equilibria (advanced)"
          },
          summary: {
            de: "Löslichkeitsgleichgewichte von Salzen, Löslichkeitsprodukt, Fällung; Salze im Alltag und in Stoffkreisläufen.",
            en: "Solubility equilibria of salts, solubility product, precipitation; salts in everyday life and cycles."
          },
          simulations: [
            "loeslichkeitsprodukt"
          ]
        },
        {
          code: "F",
          title: {
            de: "F Redoxreaktionen und ihre Anwendungen (im GK Themenfeld E)",
            en: "F Redox reactions and applications (basic course field E)"
          },
          summary: {
            de: "Erweiterter Redoxbegriff, Spannungsreihe, galvanische Elemente, Elektrolyse, Brennstoffzelle und Korrosion; im LK zusätzlich Nernst, Faraday, Überspannung und Akkumulatoren.",
            en: "Extended redox concept, electrochemical series, galvanic cells, electrolysis, fuel cell and corrosion; advanced also Nernst, Faraday, overpotential and accumulators."
          },
          parts: [
            {
              code: "F.1",
              title: {
                de: "Erweiterter Redoxbegriff und Redoxgleichungen",
                en: "Extended redox concept and equations"
              },
              summary: {
                de: "Elektronenübergang, Oxidationszahlen, korrespondierende Redoxpaare; LK zusätzlich Redoxtitration.",
                en: "Electron transfer, oxidation numbers, conjugate redox pairs; advanced also redox titration."
              },
              simulations: [
                "oxidationszahlen",
                "redoxtitration"
              ]
            },
            {
              code: "F.2",
              title: {
                de: "Standardpotenziale und Spannungsreihe",
                en: "Standard potentials and series"
              },
              summary: {
                de: "Standardwasserstoffelektrode und elektrochemische Spannungsreihe.",
                en: "Standard hydrogen electrode and electrochemical series."
              },
              simulations: [
                "spannungsreihe"
              ]
            },
            {
              code: "F.3",
              title: {
                de: "Galvanische Elemente",
                en: "Galvanic cells"
              },
              summary: {
                de: "Daniell-Element, Halbzellen, Zellspannung; LK zusätzlich Nernst-Gleichung.",
                en: "Daniell cell, half-cells, cell voltage; advanced also the Nernst equation."
              },
              simulations: [
                "galvanische-zelle",
                "nernst"
              ]
            },
            {
              code: "F.4",
              title: {
                de: "Elektrolysen ohne Überspannung",
                en: "Electrolysis without overpotential"
              },
              summary: {
                de: "Elektrolyse als erzwungene Redoxreaktion; LK zusätzlich Faraday-Gesetze.",
                en: "Electrolysis as forced redox reaction; advanced also Faraday's laws."
              },
              simulations: [
                "elektrolyse",
                "faraday"
              ]
            },
            {
              code: "F.5 (LK)",
              title: {
                de: "Elektrolysen mit Überspannung (LK)",
                en: "Electrolysis with overpotential (advanced)"
              },
              summary: {
                de: "Zersetzungsspannung, Abscheidungspotenzial, Überspannung, Strom-Spannungs-Diagramm, Schmelzflusselektrolyse.",
                en: "Decomposition voltage, deposition potential, overpotential, current–voltage graph, fused-salt electrolysis."
              },
              simulations: [
                "elektrolyse",
                "faraday",
                "metallgewinnung"
              ]
            },
            {
              code: "F.6 (LK)",
              title: {
                de: "Akkumulatoren (LK)",
                en: "Accumulators (advanced)"
              },
              summary: {
                de: "Bleiakkumulator, Lithium-Ionen-Akku, Redox-Flow-Zelle.",
                en: "Lead–acid battery, lithium-ion battery, redox flow cell."
              },
              simulations: [
                "batterien-akkus"
              ]
            },
            {
              code: "F.7",
              title: {
                de: "Brennstoffzelle",
                en: "Fuel cell"
              },
              summary: {
                de: "Aufbau und Funktion (PEMFC); LK auch Direktmethanol-Brennstoffzelle.",
                en: "Structure and function (PEMFC); advanced also direct methanol fuel cell."
              },
              simulations: [
                "brennstoffzelle"
              ]
            },
            {
              code: "F.8",
              title: {
                de: "Korrosion und Korrosionsschutz",
                en: "Corrosion and protection"
              },
              summary: {
                de: "Säure- und Sauerstoffkorrosion, Lokalelement, Opferanode, Verzinken, Eloxieren.",
                en: "Acid and oxygen corrosion, local cell, sacrificial anode, galvanising, anodising."
              },
              simulations: [
                "korrosion"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Themenfelder nach dem Leistungskurs benannt; „(LK)“ = nur Leistungskurs. Grundkurs 1. Halbjahr: A 35 %, B 55 %, C 10 %; 2. Halbjahr: C 20 %, D 50 %, Redox 30 %. Leistungskurs 1. Halbjahr: A 30 %, B 45 %, C 25 %; 2. Halbjahr: D 50 %, E 15 %, F 35 %. Redoxreaktionen werden im 3./4. Halbjahr fortgesetzt.",
        en: "Topic fields named as in the advanced course; \"(LK)\" = advanced only. Redox continues in semesters 3 and 4."
      }
    },
    {
      grade: 13,
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "G",
          title: {
            de: "G Organische Chemie (im GK Themenfeld F)",
            en: "G Organic chemistry (basic course field F)"
          },
          summary: {
            de: "Struktur und Eigenschaften organischer Stoffklassen, Fette und Proteine, Reaktionstypen mit Mechanismen.",
            en: "Structure and properties of organic classes, fats and proteins, reaction types with mechanisms."
          },
          parts: [
            {
              code: "G.1",
              title: {
                de: "Sauerstoff- und stickstoffhaltige organische Verbindungen",
                en: "Oxygen- and nitrogen-containing compounds"
              },
              summary: {
                de: "Alkanole, Alkanale, Alkanone, Carbonsäuren, Ester, Amine; Isomerie und Nomenklatur.",
                en: "Alkanols, alkanals, alkanones, carboxylic acids, esters, amines; isomerism and nomenclature."
              },
              simulations: [
                "carbonsaeuren",
                "veresterung",
                "isomerie",
                "chiralitaet"
              ]
            },
            {
              code: "G.2",
              title: {
                de: "Fette (LK: und Proteine)",
                en: "Fats (advanced: and proteins)"
              },
              summary: {
                de: "Fettsäuren und Fette; LK zusätzlich Aminosäuren, Peptide und Proteinstruktur.",
                en: "Fatty acids and fats; advanced also amino acids, peptides and protein structure."
              },
              simulations: [
                "fette",
                "proteine",
                // Entwurf
                "tenside"
              ]
            },
            {
              code: "G.3",
              title: {
                de: "Anorganische Reaktionstypen in der organischen Chemie",
                en: "Inorganic reaction types in organic chemistry"
              },
              summary: {
                de: "Redox- und Protolysereaktionen organischer Stoffe; Fehling-Probe (LK auch Tollens und Benedict), Acidität.",
                en: "Redox and protolysis of organic substances; Fehling test (advanced also Tollens and Benedict), acidity."
              },
              simulations: ["carbonsaeuren"]
            },
            {
              code: "G.4",
              title: {
                de: "Reaktionen an der C-C-Einfachbindung",
                en: "Reactions at the C–C single bond"
              },
              summary: {
                de: "Mechanismus der radikalischen Substitution; Veresterung; LK zusätzlich Mechanismen der nukleophilen Substitution und der säurekatalysierten Veresterung.",
                en: "Mechanism of radical substitution; esterification; advanced also mechanisms of nucleophilic substitution and acid-catalysed esterification."
              },
              simulations: [
                "carbonsaeuren",
                "veresterung",
                "radikalische-substitution",
                "nukleophile-substitution"
              ]
            },
            {
              code: "G.5",
              title: {
                de: "Reaktionen an der C=C-Doppelbindung",
                en: "Reactions at the C=C double bond"
              },
              summary: {
                de: "Mechanismus der elektrophilen Addition mit Markownikow-Regel; Polymerisation; LK zusätzlich Mechanismus der radikalischen Polymerisation.",
                en: "Mechanism of electrophilic addition with Markovnikov's rule; polymerisation; advanced also mechanism of radical polymerisation."
              },
              simulations: [
                "elektrophile-addition",
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            },
            {
              code: "G.6 (LK)",
              title: {
                de: "Reaktionen am Aromaten (LK)",
                en: "Reactions of aromatics (advanced)"
              },
              summary: {
                de: "Benzol, Mesomerie, elektrophile aromatische Substitution, Seitenkettenhalogenierung (KKK- und SSS-Regel).",
                en: "Benzene, mesomerism, electrophilic aromatic substitution, side-chain halogenation."
              },
              simulations: [
                "benzol-mesomerie",
                "aromatische-substitution"
              ]
            }
          ]
        }
      ],
      note: {
        de: "3./4. Halbjahr: Redoxreaktionen 30 % (siehe Klasse 12) und organische Chemie 70 % (GK Themenfeld F, LK Themenfeld G). Für den Abiturjahrgang 2027 sind die Hinweise zum Orbitalmodell aus der Einführungsphase fakultativ.",
        en: "Semesters 3 and 4: redox 30 % (see grade 12) and organic chemistry 70 %. For the 2027 Abitur, the notes on the orbital model are optional."
      }
    }
  ]
};
