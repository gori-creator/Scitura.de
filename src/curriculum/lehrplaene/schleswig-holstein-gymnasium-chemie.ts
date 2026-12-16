import type { StateCurriculum } from './types';

/**
 * Schleswig-Holstein, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/schleswig-holstein-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const schleswigHolsteinGymnasiumChemie: StateCurriculum = {
  id: "schleswig-holstein-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "schleswig-holstein-gymnasium",
    en: "schleswig-holstein-gymnasium"
  },
  state: {
    de: "Schleswig-Holstein",
    en: "Schleswig-Holstein"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "Fachanforderungen",
  grades: [
    {
      grade: 7,
      toGrade: 10,
      sourceUrl: "https://www.fachanforderungen.de/",
      units: [
        {
          code: "ST56",
          title: {
            de: "Stoff-Teilchen-Konzept: Stoffe, Gemische und Teilchen (laut Tabelle ab Jg. 5/6 möglich)",
            en: "Particle concept: substances, mixtures and particles (table: possible from year 5/6)"
          },
          summary: {
            de: "Stoffeigenschaften, Reinstoffe und Gemische, Trennverfahren, Teilchenmodell und Aggregatzustände.",
            en: "Properties of substances, pure substances and mixtures, separation methods, particle model and states of matter."
          },
          parts: [
            {
              code: "ST56.1",
              title: {
                de: "Stoffeigenschaften",
                en: "Properties of substances"
              },
              summary: {
                de: "Stoffe an ihren Eigenschaften erkennen und unterscheiden.",
                en: "Identifying and telling substances apart by their properties."
              },
              simulations: [
                "stoffeigenschaften",
                // Entwurf
                "kristalle",
                // Entwurf
                "gefahrstoffe"
              ]
            },
            {
              code: "ST56.2",
              title: {
                de: "Reinstoffe und Stoffgemische",
                en: "Pure substances and mixtures"
              },
              summary: {
                de: "Homogene und heterogene Gemische aus dem Alltag einordnen.",
                en: "Classifying homogeneous and heterogeneous everyday mixtures."
              },
              simulations: ["trennverfahren"]
            },
            {
              code: "ST56.3",
              title: {
                de: "Trennverfahren",
                en: "Separation methods"
              },
              summary: {
                de: "Gemische mit Verfahren trennen, die auf Stoffeigenschaften beruhen.",
                en: "Separating mixtures with methods based on properties."
              },
              simulations: [
                "trennverfahren",
                "chromatografie"
              ]
            },
            {
              code: "ST56.4",
              title: {
                de: "Teilchenmodell und Aggregatzustände",
                en: "Particle model and states of matter"
              },
              summary: {
                de: "Aggregatzustände und ihre Änderungen mit dem Teilchenmodell beschreiben.",
                en: "Describing states of matter and changes of state with the particle model."
              },
              simulations: [
                "aggregatzustaende",
                "loesen-diffusion"
              ]
            }
          ]
        },
        {
          code: "SE56",
          title: {
            de: "Struktur-Eigenschafts-Konzept: Stoffe des Alltags (laut Tabelle ab Jg. 5/6 möglich)",
            en: "Structure–property concept: everyday substances (table: possible from year 5/6)"
          },
          summary: {
            de: "Reinstoffe und Gemische des Alltags über ihre Eigenschaften einordnen.",
            en: "Classifying everyday pure substances and mixtures by their properties."
          },
          simulations: ["stoffeigenschaften",
                // Entwurf
                "naehrstoffe"
              ]
        },
        {
          code: "CR56",
          title: {
            de: "Chemische Reaktion: Kennzeichen, Luft und Verbrennung (laut Tabelle ab Jg. 5/6 möglich)",
            en: "Chemical reaction: features, air and combustion (table: possible from year 5/6)"
          },
          summary: {
            de: "Kennzeichen chemischer Reaktionen, Bestandteile der Luft und ihre Reaktionen, Verbrennung.",
            en: "Signs of chemical reactions, components of air and their reactions, combustion."
          },
          parts: [
            {
              code: "CR56.1",
              title: {
                de: "Kennzeichen chemischer Reaktionen",
                en: "Signs of chemical reactions"
              },
              summary: {
                de: "Stoffumwandlung und Energieumsatz als Merkmale erkennen.",
                en: "Recognising change of substance and energy change as features."
              },
              simulations: [
                "chemische-reaktion"
              ]
            },
            {
              code: "CR56.2",
              title: {
                de: "Bestandteile der Luft",
                en: "Components of air"
              },
              summary: {
                de: "Eigenschaften und Reaktionen der Luftbestandteile untersuchen.",
                en: "Investigating properties and reactions of the components of air."
              },
              simulations: [
                "verbrennung",
                "luft",
                // Entwurf
                "zellatmung-fotosynthese"
              ]
            },
            {
              code: "CR56.3",
              title: {
                de: "Verbrennungsreaktionen",
                en: "Combustion reactions"
              },
              summary: {
                de: "Verbrennungen als chemische Reaktionen mit Sauerstoff deuten.",
                en: "Interpreting combustion as reaction with oxygen."
              },
              simulations: ["verbrennung"]
            }
          ]
        },
        {
          code: "EN56",
          title: {
            de: "Energiekonzept: Aggregatzustände und Energieverlauf (laut Tabelle ab Jg. 5/6 möglich)",
            en: "Energy concept: states of matter and energy profile (table: possible from year 5/6)"
          },
          summary: {
            de: "Siede- und Schmelztemperatur, exotherme Reaktionen, Energieverlauf, Aktivierungsenergie als Startenergie.",
            en: "Boiling and melting points, exothermic reactions, energy profile, activation energy as starting energy."
          },
          parts: [
            {
              code: "EN56.1",
              title: {
                de: "Siede- und Schmelztemperatur",
                en: "Boiling and melting point"
              },
              summary: {
                de: "Zustandsänderungen mit Temperatur und Energie verbinden.",
                en: "Linking changes of state to temperature and energy."
              },
              simulations: ["aggregatzustaende"]
            },
            {
              code: "EN56.2",
              title: {
                de: "Exotherme Reaktionen und Energieverlauf",
                en: "Exothermic reactions and energy profile"
              },
              summary: {
                de: "Energieabgabe bei Reaktionen und den Verlauf der Energie beschreiben.",
                en: "Describing energy release and the energy profile of reactions."
              },
              simulations: [
                "chemische-reaktion"
              ]
            },
            {
              code: "EN56.3",
              title: {
                de: "Aktivierungsenergie als Startenergie",
                en: "Activation energy as starting energy"
              },
              summary: {
                de: "Erklären, warum viele Reaktionen erst gestartet werden müssen.",
                en: "Explaining why many reactions need a start."
              },
              simulations: [
                "aktivierungsenergie"
              ]
            }
          ]
        },
        {
          code: "ST7",
          title: {
            de: "Stoff-Teilchen-Konzept: Elemente, Verbindungen und Atome (ab Jg. 7 möglich)",
            en: "Particle concept: elements, compounds and atoms (possible from year 7)"
          },
          summary: {
            de: "Elemente und chemische Verbindungen, Atommodell nach Dalton ohne die Unteilbarkeit der Atome.",
            en: "Elements and compounds, Dalton's atomic model without the indivisibility of atoms."
          },
          parts: [
            {
              code: "ST7.1",
              title: {
                de: "Elemente und chemische Verbindungen",
                en: "Elements and compounds"
              },
              summary: {
                de: "Elemente und Verbindungen unterscheiden; Verbindungen lassen sich zerlegen.",
                en: "Distinguishing elements and compounds; compounds can be decomposed."
              },
              simulations: ["chemische-reaktion"]
            },
            {
              code: "ST7.2",
              title: {
                de: "Atommodell nach Dalton",
                en: "Dalton's atomic model"
              },
              summary: {
                de: "Atome als kleinste Bausteine der Elemente, ohne die Aussage der Unteilbarkeit.",
                en: "Atoms as smallest units of elements, without the claim of indivisibility."
              },
              simulations: ["atombau"]
            }
          ]
        },
        {
          code: "CR7",
          title: {
            de: "Chemische Reaktion: Erhaltung der Masse (ab Jg. 7 möglich)",
            en: "Chemical reaction: conservation of mass (possible from year 7)"
          },
          summary: {
            de: "Gesetz von der Erhaltung der Masse bei chemischen Reaktionen.",
            en: "Law of conservation of mass in chemical reactions."
          },
          simulations: [
            "massenerhaltung",
            // Entwurf
            "reaktionsgleichung"
          ]
        },
        {
          code: "EN7",
          title: {
            de: "Energiekonzept: Energiegehalt und Energiediagramme (ab Jg. 7 möglich)",
            en: "Energy concept: energy content and energy diagrams (possible from year 7)"
          },
          summary: {
            de: "Energiegehalt von Stoffen; Reaktionen in Energiediagrammen darstellen.",
            en: "Energy content of substances; showing reactions in energy diagrams."
          },
          simulations: [
            "chemische-reaktion"
          ]
        },
        {
          code: "ST8",
          title: {
            de: "Stoff-Teilchen-Konzept: Atombau und Periodensystem (ab Jg. 8 möglich)",
            en: "Particle concept: atomic structure and periodic table (possible from year 8)"
          },
          summary: {
            de: "Kern-Hülle-Modell nach Rutherford, Schalen- bzw. Energiestufenmodell, atomare Masse, Isotope, Periodensystem, Ionenbindung und Ionengitter, Bindung in Metallen.",
            en: "Rutherford's nuclear model, shell or energy-level model, atomic mass, isotopes, periodic table, ionic bonding and lattice, metallic bonding."
          },
          parts: [
            {
              code: "ST8.1",
              title: {
                de: "Kern-Hülle-Modell nach Rutherford",
                en: "Rutherford's nuclear model"
              },
              summary: {
                de: "Atomkern und Atomhülle; Aufbau aus Protonen, Neutronen und Elektronen.",
                en: "Nucleus and shell; protons, neutrons and electrons."
              },
              simulations: [
                "atombau"
              ]
            },
            {
              code: "ST8.2",
              title: {
                de: "Schalen- bzw. Energiestufenmodell",
                en: "Shell or energy-level model"
              },
              summary: {
                de: "Elektronen in der Atomhülle auf Schalen bzw. Energiestufen anordnen.",
                en: "Arranging electrons in shells or energy levels."
              },
              simulations: [
                "schalenmodell",
                "periodensystem",
                "atomspektren"
              ]
            },
            {
              code: "ST8.3",
              title: {
                de: "Atomare Masse und Isotope",
                en: "Atomic mass and isotopes"
              },
              summary: {
                de: "Atommasse angeben, Isotope eines Elements unterscheiden.",
                en: "Stating atomic mass, telling isotopes of an element apart."
              },
              simulations: ["atombau",
                "massenspektrometrie",
                // Entwurf
                "radioaktivitaet"
              ]
            },
            {
              code: "ST8.4",
              title: {
                de: "Periodensystem der Elemente",
                en: "Periodic table"
              },
              summary: {
                de: "Ordnung der Elemente aus dem Atombau erklären.",
                en: "Explaining the order of elements from atomic structure."
              },
              simulations: ["periodensystem"]
            },
            {
              code: "ST8.5",
              title: {
                de: "Ionenbindung, Ionengitter und Bindung in Metallen",
                en: "Ionic bonding, ionic lattice and metallic bonding"
              },
              summary: {
                de: "Salze als Ionengitter und Metalle mit Metallbindung beschreiben.",
                en: "Describing salts as ionic lattices and metals by metallic bonding."
              },
              simulations: [
                "ionenbindung",
                "metallbindung"
              ]
            }
          ]
        },
        {
          code: "SE8",
          title: {
            de: "Struktur-Eigenschafts-Konzept: Periodensystem und Ionenbindung (ab Jg. 8 möglich)",
            en: "Structure–property concept: periodic table and ionic bonding (possible from year 8)"
          },
          summary: {
            de: "Eigenschaften von Elementen und Salzen aus Stellung im Periodensystem und Ionenbindung ableiten.",
            en: "Deriving properties of elements and salts from their place in the periodic table and ionic bonding."
          },
          simulations: ["periodensystem", "ionenbindung"]
        },
        {
          code: "CR8",
          title: {
            de: "Chemische Reaktion: Ionenbildung und Redoxreaktionen (ab Jg. 8 möglich)",
            en: "Chemical reaction: ion formation and redox (possible from year 8)"
          },
          summary: {
            de: "Bildung von Ionen, Redoxreaktionen als Elektronenübertragung, Metalle und Sauerstoff, edle und unedle Metalle, Metallgewinnung, Elektrolyse und galvanische Elemente.",
            en: "Ion formation, redox as electron transfer, metals and oxygen, noble and base metals, metal extraction, electrolysis and galvanic cells."
          },
          parts: [
            {
              code: "CR8.1",
              title: {
                de: "Bildung von Ionen",
                en: "Formation of ions"
              },
              summary: {
                de: "Ionenbildung durch Elektronenabgabe und -aufnahme erklären.",
                en: "Explaining ion formation by losing and gaining electrons."
              },
              simulations: ["ionenbindung"]
            },
            {
              code: "CR8.2",
              title: {
                de: "Redoxreaktionen als Elektronenübertragung",
                en: "Redox reactions as electron transfer"
              },
              summary: {
                de: "Oxidation als Elektronenabgabe, Reduktion als Elektronenaufnahme.",
                en: "Oxidation as loss, reduction as gain of electrons."
              },
              simulations: ["redox-elektronen"]
            },
            {
              code: "CR8.3",
              title: {
                de: "Metalle und Sauerstoff, edle und unedle Metalle",
                en: "Metals and oxygen, noble and base metals"
              },
              summary: {
                de: "Reaktionen von Metallen mit Sauerstoff; Metalle nach ihrer Reaktionsfreude ordnen.",
                en: "Reactions of metals with oxygen; ordering metals by reactivity."
              },
              simulations: ["redoxreihe"]
            },
            {
              code: "CR8.4",
              title: {
                de: "Metallgewinnung",
                en: "Metal extraction"
              },
              summary: {
                de: "Metalle aus Erzen durch Redoxreaktionen gewinnen.",
                en: "Extracting metals from ores by redox reactions."
              },
              simulations: [
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen",
                // Entwurf
                "technische-verfahren"
              ]
            },
            {
              code: "CR8.5",
              title: {
                de: "Elektrolyse und galvanische Elemente",
                en: "Electrolysis and galvanic cells"
              },
              summary: {
                de: "Redoxreaktionen am Beispiel von Elektrolyse und galvanischen Elementen.",
                en: "Redox reactions illustrated by electrolysis and galvanic cells."
              },
              simulations: [
                "elektrolyse"
              ]
            }
          ]
        },
        {
          code: "EN8",
          title: {
            de: "Energiekonzept: Ionisierungsenergie, Katalysatoren, Elektrochemie (ab Jg. 8 möglich)",
            en: "Energy concept: ionisation energy, catalysts, electrochemistry (possible from year 8)"
          },
          summary: {
            de: "Ionisierungsenergie, Einfluss von Katalysatoren auf die Aktivierungsenergie, Redoxreaktionen als elektrochemische Reaktionen.",
            en: "Ionisation energy, effect of catalysts on activation energy, redox reactions as electrochemical reactions."
          },
          parts: [
            {
              code: "EN8.1",
              title: {
                de: "Ionisierungsenergie",
                en: "Ionisation energy"
              },
              summary: {
                de: "Aus Ionisierungsenergien auf den Aufbau der Atomhülle schließen.",
                en: "Inferring shell structure from ionisation energies."
              },
              simulations: [
                "schalenmodell",
                "periodensystem"
              ]
            },
            {
              code: "EN8.2",
              title: {
                de: "Katalysatoren",
                en: "Catalysts"
              },
              summary: {
                de: "Katalysatoren senken die Aktivierungsenergie.",
                en: "Catalysts lower the activation energy."
              },
              simulations: [
                "aktivierungsenergie",
                // Entwurf
                "reaktionsgeschwindigkeit"
              ]
            },
            {
              code: "EN8.3",
              title: {
                de: "Redoxreaktionen als elektrochemische Reaktionen",
                en: "Redox reactions as electrochemical reactions"
              },
              summary: {
                de: "Umwandlung chemischer in elektrische Energie und umgekehrt.",
                en: "Conversion of chemical into electrical energy and back."
              },
              simulations: ["galvanische-zelle", "elektrolyse"]
            }
          ]
        },
        {
          code: "ST9",
          title: {
            de: "Stoff-Teilchen-Konzept: Elektronenpaarbindung und Molekülgeometrie (ab Jg. 9 möglich)",
            en: "Particle concept: covalent bonding and molecular shape (possible from year 9)"
          },
          summary: {
            de: "Elektronenpaarbindung, räumlicher Bau nach dem Elektronenpaarabstoßungsmodell.",
            en: "Covalent bonding, molecular shape by electron-pair repulsion."
          },
          parts: [
            {
              code: "ST9.1",
              title: {
                de: "Elektronenpaarbindung",
                en: "Covalent bonding"
              },
              summary: {
                de: "Bindung durch gemeinsame Elektronenpaare; Lewis-Schreibweise.",
                en: "Bonding by shared electron pairs; Lewis notation."
              },
              simulations: [
                "elektronenpaarbindung"
              ]
            },
            {
              code: "ST9.2",
              title: {
                de: "Molekülgeometrie (Elektronenpaarabstoßungsmodell)",
                en: "Molecular shape (electron-pair repulsion model)"
              },
              summary: {
                de: "Den räumlichen Bau von Molekülen ableiten.",
                en: "Deriving the shape of molecules."
              },
              simulations: [
                "molekuelgeometrie"
              ]
            }
          ]
        },
        {
          code: "SE9",
          title: {
            de: "Struktur-Eigenschafts-Konzept: Polarität und intermolekulare Kräfte (ab Jg. 9 möglich)",
            en: "Structure–property concept: polarity and intermolecular forces (possible from year 9)"
          },
          summary: {
            de: "Elektronenpaarbindung, Elektronegativität, intermolekulare Kräfte als Erklärung von Stoffeigenschaften.",
            en: "Covalent bonding, electronegativity, intermolecular forces explaining properties."
          },
          parts: [
            {
              code: "SE9.1",
              title: {
                de: "Elektronegativität und polare Bindung",
                en: "Electronegativity and polar bonds"
              },
              summary: {
                de: "Polare und unpolare Bindungen, Ionen und Dipolmoleküle unterscheiden.",
                en: "Telling polar and non-polar bonds, ions and dipoles apart."
              },
              simulations: [
                "polaritaet"
              ]
            },
            {
              code: "SE9.2",
              title: {
                de: "Intermolekulare Kräfte",
                en: "Intermolecular forces"
              },
              summary: {
                de: "Van-der-Waals-Kräfte, Dipol-Dipol-Kräfte und Wasserstoffbrücken erklären Siedetemperatur und Löslichkeit.",
                en: "Van der Waals forces, dipole–dipole forces and hydrogen bonds explain boiling point and solubility."
              },
              simulations: [
                "zwischenmolekulare-kraefte",
                "wasser"
              ]
            }
          ]
        },
        {
          code: "CR9",
          title: {
            de: "Chemische Reaktion: Säuren und Basen nach Brønsted (ab Jg. 9 möglich)",
            en: "Chemical reaction: Brønsted acids and bases (possible from year 9)"
          },
          summary: {
            de: "Säure-Base-Reaktionen als Protonenübertragung; Säure, Base, saure und alkalische Lösung, Neutralisation.",
            en: "Acid–base reactions as proton transfer; acid, base, acidic and alkaline solution, neutralisation."
          },
          parts: [
            {
              code: "CR9.1",
              title: {
                de: "Säure-Base-Reaktionen nach Brønsted",
                en: "Brønsted acid–base reactions"
              },
              summary: {
                de: "Säuren als Protonendonatoren, Basen als Protonenakzeptoren.",
                en: "Acids as proton donors, bases as proton acceptors."
              },
              simulations: [
                "saeurestaerke"
              ]
            },
            {
              code: "CR9.2",
              title: {
                de: "Saure und alkalische Lösungen, Neutralisation",
                en: "Acidic and alkaline solutions, neutralisation"
              },
              summary: {
                de: "Lösungen einordnen und Neutralisation als Reaktion von Oxonium- und Hydroxid-Ionen deuten.",
                en: "Classifying solutions and interpreting neutralisation as reaction of oxonium and hydroxide ions."
              },
              simulations: [
                "saeuren-laugen",
                "neutralisation",
                "titration",
                // Entwurf
                "rotkohl",
                // Entwurf
                "kalk"
              ]
            }
          ]
        },
        {
          code: "OC",
          title: {
            de: "Einführung in die Organische Chemie (Sek. I ohne Jahrgang)",
            en: "Introduction to organic chemistry (lower secondary, no year given)"
          },
          summary: {
            de: "Bindungsmodelle organischer Verbindungen, Struktur und Eigenschaften der Alkane und Alkanole, ihre Verbrennung, Nutzung fossiler Brennstoffe.",
            en: "Bonding in organic compounds, structure and properties of alkanes and alkanols, their combustion, use of fossil fuels."
          },
          parts: [
            {
              code: "OC.1",
              title: {
                de: "Bindungsmodelle organischer Verbindungen",
                en: "Bonding in organic compounds"
              },
              summary: {
                de: "Kohlenstoff bildet Ketten mit Elektronenpaarbindungen.",
                en: "Carbon forms chains with covalent bonds."
              },
              simulations: ["alkane"]
            },
            {
              code: "OC.2",
              title: {
                de: "Alkane und Alkanole",
                en: "Alkanes and alkanols"
              },
              summary: {
                de: "Struktur und Eigenschaften; Einfluss der Hydroxygruppe.",
                en: "Structure and properties; influence of the hydroxy group."
              },
              simulations: [
                "alkane",
                "isomerie",
                "alkohole"
              ]
            },
            {
              code: "OC.3",
              title: {
                de: "Verbrennung der Alkane und Alkanole",
                en: "Combustion of alkanes and alkanols"
              },
              summary: {
                de: "Verbrennungsreaktionen formulieren und die Produkte nachweisen.",
                en: "Writing combustion equations and identifying products."
              },
              simulations: ["alkane", "alkohole"]
            },
            {
              code: "OC.4",
              title: {
                de: "Nutzung fossiler Brennstoffe",
                en: "Use of fossil fuels"
              },
              summary: {
                de: "Fossile Brennstoffe als Energieträger und ihre Folgen.",
                en: "Fossil fuels as energy sources and their consequences."
              },
              simulations: [
                "erdoel"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Sekundarstufe I (hier Jahrgangsstufen 7 bis 10): Die Fachanforderungen legen die Verteilung der Inhalte auf die Jahrgangsstufen nicht fest; das regelt das schulinterne Fachcurriculum, und auch der Beginn des Chemieunterrichts ist von Schule zu Schule verschieden (Kontingentstundentafel). Die Tabelle „Verbindlich zu behandelnde Inhalte“ nennt nur, ab welcher Jahrgangsstufe ein Inhalt frühestens möglich ist (erste Inhalte „bereits in den 5./6. Jahrgangsstufen“); diese Angabe steht im Titel jedes Lernbereichs. Die Einführung in die Organische Chemie hat keine Jahrgangsangabe („bereits in der Sekundarstufe I möglich“). Die Lernbereiche stehen deshalb als eine Stufe 7–10.",
        en: "Lower secondary (here years 7 to 10): the subject requirements do not distribute the content over the years; the school’s own subject curriculum does, and when chemistry starts also differs from school to school. The table of compulsory content only states the earliest year from which a topic is possible (first topics “already in years 5/6”); this is given in the title of each learning area. The introduction to organic chemistry has no year (“already possible in lower secondary”). The learning areas are therefore shown as one stage 7–10."
      }
    },
    {
      grade: 11,
      sourceUrl: "https://www.fachanforderungen.de/",
      units: [
        {
          code: "EP1",
          title: {
            de: "Chemie und Leben",
            en: "Chemistry and life"
          },
          summary: {
            de: "Systematik organischer Stoffklassen, Struktur und Eigenschaften, Naturstoffe, Gleichgewichtsreaktionen.",
            en: "System of organic substance classes, structure and properties, natural substances, equilibrium reactions."
          },
          parts: [
            {
              code: "EP1.1",
              title: {
                de: "Funktionelle Gruppen und homologe Reihen",
                en: "Functional groups and homologous series"
              },
              summary: {
                de: "Alkane, Alkanole und Carbonsäuren als homologe Reihen; Konstitutionsisomerie.",
                en: "Alkanes, alkanols and carboxylic acids as homologous series; constitutional isomers."
              },
              simulations: [
                "alkane",
                "isomerie",
                "alkohole",
                "carbonsaeuren",
                "veresterung"
              ]
            },
            {
              code: "EP1.2",
              title: {
                de: "Nomenklatur nach IUPAC",
                en: "IUPAC nomenclature"
              },
              summary: {
                de: "Alkane, Alkene, Alkanole, Alkanale, Alkanone, Carbonsäuren und Ester benennen.",
                en: "Naming alkanes, alkenes, alkanols, alkanals, alkanones, carboxylic acids and esters."
              },
              simulations: [
                "alkene-alkine"
              ]
            },
            {
              code: "EP1.3",
              title: {
                de: "Struktur und Eigenschaften",
                en: "Structure and properties"
              },
              summary: {
                de: "Funktionelle Gruppen, räumlicher Bau und intermolekulare Wechselwirkungen erklären Eigenschaften.",
                en: "Functional groups, shape and intermolecular forces explain properties."
              },
              simulations: ["zwischenmolekulare-kraefte", "isomerie"]
            },
            {
              code: "EP1.4",
              title: {
                de: "Reaktionsverhalten",
                en: "Reactivity"
              },
              summary: {
                de: "Addition an Doppelbindungen, Veresterung, Säure-Base-Reaktionen, Oxidation der Alkanole.",
                en: "Addition to double bonds, esterification, acid–base reactions, oxidation of alkanols."
              },
              simulations: [
                "oxidation-alkohole"
              ]
            },
            {
              code: "EP1.5",
              title: {
                de: "Naturstoffe: Kohlenhydrate, Lipide, Proteine",
                en: "Natural substances: carbohydrates, lipids, proteins"
              },
              summary: {
                de: "Strukturen und Eigenschaften; Peptidbildung, Veresterung, Kondensation von Monosacchariden, Aminosäuren als Säuren und Basen.",
                en: "Structures and properties; peptide formation, esterification, condensation of monosaccharides, amino acids as acids and bases."
              },
              simulations: [
                "kohlenhydrate",
                "fette",
                "proteine"
              ]
            },
            {
              code: "EP1.6",
              title: {
                de: "Umkehrbarkeit und Beeinflussung von Reaktionen",
                en: "Reversibility and control of reactions"
              },
              summary: {
                de: "Gleichgewichtsreaktionen und Prinzip des kleinsten Zwangs.",
                en: "Equilibrium reactions and Le Chatelier's principle."
              },
              simulations: [
                "le-chatelier"
              ]
            }
          ]
        },
        {
          code: "EP2",
          title: {
            de: "Chemie und Energie",
            en: "Chemistry and energy"
          },
          summary: {
            de: "Energetik von Verbrennungen, Redoxreaktionen als elektrochemische Reaktionen, Bewertung von Energieträgern.",
            en: "Energetics of combustion, redox as electrochemical reactions, assessing energy sources."
          },
          parts: [
            {
              code: "EP2.1",
              title: {
                de: "Energetik von Verbrennungsreaktionen",
                en: "Energetics of combustion"
              },
              summary: {
                de: "Reaktionsenthalpie bei konstantem Druck, Energiebilanz aus Bindungsenergien, Prinzip des Enthalpieminimums.",
                en: "Enthalpy of reaction at constant pressure, energy balance from bond energies, principle of minimum enthalpy."
              },
              simulations: [
                "stoffmenge",
                "kalorimetrie",
                "hess"
              ]
            },
            {
              code: "EP2.2",
              title: {
                de: "Redoxreaktionen als elektrochemische Reaktionen",
                en: "Redox as electrochemical reactions"
              },
              summary: {
                de: "Elektronenübertragung, Grundprinzipien galvanischer Zellen und Akkumulatoren, Umkehrbarkeit.",
                en: "Electron transfer, basic principles of galvanic cells and rechargeable batteries, reversibility."
              },
              simulations: [
                "galvanische-zelle",
                "batterien-akkus"
              ]
            },
            {
              code: "EP2.3",
              title: {
                de: "Energieträger bewerten",
                en: "Assessing energy sources"
              },
              summary: {
                de: "Verbrennung und elektrochemische Reaktionen vergleichen; fossile und alternative Energieträger unter dem Blick der Nachhaltigkeit.",
                en: "Comparing combustion and electrochemical reactions; fossil and alternative sources with a view to sustainability."
              },
              simulations: [
                "erdoel"
              ]
            }
          ]
        },
        {
          code: "EP3",
          title: {
            de: "Chemie und funktionale Stoffe und Materialien",
            en: "Chemistry of functional substances and materials"
          },
          summary: {
            de: "Struktur-Eigenschafts-Beziehungen an einem Beispiel: Duftstoffe oder Tenside oder Emulgatoren oder Polymere.",
            en: "Structure–property relationships for one example: fragrances, surfactants, emulsifiers or polymers."
          },
          parts: [
            {
              code: "EP3.1 (W)",
              title: {
                de: "Gewähltes Beispiel (Duftstoffe, Tenside, Emulgatoren oder Polymere)",
                en: "Chosen example (fragrances, surfactants, emulsifiers or polymers)"
              },
              summary: {
                de: "Eigenschaften über Strukturen und Wechselwirkungen auf mehreren Systemebenen deuten.",
                en: "Interpreting properties via structures and interactions on several levels."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation",
                "tenside"
              ]
            },
            {
              code: "EP3.2",
              title: {
                de: "Nachhaltigkeit und Energiebilanzen",
                en: "Sustainability and energy balances"
              },
              summary: {
                de: "Produkte und Herstellungsverfahren nach Nachhaltigkeit und Energiebilanz bewerten.",
                en: "Assessing products and processes by sustainability and energy balance."
              },
              simulations: ["nachhaltigkeit"]
            }
          ]
        },
        {
          code: "EP4",
          title: {
            de: "Zentrale Inhalte mit Zeitpunkt nach Fachkonferenz",
            en: "Core topics timed by the department"
          },
          summary: {
            de: "Für den dreijährigen Gang legt die Fachkonferenz fest, wann Stöchiometrie, Gleichgewicht und MWG, pH- und pK-Werte, Reaktionsmechanismen, Mesomerie und induktiver Effekt eingeführt werden.",
            en: "For the three-year course, the department decides when stoichiometry, equilibrium and law of mass action, pH and pK values, reaction mechanisms, resonance and inductive effect are introduced."
          },
          parts: [
            {
              code: "EP4.1",
              title: {
                de: "Stöchiometrie",
                en: "Stoichiometry"
              },
              summary: {
                de: "Stoffmengen und Massen bei Reaktionen berechnen.",
                en: "Calculating amounts and masses in reactions."
              },
              simulations: [
                "stoffmenge",
                "benzol-mesomerie",
                // Entwurf
                "konzentration"
              ]
            },
            {
              code: "EP4.2",
              title: {
                de: "Chemisches Gleichgewicht und Massenwirkungsgesetz",
                en: "Chemical equilibrium and law of mass action"
              },
              summary: {
                de: "Dynamisches Gleichgewicht, Säurekonstante als Gleichgewichtskonstante, Prinzip des kleinsten Zwangs (Pflicht bei drei Jahren Chemie).",
                en: "Dynamic equilibrium, acid constant as equilibrium constant, Le Chatelier (compulsory with three years of chemistry)."
              },
              simulations: [
                "gleichgewicht",
                // Entwurf
                "loeslichkeitsprodukt"
              ]
            },
            {
              code: "EP4.3",
              title: {
                de: "pH-, pKS- und pKB-Werte",
                en: "pH, pKa and pKb"
              },
              summary: {
                de: "pH-Wert als Maß für Oxonium-Ionen; starke und schwache Säuren und Basen über pK-Werte unterscheiden.",
                en: "pH as measure of oxonium ions; telling strong and weak acids and bases apart by pK values."
              },
              simulations: ["ph-wert", "saeurestaerke"]
            }
          ]
        }
      ],
      note: {
        de: "Drei Sachgebiete; Dauer, Umfang und Kontexte legt die Fachkonferenz fest. Im Chemieprofil wird schon hier auf erhöhtem Niveau gearbeitet. Inhalte aus der Sek. I müssen nur dann umfassend behandelt werden, wenn sie dort fehlten. Die Nummern sind von uns vergeben.",
        en: "Three subject areas; the department decides duration, scope and contexts. In the chemistry profile, work is already at advanced level. Lower-secondary content only needs full treatment if it was missed. Numbering is ours."
      }
    },
    {
      grade: 12,
      toGrade: 13,
      sourceUrl: "https://www.fachanforderungen.de/",
      units: [
        {
          code: "QP1",
          title: {
            de: "Biomoleküle",
            en: "Biomolecules"
          },
          summary: {
            de: "Biochemie von Gesundheit und Ernährung; ein Bereich (Proteine, Kohlenhydrate oder Lipide) ausführlich, die anderen reduziert.",
            en: "Biochemistry of health and nutrition; one area (proteins, carbohydrates or lipids) in depth, the others reduced."
          },
          parts: [
            {
              code: "QP1.1",
              title: {
                de: "Biochemische Aspekte von Gesundheit und Ernährung",
                en: "Biochemistry of health and nutrition"
              },
              summary: {
                de: "Nährstoffe, Stoffwechsel, essentielle Bestandteile, physikalischer und biologischer Brennwert, Wirkstoffe.",
                en: "Nutrients, metabolism, essential components, physical and biological calorific value, active substances."
              },
              simulations: ["kohlenhydrate", "fette", "proteine"]
            },
            {
              code: "QP1.2 (W)",
              title: {
                de: "Proteine",
                en: "Proteins"
              },
              summary: {
                de: "Aminosäuren als Zwitterionen, isoelektrischer Punkt und Puffereigenschaften, Peptidbindung, Strukturebenen, Denaturierung, D/L, CIP-Nomenklatur.",
                en: "Amino acids as zwitterions, isoelectric point and buffering, peptide bond, structural levels, denaturation, D/L, CIP nomenclature."
              },
              simulations: [
                "proteine",
                "puffer"
              ]
            },
            {
              code: "QP1.3 (W)",
              title: {
                de: "Kohlenhydrate",
                en: "Carbohydrates"
              },
              summary: {
                de: "Glucose und Fructose, Modelldarstellungen, optische Aktivität und Mutarotation, Isomerien, glykosidische Bindung, Di- und Polysaccharide, Hydrolyse.",
                en: "Glucose and fructose, model representations, optical activity and mutarotation, isomerism, glycosidic bond, di- and polysaccharides, hydrolysis."
              },
              simulations: [
                "kohlenhydrate"
              ]
            },
            {
              code: "QP1.4 (W)",
              title: {
                de: "Lipide",
                en: "Lipids"
              },
              summary: {
                de: "Fette aus Glycerin und Fettsäuren, gesättigt und ungesättigt, Kennzahlen (Iod-, Säure-, Verseifungszahl) auch experimentell.",
                en: "Fats from glycerol and fatty acids, saturated and unsaturated, characteristic numbers (iodine, acid, saponification) also by experiment."
              },
              simulations: [
                "fette"
              ]
            }
          ]
        },
        {
          code: "QP2",
          title: {
            de: "Chemie und Umwelt",
            en: "Chemistry and the environment"
          },
          summary: {
            de: "Umweltanalytik verbindlich; mindestens ein Umweltbereich (Luft, Wasser oder Boden).",
            en: "Environmental analysis compulsory; at least one environmental area (air, water or soil)."
          },
          parts: [
            {
              code: "QP2.1",
              title: {
                de: "Analytik",
                en: "Analysis"
              },
              summary: {
                de: "Stoffmengen und Konzentrationen, Analysegenauigkeit, Fehler und Nachweisgrenzen, qualitative bis quantitative Verfahren.",
                en: "Amounts and concentrations, accuracy, errors and detection limits, qualitative to quantitative methods."
              },
              method: true,
              simulations: [
                // Entwurf
                "leitfaehigkeitstitration",
                // Entwurf
                "redoxtitration"
              ]
            },
            {
              code: "QP2.2 (W)",
              title: {
                de: "Luft und Atmosphärenchemie",
                en: "Air and atmospheric chemistry"
              },
              summary: {
                de: "Treibhauseffekt, Luftschadstoffe und Nachweise, Ozon, Kohlenstoffkreislauf und CO₂-Messung.",
                en: "Greenhouse effect, air pollutants and tests, ozone, carbon cycle and CO₂ measurement."
              },
              simulations: [
                "oxidationszahlen",
                "brennstoffzelle",
                "kohlenstoffkreislauf",
                "nachweise"
              ]
            },
            {
              code: "QP2.3 (W)",
              title: {
                de: "Wasser und Meereschemie",
                en: "Water and marine chemistry"
              },
              summary: {
                de: "Nachweis von Nitrat, Nitrit, Phosphat, Sulfat, Wasserhärte, Trinkwasser, Versauerung der Meere, Mikroplastik.",
                en: "Tests for nitrate, nitrite, phosphate, sulfate, water hardness, drinking water, ocean acidification, microplastics."
              },
              simulations: ["fotometrie", "nachweise"]
            },
            {
              code: "QP2.4 (W)",
              title: {
                de: "Boden und Agrarchemie",
                en: "Soil and agricultural chemistry"
              },
              summary: {
                de: "Bodenanalytik mit Boden-pH und Schwermetallen, Bodenbelastung und -schutz, Düngemittel.",
                en: "Soil analysis with soil pH and heavy metals, soil pollution and protection, fertilisers."
              },
              simulations: ["boden"]
            }
          ]
        },
        {
          code: "QP3",
          title: {
            de: "Chemie und Energie",
            en: "Chemistry and energy"
          },
          summary: {
            de: "Thermodynamik, chemische Stromgewinnung, Elektrolyse, Korrosion, Energieträger jenseits fossiler Brennstoffe.",
            en: "Thermodynamics, electrochemical power, electrolysis, corrosion, non-fossil energy sources."
          },
          parts: [
            {
              code: "QP3.1",
              title: {
                de: "Chemische Grundlagen von Energiekonzepten",
                en: "Chemical basis of energy concepts"
              },
              summary: {
                de: "1. und 2. Hauptsatz, innere Energie, Reaktionsenthalpie und -entropie, freie Enthalpie, Gibbs-Helmholtz-Gleichung.",
                en: "First and second law, internal energy, enthalpy and entropy of reaction, free enthalpy, Gibbs–Helmholtz equation."
              },
              simulations: [
                "kalorimetrie",
                "entropie",
                "freie-enthalpie"
              ]
            },
            {
              code: "QP3.2",
              title: {
                de: "Redoxreaktionen und chemische Stromgewinnung",
                en: "Redox and electrochemical power"
              },
              summary: {
                de: "Halbzellen und Potentiale, Standardwasserstoffhalbzelle, galvanische Zellen, Nernst-Gleichung, Akkumulatoren und Vergleich der Stromquellen.",
                en: "Half-cells and potentials, standard hydrogen electrode, galvanic cells, Nernst equation, rechargeable batteries and comparison of sources."
              },
              simulations: [
                "galvanische-zelle",
                "spannungsreihe",
                "nernst",
                "batterien-akkus"
              ]
            },
            {
              code: "QP3.3",
              title: {
                de: "Großtechnische Verfahren: Elektrolyse",
                en: "Industrial processes: electrolysis"
              },
              summary: {
                de: "Stoffgewinnung durch Elektrolyse als erzwungene Redoxreaktion, Überspannung, Bewertung nach Nachhaltigkeit.",
                en: "Producing substances by electrolysis as forced redox, overpotential, assessment by sustainability."
              },
              simulations: [
                "elektrolyse",
                "faraday"
              ]
            },
            {
              code: "QP3.4",
              title: {
                de: "Korrosion",
                en: "Corrosion"
              },
              summary: {
                de: "Elektrochemische Korrosion, Lokalelemente, Opferanoden.",
                en: "Electrochemical corrosion, local cells, sacrificial anodes."
              },
              simulations: [
                "korrosion"
              ]
            },
            {
              code: "QP3.5",
              title: {
                de: "Energieträger jenseits fossiler Brennstoffe",
                en: "Energy sources beyond fossil fuels"
              },
              summary: {
                de: "Zum Beispiel Brennstoffzelle oder Energie aus nachwachsenden Rohstoffen.",
                en: "For example fuel cell or energy from renewable raw materials."
              },
              simulations: [
                "brennstoffzelle"
              ]
            }
          ]
        },
        {
          code: "QP4",
          title: {
            de: "Chemie der funktionalen Stoffe und Materialien",
            en: "Chemistry of functional substances and materials"
          },
          summary: {
            de: "Ein Themenbereich ist Pflicht; im Profilfach sind die aromatischen Verbindungen immer Pflicht.",
            en: "One topic is compulsory; in the profile subject aromatic compounds are always compulsory."
          },
          parts: [
            {
              code: "QP4.1 (W)",
              title: {
                de: "Aromatische Verbindungen",
                en: "Aromatic compounds"
              },
              summary: {
                de: "Hybridisierung, Mesomerie, Orbitalmodell, Benzol und Derivate, elektrophile Substitution, Zweitsubstitution, induktiver und mesomerer Effekt, Synthesewege.",
                en: "Hybridisation, resonance, orbital model, benzene and derivatives, electrophilic substitution, second substitution, inductive and mesomeric effect, synthesis routes."
              },
              simulations: [
                "benzol-mesomerie",
                "aromatische-substitution",
                "orbitalmodell"
              ]
            },
            {
              code: "QP4.2 (W)",
              title: {
                de: "Farbstoffe",
                en: "Dyes"
              },
              summary: {
                de: "Farbsehen und Farbmischung, Farbstoffklassen, Farbstoffe und Pigmente, Färbeverfahren für Textilien.",
                en: "Colour vision and colour mixing, dye classes, dyes and pigments, dyeing of textiles."
              },
              simulations: [
                "farbstoffe"
              ]
            },
            {
              code: "QP4.3 (W)",
              title: {
                de: "Polymerchemie",
                en: "Polymer chemistry"
              },
              summary: {
                de: "Thermoplaste, Duroplaste, Elastomere; Polymerisation, Polykondensation, Polyaddition; Recycling, Polymerisationsgrad, Klebstoffe.",
                en: "Thermoplastics, thermosets, elastomers; addition polymerisation, condensation, polyaddition; recycling, degree of polymerisation, adhesives."
              },
              simulations: [
                "polymerisation",
                "kunststoffe",
                "polykondensation"
              ]
            },
            {
              code: "QP4.4 (W)",
              title: {
                de: "Wasch- und Reinigungsmittel, kosmetische Produkte",
                en: "Detergents and cosmetics"
              },
              summary: {
                de: "Tenside und Emulgatoren, Seife, Mizellen, Inhaltsstoffe und ihre Bewertung.",
                en: "Surfactants and emulsifiers, soap, micelles, ingredients and their assessment."
              },
              simulations: [
                "tenside"
              ]
            },
            {
              code: "QP4.5 (W)",
              title: {
                de: "Metalle",
                en: "Metals"
              },
              summary: {
                de: "Metallbindung, Eigenschaften und Partikelgröße (Nano), Gewinnung, Raffination, Recycling, Kugelpackungen.",
                en: "Metallic bonding, properties and particle size (nano), extraction, refining, recycling, sphere packings."
              },
              simulations: ["metallgewinnung",
                // Entwurf
                "nanomaterialien"
              ]
            },
            {
              code: "QP4.6 (W)",
              title: {
                de: "Chemie und Medikamente",
                en: "Chemistry and medicines"
              },
              summary: {
                de: "Eine Arzneimittelgruppe von Forschung bis Vermarktung, Dosierung, Wirkort, Medikamente auf Aromatenbasis.",
                en: "One drug class from research to marketing, dosage, site of action, aromatic-based drugs."
              },
              simulations: ["arzneimittel"]
            }
          ]
        },
        {
          code: "QP5",
          title: {
            de: "Gleichgewichte und Säure-Base (sachgebietsübergreifend)",
            en: "Equilibria and acid–base (cross-cutting)"
          },
          summary: {
            de: "Kap. 2.2 ohne feste Anbindung: Gleichgewicht, MWG, Autoprotolyse, pH-Vorhersage, Puffer, Indikatoren.",
            en: "Chapter 2.2 without fixed placement: equilibrium, law of mass action, autoprotolysis, pH prediction, buffers, indicators."
          },
          parts: [
            {
              code: "QP5.1",
              title: {
                de: "Chemisches Gleichgewicht und Massenwirkungsgesetz",
                en: "Chemical equilibrium and law of mass action"
              },
              summary: {
                de: "MWG formulieren, Lage aus der Gleichgewichtskonstante, Prinzip des kleinsten Zwangs, Katalysatoren beschleunigen die Einstellung.",
                en: "Writing the law, position from the constant, Le Chatelier, catalysts speed up reaching equilibrium."
              },
              simulations: [
                "gleichgewicht",
                "le-chatelier",
                "katalyse",
                // Entwurf
                "haber-bosch"
              ]
            },
            {
              code: "QP5.2",
              title: {
                de: "Protolyse, pH- und pK-Werte",
                en: "Protolysis, pH and pK"
              },
              summary: {
                de: "Autoprotolyse des Wassers, Säure- und Basenkonstante, näherungsweise pH-Vorhersage aus pKS und Konzentration.",
                en: "Autoprotolysis of water, acid and base constants, approximate pH from pKa and concentration."
              },
              simulations: [
                "saeurestaerke",
                "ph-wert"
              ]
            },
            {
              code: "QP5.3",
              title: {
                de: "Puffer und Indikatoren",
                en: "Buffers and indicators"
              },
              summary: {
                de: "Puffersysteme beschreiben und quantitativ als Säure-Base-Gleichgewichte deuten; Indikatoren als schwache Säuren.",
                en: "Describing buffers and treating them quantitatively as acid–base equilibria; indicators as weak acids."
              },
              simulations: [
                "puffer"
              ]
            },
            {
              code: "QP5.4",
              title: {
                de: "Elektrochemische Gleichgewichte",
                en: "Electrochemical equilibria"
              },
              summary: {
                de: "Doppelschicht als Redoxgleichgewicht, galvanische Zelle als Kopplung zweier Redoxgleichgewichte, Standardpotential.",
                en: "Double layer as redox equilibrium, galvanic cell as two coupled redox equilibria, standard potential."
              },
              simulations: [
                "spannungsreihe"
              ]
            }
          ]
        },
        {
          code: "QP6",
          title: {
            de: "Reaktionsmechanismen und Elektronenstruktur (sachgebietsübergreifend)",
            en: "Reaction mechanisms and electronic structure (cross-cutting)"
          },
          summary: {
            de: "Kap. 2.2: Reaktionstypen und Mechanismen, auch für Makromoleküle; Mesomerie, Aromatizität, Effekte, Synthesen planen.",
            en: "Chapter 2.2: reaction types and mechanisms, also for macromolecules; resonance, aromaticity, effects, planning syntheses."
          },
          parts: [
            {
              code: "QP6.1",
              title: {
                de: "Reaktionsmechanismen",
                en: "Reaction mechanisms"
              },
              summary: {
                de: "Radikalische, elektrophile und nucleophile Teilchen; Substitution, Addition, Eliminierung, Kondensation; Mechanismen der Makromolekülbildung.",
                en: "Radical, electrophilic and nucleophilic species; substitution, addition, elimination, condensation; mechanisms of polymer formation."
              },
              simulations: [
                "radikalische-substitution",
                "elektrophile-addition",
                "nukleophile-substitution",
                "eliminierung",
                "polymerisation"
              ]
            },
            {
              code: "QP6.2",
              title: {
                de: "Mesomerie und aromatischer Zustand",
                en: "Resonance and aromaticity"
              },
              summary: {
                de: "Grenzstrukturen, Delokalisierung der π-Elektronen, Hückel-Regel, Farbigkeit.",
                en: "Resonance structures, delocalised π electrons, Hückel's rule, colour."
              },
              simulations: [
                "benzol-mesomerie",
                "farbstoffe"
              ]
            },
            {
              code: "QP6.3",
              title: {
                de: "Isomerie und Chiralität",
                en: "Isomerism and chirality"
              },
              summary: {
                de: "cis-trans-Isomerie, Enantiomere und Diastereomere, optische Aktivität, CIP-System.",
                en: "cis–trans isomerism, enantiomers and diastereomers, optical activity, CIP system."
              },
              simulations: [
                "isomerie",
                "chiralitaet"
              ]
            },
            {
              code: "QP6.4",
              title: {
                de: "Synthesen planen",
                en: "Planning syntheses"
              },
              summary: {
                de: "Bekannte Mechanismen anwenden und Synthesen mit Reaktionsbedingungen planen.",
                en: "Applying known mechanisms and planning syntheses with conditions."
              },
              simulations: ["nukleophile-substitution", "elektrophile-addition", "eliminierung"]
            }
          ]
        }
      ],
      note: {
        de: "Vier Sachgebiete, die in den zwei Jahren alle behandelt werden; eine Bindung an Halbjahre gibt es nicht. Innerhalb der Sachgebiete wird gewählt (W). Kapitel 2.2 nennt zusätzlich sachgebietsübergreifende Inhalte; mit * markierte sind bei dreijährigem Chemieunterricht Pflicht. Die Unterscheidung Profilfach/erhöhtes Niveau ist im vorliegenden Dokument nur an wenigen Stellen zu erkennen. Die Nummern sind von uns vergeben.",
        en: "Four subject areas, all covered in the two years, not tied to terms. Choices are made within the areas (W). Chapter 2.2 adds cross-cutting content; items marked * are compulsory with three years of chemistry. The distinction profile subject/advanced level is visible only in a few places in this document. Numbering is ours."
      }
    }
  ]
};
