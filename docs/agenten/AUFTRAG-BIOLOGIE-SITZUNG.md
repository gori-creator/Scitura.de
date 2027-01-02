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
| 34 ✓ abgenommen | `wirbeltiere` | Die fünf Wirbeltierklassen | 5–6 | 11 | Haut, Atmung, Fortpflanzung und Körpertemperatur vergleichen |
| 35 ✓ abgenommen | `angepasstheit` | Leben im Winter, in der Wüste und im Wasser | 5–13 | 11 | Überwintern, Wärmehaushalt und Körpergröße, Wasser sparen; ohne Zweckdeutung |
| 36 ✓ abgenommen | `gehirn-lernen` | Gehirn und Lernen | 7–13 | 11 | Bereiche des Gehirns, Reflex und Reaktion, Gedächtnis, Lernkurve |
| 37 ✓ abgenommen | `stress-hormone` | Hormone und Stress | 7–13 | 11 | Schnelle und langsame Stressreaktion, Nerven und Hormone im Vergleich, Regelkreis |
| 38 ✓ abgenommen | `haustiere` | Vom Wolf zum Hund: Züchtung | 5–7 | 10 | Auslese durch den Menschen über Generationen, Haus- und Wildtier, Haltung |
| 39 ✓ abgenommen | `kennzeichen-lebendiges` | Was lebt? | 5–9 | 10 | Kennzeichen des Lebendigen an Lebewesen, Kerze, Roboter und Samen prüfen |

Titel und Klassenstufen sind Entwürfe. Weiter geht es mit den Wellen 4 bis 6.

## Wellen 4 bis 6 (Auftrag von Louis, 01.01.2027: alles Restliche planen)

Damit ist jedes Thema aus `docs/lehrplaene/BIOLOGIE-UEBERSICHT.md` versorgt: 36 Simulationen, danach hat Biologie 75. Reihenfolge nach der Zahl der Länder. Die Bilder sind vorab bestellt (`docs/bilder-pakete/`, ab P54); gelieferte Dateien liegen unter `incoming/<id>/` und ziehen beim Bau nach `src/assets/sims/<id>/` um. „Vorhandene Fotos“ aus anderen Simulationen übernehmen, nicht neu bestellen. Steckbrief, Zuordnung zu den Ländern und Abgrenzung wie in Welle 3.

Schon versorgt und kein eigener Bau: Verhütung und Schwangerschaft (`zyklus`), Biomoleküle (`kohlenhydrate`, `proteine`, `fette` in Chemie), Kohlenstoffkreislauf (`kohlenstoffkreislauf`), Hefe und Gärung (`zellatmung`), Nervengifte (`synapse`), Evolution und Gesellschaft (Lernmaterial zu `selektion` und `evolution-mensch`).

**Vor dem Veröffentlichen von einer Lehrkraft lesen lassen:** `sucht`, `erste-hilfe`, `bakterien-viren`, `allergien`, `krebs`, `ernaehrung`, `humangenetik`, `klonen`.

**Aufteilung (02.01.2027), damit nichts doppelt gebaut wird:** Die Leitung (Sitzung A) baut Nr. 41 bis 49 und danach aus Welle 6 Nr. 62 bis 65, 67 und 68. Sitzung I baut Welle 5 (Nr. 50 bis 61) und, seit 02.01.2027 auf Wunsch von Louis, aus Welle 6 **Nr. 71 bis 75, von hinten angefangen (75, 74, 73, 72, 71)**. Die Steckbriefe der Welle 5 liegen als Entwurf in `docs/biologie/steckbriefe/`. Die der Welle 6 ebenso. Liegt neben einem Foto in `incoming/` eine Datei mit `-neu` (Paket P63), gilt die neue.

**Übergabe (02.01.2027, Wunsch von Louis): Sitzung I baut ab jetzt alles, die Leitung prüft und mergt nur noch.** Dazu kommen drei angefangene Simulationen. Auf den Zweigen weiterarbeiten, nicht neu anfangen; zuerst `main` einarbeiten.

| Nr. | Simulation | Zweig | Stand |
|---|---|---|---|
| 66 | `stammzellen` | `biologie/stammzellen` | fast fertig. Offen: Im Aufgabenmodus (`_hide=1`) verraten der c-Myc-Hinweis (Aufgabe 5) und die Phasenliste mit „Blastem“ (Aufgabe 6) die Lösung (vielleicht schon behoben, bitte prüfen); Genschalter am Handy sehr flach; alle Ansichten noch einmal ansehen, Typprüfung, Tests |
| 69 | `pflanzenbewegung` | `biologie/pflanzenbewegung` | Modell, Ansichten und Aufgaben im Rohbau. Offen: Lernmaterial, Lehrplan, Test, Bilder-Einträge, Ansehen. Die Fotos `mimose-offen` und `mimose-zu` sind fehlerhaft (Ersatz kommt mit P63) |
| 70 | `sukzession` | `biologie/sukzession` | Modell, Ansichten und Aufgaben im Rohbau. Offen: Lernmaterial, Lehrplan, Test, Ansehen |

Reihenfolge: 66, 69, 70, dann 75, 74, 73, 72, 71. Wunschlisten-Runden: 262 (Stammzellen), 265 (Pflanzenbewegung), 266 (Sukzession), danach ab 267.

### Welle 4

Fertig gebaut: Nummern mit ✓.

| Nr. | ID | Titel | Klasse | Länder | Kern der Simulation | Vorhandene Fotos |
|---|---|---|---|---|---|---|
| 40 ✓ abgenommen | `insekten` | Insekten | 5–9 | 8 | Körperbau an der Biene, vollständige und unvollständige Verwandlung, Mundwerkzeuge, Atmung durch Tracheen, Bienenstaat | honigbiene, heuschrecke, schmetterling, raupe, marienkaefer, kaefer-eier, kaefer-larve |
| 41 ✓ abgenommen | `humangenetik` | Stammbäume beim Menschen | 9–13 | 7 | Stammbaum lesen, Erbgang durch Ausschluss finden, Wahrscheinlichkeit für Kinder, Chromosomenbild; sachlich und ohne Wertung | blutroehrchen |
| 42 ✓ abgenommen | `mutation` | Mutationen und ihre Folgen | 9–13 | 6 | Gen-, Chromosomen- und Genommutation, Reparatur, Mutation und Modifikation unterscheiden (Basentausch im Gen steht in `proteinbiosynthese`) | erythrozyt-rund, erythrozyt-sichel, sonnencreme |
| 43 ✓ abgenommen | `fotosynthese-reaktionen` | Die Reaktionen der Fotosynthese | 9–13 | 6 | Chloroplast, Lichtreaktionen und Calvin-Zyklus mit Bilanz, Blattfarbstoffe und Spektrum, C4-Pflanzen als Vertiefung | blatt |
| 44 ✓ abgenommen | `epigenetik` | Epigenetik: Gene an und aus | 11–13 | 6 | Methylierung, Histone, Transkriptionsfaktoren, X-Inaktivierung; was gesichert ist und was nicht | honigbiene |
| 45 ✓ abgenommen | `ernaehrung` | Ernährung und Energiebedarf | 5–10 | 6 | Mahlzeit zusammenstellen, Nährstoffe und Energie ablesen, Bedarf bei Ruhe und Sport; keine Diät- oder Gewichtsratschläge (Nachweise stehen in `naehrstoffe`) | apfel, banane, kaese, nuesse, lachs, joghurt, spiegelei, nudeln, kartoffel, cola |
| 46 ✓ abgenommen | `ohr` | Ohr und Hören | 5–10 | 5 | Weg des Schalls bis zur Hörschnecke, Tonhöhe und Ort auf der Basilarmembran, Lautstärke und Hörschutz, Gleichgewicht (Schallwellen stehen in `schall`) | hoergeraet, kopfhoerer, stimmgabel, kirchenglocke |
| 47 ✓ abgenommen | `sinne` | Sinne und Wahrnehmung | 5–9 | 5 | Reiz, Sinneszelle, Wahrnehmung; Warm-kalt-Versuch, Tastpunkte, Täuschungen, Sinne der Tiere | fledermaus, hai, waldkauz, zitrone, eiswuerfel, feder |
| 48 ✓ abgenommen | `bakterien-viren` | Bakterien und Viren | 7–10 | 5 | Bau im Vergleich, Vermehrung als Kurve, Virus in der Wirtszelle, Antibiotika und Resistenz, Ausbreitung (Abwehr steht in `immunsystem`) | petrischale-kolonien, virusmodell, tabletten |
| 49 ✓ abgenommen | `krebs` | Krebs: wenn die Zellteilung entgleist | 10–13 | 5 | Kontrollpunkte im Zellzyklus, Onkogene und Tumorsuppressorgene, Mutationen sammeln sich an, Wirkung von Therapien | sonnencreme |

### Welle 5

In Arbeit ab Nr. 50 der Reihe nach (Sitzung I, seit 02.01.2027).

| Nr. | ID | Titel | Klasse | Länder | Kern der Simulation | Vorhandene Fotos |
|---|---|---|---|---|---|---|
| 50 ✓ abgenommen | `wirbellose` | Wirbellose Tiere | 5–8 | 4 | Tiergruppen erkennen, Regenwurm und Boden, Schnecke, Spinne und Krebs vergleichen (Insekten in `insekten`) | regenwurm, schnecke, spinne, kalmar, seestern, koralle |
| 51 ✓ abgenommen | `klimawandel-lebewesen` | Lebewesen im Klimawandel | 7–13 | 4 | Verschobene Jahreszeiten (Küken und Raupen, Apfelblüte), Verbreitungsgebiet am Berg, Korallenbleiche, Borkenkäfer, betroffene Arten; nur belegte Zahlen (Treibhauseffekt steht in Physik) | raupe, biene |
| 52 ✓ abgenommen | `einzeller` | Vom Einzeller zum Vielzeller | 5–8 | 4 | Pantoffeltierchen und Amöbe beobachten, Zellkolonie, Arbeitsteilung, Zelle bis Organismus | - |
| 53 ✓ abgenommen | `gentechnik-nutzen` | Gentechnik: Anwendungen | 9–13 | 7 | Insulin aus Bakterien, veränderte Pflanzen, Genschere CRISPR/Cas, Nutzen und Risiken abwägen ohne Vorgabe (Verfahren stehen in `gentechnik`) | reagenzglasstaender, mikropipette |
| 54 ✓ abgenommen | `vogelflug` | Vögel und Fliegen | 5–6 | 3 | Auftrieb am Flügel, Gleiten und Schlagen, leichte Knochen, Federn, Flügelformen | feder, strauss, pinguin, storch, bussard |
| 55 ✓ abgenommen | `wald` | Der Wald im Jahr | 5–8 | 3 | Stockwerke, Licht am Boden im Jahreslauf, Tiere und Pflanzen, Zersetzung, Monokultur und Mischwald | buchenwald, kiefernwald, farn, reh, fuchs, eichhoernchen, waldkauz, pilze |
| 56 ✓ abgenommen | `gewaesser` | Bach und See | 7–9 | 2 | Zeigertiere und Wassergüte, Schichtung des Sees im Jahr, Nährstoffe und Algenblüte, Selbstreinigung, Meer als Vergleich | forelle, hecht, karpfen, seerose, schilf, wasserfloh, graureiher, wasserpest |
| 57 ✓ abgenommen | `populationswachstum` | Populationen wachsen | 10–13 | 3 | Exponentiell und begrenzt, Kapazität, r- und K-Strategie, dichteabhängige Faktoren, nachhaltiger Fang (Räuber und Beute in `raeuber-beute`) | kaninchen, elefant, feldmaus |
| 58 ✓ abgenommen | `pflanzenorgane` | Wurzel, Spross, Blatt: Wasser in der Pflanze | 5–9 | 3 | Aufgaben der Organe, Versuch mit gefärbtem Wasser, Transpirationssog, Gewebe im Querschnitt, abgewandelte Organe | karotten, kartoffel, kuechenzwiebel, blatt, wurzelwerk |
| 59 ✓ abgenommen | `stickstoffkreislauf` | Stickstoffkreislauf | 9–13 | 4 | Stationen und Umwandlungen durch Bakterien, Knöllchen, Düngung und Auswaschung (Kohlenstoff steht in `kohlenstoffkreislauf`) | klee, kuh, duengersack, gewitter, boden |
| 60 ✓ abgenommen | `blut` | Blut und Blutgruppen | 7–10 | 2 | Bestandteile trennen, Gerinnung, AB0 und Rhesus, Verträglichkeit bei Blutspenden | blutroehrchen, erythrozyt-rund, pflaster |
| 61 ✓ abgenommen | `niere` | Niere und Haut | 7–8 | 2 | Filtern und Zurückholen im Nephron, Harn und Trinkmenge, Dialyse, Haut als Organ | wasser, salz |

### Welle 6

| Nr. | ID | Titel | Klasse | Länder | Kern der Simulation | Vorhandene Fotos |
|---|---|---|---|---|---|---|
| 62 ✓ abgenommen | `fossilien` | Fossilien und Belege der Evolution | 7–13 | 2 | Entstehung eines Fossils, Schichten und Alter, Übergangsformen, Rudimente (Altersbestimmung mit ¹⁴C steht in `radioaktivitaet`) | - |
| 63 ✓ abgenommen | `entstehung-leben` | Entstehung des Lebens | 10–13 | 1 | Miller-Urey-Versuch, Schritte zur Zelle als Hypothesen, Endosymbiose, Zeitachse der Erde | vulkankegel, blitz |
| 64 ✓ abgenommen | `allergien` | Allergien | 8–9 | 2 | Erster und zweiter Kontakt, Mastzellen und Histamin, Pollenkalender, Hilfe im Notfall nur nach Leitlinie | haselkaetzchen, nuesse, katze |
| 65 ✓ abgenommen | `biomembran` | Bau der Biomembran | 11–13 | 2 | Doppelschicht baut sich selbst, Flüssig-Mosaik-Modell, Temperatur und Beweglichkeit, Membranmodelle im Lauf der Zeit (Osmose steht in `osmose`) | oel, seifenblasen, rote-bete |
| 66 | `stammzellen` | Stammzellen und Entwicklung | 11–13 | 2 | Von der Eizelle zum Gewebe, Potenz der Zellen, Gene als Schalter, Regeneration; ethische Fragen offen stellen | stickstoffgefaess |
| 67 ✓ abgenommen | `lichtsinneszelle` | Vom Licht zum Nervensignal | 11–13 | 3 | Stäbchen im Dunkeln und im Licht, Signalkette mit Verstärkung, Membranspannung, Vergleich mit anderen Sinneszellen | karotten |
| 68 ✓ abgenommen | `sucht` | Wie Sucht entsteht | 7–10 | 8 | Belohnungssystem als Modell, Gewöhnung, Auslöser und Ausstieg, Hilfsangebote; keine Mengen- oder Wirkungsanleitungen | handy, kaffeetasse |
| 69 | `pflanzenbewegung` | Pflanzen bewegen sich | 6–9 | 1 | Krümmung zum Licht, Schwerkraft, Ranken, Mimose und Venusfliegenfalle, Versuche mit der Keimspitze | sonnenblume, blumentopf |
| 70 | `sukzession` | Sukzession: wie Lebensräume sich wandeln | 7–13 | 1 | Vom kahlen Boden zum Wald, Pionierarten, Artenzahl im Verlauf, Störungen | wiese, buchenwald |
| 71 | `erste-hilfe` | Erste Hilfe und Wiederbelebung | 6–9 | 2 | Prüfen, Rufen, Drücken; Takt und Drucktiefe üben, Defibrillator, stabile Seitenlage; nur nach geltender Leitlinie | rettungsdecke, handy, pflaster |
| 72 | `bionik` | Bionik: von der Natur abgeschaut | 5–6 | 1 | Vorbild und Technik zuordnen, Klette, Lotusblatt, Haihaut, Ahornfrucht; Versuch am Modell | lotusblatt, klette, hai, loewenzahn, fallschirm |
| 73 | `parasiten` | Parasiten und ihre Wirte | 6–8 | 1 | Entwicklungskreis des Bandwurms, Zecke, Mistel, Kuckuck; Parasitismus und Symbiose unterscheiden, Hygiene | erreger |
| 74 ✓ | `skelett` | Skelett und Haltung | 5–6 | 1 | Knochen benennen, Aufbau und Festigkeit, Wirbelsäule als Feder, Heben und Tragen, Tierskelette vergleichen (Gelenke in `bewegung`) | roentgenbild-hand, rucksack |
| 75 ✓ abgenommen | `klonen` | Klonen und Fortpflanzung im Labor | 9–13 | 2 | Ungeschlechtliche Vermehrung bei Pflanzen, Klonschaf, künstliche Befruchtung, Chancen und Grenzen abwägen ohne Vorgabe | petrischale, kartoffel |

Die Länderzahlen sind nach Themen-Namen gezählt und überschneiden sich zum Teil.

## Regeln für Biologie

- Es gelten `CLAUDE.md`, `docs/ABLAUF-NEUE-SIMULATION.md` und `docs/agenten/QUALITAETSSICHERUNG.md`. Der Punkt „Länder-Lehrpläne“ entfällt vorerst und wird in Phase 3 nachgeholt.
- **Modell und Wirklichkeit trennen:** Farben von Ionen, Organellen und Molekülen sind Modellfarben, Größen meist nicht maßstäblich. Das in der Simulation sagen.
- **Keine Zweckdeutung:** Lebewesen passen sich nicht „an, um zu“. Selektion wirkt auf vorhandene Unterschiede.
- **Behutsam bei Menschen:** keine Bewertung von Körpern, keine Ableitung über echte Personen, menschliche Merkmale nicht vereinfacht als Ein-Gen-Merkmal darstellen (Zungenrollen, Augenfarbe). Gesundheitsangaben nur mit Quelle, keine medizinischen Ratschläge.
- Zahlen mit Quelle oder als Richtwert kennzeichnen.
- Bilderliste gleich beim Steckbrief anlegen. Fotos dort, wo sie besser sind als die Zeichnung; immer mit gezeichneter Ersatzgrafik.

## Ablauf

Zweige `biologie/kern`, danach `biologie/<simulation>`. PRs nach `main`, **nicht selbst mergen**. Konflikte durch Mergen von `main` lösen, kein Rebase, kein Force-Push. Keine Modellnamen in Commits, Dateien oder PRs.
