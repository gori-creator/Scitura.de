# Lineare und binäre Suche (suchen) – Standard

Klassenstufen: 7–13 · Länder: BY Inf12 3; BW BF5, LF5; HB Q2; HH S1; HE Q1.2; NI 12–13 LF1.3; NW EF2, Q2; RP GF4, LF4; SL 10.1.2, H3; SH A3, AD1; SN LK3; ST 10.1.2; TH Q4.3 (aus `docs/INFORMATIK-PLAN.md` Nr. 7) · Niveau: Sek I („Zahlen raten“, „Karten aufdecken“, „Schritt für Schritt“) und GK/LK („Vergleiche messen“, „Lohnt sich Sortieren?“, erhöhte Aufgaben)

## Lernziele

1. Die Strategie **Halbieren** beim Zahlenraten entdecken und begründen.
2. **Linear Search** und **Binary Search** an einer Liste Schritt für Schritt ausführen, mit Programmzeile, `left`, `m`, `right` und Zahl der Vergleiche.
3. Begründen, warum Binary Search nur bei **sortierten** Daten geht.
4. Das Wachstum vergleichen: linear (n) gegen logarithmisch (⌊log₂ n⌋ + 1); Verdoppeln von n kostet Binary Search genau einen Vergleich mehr.
5. Abwägen, ab wie vielen Suchen sich das vorherige Sortieren lohnt.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Binary Search geht immer.“ | Schritt für Schritt mit unsortierter Liste: x steht da, das Programm liefert trotzdem −1. Der letzte Schritt sagt, wo x wirklich steht. |
| „Doppelt so viele Daten, doppelt so viele Vergleiche.“ | Vergleiche messen: Tabelle n und 2n; bei Binary Search steigt die Zahl nur um 1. |
| „Binary Search ist immer schneller.“ | x steht auf Platz 0: Linear Search braucht 1 Vergleich, Binary Search mehrere. Ansicht „Je Platz“. |
| „Beim Zahlenraten hilft nur Glück.“ | Zahlen raten: Der Verlauf zeigt, wie viele Zahlen jeder Tipp ausschließt; Halbieren braucht nie mehr als ⌊log₂ n⌋ + 1 Tipps. |
| „Erst sortieren lohnt sich immer (oder nie).“ | Lohnt sich Sortieren?: Beide Geraden schneiden sich; davor ist Linear Search günstiger. |

## Algorithmen

Gezählt wird ein **Vergleich je angesehenem Element**: `x` wird mit `f[i]` bzw. `f[m]` verglichen, das Ergebnis ist „gleich“, „kleiner“ oder „größer“. (Im Programm von Binary Search stehen dafür zwei Abfragen `==` und `<`; sie zählen zusammen als ein Vergleich.) Mitte: m = ⌊(left + right) / 2⌋.

```
def linear_search(f, x):
    for i in range(len(f)):
        if f[i] == x:
            return i
    return -1
```

```
def binary_search(f, x):
    left = 0
    right = len(f) - 1
    while left <= right:
        m = (left + right) // 2
        if f[m] == x:
            return m
        elif f[m] < x:
            left = m + 1
        else:
            right = m - 1
    return -1
```

Kosten des Sortierens (Ansicht „Lohnt sich Sortieren?“): Merge Sort, schlechtester Fall n·⌈log₂ n⌉ − 2^⌈log₂ n⌉ + 1, oder Selection Sort n(n − 1)/2 Vergleiche.

## Ansichten (`mode`)

- `raten` – **Zahlen raten:** Du errätst die Zahl des Computers oder er deine; Zahlenstrahl mit dem Bereich, der noch möglich ist.
- `karten` – **Karten aufdecken:** verdeckte Karten (Zahlen oder Tiernamen), sortiert oder gemischt; so wenige wie möglich aufdecken.
- `schritt` – **Schritt für Schritt:** beide Verfahren mit Code, Zeigern und Verlauf der Bereiche.
- `messen` – **Vergleiche messen:** Vergleiche über n (bis 1 000 000) oder je Platz.
- `lohnt` – **Lohnt sich Sortieren?:** Vergleiche insgesamt über der Zahl der Suchen.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Interaktion

Zahlenstrahl, Karten, Listenplätze und Diagramme sind antippbar; alles auch per Tab und Enter. Player als Knöpfe unter der Bühne. Jeder Schritt wird vorgelesen.

## Beispiele (`presets`)

Zahl von 1 bis 100 erraten; Computer rät bis 1000; Tiernamen alphabetisch; Karten gemischt; Linear Search; Binary Search in 15 Elementen; x fehlt; Binary Search in unsortierter Liste (falsches Ergebnis); x ganz vorn; Vergleiche bis 1 000 000; je Platz; Lohnt sich Sortieren mit 1000 Elementen; Üben.

## Aufgaben

Grundniveau: Vergleiche bei Linear Search zählen; zuerst angesehenes Element; übrige Zahlen nach einem Tipp; welche Liste eignet sich; Höchstzahl der Tipps; Linear Search, x fehlt. Erhöht: Vergleiche bei Binary Search; Folge der angesehenen Elemente; n verdoppeln oder vervielfachen; `left` und `right` nach k Schritten; mittlere Zahl der Vergleiche; Fehler im Programm.

## Prüfwerte (von Hand gerechnet)

- Höchstzahl bei Binary Search: n = 1 → 1, 7 → 3, 8 → 4, 15 → 4, 16 → 5, 100 → 7, 1000 → 10, 1 000 000 → 20.
- f = [3, 5, 8, 12, 17, 21, 30], x = 21: m = 3 (12), dann m = 5 (21): 2 Vergleiche, Ergebnis 5. x = 4: m = 3, 1, 0: 3 Vergleiche, Ergebnis −1 (Linear Search: 7).
- Mittel bei n = 7: Linear Search 4; Binary Search (1·1 + 2·2 + 4·3)/7 = 17/7 ≈ 2,43.
- Merge Sort, schlechtester Fall: n = 8 → 17, n = 1000 → 8977.
- n = 1000 mit Merge Sort: Sortieren lohnt sich ab 19 Suchen (8977 + 19 · 10 = 9167 < 19 · 500,5 = 9509,5; bei 18 Suchen 9157 > 9009).

## Verwendete Kern-Bausteine

`StepRecorder`, `StepPlayer`, `STEP_SPEEDS`, `drawCodePanel`, `drawCounters`, `ROLE_STYLE`, `monoFont` aus `src/sim-core/info`; `Surface`, `TapTarget`, `seededRandom` aus `src/sim-core`.

## Modellgrenzen, die genannt werden

- Gezählt werden Vergleiche, keine Zeit. Das Einordnen neuer Daten in eine sortierte Liste kostet ebenfalls Schritte und wird nicht gezählt.
- Alle Werte sind verschieden; bei gleichen Werten liefert Binary Search irgendeinen passenden Platz.
- Mittelwerte gelten, wenn x vorkommt und jeder Platz gleich oft gesucht wird.

## Datenschutz und Daten

Zahlen aus einem festen Zufallsgenerator, Tiernamen selbst zusammengestellt; keine Personendaten.

## Bilder

Runde 27 in `docs/BILDER-WUNSCHLISTE.md`: `truhe`, `nuesse`, `karten`, `regal`, `lexikon`, `schluessel`, `heuhaufen`, `kasse`, `kartei`, `lager`. Listen, Zeiger, Zahlenstrahl und Diagramme bleiben gezeichnet.
