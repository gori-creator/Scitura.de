---
description: Satz von Hess interaktiv – Reaktionsenthalpien über zwei Wege vergleichen, Gleichungen vervielfachen und addieren, mit Standardbildungsenthalpien rechnen, Bindungsenthalpien abschätzen und den Born-Haber-Kreisprozess Stufe für Stufe ablaufen lassen.
---

## Worum geht es?

Verbrennt man Kohlenstoff mit genug Sauerstoff, entsteht Kohlenstoffdioxid. Dabei werden $393{,}5\,\text{kJ}$ je Mol frei. Man kann denselben Weg auch in zwei Schritten gehen: Erst entsteht Kohlenstoffmonooxid, dann verbrennt dieses weiter zu Kohlenstoffdioxid. Beide Schritte zusammen setzen genau so viel Energie frei wie der direkte Weg:

$$
\underbrace{-110{,}5\,\tfrac{\text{kJ}}{\text{mol}}}_{\text{C} \rightarrow \text{CO}} + \underbrace{(-283{,}0\,\tfrac{\text{kJ}}{\text{mol}})}_{\text{CO} \rightarrow \text{CO}_2} = -393{,}5\,\tfrac{\text{kJ}}{\text{mol}}
$$

Das ist kein Zufall. Der **Satz von Hess** (Germain Henri Hess, 1840) sagt:

> Die Reaktionsenthalpie hängt nur vom Anfangs- und vom Endzustand ab, nicht vom Weg dazwischen.

Der Grund: Die **Enthalpie** $H$ ist eine **Zustandsgröße**. Sie hat für jeden Zustand einen festen Wert, so wie jeder Ort im Gebirge eine feste Höhe hat. Wer von einer Hütte zur anderen wandert, überwindet immer denselben Höhenunterschied, egal ob über den Gipfel oder durchs Tal. Ein Rundweg zurück zum Start hat den Höhenunterschied null. Genauso gilt für jeden geschlossenen Kreisprozess: Die Summe aller $\Delta H$ ist null.

**Das Niveauschema.** In der Simulation steht jeder Zustand als waagrechte Linie auf einer senkrechten Enthalpie-Achse. Ein Pfeil nach unten heißt: Energie wird frei, die Reaktion ist **exotherm** ($\Delta H < 0$). Ein Pfeil nach oben heißt: Energie muss zugeführt werden, die Reaktion ist **endotherm** ($\Delta H > 0$). Liegen Stufen sehr dicht beieinander, wird die Achse gedehnt; das Diagramm ist dann „nicht maßstäblich“.

**Wozu ist das gut?** Viele Reaktionsenthalpien kann man nicht direkt messen. Kohlenstoff und Wasserstoff reagieren zum Beispiel nicht sauber zu Methan, und Graphit wird nur bei riesigem Druck zu Diamant. Verbrennungen dagegen laufen vollständig ab und lassen sich im Kalorimeter gut messen. Mit dem Satz von Hess setzt man die gesuchte Gleichung aus messbaren Gleichungen zusammen.

### Gleichungen kombinieren

Mit Reaktionsgleichungen darf man rechnen wie mit Gleichungen in der Mathematik. Für die Enthalpie gilt dabei:

- **Umkehren:** Läuft eine Reaktion rückwärts, wechselt das Vorzeichen von $\Delta H$.
- **Vervielfachen:** Doppelte Stoffmengen bedeuten doppeltes $\Delta H$, halbe Stoffmengen halbes $\Delta H$.
- **Addieren:** Gleichungen werden addiert, ihre $\Delta H$-Werte ebenso. Teilchen, die links und rechts gleich oft stehen, kürzen sich weg.

Beispiel Kohlenstoffmonooxid: Man nimmt die Verbrennung von Kohlenstoff einmal und die Verbrennung von CO umgekehrt:

$$
\begin{aligned}
\text{C(s)} + \text{O}_2\text{(g)} &\rightarrow \text{CO}_2\text{(g)} & \Delta H &= -393{,}5\,\tfrac{\text{kJ}}{\text{mol}} \\
\text{CO}_2\text{(g)} &\rightarrow \text{CO(g)} + \tfrac{1}{2}\,\text{O}_2\text{(g)} & \Delta H &= +283{,}0\,\tfrac{\text{kJ}}{\text{mol}} \\ \hline
\text{C(s)} + \tfrac{1}{2}\,\text{O}_2\text{(g)} &\rightarrow \text{CO(g)} & \Delta H &= -110{,}5\,\tfrac{\text{kJ}}{\text{mol}}
\end{aligned}
$$

### Standardbildungsenthalpien

Die **Standardbildungsenthalpie** $\Delta_f H°$ eines Stoffs ist die Reaktionsenthalpie, wenn ein Mol des Stoffs aus den Elementen entsteht. Alle Stoffe liegen dabei im Standardzustand vor (25 °C, 1 bar). Für **Elemente in ihrer stabilsten Form** (Graphit, $\text{O}_2$, $\text{H}_2$, Eisen …) ist $\Delta_f H° = 0$ festgelegt. Die Elemente bilden so die gemeinsame Nulllinie aller Stoffe.

Daraus folgt eine einfache Regel für jede Reaktion:

$$
\Delta_r H° = \sum \nu \cdot \Delta_f H°(\text{Produkte}) - \sum \nu \cdot \Delta_f H°(\text{Edukte})
$$

Im Niveauschema ist das ein Umweg über die Elemente: Edukte zerlegen (Pfeil zur Nulllinie), dann Produkte bilden (Pfeil von der Nulllinie). $\nu$ sind die Koeffizienten der Reaktionsgleichung.

**Brennwert und Heizwert.** Entsteht bei einer Verbrennung Wasser, kommt es auf seinen Zustand an. Flüssiges Wasser hat $\Delta_f H° = -285{,}8\,\tfrac{\text{kJ}}{\text{mol}}$, Wasserdampf $-241{,}8\,\tfrac{\text{kJ}}{\text{mol}}$. Mit flüssigem Wasser erhält man den **Brennwert**, mit Dampf den kleineren **Heizwert**. Brennwertkessel nutzen den Unterschied, indem sie den Wasserdampf im Abgas kondensieren lassen.

### Vertieft: Bindungsenthalpien

Für Reaktionen von Gasen kann man $\Delta_r H$ auch über Bindungen abschätzen. Man denkt sich alle Bindungen der Edukte gespalten. Das kostet Energie, die Atome liegen dann einzeln vor. Danach bilden sich die Bindungen der Produkte, dabei wird Energie frei:

$$
\Delta_r H \approx \sum \text{Bindungsenthalpien (gespalten)} - \sum \text{Bindungsenthalpien (gebildet)}
$$

Die Tabellenwerte sind **mittlere Bindungsenthalpien**: Durchschnitte über viele Moleküle. Eine C–H-Bindung in Methan ist etwas anders als in Ethan. Deshalb ist das Ergebnis nur eine Abschätzung. Bei Chlorwasserstoff ($-184$ statt $-184{,}6\,\tfrac{\text{kJ}}{\text{mol}}$) passt sie gut, bei der Verbrennung von Methan ($-696$ statt $-802{,}5\,\tfrac{\text{kJ}}{\text{mol}}$) deutlich schlechter.

### Vertieft: Der Born-Haber-Kreisprozess

Die **Gitterenthalpie** $\Delta_G H$ ist die Enthalpie, wenn sich gasförmige Ionen zum Ionengitter zusammenlagern. Sie lässt sich nicht direkt messen. Max Born und Fritz Haber (1919) bestimmten sie mit einem Kreisprozess. Für Natriumchlorid geht der Umweg so:

1. Natrium verdampfen (Sublimation): $+107{,}5\,\tfrac{\text{kJ}}{\text{mol}}$
2. ½ Chlormolekül spalten: $+121{,}3\,\tfrac{\text{kJ}}{\text{mol}}$
3. Natrium-Atom ionisieren: $+495{,}8\,\tfrac{\text{kJ}}{\text{mol}}$
4. Elektron an das Chlor-Atom anlagern (Elektronenaffinität): $-348{,}6\,\tfrac{\text{kJ}}{\text{mol}}$
5. Ionen zum Gitter zusammenlagern: $\Delta_G H$

Alle Stufen zusammen müssen die Bildungsenthalpie von Natriumchlorid ergeben, $-411{,}2\,\tfrac{\text{kJ}}{\text{mol}}$. Also ist

$$
\Delta_G H = -411{,}2 - (107{,}5 + 121{,}3 + 495{,}8 - 348{,}6) = -787{,}2\,\tfrac{\text{kJ}}{\text{mol}} .
$$

Das Ionisieren kostet mehr Energie, als die Elektronenaffinität zurückgibt. Erst die Gitterbildung macht die Reaktion von Natrium mit Chlor stark exotherm. Bei Magnesiumoxid sind Ionen zweifach geladen. Die Anziehung ist viel stärker, die Gitterenthalpie liegt bei etwa $-3790\,\tfrac{\text{kJ}}{\text{mol}}$. Die zweite Elektronenaffinität von Sauerstoff ist positiv und nur indirekt bestimmbar; die Simulation nennt sie deshalb einen Richtwert.

## Ausprobieren

1. Spiel ab: Die Markierung läuft erst Weg A, dann Weg B, und summiert $\Delta H$. Kommt am Ende derselbe Wert heraus? [Kohlenstoff verbrennen](?cy=co2&path=ab)
2. Bei Methan führt Weg B über die Elemente. Welcher Schritt ist endotherm? [Methan über die Elemente](?cy=ch4&path=ab)
3. Bei Stickstoffdioxid geht ein Schritt bergauf, einer bergab. Ist die Gesamtreaktion exotherm oder endotherm? [Stickstoffdioxid](?cy=no2&path=ab)
4. Wähle die Faktoren so, dass die Summe die Zielgleichung ergibt. Was passiert mit $\text{CO}_2$? [Bildungsenthalpie von CO](?mode=kombinieren&pz=co)
5. Für die Thermitreaktion braucht man nur zwei Bildungsreaktionen. Welche Gleichung bleibt bei 0? [Thermitreaktion](?mode=kombinieren&pz=thermite)
6. Schalte beim Methan zwischen flüssigem Wasser und Wasserdampf um. Wie ändern sich $\Delta_r H°$ und der Wert je Gramm? [Methan verbrennen](?mode=bildung&rx=ch4)
7. Spiel ab: Erst werden alle Bindungen gespalten, dann neu gebildet. Wie nahe kommt die Abschätzung dem Tabellenwert? [Chlorwasserstoff](?mode=bindungen&lvl=adv&bd=hcl)
8. Spiel den Born-Haber-Kreisprozess ab und tippe danach auf die Balken der anderen Salze. Welche Salze haben die stärksten Gitter? [Born-Haber für NaCl](?mode=bornhaber&lvl=adv&salt=nacl)

## Aufgaben

### Aufgabe 1: Bildungsenthalpie von Kohlenstoffmonooxid (Grundniveau)

Kohlenstoff verbrennt immer zum Teil zu $\text{CO}_2$, deshalb lässt sich $\Delta_f H°(\text{CO})$ nicht direkt messen. Kombiniere die gegebenen Gleichungen und berechne die Bildungsenthalpie von CO. [Aufgabe laden](?mode=kombinieren&pz=co&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Man nimmt Gleichung (1) einmal und Gleichung (2) umgekehrt (Faktor −1). Gleichung (3) bleibt bei 0. $\text{CO}_2$ steht dann links und rechts und kürzt sich, ebenso ein halbes $\text{O}_2$:

$\Delta_f H°(\text{CO}) = -393{,}5\,\tfrac{\text{kJ}}{\text{mol}} + 283{,}0\,\tfrac{\text{kJ}}{\text{mol}} = -110{,}5\,\tfrac{\text{kJ}}{\text{mol}}$. [In der Simulation zeigen](?mode=kombinieren&pz=co&f1=1&f2=-1&f3=0)

</details>

### Aufgabe 2: Wasser flüssig oder als Dampf (Grundniveau)

Wasserstoff verbrennt zu Wasserdampf ($-241{,}8\,\tfrac{\text{kJ}}{\text{mol}}$), der Dampf kondensiert ($-44{,}0\,\tfrac{\text{kJ}}{\text{mol}}$). Wie groß ist $\Delta H$ für die Bildung von flüssigem Wasser? Warum ist der Betrag größer als für Dampf? [Aufgabe laden](?cy=h2o&path=ab&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\Delta H = -241{,}8 + (-44{,}0) = -285{,}8\,\tfrac{\text{kJ}}{\text{mol}}$. Beim Kondensieren werden die Wassermoleküle durch Wasserstoffbrücken zusammengehalten. Dabei wird zusätzlich Energie frei. Flüssiges Wasser liegt deshalb im Niveauschema tiefer als Dampf. [In der Simulation zeigen](?cy=h2o&path=ab)

</details>

### Aufgabe 3: Methan aus den Elementen (Grundniveau)

Berechne die Bildungsenthalpie von Methan aus den drei Verbrennungsenthalpien. Gib die Faktoren an und begründe, warum sich $\text{CO}_2$, $\text{H}_2\text{O}$ und $\text{O}_2$ wegkürzen. [Aufgabe laden](?mode=kombinieren&pz=ch4&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Faktoren: (1) einmal, (2) zweimal, (3) umgekehrt.

$\Delta_f H°(\text{CH}_4) = -393{,}5 + 2 \cdot (-285{,}8) - (-890{,}5) = -393{,}5 - 571{,}6 + 890{,}5 = -74{,}6\,\tfrac{\text{kJ}}{\text{mol}}$.

Bei der umgekehrten Methanverbrennung stehen ein $\text{CO}_2$ und zwei $\text{H}_2\text{O}$ links und zwei $\text{O}_2$ rechts. In den Gleichungen (1) und (2·2) stehen zusammen genau diese Teilchen auf der jeweils anderen Seite. [In der Simulation zeigen](?mode=kombinieren&pz=ch4&f1=1&f2=2&f3=-1)

</details>

### Aufgabe 4: Propan im Gasgrill (Grundniveau)

Propan verbrennt nach $\text{C}_3\text{H}_8 + 5\,\text{O}_2 \rightarrow 3\,\text{CO}_2 + 4\,\text{H}_2\text{O(l)}$. Berechne $\Delta_r H°$ mit $\Delta_f H°(\text{C}_3\text{H}_8) = -103{,}8\,\tfrac{\text{kJ}}{\text{mol}}$. [Aufgabe laden](?mode=bildung&rx=c3h8&wz=l&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Produkte: $3 \cdot (-393{,}5) + 4 \cdot (-285{,}8) = -1180{,}5 - 1143{,}2 = -2323{,}7\,\tfrac{\text{kJ}}{\text{mol}}$.

Edukte: $-103{,}8 + 5 \cdot 0 = -103{,}8\,\tfrac{\text{kJ}}{\text{mol}}$ (Sauerstoff ist ein Element).

$\Delta_r H° = -2323{,}7 - (-103{,}8) = -2219{,}9\,\tfrac{\text{kJ}}{\text{mol}}$. [In der Simulation zeigen](?mode=bildung&rx=c3h8&wz=l)

</details>

### Aufgabe 5: Kalkbrennen (Grundniveau)

Im Kalkofen wird Kalkstein zu Branntkalk: $\text{CaCO}_3 \rightarrow \text{CaO} + \text{CO}_2$. Berechne $\Delta_r H°$. Warum muss der Ofen ständig geheizt werden? [Aufgabe laden](?mode=bildung&rx=caco3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\Delta_r H° = (-634{,}9) + (-393{,}5) - (-1207{,}6) = +179{,}2\,\tfrac{\text{kJ}}{\text{mol}}$.

Die Reaktion ist endotherm: Die Produkte liegen höher als das Edukt. Die Energie muss von außen zugeführt werden, sonst bleibt die Zersetzung stehen. Beim Abbinden von Kalkmörtel läuft die Rückreaktion mit dem $\text{CO}_2$ der Luft und gibt die Energie langsam wieder ab. [In der Simulation zeigen](?mode=bildung&rx=caco3)

</details>

### Aufgabe 6: Brennwert und Heizwert von Erdgas (Grundniveau)

Berechne für Methan $\Delta_r H°$ einmal mit flüssigem Wasser und einmal mit Wasserdampf als Produkt. Rechne beide Werte in kJ je Gramm um ($M = 16{,}04\,\tfrac{\text{g}}{\text{mol}}$). Woher kommt der Unterschied? [Aufgabe laden](?mode=bildung&rx=ch4&wz=g&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Mit flüssigem Wasser: $-890{,}5\,\tfrac{\text{kJ}}{\text{mol}}$, also $890{,}5 / 16{,}04 \approx 55{,}5\,\tfrac{\text{kJ}}{\text{g}}$ (Brennwert).

Mit Wasserdampf: $-393{,}5 + 2 \cdot (-241{,}8) + 74{,}6 = -802{,}5\,\tfrac{\text{kJ}}{\text{mol}}$, also $\approx 50{,}0\,\tfrac{\text{kJ}}{\text{g}}$ (Heizwert).

Der Unterschied von $88{,}0\,\tfrac{\text{kJ}}{\text{mol}}$ ist die Kondensationsenthalpie von zwei Mol Wasser ($2 \cdot 44{,}0$). Ein Brennwertkessel kühlt das Abgas so weit ab, dass der Dampf kondensiert, und nutzt diese Energie. [In der Simulation zeigen](?mode=bildung&rx=ch4&wz=l)

</details>

### Aufgabe 7: Aus Graphit wird Diamant (erhöhtes Niveau)

Graphit verbrennt mit $-393{,}5\,\tfrac{\text{kJ}}{\text{mol}}$, Diamant mit $-395{,}4\,\tfrac{\text{kJ}}{\text{mol}}$. Berechne die Umwandlungsenthalpie Graphit → Diamant. Warum kann man sie nicht direkt messen, und was sagt das Ergebnis über die Stabilität? [Aufgabe laden](?cy=diamond&lvl=adv&path=ab&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Weg B: Graphit verbrennen, dann die Diamant-Verbrennung umkehren.

$\Delta H = -393{,}5 + 395{,}4 = +1{,}9\,\tfrac{\text{kJ}}{\text{mol}}$.

Die Umwandlung braucht sehr hohen Druck und hohe Temperatur und läuft trotzdem nur langsam. Ein Kalorimeter kann sie nicht erfassen. Das positive Vorzeichen zeigt: Unter Standardbedingungen ist Graphit die energieärmere, stabile Form. Diamant wandelt sich trotzdem praktisch nicht um, weil die Reaktion extrem gehemmt ist. [In der Simulation zeigen](?cy=diamond&lvl=adv&path=ab)

</details>

### Aufgabe 8: Ethin – eine endotherme Verbindung (erhöhtes Niveau)

Berechne die Bildungsenthalpie von Ethin (Acetylen) aus den Verbrennungsenthalpien von Kohlenstoff, Wasserstoff und Ethin ($-1300{,}2\,\tfrac{\text{kJ}}{\text{mol}}$). Warum eignet sich Ethin besonders gut für heiße Schweißflammen? [Aufgabe laden](?mode=kombinieren&pz=c2h2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Faktoren: (1) zweimal, (2) einmal, (3) umgekehrt.

$\Delta_f H°(\text{C}_2\text{H}_2) = 2 \cdot (-393{,}5) + (-285{,}8) + 1300{,}2 = +227{,}4\,\tfrac{\text{kJ}}{\text{mol}}$.

Ethin liegt deutlich über seinen Elementen. Bei der Verbrennung wird diese gespeicherte Energie zusätzlich frei. Außerdem entsteht je Mol Brennstoff nur ein Mol Wasser, das aufgeheizt werden muss. Beides macht die Flamme sehr heiß (über 3000 °C). Die hohe Bildungsenthalpie erklärt auch, warum Ethin unter Druck zerfallen kann und in Gasflaschen gelöst gelagert wird. [In der Simulation zeigen](?mode=kombinieren&pz=c2h2&f1=2&f2=1&f3=-1)

</details>

### Aufgabe 9: Methan verbrennen – Bindungen zählen (erhöhtes Niveau)

Schätze $\Delta_r H$ für $\text{CH}_4 + 2\,\text{O}_2 \rightarrow \text{CO}_2 + 2\,\text{H}_2\text{O(g)}$ mit mittleren Bindungsenthalpien ab: C–H 412, O=O 497, C=O 743, O–H 463 (in kJ/mol). Vergleiche mit dem Wert aus Bildungsenthalpien, $-802{,}5\,\tfrac{\text{kJ}}{\text{mol}}$. [Aufgabe laden](?mode=bindungen&lvl=adv&bd=ch4&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Spalten: $4 \cdot 412 + 2 \cdot 497 = 2642\,\tfrac{\text{kJ}}{\text{mol}}$.

Bilden: $2 \cdot 743 + 4 \cdot 463 = 3338\,\tfrac{\text{kJ}}{\text{mol}}$.

$\Delta_r H \approx 2642 - 3338 = -696\,\tfrac{\text{kJ}}{\text{mol}}$. Die Abschätzung liegt um etwa $107\,\tfrac{\text{kJ}}{\text{mol}}$ zu hoch. Der Mittelwert 743 für C=O stammt aus vielen Molekülen. In $\text{CO}_2$ sind die beiden C=O-Bindungen mit etwa $804\,\tfrac{\text{kJ}}{\text{mol}}$ deutlich stärker. [In der Simulation zeigen](?mode=bindungen&lvl=adv&bd=ch4)

</details>

### Aufgabe 10: Ammoniak – Abschätzung und Tabellenwert (erhöhtes Niveau)

Schätze $\Delta_r H$ für $\text{N}_2 + 3\,\text{H}_2 \rightarrow 2\,\text{NH}_3$ mit N≡N 944, H–H 436 und N–H 388 (kJ/mol) ab. Vergleiche mit $2 \cdot \Delta_f H°(\text{NH}_3) = -91{,}8\,\tfrac{\text{kJ}}{\text{mol}}$. Warum reagiert Stickstoff trotz der exothermen Bilanz kaum mit Wasserstoff? [Aufgabe laden](?mode=bindungen&lvl=adv&bd=nh3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Spalten: $944 + 3 \cdot 436 = 2252\,\tfrac{\text{kJ}}{\text{mol}}$. Bilden: $6 \cdot 388 = 2328\,\tfrac{\text{kJ}}{\text{mol}}$.

$\Delta_r H \approx 2252 - 2328 = -76\,\tfrac{\text{kJ}}{\text{mol}}$, der Tabellenwert ist $-91{,}8\,\tfrac{\text{kJ}}{\text{mol}}$. Die Richtung stimmt, der Betrag weicht um etwa $16\,\tfrac{\text{kJ}}{\text{mol}}$ ab.

Die Dreifachbindung im Stickstoff ist mit $944\,\tfrac{\text{kJ}}{\text{mol}}$ sehr stark. Bevor neue Bindungen entstehen können, muss sie aufgebrochen werden. Die Aktivierungsenergie ist deshalb hoch. Das Haber-Bosch-Verfahren braucht einen Katalysator, hohen Druck und etwa 400 bis 500 °C. [In der Simulation zeigen](?mode=bindungen&lvl=adv&bd=nh3)

</details>

### Aufgabe 11: Gitterenthalpie von Natriumchlorid (erhöhtes Niveau)

Berechne die Gitterenthalpie von Natriumchlorid mit dem Born-Haber-Kreisprozess. Gegeben: $\Delta_f H°(\text{NaCl}) = -411{,}2$, Sublimation Na $+107{,}5$, ½ $\text{Cl}_2$ spalten $+121{,}3$, Ionisierung Na $+495{,}8$, Elektronenaffinität Cl $-348{,}6$ (alle in kJ/mol). [Aufgabe laden](?mode=bornhaber&lvl=adv&salt=nacl&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Summe der Stufen vom Element bis zu den gasförmigen Ionen ist $107{,}5 + 121{,}3 + 495{,}8 - 348{,}6 = +376{,}0\,\tfrac{\text{kJ}}{\text{mol}}$.

Der Kreisprozess verlangt: Stufen plus Gitterenthalpie ergeben die Bildungsenthalpie. Also

$\Delta_G H = -411{,}2 - 376{,}0 = -787{,}2\,\tfrac{\text{kJ}}{\text{mol}}$.

Ohne die Gitterbildung wäre die Bildung der Ionen endotherm. Erst die starke Anziehung im Gitter macht die Reaktion exotherm. [In der Simulation zeigen](?mode=bornhaber&lvl=adv&salt=nacl)

</details>

### Aufgabe 12: Magnesiumoxid und Natriumchlorid (erhöhtes Niveau)

Die Gitterenthalpie von Magnesiumoxid beträgt etwa $-3789\,\tfrac{\text{kJ}}{\text{mol}}$, die von Natriumchlorid $-787\,\tfrac{\text{kJ}}{\text{mol}}$. Erkläre den Unterschied mit Ladung und Größe der Ionen. Welche Folge hat er für die Schmelztemperaturen (MgO: 2825 °C, NaCl: 801 °C)? [Aufgabe laden](?mode=bornhaber&lvl=adv&salt=mgo&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Magnesiumoxid ist rund fünfmal so stark gebunden. Die Anziehung zwischen zwei Ionen wächst mit dem Produkt der Ladungen: $2 \cdot 2 = 4$ bei $\text{Mg}^{2+}$ und $\text{O}^{2-}$, aber $1 \cdot 1 = 1$ bei $\text{Na}^+$ und $\text{Cl}^-$. Zusätzlich sind $\text{Mg}^{2+}$ und $\text{O}^{2-}$ kleiner als $\text{Na}^+$ und $\text{Cl}^-$; die Ionen kommen sich näher, die Anziehung wird noch stärker.

Zum Schmelzen muss das Gitter teilweise aufbrechen. Je stärker das Gitter, desto höher die Schmelztemperatur. Magnesiumoxid dient deshalb als feuerfestes Material, zum Beispiel zum Auskleiden von Öfen in Stahlwerken. [In der Simulation zeigen](?mode=bornhaber&lvl=adv&salt=mgo)

</details>

## Lehrplanbezug

Energetik chemischer Reaktionen gehört in der Oberstufe fast überall zum verbindlichen Stoff. Je nach Lehrplan gehören dazu:

- Reaktionsenthalpie, exotherme und endotherme Reaktionen, Energiediagramme
- Satz von Hess, Enthalpie als Zustandsgröße
- Standardbildungsenthalpien, Berechnung von Reaktionsenthalpien aus Tabellenwerten
- Brennwert und Heizwert von Brennstoffen
- auf erhöhtem Niveau: mittlere Bindungsenthalpien, Born-Haber-Kreisprozess und Gitterenthalpie

## Ideen für den Unterricht

- **Einstieg mit der Wanderung:** Das Bild der zwei Hütten im Gebirge zeigt, warum der Weg keine Rolle spielt. Erst danach das Niveauschema von Kohlenstoff verbrennen abspielen.
- **Kalorimetrie zuerst:** Die Verbrennungsenthalpien, mit denen hier gerechnet wird, misst man im Kalorimeter. Wer vorher selbst gemessen hat, sieht, warum man Umwege braucht.
- **Kombinieren als Rätsel:** In Partnerarbeit die Faktoren suchen, ohne „Lösung zeigen“. Die durchgestrichenen Teilchen in der Summe zeigen, was sich schon wegkürzt.
- **Tabellenarbeit:** Nach dem Rechnen mit Bildungsenthalpien das Ergebnis mit dem Weg über die Gleichungen vergleichen. Es kommt derselbe Wert heraus, weil beide Rechnungen dieselben Tabellenwerte nutzen.
- **Sicherheit:** Die Thermitreaktion ist ein Lehrkraftversuch im Freien mit großem Sicherheitsabstand. Ethin und Methan sind hochentzündlich. Branntkalk ist ätzend und reagiert heftig mit Wasser.
- **Typische Fehlvorstellungen:**
  - „Beim Umkehren bleibt $\Delta H$ gleich.“ – Das Vorzeichen wechselt. Bergab wird bergauf.
  - „Elemente haben keine Energie.“ – Die Null ist eine Festlegung, wie Meereshöhe null. Nur Unterschiede zählen.
  - „$\Delta_r H°$ = Edukte minus Produkte.“ – Es heißt immer Produkte minus Edukte, wie bei jeder Änderung: Ende minus Anfang.
  - „Bindungen bilden kostet Energie.“ – Beim Bilden wird Energie frei, beim Spalten muss sie zugeführt werden.
  - „Bindungsenthalpien liefern genaue Werte.“ – Es sind Mittelwerte; die Abweichung kann mehr als 100 kJ/mol betragen.
  - „Exotherm heißt: Die Reaktion läuft von selbst schnell ab.“ – Methan und Stickstoff/Wasserstoff zeigen: Ohne Zündung oder Katalysator passiert nichts.
- **Weiterführend:** Wie man Reaktionsenthalpien misst, zeigt die Kalorimetrie. Ob eine Reaktion freiwillig abläuft, entscheidet erst die freie Enthalpie $\Delta G = \Delta H - T \cdot \Delta S$.
