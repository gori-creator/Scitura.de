import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Hamburg (Bildungsplan).
 * Aufbereitung: docs/lehrplaene/hamburg-gymnasium-informatik.json und hamburg-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const hamburgGymnasiumInformatik: StateCurriculum = {
  id: "hamburg-gymnasium-informatik",
  subject: "informatik",
  slug: L('hamburg-gymnasium', 'hamburg-gymnasium'),
  state: L("Hamburg", "Hamburg"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Bildungsplan",
  grades: [
    {
      grade: 7,
      toGrade: 10,
      sourceUrl: "https://www.hamburg.de/bildungsplaene",
      note: L("Im Plan sind die Module für die Jahrgangsstufen 7–10 ohne genaue Zuordnung zu einzelnen Jahrgängen angegeben (Hinweise nur für Teilmodule: blockbasierte Programmierung eher 7/8, textbasierte eher 9/10, MVS in Jahrgang 10). Die Codes M1–M5, MVS und W1–W8 sind die Modulnummern des Plans. Pflichtmodule M1–M5, Wahlpflichtmodule W1–W8.", "The plan lists the modules for grades 7–10 without assigning them to single grades (hints only for some modules: block-based programming rather 7/8, text-based rather 9/10, MVS in grade 10). Codes M1–M5, MVS and W1–W8 are the module numbers of the plan. Compulsory modules M1–M5, elective modules W1–W8."),
      units: [
        {
          code: "M1",
          title: L("Blockbasierte Programmierung", "Block-based programming"),
          summary: L("Pflichtmodul (Softwareentwicklung): elementare algorithmische Strukturen, Variablen und Datentypen, Schleifen, Verzweigungen sowie Wahrheitswerte und logische Operatoren in einer blockbasierten Umgebung; optional Funktionen und Projekte mit Mikrocontrollern.", "Compulsory module (software development): elementary algorithmic structures, variables and data types, loops, branches, truth values and logical operators in a block-based environment; optionally functions and microcontroller projects."),
        },
        {
          code: "M2",
          title: L("Kommunikation und Rechnernetze", "Communication and computer networks"),
          summary: L("Pflichtmodul (Sicherheit in verteilten Systemen): Sender-Empfänger-Modell, Protokolle und Datenpakete, LAN und WLAN, Adressierung, Ping, Router, Gateway und Subnetz; komplexe Netze mit Client-Server-Prinzip, DNS, Cloud und IPv6.", "Compulsory module (security in distributed systems): sender-receiver model, protocols and data packets, LAN and WLAN, addressing, ping, router, gateway and subnet; complex networks with the client-server principle, DNS, cloud and IPv6."),
        },
        {
          code: "M3",
          title: L("Textbasierte Programmierung", "Text-based programming"),
          summary: L("Pflichtmodul (Softwareentwicklung): Algorithmen beschreiben und formalisieren (Struktogramm, Programmablaufplan) und in einer textbasierten Sprache wie Python umsetzen; Variablen, Datentypen, Funktionen, Boolesche Ausdrücke, Testen; optional Listen, Dictionaries, Arrays.", "Compulsory module (software development): describing and formalising algorithms (structure diagrams, flowcharts) and implementing them in a text-based language such as Python; variables, data types, functions, Boolean expressions, testing; optionally lists, dictionaries, arrays."),
        },
        {
          code: "M4",
          title: L("Datenbanken und Datenschutz, Teil 1", "Databases and data protection, part 1"),
          summary: L("Pflichtmodul (Datenkompetenz): Datenschutz als Freiheitsschutz mit den elementaren Prinzipien, Rechte von Betroffenen; einfache Abfragen und Änderungen an einer vorgegebenen Datenbank und Reflexion der gesellschaftlichen Folgen.", "Compulsory module (data literacy): data protection as protection of freedom with its basic principles, rights of data subjects; simple queries and changes on a given database and reflection on the social consequences."),
        },
        {
          code: "M5",
          title: L("Künstliche Intelligenz und Maschinelles Lernen", "Artificial intelligence and machine learning"),
          summary: L("Pflichtmodul (Datenkompetenz): Neuronen und neuronale Netze, überwachtes und unüberwachtes Lernen, Modelle trainieren und trainierte Modelle anwenden; Möglichkeiten, Grenzen, ethische Fragen, Bias und Missbrauch von KI.", "Compulsory module (data literacy): neurons and neural networks, supervised and unsupervised learning, training models and applying trained models; possibilities, limits, ethical questions, bias and misuse of AI."),
        },
        {
          code: "MVS",
          title: L("Datenbanken und Datenschutz, Teil 2 (Jahrgangsstufe 10)", "Databases and data protection, part 2 (grade 10)"),
          summary: L("Vertiefungsmodul für Jahrgang 10, nötig als Voraussetzung für Informatik als Abiturfach: SQL-Abfragen (SELECT, WHERE, AND/OR, Join, Funktionen), Datenbanken modellieren (ER-Modell, Schlüssel, Kardinalitäten) und implementieren, Qualitätskriterien (Redundanz, Anomalien), Schutzziele des Datenschutzes.", "Deepening module for grade 10, a prerequisite for choosing computer science as an Abitur subject: SQL queries (SELECT, WHERE, AND/OR, join, functions), modelling databases (ER model, keys, cardinalities) and implementing them, quality criteria (redundancy, anomalies), protection goals of data protection."),
        },
        {
          code: "W1",
          title: L("Hardwareprogrammierung / Mikrocontroller (Wahlpflicht)", "Hardware programming / microcontrollers (elective)"),
          summary: L("Aufbau von Mikroprozessorboards, analoges und digitales Ein-/Ausgeben, Sensoren und Aktoren steuern; einfache bis komplexere Hardwareprojekte mit blockbasierter oder textueller Programmierung.", "Structure of microprocessor boards, analogue and digital input/output, controlling sensors and actuators; simple to more complex hardware projects with block-based or text-based programming."),
        },
        {
          code: "W2",
          title: L("Codierung und Kryptologie (Wahlpflicht)", "Coding and cryptology (elective)"),
          summary: L("Codierungen wie Morsecode, ASCII, QR-Code und Barcode, Binärsystem und Umrechnung Dezimal–Binär, Steganografie, klassische mono- und polyalphabetische Verschlüsselung, Häufigkeitsanalyse und Kasiski-Test.", "Codings such as Morse code, ASCII, QR code and barcodes, binary system and decimal–binary conversion, steganography, classical mono- and polyalphabetic encryption, frequency analysis and the Kasiski test."),
          simulations: ["binaerzahlen"],
        },
        {
          code: "W3",
          title: L("Darstellung von Daten und Informationen im Internet (Wahlpflicht)", "Presenting data and information on the internet (elective)"),
          summary: L("Trennung von Inhalt und Formatierung, HTML-Grundlagen und CSS, Hyperlinks und Pfade, Webdesign, Barrierefreiheit und Urheberrecht.", "Separating content and formatting, HTML basics and CSS, hyperlinks and paths, web design, accessibility and copyright."),
        },
        {
          code: "W4",
          title: L("3D-Modellierung (Wahlpflicht)", "3D modelling (elective)"),
          summary: L("Maßstab und Perspektive in 2D und 3D, einfache Formen erzeugen, kombinieren und manipulieren; Pixel und Polygon als Darstellungsmittel.", "Scale and perspective in 2D and 3D, creating, combining and manipulating simple shapes; pixels and polygons as means of representation."),
        },
        {
          code: "W5",
          title: L("Digitale Fertigung (Wahlpflicht)", "Digital fabrication (elective)"),
          summary: L("Digitale Modelle erstellen und in Dateiformate überführen; optional 3D-Druck mit Slicing, Plotten und Lasern.", "Creating digital models and converting them to file formats; optionally 3D printing with slicing, plotting and laser cutting."),
        },
        {
          code: "W6",
          title: L("Robotik (Wahlpflicht)", "Robotics (elective)"),
          summary: L("Roboter im Alltag, Sensoren und Aktoren, eigenen Roboter aufbauen und programmieren, Programme testen und optimieren; Möglichkeiten und Grenzen von Robotern.", "Robots in everyday life, sensors and actuators, building and programming your own robot, testing and optimising programs; possibilities and limits of robots."),
        },
        {
          code: "W7",
          title: L("Codierung, Bearbeitung und Kompression von Bildern und Grafiken (Wahlpflicht)", "Coding, editing and compression of images and graphics (elective)"),
          summary: L("Pixelgrafiken (z. B. PBM/PPM), Auflösung, additive Farbmischung, Rasterisierung und Antialiasing, Vektorgrafiken (SVG); verlustfreie Kompression wie Lauflängencodierung und verlustbehaftete Verfahren.", "Pixel graphics (e.g. PBM/PPM), resolution, additive colour mixing, rasterisation and antialiasing, vector graphics (SVG); lossless compression such as run-length coding and lossy methods."),
        },
        {
          code: "W8",
          title: L("Zustandsorientierte Modellierung/Programmierung (Wahlpflicht)", "State-oriented modelling/programming (elective)"),
          summary: L("Endliche Automaten mit Zuständen, Zustandsübergängen, Ein- und Ausgabe; Alltagsautomaten modellieren und mit Automaten programmieren.", "Finite automata with states, transitions, input and output; modelling everyday machines and programming with automata."),
        },
      ],
    },
  ],
};
