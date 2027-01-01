# Anleitung: Bildpakete erzeugen

Für die Agenten-Sitzung, die Bilder erzeugt. Ziel: mit wenig Nutzung viele gute Bilder. Ein Bildbogen liefert bis zu sechs Fotos auf einmal.

## Ablauf je Paket

1. Nur die Datei des Pakets lesen, z. B. `docs/bilder-pakete/P01.md`. Nicht `pakete.json`, nicht die Wunschliste, nicht den Code der Simulationen lesen.
2. Neuer Zweig `bilder/p01` von `main` (Nummer des Pakets). Falls `sharp` fehlt: `npm ci`. Vor dem ersten Commit `git config user.name gori-creator` und `git config user.email 210239397+gori-creator@users.noreply.github.com` setzen und keine weiteren Namen in den Commit-Text schreiben. Keine erfundene Adresse, denn `irgendwas@users.noreply.github.com` ordnet GitHub einem fremden Konto zu.
3. `node scripts/bilder-bogen.mjs --stand P01` zeigt, was noch fehlt. Nur das erzeugen.
4. Je Abschnitt (`P01-A`, `P01-B` …) **genau ein** Bild mit dem eingebauten Bildwerkzeug erzeugen: Prompt unverändert, Format wie angegeben, mittlere Qualität, falls einstellbar. Nicht per Code zeichnen, keine Bilder aus dem Netz, keinen API-Schlüssel benutzen.
5. Bogen schneiden: `node scripts/bilder-bogen.mjs P01-A <bilddatei>`. Das Skript stellt frei, skaliert und legt die Dateien unter `incoming/` ab.
6. Das erzeugte Bild **einmal** ansehen und prüfen (siehe unten). Höchstens **ein** zweiter Versuch je Abschnitt. Ist es dann noch falsch: die falsche Datei nicht ablegen und im PR nennen.
7. Nach jedem zweiten Abschnitt committen und pushen, damit bei erreichtem Limit nichts verloren geht. Die rohen Bögen nicht committen.
8. Am Ende **ein** PR nach `main`, Titel `Bilder P01`. Im Text: was fertig ist, was fehlt, was unsicher ist. Nicht mergen, keinen Code und keine Dokumente ändern.

## Prüfen

- Alle Motive da, richtige Reihenfolge der Felder (oben links nach rechts, dann unten), nichts abgeschnitten oder über dem Feldrand.
- Keine Schrift, Zahlen, Logos oder Marken.
- Motiv sachlich richtig (Tierart, Bauteil, Zahl der Teile, Blickrichtung).
- Hintergrund einfarbig. Ragt ein Motiv nur etwas in das Nachbarfeld, ist das in Ordnung: Das Skript schneidet es trotzdem ganz aus. Bei „ACHTUNG“ legt es das betroffene Motiv nicht ab.
- Sind nur ein oder zwei Felder falsch: die übrigen Dateien behalten und diese Motive im PR nennen, statt den ganzen Bogen neu zu erzeugen. Die Leitung sammelt sie in einem Nachlieferungs-Bogen.

## Nutzung sparen

- Kleinstes Textmodell, niedrige Denkstufe. Die Bilder macht immer das Bildmodell, das Textmodell steuert nur.
- Je Paket eine neue Sitzung, damit nicht jedes Mal alle alten Bilder mitgelesen werden.
- Keine langen Zwischenberichte, keine Tests, kein Build.
- Mit P01-A als Probe beginnen. Sehen die sechs Fotos gut aus, den Rest genauso machen.

## Danach (Leitung)

Dateien aus `incoming/` prüfen, nach `src/assets/sims/<simulation>/` bzw. `src/assets/vorschau/` verschieben, `docs/BILDER.md` und die Wunschliste nachführen, `node scripts/bilder-kopien.mjs`, Bildtests erneuern. Manche Biologie-Fotos sind im Code noch nicht vorgesehen; dort kommt der Einbau dazu.
