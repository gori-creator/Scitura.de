## Worum geht es?

Radiowellen, Mikrowellen, Wärmestrahlung, Licht, UV, Röntgen- und Gammastrahlung sind **dieselbe Art Welle**: elektromagnetische Wellen. Sie bestehen aus einem elektrischen und einem magnetischen Feld, die sich gegenseitig erzeugen, und brauchen kein Medium. Im Vakuum laufen alle gleich schnell, mit der **Lichtgeschwindigkeit**

$$
c \approx 3 \cdot 10^8\,\tfrac{\text{m}}{\text{s}} \qquad c = \lambda \cdot f
$$

Sie unterscheiden sich nur in der **Wellenlänge** $\lambda$ und damit in der **Frequenz** $f$. Das ganze Spektrum reicht über mehr als 18 Zehnerpotenzen, deshalb ist das Band in der Simulation **logarithmisch**: Jeder Teilstrich bedeutet „zehnmal so groß“.

Die Grenzen zwischen den Bereichen sind **Richtwerte mit fließenden Übergängen**, keine scharfen Linien. Röntgen- und Gammastrahlung überlappen sich sogar: Man unterscheidet sie vor allem danach, **wie sie entstehen**. Röntgenstrahlung kommt aus der Elektronenhülle oder von abgebremsten Elektronen ([Röntgenstrahlung](../../atom-kern-und-quantenphysik/roentgenstrahlung-spektrum-compton/)), Gammastrahlung aus dem Atomkern. Was unser Auge von alledem sieht, zeigt [Farben und Prisma](../../optik/farben-prisma-farbmischung/); dass Licht eine Querwelle ist, zeigt die [Polarisation](../../optik/polarisation-huygens-brechung/).

### Energie und Gefahr

Elektromagnetische Strahlung gibt ihre Energie in Portionen ab, den **Photonen**. Eine Portion hat die Energie

$$
E = h \cdot f \qquad h \approx 6{,}63 \cdot 10^{-34}\,\text{J s}
$$

Das Elektronenvolt (eV) ist die handliche Einheit dafür: $1\,\text{eV} \approx 1{,}6 \cdot 10^{-19}\,\text{J}$, und es gilt $E \approx \dfrac{1240\,\text{eV nm}}{\lambda}$.

Je kürzer die Wellenlänge, desto mehr Energie pro Photon. Ab etwa 10 eV reicht sie, um Elektronen aus Atomen zu lösen: Die Strahlung ist **ionisierend**. Diese Grenze ist kein scharfer Wert, sondern hängt vom Stoff ab (etwa 8 bis 12 eV, also im fernen UV-C).

Schaden kann Strahlung aber auch **unterhalb** dieser Grenze: UV-B hat etwa 4 eV je Photon. Das reicht nicht zum Ionisieren, wohl aber, um Bindungen in Molekülen der Erbsubstanz zu verändern. Deshalb entstehen Sonnenbrand und Hautkrebs. Radiowellen und Mikrowellen haben mehr als hunderttausendfach weniger Energie je Photon; sie wirken durch Erwärmung. „Strahlung“ heißt auch nicht „radioaktiv“: Radioaktiv sind Stoffe mit instabilen Atomkernen (mehr dazu: [Ionisierende Strahlung und Strahlenschutz](../../atom-kern-und-quantenphysik/ionisierende-strahlung-strahlenschutz/)). Dass Licht Energie in Portionen abgibt, zeigt der [Photoeffekt](../../atom-kern-und-quantenphysik/photoeffekt-gegenfeldmethode/).

### Was geht durch?

Ob ein Stoff durchlässig ist, hängt von der Wellenlänge ab. Fensterglas lässt Licht und Funk durch, aber fast keine UV-B- und Wärmestrahlung. Ein geschlossenes Metallgehäuse hält Funkwellen draußen. Die Lufthülle lässt sichtbares Licht und viele Radiowellen durch, Röntgen- und Gammastrahlung aus dem All dagegen nicht. Für Röntgen- und Gammastrahlung rechnet die Ansicht „Wirkung“ mit dem Schwächungsgesetz $I = I_0 \cdot e^{-\mu d}$; die Zahlen sind gerundete Richtwerte. Wie Wärmestrahlung Energie überträgt, zeigt der [Wärmetransport](../../waermelehre/waermeleitung-stroemung-strahlung/).

### Wie entstehen Radiowellen? Der Hertz’sche Dipol

Ein [elektromagnetischer Schwingkreis](../elektromagnetischer-schwingkreis/) aus Spule und Kondensator schwingt, strahlt aber kaum ab. Biegt man die Kondensatorplatten auseinander und streckt die Spule zu einem Draht, entsteht ein **offener Schwingkreis**: ein gerader Stab, der **Hertz’sche Dipol**. Die Elektronen darin schwingen hin und her, an den Enden wechseln sich Plus und Minus ab. Das sich ändernde Feld löst sich vom Stab und läuft als Welle davon.

Am besten schwingt ein Dipol, dessen Länge eine halbe Wellenlänge beträgt:

$$
l = \frac{\lambda}{2} = \frac{c}{2f}
$$

Ein echter Drahtdipol wird etwas kürzer gebaut, etwa $0{,}95 \cdot \frac{\lambda}{2}$ (Verkürzungsfaktor). Eine Stabantenne über einer Metallfläche kommt mit $\frac{\lambda}{4}$ aus.

Weit weg vom Sender stehen das elektrische und das magnetische Feld **senkrecht zueinander** und senkrecht zur Ausbreitungsrichtung, und beide schwingen **in Phase**: Sie sind gleichzeitig am größten und gleichzeitig null.

### Wie kommt Musik auf die Welle? Modulation

Ein Ton (Tonfrequenz) ist viel zu langsam, um selbst abgestrahlt zu werden. Man nimmt deshalb eine schnelle **Trägerschwingung** und prägt ihr den Ton auf:

- **Amplitudenmodulation (AM):** Die Amplitude des Trägers folgt dem Ton. Der Empfänger „schält“ die Hüllkurve heraus.
- **Frequenzmodulation (FM):** Die Amplitude bleibt gleich, die Frequenz schwankt im Takt des Tons. Störungen verändern vor allem die Amplitude, deshalb klingt UKW-Radio (FM) rauschärmer. Dafür braucht FM eine größere Bandbreite als AM.

Gesendet wird in beiden Fällen keine Schallwelle, sondern eine elektromagnetische Welle. Erst der Lautsprecher im Empfänger macht daraus wieder Schall.

### Das Spektrum im Alltag

Fast jedes Gerät im Haushalt nutzt einen Ausschnitt des Spektrums. Radio und Handy senden Radio- und Mikrowellen, der Mikrowellenherd arbeitet bei 2,45 GHz (λ ≈ 12 cm) – fast der gleichen Frequenz wie WLAN. Sein wechselndes Feld dreht die Wassermoleküle hin und her und erwärmt so das Essen; eine „Resonanz des Wassers“ ist dafür nicht nötig, und die Wellen dringen nur wenige Zentimeter ein. Die Fernbedienung blinkt im Infraroten, eine UV-Lampe prüft Geldscheine, und beim Arzt durchleuchten Röntgenstrahlen den Körper. Vor UV und Röntgenstrahlung schützt man sich wegen der hohen Energie jedes einzelnen Photons; bei Handy und WLAN zählt nur die Erwärmung, für die es Grenzwerte gibt.

### Alle Wellen sind gleich schnell

Im Vakuum laufen alle elektromagnetischen Wellen mit der **Lichtgeschwindigkeit** $c \approx 300\,000\,\text{km/s}$. Die Laufzeit ist $t = \frac{s}{c}$: Ein Funksignal braucht zum Mond 1,3 s, Sonnenlicht bis zur Erde gut 8 Minuten. GPS nutzt genau das: Das Handy misst, wie lange die Signale von mehreren Satelliten unterwegs waren, und berechnet daraus seinen Ort.

### Typische Irrtümer

- **„Radiowellen sind Schall.“** Nein: Sie sind elektromagnetische Wellen und laufen auch durch das Vakuum.
- **„Gammastrahlung ist schneller als Funk.“** Nein: Im Vakuum haben alle die Geschwindigkeit $c$.
- **„Jede Strahlung ist radioaktiv.“** Nein: Nur instabile Atomkerne machen einen Stoff radioaktiv.
- **„Die Welle braucht Luft oder einen Äther.“** Nein: E- und B-Feld erzeugen sich gegenseitig.
- **„Das Handy ionisiert.“** Nein: Entscheidend ist die Energie eines einzelnen Photons, nicht die Zahl der Photonen.
- **„Glas lässt alles durch.“** Nein: UV-B und Wärmestrahlung bleiben größtenteils hängen.

## Ausprobieren

- [Grünes Licht](?lg=-6.3): Wellenlänge etwa 500 nm. Lies Frequenz, Photonenenergie und den Größenvergleich ab.
- [UKW-Radio](?lg=0.5): Wellenlänge etwa 3 m, Frequenz etwa 100 MHz.
- [WLAN](?lg=-0.9): etwa 12 cm, also Mikrowellen – wie im Mikrowellenherd.
- [Röntgen](?lg=-10): Die Photonenenergie ist tausendfach größer als bei Licht.
- [Hertz’scher Dipol](?mode=dipol&fMHz=100): Beobachte, wann der Strom im Stab am größten ist und wann die Ladungen an den Enden.
- [AM mit Störung](?mode=mod&art=am&st=0.8) und [FM mit Störung](?mode=mod&art=fm&st=0.8): Was hört der Empfänger?
- [Mikrowellenherd](?mode=alltag&ger=mikro), [Fernbedienung](?mode=alltag&ger=fernbed) und [Röntgen](?mode=alltag&ger=roentgen): Welche Strahlung ist ionisierend?
- [Funk zum Mond](?mode=laufzeit&ziel=mond), [Licht von der Sonne](?mode=laufzeit&ziel=sonne) und [Funk zum Mars](?mode=laufzeit&ziel=mars): Drücke Start.
- [UV-B hinter Fensterglas](?mode=wirkung&str=uv&hind=glas), [Röntgen durch den Körper](?mode=wirkung&str=xray&hind=koerper) und [Gamma hinter Blei](?mode=wirkung&str=gamma&hind=blei): Was kommt durch?
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten auf zwei Niveaus mit Punktestand.

## Aufgaben

**1. Frequenz aus der Wellenlänge.** Ein Radiosender sendet auf UKW mit $\lambda \approx 3\,\text{m}$. Berechne die Frequenz. [Aufgabe laden](?lg=0.5&_hide=1)

<details><summary>Lösung anzeigen</summary>

$f = \frac{c}{\lambda} = \frac{3 \cdot 10^8\,\text{m/s}}{3\,\text{m}} = 10^8\,\text{Hz} = 100\,\text{MHz}$. (Der Regler zeigt genauer $\lambda = 10^{0{,}5}\,\text{m} \approx 3{,}16\,\text{m}$ und $f \approx 94{,}8\,\text{MHz}$.)

</details>

**2. Mikrowellenherd.** Ein Mikrowellenherd arbeitet mit $f = 2{,}45\,\text{GHz}$. Welche Wellenlänge hat die Strahlung? In welchen Bereich gehört sie?

<details><summary>Lösung anzeigen</summary>

$\lambda = \frac{c}{f} = \frac{3 \cdot 10^8\,\text{m/s}}{2{,}45 \cdot 10^9\,\text{Hz}} \approx 0{,}12\,\text{m} = 12\,\text{cm}$. Das sind Mikrowellen – fast dieselbe Frequenz wie beim WLAN.

</details>

**3. Photonenenergie.** Vergleiche die Energie eines Photons von grünem Licht ($\lambda = 500\,\text{nm}$) mit der eines Röntgenphotons ($\lambda = 0{,}1\,\text{nm}$). Welches ist ionisierend? [Aufgabe laden](?lg=-10&_hide=1)

<details><summary>Lösung anzeigen</summary>

Grün: $E = \frac{h \cdot c}{\lambda} \approx \frac{6{,}63 \cdot 10^{-34} \cdot 3 \cdot 10^8}{500 \cdot 10^{-9}}\,\text{J} \approx 4{,}0 \cdot 10^{-19}\,\text{J} \approx 2{,}5\,\text{eV}$. Röntgen: 5000-mal kürzere Wellenlänge, also 5000-mal mehr Energie, etwa $12\,400\,\text{eV}$. Nur das Röntgenphoton ist ionisierend.

</details>

**4. Antennenlänge.** Wie lang muss ein $\lambda/2$-Dipol für einen Sender mit $100\,\text{MHz}$ sein? Und für $433\,\text{MHz}$ (Funkfernbedienung)? [Aufgabe laden](?mode=dipol&fMHz=100&_hide=1)

<details><summary>Lösung anzeigen</summary>

$100\,\text{MHz}$: $\lambda = 3\,\text{m}$, also $l = 1{,}5\,\text{m}$. $433\,\text{MHz}$: $\lambda \approx 0{,}69\,\text{m}$, also $l \approx 35\,\text{cm}$. Höhere Frequenz, kürzere Antenne – darum haben Handys keine langen Antennen mehr.

</details>

**5. Laufzeit.** Wie lange braucht ein Funksignal zu einem GPS-Satelliten in 20 200 km Höhe? [Aufgabe laden](?mode=laufzeit&ziel=gps&_hide=1)

<details><summary>Lösung anzeigen</summary>

$t = \dfrac{2{,}02 \cdot 10^7\,\text{m}}{3 \cdot 10^8\,\text{m/s}} \approx 0{,}067\,\text{s}$. Ein Fehler von nur einer millionstel Sekunde bedeutet schon 300 m Fehler bei der Ortung.

</details>

**6. Sonnenbrand am Fenster.** Hinter einer geschlossenen Fensterscheibe bekommst du kaum einen Sonnenbrand, obwohl es hell ist. Erkläre das. [Aufgabe laden](?mode=wirkung&str=uv&hind=glas&_hide=1)

<details><summary>Lösung anzeigen</summary>

Fensterglas lässt sichtbares Licht durch, hält aber fast die ganze UV-B-Strahlung zurück. Ein Teil des längerwelligen UV-A kommt trotzdem durch.

</details>

## Ideen für den Unterricht

- **Einstieg:** Gegenstände aus dem Alltag (Radio, Handy, Fernbedienung, Lampe, Sonnencreme, Röntgenbild) an das Band heften lassen.
- **Größenvergleich:** Der Vergleich in der Spektrum-Ansicht macht die Zehnerpotenzen greifbar – vom Fußballfeld bis zum Atomkern.
- **Vernetzung:** Der Dipol ist ein aufgeklappter Schwingkreis (siehe Simulation „Elektromagnetischer Schwingkreis“). Die Photonenenergie führt zum Fotoeffekt.
- **Diskussion:** Warum ist UV-Licht gefährlich, Handystrahlung aber kaum? (Energie pro Photon statt Gesamtleistung.)
