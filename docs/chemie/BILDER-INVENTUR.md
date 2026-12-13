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
| 2 | Isotope / Stickstoff (N) | Element-Kärtchen statt Foto → Gasflasche Stickstoff (dunkelgrün/grau, ohne Aufschrift) | gezeichnet (Kärtchen) | ergänzen – andere Elemente haben ein Alltags-/Stoff-Foto, hier fehlt es | `stickstoff-flasche.webp` |
| 3 | Isotope / Sauerstoff (O) | Element-Kärtchen statt Foto → Gasflasche Sauerstoff (weiße Schulter, ohne Aufschrift) | gezeichnet (Kärtchen) | ergänzen – andere Elemente haben ein Alltags-/Stoff-Foto, hier fehlt es | `sauerstoff-flasche.webp` |
| 4 | Isotope / Neon (Ne) | Element-Kärtchen statt Foto → leuchtende Neonröhre (rot-orange), ohne Schriftzug | gezeichnet (Kärtchen) | ergänzen – andere Elemente haben ein Alltags-/Stoff-Foto, hier fehlt es | `neonroehre.webp` |
| 5 | Isotope / Magnesium (Mg) | Element-Kärtchen statt Foto → aufgerolltes Magnesiumband | gezeichnet (Kärtchen) | ergänzen – andere Elemente haben ein Alltags-/Stoff-Foto, hier fehlt es | `magnesiumband.webp` |
| 6 | Isotope / Eisen (Fe) | Element-Kärtchen statt Foto → Häufchen Eisennägel | gezeichnet (Kärtchen) | ergänzen – andere Elemente haben ein Alltags-/Stoff-Foto, hier fehlt es | `eisennaegel.webp` |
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
| 5 | Reaktion oder nicht? | Kärtchen-Bild „Eis schmilzt“ | gezeichnet (Symbol) | ersetzen – Eiswürfel-Foto gibt es schon | `Runde 16 Nr. 199 mitbenutzen (`stoffumwandlung/eiswuerfel.webp`); bis dahin Kopie aus `src/assets/sims/dichte-auftrieb/wuerfel-eis.webp`` |
| 6 | Reaktion oder nicht? | Kärtchen-Bild „Zucker löst sich im Tee“ | gezeichnet (Symbol) | ersetzen – Teebecher-Foto gibt es schon | Kopie aus `src/assets/sims/waermetransport/teebecher.webp` |
| 7 | Reaktion oder nicht? | Kärtchen-Bild „Ein Eisennagel rostet“ | gezeichnet (Symbol) | ersetzen – Nagelfoto gibt es schon | Kopie aus `src/assets/sims/korrosion/eisennagel.webp` |
| 8 | Reaktion oder nicht? | Kärtchen-Bild „Brot wird im Toaster braun“ | gezeichnet (Symbol) | ersetzen – Toasterfoto gibt es schon | Kopie aus `src/assets/sims/stromwirkungen/toaster.webp` |
| 9 | Reaktion oder nicht? | Kärtchen-Bild „Wasser verdampft“ | gezeichnet (Symbol) | ersetzen – Alltagsgegenstand, Dampf bleibt gezeichnet | `kochtopf.webp` |
| 10 | Reaktion oder nicht? | Kärtchen-Bild „Ein Ei wird hart gekocht“ | gezeichnet (Symbol) | ersetzen – Alltagsgegenstand | `ei-gekocht.webp` |
| 11 | Reaktion oder nicht? | Kärtchen-Bild „Brausetablette in Wasser“ | gezeichnet (Symbol) | ersetzen – Foto ist schon in Runde 16 bestellt | `Runde 16 Nr. 198 mitbenutzen (`stoffumwandlung/brausetablette.webp`)` |
| 12 | Reaktion oder nicht? | Kärtchen-Bild „Glühdraht einer Lampe leuchtet“ | gezeichnet (Symbol) | ersetzen – Glühlampenfoto gibt es schon; Leuchten bleibt gezeichnet | Kopie aus `src/assets/sims/galvanische-zelle/gluehlampe.webp` |
| 13 | Reaktion oder nicht? | Kärtchen-Bild „Kochsalz löst sich in Wasser“ | gezeichnet (Symbol) | ersetzen – Kochsalzfoto gibt es schon | Kopie aus `src/assets/sims/hess/kochsalz.webp` |
| 14 | Reaktion oder nicht? | Kärtchen-Bild „Milch wird sauer“ | gezeichnet (Symbol) | ersetzen – Foto ist schon in Runde 16 bestellt | `Runde 16 Nr. 182 mitbenutzen (`naehrstoffe/milch.webp`)` |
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
| 3 | Destillationskolonne / Kerosin | Verwendung der Fraktion: Verkehrsflugzeug im Flug, ohne Logo | nur Text („Verwendung: …“) | ergänzen – rechts neben der Überschrift ist Platz; macht die Verwendung greifbar | `flugzeug.webp` |
| 4 | Destillationskolonne / Diesel und Heizöl | Verwendung der Fraktion: Heizöltank im Keller (Kunststofftank, ohne Aufschrift) | nur Text („Verwendung: …“) | ergänzen – rechts neben der Überschrift ist Platz; macht die Verwendung greifbar | `heizoeltank.webp` |
| 5 | Destillationskolonne / Rückstand | Verwendung der Fraktion: frisch asphaltierte Straße (Bitumen) | nur Text („Verwendung: …“) | ergänzen – rechts neben der Überschrift ist Platz; macht die Verwendung greifbar | `asphaltstrasse.webp` |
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

## Nebenbei gefunden

Fehler und Auffälligkeiten, die beim Durchsehen aufgefallen sind (kein Code geändert):

- `aktivierungsenergie`: Ansicht „Zünden“, Beispiel „Kupfersulfat-Hydrat“: die Anzeige „ϑ = 40 °C“ liegt über Stativstange und Klemme.
- `aromatische-substitution`, `benzol-mesomerie`, `elektrophile-addition`: Bildschlüssel `staender` (`staender.webp`) ist eingetragen, die Datei fehlt in `src/assets/sims/<id>/` – es wird immer die Ersatzgrafik gezeichnet.
- `elektronenpaarbindung`: Ansicht „Stoffe“, Auswahl H₂ Wasserstoff: am Thermometer überdecken sich die Marken „Sdp. −253 °C“ und „Smp. −259 °C“.
- `elektrophile-addition`: Ansicht „Energie und Bindungsenthalpien“, Auswahl HCl (bei 1100 px Breite): in der Liste „Alle Additionen“ fehlen unten Einträge, weil der längere Hess-Text die Karte füllt.
- `elektrophile-addition`: Bildschlüssel `fette` und `pvc` sind eingetragen, aber es gibt weder Datei noch Verwendung im Code.
- `eliminierung`: Bildschlüssel `wanne` (`wanne.webp`) ist eingetragen, die Datei fehlt – es wird immer die Ersatzgrafik gezeichnet.
