---
description: Elektrolyse interaktiv – Kupfer(II)-chlorid und Zinkiodid im U-Rohr, Wasserzerlegung im Hofmann-Apparat, Zersetzungsspannung aus der Strom-Spannungs-Kurve, Überspannung, Abscheidungspotenziale und Kupferraffination.
---

## Worum geht es?

In einer galvanischen Zelle läuft eine Redoxreaktion freiwillig ab und liefert Strom. Bei der **Elektrolyse** ist es umgekehrt: Eine äußere Spannungsquelle **erzwingt** eine Redoxreaktion, die von allein nicht abläuft. So gewinnt man Chlor, Wasserstoff, Natronlauge, Aluminium und reines Kupfer; beim Laden eines Akkus läuft ebenfalls eine Elektrolyse.

Ein einfacher Aufbau besteht aus

- einem **Netzgerät** (Gleichspannung), dessen Minuspol und Pluspol mit je einer Elektrode verbunden sind,
- zwei **Elektroden** aus einem Stoff, der selbst nicht reagiert (Graphit, Platin),
- einer **Elektrolytlösung** mit beweglichen Ionen, zum Beispiel Kupfer(II)-chlorid-Lösung in einem U-Rohr,
- einem **Strommesser** im Stromkreis.

Was an den Elektroden geschieht, legt der Pol fest:

- Der **Minuspol** liefert Elektronen. Dort werden Teilchen **reduziert**, die Elektrode heißt **Kathode**. Bei Kupfer(II)-chlorid: $\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$, ein roter Kupferbelag wächst.
- Der **Pluspol** nimmt Elektronen auf. Dort werden Teilchen **oxidiert**, die Elektrode heißt **Anode**: $2\,\text{Cl}^- \rightarrow \text{Cl}_2 + 2\,\text{e}^-$, es steigen Bläschen von gelbgrünem, stechend riechendem Chlor auf.
- Gesamtreaktion: $\text{Cu}^{2+} + 2\,\text{Cl}^- \rightarrow \text{Cu} + \text{Cl}_2$

Die Merkregel aus der galvanischen Zelle gilt weiter: **Anode = Oxidation, Kathode = Reduktion.** Nur die Pole sind vertauscht. Bei der Elektrolyse ist die Anode der Pluspol, in der galvanischen Zelle der Minuspol.

**Wer trägt den Strom?** Im Draht fließen Elektronen. In der Lösung gibt es keine freien Elektronen; dort wandern **Ionen**: Kationen (Cu²⁺, Zn²⁺, H⁺) zum Minuspol, Anionen (Cl⁻, I⁻, OH⁻) zum Pluspol. Erst an den Elektrodenoberflächen werden Elektronen übergeben. Die Teilchen-Lupe in der Ansicht „Versuch“ zeigt das.

### Zinkiodid und die Gegenspannung

Bei der Elektrolyse von Zinkiodid-Lösung wachsen am Minuspol graue, nadelige Zinkkristalle, am Pluspol färbt sich die Lösung durch Iod braun:

$$
\text{Zn}^{2+} + 2\,\text{I}^- \rightarrow \text{Zn} + \text{I}_2
$$

Klemmt man danach das Netzgerät ab und schließt ein Voltmeter an, zeigt es etwa **1,3 V**. Die entstandenen Stoffe Zink und Iod bilden eine **galvanische Zelle**, die gegen das Netzgerät arbeitet. Diese **Gegenspannung** (auch Polarisationsspannung) muss das Netzgerät mindestens überwinden, bevor die Elektrolyse dauerhaft läuft. Sie lässt sich mit der Nernst-Gleichung aus den Potenzialen der Produkte berechnen. In der Simulation (0,5 mol/L ZnI₂, also $c(\text{I}^-) = 1\,\text{mol/L}$):

$$
U = E(\text{I}_2/\text{I}^-) - E(\text{Zn}^{2+}/\text{Zn}) = 0{,}54\,\text{V} - (-0{,}76\,\text{V} + 0{,}0296\,\text{V} \cdot \lg 0{,}5) \approx 1{,}31\,\text{V}
$$

### Zersetzungsspannung

Erhöht man die Spannung am Netzgerät langsam, fließt zunächst fast kein Strom. Erst ab der **Zersetzungsspannung** $U_Z$ steigt die Stromstärke deutlich und ungefähr linear an. Man bestimmt $U_Z$, indem man durch den steilen, geraden Teil der Strom-Spannungs-Kurve eine Gerade legt und sie bis zur U-Achse verlängert (Ansicht „Zersetzungsspannung“). Oberhalb von $U_Z$ gilt näherungsweise

$$
I = \frac{U - U_Z}{R},
$$

wobei $R$ der Widerstand der Lösung ist. Konzentrierte Lösungen leiten besser, die Gerade ist dort steiler.

Für Zinkiodid und Zinkbromid stimmt $U_Z$ mit der Gegenspannung fast überein. Bei Salzsäure ist $U_Z$ mit etwa 2,2 V deutlich größer als die Gegenspannung von 1,36 V. Der Unterschied ist die **Überspannung** (siehe unten).

### Wasserzerlegung im Hofmann-Apparat

Reines Wasser leitet den Strom kaum, weil es fast keine Ionen enthält. Gibt man etwas Natriumsulfat oder Schwefelsäure hinzu, lässt sich Wasser zerlegen. An Platinelektroden entstehen:

- am Minuspol: $4\,\text{H}_2\text{O} + 4\,\text{e}^- \rightarrow 2\,\text{H}_2 + 4\,\text{OH}^-$
- am Pluspol: $2\,\text{H}_2\text{O} \rightarrow \text{O}_2 + 4\,\text{H}^+ + 4\,\text{e}^-$
- gesamt: $2\,\text{H}_2\text{O} \rightarrow 2\,\text{H}_2 + \text{O}_2$

Für dieselben vier Elektronen entstehen zwei Moleküle Wasserstoff, aber nur ein Molekül Sauerstoff. Bei gleichem Druck und gleicher Temperatur nehmen gleich viele Gasteilchen das gleiche Volumen ein (Satz von Avogadro), also gilt $V(\text{H}_2) : V(\text{O}_2) = 2 : 1$. Nachweise: Wasserstoff verbrennt mit einem **Ploppen** (Knallgasprobe), ein glimmender Holzspan **flammt** in Sauerstoff **auf** (Glimmspanprobe).

Natriumsulfat wird dabei nicht verbraucht. Seine Ionen tragen nur den Strom. Mit Universalindikator sieht man trotzdem eine Veränderung: Am Minuspol entstehen OH⁻-Ionen (basisch, blau bis violett), am Pluspol H⁺-Ionen (sauer, rot). Mischt man die Lösungen wieder, wird sie neutral.

### Vertieft: Abscheidungspotenzial und Überspannung

Welche Reaktion an einer Elektrode abläuft, entscheiden die **Abscheidungspotenziale**:

- An der Kathode wird der Stoff reduziert, der sich am leichtesten reduzieren lässt, also der mit dem **höchsten** Abscheidungspotenzial.
- An der Anode wird der Stoff oxidiert, der sich am leichtesten oxidieren lässt, also der mit dem **niedrigsten** Abscheidungspotenzial.
- Die Zersetzungsspannung ist die Differenz: $U_Z = E_\text{Abscheidung}(\text{Anode}) - E_\text{Abscheidung}(\text{Kathode})$.

Das Abscheidungspotenzial setzt sich aus zwei Teilen zusammen:

$$
E_\text{Abscheidung} = E_\text{Nernst} \pm \eta
$$

$E_\text{Nernst}$ berücksichtigt die Konzentrationen (bei Wasser auch den pH-Wert: $E(\text{H}^+/\text{H}_2) = -0{,}059\,\text{V} \cdot \text{pH}$, $E(\text{O}_2/\text{H}_2\text{O}) = 1{,}23\,\text{V} - 0{,}059\,\text{V} \cdot \text{pH}$). Die **Überspannung** $\eta$ ist ein zusätzlicher Betrag, den man vor allem bei der Bildung von **Gasen** braucht. An der Kathode wird $\eta$ abgezogen, an der Anode addiert. Sie hängt ab vom

- **Elektrodenwerkstoff:** Wasserstoff entsteht an platiniertem Platin fast ohne Überspannung (0,01 V bei 1 mA/cm²), an Graphit braucht er 0,47 V, an Quecksilber über 1 V,
- **Gas:** Sauerstoff hat meist eine große, Chlor eine kleine Überspannung,
- **Stromdichte:** Je größer der Strom pro Fläche, desto größer $\eta$. Typisch sind etwa 0,12 V mehr je Verzehnfachung der Stromdichte (Tafel-Gerade).

Beispiel Wasserzerlegung an platiniertem Platin bei 1 mA/cm²:

$$
U_Z = 1{,}23\,\text{V} + 0{,}46\,\text{V} + 0{,}01\,\text{V} = 1{,}70\,\text{V}
$$

### Vertieft: Warum Kochsalzlösung Wasserstoff und Chlor liefert

In Natriumchlorid-Lösung konkurrieren an jeder Elektrode zwei Reaktionen:

- **Kathode:** Na⁺ bräuchte −2,71 V. Wasser lässt sich viel leichter reduzieren: −0,41 V bei pH 7, an Graphit bei 100 mA/cm² mit Überspannung etwa −1,12 V. Es entsteht **Wasserstoff**, nie Natrium.
- **Anode:** Ohne Überspannung wäre Sauerstoff (0,82 V bei pH 7) klar im Vorteil gegenüber Chlor (1,36 V). Mit Überspannung liegen beide bei konzentrierter Lösung dicht beieinander, Chlor knapp vorn (1,52 V gegenüber 1,56 V). Es entsteht überwiegend **Chlor**. In verdünnter Lösung steigt das Chlor-Potenzial nach Nernst, dann entsteht vor allem Sauerstoff.

So entstehen in der Chloralkali-Elektrolyse Chlor, Wasserstoff und Natronlauge (die OH⁻-Ionen an der Kathode bleiben mit den Na⁺-Ionen in Lösung). Das Beispiel zeigt: Nicht das Ion, das am meisten vorhanden ist, reagiert, sondern der Stoff mit dem günstigsten Abscheidungspotenzial.

Auch **Zink** lässt sich aus wässriger Lösung abscheiden, obwohl $E°(\text{Zn}^{2+}/\text{Zn}) = -0{,}76\,\text{V}$ unter dem Wasserstoff-Potenzial liegt: Die Überspannung des Wasserstoffs an Graphit und an Zink ist so groß, dass Zink gewinnt. Darauf beruht die Zinkgewinnung durch Elektrolyse.

### Vertieft: Kupferraffination

Rohkupfer enthält einige Prozent andere Metalle. Man reinigt es, indem man es als **Anode** in eine Kupfersulfat-Lösung hängt; die **Kathode** ist ein dünnes Blech aus reinem Kupfer. Die Spannung ist klein (in der Industrie etwa 0,2 bis 0,4 V), denn an beiden Elektroden läuft dieselbe Reaktion in entgegengesetzter Richtung. Die Zersetzungsspannung ist null, man braucht nur die Spannung für den Widerstand der Lösung.

- An der Anode gehen Kupfer und alle **unedleren** Metalle (Zink, Eisen, Nickel) als Ionen in Lösung.
- **Edlere** Metalle (Silber, Gold) werden bei dieser kleinen Spannung nicht oxidiert. Sie fallen als **Anodenschlamm** zu Boden, aus dem man sie später gewinnt.
- An der Kathode scheidet sich nur **Kupfer** ab. Zn²⁺, Fe²⁺ und Ni²⁺ bleiben in Lösung, weil ihr Abscheidungspotenzial viel tiefer liegt.

Weil die Fremdmetalle Ladung verbrauchen, ohne Kupfer nachzuliefern, nimmt die Kupfer-Ionen-Konzentration langsam ab und die Fremdionen reichern sich an. Der Elektrolyt muss deshalb regelmäßig erneuert werden.

## Bedienung

- **Ansicht:** Versuch (U-Rohr), Wasserzerlegung (Hofmann-Apparat), Zersetzungsspannung (Strom-Spannungs-Kurve), Abscheidung (Potenzialleitern) und Raffination. Die letzten beiden sind für das erhöhte Niveau gedacht.
- **Niveau „Vertieft“:** schaltet Konzentration, Elektrodenwerkstoff, Stromdichte und weitere Elektrolyte frei.
- **Abspielen** startet die Elektrolyse im Zeitraffer; die bisher geflossene Ladung und die entstandene Stoffmenge stehen im Seitenfeld.
- **Netzgerät abklemmen:** Danach misst ein Voltmeter die Gegenspannung der entstandenen Stoffe.
- **Erst vorhersagen:** Vor dem Start wählst du für beide Pole, was entsteht. Die Auflösung kommt nach beiden Antworten.
- **Knallgas- und Glimmspanprobe** im Hofmann-Apparat, sobald genug Gas gesammelt ist.
- **Messwert eintragen** bzw. **Messreihe aufnehmen** in „Zersetzungsspannung“. Die Ausgleichsgerade erscheint ab zwei Punkten im steilen Bereich.

## Modellgrenzen

- Die Überspannungen sind **Richtwerte** aus einer Tabelle für 1 mA/cm², hochgerechnet mit einer typischen Tafel-Steigung (0,12 V je Zehnerpotenz für H₂ und O₂, 0,04 V für Cl₂). Echte Werte hängen stark von der Oberfläche und ihrer Vorbehandlung ab. Für Zink enthält die Tabelle keinen Wert.
- Überspannungen bei der Abscheidung von Metallen und bei der Bildung von Brom und Iod werden vernachlässigt.
- Salzlösungen werden als neutral (pH 7) gerechnet, obwohl zum Beispiel Kupfer(II)-chlorid-Lösung schwach sauer ist. pH-Änderungen an den Elektroden während des Versuchs gehen nicht in die Rechnung ein.
- Liegen zwei Abscheidungspotenziale weniger als 0,1 V auseinander, meldet die Simulation „überwiegend …, daneben …“; die genauen Anteile rechnet sie nicht.
- Konzentrationen statt Aktivitäten; der Widerstand der Lösung ist geschätzt. Die Produkte werden bei einer festen Stromdichte bestimmt und ändern sich bei kleiner Spannung nicht.
- Bei der Raffination sind die Fremdmetalle gleichmäßig in der Anode verteilt.

## Aufgaben

### Aufgabe 1: Kupfer(II)-chlorid

Beschreibe, was bei der Elektrolyse von Kupfer(II)-chlorid-Lösung an beiden Polen zu beobachten ist. Formuliere die Teilgleichungen und die Gesamtgleichung. [Aufgabe laden](?el=cucl2&U=6&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Am Minuspol (Kathode) bildet sich ein roter Kupferbelag: $\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$ (Reduktion). Am Pluspol (Anode) steigen Bläschen eines gelbgrünen, stechend riechenden Gases auf: $2\,\text{Cl}^- \rightarrow \text{Cl}_2 + 2\,\text{e}^-$ (Oxidation). Gesamt: $\text{Cu}^{2+} + 2\,\text{Cl}^- \rightarrow \text{Cu} + \text{Cl}_2$. Die blaue Farbe der Lösung wird mit der Zeit etwas blasser. [In der Simulation zeigen](?el=cucl2&U=6)

</details>

### Aufgabe 2: Zinkiodid vorhersagen

Was entsteht bei der Elektrolyse von Zinkiodid-Lösung am Minuspol, was am Pluspol? Sage zuerst voraus, dann prüfe. Warum färbt sich die Lösung an einem Pol braun? [Aufgabe laden](?el=zni2&U=4&ask=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Am Minuspol werden Zink-Ionen reduziert, es wachsen graue Zinkkristalle: $\text{Zn}^{2+} + 2\,\text{e}^- \rightarrow \text{Zn}$. Am Pluspol werden Iodid-Ionen oxidiert: $2\,\text{I}^- \rightarrow \text{I}_2 + 2\,\text{e}^-$. Iod löst sich mit den übrigen Iodid-Ionen braun (als $\text{I}_3^-$), deshalb die braunen Schlieren am Pluspol. Wasserstoff entsteht nicht, obwohl Wasser vorhanden ist (siehe Aufgabe 11). [In der Simulation zeigen](?el=zni2&U=4&lens=1)

</details>

### Aufgabe 3: Wer wandert wohin?

Schalte die Teilchen-Lupe ein. Welche Teilchen bewegen sich in der Lösung, welche im Draht? In welche Richtung? [Aufgabe laden](?el=zni2&U=4&lens=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

In der Lösung wandern nur Ionen: die positiven Zink-Ionen zum Minuspol, die negativen Iodid-Ionen zum Pluspol. Elektronen fließen nur im Draht, vom Minuspol des Netzgeräts zur Kathode und von der Anode zurück zum Pluspol. An den Oberflächen der Elektroden werden sie an die Ionen abgegeben bzw. von ihnen aufgenommen. [In der Simulation zeigen](?el=zni2&U=4&lens=1)

</details>

### Aufgabe 4: Wasserzerlegung

Im Hofmann-Apparat entsteht am Minuspol doppelt so viel Gas wie am Pluspol. Begründe das Verhältnis mit den Teilgleichungen und nenne die Nachweise. [Aufgabe laden](?mode=wasser&wel=na2so4&U=8&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Minuspol: $4\,\text{H}_2\text{O} + 4\,\text{e}^- \rightarrow 2\,\text{H}_2 + 4\,\text{OH}^-$, Pluspol: $2\,\text{H}_2\text{O} \rightarrow \text{O}_2 + 4\,\text{H}^+ + 4\,\text{e}^-$. Für vier Elektronen entstehen zwei Moleküle H₂ und ein Molekül O₂. Gleich viele Gasteilchen nehmen bei gleichen Bedingungen das gleiche Volumen ein, also $V(\text{H}_2) : V(\text{O}_2) = 2 : 1$. Wasserstoff: Knallgasprobe (Ploppen), Sauerstoff: Glimmspanprobe (Span flammt auf). [In der Simulation zeigen](?mode=wasser&wel=na2so4&U=8)

</details>

### Aufgabe 5: Wozu das Salz?

Vergleiche reines Wasser und Wasser mit Natriumsulfat im Hofmann-Apparat. Warum gibt man das Salz hinzu, und warum wird es nicht verbraucht? [Aufgabe laden](?mode=wasser&wel=water&U=12&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Reines Wasser enthält nur sehr wenige Ionen (je etwa $10^{-7}\,\text{mol/L}$ H⁺ und OH⁻). Selbst bei 12 V fließen nur Mikroampere, es entsteht praktisch kein Gas. Natriumsulfat liefert viele Ionen, die den Strom in der Lösung tragen. Na⁺ und SO₄²⁻ reagieren aber nicht an den Elektroden, weil Wasser sich leichter reduzieren und oxidieren lässt. Deshalb bleibt das Salz übrig. [In der Simulation zeigen](?mode=wasser&wel=na2so4&U=12)

</details>

### Aufgabe 6: Gegenspannung

Elektrolysiere Zinkiodid-Lösung (0,5 mol/L) eine Weile und klemme dann das Netzgerät ab. Was zeigt das Voltmeter? Berechne den Wert mit den Standardpotenzialen. [Aufgabe laden](?el=zni2&U=4&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Zink und Iod bilden eine galvanische Zelle. Mit $c(\text{Zn}^{2+}) = 0{,}5\,\text{mol/L}$ und $c(\text{I}^-) = 1\,\text{mol/L}$: $E(\text{Zn}) = -0{,}76\,\text{V} + 0{,}0296\,\text{V} \cdot \lg 0{,}5 \approx -0{,}77\,\text{V}$, $E(\text{I}_2/\text{I}^-) = 0{,}54\,\text{V}$, also $U \approx 1{,}31\,\text{V}$. Ohne Nernst-Korrektur erhält man 1,30 V. Diese Gegenspannung muss das Netzgerät überwinden. [In der Simulation zeigen](?el=zni2&U=4)

</details>

### Aufgabe 7: Zersetzungsspannung messen (erhöhtes Niveau)

Nimm die Strom-Spannungs-Kurve von Salzsäure auf und bestimme die Zersetzungsspannung. Vergleiche sie mit der Gegenspannung und deute den Unterschied. [Aufgabe laden](?mode=kurve&el=hcl&uk=2.5&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Bis etwa 2 V fließt kaum Strom, danach steigt die Stromstärke linear. Die Ausgleichsgerade schneidet die U-Achse bei $U_Z \approx 2{,}2\,\text{V}$. Die Gegenspannung aus den Standardpotenzialen ist nur $1{,}36\,\text{V} - 0\,\text{V} = 1{,}36\,\text{V}$. Der Unterschied von rund 0,8 V ist die Überspannung, vor allem für Wasserstoff an Graphit. [In der Simulation zeigen](?mode=kurve&el=hcl&uk=2.5)

</details>

### Aufgabe 8: 1,70 V für Wasser (erhöhtes Niveau)

Berechne die Zersetzungsspannung von Wasser (Schwefelsäure, 0,5 mol/L) an platiniertem Platin bei 1 mA/cm². Wie groß ist sie an blankem Platin? [Aufgabe laden](?mode=abscheid&lvl=adv&el=h2so4&lc=-0.3&cat=pt-black&an=pt-black&j=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Gegenspannung ist unabhängig vom pH-Wert $1{,}23\,\text{V}$. Platiniertes Platin: $\eta(\text{O}_2) = 0{,}46\,\text{V}$, $\eta(\text{H}_2) = 0{,}01\,\text{V}$, also $U_Z = 1{,}23 + 0{,}46 + 0{,}01 = 1{,}70\,\text{V}$. Blankes Platin: $\eta(\text{O}_2) = 1{,}11\,\text{V}$, $\eta(\text{H}_2) = 0{,}09\,\text{V}$, also $U_Z = 2{,}43\,\text{V}$. [Zeigen (platiniert)](?mode=abscheid&lvl=adv&el=h2so4&lc=-0.3&cat=pt-black&an=pt-black&j=1) · [Zeigen (blank)](?mode=abscheid&lvl=adv&el=h2so4&lc=-0.3&cat=pt&an=pt&j=1)

</details>

### Aufgabe 9: Kochsalzlösung (erhöhtes Niveau)

Konzentrierte Natriumchlorid-Lösung (5 mol/L) wird an Graphit bei 100 mA/cm² elektrolysiert. Bestimme die Abscheidungspotenziale aller möglichen Reaktionen, die Produkte und die Zersetzungsspannung. [Aufgabe laden](?mode=abscheid&lvl=adv&el=nacl&lc=0.7&cat=graphite&an=graphite&j=100&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Kathode: Na⁺ $-2{,}67\,\text{V}$; Wasser $-0{,}41\,\text{V} - 0{,}71\,\text{V} = -1{,}12\,\text{V}$ → **Wasserstoff**. Anode: Cl₂ $1{,}32\,\text{V} + 0{,}20\,\text{V} = 1{,}52\,\text{V}$; O₂ $0{,}82\,\text{V} + 0{,}74\,\text{V} = 1{,}56\,\text{V}$ → überwiegend **Chlor**, daneben etwas Sauerstoff. $U_Z = 1{,}52\,\text{V} - (-1{,}12\,\text{V}) = 2{,}64\,\text{V}$. Ohne Überspannung gerechnet entstünde dagegen Sauerstoff bei nur 1,23 V. [In der Simulation zeigen](?mode=abscheid&lvl=adv&el=nacl&lc=0.7&cat=graphite&an=graphite&j=100) · [Ohne Überspannung](?mode=abscheid&lvl=adv&el=nacl&lc=0.7&eta=0)

</details>

### Aufgabe 10: Verdünnte Kochsalzlösung (erhöhtes Niveau)

Warum entsteht aus verdünnter Kochsalzlösung (0,1 mol/L) an der Anode vor allem Sauerstoff? [Aufgabe laden](?mode=abscheid&lvl=adv&el=nacl&lc=-1&cat=graphite&an=graphite&j=100&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nach Nernst steigt das Chlor-Potenzial, wenn weniger Chlorid da ist: $E = 1{,}36\,\text{V} - 0{,}059\,\text{V} \cdot \lg 0{,}1 \approx 1{,}42\,\text{V}$, mit Überspannung $1{,}62\,\text{V}$. Sauerstoff bleibt bei $1{,}56\,\text{V}$ und wird nun leichter gebildet. Es entsteht vor allem Sauerstoff, daneben etwas Chlor. [In der Simulation zeigen](?mode=abscheid&lvl=adv&el=nacl&lc=-1&cat=graphite&an=graphite&j=100)

</details>

### Aufgabe 11: Zink statt Wasserstoff (erhöhtes Niveau)

$E°(\text{Zn}^{2+}/\text{Zn}) = -0{,}76\,\text{V}$ liegt tiefer als das Wasserstoff-Potenzial bei pH 7 ($-0{,}41\,\text{V}$). Trotzdem entsteht aus Zinkbromid-Lösung an Graphit Zink. Erkläre. Was würde man ohne Überspannung erwarten? [Aufgabe laden](?mode=abscheid&lvl=adv&el=znbr2&lc=-0.3&cat=graphite&an=graphite&j=100&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Wasserstoff braucht an Graphit bei 100 mA/cm² eine Überspannung von etwa 0,71 V, sein Abscheidungspotenzial sinkt auf $-1{,}12\,\text{V}$. Zink (ohne nennenswerte Überspannung, $-0{,}77\,\text{V}$ bei 0,5 mol/L) liegt jetzt höher und wird abgeschieden. Ohne Überspannung gerechnet entstünden dagegen Wasserstoff und Sauerstoff statt Zink und Brom. [In der Simulation zeigen](?mode=abscheid&lvl=adv&el=znbr2&lc=-0.3&cat=graphite&an=graphite&j=100) · [Ohne Überspannung](?mode=abscheid&lvl=adv&el=znbr2&lc=-0.3&eta=0)

</details>

### Aufgabe 12: Kupferraffination (erhöhtes Niveau)

Rohkupfer mit 5 % Fremdmetallen (Zink, Eisen, Nickel, Silber, Gold) wird raffiniert. Was geschieht mit den einzelnen Fremdmetallen? Warum muss der Elektrolyt nach einiger Zeit erneuert werden? [Aufgabe laden](?mode=raffi&lvl=adv&imp=5&Ir=2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Zink, Eisen und Nickel sind unedler als Kupfer. Sie werden an der Anode mit oxidiert und gehen als Zn²⁺, Fe²⁺, Ni²⁺ in Lösung. An der Kathode werden sie nicht abgeschieden, weil ihr Potenzial weit unter dem von Kupfer liegt. Silber und Gold sind edler, sie werden nicht oxidiert und fallen als Anodenschlamm zu Boden. An der Kathode entsteht reines Kupfer. Weil ein Teil der Ladung für die Fremdmetalle verbraucht wird, nimmt $c(\text{Cu}^{2+})$ ab, und die Fremdionen reichern sich an. [In der Simulation zeigen](?mode=raffi&lvl=adv&imp=5&Ir=2)

</details>

## Lehrplanbezug

Die Elektrolyse steht in fast allen Ländern verbindlich im Lehrplan der Oberstufe, qualitativ oft schon in Klasse 9 oder 10. Je nach Lehrplan gehören dazu:

- Elektrolyse als erzwungene Redoxreaktion, Vergleich mit der galvanischen Zelle
- Kathode und Anode, Minus- und Pluspol, Ionenwanderung
- Elektrolyse von Salzlösungen (Kupfer(II)-chlorid, Zinkiodid oder Zinkbromid) und Wasserzerlegung mit Nachweis der Produkte
- Zersetzungsspannung, Gegenspannung, Strom-Spannungs-Kurve
- auf erhöhtem Niveau: Überspannung, Abscheidungspotenziale, Chloralkali-Elektrolyse, Kupferraffination

In mehreren Ländern ist die Elektrolyse von Zinkiodid- oder Zinkbromid-Lösung ein Pflichtversuch. Die Mengenberechnung mit den Faraday-Gesetzen folgt in einer eigenen Simulation.

## Ideen für den Unterricht

- **Realversuch und Simulation zusammen:** Die Zinkiodid-Elektrolyse im U-Rohr (Graphitelektroden, 4 bis 6 V) zeigt in wenigen Minuten Zinkkristalle und braune Schlieren. Danach das Netzgerät abklemmen und die Gegenspannung messen. Die Simulation erklärt auf Teilchenebene, was man sieht.
- **Sicherheit:** Schutzbrille. Chlor und Brom sind giftig: nur kleine Mengen, kurze Versuchsdauer, Abzug. Kupfer(II)-chlorid ist gesundheitsschädlich und umweltgefährlich, Zinkiodid und Zinkbromid sind ätzend bzw. reizend und umweltgefährlich, Schwefelsäure und Natronlauge ätzend. Knallgasprobe nur mit kleinen Gasmengen im Reagenzglas. Netzgerät mit Strombegrenzung, Kleinspannung. Gefährdungsbeurteilung nach den aktuellen Vorgaben der Schule.
- **Vorhersage nutzen:** Mit „Erst vorhersagen“ und ausgeblendeten Ergebnissen legen sich alle fest, bevor sie den Versuch sehen.
- **Messen statt Ablesen:** In „Zersetzungsspannung“ zuerst einzelne Werte eintragen und die Gerade von Hand legen lassen, dann mit „Messreihe“ vergleichen.
- **Typische Fehlvorstellungen:**
  - „Elektronen wandern durch die Lösung.“ – Die Teilchen-Lupe zeigt: in der Lösung nur Ionen, Elektronen nur im Draht.
  - „Die Anode ist immer der Minuspol.“ – Bei der Elektrolyse ist die Anode der Pluspol. Anode bleibt aber Oxidation.
  - „Schon eine kleine Spannung zerlegt den Stoff.“ – Unter der Zersetzungsspannung bleibt der Strommesser fast bei null, es entsteht nichts.
  - „Die Zersetzungsspannung ist die Differenz der Standardpotenziale.“ – Konzentration und Überspannung zählen mit; Wasser braucht an platiniertem Platin 1,70 V.
  - „Aus Kochsalzlösung entsteht Natrium“ oder „Es reagiert das Ion, das am meisten da ist.“ – Die Potenzialleiter zeigt, warum Wasser gewinnt.
  - „Reines Wasser lässt sich gut elektrolysieren.“ – Erst ein Elektrolyt macht es leitfähig, und er wird nicht verbraucht.
  - „Bei der Raffination verschwinden die Fremdmetalle.“ – Sie landen in der Lösung oder im Anodenschlamm.
- **Weiterführend:** Mengen mit den Faraday-Gesetzen berechnen. Akkus laden (Elektrolyse) und entladen (galvanische Zelle). Brennstoffzelle als Umkehrung der Wasserelektrolyse.
