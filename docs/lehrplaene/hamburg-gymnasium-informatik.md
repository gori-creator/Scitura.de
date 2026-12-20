# Hamburg · Gymnasium · Informatik – Lehrplan-Aufbereitung

# Teil A – Überblick

| Merkmal | Sekundarstufe I | Studienstufe |
|---|---|---|
| Bundesland | Hamburg | Hamburg |
| Schulart | Gymnasium | Gymnasium, Studienstufe |
| Fach | Informatik 7–10 (Pflichtfach, Module M1–M5, MVS; Wahlpflichtmodule W1–W8) | Informatik, Studienstufe (Module S1, S2.1, S2.2, S3.1–S3.4) |
| Quelle | „Bildungsplan Gymnasium Sekundarstufe I, Informatik“, Freie und Hansestadt Hamburg, Behörde für Schule und Berufsbildung, Hamburg 2024 (Datei `Hamburg_Informatik_Gymnasium_Sek_I_Bildungsplan_2024.pdf`) | „Bildungsplan Studienstufe, Informatik“, Freie und Hansestadt Hamburg, Behörde für Schule und Berufsbildung, Hamburg 2022 (Datei `Hamburg_Informatik_Gymnasium_Studienstufe_2022.pdf`) |
| Stand | 2024 | 2022 |
| Link | https://www.hamburg.de/bildungsplaene | https://www.hamburg.de/bildungsplaene |
| G8/G9 | Sek I am Gymnasium bis Jahrgang 10; Studienstufe 11–12 (wie bei Chemie, aus dem Aufbau abgeleitet) | Studienstufe Jahrgang 11–12 |
| Informatik Pflicht oder Wahl | **Pflichtfach** in der Sek I mit insgesamt vier Wochenstunden (Plan, Kap. 2.3); Wahlpflichtmodule und schulische Schwerpunkte zusätzlich möglich | Informatik als Fach der Studienstufe mit grundlegendem und erhöhtem Niveau; Themenfelder 1 und 2 verbindlich, aus Themenfeld 3 ein Modul zu wählen |
| Informatik ab Klasse | **7** (Module für 7–10); baut auf Naturwissenschaften/Technik 5/6 und dem Sachunterricht auf | Studienstufe (Jahrgang 11–12) |
| Stunden | vier Wochenstunden in der Sek I insgesamt; keine Stunden je Modul angegeben | keine Stunden angegeben; Verteilung der Themenfelder auf Semester 1 bis 3 nur als Empfehlung |
| Struktur | fünf Pflichtmodule M1–M5 plus Modul MVS (Jg. 10), acht Wahlpflichtmodule W1–W8; je Modul Leitgedanken, Inhaltsbereiche, Fachbegriffe, fachinterne Bezüge | drei Themenfelder (Softwareentwicklung; Sicherheit in verteilten Systemen; Möglichkeiten und Grenzen von Informatiksystemen) mit sieben Modulen, vier Inhaltsbereiche I1–I4 und fünf prozessbezogene Kompetenzbereiche P1–P5; Inhalte des erhöhten Niveaus kursiv |

**Datenlage:** Beide Pläne liegen vor (Sek I 2024, Studienstufe 2022). Die Studienstufe nennt keine Stunden und nur grobe Semesterempfehlungen.

**Voraussetzung für Informatik als Abiturfach:** Mindestens ein Schulhalbjahr Informatik im Jahr vor der Studienstufe; im Jahrgang 10 gehören dazu das Modul MVS und eine Vertiefung von M3 (Textbasierte Programmierung).

**Themen mit Simulationspotenzial:**

- Binärzahlen, Dezimal–Binär-Umrechnung, Codierungen (W2, W7)
- Caesar-/Vigenère-Verschlüsselung, Häufigkeitsanalyse, Kasiski-Test (W2)
- Rechnernetze: Pakete, Adressierung, Router, Subnetze, DNS (M2)
- Neuronale Netze und Training (M5)
- Endliche Automaten (W8)
- Bild-Codierung, Rasterisierung, Lauflängencodierung (W7)
- SQL-Abfragen und Joins (MVS)
- Programmablauf mit Schleifen, Verzweigungen und Variablen (M1, M3)
- Studienstufe: Klassendiagramme und objektorientierte Programmierung; Schichtenmodell, Routing, RSA, Diffie-Hellman; Suchverfahren auf Graphen (Tiefen-, Breitensuche, Dijkstra, Prim, Kruskal, A*); Automaten und Grammatiken; neuronale Netze; Wachstums- und Systemdynamik-Simulationen

# Teil B – Lehrplan im Detail

Erzeugt aus dem JSON (Teil C); Simulationen sind in diesem Auftrag noch nicht zugeordnet. 
Methoden-, Praktikums- und Projektthemen sind mit *(Methode)* markiert.

## Jahrgangsstufen 7–10 – Informatik (Pflichtmodule und Wahlpflichtmodule)  
Jahrgangsstufe(n) im JSON: 7–10  
(Quelle: Bildungsplan Gymnasium Sekundarstufe I Informatik, Hamburg 2024, Kap. 2.3 Inhalte (Module M1–M5, MVS, W1–W8); Link: https://www.hamburg.de/bildungsplaene)

> Im Plan sind die Module für die Jahrgangsstufen 7–10 ohne genaue Zuordnung zu einzelnen Jahrgängen angegeben (Hinweise nur für Teilmodule: blockbasierte Programmierung eher 7/8, textbasierte eher 9/10, MVS in Jahrgang 10). Die Codes M1–M5, MVS und W1–W8 sind die Modulnummern des Plans. Pflichtmodule M1–M5, Wahlpflichtmodule W1–W8.

### M1 Blockbasierte Programmierung
*EN: Block-based programming*

- Kurz (DE): Pflichtmodul (Softwareentwicklung): elementare algorithmische Strukturen, Variablen und Datentypen, Schleifen, Verzweigungen sowie Wahrheitswerte und logische Operatoren in einer blockbasierten Umgebung; optional Funktionen und Projekte mit Mikrocontrollern.
- Kurz (EN): Compulsory module (software development): elementary algorithmic structures, variables and data types, loops, branches, truth values and logical operators in a block-based environment; optionally functions and microcontroller projects.

### M2 Kommunikation und Rechnernetze
*EN: Communication and computer networks*

- Kurz (DE): Pflichtmodul (Sicherheit in verteilten Systemen): Sender-Empfänger-Modell, Protokolle und Datenpakete, LAN und WLAN, Adressierung, Ping, Router, Gateway und Subnetz; komplexe Netze mit Client-Server-Prinzip, DNS, Cloud und IPv6.
- Kurz (EN): Compulsory module (security in distributed systems): sender-receiver model, protocols and data packets, LAN and WLAN, addressing, ping, router, gateway and subnet; complex networks with the client-server principle, DNS, cloud and IPv6.

### M3 Textbasierte Programmierung
*EN: Text-based programming*

- Kurz (DE): Pflichtmodul (Softwareentwicklung): Algorithmen beschreiben und formalisieren (Struktogramm, Programmablaufplan) und in einer textbasierten Sprache wie Python umsetzen; Variablen, Datentypen, Funktionen, Boolesche Ausdrücke, Testen; optional Listen, Dictionaries, Arrays.
- Kurz (EN): Compulsory module (software development): describing and formalising algorithms (structure diagrams, flowcharts) and implementing them in a text-based language such as Python; variables, data types, functions, Boolean expressions, testing; optionally lists, dictionaries, arrays.

### M4 Datenbanken und Datenschutz, Teil 1
*EN: Databases and data protection, part 1*

- Kurz (DE): Pflichtmodul (Datenkompetenz): Datenschutz als Freiheitsschutz mit den elementaren Prinzipien, Rechte von Betroffenen; einfache Abfragen und Änderungen an einer vorgegebenen Datenbank und Reflexion der gesellschaftlichen Folgen.
- Kurz (EN): Compulsory module (data literacy): data protection as protection of freedom with its basic principles, rights of data subjects; simple queries and changes on a given database and reflection on the social consequences.

### M5 Künstliche Intelligenz und Maschinelles Lernen
*EN: Artificial intelligence and machine learning*

- Kurz (DE): Pflichtmodul (Datenkompetenz): Neuronen und neuronale Netze, überwachtes und unüberwachtes Lernen, Modelle trainieren und trainierte Modelle anwenden; Möglichkeiten, Grenzen, ethische Fragen, Bias und Missbrauch von KI.
- Kurz (EN): Compulsory module (data literacy): neurons and neural networks, supervised and unsupervised learning, training models and applying trained models; possibilities, limits, ethical questions, bias and misuse of AI.

### MVS Datenbanken und Datenschutz, Teil 2 (Jahrgangsstufe 10)
*EN: Databases and data protection, part 2 (grade 10)*

- Kurz (DE): Vertiefungsmodul für Jahrgang 10, nötig als Voraussetzung für Informatik als Abiturfach: SQL-Abfragen (SELECT, WHERE, AND/OR, Join, Funktionen), Datenbanken modellieren (ER-Modell, Schlüssel, Kardinalitäten) und implementieren, Qualitätskriterien (Redundanz, Anomalien), Schutzziele des Datenschutzes.
- Kurz (EN): Deepening module for grade 10, a prerequisite for choosing computer science as an Abitur subject: SQL queries (SELECT, WHERE, AND/OR, join, functions), modelling databases (ER model, keys, cardinalities) and implementing them, quality criteria (redundancy, anomalies), protection goals of data protection.

### W1 Hardwareprogrammierung / Mikrocontroller (Wahlpflicht)
*EN: Hardware programming / microcontrollers (elective)*

- Kurz (DE): Aufbau von Mikroprozessorboards, analoges und digitales Ein-/Ausgeben, Sensoren und Aktoren steuern; einfache bis komplexere Hardwareprojekte mit blockbasierter oder textueller Programmierung.
- Kurz (EN): Structure of microprocessor boards, analogue and digital input/output, controlling sensors and actuators; simple to more complex hardware projects with block-based or text-based programming.

### W2 Codierung und Kryptologie (Wahlpflicht)
*EN: Coding and cryptology (elective)*

- Kurz (DE): Codierungen wie Morsecode, ASCII, QR-Code und Barcode, Binärsystem und Umrechnung Dezimal–Binär, Steganografie, klassische mono- und polyalphabetische Verschlüsselung, Häufigkeitsanalyse und Kasiski-Test.
- Kurz (EN): Codings such as Morse code, ASCII, QR code and barcodes, binary system and decimal–binary conversion, steganography, classical mono- and polyalphabetic encryption, frequency analysis and the Kasiski test.

### W3 Darstellung von Daten und Informationen im Internet (Wahlpflicht)
*EN: Presenting data and information on the internet (elective)*

- Kurz (DE): Trennung von Inhalt und Formatierung, HTML-Grundlagen und CSS, Hyperlinks und Pfade, Webdesign, Barrierefreiheit und Urheberrecht.
- Kurz (EN): Separating content and formatting, HTML basics and CSS, hyperlinks and paths, web design, accessibility and copyright.

### W4 3D-Modellierung (Wahlpflicht)
*EN: 3D modelling (elective)*

- Kurz (DE): Maßstab und Perspektive in 2D und 3D, einfache Formen erzeugen, kombinieren und manipulieren; Pixel und Polygon als Darstellungsmittel.
- Kurz (EN): Scale and perspective in 2D and 3D, creating, combining and manipulating simple shapes; pixels and polygons as means of representation.

### W5 Digitale Fertigung (Wahlpflicht)
*EN: Digital fabrication (elective)*

- Kurz (DE): Digitale Modelle erstellen und in Dateiformate überführen; optional 3D-Druck mit Slicing, Plotten und Lasern.
- Kurz (EN): Creating digital models and converting them to file formats; optionally 3D printing with slicing, plotting and laser cutting.

### W6 Robotik (Wahlpflicht)
*EN: Robotics (elective)*

- Kurz (DE): Roboter im Alltag, Sensoren und Aktoren, eigenen Roboter aufbauen und programmieren, Programme testen und optimieren; Möglichkeiten und Grenzen von Robotern.
- Kurz (EN): Robots in everyday life, sensors and actuators, building and programming your own robot, testing and optimising programs; possibilities and limits of robots.

### W7 Codierung, Bearbeitung und Kompression von Bildern und Grafiken (Wahlpflicht)
*EN: Coding, editing and compression of images and graphics (elective)*

- Kurz (DE): Pixelgrafiken (z. B. PBM/PPM), Auflösung, additive Farbmischung, Rasterisierung und Antialiasing, Vektorgrafiken (SVG); verlustfreie Kompression wie Lauflängencodierung und verlustbehaftete Verfahren.
- Kurz (EN): Pixel graphics (e.g. PBM/PPM), resolution, additive colour mixing, rasterisation and antialiasing, vector graphics (SVG); lossless compression such as run-length coding and lossy methods.

### W8 Zustandsorientierte Modellierung/Programmierung (Wahlpflicht)
*EN: State-oriented modelling/programming (elective)*

- Kurz (DE): Endliche Automaten mit Zuständen, Zustandsübergängen, Ein- und Ausgabe; Alltagsautomaten modellieren und mit Automaten programmieren.
- Kurz (EN): Finite automata with states, transitions, input and output; modelling everyday machines and programming with automata.

## Studienstufe, Jahrgangsstufen 11–12 – Informatik  
Jahrgangsstufe(n) im JSON: 11–12  
(Quelle: Bildungsplan Studienstufe Informatik, Freie und Hansestadt Hamburg, Behörde für Schule und Berufsbildung, Hamburg 2022, Kap. 2.2 Inhaltsbereiche und 2.3 Inhalte; Link: https://www.hamburg.de/bildungsplaene)

> Studienstufe (Jahrgänge 11–12, wie in der Chemie-Datei des Landes). Verbindlich sind Themenfeld 1 (S1, möglichst im 1. Semester) und Themenfeld 2 (S2.1 und S2.2, im 2. Semester) sowie ein Modul aus Themenfeld 3 (möglichst im 3. Semester); der Rest der Zeit ist frei. Kursiv gesetzte Inhalte des Plans (hier als „erhöhtes Niveau“ genannt) gelten nur für das erhöhte Anforderungsniveau. Die Codes sind eigene Kürzel nach den Modulnummern des Plans.

### I1 Anwendungsorientierung (Projekt, jedes Halbjahr) *(Methode)*
*EN: Application orientation (project, every half-year)*

- Kurz (DE): In jedem Halbjahr wird möglichst ein Anwendungskontext gewählt: Exploration, Analyse von Einsatzmöglichkeiten, Anwendungsfälle, Anforderungsbeschreibung, Implementierung eines eigenen Prototyps und Diskussion der Auswirkungen; verbindlich für alle Module.
- Kurz (EN): In each half-year one application context is chosen if possible: exploration, analysing possible uses, use cases, requirements, implementing a prototype and discussing the effects; mandatory for all modules.

### S1 Objektorientierte Modellierung und Implementierung (Themenfeld 1)
*EN: Object-oriented modelling and implementation (topic field 1)*

- Kurz (DE): Klassendiagramme (Klassen, Attribute, Methoden, Sichtbarkeit; Assoziation, Vererbung), Datentypen und Operationen (Zahlen, Wahrheitswerte, Text, Listen), Kontrollstrukturen, Gültigkeitsbereich, Verfahren wie Rekursion sowie Sortieren und Suchen, Kriterien guten Klassenentwurfs (Kopplung, Kohäsion), Tests und Fehlermeldungen, Bibliotheken; erhöhtes Niveau: Klassenhierarchie, Polymorphie, abstrakte Klassen, grafische Oberflächen mit Ereignissen, Aggregation, Komposition.
- Kurz (EN): Class diagrams (classes, attributes, methods, visibility; association, inheritance), data types and operations (numbers, Booleans, text, lists), control structures, scope, techniques such as recursion as well as sorting and searching, criteria for good class design (coupling, cohesion), tests and error messages, libraries; higher level: class hierarchy, polymorphism, abstract classes, graphical interfaces with events, aggregation, composition.

### S2.1 Verteilte Systeme (Themenfeld 2)
*EN: Distributed systems (topic field 2)*

- Kurz (DE): Schichtenmodell (TCP/IP), Datenfluss, Protokolle, Sequenzdiagramme, Netztopologien, Client-Server- und Peer-to-Peer-Prinzip, Aufbau von Internet, LAN und WLAN, Router und Switch, Fehlersuche, Sicherheit im Netz (Man-in-the-Middle, Phishing, Firewall, VPN), Datenschutzgesetz; erhöhtes Niveau: Routing mit Routing-Tabellen, Protokolle mit RFC-Auszügen.
- Kurz (EN): Layer model (TCP/IP), data flow, protocols, sequence diagrams, network topologies, client-server and peer-to-peer principle, structure of internet, LAN and WLAN, router and switch, troubleshooting, network security (man-in-the-middle, phishing, firewall, VPN), data protection law; higher level: routing with routing tables, protocols with RFC excerpts.

### S2.2 Sichere Kommunikation (Themenfeld 2)
*EN: Secure communication (topic field 2)*

- Kurz (DE): Symmetrische und asymmetrische Verschlüsselung, Kryptoanalyse (mono-/polyalphabetisch, Brute Force), Zertifikate und digitale Signatur (https), RSA mit kleinen Zahlen und Einwegfunktion, Kerckhoffs-Prinzip, Vertraulichkeit, Integrität, Authentizität, Implementierung eines Verfahrens; erhöhtes Niveau: Diffie-Hellman, funktionale Implementierung, Primzahlerzeugung, Zeitkomplexität der Faktorisierung.
- Kurz (EN): Symmetric and asymmetric encryption, cryptanalysis (mono-/polyalphabetic, brute force), certificates and digital signatures (https), RSA with small numbers and one-way functions, Kerckhoffs’s principle, confidentiality, integrity, authenticity, implementing a method; higher level: Diffie-Hellman, functional implementation, prime generation, time complexity of factoring.

### S3.1 Intelligente Suchverfahren (Themenfeld 3, Wahlmodul)
*EN: Intelligent search methods (topic field 3, elective module)*

- Kurz (DE): Teile und herrsche, Iteration, Suchraum als Graph, Tiefen- und Breitensuche, Backtracking, Heuristiken, Greedy-Algorithmen (Dijkstra, Prim, Kruskal), Datenstrukturen Liste und Baum, Rekursion und Endrekursion, O-Notation; erhöhtes Niveau: A*-Algorithmus, Grenzen der Berechenbarkeit, Zeitkomplexität.
- Kurz (EN): Divide and conquer, iteration, search space as a graph, depth-first and breadth-first search, backtracking, heuristics, greedy algorithms (Dijkstra, Prim, Kruskal), data structures list and tree, recursion and tail recursion, big-O notation; higher level: A* algorithm, limits of computability, time complexity.

### S3.2 Mensch-Maschine-Kommunikation (Themenfeld 3, Wahlmodul)
*EN: Human–machine communication (topic field 3, elective module)*

- Kurz (DE): Deterministischer endlicher Automat und seine Implementierung, Syntaxdiagramme und Produktionen, Grammatiken, reguläre, kontextfreie und kontextsensitive Sprachen, Vergleich natürlicher und formaler Sprachen, Mehrdeutigkeiten, Grenzen maschineller Sprachverarbeitung; erhöhtes Niveau: funktionale Modellierung, Akzeptor für eine Grammatik.
- Kurz (EN): Deterministic finite automaton and its implementation, syntax diagrams and productions, grammars, regular, context-free and context-sensitive languages, comparing natural and formal languages, ambiguities, limits of machine language processing; higher level: functional modelling, acceptor for a grammar.

### S3.3 Künstliche Intelligenz und maschinelles Lernen (Themenfeld 3, Wahlmodul)
*EN: Artificial intelligence and machine learning (topic field 3, elective module)*

- Kurz (DE): Überwachtes, unüberwachtes und Verstärkungslernen, Aktivierungsfunktionen, künstliche neuronale Netze (Trainieren, Testen, Gewichte variieren), Reflexion des Einsatzes, ethische Fragen (Diskriminierung durch Algorithmen); erhöhtes Niveau: Modellierung und Implementierung eines einschichtigen Netzes, Vergleich von Aktivierungsfunktionen.
- Kurz (EN): Supervised, unsupervised and reinforcement learning, activation functions, artificial neural networks (training, testing, varying weights), reflecting on use, ethical questions (discrimination by algorithms); higher level: modelling and implementing a single-layer network, comparing activation functions.

### S3.4 Simulation (Themenfeld 3, Wahlmodul)
*EN: Simulation (topic field 3, elective module)*

- Kurz (DE): Modellierung dynamischer Systeme mit Wirkungs- und Flussdiagrammen, kontinuierliche und diskrete Vorgänge, quantitative Zusammenhänge, Implementierung mit System-Dynamics-Software, Modellierungszyklus, Rückkopplung, lineares, beschränktes und logistisches Wachstum, Aussagekraft von Simulationen, numerische Verfahren (Euler-Cauchy, Runge-Kutta); erhöhtes Niveau: zelluläre Automaten, prozessorientierte und ereignisorientierte Simulation.
- Kurz (EN): Modelling dynamic systems with influence and flow diagrams, continuous and discrete processes, quantitative relations, implementation with system-dynamics software, modelling cycle, feedback, linear, limited and logistic growth, validity of simulations, numerical methods (Euler–Cauchy, Runge–Kutta); higher level: cellular automata, process- and event-oriented simulation.

# Teil C – JSON

Siehe `hamburg-gymnasium-informatik.json` (Format `StateCurriculum` aus `src/curriculum/lehrplaene/types.ts`; `simulations` überall leer).

# Teil D – Lücken

- Jahrgänge 5/6: Naturwissenschaften/Technik, kein Informatik-Plan geliefert; nicht erfasst (Unterstufe wird nicht verfolgt).
- Keine Stundenangaben je Modul im Plan der Sek I; die Studienstufe nennt gar keine Stunden.
- Die Umsetzungshilfen, Fachbegriffe, fachübergreifenden Bezüge und Leitperspektiven der Studienstufen-Module sind nicht einzeln erfasst; auch die Kompetenztabellen P1–P5 und D1–D5 nicht.
- Welches Modul aus Themenfeld 3 für das schriftliche Abitur gilt, legt laut Plan das „A-Heft“ fest; es liegt nicht vor.

# Teil E – Unklarheiten

- Jahrgangszuordnung Sek I: Der Plan ordnet die Module nur dem Bereich 7–10 zu; im JSON deshalb eine Stufe 7–10 (Annahme).
- „MVS“ wird im Plan nicht ausgeschrieben; im JSON als „Datenbanken und Datenschutz, Teil 2 (Jahrgangsstufe 10)“ bezeichnet. Der Modulname ist die Überschrift im Plan.
- Die Wahlpflichtmodule sind laut Plan optional (kein Pflichtinhalt), stehen aber als Lernbereiche im JSON.
- Studienstufe: Der Plan nennt keinen Jahrgang; Jahrgang 11–12 nach der Chemie-Datei des Landes. Die Codes S1, S2.1 bis S3.4 sind eigene Kürzel nach den Modulnummern; der Plan nummeriert die Module 1, 2.1, 2.2 und 3.1 bis 3.4 und nennt in den Querverweisen teils andere Nummern (3.2/3.3 für KI, 3.3 für Simulation); bei der Zuordnung gilt die Überschrift des Moduls.
- Die Übersicht der Inhaltsbereiche (I1 bis I4) und die Module überschneiden sich; I1 (Anwendungsorientierung) ist als Methode geführt, I2 bis I4 stehen in den Modulen. Grundlegendes und erhöhtes Niveau stehen im selben Eintrag.
