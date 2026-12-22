---
description: "Das Problem des Handlungsreisenden und das Rucksackproblem: Brute Force, Nearest Neighbour, Verbessern und Greedy, mit Wachstumstabelle, Programmen und Aufgaben."
---

## Die Lieferrunde

Ein Paketwagen startet am Lager. Er soll mehrere Kunden beliefern und am Ende wieder am Lager stehen. In welcher Reihenfolge fährst du, damit die Strecke möglichst kurz wird?

Bei drei Kunden probierst du alles im Kopf. Bei zwanzig geht das nicht mehr, auch nicht mit einem Computer. Genau darum geht es hier.

[Selbst eine Rundreise suchen](?mode=tour) · [Alle Rundreisen probieren](?mode=alle&kn=5) · [Immer zur nächsten Stadt](?mode=nachbar) · [Rucksack packen](?mode=rucksack)

## Die Fachwörter

Das **Problem des Handlungsreisenden** (englisch **Travelling Salesman Problem**) lautet: Besuche **alle Städte genau einmal**, komme **zurück zum Start** und mache die Strecke **so kurz wie möglich**.

- Eine **Rundreise** ist eine Reihenfolge aller Städte mit dem Rückweg zum Anfang.
- Ein **Optimierungsproblem** fragt nicht nur nach irgendeiner Lösung, sondern nach der **besten**.
- Eine **zulässige Lösung** hält alle Regeln ein. Hier ist das jede Rundreise, die jede Stadt genau einmal besucht.
- Das **Optimum** ist eine beste zulässige Lösung, hier eine kürzeste Rundreise.

Die Entfernungen sind **Luftlinien**, auf ganze Kilometer gerundet. Ein Kästchen der Karte steht für 10 km. Die Städte und Karten sind erfunden. Die Rundreise beginnt bei **A**. Hin und zurück gilt als **dieselbe** Rundreise.

### Nicht verwechseln

Städte und Strecken bilden einen [Graphen](../graphen/). Drei Fragen sehen ähnlich aus, sind aber verschieden:

| Frage | Verfahren |
|---|---|
| Wie komme ich am kürzesten von A nach B? | [Dijkstra](../dijkstra/) |
| Welche Kanten verbinden alle Orte am billigsten (**minimaler Spannbaum**)? | zum Beispiel Prim |
| Welche Rundreise durch alle Orte ist die kürzeste? | zum Beispiel Brute Force |

Dijkstra muss nicht alle Orte besuchen. Ein Spannbaum darf sich verzweigen und ist kein Rundweg. Deshalb lösen beide Verfahren diese Aufgabe nicht.

## Eine Rundreise bauen

In der Ansicht „Rundreise“ tippst du die Städte der Reihe nach an. Nach der letzten geht es zurück zu A.

Auf Karte 1 mit 5 Städten hat die Rundreise A–D–B–C–E–A **321 km**. Zwei Strecken kreuzen sich. Die Rundreise A–B–D–C–E–A hat nur **309 km**.

[Mit Kreuzung](?mode=tour&kn=5&tw=DBCE) · [Ohne Kreuzung](?mode=tour&kn=5&tw=BDCE) · [Kürzeste einzeichnen](?mode=tour&kn=5&tw=BDCE&tb=1) · [Sieben Städte](?mode=tour&kn=7)

## Brute Force: alle probieren

Die einfachste Idee heißt **Brute Force** (rohe Gewalt): Man berechnet **jede** Rundreise und behält die kürzeste. Auf Karte 1 mit 5 Städten sind es genau **12**:

| Nr. | Rundreise | Länge |
|---|---|---|
| 1 | A–B–C–D–E–A | 402 km |
| 2 | A–B–C–E–D–A | 372 km |
| 3 | A–B–D–C–E–A | **309 km** |
| 4 | A–B–D–E–C–A | 320 km |
| 5 | A–B–E–C–D–A | 351 km |
| 6 | A–B–E–D–C–A | 392 km |
| 7 | A–C–B–D–E–A | 362 km |
| 8 | A–C–B–E–D–A | 404 km |
| 9 | A–C–D–B–E–A | 341 km |
| 10 | A–C–E–B–D–A | 311 km |
| 11 | A–D–B–C–E–A | 321 km |
| 12 | A–D–C–B–E–A | 393 km |

Nr. 3 ist das Optimum mit **309 km**. Die längste Rundreise hat 404 km.

[Noch nichts geprüft](?mode=alle&kn=5&as=0) · [Erste Rundreise](?mode=alle&kn=5&as=1) · [Nach drei](?mode=alle&kn=5&as=3) · [Alle zwölf](?mode=alle&kn=5&as=12)

### Warum (n − 1)! : 2?

Die **Fakultät** einer Zahl ist das Produkt aller Zahlen von 1 bis zu ihr. Man schreibt ein Ausrufezeichen: 4! = 4 · 3 · 2 · 1 = 24.

1. Der Start A steht fest. Für die zweite Stadt bleiben n − 1 Möglichkeiten.
2. Für die dritte Stadt bleiben n − 2, dann n − 3 und so weiter. Zusammen sind das (n − 1)! Reihenfolgen.
3. Jede Rundreise kommt so **zweimal** vor, einmal vorwärts und einmal rückwärts. Also teilst du durch 2.

Für n = 5: 4! : 2 = 24 : 2 = **12**. Die Formel gilt ab 3 Städten. Bei n = 7 sind es 6! : 2 = **360**, bei n = 8 sind es **2520**.

[360 Rundreisen](?mode=alle&kn=7&as=0) · [360 geprüft](?mode=alle&kn=7&as=360) · [2520 Rundreisen](?mode=alle&kn=8) · [20 160 Rundreisen](?mode=alle&kn=9)

## So schnell wächst die Arbeit

Wir nehmen an: Ein Programm prüft **1 Million Rundreisen pro Sekunde**.

| Städte n | Rundreisen (n − 1)! : 2 | Zeit |
|---|---|---|
| 5 | 12 | sofort |
| 10 | 181 440 | 0,18 s |
| 15 | 43 589 145 600 | etwa 12 Stunden |
| 20 | etwa 6,1 · 10¹⁶ | etwa 1900 Jahre |
| 25 | etwa 3,1 · 10²³ | etwa 10 Milliarden Jahre |

Die Zahl 10¹⁶ ist eine 1 mit 16 Nullen.

### Warum hilft kein schnellerer Computer?

Kommt zu n Städten eine dazu, wächst die Zahl der Rundreisen auf das **n-Fache**. Von 20 auf 21 Städte sind das **20-mal** so viel. Von 21 auf 22 Städte ist es noch einmal das 21-Fache, zusammen das 420-Fache.

Ein Rechner, der **1000-mal** schneller ist, schafft also in gleicher Zeit nur etwa **zwei** Städte mehr. Schnellere Geräte verschieben die Grenze, sie heben sie nicht auf.

[Tabelle zum Wachstum](?mode=alle&kn=6) · [Größte Karte mit 9 Städten](?mode=alle&kn=9&as=0)

## Heuristik und Greedy

Eine **Heuristik** ist eine Regel, die schnell eine **brauchbare** Lösung liefert. Sie garantiert **nicht**, dass es die beste ist. Falsch ist sie deshalb nicht: Sie erfüllt alle Regeln und kostet viel weniger Zeit.

Ein **Greedy**-Verfahren („gierig“) nimmt in jedem Schritt das, was im Moment am besten aussieht. Es ändert seine Wahl nicht mehr. Manchmal führt das zum Optimum, manchmal nicht.

## Nearest Neighbour

**Nearest Neighbour** (nächster Nachbar) ist eine Greedy-Heuristik:

1. Beginne beim Start.
2. Fahre zur **nächsten** Stadt, die noch fehlt.
3. Wiederhole das, bis alle besucht sind.
4. Fahre zurück zum Start.

### Karte 1 mit 7 Städten, Start A

| Du bist in | noch offene Städte (km) | Wahl |
|---|---|---|
| A | B 32, C 50, D 63, E 64, F 104, G 51 | B |
| B | C 81, D 42, E 85, F 73, G 63 | D |
| D | C 100, E 125, F 64, G 58 | G |
| G | C 54, E 108, F 120 | C |
| C | E 71, F 152 | E |
| E | F 150 | F |

Dann geht es von F zurück nach A (104 km). Die Rundreise **A–B–D–G–C–E–F–A** hat 32 + 42 + 58 + 54 + 71 + 150 + 104 = **511 km**.

Die kürzeste Rundreise A–B–F–D–G–C–E–A hat **416 km**. Nach Nearest Neighbour fährst du **95 km** mehr. Prozentual ist das 95 : 416 ≈ 0,23, also **23 %**. Die Bezugsgröße ist immer das **Optimum**.

Warum? Am Anfang lohnen sich die kurzen Schritte. Am Ende bleiben weit entfernte Städte übrig, und auch der Rückweg ist lang.

[Am Start](?mode=nachbar) · [Zwei Schritte](?mode=nachbar&nw=BD) · [Alle Städte besucht](?mode=nachbar&nw=BDGCEF) · [Zum Vergleich: die kürzeste](?mode=tour&tw=BFDGCE&tb=1)

### Der Startort zählt

Nearest Neighbour liefert je nach Start verschiedene Rundreisen:

| Start | A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|---|
| Länge in km | 511 | 493 | 592 | 500 | 552 | 500 | 464 |

Kein Start erreicht hier 416 km. Man kann das Verfahren aber von jedem Start laufen lassen und das beste Ergebnis behalten.

[Start C](?mode=nachbar&ns=C&nw=ABDGEF) · [Start G](?mode=nachbar&ns=G&nw=ABDFEC) · [Start B](?mode=nachbar&ns=B&nw=ACGDFE)

## Verbessern: ein Teilstück umdrehen

Eine fertige Rundreise kannst du nachbessern. Du nimmst **zwei Strecken** heraus und drehst das Stück dazwischen um. Ist die neue Rundreise kürzer, behältst du sie. Das Verfahren heißt **2-opt**.

Bei Luftlinien gilt: Kreuzen sich zwei Strecken, kannst du sie durch zwei andere ersetzen, die **zusammen kürzer** sind. Im Beispiel mit 5 Städten ersetzt du A–D und B–C (63 + 81 km) durch A–B und D–C (32 + 100 km). Du sparst 12 km.

Auf Karte 1 mit 7 Städten und Start A geht es so:

| Stand | Rundreise | Länge |
|---|---|---|
| nach Nearest Neighbour | A–B–D–G–C–E–F–A | 511 km |
| 1. Verbesserung | A–B–D–F–E–C–G–A | 464 km |
| 2. Verbesserung | A–B–D–F–G–C–E–A | 447 km |
| 3. Verbesserung | A–B–F–D–G–C–E–A | 416 km |

Hier erreicht das Verbessern das Optimum. Die Simulation nimmt immer den Tausch mit dem größten Gewinn.

[Vorher](?mode=nachbar&nw=BDGCEF) · [1 Verbesserung](?mode=nachbar&nw=BDGCEF&nv=1) · [2 Verbesserungen](?mode=nachbar&nw=BDGCEF&nv=2) · [3 Verbesserungen](?mode=nachbar&nw=BDGCEF&nv=3)

### Festhängen

Das Verbessern garantiert **kein** Optimum. Auf Karte 1 mit 9 Städten und Start H liefert Nearest Neighbour **594 km**. Zwei Verbesserungen führen auf 570 km und dann auf **525 km**. Danach hilft kein einzelner Tausch mehr. Möglich sind aber **504 km**.

Man sagt: Das Verfahren ist in einem **lokalen Optimum** hängen geblieben. Kleine Änderungen helfen nicht, ein größerer Umbau würde helfen.

[Start H](?mode=nachbar&kn=9&ns=H&nw=DBACGIEF) · [Hängt bei 525 km](?mode=nachbar&kn=9&ns=H&nw=DBACGIEF&nv=2) · [Kürzeste mit 504 km](?mode=tour&kn=9&tw=BFHDGCEI&tb=1)

## Das Rucksackproblem

Du packst für eine Tour. Der Rucksack trägt höchstens **10 kg**. Jeder Gegenstand hat ein Gewicht und bringt **Punkte** für den Nutzen. Die Punkte sind eine persönliche Bewertung. Gesucht sind möglichst viele Punkte. Jeder Gegenstand kommt **ganz oder gar nicht** mit. Das heißt **0/1-Rucksackproblem**.

Gepäck Nr. 1:

| Gegenstand | Gewicht | Punkte | Punkte je kg |
|---|---|---|---|
| Zelt | 6 kg | 17 | 2,83 |
| Kanister | 5 kg | 14 | 2,80 |
| Schlafsack | 4 kg | 9 | 2,25 |
| Kocher | 3 kg | 8 | 2,67 |
| Kamera | 2 kg | 7 | 3,50 |
| Buch | 1 kg | 1 | 1,00 |

### Drei Greedy-Regeln

Jede Regel geht die Gegenstände in ihrer Reihenfolge einmal durch und nimmt alles, was noch passt.

| Regel | Reihenfolge | eingepackt | Gewicht | Punkte |
|---|---|---|---|---|
| meiste Punkte | Zelt, Kanister, Schlafsack, Kocher, Kamera, Buch | Zelt, Schlafsack | 10 kg | 26 |
| leichteste zuerst | Buch, Kamera, Kocher, Schlafsack, Kanister, Zelt | Buch, Kamera, Kocher, Schlafsack | 10 kg | 25 |
| meiste Punkte je kg | Kamera, Zelt, Kanister, Kocher, Schlafsack, Buch | Kamera, Zelt, Buch | 9 kg | 25 |

Das Optimum sind **Kanister, Kocher und Kamera** mit 10 kg und **29 Punkten**. Keine der drei Regeln findet es. Das liegt nicht daran, dass Greedy immer schlecht wäre. Die Regeln schauen nur nicht auf die Kombination.

[Leer](?mode=rucksack) · [Regel „meiste Punkte“](?mode=rucksack&gr=nutzen&gp=02&gz=1) · [Regel „leichteste“](?mode=rucksack&gr=leicht&gp=2345&gz=1) · [Punkte je kg](?mode=rucksack&gr=quote&gp=045&gz=1) · [Bestes Ergebnis](?mode=rucksack&gp=134&gz=1) · [Mit 12 kg](?mode=rucksack&gk=12)

### Brute Force beim Rucksack

Jeder Gegenstand ist **drin** oder **nicht drin**. Bei n Gegenständen gibt es also **2ⁿ** Auswahlen, bei 6 Gegenständen 64. Die Simulation prüft alle und kennt so das Optimum.

Jeder weitere Gegenstand **verdoppelt** die Zahl der Auswahlen. Das wächst schnell, aber langsamer als die Rundreisen:

| n | Auswahlen 2ⁿ | Rundreisen (n − 1)! : 2 |
|---|---|---|
| 10 | 1024 | 181 440 |
| 20 | 1 048 576 | etwa 6,1 · 10¹⁶ |

## Die Programme

Diese Programme stehen in der Lehrsprache. Die Städte haben Nummern: A = 0, B = 1, C = 2 und so weiter. Listen (auch **Feld**, **Reihung** oder **Array**) beginnen bei Nummer **0**.

### Nearest Neighbour für Karte 1 mit 7 Städten

`D` ist die Tabelle der Entfernungen. `D[i][k]` ist der Abstand von Stadt i nach Stadt k. `weg[-1]` ist der **letzte Eintrag** der Liste `weg`, also die Stadt, in der du gerade bist.

```
D = [[0, 32, 50, 63, 64, 104, 51],
     [32, 0, 81, 42, 85, 73, 63],
     [50, 81, 0, 100, 71, 152, 54],
     [63, 42, 100, 0, 125, 64, 58],
     [64, 85, 71, 125, 0, 150, 108],
     [104, 73, 152, 64, 150, 0, 120],
     [51, 63, 54, 58, 108, 120, 0]]
n = 7
start = 0
weg = [start]
while len(weg) < n:
    d = D[weg[-1]]
    ziel = -1
    for k in range(n):
        if k not in weg:
            if ziel == -1 or d[k] < d[ziel]:
                ziel = k
    weg.append(ziel)
print(weg)
```

Ausgabe:

```
[0, 1, 3, 6, 2, 4, 5]
```

Das ist A, B, D, G, C, E, F. Zurück nach A geht es am Ende noch.

### Greedy für den Rucksack

`folge` ist die Reihenfolge der Regel „meiste Punkte“. Die Nummern sind: 0 Zelt, 1 Kanister, 2 Schlafsack, 3 Kocher, 4 Kamera, 5 Buch.

```
gewicht = [6, 5, 4, 3, 2, 1]
folge = [0, 1, 2, 3, 4, 5]
platz = 10
frei = platz
rucksack = []
for i in folge:
    if gewicht[i] <= frei:
        rucksack.append(i)
        frei = frei - gewicht[i]
print(rucksack)
```

Ausgabe:

```
[0, 2]
```

## Wie viel Arbeit ist das?

Die **O-Notation** ist eine **obere Schranke für das Wachstum**, keine genaue Schrittzahl. Mehr dazu in [Laufzeit und O-Notation](../laufzeit/).

- **Nearest Neighbour:** n-mal wird unter höchstens n Städten die nächste gesucht. Der Aufwand ist **O(n²)**.
- **Brute Force:** Die Zahl der Rundreisen wächst mit (n − 1)!. Für große n wächst das viel schneller als n² oder auch 2ⁿ.

Für das Problem des Handlungsreisenden ist **kein** Verfahren bekannt, das für alle Eingaben schnell sicher das Optimum liefert. Ob es eines geben kann, ist eine offene Frage. Es gibt aber **bessere exakte Verfahren** als Brute Force. Sie schließen viele Rundreisen aus, ohne sie einzeln zu prüfen. Auch sie brauchen bei manchen Eingaben sehr lange. In der Praxis nutzt man zudem gute Heuristiken.

## Wo braucht man das?

- **Paketdienste** planen die Reihenfolge ihrer Haltestellen.
- Beim **Bohren von Leiterplatten** fährt der Bohrer viele Punkte an. Ein kurzer Weg spart Zeit.
- Die **Müllabfuhr** muss vor allem Straßen abfahren. Das ist ein verwandtes, aber anderes Problem: Dort zählen die Kanten, hier die Orte.
- Das Rucksackproblem steckt im Beladen von Fahrzeugen oder im Verteilen eines Budgets.

## So benutzt du die Simulation

Wähle oben bei **Ansicht** eines von fünf Themen.

- **Rundreise:** Tippe die Städte an. Ziehe eine Stadt an eine andere Stelle. „Kürzeste zeigen“ zeichnet das Optimum ein. [Ausprobieren](?mode=tour&kk=2)
- **Alle probieren:** „Abspielen“ prüft die Rundreisen nacheinander. Stelle die Zahl der Städte ein. [Ausprobieren](?mode=alle&kn=6)
- **Nearest Neighbour:** Tippe immer die nächste Stadt an. Mit „Verbessern“ tauschst du Strecken. [Ausprobieren](?mode=nachbar&kk=3)
- **Rucksack:** Tippe Gegenstände an. „Nach der Regel packen“ packt nach der gewählten Regel. „Vergleich zeigen“ verrät das Optimum. [Ausprobieren](?mode=rucksack&gn=2)
- **Üben:** 12 Aufgabenarten auf zwei Niveaus. [Ausprobieren](?mode=ueben&qn=1)

Mit „Neue Karte“ oder „Neues Gepäck“ bekommst du andere Beispiele.

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Immer zur nächsten Stadt ist insgesamt am kürzesten.“ | 511 km statt 416 km. | [Nearest Neighbour](?mode=nachbar&nw=BDGCEF) |
| „Doppelt so viele Städte, doppelt so viel Arbeit.“ | 5 Städte: 12 Rundreisen, 10 Städte: 181 440. | [Alle probieren](?mode=alle&kn=5&as=12) |
| „Ein schnellerer Computer löst das Problem.“ | 1000-mal schneller bringt nur etwa zwei Städte mehr. | [9 Städte](?mode=alle&kn=9) |
| „Eine Heuristik ist einfach falsch.“ | Mit 4 Städten trifft sie oft das Optimum. | [Karte 2, Start B](?mode=nachbar&kk=2&kn=4&ns=B&nw=DAC) |
| „Verbessern führt immer zum Optimum.“ | Es kann hängen bleiben: 525 statt 504 km. | [Festgehängt](?mode=nachbar&kn=9&ns=H&nw=DBACGIEF&nv=2) |
| „Das Beste nach einer Regel ist das Beste überhaupt.“ | 26, 25 und 25 Punkte, möglich sind 29. | [Rucksack Nr. 1](?mode=rucksack&gp=02&gz=1) |
| „Dijkstra löst das auch.“ | Dijkstra sucht Wege zwischen zwei Orten, nicht durch alle. | [Rundreise](?mode=tour) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vorhersagen.** Findet Nearest Neighbour ab A auf Karte 3 mit 6 Städten die kürzeste Rundreise? Schätze, bevor du tippst. [Zur Karte](?mode=nachbar&kk=3&kn=6&_hide=1)

<details><summary>Lösung</summary>

Nein. Nearest Neighbour findet **A–E–C–F–B–D–A** mit **368 km**. Die kürzeste Rundreise A–D–F–B–C–E–A hat **346 km**. Das sind etwa 6 % mehr.

</details>

**2. Zählen.** Wie viele Rundreisen gibt es durch 6 Städte? Rechne erst und prüfe dann auf Karte 2. Wie lang ist die kürzeste? [Zur Karte](?mode=alle&kk=2&kn=6&_hide=1)

<details><summary>Lösung</summary>

(6 − 1)! : 2 = 120 : 2 = **60**. Die kürzeste ist **A–C–E–B–D–F–A** mit **385 km**.

</details>

**3. Länge und Vergleich.** Bestimme auf Karte 2 mit 5 Städten die Länge der Rundreise A–B–D–C–E–A. Um wie viel Prozent ist sie länger als die kürzeste? [Zur Karte](?mode=tour&kk=2&kn=5&_hide=1)

<details><summary>Lösung</summary>

100 + 64 + 149 + 102 + 54 = **469 km**. Die kürzeste, A–C–E–B–D–A, hat **373 km**. Der Unterschied ist 96 km. 96 : 373 ≈ 0,26, also etwa **26 %**.

</details>

**4. Nearest Neighbour.** Führe das Verfahren auf Karte 4 mit 7 Städten ab A aus. Gib Reihenfolge und Länge an. [Zur Karte](?mode=nachbar&kk=4&_hide=1)

<details><summary>Lösung</summary>

**A–G–F–E–C–D–B–A** mit 41 + 67 + 58 + 45 + 92 + 60 + 50 = **413 km**.

</details>

**5. Rucksack.** Packe Gepäck Nr. 3 mit 10 kg Platz nach allen drei Regeln. Welche erreichen das Optimum? [Zum Gepäck](?mode=rucksack&gn=3&gk=10&_hide=1)

<details><summary>Lösung</summary>

„Meiste Punkte“ und „Punkte je kg“ packen beide Kanister und Kocher: 10 kg und **29 Punkte**. Das ist das Optimum. „Leichteste“ schafft nur **18 Punkte**. Eine Greedy-Regel kann also auch Erfolg haben.

</details>

**6. Transfer: ohne Bildschirm.** Vier Orte P, Q, R, S mit Entfernungen: P–Q 3, P–R 5, P–S 9, Q–R 4, Q–S 6, R–S 5. Wie viele Rundreisen gibt es? Was liefert Nearest Neighbour ab P, und was ist das Optimum?

<details><summary>Lösung</summary>

Es gibt **3** Rundreisen: P–Q–R–S–P = 21, P–Q–S–R–P = 19, P–R–Q–S–P = 24. Nearest Neighbour nimmt Q, dann R, dann S und kommt auf **21**. Das Optimum ist **19**. Nearest Neighbour fährt 2 mehr, das sind 2 : 19 ≈ **11 %** zu viel.

</details>

**7. Transfer: Rechenzeit.** Ein Programm prüft 1 Million Rundreisen pro Sekunde. Wie lange braucht es ungefähr für 12 Städte, wie lange für 13?

<details><summary>Lösung</summary>

12 Städte: 11! : 2 = 19 958 400, also etwa **20 Sekunden**. 13 Städte: 12-mal so viel, also etwa **4 Minuten**.

</details>

**Erhöhtes Niveau**

**8. Zwei Tausche.** Führe Nearest Neighbour auf Karte 2 mit 7 Städten ab D aus. Verbessere dann. Welche Längen entstehen, und wo landest du? [Zur Karte](?mode=nachbar&kk=2&ns=D&_hide=1)

<details><summary>Lösung</summary>

Nearest Neighbour: D–F–G–E–A–C–B–D, **460 km**. Erste Verbesserung: **412 km**. Zweite Verbesserung: **399 km**. Das ist hier das Optimum.

</details>

**9. Kann das klappen?** Führe auf Karte 5 mit 8 Städten Nearest Neighbour ab D aus und verbessere, so oft es geht. Erreichst du das Optimum? Erkläre das Ergebnis. [Zur Karte](?mode=nachbar&kk=5&kn=8&ns=D&_hide=1)

<details><summary>Lösung</summary>

Nein. Nearest Neighbour liefert **512 km**, ein Tausch führt auf **500 km**. Danach hilft kein einzelner Tausch mehr. Möglich sind **482 km**. Das Verfahren steckt in einem lokalen Optimum fest.

</details>

**10. Alle Starts.** Findet auf Karte 3 mit 7 Städten irgendein Startort mit Nearest Neighbour das Optimum? Prüfe in der Ansicht. [Zur Karte](?mode=nachbar&kk=3&_hide=1)

<details><summary>Lösung</summary>

Nein. Die Längen von A bis G sind 431, 463, 457, 460, 457, 478 und 474 km. Die kürzeste Rundreise hat **409 km**. Der beste Start ist A mit etwa **5 %** Mehrweg. Alle Starts zu probieren hilft, garantiert aber nichts.

</details>

**11. Drei Regeln scheitern.** Prüfe Gepäck Nr. 4 mit 10 kg. Was liefert jede Regel, und was ist möglich? [Zum Gepäck](?mode=rucksack&gn=4&gk=10&_hide=1)

<details><summary>Lösung</summary>

„Meiste Punkte“: **19**. „Leichteste“ und „Punkte je kg“: je **21**. Das Optimum ist **Kanister, Schlafsack und Buch** mit 10 kg und **23 Punkten**.

</details>

**12. Transfer: viele Gegenstände.** Ein Programm prüft 1 Million Auswahlen pro Sekunde. Wie lange braucht es für 30 Gegenstände? Was ändert ein 31. Gegenstand?

<details><summary>Lösung</summary>

2³⁰ = 1 073 741 824 Auswahlen, also etwa 1074 Sekunden oder rund **18 Minuten**. Mit 31 Gegenständen dauert es **doppelt** so lange.

</details>

**13. Transfer: Aufwand.** Nearest Neighbour hat den Aufwand O(n²). Was passiert etwa, wenn n von 1000 auf 2000 wächst? Stimmt der Satz „Es sind genau n² Schritte“?

<details><summary>Lösung</summary>

Die Arbeit wächst etwa auf das **Vierfache**, denn (2n)² = 4 · n². Der Satz stimmt **nicht**: O(n²) ist eine obere Schranke für das Wachstum, keine genaue Zahl.

</details>

**14. Programmieren.** Schreibe ein Programm, das Nearest Neighbour von **jedem** Start ausführt und die kürzeste Länge ausgibt. Teste mit Karte 4 und 7 Städten. Zur Kontrolle: [Karte 4](?mode=nachbar&kk=4&_hide=1)

<details><summary>Lösung</summary>

```
D = [[0, 50, 122, 78, 102, 51, 41],
     [50, 0, 139, 60, 104, 78, 91],
     [122, 139, 0, 92, 45, 71, 132],
     [78, 60, 92, 0, 50, 61, 114],
     [102, 104, 45, 50, 0, 58, 125],
     [51, 78, 71, 61, 58, 0, 67],
     [41, 91, 132, 114, 125, 67, 0]]
n = 7
kurz = 100000
ab = -1
for start in range(n):
    weg = [start]
    summe = 0
    while len(weg) < n:
        d = D[weg[-1]]
        ziel = -1
        for k in range(n):
            if k not in weg:
                if ziel == -1 or d[k] < d[ziel]:
                    ziel = k
        summe = summe + d[ziel]
        weg.append(ziel)
    summe = summe + D[weg[-1]][start]
    if summe < kurz:
        kurz = summe
        ab = start
print(ab, kurz)
```

Ausgabe: **2 384**. Bester Start ist C mit 384 km, das ist hier auch das Optimum.

</details>

## Unplugged: Rundreise mit Schnur

**Städte im Raum:** Markiert sieben Stühle als Städte. Eine Gruppe spannt eine Schnur nach Nearest Neighbour, eine zweite sucht die kürzeste Runde. Danach messt ihr beide Schnüre.

**Alle probieren:** Schreibt für vier oder fünf Städte jede Rundreise auf eine Karte. Verteilt die Karten in der Klasse. Jede Gruppe rechnet ihre Längen aus. Was passiert bei sechs Städten?

**Rucksack:** Schreibt Gegenstände mit Gewicht und Punkten auf Kärtchen. Packt erst nach einer Regel, dann mit Probieren.

## Grenzen des Modells

Echte Touren folgen **Straßen**. Dann zählen Fahrzeiten, Einbahnstraßen und Zeitfenster. Luftlinien sind eine Vereinfachung, und der Tipp mit den Kreuzungen gilt dann nicht sicher. Die Karten haben höchstens 9 Städte, damit alle Rundreisen geprüft werden können. Beim Rucksack sind die Punkte eine persönliche Bewertung. Die Zeiten sind Rechenbeispiele mit einer angenommenen Geschwindigkeit, keine Messungen.

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassenstufen 8 bis 13. „Rundreise“ und „Alle probieren“ eignen sich zum Einstieg, „Nearest Neighbour“ zur Erarbeitung, „Rucksack“ zum Vertiefen. **Verlauf:** Zuerst schätzen die Lernenden eine Rundreise (Aufgabe 1). Dann zählen sie (2, 7). Danach Nearest Neighbour und Verbessern (4, 8, 9, 10). Zum Schluss Rucksack und Aufwand (5, 11, 12, 13, 14).

**Differenzierung:** Lernende mit wenig Vorwissen arbeiten in „Rundreise“ und mit der Schnur. Schnelle Gruppen begründen die Formel oder programmieren die Aufgabe 14.

**Hinweise:** Lassen Sie vor jedem Tippen voraussagen. Trennen Sie klar „zulässig“ und „optimal“. Nennen Sie Heuristiken nicht „falsch“. Behaupten Sie nicht, es gebe beweisbar kein schnelles Verfahren: Bekannt ist nur keines.

**Merksatz:** Alle Möglichkeiten zu prüfen ist sicher, aber bald zu langsam. Eine Heuristik ist schnell, gibt aber keine Garantie.
