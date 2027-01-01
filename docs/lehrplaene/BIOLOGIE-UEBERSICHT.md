# Biologie: Länder-Lehrpläne (Gymnasium) und offene Themen

Stand 01.01.2027, Entwurf. Grundlage sind die von der Projektleitung gelieferten Lehrpläne (nicht im Repository). Daten je Land: `docs/lehrplaene/<land>-gymnasium-biologie.json`; daraus sind die Dateien in `src/curriculum/lehrplaene/` erzeugt. Nicht enthalten: Bayern Klasse 11 (Quelle fehlt), der neue G9-Plan in Baden-Württemberg und die Wahlpflichtthemen der Einführungsphase (dreijährige Oberstufe) in Berlin und Brandenburg.

## Länder

| Land | Quelle | Stufen | Zeilen | mit Simulation | Methode |
|---|---|---|---|---|---|
| Baden-Württemberg | Bildungsplan 2016 | 5–6, 7–8, 9–10, 11–12 | 57 | 34 | 1 |
| Bayern | LehrplanPLUS | 5, 6, 8, 9, 10, 12, 13 | 67 | 30 | 7 |
| Berlin | Rahmenlehrplan | 5–6, 7–8, 9–10, 11, 12 | 65 | 38 | 0 |
| Brandenburg | Rahmenlehrplan | 5–6, 7–8, 9–10, 11, 12 | 65 | 38 | 0 |
| Bremen | Bildungsplan | 5–6, 7–9, 10, 11–12 | 58 | 34 | 0 |
| Hamburg | Bildungsplan | 5–6, 7–9, 10, 11–12 | 40 | 27 | 0 |
| Hessen | Lehrplan und Kerncurriculum | 5, 6, 7, 9, 11, 12, 13 | 51 | 25 | 0 |
| Mecklenburg-Vorpommern | Rahmenplan | 5, 6, 7, 8, 9, 10, 11–12 | 83 | 42 | 0 |
| Niedersachsen | Kerncurriculum | 5–6, 7–8, 9–10, 11, 12–13 | 58 | 30 | 0 |
| Nordrhein-Westfalen | Kernlehrplan | 5–6, 7–10, 11, 12–13 | 55 | 35 | 0 |
| Rheinland-Pfalz | Lehrplan | 5–6, 7–10, 11, 12–13 | 48 | 27 | 5 |
| Saarland | Lehrplan | 5, 6, 7, 8, 9, 10, 11, 12, 13 | 85 | 39 | 2 |
| Sachsen-Anhalt | Fachlehrplan | 5–6, 7–8, 9, 10, 11–12 | 59 | 35 | 0 |
| Sachsen | Lehrplan | 5, 6, 7, 8, 9, 10, 11, 12 | 98 | 45 | 2 |
| Schleswig-Holstein | Fachanforderungen | 5–9, 10, 11, 12–13 | 54 | 36 | 1 |
| Thüringen | Lehrplan | 5–6, 7–8, 9, 10, 11–12 | 51 | 32 | 0 |
| **Summe** | | | **994** | **547** | **18** |

## Hinweise je Land

### Baden-Württemberg

- **5–6:** BNT 5/6 ist ein Fächerverbund; erfasst sind nur die Lernbereiche mit biologischem Inhalt (Zeilen unterhalb der Bereiche sind eigene Gliederung). Grundlage ist der Bildungsplan 2016; der neue G9-Bildungsplan ist noch nicht berücksichtigt. Entwurf, bitte am Lehrplan prüfen.
- **7–8:** Unterbereiche ohne Plannummer sind eigene Gliederung; die Informationssysteme (Plan 3.2.2.4) sind in drei Zeilen 3.2.2.4.1–3.2.2.4.3 aufgeteilt. Grundlage ist der Bildungsplan 2016; der neue G9-Bildungsplan ist noch nicht berücksichtigt.
- **9–10:** Die Unterbereiche sind eigene Gliederung. Grundlage ist der Bildungsplan 2016; der neue G9-Bildungsplan ist noch nicht berücksichtigt.
- **11–12:** Kursstufe 11/12 (G8): Basisfach (3.4) und Leistungsfach (3.5) zusammengefasst; Codes meist nach dem Basisfach, Nur-Leistungsfach-Bereiche mit 3.5-Codes, Unterbereiche eigene Gliederung. Grundlage ist der Bildungsplan 2016; der neue G9-Bildungsplan ist noch nicht berücksichtigt. Entwurf, bitte am Lehrplan prüfen.

### Bayern

- **5:** Natur und Technik ist ein Fächerverbund; erfasst ist nur der Schwerpunkt Biologie. Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile. Entwurf, bitte am Lehrplan prüfen.
- **6:** Natur und Technik ist ein Fächerverbund; erfasst ist nur der Schwerpunkt Biologie. Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile. Entwurf, bitte am Lehrplan prüfen.
- **8:** Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile.
- **9:** Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile.
- **10:** Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile.
- **12:** Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile. Grundlegendes und erhöhtes Anforderungsniveau sind zusammengefasst. Der Fachlehrplan für Klasse 11 lag als Quelle nicht vor und fehlt deshalb hier. Entwurf, bitte am Lehrplan prüfen.
- **13:** Die Codes sind eigene Kurzcodes nach den Lernbereichsnummern des LehrplanPLUS. Der Lernbereich „Erkenntnisse gewinnen – kommunizieren – bewerten“ steht als Methodenzeile. Grundlegendes und erhöhtes Anforderungsniveau sind zusammengefasst.

### Berlin

- **5–6:** Biologie ist in 5/6 kein eigenes Fach; erfasst sind nur die biologischen Inhalte des Fachs Naturwissenschaften 5/6. In Berlin liegen die Jahrgangsstufen 5/6 in der Regel an der Grundschule; grundständige Gymnasien beginnen mit 5. Codes = Themenfeld-Nummern des Plans, Unterbereiche eigene Gliederung.
- **7–8:** Themenfelder 3.1–3.4 für die Doppeljahrgangsstufe 7/8. Je nach Stundenvolumen darf ein gekennzeichnetes Themenfeld auch in 9/10 liegen; welches, ist im Text nicht erkennbar (Entwurf, bitte am Lehrplan prüfen). Unterbereiche eigene Gliederung.
- **9–10:** Themenfelder 3.5–3.8 für die Doppeljahrgangsstufe 9/10. Das Wahlpflichtfach (3.9) wird schulintern gestaltet und ist nicht abgebildet.
- **11:** Q1/Q2 (Gymnasium mit Abitur nach 12: Jahrgangsstufe 11). Zuordnung zu den Kurshalbjahren verbindlich; Grund- und Leistungskurs in einem Eintrag. Die Wahlpflichtthemen der Einführungsphase (3.1.1–3.1.5) gelten für dreijährige Oberstufen und sind nicht abgebildet.
- **12:** Q3/Q4 = Jahrgangsstufe 12. Grund- und Leistungskurs in einem Eintrag; LK-Zusätze sind gekennzeichnet.

### Brandenburg

- **5–6:** Biologie ist in 5/6 kein eigenes Fach; erfasst sind nur die biologischen Inhalte des Fachs Naturwissenschaften 5/6. In Brandenburg liegen die Jahrgangsstufen 5/6 in der Regel an der Grundschule; Leistungs- und Begabungsklassen an Gymnasien beginnen mit 5. Codes = Themenfeld-Nummern des Plans, Unterbereiche eigene Gliederung.
- **7–8:** Themenfelder 3.1–3.4 für die Doppeljahrgangsstufe 7/8. Je nach Stundenvolumen darf ein gekennzeichnetes Themenfeld auch in 9/10 liegen; welches, ist im Text nicht erkennbar (Entwurf, bitte am Lehrplan prüfen). Unterbereiche eigene Gliederung.
- **9–10:** Themenfelder 3.5–3.8 für die Doppeljahrgangsstufe 9/10. Das Wahlpflichtfach (3.9) wird schulintern gestaltet und ist nicht abgebildet.
- **11:** Q1/Q2 (Gymnasium mit Abitur nach 12: Jahrgangsstufe 11). Zuordnung zu den Kurshalbjahren verbindlich; Grund- und Leistungskurs in einem Eintrag. Die Wahlpflichtthemen der Einführungsphase (3.1.1–3.1.5) gelten für dreijährige Oberstufen und sind nicht abgebildet.
- **12:** Q3/Q4 = Jahrgangsstufe 12. Grund- und Leistungskurs in einem Eintrag; LK-Zusätze sind gekennzeichnet.

### Bremen

- **5–6:** Biologie ist in 5/6 Teil des Verbundfachs Naturwissenschaft; erfasst sind nur die mit „(Biologie)“ gekennzeichneten Standards. Die Codes sind die Nummern der Standards im Plan, Unterbereiche eigene Gliederung.
- **7–9:** Zwölf verbindliche Rahmenthemen in festgelegter Reihenfolge, ohne Zuordnung zu einzelnen Jahrgängen. Codes = Nummern der Rahmenthemen bzw. Abschnitte; wo der Plan keine Unternummern hat, ist die Gliederung eigen.
- **10:** Einführungsphase (Jahrgang 10) mit dem Inhaltsbereich „Bau und Leistung von Zellen“. Codes EF, EF.1 usw. sind eigene Codes.
- **11–12:** Vier Themenblöcke der Qualifikationsphase; ihre Aufteilung ist laut Plan eine Anregung, darum keine Zuordnung zu 11 oder 12. Codes Q1–Q4 sind eigene Codes und keine Kurshalbjahre. Grund- und Leistungskurs in einem Eintrag; „Leistungskurs“ entspricht dem erhöhten Anforderungsniveau.

### Hamburg

- **5–6:** Biologie ist in 5/6 Teil des Lernbereichs Naturwissenschaften/Technik; erfasst sind nur Themenfelder bzw. Teile mit biologischem Inhalt. Der Plan nummeriert die Themenfelder nicht; die Codes sind eigene Codes. „Pflanzen – Tiere – Lebensräume“ und „Luft und Wasser“ gehören zu Jahrgang 5, „Körper und Ernährung“ zu 6, die Sinnesthemen zu 5/6.
- **7–9:** Themen 1.1–3.2 sind dem Bereich 7–9 zugeordnet, ohne Aufteilung auf einzelne Jahrgänge. Codes = Nummern der Themenbereiche und Themen; die dritte Ebene ist eigene Gliederung.
- **10:** Themen 1.3, 4.1 und 4.2 sind Jahrgang 10 zugeordnet.
- **11–12:** Studienstufe mit vier Themenbereichen ohne verbindliche Semesterfolge. Grundlegendes und erhöhtes Anforderungsniveau in einem Eintrag; Inhalte des erhöhten Niveaus (im Plan kursiv, im Text nicht erkennbar, zugeordnet nach den Überschriften „zusätzlich im erhöhten Anforderungsniveau“): Entwurf, bitte am Lehrplan prüfen. Unterbereiche eigene Gliederung.

### Hessen

- **5:** Maßgeblich ist das Kerncurriculum Sek. I; weil es kaum Jahrgänge nennt, folgen Verteilung, Themen und Stunden dem G9-Lehrplan. Codes = Themennummern dieses Lehrplans. Die Unterbereiche sind eigene Gliederung. Entwurf, bitte am Lehrplan prüfen.
- **6:** Maßgeblich ist das Kerncurriculum Sek. I; weil es kaum Jahrgänge nennt, folgen Verteilung, Themen und Stunden dem G9-Lehrplan. Codes = Themennummern dieses Lehrplans. Entwurf, bitte am Lehrplan prüfen.
- **7:** Maßgeblich ist das Kerncurriculum Sek. I; weil es kaum Jahrgänge nennt, folgen Verteilung, Themen und Stunden dem G9-Lehrplan. Codes = Themennummern dieses Lehrplans. Im G9-Lehrplan folgt Biologie auf Jahrgang 7 erst wieder in Jahrgang 9. Entwurf, bitte am Lehrplan prüfen.
- **9:** Maßgeblich ist das Kerncurriculum Sek. I; weil es kaum Jahrgänge nennt, folgen Verteilung, Themen und Stunden dem G9-Lehrplan. Codes = Themennummern dieses Lehrplans. Die Zeilen „KC“ sind eigene Codes für Inhalte des Kerncurriculums bis Ende 9/10; ihre Zuordnung zu Jahrgang 9 ist eine Annahme. Entwurf, bitte am Lehrplan prüfen.
- **11:** Kerncurriculum gymnasiale Oberstufe. Grund- und Leistungskurs sind zusammengefasst; Codes = Themenfelder. E.1–E.3 sind verbindlich. Die Zuordnung der Einführungsphase zu Jahrgang 11 ist eine Annahme (G9-Zählung). Entwurf, bitte am Lehrplan prüfen.
- **12:** Kerncurriculum gymnasiale Oberstufe. Grund- und Leistungskurs sind zusammengefasst; Codes = Themenfelder. Q1: verbindlich Q1.1–Q1.3; Q2: verbindlich Q2.1 und Q2.3; Schwerpunkte legt ein Erlass fest. Entwurf, bitte am Lehrplan prüfen.
- **13:** Kerncurriculum gymnasiale Oberstufe. Grund- und Leistungskurs sind zusammengefasst; Codes = Themenfelder. Q3: verbindlich Q3.1 und Q3.2; Q4: verbindlich Q4.1. Entwurf, bitte am Lehrplan prüfen.

### Mecklenburg-Vorpommern

- **5:** Rahmenplan Biologie der Orientierungsstufe (Jahrgangsstufen 5 und 6). Die Nummern der Themen sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.
- **7:** Rahmenplan Biologie Gymnasium 7–10, Fassung ab 2027. Daneben gibt es eine ältere, auslaufende Fassung, die hier nicht erfasst ist. Die Nummern der Themen sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.
- **11–12:** Qualifikationsphase nach dem Rahmenplan Biologie, Erprobungsfassung 2022, als Doppeljahrgang 11/12 eingetragen; der Plan teilt nicht auf die Jahre auf. Grund- und Leistungskurs in einem Eintrag, Stunden als GK/LK. Die Codes sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.

### Niedersachsen

- **5–6:** Biologischer Teil des Kerncurriculums Naturwissenschaften (Jahrgänge 5–10). Gegliedert nach den Basiskonzepten FW 1–8, Unterbereiche eigene Gliederung. Die Zuordnung der Kompetenzen zu den Doppeljahrgängen ist aus den nebeneinanderstehenden Spalten des Textes erschlossen (Entwurf, bitte am Lehrplan prüfen).
- **7–8:** Zusätzliche Kompetenzen bis Ende Jahrgang 8. Die Zuordnung der Kompetenzen zu den Doppeljahrgängen ist aus den nebeneinanderstehenden Spalten des Textes erschlossen (Entwurf, bitte am Lehrplan prüfen).
- **9–10:** Zusätzliche Kompetenzen bis Ende Jahrgang 10. Der Anhang zeigt eine unverbindliche Themenfolge, in der etwa Infektionskrankheiten schon früher liegen. Die Zuordnung der Kompetenzen zu den Doppeljahrgängen ist aus den nebeneinanderstehenden Spalten des Textes erschlossen (Entwurf, bitte am Lehrplan prüfen).
- **11:** Einführungsphase (Jahrgang 11). Codes nach den Inhaltsbereichen EP 1 und EP 2.
- **12–13:** Qualifikationsphase mit den Inhaltsbereichen QP 1–4; Nummern wie im Kerncurriculum. Kompetenzen nur für das erhöhte Anforderungsniveau sind im KC fett gedruckt; das ist im Text nicht erkennbar, darum nicht gekennzeichnet (Entwurf, bitte am Lehrplan prüfen).

### Nordrhein-Westfalen

- **5–6:** Kernlehrplan Sekundarstufe I (G9), Erprobungsstufe. Die Nummern der Schwerpunkte sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.
- **7–10:** Bis zum Ende der Sekundarstufe I (Klassen 7 bis 10): Der Kernlehrplan legt keine Jahrgänge fest, die Verteilung regelt der schulinterne Lehrplan. Die Nummern der Schwerpunkte sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.
- **11:** Einführungsphase nach dem Kernlehrplan Sekundarstufe II „ab 2027“: Er tritt am 1. August 2027 mit der Einführungsphase in Kraft; bis dahin gilt die Fassung 2022. Die Codes sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.
- **12–13:** Qualifikationsphase nach dem Kernlehrplan „ab 2027“ (gilt aufsteigend, bis dahin die Fassung 2022). Grund- und Leistungskurs in einem Eintrag. Die Codes sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.

### Rheinland-Pfalz

- **5–6:** Naturwissenschaften (NaWi) 5/6 ist ein Fächerverbund; erfasst sind nur die biologischen Inhalte der Themenfelder, TF 6 (Geräte) und TF 7 (Stoffe) entfallen. Unterbereiche sind eigene Gliederung. Entwurf, bitte am Lehrplan prüfen.
- **7–10:** Biologie 7–10 hat zwölf Themenfelder in empfohlener Reihenfolge ohne Jahrgangsstufen; sie stehen hier gemeinsam. Entwurf, bitte am Lehrplan prüfen.
- **11:** Einführungsphase: die drei dafür gekennzeichneten Pflichtbausteine. Codes sind eigene Kurzcodes (LT = Leitthema). Grund- und Leistungsfach sind zusammengefasst. Entwurf, bitte am Lehrplan prüfen.
- **12–13:** Bausteinprinzip: Reihenfolge frei, daher Stufen 12 und 13 gemeinsam. Pflichtbausteine einzeln, Wahlpflichtbausteine je Leitthema gebündelt. Codes sind eigene Kurzcodes. Grund- und Leistungsfach sind zusammengefasst. Entwurf, bitte am Lehrplan prüfen.

### Saarland

- **5:** Fach Naturwissenschaften der Klassen 5 und 6, überwiegend biologisch; erfasst sind die biologischen Themenfelder. Die Codes sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.
- **9:** Klassenstufe 9 mit den Lehrplänen aller Zweige und des naturwissenschaftlichen Zweigs in einer Stufe; Zusätze stehen als eigene Zeilen mit „NW-Zweig“. Die Codes sind teils von uns vergeben. Entwurf, bitte am Lehrplan prüfen.
- **11:** Einführungsphase der gymnasialen Oberstufe. Entwurf, bitte am Lehrplan prüfen.
- **12:** Hauptphase, 1. und 2. Halbjahr; Grundkurs (Fassung 2026) und Leistungskurs in einem Eintrag. Die Codes der Zeilen sind aus den Themenfeldern vereinfacht. Entwurf, bitte am Lehrplan prüfen.
- **13:** Hauptphase, 3. und 4. Halbjahr; Ökologie beginnt laut Plan schon im 2. Halbjahr und ist hier zusammen eingetragen. Entwurf, bitte am Lehrplan prüfen.

### Sachsen-Anhalt

- **5–6:** Kompetenzschwerpunkte für den Doppeljahrgang 5/6; die Nummern sind von uns vergeben.
- **7–8:** Kompetenzschwerpunkte für den Doppeljahrgang 7/8; die Verteilung auf die Jahre regelt die Schule. Die Nummern sind von uns vergeben.
- **9:** Die Nummern sind von uns vergeben.
- **10:** Einführungsphase. Die Nummern sind von uns vergeben.
- **11–12:** gA = grundlegendes, eA = erhöhtes Anforderungsniveau, zusammengefasst; Gliederung nach dem eA. Im gA gehören Fotosynthese und Wasserhaushalt zum Schwerpunkt „Vom Umweltfaktor zum Ökosystem“. Das zweistündige Wahlpflichtfach (reduzierte Auswahl) ist nicht gesondert erfasst. Die Nummern sind von uns vergeben.

### Sachsen

- **5:** Pflicht-Lernbereiche mit Zeitrichtwerten; die Wahlbereiche jeder Stufe sind als eine Zeile zusammengefasst. Die Codes LB und WB folgen der Bezeichnung „Lernbereich“ bzw. „Wahlbereich“ im Plan.
- **11:** Grund- und Leistungskurs sind hier zusammengefasst; Zusätze des Leistungskurses stehen am Ende der Beschreibung oder sind im Titel genannt.
- **12:** Grund- und Leistungskurs sind zusammengefasst. Die Nummern LB 3 bis LB 5 folgen dem Leistungskurs; im Grundkurs gehören Verhalten und Evolution zum dortigen LB 3 „Biodiversität und ihre Entstehung“.

### Schleswig-Holstein

- **5–9:** Die Fachanforderungen 2026 legen die Verteilung auf die Jahrgangsstufen nicht fest; das regelt das schulinterne Fachcurriculum. Diese Stufe enthält die Aspekte der linken Tabellenspalte („bis zum ESA“), hier als Jahrgänge 5 bis 9 gedeutet; die Einzelinhalte sind aus den Basiskonzept-Tabellen ergänzt. Der Leitfaden wurde nicht verwendet. Die Nummern sind von uns vergeben. Entwurf, bitte am Lehrplan prüfen.
- **10:** Aspekte der rechten Tabellenspalte („bis zum MSA“), die der Jahrgangsstufe 10 zugeordnet sind; Schulen dürfen sie auch anders verteilen. Die Nummern sind von uns vergeben.
- **11:** Einführungsphase: verbindlich sind die Grundlagen der Zellbiologie. Weitere Inhalte der Qualifikationsphase können vorgezogen werden. Die Nummern sind von uns vergeben.
- **12–13:** Qualifikationsphase mit vier verpflichtenden Inhaltsbereichen (der vierte in 4a und 4b geteilt), ohne Bindung an Halbjahre. Grund- und erhöhtes Niveau sind zusammengefasst. Welche Inhalte nur zum erhöhten Niveau gehören, ist im Lehrplan durch Schriftart gekennzeichnet, die im Arbeitstext nicht erkennbar ist; sie sind daher nicht markiert (Entwurf, bitte am Lehrplan prüfen). Die Nummern sind von uns vergeben.

### Thüringen

- **5–6:** Verbundfach Mensch-Natur-Technik; erfasst sind nur die biologischen Inhalte (Bionik mit biologischen Vorbildern). Die Lernbereiche sind bis zum Ende der Klassenstufe 6 zu erreichen. Übergang: MNT 2026 gilt ab 2026/27 für Klasse 5 und ab 2027/28 für Klasse 6; 2026/27 lernt Klasse 6 noch nach MNT 2015. Die Nummern sind von uns vergeben.
- **7–8:** Lehrplan Biologie 2026; die Kompetenzen sind bis zum Ende der Klassenstufe 8 zu erwerben, die Lernbereiche stehen deshalb bei 7 und 8. Codes entsprechen den Gliederungsnummern. Übergang: Klasse 7 ab 2026/27, Klasse 8 ab 2027/28 nach diesem Lehrplan.
- **9:** Übergang: Der Lehrplan 2026 gilt für Klasse 9 ab 2028/29; bis dahin gilt der Lehrplan 2024 (hier nicht erfasst).
- **10:** Übergang: Der Lehrplan 2026 gilt für Klasse 10 ab 2029/30; bis dahin gilt der Lehrplan 2024 (hier nicht erfasst).
- **11–12:** Qualifikationsphase. Linke Spalte: grundlegendes Niveau (beide Kurse), rechte Spalte: zusätzlich erhöhtes Niveau. Die Zuordnung zu den Spalten ist aus der Textlage erschlossen (Entwurf, bitte am Lehrplan prüfen); danach stehen Immunbiologie, Gentechnik und Evolution des Menschen nur im erhöhten Niveau. Gilt ab 2026/27. Die Einführungsphase für Schülerinnen und Schüler mit Realschulabschluss (Kap. 3) ist nicht erfasst.

## Themen ohne Simulation

Sortiert nach der Zahl der Länder: Vorrat für die nächste Welle.

| Thema | Länder | Zeilen | Stufen |
|---|---|---|---|
| Biodiversität und Naturschutz | 16 | 31 | 5, 5–6, 5–9, 7, 7–10, 7–8, 7–9, 8, 9, 9–10, 10, 11, 11–12, 12–13, 13 |
| Zellatmung | 16 | 24 | 5–9, 7, 7–8, 9, 10, 11, 11–12, 12, 12–13, 13 |
| Pubertät und Fortpflanzung | 15 | 26 | 5, 5–6, 5–9, 6, 7–10, 7–8, 7–9, 8, 9, 9–10 |
| Evolution des Menschen | 15 | 25 | 5–9, 7–10, 7–9, 9–10, 10, 11–12, 12, 12–13, 13 |
| Bestimmen und Ordnen | 12 | 19 | 5, 5–6, 6, 7, 7–10, 7–8, 7–9, 9 |
| Verhalten | 12 | 16 | 5, 5–6, 8, 9, 10, 11–12, 12, 12–13, 13 |
| Wirbeltierklassen | 11 | 20 | 5, 5–6, 6 |
| Angepasstheit an den Lebensraum | 11 | 19 | 5, 5–6, 6, 10, 13 |
| Gehirn und Lernen | 11 | 12 | 7–9, 8, 9, 9–10, 12, 12–13, 13 |
| Hormone und Stress | 11 | 12 | 7–10, 7–9, 8, 11, 11–12, 12, 12–13, 13 |
| Haustiere und Abstammung | 10 | 13 | 5, 5–6, 6 |
| Kennzeichen des Lebendigen | 10 | 11 | 5, 5–6, 5–9, 7, 7–9 |
| Insekten | 8 | 12 | 5–6, 6, 7, 7–8, 7–9, 9 |
| Verhütung | 8 | 11 | 5–6, 7–10, 7–8, 7–9, 8, 9 |
| Sucht | 8 | 10 | 5–6, 7–8, 7–9, 8, 9, 9–10 |
| Schwangerschaft | 8 | 8 | 5–6, 7–10, 7–8, 8 |
| Humangenetik und Stammbaum | 7 | 8 | 9–10, 10, 11–12, 12, 12–13 |
| Ernährung und Nährstoffe | 6 | 8 | 5, 5–6, 5–9, 7, 7–9, 8, 10 |
| Fotosynthese Reaktionen | 6 | 7 | 9, 11, 11–12, 12, 12–13 |
| Epigenetik | 6 | 6 | 11–12, 12, 12–13 |
| Mutation | 6 | 6 | 9–10, 10, 12 |
| Haut und Sinne | 5 | 7 | 5, 5–6 |
| Infektionskrankheiten | 5 | 6 | 7, 8, 9, 9–10 |
| Ohr und Hören | 5 | 5 | 5–6, 8, 9 |
| Krebs | 5 | 5 | 11–12, 12, 12–13 |
| Wirbellose Tiere | 4 | 5 | 6, 7–8 |
| Stoffkreisläufe | 4 | 4 | 5–6, 9, 12 |
| Klimawandel und Lebewesen | 4 | 4 | 5–9, 7–9, 13 |
| Einzeller und Zelldifferenzierung | 4 | 4 | 6, 7–8 |
| Gentechnik | 4 | 4 | 10, 12 |
| Gentechnik Anwendungen | 3 | 4 | 7–10, 9, 9–10, 11–12 |
| Vogelflug | 3 | 3 | 5, 6 |
| Ökosystem Wald | 3 | 3 | 6, 7 |
| Populationsentwicklung | 3 | 3 | 11–12, 12–13 |
| Ökosystem Gewässer | 2 | 4 | 8, 9 |
| Pflanzenorgane | 2 | 3 | 6, 7 |
| Erste Hilfe | 2 | 3 | 6, 7 |
| Signaltransduktion Sinnesorgane | 2 | 2 | 11–12, 12 |
| Belege der Evolution | 2 | 2 | 7–9, 10 |
| CRISPR | 2 | 2 | 11–12, 12 |
| Blut | 2 | 2 | 7, 10 |
| Allergien | 2 | 2 | 8, 9 |
| Bau der Biomembran | 2 | 2 | 11–12 |
| Biomoleküle | 2 | 2 | 11 |
| Stammzellen | 2 | 2 | 11, 12 |
| Haut und Niere | 2 | 2 | 7, 7–8 |
| Entwicklungsbiologie | 1 | 2 | 11 |
| Wahlthemen Gesundheit | 1 | 2 | 7, 8 |
| Pflanzengewebe | 1 | 2 | 9, 11 |
| Wahlthemen Ökologie | 1 | 2 | 9, 11 |
| Reproduktionsmedizin | 1 | 1 | 11–12 |
| Pflanzenbewegungen | 1 | 1 | 6 |
| Sinnesleistungen bei Tieren | 1 | 1 | 6 |
| Mikroorganismen und Gärung | 1 | 1 | 9 |
| Drogen und Nervengifte | 1 | 1 | 9 |
| Evolution und Gesellschaft | 1 | 1 | 12 |
| Sukzession | 1 | 1 | 13 |
| Parasiten | 1 | 1 | 6 |
| Nervenzelle und Reize | 1 | 1 | 11–12 |
| Entstehung des Lebens | 1 | 1 | 11–12 |
| Organe und Oberflächen | 1 | 1 | 5–6 |
| Organfunktionen | 1 | 1 | 5–6 |
| Pflanzenwachstum | 1 | 1 | 5–6 |
| Skelett und Haltung | 1 | 1 | 5–6 |
| Fotosynthese Grundlagen | 1 | 1 | 5–6 |
| Wahlbausteine Stoffwechsel | 1 | 1 | 12–13 |
| Wahlbausteine Genetik | 1 | 1 | 12–13 |
| Wahlbausteine Evolution | 1 | 1 | 12–13 |
| Wahlbausteine Ökologie | 1 | 1 | 12–13 |
| Wahlbausteine Neurobiologie | 1 | 1 | 12–13 |
| Training und Muskeln | 1 | 1 | 8 |
| Organtransplantation | 1 | 1 | 10 |
| Speicherstoffe und Nachweise | 1 | 1 | 5–6 |
| Mikroorganismen | 1 | 1 | 7–8 |
| Wahlthemen Wirbeltiere | 1 | 1 | 5 |
| Wahlthemen Artenvielfalt | 1 | 1 | 6 |
| Züchtung und Gentechnik | 1 | 1 | 10 |
| Wahlthemen Genetik, Evolution | 1 | 1 | 10 |
| Gärung | 1 | 1 | 11 |
| Wahlthemen Oberstufe | 1 | 1 | 12 |
| Bionik | 1 | 1 | 5–6 |
| Pilze | 1 | 1 | 9 |
