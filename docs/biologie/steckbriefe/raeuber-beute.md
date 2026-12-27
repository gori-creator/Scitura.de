# Räuber und Beute (raeuber-beute) – Biologie Nr. 14, Entwurf

Klassenstufen: 7–13 (geschätzt), Rechnung ab 11 · Voraussetzung: Diagramme lesen.

**Abgrenzung:** `dynamische-systeme` (Mathe) behandelt dasselbe Modell mit Gleichungen, Richtungsfeld und Nullklinen. `systemdynamik` (Informatik) behandelt Bestände und Flüsse allgemein. Hier stehen Lebensraum, einzelne Tiere, die drei Lotka-Volterra-Regeln in Worten und der Vergleich mit echten Daten im Mittelpunkt. Gleichungen nur als Vertiefung mit Verweis auf Mathe.

## Lernziele

1. Den verzögerten Wechsel von Räuber- und Beutebestand beschreiben und begründen.
2. Die drei Lotka-Volterra-Regeln anwenden: Schwankung, gleichbleibender Mittelwert, schnellere Erholung der Beute.
3. Nahrungsbeziehungen in einem kleinen Nahrungsnetz erklären.
4. Grenzen des Modells nennen: Nahrung der Beute, Verstecke, mehrere Arten, Krankheiten.

## Vereinbarungen

- Beute N, Räuber P: `N' = r·N − a·N·P`, `P' = c·N·P − m·P`; r = 0,5, a = 0,02, c = 0,005, m = 0,4 je Jahr (Modellwerte). Runge-Kutta mit festem Schritt.
- Lebensraum-Ansicht mit einzelnen Tieren und Zufall (feste Saat). Kleine Bestände können dort aussterben, in den Kurven nicht.
- Fell-Daten von Luchs und Schneeschuhhase nur als vereinfachte, gekennzeichnete Kurve; vor dem Einbau Quelle und Nutzungsrecht prüfen.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Räuber rotten ihre Beute aus. | Weniger Beute führt zu weniger Räubern, die Beute erholt sich. |
| Nur die Räuber steuern die Beute. | Es wirkt in beide Richtungen; ohne Räuber begrenzt die Nahrung. |
| Räuber und Beute sind gleichzeitig am häufigsten. | Das Maximum der Räuber kommt später. |
| Räuber sind schädlich. | Räuber entfernen: Die Beute wächst bis an die Grenze ihrer Nahrung und verbeißt die Pflanzen. |

## Ansichten

1. **Lebensraum** (`mode=raum`; `n0`, `p0`, `ver`): Tiere bewegen sich in Wiese und Wald, Zählung und Kurve wachsen mit; Verstecke ein- und ausschalten.
2. **Kurven und Regeln** (`kurven`; `r`, `a`, `m`): zwei Kurven, Mittelwerte, Zeitversatz.
3. **Eingriff** (`eingriff`; `d`): beide Arten werden gleich stark vermindert (dritte Regel).
4. **Nahrung ist begrenzt** (`grenze`; `K`): Schwingung klingt ab.
5. **Modell und Wirklichkeit** (`daten`): Luchs und Schneeschuhhase, warum die Erklärung nicht so einfach ist.
6. **Üben** (`ueben`): 12 Aufgaben, zwei Niveaus.

## Prüfwerte

- Gleichgewicht: Beute 80, Räuber 25. Periode bei kleinen Schwankungen 14,05 Jahre.
- Mittelwerte über eine volle Periode gleich dem Gleichgewicht, unabhängig vom Start.
- Eingriff mit d = 0,1: Mittelwerte Beute 100, Räuber 20.
- Mit Nahrungsgrenze K = 400: Beute 80, Räuber 20.
- Ohne Räuber wächst die Beute, ohne Beute sterben die Räuber mit 40 % je Jahr (als Rate) aus.

## Grenzen

Zwei Arten, keine Jahreszeiten, kein Alter der Tiere. Dass der Hasenzyklus nur von Luchsen kommt, ist widerlegt: Auch Winternahrung spielt eine Rolle.

## Bilder

Runde 208 (4 Bilder und Titelbild). Kopien: `wiese`, `wald` (aus `dynamische-systeme`), `luchs` und `schneeschuhhase`, sobald sie dort liegen (Runde 160).
