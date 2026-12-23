# Doppelpendel und deterministisches Chaos (doppelpendel) – Ausbau auf Informatik-Niveau

Klassenstufen: 11–14 · Niveau: LK / Wahlthema, Studienbeginn

## Lernziele
1. Die Bewegung des Doppelpendels als deterministisch und doch empfindlich gegen die Anfangswerte beschreiben.
2. Die beiden Eigenschwingungen bei kleiner Auslenkung angeben (ω² = (g/L)·(2 ∓ √2)) und ihre Überlagerung als regelmäßig erkennen.
3. Aus der Steigung von lg(Unterschied) den Lyapunov-Exponenten und die Verdopplungszeit bestimmen.
4. Den Vorhersagehorizont t ≈ ln(Toleranz/Messfehler)/λ erklären und auf das Wetter vorsichtig übertragen.
5. Die Energieerhaltung als Prüfung des Rechenverfahrens nutzen.
6. Ordnung und Chaos an der Karte der Startwinkel und an der logistischen Abbildung unterscheiden.

## Fehlvorstellungen und Widerlegung in der Simulation
- „Chaos heißt Zufall.“ Ansicht „Empfindlichkeit“: Bei genau gleichem Start liegen die Bahnen exakt aufeinander, der Unterschied bleibt null.
- „Mit genauerem Computer lässt sich alles beliebig lange vorhersagen.“ Ansicht „Vorhersage“: Zehnmal genauer bringt nur eine feste Zeitspanne; zwei Rechnungen mit verschiedener Schrittweite laufen auseinander.
- „Das Doppelpendel ist immer chaotisch.“ Kleine Auslenkungen (Eigenschwingungen) und die geordneten Bereiche der Karte.
- „Chaos verletzt die Energieerhaltung.“ Ansicht „Energie“: E_kin + E_pot bleibt ohne Reibung konstant.
- „Ein kleiner Unterschied bleibt immer klein.“ Ansicht „Empfindlichkeit“: exponentielles Wachstum bis zur Sättigung.

## Modelle
- Punktmassen an masselosen starren Stangen, ebene Bewegung, g = 9,81 m/s².
- Bewegungsgleichungen aus der Lagrange-Funktion; Reibung als Kraft −γ·m·v auf jede Masse (ergibt −γ·ω in den Winkelbeschleunigungen).
- Runge-Kutta 4. Ordnung mit fester Schrittweite (0,002 s; Karte 0,01 s). Bei sehr ungleichen Massen oder Längen und schneller Bewegung wird ein Schritt nach fester Regel unterteilt (sonst Energiefehler bis über 50 %).
- Die Näherung für kleine Winkel wird mit der vollen Rechnung verglichen; schon bei wenigen Grad läuft die schnelle Eigenschwingung sichtbar davon.
- Kleine Winkel: linearisierte Gleichungen, Eigenwerte als Nullstellen eines quadratischen Polynoms in ω².
- Lyapunov-Exponent: Ausgleichsgerade an ln d(t) im Wachstumsbereich (Messwert dieses Laufs, kein Naturwert).
- Logistische Abbildung x → r·x·(1 − x), Exponent als Mittel von ln|r(1 − 2x)|.

## Ansichten
pendel, klein, empfind, vorher, energie, karte (Überschlagskarte und logistische Abbildung), ueben.

## Aufgaben
12 Arten, Grundniveau (1–6) und erhöhtes Niveau (7–12).

## Prüfwerte (von Hand)
- L = 1 m, gleiche Massen: ω² = 9,81·(2−√2) = 5,747 s⁻², f = 0,382 Hz; gegensinnig ω² = 33,49 s⁻², f = 0,921 Hz.
- Verhältnis der Amplituden θ₂/θ₁ = ±√2.
- Überschlag unten erst ab 2·m₂·g·l₂ über der Ruhelage (1 kg, 1 m: 19,6 J), oben ab 2·(m₁+m₂)·g·l₁ (39,2 J).
- Logistische Abbildung bei r = 4: λ = ln 2.

## Grenzen (in Simulation und Lernmaterial)
Ideale Stangen und Gelenke, Reibung nur als einfacher Widerstand; nach langer Zeit zeigt auch die Rechnung nur eine mögliche Bahn; die Karte ist gerastert; Wettervergleich nur qualitativ.

## Bilder
Vorhandene Fotos aus anderen Simulationen, neue Fotos und Titelbild in Runde 143 (`docs/BILDER-WUNSCHLISTE.md`). Alle mit gezeichneter Ersatzgrafik.

## Datenschutz und Daten
Keine personenbezogenen Daten.
