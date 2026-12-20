# Bewegung in Reaktionsanimationen

Stand 20.12.2026. Gilt für jede Animation von Reaktionen (Oxidation von Alkoholen, später der große Reaktionskern, `docs/agenten/AUFTRAG-REAKTIONSKERN-CODEX.md`). Vorbild ist der ruhige, klare Stil der Erklärvideos von 3Blue1Brown/Manim, kein Feuerwerk. Die Oxidation von Alkoholen (`src/simulations/chemie/oxidation-alkohole/stage.ts`) ist die Musterumsetzung: erst dort nachsehen, wie etwas gemeint ist.

Warum: Die erste Fassung (Glühen, Funken, Schockwellen, Lichtspuren aus Kugelketten, zufällige Partikel) wirkte „zusammengebastelt“. Der Zeitplan und der Ablauf gefielen, nur die Optik nicht. Ruhig und einheitlich wirkt hochwertiger, und man erkennt besser, **was wohin geht**.

## Bausteine

- `src/sim-core/motion.ts` (in Simulationen: `import { motion } from '../../../sim-core'`)
  - Kurven `move`, `enter`, `pop`, Hilfe `span`, `popScale`.
  - Effekte `highlightDisc`, `showPath` (mit `arcControl`, `curvePoint`), Aufbau eines Flugs `FLIGHT`/`flightSegments`.
  - Feste Werte `STROKE`, `DASH`, `HIGHLIGHT_ALPHA`, `SUBTITLE_SHIFT`.
  - `createTrack(segments)`: baut mit **anime.js v4** (`animejs/timeline`, MIT, gebündelt, keine Anfrage nach außen) eine Zeitleiste ohne Autoplay und liest sie per `seek(ms)` ab. Die Zeit kommt von unserer Uhr; Abspielen, Pause, Springen zum Ende und reduzierte Bewegung ändern sich nicht. Der Wert hängt nur von der Zeit ab (auch rückwärts).
- Je Simulation eine kleine Datei, die aus den Zeitfenstern Teilvorgänge macht (Beispiel: `oxidation-alkohole/track.ts`). Die Zeiten selbst bleiben im Modell.
- Bindungen, die wachsen: `MolBond.grow` (0 … 1) in `src/sim-core/chem/draw/molecule.ts`. `drawMolecule` zeichnet dann den Strich (bzw. bei der Doppelbindung die zweite Linie) von Atom `a` nach Atom `b` mit.

## Drei Kurven

| Name | Kurve | Wofür |
| --- | --- | --- |
| `move` | weiches inOutCubic | **jeder Ortswechsel** (Teilchen, Atome beim Umbau, Ein- und Ausfahren des Moleküls) |
| `enter` | outCubic | Einblenden, Pfad und Pfeil zeichnen |
| `pop` | outBack, etwa 6 % Überschwingen | nur Zahlen und Schilder |

Keine eigenen Kurven, keine Federn (`spring`), kein Nachschwingen bei Bewegungen. Tempo bestimmen die Zeitfenster der Simulation, nicht die Kurve.

## Genau drei Effekte

1. **Hervorheben.** Das Atom bekommt einen Akzentring bzw. die Bindung die Akzentfarbe des Themes (`t.series[0]`) und wird etwas dicker; dazu eine flache, halbtransparente Scheibe dahinter (`highlightDisc`, Deckkraft 0,16, wie die Markierung der funktionellen Gruppe). Weich ein- und ausblenden (`enter`).
2. **Weg zeigen.** Bevor sich etwas bewegt, zeichnet sich ein dünner, gestrichelter, gebogener Pfad vom Start zum Ziel (`showPath`); bei Elektronen der Elektronenpfeil (`drawGrowingArrow` aus `mech-anim.ts`, ohne Schein und Fluss, Konvention wie in `mechanism.ts`). Dann gleitet das Teilchen genau auf diesem Pfad, danach blendet der Pfad aus. Jeder Flug hat dieselben drei Teile (`FLIGHT`): `draw` (0–20 %), `glide` (20–82 %), `settle` (82–100 %: Pfad blendet aus, neue Bindung zeichnet sich).
3. **Aufploppen.** Neue Zahl oder neues Schild: kurzes Skalieren 0,9 → 1,06 → 1 (`popScale`) und Überblenden von alt nach neu. Gilt für Oxidationszahl, Ladungen und das Schild „keine Reaktion“.

## Weitere Regeln

- **Verboten:** Glow-Wolken, Funken, Partikel-Bursts, Schockwellen-Ringe, Bewegungsschlieren aus Kugelketten, Zittern mit Zufallsrauschen, Kamerawackeln, Lichtwellen entlang einer Bindung.
- **Bindungen:** Eine neue Bindung zeichnet sich als Strich von einem zum anderen Atom (`grow`). Die zweite Linie einer Doppelbindung zeichnet sich ebenso. Eine brechende Bindung wird dünner und blendet aus, beide Hälften ziehen sich zu ihren Atomen zurück.
- **Atome im Flug:** flache Kreise mit Elementsymbol, einheitlicher Radius je Element, feine Kontur, kein Glanz. Ruhebild und Flug sehen gleich aus.
- **Elektronen:** kleine, flache Punkte in Akzentfarbe (Paar = zwei Punkte nebeneinander), sie fahren den gezeichneten Elektronenpfeil entlang.
- **Keine Reaktion:** Molekül pendelt gedämpft wenige Male seitlich (Sinus mit Abklingen, endet in Ruhe), das Kreuz zeichnet sich als zwei Striche nacheinander, das Schild ploppt auf.
- **Untertitel:** erst blendet der alte Text mit 7 px Versatz aus, dann gleitet der neue ein (nie beide zugleich). Sie bleiben lange stehen.
- **Größe und Lage:** Das Molekül steht groß in der Mitte; Übergänge vom und ins Ruhebild laufen ohne Sprung mit `move`.
- **Farben nur über `ctx.theme`** (`withAlpha` für Transparenz), im Dunkelmodus gut lesbar. Rot (`series[3]`) nur für „keine Reaktion“. Strichstärken aus `STROKE`.
- **Tempo:** langsam (siehe Auftrag Reaktionskern). Wer es schneller will, nutzt die Geschwindigkeit der Uhr.

## Prüfen

Kontaktbogen je Beispiel (ein Bild pro Sekunde, hell, dunkel, 390 px) und Bildrate messen (`requestAnimationFrame`-Abstände). Bilder kritisch ansehen: Gibt es mehr als drei Arten von Effekten, wirkt etwas „dazugeklebt“, springt etwas?
