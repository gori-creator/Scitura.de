# Steckbrief: Lineare Ungleichungen (ungleichungen)

Mathematik, Klasse 6–9. Ausbau der veröffentlichten Fassung auf das Niveau der Informatik-Simulationen. Titel, id und Adresse bleiben.

## Mängelliste vor dem Ausbau (alle Ansichten bei 1280 und 390 px angesehen)

1. Aufgabenlinks mit `_hide=1` zeigten die Lösung trotzdem (Streifen im Koordinatensystem, Zahlenstrahl, Umformungsschritte).
2. Üben: sechs Aufgabenarten ohne Niveaus, fast leere Bühne ohne Antworten zum Antippen, Skizzen oder Fotos.
3. Warum sich das Zeichen beim Malnehmen mit einer negativen Zahl umdreht, war in der Simulation nirgends zu sehen.
4. Alltag: kein Foto, halb leere Karte; die sinnvolle Lösungsmenge (nur ganze Zahlen, nicht negativ) fehlte.
5. „x > 3“ und „x ≥ 3“ unterschieden sich nur durch einen kleinen Kreis; die Grenze wurde nicht geprüft.
6. Waage und und/oder mit großen leeren Flächen, besonders am Handy.

## Ansichten (mode)

1. Lösen (`loesen`): Geraden, Zahlenstrahl, Umformungen, Probe an der Grenze (darunter, genau, darüber).
2. Zahlenstrahl spiegeln (`spiegeln`, neu): A und B werden gleich verändert; nur bei negativem Faktor oder Divisor wird an der Null gespiegelt. Vier Vergleichskarten (+, −, ·, · negativ).
3. Waage (`waage`) mit Wertetabelle.
4. Zwei Bedingungen (`doppelt`): und/oder mit Probezahl `t`.
5. Alltag (`alltag`): Handytarif, Fitnessstudios, Sparen, Taxi, Aufzug, neu Mindestgröße (`sc=groesse`, `gm`) und Kinokarten (`sc=kino`, `kk`).
6. Halbebene (`halbebene`) mit Punktprobe.
7. Üben (`ueben`).

## Üben

12 Aufgabenarten, die Art hängt an der Nummer (Nr. 1–12, dann von vorn).
Grundniveau: Probe einsetzen, Zahlenstrahl lesen, kleinste oder größte ganze Zahl, ganze Zahlen zählen, Welcher Schritt dreht das Zeichen um, Text in Ungleichung übersetzen.
Erhöht: Zeichen nach dem Teilen, Grenze bei x auf beiden Seiten, Sachaufgabe, sinnvolle Lösungsmenge, alle oder keine Zahlen, Punkt in der Halbebene.
Lösung nach richtiger Antwort oder dem zweiten Versuch.

Geteilte Links: `qn` und `qa` bleiben gültig; hinter einer Nummer steht jetzt eine andere Aufgabe als vorher.

## Fehlvorstellungen, die sichtbar widerlegt werden

- „Das Zeichen dreht sich auch beim Subtrahieren um“ (Spiegeln, Aufgabenart 5).
- „Eine Ungleichung hat genau eine Lösung“ (Probe an der Grenze, Zahlenstrahl, Aufgabenart 11).
- „x > 3 und x ≥ 3 ist dasselbe“ (Probe genau an der Grenze, Randpunkte, Aufgabenart 3).
- „Jede Zahl unter der Grenze ist eine sinnvolle Antwort“ (Alltag, Aufgabenart 10).

## Modellannahmen und Grenzen

Tarife, Preise, Lasten und Körpergrößen sind erfundene Rechenbeispiele. Die Mindestgröße nimmt gleichmäßiges Wachstum an; das steht im Ergebnisbereich und im Lernmaterial. Die Halbebene zeigt nur y im Vergleich zu m·x + n. Mehrere Halbebenen zusammen behandelt die Simulation Lineare Optimierung.

## Prüfung der Rechnungen

`tests/ungleichungen.test.ts` und `tests/ungleichungen-aufgaben.test.ts`: alle 999 Aufgaben werden aus den Zahlen der Fragetexte mit einem eigenen kleinen Rechner nachgerechnet.

## Offen

- Neue Fotos: Runde 172 (Hantel, Messlatte, Kinokarten), bis dahin gezeichnete Ersatzgrafiken.
- Länder-Zuordnungen unverändert.

## Prüfung (25.12.2026)
- Rechenlogik, Aufgabenarten und deutsches Lernmaterial nachgerechnet; Ansichten und Aufgaben am Computer und Handy angesehen.
- Offen: Tastaturbedienung und Screenreader.
