# Brennstoffzelle (brennstoffzelle) – Schwerpunkt

Klassenstufen: 9–13 · Thema `brennstoffzelle` in `docs/lehrplaene/CHEMIE-UEBERSICHT.md` (15 Länder, überwiegend verbindlich, typischer Jahrgang 11–12) · Niveau: Grundansicht für Klasse 9/10 und gA (Aufbau, Kreislauf mit Elektrolyse, Stapel), Kennlinie, Energiebilanz mit ΔG und Wirkungsgrad als Vertiefung

Abgrenzung: Die galvanische Zelle allgemein zeigt Nr. 3, die Elektrolyse Nr. 6, die Rechnung mit Ladung Nr. 7, ΔG = ΔH − T·ΔS die freie Enthalpie. Batterien und Akkus (Nr. 28) speichern ihre Stoffe in der Zelle; hier werden die Stoffe **von außen zugeführt**. Es geht um Aufbau und Elektrodenreaktionen verschiedener Brennstoffzellen, die Kennlinie, die Energiebilanz (warum der Wirkungsgrad nicht durch Carnot begrenzt ist) und die Rechnung mit Gasmengen im Stapel und im Wasserstoff-Kreislauf.

## Lernziele

1. Den Aufbau einer Brennstoffzelle beschreiben: Gaszufuhr, Anode (Minuspol), Elektrolyt bzw. Membran, Kathode (Pluspol), Katalysator, äußerer Stromkreis.
2. Die Elektrodenreaktionen der Wasserstoff-Sauerstoff-Zelle aufstellen, für saure Membran (PEM: H⁺ wandert) und alkalischen Elektrolyten (AFC: OH⁻ wandert), und die Gesamtreaktion bilden. Erkennen: Es ist die Knallgasreaktion, aber ohne Flamme („kalte Verbrennung“).
3. Brennstoffzelle und Elektrolyse als Umkehrung voneinander erkennen; Wasserstoff als Energiespeicher (Strom → Wasserstoff → Strom) und den Wirkungsgrad dieser Kette abschätzen.
4. Mit Faraday rechnen: Wasserstoff- und Sauerstoffverbrauch und Wasserbildung aus Strom, Zeit und Zellenzahl; Stapel (Stack) als Reihenschaltung.
5. (eA) Die Zellspannung aus ΔG berechnen: E° = −ΔG°/(z·F) = 1,23 V; die thermoneutrale Spannung aus ΔH (1,48 V) und den größten Wirkungsgrad ΔG/ΔH (83 %) deuten.
6. (eA) Die Kennlinie U(j) deuten: Aktivierungs-, ohmsche und Konzentrationsverluste; Leistung P = U·I mit Maximum; Wirkungsgrad sinkt mit steigendem Strom.
7. (eA) Brennstoffzellentypen (PEM, AFC, SOFC, Direkt-Methanol) nach Elektrolyt, wanderndem Ion, Temperatur und Brennstoff vergleichen; Temperatureinfluss auf E und Vergleich mit dem Carnot-Wirkungsgrad einer Wärmekraftmaschine.

## Fehlvorstellungen und wie die Simulation sie widerlegt

1. **„Die Brennstoffzelle verbrennt Wasserstoff.“** Ansicht Aufbau: Wasserstoff und Sauerstoff treffen nie aufeinander; die Membran trennt sie. Oxidation an der Anode, Reduktion an der Kathode, die Elektronen laufen durch den Draht. Es gibt keine Flamme.
2. **„Eine Brennstoffzelle speichert Energie wie ein Akku.“** Aufbau und Stapel: Die Stoffe kommen aus dem Tank; die Zelle liefert nur, solange Gas nachströmt. Gas zu: Strom null.
3. **„Wasserstoff ist eine Energiequelle.“** Kreislauf: Wasserstoff muss erst mit Strom hergestellt werden; zurück kommt weniger als hineingesteckt wurde.
4. **„Durch die Membran wandern Elektronen.“** Die Membran lässt nur Ionen durch (H⁺ bei PEM, OH⁻ bei AFC, O²⁻ bei SOFC); Elektronen müssen außen herum.
5. **„1,23 V liegen immer an.“** Kennlinie: Schon ohne Strom ist die Spannung kleiner, unter Last sinkt sie weiter (Verluste); bei 0,7 V wird gut die Hälfte der Energie zu Wärme.
6. **„Wirkungsgrad 100 % wäre möglich, wenn alles ideal ist.“** Energiebilanz: Auch ideal geht T·ΔS als Wärme ab; der größte Wirkungsgrad ist ΔG/ΔH.
7. **„Wie bei jeder Maschine begrenzt Carnot den Wirkungsgrad.“** Energiebilanz (vertieft): Die Brennstoffzelle ist keine Wärmekraftmaschine; bei niedriger Temperatur liegt ihr Höchstwert über dem Carnot-Wert.

## Ebenen (alle drei, gekoppelt)

- **Stoff:** Schnittbild der Zelle mit Gaskanälen, Gasdiffusionslagen, Katalysatorschicht und Membran; Gaszufuhr und Abgas; Wassertröpfchen; Verbraucher (Lampe, Motor mit Ventilator); Schulversuch mit Solarmodul, Elektrolyseur, Gasspeichern und Brennstoffzelle; Stapel aus vielen Zellen; Tank.
- **Teilchen:** H₂-Moleküle zerfallen am Katalysator in H⁺ und Elektronen; H⁺ wandert durch die Membran; O₂ nimmt Elektronen auf und bildet mit H⁺ Wasser. Bei AFC wandert OH⁻, bei SOFC O²⁻ in die andere Richtung, bei der Direkt-Methanol-Zelle entsteht CO₂.
- **Symbol:** Halbgleichungen mit Oxidationszahlen und Gesamtgleichung; Kennlinie U(j) und Leistung P(j); Energiediagramm ΔH, ΔG, T·ΔS; Wirkungsgrad gegen Temperatur mit Carnot-Kurve; Rechenweg n = I·t/(z·F).

## Ansichten (mode)

1. **Aufbau** – Schnitt durch eine Zelle, Typ wählbar (PEM, alkalisch, vertieft Festoxid und Direkt-Methanol). Abspielen: Gas strömt ein, Teilchen reagieren an den Katalysatoren, Ionen wandern durch den Elektrolyten, Elektronen durch den Draht über den Verbraucher, Wasser (bzw. CO₂) strömt ab. Teile antippen. Gaszufuhr abstellbar (Strom bricht ab). Reaktionskarte mit Halbgleichungen.
2. **Kennlinie** (vertieft, auch im Einstieg ohne Verlustaufteilung) – U(j) und P(j) für den gewählten Typ; Arbeitspunkt mit Stromdichte-Regler; Wirkungsgrad und Wärme am Arbeitspunkt; Temperatur und Druck verändern die Kurve; Verlustbalken (Aktivierung, Ohm, Konzentration); Leistungsmaximum markiert.
3. **Energie** – Energiebilanz je Mol Wasserstoff: ΔH (Brennwert/Heizwert, Wasser flüssig oder gasförmig), ΔG (elektrisch höchstens nutzbar) und T·ΔS (Wärme auch im Idealfall); Sankey-Diagramm für den Arbeitspunkt; vertieft: E und größter Wirkungsgrad gegen die Temperatur mit Carnot-Kurve, Schnittpunkt bei rund 1000 °C.
4. **Stapel** – n Zellen in Reihe mit Fläche A und Strom I: Spannung, Leistung, Wasserstoffverbrauch (mol/s, g/h, L/min), Luftbedarf, Wasserbildung; Anwendungen (Schulzelle, Notstrom, Hausheizung, Auto, Bus); Tank → Laufzeit; Rechenweg nach Faraday.
5. **Kreislauf** – Schulversuch: Solarmodul → Elektrolyseur → Gasspeicher (H₂ und O₂ im Verhältnis 2 : 1) → Brennstoffzelle → Ventilator. Umschalten zwischen Speichern und Nutzen; Gasvolumina wachsen bzw. sinken nach Faraday; Energie hinein und heraus; Wirkungsgrad der Kette im Vergleich mit einem Akku.

## Interaktion

- Regler: Zelltyp, Verbraucher/Stromdichte, Temperatur, Druck, Gaszufuhr, Anzahl Zellen, Zellfläche, Strom, Anwendung, Tankinhalt, Sonne/Phase im Kreislauf, Basis Brennwert/Heizwert.
- Aktionen: „Gas nachfüllen“, „Neu starten“, „Kennlinie merken“.
- Abspielen: Teilchen im Schnitt, Zeitraffer im Kreislauf und im Stapel (Tank leert sich).
- Antippen: Bauteile im Schnitt, Arbeitspunkt auf der Kennlinie verschieben.

## Beispiele (presets, ≥ 8)

1. PEM-Brennstoffzelle mit Motor
2. Alkalische Brennstoffzelle: OH⁻ wandert
3. Gas abgestellt: Der Strom bricht ab
4. Kennlinie der PEM-Zelle bei 0,7 V
5. Leistungsmaximum der Kennlinie (vertieft)
6. Energiebilanz: 1,23 V und 1,48 V
7. Wirkungsgrad gegen Temperatur: Carnot (vertieft)
8. Festoxid-Zelle bei 800 °C (vertieft)
9. Direkt-Methanol-Zelle: CO₂ entsteht (vertieft)
10. Stapel im Auto
11. Hausheizung mit Brennstoffzelle
12. Schulversuch: Wasserstoff speichern
13. Schulversuch: Gespeicherten Wasserstoff nutzen
14. Strom → Wasserstoff → Strom: Wirkungsgrad der Kette

## Aufgaben (12, zwei Niveaus)

Grundniveau:
1. Elektrodenreaktionen der PEM-Zelle aufstellen, Minuspol und Pluspol zuordnen.
2. Warum ist eine Brennstoffzelle keine Verbrennung? Begründung am Aufbau.
3. Elektrolyse und Brennstoffzelle als Umkehrung: Gleichungen vergleichen; warum entsteht doppelt so viel Wasserstoff wie Sauerstoff?
4. Gasvolumen: Wie viel Wasserstoff verbraucht die Schulzelle bei 0,3 A in 10 Minuten?
5. Stapel: Wie viele Zellen zu je 0,7 V für 230 V? Leistung bei 100 A.
6. Wasserstoff als Speicher: Wirkungsgrad der Kette Elektrolyse (70 %) und Brennstoffzelle (50 %); Vergleich mit einem Akku.

Erhöhtes Niveau:
7. E° aus ΔG° berechnen (1,23 V); thermoneutrale Spannung aus ΔH (1,48 V); größter Wirkungsgrad.
8. Alkalische Zelle: Halbgleichungen, wanderndes Ion; warum ist die Gesamtreaktion gleich?
9. Kennlinie: Verluste am Arbeitspunkt benennen; Wirkungsgrad und Wärme bei 0,6 V und 1 A/cm².
10. Carnot-Vergleich: Wirkungsgrad der Brennstoffzelle (gasförmiges Wasser) und einer Wärmekraftmaschine bei 800 °C.
11. Auto: Wasserstoffverbrauch eines Stapels (330 Zellen, 300 A) und Laufzeit mit 5,6 kg Wasserstoff.
12. Direkt-Methanol-Zelle: Halbgleichungen mit z = 6, E° aus ΔG°.

## Prüfwerte (von Hand gerechnet)

| Vorgang | Rechnung | Ergebnis |
| --- | --- | --- |
| ΔS° (Wasser flüssig) | 70,0 − 130,7 − ½ · 205,2 | −163,3 J/(mol·K) |
| ΔG° (Wasser flüssig) | −285,8 kJ/mol + 298,15 K · 0,1633 kJ/(mol·K) | −237,1 kJ/mol |
| E° | 237 110 / (2 · 96 485) | 1,229 V |
| thermoneutrale Spannung | 285 800 / (2 · 96 485) | 1,481 V |
| größter Wirkungsgrad (Brennwert) | 237,1 / 285,8 | 83,0 % |
| ΔG° (Wasser gasförmig) | −241,8 + 298,15 · 0,0445 | −228,5 kJ/mol; 1,184 V; 94,5 % |
| SOFC 800 °C (Modellannahme ΔH, ΔS konstant) | −241,8 + 1073,15 · 0,0445 | −194,0 kJ/mol; 1,006 V; 80,2 % |
| Carnot 800 °C / 25 °C | 1 − 298,15 / 1073,15 | 72,2 % |
| Schnittpunkt Carnot = ΔG/ΔH (gasförmig) | T² = 298,15 · 241 800 / 44,5 | 1273 K ≈ 1000 °C |
| Spannungswirkungsgrad bei 0,7 V | 0,7 / 1,481 | 47 % |
| H₂ je Ampere und Zelle | 1 / (2 · 96 485) | 5,18 µmol/s = 37,6 mg/h |
| Schulzelle 0,3 A, 10 min | 0,3 · 600 / 192 970 · 24,47 L/mol | 0,933 mmol; 22,8 mL H₂; 11,4 mL O₂ |
| Auto: 330 Zellen, 300 A | 330 · 300 / 192 970 | 0,513 mol/s = 3,72 kg/h |
| Auto bei 0,65 V | 330 · 0,65 V · 300 A | 64,4 kW; 5,6 kg reichen 1,5 h |
| 230 V aus 0,7-V-Zellen | 230 / 0,7 | 329 Zellen |
| Kette Elektrolyse · Brennstoffzelle | 0,70 · 0,50 | 35 % |
| Methanol: ΔH°, ΔS°, ΔG° | −393,5 − 2 · 285,8 + 239,2; 213,8 + 140,0 − 126,8 − 307,8 | −725,9 kJ/mol; −80,8 J/(mol·K); −701,8 kJ/mol |
| E° Methanol | 701 800 / (6 · 96 485) | 1,212 V |

## Verwendete Kern-Bausteine und Tabellenwerte

- Vorhanden: `THERMO` (H₂, O₂, H₂O(l), H₂O(g), CO₂, CH₃OH(l)), `reactionEnergetics`, `gibbs`, `gibbsFromVoltage`, `FARADAY`, `R`, Molmassen, `faradayGasVolume`, `drawLightBulb`, `drawMotor`, `drawMeter`, `drawCable`, Netzgerät/Zeigerinstrument aus `devices.ts`, Plot und Surface.
- Neu im Kern (eigene `Kern:`-Commits, nur Ergänzungen, mit Tests):
  - `data/fuelcells.ts`: Zelltypen PEM, AFC, SOFC, DMFC mit Elektrolyt, wanderndem Ion, Betriebstemperatur, Brennstoff, Elektrodenreaktionen (als Gleichungstext, im Test auf Atom- und Ladungsbilanz geprüft) und Kennlinienparametern (alle **Richtwerte**).
  - `calc/fuelcell.ts`: reversible Spannung E(T, p) aus ΔH und ΔS (Modellannahme: ΔH, ΔS temperaturunabhängig) mit Nernst-Druckterm, thermoneutrale Spannung, Kennlinie U(j) mit Aktivierungs- (asinh), Ohm- und Konzentrationsverlust und Brennstoffübertritt, Leistung und Leistungsmaximum, Wirkungsgrade (thermodynamisch, Spannung, Carnot), Stoffströme nach Faraday (H₂, O₂, Luft, Wasser).

## Modellgrenzen, die genannt werden

- Die Kennlinie ist ein einfaches Verlustmodell (Aktivierung, Ohm, Konzentration) mit **Richtwerten** typischer Zellen, keine Messung eines bestimmten Produkts.
- ΔH und ΔS werden als temperaturunabhängig behandelt (**Modellannahme**); über 100 °C rechnet die Simulation mit gasförmigem Wasser.
- Gase werden als ideal gerechnet (24,47 L/mol bei 25 °C und 1,013 bar), Faraday-Wirkungsgrad 100 %.
- Wirkungsgrade von Elektrolyseur, Speicher und Umwandlung im Kreislauf sind gerundete **Richtwerte**; Verdichten oder Verflüssigen des Wasserstoffs ist nicht berücksichtigt.
- Teilchen im Schnitt sind ein Modell: Die Katalysatorschicht ist stark vergrößert, Zahlenverhältnisse stimmen, Abstände und Geschwindigkeiten nicht.

## Sicherheit

- Wasserstoff bildet mit Luft explosive Gemische (Knallgas); im Schulversuch nur kleine Mengen aus dem Elektrolyseur, Knallgasprobe nur nach Anleitung der Lehrkraft. Keine offenen Flammen in der Nähe.
- Kalilauge (alkalische Zelle) ist ätzend (GHS05); Schutzbrille.
- Die Simulation ersetzt nicht den Versuch mit einem Schul-Brennstoffzellen-Set; das Lernmaterial empfiehlt ihn.

## Bilder (Abschnitt 4.1)

Alle Bilder optional; ohne Bild zeichnet die Simulation alles selbst. Gezeichnet bleiben immer der Schnitt durch die Zelle, Teilchen, Kabel, Messgeräte, Gasstände und Diagramme.

| Schlüssel | Datei | Größe | Hintergrund | Gezeichnet darüber |
| --- | --- | --- | --- | --- |
| `bench` | `labortisch.webp` | 1600 × 1000 | deckend | alles (gleicher Prompt wie Nr. 3) |
| `kit` | `schul-brennstoffzelle.webp` | 640 × 480 | transparent | Wassertropfen (neu) |
| `solar` | `solarmodul.webp` | 800 × 560 | transparent | Sonnenstrahlen (neu) |
| `fan` | `ventilator.webp` | 420 × 560 | transparent | Drehung des Flügels (neu) |
| `stack` | `stapel.webp` | 900 × 560 | transparent | Gasströme, Wasser (neu) |
| `tank` | `wasserstofftank.webp` | 1000 × 360 | transparent | Füllstand (neu) |
| `car` | `wasserstoff-auto.webp` | 1200 × 600 | transparent | – (neu) |
| `bus` | `wasserstoff-bus.webp` | 1400 × 560 | transparent | – (neu) |
| `home` | `hausheizung.webp` | 520 × 720 | transparent | – (neu) |
| `backup` | `notstrom.webp` | 640 × 560 | transparent | – (neu) |
| `plant` | `kraftwerk.webp` | 1000 × 600 | transparent | – (neu) |

Prompts und Ablage: `docs/BILDER.md`, Abschnitt „Brennstoffzelle (brennstoffzelle)“. Titelbild-Motiv: `docs/VORSCHAUBILDER.md`, Abschnitt „Chemie“.
