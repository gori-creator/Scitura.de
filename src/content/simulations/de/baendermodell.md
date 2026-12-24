## Worum geht es?

Kupfer leitet den Strom sehr gut, Silizium nur mäßig und Diamant fast gar nicht, obwohl alle aus Atomen mit Elektronen bestehen. Das **Bändermodell** erklärt den Unterschied. Es beschreibt, welche Energien Elektronen in einem Festkörper haben dürfen und wie diese Energien besetzt sind.

Die Simulation hat sieben Ansichten: vom Atom zum Kristall, Leiter, Halbleiter und Isolator, Besetzung und Temperatur, Widerstand und Temperatur, Licht und Bandlücke, Supraleitung und Üben. Wie Halbleiter durch **Dotierung** gezielt leitfähig werden und wie ein pn-Übergang arbeitet, zeigen [Diode und Transistor](../diode-und-transistor/) und [Halbleiter und Solarzelle](../../../chemie/licht-und-umwelt/halbleiter-solarzelle/).

## Aus Niveaus werden Bänder

Ein einzelnes Atom hat scharfe **Energieniveaus**. Kommen zwei Atome nahe zusammen, beeinflussen sich ihre Elektronen: Jedes Niveau spaltet in zwei auf. Bei $N$ Atomen entstehen aus jedem Niveau $N$ Niveaus. In einem Kristall mit etwa $10^{23}$ Atomen liegen sie so dicht, dass man von einem **Band** spricht. Es sind aber endlich viele. Mit dem Spin passen in ein Band $2N$ Elektronen.

Je kleiner der Abstand der Atome, desto stärker ist die Kopplung und desto breiter das Band. Zwischen zwei Bändern kann eine **Bandlücke** bleiben: Energien, die kein Elektron im Kristall haben kann. Werden die Atome zusammengedrückt, können sich Bänder sogar **überlappen**.

Die Simulation rechnet mit einem einfachen Modell, in dem jedes Atom nur mit seinen Nachbarn in einer Kette wechselwirkt. Echte Festkörper sind dreidimensional und haben kompliziertere Bänder. Die beiden Niveaus sind schematisch und gehören zu keinem bestimmten Element.

## Leiter, Halbleiter, Isolator

Entscheidend ist, wie die Bänder gefüllt sind:

- **Metall mit halb gefülltem Band** (Kupfer, Natrium): Direkt über den besetzten Zuständen liegen freie. Ein kleines Feld genügt, damit sich die Elektronen geordnet bewegen.
- **Metall durch Überlappung** (Magnesium): Jedes Atom hat zwei Elektronen im äußersten Niveau, das Band wäre voll. Es überlappt aber mit dem nächsten Band, deshalb leitet Magnesium.
- **Halbleiter:** Das **Valenzband** ist voll, das **Leitungsband** leer, die Lücke ist klein (Silizium 1,12 eV, Germanium 0,66 eV).
- **Isolator:** Dasselbe Bild mit großer Lücke (Diamant 5,47 eV, Quarzglas etwa 9 eV).

Die Grenze zwischen Halbleiter und Isolator bei etwa 4 eV ist eine **Vereinbarung**, kein Naturgesetz. Ein Isolator hat auch viele Elektronen: Sie sitzen in vollen Bändern und können dort keinen Netto-Strom tragen.

## Besetzung bei Temperatur

Welche Zustände besetzt sind, beschreibt die **Fermi-Verteilung**

$$
f(E) = \frac{1}{e^{(E - E_F)/(kT)} + 1}
$$

mit $k = 8{,}617 \cdot 10^{-5}\ \text{eV/K}$. Beim **Fermi-Niveau** $E_F$ ist $f = \tfrac12$. Bei $T = 0$ ist die Verteilung eine scharfe Stufe. Bei $300\ \text{K}$ ist $kT \approx 0{,}0259\ \text{eV}$: Die Stufe verschmiert nur ein wenig.

Im reinen Halbleiter liegt $E_F$ ungefähr, aber nicht genau, in der Mitte der Lücke. Bei Silizium bei $300\ \text{K}$ liegt es etwa $13\ \text{meV}$ darunter, weil Leitungs- und Valenzband verschieden viele Zustände haben.

Die Dichte der Elektronen im reinen Halbleiter ist

$$
n_i = \sqrt{N_c N_v} \cdot \left(\frac{T}{300\ \text{K}}\right)^{1{,}5} \cdot e^{-E_g/(2kT)}
$$

Zu jedem Elektron im Leitungsband gehört ein **Loch** im Valenzband. Im Exponenten steht $2kT$, nicht $kT$, weil beim Erzeugen eines Paares Elektron und Loch gemeinsam entstehen. Für Silizium bei $300\ \text{K}$ ergibt das Modell etwa $6{,}7 \cdot 10^{9}$ Paare je cm³, bei $600\ \text{K}$ etwa $9{,}5 \cdot 10^{14}$. Das ist eine Näherung: Die Bandlücke wird als temperaturunabhängig angenommen, die Zustandsdichten sind gerundete Literaturwerte.

## Widerstand und Temperatur

- **Metall:** Die Zahl der Leitungselektronen bleibt praktisch gleich. Warm schwingen die Atomrümpfe stärker, die Elektronen stoßen häufiger, der Widerstand **steigt**. Für Kupfer gilt näherungsweise $R(T) = R_{300} \cdot (1 + 0{,}0039\,\text{K}^{-1} \cdot (T - 300\ \text{K}))$.
- **Reiner Halbleiter:** Es entstehen viel mehr Ladungsträger, der Widerstand **sinkt** stark. Im Modell gilt $R \sim e^{E_g/(2kT)}$, weil sich die Potenzen von $T$ aufheben.

Als Messfühler dienen beide Verhaltensweisen: Ein **Pt100** (Platin, $100\ \Omega$ bei $0\,°\text{C}$) steigt fast gleichmäßig. Ein **NTC** (Metalloxide) fällt stark, von $10\ \text{k}\Omega$ bei $25\,°\text{C}$ auf etwa $700\ \Omega$ bei $100\,°\text{C}$. Verknüpft ist das mit dem [Ohmschen Gesetz](../ohmsches-gesetz/).

## Licht und Bandlücke

Ein Photon der Wellenlänge $\lambda$ hat die Energie $E = h c / \lambda$ mit $h c \approx 1240\ \text{eV nm}$. Ist $E \ge E_g$, kann ein Elektron die Lücke überspringen: Das Licht wird geschluckt. Ist $E < E_g$, geht es hindurch. Die **Grenzwellenlänge** ist

$$
\lambda_g = \frac{h c}{E_g}
$$

Silizium schluckt Licht bis etwa $1107\ \text{nm}$ und ist deshalb im Sichtbaren undurchsichtig. Diamant ($\lambda_g \approx 227\ \text{nm}$) lässt alles Sichtbare durch. Cadmiumsulfid ($\approx 512\ \text{nm}$) schluckt Violett und Blau und sieht gelb aus. Wie das Photon einzelne Elektronen freisetzt, zeigt der [Photoeffekt](../../atom-kern-und-quantenphysik/photoeffekt-gegenfeldmethode/).

In einer **Leuchtdiode** fallen Elektronen über die Lücke und senden Photonen aus. Die Lücke bestimmt die Farbe: etwa 1,95 eV rot, 2,66 eV blau. Silizium hat eine **indirekte** Bandlücke und ist deshalb keine gute Lichtquelle. Weiße LEDs bestehen meist aus einer blauen LED mit Leuchtstoff. Stimulierte Aussendung in Halbleitern führt zum [Laser](../../atom-kern-und-quantenphysik/laser-besetzungsinversion/). Die Bänder selbst sind eine Folge der Quantenmechanik, wie im [Potentialtopf](../../atom-kern-und-quantenphysik/potentialtopf/).

## Supraleitung

Manche Stoffe verlieren unterhalb einer **Sprungtemperatur** $T_c$ ihren Gleichstromwiderstand **vollständig**. Literaturwerte (Entwurf): Aluminium 1,18 K, Quecksilber 4,15 K, Blei 7,2 K, Niob 9,25 K, das Kuprat YBa₂Cu₃O₇ etwa 92 K. Kupfer wird nach heutigem Stand nicht supraleitend.

Ein Supraleiter drängt zudem ein Magnetfeld aus seinem Inneren (**Meißner-Ochsenfeld-Effekt**). Das folgt nicht aus $R = 0$ allein: Ein gedachter idealer Leiter, den man im Feld abkühlt, würde das Feld behalten. Ein Magnet kann über einem Supraleiter schweben. Stabil hält er vor allem bei **Supraleitern 2. Art**, die Feldlinien an Störstellen festhalten (Flussverankerung).

**Sicherheit:** Versuche mit flüssigem Stickstoff oder Helium führt nur die Lehrkraft durch, mit Schutzbrille und geeigneten Handschuhen und in belüfteten Räumen.

## Grenzen des Modells

Die Simulation zeigt Energien, keine Orte. Ein Band ist kein Ort im Kristall. Die Zahl der gezeichneten Punkte steigt logarithmisch mit der wirklichen Teilchenzahl. Echte Bänder hängen vom Wellenvektor ab, und Verunreinigungen ändern das Verhalten von Halbleitern stark.

## Ausprobieren

- [Ein Atom](?mode=bildung&na=1&d=1): Erhöhe die Zahl der Atome Schritt für Schritt.
- [40 Atome](?mode=bildung&na=40&d=1&z=1): Drücke „Abspielen“ und sieh zu, wie sich die Bänder bilden.
- [Zwei Elektronen je Atom](?mode=bildung&na=20&d=1.3&z=2): Verkleinere den Abstand, bis die Bänder überlappen.
- [Magnesium](?mode=stoffe&st=mg): Vergleiche mit Kupfer und Diamant.
- [Fermi-Stufe](?mode=besetzung&bm=metall&t=300&de=0.05): Stelle 0 K und 1000 K ein.
- [Silizium, warm](?mode=besetzung&bm=halb&sm=si&t=600): Wie viele Paare entstehen? Vergleiche mit Germanium.
- [Gitterbild](?mode=widerstand&wm=stoffe&t=550&gitter=1): Was ändert sich beim Kupfer, was beim Silizium?
- [Sonnencreme-Stoff](?mode=licht&lr=absorb&lm=zno&nm=300): Warum schluckt Zinkoxid UV und lässt sichtbares Licht durch?
- [Blaue LED](?mode=licht&lr=led&ld=blue): Welche Spannung braucht sie mindestens?
- [Schwebeversuch](?mode=supra&sv=schweben&sl=ybco&th2=77): Erwärme über 92 K.

## Aufgaben

**1. Zustände zählen.** Eine Kette besteht aus 20 Atomen. Wie viele Niveaus hat ein Band, wie viele Elektronen passen hinein? [Aufgabe laden](?mode=bildung&na=20&d=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

20 Niveaus, mit Spin $2 \cdot 20 = 40$ Elektronen.

</details>

**2. Drei Stoffe.** Ordne Kupfer, Silizium und Diamant ein und begründe mit dem Bänderschema. [Aufgabe laden](?mode=stoffe&st=si&_hide=1)

<details><summary>Lösung anzeigen</summary>

Kupfer: halb gefülltes Band, Metall. Silizium: volles Valenzband, kleine Lücke (1,12 eV), Halbleiter. Diamant: große Lücke (5,47 eV), Isolator.

</details>

**3. Fermi-Funktion.** Bei 300 K ist $kT = 0{,}0259$ eV. Wie wahrscheinlich ist ein Zustand $0{,}05$ eV über $E_F$ besetzt? [Aufgabe laden](?mode=besetzung&bm=metall&t=300&de=0.05&_hide=1)

<details><summary>Lösung anzeigen</summary>

$x = 0{,}05 / 0{,}0259 \approx 1{,}93$, also $f = 1/(e^{1{,}93} + 1) \approx 0{,}126$.

</details>

**4. Paare bei Hitze.** Um welchen Faktor wächst die Elektronendichte in Silizium von 300 K auf 600 K (Modell)? [Aufgabe laden](?mode=besetzung&bm=halb&sm=si&t=600&_hide=1)

<details><summary>Lösung anzeigen</summary>

$2^{1{,}5} \cdot e^{\frac{1{,}12}{2k} \left(\frac{1}{300} - \frac{1}{600}\right)}$. Mit $1{,}12 / (2 \cdot 8{,}617 \cdot 10^{-5}) \approx 6499$ K ist der Exponent $\approx 10{,}8$, also Faktor $\approx 2{,}8 \cdot 5{,}0 \cdot 10^{4} \approx 1{,}4 \cdot 10^{5}$.

</details>

**5. Draht und Fühler.** Ein Kupferdraht hat bei 300 K den Widerstand 10 Ω. Wie groß ist er bei 400 K? [Aufgabe laden](?mode=widerstand&wm=stoffe&t=400&_hide=1)

<details><summary>Lösung anzeigen</summary>

$R = 10\ \Omega \cdot (1 + 0{,}0039 \cdot 100) = 13{,}9\ \Omega$.

</details>

**6. Durchsichtig.** Ab welcher Wellenlänge lässt reines Siliziumcarbid ($E_g = 3{,}26$ eV) Licht durch? [Aufgabe laden](?mode=licht&lr=absorb&lm=sic&nm=500&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\lambda_g = 1240 / 3{,}26\ \text{nm} \approx 380\ \text{nm}$. Sichtbares Licht geht hindurch.

</details>

**7. Sprungtemperatur.** Ist Blei bei 5 K supraleitend? Und Aluminium? [Aufgabe laden](?mode=supra&sv=kurve&sl=pb&ts=5&_hide=1)

<details><summary>Lösung anzeigen</summary>

Blei: ja ($5\ \text{K} < 7{,}2\ \text{K}$), Widerstand null. Aluminium: nein ($T_c = 1{,}18$ K).

</details>

## Ideen für den Unterricht

- **Vorhersagen:** Vor dem Verschieben der Temperatur raten, ob Widerstand steigt oder sinkt. Dann die Messfühler-Ansicht zeigen.
- **Fehlvorstellungen ansprechen:** „Ein Isolator hat keine Elektronen“ (Bänderschema: volles Band). „Metalle leiten warm schlechter, weil Elektronen fehlen“ (Gitterbild: gleich viele Elektronen). „Ein Supraleiter hat nur sehr wenig Widerstand“ (genau null, dazu Meißner-Effekt).
- **Alltag:** Fieberthermometer, Fernbedienung, Kernspin-Tomograf und Sonnencreme lassen sich mit Ansichten der Simulation erklären.
- **Demonstration:** Die Leitfähigkeit eines Glühlampendrahts oder eines NTC beim Erwärmen messen und mit den Kurven vergleichen.
- **Vertiefung:** Aus zwei Widerstandswerten die Bandlücke berechnen (Üben, Stufe „Vertiefung“).
