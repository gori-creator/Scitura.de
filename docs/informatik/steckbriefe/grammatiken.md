# Formale Sprachen und Grammatiken (grammatiken) – Schwerpunkt

Klassenstufen: 10–13 · Länder: BY, BW, BE, BB, HB, HH, HE, MV, NI, NW, RP, SL, SN, ST, TH (nach `docs/INFORMATIK-PLAN.md`, Zeile 33) · Niveau: Sek I (Ende) / GK / LK

## Lernziele

1. Aus einer Grammatik (N, T, P, S) Wörter ableiten und das Ergebnis als Ableitungsbaum lesen.
2. Syntaxdiagramm und EBNF als zwei Schreibweisen derselben Regeln lesen und Wörter damit prüfen.
3. Reguläre Grammatik und endlichen Automaten ineinander übersetzen.
4. Reguläre Ausdrücke lesen, schreiben und ihre Grenzen nennen.
5. Sprachen in die Chomsky-Hierarchie einordnen und Grammatik-Typ und Sprach-Typ trennen.

## Fehlvorstellungen und Widerlegung

| Fehlvorstellung | So widerlegt die Simulation sie |
| --- | --- |
| „Eine Grammatik erzeugt nur ein Wort.“ | Ansicht „Ableiten“ listet weitere Wörter derselben Grammatik; die Ableitung eines anderen Zielworts beginnt mit derselben Regelmenge. |
| „Jede Regel darf nur einmal benutzt werden.“ | Neben jeder Regel steht, wie oft sie in der laufenden Ableitung benutzt wurde (3× und mehr). |
| „Mit regulären Ausdrücken geht alles, auch gleich viele a und b.“ | Vergleich des Ausdrucks mit aⁿbⁿ zeigt immer ein Gegenbeispiel. |
| „Grammatik vom Typ 2, also ist die Sprache nicht regulär.“ | Chomsky-Ansicht: a*b* mit einer Typ-3- und einer Typ-2-Grammatik; die Sprache bleibt Typ 3. |
| „Zwei verschiedene Ableitungsreihenfolgen heißen mehrdeutig.“ | Mehrdeutig ist erst, wer zwei verschiedene Bäume hat; der Baum ist unabhängig von der Reihenfolge. |

## Modelle und Verfahren

- Grammatik G = (N, T, P, S). Nichtterminale Großbuchstaben, Regeln auch mit mehreren Zeichen links (Typ 0/1).
- Ableitungsschritt: Regel an einer Stelle der Satzform anwenden. Gezählt werden Ableitungsschritte.
- Erreichbarkeit („verrannt“): für kontextfreie Grammatiken eine Tabelle „Nichtterminal A erzeugt Teilwort i..j“ bis zum Fixpunkt; für nicht verkürzende Grammatiken begrenzte Breitensuche.
- Reguläre Ausdrücke: eigener Parser, Thompson-Konstruktion, Simulation aller Zustände gleichzeitig (kein Backtracking, kein `RegExp` aus Eingaben).
- Syntaxdiagramm: derselbe Syntaxbaum wie beim regulären Ausdruck, daraus EBNF-Text und Zeichnung.
- Typbestimmung: 3 = rechts- oder linkslinear (A → a, aB, ε), 2 = links genau ein Nichtterminal, 1 = nicht verkürzend (dazu S → ε), sonst 0.

## Ansichten (mode)

- `ableiten`: Nichtterminal antippen, Regel antippen, Zielwort erreichen; zurück, Hinweis, Warnung bei Sackgasse.
- `baum`: der Ableitungsbaum wächst mit; zweiter Teil zeigt Mehrdeutigkeit (zwei Bäume, zwei Ergebnisse) gegen eine eindeutige Grammatik.
- `diagramm`: Syntaxdiagramm mit EBNF, Wort Zeichen für Zeichen.
- `regulaer`: reguläre Grammatik und Automat, Regel und Pfeil heben sich gegenseitig hervor.
- `regex`: Ausdruck eingeben, Diagramm und Zustandsmenge verfolgen, mit Zielsprache vergleichen.
- `chomsky`: Sprachen Typ 0–3 mit Grammatik, Maschine und Begründung.
- `ueben`: 14 Aufgabenarten auf zwei Niveaus, mit Eingaben.

## Interaktion und Tastatur

Alle Felder im Bild (Symbole, Regeln, Antworten, Beispielwörter) sind mit Tab erreichbar (`ctx.setKeyTargets`); Regler und Textfelder für Zielwort, Wort, Ausdruck und eigene Grammatik.

## Prüfwerte (von Hand)

- aaabbb aus S → aSb | ε: 4 Schritte.
- (()()) aus S → (S)S | ε: 3 Klammerpaare, 2·3 + 1 = 7 Schritte.
- a+a*a: eindeutige Grammatik 8 Schritte und 1 Baum; mehrdeutige Grammatik 5 Schritte und 2 Bäume; mit a = 2 die Werte 6 und 8.
- a+a+a+a in E → E+E: 5 Bäume (Catalan-Zahl).
- (a|b)*abb passt auf abb, aabb, babb, nicht auf ab.
- a*b* gegen aⁿbⁿ: kürzestes Gegenbeispiel `a`.

## Verwendete Kern-Bausteine

`sim-core` (Surface, TapTarget, Karten, Farben), `sim-core/info` (Zustandsdiagramm `drawDfa`/`layoutDfa`, DEA-Ausführung, Monospace-Schrift).

## Modellgrenzen

- Wörter höchstens 14 Zeichen, eigene Grammatik höchstens 80 Zeichen, regulärer Ausdruck höchstens 40 Zeichen.
- Die Ansicht „Reguläre Grammatik“ nutzt nur Grammatiken, die einen deterministischen Automaten ergeben.
- Type-0-Sprachen lassen sich nicht vorführen; gezeigt wird das Halteproblem nur beschrieben.
- Die Grammatik für aⁿbⁿcⁿ ist nicht verkürzend; streng kontextsensitiv geschrieben bräuchte CB → BC Zwischenregeln.

## Datenschutz und Daten

Alle Beispiele sind selbst erfunden. Eingaben bleiben im Browser.

## Bilder

Siehe `docs/BILDER-WUNSCHLISTE.md` (Runde 105) und `docs/BILDER.md`. Fotos zeigen Alltagsbezüge; Regeln, Bäume, Diagramme und Automaten sind immer gezeichnet, jede Kachel hat eine Ersatzgrafik.
