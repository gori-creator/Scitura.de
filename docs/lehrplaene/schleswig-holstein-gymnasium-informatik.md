# Schleswig-Holstein · Gymnasium · Informatik – Lehrplan-Aufbereitung

# Teil A – Überblick

| Merkmal | Sekundarstufe I | Oberstufe (Sekundarstufe II) |
|---|---|---|
| Bundesland | Schleswig-Holstein | Schleswig-Holstein |
| Schulart | Gymnasium (Fachanforderungen gelten für alle weiterführenden allgemein bildenden Schulen) | Gymnasium und Gemeinschaftsschule mit Oberstufe |
| Fach | Informatik, Jahrgangsstufen 7–10 (hier als eine Stufe) | Informatik, grundlegendes und erhöhtes Niveau, auch als Profilfach |
| Quelle | „Fachanforderungen Informatik, Allgemein bildende Schulen, Sekundarstufe I, Sekundarstufe II“ (Datei `Schleswig-Holstein_Informatik_Fachanforderungen_Sek_I_und_II_2021_Archiv.pdf`) | dieselbe Datei, Teil III |
| Stand | **Archivfassung**, Ministerium für Bildung, Wissenschaft und Kultur, Kiel, Juli 2021 | ebenso |
| Link | https://www.fachanforderungen.de/ (Bestellung laut Impressum) | ebenso |
| G8/G9 | Mittlerer Schulabschluss mit Versetzung in Jahrgangsstufe 11; Oberstufe als Einführungsphase (11) und Qualifikationsphase (12–13) erfasst, wie bei Chemie in SH | ebenso |
| Pflicht/Wahl | nicht ausdrücklich; Beginn des Faches und Stundenumfang regeln die Schulen (Kontingentstundentafel); der Plan zielt auf 16 Wochenstunden in der Sek. I (davon ist bei weniger Stunden auszuwählen) | Profilfach Informatik möglich (Bedingungen im Plan, mindestens vier Jahreswochenstunden Informatik in der Sek. I als Angebot der Schule) |
| Stunden | siehe links | im Plan nicht festgelegt |
| Struktur | vier Kompetenzbereiche (Daten und Informationen D, Informatiksysteme I, Algorithmen und Programmierung A, Netzwerke und Internet N) mit Querschnittsbereichen IT-Sicherheit und Informatik, Mensch und Gesellschaft; nummerierte Kompetenzen mit verbindlichen Inhalten | vier Kompetenzbereiche (Betriebs- und Kommunikationssysteme BK, Algorithmen und Datenstrukturen AD, Datenbanken DB, Softwareentwicklung SE) mit Querschnittsbereichen Informatik, Mensch und Gesellschaft sowie Big Data & KI |

**Archivfassung:** Die gelieferte Datei ist die Fassung von 2021. Eine neuere Fassung wurde nicht geliefert; ob sie gilt oder ersetzt wurde, ist nicht geprüft.

**Themen mit Simulationspotenzial:**
- Binärsystem, Bit und Byte, Kompression, Raster- und Vektorgrafik, Dateisystem
- Algorithmen mit Kontrollstrukturen und Variablen, Pseudocode, Programmieren mit Unterprogrammen
- Lineare Suche, Sortieren, Dijkstra, Backtracking, Rekursion, Laufzeit und O-Notation
- Von-Neumann-Modell, Assembler, Schaltnetze und Addierer
- Automaten (Zustände, Ereignisse), Prozesse und Scheduling
- Paketvermittlung, Routingtabellen, Protokolle mit Handshake, DNS, Schichtenmodell
- symmetrische und asymmetrische Verschlüsselung, Signatur, Passwörter (Wörterbuchangriff)
- SQL, Datenbankschema, Anomalien, Map-Reduce
- neuronale Netze, überwachtes und unüberwachtes Lernen, Filterblase

# Teil B – Lehrplan im Detail

Erzeugt aus dem JSON (Teil C); Simulationen sind in diesem Auftrag noch nicht zugeordnet.
Methoden-, Praktikums- und Projektthemen sind mit *(Methode)* markiert.

## Jahrgangsstufe 7–10  
Jahrgangsstufe(n) im JSON: 7–10  
(Quelle: Fachanforderungen Informatik Sek. I und II, Juli 2021 (Archivfassung), Teil II (Sekundarstufe I); Link: https://www.fachanforderungen.de/)

> Sekundarstufe I (hier Jahrgangsstufen 7 bis 10): Die Fachanforderungen verteilen die Inhalte nicht auf einzelne Jahrgänge; das regelt das schulinterne Fachcurriculum (Kontingentstundentafel), ebenso der Beginn des Faches. Der Plan zielt auf insgesamt 16 Wochenstunden Informatik in der Sek. I und nennt drei Anforderungsebenen (erster Abschluss, mittlerer Abschluss, Übergang in die Oberstufe). Vier Kompetenzbereiche (D, I, A, N) mit den Querschnittsbereichen IT-Sicherheit und Informatik, Mensch und Gesellschaft; die Codes sind eigene Kürzel, die Unterbereiche fassen die Kompetenzen D1 bis N22 des Plans zusammen. Archivfassung (2021).

### D1 Daten und Informationen: Datenerfassung
*EN: Data and information: data collection*

- Kurz (DE): Daten erheben und digital darstellen, Information und Daten unterscheiden, auf das Relevante reduzieren (Abstraktion, Redundanz), Seriosität von Informationen beurteilen (Metadaten, Mailheader), Analyse großer Datenmengen und Personalisierung bewerten.
- Kurz (EN): Collecting data and representing it digitally, distinguishing information and data, reducing to what is relevant (abstraction, redundancy), judging credibility of information (metadata, mail headers), assessing analysis of large data sets and personalisation.

### D2 Daten und Informationen: Speicherung und Repräsentation
*EN: Data and information: storage and representation*

- Kurz (DE): Dateien und Verzeichnisse, Sicherheitskopien und Versionierung, Änderungs- und Löschanomalien, Bit und Byte, Binärsystem, Rechnen mit Binärzahlen, Festkommazahlen, Kompression (verlustfrei, verlustbehaftet) und Archivierungsformate.
- Kurz (EN): Files and directories, backups and versioning, update and deletion anomalies, bit and byte, binary system, binary arithmetic, fixed-point numbers, compression (lossless, lossy) and archive formats.

### D3 Daten und Informationen: Strukturierung, Transformation und Visualisierung
*EN: Data and information: structuring, transformation and visualisation*

- Kurz (DE): Strukturierte Textdokumente und Formatvorlagen (HTML, Markdown), Kalkulationstabellen mit Ausdrücken, Bezügen und Diagrammen, dynamische Systeme modellieren, Objekte mit Attributen, Vektor- und Rastergrafik (Palette, Graustufen, RGB, Auflösung, Farbtiefe, Dateigröße).
- Kurz (EN): Structured text documents and styles (HTML, Markdown), spreadsheets with expressions, references and charts, modelling dynamic systems, objects with attributes, vector and raster graphics (palette, grey scale, RGB, resolution, colour depth, file size).

### I1 Informatiksysteme: Geräte und Systeme
*EN: Computer systems: devices and systems*

- Kurz (DE): Bandbreite der Informatiksysteme vom Gerät bis zur Cloudanwendung, persönliche Geräte, Smart Devices, Schutzmechanismen (Authentifizierung), Einfluss der Allgegenwart von Informatiksystemen, Chancen und Risiken künstlicher Intelligenz, ökologische und ökonomische Effekte.
- Kurz (EN): Range of computer systems from single devices to cloud applications, personal devices, smart devices, protection mechanisms (authentication), influence of ubiquitous computer systems, chances and risks of artificial intelligence, ecological and economic effects.

### I2 Informatiksysteme: Hardware und Software
*EN: Computer systems: hardware and software*

- Kurz (DE): Hardwarekomponenten und ihr Zusammenwirken, Sensoren, A/D- und D/A-Wandlung, Prozessor und Befehlszyklus, Speicherarten, Netzwerkkomponenten, Systeme mit Mikrocontrollern oder Robotern, Systeme als Automaten (Zustände, Ereignisse, Aktionen), Betriebssystem, Programmklassen.
- Kurz (EN): Hardware components and how they interact, sensors, A/D and D/A conversion, processor and instruction cycle, kinds of memory, network components, systems with microcontrollers or robots, systems as automata (states, events, actions), operating system, program classes.

### I3 Informatiksysteme: Fehler
*EN: Computer systems: errors*

- Kurz (DE): Fehlermeldungen und Schadsoftware, Fehler Hard- oder Software zuordnen, Diagnose, Ursachen untersuchen; Datenverlust vermeiden (Backup).
- Kurz (EN): Error messages and malware, assigning errors to hardware or software, diagnosis, investigating causes; avoiding data loss (backup).

### A1 Algorithmen und Programmierung: Formulieren und Implementieren
*EN: Algorithms and programming: formulating and implementing*

- Kurz (DE): Algorithmen aus dem Alltag, Pseudocode, Sequenz, Verzweigung, Wiederholung mit fester Anzahl und mit Abbruchbedingung, Verschachtelung, Variablen und Datentypen, Umsetzung in einer grafischen Programmierumgebung, Wirkung von Algorithmen auf Entscheidungen.
- Kurz (EN): Everyday algorithms, pseudocode, sequence, branch, repetition with fixed count and with exit condition, nesting, variables and data types, implementation in a graphical programming environment, effect of algorithms on decisions.

### A2 Algorithmen und Programmierung: Entwerfen und Testen
*EN: Algorithms and programming: designing and testing*

- Kurz (DE): Algorithmen zu Problemen aus Sachkontexten entwerfen, Teilprobleme finden, algorithmische Strategien (Iteration über ein Feld, erschöpfende Suche, Aufzählen und Testen), Rollen von Variablen (Zähler, Akkumulator, Index), Debugging, Testfälle und Grenzfälle.
- Kurz (EN): Designing algorithms for problems in real contexts, finding sub-problems, algorithmic strategies (iterating over an array, exhaustive search, enumerate and test), roles of variables (counter, accumulator, index), debugging, test cases and edge cases.

### A3 Algorithmen und Programmierung: Standardalgorithmen
*EN: Algorithms and programming: standard algorithms*

- Kurz (DE): Unterprogramme mit Parametern und Rückgabewert, lokale Variablen, lineare Suche, Liste als Wörterbuch (Einfügen, Löschen, Suchen, Filtern), Wörterbuchangriff auf Passwörter und Passwortsicherheit.
- Kurz (EN): Subprograms with parameters and return values, local variables, linear search, list as a dictionary (insert, delete, search, filter), dictionary attack on passwords and password security.

### N1 Netzwerke und Internet: Kommunikation und Protokolle
*EN: Networks and the internet: communication and protocols*

- Kurz (DE): Kommunikationsmodell (Sender, Empfänger, Nachricht, Medium), Protokolle mit Sequenznummern und Handshake, eigene Protokolle mit Sequenzdiagramm, HTTP und HTTPS, Netzwerke im Alltag, Übertragungsmedien, Paketvermittlung, Topologien, Wegefindung mit Routingtabellen.
- Kurz (EN): Communication model (sender, receiver, message, medium), protocols with sequence numbers and handshakes, own protocols with sequence diagrams, HTTP and HTTPS, networks in daily life, transmission media, packet switching, topologies, path finding with routing tables.

### N2 Netzwerke und Internet: Sicherheit in Netzwerken
*EN: Networks and the internet: network security*

- Kurz (DE): Sicherheitsziele (Geheimhaltung, Authentizität, Integrität), Firewall und HTTPS, symmetrische und asymmetrische Verschlüsselung, digitale Signatur, sicherer Kanal, Authentifizierung mit Passwort, Zertifikat und Zweifaktor.
- Kurz (EN): Security goals (confidentiality, authenticity, integrity), firewall and HTTPS, symmetric and asymmetric encryption, digital signature, secure channel, authentication with password, certificate and two-factor.

### N3 Netzwerke und Internet: Internet und Gesellschaft
*EN: Networks and the internet: the internet and society*

- Kurz (DE): Internet als Verbund lokaler und globaler Netze, IP-Adresse, URL, DNS, Client-Server und Peer-to-Peer, Internetdienste (WWW, E-Mail), Webserver, Urheberrecht, freie Lizenzen, Datenschutz und informationelle Selbstbestimmung.
- Kurz (EN): The internet as a network of local and global networks, IP address, URL, DNS, client-server and peer-to-peer, internet services (WWW, e-mail), web server, copyright, free licences, data protection and informational self-determination.

## Jahrgangsstufe 11  
Jahrgangsstufe(n) im JSON: 11  
(Quelle: Fachanforderungen Informatik Sek. I und II, Juli 2021 (Archivfassung), Teil III (Sekundarstufe II), Einführungsphase; Link: https://www.fachanforderungen.de/)

> Einführungsphase der Oberstufe. Nach der Übersicht des Plans (Kapitel 3) liegen in der Einführungsphase die Bereiche Betriebs- und Kommunikationssysteme (BK) und Algorithmen und Datenstrukturen (AD); in der Qualifikationsphase 1 kommt Datenbanken (DB) hinzu, in der Qualifikationsphase 2 Softwareentwicklung (SE); BK und AD setzen sich nach dem Spiralprinzip in den Qualifikationsphasen fort. Die Fachschaft legt die Verteilung fest. Der Plan unterscheidet grundlegendes und erhöhtes Niveau (graue Hinterlegung in der Quelle, im Text nicht erkennbar); die Zusammenfassungen unterscheiden die Niveaus nicht. Codes sind eigene Kürzel (BK1 bis BK3, AD1 bis AD3 fassen die Kompetenzen BK1 bis BK20 und AD1 bis AD20 zusammen). Archivfassung (2021).

### BK1 Betriebs- und Kommunikationssysteme: Speicher und Rechner
*EN: Operating and communication systems: memory and computers*

- Kurz (DE): Binäre Repräsentation von Wahrheitswerten, Zahlen, Zeichen und Farbwerten, Ganz- und Fließkommazahlen, Hardwarekomponenten, Von-Neumann-Modell mit Steuer-, Rechen- und Speicherwerk und Fetch-Zyklus, Assemblerprogramme, Schaltnetze aus Gattern, Halb- und Volladdierer.
- Kurz (EN): Binary representation of truth values, numbers, characters and colour values, integers and floating-point numbers, hardware components, von Neumann model with control unit, ALU and memory and fetch cycle, assembler programs, circuits from gates, half and full adders.

### BK2 Betriebs- und Kommunikationssysteme: Betriebssysteme
*EN: Operating and communication systems: operating systems*

- Kurz (DE): Aufgaben eines Betriebssystems (Datei-, Speicher-, Prozess-, Benutzer- und Rechteverwaltung), Authentifizierung, Dateisystem (FAT, Hierarchie, Verknüpfungen), Zugriffsrechte, Prozesse und ihre Zustände (Ready, Running, Blocked).
- Kurz (EN): Tasks of an operating system (file, memory, process, user and rights management), authentication, file system (FAT, hierarchy, links), access rights, processes and their states (ready, running, blocked).

### BK3 Betriebs- und Kommunikationssysteme: Kommunikationssysteme
*EN: Operating and communication systems: communication systems*

- Kurz (DE): Schichtenmodell, Adressierung, Paketvermittlung, verbindungslos und verbindungsorientiert, Internet-Protokolle (IP, DNS, HTTP(S), IMAP/SMTP, SSH), Sicherheitsrisiken (Man-in-the-Middle, Phishing, Schadsoftware) und Abwehr, Wegefindung im dezentralen Netz, Sequenzdiagramme und eigene Protokolle, Webanwendungen und Folgen netzbasierter Kommunikation.
- Kurz (EN): Layer model, addressing, packet switching, connectionless and connection-oriented, internet protocols (IP, DNS, HTTP(S), IMAP/SMTP, SSH), security risks (man-in-the-middle, phishing, malware) and defence, path finding in a decentralised network, sequence diagrams and own protocols, web applications and consequences of network-based communication.

### AD1 Algorithmen und Datenstrukturen: Algorithmen beschreiben und beurteilen
*EN: Algorithms and data structures: describing and judging algorithms*

- Kurz (DE): Algorithmusbegriff, Kontrollstrukturen und Variablen interpretieren, Standardalgorithmen (Suchen und Sortieren mit Laufzeitklassen O(n), O(log n), O(n²), O(n·log n), Backtracking, TSP, minimaler Spannbaum, Dijkstra), Korrektheit, Effizienz, Grenzen der Algorithmisierung, Laufzeitklassen und O-Notation, Einfluss von Algorithmen auf Entscheidungen.
- Kurz (EN): Concept of algorithm, interpreting control structures and variables, standard algorithms (searching and sorting with running-time classes O(n), O(log n), O(n²), O(n·log n), backtracking, TSP, minimum spanning tree, Dijkstra), correctness, efficiency, limits of algorithmisation, running-time classes and big-O, influence of algorithms on decisions.

### AD2 Algorithmen und Datenstrukturen: Algorithmen entwerfen und implementieren
*EN: Algorithms and data structures: designing and implementing algorithms*

- Kurz (DE): Pseudocode, Kontrollstrukturen, Felder, Modularisierung, Rekursion und Überführen iterativer in rekursive Algorithmen, zufallsgesteuerte Lösungen, Strategien Greedy und Teile-und-herrsche, Nebenläufigkeit und Semaphoren, einfache künstliche neuronale Netze (Multi-Layer-Perzeptron, Training und Validierung), überwachtes, unüberwachtes und verstärkendes Lernen.
- Kurz (EN): Pseudocode, control structures, arrays, modularisation, recursion and converting iterative to recursive algorithms, randomised solutions, strategies greedy and divide and conquer, concurrency and semaphores, simple artificial neural networks (multi-layer perceptron, training and validation), supervised, unsupervised and reinforcement learning.

### AD3 Algorithmen und Datenstrukturen: Datenstrukturen
*EN: Algorithms and data structures: data structures*

- Kurz (DE): Klassen und Objekte verwenden, Wörterbuch als abstrakter Datentyp, Operationen auf Listen und (balancierten) Bäumen, Listen und Bäume als Klassen implementieren, Effizienz von Listen und Bäumen vergleichen.
- Kurz (EN): Using classes and objects, dictionary as an abstract data type, operations on lists and (balanced) trees, implementing lists and trees as classes, comparing the efficiency of lists and trees.

## Jahrgangsstufe 12–13  
Jahrgangsstufe(n) im JSON: 12–13  
(Quelle: Fachanforderungen Informatik Sek. I und II, Juli 2021 (Archivfassung), Teil III (Sekundarstufe II), Qualifikationsphase; Link: https://www.fachanforderungen.de/)

> Qualifikationsphase der Oberstufe (Jahrgangsstufen 12 und 13). Datenbanken (DB) ab Qualifikationsphase 1, Softwareentwicklung (SE) in Qualifikationsphase 2; BK und AD aus der Einführungsphase werden weitergeführt (Codes dort). Eine Bindung an Halbjahre gibt es nicht. Archivfassung (2021).

### DB1 Datenbanken: relationale Datenbanken
*EN: Databases: relational databases*

- Kurz (DE): Tabellenstruktur aus einer Problemstellung, Kalkulationstabellen, SQL-Abfragen (select, from, where, Joins, Unterabfragen), Ändern von Datenbankinhalten (insert, delete, update), UML-Klassendiagramm und Datenbankschema ineinander überführen, Primär- und Fremdschlüssel, referenzielle Integrität, Redundanz und Anomalien, Datenbank und Views mit SQL erzeugen.
- Kurz (EN): Table structure from a problem, spreadsheets, SQL queries (select, from, where, joins, subqueries), changing database contents (insert, delete, update), converting between UML class diagram and database schema, primary and foreign keys, referential integrity, redundancy and anomalies, creating a database and views with SQL.

### DB2 Datenbanken: Big Data
*EN: Databases: big data*

- Kurz (DE): Grenzen relationaler Datenbanken (Performanz, Struktur), NoSQL und Wide-Column, Informationsgewinnung aus großen Datenmengen (Metadaten, Sensordaten), Map-Reduce, wirtschaftlicher Wert von Daten, Filterblasen und Meinungsbildung.
- Kurz (EN): Limits of relational databases (performance, structure), NoSQL and wide-column, extracting information from large data sets (metadata, sensor data), map-reduce, economic value of data, filter bubbles and opinion formation.

### SE1 Softwareentwicklung: Projektorganisation und Teamarbeit *(Methode)*
*EN: Software development: project organisation and teamwork*

- Kurz (DE): Anforderungsanalyse und Pflichtenheft, Mock-ups und User Stories, Vorgehensmodelle (Wasserfall, Spiral, agil), Zeit- und Arbeitspläne, Präsentation und Dokumentation, Versionsverwaltung.
- Kurz (EN): Requirements analysis and specification, mock-ups and user stories, process models (waterfall, spiral, agile), time and work plans, presentation and documentation, version control.

### SE2 Softwareentwicklung: Modellierung und Realisierung
*EN: Software development: modelling and implementation*

- Kurz (DE): Anwendungsfälle und Systemmodelle, UML-Diagramme (Anwendungsfall, Klassen, Sequenz, Zustand), Strukturmuster (Model-View-Controller, Observer, Client-Server), objektorientierte Implementierung mit Modularisierung, Tests (Unit- und Integrationstests), Wartung, Grenzen der Programmverifikation.
- Kurz (EN): Use cases and system models, UML diagrams (use case, class, sequence, state), structure patterns (model-view-controller, observer, client-server), object-oriented implementation with modularisation, tests (unit and integration tests), maintenance, limits of program verification.

# Teil C – JSON

Siehe `schleswig-holstein-gymnasium-informatik.json` (Format `StateCurriculum` aus `src/curriculum/lehrplaene/types.ts`; `simulations` überall leer, Fach `informatik`).

# Teil D – Lücken

- Prozessbezogene Kompetenzen, Leistungsbewertung, Abiturprüfung und der Anhang (Medienkompetenzen, Operatorenliste) sind nicht erfasst.
- Die Kompetenzen (D1 bis D25, I1 bis I21, A1 bis A21, N1 bis N22, BK1 bis BK20, AD1 bis AD20, DB1 bis DB17, SE1 bis SE13) sind je Unterbereich zu einem Eintrag verdichtet.
- Die Hinweise-Spalte (didaktische Empfehlungen) ist nur soweit berücksichtigt, wie sie Inhalte nennt.
- Für die Jahrgangsstufen 5/6 enthält die Datei keine gesonderten Anforderungen.

# Teil E – Unklarheiten

- Archivfassung 2021: Ob eine neuere Fassung gilt, ist nicht bekannt (Entwurf).
- Die Sekundarstufe I steht als eine Stufe 7–10, weil der Plan keine Jahrgangszuordnung enthält (wie bei Chemie in SH).
- Oberstufe: Einführungsphase als 11, Qualifikationsphase als 12–13 (wie bei Chemie). In der Einführungsphase stehen nur die Bereiche BK und AD; sie setzen sich in den Qualifikationsphasen fort (Spiralcurriculum), sind im JSON aber nur einmal (Stufe 11) geführt. DB gilt ab Qualifikationsphase 1, SE in Qualifikationsphase 2.
- Das grundlegende und das erhöhte Niveau sind im Plan nur durch graue Hinterlegung und Fettdruck unterschieden; im Text sind sie nicht zu erkennen. Die Zusammenfassungen unterscheiden sie daher nicht (alles Gelistete gilt mindestens für das erhöhte Niveau).
- Wie viel der Inhalte der Sekundarstufe I tatsächlich behandelt wird, hängt vom Stundenumfang ab (bis 16 Wochenstunden im Plan vorgesehen).
- Ob Informatik in 7–10 Pflicht- oder Wahlpflichtfach ist, steht nicht in der Datei; der Plan überlässt Beginn und Umfang den Schulen.
