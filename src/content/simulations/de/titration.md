---
description: "Säure-Base-Titration selbst durchführen: Bürette, pH-Meter und Teilchen-Lupe, die Titrationskurve entsteht Punkt für Punkt. Äquivalenzpunkt, Halbäquivalenzpunkt und pKs ablesen, Indikator wählen, mehrprotonige Säuren und Übungsaufgaben."
---

## Worum geht es?

Bei einer **Titration** bestimmt man die unbekannte Konzentration einer Säure oder Base. Man legt ein genau abgemessenes Volumen der **Probe** in ein Becherglas und gibt aus einer **Bürette** eine Lösung mit bekannter Konzentration zu, die **Maßlösung**. Für eine Säure nimmt man Natronlauge, für eine Base Salzsäure. Dabei misst man den pH-Wert. Trägt man ihn gegen das zugegebene Volumen auf, entsteht die **Titrationskurve**.

### Die Neutralisation

Bei jeder Zugabe reagieren die Hydroxid-Ionen der Natronlauge mit der Säure:

$$
\text{HA} + \text{OH}^- \longrightarrow \text{A}^- + \text{H}_2\text{O}
$$

Bei Salzsäure ist HA eigentlich das Oxonium-Ion: $\text{H}_3\text{O}^+ + \text{OH}^- \to 2\,\text{H}_2\text{O}$. Bei Essigsäure reagiert das Essigsäure-Molekül selbst: $\text{CH}_3\text{COOH} + \text{OH}^- \to \text{CH}_3\text{COO}^- + \text{H}_2\text{O}$.

### Der Äquivalenzpunkt

Am **Äquivalenzpunkt** (ÄP) ist genau so viel Maßlösung zugegeben, wie Säure vorgelegt war – gleich viele Teilchen, also gleiche **Stoffmenge**:

$$
n(\text{Säure}) = n(\text{OH}^-) \quad\Longrightarrow\quad c(\text{Probe}) \cdot V(\text{Probe}) = c(\text{Maßlösung}) \cdot V(\text{ÄP})
$$

Daraus berechnet man die gesuchte Konzentration:

$$
c(\text{Probe}) = \frac{c(\text{Maßlösung}) \cdot V(\text{ÄP})}{V(\text{Probe})}
$$

Bei einer zweiprotonigen Säure wie Oxalsäure braucht man bis zum letzten Äquivalenzpunkt doppelt so viel Natronlauge; dann steht im Nenner zusätzlich der Faktor 2.

Am Äquivalenzpunkt ist die Kurve **am steilsten**: Ein einziger Tropfen ändert den pH-Wert um mehrere Einheiten. Diesen **Sprung** sucht man bei der Titration.

### Starke und schwache Säuren

| | Salzsäure (stark) | Essigsäure (schwach) |
|---|---|---|
| Start-pH bei 0,1 mol/L | 1,0 | 2,9 |
| Verlauf vor dem ÄP | flach, erst kurz vor dem ÄP steil | erst Anstieg, dann flacher **Pufferbereich** |
| Volumen am ÄP | 20 mL | **20 mL – gleich!** |
| pH am ÄP | 7 | 8,7 |
| Sprung | groß (etwa pH 4 bis 10) | kleiner (etwa pH 7 bis 10) |

Die schwache Säure braucht **genauso viel** Natronlauge wie die starke, denn jedes Molekül gibt am Ende sein Proton ab. Verschieden sind nur Start-pH, Form der Kurve und der pH am Äquivalenzpunkt.

### Warum ist der pH am Äquivalenzpunkt nicht immer 7?

Am Äquivalenzpunkt der Essigsäure liegen im Becherglas Natrium-Ionen und **Acetat-Ionen**. Acetat ist die korrespondierende Base der Essigsäure und nimmt etwas Protonen vom Wasser auf:

$$
\text{CH}_3\text{COO}^- + \text{H}_2\text{O} \rightleftharpoons \text{CH}_3\text{COOH} + \text{OH}^-
$$

Die Lösung ist daher schwach **basisch** (pH 8,7). Umgekehrt ist sie bei der Titration von Ammoniak mit Salzsäure am Äquivalenzpunkt schwach **sauer** (pH 5,3), weil dort Ammonium-Ionen vorliegen. Nur bei starker Säure mit starker Base liegt der Äquivalenzpunkt beim **Neutralpunkt** pH 7.

### Halbäquivalenzpunkt: pH = pKs

Nach der Hälfte des Äquivalenzvolumens ist genau die Hälfte der Essigsäure in Acetat umgewandelt: $c(\text{HA}) = c(\text{A}^-)$. Die **Henderson-Hasselbalch-Gleichung**

$$
\text{pH} = \text{p}K_\text{S} + \lg \frac{c(\text{A}^-)}{c(\text{HA})}
$$

liefert dann $\text{pH} = \text{p}K_\text{S} + \lg 1 = \text{p}K_\text{S}$. So bestimmt man den **pKs-Wert einer unbekannten Säure**: Äquivalenzpunkt suchen, Volumen halbieren, pH ablesen. Rund um den Halbäquivalenzpunkt (etwa pKs ± 1) ist die Kurve flach – hier wirkt die Lösung als **Puffer**.

### Schulnäherungen

| Stelle | starke Säure | schwache Säure |
|---|---|---|
| Start | $\text{pH} = -\lg c$ | $\text{pH} = \tfrac12\,(\text{p}K_\text{S} - \lg c)$ |
| Halbäquivalenzpunkt | – | $\text{pH} = \text{p}K_\text{S}$ |
| Äquivalenzpunkt | $\text{pH} = 7$ | $\text{pOH} = \tfrac12\,(\text{p}K_\text{B} - \lg c(\text{A}^-))$ |
| nach dem ÄP | $\text{pH} = 14 + \lg c(\text{OH}^-)_\text{Überschuss}$ | ebenso |

Die Formel für schwache Säuren setzt voraus, dass nur ein kleiner Teil der Säure protolysiert ist (Protolysegrad unter etwa 5 %). Bei sehr verdünnten Lösungen stimmt das nicht mehr – in der Ansicht „Kurve auswerten“ mit „Schulnäherungen vergleichen“ sieht man, wann die Näherung versagt. Die Simulation selbst rechnet **ohne Näherung** über die Ladungsbilanz der Lösung.

### Wasser zugeben

Gibt man vor der Titration Wasser in das Becherglas, ändert sich die **Stoffmenge** der Säure nicht. Der Äquivalenzpunkt bleibt deshalb beim selben Volumen. Der Start-pH steigt etwas, und der Sprung wird kleiner, weil alles verdünnter ist.

### Indikatoren

Ein **Indikator** ist selbst eine schwache Säure, deren saure Form HInd eine andere Farbe hat als die basische Form Ind⁻. Die Farbe schlägt um, wenn $\text{pH} \approx \text{p}K_\text{S}(\text{HInd})$ ist; der **Umschlagbereich** reicht etwa eine pH-Einheit nach beiden Seiten.

Ein Indikator **passt**, wenn sein Umschlagbereich im steilen Sprung um den Äquivalenzpunkt liegt:

- Salzsäure mit Natronlauge (ÄP pH 7, großer Sprung): Bromthymolblau, aber auch Methylrot oder Phenolphthalein.
- Essigsäure mit Natronlauge (ÄP pH 8,7): **Phenolphthalein**. Methylorange schlägt schon nach knapp 1 mL um – ein riesiger Titrationsfehler.
- Ammoniak mit Salzsäure (ÄP pH 5,3): **Methylrot**.

Der Indikator schlägt also **nicht genau am Äquivalenzpunkt** um, sondern dort, wo der pH seinen pKs erreicht. Liegt das im Sprung, ist der Unterschied nur ein Bruchteil eines Tropfens.

### Mehrprotonige Säuren und Carbonat

Phosphorsäure $\text{H}_3\text{PO}_4$ gibt ihre drei Protonen nacheinander ab (pKs 2,16; 7,21; 12,32). Man sieht **zwei Sprünge**: bei $V(\text{ÄP})$ und bei $2\,V(\text{ÄP})$. Das dritte Proton ist zu schwach sauer – dort gibt es keinen Sprung. Bei **Oxalsäure** liegen die beiden pKs-Werte (1,25 und 3,81) so nah beieinander, dass nur ein Sprung nach beiden Protonen erscheint. **Natriumcarbonat** (Soda) nimmt mit Salzsäure nacheinander zwei Protonen auf: $\text{CO}_3^{2-} \to \text{HCO}_3^- \to \text{H}_2\text{CO}_3$ (pH etwa 8,3 und 3,9). Das Verteilungsdiagramm unter der Kurve zeigt, welche Teilchen gerade überwiegen.

### Grenzen des Modells

- Gerechnet wird mit Konzentrationen statt Aktivitäten. Ab etwa 0,1 mol/L weichen echte Messwerte etwas ab.
- Alle Werte gelten für 25 °C.
- Kohlenstoffdioxid aus der Luft wird nicht berücksichtigt. Echte Natronlauge enthält immer etwas Carbonat; das verfälscht Titrationen mit Phenolphthalein.
- Die Teilchen-Lupe zeigt **Verhältnisse**, keine echten Teilchenzahlen. H₃O⁺- und OH⁻-Ionen sind in Wirklichkeit meist viel seltener als gezeichnet; ihre Anzahl ist nur angedeutet (je pH-Stufe ein Teilchen mehr).
- Die Indikatorfarbe ist eine Mischung der Farben beider Formen; Eigenfärbung und Konzentration des Indikators bleiben unberücksichtigt.

## Ausprobieren

- [Essigsäure mit Natronlauge](?mode=labor&s=acetic&cs=0.1&vs=20&ct=0.1&v=0&ind=phenolphthalein&lens=1): Gib in 2-mL-Schritten zu, kurz vor 20 mL tropfenweise. Wann wird die Lösung rosa?
- [Salzsäure kurz vor dem Äquivalenzpunkt](?mode=labor&s=hcl&cs=0.1&vs=20&ct=0.1&v=19.5&ind=bromothymol-blue): Wie viele Tropfen braucht es noch bis zum Farbumschlag?
- [Ammoniak mit Salzsäure](?mode=labor&s=nh3&cs=0.1&vs=20&ct=0.1&v=10&ind=methyl-red): Hier fällt der pH-Wert. Welche Teilchen siehst du in der Lupe?
- [Essig aus dem Supermarkt](?mode=labor&s=acetic&cs=0.083&vs=10&ct=0.1&v=0&aq=40&ind=phenolphthalein&lens=0&sc=1): Der Essig wurde 1 : 10 verdünnt, 10 mL davon sind im Becherglas. Bestimme den Säuregehalt.
- [pH am Äquivalenzpunkt](?mode=kurve&s=acetic&cs=0.1&vs=20&ct=0.1): Warum liegt der Äquivalenzpunkt über dem Neutralpunkt?
- [Erst vermuten](?mode=kurve&s=formic&cs=0.075&vs=20&ct=0.1&gs=1&gv=10): Ziehe die Linie dorthin, wo du den Äquivalenzpunkt erwartest, und decke dann auf.
- [Steilste Stelle](?mode=kurve&s=hcl&cs=0.1&vs=20&ct=0.1&dv=1): Die Steigung dpH/dV hat am Äquivalenzpunkt ihr Maximum.
- [Schulnäherungen bei 0,001 mol/L](?mode=kurve&s=acetic&cs=0.001&vs=20&ct=0.001&ap=1): Wo versagt die Näherung?
- [Mit Wasser verdünnen](?mode=kurve&s=acetic&cs=0.1&vs=20&ct=0.1&aq=80): Ändere die Wassermenge. Was bleibt gleich?
- [Falscher Indikator](?mode=indikator&s=acetic&cs=0.1&vs=20&ct=0.1&v=8&ind=methyl-orange) und [passender Indikator](?mode=indikator&s=acetic&cs=0.1&vs=20&ct=0.1&v=20&ind=phenolphthalein): Wie groß ist der Titrationsfehler?
- [Stark gegen schwach](?mode=vergleich&cmp=sw&cs=0.1&vs=20&ct=0.1) und [drei Konzentrationen](?mode=vergleich&cmp=conc&s=hcl&cs=0.1&vs=20&ct=0.1).
- [Phosphorsäure](?mode=mehr&sp=h3po4&cs=0.1&vs=20&ct=0.1) und [Soda mit Salzsäure](?mode=mehr&sp=na2co3&cs=0.1&vs=20&ct=0.1): Wie viele Sprünge siehst du – und warum?
- [Unbekannte Probe](?mode=labor&s=hcl&vs=20&ct=0.1&v=0&ind=bromothymol-blue&lens=0&sc=1&tab=1&uk=1&un=1): Titriere eine Salzsäure mit unbekannter Konzentration, schreibe die Messwerte in die Tabelle, bestimme c und prüfe dein Ergebnis (höchstens 3 % daneben). „Neue Probe“ gibt eine neue Konzentration.
- [Pufferkapazität](?mode=kurve&s=acetic&cs=0.1&vs=20&ct=0.1&bc=1): Die Kurve β zeigt, wie stark die Lösung einer Zugabe widersteht. Wo ist sie am größten, wo am kleinsten?
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten, sechs auf Grundniveau und sechs auf erhöhtem Niveau.

## Aufgaben

**1. Konzentration bestimmen.** 20 mL Salzsäure werden mit Natronlauge (c = 0,1 mol/L) titriert. Der Äquivalenzpunkt liegt bei 14,6 mL. Wie groß ist die Konzentration der Salzsäure? [Aufgabe laden](?mode=labor&s=hcl&uk=1&un=73&vs=20&ct=0.1&v=0&ind=bromothymol-blue&_hide=1)

<details><summary>Lösung anzeigen</summary>

$c(\text{HCl}) = \dfrac{0{,}1\,\tfrac{\text{mol}}{\text{L}} \cdot 14{,}6\,\text{mL}}{20\,\text{mL}} = 0{,}073\,\tfrac{\text{mol}}{\text{L}}$.

</details>

**2. Stark oder schwach?** Zwei Säuren haben dieselbe Konzentration. Säure A beginnt bei pH 1, Säure B bei pH 2,9. Welche braucht mehr Natronlauge bis zum Äquivalenzpunkt? [Aufgabe laden](?mode=vergleich&cmp=sw&cs=0.1&vs=20&ct=0.1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Beide brauchen **gleich viel**. Entscheidend ist die Stoffmenge der Säure, nicht ihre Stärke. Auch die schwache Säure gibt ihre Protonen vollständig ab, sobald OH⁻ zugegeben wird.

</details>

**3. pKs bestimmen.** Bei der Titration einer unbekannten Säure liegt der Äquivalenzpunkt bei 12,5 mL. Bei 6,25 mL zeigt das pH-Meter 3,75. Wie groß ist der pKs-Wert? Um welche Säure könnte es sich handeln? [Aufgabe laden](?mode=kurve&s=formic&cs=0.05&vs=25&ct=0.1&_hide=1)

<details><summary>Lösung anzeigen</summary>

6,25 mL ist der Halbäquivalenzpunkt, dort gilt pH = pKs = 3,75. Das passt zu **Ameisensäure**.

</details>

**4. pH am Äquivalenzpunkt.** 20 mL Essigsäure (c = 0,1 mol/L, pKs = 4,75) werden mit Natronlauge (c = 0,1 mol/L) titriert. Berechne den pH am Äquivalenzpunkt. [Aufgabe laden](?mode=kurve&s=acetic&cs=0.1&vs=20&ct=0.1&ap=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Am ÄP liegen 2 mmol Acetat in 40 mL vor: $c(\text{A}^-) = 0{,}05\,\tfrac{\text{mol}}{\text{L}}$. Mit $\text{p}K_\text{B} = 14 - 4{,}75 = 9{,}25$:
$\text{pOH} = \tfrac12\,(9{,}25 - \lg 0{,}05) = 5{,}28$, also $\text{pH} = 8{,}72$.

</details>

**5. Indikator wählen.** Ammoniak-Lösung wird mit Salzsäure titriert. Welcher Indikator passt: Methylrot, Bromthymolblau oder Phenolphthalein? Begründe. [Aufgabe laden](?mode=indikator&s=nh3&cs=0.1&vs=20&ct=0.1&v=20&ind=methyl-red&_hide=1)

<details><summary>Lösung anzeigen</summary>

Am Äquivalenzpunkt liegen Ammonium-Ionen vor, der pH ist 5,3. **Methylrot** (Umschlag 4,2–6,2) liegt im Sprung. Phenolphthalein würde schon lange vor dem Äquivalenzpunkt umschlagen (bei etwa 8 mL), solange noch viel Ammoniak übrig ist.

</details>

**6. Essig.** Speiseessig wird 1 : 10 verdünnt. 10 mL der Verdünnung verbrauchen 8,3 mL Natronlauge (c = 0,1 mol/L). Wie viel Gramm Essigsäure (M = 60,05 g/mol) sind in 100 mL Essig? [Aufgabe laden](?mode=labor&s=acetic&cs=0.083&vs=10&ct=0.1&v=0&aq=40&ind=phenolphthalein&_hide=1)

<details><summary>Lösung anzeigen</summary>

$c(\text{verdünnt}) = \dfrac{0{,}1 \cdot 8{,}3}{10}\,\tfrac{\text{mol}}{\text{L}} = 0{,}083\,\tfrac{\text{mol}}{\text{L}}$, unverdünnt $0{,}83\,\tfrac{\text{mol}}{\text{L}}$. In 100 mL: $0{,}083\,\text{mol} \cdot 60{,}05\,\tfrac{\text{g}}{\text{mol}} \approx 5{,}0\,\text{g}$ – also etwa 5 % Säure.

</details>

**7. Phosphorsäure (erhöhtes Niveau).** 20 mL Phosphorsäure (c = 0,1 mol/L) werden mit Natronlauge (c = 0,1 mol/L) titriert. Bei welchen Volumina liegen die Sprünge? Warum gibt es keinen dritten? [Aufgabe laden](?mode=mehr&sp=h3po4&cs=0.1&vs=20&ct=0.1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Bei 20 mL ($\text{H}_3\text{PO}_4 \to \text{H}_2\text{PO}_4^-$) und 40 mL ($\text{H}_2\text{PO}_4^- \to \text{HPO}_4^{2-}$). Die dritte Stufe hat pKs 12,32: $\text{HPO}_4^{2-}$ ist eine so schwache Säure, dass ihre Reaktion mit OH⁻ bei pH 12 nicht mehr vollständig abläuft. Der pH steigt dort ohnehin durch die Natronlauge – ein Sprung ist nicht zu erkennen.

</details>

## Ideen für den Unterricht

- **Einstieg:** Erst vermuten lassen („Wo liegt der Äquivalenzpunkt?“, „Ist der pH dort 7?“), dann in der Simulation prüfen.
- **Vor dem Praktikum:** Im Labor mit Streuung die Titration durchspielen, bis die Schülerinnen und Schüler sicher vor dem Sprung auf Tropfen umschalten.
- **Nach dem Praktikum:** Eigene Messwerte mit der Kurve der Simulation vergleichen. Abweichungen entstehen durch Ablesefehler, CO₂ und Aktivitäten.
- **Teilchenebene:** Die Lupe am Halbäquivalenzpunkt und am Äquivalenzpunkt beschreiben lassen.
- **Häufige Fehlvorstellungen:** „Am Äquivalenzpunkt ist pH 7“, „schwache Säuren brauchen weniger Lauge“, „Wasser im Kolben verfälscht das Ergebnis“, „der Indikator zeigt den Äquivalenzpunkt genau an“, „am Halbäquivalenzpunkt ist der pH halb so groß“.
- **Vernetzung:** pH-Wert und Säurestärke, Puffer, Leitfähigkeitstitration.
