## Worum geht es?

Ein **dynamisches System** beschreibt, wie sich ein Zustand mit der Zeit verändert, wobei die Regel festlegt, was als Nächstes passiert. Schon sehr einfache Regeln können erstaunliches Verhalten erzeugen: regelmäßige Schwingungen, scheinbaren Zufall oder Figuren, die verkleinerte Kopien von sich selbst enthalten.

### Räuber und Beute

Es gibt $x$ Beutetiere (zum Beispiel Schneeschuhhasen) und $y$ Räuber (zum Beispiel Luchse). Das **Lotka-Volterra-Modell** beschreibt die Änderungsraten:

$$x' = a\,x - b\,x\,y, \qquad y' = d\,x\,y - c\,y$$

- Ohne Räuber wächst die Beute exponentiell (Rate $a$).
- Ohne Beute sterben die Räuber aus (Rate $c$).
- Begegnungen ($x \cdot y$) verringern die Beute und vermehren die Räuber.

In der Simulation sind $b = 0{,}1$ und $d = 0{,}075$ fest. Das Ergebnis sind **phasenverschobene Schwingungen**: Die Räuber erreichen ihr Maximum, nachdem die Beute ihr Maximum hatte. Im **Phasendiagramm** (Beute nach rechts, Räuber nach oben) entsteht eine geschlossene Bahn um das **Gleichgewicht** $\big(\tfrac{c}{d} \mid \tfrac{a}{b}\big)$.

Zwei Eigenschaften sind besonders:

- Das Gleichgewicht ist **neutral stabil**: Nachbarbahnen umkreisen es, ohne sich ihm zu nähern oder sich zu entfernen. Längs jeder Bahn bleibt $V = d\,x - c\ln x + b\,y - a\ln y$ gleich.
- Der **Mittelwert** über eine volle Periode ist genau das Gleichgewicht (Volterra): Aus $\tfrac{y'}{y} = d\,x - c$ folgt nach einem Umlauf, dass der Mittelwert von $x$ gleich $\tfrac{c}{d}$ ist.

Wächst die Beute nur **begrenzt** ($a\,x\,(1 - \tfrac{x}{K})$), ändert sich das Bild: Die Schwingung wird gedämpft und die Bahn läuft auf das Gleichgewicht $\big(\tfrac{c}{d} \mid \tfrac{a}{b}(1 - \tfrac{c}{d\,K})\big)$ zu, sofern $K > \tfrac{c}{d}$ ist. Sonst sterben die Räuber aus.

Das Modell ist stark vereinfacht. Echte Bestände hängen auch von Krankheiten, Wetter, Jagd und anderen Arten ab. Luchs und Schneeschuhhase sind ein bekanntes Beispiel für Schwankungen, die Simulation zeigt dazu aber keine Messdaten.

### Die logistische Folge

Eine Population wird als Anteil $x$ zwischen 0 und 1 gemessen, wächst mit dem Faktor $r$ und wird durch knappe Nahrung gebremst:

$$x_{n+1} = r \cdot x_n \cdot (1 - x_n)$$

Im **Spinnwebdiagramm** läuft man abwechselnd senkrecht zur Parabel und waagerecht zur Geraden $y = x$. Die **festen Werte** sind $0$ und $1 - \tfrac1r$. Ein fester Wert zieht die Folge an, wenn dort $|f'| < 1$ ist. Bei $1 - \tfrac1r$ ist $|f'| = |2 - r|$.

| $r$ | Verhalten auf lange Sicht |
| --- | --- |
| bis 1 | die Folge geht gegen 0 |
| 1 bis 3 | Annäherung an $1 - \tfrac1r$ |
| 3 bis $1 + \sqrt6 \approx 3{,}449$ | Periode 2 |
| danach bis $r_\infty \approx 3{,}5699$ | Periode 4, 8, 16, … |
| ab $r_\infty$ bis 4 | **Chaos**, unterbrochen von Fenstern mit Ordnung |

Für $r > 4$ verlässt die Folge das Intervall $[0;1]$.

Die **Abstände** zwischen zwei Verdopplungsstellen werden immer kleiner; ihr Verhältnis nähert sich der **Feigenbaum-Konstante** $\delta \approx 4{,}6692$. Oberhalb von $r_\infty$ ist nicht überall Chaos: Ab $1 + \sqrt8 \approx 3{,}828$ gibt es zum Beispiel ein Fenster mit Periode 3.

### Chaos und Empfindlichkeit

Chaos ist **kein Zufall**: Gleicher Startwert und gleiche Regel ergeben exakt dieselbe Folge. Trotzdem kann man chaotische Folgen nicht lange vorhersagen, denn winzige Unterschiede im Startwert wachsen im Mittel etwa exponentiell. Der **Lyapunov-Exponent** misst dieses Wachstum; bei $r = 4$ ist er $\ln 2$. Ähnliches erlebt man beim [Doppelpendel](../../../physik/schwingungen-und-wellen/doppelpendel-chaos/).

### Fraktale

Ein **Fraktal** entsteht, wenn eine Regel immer wieder auf kleinere Teile angewendet wird. Es enthält **verkleinerte Kopien des Ganzen** (Selbstähnlichkeit). Das heißt nicht, dass jeder beliebige Ausschnitt wie das Ganze aussieht.

- **Koch-Schneeflocke:** Jede Strecke wird gedrittelt, und über das mittlere Drittel kommt eine Spitze. Je Stufe wird der Rand $\tfrac43$-mal so lang. Die Fläche nähert sich dem $\tfrac85$-Fachen des Startdreiecks.
- **Sierpinski-Dreieck:** Aus jedem Dreieck wird das mittlere Teildreieck entfernt. Die Fläche wird je Stufe mit $\tfrac34$ multipliziert.
- **Cantor-Menge:** Aus jeder Strecke wird das mittlere Drittel entfernt. Die Gesamtlänge ist $(\tfrac23)^n$.

Besteht ein Fraktal aus $N$ Kopien im Maßstab $1 : s$, so ist seine **Ähnlichkeitsdimension** $D = \tfrac{\ln N}{\ln s}$: Koch-Kurve $\approx 1{,}2619$, Sierpinski-Dreieck $\approx 1{,}5850$, Cantor-Menge $\approx 0{,}6309$.

### Küstenlänge

Misst man eine zerklüftete Linie mit einem immer kürzeren Lineal, findet man mehr Buchten und misst mehr. Bei echten Küsten gilt das **nur näherungsweise und nur in einem Bereich von Maßstäben**. Ein glatter Bogen nähert sich dagegen seiner Länge.

### Ausblick: Mandelbrot-Menge

Zu jeder komplexen Zahl $c$ gehört die Folge $z_{n+1} = z_n^2 + c$ mit $z_0 = 0$. Die Mandelbrot-Menge enthält alle $c$, für die diese Folge beschränkt bleibt. Für reelle $c$ entspricht sie der logistischen Folge mit $c = \tfrac{r(2 - r)}{4}$. Mehr zu [komplexen Zahlen](../../zahlen-und-operationen/komplexe-zahlen/).

Verwandte Themen: [Wachstumsmodelle](../../funktionen/wachstumsmodelle/), [exponentielles Wachstum](../../funktionen/exponentielles-wachstum/), [Folgen und Reihen](../../funktionen/folgen-und-reihen-grenzwert/) und [Richtungsfelder](../richtungsfeld-differenzialgleichungen/).

## Ausprobieren

- [Hasen und Füchse](?mode=raeuber&a=1&c=1.5&x0=30&y0=5&tm=4): Spiele die Zeit ab. Wann gibt es die meisten Räuber?
- [Mittelwerte](?mode=raeuber&a=1&c=1.5&x0=40&y0=10&tm=8&mw=1): Vergleiche die gestrichelten Mittelwerte mit dem Gleichgewicht.
- [Geschlossene Bahnen](?mode=feld&x0=35&y0=10&gr=0&nk=1): Tippe an verschiedene Stellen. Was haben alle Bahnen gemeinsam?
- [Gedämpfte Schwingung](?mode=feld&x0=40&y0=4&gr=1&gk=60): Verkleinere $K$ bis unter 20. Was geschieht mit den Räubern?
- [Spinnweb bei r = 3,2](?mode=logistisch&r=3.2&xs=0.2&ln=30): Erhöhe $r$ in kleinen Schritten bis 4.
- [Feigenbaum-Diagramm](?mode=feigenbaum&fw=ganz&ru=3.2): Tippe ins Diagramm und wähle dann die Ausschnitte.
- [Kopie im Fenster](?mode=feigenbaum&fw=kopie&ru=3.845): Vergleiche dieses Bild mit dem ganzen Diagramm.
- [Winziger Unterschied](?mode=empfindlich&er=3.9&ex=0.2&ed=6&en=50): Ab welchem Schritt laufen die Folgen auseinander?
- [Chaos-Spiel](?mode=fraktal&fk=spiel&np=30000): Welche Figur entsteht aus lauter zufälligen Schritten?
- [Zerklüftete Küste](?mode=kueste&ck=kueste&lk=4): Wie ändert sich die Länge mit dem Lineal?
- [Mandelbrot](?mode=mandel&mz=ganz&cr=-1&ci=0&mn=12): Verfolge die Folge für verschiedene Punkte.

## Aufgaben

**1. Gleichgewicht.** Bestimme für $a = 1$, $b = 0{,}1$, $c = 1{,}5$ und $d = 0{,}075$ das Gleichgewicht mit beiden Arten. [Aufgabe laden](?mode=raeuber&a=1&c=1.5&x0=30&y0=5&_hide=1)

<details><summary>Lösung anzeigen</summary>

Beide Änderungsraten sind $0$: $x = \tfrac{c}{d} = 20$ und $y = \tfrac{a}{b} = 10$.

</details>

**2. Begrenzte Beute.** Wie groß ist der Räuberbestand im Gleichgewicht, wenn zusätzlich $K = 60$ gilt? [Aufgabe laden](?mode=feld&a=1&c=1.5&x0=40&y0=4&gr=1&gk=60&_hide=1)

<details><summary>Lösung anzeigen</summary>

$y = \tfrac{a}{b}\big(1 - \tfrac{x}{K}\big)$ mit $x = 20$: $10 \cdot (1 - \tfrac13) = \tfrac{20}{3} \approx 6{,}67$.

</details>

**3. Fester Wert.** Gegen welchen Wert strebt die logistische Folge für $r = 2{,}5$? Ist er anziehend? [Aufgabe laden](?mode=logistisch&r=2.5&xs=0.2&ln=30&_hide=1)

<details><summary>Lösung anzeigen</summary>

$x = 1 - \tfrac1r = 0{,}6$. Wegen $|2 - r| = 0{,}5 < 1$ ist er anziehend.

</details>

**4. Periode ablesen.** Welche Periode hat die Folge für $r = 3{,}2$? Lies die beiden Werte ab. [Aufgabe laden](?mode=logistisch&r=3.2&xs=0.2&ln=30&_hide=1)

<details><summary>Lösung anzeigen</summary>

Periode 2 mit den Werten $0{,}513$ und $0{,}799$.

</details>

**5. Schneeflocke.** Das Startdreieck hat die Seitenlänge 1. Wie lang ist der Rand nach 5 Stufen? [Aufgabe laden](?mode=fraktal&fk=koch&fn=5&_hide=1)

<details><summary>Lösung anzeigen</summary>

$3 \cdot \big(\tfrac43\big)^5 = \tfrac{1024}{81} \approx 12{,}64$.

</details>

**6. Sierpinski.** Wie viele Dreiecke gibt es nach 6 Stufen, und welcher Anteil der Fläche ist übrig? [Aufgabe laden](?mode=fraktal&fk=sierpinski&fn=6&_hide=1)

<details><summary>Lösung anzeigen</summary>

$3^6 = 729$ Dreiecke und $\big(\tfrac34\big)^6 \approx 0{,}178$, also etwa 18 % der Fläche.

</details>

**7. Empfindlichkeit.** Für $r = 3{,}9$ unterscheiden sich die Startwerte um $0{,}000001$. Ab welchem Schritt ist der Abstand größer als $0{,}1$? [Aufgabe laden](?mode=empfindlich&er=3.9&ex=0.2&ed=6&en=30&_hide=1)

<details><summary>Lösung anzeigen</summary>

Ab Schritt 22. Mit einem Unterschied von $0{,}0001$ sind es nur 16 Schritte.

</details>

**8. Mandelbrot.** Berechne die ersten vier Glieder der Folge für $c = -1$. Gehört $c$ zur Menge? [Aufgabe laden](?mode=mandel&cr=-1&ci=0&mn=4&_hide=1)

<details><summary>Lösung anzeigen</summary>

$z_1 = -1$, $z_2 = 0$, $z_3 = -1$, $z_4 = 0$. Die Folge pendelt, bleibt also beschränkt: $c$ gehört zur Menge.

</details>

## Ideen für den Unterricht

- Räuber und Beute als Gruppenspiel mit Spielmarken: Wer nachzählt, findet eine zeitversetzte Schwankung, aber keine glatte Kurve. Danach Modell und Wirklichkeit vergleichen.
- Die logistische Folge zuerst mit dem Taschenrechner für $r = 2{,}5$ und $r = 3{,}2$ rechnen, dann vermuten, was bei $r = 3{,}5$ geschieht.
- Zwei Gruppen rechnen dieselbe chaotische Folge, eine rundet auf drei Stellen. Ab wann weichen sie ab?
- Koch-Kurve auf Karopapier oder Dreiecksgitter zeichnen und Länge in einer Tabelle führen.
- Mit einem Zirkel eine Küstenlinie auf einer Karte mit verschiedenen Öffnungen ausmessen und über Grenzen des Fraktalmodells sprechen.
