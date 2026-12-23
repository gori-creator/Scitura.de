## Worum geht es?

Ein Elektron, das auf einen sehr kleinen Bereich eingesperrt ist, verhält sich wie eine **Welle**. Das gilt etwa in einer Kette von Doppelbindungen oder in einem winzigen Halbleiterkristall. Das einfachste Modell dafür ist der **unendlich tiefe Potentialtopf** in einer Raumrichtung: Zwischen $x = 0$ und $x = L$ wirkt keine Kraft, an den Rändern stehen unendlich hohe Wände. Aus dieser einen Annahme folgt, dass nur bestimmte Energien möglich sind.

Die Simulation hat sieben Ansichten: von der stehenden Welle zum Topf, Energiestufen, Aufenthaltsort, Übergänge und Licht, Farbstoffe und Quantenpunkte, endlich tiefer Topf und Üben.

## Von der stehenden Welle zur Energie

An den Wänden muss die Wellenfunktion $\psi$ null sein. Deshalb passen nur Wellen in den Topf, bei denen eine ganze Zahl $n$ von halben Wellenlängen die Breite $L$ ausfüllt:

$$
n \cdot \frac{\lambda_n}{2} = L \qquad\Rightarrow\qquad \lambda_n = \frac{2L}{n}, \qquad n = 1, 2, 3, \dots
$$

Mit der de-Broglie-Beziehung $p = h / \lambda$ und der Bewegungsenergie $E = p^2 / (2m)$ erhält man

$$
E_n = \frac{h^2}{8 m L^2} \cdot n^2
$$

Die eingespannte Saite erfüllt dieselbe Bedingung für ihre [stehenden Wellen](../../schwingungen-und-wellen/stehende-wellen/). Der Unterschied: Bei der Saite schwingt ein Stück Material, beim Elektron ist $\psi$ eine Rechengröße, aus der Wahrscheinlichkeiten folgen.

Zum Rechnen mit Elektronen ist diese Form praktisch ($L$ in Nanometern):

$$
E_n = 0{,}376\ \text{eV} \cdot \frac{n^2}{(L / \text{nm})^2}
$$

## Drei Dinge, die man leicht falsch versteht

1. **Die Energie ist nie null.** $n = 0$ ergäbe $\psi = 0$ an jedem Ort, also gar kein Teilchen. Die kleinste Energie ist $E_1$ (Nullpunktsenergie). [Energie null ausprobieren](?mode=welle&k=0)
2. **Die Stufen haben keine gleichen Abstände.** Weil $E_n$ mit $n^2$ wächst, sind die Abstände von unten 3, 5, 7, … mal $E_1$. [Stufen ansehen](?mode=topf&n=3)
3. **Die Wellenlinie ist keine Bahn.** Das Elektron fliegt nicht auf der Kurve hin und her. $\psi(x)$ ordnet jedem Ort eine Zahl zu. [Das falsche Bild](?mode=topf&n=3&bahn=1)

## Wo ist das Teilchen?

Die Wellenfunktion des Zustands $n$ ist

$$
\psi_n(x) = \sqrt{\frac{2}{L}} \, \sin\!\left(\frac{n \pi x}{L}\right)
$$

Nicht $\psi$ selbst, sondern ihr **Betragsquadrat** $|\psi|^2$ ist die Wahrscheinlichkeitsdichte. $\psi$ kann negativ sein, eine Wahrscheinlichkeit nicht. Die Wahrscheinlichkeit, das Teilchen zwischen $aL$ und $bL$ zu finden, ist die Fläche unter $|\psi_n|^2$:

$$
P = (b - a) - \frac{\sin(2 \pi n b) - \sin(2 \pi n a)}{2 \pi n}
$$

Im Grundzustand liegen im mittleren Fünftel ($0{,}4L$ bis $0{,}6L$) etwa $38{,}7\,\%$. Ein klassisches Teilchen, das gleichförmig hin und her läuft, wäre dort in $20\,\%$ der Zeit. Für $n = 2$ sind es nur etwa $4{,}9\,\%$, denn in der Mitte liegt ein **Knoten**. Die Mitte ist also nicht immer der wahrscheinlichste Ort.

Eine einzelne Messung liefert einen einzelnen Ort. Erst viele Messungen an jeweils neu vorbereiteten Teilchen im selben Zustand ergeben die Verteilung $|\psi|^2$. In der Simulation sind diese Messungen mit Zufallszahlen nachgestellt. Für sehr große $n$ liegen die Bäuche so dicht, dass die Verteilung fast gleichmäßig wirkt.

## Übergänge und Licht

Beim Wechsel von einer Stufe auf eine andere nimmt das Elektron ein **Photon** auf oder sendet eines aus. Dessen Energie ist die Differenz der beiden Niveaus:

$$
\Delta E = |E_a - E_b| = h f = \frac{h c}{\lambda}, \qquad h c \approx 1240\ \text{eV} \cdot \text{nm}
$$

Sichtbar ist nur der Bereich von etwa 380 nm bis 780 nm. Die Simulation färbt das Licht nur dann, sonst nennt sie es unsichtbar. Im symmetrischen Topf regt Licht praktisch nur Sprünge an, bei denen sich $n$ um eine **ungerade** Zahl ändert (Auswahlregel). Die anderen Sprünge zeigt die Simulation trotzdem und weist darauf hin.

Echte Atome haben andere Niveaus als der Topf, weil die Anziehung durch den Kern kein Kasten ist. Ihre Spektren zeigt die Simulation [Linienspektren und Energieniveaus](../linienspektren-energieniveaus/).

## Farbstoffe und Quantenpunkte

In einer Kette mit abwechselnden Einfach- und Doppelbindungen sind die $\pi$-Elektronen über die ganze Kette verteilt. Das **Kastenmodell** behandelt die Kette als Topf der Länge $L = N \cdot 139\ \text{pm}$, wobei $N$ die Zahl dieser Elektronen ist. Jede Stufe nimmt nach dem Pauli-Prinzip höchstens zwei Elektronen auf. Der langwelligste Übergang führt von $n = N/2$ nach $n = N/2 + 1$:

$$
\Delta E = (N + 1) \cdot \frac{h^2}{8 m L^2}
$$

Für das Cyanin mit $N = 10$ ergibt das Modell 579 nm, gemessen werden etwa 519 nm (gerundete Literaturwerte, noch zu prüfen). Die Größenordnung und die Richtung stimmen: Längere Ketten absorbieren bei größerer Wellenlänge. Bei **β-Carotin** ergibt dasselbe Modell 1340 nm, gemessen werden etwa 450 nm. Hier sind Einfach- und Doppelbindungen ungleich lang, und das einfache Kastenmodell versagt. Mehr zu Farbe und Absorption steht bei [Farbstoffe](../../../chemie/licht-und-umwelt/farbstoffe/).

**Quantenpunkte** sind Halbleiterkristalle von wenigen Nanometern. Je kleiner der Kristall, desto größer die Abstände und desto kurzwelliger das Leuchten. Die Simulation zeigt dazu nur ein **Schema** ohne Messwerte: Die echte Farbe hängt auch vom Material ab.

## Der endlich tiefe Topf

Wirkliche Wände sind nicht unendlich hoch. Bei der Höhe $V_0$ fällt $\psi$ außen nicht sofort auf null, sondern klingt **exponentiell** ab. Das Teilchen kann mit kleiner Wahrscheinlichkeit dort gefunden werden, wo es klassisch nicht sein dürfte. Die **Eindringtiefe** ist $1/\kappa$ mit

$$
\kappa = \frac{\sqrt{2 m (V_0 - E)}}{\hbar}
$$

Die Energien folgen aus den Anschlussbedingungen an den Wänden. Mit $\xi = kL/2$, $\eta = \kappa L/2$ und $R = \frac{L}{2\hbar} \sqrt{2 m V_0}$ gilt $\xi^2 + \eta^2 = R^2$ und

$$
\xi \tan \xi = \eta \ \ (\text{gerade Zustände}), \qquad -\xi \cot \xi = \eta \ \ (\text{ungerade Zustände})
$$

Diese Gleichungen haben keine geschlossene Lösung. Die Simulation löst sie numerisch. Es gibt nur **endlich viele** gebundene Zustände, nämlich $\lfloor 2R/\pi \rfloor + 1$, und jede Energie liegt unter der des unendlich tiefen Topfs, weil die Welle mehr Platz hat.

Ist die Wand dünn und dahinter wieder ein freier Bereich, kann das Teilchen hindurchgelangen. Dieser **Tunneleffekt** ist hier nicht nachgebildet, er ist nur ein Ausblick.

## Ausprobieren

- [Drei halbe Wellen passen](?mode=welle&k=3), [zweieinhalb passen nicht](?mode=welle&k=2.5).
- [Grundzustand](?mode=topf&n=1): Welche Energie hat er bei $L = 1$ nm?
- [Proton im Kern](?mode=topf&n=2&tl=k&lf=10): Warum liegen die Energien hier im MeV-Bereich?
- [1000 Messungen bei n = 2](?mode=ort&n=2&xa=0.4&xb=0.6&nm=1000): Wie viele Treffer liegen im mittleren Fünftel?
- [Blaues Licht](?mode=licht&na=2&nb=1&lb=0.65) und [Infrarot](?mode=licht&na=2&nb=1&lb=1).
- [Cyanin mit 10 Elektronen](?mode=farb&ne=10), [β-Carotin](?mode=farb&st=carotin), [Quantenpunkte](?mode=farb&st=punkte&qd=1).
- [Endlich tiefer Topf](?mode=endlich&v0=6&fz=4): Wie weit reicht der höchste Zustand hinaus?

## Aufgaben

**1. Energiestufen.** Ein Elektron sitzt in einem Topf mit $L = 1\,\text{nm}$. Berechne $E_1$ und $E_3$. [Aufgabe laden](?mode=topf&n=3&lb=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$E_1 = \frac{h^2}{8 m L^2} \approx 0{,}376\,\text{eV}$ und $E_3 = 9 \cdot E_1 \approx 3{,}38\,\text{eV}$.

</details>

**2. Engerer Topf.** Wie ändern sich die Energien, wenn der Topf halb so breit ist?

<details><summary>Lösung anzeigen</summary>

Wegen $E \sim 1/L^2$ werden alle Energien **viermal** so groß.

</details>

**3. Welche Farbe?** Ein Elektron springt in einem 0,65 nm breiten Topf von $n = 2$ auf $n = 1$. Welche Wellenlänge hat das Photon? [Aufgabe laden](?mode=licht&na=2&nb=1&lb=0.65&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\Delta E = 3 E_1 = 3 \cdot \frac{0{,}376}{0{,}65^2}\,\text{eV} \approx 2{,}67\,\text{eV}$, also $\lambda \approx \frac{1240}{2{,}67}\,\text{nm} \approx 464\,\text{nm}$. Das ist blaues Licht.

</details>

**4. Wahrscheinlichkeit am Rand.** Mit welcher Wahrscheinlichkeit findet man das Teilchen im Grundzustand im linken Viertel? [Aufgabe laden](?mode=ort&n=1&xa=0&xb=0.25&_hide=1)

<details><summary>Lösung anzeigen</summary>

$P = 0{,}25 - \frac{\sin(\pi/2)}{2\pi} \approx 0{,}25 - 0{,}159 = 9{,}1\,\%$. Klassisch wären es 25 %.

</details>

**5. Farbstoffkette.** Berechne für $N = 8$ die Wellenlänge des langwelligsten Übergangs. [Aufgabe laden](?mode=farb&ne=8&_hide=1)

<details><summary>Lösung anzeigen</summary>

$L = 8 \cdot 0{,}139\,\text{nm} = 1{,}112\,\text{nm}$, $\Delta E = 9 \cdot \frac{0{,}376}{1{,}112^2}\,\text{eV} \approx 2{,}74\,\text{eV}$, $\lambda \approx 453\,\text{nm}$ (grobes Modell, gemessen etwa 416 nm).

</details>

**6. Wie viele Zustände?** Ein Elektron sitzt in einem Topf mit $L = 1\,\text{nm}$ und $V_0 = 2\,\text{eV}$. Wie viele gebundene Zustände gibt es?

<details><summary>Lösung anzeigen</summary>

$2R/\pi \approx 1{,}631 \cdot 1 \cdot \sqrt{2} \approx 2{,}31$, also $\lfloor 2{,}31 \rfloor + 1 = 3$ Zustände.

</details>

## Grenzen des Modells

- Nur eine Raumrichtung. Echte Kristalle und Atome sind dreidimensional.
- Wände gibt es so nicht. Selbst der endlich tiefe Topf mit senkrechten Stufen ist eine Idealisierung.
- Die Elektronen beeinflussen sich im Kastenmodell nicht.
- Der Kern wird nur als Größenordnung behandelt: Ein Proton in einem 10 fm breiten Kasten hat Energien von einigen MeV. Die Kernkräfte sind nicht nachgebildet.
- Die Rechnung ist nicht relativistisch. Bei sehr kleinen Kästen und großen $n$ wird sie ungenau.

## Ideen für den Unterricht

- **Saite und Topf nebeneinander:** Dieselbe Bedingung $L = n \cdot \lambda / 2$, aber eine andere Bedeutung der Welle.
- **Vorhersagen:** Vor dem Aufdecken schätzen, wie groß die Wahrscheinlichkeit in einem Bereich ist.
- **Modellkritik:** Cyanine und β-Carotin vergleichen. Wann darf man dem Modell trauen?
- **Vernetzung:** [Elektronenbeugung](../elektronenbeugung-graphit/) zeigt, dass Elektronen Welleneigenschaften haben.
