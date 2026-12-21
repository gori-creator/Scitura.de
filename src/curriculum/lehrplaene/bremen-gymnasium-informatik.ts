import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Bremen (Bildungsplan (Entwurf)).
 * Aufbereitung: docs/lehrplaene/bremen-gymnasium-informatik.json und bremen-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const bremenGymnasiumInformatik: StateCurriculum = {
  id: "bremen-gymnasium-informatik",
  subject: "informatik",
  slug: L('bremen-gymnasium', 'bremen-gymnasium'),
  state: L("Bremen", "Bremen"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Bildungsplan (Entwurf)",
  grades: [
    {
      grade: 7,
      toGrade: 9,
      sourceUrl: "https://www.bildung.bremen.de",
      note: L("ENTWURF (Arbeitsfassung für die Erprobung, Stand Mai 2026): Die Module gelten für das Gymnasium (G8), sind aber ohne Jahrgangszuordnung angegeben; die Stufe 7–9 ist eine Annahme. Jedes Untermodul hat einen Basisteil („2-stündig“) und einen Zusatz für „4-stündig“. Die Codes sind die Nummern der Module und Untermodule im Entwurf.", "DRAFT (working version for trial use, as of May 2026): the modules apply to the Gymnasium (G8) but are given without assignment to grades; the span 7–9 is an assumption. Each sub-module has a basic part (“2-hour”) and an addition for “4-hour”. Codes are the numbers of the modules and sub-modules in the draft."),
      units: [
        {
          code: "1",
          title: L("Informatiksysteme", "Computer systems"),
          summary: L("Prinzip von Eingabe, Verarbeitung, Ausgabe und Speicherung, Hardware und Speicher, Aufbau des Internets.", "Principle of input, processing, output and storage, hardware and storage, structure of the internet."),
          parts: [
            {
              code: "1.1",
              title: L("Digitalrechner", "Digital computers"),
              summary: L("EVA-S-Prinzip (Eingabe, Verarbeitung, Ausgabe, Speicherung) und verschiedene Arten von Digitalrechnern.", "The IPO-S principle (input, processing, output, storage) and different kinds of digital computers."),
            },
            {
              code: "1.2",
              title: L("Aufbau und Funktion von Informatiksystemen", "Structure and function of computer systems"),
              summary: L("Hardwarekomponenten und ihre Funktionen, Speicherorte und -medien; für das 4-stündige Niveau auch die lokale Infrastruktur zur Datenübertragung.", "Hardware components and their functions, storage places and media; at the 4-hour level also the local infrastructure for data transmission."),
            },
            {
              code: "1.3",
              title: L("Das Internet", "The internet"),
              summary: L("Dezentraler Aufbau des Internets mit Client, Server, Router, DNS und Protokoll; Internet als Infrastruktur und als Sammlung von Diensten.", "Decentralised structure of the internet with client, server, router, DNS and protocol; the internet as infrastructure and as a collection of services."),
            },
          ],
        },
        {
          code: "2",
          title: L("Daten und Information", "Data and information"),
          summary: L("Darstellung von Daten, Binärsystem, Bitmuster, grafische Codes, Pixelgrafik; Kompression, Steganografie und einfache Verschlüsselung; Entwicklung der Mensch-Maschine-Interaktion.", "Representing data, binary system, bit patterns, graphical codes, pixel graphics; compression, steganography and simple encryption; development of human-machine interaction."),
          parts: [
            {
              code: "2.1",
              title: L("Darstellen von Daten", "Representing data"),
              summary: L("Digital und analog, Codieren und Decodieren nach vorgegebenem Verfahren; im 4-stündigen Niveau verlustfreie und verlustbehaftete Kompression und eigene Codierungsverfahren.", "Digital and analogue, encoding and decoding with a given method; at the 4-hour level lossless and lossy compression and designing your own coding methods."),
            },
            {
              code: "2.2",
              title: L("Darstellungsformen von Daten", "Forms of representing data"),
              summary: L("Binärsystem, Umwandlung von Dezimalzahlen und Buchstaben in Bitmuster, 1D- und 2D-Codes mit Fehlertoleranz, Signal–Nachricht–Information, Pixelgrafiken; im 4-stündigen Niveau Mobilfunknetz, Steganografie, Caesar-Verschlüsselung und Alberti-Scheibe.", "Binary system, converting decimal numbers and letters into bit patterns, 1D and 2D codes with error tolerance, signal–message–information, pixel graphics; at the 4-hour level mobile networks, steganography, Caesar encryption and the Alberti disc."),
              simulations: ["binaerzahlen"],
            },
            {
              code: "2.3",
              title: L("Weichenstellungen der Informationsverarbeitung", "Milestones of information processing"),
              summary: L("Stationen der Mensch-Maschine-Interaktion (grafische Benutzeroberfläche, Gestensteuerung, Sprach- und Bilderkennung), Einfluss des Internets, (ethical) Hacking; im 4-stündigen Niveau Augmented, Mixed und Virtual Reality.", "Milestones of human-machine interaction (graphical user interface, gesture control, speech and image recognition), influence of the internet, (ethical) hacking; at the 4-hour level augmented, mixed and virtual reality."),
            },
          ],
        },
        {
          code: "3",
          title: L("Programmierung, Algorithmen und Automatisierung", "Programming, algorithms and automation"),
          summary: L("Visuelle Programmierung mit Anweisung, Sequenz, Schleife, Verzweigung und Variable in einer Miniwelt und mit Einplatinenrechner; Algorithmen beschreiben und darstellen, Grenzen von Algorithmen und KI; Automatisierung, im 4-stündigen Niveau auch Internet der Dinge, maschinelles Lernen und Entscheidungsbäume.", "Visual programming with statement, sequence, loop, branch and variable in a mini-world and with a single-board computer; describing and representing algorithms, limits of algorithms and AI; automation, at the 4-hour level also the internet of things, machine learning and decision trees."),
          parts: [
            {
              code: "3.1",
              title: L("Einstieg in die Programmierung", "Introduction to programming"),
              summary: L("Programme in einer visuellen Sprache entwickeln, testen und Fehler beheben, Sensoren und Aktoren am Einplatinenrechner steuern; im 4-stündigen Niveau Listen und maschinelles Lernen mit vortrainierten und selbst trainierten Modellen.", "Developing and testing programs in a visual language and fixing errors, controlling sensors and actuators with a single-board computer; at the 4-hour level lists and machine learning with pre-trained and self-trained models."),
            },
            {
              code: "3.2",
              title: L("Einfache Algorithmen", "Simple algorithms"),
              summary: L("Abläufe als Algorithmen in Alltagssprache und als Diagramm darstellen, Algorithmus mit Kontrollstrukturen entwerfen, Grenzen von Algorithmen und von KI an Beispielen erläutern.", "Describing procedures as algorithms in everyday language and as diagrams, designing an algorithm with control structures, explaining the limits of algorithms and of AI with examples."),
            },
            {
              code: "3.3",
              title: L("Automatisierung", "Automation"),
              summary: L("Kleine Szenen mit interagierenden Objekten in einer Miniwelt programmieren; im 4-stündigen Niveau Internet der Dinge, einfacher Klassifikator, Entscheidungsbaum, Overfitting und Einfluss der Trainingsdaten.", "Programming small scenes with interacting objects in a mini-world; at the 4-hour level internet of things, a simple classifier, decision tree, overfitting and the influence of training data."),
            },
          ],
        },
        {
          code: "4",
          title: L("Informatik, Mensch und Gesellschaft", "Computer science, people and society"),
          summary: L("Informatiksysteme und KI im Alltag und in der Arbeitswelt, Datenschutz und Datensparsamkeit, Cookies und Big Data, Digitalisierung der Verwaltung.", "Computer systems and AI in everyday life and the world of work, data protection and data minimisation, cookies and big data, digitalisation of administration."),
          parts: [
            {
              code: "4.1",
              title: L("Anwendungsbereiche der Informatik", "Application areas of computer science"),
              summary: L("Informatiksysteme und KI im Alltag entdecken und ihren Einfluss beschreiben; im 4-stündigen Niveau Einfluss auf die Arbeitswelt und Design Thinking.", "Discovering computer systems and AI in everyday life and describing their influence; at the 4-hour level influence on the world of work and design thinking."),
            },
            {
              code: "4.2",
              title: L("Grundlagen des Datenschutzes", "Fundamentals of data protection"),
              summary: L("Rechtlicher Rahmen (informationelle Selbstbestimmung, DSGVO, Datensparsamkeit, AGB), Verschlüsselung; im 4-stündigen Niveau Daten bei Mobilfunk, Messengern, Suchmaschinen und Chatbots sowie Filtern und Sortieren von Datensammlungen.", "Legal framework (informational self-determination, GDPR, data minimisation, terms and conditions), encryption; at the 4-hour level data from mobile networks, messengers, search engines and chatbots and filtering and sorting data collections."),
            },
            {
              code: "4.3",
              title: L("Wechselwirkung der Informationsverarbeitung mit der Gesellschaft", "Interaction of information processing with society"),
              summary: L("Vorstellungen und Ängste zu KI, Einfluss der Digitalisierung auf Arbeitswelt und Verwaltung (Digital First), Interessen bei der Gestaltung von Informatiksystemen.", "Ideas and fears about AI, influence of digitalisation on the world of work and administration (digital first), interests in the design of computer systems."),
            },
          ],
        },
      ],
    },
  ],
};
