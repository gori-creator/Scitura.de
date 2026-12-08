# Tenside (tenside) – Standard

Klassenstufen: 9–12 · Länder: 8 (V 4, W 4; aus CHEMIE-UEBERSICHT, typischer Jahrgang 10,5) · Niveau: Sek. I (Aufbau, Waschvorgang, hartes Wasser), Oberflächenspannung und kritische Mizellkonzentration als Vertiefung

Abgrenzung: Fette und Verseifung als Reaktion: `fette`. Zwischenmolekulare Kräfte allgemein: `zwischenmolekulare-kraefte`. Wasserstoffbrücken: `wasser`.

## Lernziele
1. Tensid-Moleküle als amphiphil beschreiben: hydrophober (lipophiler) Rest und hydrophile Kopfgruppe; Seife, Aniontenside, nichtionische und kationische Tenside unterscheiden.
2. Erklären, wie Tenside sich an der Wasseroberfläche anordnen, die Oberflächenspannung senken und oberhalb der kritischen Mizellkonzentration (CMC) Mizellen bilden.
3. Den Waschvorgang in Schritten beschreiben: Benetzen, Anlagern, Ablösen (Aufrollen), Dispergieren in Mizellen, Schutz vor Wiederanlagerung.
4. Begründen, warum Seife in hartem und in saurem Wasser schlecht wäscht (Kalkseife, Fettsäure) und synthetische Tenside nicht.

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Seife löst Fett auf wie ein Lösemittel.“** → Waschvorgang: Das Fett bleibt Fett, es wird als Tröpfchen von Tensiden umhüllt und abtransportiert.
2. **„Mehr Waschmittel wäscht immer besser.“** → Oberflächenspannung sinkt nur bis zur CMC; darüber entstehen nur weitere Mizellen.
3. **„Die Kopfgruppe zeigt ins Fett.“** → Teilchenbild: Schwänze ins Fett oder in die Luft, Köpfe ins Wasser.
4. **„Schaum zeigt Waschkraft.“** → Hartes Wasser: Erst wenn alle Calcium-Ionen als Kalkseife gefällt sind, schäumt Seife; der Schaum selbst wäscht nicht.

## Ebenen
- **Stoff:** Wasser mit Büroklammer, Schaum, Kalkseife-Flocken, Fettfleck auf Stoff.
- **Teilchen:** Tensid als Kopf-Schwanz-Modell, Anordnung an Oberfläche, Mizellen, Fetttröpfchen.
- **Symbol:** Strukturformeln, Gleichung zur Kalkseife, σ-c-Diagramm.

## Ansichten (mode)
1. **Aufbau** (`aufbau`) – Tensid `ten`: Seife, LAS, SDS, nichtionisch, kationisch; Formel, Kopf-Schwanz-Modell, Steckbrief.
2. **Oberfläche und Mizellen** (`oberflaeche`) – Konzentration `c` (SDS, 0–20 mmol/L): Teilchenbild, Büroklammer, σ-c-Diagramm mit CMC.
3. **Waschvorgang** (`waschen`) – Fortschritt `stp` (0–100 %), Abspielen `ab` (0/1, animiert).
4. **Hartes Wasser** (`haerte`) – Härte `hd` (0–25 °dH), Tensid `wt` (Seife/synthetisch), Zusatz `zs` (keiner/Essig).
5. **Üben** (`ueben`) – 12 Aufgabenarten.

## Interaktion
Regler für Konzentration, Fortschritt und Härte, Auswahl des Tensids, Abspielen-Schalter.

## Beispiele (presets)
Seife, Wasseroberfläche bei der CMC, Waschvorgang, Seife in hartem Wasser, Seife mit Essig, Üben.

## Aufgaben
Grundniveau: Kopf und Schwanz zuordnen, Anordnung an der Oberfläche, Waschschritte, Kalkseife. Erhöhtes Niveau: CMC, σ ablesen, Härte berechnen, Tensid-Arten, Weichspüler.

## Prüfwerte (von Hand gerechnet)
| Größe | Wert | Quelle |
|---|---|---|
| σ(Wasser, 20 °C) | 72,8 mN/m | Tabellenwert |
| SDS: CMC | 8,2 mmol/L | Literatur (25 °C) |
| Szyszkowski σ = σ₀ − B·ln(1 + c/a), a = 0,1 mmol/L, B = 7,65 mN/m | σ(CMC) = 72,8 − 7,65·ln 83 = 39,0 mN/m | Modell; B = R·T·Γ_max mit Γ_max ≈ 3,1 µmol/m² |
| 1 °dH | 0,1783 mmol/L Erdalkali-Ionen | Definition |
| 0,5 mmol Seife in 100 mL, 2 Seifen-Anionen je Ca²⁺ | verbraucht bei 14,0 °dH | 0,5/(2·0,01783) |
| Härtebereiche (Wasch- und Reinigungsmittelgesetz) | weich < 1,5 mmol/L (8,4 °dH), mittel bis 2,5 mmol/L (14 °dH), hart darüber | WRMG |

## Verwendete Kern-Bausteine und Tabellenwerte
`drawTestTube`, `drawBeaker`, `readAtomColors`, `mixColor`; keine neuen Kern-Bausteine.

## Modellgrenzen, die genannt werden
σ-Kurve vereinfacht (Szyszkowski bis zur CMC, danach konstant); Büroklammer-Grenze 50 mN/m ist ein Modellwert; Mizellen gezeichnet mit wenigen Molekülen (real etwa 60); Schaumhöhe qualitativ.

## Bilder
Keine Fotos in der Simulation: alle Szenen hängen von Reglern ab und sind gezeichnet. Titelbild über die Wunschliste (Runde 17).
