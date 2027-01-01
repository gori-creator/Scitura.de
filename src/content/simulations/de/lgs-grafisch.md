## Worum geht es?

Ein **lineares Gleichungssystem** mit zwei Variablen besteht aus zwei linearen Gleichungen, z. B.

$$
\begin{aligned}
\text{I}\quad & y = 2x - 1\\
\text{II}\quad & y = -x + 5
\end{aligned}
$$

Gesucht sind alle Zahlenpaare $(x \mid y)$, die **beide** Gleichungen erfüllen. Jede Gleichung beschreibt eine **Gerade**: Alle Punkte der Geraden erfüllen die Gleichung. Ein Punkt, der beide Gleichungen erfüllt, liegt also auf beiden Geraden – er ist ihr **Schnittpunkt**.

**Grafisches Lösungsverfahren:**

1. Beide Gleichungen nach $y$ auflösen (Normalform $y = mx + t$). Aus $2x + y = 5$ wird $y = -2x + 5$.
2. Beide Geraden zeichnen: $y$-Achsenabschnitt $t$ eintragen, dann mit dem Steigungsdreieck „1 nach rechts, $m$ nach oben“.
3. Den Schnittpunkt ablesen, hier $S(2 \mid 3)$.
4. **Probe** durch Einsetzen in beide Gleichungen: $2 \cdot 2 - 1 = 3$ ✓ und $-2 + 5 = 3$ ✓. Also $L = \{(2 \mid 3)\}$.

**Wie viele Lösungen gibt es?**

| Lage der Geraden | Kennzeichen | Lösungsmenge |
| --- | --- | --- |
| schneiden sich | verschiedene Steigungen | genau eine Lösung |
| parallel, verschieden | gleiche Steigung, verschiedene $t$ | keine Lösung: $L = \{\,\}$ |
| identisch | gleiche Steigung, gleiches $t$ | unendlich viele Lösungen |

**Grenzen des Verfahrens:** Liegt der Schnittpunkt nicht auf Gitterpunkten, kann man ihn nur ungefähr ablesen. Dann hilft ein rechnerisches Verfahren, z. B. das **Gleichsetzungsverfahren**: $2x - 1 = -x + 5 \Rightarrow 3x = 6 \Rightarrow x = 2$.

## Drei Verfahren zum Rechnen

Alle drei Verfahren haben dasselbe Ziel: eine Gleichung, in der nur noch **eine** Variable steht.

- **Gleichsetzungsverfahren:** Beide Gleichungen nach $y$ auflösen und die Terme gleichsetzen.
- **Einsetzungsverfahren:** Eine Gleichung nach $y$ auflösen und den Term in die andere einsetzen. Die Klammer nicht vergessen: $x - (-2x + 7) = -1$.
- **Additionsverfahren:** Die Gleichungen so malnehmen, dass vor $y$ Gegenzahlen stehen. Dann beide Gleichungen addieren, $y$ fällt weg.

**Was heißt das im Bild?** Malnehmen und Umformen ändern die Geraden nicht. Die Gleichung ohne $y$, zum Beispiel $x = 2$, ist eine senkrechte Gerade. Auch sie geht durch den Schnittpunkt $S$.

Fällt auch $x$ weg, entscheidet der Rest: Bei einer falschen Aussage wie $0 = 10$ gibt es **keine** Lösung, bei $0 = 0$ **unendlich viele**.

**Mit Gegenständen:** Kosten $3$ Äpfel und $2$ Bananen $2{,}30\,€$, $1$ Apfel und $2$ Bananen aber $1{,}30\,€$, dann machen $2$ Äpfel den Unterschied von $1{,}00\,€$ aus. Ein Apfel kostet also $0{,}50\,€$. Das ist das Additionsverfahren: Was gleich ist, fällt weg.

## Ausprobieren

1. Ziehe die markierten Punkte: den $y$-Achsenabschnitt (bei $x = 0$) und den Punkt bei $x = 1$. Mit **Anzeige → Steigungsdreiecke** siehst du die Steigung. Wie wandert der Schnittpunkt?
2. Drücke **Probe durch Einsetzen**.
3. Stelle [parallele Geraden](?m1=0.5&t1=1&m2=0.5&t2=-2) ein. Warum gibt es keinen Schnittpunkt?
4. Was passiert bei [2x − y = 1 und −4x + 2y = −2](?form=general&a1=2&b1=-1&c1=1&a2=-4&b2=2&c2=-2)?
5. Lies den Schnittpunkt von [y = x und y = −0,5x + 2](?m1=1&t1=0&m2=-0.5&t2=2) ab. Wie genau geht das?
6. Vergleiche zwei [Handytarife](?form=tarif): Ab wie vielen Gesprächsminuten lohnt sich Tarif A?

7. **Rechnen Schritt für Schritt:** Löse dasselbe System mit allen drei Verfahren. Welches ist hier am kürzesten? [Gleichsetzen](?mode=solve&st=2) · [Einsetzen](?mode=solve&me=insert&st=2) · [Addieren](?mode=solve&me=add&st=2)
8. Was bedeutet [0 = 10](?mode=solve&sy=6&me=add&st=4), was [0 = 0](?mode=solve&sy=7&me=add&st=4)?
9. **Obst einkaufen:** Finde die Preise, indem du wegstreichst, was gleich ist. [Einkauf 1](?mode=shop&es=1) · [Erst verdoppeln](?mode=shop&ek=3&es=1) · [Warum klappt es hier nicht?](?mode=shop&ek=5&es=1)
10. **Auto und Fahrrad:** Lass die Fahrt ablaufen. Was bedeutet der Schnittpunkt? [Hinterher](?mode=meet) · [Aufeinander zu](?mode=meet&md=toward&gap=40)
11. **Üben:** Löse zehn Aufgaben im [Grundniveau](?mode=train&an=1) oder im [erhöhten Niveau](?mode=train&nv=2&an=1).

## Aufgaben

### Aufgabe 1: Grafisch lösen

[Aufgabe laden](?m1=1&t1=1&m2=-2&t2=7&_hide=1) Löse das System grafisch und mache die Probe:
$\text{I}\; y = x + 1$, $\text{II}\; y = -2x + 7$.

<details>
<summary>Lösung anzeigen</summary>

Die Geraden schneiden sich in $S(2 \mid 3)$. Probe: $2 + 1 = 3$ ✓ und $-2 \cdot 2 + 7 = 3$ ✓. $L = \{(2 \mid 3)\}$.

</details>

### Aufgabe 2: Erst nach y auflösen

[Aufgabe laden](?form=general&a1=1&b1=1&c1=6&a2=2&b2=-1&c2=3&_hide=1) Löse $\text{I}\; x + y = 6$, $\text{II}\; 2x - y = 3$.

<details>
<summary>Lösung anzeigen</summary>

$\text{I}\; y = -x + 6$ und $\text{II}\; y = 2x - 3$. Schnittpunkt $S(3 \mid 3)$; Probe: $3 + 3 = 6$ ✓, $2 \cdot 3 - 3 = 3$ ✓.

</details>

### Aufgabe 3: Anzahl der Lösungen

Entscheide ohne Zeichnung, wie viele Lösungen das System hat:
(a) $y = 3x - 2$ und $y = 3x + 1$, (b) $2x + 4y = 8$ und $x + 2y = 4$, (c) $y = 2x + 1$ und $y = -0{,}5x + 1$.

<details>
<summary>Lösung anzeigen</summary>

(a) Gleiche Steigung, verschiedene $y$-Achsenabschnitte: parallel, **keine** Lösung. [Zeigen](?m1=3&t1=-2&m2=3&t2=1)

(b) Beide ergeben $y = -0{,}5x + 2$: identisch, **unendlich viele** Lösungen. [Zeigen](?form=general&a1=2&b1=4&c1=8&a2=1&b2=2&c2=4)

(c) Verschiedene Steigungen: **genau eine** Lösung, nämlich $(0 \mid 1)$ – beide Geraden haben denselben $y$-Achsenabschnitt. [Zeigen](?m1=2&t1=1&m2=-0.5&t2=1)

</details>

### Aufgabe 4: Ablesen oder rechnen?

[Aufgabe laden](?m1=1&t1=0&m2=-0.5&t2=2&_hide=1) Lies den Schnittpunkt von $y = x$ und $y = -0{,}5x + 2$ ab und bestimme ihn dann rechnerisch.

<details>
<summary>Lösung anzeigen</summary>

Abgelesen etwa $S(1{,}3 \mid 1{,}3)$. Gleichsetzen: $x = -0{,}5x + 2 \Rightarrow 1{,}5x = 2 \Rightarrow x = \frac{4}{3}$, also $S\left(\frac{4}{3} \mid \frac{4}{3}\right)$ – grafisch nur ungefähr erkennbar.

</details>

### Aufgabe 5: Handytarife

Tarif A kostet $10\,€$ im Monat und $5\,\text{ct}$ pro Minute, Tarif B $4\,€$ im Monat und $11\,\text{ct}$ pro Minute. Stelle für beide Tarife die Kosten $y$ (in €) in Abhängigkeit von der Gesprächszeit $x$ (in min) auf. Ab welcher Gesprächszeit ist Tarif A günstiger? [Aufgabe laden](?form=tarif&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\text{A}\; y = 0{,}05x + 10$, $\text{B}\; y = 0{,}11x + 4$. Gleichsetzen: $0{,}05x + 10 = 0{,}11x + 4 \Rightarrow 6 = 0{,}06x \Rightarrow x = 100$. Bei $100$ Minuten kosten beide $15\,€$; bei mehr als 100 Minuten ist Tarif A günstiger.

Senkt Tarif B den Minutenpreis auf $9\,\text{ct}$, verschiebt sich die Grenze auf $150$ Minuten ($17{,}50\,€$). [Zeigen](?form=tarif&p2=9)

</details>

### Aufgabe 6: Zwei Zahlen gesucht

Die Summe zweier Zahlen ist $10$, ihre Differenz $4$. Stelle ein Gleichungssystem auf und löse es grafisch.

<details>
<summary>Lösung anzeigen</summary>

$\text{I}\; x + y = 10$, $\text{II}\; x - y = 4$. Die Geraden schneiden sich in $(7 \mid 3)$: Die Zahlen sind $7$ und $3$. [Zeigen](?form=general&a1=1&b1=1&c1=10&a2=1&b2=-1&c2=4)

</details>

### Aufgabe 7: Additionsverfahren

Löse $\text{I}\; x + 2y = 4$, $\text{II}\; 3x - 4y = 2$ mit dem Additionsverfahren. [Aufgabe laden](?mode=solve&sy=3&me=add&st=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$2 \cdot \text{I}$: $2x + 4y = 8$. Addieren: $5x = 10$, also $x = 2$. Einsetzen in I: $2 + 2y = 4$, also $y = 1$. $L = \{(2 \mid 1)\}$. [In der Simulation zeigen](?mode=solve&sy=3&me=add&st=4)

</details>

### Aufgabe 8: Preise finden

$1$ Apfel und $2$ Bananen kosten $1{,}05\,€$. $3$ Äpfel und $4$ Bananen kosten $2{,}55\,€$. Was kostet ein Apfel, was eine Banane? [Aufgabe laden](?mode=shop&ek=3&es=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Der doppelte erste Einkauf ($2$ Äpfel, $4$ Bananen) kostet $2{,}10\,€$. Unterschied zum zweiten: $1$ Apfel für $0{,}45\,€$. Dann kosten $2$ Bananen $1{,}05\,€ - 0{,}45\,€ = 0{,}60\,€$, eine also $0{,}30\,€$. [In der Simulation zeigen](?mode=shop&ek=3&es=4)

</details>

### Aufgabe 9: Eingeholt

Ein Fahrrad fährt mit $20\,\text{km/h}$ und hat $20\,\text{km}$ Vorsprung. Ein Auto fährt mit $60\,\text{km/h}$ hinterher. Wann und wo holt es das Fahrrad ein? [Aufgabe laden](?mode=meet&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Fahrrad: $y = 20x + 20$, Auto: $y = 60x$ ($x$ in Stunden, $y$ in Kilometern). Gleichsetzen: $40x = 20$, $x = 0{,}5$. Nach $30$ Minuten, $30\,\text{km}$ vom Start des Autos entfernt. [In der Simulation zeigen](?mode=meet&mt=30)

</details>

## Ideen für den Unterricht

- **Einsatz:** Etwa Klasse 8 (Lineare Gleichungssysteme: aufstellen, grafisch und rechnerisch lösen, Lösbarkeit und Lösungsvielfalt). Voraussetzung sind lineare Funktionen.
- **Darstellungen:** Normalform $y = mx + t$ (Regler und ziehbare Punkte), allgemeine Form $ax + by = c$ mit ganzzahligen Koeffizienten (inklusive senkrechter Geraden; der Punkt auf der $y$-Achse verschiebt die Gerade parallel) und ein Tarifvergleich mit Achsen in Minuten und Euro. Beim Wechsel zwischen Normalform und allgemeiner Form werden die Gleichungen umgerechnet, soweit das mit den Reglern möglich ist.
- **Exaktheit:** Die Simulation rechnet mit Brüchen. Liegt der Schnittpunkt nicht auf „schönen“ Werten, zeigt sie den abgelesenen Näherungswert und den exakten Wert – ein guter Anlass für die rechnerischen Verfahren. Mit `_hide=1` werden die Ergebnisse (Lage, Lösungsmenge, Rechnung, Probe, Tarif) verdeckt. Im Bild stehen dann keine Koordinaten des Schnittpunkts, und die Probe ist gesperrt. Dasselbe bewirkt der Schalter **Anzeige → Lösung anzeigen** (in Links: `show=0`).
- **Rechnen und Bild:** In „Rechnen Schritt für Schritt“ steht zu jedem Schritt, was er für die Geraden bedeutet. Die Einkäufe eignen sich als Einstieg ins Additionsverfahren, ganz ohne Variablen.
- **Aufgaben:** „Üben“ hat neun Aufgabenarten im Grundniveau und zehn im erhöhten Niveau. Die Nummer steht im Link, so bekommen alle dieselbe Aufgabe.
- **Häufige Stolpersteine:**
  - Die Variable steht für „Apfel“ statt für den Preis eines Apfels. Sag deutlich: $x$ ist eine Zahl, hier ein Preis in Euro.
  - Beim Einsetzen fehlt die Klammer.
  - Der Schnittpunkt wird nur mit einer Gleichung überprüft.
  - Bei parallelen Geraden führt das Rechnen auf einen Widerspruch wie $0 = 3$. Dieser wird fälschlich als „$x = 0$“ gedeutet. Bei identischen Geraden wird „keine Lösung“ angegeben.
  - Die Gleichung $ax + by = c$ wird ohne Auflösen nach $y$ gezeichnet, z. B. $c$ als $y$-Achsenabschnitt.
- **Schreibweise:** Lösungsmenge als $L = \{(2 \mid 3)\}$; bei identischen Geraden $L = \{(x \mid y) \mid y = 2x - 1\}$.
