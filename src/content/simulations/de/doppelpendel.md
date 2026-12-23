## Worum geht es?

Ein einzelnes [Fadenpendel](../fadenpendel/) ist der Inbegriff der Regelmäßigkeit. Hängt man an seine Masse ein zweites Pendel, entsteht ein **Doppelpendel**. Es folgt genauso festen Gesetzen wie das einfache, kann aber wild und scheinbar unberechenbar schwingen. Daran lässt sich studieren, was **deterministisches Chaos** bedeutet.

Die Simulation hat sieben Ansichten: die Bewegung mit Spur, die kleinen Schwingungen, die Empfindlichkeit gegen den Start, die Vorhersage, die Energie, Ordnung und Chaos (Karte der Startwinkel und eine Zahlenfolge) und Üben.

## Die Bewegung

Zwei Punktmassen $m_1$ und $m_2$ hängen an masselosen, starren Stangen der Längen $l_1$ und $l_2$. Die Winkel $\theta_1$ und $\theta_2$ werden gegen die Senkrechte gemessen. Die Bewegungsgleichungen folgen aus Bewegungsenergie minus Lageenergie (Lagrange-Verfahren):

$$
(m_1+m_2)\,l_1\,\ddot\theta_1 + m_2\,l_2\cos\Delta\,\ddot\theta_2 = -m_2\,l_2\sin\Delta\,\dot\theta_2^2 - (m_1+m_2)\,g\sin\theta_1
$$

$$
l_1\cos\Delta\,\ddot\theta_1 + l_2\,\ddot\theta_2 = l_1\sin\Delta\,\dot\theta_1^2 - g\sin\theta_2, \qquad \Delta = \theta_1-\theta_2
$$

Eine Formel für die Lösung gibt es im Allgemeinen nicht. Der Rechner löst die Gleichungen deshalb Schritt für Schritt (Runge-Kutta-Verfahren 4. Ordnung, Schrittweite $0{,}002\ \text{s}$). Die Schrittweite ist fest, damit ein geteilter Link dasselbe Bild liefert. Nur bei sehr ungleichen Massen oder Längen und schneller Bewegung wird ein Schritt nach einer festen Regel unterteilt, sonst ginge dort Energie verloren oder entstünde neu. [Weit ausgelenkt](?mode=pendel&a1=120&a2=120&t=8)

## Kleine Ausschläge: zwei Eigenschwingungen

Bei kleinen Winkeln darf man $\sin\theta$ durch $\theta$ ersetzen und die quadratischen Geschwindigkeiten weglassen. Dann gibt es zwei **Eigenschwingungen**, in denen beide Stangen im Takt schwingen. Bei gleichen Massen und gleichen Längen $L$ gilt

$$
\omega^2 = \frac{g}{L}\,\bigl(2 \mp \sqrt2\bigr), \qquad \frac{\theta_2}{\theta_1} = \pm\sqrt2
$$

Die langsame Schwingung ist **gleichsinnig**, die schnelle **gegensinnig**. Für $L = 1\ \text{m}$ sind die Frequenzen $0{,}382\ \text{Hz}$ und $0{,}921\ \text{Hz}$. Jede andere kleine Bewegung ist eine Überlagerung der beiden. Sie wiederholt sich nicht exakt, weil das Frequenzverhältnis $1+\sqrt2$ keine Bruchzahl ist, bleibt aber völlig vorhersagbar. [Gleichsinnig](?mode=klein&mo=gleich&amp=2) und [gegensinnig](?mode=klein&mo=gegen&amp=2).

Die Näherung gilt nur für sehr kleine Winkel. Bei $8^\circ$ verschiebt sich die Frequenz der gegensinnigen Schwingung schon so weit, dass die volle Rechnung nach einigen Sekunden sichtbar abweicht. [Ausprobieren](?mode=klein&mo=gegen&amp=8&nl=1)

Ähnliche Überlagerungen von gekoppelten Schwingern trifft man bei [Wellen](../transversal-longitudinalwellen/) wieder. Ein einzelner Schwinger mit linearer Kraft ist das [Federpendel](../federpendel/), den Antrieb von außen zeigt die [Resonanz](../erzwungene-schwingung-resonanz/).

## Empfindlichkeit: der Schmetterlingseffekt

Startet man zwei Doppelpendel aus fast gleichen Lagen, wächst ihr Unterschied zuerst **exponentiell**:

$$
d(t) \approx d_0 \cdot e^{\lambda t}, \qquad T_2 = \frac{\ln 2}{\lambda}
$$

$\lambda$ heißt **Lyapunov-Exponent**, $T_2$ ist die **Verdopplungszeit**. In der Ansicht wird $\lambda$ **gemessen**: als Steigung der Ausgleichsgeraden an $\ln d$, vom Beginn des Wachstums bis zum ersten Erreichen von $30^\circ$. Als Unterschied $d$ zählt dabei ein gemeinsames Maß aus beiden Winkeldifferenzen und (umgerechnet) den Differenzen der Winkelgeschwindigkeiten. Danach geht es nicht weiter: Ein Winkel kann höchstens um eine halbe Drehung verschieden sein. Der Unterschied **sättigt**.

Für den Start $120^\circ/120^\circ$ und den Unterschied $0{,}001^\circ$ misst die Simulation $\lambda \approx 1{,}18\ \text{s}^{-1}$, also eine Verdopplung etwa alle $0{,}59\ \text{s}$, und nach rund $9\ \text{s}$ sind $30^\circ$ erreicht. Diese Zahlen gelten nur für diesen Lauf. Andere Starts und kleinere Startunterschiede liefern andere Werte, weil das Wachstum von Ort zu Ort verschieden stark ist. [Messen](?mode=empfind&dk=3&t=20)

## Wie weit reicht eine Vorhersage?

Kennt man den Start nur auf $\delta$ genau und duldet einen Fehler bis zur Toleranz $\varepsilon$, ist die Vorhersage ungefähr so lange brauchbar:

$$
t \approx \frac{\ln(\varepsilon/\delta)}{\lambda}
$$

Zehnmal genauer zu messen bringt nur die **feste** Spanne $\ln 10/\lambda$ dazu, bei $\lambda = 1{,}2\ \text{s}^{-1}$ knapp zwei Sekunden. Ein Rechner mit 16 Stellen hilft ebenso nur wenig: Auch seine Fehler verdoppeln sich. Und selbst die Schrittweite entscheidet: Zwei Rechnungen mit $0{,}002\ \text{s}$ und $0{,}001\ \text{s}$ und **gleichem Start** laufen nach rund $14\ \text{s}$ auseinander. [Vergleich](?mode=vorher&vgl=rechnung&dk=3)

Auch die Atmosphäre ist in diesem Sinn empfindlich. Eine Wettervorhersage verliert meist nach etwa zwei Wochen ihren Wert. Das ist eine Größenordnung und hängt von Wetterlage und Größe der betrachteten Strukturen ab. Die Atmosphäre ist außerdem viel verwickelter als ein Doppelpendel. Das Klima, also Mittelwerte über lange Zeit, ist eine andere Frage.

## Energie

Ohne Reibung gilt

$$
E = E_\text{kin} + E_\text{pot} = \text{const.}
$$

mit der Lageenergie über der Ruhelage $E_\text{pot} = (m_1+m_2)g\,l_1(1-\cos\theta_1) + m_2 g\,l_2(1-\cos\theta_2)$. Chaos verletzt die Energieerhaltung **nicht**. Die Energie ist sogar eine Prüfung für das Rechenverfahren: Das Euler-Verfahren erfindet Energie, und auch ein zu großer Schritt verfälscht sie. Ein kleiner Energiefehler beweist aber nicht, dass die Bahn genau ist. [Euler ansehen](?mode=energie&vf=euler&a1=90&a2=90&t=20)

Ein Überschlag braucht Energie: unten mindestens $2m_2 g l_2$, oben mindestens $2(m_1+m_2) g l_1$. Mit Reibung sinkt die Energie, bis kein Überschlag mehr möglich ist, und die Bewegung wird klein und regelmäßig. [Mit Reibung](?mode=energie&gam=0.3&t=25)

## Ordnung und Chaos

Die **Karte** färbt jeden Startpunkt $(\theta_1, \theta_2)$ nach der Zeit bis zum ersten Überschlag. Innerhalb der gestrichelten Grenze reicht die Energie für keinen Überschlag. Außerhalb liegen Gebiete mit schnellem und mit spätem Überschlag dicht und zerklüftet nebeneinander. Die Karte ist auf $101 \times 101$ Punkte gerastert und endet nach $15\ \text{s}$. Sie zeigt nicht, ob eine Bewegung chaotisch ist, sondern nur, wann die erste Stange überschlägt. [Karte](?mode=karte&kt=flip)

Ein zweites, viel einfacheres Beispiel ist die **logistische Abbildung** $x_{n+1} = r\,x_n(1-x_n)$. Für $r = 3{,}2$ pendelt sie zwischen zwei Werten, für $r = 3{,}5$ zwischen vieren, für $r = 4$ ist sie chaotisch mit dem Exponenten $\lambda = \ln 2$ je Schritt. [Periode 4](?mode=karte&kt=log&r=3.5) und [Chaos](?mode=karte&kt=log&r=4).

## Fünf Dinge, die man leicht falsch versteht

1. **Chaos heißt nicht Zufall.** Gleicher Start ergibt dieselbe Bahn. [Gleicher Start](?mode=empfind&dk=gleich)
2. **Ein genauerer Rechner hilft nur ein Stück.** [Vorhersage](?mode=vorher&dk=5)
3. **Das Doppelpendel ist nicht immer chaotisch.** [Kleine Winkel](?mode=empfind&a1=12&a2=12&dk=3&np=8&t=30)
4. **Chaos verletzt keine Erhaltungssätze.** [Energie](?mode=energie&t=12)
5. **Kleine Unterschiede bleiben nicht immer klein.** [Schmetterlingseffekt](?mode=empfind&dk=5&t=20)

## Grenzen des Modells

Die Stangen sind starr und ohne Masse, die Gelenke reibungsfrei und die Bewegung liegt in einer Ebene. Die Reibung ist nur ein einfacher Widerstand. Ein echtes Doppelpendel verhält sich qualitativ ähnlich, aber nicht Sekunde für Sekunde gleich. Und auch die Simulation zeigt nach langer Zeit nur **eine mögliche Bahn**: Rundungen und die Schrittweite wirken wie ein winzig anderer Start. Auf verschiedenen Geräten kann die Bahn nach langer Zeit deshalb abweichen.

## Aufgaben

**1. Verdopplung.** Der Unterschied verdoppelt sich alle $0{,}6\ \text{s}$ und beträgt am Start $0{,}001^\circ$. Nach welcher Zeit ist er etwa $30^\circ$? [Aufgabe laden](?mode=empfind&dk=3&_hide=1)

<details><summary>Lösung anzeigen</summary>

$30 / 0{,}001 = 30\,000 \approx 2^{14{,}9}$, also etwa $14{,}9 \cdot 0{,}6\ \text{s} \approx 9\ \text{s}$.

</details>

**2. Zehnmal genauer.** $\lambda = 1{,}2\ \text{s}^{-1}$. Wie viel länger hält die Vorhersage, wenn man den Start zehnmal genauer kennt? [Aufgabe laden](?mode=vorher&dk=4&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\Delta t = \ln 10 / \lambda = 2{,}30 / 1{,}2\ \text{s} \approx 1{,}9\ \text{s}$, unabhängig vom Ausgangsfehler.

</details>

**3. Eigenfrequenz.** $L = 1\ \text{m}$, gleiche Massen. Wie groß ist die Frequenz der gleichsinnigen Eigenschwingung? [Aufgabe laden](?mode=klein&mo=gleich&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\omega = \sqrt{9{,}81\,(2-\sqrt2)}\ \text{s}^{-1} \approx 2{,}397\ \text{s}^{-1}$, also $f = \omega/(2\pi) \approx 0{,}382\ \text{Hz}$.

</details>

**4. Energie.** $m_1 = m_2 = 1\ \text{kg}$, $l_1 = l_2 = 1\ \text{m}$, Start in Ruhe bei $\theta_1 = \theta_2 = 120^\circ$. Wie groß ist die Energie? Reicht sie für einen Überschlag oben? [Aufgabe laden](?mode=energie&a1=120&a2=120&t=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$E = 2 \cdot 9{,}81 \cdot 1{,}5 + 9{,}81 \cdot 1{,}5 = 44{,}1\ \text{J}$. Oben sind mindestens $2 \cdot 2 \cdot 9{,}81 = 39{,}2\ \text{J}$ nötig: Ein Überschlag ist energetisch möglich. Die Energie allein sagt aber nicht, dass er geschieht.

</details>

**5. Logistische Abbildung.** $r = 3{,}5$, $x_0 = 0{,}3$. Berechne $x_1$ und $x_2$. [Aufgabe laden](?mode=karte&kt=log&r=3.5&x0=0.3&_hide=1)

<details><summary>Lösung anzeigen</summary>

$x_1 = 3{,}5 \cdot 0{,}3 \cdot 0{,}7 = 0{,}735$; $x_2 = 3{,}5 \cdot 0{,}735 \cdot 0{,}265 = 0{,}6817$.

</details>

## Ideen für den Unterricht

- **Versuch:** Ein Doppelpendel aus zwei Leisten und Schrauben bauen, zweimal aus „derselben“ Lage starten und filmen. Wie weit kann man die Lage wiederholen?
- **Vermutung prüfen:** Vor dem Start der Ansicht „Empfindlichkeit“ schätzen, wann der Unterschied sichtbar wird, dann messen.
- **Mathematik:** exponentielles Wachstum, logarithmische Darstellung und Ausgleichsgerade.
- **Rechenverfahren:** Euler gegen Runge-Kutta vergleichen und die Energie als Prüfgröße verwenden.
- **Diskussion:** Warum ist „deterministisch“ nicht dasselbe wie „vorhersagbar“?
