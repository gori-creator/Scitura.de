import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Hamburg (Bildungsplan).
 * Aufbereitung: docs/lehrplaene/hamburg-gymnasium-informatik.json und hamburg-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const hamburgGymnasiumInformatik: StateCurriculum = {
  id: "hamburg-gymnasium-informatik",
  subject: "informatik",
  slug: L('hamburg-gymnasium', 'hamburg-gymnasium'),
  state: L("Hamburg", "Hamburg"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Bildungsplan",
  grades: [
    {
      grade: 7,
      toGrade: 10,
      sourceUrl: "https://www.hamburg.de/bildungsplaene",
      note: L("Im Plan sind die Module für die Jahrgangsstufen 7–10 ohne genaue Zuordnung zu einzelnen Jahrgängen angegeben (Hinweise nur für Teilmodule: blockbasierte Programmierung eher 7/8, textbasierte eher 9/10, MVS in Jahrgang 10). Die Codes M1–M5, MVS und W1–W8 sind die Modulnummern des Plans. Pflichtmodule M1–M5, Wahlpflichtmodule W1–W8.", "The plan lists the modules for grades 7–10 without assigning them to single grades (hints only for some modules: block-based programming rather 7/8, text-based rather 9/10, MVS in grade 10). Codes M1–M5, MVS and W1–W8 are the module numbers of the plan. Compulsory modules M1–M5, elective modules W1–W8."),
      units: [
        {
          code: "M1",
          title: L("Blockbasierte Programmierung", "Block-based programming"),
          summary: L("Pflichtmodul (Softwareentwicklung): elementare algorithmische Strukturen, Variablen und Datentypen, Schleifen, Verzweigungen sowie Wahrheitswerte und logische Operatoren in einer blockbasierten Umgebung; optional Funktionen und Projekte mit Mikrocontrollern.", "Compulsory module (software development): elementary algorithmic structures, variables and data types, loops, branches, truth values and logical operators in a block-based environment; optionally functions and microcontroller projects."),
          simulations: ["roboter-programmieren", "aussagenlogik"],
        },
        {
          code: "M2",
          title: L("Kommunikation und Rechnernetze", "Communication and computer networks"),
          summary: L("Pflichtmodul (Sicherheit in verteilten Systemen): Sender-Empfänger-Modell, Protokolle und Datenpakete, LAN und WLAN, Adressierung, Ping, Router, Gateway und Subnetz; komplexe Netze mit Client-Server-Prinzip, DNS, Cloud und IPv6.", "Compulsory module (security in distributed systems): sender-receiver model, protocols and data packets, LAN and WLAN, addressing, ping, router, gateway and subnet; complex networks with the client-server principle, DNS, cloud and IPv6."),
          simulations: ["internet-weg", "routing", "netzwerk-adressen", "schichtenmodell"],
        },
        {
          code: "M3",
          title: L("Textbasierte Programmierung", "Text-based programming"),
          summary: L("Pflichtmodul (Softwareentwicklung): Algorithmen beschreiben und formalisieren (Struktogramm, Programmablaufplan) und in einer textbasierten Sprache wie Python umsetzen; Variablen, Datentypen, Funktionen, Boolesche Ausdrücke, Testen; optional Listen, Dictionaries, Arrays.", "Compulsory module (software development): describing and formalising algorithms (structure diagrams, flowcharts) and implementing them in a text-based language such as Python; variables, data types, functions, Boolean expressions, testing; optionally lists, dictionaries, arrays."),
          simulations: ["pseudocode-werkstatt", "listen", "struktogramm"],
        },
        {
          code: "M4",
          title: L("Datenbanken und Datenschutz, Teil 1", "Databases and data protection, part 1"),
          summary: L("Pflichtmodul (Datenkompetenz): Datenschutz als Freiheitsschutz mit den elementaren Prinzipien, Rechte von Betroffenen; einfache Abfragen und Änderungen an einer vorgegebenen Datenbank und Reflexion der gesellschaftlichen Folgen.", "Compulsory module (data literacy): data protection as protection of freedom with its basic principles, rights of data subjects; simple queries and changes on a given database and reflection on the social consequences."),
          simulations: ["sql-abfragen", "datenspuren", "datenbank-tabellen"],
        },
        {
          code: "M5",
          title: L("Künstliche Intelligenz und Maschinelles Lernen", "Artificial intelligence and machine learning"),
          summary: L("Pflichtmodul (Datenkompetenz): Neuronen und neuronale Netze, überwachtes und unüberwachtes Lernen, Modelle trainieren und trainierte Modelle anwenden; Möglichkeiten, Grenzen, ethische Fragen, Bias und Missbrauch von KI.", "Compulsory module (data literacy): neurons and neural networks, supervised and unsupervised learning, training models and applying trained models; possibilities, limits, ethical questions, bias and misuse of AI."),
          simulations: ["kuenstliches-neuron", "neuronales-netz", "k-means", "klassifikation"],
        },
        {
          code: "MVS",
          title: L("Datenbanken und Datenschutz, Teil 2 (Jahrgangsstufe 10)", "Databases and data protection, part 2 (grade 10)"),
          summary: L("Vertiefungsmodul für Jahrgang 10, nötig als Voraussetzung für Informatik als Abiturfach: SQL-Abfragen (SELECT, WHERE, AND/OR, Join, Funktionen), Datenbanken modellieren (ER-Modell, Schlüssel, Kardinalitäten) und implementieren, Qualitätskriterien (Redundanz, Anomalien), Schutzziele des Datenschutzes.", "Deepening module for grade 10, a prerequisite for choosing computer science as an Abitur subject: SQL queries (SELECT, WHERE, AND/OR, join, functions), modelling databases (ER model, keys, cardinalities) and implementing them, quality criteria (redundancy, anomalies), protection goals of data protection."),
          simulations: ["sql-abfragen", "er-modell", "normalisierung", "datenspuren"],
        },
        {
          code: "W1",
          title: L("Hardwareprogrammierung / Mikrocontroller (Wahlpflicht)", "Hardware programming / microcontrollers (elective)"),
          summary: L("Aufbau von Mikroprozessorboards, analoges und digitales Ein-/Ausgeben, Sensoren und Aktoren steuern; einfache bis komplexere Hardwareprojekte mit blockbasierter oder textueller Programmierung.", "Structure of microprocessor boards, analogue and digital input/output, controlling sensors and actuators; simple to more complex hardware projects with block-based or text-based programming."),
          simulations: ["mikrocontroller"],
        },
        {
          code: "W2",
          title: L("Codierung und Kryptologie (Wahlpflicht)", "Coding and cryptology (elective)"),
          summary: L("Codierungen wie Morsecode, ASCII, QR-Code und Barcode, Binärsystem und Umrechnung Dezimal–Binär, Steganografie, klassische mono- und polyalphabetische Verschlüsselung, Häufigkeitsanalyse und Kasiski-Test.", "Codings such as Morse code, ASCII, QR code and barcodes, binary system and decimal–binary conversion, steganography, classical mono- and polyalphabetic encryption, frequency analysis and the Kasiski test."),
          simulations: ["binaerzahlen", "caesar", "vigenere", "haeufigkeitsanalyse", "zeichencodierung", "pruefziffern", "steganografie"],
        },
        {
          code: "W3",
          title: L("Darstellung von Daten und Informationen im Internet (Wahlpflicht)", "Presenting data and information on the internet (elective)"),
          summary: L("Trennung von Inhalt und Formatierung, HTML-Grundlagen und CSS, Hyperlinks und Pfade, Webdesign, Barrierefreiheit und Urheberrecht.", "Separating content and formatting, HTML basics and CSS, hyperlinks and paths, web design, accessibility and copyright."),
          simulations: ["html-css"],
        },
        {
          code: "W4",
          title: L("3D-Modellierung (Wahlpflicht)", "3D modelling (elective)"),
          summary: L("Maßstab und Perspektive in 2D und 3D, einfache Formen erzeugen, kombinieren und manipulieren; Pixel und Polygon als Darstellungsmittel.", "Scale and perspective in 2D and 3D, creating, combining and manipulating simple shapes; pixels and polygons as means of representation."),
          simulations: ["vektorgrafik", "3d-modellierung"],
        },
        {
          code: "W5",
          title: L("Digitale Fertigung (Wahlpflicht)", "Digital fabrication (elective)"),
          summary: L("Digitale Modelle erstellen und in Dateiformate überführen; optional 3D-Druck mit Slicing, Plotten und Lasern.", "Creating digital models and converting them to file formats; optionally 3D printing with slicing, plotting and laser cutting."),
          simulations: ["3d-modellierung"],
        },
        {
          code: "W6",
          title: L("Robotik (Wahlpflicht)", "Robotics (elective)"),
          summary: L("Roboter im Alltag, Sensoren und Aktoren, eigenen Roboter aufbauen und programmieren, Programme testen und optimieren; Möglichkeiten und Grenzen von Robotern.", "Robots in everyday life, sensors and actuators, building and programming your own robot, testing and optimising programs; possibilities and limits of robots."),
          simulations: ["mikrocontroller"],
        },
        {
          code: "W7",
          title: L("Codierung, Bearbeitung und Kompression von Bildern und Grafiken (Wahlpflicht)", "Coding, editing and compression of images and graphics (elective)"),
          summary: L("Pixelgrafiken (z. B. PBM/PPM), Auflösung, additive Farbmischung, Rasterisierung und Antialiasing, Vektorgrafiken (SVG); verlustfreie Kompression wie Lauflängencodierung und verlustbehaftete Verfahren.", "Pixel graphics (e.g. PBM/PPM), resolution, additive colour mixing, rasterisation and antialiasing, vector graphics (SVG); lossless compression such as run-length coding and lossy methods."),
          simulations: ["pixelgrafik", "lauflaengencodierung", "vektorgrafik"],
        },
        {
          code: "W8",
          title: L("Zustandsorientierte Modellierung/Programmierung (Wahlpflicht)", "State-oriented modelling/programming (elective)"),
          summary: L("Endliche Automaten mit Zuständen, Zustandsübergängen, Ein- und Ausgabe; Alltagsautomaten modellieren und mit Automaten programmieren.", "Finite automata with states, transitions, input and output; modelling everyday machines and programming with automata."),
          simulations: ["endliche-automaten", "automat-mit-ausgabe"],
        },
      ],
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.hamburg.de/bildungsplaene",
      note: L("Studienstufe (Jahrgänge 11–12, wie in der Chemie-Datei des Landes). Verbindlich sind Themenfeld 1 (S1, möglichst im 1. Semester) und Themenfeld 2 (S2.1 und S2.2, im 2. Semester) sowie ein Modul aus Themenfeld 3 (möglichst im 3. Semester); der Rest der Zeit ist frei. Kursiv gesetzte Inhalte des Plans (hier als „erhöhtes Niveau“ genannt) gelten nur für das erhöhte Anforderungsniveau. Die Codes sind eigene Kürzel nach den Modulnummern des Plans.", "Upper secondary (grades 11–12, as in the state’s chemistry file). Topic field 1 (S1, preferably in semester 1) and topic field 2 (S2.1 and S2.2, in semester 2) are mandatory, plus one module of topic field 3 (preferably in semester 3); the rest of the time is free. Content in italics in the plan (called “higher level” here) applies only to the higher level of difficulty. The codes are own abbreviations after the module numbers of the plan."),
      units: [
        {
          code: "I1",
          title: L("Anwendungsorientierung (Projekt, jedes Halbjahr)", "Application orientation (project, every half-year)"),
          summary: L("In jedem Halbjahr wird möglichst ein Anwendungskontext gewählt: Exploration, Analyse von Einsatzmöglichkeiten, Anwendungsfälle, Anforderungsbeschreibung, Implementierung eines eigenen Prototyps und Diskussion der Auswirkungen; verbindlich für alle Module.", "In each half-year one application context is chosen if possible: exploration, analysing possible uses, use cases, requirements, implementing a prototype and discussing the effects; mandatory for all modules."),
          method: true,
        },
        {
          code: "S1",
          title: L("Objektorientierte Modellierung und Implementierung (Themenfeld 1)", "Object-oriented modelling and implementation (topic field 1)"),
          summary: L("Klassendiagramme (Klassen, Attribute, Methoden, Sichtbarkeit; Assoziation, Vererbung), Datentypen und Operationen (Zahlen, Wahrheitswerte, Text, Listen), Kontrollstrukturen, Gültigkeitsbereich, Verfahren wie Rekursion sowie Sortieren und Suchen, Kriterien guten Klassenentwurfs (Kopplung, Kohäsion), Tests und Fehlermeldungen, Bibliotheken; erhöhtes Niveau: Klassenhierarchie, Polymorphie, abstrakte Klassen, grafische Oberflächen mit Ereignissen, Aggregation, Komposition.", "Class diagrams (classes, attributes, methods, visibility; association, inheritance), data types and operations (numbers, Booleans, text, lists), control structures, scope, techniques such as recursion as well as sorting and searching, criteria for good class design (coupling, cohesion), tests and error messages, libraries; higher level: class hierarchy, polymorphism, abstract classes, graphical interfaces with events, aggregation, composition."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "suchen", "rekursion", "objekte-klassen"],
        },
        {
          code: "S2.1",
          title: L("Verteilte Systeme (Themenfeld 2)", "Distributed systems (topic field 2)"),
          summary: L("Schichtenmodell (TCP/IP), Datenfluss, Protokolle, Sequenzdiagramme, Netztopologien, Client-Server- und Peer-to-Peer-Prinzip, Aufbau von Internet, LAN und WLAN, Router und Switch, Fehlersuche, Sicherheit im Netz (Man-in-the-Middle, Phishing, Firewall, VPN), Datenschutzgesetz; erhöhtes Niveau: Routing mit Routing-Tabellen, Protokolle mit RFC-Auszügen.", "Layer model (TCP/IP), data flow, protocols, sequence diagrams, network topologies, client-server and peer-to-peer principle, structure of internet, LAN and WLAN, router and switch, troubleshooting, network security (man-in-the-middle, phishing, firewall, VPN), data protection law; higher level: routing with routing tables, protocols with RFC excerpts."),
          simulations: ["internet-weg", "routing", "netzwerk-adressen", "schichtenmodell", "phishing"],
        },
        {
          code: "S2.2",
          title: L("Sichere Kommunikation (Themenfeld 2)", "Secure communication (topic field 2)"),
          summary: L("Symmetrische und asymmetrische Verschlüsselung, Kryptoanalyse (mono-/polyalphabetisch, Brute Force), Zertifikate und digitale Signatur (https), RSA mit kleinen Zahlen und Einwegfunktion, Kerckhoffs-Prinzip, Vertraulichkeit, Integrität, Authentizität, Implementierung eines Verfahrens; erhöhtes Niveau: Diffie-Hellman, funktionale Implementierung, Primzahlerzeugung, Zeitkomplexität der Faktorisierung.", "Symmetric and asymmetric encryption, cryptanalysis (mono-/polyalphabetic, brute force), certificates and digital signatures (https), RSA with small numbers and one-way functions, Kerckhoffs’s principle, confidentiality, integrity, authenticity, implementing a method; higher level: Diffie-Hellman, functional implementation, prime generation, time complexity of factoring."),
          simulations: ["caesar", "asymmetrische-verschluesselung", "vigenere", "haeufigkeitsanalyse", "hashwert-signatur", "rsa", "diffie-hellman", "https-hybrid"],
        },
        {
          code: "S3.1",
          title: L("Intelligente Suchverfahren (Themenfeld 3, Wahlmodul)", "Intelligent search methods (topic field 3, elective module)"),
          summary: L("Teile und herrsche, Iteration, Suchraum als Graph, Tiefen- und Breitensuche, Backtracking, Heuristiken, Greedy-Algorithmen (Dijkstra, Prim, Kruskal), Datenstrukturen Liste und Baum, Rekursion und Endrekursion, O-Notation; erhöhtes Niveau: A*-Algorithmus, Grenzen der Berechenbarkeit, Zeitkomplexität.", "Divide and conquer, iteration, search space as a graph, depth-first and breadth-first search, backtracking, heuristics, greedy algorithms (Dijkstra, Prim, Kruskal), data structures list and tree, recursion and tail recursion, big-O notation; higher level: A* algorithm, limits of computability, time complexity."),
          simulations: ["rekursion", "laufzeit", "listen", "binaerbaum", "graphen", "dijkstra"],
        },
        {
          code: "S3.2",
          title: L("Mensch-Maschine-Kommunikation (Themenfeld 3, Wahlmodul)", "Human–machine communication (topic field 3, elective module)"),
          summary: L("Deterministischer endlicher Automat und seine Implementierung, Syntaxdiagramme und Produktionen, Grammatiken, reguläre, kontextfreie und kontextsensitive Sprachen, Vergleich natürlicher und formaler Sprachen, Mehrdeutigkeiten, Grenzen maschineller Sprachverarbeitung; erhöhtes Niveau: funktionale Modellierung, Akzeptor für eine Grammatik.", "Deterministic finite automaton and its implementation, syntax diagrams and productions, grammars, regular, context-free and context-sensitive languages, comparing natural and formal languages, ambiguities, limits of machine language processing; higher level: functional modelling, acceptor for a grammar."),
          simulations: ["endliche-automaten", "grammatiken"],
        },
        {
          code: "S3.3",
          title: L("Künstliche Intelligenz und maschinelles Lernen (Themenfeld 3, Wahlmodul)", "Artificial intelligence and machine learning (topic field 3, elective module)"),
          summary: L("Überwachtes, unüberwachtes und Verstärkungslernen, Aktivierungsfunktionen, künstliche neuronale Netze (Trainieren, Testen, Gewichte variieren), Reflexion des Einsatzes, ethische Fragen (Diskriminierung durch Algorithmen); erhöhtes Niveau: Modellierung und Implementierung eines einschichtigen Netzes, Vergleich von Aktivierungsfunktionen.", "Supervised, unsupervised and reinforcement learning, activation functions, artificial neural networks (training, testing, varying weights), reflecting on use, ethical questions (discrimination by algorithms); higher level: modelling and implementing a single-layer network, comparing activation functions."),
          simulations: ["kuenstliches-neuron", "neuronales-netz", "klassifikation"],
        },
        {
          code: "S3.4",
          title: L("Simulation (Themenfeld 3, Wahlmodul)", "Simulation (topic field 3, elective module)"),
          summary: L("Modellierung dynamischer Systeme mit Wirkungs- und Flussdiagrammen, kontinuierliche und diskrete Vorgänge, quantitative Zusammenhänge, Implementierung mit System-Dynamics-Software, Modellierungszyklus, Rückkopplung, lineares, beschränktes und logistisches Wachstum, Aussagekraft von Simulationen, numerische Verfahren (Euler-Cauchy, Runge-Kutta); erhöhtes Niveau: zelluläre Automaten, prozessorientierte und ereignisorientierte Simulation.", "Modelling dynamic systems with influence and flow diagrams, continuous and discrete processes, quantitative relations, implementation with system-dynamics software, modelling cycle, feedback, linear, limited and logistic growth, validity of simulations, numerical methods (Euler–Cauchy, Runge–Kutta); higher level: cellular automata, process- and event-oriented simulation."),
          simulations: ["systemdynamik", "zellulaere-automaten"],
        },
      ],
    },
  ],
};
