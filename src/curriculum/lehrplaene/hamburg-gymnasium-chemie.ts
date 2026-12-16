import type { StateCurriculum } from './types';

/**
 * Hamburg, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/hamburg-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const hamburgGymnasiumChemie: StateCurriculum = {
  id: "hamburg-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "hamburg-gymnasium",
    en: "hamburg-gymnasium"
  },
  state: {
    de: "Hamburg",
    en: "Hamburg"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "Bildungsplan",
  grades: [
    {
      grade: 5,
      sourceUrl: "https://www.hamburg.de/bildungsplaene",
      units: [
        {
          code: "LW",
          title: {
            de: "Naturwissenschaften/Technik 5: Luft und Wasser",
            en: "Science/Technology 5: air and water"
          },
          summary: {
            de: "Eigenschaften von Luft und Wasser in angeleiteten Experimenten, Aggregatzustände im Teilchenmodell und der kleine Kohlenstoffkreislauf mit Sauerstoff und Kohlenstoffdioxid.",
            en: "Properties of air and water in guided experiments, states of matter in the particle model, and the small carbon cycle with oxygen and carbon dioxide."
          },
          parts: [
            {
              code: "LW.1",
              title: {
                de: "Luft",
                en: "Air"
              },
              summary: {
                de: "Experimente zu Eigenschaften der Luft (z. B. Verbrennung), Luftbestandteile Stickstoff, Sauerstoff und Kohlenstoffdioxid, Atmung und Fotosynthese als kleiner Kohlenstoffkreislauf.",
                en: "Experiments on properties of air (e.g. burning), the components nitrogen, oxygen and carbon dioxide, respiration and photosynthesis as a small carbon cycle."
              },
              simulations: [
                "luft",
                // Entwurf
                "stoffumwandlung"
              ]
            },
            {
              code: "LW.2",
              title: {
                de: "Wasser",
                en: "Water"
              },
              summary: {
                de: "Experimente zu Eigenschaften des Wassers, Aggregatzustände und ihre Übergänge im Teilchenmodell, Oberflächenspannung, Dichte und Auftrieb.",
                en: "Experiments on properties of water, states of matter and their changes in the particle model, surface tension, density and buoyancy."
              },
              simulations: [
                "aggregatzustaende",
                "loesen-diffusion"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Chemie ist in 5/6 kein eigenes Fach. Von den sechs Themenfeldern des Verbundfachs nennt nur „Luft und Wasser“ (Jahrgang 5) Chemie als Bezugswissenschaft; der Plan trennt die Inhalte nicht nach Fächern, erfasst sind die stofflichen Inhalte. Die Codes LW, LW.1 und LW.2 sind eigene Codes.",
        en: "Chemistry is not a separate subject in grades 5/6. Of the six topic fields of the combined subject only “Air and water” (grade 5) names chemistry as a reference science; the plan does not split the content by subject, so the material-related content is included. The codes LW, LW.1 and LW.2 are our own."
      }
    },
    {
      grade: 7,
      toGrade: 9,
      sourceUrl: "https://www.hamburg.de/bildungsplaene",
      units: [
        {
          code: "1",
          title: {
            de: "Einführung in die Chemie",
            en: "Introduction to chemistry"
          },
          summary: {
            de: "Sicheres Arbeiten im Chemieraum und erste naturwissenschaftliche Denk- und Arbeitsweisen.",
            en: "Working safely in the chemistry room and first scientific ways of thinking and working."
          },
          method: true,
          parts: [
            {
              code: "1.1",
              title: {
                de: "Sicherheit und naturwissenschaftliches Arbeiten",
                en: "Safety and scientific work"
              },
              summary: {
                de: "Verhaltensregeln, Gefahrstoffkennzeichnung mit H- und P-Sätzen, Entsorgung, Gasbrenner; Fragen, Hypothesen, Experimente planen und protokollieren, Beobachtung und Auswertung trennen.",
                en: "Lab rules, hazard labelling with H and P statements, disposal, gas burner; questions, hypotheses, planning and recording experiments, separating observation from interpretation."
              },
              method: true,
              simulations: [
                "gefahrstoffe"
              ]
            }
          ]
        },
        {
          code: "2",
          title: {
            de: "Stoffe und ihre Eigenschaften",
            en: "Substances and their properties"
          },
          summary: {
            de: "Stoffeigenschaften, Reinstoffe und Gemische, Teilchenmodell und Trennverfahren.",
            en: "Properties of substances, pure substances and mixtures, the particle model and separation methods."
          },
          parts: [
            {
              code: "2.1",
              title: {
                de: "Stoffeigenschaften und Stofftrennung",
                en: "Properties of substances and separation"
              },
              summary: {
                de: "Eigenschaften und Einteilung von Stoffen, saure und alkalische Lösungen des Alltags mit pH-Wert, Teilchen als Bausteine, Aggregatzustandsübergänge, Diffusion und Experimente zur Trennung von Gemischen.",
                en: "Properties and classification of substances, everyday acidic and alkaline solutions with pH, particles as building blocks, changes of state, diffusion and experiments to separate mixtures."
              },
              simulations: [
                "aggregatzustaende",
                "loesen-diffusion",
                "stoffeigenschaften",
                "trennverfahren",
                "saeuren-laugen",
                // Entwurf
                "kristalle",
                // Entwurf
                "naehrstoffe",
                "rotkohl"
              ]
            }
          ]
        },
        {
          code: "3",
          title: {
            de: "Chemische Reaktionen",
            en: "Chemical reactions"
          },
          summary: {
            de: "Kennzeichen chemischer Reaktionen, Energieumsatz, Luft und Verbrennung sowie optional Reaktionen der Metalle.",
            en: "Features of chemical reactions, energy change, air and combustion, and optionally reactions of metals."
          },
          parts: [
            {
              code: "3.1",
              title: {
                de: "Vom Edukt zum Produkt",
                en: "From reactant to product"
              },
              summary: {
                de: "Stoffumwandlung, Massenerhaltung, Umkehrbarkeit, Wortgleichung, Teilchenmodell nach Dalton, Energieformen, exo- und endotherm, Aktivierungsenergie und Katalysatoren.",
                en: "Change of substances, conservation of mass, reversibility, word equations, Dalton's particle model, forms of energy, exo- and endothermic, activation energy and catalysts."
              },
              simulations: [
                "chemische-reaktion",
                "massenerhaltung",
                "aktivierungsenergie",
                "reaktionsgleichung"
              ]
            },
            {
              code: "3.2",
              title: {
                de: "Luft und Verbrennung",
                en: "Air and combustion"
              },
              summary: {
                de: "Zusammensetzung der Luft, Bedingungen der Verbrennung, Verbrennung als Reaktion mit Sauerstoff, einfache Reaktionsschemata; optional Nachweise für Sauerstoff, Kohlenstoffdioxid, Wasserstoff und Wasser.",
                en: "Composition of air, conditions for burning, burning as reaction with oxygen, simple reaction schemes; optionally tests for oxygen, carbon dioxide, hydrogen and water."
              },
              simulations: [
                "verbrennung",
                "nachweise",
                // Entwurf
                "zellatmung-fotosynthese"
              ]
            },
            {
              code: "3.3",
              title: {
                de: "Reaktionen der Metalle (optional)",
                en: "Reactions of metals (optional)"
              },
              summary: {
                de: "Vorkommen, Eigenschaften und Recycling von Metallen, edle und unedle Metalle, Metalloxide, Kupfergewinnung und Sauerstoffübertragung.",
                en: "Occurrence, properties and recycling of metals, noble and base metals, metal oxides, copper extraction and oxygen transfer."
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
          code: "4",
          title: {
            de: "Bausteine der Materie",
            en: "Building blocks of matter"
          },
          summary: {
            de: "Atombau, Periodensystem, Elementfamilien und quantitative Zusammenhänge mit der Stoffmenge.",
            en: "Atomic structure, the periodic table, element groups and quantitative relationships with the amount of substance."
          },
          parts: [
            {
              code: "4.1",
              title: {
                de: "Atombau",
                en: "Atomic structure"
              },
              summary: {
                de: "Kern-Hülle-Modell nach Rutherford, Bau von Kern und Hülle, Schalenmodell, Aufbau des Periodensystems, Elektronenkonfiguration, Oktettregel und Edelgaskonfiguration.",
                en: "Rutherford's nucleus–shell model, structure of nucleus and shell, shell model, structure of the periodic table, electron configuration, octet rule and noble gas configuration."
              },
              simulations: [
                "atombau",
                "schalenmodell",
                "periodensystem",
                "massenspektrometrie",
                // Entwurf
                "radioaktivitaet",
                // Entwurf
                "atomspektren"
              ]
            },
            {
              code: "4.2",
              title: {
                de: "Chemisch ähnliche Elemente: Reaktionen ausgewählter Elemente und ihre Stöchiometrie",
                en: "Chemically similar elements: reactions of selected elements and their stoichiometry"
              },
              summary: {
                de: "Alkali- und Erdalkalimetalle mit Flammenfärbung, Halogene mit Halogenidnachweis; Masse, Stoffmenge, molare Masse, molares Volumen, Avogadro-Konstante, konstante Massenverhältnisse und Formelgleichungen.",
                en: "Alkali and alkaline earth metals with flame tests, halogens with halide test; mass, amount of substance, molar mass, molar volume, Avogadro constant, constant mass ratios and formula equations."
              },
              simulations: [
                "massenerhaltung",
                "reaktionsgleichung",
                "nachweise",
                "periodensystem",
                "stoffmenge",
                "molares-volumen",
                // Entwurf
                "technische-verfahren",
                // Entwurf
                "konzentration"
              ]
            }
          ]
        },
        {
          code: "5",
          title: {
            de: "Redoxreaktionen",
            en: "Redox reactions"
          },
          summary: {
            de: "Metallbindung, Ionen und Salze, Redoxreaktionen als Elektronenübertragung und das galvanische Element.",
            en: "Metallic bonding, ions and salts, redox reactions as electron transfer and the galvanic cell."
          },
          parts: [
            {
              code: "5.1",
              title: {
                de: "Metalle und Salze",
                en: "Metals and salts"
              },
              summary: {
                de: "Prinzip der Metall- und Ionenbindung, Eigenschaften von Salzen und Salzlösungen, Verhältnisformeln, Lösen von Salzen, Redoxreihe der Metalle, Donator-Akzeptor-Prinzip und galvanisches Element als Prinzip der Batterie.",
                en: "Principle of metallic and ionic bonding, properties of salts and salt solutions, empirical formulae, dissolving salts, redox series of metals, donor–acceptor principle and the galvanic cell as the principle of batteries."
              },
              simulations: [
                "reaktionsgleichung",
                "redox-elektronen",
                "redoxreihe",
                "oxidationszahlen",
                "metallbindung",
                "ionenbindung",
                "galvanische-zelle"
              ]
            }
          ]
        },
        {
          code: "6",
          title: {
            de: "Molekulare Verbindungen",
            en: "Molecular compounds"
          },
          summary: {
            de: "Elektronenpaarbindung, räumlicher Bau, Polarität und zwischenmolekulare Kräfte.",
            en: "Covalent bonding, molecular shape, polarity and intermolecular forces."
          },
          parts: [
            {
              code: "6.1",
              title: {
                de: "Moleküle und ihre Wechselwirkungen",
                en: "Molecules and their interactions"
              },
              summary: {
                de: "Elektronenpaarbindung und Lewisformeln, EPA-Modell, Elektronegativität, polare Bindung und Dipol, Wasser, Dichteanomalie, Wasserstoffbrücken, Dipol-Dipol- und Van-der-Waals-Kräfte.",
                en: "Covalent bonding and Lewis formulae, VSEPR model, electronegativity, polar bond and dipole, water, density anomaly, hydrogen bonds, dipole–dipole and van der Waals forces."
              },
              simulations: [
                "wasser",
                "elektronenpaarbindung",
                "molekuelgeometrie",
                "polaritaet",
                "zwischenmolekulare-kraefte"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Chemie beginnt in 7. Die Themenfelder 1–6 sind dem Bereich 7–9 zugeordnet, ohne Aufteilung auf einzelne Jahrgänge; die Reihenfolge soll aufeinander aufbauen. Thema 3.3 ist im Plan optional. Codes = Nummern der Themenfelder und Themen des Plans.",
        en: "Chemistry starts in grade 7. Topic fields 1–6 belong to grades 7–9 without a split by single grade; the order should build up step by step. Topic 3.3 is optional in the plan. Codes = numbers of the topic fields and topics in the plan."
      }
    },
    {
      grade: 10,
      sourceUrl: "https://www.hamburg.de/bildungsplaene",
      units: [
        {
          code: "7",
          title: {
            de: "Organische Chemie",
            en: "Organic chemistry"
          },
          summary: {
            de: "Kohlenstoffkreislauf, fossile Energieträger und Klimawandel, Kohlenwasserstoffe und Alkohole.",
            en: "Carbon cycle, fossil fuels and climate change, hydrocarbons and alcohols."
          },
          parts: [
            {
              code: "7.1",
              title: {
                de: "Kohlenwasserstoffe",
                en: "Hydrocarbons"
              },
              summary: {
                de: "Kohlenstoffkreislauf, fossile Energieträger, Klimawandel; Alkane und Alkene, homologe Reihe, Isomerie, Nomenklatur und Verbrennungsgleichungen; optional Kunststoffe und Recycling.",
                en: "Carbon cycle, fossil fuels, climate change; alkanes and alkenes, homologous series, isomerism, nomenclature and combustion equations; optionally plastics and recycling."
              },
              simulations: [
                "kohlenstoffkreislauf",
                "erdoel",
                "alkane",
                "isomerie",
                "alkene-alkine",
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            },
            {
              code: "7.2",
              title: {
                de: "Organische Sauerstoffverbindungen",
                en: "Organic oxygen compounds"
              },
              summary: {
                de: "Alkohole mit Hydroxygruppe, homologe Reihe, Eigenschaften und Verwendung, alkoholische Gärung, Folgen des Alkoholkonsums; optional Grundstrukturen der Nährstoffe.",
                en: "Alcohols with the hydroxy group, homologous series, properties and uses, alcoholic fermentation, effects of drinking alcohol; optionally basic structures of nutrients."
              },
              simulations: [
                "alkohole"
              ]
            }
          ]
        },
        {
          code: "8",
          title: {
            de: "Säure-Base-Reaktionen",
            en: "Acid–base reactions"
          },
          summary: {
            de: "Saure und alkalische Lösungen, pH-Wert und Säure-Base-Reaktionen als Protonenübertragung.",
            en: "Acidic and alkaline solutions, pH and acid–base reactions as proton transfer."
          },
          parts: [
            {
              code: "8.1",
              title: {
                de: "Saure und alkalische Lösungen",
                en: "Acidic and alkaline solutions"
              },
              summary: {
                de: "Nachweis von Oxonium- und Hydroxid-Ionen, Ammonium-Nachweis, pH-Skala und Messung, Protonenübertragung im Donator-Akzeptor-Prinzip und Neutralisation mit Salzbildung.",
                en: "Tests for oxonium and hydroxide ions, ammonium test, pH scale and measurement, proton transfer in the donor–acceptor principle and neutralisation forming salts."
              },
              simulations: [
                "saeuren-laugen",
                "nachweise",
                "saeurestaerke",
                "neutralisation",
                "titration",
                // Entwurf
                "kalk"
              ]
            }
          ]
        }
      ],
      note: {
        de: "Die Themenfelder 7 und 8 sind Jahrgang 10 zugeordnet. Die Optionen „Kunststoffe“ (7.1) und „Nährstoffe“ (7.2) sind im Plan optional.",
        en: "Topic fields 7 and 8 belong to grade 10. The options “plastics” (7.1) and “nutrients” (7.2) are optional in the plan."
      }
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.hamburg.de/bildungsplaene",
      units: [
        {
          code: "1",
          title: {
            de: "Moleküle des Lebens",
            en: "Molecules of life"
          },
          summary: {
            de: "Grundwissen der organischen Chemie mit Reaktionsmechanismen, Fette und (nur eA) Proteine.",
            en: "Basic organic chemistry with reaction mechanisms, fats and (eA only) proteins."
          },
          parts: [
            {
              code: "1.1",
              title: {
                de: "Grundwissen der Organik",
                en: "Basic organic chemistry"
              },
              summary: {
                de: "Kohlenwasserstoffe und Oxidationsprodukte bis zu Aminen, Mechanismen SR und AE, Nachweise funktioneller Gruppen; nur eA: Aromaten, Mesomerie des Benzols und Halogenierung mit SE-Mechanismus.",
                en: "Hydrocarbons and their oxidation products up to amines, SR and AE mechanisms, tests for functional groups; eA only: aromatics, mesomerism of benzene and halogenation with the SE mechanism."
              },
              simulations: [
                "oxidation-alkohole",
                "radikalische-substitution",
                "elektrophile-addition",
                "benzol-mesomerie",
                "aromatische-substitution",
                // Entwurf
                "eliminierung"
              ]
            },
            {
              code: "1.2",
              title: {
                de: "Natürliche Makromoleküle – Fette",
                en: "Natural macromolecules – fats"
              },
              summary: {
                de: "Triglyceride, gesättigte und ungesättigte Fettsäuren, Veresterung und Hydrolyse, Eigenschaften, Fetthärtung; nur eA: Mechanismus der Veresterung, Iodzahl als Redoxtitration, Verseifungs- und Säurezahl.",
                en: "Triglycerides, saturated and unsaturated fatty acids, esterification and hydrolysis, properties, hardening of fats; eA only: mechanism of esterification, iodine number by redox titration, saponification and acid numbers."
              },
              simulations: [
                "fette",
                "carbonsaeuren",
                "veresterung",
                "nukleophile-substitution",
                "redoxtitration",
                // Entwurf
                "tenside"
              ]
            },
            {
              code: "1.3",
              title: {
                de: "Natürliche Makromoleküle – Proteine (nur eA)",
                en: "Natural macromolecules – proteins (eA only)"
              },
              summary: {
                de: "Aminosäuren, Chiralität und optische Aktivität, Zwitterion und isoelektrischer Punkt, Peptidbindung, Strukturebenen, koordinative Bindung im Hämoglobin, Denaturierung, Polarimetrie, Nachweise und Chromatografie.",
                en: "Amino acids, chirality and optical activity, zwitterion and isoelectric point, peptide bond, structural levels, coordinate bond in haemoglobin, denaturation, polarimetry, tests and chromatography."
              },
              simulations: [
                "benzol-mesomerie",
                "proteine",
                "isomerie",
                "chiralitaet",
                "chromatografie",
                "puffer"
              ]
            }
          ]
        },
        {
          code: "2",
          title: {
            de: "Chemie beeinflusst unsere Umwelt",
            en: "Chemistry affects our environment"
          },
          summary: {
            de: "Energetik, Kinetik, Gleichgewicht und Säure-Base-Reaktionen.",
            en: "Energetics, kinetics, equilibrium and acid–base reactions."
          },
          parts: [
            {
              code: "2.1",
              title: {
                de: "Energie chemischer Reaktionen",
                en: "Energy of chemical reactions"
              },
              summary: {
                de: "Energieerhaltung, Kalorimetrie, 1. Hauptsatz, Enthalpie, Satz von Hess und Standard-Reaktionsenthalpie; nur eA: 2. Hauptsatz, Entropie, Gibbs-Helmholtz-Gleichung und freie Reaktionsenthalpie.",
                en: "Conservation of energy, calorimetry, first law, enthalpy, Hess's law and standard reaction enthalpy; eA only: second law, entropy, Gibbs–Helmholtz equation and free reaction enthalpy."
              },
              simulations: [
                "kalorimetrie",
                "hess",
                "entropie",
                "freie-enthalpie"
              ]
            },
            {
              code: "2.2",
              title: {
                de: "Kinetische Aspekte chemischer Reaktionen",
                en: "Kinetic aspects of chemical reactions"
              },
              summary: {
                de: "Stoßtheorie, Abhängigkeit der Reaktionsgeschwindigkeit von Zerteilungsgrad, Temperatur und Konzentration, RGT-Regel und Katalyse.",
                en: "Collision theory, dependence of reaction rate on degree of division, temperature and concentration, the 10-degree rule and catalysis."
              },
              simulations: [
                "reaktionsgeschwindigkeit",
                "katalyse"
              ]
            },
            {
              code: "2.3",
              title: {
                de: "Gleichgewicht chemischer Reaktionen",
                en: "Equilibrium of chemical reactions"
              },
              summary: {
                de: "Dynamisches Gleichgewicht, Massenwirkungsgesetz, Le Chatelier und ein Gleichgewicht in der Natur; nur eA: Berechnungen mit Kc, Haber-Bosch-Verfahren und Löslichkeitsprodukt.",
                en: "Dynamic equilibrium, law of mass action, Le Chatelier and an equilibrium in nature; eA only: calculations with Kc, the Haber–Bosch process and the solubility product."
              },
              simulations: [
                "gleichgewicht",
                "le-chatelier",
                "haber-bosch",
                "loeslichkeitsprodukt"
              ]
            },
            {
              code: "2.4",
              title: {
                de: "Protonenübergänge bei chemischen Reaktionen",
                en: "Proton transfer in chemical reactions"
              },
              summary: {
                de: "Brønsted, Autoprotolyse, pH und pOH, pH bei vollständiger Protolyse, Titration mit Umschlagspunkt; nur eA: Ks und Kb quantitativ, schwache und mehrprotonige Säuren, Titrationskurven und Puffer mit Henderson-Hasselbalch.",
                en: "Brønsted, autoprotolysis, pH and pOH, pH for complete protolysis, titration with an end point; eA only: Ka and Kb quantitatively, weak and polyprotic acids, titration curves and buffers with Henderson–Hasselbalch."
              },
              simulations: [
                "saeurestaerke",
                "titration",
                "ph-wert",
                "puffer",
                // Entwurf
                "leitfaehigkeitstitration"
              ]
            }
          ]
        },
        {
          code: "3",
          title: {
            de: "Chemische Energiespeicher und Mobilität",
            en: "Chemical energy storage and mobility"
          },
          summary: {
            de: "Redoxreaktionen und Spannungsquellen, Elektrolyse und Korrosion sowie alternative Energieträger.",
            en: "Redox reactions and voltage sources, electrolysis and corrosion, and alternative energy carriers."
          },
          parts: [
            {
              code: "3.1",
              title: {
                de: "Elektronenübergänge, elektrochemische Spannungsquellen",
                en: "Electron transfer, electrochemical voltage sources"
              },
              summary: {
                de: "Teilreaktionen mit Oxidationszahlen, galvanische Zelle, Zellspannung unter Standardbedingungen, Batterien und Akku-Prinzip, Recycling; nur eA: Zelldiagramm, Nernst-Gleichung, Akkumulator und Li-Ionen-Akku.",
                en: "Half reactions with oxidation numbers, galvanic cell, cell voltage under standard conditions, batteries and the accumulator principle, recycling; eA only: cell diagram, Nernst equation, accumulator and Li-ion accumulator."
              },
              simulations: [
                "galvanische-zelle",
                "oxidationszahlen",
                "spannungsreihe",
                "nernst",
                "batterien-akkus"
              ]
            },
            {
              code: "3.2",
              title: {
                de: "Elektrolyse und Korrosion",
                en: "Electrolysis and corrosion"
              },
              summary: {
                de: "Elektrolyse als erzwungene Redoxreaktion, technische Elektrolysen, Sauerstoffkorrosion und kathodischer Korrosionsschutz; nur eA: Faraday-Gesetze und Überspannung.",
                en: "Electrolysis as forced redox reaction, industrial electrolyses, oxygen corrosion and cathodic protection; eA only: Faraday's laws and overpotential."
              },
              simulations: [
                "elektrolyse",
                "faraday",
                "korrosion"
              ]
            },
            {
              code: "3.3",
              title: {
                de: "Alternative Energieträger",
                en: "Alternative energy carriers"
              },
              summary: {
                de: "Wasserstoff als Energieträger und seine Gewinnung, Treibstoffe aus nachwachsenden Rohstoffen, Prinzip der Brennstoffzelle im Vergleich zur Verbrennung; nur eA: Einsatz von Wasserstoff und Zukunftstechnologien.",
                en: "Hydrogen as an energy carrier and its production, fuels from renewable raw materials, the principle of the fuel cell compared with combustion; eA only: uses of hydrogen and future technologies."
              },
              simulations: [
                "erdoel",
                "brennstoffzelle",
                // Entwurf
                "nachhaltigkeit"
              ]
            }
          ]
        },
        {
          code: "4",
          title: {
            de: "Moderne Werkstoffe und chemische Produkte",
            en: "Modern materials and chemical products"
          },
          summary: {
            de: "Kunststoffe und (nur eA) Nanomaterialien.",
            en: "Plastics and (eA only) nanomaterials."
          },
          parts: [
            {
              code: "4.1",
              title: {
                de: "Synthetische Makromoleküle – Kunststoffe",
                en: "Synthetic macromolecules – plastics"
              },
              summary: {
                de: "Einteilung und Struktur, Verhalten bei Beanspruchung, Polymerisation, Polyaddition und Polykondensation, Recycling; nur eA: Mechanismus der radikalischen Polymerisation und Wertstoffkreislauf.",
                en: "Classification and structure, behaviour under load, polymerisation, polyaddition and polycondensation, recycling; eA only: mechanism of radical polymerisation and material cycle."
              },
              simulations: [
                "kunststoffe",
                "polymerisation",
                "polykondensation"
              ]
            },
            {
              code: "4.2",
              title: {
                de: "Nanomaterialien (nur eA)",
                en: "Nanomaterials (eA only)"
              },
              summary: {
                de: "Definition über Partikelgröße, Nanostruktur und Oberflächeneigenschaft, Verwendung und Risiken.",
                en: "Definition by particle size, nanostructure and surface property, uses and risks."
              },
              simulations: ["nanomaterialien"]
            }
          ]
        }
      ],
      note: {
        de: "Vier Themenfelder mit zwölf Themen; die Verteilung auf die Semester (Themenfeld 1 in S1 bis Themenfeld 4 in S4) ist nur ein Vorschlag. Alle Inhalte sind verbindlich; Themen 1.3 und 4.2 sowie mit „(nur eA)“ markierte Teile gelten nur für das erhöhte Anforderungsniveau.",
        en: "Four topic fields with twelve topics; the split over the semesters (topic field 1 in S1 to topic field 4 in S4) is only a suggestion. All content is compulsory; topics 1.3 and 4.2 and parts marked “(eA only)” apply only to the higher level."
      }
    }
  ]
};
