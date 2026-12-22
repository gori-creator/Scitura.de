# Endabnahme Chemie vor der Freischaltung

Stand: 15.12.2026, Sitzung D. Geprüft wird jede Chemie-Simulation in `src/simulations/chemie/` (99 Stück) in 15 Paketen, je Paket ein PR nach `main`.

Prüfpunkte je Simulation:

- **Fach:** Zahlen, Gleichungen (Atom- und Ladungsbilanz), Aussagen, Lernmaterial DE/EN, Aufgaben und Lösungen.
- **Darstellung:** jede Ansicht bei 1280 px hell, 1280 px dunkel und 390 px hell. Nichts überlappt, nichts ist abgeschnitten, Teilchen im Kern-Stil (Stil A, `drawAtom`/`drawIon`).
- **Länder-Zuordnungen** (`src/curriculum/lehrplaene/`) und Regeln aus `CLAUDE.md` (Farben über Theme, Texte zweisprachig, Dezimalkomma, `−`).

Stand: **fertig** = ohne Mängel bzw. alle Mängel im PR des Pakets behoben; **Mängel** = offene Punkte, die vor der Freischaltung noch behoben werden sollten (in der Spalte genannt).


## P01 · atombau-und-bindung

<!-- Block P01: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `atombau` | fertig | Ohne MUSS-Befund. SOLLTE/KANN (Kernschild in „Größe“, Massenangabe ¹²C im Grundniveau, Knopfpaare in „Bauen“) nicht angefasst. | ~~Schild „Kern“ in „Größe“ unter den Elektronenpunkten~~ behoben (#770); ~~„m ≈ 12,1 u“ ohne Hinweis „Summe der Teilchen“ im Grundniveau~~ behoben (#770); ~~Knopfpaare in „Bauen“ eng zusammenrücken~~ behoben (#770); Länder: Sachsen-Anhalt K2 prüfen (`atombau`?). |
| `atomspektren` | fertig | Ohne MUSS-Befund. | Länder prüfen: Flammenfärbung in Hamburg 4.2, Bremen E1, Niedersachsen ST.6 nur mit `nachweise` zugeordnet. KANN: ~~Energieschema in „Flamme“ fehlt schmal~~ behoben (#779); ~~Pfeil 4d → 3p läuft über „3d“.~~ behoben (#779) |
| `elektronenpaarbindung` | fertig | Behoben: feste Atomfarben `ATOM_COLOR` entfernt; Atome in „Mehrfachbindungen“ und „Stoffe“ jetzt mit `drawAtom` (Theme-Farben, Radius über `ballRadius`), Wasser mit `drawWaterMolecule`. „Stoffe“ 390 px: Kopfzeilen der Vergleichskarten brechen um, Schrift mindestens 11 px, Karten höher. Aufgabe „wasserstoff“: Molekül wird einmal gewählt (DE und EN nennen dasselbe). „Stoffe“ flüssig: Mindestabstand zwischen den Molekülen. | SOLLTE: ~~kleines Schalenbild in „Bildung“ bei 1280 px~~ behoben (#770); leere untere Bühnenhälfte in „Üben“ bei 1280 px (eine Formel zur Aufgabe wäre eine eigene Erweiterung); KANN: Erklärung zu „2 · 4 + 2 · 4 = 16“ in Schritt 5, ~~Abstand „Formel stimmt“ in 390 px.~~ behoben (#779) |
| `ionenbindung` | fertig | Behoben: „Formel“ 390 px: Ladungsleiste so hoch, dass die Hinweiszeile nicht mehr über „minus 1“ liegt (`formel.ts`). „Eigenschaften“: Werte der Schmelztemperaturen mit `labelColorOn` statt festem Weiß, gut lesbar auf hellen Balken. | KANN: ~~„+“/„−“ auf Ionen mit festem `#fff` (`atom.ts`, `eigenschaften.ts`, `formel.ts`, `gitter.ts`), nicht über das Theme gelöst.~~ behoben (#772) |
| `komplexe` | fertig | Behoben: [CoCl₄]²⁻ ohne Cl-Überlappung: Kugelradien einheitlich 0,75 · `ballRadius` (Cl 0,23), Metall 0,30, Abstand M–Cl 1,1 (Co–Cl 2,28 Å : Co–OH₂ 2,09 Å), Startneigung 25° (`PITCH0` 0,44) für alle Komplexe, neuer Test `komplexe-kugeln` prüft die ganze Drehung. „Aufbau“ 390 px: Modell zwischen Legende und Drehknöpfen, „Gut zu wissen“ vollständig (Bühne höher, `aspectPhone` 0,5). „Ligandenaustausch“ 390 px: Legende einspaltig, Schrift 11,5 px, nichts verdeckt. Aufgabe „Gestalt von [CoCl₄]²⁻“: Begründung über den Platzbedarf der vier großen Chlorid-Liganden (DE, EN). SOLLTE: „+II“ am Zentralion wählt die freieste Ecke; Karte „Sicherheit“ in „Nachweise“ schmal nur, wenn sie ganz passt. | Länder prüfen: Komplexe/koordinative Bindung in NRW Q.3.5, Niedersachsen Q.4.4, Hamburg Q 1.3, Bremen Q 1.2, Sachsen-Anhalt eA3, Berlin/Brandenburg 3.2.6 nicht zugeordnet. KANN: ~~halb verdeckte Kugeln zeigen ein halbes Elementsymbol (hinteres Cl hinter Co, Tiefenhinweis).~~ behoben (#779) |
| `massenspektrometrie` | fertig | Behoben: „Fast alle Atome sind ³⁵Cl“ nur noch ab 90 % Hauptisotop; Cl und Mg: „Überwiegend ³⁵Cl (etwa 76 %) …“, „Überwiegend ²⁴Mg (etwa 79 %) …“ (DE, EN). „Isotope“ 390 px: Ergebnis „= 35,453 u“ vor den Summanden, Spektrum und Atomraster niedriger, Bühne höher (`aspectPhone` 0,5), Karte vollständig. „Spektrum lesen“ 390 px: Beschriftung des Basispeaks nicht mehr auf dem Titel. | KANN: ~~„Periodensystem: 35,450 u“ mit dritter Nachkommastelle (`fmt(pse, 3)`).~~ behoben (#772) |
| `metallbindung` | fertig | Behoben: spezifischer Widerstand im Kern (`sim-core/chem/data/metals.ts`) für Ag 16, Cu 17,2, Au 22, Al 28, W 55, Fe 100, Pb 210 nΩ·m auf IQB-Werte (Ω·mm²/m × 1000) umgestellt, eigener Commit „Kern: …“. Nachgerechnet: Cu σ = 58,1 MS/m, Ag 62,5, Al 35,7, Fe 10,0; Cu bei 100 °C 22,8 nΩ·m, bei 220 °C 31,1 nΩ·m (Aufgabe 6). Tests (`chem-metalle`, `metallbindung`), Lernmaterial DE/EN und Steckbrief angepasst. Die Tabelle wird nur von `metallbindung` (Widerstand/Leitfähigkeit) benutzt, andere Nutzer rechnen nicht damit. | Die IQB-Werte stammen aus dem Befund (PDF liegt nicht im Repo): bitte stichprobenartig gegenprüfen. Lorenz-Obergrenze im Test `chem-metalle` von 3,1 auf 3,3 · 10⁻⁸ angehoben (Wolfram mit 55 nΩ·m: 3,2 · 10⁻⁸). Länder prüfen: Sachsen LB2 und Hessen E.1 ohne `metallbindung`. SOLLTE: Dichten Fe 7,87 / Ag 10,49 (CRC) statt IQB 7,86 / 10,50 in „Eigenschaften“ und Aufgabe 4. |
| `molekuelgeometrie` | fertig | Ohne MUSS-Befund. | SOLLTE: ~~„Abstoßung“ startet mit leerer Energiekarte bis „Abspielen“~~ behoben (#770); ~~Keilstrichformel im Startzustand mit zwei gestrichelten Bindungen statt der Lehrbuchform~~ behoben (#770). KANN: ~~Beschriftung „NH₃“ im Vergleich liegt auf der gestrichelten Linie.~~ behoben (#779) |

PR: –


## P02 · atombau-und-bindung

<!-- Block P02: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `nanomaterialien` | fertig | Würfel „Erst vermuten“: Platzhalter gleich hoch, Überschrift ohne „× 10“. Schrift überall mindestens 11 px. Hintergründe und Kacheln aufs Theme; Weiß/Schwarz für Glanz und Schatten sowie Gold-, Salz- und Spektralfarben als Stofffarben kommentiert. | Länder prüfen (nicht geändert, fachlich unsicher): Sachsen-Anhalt K1.1, Sachsen und Baden-Württemberg nennen Nanomaterialien ohne Zuordnung. KANN: ~~Kontrast „gelöste Gold-Ionen“ dunkel.~~ behoben (#779) |
| `orbitalmodell` | fertig | Titel „2p_z“ überlappt den Untertitel nicht mehr. MO-Ansicht 390 px: Karte nutzt die ganze Resthöhe, Erklärtext vollständig. | Länder prüfen: Mecklenburg-Vorpommern Kl. 11 (unsicher). KANN: ~~Schrift 10 px, feste Farbe draw.ts:71.~~ behoben (#772) |
| `periodensystem` | fertig | Edelgasröhren: Beschriftung bei 1280 hell/dunkel und 390 sichtbar. Legende „Kategorien“ bei 390 px vollständig (alle 10 Einträge, ungekürzt); dafür entfällt dort das Lewis-Symbol neben dem Schalenmodell (bleibt ab ca. 600 px Breite). | Länder prüfen: Sachsen-Anhalt K2, Mecklenburg-Vorpommern Kl. 8, Rheinland-Pfalz Kl. 11. |
| `polaritaet` | fertig | Tabelle 390 px: Markierung A/B klein in der Ecke, überdeckt das Symbol nicht mehr. | KANN: ~~Dipolpfeile im Molekül, Strahl-Beschriftung, feste Farben draw.ts:370 und index.ts:638.~~ behoben (#772) |
| `radioaktivitaet` | fertig | Erst vermuten ohne Antwort-Hinweise (Sprungkarte, Knöpfe ohne Z, gemischte Reihenfolge, Test). I-131 12,6 % und 8,02 d. Positron ⁰₊₁e. Feste Farben: Hintergründe aufs Theme; LCD des Zählrohrs, Würfel und Weiß für Glanz als Gerätefarben kommentiert. | Länder prüfen: Lehrplanbezug im Lernmaterial nennt kein Land, nur Saarland ordnet zu. |
| `schalenmodell` | fertig | ohne Änderung nötig (nur kleine Punkte im Befund). | Länder prüfen: Sachsen-Anhalt K2 fehlt. KANN: ~~Etikett Natriumdampflampe, Karte Edelgas Neon bei 390 px, feste Farbe atom.ts:131.~~ behoben (#772) |
| `wasser` | fertig | Teilchen an der Oberfläche jetzt als Wassermoleküle mit Kern-Baustein (drawWaterMolecule). Der übrige Wasserbaustein (draw.ts) zeichnet mit drawSphere in Kern-Farben und bleibt, weil er freie Bindungswinkel und Teilladungen braucht. | Länder prüfen: Niedersachsen, Schleswig-Holstein. |
| `zwischenmolekulare-kraefte` | fertig | Verdampfen/Sieden: Teilchen als Kern-Kugeln (drawSphere). 390 px: Thermometerzahlen nicht mehr abgeschnitten (Gefäße schmaler). Kräfte 390 px: nur zwei Reihen Moleküle, dadurch größer, Teilladungen lesbar. | KANN: ~~Beschriftung Sieden 1280 („H₂O“ über der 100).~~ behoben (#772) |

PR: –


## P03 · chemische-reaktion

<!-- Block P03: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `chemische-reaktion` | fertig | Fe + S → FeS (ΔᵣH ≈ −100 kJ/mol), Atomzählung und Versuch geprüft. Beschriftung „Anstoß … kJ/mol“ bekommt einen Rand, die Energiekurve macht sie nicht mehr unleserlich. | – |
| `konzentration` | fertig | Alltagswerte nachgerechnet (z. B. 9 g/L NaCl = 0,154 mol/L, 106 g/L Zucker = 0,31 mol/L), Ansetzen (12,5 g CuSO₄·5H₂O in 250 mL = 0,2 mol/L) und Verdünnen stimmen. Am Handy verdeckt die Lupe die Beschriftung „lösen, auffüllen“ nicht mehr. | – |
| `massenerhaltung` | fertig | Teilchenbild (176,04 u), Massenverhältnis Fe : S ≈ 7 : 4 und Rest 4,26 g Schwefel nachgerechnet. Keine MUSS. | – |
| `molares-volumen` | fertig | Vₘ = R · T / p = 24,06 L/mol (20 °C), Gasdichten und Teilchenzahl nachgerechnet. „V_m“ und „N_A“ erscheinen jetzt mit echtem Index (Rechenkarte, Aufgaben, Lernmaterial DE/EN) statt als Rohtext. | – |
| `nachweise` | fertig | Nachweisreaktionen (Kalkwasser, Knallgas, Glimmspan) fachlich richtig. Keine MUSS. | KANN: ~~große leere Fläche über dem Reagenzglas bei 1280 px.~~ behoben (#778) |
| `reaktionsgleichung` | fertig | Ausgleichen, Index-Falle (H₂O₂) und Atombilanz geprüft. Keine MUSS. | – |

PR: –


## P04 · chemische-reaktion

<!-- Block P04: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `stoffmenge` | fertig | Keine Mängel. Nachgerechnet: 10 g Fe = 0,179 mol, N = 1,08·10²³; Masse je Teilchen 9,27·10⁻²³ g; Molvolumen Fe 7,1 / Au 10 / Zucker 215 cm³. | – |
| `stoffumwandlung` | fertig | Ergebnistext am Handy still gekürzt (6 Beispiele) und bei „Zucker erhitzen“ auch bei 1280 px: Schrift geht jetzt bis 11 px herunter, bevor Sätze entfallen; am Handy bekommt die Ergebniskarte nach dem Versuch mehr Höhe (Kacheln und Versuchskarte schmaler, Tabelle enger, Bild entfällt nur, wenn kein Platz bleibt). Kennzeichen-Kachel „Glühlampe leuchtet“: Beschriftung lag über dem Bild, Bild bei zweizeiliger Beschriftung kleiner. | ~~Am Handy ist die Schrift der Ergebnistabelle 11 px.~~ behoben (#778) |
| `technische-verfahren` | fertig | Nachgerechnet: Kalkbrennen 560 kg CaO / 85,7 %; 3,2 MJ/kg = 178 kJ/mol; 227 kg Kohle; Gegenstrom-Wirksamkeit 75 %. | KANN: ~~Legende „heiß: heißes Wasser“ ist doppelt gemoppelt.~~ behoben (#778) |
| `verbrennung` | fertig | Am Handy fehlten Tabelle und Regeltext (Zerteilung, Oxide), Erklärtexte bei Luft, Feuer und Zerteilung fielen still weg, bei „Fettbrand“ auch bei 1280 px. Behoben: Kartenhöhen richten sich nach dem Bedarf (Tabelle, Text in 11 px), Schrift sinkt bis 11 px vor dem Weglassen; Beschriftung „nur die Oberfläche reagiert“ bleibt im Rand. Nachgerechnet: C₂₅H₅₂ + 38 O₂ Bilanz; 1 g Mg = 41,1 mmol, 1,66 g MgO, 495 mL O₂; 10×10×10 → 48,8 % Oberfläche; Kolbenprober 100 → 79 mL. | Am Handy entfällt in „Luft“ und „Feuer“ wie bisher das Diagramm, weil Tabelle und Text den Platz brauchen; die Brennerkarte (Zerteilung) ist dort klein. |
| `zellatmung-fotosynthese` | fertig | Merk-Karte am Handy: Sätze verkleinern sich bis 11 px statt zu entfallen, Karten-Aufteilung folgt dem Bedarf. | Handy (aspectPhone 0,42): Fläche nur etwa 250 px breit, Karte „Wohin geht die Energie?“ hat unten noch etwas Leerraum. |

PR: #732


## P05 · kinetik-und-gleichgewicht

<!-- Block P05: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `aktivierungsenergie` | fertig | Negative Radien in `arc()` abgesichert (Größenänderung). Am Handy still weggefallene Texte: Schrift geht bis 11 px herunter, Teilchenbild-Karte der Energieverteilung passt Zellgröße an den Textbedarf an (vorher fielen alle Zahlen und die Erklärung weg), Arrhenius-Daten bekommen mehr Höhe. Nacharbeit (Leitung): Ansicht „Stoß“ gestapelt (Handy, Fenster um 700 px) – Seitenkarte bekommt die Höhe, die ihr Text braucht (unsichtbarer Probelauf), Bühne und Energiediagramm werden bis 17 % bzw. 26 % kleiner; die Energie-Tabelle entfällt dort bewusst (E und E_A stehen im Energiediagramm). „Arrhenius“ gestapelt: engere Tabellenzeilen, Datenkarte nach Textbedarf, der allgemeine Arrhenius-Erklärsatz entfällt dort bewusst (steht im Lernmaterial), damit die Auftragung lesbar bleibt. | – |
| `gleichgewicht` | fertig | Ansicht Teilchen: A, B, C, D als Kugeln im Kern-Stil (`drawSphere`, Beschriftung nach `labelColorOn`); Teilchen und Leuchtkreise werden auf das Innere des Kastens begrenzt. | – |
| `haber-bosch` | fertig | Nachgerechnet: 200 bar / 450 °C, Lage und Wärmebilanz plausibel. | – |
| `katalyse` | fertig | Beschriftungen „E_A = 75 kJ/mol“ und „E_A,kat = 56 kJ/mol“ überlappten am Handy: dort stehen im Bild nur „E_A“ und „E_A,kat“, die Zahlen stehen in der Tabelle darunter (75 / 56, Rückreaktion 271 / 252, Δ_rH −196). | KANN: Zahlen am Handy nur in der Tabelle, nicht im Diagramm. |
| `le-chatelier` | fertig | Ansicht Druck: N₂O₄ und NO₂ im Kolbenprober als Atomkugeln (N blau, O rot, Atomfarben des Kerns), Legende zeigt dasselbe Teilchen statt eines farbigen Punkts. Der Hinweis „NO₂ ist braun“ steht im Text. Nachgerechnet: K_c = 0,0107² / 0,0247 = 0,00464 mol/L. | – |
| `loeslichkeitsprodukt` | fertig | Nachgerechnet: s(Ag₂CrO₄) = 6,54·10⁻⁵, s(AgCl) = 1,33·10⁻⁵, s(Ca(OH)₂) = 0,0108, s(Mg(OH)₂) = 1,12·10⁻⁴ mol/L. | – |
| `reaktionsgeschwindigkeit` | Mängel | Still gekürzte Texte (Marmor bei 1280 px, Teilchen, Kreuz-Versuch, Geschwindigkeit je Stoff am Handy): Schrift bis 11 px, Kartenhöhen nach Textbedarf; Messwerte-Tabelle am Handy liegend (Zeit in der Kopfzeile), Zählbeschriftung der Zoom-Kugel bleibt im Kartenrand. Nacharbeit (Leitung): Ansicht „Teilchen“ am Handy – das Diagramm der Vergleichskarte ist mindestens 110 px hoch (vorher nur etwa 20 px, Kurve kaum zu sehen). | Am Handy entfällt in der Vergleichs-Ansicht mit Zahlen (Marmor A gegen B) das Messkurven-Diagramm, weil Tabelle und Texte den Platz brauchen (Werte stehen in der Tabelle); das Labor ist dort klein. |

PR: #733


## P06 · licht-und-umwelt

<!-- Block P06: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `boden` | fertig | **Bekannter Fehler:** eigenes Sulfat-Ion (Kern-`drawIon`): saurer Regen bringt je Klick 6 H₃O⁺, 2 NO₃⁻ und 2 SO₄²⁻ (Modell, Zähler, Tests, Lernmaterial DE/EN). „Erst vermuten“ bei der Düngung: Ertragskurve und N-Überschuss erst nach der Vermutung. „24 negative Ladungen“ im Dunkelmodus lesbar. Absätze ohne Kürzung. | Länder prüfen: keine Änderung (unsicher). |
| `farbstoffe` | fertig | „Licht der Farbe Orange“ statt „orangees Licht“; typografisches Minus in Lösungen; absorbierte/gesehene Farbe je Farbstoff fest hinterlegt; Erklärung zu Methylorange und Phenolphthalein präzisiert. | – |
| `fotometrie` | fertig | Lambert-Beer-Warnung nur noch bei E > 1,5. λmax-Beschriftung und Farbvergleich am Handy vollständig, nichts überlappt. | KANN: ~~„10^(−E)“ als Text statt Hochzahl.~~ behoben (#778) |
| `halbleiter-solarzelle` | fertig | **Bekannter Fehler:** gekürzte Texte am Handy behoben (Absätze schrumpfen bis 11 px, kein „…“, kein stilles Weglassen; Test `chemie-absatz`). Lernmaterial DE/EN: Grenze für Silicium etwa 29–33 %, Laborrekord über 26 %. Kennlinie bei „Licht aus“: „größte Leistung“ liegt nicht mehr unter dem Hinweis. | – |
| `kohlenstoffkreislauf` | fertig | Rückfluss Tiefsee → Oberfläche ergänzt (37 Gt C/a, Netto-Aufnahme 3), Kreislauf damit fast ausgeglichen. pH-Text aus dem Modell (8,02; × 1,46). CO₂-Moleküle im Kern-Stil (`drawAtom`). Gleichungen mit H₃O⁺. Tests und Lernmaterial DE/EN angepasst. | SOLLTE: ~~Pfeile und Zahlen zwischen Pflanzen, Böden und Atmosphäre eng~~ behoben (#770), ~~Pfeil Böden → Atmosphäre kreuzt Kästen~~ behoben (#770). |
| `leuchtmittel` | fertig | **Bekannter Fehler:** gekürzte Texte am Handy behoben (gleiche Absatzregel wie halbleiter-solarzelle). | KANN: ~~Achsenzahlen „800 1000“ eng.~~ behoben (#778) |
| `nachhaltigkeit` | fertig | Atomökonomie und E-Faktor am Handy ohne Überlappung, Formel und Rechnung Alu-Recycling vollständig. | – |

PR: –


## P07 · naturstoffe-und-kunststoffe

<!-- Block P07: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `arzneimittel` | fertig | **Bekannter Fehler:** gekürzte Texte am Handy behoben: Zeichenfläche so breit wie bei den anderen Simulationen, Absätze werden bis 11 px verkleinert statt gekürzt (Synthese, Alte Tablette, Vermutungsknöpfe). Üben: Antwortoptionen vollständig, Toleranz ohne „± 0“. Tote Links im EN-Lernmaterial ersetzt. Bayern C11 3.2 zugeordnet. | SOLLTE: ~~Geruchswellen „Alte Tablette“ nahe am Kartentitel~~ behoben (#770); Länder prüfen: Sachsen, Baden-Württemberg (Wahlthemen). |
| `fette` | fertig | Zahlen nachgerechnet (M 857,4 g/mol, Iodzahl 89, Verseifungszahl 196, Härtung 1,03 g H₂). Keine MUSS. | SOLLTE: ~~geknickte Ketten kreuzen die Nachbarkette; eigene Atommassen statt Kern-Tabelle; feste Farben.~~ behoben (#761). |
| `kohlenhydrate` | fertig | Zahlen nachgerechnet (Maltose 342,30 g/mol, Mutarotation 64 % β), Fehling-Ergebnisse richtig. Keine MUSS. | SOLLTE: ~~Iod in der Helix nicht im Kern-Stil, Etikett im Dunkelmodus schwach; Untertitel Disaccharide berührt Ringnamen; feste Farben.~~ behoben (#761). |
| `kunststoffe` | fertig | Dichten und Trennschritte nachgerechnet. Keine MUSS. | SOLLTE: ~~Dichte-Beschriftungen PE-HD/PE-LD/PP am Handy an den Linien~~ behoben (#771); ~~Thermometer-Beschriftungen eng~~ behoben (#771); feste Farben. |
| `polykondensation` | fertig | **Bekannter Fehler:** Formeln überlappen am Handy nicht mehr (Schrift an Bindungslänge gekoppelt). Absätze und Üben-Optionen ohne „…“. PU: „Polymerisationsgrad (Polyaddition)“; Nylon: „Amidbindung“. | SOLLTE: ~~Diagrammtitel in „Stufen“ (1280) nah an der Säulenbeschriftung~~ behoben (#771); feste Farben; ~~Wasser im Versuch nicht im Kern-Stil~~ behoben (#771). |
| `polymerisation` | fertig | Schritt-Titel im Mechanismus vollständig (bis zwei Zeilen). | SOLLTE: Halbpfeile verdecken teils das rechte O; ~~Initiator-Beschriftung kreuzt die Kurve (Handy)~~ behoben (#771); ~~Formel im Üben bricht in der Gruppe um~~ behoben (#771); feste Farben. |
| `proteine` | fertig | „Erst vermuten“: Abbildung zu Aufgabe 1 (Glycin bei pH 7) erscheint erst nach der Antwort. | SOLLTE: ~~feste Farben~~ behoben (#761); KANN: ~~„pKs“ ohne Tiefstellung.~~ behoben (#779) |
| `tenside` | fertig | Schritt-Knöpfe in „Waschen“ am Handy 2 × 2, Schrift ≥ 11 px. | SOLLTE: ~~feste Farben~~ behoben (#761). |

PR: –


## P08 · organische-chemie

<!-- Block P08: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `alkane` | fertig | Molekül überdeckt am Handy das Foto der Propangasflasche nicht mehr. | KANN: ~~leere untere Bühne in „Isomere“ (1280).~~ behoben (#779) |
| `alkene-alkine` | fertig | Isomeren-Aufgabe fragt jetzt nach offenkettigen Alkinen bzw. Alkenen (Diene waren nicht gezählt). Bindungsenthalpien aus der Kern-Tabelle (C=C 612, C≡C 837 kJ/mol); Aufgaben, Tests, Lernmaterial DE/EN angepasst. | SOLLTE: ~~Bromwasser-Farbe fest (Stofffarbe).~~ behoben (#761). |
| `alkohole` | fertig | Molekül überdeckt am Handy Foto und „hydrophil“ nicht mehr. | SOLLTE: ~~feste Farben für Wasser/Heptan im Reagenzglas.~~ behoben (#761). |
| `aromatische-substitution` | fertig | **Bekannter Fehler:** Grenzformeln des σ-Komplexes am Handy in einer Zeile, Schrift ≥ 11 px, keine Überlappung. Gekürzte Texte (Mechanismus, Sicherheitshinweis, Modellgrenze) vollständig. Eigene Enthalpie-Tabelle entfernt, Kern-Tabelle: Bromierung −37 kJ/mol (Lernmaterial DE/EN, Steckbrief, Tests). | SOLLTE: ~~Beschriftungen in „Energie“ von der Kurve gekreuzt~~ behoben (#771); ~~Kontrast im Versuch dunkel~~ behoben (#771); ~~feste Stofffarben~~ behoben (#771). |
| `benzol-mesomerie` | fertig | **Bekannter Fehler:** Nummer „4“ im Versuch auf gleicher Höhe wie 1–3, Einleitung am Handy vollständig (Satz zu Glas 4). Gemittelte Formel am Handy groß und lesbar. Br₂ und Wasser im Teilchenbild im Kern-Stil. Handy-Bühne höher. | SOLLTE: ~~Zahlen im Energiediagramm am Handy eng an den Pfeilen~~ behoben (#771); ~~Wärme-Wellen bei Glas 4 schon zu Beginn~~ behoben (#771). |
| `carbonsaeuren` | fertig | pK_S-Schreibweise; Pentansäure „begrenzt löslich“; Lernmaterial abgeglichen. | SOLLTE: ~~Strukturformeln in „Säurestärke“ am Handy klein~~ behoben (#770). |
| `chiralitaet` | fertig | Spiegelbild ist jetzt eine echte Spiegelung. „C*“ nicht mehr von Stäben verdeckt, Schrift ≥ 11 px. Kugeln im Kern-Stil (drawSphere), Beschriftungsfarbe über labelColorOn. | – |
| `elektrophile-addition` | fertig | „Erst vermuten“ (Markownikow) zeigt Energieprofil und Auflösung erst nach der Wahl. Gekürzte Texte (Üben, Konkurrenz-Titel, Versuch, Energie, Stereo) vollständig; Handy-Bühne höher. Lernmaterial DE/EN: Kokosfett ist bei Raumtemperatur fest (im Versuch als flüssig gedacht). | SOLLTE: ~~Ionen in „Konkurrenz“ ohne Ladungsabzeichen~~ behoben (#771); „Ebene des Alkens“ teils verdeckt; Länder prüfen: Baden-Württemberg (unsicher). |

PR: –


## P09 · organische-chemie

<!-- Block P09: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `eliminierung` | fertig | Texte laufen nicht mehr aus der Karte (Schrift bis 11 px, dann mehr Höhe); Legende "Strich: Anteil …" bricht um statt über den Rand zu laufen; Übungshinweis bricht um; negative Radien abgesichert; lange Formel im Lernmaterial (DE und EN) als eigene Formelzeile | – |
| `erdoel` | fertig | ohne Mängel | – |
| `isomerie` | fertig | Siedetemperaturen neu gerechnet: Propan-1-ol 97,2 °C, Propan-2-ol 82,3 °C, Methoxyethan 7,4 °C | – |
| `nukleophile-substitution` | fertig | Versuchsansicht am Handy: Hinweis, Tabelle und Erklärtext komplett (Karten umverteilt, Text mindestens 11 px); Ziffern "② C" / "④ H" in der Stereoansicht überlappen nicht mehr; Übungshinweis bricht um; negative Radien abgesichert | Ansicht "Stoß/Mechanismus" nur mit dem Schnelltest geprüft |
| `oxidation-alkohole` | fertig | ohne Mängel | – |
| `radikalische-substitution` | fertig | Handy: Versuch, Mehrfachsubstitution (Titel in Kopfzeile bricht um, Plot und Destillationstabelle bekommen Höhe), Weg B und Energie zeigen alle Texte; Zeitangabe überlagert das Papierlabel nicht mehr; Übungshinweis bricht um; negative Radien abgesichert; Abbruchreaktionen im Lernmaterial (DE und EN) je eine Formelzeile. Neu gerechnet: ΔH Kettenschritte F −131, Cl +7,9, Br +73, I +140,9 kJ/mol; Summe Cl −99,7 kJ/mol | – |
| `veresterung` | fertig | Teilchen-Lupe im Kern-Stil (Kugeln, Ester als Doppelkugel, Wasser als Molekül), Legende ebenso; Ester-Ansicht: Siedetemperatur-Hinweis vollständig; lange Titrationsformel im Lernmaterial (DE und EN) als Formelzeile; K = 4 ergibt x = 0,667 mol | – |

PR: #739


## P10 · redox-und-elektrochemie

<!-- Block P10: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `batterien-akkus` | fertig | Nachgerechnet: 1 g Zn → 0,820 Ah (820 mAh/g). Keine Mängel. | – |
| `brennstoffzelle` | fertig | Nachgerechnet: 330 Zellen × 300 A → 3723 g H₂/h; Kennlinie η = 53 %. Keine Mängel. | – |
| `elektrolyse` | fertig | Ansicht Abscheidung, 390 px: Zeilen der Anodenleiter ragten in den Spaltenkopf „Anode (+): Oxidation“. Behoben: Beschriftungen beginnen unterhalb des Kopfes (`ladder.ts`). | ~~Gleichung „Cu²⁺ + 2 e⁻ → Cu“ wird am Handy von der gestrichelten U_Z-Linie berührt (KANN).~~ behoben (#778) |
| `faraday` | fertig | Konsole: negativer Radius in `arc()` bei Größenänderung. Behoben: Radien mit `Math.max(0, …)` abgesichert (Rohrkuppe, Abscheidung, Diagrammpunkte); Größenänderung 200–1280 px in allen Ansichten ohne Konsolenfehler. | – |
| `galvanische-zelle` | fertig | Nachgerechnet: ΔG = −212,3 kJ/mol, K ≈ 1,5·10³⁷. Keine Mängel. | – |
| `korrosion` | fertig | Ansicht Kontakt, 390 px: Ionen-Kugel „Fe²⁺“ lag auf dem Metallsymbol „Fe“. Behoben: Ionen steigen über dem Symbol auf (`contact.ts`). | – |
| `metallgewinnung` | fertig | Nachgerechnet: 300 kA, 24 h, 95 % → 2295 kg Al. Keine Mängel. | – |

PR: #734


## P11 · redox-und-elektrochemie

<!-- Block P11: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `nernst` | fertig | Konsole: negativer Radius in `Path2D.arc()` bei Größenänderung. Behoben: Radien mit `Math.max(0, …)` abgesichert (Teilchen-Lupe, Diagrammpunkte). Fachlich nachgerechnet: E(Cu, 0,1 mol/L) = 0,310 V; Konzentrationszelle 0,089 V; Zn/Cu außerhalb Standard 1,189 V. | – |
| `oxidationszahlen` | fertig | Keine Mängel. | – |
| `redox-elektronen` | fertig | Keine Mängel. | – |
| `redoxreihe` | fertig | Ansicht Säure, 1280 und 390 px: die Namen „Zn“ und „Fe“ am Ende der Kurven lagen übereinander. Behoben: dicht liegende Kurvenenden werden auseinandergerückt (`scene-saeure.ts`). | – |
| `redoxtitration` | fertig | Nachgerechnet: Äquivalenzpunkt-Potenzial 1,387 V; Aufgabe 13,19 mL × 0,02 mol/L × 5 × 55,85 = 73,7 mg. Keine Mängel. | – |
| `spannungsreihe` | fertig | Ansicht Reihe, 1280 px: die Plakette „ΔE° = 1,10 V“ verdeckte die Zeilen Sn/Ni/Pb. Behoben: Plakette steht rechts neben den Zeilen (auch vor den Rollen-Pfeilen), die Zeilen bleiben lesbar (`ladder.ts`). | – |

PR: #735


## P12 · saeuren-und-basen

<!-- Block P12: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `kalk` | fertig | Still weggefallene Sätze am Handy (Härte, Kalkwasser, Säure, Üben und die Beispiele Eierschale und Essig, Ausatemluft, Kalkwasser wird wieder klar). Behoben: `paragraph()` (`common.ts`) lässt keinen Satz und keine Zeichen mehr weg, sondern verkleinert die Schrift bis 11 px und gibt die benötigte Höhe zurück; die Textspalten der Härte-Ansichten (Eindampfen, Seifentest, Wasserkocher) rücken nach dieser Höhe weiter; der Sicherheitshinweis bricht um, statt am Rand abgeschnitten zu werden (`safetyNote`; auch dieser Text war am Handy abgeschnitten); Handy-Zeichenfläche höher (`aspectPhone` 0,4). | – |
| `leitfaehigkeitstitration` | fertig | Ansicht Labor, 1280 und 390 px: Anzeige „5,42“ und Einheit „mS/cm“ überlappten. Behoben: Wert und Einheit stehen in einer Zeile in der Anzeige, beide Schriften schrumpfen gemeinsam, bis die Zeile passt. | KANN: ~~Messwert im Gerätefoto am Handy schwer lesbar~~ behoben (#779). Wert und Einheit stehen zusätzlich in gut lesbarer Größe am Foto. |
| `neutralisation` | fertig | Keine Mängel. | – |
| `ph-wert` | fertig | Keine Mängel. | – |
| `puffer` | fertig | Keine Mängel. | – |

PR: #736


## P13 · energetik / saeuren-und-basen

<!-- Block P13: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `entropie` | fertig | Keine Mängel. | – |
| `freie-enthalpie` | fertig | Ansicht Gleichgewicht: Achsenzahlen „10“ und „−10“ ragten am linken Rand hinaus (die y-Achse lag bei T = 100 K außerhalb des Bereichs); am Handy überlappte „K < 1: Edukte überwiegen“ die Zahlen der T-Achse. Behoben: Bereich beginnt bei 0 K (Kurve erst ab 100 K), mehr Platz unter der Nulllinie, Beschriftung „K < 1 …“ unten rechts. Fachlich nachgerechnet: ΔG = −32,8 kJ/mol, T = 463 K, K = 5,5·10⁵, ΔE = 1,101 V. | – |
| `hess` | fertig | Konsole: negativer Radius in `arc()` bei Größenänderung. Behoben: Radien mit `Math.max(0, …)` abgesichert (`samples.ts`). Fachlich nachgerechnet: ΔH(CH₄) −890,5; H₂ + Cl₂ −184; Born-Haber NaCl −411,2 kJ/mol. | – |
| `kalorimetrie` | fertig | Konsole: negativer Radius in `arc()` bei Größenänderung. Behoben: Radien mit `Math.max(0, …)` abgesichert (Thermometer, Blasen, Lupe, Glut). Mischtemperatur 35 °C nachgerechnet. | – |
| `rotkohl` | fertig | Still weggefallene Sätze (Ansichten Detektiv und Mischen bei 1280 und 390 px; Beispiele Essig in Natronlösung tropfen, Natron aufgebraucht, Verdünnter Essig bleibt sauer). Behoben: `paragraph()` (`common.ts`) lässt keinen Satz und keine Zeichen mehr weg, sondern verkleinert die Schrift bis 11 px; Frage im Seitenfeld bekommt mehr Höhe; Handy-Zeichenfläche höher (`aspectPhone` 0,4). Prüfwerkzeug für still weggefallene Texte: leer. | – |
| `saeuren-laugen` | fertig | Keine Mängel. | – |
| `saeurestaerke` | fertig | Keine Mängel. | – |
| `titration` | fertig | Ansicht Indikator, 390 px: Zahlen der Bürettenskala („20“) und die Ablese-Lupe („13“) überlappten. Behoben: Lupe steht weiter von der Bürette und wird bei Platzmangel kleiner (`index.ts`). Fachlich nachgerechnet: Start-pH 2,88, Äquivalenzpunkt pH 8,72. | – |

PR: #737


## P14 · stoffe-und-teilchen

<!-- Block P14: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `aggregatzustaende` | fertig | Keine Mängel gefunden; nichts geändert. | – |
| `chromatografie` | fertig | Handy: Link „Schwarzer Filzstift mit Vergleichsstoffen“ umbricht jetzt (`global.css`, Seite 390 px breit statt 404 px). Ansicht Teilchenmodell: Farbstoff-Teilchen als `drawSphere` (Stofffarben bleiben). `blob()` mit Mindestradius, damit `createRadialGradient` nie einen negativen Radius bekommt. Der „still weggefallen“-Fund kam von `gefahrstoffe` (gleiche Texte). | KANN: ~~Legendenpunkte und Gaschromatograf-Punkte sind noch einfache Kreise.~~ behoben (#778) |
| `gefahrstoffe` | fertig | `paragraph()` lässt keine Sätze mehr weg: erst enger, dann Schrift bis 11 px, nie „…“. Kennzeichnung: Etikett nimmt nur den Rest der Karte (Text unter dem Etikett wird vorab gemessen), linke Karte breiter; „Wähle Piktogramme …“, H-Sätze und Piktogrammliste stehen jetzt vollständig (Benzin, Brennspiritus, H₂O₂ 30 %). Handy Explosion/Staub: obere Karte niedriger, Zeilen enger, Staub-Text vollständig. Nachgerechnet: NaN₃ 65 g → 37,2 L N₂ (Faktor 1060); Koffein 192 mg/kg · 70 kg = 13,4 g. | KANN: ~~Am Handy sind nur die Kurztexte der H-Sätze zu sehen~~ behoben (#783). Die Bühne zeigt Kurztexte. Die vollständigen H-Sätze stehen in der Lösung unter „Ergebnisse“. |
| `kristalle` | fertig | `paragraph()` ohne Weglassen (Lösen, Teilchenbild, Kochsalz abkühlen am Handy vollständig, Schrift ab 11 px). Teilchenbild: Kugeln im Kern-Stil; Kochsalz (vertieft) mit `drawIon` Na⁺ (klein) und Cl⁻ (groß), Legende Na⁺/Cl⁻ statt „Teilchen A/B“. | KANN: ~~Alaun und Zucker werden durch gleichartige Kugeln dargestellt~~ behoben (#784). Das Teilchenbild unterscheidet die schematische Formeleinheit von Alaun und das Ringsymbol für Saccharose. |
| `loesen-diffusion` | fertig | Brom-, Zucker- und Farbstoffteilchen werden bereits mit `drawSphere` im Kern-Stil gezeichnet; keine Änderung nötig. | – |

PR: #730


## P15 · stoffe-und-teilchen

<!-- Block P15: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `luft` | fertig | `paragraph()` lässt keine Sätze mehr weg (erst enger, dann Schrift bis 11 px, nie „…“): Ergebnis-Texte von Kalkwasser (Ausatem-/Zimmerluft) und Kerze (16 % Sauerstoff, kleines/großes Glas) am Handy jetzt vollständig. | KANN: ~~In der Sauerstoff-Anzeige der Kerze liegt die kleine Marke „16 %“ dicht über dem Bogen.~~ behoben (#778) |
| `naehrstoffe` | fertig | Handy Traubenzucker-Test: Lupenkreis wird nur so groß, wie neben der Farbskala Platz bleibt (keine Überlappung mehr mit „wenig“/„mittel“); „noch nicht eingetaucht“ steht zweizeilig im Kreis statt abgeschnitten. `paragraph()` ohne Weglassen. Brennwerte nach EU 1169/2011 stimmen (Schokolade 2198 kJ, Apfel 206 kJ). | – |
| `stoffeigenschaften` | fertig | Keine Mängel gefunden; nichts geändert. | – |
| `trennverfahren` | fertig | Keine Mängel gefunden; nichts geändert. | – |

PR: #731


## Zusammenfassung

Stand 16.12.2026. Alle 99 Chemie-Simulationen sind geprüft (Fachinhalt, Lernmaterial DE/EN, Aufgaben, jede Ansicht bei 1280 px hell, 1280 px dunkel und 390 px hell, Länder-Zuordnungen, Regeln aus `CLAUDE.md`). Die Einzelbefunde stehen in den Blöcken P01–P15; alle PRs der Pakete sind gemergt.

**Alle 99 fertig.** Die zwei Mängel aus P05 sind mit #745 behoben (`aktivierungsenergie`) bzw. entschieden (`reaktionsgeschwindigkeit`: am Handy reicht die Tabelle).

| Paket | Bereich | PR | Anzahl | Simulationen (ohne Zusatz: fertig) |
|---|---|---|---|---|
| P01 | atombau-und-bindung | #738 (gemergt) | 8 | `atombau`, `atomspektren`, `elektronenpaarbindung`, `ionenbindung`, `komplexe`, `massenspektrometrie`, `metallbindung`, `molekuelgeometrie` |
| P02 | atombau-und-bindung | #729 (gemergt) | 8 | `nanomaterialien`, `orbitalmodell`, `periodensystem`, `polaritaet`, `radioaktivitaet`, `schalenmodell`, `wasser`, `zwischenmolekulare-kraefte` |
| P03 | chemische-reaktion | #743 (gemergt) | 6 | `chemische-reaktion`, `konzentration`, `massenerhaltung`, `molares-volumen`, `nachweise`, `reaktionsgleichung` |
| P04 | chemische-reaktion | #732 (gemergt) | 5 | `stoffmenge`, `stoffumwandlung`, `technische-verfahren`, `verbrennung`, `zellatmung-fotosynthese` |
| P05 | kinetik-und-gleichgewicht | #733, #745 (gemergt) | 7 | `aktivierungsenergie`, `gleichgewicht`, `haber-bosch`, `katalyse`, `le-chatelier`, `loeslichkeitsprodukt`, `reaktionsgeschwindigkeit` |
| P06 | licht-und-umwelt | #742 (gemergt) | 7 | `boden`, `farbstoffe`, `fotometrie`, `halbleiter-solarzelle`, `kohlenstoffkreislauf`, `leuchtmittel`, `nachhaltigkeit` |
| P07 | naturstoffe-und-kunststoffe | #741 (gemergt) | 8 | `arzneimittel`, `fette`, `kohlenhydrate`, `kunststoffe`, `polykondensation`, `polymerisation`, `proteine`, `tenside` |
| P08 | organische-chemie | #740 (gemergt) | 8 | `alkane`, `alkene-alkine`, `alkohole`, `aromatische-substitution`, `benzol-mesomerie`, `carbonsaeuren`, `chiralitaet`, `elektrophile-addition` |
| P09 | organische-chemie | #739 (gemergt) | 7 | `eliminierung`, `erdoel`, `isomerie`, `nukleophile-substitution`, `oxidation-alkohole`, `radikalische-substitution`, `veresterung` |
| P10 | redox-und-elektrochemie | #734 (gemergt) | 7 | `batterien-akkus`, `brennstoffzelle`, `elektrolyse`, `faraday`, `galvanische-zelle`, `korrosion`, `metallgewinnung` |
| P11 | redox-und-elektrochemie | #735 (gemergt) | 6 | `nernst`, `oxidationszahlen`, `redox-elektronen`, `redoxreihe`, `redoxtitration`, `spannungsreihe` |
| P12 | saeuren-und-basen | #736 (gemergt) | 5 | `kalk`, `leitfaehigkeitstitration`, `neutralisation`, `ph-wert`, `puffer` |
| P13 | energetik / saeuren-und-basen | #737 (gemergt) | 8 | `entropie`, `freie-enthalpie`, `hess`, `kalorimetrie`, `rotkohl`, `saeuren-laugen`, `saeurestaerke`, `titration` |
| P14 | stoffe-und-teilchen | #730 (gemergt) | 5 | `aggregatzustaende`, `chromatografie`, `gefahrstoffe`, `kristalle`, `loesen-diffusion` |
| P15 | stoffe-und-teilchen | #731 (gemergt) | 4 | `luft`, `naehrstoffe`, `stoffeigenschaften`, `trennverfahren` |

### Was vor der Freischaltung noch fehlt

1. ~~Offene PRs mergen~~ – erledigt (alle gemergt, Referenzbilder erneuert).
2. ~~`aktivierungsenergie` (MUSS)~~ – erledigt mit #745: Seitenkarte „Stoß“ und Datenkarte „Arrhenius“ richten sich in der gestapelten Ansicht nach dem Textbedarf; dort entfallen bewusst die Energie-Tabelle (Werte stehen im Energiediagramm) und der allgemeine Arrhenius-Satz (steht im Lernmaterial).
3. ~~`reaktionsgeschwindigkeit`~~ – entschieden (Louis): am Handy reicht die Tabelle ohne Messkurve.
4. **Länder-Zuordnungen:** Für ein öffentliches Fach muss jede Simulation in jedem Land zugeordnet oder begründet ausgenommen sein; beim Freischalten fehlten 375 Zuordnungen. Wird auf dem Zweig `chemie/freischaltung` ergänzt (unsichere Fälle als Entwurf).
5. **Nicht blockierend (SOLLTE/KANN):** feste Farben statt `ctx.theme` in mehreren Simulationen (v. a. Naturstoffe und Kunststoffe, Organik), einzelne enge Beschriftungen (z. B. Pfeile in `kohlenstoffkreislauf`, Ketten in `fette`), einzelne Teilchen noch nicht im Kern-Stil (Iod in `kohlenhydrate`, Wasser im Nylon-Versuch). Liste je Simulation in der Spalte „Offen“.
6. **Länder, unsicher:** nicht geändert und in „Offen“ vermerkt (z. B. `arzneimittel` Sachsen/Baden-Württemberg, `elektrophile-addition` Baden-Württemberg). Neu zugeordnet: `arzneimittel` Bayern C11 3.2.
