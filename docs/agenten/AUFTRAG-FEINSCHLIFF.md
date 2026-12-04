# Auftrag Feinschliff vor dem Versand (Claude-Agent)

Stand 04.12.2026, von der Leitung. In 2–3 Tagen geht die Seite per Mail an Lehrkräfte. **Keine neuen Simulationen mehr** (auch nicht die „Zweite Wahl“ aus `docs/AUSBAU-PRIORITAETEN.md`). Es geht nur darum, dass alles fehlerfrei und optisch perfekt ist.

## 1. Deutschlandkarte abschließen

Fertigstellen und als PR abgeben. Wenn sie in 1–2 Stunden nicht sauber fertig wird: abgeben, was steht, als Entwurf markieren.

## 2. Bilder einbauen (Vorrang, sobald welche da sind)

Codex lädt Bilder in Paketen auf den Zweig `bilder/runde-9` (PR nach `main`):

- **Titelbilder** `incoming/vorschau/<id>.png` → wie die bisherigen nach `src/assets/vorschau/<id>.webp` (Prompts: Nachtrag in `docs/VORSCHAUBILDER.md`).
- **Runde 9** `incoming/<simulation>/<datei>` → einbauen wie Runde 6–8 (Liste oben in `docs/BILDER-WUNSCHLISTE.md`): in `images:` deklarieren, gezeichnete Grafik bleibt als Ersatz, Dunkelmodus-Schleier, in `docs/BILDER.md` eintragen.

Bilder einbauen hat Vorrang vor dem Prüfen. Nach dem Einbau genau diese Ansichten bei 1360 und 390 px, hell und dunkel, prüfen.

## 3. Die ganze Nacht prüfen und verbessern

Reihenfolge:

1. **Was Lehrkräfte zuerst sehen:** Startseite, Fachseiten Mathe und Physik, Lehrplan-Seiten (Bundesland wählen, Jahrgangsstufen, „Weitere Simulationen“), Suche, Infoseiten, Impressum, Kopfleiste und Handymenü – Deutsch und Englisch.
2. **Alle Simulationen, jede Ansicht:** bei 1360, 1024, 700 und 390 px, hell und dunkel. Abspielen, Übung (Prüfen, Nächste Aufgabe), Beispiele, Regler und Ziehen mit Maus und Finger, geteilter Link, Englisch, Lernmaterial mit Links in die Ansichten.

Woran du Fehler erkennst:

- Konsolenfehler
- überlappende oder abgeschnittene Texte, Text auf Text
- falsche Zahlen oder Einheiten, deutsche Wörter auf der englischen Seite
- Punkt statt Komma, „-“ statt „−“
- Animation, die steht oder ruckelt
- horizontaler Überlauf auf dem Handy
- schlecht lesbare Farben im Dunkelmodus, Fotos ohne Schleier im Dunkelmodus
- leere Flächen oder Kästchen statt Gegenständen

**Stellen, an die laut Runde 9 noch ein Foto kommt**, und Karten ohne Titelbild nur auf Fehler bewerten (Überlappung, Lesbarkeit, Dunkelmodus), nicht auf „sieht zu einfach aus“.

## 4. Beheben

- Kleine Fehler direkt beheben, gesammelt in PRs nach Bereich (z. B. „Feinschliff Mathe Klasse 5–7“), höchstens etwa 10 Simulationen pro PR.
- Im PR-Text pro Fehler: was falsch war, Vorher/Nachher-Screenshot.
- `npm run verify` mit 0/0/0, letzter Commit mit `[bilder erneuern]`.
- **Nicht mergen**, die Leitung prüft.
- Größere Probleme (mehr als etwa eine Stunde Arbeit): nicht umbauen, sondern in `docs/agenten/MAENGELLISTE.md` eintragen (Simulation, Ansicht, Breite, Screenshot, Vorschlag).

## 5. Nicht anfassen

Neue Simulationen, KI-Kurse, `incoming/zahlenfabrik/`, Lehrplan-Zuordnungen.

## 6. Bericht

Morgens kurz: Liste der PRs, Zahl der behobenen Fehler, offene Punkte aus der Mängelliste.
