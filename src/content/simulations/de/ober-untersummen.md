## Worum geht es?

Die Fläche zwischen einem Graphen und der x-Achse lässt sich mit **Rechtecken** annähern. Man teilt das Intervall $[a; b]$ in $n$ gleich breite Streifen der Breite $\Delta x = \frac{b - a}{n}$.

- **Untersumme** $U_n$: Jedes Rechteck ist so hoch wie der **kleinste** Funktionswert im Streifen.
- **Obersumme** $O_n$: Jedes Rechteck ist so hoch wie der **größte** Funktionswert im Streifen.

Dann liegt das Integral immer dazwischen: $U_n \leq \int_a^b f(x)\,\mathrm{d}x \leq O_n$ (für $f \geq 0$ ist das die Fläche). Mit wachsendem $n$ rücken beide Summen zusammen; ihr gemeinsamer Grenzwert ist das **Integral**:

$$
\int_a^b f(x)\,\mathrm{d}x = \lim_{n \to \infty} U_n = \lim_{n \to \infty} O_n
$$

**Flächenbilanz:** Flächen **unterhalb** der x-Achse zählen **negativ**. Das Integral von $\sin x$ über $[0; 2\pi]$ ist deshalb $0$, obwohl die Fläche nicht null ist.

Weitere Näherungen: Links-, Rechts- und Mittelsumme (Höhe am linken, rechten Rand bzw. in der Mitte) und die **Trapezsumme**.

### Vom Zufluss zur Wassermenge

Fließen $r$ Liter pro Minute in ein Becken, kommen in einer kurzen Zeit $\Delta t$ etwa $r \cdot \Delta t$ Liter dazu – ein schmales Rechteck unter dem Graphen der **Zuflussrate** $r(t)$. Alle Rechtecke zusammen ergeben die zugeflossene Menge, und im Grenzwert ist das ein Integral:

$$
V(t) = V_0 + \int_0^t r(s)\,\mathrm{d}s
$$

Ist $r(t)$ negativ, fließt Wasser ab: Die Fläche unter der t-Achse zählt negativ, das Wasser im Becken nimmt ab. Am Vorzeichenwechsel von $r$ ist das Becken am vollsten. So rekonstruiert man aus einer Änderungsrate den **Bestand**.

### Warum haben beide Summen denselben Grenzwert?

Bei einer steigenden oder fallenden Funktion passen alle Unterschiede zwischen Ober- und Untersumme in **einen Stapel**. Er ist so breit wie ein Streifen und so hoch wie $|f(b) - f(a)|$:

$$
O_n - U_n = \Delta x \cdot |f(b) - f(a)|
$$

Mit wachsendem $n$ wird der Stapel beliebig schmal. Für $f(x) = x^2$ auf $[0; b]$ lässt sich der Grenzwert ausrechnen. Die Höhen am rechten Rand sind $\left(k \cdot \frac{b}{n}\right)^2$, und mit der Summenformel $1^2 + 2^2 + \dots + n^2 = \frac{n(n+1)(2n+1)}{6}$ folgt

$$
O_n = \frac{b^3}{6} \cdot \left(1 + \frac{1}{n}\right) \cdot \left(2 + \frac{1}{n}\right) \longrightarrow \frac{b^3}{3}
$$

### Wenn nur Messwerte da sind

Oft kennt man keine Formel, sondern nur einzelne Werte: den Tacho alle zehn Sekunden oder die Breite eines Sees alle paar Meter. Auch dann liefern Rechtecke und Trapeze eine Näherung. Je dichter man misst, desto besser wird sie.

## Ausprobieren

1. Drücke mehrmals **n verdoppeln** und beobachte, wie Unter- und Obersumme zusammenrücken.
2. Ziehe die Grenzen $a$ und $b$ auf der x-Achse.
3. Wähle $\sin x$ von $0$ bis $2\pi$. Warum ist die Summe fast null? [Flächenbilanz](?fn=sin&a=0&b=6.3&kind=mid&n=12)
4. Vergleiche Mittelsumme und Trapezsumme. Welche ist bei gleichem $n$ genauer? [Trapezsumme](?fn=sqrt&a=0&b=9&kind=trapez&n=6)
5. **Zufluss und Wassermenge:** Drück **Abspielen** und beobachte, wie das Becken mit der Fläche unter dem Graphen wächst. Was passiert, wenn der Graph unter die t-Achse geht? [Becken füllen](?mode=fill&prof=const&t=0&n=10) · [Zufluss und Abfluss](?mode=fill&prof=outflow&t=0&n=10)
6. **Üben:** Rechne eine Rechtecksumme von Hand aus, trag das Ergebnis ein und lass es prüfen. Nach der richtigen Antwort erscheinen die Rechtecke mit ihren Höhen. [Üben](?mode=quiz&q=1)
7. **Differenz stapeln:** Tippe auf **Stapeln** und verdopple danach $n$. Was bleibt gleich, was ändert sich? [Stapel](?mode=gap&sk=1) · [Fallende Funktion](?mode=gap&gf=fall&n=16&sk=1)
8. **Grenzwert ausrechnen:** Geh Schritt für Schritt vor und vergrößere zwischendurch $n$. [Herleitung starten](?mode=proof)
9. **Weg aus dem Tacho:** Fahr los und lies dann öfter ab. Wie gut lässt sich der Weg eingrenzen? [Fahrt in der Stadt](?mode=drive) · [Alle 2 s ablesen](?mode=drive&fd=brake&dt=2&fk=upper)
10. **Fläche eines Sees:** Wie viele Messungen brauchst du, bis die Abweichung unter $1\,\%$ liegt? [See](?mode=lake)
11. **Üben: Aufgaben** auf zwei Niveaus mit Skizze und Lösungsweg. [Grundniveau](?mode=train&an=1) · [Erhöhtes Niveau](?mode=train&nv=2&an=1)

## Aufgaben

### Aufgabe 1: Von Hand rechnen

Berechne für $f(x) = x^2$ auf $[0; 2]$ mit $n = 4$ die Unter- und die Obersumme. [Aufgabe laden](?_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\Delta x = 0{,}5$. Weil $f$ auf $[0; 2]$ steigt, liegt das Minimum jeweils links, das Maximum rechts:

$$U_4 = 0{,}5 \cdot (0 + 0{,}25 + 1 + 2{,}25) = 1{,}75 \qquad O_4 = 0{,}5 \cdot (0{,}25 + 1 + 2{,}25 + 4) = 3{,}75$$

Der exakte Wert ist $\frac{8}{3} \approx 2{,}67$.

</details>

### Aufgabe 2: Wie viele Streifen?

Für steigende Funktionen gilt $O_n - U_n = \Delta x \cdot (f(b) - f(a))$. Wie groß muss $n$ für $f(x) = x^2$ auf $[0; 2]$ sein, damit $O_n - U_n < 0{,}1$ gilt?

<details>
<summary>Lösung anzeigen</summary>

$O_n - U_n = \frac{2}{n} \cdot (4 - 0) = \frac{8}{n} < 0{,}1 \Rightarrow n > 80$, also mindestens $n = 81$. Zum Beispiel $n = 128$: $\frac{8}{128} = 0{,}0625$. [In der Simulation zeigen](?n=128)

</details>

### Aufgabe 3: Flächen unter der x-Achse

Berechne $\int_{-2}^{3} (0{,}5x^3 - 2x)\,\mathrm{d}x$ mit der Stammfunktion $F(x) = 0{,}125x^4 - x^2$ und vergleiche mit der Simulation. Warum ist das nicht der Inhalt der eingeschlossenen Fläche?

<details>
<summary>Lösung anzeigen</summary>

$F(3) - F(-2) = (10{,}125 - 9) - (2 - 4) = 3{,}125$. Teile des Graphen liegen unter der x-Achse; diese Flächen werden abgezogen. Für den Flächeninhalt müsste man an den Nullstellen aufteilen und die Beträge addieren. [In der Simulation zeigen](?fn=cubic&a=-2&b=3&kind=mid&n=10)

</details>

### Aufgabe 4: Zufluss und Abfluss

In ein Becken mit $20$ Litern fließen $r(t) = 4 - t$ Liter pro Minute ($t$ in Minuten). Wann ist das Becken am vollsten? Wie viel Wasser ist dann darin, und wie viel nach $10$ Minuten? [Aufgabe laden](?mode=fill&prof=outflow&t=0&n=10&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Bis $t = 4$ ist $r(t) > 0$, danach fließt Wasser ab. Am vollsten ist das Becken also bei $t = 4$:

$$V(4) = 20 + \int_0^4 (4 - t)\,\mathrm{d}t = 20 + \left[4t - \tfrac{1}{2}t^2\right]_0^4 = 20 + 8 = 28\ \text{Liter}$$

$$V(10) = 20 + \left(40 - 50\right) = 10\ \text{Liter}$$

[In der Simulation zeigen](?mode=fill&prof=outflow&t=4&n=10)

</details>

### Aufgabe 5: Geschätzt mit Rechtecken

Der Hahn wird langsam aufgedreht: $r(t) = 0{,}6t$ Liter pro Minute. Schätze die Wassermenge nach $10$ Minuten mit $5$ Rechtecken (Höhe jeweils am linken Rand) und vergleiche mit dem exakten Wert. Warum ist die Schätzung zu klein?

<details>
<summary>Lösung anzeigen</summary>

$\Delta t = 2$; Höhen $0;\ 1{,}2;\ 2{,}4;\ 3{,}6;\ 4{,}8$. Schätzung: $2 \cdot 12 = 24$ Liter. Exakt: $\int_0^{10} 0{,}6t\,\mathrm{d}t = 0{,}3 \cdot 100 = 30$ Liter. Weil $r$ steigt, ist die Linkssumme eine Untersumme – jedes Rechteck bleibt unter dem Graphen. [In der Simulation zeigen](?mode=fill&prof=linear&t=10&n=5)

</details>

### Aufgabe 6: Grenzwert für $b = 3$

Leite her, wie groß $\int_0^3 x^2\,\mathrm{d}x$ ist. Gib auch $O_{10}$ an. [Aufgabe laden](?mode=proof&pb=3&n=10&ps=3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$$O_n = \frac{27}{6} \cdot \left(1 + \frac{1}{n}\right) \cdot \left(2 + \frac{1}{n}\right)$$

Für $n = 10$: $O_{10} = 4{,}5 \cdot 1{,}1 \cdot 2{,}1 = 10{,}395$. Für $n \to \infty$: $4{,}5 \cdot 1 \cdot 2 = 9$. [In der Simulation zeigen](?mode=proof&pb=3&n=10&ps=5)

</details>

### Aufgabe 7: Bremsweg aus vier Ablesungen

Ein Auto fährt von der Autobahn ab und wird dabei nie schneller. Der Tacho zeigt alle $20$ Sekunden $30;\ 26;\ 12;\ 0$ Meter pro Sekunde. Zwischen welchen Werten liegt der Weg? [Aufgabe laden](?mode=drive&fd=brake&dt=20&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Untersumme: $20 \cdot (26 + 12 + 0) = 760$ Meter. Obersumme: $20 \cdot (30 + 26 + 12) = 1360$ Meter. Der Weg liegt dazwischen, in der Simulation sind es rund $1060$ Meter. [In der Simulation zeigen](?mode=drive&fd=brake&dt=20)

</details>

### Aufgabe 8: Fläche eines Sees

Ein See ist $80$ Meter lang. In der Mitte von vier gleich breiten Streifen misst man die Breiten $29;\ 31;\ 32;\ 31$ Meter. Schätze die Fläche. [Aufgabe laden](?mode=lake&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Jeder Streifen ist $80 : 4 = 20$ Meter breit: $A \approx 20 \cdot (29 + 31 + 32 + 31) = 20 \cdot 123 = 2460$ Quadratmeter. Mit mehr Streifen wird die Schätzung genauer. [In der Simulation zeigen](?mode=lake)

</details>

## Ideen für den Unterricht

- **Einsatz:** Oberstufe (Flächeninhalt und bestimmtes Integral, oft auf erhöhtem Anforderungsniveau); auch für die Einführung des Integralbegriffs allgemein.
- **Animation:** Beim Verdoppeln bzw. Halbieren von $n$ wachsen die neuen Rechtecke aus den alten heraus. Die Tabelle zeigt die Summen für $n = 4$ bis $128$.
- **Hinweis zur Berechnung:** Minimum und Maximum je Streifen werden exakt bestimmt: Die Simulation vergleicht die Funktionswerte an den Streifenrändern und an den Stellen mit $f'(x) = 0$ im Streifen.
- **Rekonstruktion:** Der Teil „Zufluss und Wassermenge“ verbindet Rechtecksummen mit dem Sachkontext „Änderungsrate → Bestand“. Gut als Einstieg, bevor der Hauptsatz behandelt wird.
- **Üben:** Die Aufgaben sind nummeriert. Gleiche Nummer bedeutet gleiche Aufgabe – so kann die ganze Klasse dieselbe bearbeiten. Die ersten beiden fragen Links- und Rechtssumme, danach auch Unter-, Ober- und Mittelsumme.
- **Differenz stapeln:** Der Stapel macht sichtbar, warum Ober- und Untersumme denselben Grenzwert haben. Gut vor der Rechnung mit der Summenformel.
- **Messwerte:** „Weg aus dem Tacho“ und „Fläche eines Sees“ passen zu einer eigenen Messung, zum Beispiel mit einer Luftaufnahme des Schulteichs.
- **Häufige Stolpersteine:**
  - Integral und Flächeninhalt werden gleichgesetzt, auch wenn der Graph unter die x-Achse geht.
  - Untersumme = Linkssumme gilt nur für steigende Funktionen.
  - Beim Rechnen von Hand wird die Streifenbreite $\Delta x$ vergessen oder es werden $n + 1$ Höhen addiert.
