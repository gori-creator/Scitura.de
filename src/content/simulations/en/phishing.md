---
description: "Spot phishing and understand security goals: inspect invented web addresses and messages, act correctly, sort malware, back up with the 3-2-1 rule, practice tasks."
---

## What is it about?

**Phishing** means that someone pretends to be a trusted organisation to get passwords, money or codes. The word echoes *fishing*. The bait is a message, a web address or a QR code.

This simulation only teaches protection. All providers, addresses and messages are **invented**. The domains end in `.example` or `.test`, which nobody can really use. Nothing is clickable and you never enter data.

Then you meet the **four security goals**, sort malware and see which backup still helps after a disaster.

## Check addresses

A web address has fixed parts. Take `https://kurse.stadtbuecherei.example:8443/musterbank`:

| Part | in the example | Meaning |
|---|---|---|
| **Protocol** | `https` | kind of connection |
| **Subdomain** | `kurse` | chosen freely by the owner of the domain |
| **Domain** | `stadtbuecherei.example` | tells who owns the computer |
| **Ending** | `.example` | part of the domain |
| **Port** | `8443` | number of the service |
| **Path** | `/musterbank` | place on the computer |

**How to find the domain:**

1. Find the first **single slash** after `//`. Everything before it is the computer part.
2. Cross out what stands before an `@`, and the port after the colon.
3. Read the rest **from the right**: the ending, then the name before it. Together they are the domain.

The model takes the last two parts as the domain. In reality some endings have two parts; browsers use a list for that.

**The tricks:**

- The known name is a **subdomain** on the left: [load example](?mode=adressen&ak=web&ad=2)
- The known name is only in the **path**: [load example](?mode=adressen&ak=web&ad=3)
- **Look-alike characters** such as `rn` for `m`: [load example](?mode=adressen&ak=web&ad=4)
- A **hyphen** and an addition: [load example](?mode=adressen&ak=web&ad=6)
- The **@** sign: [load example](?mode=adressen&ak=web&ad=7)
- A **different ending**: [load example](?mode=adressen&ak=web&ad=8)
- **Numbers** instead of a name: [load example](?mode=adressen&ak=web&ad=11)

A genuine address with a subdomain shows that not every subdomain is suspicious: [login.schulportal.example](?mode=adressen&ak=web&ad=9)

**Padlock and https** only mean that the connection is encrypted, so nobody reads along on the way. They do not say who owns the page. Fraud sites often have a padlock too.

### Email senders

A sender has a **display name** and an **address**. The name can be chosen freely. What counts is the part **after the @**. Even a matching address proves nothing alone, because senders can be forged.

[Check a sender](?mode=adressen&ak=post&sn=1&st=1)

## Inspect a message

Tap what looks suspicious. Only then decide: fraud or genuine?

Typical **warning signs**:

- **Time pressure** and **threats**
- **Prizes** or gifts
- **Money demands** or requests for gift cards
- **Requests for secrecy**
- **Sender** or **link** do not match
- **Attachments** you did not expect (such as an `.exe` file)
- **Asking for a code or password**

Not every message is fraud. Genuine messages often have a deadline or a typo too. What matters is what is demanded and where a link leads.

[Message “account locked”](?mode=nachricht&ms=1) · [Genuine message with a typo](?mode=nachricht&ms=9) · [QR code on the noticeboard](?mode=nachricht&ms=4)

## What to do?

Pick a situation such as “password entered” or “attachment opened” and walk the path step by step. Basic rules:

- Do not click; **check yourself by a known way**.
- **Report** it, so others are warned.
- If something has happened already: act quickly, change the password or block the account, tell an adult or your school.

Anyone can be tricked. Talking about it is right; staying silent out of shame makes it worse.

[What to do after entering a password?](?mode=tun&sz=3&st=1)

## Security goals

| Goal | Question | Example of a violation |
|---|---|---|
| **Confidentiality** | Do only authorised people read? | strangers read along |
| **Integrity** | Is everything unchanged? | a grade is changed |
| **Availability** | Is it there when needed? | a server fails |
| **Authenticity** | Does it come from the named sender? | someone poses as the head teacher |

One incident can violate **several** goals. Some accounts name only the first three and count authenticity as part of integrity.

[Assign the ransomware case](?mode=ziele&in=5)

## Malware and backup

- **Virus:** attaches to files or programs and spreads when they are run.
- **Worm:** spreads by itself over networks.
- **Trojan:** looks useful but secretly does something else.
- **Ransomware:** encrypts files and demands money.

The categories overlap; ransomware may arrive as a Trojan, for instance.

The **3-2-1 rule**: **3** copies of the data (the original counts), on **2** different storage devices, **1** of them **off site**. The calendar shows what survives an incident. A disk that stays connected gets encrypted as well.

In the model one new file is created every day, backup runs in the evening and the incident happens in the morning. The online backup keeps older versions and is not mounted as a drive. These are assumptions: a sync that overwrites changes at once is no backup.

[Disk always connected](?mode=backup&bx=sicher&bk=dauer&ev=erpresser&d=10) · [3-2-1 in a fire](?mode=backup&bx=sicher&bk=drei&ev=brand&d=10) · [Malware](?mode=backup&bx=schad&sk=3)

## Try it out

1. Go through all twelve examples in **Check addresses**. Which are genuine?
2. Inspect all messages without hints. How many of your calls are right?
3. In the **backup calendar**, change the day of the incident from 2 to 14. When is “Sundays only” at its worst?
4. Work through the six **misconceptions** and explain each counterexample.

## Tasks

**Task 1.** Which domain does `https://sonnenpost.example.lieferung-pruefen.test/paket` belong to?

<details><summary>Show solution</summary>

To the domain `lieferung-pruefen.test`. `sonnenpost.example` is only a subdomain in front of it.

</details>

**Task 2.** [Load task](?mode=adressen&ak=web&ad=7&st=1&_hide=1): Who owns this address? Split it step by step and decide.

<details><summary>Show solution</summary>

The part before the `@` is only user information. The computer is `konto-hilfe.test` and does not belong to the Sample Bank.

</details>

**Task 3.** [Load task](?mode=nachricht&ms=2&_hide=1): Mark the warning signs of the text message.

<details><summary>Show solution</summary>

Foreign mobile number, money demand, time pressure and a link to `sonnenp0st.example` with a zero. It is fraud. The typo in the German original stands out but proves nothing alone.

</details>

**Task 4.** [Load task](?mode=ziele&in=10&_hide=1): Which security goals does the imitation sign-in page violate?

<details><summary>Show solution</summary>

Confidentiality (passwords reach strangers) and authenticity (the page pretends to be the school portal). The real portal stays unchanged and reachable.

</details>

**Task 5.** [Load task](?mode=backup&bx=sicher&bk=woche&ev=erpresser&d=12&st=1&_hide=1): How many files remain on day 12 after the attack if the disk is only plugged in on Sundays?

<details><summary>Show solution</summary>

On the morning of day 12 there are 11 files. The last backup was on Sunday, day 7. The unplugged disk is untouched: **7** files remain, 4 are lost.

</details>

**Task 6.** You entered your password on a foreign page. Order: change the password, tell an adult, wait.

<details><summary>Show solution</summary>

First change the password via the real route (wherever the same one is used), then end other sessions and tell an adult. Waiting is not a good choice.

</details>

## Ideas for lessons

- **Stations:** one group splits addresses, one hunts warning signs, one assigns security goals.
- **Unplugged:** lay out an address with paper strips (protocol, subdomain, domain, path) and swap parts, using invented names only.
- **Discussion:** why is it easy to fall for messages that fit your expectations? What helps people talk about it?
- **Roles:** who do you tell at your own school? Collect contacts.
- **Link up:** more on passwords and second factors in the simulation “Secure passwords”, on authenticity in “Hash values and digital signatures”.

**For teachers – typical misconceptions:** “Fraud is spotted by spelling mistakes.” “A padlock means a safe page.” “The sender name proves who is writing.” “It will not happen to me.” “A backup on a connected disk is enough.” “Antivirus stops everything.” The **Misconceptions** view shows a counterexample for each. Never present or judge real cases of learners.
