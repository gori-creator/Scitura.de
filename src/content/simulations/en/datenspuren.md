---
description: "Data traces and data protection: link tables and coarsen them, tracking via cookies, a profile from the traces of a day, data minimisation, principles and tasks."
---

## What is it about?

Almost everything we do with devices leaves **traces**: a time, a place, a purchase. Each trace alone seems harmless. Together they tell a lot. This simulation shows this with **invented** people, sites and services. It asks for **no** data from you and reads nothing from your device.

## Linking: is “without a name” anonymous?

There are two tables:

- A **survey without names** with postcode, date of birth, sex, screen time and whether there is a doctor’s appointment this week.
- A **club list with names** that holds the same details.

Whoever knows both looks for the row with the same details. This is called **linking**. If exactly one row remains, the person’s answer is known, although the survey has no name.

| Known | matching rows for Amira |
| --- | --- |
| postcode only | 3 |
| sex only | 12 |
| date of birth only | 2 |
| all three together | 1 |

Postcodes and people are invented.

[Three details: Amira is found](?mode=link&wo=1&pz=5&gb=d&gs=1) or [the postcode only](?mode=link&wo=1&pz=5&gb=0&gs=0)

## Coarsening and k-anonymity

Details can be made **less precise** before a table is passed on: the decade instead of the date, two digits instead of the whole postcode. Then several rows look alike.

The number **k** is the size of the smallest such group. A table is **k-anonymous** if every row looks like at least k − 1 others. Here k = 2 if you keep decade, two digits and sex.

[Coarsened: k = 2](?mode=link&wo=1&pz=2&gb=a&gs=1)

**Careful:** k = 2 is not always enough. If all rows of a group have **the same answer**, the answer is known even without a name. [Such a case](?mode=link&wo=10&pz=2&gb=a&gs=1)

## Tracking: the cloakroom token

Many sites build in content from other providers, for example adverts. Here the invented ad service is called **werbenetz.example**. The first time it stores a **cookie** in the browser. That is like a cloakroom token: a number by which you are recognised. On every site that builds the service in, it sees the same number and knows which pages belong together.

| Setting | What changes? | What stays visible? |
| --- | --- | --- |
| third-party cookies blocked | no token at the ad service | the requests themselves, network address, browser features |
| private window | a new, empty cookie store for that time | sites, service and network operator still see the visits |
| delete cookies | a new token afterwards | address and features, with which joining is probably possible |
| ad blocker | the service is not loaded | the visited sites themselves |

That address and features are enough to recognise someone is **not certain**. An address does not belong to one person either: people in the same household often share it.

[Track without protection](?mode=verfolgen&ck=1&pv=0&cl=0&bl=0&st=1) · [private window](?mode=verfolgen&pv=1) · [with blocker](?mode=verfolgen&bl=1)

## Traces of one day

The invented person **Kim** leaves eight traces in one day: watch, travel card, Wi-Fi, payment, photo with location, calendar, receipt, phone at night. From them a **profile** forms. Some conclusions are right, some **wrong**: whoever is in a school Wi-Fi need not be a pupil. Wrong conclusions can harm people too.

[One day of Kim](?mode=tag&st=1) · [Which conclusions are wrong?](?mode=tag&wr=1)

## Data minimisation

**Data minimisation** means collecting only as much data as the purpose needs. In this view you try a torch app, a cinema purchase, a bike rental and a newsletter. You switch details on and off and see at once whether the app still works and how recognisable you become.

The number of matching people is a **worked example**: 10,000 people, the shares are multiplied. It assumes that the details have nothing to do with each other. Name, e-mail address, contacts and all-day location count as directly recognisable.

[The torch wants everything](?mode=sparen&sz=lampe) · [bike rental: only the needed](?mode=sparen&sz=rad&gi=111000&er=1)

## Rights and principles

The General Data Protection Regulation (GDPR) applies in the European Union. In plain words:

- **Purpose limitation:** use data only for the purpose they were collected for.
- **Data minimisation:** as little as needed.
- **Consent:** freely given, understandable, for a clear purpose, revocable at any time.
- **Access, rectification, erasure:** you may ask, have mistakes corrected and ask for erasure, with exceptions.
- **Special categories:** health, religion, ethnic origin and more are specially protected.
- **Right to one’s own picture:** as a rule pictures of people may only be published with permission.

This is an **introduction and not legal advice** (draft). Additional rules apply to children and young people, for instance that parents must agree.

[Principles at a glance](?mode=rechte&fa=0) · [case: class-trip photo](?mode=rechte&fa=8)

## Common misconceptions

- **“Without a name means anonymous.”** No, details together give the person away. [Check it](?mode=irrtum&ir=1)
- **“I have nothing to hide.”** Traces also show when nobody is at home. [Look](?mode=irrtum&ir=2)
- **“A private window makes you invisible.”** No. [Check it](?mode=irrtum&ir=3)
- **“One detail reveals nothing, so many do not either.”** Together they work. [Check it](?mode=irrtum&ir=4)
- **“Deleted means deleted everywhere.”** Copies remain. [Look](?mode=irrtum&ir=5)
- **“With consent everything is allowed.”** It only covers the named purpose. [Look](?mode=irrtum&ir=6)

## How to use the simulation

- Choose the **view** at the top.
- In “Linking” tap the three details and pick another person with the buttons.
- In “Tracking” and “Traces” go step by step or press play.
- **Guess first, then look:** the check links below hide the results.

## Try it out

1. Look for a person in the club list and switch the details off one after the other. When does only one row remain?
2. Which coarsening is needed for k to be at least 2? Is “year instead of date” enough?
3. Compare the four settings in tracking. Which changes most?
4. For each app decide yourself what is needed first, then switch on “Show reasons”.

## Tasks

Work it out or decide first, then check with the simulation. In the view [Practice](?mode=ueben&qn=1) there are 12 kinds of tasks with changing values.

**Basic level**

**1. Counting.** How many rows of the survey have Amira’s postcode? [Check](?mode=link&wo=1&pz=5&gb=0&gs=0&_hide=1)

<details>
<summary>Solution</summary>

**3 rows.**

</details>

**2. Two details.** You know Amira’s date of birth and sex. How many rows match? [Check](?mode=link&wo=1&pz=0&gb=d&gs=1&_hide=1)

<details>
<summary>Solution</summary>

**1 row.** Two details are already enough.

</details>

**3. The token.** Why is a cookie at the ad service like a cloakroom token?

<details>
<summary>Solution</summary>

It holds a number that the service hands out at the first visit and recognises at later visits.

</details>

**4. Tracking.** Of how many of the six visits does the ad service learn without any protection? [Check](?mode=verfolgen&st=99&_hide=1)

<details>
<summary>Solution</summary>

Of **5**. The site post.example does not build it in.

</details>

**5. Needed or not?** A torch app wants to read contacts. What do you say? [Check](?mode=sparen&sz=lampe&_hide=1)

<details>
<summary>Solution</summary>

Not needed. The light works without contacts. They also hold other people’s data.

</details>

**Advanced level**

**6. Find k.** What is k with two digits, decade and sex? [Check](?mode=link&wo=1&pz=2&gb=a&gs=1&_hide=1)

<details>
<summary>Solution</summary>

**k = 2.** There are twelve groups of two rows each.

</details>

**7. The limit of k.** Why does k = 2 not protect the two people of the group with two times “yes”?

<details>
<summary>Solution</summary>

Both have the same answer. Whoever knows that someone is in the group knows the answer.

</details>

**8. Count tokens.** You delete the cookies after the third visit. How many tokens does the service see? [Check](?mode=verfolgen&cl=1&st=99&_hide=1)

<details>
<summary>Solution</summary>

**2 tokens**, one before and one after.

</details>

**9. Case.** A library sends advertising using the lending list. Which principle is broken? [Check](?mode=rechte&fa=11&_hide=1)

<details>
<summary>Solution</summary>

**Purpose limitation**. The list is for lending, not for advertising.

</details>

## Ideas for lessons

- **Unplugged:** everyone writes three invented details on a card. The group looks for the card that matches a description and then coarsens the cards together.
- **Cloakroom:** a token is handed out on entry. Whoever shows it at different stations can be recognised.
- **Discussion:** “I have nothing to hide.” Collect situations in which harmless data would still be unwelcome.
- **Prior knowledge:** reading tables; for k-anonymity counting and grouping.
- **Limits of the model:** real data sets are far larger and linking often works with probabilities. The numbers in data minimisation are invented.
