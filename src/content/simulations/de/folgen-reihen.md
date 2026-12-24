## Worum geht es?

Eine **Folge** ist eine Liste von Zahlen in fester Reihenfolge: $a_1, a_2, a_3, \dots$ Die Zahl $a_n$ heißt Glied mit dem Index $n$. In dieser Simulation beginnt die Zählung immer bei $n = 1$.

Addiert man die Glieder, entsteht etwas Neues. Die **Teilsumme** $s_n = a_1 + a_2 + \dots + a_n$ fasst die ersten $n$ Glieder zusammen. Die Folge der Teilsummen $s_1, s_2, s_3, \dots$ heißt **Reihe**. Folge und Reihe sind also zweierlei: Die Folge fragt nach den einzelnen Gliedern, die Reihe nach ihrer Summe.

### Folgen beschreiben

- **Explizit:** $a_n$ wird direkt aus $n$ berechnet, zum Beispiel $a_n = 3n + 1$. So findet man $a_{100}$ sofort.
- **Rekursiv:** Ein Startwert und eine Regel für den Schritt, zum Beispiel $a_1 = 4$ und $a_n = a_{n-1} + 3$.

Aus den ersten Gliedern folgt **kein eindeutiges Gesetz**. Verbindet man $n$ Punkte auf einem Kreis paarweise durch Sehnen und liegen nie drei Sehnen in einem Punkt, so entstehen $1, 2, 4, 8, 16, 31, \dots$ Gebiete, nicht $32$. Erst die Regel der Figur legt die Folge fest.

### Arithmetisch und geometrisch

- **Arithmetische Folge:** Von Glied zu Glied kommt dieselbe Differenz $d$ dazu: $a_n = a_1 + (n-1)\,d$.
- **Geometrische Folge:** Jedes Glied ist das $q$-Fache des vorigen: $a_n = a_1 \cdot q^{\,n-1}$.

Für $q > 1$ und $a_1 > 0$ überholt die geometrische Folge jede arithmetische, auch wenn sie anfangs zurückliegt.

### Grenzwert

Eine Folge hat den **Grenzwert** $g$, wenn es zu **jeder** Zahl $\varepsilon > 0$ einen Index $N$ gibt, ab dem **alle** Glieder die Ungleichung $|a_n - g| < \varepsilon$ erfüllen.

- „Beliebig nahe kommen“ allein genügt nicht. Die Folge $(-1)^n \cdot \frac{n}{n+1}$ kommt der $1$ und der $-1$ immer wieder beliebig nahe, hat aber keinen Grenzwert.
- Der Grenzwert darf erreicht werden: Die konstante Folge $2, 2, 2, \dots$ hat den Grenzwert $2$.
- Je kleiner $\varepsilon$ ist, desto größer muss $N$ im Allgemeinen sein.

**Grenzwertsätze:** Gilt $a_n \to a$ und $b_n \to b$, so gilt $a_n \pm b_n \to a \pm b$ und $a_n \cdot b_n \to a \cdot b$, für $b \neq 0$ auch $\frac{a_n}{b_n} \to \frac{a}{b}$. Damit ist $\frac{n}{n+1} = \frac{1}{1 + 1/n} \to 1$.

### Summen mit endlich vielen Gliedern

- **Arithmetisch (Gauß-Trick):** Schreibt man die Summe einmal vorwärts und einmal rückwärts, ergibt jedes Paar $a_1 + a_n$. Also $s_n = \frac{n\,(a_1 + a_n)}{2}$.
- **Ungerade Zahlen:** $1 + 3 + 5 + \dots + (2n-1) = n^2$.
- **Geometrisch (Abziehtrick):** $s_n - q\,s_n = a_1 - a_1 q^n$, also $s_n = a_1 \cdot \frac{1 - q^n}{1 - q}$ für $q \neq 1$. Für $q = 1$ ist $s_n = n \cdot a_1$.

### Unendliche Reihen

Eine Reihe hat einen Wert, wenn ihre Teilsummen einen Grenzwert haben.

- **Geometrisch:** Für $|q| < 1$ geht $q^n \to 0$, und $a_1 + a_1 q + a_1 q^2 + \dots = \frac{a_1}{1-q}$. Für $|q| \geq 1$ und $a_1 \neq 0$ gehen die Glieder nicht gegen $0$, es gibt keinen Wert.
- **Harmonisch:** $1 + \tfrac12 + \tfrac13 + \dots$ wächst über jede Grenze, obwohl die Glieder gegen $0$ gehen. Die Blöcke $\tfrac13 + \tfrac14$, $\tfrac15 + \dots + \tfrac18$ und so weiter sind jeweils mindestens $\tfrac12$. Deshalb ist $1 + \tfrac12 + \dots + \tfrac1{2^m} \geq 1 + \tfrac m2$.
- **Kehrquadrate:** $1 + \tfrac14 + \tfrac19 + \dots = \frac{\pi^2}{6} \approx 1{,}6449$. Dieses Ergebnis stammt von Euler; die Simulation zeigt es, beweist es aber nicht.

### Anwendungen

- **Sparplan:** Jedes Jahr die Rate $R$ zum Zinssatz $p\,\%$, mit $q = 1 + \frac p{100}$: Bei Zahlung am Jahresende ist $K_n = R \cdot \frac{q^n - 1}{q - 1}$. Steuern und Gebühren sind nicht berücksichtigt, die Kontotabelle rundet jedes Jahr auf Cent.
- **Kredit:** Restschuld rekursiv: $R_n = R_{n-1} \cdot q - A$. Deckt die Rate $A$ nur die Zinsen, wird die Schuld nie kleiner.
- **Springender Ball:** Fällt er aus der Höhe $h$ und erreicht jedes Mal das $q$-Fache der vorigen Höhe, ist der gesamte Weg $h \cdot \frac{1+q}{1-q}$. Auch die Zeit bleibt endlich. Das Modell vernachlässigt die Luft und die Dauer der Stöße.
- **Periodische Dezimalzahlen:** $0{,}999\ldots = 0{,}9 + 0{,}09 + \dots$ ist eine geometrische Reihe mit $q = \tfrac1{10}$ und dem Wert $1$. Der Rest $1 - s_n = 10^{-n}$ wird kleiner als jede positive Zahl. Eine „größte Zahl unter 1“ gibt es nicht.
- **Koch-Schneeflocke:** Stufe $0$ ist ein Dreieck. Der Umfang wächst mit $(4/3)^n$ über alle Grenzen, die Fläche bleibt unter $\frac85$ der Dreiecksfläche.

Verwandt: die Simulationen zu exponentiellem Wachstum, Wachstumsmodellen, Grenzverhalten, Taylor-Polynomen, Fourier-Reihen, uneigentlichen Integralen, zum Newton-Verfahren und zur e-Funktion.

## Ausprobieren

- [Streichhölzer](?mode=entdecken&mu=hoelzer&n=5): Wie viele Hölzer kommen bei jedem Quadrat dazu?
- [Kreisgebiete](?mode=entdecken&mu=kreis&n=6): Zähle die Gebiete für 1 bis 6 Punkte.
- [Verdoppeln gegen Addieren](?mode=vergleich&a=1&d=5&vq=2&m=10): Ab welchem Index liegt die geometrische Folge vorn?
- [ε-Streifen bei 1/n](?mode=grenz&sq=inv&eps=0.1): Verkleinere ε und beobachte N.
- [Zwei Häufungspunkte](?mode=grenz&sq=zwei&eps=0.2&gm=eigen&gv=1): Warum ist 1 nicht der Grenzwert?
- [Folge zur Zahl e](?mode=grenz&sq=euler&eps=0.1): Ab welchem N liegen die Glieder näher als 0,1 bei e?
- [Gauß-Trick](?mode=summen&sk=arith&sa=1&sd=1&s=10): Wo steckt die Formel im Bild?
- [Abziehtrick](?mode=summen&sk=geom&sa=1&q=3&s=5): Welche Kärtchen heben sich auf?
- [Geometrische Reihe](?mode=unendlich&rk=geom&a=1&q=0.5&k=10): Ändere q. Wann hat die Reihe einen Wert?
- [Harmonische Reihe](?mode=unendlich&rk=harm&hm=8): Wie groß ist jeder Block mindestens?
- [Ball](?mode=anwendung&ac=ball&bh=2&bq=0.6&bn=5): Wie weit springt er insgesamt?
- [0,999…](?mode=anwendung&ac=dezimal&dz=9&dn=4): Was bleibt zwischen sₙ und 1 übrig?

## Aufgaben

**1. ε-Streifen.** Ab welchem $N$ ist $\tfrac1n < 0{,}05$ für alle $n \ge N$? [Aufgabe laden](?mode=grenz&sq=inv&eps=0.05&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\tfrac1n < 0{,}05$ bedeutet $n > 20$. Also $N = 21$. Bei $n = 20$ ist der Abstand genau $0{,}05$ und damit nicht kleiner als $\varepsilon$.

</details>

**2. Unendliche Reihe.** Berechne $3 + 1 + \tfrac13 + \tfrac19 + \dots$ [Aufgabe laden](?mode=unendlich&rk=geom&a=3&q=1/3&k=8&_hide=1)

<details><summary>Lösung anzeigen</summary>

$a_1 = 3$ und $q = \tfrac13$, also $\frac{3}{1 - 1/3} = 4{,}5$.

</details>

**3. Gauß.** Berechne $1 + 2 + 3 + \dots + 100$. Im Bild siehst du die Summe bis 10. [Aufgabe laden](?mode=summen&sk=arith&sa=1&sd=1&s=10&_hide=1)

<details><summary>Lösung anzeigen</summary>

$s_{100} = \frac{100 \cdot (1 + 100)}{2} = 5050$.

</details>

**4. Streichhölzer.** Wie viele Hölzer braucht man für 10 Quadrate in einer Reihe, wie viele für 100? [Aufgabe laden](?mode=entdecken&mu=hoelzer&n=10&_hide=1)

<details><summary>Lösung anzeigen</summary>

$a_n = 3n + 1$, also $a_{10} = 31$ und $a_{100} = 301$.

</details>

**5. Sparplan.** Du zahlst 10 Jahre lang jeweils am Jahresende 1200 € zu 3 % ein. Wie viel hast du? [Aufgabe laden](?mode=anwendung&ac=spar&sr=1200&zp=3&t=10&vb=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$K_{10} = 1200 \cdot \frac{1{,}03^{10} - 1}{0{,}03} \approx 13\,756{,}66\ \text{€}$ (ohne Zwischenrunden, ohne Steuern und Gebühren). Rundet man jedes Jahr auf Cent, ergibt sich 13 756,65 €.

</details>

**6. Ball.** Ein Ball fällt aus 2 m Höhe und springt jedes Mal auf 60 % der vorigen Höhe. Welchen Weg legt er insgesamt zurück? [Aufgabe laden](?mode=anwendung&ac=ball&bh=2&bq=0.6&bn=5&_hide=1)

<details><summary>Lösung anzeigen</summary>

$W = 2 \cdot \frac{1 + 0{,}6}{1 - 0{,}6} = 8\ \text{m}$, und zwar in etwa 5,03 s ($g = 9{,}81\ \text{m/s}^2$).

</details>

**7. Zahl e.** Ab welchem $N$ liegen alle Glieder von $(1 + \tfrac1n)^n$ näher als $0{,}1$ bei $e$? [Aufgabe laden](?mode=grenz&sq=euler&eps=0.1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Probieren: $a_{12} \approx 2{,}613$ hat zum Wert $e \approx 2{,}718$ einen Abstand über $0{,}1$, $a_{13} \approx 2{,}621$ nicht mehr. Die Folge steigt, also $N = 13$.

</details>

**8. Koch-Kurve.** Wie groß ist der Umfang der Schneeflocke in Stufe 4, wenn die Seite des Dreiecks 1 ist? [Aufgabe laden](?mode=anwendung&ac=koch&kn=4&_hide=1)

<details><summary>Lösung anzeigen</summary>

$U_4 = 3 \cdot \left(\tfrac43\right)^4 = \tfrac{256}{27} \approx 9{,}48$.

</details>

## Ideen für den Unterricht

- Muster legen lassen (Streichhölzer, Tische, Münzen) und explizite und rekursive Vorschrift vergleichen.
- Bei den Kreisgebieten vor dem Zählen wetten lassen, wie viele es bei 6 Punkten sind.
- Den ε-Streifen als Spiel: Eine Person nennt ε, die andere muss ein N finden. Danach bei $(-1)^n$ mit zwei Häufungspunkten zeigen, dass das Spiel nicht immer zu gewinnen ist.
- Die harmonische Reihe in Gruppen: Jede Gruppe zeigt, dass ein Block mindestens $\tfrac12$ ist.
- $0{,}999\ldots = 1$ als Streitgespräch führen und mit der Reihe entscheiden.
- Sparplan und Kredit mit einer Tabellenkalkulation nachbauen und über Rundung sprechen.
