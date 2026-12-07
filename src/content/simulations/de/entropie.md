---
description: "Entropie anschaulich: Teilchen und Energie verteilen, Möglichkeiten zählen (S = k · ln W), S(T) von Wasser, Standardentropien, Reaktionsentropie, zweiter Hauptsatz mit System und Umgebung, Übungsaufgaben."
---

## Worum geht es?

Viele Vorgänge laufen nur in eine Richtung von selbst ab: Ein Parfüm verteilt sich im Raum, heißer Tee kühlt ab, Kochsalz löst sich in Wasser. Umgekehrt passiert das nie von allein. Warum? Die Energie allein erklärt es nicht – beim Ausbreiten eines Gases ändert sich die Energie gar nicht, und es gibt Vorgänge, die von selbst ablaufen, obwohl sie Wärme aufnehmen (Kältepack). Die Größe, die die Richtung festlegt, heißt **Entropie** S.

### Entropie heißt: Möglichkeiten zählen

Ein Zustand, den man von außen sieht (zum Beispiel „12 von 20 Teilchen sind links“), lässt sich auf viele Arten im Kleinen verwirklichen: Welche 12 Teilchen sind es? Jede dieser Arten heißt **Mikrozustand**. Ihre Zahl W ist für n von N Teilchen links

$$W = \frac{N!}{n! \cdot (N-n)!}$$

Alle Mikrozustände sind gleich wahrscheinlich. Deshalb beobachtet man fast immer den Zustand mit den meisten Möglichkeiten – bei Teilchen in zwei gleichen Kammern ist das die Gleichverteilung. Ludwig Boltzmann hat die Entropie so festgelegt:

$$S = k \cdot \ln W \qquad k = 1{,}381 \cdot 10^{-23}\ \text{J/K}$$

Beispiel: 4 Teilchen, davon 2 links. W = 4! / (2! · 2!) = 6, also S = k · ln 6 = 2,47 · 10⁻²³ J/K. Alle 4 links: W = 1, S = 0.

**Warum gehen die Teilchen nicht zurück?** Sie könnten es, nichts verbietet es. Aber die Wahrscheinlichkeit, dass alle N Teilchen zugleich links sind, ist (½)ᴺ. Bei 20 Teilchen ist das etwa eins zu einer Million, bei 1 mol (6 · 10²³ Teilchen) so klein, dass es in der Lebenszeit des Universums nie vorkommt. Für 1 mol Gas, das sich auf das doppelte Volumen ausbreitet, ist ΔS = R · ln 2 = 5,76 J/(mol·K).

### Energie verteilen: warum Wärme von heiß nach kalt fließt

Nicht nur Teilchen, auch **Energie** lässt sich auf viele Arten verteilen. Im Modell des Einstein-Festkörpers besteht ein Körper aus vielen Oszillatoren (schwingenden Atomen), die jeweils ganze Energiequanten aufnehmen können. Für q Quanten auf N Oszillatoren gibt es

$$\Omega(N, q) = \frac{(q + N - 1)!}{q! \cdot (N-1)!}$$

Möglichkeiten. Berühren sich zwei Körper A und B, ist W = Ω_A · Ω_B. Dieses Produkt ist am größten, wenn jeder Oszillator in A und B etwa gleich viel Energie hat – also bei gleicher Temperatur. Startet A heiß und B kalt, wandern die Quanten zufällig hin und her, und die Energie verteilt sich auf B, bis die Temperaturen gleich sind. Wärme fließt von selbst vom heißen zum kalten Körper, weil dabei die Zahl der Möglichkeiten wächst.

Hier wird nichts „unordentlicher“: Die beiden Körper sehen vorher und nachher gleich aus. Das Bild „Entropie ist Unordnung“ ist deshalb nur eine grobe Faustregel. Besser: **Entropie misst, auf wie viele Arten sich Teilchen und Energie verteilen können.**

### Entropie und Temperatur

Wird ein Stoff erwärmt, nimmt er Wärme auf und seine Teilchen können die Energie auf mehr Arten verteilen. Für eine kleine Wärmemenge gilt ΔS = Q / T, beim Erwärmen mit konstanter Wärmekapazität C:

$$\Delta S = n \cdot C \cdot \ln\frac{T_2}{T_1}$$

Beim **Schmelzen** und **Verdampfen** nimmt der Stoff Wärme auf, ohne wärmer zu werden. Die Entropie springt um ΔS = ΔH / T: beim Wasser um 22,0 J/(mol·K) am Schmelzpunkt und um 108,9 J/(mol·K) am Siedepunkt. Der Sprung beim Verdampfen ist viel größer, weil ein Gas sehr viel mehr Platz hat.

Nach dem **dritten Hauptsatz** hätte ein idealer Kristall bei 0 K die Entropie null. Deshalb kann man – anders als bei der Enthalpie – **absolute** Entropien angeben. Eis hat bei 0 K eine kleine Restentropie (3,4 J/(mol·K)), weil die Wasserstoffbrücken im Kristall verschieden ausgerichtet sein können.

### Standardentropien

Die Standardentropie S° (25 °C, 1 bar) steht in Tabellen. Faustregeln:

| Regel | Beispiel (S° in J/(mol·K)) |
|---|---|
| Gas ≫ Flüssigkeit > Feststoff | H₂O(g) 188,8 · H₂O(l) 70,0 · C(s) 5,7 |
| größere Moleküle haben mehr | CH₄ 186,3 · C₂H₆ 229,2 · C₃H₈ 270,3 |
| harte Feststoffe aus leichten Atomen haben wenig | Graphit 5,7 · Natrium 51,3 |
| mehr Teilchen zählen mehr als größere Teilchen | 2 NO₂ 480,2 · N₂O₄ 304,4 |
| Kristallwasser erhöht S° | CuSO₄ 109,2 · CuSO₄ · 5 H₂O 300,4 |

Anders als die Bildungsenthalpie ist S° auch für Elemente **nicht** null. Gelöste Ionen werden auf H⁺(aq) = 0 bezogen; kleine, hoch geladene Ionen wie Mg²⁺ haben deshalb negative Werte (sie halten viele Wassermoleküle fest um sich).

### Reaktionsentropie

$$\Delta_r S^\circ = \sum S^\circ(\text{Produkte}) - \sum S^\circ(\text{Edukte})$$

Beispiel Ammoniaksynthese N₂ + 3 H₂ → 2 NH₃:
ΔrS° = 2 · 192,8 − (191,6 + 3 · 130,7) = −198,1 J/(mol·K).

Das Vorzeichen lässt sich meist vorhersagen: **Entstehen mehr Gasteilchen, ist ΔS > 0; verschwinden Gasteilchen, ist ΔS < 0.** Bleibt die Zahl der Gasteilchen gleich, entscheiden Feststoffe, Flüssigkeiten und Lösungen; dann ist ΔS meist klein.

### Der zweite Hauptsatz: System und Umgebung

Ein Vorgang läuft von selbst ab, wenn die **Gesamtentropie** von System und Umgebung zunimmt:

$$\Delta S_\text{gesamt} = \Delta S_\text{System} + \Delta S_\text{Umgebung} > 0$$

Die Umgebung (Gefäß, Luft) nimmt die Reaktionswärme auf. Bei der Temperatur T gilt

$$\Delta S_\text{Umgebung} = -\frac{\Delta_r H}{T}$$

Eine exotherme Reaktion (ΔH < 0) erhöht also die Entropie der Umgebung. Das erklärt drei Beobachtungen:

- **Wasser gefriert unter 0 °C**, obwohl seine Entropie sinkt (−22,0 J/(mol·K)): Die abgegebene Schmelzwärme erhöht die Entropie der Umgebung stärker. Bei 263 K: +22,8 − 22,0 = +0,8 J/(mol·K).
- **Ammoniumnitrat löst sich endotherm** (Kältepack): ΔS(Umgebung) = −86,2 J/(mol·K), aber ΔS(System) = +108,7 J/(mol·K). Zusammen +22,5 → freiwillig.
- **Kalk wird erst ab etwa 1119 K gebrannt**: Bei niedriger Temperatur wiegt −ΔH/T schwerer als ΔS(System). Die Grenztemperatur ist T = ΔH / ΔS.

| ΔH | ΔS(System) | freiwillig … |
|---|---|---|
| < 0 | > 0 | bei jeder Temperatur |
| > 0 | < 0 | nie |
| < 0 | < 0 | unterhalb von T = ΔH/ΔS |
| > 0 | > 0 | oberhalb von T = ΔH/ΔS |

Multipliziert man ΔS(gesamt) mit −T, erhält man die **freie Enthalpie**: ΔG = ΔH − T · ΔS = −T · ΔS(gesamt). ΔG < 0 heißt also dasselbe wie ΔS(gesamt) > 0 – mehr dazu in der Simulation zur freien Enthalpie.

### Grenzen des Modells

- ΔH und ΔS werden als temperaturunabhängig angenommen. Deshalb siedet Wasser im Modell bei 370 K statt bei 373 K.
- Standardbedingungen (1 bar, 1 mol/L); in echten Mischungen ändern sich S und ΔS mit dem Druck und der Konzentration.
- Die Teilchen im Kasten stoßen nicht zusammen (ideales Gas); gezählt wird nur „links oder rechts“.
- Im Einstein-Festkörper sind alle Oszillatoren gleich und die Quanten gleich groß. Echte Festkörper sind komplizierter, das Ergebnis (Wärme fließt zum kälteren Körper) bleibt gleich.
- Eis: Wärmekapazität vereinfacht proportional zu T; die Restentropie ist ein Messwert.
- „Freiwillig“ sagt nichts über die Geschwindigkeit: Knallgas reagiert bei Raumtemperatur ohne Zündung praktisch nicht.

## Ausprobieren

- [Gas verteilt sich](?mode=teilchen&n=20&open=1): Beobachte die Zahl links im Lauf der Zeit. Wie oft sind alle Teilchen links?
- [Vier Teilchen](?mode=teilchen&n=4&open=1): Hier sind alle links durchaus möglich. Wie oft passiert es?
- [Sechzig Teilchen](?mode=teilchen&n=60&open=1): Wie schmal wird die Verteilung?
- [Trennwand zu](?mode=teilchen&n=20&open=0): Starte neu. Öffne dann die Trennwand.
- [Wärme fließt](?mode=energie&na=20&nb=40&q=60): Alle Quanten starten in A. Wohin wandern sie, und wo bleibt q(A) am Ende?
- [Kleine Körper](?mode=energie&na=4&nb=4&q=8): Bei wenigen Oszillatoren geht die Energie auch einmal zurück.
- [Eis, Wasser, Dampf](?mode=temperatur&tk=298): Schiebe die Temperatur über 273 K und 373 K.
- [Trouton-Regel](?mode=temperatur&tr=1): Warum liegen Wasser und Ethanol über den anderen?
- [Gase haben viel Entropie](?mode=tabelle&grp=state&gs=1): Vermute die Reihenfolge, dann aufdecken.
- [Ionen in Wasser](?mode=tabelle&grp=ions): Warum hat Al³⁺ eine so negative Standardentropie?
- [Ammoniaksynthese](?mode=reaktion&rx=nh3&gs=1): Steigt oder sinkt die Entropie?
- [Glucose veratmen](?mode=reaktion&rx=glucose): Gleich viele Gasteilchen – und trotzdem ΔS > 0.
- [Kältepack](?mode=gesamt&pr=nh4no3&t=298): Endotherm und freiwillig.
- [Wasser gefriert](?mode=gesamt&pr=freeze&t=263): Schiebe die Temperatur über 273 K.
- [Kalk brennen](?mode=gesamt&pr=caco3&t=1200): Ab welcher Temperatur geht es?
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten, sechs auf Grundniveau und sechs auf erhöhtem Niveau.

## Aufgaben

**1. Möglichkeiten zählen.** Sechs Gasteilchen verteilen sich auf zwei gleich große Kammern. Berechne W für 3 Teilchen links und für 6 Teilchen links. Welche Verteilung ist wahrscheinlicher, und um welchen Faktor? [Aufgabe laden](?mode=teilchen&n=6&open=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

W(3 links) = 6! / (3! · 3!) = 20, W(6 links) = 1. Die Gleichverteilung ist 20-mal so wahrscheinlich. Insgesamt gibt es 2⁶ = 64 Mikrozustände, also p(alle links) = 1/64 ≈ 1,6 %.

</details>

**2. Vorzeichen abschätzen.** Gib für jede Reaktion das Vorzeichen von ΔrS° an und begründe: (a) CaCO₃(s) → CaO(s) + CO₂(g), (b) 2 SO₂(g) + O₂(g) → 2 SO₃(g), (c) H₂O(l) → H₂O(g). [Aufgabe laden](?mode=reaktion&rx=so3&gs=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

(a) positiv, aus einem Feststoff entsteht ein Gas (+160,2 J/(mol·K)). (b) negativ, aus 3 Gasteilchen werden 2 (−188,0). (c) positiv, Flüssigkeit wird zu Gas (+118,8).

</details>

**3. Reaktionsentropie berechnen.** Berechne ΔrS° für N₂O₄(g) → 2 NO₂(g) mit S°(N₂O₄) = 304,4 und S°(NO₂) = 240,1 J/(mol·K).

<details><summary>Lösung anzeigen</summary>

$\Delta_r S^\circ = 2 \cdot 240{,}1 - 304{,}4 = +175{,}8\ \text{J/(mol·K)}$

</details>

**4. Kältepack.** Beim Lösen von Ammoniumnitrat ist ΔrH = +25,7 kJ/mol und ΔrS = +108,7 J/(mol·K). Zeige mit dem zweiten Hauptsatz, dass der Vorgang bei 25 °C freiwillig abläuft. [Aufgabe laden](?mode=gesamt&pr=nh4no3&t=298&_hide=1)

<details><summary>Lösung anzeigen</summary>

ΔS(Umgebung) = −25 700 J/mol / 298,15 K = −86,2 J/(mol·K). ΔS(gesamt) = 108,7 − 86,2 = +22,5 J/(mol·K) > 0, also freiwillig. Die Lösung kühlt ab, weil die Wärme aus der Lösung selbst kommt.

</details>

**5. Grenztemperatur (erhöhtes Niveau).** Kalk brennen: ΔrH = +179,2 kJ/mol, ΔrS = +160,2 J/(mol·K). Ab welcher Temperatur läuft die Reaktion freiwillig ab? [Aufgabe laden](?mode=gesamt&pr=caco3&t=800&_hide=1)

<details><summary>Lösung anzeigen</summary>

T = ΔH / ΔS = 179 200 / 160,2 = 1119 K (846 °C). Darüber ist ΔS(gesamt) > 0. Im Kalkofen arbeitet man bei etwa 900–1000 °C.

</details>

**6. Gefrieren (erhöhtes Niveau).** Wasser: ΔH(Gefrieren) = −6,01 kJ/mol, ΔS = −22,0 J/(mol·K). Berechne ΔS(gesamt) bei −10 °C und bei +10 °C und deute.

<details><summary>Lösung anzeigen</summary>

263,15 K: −22,0 + 6010/263,15 = −22,0 + 22,8 = +0,8 J/(mol·K) → Wasser gefriert. 283,15 K: −22,0 + 21,2 = −0,8 J/(mol·K) → Eis schmilzt. Bei 273 K ist ΔS(gesamt) = 0, Eis und Wasser sind im Gleichgewicht.

</details>

**7. Boltzmann (erhöhtes Niveau).** Ein Gas aus N Teilchen dehnt sich auf das doppelte Volumen aus. Zeige, dass W um den Faktor 2ᴺ wächst, und berechne ΔS für 1 mol.

<details><summary>Lösung anzeigen</summary>

Jedes Teilchen hat doppelt so viele Plätze, also W₂ = 2ᴺ · W₁. ΔS = k · ln(2ᴺ) = N · k · ln 2. Für 1 mol: N · k = N_A · k = R, also ΔS = R · ln 2 = 5,76 J/(mol·K).

</details>

## Ideen für den Unterricht

- **Einstieg:** Ein Tropfen Tinte in Wasser oder ein geöffnetes Parfüm. Warum geht es nie zurück, obwohl die Energie gleich bleibt?
- **Würfeln statt rechnen:** Jede Schülerin und jeder Schüler wirft vier Münzen (Kopf = links). Die Klasse sammelt die Häufigkeiten und vergleicht mit der Ansicht „Teilchen verteilen“ (N = 4).
- **Vermuten vor dem Zeigen:** In den Ansichten „Standardentropien“ und „Reaktionsentropie“ zuerst „Erst vermuten“ einschalten.
- **Realversuch Kältepack:** Ammoniumnitrat oder Ammoniumchlorid in Wasser lösen und die Temperatur messen (Schutzbrille). Danach mit „System und Umgebung“ erklären.
- **Häufige Fehlvorstellungen:** „Entropie ist Unordnung“, „exotherme Reaktionen laufen immer ab, endotherme nie“, „die Entropie kann nie sinken“, „Elemente haben S° = 0“, „ein Gas verteilt sich, weil sich die Teilchen abstoßen“.
- **Vernetzung:** Reaktionsenthalpie und Satz von Hess, freie Enthalpie (ΔG = ΔH − TΔS), chemisches Gleichgewicht (ΔG° = −RT ln K), Wärmelehre in der Physik (Wärmekraftmaschinen).
