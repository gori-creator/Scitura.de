# Aussagenlogik und Wahrheitstafeln (aussagenlogik) – Standard

Klassenstufen: 6–13 · Länder: nach `docs/INFORMATIK-PLAN.md` Nr. 37 (BY Inf12 4; BW 8.M2, 9.M2, 10.M2, LF7; HH M1; HE Q4.1; MV 6.1, 10.3; SL 8.2.1; SN 10.1) · Niveau: Sek I und Sek II

## Lernziele

1. Aussagen mit und, oder, nicht, entweder-oder und wenn-dann verknüpfen und den Wahrheitswert bestimmen.
2. Wahrheitstafeln mit Zwischenspalten aufstellen.
3. Bedingungen in Programmen auswerten, mit Rangfolge (`not` vor `and` vor `or`) und Kurzschlussauswertung.
4. Ausdrücke umformen (De Morgan, doppelte Verneinung, Ausklammern) und auf Gleichheit prüfen.
5. (Vertiefung) Disjunktive Normalform ablesen und mit dem KV-Diagramm vereinfachen.

## Vereinbarungen

- Wahrheitswerte: wahr = 1, falsch = 0. In der Einstiegsansicht stehen nur die Wörter.
- Rangfolge: nicht, und, entweder-oder, oder, wenn-dann. `xor` zwischen `and` und `or` ist eine Vereinbarung dieser Simulation; `and` in einem `or` wird immer geklammert angezeigt.
- Tafelzeilen: Binärzahlen aufwärts, A ist die höchste Stelle.
- Bedingungen: Python-nahe Lehrsprache; Zahlen ungleich 0 zählen als `True`; `and`/`or` werten von links aus und brechen ab, sobald das Ergebnis feststeht.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „oder heißt immer entweder-oder“ | Verknüpfungen: bei „beide wahr“ stehen ODER und ENTWEDER-ODER nebeneinander mit verschiedenen Ergebnissen. |
| „nicht (A und B) ist nicht A und nicht B“ | Umformen, Regel „Häufiger Fehler“: die abweichenden Zeilen sind markiert. |
| „Aus wenn A, dann B folgt wenn B, dann A“ | Verknüpfungen (wenn-dann) und Umformen: Umkehrung mit eigener Spalte und Gegenbeispielzeile. |
| „x > 3 or 5 funktioniert wie gesprochen“ | Bedingungen: die 5 zählt als True, die Bedingung ist für jedes x wahr. |
| „Alle Teile einer Bedingung werden immer ausgewertet“ | Bedingungen: Schutz vor Division durch null, übersprungener Teil ist sichtbar markiert. |

## Algorithmen bzw. Modelle

Eigener Parser (kein `eval`), Auswertung, Wahrheitstafel; Umformen in einzelnen Schritten mit benanntem Gesetz; DNF, Primblöcke und kleinste Überdeckung aus dem Kern (`primeTerms`, `minimize`).

## Ansichten (`mode`)

- `verkn` – Verknüpfungen im Alltag. `tafel` – eigene Ausdrücke, Tafel, Selbermachen. `bed` – Bedingungen im Programm. `umform` – Regeln, zwei Ausdrücke vergleichen, schrittweise vereinfachen. `kv` – Normalform und KV-Diagramm. `ueben` – 12 Aufgabenarten.

## Interaktion

Aussagen antippen, Tafelfelder antippen, Ausdruck eintippen, Werte mit Plus und Minus, KV-Felder auswählen und Blöcke bilden. Alle Flächen auch mit Tab und Enter.

## Beispiele (`presets`)

Regenschirm, Türschloss mit zwei Schlüsseln, Alarmanlage, Versprechen (wenn-dann), eigene Tafel, Selbermachen, Achterbahn, Kurzschluss, `x > 3 or 5`, De Morgan, Fehler-Regel, Vereinfachen, KV mit Block über den Rand, Üben.

## Aufgaben

Grundniveau: Alltagssatz, Tafelzeile, passende Verknüpfung, oder/entweder-oder, Bedingung mit Werten, Zahl der wahren Zeilen. Erhöht: De Morgan, Ausdruck zur Tafel, Kurzschluss, Rangfolge, Zahl der KV-Blöcke, Umkehrung und Kontraposition.

## Prüfwerte

- `A ∧ (B ∨ ¬C)`: 1 in 3 von 8 Zeilen.
- `¬(A ∧ B)` = `¬A ∨ ¬B`; `¬A ∧ ¬B` weicht in 2 Zeilen ab.
- `A → B` falsch nur für A = 1, B = 0.
- f(A,B,C,D) = 1 genau für die vier Ecken des KV-Diagramms: ¬B ∧ ¬D.

## Verwendete Kern-Bausteine

`StepPlayer`, `drawCodePanel`, `fill`, `monoFont`, `kvLayout`, `kvBlocks`, `primeTerms`, `minimize`, `termText` aus `src/sim-core/info`.

## Modellgrenzen

Höchstens 4 Variablen und 9 Verknüpfungen; keine Quantoren; Bedingungen ohne verkettete Vergleiche. Schaltungen zu diesen Ausdrücken zeigt die Simulation „Logikgatter und Schaltnetze“.

## Datenschutz und Daten

Alles mitgeliefert; nichts wird gespeichert oder gesendet.

## Bilder

Runde 110 in `docs/BILDER-WUNSCHLISTE.md`; vorhandene Fotos aus anderen Simulationen übernommen.

## Stand der Umsetzung (22.12.2026)

- Neun Alltagsszenen (Regenschirm, Tür, Alarmanlage, Achterbahn, Fußgängerampel, Nachtisch, Fahrradlicht, Aufzug, Spülmaschine).
- Schrittweises Vereinfachen ersetzt `xor` nur zwischen einfachen Teilen (Variable oder verneinte Variable); verschachtelt würde der Ausdruck unlesbar lang. Die Wahrheitstafel bleibt bei jedem Schritt gleich (Test).
- Mit ausgeblendetem Ergebnis (`_hide=1`) entfallen auch die Begründung zur Szene und der Hinweis zur Bedingung, weil beide die Lösung verraten.
- Fachlicher Entwurf: die Zuordnung zu den Länder-Lehrplänen folgt dem Anhang des Informatik-Plans.
