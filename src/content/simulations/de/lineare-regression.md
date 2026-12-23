---
description: "Lineare Regression: eine Gerade an Punkte anpassen, Fehlerquadrate sehen, Gradientenabstieg verfolgen, Vorhersagen und Überanpassung beurteilen. Mit Aufgaben."
---

## Worum geht es?

Ein Eisstand zählt jeden Tag, wie viele Kugeln er verkauft, und schreibt die Temperatur dazu. Wie viele Kugeln werden morgen bei 23 °C verkauft?

Eine Möglichkeit: Man sucht eine **Gerade**, die möglichst gut zu den Punkten passt, und liest an ihr ab. Die Gerade ist ein kleines **Modell**: Sie fasst die Daten in zwei Zahlen zusammen.

$$\hat y = m \cdot x + b$$

- $m$ ist die **Steigung**: So stark ändert sich die Vorhersage, wenn $x$ um 1 wächst.
- $b$ ist der **Achsenabschnitt**: der Wert bei $x = 0$.
- $\hat y$ (gesprochen: y Dach) ist der vorhergesagte Wert, $y$ der gemessene.

Wenn ein Computer die beiden Zahlen selbst aus Daten bestimmt, sagt man: Er **lernt** ein Modell. Die lineare Regression ist das einfachste Beispiel dafür. Alle Daten in der Simulation sind erfunden.

[Die Gerade selbst einstellen](?mode=fehler&ds=eis&m=3&b=20) · [Sonnenblume wächst](?mode=fehler&ds=blume&m=1&b=20)

## Wann ist eine Gerade gut?

Für jeden Punkt misst man, wie weit er **senkrecht** von der Geraden entfernt ist. Diese **Abweichung** ist $y - \hat y$. Punkte über der Geraden haben eine positive, Punkte darunter eine negative Abweichung.

Damit sich positive und negative Werte nicht aufheben, **quadriert** man jede Abweichung. Man kann sie als Quadrate zeichnen. Der **mittlere quadratische Fehler** (englisch *mean squared error*, MSE) ist der Mittelwert dieser Quadrate:

$$\text{MSE} = \frac{1}{n} \sum_{i=1}^{n} (y_i - \hat y_i)^2$$

Die **beste Gerade** ist die mit dem kleinsten MSE. Zwei Dinge überraschen viele:

- Die beste Gerade muss **keinen einzigen Punkt** genau treffen. Eine Gerade durch drei Punkte kann viel schlechter sein.
- Ihr Fehler ist **nicht 0**, weil die Punkte nicht alle auf einer Geraden liegen.

[Drei Punkte treffen und doch schlecht](?mode=fehler&ds=eis&m=10&b=-100&best=1) · [Die beste Gerade](?mode=fehler&ds=eis&m=5.2&b=-21&best=1)

## Die direkte Formel

Für eine Gerade gibt es eine Formel. Sie heißt **Methode der kleinsten Quadrate**:

$$m = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sum (x_i - \bar x)^2}, \qquad b = \bar y - m \cdot \bar x$$

$\bar x$ und $\bar y$ sind die Mittelwerte. Die beste Gerade geht also durch den **Schwerpunkt** $(\bar x\,|\,\bar y)$. Ausgleichsgeraden beim Messen behandelt ausführlich die Physik-Simulation „Messen und Messunsicherheit“; dort stehen Messfehler und Fehlerbalken im Mittelpunkt. Hier geht es um das **Lernen**.

## Gradientenabstieg: schrittweise bergab

Große Modelle haben Millionen Zahlen, dafür gibt es keine Formel. Man ändert die Zahlen **in kleinen Schritten** so, dass der Fehler sinkt. Das heißt **Gradientenabstieg**.

Die Simulation rechnet dafür mit einer verschobenen Achse $u = (x - \bar x)/s$ (**zentrieren** und in größeren Einheiten messen) und dem Modell $\hat y = c + w \cdot u$. Zu jedem Paar $(w, c)$ gehört eine Gerade und ein Fehler. Trägt man alle Paare auf, entsteht eine Landschaft mit einem Tal. Die Karte zeigt sie mit **Höhenlinien**.

Ein Schritt geht so:

```
g_c = 2 / n * sum(predicted[i] - y[i])
g_w = 2 / n * sum((predicted[i] - y[i]) * u[i])
c = c - rate * g_c
w = w - rate * g_w
```

Die Werte $g_c$ und $g_w$ sagen, wie steil der Fehler in jeder Richtung **ansteigt**. Man geht in die **Gegenrichtung**. Die Zahl $\eta$ (Eta) heißt **Lernrate** und bestimmt die Schrittlänge.

Warum zentrieren? Ohne Verschieben hängen $w$ und $c$ stark zusammen: Ändert man die Steigung, muss man die Höhe sofort mitändern. Das Tal ist dann lang, schmal und schräg, und der Abstieg kommt kaum voran.

[Die ersten Schritte](?mode=abstieg&ds=eis&lr=0.3&st=2) · [Fast unten](?mode=abstieg&ds=blume&lr=0.6&st=30) · [Ohne Zentrieren](?mode=abstieg&ds=eis&zen=0&lr=0.15&st=30)

## Die Lernrate

- **Zu klein:** Die Richtung stimmt, aber es dauert sehr lange.
- **Passend:** Wenige Schritte bis zum Tal.
- **Zu groß:** Jeder Schritt schießt über das Tal hinaus. Ab einer Grenze wird der Fehler immer größer, der Abstieg **läuft davon**.

Für zentrierte Daten liegt die Grenze in diesen Beispielen bei $\eta = 1$. Allgemein hängt sie von den Daten ab. Größere Schritte sind also **nicht** automatisch schneller.

[Drei Lernraten nebeneinander](?mode=rate&ds=eis&r1=0.05&r2=0.6&r3=1.05) · [Größer ist nicht schneller](?mode=rate&ds=rad&r1=0.2&r2=0.55&r3=0.95)

## Vorhersagen und ihre Grenzen

**Innerhalb** des Bereichs, in dem gemessen wurde, ist die Gerade oft eine brauchbare Schätzung. **Außerhalb** weiß das Modell nichts: Bei 0 °C sagt die Eisgerade eine **negative** Zahl von Kugeln voraus.

Ein **Ausreißer** ist ein Punkt weit weg von den anderen. Weil Abstände quadriert werden, zieht er die Gerade besonders stark zu sich.

**Zusammenhang ist keine Ursache.** An Tagen mit vielen verkauften Eiskugeln werden auch viele Sonnenbrillen verkauft. Das Eis macht keine Sonnenbrillen: Beides hängt an der Wärme.

[Im Datenbereich](?mode=vorhersage&fall=bereich&ds=eis&xv=23) · [Außerhalb](?mode=vorhersage&fall=bereich&ds=eis&xv=0) · [Ausreißer](?mode=vorhersage&fall=ausreisser&ds=eis&ox=28&oy=40) · [Ursache](?mode=vorhersage&fall=ursache&gem=1)

## Krumme Daten und Überanpassung

Nicht alles ist gerade. Mit einem **Polynom** höheren Grades kann man krumme Verläufe anpassen. Je höher der Grad, desto kleiner der Fehler auf den Punkten, an denen angepasst wurde (**Trainingsdaten**). Auf **neuen** Punkten (Testdaten) wird eine zu biegsame Kurve schlechter: Sie hat auch den Zufall gelernt. Das heißt **Überanpassung**.

Mehr zum Trennen von Training und Test zeigt die Simulation „Trainieren und Testen: Daten machen die KI“. Ein Netz aus vielen Neuronen lernt nach demselben Prinzip, siehe „Neuronales Netz trainieren“.

[Gießen und Wachstum](?mode=kurve&kd=giessen&hg=8) · [Bremsweg](?mode=kurve&kd=brems&hg=8) · [Nur Trainingsdaten](?mode=kurve&kd=strom&hg=8&test=0)

## So benutzt du die Simulation

- **Fehler sehen:** Steigung und Achsenabschnitt einstellen, Quadrate beobachten, die beste Gerade einblenden.
- **Gradientenabstieg:** Schritt für Schritt oder mit Abspielen. Auf die Karte tippen setzt den Start.
- **Lernrate:** drei Werte nebeneinander.
- **Vorhersage und Grenzen:** Datenbereich, Ausreißer (ins Diagramm tippen), Ursache.
- **Krumme Daten:** Grad wählen, auch durch Tippen in die Tabelle.
- **Üben:** zwölf Aufgabenarten auf zwei Niveaus.

## Aufgaben

**Aufgabe 1.** Stelle für die Eisdaten eine Gerade ein, deren MSE unter 60 liegt. [Aufgabe laden](?mode=fehler&ds=eis&m=3&b=20&_hide=1)

<details><summary>Lösung anzeigen</summary>

Zum Beispiel $m = 5$ und $b = -17$. Die beste Gerade ist etwa $y = 5{,}18x - 20{,}77$ mit einem MSE von rund $46{,}1$.

</details>

**Aufgabe 2.** Gegeben sind die Punkte $(1|2)$, $(2|3)$, $(3|7)$. Berechne die beste Gerade und ihren MSE.

<details><summary>Lösung anzeigen</summary>

$\bar x = 2$, $\bar y = 4$. Zähler: $(-1)(-2) + 0 \cdot (-1) + 1 \cdot 3 = 5$. Nenner: $1 + 0 + 1 = 2$. Also $m = 2{,}5$ und $b = 4 - 2{,}5 \cdot 2 = -1$. Die Abweichungen sind $0{,}5$; $-1$; $0{,}5$, die Quadrate zusammen $1{,}5$, der MSE ist $0{,}5$.

</details>

**Aufgabe 3.** Sage voraus: In welche Richtung geht der erste Schritt, wenn die Gerade viel zu tief liegt? [Aufgabe laden](?mode=abstieg&ds=eis&lr=0.3&st=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Alle $\hat y - y$ sind negativ, also ist $g_c$ negativ. Wegen $c - \eta \cdot g_c$ wird $c$ **größer**: Die Gerade rückt nach oben.

</details>

**Aufgabe 4.** Ein Abstieg beginnt bei $c = 40$ mit dem Anstieg $g_c = -12$ und $\eta = 0{,}5$. Wie groß ist $c$ nach einem Schritt?

<details><summary>Lösung anzeigen</summary>

$c = 40 - 0{,}5 \cdot (-12) = 46$.

</details>

**Aufgabe 5.** Welche der drei Lernraten ist zu groß? [Aufgabe laden](?mode=rate&ds=eis&r1=1.05&r2=0.05&r3=0.6&_hide=1)

<details><summary>Lösung anzeigen</summary>

Die linke (bzw. obere) mit $\eta = 1{,}05$: Sie liegt über der Grenze 1, der Fehler wächst. $0{,}05$ ist zu klein, $0{,}6$ passt.

</details>

**Aufgabe 6.** Schätze mit der Geraden, wie viele Kugeln bei 35 °C verkauft werden. Wie sehr traust du dem Wert? [Aufgabe laden](?mode=vorhersage&fall=bereich&ds=eis&xv=35&_hide=1)

<details><summary>Lösung anzeigen</summary>

Die beste Gerade liefert etwa $160$ Kugeln. 35 °C liegt aber außerhalb der Daten (14 bis 29 °C). Ob dann wirklich so viel Eis verkauft wird, weiß niemand.

</details>

**Aufgabe 7.** Ein Regentag mit 40 verkauften Kugeln bei 28 °C kommt zu den Daten. Sage voraus, wie sich die Steigung ändert. [Aufgabe laden](?mode=vorhersage&fall=ausreisser&ds=eis&ox=28&oy=40&_hide=1)

<details><summary>Lösung anzeigen</summary>

Der Punkt liegt rechts weit unten. Er drückt das rechte Ende der Geraden nach unten: Die Steigung sinkt von etwa $5{,}18$ auf $3{,}36$.

</details>

**Aufgabe 8.** Eine Stadt stellt fest: An Tagen mit vielen verkauften Sonnenschirmen wird auch viel Wasser verbraucht. Erkläre das.

<details><summary>Lösung anzeigen</summary>

Beides hängt an heißem, sonnigem Wetter. Die Schirme verursachen den Wasserverbrauch nicht.

</details>

**Aufgabe 9.** Sage voraus, welcher Grad neue Punkte am besten vorhersagt. [Aufgabe laden](?mode=kurve&kd=giessen&hg=8&_hide=1)

<details><summary>Lösung anzeigen</summary>

Grad 2. Die Gerade (Grad 1) ist zu starr, Grad 8 geht durch alle Trainingspunkte, schwankt dazwischen aber stark.

</details>

**Aufgabe 10.** Erkläre in eigenen Worten, warum ein Trainingsfehler von 0 kein Beweis für ein gutes Modell ist.

<details><summary>Lösung anzeigen</summary>

Ein Modell mit genügend vielen Zahlen kann die Trainingspunkte auswendig lernen, samt Zufall. Erst neue Daten zeigen, ob es richtig vorhersagt.

</details>

## Grenzen des Modells

- Die Simulation benutzt nur **ein Merkmal** ($x$). Echte Modelle nutzen oft viele.
- Gemessen wird nur der **senkrechte** Abstand.
- Die Gerade sagt nichts darüber, wie **unsicher** eine Vorhersage ist.
- Der MSE reagiert stark auf Ausreißer. Es gibt andere Fehlermaße.

## Ideen für den Unterricht

- Lernende schätzen zuerst mit einem Lineal eine Gerade auf Papier und vergleichen dann den MSE mit der Rechnung.
- **Ohne Computer:** Ein Faden auf einer Korktafel mit Stecknadeln ist die Gerade. Zwei Gruppen verschieben ihn und vergleichen die Summe der Quadrate.
- Den Abstieg als Wanderung im Nebel beschreiben: Man sieht das Tal nicht, fühlt aber, wo es bergab geht.
- Eigene Messreihen sammeln, zum Beispiel Schulweg in Kilometern und Zeit, und die Grenzen der Vorhersage besprechen.

## Für Lehrkräfte

Typische Fehlvorstellungen, die die Simulation sichtbar widerlegt: „Die beste Gerade geht durch möglichst viele Punkte“, „größere Schritte lernen schneller“, „der Fehler wird am Ende null“, „die Gerade gilt überall“, „Zusammenhang heißt Ursache“, „eine kompliziertere Kurve ist immer besser“. Die Aufgaben mit Vorhersagen eignen sich für den Ablauf: erst schätzen, dann aufdecken. Die Ansicht „Gradientenabstieg“ mit der Lernrate vertieft für den Leistungskurs: Die Grenze $2/\lambda_{\max}$ folgt aus den zweiten Ableitungen des Fehlers.
