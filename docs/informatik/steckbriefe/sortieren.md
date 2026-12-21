# Sortierverfahren im Vergleich (sortieren) – Schwerpunkt

Klassenstufen: 8–13 · Länder: BY Inf11 1s; BW 9.2, B9.2, BF5, LF5; HB Q2; HH S1; HE Q1.2; MV 8.2, Q2.2; NI 12–13 LF1.3; NW EF2, Q2; RP GF4, LF4; SL H3; SH AD1; SN LK2, LK3; ST 10.1.2; TH Q4.3 (aus `docs/lehrplaene/INFORMATIK-UEBERSICHT.md`) · Niveau: Sek I (Ansichten „Selbst sortieren“, „Schritt für Schritt“) und GK/LK („Wettlauf“, „Aufwand messen“, erhöhte Aufgaben)

## Lernziele

1. Ein Feld (eine Reihung) von Hand nach einer festen Regel sortieren und dabei Vergleiche und Vertauschungen zählen.
2. Bubblesort, Sortieren durch Auswahl (Selectionsort) und Sortieren durch Einfügen (Insertionsort) Schritt für Schritt nachvollziehen, jeweils mit der ausgeführten Programmzeile.
3. Erkennen, dass die Zahl der Schritte von der **Eingabe** abhängt (günstig, zufällig, ungünstig) und von der **Variante** des Verfahrens (Bubblesort mit und ohne vorzeitigen Abbruch).
4. Das Wachstum der Vergleichszahl über n ablesen: quadratisch bei allen drei einfachen Verfahren; Verdopplung von n vervierfacht die Vergleiche im ungünstigen Fall.
5. Stabilität benennen und an gleichen Werten beobachten.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Bubblesort ist bei sortierter Eingabe genauso schnell/langsam wie immer.“ | Wettlauf und Aufwand messen mit Eingabe „schon sortiert“: Bubblesort **ohne** Abbruch zählt n(n−1)/2 Vergleiche, **mit** Abbruch nur n−1. Beide Varianten sind einzeln wählbar, die Kurven für „günstig“ und „ungünstig“ fallen bei der Variante ohne Abbruch zusammen. |
| „Weniger Vertauschungen heißt schneller.“ | Wettlauf (Takt = Vergleiche + Bewegungen) und Aufwand messen mit Kennzahl „Bewegungen“ gegen „Vergleiche“: Selectionsort tauscht höchstens n−1-mal, braucht aber immer n(n−1)/2 Vergleiche. Der Zähler beider Größen steht nebeneinander. |
| „Selectionsort profitiert von vorsortierten Daten.“ | Aufwand messen: die drei Kurven (günstig, zufällig, ungünstig) liegen bei Selectionsort exakt übereinander; Wettlauf auf sortierter Eingabe: Selectionsort liegt zuletzt. |
| „Doppelt so viele Elemente = doppelt so viel Arbeit.“ | Aufwand messen: Markierungen bei n und 2n, daneben die Zahlen; n = 8 → 28, n = 16 → 120, n = 32 → 496 Vergleiche (ungünstig), etwa das Vierfache. Vorhersage vor dem Ablauf. |
| „Gleiche Werte sind austauschbar, die Reihenfolge der Gleichen ist egal.“ | Eingabe „viele gleiche“ mit Herkunftsmarken (a, b, c …): Selectionsort vertauscht gleiche Werte untereinander (nicht stabil), Bubblesort und Insertionsort nicht (stabil). |

## Algorithmen

Lehrsprache Python-nah, Index ab 0 (`docs/agenten/QUALITAET-INFORMATIK.md` 2.2). Gezählt werden **Schlüsselvergleiche** (`comparisons`), **Vertauschungen** (`swaps`, Bubble- und Selectionsort) und **Verschiebungen** (`shifts`, Insertionsort). Die Vergleiche mit Schleifenbedingungen (`j >= 0`) zählen nicht.

**Bubblesort ohne Abbruch** (immer n−1 Durchläufe, der Bereich schrumpft um 1):

```
def bubble_sort(f):
    n = len(f)
    for i in range(n - 1):
        for j in range(n - 1 - i):
            if f[j] > f[j + 1]:
                f[j], f[j + 1] = f[j + 1], f[j]
```

**Bubblesort mit vorzeitigem Abbruch** (hört auf, wenn ein Durchlauf nichts getauscht hat):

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

**Sortieren durch Auswahl** (Selectionsort; tauscht nur, wenn das Minimum nicht schon vorn steht):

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

**Sortieren durch Einfügen** (Insertionsort, mit Verschieben statt Tauschen):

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

Immer **strikte** Vergleiche (`>`, `<`): gleiche Werte werden nicht vertauscht bzw. verschoben. Bubblesort und Insertionsort sind dadurch stabil, Selectionsort in dieser Variante nicht (Fernvertauschung).

## Ansichten (`mode`)

- `selbst` – **Selbst sortieren:** zwei Elemente antippen (der Vergleich wird gezählt), „Tauschen“ tauscht sie; Zähler für Vergleiche und Vertauschungen; bei Erfolg Meldung mit Vergleich zu den drei Verfahren auf derselben Reihe.
- `schritt` – **Schritt für Schritt:** Verfahren wählbar, Balken oder Karten, Code mit hervorgehobener Zeile, Zähler, Variablen, Satz zum Schritt, Player (Anfang, zurück, vor, Ende, Abspielen mit Tempo).
- `rennen` – **Wettlauf:** drei Verfahren auf derselben Eingabe nebeneinander, gemeinsamer Takt (ein Takt = ein Vergleich oder eine Bewegung), Platzierung.
- `aufwand` – **Aufwand messen:** Vergleiche (oder Bewegungen) über n = 2 … 32 für günstige, zufällige und ungünstige Eingabe als Diagramm; Vorhersage der Zahl bei gewähltem n vor dem Aufdecken.
- `ueben` – **Üben:** Aufgaben (Grundniveau und erhöhtes Niveau).

## Interaktion

Elemente antippen oder per Tab auf die Bühne und Pfeiltasten wählen, Enter oder Leertaste wählt aus; „Tauschen“ als Knopf. Player als Knöpfe unter der Bühne, Abspielen über die Uhr der Seite, jeder Schritt wird vorgelesen.

## Beispiele (`presets`, mindestens 8)

Fünf Elemente umgekehrt (Bubble); zufällig 12 (Insertion); schon sortiert, Bubblesort ohne Abbruch; schon sortiert, Bubblesort mit Abbruch; Selectionsort auf sortierter Eingabe; viele gleiche Werte mit Marken (Stabilität); Wettlauf zufällig 16; Wettlauf umgekehrt 16; Aufwand Selectionsort; Aufwand Insertionsort; Selbst sortieren; Üben.

## Aufgaben

Grundniveau: Zustand nach dem 1. Durchlauf (Bubblesort), Zahl der Vergleiche (Selectionsort), Vertauschungen bei sortierter Eingabe, welches Element zuerst festliegt, Verfahren erkennen aus einem Zwischenzustand. Erhöhtes Niveau: Vergleiche und Vertauschungen/Verschiebungen berechnen (n(n−1)/2, Zahl der Fehlstände), Zustand nach dem k-ten Durchlauf, günstigster Fall, Stabilität, Wirkung der Verdopplung von n. Alle Zahlen werden vom Modell berechnet; die Aufgaben sind deterministisch aus der Nummer abgeleitet.

## Prüfwerte (von Hand gerechnet)

- Bubblesort ohne Abbruch, [5, 4, 3, 2, 1]: Vergleiche 4+3+2+1 = 10, Vertauschungen 10.
- Bubblesort mit Abbruch, [1, 2, 3, 4, 5]: ein Durchlauf, 4 Vergleiche, 0 Vertauschungen.
- Selectionsort, 5 Elemente: immer 10 Vergleiche; [5, 4, 3, 2, 1]: 2 Vertauschungen.
- Insertionsort, [5, 4, 3, 2, 1]: 10 Vergleiche, 10 Verschiebungen; [1, 2, 3, 4, 5]: 4 Vergleiche, 0 Verschiebungen.
- [4, 2, 5, 1, 3]: Bubblesort nach dem 1. Durchlauf [2, 4, 1, 3, 5] (4 Vergleiche, 3 Vertauschungen), insgesamt 10 Vergleiche und 6 Vertauschungen (= 6 Fehlstände); Insertionsort 8 Vergleiche, 6 Verschiebungen; Selectionsort 10 Vergleiche, 2 Vertauschungen.
- Stabilität: [2a, 2b, 1] mit Selectionsort ergibt [1, 2b, 2a].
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

Keine. Alles ist gezeichnet; Vorschau `thumb.svg` (Balken mit Pfeil).
