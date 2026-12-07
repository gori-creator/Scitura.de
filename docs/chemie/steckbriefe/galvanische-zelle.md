# Galvanische Zelle (galvanische-zelle) – Schwerpunkt

Klassenstufen: 11–13 (Einstieg qualitativ teils schon in Klasse 9/10, z. B. BY C9, NW IF7, RP TF12) · Länder: 15, alle verbindlich (nicht gefunden: MV; Thema `galvanische-zelle` in `docs/lehrplaene/CHEMIE-UEBERSICHT.md`) · Niveau: gA verbindlich; Entladung mit Nernst-Gleichung, ΔG° = −z·F·ΔE° und Gleichgewichtskonstante als eA

Lehrplanbezug (Auszug aus der Übersicht):
- BW 3.3.4 (2)–(3) Daniell-Element, 3.4.7 (4)–(7) Zellspannung messen, Doppelschicht
- BY C9 3 Daniell-Element qualitativ; C12 8 Halbzellen, Zellspannung als Potenzialdifferenz
- BE/BB 3.2.9: galvanisches Element bauen und Spannung messen (Pflichtversuch)
- NI Q.4.2 Bau und Funktion, Doppelschicht, Zellspannung, Zelldiagramme
- NW Q.2.1 Aufbau und Funktion, Redox als dynamisches Gleichgewicht, Zellspannung berechnen
- HE Q3.3, SL F.3, ST gA4/eA4, TH 4.1.5.3 Daniell-Element; RP 4.2 Doppelschicht und Zellspannung; SN LB 1 Standardzellspannung
- Pflichtversuche: BE, BB, SN, ST, TH

Abgrenzung zu den Nachbar-Simulationen derselben Sitzung: Die **Spannungsreihe** (Nr. 4) ordnet viele Redoxpaare, misst gegen die Standard-Wasserstoffelektrode und sagt Reaktionen voraus. **Nernst** (Nr. 5) behandelt die Konzentrationsabhängigkeit gezielt, mit Konzentrationszellen und pH. Hier steht **eine** Zelle im Mittelpunkt: wie sie gebaut ist, was in ihr passiert, wie man ihre Spannung berechnet und was beim Betrieb geschieht. Die Spannungsreihe erscheint nur als Leiter mit den beiden gewählten Halbzellen, die Nernst-Gleichung nur dort, wo sich die Konzentrationen beim Entladen ändern.

## Lernziele

1. Aufbau einer galvanischen Zelle beschreiben: zwei Halbzellen, Elektronenleiter (Draht) und Ionenleiter (Salzbrücke/Diaphragma), Zelldiagramm `Zn | Zn²⁺ ‖ Cu²⁺ | Cu` lesen und schreiben.
2. Anode und Kathode über den Vorgang festlegen (Anode = Oxidation, Kathode = Reduktion), dazu Minus- und Pluspol, Richtung des Elektronenflusses im Draht und Wanderung der Ionen in der Salzbrücke.
3. Teilgleichungen und Gesamtgleichung aufstellen (Elektronenzahl ausgleichen) und die Zellspannung unter Standardbedingungen berechnen: ΔE° = E°(Kathode) − E°(Anode).
4. Die Entstehung des Elektrodenpotenzials mit dem Modell der elektrochemischen Doppelschicht erklären; begründen, warum man ein einzelnes Elektrodenpotenzial nicht messen kann.
5. (eA) Den Betrieb einer Zelle beschreiben: Konzentrationen und Elektrodenmassen ändern sich, die Spannung sinkt nach Nernst, bis das Gleichgewicht erreicht ist (U = 0). Zusammenhang ΔG° = −z·F·ΔE° und K = e^(z·F·ΔE°/(R·T)); umgesetzte Stoffmenge aus der Ladung (n = Q/(z·F)).

## Fehlvorstellungen und wie die Simulation sie widerlegt

1. **„Die Elektronen fließen durch die Salzbrücke (oder durch die Lösung) zurück.“** In der Teilchenansicht wandern Elektronen nur im Draht, in der Salzbrücke nur Ionen (Anionen zur Anode, Kationen zur Kathode), in der Lösung nur Ionen. Ein Zähler zeigt für jede Stelle des Stromkreises, welche Ladungsträger sie passieren. Nimmt man die Salzbrücke heraus, steht alles still: kein Strom, das Messgerät zeigt 0 V.
2. **„Die Anode ist immer der Pluspol.“** (oft aus der Elektrolyse oder der Physik übernommen) Die Beschriftung leitet sich sichtbar aus dem Vorgang ab: Wo oxidiert wird, ist die Anode; in der galvanischen Zelle ist sie der Minuspol, weil dort Elektronen entstehen. Vertauscht man die Halbzellen links und rechts, wandern Anode, Kathode und Pole mit; es kommt auf das Redoxpaar an, nicht auf die Seite. Ein Hinweis verweist auf die Elektrolyse (Nr. 6), wo die Anode der Pluspol ist.
3. **„Eine größere Elektrode oder mehr Lösung gibt eine höhere Spannung.“** Regler für Elektrodenfläche und Lösungsvolumen ändern Stromstärke, Innenwiderstand und Laufzeit, aber nicht die Leerlaufspannung (Anzeige bleibt 1,10 V). Die Spannung hängt nur von den Redoxpaaren und den Konzentrationen ab.
4. **„Die Zelle ist leer, wenn das Zink aufgebraucht ist“ bzw. „die Spannung sinkt gleichmäßig.“** Die Ansicht „Betrieb“ zeigt die Spannung über der Zeit: Sie bleibt lange fast gleich (Nernst: Faktor 0,059 V/z je Zehnerpotenz) und bricht erst ein, wenn ein Reaktionspartner fast verbraucht ist. Im Daniell-Element mit gleichen Volumina ist das meist das Cu²⁺; viel Zink bleibt übrig. Am Ende ist U = 0: Die Zelle hat das Gleichgewicht erreicht, nicht „keine Stoffe mehr“.
5. **„Man kann das Potenzial einer Halbzelle direkt messen.“** Das Messgerät hat zwei Anschlüsse; in der Ansicht „Doppelschicht“ sieht man, dass die Lösung keinen zweiten Anschluss hat, ohne eine neue Grenzfläche zu schaffen. Gemessen wird immer eine Differenz; Bezug ist die Standard-Wasserstoff-Halbzelle (als wählbare Halbzelle vorhanden, ausführlich in Nr. 4).
6. **„Bei 2 Ag⁺ + 2 e⁻ → 2 Ag verdoppelt sich das Potenzial.“** Bei der Zelle Zn/Ag wird die Silber-Teilgleichung mit 2 multipliziert, die Spannungsleiter zeigt aber weiter +0,80 V (intensive Größe). Daneben wächst ΔG° = −z·F·ΔE° mit z (extensive Größe), sichtbar in der Ansicht „Energie“.
7. **„Die Lösungen laden sich auf.“** Ohne Salzbrücke steht in der Teilchenansicht alles still, und der Hinweis rechnet vor: Schon weniger als 10⁻¹⁶ mol umgesetzter Elektronen (Daniell: etwa 6 · 10⁻¹⁷ mol, Lösung als Kugel mit 5 cm Radius genähert) würden eine Gegenspannung in Höhe der Zellspannung aufbauen; die Reaktion kommt also gar nicht erst in Gang. Mit Salzbrücke bleibt jede Lösung neutral, weil Ionen nachwandern (Zähler „durch die Salzbrücke“).

## Ebenen (alle drei, gekoppelt)

- **Stoff:** zwei Bechergläser mit Elektroden, Salzbrücke (U-Rohr mit KNO₃), Spannungsmessgerät oder Verbraucher (Lampe, Motor, Widerstand), Farbe der Lösungen (Cu²⁺ blau, Fe³⁺ gelb, Ni²⁺ grün, farblos sonst), Elektrode wird beim Betrieb sichtbar dünner bzw. dicker, Kupferbelag.
- **Teilchen:** Ausschnitt an der Elektrodenoberfläche und im Draht: Metall-Ionen verlassen das Gitter bzw. lagern sich an, Elektronen im Draht, Ionen in der Salzbrücke, Doppelschicht als Ladungstrennung.
- **Symbol:** Zelldiagramm, Teilgleichungen (Oxidation, Reduktion) mit Zustandsangaben, Gesamtgleichung, Potenzialleiter mit ΔE°, U-t-Diagramm, Rechenweg ΔE° und ΔG°.

## Ansichten (mode)

1. **Aufbau** – Die ganze Zelle im Labor: Halbzellen links und rechts wählen, Salzbrücke einsetzen oder herausnehmen, Messgerät oder Verbraucher anschließen. Anode/Kathode, Pole, Elektronenrichtung und Ionenwanderung werden eingeblendet; darunter Zelldiagramm, Teilgleichungen und Gesamtgleichung mit ausgeglichener Elektronenzahl. Vorhersage-Schritt: erst tippen, welche Elektrode der Minuspol ist, dann auflösen.
2. **Teilchen** – Vergrößerte Ausschnitte (Anode, Draht, Salzbrücke, Kathode) mit bewegten Teilchen: Zn²⁺ verlässt das Gitter, Elektronen wandern durch den Draht, Cu²⁺ nimmt an der Kathode zwei Elektronen auf, NO₃⁻ wandert zur Anode, K⁺ zur Kathode. Zähler für Ladungsträger je Abschnitt (Fehlvorstellung 1). Gekoppelt mit „Aufbau“: dieselbe Zelle, Salzbrücke raus → Stillstand.
3. **Doppelschicht** – Eine einzelne Halbzelle ohne Verbindung: Gleichgewicht Me ⇌ Me^z+ + z e⁻ an der Oberfläche, Ladungstrennung, qualitatives Potenzialbild für ein unedles (Zn) und ein edles Metall (Cu) nebeneinander. Zeigt, warum zwei verschiedene Halbzellen eine Spannung ergeben und warum man nur Differenzen messen kann. Rein qualitativ, als Modell gekennzeichnet.
4. **Betrieb** (vertieft) – Zelle mit Verbraucher (Widerstand R) im Zeitraffer: Stromstärke I = U/(R + R_i), Spannung aus Nernst für die aktuellen Konzentrationen, Konzentrationen und Elektrodenmassen aus der geflossenen Ladung (Faraday). Diagramme U(t), I(t) und c(t). Am Ende Gleichgewicht, U = 0. Regler für Volumen, Startkonzentrationen, Elektrodenfläche, R.
5. **Energie** (vertieft) – Potenzialleiter der beiden Halbzellen mit E (bzw. E°), Pfeil ΔE, Rechenweg ΔE = E(Kathode) − E(Anode), dazu ΔG = −z·F·ΔE (Einheiten sichtbar umgerechnet) und K. Zeigt im Betrieb, wie ΔE und ΔG gemeinsam auf null fallen und Q auf K steigt.

Einfache Ansicht (Einstieg, Sek. I/gA): Aufbau, Teilchen und Doppelschicht, nur Metall/Metallion-Halbzellen, keine Diagramme. Vertiefte Ansicht: zusätzlich Betrieb und Energie, Redox-Halbzellen mit Platin (Fe³⁺/Fe²⁺, H⁺/H₂, Cl₂/Cl⁻), Konzentrationen frei wählbar.

## Interaktion

- Auswahl je Halbzelle (links, rechts): Zn, Cu, Ag, Fe, Ni, Pb, Sn, Mg, Al als Metall/Metallion; vertieft zusätzlich H⁺/H₂ (Pt), Fe³⁺/Fe²⁺ (Pt), Cl₂/Cl⁻ (Pt). E°-Werte aus `HALF_CELLS`.
- Schalter: Salzbrücke, Messgerät/Verbraucher (Voltmeter, Lampe, Motor, Widerstand), Messgerät umpolen (zeigt dann negative Spannung: Vorzeichen der Anzeige hängt vom Anschluss ab), Beschriftung Anode/Kathode, Zahlenwerte.
- Regler (vertieft): Konzentrationen der Ionen je Halbzelle (0,001–2 mol/L, logarithmisch), Volumen je Halbzelle (50–500 mL), Elektrodenfläche, Lastwiderstand, Zeitraffer.
- Tippen: Elektrode antippen zeigt die zugehörige Teilgleichung; Vorhersage „Wo ist der Minuspol?“.
- Knöpfe: Start/Pause (Betrieb), Zurücksetzen, „Halbzellen tauschen“.

## Beispiele (presets, ≥ 8)

1. Daniell-Element Zn/Cu unter Standardbedingungen (Startzustand)
2. Ohne Salzbrücke (kein Strom, 0 V)
3. Halbzellen vertauscht (Anode wandert mit; umgepoltes Messgerät zeigt −1,10 V)
4. Zink-Silber-Zelle (Faktor 2 in der Silber-Teilgleichung, ΔE° = 1,56 V)
5. Kupfer gegen Standard-Wasserstoff-Halbzelle (0,34 V)
6. Zink gegen Standard-Wasserstoff-Halbzelle (0,76 V, Zink ist Anode)
7. Blei/Kupfer (0,47 V) und Nickel/Chlor (1,62 V) aus dem Unterricht bekannter Zellen
8. Redoxzelle ohne Metall-Ionen: Sn²⁺/Sn⁴⁺ ‖ Fe³⁺/Fe²⁺ an Platin (0,77 V − 0,15 V = 0,62 V)
9. Daniell-Element im Betrieb bis zum Gleichgewicht (Spannung bricht erst am Ende ein)
10. Große gegen kleine Elektrode (gleiche Spannung, andere Stromstärke)
11. Magnesium/Kupfer: hohe Spannung, Magnesium als „Opfer“ (Ausblick auf Korrosion, Nr. 30)

## Aufgaben (≥ 10, zwei Niveaus)

Grundniveau:
1. Zn/Cu: Minuspol vorhersagen, dann Elektronenrichtung im Draht angeben (Vorhersage).
2. Teilgleichungen und Gesamtgleichung für Zn/Ag aufstellen.
3. Zellspannung Pb/Cu aus der Tabelle berechnen (0,47 V).
4. Zelldiagramm für die eingestellte Zelle schreiben (Ni/Cl₂ … oder Fe/Cu).
5. Erklären, warum ohne Salzbrücke kein Strom fließt (Ladungsbilanz).
6. Welche Ionen wandern in der Salzbrücke wohin? (KNO₃, Daniell)

Erhöhtes Niveau:
7. ΔG° des Daniell-Elements berechnen (−212 kJ/mol).
8. Zellspannung bei c(Zn²⁺) = 0,1 mol/L, c(Cu²⁺) = 1 mol/L (1,13 V) und bei c(Cu²⁺) = 0,01 mol/L, c(Zn²⁺) = 1 mol/L (1,04 V).
9. Massenänderung der Elektroden nach 1 A·h (Zn −1,22 g, Cu +1,19 g).
10. Erklären, warum die Spannung im Betrieb lange konstant bleibt und dann einbricht (Nernst, Logarithmus).
11. Gleichgewichtskonstante des Daniell-Elements (K ≈ 1,5 · 10³⁷) und Deutung: Die Reaktion läuft praktisch vollständig ab.
12. Welche Halbzellen-Kombination aus der Auswahl liefert die größte Spannung? Begründen (Mg/Ag bzw. mit Cl₂).

## Prüfwerte (von Hand gerechnet)

Tabellenwerte aus `HALF_CELLS` (CRC, gerundet): E°(Zn²⁺/Zn) = −0,76 V, E°(Cu²⁺/Cu) = +0,34 V, E°(Ag⁺/Ag) = +0,80 V, E°(Pb²⁺/Pb) = −0,13 V, E°(Ni²⁺/Ni) = −0,26 V, E°(Cl₂/Cl⁻) = +1,36 V. Konstanten aus `constants.ts`: F = 96 485,33 C/mol, R = 8,314 J/(mol·K), T = 298,15 K.

1. Daniell: ΔE° = 0,34 V − (−0,76 V) = **1,10 V** (Tabelle).
2. Zn/Ag: ΔE° = 0,80 V − (−0,76 V) = **1,56 V**; ΔG° = −2 · 96 485 C/mol · 1,56 V = **−301,0 kJ/mol**.
3. Daniell ΔG° = −2 · 96 485 · 1,10 J/mol = **−212,3 kJ/mol**; K = e^(2·96 485·1,10/(8,314·298,15)) = **1,54 · 10³⁷** (Rechnung über mehrere Schritte).
4. Nernst: c(Zn²⁺) = 0,1 mol/L, c(Cu²⁺) = 1 mol/L: U = 1,10 V − (0,05916 V/2) · lg(0,1/1) = **1,130 V**; c(Zn²⁺) = 1, c(Cu²⁺) = 0,01: U = **1,041 V**.
5. Faraday: Q = 1 A · 3600 s: Δm(Zn) = 65,38 · 3600/(2 · 96 485) g = **1,220 g**, Δm(Cu) = **1,185 g**, Δm(Ag) = **4,025 g**.
6. Pb/Cu: **0,47 V** (im Unterrichtsskript mit E°(Cu) = 0,35 V: 0,48 V; Abweichung im Lernmaterial erwähnt, dass Tabellen in der zweiten Nachkommastelle schwanken). Ni/Cl₂: 1,36 V − (−0,26 V) = **1,62 V**.

## Verwendete Kern-Bausteine und Tabellenwerte

- `HALF_CELLS`, `halfCellById`, `halfCellPotential`, `nernst`, `nernstSlope`, `cellVoltage`, `faradayMass`, `chargeFor`, `equilibriumConstantFromVoltage`, `integrate` (RK4), `parseEquation`, `checkBalance`, `equationText`, `FARADAY`, `GAS_CONSTANT`, `T_STANDARD`, `elementBySymbol` (molare Massen).
- Zeichnen: `drawBeaker`, `drawElectrode`, `drawSaltBridge`, `drawCable`, `drawMeter`, `liquidColor`, `drawAtom`/Ionen, `ParticleBox`.
- **Fehlt im Kern (selbst ergänzen, eigene `Kern:`-Commits):** Verbraucher-Zeichnungen (Glühlampe, Motor, Widerstand) in `draw/lab.ts`; ggf. Platinelektrode mit Gaszufuhr (Wasserstoff-Halbzelle) als Variante von `drawElectrode`; ggf. eine Hilfsfunktion, die aus zwei Halbzellen die Gesamtgleichung mit ausgeglichener Elektronenzahl bildet (`combineHalfCells`), damit Spannungsreihe, Nernst, Batterien und Korrosion sie mitbenutzen.

## Modellgrenzen, die genannt werden

- Konzentrationen statt Aktivitäten (bei 1 mol/L weichen Aktivitäten deutlich ab; die gemessene Spannung des Daniell-Elements liegt deshalb leicht anders).
- Standardpotenziale gelten für 25 °C; die Temperaturabhängigkeit von E° wird nicht modelliert, nur der Nernst-Faktor R·T/F.
- Innenwiderstand als fester Wert aus Salzbrücke und Elektrodenfläche, Überspannungen und Diffusionspotenzial der Salzbrücke werden vernachlässigt.
- Doppelschicht als anschauliches Modell (Ladungstrennung), kein maßstäbliches Bild; tatsächlich treten nur winzige Stoffmengen in die Lösung über.
- Zeitraffer im Betrieb: Die Zeitachse ist echt (aus Faraday), die Animation aber beschleunigt.

## Sicherheit

- Schulversuch Daniell-Element mit Zinksulfat- und Kupfersulfatlösung: Schutzbrille, Kupfersulfat ist gesundheitsschädlich und umweltgefährlich (GHS07, GHS09), Zinksulfat ist gesundheitsschädlich, schädigt die Augen schwer und ist umweltgefährlich (GHS05, GHS07, GHS09); Reste in den Schwermetallabfall.
- Chlor-Halbzelle nur als Rechenbeispiel, nicht als Schülerversuch (Abzug, giftiges Gas).
- Lernmaterial empfiehlt den Realversuch (Pflichtversuch in BE, BB, SN, ST, TH).

## Bilder (Abschnitt 4.1)

Ordner `src/assets/sims/galvanische-zelle/`. Alle Bilder sind optional; ohne Bild zeichnet die Simulation die vorhandenen Kern-Bausteine (`drawElectrode`, `drawMeter`, `drawLightBulb`, `drawMotor`, `drawResistor`) bzw. eine schlichte Tischkante. Prompts in `docs/BILDER.md` unter „Chemie“, Abschnitt „Galvanische Zelle (galvanische-zelle)“.

| Schlüssel | Datei | Größe | Hintergrund | Gezeichnet darüber |
| --- | --- | --- | --- | --- |
| `bench` | `labortisch.webp` | 1600 × 1000 | deckend | alles (Gläser, Kabel, Beschriftungen); nur in „Aufbau“ und „Betrieb“ |
| `voltmeter` | `voltmeter.webp` | 520 × 400 | transparent | Ziffern der Anzeige, Buchsen-Anschlüsse der Kabel |
| `bulb` | `gluehlampe.webp` | 300 × 420 | transparent | Glühen und Schein (Helligkeit aus der Leistung) |
| `motor` | `motor.webp` | 360 × 300 | transparent | Propeller (dreht sich mit der Stromstärke) |
| `resistor` | `widerstand.webp` | 400 × 220 | transparent | Wert des Widerstands als Etikett |
| `zn`, `cu`, `ag`, `fe`, `ni`, `pb`, `sn`, `mg`, `al` | `blech-zink.webp`, `blech-kupfer.webp`, `blech-silber.webp`, `blech-eisen.webp`, `blech-nickel.webp`, `blech-blei.webp`, `blech-zinn.webp`, `blech-magnesium.webp`, `blech-aluminium.webp` | je 96 × 512 | transparent | Klemme, Kabel, Kupfer-/Silberbelag beim Betrieb; die Breite des Blechs folgt der Masse |
| `pt` | `blech-platin.webp` | 96 × 512 | transparent | Glasglocke und Gasbläschen bei H₂/Cl₂, Klemme |

Gezeichnet bleiben: Bechergläser mit Lösung (Farbe und Füllstand ändern sich), Salzbrücke (Glas mit Inhalt), Glasglocke der Gaselektrode, Kabel, alle Teilchen, Elektronen, Ionen, Doppelschicht, Diagramme und die Potenzialleiter.

Titelbild: Motiv in `docs/VORSCHAUBILDER.md` (Abschnitt Chemie), Ersatz `thumb.svg`.
