# Wissensbasis und Schlussfolgern (wissensbasis) – Standard

Klassenstufen: 10–13 · Länder: BY (Inf13 4, erhöhtes Niveau), HE (Q4.2), MV (10.1), RP (LF7) · Niveau: Sek I (Klasse 10), LK

Lernziele:
- Fakten, Regeln und Anfragen unterscheiden und in Satzform und logischer Schreibweise lesen.
- Eine Anfrage mit Rückwärtsverkettung (Tiefensuche mit Rückverfolgung) von Hand verfolgen.
- Vorwärtsverkettung Runde für Runde ausführen und eine Schlussfolgerung begründen.
- Grenzen kennen: geschlossene Welt, Ausnahmen, Regelreihenfolge, falsche Regeln.

Fehlvorstellungen und wie die Simulation sie widerlegt:
- „Der Rechner weiß, was ein Tier ist.“ Alle Namen lassen sich durch sinnlose ersetzen, die Ergebnisse bleiben gleich.
- „Nein heißt falsch.“ Die Fledermaus fliegt, die Wissensbasis kann es nicht beweisen.
- „Die Reihenfolge der Regeln ist egal.“ Andere Reihenfolge der Lösungen, bei Linksrekursion Abbruch an der Tiefengrenze.
- „Eine Regel gilt auch rückwärts.“ anna ist Vorfahre von david, aber kein Elternteil.
- „Mehr Regeln machen es immer klüger.“ Eine falsche Regel macht den Frosch zum fliegenden Vogel.
- „Schlussfolgern ist Raten.“ Jede Aussage hat eine Begründungskette.

Verfahren: Forward Chaining (rundenweise: jede Regel prüft die Fakten vom Rundenbeginn; Regeln mit „nicht beweisbar“ erst, wenn die anderen fertig sind) und Backward Chaining (SLD wie in Prolog: Fakten vor Regeln, Regeln von oben nach unten, Teilziele von links nach rechts, Tiefengrenze). Gezählt wird: „geprüfte Regeln“ (vorwärts: jede Regel in jeder Runde; rückwärts: jede Regel, deren Kopf zum Ziel passt und die versucht wird).

Ansichten (mode): Fakten und Regeln · Anfrage mit Suchbaum · Vorwärtsverkettung (Tierbestimmung) · Vorwärts oder rückwärts · Grenzen (geschlossene Welt, Ausnahme, Endlosschleife, falsche Regel, regelbasiert gegen gelernt) · Üben.

Interaktion: Fakten und Merkmale antippen (auch Tastatur), abgeleitete Aussagen antippen (Begründung), Schritt-Knöpfe und Abspielen.

Beispiele: siehe `presets.ts`.

Aufgaben: Grundniveau: Schreibweise lesen, ableitbar ja/nein, Lösungen zählen, passende Lösung, Tier bestimmen, erste Regel. Erhöht: neue Fakten nach Runde 2, erste Lösung der Tiefensuche, geprüfte Regeln, Bedeutung von „nein“, fehlenden Fakt finden, Ausnahmen.

Prüfwerte (von Hand): Stammbaum mit 6 Fakten: 4 grosselternteil, 4 geschwister, 11 vorfahre. vorfahre(anna, X) in Suchreihenfolge: ben, clara, david, emma, greta, felix. Rückwärts vorfahre(anna, greta): 7 geprüfte Regeln, vorwärts 12. Pinguin, Ziel pinguin: rückwärts 2, vorwärts 24; alles ableiten: 49. Hund, „welches Tier“: rückwärts 10, vorwärts 24.

Kern-Bausteine: Surface, TapTarget, drawCard, roundRect (eigene Rechenlogik im Ordner).

Modellgrenzen: Nur positive Fakten; „nicht“ bedeutet „nicht beweisbar“. Keine Listen, keine Arithmetik. Die Tierregeln unterscheiden nur die Tiere dieser Wissensbasis (ein Fuchs bellt auch).

Datenschutz und Daten: erfundene Familie, nur Vornamen auf Namensschildern; alles im Browser.

Bilder: Fotos aus anderen Simulationen (Karteikasten, Lupe, Puzzle, Bücherregal, Laptop, Pinguin, Papagei, Frosch, Delfin, Hund, Fledermaus); neu: Arztkoffer und weitere, Runde 133. Stammbaum, Suchbaum, Regeln sind gezeichnet.
