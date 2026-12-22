# Grenzen der Berechenbarkeit (halteproblem) – Standard

Klassenstufen: 11–13 · Länder: BY Inf13 3; HB Q6; HE Q3.3, Q3.4; MV Q6.1; RP GF4, LF5; SL H9; SN GK2, LK3; TH Theoretische Informatik und Algorithmen (aus `docs/INFORMATIK-PLAN.md` Nr. 36) · Niveau: GK und LK

## Lernziele

1. Das Halteproblem formulieren: Gesucht ist ein Verfahren, das für jedes Programm und jede Eingabe nach endlicher Zeit richtig sagt, ob es hält.
2. Erklären, warum es ein solches Verfahren nicht geben kann (Widerspruch mit `strange`, Diagonalargument).
3. „Entscheidbar“, „halbentscheidbar“ und „nicht einmal halbentscheidbar“ sowie „lösbar, aber praktisch zu langsam“ unterscheiden.
4. Verstehen, was eine Schrittgrenze aussagt und was nicht.
5. Offene Fragen zu einzelnen Programmen (Collatz) von der Unentscheidbarkeit trennen.

## Vereinbarungen

- Die Programme stehen in der Lehrsprache. Gedacht wird mit **unbegrenztem Speicher** (beliebig große Zahlen). Ein echter Rechner mit endlichem Speicher hat nur endlich viele Zustände; das Argument gilt für ihn nicht in dieser Form.
- Ein **Schritt** ist eine ausgeführte Zuweisung oder Ausgabe, eine geprüfte Bedingung oder ein neuer Durchlauf einer `for`-Schleife.
- Die Schrittgrenze beendet nur die Simulation. „Bis hierher nicht angehalten“ ist keine Aussage über „läuft ewig“.
- Das Halteproblem ist **halbentscheidbar**, aber nicht entscheidbar.
- Church-Turing-These: eine These, kein beweisbarer Satz.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Man muss nur lange genug warten.“ | „Hält es an?“: Das Euler-Programm hält erst weit hinter der Startgrenze; beim wachsenden Programm ändert Warten nie etwas. Die Simulation nennt die Grenze ausdrücklich „kein Beweis“. |
| „Mit einem schnelleren Rechner geht es.“ | Tempo ändert die Zahl der Schritte nicht; im Widerspruch kommt keine Zeit vor (letzter Beweisschritt). |
| „Unentscheidbar heißt, man weiß es bei keinem Programm.“ | Bei den meisten Beispielen gibt es einen Beweis (wiederholter Zustand, Invariante, Ausführen); der vorsichtige Prüfer ist oft richtig. |
| „Das Halteproblem ist nur noch nicht gelöst.“ | „Der Widerspruch“: Es ist bewiesen, dass kein Prüfer existiert; Collatz ist dagegen offen. |
| „Halbentscheidbar ist dasselbe wie entscheidbar.“ | „Einordnen“: Ja-Antworten kommen durch Ausführen, ein Nein kommt so nie. |

## Algorithmen bzw. Modelle

- `programs.ts`: 11 feste Programme der Lehrsprache; `trace` führt sie mit dem Interpreter des Kerns aus (kein `eval`), zählt Schritte und meldet, wenn an einer Schleifenbedingung derselbe Zustand wiederkehrt (nur Programme ohne `for`).
- `model.ts`: Collatz mit `BigInt` und Grenze für die Länge; einfache Prüfer; Diagonaltabelle; Karten zum Einordnen; Beweisschritte.

## Ansichten (`mode`)

- `halt` – Hält es an?: vorhersagen, Schritt für Schritt laufen lassen, Schrittgrenze einstellen, Begründung ansehen.
- `collatz` – Startzahl wählen, Folge und Verlauf, Schrittzahl und größter Wert.
- `widerspruch` – Teil „Beweis“: beide Antworten von `halts(strange, strange)` führen zum Widerspruch; Teil „Tabelle“: Diagonalargument mit umschaltbaren Einträgen.
- `pruefer` – vier einfache Prüfer gegen die Programmliste.
- `klassen` – zwölf Fälle in vier Klassen einordnen.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Interaktion

Programm wählen, Vorhersage antippen, vor/zurück/abspielen; Startzahl tippen; Antwort „True/False“ antippen; Tabellenfelder umschalten; Prüfer und Programm antippen; Karte antippen, dann Klasse. Alle Flächen auch mit Tab und Enter.

## Beispiele (`presets`)

Countdown; wachsende Zahl; wiederholter Zustand; Überraschung nach vielen Schritten; niemand weiß es; Collatz 27; Collatz 97; Widerspruch; Diagonaltabelle; Prüfer austricksen; vorsichtiger Prüfer; Einordnen; Üben.

## Aufgaben

Grundniveau: hält oder nicht; Schleifendurchläufe; Collatz-Schritte; Collatz-Höchstwert; Schrittgrenze deuten; Endlosprogramm finden. Erhöht: `strange(strange)`; Diagonalzeile; Gegenbeispiel zu einem Prüfer; Probleme einordnen; wahre Aussage zum Halteproblem; Länge eines Zyklus.

## Prüfwerte (von Hand bzw. bekannt)

- Collatz: n = 27: 111 Schritte, Höchstwert 9232; n = 97: 118 Schritte; n = 871: 178 Schritte, Höchstwert 190996; n = 1: 0 Schritte.
- Countdown 10, je −3: Ausgabe −2 nach 4 Durchläufen. Suche x² mod 1000 = 444: x = 38 (38² = 1444). Euler: n = 40 (z = 1681 = 41²). Vollkommene Zahl nach 6: 28.
- Diagonalargument für alle 2^(n²) Tabellen mit n ≤ 4.

## Verwendete Kern-Bausteine

`Interpreter`, `parseProgram`, `StepPlayer`, `drawCodePanel`, `monoFont`, `fill`, `count` aus `src/sim-core/info`; `Surface`, `TapTarget`, `seededRandom`, `roundRect` aus `src/sim-core`.

## Modellgrenzen, die genannt werden

- Unbegrenzter Speicher ist eine Vereinbarung; die Collatz-Folge wird bei sehr großer Länge abgebrochen.
- Die Wiederholungsprüfung beweist nur Endlosschleifen mit wiederkehrendem Zustand.
- `halts` ist ein angenommenes Programm, das es nicht gibt.

## Datenschutz und Daten

Alle Programme und Fälle sind mitgeliefert; keine Personendaten, nichts wird gespeichert.

## Bilder

Runde 108 in `docs/BILDER-WUNSCHLISTE.md` (Hamsterrad, Möbiusband, Endlostreppe, Spiegel im Spiegel, Dominoreihe, Schneekugel, Wartemarken, Hagelkörner, Karussell, Titelbild); 15 Fotos aus anderen Simulationen übernommen. Programme, Tabellen, Diagramme und Zahlen bleiben gezeichnet.
