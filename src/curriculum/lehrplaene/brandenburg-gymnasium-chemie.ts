import type { StateCurriculum } from './types';

/**
 * Brandenburg, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/brandenburg-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const brandenburgGymnasiumChemie: StateCurriculum = {
  id: "brandenburg-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "brandenburg-gymnasium",
    en: "brandenburg-gymnasium"
  },
  state: {
    de: "Brandenburg",
    en: "Brandenburg"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "Rahmenlehrplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://bildungsserver.berlin-brandenburg.de/",
      units: [
        {
          code: "1",
          title: {
            de: "Naturwissenschaften 5/6: Stoffe im Alltag",
            en: "Natural Sciences 5/6: substances in everyday life"
          },
          summary: {
            de: "Stoffeigenschaften und Teilchenvorstellung, Stoffklassen und Gefahrstoffe, Reinstoffe, Gemische und Trennverfahren sowie erste Stoffumwandlungen.",
            en: "Properties of substances and the particle idea, classes of substances and hazardous substances, pure substances, mixtures and separation methods, and first changes of substances."
          },
          parts: [
            {
              code: "1.1",
              title: {
                de: "Eigenschaften und Klassifizierung von Stoffen (Themenfeld 3.2)",
                en: "Properties and classification of substances (topic field 3.2)"
              },
              summary: {
                de: "Brennbarkeit, Schmelz- und Siedetemperatur, Löslichkeit, Aggregatzustände mit Teilchenvorstellung; Brennstoffe, Gefahrstoffe, Metalle, Kunststoffe; Gefahrstoffsymbole.",
                en: "Flammability, melting and boiling point, solubility, states of matter with the particle idea; fuels, hazardous substances, metals, plastics; hazard symbols."
              },
              simulations: [
                "stoffeigenschaften",
                "aggregatzustaende",
                "loesen-diffusion"
              ]
            },
            {
              code: "1.2",
              title: {
                de: "Reinstoffe, Stoffgemische und Trennverfahren (Themenfeld 3.2)",
                en: "Pure substances, mixtures and separation methods (topic field 3.2)"
              },
              summary: {
                de: "Lösungen, Sedimentation, Filtration, Papierchromatografie, Eindampfen und Kristallisation.",
                en: "Solutions, sedimentation, filtration, paper chromatography, evaporation and crystallisation."
              },
              simulations: [
                "trennverfahren"
              ]
            },
            {
              code: "1.3",
              title: {
                de: "Stoffumwandlungen (Themenfeld 3.2)",
                en: "Changes of substances (topic field 3.2)"
              },
              summary: {
                de: "Rosten von Eisen und Verbrennung einer Kerze als erste Stoffumwandlungen.",
                en: "Rusting of iron and burning of a candle as first changes of substances."
              },
              simulations: [
                "stoffumwandlung"
              ]
            }
          ]
        },
        {
          code: "2",
          title: {
            de: "Naturwissenschaften 5/6: weitere chemische Inhalte",
            en: "Natural Sciences 5/6: further chemistry content"
          },
          summary: {
            de: "Indikatoren und Nachweise, Kristalle, Nährstoffe und Energiegehalt sowie Werkstoffe in anderen Themenfeldern.",
            en: "Indicators and tests, crystals, nutrients and energy content, and materials in other topic fields."
          },
          parts: [
            {
              code: "2.1",
              title: {
                de: "Indikatoren und Nachweisreaktionen (Themenfeld 3.1)",
                en: "Indicators and tests (topic field 3.1)"
              },
              summary: {
                de: "Rotkohlsaft und Teststreifen als Hilfsmittel, um Unsichtbares nachzuweisen.",
                en: "Red cabbage juice and test strips as aids to detect the invisible."
              },
              simulations: [
                "rotkohl"
              ]
            },
            {
              code: "2.2",
              title: {
                de: "Kristalle (Themenfeld 3.4)",
                en: "Crystals (topic field 3.4)"
              },
              summary: {
                de: "Wachstum, Form und Farbe von Kristallen.",
                en: "Growth, shape and colour of crystals."
              },
              simulations: ["kristalle"]
            },
            {
              code: "2.3",
              title: {
                de: "Nährstoffe und Energie (Themenfeld 3.7)",
                en: "Nutrients and energy (topic field 3.7)"
              },
              summary: {
                de: "Nährstoffnachweise, Energiegehalt und Brennwert von Energieträgern.",
                en: "Tests for nutrients, energy content and calorific value of fuels."
              },
              simulations: [
                "naehrstoffe",
                // Entwurf
                "zellatmung-fotosynthese"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Chemie ist in 5/6 kein eigenes Fach; erfasst sind nur die „Inhalte aus der Chemie“ des Fachs Naturwissenschaften 5/6. In Brandenburg liegen die Jahrgangsstufen 5/6 in der Regel an der Grundschule; Leistungs- und Begabungsklassen an Gymnasien beginnen mit 5. Die Unterbereiche tragen die Themenfeld-Nummern des Plans.",
        en: "Chemistry is not a separate subject in grades 5/6; only the “chemistry content” of the subject Natural Sciences 5/6 is captured. In Brandenburg grades 5/6 are usually part of primary school; special classes for high achievers at Gymnasien start in grade 5. Sub-areas carry the topic-field numbers of the curriculum."
      }
    },
    {
      grade: 7,
      toGrade: 8,
      sourceUrl: "https://bildungsserver.berlin-brandenburg.de/",
      units: [
        {
          code: "3.1",
          title: {
            de: "Faszination Chemie – Feuer, Schall und Rauch",
            en: "Fascination chemistry – fire, bangs and smoke"
          },
          summary: {
            de: "Chemische Reaktion auf Stoff- und Teilchenebene, Energie bei Reaktionen, Massenerhaltung und Oxidation von Metallen und Nichtmetallen.",
            en: "Chemical reactions at substance and particle level, energy in reactions, conservation of mass and oxidation of metals and non-metals."
          },
          parts: [
            {
              code: "3.1.1",
              title: {
                de: "Chemische Reaktion und Energie",
                en: "Chemical reaction and energy"
              },
              summary: {
                de: "Reaktionsenergie, endotherm, exotherm und Aktivierungsenergie.",
                en: "Reaction energy, endothermic, exothermic and activation energy."
              },
              simulations: [
                "chemische-reaktion",
                "aktivierungsenergie",
                // Entwurf
                "gefahrstoffe"
              ]
            },
            {
              code: "3.1.2",
              title: {
                de: "Massenerhaltung und Oxidation",
                en: "Conservation of mass and oxidation"
              },
              summary: {
                de: "Gesetz von der Erhaltung der Masse, Verbrennung von Metallen und Nichtmetallen, Oxide, Wortgleichung.",
                en: "Law of conservation of mass, burning metals and non-metals, oxides, word equations."
              },
              simulations: [
                "verbrennung",
                "massenerhaltung"
              ]
            }
          ]
        },
        {
          code: "3.2",
          title: {
            de: "Das Periodensystem der Elemente – Übersicht und Werkzeug",
            en: "The periodic table – overview and tool"
          },
          summary: {
            de: "Kern-Hülle-Modell und strukturierte Atomhülle, Lewis-Schreibweise und Ordnungsprinzipien des Periodensystems.",
            en: "Nucleus–shell model and structured electron shell, Lewis notation and ordering principles of the periodic table."
          },
          parts: [
            {
              code: "3.2.1",
              title: {
                de: "Atombau",
                en: "Atomic structure"
              },
              summary: {
                de: "Proton, Neutron, Elektron, Isotope, Modell der strukturierten Atomhülle, Valenzelektronen.",
                en: "Proton, neutron, electron, isotopes, model of the structured shell, valence electrons."
              },
              simulations: [
                "atombau",
                "schalenmodell",
                "periodensystem",
                "massenspektrometrie"
              ]
            },
            {
              code: "3.2.2",
              title: {
                de: "Ordnungsprinzipien des Periodensystems",
                en: "Ordering principles of the periodic table"
              },
              summary: {
                de: "Perioden und Hauptgruppen, Metalle, Nichtmetalle und Edelgase, Atommasse.",
                en: "Periods and main groups, metals, non-metals and noble gases, atomic mass."
              },
              simulations: [
                "periodensystem"
              ]
            }
          ]
        },
        {
          code: "3.3",
          title: {
            de: "Gase – zwischen lebensnotwendig und gefährlich",
            en: "Gases – between vital and dangerous"
          },
          summary: {
            de: "Sauerstoff, Wasserstoff und Kohlenstoffdioxid mit Nachweisen, Bestandteile der Luft und Elektronenpaarbindung.",
            en: "Oxygen, hydrogen and carbon dioxide with tests, components of air and covalent bonding."
          },
          parts: [
            {
              code: "3.3.1",
              title: {
                de: "Gase und Luft",
                en: "Gases and air"
              },
              summary: {
                de: "Eigenschaften, Verwendung und Nachweise von O2, H2 und CO2; Sauerstoffgehalt der Luft.",
                en: "Properties, uses and tests of O2, H2 and CO2; oxygen content of air."
              },
              simulations: [
                "nachweise",
                "luft"
              ]
            },
            {
              code: "3.3.2",
              title: {
                de: "Elektronenpaarbindung",
                en: "Covalent bonding"
              },
              summary: {
                de: "Oktettregel, Moleküle und Lewis-Strukturformeln.",
                en: "Octet rule, molecules and Lewis structures."
              },
              simulations: [
                "elektronenpaarbindung"
              ]
            }
          ]
        },
        {
          code: "3.4",
          title: {
            de: "Wasser – eine Verbindung",
            en: "Water – a compound"
          },
          summary: {
            de: "Eigenschaften des Wassers, Bildung und Zerlegung als umkehrbare Reaktion, Reaktionsgleichung, Elektronegativität und Dipol.",
            en: "Properties of water, formation and decomposition as a reversible reaction, chemical equations, electronegativity and dipole."
          },
          parts: [
            {
              code: "3.4.1",
              title: {
                de: "Wasser als Stoff und Lösungsmittel",
                en: "Water as substance and solvent"
              },
              summary: {
                de: "Eigenschaften, Lösungsmittel, Wassernachweis und quantitative Analyse.",
                en: "Properties, solvent, test for water and quantitative analysis."
              },
              simulations: [
                "wasser"
              ]
            },
            {
              code: "3.4.2",
              title: {
                de: "Bildung und Zerlegung, Reaktionsgleichung",
                en: "Formation and decomposition, chemical equation"
              },
              summary: {
                de: "Elektrolytische Zerlegung von Wasser, Umkehrbarkeit und Einführung der Reaktionsgleichung.",
                en: "Electrolysis of water, reversibility and introduction of chemical equations."
              },
              simulations: ["wasser", "reaktionsgleichung"]
            },
            {
              code: "3.4.3",
              title: {
                de: "Molekülbau, Elektronegativität, Dipol",
                en: "Molecular shape, electronegativity, dipole"
              },
              summary: {
                de: "Polare Elektronenpaarbindung, Dipol und Dipol-Dipol-Wechselwirkungen; Ablenkung eines Wasserstrahls.",
                en: "Polar covalent bond, dipole and dipole–dipole interactions; deflecting a stream of water."
              },
              simulations: [
                "polaritaet",
                "zwischenmolekulare-kraefte",
                "molekuelgeometrie"
              ]
            }
          ]
        },
        {
          code: "3.5",
          title: {
            de: "Salze – Gegensätze ziehen sich an",
            en: "Salts – opposites attract"
          },
          summary: {
            de: "Ionenbildung, Ionenbindung, Bau und Eigenschaften von Salzen und ihre Formeln.",
            en: "Ion formation, ionic bonding, structure and properties of salts and their formulae."
          },
          parts: [
            {
              code: "3.5.1",
              title: {
                de: "Ionen und Ionenbindung",
                en: "Ions and ionic bonding"
              },
              summary: {
                de: "Ionenbildung, Ionenkristall und Kristallgitter.",
                en: "Ion formation, ionic crystal and lattice."
              },
              simulations: [
                "ionenbindung"
              ]
            },
            {
              code: "3.5.2",
              title: {
                de: "Eigenschaften und Formeln von Salzen",
                en: "Properties and formulae of salts"
              },
              summary: {
                de: "Leitfähigkeit und Löslichkeit, Flammenfärbung, Summenformel und Wertigkeit.",
                en: "Conductivity and solubility, flame colours, empirical formula and valency."
              },
              simulations: [
                "reaktionsgleichung"
              ]
            }
          ]
        },
        {
          code: "3.6",
          title: {
            de: "Metalle – Schätze der Erde",
            en: "Metals – treasures of the earth"
          },
          summary: {
            de: "Eigenschaften von Metallen und Legierungen, Metallbindung, Metallgewinnung durch Reduktion und Redoxreaktion.",
            en: "Properties of metals and alloys, metallic bonding, extraction of metals by reduction and redox reactions."
          },
          parts: [
            {
              code: "3.6.1",
              title: {
                de: "Eigenschaften und Bau der Metalle",
                en: "Properties and structure of metals"
              },
              summary: {
                de: "Leitfähigkeit, Verformbarkeit, Legierungen, Elektronengas-Modell.",
                en: "Conductivity, ductility, alloys, electron gas model."
              },
              simulations: [
                "metallbindung"
              ]
            },
            {
              code: "3.6.2",
              title: {
                de: "Gewinnung von Metallen und Redoxreaktion",
                en: "Extraction of metals and redox reaction"
              },
              summary: {
                de: "Edle und unedle Metalle, Affinität zu Sauerstoff, Reduktion von Oxiden, Redoxreaktion.",
                en: "Noble and base metals, affinity for oxygen, reduction of oxides, redox reaction."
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
          code: "3.7",
          title: {
            de: "Klare Verhältnisse – Quantitative Betrachtungen",
            en: "Clear proportions – quantitative aspects"
          },
          summary: {
            de: "Stoffmenge und Mol, Atommasse und molare Masse, stöchiometrisches Rechnen und Stoffmengenkonzentration.",
            en: "Amount of substance and mole, atomic and molar mass, stoichiometric calculations and concentration."
          },
          parts: [
            {
              code: "3.7.1",
              title: {
                de: "Stoffmenge und molare Masse",
                en: "Amount of substance and molar mass"
              },
              summary: {
                de: "Mol als Zählmaß, Atommasse, molare Masse; Massen gleicher Stoffmengen vergleichen.",
                en: "The mole as a counting unit, atomic mass, molar mass; comparing masses of equal amounts."
              },
              simulations: [
                "stoffmenge"
              ]
            },
            {
              code: "3.7.2",
              title: {
                de: "Stöchiometrisches Rechnen und Konzentration",
                en: "Stoichiometric calculation and concentration"
              },
              summary: {
                de: "Massenberechnungen bei Reaktionen und Stoffmengenkonzentration wässriger Lösungen.",
                en: "Calculating masses in reactions and concentration of aqueous solutions."
              },
              simulations: [
                "konzentration",
                // Entwurf
                "technische-verfahren",
                "molares-volumen"
              ]
            }
          ]
        },
        {
          code: "3.8",
          title: {
            de: "Säuren und Laugen – echt ätzend",
            en: "Acids and alkalis – truly corrosive"
          },
          summary: {
            de: "Indikatoren und pH-Wert, Bildung saurer und alkalischer Lösungen, Säure-Base-Begriff und Neutralisation.",
            en: "Indicators and pH, forming acidic and alkaline solutions, the acid–base concept and neutralisation."
          },
          parts: [
            {
              code: "3.8.1",
              title: {
                de: "Indikatoren und pH-Wert",
                en: "Indicators and pH"
              },
              summary: {
                de: "Saure, neutrale und alkalische Lösungen mit Indikatoren unterscheiden; pH-Wert als Maß.",
                en: "Distinguishing acidic, neutral and alkaline solutions with indicators; pH as a measure."
              },
              simulations: [
                "neutralisation"
              ]
            },
            {
              code: "3.8.2",
              title: {
                de: "Saure und alkalische Lösungen, Neutralisation",
                en: "Acidic and alkaline solutions, neutralisation"
              },
              summary: {
                de: "Oxide mit Wasser, Säuren mit Metallen und Carbonaten, Oxonium- und Hydroxid-Ionen, Neutralisation.",
                en: "Oxides with water, acids with metals and carbonates, oxonium and hydroxide ions, neutralisation."
              },
              simulations: [
                "saeuren-laugen",
                "kalk"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Chemie beginnt am Gymnasium in 7 (Niveaustufe E in 7, F in 8). Die Inhalte sind für die Doppeljahrgangsstufe verbindlich; je nach Stundenvolumen dürfen in der Übersicht gekennzeichnete Themenfelder auch in 9/10 liegen – welche das sind, ist im gelieferten Text nicht erkennbar (Entwurf, bitte am Lehrplan prüfen). Codes = Themenfeld-Nummern des Plans; Unterbereiche eigene Gliederung.",
        en: "At Gymnasium chemistry starts in grade 7. Contents are binding for the double grade; depending on lesson time, topic fields marked in the overview may move to 9/10 – which ones is not recognisable in the provided text (draft, please check against the curriculum). Codes = topic-field numbers of the curriculum; sub-areas are our own structure."
      }
    },
    {
      grade: 9,
      toGrade: 10,
      sourceUrl: "https://bildungsserver.berlin-brandenburg.de/",
      units: [
        {
          code: "3.9",
          title: {
            de: "Kohlenwasserstoffe – vom Campinggas zum Superbenzin",
            en: "Hydrocarbons – from camping gas to premium petrol"
          },
          summary: {
            de: "Alkane als homologe Reihe mit Isomerie, Nomenklatur und Van-der-Waals-Kräften, Verbrennung und ungesättigte Kohlenwasserstoffe.",
            en: "Alkanes as a homologous series with isomerism, nomenclature and van der Waals forces, combustion and unsaturated hydrocarbons."
          },
          parts: [
            {
              code: "3.9.1",
              title: {
                de: "Alkane: Struktur, Eigenschaften, Nomenklatur",
                en: "Alkanes: structure, properties, nomenclature"
              },
              summary: {
                de: "Homologe Reihe, Isomerie, Van-der-Waals-Kräfte, Halbstrukturformel; Alkane als Lösungsmittel.",
                en: "Homologous series, isomerism, van der Waals forces, condensed formula; alkanes as solvents."
              },
              simulations: [
                "zwischenmolekulare-kraefte",
                "alkane",
                "isomerie"
              ]
            },
            {
              code: "3.9.2",
              title: {
                de: "Verbrennung und ungesättigte Kohlenwasserstoffe",
                en: "Combustion and unsaturated hydrocarbons"
              },
              summary: {
                de: "Verbrennung mit Nachweis der Produkte; Alkene und Alkine mit Doppel- und Dreifachbindung.",
                en: "Combustion with tests for the products; alkenes and alkynes with double and triple bonds."
              },
              simulations: [
                "alkene-alkine",
                "erdoel",
                // Entwurf
                "kohlenstoffkreislauf"
              ]
            }
          ]
        },
        {
          code: "3.10",
          title: {
            de: "Alkohole – vom Holzgeist zum Glycerin",
            en: "Alcohols – from wood spirit to glycerol"
          },
          summary: {
            de: "Herstellung und Struktur der Alkanole, funktionelle Gruppe, Eigenschaften in der homologen Reihe, Wirkung von Alkohol und Oxidation zu Alkanalen.",
            en: "Production and structure of alkanols, functional group, properties within the homologous series, effects of alcohol and oxidation to alkanals."
          },
          parts: [
            {
              code: "3.10.1",
              title: {
                de: "Alkanole und Hydroxygruppe",
                en: "Alkanols and the hydroxy group"
              },
              summary: {
                de: "Vergärung, Struktur und Nomenklatur, Hydrophilie und Hydrophobie, mehrwertige Alkohole, physiologische Wirkung.",
                en: "Fermentation, structure and nomenclature, hydrophilicity and hydrophobicity, polyhydric alcohols, physiological effects."
              },
              simulations: [
                "alkohole"
              ]
            },
            {
              code: "3.10.2",
              title: {
                de: "Oxidation zu Alkanalen",
                en: "Oxidation to alkanals"
              },
              summary: {
                de: "Oxidation eines Alkanols und Nachweis der Aldehydgruppe.",
                en: "Oxidising an alkanol and testing for the aldehyde group."
              },
              simulations: [
                "nachweise",
                "oxidation-alkohole"
              ]
            }
          ]
        },
        {
          code: "3.11",
          title: {
            de: "Organische Säuren – Salatsauce, Entkalker & Co",
            en: "Organic acids – salad dressing, descalers & co"
          },
          summary: {
            de: "Herstellung, Struktur und Eigenschaften der Alkansäuren mit Carboxygruppe, Vergleich mit anorganischen Säuren und Aminosäuren.",
            en: "Production, structure and properties of alkanoic acids with the carboxy group, comparison with inorganic acids, and amino acids."
          },
          parts: [
            {
              code: "3.11.1",
              title: {
                de: "Alkansäuren",
                en: "Alkanoic acids"
              },
              summary: {
                de: "Herstellung von Essig, Carboxygruppe, Eigenschaften in der homologen Reihe und Verwendung.",
                en: "Making vinegar, carboxy group, properties within the homologous series and uses."
              },
              simulations: ["carbonsaeuren"]
            },
            {
              code: "3.11.2",
              title: {
                de: "Organische und anorganische Säuren, Aminosäuren",
                en: "Organic and inorganic acids, amino acids"
              },
              summary: {
                de: "Vergleichende Untersuchung; Aminogruppe und Aminosäuren.",
                en: "Comparative investigation; amino group and amino acids."
              },
              simulations: [
                "proteine"
              ]
            }
          ]
        },
        {
          code: "3.12",
          title: {
            de: "Ester – Vielfalt der Produkte aus Alkoholen und Säuren",
            en: "Esters – variety of products from alcohols and acids"
          },
          summary: {
            de: "Struktur, Synthese und Hydrolyse von Estern als katalysierte, umkehrbare Reaktionen, Fette, Fettsäuren und Seifen.",
            en: "Structure, synthesis and hydrolysis of esters as catalysed, reversible reactions, fats, fatty acids and soaps."
          },
          parts: [
            {
              code: "3.12.1",
              title: {
                de: "Estersynthese und Hydrolyse",
                en: "Ester synthesis and hydrolysis"
              },
              summary: {
                de: "Estergruppe, Kondensation und Hydrolyse als katalysierte umkehrbare Reaktionen, Ester als Lösungsmittel.",
                en: "Ester group, condensation and hydrolysis as catalysed reversible reactions, esters as solvents."
              },
              simulations: [
                "carbonsaeuren"
              ]
            },
            {
              code: "3.12.2",
              title: {
                de: "Fette, Fettsäuren und Seifen",
                en: "Fats, fatty acids and soaps"
              },
              summary: {
                de: "Lipophil und lipophob, Salze der Fettsäuren und Seifenherstellung.",
                en: "Lipophilic and lipophobic, salts of fatty acids and making soap."
              },
              simulations: [
                "fette",
                "tenside"
              ]
            }
          ]
        },
        {
          code: "3.13",
          title: {
            de: "Wahlpflichtfach",
            en: "Elective subject"
          },
          summary: {
            de: "Vertiefendes Angebot über den Regelunterricht hinaus; Themen legt die Fachkonferenz fest.",
            en: "In-depth offer beyond regular lessons; topics are set by the school's subject conference."
          },
          method: true
        }
      ],
      note: {
        de: "Niveaustufe G in 9 und H in 10. Organische Chemie von den Kohlenwasserstoffen bis zu den Estern. Das Wahlpflichtfach (3.13) wird von der Fachkonferenz gestaltet und ist nur erwähnt.",
        en: "Level G in grade 9 and H in grade 10. Organic chemistry from hydrocarbons to esters. The elective subject (3.13) is designed by the school and only mentioned."
      }
    },
    {
      grade: 11,
      sourceUrl: "https://bildungsserver.berlin-brandenburg.de/",
      units: [
        {
          code: "3.2.1",
          title: {
            de: "Proteine (Q1)",
            en: "Proteins (Q1)"
          },
          summary: {
            de: "α-Aminosäuren als Bausteine, Peptidbindung, Strukturebenen und Eigenschaften von Proteinen; im LK Chiralität und Fischer-Projektion.",
            en: "α-amino acids as building blocks, peptide bond, structural levels and properties of proteins; advanced course adds chirality and Fischer projection."
          },
          parts: [
            {
              code: "3.2.1.1",
              title: {
                de: "Aminosäuren",
                en: "Amino acids"
              },
              summary: {
                de: "Struktur, Zwitterion, Löslichkeit und Säure-Base-Verhalten; LK: Chiralität, Fischer-Projektion, Einteilung nach Resten.",
                en: "Structure, zwitterion, solubility and acid–base behaviour; advanced: chirality, Fischer projection, classification by side chains."
              },
              simulations: [
                "isomerie",
                "chiralitaet"
              ]
            },
            {
              code: "3.2.1.2",
              title: {
                de: "Proteine",
                en: "Proteins"
              },
              summary: {
                de: "Peptidbildung und -spaltung, Strukturebenen, Denaturierung, Ninhydrin- und Biuret-Reaktion; LK: planare Peptidbindung.",
                en: "Peptide formation and cleavage, structural levels, denaturation, ninhydrin and biuret tests; advanced: planar peptide bond."
              },
              simulations: [
                "proteine"
              ]
            }
          ]
        },
        {
          code: "3.2.2",
          title: {
            de: "Kunststoffe – problematische Alleskönner (Q1)",
            en: "Plastics – problematic all-rounders (Q1)"
          },
          summary: {
            de: "Einteilung und Eigenschaften, Polymerisation und Polykondensation, Mechanismus der elektrophilen Addition; im LK radikalische Polymerisation und SN; Verwertung.",
            en: "Classification and properties, polymerisation and polycondensation, mechanism of electrophilic addition; advanced course adds radical polymerisation and nucleophilic substitution; recovery."
          },
          parts: [
            {
              code: "3.2.2.1",
              title: {
                de: "Bau, Eigenschaften und Einteilung",
                en: "Structure, properties and classification"
              },
              summary: {
                de: "Thermoplaste, Duroplaste, Elastomere; Verhalten beim Erwärmen; LK: Rohstoffquelle und Abbaubarkeit.",
                en: "Thermoplastics, thermosets, elastomers; behaviour on heating; advanced: raw material source and degradability."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            },
            {
              code: "3.2.2.2",
              title: {
                de: "Vom Monomer zum Polymer",
                en: "From monomer to polymer"
              },
              summary: {
                de: "Vinylchlorid mit Mechanismus der elektrophilen Addition, Polymerisation (PE, PVC), Polykondensation (PET); LK: radikalische Polymerisation, Copolymer, SN, Polyamide.",
                en: "Vinyl chloride with the mechanism of electrophilic addition, polymerisation (PE, PVC), polycondensation (PET); advanced: radical polymerisation, copolymer, nucleophilic substitution, polyamides."
              },
              simulations: [
                "elektrophile-addition",
                "polymerisation",
                "nukleophile-substitution"
              ]
            },
            {
              code: "3.2.2.3",
              title: {
                de: "Verarbeitung und Wiederverwertung",
                en: "Processing and recycling"
              },
              summary: {
                de: "Verarbeitungsverfahren, werkstoffliche, rohstoffliche und thermische Verwertung, nachhaltige Alternativen.",
                en: "Processing methods, mechanical, feedstock and energy recovery, sustainable alternatives."
              },
              simulations: ["kunststoffe"]
            }
          ]
        },
        {
          code: "3.2.3",
          title: {
            de: "Chemische Thermodynamik (Q2)",
            en: "Chemical thermodynamics (Q2)"
          },
          summary: {
            de: "Energiediagramme, 1. Hauptsatz, Kalorimetrie mit Q = m·c·ΔT und Satz von Hess; im LK Entropie, Gibbs-Helmholtz und Gitter- und Hydratationsenthalpie.",
            en: "Energy diagrams, first law, calorimetry with Q = m·c·ΔT and Hess's law; advanced course adds entropy, Gibbs–Helmholtz and lattice and hydration enthalpy."
          },
          parts: [
            {
              code: "3.2.3.1",
              title: {
                de: "Energetische Aspekte und Kalorimetrie",
                en: "Energetic aspects and calorimetry"
              },
              summary: {
                de: "Systeme, Kalorimetrie, molare Standardenthalpien, Satz von Hess; je eine exo- und endotherme Reaktion kalorimetrisch untersuchen.",
                en: "Systems, calorimetry, standard molar enthalpies, Hess's law; investigating one exothermic and one endothermic reaction by calorimetry."
              },
              simulations: [
                "kalorimetrie",
                "hess"
              ]
            },
            {
              code: "3.2.3.2",
              title: {
                de: "Ionensubstanzen und Lösen",
                en: "Ionic substances and dissolving"
              },
              summary: {
                de: "Ionenbindung, Ionengitter, Solvatation; LK: Gitter- und Hydratationsenthalpie.",
                en: "Ionic bonding, ionic lattice, solvation; advanced: lattice and hydration enthalpy."
              },
              simulations: ["hess"]
            },
            {
              code: "3.2.3.3",
              title: {
                de: "Triebkräfte chemischer Reaktionen (nur LK)",
                en: "Driving forces of reactions (advanced course only)"
              },
              summary: {
                de: "Entropie, 2. Hauptsatz, Gibbs-Helmholtz-Gleichung, Grenztemperaturen, freie Standardbildungsenthalpien.",
                en: "Entropy, second law, Gibbs–Helmholtz equation, limiting temperatures, standard free enthalpies of formation."
              },
              simulations: [
                "entropie",
                "freie-enthalpie",
                "reaktionsgeschwindigkeit"
              ]
            }
          ]
        },
        {
          code: "3.2.4",
          title: {
            de: "Reaktionsgeschwindigkeit und Katalyse (Q2)",
            en: "Reaction rate and catalysis (Q2)"
          },
          summary: {
            de: "Einflussfaktoren, Stoßtheorie, RGT-Regel und radikalische Substitution sowie Katalyse; im LK Geschwindigkeitsgesetz und Autokatalyse.",
            en: "Influencing factors, collision theory, the 10-degree rule and radical substitution, and catalysis; advanced course adds rate law and autocatalysis."
          },
          parts: [
            {
              code: "3.2.4.1",
              title: {
                de: "Reaktionsgeschwindigkeit",
                en: "Reaction rate"
              },
              summary: {
                de: "Temperatur, Konzentration und Zerteilungsgrad, Stoßtheorie, RGT-Regel, zeitlicher Verlauf; LK: v = Δc/Δt und v = k·c.",
                en: "Temperature, concentration and degree of division, collision theory, 10-degree rule, time course; advanced: v = Δc/Δt and v = k·c."
              },
              simulations: [
                "reaktionsgeschwindigkeit"
              ]
            },
            {
              code: "3.2.4.2",
              title: {
                de: "Radikalische Substitution",
                en: "Radical substitution"
              },
              summary: {
                de: "Alkane mit Halogenen unter Licht oder Wärme, Mechanismus mit Kettenstart, -fortpflanzung und -abbruch.",
                en: "Alkanes with halogens under light or heat, mechanism with initiation, propagation and termination."
              },
              simulations: [
                "radikalische-substitution"
              ]
            },
            {
              code: "3.2.4.3",
              title: {
                de: "Katalyse",
                en: "Catalysis"
              },
              summary: {
                de: "Wirkungsweise, homogene und heterogene Katalyse, Enzyme, Energieverlauf; LK: Autokatalyse und Oberflächenkatalyse.",
                en: "How catalysts work, homogeneous and heterogeneous catalysis, enzymes, energy profile; advanced: autocatalysis and surface catalysis."
              },
              simulations: [
                "katalyse"
              ]
            }
          ]
        },
        {
          code: "3.2.5",
          title: {
            de: "Chemisches Gleichgewicht (Q2)",
            en: "Chemical equilibrium (Q2)"
          },
          summary: {
            de: "Merkmale, Massenwirkungsgesetz mit Berechnungen, Le Chatelier; im LK Herleitung des MWG, Mechanismus der Estersynthese, Haber-Bosch und Löslichkeitsprodukt.",
            en: "Features, law of mass action with calculations, Le Chatelier; advanced course adds deriving the law of mass action, mechanism of ester synthesis, Haber–Bosch and solubility product."
          },
          parts: [
            {
              code: "3.2.5.1",
              title: {
                de: "Beschreibung des Gleichgewichts und MWG",
                en: "Describing equilibrium and the law of mass action"
              },
              summary: {
                de: "Umkehrbarkeit, Merkmale, Kc berechnen, Gleichgewichtskonzentrationen (Δν = 0, z. B. Estersynthese); LK: MWG aus den Geschwindigkeiten herleiten.",
                en: "Reversibility, features, calculating Kc, equilibrium concentrations (Δν = 0, e.g. ester synthesis); advanced: deriving the law from rates."
              },
              simulations: [
                "gleichgewicht"
              ]
            },
            {
              code: "3.2.5.2",
              title: {
                de: "Beeinflussung des Gleichgewichts",
                en: "Shifting the equilibrium"
              },
              summary: {
                de: "Temperaturabhängigkeit von K, Le Chatelier; LK: säurekatalysierte Estersynthese als Mechanismus, Haber-Bosch-Verfahren.",
                en: "Temperature dependence of K, Le Chatelier; advanced: acid-catalysed ester synthesis as mechanism, Haber–Bosch process."
              },
              simulations: [
                "le-chatelier",
                "veresterung",
                "haber-bosch"
              ]
            },
            {
              code: "3.2.5.3",
              title: {
                de: "Löslichkeitsgleichgewicht (nur LK)",
                en: "Solubility equilibrium (advanced course only)"
              },
              summary: {
                de: "Fällungsreaktionen, Löslichkeitsprodukt und konduktometrische Fällungstitration.",
                en: "Precipitation reactions, solubility product and conductometric precipitation titration."
              },
              simulations: [
                "loeslichkeitsprodukt",
                "leitfaehigkeitstitration"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Am Gymnasium mit Abitur nach 12 sind Q1/Q2 die Jahrgangsstufe 11. Die Zuordnung zu den Kurshalbjahren ist verbindlich (Q1: 3.2.1–3.2.2, Q2: 3.2.3–3.2.5). Grund- und Leistungskurs in einem Eintrag; LK-Zusätze sind gekennzeichnet. Die Wahlpflichtthemen der Einführungsphase (3.1.1–3.1.7) gelten für dreijährige Oberstufen und sind nicht abgebildet.",
        en: "At Gymnasium with Abitur after grade 12, Q1/Q2 are grade 11. Assignment to semesters is binding (Q1: 3.2.1–3.2.2, Q2: 3.2.3–3.2.5). Basic and advanced course in one entry; advanced additions are marked. The elective topics of the introductory phase (3.1.1–3.1.7) apply to three-year upper secondary schools and are not shown."
      }
    },
    {
      grade: 12,
      sourceUrl: "https://bildungsserver.berlin-brandenburg.de/",
      units: [
        {
          code: "3.2.6",
          title: {
            de: "Säure-Base-Reaktionen (Q3)",
            en: "Acid–base reactions (Q3)"
          },
          summary: {
            de: "Brønsted-Theorie, MWG auf Protolysen, Ks/Kb, Autoprotolyse und pH starker Säuren, Titration; im LK schwache Säuren, Titrationskurven, Puffer und Aquakomplexe.",
            en: "Brønsted theory, law of mass action for protolysis, Ka/Kb, autoionisation and pH of strong acids, titration; advanced course adds weak acids, titration curves, buffers and aqua complexes."
          },
          parts: [
            {
              code: "3.2.6.1",
              title: {
                de: "Säure-Base-Theorie nach Brønsted",
                en: "Brønsted acid–base theory"
              },
              summary: {
                de: "Donator-Akzeptor-Prinzip, korrespondierende Paare, Ampholyte, Nachweisreaktionen; LK: mehrstufige Protolyse, induktiver Effekt.",
                en: "Donor–acceptor principle, conjugate pairs, ampholytes, tests; advanced: stepwise protolysis, inductive effect."
              },
              simulations: [
                "nachweise",
                "saeurestaerke"
              ]
            },
            {
              code: "3.2.6.2",
              title: {
                de: "Säure-Base-Gleichgewichte und pH-Wert",
                en: "Acid–base equilibria and pH"
              },
              summary: {
                de: "Ks, Kb, pKs, pKb, Ionenprodukt des Wassers, pH bei vollständiger Protolyse; LK: pOH, pH schwacher Säuren, pH von Salzlösungen, Aquakomplexe.",
                en: "Ka, Kb, pKa, pKb, ion product of water, pH for complete protolysis; advanced: pOH, pH of weak acids, pH of salt solutions, aqua complexes."
              },
              simulations: [
                "ph-wert"
              ]
            },
            {
              code: "3.2.6.3",
              title: {
                de: "Titration und Puffer",
                en: "Titration and buffers"
              },
              summary: {
                de: "Säure-Base-Titration mit Indikator; LK: Titrationskurven ein- und mehrprotoniger Säuren, Halbäquivalenzpunkt, Puffer ohne Berechnungen.",
                en: "Acid–base titration with indicator; advanced: titration curves of mono- and polyprotic acids, half-equivalence point, buffers without calculations."
              },
              simulations: [
                "titration",
                "puffer"
              ]
            }
          ]
        },
        {
          code: "3.2.7",
          title: {
            de: "Indikatorfarbstoffe (Q3, nur LK)",
            en: "Indicator dyes (Q3, advanced course only)"
          },
          summary: {
            de: "Licht und Farbe, aromatisches System und elektrophile Substitution, Struktur und Farbigkeit, Indikatoren nach Brønsted und Chromatografie.",
            en: "Light and colour, aromatic systems and electrophilic substitution, structure and colour, indicators according to Brønsted and chromatography."
          },
          parts: [
            {
              code: "3.2.7.1",
              title: {
                de: "Licht und Farbe",
                en: "Light and colour"
              },
              summary: {
                de: "Elektromagnetische Strahlung, Absorption und Reflexion, Energiestufenmodell, Absorptionsspektrum.",
                en: "Electromagnetic radiation, absorption and reflection, energy level model, absorption spectrum."
              },
              simulations: ["fotometrie", "farbstoffe", "atomspektren"]
            },
            {
              code: "3.2.7.2",
              title: {
                de: "Aromaten und elektrophile Substitution",
                en: "Aromatics and electrophilic substitution"
              },
              summary: {
                de: "Aromatisches System, Mesomeriemodell, elektrophile Erstsubstitution am Aromaten.",
                en: "Aromatic system, resonance model, first electrophilic substitution on an aromatic ring."
              },
              simulations: [
                "benzol-mesomerie",
                "aromatische-substitution",
                // Entwurf
                "orbitalmodell"
              ]
            },
            {
              code: "3.2.7.3",
              title: {
                de: "Struktur und Farbigkeit von Indikatorfarbstoffen",
                en: "Structure and colour of indicator dyes"
              },
              summary: {
                de: "Konjugierte Systeme, Chromophore und Auxochrome, Triphenylmethan- und Azofarbstoff, Indikatorsäure und -base, Chromatografie mit Rf-Wert.",
                en: "Conjugated systems, chromophores and auxochromes, triphenylmethane and azo dye, indicator acid and base, chromatography with Rf value."
              },
              simulations: [
                "farbstoffe",
                "chromatografie"
              ]
            }
          ]
        },
        {
          code: "3.2.8",
          title: {
            de: "Redoxreaktionen (Q3)",
            en: "Redox reactions (Q3)"
          },
          summary: {
            de: "Oxidationszahlen, Redoxgleichungen anorganischer und organischer Reaktionen und Oxidationsreihe der Alkanole; im LK Oxidationsstufen aus dem Atombau, Disproportionierung.",
            en: "Oxidation numbers, redox equations of inorganic and organic reactions and the oxidation series of alkanols; advanced course adds oxidation states from atomic structure, disproportionation."
          },
          parts: [
            {
              code: "3.2.8.1",
              title: {
                de: "Oxidationszahlen und Redoxgleichungen",
                en: "Oxidation numbers and redox equations"
              },
              summary: {
                de: "Regeln, korrespondierende Redoxpaare, Elektronendonator und -akzeptor; Metalle aus Metallsalzlösungen abscheiden.",
                en: "Rules, conjugate redox pairs, electron donor and acceptor; depositing metals from metal salt solutions."
              },
              simulations: [
                "oxidationszahlen",
                // Entwurf
                "redoxtitration"
              ]
            },
            {
              code: "3.2.8.2",
              title: {
                de: "Organische Redoxreaktionen",
                en: "Organic redox reactions"
              },
              summary: {
                de: "Oxidationsreihe vom Alkanol zur Alkansäure, Nachweis reduzierender Wirkung.",
                en: "Oxidation series from alkanol to alkanoic acid, test for reducing properties."
              },
              simulations: ["oxidation-alkohole"]
            },
            {
              code: "3.2.8.3",
              title: {
                de: "Oxidationsstufen und Atombau (nur LK)",
                en: "Oxidation states and atomic structure (advanced course only)"
              },
              summary: {
                de: "Bohr-Sommerfeld-Modell, Disproportionierung und Synproportionierung.",
                en: "Bohr–Sommerfeld model, disproportionation and comproportionation."
              },
              simulations: ["oxidationszahlen", "atomspektren"]
            }
          ]
        },
        {
          code: "3.2.9",
          title: {
            de: "Elektrochemie (Q4)",
            en: "Electrochemistry (Q4)"
          },
          summary: {
            de: "Galvanische Zellen, Spannungsreihe, Spannungsquellen, Korrosion und Elektrolyse; im LK Nernst-Gleichung, Konzentrationszelle, Faraday-Gesetz, Zersetzungs- und Überspannung, Nanomaterialien.",
            en: "Galvanic cells, electrochemical series, power sources, corrosion and electrolysis; advanced course adds Nernst equation, concentration cell, Faraday's law, decomposition voltage and overpotential, nanomaterials."
          },
          parts: [
            {
              code: "3.2.9.1",
              title: {
                de: "Galvanische Zellen und Spannungsreihe",
                en: "Galvanic cells and electrochemical series"
              },
              summary: {
                de: "Bau eines galvanischen Elements, Standardwasserstoffelektrode, Spannungsreihe, Zellspannung unter Standardbedingungen; LK: Nernst-Gleichung für Metall/Metall-Ion, Konzentrationszelle.",
                en: "Building a galvanic cell, standard hydrogen electrode, electrochemical series, standard cell voltage; advanced: Nernst equation for metal/metal ion, concentration cell."
              },
              simulations: [
                "galvanische-zelle",
                "spannungsreihe",
                "nernst"
              ]
            },
            {
              code: "3.2.9.2",
              title: {
                de: "Elektrochemische Spannungsquellen",
                en: "Electrochemical power sources"
              },
              summary: {
                de: "Arten von Batterien, Akkumulatoren und Brennstoffzellen.",
                en: "Types of batteries, accumulators and fuel cells."
              },
              simulations: [
                "batterien-akkus",
                "brennstoffzelle"
              ]
            },
            {
              code: "3.2.9.3",
              title: {
                de: "Korrosion und Korrosionsschutz",
                en: "Corrosion and corrosion protection"
              },
              summary: {
                de: "Lokalelement, Sauerstoff- und Säurekorrosion, Opferanode; LK: superhydrophobe Nanobeschichtung.",
                en: "Local cell, oxygen and acid corrosion, sacrificial anode; advanced: superhydrophobic nano-coating."
              },
              simulations: [
                "korrosion"
              ]
            },
            {
              code: "3.2.9.4",
              title: {
                de: "Elektrolyse",
                en: "Electrolysis"
              },
              summary: {
                de: "Grundlagen und eine technische Elektrolyse; LK: Elektrolyse einer wässrigen Lösung, 1. Faraday-Gesetz, Zersetzungs- und Überspannung.",
                en: "Basics and one technical electrolysis; advanced: electrolysis of an aqueous solution, Faraday's first law, decomposition voltage and overpotential."
              },
              simulations: [
                "elektrolyse",
                "faraday"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Q3/Q4 sind am Gymnasium die Jahrgangsstufe 12 (Q3: 3.2.6–3.2.8, Q4: 3.2.9). Das Themenfeld 3.2.7 Indikatorfarbstoffe gehört nur zum Leistungskurs. LK-Zusätze sind gekennzeichnet.",
        en: "Q3/Q4 are grade 12 at Gymnasium (Q3: 3.2.6–3.2.8, Q4: 3.2.9). Topic field 3.2.7 indicator dyes belongs to the advanced course only. Advanced additions are marked."
      }
    }
  ]
};
