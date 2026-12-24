# Dynamische Systeme, Chaos und Fraktale (dynamische-systeme) – Mathematik, Ausbau

Klassenstufen: 12–13 · Länder: Sachsen (Wahlbereiche Grund- und Leistungskurs) nennt das Thema ausdrücklich · Niveau: GK und LK

## Lernziele

- Räuber-Beute-System als gekoppelte Änderungsraten lesen (Zeitverlauf, Phasendiagramm, Richtungsfeld).
- Gleichgewicht bestimmen und zwischen neutral stabil und anziehend unterscheiden.
- Die logistische Folge untersuchen: Fixpunkte, Stabilität über |f′| < 1, Periodenverdopplung, Chaos.
- Chaos als deterministisch erkennen und die Empfindlichkeit gegenüber dem Startwert beschreiben.
- Selbstähnlichkeit und Ähnlichkeitsdimension an Fraktalen verstehen.

## Zuschnitt

Das Doppelpendel (Pendel und Empfindlichkeit dort) gehört zur Physik-Simulation `doppelpendel`; hier wird nur verlinkt. Wachstumsmodelle, exponentielles Wachstum, komplexe Zahlen und Folgen sind eigene Simulationen und werden verlinkt.

## Festlegungen

- Lotka-Volterra: x′ = a·x − b·x·y, y′ = d·x·y − c·y mit festem b = 0,1 und d = 0,075; Rechnung mit Runge-Kutta 4, Schrittweite 0,01.
- Begrenztes Beutewachstum: a·x·(1 − x/K) statt a·x.
- Logistische Folge: x₀ ist der Startwert, x(n+1) = r·x(n)·(1 − x(n)).
- Periode: erst nach 50 000 Vorlaufschritten, Toleranz 10⁻⁹, höchstens 64; sonst Lyapunov-Exponent. Ist beides nicht eindeutig, steht „nicht entschieden“.
- Ähnlichkeitsdimension D = ln N / ln s (N Kopien im Maßstab 1 : s).

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Vorstellung | Widerlegung |
| --- | --- |
| „Das Gleichgewicht wird von allein erreicht.“ | Lotka-Volterra: Bahnen bleiben geschlossen; erst mit begrenztem Beutewachstum läuft die Bahn hinein. |
| „Chaos ist Zufall.“ | Gleiche Startwerte geben exakt dieselbe Folge. |
| „Oberhalb von r ≈ 3,57 ist überall Chaos.“ | Fenster, z. B. Periode 3 ab r = 1 + √8. |
| „Ein kleiner Fehler im Startwert bleibt klein.“ | Abstand zweier Folgen wächst im Chaos etwa exponentiell. |
| „Jeder Ausschnitt eines Fraktals sieht aus wie das Ganze.“ | Es gibt verkleinerte Kopien des Ganzen, nicht jeder Ausschnitt ist eine. |
| „Eine Küste hat eine feste Länge.“ | Messung mit kürzerem Lineal gibt mehr Länge; nur näherungsweise und in einem Maßstabsbereich. |

## Modelle und Grenzen

Lotka-Volterra ist stark vereinfacht (keine Krankheiten, kein Nahrungsmangel der Beute, keine Altersstruktur). Luchs und Schneeschuhhase dienen als Hinweis, ohne Daten. Die logistische Folge ist ein Lehrmodell. Die gezeigte Küste ist künstlich erzeugt.

## Ansichten

1. Räuber und Beute, 2. Richtungsfeld und Gleichgewicht, 3. Logistische Folge (Spinnweb), 4. Feigenbaum-Diagramm, 5. Empfindlichkeit, 6. Fraktale, 7. Küstenlänge, 8. Mandelbrot-Menge (Ausblick), 9. Üben.

## Aufgaben (12 Arten)

Grundniveau: Gleichgewicht, Folgenglied, fester Wert, Koch, Sierpinski, Begriffe. Erhöht: Stabilität, Periode aus der Wertefolge, Dimension, Feigenbaum-Quotient, Richtung im Phasendiagramm, typische Irrtümer.

## Prüfwerte

- Gleichgewicht a = 1, c = 1,5: (20 | 10).
- r = 2,5: fester Wert 0,6; r = 3,2: Periode 2 mit 0,5130 und 0,7995.
- Verdopplungen r₁ = 3, r₂ = 1 + √6, r₃ = 3,544090, r₄ = 3,564407, r∞ = 3,569946; δ = 4,6692.
- r = 4: Lyapunov-Exponent ln 2.
- Koch-Fläche gegen 8/5; Dimensionen ln 4/ln 3, ln 3/ln 2, ln 2/ln 3.
- Mandelbrot: reelle Werte c = r(2 − r)/4 entsprechen der logistischen Folge.

## Aufgabenlinks

Bei `_hide=1` werden Gleichgewicht, Periode, Ergebnisse, Tabellenwerte und Meldungen mit der Lösung ausgeblendet; dazu die Spirale (begrenzte Beute), die Abstandskurve (Empfindlichkeit) sowie Menge und Folge (Mandelbrot). In den Ansichten Räuber und Beute, Logistische Folge und Empfindlichkeit bleiben Kurven sichtbar, aus denen man ungefähr ablesen kann. In „Üben“ erscheinen Skizzen, die die Antwort zeigen würden, erst mit der Lösung.
