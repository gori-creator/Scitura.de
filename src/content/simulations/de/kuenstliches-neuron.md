---
description: "Künstliches Neuron und Perzeptron: Eingaben, Gewichte und Schwellenwert einstellen, Trenngerade, Lernregel Schritt für Schritt, XOR, Aktivierungsfunktionen, Aufgaben."
---

## Nimmst du den Schirm mit?

Morgens schaust du aus dem Fenster. Regnet es? Sind dunkle Wolken da? Fährst du mit dem Auto? Aus drei Antworten wird eine Entscheidung: Schirm mitnehmen oder nicht.

Ein **künstliches Neuron** macht so etwas mit Zahlen. Jede Antwort ist eine **Eingabe**: 1 heißt ja, 0 heißt nein. Jede Eingabe zählt unterschiedlich viel. Das Neuron rechnet alles zusammen und vergleicht das Ergebnis mit einer Grenze. [Das Regenschirm-Neuron ansehen](?mode=neuron&sz=schirm&in=100&w1=1&w2=1&w3=-2&ws=1)

So liest du das Bild: Links stehen die Eingaben, an den Verbindungen die Gewichte, im Kreis Summe und Schwellenwert, rechts die Ausgabe.

[Alle drei Eingaben auf 1 setzen](?mode=neuron&sz=schirm&in=111&w1=1&w2=1&w3=-2&ws=1)

## Eingaben, Gewichte, Schwellenwert

- Ein **Gewicht** w sagt, wie stark eine Eingabe zählt.
- Die **Summe** ist w₁ · x₁ + w₂ · x₂ + w₃ · x₃. Dabei sind x₁, x₂ und x₃ die Eingaben.
- Der **Schwellenwert** S ist die Grenze.
- Die **Ausgabe** ist 1, wenn die Summe mindestens so groß wie S ist (Summe ≥ S). Sonst ist sie 0.

Beim Schirm gilt w₁ = 1, w₂ = 1, w₃ = −2 und S = 1. Bei Regen ist die Summe 1. Sie erreicht S, also kommt der Schirm mit. Mit dem Auto und bei Regen ist die Summe 1 − 2 = −1. Der Schirm bleibt da. Ein **negatives Gewicht** bremst.

[Regen und Auto](?mode=neuron&sz=schirm&in=101&w1=1&w2=1&w3=-2&ws=1)

Die Ansicht „Ein Neuron“ hat vier Beispiele. Alle Geschichten sind erfunden.

| Beispiel | Ausgabe 1 heißt | Eingaben |
|---|---|---|
| Flurlicht | Licht an | dunkel, Bewegung, Schalter auf „aus“ |
| Regenschirm | Schirm mitnehmen | Regen, Wolken, Auto |
| Abstimmung | Ausflug findet statt | drei Personen |
| Türalarm | Alarm | Anlage scharf, Tür offen, Fenster offen |

## Selbst ein Neuron einstellen

Drei Eingaben ergeben acht Fälle. Ein Neuron passt erst, wenn alle acht stimmen. Ändere die Gewichte und den Schwellenwert und beobachte die Tabelle. Tippe einen Fall an, um seine Rechnung zu sehen.

- [Den Regenschirm von Null aus einstellen](?mode=neuron&sz=schirm&in=100&w1=0&w2=0&w3=0&ws=1)
- [Die Abstimmung untersuchen](?mode=neuron&sz=stimmen&in=110&w1=1&w2=1&w3=1&ws=2)

Sag zuerst voraus: Du erhöhst nur S. Gibt es die Ausgabe 1 dann öfter oder seltener? Probiere es aus.

## Die Trenngerade

Mit zwei Eingaben kann man jedes Beispiel als Punkt zeichnen: x₁ nach rechts, x₂ nach oben. Die Punkte mit Soll 1 und mit Soll 0 sehen verschieden aus. **Soll** ist die gewünschte Ausgabe.

Alle Punkte, bei denen die Summe genau S ist, bilden eine gerade Linie. Das ist die **Trenngerade**. Auf der einen Seite gibt das Neuron 1 aus, auf der anderen 0. Der Pfeil zeigt zur Seite mit der 1. Falsche Punkte sind eingekreist.

- Die Gewichte **drehen** die Gerade.
- Der Schwellenwert **verschiebt** sie.

[Pflanze gießen: eine passende Gerade](?mode=gerade&sg=pflanze&g1=-1&g2=1&gs=0.2) · [Zwei Ausreißer unter den Tomaten](?mode=gerade&sg=ausreisser&g1=0&g2=1&gs=0.5)

Punktmengen wie UND oder ODER bestehen nur aus vier Punkten. Bei UND soll nur der Punkt (1 | 1) die Ausgabe 1 haben. Bei ODER sind es drei Punkte. Die Werte bei „Tomaten“ und „Pflanze gießen“ liegen zwischen 0 und 1 und sind erfunden.

## Die Lernregel: Das Neuron wird aus Beispielen eingestellt

Bisher hast du die Werte selbst gewählt. Ein Verfahren kann das auch. Es heißt **Perceptron Learning Rule** (Lernregel für das Perzeptron). Ein Neuron mit dieser Regel nennt man **Perzeptron**.

Die Beispiele kommen nacheinander. Für jedes rechnet das Neuron die Ausgabe aus und vergleicht sie mit dem Soll.

- **Fehler** = Soll − Ausgabe. Er ist −1, 0 oder 1.
- Neues Gewicht = altes Gewicht + Lernrate · Fehler · Eingabe.
- Neuer Schwellenwert = alter Schwellenwert − Lernrate · Fehler.

Ist die Ausgabe richtig, ist der Fehler 0. Dann bleibt alles gleich. Die **Lernrate** legt fest, wie groß ein Schritt ist. Ein Durchgang durch alle Beispiele heißt **Runde** oder **Epoche**. Das Verfahren hört nach einer Runde ohne Fehler auf, spätestens nach 20 Runden.

Ein Beispiel aus UND mit Lernrate 0,5: Die Werte sind w₁ = w₂ = 0 und S = 0,5. Der Punkt (1 | 1) soll 1 ergeben. Die Summe ist 0, die Ausgabe 0, der Fehler 1. Danach gilt w₁ = w₂ = 0,5 und S = 0.

[Diesen Schritt ansehen](?mode=lernen&sg=und&lr=0.5&sv=null&st=4) · [Die neuen Werte](?mode=lernen&sg=und&lr=0.5&sv=null&st=5) · [Ganz bis zum Ende](?mode=lernen&sg=und&lr=0.5&sv=null&st=999)

| Aufgabe (Start alles 0, Lernrate 0,5) | Fehler je Runde | Ende |
|---|---|---|
| UND | 2, 3, 3, 2, 1, 0 | w₁ = 1, w₂ = 0,5, S = 1,5 |
| ODER | 2, 2, 1, 0 | w₁ = 0,5, w₂ = 0,5, S = 0,5 |

Die Fehler sinken nicht immer. Bei UND macht Runde 2 mehr Fehler als Runde 1.

## Startwerte und Lernrate

Die Startwerte sind fest, es gibt keinen Zufall. „Alles 0“ oder ein **ungünstiger** Start mit w₁ = −1, w₂ = 0,5 und S = 0,5. Bei UND und ungünstigem Start hängt die Dauer von der Lernrate ab.

| Lernrate | 0,1 | 0,5 | 1 |
|---|---|---|---|
| UND, Runden | 14 | 8 | 7 |
| NICHT-UND, Runden | 13 | 6 | 7 |

[NICHT-UND mit Lernrate 0,5](?mode=lernen&sg=nund&lr=0.5&sv=schief&st=999) · [NICHT-UND mit Lernrate 1](?mode=lernen&sg=nund&lr=1&sv=schief&st=999)

Eine größere Lernrate ist also nicht immer besser. Beim Start mit lauter Nullen ändert die Lernrate nur den Maßstab: Gewichte und Schwellenwert werden größer oder kleiner, der Ablauf bleibt gleich.

## XOR: Wenn eine Gerade nicht reicht

Ein Treppenlicht mit zwei Schaltern soll brennen, wenn **genau ein** Schalter auf 1 steht. Diese Regel heißt **XOR** (entweder – oder). Im Diagramm liegen gleiche Ausgaben über Kreuz. Keine Gerade trennt sie. Ein einzelnes Neuron schafft höchstens 3 von 4 Fällen.

[Selbst mit einer Geraden probieren](?mode=gerade&sg=xor&g1=1&g2=1&gs=0.5) · [Die Lernregel dreht sich im Kreis](?mode=lernen&sg=xor&lr=0.5&sv=null&st=999)

Auch mehr Runden helfen nicht: Bei Start 0 und Lernrate 0,5 beginnt Runde 4 mit denselben Werten wie Runde 3. Ab da wiederholt sich alles.

**Drei Neuronen** schaffen es:

1. Neuron A berechnet ODER: Gewichte 1 und 1, S = 0,5.
2. Neuron B berechnet UND: Gewichte 1 und 1, S = 1,5.
3. Das Ausgabe-Neuron bekommt die Ausgaben von A und B: Gewichte 1 und −1, S = 0,5.

Das heißt: „ODER, aber nicht UND“. [Die drei Neuronen ausprobieren](?mode=netz&nt=xor&nx=10)

## Für Fortgeschrittene (Oberstufe)

### Die Gleichung der Trenngeraden

Auf der Geraden gilt w₁ · x₁ + w₂ · x₂ = S. Für w₂ ≠ 0 löst man nach x₂ auf:

x₂ = S / w₂ − (w₁ / w₂) · x₁

Der Achsenabschnitt ist S / w₂, die Steigung −w₁ / w₂. Ist w₂ = 0, steht die Gerade senkrecht. Sind beide Gewichte 0, gibt es keine Gerade.

Statt des Schwellenwerts schreibt man oft den **Bias** b = −S. Dann lautet die Bedingung: Summe + b ≥ 0. Der Bias lässt sich wie ein weiteres Gewicht behandeln.

### Aktivierungsfunktionen

Setze z = Summe − S. Die **Aktivierungsfunktion** macht aus z die Ausgabe.

| Funktion | Ausgabe | Steigung |
|---|---|---|
| Stufe | 1 für z ≥ 0, sonst 0 | 0, an der Sprungstelle nicht definiert |
| Sigmoid | a = 1 / (1 + e^(−z)) | a · (1 − a) |
| ReLU | z für z > 0, sonst 0 | 1 für z > 0, 0 für z < 0 |

[Stufenfunktion](?mode=kurve&ak=step&z=0) · [Sigmoid bei z = 0](?mode=kurve&ak=sigmoid&z=0) · [ReLU](?mode=kurve&ak=relu&z=2)

Bei z = 0 liefert die Sigmoidfunktion 0,5. Dort hat sie ihre größte Steigung, nämlich 0,25.

### Warum die Steigung wichtig ist

Große Netze lernen mit **Gradient Descent** (auf Deutsch Gradientenabstieg). Man ändert ein Gewicht ein wenig in die Richtung, in der der Fehler kleiner wird. Diese Richtung liest man an der Steigung ab. Die Stufenfunktion hat fast überall die Steigung 0. Eine kleine Änderung bewirkt dort meist gar nichts. Sigmoid und ReLU liefern dagegen eine brauchbare Richtung, ReLU allerdings nur für z > 0.

### Konvergenzsatz und Geschichte

Für das Perzeptron gibt es den **Konvergenzsatz**: Sind die Daten linear trennbar, findet die Lernregel nach endlich vielen Änderungen eine trennende Gerade. Sind sie nicht trennbar, gilt der Satz nicht. Welche Gerade herauskommt, hängt von Start, Lernrate und Reihenfolge ab.

Frank Rosenblatt stellte das Perzeptron 1957/58 vor. Marvin Minsky und Seymour Papert beschrieben 1969 die Grenzen des einzelnen Perzeptrons.

## So benutzt du die Simulation

Wähle oben bei **Ansicht** ein Thema: **Ein Neuron** (Eingaben antippen, Gewichte einstellen), **Trenngerade** (Gerade drehen und verschieben), **Lernregel** (mit „Nächster Schritt“ Beispiel für Beispiel rechnen), **Drei Neuronen** (XOR oder „beide gleich“), **Aktivierung** (Funktionen vergleichen) und **Üben** (12 Aufgabenarten auf zwei Niveaus). [Zur ersten Aufgabe](?mode=ueben&qn=1)

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vorhersagen, dann prüfen.** w₁ = 2, w₂ = 3, w₃ = −1,5, S = 1. Die Eingaben sind 1, 0, 1. Wie groß ist die Summe? Was gibt das Neuron aus? [Zur Kontrolle](?mode=neuron&sz=stimmen&in=101&w1=2&w2=3&w3=-1.5&ws=1&_hide=1)

<details>
<summary>Lösung</summary>

2 · 1 + 3 · 0 + (−1,5) · 1 = 0,5. Das ist kleiner als 1, also **Ausgabe 0**.
</details>

**2. Flurlicht reparieren.** Das Licht soll angehen, wenn es dunkel ist und sich jemand bewegt. Steht der Schalter auf „aus“, bleibt es aus. Eingestellt ist w₁ = 1, w₂ = 1, w₃ = 0, S = 2. Welcher Fall ist falsch? Was änderst du? [Zur Simulation](?mode=neuron&sz=licht&in=000&w1=1&w2=1&w3=0&ws=2&_hide=1)

<details>
<summary>Lösung</summary>

Falsch ist der Fall **1 1 1**: Das Licht geht trotz Schalter an. Der Schalter braucht ein negatives Gewicht, zum Beispiel **w₃ = −1**.
</details>

**3. Erst vorhersagen, dann prüfen.** NICHT-UND soll nur dann 0 ergeben, wenn beide Eingaben 1 sind. Alle Werte sind 0. Das erste Beispiel ist (0 | 0). Was gibt das Neuron aus? Ändert sich danach etwas? [Zur Kontrolle](?mode=lernen&sg=nund&lr=0.5&sv=null&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Die Summe ist 0 und erreicht S = 0, also Ausgabe 1. Das Soll ist 1. Es ändert sich **nichts**.
</details>

**4. Tomaten sortieren.** Das Neuron achtet nur auf die Röte: w₁ = 1, w₂ = 0, S = 0,4. Wie viele Tomaten liegen falsch? Finde danach eine Gerade ohne Fehler. [Zur Simulation](?mode=gerade&sg=tomaten&g1=1&g2=0&gs=0.4&_hide=1)

<details>
<summary>Lösung</summary>

**2** unreife Tomaten liegen falsch: (0,4 | 0,2) und (0,5 | 0,3). Zum Beispiel trennt w₁ = 1, w₂ = 1, S = 1 alle Tomaten.
</details>

**5. Selbst einstellen.** Türalarm: Der Alarm geht los, wenn die Anlage scharf ist und Tür oder Fenster offen steht. Stelle das Neuron ein. [Zur Aufgabe](?mode=ueben&qn=24&_hide=1)

<details>
<summary>Lösung</summary>

Zum Beispiel **w₁ = 2, w₂ = 1, w₃ = 1, S = 3**. Die scharfe Anlage zählt doppelt. Allein oder nur mit offener Tür und offenem Fenster wird S nicht erreicht.
</details>

**6. Erst vorhersagen, dann prüfen.** Netz „beide gleich“: A berechnet ODER, B berechnet UND. Das Ausgabe-Neuron hat die Gewichte −1 und 1 und S = −0,5. Was kommt bei den Eingaben 1 und 0 heraus? [Zur Kontrolle](?mode=netz&nt=gleich&nx=10&_hide=1)

<details>
<summary>Lösung</summary>

A gibt 1, B gibt 0. Summe: (−1) · 1 + 1 · 0 = −1. Das ist kleiner als −0,5, also **0**.
</details>

**Erhöhtes Niveau**

**7. Lernregel rechnen.** UND, Lernrate 0,5. Die Werte sind w₁ = 0,5, w₂ = 0,5, S = 0,5. Das Beispiel (0 | 1) soll 0 ergeben. Berechne die neuen Werte. [Zur Kontrolle](?mode=lernen&sg=und&lr=0.5&sv=null&st=8&_hide=1)

<details>
<summary>Lösung</summary>

Summe 0,5, Ausgabe 1, Fehler −1. Neu: w₁ = 0,5, **w₂ = 0**, **S = 1**. w₁ bleibt, weil x₁ = 0 ist.
</details>

**8. Kommazahlen.** Tomaten, Lernrate 0,5, ungünstiger Start: w₁ = −1, w₂ = 0,5, S = 0,5. Die erste Tomate (0,8 | 0,6) ist reif (Soll 1). Berechne Ausgabe und neue Werte. [Zur Kontrolle](?mode=lernen&sg=tomaten&lr=0.5&sv=schief&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Summe −0,8 + 0,3 = −0,5, Ausgabe 0, Fehler 1. Neu: **w₁ = −0,6**, **w₂ = 0,8**, **S = 0**.
</details>

**9. Geradengleichung.** Ein Neuron hat w₁ = 1, w₂ = 2, S = 1,4. Bestimme Achsenabschnitt und Steigung der Trenngeraden. [Zur Kontrolle](?mode=gerade&sg=tomaten&g1=1&g2=2&gs=1.4&_hide=1)

<details>
<summary>Lösung</summary>

Achsenabschnitt 1,4 / 2 = **0,7**. Steigung −1 / 2 = **−0,5**.
</details>

**10. Erst vorhersagen, dann prüfen.** Sigmoid bei z = 2: Liegt die Ausgabe näher bei 0,5 oder bei 1? Berechne sie und die Steigung. [Zur Kontrolle](?mode=kurve&ak=sigmoid&z=2&_hide=1)

<details>
<summary>Lösung</summary>

a = 1 / (1 + e^(−2)) ≈ **0,881**. Steigung a · (1 − a) ≈ **0,105**.
</details>

**11. ReLU.** Die Summe ist um 1,5 kleiner als S. Welche Ausgabe und welche Steigung hat ReLU? Was bedeutet das für Gradient Descent? [Zur Kontrolle](?mode=kurve&ak=relu&z=-1.5&_hide=1)

<details>
<summary>Lösung</summary>

Ausgabe **0**, Steigung **0**. Aus diesem Beispiel ergibt sich dort keine Richtung zum Ändern der Gewichte.
</details>

**12. Lernrate.** ODER mit ungünstigem Start: Sag voraus, ob Lernrate 1 oder 0,1 weniger Runden braucht. Decke die Ergebnisse auf. [Lernrate 0,1](?mode=lernen&sg=oder&lr=0.1&sv=schief&st=0&_hide=1) · [Lernrate 1](?mode=lernen&sg=oder&lr=1&sv=schief&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Mit 0,1 sind es **11** Runden, mit 1 nur **4**. Hier hilft die größere Lernrate. Bei NICHT-UND ist das zwischen 0,5 und 1 anders.
</details>

## Unplugged: Das Menschen-Neuron

Drei Kinder sind Eingaben und zeigen eine Karte mit 0 oder 1. An jeder Schnur hängt ein Zettel mit dem Gewicht. Ein Kind rechnet die Summe, ein weiteres kennt S und hebt bei Ausgabe 1 die Hand. Geht alle acht Fälle durch. Für die Lernregel ändert die Gruppe nach jedem Fehler die Zettel.

## Grenzen des Modells

- Ein künstliches Neuron ist nur **entfernt** an Nervenzellen angelehnt. Nervenzellen arbeiten mit zeitlichen Impulsen und Botenstoffen.
- Es rechnet mit Zahlen: malnehmen, zusammenzählen, vergleichen.
- Ein einzelnes Neuron trennt nur mit einer Geraden (bei mehr Eingaben mit einer Ebene).
- Große Netze haben sehr viele Gewichte und lernen mit Gradient Descent statt mit der Lernregel oben.
- Die Daten sind erfunden und sehr klein. Ob ein Neuron auch Neues richtig einordnet, prüft man mit zusätzlichen Testdaten.
- Bei Entscheidungen über Menschen müssen Menschen Daten und Ergebnisse prüfen.

## Für Lehrkräfte

**Einsatz:** „Ein Neuron“ mit den Alltagsbeispielen geht ab etwa Klasse 5. Trenngerade, Lernregel und drei Neuronen passen zur Mittelstufe. Geradengleichung, Aktivierungsfunktionen und Konvergenzsatz gehören in die Oberstufe.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Modellieren mit Zahlen, das Beschreiben eines Lernverfahrens, das Testen und Bewerten von Ergebnissen und das Nachdenken über Grenzen eines Modells.

**Verlauf:** Regenschirm, dann selbst einstellen (Aufgaben 1, 2 und 5). Danach Trenngerade (4) und Lernregel (3, 7, 8, 12). Dann XOR und das Netz (6). Zum Schluss Gleichung und Aktivierung (9 bis 11).

**Fehlvorstellungen:**

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Das Neuron denkt nach.“ | Es multipliziert, addiert und vergleicht. | [Die Rechnung der Abstimmung](?mode=neuron&sz=stimmen&in=110&w1=1&w2=1&w3=1&ws=2) |
| „Mehr Eingaben auf 1 bringen eher die Ausgabe 1.“ | Ein negatives Gewicht bremst. | [Schirm mit Auto](?mode=neuron&sz=schirm&in=111&w1=1&w2=1&w3=-2&ws=1) |
| „Beim Lernen ändert sich bei jedem Beispiel etwas.“ | Ohne Fehler bleibt alles gleich. | [Richtige Ausgabe](?mode=lernen&sg=und&lr=0.5&sv=null&st=13) |
| „Die Fehler werden in jeder Runde weniger.“ | Ein gelerntes Beispiel kann wieder falsch werden. | [Fehler je Runde bei UND](?mode=lernen&sg=und&lr=0.5&sv=null&st=999) |
| „Mit genug Runden lernt ein Neuron alles.“ | XOR ist mit einer Geraden nicht trennbar. | [XOR nach 20 Runden](?mode=lernen&sg=xor&lr=0.5&sv=null&st=999) |
| „Eine größere Lernrate ist immer besser.“ | Bei NICHT-UND braucht 1 eine Runde mehr als 0,5. | [Lernrate 1](?mode=lernen&sg=nund&lr=1&sv=schief&st=999) |

**Differenzierung:** Gruppen mit wenig Vorwissen bleiben bei den Alltagsbeispielen und spielen das Menschen-Neuron. Schnelle Gruppen suchen mehrere passende Einstellungen, rechnen die Lernregel von Hand und bauen eigene Netze aus drei Neuronen auf Papier.

**Merksatz:** Ein künstliches Neuron gewichtet Eingaben und vergleicht die Summe mit einem Schwellenwert. Die Werte lassen sich aus Beispielen lernen, solange eine Gerade die Gruppen trennen kann.
