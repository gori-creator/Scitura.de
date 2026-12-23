# Methode der kleinen Schritte (kleine-schritte) – Physik, Schwerpunkt

Klassenstufen: 10–13 · Länder: alle 16 Gymnasial-Lehrpläne Physik (Zuordnung in `src/curriculum/lehrplaene/`) · Niveau: Ende Sek I, GK, LK

## Lernziele

- Einen Zeitschritt ausführen: Kraft → a = F : m → neue Geschwindigkeit → neuer Ort.
- Einen Fall mit Luftwiderstand modellieren und die Grenzgeschwindigkeit erklären.
- Den Einfluss der Schrittweite und des Verfahrens auf Fehler und Aufwand beurteilen.
- Dieselbe Rechnung als Tabelle und als kurzes Programm lesen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Vorstellung | Widerlegung |
| --- | --- |
| „Kleinere Schritte sind immer besser und kosten nichts.“ | Ansicht Schrittweite: Schritte und Kraftauswertungen wachsen; mit 4 gültigen Ziffern steigt der Fehler bei winzigem Δt wieder. |
| „Schwere Körper fallen immer schneller.“ | Ansicht Fall: ohne Luft gleich, mit Luft Faktor √2 erst bei der Grenzgeschwindigkeit. |
| „Bei Grenzgeschwindigkeit wirkt keine Kraft mehr.“ | Beide Kraftpfeile bleiben, F_G − F_L = 0. |
| „Das Ergebnis des Computers ist exakt.“ | Vergleich mit der genauen Lösung in Idee, Schrittweite und Programm. |
| „45° ist immer der beste Wurfwinkel.“ | Ansicht Wurf: Weite über Winkel, mit Luft und bei Abwurfhöhe unter 45°. |

## Modelle und Verfahren

- Euler: x ← x + v·Δt, v ← v + a·Δt. Euler-Cromer: erst v, dann x mit dem neuen v. Heun (2 Auswertungen), Runge-Kutta 4 (4 Auswertungen).
- Luftwiderstand F = ½·ρ·c_w·A·v², ρ = 1,2 kg/m³, g = 9,81 m/s².
- Genaue Lösungen: Fall v_G·tanh(g t/v_G), Federschwingung cos, Bremsen tan, Abkühlung und Entladung Exponentialfunktion.
- Tabellen rechnen mit den auf zwei Stellen gerundeten Werten der Zeile davor (nachrechenbar).

## Ansichten

1. Die Idee (Fall, Feder, Vollbremsung Schritt für Schritt), 2. Fall mit Luft, 3. Schrittweite, 4. Verfahren, 5. Wurf, 6. Tabelle und Programm (Fall, Tee, Kondensator), 7. Üben.

Bedienung: Regler und Knöpfe; in „Üben“ Antworten antippen (auch per Tastatur) oder eintragen.

## Aufgaben (12 Arten)

Grundniveau: Beschleunigung, neue Geschwindigkeit, neuer Ort, Gesamtkraft, Kräfte-Begriffe, Schritt-Begriffe. Erhöht: Grenzgeschwindigkeit, zwei Euler-Schritte, Fehlerordnung, Abkühlen/Entladen, Energie beim Euler-Verfahren, Irrtümer.

## Prüfwerte (von Hand gerechnet)

- k = ½·1,2·1·0,5 = 0,3 kg/m; v_G = √(80·9,81/0,3) = 51,15 m/s.
- Fall, Δt = 2 s: v = 19,62 m/s nach einem, 36,36 m/s nach zwei Schritten (a = 9,81 − 0,3/80·19,62² = 8,37).
- Euler an der Feder, ω = 2/s, Δt = 0,2 s: Energiefaktor 1 + 0,4² = 1,16 je Schritt.
- Wurf ohne Luft, v₀ = 10 m/s, 45°: 100/9,81 = 10,19 m.
- Tee: 20 + 70·e^(−0,2·5) = 45,75 °C nach 5 min.

## Modellgrenzen

c_w und A als feste Richtwerte; kein Auftrieb, kein Drall, kein Wind; Luftdichte konstant; Abkühlkonstante 0,2 je Minute ist eine Annahme. Golfbälle fliegen wegen des Dralls in Wirklichkeit weiter.

## Verwandte Simulationen (nicht gedoppelt)

`freier-fall`, `schiefer-wurf`, `federpendel`, `richtungsfeld`, `tabellenkalkulation`: im Lernmaterial verlinkt.

## Bilder

23 vorhandene Fotos übernommen, 12 neue und das Titelbild in Runde 139; jedes mit gezeichneter Ersatzgrafik.
