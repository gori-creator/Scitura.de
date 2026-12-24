## Worum geht es?

Ein **Kreis** mit Mittelpunkt $M(a \mid b)$ und Radius $r$ besteht aus allen Punkten $P(x \mid y)$, die von $M$ genau den Abstand $r$ haben. Aus diesem einen Satz folgt alles Weitere: die Kreisgleichung, die Lage von Punkten und Geraden, die Tangenten und die Lage zweier Kreise.

Die Simulation hat sieben Ansichten: **Kreisgleichung**, **Allgemeine Form**, **Gerade und Kreis**, **Tangenten**, **Zwei Kreise**, **Anwendungen** und **Üben**. In allen Koordinatensystemen sind beide Achsen gleich skaliert, damit Kreise auch wie Kreise aussehen.

## Die Kreisgleichung aus dem Satz des Pythagoras

Von $M$ zum Punkt $P$ geht man zuerst waagerecht um $\Delta x = x - a$ und dann senkrecht um $\Delta y = y - b$. Die beiden Wege bilden mit der Strecke $\overline{MP}$ ein rechtwinkliges Dreieck. Nach dem Satz des Pythagoras ist der Abstand $d$ deshalb

$$d^2 = (x - a)^2 + (y - b)^2.$$

Liegt $P$ auf dem Kreis, so ist $d = r$. Das ergibt die **Mittelpunktsform**

$$(x - a)^2 + (y - b)^2 = r^2.$$

Zwei Stellen sind Fallen:

- **Vorzeichen:** In $(x - 2)^2 + (y + 3)^2 = 16$ liegt der Mittelpunkt bei $M(2 \mid -3)$, nicht bei $(-2 \mid 3)$. Aus $y - (-3)$ wird $y + 3$.
- **Rechte Seite:** Dort steht $r^2$, nicht $r$. Der Kreis oben hat den Radius $4$.

### Lage eines Punktes

Man setzt den Punkt in die linke Seite ein und vergleicht das Ergebnis mit $r^2$:

- kleiner als $r^2$: Der Punkt liegt **innerhalb** des Kreises.
- gleich $r^2$: Der Punkt liegt **auf** dem Kreis.
- größer als $r^2$: Der Punkt liegt **außerhalb** des Kreises.

Ein Beispiel: Für den Kreis um $M(1 \mid -1)$ mit $r = 4$ und den Punkt $P(5 \mid 2)$ ist $4^2 + 3^2 = 25 > 16$. Der Punkt liegt außerhalb, sein Abstand von $M$ ist $5$.

### Ein Kreis ist kein Funktionsgraph

Zu vielen $x$-Werten gehören zwei Punkte des Kreises. Löst man die Gleichung nach $y$ auf, erhält man **zwei Halbkreise**:

$$y = b + \sqrt{r^2 - (x - a)^2} \qquad \text{und} \qquad y = b - \sqrt{r^2 - (x - a)^2}.$$

Jeder Halbkreis für sich ist der Graph einer Funktion.

## Die allgemeine Form

Multipliziert man die Klammern aus, entsteht

$$x^2 + y^2 + Dx + Ey + F = 0 \quad \text{mit} \quad D = -2a,\; E = -2b,\; F = a^2 + b^2 - r^2.$$

Der Weg zurück heißt **quadratische Ergänzung**. Man fasst die $x$- und die $y$-Terme zusammen und ergänzt jeweils das Quadrat des halben Faktors:

$$x^2 + Dx + \left(\tfrac{D}{2}\right)^2 = \left(x + \tfrac{D}{2}\right)^2.$$

Beispiel: $x^2 + y^2 - 4x + 6y - 3 = 0$.

$$(x^2 - 4x + 4) + (y^2 + 6y + 9) = 3 + 4 + 9 \quad\Longrightarrow\quad (x - 2)^2 + (y + 3)^2 = 16.$$

Also ist es ein Kreis um $M(2 \mid -3)$ mit $r = 4$. Nicht jede Gleichung dieser Art beschreibt einen Kreis. Entscheidend ist die rechte Seite $q = \frac{D^2}{4} + \frac{E^2}{4} - F$:

| rechte Seite | Menge der Lösungen |
| --- | --- |
| $q > 0$ | Kreis mit $r = \sqrt{q}$ |
| $q = 0$ | nur der Punkt $M$ |
| $q < 0$ | leere Menge (eine Summe von Quadraten ist nie negativ) |

## Gerade und Kreis

Eine Gerade kann den Kreis in zwei Punkten schneiden (**Sekante**), in einem Punkt berühren (**Tangente**) oder an ihm vorbeigehen (**Passante**). Zwei Wege führen zur Antwort:

1. **Rechnerisch:** Man setzt $y = mx + n$ in die Kreisgleichung ein und erhält $Ax^2 + Bx + C = 0$. Die Diskriminante $D = B^2 - 4AC$ ist positiv (Sekante), null (Tangente) oder negativ (Passante).
2. **Mit dem Abstand:** Man vergleicht den Abstand $d$ des Mittelpunkts von der Geraden mit $r$. Für $mx - y + n = 0$ ist $d = \dfrac{|ma - b + n|}{\sqrt{1 + m^2}}$.

Bei einer senkrechten Geraden $x = k$ setzt man $x$ ein und löst nach $y$ auf; der Abstand ist einfach $d = |k - a|$.

## Tangenten

### Tangente im Berührpunkt

Die Tangente steht **senkrecht auf dem Radius** zum Berührpunkt $T(t_1 \mid t_2)$. Mit dem Vektor $\overrightarrow{MT}$ als Normalenvektor lautet sie

$$(x - a)(t_1 - a) + (y - b)(t_2 - b) = r^2.$$

Diese Form funktioniert immer, auch wenn die Tangente senkrecht ist und keine Steigung hat. Bei nicht senkrechten Radien und Tangenten gilt außerdem $m_{\text{Radius}} \cdot m_{\text{Tangente}} = -1$.

### Tangenten von außen

Von einem Punkt $P$ **außerhalb** des Kreises gibt es zwei Tangenten. In den Berührpunkten $B$ ist der Winkel $\angle MBP$ ein rechter. Deshalb liegen die Berührpunkte auf dem **Thaleskreis** über der Strecke $\overline{MP}$. Die Gerade durch beide Berührpunkte heißt **Polare** von $P$:

$$(p - a)(x - a) + (q - b)(y - b) = r^2 \quad \text{für } P(p \mid q).$$

Die Tangentenstrecke $\overline{PB}$ hat die Länge $t = \sqrt{|MP|^2 - r^2}$.

## Zwei Kreise

Entscheidend ist der Abstand $D = |M_1M_2|$ der Mittelpunkte:

| Vergleich | Lage |
| --- | --- |
| $D > r_1 + r_2$ | getrennt |
| $D = r_1 + r_2$ | Berührung von außen |
| $\lvert r_1 - r_2 \rvert < D < r_1 + r_2$ | zwei Schnittpunkte |
| $D = \lvert r_1 - r_2 \rvert$ (mit $D > 0$) | Berührung von innen |
| $D < \lvert r_1 - r_2 \rvert$ | ein Kreis liegt im anderen |

Subtrahiert man die beiden Kreisgleichungen, so fallen $x^2$ und $y^2$ weg. Übrig bleibt eine Gerade, die **Potenzgerade**. Schneiden sich die Kreise, geht sie durch beide Schnittpunkte; man muss sie nur noch mit einem Kreis schneiden.

## Anwendungen

- **Handymast:** Im Modell reicht ein Mast gleich weit in alle Richtungen. Ein Haus hat Empfang, wenn $(x - a)^2 + (y - b)^2 \le R^2$ gilt. In Wirklichkeit stören Gelände und Gebäude.
- **Ortung:** Drei Stationen messen jeweils den Abstand zum Standort. Die Differenzen der Kreisgleichungen sind lineare Gleichungen, ihre Lösung ist der Standort. Mit Messfehlern treffen sich die drei Kreise nicht mehr in einem Punkt. Echte Satellitenortung rechnet mit Kugeln im Raum und muss zusätzlich den Fehler der Uhr im Empfänger bestimmen.
- **Brückenbogen:** Ein Kreisbogen mit Spannweite $s$ und Pfeilhöhe $h$ hat den Radius $r = \dfrac{(s/2)^2 + h^2}{2h}$. Für $s = 12$ und $h = 4$ (in Metern) ist $r = 6{,}5$.

## Ausprobieren

- [Kreis um den Ursprung](?mode=kreis&a=0&b=0&r=5&px=3&py=4): Liegt $P(3 \mid 4)$ auf dem Kreis? Ziehe $P$ nach innen und nach außen.
- [Die Vorzeichenfalle](?mode=kreis&a=3&b=-2&r=3&px=6&py=-2&fz=vorz): Wo liegt der falsche Mittelpunkt?
- [Zwei Halbkreise](?mode=kreis&a=0&b=0&r=5&px=3&py=0&hk=1): Wie oft trifft die senkrechte Gerade den Kreis?
- [Quadratisch ergänzen](?mode=form&gd=-4&ge=6&gf=-3&fs=0): Spiele die vier Schritte ab.
- [Leere Menge](?mode=form&gd=2&ge=4&gf=10&fs=3): Verändere $F$, bis ein Punkt und dann ein Kreis entsteht.
- [Gerade verschieben](?mode=gerade&a=0&b=0&r=5&gm=1&gn=1): Verschiebe die Gerade, bis sie nur noch berührt.
- [Tangenten von außen](?mode=tangente&tm=aussen&a=0&b=0&r=3&px=7&py=2): Wo schneidet der Thaleskreis den Kreis?
- [Zwei Kreise](?mode=zwei&a=0&b=0&r=4&c=5&e=1&s=3): Ziehe $M_2$ und durchlaufe alle fünf Fälle.
- [Ortung mit Messfehler](?mode=anwendung&ac=ortung&px=2&py=1&fe=1&os=3): Was passiert mit den drei Kreisen?

## Aufgaben

**1. Gleichung aufstellen.** Gib die Gleichung des Kreises um $M(-2 \mid 3)$ mit $r = 5$ an. Liegt $P(1 \mid 7)$ auf dem Kreis? [Aufgabe laden](?mode=kreis&a=-2&b=3&r=5&px=1&py=7&_hide=1)

<details><summary>Lösung anzeigen</summary>

$(x + 2)^2 + (y - 3)^2 = 25$. Einsetzen ergibt $3^2 + 4^2 = 25$. Also liegt $P$ auf dem Kreis.

</details>

**2. Mittelpunkt finden.** Bestimme Mittelpunkt und Radius von $x^2 + y^2 + 2x - 4y - 4 = 0$. [Aufgabe laden](?mode=form&gd=2&ge=-4&gf=-4&fs=3&_hide=1)

<details><summary>Lösung anzeigen</summary>

$(x + 1)^2 + (y - 2)^2 = 4 + 1 + 4 = 9$. Der Mittelpunkt ist $M(-1 \mid 2)$, der Radius $r = 3$.

</details>

**3. Kreis oder nicht?** Was beschreibt $x^2 + y^2 - 6x + 2y + 10 = 0$?

<details><summary>Lösung anzeigen</summary>

$(x - 3)^2 + (y + 1)^2 = 9 + 1 - 10 = 0$. Nur der Punkt $(3 \mid -1)$ erfüllt die Gleichung.

</details>

**4. Sekante.** Schneidet $y = x + 1$ den Kreis $x^2 + y^2 = 25$? Berechne die Schnittpunkte. [Aufgabe laden](?mode=gerade&a=0&b=0&r=5&gm=1&gn=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$x^2 + (x + 1)^2 = 25$ ergibt $x^2 + x - 12 = 0$, also $x = 3$ oder $x = -4$. Die Schnittpunkte sind $(3 \mid 4)$ und $(-4 \mid -3)$.

</details>

**5. Tangente im Punkt.** Bestimme die Tangente an $x^2 + y^2 = 25$ in $T(3 \mid 4)$. [Aufgabe laden](?mode=tangente&tm=punkt&a=0&b=0&r=5&ti=2&_hide=1)

<details><summary>Lösung anzeigen</summary>

$3x + 4y = 25$, also $y = -0{,}75x + 6{,}25$.

</details>

**6. Tangentenlänge.** Wie lang ist die Tangentenstrecke von $P(7 \mid 2)$ an $x^2 + y^2 = 9$? [Aufgabe laden](?mode=tangente&tm=aussen&a=0&b=0&r=3&px=7&py=2&_hide=1)

<details><summary>Lösung anzeigen</summary>

$t^2 = |MP|^2 - r^2 = 53 - 9 = 44$, also $t = 2\sqrt{11} \approx 6{,}63$. Die Polare ist $7x + 2y = 9$.

</details>

**7. Zwei Kreise.** Bestimme die Potenzgerade von $x^2 + y^2 = 16$ und $(x - 5)^2 + (y - 1)^2 = 9$. [Aufgabe laden](?mode=zwei&a=0&b=0&r=4&c=5&e=1&s=3&_hide=1)

<details><summary>Lösung anzeigen</summary>

Die zweite Gleichung ausmultipliziert ist $x^2 + y^2 - 10x - 2y + 26 = 9$. Abziehen der ersten ergibt $-10x - 2y + 26 = -7$, also $10x + 2y = 33$ (gleichbedeutend: $5x + y = 16{,}5$).

</details>

**8. Bogen.** Ein Bogen hat die Spannweite $16$ m und die Pfeilhöhe $4$ m. Wie groß ist sein Radius? [Aufgabe laden](?mode=anwendung&ac=bruecke&bs=16&bh=4&_hide=1)

<details><summary>Lösung anzeigen</summary>

$r = \dfrac{8^2 + 4^2}{2 \cdot 4} = \dfrac{80}{8} = 10$ m.

</details>

## Ideen für den Unterricht

- **Seil und Pflock:** Mit einer Schnur auf dem Schulhof Kreise ziehen und den Abstand zum Pflock als einzige Eigenschaft festhalten. Daraus die Gleichung entwickeln.
- **Vorhersagen:** Erst schätzen lassen, ob ein Punkt innen, auf oder außen liegt, dann mit $r^2$ nachprüfen.
- **Fehlersuche:** Eine Gruppe erhält die Gleichung mit Vorzeichenfehler oder mit $r$ statt $r^2$ und soll den Fehler am Bild erklären.
- **Stationen:** Diskriminante und Abstand in zwei Gruppen rechnen und die Ergebnisse vergleichen.
- **Ortung nachspielen:** Drei Stationen im Klassenraum, ihre Abstände messen und den Standort berechnen. Warum passen die Werte nie ganz genau?

Passende Nachbarthemen: [Der Satz des Pythagoras](../../geometrie/satz-des-pythagoras/), [Satz des Thales](../../geometrie/satz-des-thales/), [Kegelschnitte](../kegelschnitte-ortslinien/), [Sekante und Tangente](../../analysis/sekante-tangente/), [Kreisumfang und Kreisfläche](../kreiszahl-pi/) und, eine Dimension höher, [Kugeln, Geraden und Ebenen](../../analytische-geometrie/kugeln-geraden-ebenen/).

## Modell und Grenzen

Alle Koordinaten liegen in halben oder viertel Schritten, damit die Vergleiche „auf dem Kreis“ und „berührt“ ohne Rundungsfehler entschieden werden. Berührpunkte, Schnittpunkte und Längen werden auf zwei Stellen gerundet angezeigt, wenn sie irrational sind. Die Anwendungen rechnen in einer Ebene ohne Gelände und Messunsicherheit (außer dem eingestellten Messfehler).
