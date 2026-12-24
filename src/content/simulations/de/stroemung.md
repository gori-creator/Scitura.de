---
description: "Strömung: Engstelle, Bernoulli, Ausfluss, Tragflügel, Luftwiderstand sowie laminare und turbulente Strömung zum Ausprobieren, mit Aufgaben in zwei Niveaus."
---

**Sicherheit:** Versuche mit Wasser nur dort, wo es nass werden darf; Löcher in Flaschen bohrt eine erwachsene Person. Wirbel und Sog in Flüssen, Wehren und Abflüssen sind lebensgefährlich – dort nie baden oder spielen.

## Worum geht es?

Wasser im Gartenschlauch, Wind zwischen Häusern, Luft an einem Flugzeugflügel: Überall strömen Flüssigkeiten oder Gase. Wenige Regeln erklären erstaunlich viel davon.

## Engstelle: was hineinfließt, fließt auch heraus

Wasser lässt sich kaum zusammendrücken. Durch jeden Querschnitt eines Rohrs fließt deshalb in jeder Sekunde **gleich viel**. Ist eine Stelle enger, muss das Wasser dort schneller sein. Das kennst du vom Daumen auf dem Gartenschlauch: Es kommt nicht mehr Wasser heraus, aber es schießt weiter.

Mit Formeln ist das die **Kontinuitätsgleichung**

$$A_1 \cdot v_1 = A_2 \cdot v_2 = Q$$

mit der Querschnittsfläche $A$, der Geschwindigkeit $v$ und dem **Volumenstrom** $Q$ (Liter je Sekunde). Halbe Fläche bedeutet doppelte Geschwindigkeit, halber Durchmesser vierfache.

[Einstieg ohne Formeln](?mode=engstelle&v1=0.5&d=2&eng=25&lv=einfach) · [Mit Zahlen](?mode=engstelle&v1=0.8&d=2.5&eng=20&lv=genau)

## Bernoulli: schneller heißt weniger Druck

Damit das Wasser in die Engstelle hinein schneller wird, muss vorn mehr Druck herrschen als in der Engstelle. Der kleine Druck ist die Folge der Beschleunigung. Ohne Reibung gilt für die Wasserhöhen in den Steigrohren

$$h_1 + \frac{v_1^2}{2g} = h_2 + \frac{v_2^2}{2g}$$

oder mit Drücken im waagerechten Rohr $p_1 + \tfrac12 \rho v_1^2 = p_2 + \tfrac12 \rho v_2^2$.

Die einfache Gleichung gilt nur,

- wenn **keine Reibung** auftritt,
- **entlang einer Stromlinie**,
- bei **gleichbleibender Dichte**,
- in einer **stationären** Strömung (nichts ändert sich mit der Zeit).

Mit Reibung geht unterwegs Druckhöhe verloren; der Schalter „Mit Reibung“ zeigt das.

Fällt der Druck in der Engstelle unter den Luftdruck, drückt die Luft von außen durch eine Öffnung hinein: So arbeiten Wasserstrahlpumpe und Zerstäuber. Ein Unterdruck „saugt“ dabei nicht selbst, der höhere Außendruck schiebt. Würde der Druck unter den **Dampfdruck** des Wassers fallen, verdampft das Wasser schlagartig zu Blasen (**Kavitation**). Die Blasen fallen wieder in sich zusammen und können Schiffsschrauben und Pumpen beschädigen.

[Drei Steigrohre](?mode=bernoulli&bv=0.5&be=30&h1=80&bs=hoehen) · [Höhen addieren](?mode=bernoulli&bv=0.8&be=30&h1=100&bs=energie) · [Kavitation](?mode=bernoulli&bv=2.5&be=10&h1=50&bs=hoehen)

## Ausfluss und Wurfweite

Aus einem Loch unter der Wasseroberfläche schießt Wasser mit der Geschwindigkeit (**Torricelli**)

$$v = \sqrt{2 g h},$$

wobei $h$ die Höhe des Wassers über dem Loch ist – genauso schnell wie ein Tropfen nach einem Fall um $h$. Danach fliegt der Strahl wie beim waagerechten Wurf. Mit der Höhe $y$ des Lochs über dem Boden ist die Wurfweite ohne Reibung

$$w = 2 \sqrt{h \cdot y}.$$

Am weitesten kommt der Strahl aus halber Höhe des Wasserstands, nicht der unterste. Ein echter Strahl ist etwas langsamer und schnürt sich ein. Läuft der Behälter leer, sinkt $h$ und der Strahl wird schwächer. Den ruhenden Wasserdruck selbst behandelt [Druck: Kraft pro Fläche, Hydraulik, Wasser- und Luftdruck](../druck-hydraulik-luftdruck/).

[Drei Löcher](?mode=ausfluss&tp=1&ly=50&dl=10&h3=1) · [Behälter läuft leer](?mode=ausfluss&tp=1.2&ly=10&dl=20&st=1&nf=0)

## Der Tragflügel

Ein Flügel ist leicht schräg angestellt (**Anstellwinkel** $\alpha$) und oft gewölbt. Er lenkt die Luft nach unten um. Nach den Newtonschen Gesetzen wirkt dabei auf den Flügel eine Gegenkraft nach oben: Die Kraft ist gleich der je Sekunde umgelenkten Luftmasse mal ihrer Abwärtsgeschwindigkeit,

$$F_A = \dot m \cdot w.$$

Zugleich entsteht am Flügel eine **Druckverteilung**: oben Unterdruck, unten (etwas) Überdruck. Beide Beschreibungen sind zwei Seiten desselben Vorgangs. Die Auftriebskraft lässt sich mit dem **Auftriebsbeiwert** $c_A$ schreiben:

$$F_A = \tfrac12 \rho v^2 A \, c_A$$

mit der Luftdichte $\rho \approx 1{,}2\,\text{kg/m}^3$ und der Flügelfläche $A$.

**Falsche Erklärung:** „Oben ist der Weg länger, und die Luft muss gleichzeitig mit der unteren hinten ankommen.“ Es gibt kein solches Gesetz. Die Rechnung zeigt: Die oberen Teilchen kommen **früher** an. Außerdem trägt auch ein symmetrisches Profil ohne Wölbung, und ein Kunstflugzeug kann auf dem Rücken fliegen.

Bei sehr großem Anstellwinkel kann die Luft der Oberseite nicht mehr folgen: Die Strömung reißt ab und verwirbelt, der Auftrieb bricht ein (**Strömungsabriss**).

[Stromlinien](?mode=fluegel&fs=stromlinien&v=40&al=6) · [Druckverteilung](?mode=fluegel&fs=druck&v=40&al=8) · [Umlenkung](?mode=fluegel&fs=kraft&v=40&al=6) · [Symmetrisches Profil](?mode=fluegel&fs=stromlinien&al=8&sym=1) · [Abriss](?mode=fluegel&v=30&al=21)

## Luftwiderstand

Wer sich durch Luft bewegt, muss Luft zur Seite schieben. Für schnelle Körper gilt

$$F_W = \tfrac12 \rho \, c_W A \, v^2.$$

$A$ ist die Stirnfläche, $c_W$ der **Widerstandsbeiwert**: eine flache Platte liegt etwa bei 1,2, eine Tropfenform nur bei etwa 0,1. Weil Leistung gleich Kraft mal Geschwindigkeit ist, wächst die Leistung gegen den Luftwiderstand mit $v^3$: Doppelte Geschwindigkeit braucht achtmal so viel. Bei Fahrzeugen kommt der Rollwiderstand hinzu, der kaum vom Tempo abhängt.

Fällt ein Körper lange genug, wird der Widerstand so groß wie die Gewichtskraft. Dann ändert sich die Geschwindigkeit nicht mehr (**Endgeschwindigkeit**). Die Fallbewegung selbst findest du in [Freier Fall](../freier-fall/), die Energiebetrachtung in [Energieerhaltung](../energieerhaltung-achterbahn/), Windräder in [Energieversorgung](../../elektrizitaetslehre/energieversorgung-kraftwerke-strommix/).

[Radfahrer](?mode=widerstand&wt=fahrt&kp=aufrecht&kv=20) · [Doppelt so schnell](?mode=widerstand&wt=fahrt&kp=auto&kv=60&gp=leistung&dv=1) · [Fallschirm](?mode=widerstand&wt=fall&mf=90&sa=40) · [Körperformen](?mode=widerstand&wt=form&kv=100&fz=0.5)

## Laminar und turbulent

Langsame Strömungen in dünnen Rohren sind **laminar**: Schichten gleiten aneinander vorbei, in der Mitte am schnellsten (das Profil ist eine Parabel, in der Mitte doppelt so schnell wie im Mittel). Schnelle Strömungen in dicken Rohren werden **turbulent**: Wirbel mischen alles, das Profil ist flacher. Entscheidend ist die **Reynolds-Zahl**

$$Re = \frac{v \cdot d}{\nu}$$

mit dem Durchmesser $d$ und der Zähigkeit $\nu$ (Wasser etwa $1\,\text{mm}^2/\text{s}$). Bei Rohren liegt der Übergang **ungefähr zwischen 2300 und 4000**. Das ist ein Bereich und keine scharfe Grenze: In sehr störungsfreien Versuchen bleibt die Strömung auch weit darüber laminar. Honig ist so zäh, dass er selbst bei schnellem Fließen ruhig bleibt.

[Farbfaden bleibt glatt](?mode=laminar&fl=wasser&rv=0.1&rd=10) · [Faden zerreißt](?mode=laminar&fl=wasser&rv=0.8&rd=20) · [Honig](?mode=laminar&fl=honig&rv=1&rd=20)

## Was die Simulation vereinfacht

- Die Stromlinien am Flügel stammen aus einem reibungsfreien Modell (Joukowski-Profil mit Kutta-Bedingung). Echte Flügel erreichen wegen der Reibung etwa drei Viertel davon; damit rechnet die Simulation. Der Abriss ab 15° ist nur nachgebildet.
- Die Impulsrechnung nimmt eine elliptische Auftriebsverteilung an.
- Im Rohr bleiben Verluste an Verengung und Erweiterung unberücksichtigt.
- Die Werte für $c_W$, Stirnflächen, Rollwiderstand und Zähigkeiten sind gerundete Richtwerte.

## Ausprobieren

1. Mach die Engstelle halb so groß. Wie ändert sich die Geschwindigkeit dort? [Laden](?mode=engstelle&v1=0.5&d=2&eng=50&lv=genau)
2. Sage voraus, welche Säule am niedrigsten ist, und prüfe. [Laden](?mode=bernoulli&bv=0.5&be=30&h1=80)
3. Schalte die Vermutung „Stau erhöht den Druck“ ein und vergleiche. [Laden](?mode=bernoulli&bv=0.5&be=25&h1=80&vm=1)
4. Wo muss das Loch sein, damit der Strahl am weitesten fliegt? [Laden](?mode=ausfluss&tp=1&ly=30&dl=10)
5. Erhöhe den Anstellwinkel, bis der Flügel abreißt. Bei welchem Winkel trägt er am meisten? [Laden](?mode=fluegel&v=40&al=2)
6. Schalte beim Auto auf Leistung und verdopple die Geschwindigkeit. [Laden](?mode=widerstand&wt=fahrt&kp=auto&kv=50&gp=leistung&dv=1)
7. Stelle Wasser und Glyzerin gleich schnell ein. Was unterscheidet den Farbfaden? [Laden](?mode=laminar&fl=wasser&rv=0.5&rd=20)

## Aufgaben

**1. Gartenschlauch.** Ein Schlauch mit 2 cm Durchmesser führt Wasser mit 0,5 m/s. Der Daumen verengt die Öffnung auf 10 % der Fläche. Wie schnell spritzt das Wasser heraus, und wie lange dauert es, einen 10-L-Eimer zu füllen? [Aufgabe laden](?mode=engstelle&v1=0.5&d=2&eng=10&lv=genau&_hide=1)

<details><summary>Lösung anzeigen</summary>

$v_2 = v_1 \cdot A_1 / A_2 = 0{,}5\,\text{m/s} \cdot 10 = 5\,\text{m/s}$. Der Volumenstrom ändert sich nicht: $Q = \pi \cdot (1\,\text{cm})^2 \cdot 50\,\text{cm/s} \approx 157\,\text{cm}^3/\text{s}$, also $10\,\text{L} / Q \approx 64\,\text{s}$.

</details>

**2. Druckunterschied.** Wasser fließt mit 0,5 m/s in eine Engstelle mit einem Viertel der Fläche. Die erste Wassersäule ist 80 cm hoch. Wie hoch steht sie in der Engstelle? [Aufgabe laden](?mode=bernoulli&bv=0.5&be=25&h1=80&_hide=1)

<details><summary>Lösung anzeigen</summary>

$v_2 = 2\,\text{m/s}$. $h_1 - h_2 = (v_2^2 - v_1^2)/(2g) = (4 - 0{,}25)/19{,}62\,\text{m} \approx 19{,}1\,\text{cm}$, also $h_2 \approx 60{,}9\,\text{cm}$.

</details>

**3. Strahl aus der Flasche.** Der Wasserstand ist 1 m über dem Boden, das Loch 20 cm über dem Boden. Wie schnell ist der Strahl und wie weit fliegt er (ohne Reibung)? [Aufgabe laden](?mode=ausfluss&tp=1&ly=20&dl=10&_hide=1)

<details><summary>Lösung anzeigen</summary>

$h = 0{,}8\,\text{m}$, $v = \sqrt{2 \cdot 9{,}81 \cdot 0{,}8}\,\text{m/s} \approx 3{,}96\,\text{m/s}$. $w = 2\sqrt{h \cdot y} = 2\sqrt{0{,}8 \cdot 0{,}2}\,\text{m} = 0{,}80\,\text{m}$.

</details>

**4. Kleinflugzeug.** Flügelfläche 16 m², $c_A \approx 0{,}9$ (etwa der Wert bei 6° in der Simulation), Geschwindigkeit 40 m/s. Welche Masse kann der Flügel im Geradeausflug tragen? [Aufgabe laden](?mode=fluegel&fs=kraft&v=40&al=6&_hide=1)

<details><summary>Lösung anzeigen</summary>

$F_A = \tfrac12 \cdot 1{,}2 \cdot 40^2 \cdot 16 \cdot 0{,}9\,\text{N} \approx 13{,}8\,\text{kN}$, das entspricht $m = F_A/g \approx 1400\,\text{kg}$.

</details>

**5. Autofahrt.** Ein Auto mit $c_W = 0{,}3$ und $A = 2{,}2\,\text{m}^2$ fährt 100 km/h. Wie groß sind Luftwiderstand und die dafür nötige Leistung? Was passiert bei 200 km/h? [Aufgabe laden](?mode=widerstand&wt=fahrt&kp=auto&kv=100&_hide=1)

<details><summary>Lösung anzeigen</summary>

$v \approx 27{,}8\,\text{m/s}$, $F_W = \tfrac12 \cdot 1{,}2 \cdot 0{,}3 \cdot 2{,}2 \cdot 27{,}8^2\,\text{N} \approx 306\,\text{N}$, $P = F_W v \approx 8{,}5\,\text{kW}$. Bei doppelter Geschwindigkeit ist die Kraft viermal so groß (etwa 1220 N) und die Leistung achtmal (etwa 68 kW).

</details>

**6. Fallschirm.** Eine Person wiegt mit Ausrüstung 90 kg, der Schirm hat 40 m² und $c_W = 1{,}33$. Mit welcher Geschwindigkeit sinkt sie gleichmäßig? [Aufgabe laden](?mode=widerstand&wt=fall&mf=90&sa=40&_hide=1)

<details><summary>Lösung anzeigen</summary>

$m g = \tfrac12 \rho c_W A v^2 \Rightarrow v = \sqrt{2 \cdot 90 \cdot 9{,}81 / (1{,}2 \cdot 1{,}33 \cdot 40)}\,\text{m/s} \approx 5{,}3\,\text{m/s}$ (etwa 19 km/h).

</details>

**7. Laminar oder turbulent?** Wasser fließt mit 0,8 m/s durch ein Rohr mit 2 cm Durchmesser. [Aufgabe laden](?mode=laminar&fl=wasser&rv=0.8&rd=20&_hide=1)

<details><summary>Lösung anzeigen</summary>

$Re = 0{,}8 \cdot 0{,}02 / 10^{-6} = 16\,000$ – weit über 4000, also turbulent.

</details>

Weitere Aufgaben gibt es in der Ansicht [Üben](?mode=ueben&qn=1).

## Für Lehrkräfte

**Typische Fehlvorstellungen**, die die Simulation sichtbar widerlegt:

- „Die Luft oben und unten trifft sich hinten wieder.“ (Flügel, Stromlinien und Laufzeiten)
- „In der Engstelle staut sich das Wasser, also ist der Druck größer.“ (Bernoulli, Schalter „Vermutung“)
- „Der unterste Strahl spritzt am weitesten.“ (Ausfluss, drei Löcher)
- „Doppelte Geschwindigkeit, doppelte Leistung.“ (Luftwiderstand)
- „Ohne gewölbte Oberseite kein Auftrieb.“ (symmetrisches Profil)
- „Turbulent ist jede schnelle Strömung.“ (Honig gegen Wasser)

**Ideen für den Unterricht:** Gartenschlauch mit Messbecher und Stoppuhr (Volumenstrom); Flasche mit drei Löchern auf einem Tisch mit Messband; Rauch eines ausgeblasenen Räucherstäbchens (nur mit Aufsicht, lüften); Papiertrichter verschiedener Masse fallen lassen und Endgeschwindigkeit vergleichen.

**Reihenfolge:** Für jüngere Klassen zuerst „ohne Formeln“, dann Steigrohre und Löcher. Oberstufe: Höhen addieren, Bedingungen der Bernoulli-Gleichung, Impulsbilanz am Flügel und Reynolds-Zahl.
