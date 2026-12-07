---
description: "Freie Enthalpie und Gibbs-Helmholtz-Gleichung: ΔG = ΔH − T · ΔS als Gerade, Grenztemperatur, exergonisch und endergonisch, ΔG° und Gleichgewichtskonstante, Zellspannung, Ellingham-Diagramm, Übungsaufgaben."
---

## Worum geht es?

Ob eine Reaktion von selbst abläuft, hängt von zwei Dingen ab: von der **Enthalpie** (wird Wärme frei?) und von der **Entropie** (auf wie viele Arten können sich Teilchen und Energie verteilen?). Josiah Willard Gibbs hat beides zu einer Größe zusammengefasst, der **freien Enthalpie** G (auch Gibbs-Energie). Für eine Reaktion bei konstanter Temperatur und konstantem Druck gilt die **Gibbs-Helmholtz-Gleichung**

$$\Delta G = \Delta H - T \cdot \Delta S$$

- **ΔG < 0: exergonisch.** Die Reaktion kann von selbst ablaufen.
- **ΔG > 0: endergonisch.** Die Reaktion läuft nicht von selbst ab; die Rückreaktion schon.
- **ΔG = 0:** Das System ist im Gleichgewicht.

Achtung bei den Einheiten: ΔH steht meist in kJ/mol, ΔS in J/(mol·K). Vor dem Einsetzen ΔS durch 1000 teilen!

**Beispiel Ammoniaksynthese** N₂ + 3 H₂ → 2 NH₃ bei 25 °C: ΔH = −91,8 kJ/mol, ΔS = −198,1 J/(mol·K).

$$\Delta G = -91{,}8 - 298 \cdot (-0{,}1981) = -32{,}8\ \text{kJ/mol}$$

Die Reaktion ist bei Raumtemperatur exergonisch.

### Woher kommt die Gleichung?

Nach dem zweiten Hauptsatz läuft ein Vorgang von selbst ab, wenn die Entropie von System und Umgebung zusammen wächst. Die Wärme −ΔH, die das System abgibt, erhöht die Entropie der Umgebung um −ΔH / T. Also:

$$\Delta S_\text{gesamt} = \Delta S - \frac{\Delta H}{T} > 0 \quad\Longleftrightarrow\quad \Delta H - T \cdot \Delta S < 0$$

ΔG ist also nichts anderes als −T · ΔS(gesamt). Der Vorteil: Man braucht nur Größen des Systems.

### ΔG als Gerade über der Temperatur

Weil ΔH und ΔS sich mit der Temperatur nur wenig ändern, ist ΔG(T) näherungsweise eine **Gerade**: Sie beginnt bei T = 0 bei ΔH und hat die Steigung −ΔS. Wo sie die Null-Linie kreuzt, liegt die **Grenztemperatur**

$$T_\text{G} = \frac{\Delta H}{\Delta S}$$

Für Ammoniak: T = 91,8 / 0,1981 = 463 K. Darüber ist die Synthese endergonisch.

Aus den Vorzeichen von ΔH und ΔS ergeben sich vier Fälle:

| ΔH | ΔS | ΔG | Beispiel |
|---|---|---|---|
| < 0 | > 0 | immer negativ: läuft bei jeder Temperatur | Glucose veratmen, Eisenoxid mit CO |
| > 0 | < 0 | immer positiv: läuft nie von selbst | Umkehrung davon |
| < 0 | < 0 | nur **unterhalb** von T_G negativ | Ammoniaksynthese, Kontaktverfahren |
| > 0 | > 0 | nur **oberhalb** von T_G negativ | Kalk brennen (ab 1119 K), Wasser verdampfen |

Der Kältepack zeigt den vierten Fall schon bei Raumtemperatur: Ammoniumnitrat löst sich endotherm (ΔH = +25,7 kJ/mol), aber T · ΔS = 298 · 0,1087 = 32,4 kJ/mol ist größer. ΔG = −6,7 kJ/mol.

**T · ΔS** nennt man auch die **gebundene Energie**: Dieser Teil von ΔH steht nicht als Arbeit zur Verfügung, sondern hängt an der Verteilung der Teilchen und der Energie.

### Exergonisch heißt nicht schnell

Ein Gemisch aus Wasserstoff und Sauerstoff hat ΔG ≈ −474 kJ (für 2 mol Wasser). Trotzdem kann es jahrelang stehen, ohne zu reagieren. Erst ein Funke liefert die **Aktivierungsenergie**. ΔG sagt, **ob** eine Reaktion ablaufen kann, nicht **wie schnell**. Umgekehrt arbeitet die Ammoniaksynthese technisch bei etwa 700 K, obwohl sie dort endergonisch wäre – bei hohem Druck verschiebt sich das Gleichgewicht, und bei Raumtemperatur ist die Reaktion selbst mit Katalysator viel zu langsam.

### ΔG° und die Gleichgewichtskonstante (erhöhtes Niveau)

ΔG° gilt für den Standardzustand (alle Stoffe 1 bar bzw. 1 mol/L). In einer Mischung ändert sich G mit der Zusammensetzung. Im Gleichgewicht ist G am kleinsten, und es gilt

$$\Delta G^\circ = -R \cdot T \cdot \ln K \qquad K = e^{-\Delta G^\circ / (R \cdot T)}$$

| ΔG° in kJ/mol (298 K) | K | Lage des Gleichgewichts |
|---|---|---|
| −60 | 3 · 10¹⁰ | fast nur Produkte |
| −10 | 57 | Produkte überwiegen |
| 0 | 1 | ausgeglichen |
| +10 | 0,018 | Edukte überwiegen |
| +60 | 3 · 10⁻¹¹ | fast nur Edukte |

Schon wenige Kilojoule entscheiden also über die Lage des Gleichgewichts. Beispiele:

- **N₂O₄ ⇌ 2 NO₂:** ΔG°(298 K) = +2,91 kJ/mol, K = 0,309. Bei 1 bar sind 26,8 % des N₂O₄ zerfallen.
- **Silberchlorid lösen:** ΔG° = +55,6 kJ/mol ergibt K = 1,8 · 10⁻¹⁰ – das Löslichkeitsprodukt.
- **Neutralisation H⁺ + OH⁻ → H₂O:** K = 10¹⁴ = 1 / K_W.

**Warum bleibt immer etwas Edukt übrig?** Die Simulation zeigt für Gasreaktionen G der Mischung über dem Umsatz ξ und daneben ein Teilchenbild der Gleichgewichtsmischung. Wäre G nur eine Gerade von 0 nach ΔG°, läge das Minimum immer an einem Ende. Aber das **Mischen** selbst erhöht die Entropie und senkt G. Deshalb liegt das Minimum dazwischen – im Gleichgewicht.

Auch Wasser verdunstet bei 25 °C, obwohl ΔG° = +8,6 kJ/mol ist: Der Standardzustand wäre Wasserdampf von 1 bar. Bei dem viel kleineren Wasserdampfdruck in der Luft ist ΔG negativ.

### ΔG und Zellspannung (erhöhtes Niveau)

In einer galvanischen Zelle wird die freie Enthalpie als **elektrische Arbeit** frei. Für z übertragene Elektronen gilt

$$\Delta G = -z \cdot F \cdot \Delta E \qquad F = 96\,485\ \text{C/mol}$$

Daniell-Element Zn + Cu²⁺ → Zn²⁺ + Cu: ΔG° = −212,5 kJ/mol, z = 2:

$$\Delta E = \frac{212\,500\ \text{J/mol}}{2 \cdot 96\,485\ \text{C/mol}} = 1{,}10\ \text{V}$$

Das ist genau die Differenz der Standardpotenziale (+0,34 V − (−0,76 V)). Eine Zelle kann **höchstens** ΔG als elektrische Arbeit abgeben, nicht ΔH. Der Rest T · ΔS ist Wärme. In der Wasserstoff-Brennstoffzelle (ΔS < 0) sind das bei 25 °C etwa 17 % von ΔH. Ist ΔS positiv, kann eine Zelle sogar mehr Arbeit liefern als ΔH, sie kühlt sich dann ab.

Daraus folgt auch die Temperaturabhängigkeit: dΔE/dT = ΔS / (z · F). Beim Daniell-Element sinkt die Spannung um etwa 0,1 mV pro Kelvin.

### Gekoppelte Reaktionen

Eine endergonische Reaktion läuft nicht von selbst ab. Sie kann aber ablaufen, wenn sie mit einer stark exergonischen Reaktion **gekoppelt** ist – also beide gemeinsam als eine Gesamtreaktion stattfinden. Weil G eine Zustandsgröße ist, **addieren** sich die ΔG-Werte (wie beim Satz von Hess):

$$\Delta G_\text{gesamt} = \Delta G_1 + \Delta G_2$$

- **Metalle gewinnen:** 2 ZnO → 2 Zn + O₂ braucht bei 1400 K noch +420 kJ. Gekoppelt mit 2 C + O₂ → 2 CO (−471 kJ) ist die Gesamtreaktion mit −52 kJ exergonisch. Kohlenstoff „nimmt den Sauerstoff weg“.
- **In der Zelle:** Glucose + Phosphat → Glucose-6-phosphat braucht +13,8 kJ/mol. Die Spaltung von ATP liefert −30,5 kJ/mol; gekoppelt ergibt sich −16,7 kJ/mol. Ein Enzym sorgt dafür, dass beide Schritte wirklich gemeinsam ablaufen – zwei getrennte Reaktionen im selben Gefäß koppeln nicht von selbst.

### Ellingham-Diagramm: Metalle gewinnen (erhöhtes Niveau)

Für die Metallgewinnung trägt man ΔG° der Oxidbildung **je mol O₂** über T auf. Dann lassen sich die Linien direkt vergleichen:

- **Je tiefer eine Linie, desto stabiler das Oxid.** Calcium-, Magnesium- und Aluminiumoxid liegen ganz unten.
- Ein Stoff, dessen Linie **tiefer** liegt, kann das Oxid eines Stoffes mit **höherer** Linie reduzieren.
- Fast alle Metalllinien **steigen**: Bei der Oxidbildung wird Sauerstoffgas gebunden, ΔS < 0.
- Die Linie 2 C + O₂ → 2 CO **fällt**, weil dabei Gas entsteht (ΔS > 0). Deshalb kann Koks bei genügend hoher Temperatur viele Oxide reduzieren: Eisenoxid ab etwa 900 K, Zinkoxid ab etwa 1260 K.

Aluminium lässt sich so nicht gewinnen: Seine Linie liegt bis etwa 2300 K unter der Kohlenstofflinie. Man braucht die Schmelzflusselektrolyse.

### Grenzen des Modells

- ΔH und ΔS sind in Wirklichkeit leicht temperaturabhängig; die Geraden sind eine Näherung. Für Schmelzen und Sieden der Metalle haben echte Ellingham-Linien Knicke.
- Für Lösungen werden Konzentrationen statt Aktivitäten verwendet.
- ΔG sagt nichts über die Geschwindigkeit.

## Ausprobieren

- [Ammoniaksynthese](?mode=diagramm&rx=nh3&t=298): Ziehe die Temperaturmarke. Ab welcher Temperatur wird ΔG positiv?
- [Kalk brennen](?mode=diagramm&rx=caco3&t=1200): Warum braucht ein Kalkofen über 1100 K?
- [Kältepack](?mode=diagramm&rx=nh4no3&t=298): Vergleiche die Balken ΔH und −T · ΔS.
- [Erst vermuten: Boudouard](?mode=diagramm&rx=boudouard&t=800&gs=1): Wie verläuft die Gerade? Dann aufdecken.
- [Knallgas](?mode=diagramm&rx=h2o&t=298): Stark exergonisch – warum explodiert das Gemisch nicht von allein?
- [Hochofen](?mode=diagramm&rx=hochofen&t=1000): Welcher der vier Fälle ist das?
- [N₂O₄ ⇌ 2 NO₂](?mode=gleichgewicht&rx=n2o4&t=298): Wo liegt das Minimum von G? Erwärme auf 350 K.
- [Ammoniak und K](?mode=gleichgewicht&rx=nh3&t=700): Wie groß ist K bei der technischen Temperatur?
- [Löslichkeitsprodukt](?mode=gleichgewicht&rx=agcl&t=298): Vergleiche K mit dem Kₗ-Wert aus der Tabelle.
- [Veresterung](?mode=gleichgewicht&rx=ester&t=298): ΔG° klein – ein echtes Gleichgewicht.
- [Daniell-Element](?mode=zelle&cx=daniell&t=298): Rechne ΔE aus ΔG nach.
- [Brennstoffzelle](?mode=zelle&cx=h2o&t=298): Wie viel Prozent von ΔH werden höchstens Strom?
- [Kopplung: Zinkoxid und Kohle](?mode=kopplung&kp=zno&t=1400): Ab welcher Temperatur reicht die Kopplung?
- [Kopplung mit ATP](?mode=kopplung&kp=g6p&t=310): Wie viel freie Enthalpie bleibt übrig?
- [Kupferoxid und Wasserstoff](?mode=kopplung&kp=cuo&t=600): Warum geht das schon bei niedriger Temperatur?
- [Zinkoxid mit Kohle](?mode=ellingham&me=zn&re=c-co&t=1400): Ab welcher Temperatur geht es?
- [Eisen im Hochofen](?mode=ellingham&me=fe&re=co&t=1000): Kohlenstoffmonoxid als Reduktionsmittel.
- [Aluminium](?mode=ellingham&me=al&re=c-co&t=2000): Warum reicht Kohlenstoff hier nicht?
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten, sechs auf Grundniveau und sechs auf erhöhtem Niveau.

## Aufgaben

**1. ΔG berechnen.** Für die Verbrennung von Methan CH₄ + 2 O₂ → CO₂ + 2 H₂O(l) gilt ΔH = −890,5 kJ/mol und ΔS = −242,9 J/(mol·K). Berechne ΔG bei 25 °C. Warum ist ΔG fast so groß wie ΔH? [Aufgabe laden](?mode=diagramm&rx=ch4&t=298&_hide=1)

<details>
<summary>Lösung</summary>

ΔG = −890,5 − 298 · (−0,2429) = −890,5 + 72,4 = −818,1 kJ/mol. Der Entropieterm T · ΔS ist klein gegenüber ΔH: Die Reaktion wird vom Enthalpieterm beherrscht.

</details>

**2. Grenztemperatur.** Kalk brennen: CaCO₃ → CaO + CO₂ mit ΔH = +179,2 kJ/mol und ΔS = +160,2 J/(mol·K). Ab welcher Temperatur läuft die Reaktion freiwillig ab? Welcher der vier Fälle liegt vor? [Aufgabe laden](?mode=diagramm&rx=caco3&t=800&gs=1&_hide=1)

<details>
<summary>Lösung</summary>

T = ΔH / ΔS = 179,2 / 0,1602 = 1119 K (846 °C). ΔH > 0 und ΔS > 0: Die Reaktion ist nur oberhalb dieser Temperatur exergonisch. Kalköfen arbeiten deshalb bei etwa 1200 K.

</details>

**3. Kältepack.** Ammoniumnitrat löst sich: ΔH = +25,7 kJ/mol, ΔS = +108,7 J/(mol·K). Zeige, dass der Vorgang bei 25 °C freiwillig abläuft. Unterhalb welcher Temperatur wäre das nicht mehr so? [Aufgabe laden](?mode=diagramm&rx=nh4no3&t=298&_hide=1)

<details>
<summary>Lösung</summary>

ΔG = 25,7 − 298 · 0,1087 = 25,7 − 32,4 = −6,7 kJ/mol < 0: exergonisch. Grenztemperatur T = 25,7 / 0,1087 = 236 K (−37 °C); darunter wäre ΔG positiv (in diesem Modell, in dem die Lösung dann längst gefroren wäre).

</details>

**4. Gleichgewichtskonstante (erhöhtes Niveau).** Für N₂O₄ → 2 NO₂ ist ΔG°(298 K) = +2,91 kJ/mol. Berechne K. Liegt das Gleichgewicht auf der Seite der Edukte oder der Produkte? [Aufgabe laden](?mode=gleichgewicht&rx=n2o4&t=298&_hide=1)

<details>
<summary>Lösung</summary>

K = e^(−2910 / (8,314 · 298)) = e^(−1,175) = 0,309. K < 1: Das Gleichgewicht liegt etwas auf der Seite der Edukte, aber beide Gase sind deutlich vorhanden. Bei 1 bar ist ξ = 0,268, also 57,8 % N₂O₄ und 42,2 % NO₂ (Stoffmengenanteile).

</details>

**5. Zellspannung (erhöhtes Niveau).** In der Knallgas-Brennstoffzelle reagiert 2 H₂ + O₂ → 2 H₂O(l), ΔG° = −474,3 kJ/mol, z = 4. Berechne die Zellspannung. Wie viel Prozent von ΔH = −571,6 kJ/mol kann die Zelle höchstens als elektrische Arbeit abgeben? [Aufgabe laden](?mode=zelle&cx=h2o&t=298&_hide=1)

<details>
<summary>Lösung</summary>

ΔE = 474 300 / (4 · 96 485) = 1,23 V. Höchstens 474,3 / 571,6 = 83 % von ΔH werden elektrische Arbeit; der Rest (T · ΔS ≈ −97 kJ/mol) wird als Wärme abgegeben.

</details>

**6. Ellingham (erhöhtes Niveau).** Lies im Ellingham-Diagramm ab, ab welcher Temperatur Kohlenstoff Zinkoxid reduziert (2 C + O₂ → 2 CO). Warum gelingt das bei Aluminiumoxid nicht? [Aufgabe laden](?mode=ellingham&me=zn&re=c-co&t=1000&_hide=1)

<details>
<summary>Lösung</summary>

Die Linien schneiden sich bei etwa 1260 K (knapp 1000 °C); darüber liegt die Kohlenstofflinie tiefer, die Reduktion ist exergonisch. Die Aluminiumlinie liegt so tief, dass die Kohlenstofflinie sie erst bei etwa 2300 K erreicht – so heiße Öfen mit Koks sind technisch nicht sinnvoll. Aluminium gewinnt man deshalb durch Elektrolyse.

</details>

## Ideen für den Unterricht

- **Einstieg mit dem Kältepack:** Ein Vorgang, der Wärme aufnimmt und trotzdem von selbst abläuft, widerspricht der Erwartung „exotherm = freiwillig“. Die Simulation zeigt, wie T · ΔS den Enthalpieterm überholt.
- **Erst vermuten:** Mit „Gerade verdecken“ zeichnen die Lernenden die Gerade ΔG(T) zuerst selbst ein (Achsenabschnitt ΔH, Steigung −ΔS) und decken dann auf.
- **Vier Fälle sortieren:** Lernende ordnen alle Reaktionen der Auswahl einem der vier Fälle zu und prüfen mit der Simulation.
- **Technik:** Ammoniaksynthese (Gleichgewicht gegen Geschwindigkeit), Kalkofen, Hochofen (Boudouard-Gleichgewicht und Ellingham-Diagramm), Brennstoffzelle (Wirkungsgrad).
- **Brücke zur Biologie:** Gekoppelte Reaktionen mit ATP zeigen, wie Zellen endergonische Schritte antreiben (Glykolyse, Aufbau von Aminosäuren).
- **Brücke zur Elektrochemie:** ΔG = −zFΔE verbindet Energetik und Spannungsreihe; Vergleich der berechneten Spannungen mit Standardpotenzialen.
