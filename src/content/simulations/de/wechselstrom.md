---
description: "Wechselstrom verstehen: Spannung erzeugen, Scheitel- und Effektivwert, Spule und Kondensator, Zeigerdiagramm, Wirk- und Blindleistung, Transformator und Stromnetz."
---

**Sicherheit:** Niemals an der Steckdose oder an Netzleitungen experimentieren. Netzspannung ist lebensgefährlich. Alle Versuche in der Schule laufen mit Kleinspannung oder mit dieser Simulation.

## Worum geht es?

Aus der Steckdose kommt **Wechselspannung**. Sie ändert ständig ihren Betrag und zweimal je Periode ihre Richtung. Im europäischen Netz sind es $f = 50$ Perioden je Sekunde, eine Periode dauert also $T = \frac{1}{f} = 20\,\text{ms}$.

$$
u(t) = \hat{U} \cdot \sin(\omega t) \qquad \omega = 2\pi f
$$

$\hat{U}$ ist der **Scheitelwert**, der höchste Augenblickswert.

## Wechselspannung erzeugen

Dreht sich eine Leiterschleife mit der Fläche $A$ und $N$ Windungen gleichmäßig in einem gleichförmigen Magnetfeld $B$, so ändert sich der magnetische Fluss durch die Schleife. Nach dem Induktionsgesetz entsteht

$$
u(t) = N \cdot B \cdot A \cdot \omega \cdot \sin(\omega t) \qquad \hat{U} = N \cdot B \cdot A \cdot 2\pi f
$$

Liegt die Schleife längs zum Feld, ändert sich der Fluss am schnellsten und die Spannung ist am größten. Steht sie quer zum Feld, ist der Fluss am größten und die Spannung null. Schneller drehen erhöht **Frequenz und Spannung**. Mehr dazu in der Simulation zur [elektromagnetischen Induktion](../elektromagnetische-induktion/).

Das Modell beschreibt den **Leerlauf** mit gleichförmigem Feld. Ein echter Fahrraddynamo hat einen umlaufenden Magneten und eine feste Spule; an einer Lampe sinkt seine Spannung.

[Generator ansehen](?mode=erzeugen&n=200&b=200&fa=100&fg=50&th=90) · [Modell eines Fahrraddynamos](?mode=erzeugen&n=400&b=100&fa=10&fg=25&th=60)

## Scheitelwert und Effektivwert

Ein Widerstand wird warm, egal in welche Richtung der Strom fließt. Die Leistung im Augenblick ist

$$
p(t) = \frac{u(t)^2}{R} \ge 0
$$

Sie ist nie negativ, obwohl die Spannung im Mittel null ist. Der **Effektivwert** $U_\text{eff}$ ist die Gleichspannung, die im selben Widerstand im Mittel dieselbe Wärme erzeugt:

$$
P = \frac{U_\text{eff}^2}{R}
$$

| Kurvenform | Effektivwert |
| --- | --- |
| Sinus | $U_\text{eff} = \dfrac{\hat{U}}{\sqrt{2}}$ |
| Rechteck (symmetrisch) | $U_\text{eff} = \hat{U}$ |
| Dreieck (symmetrisch) | $U_\text{eff} = \dfrac{\hat{U}}{\sqrt{3}}$ |

Die Angabe **230 V** ist ein Effektivwert. Der Scheitelwert ist $\hat{U} = \sqrt{2} \cdot 230\,\text{V} \approx 325\,\text{V}$. Die Formel mit $\sqrt{2}$ gilt **nur für Sinus**.

[Netzspannung](?mode=effektiv&up=325&form=sin&rw=53) · [Rechteck](?mode=effektiv&up=12&form=rect&rw=24) · [Dreieck](?mode=effektiv&up=12&form=tri&rw=24)

## Widerstand, Kondensator, Spule

| Bauteil | Widerstandswert | Strom gegen Spannung |
| --- | --- | --- |
| Widerstand | $R$, unabhängig von $f$ | in Phase |
| Kondensator | $X_C = \dfrac{1}{2\pi f C}$ | Strom eilt um 90° vor |
| Spule | $X_L = 2\pi f L$ | Strom eilt um 90° nach |

$X_C$ und $X_L$ heißen **Blindwiderstände**. Ein Kondensator **sperrt Wechselstrom nicht**: Er wird abwechselnd geladen und entladen, dabei fließt in der Zuleitung Strom. Je höher die Frequenz, desto mehr Ladung bewegt sich je Sekunde. Eine Spule bremst durch Selbstinduktion, bei hoher Frequenz stärker. Gleichstrom lässt dagegen der Kondensator nach dem Laden nicht mehr durch.

[Widerstand](?mode=bauteil&bt=R&R=100) · [Kondensator](?mode=bauteil&bt=C&C=50) · [Spule](?mode=bauteil&bt=L&Lm=300)

Wie ein Kondensator an Gleichspannung lädt, zeigt [Kondensator laden und entladen](../kondensator-laden-entladen/).

## Zeigerdiagramm

Eine Sinusgröße lässt sich als **Zeiger** zeichnen, der sich mit $\omega$ dreht. Seine Länge ist der Scheitel- oder Effektivwert, seine Höhe gibt den Augenblickswert. Der Winkel zwischen zwei Zeigern ist die **Phasenverschiebung**.

In der **Reihenschaltung** fließt überall derselbe Strom. $U_R$ zeigt in Richtung des Stroms, $U_L$ um 90° davor, $U_C$ um 90° dahinter. Die Spannungen werden **als Zeiger** addiert:

$$
U = \sqrt{U_R^2 + (U_L - U_C)^2} \qquad Z = \sqrt{R^2 + (X_L - X_C)^2} \qquad \tan\varphi = \frac{X_L - X_C}{R}
$$

$Z = \frac{U}{I}$ heißt **Scheinwiderstand** oder Impedanz. Einzelne Teilspannungen können **größer als die Gesamtspannung** sein, weil sich $U_L$ und $U_C$ teilweise aufheben.

In der **Parallelschaltung** liegt an allen Bauteilen dieselbe Spannung, dort addiert man die Ströme als Zeiger: $I = \sqrt{I_R^2 + (I_L - I_C)^2}$.

### Resonanz

Bei der Frequenz

$$
f_0 = \frac{1}{2\pi\sqrt{L C}}
$$

sind $X_L$ und $X_C$ gleich groß. In der Reihenschaltung ist dann $Z = R$ und der Strom **am größten**, in der idealen Parallelschaltung ist der Gesamtstrom **am kleinsten**. Was beim Aufschaukeln geschieht, zeigen der [elektromagnetische Schwingkreis](../../schwingungen-und-wellen/elektromagnetischer-schwingkreis/) und die [erzwungene Schwingung](../../schwingungen-und-wellen/erzwungene-schwingung-resonanz/).

[Reihenschaltung](?mode=reihe&sw=serie&R=100&Lm=300&C=20&f=90) · [Resonanz](?mode=reihe&sw=serie&R=30&Lm=500&C=20&f=50) · [Parallelschaltung](?mode=reihe&sw=parallel&R=200&Lm=300&C=20&f=65)

## Wirk-, Blind- und Scheinleistung

Bei Phasenverschiebung ist $p(t) = u(t) \cdot i(t)$ zeitweise negativ: Dann gibt die Spule oder der Kondensator Energie an die Quelle zurück.

$$
P = U I \cos\varphi \qquad Q = U I \sin\varphi \qquad S = U I \qquad S^2 = P^2 + Q^2
$$

| Größe | Einheit | Bedeutung |
| --- | --- | --- |
| Wirkleistung $P$ | W | wird im Mittel umgesetzt |
| Blindleistung $Q$ | var | pendelt zwischen Quelle und Gerät |
| Scheinleistung $S$ | VA | bestimmt den Strom in der Zuleitung |

Motoren sind induktiv. Ein parallel geschalteter Kondensator liefert die pendelnde Energie vor Ort: $P$ bleibt gleich, der Strom in der Zuleitung sinkt (**Blindstromkompensation**).

[Motor ohne Kompensation](?mode=leistung&pw=1000&cp=0.7&ck=0) · [mit Kondensator](?mode=leistung&pw=1000&cp=0.7&ck=61)

## Transformator und Stromnetz

Zwei Spulen auf einem gemeinsamen Eisenkern bilden einen **Transformator**. Für den idealen Transformator gilt

$$
\frac{U_2}{U_1} = \frac{N_2}{N_1} \qquad U_1 I_1 = U_2 I_2
$$

Er arbeitet nur mit **wechselnden** Spannungen. Echte Transformatoren haben Verluste, die das Modell weglässt.

Um eine Leistung $P$ zu übertragen, fließt bei der Spannung $U$ der Strom $I = \frac{P}{U}$. Die Leitung mit dem Widerstand $R$ wird warm:

$$
P_\text{Verlust} = I^2 R = \left(\frac{P}{U}\right)^2 R
$$

Zehnfache Spannung bedeutet ein Hundertstel Verlust. Deshalb wird für weite Strecken auf Hochspannung transformiert. Die Rechnung ist **stark vereinfacht**: kein Drehstrom, keine Blindleistung, ein fester Leitungswiderstand. Wie Kraftwerke und Netz zusammenspielen, zeigt [Energieversorgung](../energieversorgung-kraftwerke-strommix/).

### Was bewegt sich im Draht?

Bei Wechselstrom **pendeln** die Elektronen nur um eine Ruhelage. In einem Kupferdraht mit $1{,}5\,\text{mm}^2$ und $1\,\text{A}$ bei 50 Hz beträgt der Ausschlag rund $0{,}2\,\mu\text{m}$. Die Energie wird vom elektromagnetischen Feld um den Draht übertragen; Elektronen wandern nicht vom Kraftwerk ins Haus. Gerechnet wird mit einem freien Elektron je Kupferatom; das ist eine Näherung.

[Trafo mit Last](?mode=netz&tn=trafo&n1=1000&n2=50&la=1&rl=12) · [380 kV](?mode=netz&tn=leitung&pt=10&ut=380000&rv=5) · [20 kV](?mode=netz&tn=leitung&pt=10&ut=20000&rv=5) · [Elektronen](?mode=netz&tn=elektronen&ie=1&aq=1.5)

## Ausprobieren

1. Drehe die Schleife im Generator von Hand (Regler „Augenblick“). Bei welchen Winkeln ist die Spannung null?
2. Verdopple die Frequenz beim Kondensator und bei der Spule. Was geschieht jeweils mit dem Strom?
3. Suche in der Reihenschaltung die Frequenz mit dem größten Strom und vergleiche mit $f_0$.
4. Wie viel Kapazität braucht der Motor, damit der Strom in der Zuleitung am kleinsten ist?

## Aufgaben

**1. Netzspannung.** Berechne für $U_\text{eff} = 230\,\text{V}$ den Scheitelwert und die mittlere Leistung an einem Widerstand von $53\,\Omega$. [Aufgabe laden](?mode=effektiv&up=325&rw=53&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\hat{U} = \sqrt{2} \cdot 230\,\text{V} \approx 325\,\text{V}$ und $P = \dfrac{(230\,\text{V})^2}{53\,\Omega} \approx 998\,\text{W}$. Die Simulation rechnet mit $\hat{U} = 325\,\text{V}$ und zeigt daher 996 W.

</details>

**2. Kondensator und Frequenz.** Ein Kondensator mit $C = 50\,\mu\text{F}$ liegt an 12 V, 50 Hz. Berechne $X_C$ und $I$. Was ändert sich bei 100 Hz? [Aufgabe laden](?mode=bauteil&bt=C&C=50&u=12&f=50&_hide=1)

<details><summary>Lösung anzeigen</summary>

$X_C = \dfrac{1}{2\pi \cdot 50\,\text{Hz} \cdot 50 \cdot 10^{-6}\,\text{F}} \approx 63{,}7\,\Omega$, $I \approx 188\,\text{mA}$. Bei 100 Hz halbiert sich $X_C$, der Strom verdoppelt sich.

</details>

**3. Reihenschaltung.** $R = 100\,\Omega$, $L = 0{,}3\,\text{H}$ und $C = 20\,\mu\text{F}$ liegen in Reihe an 12 V, 90 Hz. Berechne $Z$, $\varphi$ und $I$. [Aufgabe laden](?mode=reihe&R=100&Lm=300&C=20&u=12&f=90&_hide=1)

<details><summary>Lösung anzeigen</summary>

$X_L \approx 169{,}6\,\Omega$, $X_C \approx 88{,}4\,\Omega$, $Z = \sqrt{100^2 + 81{,}2^2}\,\Omega \approx 129\,\Omega$. $\tan\varphi = \dfrac{81{,}2}{100}$, also $\varphi \approx 39{,}1°$, und $I = \dfrac{12\,\text{V}}{129\,\Omega} \approx 93\,\text{mA}$.

</details>

**4. Resonanz.** Ein Reihenschwingkreis hat $L = 0{,}5\,\text{H}$, $C = 20\,\mu\text{F}$ und $R = 30\,\Omega$ und liegt an 12 V. Berechne $f_0$, den Strom bei Resonanz und die Spannung an der Spule. [Aufgabe laden](?mode=reihe&R=30&Lm=500&C=20&u=12&f=50&_hide=1)

<details><summary>Lösung anzeigen</summary>

$f_0 \approx 50{,}3\,\text{Hz}$, $I = \dfrac{12\,\text{V}}{30\,\Omega} = 0{,}4\,\text{A}$ und $U_L = 2\pi f_0 L \cdot I \approx 63\,\text{V}$, also mehr als das Fünffache der angelegten Spannung.

</details>

**5. Kompensation.** Ein Motor nimmt an 230 V, 50 Hz eine Wirkleistung von 1 kW bei $\cos\varphi = 0{,}7$ auf. Berechne $S$, den Strom und die Kapazität für vollständige Kompensation. [Aufgabe laden](?mode=leistung&pw=1000&cp=0.7&ck=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$S = \dfrac{P}{\cos\varphi} \approx 1{,}43\,\text{kVA}$, $I = \dfrac{S}{U} \approx 6{,}21\,\text{A}$, $Q = P\tan\varphi \approx 1{,}02\,\text{kvar}$ und $C = \dfrac{Q}{U^2 \cdot 2\pi f} \approx 61\,\mu\text{F}$.

</details>

**6. Leitungsverluste.** 10 MW werden über eine Leitung mit 5 Ω übertragen. Vergleiche die Verluste bei 20 kV und 380 kV. [Aufgabe laden](?mode=netz&tn=leitung&pt=10&ut=20000&rv=5&_hide=1)

<details><summary>Lösung anzeigen</summary>

Bei 20 kV fließen 500 A, der Verlust ist $500^2 \cdot 5\,\text{W} = 1{,}25\,\text{MW}$ (12,5 %). Bei 380 kV fließen rund 26,3 A, der Verlust ist etwa 3,5 kW (0,035 %).

</details>

## Häufige Fehlvorstellungen

- **„230 V ist der höchste Wert.“** Die Spannung erreicht etwa 325 V.
- **„Im Mittel ist alles null, also gibt es keine Leistung.“** Die Leistung $u^2/R$ ist nie negativ.
- **„Teilspannungen addiert man einfach.“** Nur bei gleicher Phase. Sonst als Zeiger.
- **„Ein Kondensator sperrt Wechselstrom.“** Er sperrt Gleichstrom; Wechselstrom fließt in der Zuleitung.
- **„Die Elektronen fließen vom Kraftwerk ins Haus.“** Sie pendeln nur; die Energie überträgt das Feld.

## Ideen für den Unterricht

- Zuerst Spannung und Stromverlauf schätzen lassen, dann aufdecken.
- Die Zeiger in Zeitlupe drehen lassen und die Höhe mit dem Liniendiagramm vergleichen.
- Die falsche Summe der Teilspannungen ansagen lassen und mit der Gesamtspannung vergleichen.
- Im Bereich „Üben“ Aufgaben mit Nummer teilen: Alle rechnen dieselbe Aufgabe.

## Grenzen des Modells

Alle Bauteile sind ideal: Spulen ohne Drahtwiderstand, Kondensatoren ohne Verluste, Transformatoren ohne Verluste. Die Quelle liefert eine reine Sinusspannung. Netz und Leitung sind als einphasige Schaltung dargestellt; echte Netze nutzen Drehstrom. Die Zeitabläufe laufen in Zeitlupe.
