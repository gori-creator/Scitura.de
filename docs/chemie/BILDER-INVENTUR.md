# Chemie: Bilderinventur

Bestandsaufnahme aller Chemie-Simulationen (`src/simulations/chemie/`, alphabetisch): Welche echten Gegenstände sind gezeichnet, wofür gibt es schon ein Foto, und was sollte ersetzt oder ergänzt werden? Auftrag: `docs/agenten/AUFTRAG-CHEMIE-BILDER-INVENTUR.md`. Die neuen Fotos stehen gesammelt in `docs/BILDER-WUNSCHLISTE.md`, Runde 19.

**Runde 20 (14.12.2026):** zweite Bildersuche. Je Simulation mit neuen Stellen steht unter dem Abschnitt ein Unterabschnitt „Runde 20“ (gleiche Spalten, letzte Spalte „Datei (Runde 20)“); die Bestellung steht in `docs/BILDER-WUNSCHLISTE.md`, Runde 20. `nanomaterialien` war bisher nicht inventarisiert und ist jetzt vollständig erfasst. Simulationen ohne neue Stellen sind unverändert. Darstellungsfehler und fachliche Nebenfunde: letzter Abschnitt „Nebenfunde der Bildersuche Runde 20“.

**Runde 21 (15.12.2026):** genaue Bildprüfung der neuen Simulationen `radioaktivitaet`, `nachhaltigkeit`, `boden`, `arzneimittel`, `halbleiter-solarzelle` und `leuchtmittel` (Nr. 93–98 der Planung, Stand der offenen PRs). Je Simulation ein eigener Abschnitt mit Unterabschnitt „Runde 21“: vollständige Liste aller Bildstellen mit Fläche in CSS-Pixeln (1360 / 390 px Breite), Ersatzgrafik und Befund; Spalte „Datei (Runde 21)“. Die Bestellung steht in `docs/BILDER-WUNSCHLISTE.md`, Runde 21. Ein Übersichtsbild gibt es für diese sechs nicht.

**So entstanden die Übersichtsbilder:** Jede Simulation wurde bei 1100 px Breite im hellen Design aufgenommen, und zwar in jeder Ansicht, mit jeder sichtbaren Auswahl und mit jedem Beispiel. Gleiche Bilder fallen weg, ebenso fast gleiche. Höchstens 24 möglichst verschiedene Aufnahmen bilden ein Raster, mit dem Namen der Ansicht klein darunter.
- **Rote Rahmen mit Nummer:** ein Kandidat, die Nummer steht in der Tabelle.
- **Grüne Rahmen:** Fotos, die schon eingebaut sind. Gefunden wurden sie durch den Vergleich derselben Aufnahme mit und ohne Bilder; ist ein Hintergrundfoto eingebaut, umfasst der grüne Rahmen die ganze Szene.

**Spalten:**
- „Bisher“: gezeichnet oder Foto (mit Bildschlüssel).
- „Vorschlag“:
  - **ersetzen:** Foto statt Zeichnung.
  - **ergänzen:** kleines Foto dazu.
  - **gezeichnet lassen**, jeweils mit Grund.
- „Datei (Runde 19)“: eine neue Datei, „Kopie aus `<pfad>`“ (das Foto gibt es schon, kein neuer Prompt) oder „Runde 16 Nr. … mitbenutzen“ (schon bestellt, noch nicht geliefert).

**Gezeichnet bleiben** wie bisher:
- Formeln, Diagramme, Teilchen- und Modellbilder
- Flammen, Anzeigen und Zahlen
- Glasgeräte, deren Füllung, Farbe oder Inhalt berechnet wird

Ansichten ohne Kandidaten stehen mit „nichts zu ersetzen“ in der Tabelle.

**Fehlende Dateien:** In „Fotos bisher“ zählen nur Bilder, deren Datei vorhanden ist. Bildschlüssel, die in `index.ts` stehen, deren Datei aber fehlt, sind als „angelegt, Datei fehlt“ vermerkt.

## Simulationen

### Teilchenmodell und Aggregatzustände (aggregatzustaende)

Übersichtsbild: `docs/chemie/inventur/aggregatzustaende.webp` · Fotos bisher: 0

Nur Teilchenbilder, Thermometerskalen und Diagramme – alles bleibt gezeichnet.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Stoff erwärmen | – | – | nichts zu ersetzen | – |
| – | Stoffe vergleichen | – | – | nichts zu ersetzen | – |
| – | Übergänge | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

Info-Karte hat unten freie Fläche (Bogen 00); Übergänge-Karte ebenso (Bogen 03). **Bedingung:** Das Stofffoto zeigt die Alltagsform bei 20 °C und steht bei der Zeile „Bei Raumtemperatur (20 °C): …“ mit Unterschrift „im Alltag (20 °C)“ – sonst widerspricht es dem eingestellten Zustand (z. B. Wasser bei −20 °C).

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Stoff, Wasser (Bogen 00, Nr. 000) | Glas Wasser | nur Text | ergänzen | Kopie `naehrstoffe/wasser.webp` |
| 2 | Stoff, Ethanol (Nr. 001) | Flasche Ethanol | nur Text | ergänzen | `ethanol.webp` |
| 3 | Stoff, Sauerstoff, Stickstoff (Nr. 002) | kleine Gasflasche | nur Text | ergänzen | Kopie `atombau/gasflasche-klein.webp` |
| 4 | Stoff, Kohlenstoffdioxid (Nr. 004) | Trockeneis (Text nennt es) | nur Text | ergänzen, neben dem Satz „Festes CO₂ heißt Trockeneis“ | `trockeneis.webp` |
| 5 | Stoff, Butan (Bogen 01, Nr. 005) | Gasfeuerzeug (Text: „Im Feuerzeug ist Butan unter Druck flüssig“) | nur Text | ergänzen, neben dieser Notiz | `feuerzeug.webp` |
| 6 | Stoff, Brom, Iod (Nr. 006, 008) | Ampullen | nur Text | ergänzen | Kopie `periodensystem/ampulle-brom.webp`, `ampulle-iod.webp` |
| 7 | Stoff, Quecksilber (Nr. 007) | Quecksilbertropfen in Schale | nur Text | ergänzen | `quecksilber.webp` |
| 8 | Stoff, Schwefel, Kochsalz, Eisen, Gold (Bogen 02) | Stoffproben | nur Text | ergänzen | Kopie `stoffeigenschaften/probe-schwefel.webp`, `probe-kochsalz.webp`, `probe-eisen.webp`, `probe-gold.webp` |
| 9 | Übergänge: Schmelzen, Verdampfen (Bogen 03, Nr. 027, 029) | Eiswürfel, Kochtopf | nur Text | ergänzen, Beispielfoto zum Beispielsatz | Kopie `stoffumwandlung/eiswuerfel.webp`, `stoffumwandlung/kochtopf.webp` |
| 10 | Übergänge: Kondensieren, Erstarren (Bogen 03 Nr. 028, Bogen 04 Nr. 030) | beschlagenes Fenster, Kerze | nur Text | ergänzen | Kopie `stoffumwandlung/fenster-beschlagen.webp`, `verbrennung/kerze.webp` (Kerze ohne Flamme, passt zu „Wachs wird fest“) |
| 11 | Übergänge: Sublimieren, Resublimieren (Bogen 04, Nr. 031, 032) | Trockeneis, Raureif | nur Text | ergänzen | `trockeneis.webp`, `raureif.webp` |

### Stoßtheorie und Aktivierungsenergie (aktivierungsenergie)

Übersichtsbild: `docs/chemie/inventur/aktivierungsenergie.webp` · Fotos bisher: 1 (`burner`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Zünden: Energie zuführen | Bunsenbrenner | Foto (`burner`) | bleibt | – |
| 1 | Zünden: Energie zuführen | Stativ mit Klemme (Eisen/Schwefel, Kupfersulfat) | gezeichnet | ersetzen – echtes Stativ wie in den Titrationen | Kopie aus `src/assets/sims/eliminierung/stativ.webp` |
| 2 | Zünden: Energie zuführen / Knallgasprobe | Kerze unter dem Reagenzglas | gezeichnet | ersetzen – Kerzenfoto gibt es schon | Kopie aus `src/assets/sims/verbrennung/kerze.webp` |
| – | Zünden: Energie zuführen | Reagenzglas mit Inhalt | gezeichnet | gezeichnet lassen – Inhalt und Farbe werden berechnet | – |
| – | Stoß: Energie und Ausrichtung | – | – | nichts zu ersetzen | – |
| – | Energieverteilung und Temperatur | – | – | nichts zu ersetzen | – |
| – | Arrhenius: E_A aus Messwerten | – | – | nichts zu ersetzen | – |
| – | Üben: 12 Aufgaben | – | – | nichts zu ersetzen | – |

### Alkane und homologe Reihe (alkane)

Übersichtsbild: `docs/chemie/inventur/alkane.webp` · Fotos bisher: 0

Nur Formeln, Modelle und Diagramme – alles bleibt gezeichnet.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Homologe Reihe | – | – | nichts zu ersetzen | – |
| – | Isomere benennen | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Homologe Reihe, Propan (Bogen 00, Nr. 000) | Propangasflasche | nur Formel | ergänzen, freie Fläche rechts oben, wechselt mit der Kettenlänge | Kopie `erdoel/propangasflasche.webp` |
| 2 | Homologe Reihe, Butan (Nr. 003) | Gasfeuerzeug | nur Formel | ergänzen | `feuerzeug.webp` |
| 3 | Homologe Reihe, Octan (Bogen 01, Nr. 010) | Zapfpistole (Benzin) | nur Formel | ergänzen | Kopie `erdoel/zapfpistole.webp` |

### Alkene und Alkine (alkene-alkine)

Übersichtsbild: `docs/chemie/inventur/alkene-alkine.webp` · Fotos bisher: 0

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Alkan, Alken, Alkin | Reagenzglas mit Bromwasser | gezeichnet | gezeichnet lassen – Farbe (braun/entfärbt) wird berechnet | – |
| – | Isomere und cis/trans | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Alkohole (alkohole)

Übersichtsbild: `docs/chemie/inventur/alkohole.webp` · Fotos bisher: 0

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Homologe Reihe | Reagenzgläser „+ Wasser“ / „+ Heptan“ | gezeichnet | gezeichnet lassen – Mischen oder zwei Schichten wird berechnet | – |
| – | Isomere und mehrwertige Alkohole | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Homologe Reihe, Ethanol (Bogen 00, Nr. 000) | Flasche Ethanol | nur Formel | ergänzen, freie Fläche rechts neben der Formel | `ethanol.webp` |

### Elektrophile aromatische Substitution (aromatische-substitution)

Übersichtsbild: `docs/chemie/inventur/aromatische-substitution.webp` · Fotos bisher: 3 (`abzug`, `tropfflasche`, `lampe`) · angelegt, Datei fehlt: `staender`

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch: Toluol und Phenol mit Brom | Abzug (Hintergrund), Strahler, Tropfflasche | Foto (`abzug`, `lampe`, `tropfflasche`) | bleibt | – |
| 1 | Versuch: Toluol und Phenol mit Brom | Reagenzglasständer aus Holz | gezeichnet (Schlüssel `staender` angelegt, Datei fehlt) | ersetzen – passendes Holzständer-Foto liegt schon vor | Kopie aus `src/assets/sims/korrosion/staender.webp` → `staender.webp` |
| – | Versuch: Toluol und Phenol mit Brom | Reagenzgläser, Indikatorpapier | gezeichnet | gezeichnet lassen – Füllung und Färbung werden berechnet | – |
| – | Mechanismus (SE-Ar) | – | – | nichts zu ersetzen | – |
| – | Energie: Substitution statt Addition | – | – | nichts zu ersetzen | – |
| – | Zweitsubstitution (erhöhtes Niveau) | – | – | nichts zu ersetzen | – |
| – | Üben: 14 Aufgaben | – | – | nichts zu ersetzen | – |

### Arzneimittel (arzneimittel)

Neu (Nr. 96 der Planung, PR #718). Übersichtsbild: – · Fotos bisher: 1 (`tablette` = Kopie `wachstumsmodelle/tablette.webp`, **nur 81 × 73**); angelegt, Datei fehlt: `weidenrinde` (`weidenrinde.webp`), `kristalle` (`ass-kristalle.webp`).

#### Runde 21

**Stand: eingebaut (PR #725)** – Nr. 4 `tablette.webp` (ersetzt die Kopie, gleicher Schlüssel), Nr. 14 `weidenrinde.webp`, Nr. 15 `ass-kristalle.webp`.

Steckbrief und `index.ts` (3 Schlüssel) stimmen überein; alle drei werden gezeichnet. `docs/BILDER.md` (PR) nennt für `ass-kristalle.webp` zusätzlich „Versuch mit dem Becherglas“ – dort wird kein Foto gezeichnet (nur `drawTimeline`, `scene-synthese.ts` Z. 51); und „Kachel Tablette“ für `tablette.webp` – eine solche Kachel gibt es nicht (Stellen: alte Tablette und Zeitachse).

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Fläche | Vorschlag | Datei (Runde 21) |
|---|---|---|---|---|---|---|
| 1 | Vom Weidenbaum zur Tablette, Zeitleiste | Weidenrinde | gezeichnet (drei gebogene Rindenstreifen, ordentlich) | 72 × 72 / 44 × 44 | ersetzen | Runde 21 Nr. 14 `weidenrinde.webp` |
| 2 | Zeitleiste | Salicylsäure | Strukturformel | 72 × 72 / 44 × 44 | gezeichnet lassen (weißes Pulver sähe aus wie ASS; die Formel ist der Unterschied) | – |
| 3 | Zeitleiste | ASS-Kristalle | gezeichnet (weißes Kristallhäufchen auf Schale) | 72 × 72 / 44 × 44 | ersetzen | Runde 21 Nr. 15 `ass-kristalle.webp` |
| 4 | Weidenrinde, Karte | Weidenrinde groß | gezeichnet (wie Nr. 1, groß) | ca. 300 × 280 / 330 × 170 | ersetzen (gleiches Bild) | Runde 21 Nr. 14 |
| 5 | ASS, Versuch | Becherglas mit Wasserbad, Reagenzgläser mit Eisen(III)-chlorid | gezeichnet | – | gezeichnet lassen (Farbe berechnet) | – |
| 6 | ASS, Probe „alte Tablette“ | Tablette, Essiggeruch | Foto `tablette` (81 × 73), Geruchslinien gezeichnet | 96 × 53 (Bild 58 × 53) / ca. 90 × 50 | **Bild zu klein** (bei doppelter Pixeldichte ≈ 1,4-fach hochgerechnet, weich) → ersetzen | Runde 21 Nr. 4 `tablette.webp` (384 × 256) |
| 7 | Dosis und Zeit, Zeitachse | Tablettenmarken | Foto `tablette` | 20 × 14 | bleibt (neue Datei gleicher Schlüssel) | Runde 21 Nr. 4 |
| 8 | Wirkort, Enzym | Enzym, Arachidonsäure, Prostaglandin | gezeichnet | – | gezeichnet lassen (Modell) | – |
| 9 | Wirkort, Aufnahme | Magen, Dünndarm, Blut (Kacheln), Teilchen an der Membran | gezeichnet | – | gezeichnet lassen (Organe: keine Körperfotos) | – |
| 10 | Wirkort, Weg zum Medikament | Zeitbalken der Phasen | gezeichnet | – | gezeichnet lassen | – |
| 11 | Dosis und Zeit | Kurven, Fenster, Kennwerte | gezeichnet | – | gezeichnet lassen | – |
| 12 | Üben | – | – | – | nichts zu ersetzen | – |

Befunde:
- `weidenrinde.webp` und `ass-kristalle.webp` standen mit Prompt im Steckbrief und in `docs/BILDER.md`, aber in keiner Wunschliste; jetzt Runde 21 Nr. 14 und 15 (Prompts unverändert übernommen, „square format“ ergänzt).
- Ersatzgrafiken sind ordentlich (Rinde, Kristalle, Tablette).
- Titelbild: Runde 17 Nr. 51 war Platzhalter, jetzt fertiges Motiv nach dem Steckbrief; eingebaut (PR #726).

### Atombau: Kern und Hülle (atombau)

Übersichtsbild: `docs/chemie/inventur/atombau.webp` · Fotos bisher: 9 (`stadium`, `pin`, `foil`, `water`, `bone`, `salt`, `copper`, `ore`, `bromine`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Isotope | Kochsalz, schweres Wasser, Knochenfund, Kupferdraht, Brom-Ampulle, Uranerz | Foto (`salt`, `water`, `bone`, `copper`, `bromine`, `ore`) | bleibt | – |
| 1 | Isotope / Lithium (Li) | Element-Kärtchen statt Foto → Lithiumstücke unter Paraffinöl in einem Glas | gezeichnet (Kärtchen) | ergänzen – andere Elemente haben ein Alltags-/Stoff-Foto, hier fehlt es | `lithium.webp` |
| 2 | Isotope / Stickstoff (N) | Element-Kärtchen statt Foto → kleine Gasflasche (Stickstoff), ohne Aufschrift | gezeichnet (Kärtchen) | ergänzen – andere Elemente haben ein Alltags-/Stoff-Foto, hier fehlt es; gleiche kleine Gasflasche wie in `kalk` | `gasflasche-klein.webp` |
| 3 | Isotope / Sauerstoff (O) | Element-Kärtchen statt Foto → kleine Gasflasche (Sauerstoff), ohne Aufschrift | gezeichnet (Kärtchen) | ergänzen – andere Elemente haben ein Alltags-/Stoff-Foto, hier fehlt es; gleiche kleine Gasflasche wie in `kalk` | `gasflasche-klein.webp` |
| 4 | Isotope / Neon (Ne) | Element-Kärtchen statt Foto → leuchtende Neonröhre (rot-orange), ohne Schriftzug | gezeichnet (Kärtchen) | ergänzen – andere Elemente haben ein Alltags-/Stoff-Foto; die Neonröhre gibt es schon | Kopie aus `src/assets/sims/schalenmodell/neonroehre.webp` |
| 5 | Isotope / Magnesium (Mg) | Element-Kärtchen statt Foto → aufgerolltes Magnesiumband | gezeichnet (Kärtchen) | ergänzen – andere Elemente haben ein Alltags-/Stoff-Foto; das Magnesiumband gibt es schon | Kopie aus `src/assets/sims/hess/magnesium.webp` |
| 6 | Isotope / Eisen (Fe) | Element-Kärtchen statt Foto → Eisennagel | gezeichnet (Kärtchen) | ergänzen – andere Elemente haben ein Alltags-/Stoff-Foto; der Eisennagel gibt es schon | Kopie aus `src/assets/sims/korrosion/eisennagel.webp` |
| 7 | Isotope / Bor (B) | Element-Kärtchen statt Foto → Borax-Kristalle (Natriumborat) auf Uhrglas | gezeichnet (Kärtchen) | ergänzen – andere Elemente haben ein Alltags-/Stoff-Foto, hier fehlt es | `borax.webp` |
| – | Größen | Stadion, Stecknadel | Foto (`stadium`, `pin`) | bleibt | – |
| – | Streuversuch | Bleiblock, Leuchtschirm; Folie mit Foto-Textur (`foil`) | gezeichnet / Foto | gezeichnet lassen – Modellskizze mit berechneten Bahnen | – |
| – | Atom bauen | – | – | nichts zu ersetzen | – |
| – | Übung | – | – | nichts zu ersetzen | – |

### Emissionsspektren und Energiestufen (atomspektren)

Übersichtsbild: `docs/chemie/inventur/atomspektren.webp` · Fotos bisher: 0

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| 1 | Flammenfärbung | Bunsenbrenner (Brennerkörper) | gezeichnet | ersetzen – Brennerfoto (Flamme aus) gibt es schon; die farbige Flamme bleibt gezeichnet darüber | Kopie aus `src/assets/sims/aktivierungsenergie/brenner.webp` |
| – | Flammenfärbung | Flamme, Magnesiastäbchen, Cobaltglas, Spektroskop-Streifen | gezeichnet | gezeichnet lassen – Flammenfarbe und Linien werden berechnet | – |
| – | Wasserstoff | – | – | nichts zu ersetzen | – |
| – | Energiestufen | – | – | nichts zu ersetzen | – |
| – | Spektralanalyse | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Spektralanalyse: Sonnenlicht (Bogen 04, Nr. 021) | Sonne | nur Aufgabentext | ergänzen | Kopie `em-spektrum/sonne.webp` |
| 2 | Spektralanalyse: Mineralwasser 1860 (Bogen 03, Nr. 019) | Flasche Mineralwasser | nur Aufgabentext | ergänzen – **Kopie statt neuem Foto** | Kopie `rotkohl/sprudelwasser.webp` (384 × 640, ohne Etikett) |

### Batterien und Akkus (batterien-akkus)

Übersichtsbild: `docs/chemie/inventur/batterien-akkus.webp` · Fotos bisher: 13 (`bench`, `aa`, `ninemh`, `lead`, `liion`, `phone`, `charger`, `hydrometer`, `flashlight`, `remote`, `ecar`, `hearing`, `collect`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Aufbau | Labortisch, Ladegerät, Säureheber | Foto (`bench`, `charger`, `hydrometer`) | bleibt | – |
| 1 | Aufbau | Glühlampe mit Fassung | gezeichnet | ersetzen – Glühlampenfoto gibt es schon; das Leuchten bleibt gezeichnet darüber | Kopie aus `src/assets/sims/galvanische-zelle/gluehlampe.webp` |
| 2 | Entladen | zwei Messgeräte (U, I) | gezeichnet | ersetzen – Messgerätefoto mit leerer Anzeige gibt es schon; Zahlen bleiben gezeichnet | Kopie aus `src/assets/sims/elektrolyse/messgeraet.webp` |
| – | Aufbau | Zellen im Schnitt (Elektroden, Elektrolyt) | gezeichnet | gezeichnet lassen – Modellschnitt mit Teilchen | – |
| – | Schaltung | Zellen in Reihe/parallel: Mignon, NiMH, 18650 als Foto; Bleizellen als Kästchen | Foto (`aa`, `ninemh`, `liion`) / gezeichnet | bleibt; Bleizellen gezeichnet lassen – eine einzelne 2-V-Bleizelle gibt es so nicht zu kaufen | – |
| – | Vergleich | Smartphone-Akku, Taschenlampe, Autobatterie, E-Auto, Fernbedienung, Hörgerät … | Foto (`phone`, `flashlight`, `lead`, `ecar`, …) | bleibt | – |
| – | Laden | – | – | nichts zu ersetzen | – |
| – | Kapazität | – | – | nichts zu ersetzen | – |

#### Runde 20

Priorität: niedrig.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Kapazität, Zink / Blei / Lithium / LiC₆ (Bogen 04, Nr. 049, 053) | Zinkblech, Bleiblech, Lithium unter Öl, Graphit | Balken, Rechnung | ergänzen, kleines Stoffbild über der Teilreaktion | Kopie `galvanische-zelle/blech-zink.webp`, `galvanische-zelle/blech-blei.webp`, `atombau/lithium.webp`, `nanomaterialien/graphit.webp` |
| 2 | Kapazität, MnO₂ (Bogen 04) | Braunstein | Balken | ergänzen | `braunstein.webp` |

### Benzol und Mesomerie (benzol-mesomerie)

Übersichtsbild: `docs/chemie/inventur/benzol-mesomerie.webp` · Fotos bisher: 2 (`abzug`, `tropfflasche`) · angelegt, Datei fehlt: `staender`

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch: Bromwasser | Abzug (Hintergrund), Tropfflasche | Foto (`abzug`, `tropfflasche`) | bleibt | – |
| 1 | Versuch: Bromwasser | Reagenzglasständer aus Holz | gezeichnet (Schlüssel `staender` angelegt, Datei fehlt) | ersetzen – passendes Holzständer-Foto liegt schon vor | Kopie aus `src/assets/sims/korrosion/staender.webp` → `staender.webp` |
| – | Versuch: Bromwasser | Reagenzgläser, Indikatorpapier | gezeichnet | gezeichnet lassen – Phasen und Färbung werden berechnet | – |
| – | Kekulé: Benzolring und Isomere | – | – | nichts zu ersetzen | – |
| – | Mesomere Grenzformeln | – | – | nichts zu ersetzen | – |
| – | Mesomerieenergie | – | – | nichts zu ersetzen | – |
| – | Orbitale und Hückel-Regel (erhöhtes Niveau) | – | – | nichts zu ersetzen | – |
| – | Üben: 14 Aufgaben | – | – | nichts zu ersetzen | – |

### Boden und Dünger (boden)

Neu (Nr. 95 der Planung, PR #697). Übersichtsbild: – · Fotos bisher: 2 (`profil` = Kopie `kohlenstoffkreislauf/kreislauf-boden.webp` 480 × 320 deckend, `phmeter` = Kopie `ph-wert/ph-meter.webp` 605 × 382); angelegt, Datei fehlt: `sand`, `lehm`, `ton`, `waldboden`, `kalksack`, `duenger`, `weizen` (Runde 20 Nr. 73–79).

#### Runde 21

Steckbrief, `index.ts` (9 Schlüssel) und `docs/BILDER.md` nennen dieselben Bilder; alle werden gezeichnet.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Fläche | Vorschlag | Datei (Runde 21) |
|---|---|---|---|---|---|---|
| 1 | Boden-pH, Kacheln | Sand-, Lehm-, Ton-, Waldboden | gezeichnete Häufchen (ordentlich) | Bild ca. 50 × 50 / 28 × 22 | ersetzen | Runde 20 Nr. 73–76 |
| 2 | Boden-pH, Messung | pH-Meter (Ziffern gezeichnet) | Foto `phmeter` | 150 × 95 / ca. 83 × 52 | bleibt; Ziffern sitzen im Anzeigefeld (hell und dunkel geprüft) | – |
| 3 | Boden-pH, Messung | Becherglas mit Bodenprobe, Elektrode | gezeichnet | – | gezeichnet lassen (Füllung, Eintauchen) | – |
| 4 | Boden-pH, Kalk | Kalkdünger vor dem Balken | ohne Foto **nichts** (kein Ersatz, Balken rückt nach links) | fest 26 × 26 | ersetzen; Fläche im Code auf ca. 40 × 40 vergrößern (`scene-ph.ts` Z. 319) | Runde 20 Nr. 77 |
| 5 | Boden-pH | pH-Skala mit Zielband, Kalk-Balken, Verfügbarkeitskurven | gezeichnet | – | gezeichnet lassen | – |
| 6 | Ionenaustausch | Tonteilchen, Ionen, Sickerwasser | gezeichnet | – | gezeichnet lassen (Modell) | – |
| 7 | Ionenaustausch, Seitenkarte | Bodenprofil | Foto `profil` als Streifen (mittig beschnitten, nur ab 56 px Höhe), ohne Foto nichts | ca. 285 × 92 / 330 × 92 | bleibt; bei 390 px und doppelter Pixeldichte leicht weich (480 px Breite) | – |
| 8 | Ionenaustausch, Aktionen | Saurer Regen, Kalken, Kaliumdünger, Ammoniumnitrat, Pflanzenwurzel | Schaltflächen (HTML) | – | nichts; optional (niedrig) in der Seitenkarte bei „Kalken“ bzw. Dünger die Bilder Nr. 77/78 zeigen | – |
| 9 | Düngung, Minimumtonne | Weizenähren (Höhe nach Ertrag) | gezeichnet (ordentlich) | ca. 50 × 380 | ersetzen | Runde 20 Nr. 79 |
| 10 | Düngung, Nitrat-Karte | Düngerkörner oben rechts | ohne Foto nichts | fest 30 × 30 | ergänzen | Runde 20 Nr. 78 |
| 11 | Düngung | Tonne, Ertragskurve, Nitrat-Balken | gezeichnet | – | gezeichnet lassen | – |
| 12 | Üben | – | – | – | nichts zu ersetzen | – |

Befunde:
- `docs/BILDER.md` (PR) sagt „Jede Stelle hat eine gezeichnete Ersatzgrafik“; für `profil`, `kalksack` und `duenger` stimmt das nicht (ohne Foto wird nichts gezeichnet). Das ist vertretbar (reine Zierde), der Satz sollte es aber sagen.
- Titelbild-Hinweis in Steckbrief und `docs/BILDER.md` („Tonteilchen mit Ionen über einem Bodenprofil“) weicht von Runde 17 Nr. 47 ab (Bodenprofil, Spaten, pH-Meter) – Runde 17 passt; Hinweis angeglichen (PR #722), Titelbild eingebaut.

### Brennstoffzelle (brennstoffzelle)

Übersichtsbild: `docs/chemie/inventur/brennstoffzelle.webp` · Fotos bisher: 11 (`bench`, `kit`, `solar`, `fan`, `stack`, `tank`, `car`, `bus`, `home`, `backup`, `plant`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Aufbau | Ventilator | Foto (`fan`) | bleibt | – |
| – | Aufbau | Zelle im Schnitt mit Teilchen | gezeichnet | gezeichnet lassen – Modellschnitt | – |
| – | Energie | Kraftwerk | Foto (`plant`) | bleibt | – |
| – | Stapel | Auto, Bus, Schulversuch, Notstrom, Hausheizung, Stapel, Tank | Foto (`car`, `bus`, `kit`, `backup`, `home`, `stack`, `tank`) | bleibt | – |
| – | Kreislauf | Solarmodul, Elektrolyseur/Brennstoffzelle, Ventilator | Foto (`solar`, `kit`, `fan`) | bleibt | – |
| – | Kreislauf | Gasspeicher H₂/O₂, Sonne | gezeichnet | gezeichnet lassen – Füllstand wird berechnet | – |
| – | Kennlinie | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Aufbau, Verbraucher Lampe (Bogen 02, Nr. 030) | Glühlampe | gezeichnet (Motorfall ist schon Foto) | ersetzen, Leuchten bleibt gezeichnet darüber | Kopie `batterien-akkus/gluehlampe.webp` |

### Carbonsäuren (carbonsaeuren)

Übersichtsbild: `docs/chemie/inventur/carbonsaeuren.webp` · Fotos bisher: 0

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| 1 | Homologe Reihe | Alltagsbezug zum Steckbrief: Flasche Speiseessig (Ethansäure) | nur Text („Speiseessig“) | ergänzen – freie Fläche oben rechts; Essigfoto gibt es schon | Kopie aus `src/assets/sims/rotkohl/essig.webp` |
| – | Homologe Reihe | Reagenzglas „+ Wasser“ | gezeichnet | gezeichnet lassen – Mischbarkeit wird berechnet | – |
| – | Säurestärke | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Homologe Reihe, Methansäure (Bogen 00, Nr. 000) | Ameise | nur Text | ergänzen, gleicher Fotoplatz wie das Essigfoto | Kopie `umfang-flaeche/ameise.webp` (256 × 221) |
| 2 | Homologe Reihe, Propansäure / Butansäure | Brot, Butter | nur Text | ergänzen | Kopie `naehrstoffe/brot.webp`, `naehrstoffe/butter.webp` |
| 3 | Homologe Reihe, Hexan- und Octansäure | Kokosfett | nur Text | ergänzen | `kokosfett.webp` |

### Merkmale der chemischen Reaktion (chemische-reaktion)

Übersichtsbild: `docs/chemie/inventur/chemische-reaktion.webp` · Fotos bisher: 1 (`bench`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch | Labortisch/Fliesenwand (Hintergrund) | Foto (`bench`) | bleibt | – |
| 1 | Versuch | Gasbrenner (Brennerkörper) | gezeichnet | ersetzen – Brennerfoto (Flamme aus) gibt es schon; Flamme bleibt gezeichnet | Kopie aus `src/assets/sims/aktivierungsenergie/brenner.webp` |
| 2 | Versuch | Reagenzglashalter aus Holz | gezeichnet | ersetzen – einfacher Gegenstand, als Foto deutlich echter | `reagenzglashalter.webp` |
| 3 | Versuch / Magnesium verbrennen | Tiegelzange | gezeichnet (nur Umriss) | ersetzen – Tiegelzange ist als Strich kaum zu erkennen | `tiegelzange.webp` |
| – | Versuch | Reagenzglas mit Inhalt, Flamme, Temperaturanzeige | gezeichnet | gezeichnet lassen – Inhalt, Flamme und Zahl werden berechnet | – |
| 4 | Reaktion oder nicht? | Kärtchen-Bild „Eine Kerze brennt“ | gezeichnet (Symbol) | ersetzen – Kerzenfoto gibt es schon | Kopie aus `src/assets/sims/verbrennung/kerze.webp` |
| 5 | Reaktion oder nicht? | Kärtchen-Bild „Eis schmilzt“ | gezeichnet (Symbol) | ersetzen – Eiswürfel-Foto gibt es schon | Runde 16 Nr. 199 mitbenutzen (`stoffumwandlung/eiswuerfel.webp`); bis dahin Kopie aus `src/assets/sims/dichte-auftrieb/wuerfel-eis.webp` |
| 6 | Reaktion oder nicht? | Kärtchen-Bild „Zucker löst sich im Tee“ | gezeichnet (Symbol) | ersetzen – Teebecher-Foto gibt es schon | Kopie aus `src/assets/sims/waermetransport/teebecher.webp` |
| 7 | Reaktion oder nicht? | Kärtchen-Bild „Ein Eisennagel rostet“ | gezeichnet (Symbol) | ersetzen – Nagelfoto gibt es schon | Kopie aus `src/assets/sims/korrosion/eisennagel.webp` |
| 8 | Reaktion oder nicht? | Kärtchen-Bild „Brot wird im Toaster braun“ | gezeichnet (Symbol) | ersetzen – Toasterfoto gibt es schon | Kopie aus `src/assets/sims/stromwirkungen/toaster.webp` |
| 9 | Reaktion oder nicht? | Kärtchen-Bild „Wasser verdampft“ | gezeichnet (Symbol) | ersetzen – Alltagsgegenstand, Dampf bleibt gezeichnet | `kochtopf.webp` |
| 10 | Reaktion oder nicht? | Kärtchen-Bild „Ein Ei wird hart gekocht“ | gezeichnet (Symbol) | ersetzen – Alltagsgegenstand | `ei-gekocht.webp` |
| 11 | Reaktion oder nicht? | Kärtchen-Bild „Brausetablette in Wasser“ | gezeichnet (Symbol) | ersetzen – Foto ist schon in Runde 16 bestellt | Runde 16 Nr. 198 mitbenutzen (`stoffumwandlung/brausetablette.webp`) |
| 12 | Reaktion oder nicht? | Kärtchen-Bild „Glühdraht einer Lampe leuchtet“ | gezeichnet (Symbol) | ersetzen – Glühlampenfoto gibt es schon; Leuchten bleibt gezeichnet | Kopie aus `src/assets/sims/galvanische-zelle/gluehlampe.webp` |
| 13 | Reaktion oder nicht? | Kärtchen-Bild „Kochsalz löst sich in Wasser“ | gezeichnet (Symbol) | ersetzen – Kochsalzfoto gibt es schon | Kopie aus `src/assets/sims/hess/kochsalz.webp` |
| 14 | Reaktion oder nicht? | Kärtchen-Bild „Milch wird sauer“ | gezeichnet (Symbol) | ersetzen – Foto ist schon in Runde 16 bestellt | Runde 16 Nr. 182 mitbenutzen (`naehrstoffe/milch.webp`) |
| 15 | Reaktion oder nicht? | Kärtchen-Bild „Butter schmilzt in der Pfanne“ | gezeichnet (Symbol) | ersetzen – Alltagsgegenstand | `butter-pfanne.webp` |
| – | Teilchenmodell | Teilchen | gezeichnet | gezeichnet lassen – Teilchenmodell | – |
| – | Energie und Anstoß | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Versuche Eisen + Schwefel, Kupfer + Schwefel, Magnesium (Bogen 00, Nr. 000, 002, 005) | Stoffproben im Tabellenkopf | Farbpunkt | ergänzen (ca. 36 px) | Kopie `stoffeigenschaften/probe-eisen.webp`, `probe-schwefel.webp`, `probe-kupfer.webp`, `hess/magnesium.webp` |
| 2 | Versuch Silberoxid (Nr. 003) | Silberoxid-Pulver | Farbpunkt | ergänzen | `silberoxid.webp` |
| 3 | Versuch Kupfercarbonat (Bogen 04, Nr. 021) | Kupfercarbonat-Pulver | Farbpunkt | ergänzen | `kupfercarbonat.webp` |

### Chiralität und Fischer-Projektion (chiralitaet)

Übersichtsbild: `docs/chemie/inventur/chiralitaet.webp` · Fotos bisher: 0

Nur Molekülmodelle und Projektionsformeln – alles bleibt gezeichnet.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Bild und Spiegelbild | – | – | nichts zu ersetzen | – |
| – | Fischer-Projektion und R/S | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Chromatografie (chromatografie)

Übersichtsbild: `docs/chemie/inventur/chromatografie.webp` · Fotos bisher: 4 (`bench`, `pens`, `leaves`, `gc`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Papierchromatografie | Labortisch (Hintergrund), Filzstifte | Foto (`bench`, `pens`) | bleibt | – |
| – | Papierchromatografie | Glaskammer mit Papier und Fließmittel | gezeichnet | gezeichnet lassen – Flecken und Front werden berechnet und liegen hinter dem Glas | – |
| – | Fließmittel wählen (DC) | Mörser mit Blättern | Foto (`leaves`) | bleibt | – |
| – | Gaschromatografie | Gaschromatograf | Foto (`gc`) | bleibt | – |
| – | Rf-Wert auswerten | – | – | nichts zu ersetzen | – |
| – | Teilchenmodell | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Elektrolyse (elektrolyse)

Übersichtsbild: `docs/chemie/inventur/elektrolyse.webp` · Fotos bisher: 6 (`bench`, `supply`, `meter`, `graphite`, `pt`, `cu`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch | Labortisch, Netzgerät, Strommesser, Elektroden | Foto (`bench`, `supply`, `meter`, `graphite`, `pt`, `cu`) | bleibt | – |
| – | Versuch | U-Rohr mit Lösung | gezeichnet | gezeichnet lassen – Farbe, Bläschen und Belag werden berechnet | – |
| – | Wasserzerlegung | Hofmann-Apparat | gezeichnet | gezeichnet lassen – Gasvolumen werden berechnet | – |
| 1 | Raffination | Glaswanne für das Elektrolysebad | gezeichnet | ersetzen – Wanne mit festem Inhalt; Lösung bleibt als Farbfläche darüber | `wanne.webp` |
| – | Zersetzungsspannung | – | – | nichts zu ersetzen | – |
| – | Abscheidung | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Versuch, CuSO₄ (Bogen 01, Nr. 005) | Kupfer(II)-sulfat-Kristalle | nur Name | ergänzen über der Karte | `kupfersulfat.webp` |
| 2 | Versuch, NaCl (Bogen 00, Nr. 004) | Kochsalz | nur Name | ergänzen | Kopie `stoffeigenschaften/probe-kochsalz.webp` |

### Elektronenpaarbindung (elektronenpaarbindung)

Übersichtsbild: `docs/chemie/inventur/elektronenpaarbindung.webp` · Fotos bisher: 0

Nur Elektronen-, Teilchen- und Formelbilder – alles bleibt gezeichnet.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Bildung | – | – | nichts zu ersetzen | – |
| – | Formel | – | – | nichts zu ersetzen | – |
| – | Mehrfachbindungen | – | – | nichts zu ersetzen | – |
| – | Stoffe | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Stoffe, Kärtchen Molekülsubstanz / Salz / Metall (Bogen 02, Nr. 021) | Wasser, Kochsalz, Kupfer | nur Text | ergänzen links im Kärtchen | Kopie `naehrstoffe/wasser.webp`, `stoffeigenschaften/probe-kochsalz.webp`, `stoffeigenschaften/probe-kupfer.webp` |
| 2 | Mehrfachbindungen: Halogene (Nr. 020) | Ampullen F, Cl, Br, I | Kugeln mit Symbol | ergänzen links vor der Zeile | Kopie `periodensystem/ampulle-fluor.webp`, `ampulle-chlor.webp`, `ampulle-brom.webp`, `ampulle-iod.webp` |
| 3 | Mehrfachbindungen: O₂, N₂ (Nr. 019) | kleine Gasflasche | Kugeln | ergänzen | Kopie `atombau/gasflasche-klein.webp` |

### Elektrophile Addition (elektrophile-addition)

Übersichtsbild: `docs/chemie/inventur/elektrophile-addition.webp` · Fotos bisher: 2 (`abzug`, `tropfflasche`) · angelegt, Datei fehlt: `staender`, `fette`, `pvc`

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch: Bromwasser-Probe | Abzug (Hintergrund), Tropfflasche | Foto (`abzug`, `tropfflasche`) | bleibt | – |
| 1 | Versuch: Bromwasser-Probe | Reagenzglasständer aus Holz | gezeichnet (Schlüssel `staender` angelegt, Datei fehlt) | ersetzen – passendes Holzständer-Foto liegt schon vor | Kopie aus `src/assets/sims/korrosion/staender.webp` → `staender.webp` |
| – | Versuch: Bromwasser-Probe | Reagenzgläser mit Hexan, Hex-1-en, Pflanzenöl, Kokosfett | gezeichnet | gezeichnet lassen – Färbung wird berechnet | – |
| – | Mechanismus: Schritt für Schritt | – | – | nichts zu ersetzen | – |
| – | Konkurrenzversuch: Teilchen | – | – | nichts zu ersetzen | – |
| – | Energie und Bindungsenthalpien | – | – | nichts zu ersetzen | – |
| – | Markownikow-Regel (erhöhtes Niveau) | – | – | nichts zu ersetzen | – |
| – | Stereochemie: anti-Addition (erhöhtes Niveau) | – | – | nichts zu ersetzen | – |
| – | Üben: 14 Aufgaben | – | – | nichts zu ersetzen | – |

#### Runde 20

Priorität: niedrig.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Versuch, Probe Pflanzenöl (Bogen 01, Nr. 006) | Speiseöl | nur Name | ergänzen in der Karte „Teilchen: …“ | Kopie `naehrstoffe/oel.webp` |
| 2 | Versuch, Probe Kokosfett | Kokosfett | nur Name | ergänzen | `kokosfett.webp` |

Der Ständer bleibt gezeichnet (siehe Verworfen).

### Eliminierung (E1/E2) (eliminierung)

Übersichtsbild: `docs/chemie/inventur/eliminierung.webp` · Fotos bisher: 3 (`abzug`, `stativ`, `brenner`) · angelegt, Datei fehlt: `wanne`

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch: Ethen aus Ethanol | Abzug (Hintergrund), Stativ, Brenner | Foto (`abzug`, `stativ`, `brenner`) | bleibt | – |
| 1 | Versuch: Ethen aus Ethanol | pneumatische Wanne (Glaswanne mit Wasser) | gezeichnet (Schlüssel `wanne` angelegt, Datei fehlt) | ersetzen – Wanne mit festem Inhalt; Wasser bleibt als Farbfläche darüber | `wanne.webp` |
| – | Versuch: Ethen aus Ethanol | Reagenzglas mit Mineralwolle, Auffanggläser | gezeichnet | gezeichnet lassen – Gasfüllung und Färbung werden berechnet | – |
| – | Mechanismus: E2 und E1 | – | – | nichts zu ersetzen | – |
| – | Regel von Saytzeff | – | – | nichts zu ersetzen | – |
| – | Konkurrenz: SN oder E? (erhöhtes Niveau) | – | – | nichts zu ersetzen | – |
| – | Anti-periplanar: Newman-Projektion (erhöhtes Niveau) | – | – | nichts zu ersetzen | – |
| – | Üben: 14 Aufgaben | – | – | nichts zu ersetzen | – |

### Entropie (entropie)

Übersichtsbild: `docs/chemie/inventur/entropie.webp` · Fotos bisher: 0

Nur Diagramme, Balken und Teilchenbilder – alles bleibt gezeichnet.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Teilchen verteilen | – | – | nichts zu ersetzen | – |
| – | Energie verteilen (eA) | – | – | nichts zu ersetzen | – |
| – | Entropie und Temperatur | – | – | nichts zu ersetzen | – |
| – | Standardentropien | – | – | nichts zu ersetzen | – |
| – | Reaktionsentropie | – | – | nichts zu ersetzen | – |
| – | System und Umgebung | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Erdöl und fraktionierte Destillation (erdoel)

Übersichtsbild: `docs/chemie/inventur/erdoel.webp` · Fotos bisher: 0

Kerosin hat keine eigene Kachel im Übersichtsbild (gleiches Bild wie die Grundansicht bis auf die Karte).

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Destillationskolonne | Kolonne mit Böden, Molekülen und Ofen | gezeichnet | gezeichnet lassen – Modellskizze mit berechneten Anteilen; Flammen bleiben gezeichnet | – |
| 1 | Destillationskolonne / Raffineriegas | Verwendung der Fraktion: Propangasflasche (grau, ohne Aufschrift) | nur Text („Verwendung: …“) | ergänzen – rechts neben der Überschrift ist Platz; macht die Verwendung greifbar | `propangasflasche.webp` |
| 2 | Destillationskolonne / Benzin (Grundauswahl) | Verwendung der Fraktion: Zapfpistole an einer Zapfsäule, markenfrei | nur Text („Verwendung: …“) | ergänzen – rechts neben der Überschrift ist Platz; macht die Verwendung greifbar | `zapfpistole.webp` |
| 3 | Destillationskolonne / Kerosin | Verwendung der Fraktion: Verkehrsflugzeug im Flug, ohne Logo | nur Text („Verwendung: …“) | ergänzen – rechts neben der Überschrift ist Platz; Flugzeugfoto gibt es schon | Kopie aus `src/assets/sims/zehnerpotenzen/flugzeug.webp` |
| 4 | Destillationskolonne / Diesel und Heizöl | Verwendung der Fraktion: Heizöltank im Keller (Kunststofftank, ohne Aufschrift) | nur Text („Verwendung: …“) | ergänzen – rechts neben der Überschrift ist Platz; macht die Verwendung greifbar | `heizoeltank.webp` |
| 5 | Destillationskolonne / Rückstand | Verwendung der Fraktion: frisch asphaltierte Straße (Bitumen) | nur Text („Verwendung: …“) | ergänzen – rechts neben der Überschrift ist Platz; Straßenfoto (Asphalt) gibt es schon | Kopie aus `src/assets/sims/bewegungsdiagramme/strasse.webp` |
| 6 | Destillationskolonne | Rohöl-Probe im Glas neben dem Ofen | nur Wort „Rohöl“ | ergänzen – zeigt den Ausgangsstoff | `rohoel-probe.webp` |
| – | Cracken | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Faraday-Gesetze (faraday)

Übersichtsbild: `docs/chemie/inventur/faraday.webp` · Fotos bisher: 9 (`bench`, `supply`, `meter`, `balance`, `stopwatch`, `cu`, `ag`, `ni`, `pt`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Coulometer | Labortisch, Netzgerät, Strommesser, Stoppuhr, Digitalwaage, Elektrodenbleche | Foto (`bench`, `supply`, `meter`, `stopwatch`, `balance`, `cu`, `ag`, `ni`, `pt`) | bleibt | – |
| – | Coulometer | Bechergläser mit Lösung, Gas-Messrohre | gezeichnet | gezeichnet lassen – Lösungsfarbe, Belag und Gasvolumen werden berechnet | – |
| – | Erstes Gesetz | – | – | nichts zu ersetzen | – |
| – | Zweites Gesetz | – | – | nichts zu ersetzen | – |
| – | Rechnen | – | – | nichts zu ersetzen | – |
| – | Technik | – | – | nichts zu ersetzen | – |

#### Runde 20

Priorität: niedrig.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Technik: Aluminium, Chlor, Wasserstoff, Kupfer (Bogen 04, Nr. 022–024; Bogen 05, Nr. 025) | Produkt | nur Text, Balken | ergänzen in „Energiebedarf“, nur wenn die Zeilen kurz genug sind | Kopie `metallbindung/probe-aluminium.webp`, `hess/chlor.webp`, `brennstoffzelle/wasserstofftank.webp`, `metallbindung/probe-kupfer.webp` |
| 2 | Technik: Zink | Zinkbarren | nur Text | ergänzen | `probe-zink.webp` |

### Farbstoffe und Lichtabsorption (farbstoffe)

Übersichtsbild: `docs/chemie/inventur/farbstoffe.webp` · Fotos bisher: 0

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Farbstoffe | Reagenzglas mit Farbstofflösung | gezeichnet | gezeichnet lassen – Farbe wird aus dem Spektrum berechnet | – |
| 1 | Farbstoffe | Herkunft von β-Carotin (Karotte): Karotten | nur Text | ergänzen – zeigt, woher der Farbstoff stammt; freie Fläche unter der Erklärung | `karotten.webp` |
| 2 | Farbstoffe / Chlorophyll (Blatt) | Herkunft von Chlorophyll: grünes Blatt | nur Text | ergänzen – Blattfoto gibt es schon; freie Fläche unter der Erklärung | Kopie aus `src/assets/sims/farben/blatt.webp` |
| 3 | Farbstoffe / Indigo (Jeans) | Herkunft von Indigo: Stück Jeansstoff | nur Text | ergänzen – zeigt, woher der Farbstoff stammt; freie Fläche unter der Erklärung | `jeansstoff.webp` |
| 4 | Farbstoffe / Betanin (Rote Bete) | Herkunft von Betanin: Rote Bete, aufgeschnitten | nur Text | ergänzen – zeigt, woher der Farbstoff stammt; freie Fläche unter der Erklärung | `rote-bete.webp` |
| 5 | Farbstoffe / Tartrazin (E 102) | Herkunft von Tartrazin: gelbe Bonbons ohne Verpackung | nur Text | ergänzen – Lebensmittelfarbstoff im Alltag; freie Fläche unter der Erklärung | `gelbe-bonbons.webp` |
| – | Konjugation | – | – | nichts zu ersetzen | – |
| – | Indikatoren | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Fette (fette)

Übersichtsbild: `docs/chemie/inventur/fette.webp` · Fotos bisher: 0

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Fest oder flüssig | Gläschen mit Kokosfett, Butter, Schmalz, Olivenöl, Sonnenblumenöl, Leinöl | gezeichnet | gezeichnet lassen – fest/flüssig hängt von der eingestellten Temperatur ab | – |
| – | Fetthärtung | Reagenzglas mit Bromwasser | gezeichnet | gezeichnet lassen – Entfärbung wird berechnet | – |
| – | Aufbau | – | – | nichts zu ersetzen | – |
| – | Verseifung | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

Platz über jedem Glas in „Fest oder flüssig“ (Bogen 00, Nr. 019). Herkunftsfoto, kein Produktfoto (der Zustand im Glas wird berechnet).

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Kokosfett | halbe Kokosnuss | nur Glas, Name | ergänzen | `kokosnuss.webp` |
| 2 | Butter | Kuh | wie oben | ergänzen | `kuh.webp` |
| 3 | Schweineschmalz | Hausschwein | wie oben | ergänzen (optional, Nutzen gering) | `schwein.webp` |
| 4 | Olivenöl | Olivenzweig | wie oben | ergänzen | `oliven.webp` |
| 5 | Sonnenblumenöl | Sonnenblume | wie oben | ergänzen, „contain“ | Kopie `wachstumsmodelle/sonnenblume.webp` |
| 6 | Leinöl | Leinsamen | wie oben | ergänzen | `leinsamen.webp` |

### Fotometrie (Lambert-Beer) (fotometrie)

Übersichtsbild: `docs/chemie/inventur/fotometrie.webp` · Fotos bisher: 0

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Farbvergleich | Vergleichsröhrchen, Küvette, Fotometer-Skizze | gezeichnet | gezeichnet lassen – Farben und Messwerte werden berechnet | – |
| – | Spektrum und Farbe | – | – | nichts zu ersetzen | – |
| – | Fotometer | – | – | nichts zu ersetzen | – |
| – | Kalibriergerade | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

Info-Spalte hat unter dem Text freie Fläche (Bogen 01). Foto zeigt den **festen Ausgangsstoff**, nie die Lösung (Lösungsfarbe wird berechnet).

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Spektrum und Farbe, Kaliumpermanganat (Nr. 004) | Kristalle | nur Name | ergänzen | `kaliumpermanganat.webp` |
| 2 | Kupfertetrammin (Nr. 005) | Kupfersulfat-Kristalle (Ausgangsstoff, Unterschrift „aus Kupfersulfat“) | nur Name | ergänzen | `kupfersulfat.webp` |
| 3 | Methylenblau (Nr. 006) | Pulver | nur Name | ergänzen | `methylenblau.webp` |
| 4 | Tartrazin (Nr. 007) | gelbe Bonbons | nur Name | ergänzen | Kopie `farbstoffe/gelbe-bonbons.webp` |

### Freie Enthalpie (Gibbs-Helmholtz) (freie-enthalpie)

Übersichtsbild: `docs/chemie/inventur/freie-enthalpie.webp` · Fotos bisher: 0

Nur Diagramme und Teilchenbilder – alles bleibt gezeichnet.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | ΔG = ΔH − T·ΔS | – | – | nichts zu ersetzen | – |
| – | ΔG° und K | – | – | nichts zu ersetzen | – |
| – | ΔG und Zellspannung | – | – | nichts zu ersetzen | – |
| – | Gekoppelte Reaktionen | – | – | nichts zu ersetzen | – |
| – | Ellingham (eA) | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Galvanische Zelle (galvanische-zelle)

Übersichtsbild: `docs/chemie/inventur/galvanische-zelle.webp` · Fotos bisher: 15 (`bench`, `voltmeter`, `bulb`, `motor`, `resistor`, `zn`, `cu`, `ag`, `fe`, `ni`, `pb`, `sn`, `mg`, `al`, `pt`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Aufbau | Labortisch, Spannungsmessgerät, Elektrodenbleche (10 Metalle) | Foto (`bench`, `voltmeter`, `zn`, `cu`, `ag`, `fe`, `ni`, `pb`, `sn`, `mg`, `al`, `pt`) | bleibt | – |
| – | Aufbau | Bechergläser mit Lösung, Salzbrücke | gezeichnet | gezeichnet lassen – Lösungsfarbe je Metall und Ionenwanderung werden berechnet | – |
| – | Betrieb | Verbraucher Glühlampe, Motor, Widerstand | Foto (`bulb`, `motor`, `resistor`) | bleibt | – |
| – | Teilchen | – | – | nichts zu ersetzen | – |
| – | Doppelschicht | – | – | nichts zu ersetzen | – |
| – | Energie | – | – | nichts zu ersetzen | – |

### Chemisches Gleichgewicht und MWG (gleichgewicht)

Übersichtsbild: `docs/chemie/inventur/gleichgewicht.webp` · Fotos bisher: 0

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Stechheber-Modell | zwei Messzylinder mit Wasser | gezeichnet | gezeichnet lassen – Füllstände werden berechnet | – |
| – | Zeitverlauf | Glaskolben (I₂- bzw. NO₂-Farbe) | gezeichnet | gezeichnet lassen – Gasfarbe wird berechnet | – |
| – | Teilchen | – | – | nichts zu ersetzen | – |
| – | Massenwirkungsgesetz | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Haber-Bosch-Verfahren (haber-bosch)

Übersichtsbild: `docs/chemie/inventur/haber-bosch.webp` · Fotos bisher: 3 (`comp`, `reac`, `cool`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Anlage und Kreislauf | Verdichter, Reaktor, Kühler | Foto (`comp`, `reac`, `cool`) | bleibt | – |
| 1 | Technisches Verfahren | Kästchen Verdichter, Kühler, Reaktor im Kreislaufschema | gezeichnet (beschriftete Kästchen) | ergänzen – die Fotos aus „Anlage und Kreislauf“ als kleine Bilder in die Kästchen übernehmen | vorhandene `verdichter.webp`, `kuehler.webp`, `reaktor.webp` (kein neues Foto) |
| – | Lage des Gleichgewichts | Teilchenbild | gezeichnet | gezeichnet lassen – Teilchenmodell | – |
| – | Lage gegen Geschwindigkeit | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Halbleiter und Solarzelle (halbleiter-solarzelle)

Neu (Nr. 97 der Planung, PR #717). Übersichtsbild: – · Fotos bisher: 2 (`solarmodul` = Kopie `brennstoffzelle/solarmodul.webp` 800 × 560, **nirgends gezeichnet**; `kupfer` = Kopie `metallbindung/kupferdraht.webp` 800 × 600, **deckend**); angelegt, Datei fehlt: `wafer` (`siliciumscheibe.webp`), `zelle` (`solarzelle.webp`, **nirgends gezeichnet**), `quarz` (`quarzglas.webp`).

#### Runde 21

**Stand: eingebaut (PR #725)** – Nr. 5 bis 10 (`siliciumscheibe`, `solarzelle`, `quarzglas`, `germanium`, `galliumarsenid`, `siliciumcarbid`); `MAT_IMAGE` um `ge`/`gaas`/`sic` ergänzt, `solarzelle.webp` als Foto „So sieht sie aus“ rechts neben dem Querschnitt (Teil Farbe, Schlüssel `zelle`), nur bei genug Platz; Teil „Stromkreis“ hat keine freie Fläche.

Steckbrief, `index.ts` (5 Schlüssel) und `docs/BILDER.md` nennen dieselben fünf Bilder, aber nur drei werden gezeichnet (`MAT_IMAGE` in `scene-baender.ts` Z. 88: `cu`, `si`, `quarz`). Steckbrief nennt `kupfer` „transparent“; die Kopie ist deckend.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Fläche | Vorschlag | Datei (Runde 21) |
|---|---|---|---|---|---|---|
| 1 | Leiter, Halbleiter, Isolator, Stoff-Kacheln | Kupfer | Foto `kupfer`: Kabelende mit Litze auf **grauem Werkbank-Hintergrund**, steht als Rechteck zwischen freigestellten Bildern | Bild ca. 54 × 54 (Fläche 95 × 54) / 60 × 30 | ersetzen durch freigestellte Kupferdrahtrolle | Kopie `magnete/kupferdraht.webp` (512 × 512) → `kupfer.webp` |
| 2 | Stoff-Kacheln | Silicium | gezeichnet: blauer Kreis | wie 1 | ersetzen | Runde 21 Nr. 5 `siliciumscheibe.webp` |
| 3 | Stoff-Kacheln | Germanium | gezeichnet: graues Rechteck, **nicht erkennbar** | wie 1 | ersetzen (Code: `MAT_IMAGE` um `ge`) | Runde 21 Nr. 8 `germanium.webp` |
| 4 | Stoff-Kacheln | Galliumarsenid | gezeichnet: violettes Rechteck | wie 1 | ersetzen (`gaas`) | Runde 21 Nr. 9 `galliumarsenid.webp` |
| 5 | Stoff-Kacheln | Siliciumcarbid | gezeichnet: türkises Rechteck | wie 1 | ersetzen (`sic`) | Runde 21 Nr. 10 `siliciumcarbid.webp` |
| 6 | Stoff-Kacheln | Diamant | gezeichnet: Brillant-Umriss (erkennbar) | wie 1 | ersetzen (`diamant`) | Kopie `nanomaterialien/diamant.webp` (512 × 512) → `diamant.webp` |
| 7 | Stoff-Kacheln | Quarzglas | gezeichnet: blasses Rechteck | wie 1 | ersetzen; Prompt so ändern, dass klares Glas auf weißer Kachel sichtbar ist | Runde 21 Nr. 7 `quarzglas.webp` |
| 8 | Leiter, Halbleiter, Isolator | Bänderschema, Elektronen, Leitfähigkeits-Balken | gezeichnet | – | gezeichnet lassen | – |
| 9 | Dotierung, Kacheln | ohne / Phosphor / Bor | gezeichnete Atome | – | gezeichnet lassen (Modell, Dotieratome sind kein Alltagsstoff) | – |
| 10 | Dotierung | Gitter, Ladungsträger, p-n-Übergang | gezeichnet | – | gezeichnet lassen | – |
| 11 | Solarzelle, Kennlinie | Zellquerschnitt, Lampe, Stromkreis, Messgeräte | gezeichnet | – | gezeichnet lassen (Querschnitt, Werte berechnet); Lampe könnte ein Foto sein, Nutzen gering | – |
| 12 | Solarzelle | Solarzelle von oben (Draufsicht) | fehlt; Schlüssel `zelle` deklariert, nicht gezeichnet | frei unter dem Querschnitt ca. 120 × 60 | ergänzen (Code fehlt) | Runde 21 Nr. 6 `solarzelle.webp` (niedrig) |
| 13 | Solarzelle (Seitenkarte) | Solarmodul | Datei liegt im Ordner, nicht gezeichnet | – | verwenden („viele Zellen bilden ein Modul“) oder Schlüssel und Datei streichen | – |
| 14 | Üben | – | – | – | nichts zu ersetzen | – |

Befunde:
- Gemischte Kachelreihe: ein deckendes Foto (Kupfer) neben sechs Zeichnungen, davon drei bloße Farbrechtecke (Ge, GaAs, SiC; `drawMaterialIcon` in `devices.ts` Z. 96–150). Mit Nr. 1–7 hat jede Kachel ein freigestelltes Foto.
- Prompt `quarzglas` im Steckbrief („short clear fused quartz glass rod“) ergibt auf weißer Kachel ein fast unsichtbares Bild; geänderter Prompt in Runde 21 Nr. 7.
- Titelbild: Runde 17 Nr. 52 war Platzhalter, jetzt fertiges Motiv nach dem Steckbrief; eingebaut (PR #726).

### Satz von Hess und Bildungsenthalpien (hess)

Übersichtsbild: `docs/chemie/inventur/hess.webp` · Fotos bisher: 15 (`berg`, `graphite`, `diamond`, `sulfur`, `limestone`, `quicklime`, `salt`, `sodium`, `chlorine`, `magnesium`, `mgo`, `rust`, `aluminium`, `iron`, `flame`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Zwei Wege | Berglandschaft („Wie beim Wandern“), Stoffkärtchen C, Fe, NaCl, CaCO₃, CaO, Mg, MgO, Na, Cl₂, Al, Fe₂O₃, S, Diamant, Gasflamme | Foto (`berg`, `graphite`, `diamond`, `sulfur`, `limestone`, `quicklime`, `salt`, `sodium`, `chlorine`, `magnesium`, `mgo`, `rust`, `aluminium`, `iron`, `flame`) | bleibt | – |
| – | Zwei Wege | Kärtchen für Gase und Lösungen (Kolben, Bechergläser, Flasche; NO₂ braun) | gezeichnet | gezeichnet lassen – einheitliche Symbolkärtchen, ein Foto zeigt keinen Unterschied | – |
| 1 | Bildungsenthalpien / Glucose oxidieren (Zellatmung) | Stoffkärtchen Glucose (C₆H₁₂O₆) | gezeichnet (Würfel-Symbol) | ersetzen – Feststoff wie die anderen Kärtchen als Foto; Traubenzucker ist schon in Runde 16 bestellt | Runde 16 Nr. 178 mitbenutzen (`naehrstoffe/traubenzucker.webp`) |
| 2 | Born-Haber / CaCl₂ – Calciumchlorid | Stoffkärtchen Calcium (Ca) | gezeichnet (grauer Stab) | ersetzen – Metallprobe wie Na, Mg, Al | `calcium.webp` |
| 3 | Born-Haber / CaCl₂ – Calciumchlorid | Stoffkärtchen Calciumchlorid (CaCl₂) | gezeichnet (Würfel-Symbol) | ersetzen – Salzprobe wie NaCl, MgO | `calciumchlorid.webp` |
| – | Kombinieren | – | – | nichts zu ersetzen | – |
| – | Bindungen | – | – | nichts zu ersetzen | – |

### Ionenbindung und Salze (ionenbindung)

Übersichtsbild: `docs/chemie/inventur/ionenbindung.webp` · Fotos bisher: 3 (`crystal`, `reaction`, `melt`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Bildung | Versuch „Natrium in Chlor“ | Foto (`reaction`) | bleibt – passt aber nur zu NaCl (siehe „Nebenbei gefunden“) | – |
| – | Gitter | Steinsalz-Kristalle | Foto (`crystal`) | bleibt | – |
| – | Eigenschaften | Salzschmelze; Leitfähigkeitsaufbau mit Lampensymbol | Foto (`melt`) / gezeichnet | Foto bleibt; Aufbau gezeichnet lassen – Zustand und Lampe werden berechnet | – |
| – | Formel | – | – | nichts zu ersetzen | – |
| – | Übung | – | – | nichts zu ersetzen | – |

#### Runde 20

Fotofeld unten rechts (`bildung.ts`, `drawPhoto`, 4 : 3, `fitBottom`) gibt es bisher nur für NaCl („Natrium in Chlor“). Für die anderen Salze zeigt es das **Produkt**; Unterschrift muss dann je Salz wechseln.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Bildung, CaF₂ (Bogen 01, Nr. 008) | Fluorit | Spalte leer | ergänzen | `fluorit.webp` |
| 2 | Bildung, MgCl₂ (Bogen 00, Nr. 006) | Magnesiumchlorid-Flocken | Spalte leer | ergänzen | `magnesiumchlorid.webp` |
| 3 | Bildung, Al₂O₃ (Bogen 01, Nr. 011) | Aluminiumoxid-Pulver | Spalte leer | ergänzen | `aluminiumoxid.webp` |
| 4 | Bildung, CaO (Bogen 00, Nr. 005) | Branntkalk | Spalte leer | ergänzen | Kopie `hess/branntkalk.webp` |

### Isomerie (isomerie)

Übersichtsbild: `docs/chemie/inventur/isomerie.webp` · Fotos bisher: 0

Nur Struktur- und Kugel-Stab-Formeln – alles bleibt gezeichnet.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Zwei Isomere vergleichen | – | – | nichts zu ersetzen | – |
| – | Alle Isomere einer Formel | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

Priorität: niedrig.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Alle Isomere, C₄H₁₀ Butan (Bogen 01, Nr. 009) | Gasfeuerzeug | nur Formel | ergänzen – **gleiches Foto wie alkane** statt eigener Kartusche | `feuerzeug.webp` |

### Kalk und Carbonate (kalk)

Übersichtsbild: `docs/chemie/inventur/kalk.webp` · Fotos bisher: 2 (`natron`, `essig`) · angelegt, Datei fehlt: `kalkstein`, `eierschale`, `kesselstein`

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Carbonat und Säure | Natron, Essig | Foto (`natron`, `essig`) | bleibt | – |
| – | Kalkkreislauf | Kalkstein, Eierschale, Kesselstein | gezeichnet (Schlüssel `kalkstein`, `eierschale`, `kesselstein` angelegt, Fotos noch offen) | ersetzen – schon in Runde 16 (Nr. 205–207) bestellt; für Kalkstein reicht sofort eine Kopie aus `src/assets/sims/hess/kalkstein.webp` | – |
| 1 | Kalkkreislauf | Kärtchen „Branntkalk“ | gezeichnet (Symbol) | ersetzen – Branntkalk-Foto gibt es schon | Kopie aus `src/assets/sims/hess/branntkalk.webp` |
| 2 | Kalkkreislauf | Kärtchen „Löschkalk“ (weißes Pulver) | gezeichnet (Symbol) | ersetzen – Stoffprobe wie Kalkstein | `loeschkalk.webp` |
| 3 | Kalkkreislauf | Digitalwaage | gezeichnet | ersetzen – Waagenfoto (leere Anzeige) gibt es schon; Zahl bleibt gezeichnet | Kopie aus `src/assets/sims/kalorimetrie/digitalwaage.webp` |
| 4 | Kalkkreislauf / Beispiel: Mörtel bindet ab | Ziegelmauer mit Mörtel | gezeichnet | ersetzen – Ziegelmauer-Foto gibt es schon | Kopie aus `src/assets/sims/extremwert-parabel/mauer.webp` |
| – | Kalkkreislauf | Kalkofen, Porzellanschale mit Dampf, Thermometer | gezeichnet | gezeichnet lassen – Inhalt, Dampf und Temperatur ändern sich | – |
| 5 | Kalkwasser | Kärtchen „Luft“ (Luftpumpe) und „Ausatemluft“ (Strohhalm) | gezeichnet (Symbol) | ersetzen – Fotos aus Runde 16 für `luft` (Luftpumpe, Strohhalm) mitbenutzen | Kopie aus `src/assets/sims/luft/` (Runde 16, sobald eingebaut) |
| 6 | Kalkwasser | Kärtchen „Kohlenstoffdioxid“ und „Sauerstoff“ (kleine Gasflasche) | gezeichnet (Symbol) | ersetzen – kleine Labor-Druckgasflasche ohne Aufschrift | `gasflasche-klein.webp` |
| – | Kalkwasser | Reagenzglas mit Kalkwasser, Gaseinleitung | gezeichnet | gezeichnet lassen – Trübung wird berechnet | – |
| 7 | Carbonat und Säure | Kärtchen „Marmor“ | gezeichnet (Symbol) | ersetzen – Stoffprobe | `marmor.webp` |
| 8 | Carbonat und Säure | Kärtchen „Soda“ (Natriumcarbonat) | gezeichnet (Symbol) | ersetzen – Stoffprobe | `soda.webp` |
| 9 | Carbonat und Säure | Kärtchen „Sand“ | gezeichnet (Symbol) | ersetzen – Stoffprobe | `sand.webp` |
| 10 | Carbonat und Säure | Kärtchen „Kochsalz“ | gezeichnet (Symbol) | ersetzen – Kochsalz-Foto gibt es schon | Kopie aus `src/assets/sims/hess/kochsalz.webp` |
| 11 | Carbonat und Säure | Kärtchen „Salzsäure“ (Laborflasche) | gezeichnet (Symbol mit „HCl“) | ersetzen – Laborflaschen-Foto gibt es schon; Beschriftung bleibt darunter | Kopie aus `src/assets/sims/saeuren-laugen/laborflasche.webp` |
| 12 | Carbonat und Säure / Erhitzen | Gasbrenner (Brennerkörper) | gezeichnet | ersetzen – Brennerfoto gibt es schon; Flamme bleibt gezeichnet | Kopie aus `src/assets/sims/aktivierungsenergie/brenner.webp` |
| 13 | Wasserhärte | Dreifuß mit Drahtnetz und Abdampfschale | gezeichnet | ersetzen – fester Laboraufbau; Rückstand bleibt gezeichnet | `dreifuss.webp` |
| 14 | Wasserhärte | Kärtchen „Mineralwasser“ | gezeichnet (Symbol) | ersetzen – Sprudelwasser-Foto gibt es schon | Kopie aus `src/assets/sims/rotkohl/sprudelwasser.webp` |
| 15 | Wasserhärte | Kärtchen „Seifentest“ (Seifenflasche) | gezeichnet (Symbol) | ersetzen – Flüssigseife-Foto gibt es schon | Kopie aus `src/assets/sims/rotkohl/fluessigseife.webp` |
| 16 | Wasserhärte | Kärtchen „Wasserkocher“ | gezeichnet (Symbol) | ersetzen – Wasserkocher-Foto gibt es schon | Kopie aus `src/assets/sims/leistung/wasserkocher.webp` |
| – | Wasserhärte | Wassertropfen-Kärtchen, Wasserkocher mit Kesselstein, Reagenzglas mit Seifenlösung | gezeichnet | gezeichnet lassen – Symbole bzw. berechnete Menge Kesselstein und Schaum | – |
| – | Üben: 12 Aufgaben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Kalkwasser, Kachel „Ausatemluft“ (Bogen 00, Nr. 001) | farbiger Knick-Strohhalm, schräg liegend | gezeichnet (rosa Strohhalm; das weiße Foto `luft/strohhalm.webp` ist auf der hellen Kachel kaum zu sehen, siehe Kommentar `scene-kalkwasser.ts` Z. 86) | ersetzen – Kachel ist breit (ca. 165 × 68 px, `drawTiles` mit „contain“), ein quadratisches Bild mit schrägem Halm füllt sie besser als ein senkrechter Stab. Ein Strohhalm passt zum Text „kurz durch den Strohhalm pusten“ (`model.ts` Z. 169) und zum Strohhalm im Versuch. **Ersatz ohne neues Foto:** Kopie `ladungen-coulomb/luftballon.webp` (rot, 512 × 640), dann aber `how` in `model.ts` auf „aus einem Luftballon“ ändern | `strohhalm-farbig.webp` |
| 2 | Kreislauf, „Mörtel bindet ab“ (Bogen 03, Nr. 022–024) | Ziegelmauer | gezeichnet (`drawWall`, Platz `ww ≤ 300`, `wh ≤ 0,6 · ww`, also höchstens 5 : 3, bei niedriger Karte flacher) | ersetzen – Foto mit „cover“ beschneiden; der Fortschritt p bleibt sichtbar als dunkle, halbtransparente Überlagerung „feucht“ (Deckkraft ≈ 0,35 · (1 − p)) | Kopie `pythagoras/ziegelwand.webp` (1024 × 1024, deckend) |
| 3 | Wasserhärte, Kachel „Eindampfen“ (Bogen 02, Nr. 013) | Dreifuß mit Schale | gezeichnetes Symbol | ersetzen – Foto liegt schon im Ordner, nur Code | kein neues Foto (`kalk/dreifuss.webp`) |

### Reaktionsenthalpie und Kalorimetrie (kalorimetrie)

Übersichtsbild: `docs/chemie/inventur/kalorimetrie.webp` · Fotos bisher: 10 (`bench`, `thermo`, `beaker`, `foam`, `dewar`, `stirrer`, `balance`, `stopwatch`, `burner`, `can`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch | Labortisch, Thermometer, Becherglas, Styroporbecher, Dewar-Gefäß, Magnetrührer, Waage, Stoppuhr, Spiritusbrenner, Getränkedose | Foto (`bench`, `thermo`, `beaker`, `foam`, `dewar`, `stirrer`, `balance`, `stopwatch`, `burner`, `can`) | bleibt | – |
| – | Versuch | Becherglas Natronlauge / warmes Wasser, Teilchenlupe | gezeichnet | gezeichnet lassen – wird beim Zugeben geleert, Teilchen berechnet | – |
| 1 | Versuch / Calciumchlorid löst sich (Wärmekissen) | Stoffprobe Calciumchlorid auf Uhrglas | gezeichnet (weißes/graues Häufchen) | ersetzen – feste Stoffprobe; als Foto erkennbar | `calciumchlorid.webp` |
| 2 | Versuch / Kaliumnitrat löst sich | Stoffprobe Kaliumnitrat auf Uhrglas | gezeichnet (weißes/graues Häufchen) | ersetzen – feste Stoffprobe; als Foto erkennbar | `kaliumnitrat.webp` |
| 3 | Versuch / Zink in Kupfersulfatlösung (vertieft) | Stoffprobe Zinkpulver auf Uhrglas | gezeichnet (weißes/graues Häufchen) | ersetzen – feste Stoffprobe; als Foto erkennbar | `zinkpulver.webp` |
| 4 | Versuch / Ammoniumnitrat | Stoffprobe Ammoniumnitrat auf Uhrglas | gezeichnet (weißes/graues Häufchen) | ersetzen – feste Stoffprobe; als Foto erkennbar | `ammoniumnitrat.webp` |
| 5 | Versuch / Natriumhydroxid löst sich | Stoffprobe Natriumhydroxid-Plätzchen auf Uhrglas (keine eigene Kachel) | gezeichnet (Häufchen) | ersetzen – wie oben; Magnesiumband gemeinsam mit `atombau` | `natriumhydroxid.webp` |
| 6 | Versuch / Magnesium in Salzsäure (vertieft) | Stoffprobe Magnesiumband (keine eigene Kachel) | gezeichnet | ersetzen – Magnesiumband-Foto gibt es schon | Kopie aus `src/assets/sims/hess/magnesium.webp` |
| – | Auswertung | – | – | nichts zu ersetzen | – |
| – | Kalorimeterkonstante | – | – | nichts zu ersetzen | – |
| – | Verbrennung | – | – | nichts zu ersetzen | – |
| – | Energie | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Verbrennung, Propan (Bogen 03, Nr. 027) | Gaskartusche mit Brennerkopf | gezeichnet (`drawGasCartridge`, Breite 0,62 · h; Flammenansatz bei 0,9 · h von unten) | ersetzen – Flamme bleibt gezeichnet, setzt an der Brennerspitze an (Spitze im Foto genau am oberen Rand) | `gaskartusche-brenner.webp` |
| 2 | Energie, NH₄NO₃ lösen (Bogen 03, Nr. 035) – niedrig | Sofort-Kältekompresse | nur Text | ergänzen, Karte „System und Umgebung“ ist eng | `kaeltekompresse.webp` |

### Katalyse (katalyse)

Übersichtsbild: `docs/chemie/inventur/katalyse.webp` · Fotos bisher: 1 (`balance`) · angelegt, Datei fehlt: `syringe`

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch: Wasserstoffperoxid zersetzen | Digitalwaage | Foto (`balance`) | bleibt | – |
| 1 | Versuch: Wasserstoffperoxid zersetzen | Kolbenprober (Glasspritze 100 mL) | gezeichnet (Schlüssel `syringe` → `kolbenprober.webp` angelegt, Datei fehlt) | ersetzen – Glaszylinder als Foto, Kolbenstellung und Skala bleiben gezeichnet | `kolbenprober.webp` |
| 2 | Versuch: Wasserstoffperoxid zersetzen | Glimmspan | gezeichnet | ersetzen – Holzspan-Foto aus Runde 16 (`luft`) mitbenutzen; Glut bleibt gezeichnet | Kopie aus `src/assets/sims/luft/` (Holzspan, Runde 16, sobald eingebaut) |
| – | Versuch: Wasserstoffperoxid zersetzen | Erlenmeyerkolben mit Lösung, Teilchenlupe | gezeichnet | gezeichnet lassen – Füllung, Schaum und Teilchen werden berechnet | – |
| 3 | Oberfläche: Abgaskatalysator | echter Abgaskatalysator (aufgeschnittener Wabenkörper) | nur Wort „Abgaskatalysator“ | ergänzen – zeigt, wo die Platin-Oberfläche im Auto steckt; freie Fläche im Abgasraum oben | `abgaskatalysator.webp` |
| – | Energiediagramm: anderer Weg | – | – | nichts zu ersetzen | – |
| – | Enzym: Biokatalyse | – | – | nichts zu ersetzen | – |
| – | Gleichgewicht: Veresterung | – | – | nichts zu ersetzen | – |
| – | Üben: 12 Aufgaben | – | – | nichts zu ersetzen | – |

### Kohlenhydrate (kohlenhydrate)

Übersichtsbild: `docs/chemie/inventur/kohlenhydrate.webp` · Fotos bisher: 0

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| 1 | Disaccharide / Saccharose | Haushaltszucker (Zuckerwürfel) | nur Text („Haushaltszucker aus Zuckerrübe und Zuckerrohr“) | ergänzen – Zuckerwürfel-Foto gibt es schon; freie Fläche unten rechts | Kopie aus `src/assets/sims/loesen-diffusion/zuckerwuerfel.webp` |
| 2 | Polysaccharide | Stärke: aufgeschnittene Kartoffel | nur Text („Speicherstoff der Pflanzen“) | ergänzen – Foto ist schon in Runde 16 bestellt; freie Fläche unter dem Steckbrief | Runde 16 Nr. 172 mitbenutzen (`naehrstoffe/kartoffel.webp`) |
| 3 | Polysaccharide / Cellulose | Cellulose: Bausch Watte | nur Text („Gerüststoff der Zellwände“) | ergänzen – fast reine Cellulose zum Anfassen; freie Fläche unter dem Steckbrief | `watte.webp` |
| – | Nachweise | Reagenzgläser (Fehling, Tollens, Iod, Teststreifen) | gezeichnet | gezeichnet lassen – Färbung wird berechnet | – |
| – | Mutarotation | Polarimeter-Skizze | gezeichnet | gezeichnet lassen – Drehwinkel wird berechnet | – |
| – | Monosaccharide | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Monosaccharide, Glucose (Bogen 00, Nr. 000) | Traubenzucker | nur Text | ergänzen oben rechts | Kopie `hess/traubenzucker.webp` |
| 2 | Monosaccharide, Fructose (Nr. 003) | Honig | nur Text | ergänzen | Kopie `naehrstoffe/honig.webp` |
| 3 | Disaccharide, Maltose (Bogen 01, Nr. 008) | Gerstenmalz | nur Text | ergänzen, Fläche wie bei Saccharose | `malz.webp` |

### Kohlenstoffkreislauf und Klima (kohlenstoffkreislauf)

Übersichtsbild: `docs/chemie/inventur/kohlenstoffkreislauf.webp` · Fotos bisher: 7 (`atm`, `pflanzen`, `boden`, `ozean`, `tiefsee`, `fossil`, `gestein`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Kreislauf | Atmosphäre, Pflanzen, Böden, Oberflächenwasser, Tiefsee, Kohle/Erdöl/Erdgas, Kalkstein | Foto (`atm`, `pflanzen`, `boden`, `ozean`, `tiefsee`, `fossil`, `gestein`) | bleibt | – |
| 1 | Meer wird saurer | Kalkschale (Muschel) am Meeresboden | gezeichnet (Umriss) | ersetzen – echte Muschelschale; das Verblassen bei Säure geht weiter über die Deckkraft | `muschelschale.webp` |
| – | Meer wird saurer | CO₂-Teilchen, pH-Skala | gezeichnet | gezeichnet lassen – Modell und Messwert | – |
| – | CO₂ und Klima | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Komplexverbindungen (komplexe)

Übersichtsbild: `docs/chemie/inventur/komplexe.webp` · Fotos bisher: 0

Sonst nur Komplexmodelle und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Nachweise | Reagenzgläser vorher/nachher, Tüpfelplatte | gezeichnet | gezeichnet lassen – Färbung und Niederschlag werden berechnet | – |
| – | Aufbau | – | – | nichts zu ersetzen | – |
| – | Ligandenaustausch | – | – | nichts zu ersetzen | – |
| – | Chelateffekt | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Aufbau, Hexaaquakupfer(II) (Bogen 05, Nr. 036) | Kupfersulfat-Kristalle | nur Text | ergänzen unter der Karte | `kupfersulfat.webp` |
| 2 | Aufbau, Diamminsilber(I) (Bogen 00, Nr. 003) | Reagenzglas mit Silberspiegel | nur Text | ergänzen | `silberspiegel.webp` |
| 3 | Aufbau, Tetrachloridocobaltat(II) (Bogen 01, Nr. 012) | Cobaltchlorid-Papier, blau | nur Text | ergänzen | `cobaltchlorid-papier.webp` |

### Konzentration (konzentration)

Übersichtsbild: `docs/chemie/inventur/konzentration.webp` · Fotos bisher: 1 (`balance`)

Zeile „Blut“ bewusst ohne Foto.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Lösung ansetzen | Digitalwaage | Foto (`balance`) | bleibt | – |
| – | Lösung ansetzen | Stoffhäufchen auf der Waage, Messkolben, Becherglas, Pipette | gezeichnet | gezeichnet lassen – Menge, Farbe und Füllstand werden berechnet | – |
| 1 | Konzentrationen im Alltag | Bild zur Zeile „Infusion (Kochsalz)“: Infusionsbeutel | nur Text | ergänzen – Alltagsbeispiel, freie Fläche links der Beschriftung | `infusionsbeutel.webp` |
| 2 | Konzentrationen im Alltag | Bild zur Zeile „Meerwasser“: Meeresoberfläche | nur Text | ergänzen – Meerfoto gibt es schon | Kopie aus `src/assets/sims/kohlenstoffkreislauf/kreislauf-meer.webp` |
| 3 | Konzentrationen im Alltag | Bild zur Zeile „Haushaltsessig“: Essigflasche | nur Text | ergänzen – Essigfoto gibt es schon | Kopie aus `src/assets/sims/rotkohl/essig.webp` |
| 4 | Konzentrationen im Alltag | Bild zur Zeile „Cola“: Cola-Glas ohne Marke | nur Text | ergänzen – Colafoto gibt es schon | Kopie aus `src/assets/sims/saeuren-laugen/cola.webp` |
| 5 | Konzentrationen im Alltag | Bild zur Zeile „Totes Meer“: Ufer des Toten Meeres mit Salzkrusten | nur Text | ergänzen – anschaulicher Ort für sehr hohe Konzentration | `totes-meer.webp` |
| – | Verdünnen | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Korrosion und Korrosionsschutz (korrosion)

Übersichtsbild: `docs/chemie/inventur/korrosion.webp` · Fotos bisher: 12 (`bench`, `rack`, `nail`, `sheet`, `ship`, `pipe`, `supply`, `meter`, `anode`, `bridge`, `can`, `fence`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch | Labortisch, Reagenzglasständer, Eisennägel | Foto (`bench`, `rack`, `nail`) | bleibt | – |
| – | Versuch | Reagenzgläser mit Wasser, Rost | gezeichnet | gezeichnet lassen – Rost und Füllung werden berechnet | – |
| – | Tropfen | Stahlblech | Foto (`sheet`) | bleibt | – |
| – | Kontakt | Strommesser; Metallstäbe im Salzwasser | Foto (`meter`) / gezeichnet | Foto bleibt; Stäbe gezeichnet lassen – Abtrag wird berechnet | – |
| – | Schutz | Zaun, Brücke, Konservendose, Netzgerät | Foto (`fence`, `bridge`, `can`, `supply`) | bleibt | – |
| – | Opferanode | Schiffsrumpf, Rohrleitung, Opferanode | Foto (`ship`, `pipe`, `anode`) | bleibt | – |

### Kristalle (kristalle)

Übersichtsbild: `docs/chemie/inventur/kristalle.webp` · Fotos bisher: 0 · angelegt, Datei fehlt: `salzkristall`, `alaunkristall`, `kandis`

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Kristalle wachsen | Kärtchen Kochsalz, Alaun, Zucker (Kandis); Lupenbilder in „Formen“ | gezeichnet (Schlüssel `salzkristall`, `alaunkristall`, `kandis` angelegt, Fotos noch offen) | ersetzen – schon in Runde 16 (Nr. 202–204) bestellt, kein neuer Eintrag | – |
| – | Kristalle wachsen | Glasschale, Becherglas mit Faden, Thermometer, Sonne | gezeichnet | gezeichnet lassen – Füllstand, Kristalle und Temperatur werden berechnet | – |
| 1 | Lösen | Teelöffel | gezeichnet | ersetzen – einfacher Alltagsgegenstand; Häufchen auf dem Löffel bleibt gezeichnet | `teeloeffel.webp` |
| 2 | Formen | Lupenbild „Schneeflocke“ | gezeichnet (Symbol) | ersetzen – die anderen drei Lupenbilder bekommen Fotos aus Runde 16; Schneeflocke fehlt dort | `schneeflocke.webp` |
| – | Teilchenbild | – | – | nichts zu ersetzen | – |
| – | Üben: 12 Aufgaben | – | – | nichts zu ersetzen | – |

### Kunststoffe: Eigenschaften und Recycling (kunststoffe)

Übersichtsbild: `docs/chemie/inventur/kunststoffe.webp` · Fotos bisher: 7 (`pet`, `pehd`, `pvc`, `peld`, `pp`, `ps`, `heizruehrer`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Struktur und Wärme | Heizplatte mit Rührer | Foto (`heizruehrer`) | bleibt | – |
| – | Struktur und Wärme | Probe auf der Heizplatte, Spannrahmen, Thermometer | gezeichnet | gezeichnet lassen – Verformung, Farbe und Temperatur werden berechnet | – |
| – | Erkennen: Schwimm-Sink-Probe | Kunststoff-Kärtchen PET, PE-HD, PVC, PE-LD, PP, PS | Foto (`pet`, `pehd`, `pvc`, `peld`, `pp`, `ps`) | bleibt | – |
| – | Erkennen: Schwimm-Sink-Probe | Bechergläser mit Schnipseln | gezeichnet | gezeichnet lassen – Lage der Schnipsel wird berechnet | – |
| – | Recycling und Verwertung | Ablaufkette, Pyrolyse-Reaktor, Verbrennungsofen | gezeichnet | gezeichnet lassen – Schema mit Flammen und berechneten Anteilen | – |
| – | Versuch: Gemisch trennen | – | – | nichts zu ersetzen | – |
| – | Üben: 12 Aufgaben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Struktur und Wärme, Kopfkarte PS, PE-HD (Bogen 00, Nr. 000, 001) | PS-, PE-HD-Gegenstand | nur Text | ergänzen – Fotos liegen schon im Ordner, nur Code | kein neues Foto (`kunststoff-ps.webp`, `kunststoff-pehd.webp`) |
| 2 | Kopfkarte Duroplast (Nr. 003) | Schalterknopf aus Phenolharz | nur Text | ergänzen | `bakelit.webp` |
| 3 | Kopfkarte Elastomer (Bogen 03, Nr. 016) | Gummi-Dichtring | nur Text | ergänzen | `gummiring.webp` |

### Prinzip von Le Chatelier (le-chatelier)

Übersichtsbild: `docs/chemie/inventur/le-chatelier.webp` · Fotos bisher: 0

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Konzentration | Reagenzgläser vorher/jetzt | gezeichnet | gezeichnet lassen – Farbe wird berechnet | – |
| – | Druck | Kolbenprober mit Teilchen | gezeichnet | gezeichnet lassen – Kolbenstellung und Teilchen werden berechnet | – |
| – | Temperatur | Kolben im Wasserbad, Thermometer | gezeichnet | gezeichnet lassen – Gasfarbe und Temperatur werden berechnet | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Leitfähigkeitstitration (leitfaehigkeitstitration)

Übersichtsbild: `docs/chemie/inventur/leitfaehigkeitstitration.webp` · Fotos bisher: 1 (`stand`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Labor | Stativ mit Klemme | Foto (`stand`) | bleibt | – |
| 1 | Labor | Leitfähigkeitsmessgerät (Gehäuse) | gezeichnet (graues Kästchen) | ersetzen – Tischmessgerät mit leerer Anzeige; Messwert bleibt gezeichnet | `leitfaehigkeitsmessgeraet.webp` |
| 2 | Labor | Magnetrührer unter dem Becherglas | gezeichnet | ersetzen – Magnetrührer-Foto gibt es schon | Kopie aus `src/assets/sims/kalorimetrie/magnetruehrer.webp` |
| – | Labor | Bürette, Becherglas, Messzelle, Teilchenlupe | gezeichnet | gezeichnet lassen – Füllstände, Farbe und Ionen werden berechnet | – |
| – | Kurve auswerten | – | – | nichts zu ersetzen | – |
| – | Ionen-Beiträge | – | – | nichts zu ersetzen | – |
| – | Kohlrausch (eA) | – | – | nichts zu ersetzen | – |
| – | Vergleich | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Leuchtmittel (leuchtmittel)

Neu (Nr. 98 der Planung, PR #719). Übersichtsbild: – · Fotos bisher: 3 (`gluehlampe` = Kopie `leistung/gluehlampe.webp` 512 × 640, leuchtend; `led` = Kopie `stromwirkungen/led-lampe.webp` 512 × 640, leuchtend; `wolfram` = Kopie `metallbindung/wolfram.webp` 384 × 384); angelegt, Datei fehlt: `halogen` (`halogenlampe.webp`), `leuchtstoff` (`kompaktleuchtstofflampe.webp`).

#### Runde 21

**Stand: eingebaut (PR #725)** – Nr. 11 `halogenlampe.webp`, Nr. 12 `kompaktleuchtstofflampe.webp` (beide 512 × 640, Ersatzgrafik bleibt).

Steckbrief, `index.ts` (5 Schlüssel) und `docs/BILDER.md` nennen dieselben Bilder; alle werden gezeichnet (`drawTiles`, `drawImageFit`, `drawLampImage` in `devices.ts`). Abweichung: Steckbrief und `docs/BILDER.md` bestellen `halogenlampe.webp` mit 384 × 384 und `kompaktleuchtstofflampe.webp` mit 384 × 512 und „switched off“ – die beiden Kopien daneben sind 512 × 640 und leuchten.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Fläche | Vorschlag | Datei (Runde 21) |
|---|---|---|---|---|---|---|
| 1 | Lampen vergleichen, Kacheln | Glühlampe | Foto `gluehlampe` | Bild ca. 62 × 78 (Fläche 178 × 78) / 33 × 41 | bleibt | – |
| 2 | Lampen vergleichen, Kacheln | Halogenlampe | gezeichnet (Kolben mit Wendel, ordentlich) | wie 1 | ersetzen; Format 512 × 640 wie Nr. 1 | Runde 21 Nr. 11 `halogenlampe.webp` |
| 3 | Lampen vergleichen, Kacheln | Leuchtstofflampe | gezeichnet (zwei U-Röhren, ordentlich) | wie 1 | ersetzen; Format 512 × 640 | Runde 21 Nr. 12 `kompaktleuchtstofflampe.webp` |
| 4 | Lampen vergleichen, Kacheln | LED-Lampe | Foto `led` | wie 1 | bleibt | – |
| 5 | Lampen vergleichen, Lampenkarte | gewählte Lampe mit gezeichnetem Lichthof | Foto bzw. Zeichnung wie Nr. 1–4 | 110 × 100–160 / ca. 90 × 84 | wie Nr. 1–4 | Nr. 11, 12 |
| 6 | Lampen vergleichen, Lampenkarte | Leistungsmessgerät mit Anzeige | gezeichnet | ca. 230 × 60 | gezeichnet lassen: flaches Feld (ca. 4 : 1), Anzeige berechnet; ein Foto eines Steckdosen-Messgeräts (Hochformat) passt nicht in die Fläche | – |
| 7 | Lampen vergleichen | Wärmebild, Balken, Tabelle | gezeichnet | – | gezeichnet lassen (berechnet) | – |
| 8 | Spektren, Kacheln | Glühlampe … LED blau | gezeichnete Mini-Spektren | – | gezeichnet lassen (zeigen die berechnete Kurve) | – |
| 9 | Spektren, Seitenkarte „Das siehst du“ | gewählte Lichtquelle | nur Text, darunter ca. 250 × 180 frei | 250 × 180 / – | ergänzen (niedrig): Foto der gewählten Lampe; Sonne als Kopie; LED rot/grün/blau ohne Foto | Kopie `em-spektrum/sonne.webp` → `sonne.webp`; sonst vorhandene Schlüssel |
| 10 | Spektren | Diagramm, Spektroskop-Streifen | gezeichnet | – | gezeichnet lassen | – |
| 11 | So entsteht das Licht, Kacheln | Glühdraht | Foto `wolfram` (Stab und Würfel aus Wolfram) | Bild ca. 62 × 62 (Fläche 243 × 62) | bleibt (zeigt den Stoff, nicht den Draht; passt zur Überschrift „Glühdraht aus Wolfram“) | – |
| 12 | So entsteht das Licht, Kacheln | Leuchtstofflampe | gezeichnet (gerade Röhre) | wie 11 | ersetzen | Runde 21 Nr. 12 (Kompaktlampe; die Bühne zeigt weiter eine gerade Röhre im Schnitt – kein Widerspruch, beides Leuchtstofflampen) |
| 13 | So entsteht das Licht, Kacheln | LED | Foto `led` | wie 11 | bleibt | – |
| 14 | So entsteht das Licht | Glühlampe mit Draht in berechneter Farbe, Atome, Röhre im Schnitt, Bänderschema | gezeichnet | – | gezeichnet lassen | – |
| 15 | Üben | – | – | – | nichts zu ersetzen | – |

Befunde:
- Format und Zustand der zwei neuen Lampenfotos an die vorhandenen Kopien angleichen (512 × 640, eingeschaltet), sonst sind die vier Lampen in der Kachelreihe verschieden groß und zwei leuchten, zwei nicht.
- Ersatzgrafiken (Halogen- und Leuchtstofflampe) sind ordentlich; kein Mangel.
- Titelbild: Runde 17 Nr. 53 war Platzhalter, jetzt fertiges Motiv nach dem Steckbrief; eingebaut (PR #726).

### Lösen und Diffusion (loesen-diffusion)

Übersichtsbild: `docs/chemie/inventur/loesen-diffusion.webp` · Fotos bisher: 3 (`cube`, `powder`, `rod`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Zucker lösen | Zuckerwürfel, Zuckerpulver, Glasstab | Foto (`cube`, `powder`, `rod`) | bleibt | – |
| – | Zucker lösen | Glas mit Wasser, Teilchenbild | gezeichnet | gezeichnet lassen – Lösungsfortschritt wird berechnet | – |
| – | Diffusion | Gefäße mit Bromdampf / Farbstoff | gezeichnet | gezeichnet lassen – Verteilung wird berechnet | – |
| – | Löslichkeit | Becherglas mit Bodensatz | gezeichnet | gezeichnet lassen – Bodensatz wird berechnet | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Löslichkeit, Stoffkarte Kochsalz / Zucker / Kaliumnitrat (Bogen 01, Nr. 005–007) | Stoffproben | nur Text | ergänzen links neben dem Kartentitel | Kopie `stoffeigenschaften/probe-kochsalz.webp`, `stoffeigenschaften/probe-zucker.webp`, `kalorimetrie/kaliumnitrat.webp` |

### Löslichkeitsgleichgewicht und Löslichkeitsprodukt (loeslichkeitsprodukt)

Übersichtsbild: `docs/chemie/inventur/loeslichkeitsprodukt.webp` · Fotos bisher: 0

Sonst nur Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Lösen und Sättigung / Fällung | Becherglas mit Lösung und Bodenkörper, Reagenzglas mit Niederschlag | gezeichnet | gezeichnet lassen – gelöste Menge, Bodenkörper und Niederschlag werden berechnet | – |
| – | Gleichioniger Zusatz | – | – | nichts zu ersetzen | – |
| – | Fällung | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Calciumfluorid „Flussspat“ (Bogen 01, Nr. 019; Bogen 04, Nr. 032) | Fluorit | nur Text | ergänzen unter der Karte | `fluorit.webp` (gleiche Datei wie ionenbindung) |
| 2 | Calciumsulfat „Gips“ (Bogen 01, Nr. 017) | Gips-Mineral | nur Text | ergänzen | `gips.webp` |
| 3 | Calciumcarbonat (Bogen 04, Nr. 031) | Kalkstein | nur Text | ergänzen | Kopie `kalk/kalkstein.webp` |
| 4 | Calciumhydroxid (Bogen 00, Nr. 008) | Löschkalk | nur Text | ergänzen | Kopie `kalk/loeschkalk.webp` |

### Luft und ihre Bestandteile (luft)

Übersichtsbild: `docs/chemie/inventur/luft.webp` · Fotos bisher: 1 (`kerze`) · angelegt, Datei fehlt: `holzspan`, `strohhalm`, `luftpumpe`

Sonst Teilchenbilder und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Kerze unter dem Glas | Kerze | Foto (`kerze`) | bleibt | – |
| 1 | Glimmspanprobe | Glimmspan (Holzspan) | gezeichnet (Schlüssel `holzspan` angelegt, Datei fehlt) | ersetzen – schon in Runde 16 bestellt; Glut und Flamme bleiben gezeichnet | Runde 16 Nr. 193 mitbenutzen (`luft/holzspan.webp`) |
| 2 | Kalkwasserprobe / Ausatemluft | Strohhalm | gezeichnet (Schlüssel `strohhalm` angelegt, Datei fehlt) | ersetzen – schon in Runde 16 bestellt | Runde 16 Nr. 194 mitbenutzen (`luft/strohhalm.webp`) |
| 3 | Kalkwasserprobe / Luft | Luftpumpe | gezeichnet (Schlüssel `luftpumpe` angelegt, Datei fehlt) | ersetzen – schon in Runde 16 bestellt | Runde 16 Nr. 195 mitbenutzen (`luft/luftpumpe.webp`) |
| – | Glimmspanprobe / Kalkwasserprobe / Gas-Detektiv | Standzylinder, Reagenzglas mit Kalkwasser, Glasglocke | gezeichnet | gezeichnet lassen – Gasinhalt und Trübung werden berechnet | – |
| – | Kerze unter dem Glas | Sauerstoff-Anzeige | gezeichnet | gezeichnet lassen – Anzeige | – |
| – | Woraus besteht Luft? | – | – | nichts zu ersetzen | – |
| – | Einatmen und Ausatmen | – | – | nichts zu ersetzen | – |
| – | Gas-Detektiv | – | – | nichts zu ersetzen | – |
| – | Üben: 12 Aufgaben | – | – | nichts zu ersetzen | – |

#### Runde 20

Priorität: niedrig.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Teilchen, „Wie viel ist das?“ (Bogen 04, Nr. 024) | Glas, Eimer, Badewanne, Auto innen, Klassenzimmer | nur Text | ergänzen – **nicht in den Schaltflächen** (ca. 65 × 22 px), sondern ein Foto des gewählten Gefäßes in der freien Fläche unter dem Text | `luft-glas.webp`, `luft-eimer.webp`, `luft-badewanne.webp`, `luft-auto-innen.webp`, `luft-klassenzimmer.webp` |

### Gesetz von der Erhaltung der Masse (massenerhaltung)

Übersichtsbild: `docs/chemie/inventur/massenerhaltung.webp` · Fotos bisher: 2 (`bench`, `balance`)

Teilchenbild und Massenverhältnis sind Modelle und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuche auf der Waage | Laborbank, Digitalwaage | Foto (`bench`, `balance`) | bleibt | – |
| – | Versuche auf der Waage | Porzellanschale mit Stahlwolle, Bechergläser, Kolben, Glasglocke mit Kerze, Flasche mit Luftballon, Rundkolben | gezeichnet | gezeichnet lassen – Inhalt, Farbe und Ballon ändern sich mit der Zeit | – |
| 1 | Beispiel: Streichholzköpfe im Kolben | Gasbrenner (Brennerkörper) | gezeichnet | ersetzen – Brennerfoto gibt es schon; Flamme bleibt gezeichnet | Kopie aus `src/assets/sims/aktivierungsenergie/brenner.webp` |
| 2 | Beispiel: Streichholzköpfe im Kolben | Stativ mit Stange | gezeichnet | ersetzen – Stativfoto gibt es schon | Kopie aus `src/assets/sims/eliminierung/stativ.webp` |
| – | Teilchenbild (Dalton) | – | – | nichts zu ersetzen | – |
| – | Massenverhältnis | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Massenspektrometrie (massenspektrometrie)

Übersichtsbild: `docs/chemie/inventur/massenspektrometrie.webp` · Fotos bisher: 0

Sonst nur Spektren, Teilchenraster und Strukturformeln.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Gerät | Schema des Massenspektrometers (Ionisieren, Beschleunigen, Ablenken, Nachweisen) | gezeichnet | gezeichnet lassen – Schema mit berechneten Ionenbahnen | – |
| – | Isotope | – | – | nichts zu ersetzen | – |
| – | Isotopenmuster | – | – | nichts zu ersetzen | – |
| – | Spektrum lesen | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

Priorität: niedrig.

Noch ganz ohne Fotos; die Spektrumkarte hat nur eine Titelzeile, ein Foto braucht eine freie Ecke, die die Striche nicht verdeckt. **Entscheidung N/O:** ohne Foto (Symbol bleibt) – eine graue Gasflasche sähe bei N, O und Ar gleich aus und sagt nichts über das Element. **Ar** ebenfalls ohne Foto (die Röhre 128 × 768 wäre im kleinen Feld nur ein Strich).

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Isotope, Elemente C, Ne, Mg, S, Cl, K, Cu, Zn, Br, Ag, Pb (Bogen 00, Nr. 006, 013; Bogen 01) | Element als Stoff | nur Symbol | ergänzen in der Kopfzeile der Karte | Kopie `stoffeigenschaften/probe-graphit.webp`, `atombau/neonroehre.webp`, `hess/magnesium.webp`, `stoffeigenschaften/probe-schwefel.webp`, `periodensystem/ampulle-chlor.webp`, `metallbindung/kalium.webp`, `stoffeigenschaften/probe-kupfer.webp`, `spannungsreihe/blech-zink.webp`, `periodensystem/ampulle-brom.webp`, `spannungsreihe/blech-silber.webp`, `spannungsreihe/blech-blei.webp` |
| 2 | Isotope, Si | Silicium-Brocken | nur Symbol | ergänzen | `silicium.webp` |

### Metallbindung (metallbindung)

Übersichtsbild: `docs/chemie/inventur/metallbindung.webp` · Fotos bisher: 3 (`metals`, `wire`, `forge`)

Sonst Teilchenmodelle und Balkendiagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Modell / Leitung / Verformung | Metallproben, Kupferkabel, Schmieden | Foto (`metals`, `wire`, `forge`) | bleibt | – |
| 1 | Eigenschaften (alle Auswahlen) / Beispiele Leicht- und Schwermetalle, Schmelztemperatur | Kugel als Kennbild des gewählten Metalls (Cu, Ag, Au, Al, Na, W, Fe, Pb, Ca, Mg, Zn, K) | gezeichnet (farbige Kugel) | ersetzen – kleines Foto eines Metallstücks. Vorhanden: Kupfer, Gold, Aluminium, Eisen (`stoffeigenschaften/probe-*`), Silber, Blei, Zink, Magnesium (`spannungsreihe/blech-*`), Natrium (`hess/natrium`). Neu: Kalium, Calcium, Wolfram | Kopie aus `src/assets/sims/stoffeigenschaften/probe-{kupfer,gold,aluminium,eisen}.webp`, `src/assets/sims/spannungsreihe/blech-{silber,blei,zink,magnesium}.webp`, `src/assets/sims/hess/natrium.webp`; neu `kalium.webp`, `calcium.webp`, `wolfram.webp` |
| – | Leitung | Stromkreis (Lampe, Messgerät, Schalter) | gezeichnet | gezeichnet lassen – Schaltzeichen | – |
| – | Beispiel: Wärmeleitung | Stäbe über der Flamme mit Wachsperlen | gezeichnet | gezeichnet lassen – Flamme und schmelzende Wachsperlen werden berechnet | – |
| – | Verformung | – | – | nichts zu ersetzen | – |
| – | Eigenschaften | – | – | nichts zu ersetzen | – |
| – | Übung | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Modell, Na / K / Mg / Al (Bogen 00, Nr. 000–005) | Kennbild des gewählten Metalls | immer „Metalle glänzen“ (`metals`) | ersetzen je Metall, Unterschrift auf den Metallnamen ändern – Fotos liegen im Ordner, nur Code | kein neues Foto (`natrium.webp`, `kalium.webp`, `blech-magnesium.webp`, `probe-aluminium.webp`) |
| 2 | Wärmeleitung (Bogen 04, Nr. 034) | Kupfer- und Eisenstab | Foto „Kupferkabel, abisoliert“ (`wire`) – passt zur Stromleitung, nicht zu Stäben über der Flamme (bestätigt) | ersetzen | `metallstaebe.webp` |
| 3 | Verformung vertieft, Legierung (Bogen 04, Nr. 036) | Messingschrauben | Foto „Schmieden“ (`forge`) | ergänzen bzw. bei Legierung tauschen | `messing.webp` |

### Metalle gewinnen und recyceln (metallgewinnung)

Übersichtsbild: `docs/chemie/inventur/metallgewinnung.webp` · Fotos bisher: 0

Sonst Balkendiagramme und Kurven.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Reduktionsmittel | Tiegel im Ofen mit Oxid und Kohle | gezeichnet | gezeichnet lassen – Tiegelinhalt und Temperatur ändern sich | – |
| – | Hochofen / Stahl / Aluminium | Hochofen, Konverter, Elektrolysezelle | gezeichnet | gezeichnet lassen – Schnittbilder mit Zonen, Füllstand und berechneten Werten | – |
| – | Recycling | Kreislauf Erz – Metall – Produkt – Schrott | gezeichnet | gezeichnet lassen – Schema | – |
| – | Stahl | – | – | nichts zu ersetzen | – |
| – | Aluminium | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Hochofen, Bilanzkarte „Hinein“ (Bogen 01, Nr. 013; Bogen 02) | Eisenerz, Koks, Kalkstein | nur Text | ergänzen, Reihe unter der Karte | `eisenerz.webp`, `koks.webp`, Kopie `kalk/kalkstein.webp` |
| 2 | Aluminium, „Für 1 t Aluminium“ (Bogen 03, Nr. 023) | Bauxit, Tonerde, Aluminium | nur Text | ergänzen links vor dem Balken | `bauxit.webp`, `aluminiumoxid.webp` (= Tonerde, gleiche Datei wie ionenbindung), Kopie `stoffeigenschaften/probe-aluminium.webp` |
| 3 | Recycling, Beispielgegenstände (Bogen 03, Nr. 024, 026) | Konservendose, Getränkedose, Kupferkabel | nur Text | ergänzen, wechselt mit `met` | Kopie `korrosion/konservendose.webp`, `kalorimetrie/getraenkedose.webp`, `metallbindung/kupferdraht.webp` |

### Molares Volumen (molares-volumen)

Übersichtsbild: `docs/chemie/inventur/molares-volumen.webp` · Fotos bisher: 1 (`balance`)

Satz von Avogadro: Teilchenbilder.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Gas wiegen | Digitalwaage | Foto (`balance`) | bleibt | – |
| 1 | Gas wiegen | Kolbenprober (Glasspritze 100 mL) | gezeichnet | ersetzen – gleicher Kolbenprober wie in `katalyse`; Teilchen und Skala bleiben gezeichnet darüber | `kolbenprober.webp` |
| – | 1 mol Gas im Ballon | Luftballons | gezeichnet | gezeichnet lassen – Farbe steht für das Gas, Steigen und Sinken wird berechnet | – |
| – | Satz von Avogadro | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Molekülgeometrie (EPA-Modell) (molekuelgeometrie)

Übersichtsbild: `docs/chemie/inventur/molekuelgeometrie.webp` · Fotos bisher: 0

Nur Molekülmodelle, Formeln und Winkelskalen – nichts zu ersetzen.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | 3D-Modell | – | – | nichts zu ersetzen | – |
| – | Schritt für Schritt | – | – | nichts zu ersetzen | – |
| – | Abstoßung | – | – | nichts zu ersetzen | – |
| – | Vergleich | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Nachhaltigkeit und Energiebilanz (nachhaltigkeit)

Neu (Nr. 94 der Planung, PR #700). Übersichtsbild: – · Fotos bisher: 2 (`pet` = Kopie `kunststoffe/kunststoff-pet.webp` 384 × 384, `dose` = Kopie `kalorimetrie/getraenkedose.webp` 384 × 640); angelegt, Datei fehlt: `duenger`, `ballen`, `schrott` (Runde 20 Nr. 70–72).

#### Runde 21

Steckbrief, `index.ts` (5 Schlüssel) und `docs/BILDER.md` nennen dieselben Bilder; alle werden gezeichnet (`drawItem`/`itemTile` in `icons.ts`). Die Größenangaben „383 × 383“ und „383 × 639“ in `docs/BILDER.md` (PR) und Runde 20 sind falsch: die Dateien haben 384 × 384 und 384 × 640.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Fläche | Vorschlag | Datei (Runde 21) |
|---|---|---|---|---|---|---|
| 1 | Wege vergleichen, Produktkacheln | PET-Flasche | Foto `pet` | 44 × 44 / 40 × 40 | bleibt | – |
| 2 | Wege vergleichen, Produktkacheln | Getränkedose | Foto `dose` | 44 × 44 / 40 × 40 | bleibt | – |
| 3 | Wege vergleichen, Produktkacheln | Düngersack | gezeichnet: wirkt wie ein **Rucksack mit Fenster** (`icons.ts` Z. 88–115) | 44 × 44 / 40 × 40 | ersetzen | Runde 20 Nr. 70 `duengersack.webp`, Priorität hoch |
| 4 | Wege vergleichen, PET, Weg A „neu aus Erdöl“ | Flasche (Produkt) | Foto `pet` | 72 × 72 (nur breit) | ersetzen durch den Rohstoff | Kopie `erdoel/rohoel-probe.webp` → `rohoel.webp` |
| 5 | Wege vergleichen, PET, Weg B „recycelt“ | Ballen Altflaschen | gezeichnet (Ballen mit Bändern, ordentlich) | 72 × 72 | ersetzen | Runde 20 Nr. 71 `pet-ballen.webp` |
| 6 | Wege vergleichen, Aluminium, Weg A „primär aus Bauxit“ | Dose (Produkt) | Foto `dose` | 72 × 72 | ersetzen durch den Rohstoff | Kopie `metallgewinnung/bauxit.webp` → `bauxit.webp` |
| 7 | Wege vergleichen, Aluminium, Weg B „recycelt“ | Alu-Schrott | gezeichnet | 72 × 72 | ersetzen | Runde 20 Nr. 72 `alu-schrott.webp` |
| 8 | Wege vergleichen, Ammoniak, Weg A „grau (aus Erdgas)“ | Düngersack (wie Weg B) | gezeichnet, nur anders getönt | 72 × 72 | ersetzen: Erdgas | Kopie `hess/gasflamme.webp` → `erdgas.webp` |
| 9 | Wege vergleichen, Ammoniak, Weg B „grün (Elektrolyse)“ | Düngersack (wie Weg A) | gezeichnet | 72 × 72 | ersetzen: Strom aus Wind | Kopie `energieversorgung/windrad.webp` → `windrad.webp` |
| 10 | Wege vergleichen | Balken, Strom-Skala, Zahlen | gezeichnet | – | gezeichnet lassen (berechnet) | – |
| 11 | Atomökonomie | Reaktionspaare (Textkacheln), Gleichungen, Massenbalken, Atompunkte | gezeichnet | – | gezeichnet lassen (Ethylenoxid hat kein Alltagsbild; die Kacheln sind Reaktionen, keine Stoffe) | – |
| 12 | Energiebilanz, Fall-Kacheln | Aluminium primär / recycelt, Ammoniak grau / grün | nur Text | 32 × 32 (Bild links in der Kachel) | ergänzen (niedrig), dieselben Bilder wie Nr. 6, 7, 8, 9 | Kopien wie oben, `alu-schrott.webp` |
| 13 | Energiebilanz | Energieflussbild, Balken | gezeichnet | – | gezeichnet lassen | – |
| 14 | Üben | – | – | – | nichts zu ersetzen | – |

Befunde:
- Weg A zeigt das Produkt, Weg B den Rohstoff; bei Ammoniak zeigen beide Wege denselben Sack. Mit den Kopien Nr. 4, 6, 8, 9 zeigt jeder Weg seinen Rohstoff (passt zur Zeile „Rohstoff: …“). Code: `ROUTE_ITEM` in `scene-wege.ts` Z. 34, `ItemKey` in `icons.ts` Z. 9.
- Bei 390 px entfallen die Wegspalten; dort erscheinen nur die Produktkacheln.
- Titelbild-Hinweis in Steckbrief und `docs/BILDER.md` („zwei Wege mit Balken“) weicht von Runde 17 Nr. 46 ab (Recyclinghof mit PET-Ballen und Dosen) – Runde 17 passt; Hinweis angeglichen (PR #722), Titelbild eingebaut.

### Nachweisreaktionen (nachweise)

Übersichtsbild: `docs/chemie/inventur/nachweise.webp` · Fotos bisher: 1 (`brenner`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Unbekannte Probe / Flammenfärbung | Gasbrenner | Foto (`brenner`) | bleibt | – |
| 1 | Unbekannte Probe / Glimmspanprobe, Knallgasprobe | Holzspan (glimmend bzw. brennend) | gezeichnet | ersetzen – Holzspan-Foto aus Runde 16 (`luft`) mitbenutzen; Glut und Flamme bleiben gezeichnet | Runde 16 Nr. 193 mitbenutzen (`luft/holzspan.webp`) |
| – | Labor / Unbekannte Probe | Reagenzgläser, Gaseinleitung, Uhrglas mit Kupfersulfat, Tropfpipette, Magnesiastäbchen | gezeichnet | gezeichnet lassen – Färbung, Trübung und Niederschlag werden berechnet; Magnesiastäbchen sehr klein | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Nährstoffe nachweisen (naehrstoffe)

Übersichtsbild: `docs/chemie/inventur/naehrstoffe.webp` · Fotos bisher: 0 · angelegt, Datei fehlt: `kartoffel`, `brot`, `nudeln`, `haferflocken`, `apfel`, `banane`, `traubenzucker`, `zucker`, `honig`, `gummibaerchen`, `milch`, `butter`, `oel`, `nuesse`, `chips`, `kaese`, `schokolade`, `gurke`, `apfelsaft`, `wasser`

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| 1 | alle Ansichten (Auswahlleiste) / Brennwert vergleichen (Karten A und B) | 20 Lebensmittel-Kärtchen (Kartoffel, Brot, Nudeln, Haferflocken, Apfel, Banane, Traubenzucker, Zucker, Honig, Gummibärchen, Milch, Butter, Öl, Nüsse, Chips, Käse, Schokolade, Gurke, Apfelsaft, Wasser) | gezeichnet (Schlüssel für alle 20 angelegt, Dateien fehlen) | ersetzen – schon in Runde 16 bestellt | Runde 16 Nr. 172–191 mitbenutzen (`naehrstoffe/*.webp`) |
| 2 | Stärke nachweisen | Tropfflasche mit Iod-Kaliumiodid-Lösung | gezeichnet | ersetzen – braune Tropfflasche gibt es schon; fester Inhalt | Kopie aus `src/assets/sims/spannungsreihe/tropfflasche.webp` |
| – | Stärke nachweisen / Fettfleckprobe / Traubenzucker-Teststreifen | Probe auf Uhrglas, Papier mit Fleck, Becherglas, Teststreifen, Teilchenlupe | gezeichnet | gezeichnet lassen – Färbung, Fleck und Streifenfarbe werden berechnet | – |
| – | Fettfleckprobe | – | – | nichts zu ersetzen | – |
| – | Traubenzucker-Teststreifen | – | – | nichts zu ersetzen | – |
| – | Lebensmittel-Detektiv | – | – | nichts zu ersetzen | – |
| – | Brennwert vergleichen | – | – | nichts zu ersetzen | – |
| – | Üben: 12 Aufgaben | – | – | nichts zu ersetzen | – |

### Nanomaterialien (nanomaterialien)

Übersichtsbild: noch keins · Fotos bisher: 5 (`lotusblatt`, `diamant`, `graphit`, `sonnencreme`, `schnelltest`; Ablage `src/assets/sims/nanomaterialien/`) · bisher nie inventarisiert, mit Runde 20 vollständig erfasst

Sonst Würfelmodell, Teilchenlupen, Kristallmodelle (Graphen, Nanoröhre, Fulleren C₆₀), Stromkreis, Diagramme, Ampel und Balken.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei |
|---|---|---|---|---|---|
| – | Lotus-Effekt, Kachel „Lotusblatt“ | Lotusblatt | Foto (`lotusblatt`) | bleibt | – |
| – | Kohlenstoff, Kacheln „Diamant“, „Graphit“ | Diamant, Graphit | Foto (`diamant`, `graphit`) | bleibt | – |
| – | Chancen und Risiken, Kacheln „Sonnencreme“, „Schnelltest“ | Tube, Teststreifen | Foto (`sonnencreme`, `schnelltest`) | bleibt | – |
| – | Würfel teilen | Würfel, Oberflächenskala | gezeichnet | gezeichnet lassen – Geometrie, Teilungsschritte werden berechnet | – |
| – | Lotus-Effekt | Wassertropfen, Oberflächenstreifen, Lupe | gezeichnet | gezeichnet lassen – Tropfenform und Neigung werden berechnet | – |
| – | Kohlenstoff, Kacheln „Graphen“, „Nanoröhre“, „Fulleren C₆₀“ | Strukturmodelle | gezeichnet | gezeichnet lassen – Moleküle und Gitter | – |
| – | Kohlenstoff / Strom an | Stromkreis mit Batterie, Graphitstab, Lampe | gezeichnet | gezeichnet lassen – Lampe leuchtet nur bei leitender Modifikation (berechnet) | – |
| – | Gold-Farbe | Goldsalz-Lösung im Glas | gezeichnet | gezeichnet lassen – Farbe hängt von der Teilchengröße ab | – |
| – | Gold-Farbe / Lupe | Teilchenbild | gezeichnet | gezeichnet lassen | – |
| – | Chancen und Risiken | Ampel, Balken, Wege (Haut/Lunge/Abwasser) | gezeichnet | gezeichnet lassen – Anzeigen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Chancen und Risiken, Kachel „Sonnenspray“ (Bogen 02) | Sonnenspray-Flasche | Symbol | ersetzen (Kachel „Sonnencreme“ ist schon Foto) | `sonnenspray.webp` |
| 2 | Kachel „Socken“ | Sportsocken | Symbol | ersetzen | `sportsocken.webp` |
| 3 | Kachel „Tennisschläger“ | Tennisschläger | Symbol | ersetzen – **Kopie statt neuem Foto** | Kopie `diagramme/tennis.webp` (224 × 256, Schläger mit Ball) |
| 4 | Kachel „Pulver (Fabrik)“ | schwarzes Nanoröhren-Pulver | Symbol | ersetzen, Warnhinweis bleibt Text | `nanoroehren-pulver.webp` |
| 5 | Gold-Farbe, „Gold am Stück“ (Bogen 01) | Goldbarren | gezeichnet (Trapez, `bw ≤ 90`, `bh = 0,38 · bw`, also 2,6 : 1) | ersetzen, Beschriftung bleibt | `goldbarren.webp` (640 × 256 = 2,5 : 1 passt) |
| 6 | Lotus-Effekt, Kachel „Wachs“ (Bogen 00) | Wachsblock | Profil mit Tropfen | ersetzen – **Kopie statt neuem Foto** | Kopie `stoffeigenschaften/probe-wachs.webp` |
| 7 | Lotus-Effekt, Kachel „Nano-Textil“ | Regenjackenstoff mit Tropfen | Profil mit Tropfen | ersetzen; „Glas“ bleibt gezeichnet | `nano-textil.webp` |

### Nernst-Gleichung und Konzentrationszellen (nernst)

Übersichtsbild: `docs/chemie/inventur/nernst.webp` · Fotos bisher: 9 (`bench`, `voltmeter`, `zn`, `cu`, `ag`, `fe`, `ni`, `pb`, `pt`)

Sonst Diagramme und Teilchenlupe.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | alle Ansichten | Laborbank, Spannungsmessgerät, Elektroden (Zn, Cu, Ag, Fe, Ni, Pb, Pt) | Foto (`bench`, `voltmeter`, `zn`, `cu`, `ag`, `fe`, `ni`, `pb`, `pt`) | bleibt | – |
| – | alle Ansichten | Bechergläser mit Lösung, Salzbrücke, Wasserstoffelektrode, Widerstand | gezeichnet | gezeichnet lassen – Lösungsfarbe hängt von der Konzentration ab; Salzbrücke wie in `galvanische-zelle` | – |
| – | Halbzelle | – | – | nichts zu ersetzen | – |
| – | Konzentrationszelle | – | – | nichts zu ersetzen | – |
| – | Zelle | – | – | nichts zu ersetzen | – |
| – | pH | – | – | nichts zu ersetzen | – |
| – | Löslichkeit | – | – | nichts zu ersetzen | – |

### Neutralisation (neutralisation)

Übersichtsbild: `docs/chemie/inventur/neutralisation.webp` · Fotos bisher: 0

Sonst Teilchenbilder, Gleichungen und Diagramm.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Säure zur Lauge geben | Bürette, Erlenmeyerkolben mit Indikator, Thermometer | gezeichnet | gezeichnet lassen – Füllstand, Farbe und Temperatur werden berechnet | – |
| – | Was passiert mit den Teilchen? | – | – | nichts zu ersetzen | – |
| – | Welches Salz entsteht? | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Nukleophile Substitution (SN1/SN2) (nukleophile-substitution)

Übersichtsbild: `docs/chemie/inventur/nukleophile-substitution.webp` · Fotos bisher: 2 (`abzug`, `tropfflasche`) · angelegt, Datei fehlt: `staender`, `wasserbad`, `polarimeter`

Mechanismus, Kinetik und Einflüsse sind Modelle und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch: Silbernitrat-Probe | Abzug (Hintergrund), Tropfflasche | Foto (`abzug`, `tropfflasche`) | bleibt | – |
| 1 | Versuch: Silbernitrat-Probe | Reagenzglasständer aus Holz | gezeichnet (Schlüssel `staender` angelegt, Datei fehlt) | ersetzen – Holzständer-Foto gibt es schon | Kopie aus `src/assets/sims/korrosion/staender.webp` |
| 2 | Versuch: Silbernitrat-Probe / Wasserbad an | Wasserbad (Glaswanne mit Wasser) | gezeichnet (Schlüssel `wasserbad` angelegt, Datei fehlt) | ersetzen – Glaswanne mit fester Wasserhöhe; Dampf bleibt gezeichnet | `wasserbad.webp` |
| 3 | Stereochemie: Walden-Umkehr | Polarimeter (Röhrengerät) | gezeichnet (Schlüssel `polarimeter` angelegt, Datei fehlt) | ersetzen – Schulpolarimeter als Foto; die beiden Drehskalen darunter bleiben gezeichnet | `polarimeter.webp` |
| – | Versuch: Silbernitrat-Probe | Reagenzgläser, Stoppuhr | gezeichnet | gezeichnet lassen – Trübung und Zeit werden berechnet | – |
| – | Mechanismus: SN2 und SN1 | – | – | nichts zu ersetzen | – |
| – | Kinetik: Geschwindigkeitsgesetz | – | – | nichts zu ersetzen | – |
| – | Einflüsse: SN1 oder SN2? (erhöhtes Niveau) | – | – | nichts zu ersetzen | – |
| – | Stereochemie: Walden-Umkehr (erhöhtes Niveau) | – | – | nichts zu ersetzen | – |
| – | Üben: 14 Aufgaben | – | – | nichts zu ersetzen | – |

### Orbitalmodell und Hybridisierung (orbitalmodell)

Übersichtsbild: `docs/chemie/inventur/orbitalmodell.webp` · Fotos bisher: 0

Nur Orbitalmodelle, Energieschemata und Diagramme – nichts zu ersetzen.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Orbitale | – | – | nichts zu ersetzen | – |
| – | Besetzung | – | – | nichts zu ersetzen | – |
| – | Selbst besetzen | – | – | nichts zu ersetzen | – |
| – | Hybridisierung | – | – | nichts zu ersetzen | – |
| – | σ und π | – | – | nichts zu ersetzen | – |
| – | MO-Schema | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Oxidation von Alkoholen: Aldehyde und Ketone (oxidation-alkohole)

Übersichtsbild: `docs/chemie/inventur/oxidation-alkohole.webp` · Fotos bisher: 0

Sonst Strukturformeln, Modelle und Steckbriefe.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Oxidation mit Kupferoxid / Nachweis von Aldehyden | Reagenzglas mit Kupferdrahtnetz, Reagenzglas im Wasserbad | gezeichnet | gezeichnet lassen – Drahtfarbe (schwarz/kupferrot), Lösungsfarbe und Silberspiegel werden berechnet | – |
| – | Nachweis von Aldehyden | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Oxidationszahlen und Redoxgleichungen (oxidationszahlen)

Übersichtsbild: `docs/chemie/inventur/oxidationszahlen.webp` · Fotos bisher: 9 (`permanganate`, `dichromate`, `copperNitric`, `zincCopper`, `sodiumChlorine`, `bleach`, `thermite`, `peroxide`, `magnetite`)

Sonst Formeln, Oxidationszahl-Leitern und Strukturformeln.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Regeln / Leiter / Gleichung | Kaliumpermanganat, Wasserstoffperoxid, Magnetit, Chrom- und Eisenstufen, Natrium in Chlor, Bleichlauge, Thermit u. a. | Foto (`permanganate`, `dichromate`, `copperNitric`, `zincCopper`, `sodiumChlorine`, `bleach`, `thermite`, `peroxide`, `magnetite`) | bleibt | – |
| 1 | Regeln / Fe³⁺ (Eisen(III)-Ion) | Reagenzglas mit gelbbrauner Eisen(III)-Lösung | gezeichnet | ersetzen – fester Inhalt; passt zu den Fotos der anderen Teilchen | `eisen3-loesung.webp` |
| 2 | Leiter / Kupfer (Cu) | Farben der Stufen: Kupferpulver, Kupfer(I)-oxid, Kupfer(II)-Lösung | gezeichnet | ersetzen – wie bei Mangan, Chrom und Eisen ein Foto der drei Stufen; Beschriftung bleibt darunter | `kupfer-stufen.webp` |
| 3 | Gleichung / Schwefelwasserstoff und Schwefeldioxid | Reagenzglas vorher/nachher (gelber Schwefel) | gezeichnet | ersetzen – wie bei den anderen Reaktionen ein Foto: Reagenzglas mit gelber Schwefeltrübung | `schwefel-truebung.webp` |
| – | Struktur | – | – | nichts zu ersetzen | – |
| – | Übung | – | – | nichts zu ersetzen | – |

#### Runde 20

Braucht eine Karte „Farben der Stufen“ auch für S, Cl, N (gibt es bisher nur bei Mn, Cr, Fe, Cu).

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Leiter, Schwefel | Schwefelpulver | keine Karte | ergänzen | Kopie `hess/schwefel.webp` |
| 2 | Leiter, Chlor | Chlor im Kolben | keine Karte | ergänzen | Kopie `hess/chlor.webp` |
| 3 | Leiter, Stickstoff (Bogen 03, Nr. 075) | Kolben mit NO₂ | gezeichneter Tropfen | ergänzen | `no2-kolben.webp` |

### Interaktives Periodensystem (periodensystem)

Übersichtsbild: `docs/chemie/inventur/periodensystem.webp` · Fotos bisher: 0

Sonst Periodentafel, Schalenmodelle und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| 1 | Elementfamilien / Edelgase | Gasentladungsröhren He, Ne, Ar, Kr, Xe (leuchtend) | gezeichnet | ersetzen – je ein Foto einer leuchtenden Röhre (Farbe ist fest je Gas); Auswahlrahmen und Rn-Platzhalter bleiben gezeichnet | `edelgasroehre-helium.webp`, `edelgasroehre-argon.webp`, `edelgasroehre-krypton.webp`, `edelgasroehre-xenon.webp`; Neon: Kopie aus `src/assets/sims/schalenmodell/neonroehre.webp` |
| 2 | Elementfamilien / Halogene | Glasampullen mit Fluor, Chlor, Brom, Iod | gezeichnet | ersetzen – fester Inhalt je Element (blassgelbes Gas, gelbgrünes Gas, rotbraune Flüssigkeit, violette Kristalle); Auswahlrahmen bleibt gezeichnet | `ampulle-fluor.webp`, `ampulle-chlor.webp`, `ampulle-brom.webp`, `ampulle-iod.webp` |
| – | Elementfamilien / Alkalimetalle | Becherglas „Natrium + Wasser“ | gezeichnet | gezeichnet lassen – Färbung und Reaktion hängen vom gewählten Metall ab | – |
| – | Tafel: alle 118 Elemente | – | – | nichts zu ersetzen | – |
| – | Aufbau: Schalen füllen sich | – | – | nichts zu ersetzen | – |
| – | Trends: Eigenschaften im Vergleich | – | – | nichts zu ersetzen | – |
| – | Merkhilfen: Ionen, Salze, Eselsbrücken | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Elementfamilien, Edelgase, Neon (Bogen 02, Nr. 019) | Neon-Röhre, leuchtend | gezeichnet (Wandschild 4 : 3 aus Runde 19 passt nicht) | ersetzen – gleiche Reihe wie He, Ar, Kr, Xe: `drawTubes` beschneidet links und rechts je 16 % und skaliert auf die Höhe; nur Schlüssel `'roehre-Ne'` in `index.ts` ergänzen | `edelgasroehre-neon.webp` (128 × 768, deckend schwarz, wie Runde 19 Nr. 46–49) |

### pH-Wert (ph-wert)

Übersichtsbild: `docs/chemie/inventur/ph-wert.webp` · Fotos bisher: 1 (`meter`)

Sonst pH-Skala, Teilchenbilder und Kurven.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Lösung messen | pH-Messgerät | Foto (`meter`) | bleibt; Anzeige bleibt gezeichnet | – |
| 1 | Lösung messen | pH-Elektrode (Glaselektrode mit Kabel) | gezeichnet | ersetzen – fester Gegenstand, steht in der Lösung; Kabel kann gezeichnet bleiben | `ph-elektrode.webp` |
| – | Lösung messen / Verdünnungsreihe | Becherglas mit Universalindikator, Reagenzgläser der Verdünnungsreihe | gezeichnet | gezeichnet lassen – Indikatorfarbe wird berechnet | – |
| – | Verdünnungsreihe | – | – | nichts zu ersetzen | – |
| – | Wasser und Temperatur | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

Priorität: niedrig.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Lösung messen, Skala mit Alltagsstoffen (Bogen 00, Nr. 000–003) | Zitronensaft, Cola, Milch, Seifenlauge, Salmiakreiniger, Kaffee | nur Text (drei versetzte Zeilen, dicht) | ergänzen nur als eigene Fotoreihe unter den Beschriftungen, nicht dazwischen | Kopie `saeuren-laugen/zitronensaft.webp`, `saeuren-laugen/cola.webp`, `naehrstoffe/milch.webp`, `saeuren-laugen/fluessigseife.webp`, `saeuren-laugen/salmiakreiniger.webp`; neu `kaffee.webp` |

### Elektronegativität und Polarität (polaritaet)

Übersichtsbild: `docs/chemie/inventur/polaritaet.webp` · Fotos bisher: 0

Sonst Molekülmodelle, EN-Tabelle und Skalen.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| 1 | Strahl | Kunststoffstab (negativ) bzw. ungeladener Stab | gezeichnet | ersetzen – Stab-Foto aus der Physik gibt es schon; Ladung und Beschriftung bleiben gezeichnet | Kopie aus `src/assets/sims/ladungen-coulomb/pvc-stab.webp` |
| – | Strahl | Bürette mit Wasserstrahl, Becherglas | gezeichnet | gezeichnet lassen – Ablenkung des Strahls wird berechnet | – |
| – | Bindung | – | – | nichts zu ersetzen | – |
| – | EN-Tabelle | – | – | nichts zu ersetzen | – |
| – | Molekül | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Polykondensation und Polyaddition (polykondensation)

Übersichtsbild: `docs/chemie/inventur/polykondensation.webp` · Fotos bisher: 1 (`flasche`)

Sonst Strukturformeln, Teilchenbilder und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Bausteine und Verknüpfung / PET | PET-Flasche | Foto (`flasche`) | bleibt | – |
| 1 | Bausteine und Verknüpfung / PA 6, Beispiele PA 6,6, PLA, PU | Kennbild des Kunststoffs: Zahnrad (PA 6), Strumpf (PA 6,6), Becher (PLA), Schaumstoff (PU) | gezeichnet (Symbol) | ersetzen – Alltagsgegenstand aus dem Kunststoff, wie bei PET schon als Foto | `kunststoff-pa6.webp`, `kunststoff-pa66.webp`, `kunststoff-pla.webp`, `kunststoff-pu.webp` |
| – | Versuch: Nylonseiltrick / Gleichgewicht | Becherglas mit zwei Schichten, Destillationsaufbau mit Heizpilz | gezeichnet | gezeichnet lassen – Faden, Füllstände und Restwasser werden berechnet | – |
| – | Stufenwachstum im Teilchenbild | – | – | nichts zu ersetzen | – |
| – | Gleichgewicht: Wasser entfernen | – | – | nichts zu ersetzen | – |
| – | Üben: 12 Aufgaben | – | – | nichts zu ersetzen | – |

### Polymerisation (polymerisation)

Übersichtsbild: `docs/chemie/inventur/polymerisation.webp` · Fotos bisher: 5 (`heizruehrer`, `ethen`, `propen`, `vinylchlorid`, `styrol`)

Sonst Strukturformeln, Mechanismus, Teilchenbilder und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Monomer und Polymer / Versuch | Kennbilder PE, PP, PVC, PS; Heizrührer | Foto (`ethen`, `propen`, `vinylchlorid`, `styrol`, `heizruehrer`) | bleibt | – |
| 1 | Monomer und Polymer / Tetrafluorethen → PTFE | Kennbild PTFE: beschichtete Pfanne | gezeichnet (Symbol) | ersetzen – Alltagsgegenstand wie bei den anderen Kunststoffen | `kunststoff-ptfe.webp` |
| 2 | Monomer und Polymer / Methylmethacrylat → PMMA | Kennbild PMMA: Acrylglasplatte | gezeichnet (Symbol) | ersetzen – Alltagsgegenstand wie bei den anderen Kunststoffen | `kunststoff-pmma.webp` |
| – | Versuch: Styrol wird fest | Wasserbad mit Reagenzglas und Thermometer, Uhr | gezeichnet | gezeichnet lassen – Zustand der Probe, Temperatur und Zeit werden berechnet | – |
| – | Mechanismus: Start, Wachstum, Abbruch | – | – | nichts zu ersetzen | – |
| – | Kettenwachstum im Teilchenbild | – | – | nichts zu ersetzen | – |
| – | Üben: 12 Aufgaben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Monomer und Polymer, MMA → PMMA (Bogen 00, Nr. 005) | rote Rückleuchten-Abdeckung aus Acrylglas | gezeichnet (hellblaue Platte; Runde-19-Foto einer klaren Platte war kaum sichtbar) | ersetzen – Kartentext nennt „Rücklichter“ (`model.ts` Z. 110); Feld `min(0,4 · w, 130) × 56…80` px, `drawImageFit` „contain“, wie PTFE/PVC; Schlüssel `mma` in `images` ergänzen | `kunststoff-pmma.webp` (384 × 384, neu, ersetzt Runde 19 Nr. 59) |

### Aminosäuren und Proteine (proteine)

Übersichtsbild: `docs/chemie/inventur/proteine.webp` · Fotos bisher: 0

Sonst Strukturformeln, Kettenmodelle und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Nachweise | Reagenzgläser mit Eiklar, Gelatine, Glycin, Stärke, Wasser | gezeichnet | gezeichnet lassen – Farbe ist das Ergebnis je Probe und Nachweis (15 Kombinationen) | – |
| – | Aminosäuren und pH | – | – | nichts zu ersetzen | – |
| – | Peptidbindung | – | – | nichts zu ersetzen | – |
| – | Proteinstruktur | – | – | nichts zu ersetzen | – |
| – | Denaturierung | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Nachweise, Proben unter den Reagenzgläsern (Bogen 02, Nr. 047; Bogen 03) | Eiklar, Gelatine, Stärke, Wasser | nur Text | ergänzen; Glasfarben bleiben gezeichnet; Glycin ohne Foto | `eiklar.webp`, `gelatine.webp`, `staerke.webp`, Kopie `naehrstoffe/wasser.webp` |

### Puffer und Henderson-Hasselbalch (puffer)

Übersichtsbild: `docs/chemie/inventur/puffer.webp` · Fotos bisher: 0

Sonst Teilchenkärtchen und Kurven.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| 1 | Versuch | pH-Elektroden in Wasser und Puffer | gezeichnet | ersetzen – gleiche pH-Elektrode wie in `ph-wert`; Anzeigen bleiben gezeichnet | `ph-elektrode.webp` |
| – | Versuch | Bechergläser mit Indikator, Tropftrichter, pH-Anzeigen | gezeichnet | gezeichnet lassen – Farbe und pH-Wert werden berechnet | – |
| – | Pufferkurve | – | – | nichts zu ersetzen | – |
| – | Henderson-Hasselbalch | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Radikalische Substitution (radikalische-substitution)

Übersichtsbild: `docs/chemie/inventur/radikalische-substitution.webp` · Fotos bisher: 5 (`abzug`, `stativ`, `lampe`, `alufolie`, `loesemittel`)

Sonst Mechanismus, Energiediagramme und Balken.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Kettenreaktion / Versuch / Mehrfachsubstitution | Abzug, Stative, Lampe, Alufolie, Lösemittelflaschen | Foto (`abzug`, `stativ`, `lampe`, `alufolie`, `loesemittel`) | bleibt | – |
| – | Versuch: Heptan und Brom | Reagenzgläser mit Bromlösung, feuchtes Indikatorpapier | gezeichnet | gezeichnet lassen – Entfärbung und Papierfarbe werden berechnet | – |
| – | Kettenreaktion: Teilchen und Licht | Reaktionsgefäß mit Teilchen, Lichtkegel | gezeichnet | gezeichnet lassen – Teilchenbild und Licht | – |
| – | Mechanismus: Schritt für Schritt | – | – | nichts zu ersetzen | – |
| – | Energetik und Licht | – | – | nichts zu ersetzen | – |
| – | Selektivität (erhöhtes Niveau) | – | – | nichts zu ersetzen | – |
| – | Mehrfachsubstitution | – | – | nichts zu ersetzen | – |
| – | Üben: 14 Aufgaben | – | – | nichts zu ersetzen | – |

### Radioaktivität (radioaktivitaet)

Neu (Nr. 93 der Planung, PR #696). Übersichtsbild: – (Screenshots der Prüfung Runde 21) · Fotos bisher: 3 (`papier`, `uranerz`, `wuerfel`, alle Kopien); angelegt, Datei fehlt: `zaehlrohr`, `aluplatte`, `bleiblock`, `holzkohle` (Runde 20 Nr. 66–69).

#### Runde 21

**Stand: eingebaut (PR #725)** – Nr. 1–3 (`holzbalken`, `leinenstoff`, `mammutknochen`, Zuordnung `SAMPLE_IMAGE`) und Nr. 13 (`wuerfel-blank.webp` statt Kopie `wuerfel.webp`, Seitenverhältnis wird erhalten).

Steckbrief, `index.ts` (`images`, 7 Schlüssel) und `docs/BILDER.md` nennen dieselben sieben Bilder; alle Schlüssel werden gezeichnet. Fläche: Bildfläche in CSS-Pixeln bei 1360 / 390 px Breite (ca.).

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Fläche | Vorschlag | Datei (Runde 21) |
|---|---|---|---|---|---|---|
| 1 | Kerne und Isotope | Nuklidkarte, Kernbild, Kernsymbol | gezeichnet | – | gezeichnet lassen (Modell) | – |
| 2 | Strahlung und Zerfall, Uran-238 | Uranerz (Pechblende) | Foto `uranerz` (Kopie `atombau/uranerz.webp`, 800 × 600, **deckend**, Steckbrief sagt „transparent“) | 66 × 50 fest, runde Ecken | bleibt; nur bei Uran-238 und ab 120 px Kartenhöhe | – |
| 3 | Strahlung und Zerfall, Abschirmung | Papier | Foto `papier` (Kopie `farben/papier.webp`, 384 × 384, Papierstapel) | 28 × 28 / 56 × 58 | bleibt | – |
| 4 | Strahlung und Zerfall, Abschirmung | Aluminiumplatte | gezeichnet (hellgraues Rechteck) | 73 × 28 / 56 × 58 | ersetzen | Runde 20 Nr. 66–69: `aluplatte.webp`, geliefert im Hochformat, eingebaut (PR #696); mit Kachel-Mindesthöhe 70 px passend |
| 5 | Strahlung und Zerfall, Abschirmung | Bleiblock | gezeichnet (dunkelgraues Rechteck) | 73 × 28 / 56 × 58 | ersetzen | Runde 20 `bleiblock.webp`, geliefert im Hochformat, eingebaut (PR #696); mit Kachel-Mindesthöhe 70 px passend |
| 6 | Strahlung und Zerfall, Abschirmung | Zählrohr | gezeichnet: graues Rechteck mit orangem Stäbchen, **nicht erkennbar** (`devices.ts` Z. 415–431) | 62 × 44 / 118 × 84 | ersetzen, Ziffern bleiben gezeichnet (Anzeige daneben) | Runde 20 `zaehlrohr.webp`, Priorität hoch |
| 7 | Strahlung und Zerfall, Abschirmung | Präparat, Strahlen, Platte im Strahlengang, Zählrohr-Ende | gezeichnet | – | gezeichnet lassen (Strahlen berechnet) | – |
| 8 | Halbwertszeit, Teil-Kacheln | Würfel, Kurve, Kreuz | gezeichnet bzw. Würfelfoto | ca. 30 × 30 | bleibt | – |
| 9 | Halbwertszeit, Würfelmodell | Würfel (bis 400) | Foto `wuerfel` (Kopie `gesetz-grosse-zahlen/wuerfel.webp`, 338 × 312, schräg), Augen und Kreuz gezeichnet | ca. 26 × 26 je Würfel | bleibt; Seitenverhältnis erhalten (jetzt ins Quadrat gestreckt, ≈ 8 %); optional Würfel genau von vorn | Runde 21 Nr. 13 `wuerfel-blank.webp` (optional) |
| 10 | Halbwertszeit, Altersbestimmung | Holzkohle | gezeichnet (drei dunkle Quadrate) | 68 × 50 / 60 × 45 | ersetzen | Runde 20 `holzkohle.webp` |
| 11 | Halbwertszeit, Altersbestimmung | Holzbalken | gezeichnet (oranger Kasten mit Kreis) | 68 × 50 / 60 × 45 | ersetzen (Reihe einheitlich) | Runde 21 Nr. 1 `holzbalken.webp` |
| 12 | Halbwertszeit, Altersbestimmung | Leinenstoff | gezeichnet (beiges Band) | 68 × 50 / 60 × 45 | ersetzen | Runde 21 Nr. 2 `leinenstoff.webp` |
| 13 | Halbwertszeit, Altersbestimmung | Mammut-Knochen | gezeichnet (Knochen-Umriss) | 68 × 50 / 60 × 45 | ersetzen | Runde 21 Nr. 3 `mammutknochen.webp` |
| 14 | Halbwertszeit, Medizin | Tc-99m, F-18, I-131 | Textkacheln | – | gezeichnet lassen (Nuklide, kein Alltagsgegenstand; keine Fotos von Patienten oder Geräten mit Strahlenzeichen) | – |
| 15 | Üben | – | – | – | nichts zu ersetzen | – |

Befunde:
- Abschirmungskacheln sind bei 1360 px zu flach (Kachel ca. 85 × 54, Bildfläche 28 px hoch). Hochformate (Runde 20: 1 : 2 und 3 : 4) würden noch schmaler; daher quadratisch bestellen und die Mindesthöhe in `scene-zerfall.ts` Z. 586 auf etwa 70 px anheben.
- Ersatzgrafik Zählrohr (Nr. 6) ist der deutlichste Mangel der Simulation; bis zur Lieferung von `zaehlrohr.webp` erkennt man kein Gerät.
- Steckbrief: `uranerz` ist deckend, nicht transparent. Titelbild-Hinweis in Steckbrief und `docs/BILDER.md` („Nuklidkarte mit Zählrohr und Uranerz“) weicht von Runde 17 Nr. 45 ab (Laborbank, Zählrohr, Pechblende, Papier, Aluminium, Blei) – Runde 17 passt; Hinweis angeglichen (PR #722), Titelbild eingebaut.
- Fest verdrahtete Farben in der Ersatzgrafik (`'#ffffff'`, `'#c9d1da'`, `'#59616d'` in `scene-zerfall.ts` Z. 602, `'#2a303a'` in `scene-halbwert.ts` Z. 223) statt `ctx.theme` – nebenbei, kein Bildthema.

### Reaktionsgeschwindigkeit und Geschwindigkeitsgesetz (reaktionsgeschwindigkeit)

Übersichtsbild: `docs/chemie/inventur/reaktionsgeschwindigkeit.webp` · Fotos bisher: 2 (`balance`, `stopwatch`) · angelegt, Datei fehlt: `syringe`

Sonst Teilchenbilder, Kurven und Tabellen.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch: Geschwindigkeit messen | Digitalwaage, Stoppuhr | Foto (`balance`, `stopwatch`) | bleibt; Anzeigen bleiben gezeichnet | – |
| 1 | Versuch: Geschwindigkeit messen (Gasvolumen) | Kolbenprober (Glasspritze 100 mL) | gezeichnet (Schlüssel `syringe` angelegt, Datei fehlt) | ersetzen – gleicher Kolbenprober wie in `katalyse`; Kolbenstellung und Skala bleiben gezeichnet | `kolbenprober.webp` |
| – | Versuch: Geschwindigkeit messen | Erlenmeyerkolben mit Säure und Probe, Bechergläser über dem Kreuz | gezeichnet | gezeichnet lassen – Füllung, Gasentwicklung und Trübung werden berechnet | – |
| – | Mittlere und momentane Geschwindigkeit | – | – | nichts zu ersetzen | – |
| – | Teilchen: Warum wirken die Faktoren? | – | – | nichts zu ersetzen | – |
| – | Geschwindigkeitsgesetz und Ordnung | – | – | nichts zu ersetzen | – |
| – | Üben: 14 Aufgaben | – | – | nichts zu ersetzen | – |

### Reaktionsgleichungen aufstellen (reaktionsgleichung)

Übersichtsbild: `docs/chemie/inventur/reaktionsgleichung.webp` · Fotos bisher: 0

Nur Formeln, Teilchenbilder und Balken – nichts zu ersetzen.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Ausgleichen | – | – | nichts zu ersetzen | – |
| – | Schritt für Schritt | – | – | nichts zu ersetzen | – |
| – | Koeffizient oder Index? | – | – | nichts zu ersetzen | – |
| – | Eigene Gleichung prüfen | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

Priorität: niedrig.

Freie Fläche links und rechts neben der Gleichung (Bogen 00).

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Ausgleichen, Magnesium / Na + Cl₂ / Kohlenstoff / Propan / Aluminium / Rost / Thermit | Alltagsbild zur Reaktion | nur Titel | ergänzen | Kopie `hess/magnesium.webp`, `oxidationszahlen/natrium-chlor.webp`, `farben/kohle.webp`, `erdoel/propangasflasche.webp`, `hess/aluminium.webp`, `hess/eisenoxid.webp`, `oxidationszahlen/thermit.webp` |
| 2 | Ausgleichen, Silberoxid zersetzen | Silberoxid-Pulver | nur Titel | ergänzen | `silberoxid.webp` (gleiche Datei wie chemische-reaktion) |

### Redoxreaktion als Elektronenübergang (redox-elektronen)

Übersichtsbild: `docs/chemie/inventur/redox-elektronen.webp` · Fotos bisher: 1 (`bunsenbrenner`)

Sonst Teilchenbilder, Waage der Elektronen und Gleichungen.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Reaktion (Versuch) | Gasbrenner | Foto (`bunsenbrenner`) | bleibt | – |
| – | Reaktion (Versuch) | kleine Versuchsskizzen: Standzylinder mit Verbrennungslöffel, Magnesiumband, Kupferblech in der Flamme, Gemisch im Reagenzglas | gezeichnet | gezeichnet lassen – Verbrennung, Glühen und Farbwechsel laufen als Animation | – |
| – | Metall in Salzlösung | Zinkblech, Eisennagel, Kupferblech in Salzlösung | gezeichnet | gezeichnet lassen – Kupferbelag und Lösungsfarbe wachsen mit der Zeit | – |
| – | Reaktion | – | – | nichts zu ersetzen | – |
| – | Ausgleichen | – | – | nichts zu ersetzen | – |
| – | Vergleich | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Redoxreihe der Metalle (redoxreihe)

Übersichtsbild: `docs/chemie/inventur/redoxreihe.webp` · Fotos bisher: 1 (`bunsenbrenner`)

Versuchsmatrix: Tüpfelplatte als Schema.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Metall und Metalloxid | Gasbrenner | Foto (`bunsenbrenner`) | bleibt | – |
| 1 | Metalle in Säure | Kolbenprober (Gas im Kolbenprober) | gezeichnet | ersetzen – gleicher Kolbenprober wie in `katalyse`; Kolbenstellung bleibt gezeichnet | `kolbenprober.webp` |
| – | Metall in Salzlösung / Metalle in Säure / Metall und Metalloxid | Metallstreifen im Becherglas, Reagenzgläser mit Säure, Reagenzglas mit Oxidgemisch | gezeichnet | gezeichnet lassen – Belag, Lösungsfarbe, Gasblasen und Glühen werden berechnet | – |
| – | Redoxreihe: Versuchsmatrix | – | – | nichts zu ersetzen | – |
| – | Üben: 12 Aufgaben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Metall in Salzlösung, alle Metalle (Bogen 00, 01, 05) | Metallstreifen | grauer Balken | ersetzen – Streifen ca. 30 × 140 px, Foto 96 × 512 passt. **Bedingung:** Der eingetauchte Teil wird weiter auf die berechnete Breite `pw · thin` gezeichnet (`scene-blech.ts` Z. 105–114, Foto dort schmaler ziehen); Belag, Silberbaum und Al-Oxidrand bleiben gezeichnet darüber | Kopie `spannungsreihe/blech-magnesium.webp`, `blech-aluminium.webp`, `blech-zink.webp`, `blech-eisen.webp`, `blech-kupfer.webp`, `blech-silber.webp` |

### Redoxtitration (redoxtitration)

Übersichtsbild: `docs/chemie/inventur/redoxtitration.webp` · Fotos bisher: 10 (`bench`, `endpoint`, `ferroin`, `starch`, `tablets`, `juice`, `peroxide`, `oxalic`, `bleach`, `winkler`)

Sonst Kurven, Teilchenlupe und Rechenschritte.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch / Rechnung | Laborbank, Umschlagfotos, Proben (Tabletten, Saft, Peroxid, Oxalsäure, Bleichlauge, Winkler-Probe) | Foto (`bench`, `endpoint`, `ferroin`, `starch`, `tablets`, `juice`, `peroxide`, `oxalic`, `bleach`, `winkler`) | bleibt | – |
| 1 | Versuch | Stativ mit Bürettenklemme | gezeichnet | ersetzen – Stativfoto gibt es schon; Bürette bleibt gezeichnet | Kopie aus `src/assets/sims/eliminierung/stativ.webp` |
| 2 | Versuch | Magnetrührer unter dem Erlenmeyerkolben | gezeichnet | ersetzen – Magnetrührer-Foto gibt es schon | Kopie aus `src/assets/sims/kalorimetrie/magnetruehrer.webp` |
| – | Versuch | Bürette, Erlenmeyerkolben, Spannungsmessgerät mit Elektroden | gezeichnet | gezeichnet lassen – Füllstand, Farbe und Anzeige werden berechnet | – |
| – | Kurve | – | – | nichts zu ersetzen | – |
| – | Teilchen | – | – | nichts zu ersetzen | – |
| – | Rechnung | – | – | nichts zu ersetzen | – |
| – | Übung | – | – | nichts zu ersetzen | – |

### Rotkohlsaft als Anzeiger (rotkohl)

Übersichtsbild: `docs/chemie/inventur/rotkohl.webp` · Fotos bisher: 6 (`zitronensaft`, `essig`, `sprudelwasser`, `natron`, `fluessigseife`, `salmiakreiniger`) · angelegt, Datei fehlt: `rotkohl`

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Prüfen / Teststreifen / Zutropfen | Zitronensaft, Essig, Sprudelwasser, Natron, Seife, Reiniger | Foto (`zitronensaft`, `essig`, `sprudelwasser`, `natron`, `fluessigseife`, `salmiakreiniger`) | bleibt | – |
| 1 | Prüfen (Auswahlleiste und Szene) / Beispiel Kalkwasser | Flaschen für destilliertes Wasser, Salzwasser und Kalkwasser | gezeichnet | ersetzen – Laborflaschen-Foto gibt es schon; Gefahrensymbol und Beschriftung bleiben gezeichnet | Kopie aus `src/assets/sims/saeuren-laugen/laborflasche.webp` |
| 2 | Prüfen / Leitungswasser | Glas Leitungswasser | gezeichnet | ersetzen – Wasser-Foto aus Runde 16 (`naehrstoffe`) mitbenutzen | Runde 16 Nr. 191 mitbenutzen (`naehrstoffe/wasser.webp`) |
| 3 | Saft herstellen | Rotkohl (Viertel) | gezeichnet (Schlüssel `rotkohl` angelegt, Datei fehlt) | ersetzen – schon in Runde 16 bestellt | Runde 16 Nr. 201 mitbenutzen (`rotkohl/rotkohl.webp`) |
| – | Prüfen / Saft herstellen / Ordnen / Zutropfen / Detektiv | Reagenzgläser, Becherglas, Pipette, Teststreifen | gezeichnet | gezeichnet lassen – Farbe und Füllstand werden berechnet | – |
| – | Ordnen | – | – | nichts zu ersetzen | – |
| – | Teststreifen | – | – | nichts zu ersetzen | – |
| – | Zutropfen | – | – | nichts zu ersetzen | – |
| – | Detektiv | – | – | nichts zu ersetzen | – |
| – | Üben: 12 Aufgaben | – | – | nichts zu ersetzen | – |

### Saure und alkalische Lösungen, Indikatoren (saeuren-laugen)

Übersichtsbild: `docs/chemie/inventur/saeuren-laugen.webp` · Fotos bisher: 8 (`laborflasche`, `zitrone`, `essig`, `cola`, `mineral`, `natron`, `seife`, `ammoniak`)

Sonst Farbskalen und Teilchenlupe.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Lösungen testen | Flaschen und Alltagsprodukte (Laborflasche, Zitrone, Essig, Cola, Mineralwasser, Natron, Seife, Salmiak) | Foto (`laborflasche`, `zitrone`, `essig`, `cola`, `mineral`, `natron`, `seife`, `ammoniak`) | bleibt | – |
| – | Lösungen testen | Reagenzgläser mit Indikatoren, Halteleiste | gezeichnet | gezeichnet lassen – Indikatorfarben werden berechnet; die Halteleiste ist nur ein schmaler Balken über die ganze Breite | – |
| – | Indikatoren im Vergleich | – | – | nichts zu ersetzen | – |
| – | Was macht sauer, was alkalisch? | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Säurestärke und Protolyse (saeurestaerke)

Übersichtsbild: `docs/chemie/inventur/saeurestaerke.webp` · Fotos bisher: 0

Nur Teilchenbilder, pK_S-Leiter und Diagramme – nichts zu ersetzen.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Protonenübergang | – | – | nichts zu ersetzen | – |
| – | pK_S-Leiter | – | – | nichts zu ersetzen | – |
| – | Protolysegleichgewicht | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Schalenmodell (schalenmodell)

Übersichtsbild: `docs/chemie/inventur/schalenmodell.webp` · Fotos bisher: 3 (`flame`, `neon`, `lamp`)

Sonst Schalenmodelle, Energieleiter und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Schalen / Beispiele | Natriumflamme, Neonröhre, Natriumdampflampe | Foto (`flame`, `neon`, `lamp`) | bleibt | – |
| – | Ionisierung | – | – | nichts zu ersetzen | – |
| – | Trend | – | – | nichts zu ersetzen | – |
| – | Ionen | – | – | nichts zu ersetzen | – |
| – | Übung | – | – | nichts zu ersetzen | – |

### Elektrochemische Spannungsreihe (spannungsreihe)

Übersichtsbild: `docs/chemie/inventur/spannungsreihe.webp` · Fotos bisher: 14 (`bench`, `voltmeter`, `rack`, `dropper`, `zn`, `cu`, `ag`, `fe`, `ni`, `pb`, `sn`, `mg`, `al`, `pt`)

Reihe: Spannungsreihe als Skala.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Messen / Metalle / Halogene | Laborbank, Spannungsmessgerät, Reagenzglasständer, Tropfflasche, Elektroden | Foto (`bench`, `voltmeter`, `rack`, `dropper`, `zn`, `cu`, `ag`, `fe`, `ni`, `pb`, `sn`, `mg`, `al`, `pt`) | bleibt | – |
| – | Messen / Metalle / Halogene | Bechergläser, Salzbrücke, Reagenzgläser mit Lösung | gezeichnet | gezeichnet lassen – Lösungsfarbe, Belag und Schichten werden berechnet | – |
| – | Reihe | – | – | nichts zu ersetzen | – |
| – | Metalle | – | – | nichts zu ersetzen | – |
| – | Halogene | – | – | nichts zu ersetzen | – |

### Stoffeigenschaften (stoffeigenschaften)

Übersichtsbild: `docs/chemie/inventur/stoffeigenschaften.webp` · Fotos bisher: 15 (`balance`, `magnet`, `burner`, `battery`, `p_eisen`, `p_kupfer`, `p_aluminium`, `p_gold`, `p_kochsalz`, `p_zucker`, `p_schwefel`, `p_graphit`, `p_wachs`, `p_kalk`, `p_polyethylen`)

Stoffe vergleichen: Tabelle.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Probe untersuchen | Feste Proben (Eisen, Kupfer, Aluminium, Gold, Kochsalz, Zucker, Schwefel, Graphit, Wachs, Kalk, Polyethylen), Waage, Magnet, Brenner, Batterie | Foto (`p_*` → `probe-*.webp`, `balance`, `magnet`, `burner`, `battery`) | bleibt | – |
| – | Probe untersuchen | Flüssige Proben Wasser und Ethanol; geschmolzene oder zersetzte Proben | gezeichnet | gezeichnet lassen – Füllstand und Zustand (verdampft, geschmolzen, braun) werden berechnet | – |
| – | Stoffe vergleichen | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Stoffmenge und molare Masse (stoffmenge)

Übersichtsbild: `docs/chemie/inventur/stoffmenge.webp` · Fotos bisher: 1 (`balance`)

Sonst Teilchenlupe und Rechenwege.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Wiegen statt Zählen | Digitalwaage | Foto (`balance`) | bleibt; Anzeige bleibt gezeichnet | – |
| – | Wiegen statt Zählen / 1 mol im Vergleich | Stoffhäufchen auf der Waage, Würfel für 1 mol | gezeichnet | gezeichnet lassen – Menge und Würfelgröße werden aus Masse und Dichte berechnet | – |
| – | 1 mol im Vergleich | – | – | nichts zu ersetzen | – |
| – | Molare Masse aus der Formel | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Stoffe verändern sich (stoffumwandlung)

Übersichtsbild: `docs/chemie/inventur/stoffumwandlung.webp` · Fotos bisher: 1 (`kerze`) · angelegt, Datei fehlt: `eisenwolle`, `brausetablette`, `eiswuerfel`, `salz`

Teilchenbild: Modelle.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch / Kennzeichen / Beispiele | Kerze | Foto (`kerze`) | bleibt; Flamme bleibt gezeichnet | – |
| 1 | Versuch: Eisenwolle rostet / Kennzeichen / Beispiel | Eisenwolle (vorher grau) | gezeichnet (Schlüssel `eisenwolle` angelegt, Datei fehlt) | ersetzen – schon in Runde 16 bestellt; der Rost (rotbraun) bleibt gezeichnet | Runde 16 Nr. 197 mitbenutzen (`stoffumwandlung/eisenwolle.webp`) |
| 2 | alle Auswahlleisten / Brausetablette, Eis, Salz | Kärtchen Brausetablette, Eis, Salz | gezeichnet (Schlüssel `brausetablette`, `eiswuerfel`, `salz` angelegt, Dateien fehlen) | ersetzen – schon in Runde 16 bestellt; in der Szene bleiben Auflösen und Schmelzen gezeichnet | Runde 16 Nr. 198–200 mitbenutzen (`stoffumwandlung/brausetablette.webp`, `eiswuerfel.webp`, `salz.webp`) |
| 3 | Kennzeichen (Auswahlleiste) | Kärtchen „Glühlampe leuchtet“ | gezeichnet (Symbol) | ersetzen – Glühlampen-Foto gibt es schon; Leuchten bleibt gezeichnet | Kopie aus `src/assets/sims/galvanische-zelle/gluehlampe.webp` |
| 4 | Alltag sortieren | 12 Karten: Brot toasten, Butter schmilzt, Milch wird sauer, Zucker löst sich im Tee, Nagel rostet, Wasser kocht, Apfel wird braun, Papier zerreißen, Ei kochen, Saft verdünnen, Holz brennt, Fenster beschlägt | gezeichnet (Symbole) | ersetzen – fast alles wie bei `chemische-reaktion`: Toaster, Teebecher, Eisennagel als Kopie; Milch, Apfel, Apfelsaft, Holzspan aus Runde 16; Butter in der Pfanne, Kochtopf, gekochtes Ei aus Runde 19. Papier ist eine Kopie aus `farben`; neu nur das beschlagene Fenster | Kopie aus `src/assets/sims/stromwirkungen/toaster.webp`, `src/assets/sims/waermetransport/teebecher.webp`, `src/assets/sims/korrosion/eisennagel.webp`; Runde 16 Nr. 182, 176, 190, 193; `butter-pfanne.webp`, `kochtopf.webp`, `ei-gekocht.webp`; Kopie aus `src/assets/sims/farben/papier.webp`; neu `fenster-beschlagen.webp` |
| 5 | Waage | Digitalwaage | gezeichnet | ersetzen – Waagenfoto (leere Anzeige) gibt es schon; Zahl bleibt gezeichnet | Kopie aus `src/assets/sims/kalorimetrie/digitalwaage.webp` |
| – | Versuch / Kennzeichen / Beispiele | Pfanne mit Zucker, Löffel mit Wachs, Becherglas mit Brausetablette oder Salz, Eisfläche, leuchtende Lampe | gezeichnet | gezeichnet lassen – Schmelzen, Karamell, Auflösen und Leuchten laufen als Animation | – |
| – | Versuch: neuer Stoff? | – | – | nichts zu ersetzen | – |
| – | Kennzeichen | – | – | nichts zu ersetzen | – |
| – | Teilchenbild | – | – | nichts zu ersetzen | – |
| – | Üben: 12 Aufgaben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Auswahlleiste, Kärtchen „Zucker“, „Wachs“ (Bogen 00, Nr. 000) | Zucker, Wachs | Symbol | ersetzen | Kopie `stoffeigenschaften/probe-zucker.webp`, `stoffeigenschaften/probe-wachs.webp` |
| 2 | Auswahlleiste, Kärtchen „Mischen“ (Bogen 00, Bogen 02) | Sand mit Salz | Symbol | ersetzen | `sand-salz.webp` |
| 3 | Kennzeichen, Kärtchen „Wasser kocht“ (Bogen 01, Nr. 009) | Kochtopf | Symbol | ersetzen – Foto liegt schon im Ordner, nur Code | kein neues Foto (`kochtopf.webp`) |

### Tenside (tenside)

Übersichtsbild: `docs/chemie/inventur/tenside.webp` · Fotos bisher: 0

Sonst Strukturformeln, Kopf-Schwanz-Modelle und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| 1 | Oberfläche und Mizellen | Büroklammer auf der Wasseroberfläche | gezeichnet | ersetzen – Büroklammer-Foto aus der Physik gibt es schon; Lage (schwimmt/sinkt) bleibt berechnet | Kopie aus `src/assets/sims/magnete/bueroklammer.webp` |
| – | Waschvorgang / Seife und hartes Wasser | Faser mit Fettfleck, Reagenzgläser mit Schaum und Kalkseife | gezeichnet | gezeichnet lassen – Ablösen, Schaum und Flocken werden berechnet | – |
| – | Aufbau der Tenside | – | – | nichts zu ersetzen | – |
| – | Seife und hartes Wasser | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Aufbau, Seife / SDS / nichtionisch / Kation (Bogen 00) | Kernseife, Shampoo, Spülmittel, Weichspüler | nur Text | ergänzen rechts neben dem Titel (ca. 72 × 72 px) | `kernseife.webp`, `shampoo.webp`, `spuelmittel.webp`, `weichspueler.webp` |

### Säure-Base-Titration: Titrationskurve (titration)

Übersichtsbild: `docs/chemie/inventur/titration.webp` · Fotos bisher: 1 (`stand`)

Sonst Kurven, Teilchenlupe und Indikatorbalken.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Labor / Indikator wählen / Beispiele | Stativ | Foto (`stand`) | bleibt | – |
| 1 | Labor: selbst titrieren / Indikator wählen / Beispiele | Magnetrührer unter dem Becherglas | gezeichnet | ersetzen – Magnetrührer-Foto gibt es schon | Kopie aus `src/assets/sims/kalorimetrie/magnetruehrer.webp` |
| 2 | Labor: selbst titrieren / Indikator wählen / Beispiele | pH-Elektrode | gezeichnet | ersetzen – gleiche pH-Elektrode wie in `ph-wert`; pH-Meter-Anzeige bleibt gezeichnet | `ph-elektrode.webp` |
| – | Labor: selbst titrieren | Bürette, Becherglas mit Indikator, pH-Anzeige | gezeichnet | gezeichnet lassen – Füllstand, Farbe und Messwert werden berechnet | – |
| – | Kurve auswerten | – | – | nichts zu ersetzen | – |
| – | Indikator wählen | – | – | nichts zu ersetzen | – |
| – | Kurven vergleichen | – | – | nichts zu ersetzen | – |
| – | Mehrprotonige Säuren und Carbonat | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Trennverfahren (trennverfahren)

Übersichtsbild: `docs/chemie/inventur/trennverfahren.webp` · Fotos bisher: 1 (`burner`)

Verfahren im Überblick: Textkarten.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Gemisch trennen | Schalen mit Gemisch, Becherglas mit Suspension, Vorratsregal | gezeichnet | gezeichnet lassen – Inhalt und Mengen ändern sich mit jedem Trennschritt | – |
| – | Gemisch trennen (während „Ausführen“) | Geräte der Verfahren: Sieb, Magnet, Trichter mit Filter, Scheidetrichter, Destillation; Gasbrenner | gezeichnet; Brenner als Foto (`burner`) | gezeichnet lassen – erscheinen nur in der kurzen Animation und bewegen bzw. füllen sich; in den Standbildern nicht sichtbar. Falls gewünscht, ließe sich der Magnet als Kopie aus `src/assets/sims/stoffeigenschaften/` nachrüsten | – |
| – | Verfahren im Überblick | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Überblick, acht Karten (Bogen 00, Nr. 016) | Sieb mit Kies, Magnet, Sand und Salz, Absetzen, Kaffeefilter, Scheidetrichter, Gradierwerk, Brennblase | nur Text | ergänzen, Foto rechts in jeder Karte (Karten haben rechts freie Fläche) | `sieb-kies.webp`, Kopie `stoffeigenschaften/stabmagnet.webp` (quer, „contain“), `sand-salz.webp`, `absetzen.webp`, `filtertrichter.webp`, `scheidetrichter.webp`, `saline.webp`, `brennblase.webp` |

### Verbrennung und Oxidation (verbrennung)

Übersichtsbild: `docs/chemie/inventur/verbrennung.webp` · Fotos bisher: 2 (`bunsenbrenner`, `kerze`)

Sonst Branddreieck, Teilchenlupe und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Feuer und Löschen / Zerteilungsgrad / Luft | Gasbrenner, Kerze | Foto (`bunsenbrenner`, `kerze`) | bleibt; Flammen bleiben gezeichnet | – |
| 1 | Luft: Sauerstoffanteil bestimmen | zwei Kolbenprober am Quarzrohr | gezeichnet | ersetzen – gleicher Kolbenprober wie in `katalyse`; Kolbenstellung, Volumen und Kupfer im Rohr bleiben gezeichnet | `kolbenprober.webp` |
| 2 | Luft: Sauerstoffanteil bestimmen | Glimmspan im Reagenzglas | gezeichnet | ersetzen – Holzspan-Foto aus Runde 16 (`luft`) mitbenutzen; Glut bleibt gezeichnet | Runde 16 Nr. 193 mitbenutzen (`luft/holzspan.webp`) |
| – | Feuer und Löschen / Oxide / Beispiele | Glas über der Kerze, Schale mit Öl, Standzylinder mit Verbrennungslöffel, Becherglas mit Indikator | gezeichnet | gezeichnet lassen – Flamme, Rauch, Produkt und Indikatorfarbe werden berechnet | – |
| – | Zerteilungsgrad | – | – | nichts zu ersetzen | – |
| – | Oxide: Verbrennen in Sauerstoff | – | – | nichts zu ersetzen | – |
| – | Üben: 12 Aufgaben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Oxide, Mg / Fe / Cu / C / S (Bogen 01, 03, 04) | Ausgangsstoff | Punkt am Löffel, Text | ergänzen über „Gleichung und Massen“ | Kopie `kalorimetrie/magnesium.webp`, `stoffumwandlung/eisenwolle.webp`, `stoffeigenschaften/probe-kupfer.webp`, `farben/kohle.webp` (Holzkohle; **Kopie statt neuem Foto**), `stoffeigenschaften/probe-schwefel.webp` |
| 2 | Zerteilungsgrad, Eisen (Bogen 00, Nr. 008) – niedrig | Nagel, Eisenwolle | gezeichnet | ersetzen, Glühen und Funken bleiben gezeichnet | Kopie `stoffumwandlung/eisennagel.webp`, `stoffumwandlung/eisenwolle.webp` |

### Veresterung: Mechanismus und Gleichgewicht (veresterung)

Übersichtsbild: `docs/chemie/inventur/veresterung.webp` · Fotos bisher: 2 (`abzug`, `tropfflasche`) · angelegt, Datei fehlt: `wasserbad`, `stativ`, `fruechte`

Sonst Mechanismus, Strukturformeln und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Versuch: Estersynthese im Wasserbad | Abzug (Hintergrund), Tropfflasche Schwefelsäure | Foto (`abzug`, `tropfflasche`) | bleibt | – |
| 1 | Versuch: Estersynthese im Wasserbad | Wasserbad (Glaswanne auf Heizplatte) | gezeichnet (Schlüssel `wasserbad` angelegt, Datei fehlt) | ersetzen – gleiches Bild wie in `nukleophile-substitution`; Reagenzgläser, Dampf und Temperaturanzeige bleiben gezeichnet | `wasserbad.webp` |
| 2 | Versuch: Estersynthese im Wasserbad (Titration) | Stativ an der Bürette | gezeichnet (Schlüssel `stativ` angelegt, Datei fehlt) | ersetzen – Stativfoto gibt es schon | Kopie aus `src/assets/sims/eliminierung/stativ.webp` |
| 3 | Ester-Baukasten: Namen und Düfte (Geruch) | Früchte Banane, Ananas, Apfel, Birne, Orange | gezeichnet (Schlüssel `fruechte` angelegt, Datei fehlt) | ersetzen – ein Bild mit fünf Früchten nebeneinander (die Simulation schneidet es in Fünftel); Aprikose, Rum und Klebstoff bleiben gezeichnet | `fruechte.webp` |
| – | Versuch: Estersynthese im Wasserbad | Reagenzgläser, Bechergläser mit Natriumcarbonat-Lösung, Bürette | gezeichnet | gezeichnet lassen – Inhalt, Esterphase und Verbrauch werden berechnet | – |
| – | Mechanismus | – | – | nichts zu ersetzen | – |
| – | Gleichgewicht und Le Chatelier | – | – | nichts zu ersetzen | – |
| – | Ester-Baukasten: Namen und Düfte | – | – | nichts zu ersetzen | – |
| – | Üben: 14 Aufgaben | – | – | nichts zu ersetzen | – |

### Wasser und Wasserstoffbrücken (wasser)

Übersichtsbild: `docs/chemie/inventur/wasser.webp` · Fotos bisher: 0

Dichte und Lösen: Teilchenbilder und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| 1 | Oberfläche (alle Flüssigkeiten) | Büroklammer aus Stahl | gezeichnet | ersetzen – Büroklammer-Foto aus der Physik gibt es schon; Lage (getragen/sinkt) bleibt berechnet | Kopie aus `src/assets/sims/magnete/bueroklammer.webp` |
| 2 | See / Beispiele | Fische im See | gezeichnet | ersetzen – Fisch-Foto aus der Physik gibt es schon; sehr klein, daher geringe Priorität | Kopie aus `src/assets/sims/brechung/fisch.webp` |
| – | See / Oberfläche | Seeprofil mit Temperaturschichten, Gefäß mit Flüssigkeit, Tropfpipette | gezeichnet | gezeichnet lassen – Temperaturen, Eisdecke und Tropfenzahl werden berechnet | – |
| – | Dichte | – | – | nichts zu ersetzen | – |
| – | Oberfläche | – | – | nichts zu ersetzen | – |
| – | Lösen | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

Priorität: niedrig.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | See, Winter / Sommer (Bogen 00, Nr. 001; Bogen 03) | zugefrorener See, Sommersee | Querschnitt | ergänzen in der Info-Karte; Querschnitt und Temperaturen bleiben | `see-winter.webp`; Sommer: Kopie `polarisation/see.webp` (1600 × 900, deckend) |
| 2 | Oberfläche, Wasser mit Spülmittel (Bogen 01, Nr. 004) | Spülmittelflasche | nur Text | ergänzen, nach Lieferung | Kopie `tenside/spuelmittel.webp` |

### Zwischenmolekulare Kräfte und Siedetemperaturen (zwischenmolekulare-kraefte)

Übersichtsbild: `docs/chemie/inventur/zwischenmolekulare-kraefte.webp` · Fotos bisher: 0

Sonst Molekülmodelle und Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Verdampfen | Bechergläser auf der Heizplatte, Thermometer | gezeichnet | gezeichnet lassen – Teilchen, Blasen und Temperatur werden berechnet; die Heizplatte ist nur ein schmaler Balken | – |
| – | Kräfte | – | – | nichts zu ersetzen | – |
| – | Siedetemperaturen | – | – | nichts zu ersetzen | – |
| – | Vergleich | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

#### Runde 20

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 20) |
|---|---|---|---|---|---|
| 1 | Kräfte, Wasser / Ethanol / Propan / Iod (Bogen 00, 01) | Stoff im Alltag | nur Text, Modell | ergänzen oben rechts (ca. 72 × 72 px) | Kopie `naehrstoffe/wasser.webp`, `erdoel/propangasflasche.webp`, `periodensystem/ampulle-iod.webp` (**Kopie statt neuem Foto**); neu `ethanol.webp` |

## Nebenbei gefunden

Fehler und Auffälligkeiten, die beim Durchsehen aufgefallen sind (kein Code geändert):

- `aktivierungsenergie`: Ansicht „Zünden“, Beispiel „Kupfersulfat-Hydrat“: die Anzeige „ϑ = 40 °C“ liegt über Stativstange und Klemme. **(behoben 13.12.: Aufbau beginnt unter der Anzeige)**
- `aromatische-substitution`, `benzol-mesomerie`, `elektrophile-addition`: Bildschlüssel `staender` (`staender.webp`) ist eingetragen, die Datei fehlt in `src/assets/sims/<id>/` – es wird immer die Ersatzgrafik gezeichnet. **(behoben 13.12.: Kopie aus `korrosion/staender.webp`)**
- `elektronenpaarbindung`: Ansicht „Stoffe“, Auswahl H₂ Wasserstoff: am Thermometer überdecken sich die Marken „Sdp. −253 °C“ und „Smp. −259 °C“. **(behoben 13.12.: Marken werden auseinandergeschoben)**
- `elektrophile-addition`: Ansicht „Energie und Bindungsenthalpien“ (1100 px Breite): die Liste „Alle Additionen“ bricht aus Platzgründen nach 3–4 Einträgen ab; bei Auswahl HCl, H₂O, H₂ oder C₂H₂ + HCl fehlt dadurch gerade die gewählte Zeile. **(behoben 13.12.: gewählte Addition bleibt immer in der Liste)**
- `elektrophile-addition`: Bildschlüssel `fette` und `pvc` sind eingetragen, aber es gibt weder Datei noch Verwendung im Code. **(bleibt: Prompts in `docs/BILDER.md`, Verwendung folgt mit dem Foto)**
- `eliminierung`: Bildschlüssel `wanne` (`wanne.webp`) ist eingetragen, die Datei fehlt – es wird immer die Ersatzgrafik gezeichnet. **(offen: Runde 19 Nr. 3)**
- `gleichgewicht`: Ansicht „Massenwirkungsgesetz“, Auswahl Stickstoffdioxid/Distickstofftetraoxid (1100 px): der Hinweistext „NO₂ ist braun … zerfällt ein großer Teil des N₂O₄“ läuft unten aus der Karte heraus. **(behoben 13.12.: Text endet in der Karte mit „…“)**
- `ionenbindung`: Ansicht „Bildung“: das Foto „Natrium in Chlor“ steht auch bei LiF, CaO, MgCl₂, CaF₂, Na₂O, K₂S und Al₂O₃ – dort passt es nicht zur gewählten Reaktion. **(behoben 13.12.: Foto nur noch bei NaCl)**
- `kalorimetrie`: Ansicht „Versuch“: Beschriftung der Proben ohne tiefgestellte Ziffern („CaCl2“, „KNO3“, „NH4NO3“) statt CaCl₂, KNO₃, NH₄NO₃. **(behoben 13.12.: Formeln mit tiefgestellten Ziffern)**
- `katalyse`: Bildschlüssel `syringe` (`kolbenprober.webp`) ist eingetragen, die Datei fehlt – es wird immer die Ersatzgrafik gezeichnet. **(offen: Runde 19 Nr. 1)**
- `molekuelgeometrie`: Ansicht „Vergleich“, Auswahl NH₃ → NH₄⁺: Kopf der mittleren Karte und Marke auf der Winkelskala zeigen roh „NH4^{+}“ statt NH₄⁺ (`idx()` in `index.ts` macht aus `^+` die Form `^{+}`, die `subText` offenbar nicht hochstellt). **(behoben 13.12.: NH₄⁺)**
- `nukleophile-substitution`: Bildschlüssel `staender`, `wasserbad` und `polarimeter` sind eingetragen, die Dateien fehlen – es wird immer die Ersatzgrafik gezeichnet. **(`staender` behoben 13.12. (Kopie), `wasserbad` und `polarimeter` offen (Runde 19))**
- `orbitalmodell`: Ansicht „σ und π“ (alle Auswahlen, 1100 px): die Zeile „π-Anteil = 264 kJ/mol (612 − 348) – schwächer als …“ wird am rechten Kartenrand abgeschnitten; ebenso die Zeile „Überlappungsintegral …“ bei s + s → σ. **(behoben 13.12.: kürzere Fassung, wenn die Zeile nicht passt)**
- `reaktionsgeschwindigkeit`: Bildschlüssel `syringe` (`kolbenprober.webp`) ist eingetragen, die Datei fehlt – es wird immer die Ersatzgrafik gezeichnet. **(offen: Runde 19 Nr. 1)**
- `schalenmodell`: Ansicht „Schalen“: Foto und Text „Licht aus Energiestufen … Elektron von Natrium …“ stehen auch bei Helium, Neon, Calcium usw. – ob gewollt (festes Beispiel), bitte prüfen; für andere Elemente wirkt der Kasten unpassend. **(behoben 13.12.: bei anderen Elementen „Beispiel Natrium“)**
- `veresterung`: Bildschlüssel `wasserbad`, `stativ` und `fruechte` sind eingetragen (Prompts in `docs/BILDER.md`), die Dateien fehlen – es wird immer die Ersatzgrafik gezeichnet. **(`stativ` behoben 13.12. (Kopie aus `eliminierung/stativ.webp`), `wasserbad` und `fruechte` offen (Runde 19))**


## Nebenfunde der Bildersuche Runde 20

Darstellungsfehler (nebenbei) und fachliche Nebenfunde der zweiten Bildersuche (14.12.2026), sortiert nach Schwere. „bestätigt“ = am Einzelbild gesehen oder im Code belegt, „nicht bestätigt“ = von einer Gruppe gemeldet, aber bei der Prüfung nicht gefunden. Kein Code geändert. **Fachlicher Fund:** `kalorimetrie` (Knick-Wärmekissen ist Natriumacetat, nicht Calciumchlorid) – bitte fachlich gegenprüfen, bevor der Text geändert wird.

| Schwere | id | Einzelbild | Befund | Stand |
|---|---|---|---|---|
| **fachlich** | kalorimetrie | – (Code) | `model.ts` Z. 149: „Wärmekissen zum Knicken … (Calciumchlorid)“, ebenso `src/content/simulations/de/kalorimetrie.md` Z. 58. Knick-Wärmekissen beruhen auf der Kristallisation von Natriumacetat; CaCl₂ steckt in Einweg-Sofortwärmern und selbstheizenden Dosen. Vorschlag: „Einweg-Wärmepads und selbstheizende Dosen“. | bestätigt im Code; fachlich ziemlich sicher, bitte gegenprüfen |
| hoch | stoffumwandlung | 011, 036 | Beim Rosten liegt ein rosabraunes Rechteck in Fotogröße hinter der Eisenwolle (Tönung auf das ganze Bild-Rechteck statt nur auf die Wolle). | bestätigt |
| hoch | veresterung | 008, 016 | Kasten „Siedetemperaturen“: „Wasserstoffbrücken“/„keine Wasserstoffbrücken“ überlagern Namen und Werte der Nachbarzeilen; bei 016 unlesbar. Neu: in 016 überlappen „aus der Säure“ und „aus dem Alkohol“; der Name „Ethansäure-3-methylbutylest…“ ist rechts abgeschnitten; in 008 ragt „Klebstoff, Nagellackentferner“ links aus der Geruchskarte. Banane in 016 wird **nicht** überdeckt (die Meldung dazu ist nicht bestätigt). | bestätigt (teilweise) |
| hoch | molekuelgeometrie | 027 | Karte „Abstoßungsenergie (relativ)“ ist leer. | bestätigt |
| hoch | kunststoffe | 020 | Fraktionstabelle: Masse „9 g“ überschreibt „PET“ in der Spalte Inhalt. | bestätigt |
| hoch | korrosion | 050 | Ionenbeschriftungen an der Opferanode übereinander („ZnZn²⁺“), unleserlich. | bestätigt |
| hoch | puffer, ph-wert | puffer 005; ph-wert Bogen 00 Nr. 001 | Neu: „pK_S“ steht roh mit Unterstrich statt tiefgestelltem S (Puffer: Erklärtext und „Pufferbereich pK_S ± 1“; pH-Wert: „Schulformel: pH = ½ · (pK_S − lg c₀)“). Das gemeldete Abschneiden des Satzes ist im Einzelbild **nicht** zu sehen. | bestätigt (anderer Fehler als gemeldet) |
| mittel | nachweise | 008 | „nicht sinnvoll“ überlappt „2 Na⁺ + SO₄²⁻“. In 024 steht der Hinweis frei über dem Brenner (nicht bestätigt). | 008 bestätigt, 024 nicht |
| mittel | nukleophile-substitution | 025 | „Silberbromid: gelblich-weiß“ überlagert „Ag⁺ + Br⁻ → AgBr↓“. | bestätigt |
| mittel | naehrstoffe | 040 | Lupe überdeckt die Skalenwörter „wenig/mittel/viel“. | bestätigt |
| mittel | metallbindung | 037 | Gestrichelte 5-g/cm³-Linie läuft durch „2,70 g/cm³“ und „0,97 g/cm³“. | bestätigt |
| mittel | metallbindung | Bogen 04, Nr. 034, 036 | Wärmeleitung zeigt „Kupferkabel, abisoliert“, Legierung zeigt „Schmieden“ – Fotos passen nicht zur Ansicht (Lösung: metallbindung Nr. 2, 3). | bestätigt |
| mittel | brennstoffzelle | 014, 037 | 014: „Wärme: 647,3 kJ (8…“ rechts abgeschnitten (011 ist in Ordnung). 037: Satzrest „…om und Wärme; den Wasserstoff gewinnt sie meist aus Erdgas im Gerät (“ steht unten außerhalb der Karte, links und rechts abgeschnitten. | bestätigt |
| mittel | schalenmodell | 039 | Legende „Elektron aus Schale: N M“: „weitere 17 Werte nicht gezeigt“ überdeckt das „M“. | bestätigt |
| mittel | rotkohl | 032 | Uhr überdeckt „1 : 100“ am Becherglas. | bestätigt |
| mittel | korrosion | Bogen 01, Nr. 023 | „gleiches Metall: keine Spannung“ liegt über dem unteren Rand des Messgeräts. | bestätigt (Kontaktbogen) |
| mittel | polymerisation | 005, 004 | 005: Kartentitel „(PM…“ läuft über den Rand; tiefgestelltes „n“ überdeckt „COOCH₃“. 004: Komma am Zeilenanfang („, Dichtband“). Nebenbei: „Plexiglas“ im Titel ist ein Markenname, besser „Acrylglas“. | bestätigt |
| niedrig | aromatische-substitution | 000, 002, 016 | 000: „… Raumtemperatur, Dunke“ rechts abgeschnitten; 002: „… unter 5“ abgeschnitten. Neu in 016: zweite Zeile des Warnhinweises unten („Abzug bzw. nur in der Simulation …“) am Bildrand abgeschnitten; das Ständerfoto hat sechs Löcher, die vier dünnen Gläser stehen nicht in den Löchern (die Meldung „passt“ ist nicht bestätigt). | bestätigt |
| niedrig | elektrophile-addition | 006, Code | Hinweis oben „… sind keine …“ abgeschnitten (bestätigt). `images` deklariert `fette`, `pvc` ohne Datei und ohne Verwendung (bestätigt im Code, `index.ts`); `staender` ist bewusst ungenutzt. Auswahlbox deckt „Hex-1-en“ in 006 **nicht** (nicht bestätigt). | teilweise bestätigt |
| niedrig | radikalische-substitution | 018, 014, 029 | Überschrift „(kJ/m…“ und Werte rechts abgeschnitten; Hinweis „… dann kommt M“; Titel „(statistisches Mo…“. | bestätigt |
| niedrig | reaktionsgeschwindigkeit | 009, 005 | Formelzeile rechts bei „Δ…“ abgeschnitten; letzte Zeile in 005 unten angeschnitten. | bestätigt |
| niedrig | spannungsreihe | 096 | „… Gleichgewichtsk…“ läuft über den rechten Kartenrand. | bestätigt |
| niedrig | redoxtitration | 025 | Text neben dem Foto endet bei „… Man“ am Kartenrand. | bestätigt |
| niedrig | veresterung | 026 | Titrationskasten endet mit „…“ am unteren Rand. | bestätigt |
| niedrig | atomspektren | 021 | Namen „Wasserstof“, „Magnesiu…“, „Quecksilbe“ links abgeschnitten (Spalte zu schmal). | bestätigt |
| niedrig | atomspektren | 017 | Grauer Block am rechten Ende des Probenstreifens. | bestätigt (kosmetisch) |
| niedrig | oxidationszahlen | 000 | „Summe aller Oxidationszahlen = Ladung“ ragt knapp über den Kartenrand. | bestätigt |
| niedrig | leitfaehigkeitstitration | 000 | Lupe an der Bürette und Stativfuß links angeschnitten. | bestätigt |
| niedrig | kohlenhydrate | 011 | Zuckerwürfel-Foto weiß auf weißem Grund kaum sichtbar; Vorschlag: `naehrstoffe/zucker.webp` (384 × 384) oder leichter Schatten. | bestätigt |
| niedrig | kristalle | 000 | Stoff-Kacheln Kochsalz/Alaun/Zucker gezeichnet, obwohl `salzkristall`, `alaunkristall`, `kandis` im Ordner liegen. Empfehlung: in `drawSubstanceTiles` die Fotos nutzen (nur Code). | bestätigt |
| niedrig | kalk | 013 | Kachel „Eindampfen“ als einzige gezeichnet zwischen Fotos (Lösung: kalk Nr. 3). | bestätigt |
| niedrig | kalk | 022 | Neu: Warnzeile „… Schutzbrille, Handschuhe.“ ragt rechts über den gelben Kasten. | unsicher (knapp, im Einzelbild sichtbar) |
| niedrig | erdoel | 007 | Rückstand-Foto als sehr flacher, dunkler Streifen kaum erkennbar. | bestätigt (Hinweis) |
| – | hess | 036, 040 | Kärtchen „CH₄ Methan“ zeigt `gasflamme.webp` mit Flamme im Foto. Kein Fehler: festes Stoffkärtchen, die Flamme wird dort nicht berechnet. | geprüft, kein Fehler |
| – | massenerhaltung | 019 | Gemeldet: Stativ gezeichnet – nicht bestätigt, `stativ.webp` liegt im Ordner und ist im Einzelbild als Foto zu sehen. | nicht bestätigt |
| – | luft | 020 | „16 %“ überlappt „21 %“ – nicht bestätigt, beide lesbar. | nicht bestätigt |
| – | elektrolyse | 039 | Skala „mL 0 … 50“ hinter den Röhren – nicht bestätigt, Zahlen stehen links daneben und sind lesbar. | nicht bestätigt |
| – | batterien-akkus | 053 | Li-Balken eng an der Beschriftung – nicht bestätigt, kein Überlapp. | nicht bestätigt |
