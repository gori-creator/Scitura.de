# Brett: schönere Ansichten

Stand der Aufgabe aus `docs/agenten/AUFTRAG-SCHOENERE-ANSICHTEN.md`. Jede Zeile ist eine Simulation. Die Stufe gibt an, wie viel zu tun ist:

- **A** – sieht gut aus, bleibt so.
- **B** – kleine Verbesserungen, die Ansicht bleibt im Kern.
- **C** – mindestens eine Ansicht wird neu gestaltet.

Eingestuft nach Bildern aller Ansichten in 1280 px Breite, am Anfang und nach einigen Klicks. Fallen in 390 px, im dunklen Design oder auf Englisch weitere Stellen auf, kommen sie beim Umbau dazu.

**Ü** heißt: Die Übungsansicht ist schlicht (Text auf weißer Fläche). Dafür kommt eine gemeinsame Aufgabenkarte mit antippbaren Antworten.

Simulationen auf `docs/agenten/AUSBAU-BRETT.md` sind ausgenommen.

Die Aufgabenkarte für alle Ü-Ansichten steckt in [908](https://github.com/gori-creator/Scitura.de/pull/908). Es sind höchstens vier PRs gleichzeitig offen; „fertig auf `ansicht/…`“ heißt: geprüft und gepusht, der PR folgt, sobald ein Platz frei ist.

## Chemie

99 Simulationen: 21 × A, 48 × B, 30 × C

| Simulation | Stufe | Was stört | Geplant | Status | PR |
| --- | --- | --- | --- | --- | --- |
| `aggregatzustaende` | C | Behälter halb leer und flach, Balkenansichten kahl · Ü | Becher auf der Heizplatte mit Thermometer, große Teilchenlupe, Kreislauf mit echten Gegenständen | fertig auf `ansicht/aggregat` | |
| `aktivierungsenergie` | B | Beschriftung liegt auf der Kurve | Texte freistellen | offen | |
| `alkane` | C | Molekül klein auf weißer Fläche, keine Karten · Ü | Großes Kugelmodell als Blickfang, Steckbrief und Diagramm in Karten, Alltagsfotos | PR offen | [910](https://github.com/gori-creator/Scitura.de/pull/910) |
| `alkene-alkine` | C | Kleine Gläser, viel weiße Fläche, keine Karten · Ü | Wie alkane; Bromwasser-Probe auf dem Labortisch | PR offen | [910](https://github.com/gori-creator/Scitura.de/pull/910) |
| `alkohole` | C | Nur Formel und Text · Ü | Wie alkane, mit Fotos der Alltagsstoffe | PR offen | [910](https://github.com/gori-creator/Scitura.de/pull/910) |
| `aromatische-substitution` | B | Ansicht 4: Text liegt auf dem Foto und ist schlecht lesbar | Text in eine Karte neben die Szene | offen | |
| `arzneimittel` | A | Karten in Ansicht 2 und 3 halb leer | nichts, nur etwas freier Platz | bleibt | |
| `atombau` | A | – | – | bleibt | |
| `atomspektren` | B | Rechte Seite in Ansicht 2 und 3 halb leer, eine Beschriftung überdeckt · Ü | Platz nutzen, Text freistellen | offen | |
| `batterien-akkus` | B | Textkarten halb leer, Diagramm am Anfang leer | Blasse Vorschaukurve, Karten passend zum Inhalt | offen | |
| `benzol-mesomerie` | B | Ansicht 4: Text liegt auf dem Foto | Text in eine Karte | offen | |
| `boden` | B | Ionen überdecken sich nach einigen Klicks | Abstände | offen | |
| `brennstoffzelle` | B | Beschriftung oben angeschnitten, Karte halb leer | Beschriftung und Karte ordnen | offen | |
| `carbonsaeuren` | C | Nur Formel und Text · Ü | Wie alkane, mit Fotos der Alltagsstoffe | PR offen | [910](https://github.com/gori-creator/Scitura.de/pull/910) |
| `chemische-reaktion` | B | Ansicht 2 und 3 rechts leer, Text auf Fotokacheln · Ü | Platz nutzen, Beschriftung unter die Fotos | offen | |
| `chiralitaet` | C | Flache Strichmoleküle ohne Karten · Ü | Plastische Moleküle mit Spiegel in der Mitte | fertig auf `ansicht/isomere` | |
| `chromatografie` | B | Rechts leer, Ansicht 2 und 3 schlicht · Ü | Labortisch, Karten, Platz nutzen | offen | |
| `elektrolyse` | B | Beschriftung überdeckt Geräte | Texte freistellen | offen | |
| `elektronenpaarbindung` | C | Sehr leer, Atome klein, Ansicht 3 nur Striche · Ü | Große Atome mit leuchtendem Elektronenpaar, Foto des Stoffs | fertig auf `ansicht/licht` | |
| `elektrophile-addition` | B | Text auf dem Foto, eine Karte leer | Text in eine Karte | offen | |
| `eliminierung` | B | Kugeln überdecken Text, Text auf dem Foto | Texte freistellen | offen | |
| `entropie` | C | Nur Diagramme, kein echter Gegenstand · Ü | Echte Vorgänge als Szene neben das Diagramm | fertig auf `ansicht/gleichgewicht` | |
| `erdoel` | C | Turm klein, Ofen unten abgeschnitten, Cracken nur Text · Ü | Großer Turm mit Böden und Dampf, Fotos der Produkte | fertig auf `ansicht/erdoel` | |
| `faraday` | B | Beschriftung überdeckt sich auf dem Foto | Texte freistellen | offen | |
| `farbstoffe` | C | Leere Glasumrisse, keine Karten · Ü | Küvette im Lichtstrahl, Fotos gefärbter Gegenstände | fertig auf `ansicht/licht` | |
| `fette` | C | Dünne Formeln, untere Hälfte leer · Ü | Plastisches Fettmolekül, Fotos von Butter und Öl | fertig auf `ansicht/naturstoffe` | |
| `fotometrie` | C | Ansicht 3: Lampe und Detektor nur als Kästchen · Ü | Echter Strahlengang mit Lampe, Küvette und Messgerät | fertig auf `ansicht/licht` | |
| `freie-enthalpie` | B | Dicht, aber ordentlich; beim Regler verdeckt eine Zahl die Achse · Ü | Beschriftung freistellen | offen | |
| `galvanische-zelle` | B | Ansicht 2: Hinweis liegt über den Teilchen, Diagramme am Anfang leer | Hinweis verschieben, Vorschaukurve | offen | |
| `gefahrstoffe` | A | Ansicht 3 unten leer | nichts, nur etwas freier Platz | bleibt | |
| `gleichgewicht` | A | Karten in Ansicht 1 und 4 halb leer · Ü | nichts, nur etwas freier Platz | bleibt | |
| `haber-bosch` | B | Druckangaben liegen auf den Kurven · Ü | Beschriftung an den Rand | offen | |
| `halbleiter-solarzelle` | A | – | – | bleibt | |
| `hess` | B | Stoffnamen liegen auf den Linien, Ansicht 2 rechts leer | Namen über die Linien setzen | offen | |
| `ionenbindung` | B | Ansicht 2 und 4 etwas schlicht | Größere Ionen, Becher auf dem Labortisch | offen | |
| `isomerie` | C | Formeln klein, freie Elektronenpaare am O sehen aus wie „IOI“ · Ü | Kugelmodelle neben der Formel, Paare richtig setzen | fertig auf `ansicht/isomere` | |
| `kalk` | B | Ofen klein, viel Platz | Szene größer | offen | |
| `kalorimetrie` | B | Ansicht 3 und 4: Karten vor dem Start leer | Vorschauwerte, Karten ordnen | offen | |
| `katalyse` | B | Ansicht 4: Enzyme flach | Enzyme plastisch zeichnen | offen | |
| `kohlenhydrate` | C | Formeln ohne Karten, Zucker-Foto winzig, Proben ohne Labor · Ü | Karten, größere Fotos, Reagenzgläser im Ständer | fertig auf `ansicht/naturstoffe` | |
| `kohlenstoffkreislauf` | C | Kästchen mit Pfeilen statt Landschaft · Ü | Landschaft mit vorhandenen Fotos der Speicher | fertig auf `ansicht/kreislauf` | |
| `komplexe` | B | Name liegt auf der Formel; Zahlen auf der Kurve · Ü | Texte freistellen | offen | |
| `konzentration` | C | Glasgeräte schweben auf weißer Fläche · Ü | Labortisch, größere Geräte | fertig auf `ansicht/stoffmenge` | |
| `korrosion` | B | Glasbeschriftungen überdecken sich, Karten halb leer | Texte kürzer, Karten ordnen | offen | |
| `kristalle` | B | Schale flach, viel Platz | Schale plastisch auf dem Labortisch | offen | |
| `kunststoffe` | A | Ansicht 4 halb leer | nichts, nur etwas freier Platz | bleibt | |
| `le-chatelier` | C | Kolben und Gläser klein, Karten halb leer · Ü | Kolben und Gläser groß als Blickfang | fertig auf `ansicht/gleichgewicht` | |
| `leitfaehigkeitstitration` | B | Anzeige und Name des Messgeräts überdecken sich · Ü | Texte freistellen | offen | |
| `leuchtmittel` | B | Ansicht 3: Lampe nur als Kreis | Echte Lampe zeigen | offen | |
| `loesen-diffusion` | B | Diagramm am Anfang leer, Zylinder flach · Ü | Vorschaukurve, Gefäße plastisch | offen | |
| `loeslichkeitsprodukt` | A | Karten halb leer · Ü | nichts, nur etwas freier Platz | bleibt | |
| `luft` | C | Ansicht 1 und 6 fast leer, Kerzenversuch nur als Rahmen | Luft als Gasglas mit Teilchen, Kerze unter echtem Glas | fertig auf `ansicht/aggregat` | |
| `massenerhaltung` | B | Ansicht 2 schlicht · Ü | Gefäß und Waage wie in Ansicht 1 | offen | |
| `massenspektrometrie` | B | Ansicht 2 und 4 mit freien Flächen · Ü | Platz nutzen | offen | |
| `metallbindung` | A | – | – | bleibt | |
| `metallgewinnung` | B | Konverter schlicht, Recycling nur Pfeile · Ü | Konverter plastisch, Fotos im Kreislauf | offen | |
| `molares-volumen` | C | Ballons klein, Karten halb leer · Ü | Größere Ballons vor Himmel, Waage auf dem Labortisch | fertig auf `ansicht/stoffmenge` | |
| `molekuelgeometrie` | A | Nur die Übungsansicht · Ü | – | erledigt (Aufgabenkarte, PR 908) | |
| `nachhaltigkeit` | A | Ansicht 1 unten leer | nichts, nur etwas freier Platz | bleibt | |
| `nachweise` | C | Dünnes Glas auf leerer Fläche · Ü | Laborszene mit Ständer, Flaschen und Brenner | fertig auf `ansicht/labor` | |
| `naehrstoffe` | A | – | – | bleibt | |
| `nanomaterialien` | B | Ansicht 4 und 5 mit freien Flächen, Skala überdeckt | Skala entzerren, Flasche größer | offen | |
| `nernst` | B | Beschriftung am unteren Rand überdeckt sich | Texte freistellen | offen | |
| `neutralisation` | C | Ansicht 3 nur Gleichung, Ansicht 1 ohne Labor · Ü | Labortisch, Ionen als Kugeln in der Gleichung | fertig auf `ansicht/saeuren` | |
| `nukleophile-substitution` | B | Texte auf dem Foto | Texte in die Karte | offen | |
| `orbitalmodell` | A | Nur die Übungsansicht · Ü | – | erledigt (Aufgabenkarte, PR 908) | |
| `oxidation-alkohole` | C | Glas und Formel klein, sonst leer · Ü | Brenner, Kupferdraht und Glas groß auf dem Labortisch | fertig auf `ansicht/erdoel` | |
| `oxidationszahlen` | A | Karten in Ansicht 1 und 4 halb leer | nichts, nur etwas freier Platz | bleibt | |
| `periodensystem` | B | Ansicht 5: Zeile am oberen Rand überdeckt Zahlen | Zeile versetzen | offen | |
| `ph-wert` | A | Nur die Übungsansicht · Ü | – | erledigt (Aufgabenkarte, PR 908) | |
| `polaritaet` | B | Ladungszeichen überdecken sich vereinzelt · Ü | Abstände | offen | |
| `polykondensation` | B | Ansicht 3: Kolben nur als Umriss | Glasgeräte plastisch | offen | |
| `polymerisation` | B | Ansicht 1 und 2: Formeln klein, Platz leer | Formeln größer, Fotos der Produkte | offen | |
| `proteine` | C | Formeln und Kreise ohne Karten · Ü | Plastische Kette, Karten, Reagenzgläser im Ständer | fertig auf `ansicht/naturstoffe` | |
| `puffer` | B | Hinweis am oberen Rand knapp · Ü | Hinweis versetzen | offen | |
| `radikalische-substitution` | B | Text auf dem Foto, freie Flächen in Ansicht 1 | Text in die Karte | offen | |
| `radioaktivitaet` | A | – | – | bleibt | |
| `reaktionsgeschwindigkeit` | B | Kolben klein, viel weiße Fläche, Zeitmarken überdecken sich | Szene größer auf dem Labortisch | offen | |
| `reaktionsgleichung` | B | Ansicht 2 am Anfang leer · Ü | Moleküle schon im ersten Schritt zeigen | offen | |
| `redox-elektronen` | A | Karten halb leer · Ü | nichts, nur etwas freier Platz | bleibt | |
| `redoxreihe` | A | Karten unten leer | nichts, nur etwas freier Platz | bleibt | |
| `redoxtitration` | A | – | – | bleibt | |
| `rotkohl` | B | Ansicht 3 und 6: untere Hälfte leer | Gläser größer im Ständer | offen | |
| `saeuren-laugen` | C | Gläser ohne Hintergrund, kleine Flasche · Ü | Labortisch mit Ständer, große Flasche | fertig auf `ansicht/saeuren` | |
| `saeurestaerke` | C | Ansicht 1: Ionen klein im Leeren; Kapseln statt Teilchen · Ü | Große plastische Moleküle, Proton wandert sichtbar | fertig auf `ansicht/saeuren` | |
| `schalenmodell` | A | – | – | bleibt | |
| `spannungsreihe` | B | Beschriftung der Halbzellen überdeckt sich | Texte freistellen | offen | |
| `stoffeigenschaften` | C | Probe winzig, zwei Drittel leer · Ü | Untersuchungstisch mit Probe, Geräten und Steckbrief | fertig auf `ansicht/labor` | |
| `stoffmenge` | C | Würfel klein, Ansicht 3 nur Tabelle · Ü | Größere Würfel und Molekül als Blickfang | fertig auf `ansicht/stoffmenge` | |
| `stoffumwandlung` | A | – | – | bleibt | |
| `technische-verfahren` | C | Ansicht 1 nur Text und Balken, Ofen als Kästchen · Ü | Fotos der Anlagen als Blickfang | fertig auf `ansicht/kreislauf` | |
| `tenside` | C | Flach, ohne Karten; Fett als Halbkreis · Ü | Karten, plastischer Fetttropfen auf Stoff | fertig auf `ansicht/naturstoffe` | |
| `titration` | B | Texte ragen bei hohen Reglerwerten heraus · Ü | Texte freistellen | offen | |
| `trennverfahren` | C | Schale winzig, Karten leer · Ü | Echte Geräte groß auf dem Labortisch | fertig auf `ansicht/labor` | |
| `verbrennung` | B | Text überdeckt sich in Ansicht 2 | Text freistellen | offen | |
| `veresterung` | B | Marken im Diagramm überdecken sich | Marken versetzen | offen | |
| `wasser` | B | Ansicht 3 und 4: freie Flächen, eine Achsenbeschriftung überdeckt · Ü | Beschriftung freistellen | offen | |
| `zellatmung-fotosynthese` | B | Ansicht 4: Gläser ohne Ständer, Karten halb leer | Ständer und Labortisch | offen | |
| `zwischenmolekulare-kraefte` | A | Nur die Übungsansicht · Ü | – | erledigt (Aufgabenkarte, PR 908) | |

## Physik

46 Simulationen: 20 × A, 23 × B, 3 × C

| Simulation | Stufe | Was stört | Geplant | Status | PR |
| --- | --- | --- | --- | --- | --- |
| `bewegungsdiagramme` | B | Steigungstext liegt auf der Kurve und auf Achsenzahlen | Text auf Plakette neben die Kurve | offen | |
| `brechung` | B | Messreihe am Anfang leer, Hinweis liegt auf dem Messpunkt | Blasse Vorschau, Hinweis freistellen | offen | |
| `dichte-auftrieb` | B | Stoffnamen an der Dichteachse überdecken sich, Ballontexte auf dem Bild | Namen entzerren, Plaketten | offen | |
| `diode-transistor` | B | Schaltungen sehr dünn und klein, Gleichrichter und Emitterschaltung ohne echte Bauteile | Bauteile größer und plastisch, vorhandene Fotos nutzen | offen | |
| `doppelspalt` | A | – | – | – | |
| `doppler-effekt` | A | – | – | – | |
| `einfacher-stromkreis` | A | – | – | – | |
| `elektronenbeugung` | A | – | – | – | |
| `energieerhaltung` | A | – | – | – | |
| `energieversorgung` | B | Beschriftung im Sankey und am Stausee schwer lesbar | Texte freistellen | offen | |
| `fadenpendel` | B | Diagramme am Anfang leer | Blasse Vorschaukurven | offen | |
| `federpendel` | B | Diagramme am Anfang leer, viel Fläche rechts neben der Feder | Blasse Vorschaukurven, Szene größer | offen | |
| `feldlinien` | B | Rechte Karte halb leer, Plattenkondensator klein auf leerer Fläche | Kondensator groß und plastisch, Karte füllen | offen | |
| `freier-fall` | B | Fallturm fast leer, Reaktionsdiagramm leer | Hintergrund mit Tiefe, blasse Vorschau | offen | |
| `gasgesetze` | A | – | – | – | |
| `hebelgesetz` | A | – | – | – | |
| `hookesches-gesetz` | B | Diagramm am Anfang leer | Blasse Vorschau | offen | |
| `hr-diagramm` | B | Sternnamen und Radiuslinien überdecken sich | Namen entzerren | offen | |
| `hubble` | B | Eigene Messreihe startet leer, Beschriftung auf den Galaxien | Teleskop mit Vorschau, Plaketten | offen | |
| `induktion` | B | Spannungsdiagramm am Anfang leer, Magnet klein | Blasse Vorschaukurve, Magnet und Spule größer | offen | |
| `interferenz` | A | – | – | – | |
| `kondensator` | B | Schaltung nur als dünner Plan, echte Bauteile winzig | Echte Bauteile in den Kreis setzen | offen | |
| `kraefteaddition` | B | Kräfteparallelogramm nur als Vektoren auf leerem Raster | Gegenstand am Angriffspunkt, Namen freistellen | offen | |
| `kreisbewegung` | B | Kugel an der Schnur klein auf leerer Fläche | Szene größer mit Boden und Tiefe | offen | |
| `licht-schatten` | A | – | – | – | |
| `linienspektren` | A | – | – | – | |
| `linsen` | B | Beschriftung an Brennpunkten und Bild überdeckt sich bei Endwerten | Texte freistellen | offen | |
| `lorentzkraft` | A | – | – | – | |
| `magnete` | C | Eisennagel, Magnetfeld und Zuordnung klein auf weißer Fläche, Karten halb leer | Echte Gegenstände groß auf dem Tisch, Nagel plastisch mit Elementarmagneten | offen | |
| `magnetfeld-spule` | C | Relais, Motor und Messreihe sind Umrisse auf weißer Fläche | Relais, Motor und Messplatz plastisch, vorhandene Fotos groß | offen | |
| `messunsicherheit` | C | Messreihen starten leer, Gegenstand ist ein blauer Balken | Echter Messgegenstand mit Lineal, blasse Beispielreihe | offen | |
| `ohmsches-gesetz` | A | – | – | – | |
| `photoeffekt` | A | – | – | – | |
| `planetenbahnen` | B | Diagramme am Anfang leer | Blasse Vorschau wie beim freien Fall | offen | |
| `radioaktiver-zerfall` | B | Hinweis liegt auf der Kurve | Hinweis freistellen | offen | |
| `reflexion` | A | – | – | – | |
| `reihe-parallel` | B | Schaltung ohne Karten, rechts und unten freie Fläche | Bauteile größer, Messwerte in eine Karte | offen | |
| `resonanz` | B | Zeitdiagramm am Anfang leer | Blasse Vorschau | offen | |
| `schall` | B | Monochord und Teilchenansicht flach, Karten halb leer | Klangkörper plastisch, Platz nutzen | offen | |
| `schiefe-ebene` | B | Rampe klein, ein Drittel der Szene ist Tischfläche | Rampe größer, Kraftnamen auf Plaketten | offen | |
| `schiefer-wurf` | A | – | – | – | |
| `stehende-wellen` | A | – | – | – | |
| `stoesse` | A | – | – | – | |
| `teilchenmodell` | A | – | – | – | |
| `wellen-ausbreitung` | A | – | – | – | |
| `zeitdilatation` | A | – | – | – | |

## Mathematik

Folgt nach der Physik.
