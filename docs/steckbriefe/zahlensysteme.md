# Zahlensysteme und alte Zahlschriften (zahlensysteme)

Klassenstufen: 5 bis 8 · Niveau: Unterstufe und Mittelstufe (zwei Aufgabenniveaus: Grundniveau, erhöhtes Niveau)

Lernziele:
1. Gegenstände bündeln und die Anzahlen als Ziffern zu einer Basis deuten.
2. Stellenwerte als Potenzen der Basis lesen; Zahl und Zahlschreibweise unterscheiden.
3. Zwischen Zehnersystem und Basis 2 bis 16 in beide Richtungen umrechnen.
4. Römische Zahlen nach der heute üblichen Regel lesen und schreiben.
5. Additionssystem (Ägypten) und Stellenwertsystem (Babylon, Maya, unsere Zahlen) vergleichen.

Fehlvorstellungen und wie die Simulation sie widerlegt:
- „Eine andere Basis ändert die Zahl“: Bündeln, die Menge bleibt bei jedem Schritt gleich.
- „101 zur Basis 2 heißt hundertundeins“: Ansichten Stellenwerte und Umrechnen, Ziffer für Ziffer gelesen.
- „Die 0 kann man weglassen“: Stellenwerttafel mit 205, die freie Stelle.
- „Der Platz eines Zeichens zählt immer“: ägyptische Zeichen durcheinander, gleicher Wert.
- „Römisch ist ein Stellenwertsystem“: Lesen Zeichen für Zeichen mit Addieren und Abziehen.
- „Babylonisch gab es von Anfang an eine Null“: 3605 ohne Lückenzeichen, 1, 60 und 3600 sehen gleich aus.

Modelle (Rechenlogik in `model.ts`):
- Basis 2 bis 16, Ziffern 0 bis b − 1, ab zehn A bis F; Zahlen bis 4095 in den Stellenwertansichten.
- Umrechnen: Teilen mit Rest, größte Potenz, zurück mit „bisher mal Basis plus Ziffer“.
- Römisch: 1 bis 3999, heute übliche Regeln; IIII nur als Hinweis zur Uhr.
- Ägyptisch: Zeichen für 1 bis 100 000, Zahlen bis 999 999 (das Zeichen für eine Million, eine sitzende Figur, ist bewusst weggelassen).
- Babylonisch: Basis 60 mit Zehner- und Einerkeilen, leere Stelle ohne Zeichen; spätere Lückenzeichen zuschaltbar.
- Maya: reine Zwanzigerzählung mit Hinweis auf 18 · 20 = 360 im Kalender.

Ansichten (mode): Bündeln, Stellenwerte, Umrechnen, Römische Zahlen, Ägypten/Babylon/Maya, Vergleichen, Üben.

Interaktion: Regler; Ziffern in der Stellenwerttafel antippen; Abspielen in allen Ansichten außer Üben.

Aufgaben: Grundniveau (Bündeln, Zahl zur Basis lesen, ägyptische Zeichen zählen, römisch lesen, römisch schreiben, ägyptisch lesen);
erhöhtes Niveau (zur Basis umrechnen, babylonisch lesen, Jahreszahl, unbekannte Basis, Zeit in Sekunden, unmögliche Schreibweise).

Prüfwerte (von Hand gerechnet): 13 = 1101 zur Basis 2; 200 = 148 zur Basis 12; 1994 = MCMXCIV; 1326 = 12 ägyptische Zeichen;
3605 = 1 · 3600 + 0 · 60 + 5; 2 h 30 min 15 s = 9015 s; 2026 = 5 · 400 + 1 · 20 + 6.

Abgrenzung: Bits, Bytes, Zweierkomplement, Rechnen im Binärsystem und Farbcodes gehören zur Informatik und kommen hier nicht vor.

Offen (bitte fachlich prüfen): historische Aussagen zu IIII auf Zifferblättern, zum babylonischen Lückenzeichen und zum Maya-Kalender sind knapp und vorsichtig formuliert.

Bilder: 16 Fotos aus anderen Simulationen übernommen, 12 neue plus Titelbild in Runde 159; überall gezeichnete Ersatzgrafik.

Prüfung (24.12.2026): Typprüfung und alle Tests; Ansichten bei 1280 px (hell, dunkel, Englisch) und 390 px angesehen. Kein Build, keine Prüfung auf echten Geräten.
