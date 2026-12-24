# Steckbrief: Weitere Verteilungen (Poisson, hypergeometrisch, geometrisch, exponentiell)

Mathematik, Klasse 12–13. Ausbau der kleinen Fassung (Zweig `mathe/verteilungen`).

## Ansichten

1. **Zählen** (Poisson): Ereignisse auf Zeitachsen oder Flächen erzeugen, pro Abschnitt zählen, Häufigkeiten mit der Verteilung vergleichen.
2. **Grenzfall**: Binomialverteilung mit festem λ = n·p und wachsendem n neben der Poisson-Verteilung.
3. **Urne** (hypergeometrisch): Ziehen ohne Zurücklegen, Vergleich mit Zurücklegen (Lotto, Kontrolle, Karten).
4. **Erster Treffer** (geometrisch): Versuch für Versuch, beide Zählweisen, Gedächtnislosigkeit.
5. **Wartezeit** (Exponential): Fläche unter der Dichte, Punktwahrscheinlichkeit, Gedächtnislosigkeit, Halbwertszeit.
6. **Welche passt?**: Situationen mit Fotos, Entscheidungsweg, Voraussetzungen.
7. **Üben**: 12 Aufgabenarten in zwei Niveaus.

## Fehlvorstellungen, die sichtbar widerlegt werden

- „Nach vielen Fehlversuchen muss der Treffer bald kommen.“ (Gedächtnislosigkeit, Ansichten 4 und 5)
- „Die Dichte ist eine Wahrscheinlichkeit und höchstens 1.“ Bei λ = 2 ist f(0) = 2; P(T = t) = 0.
- „Ohne Zurücklegen rechnet man wie mit Zurücklegen.“ (Ansicht 3, Fehler wird angezeigt)
- „Im Mittel λ heißt: immer λ Ereignisse.“ (Ansicht 1)
- „Nach der mittleren Wartezeit 1/λ ist die Hälfte erledigt.“ Es sind 63,2 %; die Hälfte ist bei ln 2/λ erreicht.

## Prüfwerte (von Hand)

- Poisson λ = 3: P(0) = e^(−3) = 0,0498; P(X ≤ 2) = 8,5·e^(−3) = 0,4232.
- Lotto: P(3 Richtige) = 20·12341/13983816 = 1,7650 %.
- Kontrolle N = 20, M = 4, n = 5: P(0) = 4368/15504 = 0,2817.
- Geometrisch p = 1/6: P(X = 3) = 25/216 = 0,1157.
- Exponential λ = 0,5/h: P(T ≤ 2 h) = 1 − e^(−1) = 0,6321; Median 2·ln 2 = 1,386 h.

## Modellannahmen

Poisson: Ereignisse unabhängig, konstante mittlere Rate, keine zwei gleichzeitig. Hypergeometrisch: jede Teilmenge gleich wahrscheinlich. Geometrisch: unabhängige Versuche, gleiches p. Exponential: Wartezeit auf ein Ereignis eines Poisson-Stroms, konstante Rate (keine Alterung). Simulierte Daten haben einen festen Startwert.
