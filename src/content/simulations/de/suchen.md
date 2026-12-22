---
description: "Linear Search und Binary Search: Zahlen raten, Karten aufdecken, beide Verfahren Schritt für Schritt mit Programm, Vergleiche zählen und messen, lohnt sich Sortieren, Übungsaufgaben."
---

## Worum geht es?

Du suchst ein Wort im Wörterbuch, einen Namen in einer Liste oder einen Schlüssel am Schlüsselbund. Immer geht es um **Suchen**: Ist etwas da, und wenn ja, wo?

Ein gutes Bild dafür ist das **Zahlenraten**. Jemand denkt sich eine Zahl von 1 bis 100. Du tippst, und du hörst: „zu klein“, „zu groß“ oder „richtig“. Rätst du 1, 2, 3 und so weiter, brauchst du im schlimmsten Fall 100 Tipps. Tippst du immer die **Mitte**, reichen höchstens 7. Jeder Tipp streicht etwa die Hälfte der Zahlen. Das ist die Strategie **Halbieren**.

Ein Computer sucht in einem **Feld** (auch **Reihung** oder **Array** genannt). Jeder Platz hat einen Index. In der Lehrsprache dieser Seite zählt er **ab 0**: `f[0]` ist das erste Element. Manche Schulbücher zählen ab 1. Gesucht wird der Wert `x`. Das Ergebnis ist sein Platz oder **−1**, wenn er fehlt.

## Linear Search

**Linear Search** (auf Deutsch lineare Suche) sieht ein Element nach dem anderen an, von vorn nach hinten. Die Liste darf beliebig geordnet sein.

```
def linear_search(f, x):
    for i in range(len(f)):
        if f[i] == x:
            return i
    return -1
```

## Binary Search

**Binary Search** (auf Deutsch binäre Suche) sieht das Element in der **Mitte** an. Ist es zu klein, sucht man rechts weiter. Ist es zu groß, sucht man links weiter. `left` und `right` begrenzen den Bereich, in dem `x` noch liegen kann. Die Mitte ist `m = (left + right) // 2`, also abgerundet.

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

### Ein Beispiel von Hand

Die Liste ist f = [3, 5, 8, 12, 17, 21, 30] mit den Plätzen 0 bis 6.

| x | Nr. | left | right | m | f[m] | Folge |
|---|---|---|---|---|---|---|
| 21 | 1 | 0 | 6 | 3 | 12 | left = 4 |
| 21 | 2 | 4 | 6 | 5 | 21 | x = f[m] |
| 4 | 1 | 0 | 6 | 3 | 12 | right = 2 |
| 4 | 2 | 0 | 2 | 1 | 5 | right = 0 |
| 4 | 3 | 0 | 0 | 0 | 3 | left = 1 |

`left` wandert, wenn `f[m]` zu klein ist, `right`, wenn es zu groß ist. Für x = 21 braucht Binary Search 2 Vergleiche, Linear Search 6 (Ergebnis 5). Die 4 fehlt: Nach dem dritten Vergleich ist left = 1 größer als right = 0. Der Bereich ist leer, das Ergebnis ist −1. Binary Search braucht 3 Vergleiche, Linear Search alle 7.

### Warum muss die Liste sortiert sein?

Binary Search wirft eine ganze Hälfte weg, ohne sie anzusehen. Das darf sie nur, wenn links alle Werte kleiner und rechts alle größer sind. In einer unsortierten Liste kann `x` in der verworfenen Hälfte liegen. Dann liefert das Programm −1, obwohl `x` da ist, und es meldet keinen Fehler.

## Was wird gezählt?

Gezählt wird **ein Vergleich je angesehenem Element**: `x` wird mit `f[i]` oder `f[m]` verglichen, und heraus kommt „gleich“, „kleiner“ oder „größer“. Im Programm von Binary Search stehen dafür zwei Abfragen (`==` und `<`). Sie zählen zusammen als **ein** Vergleich. Gezählt werden Vergleiche, **keine Zeit**.

## Wie wächst der Aufwand?

| n | Linear Search höchstens | Binary Search höchstens |
|---|---|---|
| 7 | 7 | 3 |
| 15 | 15 | 4 |
| 100 | 100 | 7 |
| 1000 | 1000 | 10 |
| 1 000 000 | 1 000 000 | 20 |

**Wie oft kann man halbieren?** Nach jedem Vergleich bleibt höchstens die Hälfte übrig (abgerundet). Bei 100 Elementen sind das nacheinander 50, 25, 12, 6, 3, 1, 0. Das sind 7 Vergleiche. Als Formel:

$$ \text{Höchstzahl} = \lfloor \log_2 n \rfloor + 1 $$

Hier ist $\log_2 n$ die Hochzahl, mit der man 2 potenzieren muss, um n zu erhalten. Die Klammern $\lfloor\ \rfloor$ heißen abrunden.

Wird n **doppelt so groß**, braucht Linear Search höchstens doppelt so viele Vergleiche, Binary Search nur **einen mehr**. In der O-Notation heißt das: Linear Search ist in $O(n)$, Binary Search in $O(\log n)$. O gibt eine **obere Schranke für das Wachstum** an, keine genaue Zahl von Schritten.

**Im Mittel:** Kommt `x` vor und wird jeder Platz gleich oft gesucht, braucht Linear Search im Mittel $(n+1)/2$ Vergleiche. Bei n = 7 sind das 4. Binary Search braucht bei n = 7 im Mittel 17/7, also etwa 2,43. Trotzdem gewinnt Binary Search nicht immer: Steht `x` auf Platz 0, braucht Linear Search nur 1 Vergleich.

## Lohnt sich Sortieren?

Sortieren kostet zuerst Arbeit, danach ist jede Suche billig. Bei n = 1000 braucht Merge Sort höchstens 8977 Vergleiche. Danach kostet jede Suche höchstens 10. Ohne Sortieren sind es im Mittel 500,5.

Bei 18 Suchen sind es zusammen 9157 statt 9009, bei 19 Suchen 9167 statt 9509,5. **Ab 19 Suchen** lohnt sich das Sortieren. Mit Selection Sort (499 500 Vergleiche) erst ab 1019 Suchen.

## Modellgrenzen

- Alle Werte in der Liste sind verschieden. Bei gleichen Werten liefert Binary Search irgendeinen passenden Platz.
- Neue Daten in eine sortierte Liste einzuordnen kostet ebenfalls Schritte. Das wird nicht gezählt.
- Bei „Lohnt sich Sortieren?“ rechnet die Simulation ohne Sortieren mit dem Mittelwert (wenn `x` vorkommt), mit Sortieren je Suche mit der Höchstzahl.

## So benutzt du die Simulation

- **Zahlen raten:** Du errätst die Zahl, oder der Computer errät deine. Der farbige Bereich zeigt, was noch möglich ist.
- **Karten aufdecken:** Verdeckte Karten mit Zahlen oder Tiernamen, sortiert oder gemischt. Decke möglichst wenige auf.
- **Schritt für Schritt:** Mit „Vor“ und „Zurück“ siehst du Programmzeile, `left`, `m`, `right` und die Zahl der Vergleiche. Tippe ein Element an, um danach zu suchen.
- **Vergleiche messen:** Diagramm über n oder für jeden Platz einer kurzen Liste.
- **Lohnt sich Sortieren?:** Vergleiche insgesamt, abhängig von der Zahl der Suchen.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Ausprobieren

- [Zahlen raten von 1 bis 100](?mode=raten&rw=du&rn=100&sd=6): Schaffst du es in höchstens 7 Tipps?
- [Der Computer rät bis 1000](?mode=raten&rw=comp&rn=1000): Antworte ehrlich. Er braucht nie mehr als 10 Tipps.
- [Tiernamen von A bis Z](?mode=karten&cn=15&so=1&da=tiere&hl=1&zf=0&sd=3): Schlage „in der Mitte“ auf, wie im Wörterbuch.
- [Gemischte Zahlenkarten](?mode=karten&cn=15&so=0&da=zahlen&sd=1): Hilft die Mitte hier?
- [Ist die Zahl dabei?](?mode=karten&cn=15&so=1&da=zahlen&hl=0&zf=1&sd=2): Wann bist du sicher, dass sie fehlt?
- [x steht ganz vorn](?mode=schritt&alg=binary&so=1&n=15&tp=0&ms=0&sd=1): Vergleiche mit [Linear Search](?mode=schritt&alg=linear&so=1&n=15&tp=0&ms=0&sd=1).
- [Vergleiche bis n = 100](?mode=messen&cv=n&mx=100&nk=64): Verdopple n.
- [Eine Million Elemente](?mode=messen&cv=n&mx=1000000&nk=500000&yz=1): Die y-Achse zeigt nur Binary Search vergrößert.
- [Vergleiche je Platz](?mode=messen&cv=platz&n=15): An welchen Plätzen gewinnt Linear Search?
- [Lohnt sich Sortieren?](?mode=lohnt&nl=1000&sv=merge&k=30): Verändere k und das Sortierverfahren.

## Aufgaben

Schätze immer zuerst. Plätze zählen ab 0.

**Grundniveau**

**1. Linear Search zählen.** Linear Search sucht in der [Liste mit 12 Zahlen](?mode=schritt&alg=linear&so=0&n=12&tp=7&ms=0&sd=2&_hide=1) den Wert auf Platz 7. Wie viele Vergleiche sind nötig?

<details>
<summary>Lösung</summary>

**8** Vergleiche: die Plätze 0 bis 7.

</details>

**2. Wo beginnt Binary Search?** Eine [sortierte Liste hat 15 Elemente](?mode=schritt&alg=binary&so=1&n=15&tp=10&ms=0&sd=1&_hide=1). Auf welchem Platz sieht das Programm zuerst nach? Welche Zahl steht dort?

<details>
<summary>Lösung</summary>

m = (0 + 14) // 2 = **7**. Dort steht **20**.

</details>

**3. Ein Tipp.** Du rätst eine [Zahl von 1 bis 100](?mode=raten&rw=du&rn=100&sd=6&_hide=1). Du tippst 40 und hörst „zu klein“. Welche Zahlen sind noch möglich?

<details>
<summary>Lösung</summary>

**41 bis 100**, also 60 Zahlen. Auch die 40 fällt weg.

</details>

**4. Welche Liste passt?** In welcher Liste findet Binary Search jedes Element zuverlässig: A = [2, 5, 9, 14], B = [3, 8, 6, 12] oder C = [17, 12, 9, 4]? [Ansehen: unsortiert](?mode=schritt&alg=binary&so=0&n=15&tp=4&ms=0&sd=1&_hide=1)

<details>
<summary>Lösung</summary>

Nur in **A**: Sie ist aufsteigend sortiert. B ist unsortiert. C ist absteigend sortiert, das Programm erwartet aber aufsteigend.

</details>

**5. Höchstzahl.** Wie viele Tipps braucht der Computer höchstens bei [Zahlen von 1 bis 1000](?mode=raten&rw=comp&rn=1000&_hide=1), wenn er immer die Mitte nimmt?

<details>
<summary>Lösung</summary>

Höchstens **10**: 500, 250, 125, 62, 31, 15, 7, 3, 1, 0 Zahlen bleiben übrig.

</details>

**Erhöhtes Niveau**

**6. Der Suchweg.** Binary Search sucht in der [Liste 3, 5, 7, 9, 12, 14, 17, 20, 23, 26, 29, 32, 35, 37, 39](?mode=schritt&alg=binary&so=1&n=15&tp=10&ms=0&sd=1&_hide=1) die 29. Welche Zahlen sieht das Programm an?

<details>
<summary>Lösung</summary>

**20, 32, 26, 29**, also 4 Vergleiche. Linear Search bräuchte 11.

</details>

**7. left und right.** In derselben Liste wird die [15 gesucht](?mode=schritt&alg=binary&so=1&n=15&tp=5&ms=1&sd=1&_hide=1), die fehlt. Gib `left` und `right` nach zwei Vergleichen an. Wie endet die Suche?

<details>
<summary>Lösung</summary>

Erst m = 7 (20 ist zu groß): right = 6. Dann m = 3 (9 ist zu klein): left = 4. Also **left = 4, right = 6**. Danach kommen 14 und 17, dann ist left = 6 und right = 5. Ergebnis −1 nach 4 Vergleichen.

</details>

**8. Falsches Ergebnis.** Binary Search sucht in der [unsortierten Liste 35, 14, 39, 12, 9, 26, 37, 20, 3, 32, 17, 7, 5, 29, 23](?mode=schritt&alg=binary&so=0&n=15&tp=4&ms=0&sd=1&_hide=1) die 9. Was passiert?

<details>
<summary>Lösung</summary>

Angesehen werden 20, 12, 14 und 35. Alle sind größer als 9, das Programm sucht immer links. Ergebnis **−1**, obwohl 9 auf Platz 4 steht. Linear Search fände sie nach 5 Vergleichen.

</details>

**9. Verdoppeln.** Bei 1000 Elementen sind es höchstens 10 Vergleiche. Wie viele sind es bei 2000 und bei 1 000 000? [Prüfen](?mode=messen&cv=n&mx=1000000&nk=1000&_hide=1)

<details>
<summary>Lösung</summary>

Bei 2000 **11** (eine Verdopplung mehr). Bei 1 000 000 **20**: 1000-mal so viele Daten kosten nur 10 Vergleiche mehr.

</details>

**10. Mittelwert.** Eine sortierte Liste hat 7 Elemente. Jeder Platz wird gleich oft gesucht. Wie viele Vergleiche braucht Linear Search und wie viele Binary Search im Mittel? [Diagramm](?mode=messen&cv=platz&n=7&_hide=1)

<details>
<summary>Lösung</summary>

Linear Search: (1 + 2 + … + 7) / 7 = **4**. Binary Search: 1 Platz braucht 1 Vergleich, 2 Plätze brauchen 2, 4 Plätze brauchen 3. Das Mittel ist (1·1 + 2·2 + 4·3) / 7 = **17/7 ≈ 2,43**.

</details>

**11. Lohnt es sich?** 1000 Elemente, Merge Sort höchstens 8977 Vergleiche. Zeige: Bei 18 Suchen lohnt sich das Sortieren noch nicht, bei 19 schon. [Prüfen](?mode=lohnt&nl=1000&sv=merge&k=19&_hide=1)

<details>
<summary>Lösung</summary>

k = 18: sortiert 8977 + 18 · 10 = 9157, unsortiert 18 · 500,5 = 9009. k = 19: sortiert 9167, unsortiert 9509,5. Also lohnt es sich **ab 19**.

</details>

**12. Fehler finden.** Jemand schreibt in [Binary Search](?mode=schritt&alg=binary&so=1&n=15&tp=10&ms=0&sd=1&_hide=1) `left = m` statt `left = m + 1`. Warum kann das Programm endlos laufen? Gib ein Beispiel an.

<details>
<summary>Lösung</summary>

Beispiel: f = [3, 5], x = 5. Es ist left = 0, right = 1, m = 0 und 3 < 5. Mit `left = m` bleibt left = 0. Nichts ändert sich, die Schleife endet nie. Richtig ist `left = m + 1`, denn `f[m]` ist schon geprüft.

</details>

## Ideen für den Unterricht

- **Unplugged, nummerierte Umschläge:** Sieben Umschläge mit Zahlen liegen verdeckt in einer Reihe. Eine Gruppe darf immer einen öffnen und zählt mit. Einmal sind die Zahlen sortiert, einmal gemischt. Vergleicht die Zählerstände.
- **Unplugged, Wörterbuch:** Ein Wort einmal Seite für Seite suchen, einmal durch Aufschlagen in der Mitte. Wie viele Aufschläge sind es?
- **Zahlenraten zu zweit:** Eine Person denkt sich eine Zahl von 1 bis 100, die andere rät. Erst frei, dann immer mit der Mitte.
- **Diskussion:** Wann ist Linear Search die bessere Wahl? (Unsortierte Daten, wenige Suchen, kurze Listen, Wert weit vorn.)

### Für Lehrkräfte: typische Fehlvorstellungen

| Fehlvorstellung | Was die Simulation zeigt |
|---|---|
| „Binary Search geht immer.“ | In der unsortierten Liste steht `x`, das Programm liefert trotzdem −1. |
| „Doppelt so viele Daten heißt doppelt so viele Vergleiche.“ | Bei Binary Search kommt nur einer dazu. |
| „Binary Search ist immer schneller.“ | `x` auf Platz 0: Linear Search braucht 1 Vergleich, Binary Search 4 (n = 15). |
| „Beim Zahlenraten hilft nur Glück.“ | Halbieren braucht bis 100 nie mehr als 7 Tipps. |
| „Erst sortieren lohnt sich immer (oder nie).“ | Die Ansicht „Lohnt sich Sortieren?“ zeigt den Schnittpunkt. |

**Einsatz:** Zahlenraten und Karten eignen sich als Einstieg ohne Vorwissen. „Schritt für Schritt“ passt zum Lesen von Programmen. „Vergleiche messen“ und „Lohnt sich Sortieren?“ führen zur Laufzeit von Algorithmen. Aufgaben 1 bis 5 sind Grundniveau, 6 bis 12 erhöhtes Niveau. Die Links tragen die Einstellungen in sich und lassen sich direkt verteilen.
