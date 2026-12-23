import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Bayern (LehrplanPLUS).
 * Aufbereitung: docs/lehrplaene/bayern-gymnasium-informatik.json und bayern-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const bayernGymnasiumInformatik: StateCurriculum = {
  id: "bayern-gymnasium-informatik",
  subject: "informatik",
  slug: L("bayern-gymnasium", "bavaria-gymnasium"),
  state: L("Bayern", "Bavaria"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "LehrplanPLUS",
  grades: [
    {
      grade: 6,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Natur und Technik 6 enthält neben dem Schwerpunkt Biologie den Schwerpunkt Informatik (ca. 28 Std.). Nur dieser ist erfasst. Natur und Technik 5 enthält laut Datei keinen Informatik-Schwerpunkt.", "Natural science and technology 6 contains a computer science focus (about 28 h) besides biology. Only this is captured. Grade 5 has no computer science focus according to the file."),
      units: [
        {
          code: "NT6 2.1",
          title: L("Informationsdarstellung mit Grafik-, Text- und Multimediadokumenten (ca. 18 Std.)", "Representing information with graphics, text and multimedia documents (approx. 18 h)"),
          summary: L("Dokumente objektorientiert betrachten (Objekte, Attribute, Klassen, Objekt- und Klassendiagramme), Vektor- und Pixelgrafik vergleichen.", "Looking at documents in an object-oriented way (objects, attributes, classes, object and class diagrams), comparing vector and pixel graphics."),
          simulations: ["pixelgrafik", "objekte-klassen", "vektorgrafik"],
        },
        {
          code: "NT6 2.2",
          title: L("Projekt: Erstellen einer Multimediapräsentation (ca. 5 Std.)", "Project: creating a multimedia presentation (approx. 5 h)"),
          summary: L("Präsentation im vorgegebenen Zeitrahmen erstellen, Urheberrecht beachten.", "Creating a presentation within a given time, observing copyright."),
          method: true,
        },
        {
          code: "NT6 2.3",
          title: L("Hierarchische Informationsstrukturen – Dateisystem (ca. 5 Std.)", "Hierarchical information structures – file system (approx. 5 h)"),
          summary: L("Informationen hierarchisch ordnen (Baumdiagramme), Dateisystem mit Ordnern und Pfaden analysieren und nutzen.", "Arranging information hierarchically (tree diagrams), analysing and using a file system with folders and paths."),
          simulations: ["dateisystem"],
        },
      ],
    },
    {
      grade: 7,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Natur und Technik 7 enthält neben dem Schwerpunkt Physik den Schwerpunkt Informatik (ca. 28 Std.). Nur dieser ist erfasst.", "Natural science and technology 7 contains a computer science focus (about 28 h) besides physics. Only this is captured."),
      units: [
        {
          code: "NT7 2.1",
          title: L("Vernetzte Informationsstrukturen (ca. 8 Std.)", "Networked information structures (approx. 8 h)"),
          summary: L("Hypertextstrukturen modellieren und mit einem WYSIWYG-Editor erstellen, Informationen im Internet beschaffen und bewerten, Übermittlung von Dokumenten im Internet.", "Modelling hypertext structures and creating them with a WYSIWYG editor, finding and evaluating information on the internet, transmitting documents on the internet."),
          simulations: ["internet-weg", "html-css", "suchmaschine"],
        },
        {
          code: "NT7 2.2",
          title: L("Chancen und Risiken digitaler Kommunikation (ca. 5 Std.)", "Opportunities and risks of digital communication (approx. 5 h)"),
          summary: L("Digitale Kommunikation bewerten, Persönlichkeitsrechte schützen.", "Evaluating digital communication, protecting personality rights."),
          simulations: ["phishing", "datenspuren"],
        },
        {
          code: "NT7 2.3",
          title: L("Beschreibung von Abläufen durch Algorithmen (ca. 11 Std.)", "Describing processes with algorithms (approx. 11 h)"),
          summary: L("Abläufe analysieren und als Algorithmen beschreiben, mit algorithmischen Bausteinen in einer Programmierumgebung umsetzen.", "Analysing processes and describing them as algorithms, implementing them with algorithmic building blocks in a programming environment."),
          simulations: ["roboter-programmieren", "struktogramm"],
        },
        {
          code: "NT7 2.4",
          title: L("Projekt (ca. 4 Std.)", "Project (approx. 4 h)"),
          summary: L("Teamprojekt: Hypertextstruktur oder Algorithmen-Lösung in festem Zeitrahmen.", "Team project: a hypertext structure or an algorithmic solution within a fixed time."),
          method: true,
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Fachlehrplan „Informatik 9 (NTG)“: Informatik als Fach beginnt am naturwissenschaftlich-technologischen Gymnasium (NTG) in Jahrgangsstufe 9; für andere Ausbildungsrichtungen liegt in 9/10 kein Plan vor.", "Subject plan “Informatik 9 (NTG)”: computer science as a subject starts at the science and technology Gymnasium (NTG) in grade 9; no plan for other tracks is provided for grades 9/10."),
      units: [
        {
          code: "Inf9 1",
          title: L("Funktionen und Datenflüsse, Tabellenkalkulationsprogramm (ca. 14 Std.)", "Functions and data flows, spreadsheets (approx. 14 h)"),
          summary: L("Prozesse als Funktionen und Datenflussdiagramme modellieren, Verkettung von Funktionen, Umsetzung in einer Tabellenkalkulation (Formeln, relative und absolute Zellbezüge).", "Modelling processes as functions and data flow diagrams, chaining functions, implementing in a spreadsheet (formulas, relative and absolute cell references)."),
          simulations: ["tabellenkalkulation"],
        },
        {
          code: "Inf9 2",
          title: L("Grundlagen der Datenmodellierung und relationaler Datenbanksysteme (ca. 10 Std.)", "Fundamentals of data modelling and relational database systems (approx. 10 h)"),
          summary: L("Datenbestände objektorientiert modellieren, in Tabellenschemata überführen, einfache SQL-Abfragen.", "Modelling data collections in an object-oriented way, converting them to table schemas, simple SQL queries."),
          simulations: ["sql-abfragen", "er-modell", "datenbank-tabellen"],
        },
        {
          code: "Inf9 3",
          title: L("Grundlagen der objektorientierten Modellierung und Programmierung (ca. 26 Std.)", "Fundamentals of object-oriented modelling and programming (approx. 26 h)"),
          summary: L("Klassen, Attribute, Methoden, Zustandsänderung durch Wertzuweisung, Kontrollstrukturen und Algorithmen, Klassendiagramm, Vererbung.", "Classes, attributes, methods, state change by assignment, control structures and algorithms, class diagram, inheritance."),
          simulations: ["pseudocode-werkstatt", "objekte-klassen"],
        },
        {
          code: "Inf9 4",
          title: L("Datenschutz (ca. 6 Std.)", "Data protection (approx. 6 h)"),
          summary: L("Datenschutzgesetze (Verbotsprinzip mit Erlaubnisvorbehalt, Rechte von Betroffenen), verantwortungsvolle Internetnutzung, Chancen und Risiken von Data-Mining.", "Data protection laws (prohibition with permit reservation, rights of data subjects), responsible internet use, opportunities and risks of data mining."),
          simulations: ["datenspuren"],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Fachlehrplan „Informatik 10 (NTG)“. Ein Plan für Jahrgangsstufe 8 existiert nicht.", "Subject plan “Informatik 10 (NTG)”. No plan exists for grade 8."),
      units: [
        {
          code: "Inf10 1",
          title: L("Datenmodellierung und relationale Datenbanksysteme (ca. 17 Std.)", "Data modelling and relational database systems (approx. 17 h)"),
          summary: L("Datenbestände mit Klassen, Beziehungen und Kardinalitäten modellieren, relationales Modell, SQL-Abfragen, Redundanz und Anomalien, Chancen und Risiken verknüpfter Datenbestände.", "Modelling data collections with classes, relations and cardinalities, relational model, SQL queries, redundancy and anomalies, opportunities and risks of linked data collections."),
          simulations: ["sql-abfragen", "er-modell", "normalisierung", "datenspuren"],
        },
        {
          code: "Inf10 2",
          title: L("Objektorientierte Modellierung und Programmierung (ca. 27 Std.)", "Object-oriented modelling and programming (approx. 27 h)"),
          summary: L("Eindimensionale Datenstruktur (Array), Objektbeziehungen und Kommunikation, Referenzen, Verwaltung von Objekten, Polymorphismus.", "One-dimensional data structure (array), object relations and communication, references, managing objects, polymorphism."),
          simulations: ["listen", "objekte-klassen"],
        },
        {
          code: "Inf10 3",
          title: L("Projekt (ca. 12 Std.)", "Project (approx. 12 h)"),
          summary: L("Teamprojekt zu einer Datenbank oder einem objektorientierten Programm: planen, modellieren, implementieren, testen, dokumentieren.", "Team project on a database or an object-oriented program: planning, modelling, implementing, testing, documenting."),
          method: true,
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Zwei Wege in 11: „Informatik 11 (NTG)“ (Lernbereiche 1–5) und „spät beginnende Informatik 11“ für HG, SG, MuG, SWG (Lernbereiche 1–4: Algorithmik statt Graphen, kürzer). Stunden: NTG 10+11+10+16+7; spät beginnend 22+11+9+12. Die Codes tragen die Nummern der Pläne; „1s“ ist der Algorithmik-Lernbereich des spät beginnenden Wegs.", "Two paths in 11: “Informatik 11 (NTG)” (areas 1–5) and “late-starting Informatik 11” for HG, SG, MuG, SWG (areas 1–4: algorithmics instead of graphs, shorter). Hours: NTG 10+11+10+16+7; late start 22+11+9+12. Codes carry the plan numbers; “1s” is the algorithmics area of the late-start path."),
      units: [
        {
          code: "Inf11 1",
          title: L("Graphen (ca. 10 Std.)", "Graphs (approx. 10 h)"),
          summary: L("Vernetzte Strukturen als Graphen modellieren, Adjazenzmatrix, Breitensuche und Dijkstra-Algorithmus (nur NTG).", "Modelling networked structures as graphs, adjacency matrix, breadth-first search and Dijkstra’s algorithm (NTG only)."),
          simulations: ["graphen", "dijkstra"],
        },
        {
          code: "Inf11 1s",
          title: L("Algorithmik (nur spät beginnende Informatik) (ca. 22 Std.)", "Algorithmics (late-starting computer science only) (approx. 22 h)"),
          summary: L("Variablen, Datentypen, Kontrollstrukturen und Funktionen, lineare Datenstruktur (Liste oder Feld), Algorithmen mit Alltagsrelevanz (Sortieren, Kompression, kürzeste Wege), Testen.", "Variables, data types, control structures and functions, linear data structure (list or array), algorithms with everyday relevance (sorting, compression, shortest paths), testing."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "pseudocode-werkstatt", "listen", "dijkstra", "huffman"],
        },
        {
          code: "Inf11 2",
          title: L("Codierung und Verschlüsselung (ca. 11 Std.)", "Coding and encryption (approx. 11 h)"),
          summary: L("Codierung von Information (Strichcode, QR-Code, RGB), Binär- und Hexadezimalsystem, symmetrische (Caesar, Vigenère) und asymmetrische Verschlüsselung, Brute-Force-Angriffe, digitale Signatur und Zertifikate.", "Coding of information (barcode, QR code, RGB), binary and hexadecimal systems, symmetric (Caesar, Vigenère) and asymmetric encryption, brute-force attacks, digital signature and certificates."),
          simulations: ["binaerzahlen", "pixelgrafik", "caesar", "asymmetrische-verschluesselung", "vigenere", "haeufigkeitsanalyse", "hashwert-signatur", "pruefziffern"],
        },
        {
          code: "Inf11 3",
          title: L("Kommunikation in Netzwerken, Internet (ca. 10 Std.)", "Communication in networks, the internet (approx. 10 h)"),
          summary: L("Aufbau des Internets (Client, Server, Router; MAC- und IP-Adresse, DNS, Port), Schichtenmodell, Client-Server-Zusammenspiel, Chancen und Risiken; bei spät beginnender Informatik ca. 9 Std., ohne eigenen Client.", "Structure of the internet (client, server, router; MAC and IP address, DNS, port), layer model, client-server interplay, opportunities and risks; for late-starting computer science about 9 h, without implementing a client."),
          simulations: ["internet-weg", "routing", "netzwerk-adressen", "schichtenmodell"],
        },
        {
          code: "Inf11 4",
          title: L("Künstliche Intelligenz (ca. 16 Std.)", "Artificial intelligence (approx. 16 h)"),
          summary: L("Begriff KI, maschinelles Lernen mit k-nächste-Nachbarn oder Entscheidungsbaum, Trainings- und Testdaten, Perzeptron und künstliches neuronales Netz, gesellschaftliche Bewertung; spät beginnend ca. 12 Std.", "The notion of AI, machine learning with k-nearest neighbours or a decision tree, training and test data, perceptron and artificial neural network, social evaluation; late-starting course about 12 h."),
          simulations: ["entscheidungsbaum", "naechste-nachbarn", "kuenstliches-neuron", "neuronales-netz", "klassifikation"],
        },
        {
          code: "Inf11 5",
          title: L("Vertiefung (nur NTG) (ca. 7 Std.)", "Deepening (NTG only) (approx. 7 h)"),
          summary: L("Weiterführende Problemstellung zu einem der Lernbereiche 1–4, ggf. als Projekt.", "A further problem on one of areas 1–4, possibly as a project."),
          method: true,
        },
      ],
    },
    {
      grade: 12,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Zwei Niveaus: grundlegend (3-stündig) und erhöht (5-stündig); die Stundenzahl steht in der Überschrift für das grundlegende Niveau, abweichende Angaben für erhöht im Text. Die beiden Pläne sind hier zusammengeführt (Nummerierung: erhöhter Plan; im grundlegenden Plan ist Informationssicherheit Nr. 5 und Softwareentwicklung Nr. 6).", "Two levels: basic (3 lessons a week) and advanced (5 lessons); the hours in the heading are for the basic level, deviations for advanced are in the text. The two plans are merged here (numbering: advanced plan; in the basic plan information security is no. 5 and software development no. 6)."),
      units: [
        {
          code: "Inf12 1",
          title: L("Rekursion (ca. 8 Std.)", "Recursion (approx. 8 h)"),
          summary: L("Rekursive Algorithmen analysieren und implementieren (z. B. ggT, selbstähnliche Figuren), Vergleich mit Iteration, Tiefensuche in Graphen.", "Analysing and implementing recursive algorithms (e.g. gcd, self-similar figures), comparison with iteration, depth-first search in graphs."),
          simulations: ["rekursion", "graphen"],
        },
        {
          code: "Inf12 2",
          title: L("Listen (ca. 21 Std.)", "Lists (approx. 21 h)"),
          summary: L("Einfach verkettete Listen modellieren und implementieren (Einfügen, Löschen), Sequenzdiagramme, flexible Verwendung der Liste.", "Modelling and implementing singly linked lists (insert, delete), sequence diagrams, flexible use of lists."),
          simulations: ["listen"],
        },
        {
          code: "Inf12 3",
          title: L("Bäume bzw. Binärbäume (ca. 14 Std.)", "Trees and binary trees (approx. 14 h)"),
          summary: L("Geordnete Binärbäume modellieren, rekursive Algorithmen (Traversierung, Suche), Vergleich mit Listen bei der Zahl der Schlüsselvergleiche; erhöht (16 Std., „Bäume“) auch allgemeine Bäume.", "Modelling ordered binary trees, recursive algorithms (traversal, search), comparison with lists by the number of key comparisons; advanced level (16 h, “trees”) also general trees."),
          simulations: ["suchen", "binaerbaum"],
        },
        {
          code: "Inf12 4",
          title: L("Funktionsweise eines Rechners (nur erhöht) (ca. 26 Std.)", "How a computer works (advanced level only) (approx. 26 h)"),
          summary: L("Komponenten und von-Neumann-Architektur, Zahlendarstellung (ganze Zahlen), logische Funktionen mit Transistorschaltungen, disjunktive Normalform, NAND-Universalität, Registermaschine und Assembler.", "Components and von Neumann architecture, number representation (integers), logic functions with transistor circuits, disjunctive normal form, NAND universality, register machine and assembly language."),
          simulations: ["logikgatter", "von-neumann-rechner", "aussagenlogik", "binaer-rechnen", "computer-aufbau"],
        },
        {
          code: "Inf12 5",
          title: L("Betriebssysteme, Prozesse und Nebenläufigkeit (grundlegend: Nebenläufige Prozesse) (ca. 23 Std.)", "Operating systems, processes and concurrency (basic level: concurrent processes) (approx. 23 h)"),
          summary: L("Aufgaben und Aufbau von Betriebssystemen, Scheduling-Strategien (nur erhöht), Betriebsmittelzuteilungsgraph, Threads, Synchronisation mit Monitor (erhöht auch Semaphor); grundlegend nur nebenläufige Prozesse (ca. 9 Std.).", "Tasks and structure of operating systems, scheduling strategies (advanced only), resource allocation graph, threads, synchronisation with monitor (advanced also semaphore); basic level only concurrent processes (about 9 h)."),
          simulations: ["synchronisation", "scheduling"],
        },
        {
          code: "Inf12 6",
          title: L("Informationssicherheit (ca. 6 Std.)", "Information security (approx. 6 h)"),
          summary: L("Informatiksysteme analysieren, Gefährdungen und Angriffsszenarien, Schutzmaßnahmen, verschiedene Perspektiven auf Sicherheitsfragen.", "Analysing computer systems, threats and attack scenarios, protective measures, different perspectives on security questions."),
          simulations: ["phishing", "passwoerter"],
        },
        {
          code: "Inf12 7",
          title: L("Praktische Softwareentwicklung, Projekt (ca. 26 Std.)", "Practical software development, project (approx. 26 h)"),
          summary: L("Programmbibliotheken, grafische Oberflächen, Model-View-Controller, Testverfahren, Wasserfall- und agiles Vorgehen, Softwareprojekt; erhöht (ca. 40 Std.) zusätzlich Softwarequalität, Ergonomie und Entwurfsmuster.", "Program libraries, graphical interfaces, model-view-controller, testing methods, waterfall and agile approaches, software project; advanced level (about 40 h) additionally software quality, ergonomics and design patterns."),
          method: true,
        },
      ],
    },
    {
      grade: 13,
      sourceUrl: "https://www.lehrplanplus.bayern.de",
      note: L("Zwei Niveaus (grundlegend / erhöht); Stunden in der Überschrift für grundlegend, erhöht im Text. Codes: Nummern sind eigene Zusammenführung (im Plan hat grundlegend vier Lernbereiche: Formale Sprachen und Automaten, Funktionsweise eines Rechners, Grenzen der Berechenbarkeit, KI; erhöht vier: Internet der Dinge, KI, Formale Sprachen und Automaten, Algorithmen/Komplexität/Berechenbarkeit).", "Two levels (basic / advanced); hours in the heading for basic, advanced in the text. Codes: numbers are our own merge (in the plan the basic level has four areas: formal languages and automata, how a computer works, limits of computability, AI; advanced has four: internet of things, AI, formal languages and automata, algorithms/complexity/computability)."),
      units: [
        {
          code: "Inf13 1",
          title: L("Formale Sprachen und Automaten (ca. 16 Std.)", "Formal languages and automata (approx. 16 h)"),
          summary: L("Formale Sprachen im Alltag, Grammatiken, endliche Automaten entwerfen und implementieren, Grenzen regulärer Sprachen; erhöht (ca. 24 Std.) zusätzlich Nichtdeterminismus und Turingmaschine.", "Formal languages in everyday life, grammars, designing and implementing finite automata, limits of regular languages; advanced level (about 24 h) additionally nondeterminism and Turing machines."),
          simulations: ["endliche-automaten", "turingmaschine", "nea-dea", "grammatiken"],
        },
        {
          code: "Inf13 2",
          title: L("Funktionsweise eines Rechners (nur grundlegend in 13) (ca. 16 Std.)", "How a computer works (basic level in grade 13 only) (approx. 16 h)"),
          summary: L("Komponenten und von-Neumann-Architektur, Registermaschine, Assemblerprogramme mit einer Simulation.", "Components and von Neumann architecture, register machine, assembly programs with a simulation."),
          simulations: ["von-neumann-rechner"],
        },
        {
          code: "Inf13 3",
          title: L("Grenzen der Berechenbarkeit (grundlegend) bzw. Algorithmen, Komplexität und Berechenbarkeit (erhöht) (ca. 13 Std.)", "Limits of computability (basic) and algorithms, complexity and computability (advanced) (approx. 13 h)"),
          summary: L("Laufzeitaufwand durch Messen und Zählen, Sicherheitsrelevanz (Passwort-Brute-Force), Halteproblem; erhöht (ca. 32 Std.) zusätzlich Turing-Berechenbarkeit, Landau-Notation, Entwurfsstrategien, Komplexitätsklassen P und NP.", "Runtime cost by measuring and counting, security relevance (password brute force), halting problem; advanced level (about 32 h) additionally Turing computability, Landau notation, design strategies, complexity classes P and NP."),
          simulations: ["merge-sort", "quicksort", "laufzeit", "turingmaschine", "halteproblem", "handlungsreisender", "passwoerter"],
        },
        {
          code: "Inf13 4",
          title: L("Künstliche Intelligenz (ca. 18 Std.)", "Artificial intelligence (approx. 18 h)"),
          summary: L("Künstliche neuronale Netze (Forward Propagation, Einfluss von Trainingsdaten und Hyperparametern), k-Means als unüberwachtes Lernen, Lernarten, Bewertung von Einsatzfeldern; erhöht (ca. 34 Std.) zusätzlich Wissensbasen und Inferenz sowie Anwendung eines Lernverfahrens.", "Artificial neural networks (forward propagation, influence of training data and hyperparameters), k-means as unsupervised learning, types of learning, evaluating fields of use; advanced level (about 34 h) additionally knowledge bases and inference and applying a learning method."),
          simulations: ["neuronales-netz", "k-means", "wissensbasis"],
        },
        {
          code: "Inf13 5",
          title: L("Internet der Dinge (nur erhöht) (ca. 15 Std.)", "Internet of Things (advanced level only) (approx. 15 h)"),
          summary: L("IoT-Systeme, Anwendungen mit Physical-Computing-Plattform, Client-Server im lokalen Netz und einfaches IoT-System, Sicherheit sowie Chancen und Risiken.", "IoT systems, applications with a physical computing platform, client-server in a local network and a simple IoT system, security as well as opportunities and risks."),
          simulations: ["mikrocontroller"],
        },
      ],
    },
  ],
};
