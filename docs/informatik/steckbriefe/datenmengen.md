# Bit, Byte und Datenmengen (datenmengen) – normal

Klassenstufen: 5–11 (im Plan 5–9; SL E1.2 und TH Q4.2 liegen ab Klasse 11) · Länder: BW 7.1; MV 9.3; NI S2.2; NW IF1.1; RP LT3; SL 7.1.3, E1.2; SH D2; SN 7.1; ST 9.2.1; TH 2.1.3, Q4.2 (aus `docs/INFORMATIK-PLAN.md`) · Baut auf `binaerzahlen` auf, ergänzt `pixelgrafik` und `zeichencodierung`.

## Lernziele

1. Datenmengen von Text, Bild, Ton und Video berechnen und den Rechenweg erklären.
2. Einheiten umrechnen: 8 Bit = 1 Byte, kB/MB/GB mit 1000, KiB/MiB/GiB mit 1024.
3. Größenordnungen schätzen und Dateien nach Größe ordnen.
4. Die Dauer einer Übertragung aus Datenmenge und Bitrate berechnen; Mbit/s und MB/s unterscheiden.

## Vereinbarungen

- 1 kB = 1000 Byte, 1 KiB = 1024 Byte. Beide stehen immer getrennt da.
- Text: 1 Byte je Zeichen (ASCII). Bild, Ton und Video zuerst unkomprimiert, ohne Dateikopf.
- „Komprimiert“ rechnet mit festen, gerundeten Faktoren: Text 1 : 3, Bild 1 : 10, Ton 1 : 10, Video 1 : 200. Das sind Richtwerte und stehen so dabei.
- Übertragung mit voller Bitrate von Anfang bis Ende.
- Typische Größen sind gerundete, erfundene Beispiele.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Doppelte Breite und doppelte Höhe, also doppelt so viel Speicher.“ | „Speicherbedarf“: Beide Faktoren verdoppeln, es wird viermal so viel. |
| „Mit 100 Mbit/s lade ich 100 MB in einer Sekunde.“ | „Übertragung“: 100 Mbit/s sind 12,5 MB/s, für 100 MB vergehen 8 Sekunden. |
| „Auf meinem Stick fehlen Gigabyte.“ | „Einheiten“: 64 GB sind 59,6 GiB, dieselben Bytes in einer anderen Einheit. |
| „Ein Buch braucht mehr Speicher als ein Foto, es steht ja mehr drin.“ | „Ordnen“ und „Speicher füllen“: Ein Foto ist größer als der Text eines Buches. |
| „Ein MB ist eine Million Bit.“ | „Einheiten“: Die Leiter zeigt Byte und Bit nebeneinander. |

## Ansichten (`mode`)

- `bedarf` – **Speicherbedarf:** Text, Bild, Ton oder Video einstellen, Faktoren antippen und verdoppeln.
- `einheiten` – **Einheiten:** Leiter von Byte bis TB und daneben von KiB bis TiB.
- `ordnen` – **Ordnen:** sechs Dateien von klein nach groß antippen.
- `dauer` – **Übertragung:** Wettlauf von vier Verbindungen mit Zeitraffer, vorher die Zeit schätzen.
- `voll` – **Speicher füllen:** Fotos, Lieder und Filme auf ein Gerät laden.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- 1 Seite mit 2000 Zeichen: 2 kB. 500 Seiten: 1 MB.
- 1920 × 1080 × 24 Bit = 49 766 400 Bit = 6 220 800 Byte ≈ 6,22 MB.
- 1 Minute Ton, 44 100 Hz, 16 Bit, stereo: 10 584 000 Byte ≈ 10,6 MB.
- 1 s Video, 1920 × 1080, 24 Bit, 25 Bilder je Sekunde: 155 520 000 Byte ≈ 156 MB.
- 1 TB = 0,909 TiB ≈ 931 GiB. 64 GB ≈ 59,6 GiB.
- 4 GB mit 16 Mbit/s: 2000 s = 33 min 20 s.

## Verwendete Kern-Bausteine

`fill`, `txt`, Tippflächen, `seededRandom`, Uhr.

## Bilder

11 Fotos aus anderen Simulationen übernommen, 6 neue und das Titelbild bestellt: Runde 57 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Echte Übertragungen schwanken und haben Zusatzdaten.
- Wie stark sich Daten komprimieren lassen, hängt vom Inhalt ab.
