# Eine Reaktion animieren

Der Einstieg ist `src/sim-core/chem`. Eine Simulation beschreibt Atome, Schlüsselbilder und Vorgänge in Sekunden. Das folgende vollständige Beispiel zeigt die Substitution an Brommethan. Die ausführliche Fassung in `src/simulations/chemie/nukleophile-substitution/reactions.ts` ergänzt Bromethan, die Hydrolyse von tert-Butylbromid und die entzerrten Projektionen.

## SN2 mit Walden-Umkehr

```ts
import { ReactionTimeline, type Keyframe, type ReactionSpec } from '../../../sim-core/chem';

const L = (de: string, en: string) => ({ de, en });

// k ist der übertragene Anteil beider Paare. x zeigt zum Bromatom.
// Die drei H-Atome liegen bei k = ½ in der Ebene senkrecht zur Angriffsachse.
function frame(at: number, k: number, ox: number, br: number, energy?: number): Keyframe {
  const x = (2 * k - 1) / 3;
  const r = Math.sqrt(1 - x * x);
  return {
    at, energy,
    transition: k === 0.5 ? '−' : undefined,
    atoms: {
      C: { x: 0, y: 0, delta: k === 0 ? 1 : undefined },
      h1: { x, y: -r },
      h2: { x, y: r / 2, z: r * Math.sqrt(3) / 2 },
      h3: { x, y: r / 2, z: -r * Math.sqrt(3) / 2 },
      O: { x: ox, y: 0, charge: k - 1, pairs: 3 - k, skeletal: { x: ox, y: -0.32 * ox } },
      H: { x: ox - 0.42, y: -0.8, skeletal: { x: ox - 0.68, y: -0.32 * ox - 0.6 } },
      Br: { x: br, y: 0, charge: -k, pairs: 3 + k, delta: k < 1 ? -1 : undefined,
        skeletal: { x: br, y: 0.32 * br } },
    },
    bonds: [
      ...['h1', 'h2', 'h3'].map(b => ({ a: 'C', b, order: 1 })),
      { a: 'O', b: 'H', order: 1 },
      { a: 'O', b: 'C', order: k },
      { a: 'C', b: 'Br', order: 1 - k },
    ],
  };
}

const sn2: ReactionSpec = {
  atoms: {
    C: { el: 'C', badgeAngle: 225 },
    h1: { el: 'H' }, h2: { el: 'H' }, h3: { el: 'H' },
    O: { el: 'O', directions: [85, 155, 0] }, H: { el: 'H' },
    Br: { el: 'Br', directions: [-90, 0, 90, 180] },
  },
  frames: [
    frame(0, 0, -3.65, 1.56, 0),
    { ...frame(7, 0, -2, 1.56), flights: [{ ids: ['O', 'H'], window: [1, 7], bend: 0.18 }] },
    { ...frame(10, 0.5, -1.85, 1.85, 78), rearrange: [7, 13] },
    { ...frame(13, 1, -1.36, 2), rearrange: [7, 13] },
    { ...frame(22, 1, -1.36, 3.55, -30), flights: [{ ids: ['Br'], window: [13, 19.5], bend: -0.2 }] },
  ],
  arrows: [
    { from: 'O', to: ['O', 'C'], kind: 'pair', bend: 1.08, window: [6.9, 13], change: [8.4, 11.6] },
    { from: ['C', 'Br'], to: 'Br', kind: 'pair', bend: 1.04, window: [6.9, 13], change: [8.4, 11.6] },
  ],
  steps: [0, 10, 13, 22],
  captions: [
    { at: 0, text: L('OH⁻ greift von hinten an.', 'OH⁻ attacks from the back.'), focus: ['C'] },
    { at: 7, text: L('Beide Bindungen ändern sich gleichzeitig.', 'Both bonds change together.') },
    { at: 11, text: L('Der Schirm klappt um.', 'The umbrella inverts.') },
    { at: 15, text: L('Br⁻ nimmt das Paar mit.', 'Br⁻ takes the pair with it.') },
  ],
};
const timeline = new ReactionTimeline(sn2);
const maximum = timeline.sample(10, { view: 'lewis', rotation: 30 });
```

## Zeit, Ladung und Geometrie

- `frames` und `steps` beginnen bei null. Die letzte Bildzeit ist die Dauer. Schrittmarken verweisen auf Ruhepositionen und bestimmen den im Link geteilten Index. Der Übergangszustand der SN2 ist ein einzelner Zeitpunkt innerhalb eines konzertierten Schritts.
- Jede ID kommt in jedem Bild vor, auch die eines Lösungsmittelmoleküls, das erst später reagiert. Einheiten sind Bindungslängen, y wächst nach unten. `diagram` entzerrt verdeckte Gruppen im Schrägbild. `skeletal` setzt bei Bedarf eine eigene Zickzacklage aus `zigzagAtoms`. Alle Bilder mit `skeletalIssues(skeletalFrame(spec.atoms, frame))` prüfen.
- Pro Flug gibt die erste ID die Bahn vor. Weitere Atome folgen der Gruppe. `window` umfasst Zeichnen, Gleiten und Ausblenden gemäß `motion.FLIGHT`. Ein gemeinsames `rearrange` über zwei Bildintervalle hält die Bewegung am Übergangszustand im Fluss.
- Ein Elektronenpfeil verbindet ein freies Paar oder eine Bindung mit einem Atom oder einer Bindung. `single` überträgt ein Elektron, `pair` zwei. Die letzte Richtung in `directions` ist der Platz für das bewegte Paar. `change` steuert den Anteil des Umbaus. In seiner Mitte zählt das Paar je zur Hälfte am Start und am Ziel. Die Brüche im Beispiel beschreiben die Verteilung im Übergangszustand. Angezeigt werden dort Teilladungen und die Gesamtladung.
- `validateReaction(spec)` liefert eine Fehlerliste. Der Konstruktor bricht bei Fehlern ab. Energiehöhen sind hier schematisch. Edukte, Maxima, Zwischenstufen und Produkte erhalten je einen Energiewert.

## Anbindung an die Bühne

`ReactionPlayer` beim Mounten mit Kontext, Surface, Daten, Aktivitätsabfrage und Rückmeldung der Schrittmarke erstellen. Nur diese Marke über `ctx.set` teilen. Bei Init, Ersetzen oder manueller Schrittwahl `load` aufrufen. Beim Rücklauf der eigenen Schrittänderung bleibt die Uhr unberührt. `tick(dt)` reicht die Hostzeit weiter. Beim Abbau `destroy()` aufrufen.

In `render` die Zustände aus `layers` mit der jeweiligen Deckkraft an `drawReaction` geben. `reduced` schaltet auf Überblendung der Standbilder. `controls` zeichnet die Leiste und `profile` zeichnet das anklickbare Energieprofil. Beide melden Tippflächen an `hit`. Für Zeiger und Tastatur dieselben IDs an `action` weitergeben. Auf der fokussierten Bühne schaltet die Leertaste die Wiedergabe um, ← und → wechseln die Schritte. ↑ und ↓ wählen Ziele aus, Enter aktiviert sie.

Die Kamera ist fest. Die Elektronenansicht codiert Ladung qualitativ mit zwei Farbtönen. Sie berechnet keine quantenmechanische Elektronendichte.
