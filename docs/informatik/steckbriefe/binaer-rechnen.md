# Rechnen mit Binärzahlen (binaer-rechnen) – Standard

Klassenstufen: 7–13 (Plan: 7–12; auf 13 erweitert, weil ein Länder-Lehrplan das Thema in Jahrgang 13 führt) · Länder: BY Inf12 4; BW 8.M1, BF1, LF1; BE/BB 3.4; HB Q7; HE Q4.1; MV 10.3; SH D2, BK1; SN 7.W; TH Q4.2 (aus `docs/INFORMATIK-PLAN.md` Nr. 40) · Niveau: Sek I (Addieren, Schieben) und Sek II bzw. erhöhtes Niveau (Überlauf, Zweierkomplement, Multiplizieren).

Abgrenzung: `binaerzahlen` erklärt das Umrechnen, `addierer` die Schaltung. Hier geht es um das schriftliche Rechnen.

## Lernziele

1. Zwei Binärzahlen **schriftlich addieren** und den Übertrag von rechts nach links führen.
2. **Carry** (Übertrag aus der höchsten Stelle) und **Overflow** (Überlauf im Zweierkomplement) bei fester Bitbreite unterscheiden.
3. Negative Zahlen im **Zweierkomplement** bilden und lesen (höchste Stelle −2ⁿ⁻¹) und Subtrahieren als Addieren erklären.
4. **Shift** nach links und rechts als Verdoppeln und Halbieren deuten, logisch und arithmetisch unterscheiden.
5. Binärzahlen **schriftlich multiplizieren** (Summe verschobener Zeilen).

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „1 + 1 = 2, also schreibe ich 2.“ | Selbst rechnen: Die Ziffer 2 wird angeboten und mit Begründung abgelehnt (Ziffer 0, Übertrag 1). |
| „Ein Übertrag vorn ist immer ein Überlauf.“ | Ansicht „Überlauf“: Vierfeldertafel Carry/Overflow mit Beispiel je Feld; −1 + (−1) hat Carry, aber keinen Overflow. |
| „Für eine negative Zahl kippt man nur das erste Bit.“ | Ansicht „Zweierkomplement“: der falsche Weg steht durchgestrichen neben dem richtigen, mit dem falsch gelesenen Wert. |
| „Der Computer rechnet immer richtig.“ | Überlauf: Der gespeicherte Wert steht neben dem richtigen Wert. |
| „Nach rechts schieben ist immer genau halbieren.“ | Schieben: Rest fällt weg; bei negativen Zahlen rundet der arithmetische Shift nach unten (−5 → −3). |
| „Zu jeder negativen Zahl gibt es eine positive.“ | Kleinste Zahl: Gegenzahl bilden liefert wieder dieselbe Zahl. |

## Modelle

Reine Funktionen in `model.ts`: Spaltenaddition mit Überträgen, Flags (Carry, Overflow), Bilden der Gegenzahl (invertieren, +1), Subtraktion als Addition, Shift links, rechts logisch und arithmetisch, Multiplikation als Teilprodukte mit laufender Summe. Feste Bitbreite n = 4…16.

Gezählt wird nichts; die Schritte sind die Spalten, die Stationen der Gegenzahl und die Zeilen der Multiplikation.

## Ansichten (`mode`)

- **Addieren** (`add`): schriftlich Spalte für Spalte, Dezimalprobe, „Selbst rechnen“.
- **Überlauf** (`over`): Zahlenkreis, ohne und mit Vorzeichen, Carry und Overflow getrennt.
- **Zweierkomplement** (`tc`): Gegenzahl bilden, Subtrahieren, Bitmuster lesen.
- **Schieben und Multiplizieren** (`shift`): Shift links und rechts, schriftliche Multiplikation.
- **Üben** (`ueben`): 12 Aufgabenarten auf zwei Niveaus.

## Interaktion

Bits antippen, Regler, Ziffer und Übertrag wählen (Tastatur: Pfeile und Enter), Felder der Vierfeldertafel antippen, Abspielen (Spalten bzw. Zeilen bzw. Zählschritte im Kreis).

## Prüfwerte (von Hand gerechnet)

- 1011 + 0110 = 1 0001 (11 + 6 = 17); Überträge aus Stelle 0 bis 3: 0, 1, 1, 1.
- 4 Bit: 0111 + 0001 = 1000: Carry 0, Overflow 1. 1111 + 1111 = 1 1110: Carry 1, Overflow 0.
- 8 Bit: Gegenzahl von 5 = 1111 1011 = −5; von −128 wieder 1000 0000.
- 8 Bit: 13 − 20 = −7 = 1111 1001.
- −5 arithmetisch um 1 nach rechts = −3; logisch = 125.
- 1011 · 0101 = 0011 0111 (11 · 5 = 55).

## Verwendete Kern-Bausteine

`sim-core` (Surface, TapTarget, Format), `sim-core/info` (formatBits, Zweierkomplement, fill).

## Modellgrenzen

Ganze Zahlen mit fester Bitbreite; keine Kommazahlen, keine Division. Echte Prozessoren merken Carry und Overflow in Statusbits; Programmiersprachen wie Python rechnen mit beliebig großen ganzen Zahlen und laufen nicht über.

## Datenschutz und Daten

Keine Daten, alles wird aus den Eingaben berechnet.

## Bilder

Runde 109 in `docs/BILDER-WUNSCHLISTE.md`; Ablage `src/assets/sims/binaer-rechnen/`. Fotos zum Alltag (Kilometerzähler, Uhr, Zählwerk, Taschenrechner, Thermometer, Kontoauszug, Aufzugtasten usw.), alle mit gezeichneter Ersatzgrafik.
