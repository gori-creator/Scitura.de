# Auftrag: Informatik-Kern und Welle 1 (eigene Claude-Code-Sitzung)

Stand 20.12.2026, von der Leitung, für eine eigene Claude-Code-Sitzung (Sitzung I). Helfer-Agenten (`einfach`, `bauen`, `pruefen`) wie in `CLAUDE.md` und `docs/agenten/MODELLWAHL.md` einsetzen; jedes Helfer-Ergebnis vor dem PR selbst prüfen. Das neue Fach Informatik wird aufgebaut wie vorher Chemie. Lehrpläne, Übersicht und Simulationsplan stehen. Du baust das **Fach-Gerüst**, den **gemeinsamen Kern** `src/sim-core/info/` und danach die **Simulationen der Welle 1**.

Vorher lesen:
- `CLAUDE.md`, `docs/ARCHITEKTUR.md`, `docs/NEUE-SIMULATION.md`, `docs/ABLAUF-NEUE-SIMULATION.md`
- `docs/agenten/QUALITAETSSICHERUNG.md` und **`docs/agenten/QUALITAET-INFORMATIK.md`** (verbindlich, besonders Abschnitt 2.2 Lehrsprache)
- **`docs/INFORMATIK-PLAN.md`** (Simulationsliste, Abschnitt „Entscheidungen der Projektleitung“, Kern-Vorschlag) und `docs/lehrplaene/INFORMATIK-UEBERSICHT.md`
- Als Vorbild, wie ein Fach-Kern aussieht: `src/sim-core/chem/` und `docs/agenten/AUFTRAG-CHEMIE-KERN.md`

## Entscheidungen (gelten vor allem anderen)

- **Lehrsprache:** Python-nah mit englischen Begriffen (`if`/`elif`/`else`, `while`, `for i in range(n)`, `def`, `return`, `print`, Listen ab Index 0). Eigene kleine Teilmenge mit eigenem Parser und Interpreter, **kein** `eval`, kein `Function`, kein echtes Python. Wo im Plan noch von deutschen Schlüsselwörtern oder „Pseudocode“ die Rede ist, gilt das hier.
- **Gatter** nach deutscher Norm (IEC-Rechtecke), amerikanische Symbole umschaltbar.
- **Einheiten:** kB = 1000 B, KiB = 1024 B.
- **Zuschnitt wie bei Chemie:** Eine Simulation darf in sich komplex sein; verschiedene Themen kommen aber in getrennte Simulationen (Maßstab: eigene Unterrichtsstunde oder Einheit).
- **Bilder von Anfang an, so viele wie möglich:** Zu jeder Simulation gehört schon beim Steckbrief eine Bilderliste (neue Runde in `docs/BILDER-WUNSCHLISTE.md`), auch Bilder für die Beispiele. Einzelheiten in `QUALITAET-INFORMATIK.md` Abschnitt „Bilder“. Für `binaerzahlen` und `sortieren` die Liste nachträglich anlegen.
- Informatik-Lernbereiche dürfen auf Mathe-, Physik-Simulationen und Lektionen des KI-Kurses verweisen.

## Phase 1 – Gerüst, Kern-Grundlagen, zwei Piloten (ein PR, danach auf Abnahme warten)

1. **Fach anlegen, versteckt:** `src/curriculum/informatik.ts` mit `hidden: true` (wie Chemie anfangs: nur per Link, `noindex`), Bereiche nach den zehn Bereichen der Übersicht, alle Simulationen des Plans als `planned`. In `src/curriculum/index.ts` eintragen. Farbe/Kennung des Fachs nach dem Muster der anderen Fächer (eigene Fachfarbe als Theme-Variable, hell und dunkel). Alle bestehenden Tests müssen grün bleiben (Konsistenztests nicht abschwächen).
2. **Kern** `src/sim-core/info/` mit `index.ts` als einzigem Einstieg (in `tests/simulations-sicherheit.test.ts` als erlaubten Import ergänzen, wie `sim-core/chem`). Zuerst nur:
   - **Schritt-Player:** Ein Algorithmus liefert eine Folge von Zuständen. Vor, zurück, abspielen, Tempo, Sprung an den Anfang/das Ende; Zähler (Vergleiche, Vertauschungen, Zuweisungen); hervorgehobene Code-Zeile; ein Satz je Schritt (auch für Bildschirmleser). Läuft über die gemeinsame Uhr und Pause der Seite.
   - **Bits und Zahlen:** Umrechnen zwischen Basen mit Rechenweg, Formatierung (4er-Gruppen, Basis-Index), Bit-Lampen zeichnen.
   - **Feld- und Balkenansicht:** Balken/Karten/Zellen mit Index, Zeiger, Markierungen „vergleichen“, „tauschen“, „fertig“.
   - Tests für alles (Vitest).
3. **Piloten:** Nr. 1 `binaerzahlen` und Nr. 6 `sortieren` aus dem Plan, vollständig nach `QUALITAET-INFORMATIK.md` (Ansichten, Aufgaben, Lernmaterial DE/EN, Vorschaubild, Länder-Zuordnung, Tests mit nachgerechneten Prüfwerten).

Danach **wartest du auf die Abnahme durch die Leitung**, bevor Phase 2 beginnt.

## Phase 2 – restliche Kern-Bausteine nach Bedarf und Welle 1 (je 1–2 Simulationen pro PR)

Reihenfolge der Simulationen wie im Plan (Welle 1, Nr. 2–17 ohne die Piloten). Jeder Kern-Baustein entsteht erst, wenn die erste Simulation ihn braucht, und kommt in denselben PR:
- **Lehrsprache** (Lexer, Parser, Syntaxbaum, Interpreter mit Schritt- und Rekursionsgrenze, verständliche Fehlermeldungen auf Deutsch bzw. Englisch) und **Block-Editor** (Blöcke ziehen und schachteln, Tastaturbedienung, Umschalten Block ↔ Text) für Nr. 2 `roboter-programmieren` und Nr. 3 (Programmieren Schritt für Schritt). Diese beiden baust du direkt nacheinander.
- **Schaltungs-Editor** für `logikgatter`, **Graph-Baustein** und **Automaten-Editor** für `endliche-automaten` und `routing`, **Relationen und SQL-Teilmenge** für `sql-abfragen`, **Krypto-Werkzeuge** für `caesar` und `asymmetrische-verschluesselung`, **Netz-Baustein** für `internet-weg`, **Speicher** für `von-neumann-rechner`, **ML-Baustein** für `entscheidungsbaum`, `kuenstliches-neuron`, `neuronales-netz` (vorher prüfen, was aus `src/kurse/ki-abenteuer/` übernommen werden kann).

Die Länder-Zuordnung (`src/curriculum/lehrplaene/`, Informatik-Länderdateien aus `docs/lehrplaene/*-gymnasium-informatik.json` übernehmen) ergänzt du je Simulation nach dem Anhang des Plans; danach `npm run lehrplan:luecken`.

## Technische Regeln (Kurzfassung, verbindlich)

- Simulationen importieren nur aus `src/sim-core`, `src/sim-core/info` und ihrem eigenen Ordner. Kein Netzwerk, kein Speicher, kein `eval`/`Function`, kein `innerHTML`, keine externen Ressourcen, keine Regex-Lookbehinds.
- Farben nur über `ctx.theme`. Rundecken mit `roundRect` aus sim-core. Bilder optional mit gezeichneter Ersatzgrafik; jedes Bild mit Prompt in `docs/BILDER.md`. `thumb.svg` nur mit `currentColor`/`none`, kein `<text>`, jede Form mit `fill`.
- Texte zweisprachig mit `L('de','en')`, deutsche Zahlen mit Komma über `ctx.fmt`, Minus als „−“. Parameter-Schlüssel kurz, nie mit `_`. Wahrheitswerte im Link als 0/1. Aufgaben-Links im Lernmaterial mit `_hide=1`.
- Abgeleitete Werte nur bei `source === 'input'` per `ctx.set()` umrechnen.
- Animationen ruhig und klar (`docs/BEWEGUNG.md` gilt sinngemäß, `src/sim-core/motion.ts` benutzen).

## Prüfen vor jedem PR

1. `NODE_OPTIONS=--max-old-space-size=6144 npm run verify`: 0 Fehler, alle Tests grün.
2. Bildschirmfotos jeder Ansicht bei 1280 × 720 und 390 px, hell und dunkel; selbst kritisch ansehen (abgeschnittene Texte, Überlappungen, Kontrast).
3. Der letzte Commit eines PRs mit geänderten Bildern trägt „[bilder erneuern]“ in der Nachricht.

## Ablauf

- Zweige `informatik/kern` (Phase 1), danach `informatik/<simulation>`. PRs nach `main`. **Nicht selbst mergen**, die Leitung prüft und mergt.
- Konflikte löst du, indem du `main` in den Zweig mergst. Kein Rebase, kein Force-Push.
- Im PR-Text: was gebaut wurde, Bildschirmfotos, verify-Ergebnis, offene Punkte.
- Keine Modellnamen in Commits, Dateien oder PRs.
