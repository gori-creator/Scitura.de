# Skelett und Haltung (skelett) – Biologie Nr. 74, gebaut 02.01.2027

Klassenstufen: 5–6 · Voraussetzung: keine. Verweise: `bewegung` (Gelenke, Muskeln, Hebel), `vogelflug` (Hohlknochen), `wirbeltiere`, `evolution-mensch`.

**Abgrenzung:** Gelenkarten und Gegenspieler stehen in `bewegung`, der Vergleich Rohr gegen Vollstab in `vogelflug`.

## Lernziele

1. Wichtige Knochen benennen und am Körper finden.
2. Aufgaben des Skeletts nennen: stützen, schützen, bewegen.
3. Festigkeit und Biegsamkeit mit den Stoffen im Knochen erklären.
4. Die Wirbelsäule als federnden Stab beschreiben.
5. Gleiche Knochen bei Mensch, Katze und Vogel wiederfinden.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Knochen sind tot und trocken. | „Im Knochen“: Blutgefäße, Mark, Umbau nach einem Bruch. |
| Die Wirbelsäule ist gerade. | „Federn“: Von der Seite gesehen ist sie doppelt geschwungen. |
| Die Giraffe hat viel mehr Halswirbel. | „Tierskelette“: meist sieben, nur länger. |
| Das Vogelknie knickt nach hinten. | „Tierskelette“: Dort sitzt das Fußgelenk, das Knie liegt höher. |

## Ansichten (`mode`)

1. **Knochen finden** (`namen`; `ort` Nummer, `n` gewählte Namen, `hand` −1 bis 2): Nummer am Skelett antippen, dann den Namen; Röntgenbild der Hand mit drei Abschnitten.
2. **Im Knochen** (`stoff`; `art` unbehandelt/Essig/ausgeglüht, `g` Gewicht, `innen`): eingespannten Knochen belasten; Schnittbild mit Rinde, Schwammknochen, Mark.
3. **Federn** (`feder`; `krumm`, `dick`, `probe`): vier Modelle fallen lassen, Stoß am Kopf vergleichen.
4. **Heben und Tragen** (`heben`; `ab` 30–60 cm, `kg`): Rucksack vor dem Körper, Zug der Rückenmuskeln im Diagramm.
5. **Tierskelette** (`tier`; `t` Katze/Vogel, `k` Knochen, `fund`): beim Menschen markierten Knochen am Tier antippen.
6. **Üben** (`ueben`): zwölf Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 02.01.2027):

- Erwachsene etwa 206 Knochen, Neugeborene mehr als 300 Knochen und Knorpel; 7 Hals-, 12 Brust-, 5 Lendenwirbel, dazu Kreuz- und Steißbein (Barmer, Krankenkasseninfo).
- Knochen: rund 65 % Mineral, 25 % organisch, 10 % Wasser nach Gewicht (Übersicht PMC). Nach Tagen in Essig biegsam (science.lu). Geglüht spröde: **Lehrbuchwissen**.
- Druck in der Bandscheibe beim Heben von 20 kg: runder Rücken 2,3 MPa, mit gebeugten Knien 1,7, nahe am Körper 1,1 (Wilke 1999, eine Versuchsperson). In der Simulation nicht verwendet.
- **Noch zu prüfen:** 23 Bandscheiben, sieben Halswirbel bei fast allen Säugetieren (Ausnahmen: Faultiere, Seekühe). Durchbiegung, Bruchlast und Federwege sind gewählte Modellwerte.

**Modell Stoß:** Kraft geteilt durch Gewicht = 1 + Fallhöhe / Federweg. Probe 5 cm Fall: bei 1 cm Federweg 6-fach, bei 4 cm 2,25-fach.

**Modell Heben:** Rückenkraft = Last · Abstand / 5 cm. Probe 10 kg (98 N): 20 cm → 392 N, 50 cm → 981 N. Oberkörper und Bauchdruck fehlen.

## Grenzen und Ton

Keine Haltungsnoten, kein „richtiges“ Sitzen, keine Gewichtsregel für den Schulranzen: Die Simulation zeigt, was sich ändert, sie gibt keinen Rat. Körper sind verschieden; Rollstuhl, Skoliose und Prothese selbstverständlich erwähnen. Ausglühen nur als Film oder Lehrerversuch.

## Bilder

Eingebaut: sieben Fotos in `src/assets/sims/skelett` (Liste in `docs/BILDER.md`), weitere Wünsche in Runde 259. skelettmodell in 1, knochen-laengsschnitt in 2, wirbelsaeule in 3, katzenskelett und vogelskelett in 5. knochen-laengsschnitt hat zwei gleiche Enden wie ein Comic-Knochen: nur als Schema für dichte und schwammige Zonen. wirbelsaeule ist unten vom Becken verdeckt und die Krümmung schwach: Kreuzbein zeichnen. Anzahl der Wirbel auf Fotos nicht zählen lassen. Vorhanden: roentgenbild-hand (`roentgen`) in 1, rucksack (`handlungsreisender`) in 4. Titelbild geliefert (P62).
