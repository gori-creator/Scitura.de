# Auftrag Claude-Agent: letzte Runde vor dem Versand (Stand 04.12.2026)

Von der Leitung. Alle PRs aus Teil 2 und 3 sind gemergt (bzw. #420 und #425 nach grüner Prüfung). Antworten auf deine offenen Fragen und die restlichen Aufgaben. Wie immer: je Punkt ein eigener Zweig von `main`, ein PR mit Vorher/Nachher-Bildern (1360 und 390 px, hell und dunkel), `npm run verify` 0/0/0, **nicht selbst mergen**. Wissen, das du dabei lernst, in `docs/agenten/LEITUNG-HANDBUCH.md` ergänzen.

## Sofort (ohne neue Bilder)

1. **Hauptsatz-Einstieg:** kürzer machen (etwa 1 s statt 3 s) und überspringen, wenn die Seite in Software gezeichnet wird (wie bei der Skulptur) oder `prefersReducedMotion`. Ziel: Lighthouse über 90.
2. **Englisches Lernmaterial:** die 4 fehlenden Aufgaben übersetzen (dichte-auftrieb Aufgabe 5, extremwert-parabel Aufgabe 6, koordinaten-3d 2 Aufgaben). Danach alle `en/*.md` per Skript mit `de/*.md` vergleichen (Zahl der Aufgaben, Abschnitte) und weitere Lücken gleich mit schließen.
3. **404 auf Englisch:** eigene Seite `/en/404.html` (englischer Titel und Text). In `.github/workflows/strato.yml` beim Schritt „Server-Einstellungen“ zusätzlich `dist/en/.htaccess` mit `ErrorDocument 404 /en/404.html` schreiben.
4. **Vorschaubild für Links:** Katalog und Kurse bekommen das Startbild als `ogImage`. Ja, bitte.
5. **Reste aus #422:** In „Gleichungen grafisch“ ist bei 1360 px die „−2“ vom Schildchen verdeckt; außerdem sitzt im Hauptsatz das „TP“ bei 390 px zu dicht am Scheitelpunkt. Beides frei stellen.
6. **Leistung, Energie im Haushalt:** Die grüne Überschrift bleibt. Nichts tun.
7. **Dunkelmodus-Schleier für Personen (30 %, 25 %, 20 %):** passt so.

## Sobald Codex liefert (`docs/agenten/AUFTRAG-CODEX-REST.md`, Zweig `bilder/rest`)

8. **Seite „Für Lehrkräfte“** (Teil 3, Punkt 4 aus `AUFTRAG-FEINSCHLIFF.md`) mit den 5 Bildern aus `incoming/lehrkraefte/`.
9. **Blutdruck, Arm hochgestreckt:** `druck/koerper-kreislauf-arm.webp` einbauen; die gezeichnete Figur bleibt als Ersatz.
10. **Treppe:** `leistung/person-treppe-2.webp` im Wechsel mit `person-treppe.webp` je Stufe zeigen, damit die Person läuft statt zu gleiten. Der angehobene Fuß soll auf der nächsten Stufe aufsetzen.
11. **LED-Lampe:** `stromwirkungen/led-lampe.webp` statt der Glühlampe beim Gerät „LED-Lampe 10 W“ (Glühlampe bleibt in „Wirkungsgrad“).
12. Rohbilder danach aus `incoming/` entfernen, `docs/BILDER.md` ergänzen.

## Ganz zum Schluss: Endabnahme

13. Wenn alles gemergt ist: einmal alle Simulationen und alle Infoseiten fotografieren (`scripts/pruefen/`), hell und 390 px, Kontaktbögen durchsehen, und eine kurze Liste „Was mir noch auffällt“ als Kommentar in den letzten PR schreiben. Nur echte Fehler beheben, keine neuen Funktionen.
