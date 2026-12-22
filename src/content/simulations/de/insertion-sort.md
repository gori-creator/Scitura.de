---
description: "Insertion Sort verstehen: Karten einsortieren, verschieben statt tauschen, wenig Arbeit bei fast sortierten Daten, Stabilität, Programmfehler, Aufgaben."
---

## Karte für Karte

Du bekommst beim Kartenspiel eine Karte nach der anderen. In deiner Hand hältst du sie **sortiert**. Jede neue Karte schiebst du an die passende Stelle. Die anderen bleiben in ihrer Reihenfolge.

**Insertion Sort** arbeitet genau so. Der Name heißt auf Deutsch „Sortieren durch Einfügen“.

Ein Programm sieht deine Hand nicht auf einen Blick. Es vergleicht die neue Karte immer nur mit **einem** Wert. Es beginnt ganz rechts in der Hand und geht nach links.

[Selbst einsortieren: 5 Karten](?mode=selbst&hn=5&hs=1)

## Die Regel

1. Der erste Wert allein ist schon eine sortierte Hand.
2. Nimm den nächsten Wert heraus. An seinem Platz entsteht eine Lücke.
3. Sieh dir den Wert links von der Lücke an. Ist er **größer**, rückt er in die Lücke nach rechts.
4. Wiederhole Schritt 3, bis links ein Wert steht, der nicht größer ist, oder bis du ganz vorn bist.
5. Lege den herausgenommenen Wert in die Lücke.
6. Mache das mit allen weiteren Werten.

Ein Einsortieren mit allen Verschiebungen heißt **Durchlauf**.

## Das Programm

Die Zahlen stehen in einer Liste (auch **Feld**, **Reihung** oder **Array**). Der Index zählt **ab 0**: `f[0]` ist der erste Wert.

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

Zeile für Zeile:

- `for i in range(1, len(f)):` – `i` ist der Platz der neuen Karte. Los geht es bei 1.
- `x = f[i]` – Die neue Karte wird herausgenommen.
- `j = i - 1` – `j` zeigt auf den Wert links daneben.
- `while j >= 0 and f[j] > x:` – Solange es links noch einen Platz gibt **und** dort ein größerer Wert steht:
- `f[j + 1] = f[j]` – Dieser Wert rückt einen Platz nach rechts.
- `j = j - 1` – Weiter nach links schauen.
- `f[j + 1] = x` – Die Karte kommt in die Lücke.

[Vom Start an Schritt für Schritt](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=0) · [Der erste Vergleich](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=3) · [Die 2 landet vorn](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=7)

### Wozu braucht man x?

Beim Verschieben wird `f[j + 1]` überschrieben. Beim ersten Mal ist das genau der Platz `i`. Ohne `x` wäre die neue Karte dann für immer weg. `x` hält sie fest, bis die Lücke gefunden ist.

[Die 5 wird nach rechts kopiert](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=15)

Im Bild siehst du kurz zwei gleiche Werte nebeneinander. Das ist kein Fehler. Einer davon ist die Lücke, und der wird gleich überschrieben.

### Verschieben statt tauschen

Du könntest die neue Karte auch Schritt für Schritt nach links **tauschen**. Jeder Tausch schreibt zwei Werte neu und braucht in vielen Programmiersprachen noch einen Zwischenspeicher. Verschieben schreibt pro Schritt nur **einen** Wert. Die neue Karte wird erst ganz am Ende abgelegt, und zwar einmal.

### Die Prüfung j >= 0

Gehört eine Karte ganz nach vorn, wird `j` irgendwann −1. Dort gibt es nichts mehr zu vergleichen. Die Prüfung `j >= 0` beendet die Schleife.

Ohne sie passiert etwas Überraschendes. Wie in Python ist `f[-1]` der **letzte** Wert der Liste, `f[-2]` der vorletzte. Es kommt also zunächst keine Fehlermeldung. Das Programm vergleicht einfach mit Werten vom anderen Ende. Erst jenseits von −n bricht es ab, bei 3 Werten also bei `f[-4]`.

## Ein Beispiel von Hand

Die Liste ist 4, 2, 5, 1, 3.

**Der Durchlauf mit `x = 1`** (`i = 3`, die Liste ist 2, 4, 5, 1, 3):

| j | Vergleich | Folge | Liste danach |
|---|---|---|---|
| 2 | 5 > 1 ist wahr | 5 rückt nach rechts | 2, 4, 5, 5, 3 |
| 1 | 4 > 1 ist wahr | 4 rückt nach rechts | 2, 4, 4, 5, 3 |
| 0 | 2 > 1 ist wahr | 2 rückt nach rechts | 2, 2, 4, 5, 3 |
| −1 | kein Vergleich | `x` kommt auf Platz 0 | 1, 2, 4, 5, 3 |

**Alle Durchläufe:**

| Stand | Liste | Vergleiche | Verschiebungen |
|---|---|---|---|
| Eingabe | 4, 2, 5, 1, 3 | – | – |
| nach `i = 1` | 2, 4, 5, 1, 3 | 1 | 1 |
| nach `i = 2` | 2, 4, 5, 1, 3 | 1 | 0 |
| nach `i = 3` | 1, 2, 4, 5, 3 | 3 | 3 |
| nach `i = 4` | 1, 2, 3, 4, 5 | 3 | 2 |

Zusammen sind das 8 Vergleiche und 6 Verschiebungen.

[Der Durchlauf mit x = 1](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=12) · [Das fertige Ergebnis](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=999)

## Links ist sortiert, aber nicht endgültig

Nach jedem Durchlauf sind die Werte links **untereinander** sortiert. Sie stehen aber noch nicht unbedingt auf ihrem Endplatz. Im Beispiel steht nach `i = 2` vorn 2, 4, 5. Dann kommt die 1 und schiebt alle drei weiter.

Darum darf man nie früher aufhören. Auch die allerletzte Karte kann noch ganz nach vorn gehören.

[2, 3, 4, 5, 1: Die letzte Karte ändert alles](?mode=schritt&inp=eigene&ew=2+3+4+5+1&st=0)

## Wie viel Arbeit ist das?

Gezählt werden **Vergleiche von zwei Werten** und **Verschiebungen**, keine Sekunden. Die Prüfung `j >= 0` zählt nicht.

### Fehlstände sind Verschiebungen

Ein **Fehlstand** ist ein Paar, das falsch herum steht: Der linke Wert ist größer. Jede Verschiebung beseitigt genau einen Fehlstand. Also gilt:

**Zahl der Verschiebungen = Zahl der Fehlstände.**

Die Vergleiche sind fast genauso viele. In jedem Durchlauf kommt meist einer dazu, der die Schleife anhält. Nur wenn `x` ganz vorn landet, fehlt er.

### Fast sortierte Daten

Sind nur wenige Werte am falschen Platz, gibt es wenige Fehlstände. Dann ist Insertion Sort sehr schnell. Bei 12 Werten zeigt die Simulation zum Beispiel:

| Unordnung | 0 % | 10 % | 50 % | 100 % |
|---|---|---|---|---|
| Verschiebungen | 0 | 7 | 33 | 66 |
| Vergleiche | 11 | 18 | 40 | 66 |

[10 % Unordnung](?mode=fast&fd=10&fn=12&fs=1) · [50 % Unordnung](?mode=fast&fd=50&fn=12&fs=1)

„Sieht ziemlich ordentlich aus“ reicht nicht. Die Liste 6, 7, 8, 9, 10, 1, 2, 3, 4, 5 besteht aus zwei sortierten Hälften. Sie hat trotzdem 25 Fehlstände.

### Bester und schlechtester Fall

**Günstigster Fall:** Die Liste ist schon sortiert. Jeder neue Wert braucht nur **einen** Vergleich. Zusammen sind das n − 1 Vergleiche und 0 Verschiebungen.

**Ungünstigster Fall:** Die Liste ist umgekehrt sortiert. Jeder Wert muss ganz nach vorn:

$$ 1 + 2 + \dots + (n-1) = \frac{n(n-1)}{2} $$

| n | 5 | 10 | 20 | 100 | 1000 |
|---|---|---|---|---|---|
| sortiert | 4 | 9 | 19 | 99 | 999 |
| umgekehrt | 10 | 45 | 190 | 4950 | 499 500 |

Im günstigen Fall wächst die Arbeit **linear**, kurz O(n). Im ungünstigen Fall wächst sie **quadratisch**, kurz O(n²): Doppelt so viele Werte bedeuten etwa viermal so viel Arbeit. Auch bei zufälligen Listen wächst sie quadratisch.

[12 Werte, schon sortiert](?mode=aufwand&ak=sorted&an=12) · [12 Werte, umgekehrt](?mode=aufwand&ak=reversed&an=12) · [10 Werte, zufällig](?mode=aufwand&ak=random&an=10&as=1)

## Stabilität

Ein Verfahren ist **stabil**, wenn gleiche Werte ihre Reihenfolge behalten. Insertion Sort ist **stabil**.

Der Grund ist das Zeichen `>`. Trifft `x` auf einen gleichen Wert, ist `f[j] > x` falsch. Die Schleife hält an, und `x` landet **dahinter**. Kein Wert überholt seinen Zwilling.

Beispiel: 3a, 5, 3b, 1 wird zu 1, 3a, 3b, 5. Die Buchstaben merken nur die Reihenfolge, verglichen werden die Zahlen.

[Zwei gleiche Karten einsortieren](?mode=selbst&hn=6&hs=3) · [3, 5, 3, 1 schrittweise](?mode=schritt&inp=eigene&ew=3+5+3+1&vs=cards&st=0)

## Bubble Sort, Selection Sort, Insertion Sort

| 10 Werte | [Bubble Sort](../bubble-sort/) | [Selection Sort](../selection-sort/) | Insertion Sort |
|---|---|---|---|
| sortiert: Vergleiche | 45 | 45 | 9 |
| zufällig (Liste 1): Vergleiche | 45 | 45 | 28 |
| zufällig (Liste 1): Bewegungen | 21 Tausche | 9 Tausche | 21 Verschiebungen |
| umgekehrt: Vergleiche | 45 | 45 | 45 |

Gemeint ist Bubble Sort ohne vorzeitigen Abbruch.

- **Bubble Sort** tauscht Nachbarn. Es tauscht so oft, wie es Fehlstände gibt.
- **Selection Sort** tauscht selten, vergleicht aber immer gleich viel.
- **Insertion Sort** verschiebt so oft, wie es Fehlstände gibt, und spart bei ordentlichen Daten viele Vergleiche.

Den großen Vergleich mit weiteren Verfahren findest du in [Sortierverfahren im Vergleich](../sortieren/).

## Typische Programmfehler

Sechs Fehler kommen oft vor. Überlege vorher, was passiert, und prüfe dann.

1. **`j >= 0` fehlt.** [Fehler 1](?mode=fehler&fb=grenze)
2. **`j > 0` statt `j >= 0`.** [Fehler 2](?mode=fehler&fb=null)
3. **`f[i]` statt `x` abgelegt.** [Fehler 3](?mode=fehler&fb=merker)
4. **`j = j - 1` fehlt.** [Fehler 4](?mode=fehler&fb=endlos)
5. **Vergleich mit `>=`** statt `>`. [Fehler 5](?mode=fehler&fb=gleich)
6. **Vergleich mit `<`** statt `>`. [Fehler 6](?mode=fehler&fb=zeichen)

<details>
<summary>Was passiert jeweils?</summary>

1. Gehört ein Wert ganz nach vorn, läuft `j` ins Negative. Die Liste gerät durcheinander, meist folgt eine Fehlermeldung.
2. Der Wert auf Platz 0 wird nie verglichen. Er bleibt vorn, auch wenn er der größte ist.
3. `f[i]` wurde beim Verschieben schon überschrieben. Ein Wert geht verloren, ein anderer ist doppelt.
4. `j` ändert sich nie. Sobald etwas verschoben werden muss, hört das Programm nicht mehr auf.
5. Die Zahlen sind sortiert, aber auch gleiche Werte rücken weiter. Das Verfahren ist nicht mehr stabil.
6. Die kleinen Werte rücken nach rechts. Es wird absteigend sortiert.

</details>

Viele Fehler fallen nur bei bestimmten Eingaben auf. Bei einer schon sortierten Liste sieht das Ergebnis von fünf dieser Programme richtig aus. Nur Fehler 6 zeigt sich sofort. Teste dein Programm darum mit mehreren Listen.

## Wofür benutzt man Insertion Sort?

- Für **kurze Listen**. Das Programm ist klein und hat wenig Verwaltungsaufwand.
- Für **fast sortierte Daten**, etwa eine Rangliste mit wenigen Änderungen.
- Wenn die Werte **nach und nach** ankommen. Die Liste bleibt dabei immer sortiert.
- Als **Helfer** in schnelleren Verfahren. Viele fertige Sortierfunktionen wechseln bei kurzen Abschnitten zu Insertion Sort oder einer Variante davon.

Nicht geeignet ist es für **große, ungeordnete Datenmengen**. Dafür gibt es schnellere Verfahren, zum Beispiel [Merge Sort](../merge-sort/) und [Quicksort](../quicksort/).

## So benutzt du die Simulation

Wähle oben bei **Ansicht** eines von sechs Themen:

- **Karten selbst einsortieren:** Tippe für jede neue Karte die richtige Lücke an. Danach siehst du, was das Programm getan hätte. [Ausprobieren](?mode=selbst&hn=6&hs=1)
- **Schritt für Schritt:** Balken oder Karten, Programmzeile, Variablen und Zähler. Eigene Zahlen sind möglich. [Ausprobieren](?mode=schritt&inp=reversed&n=5&st=0)
- **Fast sortierte Daten:** Stelle die Unordnung ein und sieh, wie weit jeder Wert rückt. [Ausprobieren](?mode=fast&fd=20&fn=12&fs=1)
- **Aufwand:** Jedes Feld ist ein Vergleich. Die Kurven zeigen die Zahlen über n. [Ausprobieren](?mode=aufwand&ak=random&an=10&as=1)
- **Fehler finden:** Lies das Programm, sag das Ergebnis voraus und tippe es an. [Ausprobieren](?mode=fehler&fb=merker)
- **Üben:** 10 Aufgabenarten auf zwei Niveaus, eine davon zum Reparieren. [Ausprobieren](?mode=ueben&qn=1)

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Der linke Teil steht schon endgültig.“ | Er ist nur untereinander sortiert. Ein späterer Wert kann alles verschieben. | [Letzte Karte nach vorn](?mode=schritt&inp=eigene&ew=2+3+4+5+1&st=0) |
| „Die neue Karte tauscht mit der Lücke.“ | Sie liegt in `x`. Die anderen rücken einzeln, abgelegt wird einmal. | [Schrittweise](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=12) |
| „Sortieren kostet immer gleich viel.“ | Bei wenig Unordnung braucht Insertion Sort viel weniger. | [Fast sortiert](?mode=fast&fd=0&fn=12&fs=1) |
| „`j >= 0` ist überflüssig.“ | Ohne die Prüfung läuft `j` ins Negative. | [Fehler ansehen](?mode=fehler&fb=grenze) |
| „`>` oder `>=` ist egal.“ | Mit `>=` überholt ein Wert seinen Zwilling. | [Vergleich mit >=](?mode=fehler&fb=gleich) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Drei Durchläufe.** Wie sieht die Liste 6, 3, 8, 2, 5 nach `i = 3` aus? [Zur Kontrolle](?mode=schritt&inp=eigene&ew=6+3+8+2+5&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Nach `i = 1`: 3, 6, 8, 2, 5. Nach `i = 2`: unverändert. Nach `i = 3`: **2, 3, 6, 8, 5**. Die 5 ist noch nicht dran.

</details>

**2. Eine Karte.** Die ersten fünf Werte von 2, 4, 5, 7, 8, 3 sind sortiert. Wie viele Verschiebungen und Vergleiche braucht die 3? [Zur Kontrolle](?mode=schritt&inp=eigene&ew=2+4+5+7+8+3&st=0&_hide=1)

<details>
<summary>Lösung</summary>

**4 Verschiebungen** (8, 7, 5, 4) und **5 Vergleiche**. Der fünfte Vergleich mit der 2 hält die Schleife an.

</details>

**3. Schon sortiert.** Eine sortierte Liste hat 9 Werte. Wie viele Vergleiche und wie viele Verschiebungen gibt es? [Zur Kontrolle](?mode=aufwand&ak=sorted&an=9&_hide=1)

<details>
<summary>Lösung</summary>

**8 Vergleiche** (n − 1) und **0 Verschiebungen**.

</details>

**4. Umgekehrt sortiert.** Wie viele Vergleiche und Verschiebungen sind es bei 8 umgekehrt sortierten Werten? [Zur Kontrolle](?mode=aufwand&ak=reversed&an=8&_hide=1)

<details>
<summary>Lösung</summary>

1 + 2 + 3 + 4 + 5 + 6 + 7 = 8 · 7 / 2 = **28** Vergleiche und ebenso **28** Verschiebungen.

</details>

**5. Selbst einsortieren.** Sortiere die sechs Karten. Achte auf die beiden gleichen Zahlen. [Zur Aufgabe](?mode=selbst&hn=6&hs=3&_hide=1)

<details>
<summary>Lösung</summary>

Die Karten sind 12a, 12b, 6, 25, 21, 18. Die 12b kommt **hinter** die 12a. Das Programm braucht **9 Vergleiche** und **5 Verschiebungen**.

</details>

**6. Fehlstände zählen.** Wie viele Fehlstände hat 7, 3, 9, 1, 5? Wie oft verschiebt Insertion Sort? [Zur Kontrolle](?mode=schritt&inp=eigene&ew=7+3+9+1+5&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Die Paare sind (7, 3), (7, 1), (7, 5), (3, 1), (9, 1) und (9, 5). Das sind **6 Fehlstände**, also **6 Verschiebungen**.

</details>

**Erhöhtes Niveau**

**7. Zwei sortierte Hälften.** Wie viele Verschiebungen und Vergleiche braucht 6, 7, 8, 9, 10, 1, 2, 3, 4, 5? [Zur Kontrolle](?mode=schritt&inp=eigene&ew=6+7+8+9+10+1+2+3+4+5&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Jeder Wert von 1 bis 5 rückt an fünf größeren vorbei: **25 Verschiebungen**. Dazu kommen **33 Vergleiche**: 4 für die Werte 7 bis 10, 5 für die 1 (sie landet vorn) und je 6 für 2, 3, 4 und 5.

</details>

**8. Aus Fehlständen schätzen.** Eine Liste mit 12 Werten hat 20 Fehlstände. In welchem Bereich liegt die Zahl der Vergleiche? [Zur Kontrolle](?mode=fast&fd=30&fn=12&fs=1&_hide=1)

<details>
<summary>Lösung</summary>

Jede Verschiebung braucht einen Vergleich. Dazu kommt höchstens einer je Durchlauf. Also liegt die Zahl zwischen **20 und 31**. In der Simulation sind es 29.

</details>

**9. Die neue Karte.** Zu einer sortierten Liste mit 1000 Werten kommt hinten ein Wert dazu. Wie viele Vergleiche braucht es mindestens und höchstens, ihn einzusortieren? [Zur Kontrolle mit kleiner Liste](?mode=schritt&inp=eigene&ew=10+20+30+40+25&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Mindestens **1** (er ist nicht kleiner als der letzte Wert), höchstens **1000** (er ist einer der kleinsten und wird mit allen verglichen). Alles neu zu sortieren wäre viel teurer.

</details>

**10. Testliste finden.** Das Programm hat `j > 0` statt `j >= 0`. Bei welchen Listen merkt man den Fehler? [Zum Programm](?mode=fehler&fb=null&_hide=1)

<details>
<summary>Lösung</summary>

Immer dann, wenn der **erste Wert nicht der kleinste** ist. Er bleibt nämlich stehen. Zum Beispiel reicht 2, 1. Bei 1, 3, 2 fällt nichts auf.

</details>

**11. Glück gehabt.** Die Prüfung `j >= 0` fehlt. Spiele 2, 1, 1 von Hand durch. Denke daran: `f[-1]` ist der letzte Wert. [Zum Programm](?mode=fehler&fb=grenze&_hide=1)

<details>
<summary>Lösung</summary>

Bei `i = 1` rückt die 2 nach rechts. Dann ist `j = -1`, und `f[-1]` ist 1. 1 > 1 ist falsch, die Schleife hält an. Auch `i = 2` endet richtig. Das Ergebnis **1, 1, 2 stimmt**, aber nur durch Zufall. Bei 3, 1, 2 bricht dasselbe Programm ab.

</details>

**12. Reparieren.** Die Funktion soll aufsteigend sortieren, hat aber Fehler. Finde und repariere sie. [Zur Aufgabe](?mode=ueben&qn=30&_hide=1)

<details>
<summary>Lösung</summary>

Die Bedingung heißt `j >= 0 and f[j] > x`, nicht `j > 1`. Abgelegt wird in `f[j + 1]`, nicht in `f[i]`. Der Vergleich `>` war richtig.

</details>

## Unplugged: Eine Hand voll Karten

Mischt Zahlenkarten und legt sechs davon in eine Reihe. Eine Person nimmt die nächste Karte hoch: Sie ist `x`. Eine zweite zeigt mit dem Finger auf den Platz `j`. Ist die Karte dort größer als `x`, rückt sie nach rechts und der Finger nach links. Sonst wird `x` abgelegt. Eine dritte Person zählt Vergleiche und Verschiebungen.

Probiert danach eine fast sortierte und eine umgekehrte Reihe. Vergleicht die Zahlen.

## Grenzen des Modells

- Die Simulation sortiert nur ganze Zahlen. In „Schritt für Schritt“ sind es höchstens 12 eigene Zahlen, beim „Aufwand“ höchstens 16 Werte.
- Gezählt werden Vergleiche und Verschiebungen, keine Zeiten. Echte Zeiten hängen vom Gerät und von den Daten ab.
- Das Herausnehmen und Ablegen von `x` wird nicht mitgezählt.
- Die Lehrsprache ähnelt Python, ist aber nur ein kleiner Teil davon.
- Es gibt Varianten, die die Lücke durch Halbieren suchen. Sie sparen Vergleiche, aber keine Verschiebungen. Sie werden hier nicht gezeigt.

## Für Lehrkräfte

**Einsatz:** Gedacht für Klasse 8 bis 13. Kartenspiel und Programm eignen sich zum Einstieg. Fehlstände, Aufwand und Fehlersuche eignen sich zur Vertiefung.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Ausführen und Verfolgen von Algorithmen, das Begründen der Zahl der Schritte, das Vergleichen von Verfahren nach Kosten und das Testen von Programmen.

**Verlauf:** Kartenspiel, dann „Selbst einsortieren“ (Aufgabe 5). Danach Programm und Variablen (1, 2). Dann Aufwand und Fehlstände (3, 4, 6, 7, 8, 9). Zum Schluss Fehler (10, 11, 12).

**Differenzierung:** Gruppen mit wenig Vorwissen arbeiten mit Karten und der Ansicht „Selbst einsortieren“. Schnelle Gruppen begründen, warum die Zahl der Verschiebungen gleich der Zahl der Fehlstände ist.

**Merksatz:** Insertion Sort fügt jeden neuen Wert in den sortierten Teil ein. Je weniger Unordnung, desto weniger Arbeit.
