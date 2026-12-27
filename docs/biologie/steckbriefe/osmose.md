# Osmose: Wasser wandert durch die Membran (osmose)

Klassenstufen: 9–12 (geschätzt, Lehrpläne folgen). Grundansicht ohne Rechnung, Schalter „vertieft“ mit osmotischem Druck.

## Lernziele
1. Osmose als Diffusion von Wasser durch eine teildurchlässige (selektiv permeable) Membran erklären.
2. Bewegung in **beide** Richtungen und Nettobewegung unterscheiden.
3. Hypotonisch, isotonisch, hypertonisch auf Pflanzen- und Tierzelle anwenden (Turgor, Plasmolyse, Deplasmolyse, Hämolyse, Schrumpfen).
4. Aus einer Messreihe mit Kartoffelstücken die isotonische Konzentration ablesen.
5. Osmotischen Druck mit π = i · c · R · T berechnen (vertieft).

## Fehlvorstellungen
1. „Wasser fließt nur in eine Richtung.“ → Zähler für beide Richtungen; im Gleichgewicht gleich viele.
2. „Der Stoff zieht das Wasser an“ oder „Wasser will ausgleichen“. → Zufallsbewegung, auf der verdünnten Seite treffen mehr Wasserteilchen die Poren.
3. „Pflanzenzellen platzen in Wasser.“ → Zellwand hält gegen, Turgor.
4. „Bei Plasmolyse schrumpft die ganze Zelle.“ → Protoplast löst sich ab, Zellwand bleibt; den Zwischenraum füllt die Außenlösung.
5. „Isotonisch heißt, nichts bewegt sich.“

## Ansichten (`mode`)
1. **Teilchen** (`teilchen`): Kammer mit senkrechter Membran (Kern: `drawStraightMembrane`, `drawChannel`), links und rechts Konzentration gelöster Teilchen einstellen. Wasser geht durch die Kanäle, gelöste Teilchen nicht. Zähler →, ←, netto; Flüssigkeitsspiegel verschieben sich, bis der Schweredruck gegenhält. Fester Zufall (`seededRandom`).
2. **Pflanzenzelle** (`pflanze`): rote Zwiebelzelle groß unter dem Mikroskop, Außenlösung (Saccharose) 0 bis 1 mol/L ziehen. Übergang turgeszent → Grenzplasmolyse → Plasmolyse und zurück, zeitlich animiert. Kleine Kurve: Volumen des Protoplasten über der Konzentration.
3. **Rotes Blutkörperchen** (`blut`): Kochsalzlösung 0 bis 3 % (g je 100 mL). Prall/geplatzt (Hämolyse), normal, geschrumpft (Stechapfelform). Vergleich mit der Pflanzenzelle: keine Zellwand.
4. **Kartoffel-Versuch** (`kartoffel`): Kartoffelstäbchen in sechs Bechern mit verschiedener Konzentration, wiegen vorher und nachher, Massenänderung in % als Diagramm, Nullstelle = isotonisch.
5. **Alltag** (`alltag`): Kirschen platzen im Regen, Salat wird schlaff mit Dressing, gesalzene Gurken, Meerwasser löscht den Durst nicht, Infusion 0,9 %. Je Karte: was außen, was innen, wohin netto das Wasser.
6. **Üben** (`ueben`): mindestens 8 Aufgabenarten, zwei Niveaus.

## Prüfwerte (tests/osmose.test.ts)
| Größe | Wert |
|---|---|
| π Saccharose 0,1 mol/L, 20 °C (i = 1) | 2,44 bar |
| π Saccharose 0,3 mol/L, 20 °C | 7,31 bar |
| 0,9 % NaCl = 9 g/L (58,44 g/mol) | 0,154 mol/L |
| π NaCl 0,154 mol/L, 37 °C, i = 2 (ideal) | 7,94 bar |
| gleiche Konzentration auf beiden Seiten | Nettostrom im Mittel 0 |
| Protoplast nach Boyle-van ’t Hoff | V/V₀ = b + (1 − b) · c₀/c für c > c₀ (b osmotisch inaktiver Anteil); bei c = c₀ genau 1 |
| Zellwand | V des Zellumrisses über Grenzplasmolyse hinaus unverändert |

Annahmen, die als **Modellwerte** gekennzeichnet werden: Grenzplasmolyse der Zwiebelzelle bei c₀ = 0,30 mol/L Saccharose, Kartoffel isotonisch bei 0,27 mol/L, b der Pflanzenzelle 0,1 und des Blutkörperchens 0,4. Hämolyse beginnt etwa bei 0,45 % und ist bei etwa 0,3 % NaCl vollständig (Richtwerte). Reale Werte streuen je nach Gewebe.

Ideale Formel nur für verdünnte Lösungen; bei 0,9 % NaCl liegt der wirkliche Wert etwas niedriger (≈ 7,4 bar).

## Bilder (Wunsch, erst Ende Dezember; Ersatz ist gezeichnet)
Kirschen am Zweig mit Rissen, schlaffer und frischer Salat, Gurkenscheiben mit Salz, Glas Meerwasser am Strand, Infusionsbeutel, Kartoffel mit Stäbchen, Becherglas (vorhandene Laborbilder zuerst benutzen).
