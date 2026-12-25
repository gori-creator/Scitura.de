## Worum geht es?

Elektrische und magnetische Felder üben Kräfte auf geladene Teilchen aus. Damit kann man Teilchen beschleunigen, ablenken, sortieren und sogar ihre Ladung bestimmen. Zwei Regeln tragen fast alles:

- Das **elektrische Feld** übt die Kraft $\vec F = q \vec E$ aus. Bei positiver Ladung zeigt sie in Feldrichtung (von Plus nach Minus), bei negativer Ladung entgegengesetzt. Es kann Teilchen schneller oder langsamer machen.
- Das **Magnetfeld** übt auf bewegte Ladungen die **Lorentzkraft** $F = q v B$ aus (hier für $\vec v \perp \vec B$). Sie steht immer senkrecht zur Bewegung: Sie lenkt, ändert aber den Betrag der Geschwindigkeit nicht.

### Beschleunigung im Längsfeld

In einer **Elektronenkanone** treten Elektronen aus einer Glühkathode aus und werden zur Anode hin beschleunigt. Die elektrische Energie wird zu Bewegungsenergie:

$$
e \cdot U_B = \frac{1}{2} m v^2 \qquad\Rightarrow\qquad v = \sqrt{\frac{2 e U_B}{m}}
$$

Bei 1000 V sind Elektronen rund $1{,}9 \cdot 10^7\,\text{m/s}$ schnell, etwa 6 % der Lichtgeschwindigkeit. Vierfache Spannung bedeutet nur die doppelte Geschwindigkeit.

**Grenze der Rechnung:** Die Formel ist nichtrelativistisch. Genauer gilt $\gamma = 1 + \frac{eU_B}{mc^2}$ und $v = c\sqrt{1 - 1/\gamma^2}$. Ab etwa 7 kV liegt die einfache Formel bei Elektronen um mehr als 1 % zu hoch; bei 511 kV ergäbe sie sogar mehr als Lichtgeschwindigkeit, was unmöglich ist.

### Ablenkung im Querfeld

Fliegt der Strahl zwischen zwei geladenen Platten hindurch, wirkt eine konstante Kraft quer zur Flugrichtung. Die Bahn ist wie beim waagrechten Wurf eine **Parabel**; danach fliegt das Teilchen geradeaus zum Schirm:

$$
y = \frac{U_y}{4 \, d \, U_B} \cdot x^2
$$

In dieser Formel stehen weder Masse noch Ladung: Bei gleicher Beschleunigungs- und Ablenkspannung werden Elektron, Proton und Alphateilchen **gleich weit** abgelenkt. Nur das Vorzeichen der Ladung legt die Richtung fest. (Für positive Teilchen muss die Kanone umgepolt werden.)

### Millikan-Versuch

Ein winziges geladenes Öltröpfchen schwebt im Kondensator, wenn die elektrische Kraft genau die Gewichtskraft ausgleicht: $q \cdot \frac{U}{d} = m \cdot g$. Robert Millikan und seine Mitarbeiter fanden um 1910, dass die Ladung immer ein **ganzzahliges Vielfaches** der **Elementarladung** $e = 1{,}602 \cdot 10^{-19}\,\text{C}$ ist. Die Messreihe in der Simulation sind Modelldaten mit kleinen Messfehlern; Luftreibung und Auftrieb sind vernachlässigt.

### Zyklotron

Im Magnetfeld bewegen sich geladene Teilchen auf Kreisbahnen mit $r = \frac{m v}{q B}$. Im **Zyklotron** werden Protonen beschleunigt, **aber nur im Spalt** zwischen den beiden „Duanten“ durch ein elektrisches Feld. Die Bahn wird dadurch immer größer, doch jede halbe Runde dauert gleich lang, $t = \frac{\pi m}{q B}$. Darum reicht eine Wechselspannung mit fester Frequenz $f = \frac{qB}{2\pi m}$.

Grenze: Sehr schnelle Teilchen haben eine größere relativistische Masse, die Umläufe geraten aus dem Takt. Bei Protonen sind das bei 2 T und 0,5 m Radius bereits einige Prozent. Größere Beschleuniger passen deshalb die Frequenz oder das Feld an.

### Hall-Effekt

Fließt Strom durch ein Plättchen im Magnetfeld, werden die Ladungsträger zur Seite gedrückt. Dort sammeln sie sich, und quer zum Strom entsteht die **Hall-Spannung**

$$
U_H = \frac{B \cdot I}{n \cdot e \cdot d}
$$

Elektronen fließen entgegen der technischen Stromrichtung, „Löcher“ (positive Ladungsträger in p-dotierten Halbleitern) in Stromrichtung. Beide werden zur **selben** Seite gedrückt, deshalb hat die Hall-Spannung je nach Trägerart ein anderes Vorzeichen. In Metallen ist $n$ sehr groß und die Spannung winzig; **Hall-Sonden** bestehen aus Halbleitern.

### Massenspektrometer

Zuerst lässt ein **Geschwindigkeitsfilter** (Wien-Filter: gekreuzte elektrische und magnetische Felder) nur Ionen mit $v = \frac{E}{B_1}$ durch. Danach fliegen sie im Magnetfeld auf einem Halbkreis mit $r = \frac{m \cdot v}{q \cdot B}$, schwere Ionen auf einem größeren. So trennt man Isotope. Bei Uran unterscheiden sich U-235 und U-238 nur um gut 1 % in der Masse; das macht die Anreicherung aufwendig. Die Chemie nutzt das Verfahren zur Stoffbestimmung, siehe [Massenspektrometrie](../../../chemie/atombau-und-bindung/massenspektrometrie/).

### Schraubenbahn und Polarlicht

Fliegt ein geladenes Teilchen schräg zum Magnetfeld, wirkt die Lorentzkraft nur auf den Teil der Geschwindigkeit quer zum Feld. Das Teilchen kreist und bewegt sich zugleich längs der Feldlinien weiter: eine **Schraubenbahn**. Das Erdmagnetfeld führt so Elektronen und Protonen zu den Polargebieten. Die Teilchen stammen ursprünglich vom Sonnenwind und werden in der Magnetosphäre beschleunigt. Treffen sie auf Luftteilchen, leuchtet die Atmosphäre: das **Polarlicht**. In der Simulation sind Feld und Geschwindigkeit stark vereinfacht; das Erdfeld ist viel schwächer und nimmt zu den Polen hin zu.

### Fadenstrahlrohr: die spezifische Ladung e/m

Im Fadenstrahlrohr werden Elektronen mit der Spannung $U$ beschleunigt und fliegen dann im Magnetfeld zweier Helmholtzspulen, senkrecht zum Feld. Die Lorentzkraft zwingt sie auf einen Kreis, ein wenig Gas im Kolben macht die Bahn sichtbar. Aus $e v B = \frac{m v^2}{r}$ und $e U = \frac{1}{2} m v^2$ folgt

$$
\frac{e}{m} = \frac{2U}{B^2 r^2} \approx 1{,}76 \cdot 10^{11}\,\text{C/kg}
$$

Trägt man $r^2$ über $U$ auf, entsteht eine Ursprungsgerade mit der Steigung $\frac{2m}{eB^2}$. Mehr dazu: [Lorentzkraft und Fadenstrahlrohr](../lorentzkraft-fadenstrahlrohr/).

### Oszilloskop

In der Braun’schen Röhre lenken zwei Plattenpaare den Elektronenstrahl waagerecht und senkrecht ab. Mit einer **Zeitablenkung** (Sägezahn in x-Richtung) zeigt der Schirm, wie sich eine Spannung mit der Zeit ändert. Legt man an beide Plattenpaare Sinusspannungen, entstehen **Lissajous-Figuren**.

## Drei typische Fehlvorstellungen

1. **„Das Magnetfeld macht Teilchen schneller.“** Die Lorentzkraft steht senkrecht zur Bewegung und verrichtet keine Arbeit. In der Schraubenbahn bleibt die Linie für $|v|$ waagerecht, und im Zyklotron steigt die Energie nur in Stufen beim Spaltdurchgang.
2. **„Schnellere Teilchen brauchen im Zyklotron länger für eine Runde.“** Der Weg wird länger, aber die Geschwindigkeit wächst im gleichen Maß. Die Zeit je halber Runde bleibt gleich.
3. **„Schwere Teilchen werden schwächer abgelenkt.“** Bei gleicher Beschleunigungsspannung hängt die Ablenkung zwischen den Platten nicht von der Masse ab.

## Ausprobieren

- [Elektronenkanone](?mode=laengs&Ua=1000) und [5 kV](?mode=laengs&Ua=5000): Ab welcher Spannung trennen sich die beiden Kurven sichtbar?
- [Ablenkung](?mode=quer&Ua=1000&Ud=100&teil=e): Wechsle zum [Proton](?mode=quer&Ua=1000&Ud=100&teil=p). Verdopple $U_y$, dann $U_B$.
- [Millikan](?mode=millikan&n=3): Finde die Schwebespannung.
- [Zyklotron](?mode=zyklotron&B=1&Uz=20&um=10): Lies die Treppe der Energie ab.
- [Hall-Effekt](?mode=hall&stoff=hl&tr=n&B=0.5&I=1): Wechsle zu [Löchern](?mode=hall&stoff=hl&tr=p&B=0.5&I=1) und zu [Kupfer](?mode=hall&stoff=cu&B=1&I=5).
- [Chlor-Isotope](?mode=spektro&probe=chlor&B2=0.5&ef=20) und [Uran](?mode=spektro&probe=uran&B2=1.5&ef=20): Wie weit liegen die Auftreffpunkte auseinander?
- [Schraubenbahn](?mode=spirale&al=60&B=1&teil=e): Verändere den Winkel von 0° bis 90°.
- [Fadenstrahlrohr](?mode=faden&uf=200&ih=1.5): Verändere Spannung und Spulenstrom. Bleibt e/m gleich?
- [Oszilloskop](?mode=oszi&osaw=1&fr=2&ay=0.8) und [Lissajous-Acht](?mode=oszi&osaw=0&fr=2&ph=0&ay=1): Drücke Start.
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten auf zwei Niveaus mit Punktestand.

## Aufgaben

**1. Elektronengeschwindigkeit.** Wie schnell ist ein Elektron nach 1000 V ($m_e = 9{,}11 \cdot 10^{-31}\,\text{kg}$)? [Aufgabe laden](?mode=laengs&Ua=1000&_hide=1)

<details><summary>Lösung anzeigen</summary>

$v = \sqrt{\frac{2 \cdot 1{,}602 \cdot 10^{-19} \cdot 1000}{9{,}11 \cdot 10^{-31}}}\,\tfrac{\text{m}}{\text{s}} \approx 1{,}9 \cdot 10^7\,\tfrac{\text{m}}{\text{s}}$, etwa 6 % der Lichtgeschwindigkeit.

</details>

**2. Ablenkung.** Plattenlänge 5 cm, Abstand 2 cm, $U_B = 1000\,\text{V}$, $U_y = 100\,\text{V}$. Wie weit wird der Strahl am Ende der Platten abgelenkt? [Aufgabe laden](?mode=quer&Ua=1000&Ud=100&teil=e&_hide=1)

<details><summary>Lösung anzeigen</summary>

$y = \frac{100 \cdot 0{,}05^2}{4 \cdot 0{,}02 \cdot 1000}\,\text{m} \approx 3{,}1\,\text{mm}$. Am Schirm, 15 cm hinter den Platten, sind es $y \cdot (1 + 2 \cdot 15/5) \approx 22\,\text{mm}$.

</details>

**3. Millikan.** Ein Tröpfchen mit $m = 1{,}88 \cdot 10^{-15}\,\text{kg}$ schwebt bei 192 V zwischen Platten im Abstand 5 mm. Wie viele Elementarladungen trägt es? [Aufgabe laden](?mode=millikan&n=3&_hide=1)

<details><summary>Lösung anzeigen</summary>

$q = \frac{m g d}{U} = \frac{1{,}88 \cdot 10^{-15} \cdot 9{,}81 \cdot 0{,}005}{192}\,\text{C} \approx 4{,}8 \cdot 10^{-19}\,\text{C} \approx 3e$.

</details>

**4. Hall-Sonde.** Warum ist die Hall-Spannung in Kupfer viel kleiner als in einem Halbleiter? [Aufgabe laden](?mode=hall&stoff=cu&_hide=1)

<details><summary>Lösung anzeigen</summary>

Kupfer hat etwa $8{,}5 \cdot 10^{28}$ freie Elektronen pro m³, der Halbleiter im Modell nur $10^{22}$. Bei gleichem Strom müssen sich die wenigen Ladungsträger im Halbleiter viel schneller bewegen; die Lorentzkraft und damit $U_H$ sind entsprechend größer.

</details>

**5. Isotope trennen.** Chlor-35- und Chlor-37-Ionen (einfach geladen) fliegen mit $v = 10^5\,\text{m/s}$ in ein Magnetfeld mit $B = 0{,}5\,\text{T}$. Wie weit liegen ihre Auftreffpunkte auseinander? [Aufgabe laden](?mode=spektro&probe=chlor&B2=0.5&ef=20&_hide=1)

<details><summary>Lösung anzeigen</summary>

$r = \frac{m v}{e B}$ mit $m = A \cdot 1{,}66 \cdot 10^{-27}\,\text{kg}$: $r_{35} \approx 7{,}25\,\text{cm}$, $r_{37} \approx 7{,}67\,\text{cm}$. Die Auftreffpunkte liegen bei $2r$, also etwa $0{,}83\,\text{cm}$ auseinander.

</details>

**6. Zyklotron.** Protonen kreisen bei $B = 1\,\text{T}$. Mit welcher Frequenz muss die Wechselspannung arbeiten, und wie ändert sie sich, wenn die Protonen schneller werden? [Aufgabe laden](?mode=zyklotron&B=1&Uz=20&um=10&_hide=1)

<details><summary>Lösung anzeigen</summary>

$f = \frac{e B}{2\pi m_p} \approx 15\,\text{MHz}$. Solange die Geschwindigkeit klein gegen die Lichtgeschwindigkeit ist, ändert sie sich nicht.

</details>

## Ideen für den Unterricht

- **Vorhersagen vor dem Umschalten:** Die Klasse tippt, ob das Proton stärker oder schwächer abgelenkt wird als das Elektron, dann prüft sie es in der Ansicht „Ablenkung im Querfeld“.
- **Versuch:** Elektronenstrahl im Fadenstrahlrohr oder in der Ablenkröhre beobachten; mit einer Hall-Sonde das [Magnetfeld einer Spule](../magnetfeld-leiter-spule/) ausmessen.
- **Messreihe:** In der Ansicht „Fadenstrahlrohr“ $r^2$ über $U$ auswerten und $e/m$ aus der Steigung bestimmen.
- **Vernetzung:** Plattenkondensator und Feld bei [Kondensator](../kondensator-laden-entladen/) und [Feldlinien](../feldlinien-punktladungen/), Welleneigenschaft der Elektronen bei der [Elektronenbeugung](../../atom-kern-und-quantenphysik/elektronenbeugung-graphit/), Teilchen und Beschleuniger beim [Standardmodell](../../atom-kern-und-quantenphysik/standardmodell-quarks-paarbildung/).
- **Geschichte:** Millikans Messung der Elementarladung und die Diskussion um seine Daten.
