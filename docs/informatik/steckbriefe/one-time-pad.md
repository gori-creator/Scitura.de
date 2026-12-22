# XOR und One-Time-Pad (one-time-pad) – Standard

Klassenstufen: 8–13 · Länder: BW (8.4, B10.2), MV (Q5.2), SL (E4), SN (LK8) · Niveau: Sek I Ende bis LK

Hinweis: Im Plan steht Klasse 10–13. Weil Baden-Württemberg das One-Time-Pad schon in Klasse 8 (IMP, 8.4) nennt, ist der Bereich im Lehrplan-Eintrag 8–13 (wie bei `vigenere`). Bitte durch die Leitung bestätigen.

## Lernziele
- XOR als Bitverknüpfung anwenden und erklären, warum zweimal XOR mit demselben Schlüssel den Klartext zurückgibt.
- Mit dem One-Time-Pad ver- und entschlüsseln.
- Begründen, warum zu einem Geheimtext jeder Klartext gleicher Länge passt.
- Die Bedingungen nennen (echt zufällig, so lang wie die Nachricht, nur einmal, geheim) und zeigen, was ohne sie passiert.
- Erkennen, dass Verschlüsselung nicht vor Veränderung schützt.

## Fehlvorstellungen und Widerlegung
| Fehlvorstellung | Widerlegung |
|---|---|
| XOR ist wie Addieren mit Übertrag. | Ansicht XOR, Schalter „Zum Vergleich addieren“: Übertragzeile und anderes Ergebnis. |
| Mit genug Rechenleistung knackt man das One-Time-Pad. | „Warum sicher?“: zu jeder Beispielnachricht gibt es einen passenden Schlüssel. |
| Den Schlüssel darf man zweimal nehmen. | Bild: XOR zweier Geheimbilder zeigt beide Motive. Texte: Crib-Wort deckt den anderen Text auf. |
| Ein langer Schlüssel reicht, auch wenn er sich wiederholt. | Ansicht „Schlüssel wiederverwendet“, Fall „Schlüssel wiederholt sich“. |
| Unknackbar heißt auch fälschungssicher. | One-Time-Pad, Empfänger: ein gekipptes Bit kippt genau dasselbe Bit im Klartext. |
| Warum benutzt man es dann nicht überall? | „Warum sicher?“, Bedingungen: Der Schlüssel ist so lang wie alle Nachrichten und muss vorher sicher zum Empfänger. |

## Modelle
XOR je Bit; Zeichen als 8 Bit (ASCII 32–126, Umlaute werden ersetzt). Zufallsschlüssel aus `seededRandom(Startwert)`: **Lern-Zufall**, nicht sicher. Caesar zum Vergleich aus dem Kern.

```
for i in range(len(p)):
    c.append(p[i] ^ k[i])
```

## Ansichten (mode)
- `xor`: Bits antippen, zweimal XOR, Tafel mit vier Fällen, zwei Schalter und eine Lampe.
- `pad`: Sender und Empfänger, Bit im Geheimtext kippen.
- `sicher`: jeder Klartext passt; Vergleich mit Caesar; Bedingungen.
- `bild`: 32 × 24 Pixel, Schlüssel wiederverwendet zeigt beide Motive.
- `wieder`: zwei Texte, ein Schlüssel, Crib-Wort verschieben.
- `ueben`: 12 Aufgabenarten, zwei Niveaus.

## Beispiele
Buchstabe A, Unterschied zur Addition, Nachricht senden, Betrag fälschen, jede Nachricht passt, Caesar-Vergleich, Bilder mit gleichem Schlüssel, Bilder mit neuem Schlüssel, Crib-Wort, wiederholter Schlüssel.

## Prüfwerte (von Hand)
- `0100 0001 ⊕ 0010 0111 = 0110 0110` (A ⊕ 39 = 102 = f).
- `'1' = 0011 0001`, `'9' = 0011 1001`: Unterschied nur im Bit mit Wert 8.
- `(p₁ ⊕ k) ⊕ (p₂ ⊕ k) = p₁ ⊕ p₂`.
- 10 Zeichen: 2⁸⁰ = 1 208 925 819 614 629 174 706 176 Schlüssel.

## Modellgrenzen
Lern-Zufall statt echtem Zufall; Längen der Nachrichten bleiben sichtbar; Folien übereinander ergeben ODER, nicht XOR.

## Daten
Beispieltexte selbst geschrieben; Motive selbst gezeichnet (Pixelraster). Eingaben stehen lesbar im geteilten Link.

## Bilder
Runde 116 in `docs/BILDER-WUNSCHLISTE.md`; vorhandene Fotos (Schalter, Würfel, Münze, Notizblock, Umschlag, Brief) übernommen.
