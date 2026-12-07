---
description: Nukleophile Substitution interaktiv – SN2 und SN1 im räumlichen Modell, Rückseitenangriff und Carbokation, Geschwindigkeitsgesetze, Einflüsse auf den Weg, Walden-Umkehr und Silbernitrat-Probe.
---

## Worum geht es?

Erwärmt man Bromethan mit Natronlauge, entsteht Ethanol. Das Bromatom wird gegen eine OH-Gruppe ausgetauscht:

$$\mathrm{C_2H_5Br + OH^- \rightarrow C_2H_5OH + Br^-}$$

Ein Atom oder eine Atomgruppe ersetzt eine andere – das ist eine **Substitution**. Weil der angreifende Partner ein **Nucleophil** ist, heißt sie **nukleophile Substitution** (Kurzzeichen $\mathrm{S_N}$). So stellt man aus Halogenalkanen Alkohole, Ether, Nitrile oder Amine her.

### Die Beteiligten

- Das **Substrat** ist das Halogenalkan R–X. Das Halogenatom ist elektronegativer als Kohlenstoff, die C–X-Bindung ist polar: Das C-Atom trägt eine positive Partialladung δ+.
- Das **Nucleophil** („kernliebend“) hat ein freies Elektronenpaar und greift das δ+-C-Atom an, z. B. $\mathrm{OH^-}$, $\mathrm{H_2O}$ oder $\mathrm{CN^-}$.
- Die **Abgangsgruppe** verlässt das Molekül mit dem Bindungselektronenpaar, hier das Bromid-Ion $\mathrm{Br^-}$.

Es gibt zwei Grenzfälle, wie das ablaufen kann: in einem Schritt (SN2) oder in zwei Schritten über ein Carbokation (SN1).

### SN2: alles in einem Schritt

**1. Rückseitenangriff.** Das Hydroxid-Ion nähert sich dem δ+-C-Atom genau **gegenüber** vom Bromatom. Von vorn ginge es nicht: Dort stoßen die freien Elektronenpaare des Broms ab.

**2. Übergangszustand.** Die neue O–C-Bindung bildet sich, während die C–Br-Bindung bricht – gleichzeitig. Im Übergangszustand ist das C-Atom von fünf Atomen umgeben; die drei übrigen liegen in einer Ebene. Er ist ein **Energiemaximum**, kein Teilchen, das man fassen könnte. Man schreibt ihn in eckige Klammern mit dem Zeichen ‡.

**3. Produkt.** Das Bromid-Ion geht mit dem Elektronenpaar weg. Die drei übrigen Atome klappen auf die andere Seite um – wie ein **Regenschirm im Wind**. Diese Umkehr der räumlichen Anordnung heißt **Walden-Umkehr**.

An dem einzigen Schritt sind zwei Teilchen beteiligt (bimolekular, die „2“ in SN2). Deshalb hängt die Geschwindigkeit von beiden Konzentrationen ab:

$$v = k \cdot c(\mathrm{RX}) \cdot c(\mathrm{OH^-})$$

Die Reaktion ist **zweiter Ordnung**.

### SN1: zwei Schritte über ein Carbokation

Bei 2-Brom-2-methylpropan (tert-Butylbromid) in Wasser läuft es anders:

**1. Heterolyse (langsam).** Die C–Br-Bindung bricht von selbst heterolytisch. Beide Bindungselektronen gehen mit dem Bromid-Ion; zurück bleibt ein **Carbokation**:

$$\mathrm{C_4H_9Br \rightarrow C_4H_9^+ + Br^-}$$

**2. Angriff des Nucleophils (schnell).** Das Carbokation ist eben gebaut. Ein Wassermolekül greift mit einem freien Elektronenpaar an – von oben oder von unten, beide Seiten sind gleich gut erreichbar:

$$\mathrm{C_4H_9^+ + H_2O \rightarrow C_4H_9OH_2^+}$$

**3. Deprotonierung (schnell).** Ein weiteres Wassermolekül nimmt ein Proton auf:

$$\mathrm{C_4H_9OH_2^+ + H_2O \rightarrow C_4H_9OH + H_3O^+}$$

Der langsamste Schritt bestimmt die Geschwindigkeit. In ihm kommt nur das Halogenalkan vor (monomolekular, die „1“ in SN1):

$$v = k \cdot c(\mathrm{RX})$$

Die Reaktion ist **erster Ordnung**. Mehr Nucleophil macht sie nicht schneller – es wartet ja nur auf das Carbokation.

In der Simulation steht unter jedem Teilschritt die **Bilanz**: Atome und Ladungen sind links und rechts gleich. Rechts zeigt das **Energieprofil**: SN2 hat ein einziges Maximum, SN1 hat Minima für die Zwischenstufen (Carbokation, Oxonium-Ion) – das erste Maximum ist das höchste.

### Geschwindigkeitsgesetz aus Messungen

Ob SN1 oder SN2 vorliegt, entscheidet man im Versuch: Man misst die **Anfangsgeschwindigkeit** $v_0$ bei verschiedenen Konzentrationen.

| Versuch | c(RX) | c(OH⁻) | SN2 | SN1 |
|---|---|---|---|---|
| 1 | c | c | $v_0$ | $v_0$ |
| 2 | 2c | c | $2v_0$ | $2v_0$ |
| 3 | c | 2c | $2v_0$ | $v_0$ |

Nur Versuch 3 unterscheidet die beiden Wege. Bei SN1 nimmt die Konzentration des Halogenalkans **exponentiell** ab, mit einer festen Halbwertszeit $t_{1/2} = \ln 2 / k$.

### SN1 oder SN2? Die Einflüsse (erhöhtes Niveau)

- **Substrat.** Bei SN2 muss das Nucleophil an die Rückseite. Jede Alkylgruppe am C-Atom versperrt den Weg (**sterische Hinderung**): Methyl > primär > sekundär ≫ tertiär. Bei SN1 entsteht ein Carbokation. Alkylgruppen schieben Elektronendichte zum positiven C-Atom (**+I-Effekt**) und stabilisieren es: tertiär ≫ sekundär ≫ primär. Deshalb reagieren Methyl- und primäre Halogenalkane nach SN2, tertiäre nach SN1. Bei sekundären entscheiden die übrigen Bedingungen.
- **Abgangsgruppe.** Gute Abgangsgruppen sind schwache Basen, die die negative Ladung gut tragen. Die C–X-Bindung wird von Cl über Br zu I schwächer. Reihenfolge: I⁻ > Br⁻ > Cl⁻ (für beide Wege).
- **Nucleophil.** Ein starkes Nucleophil (CN⁻, OH⁻) beschleunigt SN2. Auf SN1 hat es keinen Einfluss.
- **Lösemittel.** Protische Lösemittel (Wasser, Alkohole) stabilisieren Ionen durch Wasserstoffbrücken und fördern SN1. Aprotische Lösemittel (Aceton) lassen das Nucleophil „nackt“ und fördern SN2.

### Stereochemie (erhöhtes Niveau)

Ist das C-Atom ein Stereozentrum, sieht man den Unterschied am Produkt:

- **SN2:** Rückseitenangriff und Regenschirm-Umklappen kehren die räumliche Anordnung um. Aus (R)-2-Brombutan entsteht (S)-Butan-2-ol. Der Buchstabe wechselt hier, weil OH dieselbe Priorität bekommt wie vorher Br – das ist nicht immer so; entscheidend ist die räumliche Umkehr.
- **SN1:** Das ebene Carbokation wird von beiden Seiten gleich oft angegriffen. Es entstehen beide Enantiomere im Verhältnis 1 : 1 – ein **Racemat**, das polarisiertes Licht nicht dreht.

### Silbernitrat-Probe

Halogenalkane sind kovalent gebaut. Mit Silbernitrat-Lösung bilden sie zunächst keinen Niederschlag. Erst wenn bei der Substitution Halogenid-Ionen frei werden, fällt Silberhalogenid aus:

$$\mathrm{Ag^+ + Br^- \rightarrow AgBr \downarrow}$$

AgCl ist weiß, AgBr gelblich-weiß, AgI gelb. In ethanolischer Lösung (Ethanol ist das Nucleophil) wird zuerst das tertiäre Bromid trüb, bei den primären das Iodid vor dem Bromid vor dem Chlorid. Ein Wasserbad beschleunigt alle. Die Silber-Ionen helfen dem Halogenid zusätzlich beim Abgehen.

## Ausprobieren

1. Gehe die SN2-Reaktion Schritt für Schritt durch. Von welcher Seite kommt das Hydroxid-Ion? [SN2 laden](?mode=mech&r=sn2&st=0)
2. Betrachte den Übergangszustand. Wie viele Atome umgeben das C-Atom, und warum gibt es keine Teilgleichung? [Übergangszustand](?mode=mech&r=sn2&st=1)
3. Dreh das Modell mit dem Regler und spiele Schritt 3 ab. Wohin klappt der Schirm? [Produkt](?mode=mech&r=sn2&st=2&rot=-30)
4. Verfolge SN1 an tert-Butylbromid. Welcher Schritt ist der langsamste? [SN1 laden](?mode=mech&r=sn1&st=0)
5. Vergleiche im Energieprofil SN2 und SN1: Wo liegen Zwischenstufen? [Carbokation](?mode=mech&r=sn1&st=1)
6. Verdopple bei SN2 erst c(RX), dann c(OH⁻). Wie ändert sich v₀? [Kinetik SN2](?mode=kinetik&weg=SN2&crx=0.1&cnu=0.2)
7. Mach dasselbe bei SN1. Warum bleibt v₀ gleich, wenn c(OH⁻) steigt? [Kinetik SN1](?mode=kinetik&weg=SN1&crx=0.1&cnu=0.2)
8. Gehe die Substrate von Methyl bis tertiär durch. Wann kippt der Weg von SN2 zu SN1? [Einflüsse](?mode=einfluss&sub=prim&lg=Br&nu=OH&lm=protic&lvl=vertieft)
9. Nimm ein sekundäres Substrat und wechsle Nucleophil und Lösemittel. [Sekundär](?mode=einfluss&sub=sek&lg=Br&nu=H2O&lm=protic&lvl=vertieft)
10. Lass das Hydroxid-Ion von vorn angreifen. Was passiert? [Stereochemie](?mode=stereo&sw=sn2&seite=vorn&lvl=vertieft)
11. Vergleiche SN2 und SN1 am Polarimeter. [Racemat](?mode=stereo&sw=sn1&lvl=vertieft)
12. Starte die Silbernitrat-Probe. In welcher Reihenfolge werden die Gläser trüb? [Abgangsgruppen](?mode=versuch&reihe=abgang&bad=0&tempo=10)
13. Vergleiche primär, sekundär und tertiär im Wasserbad. [Substrate](?mode=versuch&reihe=substrat&bad=1&tempo=10)

## Aufgaben

### Aufgabe 1: Wer ist wer?

[Aufgabe laden](?mode=ueben&qn=1) Brommethan reagiert mit Natronlauge zu Methanol. Benenne Substrat, Nucleophil, Elektrophil und Abgangsgruppe.

<details>
<summary>Lösung anzeigen</summary>

Substrat ist Brommethan. Das Hydroxid-Ion ist das Nucleophil, es greift mit einem freien Elektronenpaar an. Elektrophil ist das δ+-C-Atom in CH₃Br. Abgangsgruppe ist das Bromid-Ion.

</details>

### Aufgabe 2: Ein oder zwei Schritte?

[Aufgabe laden](?mode=ueben&qn=4) Worin unterscheiden sich SN2 und SN1 im Ablauf und im Energieprofil?

<details>
<summary>Lösung anzeigen</summary>

SN2 läuft in einem Schritt über einen Übergangszustand (ein Maximum, keine Zwischenstufe). SN1 läuft in mehreren Schritten über das Carbokation als Zwischenstufe (Minimum zwischen zwei Maxima). Das erste Maximum, die Heterolyse, ist das höchste.

</details>

### Aufgabe 3: Silbernitrat

[Aufgabe laden](?mode=ueben&qn=5) Warum fällt bei 2-Brom-2-methylpropan sofort ein Niederschlag aus, bei 1-Chlorbutan aber kaum?

<details>
<summary>Lösung anzeigen</summary>

Das tertiäre Bromid bildet schnell ein stabiles Carbokation (SN1); das Bromid-Ion wird frei und fällt als AgBr aus. 1-Chlorbutan ist primär (kein stabiles Kation), und Chlorid ist eine schlechte Abgangsgruppe (starke C–Cl-Bindung).

</details>

### Aufgabe 4: Anfangsgeschwindigkeit (erhöhtes Niveau)

[Aufgabe laden](?mode=ueben&qn=7) SN2 mit $k = 0{,}05$ L/(mol·s), $c(\mathrm{RX}) = 0{,}10$ mol/L und $c(\mathrm{OH^-}) = 0{,}20$ mol/L. Berechne $v_0$.

<details>
<summary>Lösung anzeigen</summary>

$v_0 = k \cdot c(\mathrm{RX}) \cdot c(\mathrm{OH^-}) = 0{,}05 \cdot 0{,}10 \cdot 0{,}20 = 1{,}0 \cdot 10^{-3}$ mol/(L·s).

</details>

### Aufgabe 5: Ordnung bestimmen (erhöhtes Niveau)

[Aufgabe laden](?mode=ueben&qn=8) Wird c(OH⁻) verdoppelt, bleibt $v_0$ gleich. Wird c(RX) verdoppelt, verdoppelt sich $v_0$. Welcher Mechanismus liegt vor?

<details>
<summary>Lösung anzeigen</summary>

$v = k \cdot c(\mathrm{RX})$, erste Ordnung: SN1. Das Nucleophil reagiert erst nach dem langsamen Schritt.

</details>

### Aufgabe 6: Halbwertszeit (erhöhtes Niveau)

[Aufgabe laden](?mode=ueben&qn=12) Eine SN1-Reaktion hat $k = 0{,}02$ 1/s. Berechne die Halbwertszeit.

<details>
<summary>Lösung anzeigen</summary>

$t_{1/2} = \ln 2 / k = 0{,}693 / 0{,}02 \approx 34{,}7$ s – unabhängig von der Startkonzentration.

</details>

### Aufgabe 7: Walden-Umkehr (erhöhtes Niveau)

[Aufgabe laden](?mode=ueben&qn=10) (R)-2-Brombutan reagiert nach SN2 mit OH⁻. Welches Produkt entsteht? Was entstünde nach SN1?

<details>
<summary>Lösung anzeigen</summary>

Nach SN2 entsteht (S)-Butan-2-ol: Das OH steht gegenüber der früheren Br-Position, die übrigen Gruppen klappen um. Nach SN1 entsteht über das ebene Carbokation ein Racemat aus (R)- und (S)-Butan-2-ol.

</details>

### Aufgabe 8: Abgangsgruppe (erhöhtes Niveau)

[Aufgabe laden](?mode=ueben&qn=13) Warum reagiert Iodbutan schneller als Chlorbutan?

<details>
<summary>Lösung anzeigen</summary>

Die C–I-Bindung (≈ 238 kJ/mol) ist viel schwächer als die C–Cl-Bindung (≈ 338 kJ/mol). Das große Iodid-Ion trägt die negative Ladung gut; es ist eine sehr schwache Base und damit eine gute Abgangsgruppe.

</details>

## Häufige Fehlvorstellungen

- **„Das Nucleophil greift dort an, wo das Brom sitzt.“** – Bei SN2 greift es genau gegenüber an (Rückseitenangriff); von vorn stoßen die Elektronenpaare des Broms ab.
- **„Der Übergangszustand ist ein Zwischenprodukt.“** – Er ist ein Energiemaximum und existiert nur einen Augenblick. Zwischenstufen (bei SN1 das Carbokation) sind Minima.
- **„Was mitreagiert, steht auch im Geschwindigkeitsgesetz.“** – Bei SN1 wird OH⁻ verbraucht, steht aber nicht im Gesetz: Es reagiert erst nach dem langsamen Schritt.
- **„Tertiäre Halogenalkane reagieren langsamer, weil sie größer sind.“** – Das gilt nur für SN2. Nach SN1 reagieren sie am schnellsten.
- **„Silbernitrat weist das Halogenalkan nach.“** – Es weist nur frei gewordene Halogenid-Ionen nach; das Halogenalkan selbst fällt nichts.
- **„Aus R wird bei SN2 immer S.“** – Umgekehrt wird die räumliche Anordnung. Ob sich der Buchstabe ändert, hängt von den Prioritäten ab.

## Modellgrenzen

- SN1 und SN2 sind Grenzfälle. Viele Reaktionen, vor allem an sekundären C-Atomen, laufen gemischt ab.
- Die Geschwindigkeitskonstanten der Kinetik (k(SN2) = 0,05 L/(mol·s), k(SN1) = 0,02 1/s) und die Zeiten im Silbernitrat-Versuch sind Modellwerte in der richtigen Reihenfolge, keine Messwerte.
- Die relativen Geschwindigkeiten in „Einflüsse“ sind Größenordnungen nach Lehrbuchtabellen, logarithmisch dargestellt; der Anteil SN1/SN2 ist ein Modell.
- Mit starken Basen konkurriert die **Eliminierung** (Alkene entstehen), besonders bei tertiären Halogenalkanen und in der Wärme. Die Simulation zeigt sie nicht.
- Bei SN1 entsteht oft ein kleiner Überschuss des invertierten Produkts (Ionenpaar); die Simulation zeigt das ideale Racemat.
- Die Höhen im Energieprofil sind geschätzt. Das räumliche Modell zeigt die Moleküle ohne Lösemittel.

## Sicherheit

Halogenalkane sind gesundheitsschädlich, einige stehen im Verdacht, Krebs zu erzeugen: nur im Abzug, mit Schutzbrille und Handschuhen. Silbernitrat ist ätzend und färbt die Haut dunkel. Ethanol ist leicht entzündlich – nur Wasserbad, keine offene Flamme. Für den Realversuch gilt die Gefährdungsbeurteilung der Schule.

## Ideen für den Unterricht

- **Regenschirm-Modell:** Einen Regenschirm im Wind umklappen lassen und dann in der Simulation das SN2-Produkt mit dem Edukt vergleichen.
- **Forschungsfrage Kinetik:** Erst die Messreihe ansehen, die Ordnung bestimmen und daraus den Mechanismus ableiten – nicht umgekehrt.
- **Vorhersage-Spiel:** In „Einflüsse“ zuerst tippen, ob SN1 oder SN2 überwiegt, dann die Bedingungen einstellen und prüfen.
- **Verknüpfung:** Mit der elektrophilen Addition vergleichen (Carbokation als gemeinsame Zwischenstufe) und mit der Eliminierung als Konkurrenzreaktion.
