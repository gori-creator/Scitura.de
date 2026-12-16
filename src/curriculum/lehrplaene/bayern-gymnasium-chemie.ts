import type { StateCurriculum } from './types';

/**
 * Bayern, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/bayern-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const bayernGymnasiumChemie: StateCurriculum = {
  id: "bayern-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "bayern-gymnasium",
    en: "bavaria-gymnasium"
  },
  state: {
    de: "Bayern",
    en: "Bavaria"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "LehrplanPLUS",
  grades: [
    {
      grade: 5,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      units: [
        {
          code: "NT5 1.2",
          title: {
            de: "Natur und Technik 5: Luft, Wasser, Stoffe und Teilchen",
            en: "Natural Science and Technology 5: air, water, substances and particles"
          },
          summary: {
            de: "Luft als Gemisch mit Gasnachweisen, Wasser als Lösemittel, Stoffeigenschaften und Trennen sowie Teilchenmodell und Energieumwandlungen.",
            en: "Air as a mixture with gas tests, water as a solvent, properties and separation of substances, the particle model and energy conversions."
          },
          parts: [
            {
              code: "NT5 1.2.1",
              title: {
                de: "Luft und Wasser",
                en: "Air and water"
              },
              summary: {
                de: "Luft als Gemisch, Nachweis von Sauerstoff und Kohlenstoffdioxid; Aggregatzustände des Wassers und Wasser als Lösemittel.",
                en: "Air as a mixture, tests for oxygen and carbon dioxide; states of water and water as a solvent."
              },
              simulations: [
                "stoffeigenschaften",
                "trennverfahren",
                "luft"
              ]
            },
            {
              code: "NT5 1.2.2",
              title: {
                de: "Stoffe und Materialien",
                en: "Substances and materials"
              },
              summary: {
                de: "Schmelz- und Siedetemperatur, Dichte und Löseverhalten bestimmen und Stoffe trennen; Verbrennung als Wahlanwendung.",
                en: "Determining melting and boiling points, density and solubility and separating substances; combustion as an optional application."
              },
              simulations: ["stoffeigenschaften", "trennverfahren",
                "kristalle",
                // Entwurf
                "rotkohl"
              ]
            },
            {
              code: "NT5 1.2.3",
              title: {
                de: "Stoff-Teilchen-Konzept und Energieumwandlung",
                en: "Substance–particle concept and energy conversion"
              },
              summary: {
                de: "Teilchenmodell für Aggregatzustände und Lösevorgang; Energieumwandlung z. B. bei der Verbrennung.",
                en: "Particle model for states of matter and dissolving; energy conversion e.g. in combustion."
              },
              simulations: [
                "aggregatzustaende",
                "loesen-diffusion",
                "stoffumwandlung"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Chemie ist in 5 kein eigenes Fach. Erfasst sind nur die chemischen Inhalte aus Natur und Technik 5, Schwerpunkt Naturwissenschaftliches Arbeiten (Abschnitt 1.2 „Themenbereiche und Konzepte“); die Schule wählt dort Themenbereiche und Anwendungen aus.",
        en: "Chemistry is not a separate subject in grade 5. Only the chemistry content of Natural Science and Technology 5 (focus on scientific work, section 1.2 “topic areas and concepts”) is captured; schools choose topic areas and applications there."
      }
    },
    {
      grade: 6,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      units: [
        {
          code: "NT6 1.2",
          title: {
            de: "Natur und Technik 6: Zellatmung und Photosynthese auf Stoff- und Teilchenebene",
            en: "Natural Science and Technology 6: cellular respiration and photosynthesis at substance and particle level"
          },
          summary: {
            de: "Stoff- und Energieumwandlung bei Zellatmung und Photosynthese in einfacher Form beschreiben.",
            en: "Describing the conversion of matter and energy in cellular respiration and photosynthesis in simple form."
          },
          simulations: ["zellatmung-fotosynthese",
                // Entwurf
                "naehrstoffe"
              ]
        }
      ],
      note: {
        de: "In Natur und Technik 6 (Schwerpunkt Biologie) kommen Zellatmung und Photosynthese auf Stoff- und Teilchenebene vor; nur dieser chemische Anteil ist erfasst. Entwurf, bitte am Lehrplan prüfen.",
        en: "In Natural Science and Technology 6 (biology focus) cellular respiration and photosynthesis are treated at the level of substances and particles; only this chemistry share is captured. Draft, please check against the curriculum."
      }
    },
    {
      grade: 8,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      units: [
        {
          code: "C8 1",
          title: {
            de: "Wie Chemiker denken und arbeiten",
            en: "How chemists think and work"
          },
          summary: {
            de: "Gefahrstoffe, Arbeitstechniken, naturwissenschaftlicher Erkenntnisweg, Modelle, Formelsprache und Bewerten; begleitet alle Lernbereiche.",
            en: "Hazardous substances, lab techniques, the scientific method, models, formula language and evaluation; accompanies all learning areas."
          },
          method: true,
          simulations: [
            "gefahrstoffe"
          ]
        },
        {
          code: "C8 2",
          title: {
            de: "Stoffe und ihre Eigenschaften – Von beobachtbaren Stoffeigenschaften zum Teilchenmodell (ca. 23 Std.)",
            en: "Substances and their properties – from observable properties to the particle model (approx. 23 h)"
          },
          summary: {
            de: "Stoffe über Kenneigenschaften ordnen, Teilchenmodell anwenden, Gemische trennen, Gase nachweisen und Gehalte bestimmen.",
            en: "Classifying substances by characteristic properties, applying the particle model, separating mixtures, testing gases and determining contents."
          },
          parts: [
            {
              code: "C8 2.1",
              title: {
                de: "Kenneigenschaften und Teilchenmodell",
                en: "Characteristic properties and particle model"
              },
              summary: {
                de: "Schmelz- und Siedetemperatur, Dichte, Löslichkeit; Aggregatzustände mit dem Teilchenmodell.",
                en: "Melting and boiling point, density, solubility; states of matter with the particle model."
              },
              simulations: [
                "aggregatzustaende",
                "loesen-diffusion"
              ]
            },
            {
              code: "C8 2.2",
              title: {
                de: "Reinstoffe, Gemische und Trennverfahren",
                en: "Pure substances, mixtures and separation methods"
              },
              summary: {
                de: "Arten von Gemischen, Destillation, Chromatografie und Extraktion; Luft als Gemisch.",
                en: "Types of mixtures, distillation, chromatography and extraction; air as a mixture."
              },
              simulations: [
                "stoffeigenschaften",
                "trennverfahren",
                "chromatografie"
              ]
            },
            {
              code: "C8 2.3",
              title: {
                de: "Gasnachweise und Indikatoren",
                en: "Gas tests and indicators"
              },
              summary: {
                de: "Glimmspan-, Kalkwasser- und Knallgasprobe; saure, neutrale und basische Lösungen mit Indikatoren (Profil).",
                en: "Glowing splint, limewater and oxyhydrogen tests; acidic, neutral and basic solutions with indicators (profile)."
              },
              simulations: [
                "nachweise",
                "kalk"
              ]
            }
          ]
        },
        {
          code: "C8 3",
          title: {
            de: "Chemische Reaktion – Vom Teilchenmodell zum Daltonschen Atommodell (ca. 36 Std.)",
            en: "Chemical reaction – from the particle model to Dalton's atomic model (approx. 36 h)"
          },
          summary: {
            de: "Stoff- und Energieumsatz, Aktivierung und Katalyse, Massenerhaltung mit dem Dalton-Modell, Molekülformeln aus Gasvolumina und Stöchiometrie.",
            en: "Conversion of matter and energy, activation and catalysis, conservation of mass with Dalton's model, molecular formulae from gas volumes and stoichiometry."
          },
          parts: [
            {
              code: "C8 3.1",
              title: {
                de: "Stoff- und Energieumsatz",
                en: "Conversion of matter and energy"
              },
              summary: {
                de: "Exotherme und endotherme Reaktionen, Aktivierung, Katalyse und Energiediagramme.",
                en: "Exothermic and endothermic reactions, activation, catalysis and energy diagrams."
              },
              simulations: [
                "chemische-reaktion",
                "aktivierungsenergie"
              ]
            },
            {
              code: "C8 3.2",
              title: {
                de: "Massenerhaltung und Daltonsches Atommodell",
                en: "Conservation of mass and Dalton's atomic model"
              },
              summary: {
                de: "Massenerhaltung im offenen und geschlossenen System, Elemente, Verbindungen und Periodensystem als Informationsquelle.",
                en: "Conservation of mass in open and closed systems, elements, compounds and the periodic table as an information source."
              },
              simulations: [
                "massenerhaltung"
              ]
            },
            {
              code: "C8 3.3",
              title: {
                de: "Atommasse und Molekülformeln",
                en: "Atomic mass and molecular formulae"
              },
              summary: {
                de: "Avogadro-Hypothese, Volumengesetze, Gaswägung und einfaches Modell der Massenspektrometrie.",
                en: "Avogadro's hypothesis, volume laws, weighing gases and a simple model of mass spectrometry."
              },
              simulations: [
                "reaktionsgleichung",
                "molares-volumen",
                "massenspektrometrie"
              ]
            },
            {
              code: "C8 3.4",
              title: {
                de: "Stoffumsätze berechnen",
                en: "Calculating amounts in reactions"
              },
              summary: {
                de: "Stoffmenge, Masse, Volumen und Teilchenzahl mit Avogadro-Konstante, molarer Masse und molarem Volumen verknüpfen.",
                en: "Linking amount of substance, mass, volume and number of particles via the Avogadro constant, molar mass and molar volume."
              },
              simulations: [
                "stoffmenge",
                "technische-verfahren"
              ]
            },
            {
              code: "C8 3.5",
              title: {
                de: "Alkane und Energieträger",
                en: "Alkanes and fuels"
              },
              summary: {
                de: "Verbrennung einfacher Kohlenwasserstoffe, homologe Reihe der Alkane, CO2- und Energiebilanz fossiler und nachwachsender Energieträger, Kohlenstoffkreislauf.",
                en: "Combustion of simple hydrocarbons, homologous series of alkanes, CO2 and energy balance of fossil and renewable fuels, carbon cycle."
              },
              simulations: [
                "verbrennung",
                "alkane",
                "isomerie",
                "erdoel",
                "kohlenstoffkreislauf"
              ]
            }
          ]
        },
        {
          code: "C8 4",
          title: {
            de: "Chemische Verbindungen und ihre Eigenschaften – Vom Daltonschen Atommodell zum Kern-Hülle-Modell (ca. 25 Std.)",
            en: "Chemical compounds and their properties – from Dalton's model to the nucleus–shell model (approx. 25 h)"
          },
          summary: {
            de: "Atome, Moleküle und Ionen als Bausteine, Metallbindung, Ionenbindung und Salze, Ionennachweise und Rutherfords Streuversuch.",
            en: "Atoms, molecules and ions as building blocks, metallic bonding, ionic bonding and salts, tests for ions and Rutherford's scattering experiment."
          },
          parts: [
            {
              code: "C8 4.1",
              title: {
                de: "Bausteine der Reinstoffe und Metallbindung",
                en: "Building blocks of pure substances and metallic bonding"
              },
              summary: {
                de: "Leitfähigkeit, Atome, Moleküle und Ionen; Elektronengasmodell und Eigenschaften der Metalle.",
                en: "Conductivity, atoms, molecules and ions; electron gas model and properties of metals."
              },
              simulations: [
                "metallbindung"
              ]
            },
            {
              code: "C8 4.2",
              title: {
                de: "Ionenbindung und Salze",
                en: "Ionic bonding and salts"
              },
              summary: {
                de: "Ionengitter, Verhältnisformeln und Namen von Salzen, Eigenschaften von Salzen.",
                en: "Ionic lattice, empirical formulae and names of salts, properties of salts."
              },
              simulations: [
                "ionenbindung"
              ]
            },
            {
              code: "C8 4.3",
              title: {
                de: "Ionennachweise",
                en: "Tests for ions"
              },
              summary: {
                de: "Fällungs- und Farbreaktionen sowie Flammenfärbung.",
                en: "Precipitation and colour reactions and flame tests."
              },
              simulations: ["nachweise"]
            },
            {
              code: "C8 4.4",
              title: {
                de: "Kern-Hülle-Modell",
                en: "Nucleus–shell model"
              },
              summary: {
                de: "Rutherfords Streuversuch, Proton, Neutron und Elektron.",
                en: "Rutherford's scattering experiment, proton, neutron and electron."
              },
              simulations: [
                "atombau"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Chemie ab 8 gilt für das naturwissenschaftlich-technologische Gymnasium (NTG). An den anderen Ausbildungsrichtungen (HG, SG, MuG, WWG, SWG) beginnt Chemie in 9; dort stehen die Lernbereiche 2–4 dieser Stufe gekürzt in Chemie 9. Ein Teil der Stunden ist Profilbereich (Kennzeichnung „Profil:“, laut Fachprofil verbindlich für die Profilstunden).",
        en: "Chemistry from grade 8 applies to the science-and-technology track (NTG). In the other tracks (HG, SG, MuG, WWG, SWG) chemistry starts in grade 9, where learning areas 2–4 of this grade appear in shortened form in Chemistry 9. Part of the time is profile time (marked “Profil:”, binding for the profile lessons according to the subject profile)."
      }
    },
    {
      grade: 9,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      units: [
        {
          code: "C9 1",
          title: {
            de: "Wie Chemiker denken und arbeiten",
            en: "How chemists think and work"
          },
          summary: {
            de: "Arbeitstechniken, Erkenntnisweg, Modelle der Elektronendichte und Formeldarstellungen organischer Moleküle; begleitet alle Lernbereiche.",
            en: "Lab techniques, scientific method, electron density models and structural formulae of organic molecules; accompanies all learning areas."
          },
          method: true
        },
        {
          code: "C9 2",
          title: {
            de: "Atombau und gekürztes Periodensystem – Vom Kern-Hülle-Modell zum Energiestufenmodell (ca. 9 Std.)",
            en: "Atomic structure and shortened periodic table – from the nucleus–shell model to the energy level model (approx. 9 h)"
          },
          summary: {
            de: "Energiestufenmodell mit Ionisierungsenergie, Elektronenkonfiguration, Isotope, Hauptgruppen und Edelgasregel.",
            en: "Energy level model with ionisation energy, electron configuration, isotopes, main groups and the octet rule."
          },
          parts: [
            {
              code: "C9 2.1",
              title: {
                de: "Energiestufenmodell",
                en: "Energy level model"
              },
              summary: {
                de: "Ionisierungsenergien und Elektronenkonfiguration; Flammenfärbung und Linienspektrum (Profil).",
                en: "Ionisation energies and electron configuration; flame colours and line spectrum (profile)."
              },
              simulations: [
                "schalenmodell",
                "periodensystem",
                "atomspektren"
              ]
            },
            {
              code: "C9 2.2",
              title: {
                de: "Gekürztes Periodensystem und Edelgasregel",
                en: "Shortened periodic table and octet rule"
              },
              summary: {
                de: "Protonen- und Nukleonenzahl, Isotope, Hauptgruppen, Valenzelektronen, Ionenladung.",
                en: "Proton and nucleon number, isotopes, main groups, valence electrons, ionic charge."
              },
              simulations: [
                "atombau",
                // Entwurf
                "radioaktivitaet"
              ]
            }
          ]
        },
        {
          code: "C9 3",
          title: {
            de: "Donator-Akzeptor-Konzept – Elektronenübergänge (ca. 18 Std.)",
            en: "Donor–acceptor concept – electron transfer (approx. 18 h)"
          },
          summary: {
            de: "Redoxreaktion als Elektronenübergang bei Salzbildung und Elektrolyse sowie freiwillige Redoxreaktionen in einfachen Batterien.",
            en: "Redox reactions as electron transfer in salt formation and electrolysis, and spontaneous redox reactions in simple batteries."
          },
          parts: [
            {
              code: "C9 3.1",
              title: {
                de: "Elektrolyse und Salzbildung",
                en: "Electrolysis and salt formation"
              },
              summary: {
                de: "Elektrolyse als erzwungene Redoxreaktion, Salzbildung als exotherme Reaktion.",
                en: "Electrolysis as forced redox reaction, salt formation as exothermic reaction."
              },
              simulations: [
                "elektrolyse"
              ]
            },
            {
              code: "C9 3.2",
              title: {
                de: "Oxidation, Reduktion, Oxidations- und Reduktionsmittel",
                en: "Oxidation, reduction, oxidising and reducing agents"
              },
              summary: {
                de: "Elektronenabgabe und -aufnahme, Elektronendonator und -akzeptor; Redoxreihe der Metalle (Profil).",
                en: "Loss and gain of electrons, electron donor and acceptor; redox series of metals (profile)."
              },
              simulations: [
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen",
                "metallgewinnung"
              ]
            },
            {
              code: "C9 3.3",
              title: {
                de: "Elektrochemische Stromerzeugung",
                en: "Electrochemical generation of current"
              },
              summary: {
                de: "Freiwillige Redoxreaktion z. B. in Zink-Iod-Batterie oder Daniell-Element.",
                en: "Spontaneous redox reaction e.g. in a zinc–iodine battery or Daniell cell."
              },
              simulations: [
                "galvanische-zelle"
              ]
            }
          ]
        },
        {
          code: "C9 4",
          title: {
            de: "Moleküle – Mit dem einfachen Orbitalmodell zum Elektronenpaarabstoßungsmodell (ca. 21 Std.)",
            en: "Molecules – from the simple orbital model to the VSEPR model (approx. 21 h)"
          },
          summary: {
            de: "Elektronenpaarbindung mit einfachem Orbitalmodell, räumlicher Bau nach dem EPA-Modell, Mesomerie, Isomerie und Alkene.",
            en: "Covalent bonding with a simple orbital model, molecular shape with the VSEPR model, resonance, isomerism and alkenes."
          },
          parts: [
            {
              code: "C9 4.1",
              title: {
                de: "Elektronenpaarbindung und einfaches Orbitalmodell",
                en: "Covalent bonding and simple orbital model"
              },
              summary: {
                de: "Valenzstrichformeln, bindende und antibindende Orbitale des Wasserstoffmoleküls, Mehrfachbindung, Formalladung.",
                en: "Lewis formulae, bonding and antibonding orbitals of hydrogen, multiple bonds, formal charge."
              },
              simulations: [
                "elektronenpaarbindung"
              ]
            },
            {
              code: "C9 4.2",
              title: {
                de: "Elektronenpaarabstoßungsmodell und Mesomerie",
                en: "VSEPR model and resonance"
              },
              summary: {
                de: "Räumlicher Bau und Bindungswinkel; Grenzformeln z. B. beim Carbonat- und Nitrat-Ion.",
                en: "Molecular shape and bond angles; resonance structures e.g. of carbonate and nitrate ions."
              },
              simulations: [
                "molekuelgeometrie"
              ]
            },
            {
              code: "C9 4.3",
              title: {
                de: "Kohlenwasserstoffe: Isomerie, Alkene und Alkine",
                en: "Hydrocarbons: isomerism, alkenes and alkynes"
              },
              summary: {
                de: "Verzweigte und ringförmige Alkane, Konstitutionsisomerie, Doppel- und Dreifachbindung, E/Z-Isomerie, Nomenklatur.",
                en: "Branched and cyclic alkanes, constitutional isomerism, double and triple bonds, E/Z isomerism, nomenclature."
              },
              simulations: [
                "alkane",
                "isomerie",
                "alkene-alkine"
              ]
            }
          ]
        },
        {
          code: "C9 5",
          title: {
            de: "Wechselwirkungskonzept – Anziehung zwischen Teilchen (ca. 36 Std.)",
            en: "Interaction concept – attraction between particles (approx. 36 h)"
          },
          summary: {
            de: "Polare Bindung, funktionelle Gruppen, zwischenmolekulare Kräfte und ihre Folgen für Siedetemperatur, Löslichkeit und Wasser.",
            en: "Polar bonds, functional groups, intermolecular forces and their consequences for boiling point, solubility and water."
          },
          parts: [
            {
              code: "C9 5.1",
              title: {
                de: "Elektronegativität und Polarität",
                en: "Electronegativity and polarity"
              },
              summary: {
                de: "Partialladung, polare und unpolare Bindung, Molekülpolarität.",
                en: "Partial charge, polar and non-polar bonds, molecular polarity."
              },
              simulations: [
                "polaritaet"
              ]
            },
            {
              code: "C9 5.2",
              title: {
                de: "Funktionelle Gruppen",
                en: "Functional groups"
              },
              summary: {
                de: "Alkohole, Aldehyde, Ketone und Carbonsäuren benennen; Nachweise (Profil).",
                en: "Naming alcohols, aldehydes, ketones and carboxylic acids; tests (profile)."
              },
              simulations: [
                "alkohole"
              ]
            },
            {
              code: "C9 5.3",
              title: {
                de: "Zwischenmolekulare Wechselwirkungen",
                en: "Intermolecular interactions"
              },
              summary: {
                de: "London-Kräfte, Dipol-Dipol-Kräfte, Wasserstoffbrücken und Ion-Dipol-Kräfte; Viskosität, Siedetemperatur, Löslichkeit.",
                en: "London forces, dipole–dipole forces, hydrogen bonds and ion–dipole forces; viscosity, boiling point, solubility."
              },
              simulations: [
                "zwischenmolekulare-kraefte"
              ]
            },
            {
              code: "C9 5.4",
              title: {
                de: "Wasser, Lösemittel und Lösevorgang",
                en: "Water, solvents and dissolving"
              },
              summary: {
                de: "Besonderheiten des Wassers, hydrophil und lipophil, Hydratation und Energie beim Lösen von Salzen; Erdölprodukte.",
                en: "Special features of water, hydrophilic and lipophilic, hydration and energy when salts dissolve; petroleum products."
              },
              simulations: [
                "wasser"
              ]
            }
          ]
        }
      ],
      note: {
        de: "NTG-Weg. An den anderen Ausbildungsrichtungen beginnt Chemie in 9 mit den Inhalten von Chemie 8 (NTG) in gekürzter Form (Lernbereiche 2–4) sowie Atombau und Elektronenübergängen (Lernbereiche 5–6); Moleküle und Wechselwirkungen folgen dort erst in 10.",
        en: "Science-and-technology track. In the other tracks chemistry starts in grade 9 with a shortened version of NTG grade 8 (learning areas 2–4) plus atomic structure and electron transfer (learning areas 5–6); molecules and intermolecular forces follow there only in grade 10."
      }
    },
    {
      grade: 10,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      units: [
        {
          code: "C10 1",
          title: {
            de: "Wie Chemiker denken und arbeiten",
            en: "How chemists think and work"
          },
          summary: {
            de: "Maßlösungen herstellen, Gehaltsbestimmung durch Titration, Oxidationszahlen und Reaktionsmechanismen als Darstellungsform; begleitet alle Lernbereiche.",
            en: "Preparing standard solutions, determining content by titration, oxidation numbers and reaction mechanisms as a representation; accompanies all learning areas."
          },
          method: true
        },
        {
          code: "C10 2",
          title: {
            de: "Donator-Akzeptor-Konzept und Reversibilität bei Protonenübergängen (ca. 28 Std.)",
            en: "Donor–acceptor concept and reversibility in proton transfer (approx. 28 h)"
          },
          summary: {
            de: "Saure und basische Lösungen, Brønsted-Säuren und -Basen, reversible Protonenübergänge, Neutralisation und Titration.",
            en: "Acidic and basic solutions, Brønsted acids and bases, reversible proton transfer, neutralisation and titration."
          },
          parts: [
            {
              code: "C10 2.1",
              title: {
                de: "Saure und basische Lösungen, Indikatoren",
                en: "Acidic and basic solutions, indicators"
              },
              summary: {
                de: "Lösungen in Alltag, Technik und Biologie; Indikatoren und pH-Skala zur Einschätzung.",
                en: "Solutions in everyday life, technology and biology; indicators and the pH scale for estimation."
              },
              simulations: [
                "saeuren-laugen",
                "leitfaehigkeitstitration"
              ]
            },
            {
              code: "C10 2.2",
              title: {
                de: "Säuren und Basen nach Brønsted",
                en: "Brønsted acids and bases"
              },
              summary: {
                de: "Protonendonator, Protonenakzeptor, Ampholyt; Acidität und reversibler Protonenübergang; Kohlensäure phänomenologisch.",
                en: "Proton donor, proton acceptor, ampholyte; acidity and reversible proton transfer; carbonic acid phenomenologically."
              },
              simulations: [
                "saeurestaerke"
              ]
            },
            {
              code: "C10 2.3",
              title: {
                de: "Konzentration, Neutralisation und Titration",
                en: "Concentration, neutralisation and titration"
              },
              summary: {
                de: "Stoffmengenkonzentration, Neutralisation als exotherme Reaktion, Titration mit Äquivalenzpunkt (ohne pH-Titrationskurven).",
                en: "Concentration, neutralisation as exothermic reaction, titration with equivalence point (without pH titration curves)."
              },
              simulations: [
                "konzentration",
                "neutralisation",
                "titration"
              ]
            }
          ]
        },
        {
          code: "C10 3",
          title: {
            de: "Donator-Akzeptor-Konzept und Reversibilität bei Elektronenübergängen: Redoxreaktionen (ca. 28 Std.)",
            en: "Donor–acceptor concept and reversibility in electron transfer: redox reactions (approx. 28 h)"
          },
          summary: {
            de: "Oxidationszahlen und Redoxgleichungen, Metalle mit sauren Lösungen, Oxidation von Alkoholen, Aldehydnachweise und Brennstoffzellen.",
            en: "Oxidation numbers and redox equations, metals with acidic solutions, oxidation of alcohols, tests for aldehydes and fuel cells."
          },
          parts: [
            {
              code: "C10 3.1",
              title: {
                de: "Oxidationszahlen und Redoxgleichungen",
                en: "Oxidation numbers and redox equations"
              },
              summary: {
                de: "Regeln für Oxidationszahlen und Redoxgleichungen; Metalle mit Sauerstoff, Chlor, Wasser und sauren Lösungen.",
                en: "Rules for oxidation numbers and redox equations; metals with oxygen, chlorine, water and acidic solutions."
              },
              simulations: [
                "oxidationszahlen"
              ]
            },
            {
              code: "C10 3.2",
              title: {
                de: "Oxidation von Alkoholen",
                en: "Oxidation of alcohols"
              },
              summary: {
                de: "Alkohole mit verschiedenen Oxidationsmitteln oxidieren, Fehling-, Silberspiegel- und Schiff-Probe; Ethanol und Methanol.",
                en: "Oxidising alcohols with various oxidants, Fehling, silver mirror and Schiff tests; ethanol and methanol."
              },
              simulations: [
                "alkohole",
                "oxidation-alkohole"
              ]
            },
            {
              code: "C10 3.3",
              title: {
                de: "Redoxreaktionen in Alltag und Technik",
                en: "Redox reactions in everyday life and technology"
              },
              summary: {
                de: "Brennstoffzellen, Solarwasserstoff und weitere Beispiele.",
                en: "Fuel cells, solar hydrogen and other examples."
              },
              simulations: [
                "brennstoffzelle"
              ]
            }
          ]
        },
        {
          code: "C10 4",
          title: {
            de: "Donator-Akzeptor-Konzept und Reversibilität bei Nukleophil-Elektrophil-Reaktionen (ca. 28 Std.)",
            en: "Donor–acceptor concept and reversibility in nucleophile–electrophile reactions (approx. 28 h)"
          },
          summary: {
            de: "Mechanismus von Esterbildung und Esterhydrolyse, Fette, Seifen und Tenside sowie Mono- und Disaccharide.",
            en: "Mechanism of ester formation and hydrolysis, fats, soaps and surfactants, and mono- and disaccharides."
          },
          parts: [
            {
              code: "C10 4.1",
              title: {
                de: "Ester: Mechanismus und Eigenschaften",
                en: "Esters: mechanism and properties"
              },
              summary: {
                de: "Säurekatalysierte Esterkondensation und baseninduzierte Esterhydrolyse mit Mechanismus; Eigenschaften und Verwendung.",
                en: "Acid-catalysed ester condensation and base-induced ester hydrolysis with mechanism; properties and uses."
              },
              simulations: [
                "carbonsaeuren"
              ]
            },
            {
              code: "C10 4.2",
              title: {
                de: "Fette, Seifen und Tenside",
                en: "Fats, soaps and surfactants"
              },
              summary: {
                de: "Bau der Fette, Z-Konfiguration, Grenzflächenaktivität von Seifen und Tensiden, Waschmittel.",
                en: "Structure of fats, Z configuration, surface activity of soaps and surfactants, detergents."
              },
              simulations: [
                "fette",
                "tenside"
              ]
            },
            {
              code: "C10 4.3",
              title: {
                de: "Kohlenhydrate",
                en: "Carbohydrates"
              },
              summary: {
                de: "Glucose, Fructose und Saccharose; Ringschluss als nukleophile Addition, Keto-Enol-Tautomerie.",
                en: "Glucose, fructose and sucrose; ring closure as nucleophilic addition, keto–enol tautomerism."
              },
              simulations: [
                "kohlenhydrate"
              ]
            }
          ]
        }
      ],
      note: {
        de: "NTG-Weg. An den anderen Ausbildungsrichtungen behandelt Chemie 10 zusätzlich Moleküle und Wechselwirkungen (aus NTG 9) und die drei Donator-Akzeptor-Lernbereiche in kürzerer Zeit (je ca. 13–18 statt 28 Std.).",
        en: "Science-and-technology track. In the other tracks Chemistry 10 additionally covers molecules and intermolecular forces (from NTG grade 9) and the three donor–acceptor learning areas in less time (approx. 13–18 instead of 28 h each)."
      }
    },
    {
      grade: 11,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      units: [
        {
          code: "C11 1",
          title: {
            de: "Wie Chemiker denken und arbeiten",
            en: "How chemists think and work"
          },
          summary: {
            de: "Prozessbezogene Kompetenzen einschließlich der Wissenschaftswoche; begleitet alle Lernbereiche.",
            en: "Process skills including the science week; accompanies all learning areas."
          },
          method: true
        },
        {
          code: "C11 2",
          title: {
            de: "Lebensmittelchemie (ca. 34 Std.)",
            en: "Food chemistry (approx. 34 h)"
          },
          summary: {
            de: "Inhaltsstoffe von Lebensmitteln nachweisen, Chromatografie, optische Aktivität und Chiralität, Kohlenhydrate, Fette, Proteine und Verdauung.",
            en: "Testing food components, chromatography, optical activity and chirality, carbohydrates, fats, proteins and digestion."
          },
          parts: [
            {
              code: "C11 2.1",
              title: {
                de: "Lebensmittelinhaltsstoffe und Analytik",
                en: "Food components and analysis"
              },
              summary: {
                de: "Makro- und Mikronährstoffe, Nachweise und Titrationen, pH und pOH ohne MWG, Dünnschichtchromatografie mit Rf-Wert.",
                en: "Macro- and micronutrients, tests and titrations, pH and pOH without the law of mass action, thin-layer chromatography with Rf value."
              },
              simulations: [
                "chromatografie"
              ]
            },
            {
              code: "C11 2.2",
              title: {
                de: "Optische Aktivität und Stereochemie",
                en: "Optical activity and stereochemistry"
              },
              summary: {
                de: "Polarimeter und spezifischer Drehwinkel, asymmetrisches C-Atom, Fischer-Projektion, Enantiomere und Diastereomere.",
                en: "Polarimeter and specific rotation, asymmetric carbon atom, Fischer projection, enantiomers and diastereomers."
              },
              simulations: [
                "isomerie",
                "chiralitaet"
              ]
            },
            {
              code: "C11 2.3",
              title: {
                de: "Kohlenhydrate",
                en: "Carbohydrates"
              },
              summary: {
                de: "Monosaccharide mit Fischer- und Haworth-Projektion, Anomere, glykosidische Bindung, Di- und Polysaccharide.",
                en: "Monosaccharides with Fischer and Haworth projections, anomers, glycosidic bond, di- and polysaccharides."
              },
              simulations: [
                "kohlenhydrate"
              ]
            },
            {
              code: "C11 2.4",
              title: {
                de: "Fette, Proteine, Verdauung und Ernährung",
                en: "Fats, proteins, digestion and nutrition"
              },
              summary: {
                de: "Bau von Fetten und Aminosäuren, Peptidbindung, Enzyme und Verdauung, ausgewogene Ernährung.",
                en: "Structure of fats and amino acids, peptide bond, enzymes and digestion, balanced nutrition."
              },
              simulations: [
                "fette",
                "proteine"
              ]
            }
          ]
        },
        {
          code: "C11 3",
          title: {
            de: "Pharmazie (ca. 20 Std.)",
            en: "Pharmacy (approx. 20 h)"
          },
          summary: {
            de: "Arzneimittel im Verdauungssystem und Schmerzmittel: Wirkstoffe, Synthese und Reinheitsprüfung von Acetylsalicylsäure und Wirkung an Enzymen.",
            en: "Drugs in the digestive system and painkillers: active ingredients, synthesis and purity testing of aspirin and action on enzymes."
          },
          parts: [
            {
              code: "C11 3.1",
              title: {
                de: "Arzneimittel im Verdauungssystem (ca. 8 Std.)",
                en: "Drugs in the digestive system (approx. 8 h)"
              },
              summary: {
                de: "Magensäure, Antazida und Protonenpumpen-Hemmer, Verdauungshilfen.",
                en: "Stomach acid, antacids and proton pump inhibitors, digestive aids."
              },
              simulations: ["ph-wert"]
            },
            {
              code: "C11 3.2",
              title: {
                de: "Schmerzmittel (ca. 12 Std.)",
                en: "Painkillers (approx. 12 h)"
              },
              summary: {
                de: "Funktionelle Gruppen und einfache Retrosynthese, Synthese und Reinheitsprüfung von Acetylsalicylsäure, Hemmung von Enzymen, Darreichungsformen.",
                en: "Functional groups and simple retrosynthesis, synthesis and purity testing of aspirin, enzyme inhibition, dosage forms."
              },
              simulations: ["veresterung",
                "arzneimittel"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Der Fachlehrplan Chemie 11 liegt nur für das NTG vor; ob andere Ausbildungsrichtungen in 11 Chemie haben, ist offen. Entwurf, bitte am Lehrplan prüfen.",
        en: "The chemistry curriculum for grade 11 is available only for the science-and-technology track; whether other tracks have chemistry in grade 11 is open. Draft, please check against the curriculum."
      }
    },
    {
      grade: 12,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      units: [
        {
          code: "C12 1",
          title: {
            de: "Wie Chemikerinnen und Chemiker denken und arbeiten",
            en: "How chemists think and work"
          },
          summary: {
            de: "Prozessbezogene Kompetenzen; begleitet alle Lernbereiche.",
            en: "Process skills; accompanies all learning areas."
          },
          method: true
        },
        {
          code: "C12 2",
          title: {
            de: "Atombau (ca. 7 Std.) bzw. Atombau und koordinative Bindung (ca. 17 Std.)",
            en: "Atomic structure (approx. 7 h) or atomic structure and coordinate bonding (approx. 17 h)"
          },
          summary: {
            de: "Quantenzahlen, Besetzungsregeln und vollständiges Periodensystem; auf erhöhtem Niveau zusätzlich Spektren und Komplexe.",
            en: "Quantum numbers, filling rules and the full periodic table; at the advanced level also spectra and complexes."
          },
          parts: [
            {
              code: "C12 2.1",
              title: {
                de: "Quantenzahlen, Elektronenkonfiguration, Periodensystem",
                en: "Quantum numbers, electron configuration, periodic table"
              },
              summary: {
                de: "Aufbauprinzip, Pauli-Prinzip, Hundsche Regel, Kästchenschreibweise; s-, p-, d- und f-Block.",
                en: "Aufbau principle, Pauli principle, Hund's rule, box notation; s, p, d and f blocks."
              },
              simulations: [
                "periodensystem",
                "orbitalmodell"
              ]
            },
            {
              code: "C12 2.2",
              title: {
                de: "Spektren und Feinbau der Hülle (nur erhöhtes Niveau)",
                en: "Spectra and fine structure of the shell (advanced level only)"
              },
              summary: {
                de: "Wasserstoffspektrum, Emissionsspektren, Natrium-Doppellinie als Hinweise auf den Bau der Hülle.",
                en: "Hydrogen spectrum, emission spectra, sodium doublet as evidence for shell structure."
              },
              simulations: ["atomspektren"]
            },
            {
              code: "C12 2.3",
              title: {
                de: "Komplexe (nur erhöhtes Niveau)",
                en: "Complexes (advanced level only)"
              },
              summary: {
                de: "Koordinative Bindung, Koordinationszahl und -polyeder, Komplexstabilität, Ligandenaustausch, Komplexe in Natur und Analytik.",
                en: "Coordinate bonding, coordination number and geometry, complex stability, ligand exchange, complexes in nature and analysis."
              },
              simulations: ["komplexe"]
            }
          ]
        },
        {
          code: "C12 3",
          title: {
            de: "Analytik (ca. 8 bzw. 30 Std.)",
            en: "Analysis (approx. 8 or 30 h)"
          },
          summary: {
            de: "Nachweise für Ionen, Mehrfachbindungen und funktionelle Gruppen; auf erhöhtem Niveau zusätzlich Chromatografie, Redox- und komplexometrische Titration und Fotometrie.",
            en: "Tests for ions, multiple bonds and functional groups; at the advanced level also chromatography, redox and complexometric titration and photometry."
          },
          parts: [
            {
              code: "C12 3.1",
              title: {
                de: "Nachweisreaktionen",
                en: "Identification tests"
              },
              summary: {
                de: "Ionen, Mehrfachbindungen und funktionelle Gruppen nachweisen; Blindprobe, Hinweis und Nachweis.",
                en: "Testing for ions, multiple bonds and functional groups; blank test, indication and proof."
              },
              simulations: [
                "nachweise"
              ]
            },
            {
              code: "C12 3.2",
              title: {
                de: "Chromatografie (nur erhöhtes Niveau)",
                en: "Chromatography (advanced level only)"
              },
              summary: {
                de: "DC und ggf. HPLC oder GC, Auswertung mit Rf-Wert und Retentionszeit.",
                en: "TLC and possibly HPLC or GC, evaluation with Rf value and retention time."
              },
              simulations: [
                "chromatografie"
              ]
            },
            {
              code: "C12 3.3",
              title: {
                de: "Redox- und komplexometrische Titration (nur erhöhtes Niveau)",
                en: "Redox and complexometric titration (advanced level only)"
              },
              summary: {
                de: "Manganometrie und Wasserhärtebestimmung.",
                en: "Permanganometry and determining water hardness."
              },
              simulations: [
                "redoxtitration"
              ]
            },
            {
              code: "C12 3.4",
              title: {
                de: "Quantitative Fotometrie (nur erhöhtes Niveau)",
                en: "Quantitative photometry (advanced level only)"
              },
              summary: {
                de: "Absorptionsmaximum, Lambert-Beersches Gesetz, Kalibriergerade und Konzentrationsbestimmung.",
                en: "Absorption maximum, Beer–Lambert law, calibration line and concentration determination."
              },
              simulations: [
                "fotometrie"
              ]
            }
          ]
        },
        {
          code: "C12 4",
          title: {
            de: "Chemische Bindung (ca. 13 Std.)",
            en: "Chemical bonding (approx. 13 h)"
          },
          summary: {
            de: "Bindungs- und Wechselwirkungstypen im Überblick, Orbitale als Wellenfunktionen, LCAO-Molekülorbitale, HOMO/LUMO und Hybridisierung.",
            en: "Overview of bond and interaction types, orbitals as wave functions, LCAO molecular orbitals, HOMO/LUMO and hybridisation."
          },
          parts: [
            {
              code: "C12 4.1",
              title: {
                de: "Bindungs- und Wechselwirkungstypen",
                en: "Types of bonds and interactions"
              },
              summary: {
                de: "Metall-, Elektronenpaar-, koordinative und Ionenbindung sowie zwischenmolekulare Kräfte; Eigenschaften der Stoffklassen.",
                en: "Metallic, covalent, coordinate and ionic bonds and intermolecular forces; properties of classes of substances."
              },
              simulations: ["zwischenmolekulare-kraefte", "komplexe"]
            },
            {
              code: "C12 4.2",
              title: {
                de: "Orbitale und Molekülorbitale",
                en: "Orbitals and molecular orbitals"
              },
              summary: {
                de: "Doppelspalt mit Elektronen, Aufenthaltswahrscheinlichkeit, σ- und π-Molekülorbitale, HOMO und LUMO.",
                en: "Double slit with electrons, probability density, σ and π molecular orbitals, HOMO and LUMO."
              },
              simulations: ["orbitalmodell"]
            },
            {
              code: "C12 4.3",
              title: {
                de: "Hybridisierung und Mesomerie",
                en: "Hybridisation and resonance"
              },
              summary: {
                de: "sp³-, sp²- und sp-Hybridorbitale, konjugierte π-Bindungen und Mesomerie.",
                en: "sp³, sp² and sp hybrid orbitals, conjugated π bonds and resonance."
              },
              simulations: ["benzol-mesomerie", "orbitalmodell"]
            }
          ]
        },
        {
          code: "C12 5",
          title: {
            de: "Kohlenwasserstoffe – Energieträger und Reaktionspartner (ca. 17 bzw. 29 Std.)",
            en: "Hydrocarbons – fuels and reactants (approx. 17 or 29 h)"
          },
          summary: {
            de: "Energieträger, Systeme, Kalorimetrie und Satz von Hess sowie radikalische Substitution und elektrophile Addition; auf erhöhtem Niveau Aromaten, SE-Ar und SN.",
            en: "Fuels, systems, calorimetry and Hess's law, radical substitution and electrophilic addition; at the advanced level aromatics, electrophilic aromatic substitution and nucleophilic substitution."
          },
          parts: [
            {
              code: "C12 5.1",
              title: {
                de: "Energieträger und Reaktionsenthalpie",
                en: "Fuels and enthalpy of reaction"
              },
              summary: {
                de: "Fossile und nachwachsende Energieträger, offene, geschlossene und isolierte Systeme, Kalorimetrie, Brennwert, Satz von Hess.",
                en: "Fossil and renewable fuels, open, closed and isolated systems, calorimetry, calorific value, Hess's law."
              },
              simulations: [
                "erdoel",
                "kalorimetrie",
                "hess"
              ]
            },
            {
              code: "C12 5.2",
              title: {
                de: "Radikalische Substitution und elektrophile Addition",
                en: "Radical substitution and electrophilic addition"
              },
              summary: {
                de: "Homolyse und Heterolyse, Radikal, Nukleophil, Elektrophil; Halogenierung von Alkanen und Addition an Alkene.",
                en: "Homolysis and heterolysis, radical, nucleophile, electrophile; halogenation of alkanes and addition to alkenes."
              },
              simulations: [
                "radikalische-substitution",
                "elektrophile-addition"
              ]
            },
            {
              code: "C12 5.3",
              title: {
                de: "Aromaten und elektrophile aromatische Substitution (nur erhöhtes Niveau)",
                en: "Aromatics and electrophilic aromatic substitution (advanced level only)"
              },
              summary: {
                de: "Benzol mit Mesomerie-Energie, induktive und mesomere Effekte, SE-Ar mit Zwischenprodukt.",
                en: "Benzene with resonance energy, inductive and mesomeric effects, electrophilic aromatic substitution with intermediate."
              },
              simulations: [
                "benzol-mesomerie",
                "aromatische-substitution"
              ]
            },
            {
              code: "C12 5.4",
              title: {
                de: "Nukleophile Substitution (nur erhöhtes Niveau)",
                en: "Nucleophilic substitution (advanced level only)"
              },
              summary: {
                de: "Nukleophile Substitution u. a. an Halogenalkanen.",
                en: "Nucleophilic substitution e.g. on haloalkanes."
              },
              simulations: [
                "nukleophile-substitution",
                // Entwurf
                "eliminierung"
              ]
            },
            {
              code: "C12 5.5",
              title: {
                de: "Halogenkohlenwasserstoffe",
                en: "Halogenated hydrocarbons"
              },
              summary: {
                de: "Verwendung, Persistenz, Umwelt- und Gesundheitsaspekte.",
                en: "Uses, persistence, environmental and health aspects."
              },
              simulations: ["radikalische-substitution", "nukleophile-substitution"]
            }
          ]
        },
        {
          code: "C12 6",
          title: {
            de: "Reaktionsgeschwindigkeit – Ermittlung und Deutung auf Teilchenebene (ca. 7 bzw. 8 Std.)",
            en: "Reaction rate – measurement and interpretation at particle level (approx. 7 or 8 h)"
          },
          summary: {
            de: "Mittlere und momentane Geschwindigkeit, Einflussfaktoren mit RGT-Regel, Stoßtheorie mit Maxwell-Boltzmann-Verteilung und Katalyse.",
            en: "Average and instantaneous rate, influencing factors with the 10-degree rule, collision theory with the Maxwell–Boltzmann distribution and catalysis."
          },
          parts: [
            {
              code: "C12 6.1",
              title: {
                de: "Zeitlicher Verlauf und Einflussfaktoren",
                en: "Time course and influencing factors"
              },
              summary: {
                de: "Reaktionsgeschwindigkeit messen; Konzentration, Druck, Temperatur, Zerteilungsgrad und Katalysator.",
                en: "Measuring rate; concentration, pressure, temperature, degree of division and catalyst."
              },
              simulations: ["reaktionsgeschwindigkeit", "katalyse"]
            },
            {
              code: "C12 6.2",
              title: {
                de: "Stoßtheorie und Katalyse",
                en: "Collision theory and catalysis"
              },
              summary: {
                de: "Maxwell-Boltzmann-Verteilung, Mindest- und Aktivierungsenergie, homogene und heterogene Katalyse, Abgaskatalysator.",
                en: "Maxwell–Boltzmann distribution, threshold and activation energy, homogeneous and heterogeneous catalysis, catalytic converter."
              },
              simulations: [
                "katalyse",
                "reaktionsgeschwindigkeit"
              ]
            }
          ]
        },
        {
          code: "C12 7",
          title: {
            de: "Chemisches Gleichgewicht – Reversible Reaktion und dynamisches Gleichgewicht (ca. 14 bzw. 18 Std.)",
            en: "Chemical equilibrium – reversible reaction and dynamic equilibrium (approx. 14 or 18 h)"
          },
          summary: {
            de: "Dynamisches Gleichgewicht, Le Chatelier, Massenwirkungsgesetz mit Q und Kc, Ammoniaksynthese; auf erhöhtem Niveau Löslichkeitsprodukt.",
            en: "Dynamic equilibrium, Le Chatelier, law of mass action with Q and Kc, ammonia synthesis; at the advanced level solubility product."
          },
          parts: [
            {
              code: "C12 7.1",
              title: {
                de: "Dynamisches Gleichgewicht und Le Chatelier",
                en: "Dynamic equilibrium and Le Chatelier"
              },
              summary: {
                de: "Gleiche Raten von Hin- und Rückreaktion, Modelle und Simulationen; Temperatur, Druck, Konzentration und Katalysator.",
                en: "Equal rates of forward and back reaction, models and simulations; temperature, pressure, concentration and catalyst."
              },
              simulations: [
                "gleichgewicht",
                "le-chatelier"
              ]
            },
            {
              code: "C12 7.2",
              title: {
                de: "Massenwirkungsgesetz",
                en: "Law of mass action"
              },
              summary: {
                de: "Massenwirkungsquotient Q und Kc mit Rechenbeispielen für homogene Systeme.",
                en: "Reaction quotient Q and Kc with calculations for homogeneous systems."
              },
              simulations: [
                "gleichgewicht"
              ]
            },
            {
              code: "C12 7.3",
              title: {
                de: "Löslichkeitsgleichgewicht (nur erhöhtes Niveau)",
                en: "Solubility equilibrium (advanced level only)"
              },
              summary: {
                de: "Löslichkeitsprodukt, gleichioniger Zusatz, Silberhalogenide.",
                en: "Solubility product, common ion effect, silver halides."
              },
              simulations: [
                "loeslichkeitsprodukt"
              ]
            },
            {
              code: "C12 7.4",
              title: {
                de: "Technische und natürliche Gleichgewichte",
                en: "Technical and natural equilibria"
              },
              summary: {
                de: "Haber-Bosch-Verfahren, Ozeane und Kohlenstoffdioxid, ggf. Phosphatfällung.",
                en: "Haber–Bosch process, oceans and carbon dioxide, possibly phosphate precipitation."
              },
              simulations: [
                "kohlenstoffkreislauf",
                "haber-bosch"
              ]
            }
          ]
        },
        {
          code: "C12 8",
          title: {
            de: "Redoxgleichgewichte – Energetik und technische Anwendung (ca. 18 bzw. 25 Std.)",
            en: "Redox equilibria – energetics and technical application (approx. 18 or 25 h)"
          },
          summary: {
            de: "Galvanische Zellen, Standardpotenziale, Batterien, Akkus und Brennstoffzelle, Entropie und Elektrolyse; auf erhöhtem Niveau Nernst-Gleichung und Gibbs-Helmholtz.",
            en: "Galvanic cells, standard potentials, batteries, rechargeable batteries and fuel cell, entropy and electrolysis; at the advanced level Nernst equation and Gibbs–Helmholtz."
          },
          parts: [
            {
              code: "C12 8.1",
              title: {
                de: "Galvanische Zellen und Spannungsreihe",
                en: "Galvanic cells and electrochemical series"
              },
              summary: {
                de: "Metalle in Salzlösungen, Halbzellen, Zellspannung, Standardwasserstoffhalbzelle und Standardpotenziale.",
                en: "Metals in salt solutions, half-cells, cell voltage, standard hydrogen half-cell and standard potentials."
              },
              simulations: [
                "galvanische-zelle",
                "spannungsreihe"
              ]
            },
            {
              code: "C12 8.2",
              title: {
                de: "Konzentrationszelle und Nernst-Gleichung (nur erhöhtes Niveau)",
                en: "Concentration cell and Nernst equation (advanced level only)"
              },
              summary: {
                de: "Konzentrationsabhängigkeit des Redoxpotenzials.",
                en: "Concentration dependence of the redox potential."
              },
              simulations: [
                "nernst"
              ]
            },
            {
              code: "C12 8.3",
              title: {
                de: "Primär- und Sekundärzellen, Brennstoffzelle",
                en: "Primary and secondary cells, fuel cell"
              },
              summary: {
                de: "Zink-Luft-Batterie und weitere Typen, Lithium-Ionen- und Bleiakku, Brennstoffzelle, Elektromobilität.",
                en: "Zinc–air battery and other types, lithium-ion and lead–acid batteries, fuel cell, electromobility."
              },
              simulations: [
                "brennstoffzelle",
                "batterien-akkus"
              ]
            },
            {
              code: "C12 8.4",
              title: {
                de: "Energie und Entropie",
                en: "Energy and entropy"
              },
              summary: {
                de: "Hauptsätze der Thermodynamik, gebundene Energie T·ΔS, Elektrolyse als endergone Reaktion; Gibbs-Helmholtz-Gleichung und freie Enthalpie nur auf erhöhtem Niveau.",
                en: "Laws of thermodynamics, bound energy T·ΔS, electrolysis as endergonic reaction; Gibbs–Helmholtz equation and free enthalpy only at the advanced level."
              },
              simulations: [
                "entropie",
                "freie-enthalpie",
                "elektrolyse",
                "faraday"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Beide Niveaus haben dieselben acht Lernbereiche; Stunden in der Überschrift als grundlegend/erhöht. Was nur auf erhöhtem Niveau vorkommt, ist mit „(nur erhöhtes Niveau)“ gekennzeichnet.",
        en: "Both levels have the same eight learning areas; hours in the heading as basic/advanced. Content only at the advanced level is marked “(advanced level only)”."
      }
    },
    {
      grade: 13,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      units: [
        {
          code: "C13 1",
          title: {
            de: "Wie Chemikerinnen und Chemiker denken und arbeiten",
            en: "How chemists think and work"
          },
          summary: {
            de: "Prozessbezogene Kompetenzen; begleitet alle Lernbereiche.",
            en: "Process skills; accompanies all learning areas."
          },
          method: true
        },
        {
          code: "C13 2",
          title: {
            de: "Farbigkeit (ca. 7 Std.) bzw. Farbigkeit und Farbstoffe (ca. 20 Std.)",
            en: "Colour (approx. 7 h) or colour and dyes (approx. 20 h)"
          },
          summary: {
            de: "Farbmischung, Absorption und HOMO-LUMO-Abstand; auf erhöhtem Niveau Farbstoffklassen, Synthesen, Färbeverfahren und Indikatoren.",
            en: "Colour mixing, absorption and the HOMO–LUMO gap; at the advanced level classes of dyes, syntheses, dyeing methods and indicators."
          },
          parts: [
            {
              code: "C13 2.1",
              title: {
                de: "Farbigkeit und Absorption",
                en: "Colour and absorption"
              },
              summary: {
                de: "Additive und subtraktive Farbmischung, Komplementärfarben, HOMO-LUMO-Abstand, Absorptionsspektren.",
                en: "Additive and subtractive colour mixing, complementary colours, HOMO–LUMO gap, absorption spectra."
              },
              simulations: [
                "farbstoffe"
              ]
            },
            {
              code: "C13 2.2",
              title: {
                de: "Farbstoffklassen und Molekülbau (nur erhöhtes Niveau)",
                en: "Classes of dyes and molecular structure (advanced level only)"
              },
              summary: {
                de: "Polyene, Azo- und Triphenylmethanfarbstoffe, konjugierte Systeme, Chromophore und Auxochrome, Synthesen.",
                en: "Polyenes, azo and triphenylmethane dyes, conjugated systems, chromophores and auxochromes, syntheses."
              },
              simulations: ["farbstoffe"]
            },
            {
              code: "C13 2.3",
              title: {
                de: "Färben und Indikatoren (nur erhöhtes Niveau)",
                en: "Dyeing and indicators (advanced level only)"
              },
              summary: {
                de: "Farbstoffe an Fasern, Küpenfärbung mit Indigo, Säure-Base- und Redoxindikatoren.",
                en: "Dyes on fibres, vat dyeing with indigo, acid–base and redox indicators."
              },
              simulations: ["farbstoffe"]
            }
          ]
        },
        {
          code: "C13 3",
          title: {
            de: "Säure-Base-Gleichgewichte – Quantitative Analytik und deren Anwendung (ca. 14 bzw. 20 Std.)",
            en: "Acid–base equilibria – quantitative analysis and its application (approx. 14 or 20 h)"
          },
          summary: {
            de: "Brønsted-Konzept, Ionenprodukt, Ks/Kb, pH-Berechnung, Titrationskurven mit Halbtitration und Puffer nach Henderson-Hasselbalch.",
            en: "Brønsted concept, ion product, Ka/Kb, pH calculation, titration curves with half-titration and buffers using Henderson–Hasselbalch."
          },
          parts: [
            {
              code: "C13 3.1",
              title: {
                de: "Säurestärke und pH-Berechnung",
                en: "Acid strength and pH calculation"
              },
              summary: {
                de: "Autoprotolyse, pH und pOH, Ks, pKs, Kb, pKb, Näherungsformeln für starke und schwache Säuren und Basen, induktive Effekte.",
                en: "Autoionisation, pH and pOH, Ka, pKa, Kb, pKb, approximation formulae for strong and weak acids and bases, inductive effects."
              },
              simulations: [
                "saeurestaerke",
                "ph-wert"
              ]
            },
            {
              code: "C13 3.2",
              title: {
                de: "Titrationskurven",
                en: "Titration curves"
              },
              summary: {
                de: "Start-, Halbtitrations- und Äquivalenzpunkt, pKs durch Halbtitration, Indikatorwahl; mehrprotonige Säuren nur auf erhöhtem Niveau.",
                en: "Start, half-titration and equivalence point, pKa by half-titration, choice of indicator; polyprotic acids only at the advanced level."
              },
              simulations: [
                "titration"
              ]
            },
            {
              code: "C13 3.3",
              title: {
                de: "Puffer",
                en: "Buffers"
              },
              summary: {
                de: "Henderson-Hasselbalch-Gleichung am Acetatpuffer, Pufferkapazität; weitere Puffersysteme auf erhöhtem Niveau.",
                en: "Henderson–Hasselbalch equation with the acetate buffer, buffer capacity; further buffer systems at the advanced level."
              },
              simulations: [
                "puffer"
              ]
            }
          ]
        },
        {
          code: "C13 4",
          title: {
            de: "Natürliche und synthetische Makromoleküle (ca. 32 bzw. 41 Std.)",
            en: "Natural and synthetic macromolecules (approx. 32 or 41 h)"
          },
          summary: {
            de: "Aminosäuren, Peptide, Proteine und Enzyme sowie Kunststoffe mit Struktur, Synthese, Verwendung und Verwertung.",
            en: "Amino acids, peptides, proteins and enzymes, and plastics with structure, synthesis, use and recovery."
          },
          parts: [
            {
              code: "C13 4.1",
              title: {
                de: "Proteine und Enzyme",
                en: "Proteins and enzymes"
              },
              summary: {
                de: "Aminosäuren als Zwitterionen, isoelektrischer Punkt, Elektrophorese, Peptidbindung, Proteinstrukturen, Denaturierung, Enzymaktivität.",
                en: "Amino acids as zwitterions, isoelectric point, electrophoresis, peptide bond, protein structures, denaturation, enzyme activity."
              },
              simulations: [
                "isomerie",
                "chiralitaet",
                "proteine"
              ]
            },
            {
              code: "C13 4.2",
              title: {
                de: "Synthetische Makromoleküle – Werkstoffe nach Maß (ca. 18 bzw. 22 Std.)",
                en: "Synthetic macromolecules – tailor-made materials (approx. 18 or 22 h)"
              },
              summary: {
                de: "Thermoplaste, Duroplaste, Elastomere, radikalische Polymerisation mit Mechanismus, Polykondensation, Polyaddition (nur erhöhtes Niveau), Recycling.",
                en: "Thermoplastics, thermosets, elastomers, radical polymerisation with mechanism, polycondensation, polyaddition (advanced level only), recycling."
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
          code: "C13 5",
          title: {
            de: "Chemie und Nachhaltigkeit (ca. 10 Std.) bzw. Energie und Nachhaltigkeit (ca. 24 Std.)",
            en: "Chemistry and sustainability (approx. 10 h) or energy and sustainability (approx. 24 h)"
          },
          summary: {
            de: "Photosynthese und Wasserspaltung, Wasserstoffspeicher und Korrosion; auf erhöhtem Niveau Zersetzungsspannung, Überpotenzial, Faraday-Gesetze und weitere Speicher.",
            en: "Photosynthesis and water splitting, hydrogen storage and corrosion; at the advanced level decomposition voltage, overpotential, Faraday's laws and further storage."
          },
          parts: [
            {
              code: "C13 5.1",
              title: {
                de: "Wasserspaltung und Wasserstoffspeicher",
                en: "Water splitting and hydrogen storage"
              },
              summary: {
                de: "Photosynthese, elektrochemische und photokatalytische Wasserspaltung, Power-to-Gas.",
                en: "Photosynthesis, electrochemical and photocatalytic water splitting, power-to-gas."
              },
              simulations: ["elektrolyse", "brennstoffzelle",
                // Entwurf
                "nachhaltigkeit"
              ]
            },
            {
              code: "C13 5.2",
              title: {
                de: "Elektrolyse und Faraday-Gesetze (nur erhöhtes Niveau)",
                en: "Electrolysis and Faraday's laws (advanced level only)"
              },
              summary: {
                de: "Zersetzungsspannung, Überpotenzial, Chlor-Alkali-Elektrolyse, Faraday-Gesetze, Redox-Flow-Batterie.",
                en: "Decomposition voltage, overpotential, chlor-alkali electrolysis, Faraday's laws, redox flow battery."
              },
              simulations: [
                "elektrolyse",
                "faraday"
              ]
            },
            {
              code: "C13 5.3",
              title: {
                de: "Korrosion und Korrosionsschutz",
                en: "Corrosion and corrosion protection"
              },
              summary: {
                de: "Sauerstoff-, Säure- und Kontaktkorrosion, Passivierung, Opferanode.",
                en: "Oxygen, acid and contact corrosion, passivation, sacrificial anode."
              },
              simulations: [
                "korrosion"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Beide Niveaus haben dieselben fünf Lernbereiche (Lernbereich 5 heißt auf erhöhtem Niveau „Energie und Nachhaltigkeit“); Stunden in der Überschrift als grundlegend/erhöht. Was nur auf erhöhtem Niveau vorkommt, ist mit „(nur erhöhtes Niveau)“ gekennzeichnet.",
        en: "Both levels have the same five learning areas (area 5 is called “energy and sustainability” at the advanced level); hours in the heading as basic/advanced. Content only at the advanced level is marked “(advanced level only)”."
      }
    }
  ]
};
