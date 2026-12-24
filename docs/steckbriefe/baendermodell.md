# Steckbrief: baendermodell (Bändermodell, Klasse 11–13)

Stand: 24.12.2026. Ausbau der kleinen Fassung (`origin/physik/baendermodell`).

## Ansichten

1. **Vom Atom zum Kristall** – N Atome (1–40), Abstand d, 1 oder 2 Elektronen je Atom; Niveaus, Besetzung, Bänder über d. Abspielen: Die Atome rücken zusammen.
2. **Leiter, Halbleiter, Isolator** – Bänderschemata im gleichen Energiemaßstab, Tabelle aller Stoffe, vereinbarte Grenze 4 eV.
3. **Besetzung und Temperatur** – Fermi-Verteilung (Metall), Elektron-Loch-Paare (Ge, Si, GaAs, SiC, Diamant).
4. **Widerstand und Temperatur** – Kupfer gegen Ge und Si logarithmisch, Gitterbild; Messfühler Pt100 und NTC.
5. **Licht und Bandlücke** – Absorption, Grenzwellenlänge, Farbe reiner Kristalle; Leuchtdioden.
6. **Supraleitung** – Widerstandskurve, Meißner-Effekt gegen idealen Leiter, Schwebeversuch.
7. **Üben** – 12 Aufgabenarten, 6 Grundlagen und 6 Vertiefung.

## Zuschnitt

Dotierung, pn-Übergang und Solarzelle: `halbleiter-solarzelle` (Chemie) und `diode-transistor`; dorthin wird verlinkt. Bandlücken wie in `halbleiter-solarzelle`.

## Fehlvorstellungen, die sichtbar widerlegt werden

1. „Ein Isolator hat keine Elektronen.“ → volles Valenzband im Schema, Tabelle.
2. „Metalle leiten warm schlechter, weil Elektronen fehlen.“ → Gitterbild: gleich viele Elektronen, stärkere Schwingung.
3. „Volle äußerste Niveaus heißt Nichtleiter.“ → Magnesium: Überlappung.
4. „Ein Supraleiter hat nur sehr wenig Widerstand bzw. ist nur ein idealer Leiter.“ → R genau null; Vergleich mit idealem Leiter.
5. „Das Fermi-Niveau liegt genau in der Mitte der Lücke.“ → Tabellenzeile E_F − Lückenmitte.

## Prüfwerte

- Bänder: Lücke bei d = 1 ist 1,20 eV; Überlappung unterhalb d ≈ 0,93.
- Fermi: E − E_F = 0,05 eV, 300 K → f = 0,126.
- n_i (Si, 300 K) = 6,7·10⁹ cm⁻³; (Ge) 2,3·10¹³; (GaAs) 2,1·10⁶.
- λ_g: Si 1107 nm, Ge 1879 nm, GaAs 873 nm, SiC 380 nm, Diamant 227 nm.
- R(T)/R(300 K): Cu 600 K 2,17; Si 600 K 2,0·10⁻⁵.
- Pt100 bei 100 °C 138,5 Ω; NTC bei 100 °C 698 Ω.

## Offen (Entwurf)

Zustandsdichten N_c, N_v, Sprungtemperaturen und LED-Energien sind gerundete Literaturwerte, noch gegen ein Tabellenwerk zu prüfen. Kuprat-Widerstandsverlauf und die Kurve oberhalb T_c sind schematisch.

## Bilder

25 übernommene Fotos, 11 neue in Runde 157 (siehe `docs/BILDER-WUNSCHLISTE.md`).

## Lehrplan-Zuordnungen (bitte prüfen)

- Hessen Q4.5.1 (Leiter, Nichtleiter, Halbleiter), Q4.5.3 (Fermienergie, Energiebänder, LK), Q4.5.5 (Supraleitung, LK).
- Rheinland-Pfalz GF-W.8 und LF-W.8 (Bändermodell und Festkörper).
- Sachsen GK-W1 und LK-W2 (Leitungsvorgänge in Halbleitern, Wahlbereich): deckt nur den Bänder- und Eigenleitungsteil ab, neben `diode-transistor`.
- Nicht zugeordnet: Schleswig-Holstein (Thema nur als Beispiel für ein Profilseminar genannt).
- Die übrigen Länder stehen mit Begründung in `NOT_IN_CURRICULUM` (`tests/curriculum.test.ts`); Begründungstext aus der kleinen Fassung übernommen, nicht je Land neu am Original geprüft.
