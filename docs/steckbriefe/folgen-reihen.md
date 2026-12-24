# Folgen und Reihen (folgen-reihen) – Mathematik, Ausbau

Klassenstufen: 10–12 · Länder: nach der Zuordnung in `src/curriculum/lehrplaene/` · Niveau: GK und LK

## Lernziele

- Muster als Folge beschreiben, explizit und rekursiv.
- Arithmetische und geometrische Folgen unterscheiden.
- Den Grenzwert als Aussage über alle Glieder ab einem Index N verstehen.
- Folge und Reihe trennen: Glied, Teilsumme, Grenzwert der Teilsummen.
- Die geometrische Reihe in Anwendungen erkennen (Sparplan, Kredit, Ball, periodische Zahlen, Koch-Kurve).

## Festlegungen

Erstes Glied a₁, Zählung ab n = 1. Koch-Stufe 0 ist das Dreieck, Sparjahre beginnen bei 0 Euro. „Im Streifen“ heißt Abstand kleiner als ε (echt kleiner). Der Index N wird mit ganzen Zahlen (BigInt) bestimmt, damit Rundungsfehler an der Grenze nichts ändern.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Vorstellung | Widerlegung |
| --- | --- |
| „Kommt die Folge g beliebig nahe, ist g der Grenzwert.“ | Grenzwert: (−1)ⁿ·n/(n+1) mit g = 1 hat unendlich viele Glieder im Streifen und unendlich viele außerhalb. |
| „Ein Grenzwert darf nie erreicht werden.“ | Die konstante Folge 2, 2, 2, … |
| „Die Glieder gehen gegen 0, also hat die Reihe eine Summe.“ | Harmonische Reihe in Blöcken von mindestens ½. |
| „Aus den ersten Gliedern folgt das Gesetz.“ | Kreisgebiete 1, 2, 4, 8, 16, 31. |
| „0,999… ist ein bisschen kleiner als 1.“ | Anwendungen: Rest 10⁻ⁿ, Zahlengeraden mit zehnfacher Vergrößerung. |
| „Unendlich viele Sprünge dauern unendlich lange.“ | Ball: endlicher Weg und endliche Zeit. |

## Modelle und Grenzen

Zinsen ohne Steuern und Gebühren, jedes Jahr auf Cent gerundet (daneben der Formelwert ohne Zwischenrunden). Ball ohne Luft, Höhenanteil q konstant, Stöße ohne Dauer, g = 9,81 m/s². Die Koch-Kurve ist eine mathematische Konstruktion. Die Summe π²/6 der Kehrquadrate wird genannt, aber nicht bewiesen.

## Ansichten

1. Muster entdecken, 2. Arithmetisch und geometrisch, 3. Grenzwert mit ε-Streifen, 4. Teilsummen, 5. Unendliche Reihen, 6. Anwendungen, 7. Üben.

## Aufgaben (12 Arten)

Grundniveau: arithmetisches Glied, geometrisches Glied, Formel zum Muster, arithmetische Summe, rekursive Folge, Begriffe. Erhöht: Index N, geometrische Summe, unendliche Reihe bzw. Ballweg, periodische Zahl als Bruch, Sparplan, typische Irrtümer.

## Prüfwerte (von Hand gerechnet)

- 1/n < 0,05 ab n = 21; n/(n+1) mit ε = 0,1 ab n = 10; 0,9ⁿ < 0,001 ab n = 66.
- H₁₀₀₀ = 7,48547086; Σ 1/k² = 1,644934.
- 1000 € jedes Jahresende zu 3 %, 3 Jahre: 3090,90 €.
- Ball 2 m, q = 0,5: Weg 6 m.
- Koch: A₁ = 4/3, A₂ = 40/27, Grenzwert 8/5.

## Aufgabenlinks

Bei `_hide=1` sind Streifen, Grenzwert, N, Summenwerte, Tabellen mit Ergebnissen und die Meldung über die Lösung ausgeblendet.
