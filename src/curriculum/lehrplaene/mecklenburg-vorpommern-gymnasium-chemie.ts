import type { StateCurriculum } from './types';

/**
 * Mecklenburg-Vorpommern, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/mecklenburg-vorpommern-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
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
              method: true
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
                "stoffmenge"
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
            "nachweise"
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
                "saeuren-laugen"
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
    }
  ]
};
