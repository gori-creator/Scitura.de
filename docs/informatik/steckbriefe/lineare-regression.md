# Lernen als Kurvenanpassung: lineare Regression (lineare-regression) – Standard

Klassenstufen: 10–13 · Länder: SN (GK LB 8A, LK LB 10) · Niveau: GK / LK, Einstieg ab Sek I

Lernziele:
1. Den mittleren quadratischen Fehler (MSE) einer Geraden bestimmen und als Maß für „gut“ benutzen.
2. Gradientenabstieg als schrittweises Verändern zweier Parameter in Richtung kleineren Fehlers beschreiben.
3. Die Wirkung der Lernrate beurteilen.
4. Vorhersagen innerhalb und außerhalb des Datenbereichs, Ausreißer und Scheinzusammenhänge einschätzen.
5. Überanpassung mit Trainings- und Testfehler erkennen.

Fehlvorstellungen und ihre Widerlegung:
- „Die beste Gerade geht durch möglichst viele Punkte.“ Eine Gerade durch drei Punkte hat einen viel größeren Fehler als die beste, die keinen trifft.
- „Größere Schritte lernen immer schneller.“ Drei Lernraten nebeneinander: zu groß läuft davon.
- „Der Fehler wird am Ende null.“ Die Fehlerkurve bleibt über einer gestrichelten Grenze.
- „Die Gerade gilt überall.“ Außerhalb der Daten: negative Zahl verkaufter Kugeln.
- „Zusammenhang heißt Ursache.“ Eisverkauf und Sonnenbrillen hängen beide am Wetter.
- „Die kompliziertere Kurve ist immer besser.“ Grad 8: Trainingsfehler 0, Testfehler sehr groß.

Verfahren: Modell y = m·x + b. Fehler MSE = (1/n)·Σ (y − ŷ)². Beste Gerade in geschlossener Form
m = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)², b = ȳ − m·x̄. Gradientenabstieg (Batch) auf u = (x − x̄)/s mit ŷ = c + w·u:
g_c = (2/n)·Σ(ŷ − y), g_w = (2/n)·Σ(ŷ − y)·u, c ← c − η·g_c, w ← w − η·g_w.
Gezählt wird: Schritte. Grenze der Lernrate: η < 2/λ_max (λ_max: größter Eigenwert der Hesse-Matrix).
Polynome Grad 1–8 nach der Methode der kleinsten Quadrate (x auf −1 bis 1 umgerechnet, QR-Zerlegung).

Ansichten (mode): `fehler` (Gerade selbst einstellen, Abstände, Fehlerquadrate, Tabelle, beste Gerade) ·
`abstieg` (Gerade und Höhenlinienkarte, Schritt für Schritt, Fehlerkurve) · `rate` (drei Lernraten) ·
`vorhersage` (Datenbereich, Ausreißer, Ursache) · `kurve` (Grad 1, 2 und hoch; Training und Test) ·
`ueben` (12 Aufgabenarten, zwei Niveaus).

Interaktion: Regler für alle Werte; Tippen auf die Karte setzt den Start des Abstiegs, Tippen ins Diagramm den Ausreißer
(beides auch über Regler, also mit Tastatur); Knöpfe für die Schritte; Abspielen im Abstieg.

Beispiele: siehe `presets.ts`.

Aufgaben: Grundniveau (Vorhersage, Abweichung, Summe der Quadrate, Geraden vergleichen, Steigung deuten,
Datenbereich und Ursache); erhöhtes Niveau (MSE, Ableitung, Abstiegsschritt, beste Steigung, Lernrate, Überanpassung).

Prüfwerte (von Hand gerechnet): Punkte (1|2), (2|3), (3|7): x̄ = 2, ȳ = 4, m = 5/2 = 2,5, b = −1,
Abweichungen 0,5, −1, 0,5, Summe der Quadrate 1,5, MSE 0,5.

Kern-Bausteine: `defineSimulation`, `Surface`, `TapTarget`, `drawCard`, `roundRect`, `seededRandom` aus `sim-core`.

Modellgrenzen: nur ein Merkmal; Abweichungen nur senkrecht; keine Aussage über Unsicherheit; MSE reagiert stark auf Ausreißer;
das Verfahren heißt in der Statistik „Methode der kleinsten Quadrate“ und hat bei der Geraden eine direkte Formel,
der Gradientenabstieg wird hier gezeigt, weil große Modelle so lernen. Ausgleichsgeraden beim Messen:
Simulation „Messen und Messunsicherheit“.

Daten: alle erfunden, fest eingebaut, keine Personen.

Bilder: Fotos zu den Datensätzen (Eis, Sonnenblume, Fahrrad, Heizung, Gießen, Bremsen, Strom), Wandern (bergab),
Taschenrechner, Laptop; Liste in `docs/BILDER-WUNSCHLISTE.md`, Runde 132. Gezeichnet liegen alle Diagramme und Zahlen.
