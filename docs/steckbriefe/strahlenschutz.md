# Ionisierende Strahlung und Strahlenschutz (strahlenschutz)

Klassenstufen: 8 bis 13 · Niveau: Sek I und Oberstufe (zwei Aufgabenniveaus)

Lernziele:
1. Die fünf A-Regeln anwenden und ihre Wirkung an Zahlen abschätzen.
2. Abstandsgesetz und exponentielle Schwächung nutzen, Zählraten mit Streuung und Nullrate auswerten.
3. Energiedosis, Äquivalentdosis und effektive Dosis unterscheiden.
4. Die eigene Strahlenbelastung einordnen und Grenzwerte richtig deuten.
5. Deterministische und stochastische Wirkungen unterscheiden.

Fehlvorstellungen und wie die Simulation sie widerlegt:
- „Bestrahltes wird selbst radioaktiv“: Ansicht Regeln, Thema „Bestrahlt oder verunreinigt“: ohne Quelle zählt der bestrahlte Apfel nur die Nullrate.
- „Blei hält alles auf“: Ansicht Abschirmung: Gamma wird nie null; bei Beta entsteht in Blei mehr Bremsstrahlung als in Plexiglas.
- „Doppelter Abstand halbiert die Strahlung“: Ansicht Abstand: Messpunkte liegen auf 1/r², die Kurve 1/r verfehlt sie.
- „Künstliche Strahlung ist bei gleicher Dosis gefährlicher“: Ansicht Alltag, Vergleich gleicher Dosen.
- „Unter dem Grenzwert völlig ungefährlich, darüber sofort krank“: Ansicht Wirkung.

Modelle (Rechenlogik in `model.ts`):
- Punktquelle: Dosisleistung H = Γ·A/r², Zählrate N = N₀·(r₀/r)² + Nullrate, Zählergebnisse poissonverteilt (`seededRandom`).
- Gamma: I = I₀·e^(−μd) mit Massenschwächungskoeffizienten (NIST XAAMDI), schmales Strahlenbündel ohne Aufbaufaktor.
- Beta: Reichweite nach Katz und Penfold (1952); Kurvenform schematisch; Anteil Bremsstrahlung ≈ 3,5·10⁻⁴·Z·E (Cember).
- Alpha: Reichweite in Luft R ≈ 0,322·E^1,5 cm (Faustformel).
- Dosisgrößen: Wichtungsfaktoren ICRP 103. Grenzwerte: StrlSchG §§ 77, 78, 80, 124.
- Alltag: mittlere natürliche Dosis 2,1 mSv je Jahr (BfS); Röntgen, CT, Flug als Richtwerte.

Ansichten (mode): Regeln, Abstand, Abschirmung, Dosisgrößen, Alltag, Wirkung, Üben.

Interaktion: Regler und antippbare Knöpfe auf der Bühne (alle per Tastatur erreichbar).

Aufgaben: Grundniveau (Abstand, Strahlenart, Halbwertsdicken, A-Regeln, Bestrahlung, Zeit);
erhöhtes Niveau (Nullrate, benötigte Dicke, Äquivalentdosis, effektive Dosis, Jahresbilanz, Wirkung).

Prüfwerte (von Hand gerechnet): Blei bei 662 keV: d½ ≈ 5,5 mm; Katz-Penfold 2,28 MeV: R ≈ 1,09 g/cm² ≈ 4,1 mm Aluminium;
Alpha 5,49 MeV: 4,1 cm Luft; Summe der Gewebe-Wichtungsfaktoren = 1; 1,1 + 0,3 + 0,4 + 0,3 = 2,1 mSv.

Modellgrenzen: punktförmige Quelle, kein Aufbaufaktor, Richtwerte bei Medizin und Alltag, lineares Modell ohne Schwelle ist eine
Schutzannahme. Keine medizinische Beratung, keine Anleitung zum Umgang mit Quellen.

Bilder: Fotos aus anderen Simulationen übernommen, neue in Runde 140 (`docs/BILDER-WUNSCHLISTE.md`); überall gezeichnete Ersatzgrafik.
