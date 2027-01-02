---
description: "Haber-Bosch-Verfahren: Ammoniaksynthese mit Lage des Gleichgewichts bei Temperatur und Druck, Teilchenbild, Kompromiss zwischen Lage und Geschwindigkeit, Katalysator, Anlage mit Kreislauf, Übungsaufgaben."
---

## Worum geht es?

Pflanzen brauchen Stickstoff zum Wachsen. In der Luft gibt es zwar fast 80 % Stickstoff, aber als N₂-Molekül mit einer sehr stabilen **Dreifachbindung** N≡N. Pflanzen können ihn so nicht aufnehmen. Um 1900 war klar: Ohne neuen Stickstoffdünger reichen die Ernten bald nicht mehr für die wachsende Weltbevölkerung.

**Fritz Haber** gelang 1909 im Labor die Synthese von Ammoniak aus Stickstoff und Wasserstoff. **Carl Bosch** machte daraus bei der BASF ein großtechnisches Verfahren; 1913 lief die erste Anlage in Oppau. Beide erhielten dafür den Nobelpreis (Haber 1918, Bosch 1931).

$$\text{N}_2(g) + 3\ \text{H}_2(g) \rightleftharpoons 2\ \text{NH}_3(g) \qquad \Delta_r H = -91{,}8\ \text{kJ/mol}$$

Heute werden weltweit jedes Jahr weit über 100 Millionen Tonnen Ammoniak hergestellt, der größte Teil wird zu Dünger weiterverarbeitet. Ohne das Verfahren könnte nur ein Teil der heutigen Menschheit ernährt werden. Die Schattenseiten: Das Verfahren braucht viel Energie, der Wasserstoff stammt meist aus Erdgas (dabei entsteht CO₂), und zu viel Dünger belastet Gewässer. Haber war außerdem im Ersten Weltkrieg maßgeblich am Giftgaseinsatz beteiligt.

Die Simulation zeigt, welche Bedingungen man wählt und **warum** – eine Anwendung des Prinzips von Le Chatelier, des Massenwirkungsgesetzes und der Reaktionsgeschwindigkeit.

### Lage des Gleichgewichts: Temperatur und Druck

Die Reaktion hat zwei Merkmale, die man mit dem **Prinzip von Le Chatelier** auswerten kann:

| Merkmal | Folge | Günstig für Ammoniak |
|---|---|---|
| exotherm (ΔH < 0) | Erwärmen begünstigt die Rückreaktion, K_p wird kleiner | **niedrige** Temperatur |
| 4 Gasteilchen → 2 Gasteilchen | Druckerhöhung begünstigt die Seite mit weniger Teilchen | **hoher** Druck |

Im Modus **Lage des Gleichgewichts** sieht man den Stoffmengenanteil von NH₃ im Gleichgewicht über der Temperatur, für fünf Drücke von 50 bis 400 bar. Alle Kurven fallen mit der Temperatur; je höher der Druck, desto höher liegt die Kurve. Rechts zeigen ein Balken und ein **Teilchenbild** mit 40 Teilchen die Zusammensetzung der Gleichgewichtsmischung.

Die Gleichgewichtskonstante berechnet die Simulation aus ΔG = ΔH − T · ΔS mit ΔS = −198,1 J/(mol·K):

$$K_p = e^{-\Delta G / (R T)}, \qquad K_p = \frac{p^2(\text{NH}_3)}{p(\text{N}_2) \cdot p^3(\text{H}_2)}$$

K_p hat die Einheit bar⁻². Bei 25 °C ist ΔG = −32,7 kJ/mol und K_p ≈ 5 · 10⁵ bar⁻² – das Gleichgewicht liegt weit rechts. Oberhalb von etwa **190 °C** wird ΔG positiv, K_p < 1. Bei 450 °C ist K_p nur noch 1,9 · 10⁻⁴ bar⁻².

**Warum hilft Druck, obwohl K_p gleich bleibt?** Mit den Stoffmengenanteilen x und dem Gesamtdruck p gilt

$$\frac{x^2(\text{NH}_3)}{x(\text{N}_2) \cdot x^3(\text{H}_2)} = K_p \cdot p^2$$

Verdoppelt man den Druck, muss der Quotient der Anteile viermal so groß werden: Mehr Ammoniak im Gas.

| Bedingung (Modell) | NH₃ im Gleichgewicht |
|---|---|
| 200 °C, 200 bar | 87 % |
| 400 °C, 200 bar | 46 % |
| 450 °C, 100 bar | 25 % |
| 450 °C, 200 bar | 36 % |
| 450 °C, 300 bar | 43 % |

**Verhältnis H₂ : N₂:** Den größten Ammoniakanteil bekommt man mit dem Verhältnis der Reaktionsgleichung, 3 : 1. Ein Überschuss an einem Gas verdünnt das Produkt (bei 450 °C und 200 bar: 1 : 1 → 25 %, 3 : 1 → 36 %, 5 : 1 → 32 %).

**Inertgas:** Im Synthesegas sind auch Argon (aus der Luft) und Methan (aus dem Erdgas). Sie reagieren nicht, senken aber die Partialdrücke der Reaktionspartner. 10 % Inertgas senken den Anteil von 36 % auf 30 %.

### Kompromiss: Lage gegen Geschwindigkeit

Nach dem Gleichgewicht allein müsste man bei Raumtemperatur arbeiten. Dann läuft die Reaktion aber praktisch nicht ab: Um die N≡N-Bindung zu spalten, braucht es eine hohe **Aktivierungsenergie**.

Im Modus **Lage gegen Geschwindigkeit** zeigen zwei Kurven:

- **gestrichelt:** was im Gleichgewicht möglich wäre (fällt mit der Temperatur),
- **durchgezogen:** was nach einer festen **Verweilzeit** im Reaktor tatsächlich entstanden ist.

Bei niedriger Temperatur liegt die durchgezogene Kurve fast bei null – die Reaktion ist zu langsam. Bei hoher Temperatur erreicht das Gas schnell das Gleichgewicht, aber das liegt schlecht. Dazwischen gibt es ein **Maximum**: die beste Temperatur.

Mit 200 bar und 30 s Verweilzeit liegt das Optimum im Modell bei etwa **470 °C**. Je länger das Gas im Reaktor bleibt, desto tiefer rückt das Optimum (5 s: 555 °C, 60 s: 444 °C). Die technischen Bedingungen **400–500 °C** und **150–300 bar** sind also ein Kompromiss:

- Temperatur: so niedrig wie möglich, aber hoch genug für eine brauchbare Geschwindigkeit.
- Druck: so hoch wie sinnvoll; noch höherer Druck kostet mehr Energie für die Verdichter und dickwandigere, teurere Anlagen.

Das Modell für die Geschwindigkeit ist einfach: dx/dt = k(T) · (x_GG − x) mit einer Arrhenius-Konstante k(T). Die Zahlen sind Modellwerte, die Form der Kurven stimmt.

### Der Katalysator

Ohne Katalysator liefe die Reaktion auch bei 800 °C kaum ab. Alwin Mittasch prüfte bei der BASF in tausenden Versuchen Katalysatoren. Bis heute verwendet man **Eisen** mit kleinen Zusätzen (Promotoren) wie Aluminiumoxid und Kaliumoxid. An der Eisenoberfläche wird die N≡N-Bindung geschwächt und gespalten; die Aktivierungsenergie sinkt stark.

Schalte im Modus „Lage gegen Geschwindigkeit“ den Katalysator aus: Die durchgezogene Kurve bleibt bei null. Wichtig: **Die gestrichelte Kurve ändert sich nicht.** Ein Katalysator beschleunigt Hin- und Rückreaktion gleich stark und verschiebt das Gleichgewicht nicht. Er sorgt nur dafür, dass es schneller erreicht wird – und damit bei einer niedrigeren Temperatur, bei der es günstiger liegt.

### Die Anlage: Kreislauf

Selbst unter den besten Bedingungen reagiert in einem Durchgang nur ein Teil des Gases. Darum arbeitet eine Ammoniakanlage im **Kreislauf**:

1. **Synthesegas:** Stickstoff aus der Luft, Wasserstoff heute meist aus Erdgas (Dampfreformierung: CH₄ + H₂O → CO + 3 H₂, das CO wird weiter zu CO₂ umgesetzt).
2. **Verdichter:** Das Gas wird auf 150–300 bar gebracht.
3. **Reaktor:** Mehrere Katalysatorschichten bei 400–500 °C. Zwischen den Schichten wird gekühlt, weil die Reaktion Wärme freisetzt.
4. **Kühler und Abscheider:** Ammoniak wird **flüssig** (Siedetemperatur −33 °C bei 1 bar; bei hohem Druck kondensiert es schon bei viel höheren Temperaturen) und abgetrennt.
5. **Rückführung:** Das übrige N₂/H₂-Gemisch läuft zurück in den Reaktor. Ein kleiner Teil wird **abgelassen**, damit sich Argon und Methan nicht anreichern.

Das Abtrennen des Ammoniaks ist wieder **Le Chatelier**: Das Produkt wird entzogen, und beim nächsten Durchgang reagiert wieder ein Teil. Im Modus **Anlage und Kreislauf** sieht man den Gesamtumsatz des Stickstoffs nach 1, 2, 3, … Durchgängen. Ohne Ablassen geht er gegen 100 %, mit Ablassen gegen einen Grenzwert knapp darunter.

Die **Reaktionswärme** wird genutzt: Pro Tonne Ammoniak werden etwa 2,7 GJ frei. Damit heizt man das einströmende Gas vor und erzeugt Dampf.

### Das technische Verfahren: Ausbeute und Energie

Im Modus **Technisches Verfahren** sieht man die Anlage als Fließschema: Verdichter, Wärmetauscher, Vorheizer, Reaktor mit Katalysatorschichten, Kühler mit Abscheider und Rückführung. Das Diagramm darunter zeigt die Temperaturen im Wärmetauscher.

**Ausbeute.** Die Ausbeute vergleicht, was entsteht, mit dem, was höchstens entstehen könnte. Aus 25 mol N₂ und 75 mol H₂ können höchstens 50 mol NH₃ entstehen. Entstehen 12,5 mol, ist die Ausbeute je Durchgang 12,5 mol / 50 mol = 25 %. Mit Rückführung wird fast der ganze Stickstoff umgesetzt (bei 2 % Ablassen etwa 94 %).

**Der Reaktor heizt sich selbst.** Im Reaktor wird kaum gekühlt; die Reaktionswärme erwärmt das Gas. Bei 450 °C, 200 bar und 10 s Verweilzeit tritt das Gas mit etwa 357 °C ein und verlässt den Reaktor mit etwa 543 °C. Die Erwärmung hängt nur davon ab, wie viel Ammoniak entsteht: Je mehr reagiert, desto heißer wird es. Bei 25 s Verweilzeit steigt die Austrittstemperatur über 600 °C. Das schadet dem Eisenkatalysator (er „sintert“), und das Gleichgewicht verschiebt sich wieder zu den Ausgangsstoffen. Darum teilt man den Katalysator in mehrere Schichten und kühlt **zwischen** den Schichten.

**Wärmetauscher im Gegenstrom.** Das heiße Gas aus dem Reaktor wärmt das kalte Zulaufgas vor. Im **Gegenstrom** fließen beide Gase in entgegengesetzter Richtung. Dann trifft das kalte Gas am Ende auf das heißeste Gas, und der Temperaturunterschied bleibt überall ungefähr gleich groß. Das kalte Gas kann so fast bis zur Eintrittstemperatur des heißen Gases erwärmt werden. Im **Gleichstrom** fließen beide in dieselbe Richtung; beide Temperaturen nähern sich einem Mittelwert, und mehr als die Hälfte des Unterschieds kann nicht übertragen werden.

**Autotherm.** Reicht die Reaktionswärme aus, um das Zulaufgas auf die Eintrittstemperatur zu bringen, braucht die Anlage keine Heizung mehr. Man nennt das **autotherm**. Im Gegenstrom ist das bei den Standardwerten der Fall. Im Gleichstrom fehlt fast 1 GJ je Tonne Ammoniak, das ein Vorheizer liefern muss.

**Energiebilanz.** Je Tonne Ammoniak werden etwa 2,7 GJ Reaktionswärme frei. Im Gegenstrom erzeugen davon etwa 1,1 GJ Dampf (für Turbinen und Verdichter), der Rest geht im Kühler an das Kühlwasser. Die Energie geht nicht verloren: Reaktionswärme + Heizung = Dampf + Kühlung.

### Grenzen der Simulation

- ΔH und ΔS sind als temperaturunabhängig angenommen, das Gas als ideal. Die Tendenzen stimmen; die Anteile bei 400–500 °C liegen im Modell aber höher als gemessene Werte.
- Die Geschwindigkeit folgt einem Modellansatz mit Modell-Aktivierungsenergien (100 kJ/mol mit, 230 kJ/mol ohne Katalysator). Echte Reaktoren haben Temperaturverläufe entlang der Katalysatorschichten.
- Im Modus „Anlage“ erreicht das Gas am Reaktorausgang mehr Ammoniak als in echten Anlagen (dort oft etwa 15–25 %).
- Kosten, Energiebedarf der Verdichter und die Herstellung des Wasserstoffs sind nicht gerechnet.
- Im Modus „Technisches Verfahren“ ist der Reaktor ein einziges Bett ohne Wärmeabgabe, die Wärmekapazität des Gases ist fest (31 J/(mol·K)), und der Wärmetauscher hat überall dieselbe Übertragung. Echte Anlagen kühlen zwischen den Schichten und erreichen dadurch höhere Umsätze.

## Ausprobieren

- [Technische Bedingungen](?mode=lage&tc=450&pb=200): Wie viel Prozent Ammoniak enthält das Gas im Gleichgewicht? Wie viele NH₃-Teilchen siehst du im Teilchenbild?
- [Kalt](?mode=lage&tc=250&pb=200): Vergleiche mit 450 °C. Warum arbeitet man trotzdem nicht bei 250 °C?
- [Niedriger Druck](?mode=lage&tc=450&pb=50): Erhöhe den Druck schrittweise bis 400 bar.
- [Verhältnis ändern](?mode=lage&tc=450&pb=200&ra=1): Bei welchem Verhältnis H₂ : N₂ ist der Anteil am größten?
- [Inertgas](?mode=lage&tc=450&pb=200&ig=10): Wie wirkt sich Argon im Zulauf aus?
- [Beste Temperatur](?mode=kompromiss&pb=200&vt=30): Verändere die Verweilzeit. Wohin wandert das Maximum?
- [Ohne Katalysator](?mode=kompromiss&pb=200&vt=30&cat=0): Was passiert mit der gestrichelten, was mit der durchgezogenen Kurve?
- [Anlage](?mode=anlage&tc=450&pb=200&vt=30&pg=2): Wie viele Durchgänge braucht man für 90 % Umsatz?
- [Viel ablassen](?mode=anlage&tc=450&pb=200&vt=30&pg=10): Wie ändert sich der Grenzwert?
- [Technisches Verfahren](?mode=verfahren&tc=450&pb=200&vt=10&pg=2&gg=1&wt=3): Braucht die Anlage einen Vorheizer? Wie heiß wird das Gas im Reaktor?
- [Gleichstrom](?mode=verfahren&tc=450&pb=200&vt=10&pg=2&gg=0&wt=3): Vergleiche die Temperaturverläufe im Wärmetauscher mit dem Gegenstrom.
- [Zu heiß](?mode=verfahren&tc=450&pb=200&vt=25&pg=2&gg=1&wt=3): Die Ausbeute steigt – aber was passiert mit dem Katalysator?
- [Üben](?mode=ueben&qn=1): Fünfzehn Aufgabenarten auf Grund- und erhöhtem Niveau.

## Aufgaben

**1. Bedingungen begründen.** Begründe mit dem Prinzip von Le Chatelier, bei welcher Temperatur und welchem Druck die Ausbeute an Ammoniak am größten ist. [Aufgabe laden](?mode=lage&tc=450&pb=200&_hide=1)

<details>
<summary>Lösung</summary>

Die Reaktion ist exotherm: Niedrige Temperatur begünstigt die Hinreaktion. Aus 4 Gasteilchen werden 2: Hoher Druck begünstigt die Seite mit weniger Teilchen. Also niedrige Temperatur und hoher Druck.

</details>

**2. Kompromiss.** Bei 200 °C enthielte das Gas im Gleichgewicht 87 % Ammoniak, bei 450 °C nur 36 %. Warum arbeitet man trotzdem bei etwa 450 °C? [Aufgabe laden](?mode=kompromiss&pb=200&vt=30&_hide=1)

<details>
<summary>Lösung</summary>

Bei niedriger Temperatur ist die Reaktion selbst mit Katalysator zu langsam; das Gleichgewicht würde in der Verweilzeit nicht annähernd erreicht. Bei 450 °C ist sie schnell genug. Man nimmt eine schlechtere Lage in Kauf, um in kurzer Zeit viel Ammoniak zu bekommen.

</details>

**3. Katalysator.** Ein Schüler sagt: „Der Eisenkatalysator erhöht die Ausbeute an Ammoniak.“ Nimm Stellung. [Aufgabe laden](?mode=kompromiss&pb=200&vt=30&cat=0&_hide=1)

<details>
<summary>Lösung</summary>

Ein Katalysator senkt die Aktivierungsenergie für Hin- und Rückreaktion und verschiebt das Gleichgewicht nicht; die Gleichgewichtsausbeute bleibt gleich. Er sorgt aber dafür, dass das Gleichgewicht schnell und schon bei niedrigerer Temperatur erreicht wird. Dadurch erhält man in der Praxis mehr Ammoniak pro Zeit – nicht mehr pro Gleichgewicht.

</details>

**4. Kreislauf.** Je Durchgang reagieren 20 % des Stickstoffs. Das Ammoniak wird abgetrennt, das Restgas zurückgeführt. Wie viel Prozent des Stickstoffs sind nach 5 Durchgängen umgesetzt? [Aufgabe laden](?mode=anlage&tc=450&pb=200&vt=30&pg=0&_hide=1)

<details>
<summary>Lösung</summary>

Nach jedem Durchgang bleiben 80 % übrig: nach 5 Durchgängen 0,8⁵ = 0,328. Umgesetzt sind 1 − 0,328 = 67,2 %.

</details>

**5. K_p berechnen (erhöhtes Niveau).** Berechne K_p bei 500 °C (773 K) mit ΔH = −91,8 kJ/mol und ΔS = −198,1 J/(mol·K). [Aufgabe laden](?mode=lage&tc=500&pb=200&_hide=1)

<details>
<summary>Lösung</summary>

ΔG = −91,8 kJ/mol + 773 K · 0,1981 kJ/(mol·K) = 61,3 kJ/mol. K_p = e^(−61 300 / (8,314 · 773)) = e^(−9,54) = 7,2 · 10⁻⁵ bar⁻².

</details>

**6. Stoffmengen und Wärme (erhöhtes Niveau).** a) Wie viel Wasserstoff braucht man mindestens für 1 t Ammoniak? b) Wie viel Wärme wird dabei frei? [Aufgabe laden](?mode=ueben&qn=144&_hide=1)

<details>
<summary>Lösung</summary>

a) n(NH₃) = 10⁶ g / 17,03 g/mol = 58 700 mol. Je 2 mol NH₃ braucht man 3 mol H₂: n(H₂) = 88 100 mol, m(H₂) = 88 100 mol · 2,016 g/mol = 178 kg.
b) Je mol NH₃ werden 45,9 kJ frei: Q = 58 700 mol · 45,9 kJ/mol = 2,7 GJ.

</details>

**7. Gegenstrom.** Erkläre, warum man das Zulaufgas im Gegenstrom und nicht im Gleichstrom vorwärmt. [Aufgabe laden](?mode=verfahren&tc=450&pb=200&vt=10&pg=2&gg=0&wt=3&_hide=1)

<details>
<summary>Lösung</summary>

Im Gegenstrom trifft das kalte Gas am Ausgang auf das heißeste Gas aus dem Reaktor. Der Temperaturunterschied bleibt auf der ganzen Länge erhalten, so dass das kalte Gas fast auf die Temperatur des heißen Gases kommt. Im Gleichstrom gleichen sich beide Temperaturen an einen Mittelwert an; danach wird keine Wärme mehr übertragen. In der Simulation braucht die Anlage im Gleichstrom einen Vorheizer (etwa 1 GJ je Tonne), im Gegenstrom nicht.

</details>

**8. Ausbeute.** In den Reaktor strömen 25 mol N₂ und 75 mol H₂. Heraus kommen 12 mol NH₃. Berechne die Ausbeute je Durchgang. [Aufgabe laden](?mode=ueben&qn=29&_hide=1)

<details>
<summary>Lösung</summary>

Höchstens möglich sind 2 · 25 mol = 50 mol NH₃. Ausbeute = 12 mol / 50 mol = 24 %.

</details>

**9. Erwärmung im Reaktor (erhöhtes Niveau).** Aus 100 mol Gas entstehen ohne Kühlung 14 mol NH₃ (ΔH = −45,9 kJ je mol NH₃, c_p = 31 J/(mol·K)). a) Um wie viel Kelvin erwärmt sich das Gas? b) Warum teilt man den Katalysator in mehrere Schichten und kühlt dazwischen? [Aufgabe laden](?mode=verfahren&tc=450&pb=200&vt=25&pg=2&gg=1&wt=3&_hide=1)

<details>
<summary>Lösung</summary>

a) Q = 14 mol · 45,9 kJ/mol = 642,6 kJ. Wärmekapazität des Gases: 100 mol · 31 J/(mol·K) = 3,1 kJ/K. ΔT = 642,6 kJ / 3,1 kJ/K ≈ 207 K.
b) Würde man weiter reagieren lassen, stiege die Temperatur über 600 °C. Der Eisenkatalysator würde geschädigt, und das Gleichgewicht verschöbe sich zu den Ausgangsstoffen (exotherme Reaktion). Kühlt man zwischen den Schichten, bleibt die Temperatur im günstigen Bereich und es kann insgesamt mehr Ammoniak entstehen.

</details>

## Ideen für den Unterricht

- **Einstieg über das Problem:** Um 1900 kam Stickstoffdünger fast nur aus Chilesalpeter, und die Vorräte waren begrenzt. Die Lernenden sammeln, was man braucht, um N₂ aus der Luft nutzbar zu machen.
- **Erst Lage, dann Geschwindigkeit:** Zuerst im Modus „Lage“ die idealen Bedingungen finden lassen (kalt, hoher Druck). Dann im Modus „Lage gegen Geschwindigkeit“ zeigen, warum das nicht reicht. Der Kompromiss ergibt sich so von selbst.
- **Teilchenbild nutzen:** Die Lernenden zählen NH₃-Teilchen bei verschiedenen Bedingungen und begründen mit der Teilchenzahl, warum Druck hilft.
- **Fehlvorstellung Katalysator:** Mit ausgeschaltetem Katalysator zeigen, dass die gestrichelte Kurve gleich bleibt.
- **Bewertung:** Nutzen (Ernährung) und Folgen (Energie, CO₂, Überdüngung) gegenüberstellen; Ausblick auf „grünen“ Wasserstoff aus Elektrolyse. Auch Habers Rolle im Ersten Weltkrieg kann Thema sein.
- **Weiter:** Prinzip von Le Chatelier, chemisches Gleichgewicht, Reaktionsgeschwindigkeit und Katalyse, Kontaktverfahren für Schwefelsäure (ebenfalls ein Kompromiss).
