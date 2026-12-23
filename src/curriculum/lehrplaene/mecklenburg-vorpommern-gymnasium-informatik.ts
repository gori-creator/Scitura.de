import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Mecklenburg-Vorpommern (Rahmenplan).
 * Aufbereitung: docs/lehrplaene/mecklenburg-vorpommern-gymnasium-informatik.json und mecklenburg-vorpommern-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const mecklenburgVorpommernGymnasiumInformatik: StateCurriculum = {
  id: "mecklenburg-vorpommern-gymnasium-informatik",
  subject: "informatik",
  slug: L('mecklenburg-vorpommern-gymnasium', 'mecklenburg-western-pomerania-gymnasium'),
  state: L("Mecklenburg-Vorpommern", "Mecklenburg-Western Pomerania"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Rahmenplan",
  grades: [
    {
      grade: 5,
      sourceUrl: "https://www.bildung-mv.de/",
      note: L("Jede Klasse hat ca. 30 Unterrichtsstunden; die Themen füllen etwa 80 % der Zeit, die Stundenzahlen sind Richtwerte. Codes = Klasse.Thema (eigene Nummern). Zusätzlich gelten die integrativen Arbeitsbereiche (Informatiksysteme zweckmäßig nutzen, Meilensteine der Informatik).", "Each grade has about 30 lessons; the topics fill about 80 % of the time, hours are guidelines. Codes = grade.topic (own numbering). The integrative areas (using computer systems efficiently, milestones of computer science) apply in addition."),
      units: [
        {
          code: "5.1",
          title: L("Programmieren? Kinderleicht! (ca. 8 Std.)", "Programming? Child’s play! (approx. 8 h)"),
          summary: L("Blockbasierte Programmierung: Sequenzen und Wiederholungen mit fester Anzahl, Algorithmusbegriff und Test auf Korrektheit, Parameterwerte verändern.", "Block-based programming: sequences and loops with a fixed number of repetitions, the notion of algorithm and testing for correctness, changing parameter values."),
          simulations: ["roboter-programmieren"],
        },
        {
          code: "5.2",
          title: L("Bilder und Grafiken gestalten (ca. 10 Std.)", "Creating images and graphics (approx. 10 h)"),
          summary: L("Raster- und Vektorgrafiken, Pixelzahl und Detailtreue, RGB-Codierung eines Pixels, Vergleich beider Modelle.", "Raster and vector graphics, pixel count and detail, RGB coding of a pixel, comparing the two models."),
          simulations: ["pixelgrafik", "vektorgrafik"],
        },
        {
          code: "5.3",
          title: L("Präsentationen mit Bildern gestalten (ca. 12 Std.)", "Creating presentations with images (approx. 12 h)"),
          summary: L("Bildrecherche mit Urheberrecht, Folien klar gestalten; vorwiegend Medienkompetenz.", "Image research with copyright, designing clear slides; mainly media literacy."),
        },
      ],
    },
    {
      grade: 6,
      sourceUrl: "https://www.bildung-mv.de/",
      note: L("Jede Klasse hat ca. 30 Unterrichtsstunden; die Themen füllen etwa 80 % der Zeit, die Stundenzahlen sind Richtwerte. Codes = Klasse.Thema (eigene Nummern). Zusätzlich gelten die integrativen Arbeitsbereiche (Informatiksysteme zweckmäßig nutzen, Meilensteine der Informatik).", "Each grade has about 30 lessons; the topics fill about 80 % of the time, hours are guidelines. Codes = grade.topic (own numbering). The integrative areas (using computer systems efficiently, milestones of computer science) apply in addition."),
      units: [
        {
          code: "6.1",
          title: L("Entscheidungen treffen und Spiele gestalten (ca. 10 Std.)", "Making decisions and designing games (approx. 10 h)"),
          summary: L("Variablen, EVAS-nahes Prinzip, Bedingungen mit Vergleichs- und logischen Operatoren, Verzweigungen, kopfgesteuerte Schleifen, Programme testen und Fehler suchen.", "Variables, the input-processing-output principle, conditions with comparison and logical operators, branches, pre-test loops, testing programs and finding errors."),
          simulations: ["roboter-programmieren", "aussagenlogik"],
        },
        {
          code: "6.2",
          title: L("In der vernetzten Welt kommunizieren (ca. 8 Std.)", "Communicating in the networked world (approx. 8 h)"),
          summary: L("E-Mail, Authentizität von Nachrichten, Zwei-Schichten-Modell des Internets, Client-Server-Struktur und Protokolle, Umgang mit personenbezogenen Daten.", "E-mail, authenticity of messages, two-layer model of the internet, client-server structure and protocols, handling personal data."),
          simulations: ["internet-weg", "datenspuren"],
        },
        {
          code: "6.3",
          title: L("Texte strukturieren und gestalten (ca. 12 Std.)", "Structuring and formatting texts (approx. 12 h)"),
          summary: L("Texte überarbeiten, formatieren, Formatvorlagen; vorwiegend Anwendungskompetenz.", "Revising and formatting texts, styles; mainly application skills."),
        },
      ],
    },
    {
      grade: 7,
      sourceUrl: "https://www.bildung-mv.de/",
      note: L("Jede Klasse hat ca. 30 Unterrichtsstunden; die Themen füllen etwa 80 % der Zeit, die Stundenzahlen sind Richtwerte. Codes = Klasse.Thema (eigene Nummern). Zusätzlich gelten die integrativen Arbeitsbereiche (Informatiksysteme zweckmäßig nutzen, Meilensteine der Informatik).", "Each grade has about 30 lessons; the topics fill about 80 % of the time, hours are guidelines. Codes = grade.topic (own numbering). The integrative areas (using computer systems efficiently, milestones of computer science) apply in addition."),
      units: [
        {
          code: "7.1",
          title: L("Spiele entwickeln und multimedial dokumentieren (ca. 10 Std.)", "Developing games and documenting them with multimedia (approx. 10 h)"),
          summary: L("Interaktives Spiel in einer blockbasierten Umgebung, geschachtelte Strukturen und zusammengesetzte Bedingungen, Datentypen, Grafiken, Dokumentation, Prinzip der Komprimierung (z. B. Lauflängencodierung).", "Interactive game in a block-based environment, nested structures and compound conditions, data types, graphics, documentation, principle of compression (e.g. run-length coding)."),
          simulations: ["roboter-programmieren", "lauflaengencodierung"],
        },
        {
          code: "7.2",
          title: L("Sicher kommunizieren (ca. 8 Std.)", "Communicating securely (approx. 8 h)"),
          summary: L("Klassische symmetrische Verschlüsselung (Klartext, Geheimtext, Schlüssel), verschlüsselte Kommunikation, sichere Kennwörter.", "Classical symmetric encryption (plaintext, ciphertext, key), encrypted communication, secure passwords."),
          simulations: ["caesar", "passwoerter"],
        },
        {
          code: "7.3",
          title: L("Daten erfassen und darstellen (ca. 12 Std.)", "Collecting and presenting data (approx. 12 h)"),
          summary: L("Tabellenkalkulation: Zellen und Adressen, Datentypen, Diagramme, Referenzprinzip, Formeln mit relativen Zellbezügen.", "Spreadsheets: cells and addresses, data types, charts, reference principle, formulas with relative cell references."),
          simulations: ["tabellenkalkulation"],
        },
      ],
    },
    {
      grade: 8,
      sourceUrl: "https://www.bildung-mv.de/",
      note: L("Jede Klasse hat ca. 30 Unterrichtsstunden; die Themen füllen etwa 80 % der Zeit, die Stundenzahlen sind Richtwerte. Codes = Klasse.Thema (eigene Nummern). Zusätzlich gelten die integrativen Arbeitsbereiche (Informatiksysteme zweckmäßig nutzen, Meilensteine der Informatik).", "Each grade has about 30 lessons; the topics fill about 80 % of the time, hours are guidelines. Codes = grade.topic (own numbering). The integrative areas (using computer systems efficiently, milestones of computer science) apply in addition."),
      units: [
        {
          code: "8.1",
          title: L("Sensorgesteuerte Anwendungen entwickeln (ca. 12 Std.)", "Developing sensor-controlled applications (approx. 12 h)"),
          summary: L("Sensorwerte abfragen, Analog-Digital-Wandlung, Spezifikation prüfen, Anwendung realisieren, dokumentieren und systematisch testen.", "Reading sensor values, analogue-to-digital conversion, checking a specification, implementing, documenting and systematically testing an application."),
          simulations: ["abtasten", "mikrocontroller"],
        },
        {
          code: "8.2",
          title: L("Daten automatisiert auswerten (ca. 10 Std.)", "Evaluating data automatically (approx. 10 h)"),
          summary: L("Tabellenkalkulation mit mehreren Datenreihen, Sortieren und Filtern, absolute und relative Bezüge, Funktionen und WENN, Prinzip des Sortierens (haptisch erkunden).", "Spreadsheets with several data series, sorting and filtering, absolute and relative references, functions and IF, the principle of sorting (explored hands-on)."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "tabellenkalkulation"],
        },
        {
          code: "8.3",
          title: L("Suchmaschinen verstehen (ca. 8 Std.)", "Understanding search engines (approx. 8 h)"),
          summary: L("Suchmaschine als Datenbanksystem mit Suchroboter, Indexer und Ranking-Algorithmus, Einflussfaktoren auf Suchergebnisse, Bewertung von Quellen.", "Search engine as a database system with crawler, indexer and ranking algorithm, factors influencing search results, evaluating sources."),
          simulations: ["suchmaschine"],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: "https://www.bildung-mv.de/",
      note: L("Jede Klasse hat ca. 30 Unterrichtsstunden; die Themen füllen etwa 80 % der Zeit, die Stundenzahlen sind Richtwerte. Codes = Klasse.Thema (eigene Nummern). Zusätzlich gelten die integrativen Arbeitsbereiche (Informatiksysteme zweckmäßig nutzen, Meilensteine der Informatik).", "Each grade has about 30 lessons; the topics fill about 80 % of the time, hours are guidelines. Codes = grade.topic (own numbering). The integrative areas (using computer systems efficiently, milestones of computer science) apply in addition."),
      units: [
        {
          code: "9.1",
          title: L("Sensorwerte erfassen und auswerten (ca. 10 Std.)", "Recording and evaluating sensor values (approx. 10 h)"),
          summary: L("Mikrocontroller blockbasiert programmieren, Messwerte, Datentyp Liste, Funktionen, EVAS-Prinzip (Eingabe, Verarbeitung, Ausgabe, Speicherung).", "Programming a microcontroller block-based, measured values, the list data type, functions, the IPOS principle (input, processing, output, storage)."),
          simulations: ["listen", "computer-aufbau", "mikrocontroller"],
        },
        {
          code: "9.2",
          title: L("Publikationen und Präsentationen gestalten (ca. 10 Std.)", "Creating publications and presentations (approx. 10 h)"),
          summary: L("Formatvorlagen, Verzeichnisse, Quellen, Trennung von Inhalt und Design; vorwiegend Anwendungskompetenz.", "Styles, tables of contents, sources, separation of content and design; mainly application skills."),
        },
        {
          code: "9.3",
          title: L("Prinzipien der Datenübertragung verstehen (ca. 10 Std.)", "Understanding principles of data transmission (approx. 10 h)"),
          summary: L("Adressierung, Namensauflösung, Datenpakete, Protokolle, Routing, asymmetrische Verschlüsselung; Codierung (ASCII, Unicode), einfache Prüfsummen, Übertragungsgeschwindigkeit in Bit und Byte, Metadaten.", "Addressing, name resolution, data packets, protocols, routing, asymmetric encryption; coding (ASCII, Unicode), simple checksums, transmission speed in bits and bytes, metadata."),
          simulations: ["asymmetrische-verschluesselung", "internet-weg", "routing", "netzwerk-adressen", "zeichencodierung", "datenmengen", "paritaet-hamming"],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.bildung-mv.de/",
      note: L("Jede Klasse hat ca. 30 Unterrichtsstunden; die Themen füllen etwa 80 % der Zeit, die Stundenzahlen sind Richtwerte. Codes = Klasse.Thema (eigene Nummern). Zusätzlich gelten die integrativen Arbeitsbereiche (Informatiksysteme zweckmäßig nutzen, Meilensteine der Informatik).", "Each grade has about 30 lessons; the topics fill about 80 % of the time, hours are guidelines. Codes = grade.topic (own numbering). The integrative areas (using computer systems efficiently, milestones of computer science) apply in addition."),
      units: [
        {
          code: "10.1",
          title: L("Sprachen und Sprachkonzepte (ca. 8 Std.)", "Languages and language concepts (approx. 8 h)"),
          summary: L("Natürliche und künstliche Sprachen vergleichen (Alphabet, Grammatik, Syntax, Semantik), Hilfssysteme zur Darstellung von Sprache, Sachverhalte in einer logischen Programmiersprache darstellen.", "Comparing natural and artificial languages (alphabet, grammar, syntax, semantics), aids for representing language, expressing facts in a logic programming language."),
          simulations: ["grammatiken", "wissensbasis"],
        },
        {
          code: "10.2",
          title: L("Problemlösen durch Programmieren (ca. 14 Std.)", "Problem solving by programming (approx. 14 h)"),
          summary: L("Probleme spezifizieren, Lösungsideen als Struktogramm oder Pseudocode, in einer imperativen textuellen Sprache umsetzen mit Schleifen, Verzweigungen, Datentypen und Funktionen, Testen und Fehlerbeseitigung.", "Specifying problems, solution ideas as structure diagram or pseudocode, implementing in an imperative text-based language with loops, branches, data types and functions, testing and debugging."),
          simulations: ["pseudocode-werkstatt", "grammatiken", "struktogramm"],
        },
        {
          code: "10.3",
          title: L("Grundlagen der Digitalisierung (ca. 8 Std.)", "Fundamentals of digitalisation (approx. 8 h)"),
          summary: L("Von-Neumann-Modell mit Simulation maschinennaher Programmierung, binäre Signale (logische Verknüpfung von Bits, binäre Addition), Grenzen der Zahlendarstellung, Chancen und Risiken der Digitalisierung.", "Von Neumann model with a simulation of low-level programming, binary signals (logical operations on bits, binary addition), limits of number representation, opportunities and risks of digitalisation."),
          simulations: ["binaerzahlen", "logikgatter", "von-neumann-rechner", "aussagenlogik", "binaer-rechnen"],
        },
      ],
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.bildung-mv.de/",
      note: L("Zwei Anforderungsniveaus: Grundkurs und Leistungskurs; die Stunden in der Überschrift stehen als Grundkurs/Leistungskurs. Der Plan ordnet die Themen nicht Halbjahren zu (nur Informatisches Problemlösen verbindlich im 4. Semester); Qualifikationsphase = Jahrgangsstufen 11/12, Einführungsphase = Jahrgangsstufe 10 (wie bei Chemie). Codes sind eigene Nummern. Integrative Arbeitsbereiche: Informatik, Mensch und Gesellschaft; Kommunikation und Kooperation; Meilensteine der Informatik.", "Two levels: basic and advanced course; hours in the heading are given as basic/advanced. The plan does not assign topics to half-years (only computational problem solving is compulsory in the 4th semester); qualification phase = grades 11/12, introductory phase = grade 10 (as for chemistry). Codes are our own numbers. Integrative areas: computer science, people and society; communication and cooperation; milestones of computer science."),
      units: [
        {
          code: "Q1",
          title: L("Relationale Datenbanksysteme (ca. 30/50 Std.)", "Relational database systems (approx. 30/50 h)"),
          summary: L("Datenbanken abfragen (Relationenalgebra, SQL mit Bedingungen, Verbund; im Leistungskurs geschachtelte und gruppierte Abfragen, Aggregatfunktionen) und entwickeln (ER-Modell, relationales Modell, Integritätsbedingungen; im Leistungskurs SQL-Implementierung und Normalisierung bis zur dritten Normalform).", "Querying databases (relational algebra, SQL with conditions, join; in the advanced course nested and grouped queries, aggregate functions) and developing them (ER model, relational model, integrity constraints; in the advanced course SQL implementation and normalisation up to third normal form)."),
          parts: [
            {
              code: "Q1.1",
              title: L("Datenbanken abfragen", "Querying databases"),
              summary: L("Aufbau von Datenbanksystemen, relationales Modell, Selektion, Projektion, Verbund, SQL-Abfragen.", "Structure of database systems, relational model, selection, projection, join, SQL queries."),
              simulations: ["sql-abfragen"],
            },
            {
              code: "Q1.2",
              title: L("Datenbanken entwickeln", "Developing databases"),
              summary: L("Anforderungen an Datenbanken, ER-Modell, Überführung ins relationale Modell, Schlüssel, Datentypen; im Leistungskurs Normalisierung.", "Requirements for databases, ER model, conversion to the relational model, keys, data types; in the advanced course normalisation."),
              simulations: ["er-modell", "normalisierung"],
            },
          ],
        },
        {
          code: "Q2",
          title: L("Algorithmen und Daten (ca. 13/23 Std.)", "Algorithms and data (approx. 13/23 h)"),
          summary: L("Algorithmische Strukturen, Struktogramme, Funktionen und die lineare Datenstruktur Liste; im Leistungskurs Sortieralgorithmen (Sortieren durch Austausch, Sortieren durch Mischen) mit Laufzeitanalyse, O-Notation, Rekursion und „Teile und Herrsche“.", "Algorithmic structures, structure diagrams, functions and the linear list data structure; in the advanced course sorting algorithms (exchange sort, merge sort) with runtime analysis, O-notation, recursion and divide and conquer."),
          parts: [
            {
              code: "Q2.1",
              title: L("Algorithmen und Datenstruktur Liste", "Algorithms and the list data structure"),
              summary: L("Kontrollstrukturen, Funktionen, Listenoperationen (Anfügen, Löschen, Ändern, Zurückgeben).", "Control structures, functions, list operations (append, delete, change, return)."),
              simulations: ["pseudocode-werkstatt", "listen", "struktogramm"],
            },
            {
              code: "Q2.2",
              title: L("Sortieralgorithmen analysieren (nur Leistungskurs)", "Analysing sorting algorithms (advanced course only)"),
              summary: L("Laufzeitverhalten best, worst und average case, Zeitkomplexität in O-Notation, Rekursion, Mergesort.", "Runtime behaviour best, worst and average case, time complexity in O-notation, recursion, merge sort."),
              simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "merge-sort", "quicksort", "rekursion", "laufzeit"],
            },
          ],
        },
        {
          code: "Q3",
          title: L("Objektorientierte Softwareentwicklung (ca. 32/54 Std.)", "Object-oriented software development (approx. 32/54 h)"),
          summary: L("Vorgehensmodelle und 3-Schicht-Architektur, objektorientierte Modellierung (Klassendiagramme, Vererbung, Sequenzdiagramme; im Leistungskurs Aggregation und Polymorphie) und Programmierung.", "Process models and three-tier architecture, object-oriented modelling (class diagrams, inheritance, sequence diagrams; in the advanced course aggregation and polymorphism) and programming."),
          parts: [
            {
              code: "Q3.1",
              title: L("Entwicklung von Software", "Developing software"),
              summary: L("Konzepte der Objektorientierung, Vorgehensmodell, Qualitätskriterien (Robustheit, Wiederverwendbarkeit, Korrektheit, Effizienz).", "Concepts of object orientation, process model, quality criteria (robustness, reusability, correctness, efficiency)."),
              simulations: ["objekte-klassen"],
            },
            {
              code: "Q3.2",
              title: L("Objektorientierte Modellierung", "Object-oriented modelling"),
              summary: L("Klassen, Attribute, Methoden, Konstruktoren, Datenkapselung, Klassen- und Sequenzdiagramme.", "Classes, attributes, methods, constructors, encapsulation, class and sequence diagrams."),
              simulations: ["objekte-klassen"],
            },
            {
              code: "Q3.3",
              title: L("Objektorientierte Programmierung", "Object-oriented programming"),
              summary: L("Klassen implementieren, Objekte erzeugen und verwalten (Listen), grafische Oberflächen anbinden; im Leistungskurs Polymorphie.", "Implementing classes, creating and managing objects (lists), connecting graphical interfaces; in the advanced course polymorphism."),
              simulations: ["listen", "objekte-klassen"],
            },
          ],
        },
        {
          code: "Q4",
          title: L("Rechnerarchitektur (ca. 6/10 Std.)", "Computer architecture (approx. 6/10 h)"),
          summary: L("Von-Neumann-Rechner als Struktur- und Arbeitsmodell mit Befehlszyklus und von-Neumann-Flaschenhals, maschinennahe Programme in einer Simulation; im Leistungskurs Harvard-Architektur sowie Halbaddierer und Flip-Flop aus Logik-Gattern.", "Von Neumann computer as a structural and working model with instruction cycle and von Neumann bottleneck, low-level programs in a simulation; in the advanced course Harvard architecture as well as half adder and flip-flop built from logic gates."),
          simulations: ["addierer", "flipflop", "von-neumann-rechner"],
        },
        {
          code: "Q5",
          title: L("Kommunikation in vernetzten Systemen (ca. 30/43 Std.)", "Communication in networked systems (approx. 30/43 h)"),
          summary: L("Schichtenmodell (Netzzugang, Internet, Transport, Anwendung) mit MAC- und IP-Adressierung, Switch, Router, TCP und UDP, DNS; sichere Kommunikation mit symmetrischer und asymmetrischer Verschlüsselung, One-Time-Pad, Signaturen; im Leistungskurs Routing-Tabellen, Hashfunktionen, hybride Verschlüsselung.", "Layer model (network access, internet, transport, application) with MAC and IP addressing, switch, router, TCP and UDP, DNS; secure communication with symmetric and asymmetric encryption, one-time pad, signatures; in the advanced course routing tables, hash functions, hybrid encryption."),
          parts: [
            {
              code: "Q5.1",
              title: L("Vernetzte Systeme", "Networked systems"),
              summary: L("Schichtenmodell, Protokolle, Adressierung, Netzkoppelelemente, Transportprotokolle, Client-Server und DNS; im Leistungskurs Routing.", "Layer model, protocols, addressing, network devices, transport protocols, client-server and DNS; in the advanced course routing."),
              simulations: ["routing", "netzwerk-adressen", "schichtenmodell"],
            },
            {
              code: "Q5.2",
              title: L("Sichere Kommunikation", "Secure communication"),
              summary: L("Sicherheitsziele, Prinzip von Kerckhoffs, asymmetrische Verschlüsselung, Einwegfunktionen, Zertifikate und Signaturen.", "Security goals, Kerckhoffs’s principle, asymmetric encryption, one-way functions, certificates and signatures."),
              simulations: ["asymmetrische-verschluesselung", "hashwert-signatur", "one-time-pad", "https-hybrid"],
            },
          ],
        },
        {
          code: "Q6",
          title: L("Konzepte der theoretischen Informatik (ca. 14/30 Std.)", "Concepts of theoretical computer science (approx. 14/30 h)"),
          summary: L("Endliche Automaten (Mealy-Automat, Akzeptor), formale Sprachen, Turingmaschine mit Church-Turing-These und Halteproblem; im Leistungskurs Kellerautomat sowie Grammatiken und Chomsky-Hierarchie.", "Finite automata (Mealy machine, acceptor), formal languages, Turing machine with the Church–Turing thesis and the halting problem; in the advanced course pushdown automaton as well as grammars and the Chomsky hierarchy."),
          parts: [
            {
              code: "Q6.1",
              title: L("Endliche Automaten", "Finite automata"),
              summary: L("Mealy-Automat und Akzeptor modellieren, Grenzen von Akzeptoren, Turingmaschine; im Leistungskurs Kellerautomat.", "Modelling Mealy machines and acceptors, limits of acceptors, Turing machine; in the advanced course pushdown automaton."),
              simulations: ["endliche-automaten", "automat-mit-ausgabe", "turingmaschine", "halteproblem", "kellerautomat"],
            },
            {
              code: "Q6.2",
              title: L("Formale Sprachen und Grammatiken (nur Leistungskurs)", "Formal languages and grammars (advanced course only)"),
              summary: L("Grammatik ableiten, erzeugte Sprache bestimmen, Chomsky-Hierarchie, Zusammenhang Grammatik–Sprache–Automat.", "Deriving with a grammar, determining the generated language, Chomsky hierarchy, relation between grammar, language and automaton."),
              simulations: ["grammatiken"],
            },
          ],
        },
        {
          code: "Q7",
          title: L("Informatisches Problemlösen (4. Semester) (ca. 25/40 Std.)", "Computational problem solving (4th semester) (approx. 25/40 h)"),
          summary: L("Komplexe Aufgaben durch Verknüpfung der Bereiche Datenbanken, Algorithmen, Objektorientierung, Rechnerarchitektur, Netze und theoretische Informatik modellieren, implementieren, testen und reflektieren.", "Solving complex tasks by combining databases, algorithms, object orientation, computer architecture, networks and theoretical computer science: modelling, implementing, testing and reflecting."),
          method: true,
        },
      ],
    },
  ],
};
