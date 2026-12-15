---
description: Leuchtmittel interaktiv – Glühlampe, Halogenlampe, Leuchtstofflampe und LED bei gleicher Helligkeit vergleichen (Leistung, Lichtausbeute, Energie und CO₂ im Jahr), Spektren mit Augenempfindlichkeit, Entstehung des Lichts im heißen Draht, im Quecksilberdampf mit Leuchtstoff und im Halbleiter; erst vermuten, dann messen.
---

## Worum geht es?

Eine Lampe soll **Licht** machen. Bei einer alten Glühlampe wird davon aber **kaum etwas** aus dem Strom: Fast alles wird **Wärme**. Die Leitfrage lautet: **Warum gibt eine LED bei gleicher Helligkeit so viel weniger Wärme ab als eine Glühlampe?**

Es gibt drei Wege, Licht zu erzeugen:

1. **Heißer Draht (Wärmestrahlung):** Glühlampe und Halogenlampe. Ein Draht aus **Wolfram** glüht und strahlt.
2. **Gasentladung mit Leuchtstoff:** Leuchtstofflampe. Elektronen regen **Quecksilberatome** an. Sie senden vor allem unsichtbares **UV-Licht** aus. Ein **Leuchtstoff** an der Glaswand macht daraus sichtbares Licht.
3. **Halbleiter:** LED. Elektronen fallen in einem **p-n-Übergang** über die **Bandlücke** und senden je ein **Photon** aus.

### Vier Lampen, gleich hell

Alle vier Lampen geben **806 Lumen** ab. Das ist die Helligkeit einer alten 60-W-Glühlampe. Die Werte sind typische Handelswerte (Modellwerte, gerundet).

| Lampe | Leistung | Lichtausbeute | Lebensdauer | Licht an der Leistung (Modell) |
|---|---|---|---|---|
| Glühlampe | 60 W | 13,4 lm/W | 1000 h | etwa 9 % |
| Halogenlampe | 52 W | 15,5 lm/W | 2000 h | etwa 10 % |
| Leuchtstofflampe (Kompaktform) | 14 W | 57,6 lm/W | 10 000 h | etwa 16 % |
| LED-Lampe | 8 W | 100,8 lm/W | 15 000 h | etwa 24 % |

Die **Lichtausbeute** sagt, wie viel Licht man pro Watt bekommt: Lichtstrom geteilt durch Leistung. Mehr **Watt** heißt also **nicht mehr Licht**, sondern bei der Glühlampe vor allem **mehr Wärme**.

### Spektren

Ein **Spektrum** zeigt, wie stark die Strahlung bei welcher **Wellenlänge** ist. Sichtbares Licht liegt zwischen etwa **380 nm** (violett) und **780 nm** (rot). Kürzer ist UV, länger ist Infrarot (Wärmestrahlung).

- Ein **heißer Körper** hat ein glattes, breites Spektrum. Mit steigender Temperatur wandert das **Maximum** zu kürzeren Wellenlängen. Bei **2700 K** (Glühlampe) liegt es bei etwa **1073 nm**, also im **Infraroten**. Sichtbar ist nur etwa **8 %** der Strahlung.
- Die **Leuchtstofflampe** zeigt **Linien** des Quecksilbers (405, 436, 546, 578 nm) und **Banden** des Leuchtstoffs. Die stärkste Quecksilberlinie, **254 nm**, ist UV und unsichtbar.
- Die **weiße LED** hat eine **blaue Spitze** bei etwa 450 nm und eine **breite gelbe Bande**. Zusammen sieht das Auge weiß. Rot ist schwach.
- Eine **farbige LED** hat nur eine schmale Spitze.

Gestrichelt ist die **Augenempfindlichkeit** eingezeichnet: Das Auge sieht grünes Licht um 555 nm am besten und Rot und Violett schlecht.

Vorsicht beim Flächenvergleich: Rechts von 800 nm ist die Achse gestaucht, die Fläche dort ist in Wirklichkeit viel größer, als sie im Bild wirkt.

### So entsteht das Licht

- **Glühdraht:** Der Strom heizt den Draht. Die **Wolframatome schwingen** stärker, der Draht glüht erst dunkelrot, dann orange, dann gelbweiß. Wolfram schmilzt erst bei **3422 °C**, verdampft aber schon darunter immer schneller; darum arbeitet der Draht nur bei etwa 2700 bis 3000 K. In der **Halogenlampe** bildet verdampftes Wolfram mit Brom ein Gas, das am heißen Draht wieder zerfällt. So bleibt der Kolben klar, und die Lampe hält länger; der Draht wird trotzdem langsam dünner.
- **Leuchtstofflampe:** Ein Elektron stößt auf ein Quecksilberatom. Ein Elektron des Atoms springt auf eine höhere Stufe und fällt zurück. Dabei entsteht ein **UV-Photon** (254 nm). Es trifft den Leuchtstoff, der ein **sichtbares Photon** aussendet. Ein Teil der Energie bleibt als **Wärme** im Leuchtstoff.
- **LED:** Elektronen aus dem **Leitungsband** fallen in „Löcher“ im **Valenzband**. Die Energie $E_g$ der **Bandlücke** geht als ein Photon weg. Je größer die Bandlücke, desto **blauer** das Licht. Die Farbe kommt vom Halbleiter, **nicht von gefärbtem Kunststoff**. Eine **weiße LED** ist eine blaue LED mit gelbem Leuchtstoff. Die **Solarzelle** ist die Umkehrung: Licht hinein, Strom heraus.

### Zahlen und Formeln (vertieftes Niveau)

**Wiensches Verschiebungsgesetz** (Maximum eines heißen Körpers):

$$\lambda_{\max} = \frac{2898\ \mu\text{m}\cdot\text{K}}{T}$$

Beispiele: 2700 K ergeben 1073 nm, 3000 K ergeben 966 nm, 5800 K (Sonne) ergeben 500 nm.

**Photonenenergie** und LED-Farbe (mit $h \cdot c = 1239{,}84$ eV·nm):

$$E = \frac{h \cdot c}{\lambda} \qquad \lambda = \frac{h \cdot c}{E_g}$$

Beispiele: 254 nm sind 4,88 eV, 546 nm sind 2,27 eV. Eine LED mit 1,97 eV leuchtet bei 629 nm (rot), mit 2,36 eV bei 525 nm (grün), mit 2,72 eV bei 456 nm (blau). Im Leuchtstoff bleiben $4{,}88 - 2{,}27 = 2{,}61$ eV als Wärme.

**Strahlung im Sichtbaren** (idealer Schwarzer Körper, 380 bis 780 nm): 2700 K etwa 8,4 %, 3000 K etwa 12,7 %, 5800 K etwa 46,7 %. Die **Lichtausbeute der Strahlung** bei 2700 K ist etwa 12 lm/W.

**Energie und CO₂ im Jahr:** $E = P \cdot t \cdot 365$. Bei 3 Stunden am Tag und 380 g CO₂ je kWh: Glühlampe 65,7 kWh und 25,0 kg CO₂, LED 8,76 kWh und 3,3 kg CO₂. Die Ersparnis ist 56,9 kWh und 21,6 kg CO₂ im Jahr.

## Bedienung

- **Ansicht** wählen: Lampen vergleichen, Spektren, So entsteht das Licht oder Üben.
- **Lampen vergleichen:** Oben eine Lampe antippen. Bei **„Erst vermuten“** tippst du zuerst deine Vermutung an (halb so viel, ein Viertel, ein Achtel), dann **„Messen“**. Das Messgerät zeigt die Leistung, ein Balken den Anteil Licht und Wärme, eine Tabelle Energie und CO₂ im Jahr. Mit den Reglern stellst du die Stunden am Tag und das Strom-CO₂ ein.
- **Spektren:** Eine Lichtquelle antippen. Bei Temperaturstrahlern gibt es einen Regler für die Temperatur und die Frage nach dem Maximum; dann **„Spektrum zeigen“**. Ins Diagramm tippen zeigt Wellenlänge und Farbe.
- **So entsteht das Licht:** Teil wählen. Beim Glühdraht den Strom ändern, bei der Leuchtstofflampe mit **„Weiter“** durch die fünf Schritte gehen, bei der LED die Bandlücke einstellen oder ein Beispiel antippen.
- **Niveau „vertieft“** zeigt Formeln, Energien in eV und Lichtausbeute der Strahlung.

## Sicherheit

- **Glühlampen und Halogenlampen werden sehr heiß:** nicht anfassen, Abstand zu brennbaren Stoffen. Halogenlampen nicht mit bloßen Fingern berühren.
- **Leuchtstofflampen enthalten Quecksilber.** Zerbrochene Lampe nicht mit dem Staubsauger aufnehmen, Raum lüften, Reste in ein verschließbares Glas. Entsorgung nur über Sammelstellen, **nie im Hausmüll**.
- **Nicht in helle LEDs oder in die Sonne blicken.**

## Modellgrenzen

- Der Glühdraht wird als **Schwarzer Körper** gerechnet. Echtes Wolfram strahlt etwas anders; die Werte passen nur grob.
- Die Spektren der Leuchtstofflampe und der LED sind **vereinfacht**: Linien und Banden sind Glockenkurven.
- Die Lampenwerte sind **typische Handelswerte**, keine Messung. Neue LEDs erreichen auch über 150 lm/W.
- Für die Glühlampe ergibt das Modell etwa 9 % Licht, mehr als die 8,4 % eines idealen Schwarzen Körpers bei 2700 K. Das ist kein Fehler: Wolfram strahlt im Sichtbaren verhältnismäßig stärker als im Infraroten, und die Lampenwerte sind gerundete Handelswerte.
- Die Augenempfindlichkeit gilt für das Tagsehen. **Farbwiedergabe** wird nicht berechnet.
- Der Anteil „sichtbares Licht“ an der Leistung ist aus Lichtausbeute und Spektrum **geschätzt** (etwa).
- Die Zeitangaben für die Lebensdauer sind Mittelwerte; die Lampen halten in der Praxis unterschiedlich lange.

## Ausprobieren

1. Vier Lampen, gleich hell: Wie viel Strom braucht jede? [Beispiel laden](?mode=vergleich&lp=gluehlampe&hd=3&co=380&ask=0&vg=offen&ms=0)
2. Glühlampe gegen LED: Vermute erst, dann miss. [Beispiel laden](?mode=vergleich&lp=led&hd=3&co=380&ask=1&vg=offen&ms=0)
3. Die Leuchtstofflampe: Quecksilber und Wärme. [Beispiel laden](?mode=vergleich&lp=leuchtstoff&ask=0&vg=offen&ms=0)
4. Wo liegt das Maximum der Glühlampe? [Beispiel laden](?mode=spektrum&sp=gluehlampe&tk=2700&ask=1&vp=offen&sh=0)
5. Heißer, weißer, heller: ziehe die Temperatur von 2700 K bis 5800 K. [Beispiel laden](?mode=spektrum&sp=sonne&tk=5800&lvl=vertieft&ask=0&vp=offen&sh=0)
6. Linien und Leuchtstoff: das Spektrum der Leuchtstofflampe. [Beispiel laden](?mode=spektrum&sp=leuchtstoff&ask=0&vp=offen&sh=0)
7. Weiße LED: blau plus gelb. [Beispiel laden](?mode=spektrum&sp=ledweiss&ask=0&vp=offen&sh=0)
8. Der Glühdraht wird heißer. [Beispiel laden](?mode=entstehung&pt=draht&cu=0.9&ask=0)
9. Von UV zu sichtbarem Licht in der Leuchtstofflampe. [Beispiel laden](?mode=entstehung&pt=leuchtstoff&st=5&ask=0)
10. Die Bandlücke bestimmt die Farbe: rote LED. [Beispiel laden](?mode=entstehung&pt=led&eg=1.97&ask=0)
11. Blaue LED mit Rechnung. [Beispiel laden](?mode=entstehung&pt=led&eg=2.72&lvl=vertieft&ask=0)
12. Zwölf Aufgaben zum Üben. [Beispiel laden](?mode=ueben&qn=1&qa=)

## Aufgaben

### Aufgabe 1: Gleich hell, ungleich teuer

Eine Glühlampe und eine LED-Lampe sind gleich hell. Wie viel Leistung braucht die LED im Vergleich zur Glühlampe? [Aufgabe laden](?mode=vergleich&lp=led&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die LED braucht 8 W, die Glühlampe 60 W. Das Verhältnis ist $60 : 8 = 7{,}5$. Die LED braucht also etwa **ein Achtel** der Leistung.

</details>

### Aufgabe 2: Wohin geht die Energie?

Von der elektrischen Energie einer Glühlampe wird etwa 9 % Licht. Was passiert mit dem Rest? Warum wird die Lampe heiß? [Aufgabe laden](?mode=vergleich&lp=gluehlampe&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Etwa 91 % werden **Wärme und Infrarotstrahlung**. Der Draht glüht bei etwa 2700 K und strahlt vor allem im Infraroten. Darum ist die Lampe heiß und ein schlechter Lichtgeber.

</details>

### Aufgabe 3: Spektrum der Glühlampe

Bei welcher Wellenlänge liegt das Maximum der Glühlampe (2700 K)? Liegt es im sichtbaren Bereich? [Aufgabe laden](?mode=spektrum&sp=gluehlampe&tk=2700&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Das Maximum liegt bei etwa **1073 nm**. Das ist **Infrarot**, nicht sichtbar (sichtbar ist 380 bis 780 nm). Nur etwa 8 % der Strahlung sind sichtbares Licht.

</details>

### Aufgabe 4: Die Leuchtstofflampe

Das Quecksilber in der Leuchtstofflampe sendet vor allem UV-Licht aus. Wie entsteht daraus sichtbares Licht? Warum darf die Lampe nicht in den Hausmüll? [Aufgabe laden](?mode=entstehung&pt=leuchtstoff&st=4&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Das UV-Photon (254 nm) trifft den **Leuchtstoff** an der Glaswand. Der Leuchtstoff sendet ein sichtbares Photon aus; ein Teil der Energie wird Wärme. Die Lampe enthält giftiges **Quecksilber** und gehört zur Sammelstelle.

</details>

### Aufgabe 5: Farbe einer LED

Welche Farbe hat eine LED mit der Bandlücke 2,72 eV? Welche Wellenlänge hat ihr Licht? [Aufgabe laden](?mode=entstehung&pt=led&eg=2.72&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\lambda = 1240\ \text{eV·nm} : 2{,}72\ \text{eV} \approx 456$ nm. Das ist **blaues** Licht. Eine größere Bandlücke gibt kürzere Wellenlänge, also blaueres Licht.

</details>

### Aufgabe 6: Energie und CO₂ im Jahr (erhöhtes Niveau)

Eine Glühlampe wird durch eine gleich helle LED-Lampe ersetzt. Beide brennen 3 Stunden am Tag, der Strom setzt 380 g CO₂ je kWh frei. Wie viel kWh und wie viel kg CO₂ werden im Jahr gespart? [Aufgabe laden](?mode=vergleich&lp=led&hd=3&co=380&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Glühlampe: $0{,}060\ \text{kW} \cdot 3\ \text{h} \cdot 365 = 65{,}7$ kWh. LED: $0{,}008\ \text{kW} \cdot 3\ \text{h} \cdot 365 = 8{,}76$ kWh. Ersparnis: **56,9 kWh**. CO₂: $56{,}9\ \text{kWh} \cdot 380\ \text{g/kWh} \approx 21{,}6$ kg (Glühlampe 25,0 kg, LED 3,3 kg).

</details>

### Aufgabe 7: Maximum der Sonne (erhöhtes Niveau)

Die Sonnenoberfläche hat etwa 5800 K. Berechne die Wellenlänge des Maximums. Welcher Anteil der Strahlung ist sichtbar? [Aufgabe laden](?mode=spektrum&sp=sonne&tk=5800&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\lambda_{\max} = 2898\ \mu\text{m·K} : 5800\ \text{K} \approx 0{,}500\ \mu\text{m} = 500$ nm, also grün im sichtbaren Bereich. Der sichtbare Anteil ist im Modell etwa **47 %**. Das Auge ist gerade in diesem Bereich am empfindlichsten.

</details>

### Aufgabe 8: Energie im Leuchtstoff (erhöhtes Niveau)

Ein UV-Photon (254 nm) erzeugt im Leuchtstoff ein grünes Photon (546 nm). Berechne beide Energien. Wohin geht die Differenz? [Aufgabe laden](?mode=entstehung&pt=leuchtstoff&st=5&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$E_{UV} = 1240 : 254 \approx 4{,}88$ eV. $E_{grün} = 1240 : 546 \approx 2{,}27$ eV. Differenz: $4{,}88 - 2{,}27 = 2{,}61$ eV. Sie bleibt als **Wärme** im Leuchtstoff (mehr als die Hälfte der Energie des UV-Photons, etwa 53 %).

</details>

### Aufgabe 9: Rote LED (erhöhtes Niveau)

Eine rote LED hat die Bandlücke 1,97 eV. Berechne die Wellenlänge. Wie ändert sich das Licht, wenn man einen Halbleiter mit größerer Bandlücke nimmt? [Aufgabe laden](?mode=entstehung&pt=led&eg=1.97&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\lambda = 1240 : 1{,}97 \approx 629$ nm, rotes Licht. Mit größerer Bandlücke wird die Wellenlänge kürzer: erst orange, gelb, grün (2,36 eV, 525 nm), dann blau (2,72 eV, 456 nm).

</details>

### Aufgabe 10: Lichtausbeute berechnen (erhöhtes Niveau)

Eine LED-Lampe gibt 1055 lm ab und nimmt 10 W auf. Eine Glühlampe mit gleichem Lichtstrom braucht 75 W. Berechne beide Lichtausbeuten. [Aufgabe laden](?mode=vergleich&lp=led&ask=0&lvl=vertieft&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

LED: $1055 : 10 \approx 106$ lm/W. Glühlampe: $1055 : 75 \approx 14{,}1$ lm/W. Die LED liefert pro Watt etwa 7,5-mal so viel Licht.

</details>

### Aufgabe 11: Warum ist die weiße LED weiß?

Das Spektrum einer weißen LED hat nur eine blaue Spitze und eine breite gelbe Bande. Warum sieht das Licht trotzdem weiß aus? Welche Farbe ist schwach? [Aufgabe laden](?mode=spektrum&sp=ledweiss&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Blau und Gelb ergeben zusammen für das Auge Weiß. Das Blau kommt von der LED (450 nm), das Gelb vom Leuchtstoff, der einen Teil des blauen Lichts umwandelt. Rot ist schwach.

</details>

### Aufgabe 12: Halogenlampe gegen Glühlampe (erhöhtes Niveau)

Die Halogenlampe arbeitet bei etwa 3000 K, die Glühlampe bei 2700 K. Lies im Spektrum ab, wie groß der sichtbare Anteil jeweils ist. Warum ist die Halogenlampe sparsamer? [Aufgabe laden](?mode=spektrum&sp=halogen&tk=3000&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

3000 K: etwa 12,7 %, 2700 K: etwa 8,4 %. Der heißere Draht strahlt sein Maximum bei kürzerer Wellenlänge (966 statt 1073 nm), also liegt mehr Strahlung im Sichtbaren. Darum braucht die Halogenlampe für 806 lm nur 52 W statt 60 W.

</details>

## Lehrplanbezug

Das Thema Leuchtmittel passt in den Chemieunterricht der Oberstufe (Klassen 11 bis 13), meist als Wahlthema neben den Solarzellen.

- Leiter, Halbleiter und Isolator; Bandlücke bestimmt die Photonenenergie
- Licht und Farbe: Wärmestrahlung, Linienspektren, Fluoreszenz
- Energieumwandlung und Wirkungsgrad: Lichtausbeute, Energie und CO₂ im Jahr
- Umwelt: Quecksilber und Entsorgung, Energiesparen

Alle Zahlen sind **Modellwerte**, gerundet und typisch für Handelsware.

## Ideen für den Unterricht

- **Vermuten und messen:** Die Klasse stimmt erst über die Leistung der sparsamsten Lampe ab, dann wird gemessen. Danach das Wärmebild (Wärmebildkamera oder Hand mit Abstand über die Lampe) vergleichen.
- **Realversuch:** Mit einem Steckdosen-Energiemessgerät die Leistung echter Lampen messen und mit der Simulation vergleichen.
- **Spektroskop:** Ein einfaches Handspektroskop zeigt bei Glühlampe, Leuchtstofflampe und LED die Unterschiede aus der Ansicht „Spektren“.
- **Verbindung zur Solarzelle:** LED und Solarzelle sind Umkehrungen desselben Halbleiter-Prinzips. Die Simulation Solarzelle (Halbleiter) zeigt das Bändermodell.
- **Typische Fehlvorstellungen:**
  - „Eine Glühlampe gibt vor allem Licht ab, die Wärme ist Nebensache.“ – Bei 2700 K ist nur etwa ein Zwölftel der Strahlung sichtbar.
  - „Mehr Watt bedeutet mehr Licht.“ – Alle vier Lampen sind gleich hell und brauchen 60 W bis 8 W.
  - „Die Leuchtstofflampe leuchtet, weil das Gas sichtbar leuchtet.“ – Das Quecksilber sendet vor allem UV; erst der Leuchtstoff macht sichtbares Licht.
  - „Eine weiße LED sendet alle Farben gleich stark.“ – Das Spektrum zeigt eine blaue Spitze und eine breite gelbe Bande, kaum Rot (Rot ist schwach).
  - „Die Farbe einer LED kommt von gefärbtem Kunststoff.“ – Die Bandlücke des Halbleiters bestimmt die Farbe.

## Verwandte Simulationen

- [Atomspektren](../../atombau-und-bindung/atomspektren/): Flammenfärbung und Linien der Elemente.
- [Linienspektren und Energieniveaus](../../../physik/atom-kern-und-quantenphysik/linienspektren-energieniveaus/): Energiestufen im Atom.
- [Elektromagnetisches Spektrum](../../../physik/schwingungen-und-wellen/elektromagnetisches-spektrum/): von Radiowellen bis Gammastrahlung.
- [Diode und Transistor](../../../physik/elektrizitaetslehre/diode-und-transistor/): der p-n-Übergang im Stromkreis.
- [Halbleiter und Solarzelle](../halbleiter-solarzelle/): das Bändermodell, die Umkehrung der LED.
- Zum CO₂ des Stroms: Thema Nachhaltigkeit und Klima.
