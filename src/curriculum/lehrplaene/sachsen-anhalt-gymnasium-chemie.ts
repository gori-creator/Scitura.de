import type { StateCurriculum } from './types';

/**
 * Sachsen-Anhalt, Gymnasium, Chemie.
 *
 * Lernbereiche aus der Aufbereitung docs/lehrplaene/sachsen-anhalt-gymnasium-chemie.md (Quelle, Stand, Lücken und
 * Unklarheiten stehen dort). Die Simulationen sind über die Themenliste (Teil F des
 * Protokolls) zugeordnet: Entwurf, bitte am Lehrplan prüfen.
 */
export const sachsenAnhaltGymnasiumChemie: StateCurriculum = {
  id: "sachsen-anhalt-gymnasium-chemie",
  subject: "chemie",
  slug: {
    de: "sachsen-anhalt-gymnasium",
    en: "saxony-anhalt-gymnasium"
  },
  state: {
    de: "Sachsen-Anhalt",
    en: "Saxony-Anhalt"
  },
  schoolType: {
    de: "Gymnasium",
    en: "Gymnasium"
  },
  sourceName: "Fachlehrplan",
  grades: [
    {
      grade: 7,
      toGrade: 8,
      sourceUrl: "https://www.lisa.sachsen-anhalt.de/",
      units: [
        {
          code: "K1",
          title: {
            de: "Chemie als Naturwissenschaft beschreiben",
            en: "Describing chemistry as a natural science"
          },
          summary: {
            de: "Stoffe und Stoffgemische des Alltags, Laborgeräte und Gasbrenner, Teilchenmodell und Aggregatzustand, chromatografische Trennung.",
            en: "Everyday substances and mixtures, lab equipment and burner, particle model and states, chromatographic separation."
          },
          simulations: [
            "stoffeigenschaften",
            "aggregatzustaende",
            "loesen-diffusion",
            "chromatografie",
            "trennverfahren",
            // Entwurf
            "kristalle",
            // Entwurf
            "naehrstoffe",
            // Entwurf
            "gefahrstoffe"
          ]
        },
        {
          code: "K2",
          title: {
            de: "Stoffklasse der Metalle untersuchen",
            en: "Investigating metals"
          },
          summary: {
            de: "Atome und Atommodelle, Metallbindung und Metallgitter, Struktur und Eigenschaften, edle und unedle Metalle, Elementsymbole.",
            en: "Atoms and atomic models, metallic bonding and lattice, structure and properties, noble and base metals, element symbols."
          },
          simulations: [
            "metallbindung",
            "atombau",
            // Entwurf
            "schalenmodell",
            // Entwurf
            "periodensystem"
          ]
        },
        {
          code: "K3",
          title: {
            de: "Bestandteile der Luft charakterisieren",
            en: "Characterising the components of air"
          },
          summary: {
            de: "Luft, Sauerstoff, Nichtmetalle und Oxide, Oxidation, Formeln und Reaktionsgleichungen, Massenerhaltung, Stoffmenge und molare Masse.",
            en: "Air, oxygen, non-metals and oxides, oxidation, formulas and equations, conservation of mass, amount of substance and molar mass."
          },
          simulations: [
            "verbrennung",
            "reaktionsgleichung",
            "massenerhaltung",
            "stoffmenge",
            "nachweise",
            "luft",
            // Entwurf
            "zellatmung-fotosynthese",
            // Entwurf
            "technische-verfahren",
            // Entwurf
            "massenspektrometrie"
          ]
        },
        {
          code: "K4",
          title: {
            de: "Wasser als besonderes Oxid analysieren",
            en: "Analysing water as a special oxide"
          },
          summary: {
            de: "Wasserstoff, Zerlegen und Bilden von Wasser, polare Atombindung und Dipol, Reaktionswärme exotherm und endotherm, Ionen, Löslichkeitsregel.",
            en: "Hydrogen, decomposition and formation of water, polar bond and dipole, heat of reaction exothermic and endothermic, ions, solubility rule."
          },
          simulations: [
            "nachweise",
            "wasser",
            "polaritaet",
            "chemische-reaktion",
            "ionenbindung"
          ]
        },
        {
          code: "K5",
          title: {
            de: "Reaktion von Nichtmetalloxiden mit Wasser untersuchen",
            en: "Non-metal oxides with water"
          },
          summary: {
            de: "Saure Lösungen, Stoffklasse der Säuren, Dissoziation in Wasserstoff- und Säurerest-Ionen.",
            en: "Acidic solutions, acids as a class, dissociation into hydrogen and acid-residue ions."
          },
          simulations: ["saeuren-laugen"]
        },
        {
          code: "K6",
          title: {
            de: "Reaktion von Metalloxiden mit Wasser untersuchen",
            en: "Metal oxides with water"
          },
          summary: {
            de: "Basische Lösungen, Metallhydroxide, Hydroxid-Ionen, pH-Skala.",
            en: "Basic solutions, metal hydroxides, hydroxide ions, pH scale."
          },
          simulations: [
            "saeuren-laugen",
            // Entwurf
            "rotkohl"
          ]
        },
        {
          code: "K7",
          title: {
            de: "Neutralisation als Salzbildungsreaktion erläutern",
            en: "Neutralisation as salt formation"
          },
          summary: {
            de: "Neutralisation, Salze, Ionenbindung und Ionengitter.",
            en: "Neutralisation, salts, ionic bonding and lattice."
          },
          simulations: [
            "ionenbindung",
            "neutralisation",
            // Entwurf
            "kalk"
          ]
        },
        {
          code: "K8",
          title: {
            de: "Säuren, Basen und Salze vergleichen und systematisieren",
            en: "Comparing and systematising acids, bases and salts"
          },
          summary: {
            de: "Salzbildung und Fällung, Ionenschreibweise, Merkmale chemischer Reaktionen, Beeinflussung der Reaktionsgeschwindigkeit, Ionennachweise.",
            en: "Salt formation and precipitation, ionic notation, features of reactions, influencing reaction rate, ion tests."
          },
          simulations: [
            "nachweise",
            "reaktionsgeschwindigkeit"
          ]
        }
      ],
      note: {
        de: "Die Kompetenzschwerpunkte gelten für den Doppeljahrgang 7/8; die Verteilung auf die beiden Jahre regelt die Schule. Jeder Schwerpunkt nennt verbindliche Schülerexperimente.",
        en: "The focus areas cover the double year 7/8; schools distribute them. Each focus area names compulsory pupil experiments."
      }
    },
    {
      grade: 9,
      sourceUrl: "https://www.lisa.sachsen-anhalt.de/",
      units: [
        {
          code: "K1",
          title: {
            de: "Kohlenstoff und die Vielfalt seiner Verbindungen beschreiben",
            en: "Carbon and the variety of its compounds"
          },
          summary: {
            de: "Modifikationen und Nanotubes, Kohlenstoffoxide, Alkane mit Isomerie, Halogenalkane, Ethen und Ethin, Substitution, Addition und Eliminierung.",
            en: "Allotropes and nanotubes, carbon oxides, alkanes with isomerism, haloalkanes, ethene and ethyne, substitution, addition and elimination."
          },
          parts: [
            {
              code: "K1.1",
              title: {
                de: "Kohlenstoff und Kohlenstoffoxide",
                en: "Carbon and carbon oxides"
              },
              summary: {
                de: "Diamant, Graphit, Nanomaterialien; vollständige und unvollständige Verbrennung; fossile Rohstoffe.",
                en: "Diamond, graphite, nanomaterials; complete and incomplete combustion; fossil resources."
              },
              simulations: [
                "kohlenstoffkreislauf",
                "erdoel"
              ]
            },
            {
              code: "K1.2",
              title: {
                de: "Kohlenwasserstoffe",
                en: "Hydrocarbons"
              },
              summary: {
                de: "Homologe Reihe der Alkane, Isomerie, Van-der-Waals-Kräfte, Ethen und Ethin; Substitution, Addition, Eliminierung; Nachweis der Mehrfachbindung.",
                en: "Homologous series of alkanes, isomerism, van der Waals forces, ethene and ethyne; substitution, addition, elimination; test for multiple bonds."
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
          code: "K2",
          title: {
            de: "Ausgewählte Derivate der Alkane untersuchen",
            en: "Investigating derivatives of alkanes"
          },
          summary: {
            de: "Alkanole, Ethanal, Alkansäuren, Ester und Fette mit funktionellen Gruppen und zwischenmolekularen Kräften.",
            en: "Alkanols, ethanal, alkanoic acids, esters and fats with functional groups and intermolecular forces."
          },
          simulations: [
            "zwischenmolekulare-kraefte",
            "alkohole",
            "oxidation-alkohole",
            "carbonsaeuren",
            "fette",
            // Entwurf
            "tenside"
          ]
        }
      ]
    },
    {
      grade: 10,
      sourceUrl: "https://www.lisa.sachsen-anhalt.de/",
      units: [
        {
          code: "K1",
          title: {
            de: "Stickstoff und die Vielfalt seiner Verbindungen darstellen",
            en: "Nitrogen and the variety of its compounds"
          },
          summary: {
            de: "Ammoniak und Ammoniumsalze, Lewis-Formel und EPA-Modell, Protonenübergang, Umkehrbarkeit, Avogadro-Konstante, molares Volumen, Stoffmengenkonzentration, Aminosäuren und Proteine, Stickstoffkreislauf.",
            en: "Ammonia and ammonium salts, Lewis formula and VSEPR, proton transfer, reversibility, Avogadro constant, molar volume, molar concentration, amino acids and proteins, nitrogen cycle."
          },
          simulations: [
            "elektronenpaarbindung",
            "molekuelgeometrie",
            "saeurestaerke",
            "molares-volumen",
            "konzentration",
            "proteine",
            "isomerie",
            "chiralitaet"
          ]
        },
        {
          code: "K2",
          title: {
            de: "Technische Verfahren qualitativ und quantitativ betrachten",
            en: "Industrial processes qualitatively and quantitatively"
          },
          summary: {
            de: "Redoxreaktion als Elektronenübergang mit Oxidationszahlen, Katalysator und Reaktionsgeschwindigkeit, Hochofen und Ammoniaksynthese.",
            en: "Redox as electron transfer with oxidation numbers, catalyst and reaction rate, blast furnace and ammonia synthesis."
          },
          simulations: [
            "redox-elektronen",
            "redoxreihe",
            "oxidationszahlen",
            "katalyse",
            "haber-bosch",
            "metallgewinnung",
            "aktivierungsenergie"
          ]
        }
      ]
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.lisa.sachsen-anhalt.de/",
      units: [
        {
          code: "gA1",
          title: {
            de: "gA: Chemische Reaktionen mit dem Energiekonzept quantitativ verknüpfen",
            en: "Basic: linking reactions quantitatively with energy"
          },
          summary: {
            de: "Satz von Hess, Standardbildungsenthalpie, Änderung der Enthalpie ΔH aus Bildungsenthalpien, Kalorimetrie mit ΔH = −Q und ΔrH = −Q/n(X).",
            en: "Hess's law, standard enthalpy of formation, enthalpy change ΔH from formation enthalpies, calorimetry with ΔH = −Q and ΔrH = −Q/n(X)."
          },
          simulations: [
            "kalorimetrie",
            "hess"
          ]
        },
        {
          code: "gA2",
          title: {
            de: "gA: Chemische Gleichgewichte qualitativ und quantitativ betrachten",
            en: "Basic: chemical equilibria"
          },
          summary: {
            de: "Chemisches Gleichgewicht, Le Chatelier, Massenwirkungsgesetz und Kc.",
            en: "Chemical equilibrium, Le Chatelier, law of mass action and Kc."
          },
          simulations: [
            "gleichgewicht",
            "le-chatelier"
          ]
        },
        {
          code: "gA3",
          title: {
            de: "gA: Donator-Akzeptor-Prinzip auf Protonenübergänge anwenden",
            en: "Basic: donor–acceptor principle for proton transfer"
          },
          summary: {
            de: "Brønsted, Ks/pKs, Kb/pKb, pH bei vollständiger Protolyse, Titration sehr stark/sehr stark mit Äquivalenzpunkt.",
            en: "Brønsted, Ka/pKa, Kb/pKb, pH for complete protolysis, titration strong/strong with equivalence point."
          },
          simulations: [
            "saeurestaerke",
            "ph-wert",
            "titration",
            "leitfaehigkeitstitration"
          ]
        },
        {
          code: "gA4",
          title: {
            de: "gA: Donator-Akzeptor-Prinzip auf Elektronenübergänge übertragen",
            en: "Basic: donor–acceptor principle for electron transfer"
          },
          summary: {
            de: "Redoxpaare und Redoxreihe, galvanisches Element und Spannungsreihe, Zellspannung, Korrosion, Elektrolyse und Zersetzungsspannung, Bleiakku und Brennstoffzelle.",
            en: "Redox pairs and series, galvanic cell and electrochemical series, cell voltage, corrosion, electrolysis and decomposition voltage, lead–acid battery and fuel cell."
          },
          simulations: [
            "galvanische-zelle",
            "spannungsreihe",
            "elektrolyse",
            "faraday",
            "batterien-akkus",
            "brennstoffzelle",
            "korrosion",
            "oxidationszahlen"
          ]
        },
        {
          code: "gA5",
          title: {
            de: "gA: Struktur und Eigenschaften organischer Verbindungen",
            en: "Basic: structure and properties of organic compounds"
          },
          summary: {
            de: "Kettenförmige Kohlenwasserstoffe und Derivate, Mechanismen SR und AE, Polymerisation (PE, PP, PVC), Oxidation der Alkanole.",
            en: "Chain hydrocarbons and derivatives, SR and AE mechanisms, polymerisation (PE, PP, PVC), oxidation of alkanols."
          },
          simulations: [
            "oxidation-alkohole",
            "radikalische-substitution",
            "elektrophile-addition",
            "kunststoffe",
            "polymerisation",
            "polykondensation"
          ]
        },
        {
          code: "eA1",
          title: {
            de: "eA: Chemische Reaktionen mit dem Energiekonzept quantitativ verknüpfen",
            en: "Advanced: linking reactions quantitatively with energy"
          },
          summary: {
            de: "Wie gA, zusätzlich Standardentropie, Änderung der Entropie ΔS, Änderung der freien Enthalpie ΔG mit ΔG = ΔH − T·ΔS, endergonisch und exergonisch.",
            en: "As basic, plus standard entropy, entropy change ΔS, free-enthalpy change ΔG = ΔH − T·ΔS, endergonic and exergonic."
          },
          simulations: [
            "entropie",
            "freie-enthalpie",
            "reaktionsgeschwindigkeit"
          ]
        },
        {
          code: "eA2",
          title: {
            de: "eA: Chemische Gleichgewichte qualitativ und quantitativ betrachten",
            en: "Advanced: chemical equilibria"
          },
          summary: {
            de: "Gleichgewicht, Le Chatelier, Kc, Ammoniaksynthese oder Kontaktverfahren, Löslichkeitsgleichgewicht mit KL und pKL, Fällung.",
            en: "Equilibrium, Le Chatelier, Kc, ammonia synthesis or contact process, solubility equilibrium with Ksp and pKsp, precipitation."
          },
          simulations: [
            "loeslichkeitsprodukt"
          ]
        },
        {
          code: "eA3",
          title: {
            de: "eA: Donator-Akzeptor-Prinzip auf Protonenübergänge anwenden",
            en: "Advanced: proton transfer"
          },
          summary: {
            de: "Brønsted, koordinative Bindung und Aquakomplexe als Säuren, pH bei vollständiger und unvollständiger Protolyse, Puffer mit Henderson-Hasselbalch, Titrationskurven mit Halbäquivalenz- und Äquivalenzpunkt.",
            en: "Brønsted, coordinate bond and aqua complexes as acids, pH for complete and incomplete protolysis, buffers with Henderson–Hasselbalch, titration curves with half-equivalence and equivalence points."
          },
          simulations: [
            "ph-wert",
            "titration",
            "puffer",
            // Entwurf
            "komplexe"
          ]
        },
        {
          code: "eA4",
          title: {
            de: "eA: Donator-Akzeptor-Prinzip auf Elektronenübergänge übertragen",
            en: "Advanced: electron transfer"
          },
          summary: {
            de: "Wie gA, zusätzlich Permanganat-Redoxreaktionen, Nernst-Gleichung, Überspannung, Faraday-Gleichung, Zink-Luft-Element, Lithium-Ionen-Akku und Brennstoffzelle.",
            en: "As basic, plus permanganate redox reactions, Nernst equation, overpotential, Faraday equation, zinc–air cell, lithium-ion battery and fuel cell."
          },
          simulations: [
            "nernst",
            "faraday",
            "batterien-akkus"
          ]
        },
        {
          code: "eA5",
          title: {
            de: "eA: Qualitative und quantitative Untersuchungen durchführen (Praktikum)",
            en: "Advanced: practical course"
          },
          summary: {
            de: "Reaktionsgeschwindigkeit und Stoßtheorie, Identifizieren eines Stoffgemisches, Titration schwach/sehr stark und Redoxtitration, Kalorimetrie von Lösungs- oder Neutralisationsenthalpie.",
            en: "Reaction rate and collision theory, identifying a mixture, titration weak/strong and redox titration, calorimetry of solution or neutralisation enthalpy."
          },
          method: true,
          simulations: [
            "redoxtitration"
          ]
        },
        {
          code: "eA6",
          title: {
            de: "eA: Struktur und Eigenschaften organischer Verbindungen",
            en: "Advanced: structure and properties of organic compounds"
          },
          summary: {
            de: "Ketten- und Aromaten mit Derivaten, Mechanismen SR, SE und AE, radikalische Polymerisation als Mechanismus, Oxidation der Alkanole, Estersynthese als SN (Additions-Eliminierung).",
            en: "Chain and aromatic hydrocarbons with derivatives, SR, SE and AE mechanisms, radical polymerisation mechanism, oxidation of alkanols, ester synthesis as SN (addition–elimination)."
          },
          simulations: [
            "polymerisation",
            "benzol-mesomerie",
            "aromatische-substitution",
            "veresterung",
            // Entwurf
            "nukleophile-substitution"
          ]
        },
        {
          code: "WP1",
          title: {
            de: "Wahlpflichtfach (zweistündig): Elektronenübergänge anwenden",
            en: "Elective (2 h): electron transfer"
          },
          summary: {
            de: "Redoxreihe, galvanisches Element, Spannungsreihe, Zellspannung, Korrosion, Elektrolyse, Spannungsquellen.",
            en: "Redox series, galvanic cell, electrochemical series, cell voltage, corrosion, electrolysis, power sources."
          },
          simulations: ["galvanische-zelle", "spannungsreihe", "elektrolyse", "korrosion"]
        },
        {
          code: "WP2",
          title: {
            de: "Wahlpflichtfach: Protonenübergänge übertragen",
            en: "Elective: proton transfer"
          },
          summary: {
            de: "Brønsted, Ks/Kb, pH bei vollständiger Protolyse, Titration sehr stark/sehr stark.",
            en: "Brønsted, Ka/Kb, pH for complete protolysis, titration strong/strong."
          },
          simulations: ["saeurestaerke", "ph-wert", "titration"]
        },
        {
          code: "WP3",
          title: {
            de: "Wahlpflichtfach: Struktur und Eigenschaften organischer Verbindungen",
            en: "Elective: organic compounds"
          },
          summary: {
            de: "Kettenförmige Kohlenwasserstoffe, Mechanismen SR und AE, Polymerisation.",
            en: "Chain hydrocarbons, SR and AE mechanisms, polymerisation."
          },
          simulations: ["radikalische-substitution", "elektrophile-addition", "polymerisation"]
        },
        {
          code: "WP4",
          title: {
            de: "Wahlpflichtfach: Themen der angewandten Chemie",
            en: "Elective: applied chemistry topics"
          },
          summary: {
            de: "Gleichgewichte, Kalorimetrie und Energetik, Natur- und Kunststoffe, alternative Energiequellen und Speicher.",
            en: "Equilibria, calorimetry and energetics, natural and synthetic polymers, alternative energy sources and storage."
          },
          simulations: ["gleichgewicht", "kalorimetrie", "brennstoffzelle",
                // Entwurf
                "nachhaltigkeit"
              ]
        }
      ],
      note: {
        de: "gA = grundlegendes, eA = erhöhtes Anforderungsniveau; das dreistündige Wahlpflichtfach entspricht dem gA. Begriffe der Energetik in der ausgeschärften Fassung (Heizwerte, Standardbildungsenthalpie, ΔH, ΔS, ΔG).",
        en: "gA = basic, eA = advanced level; the three-hour elective equals the basic level. Energetics terms in the sharpened version."
      }
    }
  ]
};
