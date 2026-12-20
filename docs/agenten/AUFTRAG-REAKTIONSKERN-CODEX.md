# Auftrag: Neuer Reaktions-Animationskern (Codex)

Stand 20.12.2026, von der Leitung (erste Fassung 19.12.2026, überarbeitet nach dem Umbau der Oxidation von Alkoholen). Wunsch des Projektinhabers: **Alle Reaktionsmechanismen sollen richtig gut animiert werden**, so dass man jeden Vorgang live mitverfolgen kann und sieht, *was wohin geht*. Dafür wird ein neuer, gemeinsamer Kern gebaut, und danach bekommen alle Mechanismus-Simulationen damit eine neue Darstellung. Der alte Stand (`src/sim-core/chem/draw/mech-anim.ts`: Elektronenpfeile wachsen, Elektronen fließen, Zeitleiste) ist nur der Anfang.

Diesmal baut Codex **Code** (sonst nur Bilder).

**Vorbild und Maßstab ist die fertige Oxidation von Alkoholen** (`src/simulations/chemie/oxidation-alkohole/`: `stage.ts` zeichnet, `track.ts` macht aus den Zeitfenstern Teilvorgänge, `model.ts` hält die Zeiten). Sie ist so umgesetzt, wie der Projektinhaber es haben will. Schau sie dir zuerst im Browser an und lies den Code. Der Kern soll genau diesen Stil für alle Mechanismen verallgemeinern.

Es gelten alle Regeln aus `CLAUDE.md`, `docs/ARCHITEKTUR.md`, `docs/BEWEGUNG.md` (Stil, verbindlich), `docs/agenten/QUALITAETSSICHERUNG.md` und `docs/agenten/QUALITAET-CHEMIE.md`. Lies sie vor dem Start.

## 0. Stil: ruhig und klar, kein Feuerwerk

Eine erste Fassung der Oxidation hatte Glühen, Funken, Schockwellen und Lichtspuren. Das fand der Projektinhaber „zusammengebastelt“ und „gevibecodet“. Gewünscht ist ein ruhiger, sauberer Stil wie in den Erklärvideos von 3Blue1Brown/Manim. Ablauf und Tempo gefielen, nur die Optik nicht. Die Regeln stehen in `docs/BEWEGUNG.md`, hier die Kurzfassung:

- **Bewegungssystem** `src/sim-core/motion.ts` (anime.js v4, gebündelt): Zeitleiste mit `createTrack`, abgelesen per `seek` aus unserer Uhr. Keine eigene Zeitsteuerung, keine eigenen Kurven.
- **Drei Kurven:** `move` (jeder Ortswechsel), `enter` (Einblenden, Zeichnen), `pop` (nur Zahlen und Schilder). Keine Federn, kein Nachschwingen bei Bewegungen.
- **Genau drei Effekte:**
  1. **Hervorheben** – Akzentring bzw. Akzentfarbe und flache Scheibe dahinter (`highlightDisc`).
  2. **Weg zeigen** – erst zeichnet sich ein dünner, gestrichelter, gebogener Pfad (`showPath`, bei Elektronen der Elektronenpfeil), dann gleitet das Teilchen genau darauf, dann blendet der Pfad aus (`FLIGHT`: draw – glide – settle).
  3. **Aufploppen** – neue Ladung, Oxidationszahl, δ oder Schild skaliert kurz (`popScale`) und blendet von alt nach neu über.
- **Bindungen:** Eine neue Bindung zeichnet sich als Strich von Atom zu Atom (`MolBond.grow`). Eine brechende Bindung wird dünner, blendet aus, beide Hälften ziehen sich zu ihren Atomen zurück.
- **Elektronen:** kleine, flache Punkte in Akzentfarbe (Paar = zwei Punkte), sie fahren den gezeichneten Elektronenpfeil entlang. Pfeile laufen so, dass sie nicht durch das Molekül schneiden (in der Oxidation: unter dem Molekül entlang).
- **Atome:** flach, mit Elementsymbol und feiner Kontur. Ruhebild und Animation sehen gleich aus. Am Anfang und Ende kein Sprung und kein Doppelbild: Der Übergang vom und ins Ruhebild läuft mit `move`.
- **Verboten:** Glow-Wolken, Funken, Partikel-Bursts, Schockwellen-Ringe, Lichtwellen entlang einer Bindung, Bewegungsschlieren, Zittern mit Zufallsrauschen, Kamerawackeln, Zeitlupen-„Treffer“-Effekte.

**Tempo: langsam, vor allem die Bewegungen.** Ein Atom, ein Elektronenpaar oder eine Abgangsgruppe wandert 3 bis 5 s, eine Bindung entsteht oder bricht in etwa 3 s. Die Teilvorgänge laufen nacheinander, die Wartezeiten dazwischen sind kurz. Ein Teilschritt eines Mechanismus dauert so etwa 15 bis 25 s (Oxidation: etwa 20 s für Alkohol → Aldehyd, die H-Atome 5 s im Flug). Wer es schneller will, stellt die Geschwindigkeit hoch. Der Standard ist ruhig.

Das Molekül steht groß in der Mitte der Bühne. Zusätzliche inhaltliche Ebenen (Lupe auf eine Oberfläche, „Im Reagenzglas“, Teilchen am Draht) sind Extras: **nur als zuschaltbares Seitenfenster** (Schalter, standardmäßig aus, so wie der Schalter `lupe` in der Oxidation) und ohne der Hauptanimation Platz wegzunehmen.

## 1. Ziel: Wie es sich anfühlen soll

Eine Lehrkraft drückt am Beamer auf „Abspielen“, und die Klasse sieht die Reaktion wie in einem guten Erklärfilm, nur interaktiv:

- **Atome bewegen sich wirklich.** Es gibt keine Bildwechsel zwischen den Schritten. Jedes Atom hat eine durchgehende Bahn vom Edukt zum Produkt. Das Nukleophil fährt auf seinem gezeigten Weg an, die Abgangsgruppe löst sich und gleitet weg, Moleküle drehen sich in die richtige Lage, und bei der Walden-Umkehr klappt der „Regenschirm“ ruhig um.
- **Elektronen sind sichtbar.** Freie Elektronenpaare und Bindungselektronen sind flache Punkte. Erst zeichnet sich der Elektronenpfeil, dann wandert das Paar darauf. Eine Bindung entsteht, indem die Linie vom ankommenden Paar aus wächst. Sie bricht, indem die Linie dünner wird und ausblendet, und das Paar geht dorthin, wohin der Pfeil zeigt.
- **Bindungen ändern sich fließend.** Bindungsordnung, Teilbindungen im Übergangszustand (gestrichelt), Doppelbindungen, die sich öffnen, und Mesomerie im Ring sind alles stetige Übergänge.
- **Ladungen ploppen auf.** δ+/δ− erscheinen (Aufploppen) und das angegriffene Atom wird hervorgehoben, bevor angegriffen wird. Formalladungen erscheinen und verschwinden mit Aufploppen bzw. Ausblenden. Ein Radikal hat einen einzelnen Punkt.
- **Die Kamera bleibt ruhig.** Standard: Das ganze Geschehen ist im Bild, das Molekül groß in der Mitte. Ein sanfter Zoom auf das Reaktionszentrum ist erlaubt, wenn es sonst zu klein wäre, nur mit `move` und langsam. „Kamera fest“ als Option.
- **Energie läuft mit.** Ein kleines Energieprofil neben oder unter der Bühne hat einen Punkt, der synchron mitläuft: Übergangszustand oben, Zwischenstufe in der Mulde. Ein Klick auf das Profil springt zu dieser Stelle.
- **Untertitel und Zeitleiste.** Jede Phase hat eine kurze Zeile in beiden Sprachen („Das Hydroxid-Ion greift das δ+-C-Atom von hinten an“). Untertitel wechseln wie in der Oxidation (alter Text gleitet aus, neuer ein, nie beide zugleich) und bleiben lange stehen. Die Zeitleiste zeigt Marken je Teilschritt und lässt sich ziehen (scrubben). Dazu gibt es Geschwindigkeit (0,5×, 1×, 1,5×, 2×; Standard 1× = ruhiges Tempo), Einzelschritt vor und zurück, Schleife und „Alles abspielen“.
- **Ansichten umschaltbar, auch während der Animation:**
  - Strukturformel (Lewis mit freien Elektronenpaaren),
  - Skelettformel (immer Zickzack; die Zickzack-Lage `zigzagAtoms` aus `oxidation-alkohole/model.ts` dafür in den Kern übernehmen; die Prüfung `skeletalIssues` aus `src/sim-core/chem/draw/skeletal-check.ts` muss für jedes Schlüsselbild leer sein),
  - Kugel-Stab,
  - Kalotten,
  - und neu eine **Elektronen-Ansicht**: Ladungsverteilung als ruhiger, flacher Farbverlauf (keine Glow-Wolke), der sich mitbewegt.

  Alle Ansichten zeigen dieselbe Bewegung, denn sie lesen aus demselben Zustand.
- **Viele Teilchen (optional je Simulation, nur als zuschaltbares Seitenfenster).** „Im Reagenzglas“ zeigt viele Moleküle, die zufällig stoßen. Nur passende Stöße mit genug Energie reagieren, und diese werden hervorgehoben (Effekt 1). Mit einem Klick auf einen Stoß springt die Hauptansicht in den Mechanismus.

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
3. **Darstellung:** je Ansicht ein Renderer (`lewis`, `skeletal`, `ballstick`, `spacefill`, `density`). Sie zeichnen den interpolierten Zustand und nutzen `molecule-draw.ts` (mit `MolBond.grow`), `mechanism.ts` und `drawGrowingArrow` aus `mech-anim.ts` (ohne Schein und Fluss) weiter oder ersetzen sie sauber. `drawGlow` und `drawElectronFlow` werden im neuen Kern nicht benutzt. Die Effekte kommen ausschließlich aus `src/sim-core/motion.ts` (Hervorheben, Weg zeigen, Aufploppen). Wenn dort etwas fehlt, wird `motion.ts` erweitert, nicht nebenher etwas Eigenes gebaut. Farben nur über `ctx.theme`, im Dunkelmodus gut sichtbar. Wiederkehrende Formen kommen in einen Zwischenspeicher (`sprite-cache.ts`).
   Die Zeitfenster jeder Reaktion werden wie in `oxidation-alkohole/track.ts` mit `motion.createTrack` und `motion.flightSegments` zu Teilvorgängen. Die Zeit liefert unsere Uhr; anime.js läuft nie von selbst.
4. **Kamera:** standardmäßig fest mit allem im Bild. Ein sanfter Fokus aus den Kamera-Hinweisen ist erlaubt (nur `move`, langsam, Begrenzung auf die Bühne), mit „Kamera fest“ als Option.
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
- `oxidation-alkohole`: hat schon eine fertige Animation im richtigen Stil (eigene Dateien `stage.ts`, `track.ts`). Sie wird am Ende von Phase 2 auf den Kern umgestellt. Danach muss sie **genauso aussehen und genauso lange dauern wie jetzt** (Kontaktbogen vorher und nachher in den PR).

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
3. Selbst anschauen: Springt etwas? Läuft etwas durch ein anderes Atom oder schneidet ein Pfeil durch das Molekül? Gibt es am Anfang oder Ende ein Doppelbild? Gibt es mehr als die drei erlaubten Effekte, oder wirkt etwas „dazugeklebt“? Ist ein Text abgeschnitten? Ist im Dunkelmodus etwas schlecht lesbar? Bleibt die Bildrate über 50 fps? Für die Bildrate `requestAnimationFrame`-Abstände in Playwright messen und das Ergebnis in den PR schreiben. Im Zweifel direkt neben die Oxidation von Alkoholen legen: Es soll aussehen wie aus einem Guss.
4. Der letzte Commit eines PRs mit geänderten Bildern trägt „[bilder erneuern]“ in der Nachricht.

## 7. Ablauf

- Zweige: `reaktion/kern` (Phase 1), danach `reaktion/<simulation>`. PRs gehen nach `main`. **Nicht selbst mergen**, die Leitung prüft und mergt.
- Konflikte löst du, indem du `main` in den Zweig mergst. Kein Rebase, kein Force-Push.
- Im PR-Text: was gebaut wurde, Kontaktblatt bzw. GIF, verify-Ergebnis, gemessene Bildrate, offene Punkte.
- Keine Modellnamen in Commits, Dateien oder PRs.
