## Worum geht es?

Eine Strecke wird in zwei Teile geteilt, einen größeren Teil $a$ (den **Major**) und einen kleineren Teil $b$ (den **Minor**). Beim **goldenen Schnitt** verhält sich der größere Teil zum kleineren **genauso** wie die ganze Strecke zum größeren:

$$\frac{a}{b} = \frac{a+b}{a} = \varphi$$

Die Zahl $\varphi$ (gesprochen „Phi“) heißt **goldene Zahl**. Sie ist ungefähr $1{,}618$. Der Teilpunkt liegt dann bei etwa $61{,}8\,\%$ der Strecke, der kleinere Teil ist etwa $38{,}2\,\%$ lang.

### Die Zahl φ berechnen

Man setzt $b = 1$ und $a = x$. Dann wird aus der Bedingung die Gleichung

$$\frac{x}{1} = \frac{x+1}{x} \quad\Longrightarrow\quad x^2 = x + 1 \quad\Longrightarrow\quad x^2 - x - 1 = 0$$

Die Lösungsformel liefert $x = \frac{1 \pm \sqrt{5}}{2}$. Nur die positive Lösung ist eine Länge:

$$\varphi = \frac{1 + \sqrt{5}}{2} \approx 1{,}618034$$

Daraus folgen zwei besondere Eigenschaften: $\varphi^2 = \varphi + 1$ (also $\varphi^2 \approx 2{,}618034$) und $\frac{1}{\varphi} = \varphi - 1 \approx 0{,}618034$. Die Zahl $\varphi$ ist **irrational**: Sie lässt sich nicht als Bruch schreiben.

### φ oder 1 : φ?

Beide Zahlen kommen vor, man muss nur genau hinschauen:

- $\varphi \approx 1{,}618$ ist „großer Teil : kleiner Teil“ und „Ganzes : großer Teil“.
- $\frac{1}{\varphi} \approx 0{,}618$ ist „großer Teil : Ganzes“ und „kleiner Teil : großer Teil“.

Den großen Teil erhält man aus dem Ganzen also durch **Mal 0,618**, das Ganze aus dem großen Teil durch **Mal 1,618**.

## Konstruktion mit Zirkel und Lineal

**Innere Teilung** (die Strecke $\overline{AB}$ wird geteilt):

1. Zeichne die Strecke $\overline{AB}$.
2. Errichte in $B$ die Senkrechte und trage $\overline{BC} = \tfrac12\,\overline{AB}$ ab.
3. Verbinde $A$ mit $C$.
4. Der Kreis um $C$ durch $B$ schneidet $\overline{AC}$ in $D$.
5. Der Kreis um $A$ durch $D$ schneidet $\overline{AB}$ in $T$. Dann teilt $T$ die Strecke golden.

Nachrechnen mit dem Satz des Pythagoras für $\overline{AB} = 1$: $\overline{AC} = \sqrt{1 + \tfrac14} = \tfrac{\sqrt5}{2}$, also $\overline{AT} = \overline{AD} = \tfrac{\sqrt5}{2} - \tfrac12 = \tfrac{1}{\varphi}$.

**Äußere Teilung** (die Strecke wird verlängert, bis sie der große Teil ist): Man bestimmt die Mitte $M$ von $\overline{AB}$, trägt in $B$ senkrecht $\overline{BC} = \overline{AB}$ ab und zeichnet den Kreis um $M$ durch $C$. Er schneidet die Verlängerung in $E$. Dann gilt $\overline{AE} : \overline{AB} = \varphi$.

## Goldenes Rechteck und Spirale

Ein Rechteck mit den Seiten im Verhältnis $\varphi : 1$ heißt **goldenes Rechteck**. Schneidet man davon das größtmögliche Quadrat ab, bleibt wieder ein goldenes Rechteck übrig, nur kleiner. Das geht unendlich oft. Bei einem Rechteck mit rationalem Seitenverhältnis (zum Beispiel $3 : 2$) ist dagegen irgendwann nichts mehr übrig.

**DIN A4 ist kein goldenes Rechteck.** Seine Seiten haben das Verhältnis $297 : 210 \approx 1{,}414$, also ungefähr $\sqrt2$. Das hat einen anderen Vorteil: Halbiert man das Blatt, hat die Hälfte wieder fast dasselbe Format.

Zeichnet man in jedes abgeschnittene Quadrat einen Viertelkreis, entsteht eine Spirale. Sie ist nur eine **Näherung**: Die echte **goldene Spirale** ist eine logarithmische Spirale, die sich bei jeder Vierteldrehung um den Faktor $\varphi$ verändert, je voller Umdrehung also um $\varphi^4 \approx 6{,}85$. Das Gehäuse des Nautilus ist auch eine logarithmische Spirale, wächst aber viel langsamer (etwa um den Faktor 3 je Umdrehung, Literaturwert). Es ist also in der Regel **keine** goldene Spirale.

## Fünfeck und Pentagramm

Im regelmäßigen Fünfeck gilt **Diagonale : Seite = φ**. Die Diagonalen bilden einen Stern (Pentagramm). Jede Diagonale wird von den anderen im goldenen Schnitt geteilt, und in der Mitte entsteht wieder ein kleineres Fünfeck. Die Innenwinkel des Fünfecks sind $108^\circ$, die Spitzen des Sterns $36^\circ$. Ein **goldenes Dreieck** hat die Winkel $36^\circ, 72^\circ, 72^\circ$: Schenkel : Basis $= \varphi$. Halbiert man einen Basiswinkel, entsteht ein kleineres goldenes Dreieck.

## Fibonacci-Zahlen

Die Folge $1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, \dots$ entsteht, indem man immer die beiden letzten Zahlen addiert. Die Quotienten aufeinanderfolgender Zahlen nähern sich $\varphi$, abwechselnd von unten und von oben: $\tfrac{8}{5} = 1{,}6$, $\tfrac{13}{8} = 1{,}625$, $\tfrac{21}{13} \approx 1{,}6154$, $\tfrac{89}{55} \approx 1{,}6182$. Das funktioniert auch mit anderen Startzahlen, etwa $1, 3, 4, 7, 11, \dots$ (Lucas-Zahlen). Ein Kettenbruch aus lauter Einsen ergibt genau diese Quotienten.

$$\varphi = 1 + \cfrac{1}{1 + \cfrac{1}{1 + \cfrac{1}{1 + \dots}}}$$

## Blattstellung

Teilt man den Vollwinkel im goldenen Schnitt, erhält man den **goldenen Winkel** $360^\circ \cdot \left(1 - \tfrac{1}{\varphi}\right) \approx 137{,}5^\circ$. Setzt man jedes neue Blatt oder jeden neuen Kern um diesen Winkel weiter, liegen sie sehr gleichmäßig und verdecken sich wenig. Bei vielen Blüten sieht man Spiralen, deren Anzahl **häufig, aber nicht immer** eine Fibonacci-Zahl ist. Das Modell der Simulation ist vereinfacht: Echte Pflanzen wachsen unregelmäßiger.

## Mythen und Messungen

Oft liest man, der goldene Schnitt stecke in Tempeln, Gemälden und im menschlichen Körper und sei das „schönste“ Verhältnis. Vieles davon ist **umstritten oder nicht belegt**. Miss selbst nach:

- Eine Bankkarte hat $85{,}60 : 53{,}98 \approx 1{,}586$. Das ist nahe an $\varphi$ (etwa $2\,\%$ Abweichung), aber nicht gleich.
- Ein Fernseher im Format $16 : 9 \approx 1{,}778$ weicht um rund $10\,\%$ ab.
- Beim Parthenon hängt das Ergebnis davon ab, wo man misst. Grundfläche und Front bis zum Gesims haben ungefähr $9 : 4$ (Literaturwerte).
- Bei der Cheops-Pyramide liegt das Verhältnis Seitenhöhe : halbe Grundkante sehr nahe bei $\varphi$. Dass das so geplant war, ist nicht bewiesen.

Ein Verhältnis, das „ungefähr 1,6“ ist, beweist noch keine Absicht. Messfehler machen aus 1,55 schnell 1,65.

## Ausprobieren

- [Goldene Teilung](?mode=teilen&sl=10&t=0.618): Ziehe den Teilpunkt. Wann sind beide Balken gleich lang?
- [Halbieren ist nicht golden](?mode=teilen&sl=10&t=0.5): Wie groß sind die beiden Verhältnisse in der Mitte?
- [Herleitung](?mode=zahl&hs=1): Gehe die sechs Schritte durch.
- [Innere Teilung](?mode=bau&kv=innen&st=1&ab=10): Zeichne die fünf Schritte im Heft mit.
- [Goldene Spirale](?mode=rechteck&rv=gold&de=8&sp=beide): Vergleiche Viertelkreise und logarithmische Spirale.
- [DIN A4](?mode=rechteck&rv=a4&de=6&sp=keine): Was bleibt nach jedem Schnitt übrig?
- [Stern im Stern](?mode=fuenfeck&fm=stern&se=8&lv=4): Wie oft passt das Muster in sich selbst?
- [Andere Startzahlen](?mode=fibo&fa=quotient&nn=12&a1=1&a2=3): Ändert sich der Grenzwert?
- [Goldener Winkel](?mode=blatt&w=137.5&cnt=200&bl=kerne&ar=1): Verstelle den Winkel auf 137,0° und 138,0°.
- [Schönheitsversuch](?mode=messen&ob=wahl&rw=0): Wähle ein Rechteck und vergleiche mit deiner Klasse.

## Aufgaben

**1. Länge berechnen.** Eine Strecke von $20\,\text{cm}$ wird im goldenen Schnitt geteilt. Wie lang sind die beiden Teile? [Aufgabe laden](?mode=teilen&sl=20&t=0.5&_hide=1)

<details><summary>Lösung anzeigen</summary>

$a = 20\,\text{cm} : \varphi \approx 12{,}36\,\text{cm}$, $b = 20\,\text{cm} - a \approx 7{,}64\,\text{cm}$.

</details>

**2. Gleichung prüfen.** Zeige, dass $\varphi = \tfrac{1+\sqrt5}{2}$ die Gleichung $x^2 = x + 1$ erfüllt.

<details><summary>Lösung anzeigen</summary>

$\varphi^2 = \tfrac{1 + 2\sqrt5 + 5}{4} = \tfrac{6 + 2\sqrt5}{4} = \tfrac{3 + \sqrt5}{2}$ und $\varphi + 1 = \tfrac{1 + \sqrt5}{2} + 1 = \tfrac{3 + \sqrt5}{2}$. Beides ist gleich.

</details>

**3. Konstruktion.** Konstruiere zu $\overline{AB} = 8\,\text{cm}$ den Teilpunkt mit der inneren Konstruktion und berechne $\overline{AC}$. [Aufgabe laden](?mode=bau&kv=innen&st=3&ab=8&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\overline{BC} = 4\,\text{cm}$, $\overline{AC} = \sqrt{8^2 + 4^2}\,\text{cm} = \sqrt{80}\,\text{cm} \approx 8{,}94\,\text{cm}$. Der große Teil ist $\overline{AT} = \overline{AC} - 4\,\text{cm} \approx 4{,}94\,\text{cm}$.

</details>

**4. Rechteck.** Ein goldenes Rechteck ist an der kurzen Seite $8\,\text{cm}$ lang. Wie lang ist die lange Seite?

<details><summary>Lösung anzeigen</summary>

$8\,\text{cm} \cdot \varphi \approx 12{,}94\,\text{cm}$.

</details>

**5. Fünfeck.** Ein regelmäßiges Fünfeck hat die Seite $6\,\text{cm}$. Wie lang ist eine Diagonale? [Aufgabe laden](?mode=fuenfeck&fm=diagonale&se=6&_hide=1)

<details><summary>Lösung anzeigen</summary>

$d = 6\,\text{cm} \cdot \varphi \approx 9{,}71\,\text{cm}$.

</details>

**6. Fibonacci.** Berechne die nächsten drei Zahlen nach $21$ und den Quotienten der letzten beiden. [Aufgabe laden](?mode=fibo&fa=quotient&nn=8&a1=1&a2=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$34, 55, 89$ und $\tfrac{89}{55} \approx 1{,}6182$.

</details>

**7. Nachmessen.** Miss ein Buch, ein Plakat oder eine Fensterscheibe und berechne „lange : kurze Seite“. Wie groß ist die Abweichung von $\varphi$? [Eigene Messung öffnen](?mode=messen&ob=eigen&l1=30&l2=20&err=1)

<details><summary>Lösung anzeigen</summary>

Hier gibt es keine feste Lösung. Beispiel: $30 : 20 = 1{,}5$, das sind rund $7\,\%$ weniger als $\varphi$. Bei einem Messfehler von $1\,\%$ je Länge liegt das Verhältnis zwischen etwa $1{,}47$ und $1{,}53$.

</details>

**8. Winkel.** Wie groß ist der goldene Winkel? Warum entstehen bei $90^\circ$ nur vier Strahlen? [Aufgabe laden](?mode=blatt&w=90&cnt=120&bl=kerne&ar=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$360^\circ \cdot (1 - 1 : \varphi) \approx 137{,}5^\circ$. Bei $90^\circ = \tfrac14$ einer Drehung liegt jeder vierte Kern wieder in derselben Richtung.

</details>

## Für Lehrkräfte

- **Einstieg:** Lassen Sie zuerst schätzen, welches Rechteck „am schönsten“ ist, und rechnen Sie danach die Verhältnisse aus.
- **Typische Fehlvorstellungen:** Halbieren sei der goldene Schnitt; DIN A4 sei ein goldenes Rechteck; die Viertelkreis-Spirale sei die goldene Spirale und stecke im Nautilus; große Bauwerke folgten immer $\varphi$; Sonnenblumen hätten stets Fibonacci-Zahlen.
- **Vernetzung:** quadratische Gleichungen, Satz des Pythagoras, Ähnlichkeit, Folgen. Die Lösungen zeigen, dass $\varphi$ irrational ist (vgl. Kettenbruch).
- **Unplugged:** Die Konstruktion mit Zirkel und Lineal ins Heft, Messreihe an Alltagsgegenständen mit Fehlerbetrachtung.
