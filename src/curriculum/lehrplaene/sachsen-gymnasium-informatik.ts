import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Sachsen (Lehrplan).
 * Aufbereitung: docs/lehrplaene/sachsen-gymnasium-informatik.json und sachsen-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const sachsenGymnasiumInformatik: StateCurriculum = {
  id: "sachsen-gymnasium-informatik",
  subject: "informatik",
  slug: L('sachsen-gymnasium', 'saxony-gymnasium'),
  state: L("Sachsen", "Saxony"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Lehrplan",
  grades: [
    {
      grade: 7,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      note: L("Codes sind eigene Kürzel (Lernbereichsnummern des Plans). Wahlbereiche sind mit „W“ zusammengefasst.", "Codes follow the learning area numbers of the plan. Elective areas are summarised under “W”."),
      units: [
        {
          code: "7.1",
          title: L("Lernbereich 1: Informationen und Daten (13 Ustd.)", "Learning area 1: information and data (13 lessons)"),
          summary: L("Unterschied von Information und Daten, Darstellungsformen, Binärzahlen, Datenmengen und Einheiten, Objektorientierung am Klasse-Objekt-Attribut-Modell, Trennung von Inhalt und Design.", "Difference between information and data, forms of representation, binary numbers, data quantities and units, objects through the class-object-attribute model, separating content and design."),
          simulations: ["binaerzahlen", "objekte-klassen", "datenmengen", "html-css"],
        },
        {
          code: "7.2",
          title: L("Lernbereich 2: Informatiksysteme (6 Ustd.)", "Learning area 2: computer systems (6 lessons)"),
          summary: L("Hardwarekomponenten, EVA-Modell mit Speichern, Graphen für Ein- und Ausgabe, Betriebssysteme, Dateitypen.", "Hardware components, IPO model with storage, graphs for input and output, operating systems, file types."),
          simulations: ["dateisystem", "computer-aufbau"],
        },
        {
          code: "7.3",
          title: L("Lernbereich 3: Algorithmen (6 Ustd.)", "Learning area 3: algorithms (6 lessons)"),
          summary: L("Algorithmische Vorgänge verbal beschreiben, einfache algorithmische Lösungen in visueller Umgebung.", "Describing algorithmic processes verbally, simple algorithmic solutions in a visual environment."),
          simulations: ["roboter-programmieren"],
        },
        {
          code: "7.W",
          title: L("Wahlbereiche: Rechnen mit Binärzahlen, Computergrafik, Geschichte der Rechentechnik", "Elective areas: binary arithmetic, computer graphics, history of computing"),
          summary: L("Addition, Multiplikation und Schiebeoperationen mit Binärzahlen; Bildgröße und Farbkanäle; Meilensteine der Rechentechnik.", "Addition, multiplication and shift operations with binary numbers; image size and colour channels; milestones of computing."),
          simulations: ["pixelgrafik", "binaer-rechnen", "rechenmaschinen"],
        },
      ],
    },
    {
      grade: 8,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "8.1",
          title: L("Lernbereich 1: Algorithmen (9 Ustd.)", "Learning area 1: algorithms (9 lessons)"),
          summary: L("Algorithmusbegriff und Eigenschaften, Sequenz, Verzweigung und Wiederholung (Zählschleife, kopf- und fußgesteuert) in Blocksprachen, Bedeutung von Algorithmen im Alltag.", "Concept and properties of algorithms, sequence, branch and repetition (counting, pre-test and post-test loops) in block languages, importance of algorithms in daily life."),
          simulations: ["roboter-programmieren", "struktogramm"],
        },
        {
          code: "8.2",
          title: L("Lernbereich 2: Vernetzte Systeme (10 Ustd.)", "Learning area 2: networked systems (10 lessons)"),
          summary: L("Suchstrategien, Kommunikations- und Kollaborationsdienste, Datenschutz, Passwortsicherheit, Adressen in Netzwerken, Beurteilen von Informationen.", "Search strategies, communication and collaboration services, data protection, password security, addresses in networks, assessing information."),
          simulations: ["netzwerk-adressen", "datenspuren", "passwoerter", "suchmaschine"],
        },
        {
          code: "8.3",
          title: L("Lernbereich 3: Komplexaufgabe (6 Ustd.)", "Learning area 3: complex task (6 lessons)"),
          summary: L("Verknüpfende Aufgabe, in der informatische Konzepte aus mehreren Lernbereichen angewendet werden.", "A linking task in which computing concepts from several learning areas are applied."),
          method: true,
        },
        {
          code: "8.W",
          title: L("Wahlbereiche: Verschlüsselung von Informationen, Computer im Alltag, Computerspiele", "Elective areas: encryption of information, computers in daily life, computer games"),
          summary: L("Historische Verfahren (Substitution wie Cäsar oder Vigenère), Implementierung eines Spiels.", "Historical ciphers (substitution such as Caesar or Vigenère), implementing a game."),
          simulations: ["caesar", "vigenere"],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "9.1",
          title: L("Lernbereich 1: Informationen und Daten (12 Ustd.)", "Learning area 1: information and data (12 lessons)"),
          summary: L("Datenbanksystem aus Datenbasis und Verwaltungssystem, Datenmodell, Realisierung und Operationen auf Datenbanken (Abfragen, Aggregatfunktionen, Verbünde), Big Data.", "Database system of data store and management system, data model, implementation and operations on databases (queries, aggregate functions, joins), big data."),
          simulations: ["sql-abfragen", "er-modell", "datenbank-tabellen"],
        },
        {
          code: "9.2",
          title: L("Lernbereich 2: Künstliche Intelligenz (5 Ustd.)", "Learning area 2: artificial intelligence (5 lessons)"),
          summary: L("Teilgebiete der KI, überwachtes und unüberwachtes maschinelles Lernen, Datenbasis und Modell, Beurteilung der Verfahren.", "Subfields of AI, supervised and unsupervised machine learning, data and model, assessing the methods."),
          simulations: ["k-means", "klassifikation"],
        },
        {
          code: "9.3",
          title: L("Lernbereich 3: Netzwerke (8 Ustd.)", "Learning area 3: networks (8 lessons)"),
          summary: L("PAN, LAN, WAN, Netzwerkkomponenten, Peer-to-Peer und Client-Server, Datenpakete, TCP/IP, Adressierung mit DNS und Routing, symmetrische und asymmetrische Verschlüsselung, Zwei-Faktor-Authentifizierung.", "PAN, LAN, WAN, network components, peer-to-peer and client-server, data packets, TCP/IP, addressing with DNS and routing, symmetric and asymmetric encryption, two-factor authentication."),
          simulations: ["asymmetrische-verschluesselung", "routing", "netzwerk-adressen", "schichtenmodell", "passwoerter"],
        },
        {
          code: "9.W",
          title: L("Wahlbereiche: Inhaltsverwaltung, Digitalisierung von Daten, Graphen", "Elective areas: content management, digitisation of data, graphs"),
          summary: L("Content-Management-Systeme, Digitalisierung von Bild, Text und Audio, Graphen zur Visualisierung informatischer Probleme.", "Content management systems, digitising images, text and audio, graphs for visualising computing problems."),
          simulations: ["graphen", "abtasten", "html-css"],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      units: [
        {
          code: "10.1",
          title: L("Lernbereich 1: Algorithmen (11 Ustd.)", "Learning area 1: algorithms (11 lessons)"),
          summary: L("Grundlegende Algorithmen implementieren mit Datentypen, Variablen und verknüpften Bedingungen, Modularisierung mit Unterprogrammen und Bibliotheken, Anwendungen wie autonomes Fahren.", "Implementing basic algorithms with data types, variables and combined conditions, modularisation with subprograms and libraries, applications such as autonomous driving."),
          simulations: ["pseudocode-werkstatt", "aussagenlogik"],
        },
        {
          code: "10.2",
          title: L("Lernbereich 2: Sprachen (8 Ustd.)", "Learning area 2: languages (8 lessons)"),
          summary: L("Reguläre Sprachen, Syntax und Semantik, reguläre Ausdrücke; Strukturierung von Text- und Hypertextsystemen.", "Regular languages, syntax and semantics, regular expressions; structuring text and hypertext systems."),
          simulations: ["grammatiken", "html-css"],
        },
        {
          code: "10.3",
          title: L("Lernbereich 3: Komplexaufgabe (6 Ustd.)", "Learning area 3: complex task (6 lessons)"),
          summary: L("Projekt, das Lernbereiche der Klassenstufe verknüpft.", "A project linking learning areas of the grade."),
          method: true,
        },
        {
          code: "10.W",
          title: L("Wahlbereiche: 3D-Computergrafik, Zeitabhängige Medien, Robotik", "Elective areas: 3D computer graphics, time-based media, robotics"),
          summary: L("Räumliche Objekte und 3D-Druck, Audio und Video mit Kompression, Robotersysteme mit Sensoren und Aktoren.", "Spatial objects and 3D printing, audio and video with compression, robot systems with sensors and actuators."),
          simulations: ["lauflaengencodierung", "abtasten", "mikrocontroller", "3d-modellierung"],
        },
      ],
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.lasub.smk.sachsen.de/",
      note: L("Grundkurs (GK…) und Leistungskurs (LK…); Zuordnung zu den Jahrgangsstufen 11/12 gemeinsam, Inkrafttreten 2026/2027.", "Basic course (GK…) and advanced course (LK…); grades 11/12 together, entering into force 2026/2027."),
      units: [
        {
          code: "GK1",
          title: L("Grundkurs LB 1: Technische Informatik (10 Ustd.)", "Basic course LA 1: technical computer science (10 lessons)"),
          summary: L("Theoretische Grundlagen digitaler Schaltungen mit Simulationssoftware, Von-Neumann-Rechner, nachhaltige Nutzung von Geräten.", "Theoretical foundations of digital circuits with simulation software, von Neumann computer, sustainable use of devices."),
          simulations: ["logikgatter", "addierer", "von-neumann-rechner", "digitaler-fussabdruck"],
        },
        {
          code: "GK2",
          title: L("Grundkurs LB 2: Algorithmierung und Programmierung (20 Ustd.)", "Basic course LA 2: algorithms and programming (20 lessons)"),
          summary: L("Erweiterter Algorithmusbegriff, strukturierte Datentypen (Zeichenkette, Feld), Unterprogramme, Objektorientierung (Vererbung, Kapselung, Polymorphie), Rekursion und Iteration, Effizienz und Komplexität, Grenzen der Berechenbarkeit.", "Extended concept of algorithm, structured data types (string, array), subprograms, object orientation (inheritance, encapsulation, polymorphism), recursion and iteration, efficiency and complexity, limits of computability."),
          simulations: ["pseudocode-werkstatt", "rekursion", "laufzeit", "listen", "halteproblem", "objekte-klassen"],
        },
        {
          code: "GK3",
          title: L("Grundkurs LB 3: Rechnernetze (10 Ustd.)", "Basic course LA 3: computer networks (10 lessons)"),
          summary: L("Übertragungsmedien, Topologien, Paketvermittlung und TCP/IP, Netzwerkdienste, IP-Adressierung, Routing, DNS, Authentifizierung und Transportverschlüsselung (TLS, VPN).", "Transmission media, topologies, packet switching and TCP/IP, network services, IP addressing, routing, DNS, authentication and transport encryption (TLS, VPN)."),
          simulations: ["routing", "netzwerk-adressen", "schichtenmodell", "https-hybrid"],
        },
        {
          code: "GK4",
          title: L("Grundkurs LB 4: Informationssicherheit (10 Ustd.)", "Basic course LA 4: information security (10 lessons)"),
          summary: L("Datensicherheit, Datensicherung und Datenschutz, Grundprinzipien kryptographischer Verfahren, Schlüsselpaare, Einweg- und Falltürfunktion, digitale Signaturen.", "Data security, backup and data protection, basic principles of cryptographic methods, key pairs, one-way and trapdoor functions, digital signatures."),
          simulations: ["asymmetrische-verschluesselung", "phishing", "passwoerter", "hashwert-signatur"],
        },
        {
          code: "GK5",
          title: L("Grundkurs LB 5: Datenmanagement (18 Ustd.)", "Basic course LA 5: data management (18 lessons)"),
          summary: L("Open Data und Big Data, Data Life Cycle, relationales Datenmodell (ER-Modell, Relationenmodell), SQL-Abfragen und Datenvisualisierung, maschinelles Lernen auf Daten.", "Open data and big data, data life cycle, relational data model (ER model, relation model), SQL queries and data visualisation, machine learning on data."),
          simulations: ["sql-abfragen", "er-modell", "klassifikation"],
        },
        {
          code: "GK6",
          title: L("Grundkurs LB 6: Sprachen und Automaten (10 Ustd.)", "Basic course LA 6: languages and automata (10 lessons)"),
          summary: L("Natürliche und formale Sprachen, Grammatiken (Terminale, Produktionsregeln, Ableiten von Wörtern), endliche Automaten mit Übergangsgraph, Grenzen endlicher Automaten, Überführung von Grammatik und Automat.", "Natural and formal languages, grammars (terminals, production rules, deriving words), finite automata with transition graph, limits of finite automata, converting between grammar and automaton."),
          simulations: ["endliche-automaten", "grammatiken"],
        },
        {
          code: "GK7",
          title: L("Grundkurs LB 7: Informatisches Projekt (10 Ustd.)", "Basic course LA 7: computing project (10 lessons)"),
          summary: L("Projektarbeit mit klassischem oder agilem Ansatz.", "Project work with a classical or agile approach."),
          method: true,
        },
        {
          code: "GK8",
          title: L("Grundkurs LB 8A/8B/8C (Wahl eines Lernbereichs): Künstliche Intelligenz, Softwareentwicklung, Prozessautomatisierung (je 8 Ustd.)", "Basic course LA 8A/8B/8C (one to choose): artificial intelligence, software development, process automation (8 lessons each)"),
          summary: L("KI-Grundlagen mit maschinellem Lernen (u. a. lineare Regression) und gesellschaftlichen Auswirkungen, Ansätze der Softwareentwicklung (Model-View-Controller), Prozessautomatisierung.", "Basics of AI with machine learning (including linear regression) and social effects, approaches to software development (model-view-controller), process automation."),
          simulations: ["lineare-regression", "mikrocontroller"],
        },
        {
          code: "LK1",
          title: L("Leistungskurs LB 1: Technische Informatik (18 Ustd.)", "Advanced course LA 1: technical computer science (18 lessons)"),
          summary: L("Theoretische Grundlagen digitaler Schaltungen, Simulation, Von-Neumann-Rechner, Entwicklungen der Rechnerarchitektur.", "Theoretical foundations of digital circuits, simulation, von Neumann computer, developments in computer architecture."),
          simulations: ["logikgatter", "addierer", "flipflop", "von-neumann-rechner"],
        },
        {
          code: "LK2",
          title: L("Leistungskurs LB 2: Datenstrukturen und Algorithmen (32 Ustd.)", "Advanced course LA 2: data structures and algorithms (32 lessons)"),
          summary: L("Strukturierte und dynamische Datenstrukturen, Unterprogramme, algorithmische Problemlösestrategien, Anwendungen wie Fraktale, Dijkstra und Sortieralgorithmen.", "Structured and dynamic data structures, subprograms, algorithmic problem-solving strategies, applications such as fractals, Dijkstra and sorting algorithms."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "merge-sort", "quicksort", "rekursion", "listen", "stapel-schlange", "binaerbaum", "dijkstra"],
        },
        {
          code: "LK3",
          title: L("Leistungskurs LB 3: Komplexität von Algorithmen und Berechenbarkeit (14 Ustd.)", "Advanced course LA 3: complexity of algorithms and computability (14 lessons)"),
          summary: L("Effizienz und Komplexität von Sortier- und Suchalgorithmen, Grenzen der Berechenbarkeit, Entscheidungsprobleme.", "Efficiency and complexity of sorting and search algorithms, limits of computability, decision problems."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "suchen", "laufzeit", "halteproblem"],
        },
        {
          code: "LK4",
          title: L("Leistungskurs LB 4: Programmierparadigmen (25 Ustd.)", "Advanced course LA 4: programming paradigms (25 lessons)"),
          summary: L("Programmierparadigmen und Klassifizierung von Programmiersprachen, objektorientierte Begriffe und Problemlösung.", "Programming paradigms and classification of programming languages, object-oriented concepts and problem solving."),
          simulations: ["objekte-klassen"],
        },
        {
          code: "LK5",
          title: L("Leistungskurs LB 5: Softwareentwicklung (15 Ustd.)", "Advanced course LA 5: software development (15 lessons)"),
          summary: L("Model-View-Controller, Ansätze der Softwareentwicklung, Versionsverwaltung, agile Methoden.", "Model-view-controller, approaches to software development, version control, agile methods."),
        },
        {
          code: "LK6",
          title: L("Leistungskurs LB 6: Sprachen und Automaten (18 Ustd.)", "Advanced course LA 6: languages and automata (18 lessons)"),
          summary: L("Formale Sprachen, Grammatiken, Klassifizierung von Automaten, Übertragung auf Syntax und Compiler.", "Formal languages, grammars, classification of automata, application to syntax and compilers."),
          simulations: ["endliche-automaten", "nea-dea", "grammatiken", "kellerautomat"],
        },
        {
          code: "LK7",
          title: L("Leistungskurs LB 7: Rechnernetze (20 Ustd.)", "Advanced course LA 7: computer networks (20 lessons)"),
          summary: L("Aufbau von Rechnernetzen, Simulation, Sicherheit, vernetzte Einplatinenrechner.", "Structure of computer networks, simulation, security, networked single-board computers."),
          simulations: ["routing", "netzwerk-adressen", "schichtenmodell", "mikrocontroller"],
        },
        {
          code: "LK8",
          title: L("Leistungskurs LB 8: Informationssicherheit (20 Ustd.)", "Advanced course LA 8: information security (20 lessons)"),
          summary: L("Symmetrische und asymmetrische Verfahren (DES, AES, RSA, ElGamal, XOR), Kryptoanalyse, Datensicherung.", "Symmetric and asymmetric methods (DES, AES, RSA, ElGamal, XOR), cryptanalysis, backup."),
          simulations: ["haeufigkeitsanalyse", "rsa", "diffie-hellman", "one-time-pad", "blockchiffre"],
        },
        {
          code: "LK9",
          title: L("Leistungskurs LB 9: Datenmanagement (35 Ustd.)", "Advanced course LA 9: data management (35 lessons)"),
          summary: L("Open Data und Big Data, Data Life Cycle, Datenquellen und Bias, Datenbankmodelle (relational, objektorientiert, hierarchisch), relationales Modell, Datenaustausch (XML, CSV, SQL-Dump).", "Open data and big data, data life cycle, data sources and bias, database models (relational, object-oriented, hierarchical), relational model, data exchange (XML, CSV, SQL dump)."),
          simulations: ["sql-abfragen", "er-modell", "klassifikation", "datenspuren"],
        },
        {
          code: "LK10",
          title: L("Leistungskurs LB 10: Künstliche Intelligenz (18 Ustd.)", "Advanced course LA 10: artificial intelligence (18 lessons)"),
          summary: L("Grundlagen der KI, Verfahren des maschinellen Lernens anwenden, gesellschaftliche Auswirkungen.", "Basics of AI, applying machine learning methods, social effects."),
          simulations: ["neuronales-netz", "k-means", "naechste-nachbarn", "klassifikation", "lineare-regression"],
        },
        {
          code: "LK11",
          title: L("Leistungskurs LB 11: Informatisches Projekt (15 Ustd.)", "Advanced course LA 11: computing project (15 lessons)"),
          summary: L("Projektmanagement und ein Projekt, das Inhalte der Lernbereiche verknüpft.", "Project management and a project linking contents of the learning areas."),
          method: true,
        },
        {
          code: "LK12",
          title: L("Leistungskurs LB 12A–12D (Wahl): Quanteninformatik, 3D-Modellierung, Prozessautomatisierung, Webtechnologien (je 10 Ustd.)", "Advanced course LA 12A–12D (choice): quantum computing, 3D modelling, process automation, web technologies (10 lessons each)"),
          summary: L("Wahlbereiche zur Vertiefung.", "Optional areas for deepening."),
          simulations: ["quantenbit", "html-css", "3d-modellierung"],
        },
      ],
    },
  ],
};
