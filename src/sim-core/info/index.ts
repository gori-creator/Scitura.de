/**
 * Informatik-Kern: einziger Einstieg für Informatik-Simulationen
 * (`import { … } from '../../../sim-core/info'`).
 *
 * - `steps`: Schritt-Recorder und Schritt-Player (vor, zurück, abspielen, Zähler)
 * - `bits`: Stellenwertsysteme mit Rechenweg, Schreibweise, Zweierkomplement, Bit-Lampen
 * - `array-view`: Feld- und Balkenansicht mit Index, Zeigern und Rollen
 * - `fill`: Werte in Texte einsetzen, mit Einzahl und Mehrzahl (`{n|Zug|Züge}`)
 * - `code-panel`: Code mit hervorgehobener Zeile, Zählerfeld
 * - `style`: Rollen (Farbe + Form) und Monospace-Schrift
 * - `lang`: Lehrsprache (Lexer, Parser, Interpreter, Fehlermeldungen, Textausgabe)
 * - `blocks`: Block-Editor (Palette, Ziehen, Einfügemarke, Felder, Tastatur)
 * - `circuit`: Schaltnetze (Auswertung, Wahrheitstafel, KV-Diagramm, Symbole, Schaltungs-Editor)
 * - `automaton`: endliche Automaten (Ausführen, Vergleich, kleinste Zustandszahl, Zustandsdiagramm, Editor)
 * - `crypto`: klassische Verschlüsselung (Text vorbereiten, Caesar, Substitution, Häufigkeiten, Chiffrierscheibe), Rechnen mit Resten und kleine Schlüsselpaare
 * - `own`: eigene Zahlenlisten prüfen (wurde etwas weggelassen?)
 * - `net`: Webadressen zerlegen, IPv4-Adressen, schnellster Weg im Netz, Gerätesymbole
 * - `sql`: kleine lesende SQL-Teilmenge mit Zwischenschritten und Relationenalgebra
 * - `machine`: Modellrechner (Befehlssatz, Übersetzer, Befehlszyklus in Teilschritten, Zeitleiste)
 * - `learn`: Entscheidungsbaum, künstliches Neuron und neuronales Netz lernen, Beispiele auszählen, Vertauschungstafel
 * - `calls`: Aufrufe eines Programms der Lehrsprache als Stapel und als Baum (Schritte, Anordnung, Zeichnung)
 * - `sort`: Bubble Sort, Selection Sort, Insertion Sort, Merge Sort und Quicksort mit Schritten, Zählern und Programm
 */
export * from './steps';
export * from './bits';
export * from './fill';
export * from './array-view';
export * from './code-panel';
export * from './style';
export * from './lang';
export * from './blocks';
export * from './circuit';
export * from './automaton';
export * from './crypto';
export * from './net';
export * from './own';
export * from './sql';
export * from './machine';
export * from './learn';
export * from './calls';
export * from './sort';
