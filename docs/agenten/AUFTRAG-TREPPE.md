# Auftrag Claude-Agent: „Treppe hochlaufen“ (leistung) richtig schön machen

Stand 04.12.2026, von der Leitung. Nur diese eine Ansicht. Die Endabnahme (Punkt 13 in `AUFTRAG-LETZTE-RUNDE.md`) kommt erst später, wenn die Bilder aus Runde 11 eingebaut sind.

Louis gefällt die Ansicht noch nicht. Durchsicht der Leitung (1360 px, Abspielen):

- **Treppe zu flach:** 35 Stufen über die ganze Breite, nur etwa 70 px hoch – das ist eine Rampe, keine Treppe. Stufen sollen echte Verhältnisse haben (etwa 17 cm hoch, 28 cm tief), die Treppe also deutlich steiler. Wenn sie nicht in die Breite passt: als **Treppenhaus mit Wendepodesten** (Zickzack, z. B. je 10 bis 12 Stufen pro Lauf) zeichnen, so wie Schüler sie aus der Schule kennen.
- **Person zu klein:** nur etwa 50 px hoch. Ansicht so aufteilen, dass die Treppe viel mehr Höhe bekommt (Balkendiagramm daneben statt darunter, wenn breit genug) und die Person mindestens 120 px groß ist.
- **Treppe nur graue Fläche:** Stufen mit Material zeichnen (Stein oder Holz mit Kanten, Trittfläche hell, Setzstufe dunkler, Geländer). Die Leitung bestellt dafür bei Codex eine **Textur** `leistung/stufe-stein.webp` (nahtlos kachelbar) und einen ruhigen **Hintergrund** `leistung/treppenhaus.webp` (Treppenhaus einer Schule, voll). Bis sie da sind: gezeichnet mit Material-Optik, Bilder später nur einsetzen.
- **Laufen wirkt ruckig:** Die Leitung bestellt **zwei weitere Posen** `leistung/person-treppe-3.webp` und `person-treppe-4.webp` (512 × 1024, gleicher Maßstab, Füße auf gleicher Höhe), damit ein Schrittzyklus mit 4 Bildern entsteht. Code so bauen, dass er mit 2 oder 4 Posen läuft. Der Körper soll beim Steigen leicht auf und ab gehen; der Fuß muss sichtbar auf der Stufe aufsetzen.
- **Auf dem Podest** (bei Zickzack) dreht sich die Person: Bild spiegeln.

Bitte umbauen (eigener PR `fix/treppe-schoen`, Vorher/Nachher als kurzes Video oder 4 Einzelbilder beim Abspielen, 1360 und 390 px). Nicht selbst mergen. Die Bildersuche in allen anderen Simulationen macht die Leitung selbst, nicht du.
