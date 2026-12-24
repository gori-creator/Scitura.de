# Uneigentliche Integrale (uneigentliche-integrale) – Mathematik, Ausbau

Klassenstufen: 12–13 · Länder: nach der Zuordnung in `src/curriculum/lehrplaene/` · Niveau: GK und LK

## Lernziele

- Ein uneigentliches Integral als Grenzwert von Integralen mit beweglicher Grenze lesen.
- Für x^(−p) am Rand und im Unendlichen entscheiden, ob es konvergiert, und den Wert bestimmen.
- Beidseitige Integrale und Polstellen im Inneren getrennt untersuchen.
- Endliche und unendliche Größen an einem Körper (Gabriels Horn) und in Anwendungen deuten.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Vorstellung | Widerlegung |
| --- | --- |
| „Geht f gegen 0, ist die Fläche endlich.“ | Offene Grenze und Potenzen: 1/x geht gegen 0, ∫₁^b = ln b wächst über alle Grenzen. |
| „Ändert sich der Wert in der Tabelle kaum, konvergiert das Integral.“ | ln b wächst sehr langsam; x^(−1,1) ist bei b = 10^6 noch weit unter seinem Grenzwert 10. |
| „Unendlich lange oder hohe Flächen sind unendlich groß.“ | 1/x² im Unendlichen und 1/√x bei 0 haben endlichen Inhalt. |
| „Symmetrisch heben sich beide Seiten auf.“ | Beide Seiten: ∫ x dx und ∫ x/(1 + x²) dx; mit b = 2a kommt etwas anderes heraus. |
| „Stammfunktion einsetzen reicht immer.“ | Pol im Inneren: 1/x² ergäbe −2, obwohl der Integrand positiv ist. |
| „Endliches Volumen bedeutet endliche Oberfläche.“ | Gabriels Horn. |

## Modelle

Alle Integrale werden mit Stammfunktionen exakt ausgewertet (kein Näherungsverfahren). Anwendungen: Wartezeit zwischen zwei Impulsen als Exponentialverteilung (Poisson-Prozess, τ = 2 s als Beispielwert), Hubarbeit je kg gegen die Gravitation einer einzelnen ruhenden Kugel ohne Luft, Konzentration eines Wirkstoffs im Einkompartimentmodell mit sofortiger Verteilung (erfundene Rechenwerte, keine Dosierungsangabe).

## Ansichten

1. Offene Grenze, 2. Potenzen 1/x^p, 3. Polstelle (Rand und Inneres), 4. Beide Seiten offen, 5. Gabriels Horn, 6. Anwendungen, 7. Üben.

## Aufgaben (12 Arten)

Grundniveau: Wert im Unendlichen, Wert am Pol, konvergent oder divergent, Exponentialfunktion, Wert bis b, Begriffe. Erhöht: andere untere Grenze, beide Seiten offen, Rotationsvolumen, Wartezeit, Gesamtfläche einer Konzentrationskurve bzw. Fluchtenergie, typische Irrtümer.

## Prüfwerte (von Hand gerechnet)

- ∫₁^∞ x^(−2) dx = 1; ∫₀¹ x^(−1/2) dx = 2; ∫₀^∞ x·e^(−x) dx = 1.
- ∫₁^(10^6) x^(−1,1) dx = 10·(1 − 10^(−0,6)) = 7,488.
- Horn bis b = 10: V = 0,9·π = 2,827; M = π·[asinh(100) − √10001/100 − asinh 1 + √2] = 15,18.
- Erde: GM = 3,986004·10^14 m³/s², R = 6371 km: GM/R = 62,56 MJ/kg, v = 11,19 km/s.
- c₀ = 12,5 mg/L, T½ = 4 h: Fläche = c₀·T½/ln 2 = 72,13 mg·h/L.

## Modellgrenzen

Fluchtenergie ohne Luft, Drehung und andere Himmelskörper. Das Konzentrationsmodell lässt Aufnahme und Verteilung weg. Das Horn ist ein mathematischer Körper: Materie besteht aus Atomen, „unendlich dünn“ gibt es nicht.

## Aufgabenlinks

Bei `_hide=1` bleiben nur die Graphen der Integranden sichtbar. Wertetabellen, Integralwert-Kurven, Summen und Grenzwerte sind ausgeblendet, damit die Lösung nirgends ablesbar ist.
