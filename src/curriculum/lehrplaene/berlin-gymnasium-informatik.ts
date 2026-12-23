import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Berlin (Rahmenlehrplan).
 * Aufbereitung: docs/lehrplaene/berlin-gymnasium-informatik.json und berlin-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const berlinGymnasiumInformatik: StateCurriculum = {
  id: "berlin-gymnasium-informatik",
  subject: "informatik",
  slug: L('berlin-gymnasium', 'berlin-gymnasium'),
  state: L("Berlin", "Berlin"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Rahmenlehrplan",
  grades: [
    {
      grade: 7,
      toGrade: 10,
      sourceUrl: "https://bildungsserver.berlin-brandenburg.de/",
      note: L("Wahlpflichtfach Informatik, Jahrgangsstufen 7–10 des gemeinsamen Rahmenlehrplans Berlin/Brandenburg; die Themenfelder sind keinen Einzeljahrgängen zugeordnet, nur Niveaustufen (Gymnasium: Jg. 7 = E, 8 = F, 9 = G, 10 = H). Die Codes sind die Themenfeld-Nummern 3.1–3.10 des Plans. Berlin: Die Themenfelder 3.1–3.3 bilden den Informationstechnischen Grundkurs (ITG, Niveaustufen D/E); aus den Wahlthemenfeldern 3.6–3.10 ist mindestens eines zu wählen, Datenbanken (3.7) ist in Berlin obligatorisch.", "Elective subject computer science, grades 7–10 of the joint framework curriculum of Berlin and Brandenburg; the topic fields are not assigned to single grades, only to levels (Gymnasium: grade 7 = E, 8 = F, 9 = G, 10 = H). Codes are the topic-field numbers 3.1–3.10 of the plan. Berlin: topic fields 3.1–3.3 form the basic IT course (ITG, levels D/E); at least one of the elective fields 3.6–3.10 must be chosen, databases (3.7) are compulsory in Berlin."),
      units: [
        {
          code: "3.1",
          title: L("Standardsoftware", "Standard software"),
          summary: L("Textverarbeitung, mindestens eine weitere Anwendung (Präsentation, Tabellenkalkulation oder Grafik), Browser und Hilfesysteme als Grundlage für Schule und Beruf.", "Word processing, at least one more application (presentation, spreadsheet or graphics), browser and help systems as a basis for school and work."),
          simulations: ["tabellenkalkulation"],
        },
        {
          code: "3.2",
          title: L("Informatiksysteme", "Computer systems"),
          summary: L("Aufbau und Eigenschaften von Informatiksystemen, Hard- und Software bedienen, strukturierte Dateispeicherung, Datensicherheit, EVA-Prinzip, Netzwerkkommunikation; optional ein Physical-Computing-Projekt.", "Structure and properties of computer systems, operating hardware and software, structured file storage, data security, the IPO principle, network communication; optionally a physical computing project."),
          simulations: ["internet-weg", "dateisystem", "computer-aufbau", "mikrocontroller"],
        },
        {
          code: "3.3",
          title: L("Leben in und mit vernetzten Systemen", "Living in and with networked systems"),
          summary: L("Informationen gezielt beschaffen und bewerten, Suchmaschinen, Datenaustausch im Netzwerk, Datenschutz, Netiquette, rechtliche Grundlagen sowie Risiken wie Phishing und Überwachung.", "Finding and evaluating information, search engines, exchanging data in a network, data protection, netiquette, legal basics and risks such as phishing and surveillance."),
          simulations: ["phishing", "datenspuren", "passwoerter", "suchmaschine"],
        },
        {
          code: "3.4",
          title: L("Information und Daten", "Information and data"),
          summary: L("Daten, Information und Nachricht, Sender-Empfänger-Modell, Codierung (ASCII, Unicode, Strichcode, QR-Code), Datensicherheit, Zahlensysteme und Rechnen mit Dualzahlen.", "Data, information and message, sender-receiver model, coding (ASCII, Unicode, barcode, QR code), data security, number systems and calculating with binary numbers."),
          simulations: ["binaerzahlen", "binaer-rechnen", "zeichencodierung", "pruefziffern"],
        },
        {
          code: "3.5",
          title: L("Algorithmisches Problemlösen", "Algorithmic problem solving"),
          summary: L("Eigenschaften und Darstellung von Algorithmen, algorithmische Grundstrukturen (Sequenz, Verzweigung, Wiederholung), Variablen und Prozeduren, Analysieren, Modifizieren und Implementieren, Grundlagen der Objektorientierung.", "Properties and representation of algorithms, basic algorithmic structures (sequence, branch, repetition), variables and procedures, analysing, modifying and implementing, basics of object orientation."),
          simulations: ["roboter-programmieren", "pseudocode-werkstatt", "struktogramm", "objekte-klassen"],
        },
        {
          code: "3.6",
          title: L("Geschichte der Informatik (Wahlthemenfeld)", "History of computer science (elective topic field)"),
          summary: L("Bedeutende Persönlichkeiten und Rechenhilfsmittel, technische Entwicklung der Informationsübertragung und Rechentechnik, Wandel von Berufsfeldern.", "Important people and calculating aids, technical development of information transfer and computing, changing occupations."),
          simulations: ["rechenmaschinen"],
        },
        {
          code: "3.7",
          title: L("Datenbanken (Wahlthemenfeld)", "Databases (elective topic field)"),
          summary: L("Datensammlungen, Attribute mit Name, Typ und Wert, Datensätze suchen, einfügen, löschen und ändern, Datenbanken als Tabellen planen und verknüpfte Tabellen entwerfen.", "Data collections, attributes with name, type and value, finding, inserting, deleting and changing records, planning databases as tables and designing linked tables."),
          simulations: ["sql-abfragen", "er-modell", "datenbank-tabellen"],
        },
        {
          code: "3.8",
          title: L("Projektmanagement (Wahlthemenfeld)", "Project management (elective topic field)"),
          summary: L("Planung und Durchführung eines Hard- oder Softwareprojekts, Teamarbeit, Projektplan und Vorgehensmodell.", "Planning and carrying out a hardware or software project, teamwork, project plan and process model."),
          method: true,
        },
        {
          code: "3.9",
          title: L("Physical Computing (Wahlthemenfeld)", "Physical computing (elective topic field)"),
          summary: L("Eingebettete Systeme, Sensoren und Aktoren, Mikrocontroller als Informatiksystem, einfache elektronische Schaltungen, Robotik.", "Embedded systems, sensors and actuators, microcontrollers as computer systems, simple electronic circuits, robotics."),
          simulations: ["mikrocontroller"],
        },
        {
          code: "3.10",
          title: L("Digitale Bilder und Visualisierung (Wahlthemenfeld)", "Digital images and visualisation (elective topic field)"),
          summary: L("Digitalisierung von Bildern, Raster- und Vektorgrafik, Farbmodelle, Bildbearbeitung und -manipulation, softwaregenerierte Grafiken (z. B. Turtle-Grafik, rekursive Algorithmen).", "Digitising images, raster and vector graphics, colour models, image editing and manipulation, software-generated graphics (e.g. turtle graphics, recursive algorithms)."),
          simulations: ["pixelgrafik", "rekursion", "vektorgrafik"],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://bildungsserver.berlin-brandenburg.de/",
      note: L("Berlin/Brandenburg zählen die Qualifikationsphase mit Abitur nach 12: Kurshalbjahre 1 und 2 = Jahrgangsstufe 11 (Annahme wie bei Chemie). Wer Informatik neu beginnt, belegt im 1. und 2. Kurshalbjahr die Zusatzkurse in-Z1/in-Z2 und danach in-1/in-2. Grund- und Leistungskurs unterscheiden sich durch Zusatzinhalte, die in den Beschreibungen genannt sind. Der Fachteil stammt aus dem Rahmenlehrplan 2006 (Kerncurriculum, „Kurshalbjahre“).", "Berlin/Brandenburg count the qualification phase with the Abitur after grade 12: half-years 1 and 2 = grade 11 (assumption as for chemistry). Those who start computer science new take the additional courses in-Z1/in-Z2 in the first two half-years and then in-1/in-2. Basic and advanced courses differ by additional content named in the descriptions. The subject part comes from the 2006 framework curriculum (core curriculum, “half-years”)."),
      units: [
        {
          code: "in-Z1",
          title: L("Einführung in die Informatik (neu beginnend, Kurshalbjahr 1)", "Introduction to computer science (new start, half-year 1)"),
          summary: L("Zusatzkurs für den Neubeginn des Fachs: Schichtenarchitektur, von-Neumann-Architektur, Client-Server-Struktur und Protokolle, Einblicke in die Geschichte der Informatik; Überblick über Datenbanksysteme, Benutzung eines relationalen Systems, Datenschutz und Datensicherheit.", "Additional course for starting the subject: layered architecture, von Neumann architecture, client-server structure and protocols, insights into the history of computer science; overview of database systems, using a relational system, data protection and security."),
          simulations: ["internet-weg", "sql-abfragen", "von-neumann-rechner", "schichtenmodell", "datenspuren"],
        },
        {
          code: "in-Z2",
          title: L("Programmentwicklung (neu beginnend, Kurshalbjahr 2)", "Program development (new start, half-year 2)"),
          summary: L("Zusatzkurs für den Neubeginn: Grundlagen von objektorientierter Analyse, Entwurf und Programmierung (Klasse, Attribut, Methode, Instanz), Klassendiagramm, Struktogramm, Pseudocode, elementare Daten- und Steuerstrukturen, Software-Life-Cycle, Ergonomie.", "Additional course for starting the subject: basics of object-oriented analysis, design and programming (class, attribute, method, instance), class diagram, structure diagram, pseudocode, elementary data and control structures, software life cycle, ergonomics."),
          simulations: ["pseudocode-werkstatt", "struktogramm", "objekte-klassen"],
        },
        {
          code: "in-1",
          title: L("Datenbanken und Softwareentwicklung I (Kurshalbjahr 1)", "Databases and software development I (half-year 1)"),
          summary: L("Datenmodellierung, relationales Datenbankschema, Umsetzung in einem Datenbankmanagementsystem, Abfragen (Projektion, Selektion, Join), Datenschutz; Algorithmen und Datenstrukturen, objektorientierte Modellierung (UML-Klassendiagramme) und Programmierung, Syntax und Semantik (Syntaxdiagramme). Nur Leistungskurs: Normalisierung und ein weiteres Sprachparadigma (applikative Programmierung).", "Data modelling, relational database schema, implementation in a database management system, queries (projection, selection, join), data protection; algorithms and data structures, object-oriented modelling (UML class diagrams) and programming, syntax and semantics (syntax diagrams). Advanced course only: normalisation and a further language paradigm (applicative programming)."),
          simulations: ["sql-abfragen", "grammatiken", "objekte-klassen", "er-modell", "normalisierung"],
        },
        {
          code: "in-2",
          title: L("Datenbanken und Softwareentwicklung II (Kurshalbjahr 2)", "Databases and software development II (half-year 2)"),
          summary: L("Fortsetzung und Abschluss der Softwareentwicklung aus dem ersten Kurshalbjahr; je nach Vorhaben ist ein Tausch mit dem Themenbereich Datenbanken möglich.", "Continuation and completion of the software development from the first half-year; depending on the projects it can be swapped with the databases topic."),
          simulations: ["sql-abfragen", "objekte-klassen"],
        },
      ],
    },
    {
      grade: 12,
      sourceUrl: "https://bildungsserver.berlin-brandenburg.de/",
      note: L("Kurshalbjahre 3 und 4 = Jahrgangsstufe 12 (Annahme wie bei Chemie). Wer neu beginnt, belegt im 3. und 4. Kurshalbjahr die Kurse in-1 und in-2 (siehe Jahrgangsstufe 11).", "Half-years 3 and 4 = grade 12 (assumption as for chemistry). New starters take in-1 and in-2 in the 3rd and 4th half-year (see grade 11)."),
      units: [
        {
          code: "in-3",
          title: L("Grundlagen der Informatik und Vertiefungsgebiet (Kurshalbjahr 3)", "Fundamentals of computer science and specialisation (half-year 3)"),
          summary: L("Rechner und Netze (Schichtenarchitektur, von-Neumann-Architektur, Client-Server, Protokolle) sowie Sprachen und Automaten (zustandsorientierte Modellierung, endliche Automaten, natürliche und formale Sprachen); Leistungskurs zusätzlich Grammatiken und formale Sprachen, Turingmaschine oder Registermaschine; dazu ein Vertiefungsgebiet.", "Computers and networks (layered architecture, von Neumann architecture, client-server, protocols) and languages and automata (state-oriented modelling, finite automata, natural and formal languages); advanced course additionally grammars and formal languages, Turing machine or register machine; plus one specialisation."),
          parts: [
            {
              code: "in-3.1",
              title: L("Rechner und Netze", "Computers and networks"),
              summary: L("Schichtenarchitektur, von-Neumann-Architektur, Client-Server-Struktur und Protokolle.", "Layered architecture, von Neumann architecture, client-server structure and protocols."),
              simulations: ["internet-weg", "von-neumann-rechner", "schichtenmodell"],
            },
            {
              code: "in-3.2",
              title: L("Sprachen und Automaten", "Languages and automata"),
              summary: L("Zustandsorientierte Modellierung, endliche Automaten, Vergleich natürlicher und formaler Sprachen; nur Leistungskurs: Grammatiken, Turingmaschine oder Registermaschine.", "State-oriented modelling, finite automata, comparing natural and formal languages; advanced course only: grammars, Turing machine or register machine."),
              simulations: ["endliche-automaten", "von-neumann-rechner", "grammatiken", "turingmaschine"],
            },
            {
              code: "in-3.3",
              title: L("Vertiefungsgebiet (V1–V9, eines wählen)", "Specialisation (V1–V9, choose one)"),
              summary: L("Wahl eines Gebiets aus applikativer/deklarativer Programmierung, Kryptologie und Datensicherheit, Computergrafik, Computer-Netzen, Künstlicher Intelligenz, Technischer Informatik, maschinennaher Programmierung, Informatik und Gesellschaft (Grundkurs zusätzlich Theoretische Informatik).", "Choice of one area from applicative/declarative programming, cryptology and data security, computer graphics, computer networks, artificial intelligence, technical computer science, low-level programming, computer science and society (basic course additionally theoretical computer science)."),
              simulations: ["logikgatter", "asymmetrische-verschluesselung", "routing", "neuronales-netz"],
            },
          ],
        },
        {
          code: "in-4",
          title: L("Softwareprojekt (Kurshalbjahr 4)", "Software project (half-year 4)"),
          summary: L("Projektarbeit zu einem neuen oder weitergeführten Thema nach dem Software-Life-Cycle, mindestens bis zum Prototyp, mit Anwenderperspektive und Ergonomie.", "Project work on a new or continued topic following the software life cycle, at least up to a prototype, with the user perspective and ergonomics."),
          method: true,
        },
      ],
    },
  ],
};
