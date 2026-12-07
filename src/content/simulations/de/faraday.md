---
description: Faraday-Gesetze interaktiv – Kupfer-Coulometer mit Waage und Stoppuhr, Faraday-Konstante messen, Masse und Gasvolumen aus der Ladung, Zellen in Reihe, Galvanik und Energiebedarf von Aluminium und Wasserstoff.
---

## Worum geht es?

Bei einer Elektrolyse entsteht umso mehr Stoff, je mehr Ladung durch die Zelle fließt. Michael Faraday hat diesen Zusammenhang um 1833 genau gemessen. Heute rechnet man damit aus, wie lange eine Galvanikanlage für eine Nickelschicht braucht, wie viel Strom eine Aluminiumhütte verbraucht oder wie viel Wasserstoff ein Elektrolyseur liefert.

Die **Ladung** ist das Produkt aus Stromstärke und Zeit:

$$
Q = I \cdot t \qquad (1\,\text{C} = 1\,\text{A} \cdot 1\,\text{s})
$$

Jedes Elektron trägt die Elementarladung $e = 1{,}602 \cdot 10^{-19}\,\text{C}$. Ein Mol Elektronen trägt deshalb die **Faraday-Konstante**

$$
F = N_A \cdot e = 6{,}022 \cdot 10^{23}\,\text{mol}^{-1} \cdot 1{,}602 \cdot 10^{-19}\,\text{C} \approx 96\,485\,\tfrac{\text{C}}{\text{mol}}
$$

Damit wird aus der Ladung eine Stoffmenge Elektronen: $n(\text{e}^-) = Q / F$.

### Erstes Faraday-Gesetz

An der Kathode eines Kupfer-Coulometers läuft $\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$ ab. Für jedes Kupferatom braucht man **zwei** Elektronen. Allgemein nennt man die Zahl der Elektronen je Formeleinheit $z$ (Ladungszahl):

$$
n = \frac{Q}{z \cdot F} = \frac{I \cdot t}{z \cdot F}, \qquad m = n \cdot M, \qquad V = n \cdot V_m
$$

Die abgeschiedene Stoffmenge (und damit Masse oder Gasvolumen) ist **proportional zur Ladung**. Es kommt nur auf das Produkt $I \cdot t$ an: Doppelte Stromstärke bei halber Zeit gibt dieselbe Masse.

**Beispiel:** $0{,}50\,\text{A}$ fließen $20\,\text{min}$ lang durch Kupfersulfatlösung.

- $Q = 0{,}50\,\text{A} \cdot 1200\,\text{s} = 600\,\text{C}$
- $n(\text{e}^-) = 600\,\text{C} / 96\,485\,\tfrac{\text{C}}{\text{mol}} = 6{,}22\,\text{mmol}$
- $n(\text{Cu}) = 6{,}22\,\text{mmol} / 2 = 3{,}11\,\text{mmol}$
- $m(\text{Cu}) = 3{,}11\,\text{mmol} \cdot 63{,}55\,\tfrac{\text{g}}{\text{mol}} = 0{,}198\,\text{g}$

Das ist wenig, aber mit einer Waage, die Milligramm anzeigt, gut messbar.

### Die Faraday-Konstante messen

Im **Kupfer-Coulometer** tauchen zwei Kupferbleche in Kupfersulfatlösung. Man wiegt die Kathode vorher, lässt einen bekannten Strom eine gestoppte Zeit lang fließen, spült die Kathode ab, trocknet sie und wiegt wieder. Aus der Massenzunahme $\Delta m$ folgt

$$
F = \frac{Q}{n(\text{e}^-)} = \frac{I \cdot t \cdot M}{z \cdot \Delta m}
$$

Weil $F = N_A \cdot e$ gilt, liefert dieselbe Messung auch die **Avogadro-Konstante**: $N_A = F / e$. Mit einem Becherglas, einem Netzgerät und einer Waage lässt sich so die Größenordnung von $6 \cdot 10^{23}$ bestimmen.

### Gascoulometer

Bei der Wasserelektrolyse entsteht an der Kathode Wasserstoff, an der Anode Sauerstoff:

- Kathode: $2\,\text{H}^+ + 2\,\text{e}^- \rightarrow \text{H}_2$ (in neutraler Lösung: $2\,\text{H}_2\text{O} + 2\,\text{e}^- \rightarrow \text{H}_2 + 2\,\text{OH}^-$)
- Anode: $2\,\text{H}_2\text{O} \rightarrow \text{O}_2 + 4\,\text{H}^+ + 4\,\text{e}^-$

Für ein Molekül Wasserstoff braucht man zwei Elektronen, für ein Molekül Sauerstoff vier. Deshalb entsteht bei gleicher Ladung doppelt so viel Wasserstoff wie Sauerstoff. Das Volumen folgt aus dem molaren Volumen, bei 20 °C und 1013 hPa etwa $V_m = 24{,}1\,\text{L/mol}$: Aus 600 C werden 74,8 mL Wasserstoff und 37,4 mL Sauerstoff.

### Vertieft: Zweites Faraday-Gesetz

Schaltet man mehrere Elektrolysezellen **in Reihe**, fließt durch alle dieselbe Ladung. Die abgeschiedenen Stoffmengen verhalten sich dann wie $1/z$:

| 1000 C | Silber (z = 1) | Kupfer (z = 2) | Nickel (z = 2) | Gold (z = 3) |
| --- | --- | --- | --- | --- |
| Stoffmenge n | 10,36 mmol | 5,18 mmol | 5,18 mmol | 3,45 mmol |
| Masse m | 1,118 g | 0,329 g | 0,304 g | 0,681 g |
| n · z | 10,36 mmol | 10,36 mmol | 10,36 mmol | 10,36 mmol |

Das Produkt $n \cdot z$ ist überall gleich, denn es ist die Stoffmenge der Elektronen. Die Massen verhalten sich wie $M/z$ (die „Äquivalentmasse“). Gold liefert mehr Masse als Kupfer, obwohl es drei Elektronen je Atom braucht, weil ein Goldatom gut dreimal so schwer ist.

### Vertieft: Stromausbeute

Nicht immer fließt die ganze Ladung in das gewünschte Produkt. Beim Vernickeln und Verzinken entsteht an der Kathode nebenbei etwas Wasserstoff. Die **Stromausbeute** $\eta$ ist der Anteil der Ladung, der das gewünschte Produkt bildet:

$$
\eta = \frac{m_\text{gemessen}}{m_\text{berechnet}}, \qquad m = \eta \cdot \frac{I \cdot t \cdot M}{z \cdot F}
$$

### Vertieft: Galvanik

Für eine Schicht der Dicke $d$ auf der Fläche $A$ braucht man die Masse $m = \rho \cdot A \cdot d$. Beispiel Nickel ($\rho = 8{,}91\,\text{g/cm}^3$), 10 µm auf 50 cm²: $m = 8{,}91\,\tfrac{\text{g}}{\text{cm}^3} \cdot 50\,\text{cm}^2 \cdot 0{,}0010\,\text{cm} = 0{,}445\,\text{g}$. Bei 1 A und 95 % Stromausbeute dauert das

$$
t = \frac{m \cdot z \cdot F}{M \cdot \eta \cdot I} = \frac{0{,}445\,\text{g} \cdot 2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}}}{58{,}69\,\tfrac{\text{g}}{\text{mol}} \cdot 0{,}95 \cdot 1\,\text{A}} \approx 1540\,\text{s} \approx 26\,\text{min}
$$

### Vertieft: Energiebedarf

Die elektrische Energie ist $W = U \cdot Q$. Je Kilogramm Produkt gilt

$$
\frac{W}{m} = \frac{U \cdot z \cdot F}{M \cdot \eta}
$$

Für Aluminium (z = 3, Zellspannung etwa 4,2 V, Stromausbeute etwa 92 %) ergibt das rund **13,6 kWh je Kilogramm**. Deshalb stehen Aluminiumhütten dort, wo Strom günstig ist, und deshalb spart Recycling so viel: Umschmelzen braucht nur einen kleinen Bruchteil davon. Wasserstoff aus Wasserelektrolyse (1,9 V) braucht etwa 50 kWh/kg; im Brennwert stecken davon 39,4 kWh, also knapp 80 %. Nur ein Teil der Zellspannung ist für die Reaktion selbst nötig (bei Wasser 1,23 V). Der Rest wird zu Wärme: Überspannung an den Elektroden und Widerstand des Elektrolyten.

## Bedienung

- **Ansicht:** Coulometer, Erstes Gesetz, Zweites Gesetz, Rechnen und Technik. Zweites Gesetz und Technik sind für das erhöhte Niveau gedacht.
- **Coulometer:** Stromstärke und Zeit einstellen, **Abspielen** (der Strom fließt im Zeitraffer, die Stoppuhr läuft) und danach **Kathode wiegen**. Der Messwert landet in der Tabelle; ab zwei Versuchen erscheint der Mittelwert von F. Abspielen startet den nächsten Versuch mit der gewogenen Kathode. Die Lupe zeigt, wie jedes Cu²⁺-Ion zwei Elektronen aufnimmt.
- **Messabweichungen:** Die Stromstärke schwankt um bis zu 1 %, beim Abspülen und Trocknen gehen bis zu 1,5 mg verloren oder es bleibt Wasser hängen, die Waage rundet auf Milligramm. Ausgeschaltet stimmt die Rechnung bis auf die Rundung.
- **Erstes Gesetz:** **Messwert eintragen** oder gleich eine **Messreihe aufnehmen**; die Ausgleichsgerade geht durch den Ursprung. Umschaltbar zwischen Kupfer (Masse) und Gascoulometer (Volumen von Wasserstoff und Sauerstoff).
- **Zweites Gesetz:** Zellen in Reihe auswählen; mit **Erst vorhersagen** tippst du zuerst an, in welcher Zelle die größte Masse entsteht.
- **Rechnen:** Gesucht ist Masse bzw. Volumen, Zeit oder Stromstärke. Die Rechenkette oben zeigt den Weg, das Feld darunter die Rechnung mit Einheiten. Im vertieften Niveau kommen Stromausbeute und Galvanik dazu.
- **Technik:** Verfahren antippen oder auswählen; Zellspannung und Stromausbeute lassen sich verändern.
- **Zahlenwerte** blendet Ergebnisse aus, damit man erst selbst rechnet.

## Modellgrenzen

- Die Stromstärke ist konstant (Netzgerät mit Strombegrenzung). Die Spannung bestimmt nur, ob und wie viel Strom fließt, nicht die Menge je Coulomb.
- Gase werden als ideale Gase bei 20 °C und 1013 hPa gerechnet. Wasserdampf über der Lösung und gelöstes Gas sind vernachlässigt; im Realversuch ist besonders das Sauerstoffvolumen anfangs etwas kleiner.
- Die Messabweichungen im Coulometer sind ein einfaches Modell, keine vollständige Fehlerrechnung.
- Zellspannungen, Stromausbeuten und Mindestspannungen der Technik sind **Richtwerte** (typische Bereiche), keine Werte einzelner Anlagen. Bei der Kupferraffination ist die Mindestspannung null, weil an Anode und Kathode dieselbe Reaktion in Gegenrichtung abläuft.
- Die Abscheidung von Aluminium ist eine Schmelzflusselektrolyse bei etwa 960 °C; das Bild der Simulation zeigt nur die Rechnung, nicht die Anlage.

## Aufgaben

### Aufgabe 1: Ladung und Elektronen

Ein Strom von 0,50 A fließt 20 Minuten lang durch ein Kupfer-Coulometer. Berechne die Ladung und die Stoffmenge der Elektronen. Wie viele Elektronen sind das? [Aufgabe laden](?mode=coulometer&I=0.5&tz=20&err=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$Q = I \cdot t = 0{,}50\,\text{A} \cdot 1200\,\text{s} = 600\,\text{C}$. $n(\text{e}^-) = Q/F = 600\,\text{C} / 96\,485\,\tfrac{\text{C}}{\text{mol}} = 6{,}22\,\text{mmol}$. Das sind $N = n \cdot N_A = 3{,}75 \cdot 10^{21}$ Elektronen (oder $Q/e$). [In der Simulation zeigen](?mode=coulometer&I=0.5&tz=20&err=0)

</details>

### Aufgabe 2: Kupfer aus 600 C

Welche Masse Kupfer scheiden 600 C ab? Schreibe die Teilgleichung an der Kathode dazu. [Aufgabe laden](?mode=rechnen&unk=amount&prod=cu&Ic=0.5&tc=20&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$, also $z = 2$. $n(\text{Cu}) = 600\,\text{C} / (2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}}) = 3{,}11\,\text{mmol}$, $m = 3{,}11\,\text{mmol} \cdot 63{,}55\,\tfrac{\text{g}}{\text{mol}} = 0{,}198\,\text{g}$. [In der Simulation zeigen](?mode=rechnen&unk=amount&prod=cu&Ic=0.5&tc=20)

</details>

### Aufgabe 3: Doppelter Strom, halbe Zeit

Statt 0,5 A für 20 min fließen 1,0 A für 10 min. Was ändert sich an der abgeschiedenen Masse? Begründe und prüfe in der Messreihe. [Aufgabe laden](?mode=coulometer&I=1&tz=10&err=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nichts: $Q = 1{,}0\,\text{A} \cdot 600\,\text{s} = 600\,\text{C}$ wie vorher. Die Masse hängt nur von der Ladung ab, nicht davon, wie schnell sie fließt. In der Messreihe des ersten Gesetzes liegen beide Punkte bei 600 C übereinander. [In der Simulation zeigen](?mode=gesetz1&g1=cu&I=1&tz=10)

</details>

### Aufgabe 4: Gascoulometer

Berechne das Volumen von Wasserstoff und Sauerstoff (20 °C, 1013 hPa) aus 600 C. Warum entsteht nur halb so viel Sauerstoff? [Aufgabe laden](?mode=gesetz1&g1=gas&I=0.5&tz=20&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$n(\text{H}_2) = 600\,\text{C} / (2F) = 3{,}11\,\text{mmol}$, $V = 3{,}11\,\text{mmol} \cdot 24{,}06\,\tfrac{\text{L}}{\text{mol}} = 74{,}8\,\text{mL}$. Sauerstoff braucht vier Elektronen je Molekül: $n(\text{O}_2) = 600\,\text{C} / (4F) = 1{,}55\,\text{mmol}$, $V = 37{,}4\,\text{mL}$. Gleiche Ladung, aber doppelt so viele Elektronen je Molekül, also halb so viele Moleküle. [In der Simulation zeigen](?mode=gesetz1&g1=gas&I=0.5&tz=20)

</details>

### Aufgabe 5: Wie lange für 1 g Kupfer?

Wie lange muss ein Strom von 2,0 A fließen, damit 1,00 g Kupfer abgeschieden wird? [Aufgabe laden](?mode=rechnen&unk=time&prod=cu&m=1&Ic=2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$n(\text{Cu}) = 1{,}00\,\text{g} / 63{,}55\,\tfrac{\text{g}}{\text{mol}} = 15{,}7\,\text{mmol}$, $Q = n \cdot z \cdot F = 15{,}7\,\text{mmol} \cdot 2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}} = 3037\,\text{C}$, $t = Q/I = 1518\,\text{s} \approx 25\,\text{min}$. [In der Simulation zeigen](?mode=rechnen&unk=time&prod=cu&m=1&Ic=2)

</details>

### Aufgabe 6: Faraday-Konstante aus einer Messung

Bei 0,50 A und 20 min nimmt die Kathode um 0,197 g zu. Berechne daraus F und die Abweichung vom Tabellenwert. Führe danach eigene Versuche im Coulometer durch. [Aufgabe laden](?mode=coulometer&I=0.5&tz=20&err=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$Q = 600\,\text{C}$, $n(\text{Cu}) = 0{,}197\,\text{g} / 63{,}55\,\tfrac{\text{g}}{\text{mol}} = 3{,}10\,\text{mmol}$, $n(\text{e}^-) = 6{,}20\,\text{mmol}$. $F = 600\,\text{C} / 6{,}20\,\text{mmol} \approx 96\,770\,\tfrac{\text{C}}{\text{mol}}$, etwa 0,3 % über dem Tabellenwert. Ein Milligramm mehr oder weniger ändert F schon um rund 0,5 %; deshalb lohnen sich mehrere Versuche und ein Mittelwert. [In der Simulation zeigen](?mode=coulometer&I=0.5&tz=20&err=1)

</details>

### Aufgabe 7: Avogadro-Konstante (erhöhtes Niveau)

Bestimme aus dem Ergebnis von Aufgabe 6 die Avogadro-Konstante. Welche Größe muss man dafür zusätzlich kennen? [Aufgabe laden](?mode=coulometer&lvl=adv&I=0.5&tz=20&err=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$F = N_A \cdot e$, also $N_A = F / e = 96\,770\,\tfrac{\text{C}}{\text{mol}} / (1{,}602 \cdot 10^{-19}\,\text{C}) = 6{,}04 \cdot 10^{23}\,\text{mol}^{-1}$. Man braucht die Elementarladung $e$, die aus einem anderen Versuch stammt (Millikan). [In der Simulation zeigen](?mode=coulometer&lvl=adv&I=0.5&tz=20&err=1)

</details>

### Aufgabe 8: Zellen in Reihe (erhöhtes Niveau)

Drei Zellen mit Silbernitrat-, Kupfersulfat- und Gold(III)-Lösung sind in Reihe geschaltet; es fließen 1000 C. Berechne die abgeschiedenen Massen und formuliere das zweite Faraday-Gesetz. Sage vorher voraus, wo die größte Masse entsteht. [Aufgabe laden](?mode=gesetz2&lvl=adv&set=agcuau&Qs=1000&ask=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$n(\text{e}^-) = 1000\,\text{C} / F = 10{,}36\,\text{mmol}$. Silber: $n = 10{,}36\,\text{mmol}$, $m = 1{,}118\,\text{g}$. Kupfer: $n = 5{,}18\,\text{mmol}$, $m = 0{,}329\,\text{g}$. Gold: $n = 3{,}45\,\text{mmol}$, $m = 0{,}681\,\text{g}$. Dieselbe Ladung scheidet Stoffmengen im Verhältnis $1/z$ ab, die Massen verhalten sich wie $M/z$; $n \cdot z$ ist in allen Zellen gleich. [In der Simulation zeigen](?mode=gesetz2&lvl=adv&set=agcuau&Qs=1000)

</details>

### Aufgabe 9: Vernickeln (erhöhtes Niveau)

Ein Werkstück mit 50 cm² Oberfläche soll eine 10 µm dicke Nickelschicht erhalten ($\rho = 8{,}91\,\text{g/cm}^3$). Wie lange dauert das bei 1,0 A und 95 % Stromausbeute? [Aufgabe laden](?mode=rechnen&lvl=adv&prod=ni&gal=1&A=50&d=10&Ic=1&eta=95&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$m = \rho \cdot A \cdot d = 8{,}91\,\tfrac{\text{g}}{\text{cm}^3} \cdot 50\,\text{cm}^2 \cdot 10^{-3}\,\text{cm} = 0{,}445\,\text{g}$. $Q = m \cdot z \cdot F / (M \cdot \eta) = 0{,}445 \cdot 2 \cdot 96\,485 / (58{,}69 \cdot 0{,}95)\,\text{C} = 1541\,\text{C}$, $t = 1541\,\text{s} \approx 26\,\text{min}$. [In der Simulation zeigen](?mode=rechnen&lvl=adv&prod=ni&gal=1&A=50&d=10&Ic=1&eta=95)

</details>

### Aufgabe 10: Stromausbeute beim Verzinken (erhöhtes Niveau)

Bei der Elektrolyse von Zinksulfatlösung fließen 2,0 A für 30 min. Gewogen werden 1,10 g Zink. Berechne die Stromausbeute und erkläre, wohin der Rest der Ladung geht. [Aufgabe laden](?mode=rechnen&lvl=adv&unk=amount&prod=zn&Ic=2&tc=30&eta=100&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$Q = 3600\,\text{C}$, berechnet $m = 3600\,\text{C} \cdot 65{,}38\,\tfrac{\text{g}}{\text{mol}} / (2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}}) = 1{,}22\,\text{g}$. $\eta = 1{,}10\,\text{g} / 1{,}22\,\text{g} \approx 90\,\%$. Der Rest der Ladung bildet an der Kathode Wasserstoff ($2\,\text{H}^+ + 2\,\text{e}^- \rightarrow \text{H}_2$). Mit $\eta = 90\,\%$ zeigt die Simulation 1,10 g. [In der Simulation zeigen](?mode=rechnen&lvl=adv&unk=amount&prod=zn&Ic=2&tc=30&eta=90)

</details>

### Aufgabe 11: Energie für Aluminium (erhöhtes Niveau)

Eine Aluminiumzelle arbeitet bei 4,2 V mit 92 % Stromausbeute. Wie viel elektrische Energie braucht ein Kilogramm Aluminium? Vergleiche mit dem Recycling. [Aufgabe laden](?mode=technik&lvl=adv&proc=al&U=4.2&eta=92&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$Q = (1000\,\text{g} / 26{,}98\,\tfrac{\text{g}}{\text{mol}}) \cdot 3 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}} / 0{,}92 = 1{,}17 \cdot 10^7\,\text{C}$ (etwa 3240 Ah). $W = U \cdot Q = 4{,}2\,\text{V} \cdot 1{,}17 \cdot 10^7\,\text{C} = 4{,}9 \cdot 10^7\,\text{J} \approx 13{,}6\,\text{kWh}$. Umschmelzen von Altaluminium braucht nur einen kleinen Bruchteil davon (die Simulation nennt etwa 5 % als Richtwert). [In der Simulation zeigen](?mode=technik&lvl=adv&proc=al&U=4.2&eta=92)

</details>

### Aufgabe 12: Wasserstoff aus Strom (erhöhtes Niveau)

Ein Elektrolyseur arbeitet bei 1,9 V Zellspannung (Stromausbeute 100 %). Berechne die Energie je Kilogramm Wasserstoff und den Wirkungsgrad bezogen auf den Brennwert (39,4 kWh/kg). Warum reichen 1,23 V nicht? [Aufgabe laden](?mode=technik&lvl=adv&proc=h2&U=1.9&eta=100&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$W/m = U \cdot z \cdot F / M = 1{,}9\,\text{V} \cdot 2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}} / 2{,}016\,\tfrac{\text{g}}{\text{mol}} = 182\,\tfrac{\text{kJ}}{\text{g}} \approx 50{,}5\,\tfrac{\text{kWh}}{\text{kg}}$. Wirkungsgrad $39{,}4 / 50{,}5 \approx 78\,\%$. 1,23 V ist die Mindestspannung aus den Standardpotenzialen. Damit ein nennenswerter Strom fließt, braucht man zusätzlich Überspannung an beiden Elektroden und Spannung für den Widerstand des Elektrolyten; dieser Anteil wird zu Wärme. [In der Simulation zeigen](?mode=technik&lvl=adv&proc=h2&U=1.9&eta=100)

</details>

## Lehrplanbezug

Die Faraday-Gesetze gehören in vielen Ländern zum Thema Elektrochemie der Oberstufe, meist im Anschluss an die Elektrolyse und oft auf erhöhtem Niveau. Je nach Lehrplan gehören dazu:

- Zusammenhang von Ladung, Stromstärke und Zeit; Faraday-Konstante als Ladung eines Mols Elektronen
- Berechnung von Masse und Gasvolumen der Produkte einer Elektrolyse
- quantitative Elektrolyse im Schülerversuch (Kupfer-Coulometer oder Wasserzerlegung)
- auf erhöhtem Niveau: zweites Faraday-Gesetz, Stromausbeute, Galvanik, Energiebedarf großtechnischer Verfahren und Wasserstoff als Energiespeicher

## Ideen für den Unterricht

- **Realversuch und Simulation zusammen:** Das Kupfer-Coulometer lässt sich gut als Schülerversuch durchführen (Kupferbleche, Kupfersulfatlösung mit etwas Schwefelsäure, 0,3 bis 0,5 A, 20 bis 30 min). Die Simulation bereitet die Auswertung vor und zeigt, wie stark ein Milligramm das Ergebnis verschiebt.
- **Sicherheit:** Schutzbrille. Kupfersulfat ist gesundheitsschädlich und umweltgefährlich, Silbernitrat ätzend und umweltgefährlich, Schwefelsäure ätzend. Knallgas nur in kleinen Mengen. Netzgerät mit Strombegrenzung, Kleinspannung. Gefährdungsbeurteilung nach den aktuellen Vorgaben der Schule.
- **Messwerte sammeln:** Jede Gruppe misst mit anderer Stromstärke und Zeit; die Werte kommen gemeinsam in das Diagramm des ersten Gesetzes. Alle Punkte liegen auf einer Geraden durch den Ursprung.
- **Vorhersage nutzen:** Im zweiten Gesetz mit „Erst vorhersagen“ entscheiden lassen, ob Silber, Kupfer oder Gold die größte Masse liefert.
- **Typische Fehlvorstellungen:**
  - „Mehr Strom heißt mehr Stoff – egal wie lange.“ – Es zählt die Ladung $I \cdot t$.
  - „Eine höhere Spannung scheidet mehr ab.“ – Die Spannung ändert nur die Stromstärke; bei gleicher Ladung bleibt die Masse gleich.
  - „Gleiche Ladung scheidet gleiche Massen ab.“ – Die Massen verhalten sich wie $M/z$.
  - „Ein Mol Elektronen scheidet ein Mol Metall ab.“ – Nur bei $z = 1$, zum Beispiel Silber.
  - „Bei der Wasserzerlegung entsteht gleich viel Wasserstoff wie Sauerstoff.“ – Das Verhältnis ist 2 : 1.
  - „Die ganze Ladung geht in das Produkt.“ – Nebenreaktionen senken die Stromausbeute.
  - „F ist eine willkürliche Zahl.“ – $F = N_A \cdot e$; aus der eigenen Messung folgt $N_A$.
- **Weiterführend:** Akkus laden (Ladung in Ah), Brennstoffzelle als Umkehrung der Wasserelektrolyse, Energiebilanz von Wasserstoff als Speicher.
