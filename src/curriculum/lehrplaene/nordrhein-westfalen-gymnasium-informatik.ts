import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Nordrhein-Westfalen (Kernlehrplan).
 * Aufbereitung: docs/lehrplaene/nordrhein-westfalen-gymnasium-informatik.json und nordrhein-westfalen-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const nordrheinWestfalenGymnasiumInformatik: StateCurriculum = {
  id: "nordrhein-westfalen-gymnasium-informatik",
  subject: "informatik",
  slug: L('nordrhein-westfalen-gymnasium', 'north-rhine-westphalia-gymnasium'),
  state: L("Nordrhein-Westfalen", "North Rhine-Westphalia"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Kernlehrplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.schulentwicklung.nrw.de/lehrplaene/lehrplannavigator-s-i/",
      note: L("Verpflichtendes Fach Informatik in Klasse 5–6; Wahlpflicht 7–10 und Oberstufe sind nicht erfasst (Quelle fehlt). Codes sind eigene Kürzel.", "Compulsory subject computer science in grades 5–6; elective 7–10 and upper secondary are not covered (source missing). Codes are own abbreviations."),
      units: [
        {
          code: "IF1",
          title: L("Information und Daten", "Information and data"),
          summary: L("Daten und ihre Codierung, Binärsystem, Datenmengen, Informationsgehalt und einfache Verschlüsselung.", "Data and their coding, the binary system, data quantities, information content and simple encryption."),
          parts: [
            {
              code: "IF1.1",
              title: L("Daten und ihre Codierung", "Data and their coding"),
              summary: L("Datenbegriff, Zusammenhang von Information und Daten, Codieren und Decodieren im Binärsystem, Einheiten und Vergleich von Datenmengen.", "Concept of data, relation between information and data, encoding and decoding in the binary system, units and comparison of data quantities."),
              simulations: ["binaerzahlen"],
            },
            {
              code: "IF1.2",
              title: L("Verschlüsselungsverfahren", "Encryption methods"),
              summary: L("Einfaches Transpositionsverfahren; Verschlüsselungsverfahren unter Sicherheitsaspekten vergleichen.", "A simple transposition cipher; comparing encryption methods with respect to security."),
            },
          ],
        },
        {
          code: "IF2",
          title: L("Algorithmen", "Algorithms"),
          summary: L("Handlungsvorschriften, algorithmische Grundstrukturen, Programmablaufplan und Struktogramm, Implementation in einer visuellen Programmiersprache.", "Instructions, basic algorithmic structures, flowcharts and structograms, implementation in a visual programming language."),
          parts: [
            {
              code: "IF2.1",
              title: L("Algorithmen und algorithmische Grundkonzepte", "Algorithms and basic algorithmic concepts"),
              summary: L("Eindeutige Handlungsvorschriften formulieren, in Programmablaufplan oder Struktogramm überführen, schrittweise ausführen; Sequenz, Verzweigung und Schleife erkennen.", "Formulating unambiguous instructions, turning them into flowcharts or structograms, executing them step by step; recognising sequence, branch and loop."),
            },
            {
              code: "IF2.2",
              title: L("Implementation von Algorithmen", "Implementing algorithms"),
              summary: L("Algorithmen in einer visuellen Programmiersprache umsetzen, Modularisierung, Testen und Analysieren von Algorithmen.", "Implementing algorithms in a visual programming language, modularisation, testing and analysing algorithms."),
            },
          ],
        },
        {
          code: "IF3",
          title: L("Automaten und künstliche Intelligenz", "Automata and artificial intelligence"),
          summary: L("Einfache Automaten des Alltags sowie Grundprinzipien des maschinellen Lernens mit Entscheidungsbäumen und neuronalen Netzen.", "Simple everyday automata and basic principles of machine learning with decision trees and neural networks."),
          parts: [
            {
              code: "IF3.1",
              title: L("Aufbau und Wirkungsweise einfacher Automaten", "Structure and operation of simple automata"),
              summary: L("Funktionsweise von Automaten aus dem Alltag erläutern und Abläufe grafisch darstellen.", "Explaining how everyday automata work and showing their processes graphically."),
            },
            {
              code: "IF3.2",
              title: L("Maschinelles Lernen mit Entscheidungsbäumen", "Machine learning with decision trees"),
              summary: L("Grundprinzip eines Entscheidungsbaums als Prinzip des maschinellen Lernens handelnd darstellen.", "Showing the basic principle of a decision tree as a principle of machine learning through hands-on activity."),
            },
            {
              code: "IF3.3",
              title: L("Maschinelles Lernen mit neuronalen Netzen", "Machine learning with neural networks"),
              summary: L("Grundlegende Funktionsweise künstlicher neuronaler Netze an Anwendungsbeispielen beschreiben.", "Describing the basic working of artificial neural networks in application examples."),
            },
          ],
        },
        {
          code: "IF4",
          title: L("Informatiksysteme", "Computer systems"),
          summary: L("Aufbau vernetzter Informatiksysteme, EVA-Prinzip, Datenverwaltung und Dateiorganisation.", "Structure of networked computer systems, the input-processing-output principle, data management and file organisation."),
          parts: [
            {
              code: "IF4.1",
              title: L("Aufbau und Funktionsweise von Informatiksystemen", "Structure and function of computer systems"),
              summary: L("Beispiele und Grundkomponenten (vernetzter) Informatiksysteme, EVA-Prinzip, Möglichkeiten der Datenverwaltung, strukturierte Dateiverwaltung.", "Examples and basic components of (networked) computer systems, the IPO principle, options for data management, structured file management."),
            },
            {
              code: "IF4.2",
              title: L("Anwendung von Informatiksystemen", "Using computer systems"),
              summary: L("Informatiksysteme zur Datenverarbeitung, Kommunikation und Kooperation gezielt einsetzen.", "Using computer systems purposefully for data processing, communication and cooperation."),
              method: true,
            },
          ],
        },
        {
          code: "IF5",
          title: L("Informatik, Mensch und Gesellschaft", "Computing, people and society"),
          summary: L("Informatiksysteme in Lebens- und Arbeitswelt, Datenbewusstsein, Datensicherheit und Sicherheitsregeln.", "Computer systems in everyday and working life, data awareness, data security and safety rules."),
          parts: [
            {
              code: "IF5.1",
              title: L("Informatiksysteme in der Lebens- und Arbeitswelt", "Computer systems in everyday and working life"),
              summary: L("Bedeutung und Auswirkungen des Einsatzes von Informatiksystemen an Beispielen.", "Importance and effects of using computer systems, with examples."),
            },
            {
              code: "IF5.2",
              title: L("Datenbewusstsein, Datensicherheit und Sicherheitsregeln", "Data awareness, data security and safety rules"),
              summary: L("Verarbeitung personenbezogener Daten, Nutzen und Risiken im Umgang mit Daten, Sicherheitsregeln.", "Processing of personal data, benefits and risks of handling data, safety rules."),
            },
          ],
        },
      ],
    },
  ],
};
