# Schlüsseltausch nach Diffie-Hellman (diffie-hellman) – Standard

Klassenstufen: 11–13 · Länder: HH S2.2 (erhöhtes Niveau); HE E.5; NW Q1; SL H6, H7; SN LK8 (aus `docs/INFORMATIK-PLAN.md` Nr. 62) · Niveau: Sek II, Grund- und Leistungskurs

## Lernziele

1. Erklären, wie Alice und Bob über eine abgehörte Leitung ein gemeinsames Geheimnis vereinbaren, ohne es zu übertragen.
2. Den Tausch mit kleinen Zahlen durchrechnen (A = g^a mod p, B = g^b mod p, K = B^a mod p = A^b mod p), mit schnellem Potenzieren.
3. Sagen, warum das Zurückrechnen (diskreter Logarithmus) bei großen Zahlen schwer ist und was ein Erzeuger ist.
4. Den Angriff durch einen Mann in der Mitte beschreiben und eine Schutzmaßnahme nennen (Echtheit prüfen).

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Der Schlüssel wird verschickt.“ | Tabelle „öffentlich“: Dort stehen nur p, g, A und B; K erscheint nirgends auf der Leitung. |
| „Diffie-Hellman verschlüsselt die Nachricht.“ | Am Ende steht nur ein gemeinsamer Schlüssel; die Nachricht braucht ein zweites, symmetrisches Verfahren (Meldung im letzten Schritt, Mann in der Mitte). |
| „Wer mitliest, kennt den Schlüssel.“ | Farben: Eve kann aus den beiden Mischungen nur eine falsche Farbe mischen; Zahlen: Eve müsste a oder b finden. |
| „A mal B gibt den Schlüssel.“ | Rechnung zeigt A · B mod p neben K (durchgestrichen); in den Farben ergibt A plus B zwei Teile gemeinsame Farbe. |
| „Jedes g ist gleich gut.“ | Uhr: g mit kleiner Ordnung erreicht nur wenige Reste, die übrigen bleiben leer. |
| „Diffie-Hellman schützt auch vor einem aktiven Angreifer.“ | Mann in der Mitte: Mallory hat zwei Schlüssel, beide Seiten merken ohne Prüfung nichts. |

## Verfahren und Modelle

- Potenzieren modulo mit Quadrieren und Multiplizieren (square-and-multiply), von links nach rechts über die Binärziffern des Exponenten.
  ```
  result = 1
  for bit in bits:          # höchstes Bit zuerst
      result = result * result % p
      if bit == "1":
          result = result * base % p
  ```
  Gezählt werden Quadrierungen nach dem ersten Bit und Multiplikationen nach dem ersten Bit.
- Ordnung von g: kleinste Zahl k ≥ 1 mit g^k mod p = 1; Erzeuger, wenn k = p − 1.
- Angriff durch Ausprobieren: x = 1, 2, 3, … bis g^x mod p = A; gezählt werden die Versuche.
- Farbmischen ist ein Lernmodell (Anteile, geometrisches Mittel der Kanäle).
- Lernmodell mit kleinen Zahlen, nicht sicher.

## Ansichten (`mode`)

- `farben` – **Farben mischen:** sechs Schritte mit Farbdosen und Rezepten; Eves Versuch scheitert.
- `rechnen` – **Rechnung modulo:** Alice, öffentlich sichtbar, Bob; sechs Schritte, Nebenrechnung schnelles Potenzieren.
- `kreis` – **Uhr:** Potenzen von g springen auf dem Zahlenkreis; Erzeuger oder nicht, Zahl antippen.
- `angriff` – **Angriff durch Ausprobieren:** Eve sucht a; Versuche wachsen mit p.
- `mitm` – **Mann in der Mitte:** Mallory, ohne und mit Prüfung der Echtheit.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Interaktion

Regler p, g, a, b und die Ansichtsknöpfe (Anfang, Zurück, Nächster Schritt, Ende, Abspielen). Antippbar und per Tastatur erreichbar: Zahlen auf dem Kreis, Antworten in den Aufgaben, Auswahl der Nebenrechnung.

## Aufgaben

Grundniveau: Was ist öffentlich?; A berechnen; Farben: was sieht Eve?; K berechnen; Was wird übertragen?; Wozu dient Diffie-Hellman? Erhöht: Ordnung von g; Erzeuger erkennen; Exponent durch Ausprobieren finden; Mann in der Mitte: Alices Schlüssel; Zahl der Multiplikationen beim schnellen Potenzieren; Schutz vor dem Mann in der Mitte.

## Prüfwerte (von Hand gerechnet)

- p = 23, g = 5, a = 6, b = 15: A = 5^6 mod 23 = 8, B = 5^15 mod 23 = 19, K = 19^6 mod 23 = 2 = 8^15 mod 23.
- Ordnung von 5 modulo 23: 22 (Erzeuger); Ordnung von 2 modulo 23: 11 (kein Erzeuger).
- 5^6 mit Quadrieren und Multiplizieren: 6 = 110₂, 2 Quadrierungen, 1 Multiplikation.
- Mallory mit c = 13, d = 3 (p = 23, g = 5): M1 = 5^13 mod 23 = 21 an Alice, M2 = 5^3 mod 23 = 10 an Bob; K mit Alice 21^6 mod 23 = 18, K mit Bob 10^15 mod 23 = 5.

## Verwendete Kern-Bausteine

`src/sim-core` (Surface, TapTarget, Zeichnen), `src/sim-core/info` (`fill`, `monoFont`, `isSmallPrime`). Kein neuer Kern-Code.

## Modellgrenzen, die genannt werden

- Zahlen wie p = 23 sind sofort zu knacken; echte p haben mindestens 2048 Bit.
- Mischen mit Farben ist nur ein Bild: Echte Farben ließen sich mit Messgeräten analysieren, und die Rechnung addiert nicht, sondern potenziert.
- Gegen den Mann in der Mitte hilft nur ein Kanal oder eine Signatur, der er nicht fälschen kann.

## Datenschutz und Daten

Nur erfundene Personen (Alice, Bob, Eve, Mallory); keine Eingabe von Text.

## Bilder

Runde 117 in `docs/BILDER-WUNSCHLISTE.md` (neu: Farbdosen, Pinsel, Postkarte, Telefon); übernommen aus anderen Simulationen: Farbeimer, Wanduhr, Briefumschlag, Laptop, Handy, Zahlenschloss, offene Schlösser, Siegelstempel, Lupe, Stoppuhr. Farben, Zahlen, Uhr, Tabellen und Schilder bleiben gezeichnet.
