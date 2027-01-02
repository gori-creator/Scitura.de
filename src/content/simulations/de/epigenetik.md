---
description: Epigenetik zum Ausprobieren. Gleiche DNA in verschiedenen Zellen, Methyl- und Acetylgruppen, Transkriptionsfaktoren, Schildpattkatze, Honigbienen und die Frage, was gesichert ist.
---

## Worum geht es?

Eine Hautzelle und eine Nervenzelle desselben Menschen haben fast die gleiche DNA. Trotzdem sehen sie verschieden aus und tun Verschiedenes, denn sie lesen **verschiedene Gene** ab. **Epigenetik** untersucht Markierungen, die das Ablesen beeinflussen, ohne die Basenfolge zu ändern, und die an Tochterzellen weitergegeben werden können.

### Verpackung: Chromatin

Im Zellkern ist die DNA um **Histone** gewickelt. Etwa 147 Basenpaare um acht Histone bilden ein **Nukleosom**. DNA und Eiweiße zusammen heißen **Chromatin**. Dicht gepacktes Chromatin ist schwer abzulesen.

| Markierung | Wo? | Meist verbunden mit |
|---|---|---|
| Methylgruppe | an der DNA, beim Menschen fast nur an C vor G (CpG) | weniger Ablesen, vor allem am Promotor |
| Acetylgruppe | an Histonen | lockererem Chromatin, mehr Ablesen |

Das sind Regeln mit Ausnahmen. Histone können auch andere Anhänge tragen.

### Transkriptionsfaktoren

**Transkriptionsfaktoren** sind Proteine, die an bestimmte DNA-Stellen binden. Am **Promotor** setzt die RNA-Polymerase an. **Enhancer** liegen oft weit entfernt. Bildet die DNA eine **Schleife**, kommt der Enhancer in die Nähe des Promotors. Wie Bakterien Gene regeln, zeigt die Simulation [Genregulation bei Bakterien](../genregulation-lac-operon/).

### Weitergabe bei der Teilung

Bei der Verdopplung entsteht neben jedem alten Strang ein neuer ohne Methylgruppen. Ein **Erhaltungsenzym** (beim Menschen DNMT1) erkennt die halb markierten Stellen und ergänzt sie.

### X-Inaktivierung

Weibliche Säugetiere haben zwei X-Chromosomen. Früh in der Entwicklung wird in jeder Zelle eines weitgehend stillgelegt, zufällig welches. Man sieht es als **Barr-Körperchen**. Alle Tochterzellen behalten die Wahl. Bei der Schildpattkatze liegt das Gen für Orange auf dem X. So entstehen orange und schwarze Flecken. Weißes Fell kommt von einem anderen Gen.

### Was ist gesichert?

Die meisten Methylierungen werden in den Keimzellen und im frühen Embryo **gelöscht**. Dass beim Menschen Erlebnisse über Epigenetik an Enkel vererbt werden, ist nicht nachgewiesen. Befunde an Tieren darf man nicht einfach übertragen.

## Bedienung

- **Gleiche DNA:** eine Zelle antippen.
- **Chromatin:** mit − und + Methyl- und Acetylgruppen setzen.
- **Transkriptionsfaktoren:** Aktivator, Repressor und Enhancer umschalten.
- **Weitergabe bei der Teilung:** die Zahl der Teilungen ziehen und das Enzym ausschalten.
- **Schildpattkatze:** Stufen 1 bis 6 durchgehen und neue Katzen würfeln.
- **Königin oder Arbeiterin?:** Futter und Enzym Dnmt3 ändern.
- **Gesichert?:** acht Aussagen einordnen.
- **Üben:** 14 Arten von Aufgaben auf zwei Niveaus.

## Modellgrenzen

- DNA, Nukleosomen und Proteine sind **Modelle**. Größen und Abstände sind nur ungefähr oder nicht maßstäblich, die Anhänge stark vergrößert.
- Öffnungsgrad und mRNA-Menge sind **Modellwerte**. In echten Zellen wirken viele weitere Faktoren.
- Die Weitergabe ist stark vereinfacht: Ohne Enzym bleibt je Teilung die Hälfte, mit Enzym im Modell 98 %.
- Die Katze wählt im Modell aus 24 Zellen. Echte Embryonen haben viel mehr Zellen, und das Muster hängt auch davon ab, wie sie wandern.

## Ausprobieren

1. Welches Gen liest die Nervenzelle ab? [Beispiel laden](?mode=zellen&zelle=nerv)
2. Verdichte das Chromatin und öffne es wieder. [Beispiel laden](?mode=chrom&me=7&ac=1)
3. Nimm den Enhancer weg. Was passiert mit der Schleife? [Beispiel laden](?mode=tf&enh=0)
4. Schalte das Erhaltungsenzym aus. [Beispiel laden](?mode=teilung&n=3&enz=0)
5. Verfolge, wie die Flecken der Katze entstehen. [Beispiel laden](?mode=katze&zeit=2)
6. Schalte bei der Bienenlarve das Enzym Dnmt3 aus. [Beispiel laden](?mode=biene&dnmt=0)

## Aufgaben

### Aufgabe 1: Gleiche Gene

Erkläre, warum eine Leberzelle Albumin bildet und eine Muskelzelle nicht. [Aufgabe laden](?mode=zellen&zelle=leber&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Beide Zellen haben das Gen für Albumin. In der Leberzelle wird es stark abgelesen, in der Muskelzelle bleibt es stumm.

</details>

### Aufgabe 2: Offen oder dicht?

Sage voraus, wie sich die Kette bei vielen Methylgruppen und wenigen Acetylgruppen verhält. [Aufgabe laden](?mode=chrom&me=7&ac=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Das Chromatin ist verdichtet. Die Polymerase kommt kaum an die DNA, es entsteht wenig mRNA. Die Basenfolge bleibt gleich.

</details>

### Aufgabe 3: Die Schleife

Erkläre, wie ein weit entfernter Enhancer auf den Promotor wirken kann. [Aufgabe laden](?mode=tf&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Der Aktivator bindet am Enhancer. Die DNA bildet eine Schleife, und über Vermittlerproteine erreicht er die Polymerase am Promotor.

</details>

### Aufgabe 4: Ohne Erhaltungsenzym

Berechne den Anteil der Methylgruppen nach 3 Teilungen ohne Erhaltungsenzym. [Aufgabe laden](?mode=teilung&n=3&enz=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Je Teilung bleibt die Hälfte: 0,5 · 0,5 · 0,5 = 0,125, also 12,5 %.

</details>

### Aufgabe 5: Die Katze

Begründe, warum die Flecken bei jeder Schildpattkatze anders aussehen. [Aufgabe laden](?mode=katze&zeit=5&seed=23&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Welches X stillgelegt wird, entscheidet sich in jeder Zelle zufällig. Die Nachkommen behalten die Wahl und bilden einen Bereich. Deshalb ist das Muster jedes Mal anders.

</details>

### Aufgabe 6: Königin

Eine Larve bekommt Arbeiterinnenfutter, aber Dnmt3 ist ausgeschaltet. Was zeigte der Versuch? [Aufgabe laden](?mode=biene&dnmt=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Viele solche Larven wurden Königinnen, ähnlich wie nach Gelée royale. Die Methylierung beeinflusst also, welchen Weg die Entwicklung nimmt.

</details>

### Aufgabe 7: Behauptung prüfen

„Der Stress meiner Großeltern steckt in meinen Genen.“ Beurteile die Aussage. [Aufgabe laden](?mode=sicher&a=4&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Beim Menschen ist das nicht nachgewiesen. Die Gene selbst werden durch Stress nicht umgeschrieben, die meisten Methylierungen werden neu gesetzt, und Familien teilen auch Umwelt und Lebensweise.

</details>

## Ideen für den Unterricht

- **Buch-Modell:** Alle bekommen dasselbe „Kochbuch“. Haftzettel markieren, welche Rezepte gelesen werden. Der Text bleibt unverändert.
- **Faden und Perlen:** Eine Schnur um Holzkugeln wickeln, dicht und locker, und vergleichen, wo man die Schnur noch greifen kann.
- **Mikroskop:** Fertigpräparate mit Barr-Körperchen betrachten. Keine Proben von Lernenden nehmen.
- **Behutsam sprechen:** Epigenetik gibt Eltern keine Schuld. Niemand muss über die eigene Familie berichten. Versprechen wie „Gene durch Ernährung umprogrammieren“ kritisch prüfen.
- **Typische Fehlvorstellungen:**
  - „Jede Zelle enthält nur die Gene, die sie braucht.“ – Fast alle Zellen haben alle Gene.
  - „Epigenetik ändert die Basenfolge.“ – Nur die Anhänge wechseln.
  - „Methylierung heißt immer aus.“ – Vor allem am Promotor, und mit Ausnahmen.
- **Weiterführend:** [Proteinbiosynthese](../proteinbiosynthese/).
