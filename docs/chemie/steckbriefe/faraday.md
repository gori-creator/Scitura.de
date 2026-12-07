# Faraday-Gesetze (faraday) – Schwerpunkt

Klassenstufen: 11–13 · Thema `faraday` in `docs/lehrplaene/CHEMIE-UEBERSICHT.md` (13 Länder, überwiegend erhöhtes Niveau; in einigen Ländern auch grundlegend als n = Q/(z·F)) · Niveau: Grundansicht für gA (Coulometer, erstes Gesetz, Rechnen), zweites Gesetz und Technik als Vertiefung

Abgrenzung: Welche Stoffe bei einer Elektrolyse entstehen und warum, zeigt die **Elektrolyse** (Nr. 6). Hier geht es nur um das **Wie viel**: Ladung, Stoffmenge, Masse, Volumen, Zeit, Energie. Faraday-Konstante als Brücke zur Physik (Elementarladung, Avogadro-Konstante). Batterie-Kapazität (Ah) folgt in Nr. 28.

## Lernziele

1. Die geflossene Ladung aus Stromstärke und Zeit berechnen (Q = I·t) und mit n(e⁻) = Q/F in eine Stoffmenge Elektronen umrechnen.
2. Das **erste Faraday-Gesetz** anwenden: Die abgeschiedene Stoffmenge ist proportional zur Ladung, n = Q/(z·F); daraus Masse (m = n·M) und Gasvolumen (V = n·V_m).
3. Die Faraday-Konstante aus einem Messversuch (Kupfer-Coulometer) bestimmen und mit F = N_A·e die Avogadro-Konstante abschätzen.
4. (eA) Das **zweite Faraday-Gesetz** deuten: Dieselbe Ladung scheidet in hintereinandergeschalteten Zellen Stoffmengen im Verhältnis 1/z ab (gleiche Stoffmenge Elektronen).
5. (eA) Rechnungen der Technik: Zeit für eine Schichtdicke (Galvanik), Stromausbeute, Energiebedarf W = U·z·F·n/η je Kilogramm Produkt.

## Fehlvorstellungen und wie die Simulation sie widerlegt

1. **„Mehr Strom heißt mehr Stoff – egal wie lange.“** Messreihe im ersten Gesetz: Punkte mit verschiedenen I und t liegen auf **einer** Geraden m(Q); doppelte Stromstärke bei halber Zeit gibt dieselbe Masse.
2. **„Eine höhere Spannung scheidet mehr ab.“** Im Coulometer ändert die Spannung nur die Stromstärke; bei gleicher Ladung ist die Masse gleich. Die Simulation stellt den Strom ein, die Spannung ergibt sich.
3. **„Gleiche Ladung scheidet gleiche Massen ab.“** Reihenschaltung (zweites Gesetz): Silber, Kupfer und Gold mit sehr verschiedenen Massen, aber n·z gleich; Balken für n(e⁻) gleich hoch.
4. **„1 mol Elektronen scheidet 1 mol Metall ab.“** Zwei Elektronen je Cu²⁺, drei je Au³⁺/Al³⁺: Rechenweg mit z; Teilchen-Zähler im Coulometer.
5. **„Bei Wasserstoff und Sauerstoff entsteht gleich viel Gas.“** Gascoulometer: 2 : 1, weil O₂ vier Elektronen braucht.
6. **„Die ganze Ladung geht ins Produkt.“** Stromausbeute (vertieft): Nebenreaktion Wasserstoff beim Vernickeln und Verzinken; gemessene Masse kleiner als berechnet.
7. **„F ist eine willkürliche Zahl.“** F = N_A·e: Aus der eigenen Messung folgt N_A ≈ 6·10²³.

## Ebenen (alle drei, gekoppelt)

- **Stoff:** Becherglas mit Kupfersulfatlösung und zwei Kupferblechen, Netzgerät mit Strombegrenzung, Strommesser, Stoppuhr, Digitalwaage (Kathode vor und nach dem Versuch wiegen); Gascoulometer (Messrohre mit Wasserstoff und Sauerstoff); Reihenschaltung mehrerer Zellen; Galvanik-Bad.
- **Teilchen:** Zähler in der Lupe: Elektronen durch den Draht, abgeschiedene Atome (je 2 e⁻ ein Cu-Atom), bei der Reihenschaltung je Zelle.
- **Symbol:** Q = I·t, n = Q/(z·F), m = n·M, V = n·V_m; Diagramm m(Q) mit Ursprungsgerade; Balken n und n·z; Rechenweg mit Einheiten.

## Ansichten (mode)

1. **Coulometer** – Kupfer-Coulometer: Kathode wiegen, Stromstärke (0,1–2 A) einstellen, Zeit im Zeitraffer laufen lassen, Kathode erneut wiegen. Messwert in eine Tabelle eintragen; die Simulation rechnet F und (vertieft) N_A aus der Messung. Waage zeigt Milligramm, kleine Messabweichungen (abschaltbar).
2. **Erstes Gesetz** – Diagramm m(Q) bzw. V(Q): Messpunkte aus dem Coulometer oder eine Messreihe mit verschiedenen I und t; Ursprungsgerade, Steigung M/(z·F). Umschalter Masse (Cu) / Gasvolumen (H₂, O₂ im Gascoulometer).
3. **Zweites Gesetz** (vertieft) – Zwei bis vier Zellen in Reihe (Ag⁺, Cu²⁺, Ni²⁺, Au³⁺, H₂/O₂); gleiche Ladung, Massen und Stoffmengen als Balken; n·z gleich.
4. **Rechnen** – Gesucht: Masse, Volumen, Zeit oder Stromstärke; Produkt wählbar; Rechenweg Schritt für Schritt mit Einheiten. Vertieft: Schichtdicke (Galvanik) und Stromausbeute.
5. **Technik** (vertieft) – Energiebedarf großtechnischer Elektrolysen (Aluminium, Chlor, Wasserstoff, Kupferraffination, Zink): Zellspannung und Stromausbeute als Regler, Ergebnis in kWh/kg, Vergleich mit Richtwerten.

## Interaktion

- Regler: Stromstärke, Zeit (Zielzeit) bzw. Zeitraffer, Produkt, Zellen der Reihe, gesuchte Größe, Fläche und Schichtdicke, Zellspannung, Stromausbeute.
- Aktionen: „Kathode wiegen“, „Messwert eintragen“, „Messreihe aufnehmen“, „Tabelle löschen“.
- Abspielen: Strom fließt, Stoppuhr läuft, Belag wächst, Gas sammelt sich, Zähler zählen.
- „Erst vorhersagen“ (zweites Gesetz): Welche Zelle hat die größte Masse? Antippen.

## Beispiele (presets, ≥ 8)

1. Kupfer-Coulometer: 0,5 A, 20 min
2. Coulometer mit Messabweichung: F bestimmen
3. Doppelte Stromstärke, halbe Zeit
4. Erstes Gesetz: Messreihe Kupfer
5. Gascoulometer: Wasserstoff und Sauerstoff 2 : 1
6. Zweites Gesetz: Silber, Kupfer, Gold in Reihe (vertieft)
7. Zweites Gesetz mit Wasserstoff (vertieft)
8. Rechnen: Wie lange für 1 g Kupfer?
9. Rechnen: Wasserstoff aus 1 Ah
10. Galvanik: 10 µm Nickel auf 50 cm² (vertieft)
11. Aluminium: Energie je Kilogramm (vertieft)
12. Wasserstoff aus Elektrolyse: 50 kWh/kg (vertieft)

## Aufgaben (≥ 10, zwei Niveaus)

Grundniveau:
1. Ladung und Elektronen: 0,5 A für 20 min – wie viele mol Elektronen?
2. Masse Kupfer aus 600 C.
3. Doppelter Strom, halbe Zeit: Was ändert sich an der Masse? Begründen.
4. Wasserstoffvolumen (20 °C) aus 600 C; warum nur halb so viel Sauerstoff?
5. Wie lange dauert es, bei 2 A 1 g Kupfer abzuscheiden?
6. Faraday-Konstante aus einer Messung (Δm = 0,197 g bei 0,5 A, 20 min).

Erhöhtes Niveau:
7. Avogadro-Konstante aus der Messung von Aufgabe 6.
8. Reihenschaltung Silber/Kupfer/Gold: Massenverhältnis aus 1000 C; zweites Faraday-Gesetz formulieren.
9. Galvanik: Zeit für 10 µm Nickel auf 50 cm² bei 1 A und 95 % Stromausbeute.
10. Stromausbeute aus Messung bestimmen (Zink, gemessene Masse kleiner als berechnet).
11. Energiebedarf Aluminium (4,2 V, 92 %): kWh je kg; Vergleich mit dem Recycling.
12. Wasserstoff-Elektrolyseur (1,9 V): kWh je kg H₂; Wirkungsgrad gegenüber dem Brennwert.

## Prüfwerte (von Hand gerechnet)

F = 96 485,33 C/mol (Kern `FARADAY`), e und N_A aus dem Kern (SI-Werte); molare Massen aus `ELEMENTS`; molares Volumen 24,055 L/mol (20 °C, 1013,25 hPa) bzw. 22,414 L/mol (0 °C) aus `molarVolume`.

1. 0,50 A · 1200 s = 600 C; n(e⁻) = 600/96 485 = **6,219 mmol**; n(Cu) = 3,109 mmol; m(Cu) = 3,109 mmol · 63,546 g/mol = **0,1976 g**.
2. 600 C: m(Ag) = 6,219 mmol · 107,87 g/mol = **0,6708 g**.
3. 600 C: n(H₂) = 3,109 mmol → **74,8 mL** (20 °C) bzw. 69,7 mL (0 °C); n(O₂) = 1,555 mmol → **37,4 mL**.
4. Messung Δm = 0,197 g bei 0,50 A, 1200 s: F = 63,546 · 600/(2 · 0,197) = **96 770 C/mol**; N_A = F/e = **6,04 · 10²³ mol⁻¹**.
5. 1000 C in Reihe: Ag **1,118 g**, Cu **0,3293 g**, Ni **0,3041 g**, Au (z = 3) **0,6805 g**; n·z jeweils 10,36 mmol.
6. 1 g Cu bei 2 A: t = 1 · 2 · 96 485/(63,546 · 2) = **1518 s ≈ 25,3 min**.
7. 1 Ah = 3600 C → n(H₂) = 18,66 mmol → **449 mL** (20 °C).
8. Galvanik Ni: A = 50 cm², d = 10 µm, ρ = 8,908 g/cm³ → m = **0,4454 g**; Q = 0,4454 · 2 · 96 485/58,693 = 1464 C; bei 1 A und 95 %: t = **1541 s ≈ 25,7 min**.
9. Aluminium, 4,2 V, 92 %: W/m = 3 · 96 485 · 4,2/(26,982 g/mol · 0,92) = 48,97 kJ/g = **13,6 kWh/kg**.
10. Wasserstoff, 1,9 V, 100 %: 2 · 96 485 · 1,9/2,016 = 181,9 kJ/g = **50,5 kWh/kg**; Brennwert 39,4 kWh/kg → 78 %.
11. Chlor, 3,0 V, 95 %: 2 · 96 485 · 3,0/(70,90 · 0,95) = 8,595 kJ/g = **2,39 kWh/kg**.

## Verwendete Kern-Bausteine und Tabellenwerte

- `FARADAY`, `AVOGADRO`, `ELEMENTARY_CHARGE`, `molarVolume`, `faradayMass`, `faradayGasVolume`, `elementBySymbol` (molare Masse), `elementProperties` (Dichte).
- Neu (eigener `Kern:`-Commit): `src/sim-core/chem/draw/devices.ts` mit Netzgerät, Zeigerinstrument, Digitalwaage, Stoppuhr und Kabel mit Elektronen (gemeinsam mit Nr. 6 nutzbar), Tests in `tests/chem-geraete.test.ts`.
- Zeichnen sonst: `drawBeaker`, `drawElectrode`, `redoxRoleColors`, `aqueousColor`, `metalSurfaceColor`, `drawLabelPill`.

## Modellgrenzen, die genannt werden

- Stromstärke wird als konstant angenommen (Netzgerät mit Strombegrenzung); die Spannung spielt für die Menge keine Rolle.
- Gase als ideale Gase bei 20 °C und 1013 hPa; Wasserdampf und gelöstes Gas vernachlässigt.
- Messabweichungen im Coulometer sind ein einfaches Modell (Waage ±1 mg Auflösung, kleine zufällige Abweichung von Strom und Masse durch Abspülen/Trocknen), keine echte Fehlerrechnung.
- Zellspannungen und Stromausbeuten der Technik sind **Richtwerte** (typische Bereiche aus Lehrbüchern), keine Werte einzelner Anlagen.

## Sicherheit

- Schutzbrille; Kupfersulfat gesundheitsschädlich und umweltgefährlich (GHS07, GHS09); Silbernitrat ätzend und umweltgefährlich (GHS03, GHS05, GHS09); Schwefelsäure ätzend (GHS05). Knallgas nur in kleinen Mengen.
- Netzgerät mit Strombegrenzung, Kleinspannung.

## Bilder (Abschnitt 4.1)

Ordner `src/assets/sims/faraday/`. Alle optional; ohne Bild zeichnen die Kern-Bausteine dieselben Teile.

| Schlüssel | Datei | Größe | Hintergrund | Gezeichnet darüber |
| --- | --- | --- | --- | --- |
| `bench` | `labortisch.webp` | 1600 × 1000 | deckend | alles (gleicher Prompt wie Nr. 3) |
| `supply` | `netzgeraet.webp` | 347 × 251 | transparent | Anzeige, Knopfstrich, Leuchte (**vorhandenes Foto**, Ohmsches Gesetz) |
| `meter` | `messgeraet.webp` | 322 × 321 | transparent | Skala, Zeiger (**vorhandenes Foto**, Ohmsches Gesetz) |
| `balance` | `digitalwaage.webp` | 512 × 256 | transparent | Anzeige, aufgelegtes Blech (**vorhandenes Foto**, Dichte und Auftrieb) |
| `stopwatch` | `stoppuhr.webp` | 384 × 448 | transparent | Zeit (**vorhandenes Foto**, Messunsicherheit) |
| `cu` | `blech-kupfer.webp` | 96 × 512 | transparent | Belag (wie Nr. 3) |
| `ag` | `blech-silber.webp` | 96 × 512 | transparent | Belag (wie Nr. 3) |
| `ni` | `blech-nickel.webp` | 96 × 512 | transparent | Belag (wie Nr. 3) |
| `pt` | `blech-platin.webp` | 96 × 512 | transparent | Belag, Bläschen (wie Nr. 3) |
