## Worum geht es?

Viele Größen hängen von **zwei** Einflüssen ab. Die Höhe einer Landschaft hängt davon ab, wie weit man nach Osten und wie weit man nach Norden gegangen ist. Das Volumen eines Zylinders hängt von Radius und Höhe ab. Eine **Funktion mit zwei Veränderlichen** ordnet jedem Paar $(x \mid y)$ genau einen Wert $z = f(x, y)$ zu.

### Der Graph ist eine Fläche

Trägt man über jedem Punkt $(x \mid y)$ der Grundebene den Wert $f(x, y)$ nach oben ab, entsteht eine **Fläche im Raum**.

- $f(x, y) = \tfrac12(x^2 + y^2)$ ergibt eine Schüssel (**Paraboloid**) mit Tiefpunkt im Ursprung.
- $f(x, y) = \tfrac12(x^2 - y^2)$ ergibt einen **Sattel**.
- $f(x, y) = ax + by + c$ ergibt eine **Ebene**.

Die Achsen bilden ein Rechtssystem: $x$, $y$ und nach oben $z$. Manchmal ist die $z$-Achse gestaucht, damit die Fläche ins Bild passt. Das steht dann unter dem Bild. Winkel wirken in diesem Fall verzerrt.

### Höhenlinien

Eine **Höhenlinie** verbindet alle Punkte $(x \mid y)$ mit demselben Wert $f(x, y) = c$. Sie liegt in der $x$-$y$-Ebene, wie auf einer Wanderkarte.

- Liegen die Linien bei gleichem Höhenabstand **dicht**, ist der Hang **steil**.
- Liegen sie weit auseinander, ist er flach.
- Zwei Höhenlinien zu verschiedenen Werten schneiden sich nie. Ein Punkt hat nur einen Funktionswert.

### Schnittkurven und partielle Ableitungen

Hält man eine Variable fest, wird aus der Fläche eine gewöhnliche Kurve. Für festes $y = y_0$ ist das $x \mapsto f(x, y_0)$, für festes $x = x_0$ ist es $y \mapsto f(x_0, y)$.

Die Steigung der ersten Kurve heißt **partielle Ableitung nach $x$**, geschrieben $f_x$ oder $\tfrac{\partial f}{\partial x}$. Man leitet nach $x$ ab und behandelt $y$ wie eine Zahl. Entsprechend berechnet man $f_y$.

Beispiel: $f(x, y) = x^2 y + 3y$ hat $f_x = 2xy$ und $f_y = x^2 + 3$.

Die Ableitungsregeln sind dieselben wie bei einer Veränderlichen. Du kannst sie in der [Ableitungswerkstatt](../ableitungsregeln-werkstatt/) und beim [grafischen Ableiten](../ableitungsfunktion-grafisch/) wiederholen.

### Gradient und Richtungsableitung

Die beiden partiellen Ableitungen bilden den **Gradienten**:

$$\nabla f(x, y) = \begin{pmatrix} f_x(x, y) \\ f_y(x, y) \end{pmatrix}$$

Der Gradient ist ein Vektor **in der $x$-$y$-Ebene**. Er liegt nicht auf der Fläche.

- Er zeigt in die Richtung des **steilsten Anstiegs**.
- Sein Betrag $|\nabla f|$ ist diese größte Steigung.
- Er steht **senkrecht** auf der Höhenlinie durch den Punkt, wenn er nicht der Nullvektor ist.

Geht man in Richtung eines Vektors $\vec u$ der Länge 1, ist die Steigung das [Skalarprodukt](../../analytische-geometrie/skalarprodukt-vektorprodukt/) $\nabla f \cdot \vec u$. Man nennt sie **Richtungsableitung**. Quer zum Gradienten ist sie $0$, entgegengesetzt zum Gradienten geht es am steilsten bergab.

### Tangentialebene und lineare Näherung

Nahe bei einem Punkt $P$ sieht eine glatte Fläche fast wie eine Ebene aus. Die **Tangentialebene** im Punkt über $(x_0 \mid y_0)$ hat die Gleichung

$$L(x, y) = f(x_0, y_0) + f_x(x_0, y_0)\,(x - x_0) + f_y(x_0, y_0)\,(y - y_0).$$

Man benutzt $L(x, y)$ als Näherung für $f(x, y)$. Halbiert man den Abstand zu $P$, wird der Fehler meist ungefähr ein Viertel so groß. Weit weg von $P$ kann die Näherung sehr schlecht sein. Ebenen im Raum behandelt auch die Simulation [Geraden und Ebenen](../../analytische-geometrie/geraden-ebenen-raum/).

### Hochpunkt, Tiefpunkt, Sattelpunkt

An einem Hoch- oder Tiefpunkt **im Inneren** des Gebiets sind beide partiellen Ableitungen null. Diese Bedingung ist notwendig, aber nicht hinreichend: Die Stelle kann auch ein **Sattelpunkt** sein. Zur Entscheidung berechnet man aus den zweiten Ableitungen

$$D = f_{xx} \cdot f_{yy} - f_{xy}^2.$$

| Fall | Ergebnis |
| --- | --- |
| $D > 0$ und $f_{xx} > 0$ | lokaler Tiefpunkt |
| $D > 0$ und $f_{xx} < 0$ | lokaler Hochpunkt |
| $D < 0$ | Sattelpunkt |
| $D = 0$ | keine Aussage |

Bei $D = 0$ muss man anders prüfen. $x^4 + y^4$ hat im Ursprung einen Tiefpunkt, $x^3 + y^3$ dagegen kein Extremum. Die Simulation zeigt dazu den **Affensattel** $\tfrac14(x^3 - 3xy^2)$ mit drei Tälern.

**Lokal** heißt: am größten oder kleinsten in einer kleinen Umgebung. **Global** heißt: auf dem ganzen Gebiet. Auf einem abgeschlossenen Gebiet kann der größte Wert auch am **Rand** liegen. Dort hilft die notwendige Bedingung nicht, den Rand prüft man gesondert.

### Extremum mit Nebenbedingung

Oft sind nur Punkte erlaubt, die eine Bedingung $g(x, y) = c$ erfüllen. In der Schule löst man die Bedingung nach einer Variablen auf und setzt ein. Dann bleibt eine Funktion mit einer Veränderlichen, wie bei den [Extremwertproblemen](../extremwertprobleme/).

Ausblick (Verfahren von Lagrange): An einer Extremstelle berührt die Höhenlinie von $f$ die Nebenbedingung. Die Gradienten $\nabla f$ und $\nabla g$ sind dort parallel, falls $\nabla g$ nicht der Nullvektor ist. Umgekehrt muss nicht jede solche Stelle ein Extremum sein.

### Anwendungen

- **Wanderkarte:** Die Höhe ist eine Funktion des Ortes. Die Steigung eines Wegs ist eine Richtungsableitung.
- **Zylinder:** $V(r, h) = \pi r^2 h$. Die partiellen Ableitungen zeigen, wie stark sich Messfehler auswirken.
- **Rechteck:** Bei festem Umfang hat das Quadrat den größten Flächeninhalt.
- **Ausgleichsgerade:** Gesucht sind $m$ und $b$, für die die Summe der Fehlerquadrate am kleinsten ist. Das ist ein Minimum mit zwei Veränderlichen.

Wie Steigungen ein ganzes Feld von Richtungen beschreiben, zeigt das [Richtungsfeld](../richtungsfeld-differenzialgleichungen/).

### Typische Fehler

- „Der Gradient zeigt auf der Fläche nach oben.“ Falsch: Er liegt in der $x$-$y$-Ebene.
- „$f_x = 0$ und $f_y = 0$, also ein Extremum.“ Falsch: Es kann ein Sattelpunkt sein.
- „In $x$- und $y$-Richtung ein Tiefpunkt, also ein Tiefpunkt.“ Falsch: Bei $\tfrac14 x^2 + xy + \tfrac14 y^2$ geht es schräg bergab.
- „$D = 0$, also kein Extremum.“ Falsch: Das Kriterium sagt dann nichts.

## Ausprobieren

- [Sattelpunkt](?mode=flaeche&fn=sattel&x0=0&y0=0): Drehe das Bild. Wo geht es bergauf, wo bergab?
- [Höhenlinien der Schüssel](?mode=hoehen&fn=paraboloid&x0=1&y0=0.5&st=0.5&lk=26): Spiele ab. Wie wachsen die Kreise?
- [Zwei Schnitte](?mode=schnitt&fn=sattel&x0=1&y0=0.5&cut=beide&tan=1): Verändere $y$. Welche Tangente ändert sich?
- [Steilster Anstieg](?mode=gradient&fn=huegel&x0=1&y0=1&wi=225): Drehe die Laufrichtung. Wann ist die Steigung $0$?
- [Tangentialebene](?mode=tangential&fn=huegel&x0=0.5&y0=0.5&dx=0.8&dy=0.4): Mache den Schritt kleiner.
- [Vier besondere Punkte](?mode=extrema&fn=berge&ek=2): Tippe nacheinander auf alle vier.
- [Falscher Tiefpunkt](?mode=extrema&fn=schraeg): Vergleiche die vier Schnitte.
- [Affensattel](?mode=extrema&fn=affe): Warum hilft das Kriterium hier nicht?
- [Nebenbedingung](?mode=neben&nf=produkt&nc=2&nt=0.5): Wie liegt die Höhenlinie zur Geraden?
- [Ausgleichsgerade](?mode=anwendung&ap=ausgleich&am=0.5&ab=1.5): Suche die kleinste Fehlersumme.
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten in zwei Niveaus.

## Aufgaben

**1. Funktionswert.** Berechne für $f(x, y) = \tfrac12(x^2 - y^2)$ den Wert an der Stelle $(2 \mid 1)$. [Aufgabe laden](?mode=flaeche&fn=sattel&x0=2&y0=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$f(2, 1) = \tfrac12(4 - 1) = 1{,}5$.

</details>

**2. Partielle Ableitungen.** Bestimme $f_x$ und $f_y$ für $f(x, y) = x^2 y + 3y$.

<details><summary>Lösung anzeigen</summary>

$f_x = 2xy$, denn $y$ wird wie eine Zahl behandelt. Und $f_y = x^2 + 3$.

</details>

**3. Gradient.** Bestimme für $f(x, y) = \tfrac12(x^2 - y^2)$ den Gradienten an der Stelle $(2 \mid 1)$ und die größte Steigung. [Aufgabe laden](?mode=gradient&fn=sattel&x0=2&y0=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\nabla f = (x \mid -y)$, also $(2 \mid -1)$. Die größte Steigung ist $\sqrt{2^2 + (-1)^2} = \sqrt5 \approx 2{,}24$.

</details>

**4. Richtungsableitung.** Wie groß ist an derselben Stelle die Steigung in Richtung $\vec u = (0{,}6 \mid 0{,}8)$?

<details><summary>Lösung anzeigen</summary>

$\vec u$ hat die Länge 1. Also gilt $\nabla f \cdot \vec u = 2 \cdot 0{,}6 + (-1) \cdot 0{,}8 = 0{,}4$.

</details>

**5. Tangentialebene.** Stelle für $f(x, y) = \tfrac12(x^2 + y^2)$ die Näherung an der Stelle $(1 \mid 1)$ auf. Wie groß ist der Fehler bei $(1{,}2 \mid 0{,}9)$? [Aufgabe laden](?mode=tangential&fn=paraboloid&x0=1&y0=1&dx=0.2&dy=-0.1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$L(x, y) = 1 + (x - 1) + (y - 1)$. Damit ist $L(1{,}2;\, 0{,}9) = 1{,}1$. Der genaue Wert ist $\tfrac12(1{,}44 + 0{,}81) = 1{,}125$. Der Fehler ist $0{,}025$.

</details>

**6. Besondere Punkte.** Bestimme alle Stellen mit waagerechter Tangentialebene von $f(x, y) = \tfrac13 x^3 - x + \tfrac13 y^3 - y$ und ihre Art. [Aufgabe laden](?mode=extrema&fn=berge&_hide=1)

<details><summary>Lösung anzeigen</summary>

$f_x = x^2 - 1$ und $f_y = y^2 - 1$ sind null für $x = \pm1$ und $y = \pm1$. Es ist $D = 4xy$ und $f_{xx} = 2x$. $(1 \mid 1)$ ist ein Tiefpunkt, $(-1 \mid -1)$ ein Hochpunkt. $(1 \mid -1)$ und $(-1 \mid 1)$ sind Sattelpunkte.

</details>

**7. Größtes Produkt.** Für welche Zahlen mit $x + y = 2$ ist $x \cdot y$ am größten? [Aufgabe laden](?mode=neben&nf=produkt&nc=2&nt=0.2&_hide=1)

<details><summary>Lösung anzeigen</summary>

Mit $y = 2 - x$ ist $x \cdot y = 2x - x^2$. Die Ableitung $2 - 2x$ ist null für $x = 1$. Also $x = y = 1$ mit dem Produkt $1$.

</details>

**8. Messfehler.** Eine Dose hat $r = 3$ cm und $h = 8$ cm. Um wie viel wächst das Volumen ungefähr, wenn der Radius um $0{,}1$ cm größer ist? [Aufgabe laden](?mode=anwendung&ap=zylinder&zr=3&zh=8&_hide=1)

<details><summary>Lösung anzeigen</summary>

$V_r = 2\pi r h = 48\pi \approx 150{,}8$ cm². Also wächst $V$ um etwa $150{,}8 \cdot 0{,}1 \approx 15{,}1$ cm³.

</details>

## Für Lehrkräfte

- **Einstieg:** Mit der Wanderkarte beginnen. Höhenlinien und Profil sind aus dem Alltag bekannt.
- **Partielle Ableitungen:** Erst den Schnitt ansehen, dann rechnen.
- **Fehlvorstellungen:** Die Beispiele „Falscher Tiefpunkt“ und „Affensattel“ eignen sich für eine Diskussion vor der Rechnung.
- **Differenzierung:** Das Kriterium mit $D$ und die Nebenbedingung mit Gradienten gehen über den Grundkurs hinaus.
