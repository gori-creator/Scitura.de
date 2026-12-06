# Auftrag: Chemie-Simulationen bauen (Sitzung B oder C)

Für eine Sitzung, die neu im Projekt ist. Die Leitung (Sitzung A) verteilt, prüft und mergt. Der Projektinhaber gibt Nachrichten zwischen den Sitzungen weiter.

## 1. Worum es geht

Scitura (scitura.de) ist eine kostenlose Sammlung interaktiver Simulationen für den Unterricht an Gymnasien: statische Astro-Seite, TypeScript, Zeichnen auf Canvas, Deutsch und Englisch. Mathe und Physik sind fertig (über 160 Simulationen). Chemie ist im Aufbau und noch **versteckt**: nur per direktem Link erreichbar, nicht in Menüs, Suche oder Sitemap.

Die Chemie soll von Anfang an besser sein als Mathe und Physik: fachlich exakt (Oberstufe, Leistungskurs), didaktisch durchdacht, ohne Schulnäherungen in der Rechnung.

## 2. Lesen, bevor du anfängst (in dieser Reihenfolge)

1. `CLAUDE.md` – Befehle, Aufbau, Konventionen (verbindlich)
2. `docs/ARCHITEKTUR.md` – wie Host, Regler, Zustand und Zeichnen zusammenspielen
3. `docs/ABLAUF-NEUE-SIMULATION.md` und `docs/NEUE-SIMULATION.md` – Ablauf und Gerüst einer neuen Simulation
4. `docs/agenten/QUALITAETSSICHERUNG.md` und `docs/agenten/QUALITAET-CHEMIE.md` – Maßstab und Steckbrief-Vorlage
5. `docs/CHEMIE-PLAN.md` – welche Simulationen, welche Nummern deine Sitzung hat
6. `docs/agenten/AUFTRAG-CHEMIE-KERN.md` – was der Chemie-Kern kann
7. `docs/agenten/LEITUNG-HANDBUCH.md` Abschnitt 7 („Simulationen: Maßstab und Fallen“) und „Versteckte Fächer“

Zum Anschauen: eine große fertige Simulation, z. B. `src/simulations/physik/dichte-auftrieb/` oder `src/simulations/physik/teilchenmodell/`, mit Lernmaterial in `src/content/simulations/de/<id>.md` und Tests in `tests/`.

## 3. Der Chemie-Kern

Alles Gemeinsame liegt in `src/sim-core/chem/` und wird so importiert: `from '../../../sim-core/chem'`.

- **Daten:** Elemente 1–92, Formel-Werkzeug (Formeln lesen, molare Masse, Gleichungen prüfen und ausgleichen), Tabellen für Säuren, Halbzellen, Thermodynamik, Indikatoren, Löslichkeit, Konstanten
- **Rechnen:** pH und Titration, Gleichgewicht, Kinetik, Elektrochemie, Energetik
- **Zeichnen:** Atome/Ionen, Moleküle in vier Darstellungen, Mechanismus-Pfeile, Energiediagramme, Laborgeräte, Gefahrenpiktogramme, Teilchen

Alle Bausteine ansehen: `npx astro dev`, dann `/dev/chemie-zeichnen/` öffnen (`?still` hält die Teilchen an).

Fehlt dir im Kern etwas, das auch andere Simulationen brauchen würden: **nicht im eigenen Ordner nachbauen**, sondern der Leitung melden (über den Projektinhaber).

## 4. Ablauf je Simulation

1. Zweig von aktuellem `main` anlegen: `chemie/<b|c>-<id>` (Buchstabe deiner Sitzung, B und C nutzen dasselbe GitHub-Konto). Sofort pushen, das reserviert die Simulation.
2. **Steckbrief** `docs/chemie/steckbriefe/<id>.md` nach Vorlage (`QUALITAET-CHEMIE.md` Abschnitt 7) schreiben, committen, Pull Request nach `main` öffnen und dem Projektinhaber kurz Bescheid geben. **Mit dem Bau erst nach Abnahme durch die Leitung beginnen.**
3. Bauen: `npm run new:sim -- <id> --subject chemie [--animated]`, dann Umsetzung, Rechenlogik, Tests, Lernmaterial DE/EN, Eintrag im Lehrplan (`src/curriculum/chemie.ts`), Länder-Zuordnungen.
4. Vor jedem Commit `npm run verify` (Typprüfung, Tests, Build). Alles muss grün sein.
5. Selbst prüfen nach `QUALITAETSSICHERUNG.md`: Screenshots am Handy (390 px), Tablet und Beamer, hell und dunkel, alle Regler an den Extremwerten.
6. In denselben Pull Request pushen, kurz berichten. **Nie selbst mergen.** Danach die nächste Nummer deiner Sitzung.

Immer nur eine Simulation zugleich.

## 5. Regeln, die oft vergessen werden

- Code-Kommentare und Doku auf Deutsch, Bezeichner auf Englisch; alle Texte zweisprachig (`L('de', 'en')`).
- Zahlen über `ctx.fmt`, Minus als `−`, Farben nur über `ctx.theme`.
- Simulationen importieren nur aus `src/sim-core` und dem eigenen Ordner; kein Netzwerk, kein Speicher, kein `eval`, kein `innerHTML`.
- Keine regulären Ausdrücke mit Lookbehind (`(?<=…)`, `(?<!…)`): alte iPads (Safari 15) können das nicht.
- Kein Prettier über fremde Dateien laufen lassen.
- GitHub nur über `gh api` (REST); `gh pr …` funktioniert in dieser Umgebung nicht.
- Commit-Nachrichten und Pull Requests auf Deutsch. Keine Modellnamen in Commits, Dateien oder Pull Requests.
- Keine Hintergrund-Schleifen, Wecker oder Abos: arbeiten, wenn der Projektinhaber es sagt, und dann berichten.

## 6. Berichten

Der Projektinhaber liest am Handy: kurz, auf Deutsch, ohne Fachjargon. Was fertig ist, Link zum Pull Request, was offen ist, Fragen an die Leitung.
