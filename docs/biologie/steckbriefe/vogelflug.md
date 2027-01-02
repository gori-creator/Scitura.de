# Vögel und Fliegen (vogelflug) – Biologie Nr. 54, gebaut 02.01.2027

Klassenstufen: 5–6 · Verweise: `stroemung` (Tragflügel, Strömungsbild), `wirbeltiere`, `angepasstheit`, `verwandtschaft` (Homologie).

**Abgrenzung:** Die Physik des Auftriebs steht in `stroemung`. Hier geht es um den Vogel.

## Lernziele

1. Merkmale nennen, die mit dem Fliegen zusammenhängen: Federn, Flügelform, hohle Knochen, Brustmuskeln, Luftsäcke.
2. Schwungfeder und Daune nach Bau und Aufgabe unterscheiden.
3. Beschreiben, wovon der Auftrieb am Flügel abhängt.
4. Gleiten, Segeln, Schlagen und Schwirren unterscheiden.
5. Flügelform und Lebensweise vergleichen, auch bei Vögeln, die nicht fliegen.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Vögel fliegen, weil sie fast nichts wiegen. | „Flügel im Wind“: Auftrieb muss das Gewicht tragen, beim Bussard fast 1 kg. |
| Hohle Knochen sind schwach. | „Knochen biegen“: Bei gleicher Masse ist das Rohr steifer. |
| Segelnde Vögel schlagen ganz langsam. | „Gleiten und Segeln“: Sie sinken in der Luft, steigen aber mit dem Aufwind. |
| Pinguine sind keine Vögel, sie fliegen ja nicht. | „Flügelformen“: Federn und Flügel sind da, genutzt zum Schwimmen. |

## Ansichten (`mode`)

1. **Federn** (`feder`; `art` schwung/daune, `riss` 0–7 offene Lücken): Fahne aufreißen und von unten nach oben glattstreichen, Haken greifen ineinander (Lupe).
2. **Flügel im Wind** (`wind`; `v` 0–20 m/s, `w` Anstellwinkel 0–20°, `a` klein/normal/groß): Flügelschnitt mit Strömung, daneben der Bussard; er hebt ab, wenn der Auftrieb das Gewicht erreicht. Über 15° reißt die Strömung ab.
3. **Gleiten und Segeln** (`gleiten`; `vogel` bussard/mauersegler/albatros, `h` Starthöhe, `auf` Aufwind, `t` Zeit): loslassen, Weg verfolgen; im Aufwind kreisen.
4. **Flugarten** (`schlag`; `flug` gleiten/segeln/schlagen/schwirren): Foto und Flügelschläge in einer Sekunde als Kurve.
5. **Skelett und Knochen** (`knochen`; `bild` skelett/knochen, `q` Hohlraum 0–0,8, `last` 0–5): Brustbeinkamm; voller Stab und Rohr mit gleicher Masse unter gleichem Gewicht.
6. **Flügelformen** (`form`; `i`, `zu`): acht Vögel der passenden Lebensweise zuordnen.
7. **Üben** (`ueben`): 12 Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- Mäusebussard: Spannweite 113 bis 128 cm (NaturaDB), 600 bis 1200 g (Natur in NRW). Wanderalbatros: bis 3,5 m, um 8 kg, bis 12,5 kg (SWR, MPG). Mauersegler: etwa 40 g, 40 cm (wissenschaft.de), über zehn Monate ohne Landung (Universität Lund 2016).
- Kolibri: je nach Art etwa 30 bis 80 Flügelschläge je Sekunde (Journal für Ornithologie 1939, Planet Wissen).
- Gleitzahl im Windkanal: Dohle 12,6, Wüstenbussard 10,9 (Journal of Experimental Biology).
- Nachgetragen 02.01.2027: Mauersegler gleitet im Windkanal mit Gleitzahl 12,5 bei 9,5 m/s (Henningsson und Hedenström 2011). Wanderalbatros: in Modellen mit 20 bis 21,2 gerechnet, um 8,5 kg.
- Taube: 8,3 bis 8,7 Schläge je Sekunde bei langsamem Flug (Journal of Experimental Biology, PNAS 2011), im Schwarm über 6. Großer Brustmuskel um 20 % der Körpermasse oder mehr. In der Simulation: etwa 8 je Sekunde, „mindestens ein Fünftel“.
- Feder: Hakenstrahlen greifen in die Bogenstrahlen des nächsten Astes; bei Daunen sind sie nicht verhakt (spektrum.de, lernhelfer.de).
- Vogelknochen bestehen aus dichterem Material als Knochen von Nagetieren (Dumont 2010). Darum nicht schreiben, das Skelett sei besonders leicht.

**Modell Auftrieb:** F = ½ · 1,2 kg/m³ · c · A · v², c = 0,1 je Grad bis 15°, danach fallend. Probe A = 0,23 m² (Annahme), 6°, 10 m/s: 8,28 N; ein Vogel mit 0,9 kg (8,83 N) braucht 10,3 m/s.

**Modell Gleiten:** Weite = Höhe · Gleitzahl. Probe Bussard 11, 100 m: 1100 m; Mauersegler 12,5: 1250 m; Albatros 21 (Modellwert aus der Literatur): 2100 m. Fluggeschwindigkeiten 11, 9,5 und 16 m/s; 11 und 16 sind Richtwerte.

**Modell Knochen:** Steifigkeit von Rohr zu Vollstab bei gleicher Masse und Länge = (1 + q²)/(1 − q²), q = innerer/äußerer Radius. Probe q = 0,5: 1,67; 0,7: 2,92.

**Noch zu prüfen:** Flügelfläche des Bussards 0,23 m² (Annahme, in der Suche nicht belegt); Fluggeschwindigkeit von Bussard und Albatros beim Gleiten; Luftsäcke nur im Lernmaterial, nicht im Bild.

## Grenzen und Ton

Keine Zweckdeutung („damit er fliegen kann“). Die Erklärung „oben muss die Luft schneller sein, um gleichzeitig anzukommen“ ist falsch und wird nicht benutzt; Flügel lenken Luft nach unten.

## Bilder

Eingebaut: schwungfeder, daunenfeder in 1; bussard-segelnd in 2 bis 4 und 6; mauersegler, albatros in 3 und 6; taube-flug, kolibri in 4 und 6; vogelknochen, vogelskelett in 5; pinguin, strauss (aus `wirbeltiere`), storch (aus `nahrungsnetz`) in 6. Foto albatros zeigt dunkle Oberflügel, darum nur „Albatros“. Offen: Storch und Pinguin in Bewegung (Wunschliste Runde 240). Titelbild bestellt (P61).
