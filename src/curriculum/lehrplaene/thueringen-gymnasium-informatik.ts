import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Thüringen (Lehrplan).
 * Aufbereitung: docs/lehrplaene/thueringen-gymnasium-informatik.json und thueringen-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const thueringenGymnasiumInformatik: StateCurriculum = {
  id: "thueringen-gymnasium-informatik",
  subject: "informatik",
  slug: L('thueringen-gymnasium', 'thuringia-gymnasium'),
  state: L("Thüringen", "Thuringia"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Lehrplan",
  grades: [
    {
      grade: 5,
      toGrade: 6,
      sourceUrl: "https://www.schulportal-thueringen.de/",
      note: L("Medienbildung und Informatik 5/6; Klassenstufen 7–10 und Oberstufe fehlen (Quelle fehlt).", "Media education and computer science grades 5/6; grades 7–10 and upper secondary are missing (source missing)."),
      units: [
        {
          code: "2.1.1",
          title: L("Informatiksysteme kompetent nutzen", "Using computer systems competently"),
          summary: L("Bestandteile von Rechenanlagen, Zusammenspiel von Hardware, Software und Vernetzung, EVAS-Prinzip, Dateitypen, Daten und Informationen, sichere Passwörter, Begriffe Klasse, Objekt und Attribut.", "Components of computers, interplay of hardware, software and networking, IPOS principle, file types, data and information, secure passwords, the terms class, object and attribute."),
        },
        {
          code: "2.1.2",
          title: L("Algorithmen in Informatikprojekten", "Algorithms in computing projects"),
          summary: L("Handlungsvorschriften entwerfen, algorithmische Grundbausteine, Parameter, feste Wiederholungen statt gleicher Sequenzen, elementare Algorithmen in grafischen Programmierwerkzeugen.", "Designing instructions, basic algorithmic building blocks, parameters, fixed-count repetition instead of identical sequences, elementary algorithms in graphical programming tools."),
        },
        {
          code: "2.1.3",
          title: L("Bilder und Grafiken gestalten", "Creating images and graphics"),
          summary: L("Rastergrafik aus Pixeln, Graustufen und RGB, Binärsystem, Größeneinheiten, verlustfreie und verlustbehaftete Kompression, Bild in Bitfolge überführen.", "Raster graphics made of pixels, grey scale and RGB, binary system, size units, lossless and lossy compression, turning an image into a bit sequence."),
          simulations: ["binaerzahlen"],
        },
        {
          code: "2.1.4",
          title: L("Präsentationen unter Beachtung des Urheberrechts gestalten", "Creating presentations with respect to copyright"),
          summary: L("Suchstrategien, Bildrecherche und Lizenzen, Gestaltungsgrundsätze, Urheber- und Persönlichkeitsrecht.", "Search strategies, image research and licences, design principles, copyright and personality rights."),
          method: true,
        },
        {
          code: "2.1.5",
          title: L("Texte strukturieren und gestalten, Zitate und Quellenangaben", "Structuring and formatting texts, quotations and sources"),
          summary: L("Dateiformate, Strukturierung von Dokumenten, Formatvorlagen, Quellenangaben.", "File formats, structuring documents, style templates, source citations."),
          method: true,
        },
        {
          code: "2.1.6",
          title: L("In der vernetzten Welt kommunizieren", "Communicating in the networked world"),
          summary: L("Kommunikationsmodell, lokale und globale Netze, einfaches Schichtenmodell des Internets, E-Mail- und WWW-Adressen, Suchmaschinen, sicheres Kommunizieren, Netiquette.", "Communication model, local and global networks, a simple layer model of the internet, email and web addresses, search engines, safe communication, netiquette."),
        },
        {
          code: "2.1.7",
          title: L("Projektarbeit an Wahlpflichtthemen (Multimedia, Computerspiele, Informatik historisch)", "Project work on elective topics (multimedia, computer games, history of computing)"),
          summary: L("Ein Wahlthema ist verbindlich zu wählen und im Projekt zu vertiefen.", "One elective topic must be chosen and deepened in a project."),
          method: true,
        },
      ],
    },
  ],
};
