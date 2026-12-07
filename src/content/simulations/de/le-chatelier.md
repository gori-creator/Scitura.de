---
description: "Prinzip von Le Chatelier: ein chemisches Gleichgewicht durch Konzentration, Druck und Temperatur stören, Q und K vergleichen, Kolbenprober mit Teilchenbild, Gleichung von van ’t Hoff, Ammoniaksynthese, Übungsaufgaben."
---

## Worum geht es?

Ein chemisches Gleichgewicht ist stabil – solange niemand etwas verändert. Gibt man einen Stoff zu, drückt man ein Gas zusammen oder erwärmt man, gerät das System aus dem Gleichgewicht. Es reagiert dann so lange, bis es wieder im Gleichgewicht ist. Henry Le Chatelier hat 1884 beschrieben, in welche Richtung das geschieht:

> Übt man auf ein System im Gleichgewicht einen **Zwang** aus, so verschiebt sich das Gleichgewicht so, dass die Wirkung des Zwangs **verringert** wird.

Man nennt das auch **Prinzip vom kleinsten Zwang**. „Zwang“ bedeutet: Konzentration, Druck oder Temperatur werden von außen geändert. Das System **weicht aus** – es baut einen zugegebenen Stoff teilweise ab, bildet einen entzogenen teilweise nach, verringert einen erhöhten Druck oder verbraucht zugeführte Wärme.

Wichtig: Das System gleicht den Zwang **nie ganz** aus. Gibt man Fe³⁺ zu, ist am Ende immer noch mehr Fe³⁺ da als vorher – nur weniger, als man zugegeben hat.

### Konzentration ändern

Das klassische Schulexperiment ist das **Eisen(III)-thiocyanat-Gleichgewicht**:

$$\text{Fe}^{3+}(aq) + \text{SCN}^-(aq) \rightleftharpoons [\text{Fe(SCN)}]^{2+}(aq)$$

Der Komplex [Fe(SCN)]²⁺ ist blutrot, die beiden Ionen sind fast farblos. Die Farbe zeigt also direkt die Lage des Gleichgewichts.

| Störung | Was passiert mit Q? | Ausweichen | Farbe |
|---|---|---|---|
| Fe³⁺ oder SCN⁻ zugeben | Q wird kleiner als K | nach rechts | dunkler rot |
| Fe³⁺ entziehen (mit Fluorid oder Phosphat binden) | Q wird größer als K | nach links | heller |
| Komplex zugeben | Q wird größer als K | nach links | erst dunkler, dann etwas heller |
| Verdünnen mit Wasser | Q verdoppelt sich | nach links | heller, als es die Verdünnung allein erklärt |

Mit dem Massenwirkungsgesetz sieht man, **warum** das so ist. Gibt man Fe³⁺ zu, wird der Nenner von

$$Q = \frac{c([\text{Fe(SCN)}]^{2+})}{c(\text{Fe}^{3+}) \cdot c(\text{SCN}^-)}$$

größer, Q wird kleiner als K. Die Hinreaktion läuft schneller als die Rückreaktion, bis Q wieder gleich K ist. **K selbst ändert sich dabei nicht.**

Im Modus **Konzentration** zeigt die Simulation die Konzentrationen und die Geschwindigkeiten über der Zeit. Im Moment der Störung springt eine Konzentration, danach laufen alle Kurven in ein neues Gleichgewicht. Unten sieht man: Direkt nach der Zugabe ist v(hin) größer als v(rück), am Ende sind beide wieder gleich. Man kann bis zu fünf Störungen nacheinander ausführen.

**Zahlenbeispiel** (K_c = 300 L/mol, je 5 mmol/L Fe³⁺ und SCN⁻ am Anfang): Im Gleichgewicht liegen 2,26 mmol/L Komplex vor. Nach Zugabe von 2,5 mmol/L Fe³⁺ ist Q = 157 < 300. Im neuen Gleichgewicht sind es 2,9 mmol/L Komplex.

**Verdünnen:** Alle Konzentrationen halbieren sich. Im Zähler steht eine Konzentration, im Nenner zwei – Q verdoppelt sich auf 600. Das System weicht zur Seite mit **mehr gelösten Teilchen** aus (links). Statt 1,13 mmol/L (die Hälfte) bleiben nur 0,83 mmol/L Komplex. Bei der Veresterung (gleich viele Teilchen links und rechts) verschiebt Verdünnen mit einem unbeteiligten Lösungsmittel dagegen nichts.

**Produkt entziehen** ist in der Technik der wichtigste Trick: Bei der Veresterung entfernt man das Wasser, beim Kalkbrennen zieht CO₂ ab, beim Haber-Bosch-Verfahren wird Ammoniak auskondensiert. Das Gleichgewicht stellt sich immer wieder neu ein, und am Ende reagiert fast alles.

### Druck ändern

Druck wirkt nur auf Gleichgewichte mit **Gasen**, und nur, wenn sich die **Zahl der Gasteilchen** ändert. Ein Beispiel ist das braune Stickstoffdioxid:

$$\text{N}_2\text{O}_4(g) \rightleftharpoons 2\ \text{NO}_2(g) \qquad K_c = 4{,}6 \cdot 10^{-3}\ \text{mol/L (25 °C)}$$

Links steht ein Gasteilchen, rechts zwei. Drückt man den Kolben eines **Kolbenprobers** hinein, passiert in zwei Schritten etwas:

1. **Sofort:** Das Gas wird nur zusammengedrückt. Alle Konzentrationen verdoppeln sich, das Gas wird dunkler, der Druck verdoppelt sich.
2. **Danach:** Q = c²(NO₂)/c(N₂O₄) hat sich verdoppelt und ist größer als K. Ein Teil des NO₂ verbindet sich zu N₂O₄. Weil dabei aus zwei Teilchen eines wird, **sinkt der Druck wieder etwas**. Das Gas wird wieder ein wenig heller.

Mit 3 mmol N₂O₄ im Kolbenprober: Bei 100 mL sind 17,8 % zerfallen, der Druck ist 0,875 bar. Drückt man auf 50 mL zusammen, steigt der Druck sofort auf 1,75 bar und fällt dann auf 1,68 bar; nur noch 12,9 % sind zerfallen.

Im Modus **Druck** sind die Teilchen im Kolbenprober gezeichnet (1 Teilchen im Bild = 0,1 mmol). Man sieht, wie sich NO₂-Teilchen zu N₂O₄ verbinden.

**Gegenbeispiel Iodwasserstoff:** Bei H₂ + I₂ ⇌ 2 HI stehen links und rechts je zwei Gasteilchen. Druck verschiebt nichts. Die violette Farbe des Ioddampfs wird beim Zusammendrücken trotzdem dunkler – weil dieselbe Menge Iod in weniger Raum ist, nicht weil mehr Iod entsteht.

Faustregel: **Druckerhöhung → Ausweichen zur Seite mit weniger Gasteilchen.** Feststoffe und Flüssigkeiten zählen nicht mit. Ein unbeteiligtes Gas (z. B. Argon) bei gleichem Volumen erhöht zwar den Gesamtdruck, ändert aber keine Konzentration – und verschiebt deshalb nichts.

### Temperatur ändern

Die Temperatur ist anders als die anderen beiden: Sie **ändert K**. Man betrachtet die Wärme wie einen Stoff, der bei der exothermen Richtung „entsteht“:

- **Erwärmen** begünstigt die **endotherme** Richtung (sie verbraucht Wärme).
- **Abkühlen** begünstigt die **exotherme** Richtung (sie liefert Wärme).

N₂O₄ → 2 NO₂ ist endotherm (ΔH = +57,2 kJ/mol). Im Eisbad wird das Gas fast farblos, in heißem Wasser dunkelbraun. Im Kolben mit 3 mmol in 100 mL sind bei 0 °C nur 6,6 % zerfallen, bei 25 °C 17,8 %, bei 50 °C 38 % und bei 100 °C 83 %.

Wie stark sich K ändert, beschreibt die **Gleichung von van ’t Hoff** (ΔH als konstant angenommen):

$$\ln\frac{K_2}{K_1} = -\frac{\Delta H}{R}\left(\frac{1}{T_2} - \frac{1}{T_1}\right)$$

Für N₂O₄ von 25 °C auf 50 °C: ln(K₂/K₁) = −57 200 / 8,314 · (1/323 − 1/298) = 1,79, also K₂ = 4,6 · 10⁻³ · 6,0 = 0,027 mol/L.

Im Modus **Temperatur** sieht man den Produktanteil und lg K über der Temperatur. Beim **Modell A ⇌ B** lässt sich ΔH frei wählen: Bei ΔH > 0 steigen die Kurven mit der Temperatur, bei ΔH < 0 fallen sie, bei ΔH = 0 bleiben sie flach.

### Ammoniaksynthese: Temperatur und Druck zusammen

N₂ + 3 H₂ ⇌ 2 NH₃ ist exotherm (ΔH = −91,8 kJ/mol), und aus vier Gasteilchen werden zwei. Nach Le Chatelier wären also **niedrige Temperatur** und **hoher Druck** gut. Bei 200 bar enthält das Gas im Gleichgewicht bei 200 °C etwa 87 % Ammoniak, bei 450 °C nur 36 %. Trotzdem arbeitet man bei etwa 450 °C – sonst wäre die Reaktion selbst mit Katalysator viel zu langsam. Das ist ein **Kompromiss zwischen Lage und Geschwindigkeit**. Mehr dazu in der Simulation zum Haber-Bosch-Verfahren.

### Und der Katalysator?

Ein Katalysator beschleunigt Hin- und Rückreaktion gleich stark. Er ist **kein Zwang**: Das Gleichgewicht stellt sich schneller ein, liegt aber genauso.

### Übersicht

| Zwang | Ausweichen | K |
|---|---|---|
| Edukt zugeben / Produkt entziehen | nach rechts | bleibt |
| Produkt zugeben / Edukt entziehen | nach links | bleibt |
| Druck erhöhen (Volumen verkleinern) | zur Seite mit weniger Gasteilchen | bleibt |
| Erwärmen | in die endotherme Richtung | ändert sich |
| Abkühlen | in die exotherme Richtung | ändert sich |
| Katalysator | keine Verschiebung | bleibt |

### Grenzen der Simulation

- Der Wert K_c ≈ 300 L/mol für Eisen(III)-thiocyanat ist ein Mittelwert; in der Literatur findet man je nach Ionenstärke etwa 100 bis 1000 L/mol. Die Richtung der Verschiebung hängt davon nicht ab.
- Die Zeit ist Modellzeit; die Geschwindigkeitsgesetze sind wie bei Elementarreaktionen angesetzt.
- Im Kolbenprober bleibt die Temperatur gleich. In Wirklichkeit erwärmt sich das Gas beim schnellen Zusammendrücken kurz.
- Die Temperaturkurven nehmen ΔH (und bei Ammoniak ΔS) als konstant an; bei Ammoniak gilt das ideale Gasgesetz, was bei 200 bar nur näherungsweise stimmt.
- Das Prinzip von Le Chatelier sagt die **Richtung** voraus, nicht wie weit sich das Gleichgewicht verschiebt. Dafür braucht man das Massenwirkungsgesetz.

## Ausprobieren

- [Fe³⁺ zugeben](?mode=konz&cs=thio&st=addR&amt=50): Tippe auf „Stören“. Vergleiche die Farbe mit dem Vergleichsglas. Ist am Ende mehr oder weniger Fe³⁺ da als vorher?
- [Fe³⁺ entziehen](?mode=konz&cs=thio&st=remR&amt=50): Was passiert mit der roten Farbe?
- [Verdünnen](?mode=konz&cs=thio&st=dil): Halbiert sich die Konzentration des Komplexes genau?
- [Komplex zugeben](?mode=konz&cs=thio&st=addP&amt=50): Wie verlaufen v(hin) und v(rück) nach der Zugabe?
- [Ester: Wasser entziehen](?mode=konz&cs=ester&st=remP&amt=80): Störe mehrmals hintereinander. Wie viel Ester entsteht am Ende?
- [Ester verdünnen](?mode=konz&cs=ester&st=dil): Warum verschiebt sich hier nichts?
- [Kolbenprober](?mode=druck&gs=no2&vol=100): Schiebe den Regler auf 50 mL. Beobachte den Druck direkt danach und nach der Einstellung.
- [Kolbenprober aufziehen](?mode=druck&gs=no2&vol=30): Vergrößere das Volumen. Wohin weicht das System aus?
- [Iodwasserstoff](?mode=druck&gs=hi&vol=100): Verändere das Volumen. Warum bleibt der Umsatz gleich?
- [NO₂ im Eisbad](?mode=temp&ts=no2&tc=0): Erwärme langsam auf 100 °C.
- [Ammoniak](?mode=temp&ts=nh3&tn=450&pb=200): Verändere Temperatur und Druck. Welche Bedingungen geben viel Ammoniak?
- [Modell mit ΔH](?mode=temp&ts=model&dh=-40&tc=25): Ändere das Vorzeichen von ΔH. Was passiert mit den Kurven?
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten auf Grund- und erhöhtem Niveau.

## Aufgaben

**1. Konzentration.** Zu einer roten Lösung mit Fe³⁺ + SCN⁻ ⇌ [Fe(SCN)]²⁺ gibt man Kaliumthiocyanat. Wie ändert sich die Farbe? Begründe mit dem Prinzip von Le Chatelier und mit Q. [Aufgabe laden](?mode=konz&cs=thio&st=addR&amt=50&_hide=1)

<details>
<summary>Lösung</summary>

SCN⁻ ist ein Edukt. Nach der Zugabe ist der Nenner von Q größer, Q < K. Das System baut den Überschuss teilweise ab: Mehr Komplex entsteht, die Lösung wird dunkler rot. K bleibt gleich.

</details>

**2. Druck.** Sage für jede Reaktion vorher, wohin sich das Gleichgewicht bei Druckerhöhung verschiebt: a) N₂ + 3 H₂ ⇌ 2 NH₃, b) N₂O₄ ⇌ 2 NO₂, c) H₂ + I₂ ⇌ 2 HI, d) CaCO₃(s) ⇌ CaO(s) + CO₂(g). [Aufgabe laden](?mode=druck&gs=no2&vol=100&_hide=1)

<details>
<summary>Lösung</summary>

Zur Seite mit weniger Gasteilchen: a) rechts (links 4, rechts 2 Gasteilchen), b) links (links 1, rechts 2), c) keine Verschiebung (2 und 2), d) links (nur CO₂ ist ein Gas).

</details>

**3. Temperatur.** 2 SO₂ + O₂ ⇌ 2 SO₃ ist exotherm (ΔH = −197,8 kJ/mol). Wie ändern sich K und die Ausbeute an SO₃ beim Erwärmen? Warum arbeitet man trotzdem bei etwa 450 °C? [Aufgabe laden](?mode=temp&ts=model&dh=-60&tc=25&_hide=1)

<details>
<summary>Lösung</summary>

Erwärmen begünstigt die endotherme Rückreaktion: K wird kleiner, die Ausbeute sinkt. Bei niedriger Temperatur wäre die Reaktion aber auch mit Katalysator (V₂O₅) zu langsam. 450 °C ist ein Kompromiss zwischen Lage und Geschwindigkeit.

</details>

**4. Kolbenprober.** In einem Kolbenprober mit braunem NO₂/N₂O₄-Gemisch wird das Volumen schnell halbiert. Beschreibe, was man an der Farbe sieht, und erkläre beide Schritte. [Aufgabe laden](?mode=druck&gs=no2&vol=100&_hide=1)

<details>
<summary>Lösung</summary>

Zuerst wird das Gas dunkler: Dieselbe Menge NO₂ ist in halb so viel Raum (Konzentration verdoppelt). Dann wird es wieder etwas heller: Q = c²(NO₂)/c(N₂O₄) hat sich verdoppelt, Q > K, ein Teil des NO₂ reagiert zu N₂O₄. Weil dabei die Zahl der Gasteilchen sinkt, sinkt auch der Druck etwas. Ganz so hell wie vorher wird es nicht.

</details>

**5. Neues Gleichgewicht (erhöhtes Niveau).** Bei der Veresterung (K_c = 4) liegen in 1 L je ⅓ mol Säure und Alkohol sowie je ⅔ mol Ester und Wasser vor. Man gibt 1 mol Säure zu. Berechne die Stoffmenge Ester im neuen Gleichgewicht. [Aufgabe laden](?mode=konz&cs=ester&st=addR&amt=100&_hide=1)

<details>
<summary>Lösung</summary>

Es reagieren noch x mol: (⅔ + x)² / ((4/3 − x)(⅓ − x)) = 4. Umgeformt: 3x² − 8x + 4/3 = 0, also x = (8 − √48) / 6 = 0,179 mol. Ester: 0,667 + 0,179 = 0,846 mol. Vom Alkohol sind nur noch 0,155 mol übrig.

</details>

**6. Van ’t Hoff (erhöhtes Niveau).** Für N₂O₄ ⇌ 2 NO₂ ist K_c(298 K) = 4,6 · 10⁻³ mol/L und ΔH = +57,2 kJ/mol. Berechne K_c bei 0 °C. [Aufgabe laden](?mode=temp&ts=no2&tc=0&_hide=1)

<details>
<summary>Lösung</summary>

ln(K₂/K₁) = −57 200 / 8,314 · (1/273 − 1/298) = −2,11. K₂ = 4,6 · 10⁻³ · e^(−2,11) = 5,6 · 10⁻⁴ mol/L. Beim Abkühlen wird K kleiner, das Gleichgewicht liegt weiter links (farblos).

</details>

## Ideen für den Unterricht

- **Reagenzglasreihe:** Eine verdünnte Eisen(III)-thiocyanat-Lösung auf fünf Reagenzgläser verteilen; eines bleibt als Vergleich, in die anderen kommen FeCl₃, KSCN, NaF (oder Natriumphosphat) und Wasser. Die Lernenden sagen vorher die Farbe voraus und prüfen dann mit der Simulation, was Q dabei tut.
- **Kolbenprober mit NO₂:** Der Versuch gehört in den Abzug (NO₂ ist giftig). Als Video oder Lehrerversuch zeigen und mit der Teilchenansicht der Simulation erklären: erst dunkler, dann wieder etwas heller.
- **NO₂-Ampullen im Eis- und Heißwasserbad:** Der Temperatureffekt ist eindrucksvoll und ungefährlich, wenn die Ampullen geschlossen bleiben.
- **Fehlvorstellung „Das System macht den Zwang rückgängig“:** Mit der Tabelle der Konzentrationen nachweisen, dass am Ende immer noch mehr vom zugegebenen Stoff da ist.
- **Prinzip prüfen statt auswendig lernen:** Die Lernenden begründen jede Vorhersage zusätzlich mit Q und K. Dann sehen sie, warum Temperatur anders ist (K ändert sich) und warum Argon nichts verschiebt.
- **Weiter:** Haber-Bosch-Verfahren (Kompromiss zwischen Lage und Geschwindigkeit), Löslichkeitsgleichgewichte (gleichioniger Zusatz), Säure-Base-Gleichgewichte und Puffer.
