---
description: "Flächen ohne Ende: Wann hat ein uneigentliches Integral einen endlichen Wert? Mit Potenzfunktionen, Polstellen, Gabriels Horn, Anwendungen und Übungen."
---

## Worum geht es?

Ein bestimmtes Integral $\int_a^b f(x)\,dx$ misst eine Flächenbilanz zwischen zwei festen Grenzen. Was aber, wenn die Fläche **unendlich lang** ist oder **unendlich hoch**? Dann spricht man von einem **uneigentlichen Integral**. Man rechnet mit einer beweglichen Grenze und untersucht, ob es einen **Grenzwert** gibt.

$$\int_1^{\infty} f(x)\,dx = \lim_{b \to \infty} \int_1^{b} f(x)\,dx$$

Gibt es diesen Grenzwert als Zahl, **konvergiert** das Integral. Wächst der Wert über alle Grenzen oder pendelt er ohne Ziel, **divergiert** es. Die Grenze $\infty$ ist keine Zahl: Man darf sie nicht einfach in die Stammfunktion einsetzen.

### Zwei Beispiele, die gleich aussehen

Für $f(x) = \tfrac{1}{x^2}$ ist

$$\int_1^{b} \frac{1}{x^2}\,dx = \Big[-\frac{1}{x}\Big]_1^b = 1 - \frac{1}{b} \;\xrightarrow{\;b \to \infty\;}\; 1 .$$

Die Fläche reicht unendlich weit und hat trotzdem den Inhalt $1$. Für $f(x) = \tfrac{1}{x}$ ist dagegen $\int_1^b \tfrac1x\,dx = \ln b$, und das wächst über alle Grenzen, obwohl auch diese Kurve gegen $0$ geht.

**Dass $f$ gegen $0$ geht, reicht also nicht.** Und Zahlen für große $b$ beweisen keinen Grenzwert: $\ln b$ ist bei $b = 10^6$ erst etwa $13{,}8$ und wächst trotzdem ohne Ende.

### Die Potenzfunktionen

$$\int_1^{\infty} x^{-p}\,dx = \begin{cases} \dfrac{1}{p-1} & \text{für } p > 1 \\[2mm] \text{divergent} & \text{für } p \le 1 \end{cases}$$

Warum ist $p = 1$ die Grenze? Teile das Intervall in Zehnerabschnitte $[10^k; 10^{k+1}]$. Jeder Abschnitt trägt $10^{1-p}$-mal so viel bei wie der vorige. Für $p > 1$ ist dieser Faktor kleiner als $1$, die Beiträge bilden eine geometrische Folge. Für $p = 1$ trägt jeder Abschnitt gleich viel bei, nämlich $\ln 10 \approx 2{,}3026$. Bei $p = 1{,}1$ konvergiert das Integral gegen $10$, aber bis $b = 10^6$ sind erst etwa $7{,}49$ erreicht.

### Polstelle am Rand

Wächst $f$ an einer Grenze über alle Grenzen, ersetzt man diese Grenze durch $\varepsilon$:

$$\int_0^{1} \frac{1}{\sqrt{x}}\,dx = \lim_{\varepsilon \to 0} \Big[2\sqrt{x}\Big]_\varepsilon^1 = \lim_{\varepsilon \to 0} (2 - 2\sqrt{\varepsilon}) = 2$$

Für $\int_0^1 x^{-p}\,dx$ gilt umgekehrt wie im Unendlichen: Es konvergiert für $p < 1$ und hat dann den Wert $\tfrac{1}{1-p}$.

### Pol im Inneren und zwei offene Seiten

Liegt ein Pol **im Inneren**, wird dort geteilt, und jedes Stück muss für sich konvergieren. Setzt man bei $\int_{-1}^{1} \tfrac{1}{x^2}\,dx$ einfach die Stammfunktion ein, kommt $-2$ heraus, obwohl der Integrand überall positiv ist. Tatsächlich divergiert das Integral.

Genauso ist $\int_{-\infty}^{\infty} f(x)\,dx$ nur dann erklärt, wenn linke und rechte Hälfte **unabhängig voneinander** konvergieren:

$$\int_{-\infty}^{\infty} f(x)\,dx = \lim_{a \to \infty} \int_{-a}^{0} f(x)\,dx + \lim_{b \to \infty} \int_{0}^{b} f(x)\,dx$$

Bei $f(x) = x$ liefert $b = a$ stets $0$, mit $b = 2a$ aber $\tfrac32 a^2$. Bei $f(x) = \tfrac{x}{1+x^2}$ kommt mit $b = a$ ebenfalls $0$ heraus, mit $b = 2a$ dagegen im Grenzwert $\ln 2$. Ein eindeutiger Wert existiert nicht.

### Gabriels Horn

Dreht man $y = \tfrac1x$ für $x \ge 1$ um die $x$-Achse, ist das Volumen endlich:

$$V = \pi \int_1^{\infty} \frac{1}{x^2}\,dx = \pi .$$

Die Mantelfläche bis $b$ ist $M(b) = 2\pi \int_1^b \tfrac1x \sqrt{1 + \tfrac{1}{x^4}}\,dx > 2\pi \ln b$, also unbeschränkt. Mit der Längeneinheit $1\,\text{dm}$ fasst das Horn $\pi$ Liter, seine Fläche aber ist unendlich groß. Der Widerspruch löst sich auf: Mathematische Farbe darf beliebig dünn werden. Echte Farbe besteht aus Molekülen, und ein echtes Horn endet, wo sein Radius Atomgröße erreicht.

### Vergleichskriterium

Manchmal findet man keine Stammfunktion. Gilt aber $0 \le f(x) \le g(x)$ für alle $x \ge a$ und konvergiert $\int_a^\infty g$, dann konvergiert auch $\int_a^\infty f$. Umgekehrt: Ist $f \ge g \ge 0$ und $\int g$ divergiert, divergiert auch $\int f$. So konvergiert zum Beispiel die Gaußsche Glockenkurve, weil $e^{-x^2} \le e^{-x}$ für $x \ge 1$.

### Anwendungen

- **Wartezeit:** Kommen Impulse ohne Gedächtnis (etwa in einem Zählgerät), hat die Wartezeit die Dichte $f(t) = \tfrac1\tau e^{-t/\tau}$. Die Fläche $\int_0^\infty f$ ist $1$, der Mittelwert $\int_0^\infty t\,f(t)\,dt$ ist $\tau$.
- **Fluchtenergie:** Die Arbeit je Kilogramm, um von der Oberfläche unendlich weit weg zu kommen, ist $\int_R^\infty \tfrac{GM}{r^2}\,dr = \tfrac{GM}{R}$. Für die Erde sind das etwa $62{,}6\,\text{MJ}$, also eine Startgeschwindigkeit von rund $11{,}2\,\text{km/s}$ (ohne Luft und Erddrehung).
- **Wirkstoff:** Fällt die Konzentration wie $c(t) = c_0 e^{-kt}$ (vereinfachtes Modell), ist die gesamte Fläche unter der Kurve $\tfrac{c_0}{k}$. Alle Zahlen sind Rechenbeispiele und keine Dosierungsangaben.

Verwandte Themen haben eigene Simulationen: Integral als Flächenbilanz, Integralfunktion und Hauptsatz, Rotationskörper, Grenzverhalten und Asymptoten sowie die Normalverteilung.

## Ausprobieren

- [1/x²](?mode=grenze&gf=invq&gk=6): Vergrößere $b$ bis $10^6$. Wie nahe kommt der Wert an $1$?
- [1/x](?mode=grenze&gf=inv&gk=7): Wie viel kommt jedes Mal dazu, wenn $b$ zehnmal so groß wird?
- [p = 1,1](?mode=potenz&pp=1.1&pm=6): Die Summe sieht lange nicht nach $10$ aus. Woran erkennst du trotzdem, dass sie konvergiert?
- [1/√x am Pol](?mode=pol&pc=rand&pq=0.5&pe=4): Schiebe $\varepsilon$ gegen $0$, dann ändere $p$ auf $1$ und $2$.
- [Pol im Inneren](?mode=pol&pc=innen&pf=quad&pe=2): Warum kann $-2$ nicht stimmen?
- [b = 2a](?mode=beide&bf=bruch&ba=8&bs=doppelt): Vergleiche mit $b = a$.
- [Gabriels Horn](?mode=horn&hb=3): Welche Größe bleibt beschränkt, welche nicht?
- [Weg von der Erde](?mode=anwendung&ac=flucht&ag=erde&ar=5): Ab welchem Abstand sind neun Zehntel der Arbeit getan?

## Aufgaben

**1. Konvergenz im Unendlichen.** Berechne $\int_1^{\infty} x^{-3}\,dx$. [Aufgabe laden](?mode=potenz&pp=3&pm=4&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\int_1^b x^{-3}\,dx = \big[-\tfrac{1}{2x^2}\big]_1^b = \tfrac12 - \tfrac{1}{2b^2} \to \tfrac12$.

</details>

**2. Divergenz.** Zeige, dass $\int_1^{\infty} \tfrac{1}{\sqrt{x}}\,dx$ divergiert. [Aufgabe laden](?mode=grenze&gf=wurzel&gk=6&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\int_1^b x^{-1/2}\,dx = 2\sqrt{b} - 2$, und das wächst für $b \to \infty$ über alle Grenzen.

</details>

**3. Pol am Rand.** Berechne $\int_0^1 x^{-0{,}75}\,dx$. [Aufgabe laden](?mode=pol&pc=rand&pq=0.75&pe=4&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\big[4\,x^{0{,}25}\big]_\varepsilon^1 = 4 - 4\,\varepsilon^{0{,}25} \to 4$.

</details>

**4. Pol im Inneren.** Untersuche $\int_{-1}^{1} \tfrac{1}{x^2}\,dx$. [Aufgabe laden](?mode=pol&pc=innen&pf=quad&pe=2&_hide=1)

<details><summary>Lösung anzeigen</summary>

Teile bei $0$: $\int_{\varepsilon}^{1} x^{-2}\,dx = \tfrac1\varepsilon - 1$ wächst für $\varepsilon \to 0$ über alle Grenzen. Das Integral existiert nicht; das Ergebnis $-2$ aus der Stammfunktion ist falsch.

</details>

**5. Beide Seiten.** Vergleiche $\int_{-a}^{a}$ und $\int_{-a}^{2a}$ über $\tfrac{x}{1+x^2}$ für $a \to \infty$. [Aufgabe laden](?mode=beide&bf=bruch&ba=8&bs=doppelt&_hide=1)

<details><summary>Lösung anzeigen</summary>

Stammfunktion $\tfrac12 \ln(1+x^2)$. Symmetrisch ergibt sich $0$. Mit $2a$ ist es $\tfrac12 \ln\tfrac{1+4a^2}{1+a^2} \to \tfrac12 \ln 4 = \ln 2$. Das Integral über die ganze Achse existiert nicht.

</details>

**6. Gabriels Horn.** Wie groß ist das Volumen des ganzen Horns, und warum ist die Mantelfläche unendlich? [Aufgabe laden](?mode=horn&hb=6&_hide=1)

<details><summary>Lösung anzeigen</summary>

$V = \pi \cdot 1 = \pi$ (in Kubikeinheiten). Die Mantelfläche ist größer als $2\pi \int_1^b \tfrac1x\,dx = 2\pi \ln b$, und das wächst ohne Ende.

</details>

**7. Fluchtgeschwindigkeit vom Mond.** Gegeben $GM = 4{,}905 \cdot 10^{12}\,\text{m}^3/\text{s}^2$ und $R = 1737{,}4\,\text{km}$. Welche Geschwindigkeit ist nötig? [Aufgabe laden](?mode=anwendung&ac=flucht&ag=mond&ar=5&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\tfrac{GM}{R} \approx 2{,}82 \cdot 10^6\,\text{J/kg}$, also $v = \sqrt{2\,GM/R} \approx 2{,}38\,\text{km/s}$.

</details>

**8. Fläche unter einer Konzentrationskurve.** $c_0 = 12{,}5\,\text{mg/L}$, Halbwertszeit $8\,\text{h}$. Wie groß ist $\int_0^\infty c(t)\,dt$? [Aufgabe laden](?mode=anwendung&ac=dosis&ah=8&at=4&_hide=1)

<details><summary>Lösung anzeigen</summary>

$k = \tfrac{\ln 2}{8\,\text{h}}$, Fläche $= \tfrac{c_0}{k} = \tfrac{12{,}5 \cdot 8}{\ln 2} \approx 144{,}3\,\text{mg·h/L}$.

</details>

**9. Vergleich.** Zeige, dass $\int_1^{\infty} \tfrac{1}{x^2 + x}\,dx$ konvergiert, und bestimme den Wert.

<details><summary>Lösung anzeigen</summary>

Für $x \ge 1$ ist $0 < \tfrac{1}{x^2+x} < \tfrac{1}{x^2}$, also konvergiert es. Mit $\tfrac{1}{x(x+1)} = \tfrac1x - \tfrac{1}{x+1}$ ist $\int_1^b = \ln\tfrac{b}{b+1} - \ln\tfrac12 \to \ln 2$.

</details>

## Ideen für den Unterricht

- **Einstieg:** Vor jeder Rechnung schätzen lassen, ob die Fläche unter $\tfrac1x$ und unter $\tfrac1{x^2}$ endlich ist, dann in der Ansicht „Offene Grenze“ vergleichen.
- **Vom Zehnerabschnitt zur Regel:** In „Potenzen“ die Faktoren $10^{1-p}$ ablesen und damit die Konvergenzregel begründen.
- **Gespräch über Gabriels Horn:** Lässt sich die Fläche anstreichen? Das verbindet Grenzwerte mit Modellgrenzen.
- **Modellgrenzen:** Die Werte der Tabellen sind gerundet und zeigen nur ein Verhalten; der Grenzwert kommt aus der Stammfunktion oder einer Abschätzung. Die Anwendungen vernachlässigen Luft, Drehung und den Körperaufbau.
- **Häufige Stolpersteine:** „f geht gegen 0, also endlich“; „die Werte ändern sich kaum, also konvergent“; Pole im Inneren übersehen; beide Grenzen gekoppelt laufen lassen; $\infty$ wie eine Zahl einsetzen.
