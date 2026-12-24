# Kreisgleichung, Lagebeziehungen und Tangenten (kreisgleichung)

Klassenstufen: 10 bis 13 · Niveau: Oberstufe (zwei Aufgabenniveaus: Grundniveau, erhöhtes Niveau)

Lernziele:
1. Die Kreisgleichung (x − a)² + (y − b)² = r² aus dem Satz des Pythagoras herleiten und Mittelpunkt und Radius ablesen.
2. Die allgemeine Form x² + y² + Dx + Ey + F = 0 durch quadratische Ergänzung umwandeln, auch die Fälle „ein Punkt“ und „leere Menge“.
3. Die Lage von Punkt, Gerade und zweitem Kreis mit Abstand bzw. Diskriminante entscheiden, Schnittpunkte berechnen, die Potenzgerade nutzen.
4. Tangenten im Berührpunkt und von einem Punkt außerhalb bestimmen (Thaleskreis, Polare, Tangentenabschnitt).
5. Kreise in Anwendungen nutzen (Funkreichweite, Ortung aus drei Abständen, Bogen einer Brücke).

Fehlvorstellungen und wie die Simulation sie widerlegt:
- „In (x − 2)² + (y + 3)² liegt der Mittelpunkt bei (−2 | 3)“: Ansicht Kreisgleichung, Schalter „Typischer Fehler: Vorzeichen“ zeigt den falschen Kreis neben dem richtigen.
- „Die rechte Seite ist der Radius“: Schalter „Typischer Fehler: r statt r²“.
- „Ein Kreis ist der Graph einer Funktion“: Schalter „Halbkreise“, die senkrechte Gerade trifft den Kreis zweimal.
- „Senkrechte Tangenten haben keine Gleichung“: Tangentenansicht, Richtung 0° und 180°: die Normalenform funktioniert, nur die Steigung fehlt.
- „Aus D, E, F entsteht immer ein Kreis“: Ansicht Allgemeine Form, Fälle „ein Punkt“ und „leere Menge“.
- „Drei Kreise aus Messwerten treffen sich immer in einem Punkt“: Ansicht Anwendungen, Messfehler bei der Ortung.

Modelle (Rechenlogik in `model.ts`):
- Ebene Geometrie mit kartesischen Koordinaten; alle Eingaben in halben bzw. viertel Schritten, damit die Vergleiche (auf dem Kreis, Tangente, Berühren) exakt sind.
- Funkreichweite: ideale Kreisfläche ohne Gelände und Gebäude.
- Ortung: ebene Karte, drei Stationen, Abstände; echte Satellitenortung rechnet mit Kugeln im Raum und zusätzlich mit dem Uhrenfehler.
- Brückenbogen: Kreisbogen, höchstens ein Halbkreis (Pfeilhöhe ≤ halbe Spannweite).

Ansichten (mode): Kreisgleichung, Allgemeine Form, Gerade und Kreis, Tangenten, Zwei Kreise, Anwendungen, Üben.

Interaktion: Mittelpunkt, Punkt und zweiten Kreis ziehen oder über Regler; Abspielen in allen Ansichten außer Üben.

Aufgaben: Grundniveau (Mittelpunkt, Radius, Punktlage, Gleichung wählen, y-Wert auf dem Kreis, Begriffe);
erhöhtes Niveau (quadratische Ergänzung, Gerade und Kreis, Tangentensteigung, Tangentenabschnitt, zwei Kreise, Anwendungen).

Prüfwerte (von Hand gerechnet): Kreis um (1 | −1) mit r = 4: x² + y² − 2x + 2y − 14 = 0; y = x + 1 an x² + y² = 25 schneidet in (3 | 4) und (−4 | −3);
von P(7 | 2) an x² + y² = 9: Tangentenabschnitt √44 = 2√11; Kreise (0 | 0; 4) und (5 | 1; 3): Potenzgerade 5x + y = 16,5;
Brücke mit Spannweite 12 m und Pfeilhöhe 4 m: r = 6,5 m.

Vorhandene Simulationen: `kegelschnitte` (Kreis als Kegelschnitt), `kugeln` (Raum), `thales`, `pythagoras`, `kreiszahl-pi`, `sekante-tangente` werden nicht gedoppelt, sondern verlinkt.

Bilder: Fotos aus anderen Simulationen übernommen, neue in Runde 150 (`docs/BILDER-WUNSCHLISTE.md`); überall gezeichnete Ersatzgrafik.
