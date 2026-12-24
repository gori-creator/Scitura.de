## Worum geht es?

Die Straßenlaterne geht bei Dunkelheit an, die Heizung regelt die Zimmertemperatur, das Auto piept beim Rückwärtsfahren. Dahinter stecken **Sensoren**: Bauteile, die eine physikalische Größe (Temperatur, Helligkeit, Abstand, Kraft, Drehung) in ein **elektrisches Signal** umwandeln.

Eine Messkette hat immer dieselben Stationen:

1. **Größe** in der Umgebung, zum Beispiel die Temperatur.
2. **Sensor**, der sie umwandelt.
3. **Signal**, etwa eine Spannung oder eine Folge von Impulsen.
4. **Auswertung**, die vergleicht oder rechnet.
5. **Reaktion** durch einen **Aktor**: Lampe, Motor, Heizung, Anzeige.

Der Sensor entscheidet nichts. Er liefert nur das Signal. Das versteht man auch ohne Formeln, und in der Ansicht „Was ist ein Sensor?“ kannst du sieben Geräte vergleichen.

## Sensoren, deren Widerstand sich ändert

| Bauteil | Abhängig von | Verhalten |
| --- | --- | --- |
| Heißleiter (NTC) | Temperatur | wärmer → Widerstand sinkt stark |
| Platinfühler PT100 | Temperatur | wärmer → Widerstand steigt fast gleichmäßig |
| Fotowiderstand (LDR) | Helligkeit | heller → Widerstand sinkt |

Ein **Kaltleiter** (PTC) aus Keramik ist wieder etwas anderes als der Platinfühler: Sein Widerstand steigt ab einer bestimmten Temperatur sprunghaft. Er wird als Selbstschutz gegen Überlastung eingesetzt.

### Heißleiter

Für die Simulation gilt die Näherungsformel

$$ R(\vartheta) = R_{25} \cdot e^{\,B \left( \frac{1}{T} - \frac{1}{T_{25}} \right)} $$

Darin ist $T$ die Temperatur in Kelvin ($T = \vartheta + 273{,}15$). Die Werte $R_{25} = 10\,\text{k}\Omega$ und $B = 3950\,\text{K}$ sind **Beispielwerte**; jedes Bauteil hat eigene Werte im Datenblatt. Die Kennlinie ist stark gekrümmt: Bei 0 °C sind es 33,62 kΩ, bei 25 °C 10,00 kΩ, bei 50 °C 3,59 kΩ, bei 100 °C nur noch 0,70 kΩ.

### Platinfühler PT100

Er hat bei 0 °C genau 100 Ω. Nach der Norm DIN EN IEC 60751 steigt der Widerstand bei 100 °C auf 138,51 Ω, also im Mittel um etwa 0,385 Ω je Grad. Die Änderung ist viel kleiner als beim Heißleiter, dafür fast linear und sehr gut wiederholbar.

### Fotowiderstand

Die Kennlinie wird doppelt-logarithmisch gezeichnet, weil sowohl Helligkeit als auch Widerstand viele Größenordnungen umfassen. In der Simulation gilt näherungsweise $R = 10\,\text{k}\Omega \cdot (E / 10\,\text{lx})^{-0{,}7}$. Das sind **Richtwerte mit großer Streuung**; echte Fotowiderstände weichen deutlich ab und reagieren träge.

Fließt Strom durch einen Sensor, erwärmt er sich selbst ein wenig. Bei kleinen Strömen ist das hier vernachlässigt.

## Der Spannungsteiler

Einen Widerstand kann man nicht direkt ablesen. Man schaltet den Sensor mit einem **Festwiderstand in Reihe** an eine Spannung. Für die unbelastete Schaltung gilt

$$ U_2 = U \cdot \frac{R_2}{R_1 + R_2}, \qquad U_1 + U_2 = U $$

Der größere Widerstand bekommt den größeren Anteil. Liegt der Heißleiter oben ($R_1$), steigt die Spannung unten mit der Temperatur. Vertauscht man die beiden Widerstände, fällt sie.

**Belastet:** Hängt parallel zu $R_2$ eine Last $R_L$, ersetzt man $R_2$ durch

$$ R_2' = \frac{R_2 \cdot R_L}{R_2 + R_L} $$

Die Ausgangsspannung sinkt. Ein gutes Messgerät hat etwa 10 MΩ und verändert fast nichts, eine Last mit 1 kΩ sehr wohl. Ausführlich zu Reihen- und Parallelschaltung: [Reihen- und Parallelschaltung](../reihen-und-parallelschaltung/) und [Ohmsches Gesetz](../ohmsches-gesetz/).

## Schalten mit Schwelle und Hysterese

Ein Schalter soll zum Beispiel die Lampe einschalten, wenn die Spannung unter eine Schwelle fällt. Schwankt das Signal ein wenig, etwa durch Störungen, überschreitet es die Schwelle immer wieder, und der Ausgang **flattert**.

Abhilfe schaffen **zwei Schwellen**: Die Lampe geht an, wenn die Spannung unter die untere Schwelle fällt, und erst wieder aus, wenn sie über die obere steigt. Der Abstand heißt **Hysterese**. Zwischen den Schwellen bleibt der alte Zustand. In der Simulation wird der Verlauf der Messgröße fest vorgegeben; dass eine Heizung die Zimmertemperatur selbst verändert, ist nicht modelliert.

## Weitere Sensoren

**Ultraschall** misst Abstände mit der Laufzeit $t$ eines Tonimpulses. Er läuft hin und zurück, deshalb gilt

$$ d = \frac{c \cdot t}{2} $$

Die Schallgeschwindigkeit hängt von der Lufttemperatur ab, in trockener Luft ungefähr $c = 331{,}3\,\text{m/s} \cdot \sqrt{1 + \vartheta/273{,}15\,°\text{C}}$. Bei 20 °C sind das 343,2 m/s, bei −20 °C nur 318,9 m/s. Rechnet ein Gerät mit 20 °C, obwohl es −20 °C sind, zeigt es bei 3 m etwa 0,23 m zu viel an.

**Dehnungsmessstreifen** sind dünne Leiterbahnen auf Folie. Werden sie gedehnt, wird der Draht länger und dünner, sein Widerstand steigt: $\Delta R = k \cdot \varepsilon \cdot R$ mit $k \approx 2$ bei Metallfolien. Bei 120 Ω und $\varepsilon = 1000\,\mu\text{m/m}$ sind das nur 0,240 Ω. Darum nutzt man eine Brückenschaltung und einen Verstärker. So arbeiten viele Waagen.

**Reedkontakt und Hall-Sensor** reagieren auf einen Magneten. Am Fahrrad kommt der Magnet an der Speiche bei jeder Umdrehung einmal vorbei. Aus Radumfang $u$ und Zeit $T$ zwischen zwei Impulsen folgt $v = u/T$. Ein Reedkontakt hat zwei bewegliche Metallzungen, ein Hall-Sensor arbeitet ohne bewegliche Teile.

## Messen und Kalibrieren

Beim **Kalibrieren** vergleicht man die Anzeige mit einem genaueren Referenzgerät, hier mit einem Thermometer. Aus den Messpunkten legt man eine **Ausgleichsgerade**. Sie gleicht einen festen Fehler des Messgeräts mit aus, passt aber nur, wenn die Kennlinie im Bereich fast gerade ist.

Drei Begriffe, die man nicht verwechseln darf:

- **Empfindlichkeit:** Wie stark ändert sich das Signal je Änderung der Größe (zum Beispiel in mV/K)?
- **Auflösung:** Wie klein ist die kleinste Stufe der Anzeige?
- **Genauigkeit:** Wie nah liegt die Anzeige am wahren Wert?

Viele Nachkommastellen bedeuten eine feine Auflösung, nicht automatisch Genauigkeit. Mehr zur Messabweichung: [Messen und Messunsicherheit](../../messen/messunsicherheit/).

## Modellgrenzen

Alle Kennlinien sind idealisiert und gelten nur in einem begrenzten Bereich. Bauteiltoleranzen, Selbsterwärmung, Trägheit und Störungen echter Schaltungen sind nur zum Teil berücksichtigt. Die Störung beim Schalten und die Streuung der Messpunkte sind fest vorgegebene Werte, damit die Bilder wiederholbar sind.

**Sicherheit:** Eigene Versuche nur mit Kleinspannung (zum Beispiel Batterie oder Schulnetzgerät), nie mit Netzspannung.

## Ausprobieren

- [Thermostat als Signalkette](?mode=sensor&dev=thermostat): Welche Station entscheidet?
- [Einparkhilfe](?mode=sensor&dev=einpark): Welche Größe wird gemessen, was wird daraus?
- [Heißleiter](?mode=kennlinie&s=ntc&T=25): Verdopple die Temperatur von 25 °C auf 50 °C. Halbiert sich der Widerstand?
- [Ist die Kennlinie eine Gerade?](?mode=kennlinie&s=ntc&T=50&lin=1): Wo ist der Fehler am größten?
- [PT100](?mode=kennlinie&s=pt&T=100): Wie viel Ohm kommen je Grad dazu?
- [Fotowiderstand](?mode=kennlinie&s=ldr&lg=3): Warum ist die Skala logarithmisch?
- [Spannungsteiler](?mode=teiler&s2=ntc&T=25&Rf=10&pos=oben): Schiebe die Temperatur nach oben und beobachte $U_1$ und $U_2$.
- [Widerstände vertauscht](?mode=teiler&s2=ntc&T=60&Rf=10&pos=unten): Was ändert sich?
- [Mit Last](?mode=teiler&s2=ntc&T=25&Rf=10&rl=k1): Vergleiche mit der unbelasteten Schaltung.
- [Eine Schwelle](?mode=schalten&app=licht&Us=2.5&h=0&z=0.2): Zähle die Umschaltungen und stelle dann die Hysterese ein.
- [Kalte Luft](?mode=mehr&w=us&d=3&air=-20): Schalte die Temperaturmessung des Geräts ein.
- [Kalibrieren](?mode=messen&cal=1&rg=schmal&np=5&off=60): Vergleiche mit dem Datenblatt.

## Aufgaben

**1. Halbe Spannung.** Ein Heißleiter liegt oben, der Festwiderstand ($10\,\text{k}\Omega$) unten an 5 V. Bei welcher Temperatur sind es unten genau 2,5 V? [Aufgabe laden](?mode=teiler&s2=ntc&T=10&Rf=10&_hide=1)

<details><summary>Lösung anzeigen</summary>

Die Spannung halbiert sich, wenn beide Widerstände gleich groß sind. Der Heißleiter hat bei 25 °C 10 kΩ.

</details>

**2. Spannung berechnen.** Bei 60 °C hat der Heißleiter 2,49 kΩ. Wie groß ist die Spannung am Festwiderstand ($10\,\text{k}\Omega$)? [Aufgabe laden](?mode=teiler&s2=ntc&T=60&Rf=10&_hide=1)

<details><summary>Lösung anzeigen</summary>

$U_2 = 5\,\text{V} \cdot \dfrac{10}{2{,}49 + 10} \approx 4{,}00\,\text{V}$.

</details>

**3. Belasteter Teiler.** Beide Widerstände haben 10 kΩ, parallel zum unteren hängt eine Last von 1 kΩ. Welche Spannung liegt unten an (Quelle 5 V)? [Aufgabe laden](?mode=teiler&s2=ntc&T=25&Rf=10&rl=k1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Unten: $\dfrac{10 \cdot 1}{10 + 1}\,\text{k}\Omega \approx 0{,}909\,\text{k}\Omega$. Dann $U_2 = 5\,\text{V} \cdot \dfrac{0{,}909}{10 + 0{,}909} \approx 0{,}42\,\text{V}$ statt 2,5 V.

</details>

**4. Früher einschalten.** Die Lampe soll schon bei etwas mehr Licht angehen. Muss die Schwelle höher oder tiefer liegen (Sensor oben im Teiler)? [Aufgabe laden](?mode=schalten&app=licht&Us=2.5&h=0.4&_hide=1)

<details><summary>Lösung anzeigen</summary>

Höher. Bei mehr Licht ist der Fotowiderstand kleiner und die Spannung unten größer. Liegt die Schwelle höher, wird sie schon bei mehr Licht unterschritten.

</details>

**5. Echo.** Ein Sensor misst 11,65 ms zwischen Ton und Echo, die Luft hat 20 °C ($c = 343\,\text{m/s}$). Wie weit ist das Hindernis? [Aufgabe laden](?mode=mehr&w=us&d=2&air=20&_hide=1)

<details><summary>Lösung anzeigen</summary>

$d = \dfrac{343\,\text{m/s} \cdot 0{,}01165\,\text{s}}{2} \approx 2{,}00\,\text{m}$. Der Ton läuft hin und zurück.

</details>

**6. Tacho.** Das Rad hat 2,10 m Umfang. Zwischen zwei Impulsen liegen 0,42 s. Wie schnell fährst du? [Aufgabe laden](?mode=mehr&w=reed&kmh=18&um=2.1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$v = u/T = 2{,}10\,\text{m} / 0{,}42\,\text{s} = 5{,}0\,\text{m/s} = 18\,\text{km/h}$.

</details>

**7. Genau oder nur fein?** Die Anzeige hat Stufen von nur 0,02 K. Bei 10,0 °C (Referenzthermometer) zeigt das Gerät 12,7 °C. Beschreibe das Gerät. [Aufgabe laden](?mode=messen&cal=0&off=150&res=1&nz=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Feine Auflösung (Stufen von 0,02 K), aber schlechte Genauigkeit (rund 3 K Abweichung). Kalibrieren kann einen festen Fehler ausgleichen.

</details>

## Ideen für den Unterricht

- In Klasse 7/8 zuerst ohne Formeln die Signalkette an eigenen Beispielen aufschreiben lassen (Gerät, Größe, Sensor, Reaktion).
- Einen Heißleiter mit dem Multimeter im Wasserbad messen (Kleinspannung) und die Messpunkte mit der Kennlinie vergleichen.
- Den Spannungsteiler auf einem Steckbrett aufbauen und Sensor und Festwiderstand tauschen; Vorhersage vorher aufschreiben lassen.
- Die Hysterese als Spielregel erleben: Ein Lernender ist der Schalter und bekommt Zahlenwerte vorgelesen, einmal mit einer, einmal mit zwei Schwellen.
- Verwandte Simulationen: [Einfacher Stromkreis](../einfacher-stromkreis/), [Diode und Transistor](../diode-und-transistor/), [Elektromagnetische Induktion](../elektromagnetische-induktion/), [Kondensator laden und entladen](../kondensator-laden-entladen/), [Photoeffekt](../../atom-kern-und-quantenphysik/photoeffekt-gegenfeldmethode/) und [Wärmeausdehnung](../../waermelehre/waermeausdehnung-anomalie-wasser/).
