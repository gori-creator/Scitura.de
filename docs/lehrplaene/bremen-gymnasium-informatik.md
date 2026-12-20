# Bremen · Gymnasium · Informatik – Lehrplan-Aufbereitung

# Teil A – Überblick

| Merkmal | Sekundarstufe I | Gymnasiale Oberstufe |
|---|---|---|
| Bundesland | Bremen | Bremen |
| Schulart | Gymnasium (G8) | gymnasiale Oberstufe |
| Fach | Informatik Sek I (**Entwurf**) | Informatik, Qualifikationsphase (Grund- und Leistungsfach), **Archivfassung** |
| Quelle | „Auszug aus dem Entwurf zum Bildungsplan für das Fach Informatik in der Sekundarstufe I in Bremen, Arbeitsfassung für die Erprobung“ (Datei `Bremen_Informatik_Sekundarstufe_I_Entwurf_2026.pdf`); aus der Datei erfasst ist nur der Abschnitt „Inhaltsbezogene Kompetenzen Gymnasium (G8)“; die Teile Oberschule G-/E-Niveau und die Prozesskompetenzen und Operatoren sind nicht erfasst | „Bildungsplan Informatik, Gymnasiale Oberstufe, Qualifikationsphase“, Die Senatorin für Bildung und Wissenschaft, Freie Hansestadt Bremen (Datei `Bremen_Informatik_Gymnasium_Oberstufe_2009_Archiv.pdf`, 13 Seiten) |
| Stand | **Entwurf**, Mai 2026 (Vorversion April 2025) | **Archivfassung**, Stand 2009 |
| Link | https://www.bildung.bremen.de (Bezugsadresse der Datei: http://www.lis.bremen.de) | https://www.bildung.bremen.de |
| G8/G9 | Gymnasium (G8) laut Entwurf; Sek I am Gymnasium 5–9, Einführungsphase 10, Qualifikationsphase 11–12 (wie bei Chemie, aus dem Aufbau abgeleitet) | Qualifikationsphase 11–12; der Plan setzt Basiswissen aus Jahrgang 10 (Wahlpflichtfach Informatik, Einführungsphase) voraus |
| Informatik Pflicht oder Wahl | im Entwurf nicht angegeben (Niveaus „2-stündig“ und „4-stündig“) | Grundkurs oder Leistungsfach der Qualifikationsphase (Wahl); keine Pflicht |
| Informatik ab Klasse | im Entwurf nicht angegeben | Qualifikationsphase (Jahrgang 11–12) |
| Stunden | „2-stündig“ bzw. „4-stündig“ (Zusatz) je Untermodul; keine Stunden je Modul | keine Stunden angegeben |
| Struktur | vier Module mit je drei Untermodulen; je Untermodul Kompetenzen (Basis „2-stündig“, Zusatz „4-stündig“) und Begriffe | acht Themenbereiche mit Inhalten, Standards (Grundkurs) und Hinweisen zum erhöhten Niveau; Fachkonferenz legt Halbjahreskurse fest; Liste der Operatoren im Anhang |

**Themen mit Simulationspotenzial:**

- EVA-S-Prinzip und Aufbau von Digitalrechnern
- Binärsystem und Bitmuster, QR-Code und Barcode mit Fehlertoleranz, Pixelgrafik
- Verlustfreie und verlustbehaftete Kompression
- Caesar-Verschlüsselung und Alberti-Scheibe, Steganografie
- Aufbau des Internets (Client, Server, Router, DNS)
- Visuelle Programmierung in einer Miniwelt, Schleifen und Verzweigungen
- Maschinelles Lernen, Klassifikator, Entscheidungsbaum, Overfitting
- Oberstufe: Sortier- und Suchverfahren, Rekursion, Datenbanken (ER, SQL, Normalisierung), Automaten und Grammatiken (Chomsky), Schaltnetze und Zahlensysteme, Rucksack-, Handlungsreisenden- und Acht-Damen-Problem, Graphensuche, Verschlüsselung

**Datenlage:** Sek I nur als Entwurf (2026), Oberstufe nur als Archivfassung (2009); beide sind nicht auf dem gleichen Stand.

# Teil B – Lehrplan im Detail

Erzeugt aus dem JSON (Teil C); Simulationen sind in diesem Auftrag noch nicht zugeordnet. 
Methoden-, Praktikums- und Projektthemen sind mit *(Methode)* markiert.

## Jahrgangsstufen 7–9 – Informatik (Entwurf)  
Jahrgangsstufe(n) im JSON: 7–9  
(Quelle: Entwurf zum Bildungsplan Informatik Sekundarstufe I Bremen, Arbeitsfassung für die Erprobung, Stand Mai 2026, Abschnitt „Inhaltsbezogene Kompetenzen Gymnasium (G8)“, Module 1–4; Link: https://www.bildung.bremen.de)

> ENTWURF (Arbeitsfassung für die Erprobung, Stand Mai 2026): Die Module gelten für das Gymnasium (G8), sind aber ohne Jahrgangszuordnung angegeben; die Stufe 7–9 ist eine Annahme. Jedes Untermodul hat einen Basisteil („2-stündig“) und einen Zusatz für „4-stündig“. Die Codes sind die Nummern der Module und Untermodule im Entwurf.

### 1 Informatiksysteme
*EN: Computer systems*

- Kurz (DE): Prinzip von Eingabe, Verarbeitung, Ausgabe und Speicherung, Hardware und Speicher, Aufbau des Internets.
- Kurz (EN): Principle of input, processing, output and storage, hardware and storage, structure of the internet.
- Unterbereiche:
  - 1.1 Digitalrechner · *Digital computers* – EVA-S-Prinzip (Eingabe, Verarbeitung, Ausgabe, Speicherung) und verschiedene Arten von Digitalrechnern. · *EN: The IPO-S principle (input, processing, output, storage) and different kinds of digital computers.*
  - 1.2 Aufbau und Funktion von Informatiksystemen · *Structure and function of computer systems* – Hardwarekomponenten und ihre Funktionen, Speicherorte und -medien; für das 4-stündige Niveau auch die lokale Infrastruktur zur Datenübertragung. · *EN: Hardware components and their functions, storage places and media; at the 4-hour level also the local infrastructure for data transmission.*
  - 1.3 Das Internet · *The internet* – Dezentraler Aufbau des Internets mit Client, Server, Router, DNS und Protokoll; Internet als Infrastruktur und als Sammlung von Diensten. · *EN: Decentralised structure of the internet with client, server, router, DNS and protocol; the internet as infrastructure and as a collection of services.*

### 2 Daten und Information
*EN: Data and information*

- Kurz (DE): Darstellung von Daten, Binärsystem, Bitmuster, grafische Codes, Pixelgrafik; Kompression, Steganografie und einfache Verschlüsselung; Entwicklung der Mensch-Maschine-Interaktion.
- Kurz (EN): Representing data, binary system, bit patterns, graphical codes, pixel graphics; compression, steganography and simple encryption; development of human-machine interaction.
- Unterbereiche:
  - 2.1 Darstellen von Daten · *Representing data* – Digital und analog, Codieren und Decodieren nach vorgegebenem Verfahren; im 4-stündigen Niveau verlustfreie und verlustbehaftete Kompression und eigene Codierungsverfahren. · *EN: Digital and analogue, encoding and decoding with a given method; at the 4-hour level lossless and lossy compression and designing your own coding methods.*
  - 2.2 Darstellungsformen von Daten · *Forms of representing data* – Binärsystem, Umwandlung von Dezimalzahlen und Buchstaben in Bitmuster, 1D- und 2D-Codes mit Fehlertoleranz, Signal–Nachricht–Information, Pixelgrafiken; im 4-stündigen Niveau Mobilfunknetz, Steganografie, Caesar-Verschlüsselung und Alberti-Scheibe. · *EN: Binary system, converting decimal numbers and letters into bit patterns, 1D and 2D codes with error tolerance, signal–message–information, pixel graphics; at the 4-hour level mobile networks, steganography, Caesar encryption and the Alberti disc.*
  - 2.3 Weichenstellungen der Informationsverarbeitung · *Milestones of information processing* – Stationen der Mensch-Maschine-Interaktion (grafische Benutzeroberfläche, Gestensteuerung, Sprach- und Bilderkennung), Einfluss des Internets, (ethical) Hacking; im 4-stündigen Niveau Augmented, Mixed und Virtual Reality. · *EN: Milestones of human-machine interaction (graphical user interface, gesture control, speech and image recognition), influence of the internet, (ethical) hacking; at the 4-hour level augmented, mixed and virtual reality.*

### 3 Programmierung, Algorithmen und Automatisierung
*EN: Programming, algorithms and automation*

- Kurz (DE): Visuelle Programmierung mit Anweisung, Sequenz, Schleife, Verzweigung und Variable in einer Miniwelt und mit Einplatinenrechner; Algorithmen beschreiben und darstellen, Grenzen von Algorithmen und KI; Automatisierung, im 4-stündigen Niveau auch Internet der Dinge, maschinelles Lernen und Entscheidungsbäume.
- Kurz (EN): Visual programming with statement, sequence, loop, branch and variable in a mini-world and with a single-board computer; describing and representing algorithms, limits of algorithms and AI; automation, at the 4-hour level also the internet of things, machine learning and decision trees.
- Unterbereiche:
  - 3.1 Einstieg in die Programmierung · *Introduction to programming* – Programme in einer visuellen Sprache entwickeln, testen und Fehler beheben, Sensoren und Aktoren am Einplatinenrechner steuern; im 4-stündigen Niveau Listen und maschinelles Lernen mit vortrainierten und selbst trainierten Modellen. · *EN: Developing and testing programs in a visual language and fixing errors, controlling sensors and actuators with a single-board computer; at the 4-hour level lists and machine learning with pre-trained and self-trained models.*
  - 3.2 Einfache Algorithmen · *Simple algorithms* – Abläufe als Algorithmen in Alltagssprache und als Diagramm darstellen, Algorithmus mit Kontrollstrukturen entwerfen, Grenzen von Algorithmen und von KI an Beispielen erläutern. · *EN: Describing procedures as algorithms in everyday language and as diagrams, designing an algorithm with control structures, explaining the limits of algorithms and of AI with examples.*
  - 3.3 Automatisierung · *Automation* – Kleine Szenen mit interagierenden Objekten in einer Miniwelt programmieren; im 4-stündigen Niveau Internet der Dinge, einfacher Klassifikator, Entscheidungsbaum, Overfitting und Einfluss der Trainingsdaten. · *EN: Programming small scenes with interacting objects in a mini-world; at the 4-hour level internet of things, a simple classifier, decision tree, overfitting and the influence of training data.*

### 4 Informatik, Mensch und Gesellschaft
*EN: Computer science, people and society*

- Kurz (DE): Informatiksysteme und KI im Alltag und in der Arbeitswelt, Datenschutz und Datensparsamkeit, Cookies und Big Data, Digitalisierung der Verwaltung.
- Kurz (EN): Computer systems and AI in everyday life and the world of work, data protection and data minimisation, cookies and big data, digitalisation of administration.
- Unterbereiche:
  - 4.1 Anwendungsbereiche der Informatik · *Application areas of computer science* – Informatiksysteme und KI im Alltag entdecken und ihren Einfluss beschreiben; im 4-stündigen Niveau Einfluss auf die Arbeitswelt und Design Thinking. · *EN: Discovering computer systems and AI in everyday life and describing their influence; at the 4-hour level influence on the world of work and design thinking.*
  - 4.2 Grundlagen des Datenschutzes · *Fundamentals of data protection* – Rechtlicher Rahmen (informationelle Selbstbestimmung, DSGVO, Datensparsamkeit, AGB), Verschlüsselung; im 4-stündigen Niveau Daten bei Mobilfunk, Messengern, Suchmaschinen und Chatbots sowie Filtern und Sortieren von Datensammlungen. · *EN: Legal framework (informational self-determination, GDPR, data minimisation, terms and conditions), encryption; at the 4-hour level data from mobile networks, messengers, search engines and chatbots and filtering and sorting data collections.*
  - 4.3 Wechselwirkung der Informationsverarbeitung mit der Gesellschaft · *Interaction of information processing with society* – Vorstellungen und Ängste zu KI, Einfluss der Digitalisierung auf Arbeitswelt und Verwaltung (Digital First), Interessen bei der Gestaltung von Informatiksystemen. · *EN: Ideas and fears about AI, influence of digitalisation on the world of work and administration (digital first), interests in the design of computer systems.*

## Qualifikationsphase, Jahrgangsstufen 11–12 – Informatik (Archivfassung 2009)  
Jahrgangsstufe(n) im JSON: 11–12  
(Quelle: Bildungsplan Informatik, Gymnasiale Oberstufe, Qualifikationsphase, Die Senatorin für Bildung und Wissenschaft, Freie Hansestadt Bremen, Stand 2009 (Archivfassung), Kap. 2 Themen und Inhalte; Link: https://www.bildung.bremen.de)

> ARCHIVFASSUNG (2009), Qualifikationsphase (Jahrgänge 11–12, wie bei Chemie in Bremen). Acht Themenbereiche; es gibt keinen Themenkanon, die Fachkonferenzen legen Halbjahreskurse fest. Für einen Grundkurs kann auf einen der drei mit Stern markierten Bereiche (Q6, Q7, Q8) verzichtet werden. Das Leistungsfach hat die gleichen Standards auf erhöhtem Niveau (mehr Themen, mehr Modellierungstechniken, Prolog und Scheme als Beispiele). Die Codes Q1 bis Q8 sind eigene Kürzel.

### Q1 Informatik und Gesellschaft, Datenschutz und Datensicherheit
*EN: Computer science and society, data protection and security*

- Kurz (DE): Bedeutung der Informationstechnik für Gesellschaft und andere Fächer (Möglichkeiten, Grenzen, Risiken), Sicherheit im Netz und Schutz lokaler Netze, Vertraulichkeit, Integrität und Authentizität von Kommunikation, ethische und soziale Standards bei der Gestaltung (Barrierefreiheit, Softwareergonomie), Kryptologie mit symmetrischen und asymmetrischen Verfahren, Gesetzesgrundlagen.
- Kurz (EN): Importance of information technology for society and other subjects (possibilities, limits, risks), network security and protecting local networks, confidentiality, integrity and authenticity of communication, ethical and social standards in design (accessibility, software ergonomics), cryptology with symmetric and asymmetric methods, legal foundations.

### Q2 Algorithmen und Datenstrukturen
*EN: Algorithms and data structures*

- Kurz (DE): Algorithmusbegriff und Darstellungsformen, Standarddatentypen, einfache und höhere Datenstrukturen, Iteration und Rekursion, Sortier- und Suchverfahren, Bewertung von Algorithmen nach Zeit- und Speicheraufwand.
- Kurz (EN): Concept of an algorithm and ways to represent it, standard data types, simple and higher data structures, iteration and recursion, sorting and search methods, evaluating algorithms by time and memory cost.

### Q3 Imperative Programmierung
*EN: Imperative programming*

- Kurz (DE): Variablen, Konstanten, Operatoren und Kontrollstrukturen in einer Script- oder Programmiersprache, abstrakte Datentypen, Prozeduren und Funktionen, Parameterkonzept, systematisches Testen und Fehlersuche.
- Kurz (EN): Variables, constants, operators and control structures in a scripting or programming language, abstract data types, procedures and functions, parameter concept, systematic testing and debugging.

### Q4 Objektorientierte Modellierung und Programmierung
*EN: Object-oriented modelling and programming*

- Kurz (DE): Klassen, Objekte, Attribute, Methoden, Phasen OOA, OOD und OOP, Klassendiagramme (UML), Beziehungen zwischen Klassen, Datenkapselung, Vererbung, Polymorphie, Phasen des Softwareentwicklungsprozesses, Gestaltung von Benutzungsschnittstellen und Gebrauchstauglichkeit.
- Kurz (EN): Classes, objects, attributes, methods, phases OOA, OOD and OOP, class diagrams (UML), relations between classes, encapsulation, inheritance, polymorphism, phases of the software development process, designing user interfaces and usability.

### Q5 Dateien und Datenbanken
*EN: Files and databases*

- Kurz (DE): Standardoperationen auf Dateien, Datenbankmodelle, Datenbankentwurf mit ER- und Relationenmodell, Anomalien und Normalisierung, SQL-Abfragen in Verbindung mit Relationenalgebra.
- Kurz (EN): Standard operations on files, database models, database design with ER and relational model, anomalies and normalisation, SQL queries together with relational algebra.

### Q6 Sprachen und Automaten (für den Grundkurs verzichtbar)
*EN: Languages and automata (can be omitted in the basic course)*

- Kurz (DE): Syntax und Semantik natürlicher und formaler Sprachen, Sprachen und Grammatiken, Chomsky-Hierarchie, Automatenmodelle und zustandsorientierte Modellierung, Grenzen der Berechenbarkeit.
- Kurz (EN): Syntax and semantics of natural and formal languages, languages and grammars, Chomsky hierarchy, automaton models and state-based modelling, limits of computability.

### Q7 Technische Informatik und Verteilte Systeme (für den Grundkurs verzichtbar)
*EN: Technical computer science and distributed systems (can be omitted in the basic course)*

- Kurz (DE): Repräsentation von Information, Zahlensysteme, Rechenschaltungen und weitere Schaltnetze, Schaltwerke und endliche Automaten, Mikrocomputersysteme, Prinzip des von-Neumann-Rechners, Netzwerktypen, Adressierung, Protokolle, Schichtenmodell, einfache Client-Server-Lösungen.
- Kurz (EN): Representation of information, number systems, arithmetic circuits and other combinational circuits, sequential circuits and finite automata, microcomputer systems, von Neumann principle, network types, addressing, protocols, layer model, simple client-server solutions.

### Q8 Spezielle Algorithmen und dynamische Datenstrukturen (für den Grundkurs verzichtbar)
*EN: Special algorithms and dynamic data structures (can be omitted in the basic course)*

- Kurz (DE): Spezielle Algorithmen (Rucksackproblem, Handlungsreisender, Acht-Damen-Problem), Listen, Schlangen, Stapel, Bäume, Graphen, Suchstrategien in Graphen, Operationen auf dynamischen Datenstrukturen.
- Kurz (EN): Special algorithms (knapsack problem, travelling salesman, eight queens), lists, queues, stacks, trees, graphs, search strategies in graphs, operations on dynamic data structures.

# Teil C – JSON

Siehe `bremen-gymnasium-informatik.json` (Format `StateCurriculum` aus `src/curriculum/lehrplaene/types.ts`; `simulations` überall leer).

# Teil D – Lücken

- Oberstufe: nur die **Archivfassung von 2009** liegt vor; ob ein neuerer Plan gilt, ist nicht geprüft. Der Plan nennt keine Stunden; Standards, Operatoren und Leistungsbewertung sind nicht einzeln erfasst, nur die Themenbereiche.
- Sek I ist ein **Entwurf (Mai 2026)** und noch nicht verbindlich; bitte vor Verwendung gegen die endgültige Fassung prüfen.
- Aus der Datei sind nur die Gymnasiums-Module erfasst; Jahrgangsstufen 5/6 sind nicht getrennt ausgewiesen.
- Der Entwurf nennt keine Jahrgangszuordnung, keine Stunden je Modul und nicht, ob Informatik Pflicht- oder Wahlfach ist.

# Teil E – Unklarheiten

- Jahrgangszuordnung (7–9) ist eine Annahme: Der Entwurf nennt für das Gymnasium (G8) keine Jahrgänge. Die Sek I am Bremer Gymnasium umfasst nach dem Chemie-Plan 5–9; ob Informatik schon in 5/6 beginnt, ist offen.
- Entwurf, bitte am Lehrplan prüfen: Inhalte und Zuordnung zu „2-stündig“ bzw. „4-stündig“ können sich bis zur Endfassung ändern.
- „4-stündig“ ist im Entwurf nicht erläutert (vermutlich Wahlpflichtniveau mit mehr Wochenstunden); die Zusatzinhalte stehen deshalb in den Kurzbeschreibungen „im 4-stündigen Niveau“.
- Oberstufe: Der Plan nennt keine Jahrgänge; Qualifikationsphase 11–12 nach der Chemie-Datei des Landes. Grund- und Leistungsfach stehen im selben Eintrag; die Standards gelten für den Grundkurs, das Leistungsfach hat die gleichen Ziele mit erhöhtem Anspruch (Prolog, Scheme als Beispiele).
- Der Plan verlangt keinen Kanon; die Zuordnung der Themenbereiche zu Halbjahren legen die Schulen fest. Die Sternmarkierung (Q6 bis Q8) ist so zu lesen: Für einen Grundkurs darf einer dieser drei Bereiche entfallen.
- Im Text steht „Einführungsphase“ für die Voraussetzungen; die Einführungsphase selbst ist nicht beschrieben und hier nicht erfasst.
