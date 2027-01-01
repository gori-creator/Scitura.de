## Worum geht es?

Eine **lineare Funktion** hat die Funktionsgleichung

$$
f(x) = m \cdot x + t
$$

Ihr Graph ist immer eine **Gerade**.

- Der **y-Achsenabschnitt** $t$ gibt an, wo die Gerade die y-Achse schneidet: im Punkt $(0 \mid t)$.
- Die **Steigung** $m$ gibt an, wie steil die Gerade ist: Geht man **1 nach rechts**, so geht es **$m$ nach oben** – bei negativem $m$ nach unten. Genau das zeigt das **Steigungsdreieck**.

Kennt man zwei Punkte $P_1(x_1 \mid y_1)$ und $P_2(x_2 \mid y_2)$ der Geraden, berechnet man die Steigung so:

$$
m = \frac{y_2 - y_1}{x_2 - x_1} = \frac{\Delta y}{\Delta x}
$$

Die **Nullstelle** ist die Stelle, an der die Gerade die x-Achse schneidet. Man findet sie, indem man $f(x) = 0$ setzt: $x_0 = -\frac{t}{m}$ (für $m \neq 0$). Bei $m = 0$ verläuft die Gerade waagrecht: Für $t \neq 0$ gibt es keine Nullstelle, für $t = 0$ liegt sie auf der x-Achse.

Eine **senkrechte** Gerade ist kein Graph einer Funktion, denn zu einem $x$-Wert gehören dort unendlich viele $y$-Werte. Deshalb kann man sie in der Simulation nicht einstellen.

### Steigung in Prozent

Auf Verkehrsschildern steht die Steigung in Prozent: $6\,\%$ heißt, auf $100$ Meter waagerechter Strecke geht es $6$ Meter nach oben, also $m = \frac{6}{100} = 0{,}06$. Eine Steigung von $100\,\%$ ist nicht senkrecht, sondern ein Winkel von $45°$.

### Linear oder nicht?

Geht $x$ immer um den gleichen Schritt weiter und ändert sich $y$ dabei **immer um denselben Wert**, ist der Zusammenhang linear. Beginnt er außerdem bei $(0 \mid 0)$, ist er proportional. Kühlt Tee ab, werden die Schritte immer kleiner: nicht linear.

### Schnittpunkt berechnen

Am Schnittpunkt haben beide Geraden denselben $x$- und denselben $y$-Wert. Setze deshalb die Terme gleich, löse nach $x$ auf und setze $x$ in eine der Gleichungen ein.

## Ausprobieren

1. Verändere nur $t$. Was passiert mit der Geraden – und was bleibt gleich? [Beispiel laden](?m=0.5&b=-3)
2. Verändere nur $m$. Beobachte das Steigungsdreieck. Was passiert bei $m = 0$? [Beispiel laden](?m=0&b=2)
3. Ziehe die markierten Punkte direkt im Koordinatensystem: den Punkt auf der y-Achse und die Spitze des Steigungsdreiecks.
4. Schalte die zweite Gerade $g$ ein. Wann schneiden sich zwei Geraden nicht? [Parallele Geraden](?m=0.5&b=1&second=1&m2=0.5&b2=-2)
5. **Gerade durch zwei Punkte:** Zieh $P$ und $Q$. Die Simulation rechnet $\Delta x$, $\Delta y$, $m = \Delta y : \Delta x$ und $t$ vor. Was passiert, wenn $P$ und $Q$ genau übereinander liegen? [Zwei Punkte](?mode=points&px1=-2&py1=-1&px2=4&py2=2)
6. **Wertetabelle:** Geht $x$ um 1 weiter, ändert sich $y$ immer um $m$. Probiere eine fallende Gerade. [Tabelle](?mode=table&m=1.5&b=-2)
7. **Aus dem Alltag:** Taxi, Kerze, Wassertank und zwei Handytarife. Wo steckt $m$, wo $t$? Ab wann ist Tarif B günstiger? [Taxi](?mode=context&cx=taxi&cs=6) · [Kerze](?mode=context&cx=candle&cs=4) · [Handytarife](?mode=context&cx=tariff&cs=100)
8. **Übung „Gerade treffen“:** Lies die Gleichung einer gestrichelten Geraden ab oder zeichne eine Gerade zu einer Gleichung. [Ablesen](?mode=quiz&qt=read&qn=1&m=1&b=0) · [Zeichnen](?mode=quiz&qt=draw&qn=1&m=1&b=0)
9. **Steigung in Prozent:** Lass den Rollstuhl hochfahren und stell dann $15\,\%$ und $100\,\%$ ein. [Rampe](?mode=ramp) · [100 %](?mode=ramp&gp=100&ob=car)
10. **Linear oder nicht?** Entscheide für jede Messreihe selbst, bevor du die Differenzen zeigst. [Taxi](?mode=data) · [Tee](?mode=data&ds=tea) · [Fallende Kugel](?mode=data&ds=ball)
11. **Rechnen in Schritten:** Rechne zuerst auf Papier, dann vergleiche Schritt für Schritt. [Nullstelle](?mode=solve&sv=1) · [Schnittpunkt](?mode=solve&sv=4) · [Ein Sonderfall](?mode=solve&sv=7)
12. **Einholen:** Was passiert, wenn das Auto genauso schnell ist wie das Fahrrad? [Verfolgung](?mode=chase) · [Gleiches Tempo](?mode=chase&v1=5&v2=5)
13. **Üben: Aufgaben** auf zwei Niveaus mit Skizze und Lösungsweg. [Grundniveau](?mode=train&an=1) · [Erhöhtes Niveau](?mode=train&nv=2&an=1)

## Aufgaben

### Aufgabe 1: Funktionsgleichung ablesen

[Aufgabe laden](?m=-1.5&b=2&_hide=1) Lies die Steigung und den y-Achsenabschnitt am Graphen ab und gib die Funktionsgleichung an. Die Ergebnisse rechts sind verdeckt – decke sie erst zur Kontrolle auf.

<details>
<summary>Lösung anzeigen</summary>

Die Gerade schneidet die y-Achse bei 2, also ist $t = 2$. Geht man 1 nach rechts, geht es 1,5 nach unten, also ist $m = -1{,}5$:

$$f(x) = -1{,}5x + 2$$

</details>

### Aufgabe 2: Gerade durch zwei Punkte

Bestimme die Gleichung der Geraden durch $A(-2 \mid -1)$ und $B(2 \mid 5)$. Stelle die Gerade anschließend in der Simulation ein und überprüfe, ob sie durch beide Punkte geht.

<details>
<summary>Lösung anzeigen</summary>

$$m = \frac{5 - (-1)}{2 - (-2)} = \frac{6}{4} = 1{,}5$$

Einsetzen von $A$: $-1 = 1{,}5 \cdot (-2) + t$, also $t = 2$. Damit ist $f(x) = 1{,}5x + 2$. [In der Simulation zeigen](?m=1.5&b=2) · [Mit zwei Punkten](?mode=points&px1=-2&py1=-1&px2=2&py2=5)

</details>

### Aufgabe 3: Nullstelle berechnen

Berechne die Nullstelle von $f(x) = 0{,}5x - 2$ und überprüfe sie in der Simulation.

<details>
<summary>Lösung anzeigen</summary>

$0 = 0{,}5x - 2 \;\Rightarrow\; x = 4$. Die Gerade schneidet die x-Achse in $N(4 \mid 0)$. [In der Simulation zeigen](?m=0.5&b=-2)

</details>

### Aufgabe 4: Senkrechte Geraden

Stelle $f(x) = 2x - 1$ ein und schalte die zweite Gerade ein. Finde eine Gerade $g$, die $f$ **senkrecht** schneidet. Was fällt dir an den beiden Steigungen auf?

<details>
<summary>Lösung anzeigen</summary>

Zum Beispiel $g(x) = -0{,}5x + 2$. Für senkrechte Geraden gilt $m \cdot m_2 = -1$, also $m_2 = -\frac{1}{2}$. Der y-Achsenabschnitt von $g$ ist beliebig. [In der Simulation zeigen](?m=2&b=-1&second=1&m2=-0.5&b2=2)

</details>

### Aufgabe 5: Handytarif (Modellieren)

Ein Handytarif kostet 5 € Grundgebühr im Monat und 2 € pro verbrauchtem Gigabyte.

1. Stelle die Funktionsgleichung für die monatlichen Kosten auf ($x$: Gigabyte, $f(x)$: Kosten in €).
2. Wie teuer ist ein Monat mit 3 GB?
3. Ein zweiter Tarif kostet 8 € Grundgebühr und 1 € pro GB. Ab wie vielen GB ist er günstiger?

<details>
<summary>Lösung anzeigen</summary>

1. $f(x) = 2x + 5$
2. $f(3) = 2 \cdot 3 + 5 = 11$, also 11 €.
3. $g(x) = x + 8$. Schnittpunkt: $2x + 5 = x + 8 \Rightarrow x = 3$. Bei 3 GB kosten beide Tarife 11 €. Ab mehr als 3 GB ist der zweite Tarif günstiger. [Beide Tarife zeigen](?m=2&b=5&second=1&m2=1&b2=8)

</details>

### Aufgabe 6: Rampe planen

Vor einem Eingang liegt eine $30$ cm hohe Stufe. Eine Rampe für Rollstühle soll höchstens $6\,\%$ Steigung haben. Wie lang muss sie waagerecht gemessen mindestens sein? [Rampe zeigen](?mode=ramp&gp=6&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$m = 0{,}06 = \frac{0{,}3}{x}$, also $x = 0{,}3 : 0{,}06 = 5$. Die Rampe muss mindestens $5$ Meter lang sein.

</details>

### Aufgabe 7: Welche Messreihe ist linear?

Eine Kerze ist zu Beginn $20$ cm hoch, nach $2$ Stunden $17$ cm, nach $4$ Stunden $14$ cm, nach $6$ Stunden $11$ cm. Ist das linear? Gib die Funktionsgleichung an. [Aufgabe laden](?mode=data&ds=candle&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Ja, alle $2$ Stunden sind es $3$ cm weniger: $m = -3 : 2 = -1{,}5$. Der Startwert ist $20$, also $f(x) = -1{,}5x + 20$. [In der Simulation zeigen](?mode=data&ds=candle&dd=1)

</details>

### Aufgabe 8: Einholen

Ein Fahrrad fährt mit $4$ Metern pro Sekunde und hat $90$ Meter Vorsprung. Ein Auto folgt mit $13$ Metern pro Sekunde. Wann und wo holt es das Fahrrad ein? [Aufgabe laden](?mode=chase&v1=4&v2=13&vd=90&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$13x = 4x + 90 \Rightarrow 9x = 90 \Rightarrow x = 10$. Nach $10$ Sekunden haben beide $13 \cdot 10 = 130$ Meter ab der Startlinie des Autos erreicht. [In der Simulation zeigen](?mode=chase&v1=4&v2=13&vd=90)

</details>

## Ideen für den Unterricht

- **Einsatz:** Einführung in Klasse 7/8 oder Wiederholung vor quadratischen Funktionen. Am Beamer bewährt: Die Klasse sagt vorher, was passiert, bevor ein Regler bewegt wird.
- **Bezeichnung:** Die Simulation schreibt $f(x) = mx + t$. Verwendet Ihr Lehrwerk $b$ oder $n$ für den y-Achsenabschnitt, weisen Sie kurz darauf hin.
- **Linear oder nicht?:** Lassen Sie die Klasse abstimmen, bevor die Differenzen erscheinen. Der abkühlende Tee sieht anfangs fast linear aus.
- **Häufige Stolpersteine:**
  - Steigung und y-Achsenabschnitt werden verwechselt.
  - Bei negativer Steigung wird das Steigungsdreieck „nach oben“ gezeichnet.
  - Die konstante Funktion ($m = 0$) wird nicht als lineare Funktion erkannt.
  - Ein flacher wirkender Graph wird mit kleinerer Steigung gleichgesetzt, obwohl nur die Achsen anders skaliert sind. Die Simulation verwendet gleich lange Einheiten auf beiden Achsen.
- **Aufgabenmodus:** Über **Teilen → Ergebnisse verdecken** entsteht ein Link oder QR-Code, bei dem Funktionsgleichung, Nullstelle und Schnittpunkt verdeckt sind – ideal für Ableseübungen. Mit **Regler sperren** wird die Einstellung nicht versehentlich verändert.
- **Differenzierung:** Schnellere Lernende untersuchen mit der zweiten Geraden parallele und senkrechte Geraden oder lösen lineare Gleichungssysteme grafisch.
