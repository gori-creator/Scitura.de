---
description: Krebs verstehen – Kontrollpunkte im Zellzyklus, Gas- und Bremsen-Gene, Schritte im Gewebe, Zufall und Alter und die Wirkprinzipien der Behandlungen. Mit Aufgaben.
---

## Worum geht es?

Körperzellen teilen sich nur, wenn Signale es verlangen. **Krebs** entsteht, wenn diese Kontrolle in einer Zelle nach und nach ausfällt. Die Zellen teilen sich ungeregelt, wachsen in Nachbargewebe ein und können an anderen Stellen Tochtergeschwülste bilden. Krebs ist **nicht ansteckend**.

Viele Menschen kennen Betroffene. Viele Krebsarten sind heute gut behandelbar, das hängt von Art und Zeitpunkt ab. Fragen zu Krebs beantwortet in Deutschland der **Krebsinformationsdienst**.

### Kontrollpunkte

Im Zellzyklus folgen G1, S (DNA-Verdopplung), G2 und M (Mitose) aufeinander. An **Kontrollpunkten** wird geprüft, ob es weitergehen darf. Bei einem DNA-Schaden sammelt sich das Eiweiß **p53** an. Über das Eiweiß p21 stoppt es den Übergang in die S-Phase. Dann wird repariert, oder die Zelle stirbt geordnet ab (**Apoptose**). Wie eine Mitose abläuft, zeigt die Simulation „Mitose“.

### Gas und Bremse

| | Proto-Onkogen | Tumorsuppressorgen |
|---|---|---|
| Bild | Gaspedal | Bremse |
| Aufgabe | fördert die Teilung auf ein Signal hin | bremst die Teilung, löst bei Schäden Zelltod aus |
| Beispiele | Ras, Myc | Gen für p53 |
| Veränderung wirkt | meist schon bei einem Allel | meist erst, wenn beide ausfallen |

Das Bild hat Grenzen: Gene sind keine Pedale. Sie tragen Baupläne für Eiweiße, die in vielen Schritten zusammenwirken. p53 ist in etwa der Hälfte der Tumoren verändert.

### Mehrere Schritte

Eine einzige Mutation reicht in der Regel nicht. Über Jahre bis Jahrzehnte kommen mehrere Veränderungen zusammen. Ein **gutartiger** Tumor bleibt abgegrenzt. Ein **bösartiger** Tumor durchbricht die Basalmembran, wächst in Nachbargewebe ein und kann **Metastasen** bilden. Er regt auch neue Blutgefäße an.

### Zufall und Alter

Fehler in der DNA entstehen auch ohne äußere Ursache, etwa beim Verdoppeln. Zusätzliche Belastungen wie UV-Strahlung oder Tabakrauch erhöhen ihre Zahl. Weil Veränderungen sich ansammeln, ist Krebs im Alter häufiger. Das Modell rechnet Anteil = (1 − e^(−u·a))^k mit dem Alter a, der Zahl der nötigen Schritte k und dem Modellwert u = 0,01 je Jahr.

### Behandlungen

| Behandlung | Ansatz | wirkt |
|---|---|---|
| Operation | Tumor herausschneiden | örtlich |
| Bestrahlung | DNA im Bestrahlungsfeld schädigen | örtlich |
| Chemotherapie | Zellteilung hemmen | im ganzen Körper |
| Zielgerichtete Therapie | ein verändertes Eiweiß blockieren | wo das Ziel vorkommt |
| Immuntherapie | Immunsystem unterstützen | im ganzen Körper |

Welche Behandlung passt, entscheidet das Behandlungsteam mit der betroffenen Person. Diese Seite gibt keine Empfehlungen. Mehr zu den T-Zellen zeigt die Simulation „Immunsystem“.

## Bedienung

- **Kontrollpunkte:** am Ring durch die Zeit ziehen, Schaden und p53 umschalten.
- **Gas und Bremse:** ein Chromosomenpaar antippen und Allele verändern.
- **Schritte:** Zahl der Veränderungen wählen und das Wachstum einstellen.
- **Zufall und Alter:** Alter im Diagramm ziehen, Zahl der Schritte und Fehlerrate einstellen.
- **Therapien:** Behandlung wählen.
- **Üben:** 14 Arten von Aufgaben auf zwei Niveaus.

## Modellgrenzen

- Alle Stunden, Raten, Prozentwerte und die Fehlerrate sind **Modellwerte**. Sie sind **keine echten Erkrankungszahlen** und keine Vorhersage für einzelne Menschen.
- Die „Zellfamilien“ sind gedachte Zellen und ihre Nachkommen, keine Personen.
- Zellen und Gewebe sind schematisch und nicht maßstäblich gezeichnet.
- Zahl und Reihenfolge der Veränderungen unterscheiden sich zwischen Krebsarten. Die Stufen im Gewebe sind ein Beispiel für ein Deckgewebe.
- Neben p53 gibt es weitere Kontrollen. Auch eine Zelle ohne p53 kann später noch aufgehalten werden.
- Im Modell tragen beide Tochterzellen den nicht reparierten Fehler. In echten Zellen betrifft er oft nur eine von beiden.
- Die Behandlungen sind stark vereinfacht und werden oft kombiniert.

## Ausprobieren

1. Lass p53 die Zelle anhalten. [Beispiel laden](?mode=zyklus&t=14)
2. Schalte p53 aus und sieh, was die Tochterzellen bekommen. [Beispiel laden](?mode=zyklus&t=27&p53=0)
3. Vergleiche: ein Allel verändert oder beide. [Beispiel laden](?mode=gene&onk=0&sup=1)
4. Verfolge den Weg von der Wucherung zum Durchbruch. [Beispiel laden](?mode=schritte&n=2&w=8)
5. Vergleiche einen und fünf nötige Schritte. [Beispiel laden](?mode=alter&k=1&a=50)
6. Finde heraus, wo eine Chemotherapie noch wirkt. [Beispiel laden](?mode=therapie&art=chemo)

## Aufgaben

### Aufgabe 1: Anhalten oder weiter?

Eine Zelle hat in der G1-Phase einen DNA-Schaden, p53 ist intakt. Sage voraus, was geschieht. [Aufgabe laden](?mode=zyklus&t=14&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

p53 sammelt sich an und stoppt über p21 den Übergang in die S-Phase. Der Schaden wird repariert. Gelingt das nicht, stirbt die Zelle ab.

</details>

### Aufgabe 2: Ein Allel oder zwei?

Erkläre, warum beim Proto-Onkogen ein verändertes Allel genügt, beim Tumorsuppressorgen meist nicht. [Aufgabe laden](?mode=gene&onk=1&sup=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Das veränderte Allel eines Proto-Onkogens liefert ein dauernd aktives Eiweiß. Beim Tumorsuppressorgen liefert das zweite, intakte Allel meist noch genug bremsendes Eiweiß.

</details>

### Aufgabe 3: Gutartig oder bösartig?

Beschreibe das Bild und begründe, ob der Tumor bösartig ist. [Aufgabe laden](?mode=schritte&n=3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Zellen haben die Basalmembran durchbrochen und wachsen in das Bindegewebe ein. Das ist das Kennzeichen eines bösartigen Tumors.

</details>

### Aufgabe 4: Rechnen mit dem Modell

Berechne den Anteil für k = 5 bei a = 50 Jahren und bei a = 80 Jahren (u = 0,01). [Aufgabe laden](?mode=alter&k=5&a=50&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

a = 50: (1 − e^(−0,5))^5 = 0,3935^5 ≈ 0,94 %. a = 80: (1 − e^(−0,8))^5 = 0,5507^5 ≈ 5,1 %. Das sind Modellwerte.

</details>

### Aufgabe 5: Schuld?

Nimm Stellung zu dem Satz „Wer Krebs bekommt, ist selbst schuld“. [Aufgabe laden](?mode=alter&rate=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Der Satz ist falsch. Fehler in der DNA entstehen auch ohne äußere Ursache und sammeln sich mit dem Alter an. Zusätzliche Belastungen erhöhen das Risiko, legen aber für einzelne Menschen nichts fest.

</details>

### Aufgabe 6: Warum die Haare?

Erkläre, warum bei einer Chemotherapie Haare ausfallen können, bei einer Operation aber nicht. [Aufgabe laden](?mode=therapie&art=chemo&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Wirkstoffe verteilen sich im ganzen Körper und hemmen die Zellteilung, auch in den Haarwurzeln. Eine Operation wirkt nur an der Stelle des Schnitts.

</details>

### Aufgabe 7: Teilen alle Krebszellen am schnellsten?

Prüfe die Aussage „Krebszellen teilen sich immer schneller als alle anderen Zellen“.

<details>
<summary>Lösung anzeigen</summary>

Die Aussage ist falsch. Zellen der Darmschleimhaut und des Knochenmarks teilen sich sehr häufig, teils häufiger als viele Krebszellen. Entscheidend ist, dass Krebszellen sich ungeregelt teilen.

</details>

## Ideen für den Unterricht

- **Vorher ansprechen:** Manche in der Klasse haben Betroffene in der Familie. Niemand muss davon erzählen. Eine Anlaufstelle nennen, zum Beispiel die Beratungslehrkraft.
- **Rollenspiel Kontrollpunkt:** Eine Gruppe ist die Zelle, eine prüft die „DNA“ (einen abgeschriebenen Text). Bei Fehlern wird angehalten und verbessert.
- **Würfelmodell:** Jede Person führt fünf Felder. Pro Runde wird je Feld gewürfelt, eine Sechs setzt ein Kreuz. Nach wie vielen Runden sind erste Reihen voll? Das zeigt Zufall und Ansammlung.
- **Sonnenschutz:** Mit UV-Perlen Schatten, Kleidung und Sonnencreme vergleichen. Nie in die Sonne schauen.
- **Typische Fehlvorstellungen:** Krebs sei ansteckend; eine Mutation genüge; jeder Tumor sei bösartig; wer erkrankt, sei selbst schuld.
