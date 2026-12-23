# Sprachmodell: das nächste Wort (sprachmodell) – Standard

Klassenstufen: 8–13 · Länder: NW EF3, EF4, Q4, Q5; RP LT4, AL.2; SL 10.3.1 (aus `docs/INFORMATIK-PLAN.md` Nr. 71) · Niveau: Sek I (Klasse 8–10) und Sek II

## Lernziele

1. In einem Textkörper zählen, welche Wörter auf ein Wort (oder auf zwei, drei Wörter) folgen, und daraus Wahrscheinlichkeiten berechnen.
2. Text Wort für Wort erzeugen und die Auswahlstrategien (wahrscheinlichstes Wort, gewichteter Zufall, Temperatur, beste k) vergleichen.
3. Die Wirkung eines längeren Kontexts beurteilen (flüssiger, aber bei wenig Text Abschreiben) und den Rückfall auf kürzeren Kontext erklären.
4. Erklären, warum ein flüssiger Satz falsch sein kann und warum einseitige Texte einseitige Sätze erzeugen.
5. Kleine Zählmodelle vorsichtig von großen Sprachmodellen abgrenzen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Das Modell weiß, was wahr ist.“ | Aus nur wahren Tiersätzen entstehen falsche Sätze; der Anteil wird gezählt. |
| „Es schlägt Antworten in einer Datenbank nach.“ | Es gibt nur eine Zähltabelle; viele erzeugte Sätze stehen nirgends im Text. |
| „Es versteht den Satz wie ein Mensch.“ | Die Ansicht zeigt, was benutzt wird: nur die letzten ein bis drei Wörter und Zahlen. |
| „Gleiche Frage, immer gleiche Antwort.“ | Gewichteter Zufall erzeugt mit anderem Startwert andere Sätze. |
| „Klingt sicher, also stimmt es.“ | Ein falscher Satz hat oft dieselbe Wahrscheinlichkeit wie ein wahrer. |
| „Mehr Text macht es fehlerfrei.“ | Mehr wahre Sätze senken den Anteil falscher Sätze nicht. |

## Modell

n-Gramm-Modell mit Kontext von 1 bis 3 Wörtern (Markov-Kette). Satzanfang und Satzende sind eigene Zeichen. Keine Glättung: nie gesehene Fortsetzungen haben Wahrscheinlichkeit 0; unbekannter Kontext fällt auf kürzeren Kontext zurück. Reihenfolge der Folgewörter: erst nach Anzahl, bei Gleichstand nach erstem Vorkommen im Text. Groß- und Kleinschreibung zählt. Höchstlänge 18 Wörter. Gezählt werden: Folgewörter je Kontext.

```
def next_words(text, context):
    count = {}
    for sentence in text:
        for i in range(len(sentence) - 1):
            if sentence[i] == context:
                word = sentence[i + 1]
                count[word] = count.get(word, 0) + 1
    return count
```

Temperatur: p'_i = p_i^(1/T) / Σ p_j^(1/T).

## Ansichten (`mode`)

- `zaehlen` – Textkörper, Fundstellen eines Kontexts, Tabelle mit Häufigkeit und Wahrscheinlichkeit.
- `erzeugen` – Satz Wort für Wort, Glücksrad mit der Zufallszahl, Startwert.
- `strategie` – Verteilung vorher und nachher, mehrere erzeugte Sätze im Vergleich.
- `gedaechtnis` – Kontext 1 bis 3, Rückfall bei unbekanntem Anfang, Anteil abgeschriebener Sätze.
- `grenzen` – wahre Sätze, falsche Sätze; einseitiger Text; Vergleich mit großen Modellen.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Interaktion

Auswahlfelder, Regler, Schrittknöpfe, Antippen von Zeilen und Antworten (auch per Tastatur), freier Satzanfang als Text.

## Beispiele

Siehe `presets.ts`: Zählen Wetter, Rezept, Märchen; Erzeugen; Kreislauf; Temperatur niedrig und hoch; beste 2; Gedächtnis 1 und 3; unbekannter Anfang; Tierwelt; Tierwelt mit 3 Wörtern; mehr Sätze; einseitig und gemischt; Vergleich mit großen Modellen; Üben.

## Aufgaben

Grundniveau: zählen; häufigstes Folgewort; Prozent; wahrscheinlichste Fortsetzung; Aussagen über das Modell; welcher Satz kann entstehen. Erhöht: Temperatur; beste k; Rückfall; Folgewörter bei längerem Kontext; Zufallszahl; Wahrscheinlichkeit eines Satzes.

## Prüfwerte (von Hand gerechnet)

- Wetterbericht, nach „Am“ (8 Sätze): Morgen 3, Mittag 2, Abend 2, Nachmittag 1, also „Morgen“ 3 : 8 = 37,5 %. Der Test prüft alle Zählungen zusätzlich gegen eine zweite Umsetzung.
- Anzahlen 3 und 1, T = 0,5: 9 : 1, also 90 %. T = 2: √3 : 1, also 63,4 %.
- Anzahlen 9 und 1, T = 2: 3 : 1, also 75 %.

## Verwendete Kern-Bausteine

`src/sim-core` (Surface, TapTarget, seededRandom, Zeichnen), `src/sim-core/info` (`fill`, `monoFont`). Kein neuer Kern-Code.

## Modellgrenzen

Wörter statt Token, Tabelle statt neuronalem Netz, sehr kleiner Text, keine Satzzeichen außer dem Satzende. „Wahr“ heißt in der Tierwelt: Der genannte Lebensraum stimmt (vereinfachte Tierkunde). Aussagen über große Modelle sind nur beschreibend (Entwurf).

## Datenschutz und Daten

Alle Texte sind selbst geschrieben (deutsch und englisch getrennt), keine Daten echter Personen.

## Bilder

Vorhandene Fotos aus anderen Simulationen (Papagei, Würfel, Buchstabensteine, Kühlschrank, Handy, Laptop, Server, Wörterbuch, Zettel, Karteikasten, Spielkarten, Thermometer, Sonne, Regenwolke, Messbecher, Kochtopf, Delfin, Fisch, Frosch). Neue Wünsche in Runde 126.
