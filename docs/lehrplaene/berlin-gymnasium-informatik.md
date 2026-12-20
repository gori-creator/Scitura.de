# Berlin · Gymnasium · Informatik – Lehrplan-Aufbereitung

# Teil A – Überblick

| Merkmal | Sekundarstufe I | Gymnasiale Oberstufe |
|---|---|---|
| Bundesland | Berlin | Berlin |
| Schulart | Gymnasium (Rahmenlehrplan Jahrgangsstufen 1–10, gemeinsam für Berlin und Brandenburg) | gymnasiale Oberstufe (gemeinsamer Rahmenlehrplan Berlin/Brandenburg) |
| Fach | Wahlpflichtfach Informatik 7–10 | Informatik, Grund- und Leistungskurs |
| Quelle | „Rahmenlehrplan Jahrgangsstufen 7–10, Teil C Informatik, Wahlpflichtfach“, gemeinsame Datei für Berlin und Brandenburg (Datei `Berlin-Brandenburg_Informatik_Gymnasium_Klasse_7-10_Teil_C.pdf`) | „Rahmenlehrplan für die gymnasiale Oberstufe, Teil C Informatik“ (Einführungsphase, Kerncurriculum Qualifikationsphase, Kurshalbjahre), LISUM Berlin / LISUM Brandenburg / L.I.S.A. Mecklenburg-Vorpommern; Berlin-Fassung 2022 (Datei `Berlin-Brandenburg_Informatik_Gymnasium_Oberstufe_Teil_C.pdf`) |
| Stand | in der Datei nicht angegeben | in Kraft 2006/2007 (Fachteil); Teile A und B gelten ab 2022/23 (Einführungsphase) bzw. 2023/24 (Qualifikationsphase); der Fachteil C Informatik ist noch nicht neu gefasst („Die fachlichen Vorgaben bleiben unverändert“) |
| Link | https://bildungsserver.berlin-brandenburg.de/ (Startseite; die Dateien enthalten keinen Direktlink) | ebenso |
| G8/G9 | G8 am Gymnasium (Abitur nach 12) | Kurshalbjahre 1–4 = Jahrgangsstufen 11/12 (wie bei Chemie) |
| Informatik Pflicht oder Wahl | **Wahlpflichtfach** in Jahrgangsstufen 7–10 (Titel der Datei); in Berlin ist der ITG Teil dieses Plans; für den „verkürzten gymnasialen Bildungsgang“ wird Wahlpflichtunterricht Informatik in Jahrgangsstufe 9 und 10 empfohlen | Wahl als Grund- oder Leistungskursfach |
| Informatik ab Klasse | **7** (Wahlpflicht 7–10) | Neubeginn in der Qualifikationsphase möglich (Zusatzkurse in-Z1/in-Z2) |
| Stunden | nicht angegeben | nicht angegeben |
| Struktur | zehn Themenfelder 3.1–3.10 (3.1–3.5 Pflichtthemen, 3.6–3.10 Wahlthemenfelder, mindestens eines wählen); Standards in Niveaustufen D–H, Gymnasium Jg. 7 = E bis Jg. 10 = H | Themenfelder 4.1–4.5 (Datenbanken, Rechner und Netze, Softwareentwicklung, Sprachen und Automaten, Informatik/Mensch/Gesellschaft) und Kurshalbjahre in-Z1 bis in-4 |

**Gemeinsamer Plan:** Berlin und Brandenburg haben für Sek I und Oberstufe denselben Rahmenlehrplan; die Dateien `berlin-gymnasium-informatik` und `brandenburg-gymnasium-informatik` sind inhaltlich gleich und unterscheiden sich nur in den länderspezifischen Hinweisen. **Berlin:** Informationstechnischer Grundkurs (ITG, Themenfelder 3.1–3.3) mit Niveaustufen D/E; Datenbanken (3.7) obligatorisch.

**Einführungsphase:** Die vier Themenbereiche der Einführungsphase (Grundlagen informatischen Arbeitens, Algorithmen und Softwareentwicklung, Datenbanken und Datenschutz, Computernetze) sind identisch mit den Empfehlungen für Wahlpflichtunterricht in Jg. 9/10 im verkürzten gymnasialen Bildungsgang; am Gymnasium (Abitur nach 12) übernimmt die Jahrgangsstufe 10 diese Rolle. Sie sind deshalb nicht im JSON (wie bei Chemie und Physik).

**Themen mit Simulationspotenzial:**

- Zahlensysteme, Rechnen mit Dualzahlen, ASCII/Unicode, QR-Code und Strichcode (3.4)
- Algorithmen und algorithmische Grundstrukturen, Schreibtischtest (3.5)
- Datenbanken: Tabellen, Abfragen (Projektion, Selektion, Join), Normalisierung (3.7, in-1)
- Raster- und Vektorgrafik, Farbmodelle, rekursive Grafiken (3.10)
- Schichtenmodelle, Client-Server und Protokolle (in-3)
- von-Neumann-Architektur, Registermaschine (in-3, Leistungskurs)
- Endliche Automaten, Grammatiken, Turingmaschine (in-3)
- Suchmaschinen (3.3), Kryptologie (Vertiefungsgebiet V2), Künstliche Intelligenz (V5)

# Teil B – Lehrplan im Detail

Erzeugt aus dem JSON (Teil C); Simulationen sind in diesem Auftrag noch nicht zugeordnet. 
Methoden-, Praktikums- und Projektthemen sind mit *(Methode)* markiert.

## Jahrgangsstufen 7–10 – Wahlpflichtfach Informatik  
Jahrgangsstufe(n) im JSON: 7–10  
(Quelle: Rahmenlehrplan Jahrgangsstufen 7–10, Teil C Informatik (Wahlpflichtfach), Kap. 3 Themen und Inhalte (Berlin und Brandenburg, gemeinsame Datei); Link: https://bildungsserver.berlin-brandenburg.de/)

> Wahlpflichtfach Informatik, Jahrgangsstufen 7–10 des gemeinsamen Rahmenlehrplans Berlin/Brandenburg; die Themenfelder sind keinen Einzeljahrgängen zugeordnet, nur Niveaustufen (Gymnasium: Jg. 7 = E, 8 = F, 9 = G, 10 = H). Die Codes sind die Themenfeld-Nummern 3.1–3.10 des Plans. Berlin: Die Themenfelder 3.1–3.3 bilden den Informationstechnischen Grundkurs (ITG, Niveaustufen D/E); aus den Wahlthemenfeldern 3.6–3.10 ist mindestens eines zu wählen, Datenbanken (3.7) ist in Berlin obligatorisch.

### 3.1 Standardsoftware
*EN: Standard software*

- Kurz (DE): Textverarbeitung, mindestens eine weitere Anwendung (Präsentation, Tabellenkalkulation oder Grafik), Browser und Hilfesysteme als Grundlage für Schule und Beruf.
- Kurz (EN): Word processing, at least one more application (presentation, spreadsheet or graphics), browser and help systems as a basis for school and work.

### 3.2 Informatiksysteme
*EN: Computer systems*

- Kurz (DE): Aufbau und Eigenschaften von Informatiksystemen, Hard- und Software bedienen, strukturierte Dateispeicherung, Datensicherheit, EVA-Prinzip, Netzwerkkommunikation; optional ein Physical-Computing-Projekt.
- Kurz (EN): Structure and properties of computer systems, operating hardware and software, structured file storage, data security, the IPO principle, network communication; optionally a physical computing project.

### 3.3 Leben in und mit vernetzten Systemen
*EN: Living in and with networked systems*

- Kurz (DE): Informationen gezielt beschaffen und bewerten, Suchmaschinen, Datenaustausch im Netzwerk, Datenschutz, Netiquette, rechtliche Grundlagen sowie Risiken wie Phishing und Überwachung.
- Kurz (EN): Finding and evaluating information, search engines, exchanging data in a network, data protection, netiquette, legal basics and risks such as phishing and surveillance.

### 3.4 Information und Daten
*EN: Information and data*

- Kurz (DE): Daten, Information und Nachricht, Sender-Empfänger-Modell, Codierung (ASCII, Unicode, Strichcode, QR-Code), Datensicherheit, Zahlensysteme und Rechnen mit Dualzahlen.
- Kurz (EN): Data, information and message, sender-receiver model, coding (ASCII, Unicode, barcode, QR code), data security, number systems and calculating with binary numbers.

### 3.5 Algorithmisches Problemlösen
*EN: Algorithmic problem solving*

- Kurz (DE): Eigenschaften und Darstellung von Algorithmen, algorithmische Grundstrukturen (Sequenz, Verzweigung, Wiederholung), Variablen und Prozeduren, Analysieren, Modifizieren und Implementieren, Grundlagen der Objektorientierung.
- Kurz (EN): Properties and representation of algorithms, basic algorithmic structures (sequence, branch, repetition), variables and procedures, analysing, modifying and implementing, basics of object orientation.

### 3.6 Geschichte der Informatik (Wahlthemenfeld)
*EN: History of computer science (elective topic field)*

- Kurz (DE): Bedeutende Persönlichkeiten und Rechenhilfsmittel, technische Entwicklung der Informationsübertragung und Rechentechnik, Wandel von Berufsfeldern.
- Kurz (EN): Important people and calculating aids, technical development of information transfer and computing, changing occupations.

### 3.7 Datenbanken (Wahlthemenfeld)
*EN: Databases (elective topic field)*

- Kurz (DE): Datensammlungen, Attribute mit Name, Typ und Wert, Datensätze suchen, einfügen, löschen und ändern, Datenbanken als Tabellen planen und verknüpfte Tabellen entwerfen.
- Kurz (EN): Data collections, attributes with name, type and value, finding, inserting, deleting and changing records, planning databases as tables and designing linked tables.

### 3.8 Projektmanagement (Wahlthemenfeld) *(Methode)*
*EN: Project management (elective topic field)*

- Kurz (DE): Planung und Durchführung eines Hard- oder Softwareprojekts, Teamarbeit, Projektplan und Vorgehensmodell.
- Kurz (EN): Planning and carrying out a hardware or software project, teamwork, project plan and process model.

### 3.9 Physical Computing (Wahlthemenfeld)
*EN: Physical computing (elective topic field)*

- Kurz (DE): Eingebettete Systeme, Sensoren und Aktoren, Mikrocontroller als Informatiksystem, einfache elektronische Schaltungen, Robotik.
- Kurz (EN): Embedded systems, sensors and actuators, microcontrollers as computer systems, simple electronic circuits, robotics.

### 3.10 Digitale Bilder und Visualisierung (Wahlthemenfeld)
*EN: Digital images and visualisation (elective topic field)*

- Kurz (DE): Digitalisierung von Bildern, Raster- und Vektorgrafik, Farbmodelle, Bildbearbeitung und -manipulation, softwaregenerierte Grafiken (z. B. Turtle-Grafik, rekursive Algorithmen).
- Kurz (EN): Digitising images, raster and vector graphics, colour models, image editing and manipulation, software-generated graphics (e.g. turtle graphics, recursive algorithms).

## Jahrgangsstufe 11 – Qualifikationsphase, Kurshalbjahre 1 und 2 (Grund- und Leistungskurs)  
Jahrgangsstufe(n) im JSON: 11  
(Quelle: Rahmenlehrplan für die gymnasiale Oberstufe, Teil C Informatik, Kap. 5 Kurshalbjahre; Link: https://bildungsserver.berlin-brandenburg.de/)

> Berlin/Brandenburg zählen die Qualifikationsphase mit Abitur nach 12: Kurshalbjahre 1 und 2 = Jahrgangsstufe 11 (Annahme wie bei Chemie). Wer Informatik neu beginnt, belegt im 1. und 2. Kurshalbjahr die Zusatzkurse in-Z1/in-Z2 und danach in-1/in-2. Grund- und Leistungskurs unterscheiden sich durch Zusatzinhalte, die in den Beschreibungen genannt sind. Der Fachteil stammt aus dem Rahmenlehrplan 2006 (Kerncurriculum, „Kurshalbjahre“).

### in-Z1 Einführung in die Informatik (neu beginnend, Kurshalbjahr 1)
*EN: Introduction to computer science (new start, half-year 1)*

- Kurz (DE): Zusatzkurs für den Neubeginn des Fachs: Schichtenarchitektur, von-Neumann-Architektur, Client-Server-Struktur und Protokolle, Einblicke in die Geschichte der Informatik; Überblick über Datenbanksysteme, Benutzung eines relationalen Systems, Datenschutz und Datensicherheit.
- Kurz (EN): Additional course for starting the subject: layered architecture, von Neumann architecture, client-server structure and protocols, insights into the history of computer science; overview of database systems, using a relational system, data protection and security.

### in-Z2 Programmentwicklung (neu beginnend, Kurshalbjahr 2)
*EN: Program development (new start, half-year 2)*

- Kurz (DE): Zusatzkurs für den Neubeginn: Grundlagen von objektorientierter Analyse, Entwurf und Programmierung (Klasse, Attribut, Methode, Instanz), Klassendiagramm, Struktogramm, Pseudocode, elementare Daten- und Steuerstrukturen, Software-Life-Cycle, Ergonomie.
- Kurz (EN): Additional course for starting the subject: basics of object-oriented analysis, design and programming (class, attribute, method, instance), class diagram, structure diagram, pseudocode, elementary data and control structures, software life cycle, ergonomics.

### in-1 Datenbanken und Softwareentwicklung I (Kurshalbjahr 1)
*EN: Databases and software development I (half-year 1)*

- Kurz (DE): Datenmodellierung, relationales Datenbankschema, Umsetzung in einem Datenbankmanagementsystem, Abfragen (Projektion, Selektion, Join), Datenschutz; Algorithmen und Datenstrukturen, objektorientierte Modellierung (UML-Klassendiagramme) und Programmierung, Syntax und Semantik (Syntaxdiagramme). Nur Leistungskurs: Normalisierung und ein weiteres Sprachparadigma (applikative Programmierung).
- Kurz (EN): Data modelling, relational database schema, implementation in a database management system, queries (projection, selection, join), data protection; algorithms and data structures, object-oriented modelling (UML class diagrams) and programming, syntax and semantics (syntax diagrams). Advanced course only: normalisation and a further language paradigm (applicative programming).

### in-2 Datenbanken und Softwareentwicklung II (Kurshalbjahr 2)
*EN: Databases and software development II (half-year 2)*

- Kurz (DE): Fortsetzung und Abschluss der Softwareentwicklung aus dem ersten Kurshalbjahr; je nach Vorhaben ist ein Tausch mit dem Themenbereich Datenbanken möglich.
- Kurz (EN): Continuation and completion of the software development from the first half-year; depending on the projects it can be swapped with the databases topic.

## Jahrgangsstufe 12 – Qualifikationsphase, Kurshalbjahre 3 und 4 (Grund- und Leistungskurs)  
Jahrgangsstufe(n) im JSON: 12  
(Quelle: Rahmenlehrplan für die gymnasiale Oberstufe, Teil C Informatik, Kap. 5 Kurshalbjahre; Link: https://bildungsserver.berlin-brandenburg.de/)

> Kurshalbjahre 3 und 4 = Jahrgangsstufe 12 (Annahme wie bei Chemie). Wer neu beginnt, belegt im 3. und 4. Kurshalbjahr die Kurse in-1 und in-2 (siehe Jahrgangsstufe 11).

### in-3 Grundlagen der Informatik und Vertiefungsgebiet (Kurshalbjahr 3)
*EN: Fundamentals of computer science and specialisation (half-year 3)*

- Kurz (DE): Rechner und Netze (Schichtenarchitektur, von-Neumann-Architektur, Client-Server, Protokolle) sowie Sprachen und Automaten (zustandsorientierte Modellierung, endliche Automaten, natürliche und formale Sprachen); Leistungskurs zusätzlich Grammatiken und formale Sprachen, Turingmaschine oder Registermaschine; dazu ein Vertiefungsgebiet.
- Kurz (EN): Computers and networks (layered architecture, von Neumann architecture, client-server, protocols) and languages and automata (state-oriented modelling, finite automata, natural and formal languages); advanced course additionally grammars and formal languages, Turing machine or register machine; plus one specialisation.
- Unterbereiche:
  - in-3.1 Rechner und Netze · *Computers and networks* – Schichtenarchitektur, von-Neumann-Architektur, Client-Server-Struktur und Protokolle. · *EN: Layered architecture, von Neumann architecture, client-server structure and protocols.*
  - in-3.2 Sprachen und Automaten · *Languages and automata* – Zustandsorientierte Modellierung, endliche Automaten, Vergleich natürlicher und formaler Sprachen; nur Leistungskurs: Grammatiken, Turingmaschine oder Registermaschine. · *EN: State-oriented modelling, finite automata, comparing natural and formal languages; advanced course only: grammars, Turing machine or register machine.*
  - in-3.3 Vertiefungsgebiet (V1–V9, eines wählen) · *Specialisation (V1–V9, choose one)* – Wahl eines Gebiets aus applikativer/deklarativer Programmierung, Kryptologie und Datensicherheit, Computergrafik, Computer-Netzen, Künstlicher Intelligenz, Technischer Informatik, maschinennaher Programmierung, Informatik und Gesellschaft (Grundkurs zusätzlich Theoretische Informatik). · *EN: Choice of one area from applicative/declarative programming, cryptology and data security, computer graphics, computer networks, artificial intelligence, technical computer science, low-level programming, computer science and society (basic course additionally theoretical computer science).*

### in-4 Softwareprojekt (Kurshalbjahr 4) *(Methode)*
*EN: Software project (half-year 4)*

- Kurz (DE): Projektarbeit zu einem neuen oder weitergeführten Thema nach dem Software-Life-Cycle, mindestens bis zum Prototyp, mit Anwenderperspektive und Ergonomie.
- Kurz (EN): Project work on a new or continued topic following the software life cycle, at least up to a prototype, with the user perspective and ergonomics.

# Teil C – JSON

Siehe `berlin-gymnasium-informatik.json` (Format `StateCurriculum` aus `src/curriculum/lehrplaene/types.ts`; `simulations` überall leer).

# Teil D – Lücken

- Die Einführungsphase (Themenbereiche für Wahlpflicht Jg. 9/10) ist nur in Teil A beschrieben, nicht im JSON.
- Der Fachteil C Informatik der Oberstufe stammt aus dem Rahmenlehrplan 2006; eine Neufassung liegt nicht vor.
- Stunden- bzw. Wochenstundenangaben fehlen in beiden Dateien.
- Die im Kerncurriculum der Oberstufe genannten Vertiefungsgebiete V1–V9 sind nur als Liste aufgeführt, ohne Inhalte; sie stehen deshalb nur in einer Kurzbeschreibung (in-3.3).
- Fachteil und Kerncurriculum nennen keine Kompetenzstufen je Kurshalbjahr; die Standards (Kap. 3) sind nicht als Lernbereiche erfasst.

# Teil E – Unklarheiten

- Jahrgangszuordnung der Oberstufe: Kurshalbjahre 1/2 = Jahrgangsstufe 11, 3/4 = Jahrgangsstufe 12 (Annahme wie bei Chemie, Abitur nach 12). Wer Informatik neu beginnt, belegt in-1/in-2 erst im 3./4. Kurshalbjahr; dies steht als Hinweis im JSON.
- Sek I: Der Plan gilt für Jahrgangsstufen 7–10; eine feinere Zuordnung zu Jahrgängen gibt es nicht. Das Themenfeld 3.1 (Standardsoftware) ist als eigener Lernbereich erfasst, hat aber kaum Simulationspotenzial.
- Das Wahlthemenfeld Projektmanagement (3.8) und das Softwareprojekt (in-4) sind als Methode gekennzeichnet.
- Wahlpflichtfach: Ob Informatik in Berlin am Gymnasium überhaupt angeboten wird, hängt von der Schule ab; der Plan legt nur den Rahmen fest.
