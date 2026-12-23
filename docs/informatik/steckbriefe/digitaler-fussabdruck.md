# Energie und CO₂ digitaler Systeme (digitaler-fussabdruck) – normal

Klassenstufen: 7–13 · Länder: HE T1.3; RP IMG.1; SL 7.2.4; SH I1; SN GK1 (aus `docs/INFORMATIK-PLAN.md`) · Voraussetzung: Rechnen mit Dezimalzahlen und Prozenten, Watt und Kilowattstunde als Einheiten (werden kurz erklärt).

## Lernziele

1. Aus Leistung und Zeit den Stromverbrauch und daraus die Emissionen abschätzen.
2. Herstellung und Nutzung eines Geräts vergleichen und die Rolle der Nutzungsdauer erklären.
3. Beim Streaming die Anteile von Gerät, Router, Datennetz und Rechenzentrum unterscheiden.
4. Angaben aus Studien beurteilen: Annahmen suchen, Jahr und Systemgrenze beachten, Widersprüche erklären.
5. Eine eigene Abschätzung mit sichtbaren Annahmen aufstellen und wirksame von wenig wirksamen Maßnahmen trennen.

## Quellen

Alle Werte stehen mit Quelle in `data.ts`. Am 23. Dezember 2026 im Original gelesen:

- **Öko-Institut 2020:** J. Gröger, Digitaler CO₂-Fußabdruck, Datensammlung. Tabelle 3-1 bis 3-4 und 5-1 (Geräte: Herstellung, Leistung, Nutzungsdauer), Tabelle 4-1 und 5-2 (Datennetz, Speicher), Kapitel 6.1 und 6.2 (Fallbeispiele). `https://www.oeko.de/fileadmin/oekodoc/Digitaler-CO2-Fussabdruck.pdf`
- **Umweltbundesamt 2020:** Hintergrundinformationen, Klimawirkung von Videostreaming & Co., Stand 7. September 2020 (Rechenzentrum 1,45 g je Stunde, Netze, Datenmengen). `https://www.umweltbundesamt.de/system/files/medien/2546/dokumente/factsheet_klimawirkung_video-streaming.pdf`
- **Umweltbundesamt 2026:** Climate Change 16/2026, Strommix 1990–2025 (CO₂-Emissionsfaktor Strommix, 2024 vorläufig, 2025 geschätzt). `https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-03/16_2026_CC.pdf`

## Vereinbarungen

- Strom in kWh = Leistung in W · Stunden : 1000. Emissionen = kWh · Strommix in g je kWh. Voreinstellung 344 g (2025, geschätzt); die Studie rechnet mit 468 g (2018).
- Herstellung wird gleichmäßig auf die Jahre der Nutzung verteilt. Der deutsche Strommix ändert sie nicht.
- Eine Stunde Streaming: Rechenweg wählbar. Umweltbundesamt: feste Werte für HD mit 2 GB je Stunde, von uns proportional zur Datenmenge umgerechnet (eigene Annahme). Öko-Institut: 0,052 kWh je GB und 4 W, mobil 0,2 (4G) bzw. 1 (3G) kWh je GB zusätzlich; Rechenzentrum nicht enthalten, kein Wert für 5G.
- Gerät und Router rechnen immer mit den Leistungen des Öko-Instituts.
- Die Emissionen stehen kurz als CO₂; gemeint sind CO₂-Äquivalente, soweit die Quelle sie angibt. Der Strommix zählt nur CO₂ der Stromerzeugung, ohne Vorketten.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Digitales verbraucht nichts, es ist ja nur Software. | Jede Stunde Streaming braucht Gerät, Router, Netz und Rechenzentrum; jede Zeile hat eine Zahl. |
| Beim Handy ist das Laden das Problem. | Gerät: 11 kWh im Jahr sind wenig, die Herstellung überwiegt bei Weitem. |
| Beim Streamen verbraucht vor allem das Rechenzentrum. | Eine Stunde: Beim großen Fernseher überwiegt das Gerät. |
| Ein neues, sparsames Gerät ist immer besser. | Gerät: Jede Neuanschaffung ist eine Stufe in der Kurve. |
| Alte Mails und Fotos löschen rettet das Klima. | Mein Jahr: 10 GB in der Cloud sind rund 1 kg im Jahr, ein Fernseher über 200 kg. |
| Eine Zahl aus einer Studie ist die Wahrheit. | Zwei seriöse Quellen unterscheiden sich beim Datennetz um etwa das Zwanzigfache. |

## Ansichten

1. **Eine Stunde Streaming** (`hd`, `hn`, `hq`, `hs`, `hp`): Gerät, Netz, Datenmenge, Quelle, Herstellung mitzählen.
2. **Gerät: Herstellung und Nutzung** (`gd`, `gh`, `gy`, `gz`): Summe über zwölf Jahre für zwei Nutzungsdauern.
3. **Strommix** (`my`): Emissionen je kWh seit 1990 und ihre Wirkung.
4. **Mein digitales Jahr** (`jd`, `jw`): eigene Annahmen für Geräte und Dienste.
5. **Üben** (`qn`, `qa`): zwölf Aufgabenarten auf zwei Niveaus.

Gemeinsam: `mx` (Strommix in g je kWh).

## Prüfwerte

- Durchschnitt mit 468 g je kWh: Herstellung 447 kg, Nutzung 292 kg, zusammen 739 kg (Studie, Kapitel 6.1).
- Intensive Nutzung: 525 + 346 + 138 = 1009 kg (Studie, Kapitel 6.2).
- Fernsehen 3,5 Stunden täglich per Stream: Datenübertragung 65 kg im Jahr (Kapitel 6.4).
- HD-Stunde nach Umweltbundesamt: Glasfaser 2 g, VDSL 4 g, 5G 5 g, 4G 13 g, 3G 90 g.

## Grenzen

Entwurf: Die Quellen sind von 2020 und 2026, Geräte und Netze ändern sich. Herstellungswerte sind gerundete Orientierungswerte aus verschiedenen Ökobilanzen, Entsorgung fehlt. Der Bau von Netzen und Rechenzentren ist nicht enthalten, ebenso Anwendungen der künstlichen Intelligenz. Wasser, Rohstoffe und Arbeitsbedingungen werden nur im Text angesprochen.

## Bilder

10 Fotos aus anderen Simulationen übernommen, 12 neue und das Titelbild bestellt: Runde 72 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
