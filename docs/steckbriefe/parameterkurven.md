# Kurven in Parameterdarstellung und Polarkoordinaten (parameterkurven)

Klassenstufen: 10 bis 13 · Niveau: Oberstufe (zwei Aufgabenniveaus: Grundniveau, erhöhtes Niveau)

Lernziele:
1. Kurven durch x(t) und y(t) beschreiben, Bahn und Durchlauf (Richtung, Geschwindigkeit) unterscheiden.
2. Den Parameter eliminieren und dabei den durchlaufenen Teil der Kurve angeben; schräger Wurf als Beispiel.
3. Rollkurven (Zykloide, Epi- und Hypozykloide) aus einem rollenden Rad verstehen.
4. Zwischen kartesischen Koordinaten und Polarkoordinaten umrechnen, mit Fallunterscheidung nach Quadranten.
5. Kurven r(φ) (Kreis, Spiralen, Rosette, Kardioide, Lemniskate) deuten, auch negative r.
6. Geschwindigkeitsvektor, Tangentensteigung und Bogenlänge (erhöhtes Niveau).

Fehlvorstellungen und wie die Simulation sie widerlegt:
- „Die Bahn legt fest, wann der Punkt wo ist“: Ansicht Punkt und Zeit, Durchlaufarten (doppelt so schnell, rückwärts, beschleunigt) mit derselben Bahn.
- „Der Parameter t ist der Winkel des Punkts“: Ellipse in Punkt und Zeit, Parameterwinkel und Polarwinkel nebeneinander.
- „Nach dem Eliminieren gilt die ganze Kurve“: Ansicht Parameter eliminieren (Halbgerade, Parabelstück, Halbkreis).
- „φ ist immer arctan(y/x)“: Ansicht Polarkoordinaten, Schalter „nur arctan“ zeigt den falschen Punkt.
- „Rosette r = a·cos(kφ) hat immer k Blätter“: Ansicht r(φ), k gerade ergibt 2k Blätter.
- „Archimedische und logarithmische Spirale sind dasselbe“: Vergleich der Windungsabstände.
- „An jeder Stelle gibt es eine Tangente mit Geschwindigkeit ungleich null“: Spitze der Zykloide, v = 0.
- „45° ergibt immer die größte Wurfweite“: Vergleich aus erhöhtem Abwurf.

Modelle (Rechenlogik in `model.ts`):
- Ebene, kartesische Koordinaten, gleiche Einheit auf beiden Achsen.
- Wurf ohne Luftwiderstand, g = 9,81 m/s² (Ortsfaktor, gerundet), Aufprall auf y = 0.
- Rollen ohne Gleiten; Radienverhältnis der Kreise ganzzahlig, damit sich die Kurve nach einem Umlauf schließt.
- Winkel im Bild und in den Reglern in Grad, in Formeln mit t im Bogenmaß; die Simulation schreibt immer dazu, was gemeint ist.
- Bogenlänge: für Kreis, Zykloidenbogen und Kurve (t², t³) geschlossen, für Ellipse und Parabel numerisch (Simpson).

Ansichten (mode): Punkt und Zeit, Parameter eliminieren, Rollkurven, Polarkoordinaten, Kurven r(φ), Tangente und Tempo, Üben.

Interaktion: Regler, Punkt ziehen (Polarkoordinaten), Abspielen in allen Ansichten außer Üben.

Aufgaben: Grundniveau (Punkt zum Parameterwert, Bahngleichung wählen, Polarkoordinaten in kartesische, Betrag r, Winkel mit Quadrant, Blätterzahl);
erhöhtes Niveau (Wurfweite, durchlaufener Teil, Tempo, Tangentensteigung, Bogenlänge, Kurve zur Gleichung r(φ)).

Prüfwerte (von Hand gerechnet): Wurf 15 m/s, 45°, h = 0: Weite v²/g = 22,94 m; Punkt r = 2, φ = 120°: (−1 | 1,73);
Zykloide r = 1: ein Bogen hat die Länge 8; Kardioide r = 1 + cos φ: Länge 8; (x, y) = (t², t³) bei t = 1: Steigung 1,5.

Vorhandene Simulationen: `schiefer-wurf`, `kreisbewegung`, `kreisgleichung`, `kegelschnitte`, `sinusfunktion`, `einheitskreis`,
`komplexe-zahlen`, `vektoren-3d`, `schleifenbahn` werden nicht gedoppelt, sondern verlinkt.

Bilder: Fotos aus anderen Simulationen übernommen, neue in Runde 155 (`docs/BILDER-WUNSCHLISTE.md`); überall gezeichnete Ersatzgrafik.
