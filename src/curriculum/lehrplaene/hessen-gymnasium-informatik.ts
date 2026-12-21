import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Hessen (Kerncurriculum).
 * Aufbereitung: docs/lehrplaene/hessen-gymnasium-informatik.json und hessen-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const hessenGymnasiumInformatik: StateCurriculum = {
  id: "hessen-gymnasium-informatik",
  subject: "informatik",
  slug: L('hessen-gymnasium', 'hesse-gymnasium'),
  state: L("Hessen", "Hesse"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Kerncurriculum",
  grades: [
    {
      grade: 7,
      toGrade: 10,
      sourceUrl: "https://kultus.hessen.de",
      note: L("Das Kerncurriculum nennt keine einzelnen Jahrgänge, sondern fünf Themenfelder für einen Wahlunterricht mit insgesamt vier Jahreswochenstunden ab Jahrgang 7 und Standards am Ende von Jahrgang 9/10; die Reihenfolge der Themenfelder ist frei wählbar. Der Plan nummeriert nicht: Die Codes T1–T5 (Themenfelder) und T1.1 usw. (inhaltliche Schwerpunkte, zusammengefasst) sind eigene Nummern (Entwurf, bitte am Lehrplan prüfen).", "The core curriculum names no single grades but five topic fields for an elective course with four weekly lesson-hours in total from grade 7 onwards and standards at the end of grade 9/10; the order of the topic fields is free. The plan has no numbering: codes T1–T5 (topic fields) and T1.1 etc. (grouped focal points) are our own numbers (draft, please check against the syllabus)."),
      units: [
        {
          code: "T1",
          title: L("Hardware und Rechnerarchitektur", "Hardware and computer architecture"),
          summary: L("Geschichte des Computers, Bestandteile und EVA-Prinzip, von-Neumann-Architektur, analoge und digitale Darstellung, Stellenwertsysteme und Umrechnung Dezimal–Binär (Horner-Schema), Zeichencodierung (ASCII, Ausblick Unicode), Umweltbilanz von Medien.", "History of the computer, components and the IPO (input-processing-output) principle, von Neumann architecture, analogue and digital representation, place-value systems and decimal–binary conversion (Horner scheme), character encoding (ASCII, outlook on Unicode), environmental footprint of media."),
          parts: [
            {
              code: "T1.1",
              title: L("Aufbau eines Computers", "Structure of a computer"),
              summary: L("Historische Entwicklung, Bestandteile (Prozessor, Register, Arbeitsspeicher, Ein-/Ausgabe), EVA-Prinzip und von-Neumann-Architektur.", "Historical development, components (processor, registers, main memory, input/output), the IPO principle and von Neumann architecture."),
            },
            {
              code: "T1.2",
              title: L("Darstellung von Information", "Representing information"),
              summary: L("Analog und digital, Stellenwertsystem, Umrechnung zwischen Dezimal- und Binärzahlen mit dem Horner-Schema, Zeichencodes ASCII und Ausblick auf Unicode.", "Analogue and digital, place-value system, conversion between decimal and binary numbers with the Horner scheme, character codes ASCII and an outlook on Unicode."),
              simulations: ["binaerzahlen"],
            },
            {
              code: "T1.3",
              title: L("Umweltbilanz analoger und digitaler Medien", "Environmental balance of analogue and digital media"),
              summary: L("Umweltwirkungen von Herstellung, Nutzung und Entsorgung, z. B. Papier im Vergleich zum Computer.", "Environmental effects of production, use and disposal, e.g. paper compared with the computer."),
            },
          ],
        },
        {
          code: "T2",
          title: L("Internet und HTML", "Internet and HTML"),
          summary: L("Netzstruktur des Internets, Client und Webserver, Dienste und Protokolle, Datenschutz und Datensicherheit, Hypertext und Baumstrukturen, HTML und CSS, Browser und URL, Urheber- und Persönlichkeitsrecht, Big Data, Barrierefreiheit.", "Structure of the internet, client and web server, services and protocols, data protection and security, hypertext and tree structures, HTML and CSS, browser and URL, copyright and personality rights, big data, accessibility."),
          parts: [
            {
              code: "T2.1",
              title: L("Aufbau und Dienste des Internets", "Structure and services of the internet"),
              summary: L("Lokale und globale Netze, Client und Webserver, Netzwerkdienste und -protokolle, Funktionsweise eines Browsers, Aufbau einer URL.", "Local and global networks, client and web server, network services and protocols, how a browser works, structure of a URL."),
            },
            {
              code: "T2.2",
              title: L("Hypertext, HTML und CSS", "Hypertext, HTML and CSS"),
              summary: L("Struktur von Hypertexten und baumartige Strukturen (auch Dateisysteme, DNS), Syntax und Semantik von HTML-Elementen, Formatierung mit CSS-Dateien.", "Structure of hypertext and tree-like structures (also file systems, DNS), syntax and semantics of HTML elements, formatting with CSS files."),
            },
            {
              code: "T2.3",
              title: L("Recht, Sicherheit und Gesellschaft", "Law, security and society"),
              summary: L("Datenschutz und Datensicherheit, Urheber- und Persönlichkeitsrecht, Chancen und Risiken der Internetnutzung und von Big Data, barrierefreie Internetseiten.", "Data protection and security, copyright and personality rights, opportunities and risks of internet use and big data, accessible websites."),
            },
          ],
        },
        {
          code: "T3",
          title: L("Grundlagen der Programmierung", "Fundamentals of programming"),
          summary: L("Anweisungen, Variablen, Datentypen, Verzweigungen und Wiederholungen, Eigenschaften und Darstellung von Algorithmen (Struktogramm, Programmablaufplan, Pseudocode), Syntax und Semantik, Ereignissteuerung, Compiler und Interpreter, Fehleranalyse, eigene Anwendung.", "Statements, variables, data types, branches and loops, properties and representation of algorithms (structure diagram, flowchart, pseudocode), syntax and semantics, event handling, compilers and interpreters, error analysis, own application."),
          parts: [
            {
              code: "T3.1",
              title: L("Algorithmische Grundbausteine", "Algorithmic building blocks"),
              summary: L("Sequenzen, Variablen, Datentypen (Text, Zahl, Wahrheitswert), Operationen, Verzweigungen und Wiederholungen.", "Sequences, variables, data types (text, number, truth value), operations, branches and loops."),
            },
            {
              code: "T3.2",
              title: L("Algorithmen beschreiben und umsetzen", "Describing and implementing algorithms"),
              summary: L("Eigenschaften von Algorithmen, grafische Darstellungen und Pseudocode, Quellcode, Compiler und Interpreter, Fehleranalyse und Testen.", "Properties of algorithms, graphical representations and pseudocode, source code, compilers and interpreters, error analysis and testing."),
            },
            {
              code: "T3.3",
              title: L("Eigene Anwendung", "Own application"),
              summary: L("Ereignissteuerung, Programmierumgebung, Interaktion zwischen Informatiksystem und selbst entwickelter Anwendung, Teamarbeit und Dokumentation.", "Event handling, programming environment, interaction between a computer system and a self-developed application, teamwork and documentation."),
            },
          ],
        },
        {
          code: "T4",
          title: L("Grundlagen Datenbanken", "Database fundamentals"),
          summary: L("Datenbanken im Alltag, Tabelle versus Datenbank, Redundanz und Inkonsistenz, Entity-Relationship-Diagramm, Tabellenstruktur, Datenbank mit mehreren Tabellen, Datensätze bearbeiten, einfache Abfragen (Selektion, Projektion), personenbezogene Daten.", "Databases in everyday life, table versus database, redundancy and inconsistency, entity-relationship diagram, table structure, database with several tables, editing records, simple queries (selection, projection), personal data."),
        },
        {
          code: "T5",
          title: L("Kryptologie", "Cryptology"),
          summary: L("Symmetrische und asymmetrische Verfahren, Caesar-Chiffre und Chiffrierscheibe, Hashfunktionen, Transport- und Ende-zu-Ende-Verschlüsselung, HTTPS, Datenschutz und Datensicherheit.", "Symmetric and asymmetric methods, Caesar cipher and cipher disc, hash functions, transport and end-to-end encryption, HTTPS, data protection and security."),
        },
      ],
    },
  ],
};
