# Immunsystem und Impfung (immunsystem) – Biologie Nr. 17, Entwurf

Klassenstufen: 8–12 (geschätzt), Klonselektion und Herdenschutz als Vertiefung · Voraussetzung: Zelle.

## Lernziele

1. Schutzbarrieren, angeborene und erworbene Abwehr unterscheiden.
2. Den Ablauf der erworbenen Abwehr (Fresszelle, T-Helferzelle, B-Zelle, Plasmazelle, Antikörper, Gedächtniszelle, T-Killerzelle) beschreiben.
3. Das Schlüssel-Schloss-Prinzip von Antigen und Antikörper anwenden.
4. Erst- und Zweitreaktion im Diagramm vergleichen und mit Gedächtniszellen begründen.
5. Aktive und passive Immunisierung unterscheiden; Herdenschutz mit einem einfachen Modell erklären.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Antikörper töten Erreger. | Sie binden, verklumpen und markieren; Fresszellen räumen ab. |
| Der Körper stellt den passenden Antikörper gezielt für den Erreger her. | Viele verschiedene B-Zellen gibt es schon vorher; nur die passende vermehrt sich. |
| Antigen ist dasselbe wie Antikörper. | Beide sind durchgehend verschieden gezeichnet und beschriftet. |
| Antibiotika helfen gegen Viren. | Eigene Aufgabe; Bakterien und Viren im Vergleich. |
| Eine Impfung heilt eine Krankheit. | Aktive Impfung wirkt vorbeugend und erst nach Tagen bis Wochen. |

## Ansichten (`mode`)

1. **Abwehr im Überblick** (`ablauf`; `schritt` 0–7): Erreger dringt durch eine kleine Wunde ein, dann Schritt für Schritt; Rolle jeder Zelle beim Antippen.
2. **Antigen und Antikörper** (`passt`; `ag` 1–4): Antikörper mit zwei gleichen Bindungsstellen an Erreger ziehen; nur die passende Form bindet; Verklumpung sichtbar.
3. **Die passende B-Zelle** (`klon`; `ag`, `tag`): viele B-Zellen mit verschiedenen Rezeptoren, eine passt, teilt sich, wird zu Plasma- und Gedächtniszellen. Vertiefung.
4. **Erst- und Zweitkontakt** (`kurve`; `t2`, `neu` 0/1): Antikörpermenge über der Zeit (logarithmische Achse), zweiter Kontakt mit demselben oder einem anderen Erreger.
5. **Impfung** (`impf`; `art` = aktiv/passiv, `tag`): Verlauf im Vergleich; was gegeben wird, wann Schutz beginnt, wie lange er hält.
6. **Schutz in der Gruppe** (`herde`; `quote`, `r0`): 200 Punkte, zufällige Kontakte mit fester Saat, Kurve der Ansteckungen, Schwelle.
7. **Üben** (`ueben`): mindestens 12 Aufgabenarten, zwei Niveaus, mit „Schritte ordnen“.

## Prüfwerte

- Antikörper (IgG): Y-Form, zwei gleiche Bindungsstellen.
- Erstreaktion: messbare Antikörper nach etwa 5 bis 10 Tagen, Höchstwert nach etwa 14 Tagen. Zweitreaktion: nach 1 bis 3 Tagen, Höchstwert nach etwa 7 Tagen und im Modell 100-mal so hoch (Richtwerte). Anderer Erreger beim zweiten Kontakt: wieder nur Erstreaktion.
- Klon: 1 Zelle, eine Teilung in 12 Stunden im Modell: nach 5 Tagen 2¹⁰ = 1024 Zellen.
- Passive Immunisierung: sofortiger Schutz, im Modell Halbwertszeit 21 Tage: nach 42 Tagen 25 %, nach 63 Tagen 12,5 %.
- Schwelle für Herdenschutz: 1 − 1/R₀. R₀ = 2: 50 %; R₀ = 4: 75 %; R₀ = 5: 80 %; R₀ = 15: 93,3 %. Effektiv: R = R₀ · (1 − Anteil Immuner); R₀ = 4 und 60 % immun: 1,6.
- Annahmen nennen: Impfung schützt im Modell vollständig vor Ansteckung, alle treffen sich gleich oft. In Wirklichkeit beides nur näherungsweise.

## Grenzen

Kein medizinischer Rat, keine Impfempfehlung, keine bestimmten Impfstoffe oder Hersteller, keine aktuelle Politik. Erreger sind erfunden („Erreger A“) oder als Beispiel aus Lehrbüchern (Masern für hohes R₀, etwa 12 bis 18; Tetanus für passive Immunisierung). Menschen sind neutrale Punkte. Farben und Größen sind Modell: Ein Antikörper ist viel kleiner als eine Zelle, das im Bild sagen.

## Bilder

Runde 210: Pflaster auf kleiner Wunde am Unterarm, Impfbesteck ohne Marke (Ampulle und Spritze auf Tablett, keine Nadel in Haut), rasterelektronenähnliches Bild einer Fresszelle mit Bakterien, Titelbild. Zellen und Antikörper zeichnet die Simulation.
