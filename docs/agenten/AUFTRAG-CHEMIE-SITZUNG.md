# Auftrag: Chemie-Simulationen bauen (Sitzungen A, B, C, D)

Gilt für alle Sitzungen, die parallel Chemie-Simulationen bauen (seit 07.12.2026 auch Sitzung D mit eigenem Konto, Zweige `chemie/d-<id>`). Sitzung A ist zugleich die **Leitung** (prüft und mergt). B und C arbeiten mit demselben GitHub-Konto. Der Projektinhaber gibt den Startschuss und ist danach oft nicht erreichbar (z. B. nachts).

**Grundregel: selbstständig durcharbeiten.** Du wartest auf niemanden. Fehlt dir etwas, baust du es selbst (auch im Chemie-Kern, Abschnitt 5). Ist etwas unklar, entscheidest du fachlich begründet und schreibst die Entscheidung in den Pull Request. Nach einer fertigen Simulation fängst du sofort die nächste deiner Liste an.

---

## 1. Worum es geht

Scitura (scitura.de) ist eine kostenlose Sammlung interaktiver Simulationen für den Unterricht am Gymnasium: statische Astro-Seite, TypeScript, Zeichnen auf Canvas, Deutsch und Englisch. Mathe und Physik sind fertig (über 160 Simulationen). Chemie ist im Aufbau und **versteckt**: nur per direktem Link erreichbar (`/de/chemie/`), nicht in Menüs, Suche oder Sitemap.

Die Chemie soll von Anfang an besser sein als Mathe und Physik: fachlich exakt bis Leistungskurs, didaktisch durchdacht, ohne Schulnäherungen in der Rechnung. Maßstab: Eine Chemielehrkraft würde die Simulation ohne Einschränkung in der Oberstufe einsetzen.

## 2. Lesen, bevor du anfängst (in dieser Reihenfolge)

1. `CLAUDE.md` – Befehle, Aufbau, Konventionen (verbindlich)
2. `docs/ARCHITEKTUR.md` – Host, Regler, Zustand, Zeichnen
3. `docs/ABLAUF-NEUE-SIMULATION.md` und `docs/NEUE-SIMULATION.md` – Ablauf und Gerüst
4. `docs/agenten/QUALITAETSSICHERUNG.md` und `docs/agenten/QUALITAET-CHEMIE.md` – Maßstab, Mindestmaße, Steckbrief-Vorlage (Abschnitt 7)
5. `docs/CHEMIE-PLAN.md` – alle 78 Simulationen, deine Nummern
6. `docs/agenten/AUFTRAG-CHEMIE-KERN.md` – Aufbau des Chemie-Kerns
7. `docs/agenten/LEITUNG-HANDBUCH.md` Abschnitt 7 („Maßstab und Fallen“) und „Versteckte Fächer“
8. `docs/BILDTESTS.md` – neue Simulationen brauchen Referenzbilder

**Private Quellen:** Im privaten Repo `gori-creator/Scitura-Quellen` liegen Skripte, Arbeitsblätter und Tabellen aus dem Chemieunterricht der Oberstufe, nach Themen geordnet in `QUELLEN-UEBERSICHT.md`. Einbinden mit dem Werkzeug `add_repo` (owner `gori-creator`, repo `Scitura-Quellen`), dann klonen. Zu Beginn jeder Simulation die passenden Dateien nachschlagen: Schreibweisen, typische Beispiele und Versuche, Aufgabenarten, Tiefe des Stoffs. **Nichts davon wörtlich oder als Bild ins öffentliche Repo übernehmen** (Urheberrecht); Tabellenwerte weiter mit eigener Quellenangabe (Abschnitt 5.3). Scans ohne Text liest man seitenweise mit dem Read-Werkzeug. Ist das Repo nicht erreichbar, ohne weiterarbeiten.

Zum Abschauen: große fertige Simulationen wie `src/simulations/physik/dichte-auftrieb/` oder `src/simulations/physik/teilchenmodell/`, dazu ihr Lernmaterial (`src/content/simulations/de/<id>.md`) und ihre Tests (`tests/<id>*.test.ts`).

## 3. Deine Simulationen

Die Spalte „Sitzung“ in `docs/CHEMIE-PLAN.md` sagt, welche Nummern dir gehören. Du arbeitest sie **nach Nummer** ab. Bist du mit Welle 1 und 2 fertig, meldest du das im letzten Pull Request; Welle 3 und 4 verteilt die Leitung.

Fremde Nummern fasst du nicht an, auch wenn sie dir naheliegen.

## 4. Ablauf je Simulation

1. **Zweig anlegen** vom aktuellen `main`: `git fetch origin main && git checkout -b chemie/<a|b|c>-<id> origin/main` und sofort pushen (reserviert die Simulation). Sitzung A darf statt `a` auch ihren eigenen Arbeitszweig nutzen.
   - Brauchst du Kern-Erweiterungen aus deinem eigenen, noch nicht gemergten vorigen Zweig: neuen Zweig von diesem vorigen Zweig abzweigen und im Pull Request schreiben „baut auf #… auf“.
2. **Steckbrief** `docs/chemie/steckbriefe/<id>.md` nach `QUALITAET-CHEMIE.md` Abschnitt 7 schreiben und als ersten Commit pushen. **Pull Request nach `main` sofort öffnen.** Nicht auf eine Abnahme warten: Die Leitung prüft Steckbrief und Simulation zusammen.
3. **Kern prüfen:** Was brauchst du, das der Kern noch nicht kann? Erst bei den anderen Sitzungen nachsehen (Abschnitt 5.4), dann selbst bauen (Abschnitt 5).
4. **Bauen:** `npm run new:sim -- <id> --subject chemie [--animated]`. Der Eintrag in `src/curriculum/chemie.ts` steht schon (Status `planned`); du ergänzt **nur deinen Eintrag**: `status: 'ready'`, `slug`, `summary`, `keywords`, ggf. `thumb`. Bereiche und Themen nicht umbauen.
   - Umsetzung (`index.ts`), Rechenlogik (`model.ts`), Tests, Lernmaterial DE und EN, Referenzbilder.
   - **Bilder:** so viel wie möglich als Foto planen, nur Veränderliches zeichnen (`QUALITAET-CHEMIE.md` Abschnitt 4.1). Jedes Bild in `images` deklarieren, mit Prompt in `docs/BILDER.md` eintragen und eine gezeichnete Ersatzgrafik bauen; die Bilder selbst kommen später. **Zusätzlich sofort in `docs/BILDER-WUNSCHLISTE.md`, Runde 16 · Chemie (laufend), Teil D eintragen** (gleiche PR), dazu ein Titelbild-Motiv für `src/assets/vorschau/<id>.webp`. Gibt es dasselbe Bild schon (z. B. `labortisch.webp`), nur den eigenen Ordner in dessen Zeile ergänzen und dieselbe Datei und Größe verwenden. So werden Bilder laufend erzeugt und es braucht keine Nachholrunden.
   - Länder-Lehrpläne für Chemie gibt es noch nicht als Code; keine Länder-Zuordnung nötig.
5. **Prüfen:** vor jedem Commit `npm run verify`. Dann selbst nach `QUALITAETSSICHERUNG.md`: Screenshots am Handy (390 px), Tablet, Beamer, hell und dunkel, alle Regler an den Extremwerten, Konsole ohne Fehler. Mindestmaße aus `QUALITAET-CHEMIE.md` Abschnitt 1 einhalten.
6. **Pull Request fertig machen** (Abschnitt 7) und **sofort die nächste Simulation** beginnen. CI des vorigen Pull Requests zwischendurch prüfen (`gh api repos/gori-creator/Scitura.de/commits/<sha>/check-runs`) und Fehler beheben.

Immer nur eine Simulation gleichzeitig in Arbeit. **Nie selbst mergen** (außer Sitzung A als Leitung).

## 5. Den Chemie-Kern benutzen und erweitern

### 5.1 Was drin ist

Alles liegt in `src/sim-core/chem/`; importiert wird über `from '../../../sim-core/chem'`.

| Teil | Dateien | Wichtigste Bausteine |
|---|---|---|
| Elemente | `elements.ts` | `ELEMENTS` (1–92), `elementBySymbol`, `electronConfiguration`, `shellOccupancy`, `valenceElectrons` |
| Formeln | `formula.ts` | `parseFormula`, `molarMass`, `formulaText`, `chargeText`, `parseEquation`, `checkBalance`, `balance`, `equationText` |
| Konstanten | `constants.ts` | `AVOGADRO`, `FARADAY`, `GAS_CONSTANT`, `T_STANDARD`, `molarVolume` |
| Tabellen | `data/*.ts` | `ACIDS` + `pKw`, `HALF_CELLS`, `THERMO`, `INDICATORS`, `SOLUBILITY` |
| Säure-Base | `calc/acidbase.ts` | `solvePH`, `speciesFractions`, `titrationCurve`, `equivalenceVolumes`, `bufferCapacity` |
| Gleichgewicht | `calc/equilibrium.ts` | `solveEquilibrium`, `reactionDirection`, `vantHoff` |
| Kinetik | `calc/kinetics.ts` | `integrate` (RK4), `arrhenius`, `activationEnergy`, `halfLife`, `fractionAbove` |
| Elektrochemie | `calc/electrochem.ts` | `nernst`, `halfCellPotential`, `cellVoltage`, `faradayMass`, `faradayGasVolume` |
| Energetik | `calc/energetics.ts` | `reactionEnergetics`, `gibbs`, `crossoverTemperature`, `equilibriumConstant`, `calorimeterHeat` |
| Zeichnen | `draw/*.ts` | `drawAtom`, `drawMolecule` (4 Stile) + `MOLECULES`/`buildMolecule`, `drawElectronArrow`, `drawEnergyDiagram`, Laborgeräte (`drawBurette`, `drawBeaker`, `drawErlenmeyer`, `drawElectrode`, `drawSaltBridge`, `drawMeter`, `drawThermometer`, `drawCalorimeter` …), `drawGhsPictogram`, `ParticleBox` |

Alle Bausteine ansehen: `npx astro dev`, dann `/dev/chemie-zeichnen/` öffnen (`?still` hält Teilchen an). Tests: `tests/chem-*.test.ts`.

### 5.2 Wann in den Kern, wann in den eigenen Ordner

- **In den Kern:** Daten (Stoffwerte, Bindungsenergien, Konstanten), Rechnungen, die fachlich allgemein sind, Zeichenbausteine, die eine andere Chemie-Simulation auch brauchen könnte (Laborgeräte, Molekül-Besonderheiten wie Radikalpunkt), Erweiterungen des Formel-Werkzeugs.
- **In den eigenen Ordner:** alles, was nur zu dieser einen Simulation gehört (Ablauf, Szenen, Aufgaben, eigene Darstellung).
- Im Zweifel in den Kern. Nie einen Kern-Baustein im eigenen Ordner nachbauen oder kopieren.

### 5.3 Regeln für Kern-Erweiterungen

1. **Nur ergänzen.** Bestehende Funktionen, Signaturen, Rückgabewerte und Tabellenwerte nicht ändern. Neue Fähigkeiten über **optionale** Parameter oder Felder (z. B. `radical?: number` am Atom). Was andere Simulationen schon nutzen, muss unverändert weiterlaufen; bestehende Tests nie abschwächen.
   - Ist ein bestehender Wert oder eine Funktion falsch: nicht still ändern, sondern im Pull Request unter „Kern-Erweiterungen“ melden. Die Leitung entscheidet.
2. **Eigene Commits** mit Präfix `Kern:` (z. B. `Kern: Bindungsenthalpien (data/bonds.ts)`), getrennt von Commits der Simulation. Kein Commit mischt Kern und Simulation.
3. **Tests zu allem** in `tests/chem-*.test.ts` (bestehende Datei passend wählen oder `tests/chem-<thema>.test.ts` neu). Jeder neue Tabellenwert wird gegen mindestens einen Lehrbuchwert geprüft.
4. **Quellen:** Jede Tabelle nennt oben im Kommentar ihre Quelle (CRC Handbook, NIST, Atkins, Vollhardt/Schore, Holleman-Wiberg …). Für Werte in einer bestehenden Tabelle gilt deren Quelle; weicht dein Wert aus einer anderen Quelle, steht das am Eintrag. Kannst du einen Wert nicht prüfen: Lehrbuchwert aus deinem Wissen, Quelle nennen und im Pull Request als „ungeprüft“ markieren.
5. **Namen eindeutig:** Alles wird über `index.ts` gemeinsam exportiert, doppelte Namen brechen den Build (TS2308). Vor jedem neuen Export suchen: `grep -rn "export .* <name>\b" src/sim-core/chem`. Namen sprechend wählen (`bondEnthalpy`, nicht `energy`).
6. **Neue Dateien** für neue Themen (z. B. `data/bonds.ts`, `draw/glassware.ts`) und im passenden `index.ts` exportieren. Neue Einträge in **bestehenden** Tabellen an der sachlich richtigen Stelle einfügen (Gruppe, Sortierung), nicht ans Ende: So stoßen parallele Ergänzungen seltener zusammen.
7. **Zeichenbausteine** bekommen Theme und Atomfarben als Argumente wie die vorhandenen, Texte über `lang`, Farben nur aus dem Theme. Neue Bausteine zusätzlich auf der Vorschauseite `src/pages/dev/[seite].astro` zeigen (eigener Abschnitt).
8. **Keine** Abhängigkeit vom eigenen Simulationsordner; der Kern importiert nur aus `src/sim-core`.
9. Im Pull Request ein Abschnitt **„Kern-Erweiterungen“**: was neu ist, welche Datei, welche Quelle, was ungeprüft ist. Die Leitung prüft genau diesen Abschnitt beim Mergen.

### 5.4 Nicht doppelt bauen

Die anderen Sitzungen erweitern den Kern gleichzeitig. Bevor du einen Kern-Baustein baust:

```bash
git fetch origin 'refs/heads/chemie/*:refs/remotes/origin/chemie/*' main
git log --oneline --all --grep='^Kern:' origin/main.. -- src/sim-core/chem
```

- Gibt es den Baustein schon in einem anderen Zweig: den `Kern:`-Commit mit `git cherry-pick <sha>` übernehmen, statt ihn neu zu bauen. Im Pull Request vermerken („Kern-Commit … aus #… übernommen“).
- Brauchst du ihn leicht anders: übernehmen und **in einem eigenen** `Kern:`-Commit erweitern (nur ergänzen).
- Gibt es ihn noch nicht: bauen, committen, **sofort pushen**, damit die anderen ihn finden.

Konflikte zwischen Ergänzungen löst die Leitung beim Mergen.

## 6. Regeln, die oft vergessen werden

- Code-Kommentare und Doku auf Deutsch, Bezeichner auf Englisch; alle Texte zweisprachig (`L('de', 'en')`).
- Zahlen über `ctx.fmt`, Minus als `−`, Farben nur über `ctx.theme`; echte Hoch-/Tiefstellung (H₂O, SO₄²⁻), Gleichungen immer ausgeglichen (Test mit `checkBalance`).
- Simulationen importieren nur aus `src/sim-core` und dem eigenen Ordner; kein Netzwerk, kein Speicher, kein `eval`, kein `innerHTML`.
- Keine regulären Ausdrücke mit Lookbehind (`(?<=…)`, `(?<!…)`): alte iPads (Safari 15) können das nicht.
- Kein Prettier über Dateien, die du nicht selbst neu angelegt hast.
- GitHub nur über `gh api` (REST); `gh pr …` funktioniert hier nicht. Pull Request anlegen: `gh api -X POST repos/gori-creator/Scitura.de/pulls -f title=… -f head=<zweig> -f base=main -f body=…`.
- Commits und Pull Requests auf Deutsch, keine Modellnamen in Commits, Dateien oder Pull Requests.
- Gemeinsam genutzte Dateien (`src/curriculum/chemie.ts`, `src/pages/dev/[seite].astro`, Tabellen im Kern, `docs/BILDER.md`) nur an deiner Stelle ändern, nichts umsortieren oder umformatieren.

## 7. Pull Request je Simulation

Titel: `Chemie: <Titel> (Nr. <n>)`. Inhalt:

- **Was die Simulation zeigt** (drei bis fünf Sätze), Ansichten, Beispiele, Aufgaben
- **Mindestmaße:** Zeilen Code, Tests, Lernmaterial DE, Ansichten, Beispiele, Aufgaben (Ist gegen Soll)
- **Kern-Erweiterungen** (Abschnitt 5.3, Punkt 9), oder „keine“
- **Entscheidungen**, die du ohne Rückfrage getroffen hast, mit Begründung
- **Ungeprüft / offen:** Werte oder Punkte, die die Leitung oder eine Lehrkraft ansehen sollte
- Screenshots (Handy, Beamer) als Hinweis, wo sie liegen, oder kurz beschrieben

## 8. Berichten

Der Projektinhaber liest am Handy: kurz, auf Deutsch, ohne Fachjargon. Am Ende einer Arbeitsphase eine Liste: welche Simulationen fertig sind (mit Link zum Pull Request), was offen ist, welche Entscheidungen die Leitung prüfen sollte.
