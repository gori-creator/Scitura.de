---
description: "Merge Sort verstehen: Teile und herrsche, zwei sortierte Stapel mischen, Baum der Aufrufe, Aufwand n · log₂ n, Stabilität, Programmfehler, Aufgaben."
---

## Zwei sortierte Stapel

Vor dir liegen zwei Kartenstapel. Jeder ist schon **sortiert**, die kleinste Karte liegt oben. Du sollst daraus **einen** sortierten Stapel machen.

Du musst nicht alle Karten durchsuchen. Die kleinste Karte liegt oben auf dem linken oder oben auf dem rechten Stapel. Du vergleichst nur diese beiden und legst die kleinere weg. Dann beginnt es von vorn.

Dieses Zusammenfügen heißt **Mischen**. Das englische Wort ist „merge“. Daher kommt der Name **Merge Sort**, auf Deutsch „Sortieren durch Mischen“.

[Selbst mischen: zwei Stapel mit 6 Karten](?mode=selbst&hw=stapel&hn=6&hs=1)

## Die Regel des Mischens

1. Sieh dir die vordere Karte beider sortierter Teile an.
2. Nimm die **kleinere** und lege sie hinten an die neue Liste.
3. Sind beide gleich groß, nimm die **linke**.
4. Wiederhole das, bis ein Teil leer ist.
5. Hänge den Rest des anderen Teils an. Dafür brauchst du keinen Vergleich mehr.

Jeder Vergleich legt genau eine Karte ab. Bei zwei Teilen mit zusammen n Werten sind es deshalb **höchstens n − 1 Vergleiche**.

Die Regel klappt nur, wenn **beide Teile sortiert** sind. Sonst könnte weiter hinten noch eine kleinere Karte liegen.

## Teile und herrsche

Woher kommen die sortierten Teile? Merge Sort macht aus einer Aufgabe kleinere Aufgaben derselben Art:

1. **Teilen:** Die Liste wird in der Mitte geteilt.
2. **Lösen:** Jede Hälfte wird mit Merge Sort sortiert. Das ist [Rekursion](../../algorithmen-programmierung/rekursion/): Die Funktion ruft sich selbst auf.
3. **Zusammensetzen:** Die beiden sortierten Hälften werden gemischt.

Geteilt wird so lange, bis ein Teil nur noch **einen** Wert hat. Ein einzelner Wert ist immer sortiert. Diese Idee heißt **Teile und herrsche**.

Beim Teilen ändert sich keine Reihenfolge. **Geordnet wird erst beim Mischen.**

## Das Programm

Die Zahlen stehen in einer Liste (auch **Feld**, **Reihung** oder **Array**). Der Index zählt **ab 0**. `lo` ist der erste und `hi` der letzte Platz des Teils. Der erste Aufruf ist `merge_sort(f, 0, len(f) - 1)`.

```
def merge_sort(f, lo, hi):
    if lo >= hi:
        return
    mid = (lo + hi) // 2
    merge_sort(f, lo, mid)
    merge_sort(f, mid + 1, hi)
    merge(f, lo, mid, hi)
```

Zeile für Zeile:

- `if lo >= hi:` und `return` – Der Teil hat höchstens einen Wert. Er ist fertig. Das ist der **Basisfall**.
- `mid = (lo + hi) // 2` – Die Mitte. `//` teilt und rundet ab.
- `merge_sort(f, lo, mid)` – zuerst die linke Hälfte sortieren.
- `merge_sort(f, mid + 1, hi)` – dann die rechte Hälfte.
- `merge(f, lo, mid, hi)` – zum Schluss beide mischen.

Bei einer ungeraden Zahl von Werten ist die linke Hälfte um eins größer.

```
def merge(f, lo, mid, hi):
    c = []
    i = lo
    k = mid + 1
    while i <= mid and k <= hi:
        if f[i] <= f[k]:
            c.append(f[i])
            i = i + 1
        else:
            c.append(f[k])
            k = k + 1
    while i <= mid:
        c.append(f[i])
        i = i + 1
    while k <= hi:
        c.append(f[k])
        k = k + 1
    for t in range(len(c)):
        f[lo + t] = c[t]
```

Zeile für Zeile:

- `c = []` – die neue, noch leere Liste.
- `i = lo` und `k = mid + 1` – Zeiger auf die vordere Karte links und rechts.
- `while i <= mid and k <= hi:` – solange **beide** Teile noch Werte haben.
- `if f[i] <= f[k]:` – der einzige Vergleich von zwei Werten.
- `c.append(f[i])` und `i = i + 1` – linken Wert nehmen, linken Zeiger weiterrücken.
- `else:` – sonst ist der rechte Wert dran, und `k` rückt weiter.
- Die nächsten beiden Schleifen hängen den **Rest** an. Höchstens eine davon hat etwas zu tun.
- `for t in range(len(c)):` und `f[lo + t] = c[t]` – `c` wird an die richtige Stelle in `f` zurückkopiert.

[Vom Start an Schritt für Schritt](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=0) · [Der erste Vergleich](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=6)

### Warum eine neue Liste c?

Angenommen, `merge` würde direkt nach `f` schreiben. Die linke Hälfte ist 3, 6, die rechte 1, 8. Als Erstes käme die 1 auf Platz 0. Dort steht aber noch die 3, und die wird noch gebraucht. Sie wäre verloren.

Darum sammelt `merge` alles in `c` und kopiert erst am Ende zurück.

## Ein Beispiel von Hand

Die Liste ist 6, 3, 8, 1, 5, 2, 7, 4.

**Alle Mischvorgänge** in der Reihenfolge des Programms:

| Nr. | linker Teil | rechter Teil | Ergebnis | Vergleiche |
|---|---|---|---|---|
| 1 | 6 | 3 | 3, 6 | 1 |
| 2 | 8 | 1 | 1, 8 | 1 |
| 3 | 3, 6 | 1, 8 | 1, 3, 6, 8 | 3 |
| 4 | 5 | 2 | 2, 5 | 1 |
| 5 | 7 | 4 | 4, 7 | 1 |
| 6 | 2, 5 | 4, 7 | 2, 4, 5, 7 | 3 |
| 7 | 1, 3, 6, 8 | 2, 4, 5, 7 | 1, 2, 3, 4, 5, 6, 7, 8 | 7 |

Zusammen sind das **17 Vergleiche**. Mehr können es bei 8 Werten nicht werden.

**Das letzte Mischen** Vergleich für Vergleich:

| Vergleich | links vorn | rechts vorn | genommen | neue Liste c |
|---|---|---|---|---|
| 1 | 1 | 2 | 1 (links) | 1 |
| 2 | 3 | 2 | 2 (rechts) | 1, 2 |
| 3 | 3 | 4 | 3 (links) | 1, 2, 3 |
| 4 | 6 | 4 | 4 (rechts) | 1, 2, 3, 4 |
| 5 | 6 | 5 | 5 (rechts) | 1, 2, 3, 4, 5 |
| 6 | 6 | 7 | 6 (links) | 1, 2, 3, 4, 5, 6 |
| 7 | 8 | 7 | 7 (rechts) | 1, 2, 3, 4, 5, 6, 7 |

Jetzt ist der rechte Teil leer. Die 8 kommt **ohne Vergleich** dazu.

[Linke Hälfte ist sortiert](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=19) · [Das letzte Mischen beginnt](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=38) · [Das fertige Ergebnis](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=999)

## Der Baum der Aufrufe

Jeder Aufruf von `merge_sort` ist ein Kasten im **Baum**. Oben steht die ganze Liste, darunter die Hälften, ganz unten die einzelnen Werte. Die Aufrufe sind in der Reihenfolge nummeriert, in der sie **beginnen**.

Bei 8 Werten ergibt das:

| Ebene | Aufrufe (Nummer: Plätze) |
|---|---|
| 1 | 1: 0–7 |
| 2 | 2: 0–3 · 9: 4–7 |
| 3 | 3: 0–1 · 6: 2–3 · 10: 4–5 · 13: 6–7 |
| 4 | 4, 5, 7, 8, 11, 12, 14, 15: je ein Wert |

Die Nummern zeigen: Erst wird die **ganze linke Hälfte** fertig, dann die rechte. Die Teile werden nicht gleichzeitig bearbeitet.

Während ein Aufruf läuft, **warten** die Aufrufe darüber. Läuft Aufruf 5, warten die Aufrufe 1, 2 und 3.

[Aufruf 5 und die wartenden Aufrufe](?mode=baum&tn=8&ts=1&tv=vor&tk=5) · [Werte nach der Rückkehr](?mode=baum&tn=8&ts=1&tv=nach&tk=2) · [11 Werte](?mode=baum&tn=11&ts=2&tv=vor&tk=1)

Bei n Werten gibt es **2n − 1 Aufrufe**: n Aufrufe mit nur einem Wert und **n − 1 Aufrufe, die mischen**. Bei 8 Werten sind es 15 Aufrufe und 7 Mischvorgänge.

## Wie viel Arbeit ist das?

Gezählt werden **Vergleiche von zwei Werten**, keine Sekunden. Prüfungen wie `i <= mid` zählen nicht.

### Ebenen mal Breite

Auf jeder Ebene des Baums wird jeder Wert höchstens einmal gemischt. Eine Ebene kostet also **weniger als n Vergleiche**.

Wie viele Ebenen gibt es? So oft, wie man n halbieren kann, bis nur ein Wert übrig ist. Bei 8 Werten sind das 3 Mal, bei 16 Werten 4 Mal, bei 1024 Werten 10 Mal. Diese Zahl heißt **Logarithmus zur Basis 2**, kurz log₂ n.

Zusammen sind es höchstens etwa

$$ n \cdot \log_2 n $$

Vergleiche. Man sagt: Merge Sort hat den Aufwand **O(n · log n)**.

Bei 8 Werten hat der Baum 4 Ebenen. Gemischt wird aber nur auf 3 davon. Unten stehen die einzelnen Werte.

### Mindestens und höchstens

Beim Mischen von Teilen mit a und b Werten braucht es höchstens a + b − 1 Vergleiche. Am wenigsten sind es, wenn ein Teil früh leer ist: min(a, b).

| n | 8 | 16 | 100 | 1000 |
|---|---|---|---|---|
| Merge Sort, mindestens | 12 | 32 | 316 | 4932 |
| Merge Sort, höchstens | 17 | 49 | 573 | 8977 |
| Merge Sort, schon sortiert | 12 | 32 | 356 | 5044 |
| Selection Sort | 28 | 120 | 4950 | 499 500 |

Bei 1000 Werten braucht [Selection Sort](../selection-sort/) also mehr als 50-mal so viele Vergleiche.

**Schon sortierte Listen** sind nicht kostenlos. Merge Sort teilt und mischt trotzdem alles. Es braucht nur etwa halb so viele Vergleiche wie höchstens möglich. [Insertion Sort](../insertion-sort/) käme hier mit n − 1 Vergleichen aus.

[16 zufällige Werte](?mode=aufwand&ak=random&an=16&as=1) · [16 Werte, schon sortiert](?mode=aufwand&ak=sorted&an=16) · [32 Werte, umgekehrt](?mode=aufwand&ak=reversed&an=32)

## Stabilität

Ein Verfahren ist **stabil**, wenn gleiche Werte ihre Reihenfolge behalten. Merge Sort ist **stabil**.

Der Grund ist das Zeichen `<=`. Sind die vorderen Werte gleich, ist `f[i] <= f[k]` wahr. Dann kommt der **linke** zuerst. Er stand auch vorher weiter links.

Beispiel: 3a, 5, 3b, 1 wird zu 1, 3a, 3b, 5. Die Buchstaben merken nur die Reihenfolge, verglichen werden die Zahlen.

[Stapel mit gleichen Karten](?mode=selbst&hw=stapel&hn=6&hs=3) · [3, 5, 3, 1 schrittweise](?mode=schritt&inp=eigene&ew=3+5+3+1&st=0)

## Zusätzlicher Speicher

Merge Sort braucht neben der Liste `f` noch die Liste `c`. Beim letzten Mischen stehen dort **alle n Werte** ein zweites Mal. Dazu merkt sich der Rechner die wartenden Aufrufe, das sind nur etwa log₂ n.

Bubble Sort, Selection Sort und Insertion Sort brauchen dagegen nur ein paar einzelne Variablen. Merge Sort tauscht also Speicher gegen Zeit.

Den Vergleich aller fünf Verfahren findest du in [Sortierverfahren im Vergleich](../sortieren/). Dort kannst du auch [Bubble Sort](../bubble-sort/) verfolgen.

## Typische Programmfehler

Sechs Fehler kommen oft vor. Überlege vorher, was passiert, und prüfe dann.

1. **Der Aufruf von `merge` fehlt.** [Fehler 1](?mode=fehler&fb=mischen)
2. **Der zweite Aufruf von `merge_sort` fehlt.** [Fehler 2](?mode=fehler&fb=haelfte)
3. **`mid` statt `mid + 1`** beim zweiten Aufruf. [Fehler 3](?mode=fehler&fb=endlos)
4. **Die Schleife für den linken Rest fehlt.** [Fehler 4](?mode=fehler&fb=rest)
5. **`f[t]` statt `f[lo + t]`.** [Fehler 5](?mode=fehler&fb=ablage)
6. **Vergleich mit `<`** statt `<=`. [Fehler 6](?mode=fehler&fb=gleich)

<details>
<summary>Was passiert jeweils?</summary>

1. Die Liste bleibt, wie sie war. Teilen allein ordnet nichts.
2. Die rechten Hälften bleiben unsortiert. Gemischt wird trotzdem, aber das Ergebnis ist oft falsch.
3. Bei zwei Werten ist `mid = lo`. Der rechte Teil ist dann wieder derselbe. Die Aufrufe hören nie auf.
4. Werte, die links übrig sind, kommen nie in `c` an. Dafür stehen andere doppelt in der Liste.
5. Alle Teile werden ganz vorn abgelegt. Dort werden Werte überschrieben, die noch gebraucht werden.
6. Die Zahlen sind sortiert, aber bei Gleichstand kommt der rechte Wert zuerst. Das Verfahren ist nicht mehr stabil.

</details>

Viele Fehler fallen nur bei bestimmten Eingaben auf. Bei der schon sortierten Liste 1, 2, 3, 4 sieht das Ergebnis bei den Fehlern 1, 2, 4 und 6 richtig aus. Teste dein Programm darum mit mehreren Listen.

## Wofür benutzt man Merge Sort?

- Für **große Datenmengen**. Der Aufwand bleibt bei jeder Eingabe in der Größenordnung n · log₂ n.
- Wenn die Reihenfolge gleicher Einträge **erhalten bleiben** soll, etwa beim Sortieren einer Liste nach zwei Merkmalen.
- Für Daten, die **nicht in den Arbeitsspeicher passen**. Sortierte Stücke werden nacheinander gelesen und gemischt.
- In **Bibliotheken**. Manche fertigen Sortierfunktionen beruhen auf Merge Sort und wechseln bei kurzen Teilen zu [Insertion Sort](../insertion-sort/).

Ein anderes schnelles Verfahren ist [Quicksort](../quicksort/). Es teilt anders und braucht keine zweite Liste.

## So benutzt du die Simulation

Wähle oben bei **Ansicht** eines von sechs Themen:

- **Selbst mischen:** Tippe den Stapel an, dessen Karte als Nächste drankommt. Zwei Stapel oder die ganze Liste. [Ausprobieren](?mode=selbst&hw=ganz&hn=7&hs=1)
- **Schritt für Schritt:** Baum der Teile, aktueller Teil, Programmzeile und Zähler. Eigene Zahlen sind möglich. [Ausprobieren](?mode=schritt&inp=reversed&n=6&st=0)
- **Baum der Aufrufe:** Tippe einen Aufruf an und sieh Grenzen, Mitte und wartende Aufrufe. [Ausprobieren](?mode=baum&tn=8&ts=1&tv=vor&tk=1)
- **Aufwand:** Jede Zeile ist eine Ebene. Die Kurven zeigen Merge Sort gegen Selection Sort. [Ausprobieren](?mode=aufwand&ak=random&an=16&as=1)
- **Fehler finden:** Lies das Programm, sag das Ergebnis voraus und tippe es an. [Ausprobieren](?mode=fehler&fb=rest)
- **Üben:** 10 Aufgabenarten auf zwei Niveaus, eine davon zum Reparieren. [Ausprobieren](?mode=ueben&qn=1)

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Beim Halbieren wird schon sortiert.“ | Beim Teilen ändert sich keine Reihenfolge. Geordnet wird beim Mischen. | [Werte beim Aufruf](?mode=baum&tn=8&ts=1&tv=vor&tk=3) |
| „Alle Teile werden gleichzeitig bearbeitet.“ | Erst wird die linke Hälfte ganz fertig, dann die rechte. | [Nummern der Aufrufe](?mode=baum&tn=8&ts=1&tv=vor&tk=9) |
| „Beim Mischen muss man alle Karten durchsuchen.“ | Nur die beiden vorderen Karten zählen. | [Selbst mischen](?mode=selbst&hw=stapel&hn=6&hs=1) |
| „Sortierte Listen kosten Merge Sort fast nichts.“ | Es bleiben ungefähr halb so viele Vergleiche. | [Schon sortiert](?mode=aufwand&ak=sorted&an=16) |
| „`<` oder `<=` ist egal.“ | Mit `<` überholt ein Wert seinen Zwilling. | [Vergleich mit <](?mode=fehler&fb=gleich) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Zwei Stapel.** Mische 10, 14, 19 und 4, 22, 24. Wie viele Vergleiche brauchst du? [Zur Aufgabe](?mode=selbst&hw=stapel&hn=6&hs=1&_hide=1)

<details>
<summary>Lösung</summary>

**4 Vergleiche:** 4, 10, 14 und 19 werden nacheinander genommen. Dann ist der linke Stapel leer. 22 und 24 kommen ohne Vergleich.

</details>

**2. Die Mitte.** Der erste Aufruf bei 11 Werten ist `merge_sort(f, 0, 10)`. Wie groß ist `mid`, und wie viele Werte hat jede Hälfte? [Zur Kontrolle](?mode=baum&tn=11&ts=1&tv=vor&tk=1&_hide=1)

<details>
<summary>Lösung</summary>

`mid = (0 + 10) // 2 = 5`. Links sind es die Plätze 0 bis 5, also **6 Werte**. Rechts die Plätze 6 bis 10, also **5 Werte**.

</details>

**3. Vor dem letzten Mischen.** Wie sieht die Liste 9, 2, 7, 4, 8, 1 aus, wenn beide Hälften sortiert sind? [Zur Kontrolle](?mode=schritt&inp=eigene&ew=9+2+7+4+8+1&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Die linke Hälfte 9, 2, 7 wird zu 2, 7, 9, die rechte 4, 8, 1 zu 1, 4, 8. Die Liste ist **2, 7, 9, 1, 4, 8**.

</details>

**4. Aufrufe zählen.** Wie viele Aufrufe von `merge_sort` gibt es bei 11 Werten, und wie oft wird gemischt? [Zur Kontrolle](?mode=baum&tn=11&ts=1&tv=vor&tk=1&_hide=1)

<details>
<summary>Lösung</summary>

2 · 11 − 1 = **21 Aufrufe** und 11 − 1 = **10 Mischvorgänge**.

</details>

**5. Kleinstes und größtes.** Ein Teil mit 5 Werten und ein Teil mit 4 Werten werden gemischt. Wie viele Vergleiche sind es mindestens und höchstens? [Zur Kontrolle mit dem letzten Mischen](?mode=schritt&inp=eigene&ew=5+6+7+8+9+1+2+3+4&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Mindestens **4** (der kleinere Teil ist zuerst leer), höchstens **8** (9 − 1). In der verlinkten Liste braucht das letzte Mischen genau 4.

</details>

**6. Ebenen.** Auf wie vielen Ebenen wird bei 1024 Werten gemischt? [Mit 16 Werten ausprobieren](?mode=aufwand&ak=random&an=16&as=1&_hide=1)

<details>
<summary>Lösung</summary>

1024 = 2¹⁰. Man kann 10-mal halbieren, also wird auf **10 Ebenen** gemischt.

</details>

**Erhöhtes Niveau**

**7. Alles von Hand.** Wie viele Vergleiche braucht Merge Sort für 4, 7, 2, 6, 1? [Zur Kontrolle](?mode=schritt&inp=eigene&ew=4+7+2+6+1&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Linker Teil 4, 7, 2: 2 Vergleiche. Rechter Teil 6, 1: 1 Vergleich. Letztes Mischen von 2, 4, 7 mit 1, 6: 4 Vergleiche. Zusammen **7**.

</details>

**8. Nummern.** Welche Nummer hat bei 8 Werten der Aufruf `merge_sort(f, 4, 5)`, und welche Aufrufe warten auf ihn? Tippe danach zur Kontrolle seinen Kasten an. [Zur Kontrolle](?mode=baum&tn=8&ts=1&tv=vor&tk=1&_hide=1)

<details>
<summary>Lösung</summary>

Er hat die Nummer **10**. Es warten die Aufrufe **1** (0–7) und **9** (4–7). Die linke Hälfte mit den Aufrufen 2 bis 8 ist schon fertig.

</details>

**9. Schon sortiert.** Wie viele Vergleiche braucht Merge Sort bei 16 schon sortierten Werten, und wie viele wären es höchstens? [Zur Kontrolle](?mode=aufwand&ak=sorted&an=16&_hide=1)

<details>
<summary>Lösung</summary>

Pro Ebene braucht jedes Mischen so viele Vergleiche wie die halbe Länge: 4 · 8 = **32**. Höchstens wären es 15 + 14 + 12 + 8 = **49**.

</details>

**10. Doppelt so viele.** Bei 1000 Werten sind es höchstens 8977 Vergleiche. Wie viele sind es ungefähr bei 2000? [Zur Kontrolle mit den Kurven](?mode=aufwand&ak=random&an=32&as=1&_hide=1)

<details>
<summary>Lösung</summary>

Etwas mehr als doppelt so viele: Jede Ebene ist doppelt so breit, und es kommt eine Ebene dazu. Es sind höchstens **19 953**. Bei Selection Sort wäre es etwa das Vierfache.

</details>

**11. Gleiche Werte.** Im Programm steht `f[i] < f[k]`. Was wird aus 2a, 1, 2b? [Zum Programm](?mode=fehler&fb=gleich&_hide=1)

<details>
<summary>Lösung</summary>

Es wird **1, 2b, 2a**. Die Zahlen sind sortiert, aber die beiden Zweien haben die Plätze getauscht. Mit `<=` bliebe 2a vorn.

</details>

**12. Reparieren.** Die Funktion soll aufsteigend sortieren, hat aber Fehler. Finde und repariere sie. [Zur Aufgabe](?mode=ueben&qn=10&_hide=1)

<details>
<summary>Lösung</summary>

Der zweite Aufruf muss bei `mid + 1` beginnen, nicht bei `hi`. Zurückgeschrieben wird nach `f[lo + t]`, nicht nach `f[t]`. Der Vergleich `<=` war richtig.

</details>

## Unplugged: Mischen als Gruppe

Acht Personen ziehen je eine Zahlenkarte und stellen sich in eine Reihe. Teilt die Reihe in der Mitte, dann noch einmal, bis jede Person allein steht. Nun mischen immer zwei Nachbargruppen: Nur die beiden vorderen zeigen ihre Karte, die kleinere geht in die neue Reihe. Eine Person zählt die Vergleiche.

Wiederholt das Spiel mit einer schon sortierten Reihe. Vergleicht die Zahlen.

## Grenzen des Modells

- Die Simulation sortiert nur ganze Zahlen. Eigene Zahlen sind höchstens 12, beim „Aufwand“ höchstens 32 Werte, im Baum höchstens 16.
- Gezählt werden Vergleiche, keine Zeiten. Das Kopieren nach `c` und zurück kostet in Wirklichkeit auch Zeit.
- Echte Bibliotheken wechseln bei kurzen Teilen oft zu Insertion Sort und nutzen schon sortierte Abschnitte aus. Das wird hier nicht gezeigt.
- Es gibt auch eine Variante ohne Rekursion, die von unten her immer längere Stücke mischt. Sie wird hier nicht gezeigt.
- Die Lehrsprache ähnelt Python, ist aber nur ein kleiner Teil davon.

## Für Lehrkräfte

**Einsatz:** Gedacht für Klasse 11 bis 13. Kartenspiel und Mischen eignen sich zum Einstieg. Baum der Aufrufe, Aufwand und Fehlersuche eignen sich zur Vertiefung.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Anwenden von Teile und herrsche, das Verfolgen rekursiver Aufrufe, das Begründen des Aufwands, das Vergleichen von Verfahren und das Testen von Programmen.

**Verlauf:** Kartenspiel, dann „Selbst mischen“ (Aufgabe 1). Danach Programm und Mitte (2, 3). Dann der Baum (4, 8) und der Aufwand (5, 6, 9, 10). Zum Schluss Stabilität und Fehler (11, 12).

**Differenzierung:** Gruppen mit wenig Vorwissen arbeiten mit Karten und der Ansicht „Selbst mischen“. Schnelle Gruppen begründen, warum jede Ebene weniger als n Vergleiche braucht.

**Merksatz:** Merge Sort halbiert, sortiert die Hälften und mischt sie. Etwa log₂ n Ebenen mit je höchstens n Vergleichen.
