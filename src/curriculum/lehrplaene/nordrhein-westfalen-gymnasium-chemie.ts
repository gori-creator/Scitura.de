import type { StateCurriculum } from './types';

/**
 * Nordrhein-Westfalen, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/nordrhein-westfalen-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const nordrheinWestfalenGymnasiumChemie: StateCurriculum = {
  id: "nordrhein-westfalen-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "nordrhein-westfalen-gymnasium",
    en: "north-rhine-westphalia-gymnasium"
  },
  state: {
    de: "Nordrhein-Westfalen",
    en: "North Rhine-Westphalia"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "Kernlehrplan",
  grades: [
    {
      grade: 7,
      toGrade: 10,
      sourceUrl: "https://www.schulentwicklung.nrw.de/lehrplaene/",
      units: [
        {
          code: "IF1",
          title: {
            de: "Inhaltsfeld 1: Stoffe und Stoffeigenschaften",
            en: "Content area 1: substances and their properties"
          },
          summary: {
            de: "Reinstoffe an messbaren Eigenschaften erkennen, Gemische trennen und Aggregatzustände mit einem einfachen Teilchenmodell erklären.",
            en: "Identifying pure substances by measurable properties, separating mixtures and explaining states with a simple particle model."
          },
          parts: [
            {
              code: "IF1.1",
              title: {
                de: "Messbare und nicht-messbare Stoffeigenschaften",
                en: "Measurable and non-measurable properties"
              },
              summary: {
                de: "Schmelz- und Siedetemperatur, Dichte, Löslichkeit; Stoffe identifizieren und klassifizieren.",
                en: "Melting and boiling points, density, solubility; identifying and classifying substances."
              },
              simulations: [
                "stoffeigenschaften",
                // Entwurf
                "gefahrstoffe"
              ]
            },
            {
              code: "IF1.2",
              title: {
                de: "Gemische und Reinstoffe",
                en: "Mixtures and pure substances"
              },
              summary: {
                de: "Reinstoffe und Gemische unterscheiden.",
                en: "Distinguishing pure substances and mixtures."
              },
              simulations: ["trennverfahren", "stoffeigenschaften"]
            },
            {
              code: "IF1.3",
              title: {
                de: "Stofftrennverfahren",
                en: "Separation methods"
              },
              summary: {
                de: "Filtration und Destillation unter Nutzung von Stoffeigenschaften planen und durchführen.",
                en: "Planning and carrying out filtration and distillation using properties."
              },
              simulations: [
                "trennverfahren"
              ]
            },
            {
              code: "IF1.4",
              title: {
                de: "Einfache Teilchenvorstellung",
                en: "Simple particle model"
              },
              summary: {
                de: "Aggregatzustände und ihre Änderungen mit einem einfachen Teilchenmodell erklären.",
                en: "Explaining states and changes of state with a simple particle model."
              },
              simulations: [
                "aggregatzustaende",
                "loesen-diffusion"
              ]
            }
          ]
        },
        {
          code: "IF2",
          title: {
            de: "Inhaltsfeld 2: Chemische Reaktion",
            en: "Content area 2: chemical reaction"
          },
          summary: {
            de: "Stoffumwandlung in Abgrenzung zu physikalischen Vorgängen, Reaktionsschema in Worten, chemische Energie und Aktivierungsenergie.",
            en: "Chemical change versus physical change, word equations, chemical energy and activation energy."
          },
          parts: [
            {
              code: "IF2.1",
              title: {
                de: "Stoffumwandlung",
                en: "Change of substances"
              },
              summary: {
                de: "Neue Stoffe mit anderen Eigenschaften; Reaktionsschemata in Worten.",
                en: "New substances with different properties; word equations."
              },
              simulations: [
                "chemische-reaktion"
              ]
            },
            {
              code: "IF2.2",
              title: {
                de: "Energieumwandlung bei chemischen Reaktionen",
                en: "Energy conversion in reactions"
              },
              summary: {
                de: "Chemische Energie und ihre Umwandlung; Aktivierungsenergie zum Auslösen einer Reaktion.",
                en: "Chemical energy and its conversion; activation energy to start a reaction."
              },
              simulations: [
                "chemische-reaktion",
                "aktivierungsenergie"
              ]
            }
          ]
        },
        {
          code: "IF3",
          title: {
            de: "Inhaltsfeld 3: Verbrennung",
            en: "Content area 3: combustion"
          },
          summary: {
            de: "Verbrennung als Oxidbildung, Elemente und Verbindungen, Nachweise, Analyse und Synthese von Wasser, Massenerhaltung und einfaches Atommodell.",
            en: "Combustion as oxide formation, elements and compounds, chemical tests, analysis and synthesis of water, conservation of mass and a simple atomic model."
          },
          parts: [
            {
              code: "IF3.1",
              title: {
                de: "Verbrennung als Reaktion mit Sauerstoff",
                en: "Combustion as reaction with oxygen"
              },
              summary: {
                de: "Bestandteile der Luft, Oxidbildung, Zündtemperatur, Zerteilungsgrad; Brandschutz und Brandbekämpfung.",
                en: "Components of air, oxide formation, ignition temperature, degree of division; fire prevention and fighting."
              },
              simulations: [
                "verbrennung",
                "luft",
                // Entwurf
                "zellatmung-fotosynthese"
              ]
            },
            {
              code: "IF3.2",
              title: {
                de: "Chemische Elemente und Verbindungen",
                en: "Elements and compounds"
              },
              summary: {
                de: "Reinstoffe in Elemente und Verbindungen einteilen; Analyse und Synthese.",
                en: "Classifying pure substances as elements and compounds; analysis and synthesis."
              },
              simulations: [
                "stoffeigenschaften"
              ]
            },
            {
              code: "IF3.3",
              title: {
                de: "Nachweisreaktionen",
                en: "Chemical tests"
              },
              summary: {
                de: "Nachweise für Sauerstoff, Wasserstoff, Kohlenstoffdioxid und Wasser.",
                en: "Tests for oxygen, hydrogen, carbon dioxide and water."
              },
              simulations: [
                "nachweise",
                // Entwurf
                "naehrstoffe"
              ]
            },
            {
              code: "IF3.4",
              title: {
                de: "Umkehrbarkeit chemischer Reaktionen: Wasser als Oxid",
                en: "Reversibility: water as an oxide"
              },
              summary: {
                de: "Analyse und Synthese von Wasser als umkehrbare Reaktion.",
                en: "Analysis and synthesis of water as a reversible reaction."
              },
              simulations: [
                "wasser"
              ]
            },
            {
              code: "IF3.5",
              title: {
                de: "Gesetz von der Erhaltung der Masse und einfaches Atommodell",
                en: "Conservation of mass and simple atomic model"
              },
              summary: {
                de: "Massenänderungen bei Reaktionen mit Sauerstoff mit einem einfachen Atommodell erklären; Verbleib der Verbrennungsprodukte.",
                en: "Explaining mass changes in reactions with oxygen using a simple atomic model; where combustion products go."
              },
              simulations: [
                "massenerhaltung"
              ]
            }
          ]
        },
        {
          code: "IF4",
          title: {
            de: "Inhaltsfeld 4: Metalle und Metallgewinnung",
            en: "Content area 4: metals and their extraction"
          },
          summary: {
            de: "Zerlegung von Metalloxiden, Sauerstoffübertragung als Donator-Akzeptor-Reaktion, edle und unedle Metalle und Metallrecycling.",
            en: "Decomposition of metal oxides, oxygen transfer as donor–acceptor reaction, noble and base metals and metal recycling."
          },
          parts: [
            {
              code: "IF4.1",
              title: {
                de: "Zerlegung von Metalloxiden",
                en: "Decomposition of metal oxides"
              },
              summary: {
                de: "Reaktionen mit Sauerstoffabgabe als Zerlegung von Oxiden; geeignete Reaktionspartner auswählen.",
                en: "Reactions releasing oxygen as decomposition of oxides; choosing suitable reactants."
              },
              simulations: [
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen"
              ]
            },
            {
              code: "IF4.2",
              title: {
                de: "Sauerstoffübertragungsreaktionen",
                en: "Oxygen-transfer reactions"
              },
              summary: {
                de: "Sauerstoffübertragung im Sinne des Donator-Akzeptor-Konzepts; Verfahren der Metallherstellung.",
                en: "Oxygen transfer as a donor–acceptor process; methods of producing metals."
              },
              simulations: ["redox-elektronen"]
            },
            {
              code: "IF4.3",
              title: {
                de: "Edle und unedle Metalle",
                en: "Noble and base metals"
              },
              summary: {
                de: "Metalle nach ihrer Reaktionsfähigkeit mit Sauerstoff ordnen; Löschen von Metallbränden.",
                en: "Ordering metals by reactivity with oxygen; extinguishing metal fires."
              },
              simulations: ["redoxreihe"]
            },
            {
              code: "IF4.4",
              title: {
                de: "Metallrecycling",
                en: "Metal recycling"
              },
              summary: {
                de: "Ressourcenschonung und Energieeinsparung durch Recycling.",
                en: "Saving resources and energy through recycling."
              },
              simulations: ["metallgewinnung"]
            }
          ]
        },
        {
          code: "IF5",
          title: {
            de: "Inhaltsfeld 5: Elemente und ihre Ordnung",
            en: "Content area 5: elements and their order"
          },
          summary: {
            de: "Elementfamilien, Periodensystem, differenzierte Atommodelle und Atombau mit Elektronenkonfiguration.",
            en: "Element groups, periodic table, refined atomic models and atomic structure with electron configuration."
          },
          parts: [
            {
              code: "IF5.1",
              title: {
                de: "Elementfamilien: Alkalimetalle, Halogene, Edelgase",
                en: "Element groups: alkali metals, halogens, noble gases"
              },
              summary: {
                de: "Physikalische und chemische Eigenschaften; Vorhersagen aus der Stellung im PSE.",
                en: "Physical and chemical properties; predictions from position in the table."
              },
              simulations: [
                "periodensystem"
              ]
            },
            {
              code: "IF5.2",
              title: {
                de: "Periodensystem der Elemente",
                en: "Periodic table"
              },
              summary: {
                de: "Informationen zu Elektronenkonfiguration und Atommasse der Hauptgruppenelemente ableiten.",
                en: "Deriving electron configuration and atomic mass of main-group elements."
              },
              simulations: [
                "schalenmodell",
                "periodensystem"
              ]
            },
            {
              code: "IF5.3",
              title: {
                de: "Differenzierte Atommodelle und Atombau",
                en: "Refined atomic models and structure"
              },
              summary: {
                de: "Entwicklung des Kern-Hülle-Modells aus Experimenten; Elektronen, Neutronen, Protonen, Elektronenkonfiguration.",
                en: "Development of the nuclear model from experiments; electrons, neutrons, protons, electron configuration."
              },
              simulations: [
                "atombau",
                "massenspektrometrie",
                // Entwurf
                "radioaktivitaet",
                "atomspektren"
              ]
            }
          ]
        },
        {
          code: "IF6",
          title: {
            de: "Inhaltsfeld 6: Salze und Ionen",
            en: "Content area 6: salts and ions"
          },
          summary: {
            de: "Ionenbindung und Ionengitter, Eigenschaften von Salzen, Gehaltsangaben, Verhältnisformel und Reaktionsgleichung in Ionenschreibweise.",
            en: "Ionic bonding and lattices, properties of salts, concentration data, empirical formula and ionic equations."
          },
          parts: [
            {
              code: "IF6.1",
              title: {
                de: "Ionenbindung",
                en: "Ionic bonding"
              },
              summary: {
                de: "Anionen, Kationen, Ionenbildung und Ionengitter; Salzbildung mit energetischer Betrachtung.",
                en: "Anions, cations, ion formation and lattices; salt formation with energy considerations."
              },
              simulations: [
                "ionenbindung"
              ]
            },
            {
              code: "IF6.2",
              title: {
                de: "Eigenschaften von Ionenverbindungen",
                en: "Properties of ionic compounds"
              },
              summary: {
                de: "Kristalle, Leitfähigkeit von Salzschmelzen und -lösungen.",
                en: "Crystals, conductivity of molten salts and solutions."
              },
              simulations: ["ionenbindung",
                "kristalle"
              ]
            },
            {
              code: "IF6.3",
              title: {
                de: "Gehaltsangaben",
                en: "Concentration data"
              },
              summary: {
                de: "Salzgehalt einer Lösung durch Eindampfen ermitteln.",
                en: "Determining the salt content of a solution by evaporation."
              },
              simulations: [
                "konzentration"
              ]
            },
            {
              code: "IF6.4",
              title: {
                de: "Verhältnisformel",
                en: "Empirical formula"
              },
              summary: {
                de: "Gesetz der konstanten Massenverhältnisse, Atomanzahlverhältnis, Reaktionsgleichung.",
                en: "Law of constant proportions, atom ratio, chemical equation."
              },
              simulations: [
                "massenerhaltung",
                "reaktionsgleichung"
              ]
            }
          ]
        },
        {
          code: "IF7",
          title: {
            de: "Inhaltsfeld 7: Chemische Reaktionen durch Elektronenübertragung",
            en: "Content area 7: reactions by electron transfer"
          },
          summary: {
            de: "Oxidation und Reduktion als Elektronenabgabe und -aufnahme, Metallatome und Metallionen, galvanisches Element, Batterie, Akku, Brennstoffzelle und Elektrolyse.",
            en: "Oxidation and reduction as loss and gain of electrons, metal atoms and ions, galvanic cell, battery, rechargeable battery, fuel cell and electrolysis."
          },
          parts: [
            {
              code: "IF7.1",
              title: {
                de: "Reaktionen zwischen Metallatomen und Metallionen",
                en: "Reactions between metal atoms and ions"
              },
              summary: {
                de: "Elektronenübertragung mit Teilgleichungen; Metallionen nach ihrer Elektronenaufnahme ordnen.",
                en: "Electron transfer with half-equations; ordering metal ions by their ability to accept electrons."
              },
              simulations: [
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen"
              ]
            },
            {
              code: "IF7.2",
              title: {
                de: "Oxidation, Reduktion",
                en: "Oxidation, reduction"
              },
              summary: {
                de: "Elektronenabgabe als Oxidation, Elektronenaufnahme als Reduktion; Donator-Akzeptor-Prinzip.",
                en: "Loss of electrons as oxidation, gain as reduction; donor–acceptor principle."
              },
              simulations: ["redox-elektronen"]
            },
            {
              code: "IF7.3",
              title: {
                de: "Energiequellen: galvanisches Element, Akkumulator, Batterie, Brennstoffzelle",
                en: "Energy sources: galvanic cell, rechargeable battery, battery, fuel cell"
              },
              summary: {
                de: "Aufbau und Funktionsweise; Umwandlung chemischer in elektrische Energie.",
                en: "Structure and function; converting chemical into electrical energy."
              },
              simulations: [
                "galvanische-zelle",
                "batterien-akkus",
                "brennstoffzelle"
              ]
            },
            {
              code: "IF7.4",
              title: {
                de: "Elektrolyse",
                en: "Electrolysis"
              },
              summary: {
                de: "Umwandlung elektrischer in chemische Energie.",
                en: "Converting electrical into chemical energy."
              },
              simulations: [
                "elektrolyse"
              ]
            }
          ]
        },
        {
          code: "IF8",
          title: {
            de: "Inhaltsfeld 8: Molekülverbindungen",
            en: "Content area 8: molecular compounds"
          },
          summary: {
            de: "Elektronenpaarbindung, EPA-Modell, Dipole, Wasserstoffbrücken, Wasser als Lösemittel und Katalysator bei der Synthese eines Industrierohstoffs.",
            en: "Covalent bonding, VSEPR model, dipoles, hydrogen bonds, water as solvent and catalysts in making an industrial raw material."
          },
          parts: [
            {
              code: "IF8.1",
              title: {
                de: "Unpolare und polare Elektronenpaarbindung",
                en: "Non-polar and polar covalent bonds"
              },
              summary: {
                de: "Elektronenpaarbindung an Beispielen; Lewis-Schreibweise.",
                en: "Covalent bonds in examples; Lewis structures."
              },
              simulations: [
                "elektronenpaarbindung",
                "polaritaet"
              ]
            },
            {
              code: "IF8.2",
              title: {
                de: "Elektronenpaarabstoßungsmodell",
                en: "VSEPR model"
              },
              summary: {
                de: "Räumliche Strukturen und Dipolmoleküle.",
                en: "Molecular shapes and dipole molecules."
              },
              simulations: [
                "molekuelgeometrie"
              ]
            },
            {
              code: "IF8.3",
              title: {
                de: "Zwischenmolekulare Wechselwirkungen",
                en: "Intermolecular forces"
              },
              summary: {
                de: "Wasserstoffbrücken, Eigenschaften des Wassers, Wasser als Lösemittel, Temperaturänderung beim Lösen von Salzen.",
                en: "Hydrogen bonds, properties of water, water as solvent, temperature change when dissolving salts."
              },
              simulations: [
                "wasser",
                "zwischenmolekulare-kraefte"
              ]
            },
            {
              code: "IF8.4",
              title: {
                de: "Katalysator",
                en: "Catalyst"
              },
              summary: {
                de: "Synthese eines Industrierohstoffs aus Synthesegas (z. B. Methan oder Ammoniak) und Wirkungsweise des Katalysators.",
                en: "Making an industrial raw material from synthesis gas (e.g. methane or ammonia) and how the catalyst works."
              },
              simulations: [
                "aktivierungsenergie",
                "katalyse"
              ]
            }
          ]
        },
        {
          code: "IF9",
          title: {
            de: "Inhaltsfeld 9: Saure und alkalische Lösungen",
            en: "Content area 9: acidic and alkaline solutions"
          },
          summary: {
            de: "Eigenschaften und Ionen saurer und alkalischer Lösungen, pH-Wert, Neutralisation und Salzbildung, Stoffmenge und Stoffmengenkonzentration, Protonenübergänge.",
            en: "Properties and ions of acidic and alkaline solutions, pH, neutralisation and salt formation, amount of substance and concentration, proton transfers."
          },
          parts: [
            {
              code: "IF9.1",
              title: {
                de: "Eigenschaften saurer und alkalischer Lösungen",
                en: "Properties of acidic and alkaline solutions"
              },
              summary: {
                de: "Leitfähigkeit, Reaktionen mit Metallen und Kalk; pH-Wert bestimmen, pH-Skala über Verdünnungen.",
                en: "Conductivity, reactions with metals and limestone; measuring pH, pH scale via dilution."
              },
              simulations: [
                "saeuren-laugen",
                // Entwurf
                "rotkohl",
                // Entwurf
                "kalk"
              ]
            },
            {
              code: "IF9.2",
              title: {
                de: "Ionen in sauren und alkalischen Lösungen",
                en: "Ions in acidic and alkaline solutions"
              },
              summary: {
                de: "Eigenschaften durch hydratisierte Ionen erklären.",
                en: "Explaining properties by hydrated ions."
              },
              simulations: ["saeuren-laugen"]
            },
            {
              code: "IF9.3",
              title: {
                de: "Neutralisation und Salzbildung",
                en: "Neutralisation and salt formation"
              },
              summary: {
                de: "Neutralisationsreaktionen und Salzbildung erläutern und experimentell prüfen.",
                en: "Explaining and testing neutralisation and salt formation."
              },
              simulations: ["neutralisation"]
            },
            {
              code: "IF9.4",
              title: {
                de: "Einfache stöchiometrische Berechnungen",
                en: "Simple stoichiometry"
              },
              summary: {
                de: "Stoffmenge und Stoffmengenkonzentration für Neutralisationen.",
                en: "Amount of substance and molar concentration for neutralisations."
              },
              simulations: [
                "konzentration",
                "neutralisation",
                "titration",
                "stoffmenge",
                // Entwurf
                "technische-verfahren",
                "molares-volumen"
              ]
            },
            {
              code: "IF9.5",
              title: {
                de: "Protonenabgabe und -aufnahme",
                en: "Proton donation and acceptance"
              },
              summary: {
                de: "Säuren als Protonendonatoren, Basen als Protonenakzeptoren.",
                en: "Acids as proton donors, bases as proton acceptors."
              },
              simulations: [
                "saeurestaerke"
              ]
            }
          ]
        },
        {
          code: "IF10",
          title: {
            de: "Inhaltsfeld 10: Organische Chemie",
            en: "Content area 10: organic chemistry"
          },
          summary: {
            de: "Alkane und Alkanole, Kunststoffe als Makromoleküle, Van-der-Waals-Kräfte und Treibhauseffekt.",
            en: "Alkanes and alkanols, plastics as macromolecules, van der Waals forces and the greenhouse effect."
          },
          parts: [
            {
              code: "IF10.1",
              title: {
                de: "Alkane und Alkanole",
                en: "Alkanes and alkanols"
              },
              summary: {
                de: "Stoffklassen, systematische Nomenklatur, räumliche Strukturen; Löslichkeit und Siedetemperatur.",
                en: "Compound classes, systematic naming, 3D structures; solubility and boiling points."
              },
              simulations: [
                "alkane",
                "isomerie",
                "alkohole"
              ]
            },
            {
              code: "IF10.2",
              title: {
                de: "Makromoleküle: ausgewählte Kunststoffe",
                en: "Macromolecules: selected plastics"
              },
              summary: {
                de: "Verwendung und Eigenschaften aus der makromolekularen Struktur.",
                en: "Uses and properties from macromolecular structure."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            },
            {
              code: "IF10.3",
              title: {
                de: "Van-der-Waals-Kräfte",
                en: "Van der Waals forces"
              },
              summary: {
                de: "Stoffeigenschaften aus zwischenmolekularen Wechselwirkungen erklären.",
                en: "Explaining properties by intermolecular forces."
              },
              simulations: [
                "zwischenmolekulare-kraefte"
              ]
            },
            {
              code: "IF10.4",
              title: {
                de: "Treibhauseffekt",
                en: "Greenhouse effect"
              },
              summary: {
                de: "Treibhausgase, Stoffkreislauf, fossile und regenerative Energieträger vergleichen.",
                en: "Greenhouse gases, material cycle, comparing fossil and renewable fuels."
              },
              simulations: [
                "kohlenstoffkreislauf",
                "erdoel"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Bis zum Ende der Sekundarstufe I (Klassen 7 bis 10): Der Kernlehrplan legt keine Jahrgänge fest; die Verteilung der Inhaltsfelder auf die Jahrgänge regelt der schulinterne Lehrplan. Die Lernbereiche stehen deshalb als eine Stufe 7–10. Der Lehrplan ordnet die Inhaltsfelder 1–4 einer ersten und 5–10 einer zweiten Stufe zu, ohne Klassen zu nennen. Die Nummern der Schwerpunkte sind von uns vergeben.",
        en: "Up to the end of lower secondary (grades 7 to 10): the core curriculum does not assign content to grades; the school’s own curriculum distributes the content areas. The learning areas are therefore shown as one stage 7–10. The curriculum groups content areas 1–4 into a first and 5–10 into a second stage without naming grades. The numbering of the focus topics is ours."
      }
    },
    {
      grade: 11,
      sourceUrl: "https://www.schulentwicklung.nrw.de/lehrplaene/",
      units: [
        {
          code: "EF.1",
          title: {
            de: "Organische Stoffklassen",
            en: "Organic compound classes"
          },
          summary: {
            de: "Funktionelle Gruppen und Nachweise, Eigenschaften, EPA-Modell, Konstitutionsisomerie, zwischenmolekulare Wechselwirkungen, Oxidationsreihe der Alkanole und Estersynthese.",
            en: "Functional groups and tests, properties, VSEPR model, structural isomerism, intermolecular forces, oxidation series of alkanols and ester synthesis."
          },
          parts: [
            {
              code: "EF.1.1",
              title: {
                de: "Funktionelle Gruppen und Nachweise",
                en: "Functional groups and tests"
              },
              summary: {
                de: "Hydroxy-, Carbonyl-, Carboxy- und Estergruppe; Stoffklassen und Nomenklatur.",
                en: "Hydroxyl, carbonyl, carboxyl and ester groups; compound classes and naming."
              },
              simulations: [
                "nachweise"
              ]
            },
            {
              code: "EF.1.2",
              title: {
                de: "Eigenschaften und zwischenmolekulare Wechselwirkungen",
                en: "Properties and intermolecular forces"
              },
              summary: {
                de: "Löslichkeit, Schmelz- und Siedetemperatur aus intermolekularen Wechselwirkungen erklären.",
                en: "Explaining solubility, melting and boiling points by intermolecular forces."
              },
              simulations: [
                "zwischenmolekulare-kraefte",
                // Entwurf
                "tenside"
              ]
            },
            {
              code: "EF.1.3",
              title: {
                de: "Elektronenpaarbindung und Molekülgeometrie",
                en: "Covalent bonding and geometry"
              },
              summary: {
                de: "Einfach- und Mehrfachbindungen, EPA-Modell.",
                en: "Single and multiple bonds, VSEPR model."
              },
              simulations: [
                "alkene-alkine",
                "molekuelgeometrie",
                // Entwurf
                "orbitalmodell"
              ]
            },
            {
              code: "EF.1.4",
              title: {
                de: "Konstitutionsisomerie",
                en: "Structural isomerism"
              },
              summary: {
                de: "Isomere von Alkanolen darstellen.",
                en: "Drawing isomers of alkanols."
              },
              simulations: [
                "alkohole",
                "isomerie",
                "chiralitaet"
              ]
            },
            {
              code: "EF.1.5",
              title: {
                de: "Oxidationsreihe der Alkanole",
                en: "Oxidation series of alkanols"
              },
              summary: {
                de: "Oxidationszahlen und Donator-Akzeptor-Prinzip; Produkte nachweisen.",
                en: "Oxidation numbers and donor–acceptor principle; detecting the products."
              },
              simulations: [
                "oxidation-alkohole",
                "oxidationszahlen"
              ]
            },
            {
              code: "EF.1.6",
              title: {
                de: "Estersynthese",
                en: "Ester synthesis"
              },
              summary: {
                de: "Ester herstellen und den Aufbau der Estergruppe aus Eigenschaften ableiten.",
                en: "Making esters and deducing the ester group from their properties."
              },
              simulations: [
                "carbonsaeuren",
                "veresterung"
              ]
            }
          ]
        },
        {
          code: "EF.2",
          title: {
            de: "Reaktionsgeschwindigkeit und chemisches Gleichgewicht",
            en: "Reaction rate and chemical equilibrium"
          },
          summary: {
            de: "Reaktionsgeschwindigkeit und Stoßtheorie, Katalyse, dynamisches Gleichgewicht, Le Chatelier, Massenwirkungsgesetz, technisches Verfahren und natürlicher Stoffkreislauf.",
            en: "Reaction rate and collision theory, catalysis, dynamic equilibrium, Le Chatelier, law of mass action, an industrial process and a natural material cycle."
          },
          parts: [
            {
              code: "EF.2.1",
              title: {
                de: "Reaktionskinetik",
                en: "Reaction kinetics"
              },
              summary: {
                de: "Durchschnittsgeschwindigkeit grafisch ermitteln; Einfluss von Oberfläche, Konzentration, Temperatur und Druck; Stoßtheorie.",
                en: "Determining average rate graphically; effect of surface, concentration, temperature and pressure; collision theory."
              },
              simulations: [
                "reaktionsgeschwindigkeit"
              ]
            },
            {
              code: "EF.2.2",
              title: {
                de: "Katalyse",
                en: "Catalysis"
              },
              summary: {
                de: "Einfluss eines Katalysators auf die Reaktionsgeschwindigkeit.",
                en: "Effect of a catalyst on reaction rate."
              },
              simulations: [
                "katalyse"
              ]
            },
            {
              code: "EF.2.3",
              title: {
                de: "Gleichgewichtsreaktionen",
                en: "Equilibrium reactions"
              },
              summary: {
                de: "Merkmale des dynamischen Gleichgewichts, Prinzip von Le Chatelier, Massenwirkungsgesetz (Kc) mit Rechnungen; Simulation des Gleichgewichts.",
                en: "Features of dynamic equilibrium, Le Chatelier's principle, law of mass action (Kc) with calculations; simulating equilibrium."
              },
              simulations: [
                "gleichgewicht",
                "le-chatelier"
              ]
            },
            {
              code: "EF.2.4",
              title: {
                de: "Technisches Verfahren und natürlicher Stoffkreislauf",
                en: "Industrial process and natural cycle"
              },
              summary: {
                de: "Steuerung der Gleichgewichtslage in einem technischen Verfahren; Eingriffe in einen natürlichen Stoffkreislauf.",
                en: "Controlling the equilibrium in an industrial process; human impact on a natural material cycle."
              },
              simulations: [
                "haber-bosch",
                "kohlenstoffkreislauf"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Übergangslage: Der Kernlehrplan Sek II 2026 tritt am 1. August 2027 mit der Einführungsphase in Kraft; er gilt damit für die neu beginnenden Jahrgänge.",
        en: "Transition: the 2026 upper-secondary core curriculum takes effect on 1 August 2027, starting with the introductory phase; it applies to the new cohorts."
      }
    },
    {
      grade: 12,
      toGrade: 13,
      sourceUrl: "https://www.schulentwicklung.nrw.de/lehrplaene/",
      units: [
        {
          code: "Q.1",
          title: {
            de: "Säuren, Basen und analytische Verfahren",
            en: "Acids, bases and analytical methods"
          },
          summary: {
            de: "Brønsted, Ks/Kb, Massenwirkungsgesetz, pH-Berechnung, Nachweise und Titration, Neutralisationsenthalpie und Kalorimetrie; im LK Titrationskurven, Puffer, Löslichkeitsgleichgewichte und Entropie.",
            en: "Brønsted, Ka/Kb, law of mass action, pH calculations, tests and titration, enthalpy of neutralisation and calorimetry; advanced course adds titration curves, buffers, solubility equilibria and entropy."
          },
          parts: [
            {
              code: "Q.1.1",
              title: {
                de: "Protolysereaktionen",
                en: "Protolysis reactions"
              },
              summary: {
                de: "Säure-Base-Konzept nach Brønsted, Ks, pKs, Kb, pKb, Reaktionsgeschwindigkeit starker und schwacher Säuren, pH-Werte bei vollständiger Protolyse.",
                en: "Brønsted acid–base concept, Ka, pKa, Kb, pKb, rates of strong and weak acids, pH with complete protolysis."
              },
              simulations: [
                "saeurestaerke",
                "ph-wert"
              ]
            },
            {
              code: "Q.1.2",
              title: {
                de: "Analytische Verfahren",
                en: "Analytical methods"
              },
              summary: {
                de: "Nachweise von Halogenid-, Ammonium- und Carbonat-Ionen; Säure-Base-Titration mit Indikator und Fehleranalyse.",
                en: "Tests for halide, ammonium and carbonate ions; acid–base titration with indicator and error analysis."
              },
              simulations: [
                "titration",
                "leitfaehigkeitstitration"
              ]
            },
            {
              code: "Q.1.3",
              title: {
                de: "Energetische Aspekte",
                en: "Energetic aspects"
              },
              summary: {
                de: "Erster Hauptsatz, Reaktionsenthalpie und innere Energie, Neutralisationsenthalpie, Kalorimetrie; Lösungsvorgänge mit Gitter- und Solvatationsenergie.",
                en: "First law, reaction enthalpy and internal energy, enthalpy of neutralisation, calorimetry; dissolving with lattice and solvation energy."
              },
              simulations: [
                "kalorimetrie"
              ]
            },
            {
              code: "Q.1.4 (LK)",
              title: {
                de: "pH-Berechnung, Titrationskurven und Puffer (LK)",
                en: "pH calculation, titration curves and buffers (advanced)"
              },
              summary: {
                de: "pH bei unvollständiger Protolyse, charakteristische Punkte von Titrationskurven, pH-metrische Titration ein- und mehrprotoniger Säuren, Puffer und Henderson-Hasselbalch-Gleichung.",
                en: "pH with incomplete protolysis, key points of titration curves, pH-metric titration of mono- and polyprotic acids, buffers and the Henderson–Hasselbalch equation."
              },
              simulations: [
                "ph-wert",
                "titration",
                "puffer"
              ]
            },
            {
              code: "Q.1.5 (LK)",
              title: {
                de: "Löslichkeitsgleichgewichte und Entropie (LK)",
                en: "Solubility equilibria and entropy (advanced)"
              },
              summary: {
                de: "Fällungsreaktionen aus Löslichkeitsgleichgewichten; endotherme Lösungsvorgänge über die Entropie erklären.",
                en: "Precipitation from solubility equilibria; explaining endothermic dissolving by entropy."
              },
              simulations: [
                "loeslichkeitsprodukt",
                "entropie"
              ]
            }
          ]
        },
        {
          code: "Q.2",
          title: {
            de: "Elektrochemische Prozesse und Energetik",
            en: "Electrochemical processes and energetics"
          },
          summary: {
            de: "Redoxgleichgewichte, galvanische Zellen und Spannungsreihe, Batterie, Akku und Brennstoffzelle, Elektrolyse, Korrosion, Satz von Hess; im LK Nernst, Faraday, Zersetzungsspannung, Redoxtitration und freie Enthalpie.",
            en: "Redox equilibria, galvanic cells and electrochemical series, battery, rechargeable battery and fuel cell, electrolysis, corrosion, Hess's law; advanced course adds Nernst, Faraday, decomposition voltage, redox titration and Gibbs energy."
          },
          parts: [
            {
              code: "Q.2.1",
              title: {
                de: "Redoxreaktionen und galvanische Zellen",
                en: "Redox reactions and galvanic cells"
              },
              summary: {
                de: "Redox als dynamisches Gleichgewicht, Metallbindung und Ionenbeweglichkeit, Spannungsreihe aus Messdaten, Zellspannung berechnen.",
                en: "Redox as dynamic equilibrium, metallic bonding and ion mobility, electrochemical series from data, calculating cell voltage."
              },
              simulations: [
                "galvanische-zelle",
                "spannungsreihe"
              ]
            },
            {
              code: "Q.2.2",
              title: {
                de: "Elektrochemische Spannungsquellen und alternative Energieträger",
                en: "Electrochemical sources and alternative energy carriers"
              },
              summary: {
                de: "Batterie, Akkumulator, Brennstoffzelle mit Teilreaktionen; heterogene Katalyse in der Brennstoffzelle.",
                en: "Battery, rechargeable battery, fuel cell with half-reactions; heterogeneous catalysis in the fuel cell."
              },
              simulations: [
                "batterien-akkus",
                "brennstoffzelle"
              ]
            },
            {
              code: "Q.2.3",
              title: {
                de: "Elektrolyse",
                en: "Electrolysis"
              },
              summary: {
                de: "Elektrolyse als Umkehr des galvanischen Elements auf stofflicher und energetischer Ebene.",
                en: "Electrolysis as the reverse of a galvanic cell in terms of substances and energy."
              },
              simulations: [
                "elektrolyse",
                "faraday"
              ]
            },
            {
              code: "Q.2.4",
              title: {
                de: "Korrosion und Korrosionsschutz",
                en: "Corrosion and protection"
              },
              summary: {
                de: "Sauerstoff- und Säurekorrosion, Lokalelement, Galvanik und Opferanode.",
                en: "Oxygen and acid corrosion, local cell, electroplating and sacrificial anode."
              },
              simulations: [
                "korrosion"
              ]
            },
            {
              code: "Q.2.5",
              title: {
                de: "Energetische Aspekte",
                en: "Energetic aspects"
              },
              summary: {
                de: "Erster Hauptsatz, Standardreaktionsenthalpien, Satz von Hess, Umwandlung in Wärme und Arbeit.",
                en: "First law, standard reaction enthalpies, Hess's law, conversion into heat and work."
              },
              simulations: [
                "hess"
              ]
            },
            {
              code: "Q.2.6 (LK)",
              title: {
                de: "Nernst-Gleichung, Faraday-Gesetze, Zersetzungsspannung und Redoxtitration (LK)",
                en: "Nernst, Faraday, decomposition voltage and redox titration (advanced)"
              },
              summary: {
                de: "Konzentrationszellen, Ionenkonzentrationen aus Messdaten, Stoffumsätze nach Faraday, Zersetzungsspannung und Überspannung, Redoxtitration, Energiespeicherung.",
                en: "Concentration cells, ion concentrations from data, amounts by Faraday's laws, decomposition voltage and overvoltage, redox titration, energy storage."
              },
              simulations: [
                "nernst",
                "elektrolyse",
                "faraday",
                "oxidationszahlen",
                "redoxtitration"
              ]
            },
            {
              code: "Q.2.7 (LK)",
              title: {
                de: "Zweiter Hauptsatz und freie Enthalpie (LK)",
                en: "Second law and Gibbs energy (advanced)"
              },
              summary: {
                de: "Zweiter Hauptsatz, freie Enthalpie bei Redoxreaktionen berechnen, Gibbs-Helmholtz-Gleichung.",
                en: "Second law, calculating Gibbs energy of redox reactions, Gibbs–Helmholtz equation."
              },
              simulations: [
                "entropie",
                "freie-enthalpie"
              ]
            }
          ]
        },
        {
          code: "Q.3",
          title: {
            de: "Reaktionswege in der organischen Chemie",
            en: "Reaction pathways in organic chemistry"
          },
          summary: {
            de: "Stoffklassen und Nachweise, Isomerie, Fette, Estersynthese mit Katalyse und Le Chatelier, Mechanismen SR und AE; im LK SN1/SN2, elektrophile Erstsubstitution, Aromaten, Chiralität, Farbstoffe und Chromatografie.",
            en: "Compound classes and tests, isomerism, fats, ester synthesis with catalysis and Le Chatelier, SR and AE mechanisms; advanced course adds SN1/SN2, electrophilic substitution, aromatics, chirality, dyes and chromatography."
          },
          parts: [
            {
              code: "Q.3.1",
              title: {
                de: "Stoffklassen, funktionelle Gruppen und Isomerie",
                en: "Compound classes, functional groups and isomerism"
              },
              summary: {
                de: "Alkane bis Amine, Alkene, Alkine, Halogenalkane; Konstitutions- und cis-trans-Isomerie; Oxidationszahlen in Synthesewegen.",
                en: "Alkanes to amines, alkenes, alkynes, haloalkanes; structural and cis–trans isomerism; oxidation numbers in synthesis routes."
              },
              simulations: [
                "alkane",
                "isomerie"
              ]
            },
            {
              code: "Q.3.2",
              title: {
                de: "Naturstoffe: Fette",
                en: "Natural substances: fats"
              },
              summary: {
                de: "Gesättigte und ungesättigte Fette und Fettsäuren unterscheiden.",
                en: "Distinguishing saturated and unsaturated fats and fatty acids."
              },
              simulations: [
                "fette"
              ]
            },
            {
              code: "Q.3.3",
              title: {
                de: "Reaktionsmechanismen: radikalische Substitution, elektrophile Addition",
                en: "Mechanisms: radical substitution, electrophilic addition"
              },
              summary: {
                de: "Mechanismen mit Reaktionsbedingungen erläutern; Reaktionstyp aus Nachweisen bestimmen.",
                en: "Explaining mechanisms with conditions; identifying reaction type from tests."
              },
              simulations: [
                "radikalische-substitution",
                "elektrophile-addition"
              ]
            },
            {
              code: "Q.3.4",
              title: {
                de: "Estersynthese",
                en: "Ester synthesis"
              },
              summary: {
                de: "Homogene Katalyse und Ausbeute nach Le Chatelier.",
                en: "Homogeneous catalysis and yield by Le Chatelier."
              },
              simulations: ["veresterung", "le-chatelier"]
            },
            {
              code: "Q.3.5 (LK)",
              title: {
                de: "Weitere Mechanismen und Aromaten (LK)",
                en: "Further mechanisms and aromatics (advanced)"
              },
              summary: {
                de: "Nucleophile Substitution erster und zweiter Ordnung, elektrophile Erstsubstitution, Kondensation; aromatisches System und Mesomerie; Chiralität; koordinative Bindung in Katalysatoren.",
                en: "SN1 and SN2, electrophilic first substitution, condensation; aromatic system and resonance; chirality; coordinate bonds in catalysts."
              },
              simulations: [
                "nukleophile-substitution",
                "aromatische-substitution",
                "veresterung",
                "benzol-mesomerie",
                "isomerie",
                "chiralitaet",
                // Entwurf
                "eliminierung"
              ]
            },
            {
              code: "Q.3.6 (LK)",
              title: {
                de: "Farbstoffe und Chromatografie (LK)",
                en: "Dyes and chromatography (advanced)"
              },
              summary: {
                de: "Einteilung und Farbigkeit von Farbstoffen durch Lichtabsorption und Mesomerie, Absorptionsspektren; Chromatografie mit Retentionsfaktoren.",
                en: "Classification and colour of dyes by light absorption and resonance, absorption spectra; chromatography with retention factors."
              },
              simulations: [
                "farbstoffe",
                "chromatografie",
                // Entwurf
                "fotometrie"
              ]
            }
          ]
        },
        {
          code: "Q.4",
          title: {
            de: "Moderne Werkstoffe",
            en: "Modern materials"
          },
          summary: {
            de: "Kunststoffe: Struktur, Klassen, Polymerisation, Rohstoffgewinnung und Recycling; im LK Mechanismus der radikalischen Polymerisation, technisches Syntheseverfahren und Nanochemie.",
            en: "Plastics: structure, classes, polymerisation, raw materials and recycling; advanced course adds the radical polymerisation mechanism, an industrial synthesis and nanochemistry."
          },
          parts: [
            {
              code: "Q.4.1",
              title: {
                de: "Kunststoffe: Struktur, Eigenschaften und Klassen",
                en: "Plastics: structure, properties and classes"
              },
              summary: {
                de: "Kettenlänge und Vernetzungsgrad; Thermoplaste, Duroplaste, Elastomere; Funktionspolymere.",
                en: "Chain length and cross-linking; thermoplastics, thermosets, elastomers; functional polymers."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            },
            {
              code: "Q.4.2",
              title: {
                de: "Kunststoffsynthese",
                en: "Plastics synthesis"
              },
              summary: {
                de: "Verknüpfung von Monomeren zu Makromolekülen, Polymerisation.",
                en: "Joining monomers into macromolecules, polymerisation."
              },
              simulations: ["polymerisation"]
            },
            {
              code: "Q.4.3",
              title: {
                de: "Rohstoffgewinnung, Verarbeitung und Recycling",
                en: "Raw materials, processing and recycling"
              },
              summary: {
                de: "Weg eines Produkts von der Rohstoffgewinnung bis zur Verwertung; Trennung von Verpackungsabfällen.",
                en: "A product's path from raw material to recycling; separating packaging waste."
              },
              simulations: ["kunststoffe",
                // Entwurf
                "nachhaltigkeit"
              ]
            },
            {
              code: "Q.4.4 (LK)",
              title: {
                de: "Radikalische Polymerisation und technisches Syntheseverfahren (LK)",
                en: "Radical polymerisation and industrial synthesis (advanced)"
              },
              summary: {
                de: "Reaktionsschritte der radikalischen Polymerisation; technisches Syntheseverfahren mit Katalysatoren; Werkstoffkreisläufe.",
                en: "Steps of radical polymerisation; an industrial synthesis with catalysts; material cycles."
              },
              simulations: [
                "polymerisation"
              ]
            },
            {
              code: "Q.4.5 (LK)",
              title: {
                de: "Nanochemie (LK)",
                en: "Nanochemistry (advanced)"
              },
              summary: {
                de: "Nanomaterialien, Nanostrukturen und Oberflächeneigenschaften.",
                en: "Nanomaterials, nanostructures and surface properties."
              },
              simulations: ["nanomaterialien"]
            }
          ]
        }
      ],
      note: {
        de: "Grund- und Leistungskurs haben dieselben vier Inhaltsfelder; Unterbereiche mit „(LK)“ gelten nur im Leistungskurs.",
        en: "Basic and advanced courses share the same four content areas; sub-areas marked “(LK)” apply to the advanced course only."
      }
    }
  ]
};
