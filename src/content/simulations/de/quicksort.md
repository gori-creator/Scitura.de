---
description: "Quicksort verstehen: um einen Pivot aufteilen, Teile und herrsche, Baum der Aufrufe, Pivot-Wahl, bester und schlechtester Fall, Fehler, Aufgaben."
---

## Alle um eine Karte aufteilen

Vor dir liegen Zahlenkarten in einer Reihe. Du nimmst **eine** Karte heraus. Dann legst du alle kleineren Karten nach links und alle anderen nach rechts.

Danach weißt du: Die herausgenommene Karte gehört genau **zwischen** die beiden Haufen. Sie wird nie wieder bewegt. Die Haufen selbst sind noch ungeordnet, aber jeder ist kürzer als die ganze Reihe.

Die herausgenommene Karte heißt **Pivot** (das englische Wort für „Dreh- und Angelpunkt“). Das Verfahren, das immer wieder so aufteilt, heißt **Quicksort**.

[Selbst aufteilen: 7 Karten](?mode=selbst&hw=teil&hn=7&hs=1)

## Die Regel des Aufteilens

Die Karten liegen in einer Liste. Pivot ist hier immer der **letzte Wert** des Teils.

1. Vergleiche jeden anderen Wert des Teils der Reihe nach mit dem Pivot.
2. Ist er **kleiner** (`<`), kommt er nach vorn in den Bereich „kleiner“.
3. Ist er **nicht kleiner**, bleibt er im Bereich „nicht kleiner“. Das gilt auch, wenn er **gleich** groß ist.
4. Zum Schluss kommt der Pivot **zwischen** die beiden Bereiche.

Bei einem Teil mit m Werten wird jeder der anderen m − 1 Werte genau einmal mit dem Pivot verglichen. Das sind **immer m − 1 Vergleiche**, egal wie die Werte liegen.

Nach dem Aufteilen liegt **nur der Pivot** richtig. Er steht schon auf seinem endgültigen Platz.

[Eine Karte ist so groß wie der Pivot](?mode=selbst&hw=teil&hn=7&hs=3)

## Teile und herrsche

Quicksort macht aus einer großen Aufgabe kleinere Aufgaben derselben Art:

1. **Teilen:** Die Liste wird um den Pivot aufgeteilt.
2. **Lösen:** Der linke und der rechte Teil werden mit Quicksort sortiert. Das ist [Rekursion](../../algorithmen-programmierung/rekursion/): Die Funktion ruft sich selbst auf.
3. **Zusammensetzen:** Hier ist **nichts zu tun**.

Warum ist nichts zu tun? Links vom Pivot steht alles Kleinere, rechts alles andere. Sind beide Teile für sich sortiert, ist die ganze Liste schon sortiert. Die Teile liegen nämlich an der richtigen Stelle in derselben Liste.

Bei [Merge Sort](../merge-sort/) ist es umgekehrt: Dort ist das Teilen einfach und das Zusammensetzen macht die Arbeit. Bei Quicksort steckt die Arbeit im **Aufteilen**.

## Das Programm

Die Zahlen stehen in einer Liste (auch **Feld**, **Reihung** oder **Array**). Der Index zählt **ab 0**. `lo` ist der erste und `hi` der letzte Platz eines Teils. Der erste Aufruf ist `quicksort(f, 0, len(f) - 1)`.

```
def quicksort(f, lo, hi):
    if lo >= hi:
        return
    p = partition(f, lo, hi)
    quicksort(f, lo, p - 1)
    quicksort(f, p + 1, hi)
```

Zeile für Zeile:

- `if lo >= hi:` und `return` – Der Teil hat höchstens einen Wert oder ist leer. Er ist fertig. Das ist der **Basisfall**.
- `p = partition(f, lo, hi)` – aufteilen. `p` ist der Platz, auf dem der Pivot jetzt liegt.
- `quicksort(f, lo, p - 1)` – alles **links** vom Pivot sortieren.
- `quicksort(f, p + 1, hi)` – alles **rechts** vom Pivot sortieren.

Der Pivot selbst gehört zu **keinem** der beiden Aufrufe. Er ist fertig.

```
def partition(f, lo, hi):
    pivot = f[hi]
    k = lo
    for i in range(lo, hi):
        if f[i] < pivot:
            f[i], f[k] = f[k], f[i]
            k = k + 1
    f[k], f[hi] = f[hi], f[k]
    return k
```

Zeile für Zeile:

- `pivot = f[hi]` – der Wert, mit dem verglichen wird: der letzte.
- `k = lo` – die **Grenze**. Vor Platz `k` stehen die Werte, die kleiner als der Pivot sind.
- `for i in range(lo, hi):` – der Zeiger `i` geht alle Plätze von `lo` bis `hi - 1` durch. Der Pivot selbst wird nicht verglichen.
- `if f[i] < pivot:` – der einzige Vergleich von zwei Werten.
- `f[i], f[k] = f[k], f[i]` – den kleinen Wert an die Grenze tauschen.
- `k = k + 1` – die Grenze rückt um einen Platz nach rechts.
- `f[k], f[hi] = f[hi], f[k]` – der Pivot kommt zwischen die Bereiche.
- `return k` – Der Platz des Pivots wird zurückgegeben.

Alles passiert durch **Tauschen in der Liste selbst**. Man sagt: an Ort und Stelle.

[Vom Start an Schritt für Schritt](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=0) · [Der erste Vergleich](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=2)

## Ein Beispiel von Hand

Die Liste ist 6, 3, 8, 1, 5, 2, 7, 4. Der Pivot ist die 4.

**Das erste Aufteilen** Vergleich für Vergleich (Plätze 0 bis 7):

| Vergleich | i | f[i] | kleiner als 4? | Liste danach | k danach |
|---|---|---|---|---|---|
| 1 | 0 | 6 | nein | 6, 3, 8, 1, 5, 2, 7, 4 | 0 |
| 2 | 1 | 3 | ja | 3, 6, 8, 1, 5, 2, 7, 4 | 1 |
| 3 | 2 | 8 | nein | 3, 6, 8, 1, 5, 2, 7, 4 | 1 |
| 4 | 3 | 1 | ja | 3, 1, 8, 6, 5, 2, 7, 4 | 2 |
| 5 | 4 | 5 | nein | 3, 1, 8, 6, 5, 2, 7, 4 | 2 |
| 6 | 5 | 2 | ja | 3, 1, 2, 6, 5, 8, 7, 4 | 3 |
| 7 | 6 | 7 | nein | 3, 1, 2, 6, 5, 8, 7, 4 | 3 |

Jetzt kommt der Pivot an die Grenze: `f[3]` und `f[7]` tauschen. Die Liste ist **3, 1, 2, 4, 5, 8, 7, 6**. Die 4 liegt fest auf Platz 3.

**Alle Aufteilungen** in der Reihenfolge des Programms:

| Aufruf | Teil beim Aufruf | Pivot | Teil danach | Platz des Pivots | Vergleiche |
|---|---|---|---|---|---|
| 1 | 6, 3, 8, 1, 5, 2, 7, 4 | 4 | 3, 1, 2, 4, 5, 8, 7, 6 | 3 | 7 |
| 2 | 3, 1, 2 | 2 | 1, 2, 3 | 1 | 2 |
| 5 | 5, 8, 7, 6 | 6 | 5, 6, 7, 8 | 5 | 3 |
| 7 | 7, 8 | 8 | 7, 8 | 7 | 1 |

Die Aufrufe 3, 4, 6 und 8 haben nur einen Wert. Sie vergleichen nichts. Zusammen sind es **13 Vergleiche**, und die Liste ist 1, 2, 3, 4, 5, 6, 7, 8.

[Die 4 liegt fest](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=9) · [Die 2 liegt fest](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=13) · [Das fertige Ergebnis](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=999)

## Der Baum der Aufrufe

Jeder Aufruf von `quicksort` mit mindestens einem Wert ist ein Kasten im **Baum**. Oben steht die ganze Liste, darunter die beiden Teile. Die Aufrufe sind in der Reihenfolge nummeriert, in der sie **beginnen**.

Im Beispiel von oben sieht der Baum so aus:

| Ebene | Aufrufe (Nummer: Plätze) |
|---|---|
| 1 | 1: 0–7 |
| 2 | 2: 0–2 · 5: 4–7 |
| 3 | 3: 0 · 4: 2 · 6: 4 · 7: 6–7 |
| 4 | 8: 6 |

Das Programm ruft `quicksort` auch für **leere** Teile auf, zum Beispiel rechts von der 8 in Aufruf 7. Solche Aufrufe enden sofort. Sie werden **nicht gezählt**.

Jeder gezählte Aufruf legt **genau einen Wert** an seinen endgültigen Platz: den Pivot, oder den einzigen Wert seines Teils. Darum gibt es bei n Werten immer **n Aufrufe**.

Während ein Aufruf läuft, **warten** die Aufrufe darüber. Läuft Aufruf 8, warten die Aufrufe 1, 5 und 7. Erst wird der **ganze linke Teil** fertig, dann beginnt der rechte.

In der Ansicht „Baum der Aufrufe“ sind die Listen fest vorgegeben. Die Liste 5, 7, 8, 6, 4, 1, 3, 2 ergibt einen Baum mit 6 Ebenen.

[Aufruf 6 und die wartenden Aufrufe](?mode=baum&ti=random&tn=8&ts=1&tv=vor&tk=6) · [Nach dem ersten Aufteilen](?mode=baum&ti=random&tn=8&ts=1&tv=teil&tk=1) · [Baum einer sortierten Liste](?mode=baum&ti=sorted&tn=7&tv=teil&tk=1)

## Wie viel Arbeit ist das?

Gezählt werden **Vergleiche von zwei Werten**, keine Sekunden. Prüfungen wie `lo >= hi` zählen nicht.

Auf jeder Ebene des Baums wird jeder Wert höchstens einmal mit einem Pivot verglichen. Eine Ebene kostet also weniger als n Vergleiche. Entscheidend ist darum, **wie viele Ebenen** der Baum hat.

### Bester Fall

Am besten ist es, wenn der Pivot jedes Mal **in der Mitte** landet. Dann halbieren sich die Teile. Die Zahl der Ebenen wächst wie log₂ n, der **Logarithmus zur Basis 2**: so oft, wie man n halbieren kann. Die Zahl der Vergleiche wächst wie n · log₂ n. Man schreibt **O(n · log n)**.

Bei 7 Werten sind es 6 Vergleiche oben und je 2 in den beiden Dreierteilen, also **10**.

### Schlechtester Fall

Am schlechtesten ist es, wenn der Pivot jedes Mal der **kleinste oder größte** Wert des Teils ist. Ein Teil ist dann leer. Der andere ist nur um eins kürzer. Es entsteht eine Kette mit n Ebenen:

$$ (n-1) + (n-2) + \dots + 1 = \frac{n \cdot (n-1)}{2} $$

Das sind so viele Vergleiche wie bei [Selection Sort](../selection-sort/). Der Aufwand ist **O(n²)**: Er wächst wie das Quadrat von n.

Mit dem letzten Wert als Pivot passiert das ausgerechnet bei einer **schon sortierten** Liste.

### Mittlerer Fall

Liegen verschiedene Werte in **zufälliger Reihenfolge**, braucht Quicksort im Mittel ungefähr 1,39 · n · log₂ n Vergleiche. Die Formel gilt für große n. Bei kleinen n liegt der wirkliche Mittelwert deutlich darunter. Er steht in der Tabelle.

| n | 7 | 15 | 31 | 127 | 1000 |
|---|---|---|---|---|---|
| bester Fall | 10 | 34 | 98 | 642 | 7987 |
| im Mittel (zufällig) | 13,5 | 46,2 | 133,7 | 880,9 | 10 985,9 |
| schlechtester Fall | 21 | 105 | 465 | 8001 | 499 500 |
| Ebenen im besten Fall | 3 | 4 | 5 | 7 | 10 |

Der Mittelwert liegt viel näher am besten als am schlechtesten Fall. Darum ist Quicksort meistens schnell.

[Schlechtester Fall: 31 Werte, sortiert](?mode=pivot&pi=sorted&pn=31&pr=letztes) · [Zufällige Reihenfolge](?mode=pivot&pi=random&pn=31&ps=1&pr=letztes) · [127 Werte](?mode=pivot&pi=random&pn=127&ps=1&pr=letztes)

## Die Wahl des Pivots

Der Pivot muss nicht der letzte Wert sein. Bei den anderen Regeln wird der gewählte Wert zuerst ans Ende getauscht. Dann läuft dasselbe Programm. Die Simulation kennt fünf Regeln:

| Regel | Pivot ist … | ungünstig zum Beispiel für |
|---|---|---|
| letztes Element | `f[hi]` | sortierte und umgekehrt sortierte Listen |
| erstes Element | `f[lo]` | sortierte und umgekehrt sortierte Listen |
| mittleres Element | der Wert in der Mitte des Teils | eigens gebaute Listen wie 1, 4, 6, 7, 2, 5, 3 |
| zufälliges Element | irgendein Wert des Teils | keine bestimmte Art von Liste, aber Pech ist möglich |
| Median aus drei | der mittlere von erstem, mittlerem und letztem Wert | eigens gebaute Listen; die Wahl kostet Vergleiche |

**Median** heißt: der Wert, der der Größe nach in der Mitte liegt. Für die Liste 3, 15, 20, 6, 11, 8, 16 sind die drei Werte 3, 6 und 16. Der Median ist 6.

Vergleiche bei **31 Werten**:

| Eingabe | letztes | erstes | mittleres | zufälliges | Median aus drei |
|---|---|---|---|---|---|
| zufällig | 117 | 143 | 137 | 141 | 142 |
| schon sortiert | 465 | 465 | 98 | 189 | 128 |
| umgekehrt sortiert | 465 | 465 | 106 | 163 | 158 |
| fast sortiert | 419 | 395 | 102 | 193 | 130 |
| nur zwei verschiedene Werte | 270 | 257 | 283 | 283 | 375 |

Bei **vielen gleichen Werten** hilft keine der fünf Regeln. Gleiche Werte sind nicht kleiner als der Pivot, also bleiben sie alle auf einer Seite. Sind alle Werte gleich, verliert jeder Teil nur den Pivot. Die Regel „Median aus drei“ braucht dann sogar mehr als n · (n − 1) / 2 Vergleiche, weil die Wahl mitzählt.

[Liste mit mittlerem Element](?mode=pivot&pi=sorted&pn=31&pr=mitte) · [Ungünstig für die Mitte](?mode=schritt&inp=eigene&ew=1+4+6+7+2+5+3&rl=mitte&st=999) · [Viele gleiche Werte](?mode=pivot&pi=duplicates&pn=63&ps=1&pr=median)

## Stabilität

Ein Verfahren ist **stabil**, wenn gleiche Werte ihre Reihenfolge behalten. Quicksort in dieser Form ist **nicht stabil**.

Beispiel: 3a, 3b, 1, 2. Die Buchstaben merken nur die Reihenfolge, verglichen werden die Zahlen.

1. Pivot ist die 2. Die 1 wird mit 3a getauscht: 1, 3b, 3a, 2.
2. Dann tauscht der Pivot mit 3b: 1, 2, 3a, 3b.
3. Rechts wird 3a, 3b aufgeteilt, Pivot ist 3b. 3a ist nicht kleiner. Der Pivot tauscht an die Grenze: **3b, 3a**.

Am Ende steht 1, 2, 3b, 3a. Das Tauschen über weite Strecken hat die Zwillinge vertauscht.

[Gleiche Werte: nicht stabil](?mode=schritt&inp=eigene&ew=3+3+1+2&st=0)

## Zusätzlicher Speicher

Quicksort sortiert **an Ort und Stelle**. Es braucht keine zweite Liste wie Merge Sort. Nur ein paar einzelne Variablen kommen dazu.

Ganz ohne Speicher geht es aber nicht. Der Rechner merkt sich die **wartenden Aufrufe**. Bei einem ausgeglichenen Baum sind es etwa log₂ n. Im schlechtesten Fall sind es bis zu **n**. Bei sehr langen Listen kann das Programm dann abbrechen, weil der Speicher für die Aufrufe voll ist.

## Typische Programmfehler

Sechs Fehler kommen oft vor. Überlege vorher, was passiert, und prüfe dann.

1. **Der zweite Aufruf von `quicksort` fehlt.** [Fehler 1](?mode=fehler&fb=haelfte)
2. **`p` statt `p - 1`** beim ersten Aufruf. [Fehler 2](?mode=fehler&fb=endlos)
3. **Der letzte Tausch mit dem Pivot fehlt.** [Fehler 3](?mode=fehler&fb=pivot)
4. **`k = k + 1` fehlt.** [Fehler 4](?mode=fehler&fb=grenze)
5. **`pivot = f[lo]`** statt `f[hi]`. [Fehler 5](?mode=fehler&fb=anfang)
6. **Vergleich mit `>`** statt `<`. [Fehler 6](?mode=fehler&fb=zeichen)

<details>
<summary>Was passiert jeweils?</summary>

1. Bei 4, 3, 1, 2 kommt 1, 2, 4, 3 heraus. Die rechten Teile werden nie bearbeitet.
2. Ist der Pivot der größte Wert, gilt `p = hi`. Der linke Teil ist wieder die ganze Liste. Die Aufrufe hören nie auf.
3. Der Pivot bleibt hinten. Das Programm hält aber den Wert auf Platz `k` für fertig. Bei 3, 1, 2 kommt 1, 3, 2 heraus.
4. Die Grenze bleibt bei `lo`. Der Pivot landet ganz vorn. Bei 2, 1, 3 kommt 3, 1, 2 heraus.
5. Verglichen wird mit dem ersten Wert, abgelegt wird aber der letzte. Bei 2, 1, 3 kommt 1, 3, 2 heraus.
6. Jetzt kommen die größeren Werte nach vorn. Es wird absteigend sortiert.

</details>

Viele Fehler fallen nur bei bestimmten Eingaben auf. Bei der schon sortierten Liste 1, 2, 3, 4 sieht das Ergebnis bei den Fehlern 1 und 3 richtig aus. Teste dein Programm darum mit mehreren Listen.

## Wofür benutzt man Quicksort?

- Zum Sortieren **großer Listen im Arbeitsspeicher**. Es ist im Mittel schnell und braucht keine zweite Liste.
- In **Bibliotheken**. Fertige Sortierfunktionen benutzen oft verfeinerte Fassungen davon.
- Zum **Suchen** eines bestimmten Werts, etwa des fünftkleinsten. Nach dem Aufteilen muss man nur in **einem** Teil weitersuchen.

Soll die Reihenfolge gleicher Einträge erhalten bleiben, ist [Merge Sort](../merge-sort/) die bessere Wahl. Die einfachen Verfahren [Bubble Sort](../bubble-sort/) und [Insertion Sort](../insertion-sort/) eignen sich nur für kurze oder fast sortierte Listen. Mehrere Verfahren vergleichst du in [Sortierverfahren im Vergleich](../sortieren/).

## So benutzt du die Simulation

Wähle oben bei **Ansicht** eines von sechs Themen:

- **Selbst aufteilen:** Tippe für jede Karte den passenden Bereich an. Einmal oder für die ganze Liste. [Ausprobieren](?mode=selbst&hw=ganz&hn=6&hs=2)
- **Schritt für Schritt:** Baum der Teile, Grenze, Programmzeile und Zähler. Eigene Zahlen und alle fünf Pivot-Regeln sind möglich. [Ausprobieren](?mode=schritt&inp=random&n=8&sd=2&st=0)
- **Baum der Aufrufe:** Tippe einen Aufruf an und sieh Teil, Pivot und wartende Aufrufe. [Ausprobieren](?mode=baum&ti=random&tn=8&ts=1&tv=vor&tk=1)
- **Pivot-Wahl:** Die Form des Baums für 15 bis 127 Werte und alle Regeln im Vergleich. [Ausprobieren](?mode=pivot&pi=nearly&pn=63&ps=1&pr=letztes)
- **Fehler finden:** Lies das Programm, sag das Ergebnis voraus und tippe es an. [Ausprobieren](?mode=fehler&fb=haelfte)
- **Üben:** 10 Aufgabenarten auf zwei Niveaus, eine davon zum Reparieren. [Ausprobieren](?mode=ueben&qn=1)

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Nach dem Aufteilen ist die Liste sortiert.“ | Nur der Pivot liegt fest. Beide Seiten sind noch ungeordnet. | [Selbst aufteilen](?mode=selbst&hw=teil&hn=7&hs=1) |
| „Der Pivot ist immer der mittlere Wert.“ | Welcher Wert Pivot wird, legt eine Regel fest. Hier ist es der letzte, und er kann am Rand landen. | [Sortierte Liste als Baum](?mode=baum&ti=sorted&tn=7&tv=teil&tk=1) |
| „Eine sortierte Liste ist der leichteste Fall.“ | Mit dem letzten Wert als Pivot ist sie der schlechteste Fall. | [Schon sortiert](?mode=pivot&pi=sorted&pn=31&pr=letztes) |
| „Quicksort ist immer schneller als alle anderen.“ | Bei vielen gleichen Werten braucht jede Regel sehr viele Vergleiche. | [Viele gleiche Werte](?mode=pivot&pi=duplicates&pn=63&ps=1&pr=letztes) |
| „Gleiche Werte behalten ihre Reihenfolge.“ | Beim Tauschen können Zwillinge die Plätze wechseln. | [3, 3, 1, 2](?mode=schritt&inp=eigene&ew=3+3+1+2&st=999) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Einmal aufteilen.** Teile 2, 8, 5, 1, 9, 3, 6 um den letzten Wert auf. Wie sieht die Liste danach aus? [Zur Kontrolle](?mode=schritt&inp=eigene&ew=2+8+5+1+9+3+6&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Kleiner als 6 sind 2, 5, 1 und 3. Nach dem Aufteilen steht **2, 5, 1, 3, 6, 8, 9** da. Das waren 6 Vergleiche.

</details>

**2. Wo landet der Pivot?** Auf welchem Platz liegt der Pivot bei 4, 1, 3, 9, 2 nach dem ersten Aufteilen? Der erste Platz ist 0. [Zur Kontrolle](?mode=schritt&inp=eigene&ew=4+1+3+9+2&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Nur die 1 ist kleiner als der Pivot 2. Der Pivot liegt also auf **Platz 1**.

</details>

**3. Vergleiche.** Ein Teil hat 20 Werte. Wie viele Vergleiche braucht das Aufteilen? [Mit 7 Karten ausprobieren](?mode=selbst&hw=teil&hn=7&hs=1&_hide=1)

<details>
<summary>Lösung</summary>

Jeder Wert außer dem Pivot wird einmal verglichen: **19 Vergleiche**.

</details>

**4. Gleich groß.** In einer Liste hat eine Karte denselben Wert wie der Pivot. In welchen Bereich kommt sie? [Zur Aufgabe](?mode=selbst&hw=teil&hn=7&hs=3&_hide=1)

<details>
<summary>Lösung</summary>

In den Bereich **„nicht kleiner“**. Nach vorn kommt nur, was `f[i] < pivot` erfüllt.

</details>

**5. Aufrufe zählen.** Wie viele Aufrufe mit mindestens einem Wert gibt es bei 5, 9, 1, 7, 3? [Zur Kontrolle](?mode=schritt&inp=eigene&ew=5+9+1+7+3&st=0&_hide=1)

<details>
<summary>Lösung</summary>

**5 Aufrufe**, denn jeder legt genau einen Wert fest.

</details>

**6. Median aus drei.** Die Regel heißt „Median aus drei“. Welcher Wert wird Pivot bei der Liste in der Aufgabe? [Zur Aufgabe](?mode=ueben&qn=5&_hide=1)

<details>
<summary>Lösung</summary>

Der erste Wert ist 3, der mittlere 6, der letzte 16. Der Median ist **6**.

</details>

**Erhöhtes Niveau**

**7. Alles von Hand.** Wie viele Vergleiche braucht Quicksort insgesamt für die Liste in der Aufgabe? Pivot ist immer der letzte Wert. [Zur Aufgabe](?mode=ueben&qn=7&_hide=1)

<details>
<summary>Lösung</summary>

Die Liste ist 4, 8, 13, 18, 10. Erstes Aufteilen: 4 Vergleiche, danach 4, 8, 10, 18, 13. Links 4, 8: 1 Vergleich. Rechts 18, 13: 1 Vergleich. Zusammen **6**.

</details>

**8. Schon sortiert.** Wie viele Vergleiche und wie viele Ebenen gibt es bei 12 schon sortierten Werten mit dem letzten Wert als Pivot? [Zur Kontrolle](?mode=schritt&inp=sorted&n=12&rl=letztes&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Jeder Teil verliert nur den Pivot: 11 + 10 + … + 1 = 12 · 11 / 2 = **66 Vergleiche** auf **12 Ebenen**.

</details>

**9. Mitte statt Ende.** 31 sortierte Werte, Pivot ist das mittlere Element. Wie viele Vergleiche sind es? [Zur Kontrolle](?mode=pivot&pi=sorted&pn=31&pr=mitte&_hide=1)

<details>
<summary>Lösung</summary>

Der Pivot halbiert genau: 30 + 2 · 14 + 4 · 6 + 8 · 2 = **98 Vergleiche** auf 5 Ebenen. Mit dem letzten Element wären es 465.

</details>

**10. Stabil?** Was wird aus 3a, 3b, 1, 2? [Zur Kontrolle](?mode=schritt&inp=eigene&ew=3+3+1+2&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Es wird **1, 2, 3b, 3a**. Die Zahlen sind sortiert, aber die Zwillinge haben die Plätze getauscht. Das Verfahren ist nicht stabil.

</details>

**11. Fehler voraussagen.** Die Zeile `k = k + 1` fehlt. Was wird aus 2, 1, 3? [Zum Programm](?mode=fehler&fb=grenze&_hide=1)

<details>
<summary>Lösung</summary>

Es kommt **3, 1, 2** heraus. Die Grenze bleibt bei `lo`, und der Pivot 3 kommt auf Platz 0.

</details>

**12. Reparieren.** Die Funktion soll aufsteigend sortieren, hat aber Fehler. Finde und repariere sie. [Zur Aufgabe](?mode=ueben&qn=10&_hide=1)

<details>
<summary>Lösung</summary>

Der erste Aufruf endet bei `p - 1`, nicht bei `p`. Nach vorn kommen die Werte mit `<`, nicht mit `>`. Die Rückgabe `return k` war richtig.

</details>

## Unplugged: Aufteilen mit Personen

Sieben Personen ziehen je eine Zahlenkarte und stellen sich in eine Reihe. Die letzte Person ist der Pivot. Alle anderen treten nacheinander vor und vergleichen ihre Zahl. Wer kleiner ist, geht nach links, sonst nach rechts. Dann stellt sich der Pivot dazwischen und bleibt dort stehen.

Nun arbeiten beide Gruppen genauso weiter. Eine Person zählt die Vergleiche. Wiederholt das Spiel mit einer schon sortierten Reihe und vergleicht die Zahlen.

## Grenzen des Modells

- Gezeigt wird die Aufteilung mit einer Grenze `k` (nach **Lomuto**). Es gibt andere Arten. Die nach **Hoare** lässt zwei Zeiger von beiden Enden aufeinander zulaufen. Eine weitere bildet **drei Bereiche** (kleiner, gleich, größer) und kommt so mit vielen gleichen Werten gut zurecht.
- Gezählt werden nur Vergleiche, keine Tauschvorgänge und keine Zeiten.
- Die Wahl „zufälliges Element“ ist in der Simulation wiederholbar: Dieselbe Liste ergibt immer denselben Ablauf.
- Die Simulation sortiert nur ganze Zahlen. Eigene Zahlen sind höchstens 12, der Baum der Aufrufe zeigt höchstens 10 Werte, die Pivot-Wahl bis zu 127.
- „Nur zwei verschiedene Werte“ ist die Eingabe „viele gleiche Werte“ der Ansicht „Pivot-Wahl“.
- Bibliotheken schalten bei kurzen Teilen oft auf Insertion Sort um und behandeln gleiche Werte gesondert. Außerdem schützen sie sich gegen den schlechtesten Fall. Das wird hier nicht gezeigt.
- Die Lehrsprache ähnelt Python, ist aber nur ein kleiner Teil davon.

## Für Lehrkräfte

**Einsatz:** Gedacht für Klasse 11 bis 13. Kartenspiel und Aufteilen von Hand eignen sich zum Einstieg. Baum der Aufrufe, Pivot-Wahl und Fehlersuche eignen sich zur Vertiefung.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Anwenden von Teile und herrsche, das Verfolgen rekursiver Aufrufe, das Begründen von bestem und schlechtestem Fall, das Vergleichen von Verfahren und das Testen von Programmen.

**Verlauf:** Kartenspiel, dann „Selbst aufteilen“ (Aufgaben 1 bis 4). Danach Programm und Baum (5, 7). Dann die Pivot-Wahl und der Aufwand (6, 8, 9). Zum Schluss Stabilität und Fehler (10 bis 12).

**Differenzierung:** Gruppen mit wenig Vorwissen arbeiten mit Karten und der Ansicht „Selbst aufteilen“. Schnelle Gruppen bauen selbst eine Liste, die für die Regel „mittleres Element“ ungünstig ist.

**Merksatz:** Quicksort teilt um einen Pivot auf und sortiert beide Teile genauso. Gute Pivots geben etwa n · log₂ n Vergleiche, schlechte etwa n² / 2.
