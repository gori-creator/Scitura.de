import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Nordrhein-Westfalen (Kernlehrplan).
 * Aufbereitung: docs/lehrplaene/nordrhein-westfalen-gymnasium-informatik.json und nordrhein-westfalen-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const nordrheinWestfalenGymnasiumInformatik: StateCurriculum = {
  id: "nordrhein-westfalen-gymnasium-informatik",
  subject: "informatik",
  slug: L('nordrhein-westfalen-gymnasium', 'north-rhine-westphalia-gymnasium'),
  state: L("Nordrhein-Westfalen", "North Rhine-Westphalia"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Kernlehrplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.schulentwicklung.nrw.de/lehrplaene/lehrplannavigator-s-i/",
      note: L("Verpflichtendes Fach Informatik in Klasse 5–6; Wahlpflicht 7–10 und Oberstufe sind nicht erfasst (Quelle fehlt). Codes sind eigene Kürzel.", "Compulsory subject computer science in grades 5–6; elective 7–10 and upper secondary are not covered (source missing). Codes are own abbreviations."),
      units: [
        {
          code: "IF1",
          title: L("Information und Daten", "Information and data"),
          summary: L("Daten und ihre Codierung, Binärsystem, Datenmengen, Informationsgehalt und einfache Verschlüsselung.", "Data and their coding, the binary system, data quantities, information content and simple encryption."),
          parts: [
            {
              code: "IF1.1",
              title: L("Daten und ihre Codierung", "Data and their coding"),
              summary: L("Datenbegriff, Zusammenhang von Information und Daten, Codieren und Decodieren im Binärsystem, Einheiten und Vergleich von Datenmengen.", "Concept of data, relation between information and data, encoding and decoding in the binary system, units and comparison of data quantities."),
              simulations: ["binaerzahlen", "datenmengen"],
            },
            {
              code: "IF1.2",
              title: L("Verschlüsselungsverfahren", "Encryption methods"),
              summary: L("Einfaches Transpositionsverfahren; Verschlüsselungsverfahren unter Sicherheitsaspekten vergleichen.", "A simple transposition cipher; comparing encryption methods with respect to security."),
              simulations: ["transposition", "caesar"],
            },
          ],
        },
        {
          code: "IF2",
          title: L("Algorithmen", "Algorithms"),
          summary: L("Handlungsvorschriften, algorithmische Grundstrukturen, Programmablaufplan und Struktogramm, Implementation in einer visuellen Programmiersprache.", "Instructions, basic algorithmic structures, flowcharts and structograms, implementation in a visual programming language."),
          parts: [
            {
              code: "IF2.1",
              title: L("Algorithmen und algorithmische Grundkonzepte", "Algorithms and basic algorithmic concepts"),
              summary: L("Eindeutige Handlungsvorschriften formulieren, in Programmablaufplan oder Struktogramm überführen, schrittweise ausführen; Sequenz, Verzweigung und Schleife erkennen.", "Formulating unambiguous instructions, turning them into flowcharts or structograms, executing them step by step; recognising sequence, branch and loop."),
              simulations: ["roboter-programmieren", "struktogramm"],
            },
            {
              code: "IF2.2",
              title: L("Implementation von Algorithmen", "Implementing algorithms"),
              summary: L("Algorithmen in einer visuellen Programmiersprache umsetzen, Modularisierung, Testen und Analysieren von Algorithmen.", "Implementing algorithms in a visual programming language, modularisation, testing and analysing algorithms."),
              simulations: ["roboter-programmieren"],
            },
          ],
        },
        {
          code: "IF3",
          title: L("Automaten und künstliche Intelligenz", "Automata and artificial intelligence"),
          summary: L("Einfache Automaten des Alltags sowie Grundprinzipien des maschinellen Lernens mit Entscheidungsbäumen und neuronalen Netzen.", "Simple everyday automata and basic principles of machine learning with decision trees and neural networks."),
          parts: [
            {
              code: "IF3.1",
              title: L("Aufbau und Wirkungsweise einfacher Automaten", "Structure and operation of simple automata"),
              summary: L("Funktionsweise von Automaten aus dem Alltag erläutern und Abläufe grafisch darstellen.", "Explaining how everyday automata work and showing their processes graphically."),
              simulations: ["endliche-automaten"],
            },
            {
              code: "IF3.2",
              title: L("Maschinelles Lernen mit Entscheidungsbäumen", "Machine learning with decision trees"),
              summary: L("Grundprinzip eines Entscheidungsbaums als Prinzip des maschinellen Lernens handelnd darstellen.", "Showing the basic principle of a decision tree as a principle of machine learning through hands-on activity."),
              simulations: ["entscheidungsbaum"],
            },
            {
              code: "IF3.3",
              title: L("Maschinelles Lernen mit neuronalen Netzen", "Machine learning with neural networks"),
              summary: L("Grundlegende Funktionsweise künstlicher neuronaler Netze an Anwendungsbeispielen beschreiben.", "Describing the basic working of artificial neural networks in application examples."),
              simulations: ["kuenstliches-neuron"],
            },
          ],
        },
        {
          code: "IF4",
          title: L("Informatiksysteme", "Computer systems"),
          summary: L("Aufbau vernetzter Informatiksysteme, EVA-Prinzip, Datenverwaltung und Dateiorganisation.", "Structure of networked computer systems, the input-processing-output principle, data management and file organisation."),
          parts: [
            {
              code: "IF4.1",
              title: L("Aufbau und Funktionsweise von Informatiksystemen", "Structure and function of computer systems"),
              summary: L("Beispiele und Grundkomponenten (vernetzter) Informatiksysteme, EVA-Prinzip, Möglichkeiten der Datenverwaltung, strukturierte Dateiverwaltung.", "Examples and basic components of (networked) computer systems, the IPO principle, options for data management, structured file management."),
              simulations: ["dateisystem", "computer-aufbau"],
            },
            {
              code: "IF4.2",
              title: L("Anwendung von Informatiksystemen", "Using computer systems"),
              summary: L("Informatiksysteme zur Datenverarbeitung, Kommunikation und Kooperation gezielt einsetzen.", "Using computer systems purposefully for data processing, communication and cooperation."),
              method: true,
            },
          ],
        },
        {
          code: "IF5",
          title: L("Informatik, Mensch und Gesellschaft", "Computing, people and society"),
          summary: L("Informatiksysteme in Lebens- und Arbeitswelt, Datenbewusstsein, Datensicherheit und Sicherheitsregeln.", "Computer systems in everyday and working life, data awareness, data security and safety rules."),
          parts: [
            {
              code: "IF5.1",
              title: L("Informatiksysteme in der Lebens- und Arbeitswelt", "Computer systems in everyday and working life"),
              summary: L("Bedeutung und Auswirkungen des Einsatzes von Informatiksystemen an Beispielen.", "Importance and effects of using computer systems, with examples."),
            },
            {
              code: "IF5.2",
              title: L("Datenbewusstsein, Datensicherheit und Sicherheitsregeln", "Data awareness, data security and safety rules"),
              summary: L("Verarbeitung personenbezogener Daten, Nutzen und Risiken im Umgang mit Daten, Sicherheitsregeln.", "Processing of personal data, benefits and risks of handling data, safety rules."),
              simulations: ["datenspuren", "passwoerter"],
            },
          ],
        },
      ],
    },
    {
      grade: 7,
      toGrade: 10,
      sourceUrl: "https://www.schulentwicklung.nrw.de/lehrplaene/lehrplannavigator-s-i/",
      note: L("Wahlpflichtfach Informatik Klasse 7–10 als Ganzes (Kompetenzerwartungen „am Ende der Sekundarstufe I“, ohne Aufteilung auf Klassen); gilt aufsteigend ab Klasse 8 (G8) bzw. 9 (G9). Selbstständiges Fach: alle Inhaltsfelder; kombiniertes Fach: aus jedem Inhaltsfeld mindestens eine Erwartung und insgesamt etwa die Hälfte. Codes WP1 bis WP6 sind eigene Kürzel. ENTWURF: Klassenzuordnung 7–10 nach dem Muster der Chemie.", "Elective subject computer science grades 7–10 as a whole (competence expectations “at the end of lower secondary level”, not split by grade); in force from grade 8 (G8) or 9 (G9) upwards. Independent subject: all content fields; combined subject: at least one expectation from each field and about half in total. Codes WP1 to WP6 are own abbreviations. DRAFT: grade assignment 7–10 follows the pattern of chemistry."),
      units: [
        {
          code: "WP1",
          title: L("Information und Daten", "Information and data"),
          summary: L("Daten verarbeiten mit einer Programmiersprache (logische und arithmetische Operationen, Datentypen), Codierung von Pixel- und Vektorgrafiken, Substitutionsverfahren zum Verschlüsseln und Beurteilen von Verschlüsselungsverfahren.", "Processing data with a programming language (logical and arithmetic operations, data types), coding of raster and vector graphics, substitution ciphers for encrypting and assessing encryption methods."),
          simulations: ["pseudocode-werkstatt", "pixelgrafik", "caesar", "haeufigkeitsanalyse", "vektorgrafik"],
        },
        {
          code: "WP2",
          title: L("Algorithmen", "Algorithms"),
          summary: L("Eigenschaften von Algorithmen (Endlichkeit, Eindeutigkeit, Terminierung), Darstellung in verschiedenen Repräsentationen, Variablen und Parameter, Modularisierung, Quelltexte kommentieren und ändern, Testen und Beurteilen von Algorithmen.", "Properties of algorithms (finiteness, definiteness, termination), representation in different forms, variables and parameters, modularisation, commenting and changing source code, testing and assessing algorithms."),
          simulations: ["roboter-programmieren", "pseudocode-werkstatt", "struktogramm"],
        },
        {
          code: "WP3",
          title: L("Automaten und formale Sprachen", "Automata and formal languages"),
          summary: L("Syntax und Semantik einer Programmiersprache, Quelltexte auf Korrektheit prüfen, Dokumentenbeschreibungssprache (z. B. HTML), Automaten mit Zustandsübergangsdiagramm analysieren und für eine Aufgabe entwickeln.", "Syntax and semantics of a programming language, checking source code for correctness, document description language (e.g. HTML), analysing automata with a state transition diagram and developing one for a task."),
          simulations: ["endliche-automaten", "automat-mit-ausgabe", "html-css"],
        },
        {
          code: "WP4",
          title: L("Künstliche Intelligenz und maschinelles Lernen", "Artificial intelligence and machine learning"),
          summary: L("Überwachtes, unüberwachtes und bestärkendes Lernen an Beispielen, Einfluss der Trainingsdaten auf die Ergebnisse, gesellschaftliche Bedeutung.", "Supervised, unsupervised and reinforcement learning with examples, influence of training data on the results, societal significance."),
          simulations: ["entscheidungsbaum", "kuenstliches-neuron", "neuronales-netz", "k-means", "klassifikation"],
        },
        {
          code: "WP5",
          title: L("Informatiksysteme", "Computer systems"),
          summary: L("Anwendungsbereiche vernetzter Informatiksysteme, logische Schaltungen mit digitalen Werkzeugen erstellen, simulieren und bewerten, strukturierte Dateiverwaltung.", "Fields of application of networked computer systems, creating, simulating and assessing logic circuits with digital tools, structured file management."),
          simulations: ["logikgatter", "addierer", "dateisystem", "computer-aufbau"],
        },
        {
          code: "WP6",
          title: L("Informatik, Mensch und Gesellschaft", "Computer science, people and society"),
          summary: L("Lizenzmodelle, Datensicherheit (Vertraulichkeit, Integrität, Verfügbarkeit), Handlungsoptionen für den Umgang mit Daten, Auswirkungen von Informatiksystemen in der Berufswelt.", "Licence models, data security (confidentiality, integrity, availability), options for handling data, effects of computer systems in the working world."),
          simulations: ["phishing", "datenspuren", "passwoerter"],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://www.schulentwicklung.nrw.de/lehrplaene/",
      note: L("Kernlehrplan der gymnasialen Oberstufe (Fassung 2026), in Kraft ab 1. August 2027 aufsteigend mit der Einführungsphase. Einführungsphase = Jahrgang 11 (Annahme wie bei Chemie). Codes EF1 bis EF4 sind eigene Kürzel.", "Core curriculum of the upper secondary level (2026 version), in force from 1 August 2027 starting with the introductory phase. Introductory phase = grade 11 (assumption as for chemistry). Codes EF1 to EF4 are own abbreviations."),
      units: [
        {
          code: "EF1",
          title: L("Einführungsphase: Daten und ihre Strukturierung", "Introductory phase: data and their structuring"),
          summary: L("Objektorientierte Klassenmodellierung (Attribute, Methoden mit Parametern und Rückgaben, Sichtbarkeit), Assoziation und Vererbung, Klassendiagramme, Datentypen, eindimensionale Felder, Klassen implementieren.", "Object-oriented class modelling (attributes, methods with parameters and return values, visibility), association and inheritance, class diagrams, data types, one-dimensional arrays, implementing classes."),
          simulations: ["listen", "objekte-klassen"],
        },
        {
          code: "EF2",
          title: L("Einführungsphase: Algorithmen", "Introductory phase: algorithms"),
          summary: L("Iterative Algorithmen mit Variablen, Kontrollstrukturen und Struktogrammen, Modularisierung durch Unterprogramme, Suchen und Sortieren, Testen mit Fehlermeldungen.", "Iterative algorithms with variables, control structures and structure diagrams, modularisation with subroutines, searching and sorting, testing with error messages."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "pseudocode-werkstatt", "suchen", "struktogramm"],
        },
        {
          code: "EF3",
          title: L("Einführungsphase: Künstliche Intelligenz und maschinelles Lernen", "Introductory phase: artificial intelligence and machine learning"),
          summary: L("Arten maschinellen Lernens (überwacht, unüberwacht, bestärkend), diskriminative und generative KI-Systeme, Trainings- und Testdaten.", "Types of machine learning (supervised, unsupervised, reinforcement), discriminative and generative AI systems, training and test data."),
          simulations: ["entscheidungsbaum", "klassifikation", "sprachmodell", "k-means"],
        },
        {
          code: "EF4",
          title: L("Einführungsphase: Informatik, Mensch und Gesellschaft", "Introductory phase: computer science, people and society"),
          summary: L("Möglichkeiten und Grenzen von KI-Systemen, Datensicherheit (Vertraulichkeit, Integrität, Verfügbarkeit) an Fallbeispielen.", "Possibilities and limits of AI systems, data security (confidentiality, integrity, availability) in case studies."),
          simulations: ["phishing", "datenspuren", "passwoerter", "sprachmodell"],
        },
      ],
    },
    {
      grade: 12,
      toGrade: 13,
      sourceUrl: "https://www.schulentwicklung.nrw.de/lehrplaene/",
      note: L("Qualifikationsphase = Jahrgang 12–13 (Annahme wie bei Chemie). Grundkurs und Leistungskurs stehen im selben Eintrag; Zusätze des Leistungskurses sind in den Kurzbeschreibungen genannt. Codes Q1 bis Q5 sind eigene Kürzel.", "Qualification phase = grades 12–13 (assumption as for chemistry). Basic and advanced course are in the same entry; additions of the advanced course are named in the short descriptions. Codes Q1 to Q5 are own abbreviations."),
      units: [
        {
          code: "Q1",
          title: L("Qualifikationsphase: Daten und ihre Strukturierung", "Qualification phase: data and their structuring"),
          summary: L("Objektorientierte Entwürfe (Vererbung, Polymorphie, abstrakte Klassen; im Leistungskurs auch Schnittstellen), ein- und mehrdimensionale Felder, Stapel, Schlange, Liste, Baum (Leistungskurs auch Graphen), symmetrische und asymmetrische Verschlüsselung, relationale Datenbanken (ER-Modell, Schema, Schlüssel, 1. bis 3. Normalform).", "Object-oriented designs (inheritance, polymorphism, abstract classes; in the advanced course also interfaces), one- and multi-dimensional arrays, stack, queue, list, tree (advanced course also graphs), symmetric and asymmetric encryption, relational databases (ER model, schema, keys, first to third normal form)."),
          simulations: ["asymmetrische-verschluesselung", "listen", "stapel-schlange", "binaerbaum", "graphen", "objekte-klassen", "er-modell", "normalisierung", "rsa", "diffie-hellman", "datenbank-tabellen"],
        },
        {
          code: "Q2",
          title: L("Qualifikationsphase: Algorithmen", "Qualification phase: algorithms"),
          summary: L("Iterative und rekursive Algorithmen, Teilen und Herrschen (Leistungskurs auch Backtracking), Suchen und Sortieren iterativ und rekursiv, dynamische Datenstrukturen, Beurteilung nach Speicherbedarf und Zahl der Operationen.", "Iterative and recursive algorithms, divide and conquer (advanced course also backtracking), searching and sorting iteratively and recursively, dynamic data structures, assessment by memory use and number of operations."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "merge-sort", "quicksort", "suchen", "rekursion", "laufzeit", "listen", "binaerbaum"],
        },
        {
          code: "Q3",
          title: L("Qualifikationsphase: Formale Sprachen und Automaten", "Qualification phase: formal languages and automata"),
          summary: L("Deterministische und nichtdeterministische endliche Automaten, reguläre Grammatiken, Grenzen regulärer Sprachen, Syntax und Semantik, Datenbanksprache (Abfragen); im Leistungskurs zusätzlich Kellerautomaten, kontextfreie Grammatiken, reguläre Ausdrücke und Netzprotokolle nach dem Client-Server-Modell.", "Deterministic and nondeterministic finite automata, regular grammars, limits of regular languages, syntax and semantics, database language (queries); in the advanced course additionally pushdown automata, context-free grammars, regular expressions and network protocols in the client-server model."),
          simulations: ["endliche-automaten", "sql-abfragen", "nea-dea", "grammatiken", "kellerautomat", "schichtenmodell"],
        },
        {
          code: "Q4",
          title: L("Qualifikationsphase: Künstliche Intelligenz und maschinelles Lernen", "Qualification phase: artificial intelligence and machine learning"),
          summary: L("Arten maschinellen Lernens, ein Klassifikations- und ein Clusterverfahren, künstliche neuronale Netze (Schichten, Gewichte, Forward Propagation, Grundidee der Backpropagation), Bewertung von KI-Modellen (Bias, Über- und Unteranpassung, Spezifität, Präzision); im Leistungskurs auch Training und Test mit Software.", "Types of machine learning, one classification and one clustering method, artificial neural networks (layers, weights, forward propagation, basic idea of backpropagation), evaluating AI models (bias, over- and underfitting, specificity, precision); in the advanced course also training and testing with software."),
          simulations: ["entscheidungsbaum", "kuenstliches-neuron", "neuronales-netz", "klassifikation", "sprachmodell", "k-means"],
        },
        {
          code: "Q5",
          title: L("Qualifikationsphase: Informatik, Mensch und Gesellschaft", "Qualification phase: computer science, people and society"),
          summary: L("Möglichkeiten, Grenzen und Auswirkungen des Einsatzes von Informatiksystemen (auch KI), Datensicherheit und Datenschutz (Verbot mit Erlaubnisvorbehalt, Datenminimierung, Zweckbindung, Transparenz) an Fallbeispielen.", "Possibilities, limits and effects of using computer systems (including AI), data security and data protection (prohibition with reservation of permission, data minimisation, purpose limitation, transparency) in case studies."),
          simulations: ["phishing", "datenspuren", "passwoerter", "sprachmodell"],
        },
      ],
    },
  ],
};
