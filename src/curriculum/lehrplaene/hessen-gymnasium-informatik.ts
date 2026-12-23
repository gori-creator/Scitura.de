import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Hessen (Kerncurriculum).
 * Aufbereitung: docs/lehrplaene/hessen-gymnasium-informatik.json und hessen-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const hessenGymnasiumInformatik: StateCurriculum = {
  id: "hessen-gymnasium-informatik",
  subject: "informatik",
  slug: L('hessen-gymnasium', 'hesse-gymnasium'),
  state: L("Hessen", "Hesse"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Kerncurriculum",
  grades: [
    {
      grade: 7,
      toGrade: 10,
      sourceUrl: "https://kultus.hessen.de",
      note: L("Das Kerncurriculum nennt keine einzelnen Jahrgänge, sondern fünf Themenfelder für einen Wahlunterricht mit insgesamt vier Jahreswochenstunden ab Jahrgang 7 und Standards am Ende von Jahrgang 9/10; die Reihenfolge der Themenfelder ist frei wählbar. Der Plan nummeriert nicht: Die Codes T1–T5 (Themenfelder) und T1.1 usw. (inhaltliche Schwerpunkte, zusammengefasst) sind eigene Nummern (Entwurf, bitte am Lehrplan prüfen).", "The core curriculum names no single grades but five topic fields for an elective course with four weekly lesson-hours in total from grade 7 onwards and standards at the end of grade 9/10; the order of the topic fields is free. The plan has no numbering: codes T1–T5 (topic fields) and T1.1 etc. (grouped focal points) are our own numbers (draft, please check against the syllabus)."),
      units: [
        {
          code: "T1",
          title: L("Hardware und Rechnerarchitektur", "Hardware and computer architecture"),
          summary: L("Geschichte des Computers, Bestandteile und EVA-Prinzip, von-Neumann-Architektur, analoge und digitale Darstellung, Stellenwertsysteme und Umrechnung Dezimal–Binär (Horner-Schema), Zeichencodierung (ASCII, Ausblick Unicode), Umweltbilanz von Medien.", "History of the computer, components and the IPO (input-processing-output) principle, von Neumann architecture, analogue and digital representation, place-value systems and decimal–binary conversion (Horner scheme), character encoding (ASCII, outlook on Unicode), environmental footprint of media."),
          parts: [
            {
              code: "T1.1",
              title: L("Aufbau eines Computers", "Structure of a computer"),
              summary: L("Historische Entwicklung, Bestandteile (Prozessor, Register, Arbeitsspeicher, Ein-/Ausgabe), EVA-Prinzip und von-Neumann-Architektur.", "Historical development, components (processor, registers, main memory, input/output), the IPO principle and von Neumann architecture."),
              simulations: ["von-neumann-rechner", "computer-aufbau", "rechenmaschinen"],
            },
            {
              code: "T1.2",
              title: L("Darstellung von Information", "Representing information"),
              summary: L("Analog und digital, Stellenwertsystem, Umrechnung zwischen Dezimal- und Binärzahlen mit dem Horner-Schema, Zeichencodes ASCII und Ausblick auf Unicode.", "Analogue and digital, place-value system, conversion between decimal and binary numbers with the Horner scheme, character codes ASCII and an outlook on Unicode."),
              simulations: ["binaerzahlen", "zeichencodierung", "abtasten"],
            },
            {
              code: "T1.3",
              title: L("Umweltbilanz analoger und digitaler Medien", "Environmental balance of analogue and digital media"),
              summary: L("Umweltwirkungen von Herstellung, Nutzung und Entsorgung, z. B. Papier im Vergleich zum Computer.", "Environmental effects of production, use and disposal, e.g. paper compared with the computer."),
              simulations: ["digitaler-fussabdruck"],
            },
          ],
        },
        {
          code: "T2",
          title: L("Internet und HTML", "Internet and HTML"),
          summary: L("Netzstruktur des Internets, Client und Webserver, Dienste und Protokolle, Datenschutz und Datensicherheit, Hypertext und Baumstrukturen, HTML und CSS, Browser und URL, Urheber- und Persönlichkeitsrecht, Big Data, Barrierefreiheit.", "Structure of the internet, client and web server, services and protocols, data protection and security, hypertext and tree structures, HTML and CSS, browser and URL, copyright and personality rights, big data, accessibility."),
          parts: [
            {
              code: "T2.1",
              title: L("Aufbau und Dienste des Internets", "Structure and services of the internet"),
              summary: L("Lokale und globale Netze, Client und Webserver, Netzwerkdienste und -protokolle, Funktionsweise eines Browsers, Aufbau einer URL.", "Local and global networks, client and web server, network services and protocols, how a browser works, structure of a URL."),
              simulations: ["internet-weg", "netzwerk-adressen", "schichtenmodell"],
            },
            {
              code: "T2.2",
              title: L("Hypertext, HTML und CSS", "Hypertext, HTML and CSS"),
              summary: L("Struktur von Hypertexten und baumartige Strukturen (auch Dateisysteme, DNS), Syntax und Semantik von HTML-Elementen, Formatierung mit CSS-Dateien.", "Structure of hypertext and tree-like structures (also file systems, DNS), syntax and semantics of HTML elements, formatting with CSS files."),
              simulations: ["dateisystem", "html-css"],
            },
            {
              code: "T2.3",
              title: L("Recht, Sicherheit und Gesellschaft", "Law, security and society"),
              summary: L("Datenschutz und Datensicherheit, Urheber- und Persönlichkeitsrecht, Chancen und Risiken der Internetnutzung und von Big Data, barrierefreie Internetseiten.", "Data protection and security, copyright and personality rights, opportunities and risks of internet use and big data, accessible websites."),
              simulations: ["datenspuren"],
            },
          ],
        },
        {
          code: "T3",
          title: L("Grundlagen der Programmierung", "Fundamentals of programming"),
          summary: L("Anweisungen, Variablen, Datentypen, Verzweigungen und Wiederholungen, Eigenschaften und Darstellung von Algorithmen (Struktogramm, Programmablaufplan, Pseudocode), Syntax und Semantik, Ereignissteuerung, Compiler und Interpreter, Fehleranalyse, eigene Anwendung.", "Statements, variables, data types, branches and loops, properties and representation of algorithms (structure diagram, flowchart, pseudocode), syntax and semantics, event handling, compilers and interpreters, error analysis, own application."),
          parts: [
            {
              code: "T3.1",
              title: L("Algorithmische Grundbausteine", "Algorithmic building blocks"),
              summary: L("Sequenzen, Variablen, Datentypen (Text, Zahl, Wahrheitswert), Operationen, Verzweigungen und Wiederholungen.", "Sequences, variables, data types (text, number, truth value), operations, branches and loops."),
              simulations: ["roboter-programmieren", "pseudocode-werkstatt"],
            },
            {
              code: "T3.2",
              title: L("Algorithmen beschreiben und umsetzen", "Describing and implementing algorithms"),
              summary: L("Eigenschaften von Algorithmen, grafische Darstellungen und Pseudocode, Quellcode, Compiler und Interpreter, Fehleranalyse und Testen.", "Properties of algorithms, graphical representations and pseudocode, source code, compilers and interpreters, error analysis and testing."),
              simulations: ["pseudocode-werkstatt", "struktogramm"],
            },
            {
              code: "T3.3",
              title: L("Eigene Anwendung", "Own application"),
              summary: L("Ereignissteuerung, Programmierumgebung, Interaktion zwischen Informatiksystem und selbst entwickelter Anwendung, Teamarbeit und Dokumentation.", "Event handling, programming environment, interaction between a computer system and a self-developed application, teamwork and documentation."),
              simulations: ["pseudocode-werkstatt"],
            },
          ],
        },
        {
          code: "T4",
          title: L("Grundlagen Datenbanken", "Database fundamentals"),
          summary: L("Datenbanken im Alltag, Tabelle versus Datenbank, Redundanz und Inkonsistenz, Entity-Relationship-Diagramm, Tabellenstruktur, Datenbank mit mehreren Tabellen, Datensätze bearbeiten, einfache Abfragen (Selektion, Projektion), personenbezogene Daten.", "Databases in everyday life, table versus database, redundancy and inconsistency, entity-relationship diagram, table structure, database with several tables, editing records, simple queries (selection, projection), personal data."),
          simulations: ["sql-abfragen", "er-modell", "normalisierung", "datenbank-tabellen"],
        },
        {
          code: "T5",
          title: L("Kryptologie", "Cryptology"),
          summary: L("Symmetrische und asymmetrische Verfahren, Caesar-Chiffre und Chiffrierscheibe, Hashfunktionen, Transport- und Ende-zu-Ende-Verschlüsselung, HTTPS, Datenschutz und Datensicherheit.", "Symmetric and asymmetric methods, Caesar cipher and cipher disc, hash functions, transport and end-to-end encryption, HTTPS, data protection and security."),
          simulations: ["caesar", "asymmetrische-verschluesselung", "hashwert-signatur", "https-hybrid"],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://kultus.hessen.de",
      note: L("Einführungsphase E1/E2 „Einführung in die Informatik“ mit fünf Themenfeldern; verbindlich sind E.1 bis E.3 (etwa 24 Unterrichtswochen, davon laut Beispiel 3, 5 und 16 Wochen), E.4 und E.5 dürfen in der übrigen Zeit gewählt werden. Die Codes E.1 bis E.5 stammen aus dem Plan.", "Introductory phase E1/E2 “Introduction to computer science” with five fields; E.1 to E.3 are mandatory (about 24 teaching weeks, with 3, 5 and 16 weeks as an example), E.4 and E.5 may be chosen in the remaining time. The codes E.1 to E.5 come from the plan."),
      units: [
        {
          code: "E.1",
          title: L("Internetprotokolle", "Internet protocols"),
          summary: L("Rechnernetze als Vorstufe des Internets (Aufbau, Komponenten), IP-Adresse, Domain Name System, TCP/IP-Referenzmodell, Client-Server-Architektur mit Dienst, Protokoll und Sicherheitsaspekten; Protokollanalyse z. B. an POP3 oder SMTP.", "Computer networks as a first step to the internet (structure, components), IP address, Domain Name System, TCP/IP reference model, client-server architecture with service, protocol and security aspects; protocol analysis e.g. of POP3 or SMTP."),
          simulations: ["internet-weg", "netzwerk-adressen", "schichtenmodell"],
        },
        {
          code: "E.2",
          title: L("HTML-Dokumente", "HTML documents"),
          summary: L("HTML5-Grundgerüst, Elemente, Tags, Attribute und Hyperlinks, Dokumentbaum und Schachtelung, CSS3 (Selektoren, Grid-Layout), Formulare und Versand der Eingabedaten.", "HTML5 skeleton, elements, tags, attributes and hyperlinks, document tree and nesting, CSS3 (selectors, grid layout), forms and sending input data."),
          simulations: ["dateisystem", "html-css"],
        },
        {
          code: "E.3",
          title: L("Grundlagen der Programmierung", "Fundamentals of programming"),
          summary: L("Einfache und strukturierte Datentypen, Variablen, Operationen, logische Ausdrücke, Typkonvertierung, Algorithmen mit Kontrollstrukturen und Struktogramm, Methoden mit Parametern und Rückgabewert, einfache grafische Oberflächen mit Ereignissteuerung (objektorientierte Sprache, Modellierung noch nicht im Mittelpunkt). Der Plan nennt etwa 16 von 24 Wochen für dieses Feld.", "Simple and structured data types, variables, operations, logical expressions, type conversion, algorithms with control structures and structure charts, methods with parameters and return values, simple graphical interfaces with event handling (object-oriented language, modelling not yet the focus). The plan allots about 16 of 24 weeks to this field."),
          simulations: ["pseudocode-werkstatt", "struktogramm"],
        },
        {
          code: "E.4",
          title: L("Informatikprojekt", "Computer science project"),
          summary: L("Projektaufgaben aus den Themenfeldern 1–3; Arbeitsteilung, Absprachen und Termine, Zusammenführen der Ergebnisse, Beachtung von Datenschutz und Urheberrecht (nicht verbindlich).", "Project tasks from fields 1–3; division of work, agreements and deadlines, merging results, observing data protection and copyright (not mandatory)."),
          method: true,
        },
        {
          code: "E.5",
          title: L("Kryptologie", "Cryptology"),
          summary: L("Symmetrische Verfahren (Substitution, Transposition), Bewertung der Sicherheit, Modellierung und Implementierung eines Verfahrens, Schlüsseltausch nach Diffie-Hellman, Grundlagen von RSA und digitaler Signatur (nicht verbindlich).", "Symmetric methods (substitution, transposition), assessing security, modelling and implementing a method, Diffie-Hellman key exchange, basics of RSA and digital signatures (not mandatory)."),
          simulations: ["caesar", "haeufigkeitsanalyse", "transposition", "hashwert-signatur", "rsa", "diffie-hellman"],
        },
      ],
    },
    {
      grade: 12,
      sourceUrl: "https://kultus.hessen.de",
      note: L("Qualifikationsphase, Kurshalbjahre Q1 „Algorithmik und objektorientierte Modellierung“ und Q2 „Datenbanken“, je fünf Themenfelder; in Q1 bis Q3 sind die Themenfelder 1 und 2 verbindlich, ein weiteres wird per Erlass festgelegt; je Kurshalbjahr etwa 12 Wochen verbindlich. Inhalte gelten für grundlegendes Niveau (Grund- und Leistungskurs); erhöhtes Niveau (Leistungskurs) ist in den Kurzbeschreibungen genannt. Zuordnung Q1/Q2 zu Jahrgang 12 und Q3/Q4 zu 13 ist eine Annahme (wie in der Chemie-Datei).", "Qualification phase, half-years Q1 “Algorithms and object-oriented modelling” and Q2 “Databases”, five fields each; in Q1 to Q3 fields 1 and 2 are mandatory, one more is set by decree; about 12 weeks mandatory per half-year. Content applies to the basic level (basic and advanced course); the advanced level (advanced course) is stated in the short descriptions. Assigning Q1/Q2 to grade 12 and Q3/Q4 to 13 is an assumption (as in the chemistry file)."),
      units: [
        {
          code: "Q1.1",
          title: L("Q1 Klassen und Objekte", "Q1 Classes and objects"),
          summary: L("Objekt als Instanz einer Klasse, Attribute, Methoden, Konstruktor, Felder und Listen von Objekten, Geheimnisprinzip, Sichtbarkeit, get-/set-Methoden, UML-Klassendiagramm mit Assoziation und Aggregation; erhöhtes Niveau: Vererbung, abstrakte Klassen, Polymorphie.", "Object as instance of a class, attributes, methods, constructor, arrays and lists of objects, information hiding, visibility, getters/setters, UML class diagram with association and aggregation; advanced level: inheritance, abstract classes, polymorphism."),
          simulations: ["objekte-klassen"],
        },
        {
          code: "Q1.2",
          title: L("Q1 Such- und Sortieralgorithmen", "Q1 Search and sort algorithms"),
          summary: L("Lineare und binäre Suche, einfache Sortierverfahren mit quadratischer Laufzeit, Analyse und Bewertung der Laufzeit; erhöhtes Niveau: ein effizienter Sortieralgorithmus.", "Linear and binary search, simple sorting methods with quadratic running time, analysing and evaluating running time; advanced level: one efficient sorting algorithm."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "merge-sort", "quicksort", "suchen", "laufzeit"],
        },
        {
          code: "Q1.3",
          title: L("Q1 Rekursion", "Q1 Recursion"),
          summary: L("Rekursive Grafiken und Funktionen, „teile und herrsche“, Abbruchbedingung, Parameterübergabe, einfache und mehrfache Rekursion, Vergleich mit Iteration; erhöhtes Niveau: Backtracking.", "Recursive graphics and functions, divide and conquer, termination condition, parameter passing, single and multiple recursion, comparison with iteration; advanced level: backtracking."),
          simulations: ["rekursion"],
        },
        {
          code: "Q1.4",
          title: L("Q1 Höhere Datenstrukturen und ihre objektorientierte Modellierung", "Q1 Higher data structures and their object-oriented modelling"),
          summary: L("Lineare Listen (Durchlaufen, Einfügen, Löschen), Stapel und Warteschlange; erhöhtes Niveau: binäre Bäume mit Durchlaufen, Einfügen, Löschen.", "Linear lists (traversing, inserting, deleting), stack and queue; advanced level: binary trees with traversing, inserting, deleting."),
          simulations: ["listen", "stapel-schlange", "binaerbaum"],
        },
        {
          code: "Q1.5",
          title: L("Q1 Graphen (nur Leistungskurs)", "Q1 Graphs (advanced course only)"),
          summary: L("Knoten, Kanten, Grad, Pfade, gerichtete und ungerichtete Graphen mit und ohne Gewichte, Adjazenzlisten, Tiefensuche, Breitensuche, kürzeste Wege mit Breitensuche.", "Nodes, edges, degree, paths, directed and undirected graphs with and without weights, adjacency lists, depth-first search, breadth-first search, shortest paths with breadth-first search."),
          simulations: ["graphen"],
        },
        {
          code: "Q2.1",
          title: L("Q2 ER- und Relationenmodell", "Q2 ER and relational model"),
          summary: L("ER-Modell (Entität, Attribut, Beziehungstyp, Kardinalität, Optionalität, schwacher Entitätstyp), Relationenmodell (Schlüssel, Schema, Tabellen); erhöhtes Niveau: rekursive und ternäre Beziehungen, Anomalien und Normalformen 1 bis 3.", "ER model (entity, attribute, relationship type, cardinality, optionality, weak entity type), relational model (keys, schema, tables); advanced level: recursive and ternary relationships, anomalies and normal forms 1 to 3."),
          simulations: ["er-modell", "normalisierung", "datenbank-tabellen"],
        },
        {
          code: "Q2.2",
          title: L("Q2 SQL", "Q2 SQL"),
          summary: L("Select-Abfragen mit Projektion, Selektion, Aggregatfunktionen, Join, Sortierung und Gruppierung; erhöhtes Niveau: Unterabfragen, rekursive Beziehungen, DML, DDL und DCL.", "Select queries with projection, selection, aggregate functions, join, sorting and grouping; advanced level: subqueries, recursive relationships, DML, DDL and DCL."),
          simulations: ["sql-abfragen"],
        },
        {
          code: "Q2.3",
          title: L("Q2 Webdatenbankprojekt", "Q2 Web database project"),
          summary: L("HTML-Formulare (get und post), Datenbankverbindung und Ausführen von SQL aus einem Programm, dynamische Webseiten mit Darstellung der Ergebnismenge; erhöhtes Niveau: Benutzerverwaltung und Zugriffsrechte.", "HTML forms (get and post), database connection and running SQL from a program, dynamic web pages showing the result set; advanced level: user management and access rights."),
          method: true,
        },
        {
          code: "Q2.4",
          title: L("Q2 Datenschutz und Datensicherheit", "Q2 Data protection and data security"),
          summary: L("Recht auf informationelle Selbstbestimmung, Datenschutzprinzipien und -gesetze, Vertraulichkeit, Integrität und Verfügbarkeit, Zutritts-, Zugangs- und Zugriffskontrolle, Sicherheit bei der Internetnutzung.", "Right to informational self-determination, data protection principles and laws, confidentiality, integrity and availability, physical, system and data access control, security when using the internet."),
          simulations: ["phishing", "datenspuren"],
        },
        {
          code: "Q2.5",
          title: L("Q2 Relationenalgebra", "Q2 Relational algebra"),
          summary: L("Kartesisches Produkt, Selektion, Projektion, Join, Abfrageterme und ihre Abbildung in SQL; erhöhtes Niveau: Vereinigung, Schnitt, Differenz, Umbenennung.", "Cartesian product, selection, projection, join, query terms and their mapping to SQL; advanced level: union, intersection, difference, renaming."),
          simulations: ["sql-abfragen"],
        },
      ],
    },
    {
      grade: 13,
      sourceUrl: "https://kultus.hessen.de",
      note: L("Kurshalbjahr Q3 „Konzepte und Anwendungen der theoretischen Informatik“ (fünf Themenfelder, Themenfelder 1 und 2 verbindlich, etwa 12 Wochen) und Q4 „Vertiefendes Themenfeld“ (ein Themenfeld per Erlass, etwa 4 Wochen; zur Wahl stehen Q4.1, Q4.2 oder nicht bereits in Q1 bis Q3 festgelegte Felder wie Q1.3 bis Q1.5, Q3.3 bis Q3.5). Hier ist nur das Q4-Neue (Q4.1, Q4.2) als eigene Einheit aufgenommen; die wählbaren Q1/Q3-Felder sind dort schon erfasst.", "Half-year Q3 “Concepts and applications of theoretical computer science” (five fields, fields 1 and 2 mandatory, about 12 weeks) and Q4 “In-depth topic” (one field set by decree, about 4 weeks; choices are Q4.1, Q4.2 or fields not already fixed in Q1 to Q3 such as Q1.3 to Q1.5, Q3.3 to Q3.5). Only the Q4-specific fields (Q4.1, Q4.2) are included as separate units; the selectable Q1/Q3 fields are already covered there."),
      units: [
        {
          code: "Q3.1",
          title: L("Q3 Formale Sprachen und Grammatiken", "Q3 Formal languages and grammars"),
          summary: L("Reguläre und kontextfreie Grammatiken, Ableitung und Ableitungsbaum, Syntaxdiagramm, Sprache L(G); erhöhtes Niveau: Chomsky-Hierarchie.", "Regular and context-free grammars, derivation and derivation tree, syntax diagram, language L(G); advanced level: Chomsky hierarchy."),
        },
        {
          code: "Q3.2",
          title: L("Q3 Endliche Automaten", "Q3 Finite automata"),
          summary: L("Deterministischer endlicher Automat, Akzeptor, Transduktor (Mealy-Automat), Zustandsdiagramm, Übergangstabelle, reguläre Ausdrücke, Grenzen; erhöhtes Niveau: nichtdeterministischer Automat und Potenzmengenkonstruktion.", "Deterministic finite automaton, acceptor, transducer (Mealy machine), state diagram, transition table, regular expressions, limits; advanced level: nondeterministic automaton and powerset construction."),
          simulations: ["endliche-automaten", "automat-mit-ausgabe", "nea-dea", "grammatiken"],
        },
        {
          code: "Q3.3",
          title: L("Q3 Kellerautomat", "Q3 Pushdown automaton"),
          summary: L("Aufbau und Funktion des deterministischen Kellerautomaten, Zustandsdiagramm, Überführungsfunktion, Klammerausdrücke, Grenzen; erhöhtes Niveau: nichtdeterministischer Kellerautomat, kontextfreie Sprachen, Berechenbarkeit, Entscheidbarkeit, Halteproblem.", "Structure and function of the deterministic pushdown automaton, state diagram, transition function, bracket expressions, limits; advanced level: nondeterministic pushdown automaton, context-free languages, computability, decidability, halting problem."),
          simulations: ["halteproblem", "kellerautomat"],
        },
        {
          code: "Q3.4",
          title: L("Q3 Turingmaschine", "Q3 Turing machine"),
          summary: L("Aufbau, Zustandsdiagramm, Überführungsfunktion, Simulation von Turingmaschinen; erhöhtes Niveau: Turing-Berechenbarkeit, Churchsche These, Entscheidbarkeit, Halteproblem.", "Structure, state diagram, transition function, simulating Turing machines; advanced level: Turing computability, Church’s thesis, decidability, halting problem."),
          simulations: ["turingmaschine", "halteproblem"],
        },
        {
          code: "Q3.5",
          title: L("Q3 Registermaschine", "Q3 Register machine"),
          summary: L("Aufbau und Funktion, Befehlssatz mit Syntax und Semantik, einfache Registermaschinenprogramme (nah an Assembler), Klassifizierung von Problemen (polynomiale Laufzeit, asymptotische Laufzeit); erhöhtes Niveau: Registermaschinen-Berechenbarkeit.", "Structure and function, instruction set with syntax and semantics, simple register machine programs (close to assembler), classifying problems (polynomial running time, asymptotic running time); advanced level: register machine computability."),
          simulations: ["von-neumann-rechner", "laufzeit"],
        },
        {
          code: "Q4.1",
          title: L("Q4 Grundlagen der technischen Informatik", "Q4 Fundamentals of technical computer science"),
          summary: L("Binär- und Hexadezimalzahlen, Rechnen mit Binärzahlen, Zweierkomplement, logische Gatter (IEC-Schreibweise), Schaltnetzanalyse mit Wahrheitstabelle, disjunktive Normalform, Vereinfachung mit KV-Diagrammen, Volladdierer; erhöhtes Niveau: RS- und D-Flip-Flop mit Anwendungen.", "Binary and hexadecimal numbers, binary arithmetic, two’s complement, logic gates (IEC notation), analysing combinational circuits with truth tables, disjunctive normal form, simplification with Karnaugh maps, full adder; advanced level: RS and D flip-flop with applications."),
          simulations: ["logikgatter", "addierer", "flipflop", "aussagenlogik", "binaer-rechnen"],
        },
        {
          code: "Q4.2",
          title: L("Q4 Prolog als logische Programmiersprache", "Q4 Prolog as a logic programming language"),
          summary: L("Fakten, Regeln, Prädikate (auch einfach rekursiv), Anfragen, Anwendungen wie Verwandtschaftsbeziehungen, Verkehrsverbindungen und Logikrätsel; erhöhtes Niveau: Listen und Listenoperationen.", "Facts, rules, predicates (also simple recursive ones), queries, applications such as kinship relations, transport connections and logic puzzles; advanced level: lists and list operations."),
          simulations: ["wissensbasis"],
        },
      ],
    },
  ],
};
