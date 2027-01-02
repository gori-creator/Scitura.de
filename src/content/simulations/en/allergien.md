---
description: Understand allergies – first and later contact, IgE, mast cell and histamine, pollen calendar, a drawn skin test and an emergency with 112. With tasks.
---

## What is it about?
In an **allergy** the immune system reacts to a substance that is actually harmless. This substance is called an **allergen**, for example a protein from pollen, from house dust mite droppings, from animal dander, from nuts, or an insect venom.

This page deals with the **immediate type** of allergy: symptoms start soon after contact. Other forms, such as a contact allergy of the skin, work differently.

How common? According to the Robert Koch Institute, 8.8 % of children and adolescents had hay fever within twelve months (KiGGS wave 2). Almost half of adults are sensitised to at least one allergen, about a third to airborne allergens (DEGS1). Sensitised does not mean ill.

## First and later contact
At the **first contact** nothing is felt. Immune cells take up proteins from the pollen. Plasma cells make matching antibodies of the class **IgE**. These sit down on **mast cells**. This is called **sensitisation**.

At a **later contact** an allergen holds two neighbouring IgE on a mast cell. The mast cell empties its granules. **Histamine** and other messengers get into the tissue. The lining swells, you sneeze, the nose runs, the eyes itch.

## At the mast cell
A **blocker** occupies the docking sites for histamine on the target cells. The mast cell still releases histamine, and other messengers keep acting.

For the chart the simulation uses a simple **model** without a unit:

$$R = \frac{b \cdot e}{1 + b \cdot e}$$

b stands for the amount of allergen, e for the loading with IgE. Without IgE (e = 0), R = 0. R is **not a measure of real symptoms**.

## Pollen season
Guide values, depending on weather and place:

| Plants | Season |
|---|---|
| Hazel and alder | from January (sometimes December), peak February to March |
| Birch | April to May |
| Grasses | May to the end of July |
| Mugwort | end of July to late summer |

During longer rain there is usually less pollen in the air.

## Skin test
In a skin prick test at a doctor’s, drops are put on the skin of the forearm. Two controls belong to it: **saline** must cause nothing, **histamine** must raise a wheal. A wheal shows sensitisation. Whether there is an allergy is decided together with the symptoms.

## Intolerance is not an allergy
Someone who cannot tolerate milk sugar has too little of an enzyme that splits it. IgE is not involved.

## Emergency
An **allergic shock** (anaphylaxis) is life-threatening. Signs can be: hives all over the body, swelling of tongue or throat, trouble breathing, dizziness, unconsciousness.

- Call **112** at once, say “allergic shock” and get an adult.
- Use the prescribed **emergency pen** as early as possible, as instructed by the doctor.
- Stay with the person and watch their breathing. If breathing is not normal: CPR (simulation **First aid**).
- Even if things improve: go to hospital.

Your own emergency plan always comes first.

## Controls
- **Contact:** drag the pollen grain onto the lining or tap the steps.
- **Mast cell:** drag the allergen amount in the chart, change the IgE loading, switch the blocker.
- **Pollen calendar:** choose the month, change the weather, find the trigger in the diary.
- **Test fields, emergency, practice:** place drops and judge; look at the pictures or order the steps; 14 kinds of tasks on two levels.

## Limits of the model
- Cells, antibodies and sizes are **models**. A real mast cell carries very many IgE.
- The test persons are invented. In practice a test is read more carefully.
- The calendar shows rough guide values. A pollen service gives the current situation.
- The page makes no diagnosis and recommends no treatment.

## Try it out
1. Follow the first contact to its last step. [Load example](?mode=kontakt&k=1&s=0)
2. Compare with the second contact. [Load example](?mode=kontakt&k=2&s=1)
3. Set the IgE loading to 0 and back to 1. [Load example](?mode=mast&b=3&e=0)
4. Switch the blocker on and compare histamine and effect. [Load example](?mode=mast&b=3&e=1&block=1)
5. Find the trigger in the diary. [Load example](?mode=pollen&fall=3&m=3)
6. Place all drops for person B and judge. [Load example](?mode=test&person=2)

## Tasks
### Task 1: First contact
Explain why there are no symptoms at the first contact. [Load task](?mode=kontakt&k=1&s=0&_hide=1)

<details>
<summary>Show solution</summary>

IgE has to be made first and sit down on mast cells. Only at a later contact can an allergen link two IgE.

</details>

### Task 2: Without IgE
Predict what happens to a mast cell without IgE. [Load task](?mode=mast&b=3&e=0&_hide=1)

<details>
<summary>Show solution</summary>

Nothing: the allergen finds no antibodies to link. In the model R = 0.

</details>

### Task 3: Calculate in the model
Work out R for b = 3 and e = 1. [Load task](?mode=mast&b=3&e=1&_hide=1)

<details>
<summary>Show solution</summary>

R = 3 ÷ (1 + 3) = 0.75.

</details>

### Task 4: Diary
A person has symptoms in February and March. Which plants are possible? [Load task](?mode=pollen&fall=3&m=3&_hide=1)

<details>
<summary>Show solution</summary>

Hazel and alder: their peak is February to March (guide value). Only a doctor can confirm it.

</details>

### Task 5: Finding without symptoms
Person B has a wheal at the grass field but no symptoms. Judge. [Load task](?mode=test&person=2&d=11111111&_hide=1)

<details>
<summary>Show solution</summary>

Person B is sensitised; this does not mean an everyday allergy. Finding and symptoms are judged separately.

</details>

### Task 6: Controls
For person D the histamine field shows no wheal either. What follows? [Load task](?mode=test&person=4&d=11111111&_hide=1)

<details>
<summary>Show solution</summary>

The positive control is missing. The test cannot be read; the other fields tell nothing.

</details>

### Task 7: Order the emergency
Put the five steps in a sensible order. [Load task](?mode=notfall&art=ordnen&_hide=1)

<details>
<summary>Show solution</summary>

Notice the signs, call 112, emergency pen, stay there, ambulance and hospital. Call and pen best at the same time.

</details>

## Ideas for lessons
- **Look at pollen:** compare ready-made permanent slides under the microscope. Do not bring pollen to smell or pass around.
- **Follow the pollen season:** compare a pollen service’s data with the weather for a week.
- **Practise the emergency:** role-play the 112 call; use a trainer pen without needle and drug only if one is available and the teacher knows it.
- **Safety:** never try out allergens and never test anyone. Those affected need not tell anything and are not exposed.
- **Common misconceptions:**
  - “An allergy is imagination or weakness.” – The processes at the cells can be measured.
  - “You sneeze already at the first contact.” – First the mast cells are loaded with IgE.
  - “Anyone with IgE in the blood is ill.” – Sensitisation without symptoms is common.
  - “Intolerance and allergy are the same.” – Only in an allergy does the immune system react.
