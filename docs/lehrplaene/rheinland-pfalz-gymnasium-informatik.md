# Rheinland-Pfalz · Gymnasium · Informatik – Lehrplan-Aufbereitung

# Teil A – Überblick

| Merkmal | Sekundarstufe I | Gymnasiale Oberstufe |
|---|---|---|
| Bundesland | Rheinland-Pfalz | Rheinland-Pfalz |
| Schulart | Klasse 7/8: Lehrplanentwurf 2026 ohne Schulartangabe; Klasse 9/10: Entwurf für **Informatik-Profil-Schulen (IPS)** | Gymnasium (Mainzer Studienstufe) |
| Fach | Informatik: Entwurf 7/8 (vier Leitthemen) und Entwurf 9/10 (fünf Inhaltsbereiche) | Informatik, Grundfach und Leistungsfach |
| Quelle | (1) „Lehrplanentwurf Informatik, Vorläufige Arbeitsgrundlage für den Informatikunterricht in Klasse 7/8“ (Datei `Rheinland-Pfalz_Informatik_Sek_I_Lehrplanentwurf_Klasse_7-8_2026.pdf`, 13 Seiten); (2) „Lehrplanentwurf – Informatik Sekundarstufe I für IPS“, Vorwort (Datei `Rheinland-Pfalz_Informatik_IPS_Entwurf_Vorwort_2025.pdf`); (3) „Inhaltsbereiche Jahrgangsstufen 9 und 10“ (Datei `Rheinland-Pfalz_Informatik_IPS_Entwurf_Klasse_9-10_2025.pdf`) | „Lehrplan Informatik, Grund- und Leistungsfach, Einführungsphase und Qualifikationsphase der gymnasialen Oberstufe (Mainzer Studienstufe)“ (Datei `Rheinland-Pfalz_Informatik_Gymnasium_Oberstufe_Archiv.pdf`) |
| Stand | 7/8: **Entwurf**, Stand 18.05.2026; 9/10: **Entwurf**, Stand 07.05.2025 | **Archivfassung**; die Datei nennt kein Datum (die Quellenangaben verweisen auf die EPA Informatik von 2004) |
| Link | https://bm.rlp.de/ (Startseite des Ministeriums; in den Dateien ist kein Link genannt) | ebenso |
| G8/G9 | G9 (wie bei Chemie, Annahme) | Jahrgangsstufen 11–13 (wie bei Chemie in RP) |
| Pflicht/Wahl | Laut Vorwort wird ein verpflichtender Informatikunterricht in der Sek I **ab dem Schuljahr 2028/29** verabschiedet; bis dahin Informatik als Profil an IPS; Einzelheiten zum Pflichtfach stehen nicht in den Dateien | Grundfach oder Leistungsfach; das Leistungsfach setzt Informatik als Wahlfach oder Wahlpflichtfach in den beiden Klassenstufen davor voraus (Ausnahmen entscheidet die Schulleitung) |
| Stunden | 7/8: Ansatz je Leitthema 20, 12, 14 und 14 Stunden (zusammen 60) | im Plan keine Zeitansätze |
| Struktur | 7/8: vier Leitthemen mit drei Niveaustufen (elementar, aufbauend, vertiefend); 9/10: fünf Inhaltsbereiche (Algorithmen; Informatik, Mensch und Gesellschaft; Informatiksysteme und Netze; Information und Daten; Sprachen und Automaten) mit Kontexten | Grundfach: 6 Inhaltsbereiche; Leistungsfach: 9 Inhaltsbereiche mit „verbindlichen Inhalten“ und Hinweisen; im Grundfach auch Addita |

**Hinweis zu den Entwürfen:** Das Vorwort von 2025 nennt vier Entwürfe (Stufe 5, Stufe 6, 7/8, 9/10); vorliegend sind jetzt 7/8 und 9/10, die Stufen 5 und 6 fehlen weiterhin. Das Vorwort kündigt Anpassungen des Kompetenzmodells, des Layouts und einen noch zu erarbeitenden Lehrplan des Pflichtfachs an; **alle Angaben der Sek. I sind Entwurf, bitte am Lehrplan prüfen.** Der Inhaltsbereich „Sprachen und Automaten“ ist in 9/10 nicht Schwerpunkt (nur Kompetenz SA-2 wird in den genannten Abschnitten erworben).

**Datenlage:** Der Entwurf 7/8 (Mai 2026) ist neuer als der Entwurf 9/10 (Mai 2025); beide folgen den Bildungsstandards der Gesellschaft für Informatik (7/8 laut Text die Fassung von 2025). Die Oberstufe ist ein älterer Plan (Archiv); sein Aufbau (Inhaltsbereiche mit verbindlichen Inhalten) unterscheidet sich vom Aufbau der Entwürfe.

**Kontexte des Entwurfs 9/10:** Spacebug (textuelles Programmieren), Neuron, Der plappernde stochastische Papagei (LLM), Das Internet der Dinge, Mein digitaler CO2-Fußabdruck, Meine Daten aber sicher, Mit Strom rechnen und speichern, Die Welt im Modell.

**Themen mit Simulationspotenzial:**
- blockbasiertes Programmieren mit Wiederholung, Fallunterscheidung, Variablen (7/8); textuelles Programmieren (9/10)
- Aufbau des Internets, Client und Server, Protokoll (7/8)
- Bit, Byte, Pixel und RGB, Auflösung, Skytale, Caesar und Brute Force (7/8)
- Logikgatter (NOT, AND, OR, XOR), Schaltungen zum Rechnen und Speichern
- künstliches Neuron: Schwellenwert, Kantengewichte, überwachtes Lernen; n-Gramm-Sprachmodell
- symmetrische und asymmetrische Verschlüsselung, digitale Signatur
- Datenbanken mit mehreren Tabellen, SQL, Primär- und Fremdschlüssel
- Oberstufe: Registermaschine und Assembler, Schaltnetze und Schaltwerke, Automaten, Turingmaschine, Halteproblem, exponentieller Aufwand, Zustandsmodelle

# Teil B – Lehrplan im Detail

Erzeugt aus dem JSON (Teil C); Simulationen sind in diesem Auftrag noch nicht zugeordnet. 
Methoden-, Praktikums- und Projektthemen sind mit *(Methode)* markiert.

## Jahrgangsstufe 7–8 – Informatik (Entwurf 2026)  
Jahrgangsstufe(n) im JSON: 7–8  
(Quelle: Lehrplanentwurf Informatik Klasse 7/8, Vorläufige Arbeitsgrundlage, Stand 18.05.2026 (ENTWURF); Link: https://bm.rlp.de/)

> ENTWURF (Stand 18.05.2026), vorläufige Arbeitsgrundlage für den Informatikunterricht in Klasse 7/8; vier Leitthemen (statt Inhaltsbereichen), je Thema drei Niveaustufen (elementar, aufbauend, vertiefend; Berufsreife bis „aufbauend“, Sekundarabschluss I alle drei). Zeitansatz zusammen 60 Stunden. Der Entwurf nennt keine Schulart; es wird angenommen, dass er für die Schulen gilt, an denen das Fach unterrichtet wird (siehe Teil E). Codes sind eigene Kürzel; bitte am Lehrplan prüfen.

### LT1 Von der Idee zum Code(n)
*EN: From idea to code*

- Kurz (DE): Handlungsabläufe aus dem Alltag Schritt für Schritt ausführen, in Einzelschritte zerlegen und formal darstellen (Pseudocode, Flussdiagramm), einfache Programme mit Wiederholungen, Fallunterscheidungen und Variablen in einer blockbasierten Umgebung, auch mit Mikrocontroller und Sensor; EVA-Prinzip an Informatiksystemen. Ansatz im Entwurf: 20 Stunden.
- Kurz (EN): Carrying out everyday procedures step by step, splitting them into single steps and representing them formally (pseudocode, flow chart), simple programs with loops, branches and variables in a block-based environment, also with microcontroller and sensor; IPO principle in computer systems. Approach in the draft: 20 hours.

### LT2 Im Netz
*EN: On the network*

- Kurz (DE): Dezentraler Aufbau des Internets, Unterschied zwischen Infrastruktur und Diensten (WWW, soziale Netzwerke), Ablauf Client – Server (Webseitenaufruf, Nachricht), Sender, Empfänger, Nachricht und Vereinbarungen als Protokoll, Abhängigkeiten von digitalen Netzen, eigenes Mediennutzungsverhalten und Suchtkriterien. Ansatz im Entwurf: 12 Stunden.
- Kurz (EN): Decentralised structure of the internet, difference between infrastructure and services (WWW, social networks), client–server sequence (page request, message), sender, receiver, message and agreements as a protocol, dependence on digital networks, own media use and addiction criteria. Approach in the draft: 12 hours.

### LT3 Daten überall
*EN: Data everywhere*

- Kurz (DE): Codierungen im Alltag (KFZ-Kennzeichen, Eiercode), Bit und Byte, Zahlen als Bitfolge, Daten und Information, Pixelbilder und RGB, Auflösung, schützenswerte Daten, einfache Verschlüsselung (Skytale, Caesar) und Brute-Force-Angriff, Schutz eigener Daten. Ansatz im Entwurf: 14 Stunden.
- Kurz (EN): Codes in daily life (number plates, egg codes), bit and byte, numbers as bit strings, data and information, pixel images and RGB, resolution, data worth protecting, simple encryption (scytale, Caesar) and brute-force attack, protecting own data. Approach in the draft: 14 hours.

### LT4 Intelligente Maschinen?!
*EN: Intelligent machines?!*

- Kurz (DE): Künstliche Intelligenz im Alltag, überwachtes Lernen mit Trainingsdaten (Bias), generative KI als Wahrscheinlichkeitsmodell (n-Gramme, nächstes Wort, Halluzinationen), Chancen und Risiken, kritische Bewertung der Ergebnisse. Ansatz im Entwurf: 14 Stunden.
- Kurz (EN): Artificial intelligence in daily life, supervised learning with training data (bias), generative AI as a probability model (n-grams, next word, hallucinations), chances and risks, critical assessment of results. Approach in the draft: 14 hours.

## Jahrgangsstufe 9–10  
Jahrgangsstufe(n) im JSON: 9–10  
(Quelle: Lehrplanentwurf Informatik Sekundarstufe I für IPS, Inhaltsbereiche Jahrgangsstufen 9 und 10, Stand 07.05.2025 (ENTWURF); Link: https://bm.rlp.de/)

> ENTWURF für Informatik-Profil-Schulen (Stand 07.05.2025); Stufen 5–8 und Oberstufe fehlen. Codes sind eigene Kürzel; bitte am Lehrplan prüfen.

### AL Algorithmen
*EN: Algorithms*

- Kurz (DE): Textuelle Programmierung mit algorithmischen Grundstrukturen in einer reduzierten Umgebung, Problemzerlegung, Testen; erste Ansätze der Künstlichen Intelligenz.
- Kurz (EN): Textual programming with basic algorithmic structures in a reduced environment, problem decomposition, testing; first approaches to artificial intelligence.
- Unterbereiche:
  - AL.1 Textuelle Programmierung (Kontext Spacebug) · *Textual programming (context Spacebug)* – Einfache Problemstellungen in Teilprobleme zerlegen, Algorithmen in einer textbasierten Umgebung mit grafischer Welt implementieren, systematisch testen und Fehler beheben, gegebene Algorithmen nach Funktion und Aufwand analysieren; Unterprogramme und lesbarer Quellcode. · *EN: Splitting simple problems into subproblems, implementing algorithms in a text-based environment with a graphical world, testing systematically and fixing errors, analysing given algorithms for function and effort; subprograms and readable source code.*
  - AL.2 Ansätze der Künstlichen Intelligenz (Kontexte Neuron, Papagei) · *Approaches to artificial intelligence (contexts Neuron, Parrot)* – An Beispielen Ansätze der Künstlichen Intelligenz beschreiben, etwa überwachtes Lernen an einzelnen künstlichen Neuronen und die Funktionsweise von Textgeneratoren spielerisch nachvollziehen. · *EN: Describing approaches to artificial intelligence using examples, such as supervised learning with single artificial neurons and playfully reproducing how text generators work.*

### IMG Informatik, Mensch und Gesellschaft
*EN: Computing, people and society*

- Kurz (DE): Datenschutz, Passwortsicherheit, Auswirkungen von Informatiksystemen, Nachhaltigkeit und CO2-Fußabdruck.
- Kurz (EN): Data protection, password security, effects of computer systems, sustainability and CO2 footprint.
- Unterbereiche:
  - IMG.1 Verantwortungsvoller Umgang mit Informatiksystemen · *Responsible use of computer systems* – Ziele und Interessen hinter Informatiksystemen, Einfluss menschlichen Verhaltens auf die IT-Sicherheit, Chancen und Risiken von IoT und KI, digitaler CO2-Fußabdruck. · *EN: Goals and interests behind computer systems, influence of human behaviour on IT security, opportunities and risks of IoT and AI, digital CO2 footprint.*

### ISN Informatiksysteme und Netze
*EN: Computer systems and networks*

- Kurz (DE): Aufbau von Informatiksystemen, Internet der Dinge mit Sensoren und Aktoren, Logikgatter, Authentifizierung und künstliche Neuronen.
- Kurz (EN): Structure of computer systems, the Internet of Things with sensors and actuators, logic gates, authentication and artificial neurons.
- Unterbereiche:
  - ISN.1 Internet der Dinge · *Internet of Things* – Kleine Informatiksysteme (z. B. mit Calliope) entwerfen und programmieren, die Messwerte erfassen, verarbeiten und ins Internet senden; Sensoren und Aktoren. · *EN: Designing and programming small computer systems (for example with Calliope) that record, process and send measurements to the internet; sensors and actuators.*
  - ISN.2 Rechnen und Speichern mit Logikgattern · *Computing and storing with logic gates* – Grundverständnis der technischen Funktionsweise: Logikgatter (NOT, AND, OR, XOR), einfache Rechen- und Speicherschaltungen. · *EN: Basic understanding of the technology: logic gates (NOT, AND, OR, XOR), simple arithmetic and memory circuits.*
  - ISN.3 Schutz von Informatiksystemen und künstliche Neuronen · *Protecting computer systems and artificial neurons* – Authentifizierungsmethoden und Sicherheitsfunktionen; Schwellenwerte und Kantengewichte eines künstlichen Neurons nach einer vereinfachten Lernregel anpassen. · *EN: Authentication methods and security functions; adjusting thresholds and edge weights of an artificial neuron by a simplified learning rule.*

### ID Information und Daten
*EN: Information and data*

- Kurz (DE): Codierung, Modellierung mit mehreren Tabellen, Datenbanken, symmetrische und asymmetrische Verschlüsselung, digitale Signatur.
- Kurz (EN): Coding, modelling with several tables, databases, symmetric and asymmetric encryption, digital signature.
- Unterbereiche:
  - ID.1 Modellierung und Datenbanken (Kontext Die Welt im Modell) · *Modelling and databases (context The world in a model)* – Daten und Beziehungen in mehreren Tabellen ablegen, Primär- und Fremdschlüssel, neue Informationen aus vernetzten Daten gewinnen, Grenzen der Modellierung. · *EN: Storing data and relations in several tables, primary and foreign keys, gaining new information from linked data, limits of modelling.*
  - ID.2 Daten schützen: Verschlüsselung (Kontext Meine Daten aber sicher) · *Protecting data: encryption (context But my data is safe)* – Historische symmetrische Verschlüsselung, Grenzen davon und Idee der asymmetrischen Verschlüsselung, digitale Signaturen. · *EN: Historical symmetric encryption, their limits and the idea of asymmetric encryption, digital signatures.*
  - ID.3 Daten, Codierung und maschinelles Lernen · *Data, coding and machine learning* – Codierungen beschreiben und verwenden, Daten interpretieren, Einfluss der Daten auf Verfahren des maschinellen Lernens. · *EN: Describing and using codings, interpreting data, influence of data on machine learning methods.*

## Jahrgangsstufe 11–13 – Oberstufe, Grund- und Leistungsfach (Archiv)  
Jahrgangsstufe(n) im JSON: 11–13  
(Quelle: Lehrplan Informatik Grund- und Leistungsfach, Einführungsphase und Qualifikationsphase der gymnasialen Oberstufe (Mainzer Studienstufe), Archivfassung; Link: https://bm.rlp.de/)

> ARCHIVFASSUNG: Lehrplan für die gymnasiale Oberstufe (Mainzer Studienstufe), Einführungs- und Qualifikationsphase zusammen (Jahrgangsstufen 11–13 wie bei Chemie in RP). Die Datei nennt weder Jahr noch Stand. Der Plan gibt keine Zeitansätze und keine Zuordnung zu Halbjahren. Codes GF1 bis GF6 für das Grundfach, LF1 bis LF9 für das Leistungsfach (Reihenfolge der Kapitel 2.1 bis 2.6 und 3.1 bis 3.9). Das Leistungsfach setzt den Besuch des Wahl- oder Wahlpflichtfachs Informatik in den zwei Klassenstufen davor voraus. Entwurf, bitte am Lehrplan prüfen.

### GF1 Grundfach: Information und ihre Darstellung
*EN: Basic course: information and its representation*

- Kurz (DE): Information und Daten, strukturierte Darstellung (Inhalt, Struktur, Formatierung; XHTML und CSS), binäre Darstellung (Bit, Byte, Dualzahlen, Hexadezimal, ASCII, Unicode, Bilder im Format PBM, Pixel- und Vektorgrafik), Persönlichkeitsrechte und Urheberrecht, Datenbanken mit verknüpften Tabellen, Abfragen (QbE, SQL: Selektion, Projektion, Produkt), Datenschutz, formale Sprachen und Automaten als Additum (Zusatz).
- Kurz (EN): Information and data, structured representation (content, structure, formatting; XHTML and CSS), binary representation (bit, byte, binary numbers, hexadecimal, ASCII, Unicode, images in PBM format, raster and vector graphics), personality rights and copyright, databases with linked tables, queries (QbE, SQL: selection, projection, product), data protection, formal languages and automata as an optional addition.

### GF2 Grundfach: Aufbau und Funktionsweise eines Rechners
*EN: Basic course: structure and operation of a computer*

- Kurz (DE): Assembler und Maschinensprache (Registermaschine als Modellrechner), Übersetzung und Interpretation, Komponenten eines Rechners (Von-Neumann-Architektur, Buskonzept), logische Grundlagen, Schaltnetze und Schaltwerke.
- Kurz (EN): Assembler and machine language (register machine as a model computer), translation and interpretation, components of a computer (von Neumann architecture, bus concept), logic basics, combinational and sequential circuits.

### GF3 Grundfach: Kommunikation in Rechnernetzen
*EN: Basic course: communication in computer networks*

- Kurz (DE): Elemente und Eigenschaften von Kommunikationssystemen, Grundprobleme (Adressierung, Fehler) und Lösungen, Dienste und Protokolle des Internets, Sicherheitsziele, moderne Verfahren der Verschlüsselung und Signierung, Sicherheitsinfrastruktur.
- Kurz (EN): Elements and properties of communication systems, basic problems (addressing, errors) and solutions, services and protocols of the internet, security goals, modern methods of encryption and signing, security infrastructure.

### GF4 Grundfach: Algorithmisches Problemlösen
*EN: Basic course: algorithmic problem solving*

- Kurz (DE): Algorithmusbegriff, historische Bedeutung, Kontrollstrukturen, Datenstrukturen, Darstellungsformen, Problemanalyse und Entwurfsstrategien, Korrektheit und Effizienz, Implementierung, praktische Grenzen (exponentieller Aufwand), prinzipielle Grenzen (Berechnungsmodell, Church-Turing-These).
- Kurz (EN): Concept of algorithm, historical importance, control structures, data structures, forms of representation, problem analysis and design strategies, correctness and efficiency, implementation, practical limits (exponential effort), fundamental limits (model of computation, Church–Turing thesis).

### GF5 Grundfach: Informatische Modellierung
*EN: Basic course: computing modelling*

- Kurz (DE): Zustandsbasierte Modelle (Basiskonzepte, Darstellung, Systembeschreibung, Simulation), objektorientierte Modellierung (Basiskonzepte, Beziehungen, Vererbung, Prinzipien) und Implementierung zu einfachen Problembereichen.
- Kurz (EN): State-based models (basic concepts, representation, system description, simulation), object-oriented modelling (basic concepts, relations, inheritance, principles) and implementation for simple problem domains.

### GF6 Grundfach: Software-Entwicklung *(Methode)*
*EN: Basic course: software development*

- Kurz (DE): Qualität und Verantwortlichkeit für Software, Entwicklungsschritte, Dokumentation, Organisation eines Software-Projekts.
- Kurz (EN): Quality of and responsibility for software, development steps, documentation, organising a software project.

### LF1 Leistungsfach: Sprachen und Automaten
*EN: Advanced course: languages and automata*

- Kurz (DE): Künstliche Sprachen, Syntax (Syntaxdiagramme, Grammatiken, reguläre Ausdrücke) und Semantik, Spracherkennung mit endlichen Automaten, Kellerautomaten und Turingmaschinen, Sprachklassen und Chomsky-Hierarchie.
- Kurz (EN): Artificial languages, syntax (syntax diagrams, grammars, regular expressions) and semantics, language recognition with finite automata, pushdown automata and Turing machines, language classes and Chomsky hierarchy.

### LF2 Leistungsfach: Aufbau und Funktionsweise eines Rechners
*EN: Advanced course: structure and operation of a computer*

- Kurz (DE): Assembler und Maschinensprache, Übersetzung und Interpretation, Komponenten eines Rechners, Befehlszyklus, Steuerwerk, Bewertung des Rechnerkonzepts, grundlegende Funktionen eines Betriebssystems.
- Kurz (EN): Assembler and machine language, translation and interpretation, components of a computer, instruction cycle, control unit, assessing the computer concept, basic operating system functions.

### LF3 Leistungsfach: Kommunikation in Rechnernetzen
*EN: Advanced course: communication in computer networks*

- Kurz (DE): Strukturen von Kommunikationssystemen, Grundprobleme und Lösungsansätze, Schichtenarchitektur, Dienste und Protokolle des Internets, Sicherheitsziele, moderne Verschlüsselung und Signierung (auch RSA-Grundprinzip), Sicherheitsinfrastruktur.
- Kurz (EN): Structures of communication systems, basic problems and approaches, layered architecture, services and protocols of the internet, security goals, modern encryption and signing (including the basic principle of RSA), security infrastructure.

### LF4 Leistungsfach: Algorithmen und Datenstrukturen
*EN: Advanced course: algorithms and data structures*

- Kurz (DE): Algorithmusbegriff, Basiskonzepte und Kontrollstrukturen (auch Rekursion), Datenstrukturen, Entwurfsstrategien, Standardalgorithmen, Korrektheit und Effizienz.
- Kurz (EN): Concept of algorithm, basic concepts and control structures (also recursion), data structures, design strategies, standard algorithms, correctness and efficiency.

### LF5 Leistungsfach: Grenzen algorithmisch arbeitender Systeme
*EN: Advanced course: limits of algorithmic systems*

- Kurz (DE): Präzisierung des Algorithmusbegriffs (Turingmaschine, Registermaschine, WHILE-Sprache, Church-Turing-These), Berechenbarkeit und Entscheidbarkeit, nicht berechenbare Funktionen, Halteproblem, exponentieller Aufwand (Handlungsreisender, Rucksack), Näherungslösungen.
- Kurz (EN): Making the concept of algorithm precise (Turing machine, register machine, WHILE language, Church–Turing thesis), computability and decidability, non-computable functions, the halting problem, exponential effort (travelling salesman, knapsack), approximations.

### LF6 Leistungsfach: Informatische Modellierung
*EN: Advanced course: computing modelling*

- Kurz (DE): Zustandsbasierte Modelle zu komplexeren Problembereichen, objektorientierte Modellierung mit Entwurfsmustern und Darstellung, Implementierung.
- Kurz (EN): State-based models for more complex problem domains, object-oriented modelling with design patterns and representation, implementation.

### LF7 Leistungsfach: Deklarative Programmierung
*EN: Advanced course: declarative programming*

- Kurz (DE): Wahlpflichtthemen logische Programmierung (Prädikatenlogik, Abgleich imperativ und logisch) und funktionale Programmierung (Modellierung mit Funktionen, Berechnung durch Funktionsauswertung, imperativ gegen funktional).
- Kurz (EN): Elective topics logic programming (predicate logic, comparing imperative and logical) and functional programming (modelling with functions, computation by function evaluation, imperative versus functional).

### LF8 Leistungsfach: Software-Entwicklung *(Methode)*
*EN: Advanced course: software development*

- Kurz (DE): Gütekriterien, Verantwortlichkeit, Entwicklungsschritte, prozessbegleitende Dokumentation, Organisation eines Projekts.
- Kurz (EN): Quality criteria, responsibility, development steps, process documentation, organising a project.

### LF9 Leistungsfach: Wechselwirkungen zwischen Informatiksystemen, Individuum und Gesellschaft
*EN: Advanced course: interactions between computer systems, individual and society*

- Kurz (DE): Chancen und Risiken der Informationstechnik, ethische Aspekte, Datenschutz und Datensicherheit, einfache Rechtsgrundlagen.
- Kurz (EN): Chances and risks of information technology, ethical aspects, data protection and security, basic legal principles.

# Teil C – JSON

Siehe `rheinland-pfalz-gymnasium-informatik.json` (Format `StateCurriculum` aus `src/curriculum/lehrplaene/types.ts`; `simulations` überall leer, Fach `informatik`).

# Teil D – Lücken

- **Quelle fehlt:** Lehrplanentwürfe Stufe 5 und Stufe 6 (Informatik-Profil-Schulen); laut Vorwort existieren sie als Entwürfe.
- **Quelle fehlt:** Lehrplan des künftigen Pflichtfachs Informatik der Sek I (ab 2028/29).
- Die Sek. I (7/8 und 9/10) besteht nur aus **Entwürfen**; Stunden (außer den Zeitansätzen 7/8), Pflicht oder Wahl stehen nicht oder nur im Vorwort.
- Der Oberstufenplan ist eine Archivfassung ohne Datum; ob ein neuerer gilt, ist nicht geprüft. Zeitansätze fehlen im Plan.
- Der Anhang des Vorworts (Symbole der Kompetenzbereiche) ist nicht erfasst. Aus dem Oberstufenplan sind die didaktischen Hinweise nur verdichtet aufgenommen.

# Teil E – Unklarheiten

- Die Entwürfe der Sek. I gelten laut Vorwort für Informatik-Profil-Schulen, der Entwurf 7/8 nennt keine Schulart. Annahme: Sie werden hier als Stand der Informatik-Sek-I-Planung des Landes herangezogen, weil kein anderer Plan vorliegt (bitte prüfen).
- Jahrgangsstufe 9/10 und 7/8 jeweils als Doppelstufe, da die Entwürfe nur Doppeljahrgänge kennen. Der Entwurf 7/8 gibt für Kl. 7/8 insgesamt 60 Stunden an.
- Die Codes (AL, AL.1 …; LT1 bis LT4; GF1 bis GF6; LF1 bis LF9) sind eigene Kürzel; die Entwürfe nutzen Kürzel wie AL-5, IS-1, ID-10 für Kompetenzen, die Oberstufe nummeriert Kapitel (2.1 bis 3.9).
- Die Zuordnung der Kontexte zu Themen (z. B. Neuron zu AL und ISN) ist eine Zusammenfassung; Kontexte sind Anregungen, keine Pflicht.
- Der Entwurf 7/8 arbeitet mit drei Niveaustufen (elementar, aufbauend, vertiefend); die Zusammenfassungen im JSON fassen alle drei Stufen zusammen. Berufsreife (nach Klasse 9) erreicht nur bis „aufbauend“.
- Die Oberstufe ist als eine Stufe 11–13 geführt (Einführungs- und Qualifikationsphase, Jahrgangszählung wie bei Chemie in RP). Eine Zuordnung zu Halbjahren oder Jahrgängen gibt der Plan nicht. Grund- und Leistungsfach stehen im selben Eintrag; die Codes GF… und LF… trennen sie. Wahlpflichtthemen des Leistungsfachs (logische oder funktionale Programmierung, LF7) sind in einem Eintrag zusammengefasst.
- Ob der Oberstufenplan noch aktuell ist (er nennt ältere Technik wie XHTML und QbE), ist unklar; hier als Archiv gekennzeichnet.
- In der Datei „Rheinland-Pfalz_Informatik_IPS_Entwurf_Vorwort_2025.pdf“ wird auf eine künftig verpflichtende Informatik ab 2028/29 verwiesen; ob das Gymnasium davon erfasst wird, steht nicht dort.
