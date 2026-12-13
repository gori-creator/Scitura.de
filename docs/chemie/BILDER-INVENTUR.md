# Chemie: Bilderinventur

Bestandsaufnahme aller Chemie-Simulationen (`src/simulations/chemie/`, alphabetisch): Welche echten Gegenstände sind gezeichnet, wofür gibt es schon ein Foto, und was sollte ersetzt oder ergänzt werden? Auftrag: `docs/agenten/AUFTRAG-CHEMIE-BILDER-INVENTUR.md`. Die neuen Fotos stehen gesammelt in `docs/BILDER-WUNSCHLISTE.md`, Runde 19.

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

### Carbonsäuren (carbonsaeuren)

Übersichtsbild: `docs/chemie/inventur/carbonsaeuren.webp` · Fotos bisher: 0

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| 1 | Homologe Reihe | Alltagsbezug zum Steckbrief: Flasche Speiseessig (Ethansäure) | nur Text („Speiseessig“) | ergänzen – freie Fläche oben rechts; Essigfoto gibt es schon | Kopie aus `src/assets/sims/rotkohl/essig.webp` |
| – | Homologe Reihe | Reagenzglas „+ Wasser“ | gezeichnet | gezeichnet lassen – Mischbarkeit wird berechnet | – |
| – | Säurestärke | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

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

### Fotometrie (Lambert-Beer) (fotometrie)

Übersichtsbild: `docs/chemie/inventur/fotometrie.webp` · Fotos bisher: 0

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Farbvergleich | Vergleichsröhrchen, Küvette, Fotometer-Skizze | gezeichnet | gezeichnet lassen – Farben und Messwerte werden berechnet | – |
| – | Spektrum und Farbe | – | – | nichts zu ersetzen | – |
| – | Fotometer | – | – | nichts zu ersetzen | – |
| – | Kalibriergerade | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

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

### Isomerie (isomerie)

Übersichtsbild: `docs/chemie/inventur/isomerie.webp` · Fotos bisher: 0

Nur Struktur- und Kugel-Stab-Formeln – alles bleibt gezeichnet.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Zwei Isomere vergleichen | – | – | nichts zu ersetzen | – |
| – | Alle Isomere einer Formel | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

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

### Lösen und Diffusion (loesen-diffusion)

Übersichtsbild: `docs/chemie/inventur/loesen-diffusion.webp` · Fotos bisher: 3 (`cube`, `powder`, `rod`)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Zucker lösen | Zuckerwürfel, Zuckerpulver, Glasstab | Foto (`cube`, `powder`, `rod`) | bleibt | – |
| – | Zucker lösen | Glas mit Wasser, Teilchenbild | gezeichnet | gezeichnet lassen – Lösungsfortschritt wird berechnet | – |
| – | Diffusion | Gefäße mit Bromdampf / Farbstoff | gezeichnet | gezeichnet lassen – Verteilung wird berechnet | – |
| – | Löslichkeit | Becherglas mit Bodensatz | gezeichnet | gezeichnet lassen – Bodensatz wird berechnet | – |
| – | Üben | – | – | nichts zu ersetzen | – |

### Löslichkeitsgleichgewicht und Löslichkeitsprodukt (loeslichkeitsprodukt)

Übersichtsbild: `docs/chemie/inventur/loeslichkeitsprodukt.webp` · Fotos bisher: 0

Sonst nur Diagramme.

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| – | Lösen und Sättigung / Fällung | Becherglas mit Lösung und Bodenkörper, Reagenzglas mit Niederschlag | gezeichnet | gezeichnet lassen – gelöste Menge, Bodenkörper und Niederschlag werden berechnet | – |
| – | Gleichioniger Zusatz | – | – | nichts zu ersetzen | – |
| – | Fällung | – | – | nichts zu ersetzen | – |
| – | Üben | – | – | nichts zu ersetzen | – |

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
