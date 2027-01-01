# Auftrag: Nachlese, dann Biologie (Sitzung I)

Stand 26.12.2026, von der Leitung.

**Entscheidung von Louis (26.12.2026):** Wir bauen schon jetzt, die Lehrpläne kommen später. Das Fach bleibt versteckt (`hidden: true`), bis die Lehrpläne ausgewertet und alle Simulationen zugeordnet sind. Klassenstufen sind bis dahin geschätzt.

| Phase | Was | Wer | Start |
|---|---|---|---|
| 0 | Schönere Ansichten abschließen, Nachlese der Übungsansichten | Sitzung I | sofort |
| 1 | Fach anlegen (versteckt), Bio-Kern, Piloten Nr. 1 und 2 | Leitung | sofort |
| 2 | Welle 1: Nr. 3, 4, 5, 11, 12, 13, 14 | Sitzung I | nach Phase 0, sobald der Kern in `main` ist |
| 2 | Welle 1: Nr. 6 bis 10 (Genetik) | Leitung | nach Phase 1 |
| 3 | Lehrpläne auswerten, Länder-Zuordnung, Klassenstufen prüfen, Lücken und Welle 2 planen | Leitung | sobald die Lehrpläne da sind |

Jede Sitzung baut nur ihre Nummern, damit nichts doppelt entsteht. Themen, die sicher in jedem Lehrplan stehen, kommen zuerst; was nur einzelne Länder verlangen, wartet auf Phase 3.

## Phase 0 – Abschluss und Nachlese (Chemie, Physik)

1. Offene Zeilen im `docs/ANSICHTEN-BRETT.md` fertig machen.
2. **Übungs- und Aufgabenansichten** ansehen. Sie stehen in fast jedem PR unter „Nicht geprüft“. Je Simulation bei 1280 und 390 px, dazu einmal mit `_hide=1`: Ist etwas abgeschnitten oder überdeckt? Verrät ein Bild, eine Vorschaukurve oder eine Achse die Lösung?
3. Die in den PRs genannten Handy-Reste beheben, soweit klein: `kreisbewegung` („Eis“ und „v_max“), `schiefe-ebene` (Kraftmesser bei steiler Rampe), `feldlinien` (Kraftpfeil bei drei Ladungen), `batterien-akkus` (Name im Vergleichsdiagramm), `polykondensation` (Kennzeichen bei PA 6,6), `schall` („T = …“ liegt am Handy auf der Kurve).
4. Nur ändern, was wirklich stört. Mehrere Simulationen je PR, wie bisher.

## Phase 1 – Gerüst, Kern, zwei Piloten (Leitung)

1. **Fach versteckt anlegen:** `src/curriculum/biologie.ts` mit `hidden: true` nach dem Muster von `informatik.ts`, Fachfarbe Grün, alle Simulationen der Welle 1 als `planned`, noch ohne Länder-Lehrpläne.
2. **Kern** `src/sim-core/bio/` mit `index.ts` als einzigem Einstieg (in `tests/simulations-sicherheit.test.ts` erlauben). Nur, was die Piloten brauchen: Zelle mit Organellen, Membran mit Kanälen, Teilchen beiderseits der Membran. Weitere Bausteine (DNA-Strang, Chromosomen, Kreuzungsschema, Populationskurven) entstehen mit der ersten Simulation, die sie braucht.
3. **Piloten:** Nr. 1 `zelle-mikroskop` und Nr. 2 `osmose`.

## Phase 2 – Welle 1

Die Klassenstufen sind geschätzt und werden in Phase 3 geprüft.

| Nr. | ID | Titel | Klasse | Kern der Simulation |
|---|---|---|---|---|
| 1 ✓ | `zelle-mikroskop` | Zellen unter dem Mikroskop | 5–11 | Scharf stellen und vergrößern; Tier-, Pflanzen- und Bakterienzelle vergleichen; Organellen und Aufgaben |
| 2 ✓ | `osmose` | Osmose: Wasser wandert durch die Membran | 9–12 | Konzentrationen einstellen; Zwiebelzelle (Plasmolyse) und rotes Blutkörperchen vergleichen |
| 3 ✓ | `enzyme` | Enzyme | 9–12 | Schlüssel-Schloss-Modell; Temperatur, pH-Wert und Substratmenge; Hemmung als Vertiefung |
| 4 ✓ | `fotosynthese-faktoren` | Fotosynthese: Licht, CO₂ und Temperatur | 7–12 | Messreihen, begrenzender Faktor, Lichtkompensationspunkt |
| 5 ✓ | `herz-kreislauf` | Herz und Blutkreislauf | 5–10 | Herzzyklus mit Klappen und Druck, Körper- und Lungenkreislauf, Puls bei Belastung |
| 6 ✓ | `mitose` | Mitose und Zellzyklus | 9–12 | Phasen Schritt für Schritt, Chromosomen zählen |
| 7 ✓ | `meiose` | Meiose | 9–12 | Reduktions- und Äquationsteilung, Neukombination, Vergleich mit der Mitose |
| 8 ✓ | `mendel` | Mendelsche Regeln | 9–12 | Kreuzungsschema, Zufall gegen erwartetes Verhältnis, dihybrid als Vertiefung |
| 9 ✓ | `dna-replikation` | DNA: Aufbau und Verdopplung | 9–12 | Basenpaarung selbst legen, Replikation Schritt für Schritt |
| 10 ✓ | `proteinbiosynthese` | Vom Gen zum Protein | 9–12 | Transkription, Translation mit Code-Sonne, Mutationen und ihre Folgen |
| 11 ✓ | `aktionspotenzial` | Nervenzelle: Ruhe- und Aktionspotenzial | 11–13 | Ionenkanäle und Spannungskurve gekoppelt, Schwelle, Refraktärzeit |
| 12 ✓ | `synapse` | Synapse | 9–13 | Übertragung Schritt für Schritt, Verrechnung, Wirkung von Giften |
| 13 ✓ | `selektion` | Natürliche Selektion | 9–13 | Variation, Selektion und Zufall über Generationen, Häufigkeiten im Diagramm |
| 14 ✓ | `raeuber-beute` | Räuber und Beute | 7–13 | Population im Lebensraum und Kurven gekoppelt, Lotka-Volterra-Regeln und Grenzen des Modells |

**Warum diese Reihenfolge:** Zelle und Membran zuerst, weil Osmose, Nervenzelle und Synapse darauf aufbauen. Nr. 3 bis 5 bringen früh Themen für die Sekundarstufe I. Danach folgt die Genetik in der Reihenfolge des Verstehens: Chromosomen (6, 7), Vererbung (8), DNA (9), Protein (10). Neurobiologie, Evolution und Ökologie runden die Welle ab, damit jeder große Bereich vertreten ist. Je PR eine bis zwei Simulationen.

**Nichts doppelt bauen.** Diese Simulationen gibt es schon, Biologie verweist nur darauf:
- `zellatmung-fotosynthese` (Überblick und Stoffkreislauf; Nr. 4 behandelt nur die Abhängigkeit von Licht, CO₂ und Temperatur)
- `naehrstoffe`, `kohlenhydrate`, `proteine`, `fette`, `boden`, `nachhaltigkeit` (Chemie); `loesen-diffusion` als Grundlage für Nr. 2, `katalyse` für Nr. 3
- `systemdynamik` (Informatik) und `dynamische-systeme` (Mathe): Nr. 14 zeigt Lebewesen und Lebensraum; vorher ansehen und klar abgrenzen

## Welle 2 (Entscheidung von Louis, 29.12.2026: gleich weiterbauen)

Nur Themen, die in praktisch jedem Lehrplan stehen. Es baut die Leitung (Sitzung A) mit Helfern. Steckbrief je Simulation in `docs/biologie/steckbriefe/`.

| Nr. | ID | Titel | Klasse | Kern der Simulation |
|---|---|---|---|---|
| 15 ✓ | `verdauung` | Verdauung | 5–10 | Ein Bissen auf dem Weg durch den Körper, Enzyme und Nährstoffe, Oberfläche des Dünndarms |
| 16 ✓ | `atmung` | Atmung und Lunge | 5–10 | Zwerchfell und Brustkorb, Lungenvolumen, Gasaustausch in den Lungenbläschen |
| 17 ✓ | `immunsystem` | Immunsystem und Impfung | 8–12 | Abwehr Schritt für Schritt, Gedächtniszellen, aktive und passive Immunisierung, Herdenschutz |
| 18 ✓ | `blutzucker` | Blutzucker und Hormone | 8–12 | Regelkreis mit Insulin und Glucagon, Störungen des Regelkreises |
| 19 ✓ | `bewegung` | Muskeln und Gelenke | 5–8 | Gegenspieler, Gelenkarten, Hebel am Arm |
| 20 ✓ | `auge` | Auge und Sehen | 7–12 | Nah- und Fernsicht, Pupille, Stäbchen und Zapfen, blinder Fleck (Optik steht in `linsen`) |
| 21 ✓ | `bluetenpflanzen` | Von der Blüte zur Frucht | 5–8 | Blütenbau, Bestäubung, Befruchtung, Keimungsversuch |
| 22 ✓ | `nahrungsnetz` | Nahrungsnetz und Energiefluss | 5–12 | Netz knüpfen, eine Art entfernen, Energiepyramide |
| 23 ✓ | `oekologische-nische` | Umweltfaktoren und ökologische Nische | 7–13 | Toleranzkurve, Konkurrenz, physiologische und ökologische Potenz |
| 24 ✓ | `gentechnik` | PCR und Gelelektrophorese | 10–13 | Zyklen und Verdopplung, Banden auswerten |
| 25 ✓ | `genregulation` | Genregulation bei Bakterien | 11–13 | Lac- und Trp-Operon |
| 26 ✓ | `artbildung` | Artbildung | 10–13 | Trennung, Isolation, Auffächerung |
| 27 ✓ | `verwandtschaft` | Stammbäume und Verwandtschaft | 10–13 | DNA-Unterschiede zählen, Stammbaum aufstellen, Homologie und Analogie |

Bilderrunden: ab 209, je Simulation eine.

## Welle 3 (Auftrag von Louis, 01.01.2027)

Es baut Sitzung I. Auswahl: alle Themen ohne Simulation, die mindestens zehn Länder verlangen (`docs/lehrplaene/BIOLOGIE-UEBERSICHT.md`), in dieser Reihenfolge. Steckbrief je Simulation in `docs/biologie/steckbriefe/`, Zuordnung zu den Ländern gleich mit dem Bau. Je Simulation ein PR, höchstens vier offen.

| Nr. | ID | Titel | Klasse | Länder | Kern der Simulation |
|---|---|---|---|---|---|
| 28 ✓ | `zellatmung` | Zellatmung und Gärung | 9–13 | 16 | Mitochondrium, vier Schritte mit Energiebilanz, mit und ohne Sauerstoff, Hefeversuch (Überblick und Wortgleichung stehen in `zellatmung-fotosynthese`) |
| 29 ✓ | `biodiversitaet` | Artenvielfalt und Naturschutz | 5–13 | 16 | Arten zählen auf Probeflächen, Vielfalt vergleichen, Lebensräume verbinden, eingewanderte Arten |
| 30 ✓ | `zyklus` | Pubertät, Zyklus und Schwangerschaft | 5–10 | 15 | Hormone und Zyklus als Kurve, Befruchtung, Entwicklung vor der Geburt; sachlich, nur schematische Zeichnungen |
| 31 ✓ | `evolution-mensch` | Evolution des Menschen | 7–13 | 15 | Zeitstrahl der Funde, Schädel und Becken vergleichen, Ausbreitung, verzweigter Stammbusch statt Leiter |
| 32 ✓ | `bestimmen` | Bestimmen und Ordnen | 5–10 | 12 | Bestimmungsschlüssel benutzen und selbst bauen, Verwandtschaft oder Ähnlichkeit |
| 33 ✓ | `verhalten` | Verhalten bei Tieren | 5–13 | 12 | Angeboren oder erlernt, Konditionierung, Prägung, Kosten und Nutzen |
| 34 ✓ | `wirbeltiere` | Die fünf Wirbeltierklassen | 5–6 | 11 | Haut, Atmung, Fortpflanzung und Körpertemperatur vergleichen |
| 35 ✓ | `angepasstheit` | Leben im Winter, in der Wüste und im Wasser | 5–13 | 11 | Überwintern, Wärmehaushalt und Körpergröße, Wasser sparen; ohne Zweckdeutung |
| 36 ✓ | `gehirn-lernen` | Gehirn und Lernen | 7–13 | 11 | Bereiche des Gehirns, Reflex und Reaktion, Gedächtnis, Lernkurve |
| 37 ✓ | `stress-hormone` | Hormone und Stress | 7–13 | 11 | Schnelle und langsame Stressreaktion, Nerven und Hormone im Vergleich, Regelkreis |
| 38 ✓ | `haustiere` | Vom Wolf zum Hund: Züchtung | 5–7 | 10 | Auslese durch den Menschen über Generationen, Haus- und Wildtier, Haltung |
| 39 ✓ | `kennzeichen-lebendiges` | Was lebt? | 5–9 | 10 | Kennzeichen des Lebendigen an Lebewesen, Kerze, Roboter und Samen prüfen |

Titel und Klassenstufen sind Entwürfe. Nächste Themen danach (sechs bis acht Länder): Insekten, Humangenetik und Stammbaum, Ernährung, Reaktionen der Fotosynthese, Epigenetik, Mutation. Verhütung, Sucht und Infektionskrankheiten erst nach Durchsicht durch eine Lehrkraft.

## Regeln für Biologie

- Es gelten `CLAUDE.md`, `docs/ABLAUF-NEUE-SIMULATION.md` und `docs/agenten/QUALITAETSSICHERUNG.md`. Der Punkt „Länder-Lehrpläne“ entfällt vorerst und wird in Phase 3 nachgeholt.
- **Modell und Wirklichkeit trennen:** Farben von Ionen, Organellen und Molekülen sind Modellfarben, Größen meist nicht maßstäblich. Das in der Simulation sagen.
- **Keine Zweckdeutung:** Lebewesen passen sich nicht „an, um zu“. Selektion wirkt auf vorhandene Unterschiede.
- **Behutsam bei Menschen:** keine Bewertung von Körpern, keine Ableitung über echte Personen, menschliche Merkmale nicht vereinfacht als Ein-Gen-Merkmal darstellen (Zungenrollen, Augenfarbe). Gesundheitsangaben nur mit Quelle, keine medizinischen Ratschläge.
- Zahlen mit Quelle oder als Richtwert kennzeichnen.
- Bilderliste gleich beim Steckbrief anlegen. Fotos dort, wo sie besser sind als die Zeichnung; immer mit gezeichneter Ersatzgrafik.

## Ablauf

Zweige `biologie/kern`, danach `biologie/<simulation>`. PRs nach `main`, **nicht selbst mergen**. Konflikte durch Mergen von `main` lösen, kein Rebase, kein Force-Push. Keine Modellnamen in Commits, Dateien oder PRs.
