# Stickstoffkreislauf (stickstoffkreislauf) – Biologie Nr. 59, gebaut 02.01.2027

Klassenstufen: 9–13 · Voraussetzung: `nahrungsnetz` (Zersetzer). Verweise: `kohlenstoffkreislauf`, `gewaesser` (Algenblüte), Chemie `boden` und `nachhaltigkeit` (Ammoniak herstellen).

**Abgrenzung:** Minimumgesetz, Ertragskurve, Ionenaustausch und Nitrat beim Düngen stehen in `boden`. Hier geht es um die Bakterien, Knöllchen und die Bilanz eines Hofs über Jahre.

## Lernziele

1. Stationen nennen: Luft, Boden, Pflanze, Tier, Gewässer.
2. Fixierung, Ammonifikation, Nitrifikation und Denitrifikation mit Ausgangsstoff und Ergebnis beschreiben.
3. Erklären, warum Pflanzen in Stickstoffluft an Stickstoffmangel leiden können.
4. Die Partnerschaft von Klee und Knöllchenbakterien deuten.
5. Eine Stickstoffbilanz aufstellen und die Nitratbelastung daraus berechnen.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Pflanzen nehmen Stickstoff aus der Luft auf. | „Klee und Gras“: Gras bleibt ohne Nitrat klein, obwohl Luft da ist. |
| Bakterien im Boden sind Schädlinge. | „Bodenbakterien“: Ohne sie stockt der Kreislauf. |
| Gülle schadet nicht, sie ist ja natürlich. | „Acker“: Gezählt wird die Menge an Stickstoff, nicht die Herkunft. |
| Denitrifikation ist nur schlecht. | Sie entfernt Nitrat; dabei kann Lachgas entstehen. |

## Ansichten (`mode`)

1. **Reise eines Stickstoffatoms** (`reise`; `spur` Folge der Wege, höchstens 24): an jeder Station den nächsten Weg wählen oder würfeln; 7 Stationen, 13 Wege zu entdecken.
2. **Bodenbakterien** (`bakt`; `luft` Sauerstoff 0–20 %, Vorräte `nh`, `no`, `gas`): Boden belüften oder unter Wasser setzen, einen Tag oder eine Woche weiter.
3. **Klee und Gras** (`klee`; `t` Wochen, `topf`, `tipp` Vorhersage): acht Töpfe mit Kontrollen; vorher antippen, welche klein bleiben; Wurzel in der Lupe.
4. **Acker über Jahre** (`acker`; `f` Fruchtfolge, `d` Dünger, `zw` Zwischenfrucht, `regen` Sickerwasser): vier Felder, Zufuhr und Verbleib als Säulen, Nitrat gegen den Grenzwert. Klee bekommt keinen Dünger.
5. **Die ganze Erde** (`welt`; `an`, `proz` Tipp, `auf`): fünf Quellen, erst schätzen, dann aufdecken, einzeln abschaltbar.
6. **Üben** (`ueben`): zwölf Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- Fixierung weltweit, Millionen t N je Jahr: Land 58, Blitze etwa 5, Meer 140, zusammen 203; Mensch 210, davon Ammoniaksynthese 120 (Fowler 2013). Die übrigen 90 stehen als „Anbau und Verbrennung“ zusammen in der Simulation, weil ihre Aufteilung nicht belegt ist.
- Knöllchenbakterien: im Mittel etwa 100 kg N je Hektar und Jahr, je nach Pflanze und Ort 80 bis 300 (Lernhelfer, UFOP, agrarheute).
- Nitrifikation: NH₄⁺ + 1,5 O₂ → NO₂⁻ + H₂O + 2 H⁺ (Nitrosomonas); NO₂⁻ + 0,5 O₂ → NO₃⁻ (Nitrobacter) (Universität Göttingen). Denitrifikation bei Sauerstoffmangel: NO₃⁻ → NO₂⁻ → NO → N₂O → N₂.
- Trinkwasser: Grenzwert 50 mg Nitrat je L (Umweltbundesamt).

**Lehrbuchwissen, noch zu prüfen:** Luft enthält 78 % Stickstoff; das Enzym Nitrogenase verträgt keinen Sauerstoff, Leghämoglobin hält ihn niedrig.

**Rechnung Nitrat:** c in mg/L = 443 · Auswaschung in kg N/ha / Sickerwasser in mm (Formel auch in `boden`, gleiche Zahl benutzen).

**Modell Acker:** Überschuss = Dünger + Fixierung + 10 (aus der Luft) − Ernte; die Zwischenfrucht hält 20 kg fest; der Rest wird ausgewaschen. Probe 180 + 0 + 10 − 160 = 30 kg, 250 mm: 53,2 mg/L; mit Zwischenfrucht 10 kg: 17,7 mg/L. Verluste in die Luft fehlen im Modell.

**Modell Bakterien:** Nitrifikation ∝ Sauerstoff, Denitrifikation ∝ 1 − Sauerstoff/20 %, ab 20 % null. Modellwerte.

**Modell Klee:** Ohne Stickstoffquelle wächst eine Pflanze auf etwa ein Drittel; genau drei von acht Töpfen hungern. Mit Dünger bildet Klee ein Viertel der Knöllchen.

**Noch zu prüfen (Annahmen im Modell):** Tempo der Bakterien je Tag, Höchsternten (Weizen 160, Mais 180, Klee 80 kg N je Hektar), 20 kg durch die Zwischenfrucht, Größe der Mangelpflanzen, ein Viertel Knöllchen bei Dünger, Aufteilung 120 zu 90 beim Menschen.

## Grenzen und Ton

Landwirtschaft nicht beschuldigen: Ohne Stickstoff keine Ernte. Keine Ländernamen in den Lerntexten.

## Bilder

Eingebaut: 12 Fotos in `src/assets/sims/stickstoffkreislauf` (Liste in `docs/BILDER.md`). Boden, Bakterien, Töpfe, Gras und die Lupe sind gezeichnet. Der Mangelklee ist das umgefärbte Foto. `wurzelknoellchen` zeigt Klee mit vier statt drei Teilblättern; die Simulation schneidet nur den Wurzelteil aus. Nachbestellt in Runde 245. Titelbild bestellt (P61).
