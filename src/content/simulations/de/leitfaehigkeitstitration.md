---
description: "Leitfähigkeitstitration mit Bürette, Messzelle und Teilchen-Lupe: warum die Kurve knickt, Äquivalenzpunkt aus Ausgleichsgeraden, Gemische und Fällungstitrationen, Verdünnungskorrektur, Kohlrausch und Ostwald, Übungsaufgaben."
---

## Worum geht es?

Bei einer **Leitfähigkeitstitration** (Konduktometrie) misst man statt des pH-Werts die **elektrische Leitfähigkeit** der Lösung. Eine Messzelle mit zwei Platinblechen taucht in die Lösung; zwischen den Blechen liegt eine **Wechselspannung**. Die Ionen wandern im Feld hin und her und tragen so den Strom. Gleichspannung würde die Lösung an den Elektroden zersetzen (Elektrolyse), deshalb Wechselspannung.

### Was bestimmt die Leitfähigkeit?

Jedes Ion trägt zur Leitfähigkeit bei, und zwar umso mehr, je **mehr** davon da ist und je **schneller** es wandert. Für verdünnte Lösungen gilt nach Kohlrausch:

$$\kappa = \sum_i c_i \cdot \lambda_i$$

Dabei ist $c_i$ die Konzentration und $\lambda_i$ die **Ionenleitfähigkeit** (molare Leitfähigkeit des Ions). Mit c in mol/L und λ in S·cm²/mol ergibt sich κ direkt in mS/cm.

| Ion | λ in S·cm²/mol (25 °C) |
|---|---|
| H₃O⁺ | 349,7 |
| OH⁻ | 198,0 |
| Cl⁻ | 76,3 |
| K⁺ | 73,5 |
| NO₃⁻ | 71,4 |
| Ag⁺ | 61,9 |
| Na⁺ | 50,1 |
| CH₃COO⁻ | 40,9 |
| Ba²⁺ | 127,2 (2 · 63,6) |
| SO₄²⁻ | 160,0 (2 · 80,0) |

**H₃O⁺ und OH⁻ sind besonders schnell.** Das liegt nicht daran, dass sie klein sind: Ein Proton wird über Wasserstoffbrücken von Wassermolekül zu Wassermolekül weitergereicht, ohne dass ein bestimmtes Teilchen den ganzen Weg zurücklegt (**Grotthuss-Mechanismus**). Bei OH⁻ läuft das Gleiche in die Gegenrichtung.

### Warum knickt die Kurve?

Die Form der Kurve hängt davon ab, welche Ionen bei der Reaktion **verschwinden** und welche **dazukommen**.

- **Salzsäure mit Natronlauge:** Jedes OH⁻ nimmt ein H₃O⁺ weg, dafür kommt ein Na⁺. Die Zahl der Ionen bleibt gleich, aber das schnelle H₃O⁺ wird durch das langsame Na⁺ ersetzt: κ sinkt. Nach dem Äquivalenzpunkt reagiert nichts mehr, Na⁺ und OH⁻ kommen dazu: κ steigt. Es entsteht eine **V-Form** mit dem Minimum am Äquivalenzpunkt.
- **Essigsäure mit Natronlauge:** Essigsäure ist kaum protolysiert, am Anfang gibt es wenige Ionen. Bei der Neutralisation entstehen Na⁺ und CH₃COO⁻: κ steigt langsam. Nach dem Äquivalenzpunkt kommt OH⁻ dazu: der Anstieg wird steiler.
- **Gemisch aus Salzsäure und Essigsäure:** Erst reagiert die starke Säure (κ fällt), dann die schwache (κ steigt langsam), danach steigt κ steil. **Zwei Knicke** – man bestimmt beide Säuren getrennt.
- **Essigsäure mit Ammoniak:** Aus zwei schwachen Elektrolyten entstehen Ionen (NH₄⁺, CH₃COO⁻): κ steigt. Nach dem Äquivalenzpunkt bildet Ammoniak kaum Ionen: die Kurve wird waagerecht. Der pH-Sprung wäre hier kaum zu sehen, der Knick der Leitfähigkeit ist scharf.
- **Barytwasser mit Schwefelsäure:** Ba²⁺ und SO₄²⁻ fallen als BaSO₄ aus, OH⁻ und H₃O⁺ werden zu Wasser. Am Äquivalenzpunkt ist die Lösung fast ionenfrei, κ sinkt fast auf null.
- **Natriumchlorid mit Silbernitrat (Fällungstitration):** AgCl fällt aus, Cl⁻ wird durch NO₃⁻ ersetzt. Beide leiten ähnlich gut, die Kurve ist fast waagerecht. Danach bleiben Ag⁺ und NO₃⁻ gelöst: κ steigt.

### Auswertung mit Ausgleichsgeraden

Nahe am Äquivalenzpunkt ist die Kurve leicht gerundet. Deshalb legt man durch die Messpunkte **vor** und **nach** dem Knick je eine **Ausgleichsgerade**. Ihr Schnittpunkt liefert das Äquivalenzvolumen. Daraus folgt wie bei jeder Titration:

$$c(\text{Probe}) = \frac{c(\text{Maßlösung}) \cdot V(\text{ÄP})}{V(\text{Probe})}$$

Bei Barytwasser mit Schwefelsäure wird der Ast nach dem Äquivalenzpunkt etwas flacher, weil sich mit mehr Säure zunehmend HSO₄⁻ bildet. Der Schnittpunkt liegt dann ein wenig vor dem Äquivalenzpunkt; man nimmt für die Gerade die Punkte nahe am Knick.

### Verdünnung

Mit jedem Milliliter Maßlösung wächst das Volumen, alle Konzentrationen werden etwas kleiner. Dadurch krümmen sich die Äste. Zwei Abhilfen:

- viel **Wasser vorlegen** und eine **konzentrierte Maßlösung** nehmen (etwa zehnmal so konzentriert wie die Probe), dann ändert sich das Volumen kaum;
- die Messwerte **umrechnen**: $\kappa' = \kappa \cdot \dfrac{V_0 + V}{V_0}$ mit dem Startvolumen $V_0$.

Das Wasser ändert die Stoffmenge der Probe nicht, der Äquivalenzpunkt bleibt beim selben Volumen.

### Wann ist die Leitfähigkeitstitration besser als die pH-Titration?

- bei **trüben oder farbigen** Lösungen (kein Indikator nötig);
- bei **schwachen Säuren mit schwachen Basen** (kaum pH-Sprung);
- bei **Gemischen** (mehrere Knicke);
- bei **Fällungstitrationen** (z. B. Chlorid mit Silbernitrat);
- bei sehr **verdünnten** Lösungen.

### Kohlrausch und Ostwald (erhöhtes Niveau)

Die **molare Leitfähigkeit** $\Lambda = \kappa / c$ gibt die Leitfähigkeit je Mol gelöstem Stoff an.

- **Starke Elektrolyte** (HCl, NaCl, KCl) sind vollständig in Ionen zerfallen. Λ sinkt mit wachsender Konzentration nur wenig, weil sich die Ionen gegenseitig bremsen (Ionenwolke). Nach Kohlrausch gilt $\Lambda = \Lambda^\circ - k \cdot \sqrt{c}$. Verlängert man die Gerade bis $c = 0$, liest man die **Grenzleitfähigkeit** $\Lambda^\circ = \lambda^+ + \lambda^-$ ab.
- **Schwache Elektrolyte** (Essigsäure, Ammoniak) sind nur zu einem kleinen Teil protolysiert. Der **Protolysegrad** α folgt dem **Ostwaldschen Verdünnungsgesetz** $K = \dfrac{\alpha^2 \cdot c}{1 - \alpha}$. Je verdünnter, desto größer α. Deshalb fällt Λ mit wachsendem c steil ab, und Λ° lässt sich nicht durch Verlängern ablesen.

### Grenzen des Modells

- Die Simulation rechnet mit den Ionenleitfähigkeiten bei **unendlicher Verdünnung**. Echte Werte liegen ab etwa 0,01 mol/L einige Prozent darunter. Für die Lage der Knicke spielt das kaum eine Rolle.
- Temperatur 25 °C. Die Leitfähigkeit steigt um etwa 2 % je Kelvin, deshalb misst man bei gleichbleibender Temperatur.
- Konzentrationen statt Aktivitäten; CO₂ aus der Luft ist nicht berücksichtigt.
- Die Teilchen-Lupe zeigt Verhältnisse, keine echten Teilchenzahlen; Wasser ist nicht gezeigt.

## Ausprobieren

- [Salzsäure mit Natronlauge](?mode=labor&sys=hcl-naoh&cs=0.1&vs=20&aq=80&ct=0.5&v=0&lens=1): Gib Natronlauge in kleinen Schritten zu. Beobachte die Teilchen-Lupe: Welches Ion verschwindet, welches kommt dazu?
- [Ionen-Beiträge](?mode=ionen&sys=hcl-naoh&v=2): Schiebe das Volumen. Welcher Anteil an der Leitfähigkeit wird kleiner, welcher größer?
- [Essigsäure](?mode=kurve&sys=ac-naoh&fit=1): Warum ist die Leitfähigkeit am Anfang so klein?
- [Gemisch mit zwei Knicken](?mode=kurve&sys=mix-naoh&cs=0.05&c2=0.1&fit=1): Bestimme beide Konzentrationen.
- [Barytwasser mit Schwefelsäure](?mode=labor&sys=baoh-h2so4&cs=0.05&v=1.5&lens=1): Gib weiter bis zum Äquivalenzpunkt. Was passiert mit der Lösung und mit dem Messwert?
- [Chlorid im Wasser](?mode=kurve&sys=nacl-agno3&cs=0.01&vs=100&aq=0&ct=0.05&fit=1): Warum ist die Kurve vor dem Knick fast waagerecht?
- [Verdünnung](?mode=kurve&sys=hcl-naoh&aq=0&ct=0.1&corr=0): Die Äste sind gekrümmt. Schalte „Verdünnung herausrechnen“ ein.
- [Leitfähigkeit und pH](?mode=vergleich&cmp=ph&sys=ac-nh3): Vergleiche den Knick mit dem pH-Sprung.
- [Kohlrausch](?mode=kohlrausch&kc=0.01): Wie unterscheiden sich starke und schwache Elektrolyte?
- [Unbekannte Probe](?mode=labor&sys=hcl-naoh&uk=1&un=1&v=0&tab=1): Titriere und bestimme die Konzentration.
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten, sechs auf Grundniveau und sechs auf erhöhtem Niveau.

## Aufgaben

**1. Kurvenform erklären.** Erkläre, warum die Leitfähigkeit bei der Titration von Salzsäure mit Natronlauge zuerst sinkt und dann steigt, obwohl die Zahl der Ionen vor dem Äquivalenzpunkt gleich bleibt. [Aufgabe laden](?mode=ionen&sys=hcl-naoh&v=2&_hide=1)

<details><summary>Lösung anzeigen</summary>

Vor dem Äquivalenzpunkt ersetzt jedes Na⁺ ein H₃O⁺. H₃O⁺ leitet etwa siebenmal so gut (λ = 350 statt 50 S·cm²/mol), also sinkt κ. Danach reagiert nichts mehr: zusätzliche Na⁺ und OH⁻ (λ = 198) erhöhen κ.

</details>

**2. Konzentration bestimmen.** 20 mL Salzsäure werden mit Natronlauge (c = 0,5 mol/L) titriert. Die Ausgleichsgeraden schneiden sich bei 3,6 mL. Berechne c(HCl). [Aufgabe laden](?mode=kurve&sys=hcl-naoh&cs=0.09&fit=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$c(\text{HCl}) = 0{,}5 \cdot 3{,}6 / 20 = 0{,}09\ \text{mol/L}$

</details>

**3. Leitfähigkeit berechnen.** Berechne die Leitfähigkeit von Salzsäure mit c = 0,005 mol/L.

<details><summary>Lösung anzeigen</summary>

$\kappa = 0{,}005 \cdot (349{,}65 + 76{,}31) = 2{,}13\ \text{mS/cm}$

</details>

**4. Kurve zuordnen.** Skizziere die Kurven für (a) Salzsäure mit Ammoniak-Lösung und (b) Essigsäure mit Ammoniak-Lösung und begründe den Verlauf nach dem Äquivalenzpunkt. [Aufgabe laden](?mode=vergleich&cmp=nh3&_hide=1)

<details><summary>Lösung anzeigen</summary>

(a) fällt (H₃O⁺ wird durch NH₄⁺ ersetzt), danach fast waagerecht. (b) steigt (NH₄⁺ und CH₃COO⁻ entstehen), danach fast waagerecht. In beiden Fällen bildet weiteres Ammoniak als schwache Base kaum Ionen.

</details>

**5. Gemisch (erhöhtes Niveau).** 20 mL eines Gemischs aus Salzsäure und Essigsäure werden mit Natronlauge (c = 0,5 mol/L) titriert. Knicke bei 2,0 mL und 6,0 mL. Berechne beide Konzentrationen. [Aufgabe laden](?mode=kurve&sys=mix-naoh&cs=0.05&c2=0.1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$c(\text{HCl}) = 0{,}5 \cdot 2{,}0 / 20 = 0{,}05\ \text{mol/L}$; $c(\text{Essigsäure}) = 0{,}5 \cdot (6{,}0 - 2{,}0) / 20 = 0{,}10\ \text{mol/L}$

</details>

**6. Fällungstitration (erhöhtes Niveau).** 100 mL Leitungswasser verbrauchen bis zum Knick 5,0 mL Silbernitrat-Lösung (c = 0,02 mol/L). Wie viel mg Chlorid enthält ein Liter? [Aufgabe laden](?mode=kurve&sys=nacl-agno3&cs=0.001&vs=100&aq=0&ct=0.02&_hide=1)

<details><summary>Lösung anzeigen</summary>

$n(\text{Cl}^-) = 0{,}02 \cdot 5{,}0 = 0{,}10\ \text{mmol}$ in 100 mL, also 1,0 mmol/L. $\beta = 1{,}0 \cdot 35{,}45 = 35{,}5\ \text{mg/L}$.

</details>

**7. Kohlrausch (erhöhtes Niveau).** Warum kann man Λ° von Kaliumchlorid durch Verlängern der Messkurve bestimmen, von Essigsäure aber nicht? [Aufgabe laden](?mode=kohlrausch&kc=0.01&_hide=1)

<details><summary>Lösung anzeigen</summary>

KCl ist vollständig dissoziiert; Λ hängt linear von √c ab (Kohlrausch), die Gerade lässt sich bis c = 0 verlängern. Bei Essigsäure ändert sich der Protolysegrad α stark mit c (Ostwald): Λ steigt bei kleinen c steil an, eine Gerade gibt es nicht. Λ° der Essigsäure erhält man aus λ(H₃O⁺) + λ(CH₃COO⁻).

</details>

## Ideen für den Unterricht

- **Einstieg:** Leitfähigkeit von Wasser, Salzsäure, Natronlauge und Kochsalzlösung gleicher Konzentration vergleichen. Warum leitet Salzsäure am besten?
- **Vermuten vor dem Messen:** Die Lernenden skizzieren die Kurve für HCl + NaOH, bevor sie titrieren („Erst vermuten“).
- **Teilchenebene:** In der Ansicht „Ionen-Beiträge“ beschreiben, welche Fläche schrumpft und welche wächst.
- **Realversuch:** Die Leitfähigkeitstitration ist ein typischer Schulversuch (Schutzbrille; Bariumverbindungen sind giftig, Silbernitrat ätzend und färbt die Haut). Die Simulation ersetzt ihn nicht, eignet sich aber zum Vorbereiten und Auswerten.
- **Häufige Fehlvorstellungen:** „Bei der Neutralisation verschwinden Ionen“, „am Äquivalenzpunkt ist κ null“, „mehr Ionen leiten immer besser“, „schwache Säuren kann man nicht titrieren“.
- **Vernetzung:** Säure-Base-Titration mit pH-Kurve, Löslichkeitsprodukt, Elektrolyse (warum Wechselspannung), Ostwaldsches Verdünnungsgesetz.
