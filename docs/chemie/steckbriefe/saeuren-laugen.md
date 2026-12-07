# Saure und alkalische Lösungen, Indikatoren (saeuren-laugen) – Standard

Klassenstufen: 8–9 · Thema `saeuren-und-basen` · Niveau: Sek. I, Zehnerschritte des pH-Werts als erhöhtes Niveau

Abgrenzung: Der pH-Wert als Logarithmus (`ph-wert`), Säurestärke und Puffer sind Oberstufe. Die Neutralisation folgt als eigene Simulation (Nr. 62).

## Lernziele
1. Lösungen mit Indikatoren als sauer, neutral oder alkalisch einordnen.
2. Die Farben von Universalindikator, Rotkohlsaft, Lackmus, Bromthymolblau und Phenolphthalein kennen und ihre Grenzen nennen (Phenolphthalein unterscheidet nicht sauer und neutral).
3. Die pH-Skala von 0 bis 14 lesen.
4. Oxonium-Ionen als Ursache saurer und Hydroxid-Ionen als Ursache alkalischer Lösungen nennen.
5. Ätzende Lösungen am Gefahrensymbol GHS05 erkennen.
6. Eine pH-Stufe als Faktor 10 deuten (erhöhtes Niveau).

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Farblos mit Phenolphthalein heißt sauer.“** → Wasser und Kochsalzlösung bleiben auch farblos; Aufgabe „phph“.
2. **„Alles Saure ist gefährlich, alles Alkalische harmlos.“** → Natronlauge und Kalkwasser tragen GHS05; Zitronensaft nicht.
3. **„Salzlösungen sind immer sauer oder alkalisch.“** → Kochsalzlösung ist neutral.
4. **„Verdünnen macht eine Säure neutral oder alkalisch.“** → Aufgabe „dilute“: pH steigt nur um 1 je Zehnfach-Verdünnung.
5. **„pH 2 ist doppelt so sauer wie pH 4.“** → Aufgabe „tenfold“: 100-mal so viele H₃O⁺-Ionen.

## Ebenen
- **Stoff:** Flasche mit Etikett, fünf Reagenzgläser mit Indikator, Farbtabelle.
- **Teilchen:** Lupe mit Wassermolekülen, H₃O⁺, OH⁻ und Gegenionen (Anzahl nicht maßstabsgetreu: 1 + 2 · |7 − pH|).
- **Symbol:** Gleichung der Ionenbildung, pH-Skala.

## Ansichten (mode)
1. **Lösungen testen** (`testen`) – Lösung `probe` (12), pH anzeigen `zeigen` (0/1).
2. **Indikatoren im Vergleich** (`tabelle`) – Farbbänder pH 0–14, Umschlagbereiche gestrichelt, Strich bei `probe`.
3. **Was macht sauer, was alkalisch?** (`teilchen`) – `probe`.
4. **Üben** (`ueben`) – 12 Aufgabenarten.

## Prüfwerte (tests/saeuren-laugen.test.ts)
| Größe | Wert |
|---|---|
| Einordnung | sauer bis Mineralwasser (pH 5), neutral Wasser/Kochsalz, alkalisch ab Natron (8,5) |
| ätzend (GHS05) | Salzsäure, Kalkwasser, Natronlauge |
| Phenolphthalein | farblos bis pH 8,2, pink ab pH 10 |
| Lackmus | rot bei pH 2,8, blau bei pH 10 |
| Ionen im Bild | pH 7: je 1; pH 1: 13 H₃O⁺ |

## Quellen und Konventionen
- Umschlagbereiche von Lackmus, Bromthymolblau und Phenolphthalein aus den Indikatordaten des Chemie-Kerns.
- Universalindikator und Rotkohlsaft als Farbstufen (vereinfacht, je nach Hersteller bzw. Kohl verschieden).
- pH-Werte der Alltagsstoffe als typische Richtwerte.

## Bilder (Abschnitt 4.1)
Keine Fotos: Flasche, Reagenzgläser und Teilchen sind gezeichnet, weil sich Farben und Inhalte mit der Lösung ändern.
