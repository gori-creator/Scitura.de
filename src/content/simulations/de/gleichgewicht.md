---
description: "Chemisches Gleichgewicht: dynamisches Gleichgewicht im Teilchenmodell und im Stechheber-Versuch, Hin- und Rückreaktion, Massenwirkungsgesetz, K_c und Reaktionsquotient Q, Katalysator, Übungsaufgaben."
---

## Worum geht es?

Viele Reaktionen laufen nicht vollständig ab. Mischt man Essigsäure und Ethanol, entsteht Essigsäureethylester und Wasser – aber auch nach Tagen ist noch Säure und Alkohol übrig. Umgekehrt zerfällt der Ester mit Wasser wieder teilweise in Säure und Alkohol. Beide Reaktionen laufen nebeneinander:

$$\text{CH}_3\text{COOH} + \text{C}_2\text{H}_5\text{OH} \rightleftharpoons \text{CH}_3\text{COOC}_2\text{H}_5 + \text{H}_2\text{O}$$

Der Doppelpfeil ⇌ bedeutet: **Hinreaktion** (nach rechts) und **Rückreaktion** (nach links) finden gleichzeitig statt. Nach einiger Zeit ändern sich die Konzentrationen nicht mehr. Das System ist im **chemischen Gleichgewicht**.

### Kennzeichen des chemischen Gleichgewichts

- **Geschlossenes System:** Kein Stoff kommt hinzu oder geht verloren (bei Gasen: verschlossenes Gefäß).
- **Konzentrationen bleiben gleich** – von außen sieht man keine Veränderung mehr.
- **Dynamisch:** Die Reaktionen hören nicht auf. Hin- und Rückreaktion laufen gleich schnell: v(hin) = v(rück). Pro Sekunde entstehen so viele Produktteilchen, wie zerfallen.
- **Von beiden Seiten erreichbar:** Ob man mit den Edukten oder mit den Produkten startet – bei gleicher Temperatur und gleicher Stoffmenge stellt sich dieselbe Zusammensetzung ein.
- **Gleichgewicht heißt nicht „halb-halb“:** Die Konzentrationen von Edukten und Produkten sind im Gleichgewicht meist verschieden.

### Das Teilchenmodell

Im Modus **Teilchen** fliegen Teilchen A, B, C und D in einem Kasten. Trifft ein A ein B, entsteht mit einer bestimmten Chance ein Paar C + D (Hinreaktion). Trifft ein C ein D, kann wieder A + B entstehen (Rückreaktion). Am Anfang gibt es nur A und B: Es laufen nur Hinreaktionen. Je mehr C und D entstehen, desto öfter treffen sie sich – die Rückreaktion wird häufiger, die Hinreaktion seltener. Schließlich schwanken die Zahlen nur noch um einen Mittelwert. Die beiden Zähler „Hinreaktionen je s“ und „Rückreaktionen je s“ sind dann im Mittel gleich.

Bei wenigen Teilchen schwanken die Zahlen deutlich. In einem echten Reagenzglas sind es etwa 10²³ Teilchen – dort mitteln sich die Schwankungen weg, und die Konzentrationen wirken völlig konstant.

### Der Stechheber-Versuch

Ein bekannter Modellversuch: Zwei Messzylinder, einer mit 100 mL Wasser, der andere leer. In jeden taucht man ein Glasrohr bis zum Boden, verschließt es oben mit dem Finger und hebt das Wasser in den **anderen** Zylinder – beide Rohre gleichzeitig. Das wiederholt man Runde um Runde.

- Das Wasser steht für die Stoffmenge, die Zylinder für Edukt- und Produktseite.
- Die Menge im Rohr hängt davon ab, wie viel Wasser im Zylinder steht – so wie die Geschwindigkeit einer Reaktion von der Konzentration abhängt.
- Ein dickeres Rohr bedeutet eine schnellere Reaktion (größere Geschwindigkeitskonstante).

Ein Rohr nimmt den Anteil f = (d_Rohr / d_Zylinder)² des Wassers mit. Bei 12 mm in einem 40-mm-Zylinder sind das 9 %. Am Ende tragen beide Rohre gleich viel:

$$f_A \cdot V_A = f_B \cdot V_B \quad\Rightarrow\quad \frac{V_B}{V_A} = \frac{f_A}{f_B}$$

Das Verhältnis der Wassermengen ist eine **Konstante des Modells** – egal, welcher Zylinder anfangs voll war. Trotzdem wird in jeder Runde weiter Wasser getragen: Das Gleichgewicht ist dynamisch.

### Hin- und Rückreaktion im Zeitverlauf

Im Modus **Zeitverlauf** sieht man oben die Konzentrationen und unten die Geschwindigkeiten. Für die Veresterung gilt (vereinfacht):

$$v_\text{hin} = k_\text{hin} \cdot c(\text{Säure}) \cdot c(\text{Alkohol}) \qquad v_\text{rück} = k_\text{rück} \cdot c(\text{Ester}) \cdot c(\text{Wasser})$$

Die Hinreaktion beginnt schnell und wird langsamer, weil die Edukte verbraucht werden. Die Rückreaktion beginnt bei null und wird schneller. Wo sich die beiden Kurven treffen, ist das Gleichgewicht erreicht. Startet man gleichzeitig von rechts (gestrichelte Kurven), laufen die Konzentrationen auf **dieselben** Werte zu.

### Das Massenwirkungsgesetz

Setzt man im Gleichgewicht v(hin) = v(rück) und stellt um, erhält man

$$\frac{c(\text{Ester}) \cdot c(\text{Wasser})}{c(\text{Säure}) \cdot c(\text{Alkohol})} = \frac{k_\text{hin}}{k_\text{rück}} = K_c$$

Das ist das **Massenwirkungsgesetz** (MWG, Guldberg und Waage 1864). Allgemein gilt für a A + b B ⇌ c C + d D:

$$K_c = \frac{c^c(\text{C}) \cdot c^d(\text{D})}{c^a(\text{A}) \cdot c^b(\text{B})}$$

- **Produkte** stehen im Zähler, **Edukte** im Nenner.
- Die **Koeffizienten** werden zu **Exponenten**: Für H₂ + I₂ ⇌ 2 HI steht c²(HI) im Zähler.
- Es gelten nur die Konzentrationen **im Gleichgewicht**.
- K_c hängt von der **Temperatur** ab, aber nicht von den Startkonzentrationen.

Die Herleitung über die Geschwindigkeiten gilt streng nur für Elementarreaktionen. Das MWG selbst gilt aber allgemein; es folgt aus der Thermodynamik (siehe die Simulation zur freien Enthalpie).

**Einheit von K_c:** Sie hängt von Δν ab, der Differenz der Koeffizienten (Produkte minus Edukte). Bei der Veresterung und bei HI ist Δν = 0: K_c hat keine Einheit. Bei N₂O₄ ⇌ 2 NO₂ ist Δν = 1: K_c in mol/L.

### Was sagt K_c über die Lage?

| K_c | Lage des Gleichgewichts | Beispiel |
|---|---|---|
| sehr groß (> 10⁴) | fast nur Produkte, Reaktion praktisch vollständig | Knallgas zu Wasser |
| um 1 | Edukte und Produkte in ähnlicher Menge | Veresterung (K_c = 4) |
| sehr klein (< 10⁻⁴) | fast nur Edukte | Zerfall von Wasser bei Raumtemperatur |

Bei der Veresterung (K_c = 4) entstehen aus je 1 mol Säure und Alkohol im Gleichgewicht ⅔ mol Ester. Das fanden Berthelot und Péan de Saint-Gilles schon 1862.

### Reaktionsquotient Q: Wohin läuft die Reaktion?

Setzt man **beliebige** Konzentrationen (nicht nur die im Gleichgewicht) in den Bruch des MWG ein, erhält man den **Reaktionsquotienten Q**. Der Vergleich mit K_c sagt, was passiert:

- **Q < K:** Zu wenig Produkt. Die Hinreaktion überwiegt, Q wächst bis K.
- **Q > K:** Zu viel Produkt. Die Rückreaktion überwiegt, Q sinkt bis K.
- **Q = K:** Gleichgewicht.

Im Modus **MWG** zeigt eine Skala, wo Q am Start und im Gleichgewicht liegt. Trage mehrere Versuche mit verschiedenen Startwerten in die Tabelle ein: Die Gleichgewichtskonzentrationen sind jedes Mal anders, der Wert von K_c bleibt gleich.

### Ausbeute erhöhen

Mit einem **Überschuss** eines Edukts lässt sich mehr vom anderen umsetzen. Mit viermal so viel Alkohol wie Säure steigt die Esterausbeute von 67 % auf etwa 93 % (bezogen auf die Säure). Technisch entfernt man oft auch ein Produkt (z. B. Wasser abdestillieren) – dann stellt sich das Gleichgewicht immer wieder neu ein. Mehr dazu in der Simulation zum Prinzip von Le Chatelier.

### Der Katalysator

Ein Katalysator senkt die Aktivierungsenergie – für Hin- **und** Rückreaktion gleich. Beide werden im selben Verhältnis schneller, K = k(hin)/k(rück) bleibt gleich. Das Gleichgewicht stellt sich **schneller** ein, aber es liegt **nicht anders**. Bei der Veresterung nimmt man Schwefelsäure als Katalysator.

### Beispiele mit Farbe

- **Iodwasserstoff:** H₂ + I₂ ⇌ 2 HI. Ioddampf ist violett, die anderen Gase sind farblos. Die Farbe verblasst, bleibt aber sichtbar: Es bleibt immer etwas I₂ übrig. Max Bodenstein hat dieses Gleichgewicht um 1895 sehr genau vermessen; bei 425 °C ist K_c ≈ 54.
- **Stickstoffdioxid:** N₂O₄ ⇌ 2 NO₂. NO₂ ist braun, N₂O₄ farblos. Bei 25 °C ist K_c = 4,6 · 10⁻³ mol/L. Je verdünnter das Gas, desto größer ist der zerfallene Anteil.

### Grenzen der Simulation

- Die Teilchen im Teilchenmodell sind Punkte ohne Masse; die Reaktion ist auf „Treffen + Zufall“ vereinfacht.
- Im Zeitverlauf ist die Zeit eine Modellzeit. Echte Veresterungen ohne Katalysator brauchen Tage, die HI-Bildung bei 425 °C Minuten bis Stunden.
- Die Geschwindigkeitsgesetze sind wie bei Elementarreaktionen angesetzt. Viele echte Reaktionen laufen über mehrere Schritte.
- Bei höheren Konzentrationen gilt das MWG mit Konzentrationen nur näherungsweise (genauer: mit Aktivitäten).
- Die Temperatur ist fest; wie sich K mit der Temperatur ändert, zeigt die Simulation zum Prinzip von Le Chatelier.

## Ausprobieren

- [Dynamisches Gleichgewicht](?mode=teilchen&na=40&nc=0&pf=0.6&pr=0.2): Beobachte die Zähler für Hin- und Rückreaktionen. Wann sind sie ungefähr gleich?
- [Von rechts starten](?mode=teilchen&na=0&nc=40&pf=0.6&pr=0.2): Am Anfang gibt es nur C und D. Wo pendeln sich die Zahlen ein?
- [Gleiche Chancen](?mode=teilchen&na=40&nc=0&pf=0.4&pr=0.4): Gleiche Reaktionschancen hin und rück – wie viele A bleiben übrig?
- [Stechheber](?mode=modell&da=12&db=8&sv=a): Wie viel Wasser steht am Ende in jedem Zylinder? Ändert sich das, wenn anfangs Zylinder B voll ist?
- [Gleich dicke Rohre](?mode=modell&da=10&db=10&sv=a): Was passiert, wenn beide Rohre gleich dick sind?
- [Veresterung von beiden Seiten](?mode=verlauf&rx=ester&both=1&cat=0): Laufen die durchgezogenen und die gestrichelten Kurven auf dieselben Werte zu?
- [Katalysator](?mode=verlauf&rx=ester&both=0&cat=1): Schalte den Katalysator aus und ein. Was ändert sich, was nicht?
- [Iodwasserstoff](?mode=verlauf&rx=hi&both=1&cat=0): Beobachte die Farbe in den beiden Kolben.
- [Stickstoffdioxid](?mode=verlauf&rx=no2&both=1&cat=0): Warum ist die NO₂-Kurve im Verhältnis so niedrig?
- [K_c bleibt gleich](?mode=mwg&rx=ester&a=50&b=50&c=0&d=0): Trage den Versuch ein, ändere die Startwerte und trage wieder ein. Vergleiche die letzte Spalte.
- [Alkohol im Überschuss](?mode=mwg&rx=ester&a=25&b=100&c=0&d=0): Wie viel Prozent der Säure werden zu Ester?
- [NO₂ verdünnen](?mode=mwg&rx=no2&a=50&b=0&c=0&d=0): Verringere die Startkonzentration. Wie ändert sich der zerfallene Anteil?
- [Modellreaktion](?mode=mwg&rx=model&k=1&a=50&b=50&c=0&d=0): Verändere K. Ab welchem K liegen mehr Produkte als Edukte vor?
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten auf Grund- und erhöhtem Niveau.

## Aufgaben

**1. Kennzeichen.** Nenne vier Kennzeichen eines chemischen Gleichgewichts. Erkläre, warum man es „dynamisch“ nennt. [Aufgabe laden](?mode=teilchen&na=40&nc=0&pf=0.6&pr=0.2&_hide=1)

<details>
<summary>Lösung</summary>

Geschlossenes System; Konzentrationen bleiben konstant; Hin- und Rückreaktion laufen gleich schnell; von beiden Seiten erreichbar. „Dynamisch“, weil die Reaktionen nicht stoppen: Im Teilchenmodell reagieren weiter Teilchen, nur gleich oft in beide Richtungen.

</details>

**2. MWG aufstellen.** Stelle das Massenwirkungsgesetz für H₂(g) + I₂(g) ⇌ 2 HI(g) auf. Welche Einheit hat K_c? [Aufgabe laden](?mode=mwg&rx=hi&a=50&b=50&c=0&_hide=1)

<details>
<summary>Lösung</summary>

K_c = c²(HI) / (c(H₂) · c(I₂)). Einheit: (mol/L)² / (mol/L)² – K_c hat keine Einheit (Δν = 2 − 2 = 0).

</details>

**3. K_c berechnen.** Bei der Veresterung liegen im Gleichgewicht c(Säure) = c(Alkohol) = 0,333 mol/L und c(Ester) = c(Wasser) = 0,667 mol/L vor. Berechne K_c. [Aufgabe laden](?mode=mwg&rx=ester&a=50&b=50&c=0&d=0&_hide=1)

<details>
<summary>Lösung</summary>

K_c = 0,667 · 0,667 / (0,333 · 0,333) = 0,445 / 0,111 = 4,0.

</details>

**4. Stechheber.** Im Zylinder A (Innen-⌀ 40 mm) steckt ein Rohr mit 12 mm, im Zylinder B eines mit 8 mm. Anfangs sind 100 mL in A. Berechne die Wassermengen im Gleichgewicht. Was entspricht im Modell der Gleichgewichtskonstante? [Aufgabe laden](?mode=modell&da=12&db=8&sv=a&_hide=1)

<details>
<summary>Lösung</summary>

f_A = (12/40)² = 0,09; f_B = (8/40)² = 0,04. Im Gleichgewicht 0,09 · V_A = 0,04 · V_B mit V_A + V_B = 100 mL: V_A = 100 · 0,04 / 0,13 = 30,8 mL, V_B = 69,2 mL. Das Verhältnis V_B / V_A = f_A / f_B = 2,25 entspricht K – es hängt nur von den Rohren ab (den „Geschwindigkeitskonstanten“), nicht vom Startzustand.

</details>

**5. Ausbeute (erhöhtes Niveau).** 0,5 mol Essigsäure und 2 mol Ethanol werden in 1 L gemischt (K_c = 4). Berechne die Stoffmenge Ester im Gleichgewicht und die Ausbeute bezogen auf die Säure. [Aufgabe laden](?mode=mwg&rx=ester&a=25&b=100&c=0&d=0&_hide=1)

<details>
<summary>Lösung</summary>

x² / ((0,5 − x)(2 − x)) = 4 → x² = 4 · (1 − 2,5x + x²) → 3x² − 10x + 4 = 0 → x = (10 − √52) / 6 = 0,465 mol (die zweite Lösung 2,87 ist größer als 0,5 und fällt weg). Ausbeute 0,465 / 0,5 = 93 % (statt 67 % bei 1 : 1).

</details>

**6. Zerfall von N₂O₄ (erhöhtes Niveau).** In 1 L sind anfangs 0,05 mol N₂O₄. K_c(N₂O₄ ⇌ 2 NO₂) = 4,6 · 10⁻³ mol/L. Berechne die Konzentrationen im Gleichgewicht und den Anteil des zerfallenen N₂O₄. [Aufgabe laden](?mode=mwg&rx=no2&a=50&b=0&c=0&d=0&_hide=1)

<details>
<summary>Lösung</summary>

Es zerfallen x mol/L N₂O₄, dabei entstehen 2x NO₂: (2x)² / (0,05 − x) = 0,0046 → 4x² + 0,0046x − 0,00023 = 0 → x = 0,00703. c(NO₂) = 0,0141 mol/L, c(N₂O₄) = 0,0430 mol/L. Zerfallen sind 0,00703 / 0,05 = 14 %.

</details>

## Ideen für den Unterricht

- **Einstieg mit dem Stechheber:** Den Versuch zuerst real mit zwei Messzylindern durchführen (am besten in Gruppen mit verschiedenen Rohren), Werte in eine Tabelle eintragen, dann mit der Simulation vergleichen. Die Frage „Warum wird Zylinder A nicht leer?“ führt direkt zum dynamischen Gleichgewicht.
- **Modellkritik:** Was ist am Stechheber-Modell gut, was falsch? (Gut: Abhängigkeit von der Menge, dynamisch. Falsch: Runden statt gleichzeitiger Reaktionen, Wasser ist kein Stoff, der sich umwandelt.)
- **Teilchen zählen:** Lernende notieren alle 10 Sekunden die Zahl der Teilchen C und zeichnen ein Diagramm. Wiederholen mit „Von rechts starten“.
- **Gruppenpuzzle zum MWG:** Jede Gruppe trägt im Modus MWG einen Versuch mit anderen Startwerten ein. An der Tafel wird gesammelt: Die Konzentrationen sind verschieden, der Quotient ist immer 4.
- **Iodwasserstoff als Geschichte:** Bodensteins Messungen zeigen, wie man ein Gleichgewicht von beiden Seiten nachweist – bei gleicher Temperatur kommt dieselbe Farbe heraus.
- **Weiter:** Störungen des Gleichgewichts bei Le Chatelier, technische Anwendung beim Haber-Bosch-Verfahren, Zusammenhang mit ΔG° bei der freien Enthalpie.
