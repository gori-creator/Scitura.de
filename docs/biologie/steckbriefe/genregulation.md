# Genregulation bei Bakterien (genregulation) – Biologie Nr. 25, Entwurf

Klassenstufen: 11–13 (geschätzt) · Voraussetzung: Proteinbiosynthese. Verweise: `proteinbiosynthese`, `enzyme`, `blutzucker` (Regelkreis).

## Lernziele

1. Aufbau eines Operons beschreiben: Regulatorgen, Promotor, Operator, Strukturgene.
2. Substratinduktion am Lac-Operon und Endprodukthemmung (Repression) am Trp-Operon erklären.
3. Die Wirkung von Glucose (Katabolitrepression mit cAMP und CAP) einbeziehen.
4. Eine Wachstumskurve mit zwei Zuckern deuten (Diauxie).
5. Folgen von Mutationen in Regulatorgen, Promotor, Operator und Strukturgenen vorhersagen.
6. Den Nutzen der Regulation begründen: Energie und Baustoffe werden gespart.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Alle Gene sind immer aktiv. | Ohne Lactose liegt fast keine mRNA vor. |
| Lactose bindet an die DNA. | Allolactose bindet an den Repressor, nicht an die DNA. |
| Der Repressor wird bei Lactose zerstört. | Er ändert nur seine Form und wird ohne Lactose wieder aktiv. |
| Das Bakterium entscheidet bewusst. | Moleküle stoßen zufällig zusammen und binden. |
| „Aus“ heißt null Enzyme. | Eine kleine Grundmenge bleibt, sonst käme keine Lactose in die Zelle. |

## Ansichten (`mode`)

1. **Aufbau des Operons** (`bau`; `teil` = regulator/promotor/operator/gene/repressor/polymerase): DNA mit farbigen Abschnitten, Teil antippen, Aufgabe lesen. Strukturgene lacZ, lacY, lacA.
2. **Lac-Operon** (`lac`; `lac` 0/1, `glu` 0/1): bewegte Szene. Ohne Lactose sitzt der Repressor auf dem Operator, die Polymerase kommt nicht weiter. Mit Lactose bindet Allolactose an den Repressor, er löst sich, mRNA und Enzyme entstehen. Ohne Glucose viel cAMP: CAP mit cAMP hilft der Polymerase.
3. **Trp-Operon** (`trp`; `trp` 0/1): Tryptophan bindet an den inaktiven Repressor (Corepressor) und macht ihn aktiv.
4. **Im Zeitverlauf** (`zeit`; `zu` Zugabe-Zeitpunkt, `weg` Entnahme-Zeitpunkt, `t`): Lactose zugeben und wieder entfernen; Kurven für mRNA und Enzymmenge, mRNA reagiert schnell, Enzyme verzögert.
5. **Zwei Zucker** (`diaux`; `t`): Kulturkolben und Wachstumskurve mit Glucose und Lactose: erstes Wachstum, Pause, zweites Wachstum; darunter Mengen von Glucose, Lactose und Enzym.
6. **Mutanten** (`mut`; `fall` = keine/i/is/o/p/z, `lac` 0/1): vorhersagen, ob das Enzym gebildet wird, dann prüfen.
7. **Vergleich** (`vergl`): Lac und Trp nebeneinander mit denselben Schritten; Schalter für das kleine Molekül.
8. **Üben** (`ueben`): mindestens 12 Aufgabenarten, zwei Niveaus.

## Prüfwerte (Richtwerte, Modell)

- Reihenfolge auf der DNA: lacI (eigener Promotor), dann Promotor, Operator, lacZ, lacY, lacA. lacZ: β-Galactosidase (spaltet Lactose in Glucose und Galactose), lacY: Permease (Transport), lacA: Transacetylase.
- mRNA im Modell in Prozent: Lactose nein: 0,1 (egal ob Glucose). Lactose ja und Glucose ja: 5. Lactose ja und Glucose nein: 100.
- Trp: Tryptophan nein: 100; Tryptophan ja: 1,5. Der Repressor ist dort ohne Tryptophan inaktiv. Attenuation nur als Satz in den Grenzen.
- Mutanten (Homozygote, eine Kopie): lacI⁻ (kein wirksamer Repressor): immer an. lacIˢ (Repressor bindet keine Allolactose): immer aus. lacOᶜ (Operator bindet Repressor nicht): immer an. lacP⁻ (Promotor defekt): immer aus. lacZ⁻: Transkription geregelt, aber keine wirksame β-Galactosidase. Ohne Mutation: nur bei Lactose an. (Ohne Glucose betrachtet.)
- Zeitverlauf: dm/dt = α·an − m/τm mit τm = 3 min, dE/dt = β·m − E/τE mit τE = 40 min (Verdünnung durch Wachstum). Kurven auf 100 % normiert.
- Diauxie: Verdopplung mit Glucose alle 30 min, Pause etwa 30 min, mit Lactose alle 45 min. Glucose sinkt zuerst auf fast null, Lactose erst danach. Halblogarithmische Darstellung umschaltbar.

## Grenzen

Moleküle stark vergrößert und vereinfacht, der Repressor (vier Untereinheiten) wird als Paar gezeichnet, weitere Operatoren und die DNA-Schleife fehlen. Prozentwerte sind Größenordnungen. Weitere Regulation (Attenuation, Hemmung der Permease durch Glucose) nur nennen. Bei Eukaryoten läuft Regulation anders. Keine Anleitung für Versuche mit Bakterien zu Hause.

## Bilder

Runde 219: Kulturkolben mit trüber Nährlösung, Schüttelinkubator, Petrischale mit blauen und weißen Kolonien (nur wenn im Text benutzt), Milchglas, Titelbild. Zuerst vorhandene Motive prüfen (Milch, Erlenmeyerkolben, Petrischale). Moleküle immer zeichnen. Für jedes Motiv eine erkennbare gezeichnete Ersatzgrafik.
