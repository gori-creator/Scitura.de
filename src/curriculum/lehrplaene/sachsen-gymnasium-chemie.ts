import type { StateCurriculum } from './types';

/**
 * Sachsen, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/sachsen-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const sachsenGymnasiumChemie: StateCurriculum = {
  id: "sachsen-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "sachsen-gymnasium",
    en: "saxony-gymnasium"
  },
  state: {
    de: "Sachsen",
    en: "Saxony"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "Lehrplan",
  grades: [
    {
      grade: 7,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "LB1",
          title: {
            de: "Untersuchen von Stoffen (10 Ustd.)",
            en: "investigating substances (10 lessons)"
          },
          summary: {
            de: "Sicherer Umgang mit Chemikalien und Brenner, Stoffeigenschaften, Teilchenmodell, Reinstoffe und Gemische, Trennverfahren.",
            en: "Safe handling of chemicals and burner, properties, particle model, pure substances and mixtures, separation."
          },
          parts: [
            {
              code: "LB1.1",
              title: {
                de: "Arbeiten im Chemieraum",
                en: "Working in the lab"
              },
              summary: {
                de: "Brenner bedienen, Experimente durchführen, beobachten, auswerten und protokollieren.",
                en: "Using the burner, carrying out, observing, evaluating and recording experiments."
              },
              method: true,
              simulations: [
                "gefahrstoffe"
              ]
            },
            {
              code: "LB1.2",
              title: {
                de: "Stoffeigenschaften und Teilchenmodell",
                en: "Properties and particle model"
              },
              summary: {
                de: "Stoffe nach Eigenschaften ordnen; Aggregatzustand und Teilchenmodell; Reinstoffe und Gemische, Massen- und Volumenanteil.",
                en: "Ordering substances by properties; states and particle model; pure substances and mixtures, mass and volume fraction."
              },
              simulations: [
                "stoffeigenschaften",
                "aggregatzustaende",
                "loesen-diffusion",
                // Entwurf
                "kristalle"
              ]
            },
            {
              code: "LB1.3",
              title: {
                de: "Trennverfahren",
                en: "Separation methods"
              },
              summary: {
                de: "Dekantieren, Filtrieren, Eindampfen, Destillieren im Schülerexperiment.",
                en: "Decanting, filtering, evaporating, distilling as pupil experiments."
              },
              simulations: [
                "trennverfahren"
              ]
            }
          ]
        },
        {
          code: "LB2",
          title: {
            de: "Metalle – von Aluminium bis Zink (7 Ustd.)",
            en: "metals – from aluminium to zinc (7 lessons)"
          },
          summary: {
            de: "Eigenschaften und Verwendung von Metallen, Kern-Hülle-Modell, Element und Metallbindung.",
            en: "Properties and uses of metals, nuclear model, element and metallic bonding."
          },
          simulations: [
            "atombau"
          ]
        },
        {
          code: "LB3",
          title: {
            de: "Umwandlung von Stoffen (8 Ustd.)",
            en: "transformation of substances (8 lessons)"
          },
          summary: {
            de: "Merkmale chemischer Reaktionen: Stoffumwandlung, Energieumwandlung, exotherm und endotherm, Wortgleichung, Aktivierung und Katalysator.",
            en: "Features of reactions: change of substance and energy, exothermic and endothermic, word equation, activation and catalyst."
          },
          simulations: [
            "chemische-reaktion",
            "aktivierungsenergie"
          ]
        },
        {
          code: "W1",
          title: {
            de: "Wahlbereiche Kl. 7",
            en: "Elective areas grade 7"
          },
          summary: {
            de: "Chromatographie, Legierungen oder Zündhölzer.",
            en: "Chromatography, alloys or matches."
          },
          simulations: [
            "chromatografie"
          ]
        }
      ],
      note: {
        de: "Pflicht-Lernbereiche 25 Ustd.; zusätzlich kann ein Wahlbereich im Umfang von zwei Wochen bearbeitet werden.",
        en: "Compulsory areas 25 lessons; one elective area of two weeks may be added."
      }
    },
    {
      grade: 8,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "LB1",
          title: {
            de: "Luft – ein Stoffgemisch (12 Ustd.)",
            en: "air – a mixture (12 lessons)"
          },
          summary: {
            de: "Luftbestandteile, Sauerstoff und Stickstoff, Nichtmetalloxide, Moleküle und Formeln, Massenerhaltung und Reaktionsgleichungen.",
            en: "Components of air, oxygen and nitrogen, non-metal oxides, molecules and formulas, conservation of mass and equations."
          },
          parts: [
            {
              code: "LB1.1",
              title: {
                de: "Bestandteile der Luft",
                en: "Components of air"
              },
              summary: {
                de: "Sauerstoff darstellen und nachweisen (Spanprobe); Verbrennung von Kohlenstoff und Schwefel; Luftreinhaltung.",
                en: "Preparing and testing oxygen (splint test); burning carbon and sulfur; clean air."
              },
              simulations: [
                "verbrennung",
                "nachweise"
              ]
            },
            {
              code: "LB1.2",
              title: {
                de: "Moleküle und Reaktionsgleichung",
                en: "Molecules and equations"
              },
              summary: {
                de: "Verbindung, Molekül, Formel; Reaktion als Umordnung von Atomen; Gesetz von der Erhaltung der Masse im Experiment.",
                en: "Compound, molecule, formula; reaction as rearrangement of atoms; conservation of mass in experiment."
              },
              simulations: [
                "massenerhaltung",
                "reaktionsgleichung"
              ]
            }
          ]
        },
        {
          code: "LB2",
          title: {
            de: "Wasser – eine chemische Verbindung (15 Ustd.)",
            en: "water – a compound (15 lessons)"
          },
          summary: {
            de: "Zersetzung und Bildung von Wasser, Wasserstoff, Schalenmodell, Atombindung, polare Bindung, Periodensystem und Ionen.",
            en: "Decomposition and formation of water, hydrogen, shell model, covalent bond, polar bond, periodic table and ions."
          },
          parts: [
            {
              code: "LB2.1",
              title: {
                de: "Wasser und Wasserstoff",
                en: "Water and hydrogen"
              },
              summary: {
                de: "Wasser als Verbindung; Wasserstoff darstellen und nachweisen.",
                en: "Water as a compound; preparing and testing hydrogen."
              },
              simulations: [
                "wasser"
              ]
            },
            {
              code: "LB2.2",
              title: {
                de: "Atombau und Bindung",
                en: "Atomic structure and bonding"
              },
              summary: {
                de: "Schalenmodell, Lewis-Formel, Oktettregel, Atombindung, polare Atombindung mit Elektronegativität und Dipol; Atombau und Periodensystem.",
                en: "Shell model, Lewis formula, octet rule, covalent bond, polar bond with electronegativity and dipole; atomic structure and periodic table."
              },
              simulations: [
                "schalenmodell",
                "periodensystem",
                "elektronenpaarbindung",
                "polaritaet",
                // Entwurf
                "metallbindung"
              ]
            },
            {
              code: "LB2.3",
              title: {
                de: "Ionen im Wasser",
                en: "Ions in water"
              },
              summary: {
                de: "Ionen als Ladungsträger in Mineral- und Salzwasser; Ionenbildung.",
                en: "Ions as charge carriers in mineral and salt water; ion formation."
              },
              simulations: ["ionenbindung", "wasser"]
            }
          ]
        },
        {
          code: "LB3",
          title: {
            de: "Kochsalz und andere Salze (5 Ustd.)",
            en: "table salt and other salts (5 lessons)"
          },
          summary: {
            de: "Ionenbindung und Ionenkristall, Formeln aus der Elektronenverteilung, Lösen als Reaktion mit Dissoziationsgleichung.",
            en: "Ionic bonding and crystals, formulas from electron distribution, dissolving as reaction with dissociation equation."
          },
          simulations: [
            "ionenbindung"
          ]
        },
        {
          code: "LB4",
          title: {
            de: "Reaktion von Metallen mit Nichtmetallen (9 Ustd.)",
            en: "metals reacting with non-metals (9 lessons)"
          },
          summary: {
            de: "Alkalimetalle und Halogene, Redoxreaktion als Elektronenübergang mit Teilgleichungen, Metallhalogenide, -oxide und -sulfide.",
            en: "Alkali metals and halogens, redox as electron transfer with half-equations, metal halides, oxides and sulfides."
          },
          simulations: [
            "periodensystem",
            "redox-elektronen",
            "redoxreihe",
            "oxidationszahlen",
            // Entwurf
            "metallgewinnung"
          ]
        },
        {
          code: "LB5",
          title: {
            de: "Säuren und deren saure Lösungen (9 Ustd.)",
            en: "acids and acidic solutions (9 lessons)"
          },
          summary: {
            de: "Saure Lösungen mit Indikatoren, Chlorwasserstoff, Protonenübergang mit Oxonium-Ion, Schwefelsäure, Reaktion mit unedlen Metallen.",
            en: "Acidic solutions with indicators, hydrogen chloride, proton transfer with oxonium ion, sulfuric acid, reaction with base metals."
          },
          simulations: [
            "redox-elektronen",
            "redoxreihe",
            "oxidationszahlen",
            "saeuren-laugen"
          ]
        },
        {
          code: "W1",
          title: {
            de: "Wahlbereiche Kl. 8",
            en: "Elective areas grade 8"
          },
          summary: {
            de: "Wasserstoff als Energieträger, technische Produktion von Schwefelsäure oder Brände und Brandbekämpfung.",
            en: "Hydrogen as energy carrier, industrial sulfuric acid or fires and fire fighting."
          },
          simulations: ["verbrennung"]
        }
      ]
    },
    {
      grade: 9,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "LB1",
          title: {
            de: "Saure, basische und neutrale Lösungen (9 Ustd.)",
            en: "acidic, basic and neutral solutions (9 lessons)"
          },
          summary: {
            de: "Indikatoren und pH-Skala, Natriumhydroxid und Hydroxid-Ion, Neutralisation als Protonenübergang.",
            en: "Indicators and pH scale, sodium hydroxide and hydroxide ion, neutralisation as proton transfer."
          },
          simulations: [
            "neutralisation"
          ]
        },
        {
          code: "LB2",
          title: {
            de: "Vom Kohlenstoff bis zum Kalkstein (16 Ustd.)",
            en: "from carbon to limestone (16 lessons)"
          },
          summary: {
            de: "Modifikationen des Kohlenstoffs, Kohlenstoffoxide und Kreislauf, Kalk, Stoffmenge und stöchiometrisches Rechnen.",
            en: "Carbon allotropes, carbon oxides and cycle, lime, amount of substance and stoichiometry."
          },
          parts: [
            {
              code: "LB2.1",
              title: {
                de: "Kohlenstoff und seine Verbindungen",
                en: "Carbon and its compounds"
              },
              summary: {
                de: "Graphit, Diamant; Kohlenstoffoxide, Treibhauseffekt; CO2-Nachweis; Kalkbrennen und -löschen, Carbonate mit Säuren.",
                en: "Graphite, diamond; carbon oxides, greenhouse effect; CO2 test; lime burning and slaking, carbonates with acids."
              },
              simulations: [
                "kohlenstoffkreislauf",
                "kalk"
              ]
            },
            {
              code: "LB2.2",
              title: {
                de: "Stoffumsatz",
                en: "Stoichiometry"
              },
              summary: {
                de: "Stoffmenge, molare Masse, molares Volumen; Masse- und Volumenberechnungen.",
                en: "Amount of substance, molar mass, molar volume; mass and volume calculations."
              },
              simulations: [
                "stoffmenge",
                "molares-volumen",
                // Entwurf
                "technische-verfahren"
              ]
            }
          ]
        },
        {
          code: "LB3",
          title: {
            de: "Erdöl und Erdgas – organische Stoffgemische (15 Ustd.)",
            en: "crude oil and natural gas (15 lessons)"
          },
          summary: {
            de: "Kohlenwasserstoffe, Alkane mit Nomenklatur und Isomerie, Ethen und Ethin, Substitution, Addition und Eliminierung.",
            en: "Hydrocarbons, alkanes with nomenclature and isomerism, ethene and ethyne, substitution, addition and elimination."
          },
          parts: [
            {
              code: "LB3.1",
              title: {
                de: "Alkane",
                en: "Alkanes"
              },
              summary: {
                de: "Nachweis von C und H; Tetraeder; homologe Reihe, Nomenklatur, verzweigte Alkane und Isomerie; polare und unpolare Lösungsmittel.",
                en: "Testing for C and H; tetrahedron; homologous series, nomenclature, branched alkanes and isomerism; polar and non-polar solvents."
              },
              simulations: [
                "erdoel",
                "alkane",
                "isomerie"
              ]
            },
            {
              code: "LB3.2",
              title: {
                de: "Ungesättigte Kohlenwasserstoffe und Reaktionstypen",
                en: "Unsaturated hydrocarbons and reaction types"
              },
              summary: {
                de: "Ethen und Ethin; Substitution, Addition und Eliminierung; Nachweis der Mehrfachbindung.",
                en: "Ethene and ethyne; substitution, addition and elimination; test for multiple bonds."
              },
              simulations: [
                "alkene-alkine"
              ]
            }
          ]
        },
        {
          code: "LB4",
          title: {
            de: "Alkohole (10 Ustd.)",
            en: "alcohols (10 lessons)"
          },
          summary: {
            de: "Ethanol und alkoholische Gärung, Hydroxygruppe, homologe Reihe der Alkanole, Glycerin, Wasserstoffbrücken, Ethanal und Aldehydnachweis.",
            en: "Ethanol and fermentation, hydroxy group, homologous series of alkanols, glycerol, hydrogen bonds, ethanal and aldehyde test."
          },
          simulations: [
            "alkohole",
            "zwischenmolekulare-kraefte",
            "oxidation-alkohole"
          ]
        },
        {
          code: "W1",
          title: {
            de: "Wahlbereiche Kl. 9",
            en: "Elective areas grade 9"
          },
          summary: {
            de: "Herstellung von Bier, Weiterverarbeitung von Erdölfraktionen oder Ansetzen und Mischen von Lösungen.",
            en: "Brewing beer, processing crude-oil fractions or preparing and mixing solutions."
          },
          simulations: ["erdoel", "konzentration"]
        }
      ]
    },
    {
      grade: 10,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "LB1",
          title: {
            de: "Von der Essigsäure zu den Estern (12 Ustd.)",
            en: "from acetic acid to esters (12 lessons)"
          },
          summary: {
            de: "Carboxygruppe, Ethansäure als Säure, weitere Carbonsäuren, Esterbildung und Hydrolyse, chemisches Gleichgewicht.",
            en: "Carboxy group, ethanoic acid as acid, further carboxylic acids, ester formation and hydrolysis, chemical equilibrium."
          },
          simulations: [
            "carbonsaeuren",
            "gleichgewicht"
          ]
        },
        {
          code: "LB2",
          title: {
            de: "Zusammensetzung unserer Lebensmittel (14 Ustd.)",
            en: "what our food is made of (14 lessons)"
          },
          summary: {
            de: "Fette, Kohlenhydrate und Eiweiße mit Nachweisen, Kondensation und Hydrolyse, Zusatzstoffe.",
            en: "Fats, carbohydrates and proteins with tests, condensation and hydrolysis, additives."
          },
          parts: [
            {
              code: "LB2.1",
              title: {
                de: "Nährstoffe",
                en: "Nutrients"
              },
              summary: {
                de: "Fette als Ester, Glucose und Stärke, Aminosäuren und Dipeptid; Fettfleckprobe, Biuret-, Tollens-, Fehling-Probe, Stärkenachweis.",
                en: "Fats as esters, glucose and starch, amino acids and dipeptide; grease-spot, biuret, Tollens, Fehling and starch tests."
              },
              simulations: [
                "fette",
                "kohlenhydrate",
                "proteine"
              ]
            },
            {
              code: "LB2.2",
              title: {
                de: "Dokumentation zu einem Lebensmittel",
                en: "Documentation on a food"
              },
              summary: {
                de: "Selbstständiges Untersuchen und Dokumentieren eines Lebensmittels.",
                en: "Independently investigating and documenting a food."
              },
              method: true
            }
          ]
        },
        {
          code: "LB3",
          title: {
            de: "Den Stoffen analytisch auf der Spur (15 Ustd.)",
            en: "on the analytical trail (15 lessons)"
          },
          summary: {
            de: "Ionennachweise, Stoffmengenkonzentration und Säure-Base-Titration einschließlich Leitfähigkeitstitration.",
            en: "Ion tests, molar concentration and acid–base titration including conductometric titration."
          },
          parts: [
            {
              code: "LB3.1",
              title: {
                de: "Qualitative Analyse",
                en: "Qualitative analysis"
              },
              summary: {
                de: "Flammenfärbung, Fällungsnachweise für Halogenid-, Sulfat- und Carbonat-Ionen, Indikatoren.",
                en: "Flame tests, precipitation tests for halide, sulfate and carbonate ions, indicators."
              },
              simulations: [
                "nachweise",
                "atomspektren"
              ]
            },
            {
              code: "LB3.2",
              title: {
                de: "Quantitative Analyse",
                en: "Quantitative analysis"
              },
              summary: {
                de: "Stoffmengenkonzentration; Titration mit Indikator und digital, auch Leitfähigkeitstitration; Auswertung.",
                en: "Molar concentration; titration with indicator and digitally, also conductometric; evaluation."
              },
              simulations: [
                "konzentration",
                "neutralisation",
                "titration",
                "leitfaehigkeitstitration",
                // Entwurf
                "fotometrie"
              ]
            }
          ]
        },
        {
          code: "LB4",
          title: {
            de: "Moderne Werkstoffe – Kunststoffe (9 Ustd.)",
            en: "modern materials – plastics (9 lessons)"
          },
          summary: {
            de: "Kunststoffarten, Polymerisation und Polykondensation, Recycling und funktionale Kunststoffe.",
            en: "Types of plastics, polymerisation and polycondensation, recycling and functional plastics."
          },
          simulations: [
            "kunststoffe",
            "polymerisation",
            "polykondensation"
          ]
        },
        {
          code: "W1",
          title: {
            de: "Wahlbereiche Kl. 10",
            en: "Elective areas grade 10"
          },
          summary: {
            de: "Lösungsmittel im Alltag, Wasseruntersuchung oder Duft- und Aromastoffe.",
            en: "Solvents in everyday life, water analysis or fragrances and flavours."
          },
          simulations: ["zwischenmolekulare-kraefte"]
        }
      ]
    },
    {
      grade: 11,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "GK1",
          title: {
            de: "Stoffe – von der Vielfalt zur Ordnung – PSE (14 Ustd.)",
            en: "Basic 1: substances – from variety to order – periodic table (14 lessons)"
          },
          summary: {
            de: "Atombau nach Bohr-Sommerfeld mit Orbital und Energieniveauschema, Elektronenkonfiguration und PSE, Bindungsarten und zwischenmolekulare Kräfte.",
            en: "Bohr–Sommerfeld atom with orbital and energy-level diagram, electron configuration and periodic table, bond types and intermolecular forces."
          },
          simulations: [
            "periodensystem",
            "molekuelgeometrie",
            "orbitalmodell",
            // Entwurf
            "massenspektrometrie"
          ]
        },
        {
          code: "GK2",
          title: {
            de: "Redoxreaktionen der Nebengruppenelemente (12 Ustd.)",
            en: "Basic 2: redox reactions of transition elements (12 lessons)"
          },
          summary: {
            de: "Oxidationszahlen, Redoxgleichungen im sauren Bereich, Eisen und Mangan, Metallherstellung.",
            en: "Oxidation numbers, redox equations in acidic solution, iron and manganese, metal production."
          },
          simulations: [
            "oxidationszahlen"
          ]
        },
        {
          code: "GK3",
          title: {
            de: "Chemische Gleichgewichte (10 Ustd.)",
            en: "Basic 3: chemical equilibria (10 lessons)"
          },
          summary: {
            de: "Stoßtheorie, Reaktionsgeschwindigkeit, Katalyse, Gleichgewicht, Le Chatelier mit Ammoniaksynthese, Massenwirkungsgesetz mit Kc.",
            en: "Collision theory, reaction rate, catalysis, equilibrium, Le Chatelier with ammonia synthesis, law of mass action with Kc."
          },
          simulations: [
            "reaktionsgeschwindigkeit",
            "katalyse",
            "gleichgewicht",
            "le-chatelier",
            "haber-bosch"
          ]
        },
        {
          code: "GK4",
          title: {
            de: "Säure-Base-Gleichgewichte (16 Ustd.)",
            en: "Basic 4: acid–base equilibria (16 lessons)"
          },
          summary: {
            de: "Brønsted, pH-Wert, Ks/Kb und pKs/pKb, pH bei vollständiger Protolyse, Salzlösungen, Titration mit Indikator und Leitfähigkeit, Titrationskurven, Ionennachweise.",
            en: "Brønsted, pH, Ka/Kb and pKa/pKb, pH for complete protolysis, salt solutions, titration with indicator and conductivity, titration curves, ion tests."
          },
          simulations: [
            "saeurestaerke",
            "ph-wert",
            "titration",
            "leitfaehigkeitstitration"
          ]
        },
        {
          code: "GKW",
          title: {
            de: "GK Wahlbereiche Jg. 11",
            en: "Basic electives grade 11"
          },
          summary: {
            de: "Schwarz-Weiß-Fotografie, Desinfektionsmittel (Chlorsauerstoffsäuren), Löslichkeitsgleichgewichte, Pufferlösungen oder Komplexverbindungen.",
            en: "Black-and-white photography, disinfectants (chlorine oxoacids), solubility equilibria, buffer solutions or complex compounds."
          },
          simulations: ["loeslichkeitsprodukt", "puffer", "komplexe"]
        },
        {
          code: "LK1",
          title: {
            de: "Stoffe – von der Vielfalt zur Ordnung (26 Ustd.)",
            en: "Advanced 1: substances – from variety to order (26 lessons)"
          },
          summary: {
            de: "Atombau mit Orbitalmodell, Elektronenkonfiguration und PSE, Bindungsarten, zwischenmolekulare Kräfte, Hybridisierung und Valenzbindungsmodell.",
            en: "Atomic structure with orbital model, electron configuration and periodic table, bond types, intermolecular forces, hybridisation and valence-bond model."
          },
          simulations: ["periodensystem", "zwischenmolekulare-kraefte", "orbitalmodell"]
        },
        {
          code: "LK2",
          title: {
            de: "Elektronenübergänge – Redoxreaktionen (21 Ustd.)",
            en: "Advanced 2: electron transfer – redox (21 lessons)"
          },
          summary: {
            de: "Oxidationszahlen und -stufen von Kupfer, Eisen und Mangan, pH-abhängige Redoxgleichungen, Metallherstellung, Redoxtitration, Oxidation von Alkoholen mit Fehling- und Tollens-Probe.",
            en: "Oxidation numbers and states of copper, iron and manganese, pH-dependent redox equations, metal production, redox titration, oxidation of alcohols with Fehling and Tollens tests."
          },
          simulations: [
            "oxidation-alkohole",
            "redoxtitration"
          ]
        },
        {
          code: "LK3",
          title: {
            de: "Stoffe komplexer Natur (12 Ustd.)",
            en: "Advanced 3: complex compounds (12 lessons)"
          },
          summary: {
            de: "Zentralteilchen und Liganden, Nomenklatur, koordinative Bindung, Aquakomplexe, Ligandenaustausch, Komplexe in Analytik und Technik.",
            en: "Central particle and ligands, nomenclature, coordinate bond, aqua complexes, ligand exchange, complexes in analysis and industry."
          },
          simulations: ["komplexe"]
        },
        {
          code: "LK4",
          title: {
            de: "Stoffe im Gleichgewicht (18 Ustd.)",
            en: "Advanced 4: substances in equilibrium (18 lessons)"
          },
          summary: {
            de: "Reaktionsgeschwindigkeit und Katalyse, Gleichgewicht, Le Chatelier, Massenwirkungsgesetz mit Rechnungen, Löslichkeitsprodukt.",
            en: "Reaction rate and catalysis, equilibrium, Le Chatelier, law of mass action with calculations, solubility product."
          },
          simulations: [
            "loeslichkeitsprodukt"
          ]
        },
        {
          code: "LK5",
          title: {
            de: "Protonenübergänge – Säure-Base-Reaktionen (34 Ustd.)",
            en: "Advanced 5: proton transfer – acid–base reactions (34 lessons)"
          },
          summary: {
            de: "Brønsted, Autoprotolyse, pH bei vollständiger und unvollständiger Protolyse, Indikatorgleichgewicht, Salze, Puffer mit Henderson-Hasselbalch, Titrationskurven mit charakteristischen Punkten.",
            en: "Brønsted, autoprotolysis, pH for complete and incomplete protolysis, indicator equilibrium, salts, buffers with Henderson–Hasselbalch, titration curves with characteristic points."
          },
          simulations: [
            "saeurestaerke",
            "puffer"
          ]
        },
        {
          code: "LK6",
          title: {
            de: "Chemische Reaktionen – energetisch betrachtet (19 Ustd.)",
            en: "Advanced 6: energetics of reactions (19 lessons)"
          },
          summary: {
            de: "Erster Hauptsatz, Volumenarbeit, Kalorimetrie, Satz von Hess, Gitter- und Hydratationsenthalpie, zweiter Hauptsatz, Entropie, freie Enthalpie, Gibbs-Helmholtz.",
            en: "First law, volume work, calorimetry, Hess's law, lattice and hydration enthalpy, second law, entropy, free enthalpy, Gibbs–Helmholtz."
          },
          simulations: [
            "kalorimetrie",
            "hess",
            "entropie",
            "freie-enthalpie"
          ]
        },
        {
          code: "LKW",
          title: {
            de: "LK Wahlbereiche Jg. 11",
            en: "Advanced electives grade 11"
          },
          summary: {
            de: "Glas, Chromatographie (von Runge-Bildern bis zur Gaschromatographie) oder Von der Alchemie zur Chemie.",
            en: "Glass, chromatography (from Runge pictures to gas chromatography) or from alchemy to chemistry."
          },
          simulations: ["chromatografie"]
        }
      ],
      note: {
        de: "Grund- und Leistungskurs haben eigene Lernbereiche; „GK“ und „LK“ stehen im Titel.",
        en: "Basic and advanced course have their own areas; marked \"GK\" and \"LK\" in the title."
      }
    },
    {
      grade: 12,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "GK1",
          title: {
            de: "Elektrochemische Reaktionen (17 Ustd.)",
            en: "Basic 1: electrochemical reactions (17 lessons)"
          },
          summary: {
            de: "Elektrodenpotenzial und Spannungsreihe, galvanische Zelle mit Standardzellspannung, Konzentrationsabhängigkeit qualitativ, Korrosion, Elektrolyse, Primärelement, Bleiakku und Brennstoffzelle.",
            en: "Electrode potential and series, galvanic cell with standard voltage, concentration dependence qualitatively, corrosion, electrolysis, primary cell, lead–acid battery and fuel cell."
          },
          simulations: [
            "spannungsreihe",
            "galvanische-zelle",
            "korrosion",
            "batterien-akkus",
            "brennstoffzelle"
          ]
        },
        {
          code: "GK2",
          title: {
            de: "Energie bei chemischen Reaktionen (10 Ustd.)",
            en: "Basic 2: energy in reactions (10 lessons)"
          },
          summary: {
            de: "Erster Hauptsatz, Reaktionsenthalpie, Kalorimetrie mit der kalorimetrischen Grundgleichung, Bildungsenthalpien und Satz von Hess.",
            en: "First law, reaction enthalpy, calorimetry with the calorimetric equation, formation enthalpies and Hess's law."
          },
          simulations: [
            "kalorimetrie",
            "hess"
          ]
        },
        {
          code: "GK3",
          title: {
            de: "Organische Stoffe (17 Ustd.)",
            en: "Basic 3: organic substances (17 lessons)"
          },
          summary: {
            de: "Stoffklassen mit Nachweisen, Oxidationszahlen, Mechanismen der radikalischen Substitution und elektrophilen Addition, Kunststoffe und Kohlenhydrate.",
            en: "Classes with tests, oxidation numbers, mechanisms of radical substitution and electrophilic addition, plastics and carbohydrates."
          },
          simulations: [
            "oxidation-alkohole",
            "radikalische-substitution",
            "elektrophile-addition",
            "kunststoffe",
            "polymerisation",
            "polykondensation",
            "kohlenhydrate"
          ]
        },
        {
          code: "GKW",
          title: {
            de: "GK Wahlbereiche Jg. 12",
            en: "Basic electives grade 12"
          },
          summary: {
            de: "Explosivstoffe, Aluminium aus Bauxit, Elementaranalyse oder aromatische Verbindungen.",
            en: "Explosives, aluminium from bauxite, elemental analysis or aromatic compounds."
          },
          simulations: ["aromatische-substitution"]
        },
        {
          code: "LK1",
          title: {
            de: "Elektrochemische Reaktionen (28 Ustd.)",
            en: "Advanced 1: electrochemical reactions (28 lessons)"
          },
          summary: {
            de: "Redoxreihe, Elektrodenpotenzial, galvanische Zelle und Konzentrationszelle, Nernst-Gleichung mit pH, Korrosion, Elektrolyse mit Zersetzungsspannung und Überspannung, Faraday-Gesetze, Primär- und Sekundärelemente, Brennstoffzelle.",
            en: "Redox series, electrode potential, galvanic and concentration cell, Nernst equation with pH, corrosion, electrolysis with decomposition voltage and overpotential, Faraday's laws, primary and secondary cells, fuel cell."
          },
          simulations: [
            "nernst",
            "elektrolyse",
            "faraday"
          ]
        },
        {
          code: "LK2",
          title: {
            de: "Organische Stoffe (30 Ustd.)",
            en: "Advanced 2: organic substances (30 lessons)"
          },
          summary: {
            de: "Nomenklatur, Aromaten mit Mesomerie, I- und M-Effekt, Mechanismen SN1, Veresterung, SE-Ar, SR und AE, Elementaranalyse.",
            en: "Nomenclature, aromatics with mesomerism, inductive and mesomeric effects, mechanisms SN1, esterification, SEAr, SR and AE, elemental analysis."
          },
          simulations: [
            "nukleophile-substitution",
            "veresterung",
            "aromatische-substitution",
            "benzol-mesomerie",
            // Entwurf
            "eliminierung"
          ]
        },
        {
          code: "LK3",
          title: {
            de: "Naturstoffe, Kunststoffe und Nanomaterialien (32 Ustd.)",
            en: "Advanced 3: natural substances, plastics and nanomaterials (32 lessons)"
          },
          summary: {
            de: "Kohlenhydrate, Aminosäuren und Proteine, Chromatografie mit Rf, Isomerie und Chiralität, Kunststoffe mit Mechanismus der radikalischen Polymerisation, Nanomaterialien.",
            en: "Carbohydrates, amino acids and proteins, chromatography with Rf, isomerism and chirality, plastics with radical polymerisation mechanism, nanomaterials."
          },
          simulations: [
            "kunststoffe",
            "polymerisation",
            "polykondensation",
            "proteine",
            "chromatografie",
            "isomerie",
            "chiralitaet",
            "nanomaterialien"
          ]
        },
        {
          code: "LK4",
          title: {
            de: "Streifzug durch die Chemie – Systematisierung (20 Ustd.)",
            en: "Advanced 4: tour through chemistry – systematisation (20 lessons)"
          },
          summary: {
            de: "Experimentelle Wiederholung (Analyse, Titrationen, Konzentrationszelle, Gleichgewichtskonstante der Veresterung) und Grenzen von Atom-, Bindungs- und Mesomeriemodellen.",
            en: "Experimental revision (analysis, titrations, concentration cell, esterification equilibrium constant) and limits of atomic, bonding and mesomerism models."
          },
          method: true
        },
        {
          code: "LKW",
          title: {
            de: "LK Wahlbereiche Jg. 12",
            en: "Advanced electives grade 12"
          },
          summary: {
            de: "Farbstoffe, Arzneimittel, Vitamine oder technische Elektrolysen.",
            en: "Dyes, pharmaceuticals, vitamins or industrial electrolysis."
          },
          simulations: [
            "farbstoffe",
            // Entwurf
            "arzneimittel"
          ]
        }
      ]
    }
  ]
};
