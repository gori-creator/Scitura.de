---
description: Halbleiter und Solarzelle interaktiv – Leiter, Halbleiter und Isolator im Bändermodell mit Bandlücke, Leitfähigkeit bei Wärme und Licht, n- und p-Dotierung mit Phosphor und Bor, p-n-Übergang mit Sperrschicht, Solarzelle mit Kennlinie, größter Leistung und Wirkungsgrad, blaues und rotes Licht; erst vermuten, dann prüfen.
---

## Worum geht es?

Ein Computerchip, eine Leuchtdiode und eine Solarzelle haben etwas gemeinsam: Sie bestehen aus **Halbleitern**, meist aus **Silicium**. Ein Halbleiter leitet den Strom **schlechter als ein Metall und besser als ein Isolator**. Das Besondere: Seine Leitfähigkeit lässt sich ändern – durch **Wärme**, durch **Licht** und durch gezielte **Verunreinigung** mit fremden Atomen (**Dotierung**).

Die Simulation hat drei Ansichten und eine Übungsansicht.

### Leiter, Halbleiter, Isolator: das Bändermodell

Die Elektronen eines Kristalls haben nicht jede beliebige Energie, sondern liegen in **Bändern**:

- Im **Valenzband** sitzen die Valenzelektronen fest in den Bindungen. Es ist (bei tiefer Temperatur) **voll**.
- Im **Leitungsband** können sich Elektronen **frei bewegen** und Strom leiten. Es ist (fast) **leer**.
- Dazwischen liegt die **Bandlücke**: ein Energiebereich, in dem es für Elektronen keine erlaubten Energien gibt. Ein Elektron muss mindestens diese Energie aufnehmen, um ins Leitungsband zu springen.

| Stoff | Bänder | Bandlücke | Leitfähigkeit |
|---|---|---|---|
| **Leiter** (Kupfer) | überlappen | keine | sehr gut |
| **Halbleiter** (Silicium, Germanium) | getrennt | klein (unter etwa 4 eV, z. B. Silicium 1,12 eV) | wächst mit Wärme und Licht |
| **Isolator** (Quarzglas, Diamant) | getrennt | groß (über 4 eV) | praktisch null |

Springt ein Elektron ins Leitungsband, bleibt im Valenzband ein **Loch** zurück. Elektron und Loch tragen beide zum Strom bei. Das passiert, wenn der Halbleiter **warm** wird oder wenn ein **Photon** (ein Lichtteilchen) auf ihn trifft, dessen Energie **mindestens so groß wie die Bandlücke** ist. Hat das Photon zu wenig Energie, geht das Licht einfach hindurch.

Beim **Metall** ist es umgekehrt: Die Elektronen sind schon frei. Wird es warm, schwingen die Atomrümpfe stärker und bremsen die Elektronen. Die Leitfähigkeit **sinkt** leicht.

### Dotierung: Fremdatome im Kristall

Reines Silicium leitet bei Zimmertemperatur nur wenig. Mit **Dotierung** baut man einzelne Fremdatome in das Gitter ein. Jedes Silicium-Atom hat **4 Valenzelektronen** und bindet sich mit 4 Nachbarn.

- **Phosphor** hat **5** Valenzelektronen. Vier gehen in Bindungen, das fünfte bleibt übrig und ist **frei beweglich**: **n-Dotierung** (n wie negativ), es entstehen freie **Elektronen**.
- **Bor** hat nur **3** Valenzelektronen. Eine Bindung bleibt unvollständig: Es fehlt ein Elektron, ein **Loch**. Ein Nachbarelektron kann hineinspringen, dann wandert das Loch weiter und wirkt wie eine bewegliche **positive** Ladung: **p-Dotierung** (p wie positiv).

Wichtig: Ein dotierter Kristall ist **nicht geladen**. Das Phosphor-Atom bringt zum zusätzlichen Elektron auch eine zusätzliche positive Ladung im Kern mit (15 statt 14 Protonen). Beim Bor fehlt ein Valenzelektron, dafür ist sein Atomrumpf um eine Ladung schwächer positiv (+3 statt +4). Die Ladungsbilanz bleibt null.

### Der p-n-Übergang

Fügt man einen p-Kristall und einen n-Kristall zusammen, treffen sich viele Elektronen (rechts) und viele Löcher (links):

1. Elektronen wandern von der n-Seite zur p-Seite, Löcher in die Gegenrichtung.
2. An der Grenze treffen Elektron und Loch aufeinander und **verschwinden** (Rekombination).
3. Zurück bleiben **fest eingebaute Ionen**: positive (⊕) auf der n-Seite, negative (⊖) auf der p-Seite.
4. Sie erzeugen ein **elektrisches Feld**, das weitere Elektronen und Löcher bremst.

Die Zone ohne freie Ladungsträger heißt **Sperrschicht**.

### Die Solarzelle

Eine Solarzelle ist ein großer p-n-Übergang: oben eine **dünne n-Schicht**, darunter eine **dicke p-Schicht**, außen zwei Kontakte.

1. Ein **Photon** mit genug Energie erzeugt ein **Elektron-Loch-Paar**.
2. Das **Feld der Sperrschicht** trennt das Paar: Elektronen wandern nach oben (n-Seite), Löcher nach unten (p-Seite).
3. Schließt man einen Verbraucher an, fließen die Elektronen **außen** durch ihn zurück: Es fließt **Strom**.

Wie viel Strom und Spannung die Zelle liefert, zeigt die **Kennlinie**. Wichtige Punkte:

- **Kurzschluss:** Der Strom ist am größten, die Spannung ist 0, die Leistung ist 0.
- **Leerlauf** (offener Stromkreis): Die Spannung ist am größten, der Strom ist 0, die Leistung ist 0.
- **Größte Leistung:** Dazwischen gibt es einen Punkt, an dem $P = U \cdot I$ am größten ist.

Der **Wirkungsgrad** ist der Anteil der eingestrahlten Lichtleistung, den die Zelle als elektrische Leistung abgibt. Mehr Licht erhöht den **Strom** deutlich, die **Spannung** kaum.

**Warum ist kein Wirkungsgrad von 100 % möglich?** Jedes Photon liefert höchstens **ein** Elektron mit der Energie der **Bandlücke**. Photonen mit **weniger** Energie gehen hindurch. Bei Photonen mit **mehr** Energie (blaues Licht) wird der Überschuss zu **Wärme**. Bei gleicher Lichtenergie hat rotes Licht mehr Photonen (650/450 ≈ 1,4-mal so viele), und jedes liefert ein Elektron. Blaues Licht ist deshalb nicht besser, nur weil es mehr Energie hat.

### Zahlen und Formeln (vertieftes Niveau)

Die Energie eines Photons und die Grenzwellenlänge für eine Bandlücke $E_g$:

$$E = \frac{h \cdot c}{\lambda} = \frac{1239{,}84\ \text{eV} \cdot \text{nm}}{\lambda} \qquad \lambda_{\text{grenz}} = \frac{h \cdot c}{E_g}$$

- **Silicium:** $E_g = 1{,}12$ eV, Grenzwellenlänge $1107$ nm (nahes Infrarot). Germanium 0,66 eV (1879 nm), Galliumarsenid 1,42 eV (873 nm), Siliciumcarbid 3,26 eV, Diamant 5,47 eV, Quarzglas etwa 9 eV.
- **Photon mit 500 nm:** 2,48 eV. In Silicium nutzbar: $1{,}12 / 2{,}48 \approx 45\ \%$, der Rest (55 %) wird Wärme. **Photon mit 1200 nm:** 1,03 eV, das ist weniger als 1,12 eV: Es geht durch.
- **Anteil angeregter Elektronen** (Modell, nur Bandlücke und Temperatur):

$$n \propto T^{1{,}5} \cdot e^{-E_g / (2kT)} \qquad k = 8{,}617 \cdot 10^{-5}\ \text{eV/K}$$

- **Kupfer:** Der Widerstand steigt um etwa 0,39 % je Kelvin.
- **Solarzelle als ideale Diode:**

$$I = I_L - I_0 \cdot \left(e^{U/U_T} - 1\right) \qquad U_T = \frac{k \cdot T}{e}$$

Der Lichtstrom $I_L$ (gleich dem Kurzschlussstrom) ist zur Lichtstärke proportional. Die Leerlaufspannung folgt aus $I = 0$:

$$U_L = U_T \cdot \ln\left(\frac{I_L}{I_0} + 1\right)$$

- **Modellzelle** (100 cm², 25 °C, $U_T = 25{,}7$ mV): Bei 1000 W/m² ist $I_K = 4{,}00$ A und $U_L = 0{,}680$ V. Größte Leistung: **2,29 W** bei 0,598 V und 3,84 A. Füllfaktor $FF = P_{\max} / (U_L \cdot I_K) = 0{,}843$. Wirkungsgrad $2{,}29\ \text{W} / 10\ \text{W} = 22{,}9\ \%$.
- **Halbe Lichtstärke** (500 W/m²): $I_K = 2{,}00$ A, $U_L = 0{,}662$ V. Der Strom halbiert sich, die Spannung sinkt nur um etwa $U_T \cdot \ln 2 \approx 18$ mV.
- **Heiße Zelle:** Die Leerlaufspannung sinkt im Modell um etwa 2 mV je Kelvin.

Alle Werte sind **Modellwerte** mit Lehrbuch-Bandlücken bei 300 K; echte Zellen weichen etwas ab.

## Bedienung

- **Ansicht** wählen: Leiter, Halbleiter, Isolator; Dotierung und p-n-Übergang; Solarzelle; Üben.
- **Leiter, Halbleiter, Isolator:** Oben den Stoff antippen. Bei **„Erst vermuten“** tippst du zuerst deine Vermutung an, dann **„Erwärmen“**. Du kannst auch die **Temperatur** und **„Licht an“** mit der **Wellenlänge** selbst einstellen. Der Zeiger zeigt die Leitfähigkeit.
- **Dotierung und p-n-Übergang:** Teil **„Dotieren“**: Dotieratom wählen (keins, Phosphor, Bor), Anzahl einstellen, **„Einbauen“**. Bei Bor zeigt **„Loch wandert“** Schritt für Schritt, wie das Loch weiterrückt. Teil **„p-n-Übergang“**: vermuten, dann **„Zusammenfügen“**.
- **Solarzelle:** Teil **„Kennlinie und Leistung“**: **„Licht an“**, dann **Lichtstärke** und **Last** ändern oder ins Diagramm tippen. **„Größte Leistung einstellen“** wählt die beste Last. Teil **„Farbe des Lichts“**: vermuten, **„Licht an“**, dann die **Wellenlänge** ändern; der Balken zeigt, was nutzbar ist und was Wärme wird.
- **Niveau „vertieft“** zeigt Energien in eV, die Grenzwellenlänge, Formeln, den Füllfaktor und die Zelltemperatur.

## Sicherheit

- In der Simulation gibt es keine Gefahrstoffe.
- Bei Versuchen mit **Lampen**: heiße Lampen nicht berühren, nie direkt in starke Lichtquellen schauen.
- **Galliumarsenid** enthält Arsen und ist giftig. Es wird in der Schule nicht verwendet; die Simulation zeigt es nur im Bändermodell.
- Solarzellen und Siliciumscheiben sind spröde; Bruchstücke sind scharfkantig.

## Modellgrenzen

- Das Bänderschema zeigt **keinen Bandverlauf im Kristall**; die Bandverbiegung am p-n-Übergang ist nur angedeutet. Die Höhe der Bandlücke ist im Bild nicht maßstäblich.
- Der Anteil angeregter Elektronen ist ein **Modell** (nur Bandlücke und Temperatur, keine effektiven Massen). Die Leitfähigkeit wird **relativ** angezeigt.
- Licht erhöht die Leitfähigkeit im Modell um einen festen Wert, sobald die Photonen genug Energie haben (Photoleitung); die Lichtstärke wird dabei nicht betrachtet.
- Das Siliciumgitter ist **zweidimensional** gezeichnet; echtes Silicium hat ein räumliches Diamantgitter.
- Die Solarzelle ist eine **ideale Diode** ohne Serien- und Parallelwiderstand und ohne Reflexion; der Lichtstrom ist proportional zur Lichtstärke. Echte Zellen erreichen etwa 20 bis 24 %, Module etwas weniger.
- Im Teil „Farbe“ betrachtet die Simulation **nur ein Photon**; Sonnenlicht ist ein Gemisch aller Wellenlängen.
- Die Temperaturabhängigkeit der Leerlaufspannung ist vereinfacht (etwa −2 mV je Kelvin).
- Der p-n-Übergang zeigt nur wenige Teilchen; die Zahl der verschwindenden Paare ist ein Beispielwert.

## Ausprobieren

1. Vergleiche Kupfer, Silicium und Quarzglas im Bändermodell. [Beispiel laden](?mode=baender&mt=si&tc=25&lt=0&ht=0&ask=0&vb=offen)
2. Vermute: Was passiert mit der Leitfähigkeit von Silicium, wenn man es erwärmt? [Beispiel laden](?mode=baender&mt=si&tc=25&lt=0&ht=0&ask=1&vb=offen)
3. Erwärme Kupfer. Was ist anders als bei Silicium? [Beispiel laden](?mode=baender&mt=cu&tc=150&lt=0&ht=1&ask=0&vb=offen)
4. Beleuchte Silicium mit rotem und infrarotem Licht (1200 nm). Ab welcher Wellenlänge springt ein Elektron? [Beispiel laden](?mode=baender&mt=si&tc=25&lt=1&wl=1200&lvl=vertieft&ht=0&ask=0&vb=offen)
5. Dotiere Silicium mit Phosphor. Wo ist das freie Elektron? [Beispiel laden](?mode=dotierung&tp=dotieren&dp=p&dn=2&dd=1&hs=0&ask=0&vd=offen)
6. Dotiere mit Bor und lass das Loch wandern. [Beispiel laden](?mode=dotierung&tp=dotieren&dp=b&dn=1&dd=1&hs=2&ask=0&vd=offen)
7. Vermute: Wohin wandern die Elektronen, wenn man einen p- und einen n-Kristall zusammenfügt? [Beispiel laden](?mode=dotierung&tp=uebergang&dd=0&ask=1&vd=offen)
8. Stelle die Solarzelle auf die größte Leistung. [Beispiel laden](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=0.16&ct=25&ask=0&vs=offen)
9. Halbiere die Lichtstärke. Was ändert sich bei Strom und Spannung? [Beispiel laden](?mode=solarzelle&sp=kennlinie&on=1&ir=500&ld=0.3&ct=25&ask=0&vs=offen)
10. Vergleiche Kurzschluss (Last 0) und Leerlauf (Last offen). [Beispiel laden](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=0&ct=25&ask=0&vs=offen)
11. Vermute: Ist blaues oder rotes Licht für die Zelle besser? [Beispiel laden](?mode=solarzelle&sp=farbe&on=0&wl=450&ask=1&vs=offen)
12. Erwärme die Zelle auf 75 °C. Was passiert mit der Spannung? [Beispiel laden](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=0.13&ct=75&lvl=vertieft&ask=0&vs=offen)

## Aufgaben

### Aufgabe 1: Leiter, Halbleiter, Isolator

Ordne Kupfer, Silicium und Quarzglas zu: Leiter, Halbleiter oder Isolator? Begründe mit dem Bändermodell. [Aufgabe laden](?mode=baender&mt=cu&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

**Kupfer** ist ein **Leiter**: Valenz- und Leitungsband überlappen, es gibt viele freie Elektronen. **Silicium** ist ein **Halbleiter**: Die Bandlücke ist klein (1,12 eV), Wärme oder Licht lassen Elektronen springen. **Quarzglas** ist ein **Isolator**: Die Bandlücke ist mit etwa 9 eV so groß, dass praktisch kein Elektron springt.

</details>

### Aufgabe 2: Erwärmen

Wie ändert sich die Leitfähigkeit von Silicium beim Erwärmen, wie die von Kupfer? Erkläre den Unterschied. [Aufgabe laden](?mode=baender&mt=si&ask=1&vb=offen&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Bei **Silicium steigt** sie stark: Mehr Elektronen springen über die Bandlücke, es gibt mehr Ladungsträger. Bei **Kupfer sinkt** sie etwas (etwa 0,4 % je Kelvin): Die Elektronen sind schon frei, aber die schwingenden Atomrümpfe stoßen sie öfter. Ein Halbleiter leitet also kalt kaum und warm viel besser, ein Metall umgekehrt.

</details>

### Aufgabe 3: Dotierung

Phosphor hat fünf Valenzelektronen. Welcher Typ entsteht, wenn man Silicium mit Phosphor dotiert? Was ist mit Bor? [Aufgabe laden](?mode=dotierung&tp=dotieren&dp=p&dn=1&dd=0&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Mit **Phosphor** entsteht ein **n-Typ**: Vier Elektronen gehen in Bindungen, das fünfte ist frei beweglich. Mit **Bor** (3 Valenzelektronen) entsteht ein **p-Typ**: Eine Bindung bleibt unvollständig, es entsteht ein **Loch**, das wie eine positive Ladung wandert.

</details>

### Aufgabe 4: Geladen?

Ist ein n-dotierter Kristall negativ geladen? Begründe. [Aufgabe laden](?mode=dotierung&tp=dotieren&dp=p&dn=2&dd=0&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nein, er ist **neutral**. Jedes Phosphor-Atom bringt ein zusätzliches Elektron **und** ein zusätzliches Proton mit (+1 Proton, +1 Elektron). Die Ladungsbilanz bleibt null. Die freien Elektronen machen den Kristall leitfähig, aber nicht geladen.

</details>

### Aufgabe 5: Kennlinie lesen

Stelle 1000 W/m² und 25 °C ein. Lies den Kurzschlussstrom und die Leerlaufspannung der Zelle ab. [Aufgabe laden](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=0&ct=25&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Der **Kurzschlussstrom** ist **4,00 A** (Punkt der Kurve bei $U = 0$). Die **Leerlaufspannung** ist **0,680 V** (Punkt der Kurve bei $I = 0$). Bei halber Lichtstärke sind es 2,00 A und 0,662 V.

</details>

### Aufgabe 6: Weniger Licht

Die Lichtstärke halbiert sich. Was passiert mit dem Strom, was mit der Spannung? [Aufgabe laden](?mode=solarzelle&sp=kennlinie&on=1&ir=500&ld=0.3&ct=25&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Der **Strom halbiert** sich (4,00 A → 2,00 A): Halb so viele Photonen erzeugen halb so viele Elektron-Loch-Paare. Die **Spannung** sinkt nur wenig (0,680 V → 0,662 V, etwa 18 mV). „Doppelt so viel Licht, doppelte Spannung“ stimmt also nicht.

</details>

### Aufgabe 7: Grenzwellenlänge

Galliumarsenid hat die Bandlücke 1,42 eV. Bis zu welcher Wellenlänge kann Licht Elektronen anregen? [Aufgabe laden](?mode=baender&mt=gaas&lt=1&wl=870&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$$\lambda_{\text{grenz}} = \frac{h \cdot c}{E_g} = \frac{1239{,}84\ \text{eV} \cdot \text{nm}}{1{,}42\ \text{eV}} \approx 873\ \text{nm}$$

Längere Wellen (Infrarot) haben zu wenig Energie und gehen hindurch. Zum Vergleich: Silicium 1107 nm.

</details>

### Aufgabe 8: Photonenenergie

Wie viel Energie in eV hat ein Photon mit 620 nm (orange-rot)? Reicht sie für Silicium? [Aufgabe laden](?mode=baender&mt=si&lt=0&wl=620&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$$E = \frac{1239{,}84\ \text{eV} \cdot \text{nm}}{620\ \text{nm}} \approx 2{,}00\ \text{eV}$$

Das ist mehr als die Bandlücke von Silicium (1,12 eV): Es springt ein Elektron ins Leitungsband.

</details>

### Aufgabe 9: Nutzbarer Anteil

Ein Photon mit 700 nm trifft eine Silicium-Zelle. Wie viel Prozent seiner Energie sind höchstens nutzbar? [Aufgabe laden](?mode=solarzelle&sp=farbe&wl=700&on=0&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$E = 1239{,}84 / 700 \approx 1{,}77$ eV. Nutzbar ist nur die Bandlücke: $1{,}12 / 1{,}77 \approx 63\ \%$. Die übrigen 37 % (0,65 eV) werden zu Wärme. Bei 450 nm (2,76 eV) sind es nur 41 %.

</details>

### Aufgabe 10: Leistung

Eine Solarzelle liefert am Arbeitspunkt 0,60 V und 3,80 A. Wie groß ist die Leistung? [Aufgabe laden](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=0.16&ct=25&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$$P = U \cdot I = 0{,}60\ \text{V} \cdot 3{,}80\ \text{A} = 2{,}28\ \text{W}$$

Das liegt dicht an der größten Leistung der Modellzelle (2,29 W bei 0,598 V und 3,84 A).

</details>

### Aufgabe 11: Wirkungsgrad

Eine Zelle mit 100 cm² Fläche liefert 2,29 W bei 1000 W/m². Wie groß ist der Wirkungsgrad? [Aufgabe laden](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=0.16&ct=25&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Eingestrahlt: $1000\ \text{W/m}^2 \cdot 0{,}01\ \text{m}^2 = 10$ W. Wirkungsgrad: $\eta = 2{,}29\ \text{W} / 10\ \text{W} = 22{,}9\ \%$. Das liegt nahe an dem, was Silicium kann: Die Shockley-Queisser-Grenze (theoretisches Maximum einer Zelle mit einem p-n-Übergang) liegt bei Silicium bei etwa 29–33 %, im Labor sind über 26 % erreicht. Der Grund: Photonen unter der Bandlücke gehen durch, der Überschuss darüber wird Wärme.

</details>

### Aufgabe 12: Halbe Lichtstärke, Leerlaufspannung

Bei voller Sonne ist $U_L = 0{,}680$ V. Wie groß ist sie bei halber Lichtstärke? ($U_T = 25{,}7$ mV) [Aufgabe laden](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=10&ct=25&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Der Lichtstrom $I_L$ halbiert sich, $\ln(I_L / I_0)$ sinkt um $\ln 2 = 0{,}693$:

$$\Delta U = -U_T \cdot \ln 2 = -25{,}7\ \text{mV} \cdot 0{,}693 \approx -17{,}8\ \text{mV}$$

$$U_L \approx 0{,}680\ \text{V} - 0{,}018\ \text{V} = 0{,}662\ \text{V}$$

</details>

## Lehrplanbezug

Halbleiter und Solarzelle passen in den Chemieunterricht der Oberstufe (Klassen 11 bis 13) als Wahlthema, meist unter „Solarzellen oder Leuchtmittel“. Je nach Lehrplan gehören dazu:

- Leiter, Halbleiter und Isolator im Bändermodell
- Leitfähigkeit von Metall und Halbleiter bei Temperatur und Licht
- Dotierung mit Elementen der 3. und 5. Hauptgruppe, n- und p-Leitung
- p-n-Übergang und Sperrschicht
- Aufbau und Wirkungsweise der Solarzelle, Kennlinie, Wirkungsgrad
- Energieumwandlung und Grenzen der Nutzung des Sonnenlichts

Diese Simulation behandelt den Schwerpunkt **Solarzellen**.

## Ideen für den Unterricht

- **Vorhersage:** „Erst vermuten“ eingeschaltet lassen. Die Klasse stimmt vor „Erwärmen“, „Zusammenfügen“ und „Licht an“ ab, danach wird verglichen.
- **Realversuch:** Eine kleine Solarzelle mit Messgeräten und Lampe: Strom und Spannung bei Abstand und Abschattung messen. In der Simulation die Last verändern und die Kennlinie vergleichen.
- **Rollenspiel p-n-Übergang:** Die Klasse stellt Elektronen und Löcher dar; an der Grenze „verschwinden“ Paare.
- **Typische Fehlvorstellungen:**
  - „Halbleiter leiten einfach halb so gut wie Metalle.“ – Ein Halbleiter leitet kalt kaum, warm oder beleuchtet viel besser; beim Metall ist es umgekehrt (Ansicht „Leiter, Halbleiter, Isolator“, Erwärmen).
  - „Ein dotierter Kristall ist elektrisch geladen.“ – Phosphor bringt zum Elektron auch ein Proton mit; die Ladungsbilanz zeigt null (Ansicht „Dotierung“).
  - „Ein Loch ist nur eine Lücke und kann nicht wandern.“ – „Loch wandert“ zeigt: Ein Nachbarelektron springt hinein, das Loch rückt weiter und wirkt wie eine positive Ladung.
  - „Doppelt so viel Licht gibt doppelte Spannung.“ – Der Strom verdoppelt sich, die Leerlaufspannung steigt nur um etwa 18 mV (Teil „Kennlinie“).
  - „Blaues Licht ist für die Solarzelle immer besser, weil es mehr Energie hat.“ – Jedes Photon liefert höchstens ein Elektron mit der Energie der Bandlücke; der Überschuss wird Wärme (Teil „Farbe“).
- **Weiterführend:** Leuchtdioden (Umkehrung der Solarzelle), Photovoltaik im Stromnetz, Transistor, Gewinnung von Reinstsilicium.

## Verwandte Simulationen

- Diode im Stromkreis mit Durchlass- und Sperrrichtung, Transistor: [Diode und Transistor](../../../physik/elektrizitaetslehre/diode-und-transistor/)
- Licht als Teilchen und Energie eines Photons: [Photoeffekt](../../../physik/atom-kern-und-quantenphysik/photoeffekt-gegenfeldmethode/)
- Energiestufen und Spektrallinien: [Linienspektren und Energieniveaus](../../../physik/atom-kern-und-quantenphysik/linienspektren-energieniveaus/)
- Freie Elektronen im Metall: [Metallbindung](../../atombau-und-bindung/metallbindung/)
- Solarmodule im Stromnetz: [Energieversorgung](../../../physik/elektrizitaetslehre/energieversorgung-kraftwerke-strommix/)
