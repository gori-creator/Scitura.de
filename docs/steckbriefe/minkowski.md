# Minkowski-Diagramm und Lorentz-Transformation (minkowski)

Klassenstufen: 11 bis 13 · Niveau: Oberstufe (zwei Aufgabenniveaus: Grundniveau, erhöhtes Niveau)

Lernziele:
1. Ein Minkowski-Diagramm lesen: Ereignis, Weltlinie, Geschwindigkeit als Neigung, Lichtkegel.
2. Die Achsen eines bewegten Bezugssystems zeichnen, Koordinaten parallel zu den Achsen ablesen, Einheiten mit den Hyperbeln x² − (ct)² = ±1 festlegen.
3. Relativität der Gleichzeitigkeit, Zeitdilatation und Längenkontraktion im Diagramm begründen.
4. Zeitartige, lichtartige und raumartige Ereignispaare unterscheiden und die Reihenfolge von Ursache und Wirkung einordnen.
5. Den Zwillingsversuch über die Eigenzeit der Weltlinien erklären.

Fehlvorstellungen und wie die Simulation sie widerlegt:
- „Eine steilere Weltlinie bedeutet höhere Geschwindigkeit“: Ansicht Diagramm lesen: steil heißt langsam, unter 45° ist Licht; dazu die Spur im Raum.
- „Die Weltlinie ist die Bahn durch den Raum“: Die Spur darunter zeigt, dass sich das Fahrzeug nur auf einer Geraden bewegt.
- „Koordinaten im bewegten System liest man mit dem Lot ab“: Ansicht Zweites System, Vergleich Parallele/Lot.
- „Die Einheiten sind auf allen Achsen gleich lang“: Hyperbeln und Tabelle der Papierlängen.
- „Gleichzeitig ist für alle gleichzeitig“: Ansicht Gleichzeitigkeit.
- „Raumartig getrennte Ereignisse haben eine feste Reihenfolge“: Ansicht Kausalität, Δt′ über β.
- „Die Beschleunigung macht den Unterschied“ und „eine längere Linie im Bild bedeutet mehr Zeit“: Ansicht Zwillinge, Eigenzeit je Abschnitt.

Modelle (Rechenlogik in `model.ts`):
- Spezielle Relativität in einer Raumdimension, Koordinaten x und ct in gleichen Einheiten (c = 1), ohne Gravitation.
- Lorentz-Transformation, Intervall s² = (ct)² − x², Geschwindigkeitsaddition, Einheitslänge √((1 + β²)/(1 − β²)).
- Zwillinge: Hin- und Rückweg mit gleichem Tempo, Umkehr in vernachlässigbar kurzer Zeit (Idealisierung).

Ansichten (mode): Diagramm lesen, Zweites System, Gleichzeitigkeit, Dilatation und Kontraktion, Kausalität, Zwillinge, Üben.

Interaktion: Regler und antippbare Knöpfe auf der Bühne (alle per Tastatur erreichbar); Abspielen in „Diagramm lesen“, „Gleichzeitigkeit“, „Zwillinge“.

Aufgaben: Grundniveau (Geschwindigkeit aus dem Diagramm, Neigung, Achsen, Art des Abstands, Eigenzeit, Zeitdilatation);
erhöhtes Niveau (x′, ct′, Gleichzeitigkeit im Zug, Zwillinge, Geschwindigkeitsaddition, Einheitslänge).

Prüfwerte (von Hand gerechnet): β = 0,6: γ = 1,25; Ereignis (2; 3) → (0,25; 2,25); 0,6c + 0,6c = 0,882c;
β = 0,8, d = 4 Lj: Erde 10 Jahre, Reisende 6 Jahre; Einheitslänge bei β = 0,6: √(1,36/0,64) ≈ 1,458.

Vorhandene Simulationen: `zeitdilatation` (Lichtuhr, Zug und Tunnel, Lichtblitz, Myonen, Energie) wird nicht gedoppelt, sondern verlinkt.

Bilder: Fotos aus anderen Simulationen übernommen, neue in Runde 145 (`docs/BILDER-WUNSCHLISTE.md`); überall gezeichnete Ersatzgrafik.
