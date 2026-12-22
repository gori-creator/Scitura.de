# Binärzahlen und Stellenwertsysteme (binaerzahlen) – Schwerpunkt

Klassenstufen: 5–11 · Länder: BY Inf11 2; BW 7.1, 8.M1, B9.1; BE/BB 3.4; HB 2.2, Q7; HH W2; HE T1.2 (Q4.1 nicht zugeordnet: Jgst. 13 liegt außerhalb 5–11); MV 10.3; NI S1.2, 11 LF2.3; NW IF1.1; RP LT3, GF1; SL 7.1.2, E1.2; SH D2, BK1; SN 7.1; ST 9.2.1; TH 2.1.3, Q4.2 (aus `docs/INFORMATIK-PLAN.md` Nr. 1 und `docs/lehrplaene/INFORMATIK-UEBERSICHT.md`, Thema `binaerzahlen`) · Niveau: Sek I (Bit-Lampen, Hex-Ansicht, Grundaufgaben) und GK (Umrechnen mit Horner-Schema und Stellenwertsumme, Basenvergleich, erhöhte Aufgaben)

## Lernziele

1. Eine Zahl als Summe von Stellenwerten verstehen und mit Bit-Lampen (128 … 1) darstellen; Binärzahl/Dualzahl lesen und schreiben (MSB links).
2. Zwischen Dezimal, Binär und Hexadezimal umrechnen: Restverfahren (fortgesetzte Division), Stellenwertsumme, Horner-Schema; zwischen Binär und Hex über Vierergruppen ohne Umweg.
3. Hex-Ziffern A bis F als Ziffern mit den Werten 10 bis 15 begreifen und die Hex-Schreibweise als Kurzform von Bitfolgen nutzen.
4. Den Wertebereich einer Bitbreite angeben (n Bit: 2ⁿ Zahlen, größte Zahl 2ⁿ − 1) und einen Überlauf erkennen.
5. Das Prinzip der Stellenwertsysteme auf beliebige Basen 2 bis 16 übertragen und Systeme vergleichen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Mehr Stellen heißen immer eine größere Zahl.“ | Basenvergleich: dieselbe Zahl hat in Basis 2 viele, in Basis 16 wenige Stellen; die Spalte „Stellen“ nimmt mit der Basis ab. In der Umrechnung steht „führende Nullen ändern den Wert nicht“ (0010 1101₂ = 101101₂). Aufgabe „Nachfolger“ und „größte Zahl“. |
| „10₂ ist zehn.“ | Basenvergleich mit Zahl = Basis (z. B. n = 2, b = 2): Die Darstellung „10“ erscheint, ein Hinweiskasten erklärt: eine Gruppe von b und kein Einer; Aussprache „eins – null“. Stellenwert-Tabelle zeigt 1 · 2¹ + 0 · 2⁰ = 2. |
| „Die Hex-Ziffer A ist ein Buchstabe, keine Zahl.“ | Hex-Ansicht: je Vierergruppe die Summe („8 + 2 = 10 → A“), Merktabelle mit Wert unter jeder Ziffer, Hinweiskasten bei A bis F; Restverfahren schreibt „Rest 11 (Ziffer B)“. |
| „Das linke Bit ist das kleinste.“ | Bit-Lampen: Stellenwerte 128 … 1 unter den Lampen, Pfeil „höchstwertiges Bit links“; Aufgabe „Stellenwert an Stelle k“ (Stelle 0 ganz rechts). Beispiel „nur das linke Bit: 128“. |
| „Die Reste beim Restverfahren liest man von oben nach unten.“ | Umrechnen: Pfeil „lesen“ von unten nach oben an den Rest-Kästen; Ergebnisleiste baut die Ziffern von hinten auf; Antwortprüfung erkennt die umgekehrte Reihenfolge und erklärt sie. |

## Algorithmen bzw. Modelle

Lehrsprache Python-nah, Index ab 0 (`docs/agenten/QUALITAET-INFORMATIK.md` 2.2). Jedes Verfahren steht einmal in `model.ts` (`buildConversion`) und liefert die Schritte; die Ansicht liest nur diese. Gezählt wird die Zahl der **Tabellenzeilen** (Divisionen, Horner-Schritte, Summanden bzw. Vierergruppen) als Zähler `steps`; zusätzlich zeigt die Ansicht den Zwischenwert (Horner) bzw. die Teilsumme.

Restverfahren (Dezimal → Basis b; die Reste werden rückwärts gelesen):

```
def to_digits(n, b):
    if n == 0:
        return [0]
    d = []
    while n > 0:
        d.append(n % b)
        n = n // b
    return d   # rückwärts lesen
```

Horner-Schema (Basis b → Dezimal, von links nach rechts):

```
def from_digits(d, b):
    value = 0
    for x in d:
        value = value * b + x
    return value
```

Stellenwertsumme (Basis b → Dezimal, höchste Stelle zuerst):

```
def place_sum(d, b):
    total = 0
    place = 1
    for i in range(len(d) - 1):
        place = place * b
    for x in d:
        total = total + x * place
        place = place // b
    return total
```

Vierergruppen (Binär ↔ Hex ohne Umweg über Dezimal):

```
def nibble_to_hex(b3, b2, b1, b0):
    value = b3 * 8 + b2 * 4 + b1 * 2 + b0
    return HEX[value]   # „0123456789ABCDEF“

def hex_to_nibble(v):
    b3 = v // 8 % 2
    b2 = v // 4 % 2
    b1 = v // 2 % 2
    return [b3, b2, b1, v % 2]
```

Bit-Lampen-Aktionen (je Schritt mit Überlauf-/Unterlauf-Meldung, nie still abgeschnitten): +1, −1, links schieben (· 2), rechts schieben (: 2, unteres Bit fällt heraus), alle aus. Wertebereich ohne Vorzeichen: 4 Bit 0–15, 8 Bit 0–255, 16 Bit 0–65 535. Eingaben im Umrechner bis 65 535.

## Ansichten (mode)

- `lampen` – Bit-Lampen: antippen schaltet, Zahl in Dezimal, Binär (Vierergruppen) und Hex wächst mit; Stellenwerte 128 … 1 und Potenzen 2⁷ … 2⁰ unter den Lampen; Bitbreite 4/8/16; Knöpfe +1, −1, Schieben, Alle aus; Rechnung „32 + 8 + 4 + 1 = 45“.
- `umrechnen` – Umrechnen schrittweise: Von/Nach (2, 10, 16), Eingabe als Text, Verfahren (Stellenwertsumme oder Horner), Schritt-Player (zurück, weiter, zum Ergebnis, abspielen mit Tempo), Tabelle, Code der Lehrsprache mit hervorgehobener Zeile, ein Satz je Schritt über `ctx.announce`.
- `hex` – Hexadezimal: je vier Bits eine Hex-Ziffer; Bits und Ziffer antippbar; Merktabelle 0 … F; Code-Feld mit `0b…`, `0x…` und Dezimal (nur dort die Präfixe).
- `basen` – Stellenwertsysteme vergleichen: dieselbe Zahl in Basis 2 bis 16 mit Ziffern und Stellenzahl; Stellenwert-Tabelle der gewählten Basis; Hinweis bei „10“.
- `ueben` – Üben: Aufgaben auf zwei Niveaus, Antwort als Text, Prüfen, Rückmeldung mit Rechenweg.

## Interaktion

Lampen und Bits antippen (Treffer ≥ 44 px; auf schmaler Bühne umbrochen in Vierer- bzw. Achterzeilen), Hex-Ziffer antippen zählt die Gruppe weiter, Zeile im Basenvergleich antippen wählt die Basis. **Tastatur:** Bühne per Tab erreichbar (`ctx.setKeyTargets`), Pfeiltasten wählen Lampe, Bit, Hex-Ziffer oder Basis, Enter/Leertaste löst aus. Regler, Textfelder und Knöpfe unter der Bühne sind normale Bedienelemente.

## Beispiele (presets)

`lamp45` (45 = 0010 1101₂), `lamp255` (alle an, Überlauf mit +1), `lamp128` (nur das linke Bit), `lamp16` (16 Bit: 1 000), `conv45` (45 → binär), `conv255` (255 → hex), `horner` (101101₂ → 45), `stellen` (2D₁₆ → 45), `nibble` (10101111₂ → AF₁₆), `hex2d` (2D₁₆ in Vierergruppen), `hexcafe` (CAFE₁₆), `ten` („10“ in Basis 2), `bases45` (45 in allen Basen), `quiz1`, `quiz2`.

## Aufgaben

Aufgabenmodus `ueben`: Parameter `lv` (Niveau 1 oder 2), `qn` (Nummer), `qa` (Antwort); Aktionen `check`, `next`. Aufgaben aus festem Seed (`seededRandom`), Nummer → gleiche Aufgabe.

- **Grundniveau (8 Arten):** Binär → Dezimal (5–31), Dezimal → Binär (6–31), Lampen ablesen (8 Lampen), Zahl der Werte bei k Bit (2ᵏ), größte Zahl bei k Bit (2ᵏ − 1), Wert einer Hex-Ziffer A–F, Vierergruppe → Hex-Ziffer, Nachfolger einer Binärzahl (Übertrag).
- **Erhöhtes Niveau (12 Arten):** Dezimal → 8-Bit-Binärzahl, 8-Bit-Binärzahl → Dezimal, Dezimal → Hex, Hex → Dezimal, Binär → Hex, Hex → Binär, Dezimal → Basis 3–9, Basis 3–9 → Dezimal, mindestens nötige Bit, Zahl mit nur einem gesetzten Bit an Stelle k, größte Zahl mit k Hex-Ziffern, Schieben um eine Stelle.

Antwortprüfung toleriert Leerzeichen, Groß-/Kleinschreibung, `0b`/`0x`, tiefgestellte Basis und Tausendertrenner; falsche Ziffern liefern eine Erklärung; umgekehrte Reihenfolge der Reste und Abweichung um 1 bekommen einen Hinweis.

## Prüfwerte (von Hand gerechnet)

- 45 = 32 + 8 + 4 + 1 = 0010 1101₂ = 2D₁₆ (2 · 16 + 13).
- Restverfahren 45 : 2: Reste 1, 0, 1, 1, 0, 1 (von oben nach unten), von unten nach oben 101101₂; 6 Divisionen.
- 255 : 16 = 15 Rest 15, 15 : 16 = 0 Rest 15 → FF₁₆.
- 0 → 0 (eine Division 0 : b = 0 Rest 0); 65 535 → 1111 1111 1111 1111₂ = FFFF₁₆ (16 Divisionen).
- Horner für 101101₂: Zwischenwerte 1, 2, 5, 11, 22, 45. Horner für 1101 0111₂: 1, 3, 6, 13, 26, 53, 107, 215.
- Stellenwertsumme 101101₂: 32, 0, 8, 4, 0, 1; Teilsummen 32, 32, 40, 44, 44, 45.
- 1010 1111₂ → AF₁₆ = 175; 2D₁₆ = 0010 1101₂; CAFE₁₆ = 51 966.
- 45 in Basis 3 = 1200 (27 + 18), in Basis 5 = 140 (25 + 20), in Basis 8 = 55 (40 + 5).
- Grenzen: 4 Bit 0–15, 8 Bit 0–255, 16 Bit 0–65 535; 255 + 1 (8 Bit) → Überlauf, Ergebnis 0; 200 · 2 (8 Bit) → Überlauf, 144; 0 − 1 → Unterlauf, 255.

## Verwendete Kern-Bausteine

`sim-core/info`: `toBase`, `fromBase`, `divisionSteps`, `hornerSteps`, `placeTerms`, `formatBits`, `formatHex`, `withBase`, `bitsOf`, `valueOfBits`, `nibbles`, `bitLampLayout`/`drawBitLamps`, `StepRecorder`/`StepPlayer`/`txt`/`STEP_SPEEDS`, `drawCodePanel`, `drawCounters`, `monoFont`, `ROLE_STYLE`/`roleColor`. `sim-core`: `Surface`, `TapTarget`, `seededRandom`, `formatNumber`, Zeichenhilfen.

## Modellgrenzen, die genannt werden

Nur natürliche Zahlen bis 65 535 (ohne Vorzeichen, keine Kommazahlen); die Lampen sind ein Modell; Überlauf wird angezeigt; Umrechner nur mit den Systemen 2, 10, 16 (Vergleich bis Basis 16); Zweierkomplement und Rechnen mit Binärzahlen gehören zu `binaer-rechnen` (nicht Teil dieser Simulation).

## Datenschutz und Daten

Alle Beispiele und Aufgaben sind erzeugte Zahlen; keine Personendaten, kein Netzwerk, kein Speicher. Eingaben bleiben im Browser.

## Bilder

Bilderliste (Regel vom 21.12.2026: Bilder von Anfang an, so viele wie möglich). Bestellt in `docs/BILDER-WUNSCHLISTE.md`, Runde 22 Nr. 1–7 (Prompts dort), eingetragen mit Schlüssel, Größe und Ersatzgrafik in `docs/BILDER.md` (Abschnitt „Informatik“). Ablage `src/assets/sims/binaerzahlen/`, alle transparent. Bis zur Lieferung und beim Laden steht die gezeichnete Ersatzgrafik; Bits, Balken, Zeiger, Code und Zähler bleiben immer gezeichnet. Bei 390 px entfallen Kacheln ohne Platz.

| Nr. | Datei | Größe | Stelle | Ersatzgrafik |
| --- | --- | --- | --- | --- |
| 1 | `lichtschalter.webp` | 384 × 384 | Bit-Lampen: „1 Bit: an oder aus“ | Kippschalter |
| 2 | `binaeruhr.webp` | 512 × 384 | Bit-Lampen: „Bits im Alltag“ | Spalten kleiner Kreise |
| 3 | `speicherriegel.webp` | 768 × 256 | Bit-Lampen bei 16 Bit (Beispiel `lamp16`): „16 Bit = 2 Byte“ | Platine mit Chips |
| 4 | `kaffeetasse.webp` | 384 × 384 | Hexadezimal, Beispiel `hexcafe` (CAFE₁₆) | Tasse |
| 5 | `farbfaecher.webp` | 512 × 384 | Hexadezimal: „Hex im Alltag: Farbcodes“ | Fächer aus Farbstreifen |
| 6 | `abakus.webp` | 512 × 384 | Stellenwertsysteme vergleichen, rechte Spalte unten | Abakus |
| 7 | `lochstreifen.webp` | 768 × 256 | Üben, Merkhilfe unten | ausblenden |

Titelbild: Runde 22 Nr. 15 (acht Glühlampen mit Schaltern, Speicherriegel, Abakus), bis dahin `src/simulations/informatik/binaerzahlen/thumb.svg`.
