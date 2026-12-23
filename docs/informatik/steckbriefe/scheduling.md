# Prozesse und Scheduling (scheduling) – Standard

Klassenstufen: 9–13 · Länder: BY Inf12 5; RP LF2; SH BK2; ST 9.2.2 (aus `docs/INFORMATIK-PLAN.md`) · Thema: `betriebssystem` · Niveau: Sek I (Grundniveau) und Oberstufe (erhöhtes Niveau)

## Lernziele

1. Prozesse mit Ankunfts- und Rechenzeit beschreiben und ihre Zustände (bereit, rechnend, wartend, fertig) verfolgen.
2. First Come First Served, Shortest Job First, Shortest Remaining Time First, Round Robin und Prioritäten auf dieselben Prozesse anwenden und als Zeitstrahl darstellen.
3. Wartezeit, Durchlaufzeit und Antwortzeit berechnen und unterscheiden.
4. Den Einfluss von Zeitscheibe und Umschaltkosten untersuchen.
5. Verhungern erkennen, Altern als Gegenmittel erklären und „gleichzeitig“ auf einem Kern von echter Parallelität trennen.

## Vereinbarungen (in Simulation und Lernmaterial genannt)

- Ganze Zeiteinheiten; ein Prozessorkern (mehrere Kerne nur im Ausblick).
- Gleichstand bei Shortest Job First, Shortest Remaining Time First und Prioritäten: zuerst, wer früher angekommen ist, dann der Name (A vor B).
- Shortest Remaining Time First unterbricht nur, wenn die Restzeit eines anderen **echt kleiner** ist.
- Round Robin: Endet eine Zeitscheibe, kommen erst die neu Angekommenen (und die aus Ein-/Ausgabe Zurückgekehrten) in die Warteschlange, danach der Unterbrochene.
- Gleichzeitige Ankunft: nach Namen. Ankunft und Rückkehr aus Ein-/Ausgabe gleichzeitig: erst die Ankunft.
- Prioritäten: 1 ist die höchste, nicht unterbrechend. Altern: je `al` Zeiteinheiten ununterbrochenes Warten eine Stufe höher.
- Umschaltkosten nur bei Round Robin: beim Wechsel von einem Prozess zu einem anderen; nicht beim ersten Start, nicht nach Leerlauf, nicht beim Weiterrechnen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Ein Kern rechnet mehrere Programme gleichzeitig.“ | „Irrtümer“ 1 und „Gerechtigkeit: scheinbar gleichzeitig“: in jeder Zeiteinheit genau einer. |
| „Kürzester zuerst ist immer am besten.“ | Irrtum 2 und Verhungern: Der lange Prozess wartet. |
| „Eine kleinere Zeitscheibe ist immer besser.“ | Irrtum 3 und Ansicht „Zeitscheibe“: mit Umschaltkosten geht Zeit verloren. |
| „Wartezeit und Durchlaufzeit sind dasselbe.“ | Irrtum 4 und „Kennzahlen“ mit Formeln. |
| „Hohe Priorität heißt, das Programm rechnet schneller.“ | Irrtum 5: gleiche Rechenzeit, nur früherer Start. |
| „100 % Auslastung heißt, jeder wird schnell bedient.“ | Irrtum 6: Kern immer beschäftigt, kurze Prozesse warten lange. |

## Modell und was gezählt wird

`model.ts` rechnet ereignisgesteuert und liefert Zeitabschnitte (rechnen, umschalten, Leerlauf) und je Prozess Zustandsabschnitte. Gezählt werden Zeiteinheiten und Umschaltungen. Der Test vergleicht mit einer zweiten, Zeitschritt für Zeitschritt rechnenden Umsetzung.

## Ansichten (mode)

- Zeitstrahl: Zustandsdiagramm, Warteschlange und Gantt-Zeitstrahl Schritt für Schritt, mit Ein-/Ausgabe als Zusatz.
- Strategien: fünf Zeitstrahlen derselben Prozesse.
- Kennzahlen: Tabelle, Formeln, Rechnung für einen Prozess, Balkenvergleich.
- Zeitscheibe: Größe und Umschaltkosten, Kurve über die Zeitscheibe.
- Gerechtigkeit: Verhungern und Altern, scheinbar gleichzeitig, mehrere Kerne.
- Irrtümer: sechs Behauptungen mit gerechnetem Gegenbeispiel.
- Üben: zwölf Aufgabenarten auf zwei Niveaus.

## Interaktion

Regler für die Zahl der Prozesse und für Ankunft, Rechenzeit und Priorität des gewählten Prozesses; Schritt-Knöpfe und Abspielen; Zeilen und Spalten antippen (auch per Tastatur).

## Beispiele

Lehrbuchbeispiel mit vier Prozessen, langer Prozess zuerst (Konvoi), alle gleichzeitig, Leerlauf, Ein-/Ausgabe, Zeitscheibe 1 mit Umschaltkosten, große Zeitscheibe, Verhungern, Altern, mehrere Kerne, Irrtümer.

## Aufgaben

Grundniveau: Ende bei FCFS, Wartezeit bei FCFS, Reihenfolge bei SJF, Durchlaufzeit, Zustand zur Zeit t, wer rechnet bei Round Robin. Erhöht: mittlere Wartezeit bei Round Robin, Ende bei SRTF, mittlere Wartezeit bei SRTF, Reihenfolge nach Prioritäten, Ende mit Umschaltkosten, beste Strategie.

## Prüfwerte (von Hand gerechnet)

A (Ankunft 0, Rechenzeit 5), B (1, 3), C (2, 8), D (3, 2):
FCFS: A 0–5, B 5–8, C 8–16, D 16–18; Wartezeiten 0, 4, 6, 13; Mittel 5,75.
SJF: A 0–5, D 5–7, B 7–10, C 10–18; Wartezeiten 0, 6, 8, 2; Mittel 4.
SRTF: A 0–1, B 1–4, D 4–6, A 6–10, C 10–18; Wartezeiten 5, 0, 8, 1; Mittel 3,5.
Round Robin q = 2: A 0–2, B 2–4, C 4–6, A 6–8, D 8–10, B 10–11, C 11–13, A 13–14, C 14–18.

## Verwendete Kern-Bausteine

`sim-core` (Surface, TapTarget, drawCard, roundRect, seededRandom), `sim-core/info` (fill).

## Modellgrenzen

Rechenzeiten sind vorher bekannt (in echten Systemen nur geschätzt); echte Betriebssysteme mischen Verfahren und mehrere Warteschlangen; Umschalten dauert dort sehr viel kürzer als eine Zeitscheibe.

## Datenschutz und Daten

Erfundene Prozesse, keine Personendaten.

## Bilder

Vorhandene Fotos: Laptop, Sanduhr, Kochtopf, Kassenscanner, Krankenwagen, Schaukel, Stoppuhr, Klemmbrett, Kassenbon, Wanduhr, Toaster. Neu (Runde 128): Supermarktkasse, Einkaufswagen, Herd mit Töpfen, Wartenummer, Drucker, Eieruhr, Wartezimmerstühle, Prozessor, Stapel Tabletts. Zeitstrahlen, Zustände und Tabellen sind immer gezeichnet.
