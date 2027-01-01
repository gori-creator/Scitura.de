# Stammbäume beim Menschen (humangenetik) – Biologie Nr. 41, Entwurf

Klassenstufen: 9–13 · Voraussetzung: `mendel`, `meiose`. Verweise: `gentechnik`.

## Lernziele

1. Symbole in Stammbäumen lesen (Quadrat, Kreis, gefüllt = Merkmalsträger, Generationen, Personen nummeriert).
2. Den Erbgang durch Ausschluss bestimmen: autosomal oder X-chromosomal, dominant oder rezessiv.
3. Genotypen angeben, auch „A?“, wenn sie offen bleiben.
4. Wahrscheinlichkeiten für Kinder berechnen und deuten.
5. Ein Karyogramm ordnen und eine Trisomie erkennen.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Bei 25 % ist genau eines von vier Kindern betroffen. | „Wahrscheinlichkeit“: viele Familien mit vier Kindern auslosen. |
| Nach einem betroffenen Kind sinkt das Risiko. | Jedes Kind wird neu gelost. |
| Dominant heißt häufig. | Beispiele mit seltenen dominanten Merkmalen. |
| X-chromosomale Merkmale betreffen nur Männer. | Betroffene Töchter bei betroffenem Vater und Überträgerin. |
| Ein Stammbaum zeigt immer genau einen Erbgang. | Kleine Stammbäume lassen mehrere Erbgänge zu. |

## Ansichten (`mode`)

1. **Stammbaum lesen** (`lesen`; `bsp` Familie, `p` Person): drei Generationen, Person antippen: Geschlecht, Merkmal, Eltern, Kinder, Genotyp.
2. **Erbgang finden** (`erbgang`; `bsp` 1–6, `hyp` ad/ar/xd/xr): eine Hypothese wählen. Die Simulation setzt Genotypen ein und markiert die Stelle, an der sie scheitert, mit Begründung. Übrig bleiben die möglichen Erbgänge.
3. **Kinder auslosen** (`kinder`; `v`, `m` Genotypen, `n` Familien, `seed`): Kombinationsquadrat, Verteilung in Familien mit vier Kindern gegen die Rechnung (Binomialverteilung).
4. **X-Chromosom** (`xchrom`; `v`, `m`): Weitergabe über X und Y an Töchter und Söhne.
5. **Chromosomenbild** (`karyo`; `fall` 46,XX / 46,XY / 47,XX,+21 / 47,XY,+21 / 45,X / 47,XXY, `sort` 0/1): Chromosomen nach Größe ordnen, Abweichung finden.
6. **Alter und Trisomie 21** (`alter`; `a` 20–45): Häufigkeit je 1000 Geburten, als 1000 Punkte gezeigt.
7. **Üben** (`ueben`): mindestens 12 Aufgabenarten, zwei Niveaus. Aufgaben zum Erbgang nur mit Stammbäumen, die genau eine Lösung haben.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- Mukoviszidose (autosomal-rezessiv): 1 von 3300 bis 1 von 4800 Neugeborenen (Ärzteblatt), etwa jede 25. Person trägt ein verändertes Allel, ohne zu erkranken. Kind zweier Überträger: 25 % betroffen.
- Trisomie 21 nach Alter der Mutter: 20 Jahre etwa 1 : 1500 (AMBOSS, DocCheck), 35 Jahre etwa 1 : 360 (Fetal Medicine Foundation), 40 Jahre etwa 1 : 100, 45 Jahre etwa 1 : 30 (AMBOSS). Dazwischen glatte Kurve als Modell. Freie Trisomie etwa 95 % der Fälle.

**Noch zu prüfen:** Rot-Grün-Sehschwäche (X-chromosomal-rezessiv) etwa 8 % der Männer und 0,5 % der Frauen. Kontrolle im Hardy-Weinberg-Modell: q = 0,08, q² = 0,0064.

Rechenprobe: Vier Kinder, p = 0,25: 0 betroffen 31,6 %, 1: 42,2 %, 2: 21,1 %, 3: 4,7 %, 4: 0,4 %.

Erbgangsregeln: Zwei Eltern ohne Merkmal, Kind mit Merkmal: rezessiv. Ist dieses Kind eine Tochter: autosomal (X-chromosomal scheidet aus, weil der Vater es hätte). Zwei Eltern mit Merkmal, Kind ohne: dominant; ist das Kind eine Tochter, autosomal. Die Prüfung der Hypothesen rechnet das Modell durch vollständiges Einsetzen aller Genotypen; Neumutationen sind ausgeschlossen (sagen).

Beispiele für Merkmale: Mukoviszidose (ar), Albinismus (ar), Kurzfingrigkeit (ad), Rot-Grün-Sehschwäche und Hämophilie A (xr), Vitamin-D-resistente Rachitis (xd). Keine angeblichen Ein-Gen-Merkmale wie Zungenrollen oder angewachsene Ohrläppchen.

## Grenzen und Ton

Sachlich und ohne Wertung. „Merkmalsträger“ oder „betroffen“, nie „krank“ als Urteil, nie „leidet an“, nie „Risiko, ein behindertes Kind zu bekommen“. Menschen mit Trisomie 21 leben sehr verschieden; die Zahl der Chromosomen sagt nichts über den Wert oder den Charakter eines Menschen. Keine Empfehlung zu Untersuchungen. Lehrkräfte: Familien der Klasse nicht untersuchen lassen. Quadrat und Kreis sind Zeichen für die Vererbung über Geschlechtschromosomen und sagen nichts über das Geschlechtsempfinden.

## Bilder

Vorhanden: blutroehrchen. Bestellt (P54, P60), noch nicht da: speichelprobe, Titelbild. Bis dahin gezeichnete Ersatzgrafik an derselben Stelle.
