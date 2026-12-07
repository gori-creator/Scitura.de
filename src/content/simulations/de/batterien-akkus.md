---
description: Batterien und Akkus interaktiv – Zellen im Schnitt mit Teilchenlupe, Entladekurven, Bleiakku mit Säureheber, Lithium-Ionen-Akku mit CC-CV-Ladung, Zellen in Reihe und parallel, Vergleich der Zelltypen und Kapazität aus den Faraday-Gesetzen.
---

## Worum geht es?

In einer Batterie ist kein Strom gespeichert, sondern **Stoffe**: Zink und Braunstein, Blei und Bleidioxid, Lithium im Grafit. Verbindet man die beiden Pole über ein Gerät, reagieren diese Stoffe miteinander, und zwar getrennt: Am **Minuspol** geben Teilchen Elektronen ab (Oxidation), am **Pluspol** nehmen andere Teilchen Elektronen auf (Reduktion). Die Elektronen fließen durch das Gerät, im Inneren der Zelle wandern Ionen durch den **Elektrolyten**. Eine technische Zelle ist also eine galvanische Zelle, die handlich verpackt ist.

Man unterscheidet zwei Arten:

- **Primärzellen** (Batterien im engeren Sinn) liefern einmal Strom. Danach sind die Stoffe verbraucht, die Rückreaktion läuft nicht sauber ab. Beispiele: Zink-Kohle-Zelle, Alkali-Mangan-Zelle.
- **Sekundärzellen** (Akkus) lassen sich laden. Beim Laden erzwingt ein Ladegerät die Rückreaktion – das ist eine Elektrolyse. Beispiele: Bleiakku, Nickel-Metallhydrid-Akku, Lithium-Ionen-Akku.

### Aufbau einer Zelle

Jede Zelle hat dieselben Bauteile: Minuspol und Pluspol mit ihren aktiven Massen, einen Elektrolyten, der Ionen leitet, einen **Separator**, der die Elektroden trennt und trotzdem Ionen durchlässt, **Ableiter**, die den Strom aus den Massen holen, und ein Gehäuse. In der Alkali-Mangan-Zelle steckt das Zinkpulver als Gel in der Mitte, der Braunstein liegt als Ring am Stahlbecher – deshalb ist dort der Becher der Pluspol.

### Elektrodenreaktionen beim Entladen

Alkali-Mangan-Zelle (Kalilauge als Elektrolyt):

$$
\begin{aligned}
\text{Minuspol (Anode):}\quad & \text{Zn} + 2\,\text{OH}^- \rightarrow \text{ZnO} + \text{H}_2\text{O} + 2\,\text{e}^- \\
\text{Pluspol (Kathode):}\quad & 2\,\text{MnO}_2 + 2\,\text{H}_2\text{O} + 2\,\text{e}^- \rightarrow 2\,\text{MnO(OH)} + 2\,\text{OH}^-
\end{aligned}
$$

Bleiakku (verdünnte Schwefelsäure):

$$
\begin{aligned}
\text{Minuspol:}\quad & \text{Pb} + \text{SO}_4^{2-} \rightarrow \text{PbSO}_4 + 2\,\text{e}^- \\
\text{Pluspol:}\quad & \text{PbO}_2 + \text{SO}_4^{2-} + 4\,\text{H}^+ + 2\,\text{e}^- \rightarrow \text{PbSO}_4 + 2\,\text{H}_2\text{O}
\end{aligned}
$$

An beiden Platten entsteht Bleisulfat, und die Schwefelsäure wird verbraucht. Deshalb sinkt beim Entladen die **Dichte der Säure**: von etwa 1,28 g/cm³ (voll) auf etwa 1,12 g/cm³ (leer). Mit einem Säureheber lässt sich so der Ladezustand messen. Als Faustregel gilt für die Ruhespannung einer Bleizelle $U_0 \approx \rho + 0{,}84\,\text{V}$ (Dichte in g/cm³ als Zahl).

Lithium-Ionen-Akku: Lithium ist im Grafit eingelagert und wandert als Li⁺ durch den Elektrolyten in das Metalloxid. Beim Laden wandert es zurück. Man spricht vom „Schaukelstuhl“-Prinzip, denn metallisches Lithium soll dabei nie entstehen.

$$
\text{LiC}_6 + \text{CoO}_2 \rightarrow \text{C}_6 + \text{LiCoO}_2
$$

### Laden: Die Pole bleiben, Anode und Kathode tauschen

Beim Laden laufen alle Reaktionen rückwärts. Am Minuspol wird jetzt reduziert, er ist also die **Kathode**. Am Pluspol wird oxidiert, er ist die **Anode**. Die Pole selbst ändern sich nicht: Der Pluspol des Akkus kommt an den Pluspol des Ladegeräts. Wird ein Bleiakku überladen, zersetzt der Strom Wasser. Am Minuspol entsteht Wasserstoff, am Pluspol Sauerstoff, zusammen ist das **Knallgas**.

### Kapazität und Energie

Die **Kapazität** gibt an, wie viel Ladung eine Zelle liefert, in Amperestunden: $Q = I \cdot t$, mit $1\,\text{Ah} = 3600\,\text{C}$. Die **Energie** hängt zusätzlich von der Spannung ab: $W = U \cdot Q$, in Wattstunden. Schaltet man Zellen **in Reihe**, addieren sich die Spannungen. Schaltet man sie **parallel**, addieren sich die Kapazitäten. Die Energie wächst in beiden Fällen mit der Zahl der Zellen.

Mit den Faraday-Gesetzen lässt sich die **theoretische Kapazität** eines Elektrodenstoffs berechnen. Für Zink ($z = 2$, $M = 65{,}38$ g/mol) gilt:

$$
\frac{Q}{m} = \frac{z \cdot F}{M} = \frac{2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}}}{65{,}38\,\tfrac{\text{g}}{\text{mol}}} = 2952\,\tfrac{\text{C}}{\text{g}} = 820\,\tfrac{\text{mAh}}{\text{g}}
$$

Reale Zellen erreichen nur einen Teil davon, denn Gehäuse, Ableiter, Elektrolyt und Wasser wiegen mit, und nicht die ganze Masse reagiert.

### Entladekurve und Innenwiderstand

Unter Last ist die Spannung an den Polen, die **Klemmenspannung**, kleiner als die **Ruhespannung** $U_0$. Ein Teil der Spannung fällt am **Innenwiderstand** $R_i$ ab:

$$
U = U_0 - I \cdot R_i
$$

„Leer“ heißt nicht „keine Spannung“: Eine Zelle gilt als leer, wenn die Klemmenspannung die **Entladeschlussspannung** erreicht, bei der Alkali-Mangan-Zelle etwa 0,9 V. Bei hohem Strom ist das früher erreicht. Man bekommt dann weniger Ladung und weniger Energie aus der Zelle.

## Ausprobieren

1. [Alkali-Mangan-Zelle](?mode=aufbau&cell=alkaline): Abspielen und die Bauteile antippen. Wo geben Teilchen Elektronen ab, wo nehmen sie welche auf?
2. [Lithium-Ionen-Akku](?mode=aufbau&cell=li-ion): Beobachte die Teilchenlupen an beiden Elektroden. Welches Teilchen wandert durch den Elektrolyten?
3. [Zink-Kohle gegen Alkali](?mode=entladen&cell=zinc-carbon&ref=alkaline&rate=0.1): Beide Zellen liefern denselben Strom. Welche hält länger, und woran liegt das?
4. [Bleiakku entladen](?mode=entladen&cell=lead-acid&rate=0.2): Beobachte den Säureheber. Warum wird die Säure dünner?
5. [Bleiakku überladen](?mode=laden&cell=lead-acid&over=1&soc=0.5&crate=0.2): Was passiert, wenn der Akku voll ist und weiter Strom fließt?
6. [Li-Ionen laden](?mode=laden&cell=li-ion&soc=0.1&crate=0.5): Erst konstanter Strom, dann konstante Spannung. Wann beginnt der Strom zu sinken?
7. [Autobatterie](?mode=schaltung&cell=lead-acid&ns=6&np=1): Sechs Bleizellen in Reihe. Wie hängen Spannung und Kapazität von der Schaltung ab?
8. [Akkupack 3s2p](?mode=schaltung&cell=li-ion&ns=3&np=2): Was ändert sich, wenn du einen dritten Strang parallel schaltest?
9. [Smartphone](?mode=vergleich&app=phone&cell=lead-acid): Warum steckt im Smartphone kein Bleiakku? Wähle einen besseren Zelltyp.
10. [Hoher Strom](?mode=entladen&lvl=adv&cell=alkaline&load=motor&rate=1): Die Klemmenspannung bricht ein. Vergleiche sie mit der Ruhespannung.
11. [Lithium](?mode=kapazitaet&lvl=adv&mat=li&m=1&cell=li-ion): Warum liefert ein Gramm Lithium so viel mehr Ladung als ein Gramm Blei?

## Bedienung

- **Ansicht:** Aufbau, Entladen, Laden, Schaltung, Vergleich und Kapazität. Die Ansicht Kapazität und die Kennlinien mit Ruhespannung sind für das erhöhte Niveau gedacht.
- **Aufbau:** Abspielen lässt die Zelle arbeiten. Die Elektronen laufen durch den Draht, die Ionen durch den Elektrolyten, und die Lupen zeigen, wie sich die Stoffe an Minus- und Pluspol umwandeln. Tippe ein Bauteil an, um es zu benennen. Bei Akkus schaltet **Richtung** auf Laden um.
- **Entladen:** Zelltyp, Gerät und Belastung wählen (1 C ist der Strom, der die Zelle in etwa einer Stunde leert). Abspielen entlädt im Zeitraffer. **Kurve merken** behält eine Kurve zum Vergleich, die **Vergleichskurve** zeigt einen anderen Zelltyp beim gleichen Strom.
- **Laden:** Ladestrom und Ladezustand zu Beginn wählen. Beim Bleiakku zeigt der Säureheber die Dichte. **Ohne Abschaltung weiterladen** zeigt, was beim Überladen passiert.
- **Schaltung:** Zahl der Zellen in Reihe und der Stränge parallel; rechts steht die Rechnung.
- **Vergleich:** Anwendung wählen und einen Bereich im Diagramm antippen. Die Karte nennt Gründe für und gegen den Zelltyp.
- **Kapazität:** Elektrodenmaterial und Masse wählen; die Rechnung geht von der Masse über die Stoffmenge zur Ladung.
- **Zahlenwerte** blendet Ergebnisse aus, damit man erst selbst rechnet.

## Modellgrenzen

- Die Entladekurven sind vereinfachte Stützpunkt-Kurven typischer Zellen (**Richtwerte**), keine Herstellerdaten. Die Temperatur wird nicht berücksichtigt.
- Der Innenwiderstand ist konstant (**Modellannahme**). In Wirklichkeit steigt er gegen Ende der Entladung und bei Kälte. Den steilen Abfall kurz vor dem Ende bildet ein einfacher Knick nach.
- Bei hohem Strom liefert die Zelle weniger Ladung; das rechnet die Simulation nach Peukert mit festem Exponenten (**Modellannahme**).
- Die Säuredichte des Bleiakkus ändert sich linear mit dem Ladezustand; die Ruhespannung folgt der Faustregel $U_0 \approx \rho + 0{,}84\,\text{V}$ (**Richtwert**).
- Energiedichten, Zyklenzahlen und Selbstentladung sind gerundete typische Werte (**Richtwerte**) und streuen je nach Bauform stark.
- Die Reaktionen der Zink-Kohle- und Alkali-Mangan-Zelle stehen in der üblichen Schulschreibweise mit MnO(OH); die genaue Chemie der Braunsteinelektrode ist komplizierter.

## Aufgaben

### Aufgabe 1: Die Alkali-Mangan-Zelle (Grundniveau)

Stelle die Elektrodenreaktionen der Alkali-Mangan-Zelle beim Entladen auf. Welcher Pol ist die Anode, welcher die Kathode? Woran erkennst du Oxidation und Reduktion? [Aufgabe laden](?mode=aufbau&cell=alkaline&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Minuspol (Anode, Oxidation): $\text{Zn} + 2\,\text{OH}^- \rightarrow \text{ZnO} + \text{H}_2\text{O} + 2\,\text{e}^-$. Zink gibt Elektronen ab, die Oxidationszahl steigt von 0 auf +II. Pluspol (Kathode, Reduktion): $2\,\text{MnO}_2 + 2\,\text{H}_2\text{O} + 2\,\text{e}^- \rightarrow 2\,\text{MnO(OH)} + 2\,\text{OH}^-$. Mangan nimmt Elektronen auf und geht von +IV auf +III. Gesamt: $\text{Zn} + 2\,\text{MnO}_2 + \text{H}_2\text{O} \rightarrow \text{ZnO} + 2\,\text{MnO(OH)}$. [In der Simulation zeigen](?mode=aufbau&cell=alkaline&ox=1)

</details>

### Aufgabe 2: Batterie oder Akku? (Grundniveau)

Warum kann man einen Bleiakku laden, eine Zink-Kohle-Zelle aber nicht? Begründe an den Reaktionen. [Aufgabe laden](?mode=laden&cell=zinc-carbon&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Beim Bleiakku bleibt das Bleisulfat als fester Stoff an beiden Platten haften. Beim Laden lässt es sich wieder zu Blei und Bleidioxid umsetzen, die Reaktion läuft sauber rückwärts. In der Zink-Kohle-Zelle löst sich der Zinkbecher als Zn²⁺ auf, und Ammoniak entsteht. Beim Laden würde sich Zink ungleichmäßig abscheiden, außerdem bildet sich Gas. Die Zelle kann auslaufen oder platzen. [In der Simulation zeigen](?mode=aufbau&cell=lead-acid&dir=chg)

</details>

### Aufgabe 3: Wie lange hält die Zelle? (Grundniveau)

Eine Mignon-Zelle hat 2500 mAh. Wie lange kann sie rechnerisch ein Gerät mit 250 mA betreiben? Vergleiche mit der Simulation und erkläre den Unterschied. [Aufgabe laden](?mode=entladen&cell=alkaline&rate=0.1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$t = Q / I = 2500\,\text{mAh} / 250\,\text{mA} = 10\,\text{h}$. Die Simulation liefert nur etwa 8 h und knapp 2 Ah. Die 2500 mAh gelten für einen kleinen Strom (25 mA). Bei 250 mA sinkt die Spannung früher auf die Entladeschlussspannung von 0,9 V, ein Teil des Zinks und des Braunsteins bleibt ungenutzt. [In der Simulation zeigen](?mode=entladen&cell=alkaline&rate=0.1)

</details>

### Aufgabe 4: Energie in Wattstunden (Grundniveau)

Berechne die Energie einer Mignon-Zelle (1,5 V; 2,5 Ah) und eines Smartphone-Akkus (3,85 V; 4000 mAh). Wie viele Mignon-Zellen bräuchte man für die Energie des Smartphone-Akkus? [Aufgabe laden](?mode=schaltung&cell=alkaline&ns=1&np=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$W = U \cdot Q = 1{,}5\,\text{V} \cdot 2{,}5\,\text{Ah} = 3{,}75\,\text{Wh}$. Smartphone: $3{,}85\,\text{V} \cdot 4{,}0\,\text{Ah} = 15{,}4\,\text{Wh}$. Das entspricht etwa vier Mignon-Zellen ($15{,}4 / 3{,}75 \approx 4{,}1$). [In der Simulation zeigen](?mode=schaltung&cell=alkaline&ns=1&np=1)

</details>

### Aufgabe 5: Die Autobatterie (Grundniveau)

Eine Bleizelle hat 2,0 V. Wie viele Zellen braucht eine 12-V-Autobatterie, und wie sind sie geschaltet? Welche Energie speichert die Batterie bei 60 Ah? [Aufgabe laden](?mode=schaltung&cell=lead-acid&ns=1&np=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$12\,\text{V} / 2{,}0\,\text{V} = 6$ Zellen in Reihe. In Reihe addieren sich die Spannungen, die Kapazität bleibt bei 60 Ah. $W = 12\,\text{V} \cdot 60\,\text{Ah} = 720\,\text{Wh}$. [In der Simulation zeigen](?mode=schaltung&cell=lead-acid&ns=6&np=1)

</details>

### Aufgabe 6: Der Säureheber (Grundniveau)

Entlade den Bleiakku und beobachte den Säureheber. Warum sinkt die Dichte der Säure? Welche Ruhespannung erwartest du bei einer Dichte von 1,20 g/cm³? [Aufgabe laden](?mode=entladen&cell=lead-acid&rate=0.2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

An beiden Platten werden Sulfat-Ionen zu Bleisulfat gebunden, am Pluspol zusätzlich H⁺ zu Wasser. Die Schwefelsäure wird weniger, Wasser entsteht. Die Lösung wird dünner und leichter. Faustregel: $U_0 \approx 1{,}20 + 0{,}84 = 2{,}04\,\text{V}$; das entspricht etwa halber Ladung. [In der Simulation zeigen](?mode=entladen&cell=lead-acid&rate=0.2)

</details>

### Aufgabe 7: Laden und Überladen (erhöhtes Niveau)

Stelle die Elektrodenreaktionen beim Laden des Bleiakkus auf und ordne Anode und Kathode zu. Was passiert, wenn man weiterlädt, obwohl der Akku voll ist? Wie viel Wasserstoff entsteht in einer Stunde bei 12 A? [Aufgabe laden](?mode=laden&cell=lead-acid&over=1&soc=0.5&crate=0.2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Minuspol (jetzt Kathode, Reduktion): $\text{PbSO}_4 + 2\,\text{e}^- \rightarrow \text{Pb} + \text{SO}_4^{2-}$. Pluspol (jetzt Anode, Oxidation): $\text{PbSO}_4 + 2\,\text{H}_2\text{O} \rightarrow \text{PbO}_2 + \text{SO}_4^{2-} + 4\,\text{H}^+ + 2\,\text{e}^-$. Ist das Bleisulfat aufgebraucht, zersetzt der Strom Wasser: Wasserstoff am Minuspol, Sauerstoff am Pluspol, also Knallgas. $n(\text{e}^-) = 12\,\text{A} \cdot 3600\,\text{s} / 96\,485\,\tfrac{\text{C}}{\text{mol}} = 0{,}448\,\text{mol}$, $n(\text{H}_2) = 0{,}224\,\text{mol} \approx 5{,}5\,\text{L}$ (bei 25 °C) und halb so viel Sauerstoff. Deshalb muss man beim Laden lüften und Funken vermeiden. [In der Simulation zeigen](?mode=laden&cell=lead-acid&over=1&soc=0.5&crate=0.2)

</details>

### Aufgabe 8: Der Lithium-Ionen-Akku (erhöhtes Niveau)

Stelle die Elektrodenreaktionen beim Laden auf. Warum begrenzt das Ladegerät die Spannung auf 4,2 V und lädt am Ende mit sinkendem Strom (CC-CV)? Warum darf dabei kein metallisches Lithium entstehen? [Aufgabe laden](?mode=aufbau&cell=li-ion&dir=chg&lvl=adv&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Minuspol (Kathode beim Laden): $\text{C}_6 + \text{Li}^+ + \text{e}^- \rightarrow \text{LiC}_6$. Pluspol (Anode beim Laden): $\text{LiCoO}_2 \rightarrow \text{CoO}_2 + \text{Li}^+ + \text{e}^-$. Wird zu schnell oder über 4,2 V geladen, passt das Lithium nicht mehr schnell genug in den Grafit. Dann scheidet es sich als Metall ab, in feinen Nadeln (Dendriten). Diese können den Separator durchstoßen und einen inneren Kurzschluss auslösen; die Zelle kann sich stark erhitzen und brennen. Deshalb wird zuerst mit konstantem Strom geladen und dann bei 4,2 V mit sinkendem Strom. [In der Simulation zeigen](?mode=laden&cell=li-ion&soc=0.1&crate=0.5)

</details>

### Aufgabe 9: Kapazität von einem Gramm Zink (erhöhtes Niveau)

Berechne mit den Faraday-Gesetzen, wie viel Ladung (in mAh) ein Gramm Zink höchstens liefern kann. Wie viel Zink braucht man mindestens für 2,5 Ah? [Aufgabe laden](?mode=kapazitaet&lvl=adv&mat=zn&m=1&cell=alkaline&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$n(\text{Zn}) = 1\,\text{g} / 65{,}38\,\tfrac{\text{g}}{\text{mol}} = 0{,}0153\,\text{mol}$, $n(\text{e}^-) = 2 \cdot n = 0{,}0306\,\text{mol}$, $Q = n(\text{e}^-) \cdot F = 2952\,\text{C} = 0{,}820\,\text{Ah} = 820\,\text{mAh}$. Für 2,5 Ah braucht man $2{,}5 / 0{,}820 \approx 3{,}05\,\text{g}$ Zink. Eine echte Mignon-Zelle enthält etwas mehr, weil nicht alles Zink umgesetzt wird. [In der Simulation zeigen](?mode=kapazitaet&lvl=adv&mat=zn&m=1&cell=alkaline)

</details>

### Aufgabe 10: Theoretische Energiedichte des Bleiakkus (erhöhtes Niveau)

Berechne aus der Gesamtreaktion $\text{Pb} + \text{PbO}_2 + 2\,\text{H}_2\text{SO}_4 \rightarrow 2\,\text{PbSO}_4 + 2\,\text{H}_2\text{O}$ die theoretische Kapazität je Kilogramm Edukte und die Energiedichte bei 2,05 V. Vergleiche mit dem Richtwert von 30–40 Wh/kg. [Aufgabe laden](?mode=kapazitaet&lvl=adv&mat=pb&m=1&cell=lead-acid&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Je Formelumsatz fließen 2 mol Elektronen, also $2 \cdot 26{,}8\,\text{Ah} = 53{,}6\,\text{Ah}$. Die Masse der Edukte ist $207{,}2 + 239{,}2 + 2 \cdot 98{,}08 = 642{,}6\,\text{g}$. Daraus folgen $53{,}6\,\text{Ah} / 0{,}6426\,\text{kg} = 83{,}4\,\tfrac{\text{Ah}}{\text{kg}}$ und $83{,}4 \cdot 2{,}05\,\text{V} \approx 171\,\tfrac{\text{Wh}}{\text{kg}}$. Reale Akkus erreichen nur etwa ein Fünftel davon: Gitter, Gehäuse und das Wasser der Säure wiegen mit, und die Platten werden nicht vollständig umgesetzt. [In der Simulation zeigen](?mode=kapazitaet&lvl=adv&mat=pb&m=1&cell=lead-acid)

</details>

### Aufgabe 11: Der Innenwiderstand (erhöhtes Niveau)

Ein Akku hat die Ruhespannung 3,7 V und den Innenwiderstand 0,15 Ω. Welche Klemmenspannung misst man bei 2 A? Welche Leistung wird dabei in der Zelle zu Wärme? Prüfe die Rechnung an der Alkali-Mangan-Zelle in der Simulation (ebenfalls 0,15 Ω). [Aufgabe laden](?mode=entladen&lvl=adv&cell=alkaline&rate=0.8&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$U = U_0 - I \cdot R_i = 3{,}7\,\text{V} - 2\,\text{A} \cdot 0{,}15\,\Omega = 3{,}4\,\text{V}$. In der Zelle wird $P = I^2 \cdot R_i = 4\,\text{A}^2 \cdot 0{,}15\,\Omega = 0{,}6\,\text{W}$ zu Wärme. In der Simulation liegt die Klemmenspannung bei 2 A ebenfalls 0,30 V unter der Ruhespannung. Die Zelle erreicht die Entladeschlussspannung deshalb schon nach etwa 1,2 Ah statt nach 2,5 Ah. [In der Simulation zeigen](?mode=entladen&lvl=adv&cell=alkaline&rate=0.8)

</details>

### Aufgabe 12: Akkupack 3s2p (erhöhtes Niveau)

Ein Akkupack besteht aus Lithium-Ionen-Zellen mit je 3,6 V und 3,0 Ah: jeweils drei in Reihe, zwei solche Stränge parallel. Berechne Spannung, Kapazität und Energie. Wie schwer wäre ein Bleiakku mit derselben Energie (etwa 35 Wh/kg), wenn eine Lithium-Zelle 47 g wiegt? [Aufgabe laden](?mode=schaltung&cell=li-ion&ns=3&np=2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$U = 3 \cdot 3{,}6\,\text{V} = 10{,}8\,\text{V}$, $Q = 2 \cdot 3{,}0\,\text{Ah} = 6{,}0\,\text{Ah}$, $W = 10{,}8\,\text{V} \cdot 6{,}0\,\text{Ah} = 64{,}8\,\text{Wh}$. Die sechs Zellen wiegen $6 \cdot 47\,\text{g} = 0{,}28\,\text{kg}$, ein Bleiakku bräuchte $64{,}8 / 35 \approx 1{,}9\,\text{kg}$, also fast siebenmal so viel. [In der Simulation zeigen](?mode=schaltung&cell=li-ion&ns=3&np=2)

</details>

## Lehrplanbezug

Batterien und Akkus gehören in den meisten Ländern zur Elektrochemie der Oberstufe, oft schon mit einem Einstieg in der Mittelstufe. Je nach Lehrplan gehören dazu:

- Aufbau und Funktion von Primärzellen und Akkus als galvanische Zellen; Elektrodenreaktionen mit Oxidation und Reduktion
- Laden als Elektrolyse; Rollen von Anode und Kathode beim Laden und Entladen
- Kapazität und Energie, Reihen- und Parallelschaltung von Zellen
- Vergleich von Zelltypen nach Spannung, Energiedichte, Lebensdauer, Rohstoffen, Sicherheit und Entsorgung
- auf erhöhtem Niveau: Kapazitätsberechnung mit den Faraday-Gesetzen, Kennlinien mit Innenwiderstand, Lithium-Ionen-Akku als Beispiel moderner Energiespeicher

## Ideen für den Unterricht

- **Batterie öffnen – aber nur im Bild:** Echte Batterien werden nicht geöffnet. Die Schnittbilder der Simulation ersetzen das. Die Lernenden benennen die Bauteile zuerst selbst und prüfen dann durch Antippen.
- **Realversuch Bleiakku:** Zwei Bleibleche in verdünnter Schwefelsäure, kurz mit 4 V laden (Bleidioxid bildet sich braun am Pluspol), dann einen kleinen Motor oder eine Leuchtdiode betreiben. Schutzbrille, Schwefelsäure ist ätzend, Blei und Bleiverbindungen sind giftig. Beim Laden entsteht Knallgas, deshalb lüften und offene Flammen fernhalten. Gefährdungsbeurteilung nach den aktuellen Vorgaben der Schule.
- **Messen statt glauben:** Eine Mignon-Zelle über einen Widerstand (etwa 10 Ω) entladen und die Spannung jede Viertelstunde messen. Die Kurve sieht aus wie in der Simulation.
- **Anwendungen begründen:** In der Ansicht Vergleich entscheiden Gruppen für je eine Anwendung und vertreten ihre Wahl. Danach vergleichen alle die Gründe: Masse, Selbstentladung, Zyklen, Strom.
- **Entsorgung und Rohstoffe:** Alte Batterien gehören in die Sammelbox. Bleiakkus werden fast vollständig recycelt; bei Lithium-Akkus sind Cobalt, Nickel und Lithium wertvolle und kritische Rohstoffe.
- **Typische Fehlvorstellungen:**
  - „In der Batterie ist Strom gespeichert.“ – Gespeichert sind Stoffe, die beim Entladen reagieren.
  - „Elektronen wandern durch den Elektrolyten.“ – Im Elektrolyten wandern Ionen, Elektronen nur durch den Draht.
  - „Eine leere Batterie hat keine Spannung mehr.“ – Sie liegt nur unter der Entladeschlussspannung.
  - „Beim Laden wird der Pluspol zum Minuspol.“ – Die Pole bleiben; Anode und Kathode tauschen.
  - „Mehr Volt heißt längere Laufzeit.“ – Die Laufzeit hängt an der Energie und am Verbrauch.
  - „Mit mehr Strom holt man mehr aus der Batterie.“ – Bei hohem Strom liefert sie weniger Ladung und weniger Energie.
- **Weiterführend:** Brennstoffzelle (die Stoffe werden von außen zugeführt), Elektrolyse und Faraday-Gesetze, Spannungsreihe.
