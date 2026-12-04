# Mängelliste (Durchsicht der Seite durch die Projektleitung, 20.10.2026)

Diktiert von der Projektleitung beim Durchgehen der Seite, festgehalten von der Vertretung. **Stand 21.10.: alle Punkte erledigt.**

## Startseite

### 1. ✅ Vorschaubilder: schwarze Platzhalter statt richtiger Bilder (nur Mathematik)
Die meisten Karten haben ein richtiges Vorschaubild. Bei diesen Mathe-Simulationen erscheint stattdessen eine schwarze Fläche. Das wirkt zufällig und unschön:

- Sinus, Kosinus, Tangens im rechtwinkligen Dreieck (`sin-cos-tan-dreieck`)
- Sinussatz und Kosinussatz (`sinussatz-kosinussatz`)
- Polstellen und Asymptoten gebrochen-rationaler Funktionen (`polstellen-asymptoten`)
- Umkehrfunktionen: Spiegeln an y = x (`umkehrfunktion`)
- Normalverteilung (`normalverteilung`)
- Newton-Verfahren (`newton-verfahren`)
- Ableitungsfunktion grafisch (`ableitungsfunktion`)
- Monotonie, Extrem- und Wendestellen (`kurvendiskussion`)
- Funktionenscharen (`funktionenscharen`)
- Vom Graphen zur Stammfunktion (`stammfunktion-grafisch`)
- Integralfunktion und Hauptsatz (`hauptsatz`)
- Integral als Gesamtänderung: von der Geschwindigkeit zum Weg (`aenderungsrate`)
- Extremwertprobleme (`extremwertprobleme`)
- Taylor-Polynome (`taylor-polynome`)
- Fourier-Reihen (`fourier-reihen`)
- Matrizen als lineare Abbildungen (`matrix-abbildungen`)

**Vermutete Ursache (noch zu prüfen):** Im Lehrplan steht für diese Simulationen `thumb: 'generic'`, oder sie haben keine eigene `thumb.svg`.
**Ziel:** Jede dieser Simulationen bekommt ein eigenes, zum Thema passendes Vorschaubild im Stil der übrigen Karten.

**Befund 20.10. (Auftrag `AUFTRAG-VORSCHAUBILDER.md`):** Die vermutete Ursache traf nicht zu. Alle 16 haben eine eigene `thumb.svg`, aber ihre Darstellungsattribute (`fill="none"`, `stroke="currentColor"` …) stehen am Wurzel-`<svg>`. `SimThumb.astro` hat dieses Starttag beim Einbetten komplett entfernt; ohne `fill="none"` füllt der Browser alle Pfade schwarz. Behoben in `src/lib/thumb.ts` (`extractThumb`): Die Attribute der Wurzel werden in ein `<g>` übernommen, Dateiattribute wie `viewBox` und `xmlns` entfallen. Neuer Test `tests/thumbs.test.ts` (Format, nur `currentColor`, keine ungefüllten Formen, Einbettung über `extractThumb`). Sichtprüfung aller 129 Karten auf Startseite, Fachseiten und Katalog (1360 px hell/dunkel, 390 px): keine schwarze Karte mehr. Neu gezeichnet: `stammfunktion-grafisch` und `matrix-abbildungen`. Simulationen mit `thumb: 'generic'` ohne eigene `thumb.svg`: keine.

### 2. ✅ Nach dem Klick auf eine Karte landet man am Ende der Seite
Klickt man auf die allermeisten Karten, öffnet sich die Simulationsseite unten statt oben. Man muss erst nach oben zur Simulation scrollen. Das ist sehr nervig.

**Vermutete Ursache (noch zu prüfen):** Die Scrollposition der Startseite wird übernommen, oder der Fokus bzw. ein Sprungziel auf der Simulationsseite zieht nach unten. Mögliche Auslöser sind zum Beispiel ein `autofocus`, `scrollIntoView` oder `focus()` beim Laden, oder die Wiederherstellung des Zustands.
**Ziel:** Jede Simulationsseite öffnet oben, mit der Simulation sofort im Blick.

**Befund 20.10. (Projektleitung, Physik-Sitzung):** Im echten Build nicht nachvollziehbar. 16 Karten auf 1360 px und 390 px getestet, jede Seite öffnet oben (scrollY = 0). Ursache ist die Testvorschau: Sie läuft als Artifact in einem Rahmen, und der Rahmen behält beim Seitenwechsel seine Scrollposition. Auf der echten Seite (GitHub Pages) tritt das nicht auf.

## Simulationsseiten

### 3. ✅ Beschreibungstext unter der Überschrift ist oft schwer verständlich
Der kurze Text direkt unter der Überschrift einer Simulation ist oft nicht verständlich genug.

**Vermutete Quelle (noch zu prüfen):** das Feld `summary` im Lehrplan (`src/curriculum/*.ts`), das vermutlich auch auf den Karten erscheint.
**Ziel:** Bei allen Simulationen einfacher formulieren: kurze Sätze, Alltagssprache, Fachbegriffe nur, wo nötig, und für die jeweilige Klassenstufe verständlich. DE und EN gleichermaßen.

### 4. ✅ Satz „Nur als Anregung gedacht – Sie kennen Ihre Klasse am besten.“ überall streichen
Der Satz soll überall raus.

**Fundstellen (geprüft):**
- Im Lernmaterial der Simulationen (`src/content/simulations/`) steht er 126-mal als „*Nur als Anregung gedacht – Sie kennen Ihre Klasse am besten.*“ und 3-mal als „*Nur Vorschläge – Sie kennen Ihre Klasse am besten.*“.
- Auf Englisch steht er 129-mal als „*Just suggestions – you know your class best.*“.
- Einmal steht er als Halbsatz in einer Aufzählung („… – als Anregung gedacht, denn Sie kennen Ihre Klasse am besten.“). Dort nur den Halbsatz kürzen.

**Ziel:** Alle Vorkommen in DE und EN entfernen. Außerdem in `docs/NEUE-SIMULATION.md` bzw. der Vorlage nachsehen, damit neue Simulationen den Satz nicht wieder mitbringen.

### 7. ✅ Fortschrittsanzeigen „x von y Simulationen verfügbar“ entfernen
Jetzt sind alle Simulationen fertig. Die Zähler sind daher überflüssig, zum Beispiel „36 / 36 Simulationen“, „93 / 93 Simulationen“ oder auf der Startseite „129 von 129 …“, ebenso die Übersicht unten auf der Startseite, welche Themen wie viele verfügbare Simulationen haben.

**Fundstellen (zum Teil geprüft):** `src/i18n/ui.ts` mit den Schlüsseln `home.progress` („{ready} von {total} geplanten Simulationen verfügbar“), `subject.progress` („{ready} von {total} Simulationen verfügbar“) und `home.featured` („Schon verfügbar“). Außerdem der Text der Gesamtübersicht, der von „verfügbaren und geplanten Simulationen“ spricht. Die zugehörigen Stellen in den Seiten bzw. Views (Startseite, Fachseite, Bereichskarten) sind noch zu suchen.

**Ziel:**
- Zähler und Fortschrittsbalken auf der Startseite und den Fachseiten entfernen.
- Die Übersicht „was ist verfügbar“ unten auf der Startseite entfernen.
- Texte von „verfügbar/geplant“ auf eine neutrale Form umstellen.
- Den Status `planned` im Code lassen, damit spätere Fächer wie Chemie wieder geplant werden können. Angezeigt werden soll er aber nur noch, wenn es tatsächlich Geplantes gibt.

## Kopfleiste

### 8. ✅ Dunkelmodus geht beim Seitenwechsel verloren bzw. blitzt weiß
Wählt man den Dunkelmodus und klickt danach oben in der Leiste etwas an, ist die Seite weiß bzw. wieder im hellen Modus.

**Vermutete Ursache (noch zu prüfen):** Die Theme-Wahl wird nicht gespeichert oder erst nach dem ersten Zeichnen angewendet. Dann gibt es weißes Aufblitzen (FOUC) oder einen Rücksprung auf hell.
**Ziel:** Die gewählte Darstellung bleibt über alle Seitenwechsel erhalten. Sie wird schon im `<head>` vor dem ersten Zeichnen gesetzt (kleines Inline-Skript, Speicherung in `localStorage`), damit nichts weiß aufblitzt.

**Befund 20.10.:** Im echten Build nicht nachvollziehbar. Der Dunkelmodus bleibt nach Kartenklick und nach Klick in der Kopfleiste erhalten; das Farbschema wird schon im `<head>` gesetzt. In der Artifact-Vorschau ist `localStorage` vermutlich gesperrt, deshalb springt es dort zurück.

### 9. ✅ Englische Fassung funktioniert nicht
Die Umschaltung auf Englisch bzw. die englischen Seiten funktionieren nicht.

**Beobachtung (Projektleitung):** Beim Umschalten auf Englisch erscheint eine Fehlerseite.
**Erster Befund im Code:** Der Sprachschalter in `src/components/Header.astro` nutzt `alternates()` aus `src/lib/routes.ts`. Das berücksichtigt die übersetzten Slugs, zum Beispiel `mathematik` → `mathematics` und `analysis` → `calculus`. Der Code selbst ist also vermutlich richtig.

**Prüfen:**
- Wie ist die angesehene Fassung entstanden? Eine Vorschau oder ein Artifact enthält wegen der Dateigrenze unter Umständen nur die deutschen Seiten, dann fehlen die englischen schlicht.
- Stimmt der `base`-Pfad?
- Gibt es einzelne Seiten, deren englische Adresse nicht gebaut wird?

Dazu den Sprachwechsel auf Startseite, Fachseite, Bereichsseite, Simulationsseite und Infoseite im fertigen Build durchklicken.
**Ziel:** Der Sprachwechsel führt auf jeder Seite zur entsprechenden englischen Seite, und alle englischen Seiten laden.

**Befund 20.10.:** Die Vorschau enthielt wegen der Dateigrenze nur die deutschen Seiten. Im echten Build führt der Sprachwechsel auf Start-, Fach-, Bereichs-, Simulations-, Katalog- und Infoseite zur englischen Seite (alle HTTP 200).

## Lehrpläne und Sortierung

### 5. ✅ Lehrplan Bayern für Physik fehlt (erledigt 21.10.: `src/curriculum/lehrplaene/bayern-gymnasium-physik.ts`)
Vorhanden sind (`src/curriculum/lehrplaene/`): Bayern Gymnasium Mathematik, Hessen Gymnasium Mathematik und Hessen Gymnasium Physik. **Es fehlt Bayern Gymnasium Physik.**

**Ziel:** `bayern-gymnasium-physik.ts` im selben Aufbau anlegen (Jahrgangsstufe → Lernbereich → Simulations-IDs, Kurzbeschreibungen in eigenen Worten). Unsichere Zuordnungen als Entwurf kennzeichnen.

### 6. ✅ (in `main`; seit 21.10. Bundesland nur noch im Zahnrad) Einstellungen mit Bundesland-Auswahl (neue Funktion)
Oben auf der Seite soll es ein Einstellungs-Element geben, zum Beispiel ein Zahnrad. Dort stellt man sein Bundesland ein.

- **Bundesland gewählt:** Die Simulationen werden nach den Jahrgangsstufen dieses Landes sortiert und gruppiert.
- **Kein Bundesland gewählt (Standard):** Es wird ungefähr sortiert, zum Beispiel nach Klassenstufe und KMK-Bildungsstandards, wie bisher.

**Zu klären bzw. zu beachten:**
- **Speicherung:** Die Auswahl wird nur lokal im Browser gespeichert (`localStorage`), nichts geht an einen Server. Das ist wichtig für den Datenschutz an Schulen.
- **Länder ohne Lehrplan:** Was passiert bei einem Land ohne hinterlegten Lehrplan? Vorschlag: In der Auswahl nur Länder mit Lehrplan anbieten, oder Hinweis und Rückfall auf die allgemeine Sortierung.
- **Fächer ohne Lehrplan:** Gilt die Auswahl für alle Fächer? Wenn für ein Fach (etwa Chemie) kein Landeslehrplan vorliegt, gilt dort die allgemeine Sortierung.
- **Wo wirkt die Sortierung:** auf der Startseite, den Fachseiten und den Bereichsseiten.
- **Statische Seite:** Die Sortierung läuft im Browser per Skript. Ohne Skript bleibt die allgemeine Sortierung stehen.

## Bilder

### 10. ✅ Vollständige Bilderliste mit sehr genauen Prompts
Die Projektleitung erzeugt die Bilder selbst mit einem Bildgenerator. Dafür braucht sie **eine einzige, vollständige Liste** aller noch fehlenden Bilder.

**Was auf die Liste gehört:** alles, was in den Simulationen bisher nur gezeichnet wird, sich in der Größe bzw. Form nicht ständig ändert und als Foto bzw. Illustration deutlich hochwertiger aussähe. Beispiele: Gegenstände, Geräte, Figuren, Hintergründe, Oberflächen.

**Was nicht auf die Liste gehört:** Dinge, die von den Reglern abhängen, zum Beispiel Graphen, Pfeile, Längen oder Winkel. Die bleiben gezeichnet.

**Anforderungen an die Prompts:**
- **Sehr genau:** Motiv, Blickwinkel, Licht, Hintergrund (freigestellt bzw. transparent oder voll), Bildformat bzw. Seitenverhältnis, Auflösung, Stil passend zu den vorhandenen Bildern.
- **Keine Dubletten:** Jedes Bild steht genau einmal auf der Liste. Wird ein Bild in mehreren Simulationen gebraucht, steht es einmal da, mit allen Verwendungen.
- **Abgleich mit dem Bestand:** Vorhandene Bilder in `src/assets/sims/`, `docs/BILDER.md` und `docs/bilder-eingang/` sind geprüft, nichts wird doppelt angefordert.
- **Benennung:** Für jedes Bild stehen Dateiname und Ablageort fest, damit der Einbau ohne Rückfragen geht.

**Ziel:** eine Datei (Vorschlag: oberer Abschnitt von `docs/BILDER-WUNSCHLISTE.md`), nach Priorität sortiert.

---

# Feinschliff-Durchsicht vor dem Versand (04.12.2026)

Nächtliche Durchsicht nach `AUFTRAG-FEINSCHLIFF.md`:
- Einstiegsseiten DE/EN
- alle 164 Simulationen, alle Ansichten
- Breiten 1360/1024/700/390, hell und dunkel
- Automatische Prüfung auf Canvas-Texte über dem Rand bzw. übereinander, danach Sichtprüfung

Kleine Fehler sind in den PRs #404–#407 behoben. Hier stehen die Punkte, die länger als etwa eine Stunde dauern oder eine Entscheidung brauchen.

### 11. ✅ Dezimalpunkt in Eingabefeldern auf deutschen Seiten (erledigt 04.12.: `inputFormat` im Kern, Komma im Feld, Punkt im Link)

**Wo:**
- Messunsicherheit, Ansichten mit Messreihe (z. B. „Messreihe auswerten“), alle Breiten: Feld „Messwerte in cm“, Vorgabe `9.8; 10.1; 9.9; 10.2; 10.0`
- Innenwinkelsumme, Ansicht „Vieleck“, alle Breiten: Feld „Ecken (in Kästchen)“, Vorgabe `2.5,2;10,1;14,5;…`

**Was:** Auf deutschen Seiten stehen Dezimalpunkte. In der Innenwinkelsumme ist das Komma zugleich das Trennzeichen zwischen x und y; der Platzhalter „z. B. 2,1;14,1;8,9“ meint also Koordinaten, nicht Dezimalzahlen. Beides ist so gewollt und dokumentiert (Hilfetext „Dezimalpunkt“ bzw. „Komma und Punkt erlaubt“). Die Werte stehen aber in geteilten Links und müssen sprachunabhängig bleiben.

![Eingabefelder](https://github.com/gori-creator/Simulations/blob/bilder/pr-screenshots/ml-dezimalpunkt-felder.jpg?raw=true)

**Vorschlag:** Anzeige und Speicherung trennen. Im Link bleibt der Punkt, das Feld zeigt auf Deutsch Dezimalkommas. Bei der Innenwinkelsumme sind dann andere Trennzeichen nötig, z. B. „2,5 | 2; 10 | 1“, wie bei Punkten sonst auf der Seite. Braucht eine kleine Erweiterung im Kern (Textparameter mit Anzeige-Umwandlung) und Tests für alte Links. **Entscheidung der Projektleitung nötig:** Umbauen, oder als bewusste Ausnahme stehen lassen?

### 12. ✅ 3D-Ansichten: Achsenzahlen unter Punkt- und Vektorbeschriftungen (erledigt 04.12.: Ausweichlogik in `View3D`, alle 16 3D-Simulationen geprüft)

**Wo:** Skalarprodukt/Vektorprodukt, Vektoren addieren, Räumliches Koordinatensystem, Lagebeziehungen/Abstände, Kugeln/Geraden/Ebenen. Vor allem bei 390 px, je nach Drehung auch bei 1360 px.

**Was:**
- Achsenzahlen (z. B. „−3“, „−4“) liegen unter Beschriftungen wie „A = 4,58“, „a × b“, „M(1,5 | 1,5 | 1,5)“.
- Punktnamen überdecken sich gegenseitig, z. B. „B(1 | −1 | 3)“ und „C(0 | 0 | 3)“, oder „Δx₃ = −2“ und „|PQ| = 3“.
- Achsennamen x₁/x₂ ragen in manchen Stellungen über den Rand der Zeichnung.

Alles bleibt lesbar, sobald man dreht, wirkt aber unruhig.

![3D-Beschriftungen](https://github.com/gori-creator/Simulations/blob/bilder/pr-screenshots/ml-3d-beschriftungen.jpg?raw=true)

**Vorschlag:** In `View3D` (`src/sim-core/view3d.ts`) eine gemeinsame Beschriftungs-Ausweichlogik, ähnlich `placed`/`labelAt` in den Planetenbahnen:
- Achsenzahlen verbergen, die unter einer Beschriftung liegen
- Beschriftungen gegeneinander verschieben
- Achsennamen in die Zeichenfläche klemmen

Betrifft den Kern, daher mit Bildtests aller 3D-Simulationen prüfen.

### 13. ✅ Kleinere Beschriftungs-Engstellen in 2D-Diagrammen (erledigt 04.12.: Plot-Kern `placeLabel`/`isLabelFree`/`text({ avoid })`; Hauptsatz, Gleichungen grafisch, Newton (Lupe meidet y-Achse), komplexe Zahlen, Linienspektren, Elektronenbeugung, HR-Diagramm, Umkehrfunktion, Normalverteilung angepasst)

**Wo:**
- Integralfunktion/Hauptsatz (Graph, 390 px): „TP“ und „HP“ nahe an „−1“ bzw. „I₋₁(2) = −1,5“
- Gleichungen grafisch lösen (quadratisch/Betrag): Achsenzahl „−2“ unter „x₁ = −1,5“
- Newton-Verfahren: Lupe überdeckt y-Achse und Funktionsnamen
- Komplexe Zahlen (Polarform): „φ = …“ dicht an „e^(iφ)“
- Linienspektren, Elektronenbeugung: dichte Beschriftungen
- HR-Diagramm: „0,1 R☉“ an „Proxima Centauri“
- Umkehrfunktion (Ableitung): „m′ = ⅓ ≈ 0,33“ auf „0,51“
- Normalverteilung (Stichprobe, vor dem ersten Ziehen): Hinweis liegt auf dem Gipfel der Kurve

![2D-Beschriftungen](https://github.com/gori-creator/Simulations/blob/bilder/pr-screenshots/ml-2d-beschriftungen.jpg?raw=true)

**Vorschlag:** Je Simulation 10–20 Minuten: Achsenzahlen unter Beschriftungen ausblenden (`Plot` könnte dafür einen „belegte Flächen“-Mechanismus bekommen) oder Beschriftungen versetzen. Zusammen dauert das länger als eine Stunde, daher hier gesammelt; keine davon macht eine Simulation unbrauchbar.
