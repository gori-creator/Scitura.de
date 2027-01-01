## Worum geht es?

Zeichnet man über einer Strecke $\overline{AB}$ einen Kreis, dessen **Durchmesser** genau diese Strecke ist, erhält man den **Thaleskreis**. Sein Mittelpunkt $M$ ist der Mittelpunkt von $\overline{AB}$.

> **Satz des Thales:** Liegt der Punkt $C$ auf dem Thaleskreis über $\overline{AB}$ (und ist $C \neq A, B$), dann hat das Dreieck $ABC$ bei $C$ einen **rechten Winkel**: $\gamma = 90^\circ$.

Es ist ganz gleich, wo auf dem Kreis $C$ liegt – der Winkel bei $C$ bleibt immer $90^\circ$.

**Umkehrung:** Hat ein Dreieck $ABC$ bei $C$ einen rechten Winkel, dann liegt $C$ auf dem Thaleskreis über $\overline{AB}$. Liegt $C$ innerhalb des Kreises, ist $\gamma$ größer als $90^\circ$; liegt $C$ außerhalb, ist $\gamma$ kleiner als $90^\circ$.

### Beweisidee

Zeichnet man den Radius $\overline{MC}$ ein, zerfällt das Dreieck in zwei **gleichschenklige Dreiecke**, denn $\overline{MA} = \overline{MB} = \overline{MC} = r$.

- Im Dreieck $AMC$ sind die Basiswinkel gleich groß: beide $\alpha$.
- Im Dreieck $MBC$ sind die Basiswinkel gleich groß: beide $\beta$.

Der Winkel bei $C$ setzt sich also aus $\alpha$ und $\beta$ zusammen: $\gamma = \alpha + \beta$. Mit der Winkelsumme im Dreieck $ABC$ folgt

$$
\alpha + \beta + (\alpha + \beta) = 180^\circ \quad\Rightarrow\quad \alpha + \beta = 90^\circ \quad\Rightarrow\quad \gamma = 90^\circ.
$$

### Wenn $\overline{AB}$ kein Durchmesser ist

Auch über einer kürzeren Sehne $\overline{AB}$ bleibt der Winkel bei $C$ gleich groß, solange $C$ auf demselben Kreisbogen wandert. Er ist immer **halb so groß** wie der Winkel $AMB$ am Mittelpunkt (Umfangswinkelsatz). Der Satz des Thales ist der Sonderfall mit $180^\circ$ am Mittelpunkt: $\gamma = 180^\circ : 2 = 90^\circ$.

## Ausprobieren

1. Ziehe den Punkt $C$ über den Kreis oder drücke **Abspielen**. Was passiert mit dem Winkel bei $C$ – und was mit den Winkeln bei $A$ und $B$?
2. Was passiert, wenn $C$ ganz nah an $A$ oder $B$ heranrückt? [Beispiel laden](?phi=170)
3. Schalte die **Beweisidee** ein und beobachte die gleich großen Winkel. [Beweisidee zeigen](?phi=70&proof=1)
4. Schalte **C frei verschieben** ein und ziehe $C$ in den Kreis hinein bzw. aus ihm heraus. [C innerhalb](?free=1&cx=0.8&cy=1.4) · [C außerhalb](?free=1&cx=-1.2&cy=3.8)
5. **Beweis Schritt für Schritt:** Mit „Weiter“ entsteht der Beweis in fünf Schritten. Zieh $C$ in jedem Schritt – das Argument bleibt gültig. [Beweis starten](?mode=proof&st=1&phi=65)
6. **Tangenten an einen Kreis:** Von einem Punkt $P$ außerhalb gibt es zwei Tangenten. Der Thaleskreis über $[OP]$ liefert die Berührpunkte. [Konstruktion](?mode=tangent&st=1)
7. **Rechtwinkliges Dreieck konstruieren:** Gegeben sind die Hypotenuse $c$ und eine Kathete $a$. Was passiert, wenn $a$ länger als $c$ ist? [c = 6 cm, a = 4 cm](?mode=construct&st=1&hc=6&ha=4)
8. **Kreismitte finden:** Eine runde Holzscheibe, ein Geodreieck – wo ist die Mitte? Thales rückwärts gedacht. [Ausprobieren](?mode=centre)
9. **Übung:** Ist der Winkel bei $C$ spitz, recht oder stumpf? [Übung starten](?mode=quiz&qn=1)
10. **Torwinkel:** Wo sieht man das Tor unter dem gleichen Winkel? Lass den Ball auf dem Bogen wandern. [Torwinkel](?mode=goal) · [Andere Plätze](?mode=goal&go=1) · [Genau 90°](?mode=goal&bx=1.5&by=2)
11. **Rutschende Leiter:** Auf welcher Linie bewegt sich die Mitte der Leiter? Vermute zuerst. [Vermuten](?mode=ladder&_hide=1) · [Auflösen](?mode=ladder)
12. **Balken aus einem Stamm:** Wie breit muss der Balken sein, damit möglichst wenig Holz übrig bleibt? [Balken sägen](?mode=beam)
13. **Rechnen in Schritten:** Rechne zuerst selbst, dann vergleiche. [Dritter Winkel](?mode=solve&sv=1) · [Länge der Tangente](?mode=solve&sv=5) · [Winkel über einer Sehne](?mode=solve&sv=7)
14. **Üben: Aufgaben** auf zwei Niveaus mit Skizze und Lösungsweg. [Grundniveau](?mode=train&an=1) · [Erhöhtes Niveau](?mode=train&nv=2&an=1)

## Aufgaben

### Aufgabe 1: Winkel berechnen

$C$ liegt auf dem Thaleskreis über $\overline{AB}$, und es ist $\alpha = 35^\circ$. Berechne $\beta$ und den Winkel $\angle AMC$ am Mittelpunkt.

<details>
<summary>Lösung anzeigen</summary>

Nach dem Satz des Thales ist $\gamma = 90^\circ$, also $\beta = 180^\circ - 90^\circ - 35^\circ = 55^\circ$.

Das Dreieck $AMC$ ist gleichschenklig mit den Basiswinkeln $35^\circ$, also ist $\angle AMC = 180^\circ - 2 \cdot 35^\circ = 110^\circ$. [In der Simulation zeigen](?phi=70&proof=1)

</details>

### Aufgabe 2: Rechtwinkliges Dreieck konstruieren

Konstruiere ein rechtwinkliges Dreieck mit der Hypotenuse $c = \overline{AB} = 6\,\text{cm}$ und der Kathete $a = \overline{BC} = 4\,\text{cm}$. Beschreibe dein Vorgehen.

<details>
<summary>Lösung anzeigen</summary>

1. Strecke $\overline{AB}$ mit $6\,\text{cm}$ zeichnen und ihren Mittelpunkt $M$ konstruieren.
2. Thaleskreis um $M$ mit Radius $3\,\text{cm}$ zeichnen.
3. Kreis um $B$ mit Radius $4\,\text{cm}$ zeichnen. Ein Schnittpunkt mit dem Thaleskreis ist $C$.

Nach dem Satz des Thales hat das Dreieck bei $C$ einen rechten Winkel. Es gibt zwei Schnittpunkte (oberhalb und unterhalb von $\overline{AB}$) – die beiden Dreiecke sind spiegelbildlich und damit kongruent.

</details>

### Aufgabe 3: Innerhalb oder außerhalb?

Untersuche mit **C frei verschieben**: Wie groß ist $\gamma$, wenn $C$ innerhalb des Kreises liegt, und wie groß, wenn $C$ außerhalb liegt? Formuliere die Umkehrung des Satzes des Thales.

<details>
<summary>Lösung anzeigen</summary>

Innerhalb des Kreises ist $\gamma > 90^\circ$ (stumpfer Winkel), außerhalb ist $\gamma < 90^\circ$ (spitzer Winkel). Nur auf dem Kreis ist $\gamma = 90^\circ$.

Umkehrung: *Ist der Winkel bei $C$ ein rechter Winkel, so liegt $C$ auf dem Kreis mit dem Durchmesser $\overline{AB}$.* [C innerhalb zeigen](?free=1&cx=0.8&cy=1.4)

</details>

### Aufgabe 4: Tangenten an einen Kreis (Knobelaufgabe)

Gegeben sind ein Kreis $k$ um $M$ und ein Punkt $P$ außerhalb des Kreises. Konstruiere die beiden Tangenten von $P$ an den Kreis. Tipp: Eine Tangente steht senkrecht auf dem Radius zum Berührpunkt.

<details>
<summary>Lösung anzeigen</summary>

Für einen Berührpunkt $B$ gilt $\angle MBP = 90^\circ$. Nach der Umkehrung des Satzes des Thales liegt $B$ also auf dem Thaleskreis über $\overline{MP}$.

Konstruktion: Mittelpunkt von $\overline{MP}$ bestimmen, Thaleskreis über $\overline{MP}$ zeichnen – seine Schnittpunkte mit $k$ sind die Berührpunkte $B_1$ und $B_2$. Die Geraden $PB_1$ und $PB_2$ sind die Tangenten.

</details>

### Aufgabe 5: Leiter an der Wand

Eine $4\,\text{m}$ lange Leiter lehnt an der Wand und rutscht langsam ab. Zeige, dass ihre Mitte $M$ immer $2\,\text{m}$ von der Ecke $E$ zwischen Wand und Boden entfernt ist. [Aufgabe laden](?mode=ladder&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Wand und Boden bilden in $E$ einen rechten Winkel. Nach der Umkehrung des Satzes des Thales liegt $E$ auf dem Kreis, der die Leiter als Durchmesser hat. Dieser Kreis hat den Mittelpunkt $M$ und den Radius $4 : 2 = 2\,\text{m}$. Also ist $\overline{ME} = 2\,\text{m}$, egal wie die Leiter steht. Die Mitte bewegt sich auf einem Viertelkreis um $E$. [In der Simulation zeigen](?mode=ladder&lf=2.5)

</details>

### Aufgabe 6: Balken sägen

Aus einem runden Stamm mit $50\,\text{cm}$ Durchmesser wird ein $40\,\text{cm}$ breiter Balken gesägt. Seine vier Kanten liegen genau am Rand. Wie hoch ist er? [Aufgabe laden](?mode=beam&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Ecken des Querschnitts sind rechtwinklig, also ist die Diagonale ein Durchmesser: $40^2 + h^2 = 50^2$. Daraus folgt $h^2 = 2500 - 1600 = 900$ und $h = 30\,\text{cm}$. [In der Simulation zeigen](?mode=beam)

</details>

### Aufgabe 7: Gleicher Torwinkel

Ein Ball liegt $7\,\text{m}$ vor der Torlinie und $3\,\text{m}$ neben der Tormitte. Das Tor ist $5\,\text{m}$ breit. Von welchen anderen Plätzen aus ist der Torwinkel genauso groß? [Aufgabe laden](?mode=goal&bx=3&by=7&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Von allen Plätzen auf dem Kreisbogen durch die beiden Pfosten und den Ball, soweit sie im Feld liegen. Dort ist der Winkel überall etwa $34{,}1^\circ$. [In der Simulation zeigen](?mode=goal&bx=3&by=7&go=1)

</details>

## Ideen für den Unterricht

- **Einsatz:** Entdeckend etwa in Klasse 7/8 (Kongruenz und besondere Dreiecke, dort auch die Tangentenkonstruktion aus Aufgabe 4). Die Lernenden formulieren die Vermutung selbst, bevor Sie die Beweisidee einblenden.
- **Animation:** Mit **Abspielen** wandert $C$ gleichmäßig über den Kreis. Gut geeignet, um die Konstanz von $\gamma$ trotz wechselnder $\alpha$ und $\beta$ zu betonen.
- **Häufige Stolpersteine:**
  - „Der rechte Winkel liegt bei $M$.“ – Der rechte Winkel liegt immer gegenüber dem Durchmesser, also bei $C$.
  - Satz und Umkehrung werden nicht unterschieden. Der Modus **C frei verschieben** macht die Umkehrung erfahrbar.
  - In der Lage unterhalb von $\overline{AB}$ wird der Winkel nicht wiedererkannt – auch dort gilt der Satz.
- **Leiter zum Nachbauen:** Ein Lineal mit markierter Mitte rutscht an der Ecke eines Kartons herunter. Mehrere Lagen der Mitte auf Papier markieren, dann den Viertelkreis vergleichen.
- **Aufgabenmodus:** Mit **Teilen → Ergebnisse verdecken** sind die Winkelgröße (auch im Bild) und die Beweisidee verdeckt; so lässt sich erst vermuten, dann kontrollieren. Im Unterricht blenden Sie die Winkelgröße im Bild mit **Winkelgröße im Bild anzeigen** aus und ein.
- **Hinweis zum freien Verschieben:** $C$ springt in Schritten von $0{,}1$. „Auf dem Thaleskreis“ und $\gamma = 90^\circ$ erscheinen nur, wenn $C$ genau auf dem Kreis liegt, z. B. bei $C(0|3)$, $C(1{,}8|2{,}4)$ oder $C(2{,}4|1{,}8)$. Schon knapp daneben ist $\gamma$ etwas größer oder kleiner als $90^\circ$, z. B. $C(0{,}3|3)$: $\gamma \approx 89{,}7^\circ$.
