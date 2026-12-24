## Worum geht es?

Ein **Polyeder** (Vielflächner) ist ein Körper, der nur von ebenen Vielecken begrenzt wird. Ein **platonischer Körper** ist ein besonders regelmäßiges Polyeder. Er erfüllt drei Bedingungen **zugleich**:

- Er ist **konvex**: Er hat keine Dellen und kein Loch. Verbindet man zwei Punkte des Körpers, bleibt die Strecke im Körper.
- Alle Flächen sind **zueinander kongruente regelmäßige Vielecke** (zum Beispiel lauter gleich große gleichseitige Dreiecke).
- An **jeder Ecke** stoßen **gleich viele** Flächen zusammen.

Es gibt genau fünf solche Körper:

| Körper | Flächen | Ecken | Kanten | an jeder Ecke |
| --- | --- | --- | --- | --- |
| Tetraeder | 4 Dreiecke | 4 | 6 | 3 Dreiecke |
| Würfel (Hexaeder) | 6 Quadrate | 8 | 12 | 3 Quadrate |
| Oktaeder | 8 Dreiecke | 6 | 12 | 4 Dreiecke |
| Dodekaeder | 12 Fünfecke | 20 | 30 | 3 Fünfecke |
| Ikosaeder | 20 Dreiecke | 12 | 30 | 5 Dreiecke |

### Warum keine Bedingung fehlen darf

- Ohne „an jeder Ecke gleich viele“: Zwei Tetraeder aneinandergeklebt ergeben eine **Doppelpyramide** aus sechs gleichseitigen Dreiecken. An zwei Ecken stoßen 3, an drei Ecken 4 Flächen zusammen. Sie ist nicht platonisch.
- Ohne „konvex“: Drückt man eine Spitze eines Ikosaeders nach innen, bleiben 20 gleichseitige Dreiecke und an jeder Ecke 5 Flächen. Trotzdem ist der Körper nicht platonisch.

### Warum es höchstens fünf sind

An einer Ecke müssen mindestens drei Flächen zusammenstoßen. Legt man sie flach nebeneinander, muss eine **Lücke** bleiben, damit man sie zu einer Ecke hochklappen kann. Die **Winkelsumme** an der Ecke muss also kleiner als $360^\circ$ sein.

| Vieleck (Innenwinkel) | mögliche Anzahl | Winkelsumme | Körper |
| --- | --- | --- | --- |
| Dreieck ($60^\circ$) | 3, 4, 5 | $180^\circ$, $240^\circ$, $300^\circ$ | Tetraeder, Oktaeder, Ikosaeder |
| Quadrat ($90^\circ$) | 3 | $270^\circ$ | Würfel |
| Fünfeck ($108^\circ$) | 3 | $324^\circ$ | Dodekaeder |
| Sechseck ($120^\circ$) | keine | $3 \cdot 120^\circ = 360^\circ$ | – |

Damit sind **höchstens** fünf möglich. Dass alle fünf wirklich existieren, zeigen die Körper selbst: Man kann sie bauen und ihre Eckpunkte angeben.

## Netze

Ein **Netz** besteht aus allen Flächen eines Körpers, die an Kanten zusammenhängen und in der Ebene liegen. Beim Falten darf keine Fläche doppelt liegen. Tetraeder: 2 verschiedene Netze. Würfel und Oktaeder: je 11. Dodekaeder und Ikosaeder: je 43 380 (Wert aus der Fachliteratur). Zwei Netze gelten als gleich, wenn man eines durch Drehen oder Umklappen auf das andere legen kann.

## Eulerscher Polyedersatz

Für konvexe Polyeder gilt mit der Zahl der Ecken $e$, Kanten $k$ und Flächen $f$:

$$e - k + f = 2$$

Er gilt allgemeiner für alle Polyeder **ohne Loch**, deren Oberfläche man zu einer Kugel aufblasen könnte, auch mit Delle. Beim **Rahmen mit Loch** kommt $16 - 32 + 16 = 0$ heraus. Dabei muss jede Fläche selbst ein Vieleck ohne Loch sein.

Der klassische **Fußball-Körper** besteht aus 12 Fünfecken und 20 Sechsecken. Er hat 60 Ecken, 90 Kanten und 32 Flächen: $60 - 90 + 32 = 2$. Er ist kein platonischer, sondern ein **archimedischer** Körper, weil er zwei Flächenarten hat.

## Duale Körper

Verbindet man die Mittelpunkte benachbarter Flächen, entsteht innen ein neuer Körper, der **duale** Körper. Er hat so viele Ecken, wie der Ausgangskörper Flächen hat, und die Zahl der Kanten bleibt gleich.

- Würfel und Oktaeder sind dual zueinander.
- Dodekaeder und Ikosaeder sind dual zueinander.
- Das Tetraeder ist zu sich selbst dual.

Die Flächenmitten liefern den dualen Körper bis auf die Größe. Vergrößert man ihn, bis sich die Kanten in ihren Mitten kreuzen, entsteht zum Beispiel aus zwei Tetraedern ein sternförmiger Körper.

## Maße

Bei Kantenlänge $a$:

| Körper | Oberfläche | Volumen | Flächenwinkel |
| --- | --- | --- | --- |
| Tetraeder | $\sqrt{3}\,a^2 \approx 1{,}73\,a^2$ | $\frac{\sqrt 2}{12}a^3 \approx 0{,}118\,a^3$ | $70{,}53^\circ$ |
| Würfel | $6\,a^2$ | $a^3$ | $90{,}00^\circ$ |
| Oktaeder | $2\sqrt{3}\,a^2 \approx 3{,}46\,a^2$ | $\frac{\sqrt 2}{3}a^3 \approx 0{,}471\,a^3$ | $109{,}47^\circ$ |
| Dodekaeder | $3\sqrt{25+10\sqrt5}\,a^2 \approx 20{,}65\,a^2$ | $\frac{15+7\sqrt5}{4}a^3 \approx 7{,}663\,a^3$ | $116{,}57^\circ$ |
| Ikosaeder | $5\sqrt3\,a^2 \approx 8{,}66\,a^2$ | $\frac{5(3+\sqrt5)}{12}a^3 \approx 2{,}182\,a^3$ | $138{,}19^\circ$ |

Die **Umkugel** geht durch alle Ecken, die **Inkugel** berührt alle Flächen von innen. Bei gleichem Volumen braucht das Ikosaeder unter den fünf Körpern die kleinste Oberfläche. Eine Kugel braucht noch weniger.

## Geschichte, Natur und Technik

Der griechische Philosoph **Platon** ordnete vier dieser Körper den Elementen Feuer, Erde, Luft und Wasser zu und das Dodekaeder dem Weltganzen. **Euklid** beschreibt in seinem Werk „Die Elemente“ alle fünf.

In der Natur gibt es die Formen nur **näherungsweise**:

- Kochsalz und Pyrit wachsen oft als Würfel, Fluorit lässt sich in Oktaeder spalten.
- Pyrit bildet auch Kristalle mit 12 Fünfecken. Diese Fünfecke sind **nicht regelmäßig**, es ist kein platonisches Dodekaeder.
- Viele Virushüllen haben die Symmetrie eines Ikosaeders, sind aber keine perfekten Ikosaeder.
- Beim Methan-Molekül CH₄ sitzen die vier Wasserstoffatome an den Ecken eines Tetraeders. Der Bindungswinkel ist etwa $109{,}47^\circ$.
- Würfel mit 4, 6, 8, 12 oder 20 Flächen sind faire Spielwürfel, weil alle Flächen gleichberechtigt sind.

Verwandt: [Netze und Oberflächen von Körpern](../koerpernetze/), [Prisma und Zylinder](../prisma-und-zylinder/), [Pyramide, Kegel und Kugel](../pyramide-kegel-kugel/), in der Chemie [Kristalle](../../../chemie/stoffe-und-teilchen/kristalle/) und [Molekülgeometrie](../../../chemie/atombau-und-bindung/molekuelgeometrie/).

## Ausprobieren

- [Kanten des Würfels zählen](?mode=koerper&so=hexa&mk=k&zn=30): Wie viele sind es?
- [Gegenbeispiel Doppelpyramide](?mode=koerper&so=doppel): Zähle die Dreiecke an jeder Ecke.
- [Gegenbeispiel Delle](?mode=koerper&so=delle): Welche Bedingung ist verletzt?
- [Drei Sechsecke](?mode=fuenf&vp=6&vq=3&fu=0): Warum entsteht keine Ecke?
- [Fünf Dreiecke zur Ecke](?mode=fuenf&vp=3&vq=5&fu=100): Welcher Körper beginnt so?
- [Würfelnetz falten](?mode=netz&nt=hexa&nr=1&fa=0): Sage vorher, welche Flächen gegenüberliegen.
- [Dodekaeder-Netz](?mode=netz&nt=dodeka&nr=1&fa=0): Zwei Blumen aus Fünfecken.
- [Rahmen mit Loch](?mode=euler&ek=rahmen): Was kommt bei e − k + f heraus?
- [Fußball-Körper](?mode=euler&ek=fussball&zw=k): Zähle die Kanten.
- [Zwei Tetraeder](?mode=dual&dk=tetra&dt=100): Wie sieht die Form aus?
- [Gleiches Volumen](?mode=masse&mm=ikosa&a=4&gl=volumen): Welcher Körper hat die kleinste Oberfläche?
- [Methan](?mode=natur&nx=methan): Wo stecken die Ecken des Tetraeders?

## Aufgaben

**1. Zählen.** Wie viele Kanten hat das Dodekaeder? [Aufgabe laden](?mode=koerper&so=dodeka&mk=keine&_hide=1)

<details><summary>Lösung anzeigen</summary>

12 Fünfecke haben zusammen $12 \cdot 5 = 60$ Seiten. Jede Kante gehört zu zwei Flächen, also sind es 30 Kanten.

</details>

**2. Winkelsumme.** Drei regelmäßige Fünfecke stoßen an einem Punkt zusammen. Wie groß ist die Summe der Winkel und wie groß die Lücke? [Aufgabe laden](?mode=fuenf&vp=5&vq=3&fu=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Ein Innenwinkel ist $108^\circ$, zusammen $324^\circ$. Die Lücke ist $36^\circ$, deshalb entsteht eine Ecke.

</details>

**3. Polyedersatz.** Ein Körper hat 12 Ecken und 8 Flächen. Wie viele Kanten hat er? Welcher Körper könnte es sein? [Aufgabe laden](?mode=euler&ek=prisma&en=6&_hide=1)

<details><summary>Lösung anzeigen</summary>

$k = e + f - 2 = 12 + 8 - 2 = 18$. Das passt zum Prisma mit sechseckiger Grundfläche.

</details>

**4. Netz.** Lässt sich aus sechs Quadraten in einer Reihe ein Würfel falten? [Aufgabe laden](?mode=netz&nt=hexa&nr=1&fa=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Nein: Schon nach vier Quadraten ist der Umfang des Würfels geschlossen, die beiden letzten liegen doppelt. Die Deck- und Bodenfläche bleiben offen.

</details>

**5. Dualität.** Welcher Körper entsteht, wenn man die Flächenmitten eines Ikosaeders verbindet? [Aufgabe laden](?mode=dual&dk=ikosa&dt=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Ein Dodekaeder: Es hat so viele Ecken (20), wie das Ikosaeder Flächen hat.

</details>

**6. Oberfläche.** Berechne die Oberfläche eines Oktaeders mit $a = 5$ cm. [Aufgabe laden](?mode=masse&mm=okta&a=5&gl=kante&_hide=1)

<details><summary>Lösung anzeigen</summary>

$O = 2\sqrt3 \cdot 5^2 \approx 86{,}6\ \text{cm}^2$.

</details>

**7. Fußball.** Berechne aus 12 Fünfecken und 20 Sechsecken die Zahl der Ecken (an jeder Ecke 3 Flächen). [Aufgabe laden](?mode=euler&ek=fussball&_hide=1)

<details><summary>Lösung anzeigen</summary>

$12 \cdot 5 + 20 \cdot 6 = 180$ Ecken der Flächen. Je 3 fallen zu einer Körperecke zusammen: $180 : 3 = 60$.

</details>

**8. Übungen.** In der Ansicht „Üben“ warten viele weitere Aufgaben auf zwei Niveaus. [Aufgabe laden](?mode=ueben&qn=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Die Lösung erscheint nach dem Prüfen direkt in der Simulation.

</details>

## Ideen für den Unterricht

- Körper aus Pappe oder Strohhalmen bauen und Ecken, Kanten, Flächen in eine Tabelle schreiben. Daraus den Polyedersatz vermuten.
- Mit regelmäßigen Vielecken aus Papier eine Ecke legen und hochklappen lassen: Bei welchen Zahlen geht es?
- Würfelnetze auf Karopapier suchen, ausschneiden und falten. Wer findet alle 11?
- Das Gegenbeispiel mit der Delle diskutieren: Warum steht „konvex“ in der Definition?
- Mit Modelliermasse und Zahnstochern den dualen Körper zu einem Würfel bauen.
- Spielwürfel mit 4 bis 20 Flächen untersuchen: Sind alle fair? Warum ist der mit 10 Flächen nicht platonisch?

## Modelle und Grenzen

Die Simulation zeigt ideale Körper aus exakten Koordinaten. Echte Gegenstände weichen davon ab. Bei Dodekaeder und Ikosaeder zeigt die Ansicht „Netze“ nur einige der vielen Netze. Begründet wird hier nur, dass es höchstens fünf platonische Körper gibt; den Eulerschen Polyedersatz beweist die Simulation nicht.
