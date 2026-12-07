# Nernst-Gleichung und Konzentrationszellen (nernst) – Schwerpunkt

Klassenstufen: 11–13 · Länder: 15, verbindlich in 1, in 14 im Leistungskurs bzw. auf erhöhtem Niveau (nicht gefunden: MV; Thema `nernst` in `docs/lehrplaene/CHEMIE-UEBERSICHT.md`) · Niveau: Schulform E = E° + (0,059 V/z) · lg(c(Ox)/c(Red)) für Metall/Metallion-Paare als Einstieg; pH-Abhängigkeit, Zellen mit beliebigen Konzentrationen, Umpolung, Temperatur und Löslichkeitsprodukt als eA

Lehrplanbezug (Auszug aus der Übersicht): Die Nernst-Gleichung in der Schulform nennen BY, BE, BB, HB, HH, HE, NI, NW, RP, SL, SN, ST, SH und TH ausdrücklich; typischer Jahrgang 12.

Abgrenzung: Die **galvanische Zelle** (Nr. 3) zeigt Aufbau und Betrieb einer Zelle; die **Spannungsreihe** (Nr. 4) ordnet Standardpotenziale. Hier geht es darum, **wie das Potenzial von der Konzentration abhängt**: eine Halbzelle bei veränderter Konzentration, Konzentrationszellen, Zellen außerhalb der Standardbedingungen (bis hin zur Umpolung und zum Gleichgewicht), die pH-Abhängigkeit und die Bestimmung eines Löslichkeitsprodukts aus einer Spannung.

## Lernziele

1. Die Nernst-Gleichung für ein Metall/Metallion-Paar anwenden: Je kleiner c(Mᶻ⁺), desto negativer das Potenzial; Steigung 0,059 V/z je Zehnerpotenz bei 25 °C.
2. Die Spannung einer Konzentrationszelle berechnen und Pole begründen: Die verdünnte Halbzelle ist der Minuspol (Anode), die konzentrierte der Pluspol; beim Betrieb gleichen sich die Konzentrationen an, die Spannung sinkt auf null.
3. Die Zellspannung bei beliebigen Konzentrationen aus beiden Elektrodenpotenzialen bestimmen; erkennen, dass sie mit dem Ablauf der Reaktion sinkt und im Gleichgewicht null wird (eA: ΔE = ΔE° − (0,059 V/z) · lg Q, bei Q = K ist ΔE = 0).
4. Die pH-Abhängigkeit von Redoxpaaren mit H⁺ erklären (Wasserstoff, Sauerstoff, Permanganat) und daraus folgern, welche Reaktionen nur in saurer Lösung ablaufen.
5. (eA) Aus einer gemessenen Spannung einer Konzentrationszelle eine sehr kleine Ionenkonzentration und damit ein Löslichkeitsprodukt bestimmen; Temperaturabhängigkeit des Faktors R·T/(z·F).

## Fehlvorstellungen und wie die Simulation sie widerlegt

1. **„Das Potenzial einer Halbzelle ist eine feste Zahl (E°).“** In der Ansicht „Halbzelle“ verschiebt der Konzentrationsregler das Voltmeter sichtbar; die Messpunkte liegen auf einer Geraden, die nur bei c = 1 mol/L durch E° geht.
2. **„Zwei gleiche Halbzellen geben keine Spannung.“** Die Konzentrationszelle aus zwei Kupfer-Halbzellen zeigt 0,09 V; erst bei gleichen Konzentrationen ist die Spannung null.
3. **„In der Konzentrationszelle ist die konzentrierte Seite der Minuspol, weil dort mehr Ionen sind.“** Die Teilchen-Lupe zeigt: In der verdünnten Lösung gehen Metallatome als Ionen in Lösung (Oxidation, Elektronen bleiben zurück), in der konzentrierten scheiden sich Ionen ab. Vorhersage vor dem Messen.
4. **„Die Zellspannung bleibt beim Betrieb gleich, bis ein Stoff verbraucht ist.“** In „Zelle“ wandert der Betriebspunkt beim Abspielen auf der Geraden ΔE(lg Q) nach rechts, bis ΔE = 0 bei Q = K; die Stoffe sind dabei noch nicht verbraucht.
5. **„Die Richtung einer Redoxreaktion steht durch die Spannungsreihe fest.“** Kupfer/Silber mit sehr verdünnter Silberlösung: Bei c(Ag⁺) = 10⁻⁸ mol/L kehrt sich die Polung um (Silber wird Anode).
6. **„Der pH-Wert ändert nur Säure-Base-Reaktionen.“** In „pH“ fällt E(MnO₄⁻/Mn²⁺) mit 0,095 V je pH-Stufe; ab pH ≈ 1,6 oxidiert Permanganat Chlorid unter Standardbedingungen nicht mehr.
7. **„0,059 V ist eine Naturkonstante.“** Vertieft mit Temperaturregler: 0,059 V gilt nur bei 25 °C (bei 60 °C 0,066 V).

## Ebenen (alle drei, gekoppelt)

- **Stoff:** Bechergläser mit Metallelektroden und unterschiedlich stark gefärbten Lösungen (Cu²⁺ blau, Fe³⁺ gelb), Wasserstoff-Halbzelle als Bezug, Salzbrücke, Voltmeter, Niederschlag von AgCl, AgBr, AgI in der Löslichkeits-Ansicht.
- **Teilchen:** Lupe an der Elektrodenoberfläche: Atome gehen als Ionen in Lösung, Ionen scheiden sich ab; die Häufigkeit beider Vorgänge hängt von der Konzentration ab (dynamisches Gleichgewicht), zurückbleibende Elektronen laden das Metall negativ auf.
- **Symbol:** Nernst-Gleichung mit eingesetzten Werten, Rechenweg, Diagramme E(lg c), ΔE(lg Q), E(pH), U(t); vertieft ΔG = −z·F·ΔE und K.

## Ansichten (mode)

1. **Halbzelle** – eine Halbzelle gegen die Standard-Wasserstoff-Halbzelle. Paar wählen (Zn, Cu, Ag, Ni, Pb, Fe; vertieft Fe³⁺/Fe²⁺ an Platin mit zwei Konzentrationen), Konzentration regeln. Diagramm E über lg(c(Ox)/c(Red)) mit Gerade und Messpunkten; Knopf „Messwert eintragen“, aus den Punkten wird die Steigung bestimmt und z abgelesen.
2. **Konzentrationszelle** – zwei Halbzellen aus demselben Metall mit verschiedenen Konzentrationen. Vorhersage des Minuspols, dann messen. Abspielen mit Widerstand: Die Konzentrationen gleichen sich an, U(t) und c(t) im Diagramm; Teilchen-Lupe an beiden Elektroden.
3. **Zelle** – zwei verschiedene Halbzellen mit frei wählbaren Konzentrationen. Elektrodenpotenziale auf einer kleinen E-Achse, ΔE, Polung. Vertieft: Diagramm ΔE über lg Q mit lg K; Abspielen lässt die Reaktion bis zum Gleichgewicht laufen (Punkt wandert auf der Geraden), ΔG = −z·F·ΔE.
4. **pH** – Redoxpaare mit H⁺ (Wasserstoff, Sauerstoff, vertieft Permanganat und Dichromat) als Geraden E(pH), dazu waagerechte Linien pH-unabhängiger Paare (Cl₂/Cl⁻, Br₂/Br⁻, I₂/I⁻, Fe³⁺/Fe²⁺). pH-Regler; Schnittpunkte zeigen, ab welchem pH eine Reaktion nicht mehr freiwillig abläuft. Messaufbau: Wasserstoff-Halbzelle in der Probe gegen Standard-Wasserstoff-Halbzelle (Prinzip der pH-Messung).
5. **Löslichkeit** (eA) – Silber-Konzentrationszelle: links AgNO₃ bekannter Konzentration, rechts gesättigte Lösung von AgCl, AgBr oder AgI in KCl-, KBr- bzw. KI-Lösung. Aus der gemessenen Spannung c(Ag⁺) und K_L berechnen; Vergleich mit dem Tabellenwert.

## Interaktion

- Überall: Niveau, Zahlenwerte, Zustandsangaben; vertieft Temperatur 0–60 °C (Halbzelle, Konzentrationszelle, Zelle).
- Halbzelle: Paar, lg c (−6 … 0), bei Fe³⁺/Fe²⁺ zweite Konzentration; „Messwert eintragen“, „Messreihe leeren“, „Messreihe aufnehmen“ (sieben Punkte auf einmal).
- Konzentrationszelle: Metall, c links, c rechts, Widerstand, Vorhersage „Minuspol links/rechts“ (Antippen der Elektrode), Abspielen, Zeitraffer.
- Zelle: linke und rechte Halbzelle, beide Konzentrationen, Abspielen bis zum Gleichgewicht.
- pH: pH-Regler (0–14), Paare ein- und ausblenden über Satz (Einstieg: H₂, O₂, Cl₂; vertieft zusätzlich MnO₄⁻, Cr₂O₇²⁻, Br₂, I₂, Fe³⁺).
- Löslichkeit: Salz (AgCl, AgBr, AgI), c(Ag⁺) links, c(X⁻) rechts; Ergebnis K_L aus der Messung.

## Beispiele (presets, ≥ 8)

1. Kupfer-Halbzelle, c(Cu²⁺) = 0,01 mol/L
2. Messreihe Silber (Steigung 0,059 V)
3. Messreihe Kupfer (Steigung 0,030 V)
4. Eisen(III)/Eisen(II) an Platin (vertieft)
5. Kupfer-Konzentrationszelle 1 : 0,001
6. Konzentrationszelle im Betrieb bis zum Ausgleich
7. Daniell-Element mit 0,1 und 0,001 mol/L
8. Umpolung Kupfer/Silber bei c(Ag⁺) = 10⁻⁸ mol/L (vertieft)
9. Daniell-Element läuft ins Gleichgewicht (vertieft)
10. Wasserstoff-Halbzelle bei pH 7
11. Permanganat oxidiert Chlorid nur in saurer Lösung (vertieft)
12. Löslichkeitsprodukt von Silberchlorid (vertieft)
13. Silberiodid: kleinste Konzentration (vertieft)
14. Temperatur: Steigung bei 60 °C (vertieft)

## Aufgaben (≥ 10, zwei Niveaus)

Grundniveau:
1. Potenzial der Kupfer-Halbzelle bei c(Cu²⁺) = 0,01 mol/L (0,28 V).
2. Potenzial der Silber-Halbzelle bei c(Ag⁺) = 0,001 mol/L (0,62 V); warum ändert es sich stärker als bei Kupfer?
3. Konzentrationszelle Cu 1 mol/L / 0,001 mol/L: Spannung (0,089 V), Minuspol, Vorgänge an beiden Elektroden.
4. Was geschieht mit der Spannung der Konzentrationszelle im Betrieb? Endzustand.
5. Daniell-Element mit c(Zn²⁺) = 0,1 mol/L und c(Cu²⁺) = 0,001 mol/L (1,04 V).
6. Wasserstoff-Halbzelle bei pH 7 (−0,41 V); warum kann man damit pH-Werte messen?

Erhöhtes Niveau:
7. Fe³⁺/Fe²⁺ mit c(Fe³⁺) = 0,1 und c(Fe²⁺) = 0,01 mol/L (0,83 V).
8. Bei welcher Silberionen-Konzentration polt sich die Zelle Cu (1 mol/L)/Ag um? (c(Ag⁺) ≈ 1,7 · 10⁻⁸ mol/L; bei 10⁻⁸ mol/L: ΔE = 0,013 V mit Silber als Anode).
9. Gleichgewichtskonstante des Daniell-Elements aus ΔE° (lg K = 37,2) und Deutung.
10. Permanganat bei pH 3 (1,23 V): Oxidiert es noch Chlorid (1,36 V)? Grenz-pH.
11. K_L von Silberchlorid aus U = 0,459 V (c(Ag⁺) links 0,1 mol/L, c(Cl⁻) rechts 0,1 mol/L).
12. Nernst-Faktor bei 60 °C (0,066 V); Folge für eine pH-Messung ohne Temperaturausgleich.

## Prüfwerte (von Hand gerechnet)

R = 8,314 J/(mol·K), F = 96 485,33 C/mol, T = 298,15 K; Nernst-Faktor R·T·ln 10/F = 0,05916 V. Standardpotenziale aus `HALF_CELLS` (CRC, gerundet).

1. Cu²⁺/Cu, c = 0,01 mol/L: E = 0,34 V + (0,05916 V/2) · (−2) = **0,281 V** (Tabelle + Rechnung).
2. Ag⁺/Ag, c = 0,001 mol/L: E = 0,80 V − 3 · 0,05916 V = **0,623 V**.
3. Konzentrationszelle Cu 1 / 0,001 mol/L: U = (0,05916 V/2) · 3 = **0,0887 V**.
4. Fe³⁺ 0,1 / Fe²⁺ 0,01 mol/L: E = 0,77 V + 0,05916 V = **0,829 V**.
5. Daniell 0,1 / 0,001 mol/L: ΔE = 1,10 V − (0,05916 V/2) · lg(0,1/0,001) = **1,041 V**.
6. H⁺/H₂ bei pH 7: **−0,414 V**; O₂/H₂O bei pH 7: **0,816 V**.
7. MnO₄⁻/Mn²⁺ bei pH 3 (c(MnO₄⁻) = c(Mn²⁺)): E = 1,51 V − (8/5) · 0,05916 V · 3 = **1,226 V** (mehrere Schritte).
8. AgCl: c(Ag⁺) = 1,77 · 10⁻¹⁰/0,1 = 1,77 · 10⁻⁹ mol/L; U gegen 0,1 mol/L: 0,05916 V · lg(0,1/1,77 · 10⁻⁹) = **0,459 V**.
9. Cu (1 mol/L)/Ag (10⁻⁸ mol/L): E(Ag) = 0,80 V − 8 · 0,05916 V = 0,327 V < 0,34 V → **Umpolung**, ΔE = **0,013 V**. Daniell: lg K = 2 · 1,10/0,05916 = **37,2**.
10. Nernst-Faktor bei 60 °C: 8,314 · 333,15 · ln 10/96 485 = **0,0661 V**.

## Verwendete Kern-Bausteine und Tabellenwerte

- `nernst`, `nernstSlope`, `halfCellPotential`, `concentrationCellVoltage`, `cellVoltage`, `equilibriumConstantFromVoltage`, `galvanicReaction`, `withHalfCellStates` (aus Nr. 3), `HALF_CELLS`, `SOLUBILITY`, `FARADAY`, `GAS_CONSTANT`, `T_STANDARD`.
- Zeichnen: `drawBeaker`, `drawElectrode`, `drawGasElectrode`, `drawSaltBridge`, `drawMeter`, `redoxRoleColors`, `aqueousColor`, `metalSurfaceColor`, `formatSci` (aus Nr. 4).
- Fehlt im Kern voraussichtlich nichts; falls doch, eigener `Kern:`-Commit.

## Modellgrenzen, die genannt werden

- Konzentrationen statt Aktivitäten: Bei c > 0,1 mol/L weichen echte Messwerte merklich ab (Aktivitätskoeffizienten).
- Sehr kleine Konzentrationen (unter etwa 10⁻⁶ mol/L) stellen sich in der Wirklichkeit nur langsam und unscharf ein; die Rechnung gilt trotzdem.
- Der Innenwiderstand der Zelle (Salzbrücke) ist ein fester Schätzwert.
- In der Löslichkeits-Ansicht wird angenommen, dass sich die Anionenkonzentration durch das gelöste Salz nicht ändert (Überschuss).
- E° hängt selbst etwas von der Temperatur ab; die Simulation ändert mit der Temperatur nur den Nernst-Faktor.

## Sicherheit

- Schutzbrille. Silbernitrat ätzend und umweltgefährlich (GHS05, GHS09), Kupfersulfat gesundheitsschädlich und umweltgefährlich (GHS07, GHS09), Kaliumpermanganat brandfördernd, gesundheitsschädlich, umweltgefährlich (GHS03, GHS07, GHS09), Kaliumdichromat sehr giftig und krebserzeugend (GHS03, GHS05, GHS06, GHS08, GHS09; in der Schule nicht verwenden).
- Konzentrationszellen mit Kupfersulfat sind ein einfacher Realversuch; die Simulation ersetzt ihn nicht.

## Bilder (Abschnitt 4.1)

Ordner `src/assets/sims/nernst/`. Alle optional; gezeichneter Ersatz aus dem Kern. Gleiche Geräte wie in Nr. 3 und Nr. 4 mit **demselben Prompt und derselben Größe** (Eintrag in `docs/BILDER.md` verweist darauf).

| Schlüssel | Datei | Größe | Hintergrund | Gezeichnet darüber |
| --- | --- | --- | --- | --- |
| `bench` | `labortisch.webp` | 1600 × 1000 | deckend | alles (wie Nr. 3) |
| `voltmeter` | `voltmeter.webp` | 520 × 400 | transparent | Ziffern, Kabel (wie Nr. 3) |
| `zn`, `cu`, `ag`, `fe`, `ni`, `pb`, `pt` | `blech-*.webp` | je 96 × 512 | transparent | Klemme, Belag (wie Nr. 3) |

Gezeichnet bleiben: Bechergläser mit Lösung (Farbe hängt von der Konzentration ab), Salzbrücke, Wasserstoff-Halbzelle, Niederschlag, Teilchen, Diagramme.

Titelbild: Motiv in `docs/VORSCHAUBILDER.md` (Abschnitt Chemie), Ersatz `thumb.svg`.
