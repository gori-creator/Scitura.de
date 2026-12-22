# Sortierverfahren im Vergleich (sortieren) – Schwerpunkt

Klassenstufen: 8–13 · Länder: BY Inf11 1s; BW 9.2, B9.2, BF5, LF5; HB Q2; HH S1; HE Q1.2; MV 8.2, Q2.2; NI 12–13 LF1.3; NW EF2, Q2; RP GF4, LF4; SL H3; SH AD1; SN LK2, LK3; ST 10.1.2; TH Q4.3 (aus `docs/lehrplaene/INFORMATIK-UEBERSICHT.md`) · Niveau: Sek I (Ansichten „Selbst sortieren“, „Schritt für Schritt“) und GK/LK („Wettlauf“, „Aufwand messen“, erhöhte Aufgaben)

## Umbau zum Vergleich aller fünf Verfahren (22.12.2026)

Grundlage: `docs/INFORMATIK-PLAN.md`, „Sortieren neu aufgeteilt“. ID, Adresse und alle bisherigen Parameter bleiben. Die Tiefe zu jedem Verfahren steckt in `bubble-sort`, `selection-sort`, `insertion-sort`, `merge-sort` und `quicksort`; diese Simulation vergleicht.

**Neue Lernziele**

6. Fünf Verfahren auf denselben Daten vergleichen und erklären, warum der Sieger von den Daten abhängt.
7. Quadratisches Wachstum und Wachstum mit n · log n an gezählten Werten unterscheiden, auch bei 1000 Werten.
8. Eigenschaften benennen: günstiger, mittlerer, ungünstiger Fall, stabil, zusätzlicher Speicher.
9. Zu einem Alltagsfall ein passendes Verfahren wählen und die Wahl mit gezählten Schritten begründen.

**Neue Fehlvorstellungen**

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Quicksort ist immer das schnellste Verfahren.“ | Wettlauf auf sortierter Liste: Quicksort mit dem letzten Element als Pivot teilt sich den letzten Platz; Fall „Notrufzentrale“. |
| „Es gibt ein bestes Verfahren für alles.“ | „Welches Verfahren passt?“: Jedes der fünf Verfahren ist in mindestens einem Fall die beste Wahl. |
| „Bei kleinen Listen lohnt sich ein schnelles Verfahren genauso.“ | Alle fünf Kurven: Bei n unter 8 liegen die Kurven dicht beieinander, bei 1000 weit auseinander. |

**Ansichten nach dem Umbau**

- `selbst` – wie bisher, die Auswertung nennt alle fünf Verfahren.
- `rennen` – **Wettlauf** mit bis zu fünf Verfahren, einzeln an- und abwählbar, alle mit denselben Daten; Pivot-Regel wählbar.
- `kurven` (neu) – **Aufwand: alle fünf:** fünf Kurven für eine Eingabeart, Zahlen bei n und bei 1000, erst schätzen möglich.
- `eigen` (neu) – **Eigenschaften im Vergleich:** Tabelle aus fünf Verfahren und fünf Eigenschaften; Zelle antippen zeigt Begründung und gezählte Werte; „Erst selbst ausfüllen“ verdeckt die Tabelle.
- `fall` (neu) – **Welches Verfahren passt?** Acht Alltagsfälle, erst wählen, dann Begründung und gezählte Schritte aller fünf.
- `schritt` – unverändert für die drei einfachen Verfahren, mit Verweis auf die eigenen Simulationen; bleibt Startansicht, weil geteilte Links Standardwerte weglassen.
- `aufwand` – unverändert: ein Verfahren mit drei Eingabearten.
- `ueben` – 18 statt 12 Aufgabenarten; Nummer 13 bis 18 vergleichen Verfahren.

**Zählweise:** Ein Takt ist ein Vergleich oder eine Bewegung. Bewegungen sind Vertauschungen (Bubble Sort, Selection Sort, Quicksort), Verschiebungen (Insertion Sort) und das Ablegen in die neue Liste (Merge Sort; das Zurückschreiben zählt nicht extra). Das wird genannt.

**Prüfwerte (von Hand):** Merge Sort legt bei 8 Werten 3 · 8 = 24-mal ab und vergleicht höchstens 7 + 2 · 3 + 4 · 1 = 17-mal. Quicksort mit letztem Pivot auf 1, 2, 3, 4, 5: 4 + 3 + 2 + 1 = 10 Vergleiche, 0 Vertauschungen. Auf 2, 1, 3: 2 + 1 = 3 Vergleiche, 1 Vertauschung.

**Bilder des Umbaus:** 4 Fotos aus anderen Simulationen übernommen, 5 neue bestellt: Runde 44 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Lernziele (Teil 1, unverändert)

1. Ein Feld (eine Reihung) von Hand nach einer festen Regel sortieren und dabei Vergleiche und Vertauschungen zählen.
2. Bubble Sort, Selection Sort und Insertion Sort Schritt für Schritt nachvollziehen, jeweils mit der ausgeführten Programmzeile.
3. Erkennen, dass die Zahl der Schritte von der **Eingabe** abhängt (günstig, zufällig, ungünstig) und von der **Variante** des Verfahrens (Bubble Sort mit und ohne vorzeitigen Abbruch).
4. Das Wachstum der Vergleichszahl über n ablesen: quadratisch bei allen drei einfachen Verfahren; Verdopplung von n vervierfacht die Vergleiche im ungünstigen Fall.
5. Stabilität benennen und an gleichen Werten beobachten.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Bubble Sort ist bei sortierter Eingabe genauso schnell/langsam wie immer.“ | Wettlauf und Aufwand messen mit Eingabe „schon sortiert“: Bubble Sort **ohne** Abbruch zählt n(n−1)/2 Vergleiche, **mit** Abbruch nur n−1. Beide Varianten sind einzeln wählbar, die Kurven für „günstig“ und „ungünstig“ fallen bei der Variante ohne Abbruch zusammen. |
| „Weniger Vertauschungen heißt schneller.“ | Wettlauf (Takt = Vergleiche + Bewegungen) und Aufwand messen mit Kennzahl „Bewegungen“ gegen „Vergleiche“: Selection Sort tauscht höchstens n−1-mal, braucht aber immer n(n−1)/2 Vergleiche. Der Zähler beider Größen steht nebeneinander. |
| „Selection Sort profitiert von vorsortierten Daten.“ | Aufwand messen: die drei Kurven (günstig, zufällig, ungünstig) liegen bei Selection Sort exakt übereinander; Wettlauf auf sortierter Eingabe: Selection Sort liegt zuletzt. |
| „Doppelt so viele Elemente = doppelt so viel Arbeit.“ | Aufwand messen: Markierungen bei n und 2n, daneben die Zahlen; n = 8 → 28, n = 16 → 120, n = 32 → 496 Vergleiche (ungünstig), etwa das Vierfache. Vorhersage vor dem Ablauf. |
| „Gleiche Werte sind austauschbar, die Reihenfolge der Gleichen ist egal.“ | Eingabe „viele gleiche“ mit Herkunftsmarken (a, b, c …): Selection Sort vertauscht gleiche Werte untereinander (nicht stabil), Bubble Sort und Insertion Sort nicht (stabil). |

## Algorithmen

Lehrsprache Python-nah, Index ab 0 (`docs/agenten/QUALITAET-INFORMATIK.md` 2.2). Gezählt werden **Schlüsselvergleiche** (`comparisons`), **Vertauschungen** (`swaps`, Bubble- und Selection Sort) und **Verschiebungen** (`shifts`, Insertion Sort). Die Vergleiche mit Schleifenbedingungen (`j >= 0`) zählen nicht.

**Bubble Sort ohne Abbruch** (immer n−1 Durchläufe, der Bereich schrumpft um 1):

```
def bubble_sort(f):
    n = len(f)
    for i in range(n - 1):
        for j in range(n - 1 - i):
            if f[j] > f[j + 1]:
                f[j], f[j + 1] = f[j + 1], f[j]
```

**Bubble Sort mit vorzeitigem Abbruch** (hört auf, wenn ein Durchlauf nichts getauscht hat):

```
def bubble_sort(f):
    n = len(f)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if f[j] > f[j + 1]:
                f[j], f[j + 1] = f[j + 1], f[j]
                swapped = True
        if not swapped:
            break
```

**Selection Sort** (tauscht nur, wenn das Minimum nicht schon vorn steht):

```
def selection_sort(f):
    n = len(f)
    for i in range(n - 1):
        m = i
        for j in range(i + 1, n):
            if f[j] < f[m]:
                m = j
        if m != i:
            f[i], f[m] = f[m], f[i]
```

**Insertion Sort** (mit Verschieben statt Tauschen):

```
def insertion_sort(f):
    for i in range(1, len(f)):
        x = f[i]
        j = i - 1
        while j >= 0 and f[j] > x:
            f[j + 1] = f[j]
            j = j - 1
        f[j + 1] = x
```

Immer **strikte** Vergleiche (`>`, `<`): gleiche Werte werden nicht vertauscht bzw. verschoben. Bubble Sort und Insertion Sort sind dadurch stabil, Selection Sort in dieser Variante nicht (Fernvertauschung).

## Ansichten (`mode`)

- `selbst` – **Selbst sortieren:** zwei Elemente antippen (der Vergleich wird gezählt), „Tauschen“ tauscht sie; Zähler für Vergleiche und Vertauschungen; bei Erfolg Meldung mit Vergleich zu allen fünf Verfahren auf derselben Reihe.
- `schritt` – **Schritt für Schritt:** Verfahren wählbar, Balken oder Karten, Code mit hervorgehobener Zeile, Zähler, Variablen, Satz zum Schritt, Player (Anfang, zurück, vor, Ende, Abspielen mit Tempo).
- `rennen` – **Wettlauf:** drei Verfahren auf derselben Eingabe nebeneinander, gemeinsamer Takt (ein Takt = ein Vergleich oder eine Bewegung), Platzierung.
- `aufwand` – **Aufwand messen:** Vergleiche (oder Bewegungen) über n = 2 … 32 für günstige, zufällige und ungünstige Eingabe als Diagramm; Vorhersage der Zahl bei gewähltem n vor dem Aufdecken.
- `ueben` – **Üben:** Aufgaben (Grundniveau und erhöhtes Niveau).

## Interaktion

Elemente antippen oder per Tab auf die Bühne und Pfeiltasten wählen, Enter oder Leertaste wählt aus; „Tauschen“ als Knopf. Player als Knöpfe unter der Bühne, Abspielen über die Uhr der Seite, jeder Schritt wird vorgelesen.

## Beispiele (`presets`, mindestens 8)

Fünf Elemente umgekehrt (Bubble Sort); zufällig 12 (Insertion Sort); schon sortiert, Bubble Sort ohne Abbruch; schon sortiert, Bubble Sort mit Abbruch; Selection Sort auf sortierter Eingabe; viele gleiche Werte mit Marken (Stabilität); Wettlauf zufällig 16; Wettlauf umgekehrt 16; Aufwand Selection Sort; Aufwand Insertion Sort; Selbst sortieren; Üben.

## Aufgaben

Grundniveau: Zustand nach dem 1. Durchlauf (Bubble Sort), Zahl der Vergleiche (Selection Sort), Vertauschungen bei sortierter Eingabe, welches Element zuerst festliegt, Verfahren erkennen aus einem Zwischenzustand. Erhöhtes Niveau: Vergleiche und Vertauschungen/Verschiebungen berechnen (n(n−1)/2, Zahl der Fehlstände), Zustand nach dem k-ten Durchlauf, günstigster Fall, Stabilität, Wirkung der Verdopplung von n. Alle Zahlen werden vom Modell berechnet; die Aufgaben sind deterministisch aus der Nummer abgeleitet.

## Prüfwerte (von Hand gerechnet)

- Bubble Sort ohne Abbruch, [5, 4, 3, 2, 1]: Vergleiche 4+3+2+1 = 10, Vertauschungen 10.
- Bubble Sort mit Abbruch, [1, 2, 3, 4, 5]: ein Durchlauf, 4 Vergleiche, 0 Vertauschungen.
- Selection Sort, 5 Elemente: immer 10 Vergleiche; [5, 4, 3, 2, 1]: 2 Vertauschungen.
- Insertion Sort, [5, 4, 3, 2, 1]: 10 Vergleiche, 10 Verschiebungen; [1, 2, 3, 4, 5]: 4 Vergleiche, 0 Verschiebungen.
- [4, 2, 5, 1, 3]: Bubble Sort nach dem 1. Durchlauf [2, 4, 1, 3, 5] (4 Vergleiche, 3 Vertauschungen), insgesamt 10 Vergleiche und 6 Vertauschungen (= 6 Fehlstände); Insertion Sort 8 Vergleiche, 6 Verschiebungen; Selection Sort 10 Vergleiche, 2 Vertauschungen.
- Stabilität: [2a, 2b, 1] mit Selection Sort ergibt [1, 2b, 2a].
- n = 32 umgekehrt: 496 Vergleiche (= 32 · 31 / 2).

## Verwendete Kern-Bausteine

`StepRecorder`, `StepPlayer`, `STEP_SPEEDS`, `counterLabel`, `arrayLayout`, `hitArray`, `drawArray`, `drawRoleLegend`, `drawCodePanel`, `drawCounters`, `counterItems`, `monoFont`, `ROLE_STYLE` aus `src/sim-core/info`; `Surface`, `TapTarget`, `seededRandom`, `prefersReducedMotion` aus `src/sim-core`.

## Modellgrenzen, die genannt werden

- Gezählt werden nur Schlüsselvergleiche und Bewegungen, keine Zeit (Zeiten hängen vom Gerät ab).
- n höchstens 32; echte Programme sortieren Millionen Elemente, dafür taugen diese quadratischen Verfahren nicht.
- Die Kurve „zufällig“ ist der Mittelwert über 20 feste Zufallsreihen, keine mathematische Erwartung.
- O-Notation ist eine obere Schranke für das Wachstum, keine genaue Schrittzahl; die Simulation zeigt gezählte Schritte.
- Es werden Zahlen sortiert; der Vergleich zweier Elemente gilt als ein Schritt.

## Datenschutz und Daten

Alle Eingaben sind erzeugte Zahlen (Seed, `seededRandom`), keine Daten von Personen, nichts wird gespeichert oder gesendet.

## Bilder

Bilderliste (Regel vom 21.12.2026: Bilder von Anfang an, so viele wie möglich). Bestellt in `docs/BILDER-WUNSCHLISTE.md`, Runde 22 Nr. 8–14 (Prompts dort), eingetragen mit Schlüssel, Größe und Ersatzgrafik in `docs/BILDER.md` (Abschnitt „Informatik“). Ablage `src/assets/sims/sortieren/`, alle transparent. Bis zur Lieferung und beim Laden steht die gezeichnete Ersatzgrafik; Bits, Balken, Zeiger, Code und Zähler bleiben immer gezeichnet. Bei 390 px entfallen Kacheln ohne Platz.

| Nr. | Datei | Größe | Stelle | Ersatzgrafik |
| --- | --- | --- | --- | --- |
| 8 | `spielkarten-faecher.webp` | 512 × 384 | Schritt für Schritt, Insertion Sort (Beispiel `ins12`) | Kartenrücken im Fächer |
| 9 | `buecherregal.webp` | 768 × 384 | Selbst sortieren (Beispiel `self`) | Regal mit Rechtecken |
| 10 | `balkenwaage.webp` | 384 × 384 | Selbst sortieren, neben „Vergleiche“ | Balkenwaage |
| 11 | `seifenblasen.webp` | 384 × 384 | Schritt für Schritt, Bubble Sort (Beispiele `rev5`, `sorted-b0`, `sorted-b1`) | Kreise |
| 12 | `holzkloetze.webp` | 512 × 384 | Schritt für Schritt, Selection Sort (Beispiele `sorted-sel`, `dups`) | Klötze |
| 13 | `stoppuhr.webp` | 384 × 384 | Wettlauf (Kopfzeile), Aufwand messen | Stoppuhr |
| 14 | `zielflagge.webp` | 384 × 256 | Wettlauf, Sieger zusätzlich zu „Platz 1“ | karierte Flagge |

Titelbild: Runde 22 Nr. 16 (Holzklötze halb sortiert, Balkenwaage, Spielkarten von hinten), bis dahin `src/simulations/informatik/sortieren/thumb.svg`.
