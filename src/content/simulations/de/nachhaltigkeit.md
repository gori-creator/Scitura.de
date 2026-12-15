---
description: Nachhaltigkeit und Energiebilanz interaktiv – zwei Herstellungswege von PET, Aluminium und Ammoniak mit Energie und Kohlenstoffdioxid je Kilogramm, Recyclinganteil und Strommix; Atomökonomie und E-Faktor; Energiebilanz mit Mindestbedarf, Abwärme und Wirkungsgrad; erst vermuten, dann prüfen.
---

## Worum geht es?

Ein Produkt kann auf verschiedenen Wegen entstehen: eine Flasche aus **neuem Kunststoff** oder aus **Altflaschen**, eine Dose aus **Bauxit** oder aus **Schrott**, **Dünger-Ammoniak** aus Erdgas oder aus Wasser und Strom. Welcher Weg ist **nachhaltiger**? Das hängt davon ab, was man misst. Die Simulation vergleicht drei Dinge:

1. **Energie und Kohlenstoffdioxid (CO₂)** je Kilogramm Produkt.
2. **Atomökonomie** und **E-Faktor**: Wie viel vom Einsatz landet im Produkt, wie viel wird Abfall?
3. **Energiebilanz**: Wie viel Energie braucht man mindestens, und wohin geht der Rest?

Alle Werte sind **Modellwerte** in der Größenordnung veröffentlichter Ökobilanzen. Sie schwanken je nach Studie um etwa ± 30 %. Wichtig ist der **Vergleich**, nicht die zweite Nachkommastelle.

### Wege vergleichen

- **Recycling** spart Energie, aber unterschiedlich viel. Aluminium aus Schrott braucht etwa **94 %** weniger Energie als neues Aluminium (10 statt 170 MJ je kg). Bei PET sind es etwa **69 %** (25 statt 80 MJ je kg).
- Mit dem Regler **Recyclinganteil** mischst du beide Wege. Bei 50 % ist der Wert genau in der Mitte.
- **Ammoniak** ist der Grundstoff für Stickstoffdünger. Der **graue** Weg nutzt Erdgas (1,8 kg CO₂ je kg). Der **grüne** Weg macht Wasserstoff aus Wasser mit **Strom** und braucht dafür 10,5 kWh je kg. Wie viel CO₂ das macht, hängt vom **Strom** ab.
- Mit Windstrom (10 g CO₂ je kWh) ist grün viel besser. Mit dem Strommix (etwa 380 g je kWh) ist grün **schlechter** als grau. Ab etwa **171 g je kWh** ist grau besser. „Grün“ heißt also nicht immer „besser“.
- Die Zeile **„Pro Stück“** rechnet auf eine Flasche (25 g), eine Dose (13 g) oder den Ammoniak für 1 kg Stickstoff im Dünger um.

### Atomökonomie und E-Faktor

Die **Atomökonomie (AE)** sagt, welcher Anteil der Masse aller Ausgangsstoffe im gewünschten Produkt landet. Der Rest ist **Nebenprodukt**.

$$\mathrm{AE} = \frac{\nu_P \cdot M(\text{Produkt})}{\sum \nu_i \cdot M(\text{Edukt}_i)}$$

(Die Massen gelten je Formelumsatz der Gleichung; $\nu$ sind die Koeffizienten.)

Der **E-Faktor** sagt, wie viel **Abfall** je Kilogramm Produkt entsteht:

$$E = \frac{m_\text{Abfall}}{m_\text{Produkt}}$$

Wasser zählt man meist nicht mit. Im Modell (Edukte im stöchiometrischen Verhältnis, nichts zurückgeführt, Hilfsstoffe nicht zurückgewonnen) wird daraus:

$$E = \frac{1}{\mathrm{AE} \cdot \eta} - 1 + m_{\text{Hilfsstoffe}}$$

($\eta$ ist die Ausbeute, $m_{\text{Hilfsstoffe}}$ in kg je kg Produkt.) Nebenprodukte, nicht umgesetzte Ausgangsstoffe und Hilfsstoffe wie Lösungsmittel zählen als Abfall. Ein E-Faktor von 0 hieße: kein Abfall.

Die Simulation zeigt je ein Reaktionspaar:

| Paar | Weg A bzw. Reaktion 1 | Weg B bzw. Reaktion 2 | Lehre |
|---|---|---|---|
| Ethylenoxid | Chlorhydrinverfahren, AE 25,5 % | Direktoxidation, AE 100 % | der neue Weg spart Chlor und Salzabfall |
| Ethanol | Gärung, AE 51,1 % | Hydratisierung von Ethen, AE 100 % | nachwachsender Rohstoff und Atomökonomie zeigen in verschiedene Richtungen |
| Wasserstoff | Dampfreformierung, AE 15,5 % | Elektrolyse, AE 11,2 % | die Elektrolyse hat die kleinere AE, ihr Nebenprodukt Sauerstoff ist aber harmlos |
| Einzelreaktionen | Ammoniaksynthese, AE 100 % | Acetylsalicylsäure (ASS), AE 75,0 % | Entsteht nur ein Produkt (Synthese, Addition), ist die Atomökonomie 100 %. Entsteht ein Nebenprodukt wie Essigsäure, liegt sie darunter. |

Eine **hohe Atomökonomie** allein macht ein Verfahren **nicht sauber**: Bei kleiner Ausbeute oder viel Lösungsmittel steigt der E-Faktor trotzdem.

### Energiebilanz

Jede Herstellung braucht einen **Aufwand** an Energie. Ein Teil davon ist der **Mindestbedarf**: Er steckt als Energie im Produkt oder wird zum Erwärmen und Schmelzen gebraucht. Der Rest wird zu **Abwärme**. Energie geht dabei **nicht verloren**, sie wird zu Wärme, die oft ungenutzt in die Umgebung geht.

- Der **Wirkungsgrad** ist Mindestbedarf geteilt durch Aufwand.
- Einen Teil der Abwärme kann man **nutzen**, zum Beispiel zum Heizen. Das senkt den Aufwand. Den Mindestbedarf spart man nie.
- Primäres Aluminium: Mindestbedarf 31,1 MJ je kg, Aufwand 170 MJ je kg. Das ergibt nur etwa 18 %.
- Ammoniak (grau): Mindestbedarf 18,6 MJ je kg, Aufwand 32 MJ je kg. Das sind etwa 58 %.

### Zahlen und Werte (vertieftes Niveau)

Molare Massen: C 12,011; H 1,008; O 15,999; N 14,007; Cl 35,45; Ca 40,078; Al 26,982 g/mol.

- **Chlorhydrinverfahren:** Gleichung und Rechnung (Summe der Molmassen der Edukte $\Sigma M = 28{,}05 + 70{,}90 + 74{,}09 = 173{,}05$ g/mol):

$$\begin{gathered}\mathrm{C_2H_4(g) + Cl_2(g) + Ca(OH)_2(aq)} \\ \mathrm{\rightarrow C_2H_4O(g) + CaCl_2(aq) + H_2O(l)}\end{gathered}$$

$$\mathrm{AE} = \frac{44{,}05}{173{,}05} = 25{,}5\ \%$$

- **Gärung:** $\mathrm{C_6H_{12}O_6(aq) \rightarrow 2\,C_2H_5OH(l) + 2\,CO_2(g)}$, AE $= 92{,}14 / 180{,}16 = 51{,}1\ \%$.
- **E-Faktor:** Direktoxidation mit 80 % Ausbeute: $1/0{,}8 - 1 = 0{,}25$. Mit 5 kg Lösungsmittel je kg Produkt: $0{,}25 + 5 = 5{,}25$.
- **Aluminium, Mindestbedarf:** $\mathrm{Al_2O_3(s) \rightarrow 2\,Al(s) + 1{,}5\,O_2(g)}$ mit $\Delta_\mathrm{r}H = +1675{,}7$ kJ: $1675{,}7 / (2 \cdot 26{,}98) = 31{,}05$ kJ/g, das sind etwa $31{,}1$ MJ/kg. Umschmelzen: Erwärmen von 25 auf 660 °C mit $c = 0{,}90$ J/(g·K) gibt 0,57 kJ/g, Schmelzen $10{,}71 / 26{,}98 = 0{,}40$ kJ/g, zusammen 0,97 MJ/kg.
- **Ammoniak, Mindestbedarf** (unterer Heizwert): $(1{,}5 \cdot 241{,}8 - 45{,}9) / 17{,}03 = 18{,}6$ MJ/kg.
- **Grüner Ammoniak:** 10,5 kWh = 37,8 MJ je kg. Bei 380 g CO₂ je kWh sind das $10{,}5 \cdot 0{,}38 = 3{,}99$ kg CO₂. Gleichstand mit grau: $1{,}8 / 10{,}5 = 0{,}171$ kg je kWh, also 171 g je kWh.

## Bedienung

- **Ansicht** wählen: Wege vergleichen, Atomökonomie und E-Faktor, Energiebilanz oder Üben. Der Schalter **Niveau** (Grundlagen / vertieft) zeigt zusätzlich die Rechnungen.
- **Wege vergleichen:** Oben das **Produkt** antippen. Bei **„Erst vermuten“** tippst du rechts, welcher Weg weniger CO₂ verursacht (Weg A, Weg B oder gleich), und dann **„CO₂ aufdecken“**. Die Energie-Balken sind immer sichtbar, die CO₂-Balken erst nach der Vermutung. **Recyclinganteil** (PET, Aluminium) oder **CO₂ je kWh Strom** (Ammoniak) ändern den Vergleich. Auf der Stromskala kannst du Wind, Sonne, Strommix und Kohle antippen.
- **Atomökonomie:** Ein **Reaktionspaar** wählen. Beide Reaktionen stehen untereinander mit Gleichung, Massenbalken, Atomökonomie und E-Faktor. **Ausbeute** und **Hilfsstoffe** ändern den E-Faktor.
- **Energiebilanz:** Einen **Fall** wählen (Aluminium primär oder recycelt, Ammoniak grau oder grün). Der breite Pfeil zeigt Aufwand, Mindestbedarf und Abwärme. **Abwärme genutzt** (0 bis 60 %) senkt den Aufwand.
- **Üben:** 12 Aufgaben, Antwort antippen oder eingeben, dann **„Prüfen“**.

## Modellgrenzen

- Die Ökobilanz ist stark **vereinfacht**: Nur Energie und CO₂, nur bis zum Werkstor. Wasser, Flächen, Giftigkeit und Transport fehlen.
- Die Werte schwanken je nach Studie, Land und Jahr. Es kommt auf die Größenordnung und den Vergleich an.
- Die Atomökonomie zählt **jedes** Nebenprodukt als Abfall, auch wenn man es nutzen kann (Sauerstoff, Essigsäure).
- Der E-Faktor im Modell zählt nicht umgesetzte Ausgangsstoffe als Abfall; es gibt kein Zurückführen.
- Der Mindestbedarf stammt aus Enthalpien (unterer Heizwert), ohne Entropie und ohne die Gewinnung der Rohstoffe.
- Beim grünen Ammoniak ist die Anlage selbst ohne CO₂ gerechnet.
- Der **Aufwand** ist bei Aluminium und grauem Ammoniak der gesamte Energieeinsatz einschließlich Rohstoff und Kraftwerksverlusten, beim grünen Ammoniak nur der Strom. Die Zahlen sind deshalb nur grob vergleichbar.
- Beim Umschmelzen ist die Wärmekapazität von Aluminium als Modellannahme konstant (0,90 J/(g·K), Wert bei 25 °C).
- Vertieft: Mit Kohleanoden sinkt der Mindestbedarf auf etwa 20 MJ/kg, weil der Kohlenstoff mitreagiert; 31 MJ/kg gelten für die Zerlegung von Al₂O₃ allein.

## Ausprobieren

1. Vermute: Welcher Weg verursacht für PET weniger CO₂? [Beispiel laden](?mode=wege&pd=pet&ask=1&vw=offen&rv=0&rc=0)
2. PET: Wie unterscheiden sich neu und recycelt? [Beispiel laden](?mode=wege&pd=pet&rc=0&ask=0&vw=offen&rv=0)
3. Eine Flasche mit 50 % Recyclinganteil. [Beispiel laden](?mode=wege&pd=pet&rc=50&ask=0&vw=offen&rv=0)
4. Aluminium: primär gegen recycelt. [Beispiel laden](?mode=wege&pd=alu&rc=0&ask=0&vw=offen&rv=0)
5. Grüner Ammoniak mit Windstrom. [Beispiel laden](?mode=wege&pd=nh3&gr=10&ask=0&vw=offen&rv=0)
6. Grüner Ammoniak mit dem Strommix. [Beispiel laden](?mode=wege&pd=nh3&gr=380&ask=0&vw=offen&rv=0)
7. Ethylenoxid: zwei Wege. [Beispiel laden](?mode=atom&rp=eo&yi=100&ax=0)
8. Ethanol: Gärung gegen Hydratisierung. [Beispiel laden](?mode=atom&rp=ethanol&yi=100&ax=0)
9. Wasserstoff: Dampfreformierung gegen Elektrolyse. [Beispiel laden](?mode=atom&rp=h2&yi=100&ax=0)
10. E-Faktor mit 80 % Ausbeute und 5 kg Lösungsmittel. [Beispiel laden](?mode=atom&rp=eo&yi=80&ax=5&lvl=vertieft)
11. Energiebilanz von primärem Aluminium. [Beispiel laden](?mode=energie&ec=alu-prim&wr=0)
12. Ammoniak: Abwärme nutzen. [Beispiel laden](?mode=energie&ec=nh3-grau&wr=40)
13. Die zwölf Aufgaben. [Beispiel laden](?mode=ueben&qn=1&qa=)

## Aufgaben

### Aufgabe 1: Recycling von Aluminium

Neues Aluminium braucht 170 MJ je kg, recyceltes 10 MJ je kg. Wie viel Prozent Energie spart das Recycling? [Aufgabe laden](?mode=wege&pd=alu&rc=0&ask=1&vw=offen&rv=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$(1 - 10/170) \cdot 100\ \% \approx 94\ \%$. Recycling spart beim Aluminium fast die ganze Energie. Bei PET sind es nur etwa 69 %.

</details>

### Aufgabe 2: Ammoniak mit Kohlestrom

Welcher Weg verursacht für Ammoniak weniger CO₂, wenn der Strom 800 g CO₂ je kWh verursacht? [Aufgabe laden](?mode=wege&pd=nh3&gr=800&ask=1&vw=offen&rv=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Grün: $10{,}5\ \text{kWh} \cdot 0{,}8\ \text{kg/kWh} = 8{,}4$ kg CO₂ je kg. Grau: 1,8 kg. Mit Kohlestrom ist der **graue** Weg besser.

</details>

### Aufgabe 3: Ammoniaksynthese

Wie groß ist die Atomökonomie von $\mathrm{N_2(g) + 3\,H_2(g) \rightarrow 2\,NH_3(g)}$? [Aufgabe laden](?mode=atom&rp=einzeln&yi=100&ax=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

100 %. Alle Atome der Edukte stecken im Produkt, es entsteht kein Nebenprodukt. Das gilt für jede Reaktion mit nur einem Produkt, zum Beispiel Additionen.

</details>

### Aufgabe 4: Ethylenoxid

Welches Verfahren für Ethylenoxid ist atomökonomischer, Chlorhydrinverfahren oder Direktoxidation? [Aufgabe laden](?mode=atom&rp=eo&yi=100&ax=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Direktoxidation (100 %). Beim Chlorhydrinverfahren sind es nur 25,5 %, der Rest wird Calciumchlorid und Wasser.

</details>

### Aufgabe 5: Gleichstand beim Ammoniak

Ab welchem CO₂-Ausstoß des Stroms (in g je kWh) ist grüner Ammoniak besser als grauer? [Aufgabe laden](?mode=wege&pd=nh3&gr=380&ask=1&vw=offen&rv=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Gleichstand, wenn $10{,}5\ \text{kWh} \cdot x = 1{,}8$ kg. Das gibt $x = 0{,}171$ kg je kWh, also etwa **171 g je kWh**. Darunter ist grün besser, darüber grau.

</details>

### Aufgabe 6: E-Faktor 0

Ein Verfahren hat den E-Faktor 0. Was bedeutet das? [Aufgabe laden](?mode=atom&rp=eo&yi=100&ax=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Es entsteht kein Abfall. Der E-Faktor ist die Masse des Abfalls geteilt durch die Masse des Produkts. Das ist ein Ideal, das echte Verfahren kaum erreichen.

</details>

### Aufgabe 7: Gärung (erhöhtes Niveau)

Berechne die Atomökonomie von $\mathrm{C_6H_{12}O_6 \rightarrow 2\,C_2H_5OH + 2\,CO_2}$. [Aufgabe laden](?mode=atom&rp=ethanol&yi=100&ax=0&lvl=vertieft&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$M(\text{Glucose}) = 180{,}16$ g/mol, $2 \cdot M(\text{Ethanol}) = 92{,}14$ g/mol. $\mathrm{AE} = 92{,}14 / 180{,}16 = 51{,}1\ \%$.

</details>

### Aufgabe 8: E-Faktor (erhöhtes Niveau)

Die Direktoxidation hat die Atomökonomie 100 %. Wie groß ist der E-Faktor bei 80 % Ausbeute, und wie groß mit zusätzlich 5 kg Lösungsmittel je kg Produkt? [Aufgabe laden](?mode=atom&rp=eo&yi=80&ax=5&lvl=vertieft&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$E = 1/(1 \cdot 0{,}8) - 1 = 0{,}25$. Mit Lösungsmittel: $0{,}25 + 5 = 5{,}25$. Trotz 100 % Atomökonomie entsteht viel Abfall.

</details>

### Aufgabe 9: Chlorhydrinverfahren (erhöhtes Niveau)

Berechne die Atomökonomie des Chlorhydrinverfahrens für Ethylenoxid. [Aufgabe laden](?mode=atom&rp=eo&yi=100&ax=0&lvl=vertieft&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$M(\mathrm{C_2H_4}) + M(\mathrm{Cl_2}) + M(\mathrm{Ca(OH)_2}) = 28{,}05 + 70{,}90 + 74{,}09 = 173{,}05$ g/mol. $M(\mathrm{C_2H_4O}) = 44{,}05$ g/mol. $\mathrm{AE} = 44{,}05 / 173{,}05 = 25{,}5\ \%$.

</details>

### Aufgabe 10: Mindestenergie für Aluminium (erhöhtes Niveau)

Wie viel Energie braucht man mindestens, um 1 kg Aluminium aus Aluminiumoxid zu gewinnen? ($\Delta_\mathrm{f}H^\circ(\mathrm{Al_2O_3}) = -1675{,}7$ kJ/mol) [Aufgabe laden](?mode=energie&ec=alu-prim&wr=0&lvl=vertieft&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Je 2 mol Al braucht man 1675,7 kJ. $1675{,}7\ \text{kJ} / (2 \cdot 26{,}98\ \text{g}) = 31{,}05$ kJ/g, das sind etwa **31,1 MJ** je kg. Tatsächlich werden etwa 170 MJ je kg aufgewendet.

</details>

### Aufgabe 11: CO₂ des grünen Ammoniaks (erhöhtes Niveau)

Wie viel CO₂ verursacht 1 kg grüner Ammoniak bei 380 g CO₂ je kWh Strom? [Aufgabe laden](?mode=wege&pd=nh3&gr=380&ask=1&vw=offen&rv=0&lvl=vertieft&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$10{,}5\ \text{kWh} \cdot 380\ \text{g/kWh} = 3990$ g, also etwa **4,0 kg** CO₂. Das ist mehr als doppelt so viel wie beim grauen Weg (1,8 kg).

</details>

### Aufgabe 12: Wirkungsgrad (erhöhtes Niveau)

Für grauen Ammoniak werden 32 MJ je kg aufgewendet, mindestens nötig sind 18,6 MJ je kg. Wie groß ist der Wirkungsgrad? [Aufgabe laden](?mode=energie&ec=nh3-grau&wr=0&lvl=vertieft&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$18{,}6 / 32 = 0{,}58$, also etwa **58 %**. Die übrigen 13,4 MJ je kg werden zu Abwärme; ein Teil davon lässt sich nutzen.

</details>

## Sicherheit

Die Simulation ist ein reines Rechenmodell, es gibt keine Versuche mit Stoffen. Die genannten Verfahren (Chlorhydrinverfahren, Direktoxidation, Elektrolyse, Dampfreformierung) sind industrielle Verfahren mit Chlor, Druck und hohen Temperaturen. Man baut sie im Schulunterricht **nicht** nach.

## Lehrplanbezug

Das Thema passt in die Einführungsphase der Oberstufe (Klassen 11 bis 13), mit Wiederholung in der Qualifikationsphase. Je nach Lehrplan gehören dazu:

- Herstellungsverfahren nach Nachhaltigkeit und Energiebilanz bewerten
- Prinzipien der Grünen Chemie: Atomökonomie, E-Faktor, Abfallvermeidung, Energieeffizienz
- Recycling von Kunststoffen und Metallen; Kreislaufwirtschaft
- Bilanzieren und Bewerten: Grenzen einer einfachen Ökobilanz nennen
- Reaktionsenthalpie und Energiebilanz einer Reaktion (erhöhtes Niveau)

## Ideen für den Unterricht

- **Vorhersage:** „Erst vermuten“ eingeschaltet lassen. Die Klasse stimmt ab, bevor die CO₂-Balken sichtbar werden.
- **Gruppenarbeit:** Jede Gruppe untersucht ein Produkt und stellt dar, wovon das Ergebnis abhängt (Recyclinganteil, Strom). Danach Bewertung: Welche Daten würde man noch brauchen?
- **Typische Fehlvorstellungen:**
  - „Recycling lohnt sich immer gleich viel.“ – Aluminium spart etwa 94 % Energie, PET deutlich weniger; die Balken stehen nebeneinander.
  - „Grün ist immer besser.“ – Grüner Ammoniak mit Kohlestrom verursacht mehr CO₂ als grauer; der Regler für den Strom zeigt den Wechsel bei etwa 171 g je kWh.
  - „Hohe Atomökonomie heißt sauberes Verfahren.“ – Mit kleiner Ausbeute und viel Lösungsmittel steigt der E-Faktor trotz 100 % Atomökonomie.
  - „Energie geht in der Fabrik verloren.“ – Sie wird zu Abwärme; nur ein Teil lässt sich nutzen, der Mindestbedarf bleibt.
- **Weiterführend:** [Kunststoffe](../../naturstoffe-und-kunststoffe/kunststoffe/) (Recyclingarten), [Metalle gewinnen und recyceln](../../redox-und-elektrochemie/metallgewinnung/), [Haber-Bosch-Verfahren](../../kinetik-und-gleichgewicht/haber-bosch-verfahren/), [Satz von Hess](../../energetik/satz-von-hess/) (Reaktionsenthalpie), [Kohlenstoffkreislauf](../kohlenstoffkreislauf/).
