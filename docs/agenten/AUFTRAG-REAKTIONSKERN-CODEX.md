# Auftrag: Neuer Reaktions-Animationskern (Codex)

Stand 19.12.2026, von der Leitung. Wunsch des Projektinhabers: **Alle Reaktionsmechanismen sollen richtig spektakulär animiert werden**, so dass man jeden Vorgang live mitverfolgen kann. Dafür wird ein neuer, gemeinsamer Kern gebaut, und danach bekommen alle Mechanismus-Simulationen damit eine neue Darstellung. Der jetzige Stand (`src/sim-core/chem/draw/mech-anim.ts`: Elektronenpfeile wachsen, Elektronen fließen, Zeitleiste) ist nur der Anfang. Das Ziel liegt deutlich darüber.

Diesmal baut Codex **Code** (sonst nur Bilder). **Stil seit 20.12.2026: `docs/BEWEGUNG.md` gilt und geht vor.** Der Projektinhaber fand die erste Optik (Glühen, Funken, Schockwellen, Lichtspuren) „zusammengebastelt“. Gewünscht ist ein ruhiger, klarer Stil wie bei 3Blue1Brown/Manim mit drei Kurven, genau drei Effekten (Hervorheben, Weg zeigen, Aufploppen) und dem Bewegungssystem `src/sim-core/motion.ts` (anime.js). Wo die Effektlisten in Abschnitt 0 und 1 unten Funkenregen, Lichtwellen, Aufglühen oder Lichtspuren nennen, gilt stattdessen `docs/BEWEGUNG.md`; Tempo, Inhalte und Bedienung bleiben wie beschrieben. Musterumsetzung: `src/simulations/chemie/oxidation-alkohole/stage.ts`.

Es gelten alle Regeln aus `CLAUDE.md`, `docs/ARCHITEKTUR.md`, `docs/agenten/QUALITAETSSICHERUNG.md` und `docs/agenten/QUALITAET-CHEMIE.md`. Lies sie vor dem Start.

## 0. Schwerpunkt (Nachtrag 19.12.2026, vom Projektinhaber)

Es geht in erster Linie um **die Animation selbst**: Sie soll optisch richtig spektakulär werden. Mehr Inhalt ist nicht das Ziel. Das Molekül steht groß in der Mitte der Bühne, und das Geschehen daran wird inszeniert:
- Bewegungen mit Schwung, Überschwingen und Nachfedern.
- Leuchtende Elektronen mit Lichtspur.
- Beim Bindungsbruch ein Funkenregen bzw. Teilchen-Burst, bei einer neuen Bindung eine Lichtwelle entlang der Linie.
- Atome, die kurz aufglühen, wenn sich ihre Ladung ändert.
- Weiche Kamerafahrten, Tiefenunschärfe für Unbeteiligtes, Farbwechsel beim Umbau.
- Ein kurzer „Treffer“-Moment beim Angriff, mit Zeitlupe kurz vor dem Stoß.

**Tempo: langsam, vor allem die Bewegungen.** Interessant ist, *was wohin geht*. Deshalb dauern die Bewegungen selbst lange: Ein Atom, ein Elektronenpaar oder eine Abgangsgruppe wandert 3 bis 5 s, eine Bindung entsteht oder bricht in etwa 3 s. Die Teilvorgänge laufen nacheinander, die Wartezeiten dazwischen sind kurz. Ein Teilschritt eines Mechanismus dauert so etwa 15 bis 25 s. Wer es schneller will, stellt die Geschwindigkeit hoch (1×, 1,5×, 2×). Der Standard ist ruhig. Maßstab ist die aktuelle Fassung von `oxidation-alkohole` (etwa 20 s für Alkohol → Aldehyd, davon die H-Atome 5 s im Flug).

Zusätzliche inhaltliche Ebenen (Lupe auf eine Oberfläche, Ansicht „Im Reagenzglas“, Teilchen am Draht und Ähnliches) sind nette Extras. Sie werden **nur als zuschaltbares Seitenfenster** angeboten (Schalter, standardmäßig aus) und dürfen der Hauptanimation keinen Platz wegnehmen.

## 1. Ziel: Wie es aussehen und sich anfühlen soll

Eine Lehrkraft drückt am Beamer auf „Abspielen“, und die Klasse sieht die Reaktion wie in einem guten Erklärfilm, nur interaktiv:

- **Atome bewegen sich wirklich.** Es gibt keine Bildwechsel zwischen den Schritten. Jedes Atom hat eine durchgehende Bahn vom Edukt zum Produkt. Das Nukleophil fliegt an, die Abgangsgruppe löst sich und driftet weg, Moleküle drehen sich in die richtige Lage, und bei der Walden-Umkehr klappt der „Regenschirm“ um.
- **Elektronen sind sichtbar.** Freie Elektronenpaare und Bindungselektronen erscheinen als leuchtende Punkte oder Paare. Sie wandern sichtbar entlang der Elektronenpfeile. Eine Bindung entsteht, indem die Linie aus dem ankommenden Paar „wächst“. Sie bricht, indem die Linie dünner wird, flackert und reißt, und das Paar geht dorthin, wohin der Pfeil zeigt.
- **Bindungen ändern sich fließend.** Bindungsordnung, Teilbindungen im Übergangszustand (gestrichelt, pulsierend), Doppelbindungen, die sich öffnen, und Mesomerie im Ring sind alles stetige Übergänge.
- **Ladungen und Partialladungen „ploppen“.** δ+/δ− leuchten auf, bevor angegriffen wird. Formalladungen erscheinen mit einem kurzen Aufblitzen und verschwinden wieder. Ein Radikal hat ein einzelnes leuchtendes Elektron.
- **Die Kamera führt.** Sie zoomt sanft auf das Reaktionszentrum, schwenkt zum nächsten Ort des Geschehens und zieht am Ende auf, damit man das Ganze sieht. Abschalten ist möglich („Kamera fest“).
- **Energie läuft mit.** Ein kleines Energieprofil neben oder unter der Bühne hat einen Punkt, der synchron mitläuft: Übergangszustand oben, Zwischenstufe in der Mulde. Ein Klick auf das Profil springt zu dieser Stelle.
- **Untertitel und Zeitleiste.** Jede Phase hat eine kurze Zeile in beiden Sprachen („Das Hydroxid-Ion greift das δ+-C-Atom von hinten an“). Die Zeitleiste zeigt Marken je Teilschritt und lässt sich ziehen (scrubben). Dazu gibt es Geschwindigkeit (0,5×, 1×, 1,5×, 2×; Standard 1× = ruhiges Tempo, siehe Abschnitt 0), Einzelschritt vor und zurück, Schleife und „Alles abspielen“.
- **Ansichten umschaltbar, auch während der Animation:**
  - Strukturformel (Lewis mit freien Elektronenpaaren),
  - Skelettformel (Zickzack, siehe `oxidation-alkohole`),
  - Kugel-Stab,
  - Kalotten,
  - und neu eine **Elektronen-Ansicht**: Elektronendichte und Ladungsverteilung als weiche Wolke bzw. Farbverlauf, der sich mitbewegt.

  Alle Ansichten zeigen dieselbe Bewegung, denn sie lesen aus demselben Zustand.
- **Viele Teilchen (optional je Simulation, nur als zuschaltbares Seitenfenster, siehe Abschnitt 0).** Eine zweite Ansicht „Im Reagenzglas“ zeigt viele Moleküle, die zufällig stoßen. Nur passende Stöße mit genug Energie reagieren, und diese werden kurz hervorgehoben. Mit einem Klick auf einen Stoß zoomt die Kamera in den Mechanismus dieses Stoßes.

Qualitätsmaßstab: Am Beamer (1280 × 720) muss es ohne Erklärung verständlich sein, auf dem Handy (390 px) noch gut lesbar. Die Bewegung muss flüssig laufen (60 fps auf einem normalen Schullaptop) und darf nie ruckeln oder springen.

## 2. Architektur: der Kern

Neuer Ordner `src/sim-core/chem/reaction/` (Export über `src/sim-core/chem/index.ts`). Simulationen beschreiben eine Reaktion nur noch als **Daten**, und der Kern macht den Rest.

1. **Reaktionsbeschreibung (Daten, keine Zeichnung):**
   - Atome mit stabiler ID, Element, Ladung und freien Elektronenpaaren.
   - Ein Ablauf aus **Schlüsselbildern** je Teilschritt: Positionen (2D, optional z für Kugel-Stab und Tiefe), Bindungen mit Ordnung (0 … 3, auch Bruchteile im Übergangszustand), Ladungen und δ.
   - Elektronenpfeile von einem Paar oder einer Bindung zu einem Atom oder einer Bindung, als Paar oder einzelnes Elektron.
   - Untertitel, Energiewert und Kamera-Hinweis (Fokus-Atome).

   Typen in `types.ts`, Prüffunktion `validateReaction()`: Atome bleiben erhalten, Ladung bleibt erhalten, die Elektronenbilanz jedes Pfeils passt zur Änderung der Bindungen und Paare, keine fehlenden IDs.
2. **Zeitmodell:** `ReactionTimeline` mit `t` (Sekunden) → interpolierter Zustand.
   - Bewegung mit Easing und auf Bögen statt geraden Linien. Kein Atom läuft durch ein anderes; es gibt eine einfache Abstoßung oder Ausweichbahn.
   - Bindungsordnung, Ladungen, Farben und Elektronen-Positionen werden stetig interpoliert.
   - Rein rechnend und testbar (Vitest), ohne Canvas.
3. **Darstellung:** je Ansicht ein Renderer (`lewis`, `skeletal`, `ballstick`, `spacefill`, `density`). Sie zeichnen den interpolierten Zustand und nutzen `molecule-draw.ts`, `mechanism.ts` und `mech-anim.ts` weiter oder ersetzen sie sauber. Effekte wie Leuchten, Aufblitzen, Bewegungsschlieren und Partikel bei Bindungsbruch sind dezent und schulgerecht, nur über `ctx.theme` gefärbt und im Dunkelmodus gut sichtbar. Wiederkehrende Formen kommen in einen Zwischenspeicher (`sprite-cache.ts`).
4. **Kamera:** weiche Fokusfahrt aus den Kamera-Hinweisen, Begrenzung auf die Bühne, „Kamera fest“ als Option.
5. **Steuerung:** eine wiederverwendbare Leiste mit Abspielen/Pause, Zeitleiste mit Teilschritt-Marken zum Ziehen, Zeitlupe, Schritt vor/zurück und Schleife. Dazu Tastatur (Leertaste, ←/→) und gute Bedienung mit dem Finger.
   - **Zustand im geteilten Link:** Teilschritt und Ansicht. Die Zeit selbst steht nicht im Link: Ein geteilter Link zeigt immer das ruhende Bild des Teilschritts.
   - Bei `prefers-reduced-motion` oder pausierter Bewegung gibt es keine Fahrten, nur sanftes Überblenden.
6. **Energieprofil:** gekoppelt an dieselbe Zeit, mit anklickbaren Punkten.
7. **Viele-Teilchen-Bühne (Phase 3):** ein eigenes Modul, das eine Reaktionsbeschreibung für den „Zoom in den Stoß“ benutzt.

Dokumentation im Kopf jeder Datei (Deutsch) und eine kurze Anleitung `docs/REAKTIONSKERN.md`: wie man eine neue Reaktion beschreibt, mit einem vollständigen Beispiel (SN2).

## 3. Welche Simulationen umgestellt werden

**Phase 1 – Kern und Pilot (zuerst, eigener PR):** Kern und `nukleophile-substitution` (SN2 mit Walden-Umkehr und SN1 mit Carbokation). Danach **wartet Codex auf die Abnahme durch die Leitung**, bevor Phase 2 beginnt.

**Phase 2 – alle Mechanismen (je 1–2 Simulationen pro PR):**

- `elektrophile-addition`
- `radikalische-substitution` (Kettenstart, Kettenfortpflanzung, Abbruch; Radikale mit Einzelelektron)
- `eliminierung`
- `aromatische-substitution` (σ-Komplex, Rearomatisierung)
- `benzol-mesomerie` (Elektronen kreisen im Ring)
- `veresterung` (säurekatalysiert, alle Protonierungsschritte)
- `polymerisation` (radikalisch: Start, Wachstum mit vielen Monomeren hintereinander, Abbruch)
- `polykondensation` (Abspaltung von H₂O sichtbar, Kette wächst)
- `kunststoffe` (Ansicht „Struktur“: Bildung der Kette)
- `oxidation-alkohole`: Ein Helfer baut gerade eine eigene Animation des Oxidationsschritts (Zweig `oxidation/animation`). Sie wird in Phase 2 auf den Kern umgestellt.

**Phase 3 – weitere Reaktionen mit Teilchen-Vorgängen** (vorher kurz mit der Leitung abstimmen):

- `proteine` (Peptidbindung)
- `fette` (Verseifung, Härtung)
- `kohlenhydrate` (Ringschluss, Mutarotation)
- `katalyse` (Enzym und Oberfläche)
- `redox-elektronen`
- `chemische-reaktion` (Teilchen-Ansicht)
- `ionenbindung` (Elektronenübergang)
- `elektronenpaarbindung`

Bestehende Ansichten, Parameter-Schlüssel, Beispiele, Aufgaben und Lernmaterial-Links bleiben gültig. Geteilte Links von heute müssen weiter funktionieren, also gibt es keine umbenannten Parameter. Neue Parameter-Schlüssel sind kurz und beginnen nie mit `_`.

## 4. Fachliche Richtigkeit (wichtig)

- Jeder Pfeil folgt der Konvention: Er startet an einem Elektronenpaar oder an einer Bindung und zeigt auf ein Atom oder eine Bindung. Ein Elektronenpaar hat eine volle Spitze, ein einzelnes Elektron eine halbe.
- Elektronenzahl, Ladung und Atome bleiben in jedem Schlüsselbild erhalten. Das prüft `validateReaction()` in Tests für **jede** beschriebene Reaktion.
- Geometrie wie im Lehrbuch:
  - Tetraeder bei sp³, eben bei sp², linear bei sp.
  - Rückseitenangriff bei SN2.
  - Planares Carbokation bei SN1.
  - anti-Eliminierung bei E2.
- Unsicheres (z. B. genaue Energiewerte) wird als „schematisch“ beschriftet.
- Texte immer zweisprachig mit `L('de','en')`. Deutsche Zahlen mit Komma über `ctx.fmt`, Minus als „−“.

## 5. Technische Regeln (Kurzfassung, verbindlich)

- Simulationen importieren nur aus `src/sim-core`, `src/sim-core/chem` und ihrem eigenen Ordner. Es gibt kein Netzwerk, keinen Speicher, kein `eval`, kein `innerHTML` und keine externen Ressourcen. Es gibt keine Regex-Lookbehinds.
- Farben nur über `ctx.theme`. Rundecken mit `roundRect` aus sim-core. Bilder sind optional, mit gezeichneter Ersatzgrafik.
- Animationen laufen nur, wenn sie sichtbar sind, und hören auf die gemeinsame Pause (Knopf in der Kopfleiste).
- Abgeleitete Werte nur bei `source === 'input'` per `ctx.set()` umrechnen.
- Neue Rechenlogik bekommt Tests in `tests/`. Konsistenztests werden nicht abgeschwächt.

## 6. Prüfen vor jedem PR

1. Ausführen: `NODE_OPTIONS=--max-old-space-size=6144 npm run verify`. Erwartet werden 0 Fehler und alle Tests grün.
2. Bildfolge der Animation aufnehmen: Build ausliefern, Playwright, ein Bild alle 0,25 s. Breiten 1280 × 720 und 390 px, hell und dunkel. Daraus ein kurzes Kontaktblatt in den PR, außerdem ein GIF oder Video pro Reaktion, falls möglich.
3. Selbst anschauen: Springt etwas? Läuft etwas durch ein anderes Atom? Ist ein Text abgeschnitten? Ist im Dunkelmodus etwas schlecht lesbar? Bleibt die Bildrate über 50 fps? Für die Bildrate `performance.now()` in Playwright messen und das Ergebnis in den PR schreiben.
4. Der letzte Commit eines PRs mit geänderten Bildern trägt „[bilder erneuern]“ in der Nachricht.

## 7. Ablauf

- Zweige: `reaktion/kern` (Phase 1), danach `reaktion/<simulation>`. PRs gehen nach `main`. **Nicht selbst mergen**, die Leitung prüft und mergt.
- Konflikte löst du, indem du `main` in den Zweig mergst. Kein Rebase, kein Force-Push.
- Im PR-Text: was gebaut wurde, Kontaktblatt bzw. GIF, verify-Ergebnis, gemessene Bildrate, offene Punkte.
- Keine Modellnamen in Commits, Dateien oder PRs.
