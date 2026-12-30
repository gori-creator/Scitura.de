---
description: Genregulation bei Bakterien zum Ausprobieren. Lac-Operon und Trp-Operon, Repressor, cAMP und CAP, Zeitverlauf, Wachstum mit zwei Zuckern, Mutanten und Aufgaben.
---

## Worum geht es?

Ein Bakterium wie *Escherichia coli* braucht nicht alle Enzyme zu jeder Zeit. Enzyme herzustellen kostet **Energie** und **Baustoffe**. Deshalb werden viele Gene nur dann stark abgelesen, wenn ihre Produkte gebraucht werden. Das nennt man **Genregulation**. Kein Bakterium entscheidet dabei bewusst. Moleküle stoßen zufällig zusammen und binden aneinander.

### Aufbau eines Operons

Ein **Operon** ist ein Stück DNA, bei dem mehrere Gene gemeinsam abgelesen werden. Die Idee stammt von Jacob und Monod.

| Teil | Aufgabe |
|---|---|
| Regulatorgen (lacI) | Bauplan für den Repressor, mit eigenem Promotor |
| Promotor | hier bindet die RNA-Polymerase |
| Operator | hier kann der Repressor binden |
| Strukturgene (lacZ, lacY, lacA) | Baupläne der Enzyme |

| Strukturgen | Protein | Aufgabe |
|---|---|---|
| lacZ | β-Galactosidase | spaltet Lactose in Glucose und Galactose |
| lacY | Permease | bringt Lactose durch die Membran |
| lacA | Transacetylase | überträgt Acetylgruppen |

### Lac-Operon: Substratinduktion

Ohne Lactose sitzt der **Repressor** auf dem Operator. Die RNA-Polymerase kommt nicht weiter. Gelangt Lactose in die Zelle, entsteht daraus **Allolactose**. Sie bindet an den Repressor, nicht an die DNA. Der Repressor ändert seine Form und löst sich. Ist die Lactose verbraucht, nimmt er wieder seine alte Form an.

„Aus“ heißt nicht null. Eine kleine **Grundmenge** an Permease und β-Galactosidase bleibt. Ohne sie käme kaum Lactose in die Zelle.

### Glucose geht vor

Glucose ist der bevorzugte Zucker. Fehlt sie, bildet die Zelle viel **cAMP**. cAMP bindet an das Protein **CAP**. CAP setzt sich vor den Promotor und hilft der Polymerase. Mit Glucose gibt es wenig cAMP. Dann läuft das Ablesen auch mit Lactose nur schwach. Das heißt **Katabolitrepression**.

| Lactose | Glucose | mRNA im Modell |
|---|---|---|
| nein | nein | 0,1 % |
| nein | ja | 0,1 % |
| ja | ja | 5 % |
| ja | nein | 100 % |

### Trp-Operon: Endprodukt-Repression

Die Gene trpE bis trpA liefern Enzyme, die **Tryptophan** aufbauen. Hier ist der Repressor allein **inaktiv**. Erst wenn Tryptophan an ihn bindet (**Corepressor**), passt er auf den Operator. Ist genug Tryptophan da, wird seine Herstellung gebremst. Im Modell liegen dann 1,5 % statt 100 % mRNA vor.

## Bedienung

- **Aufbau des Operons:** einen Teil antippen und die Aufgabe dazu lesen.
- **Lac-Operon:** Lactose und Glucose mit den großen Schaltern ein- und ausschalten.
- **Trp-Operon:** Tryptophan ein- und ausschalten.
- **Im Zeitverlauf:** Zeitpunkte für Zugabe und Entnahme wählen, im Diagramm den Zeitpunkt ziehen.
- **Zwei Zucker:** Wachstum im Kulturkolben verfolgen, linear oder halblogarithmisch.
- **Mutanten:** erst vorhersagen, dann prüfen.
- **Vergleich:** beide Operons nebeneinander.
- **Üben:** Aufgaben auf zwei Niveaus.

## Modellgrenzen

- Die Moleküle sind stark vergrößert und vereinfacht. Farben und Formen sind **Modellfarben** und Modellformen.
- Der Repressor besteht in Wirklichkeit aus vier Untereinheiten. Er ist als Paar gezeichnet.
- Es gibt weitere Operatoren, und die DNA bildet eine Schleife. Beides fehlt.
- Die Prozentwerte sind **Größenordnungen**, keine Messwerte.
- Allolactose entsteht in der Zelle mithilfe der β-Galactosidase. Bei einer lacZ⁻-Mutante wäre deshalb auch das Anschalten durch Lactose gestört. Das Modell lässt das weg.
- Beim Trp-Operon gibt es noch die **Attenuation**. Sie bricht das Ablesen früh ab. Das Modell zeigt sie nicht.
- Glucose hemmt außerdem die Permease. Das zeigt das Modell nicht.
- Zeiten beim Wachstum sind Richtwerte. Sie hängen von Stamm, Nährlösung und Temperatur ab.
- Bei Eukaryoten läuft die Genregulation anders.
- Versuche mit Bakterien gehören ins Labor. Sie sind nichts für zu Hause.

## Ausprobieren

1. Schalte die Lactose ein und beobachte den Repressor. [Beispiel laden](?mode=lac)
2. Vergleiche die mRNA mit und ohne Glucose. [Beispiel laden](?mode=lac&lac=1&glu=1)
3. Gib beim Trp-Operon Tryptophan dazu. [Beispiel laden](?mode=trp)
4. Verfolge, wie lange die Enzyme nach der Entnahme der Lactose bleiben. [Beispiel laden](?mode=zeit&t=175)
5. Stelle die Wachstumskurve halblogarithmisch dar. [Beispiel laden](?mode=diaux&t=300&log=1)

## Aufgaben

### Aufgabe 1: Ohne Lactose

Wo sitzt der Repressor, und was macht die Polymerase? [Aufgabe laden](?mode=lac&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Der Repressor sitzt auf dem Operator. Die RNA-Polymerase kann binden, kommt aber nicht weiter. Es entsteht nur eine kleine Grundmenge mRNA, im Modell 0,1 %.

</details>

### Aufgabe 2: Beide Zucker

Lactose und Glucose sind da. Wie viel mRNA entsteht? [Aufgabe laden](?mode=lac&lac=1&glu=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Wenig, im Modell 5 %. Der Operator ist frei. Es gibt aber wenig cAMP, deshalb hilft CAP nicht. Ohne Glucose wären es 100 %, also 20-mal so viel.

</details>

### Aufgabe 3: Tryptophan

Warum stoppt das Trp-Operon, wenn Tryptophan da ist? [Aufgabe laden](?mode=trp&trp=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Tryptophan bindet an den Repressor. Erst dadurch wird er aktiv und setzt sich auf den Operator. So stellt die Zelle nichts her, was schon da ist.

</details>

### Aufgabe 4: Mutante lacIˢ

Der Repressor kann keine Allolactose binden. Entsteht mit Lactose das Enzym? [Aufgabe laden](?mode=mut&fall=is&lac=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nein. Der Repressor bleibt auf dem Operator. Die Gene sind immer aus.

</details>

### Aufgabe 5: Mutante lacOᶜ

Der Operator bindet den Repressor nicht. Was geschieht ohne Lactose? [Aufgabe laden](?mode=mut&fall=o&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Gene werden trotzdem abgelesen. Die Enzyme entstehen immer. Die Zelle verschwendet dabei Energie und Baustoffe.

</details>

### Aufgabe 6: Schnell und langsam

Warum folgt die Enzymmenge der mRNA nur langsam? [Aufgabe laden](?mode=zeit&t=40&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die mRNA zerfällt nach wenigen Minuten und ist schnell auf- und abgebaut. Enzyme sammeln sich erst an. Danach werden sie vor allem durch das Wachstum verdünnt.

</details>

### Aufgabe 7: Die Pause

Warum wächst die Kultur zwischen den beiden Anstiegen nicht? [Aufgabe laden](?mode=diaux&t=135&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Glucose ist verbraucht. Die Zellen müssen erst Permease und β-Galactosidase in großer Menge bilden. Dieses Muster heißt **Diauxie**.

</details>

### Aufgabe 8: Verdopplungen

Mit Glucose verdoppeln sich die Zellen alle 30 min. Auf das Wievielfache wächst die Kultur in 120 min? Danach kommen 2 Verdopplungen mit Lactose. Wie viel ist es insgesamt?

<details>
<summary>Lösung anzeigen</summary>

$120 : 30 = 4$ Verdopplungen, also das $2^4 = 16$-Fache. Mit zwei weiteren Verdopplungen wird es das $16 \cdot 4 = 64$-Fache.

</details>

## Ideen für den Unterricht

- **Rollenspiel:** Gruppen übernehmen Operator, Repressor, Polymerase und Lactose. So wird sichtbar, wer woran bindet.
- **Vorhersagen:** Vor jeder Mutante in der Simulation erst eine Vermutung mit Begründung aufschreiben.
- **Regelkreis:** Das Trp-Operon als negative Rückkopplung zeichnen. Ein Vergleich bietet sich mit [Blutzucker und Hormone](../../koerper-des-menschen/blutzucker-hormone/) an.
- **Vorwissen:** [Vom Gen zum Protein](../proteinbiosynthese/) erklärt Transkription und Translation. Wie Enzyme arbeiten, zeigt [Enzyme](../../stoffwechsel/enzyme/).
- **Typische Fehlvorstellungen:**
  - „Alle Gene sind immer aktiv.“ Ohne Lactose liegt fast keine lac-mRNA vor.
  - „Lactose bindet an die DNA.“ Allolactose bindet an den Repressor.
  - „Der Repressor wird zerstört.“ Er ändert nur seine Form.
  - „Das Bakterium entscheidet.“ Moleküle binden zufällig.
  - „Aus heißt null Enzyme.“ Eine kleine Grundmenge bleibt.
