import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Thüringen (Lehrplan).
 * Aufbereitung: docs/lehrplaene/thueringen-gymnasium-informatik.json und thueringen-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const thueringenGymnasiumInformatik: StateCurriculum = {
  id: "thueringen-gymnasium-informatik",
  subject: "informatik",
  slug: L('thueringen-gymnasium', 'thuringia-gymnasium'),
  state: L("Thüringen", "Thuringia"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Lehrplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      note: L("Medienbildung und Informatik 5/6; Klassenstufen 7–10 und Oberstufe stehen in eigenen Einträgen (Archivfassungen von 2012).", "Media education and computer science grades 5/6; grades 7–10 and upper secondary are in separate entries (2012 archive versions)."),
      units: [
        {
          code: "2.1.1",
          title: L("Informatiksysteme kompetent nutzen", "Using computer systems competently"),
          summary: L("Bestandteile von Rechenanlagen, Zusammenspiel von Hardware, Software und Vernetzung, EVAS-Prinzip, Dateitypen, Daten und Informationen, sichere Passwörter, Begriffe Klasse, Objekt und Attribut.", "Components of computers, interplay of hardware, software and networking, IPOS principle, file types, data and information, secure passwords, the terms class, object and attribute."),
          simulations: ["objekte-klassen", "passwoerter", "dateisystem", "computer-aufbau"],
        },
        {
          code: "2.1.2",
          title: L("Algorithmen in Informatikprojekten", "Algorithms in computing projects"),
          summary: L("Handlungsvorschriften entwerfen, algorithmische Grundbausteine, Parameter, feste Wiederholungen statt gleicher Sequenzen, elementare Algorithmen in grafischen Programmierwerkzeugen.", "Designing instructions, basic algorithmic building blocks, parameters, fixed-count repetition instead of identical sequences, elementary algorithms in graphical programming tools."),
          simulations: ["roboter-programmieren"],
        },
        {
          code: "2.1.3",
          title: L("Bilder und Grafiken gestalten", "Creating images and graphics"),
          summary: L("Rastergrafik aus Pixeln, Graustufen und RGB, Binärsystem, Größeneinheiten, verlustfreie und verlustbehaftete Kompression, Bild in Bitfolge überführen.", "Raster graphics made of pixels, grey scale and RGB, binary system, size units, lossless and lossy compression, turning an image into a bit sequence."),
          simulations: ["binaerzahlen", "pixelgrafik", "datenmengen", "lauflaengencodierung"],
        },
        {
          code: "2.1.4",
          title: L("Präsentationen unter Beachtung des Urheberrechts gestalten", "Creating presentations with respect to copyright"),
          summary: L("Suchstrategien, Bildrecherche und Lizenzen, Gestaltungsgrundsätze, Urheber- und Persönlichkeitsrecht.", "Search strategies, image research and licences, design principles, copyright and personality rights."),
          method: true,
        },
        {
          code: "2.1.5",
          title: L("Texte strukturieren und gestalten, Zitate und Quellenangaben", "Structuring and formatting texts, quotations and sources"),
          summary: L("Dateiformate, Strukturierung von Dokumenten, Formatvorlagen, Quellenangaben.", "File formats, structuring documents, style templates, source citations."),
          method: true,
        },
        {
          code: "2.1.6",
          title: L("In der vernetzten Welt kommunizieren", "Communicating in the networked world"),
          summary: L("Kommunikationsmodell, lokale und globale Netze, einfaches Schichtenmodell des Internets, E-Mail- und WWW-Adressen, Suchmaschinen, sicheres Kommunizieren, Netiquette.", "Communication model, local and global networks, a simple layer model of the internet, email and web addresses, search engines, safe communication, netiquette."),
          simulations: ["internet-weg", "suchmaschine"],
        },
        {
          code: "2.1.7",
          title: L("Projektarbeit an Wahlpflichtthemen (Multimedia, Computerspiele, Informatik historisch)", "Project work on elective topics (multimedia, computer games, history of computing)"),
          summary: L("Ein Wahlthema ist verbindlich zu wählen und im Projekt zu vertiefen.", "One elective topic must be chosen and deepened in a project."),
          method: true,
        },
      ],
    },
    {
      grade: 7,
      toGrade: 8,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      note: L("ARCHIVFASSUNG (2012) des Wahlpflichtfachs Informatik für den Erwerb des Hauptschul- und Realschulabschlusses (Regelschule, nicht ausdrücklich Gymnasium). Lernbereiche 2.1.1 und 2.1.2 sind verbindlich, aus den Wahlpflichtthemen 2.1.3 ist eines zu wählen. Die Codes W7.1 bis W7.3.3 folgen den Kapitelnummern 2.1.x des Plans. ENTWURF: ob und wie der Plan am Gymnasium gilt, ist nicht geklärt.", "ARCHIVE VERSION (2012) of the elective subject computer science for the lower and intermediate secondary certificates (Regelschule, not explicitly Gymnasium). Learning areas 2.1.1 and 2.1.2 are mandatory, one of the elective topics 2.1.3 must be chosen. The codes W7.1 to W7.3.3 follow the chapter numbers 2.1.x of the plan. DRAFT: whether and how the plan applies at the Gymnasium is not settled."),
      units: [
        {
          code: "W7.1",
          title: L("Information und Informatiksysteme (7/8)", "Information and computer systems (7/8)"),
          summary: L("Nachrichten interpretieren, Digitalisierung analoger Größen, Modell der Nachrichtenübertragung (Sender, Codierung, Medium, Decodierung, Empfänger), E-Mail und WWW als Client-Server-Modell, Suchmaschinen, verlustfreie und verlustbehaftete Kompression, Grafiken objektorientiert (Klasse, Objekt, Attribut), Webdokumente, Eigenschaften von Algorithmen, Verschlüsselung (Schlüssel, Klartext, Geheimtext) und historische Kryptologie.", "Interpreting messages, digitising analogue quantities, message transmission model (sender, coding, medium, decoding, receiver), e-mail and WWW as a client-server model, search engines, lossless and lossy compression, graphics in an object-oriented way (class, object, attribute), web documents, properties of algorithms, encryption (key, plaintext, ciphertext) and historical cryptology."),
          simulations: ["caesar", "internet-weg", "objekte-klassen", "haeufigkeitsanalyse", "lauflaengencodierung", "vektorgrafik", "abtasten", "html-css", "suchmaschine"],
        },
        {
          code: "W7.2",
          title: L("Arbeit an Informatikprojekten (7/8)", "Work on computer science projects (7/8)"),
          summary: L("Fragen zu informatischen Sachverhalten stellen, Werkzeuge auswählen, Problemlösungsstrategien anwenden, Arbeitsabläufe planen, Projektergebnisse nach Kriterien bewerten, im Team arbeiten.", "Asking questions about computer science topics, choosing tools, applying problem-solving strategies, planning workflows, assessing project results against criteria, teamwork."),
          method: true,
        },
        {
          code: "W7.3.1",
          title: L("Wahlpflichtthema Datenmodellierung (7/8)", "Elective topic data modelling (7/8)"),
          summary: L("Daten zu Datensätzen einer Datenbasis zusammenfassen, Datenmodell verstehen, Serienbrief aus Text und Datensätzen, Operationen auf Daten, Datenbasis entwickeln, bewerten und umstrukturieren.", "Combining data into records of a data base, understanding a data model, mail merge from text and records, operations on data, developing, assessing and restructuring a data base."),
          simulations: ["tabellenkalkulation", "datenbank-tabellen"],
        },
        {
          code: "W7.3.2",
          title: L("Wahlpflichtthema Technische Informatik (7/8)", "Elective topic technical computer science (7/8)"),
          summary: L("Hardwarekomponenten mit technischen Parametern beschreiben, Hard- und Software einteilen, Softwarelizenzen, Zusammenwirken der Komponenten, Konfiguration eines Systems, Aufbau lokaler Netzwerke.", "Describing hardware components by technical parameters, classifying hardware and software, software licences, interplay of system components, configuring a system, structure of local networks."),
          simulations: ["netzwerk-adressen", "dateisystem", "computer-aufbau"],
        },
        {
          code: "W7.3.3",
          title: L("Wahlpflichtthema Computerspiele (7/8)", "Elective topic computer games (7/8)"),
          summary: L("Genres und Merkmale von Computer- und konventionellen Spielen, Benutzeroberflächen und zugrunde liegende Modellierung, Handlungsstrategien, Auswirkungen auf Nutzer, reale und virtuelle Identität.", "Genres and features of computer and conventional games, user interfaces and underlying modelling, strategies, effects on users, real and virtual identity."),
          simulations: ["spielbaum"],
        },
      ],
    },
    {
      grade: 9,
      toGrade: 10,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      note: L("ARCHIVFASSUNG (2012). Wahlpflichtfach Informatik in den Klassenstufen 9/10; Lernbereiche 2.1 bis 2.4 sind verbindlich, aus den Wahlpflichtthemen 2.5 ist eines auszuwählen. Die Codes W2.1 bis W2.5.3 folgen der Kapitelnummerierung des Plans. Die Datei ersetzt nicht die fehlenden Pläne für die Klassenstufen 7/8.", "ARCHIVE VERSION (2012). Elective subject computer science in grades 9/10; learning areas 2.1 to 2.4 are mandatory, one of the elective topics 2.5 must be chosen. The codes W2.1 to W2.5.3 follow the chapter numbers of the plan. The file does not replace the missing plans for grades 7/8."),
      units: [
        {
          code: "W2.1",
          title: L("Information und Informatiksysteme", "Information and computer systems"),
          summary: L("Nachrichtenmodell (Sender, Codierung, Medium, Decodierung, Empfänger), Digitalisierung analoger Größen, E-Mail und WWW als Modell (Client und Server), Suchmaschinen, verlustfreie und verlustbehaftete Kompression, Grafiken objektorientiert (Klasse, Objekt, Attribut), Webdokumente, Algorithmus und Verschlüsselungsverfahren (Schlüssel, Klartext, Geheimtext), historische Kryptologie.", "Message model (sender, coding, medium, decoding, receiver), digitising analogue quantities, e-mail and WWW as a model (client and server), search engines, lossless and lossy compression, graphics in an object-oriented way (class, object, attribute), web documents, algorithm and encryption method (key, plaintext, ciphertext), historical cryptology."),
          simulations: ["caesar", "internet-weg", "haeufigkeitsanalyse", "lauflaengencodierung", "huffman", "vektorgrafik", "abtasten", "html-css", "suchmaschine"],
        },
        {
          code: "W2.2",
          title: L("Datenmodellierung und Datenbanksysteme", "Data modelling and database systems"),
          summary: L("Relationales Datenmodell entwerfen, Tabellen und Datensätze in einem Datenbanksystem anlegen und ändern, Beziehungen zwischen Tabellen, Abfragen als Sicht auf die Daten, Datenschutz und Datensicherheit.", "Designing a relational data model, creating and changing tables and records in a database system, relations between tables, queries as a view of the data, data protection and security."),
          simulations: ["sql-abfragen", "datenspuren", "datenbank-tabellen"],
        },
        {
          code: "W2.3",
          title: L("Algorithmen", "Algorithms"),
          summary: L("Eigenschaften von Algorithmen (allgemeingültig, ausführbar, endlich, eindeutig), nicht algorithmisch lösbare Probleme, Grundbausteine verbal und grafisch, Syntax und Semantik, Variablen und Wertzuweisungen, Fehleranalyse, Programme ändern und ergänzen, Automat und Zustandsdiagramm.", "Properties of algorithms (general, executable, finite, unambiguous), problems not solvable by algorithms, basic building blocks verbally and graphically, syntax and semantics, variables and assignments, error analysis, changing and extending programs, automaton and state diagram."),
          simulations: ["pseudocode-werkstatt", "endliche-automaten", "struktogramm"],
        },
        {
          code: "W2.4",
          title: L("Arbeit an Informatikprojekten", "Work on computer science projects"),
          summary: L("Projektthema und Teilziele formulieren, Problemlösephasen (Entwerfen, Implementieren, Reflektieren), Werkzeuge auswählen, Teilergebnisse zusammenführen, dokumentieren und präsentieren, Teamarbeit.", "Formulating a project topic and sub-goals, problem-solving phases (design, implement, reflect), choosing tools, merging partial results, documenting and presenting, teamwork."),
          method: true,
        },
        {
          code: "W2.5.1",
          title: L("Wahlpflichtthema Technische Informatik", "Elective topic technical computer science"),
          summary: L("Software klassifizieren und Lizenzen unterscheiden, Roboter und Automaten, logische Grundbausteine (AND, OR, NOT, XOR, NAND, NOR), Sensoren und Aktoren, Schwellenwerte, Roboter bauen und programmieren (z. B. Linienfolger), Zustandsdiagramme, Kalibrierung.", "Classifying software and distinguishing licences, robots and automata, basic logic blocks (AND, OR, NOT, XOR, NAND, NOR), sensors and actuators, thresholds, building and programming robots (e.g. line follower), state diagrams, calibration."),
          simulations: ["roboter-programmieren", "logikgatter", "mikrocontroller"],
        },
        {
          code: "W2.5.2",
          title: L("Wahlpflichtthema Computerspiele", "Elective topic computer games"),
          summary: L("Genres und Merkmale von Computer- und konventionellen Spielen, Auswirkungen auf Nutzer, Spielregeln und Handlungsstrategien, Spielvariante entwerfen und implementieren, reale und virtuelle Identität.", "Genres and features of computer and conventional games, effects on users, game rules and strategies, designing and implementing a game variant, real and virtual identity."),
          simulations: ["roboter-programmieren", "spielbaum"],
        },
        {
          code: "W2.5.3",
          title: L("Wahlpflichtthema Informatik, Mensch und Gesellschaft", "Elective topic computer science, people and society"),
          summary: L("Einfluss von Informatiksystemen auf Alltag und Arbeitswelt, verantwortungsvoller Umgang, historische Entwicklung von Informations- und Kommunikationstechnologie, bedeutende Persönlichkeiten, Chancen und Risiken der Automatisierung.", "Influence of computer systems on everyday life and work, responsible use, historical development of information and communication technology, important figures, opportunities and risks of automation."),
          simulations: ["rechenmaschinen"],
        },
      ],
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      note: L("Enthält auch die Einführungsphase Klasse 11 (E3.1–E3.3, für Schüler mit Realschulabschluss; Beschreibungen wie in 9/10). ARCHIVFASSUNG (2012). Qualifikationsphase (Klassenstufen 11/12, wie bei Chemie in Thüringen) als neu einsetzendes Fach; vier Lernbereiche, die Kompetenzen sind für das grundlegende und das erhöhte Anforderungsniveau getrennt angegeben (erhöhtes Niveau in den Kurzbeschreibungen so genannt). Der Plan verlangt eine schulinterne Präzisierung.", "Also contains the introductory phase in grade 11 (E3.1–E3.3, for students with an intermediate school certificate; descriptions as in 9/10). ARCHIVE VERSION (2012). Qualification phase (grades 11/12, as for chemistry in Thuringia) as a newly starting subject; four learning areas, the competences are given separately for the basic and the higher level (called “higher level” in the short descriptions). The plan requires school-internal specification."),
      units: [
        {
          code: "E3.1",
          title: L("Einführungsphase: Information und Informatiksysteme", "Introductory phase: information and computer systems"),
          summary: L("Wiederholung und Systematisierung des Lernbereichs aus Klassenstufe 9/10 (Nachrichtenmodell, Digitalisierung, E-Mail und WWW, Suchmaschinen, Kompression, Kryptologie) für Schüler mit Realschulabschluss.", "Revision and systematisation of the learning area from grades 9/10 (message model, digitisation, e-mail and WWW, search engines, compression, cryptology) for students with a lower-secondary leaving certificate."),
          simulations: ["caesar", "internet-weg", "haeufigkeitsanalyse", "lauflaengencodierung", "huffman", "vektorgrafik", "abtasten", "html-css", "suchmaschine"],
        },
        {
          code: "E3.2",
          title: L("Einführungsphase: Algorithmen", "Introductory phase: algorithms"),
          summary: L("Wie Klassenstufe 9/10: Eigenschaften von Algorithmen, Grundbausteine, Variablen, Programme ändern und ergänzen, Automat und Zustandsdiagramm.", "As in grades 9/10: properties of algorithms, basic building blocks, variables, changing and extending programs, automaton and state diagram."),
          simulations: ["pseudocode-werkstatt", "endliche-automaten", "struktogramm"],
        },
        {
          code: "E3.3",
          title: L("Einführungsphase: Arbeit an Informatikprojekten", "Introductory phase: work on computer science projects"),
          summary: L("Wie Klassenstufe 9/10: Projektthema, Problemlösephasen, Dokumentation und Präsentation, Teamarbeit.", "As in grades 9/10: project topic, problem-solving phases, documentation and presentation, teamwork."),
          method: true,
        },
        {
          code: "Q4.1",
          title: L("Theoretische Informatik", "Theoretical computer science"),
          summary: L("Natürliche und formale Sprachen, Syntax und Semantik, Wörter mit Grammatiken ableiten, EBNF, endlicher Automat, Halteproblem, Zeit- und Speicherverhalten, praktisch unlösbare Probleme; erhöhtes Niveau: deterministische Automaten entwerfen, einfache Interpreter, Turingmaschine, Church-Turing-These, Unentscheidbarkeit des Halteproblems, O-Notation, polynomialer und exponentieller Aufwand, Heuristiken.", "Natural and formal languages, syntax and semantics, deriving words with grammars, EBNF, finite automaton, halting problem, time and space behaviour, practically unsolvable problems; higher level: designing deterministic automata, simple interpreters, Turing machine, Church–Turing thesis, undecidability of the halting problem, big-O notation, polynomial and exponential cost, heuristics."),
          simulations: ["endliche-automaten", "laufzeit", "turingmaschine", "grammatiken", "halteproblem", "handlungsreisender"],
        },
        {
          code: "Q4.2",
          title: L("Technische Informatik", "Technical computer science"),
          summary: L("Von-Neumann-Architektur, Byte und Binärpräfixe, binäre Codierung, Digitalisierung, Ganzzahlen mit Vorzeichen, Dualzahlen addieren und subtrahieren, Multiplikation, Logikgatter (NOT, AND, OR, NAND, NOR), disjunktive Normalform, Flipflops als Speicher, Halb- und Volladdierer; erhöhtes Niveau: gebrochene Dezimalzahlen im Bitmuster, Addierwerk, Analog-Digital- und Digital-Analog-Wandler.", "Von Neumann architecture, byte and binary prefixes, binary coding, digitisation, signed integers, adding and subtracting binary numbers, multiplication, logic gates (NOT, AND, OR, NAND, NOR), disjunctive normal form, flip-flops as memory, half and full adders; higher level: fractional decimals in a bit pattern, adder circuit, analogue-to-digital and digital-to-analogue converters."),
          simulations: ["binaerzahlen", "binaer-rechnen", "logikgatter", "addierer", "flipflop", "von-neumann-rechner", "datenmengen", "abtasten"],
        },
        {
          code: "Q4.3",
          title: L("Praktische Informatik", "Practical computer science"),
          summary: L("Algorithmusbegriff, Grundstrukturen, iterative und rekursive Algorithmen, Such- und Sortieralgorithmen, Programmierparadigmen, Datentypen, Objekt, Klasse, Vererbung, Klassendiagramme, Backtracking und Teile und Herrsche; erhöhtes Niveau: dynamische Datenstrukturen (verkettete Liste, Stapel, Schlange, binärer Baum, Graph, Wegsuche), Polymorphie, Entwerfen und Implementieren rekursiver Algorithmen, Testen und Dokumentieren.", "Concept of an algorithm, basic structures, iterative and recursive algorithms, search and sort algorithms, programming paradigms, data types, object, class, inheritance, class diagrams, backtracking and divide and conquer; higher level: dynamic data structures (linked list, stack, queue, binary tree, graph, path search), polymorphism, designing and implementing recursive algorithms, testing and documenting."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "merge-sort", "quicksort", "pseudocode-werkstatt", "suchen", "rekursion", "listen", "stapel-schlange", "binaerbaum", "graphen", "objekte-klassen"],
        },
        {
          code: "Q4.4",
          title: L("Angewandte Informatik", "Applied computer science"),
          summary: L("Projektarbeit, Client-Server-Modell, Schichtenmodell, IP-Adresse, Namensauflösung mit DNS, Routing von Datenpaketen, Datenkompression, symmetrische Verschlüsselung (erhöhtes Niveau: auch asymmetrisch), Sicherheit von Verfahren und Angriffe, Datenschutz, Datensicherheit und Urheberrecht, soziale Netzwerke.", "Project work, client-server model, layer model, IP address, name resolution with DNS, routing of data packets, data compression, symmetric encryption (higher level: also asymmetric), security of methods and attacks, data protection, data security and copyright, social networks."),
          simulations: ["caesar", "asymmetrische-verschluesselung", "internet-weg", "routing", "netzwerk-adressen", "schichtenmodell", "lauflaengencodierung", "huffman", "phishing", "datenspuren"],
        },
      ],
    },
  ],
};
