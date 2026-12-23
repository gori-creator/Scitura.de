## Worum geht es?

Für gleichmäßig beschleunigte Bewegungen gibt es fertige Formeln wie $s = \tfrac{1}{2} a t^2$. Ändert sich die Kraft aber dauernd – beim Fallschirmspringer wächst der Luftwiderstand mit der Geschwindigkeit, bei der Feder ändert sich die Kraft mit dem Ort –, helfen diese Formeln nicht mehr.

Die **Methode der kleinen Schritte** teilt die Zeit in kurze Stücke $\Delta t$ und tut so, als sei die Beschleunigung in jedem Stück konstant. So entsteht Zeile für Zeile eine Näherung der Bewegung.

### Ein Zeitschritt

1. **Kraft** aus dem aktuellen Zustand bestimmen.
2. **Beschleunigung** $a = F : m$.
3. **Neuer Ort** $x_\text{neu} = x + v \cdot \Delta t$ (mit der alten Geschwindigkeit).
4. **Neue Geschwindigkeit** $v_\text{neu} = v + a \cdot \Delta t$.
5. Mit den neuen Werten von vorn beginnen.

Das ist das **Euler-Verfahren**. Eine Tabellenkalkulation macht daraus eine Zeile, ein Computerprogramm eine Schleife.

### Fall mit Luftwiderstand

Die Widerstandskraft ist in diesem Modell

$$F_L = \tfrac{1}{2}\, \rho \cdot c_w \cdot A \cdot v^2 = k \cdot v^2 .$$

Mit der Gewichtskraft $F_G = m g$ folgt

$$a = g - \frac{k}{m}\, v^2 .$$

Anfangs ist $v$ klein, also $a \approx g$. Wird $v$ größer, wird $a$ kleiner. Sobald $F_L = F_G$ gilt, ist $a = 0$. Der Körper fällt dann mit der **Grenzgeschwindigkeit**

$$v_G = \sqrt{\frac{2 m g}{\rho\, c_w A}} = \sqrt{\frac{m g}{k}} .$$

Für diesen Fall aus der Ruhe gibt es eine genaue Lösung, mit der man die Näherung prüfen kann:

$$v(t) = v_G \cdot \tanh\!\left(\frac{g\, t}{v_G}\right) .$$

### Modellannahmen

- Luftdichte $\rho = 1{,}2\,\tfrac{\text{kg}}{\text{m}^3}$, Ortsfaktor $g = 9{,}81\,\tfrac{\text{m}}{\text{s}^2}$.
- $c_w$ und $A$ sind gerundete Richtwerte. In Wirklichkeit hängen sie von Haltung, Geschwindigkeit, Oberfläche und Drehung ab.
- Beim Wurf fehlen Auftrieb durch Drall (Golf, Effet beim Fußball) und Wind. Ein echter Golfball fliegt deshalb weiter als im Modell.
- Die Abkühlkonstante des Tees ($0{,}2$ je Minute) ist eine Annahme.
- Die Werte in den Tabellen sind auf zwei Nachkommastellen gerundet, und mit diesen gerundeten Werten wird weitergerechnet. So kann jede Zeile von Hand nachgerechnet werden.

## Ausprobieren

- [Fall von Hand, Δt = 2 s](?mode=idee&im=fall&idt=2&ik=3): Rechne die nächste Zeile selbst, bevor du „Nächster Schritt“ drückst.
- [Derselbe Fall mit Δt = 0,2 s](?mode=idee&im=fall&idt=0.2&ik=50): Wie nah liegen die Punkte jetzt an der genauen Kurve?
- [Springer an der Grenzgeschwindigkeit](?mode=fall&fb=springer&ft=100): Beide Kraftpfeile sind gleich lang.
- [Doppelte Masse](?mode=fall&fb=ball&fz=1&ft=100) und [Fall ohne Luft](?mode=fall&fb=ball&fv=1&ft=60): Wann fällt der schwere Ball schneller?
- [Euler und die Schrittweite](?mode=fehler&em=euler&edt=1): Halbiere $\Delta t$ mehrmals und vergleiche die Fehler.
- [Rechner mit nur vier Ziffern](?mode=fehler&em=euler&edt=0.001&er=1): Kleinere Schritte sind hier schlechter.
- [Vier Verfahren an der Feder](?mode=verfahren&vm=alle&vdt=0.2&vn=3): Welches erfindet Energie?
- [Fußball unter verschiedenen Winkeln](?mode=wurf&wo=ball&wv=25&wa=45): Ist 45° wirklich am besten?
- [Tee kühlt ab](?mode=programm&pa=kuehl&pd=2&pz=30) und [Kondensator entlädt sich](?mode=programm&pa=kond&pd=2&pz=60): Dieselbe Idee, ganz ohne Bewegung.

Das Programm in der Ansicht „Programm“ ist echtes Python. Du kannst es abtippen und laufen lassen.

## Aufgaben

**1. Zwei Schritte von Hand.** Ein Springer (80 kg, $k = 0{,}3\,\tfrac{\text{kg}}{\text{m}}$) springt aus der Ruhe. Berechne mit $\Delta t = 2\,\text{s}$ die ersten zwei Euler-Schritte. [Aufgabe laden](?mode=idee&im=fall&idt=2&ik=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Start: $a = 9{,}81\,\tfrac{\text{m}}{\text{s}^2}$, $v = 0$, $x = 0$.
Schritt 1: $x = 0 + 0 \cdot 2 = 0$, $v = 0 + 9{,}81 \cdot 2 = 19{,}62\,\tfrac{\text{m}}{\text{s}}$.
Dann: $F = 784{,}8 - 0{,}3 \cdot 19{,}62^2 \approx 669{,}32\,\text{N}$, $a \approx 8{,}37\,\tfrac{\text{m}}{\text{s}^2}$.
Schritt 2: $x = 0 + 19{,}62 \cdot 2 = 39{,}24\,\text{m}$, $v = 19{,}62 + 8{,}37 \cdot 2 = 36{,}36\,\tfrac{\text{m}}{\text{s}}$.

</details>

**2. Grenzgeschwindigkeit.** Bestimme $v_G$ für den Springer mit $c_w = 1{,}0$ und $A = 0{,}5\,\text{m}^2$. Warum hängt sie nicht von $\Delta t$ ab? [Aufgabe laden](?mode=fall&fb=springer&ft=100&_hide=1)

<details><summary>Lösung anzeigen</summary>

$k = \tfrac{1}{2} \cdot 1{,}2 \cdot 1{,}0 \cdot 0{,}5 = 0{,}3\,\tfrac{\text{kg}}{\text{m}}$, $v_G = \sqrt{80 \cdot 9{,}81 : 0{,}3} \approx 51{,}1\,\tfrac{\text{m}}{\text{s}} \approx 184\,\tfrac{\text{km}}{\text{h}}$. Bei $v_G$ ist $a = 0$. Dann ändert sich in keinem Schritt mehr etwas, egal wie groß er ist.

</details>

**3. Fehler und Schrittweite.** Vergleiche beim Euler-Verfahren den Fehler von $v(5\,\text{s})$ für $\Delta t = 0{,}5\,\text{s}$ und $0{,}25\,\text{s}$. [Aufgabe laden](?mode=fehler&em=euler&edt=0.5&_hide=1)

<details><summary>Lösung anzeigen</summary>

Genau ist $v(5\,\text{s}) \approx 38{,}045\,\tfrac{\text{m}}{\text{s}}$. Der Fehler sinkt von etwa $0{,}91$ auf etwa $0{,}45\,\tfrac{\text{m}}{\text{s}}$: Er halbiert sich ungefähr. Die Zahl der Schritte verdoppelt sich von 10 auf 20. Euler hat die Fehlerordnung 1.

</details>

**4. Aufschaukeln.** Warum wird die Federschwingung beim Euler-Verfahren immer größer? [Aufgabe laden](?mode=verfahren&vm=euler&vdt=0.2&vn=3&_hide=1)

<details><summary>Lösung anzeigen</summary>

Der Ort wird mit der alten Geschwindigkeit weitergerechnet. Für die harmonische Schwingung folgt daraus: In jedem Schritt wird die Energie mit $1 + (\omega \Delta t)^2$ multipliziert, hier mit $1 + 0{,}4^2 = 1{,}16$. Rechnet man den Ort mit der neuen Geschwindigkeit (Euler-Cromer), bleibt die Energie beschränkt.

</details>

**5. Der beste Winkel.** Ein Fußball wird aus Bodenhöhe mit $25\,\tfrac{\text{m}}{\text{s}}$ geschossen. Schätze, welcher Winkel die größte Weite bringt, mit und ohne Luft. [Aufgabe laden](?mode=wurf&wo=ball&wv=25&wa=45&wh=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Ohne Luft ist es genau $45°$. Mit Luft ist im Modell etwa $41{,}5°$ besser, denn der flachere Ball ist kürzer unterwegs. Die Weite sinkt außerdem von etwa $64\,\text{m}$ auf etwa $40\,\text{m}$.

</details>

**6. Abkühlen.** Ein Tee mit $90\,°\text{C}$ steht in einem Raum mit $20\,°\text{C}$. Die Änderungsrate ist $-0{,}2 \cdot (T - 20)$ je Minute. Was liefert ein einziger Schritt mit $\Delta t = 5\,\text{min}$? [Aufgabe laden](?mode=programm&pa=kuehl&pd=3&pz=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$r = -0{,}2 \cdot 70 = -14$ (in °C je Minute), also $T = 90 - 14 \cdot 5 = 20\,°\text{C}$. Der Tee wäre nach einem Schritt schon auf Zimmertemperatur. Genau sind es $20 + 70 \cdot e^{-1} \approx 45{,}75\,°\text{C}$. Der Schritt ist viel zu groß.

</details>

## Ideen für den Unterricht

- **Tabellenkalkulation:** Die Spalten $t$, $v$, $a$ selbst aufbauen und die Zeilen mit der Simulation vergleichen. Die Formeln stehen in der Ansicht „Programm“.
- **Messen und Modellieren:** Gestapelte Kaffeefilter fallen lassen, filmen und $k$ so anpassen, dass Modell und Messung passen.
- **Partnerarbeit:** Eine Person rechnet mit $\Delta t = 2\,\text{s}$, die andere mit $\Delta t = 1\,\text{s}$. Wer liegt näher an der genauen Kurve, und wie viel Arbeit war es?
- **Diskussion:** Wo begegnet uns die Methode? Wettervorhersage, Spiele, Flugbahnen von Satelliten, Crashsimulationen.

## Für Lehrkräfte: typische Fehlvorstellungen

- „Kleinere Schritte sind immer besser und kosten nichts.“ Sie kosten Rechenzeit, und mit begrenzter Stellenzahl wachsen die Rundungsfehler.
- „Schwere Körper fallen immer schneller.“ Nur mit Luft, und auch dann wächst die Grenzgeschwindigkeit nur mit der Wurzel der Masse.
- „Bei der Grenzgeschwindigkeit wirkt keine Kraft mehr.“ Es wirken zwei gleich große Kräfte.
- „Das Ergebnis des Computers ist exakt.“ Es ist eine Näherung eines Modells.
- „45° ist immer der beste Wurfwinkel.“ Das gilt nur ohne Luft und bei gleicher Start- und Landehöhe.

## Weiterführend

- [Freier Fall](../freier-fall/) ohne und mit Vakuumröhre
- [Schiefer Wurf](../schiefer-wurf/) ohne Luftwiderstand mit Zielübungen
- [Federpendel](../../schwingungen-und-wellen/federpendel/) mit Periodendauer und Energie
- [Richtungsfeld](../../../mathematik/analysis/richtungsfeld-differenzialgleichungen/): dieselbe Schrittidee bei Differenzialgleichungen
- [Tabellenkalkulation](../../../informatik/datenbanken/tabellenkalkulation-formeln-zellbezuege/): Formeln und Zellbezüge
