# Halbleiter und Solarzelle (halbleiter-solarzelle) – Standard, schlank (Welle 6)

Klassenstufen: 11–13 (Wahlthema).
Länder: schließt die Lücke RP RB4.6 „Solarzellen oder Leuchtmittel (Wahl)“ mit dem Schwerpunkt Solarzellen (`docs/CHEMIE-PLAN.md`, Welle 6, Nr. 97). Der Schwerpunkt Leuchtmittel ist Nr. 98 `leuchtmittel`.
Niveau: N (Einstieg mit Bändern, Teilchenbildern und Wörtern), Schalter „vertieft“ mit Bandlücke in eV, Grenzwellenlänge, Kennliniengleichung und Wirkungsgrad.

Bewusst schlank: drei Ansichten und Üben. Chemischer Zugang über Bindung und Valenzelektronen (Siliciumgitter, Dotieratome aus der 3. und 5. Hauptgruppe). Physik wird verlinkt statt nachgebaut: `diode-transistor` (Diode im Stromkreis, Transistor), `photoeffekt`, `linienspektren`, `em-spektrum`.

Abgrenzung:
- Diode als Bauteil mit Durchlass- und Sperrrichtung im Stromkreis: `diode-transistor` (Physik). Hier nur der p-n-Übergang mit Sperrschicht und die Solarzelle.
- Metallbindung und Elektronengas: `metallbindung`.
- Energieversorgung und Solarmodule im Netz: `energieversorgung` (Physik), Brennstoffzelle `brennstoffzelle`.

## Lernziele

1. Leiter, Halbleiter und Isolator im Bändermodell unterscheiden: Valenzband, Leitungsband, Bandlücke; beim Metall überlappen die Bänder.
2. Erklären, warum die Leitfähigkeit eines Halbleiters mit Temperatur und Licht steigt, die eines Metalls mit der Temperatur sinkt.
3. n- und p-Dotierung mit Valenzelektronen erklären (Phosphor: 5, Bor: 3, Silicium: 4); freie Elektronen und Löcher; der Kristall bleibt elektrisch neutral.
4. Den p-n-Übergang beschreiben: Elektronen und Löcher rekombinieren an der Grenze, es bleibt eine Sperrschicht mit festen Ionen und einem elektrischen Feld.
5. Die Solarzelle erklären: Ein Photon mit genügend Energie erzeugt ein Elektron-Loch-Paar, das Feld trennt es, außen fließt Strom.
6. Die Kennlinie lesen: Kurzschlussstrom, Leerlaufspannung, Punkt der größten Leistung, Wirkungsgrad; Strom wächst mit der Lichtstärke, die Spannung kaum.
7. Begründen, warum kein Wirkungsgrad von 100 % möglich ist: Photonen unter der Bandlücke gehen durch, der Überschuss über der Bandlücke wird zu Wärme.

## Ebenen (drei, gekoppelt)

- **Stoff (Beobachtung):** Siliciumscheibe, Solarzelle mit Lampe, Strom- und Spannungsmessgerät, Motor oder Lampe als Verbraucher; Messwerte Strom, Spannung, Leistung.
- **Teilchen:** Siliciumgitter (zweidimensional, je vier Bindungen mit Elektronenpaaren), Phosphor- und Boratome, freie Elektronen (blau) und Löcher (Kreis), feste Ionen in der Sperrschicht; Photon als Wellenpfeil.
- **Symbol:** Bänderschema mit Energieachse (eV), Kennlinie I(U), Leistungskurve P(U), Formeln (vertieft).

## Ansichten (mode)

- **Leiter, Halbleiter, Isolator** (`baender`, Standardansicht): Stoff wählen (Kupfer, Silicium, Germanium, Galliumarsenid, Siliciumcarbid, Diamant, Quarzglas). Bänderschema mit Valenzband (gefüllt), Leitungsband und Bandlücke; Elektronen als Punkte. Regler Temperatur (−50 … 300 °C) und Schalter „Licht an“ mit Wellenlänge (300–1500 nm). Im Halbleiter springen mit steigender Temperatur bzw. passendem Licht Elektronen ins Leitungsband und lassen Löcher zurück; Zeiger „Leitfähigkeit“ (relativ). Beim Kupfer sinkt die Leitfähigkeit mit der Temperatur. Erst vermuten: „Was passiert mit der Leitfähigkeit beim Erwärmen?“ (steigt / sinkt / bleibt), dann „Erwärmen“ (primär).
  - Vertieft: Bandlücke in eV, Grenzwellenlänge λ = h·c / E_g (Silicium 1107 nm), Formel für den relativen Anteil angeregter Elektronen n ∝ T^1,5 · e^(−E_g / (2 k T)) als Modell.
- **Dotierung und p-n-Übergang** (`dotierung`):
  - Teil „Dotieren“: Siliciumgitter 6 × 5 Atome. Dotieratom wählen (keins, Phosphor, Bor; Zahl 1–3) und „Einbauen“ (primär). Phosphor: vier Bindungen, ein Elektron bleibt übrig und wird frei (n-Typ). Bor: eine Bindung fehlt ein Elektron, Loch (p-Typ). Ladungsbilanz: Kristall bleibt neutral (Phosphor-Kern hat ein Proton mehr). Schritt „Loch wandert“: Nachbarelektron springt, das Loch rückt weiter.
  - Teil „p-n-Übergang“: links p-Seite (Löcher, feste Bor-Ionen −), rechts n-Seite (Elektronen, feste Phosphor-Ionen +). „Zusammenfügen“ (primär): Elektronen wandern nach links, Löcher nach rechts, an der Grenze verschwinden Paare (Rekombination); es bleibt eine Sperrschicht ohne freie Ladungsträger, mit festen Ionen und Feldpfeil. Erst vermuten: „Wohin wandern die Elektronen?“.
- **Solarzelle** (`solarzelle`): Querschnitt der Zelle (dünne n-Schicht oben, dicke p-Schicht, Kontakte), Lampe darüber, äußerer Stromkreis mit Verbraucher.
  - Regler Lichtstärke (0–1000 W/m²), Wellenlänge (Teil „Farbe“: 300–1500 nm), Last (Widerstand 0,01–10 Ω oder „Kurzschluss“/„offen“), Temperatur der Zelle (0–75 °C, vertieft).
  - „Licht an“ (primär): Photonen erzeugen Elektron-Loch-Paare, die Sperrschicht trennt sie (Elektronen nach oben, Löcher nach unten), Strom fließt außen.
  - Kennlinie I(U) und Leistung P(U) mit Arbeitspunkt (Last) und Punkt größter Leistung; Anzeige Strom, Spannung, Leistung, Wirkungsgrad.
  - Teil „Farbe“: ein Photon der gewählten Wellenlänge; Energiebalken: nutzbar bis zur Bandlücke, Rest Wärme; unter der Bandlücke „geht durch“. Erst vermuten: „Ist blaues oder rotes Licht für die Zelle besser?“.
  - Vertieft: I = I_L − I_0 · (e^(U / U_T) − 1), U_T = k·T / e; Füllfaktor; Leerlaufspannung U_L = U_T · ln(I_L / I_0 + 1).
- **Üben** (`ueben`): 12 Aufgaben, 6 auf Grundniveau, 6 erhöht.

Schalter „Niveau“ (Einstieg / vertieft) in allen Ansichten außer Üben.

## Interaktion

- Bänder: Stoff als Kacheln (mit Bild), Regler Temperatur und Wellenlänge, Schalter Licht; Vermutungsknöpfe; „Erwärmen“ (primär), „Neu“.
- Dotierung: Dotieratom als Kacheln, Regler Anzahl; „Einbauen“ bzw. „Zusammenfügen“ (primär), „Loch wandert“, „Neu“.
- Solarzelle: Regler Lichtstärke, Last, Wellenlänge, Temperatur; Antippen der Kennlinie setzt die Last auf diesen Punkt; „Licht an“ (primär), „Größte Leistung einstellen“.
- Zufall (Lage der springenden Elektronen) reproduzierbar mit `seededRandom`.

## Beispiele (presets)

1. Kupfer, Silicium, Quarzglas im Bändermodell (`baender`, Silicium)
2. Silicium wird erwärmt (`baender`, 150 °C, erst vermuten)
3. Kupfer wird erwärmt (`baender`, Kupfer, 150 °C)
4. Licht auf Silicium: rot und infrarot (`baender`, Licht 1200 nm, vertieft)
5. n-Dotierung mit Phosphor (`dotierung`, dotieren)
6. p-Dotierung mit Bor: Loch wandert (`dotierung`, dotieren)
7. p-n-Übergang und Sperrschicht (`dotierung`, Übergang, erst vermuten)
8. Solarzelle bei voller Sonne (`solarzelle`, 1000 W/m², größte Leistung)
9. Halbe Lichtstärke: Strom halbiert, Spannung kaum kleiner (`solarzelle`, 500 W/m²)
10. Kurzschluss und Leerlauf (`solarzelle`, Last 0)
11. Blaues oder rotes Licht? (`solarzelle`, Farbe, 450 nm, erst vermuten)
12. Heiße Zelle: weniger Spannung (`solarzelle`, 75 °C, vertieft)

## Aufgaben

Grundniveau:
1. Ordne Kupfer, Silicium und Quarzglas zu Leiter, Halbleiter, Isolator (Auswahl).
2. Wie ändert sich die Leitfähigkeit von Silicium beim Erwärmen, wie die von Kupfer? (Auswahl)
3. Phosphor hat fünf Valenzelektronen. Welcher Typ entsteht in Silicium? (n-Typ)
4. Ist ein n-dotierter Kristall negativ geladen? (Auswahl: nein, neutral)
5. Kennlinie lesen: Kurzschlussstrom bzw. Leerlaufspannung (Zahl, Toleranz).
6. Die Lichtstärke halbiert sich. Was passiert mit dem Strom? (Auswahl: halbiert)

Erhöht:
7. Grenzwellenlänge für eine Bandlücke E_g (Zahl in nm; Werte wechseln).
8. Photonenenergie bei λ in eV (Zahl).
9. Anteil der Photonenenergie, der bei λ in Silicium nutzbar ist (Zahl in %).
10. Leistung am Arbeitspunkt U, I (Zahl in W).
11. Wirkungsgrad aus Leistung, Fläche und Lichtstärke (Zahl in %).
12. Leerlaufspannung bei halber Lichtstärke aus U_L(voll) und U_T (Zahl in V).

## Prüfwerte (von Hand gerechnet)

- Bandlücken bei 300 K (eV): Silicium 1,12; Germanium 0,66; Galliumarsenid 1,42; Siliciumcarbid (4H) 3,26; Diamant 5,47; Quarzglas etwa 9; Kupfer: Bänder überlappen (0).
- Grenzwellenlänge λ = 1239,84 eV·nm / E_g: Silicium 1107 nm, Galliumarsenid 873 nm, Germanium 1879 nm.
- Photon 500 nm: 2,48 eV; nutzbar in Silicium 1,12 / 2,48 = 45,2 %, Rest 54,8 % Wärme. Photon 1200 nm: 1,03 eV < 1,12 eV → geht durch.
- Solarzelle (Modell, Fläche 100 cm², 25 °C, U_T = 25,69 mV, ideale Diode): Kurzschlussstrom 4,00 A bei 1000 W/m²; Leerlaufspannung 0,680 V; I_0 = 1,28 · 10⁻¹¹ A.
  - Größte Leistung 2,29 W bei 0,598 V und 3,84 A; Füllfaktor 0,843; Wirkungsgrad 2,29 W / 10 W = 22,9 %.
  - 500 W/m²: Kurzschlussstrom 2,00 A, Leerlaufspannung 0,662 V.
- Kupfer: Widerstand steigt um 0,39 % je Kelvin (α = 0,0039 K⁻¹).

## Verwendete Kern-Bausteine und Tabellenwerte

- `seededRandom` aus `src/sim-core`, `elementByZ` (Valenzelektronen von B, Si, P) aus `src/sim-core/chem`.
- Konstanten: h·c = 1239,84 eV·nm; k = 8,617 · 10⁻⁵ eV/K; U_T = k·T/e.
- Bandlücken: Lehrbuchwerte bei 300 K (Sze, Physics of Semiconductor Devices), gerundet.

## Modellgrenzen, die genannt werden

- Bänderschema ohne Bandverlauf im Kristall (kein Impuls), Bandverbiegung am p-n-Übergang nur angedeutet.
- Der Anteil angeregter Elektronen ist ein Modell (nur Bandlücke und Temperatur, keine effektiven Massen); die Leitfähigkeit wird relativ angezeigt.
- Siliciumgitter zweidimensional gezeichnet; echtes Silicium hat ein räumliches Diamantgitter.
- Solarzelle als ideale Diode ohne Serien- und Parallelwiderstand und ohne Reflexion; Lichtstrom proportional zur Lichtstärke. Echte Zellen erreichen etwa 20–24 %, Module etwas weniger.
- Teil „Farbe“ betrachtet nur ein Photon; Sonnenlicht ist ein Gemisch aller Wellenlängen.
- Temperaturabhängigkeit der Leerlaufspannung vereinfacht (etwa −2 mV/K).

## Sicherheit

- Keine Gefahrstoffe im Modell. Bei Versuchen mit Lampen: heiße Lampen nicht berühren, nicht in starke Lichtquellen blicken. Galliumarsenid ist giftig (Arsen) und wird in der Schule nicht verwendet.

## Fehlvorstellungen und wie die Simulation sie widerlegt

1. „Halbleiter leiten einfach halb so gut wie Metalle.“ → Ein Halbleiter leitet kalt kaum, warm oder beleuchtet viel besser; beim Metall ist es umgekehrt.
2. „Dotierter Kristall ist elektrisch geladen.“ → Phosphor bringt mit dem zusätzlichen Elektron auch ein zusätzliches Proton mit; die Ladungsbilanz bleibt null.
3. „Ein Loch ist nur eine Lücke und kann nicht wandern.“ → Schritt „Loch wandert“: Ein Nachbarelektron springt hinein, das Loch rückt weiter und wirkt wie eine positive Ladung.
4. „Doppelt so viel Licht gibt doppelte Spannung.“ → Der Strom verdoppelt sich, die Leerlaufspannung steigt nur um etwa 18 mV.
5. „Blaues Licht ist für die Solarzelle immer besser, weil es mehr Energie hat.“ → Jedes Photon liefert höchstens ein Elektron mit der Energie der Bandlücke; der Überschuss wird Wärme.

## Bilder (Abschnitt 4.1)

| Schlüssel | Datei | Größe | Hintergrund | Gezeichnet darüber |
|---|---|---|---|---|
| `wafer` | `siliciumscheibe.webp` (neu) | 384 × 384 | transparent | – |
| `kupfer` | Kopie aus `src/assets/sims/magnete/kupferdraht.webp` | 512 × 512 | transparent | – |
| `diamant` | Kopie aus `src/assets/sims/nanomaterialien/diamant.webp` | wie dort | transparent | – |
| `germanium`, `galliumarsenid`, `siliciumcarbid` | je neu (Runde 21) | 384 × 384 | transparent | Ersatzgrafik: Brocken, Waferbruchstücke, Kristalle |
| `quarz` | `quarzglas.webp` (neu) | 384 × 384 | transparent | – |

Prompts (Standard-Anhang „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“):
- `siliciumscheibe`: “a single polished monocrystalline silicon wafer, round, mirror-like dark grey surface with faint rainbow reflections, seen at a slight angle from above”
- `solarzelle`: “a single square monocrystalline silicon solar cell with dark blue surface and thin silver grid lines with two busbars, seen at a slight angle from above, no frame”
- `quarzglas`: “a short clear fused quartz glass rod lying on its side, seen from slightly above”

Gezeichnet bleiben: Bänderschema, Gitter, Ladungsträger, Zellquerschnitt, Lampe, Stromkreis, Kennlinien. Titelbild (Runde 17 Nr. 52, eingebaut als `src/assets/vorschau/halbleiter-solarzelle.webp`): Siliciumscheibe und eine einzelne blaue Solarzelle im Sonnenlicht vor einem unscharfen Solardach.
