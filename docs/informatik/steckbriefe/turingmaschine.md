# Turingmaschine (turingmaschine) – Schwerpunkt

Klassenstufen: 11–13 · Länder: BY Inf13 1, Inf13 3; BE/BB in-3.2; HE Q3.4; MV Q6.1; RP GF4, LF1, LF5; SL H9; TH Q4.1 (aus `docs/INFORMATIK-PLAN.md` Nr. 35) · Niveau: GK und LK

## Lernziele

1. Aufbau einer deterministischen Einband-Turingmaschine beschreiben: Band, Kopf, Zustand, Regeltabelle.
2. Eine Berechnung Schritt für Schritt nachvollziehen und vorhersagen.
3. Die Idee einer Maschine in Phasen erklären und eine eigene Regeltabelle entwerfen und testen.
4. Schrittzahl und Zahl der Zustände unterscheiden.
5. Verstehen, warum eine Schrittgrenze allein nichts über das Halten aussagt (Busy Beaver).

## Vereinbarungen

- Band nach beiden Seiten unbegrenzt; leere Zellen zeigen das Leerzeichen □.
- Regel: (Zustand, gelesenes Zeichen) → (geschriebenes Zeichen, Kopfbewegung L/N/R, Folgezustand).
- Gibt es keine passende Regel, **hält** die Maschine. Sie akzeptiert, wenn der Zustand dabei ein Endzustand ist.
- Der Übergang in den Haltezustand zählt als Schritt (übliche Zählung beim Busy Beaver).
- Die Simulation bricht nach einer einstellbaren Schrittzahl ab: „angehalten nach N Schritten“. Das ist keine Aussage darüber, ob die Maschine hält.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Eine Turingmaschine ist ein echtes Gerät.“ | Das Band wächst ohne Ende, sobald der Kopf den Rand erreicht; „Verstehen“ und Lernmaterial nennen sie ein Rechenmodell. |
| „Mehr Zustände machen die Maschine langsamer.“ | „Vergleichen“: Verdoppeln mit 8 statt 5 Zuständen braucht deutlich weniger Schritte; gerade Anzahl mit 4 statt 2 Zuständen braucht genau gleich viele. |
| „Lange Laufzeit heißt, sie hält nie.“ | Busy Beaver: Schrittgrenze 50 bricht den 4-Zustände-Biber ab, bei 107 hält er. |
| „Angehalten an der Schrittgrenze heißt Endlosschleife.“ | Meldung nennt nur die Grenze; Grenze erhöhen ändert das Ergebnis. |
| „Am Wortende hört die Maschine von selbst auf.“ | Der Kopf läuft vor und zurück und über das Wort hinaus; sie hält nur ohne passende Regel. |

## Algorithmen bzw. Modelle

`model.ts`: `runMachine(maschine, wort, grenze)` liefert alle Konfigurationen (Zustand, Kopf, Band, benutzte Regel) als Schritte; gezählt werden Regelanwendungen. Die Anzeige liest nur diese Schritte. Wiederholt sich eine Konfiguration genau, wird das als Tatsache genannt (dann wiederholt sich ab dort alles).

## Ansichten (`mode`)

- `lauf` – Maschine laufen lassen: Band, Kopf, Zustand, Tabelle mit hervorgehobener Regel, ein Satz je Schritt.
- `verstehen` – Idee in Phasen: Aufgabe jedes Zustands, Tabelle, Band-Zeit-Bild, Beispielwörter.
- `eigen` – eigene Maschine: Tabelleneditor, Auftrag mit Prüfung aller kurzen Wörter, Gegenbeispiel.
- `vergleich` – zwei Maschinen für dieselbe Aufgabe: Schritte nach Wortlänge.
- `biber` – Busy Beaver mit 2, 3 (zwei Rekordhalter) und 4 Zuständen, eigene Maschine zum Vergleich.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Interaktion

Wort tippen; Schritte vor/zurück/abspielen; Tabellenzelle antippen und Zeichen, Richtung, Folgezustand wählen (alles auch mit Tab und Enter). Eigene Maschine steht kompakt und geprüft im Link (Parameter `tm`).

## Beispiele (`presets`)

binär +1; Bits umdrehen; gerade Anzahl von Einsen; unär addieren; Einsen verdoppeln; Wort kopieren; aⁿbⁿ; aⁿbⁿcⁿ; Palindrom; Pendel (Endlosschleife); Vergleich; Biber 3 und 4; eigene Maschine; Üben.

## Aufgaben

Grundniveau: nächste Regel; Band nach einem Schritt; Ergebnis von binär +1; akzeptiertes Wort; Schritte zählen; Zahl der Tabellenfelder. Erhöht: Zweck einer Tabelle; fehlerhafte Maschine; Einsen eines Bibers; Schritte beim Verdoppeln; Schrittgrenze deuten; Zustände und Laufzeit.

## Prüfwerte (von Hand bzw. aus der Literatur)

- binär +1: 1011 → 1100; 111 → 1000; leeres Band → 1.
- Busy Beaver: 2 Zustände 6 Schritte, 4 Einsen; 3 Zustände Σ = 6 (14 Schritte) und S = 21 (5 Einsen) von verschiedenen Maschinen; 4 Zustände 107 Schritte, 13 Einsen.
- Jede Beispielmaschine gegen eine Referenzfunktion für alle Wörter bis Länge 8 (`tests/turingmaschine.test.ts`).

## Verwendete Kern-Bausteine

`StepPlayer`, `StepRecorder`, `monoFont`, `txt` aus `src/sim-core/info`; `Surface`, `TapTarget`, `seededRandom`, `roundRect` aus `src/sim-core`.

## Modellgrenzen, die genannt werden

- Ein Band, deterministisch; Mehrband- und nichtdeterministische Maschinen können nicht mehr berechnen, sind aber nicht gezeigt.
- Die Church-Turing-These ist eine These, kein beweisbarer Satz.
- Halteproblem nur als Ausblick (eigene Simulation `halteproblem`).

## Datenschutz und Daten

Alle Maschinen sind mitgeliefert oder stehen im Link; keine Personendaten.

## Bilder

Runde 101 in `docs/BILDER-WUNSCHLISTE.md`: je Beispielmaschine ein Alltagsgegenstand, dazu Biber und Aufgabenbilder. Band, Kopf, Tabelle und Diagramme bleiben gezeichnet.
