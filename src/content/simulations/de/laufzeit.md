---
description: "Laufzeit und O-Notation verstehen: Schritte zählen, Verdopplungstest, Wachstum vergleichen, bester und schlechtester Fall, obere Schranke, P und NP, Aufgaben."
---

## Wie oft klingt es?

n Personen stoßen an. Jede Person stößt mit jeder anderen genau einmal an. Wie oft klingt es?

Die erste Person stößt mit n − 1 anderen an. Die zweite hat mit der ersten schon angestoßen, also noch mit n − 2. So geht es weiter:

$$ (n-1) + (n-2) + \dots + 1 = \frac{n \cdot (n-1)}{2} $$

Bei 4 Personen sind es 6 Mal, bei 10 Personen 45 Mal, bei 100 Personen 4950 Mal. Zehnmal so viele Personen geben etwa **hundertmal** so viel Klingen.

Genau das fragt man bei Programmen: **Wie wächst die Arbeit, wenn die Eingabe größer wird?** Die Größe der Eingabe heißt meistens n. Das können n Zahlen in einer Liste sein oder n Personen.

[Jeder mit jedem: 8 Personen](?mode=zaehlen&zp=paare&zn=8)

## Schritte zählen statt Zeit stoppen

Eine Stoppuhr misst immer auch das Gerät: Ein neuer Rechner ist schneller als ein alter. Darum zählt man **Schritte**.

Du wählst eine Zeile im Programm und zählst, **wie oft sie ausgeführt wird**. In der Simulation ist diese Zeile mit `# zählt` markiert. Andere Zeilen zählen nicht. Dasselbe Programm mit derselben Eingabe macht immer dieselben Schritte.

Die Programme in der Simulation sind in einer Sprache geschrieben, die Python ähnelt. Hier ein Beispiel mit zwei Schleifen ineinander. Gezählt wird die Zeile `s = s + i * j`:

```
n = 8
s = 0
for i in range(n):
    for j in range(n):
        s = s + i * j  # zählt
print(s)
```

Für jedes `i` läuft die innere Schleife `j` einmal ganz durch. Das sind n mal n, also **n²** Ausführungen. Bei n = 8 sind es 64.

[Schleife in der Schleife](?mode=zaehlen&zp=doppelt&zn=8)

## Acht kleine Programme

Die folgende Tabelle zeigt die acht Programme. `log₂ n` ist der **Logarithmus zur Basis 2**: so oft, wie man n halbieren kann, bis 1 übrig ist. Die Zeichen ⌊ ⌋ bedeuten abrunden.

| Programm | gezählte Zeile(n) | Formel | n = 8 | n = 16 |
|---|---|---|---|---|
| Formel | `s = n * (n + 1) // 2` | 1 | 1 | 1 |
| eine Schleife | `s = s + i` | n | 8 | 16 |
| zwei Schleifen hintereinander | `s = s + i` und `s = s + i * i` | 2 · n | 16 | 32 |
| Schleife in der Schleife | `s = s + i * j` | n² | 64 | 256 |
| jeder mit jedem (Paare) | `s = s + 1` | n · (n − 1) / 2 | 28 | 120 |
| halbieren | `k = k // 2` | ⌊log₂ n⌋ | 3 | 4 |
| n-mal halbieren | `k = k // 2` | n · ⌊log₂ n⌋ | 24 | 64 |
| alle Auswahlen | `return 1` | 2ⁿ | 256 | 65 536 |

`//` ist die ganzzahlige Division: `13 // 2` ist 6.

Das letzte Programm zählt alle **Auswahlen** aus n Dingen. Jedes Ding ist dabei oder nicht. Mit jedem weiteren Ding verdoppelt sich die Zahl:

```
def wege(k):
    if k == 0:
        return 1  # zählt
    return wege(k - 1) + wege(k - 1)
print(wege(n))
```

Das ist [Rekursion](../../algorithmen-programmierung/rekursion/): Die Funktion ruft sich selbst auf. Die Simulation lässt hier nur n bis 8 zu. Den Wert für 16 rechnest du mit der Formel.

[Halbieren](?mode=zaehlen&zp=halb&zn=16) · [Alle Auswahlen](?mode=zaehlen&zp=auswahl&zk=6)

## Der Verdopplungstest

Du willst wissen, wie eine Laufzeit wächst? **Verdopple n** und schau, was aus der Schrittzahl wird.

| Wenn n sich verdoppelt, dann … | Wachstum | Beispiel von n = 8 zu n = 16 |
|---|---|---|
| bleibt die Schrittzahl gleich | konstant (1) | 1 → 1 |
| kommt genau 1 Schritt dazu | logarithmisch (log n) | 3 → 4 |
| verdoppelt sie sich | linear (n) | 8 → 16 |
| wird sie etwas mehr als doppelt so groß | fast linear (n · log n) | 24 → 64 |
| wird sie etwa viermal so groß | quadratisch (n²) | 28 → 120 |
| wird sie quadriert | exponentiell (2ⁿ) | 256 → 65 536 |

„Etwa“ und „etwas mehr“ gelten besonders gut für große n. Bei n = 8 ist 120 noch gut das Vierfache von 28, und 64 ist fast das Dreifache von 24.

Sag zuerst voraus, was passiert, und prüfe dann in der Simulation.

[Zwei Schleifen hintereinander](?mode=zaehlen&zp=zwei&zn=8) · [n-mal halbieren](?mode=zaehlen&zp=nhalb&zn=8)

## Zeit messen

Auf dem eigenen Gerät kannst du dieselbe Rechnung für wachsendes n stoppen. Jede Größe ist doppelt so groß wie die davor. Bei den Paaren sind es 500, 1000, 2000 und 4000 Werte. Das sind 124 750, 499 500, 1 999 000 und 7 998 000 Schritte.

Die Schritte vervierfachen sich also ungefähr. Die Zeiten tun das **ungefähr** auch, aber nie genau. Und wenn du zweimal misst, kommen verschiedene Zeiten heraus.

Warum?

- Der Rechner erledigt nebenbei andere Aufgaben.
- Beim ersten Lauf wird das Programm erst übersetzt.
- Daten liegen mal in einem schnellen Zwischenspeicher, mal nicht.
- Die Uhr im Browser misst nur grob.

Darum misst man mehrmals. Und darum vergleicht man Verfahren über die **Schritte**, nicht über eine einzelne Zeit.

[Zeit messen: Paare](?mode=messen&mp=paare) · [Zeit messen: eine Schleife](?mode=messen&mp=schleife)

## Wachstumsklassen im Vergleich

| n | log₂ n | n | n · log₂ n | n² | 2ⁿ |
|---|---|---|---|---|---|
| 8 | 3 | 8 | 24 | 64 | 256 |
| 16 | 4 | 16 | 64 | 256 | 65 536 |
| 64 | 6 | 64 | 384 | 4096 | etwa 18 Trillionen |

Ein Faktor vor der Formel ändert die Zahlen, aber nicht die Art des Wachstums. Nimm 100 · n gegen n²:

| n | 100 · n | n² | Wer braucht weniger? |
|---|---|---|---|
| 10 | 1000 | 100 | n² |
| 50 | 5000 | 2500 | n² |
| 100 | 10 000 | 10 000 | gleich |
| 200 | 20 000 | 40 000 | 100 · n |
| 1000 | 100 000 | 1 000 000 | 100 · n |

Bis n = 100 ist n² also nicht schlechter als 100 · n. Danach gewinnt das lineare Verfahren, und der Abstand wird immer größer. **Feste Faktoren verschieben den Schnittpunkt. Auf Dauer entscheidet das Wachstum.**

[100 · n gegen n²](?mode=wachstum&wa=n&wf=100&wb=n2&wg=1&ws=200&wn=50&wl=0) · [n² gegen 2ⁿ](?mode=wachstum&wa=n2&wf=1&wb=2n&wg=1&ws=10&wn=8&wl=0)

## Was geht in einer Sekunde?

Nimm an, ein Rechner schafft **1 Milliarde einfache Schritte je Sekunde** (10⁹). Das ist eine Annahme, keine Messung. In der Simulation kannst du sie ändern.

| Schrittzahl | größtes n in 1 s | mit 1000-mal so schnellem Rechner |
|---|---|---|
| n | 1 000 000 000 | 1 000 000 000 000 |
| n · log₂ n | 39 620 077 | 28 781 593 877 |
| n² | 31 622 | 1 000 000 |
| 2ⁿ | 29 | 39 |

Bei n² bringt ein 1000-mal so schneller Rechner etwa den 32-fachen Wert von n. Bei 2ⁿ kommen nur **10** Werte dazu. Denn 2¹⁰ = 1024, also etwa 1000.

So lange dauert es bei festem n:

| n | n² Schritte | 2ⁿ Schritte |
|---|---|---|
| 20 | 400 ns | etwa 1 ms |
| 30 | 900 ns | etwa 1,1 s |
| 50 | 2,5 µs | etwa 13 Tage |
| 100 | 10 µs | etwa 2900-mal das Alter des Weltalls |

Ein besseres Verfahren bringt oft mehr als ein schnellerer Rechner.

[Größtes n in 1 Sekunde](?mode=sekunde&sv=groesse&sp=9&st=s&sf=1) · [1000-mal so schneller Rechner](?mode=sekunde&sv=groesse&sp=9&st=s&sf=1000) · [Wie lange bei n = 100?](?mode=sekunde&sv=dauer&sp=9&sn=100&sf=1)

## Bester, mittlerer und schlechtester Fall

Bei manchen Verfahren hängt die Schrittzahl nicht nur von n ab, sondern auch davon, **wie die Eingabe aussieht**. Dann unterscheidet man drei Fälle. Alle drei gehören zur **selben Größe n**.

- **Bester Fall:** die Eingabe, die am wenigsten Schritte braucht.
- **Mittlerer Fall:** der Durchschnitt über alle Eingaben (hier: alle gleich wahrscheinlich).
- **Schlechtester Fall:** die Eingabe, die am meisten Schritte braucht.

Gezählt werden Vergleiche:

| Verfahren | n | bester | im Mittel | schlechtester |
|---|---|---|---|---|
| Linear Search | 8 | 1 | 4,5 | 8 |
| Binary Search (sortierte Liste) | 8 | 1 | 2,6 | 4 |
| Insertion Sort | 5 | 4 | 7,7 | 10 |
| Quicksort (letzter Wert als Pivot) | 5 | 6 | 7,4 | 10 |

Bei Linear Search und Binary Search wird jeder Platz gleich oft gesucht, und der Wert ist in der Liste. Bei den Sortierverfahren werden alle Reihenfolgen verschiedener Werte gezählt.

Ein größeres n ist **kein** schlechterer Fall. Mehr dazu findest du bei [Suchen](../lineare-binaere-suche/), [Insertion Sort](../insertion-sort/), [Merge Sort](../merge-sort/) und [Quicksort](../quicksort/). Mehrere Sortierverfahren vergleichst du in [Sortierverfahren im Vergleich](../sortieren/).

[Linear Search](?mode=faelle&fa=linear&fn=8&fk=0) · [Insertion Sort](?mode=faelle&fa=insertion&fs=5&fk=0) · [Quicksort](?mode=faelle&fa=quick&fs=5&fk=0)

## Die O-Notation

Die genaue Schrittzahl ist oft lang, zum Beispiel 3 · n² + 5 · n + 10. Für große n zählt vor allem das **am schnellsten wachsende Glied**, hier das mit n². Mit der **O-Notation** schreibt man das kurz.

**Definition:** f ist O(g), wenn es eine Zahl C > 0 und eine Stelle n₀ gibt, sodass gilt:

$$ f(n) \le C \cdot g(n) \quad \text{für alle } n \ge n_0 $$

In Worten: Ab n₀ liegt f höchstens so hoch wie C mal g. Es ist eine **obere Schranke** für das Wachstum.

**Beispiel:** f(n) = 3 · n² + 5 · n + 10 ist O(n²). Wähle C = 4 und n₀ = 7.

$$ 3n^2 + 5n + 10 \le 4n^2 \iff n^2 - 5n - 10 \ge 0 $$

Nachrechnen:

| n | f(n) | 4 · n² | gilt? |
|---|---|---|---|
| 1 | 18 | 4 | nein |
| 6 | 148 | 144 | nein |
| 7 | 192 | 196 | ja |
| 10 | 360 | 400 | ja |
| 14 | 668 | 784 | ja |

Ab n = 7 gilt die Ungleichung immer, denn n² − 5n − 10 wächst von dort an nur noch. C und n₀ sind nicht eindeutig. Mit C = 5 reicht schon n₀ = 4.

[Die Schranke 4 · n² ab n₀ = 7](?mode=schranke&oa=3&ob=5&oc=10&og=n2&of=4&om=7)

**Ist n² auch O(n)?** Nein. Aus n² ≤ C · n folgt n ≤ C. Für alle n > C ist die Ungleichung falsch, egal wie groß C gewählt wird.

[n² ist nicht O(n)](?mode=schranke&oa=1&ob=0&oc=0&og=n&of=20&om=1)

## Was O nicht heißt

- O(n²) heißt **nicht**, dass es genau n² Schritte sind.
- O(n²) heißt **nicht** „schlechtester Fall“. Jeder der drei Fälle hat seine eigene Schrittzahl und seine eigene Schranke. Bei Insertion Sort ist der beste Fall O(n), der schlechteste O(n²).
- O ist eine obere Schranke. Darum ist 5 · n auch O(n²). Man gibt aber meist die **kleinste passende** Schranke an: O(n).
- O sagt nichts über kleine n. Ein O(n²)-Verfahren kann bei kleinen Eingaben schneller sein als ein O(n)-Verfahren.
- O gibt keine Zeit in Sekunden an.

## Finden und prüfen

Stell dir Kisten mit Gewichten vor und eine Waage mit einem Zielgewicht. Frage: **Gibt es eine Auswahl von Kisten, die zusammen genau das Ziel wiegt?** Das heißt **Teilsummenproblem**.

- **Prüfen** ist leicht: Jemand zeigt dir eine Auswahl. Du addierst höchstens n Zahlen.
- **Finden** ist hier schwerer: Beim Durchprobieren gibt es 2ⁿ Auswahlen.

| Zahl der Kisten | prüfen | alle durchprobieren (10⁹ je Sekunde) |
|---|---|---|
| 8 | 8 Zahlen | 256 ns |
| 20 | 20 Zahlen | etwa 1 ms |
| 40 | 40 Zahlen | etwa 18 min |
| 60 | 60 Zahlen | etwa 37 Jahre |

In der Tabelle zählt jede Auswahl als ein Schritt.

Daraus folgen zwei Klassen von Fragen mit der Antwort Ja oder Nein. **Polynomzeit** heißt: Die Schrittzahl ist höchstens C · nᵏ mit festem k, zum Beispiel n² oder n³. n ist dabei die Länge der Eingabe.

- **P:** Fragen, die man in Polynomzeit **lösen** kann.
- **NP:** Fragen, bei denen man eine vorgelegte Lösung für „Ja“ in Polynomzeit **prüfen** kann.

Was man schnell lösen kann, kann man auch schnell prüfen. Darum liegt P in NP. Ob **P = NP** ist, weiß bis heute niemand. NP heißt **nicht** „nicht polynomiell“. Die Abkürzung steht für „nichtdeterministisch polynomiell“.

Für das Teilsummenproblem ist kein Verfahren bekannt, das immer in Polynomzeit fertig wird. Es ist aber **nicht bewiesen**, dass man 2ⁿ Schritte braucht. Es gibt auch klügere Wege als alles durchzuprobieren, etwa für kleine Gewichte.

[Kisten auswählen](?mode=pnp&pn=6&ps=1&pl=1&pz=0) · [Gibt es eine Lösung?](?mode=pnp&pn=6&ps=2&pl=0&pz=0)

## So benutzt du die Simulation

Wähle oben bei **Ansicht** eines von acht Themen:

- **Schritte zählen:** Programm, markierte Zeile, Punktbild. Sag den Verdopplungstest voraus. [Ausprobieren](?mode=zaehlen&zp=doppelt&zn=8)
- **Zeit messen:** Tippe mehrmals auf „Messen“ und vergleiche. [Ausprobieren](?mode=messen&mp=paare)
- **Wachstum vergleichen:** Zwei von sechs Kurven im Duell, mit Faktoren. [Ausprobieren](?mode=wachstum&wa=n&wf=1&wb=n2&wg=1&ws=20&wn=10&wl=0)
- **In einer Sekunde:** Größtes n oder Dauer, auch mit schnellerem Rechner. [Ausprobieren](?mode=sekunde&sv=groesse&sp=9&st=s&sf=1)
- **Drei Fälle:** Verteilung der Vergleiche über alle Eingaben. [Ausprobieren](?mode=faelle&fa=linear&fn=8&fk=0)
- **O-Notation:** Bringe f(n) ab n₀ unter C · g(n). [Ausprobieren](?mode=schranke&oa=3&ob=5&oc=10&og=n2&of=4&om=3)
- **Finden und prüfen:** Kisten wählen oder alle Auswahlen durchgehen. [Ausprobieren](?mode=pnp&pn=6&ps=1&pl=1&pz=0)
- **Üben:** 12 Aufgabenarten auf zwei Niveaus. [Ausprobieren](?mode=ueben&qn=1)

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Zwei Schleifen heißt O(n²).“ | Hintereinander wird addiert: 2 · n. Nur ineinander wird multipliziert. | [Zwei Schleifen](?mode=zaehlen&zp=zwei&zn=8) |
| „O(n²) heißt genau n² Schritte.“ | O ist eine obere Schranke bis auf einen festen Faktor. | [Schranke](?mode=schranke&oa=3&ob=5&oc=10&og=n2&of=4&om=7) |
| „Die kleinere Ordnung ist immer schneller.“ | Bei kleinen n können Faktoren alles umdrehen. | [100 · n gegen n²](?mode=wachstum&wa=n&wf=100&wb=n2&wg=1&ws=200&wn=50&wl=0) |
| „Ein schnellerer Rechner löst jedes Problem.“ | Bei 2ⁿ bringt 1000-fach nur 10 Werte mehr. | [1000-fach](?mode=sekunde&sv=groesse&sp=9&st=s&sf=1000) |
| „O(…) ist der schlechteste Fall.“ | Jeder Fall hat seine eigene Schranke. | [Drei Fälle](?mode=faelle&fa=insertion&fs=5&fk=0) |
| „NP heißt nicht polynomiell.“ | NP heißt: Lösung schnell prüfbar. Ob sie schnell findbar ist, ist offen. | [Finden und prüfen](?mode=pnp&pn=6&ps=1&pl=1&pz=0) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Sag erst voraus.** Zwei Schleifen ineinander: Was wird aus der Zahl der Schritte, wenn n von 8 auf 16 wächst? Tippe deine Vorhersage an. [Zum Programm](?mode=zaehlen&zp=doppelt&zn=8&_hide=1)

<details>
<summary>Lösung</summary>

Aus 64 Schritten werden 256. Das ist **viermal so viel**, denn die Schrittzahl ist n².

</details>

**2. Anstoßen.** 10 Personen stoßen an. Wie oft klingt es? [Zum Programm](?mode=zaehlen&zp=paare&zn=10&_hide=1)

<details>
<summary>Lösung</summary>

10 · 9 / 2 = **45 Mal**.

</details>

**3. Halbieren.** Wie oft wird `k = k // 2` bei n = 13 ausgeführt? [Zum Programm](?mode=zaehlen&zp=halb&zn=13&_hide=1)

<details>
<summary>Lösung</summary>

13 → 6 → 3 → 1: **3 Mal**. Das ist ⌊log₂ 13⌋.

</details>

**4. Suchen.** Linear Search in 16 Werten: Wie viele Vergleiche sind es im besten und im schlechtesten Fall? Wie viele im Mittel? [Zur Ansicht](?mode=faelle&fa=linear&fn=16&_hide=1)

<details>
<summary>Lösung</summary>

Bester Fall **1**, schlechtester Fall **16**, im Mittel (1 + 16) / 2 = **8,5**.

</details>

**5. Gleichstand.** Verfahren A braucht 100 · n Schritte, Verfahren B n². Bei welchem n > 0 brauchen beide gleich viele? Wer braucht bei n = 50 weniger? [Zum Diagramm](?mode=wachstum&wa=n&wf=100&wb=n2&wg=1&ws=200&wn=50&wl=0&_hide=1)

<details>
<summary>Lösung</summary>

100 · n = n² gilt bei **n = 100**. Bei n = 50 braucht B weniger: 2500 gegen 5000.

</details>

**Erhöhtes Niveau**

**6. Sag erst voraus.** Ein Rechner schafft in einer Sekunde 2ⁿ Schritte bis n = 29. Der neue Rechner ist 1000-mal so schnell. Bis zu welchem n kommt er? [Zur Ansicht](?mode=sekunde&sv=groesse&sp=9&st=s&sf=1000&_hide=1)

<details>
<summary>Lösung</summary>

Bis **n = 39**. Weil 2¹⁰ = 1024 ≈ 1000 ist, kommen nur 10 Werte dazu.

</details>

**7. Wie lange?** Ein Programm braucht 2ⁿ Schritte. Wie lange dauert es bei n = 50 mit 10⁹ Schritten je Sekunde? [Zur Ansicht](?mode=sekunde&sv=dauer&sp=9&sn=50&sf=1&_hide=1)

<details>
<summary>Lösung</summary>

2⁵⁰ ≈ 1,13 · 10¹⁵ Schritte. Geteilt durch 10⁹ sind es etwa 1,13 · 10⁶ Sekunden, also rund **13 Tage**.

</details>

**8. Kleinstes n₀.** Ab welchem kleinsten ganzen n₀ ≥ 1 gilt 3 · n + 20 ≤ 5 · n für alle n ≥ n₀? [Zur Aufgabe](?mode=ueben&qn=11&_hide=1)

<details>
<summary>Lösung</summary>

Umgeformt: 20 ≤ 2 · n, also n ≥ 10. Es ist **n₀ = 10**. Damit ist 3 · n + 20 in O(n).

</details>

**9. Fälle bei Insertion Sort.** Insertion Sort sortiert 5 verschiedene Werte. Welche Reihenfolge braucht wenige Vergleiche, welche viele? Wie viele sind es mindestens und wie viele höchstens? [Zur Ansicht](?mode=faelle&fa=insertion&fs=5&_hide=1)

<details>
<summary>Lösung</summary>

Mindestens **4** Vergleiche, zum Beispiel bei der schon sortierten Liste 1, 2, 3, 4, 5. Höchstens **10**, zum Beispiel bei 5, 4, 3, 2, 1. Das sind 5 · 4 / 2.

</details>

**10. NP richtig lesen.** Stimmt der Satz „NP bedeutet, dass ein Problem nicht in Polynomzeit lösbar ist“? Begründe. Prüfe dann eine eigene Auswahl an den Kisten. [Zu den Kisten](?mode=pnp&pn=6&ps=3&pl=1&_hide=1)

<details>
<summary>Lösung</summary>

Der Satz ist **falsch**. NP heißt: Eine vorgelegte Lösung lässt sich in Polynomzeit prüfen. Jedes Problem aus P liegt auch in NP. Ob es Probleme in NP gibt, die nicht in P liegen, ist offen.

</details>

## Unplugged: Anstoßen und Halbieren

**Anstoßen:** Fünf Personen stoßen an, eine zählt laut mit. Danach zehn Personen. Vorher schätzt jede Person: Wird es doppelt so oft klingen oder öfter?

**Halbieren:** Faltet ein Blatt immer wieder in der Mitte und zählt, wie oft ihr halbieren könnt, bis ein Kästchen übrig ist. Macht das mit 16 und mit 32 Kästchen.

**Kisten:** Schreibt Gewichte auf Karten. Eine Gruppe sucht eine Auswahl mit dem Zielgewicht. Eine andere prüft die Lösung. Vergleicht, wer länger gebraucht hat.

## Grenzen des Modells

- Ein Schritt dauert auf echten Rechnern nicht immer gleich lang. Zwischenspeicher, Übersetzer und andere Programme spielen mit.
- Gezählt wird nur die markierte Zeile. Andere Arbeit bleibt unsichtbar.
- Die Rechenleistung ist eine Annahme. Gemessene Zeiten gelten nur für dein Gerät.
- Der Speicherbedarf wird nicht untersucht.
- P und NP werden an einem Beispiel eingeführt, nicht formal mit Turingmaschinen.
- Die Lehrsprache ähnelt Python, ist aber nur ein kleiner Teil davon.

## Für Lehrkräfte

**Einsatz:** Gedacht für Klasse 10 bis 13. Anstoßen, Schritte zählen und Verdopplungstest eignen sich zum Einstieg. O-Notation, Fälle und „Finden und prüfen“ eignen sich zur Vertiefung.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Begründen von bestem und schlechtestem Fall und das Vergleichen von Verfahren.

**Verlauf:** Anstoßen, dann „Schritte zählen“ mit Vorhersage (Aufgaben 1 bis 3). Danach Wachstum und Zeit (5 bis 7). Dann Fälle und O-Notation (4, 8, 9). Zum Schluss P und NP (10).

**Differenzierung:** Gruppen mit wenig Vorwissen arbeiten mit den Schleifen und dem Verdopplungstest. Schnelle Gruppen begründen selbst C und n₀ für eigene Terme.

**Merksatz:** Zähle Schritte, nicht Sekunden. Die O-Notation gibt eine obere Schranke für das Wachstum an, nicht die genaue Zahl.
