# Fotometrie (fotometrie) – Standard

Klassenstufen: 11–13 · Länder: aus CHEMIE-UEBERSICHT (Analytik, Farbstoffe; Oberstufe, oft eA) · Niveau: gA (Farbe und Komplementärfarbe, Extinktion ∝ Konzentration), eA (Lambert-Beer-Gesetz, Transmission, Kalibriergerade, Grenzen der Linearität)

Abgrenzung: Farbe und Molekülbau (konjugierte Systeme): `farbstoffe`. Licht und Spektralfarben allgemein: Physik `farben`.

## Lernziele
1. Die Farbe einer Lösung als Komplementärfarbe des absorbierten Lichts erklären und das Absorptionsspektrum deuten (λmax).
2. Aufbau eines Fotometers beschreiben: Lampe, Monochromator, Küvette, Detektor; I₀, I, Transmission und Extinktion unterscheiden.
3. Mit dem Lambert-Beer-Gesetz E = ε · c · d rechnen (E, c, ε, d) und zwischen E und T umrechnen.
4. Eine Kalibriergerade auswerten und daraus die Konzentration einer Probe bestimmen.
5. Grenzen der Methode begründen: Messung bei λmax, Gültigkeit nur für verdünnte Lösungen, Blindprobe.

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Eine blaue Lösung absorbiert blaues Licht.“** → Spektrum: Methylenblau absorbiert Rot, man sieht den Rest.
2. **„Doppelte Konzentration – halbe Transmission.“** → Fotometer: E verdoppelt sich, T wird quadriert (50 % → 25 %).
3. **„Man kann bei jeder Wellenlänge messen.“** → Neben dem Maximum ist die Kalibriergerade flach, die Messung unempfindlich.
4. **„Die Gerade gilt beliebig weit.“** → Bei großen Extinktionen (zu konzentriert, dicke Küvette) knickt die Kurve ab.

## Ansichten (mode)
1. **Spektrum und Farbe** (`spektrum`) – Stoff `st`, Wellenlänge `l`, Konzentration `c`: Spektrum E(λ), Farbband, Küvette, absorbierte Farbe und Komplementärfarbe.
2. **Fotometer** (`photometer`) – `st`, `l`, `c`, Schichtdicke `d`: Strahlengang, Rechnung E = ε·c·d, T; Diagramm E(c) und T(c).
3. **Kalibriergerade** (`kalibrierung`) – `st`, `l`, `d`, Probe `pr`: sechs Standards, Regression, Ablesen.
4. **Üben** (`ueben`) – 12 Aufgabenarten.

Wird der Stoff geändert, springt `l` auf dessen λmax (nur bei Eingabe). Konzentration `c` in % der Stammlösung (0–200 %).

## Modell
- Spektren als Gauß-Banden (Richtwerte): KMnO₄ 525 nm (ε ≈ 2400, Schulter 550 nm), Cu(NH₃)₄²⁺ 600 nm (ε ≈ 52, breit), Methylenblau 664 nm (ε ≈ 74 000, Schulter 612 nm), Tartrazin 427 nm (ε ≈ 27 000).
- Stammlösungen: 0,5 mmol/L, 25 mmol/L, 20 µmol/L, 50 µmol/L – jeweils E ≈ 1,2–1,5 bei 1 cm.
- Streulicht 0,3 %: gemessene E = −lg((10^−E + 0,003)/1,003); deshalb flacht die Kurve über E ≈ 1,5 ab.
- Kalibrierung mit kleinen festen Messabweichungen (±0,008).

## Prüfwerte
| Größe | Wert |
|---|---|
| KMnO₄ 0,25 mmol/L, 525 nm, 1 cm | E = 0,600, T = 25,1 % |
| T = 10 % | E = 1,00 |
| E = 2 | T = 1 % |
| Kalibriergerade KMnO₄ (Steigung je % Stammlösung) | ≈ 0,012 |
