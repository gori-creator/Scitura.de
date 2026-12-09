---
description: Elektrochemische Spannungsreihe interaktiv – Standardpotenziale gegen die Wasserstoff-Halbzelle messen, Redoxpaare ordnen und vorhersagen, ob Metalle mit Salzlösungen und Säuren oder Halogene mit Halogeniden reagieren.
---

## Worum geht es?

Stellt man einen Zinkstreifen in Kupfersulfatlösung, überzieht er sich mit Kupfer. Ein Kupferstreifen in Zinksulfatlösung bleibt dagegen blank. Zink gibt also Elektronen an Kupfer-Ionen ab, umgekehrt geschieht nichts. Solche Beobachtungen lassen sich für viele Stoffe ordnen. Das Ergebnis ist die **elektrochemische Spannungsreihe**.

Jede Zeile der Reihe ist ein **Redoxpaar**: eine oxidierte Form, die Elektronen aufnehmen kann, und die zugehörige reduzierte Form. Man schreibt es immer als Reduktion:

$$
\text{Ox} + z\,\text{e}^- \rightleftharpoons \text{Red} \qquad \text{zum Beispiel} \quad \text{Cu}^{2+} + 2\,\text{e}^- \rightleftharpoons \text{Cu}
$$

Jedes Paar hat ein **Standardpotenzial** $E°$. Es gibt an, wie stark die oxidierte Form Elektronen anzieht.

**Wie misst man ein Standardpotenzial?** Ein einzelnes Potenzial lässt sich nicht messen, denn ein Messgerät braucht immer zwei Anschlüsse. Man schaltet deshalb jede Halbzelle gegen dieselbe **Bezugshalbzelle**. Vereinbart ist die **Standard-Wasserstoff-Halbzelle**: ein platiniertes Platinblech, umspült von Wasserstoff (1 bar), in einer Säure mit $c(\text{H}^+) = 1\,\tfrac{\text{mol}}{\text{L}}$. Ihr Potenzial wird auf $E° = 0\,\text{V}$ **festgelegt**. Diese Null ist eine Vereinbarung, keine Eigenschaft des Wasserstoffs.

Der COM-Anschluss des Messgeräts liegt am Bezug, der V-Anschluss an der Messhalbzelle. Die Anzeige ist dann

$$
U = E°(\text{Messhalbzelle}) - E°(\text{Bezug}) .
$$

Zink zeigt $-0{,}76\,\text{V}$: Das Zinkblech ist der Minuspol, Zink gibt leichter Elektronen ab als Wasserstoff. Kupfer zeigt $+0{,}34\,\text{V}$: Hier ist die Wasserstoff-Halbzelle der Minuspol. Alle Werte gelten unter **Standardbedingungen** (25 °C, 1 mol/L, 1 bar).

**Die Reihe lesen.** Ordnet man die Paare nach $E°$, entsteht eine Leiter:

- **Oben links** stehen die **stärksten Oxidationsmittel**: Fluor, Permanganat, Chlor. Sie nehmen sehr leicht Elektronen auf.
- **Unten rechts** stehen die **stärksten Reduktionsmittel**: Lithium, Kalium, Magnesium. Sie geben sehr leicht Elektronen ab.
- Metalle unterhalb des Wasserstoffs heißen **unedel** ($E° < 0$), Metalle oberhalb **edel** ($E° > 0$).

Ein starkes Oxidationsmittel hat immer ein schwaches Reduktionsmittel als Partner. Fluor nimmt Elektronen extrem leicht auf, das Fluorid-Ion gibt sie dafür so gut wie nie wieder ab.

**Vorhersage mit der Reihe.** Eine Redoxreaktion läuft freiwillig ab, wenn die **oxidierte Form des oberen Paars** mit der **reduzierten Form des unteren Paars** zusammentrifft. In der Leiter führt der Pfeil also von oben links nach unten rechts. Die treibende Spannung ist

$$
\Delta E° = E°(\text{Paar des Oxidationsmittels}) - E°(\text{Paar des Reduktionsmittels}) > 0 .
$$

Beispiel Zink in Kupfersulfatlösung: $\Delta E° = 0{,}34\,\text{V} - (-0{,}76\,\text{V}) = 1{,}10\,\text{V} > 0$, also

$$
\text{Zn(s)} + \text{Cu}^{2+}\text{(aq)} \rightarrow \text{Zn}^{2+}\text{(aq)} + \text{Cu(s)} .
$$

Für Kupfer in Zinksulfatlösung wäre $\Delta E° = -1{,}10\,\text{V}$: keine Reaktion.

**Metalle und Säuren.** In Salzsäure ist $\text{H}^+$ das Oxidationsmittel ($E° = 0$). Metalle mit $E° < 0$ können sich darin unter Wasserstoffentwicklung lösen, Kupfer und Silber nicht. In Salpetersäure oxidiert dagegen das **Nitrat-Ion** ($E° = 0{,}96\,\text{V}$). Deshalb löst sich Kupfer darin.

**Nichtmetalle.** Die Reihe gilt nicht nur für Metalle. Bei den Halogenen nimmt die Oxidationskraft von oben nach unten im Periodensystem ab: $E°(\text{Cl}_2/\text{Cl}^-) = 1{,}36\,\text{V}$, $E°(\text{Br}_2/\text{Br}^-) = 1{,}07\,\text{V}$, $E°(\text{I}_2/\text{I}^-) = 0{,}54\,\text{V}$. Chlor oxidiert also Bromid und Iodid, Brom nur Iodid, Iod keines von beiden. Schüttelt man mit Heptan aus, sieht man das freie Halogen gut: Brom färbt das Heptan orangebraun, Iod violett.

**Ob, nicht wie schnell.** Die Spannungsreihe sagt nur, **ob** eine Reaktion ablaufen kann, nicht **wie schnell**. Aluminium steht weit unten und reagiert trotzdem kaum mit Kupfersulfatlösung, weil eine dünne Oxidschicht es schützt. Blei sollte sich laut Reihe in Salzsäure lösen ($\Delta E° = 0{,}13\,\text{V}$). Es bildet aber schwer lösliches Bleichlorid auf der Oberfläche, und Wasserstoff entsteht an Blei nur sehr langsam. Die Simulation lässt alle Reaktionen gleich schnell ablaufen und nennt solche Hemmungen ausdrücklich.

Die Werte stammen aus Tabellen (hier: CRC Handbook, auf zwei Stellen gerundet). Schulbücher weichen manchmal in der zweiten Nachkommastelle ab.

### Vertieft: Energie und Gleichgewicht

Aus $\Delta E°$ folgen die freie Standard-Reaktionsenthalpie und die Gleichgewichtskonstante:

$$
\Delta_r G° = -z \cdot F \cdot \Delta E°, \qquad K = e^{\frac{z \cdot F \cdot \Delta E°}{R \cdot T}}
$$

mit der Zahl $z$ der übertragenen Elektronen, $F = 96\,485\,\tfrac{\text{C}}{\text{mol}}$, $R = 8{,}314\,\tfrac{\text{J}}{\text{mol·K}}$ und $T = 298{,}15\,\text{K}$. Schon $\Delta E° = 0{,}46\,\text{V}$ (Kupfer und Silber-Ionen, $z = 2$) ergibt $K \approx 3{,}6 \cdot 10^{15}$: Die Reaktion läuft praktisch vollständig ab.

Bei Paaren mit Wasserstoff-Ionen in der Gleichung (Permanganat, Dichromat, Nitrat) gilt $E°$ für $c(\text{H}^+) = 1\,\tfrac{\text{mol}}{\text{L}}$. Bei anderen pH-Werten verschiebt sich das Potenzial. Das beschreibt die Nernst-Gleichung.

## Ausprobieren

1. Tippe zwei Redoxpaare auf der Leiter an. Wohin zeigt der Pfeil, und wie groß ist $\Delta E°$? [Reihe der Metalle](?set=metals)
2. Miss Zink, Eisen, Kupfer und Silber gegen die Wasserstoff-Halbzelle und trage die Werte ein. Entsteht die Reihe? [Messen](?mode=messen)
3. Schalte den Bezug auf Kupfer um und trage dieselben Halbzellen noch einmal ein. Was ändert sich, was bleibt gleich? [Bezug Kupfer](?mode=messen&ref=cu)
4. Sage vorher, ob Zink mit Kupfersulfatlösung reagiert, und spiele den Versuch ab. Vergleiche mit Kupfer in Zinksulfatlösung. [Zink in CuSO₄](?mode=metalle&metal=zn&sol=cuso4) · [Kupfer in ZnSO₄](?mode=metalle&metal=cu&sol=znso4)
5. Fülle die Versuchsmatrix: Welche Metalle reagieren mit Salzsäure? [Metalle in Salzsäure](?mode=metalle&sol=hcl&ask=0)
6. Gib Chlorwasser zu Kaliumbromid- und Kaliumiodidlösung und schüttle mit Heptan aus. [Chlor und Bromid](?mode=halogene&hal=cl2&halide=br2&hep=1)
7. Schau dir die Nichtmetalle an. Warum steht Fluor ganz oben, das Fluorid-Ion aber ganz rechts unten als schwächstes Reduktionsmittel? [Nichtmetalle](?set=nonmetals&a=f2&b=cl2)
8. Vertieft: Berechne $\Delta_r G°$ und $K$ für Permanganat und Eisen(II). [Gemischte Tabelle](?lvl=adv&set=all&a=mno4&b=fe3-fe2)

## Aufgaben

### Aufgabe 1: Unedel und edel (Grundniveau)

Ordne Zink, Kupfer, Silber und Magnesium vom unedelsten zum edelsten Metall. Begründe mit der Spannungsreihe. [Aufgabe laden](?a=mg&b=ag&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Magnesium ($-2{,}37\,\text{V}$) < Zink ($-0{,}76\,\text{V}$) < Kupfer ($+0{,}34\,\text{V}$) < Silber ($+0{,}80\,\text{V}$). Je kleiner $E°$, desto leichter gibt das Metall Elektronen ab und desto unedler ist es. Magnesium und Zink stehen unter dem Wasserstoff (unedel), Kupfer und Silber darüber (edel). [In der Simulation zeigen](?a=mg&b=ag)

</details>

### Aufgabe 2: Eisen gegen Wasserstoff (Grundniveau)

Eine Eisen-Halbzelle wird gegen die Standard-Wasserstoff-Halbzelle geschaltet (COM am Wasserstoff). Welchen Wert zeigt das Messgerät? Was bedeutet das Vorzeichen? [Aufgabe laden](?mode=messen&cell=fe2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Das Messgerät zeigt $-0{,}45\,\text{V}$. Das Minuszeichen heißt: Die Eisen-Halbzelle ist der Minuspol. Eisen gibt leichter Elektronen ab als Wasserstoff und wird oxidiert ($\text{Fe} \rightarrow \text{Fe}^{2+} + 2\,\text{e}^-$). Also ist $E°(\text{Fe}^{2+}/\text{Fe}) = -0{,}45\,\text{V}$. [In der Simulation zeigen](?mode=messen&cell=fe2)

</details>

### Aufgabe 3: Eisennagel in Kupfersulfatlösung (Grundniveau)

Reagiert Eisen mit Kupfersulfatlösung? Stelle gegebenenfalls die Reaktionsgleichung auf und berechne $\Delta E°$. [Aufgabe laden](?mode=metalle&metal=fe&sol=cuso4&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Ja. Cu²⁺ steht oben links, Eisen unten rechts: $\Delta E° = 0{,}34\,\text{V} - (-0{,}45\,\text{V}) = 0{,}79\,\text{V} > 0$.

$\text{Fe(s)} + \text{Cu}^{2+}\text{(aq)} \rightarrow \text{Fe}^{2+}\text{(aq)} + \text{Cu(s)}$

Der Nagel überzieht sich mit Kupfer, die blaue Lösung wird blasser und schließlich blassgrün. [In der Simulation zeigen](?mode=metalle&metal=fe&sol=cuso4&ask=0)

</details>

### Aufgabe 4: Kupfer in Zinksulfatlösung (Grundniveau)

Ein Kupferblech steht eine Stunde in Zinksulfatlösung. Was beobachtest du? Begründe mit der Reihe. [Aufgabe laden](?mode=metalle&metal=cu&sol=znso4&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nichts. Das Oxidationsmittel wären Zn²⁺-Ionen mit $E° = -0{,}76\,\text{V}$. Sie stehen **unter** dem Paar Cu²⁺/Cu ($+0{,}34\,\text{V}$) und können Kupfer nicht oxidieren: $\Delta E° = -1{,}10\,\text{V} < 0$. Umgekehrt (Zink in Kupfersulfat) läuft die Reaktion ab. [In der Simulation zeigen](?mode=metalle&metal=cu&sol=znso4&ask=0)

</details>

### Aufgabe 5: Metalle in Salzsäure (Grundniveau)

Welche der Metalle Magnesium, Zink, Eisen, Zinn, Blei, Kupfer und Silber lösen sich nach der Spannungsreihe in Salzsäure? Was fällt bei Blei auf? [Aufgabe laden](?mode=metalle&metal=mg&sol=hcl&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Alle mit $E° < 0$: Magnesium, Zink, Eisen, Zinn und Blei. Zum Beispiel $\text{Mg(s)} + 2\,\text{H}^+\text{(aq)} \rightarrow \text{Mg}^{2+}\text{(aq)} + \text{H}_2\text{(g)}$. Kupfer und Silber stehen über dem Wasserstoff und lösen sich nicht. Blei reagiert trotz $\Delta E° = 0{,}13\,\text{V}$ kaum: Schwer lösliches Bleichlorid bedeckt die Oberfläche, und Wasserstoff entsteht an Blei nur langsam. Die Reihe sagt nichts über die Geschwindigkeit. [In der Simulation zeigen](?mode=metalle&metal=pb&sol=hcl&ask=0)

</details>

### Aufgabe 6: Chlorwasser und Kaliumiodid (Grundniveau)

Zu Kaliumiodidlösung wird Chlorwasser gegeben, danach wird mit Heptan ausgeschüttelt. Was beobachtest du? Stelle die Reaktionsgleichung auf. [Aufgabe laden](?mode=halogene&hal=cl2&halide=i2&hep=1&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Lösung wird braun, die Heptanphase violett: Es entsteht Iod.

$\text{Cl}_2\text{(aq)} + 2\,\text{I}^-\text{(aq)} \rightarrow 2\,\text{Cl}^-\text{(aq)} + \text{I}_2\text{(aq)}$

$\Delta E° = 1{,}36\,\text{V} - 0{,}54\,\text{V} = 0{,}82\,\text{V}$. Chlor ist das stärkere Oxidationsmittel und nimmt den Iodid-Ionen die Elektronen ab. [In der Simulation zeigen](?mode=halogene&hal=cl2&halide=i2&hep=1&ask=0)

</details>

### Aufgabe 7: Der Bezug spielt keine Rolle (erhöhtes Niveau)

Gegen die Kupfer-Halbzelle gemessen zeigt Silber $+0{,}46\,\text{V}$. Gegen die Wasserstoff-Halbzelle gemessen zeigt Kupfer $+0{,}34\,\text{V}$ und Silber $+0{,}80\,\text{V}$. Welche Spannung hat die Zelle Kupfer/Silber? Zeige, dass das Ergebnis vom Bezug nicht abhängt. [Aufgabe laden](?mode=messen&ref=cu&cell=ag&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Mit Bezug Wasserstoff: $\Delta E° = 0{,}80\,\text{V} - 0{,}34\,\text{V} = 0{,}46\,\text{V}$. Mit Bezug Kupfer: $\Delta E° = 0{,}46\,\text{V} - 0\,\text{V} = 0{,}46\,\text{V}$. Ein anderer Bezug verschiebt alle Werte um denselben Betrag (hier $-0{,}34\,\text{V}$). Differenzen bleiben gleich. Die Null ist eine Vereinbarung. [In der Simulation zeigen](?mode=messen&ref=cu&cell=ag)

</details>

### Aufgabe 8: Energie und Gleichgewicht bei Kupfer und Silber (erhöhtes Niveau)

Berechne für $\text{Cu} + 2\,\text{Ag}^+ \rightarrow \text{Cu}^{2+} + 2\,\text{Ag}$ die freie Standard-Reaktionsenthalpie und die Gleichgewichtskonstante bei 25 °C. [Aufgabe laden](?lvl=adv&a=cu&b=ag&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$z = 2$, $\Delta E° = 0{,}46\,\text{V}$.

$\Delta_r G° = -2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}} \cdot 0{,}46\,\text{V} \approx -88{,}8\,\tfrac{\text{kJ}}{\text{mol}}$

$K = e^{\frac{2 \cdot 96\,485 \cdot 0{,}46}{8{,}314 \cdot 298{,}15}} \approx 3{,}6 \cdot 10^{15}$

Das Gleichgewicht liegt praktisch vollständig auf der Seite von Cu²⁺ und Silber. [In der Simulation zeigen](?lvl=adv&a=cu&b=ag)

</details>

### Aufgabe 9: Kupfer in Salpetersäure (erhöhtes Niveau)

Kupfer löst sich nicht in Salzsäure, wohl aber in Salpetersäure. Dabei entsteht farbloses Stickstoffmonooxid. Stelle die Reaktionsgleichung auf und berechne $\Delta E°$. [Aufgabe laden](?mode=metalle&lvl=adv&metal=cu&sol=hno3&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Oxidationsmittel ist das Nitrat-Ion: $\text{NO}_3^- + 4\,\text{H}^+ + 3\,\text{e}^- \rightarrow \text{NO} + 2\,\text{H}_2\text{O}$ mit $E° = 0{,}96\,\text{V}$. Elektronenausgleich mit dem Faktor 3 (Kupfer) und 2 (Nitrat), $z = 6$:

$3\,\text{Cu(s)} + 2\,\text{NO}_3^-\text{(aq)} + 8\,\text{H}^+\text{(aq)} \rightarrow 3\,\text{Cu}^{2+}\text{(aq)} + 2\,\text{NO(g)} + 4\,\text{H}_2\text{O(l)}$

$\Delta E° = 0{,}96\,\text{V} - 0{,}34\,\text{V} = 0{,}62\,\text{V}$, $\Delta_r G° \approx -358{,}9\,\tfrac{\text{kJ}}{\text{mol}}$. An der Luft wird NO zu braunem NO₂ oxidiert. [In der Simulation zeigen](?mode=metalle&lvl=adv&metal=cu&sol=hno3&ask=0)

</details>

### Aufgabe 10: Brom, Chlorid und Iodid (erhöhtes Niveau)

Warum oxidiert Bromwasser Iodid-Ionen, aber keine Chlorid-Ionen? Begründe mit den Standardpotenzialen. [Aufgabe laden](?mode=halogene&hal=br2&halide=i2&ask=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Brom mit Iodid: $\Delta E° = 1{,}07\,\text{V} - 0{,}54\,\text{V} = 0{,}53\,\text{V} > 0$, also $\text{Br}_2 + 2\,\text{I}^- \rightarrow 2\,\text{Br}^- + \text{I}_2$. Brom mit Chlorid: $\Delta E° = 1{,}07\,\text{V} - 1{,}36\,\text{V} = -0{,}29\,\text{V} < 0$, keine Reaktion. Chlor ist ein stärkeres Oxidationsmittel als Brom, deshalb gibt Chlorid seine Elektronen nicht an Brom ab. [In der Simulation zeigen](?mode=halogene&hal=br2&halide=cl2&ask=0)

</details>

### Aufgabe 11: Aluminium und Kupfersulfat (erhöhtes Niveau)

Aluminium hat $E° = -1{,}66\,\text{V}$. Trotzdem passiert mit einem Aluminiumblech in Kupfersulfatlösung lange fast nichts. Gibt man etwas Kochsalz dazu, setzt die Reaktion ein. Erkläre. [Aufgabe laden](?a=al&b=cu&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Laut Reihe sollte die Reaktion ablaufen: $2\,\text{Al} + 3\,\text{Cu}^{2+} \rightarrow 2\,\text{Al}^{3+} + 3\,\text{Cu}$ mit $\Delta E° = 0{,}34\,\text{V} - (-1{,}66\,\text{V}) = 2{,}00\,\text{V}$. Aluminium ist aber mit einer dichten, festen Oxidschicht überzogen. Sie trennt das Metall von der Lösung (Passivierung). Chlorid-Ionen greifen die Oxidschicht an, danach reagiert das Blech heftig. Die Spannungsreihe sagt, **ob** eine Reaktion möglich ist, nicht **wie schnell** sie abläuft. [In der Simulation zeigen](?a=al&b=cu)

</details>

### Aufgabe 12: Permanganat und Eisen(II) (erhöhtes Niveau)

Kaliumpermanganatlösung wird zu einer sauren Eisen(II)-sulfatlösung getropft. Stelle die Reaktionsgleichung auf und berechne $\Delta E°$. [Aufgabe laden](?lvl=adv&set=all&a=mno4&b=fe3-fe2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Reduktion: $\text{MnO}_4^- + 8\,\text{H}^+ + 5\,\text{e}^- \rightarrow \text{Mn}^{2+} + 4\,\text{H}_2\text{O}$ ($E° = 1{,}51\,\text{V}$). Oxidation: $\text{Fe}^{2+} \rightarrow \text{Fe}^{3+} + \text{e}^-$, mal 5 ($E° = 0{,}77\,\text{V}$).

$\text{MnO}_4^-\text{(aq)} + 8\,\text{H}^+\text{(aq)} + 5\,\text{Fe}^{2+}\text{(aq)} \rightarrow \text{Mn}^{2+}\text{(aq)} + 4\,\text{H}_2\text{O(l)} + 5\,\text{Fe}^{3+}\text{(aq)}$

$\Delta E° = 1{,}51\,\text{V} - 0{,}77\,\text{V} = 0{,}74\,\text{V}$, $z = 5$. Die violette Farbe verschwindet, solange noch Fe²⁺ da ist. Darauf beruht die Permanganat-Titration. [In der Simulation zeigen](?lvl=adv&set=all&a=mno4&b=fe3-fe2)

</details>

## Lehrplanbezug

Die Spannungsreihe gehört in der Oberstufe fast überall zum verbindlichen Stoff. Eine qualitative Redoxreihe der Metalle („Metall in Salzlösung“) kommt teilweise schon in Klasse 9 oder 10. Je nach Lehrplan gehören dazu:

- Standard-Wasserstoff-Halbzelle als Bezugspunkt, Messung von Standardpotenzialen
- Ordnen von Redoxpaaren, unedle und edle Metalle, Oxidations- und Reduktionsmittel
- Vorhersage freiwilliger Redoxreaktionen, Aufstellen der Gleichungen
- Metalle in Säuren, Halogene und Halogenide
- auf erhöhtem Niveau: $\Delta_r G° = -z \cdot F \cdot \Delta E°$, Gleichgewichtskonstante, pH-abhängige Redoxpaare, Grenzen der Vorhersage (Passivierung, Hemmung)

## Ideen für den Unterricht

- **Realversuch als Einstieg:** Die Versuchsreihe „Metall in Salzlösung“ (Tüpfelplatte oder Reagenzgläser mit Zink, Eisen, Kupfer und den Sulfatlösungen) ist schnell aufgebaut. Die Ergebnisse in der Matrix der Simulation eintragen und vergleichen.
- **Vorhersage zuerst:** „Erst vorhersagen“ ist voreingestellt. Alle legen sich fest, bevor der Versuch abgespielt wird. Die Rückmeldung nennt den Grund.
- **Messen statt nachschlagen:** In „Messen“ nacheinander mehrere Halbzellen eintragen. Die Tabelle ordnet sich selbst zur Reihe. Danach den Bezug auf Kupfer umschalten.
- **Sicherheit:** Schutzbrille. Silbernitrat ist ätzend und umweltgefährlich (GHS05, GHS09), Kupfersulfat gesundheitsschädlich und umweltgefährlich (GHS07, GHS09). Bleinitrat ist giftig und fruchtschädigend und sollte im Realversuch ersetzt werden. Salzsäure ist ätzend. Konzentrierte Salpetersäure, Chlor- und Bromwasser nur im Abzug. Heptan ist leicht entzündlich. Schwermetallreste getrennt sammeln.
- **Typische Fehlvorstellungen:**
  - „Wasserstoff hat 0 V, weil er keine Spannung hat.“ – Die Null ist vereinbart. Mit Kupfer als Bezug verschieben sich alle Werte, die Abstände bleiben.
  - „Ein Metall reagiert mit der Lösung eines Metalls, das tiefer steht.“ – Die Leiter zeigt den Pfeil von oben links nach unten rechts. Zink in Kupfersulfat reagiert, Kupfer in Zinksulfat nicht.
  - „Je größer $\Delta E°$, desto schneller die Reaktion.“ – Aluminium und Blei sind Gegenbeispiele. Die Reihe sagt nichts über Geschwindigkeiten.
  - „Die Spannungsreihe gilt nur für Metalle.“ – Halogene, Sauerstoff und Ionen wie Permanganat stehen ebenso in der Reihe.
  - „Fluor ist reaktiv, also auch das Fluorid-Ion.“ – Starkes Oxidationsmittel, schwaches Reduktionsmittel: Die Leiter färbt beide Seiten passend.
  - „Kupfer löst sich in keiner Säure.“ – In Salpetersäure schon, weil Nitrat das Oxidationsmittel ist.
- **Weiterführend:** Den Aufbau einer Zelle aus zwei Halbzellen zeigt die galvanische Zelle. Wie sich Potenziale mit der Konzentration ändern, beschreibt die Nernst-Gleichung.
