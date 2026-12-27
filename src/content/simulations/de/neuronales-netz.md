---
description: "Neuronales Netz trainieren: Vorwärtsrechnen, Gewichte zählen, Gradient Descent, Versuche mit Hyperparametern, Überanpassung, Backpropagation, Aufgaben."
---

## Wann gelingen die Kekse?

Du backst Kekse. Sind sie zu kurz im Ofen, bleiben sie weich und roh. Sind sie zu lange drin, werden sie hart. Ist der Ofen zu kühl, passt es nicht. Ist er zu heiß, verbrennen sie. „Mehr“ ist also nicht einfach besser. Gut ist nur die Mitte.

Zeichnet man Backzeit und Hitze in ein Bild, liegen die gelungenen Kekse in der Mitte. Ringsherum liegen die misslungenen. Eine einzige gerade Linie kann das nicht trennen. Ein einzelnes **künstliches Neuron** reicht darum nicht. Mehrere Neuronen zusammen schaffen es: Sie bilden ein **neuronales Netz**. Alle Daten in der Simulation sind erfunden.

[Ein trainiertes Netz für die Kekse ansehen](?mode=vor) · [Die Grenze eines Netzes ohne versteckte Schicht](?mode=training&ds=kekse&n1=0&ep=300)

## Aufbau eines Netzes

Ein Netz besteht aus Schichten:

- Die **Eingabe** hat zwei Zahlen x₁ und x₂. Bei den Keksen sind das Backzeit und Hitze, jeweils von 0 bis 1.
- Die **versteckte Schicht** besteht aus Neuronen. Sie heißt „versteckt“, weil man von außen nur Eingabe und Ausgabe sieht. Es kann auch zwei solche Schichten geben.
- Die **Ausgabe** ist ein Neuron. Es liefert eine Zahl zwischen 0 und 1.

Jede Verbindung hat ein **Gewicht** w. Jedes Neuron nach der Eingabe hat außerdem einen **Bias** b. Ein Neuron rechnet:

z = w₁ · a₁ + w₂ · a₂ + … + b

Dabei sind a₁, a₂, … die Zahlen, die in das Neuron hineingehen. Danach formt eine **Aktivierungsfunktion** aus z die Ausgabe. Kennst du aus dem einzelnen Neuron den Schwellenwert S? Dann gilt b = −S.

Die Kurzschreibweise **2-4-1** heißt: 2 Eingaben, 4 versteckte Neuronen, 1 Ausgabe.

**Werte zählen:** Jedes Neuron hat ein Gewicht je Eingang und einen Bias.

| Netz | Rechnung | Werte |
|---|---|---|
| 2-4-1 | 4 · 3 + 1 · 5 | 17 |
| 2-3-1 | 3 · 3 + 1 · 4 | 13 |

[Netz 2-4-1](?mode=vor&n1=4) · [Netz 2-3-1](?mode=vor&n1=3) · [Zwei versteckte Schichten: 2-3-2-1](?mode=vor&ds=ufer&n1=3&n2=2&px=0.2&py=0.6&sel=2.0)

## Vorwärtsrechnen: ein Beispiel

Beim **Vorwärtsrechnen** läuft die Rechnung von der Eingabe zur Ausgabe. Zuerst wird jede Eingabe umgerechnet: 4 · x − 2. So liegen die Zahlen um 0 herum.

Die [Standardansicht](?mode=vor) zeigt das Netz 2-4-1 nach 300 Epochen Training. Der gewählte Punkt ist (0,65 | 0,4). Daraus werden die Eingaben 0,6 und −0,4.

**Erstes verstecktes Neuron** (gerundet: w₁ = −3,15, w₂ = −4,26, b = −3,87):

z = −3,15 · 0,6 + (−4,26) · (−0,4) − 3,87 ≈ −4,06

Die Aktivierung ist hier **tanh**. Sie liefert Werte zwischen −1 und 1. Es ist tanh(−4,06) ≈ −0,999. Für die versteckten Neuronen kannst du auch **ReLU** (negative Werte werden 0) oder **Sigmoid** wählen. Die anderen drei versteckten Neuronen liefern etwa 0,267, 0,702 und 0,990.

**Ausgabe-Neuron** (Gewichte −5,17, −2,63, −2,97, 5,46 und b = −4,42):

z = 5,17 − 0,70 − 2,08 + 5,41 − 4,42 ≈ 3,38

Die Ausgabe ist immer ein **Sigmoid**: y = 1 / (1 + e^(−z)) ≈ 0,97. Ab 0,5 zählt die Ausgabe als 1. Hier heißt das: „gelungen“.

[Jedes Neuron antippen und nachrechnen](?mode=vor) · [Dasselbe Netz ohne Training](?mode=vor&vt=start&sel=1.0)

## Training: Schritt für Schritt besser

Am Anfang sind Gewichte und Bias **zufällig**. Sie kommen aus einer **Startnummer** von 1 bis 6. Gleiche Einstellungen ergeben im selben Browser immer dasselbe Ergebnis.

Beim **Training** passiert immer wieder dies:

1. Das Netz rechnet für Trainingspunkte die Ausgabe aus.
2. Man misst den **Fehler**: Wie weit liegt die Ausgabe vom Soll (0 oder 1) entfernt?
3. Alle Gewichte und Bias-Werte werden ein wenig geändert, sodass der Fehler kleiner wird.

Geändert wird immer nach fünf Punkten (**Mini-Batch**). Ein Durchgang durch alle Trainingspunkte heißt **Epoche**. Niemand programmiert, was ein einzelnes Neuron tun soll. Die Werte entstehen allein durch diese Rechenschritte.

Es gibt zwei Sorten Punkte. Mit den **Trainingspunkten** wird gerechnet. Die **Testpunkte** kommen im Training nicht vor. Sie zeigen, ob das Netz auch zu neuen Daten passt.

[Kekse: Training starten](?mode=training&ds=kekse&n1=4&n2=0&lr=1&sd=1&ep=0) · [Nach 30 Epochen](?mode=training&ds=kekse&ep=30) · [Flussufer: kurvige Grenze](?mode=training&ds=ufer&n1=4&ep=300)

## Versuche mit den Einstellungen

Manche Werte wählt man selbst, vor dem Training. Sie heißen **Hyperparameter**: Zahl der Neuronen, Zahl der Schichten, Lernrate, Aktivierungsfunktion, Epochen und Startnummer. Die **Lernrate** legt fest, wie groß ein Änderungsschritt ist.

In der Ansicht „Versuche“ ist immer nur eine Einstellung verschieden. Jedes Netz wird 200 Epochen trainiert. Die Kekse haben je 40 Trainings- und Testpunkte.

**Zahl der versteckten Neuronen** (Startnummer 2, Lernrate 1):

| Neuronen | 0 | 1 | 2 | 3 | 4 | 6 |
|---|---|---|---|---|---|---|
| Training richtig | 20 | 28 | 36 | 39 | 40 | 40 |
| Test richtig | 22 | 22 | 31 | 32 | 34 | 36 |

**Lernrate** (3 Neuronen, Startnummer 1):

| Lernrate | 0,01 | 0,1 | 1 | 3 | 10 | 30 |
|---|---|---|---|---|---|---|
| Training richtig | 25 | 39 | 40 | 40 | 40 | deutlich weniger |
| Test richtig | 28 | 34 | 34 | 35 | etwa 35 | deutlich weniger |

[Versuch mit Neuronen](?mode=versuch&ds=kekse&hy=n1&hs=2) · [Versuch mit der Lernrate](?mode=versuch&ds=kekse&hy=rate&hs=5)

Zu kleine Schritte kommen kaum voran. Zu große Schritte springen über gute Werte hinweg. Bei Lernrate 30 springen die Gewichte am Anfang weit weg. Danach ist die Steigung fast 0, und der Fehler bleibt hoch: Es sind deutlich weniger Punkte richtig. Schon winzige Rundungsunterschiede zwischen zwei Browsern können andere Zahlen ergeben. Beispiel mit 4 Neuronen nach 100 Epochen: [Das Training bleibt hängen](?mode=training&ds=kekse&n1=4&lr=30&ep=100).

## Überanpassung

Jetzt enthalten die Daten Fehler: Von 30 Trainingspunkten sind 4 absichtlich **falsch beschriftet**. Die 40 Testpunkte stimmen. Zwei Netze werden verglichen: ein kleines (2-3-1, 13 Werte) und ein großes (2-8-8-1, 105 Werte).

| | Training richtig | Test richtig |
|---|---|---|
| Klein, Epoche 30 | 23 von 30 | 35 von 40 |
| Groß, Epoche 30 | 26 von 30 | 36 von 40 |
| Klein, Epoche 1000 | 26 von 30 | 40 von 40 |
| Groß, Epoche 1000 | 30 von 30 | 28 von 40 |

Das große Netz macht am Ende im Training keinen Fehler mehr. Es hat aber auch die falschen Punkte nachgebildet. Bei neuen Punkten ist es deshalb schlechter. Das heißt **Überanpassung**.

Der Testfehler des großen Netzes ist nach Epoche 40 am kleinsten (etwa 0,056). Danach steigt er, bis Epoche 1000 auf etwa 0,208. Man kann darum **rechtzeitig aufhören** (**Early Stopping**).

[Epoche 30](?mode=ueber&ep=30) · [Epoche 1000](?mode=ueber&ep=1000)

## Für Fortgeschrittene (Oberstufe)

Die Simulation nutzt den **mittleren quadratischen Fehler**. Für jeden Punkt bildet man (y − t)². Dabei ist y die Ausgabe und t das Soll. Dann nimmt man den Mittelwert über alle Punkte.

### Gradient Descent

**Gradient Descent** (Abstieg entlang der Steigung) ändert jedes Gewicht so:

neues Gewicht = altes Gewicht − Lernrate · Steigung

Die **Steigung** sagt, wie sich der Fehler ändert, wenn man dieses eine Gewicht ein wenig vergrößert. Ist sie positiv, wird das Gewicht kleiner. Ist sie negativ, wird es größer.

Die Ansicht „Ein Gewicht“ hält alle anderen Werte fest. Die Fehlerkurve hat dort zwei Täler, ein flacheres links und ein tieferes rechts. Weil sich nur ein Gewicht ändert, sind dort viel größere Lernraten nötig als im Training. Die Zahlen lassen sich nicht vergleichen.

- Start −1, Lernrate 10: Das Gewicht bleibt im flacheren Tal. [Ansehen](?mode=gewicht&gw=-1&gl=10&gs=30)
- Start 1, Lernrate 10: Es erreicht das tiefere Tal. [Ansehen](?mode=gewicht&gw=1&gl=10&gs=30)
- Start 1, Lernrate 100: Es springt weit hin und her. [Ansehen](?mode=gewicht&gw=1&gl=100&gs=10)

Gradient Descent findet also nicht immer die beste Lösung. In einem großen Netz ändern sich alle Gewichte gleichzeitig.

### Backpropagation

Für jeden Schritt braucht man die Steigung zu **jedem** Gewicht und Bias. **Backpropagation** (Rückwärtsrechnen des Fehlers) berechnet sie mit der **Kettenregel**, Schicht für Schicht von hinten nach vorn.

Für ein Gewicht am Ausgabe-Neuron und einen Punkt gilt:

Steigung = 2 · (y − t) · y · (1 − y) · a

Dabei ist a die Zahl, die über dieses Gewicht hineingeht. Die Teile gehören zu drei Schritten: Fehler nach Ausgabe, Sigmoid nach Summe, Summe nach Gewicht.

Beispiel: y = 0,8, t = 1, a = 0,5. Dann ist die Steigung 2 · (−0,2) · 0,8 · 0,2 · 0,5 = −0,032. Die Steigung ist negativ, das Gewicht wird also größer.

Für die versteckten Schichten verwendet man die Zwischenergebnisse der Schicht danach weiter. So muss nichts doppelt gerechnet werden.

**Validierungsdaten:** Wer die Einstellungen nach dem Testfehler aussucht, passt sie an die Testdaten an. Dann sind diese nicht mehr neu. In der Praxis nimmt man dafür eigene **Validierungsdaten**. Die Testdaten bleiben bis zum Schluss unbenutzt.

## So benutzt du die Simulation

Wähle oben bei **Ansicht** ein Thema: **Vorwärtsrechnen** (Punkt und Neuron antippen), **Training** (mit +1, +10 und +100 Epochen weitergehen), **Ein Gewicht** (mit „Weiter“ bergab gehen), **Versuche** (Netze vergleichen), **Überanpassung** (Epoche antippen) und **Üben** (12 Aufgabenarten auf zwei Niveaus). [Zur ersten Aufgabe](?mode=ueben&qn=1)

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Werte zählen.** Wie viele Gewichte und Bias-Werte hat das Netz 2-6-1? [Zur Kontrolle](?mode=vor&n1=6&_hide=1)

<details>
<summary>Lösung</summary>

6 · 3 + 1 · 7 = **25**.
</details>

**2. Ein Neuron nachrechnen.** Der Punkt ist (0,1 | 0,5). Rechne zuerst beide Eingaben um. Berechne dann z für das erste versteckte Neuron. Die Gewichte und den Bias liest du im Bild ab. [Zur Kontrolle](?mode=vor&px=0.1&py=0.5&sel=0.0&_hide=1)

<details>
<summary>Lösung</summary>

Eingaben: −1,6 und 0. z = −3,15 · (−1,6) + (−4,26) · 0 − 3,87 ≈ **1,17**. tanh(z) ≈ **0,83**.
</details>

**3. Erst vorhersagen, dann prüfen.** Tomaten sollen nach Röte und Weichheit sortiert werden. Das Netz hat **keine** versteckte Schicht. Wie viele der 40 Testpunkte sind nach 30 Epochen wohl richtig? [Zur Kontrolle](?mode=training&ds=tomaten&n1=0&ep=0&_hide=1)

<details>
<summary>Lösung</summary>

**Alle 40**, auch alle 40 Trainingspunkte. Bei den Tomaten reicht eine Gerade. Schon nach 10 Epochen stimmt alles.
</details>

**4. Erst vorhersagen, dann prüfen.** Ein Netz für die Kekse ist noch nicht trainiert. Wie viele der 40 Trainingspunkte ordnet es richtig ein: fast keinen, etwa die Hälfte oder fast alle? [Zur Kontrolle](?mode=training&ds=kekse&ep=0&_hide=1)

<details>
<summary>Lösung</summary>

**21 von 40**, also etwa die Hälfte. Die Startwerte sind zufällig. Nach 10 Epochen sind es 37.
</details>

**5. Netz bauen.** Baue ein Netz mit einer versteckten Schicht und zusammen 21 Werten. [Zur Aufgabe](?mode=ueben&qn=18&_hide=1)

<details>
<summary>Lösung</summary>

**2-5-1**: 5 · 3 + 1 · 6 = 21.
</details>

**6. Ein Schritt bergab.** Lies Gewicht, Steigung und Lernrate ab. Berechne das neue Gewicht. [Zur Kontrolle](?mode=gewicht&gw=-5&gl=10&_hide=1)

<details>
<summary>Lösung</summary>

−5 − 10 · (−0,041) ≈ **−4,59**. Die Steigung ist negativ, also wird das Gewicht größer.
</details>

**Erhöhtes Niveau**

**7. Ausgabe-Neuron.** Der Punkt ist (0,9 | 0,9). Berechne z und y des Ausgabe-Neurons aus den Zahlen im Bild. Wie wird der Punkt eingeordnet? [Zur Kontrolle](?mode=vor&px=0.9&py=0.9&sel=1.0&_hide=1)

<details>
<summary>Lösung</summary>

z = 5,17 − 2,63 + 2,97 − 5,46 − 4,42 ≈ **−4,37**. y = 1 / (1 + e^(4,37)) ≈ **0,012**. Das ist kleiner als 0,5: **misslungen**.
</details>

**8. Mittlerer quadratischer Fehler.** Zwei Punkte: Ausgabe 0,8 bei Soll 0 und Ausgabe 0,3 bei Soll 1. Wie groß ist der Fehler? [Zur Aufgabe](?mode=ueben&qn=9&_hide=1)

<details>
<summary>Lösung</summary>

((0,8 − 0)² + (0,3 − 1)²) : 2 = (0,64 + 0,49) : 2 = **0,565**.
</details>

**9. Steigung von Hand.** Ein Ausgabe-Neuron liefert y = 0,6, das Soll ist 0, am Gewicht geht a = 1 hinein. Berechne die Steigung. Beantworte dann die Aufgabe in der Simulation. [Zur Aufgabe](?mode=ueben&qn=23&_hide=1)

<details>
<summary>Lösung</summary>

2 · 0,6 · 0,6 · 0,4 · 1 = **0,288**. Die Steigung ist positiv, das Gewicht wird kleiner. In der Aufgabe: Backpropagation berechnet die Steigung des Fehlers für jedes Gewicht, von hinten nach vorn.
</details>

**10. Erst vorhersagen, dann prüfen.** Sechs gleich gebaute Netze lernen die Sockenpaare. Nur die Startgewichte sind verschieden. Haben am Ende alle dasselbe Testergebnis? [Zur Kontrolle](?mode=versuch&ds=socken&hy=seed&_hide=1)

<details>
<summary>Lösung</summary>

**Nein.** Im Training sind es 39 oder 40 von 40, im Test **31 bis 36** von 40. Das Ergebnis hängt vom Start ab.
</details>

**11. Erst vorhersagen, dann prüfen.** Flussufer, 3 versteckte Neuronen: Welche Aktivierung liefert hier nach 200 Epochen das beste Testergebnis: tanh, ReLU oder Sigmoid? [Zur Kontrolle](?mode=versuch&ds=ufer&hy=kind&_hide=1)

<details>
<summary>Lösung</summary>

**tanh** mit 39 von 40 Testpunkten. Sigmoid schafft 32, ReLU 31. Das gilt für diese Daten und diesen Start, nicht allgemein.
</details>

**12. Rechtzeitig aufhören.** Lies die Tabelle. Nach welcher Epoche passt das Netz am besten zu neuen Daten? [Zur Aufgabe](?mode=ueben&qn=10&_hide=1)

<details>
<summary>Lösung</summary>

Nach Epoche **100**. Dort ist der Testfehler am kleinsten (0,22). Danach sinkt nur noch der Trainingsfehler.
</details>

**13. Erst vorhersagen, dann prüfen.** Ein Gewicht startet bei −3, die Lernrate ist 10. In welchem Tal landet es? Vermute zuerst. Decke dann auf und tippe auf „Ende“. [Zur Kontrolle](?mode=gewicht&gw=-3&gl=10&_hide=1)

<details>
<summary>Lösung</summary>

Im **flacheren** Tal bei etwa −1,5. Der Fehler bleibt bei etwa 0,180. Im tieferen Tal wären es etwa 0,026.
</details>

## Unplugged: Das Menschen-Netz

Fünf Kinder bilden ein Netz 2-2-1: zwei Eingaben, zwei versteckte Neuronen, eine Ausgabe. An jeder Schnur hängt ein Zettel mit einem Gewicht. Jedes Neuron-Kind hat einen Bias-Zettel. Es rechnet die Summe und gibt 1 weiter, wenn sie mindestens 0 ist, sonst 0. Danach ändert die Gruppe einen Zettel und prüft alle Testfälle neu. Wird die Zahl der Fehler kleiner, bleibt die Änderung. Die Stufe mit 0 und 1 ist einfacher als in der Simulation. Dort sind die Übergänge weich, damit man Steigungen berechnen kann.

## Grenzen des Modells

- Die Netze hier haben höchstens gut hundert Werte. Große Netze haben Millionen bis Milliarden Gewichte.
- Für Bilder und Texte nutzt man andere Bauformen. Das Grundprinzip bleibt: Fehler messen, Gewichte ein wenig ändern.
- Alle Daten sind erfunden. Ein gutes Testergebnis hier sagt nichts über andere Daten.
- Netze übernehmen Fehler und Schieflagen aus den Trainingsdaten.
- Bei Entscheidungen über Menschen müssen Menschen Daten und Ergebnisse prüfen.

## Für Lehrkräfte

**Einsatz:** Aufbau, Werte zählen und Training anschauen gehen ab Klasse 7. Versuche und Überanpassung passen zur Mittelstufe. Fehlerfunktion, Gradient Descent, Backpropagation und Validierungsdaten gehören in die Oberstufe.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Beschreiben eines Lernverfahrens, das Modellieren mit Zahlen, das planvolle Untersuchen von Einstellungen, das Bewerten von Ergebnissen und das Nachdenken über Grenzen eines Modells.

**Verlauf:** Kekse und Aufbau (Aufgaben 1, 2, 5), dann Training (3, 4). Danach Versuche und Überanpassung (10, 11, 12). Zum Schluss Gradient Descent und Backpropagation (6 bis 9, 13).

**Fehlvorstellungen:**

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Jemand programmiert, was jedes Neuron tun soll.“ | Die Startwerte sind zufällig, die Aufteilung entsteht durch Rechenschritte. | [Training ab Epoche 0](?mode=training&ds=kekse&ep=0) |
| „Mehr Neuronen sind immer besser.“ | Das große Netz ist am Ende im Test schlechter als das kleine. | [Überanpassung](?mode=ueber&ep=1000) |
| „Länger trainieren ist immer besser.“ | Der Testfehler sinkt erst und steigt dann wieder. | [Kurven bis Epoche 1000](?mode=ueber&ep=1000) |
| „Große Schritte führen schneller ans Ziel.“ | Bei Lernrate 30 bleibt der Fehler groß. | [Lernrate 30](?mode=training&ds=kekse&n1=4&lr=30&ep=100) |
| „Das Training findet immer die beste Lösung.“ | Das Ergebnis hängt vom Start ab. | [Im flacheren Tal](?mode=gewicht&gw=-1&gl=10&gs=30) |

**Differenzierung:** Gruppen mit wenig Vorwissen beschreiben die Karten und Fehlerkurven in Worten und spielen das Menschen-Netz. Schnelle Gruppen rechnen ein ganzes Netz von Hand nach, planen eigene Versuche und leiten die Steigungsformel her.

**Merksatz:** Ein neuronales Netz besteht aus Schichten von Neuronen. Training ändert Gewichte und Bias in kleinen Schritten, damit der Fehler sinkt. Ob das Netz auch zu neuen Daten passt, zeigen erst zusätzliche Punkte.
