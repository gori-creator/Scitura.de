import type { StateCurriculum } from './types';

/**
 * Niedersachsen, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/niedersachsen-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const niedersachsenGymnasiumChemie: StateCurriculum = {
  id: "niedersachsen-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "niedersachsen-gymnasium",
    en: "lower-saxony-gymnasium"
  },
  state: {
    de: "Niedersachsen",
    en: "Lower Saxony"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "Kerncurriculum",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.cuvo.nibis.de/",
      units: [
        {
          code: "ST",
          title: {
            de: "Basiskonzept Stoff-Teilchen",
            en: "Basic concept: substance and particle"
          },
          summary: {
            de: "Stoffe an Eigenschaften erkennen, Gemische trennen und den Bau der Stoffe mit einem Teilchenmodell beschreiben.",
            en: "Recognising substances by their properties, separating mixtures and describing matter with a particle model."
          },
          parts: [
            {
              code: "ST.1",
              title: {
                de: "Stoffe besitzen typische Eigenschaften",
                en: "Substances have typical properties"
              },
              summary: {
                de: "Stoffe und Körper unterscheiden; Sinneseigenschaften, Aggregatzustände, Brennbarkeit, Löslichkeit, Schmelz- und Siedetemperatur; saure, neutrale und alkalische Lösungen mit Indikatoren.",
                en: "Distinguishing substances and objects; sensory properties, states, flammability, solubility, melting and boiling points; acidic, neutral and alkaline solutions with indicators."
              },
              simulations: [
                "stoffeigenschaften",
                // Entwurf
                "kristalle"
              ]
            },
            {
              code: "ST.2",
              title: {
                de: "Stoffeigenschaften bestimmen ihre Verwendung und lassen sich nutzen",
                en: "Properties determine uses and can be exploited"
              },
              summary: {
                de: "Verwendung aus Eigenschaften ableiten; Reinstoffe und Gemische; Filtration, Sedimentation, Destillation und Chromatografie.",
                en: "Deriving uses from properties; pure substances and mixtures; filtration, sedimentation, distillation and chromatography."
              },
              simulations: [
                "trennverfahren"
              ]
            },
            {
              code: "ST.3",
              title: {
                de: "Stoffe bestehen aus Teilchen/Bausteinen",
                en: "Substances consist of particles"
              },
              summary: {
                de: "Bau der Stoffe im Teilchenmodell, Aggregatzustände und Diffusion auf Teilchenebene.",
                en: "Structure of matter in the particle model, states and diffusion at particle level."
              },
              simulations: [
                "stoffeigenschaften",
                "aggregatzustaende",
                "loesen-diffusion"
              ]
            }
          ]
        },
        {
          code: "EN",
          title: {
            de: "Basiskonzept Energie",
            en: "Basic concept: energy"
          },
          summary: {
            de: "Stoffe kommen je nach Temperatur in verschiedenen Aggregatzuständen vor.",
            en: "Substances occur in different states depending on temperature."
          },
          simulations: [
            "aggregatzustaende",
            "loesen-diffusion"
          ]
        }
      ],
      note: {
        de: "Beginn entscheidet die Schule: Das KC beschreibt Kompetenzen am Ende der Doppeljahrgänge 6, 8 und 10; in welchem Jahrgang Chemie unterrichtet wird, legt die Schule über die Stundentafel und den schuleigenen Arbeitsplan fest.",
        en: "The school decides when chemistry starts: the core curriculum lists outcomes at the end of the double years 6, 8 and 10; the school's timetable and work plan decide in which year chemistry is taught."
      }
    },
    {
      grade: 7,
      toGrade: 8,
      sourceUrl: "https://www.cuvo.nibis.de/",
      units: [
        {
          code: "ST",
          title: {
            de: "Basiskonzept Stoff-Teilchen",
            en: "Basic concept: substance and particle"
          },
          summary: {
            de: "Quantifizierbare Stoffeigenschaften, Nachweise, einfaches Atommodell und konstante Atomanzahlverhältnisse.",
            en: "Measurable properties, chemical tests, simple atomic model and constant atom ratios."
          },
          parts: [
            {
              code: "ST.1",
              title: {
                de: "Stoffe besitzen quantifizierbare Eigenschaften",
                en: "Substances have measurable properties"
              },
              summary: {
                de: "Schmelz- und Siedetemperatur, Dichte als Quotient aus Masse und Volumen.",
                en: "Melting and boiling points, density as mass divided by volume."
              },
              simulations: ["stoffeigenschaften", "aggregatzustaende"]
            },
            {
              code: "ST.2",
              title: {
                de: "Stoffe lassen sich nachweisen",
                en: "Substances can be detected"
              },
              summary: {
                de: "Nachweisreaktionen für Kohlenstoffdioxid, Sauerstoff und Wasser.",
                en: "Tests for carbon dioxide, oxygen and water."
              },
              simulations: [
                "nachweise",
                "luft",
                // Entwurf
                "naehrstoffe",
                // Entwurf
                "gefahrstoffe",
                // Entwurf
                "rotkohl"
              ]
            },
            {
              code: "ST.3",
              title: {
                de: "Atome bauen Stoffe auf",
                en: "Atoms build up substances"
              },
              summary: {
                de: "Einfaches Atommodell; Elemente und Verbindungen; Metalle, Nichtmetalle, Salze; Kreislauf der Atome in Stoffkreisläufen.",
                en: "Simple atomic model; elements and compounds; metals, non-metals, salts; cycling of atoms in material cycles."
              },
              simulations: ["atombau"]
            },
            {
              code: "ST.4",
              title: {
                de: "Atomanzahlen lassen sich bestimmen",
                en: "Numbers of atoms can be determined"
              },
              summary: {
                de: "Masse einer Stoffportion proportional zur Teilchenanzahl; konstante Atomanzahlverhältnisse in Verbindungen.",
                en: "Mass of a sample proportional to the number of particles; constant atom ratios in compounds."
              },
              simulations: [
                "massenerhaltung"
              ]
            }
          ]
        },
        {
          code: "CR",
          title: {
            de: "Basiskonzept Chemische Reaktion",
            en: "Basic concept: chemical reaction"
          },
          summary: {
            de: "Kennzeichen chemischer Reaktionen, Deutung auf Teilchenebene, Massenerhaltung, Reaktionsgleichungen und Stoffkreisläufe.",
            en: "Features of chemical reactions, particle-level interpretation, conservation of mass, chemical equations and material cycles."
          },
          parts: [
            {
              code: "CR.1",
              title: {
                de: "Chemische Reaktionen besitzen typische Kennzeichen",
                en: "Chemical reactions have typical features"
              },
              summary: {
                de: "Neue Stoffe entstehen, Energieumsatz; Sauerstoffübertragungsreaktionen.",
                en: "New substances form, energy is converted; oxygen-transfer reactions."
              },
              simulations: [
                "chemische-reaktion",
                "verbrennung",
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen"
              ]
            },
            {
              code: "CR.2",
              title: {
                de: "Chemische Reaktionen auf der Teilchenebene",
                en: "Chemical reactions at particle level"
              },
              summary: {
                de: "Atome bleiben erhalten und bilden neue Teilchenverbände; Gesetz von der Erhaltung der Masse.",
                en: "Atoms are conserved and form new particle groups; law of conservation of mass."
              },
              simulations: [
                "massenerhaltung"
              ]
            },
            {
              code: "CR.3",
              title: {
                de: "Chemische Reaktionen quantitativ beschreiben",
                en: "Describing reactions quantitatively"
              },
              summary: {
                de: "Reaktionsgleichungen aus Atomerhaltung und konstanten Atomanzahlverhältnissen aufstellen.",
                en: "Writing equations from conservation of atoms and constant atom ratios."
              },
              simulations: [
                "reaktionsgleichung",
                // Entwurf
                "technische-verfahren"
              ]
            },
            {
              code: "CR.4",
              title: {
                de: "Chemische Reaktionen bestimmen unsere Lebenswelt",
                en: "Chemical reactions shape our world"
              },
              summary: {
                de: "Einfache Atomkreisläufe in Natur und Technik als Systeme chemischer Reaktionen.",
                en: "Simple atom cycles in nature and technology as systems of chemical reactions."
              },
              simulations: [
                "kohlenstoffkreislauf",
                // Entwurf
                "zellatmung-fotosynthese"
              ]
            }
          ]
        },
        {
          code: "EN",
          title: {
            de: "Basiskonzept Energie",
            en: "Basic concept: energy"
          },
          summary: {
            de: "Energiegehalt von Stoffen, exotherme und endotherme Reaktionen, Aktivierungsenergie und Katalysator.",
            en: "Energy content of substances, exothermic and endothermic reactions, activation energy and catalysts."
          },
          parts: [
            {
              code: "EN.1",
              title: {
                de: "Chemische Systeme unterscheiden sich im Energiegehalt",
                en: "Chemical systems differ in energy content"
              },
              summary: {
                de: "Teilchenbewegung und Temperatur, Energieaustausch mit der Umgebung, exotherm und endotherm, Energiediagramme.",
                en: "Particle motion and temperature, energy exchange with the surroundings, exothermic and endothermic, energy diagrams."
              },
              simulations: [
                "chemische-reaktion"
              ]
            },
            {
              code: "EN.2",
              title: {
                de: "Katalysatoren",
                en: "Catalysts"
              },
              summary: {
                de: "Wirkung eines Katalysators auf die Aktivierungsenergie und Beeinflussung chemischer Reaktionen.",
                en: "Effect of a catalyst on activation energy and on controlling reactions."
              },
              simulations: [
                "aktivierungsenergie"
              ]
            }
          ]
        }
      ]
    },
    {
      grade: 9,
      toGrade: 10,
      sourceUrl: "https://www.cuvo.nibis.de/",
      units: [
        {
          code: "ST",
          title: {
            de: "Basiskonzept Stoff-Teilchen",
            en: "Basic concept: substance and particle"
          },
          summary: {
            de: "Molekülbegriff, Stoffmenge, differenziertes Atommodell, Periodensystem, Bindungsarten und Nachweise.",
            en: "Molecules, amount of substance, refined atomic model, periodic table, types of bonding and tests."
          },
          parts: [
            {
              code: "ST.1",
              title: {
                de: "Gase sind aus Atomen oder Molekülen aufgebaut",
                en: "Gases consist of atoms or molecules"
              },
              summary: {
                de: "Molekülbegriff und Gesetz von Avogadro.",
                en: "Molecules and Avogadro's law."
              },
              simulations: [
                "molares-volumen"
              ]
            },
            {
              code: "ST.2",
              title: {
                de: "Stoffmengen",
                en: "Amounts of substance"
              },
              summary: {
                de: "Stoffmenge, molare Masse und molares Volumen; Stoffportion und Stoffmenge; Rechnen mit Größengleichungen.",
                en: "Amount of substance, molar mass and molar volume; sample and amount; calculations with quantity equations."
              },
              simulations: [
                "stoffmenge",
                "molares-volumen"
              ]
            },
            {
              code: "ST.3",
              title: {
                de: "Atome besitzen einen differenzierten Bau",
                en: "Atoms have a detailed structure"
              },
              summary: {
                de: "Protonen, Neutronen und Elektronen; Energieniveaus der Atomhülle; Atome und Ionen.",
                en: "Protons, neutrons and electrons; energy levels of the shell; atoms and ions."
              },
              simulations: [
                "atombau",
                "massenspektrometrie",
                // Entwurf
                "radioaktivitaet",
                "atomspektren"
              ]
            },
            {
              code: "ST.4",
              title: {
                de: "Periodensystem und Elementfamilien",
                en: "Periodic table and element groups"
              },
              summary: {
                de: "Aufbau des PSE aus dem Atommodell; Alkalimetalle und Halogene vergleichen; Eigenschaften voraussagen.",
                en: "Building the periodic table from the atomic model; comparing alkali metals and halogens; predicting properties."
              },
              simulations: [
                "schalenmodell",
                "periodensystem"
              ]
            },
            {
              code: "ST.5",
              title: {
                de: "Atome gehen Bindungen ein",
                en: "Atoms form bonds"
              },
              summary: {
                de: "Ionenbindung und Elektronenpaarbindung, polar und unpolar; EPA-Modell; Lewis-Schreibweise mit Edelgaskonfiguration.",
                en: "Ionic and covalent bonds, polar and non-polar; VSEPR model; Lewis structures with noble-gas configuration."
              },
              simulations: [
                "ionenbindung",
                "elektronenpaarbindung",
                "molekuelgeometrie",
                "polaritaet",
                // Entwurf
                "metallbindung",
                // Entwurf
                "wasser"
              ]
            },
            {
              code: "ST.6",
              title: {
                de: "Stoffnachweise auf Teilchen zurückführen",
                en: "Tests explained by particles"
              },
              summary: {
                de: "Nachweise für Alkalimetalle und Halogenide; pH-Skala und H3O+- bzw. OH−-Ionen.",
                en: "Tests for alkali metals and halides; pH scale and H3O+ or OH− ions."
              },
              simulations: [
                "nachweise",
                "saeuren-laugen",
                // Entwurf
                "kalk"
              ]
            }
          ]
        },
        {
          code: "SE",
          title: {
            de: "Basiskonzept Struktur-Eigenschaft",
            en: "Basic concept: structure and properties"
          },
          summary: {
            de: "Eigenschaften von Ionen- und Molekülverbindungen aus Bindungsmodellen erklären: Elektronegativität, Wasserstoffbrücken, Löslichkeit von Salzen, Leitfähigkeit.",
            en: "Explaining properties of ionic and molecular compounds by bonding models: electronegativity, hydrogen bonds, solubility of salts, conductivity."
          },
          simulations: [
            "ionenbindung",
            "polaritaet",
            "zwischenmolekulare-kraefte"
          ]
        },
        {
          code: "CR",
          title: {
            de: "Basiskonzept Chemische Reaktion",
            en: "Basic concept: chemical reaction"
          },
          summary: {
            de: "Reaktion als Spaltung und Bildung von Bindungen; Redoxreaktionen als Elektronenübertragung, Säure-Base-Reaktionen als Protonenübertragung, Neutralisation, Donator-Akzeptor-Prinzip, Stoffmengenkonzentration.",
            en: "Reaction as breaking and forming bonds; redox as electron transfer, acid–base as proton transfer, neutralisation, donor–acceptor principle, molar concentration."
          },
          simulations: [
            "saeurestaerke",
            "neutralisation",
            "titration",
            "konzentration",
            "metallgewinnung"
          ]
        },
        {
          code: "EN",
          title: {
            de: "Basiskonzept Energie",
            en: "Basic concept: energy"
          },
          summary: {
            de: "Ionisierungsenergien und Bau der Atomhülle, Edelgaskonfiguration; Energiebilanz des Lösens von Salzen mit Gitter- und Hydratationsenergie.",
            en: "Ionisation energies and electron shell, noble-gas configuration; energy balance of dissolving salts with lattice and hydration energy."
          },
          simulations: [
            "atombau",
            "schalenmodell",
            "periodensystem"
          ]
        }
      ]
    },
    {
      grade: 11,
      sourceUrl: "https://www.cuvo.nibis.de/",
      units: [
        {
          code: "EP.1",
          title: {
            de: "Strukturen von Molekülen organischer Stoffe",
            en: "Structures of organic molecules"
          },
          summary: {
            de: "Organische und anorganische Stoffe, Alkane und homologe Reihe, Strukturisomerie, Lewis-Schreibweise und EPA-Modell.",
            en: "Organic and inorganic substances, alkanes and homologous series, structural isomerism, Lewis structures and VSEPR model."
          },
          simulations: [
            "alkane",
            "isomerie"
          ]
        },
        {
          code: "EP.2",
          title: {
            de: "Reaktionen von Alkanen",
            en: "Reactions of alkanes"
          },
          summary: {
            de: "Verbrennung auf Stoff- und Teilchenebene, Energiegehalt und Energiediagramm, Stoffmenge und stöchiometrische Berechnungen, Kohlenstoffdioxidmasse; Treibhauseffekt.",
            en: "Combustion at substance and particle level, energy content and energy diagram, amount of substance and stoichiometry, mass of carbon dioxide; greenhouse effect."
          },
          simulations: [
            "alkane",
            "isomerie",
            "kohlenstoffkreislauf"
          ]
        },
        {
          code: "EP.3",
          title: {
            de: "Reaktionen von Alkanolen",
            en: "Reactions of alkanols"
          },
          summary: {
            de: "Oxidation von Alkanolen mit Kupferoxid, Oxidationszahlen, primäre, sekundäre und tertiäre Alkanole; Alkanale, Alkanone, Alkansäuren und ihre funktionellen Gruppen.",
            en: "Oxidation of alkanols with copper oxide, oxidation numbers, primary, secondary and tertiary alkanols; aldehydes, ketones, carboxylic acids and their functional groups."
          },
          simulations: [
            "alkohole",
            "oxidation-alkohole",
            "oxidationszahlen"
          ]
        },
        {
          code: "EP.4",
          title: {
            de: "Eigenschaften organischer Stoffe",
            en: "Properties of organic substances"
          },
          summary: {
            de: "Elektronegativität, polare Bindung, Dipole, Ionenbindung; London-Kräfte, Dipol-Dipol- und Ionen-Dipol-Wechselwirkungen, Wasserstoffbrücken; hydrophil und lipophil.",
            en: "Electronegativity, polar bonds, dipoles, ionic bonding; London forces, dipole–dipole and ion–dipole interactions, hydrogen bonds; hydrophilic and lipophilic."
          },
          simulations: [
            "zwischenmolekulare-kraefte",
            // Entwurf
            "tenside"
          ]
        },
        {
          code: "EP.5",
          title: {
            de: "Technische Verfahren",
            en: "Industrial processes"
          },
          summary: {
            de: "Erdöl, Erdgas und Biogas; fraktionierte Destillation, thermisches Cracken, Alkene; Gaschromatografie.",
            en: "Crude oil, natural gas and biogas; fractional distillation, thermal cracking, alkenes; gas chromatography."
          },
          simulations: [
            "chromatografie",
            "alkene-alkine",
            "erdoel",
            // Entwurf
            "haber-bosch"
          ]
        }
      ]
    },
    {
      grade: 12,
      toGrade: 13,
      sourceUrl: "https://www.cuvo.nibis.de/",
      units: [
        {
          code: "Q.1",
          title: {
            de: "Energetische und kinetische Aspekte chemischer Reaktionen",
            en: "Energetic and kinetic aspects of reactions"
          },
          summary: {
            de: "Innere Energie, Enthalpie, Kalorimetrie, Satz von Hess; Reaktionsgeschwindigkeit und Katalyse; im eA Entropie und freie Enthalpie.",
            en: "Internal energy, enthalpy, calorimetry, Hess's law; reaction rate and catalysis; at advanced level entropy and Gibbs energy."
          },
          parts: [
            {
              code: "Q.1.1",
              title: {
                de: "Energetik",
                en: "Energetics"
              },
              summary: {
                de: "Innere Energie, erster Hauptsatz, Enthalpieänderung, Standard-Bildungsenthalpie, Kalorimetrie, Satz von Hess, Lösungsenthalpie.",
                en: "Internal energy, first law, enthalpy change, standard enthalpy of formation, calorimetry, Hess's law, enthalpy of solution."
              },
              simulations: [
                "kalorimetrie",
                "hess"
              ]
            },
            {
              code: "Q.1.2 (eA)",
              title: {
                de: "Entropie und freie Enthalpie (eA)",
                en: "Entropy and Gibbs energy (advanced)"
              },
              summary: {
                de: "Zweiter Hauptsatz, Entropie, Energieentwertung, freie Enthalpie und Gibbs-Helmholtz-Gleichung.",
                en: "Second law, entropy, energy degradation, Gibbs energy and the Gibbs–Helmholtz equation."
              },
              simulations: [
                "entropie",
                "freie-enthalpie"
              ]
            },
            {
              code: "Q.1.3",
              title: {
                de: "Reaktionsgeschwindigkeit und Katalyse",
                en: "Reaction rate and catalysis"
              },
              summary: {
                de: "Reaktionsgeschwindigkeit als Konzentrationsänderung pro Zeit, Einflussfaktoren und Stoßtheorie, Katalysator und Übergangszustand.",
                en: "Rate as change of concentration per time, influencing factors and collision theory, catalyst and transition state."
              },
              simulations: [
                "reaktionsgeschwindigkeit",
                "katalyse"
              ]
            }
          ]
        },
        {
          code: "Q.2",
          title: {
            de: "Chemisches Gleichgewicht",
            en: "Chemical equilibrium"
          },
          summary: {
            de: "Gleichgewicht auf Stoff- und Teilchenebene, Massenwirkungsgesetz, Le Chatelier, Katalyse in technischen Prozessen; im eA Rechnungen und Löslichkeitsprodukt.",
            en: "Equilibrium at substance and particle level, law of mass action, Le Chatelier, catalysis in industry; at advanced level calculations and solubility product."
          },
          parts: [
            {
              code: "Q.2.1",
              title: {
                de: "Gleichgewicht und Massenwirkungsgesetz",
                en: "Equilibrium and law of mass action"
              },
              summary: {
                de: "Geschlossenes System, Gleichgewichtskonzentrationen, Kc und Lage des Gleichgewichts, Prinzip von Le Chatelier, Temperaturabhängigkeit von K, homogene und heterogene Katalyse.",
                en: "Closed system, equilibrium concentrations, Kc and position of equilibrium, Le Chatelier's principle, temperature dependence of K, homogeneous and heterogeneous catalysis."
              },
              simulations: [
                "katalyse",
                "gleichgewicht",
                "le-chatelier"
              ]
            },
            {
              code: "Q.2.2 (eA)",
              title: {
                de: "Gleichgewichtsrechnungen und Löslichkeitsgleichgewichte (eA)",
                en: "Equilibrium calculations and solubility equilibria (advanced)"
              },
              summary: {
                de: "Gleichgewichtskonstanten und -konzentrationen berechnen; Löslichkeitsgleichgewicht und Löslichkeitsprodukt, Fällungsreaktionen.",
                en: "Calculating equilibrium constants and concentrations; solubility equilibrium and solubility product, precipitation reactions."
              },
              simulations: [
                "gleichgewicht",
                "loeslichkeitsprodukt"
              ]
            }
          ]
        },
        {
          code: "Q.3",
          title: {
            de: "Protonenübertragungsreaktionen",
            en: "Proton-transfer reactions"
          },
          summary: {
            de: "Brønsted-Theorie, Titration, Autoprotolyse, pH-Wert, Ks und Kb; im eA Titrationskurven und Puffer.",
            en: "Brønsted theory, titration, autoprotolysis, pH, Ka and Kb; at advanced level titration curves and buffers."
          },
          parts: [
            {
              code: "Q.3.1",
              title: {
                de: "Säure-Base-Theorie und Titration",
                en: "Acid–base theory and titration"
              },
              summary: {
                de: "Brønsted, korrespondierende Säure-Base-Paare, Neutralisation, Indikatoren, Konzentrationsbestimmung durch Titration; eA mehrprotonige Säuren.",
                en: "Brønsted, conjugate acid–base pairs, neutralisation, indicators, determining concentration by titration; advanced: polyprotic acids."
              },
              simulations: [
                "titration",
                "leitfaehigkeitstitration"
              ]
            },
            {
              code: "Q.3.2",
              title: {
                de: "pH-Wert und Säurestärke",
                en: "pH and acid strength"
              },
              summary: {
                de: "Autoprotolyse, pH-Definition, Säure- und Basenkonstante, pH starker und schwacher einprotoniger Säuren und von Hydroxid-Lösungen, pKs und pKb; eA Salzlösungen und alkalische Lösungen.",
                en: "Autoprotolysis, definition of pH, acid and base constants, pH of strong and weak monoprotic acids and of hydroxide solutions, pKa and pKb; advanced: salt and alkaline solutions."
              },
              simulations: [
                "saeurestaerke",
                "ph-wert"
              ]
            },
            {
              code: "Q.3.3 (eA)",
              title: {
                de: "Titrationskurven und Puffer (eA)",
                en: "Titration curves and buffers (advanced)"
              },
              summary: {
                de: "Charakteristische Punkte von Titrationskurven, Halbäquivalenzpunkt, Puffer nach Brønsted, Henderson-Hasselbalch-Gleichung, Pufferbereich.",
                en: "Key points of titration curves, half-equivalence point, buffers by Brønsted, Henderson–Hasselbalch equation, buffer range."
              },
              simulations: [
                "titration",
                "puffer"
              ]
            }
          ]
        },
        {
          code: "Q.4",
          title: {
            de: "Elektronenübertragungsreaktionen",
            en: "Electron-transfer reactions"
          },
          summary: {
            de: "Redoxreaktionen, galvanische Zellen, Standardpotenziale, Korrosion und Elektrolyse; im eA Nernst, Faraday, Zersetzungsspannung und Batterien, Akkus und Brennstoffzellen.",
            en: "Redox reactions, galvanic cells, standard potentials, corrosion and electrolysis; at advanced level Nernst, Faraday, decomposition voltage and batteries, rechargeables and fuel cells."
          },
          parts: [
            {
              code: "Q.4.1",
              title: {
                de: "Redoxreaktionen",
                en: "Redox reactions"
              },
              summary: {
                de: "Elektronenübertragung, Oxidationszahlen, Redoxpaare, Teil- und Gesamtgleichungen, Redoxreihe der Metalle, Donator-Akzeptor-Konzept; eA Redoxtitration.",
                en: "Electron transfer, oxidation numbers, redox pairs, half and overall equations, reactivity series of metals, donor–acceptor concept; advanced: redox titration."
              },
              simulations: [
                "oxidationszahlen",
                "spannungsreihe",
                "redoxtitration"
              ]
            },
            {
              code: "Q.4.2",
              title: {
                de: "Galvanische Zellen",
                en: "Galvanic cells"
              },
              summary: {
                de: "Bau und Funktion, elektrochemische Doppelschicht, Elektronengasmodell, Standard-Wasserstoffelektrode, Standardpotenzial, Zellspannung unter Standardbedingungen.",
                en: "Structure and function, electrochemical double layer, electron-gas model, standard hydrogen electrode, standard potential, cell voltage under standard conditions."
              },
              simulations: [
                "galvanische-zelle",
                "spannungsreihe"
              ]
            },
            {
              code: "Q.4.3 (eA)",
              title: {
                de: "Nernst-Gleichung (eA)",
                en: "Nernst equation (advanced)"
              },
              summary: {
                de: "Konzentrationsabhängigkeit der Potenziale, Halbzellenpotenziale berechnen (ohne pH und Temperatur).",
                en: "Concentration dependence of potentials, calculating half-cell potentials (without pH and temperature)."
              },
              simulations: [
                "nernst"
              ]
            },
            {
              code: "Q.4.4",
              title: {
                de: "Korrosion und Korrosionsschutz",
                en: "Corrosion and protection"
              },
              summary: {
                de: "Lokalelemente, Sauerstoff- und Säurekorrosion, Opferanode; eA koordinative Bindung.",
                en: "Local cells, oxygen and acid corrosion, sacrificial anode; advanced: coordinate bond."
              },
              simulations: [
                "korrosion"
              ]
            },
            {
              code: "Q.4.5",
              title: {
                de: "Elektrolyse",
                en: "Electrolysis"
              },
              summary: {
                de: "Elektrolysezelle als Umkehrung der galvanischen Zelle; eA Faraday-Gesetze, Zersetzungsspannung und Überspannung.",
                en: "Electrolytic cell as the reverse of a galvanic cell; advanced: Faraday's laws, decomposition voltage and overvoltage."
              },
              simulations: [
                "elektrolyse",
                "faraday"
              ]
            },
            {
              code: "Q.4.6 (eA)",
              title: {
                de: "Batterien, Akkumulatoren und Brennstoffzellen (eA)",
                en: "Batteries, rechargeables and fuel cells (advanced)"
              },
              summary: {
                de: "Funktionsweise ausgewählter Systeme und ihre prinzipiellen Unterschiede.",
                en: "How selected systems work and how they differ in principle."
              },
              simulations: [
                "batterien-akkus",
                "brennstoffzelle"
              ]
            }
          ]
        },
        {
          code: "Q.5",
          title: {
            de: "Organische Verbindungen und ihre Reaktionswege",
            en: "Organic compounds and reaction pathways"
          },
          summary: {
            de: "Stoffklassen mit funktionellen Gruppen und Reaktionsmechanismen: radikalische Substitution, elektrophile Addition, Esterbildung; im eA nukleophile Substitution, SE am Benzol und Mesomerie.",
            en: "Compound classes with functional groups and mechanisms: radical substitution, electrophilic addition, ester formation; at advanced level nucleophilic substitution, electrophilic substitution on benzene and resonance."
          },
          parts: [
            {
              code: "Q.5.1",
              title: {
                de: "Alkane, Halogenalkane, Alkene und Alkine",
                en: "Alkanes, haloalkanes, alkenes and alkynes"
              },
              summary: {
                de: "Radikalische Substitution, cis-trans-Isomerie, elektrophile Addition, induktive Effekte; eA nukleophile Substitution.",
                en: "Radical substitution, cis–trans isomerism, electrophilic addition, inductive effects; advanced: nucleophilic substitution."
              },
              simulations: [
                "radikalische-substitution",
                "elektrophile-addition",
                "nukleophile-substitution",
                "isomerie",
                "chiralitaet"
              ]
            },
            {
              code: "Q.5.2",
              title: {
                de: "Alkanole, Carbonylverbindungen und Carbonsäuren",
                en: "Alkanols, carbonyl compounds and carboxylic acids"
              },
              summary: {
                de: "Funktionelle Gruppen, Nachweis mit Benedict-Reagenz, Redoxgleichungen; verschiedene Reaktionsprodukte; eA Gaschromatografie.",
                en: "Functional groups, Benedict test, redox equations; different reaction products; advanced: gas chromatography."
              },
              simulations: [
                "carbonsaeuren",
                "veresterung",
                "chromatografie"
              ]
            },
            {
              code: "Q.5.3",
              title: {
                de: "Ester",
                en: "Esters"
              },
              summary: {
                de: "Ester-Synthese, Estergruppe, Stoffeigenschaften aus zwischenmolekularen Wechselwirkungen; eA Mechanismus der Ester-Synthese.",
                en: "Ester synthesis, ester group, properties from intermolecular forces; advanced: mechanism of ester synthesis."
              },
              simulations: [
                "veresterung"
              ]
            },
            {
              code: "Q.5.4 (eA)",
              title: {
                de: "Aromaten (eA)",
                en: "Aromatic compounds (advanced)"
              },
              summary: {
                de: "Mesomerie und Mesomerieenergie des Benzols, elektrophile Erstsubstitution am Benzol.",
                en: "Resonance and resonance energy of benzene, electrophilic first substitution on benzene."
              },
              simulations: [
                "benzol-mesomerie",
                "aromatische-substitution",
                // Entwurf
                "orbitalmodell"
              ]
            },
            {
              code: "Q.5.5",
              title: {
                de: "Reaktionstypen",
                en: "Reaction types"
              },
              summary: {
                de: "Substitution, Addition, Kondensation und Eliminierung unterscheiden; Reaktionsmöglichkeiten aus funktionellen Gruppen begründen.",
                en: "Distinguishing substitution, addition, condensation and elimination; justifying possible reactions from functional groups."
              },
              simulations: [
                "eliminierung"
              ]
            }
          ]
        },
        {
          code: "Q.6",
          title: {
            de: "Makromoleküle und Nanostrukturen",
            en: "Macromolecules and nanostructures"
          },
          summary: {
            de: "Kunststofftypen, Recycling und Polymerisation, Aminosäuren und Kohlenhydrate; im eA radikalische Polymerisation, Chiralität, Proteinstruktur und Nanoteilchen.",
            en: "Types of plastics, recycling and polymerisation, amino acids and carbohydrates; at advanced level radical polymerisation, chirality, protein structure and nanoparticles."
          },
          parts: [
            {
              code: "Q.6.1",
              title: {
                de: "Kunststoffe",
                en: "Plastics"
              },
              summary: {
                de: "Duroplaste, Thermoplaste, Elastomere, Struktur und Eigenschaften, Wertstoffkreislauf, Polymerisation; eA Mechanismus der radikalischen Polymerisation.",
                en: "Thermosets, thermoplastics, elastomers, structure and properties, recycling loop, polymerisation; advanced: mechanism of radical polymerisation."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            },
            {
              code: "Q.6.2",
              title: {
                de: "Naturstoffe",
                en: "Natural substances"
              },
              summary: {
                de: "Aminosäuren, Glucose und Stärke, Amino- und Carboxygruppe; eA Chiralität und Wechselwirkungen im Protein.",
                en: "Amino acids, glucose and starch, amino and carboxyl groups; advanced: chirality and interactions in proteins."
              },
              simulations: [
                "isomerie",
                "chiralitaet",
                "proteine",
                "kohlenhydrate",
                // Entwurf
                "fette"
              ]
            },
            {
              code: "Q.6.3 (eA)",
              title: {
                de: "Nanostrukturen (eA)",
                en: "Nanostructures (advanced)"
              },
              summary: {
                de: "Nanoteilchen nach Größe, besondere Eigenschaften, Nanostruktur und Oberflächeneigenschaft.",
                en: "Nanoparticles by size, special properties, nanostructure and surface property."
              },
              simulations: ["nanomaterialien"]
            }
          ]
        }
      ],
      note: {
        de: "Unterbereiche mit „(eA)“ gelten nur für Kurse auf erhöhtem Anforderungsniveau (im KC fett gedruckt).",
        en: "Sub-areas marked “(eA)” apply to advanced courses only (printed in bold in the core curriculum)."
      }
    }
  ]
};
