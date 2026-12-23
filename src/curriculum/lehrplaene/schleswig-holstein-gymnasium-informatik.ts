import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Schleswig-Holstein (Fachanforderungen).
 * Aufbereitung: docs/lehrplaene/schleswig-holstein-gymnasium-informatik.json und schleswig-holstein-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const schleswigHolsteinGymnasiumInformatik: StateCurriculum = {
  id: "schleswig-holstein-gymnasium-informatik",
  subject: "informatik",
  slug: L('schleswig-holstein-gymnasium', 'schleswig-holstein-gymnasium'),
  state: L("Schleswig-Holstein", "Schleswig-Holstein"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Fachanforderungen",
  grades: [
    {
      grade: 7,
      toGrade: 10,
      sourceUrl: "https://www.fachanforderungen.de/",
      note: L("Sekundarstufe I (hier Jahrgangsstufen 7 bis 10): Die Fachanforderungen verteilen die Inhalte nicht auf einzelne Jahrgänge; das regelt das schulinterne Fachcurriculum (Kontingentstundentafel), ebenso der Beginn des Faches. Der Plan zielt auf insgesamt 16 Wochenstunden Informatik in der Sek. I und nennt drei Anforderungsebenen (erster Abschluss, mittlerer Abschluss, Übergang in die Oberstufe). Vier Kompetenzbereiche (D, I, A, N) mit den Querschnittsbereichen IT-Sicherheit und Informatik, Mensch und Gesellschaft; die Codes sind eigene Kürzel, die Unterbereiche fassen die Kompetenzen D1 bis N22 des Plans zusammen. Archivfassung (2021).", "Lower secondary (here years 7 to 10): the subject requirements do not distribute the content over single years; the school’s own subject curriculum does (lesson allocation), and also the start of the subject. The plan aims at 16 lessons per week of computer science in total in lower secondary and names three requirement levels (first leaving certificate, intermediate certificate, transition to upper secondary). Four competence areas (D, I, A, N) with cross-cutting areas IT security and computing, people and society; the codes are our own, the sub-areas summarise competences D1 to N22 of the plan. Archive version (2021)."),
      units: [
        {
          code: "D1",
          title: L("Daten und Informationen: Datenerfassung", "Data and information: data collection"),
          summary: L("Daten erheben und digital darstellen, Information und Daten unterscheiden, auf das Relevante reduzieren (Abstraktion, Redundanz), Seriosität von Informationen beurteilen (Metadaten, Mailheader), Analyse großer Datenmengen und Personalisierung bewerten.", "Collecting data and representing it digitally, distinguishing information and data, reducing to what is relevant (abstraction, redundancy), judging credibility of information (metadata, mail headers), assessing analysis of large data sets and personalisation."),
          simulations: ["datenspuren", "abtasten"],
        },
        {
          code: "D2",
          title: L("Daten und Informationen: Speicherung und Repräsentation", "Data and information: storage and representation"),
          summary: L("Dateien und Verzeichnisse, Sicherheitskopien und Versionierung, Änderungs- und Löschanomalien, Bit und Byte, Binärsystem, Rechnen mit Binärzahlen, Festkommazahlen, Kompression (verlustfrei, verlustbehaftet) und Archivierungsformate.", "Files and directories, backups and versioning, update and deletion anomalies, bit and byte, binary system, binary arithmetic, fixed-point numbers, compression (lossless, lossy) and archive formats."),
          simulations: ["binaerzahlen", "normalisierung", "binaer-rechnen", "datenmengen", "lauflaengencodierung", "huffman", "dateisystem"],
        },
        {
          code: "D3",
          title: L("Daten und Informationen: Strukturierung, Transformation und Visualisierung", "Data and information: structuring, transformation and visualisation"),
          summary: L("Strukturierte Textdokumente und Formatvorlagen (HTML, Markdown), Kalkulationstabellen mit Ausdrücken, Bezügen und Diagrammen, dynamische Systeme modellieren, Objekte mit Attributen, Vektor- und Rastergrafik (Palette, Graustufen, RGB, Auflösung, Farbtiefe, Dateigröße).", "Structured text documents and styles (HTML, Markdown), spreadsheets with expressions, references and charts, modelling dynamic systems, objects with attributes, vector and raster graphics (palette, grey scale, RGB, resolution, colour depth, file size)."),
          simulations: ["pixelgrafik", "objekte-klassen", "vektorgrafik", "tabellenkalkulation", "html-css", "systemdynamik"],
        },
        {
          code: "I1",
          title: L("Informatiksysteme: Geräte und Systeme", "Computer systems: devices and systems"),
          summary: L("Bandbreite der Informatiksysteme vom Gerät bis zur Cloudanwendung, persönliche Geräte, Smart Devices, Schutzmechanismen (Authentifizierung), Einfluss der Allgegenwart von Informatiksystemen, Chancen und Risiken künstlicher Intelligenz, ökologische und ökonomische Effekte.", "Range of computer systems from single devices to cloud applications, personal devices, smart devices, protection mechanisms (authentication), influence of ubiquitous computer systems, chances and risks of artificial intelligence, ecological and economic effects."),
          simulations: ["passwoerter", "klassifikation", "computer-aufbau", "digitaler-fussabdruck"],
        },
        {
          code: "I2",
          title: L("Informatiksysteme: Hardware und Software", "Computer systems: hardware and software"),
          summary: L("Hardwarekomponenten und ihr Zusammenwirken, Sensoren, A/D- und D/A-Wandlung, Prozessor und Befehlszyklus, Speicherarten, Netzwerkkomponenten, Systeme mit Mikrocontrollern oder Robotern, Systeme als Automaten (Zustände, Ereignisse, Aktionen), Betriebssystem, Programmklassen.", "Hardware components and how they interact, sensors, A/D and D/A conversion, processor and instruction cycle, kinds of memory, network components, systems with microcontrollers or robots, systems as automata (states, events, actions), operating system, program classes."),
          simulations: ["endliche-automaten", "von-neumann-rechner", "netzwerk-adressen", "abtasten", "computer-aufbau", "mikrocontroller"],
        },
        {
          code: "I3",
          title: L("Informatiksysteme: Fehler", "Computer systems: errors"),
          summary: L("Fehlermeldungen und Schadsoftware, Fehler Hard- oder Software zuordnen, Diagnose, Ursachen untersuchen; Datenverlust vermeiden (Backup).", "Error messages and malware, assigning errors to hardware or software, diagnosis, investigating causes; avoiding data loss (backup)."),
          simulations: ["phishing"],
        },
        {
          code: "A1",
          title: L("Algorithmen und Programmierung: Formulieren und Implementieren", "Algorithms and programming: formulating and implementing"),
          summary: L("Algorithmen aus dem Alltag, Pseudocode, Sequenz, Verzweigung, Wiederholung mit fester Anzahl und mit Abbruchbedingung, Verschachtelung, Variablen und Datentypen, Umsetzung in einer grafischen Programmierumgebung, Wirkung von Algorithmen auf Entscheidungen.", "Everyday algorithms, pseudocode, sequence, branch, repetition with fixed count and with exit condition, nesting, variables and data types, implementation in a graphical programming environment, effect of algorithms on decisions."),
          simulations: ["roboter-programmieren", "pseudocode-werkstatt", "struktogramm"],
        },
        {
          code: "A2",
          title: L("Algorithmen und Programmierung: Entwerfen und Testen", "Algorithms and programming: designing and testing"),
          summary: L("Algorithmen zu Problemen aus Sachkontexten entwerfen, Teilprobleme finden, algorithmische Strategien (Iteration über ein Feld, erschöpfende Suche, Aufzählen und Testen), Rollen von Variablen (Zähler, Akkumulator, Index), Debugging, Testfälle und Grenzfälle.", "Designing algorithms for problems in real contexts, finding sub-problems, algorithmic strategies (iterating over an array, exhaustive search, enumerate and test), roles of variables (counter, accumulator, index), debugging, test cases and edge cases."),
          simulations: ["pseudocode-werkstatt", "handlungsreisender"],
        },
        {
          code: "A3",
          title: L("Algorithmen und Programmierung: Standardalgorithmen", "Algorithms and programming: standard algorithms"),
          summary: L("Unterprogramme mit Parametern und Rückgabewert, lokale Variablen, lineare Suche, Liste als Wörterbuch (Einfügen, Löschen, Suchen, Filtern), Wörterbuchangriff auf Passwörter und Passwortsicherheit.", "Subprograms with parameters and return values, local variables, linear search, list as a dictionary (insert, delete, search, filter), dictionary attack on passwords and password security."),
          simulations: ["pseudocode-werkstatt", "suchen", "listen", "passwoerter"],
        },
        {
          code: "N1",
          title: L("Netzwerke und Internet: Kommunikation und Protokolle", "Networks and the internet: communication and protocols"),
          summary: L("Kommunikationsmodell (Sender, Empfänger, Nachricht, Medium), Protokolle mit Sequenznummern und Handshake, eigene Protokolle mit Sequenzdiagramm, HTTP und HTTPS, Netzwerke im Alltag, Übertragungsmedien, Paketvermittlung, Topologien, Wegefindung mit Routingtabellen.", "Communication model (sender, receiver, message, medium), protocols with sequence numbers and handshakes, own protocols with sequence diagrams, HTTP and HTTPS, networks in daily life, transmission media, packet switching, topologies, path finding with routing tables."),
          simulations: ["internet-weg", "routing", "schichtenmodell"],
        },
        {
          code: "N2",
          title: L("Netzwerke und Internet: Sicherheit in Netzwerken", "Networks and the internet: network security"),
          summary: L("Sicherheitsziele (Geheimhaltung, Authentizität, Integrität), Firewall und HTTPS, symmetrische und asymmetrische Verschlüsselung, digitale Signatur, sicherer Kanal, Authentifizierung mit Passwort, Zertifikat und Zweifaktor.", "Security goals (confidentiality, authenticity, integrity), firewall and HTTPS, symmetric and asymmetric encryption, digital signature, secure channel, authentication with password, certificate and two-factor."),
          simulations: ["asymmetrische-verschluesselung", "phishing", "passwoerter", "hashwert-signatur", "https-hybrid"],
        },
        {
          code: "N3",
          title: L("Netzwerke und Internet: Internet und Gesellschaft", "Networks and the internet: the internet and society"),
          summary: L("Internet als Verbund lokaler und globaler Netze, IP-Adresse, URL, DNS, Client-Server und Peer-to-Peer, Internetdienste (WWW, E-Mail), Webserver, Urheberrecht, freie Lizenzen, Datenschutz und informationelle Selbstbestimmung.", "The internet as a network of local and global networks, IP address, URL, DNS, client-server and peer-to-peer, internet services (WWW, e-mail), web server, copyright, free licences, data protection and informational self-determination."),
          simulations: ["internet-weg", "netzwerk-adressen", "datenspuren", "html-css"],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://www.fachanforderungen.de/",
      note: L("Einführungsphase der Oberstufe. Nach der Übersicht des Plans (Kapitel 3) liegen in der Einführungsphase die Bereiche Betriebs- und Kommunikationssysteme (BK) und Algorithmen und Datenstrukturen (AD); in der Qualifikationsphase 1 kommt Datenbanken (DB) hinzu, in der Qualifikationsphase 2 Softwareentwicklung (SE); BK und AD setzen sich nach dem Spiralprinzip in den Qualifikationsphasen fort. Die Fachschaft legt die Verteilung fest. Der Plan unterscheidet grundlegendes und erhöhtes Niveau (graue Hinterlegung in der Quelle, im Text nicht erkennbar); die Zusammenfassungen unterscheiden die Niveaus nicht. Codes sind eigene Kürzel (BK1 bis BK3, AD1 bis AD3 fassen die Kompetenzen BK1 bis BK20 und AD1 bis AD20 zusammen). Archivfassung (2021).", "Introductory phase of upper secondary. According to the overview in the plan (chapter 3) the introductory phase contains operating and communication systems (BK) and algorithms and data structures (AD); qualification phase 1 adds databases (DB), qualification phase 2 adds software development (SE); BK and AD continue in a spiral through the qualification phases. The subject department decides on the distribution. The plan distinguishes basic and advanced level (grey shading in the source, not visible in the text); the summaries do not distinguish the levels. Codes are our own (BK1 to BK3, AD1 to AD3 summarise competences BK1 to BK20 and AD1 to AD20). Archive version (2021)."),
      units: [
        {
          code: "BK1",
          title: L("Betriebs- und Kommunikationssysteme: Speicher und Rechner", "Operating and communication systems: memory and computers"),
          summary: L("Binäre Repräsentation von Wahrheitswerten, Zahlen, Zeichen und Farbwerten, Ganz- und Fließkommazahlen, Hardwarekomponenten, Von-Neumann-Modell mit Steuer-, Rechen- und Speicherwerk und Fetch-Zyklus, Assemblerprogramme, Schaltnetze aus Gattern, Halb- und Volladdierer.", "Binary representation of truth values, numbers, characters and colour values, integers and floating-point numbers, hardware components, von Neumann model with control unit, ALU and memory and fetch cycle, assembler programs, circuits from gates, half and full adders."),
          simulations: ["binaerzahlen", "binaer-rechnen", "pixelgrafik", "logikgatter", "addierer", "von-neumann-rechner", "zeichencodierung"],
        },
        {
          code: "BK2",
          title: L("Betriebs- und Kommunikationssysteme: Betriebssysteme", "Operating and communication systems: operating systems"),
          summary: L("Aufgaben eines Betriebssystems (Datei-, Speicher-, Prozess-, Benutzer- und Rechteverwaltung), Authentifizierung, Dateisystem (FAT, Hierarchie, Verknüpfungen), Zugriffsrechte, Prozesse und ihre Zustände (Ready, Running, Blocked).", "Tasks of an operating system (file, memory, process, user and rights management), authentication, file system (FAT, hierarchy, links), access rights, processes and their states (ready, running, blocked)."),
          simulations: ["synchronisation", "scheduling", "dateisystem"],
        },
        {
          code: "BK3",
          title: L("Betriebs- und Kommunikationssysteme: Kommunikationssysteme", "Operating and communication systems: communication systems"),
          summary: L("Schichtenmodell, Adressierung, Paketvermittlung, verbindungslos und verbindungsorientiert, Internet-Protokolle (IP, DNS, HTTP(S), IMAP/SMTP, SSH), Sicherheitsrisiken (Man-in-the-Middle, Phishing, Schadsoftware) und Abwehr, Wegefindung im dezentralen Netz, Sequenzdiagramme und eigene Protokolle, Webanwendungen und Folgen netzbasierter Kommunikation.", "Layer model, addressing, packet switching, connectionless and connection-oriented, internet protocols (IP, DNS, HTTP(S), IMAP/SMTP, SSH), security risks (man-in-the-middle, phishing, malware) and defence, path finding in a decentralised network, sequence diagrams and own protocols, web applications and consequences of network-based communication."),
          simulations: ["internet-weg", "routing", "netzwerk-adressen", "schichtenmodell", "phishing"],
        },
        {
          code: "AD1",
          title: L("Algorithmen und Datenstrukturen: Algorithmen beschreiben und beurteilen", "Algorithms and data structures: describing and judging algorithms"),
          summary: L("Algorithmusbegriff, Kontrollstrukturen und Variablen interpretieren, Standardalgorithmen (Suchen und Sortieren mit Laufzeitklassen O(n), O(log n), O(n²), O(n·log n), Backtracking, TSP, minimaler Spannbaum, Dijkstra), Korrektheit, Effizienz, Grenzen der Algorithmisierung, Laufzeitklassen und O-Notation, Einfluss von Algorithmen auf Entscheidungen.", "Concept of algorithm, interpreting control structures and variables, standard algorithms (searching and sorting with running-time classes O(n), O(log n), O(n²), O(n·log n), backtracking, TSP, minimum spanning tree, Dijkstra), correctness, efficiency, limits of algorithmisation, running-time classes and big-O, influence of algorithms on decisions."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "suchen", "rekursion", "laufzeit", "dijkstra", "handlungsreisender"],
        },
        {
          code: "AD2",
          title: L("Algorithmen und Datenstrukturen: Algorithmen entwerfen und implementieren", "Algorithms and data structures: designing and implementing algorithms"),
          summary: L("Pseudocode, Kontrollstrukturen, Felder, Modularisierung, Rekursion und Überführen iterativer in rekursive Algorithmen, zufallsgesteuerte Lösungen, Strategien Greedy und Teile-und-herrsche, Nebenläufigkeit und Semaphoren, einfache künstliche neuronale Netze (Multi-Layer-Perzeptron, Training und Validierung), überwachtes, unüberwachtes und verstärkendes Lernen.", "Pseudocode, control structures, arrays, modularisation, recursion and converting iterative to recursive algorithms, randomised solutions, strategies greedy and divide and conquer, concurrency and semaphores, simple artificial neural networks (multi-layer perceptron, training and validation), supervised, unsupervised and reinforcement learning."),
          simulations: ["pseudocode-werkstatt", "neuronales-netz", "rekursion", "merge-sort", "quicksort", "k-means", "klassifikation", "synchronisation"],
        },
        {
          code: "AD3",
          title: L("Algorithmen und Datenstrukturen: Datenstrukturen", "Algorithms and data structures: data structures"),
          summary: L("Klassen und Objekte verwenden, Wörterbuch als abstrakter Datentyp, Operationen auf Listen und (balancierten) Bäumen, Listen und Bäume als Klassen implementieren, Effizienz von Listen und Bäumen vergleichen.", "Using classes and objects, dictionary as an abstract data type, operations on lists and (balanced) trees, implementing lists and trees as classes, comparing the efficiency of lists and trees."),
          simulations: ["listen", "binaerbaum", "objekte-klassen"],
        },
      ],
    },
    {
      grade: 12,
      toGrade: 13,
      sourceUrl: "https://www.fachanforderungen.de/",
      note: L("Qualifikationsphase der Oberstufe (Jahrgangsstufen 12 und 13). Datenbanken (DB) ab Qualifikationsphase 1, Softwareentwicklung (SE) in Qualifikationsphase 2; BK und AD aus der Einführungsphase werden weitergeführt (Codes dort). Eine Bindung an Halbjahre gibt es nicht. Archivfassung (2021).", "Qualification phase of upper secondary (years 12 and 13). Databases (DB) from qualification phase 1, software development (SE) in qualification phase 2; BK and AD from the introductory phase continue (codes there). No tie to half-years. Archive version (2021)."),
      units: [
        {
          code: "DB1",
          title: L("Datenbanken: relationale Datenbanken", "Databases: relational databases"),
          summary: L("Tabellenstruktur aus einer Problemstellung, Kalkulationstabellen, SQL-Abfragen (select, from, where, Joins, Unterabfragen), Ändern von Datenbankinhalten (insert, delete, update), UML-Klassendiagramm und Datenbankschema ineinander überführen, Primär- und Fremdschlüssel, referenzielle Integrität, Redundanz und Anomalien, Datenbank und Views mit SQL erzeugen.", "Table structure from a problem, spreadsheets, SQL queries (select, from, where, joins, subqueries), changing database contents (insert, delete, update), converting between UML class diagram and database schema, primary and foreign keys, referential integrity, redundancy and anomalies, creating a database and views with SQL."),
          simulations: ["sql-abfragen", "er-modell", "normalisierung", "datenbank-tabellen"],
        },
        {
          code: "DB2",
          title: L("Datenbanken: Big Data", "Databases: big data"),
          summary: L("Grenzen relationaler Datenbanken (Performanz, Struktur), NoSQL und Wide-Column, Informationsgewinnung aus großen Datenmengen (Metadaten, Sensordaten), Map-Reduce, wirtschaftlicher Wert von Daten, Filterblasen und Meinungsbildung.", "Limits of relational databases (performance, structure), NoSQL and wide-column, extracting information from large data sets (metadata, sensor data), map-reduce, economic value of data, filter bubbles and opinion formation."),
          simulations: ["datenspuren"],
        },
        {
          code: "SE1",
          title: L("Softwareentwicklung: Projektorganisation und Teamarbeit", "Software development: project organisation and teamwork"),
          summary: L("Anforderungsanalyse und Pflichtenheft, Mock-ups und User Stories, Vorgehensmodelle (Wasserfall, Spiral, agil), Zeit- und Arbeitspläne, Präsentation und Dokumentation, Versionsverwaltung.", "Requirements analysis and specification, mock-ups and user stories, process models (waterfall, spiral, agile), time and work plans, presentation and documentation, version control."),
          method: true,
        },
        {
          code: "SE2",
          title: L("Softwareentwicklung: Modellierung und Realisierung", "Software development: modelling and implementation"),
          summary: L("Anwendungsfälle und Systemmodelle, UML-Diagramme (Anwendungsfall, Klassen, Sequenz, Zustand), Strukturmuster (Model-View-Controller, Observer, Client-Server), objektorientierte Implementierung mit Modularisierung, Tests (Unit- und Integrationstests), Wartung, Grenzen der Programmverifikation.", "Use cases and system models, UML diagrams (use case, class, sequence, state), structure patterns (model-view-controller, observer, client-server), object-oriented implementation with modularisation, tests (unit and integration tests), maintenance, limits of program verification."),
          simulations: ["objekte-klassen"],
        },
      ],
    },
  ],
};
