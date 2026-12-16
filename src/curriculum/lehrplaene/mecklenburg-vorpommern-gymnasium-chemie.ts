import type { StateCurriculum } from './types';

/**
 * Mecklenburg-Vorpommern, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/mecklenburg-vorpommern-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 *
 * Drei Rahmenpläne: Naturwissenschaften Orientierungsstufe 5/6 (Erprobungsfassung
 * 2010, nur die chemischen Anteile), Chemie Sekundarstufe I (2021, Klassen 8–10)
 * und Chemie Qualifikationsphase der gymnasialen Oberstufe (Erprobungsfassung 2022,
 * Jahrgangsstufen 11/12 mit Grund- und Leistungskurs in einem Eintrag).
 */
export const mecklenburgVorpommernGymnasiumChemie: StateCurriculum = {
  id: "mecklenburg-vorpommern-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "mecklenburg-vorpommern-gymnasium",
    en: "mecklenburg-western-pomerania-gymnasium"
  },
  state: {
    de: "Mecklenburg-Vorpommern",
    en: "Mecklenburg-Western Pomerania"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "Rahmenplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.bildung-mv.de/",
      units: [
        {
          code: "NW5.2.2",
          title: {
            de: "NaWi 5/6: Eigenschaften des Wassers",
            en: "Integrated science 5/6: properties of water"
          },
          summary: {
            de: "Eigenschaften des Wassers, Temperaturverläufe messen, Aggregatzustände und Volumenänderung im Teilchenmodell deuten, Anomalie des Wassers; Stoffe mit Wasser mischen, Stoffgemische mit geeigneten Verfahren trennen.",
            en: "Properties of water, measuring temperature curves, explaining states of matter and changes in volume with the particle model, the anomaly of water; mixing substances with water, separating mixtures with suitable methods."
          },
          simulations: [
            "aggregatzustaende",
            "loesen-diffusion",
            "stoffeigenschaften",
            "trennverfahren",
            // Entwurf
            "kristalle"
          ]
        },
        {
          code: "NW5.3.2",
          title: {
            de: "NaWi 5/6: Eigenschaften der Luft",
            en: "Integrated science 5/6: properties of air"
          },
          summary: {
            de: "Hauptbestandteile und Eigenschaften der Luft im Versuch, Bedingungen für das Entzünden und Löschen von Feuer, Brandschutz, Versuch von Priestley.",
            en: "Main components and properties of air in experiments, conditions for starting and putting out a fire, fire safety, Priestley's experiment."
          },
          simulations: [
            "luft"
          ]
        },
        {
          code: "NW5.3.3",
          title: {
            de: "NaWi 5/6: Lebensraum Luft",
            en: "Integrated science 5/6: air as a habitat"
          },
          summary: {
            de: "Chemischer Anteil: im Versuch zeigen, dass Atmung und Verbrennung Sauerstoff brauchen; Atmung von Tieren und Pflanzen vergleichen. Die übrigen Inhalte sind biologisch.",
            en: "Chemistry part: showing by experiment that breathing and burning need oxygen; comparing respiration of animals and plants. The other contents are biological."
          },
          simulations: [
            "luft",
            // Entwurf
            "stoffumwandlung",
            "zellatmung-fotosynthese"
          ]
        },
        {
          code: "NW5.6.2",
          title: {
            de: "NaWi 5/6: Natur der Pflanzen",
            en: "Integrated science 5/6: the nature of plants"
          },
          summary: {
            de: "Chemischer Anteil: Stärke in Pflanzenteilen nachweisen. Die übrigen Inhalte (Organe, Zellen, Mikroskop) sind biologisch.",
            en: "Chemistry part: testing plant parts for starch. The other contents (organs, cells, microscope) are biological."
          },
          simulations: [
            "naehrstoffe"
          ]
        }
      ],
      note: {
        de: "Fach Naturwissenschaften der Orientierungsstufe (Rahmenplan Erprobungsfassung 2010, laut Titel für Integrierte Gesamtschule und Regionale Schule); überwiegend biologisch und physikalisch, erfasst sind nur die chemischen Anteile. Wo Biologie und Physik als getrennte Fächer unterrichtet werden, gilt dieser Plan nicht. Codes = Kapitelnummern des Plans mit vorangestelltem NW. Entwurf, bitte am Lehrplan prüfen.",
        en: "Integrated science in the orientation stage (framework curriculum, trial version 2010, according to its title for comprehensive and regional schools); mainly biology and physics, only the chemistry parts are listed. Where biology and physics are taught as separate subjects, this curriculum does not apply. Codes = chapter numbers of the curriculum prefixed with NW. Draft, please check against the curriculum."
      }
    },
    {
      grade: 8,
      sourceUrl: "https://www.bildung-mv.de/",
      units: [
        {
          code: "8.1",
          title: {
            de: "Einführung in die Naturwissenschaft Chemie",
            en: "Introduction to chemistry as a natural science"
          },
          summary: {
            de: "Chemie als Naturwissenschaft, sicheres Experimentieren, Stoffeigenschaften, Teilchenmodell, Trennverfahren und erste Merkmale chemischer Reaktionen (ca. 20 Std.).",
            en: "Chemistry as a science, safe experimenting, properties of substances, particle model, separation methods and first features of chemical reactions (approx. 20 lessons)."
          },
          parts: [
            {
              code: "8.1.1",
              title: {
                de: "Chemie – was ist das? Sicherheit im Chemieunterricht",
                en: "What is chemistry? Safety in the chemistry lab"
              },
              summary: {
                de: "Bedeutung der Chemie, Gefahrstoffsymbole, Umgang mit Chemikalien, Grundregeln beim Experimentieren, Laborgeräte und Gasbrenner mit Flammenarten.",
                en: "Role of chemistry, hazard symbols, handling chemicals, basic lab rules, lab equipment and the gas burner with its flame types."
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
                de: "Stoffe an Eigenschaften wie Aggregatzustand, Löslichkeit, Brennbarkeit, Dichte, Schmelz- und Siedetemperatur, Härte und Leitfähigkeit erkennen und ordnen.",
                en: "Identifying and classifying substances by properties such as state, solubility, flammability, density and conductivity."
              },
              simulations: [
                "stoffeigenschaften"
              ]
            },
            {
              code: "8.1.3",
              title: {
                de: "Teilchenmodell",
                en: "Particle model"
              },
              summary: {
                de: "Aufbau der Stoffe aus Teilchen; Aggregatzustandsänderungen mit dem Teilchenmodell deuten.",
                en: "Matter made of particles; explaining changes of state with the particle model."
              },
              simulations: [
                "aggregatzustaende",
                "loesen-diffusion"
              ]
            },
            {
              code: "8.1.4",
              title: {
                de: "Stoffgemische und Trennverfahren",
                en: "Mixtures and separation methods"
              },
              summary: {
                de: "Reinstoffe und Gemische unterscheiden und durch Sieben, Dekantieren, Filtrieren, Eindampfen, Destillieren, Chromatografieren und Adsorbieren trennen.",
                en: "Distinguishing pure substances and mixtures and separating them by sieving, decanting, filtration, evaporation, distillation, chromatography and adsorption."
              },
              simulations: [
                "stoffeigenschaften",
                "trennverfahren",
                "chromatografie"
              ]
            },
            {
              code: "8.1.5",
              title: {
                de: "Protokoll",
                en: "Lab report"
              },
              summary: {
                de: "Versuche planen, beobachten und im Protokoll festhalten.",
                en: "Planning experiments, observing and recording them in a lab report."
              },
              method: true
            },
            {
              code: "8.1.6",
              title: {
                de: "Chemische Reaktion",
                en: "Chemical reaction"
              },
              summary: {
                de: "Stoffumwandlung und Energieumwandlung als Merkmale der chemischen Reaktion; Abgrenzung zu physikalischen Vorgängen.",
                en: "Change of substances and conversion of energy as features of a chemical reaction; distinction from physical processes."
              },
              simulations: [
                "chemische-reaktion"
              ]
            }
          ]
        },
        {
          code: "8.2",
          title: {
            de: "Metalle und das Periodensystem der Elemente",
            en: "Metals and the periodic table"
          },
          summary: {
            de: "Atombau im Kern-Hülle- und Schalenmodell, Aufbau des PSE, Bildung von Metall-Ionen und Metallbindung (ca. 10 Std.).",
            en: "Atomic structure in the nucleus–shell and shell models, layout of the periodic table, formation of metal ions and metallic bonding (approx. 10 lessons)."
          },
          parts: [
            {
              code: "8.2.1",
              title: {
                de: "Metalle: Einteilung, Eigenschaften und Verwendung",
                en: "Metals: classification, properties and uses"
              },
              summary: {
                de: "Leicht- und Schwermetalle, unedle und edle Metalle, Legierungen; gemeinsame Eigenschaften der Metalle.",
                en: "Light and heavy metals, base and noble metals, alloys; common properties of metals."
              },
              simulations: ["metallbindung", "redoxreihe"]
            },
            {
              code: "8.2.2",
              title: {
                de: "Bau der Metalle und Periodensystem",
                en: "Structure of metals and the periodic table"
              },
              summary: {
                de: "Kern-Hülle- und Schalenmodell, Atomverband und Kugelpackung; Elemente und Symbole, Zusammenhang zwischen Atombau und Stellung im PSE, Bildung positiv und negativ geladener Ionen.",
                en: "Nucleus–shell and shell model, atomic lattice and sphere packing; elements and symbols, link between atomic structure and position in the periodic table, formation of positive and negative ions."
              },
              simulations: [
                "atombau",
                "schalenmodell",
                "periodensystem"
              ]
            },
            {
              code: "8.2.3",
              title: {
                de: "Metallbindung",
                en: "Metallic bonding"
              },
              summary: {
                de: "Metallbindung als chemische Bindung; Leitfähigkeit, Verformbarkeit und Glanz daraus ableiten.",
                en: "Metallic bonding as a chemical bond; deriving conductivity, malleability and lustre from it."
              },
              simulations: [
                "metallbindung"
              ]
            }
          ]
        },
        {
          code: "8.3",
          title: {
            de: "Kontext: Warum fließt Strom durch Kabel?",
            en: "Context: why does current flow through cables?"
          },
          summary: {
            de: "Fächerübergreifend mit Physik: Stromleiter und Isolierungen, Metallgitter, Atombau und Aluminium-Ion, Modell des elektrischen Stroms in Metallen und Leitfähigkeit (ca. 2 Std., Physik 4 Std.).",
            en: "Cross-curricular with physics: conductors and insulation, metal lattices, atomic structure and the aluminium ion, model of electric current in metals and conductivity (approx. 2 lessons, physics 4 lessons)."
          },
          simulations: [
            "schalenmodell",
            "periodensystem",
            "metallbindung"
          ]
        },
        {
          code: "8.4",
          title: {
            de: "Luft und Sauerstoff",
            en: "Air and oxygen"
          },
          summary: {
            de: "Zusammensetzung der Luft, Sauerstoff, Atombindung, Reaktionen von Metallen mit Sauerstoff, Massenerhaltung, Redoxreaktionen und Stoffmenge (ca. 14 Std.).",
            en: "Composition of air, oxygen, covalent bonding, reactions of metals with oxygen, conservation of mass, redox reactions and amount of substance (approx. 14 lessons)."
          },
          parts: [
            {
              code: "8.4.1",
              title: {
                de: "Luft als Stoffgemisch",
                en: "Air as a mixture"
              },
              summary: {
                de: "Zusammensetzung der Luft und Bedeutung ihrer Bestandteile; Reinhaltung der Luft.",
                en: "Composition of air and the role of its components; keeping air clean."
              },
              simulations: [
                "verbrennung"
              ]
            },
            {
              code: "8.4.2",
              title: {
                de: "Sauerstoff",
                en: "Oxygen"
              },
              summary: {
                de: "Darstellung, Eigenschaften und Nachweis von Sauerstoff; Bau des Moleküls mit Atombindung und Elektronenschreibweise.",
                en: "Preparation, properties and test for oxygen; structure of the molecule with covalent bond and electron notation."
              },
              simulations: [
                "elektronenpaarbindung",
                "nachweise"
              ]
            },
            {
              code: "8.4.3",
              title: {
                de: "Reaktion von Metallen mit Sauerstoff",
                en: "Reaction of metals with oxygen"
              },
              summary: {
                de: "Metalloxide benennen, Wortgleichungen und Reaktionsgleichungen aufstellen, Begriff chemische Verbindung, Gesetz von der Erhaltung der Masse.",
                en: "Naming metal oxides, writing word and chemical equations, the term compound, law of conservation of mass."
              },
              simulations: [
                "stoffeigenschaften",
                "verbrennung",
                "massenerhaltung",
                "reaktionsgleichung"
              ]
            },
            {
              code: "8.4.4",
              title: {
                de: "Oxidation, Reduktion und Redoxreaktion",
                en: "Oxidation, reduction and redox reaction"
              },
              summary: {
                de: "Redoxreaktion mit Teilreaktionen, z. B. Kupfer(II)-oxid mit Eisen, Zink oder Kohlenstoff; Bedeutung für die Metallgewinnung.",
                en: "Redox reaction with partial reactions, e.g. copper(II) oxide with iron, zinc or carbon; role in obtaining metals."
              },
              simulations: [
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen",
                "metallgewinnung"
              ]
            },
            {
              code: "8.4.5",
              title: {
                de: "Quantitative Betrachtungen",
                en: "Quantitative aspects"
              },
              summary: {
                de: "Atommasse, Stoffmenge und molare Masse mit Symbol und Einheit; stöchiometrisches Rechnen.",
                en: "Atomic mass, amount of substance and molar mass with symbol and unit; stoichiometric calculations."
              },
              simulations: [
                "stoffmenge",
                // Entwurf
                "technische-verfahren",
                // Entwurf
                "massenspektrometrie"
              ]
            }
          ]
        },
        {
          code: "8.5",
          title: {
            de: "Wasserstoff und Wasser",
            en: "Hydrogen and water"
          },
          summary: {
            de: "Wasserstoff und Wasser: Darstellung, Nachweis, Bau, polare Atombindung, Dipol, Lösungsvorgang und Bildung bzw. Zerlegung von Wasser (ca. 10 Std.).",
            en: "Hydrogen and water: preparation, tests, structure, polar covalent bond, dipole, dissolving, formation and decomposition of water (approx. 10 lessons)."
          },
          parts: [
            {
              code: "8.5.1",
              title: {
                de: "Wasserstoff",
                en: "Hydrogen"
              },
              summary: {
                de: "Verwendung, Darstellung, Eigenschaften und Nachweis (Knallgasprobe); Bau des Moleküls.",
                en: "Uses, preparation, properties and test (pop test); structure of the molecule."
              },
              simulations: [
                "elektronenpaarbindung",
                "nachweise"
              ]
            },
            {
              code: "8.5.2",
              title: {
                de: "Wasser",
                en: "Water"
              },
              summary: {
                de: "Bedeutung, Eigenschaften und Nachweis; Elektronegativität, polare Atombindung und Dipolmolekül; Dipol als Voraussetzung für das Lösen.",
                en: "Importance, properties and test; electronegativity, polar covalent bond and dipole molecule; dipole as the basis for dissolving."
              },
              simulations: [
                "polaritaet",
                "wasser",
                "nachweise"
              ]
            },
            {
              code: "8.5.3",
              title: {
                de: "Bildung und Zerlegung von Wasser",
                en: "Formation and decomposition of water"
              },
              summary: {
                de: "Umordnung der Teilchen und Änderung der Bindung als Merkmal der Reaktion; elektrolytische Zerlegung von Wasser.",
                en: "Rearrangement of particles and change of bonds as a feature of reactions; electrolytic decomposition of water."
              },
              simulations: [
                "chemische-reaktion"
              ]
            }
          ]
        },
        {
          code: "8.6",
          title: {
            de: "Kohlenstoff und Kohlenstoffverbindungen",
            en: "Carbon and carbon compounds"
          },
          summary: {
            de: "Graphit und Diamant, Kohlenstoffmonooxid und -dioxid mit Bau, Eigenschaften, Bildung und Nachweis (ca. 4 Std.).",
            en: "Graphite and diamond, carbon monoxide and dioxide with structure, properties, formation and test (approx. 4 lessons)."
          },
          simulations: [
            "nachweise",
            // Entwurf
            "kohlenstoffkreislauf"
          ]
        }
      ],
      note: {
        de: "Ältere Fassung (2021); Neufassung (Rahmenpläne 2026) prüfen. Nummerierung der Themen ist eine eigene Zählung.",
        en: "Older edition (2021); check the new 2026 framework plans. Topic numbering is our own."
      }
    },
    {
      grade: 9,
      sourceUrl: "https://www.bildung-mv.de/",
      units: [
        {
          code: "9.1",
          title: {
            de: "Alkali-, Erdalkalimetalle, Metallhydroxide und Halogene",
            en: "Alkali and alkaline earth metals, metal hydroxides and halogens"
          },
          summary: {
            de: "Elementfamilien im PSE, Reaktionen mit Sauerstoff und Wasser, Metallhydroxide und alkalische Lösungen, Halogene und Metallhalogenide (ca. 18 Std.).",
            en: "Element groups in the periodic table, reactions with oxygen and water, metal hydroxides and alkaline solutions, halogens and metal halides (approx. 18 lessons)."
          },
          parts: [
            {
              code: "9.1.1",
              title: {
                de: "Alkalimetalle und Erdalkalimetalle",
                en: "Alkali and alkaline earth metals"
              },
              summary: {
                de: "Vorkommen, Bau, metallische Eigenschaften und Reaktionsfreudigkeit gegenüber Sauerstoff und Wasser; Flammenfärbung.",
                en: "Occurrence, structure, metallic properties and reactivity with oxygen and water; flame colours."
              },
              simulations: [
                "periodensystem",
                "atomspektren"
              ]
            },
            {
              code: "9.1.2",
              title: {
                de: "Metallhydroxide und alkalische Lösungen",
                en: "Metal hydroxides and alkaline solutions"
              },
              summary: {
                de: "Bildung aus Metall bzw. Metalloxid und Wasser, Hydroxid-Ion, Ionenkristall und Ionenbindung, Eigenschaften, Indikatoren und sicherer Umgang mit Laugen.",
                en: "Formation from metal or metal oxide and water, hydroxide ion, ionic crystal and ionic bonding, properties, indicators and safe handling of alkalis."
              },
              simulations: [
                "nachweise",
                "ionenbindung",
                "saeuren-laugen",
                // Entwurf
                "kalk"
              ]
            },
            {
              code: "9.1.3",
              title: {
                de: "Halogene und Metallhalogenide",
                en: "Halogens and metal halides"
              },
              summary: {
                de: "Vorkommen, Bau und Eigenschaften der Halogene; Reaktion mit Alkali- und Erdalkalimetallen zu Metallhalogeniden; Salzbegriff.",
                en: "Occurrence, structure and properties of halogens; reaction with alkali and alkaline earth metals to metal halides; the term salt."
              },
              simulations: [
                "periodensystem",
                "ionenbindung"
              ]
            }
          ]
        },
        {
          code: "9.2",
          title: {
            de: "Säuren und saure Lösungen",
            en: "Acids and acidic solutions"
          },
          summary: {
            de: "Säuren im Alltag, Bau von Chlorwasserstoff, Protolyse, Konzentrationsangaben, Neutralisation und pH-Wert (ca. 22 Std.).",
            en: "Acids in everyday life, structure of hydrogen chloride, protolysis, concentration, neutralisation and pH value (approx. 22 lessons)."
          },
          parts: [
            {
              code: "9.2.1",
              title: {
                de: "Saure Lösungen im Alltag und Umgang mit Säuren",
                en: "Acidic solutions in everyday life and handling acids"
              },
              summary: {
                de: "Vorkommen und Verwendung saurer Lösungen, Gefahren konzentrierter Säuren, Reaktion mit Kalk und unedlen Metallen.",
                en: "Occurrence and uses of acidic solutions, hazards of concentrated acids, reaction with limestone and base metals."
              },
              simulations: [
                "saeuren-laugen"
              ]
            },
            {
              code: "9.2.2",
              title: {
                de: "Bau der Säuren und Protolyse",
                en: "Structure of acids and protolysis"
              },
              summary: {
                de: "Chlorwasserstoff als polares Molekül, Reaktion mit Protonenübergang, Hydronium- und Säurerest-Ion; Definition der Säure.",
                en: "Hydrogen chloride as a polar molecule, proton transfer reaction, hydronium and acid-residue ions; definition of acid."
              },
              simulations: ["saeuren-laugen", "polaritaet"]
            },
            {
              code: "9.2.3",
              title: {
                de: "Konzentration saurer Lösungen",
                en: "Concentration of acidic solutions"
              },
              summary: {
                de: "Verdünnte und konzentrierte Säuren, Massenprozente und Stoffmengenkonzentration mit Berechnungen; Säuren aus Nichtmetalloxid und Wasser.",
                en: "Dilute and concentrated acids, mass percentage and molar concentration with calculations; acids from non-metal oxides and water."
              },
              simulations: [
                "konzentration"
              ]
            },
            {
              code: "9.2.4",
              title: {
                de: "Neutralisation und pH-Wert",
                en: "Neutralisation and pH value"
              },
              summary: {
                de: "Reaktion von alkalischer mit saurer Lösung zu Salz und Wasser; saure, neutrale und alkalische Lösungen, pH-Skala und Bedeutung des pH-Werts.",
                en: "Reaction of alkaline with acidic solution to salt and water; acidic, neutral and alkaline solutions, pH scale and the importance of pH."
              },
              simulations: [
                "saeuren-laugen",
                "neutralisation"
              ]
            }
          ]
        },
        {
          code: "9.3",
          title: {
            de: "Salze",
            en: "Salts"
          },
          summary: {
            de: "Bau und Eigenschaften der Salze, Darstellungswege, Ionenschreibweise, Fällungsreaktionen und Ionennachweise (ca. 20 Std.).",
            en: "Structure and properties of salts, ways of preparing them, ionic equations, precipitation reactions and ion tests (approx. 20 lessons)."
          },
          parts: [
            {
              code: "9.3.1",
              title: {
                de: "Bau und Eigenschaften der Salze",
                en: "Structure and properties of salts"
              },
              summary: {
                de: "Nomenklatur und Formeln, Ionenbindung und Ionenkristall; Löslichkeit und Leitfähigkeit von Salzen und Salzlösungen.",
                en: "Nomenclature and formulae, ionic bonding and ionic crystal; solubility and conductivity of salts and their solutions."
              },
              simulations: [
                "ionenbindung"
              ]
            },
            {
              code: "9.3.2",
              title: {
                de: "Darstellung von Salzen",
                en: "Preparation of salts"
              },
              summary: {
                de: "Neutralisation, Reaktion verdünnter Säuren mit unedlen Metallen und mit Metalloxiden; Brutto- und Ionengleichungen.",
                en: "Neutralisation, reaction of dilute acids with base metals and with metal oxides; overall and ionic equations."
              },
              simulations: ["neutralisation"]
            },
            {
              code: "9.3.3",
              title: {
                de: "Nachweis von Ionen",
                en: "Tests for ions"
              },
              summary: {
                de: "Fällungsreaktionen zum Nachweis von Chlorid-, Carbonat- und Sulfat-Ionen, z. B. in Wasser und Lebensmitteln.",
                en: "Precipitation reactions to detect chloride, carbonate and sulfate ions, e.g. in water and food."
              },
              simulations: [
                "nachweise"
              ]
            }
          ]
        }
      ]
    },
    {
      grade: 10,
      sourceUrl: "https://www.bildung-mv.de/",
      units: [
        {
          code: "10.1",
          title: {
            de: "Organische Chemie",
            en: "Organic chemistry"
          },
          summary: {
            de: "Organische Stoffe, Alkane, Alkene und Alkine, molares Volumen, Erdöl und Erdgas sowie Kunststoffe (ca. 30 Std.).",
            en: "Organic substances, alkanes, alkenes and alkynes, molar volume, crude oil and natural gas, and plastics (approx. 30 lessons)."
          },
          parts: [
            {
              code: "10.1.1",
              title: {
                de: "Organische Stoffe im Alltag",
                en: "Organic substances in everyday life"
              },
              summary: {
                de: "Entwicklung des Begriffs organische Chemie, Vielfalt organischer Stoffe, Nachweis von Kohlenstoff.",
                en: "History of the term organic chemistry, variety of organic substances, test for carbon."
              },
              simulations: [
                "nachweise"
              ]
            },
            {
              code: "10.1.2",
              title: {
                de: "Alkane als gesättigte Kohlenwasserstoffe",
                en: "Alkanes as saturated hydrocarbons"
              },
              summary: {
                de: "Methan, homologe Reihe, Summen- und Strukturformeln, van-der-Waals-Kräfte, Isomerie; Verbrennung, Substitution, Halogenalkane und Eliminierung.",
                en: "Methane, homologous series, molecular and structural formulae, van der Waals forces, isomerism; combustion, substitution, haloalkanes and elimination."
              },
              simulations: [
                "alkane",
                "isomerie",
                "zwischenmolekulare-kraefte",
                "radikalische-substitution"
              ]
            },
            {
              code: "10.1.3",
              title: {
                de: "Quantitative Betrachtungen",
                en: "Quantitative aspects"
              },
              summary: {
                de: "Molares Volumen von Gasen und stöchiometrisches Rechnen mit Masse und Volumen.",
                en: "Molar volume of gases and stoichiometric calculations with mass and volume."
              },
              simulations: [
                "molares-volumen"
              ]
            },
            {
              code: "10.1.4",
              title: {
                de: "Alkene und Alkine als ungesättigte Kohlenwasserstoffe",
                en: "Alkenes and alkynes as unsaturated hydrocarbons"
              },
              summary: {
                de: "Doppel- und Dreifachbindung, Eigenschaften, Verbrennung, Addition, Bromnachweis der Mehrfachbindung und Hydrierung.",
                en: "Double and triple bonds, properties, combustion, addition, bromine test for multiple bonds and hydrogenation."
              },
              simulations: [
                "nachweise",
                "alkene-alkine",
                "elektrophile-addition"
              ]
            },
            {
              code: "10.1.5",
              title: {
                de: "Erdöl und Erdgas",
                en: "Crude oil and natural gas"
              },
              summary: {
                de: "Gemische von Kohlenwasserstoffen und ihre Bedeutung als Energieträger und Rohstoff.",
                en: "Mixtures of hydrocarbons and their role as energy source and raw material."
              },
              simulations: [
                "erdoel"
              ]
            },
            {
              code: "10.1.6",
              title: {
                de: "Kunststoffe",
                en: "Plastics"
              },
              summary: {
                de: "Künstliche Makromoleküle am Beispiel von Polyethylen und PVC; Eigenschaften und Bedeutung.",
                en: "Synthetic macromolecules such as polyethylene and PVC; properties and importance."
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
          code: "10.2",
          title: {
            de: "Organische Moleküle mit funktionellen Gruppen",
            en: "Organic molecules with functional groups"
          },
          summary: {
            de: "Alkohole, Alkanale, Carbonsäuren und Ester mit Bau, Eigenschaften, Reaktionen und Nachweisen (ca. 30 Std.).",
            en: "Alcohols, aldehydes, carboxylic acids and esters with structure, properties, reactions and tests (approx. 30 lessons)."
          },
          parts: [
            {
              code: "10.2.1",
              title: {
                de: "Alkohole und homologe Reihe der Alkanole",
                en: "Alcohols and the homologous series of alkanols"
              },
              summary: {
                de: "Hydroxygruppe, Wasserstoffbrücken, hydrophil und hydrophob; Löslichkeit verschiedener Alkanole.",
                en: "Hydroxyl group, hydrogen bonds, hydrophilic and hydrophobic; solubility of different alkanols."
              },
              simulations: [
                "zwischenmolekulare-kraefte",
                "alkohole"
              ]
            },
            {
              code: "10.2.2",
              title: {
                de: "Ethanol",
                en: "Ethanol"
              },
              summary: {
                de: "Alkoholische Gärung, Verwendung, Eigenschaften und Reaktionen: Verbrennung, Reaktion mit Wasser, Oxidation.",
                en: "Alcoholic fermentation, uses, properties and reactions: combustion, reaction with water, oxidation."
              },
              simulations: [
                "alkohole",
                "oxidation-alkohole"
              ]
            },
            {
              code: "10.2.3",
              title: {
                de: "Alkanale",
                en: "Alkanals (aldehydes)"
              },
              summary: {
                de: "Oxidationsprodukte der Alkanole; Methanal und Ethanal, Aldehydgruppe, Nachweis mit Fehling- und Tollensprobe.",
                en: "Oxidation products of alkanols; methanal and ethanal, aldehyde group, Fehling and Tollens tests."
              },
              simulations: [
                "nachweise",
                "oxidation-alkohole"
              ]
            },
            {
              code: "10.2.4",
              title: {
                de: "Carbonsäuren und Alkansäuren",
                en: "Carboxylic and alkanoic acids"
              },
              summary: {
                de: "Carboxygruppe, homologe Reihe, Essigsäuregärung; Reaktionen der Ethansäure mit Wasser, Metallen, Hydroxiden und Alkanolen; Hydrolyse.",
                en: "Carboxyl group, homologous series, acetic fermentation; reactions of ethanoic acid with water, metals, hydroxides and alkanols; hydrolysis."
              },
              simulations: [
                "carbonsaeuren"
              ]
            },
            {
              code: "10.2.5",
              title: {
                de: "Ester",
                en: "Esters"
              },
              summary: {
                de: "Estergruppe, Vorkommen und Bedeutung der Ester.",
                en: "Ester group, occurrence and importance of esters."
              },
              simulations: [
                "carbonsaeuren"
              ]
            }
          ]
        }
      ]
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.bildung-mv.de/",
      units: [
        {
          code: "1",
          title: {
            de: "Zusammenhänge zwischen Stoffen, Strukturen und Eigenschaften",
            en: "Relationships between substances, structures and properties"
          },
          summary: {
            de: "Bindungsarten und zwischenmolekulare Kräfte, organische Stoffklassen und Nomenklatur, Überblick über Reaktionsarten, Mechanismen der radikalischen Substitution und elektrophilen Addition; im LK weitere Mechanismen und Aromaten (Themenbereich „Stoffe, Strukturen und Eigenschaften“, ca. 12/26 Std.).",
            en: "Types of bonding and intermolecular forces, organic compound classes and nomenclature, overview of reaction types, mechanisms of radical substitution and electrophilic addition; advanced course adds further mechanisms and aromatics (subject area “substances, structures and properties”, approx. 12/26 lessons)."
          },
          parts: [
            {
              code: "1.1",
              title: {
                de: "Chemische Bindung und intermolekulare Wechselwirkungen",
                en: "Chemical bonding and intermolecular interactions"
              },
              summary: {
                de: "Elektronenpaar-, Ionen- und Metallbindung mit ihren Gittern, Molekülbau mit Lewis-Formeln und EPA-Modell; Van-der-Waals-Kräfte, Wasserstoffbrücken, Dipol- und Ionen-Dipol-Wechselwirkungen; Überblick über anorganische Reaktionsarten.",
                en: "Covalent, ionic and metallic bonding with their lattices, molecular shape with Lewis structures and VSEPR; van der Waals forces, hydrogen bonds, dipole and ion–dipole interactions; overview of inorganic reaction types."
              },
              simulations: [
                "molekuelgeometrie",
                "polaritaet",
                "zwischenmolekulare-kraefte"
              ]
            },
            {
              code: "1.2",
              title: {
                de: "Stoffklassen und Strukturmerkmale organischer Stoffe",
                en: "Classes and structural features of organic compounds"
              },
              summary: {
                de: "Mehrfachbindungen; Hydroxy-, Aldehyd-, Carbonyl-, Carboxy- und Estergruppe; Nomenklatur; Estersynthese wiederholen; Überblick über organische Reaktionsarten.",
                en: "Multiple bonds; hydroxyl, aldehyde, carbonyl, carboxyl and ester groups; nomenclature; revising ester synthesis; overview of organic reaction types."
              },
              simulations: [
                "alkene-alkine",
                "alkohole",
                "oxidation-alkohole",
                "carbonsaeuren"
              ]
            },
            {
              code: "1.3",
              title: {
                de: "Reaktionsmechanismen",
                en: "Reaction mechanisms"
              },
              summary: {
                de: "Radikalische Substitution bei der Halogenierung von Alkanen (Start, Kette, Abbruch) und elektrophile Addition von Brom an Ethen (heterolytische Spaltung, cyclisches Kation, Angriff des Bromid-Ions), jeweils mit Lewis-Formeln.",
                en: "Radical substitution in the halogenation of alkanes (initiation, propagation, termination) and electrophilic addition of bromine to ethene (heterolytic cleavage, cyclic cation, attack of the bromide ion), each with Lewis structures."
              },
              simulations: [
                "radikalische-substitution",
                "elektrophile-addition"
              ]
            },
            {
              code: "1.4",
              title: {
                de: "Weitere Mechanismen und Aromaten (nur LK)",
                en: "Further mechanisms and aromatics (advanced course only)"
              },
              summary: {
                de: "SN1 am tertiären und SN2 am primären C-Atom (Halogenalkan und Hydroxid-Ion), säurekatalysierte Veresterung, Bau und Eigenschaften von Cycloalkanen, Cycloalkenen und Aromaten mit delokalisierten Elektronen, elektrophile Substitution am Benzol mit Brom oder Chlor.",
                en: "SN1 at a tertiary and SN2 at a primary carbon atom (haloalkane and hydroxide ion), acid-catalysed esterification, structure and properties of cycloalkanes, cycloalkenes and aromatics with delocalised electrons, electrophilic substitution of benzene with bromine or chlorine."
              },
              simulations: [
                "nukleophile-substitution",
                "veresterung",
                "benzol-mesomerie",
                "aromatische-substitution",
                // Entwurf
                "eliminierung"
              ]
            }
          ]
        },
        {
          code: "2",
          title: {
            de: "Fette (nur LK)",
            en: "Fats (advanced course only)"
          },
          summary: {
            de: "Bildung, Aufbau, Vorkommen und Bedeutung der Fette; Schmelzbereich, Aggregatzustand und Löslichkeit in polaren und unpolaren Lösungsmitteln; Fettfleckprobe (ca. 0/6 Std.).",
            en: "Formation, structure, occurrence and importance of fats; melting range, state and solubility in polar and non-polar solvents; grease-spot test (approx. 0/6 lessons)."
          },
          simulations: [
            "fette",
            // Entwurf
            "tenside"
          ]
        },
        {
          code: "3",
          title: {
            de: "Proteine",
            en: "Proteins"
          },
          summary: {
            de: "Aminosäuren mit funktionellen Gruppen, Eigenschaften, Nomenklatur und Bedeutung; Peptidbindung, Primär- bis Quartärstruktur, Enzyme; Denaturierung, Biuret- und Xanthoproteinreaktion; LK: optische Aktivität, Zwitterion, Einteilung der Aminosäuren, Hydrolyse von Proteinen (ca. 8/12 Std.).",
            en: "Amino acids with functional groups, properties, nomenclature and importance; peptide bond, primary to quaternary structure, enzymes; denaturation, biuret and xanthoproteic tests; advanced: optical activity, zwitterion, classification of amino acids, hydrolysis of proteins (approx. 8/12 lessons)."
          },
          simulations: [
            "proteine",
            "chiralitaet"
          ]
        },
        {
          code: "4",
          title: {
            de: "Kunststoffe",
            en: "Plastics"
          },
          summary: {
            de: "Thermoplaste, Duroplaste und Elastomere mit Struktur, Eigenschaften und Verwendung; Polymerisation und Polykondensation; Mechanismus der radikalischen Polymerisation von Polyethylen; Recycling und Mikroplastik (ca. 12/12 Std.).",
            en: "Thermoplastics, thermosets and elastomers with structure, properties and uses; polymerisation and polycondensation; mechanism of the radical polymerisation of polyethylene; recycling and microplastics (approx. 12/12 lessons)."
          },
          simulations: [
            "kunststoffe",
            "polymerisation",
            "polykondensation"
          ]
        },
        {
          code: "5",
          title: {
            de: "Thermodynamik",
            en: "Thermodynamics"
          },
          summary: {
            de: "Energieumsatz chemischer Reaktionen, Enthalpie, Satz von Hess und Kalorimetrie; im LK zweiter Hauptsatz, Entropie und freie Enthalpie (Themenbereich „Grundlagen chemischer Reaktionen“, ca. 10/16 Std.).",
            en: "Energy changes in chemical reactions, enthalpy, Hess's law and calorimetry; advanced course adds the second law, entropy and free enthalpy (subject area “fundamentals of chemical reactions”, approx. 10/16 lessons)."
          },
          parts: [
            {
              code: "5.1",
              title: {
                de: "Chemische Reaktionen und Energie",
                en: "Chemical reactions and energy"
              },
              summary: {
                de: "Offene, geschlossene und abgeschlossene Systeme, isochore und isobare Führung, innere Energie, Reaktionswärme und Volumenarbeit, erster Hauptsatz; molare Reaktionsenthalpie mit Bildungs-, Neutralisations- und Verbrennungsenthalpie, Satz von Hess, Gitter-, Hydratations- und Lösungsenthalpie, Brennstoffe vergleichen.",
                en: "Open, closed and isolated systems, constant volume and constant pressure, internal energy, heat of reaction and volume work, first law; molar enthalpy of reaction with enthalpies of formation, neutralisation and combustion, Hess's law, lattice, hydration and solution enthalpy, comparing fuels."
              },
              simulations: [
                "hess",
                "kalorimetrie"
              ]
            },
            {
              code: "5.2",
              title: {
                de: "Kalorimetrie",
                en: "Calorimetry"
              },
              summary: {
                de: "Prinzip des Kalorimeters, Rechnen mit der kalorimetrischen Grundgleichung, Neutralisations- oder Lösungsenthalpie im Schülerexperiment bestimmen.",
                en: "Principle of the calorimeter, calculations with the basic calorimetry equation, determining the enthalpy of neutralisation or solution in a student experiment."
              },
              simulations: [
                "kalorimetrie"
              ]
            },
            {
              code: "5.3",
              title: {
                de: "Entropie und freie Enthalpie (nur LK)",
                en: "Entropy and free enthalpy (advanced course only)"
              },
              summary: {
                de: "Zweiter Hauptsatz, Entropie als Maß der Unordnung, Gibbs-Helmholtz-Gleichung, exergonische und endergonische Reaktionen; Rechnungen auch für nicht molare Formelumsätze.",
                en: "Second law, entropy as a measure of disorder, Gibbs–Helmholtz equation, exergonic and endergonic reactions; calculations also for non-molar amounts."
              },
              simulations: [
                "entropie",
                "freie-enthalpie"
              ]
            }
          ]
        },
        {
          code: "6",
          title: {
            de: "Reaktionskinetik",
            en: "Reaction kinetics"
          },
          summary: {
            de: "Reaktionsgeschwindigkeit bestimmen, Einfluss von Temperatur (RGT-Regel) und Konzentration, Stoßtheorie, Geschwindigkeitsgleichungen, Katalysatoren im Energiediagramm, Enzym- und Abgaskatalyse; LK: Durchschnitts- und Momentangeschwindigkeit aus Konzentration-Zeit-Diagrammen, homogene und heterogene Katalyse (ca. 6/10 Std.).",
            en: "Determining reaction rate, effect of temperature (rule of thumb) and concentration, collision theory, rate equations, catalysts in the energy diagram, enzyme and exhaust catalysis; advanced: average and instantaneous rate from concentration–time graphs, homogeneous and heterogeneous catalysis (approx. 6/10 lessons)."
          },
          simulations: [
            "reaktionsgeschwindigkeit",
            "aktivierungsenergie",
            "katalyse"
          ]
        },
        {
          code: "7",
          title: {
            de: "Chemisches Gleichgewicht",
            en: "Chemical equilibrium"
          },
          summary: {
            de: "Umkehrbare Reaktionen, Einstellung und Merkmale des Gleichgewichts im Konzentration-Zeit-Diagramm, Prinzip von Le Chatelier, Katalysator und Gleichgewicht; Heberversuch als Modell, Einfluss von Temperatur und Druck im Experiment (ca. 8/8 Std.).",
            en: "Reversible reactions, establishment and features of equilibrium in the concentration–time graph, Le Chatelier's principle, catalyst and equilibrium; siphon model experiment, effect of temperature and pressure in experiments (approx. 8/8 lessons)."
          },
          simulations: [
            "gleichgewicht",
            "le-chatelier"
          ]
        },
        {
          code: "8",
          title: {
            de: "Das Massenwirkungsgesetz und seine Anwendungen",
            en: "The law of mass action and its applications"
          },
          summary: {
            de: "MWG kinetisch herleiten, Lage von Gleichgewichten ableiten, Rechnungen am Estergleichgewicht; MWG und Le Chatelier bei technischen Gasgleichgewichten wie Ammoniaksynthese oder Kontaktverfahren; LK: Rechnungen an weiteren Gleichgewichten, Kc und Kp, Konvertierung, Methanolsynthese, Boudouard-Gleichgewicht (ca. 14/20 Std.).",
            en: "Deriving the law of mass action from kinetics, judging the position of equilibria, calculations on the ester equilibrium; law of mass action and Le Chatelier for industrial gas equilibria such as ammonia synthesis or the contact process; advanced: calculations on further equilibria, Kc and Kp, water-gas shift, methanol synthesis, Boudouard equilibrium (approx. 14/20 lessons)."
          },
          simulations: [
            "gleichgewicht",
            "veresterung",
            "haber-bosch"
          ]
        },
        {
          code: "9",
          title: {
            de: "Säure-Base-Gleichgewichte",
            en: "Acid–base equilibria"
          },
          summary: {
            de: "Säure-Base-Begriff von Arrhenius bis Brønsted, Säure- und Basekonstanten, pH-Wert, Titration starker Säuren und Basen; im LK schwache Säuren, Puffer und Titrationskurven unterschiedlich starker Säuren (ca. 20/36 Std.).",
            en: "Acid–base concepts from Arrhenius to Brønsted, acid and base constants, pH, titration of strong acids and bases; advanced course adds weak acids, buffers and titration curves of acids of different strength (approx. 20/36 lessons)."
          },
          parts: [
            {
              code: "9.1",
              title: {
                de: "Säure-Base-Reaktionen",
                en: "Acid–base reactions"
              },
              summary: {
                de: "Entwicklung des Säure-Base-Begriffs, Arrhenius und Brønsted mit Donator-Akzeptor-Prinzip und korrespondierenden Paaren, MWG für Protolysen, Säure- und Basekonstante, Autoprotolyse und Ionenprodukt des Wassers, pH-Wert sehr starker Säuren und Basen; Lösungen mit Indikatoren prüfen.",
                en: "Development of the acid–base concept, Arrhenius and Brønsted with the donor–acceptor principle and conjugate pairs, law of mass action for protolysis, acid and base constants, autoprotolysis and ion product of water, pH of very strong acids and bases; testing solutions with indicators."
              },
              simulations: [
                "saeurestaerke",
                "ph-wert"
              ]
            },
            {
              code: "9.2",
              title: {
                de: "Säure-Base-Titration",
                en: "Acid–base titration"
              },
              summary: {
                de: "Maßanalyse als quantitatives Verfahren, Durchführung und Auswertung einer Titration, Wirkungsweise von Indikatoren, Titrationskurven sehr starker Säuren und Basen, Berechnungen von Konzentration, Stoffmenge und Masse.",
                en: "Volumetric analysis as a quantitative method, carrying out and evaluating a titration, how indicators work, titration curves of very strong acids and bases, calculating concentration, amount of substance and mass."
              },
              simulations: [
                "titration"
              ]
            },
            {
              code: "9.3",
              title: {
                de: "pH-Berechnungen und Puffersysteme (nur LK)",
                en: "pH calculations and buffer systems (advanced course only)"
              },
              summary: {
                de: "Hydratisierte Kationen als Säuren, pH-Werte schwacher und starker Säuren und Basen; Puffer: Zusammensetzung, Wirkung in Natur und Technik, Henderson-Hasselbalch-Gleichung, Änderung der Pufferwirkung, Pufferkapazität.",
                en: "Hydrated cations as acids, pH of weak and strong acids and bases; buffers: composition, action in nature and technology, Henderson–Hasselbalch equation, change in buffer action, buffer capacity."
              },
              simulations: [
                "ph-wert",
                "saeurestaerke",
                "puffer"
              ]
            },
            {
              code: "9.4",
              title: {
                de: "Titrationskurven unterschiedlich starker Säuren (nur LK)",
                en: "Titration curves of acids of different strength (advanced course only)"
              },
              summary: {
                de: "Umschlagsbereiche von Indikatoren, Titrationskurven von Säuren und Basen unterschiedlicher Stärke mit Halbäquivalenzpunkt, Berechnungen, Potentiometrie; Titration von Lebensmitteln oder Haushaltsprodukten.",
                en: "Indicator transition ranges, titration curves of acids and bases of different strength with the half-equivalence point, calculations, potentiometry; titrating foods or household products."
              },
              simulations: [
                "titration"
              ]
            }
          ]
        },
        {
          code: "10",
          title: {
            de: "Löslichkeitsgleichgewichte (nur LK)",
            en: "Solubility equilibria (advanced course only)"
          },
          summary: {
            de: "Lösen von Salzen teilchenmäßig und energetisch, gesättigte Lösung, leicht- und schwerlösliche Salze, Fällung; MWG auf das Löslichkeitsgleichgewicht, Löslichkeitsprodukt für Salze AmBn, gleich- und fremdionige Zusätze, fraktionierte Fällung (ca. 0/10 Std.).",
            en: "Dissolving salts at particle level and energetically, saturated solution, soluble and sparingly soluble salts, precipitation; law of mass action for the solubility equilibrium, solubility product for salts AmBn, common and foreign ions, fractional precipitation (approx. 0/10 lessons)."
          },
          simulations: [
            "loeslichkeitsprodukt"
          ]
        },
        {
          code: "11",
          title: {
            de: "Atombau und Redoxreaktionen",
            en: "Atomic structure and redox reactions"
          },
          summary: {
            de: "Entwicklung der Atommodelle, Oxidationszahlen und Redoxreaktionen als Elektronenübergang; im LK Elektronenkonfiguration der Haupt- und Nebengruppen, pH-abhängige Redoxreaktionen und Redoxtitration (Themenbereich „Elektrochemie“, ca. 12/16 Std.).",
            en: "Development of atomic models, oxidation numbers and redox reactions as electron transfer; advanced course adds electron configuration of main-group and transition elements, pH-dependent redox reactions and redox titration (subject area “electrochemistry”, approx. 12/16 lessons)."
          },
          parts: [
            {
              code: "11.1",
              title: {
                de: "Atombau",
                en: "Atomic structure"
              },
              summary: {
                de: "Historische Entwicklung der Atomvorstellung; Leistungen und Grenzen der Atommodelle diskutieren.",
                en: "Historical development of ideas about the atom; discussing what atomic models can and cannot explain."
              },
              simulations: [
                "atomspektren"
              ]
            },
            {
              code: "11.2",
              title: {
                de: "Redoxreaktionen",
                en: "Redox reactions"
              },
              summary: {
                de: "Oxidationszahlen als Hilfsmittel und ihre Regeln in anorganischen und organischen Verbindungen, Redoxreaktion als Elektronenübergang mit Donator-Akzeptor-Prinzip und korrespondierenden Redoxpaaren, Bedeutung etwa im Hochofen und bei der Stahlherstellung.",
                en: "Oxidation numbers as a tool and their rules in inorganic and organic compounds, redox reaction as electron transfer with the donor–acceptor principle and conjugate redox pairs, importance e.g. in the blast furnace and steelmaking."
              },
              simulations: [
                "oxidationszahlen",
                "metallgewinnung"
              ]
            },
            {
              code: "11.3",
              title: {
                de: "Nebengruppenelemente und pH-abhängige Redoxreaktionen (nur LK)",
                en: "Transition elements and pH-dependent redox reactions (advanced course only)"
              },
              summary: {
                de: "Elektronenkonfigurationen von Haupt- und Nebengruppenelementen nach Energieprinzip, Hundscher Regel und Pauli-Prinzip, Bezug zur Stellung im PSE, Oxidationsstufen und ihre Stabilität (z. B. Mangan, Eisen); Permanganat bei verschiedenen pH-Werten, Redoxtitration.",
                en: "Electron configurations of main-group and transition elements by the aufbau principle, Hund's rule and the Pauli principle, link to the position in the periodic table, oxidation states and their stability (e.g. manganese, iron); permanganate at different pH values, redox titration."
              },
              simulations: [
                "orbitalmodell",
                "periodensystem",
                "redoxtitration"
              ]
            }
          ]
        },
        {
          code: "12",
          title: {
            de: "Galvanische Elemente",
            en: "Galvanic cells"
          },
          summary: {
            de: "Elektrolyte, Elektrodenpotentiale und Spannungsreihe, galvanische Zelle, Batterien, Brennstoffzelle und Bleiakku, Korrosion; im LK Nernst-Gleichung und moderne Spannungsquellen (ca. 26/34 Std.).",
            en: "Electrolytes, electrode potentials and the electrochemical series, galvanic cell, batteries, fuel cell and lead–acid battery, corrosion; advanced course adds the Nernst equation and modern power sources (approx. 26/34 lessons)."
          },
          parts: [
            {
              code: "12.1",
              title: {
                de: "Elektrolyte und Elektrodenpotentiale",
                en: "Electrolytes and electrode potentials"
              },
              summary: {
                de: "Echte und potentielle, starke und schwache Elektrolyte, Leitfähigkeit; Metall/Metall-Ionen-Elektrode und Doppelschicht, Standardwasserstoffelektrode, Spannungsreihe von Metallen, Nichtmetallen und weiteren Redoxpaaren zum Vorhersagen von Reaktionen.",
                en: "True and potential, strong and weak electrolytes, conductivity; metal/metal-ion electrode and double layer, standard hydrogen electrode, electrochemical series of metals, non-metals and other redox pairs to predict reactions."
              },
              simulations: [
                "spannungsreihe"
              ]
            },
            {
              code: "12.2",
              title: {
                de: "Galvanische Zelle und Spannungsquellen",
                en: "Galvanic cell and power sources"
              },
              summary: {
                de: "Aufbau und Funktion galvanischer Zellen, Zellspannung unter Standardbedingungen; Daniell-Element und Wasserstoff-Sauerstoff-Brennstoffzelle als Primär-, Bleiakku als Sekundärelement; Entsorgung, Rohstoffe und Recycling.",
                en: "Structure and function of galvanic cells, cell voltage under standard conditions; Daniell cell and hydrogen–oxygen fuel cell as primary cells, lead–acid battery as secondary cell; disposal, raw materials and recycling."
              },
              simulations: [
                "galvanische-zelle",
                "brennstoffzelle",
                "batterien-akkus"
              ]
            },
            {
              code: "12.3",
              title: {
                de: "Elektrochemische Korrosion",
                en: "Electrochemical corrosion"
              },
              summary: {
                de: "Lokalelemente, Sauerstoff- und Säurekorrosion von Eisen, Korrosionsschutz mit Opferanode, verzinnter und verzinkter Stahl, Kontaktkorrosion.",
                en: "Local cells, oxygen and acid corrosion of iron, corrosion protection with a sacrificial anode, tin-plated and galvanised steel, contact corrosion."
              },
              simulations: [
                "korrosion"
              ]
            },
            {
              code: "12.4",
              title: {
                de: "Konzentrationsabhängigkeit und moderne Spannungsquellen (nur LK)",
                en: "Concentration dependence and modern power sources (advanced course only)"
              },
              summary: {
                de: "Einfluss von Konzentration und Temperatur auf das Elektrodenpotential, Konzentrations- und Temperaturkette, Nernst-Gleichung; Brennstoffzellentypen und Lithium-Ionen-Akku, Elektromobilität und Energiespeicherung.",
                en: "Effect of concentration and temperature on the electrode potential, concentration and temperature cells, Nernst equation; types of fuel cell and the lithium-ion battery, electric mobility and energy storage."
              },
              simulations: [
                "nernst",
                "brennstoffzelle",
                "batterien-akkus"
              ]
            }
          ]
        },
        {
          code: "13",
          title: {
            de: "Elektrolyse",
            en: "Electrolysis"
          },
          summary: {
            de: "Elektrolyse wässriger Lösungen und Kupferraffination; im LK Faraday-Gesetze, Überspannung, technische Elektrolysen und elektrochemische Analyseverfahren (ca. 12/20 Std.).",
            en: "Electrolysis of aqueous solutions and copper refining; advanced course adds Faraday's laws, overpotential, industrial electrolysis and electrochemical analysis (approx. 12/20 lessons)."
          },
          parts: [
            {
              code: "13.1",
              title: {
                de: "Elektrolyse in wässrigen Lösungen",
                en: "Electrolysis of aqueous solutions"
              },
              summary: {
                de: "Elektrolysezelle im Vergleich zur galvanischen Zelle, Elektrodenreaktionen, Zersetzungsspannung, Elektrolyse von Salzlösungen mit Nachweis der Produkte; elektrochemische Raffination von Kupfer.",
                en: "Electrolytic cell compared with the galvanic cell, electrode reactions, decomposition voltage, electrolysis of salt solutions with tests for the products; electrolytic refining of copper."
              },
              simulations: [
                "elektrolyse"
              ]
            },
            {
              code: "13.2",
              title: {
                de: "Faraday-Gesetze, technische Elektrolysen und Analyseverfahren (nur LK)",
                en: "Faraday's laws, industrial electrolysis and analysis (advanced course only)"
              },
              summary: {
                de: "Faraday-Gesetze herleiten und anwenden, Überspannung und Abscheidungspotentiale; Schmelzflusselektrolyse und Chloralkalielektrolyse (Diaphragma- und Membranverfahren); Leitfähigkeitstitration und potentiometrische pH-Messung.",
                en: "Deriving and applying Faraday's laws, overpotential and deposition potentials; fused-salt electrolysis and chlor-alkali electrolysis (diaphragm and membrane process); conductometric titration and potentiometric pH measurement."
              },
              simulations: [
                "faraday",
                "elektrolyse",
                "metallgewinnung",
                "leitfaehigkeitstitration"
              ]
            }
          ]
        },
        {
          code: "14",
          title: {
            de: "Qualitative Analyse und quantitative Betrachtungen",
            en: "Qualitative analysis and quantitative considerations"
          },
          summary: {
            de: "Nachweise von Gasen und Ionen, Rechnen mit Stoffmengen und Konzentrationen; im LK Chromatografie, Gehaltsangaben und Komplexverbindungen (Themenbereich „Analyse chemischer Reaktionen“, ca. 10/24 Std.).",
            en: "Tests for gases and ions, calculations with amounts of substance and concentrations; advanced course adds chromatography, content measures and complex compounds (subject area “analysis of chemical reactions”, approx. 10/24 lessons)."
          },
          parts: [
            {
              code: "14.1",
              title: {
                de: "Qualitative Nachweise und Berechnungen",
                en: "Qualitative tests and calculations"
              },
              summary: {
                de: "Nachweis von Sauerstoff, Wasserstoff, Ammoniak und Kohlenstoffdioxid sowie von Carbonat-, Sulfat-, Halogenid- und Ammonium-Ionen; Rechnen mit Stoffmenge, Stoffmengenkonzentration, Volumen und Masse.",
                en: "Tests for oxygen, hydrogen, ammonia and carbon dioxide and for carbonate, sulfate, halide and ammonium ions; calculations with amount of substance, molar concentration, volume and mass."
              },
              simulations: [
                "nachweise",
                "stoffmenge",
                "konzentration"
              ]
            },
            {
              code: "14.2",
              title: {
                de: "Chromatografie, Gehaltsangaben und Komplexverbindungen (nur LK)",
                en: "Chromatography, content measures and complex compounds (advanced course only)"
              },
              summary: {
                de: "Chromatografie; Massen- und Volumenkonzentration; hydratisierte Ionen, Bau und Benennung von Komplexen, koordinative Bindung, Ligandenaustausch, Nachweis von Kupfer(II)-, Eisen(II)- und Eisen(III)-Ionen, Bedeutung in Technik und Biologie.",
                en: "Chromatography; mass and volume concentration; hydrated ions, structure and naming of complexes, coordinate bond, ligand exchange, tests for copper(II), iron(II) and iron(III) ions, importance in technology and biology."
              },
              simulations: [
                "chromatografie",
                "konzentration",
                "komplexe"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Qualifikationsphase der gymnasialen Oberstufe nach dem Rahmenplan Chemie, Erprobungsfassung 2022 (Stand Juli 2022), wie eine Doppeljahrgangsstufe bei 11 und 12 eingetragen; der Plan teilt die Themen nicht auf die Jahrgänge auf. Vier Themenbereiche: Stoffe, Strukturen und Eigenschaften (1–4), Grundlagen chemischer Reaktionen (5–10), Elektrochemie (11–13), Analyse chemischer Reaktionen (14). Grund- und Leistungskurs in einem Eintrag; Inhalte nur für den Leistungskurs sind mit „nur LK“ bzw. „LK:“ gekennzeichnet, Stundenangaben als GK/LK. Die Nummern sind von uns vergeben. Erprobungsfassung: bitte am gültigen Rahmenplan prüfen.",
        en: "Qualification phase of upper secondary school according to the chemistry framework curriculum, trial version 2022 (as of July 2022), entered for grades 11 and 12 like a double grade; the curriculum does not split the topics by year. Four subject areas: substances, structures and properties (1–4), fundamentals of chemical reactions (5–10), electrochemistry (11–13), analysis of chemical reactions (14). Basic and advanced course in one entry; content for the advanced course only is marked “advanced course only” or “advanced:”, lesson numbers as basic/advanced. The numbering is ours. Trial version: please check against the curriculum in force."
      }
    }
  ]
};
