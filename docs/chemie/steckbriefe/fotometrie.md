# Fotometrie (fotometrie) – Standard

Klassenstufen: 10–13 · Länder: aus CHEMIE-UEBERSICHT (Analytik, Farbstoffe; Oberstufe, oft eA), dazu RP TF9.2 Kolorimetrie und Nachweisgrenze (Klasse 10) · Niveau: Klasse 10 (Farbvergleich, Nachweisgrenze), gA (Farbe und Komplementärfarbe, Extinktion ∝ Konzentration), eA (Lambert-Beer-Gesetz, Transmission, Kalibriergerade, Grenzen der Linearität)

Abgrenzung: Farbe und Molekülbau (konjugierte Systeme): `farbstoffe`. Licht und Spektralfarben allgemein: Physik `farben`.

## Lernziele
1. Die Farbe einer Lösung als Komplementärfarbe des absorbierten Lichts erklären und das Absorptionsspektrum deuten (λmax).
2. Aufbau eines Fotometers beschreiben: Lampe, Monochromator, Küvette, Detektor; I₀, I, Transmission und Extinktion unterscheiden.
3. Mit dem Lambert-Beer-Gesetz E = ε · c · d rechnen (E, c, ε, d) und zwischen E und T umrechnen.
4. Eine Kalibriergerade auswerten und daraus die Konzentration einer Probe bestimmen.
5. Grenzen der Methode begründen: Messung bei λmax, Gültigkeit nur für verdünnte Lösungen, Blindprobe.
6. Konzentrationen durch Farbvergleich mit einer Vergleichsreihe abschätzen und die Nachweisgrenze mit dem Auge erklären (Erweiterung Welle 5).

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Eine blaue Lösung absorbiert blaues Licht.“** → Spektrum: Methylenblau absorbiert Rot, man sieht den Rest.
2. **„Doppelte Konzentration – halbe Transmission.“** → Fotometer: E verdoppelt sich, T wird quadriert (50 % → 25 %).
3. **„Man kann bei jeder Wellenlänge messen.“** → Neben dem Maximum ist die Kalibriergerade flach, die Messung unempfindlich.
4. **„Die Gerade gilt beliebig weit.“** → Bei großen Extinktionen (zu konzentriert, dicke Küvette) knickt die Kurve ab.
5. **„Was man nicht sieht, ist nicht da.“** → Farbvergleich: Unter der Nachweisgrenze ist der Stoff gelöst, aber das Auge erkennt keinen Unterschied zu Wasser; von oben (10 cm) wird er sichtbar.
6. **„Kräftigere Farbe lässt sich immer besser vergleichen.“** → Von oben sehen 80 % und 100 % Permanganat fast gleich aus.

## Ansichten (mode)
0. **Farbvergleich** (`farbvergleich`, Erweiterung Welle 5) – `st`, Probe `pr`, Vergleichsröhrchen `vg` (0–100 %, Schritt 20, auch durch Antippen), `oben` (0/1: 10 cm statt 1,5 cm): Röhrchen vor einem Leuchtschirm, Farbabstand ΔE zwischen Probe und Vergleich, Warnung bei ununterscheidbaren Nachbarn, Diagramm ΔE gegen c mit Nachweisgrenze für beide Blickrichtungen.
1. **Spektrum und Farbe** (`spektrum`) – Stoff `st`, Wellenlänge `l`, Konzentration `c`: Spektrum E(λ), Farbband, Küvette, absorbierte Farbe und Komplementärfarbe.
2. **Fotometer** (`photometer`) – `st`, `l`, `c`, Schichtdicke `d`: Strahlengang, Rechnung E = ε·c·d, T; Diagramm E(c) und T(c).
3. **Kalibriergerade** (`kalibrierung`) – `st`, `l`, `d`, Probe `pr`: sechs Standards, Regression, Ablesen.
4. **Üben** (`ueben`) – 15 Aufgabenarten (13–15 zum Farbvergleich; neue Arten werden hinten angehängt, damit Aufgabenlinks gleich bleiben).

Wird der Stoff geändert, springt `l` auf dessen λmax (nur bei Eingabe). Konzentration `c` in % der Stammlösung (0–200 %).

## Modell
- Spektren als Gauß-Banden (Richtwerte): KMnO₄ 525 nm (ε ≈ 2400, Schulter 550 nm), Cu(NH₃)₄²⁺ 600 nm (ε ≈ 52, breit), Methylenblau 664 nm (ε ≈ 74 000, Schulter 612 nm), Tartrazin 427 nm (ε ≈ 27 000).
- Stammlösungen: 0,5 mmol/L, 25 mmol/L, 20 µmol/L, 50 µmol/L – jeweils E ≈ 1,2–1,5 bei 1 cm.
- Streulicht 0,3 %: gemessene E = −lg((10^−E + 0,003)/1,003); deshalb flacht die Kurve über E ≈ 1,5 ab.
- Kalibrierung mit kleinen festen Messabweichungen (±0,008).
- Methylenblau hat zusätzlich eine schwache, breite Flanke (585 nm, 20 %, Breite 50 nm). Sie ändert λmax und ε nicht, macht aber die sichtbare Farbe blau statt türkis.
- Farbvergleich: Durchlicht T(λ) = 10^(−ε(λ)·c·d) von 380 bis 750 nm, gewichtet mit den CIE-1931-Normspektralwerten (analytische Näherung nach Wyman, Sloan, Shirley 2013), Weiß = Wasser. Daraus CIELAB und sRGB (außerhalb des Farbraums zum Grau gleicher Helligkeit hin entsättigt). Farbabstand ΔE (CIE 1976); das Auge erkennt im direkten Vergleich ab ΔE ≈ 3 (Richtwert). Nachweisgrenze = kleinstes c mit ΔE zu Wasser = 3 (Bisektion).

## Prüfwerte
| Größe | Wert |
|---|---|
| KMnO₄ 0,25 mmol/L, 525 nm, 1 cm | E = 0,600, T = 25,1 % |
| T = 10 % | E = 1,00 |
| E = 2 | T = 1 % |
| Kalibriergerade KMnO₄ (Steigung je % Stammlösung) | ≈ 0,012 |
| Nachweisgrenze KMnO₄ mit dem Auge, Seite 1,5 cm | ≈ 1,2 % der Stammlösung ≈ 6 µmol/L (≈ 1 mg/L) |
| dieselbe von oben, 10 cm | ≈ 0,18 % ≈ 0,9 µmol/L |
| ΔE KMnO₄ 80 % gegen 100 %, Seite / oben | ≈ 9,6 / 2,6 |
