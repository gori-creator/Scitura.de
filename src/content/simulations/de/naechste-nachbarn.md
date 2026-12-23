---
description: "k-nächste Nachbarn (kNN): Abstände berechnen, die k nächsten Beispiele abstimmen lassen, k und Abstandsmaß wählen, Entscheidungsgrenze verändern und Gramm mit Kilogramm vergleichen."
---

## Worum geht es?

Ein neues Obststück wird gewogen und gemessen. Ist es ein Apfel, eine Orange oder eine Zitrone? Das Verfahren **k-Nearest Neighbors** (kNN, auf Deutsch k-nächste Nachbarn) sucht unter gespeicherten **Beispielen** die **k** ähnlichsten und lässt sie abstimmen. Jedes Beispiel hat **Merkmale** (hier Masse und Durchmesser) und eine **Beschriftung** (die Klasse). Ähnlich heißt: kleiner **Abstand** im Merkmalsraum.

Alle Werte sind erfunden. Es wird nichts abgefragt und nichts gespeichert.

## Nachbarn finden

1. Der neue Punkt wird gemessen. Masse und Durchmesser werden auf eine Skala von 0 bis 10 umgerechnet, damit sie vergleichbar sind: u = (Masse − 50) : 25 und v = (Durchmesser − 4) · 2.
2. Zu jedem Beispiel wird der **Abstand** berechnet. Euklidisch: d = √(Δu² + Δv²), wie beim Satz des Pythagoras. Manhattan: d = Δu + Δv.
3. Die Abstände werden **sortiert**.
4. Die **k** kleinsten werden markiert und stimmen ab. Die Mehrheit gewinnt.

Bei **Gleichstand** gilt hier eine feste Regel: Es gewinnt die Klasse des nächsten Nachbarn unter den gleich starken Klassen. Haben zwei Beispiele genau denselben Abstand, kommt das mit dem früheren Buchstaben zuerst. Andere Programme nehmen andere Regeln, deshalb muss man sie nennen.

[Schritt für Schritt rechnen](?mode=finden&om=100&od=6&k=3&st=2) · [drei Nachbarn](?mode=finden&om=190&od=8&k=3) · [vier Nachbarn: Gleichstand](?mode=finden&om=190&od=8&k=4) · [sieben Nachbarn](?mode=finden&om=190&od=8&k=7)

Beim neuen Punkt mit 190 g und 8,0 cm ist der nächste Nachbar eine Orange. Mit k = 3 sind zwei Äpfel und eine Orange dabei, also „Apfel“. Mit k = 4 steht es 2 : 2 und der nächste Nachbar entscheidet: „Orange“. Mit k = 7 sind es vier Orangen und drei Äpfel. **Die Antwort hängt von k ab.**

## k wählen

Die Fläche zeigt, was kNN an jeder Stelle entscheiden würde. Darunter bzw. daneben steht der Anteil falsch eingeordneter Beispiele für jedes k.

| k | Trainingsfehler (25 Beispiele) | Testfehler (15 Beispiele) |
| --- | --- | --- |
| 1 | 0 | 3 |
| 3 | 1 | 1 |
| 25 | 15 | 9 |

- **k = 1** folgt jedem Ausreißer. Auf den gespeicherten Beispielen macht es keinen Fehler, weil jeder Punkt sich selbst findet. Auf neuen Daten ist das nicht so.
- **Sehr großes k** fragt fast alle. Bei k = 25 stimmen alle Beispiele ab, also gewinnt überall die häufigste Klasse.
- Dazwischen liegen gute Werte. **Ein größeres k ist nicht immer besser.**

[k = 1](?mode=k&k=1) · [k = 5](?mode=k&k=5) · [k = alle](?mode=k&k=25)

In echten Projekten wählt man k mit eigenen **Validierungsdaten**. Wer k nach dem Testfehler aussucht, passt es an die Testdaten an; dann sind sie nicht mehr neu. Mehr zu Trainings- und Testdaten steht in der Simulation „Trainieren und Testen: Daten machen die KI“.

## Entscheidungsgrenze

Die Linie zwischen den Flächen heißt **Entscheidungsgrenze**. Sie ist nicht gespeichert, sondern folgt jedes Mal aus den Beispielen. Füge Punkte hinzu, verschiebe sie, ändere ihre Klasse oder lösche sie. Die Klassen sind an Farbe, Muster und Zeichen erkennbar (Kreis, Dreieck, Quadrat).

[Selbst verändern](?mode=grenze&k=3&wz=mv) · [mit k = 1 entstehen Inseln](?mode=grenze&k=1&wz=cl)

## Abstand und Skalierung

Auf einem **Kreis** liegen alle Punkte, die euklidisch gleich weit entfernt sind, auf einer **Raute** alle mit gleichem Manhattan-Abstand. Manhattan heißt so nach dem Straßenraster: Man kann nur entlang der Straßen gehen.

Auch die **Einheiten** zählen. Gibt man die Masse in Gramm an, sind die Zahlen groß und die Masse bestimmt fast allein, wer nah ist. In Kilogramm sind sie winzig, und der Durchmesser entscheidet.

| Skalierung | Frucht mit 195 g und 6,0 cm (k = 3) |
| --- | --- |
| Gramm und cm | Orange |
| Kilogramm und cm | Zitrone |
| normiert 0 bis 10 | Apfel |

[Gramm](?mode=abstand&om=195&od=6&k=3&sc=g) · [Kilogramm](?mode=abstand&om=195&od=6&k=3&sc=kg) · [normiert](?mode=abstand&om=195&od=6&k=3&sc=n) · [Manhattan](?mode=abstand&om=150&od=6%2E8&k=5&mt=m)

Das **Normieren** bringt alle Merkmale auf denselben Bereich. Der Bereich wird hier fest vorgegeben (50 bis 300 g, 4 bis 9 cm). Sonst würden neue Beispiele alte Abstände verändern.

## Aufwand und Alltag

kNN **lernt nichts vorab**. Beim „Training“ werden die Beispiele nur gespeichert. Beim Einordnen muss der Abstand zu **jedem** Beispiel berechnet werden: Abstände = Beispiele · neue Objekte. Bei 1 000 000 Beispielen und 100 neuen Objekten sind es 100 000 000 Abstände. Ein neuronales Netz macht es umgekehrt: viel Rechnen beim Training, danach wenig und unabhängig von der Zahl der Beispiele. Große Anwendungen nutzen Suchverfahren, die nicht jeden Abstand einzeln ausrechnen.

[Aufwand: eine Million Beispiele](?mode=alltag&al=aufwand&an=1000000&aq=100)

Das gleiche Prinzip steckt, vereinfacht, in Empfehlungen: Man sucht Profile mit ähnlichen Bewertungen und schlägt vor, was diese gut fanden.

[Film-Empfehlung](?mode=alltag&al=tipp&rt=524000&kk=3)

## Irrtümer

| Behauptung | Richtig ist |
| --- | --- |
| Ein größeres k ist immer besser. | Zu großes k übersieht kleine Klassen. |
| Der nächste Punkt auf dem Bildschirm ist immer der nächste Nachbar. | Nur wenn auch so gerechnet wird; die Skalierung zählt. |
| kNN trainiert ein Modell. | Es merkt sich nur die Beispiele. |
| Die KI weiß, was eine Zitrone ist. | Sie vergleicht Zahlen und kennt nur die gespeicherten Klassen. |
| k ist die Zahl der Klassen. | k ist die Zahl der abstimmenden Nachbarn. |

[Behauptungen prüfen](?mode=irrtum&ir=1)

## Aufgaben

1. Ein neuer Punkt liegt bei (2 | 3), ein Beispiel bei (5 | 7). Berechne den euklidischen Abstand und den Manhattan-Abstand.

<details><summary>Lösung anzeigen</summary>

Δ = 3 und 4. Euklidisch: √(9 + 16) = 5. Manhattan: 3 + 4 = 7.

</details>

2. Stelle 190 g und 8,0 cm ein und sage für k = 1, 3 und 7 die Klasse voraus. [Aufgabe laden](?mode=finden&om=190&od=8&k=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

k = 1: Orange. k = 3: Apfel (2 : 1). k = 7: Orange (4 : 3).

</details>

3. Warum ist der Trainingsfehler bei k = 1 immer 0, solange keine zwei Beispiele an derselben Stelle liegen?

<details><summary>Lösung anzeigen</summary>

Jedes Beispiel ist sein eigener nächster Nachbar mit Abstand 0 und stimmt für seine eigene Klasse.

</details>

4. 40 Beispiele sind gespeichert, 6 neue Früchte kommen an. Wie viele Abstände werden berechnet?

<details><summary>Lösung anzeigen</summary>

6 · 40 = 240.

</details>

5. Eine Masse reicht von 50 g bis 300 g und wird auf 0 bis 10 normiert. Welchen Wert hat eine Frucht mit 175 g?

<details><summary>Lösung anzeigen</summary>

(175 − 50) : 250 · 10 = 5.

</details>

## Ideen für den Unterricht

- **Unplugged:** Punkte für Masse und Durchmesser auf Kästchenpapier oder auf dem Boden. Eine neue Karte wird gelegt, mit einem Faden werden die k nächsten gesucht. Vorher abstimmen: Was kommt heraus?
- Lassen Sie zwei Gruppen dieselben Daten in Gramm und in Kilogramm auswerten und vergleichen.
- Diskussion: Was passiert, wenn zu einer Klasse viel weniger Beispiele vorliegen als zu den anderen?
- Zum Ausblick: Bei Empfehlungen zählt, wer als ähnlich gilt. Wer nur Ähnliche fragt, sieht wenig Neues.
