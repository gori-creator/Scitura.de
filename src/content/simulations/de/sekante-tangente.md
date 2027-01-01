## Worum geht es?

Die **Sekante** ist die Gerade durch zwei Punkte des Graphen: $P(x_0 \mid f(x_0))$ und $Q(x_0 + h \mid f(x_0 + h))$. Ihre Steigung ist der **Differenzenquotient**

$$
m_s = \frac{f(x_0 + h) - f(x_0)}{h}.
$$

Er beschreibt die **mittlere Änderungsrate** von $f$ zwischen $x_0$ und $x_0 + h$. Im Steigungsdreieck ist $h$ die waagrechte und $\Delta y = f(x_0 + h) - f(x_0)$ die senkrechte Seite.

Lässt man $Q$ immer näher an $P$ heranrücken ($h \to 0$), dreht sich die Sekante in eine Grenzlage: die **Tangente** in $P$. Ihre Steigung ist die **Ableitung** von $f$ an der Stelle $x_0$ (lokale Änderungsrate):

$$
f'(x_0) = \lim_{h \to 0} \frac{f(x_0 + h) - f(x_0)}{h}.
$$

Wichtig: $h = 0$ darf man **nicht einsetzen**. Dann stünde $\frac{0}{0}$ da, und durch $0$ kann man nicht teilen. Man betrachtet, wogegen $m_s$ strebt, wenn $h$ immer kleiner wird – von rechts ($h > 0$) und von links ($h < 0$).

### Beispiel: $f(x) = x^2$ (h-Methode)

$$
m_s = \frac{(x_0 + h)^2 - x_0^2}{h} = \frac{2x_0 h + h^2}{h} = 2x_0 + h \;\xrightarrow{\;h \to 0\;}\; 2x_0
$$

Das Kürzen durch $h$ ist erlaubt, solange $h \neq 0$ ist. Also ist $f'(x_0) = 2x_0$, z. B. $f'(1) = 2$. Die Tangente in $P(1 \mid 1)$ hat die Gleichung $y = 2(x - 1) + 1 = 2x - 1$.

Als **Fläche** sieht man das ohne Formeln: $x^2$ ist die Fläche eines Quadrats. Wächst die Seite um $h$, kommen zwei Streifen $x_0 \cdot h$ und eine kleine Ecke $h^2$ dazu. Alle drei Teile sind $h$ breit. Aneinandergelegt ergeben sie einen Streifen der Länge $2x_0 + h$ – das ist der Differenzenquotient. Geht $h$ gegen $0$, verschwindet die Ecke, und $2x_0$ bleibt übrig. [Das Quadrat wächst](?mode=area&st=2)

### Gleichung der Tangente und der Normalen

Die Tangente in $P(x_0 \mid f(x_0))$ hat die Steigung $m = f'(x_0)$:

$$
t(x) = f'(x_0) \cdot (x - x_0) + f(x_0).
$$

Die **Normale** steht in $P$ senkrecht auf der Tangente. Ihre Steigung ist $m_n = -\frac{1}{m}$, denn für senkrechte Geraden gilt $m \cdot m_n = -1$. Ist die Tangente waagrecht ($m = 0$), dann ist die Normale die senkrechte Gerade $x = x_0$. Für den **Steigungswinkel** gilt $\tan \alpha = m$.

### Wenn es keinen Grenzwert gibt: der Knick bei $|x|$

Bei $f(x) = |x|$ und $x_0 = 0$ ist $m_s = \frac{|h|}{h}$. Für jedes $h > 0$ ergibt das $1$, für jedes $h < 0$ ergibt das $-1$. Von rechts und von links kommt also nicht dasselbe heraus. Der Grenzwert existiert nicht, $f$ ist an der Stelle $0$ **nicht differenzierbar**. Am Graphen sieht man einen **Knick**, und es gibt dort keine Tangente.

Nicht jede Funktion mit zwei Termen hat einen Knick. Setzt man die Parabel $x^2$ ab $x = 1$ mit der Geraden $2x - 1$ fort, passen beide glatt aneinander: Von links und von rechts kommt $2$ heraus. Bei $f(x) = \sqrt[3]{x}$ wächst der Differenzenquotient an der Stelle $0$ dagegen über jede Grenze. Die Tangente steht dort senkrecht, und eine senkrechte Gerade hat keine Steigung. Auch an einer **Sprungstelle** gibt es keine Ableitung.

### Durchschnitts- und Momentangeschwindigkeit

Ein Spielzeugauto rollt eine Rampe hinunter und wird gleichmäßig schneller: Nach $t$ Sekunden hat es den Weg $s(t) = 0{,}1t^2 + 0{,}2t$ (in m) zurückgelegt. Die **Sekantensteigung** $\frac{s(t_0 + h) - s(t_0)}{h}$ ist die **Durchschnittsgeschwindigkeit** zwischen $t_0$ und $t_0 + h$, die **Tangentensteigung** $s'(t_0) = 0{,}2t_0 + 0{,}2$ ist die **Momentangeschwindigkeit** – das, was ein Tacho anzeigen würde.

### Steigung einer Straße

Eine Steigung von $12\,\%$ heißt: Auf $100\,\text{m}$ waagrecht geht es $12\,\text{m}$ hoch, also $m = 0{,}12$ und $\alpha = \tan^{-1}(0{,}12) \approx 6{,}8°$. Zwischen zwei Punkten ist das ein **Mittelwert** (Sekante). Wie steil es an einer Stelle wirklich ist, sagt die **Tangente**. Die Bergstrecke in der Simulation ist erfunden, aber maßstäblich gezeichnet; nur das Fahrrad ist zu groß.

### Lokal sieht jeder glatte Graph wie eine Gerade aus

Vergrößert man den Graph um den Punkt $P$ immer stärker, wird er immer gerader und fällt schließlich mit der Tangente zusammen. Bei $f(x) = x^2$ und $x_0 = 1$ ist der Abstand zwischen Graph und Tangente genau $(x - 1)^2$: Bei einem zehnmal kleineren Fenster wird der Abstand hundertmal kleiner. An einem Knick wie bei $|x|$ passiert das nie.

## Ausprobieren

1. Ziehe $Q$ in Richtung $P$ oder drücke **h → 0**. Beobachte den Differenzenquotienten und die Tabelle.
2. Wähle ein negatives $h$: $Q$ liegt dann links von $P$. Ist der Grenzwert derselbe? [h negativ](?h=-1.5)
3. Stelle $h = 0$ ein. Was zeigt die Simulation an, und warum?
4. Blende die Tangente ein und verschiebe $P$. Wo ist die Tangente waagrecht? [Kubische Funktion](?fn=cubic&x0=-1&h=2&tangent=1)
5. Schalte **Ableitungsgraph f′ entstehen lassen** ein und ziehe $P$ langsam von links nach rechts. Welche Funktion entsteht bei $\sin x$? [Sinus](?fn=sin&x0=0.5&h=1&trace=1)
6. Wähle $f(x) = |x|$ mit $x_0 = 0$. Vergleiche die Tabelle für positives und für negatives $h$. [Knick bei |x|](?fn=abs&x0=0&h=1)
7. **Lupe:** Drücke mehrmals „Hineinzoomen“. Ab welcher Vergrößerung kannst du Graph und Tangente nicht mehr unterscheiden? Probiere auch den Knick. [Lupe an der Parabel](?mode=zoom&fn=x2&x0=1&zl=1) · [Lupe am Knick](?mode=zoom&fn=abs&x0=0&zl=3)
8. **Geschwindigkeit:** Zieh $Q$ an $P$ heran. Was zeigen die beiden Zeiger im Tacho? [Spielzeugauto](?mode=speed&x0=2&h=2&tangent=1)
9. **Spiel:** Dreh die orange Gerade, bis sie den Graphen in $P$ nur berührt, und lass prüfen. [Tangente anlegen](?mode=fit&q=1&mu=0)

10. **h-Methode als Fläche:** Geh die vier Schritte durch. Welcher Teil verschwindet, wenn $h$ gegen $0$ geht? [Schritt 3](?mode=area&st=3&ah=0.5)
11. **Von links und rechts:** Welche der sechs Graphen haben an der markierten Stelle eine Ableitung? [Zwei Terme mit Knick](?mode=sides&sf=bend&sh=0.8) · [Zwei Terme, glatt](?mode=sides&sf=smooth&sh=1) · [Senkrechte Tangente](?mode=sides&sf=root3&sh=0.5)
12. **Tangente und Normale:** Zieh $P$ an den Scheitel der Parabel. Was passiert mit der Normalen? [Tangente an x²](?mode=line)
13. **Steigung am Berg:** Lass das Fahrrad fahren. Wo ist es am steilsten, wo fast eben? [Bergauf](?mode=hill) · [Steilste Abfahrt](?mode=hill&bx=150&bd=50)
14. **Üben:** Löse zehn Aufgaben im [Grundniveau](?mode=train&an=1) oder im [erhöhten Niveau](?mode=train&nv=2&an=1).

## Aufgaben

### Aufgabe 1: Differenzenquotienten berechnen

Berechne für $f(x) = x^2$ und $x_0 = 1$ den Differenzenquotienten für $h = 1$, $h = 0{,}5$ und $h = 0{,}1$. Rechne zuerst von Hand und vergleiche dann mit der Tabelle. Gegen welchen Wert streben die Ergebnisse?

<details>
<summary>Lösung anzeigen</summary>

- $h = 1$: $\frac{4 - 1}{1} = 3$
- $h = 0{,}5$: $\frac{2{,}25 - 1}{0{,}5} = 2{,}5$
- $h = 0{,}1$: $\frac{1{,}21 - 1}{0{,}1} = 2{,}1$

Allgemein ist $m_s = 2 + h$, die Werte streben gegen $f'(1) = 2$. [In der Simulation zeigen](?x0=1&h=0.5)

</details>

### Aufgabe 2: h-Methode mit negativem h

Bestimme mit der h-Methode die Ableitung von $f(x) = x^2$ an der Stelle $x_0 = -2$. Berechne außerdem $m_s$ für $h = 1$ und für $h = -1$. Was bedeutet das Vorzeichen von $f'(-2)$?

<details>
<summary>Lösung anzeigen</summary>

$m_s = 2x_0 + h = -4 + h$. Für $h = 1$ ist $m_s = -3$, für $h = -1$ ist $m_s = -5$. Von beiden Seiten strebt $m_s$ gegen $-4$, also $f'(-2) = -4$. Die Tangente fällt: Der Graph ist an dieser Stelle fallend. [In der Simulation zeigen](?x0=-2&h=1&tangent=1)

</details>

### Aufgabe 3: Waagrechte Tangente

Bei $f(x) = 0{,}25x^3 - x$ gibt es zwei Stellen mit waagrechter Tangente. Suche sie in der Simulation und berechne sie mit $f'(x) = 0{,}75x^2 - 1$.

<details>
<summary>Lösung anzeigen</summary>

$0{,}75x^2 - 1 = 0 \Rightarrow x^2 = \frac{4}{3} \Rightarrow x = \pm\frac{2}{\sqrt{3}} \approx \pm 1{,}15$. Dort liegen ein Hochpunkt ($x \approx -1{,}15$) und ein Tiefpunkt ($x \approx 1{,}15$). Bei $x_0 = 1{,}15$ zeigt die Simulation $f'(1{,}15) \approx -0{,}008$, weil $1{,}15$ nur gerundet ist. [In der Simulation zeigen](?fn=cubic&x0=1.15&h=0.8&tangent=1)

</details>

### Aufgabe 4: Ableitung der Sinusfunktion

Ziehe bei $f(x) = \sin x$ mit eingeschaltetem Ableitungsgraphen den Punkt $P$ über den Graphen. Welche bekannte Funktion entsteht?

<details>
<summary>Lösung anzeigen</summary>

Es entsteht die Kosinusfunktion: $(\sin x)' = \cos x$. Zum Beispiel ist die Steigung bei $x = 0$ gleich $1$ und an den Hoch- und Tiefpunkten gleich $0$. [In der Simulation zeigen](?fn=sin&x0=0&h=1&trace=1&tangent=1)

</details>

### Aufgabe 5: Tangente an die e-Funktion

Berechne für $f(x) = e^x$ und $x_0 = 0$ den Differenzenquotienten für $h = 1$ und $h = 0{,}1$ mit dem Taschenrechner. Schätze daraus $f'(0)$ und gib die Gleichung der Tangente in $P(0 \mid 1)$ an.

<details>
<summary>Lösung anzeigen</summary>

- $h = 1$: $\frac{e - 1}{1} \approx 1{,}718$
- $h = 0{,}1$: $\frac{e^{0{,}1} - 1}{0{,}1} \approx 1{,}052$

Die Werte streben gegen $f'(0) = 1$. Die Tangente ist $y = x + 1$. [In der Simulation zeigen](?fn=exp&x0=0&h=0.1&tangent=1)

</details>

### Aufgabe 6: Spielzeugauto

Das Auto legt den Weg $s(t) = 0{,}1t^2 + 0{,}2t$ (in m, $t$ in s) zurück. Berechne die Durchschnittsgeschwindigkeit zwischen $t = 2\,\text{s}$ und $t = 4\,\text{s}$ und die Momentangeschwindigkeit bei $t = 3\,\text{s}$. Was fällt auf? [Aufgabe laden](?mode=speed&x0=2&h=2&tangent=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$s(4) = 1{,}6 + 0{,}8 = 2{,}4\,\text{m}$, $s(2) = 0{,}4 + 0{,}4 = 0{,}8\,\text{m}$, also $\bar v = \frac{2{,}4 - 0{,}8}{2}\,\frac{\text{m}}{\text{s}} = 0{,}8\,\frac{\text{m}}{\text{s}}$. Mit $s'(t) = 0{,}2t + 0{,}2$ ist $s'(3) = 0{,}8\,\frac{\text{m}}{\text{s}}$ – genau gleich. Bei quadratischen Funktionen ist die Sekantensteigung über $[a;\,b]$ immer gleich der Tangentensteigung in der Mitte. [In der Simulation zeigen](?mode=speed&x0=3&h=0.001&tangent=1)

</details>

### Aufgabe 7: Knick bei $|x|$

Berechne für $f(x) = |x|$ an der Stelle $x_0 = 0$ den Differenzenquotienten für $h = 0{,}1$ und für $h = -0{,}1$. Hat der Graph bei $0$ eine Tangente?

<details>
<summary>Lösung anzeigen</summary>

$h = 0{,}1$: $\frac{0{,}1 - 0}{0{,}1} = 1$. $\;h = -0{,}1$: $\frac{0{,}1 - 0}{-0{,}1} = -1$. Rechts kommt immer $1$, links immer $-1$ heraus. Es gibt keinen gemeinsamen Grenzwert, also keine Ableitung und keine Tangente bei $0$. An jeder anderen Stelle ist $|x|$ differenzierbar ($f'(x) = -1$ für $x < 0$, $f'(x) = 1$ für $x > 0$). [In der Simulation zeigen](?fn=abs&x0=0&h=-0.1&tangent=1)

</details>

### Aufgabe 8: Gleichung von Tangente und Normale

Bestimme für $f(x) = x^2$ die Gleichungen der Tangente und der Normalen an der Stelle $x_0 = 1$. Wie groß ist der Steigungswinkel der Tangente? [Aufgabe laden](?mode=line&lf=x2&lx=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$f(1) = 1$ und $f'(1) = 2$. Tangente: $y = 2(x - 1) + 1 = 2x - 1$. Normale: $m_n = -\frac{1}{2}$, also $y = -0{,}5(x - 1) + 1 = -0{,}5x + 1{,}5$. Winkel: $\alpha = \tan^{-1}(2) \approx 63{,}4°$. [In der Simulation zeigen](?mode=line&lf=x2&lx=1)

</details>

### Aufgabe 9: Knick oder glatt?

Es sei $f(x) = x^2$ für $x \le 1$ und $f(x) = 2 - x$ für $x > 1$. Untersuche den Differenzenquotienten an der Stelle $1$ von links und von rechts. Ist $f$ dort differenzierbar? [Aufgabe laden](?mode=sides&sf=bend&sh=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Links ($h < 0$): $\frac{(1 + h)^2 - 1}{h} = 2 + h \to 2$. Rechts ($h > 0$): $\frac{2 - (1 + h) - 1}{h} = \frac{-h}{h} = -1$. Die Grenzwerte sind verschieden, der Graph hat einen Knick: $f$ ist bei $1$ nicht differenzierbar. [In der Simulation zeigen](?mode=sides&sf=bend&sh=1)

</details>

### Aufgabe 10: Eine andere Funktion mit der h-Methode

Leite $f(x) = 3x^2 + x$ mit der h-Methode an einer Stelle $x_0$ ab und berechne $f'(2)$.

<details>
<summary>Lösung anzeigen</summary>

$\frac{3(x_0 + h)^2 + (x_0 + h) - 3x_0^2 - x_0}{h} = \frac{6x_0 h + 3h^2 + h}{h} = 6x_0 + 3h + 1 \to 6x_0 + 1$. Also $f'(2) = 13$.

</details>

## Ideen für den Unterricht

- **Einsatz:** Oberstufe, Einführung der Differentialrechnung (Sekanten- und Tangentensteigung, mittlere und lokale Änderungsrate, Ableitungsfunktion, Tangentengleichung). Die Animation **h → 0** verkleinert $h$ logarithmisch, sodass die Annäherung gleichmäßig sichtbar bleibt.
- **Tabelle:** Die Annäherungstabelle zeigt die Differenzenquotienten für $h = 1;\ 0{,}1;\ 0{,}01;\ 0{,}001$ mit dem Vorzeichen des eingestellten $h$. Sie eignet sich gut, um den Grenzwertbegriff numerisch vorzubereiten. Lassen Sie die Klasse die Werte zuerst vermuten oder von Hand rechnen.
- **h = 0:** Stellt man $h = 0$ ein, ist der Differenzenquotient nicht definiert ($\frac{0}{0}$); die Simulation zeigt dann nur die Tangente. Das ist ein guter Anlass, über den Unterschied zwischen „$h = 0$ einsetzen“ und „Grenzwert für $h \to 0$“ zu sprechen.
- **Beidseitiger Grenzwert:** Vergleichen Sie $h > 0$ und $h < 0$ zuerst bei $x^2$ (gleicher Grenzwert) und dann bei $|x|$ (verschiedene Werte). So wird greifbar, warum Differenzierbarkeit mehr verlangt als „der Graph hat keinen Sprung“.
- **Lupe:** Die Ansicht „Lupe“ macht die Idee der lokalen Linearität sichtbar: Differenzierbar heißt, im Kleinen wie eine Gerade auszusehen. Der Knick bei $|x|$ ist das Gegenbeispiel.
- **Spiel „Tangente anlegen“:** Die Aufgaben sind nummeriert. Bewertet wird die Abweichung des Steigungswinkels, so sind steile und flache Stellen gleich fair. Ein gutes Warm-up, bevor die Ableitung berechnet wird.
- **h-Methode als Fläche:** Die Ansicht geht in vier Schritten vor und passt gut vor die Rechnung an der Tafel. Der Schritt „durch $h$ teilen“ wird als Länge des Streifens sichtbar.
- **Aufgaben:** „Üben“ hat neun Aufgabenarten im Grundniveau und zehn im erhöhten Niveau. Die Nummer steht im Link, so bekommen alle dieselbe Aufgabe.
- **Häufige Stolpersteine:**
  - Steigung in Prozent und Winkel werden verwechselt: $100\,\%$ sind $45°$, nicht $90°$.
  - „Die Tangente berührt den Graphen nur in einem Punkt“ – bei der kubischen Funktion schneidet die Tangente den Graphen oft noch an einer anderen Stelle.
  - Sekante und Tangente werden verwechselt. In der Simulation ist die Sekante durchgezogen und die Tangente gestrichelt, die Legende zeigt beide Linienarten.
  - Beim Kürzen durch $h$ wird vergessen, dass das nur für $h \neq 0$ gilt.
