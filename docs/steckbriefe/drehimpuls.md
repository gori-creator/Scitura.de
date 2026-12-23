# Drehimpuls und Trägheitsmoment (drehimpuls) – Standard

Klassenstufen: 10–13 · Niveau: Ende Sek I und Sek II · Fach: Physik, Bereich Mechanik

## Lernziele
- Zu jeder Größe der geradlinigen Bewegung die Größe der Drehung nennen und mit ihr rechnen.
- Trägheitsmoment aus der Massenverteilung bestimmen (Σ m·r², Standardkörper, Satz von Steiner).
- Drehmoment M = r·F·sin β und die Gleichung M = J·α anwenden.
- Drehimpulserhaltung anwenden (Pirouette, Drehstoß) und die Energiebilanz aufstellen.
- Wettrollen auf der schiefen Ebene erklären, einschließlich der Bedingung für Rollen ohne Gleiten.
- Präzession des schnellen Kreisels und das zweite Keplersche Gesetz mit dem Drehimpuls deuten.

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. „Bei der Pirouette bleibt auch die Energie gleich.“ Schalter im Drehstuhl: Mit gleicher Energie käme ein kleinerer Drehimpuls heraus, obwohl kein Drehmoment wirkt.
2. „Die Fliehkraft leistet die Arbeit.“ Im ruhenden Bezugssystem: Die Arme ziehen nach innen, Kraft und Weg zeigen in dieselbe Richtung; die Fläche unter F(r) ist genau der Energiezuwachs.
3. „Schwere Kugeln rollen schneller.“ Zweite Kugel mit anderer Masse und anderem Radius kommt gleichzeitig an.
4. „Nur die Masse zählt, nicht ihre Verteilung.“ Gewichte auf der Stange, Vergleich der Standardkörper bei gleicher Masse.
5. „Ohne Drehbewegung kein Drehimpuls.“ Teilchen auf gerader Bahn: L = m·v·b ist bezüglich O konstant.
6. „Ein Kreisel fällt nicht, weil keine Kraft wirkt.“ Gewichtskraft und Seilkraft wirken; ihr Drehmoment ändert die Richtung von L.

## Modelle und Grenzen
- Reibungsfreie Lager, starre Körper.
- Drehstuhl: Person und Stuhl als festes Trägheitsmoment J_K = 1,5 kg·m², Hanteln als Punktmassen, Armmasse vernachlässigt.
- Rollen: Gleitreibungszahl gleich der Haftreibungszahl, kein Rollwiderstand, Kiste gleitet reibungsfrei.
- Kreisel: Näherung für schnelle Drehung (Ω klein gegen ω), ganze Masse im Radkranz, Nutation vernachlässigt.
- Planetenbahn: Zweikörperproblem, Sonne ruht.
- g = 9,81 m/s².

## Ansichten (mode)
vergleich, traegheit (Stange, Körper und Steiner, Drehmoment), pirouette, stoss (zwei Scheiben, Karussell), rollen, kreisel (Radfelge, Komet, Vorbeiflug), ueben.

## Interaktion
Regler für alle Größen; Themen auch als Knöpfe im Bild (mit Tastatur erreichbar); Abspielen dreht, rollt und bewegt.

## Aufgaben
Grundniveau: Winkelgeschwindigkeit, Σ m r², Drehmoment, M = J·α, Pirouette, Begriffe.
Erhöht: Rollzeit, Drehstoß, Wärme beim Drehstoß, Karussell, Präzession bzw. Planetenbahn, Begriffe und Steiner.

## Prüfwerte (von Hand)
- 2 kg und 2 kg bei 0,8 m, Stange 1 kg und 2 m: J = 2,893 kg·m².
- Drehstuhl 1,5 kg·m², 3 kg bei 0,9 m und 0,2 m: J₁ = 6,36, J₂ = 1,74; aus 0,5 1/s werden 1,83 1/s.
- Rampe 15°, 2 m: Vollkugel 1,49 s, Vollzylinder 1,54 s, Ring 1,78 s.
- Felge 2 kg, R = 0,3 m, Abstand 0,15 m, 5 1/s: Ω = 0,520 rad/s.
- Komet a = 2 AE, e = 0,6: v_P = 42,1 km/s, v_A = 10,5 km/s.

## Abgrenzung
Zentripetalkraft (kreisbewegung), Hebel (hebelgesetz), gerader Stoß (stoesse) und Keplersche Gesetze (planetenbahnen) werden nicht wiederholt, sondern verlinkt.

## Lehrplanbezug
Zuordnungen in `src/curriculum/lehrplaene/`: Hessen E.7.1–E.7.3, Rheinland-Pfalz LF-W.3, Bayern 5.2 (Physik im Sport). In den übrigen erfassten Lernbereichen wird die Drehung nicht genannt; die Ausnahmen stehen mit Vermerk im Test `tests/curriculum.test.ts` (bitte am Originallehrplan prüfen).

## Noch fachlich zu prüfen (Entwurf)
- Klassenstufe 10–13 und die Niveaustufung der Aufgaben.
- Die Modellwerte J_K = 1,5 kg·m² (Person mit Drehstuhl) und die Türmasse 20 kg sind gewählte Beispielwerte, keine Messwerte.

## Bilder
Vorhandene Fotos aus anderen Simulationen und Runde 141 in docs/BILDER-WUNSCHLISTE.md; alle mit gezeichneter Ersatzgrafik.
