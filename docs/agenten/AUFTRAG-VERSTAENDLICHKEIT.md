# Auftrag: Alle Simulationen eindeutig und sehr einfach verständlich machen

Briefing der Leitung (Stand 10.12.2026) für **Sitzung D**. Grund: Der Projektinhaber findet viele Simulationen unübersichtlich, „ziemlich oft sogar“. Ziel: Eine Schülerin oder ein Schüler versteht **ohne Erklärung der Lehrkraft in wenigen Sekunden**, was man sieht, was man tun kann und was das Ergebnis bedeutet.

Es geht diesmal **nicht** um schönere Grafik, sondern um **Klarheit**: weniger auf einmal, eindeutige Wörter, klare Reihenfolge.

## Umfang und Reihenfolge

> **Neu (12.12.2026):** Nach Chemie kommt **zuerst Welle 5 Teil D** (neue Chemie-Simulationen, `docs/CHEMIE-PLAN.md`, Abschnitt „Welle 5 – Verteilung“), danach erst Physik und Mathematik.

Alle 242 Simulationen, in dieser Reihenfolge:

1. **Chemie** (78, `src/simulations/chemie/`) – neu, noch versteckt, hier ist am meisten zu tun. Zuerst die Simulationen mit vielen Ansichten und Reglern.
2. **Physik** (59)
3. **Mathematik** (105)

Je Simulation **alle Ansichten** (Auswahl „Ansicht“/Modus) und alle Reaktionen/Beispiele durchgehen, nicht nur die Startansicht.

## Rahmen

- Lies zuerst: `CLAUDE.md`, `docs/agenten/LEITUNG-HANDBUCH.md` (Fallen), `docs/agenten/QUALITAETSSICHERUNG.md`, für Chemie `docs/agenten/QUALITAET-CHEMIE.md`, `docs/agenten/ZUSAMMENARBEIT.md`.
- Zweig `klarheit/<bereich>-<nr>` von `main` (sofort pushen = reserviert). **Ein PR für 3–6 Simulationen desselben Bereichs** nach `main`. **Nie selbst mergen**; die Leitung prüft und mergt.
- Param-Schlüssel, Optionswerte und Presets bleiben stabil (geteilte Links, Aufgaben im Lernmaterial). Neue Regler nur mit neuen Schlüsseln; nichts umbenennen.
- Rechenlogik (`model.ts`) nur ändern, wenn sie falsch ist, dann mit Test.
- Nicht anfassen ohne Rückfrage: `src/sim-core/` (Kern), `src/i18n/ui.ts`, `src/lib/routes.ts`, `src/curriculum/`. Tests nie abschwächen.
- Der Schalter „Darstellung“ (Strukturformel/Kugel-Stab/Kalotten) in den Mechanismus-Simulationen ist gerade in der Probe beim Projektinhaber: **nicht entfernen**.
- Vor jedem Commit `npm run verify` (0 Fehler). Ändert sich das Aussehen, enthält die **letzte** Commit-Nachricht vor dem Push `[bilder erneuern]`; danach pusht ein Bot „Referenzbilder erneuert“ auf deinen Zweig, also vor dem nächsten Push `git pull`.
- Konflikte: `main` in deinen Zweig mergen, nie rebase oder force-push.

## Woran du Unklarheit erkennst (Prüffragen)

Stell dir eine Schülerin der Klassenstufe der Simulation vor, die sie zum ersten Mal öffnet.

1. **Worum geht es?** Ist in 3 Sekunden klar, was die Szene zeigt? Gibt es eine Überschrift oder einen Satz, der es sagt?
2. **Was soll ich tun?** Ist klar, was man zuerst anklicken oder ziehen soll? Ein Knopf ist hervorgehoben (primär), nicht fünf gleichwertige.
3. **Was bedeutet das?** Hat jede Zahl eine Einheit und einen Namen? Hat jede Farbe, jedes Symbol, jede Linie eine Erklärung (Legende oder Beschriftung direkt daran)?
4. **Zu viel auf einmal?** Mehr als etwa 6 Regler sichtbar, mehr als 3 Karten mit Werten, Text in mehr als zwei Ecken, Legende länger als 5 Einträge → kürzen, zusammenfassen oder in eine eigene Ansicht verschieben.
5. **Fachwörter:** Wird ein Wort benutzt, das in der Klassenstufe noch nicht bekannt ist? → einfacheres Wort oder kurz erklären. Abkürzungen ausschreiben, wo Platz ist.
6. **Eindeutig?** Zwei Regler oder Ansichten mit fast gleichem Namen? Ein Wort, das zwei Dinge meint? Beschriftungen, die nicht zum Lernmaterial passen?
7. **Reihenfolge:** Stehen Regler in der Reihenfolge, in der man sie braucht (Wichtigstes oben)? Steht das Ergebnis dort, wo man hinschaut?
8. **Überlappung:** Text über Text oder über der Zeichnung, abgeschnittene Wörter, zu kleine Schrift (unter ca. 12 px) – bei 1360 px, ca. 700 px (halbes Fenster) und 390 px (Handy).
9. **Ansichten:** Sagt jeder Ansichts-Name, was man dort lernt? Braucht es wirklich alle Ansichten, oder überschneiden sie sich?
10. **Lernmaterial** (`src/content/simulations/{de,en}/<id>.md`): Passt es noch zur Simulation (Namen der Regler, Ansichten)? Einfache, kurze Sätze.

## Was du typischerweise änderst

- Beschriftungen und Titel kürzer und eindeutiger; Fachwort + kurze Erklärung.
- Regler, die man selten braucht, mit `visibleIf` nur in der passenden Ansicht zeigen oder als „weitere Einstellungen“ nach unten.
- Werte-Karten zusammenfassen; nur das zeigen, was in dieser Ansicht zählt.
- Eine Zeile „Was passiert?“ oder „Tipp: Ziehe …“ dort, wo der erste Schritt nicht klar ist.
- Legende ergänzen oder Beschriftung direkt an die Linie.
- Primären Knopf festlegen (`primary`), die anderen zurücknehmen.
- Abstände: Text nicht in die Zeichnung, Karten an den Rand, schmales Layout gestapelt.
- Immer zweisprachig (`L('de', 'en')`); deutsche Zahlen mit Komma über `ctx.fmt`; Farben nur über `ctx.theme`.

**Nicht:** Fachinhalte vereinfachen, bis sie falsch werden. Unsicheres als Frage im PR notieren statt zu raten.

## Prüfen (vor jedem PR)

- Dev-Server `npx astro dev --port 4401`, dann Screenshots mit `node scripts/agenten/simshot.cjs` (Kopf der Datei lesen) oder für alle Ansichten `scripts/pruefen/ansichten-fotografieren.cjs` + `kontaktbogen.py`. Breiten **1360 hell, 1360 dunkel, 700 und 390 px**. **Bilder selbst ansehen**, vorher und nachher.
- Keine Konsolenfehler; Abspielen bewegt weiter etwas.
- Im PR je Simulation: was war unklar (ein Satz) → was ist jetzt anders (ein Satz); 2–4 Vorher/Nachher-Bilder (nicht ins Repository einchecken, nur im PR beschreiben bzw. anhängen).

## Bericht

- Fortschritt in diesem Dokument unten unter „Stand“ abhaken (Simulation, PR-Nummer).
- Simulationen, die schon klar sind: mit „ok, nichts geändert“ eintragen; so sieht die Leitung, dass sie geprüft wurden.
- Größere Umbauten (neue Ansicht, Simulation grundsätzlich neu denken) erst als Vorschlag im PR beschreiben, nicht einfach bauen.

## Stand

(Hier eintragen: `- [x] <id> – #PR – kurz was geändert` bzw. `- [x] <id> – ok`)

- [x] titration – #625 – Labor/Kennwerte-Karte bei 1360 und 700 px wieder nebeneinander (Rundungsfalle `autoZoom`), Beschriftungen im Diagramm, Anzeige-Schalter zugeklappt
- [x] leitfaehigkeitstitration – #625 – Kartenabsätze nicht mehr halb abgeschnitten, Achse √c lesbar, nichts liegt auf der pH-Kurve
- [x] hess – #625 – Rechenkarten ohne halbe Sätze, alle Stoffe in der Leiste, Beschriftungen ohne Überlappung
- [x] kalorimetrie – #625 – abgeschnittene Beschriftungen und Titel behoben
