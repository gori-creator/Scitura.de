# Qualitätsmaßstäbe Chemie (Entwurf)

Stand: 06.12.2026, Entwurf der Leitung, von der Projektleitung noch freizugeben.
Gilt für **jede** Chemie-Simulation, egal welche Sitzung sie baut. Ergänzt (ersetzt nicht) `QUALITAETSSICHERUNG.md` (Ablauf, Screenshot-Runden, Abnahme) und `AUFTRAG.md` (was eine Simulation enthält).

Grundsatz: Chemie startet später als Mathe und Physik, soll aber **von Anfang an besser** sein. Eine Chemie-Simulation ist erst fertig, wenn eine Chemielehrkraft sie ohne Einschränkung im Unterricht und in der Oberstufe einsetzen würde. Die Simulationen, die Herr Thieme genannt hat, sind **Schwerpunkt-Simulationen** und müssen noch einmal deutlich darüber liegen.

---

## 1. Messbare Mindestmaße

Vergleichswerte: die 164 vorhandenen Simulationen (Stand 06.12.2026). Code = alle `.ts` im Simulationsordner.

| | Mathe/Physik heute | **Chemie Standard** | **Chemie Schwerpunkt** |
| --- | --- | --- | --- |
| Code | Median 2.101, oberes Drittel ab ~2.540 Zeilen | **≥ 2.550** (oberes Drittel) | **≥ 2.850** (oberes Viertel) |
| Tests `tests/<id>*.test.ts` | Median 194, oberes Viertel ab ~255 | **≥ 250** | **≥ 330** |
| Lernmaterial DE | Median 119 | **≥ 125**, EN vollständig | **≥ 140**, EN vollständig |
| Ansichten (`mode`) | häufig 2–4 | **≥ 3** | **≥ 4** |
| Beispiele (`presets`) | alle haben welche | **≥ 6** | **≥ 8** |
| Aufgaben (Aufgabenmodus) | 45 von 164 | **Pflicht**, ≥ 6 Aufgaben, zwei Niveaus | **Pflicht**, ≥ 10 Aufgaben, zwei Niveaus |

Die Zeilenzahl ist eine **Folge** von Tiefe, kein Ziel. Aufblähen gilt als Mangel: keine kopierten Blöcke, kein toter Code, keine künstlich zerlegten Funktionen. Die Leitung prüft das bei der Abnahme stichprobenartig. Reicht eine Simulation trotz vollständigem Steckbrief (Abschnitt 7) nicht an das Maß heran, ist meist der Steckbrief zu dünn: dann Ansichten oder Aufgaben ergänzen, nicht Code strecken.

## 2. Fachliche Richtigkeit

### 2.1 Formeln und Reaktionsgleichungen
- Jede angezeigte Reaktionsgleichung ist **ausgeglichen**: Atombilanz und Ladungsbilanz werden für **jede** Gleichung im Test automatisch geprüft (eine Hilfsfunktion zählt Atome und Ladungen, Abschnitt 6).
- Zustandsangaben (s), (l), (g), (aq), wo der Lehrplan sie verlangt; in der Oberstufe immer.
- Echte Hoch- und Tiefstellung (H₂O, SO₄²⁻, Na⁺), nie „H2O“ oder „SO4 2-“. Ladung hinter der Zahl: ²⁻, nicht ⁻². Pfeile: → für Reaktion, ⇌ für Gleichgewicht, ⇄ nur wenn ein Land es so schreibt.
- Namen nach IUPAC, gebräuchliche Namen in Klammern, wo die Lehrpläne sie nutzen (Essigsäure/Ethansäure).

### 2.2 Größen, Einheiten, Werte
- Formelzeichen wie in den Lehrplänen: n, m, M, c, V, ΔᵣH, ΔᵣS, ΔᵣG, K_c, K_S/pK_S, E°, U. Abweichende Bezeichnungen einzelner Länder (z. B. K_a statt K_S) nennt das Lernmaterial.
- Einheiten immer dabei; kJ und J nie vermischen (ΔG = ΔH − T·ΔS: ΔS in J/(mol·K) **umrechnen** und das sichtbar machen).
- Standardbedingungen: 25 °C (298,15 K) und 1 bar. Wo Länder 1013 hPa schreiben, einheitlich bleiben und im Lernmaterial erwähnen.
- Gerundet wird erst in der Anzeige, mit sinnvoll vielen geltenden Ziffern (`formatSig`), nicht „0,10000 mol/L“.
- **Tabellenwerte** (molare Massen, Elektronegativitäten, pK_S, E°, ΔfH°, S°) stehen in **einer** gemeinsamen Datentabelle mit Quelle (Abschnitt 6). Jeder verwendete Wert wird im Test einmal gegen den Lehrbuchwert geprüft. Verschiedene Simulationen dürfen sich nie widersprechen.
- **Tabellenwerte nach IQB-Formelsammlung (seit 09.12.2026):** Wo die „Mathematisch-naturwissenschaftliche Formelsammlung“ des IQB (Abiturstandard der meisten Länder) einen Wert nennt (Konstanten, pK_S/pK_B, E°, Indikator-Umschlagbereiche, Dichten, Wärmekapazitäten, Schmelz-/Siedetemperaturen, Schallgeschwindigkeiten, Austrittsarbeiten u. a.), gilt **dieser** Wert. Andere Quellen (CRC, Harris) nur für Werte, die dort fehlen. Im Code-Kommentar die Quelle nennen. Das PDF selbst nie ins Repo legen, nur Werte übernehmen. Ändert sich ein Tabellenwert, alle Aufgaben und Lösungen im Lernmaterial (DE und EN) nachrechnen.

### 2.3 Exakt rechnen, Näherungen nur als Näherungen
- **pH-Werte** aus der vollständigen Ladungs- und Stoffbilanz (numerisch, einschließlich Autoprotolyse des Wassers), nicht nur aus Faustformeln. Die Schulformeln (z. B. pH = ½(pK_S − lg c)) gibt es zusätzlich als eigene Anzeige **mit Gültigkeitsgrenze**: Die Simulation zeigt, wann die Näherung versagt.
- **Gleichgewichte** über das Massenwirkungsgesetz exakt lösen (Nullstelle), Le Chatelier als Folge davon, nicht als Regel „eingebaut“.
- **Kinetik** numerisch integrieren (RK4 oder genauer) und gegen die analytische Lösung testen (0., 1., 2. Ordnung, Halbwertszeit).
- **Elektrochemie:** Nernst-Gleichung mit RT/F; die Schulform mit 0,059 V bei 25 °C stimmt damit überein (Test). Vorzeichenkonvention Anode/Kathode für galvanische Zelle und Elektrolyse getrennt und richtig.
- **Energetik:** Satz von Hess, ΔG = ΔH − T·ΔS, Zusammenhang ΔG° = −RT·ln K bzw. −zFE°, jeweils mit Test über mehrere Wege, die auf denselben Wert führen müssen.

### 2.4 Modelle und ihre Grenzen
- Jede Simulation sagt, **welches Modell** sie zeigt (Teilchenmodell, Dalton, Kern-Hülle, Schalenmodell, Elektronenpaarabstoßung, Orbitalmodell nur, wo Lehrpläne es verlangen) und wo es aufhört. Kein Modell als „die Wirklichkeit“.
- Konzentrationen statt Aktivitäten: einmal benennen, nicht verschweigen.
- Mechanismus-Pfeile sind Elektronenpaar-Pfeile (voller Kopf), Radikale Halbpfeile. Teilladungen δ+/δ− und Zwischenstufen sind fachlich korrekt.

### 2.4a Skelettformel: kein unsichtbares C-Atom

In der Skelettformel (Strichformel) sitzt an jedem Knick und an jedem Linienende ein C-Atom. Eine Kette ist deshalb ein **Zickzack mit etwa 120°**, nie ein gerader Strich; ein verzweigtes C steht als „Y“ (zwei Kettennachbarn unten links und rechts, Gruppe senkrecht oben). Ausnahme: sp-Kohlenstoff (Alkine, Allene) ist linear. Die Strukturformel (Lewis mit H) darf die gerade, rechtwinklige Lage behalten; für die Skelettformel eigene Koordinaten verwenden (Beispiele: `zigzagAtoms` in oxidation-alkohole, `zigzagFrame` in carbonsaeuren, `skeletalAtoms` in isomerie). Prüffunktion `skeletalIssues(mol)` im Chemie-Kern; `tests/skelettformel-zickzack.test.ts` prüft alle Simulationen mit Skelettformel. Neue Moleküldaten, die als Skelettformel erscheinen können, dort eintragen.

### 2.5 Sicherheit
- Keine Anleitung, die über Schulversuche hinausgeht. Gefährliche Stoffe nur in dem Zusammenhang, in dem sie im Lehrplan stehen.
- Wo ein Versuch gezeigt wird, steht der passende Sicherheitshinweis (Schutzbrille, Abzug), Gefahrenpiktogramme als **eigene Zeichnung** im GHS-Stil.
- Die Simulation ersetzt keinen Realversuch; das Lernmaterial empfiehlt den echten Versuch, wo er in der Schule möglich ist.

## 3. Didaktik

### 3.1 Drei Ebenen verbinden
Chemie wird auf drei Ebenen gedacht: **Stoffebene** (was man sieht: Farbe, Gas, Niederschlag, Messwert), **Teilchenebene** (Atome, Ionen, Moleküle) und **Symbolebene** (Formeln, Gleichungen, Diagramme). Jede Chemie-Simulation zeigt **mindestens zwei** davon **gleichzeitig und gekoppelt**: Ändert man etwas, ändert sich alles im selben Moment. Schwerpunkt-Simulationen zeigen alle drei.

### 3.2 Fehlvorstellungen gezielt angehen
Im Steckbrief stehen **mindestens drei typische Schülerfehlvorstellungen** zum Thema, und die Simulation ist so gebaut, dass man sie **sieht und widerlegt**. Beispiele:
- „Im Gleichgewicht ist die Reaktion zu Ende.“ → Hin- und Rückreaktion laufen sichtbar weiter, gleiche Raten.
- „Am Äquivalenzpunkt ist der pH immer 7.“ → schwache Säure: Äquivalenzpunkt im Basischen.
- „Durch die Salzbrücke fließen Elektronen.“ → dort wandern Ionen, Elektronen nur im Draht.
- „Ein Katalysator verschiebt das Gleichgewicht.“ → nur schneller dort.
- „Exotherme Reaktionen laufen immer freiwillig ab.“ → ΔG entscheidet, Temperaturabhängigkeit sichtbar.
Das Lernmaterial nennt diese Vorstellungen im Abschnitt für Lehrkräfte.

### 3.3 Vermuten vor Zeigen
Wo es passt, gibt es einen **Vorhersage-Schritt**: erst schätzen (Kurve skizzieren, Farbe wählen, Richtung angeben), dann auflösen. Im Aufgabenmodus mindestens eine Aufgabe dieser Art.

### 3.4 Experiment realistisch
- Glasgeräte und Aufbauten maßstäblich und im einheitlichen Stil (Abschnitt 4). Ablesen wie im Labor: Bürette mit Meniskus, Thermometer, pH-Meter, Spannungsmessgerät.
- Messwerte optional mit **realistischer Streuung** (Schalter, Startwert aus), damit Auswertung und Fehlerbetrachtung geübt werden können. Die Streuung ist reproduzierbar (`seededRandom`, Bildtests).
- Indikatoren mit echten Umschlagbereichen und Farben.

### 3.5 Zwei Niveaus
Die Lehrpläne trennen Sek I, grundlegendes und erhöhtes Niveau. Jede Simulation hat eine **einfache Ansicht** für den ersten Kontakt und eine **vertiefte** für die Oberstufe bzw. den Leistungskurs. Der Aufgabenmodus hat Aufgaben auf beiden Niveaus.

### 3.6 Für die Lehrkraft
Startzustand zeigt sofort das Wesentliche (Beamer, 30 Sekunden). Jedes Beispiel ist per Link teilbar und im Lernmaterial verlinkt. Das Lernmaterial nennt den Lehrplanbezug je Land aus `docs/lehrplaene/CHEMIE-UEBERSICHT.md`.

## 4. Einheitliches Aussehen aller Chemie-Simulationen

- **Atomfarben** im üblichen Schema (C dunkelgrau, H weiß/hellgrau, O rot, N blau, Cl grün, S gelb, Na violett …) als Theme-Farben, im Dunkelmodus angepasst. Nie feste Farbwerte in der Simulation (Regel aus `CLAUDE.md`).
- **Teilchengrößen** qualitativ richtig (Kation kleiner als Atom, Anion größer).
- **Moleküle** einheitlich gezeichnet: Strukturformel, Skelettformel, Kalottenmodell, Kugel-Stab-Modell, aus **einem** gemeinsamen Zeichenbaustein.
- **Laborgeräte** (Becherglas, Erlenmeyerkolben, Bürette, Stativ, Elektroden, Salzbrücke, Thermometer, pH-Meter) aus gemeinsamen Zeichenbausteinen; Vorbild ist `drawLabStand`.
- Teilchenbewegung weich und physikalisch plausibel (Geschwindigkeit wächst mit der Temperatur), reproduzierbar für Bildtests.

### 4.1 Bilder: so viel wie möglich (Entscheidung der Projektleitung vom 07.12.2026)

Wie in Mathe und Physik bekommt **jede Chemie-Simulation eine Bilderliste**. Grundsatz: Alles, was als Foto besser aussieht, wird als Bild geplant; gezeichnet wird nur, was sich in der Simulation verändert oder gemessen wird.

**Als Bild (Foto, fotorealistisch):**
- Geräte und Gegenstände, die sich nicht verändern: Stativ mit Klemme, Magnetrührer, Gehäuse von pH-Meter, Leitfähigkeitsmessgerät, Voltmeter und Netzgerät, Brenner, Thermometer, Kalorimeter, Elektroden und Metallbleche, Batterien, Akkus, Brennstoffzelle
- Stoffe und Alltagsgegenstände: Kristalle, Pulver, Metalle, Rost, Kalk, Kunststoffteile, Lebensmittel, Waschmittel
- Industrie und Umwelt: Haber-Bosch-Anlage, Hochofen, Kläranlage, Autoabgase, Meer und Atmosphäre als Hintergrund
- Hintergründe: Labortisch, Abzug, Tafel
- Vorschaubild (Titelbild) der Simulation

**Gezeichnet (bleibt Code):**
- Moleküle, Strukturformeln, Teilchen, Ionen, Elektronen, Orbitale, Reaktionsmechanismen
- alles, was sich ändert: Füllstände, Farben von Lösungen, Gasblasen, Niederschläge, Skalen und Anzeigewerte, Zeiger, Ablesungen
- Kurven, Diagramme, Energieprofile, Periodensystem
- Glasgeräte mit Inhalt (Becherglas, Kolben, Bürette): Glas und Flüssigkeit gezeichnet, weil sich Füllstand und Farbe ändern. Ein Foto ist nur möglich, wenn es als **leerer, freigestellter Glaskörper** über die gezeichnete Flüssigkeit gelegt werden kann; das im Steckbrief begründen.

**Mischform** (am häufigsten): Foto für das Gerät, gezeichnete Ebene darüber für den veränderlichen Teil, z. B. Foto des pH-Meters mit gezeichneter Ziffernanzeige, Foto des Magnetrührers mit gezeichnetem Rührfisch, Foto der Batterie mit gezeichneten Teilchen im Schnitt.

**Ablauf:**
1. Die Bilderliste steht im Steckbrief (Abschnitt 7, Zeile „Bilder“): Schlüssel, Datei, Größe, deckend oder transparent, was gezeichnet darüberliegt.
2. Jedes Bild in `images` deklarieren und mit Prompt in `docs/BILDER.md` eintragen (eigener Abschnitt je Simulation unter „Chemie“, Regeln oben in der Datei). Der Prompt beschreibt den Gegenstand ohne Schrift, Marken und Skalen-Ziffern (die zeichnet die Simulation).
3. **Immer eine gezeichnete Ersatzgrafik**: Solange das Bild fehlt (`ctx.images.get(key)` liefert `null`), muss die Simulation vollständig und ordentlich aussehen. Die Bilder werden laufend erzeugt: Jedes neue Bild steht sofort in `docs/BILDER-WUNSCHLISTE.md`, Runde 16 · Chemie (laufend); die Simulation wartet nicht darauf.
4. Wiederkehrende Geräte (Stativ, Magnetrührer, pH-Meter …) einmal als gemeinsames Bild planen: Prompt und Größe aus einer früheren Chemie-Simulation übernehmen, damit alle Simulationen dasselbe Gerät zeigen.

## 5. Abnahme (zusätzlich zu `QUALITAETSSICHERUNG.md` Abschnitt 5)

1. **Fünf Werte nachrechnen** statt drei, davon mindestens einer aus einer Tabelle und einer aus einer Rechnung über mehrere Schritte (z. B. pH am Halbäquivalenzpunkt = pK_S; ΔG aus ΔH und ΔS; E aus Nernst).
2. **Gleichungsprüfung:** Der Bilanztest deckt alle angezeigten Gleichungen ab (inkl. Aufgaben).
3. **Fachliche Zweitprüfung:** Die Leitung prüft Begriffe und Darstellungen gegen mindestens zwei Lehrpläne aus verschiedenen Ländern (Übersicht) und gleicht Abweichungen im Lernmaterial ab.
4. **Fehlvorstellungen:** Für jede der drei Fehlvorstellungen aus dem Steckbrief gibt es einen Screenshot, der die Widerlegung zeigt.
5. **Mindestmaße** aus Abschnitt 1 mit Zahlen im Pull Request.

## 6. Gemeinsamer Chemie-Kern (vor der ersten Simulation bauen)

Damit Werte, Formeln und Aussehen überall gleich sind, entsteht **vor** der ersten Simulation ein Kern (Bau durch eine Sitzung im Auftrag der Leitung, Abnahme durch die Leitung) unter `src/sim-core/chem/` (Simulationen dürfen nur aus `src/sim-core` importieren):

- **Elementdaten:** Symbol, Name DE/EN, Ordnungszahl, molare Masse, Elektronegativität, Schalenbesetzung, Gruppe/Periode, Atom- und Ionenradius (qualitativ).
- **Formel-Werkzeug:** Formel lesen („Ca(OH)₂“), molare Masse, Atomzählung, **Bilanzprüfung** für Gleichungen, Ausgabe mit Hoch-/Tiefstellung.
- **Datentabellen mit Quellenangabe:** pK_S-Werte, Normalpotentiale, ΔfH°, S°, Indikatoren (Umschlagbereich, Farben).
- **Rechenbausteine:** pH aus Ladungsbilanz (beliebige Säure-Base-Gemische), MWG-Löser, Kinetik-Integrator, Nernst.
- **Zeichenbausteine:** Atome/Ionen, Moleküle (Struktur-, Skelett-, Kalotten-, Kugel-Stab-Darstellung), Laborgeräte, Gefahrenpiktogramme, Energiediagramm.
- Alles mit eigenen Tests; Werte gegen Lehrbuchtabellen.

Aufwand grob: ein bis zwei Arbeitstage. Er spart danach bei jeder Simulation Zeit und verhindert Widersprüche.

## 7. Steckbrief vor dem Bau (Pflicht)

Vor jeder Chemie-Simulation schreibt die bauende Sitzung einen Steckbrief in `docs/chemie/steckbriefe/<id>.md` und pusht ihn als ersten Commit des Pull Requests. Seit 06.12.2026 wird danach **ohne Warten** gebaut; die Leitung prüft Steckbrief und Simulation zusammen (`docs/agenten/AUFTRAG-CHEMIE-SITZUNG.md`).

```
# <Titel> (<id>) – Standard | Schwerpunkt
Klassenstufen: … · Länder: … (aus CHEMIE-UEBERSICHT) · Niveau: Sek I / gA / eA
Lernziele (3–5): …
Fehlvorstellungen (≥ 3) und wie die Simulation sie widerlegt: …
Ebenen: Stoff … / Teilchen … / Symbol …
Ansichten (mode): … (je ein Satz)
Interaktion: was zieht/tippt man, welche Regler
Beispiele (presets): …
Aufgaben: Grundniveau … / erhöhtes Niveau …
Prüfwerte (von Hand gerechnet, mit Quelle): …
Verwendete Kern-Bausteine und Tabellenwerte: …
Modellgrenzen, die genannt werden: …
Bilder (Abschnitt 4.1): Schlüssel, Datei, Größe, deckend/transparent, was gezeichnet darüberliegt
```

## 8. Arbeitsteilung zwischen den Sitzungen

- Die Leitung verteilt die Simulationen aus `docs/CHEMIE-PLAN.md` so, dass jede Sitzung zusammenhängende Themen hat (aktuelle Verteilung auf drei Sitzungen A, B, C: siehe dort); fehlende Kern-Bausteine ergänzt die bauende Sitzung selbst nach den Regeln in `docs/agenten/AUFTRAG-CHEMIE-SITZUNG.md` Abschnitt 5 (nur ergänzen, eigene `Kern:`-Commits, Tests, Quellen), die Leitung prüft sie beim Mergen.
- Eine Sitzung baut immer nur **eine** Simulation zugleich, jede auf eigenem Zweig, Pull Request nach `main`; die Leitung nimmt ab und merged nach Freigabe der Projektleitung.
- Wer einen Kern-Baustein vermisst, baut ihn **nicht** im eigenen Simulationsordner nach, sondern im Kern (siehe oben).

## 9. Noch zu entscheiden (Projektleitung)

- Freigabe dieser Maßstäbe, besonders der Zahlen in Abschnitt 1.
- Gemeinsamer Chemie-Kern (Abschnitt 6): Auftrag steht in `docs/agenten/AUFTRAG-CHEMIE-KERN.md`, Simulationsliste in `docs/CHEMIE-PLAN.md`.
