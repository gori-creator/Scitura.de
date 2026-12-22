---
description: "Bubble Sort verstehen: Nachbarn tauschen, Durchläufe, vorzeitiger Abbruch, Vergleiche und Fehlstände, Stabilität, typische Programmfehler, Aufgaben."
---

## Blasen im Glas

Schau in ein Glas Sprudel. Die großen Blasen steigen schnell nach oben. Kleine Bläschen sind langsamer.

**Bubble Sort** macht etwas Ähnliches mit Zahlen. Stell dir vor, fünf Personen stehen in einer Reihe. Jede hält eine Zahl. Du gehst von links nach rechts und schaust immer nur **zwei Nachbarn** an. Steht die größere Zahl links, tauschen die beiden die Plätze. So wandert die größte Zahl bis nach rechts. Sie steigt auf wie eine Blase. Daher kommt der Name.

[Selbst tauschen: Entscheide bei jedem Paar](?mode=selbst&hn=5&hs=1)

## Die Regel

1. Vergleiche die ersten beiden Werte. Ist der linke **größer** als der rechte, tausche sie.
2. Gehe einen Platz weiter und vergleiche wieder zwei Nachbarn.
3. Am Ende der Liste ist ein **Durchlauf** fertig. Der größte Wert steht hinten.
4. Beginne wieder links. Den Wert hinten musst du nicht mehr ansehen.
5. Wiederhole das, bis nur noch ein Wert übrig ist.

Ein Computer sieht die Liste nicht „auf einen Blick“. Er vergleicht immer nur zwei Werte. Aus vielen kleinen Schritten entsteht die sortierte Liste.

## Das Programm

Die Zahlen stehen in einer Liste (auch **Feld**, **Reihung** oder **Array**). Der Index zählt **ab 0**: `f[0]` ist der erste Wert. Manche Schulbücher und Struktogramme zählen ab 1.

```
def bubble_sort(f):
    n = len(f)
    for i in range(n - 1):
        for j in range(n - 1 - i):
            if f[j] > f[j + 1]:
                f[j], f[j + 1] = f[j + 1], f[j]
```

- Die **äußere Schleife** (`i`) zählt die Durchläufe. Es sind n − 1.
- Die **innere Schleife** (`j`) geht über die Nachbarpaare. Sie wird jedes Mal um einen Schritt kürzer.
- Die letzte Zeile **tauscht** beide Werte zugleich.

[Das Programm ab dem Start Schritt für Schritt](?mode=schritt&inp=eigene&ew=4+2+5+1+3&ab=0&st=0) · [Der erste Tausch](?mode=schritt&inp=eigene&ew=4+2+5+1+3&ab=0&st=3)

## Ein Beispiel von Hand

Die Liste ist 4, 2, 5, 1, 3.

**Durchlauf 1** im Einzelnen:

| Paar | Vergleich | Aktion | Liste danach |
|---|---|---|---|
| 4 und 2 | 4 > 2 | tauschen | 2, 4, 5, 1, 3 |
| 4 und 5 | 4 > 5 ist falsch | stehen lassen | 2, 4, 5, 1, 3 |
| 5 und 1 | 5 > 1 | tauschen | 2, 4, 1, 5, 3 |
| 5 und 3 | 5 > 3 | tauschen | 2, 4, 1, 3, 5 |

Die 5 steht jetzt hinten. Sie bleibt dort.

**Alle Durchläufe:**

| Stand | Liste | Vergleiche | Tausche |
|---|---|---|---|
| Eingabe | 4, 2, 5, 1, 3 | – | – |
| nach Durchlauf 1 | 2, 4, 1, 3, 5 | 4 | 3 |
| nach Durchlauf 2 | 2, 1, 3, 4, 5 | 3 | 2 |
| nach Durchlauf 3 | 1, 2, 3, 4, 5 | 2 | 1 |
| nach Durchlauf 4 | 1, 2, 3, 4, 5 | 1 | 0 |

Zusammen sind das 10 Vergleiche und 6 Tausche.

[Alle Durchläufe dieser Liste ansehen](?mode=lauf&inp=eigene&ew=4+2+5+1+3&ab=0)

## Durchläufe: schnell nach hinten, langsam nach vorn

Nach dem **ersten** Durchlauf steht der größte Wert sicher richtig. Nach dem zweiten auch der zweitgrößte. Nach i Durchläufen stehen die **i größten Werte** hinten am richtigen Platz. Darum wird der Bereich immer kürzer.

Große und kleine Werte bewegen sich verschieden schnell:

- Ein **großer** Wert gewinnt Vergleich um Vergleich. Er kann in einem Durchlauf viele Plätze nach hinten wandern.
- Ein **kleiner** Wert rückt in einem Durchlauf **höchstens einen Platz** nach vorn. Danach läuft der Vergleich rechts an ihm vorbei.

Manche nennen die großen Werte „Hasen“ und die kleinen „Schildkröten“.

[Der Weg des größten Werts](?mode=lauf&inp=eigene&ew=9+4+7+2+8+5+3+1&ab=0&fo=0) · [Der Weg des kleinsten Werts](?mode=lauf&inp=eigene&ew=2+3+4+5+6+7+8+1&ab=0&fo=7)

In der zweiten Liste steht die 1 ganz hinten. Sie braucht 7 Plätze nach vorn, also 7 Durchläufe.

**Wie viele Durchläufe sind nötig?** Ohne Abbruch sind es immer n − 1. Wirklich gebraucht wird oft weniger. Entscheidend ist der Wert, der am weitesten nach vorn muss.

## Der vorzeitige Abbruch

Wird in einem ganzen Durchlauf **nichts getauscht**, ist die Liste sortiert. Dann kann das Programm aufhören. Ein **Merker** namens `swapped` merkt sich, ob getauscht wurde:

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

- Vor jedem Durchlauf steht der Merker auf `False`.
- Nach jedem Tausch steht er auf `True`.
- Bleibt er `False`, verlässt `break` die äußere Schleife.

Der letzte Durchlauf **prüft** nur. Er tauscht nichts, muss aber trotzdem laufen. Die Zahl der Durchläufe mit Abbruch ist: größte Zahl von Plätzen, die ein Wert nach vorn muss, **plus 1**, höchstens aber n − 1.

[Schon sortiert, mit Abbruch](?mode=schritt&inp=sorted&n=6&ab=1&st=0) · [Fast sortiert: Was spart der Abbruch?](?mode=aufwand&ak=nearly&an=10&as=1&ab=1) · [Umgekehrt: Der Abbruch hilft nicht](?mode=aufwand&ak=reversed&an=10&ab=1)

Bei der fast sortierten Liste mit 10 Werten sind es 17 Vergleiche statt 45. Bei der umgekehrten Liste bleiben es 45.

## Wie viel Arbeit ist das?

Gezählt werden **Vergleiche** und **Tausche**, keine Sekunden.

### Vergleiche

Ohne Abbruch macht der erste Durchlauf n − 1 Vergleiche, der zweite n − 2, der letzte 1:

$$ (n-1) + (n-2) + \dots + 1 = \frac{n(n-1)}{2} $$

| n | 5 | 10 | 20 | 100 | 1000 |
|---|---|---|---|---|---|
| Vergleiche | 10 | 45 | 190 | 4950 | 499 500 |

Verdoppelst du n, wächst die Zahl auf ungefähr das **Vierfache**. Das heißt **quadratisches Wachstum**. Man schreibt auch O(n²). Das ist eine obere Schranke für das Wachstum, keine genaue Schrittzahl.

### Tausche und Fehlstände

Ein **Fehlstand** ist ein Paar, das falsch herum steht: Der linke Wert ist größer. Es muss nicht benachbart sein. In 4, 2, 5, 1, 3 gibt es die Paare 4–2, 4–1, 4–3, 2–1, 5–1 und 5–3. Das sind 6 Fehlstände.

Jeder Tausch von Nachbarn beseitigt **genau einen** Fehlstand. Darum gilt:

**Zahl der Tausche = Zahl der Fehlstände.**

### Bester und schlechtester Fall

| Eingabe | Vergleiche ohne Abbruch | Vergleiche mit Abbruch | Tausche |
|---|---|---|---|
| schon sortiert (bester Fall) | n(n−1)/2 | n − 1 | 0 |
| umgekehrt sortiert (schlechtester Fall) | n(n−1)/2 | n(n−1)/2 | n(n−1)/2 |

[Sortierte Liste ohne Abbruch](?mode=aufwand&ak=sorted&an=10&ab=0) · [Dieselbe mit Abbruch](?mode=aufwand&ak=sorted&an=10&ab=1)

Bei 10 sortierten Werten sind es 45 Vergleiche ohne und 9 mit Abbruch.

## Stabil und sparsam

Ein Verfahren ist **stabil**, wenn gleiche Werte ihre Reihenfolge behalten. Bubble Sort ist stabil, weil nur bei `>` getauscht wird. Gleiche Nachbarn bleiben stehen. Das ist wichtig, wenn du zum Beispiel eine nach Namen sortierte Liste zusätzlich nach Noten sortierst: Bei gleicher Note bleibt die Reihenfolge der Namen erhalten.

Bubble Sort braucht **keinen zweiten Platz für die Liste**. Es sortiert in der Liste selbst. Dazu kommen nur ein paar Variablen wie `i`, `j` und `swapped`.

[Gleiche Werte: Die Buchstaben zeigen die Reihenfolge](?mode=schritt&inp=duplicates&n=7&sd=7&ab=0&vs=cards&st=999)

## Typische Programmfehler

Sechs Fehler kommen oft vor. Überlege vorher, was passiert, und prüfe dann.

1. **Tauschen mit zwei Zuweisungen:** `f[j] = f[j + 1]` und dann `f[j + 1] = f[j]`. [Fehler 1](?mode=fehler&fb=tausch)
2. **Schleife bis `n - i`:** eine Stelle zu weit. [Fehler 2](?mode=fehler&fb=grenze)
3. **Schleife bis `n - 2 - i`:** eine Stelle zu kurz. [Fehler 3](?mode=fehler&fb=kurz)
4. **Vergleich mit `<`** statt `>`. [Fehler 4](?mode=fehler&fb=zeichen)
5. **Vergleich mit `>=`** statt `>`. [Fehler 5](?mode=fehler&fb=gleich)
6. **Der Merker an der falschen Stelle:** `swapped = False` steht vor der äußeren Schleife. [Fehler 6](?mode=fehler&fb=merker)

<details>
<summary>Was passiert jeweils?</summary>

1. Die erste Zeile überschreibt `f[j]`. Der alte Wert ist weg, ein Wert steht doppelt da. Richtig ist `f[j], f[j + 1] = f[j + 1], f[j]` oder ein Hilfswert.
2. Der Zugriff `f[j + 1]` geht hinter das Ende. Es gibt eine Fehlermeldung.
3. Der letzte Wert wird nie verglichen. Er bleibt, wo er ist.
4. Es wird absteigend sortiert.
5. Gleiche Werte tauschen die Plätze. Das Verfahren ist nicht mehr stabil.
6. Nach dem ersten Tausch bleibt der Merker `True`. Der Abbruch wirkt nicht mehr, es werden zu viele Vergleiche gemacht.

</details>

Tückisch ist: Viele Fehler zeigen sich erst bei bestimmten Eingaben. Teste dein Programm darum mit mehreren Listen, auch mit gleichen Werten.

## Wofür benutzt man Bubble Sort?

Bubble Sort ist vor allem ein **Lernverfahren**. Es ist kurz, leicht zu verstehen und gut zum Üben von Schleifen.

Für große Datenmengen ist es zu langsam. Für 1000 Werte braucht es rund eine halbe Million Vergleiche. Fertige Sortierfunktionen in Programmiersprachen benutzen viel schnellere Verfahren. Bei einer sehr kleinen oder fast sortierten Liste stört das kaum. Aber auch dort ist **Insertion Sort** meist die bessere Wahl.

Andere Verfahren heißen [Selection Sort](../selection-sort/), [Insertion Sort](../insertion-sort/), [Merge Sort](../merge-sort/) und [Quicksort](../quicksort/). Bubble Sort, Selection Sort und Insertion Sort vergleichst du in der Simulation [Sortierverfahren im Vergleich](../sortieren/).

## So benutzt du die Simulation

Wähle oben bei **Ansicht** eines von sechs Themen:

- **Selbst tauschen:** Entscheide bei jedem Paar „Tauschen“ oder „Stehen lassen“. Fehlgriffe werden gezählt. [Ausprobieren](?mode=selbst&hn=5&hs=1)
- **Schritt für Schritt:** Balken oder Karten, Programmzeile, Variablen und Zähler. Eigene Zahlen sind möglich. [Ausprobieren](?mode=schritt&inp=reversed&n=5&ab=0&st=0)
- **Durchläufe:** Die Liste nach jedem Durchlauf. Tippe oben einen Wert an und verfolge seinen Weg. [Ausprobieren](?mode=lauf&inp=random&n=7&sd=1&ab=1)
- **Aufwand und Abbruch:** Jedes Feld der Treppe ist ein Vergleich. Die Kurven zeigen die Zahlen über n. [Ausprobieren](?mode=aufwand&ak=random&an=10&as=1&ab=1)
- **Fehler finden:** Lies das Programm, sag das Ergebnis voraus und tippe es an. [Ausprobieren](?mode=fehler&fb=tausch)
- **Üben:** 10 Aufgabenarten auf zwei Niveaus, eine davon zum Reparieren. [Ausprobieren](?mode=ueben&qn=1)

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Ein Durchlauf reicht.“ | Nach dem ersten steht nur der größte Wert sicher richtig. | [Durchläufe](?mode=lauf&inp=eigene&ew=9+4+7+2+8+5+3+1&ab=0) |
| „Kleine Werte kommen so schnell nach vorn wie große nach hinten.“ | Ein kleiner Wert rückt je Durchlauf höchstens einen Platz vor. | [Die kleine 1](?mode=lauf&inp=eigene&ew=2+3+4+5+6+7+8+1&ab=0&fo=7) |
| „Bei sortierten Daten ist Bubble Sort immer sofort fertig.“ | Ohne Abbruch bleiben es n(n−1)/2 Vergleiche. Mit Abbruch braucht es noch einen Durchlauf zum Prüfen. | [Sortiert, ohne Abbruch](?mode=aufwand&ak=sorted&an=10&ab=0) |
| „Zum Tauschen genügen zwei einfache Zuweisungen.“ | Ein Wert geht verloren. | [Fehler beim Tauschen](?mode=fehler&fb=tausch) |
| „`>` oder `>=` ist egal.“ | Mit `>=` tauschen gleiche Werte die Plätze. | [Der Vergleich mit >=](?mode=fehler&fb=gleich) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Ein Durchlauf.** Wie sieht die Liste 6, 3, 8, 2, 5 nach dem ersten Durchlauf aus? Wie viele Tausche gab es dabei? [Zur Kontrolle](?mode=lauf&inp=eigene&ew=6+3+8+2+5&ab=0&_hide=1)

<details>
<summary>Lösung</summary>

3, 6, 2, 5, 8. Es gab **3 Tausche** (6 mit 3, 8 mit 2, 8 mit 5).

</details>

**2. Vergleiche zählen.** Wie viele Vergleiche macht Bubble Sort ohne Abbruch bei 8 Werten? [Zur Kontrolle](?mode=aufwand&ak=random&an=8&as=1&ab=0&_hide=1)

<details>
<summary>Lösung</summary>

7 + 6 + 5 + 4 + 3 + 2 + 1 = 8 · 7 / 2 = **28**.

</details>

**3. Schon sortiert.** Eine sortierte Liste hat 9 Werte. Wie viele Vergleiche sind es ohne und mit Abbruch? [Zur Kontrolle](?mode=aufwand&ak=sorted&an=9&ab=1&_hide=1)

<details>
<summary>Lösung</summary>

Ohne Abbruch **36** (9 · 8 / 2). Mit Abbruch **8**: Ein Durchlauf tauscht nichts, dann ist Schluss.

</details>

**4. Selbst tauschen.** Sortiere die Karten in der Ansicht von Hand. Zähle vorher: Wie viele Tausche wirst du brauchen? [Zur Aufgabe](?mode=selbst&hn=5&hs=4&_hide=1)

<details>
<summary>Lösung</summary>

Die Liste ist 4, 9, 14, 18, 5. Die 5 muss an drei größeren Werten vorbei: **3 Tausche**. Dabei sind es 10 Vergleiche, weil die 5 je Durchlauf nur einen Platz vorrückt.

</details>

**5. Gleiche Werte.** Die Liste ist 3a, 1, 3b, 2. Die Buchstaben merken die Herkunft. Wie sieht sie sortiert aus? [Gleiche Werte in der Simulation](?mode=schritt&inp=duplicates&n=7&sd=7&ab=0&vs=cards&st=0)

<details>
<summary>Lösung</summary>

1, 2, 3a, 3b. Die 3a bleibt vor der 3b: Bubble Sort ist stabil.

</details>

**6. Sag zuerst voraus.** Wie viele Durchläufe braucht Bubble Sort mit Abbruch für 2, 3, 1, 4, 5, 6, 7, 8? Und wie viele Vergleiche? [Zur Kontrolle](?mode=lauf&inp=eigene&ew=2+3+1+4+5+6+7+8&ab=1&_hide=1)

<details>
<summary>Lösung</summary>

**3 Durchläufe.** Die 1 muss zwei Plätze nach vorn, dazu kommt ein Durchlauf zum Prüfen. Vergleiche: 7 + 6 + 5 = **18**, statt 28 ohne Abbruch.

</details>

**Erhöhtes Niveau**

**7. Fehlstände.** Bestimme die Fehlstände von 5, 2, 8, 6, 1, 9, 3. Sage damit die Zahl der Tausche voraus. [Zur Kontrolle](?mode=schritt&inp=eigene&ew=5+2+8+6+1+9+3&ab=0&st=999&_hide=1)

<details>
<summary>Lösung</summary>

5 hat rechts drei kleinere Werte (2, 1, 3), 2 einen (1), 8 drei (6, 1, 3), 6 zwei (1, 3), 1 keinen, 9 einen (3). Zusammen 3 + 1 + 3 + 2 + 0 + 1 = **10 Fehlstände**, also **10 Tausche**.

</details>

**8. Durchläufe ohne Probieren.** Wie viele Durchläufe mit Abbruch braucht 7, 2, 9, 4, 1, 5? Begründe, ohne zu sortieren. [Zur Kontrolle](?mode=lauf&inp=eigene&ew=7+2+9+4+1+5&ab=1&_hide=1)

<details>
<summary>Lösung</summary>

Die 1 hat links vier größere Werte, sie muss vier Plätze nach vorn. Kein Wert muss weiter. Also 4 + 1 = **5 Durchläufe**.

</details>

**9. Verdopplung.** Wie viele Vergleiche macht Bubble Sort ohne Abbruch bei 8, bei 16 und bei 32 Werten? [Zur Kontrolle für 16](?mode=aufwand&ak=reversed&an=16&ab=0&_hide=1)

<details>
<summary>Lösung</summary>

**28**, **120** und **496**. Verdoppelt man n, wächst die Zahl auf etwa das Vierfache.

</details>

**10. Schleife zu kurz.** Was gibt das Programm mit `range(n - 2 - i)` für 4, 3, 2, 1 aus? [Zur Kontrolle](?mode=fehler&fb=kurz&_hide=1)

<details>
<summary>Lösung</summary>

**2, 3, 4, 1.** Der letzte Platz wird nie verglichen. Die 1 bleibt hinten.

</details>

**11. Abbruch ohne Wirkung.** Gib eine Liste mit 8 Werten an, die **nicht** umgekehrt sortiert ist und bei der der Abbruch nichts spart. [Trage deine Liste ein und prüfe](?mode=lauf&inp=eigene&ew=8+7+6+5+4+3+2+1&ab=1&_hide=1)

<details>
<summary>Lösung</summary>

Zum Beispiel 3, 4, 5, 6, 7, 8, 2, 1 oder 2, 3, 4, 5, 6, 7, 8, 1. Steht der kleinste Wert ganz hinten, muss er 7 Plätze nach vorn. Darum wird erst im letzten Durchlauf alles sortiert: 28 Vergleiche.

</details>

**12. Reparieren.** Die Funktion soll aufsteigend sortieren, hat aber einen Fehler. Finde und repariere ihn. [Zur Aufgabe](?mode=ueben&qn=20&_hide=1)

<details>
<summary>Lösung</summary>

Getauscht wird bei `f[j] > f[j + 1]`, nicht bei `<`. Die innere Schleife läuft bis `n - 1 - i`, und beide Werte werden zugleich getauscht.

</details>

## Unplugged: Die Menschen-Reihe

Sechs Personen stellen sich in eine Reihe. Jede hält eine Zahlenkarte. Eine Person ist der „Zeiger“. Sie geht von links nach rechts und fragt zwei Nachbarn nach ihren Zahlen. Falsch herum? Dann tauschen die beiden die Plätze. Eine zweite Person zählt Vergleiche und Tausche. Wer nach einem Durchlauf neu ganz rechts steht, ist fertig und setzt sich. Ein Durchlauf ohne Tausch beendet das Spiel.

Probiert danach eine Reihe, in der die kleinste Zahl ganz hinten steht. So sieht man die „Schildkröte“.

## Grenzen des Modells

- Die Simulation sortiert nur ganze Zahlen, höchstens 12 Stück (in der Ansicht „Aufwand“ bis 16). Echte Daten sind viel größer.
- Gezählt werden Vergleiche und Tausche, keine Zeiten. Echte Zeiten hängen vom Gerät ab.
- Ein Vergleich zählt als ein Schritt, egal wie groß die Zahlen sind.
- Die Lehrsprache ähnelt Python, ist aber nur ein kleiner Teil davon.
- Es gibt weitere Varianten, zum Beispiel die Stelle des letzten Tauschs zu merken. Sie werden hier nicht gezeigt.

## Für Lehrkräfte

**Einsatz:** Gedacht für Klasse 8 bis 13. Selbst tauschen, Durchläufe und das Programm eignen sich zum Einstieg. Fehlstände, Aufwand, Stabilität und Fehlersuche eignen sich zur Vertiefung.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Ausführen und Verfolgen von Algorithmen, das Vergleichen nach Aufwand, das Testen von Programmen und das Begründen mit Formeln.

**Verlauf:** Menschen-Reihe, dann „Selbst tauschen“ (Aufgabe 4). Danach Programm und Durchläufe (1, 6, 8). Dann Aufwand (2, 3, 9, 11). Zum Schluss Fehler finden und reparieren (10, 12).

**Differenzierung:** Gruppen mit wenig Vorwissen arbeiten mit Karten und der Ansicht „Selbst tauschen“. Schnelle Gruppen begründen „Tausche = Fehlstände“ und die Zahl der Durchläufe.

**Merksatz:** Bubble Sort vergleicht Nachbarn und tauscht sie, wenn der linke größer ist. Nach jedem Durchlauf steht hinten ein Wert mehr richtig.
