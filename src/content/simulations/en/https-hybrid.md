---
description: "Hybrid encryption and HTTPS: session key, time comparison, certificate, who sees what, transport versus end-to-end encryption, practice tasks."
---

## What is it about?

Alice wants to send Bob a long secret message. There are two kinds of encryption:

- **Symmetric:** one key encrypts and decrypts. It is fast, but both need the key beforehand.
- **Asymmetric:** a public key encrypts, only the private key decrypts. The exchange is solved, but calculating is slow.

The **hybrid method** takes the best of both: Alice picks a random **session key**, wraps it asymmetrically and encrypts the message symmetrically with it.

| Term | Meaning |
|---|---|
| **session key** | random, short-lived symmetric key for one connection |
| **public key** | everyone may know it; used for wrapping |
| **private key** | stays with the recipient; used for unwrapping |
| **certificate** | signed statement saying which public key belongs to which name |
| **HTTPS** | web pages over an encrypted connection (using TLS) |
| **metadata** | information about a message: who, to whom, when, how much |

**Learning model.** The numbers are tiny, the key stream is a simple calculation and nothing is padded. This is **not secure**. Real programs use vetted methods with very large numbers.

## The hybrid principle

1. Bob has a key pair and publishes the public part (n, e).
2. Alice picks the session key K at random.
3. Alice wraps it: c = K^e mod n.
4. Alice encrypts the message byte by byte with XOR and a key stream made from K.
5. Only the package c and the ciphertext travel.
6. Bob unwraps: K = c^d mod n.
7. Bob calculates the same key stream and decrypts with XOR.

[Step by step](?mode=prinzip&kp=a&sd=1&msg=Hallo%20Bob&st=1) or [the end with a larger key pair](?mode=prinzip&kp=d&sd=5&msg=Meet%20at%20the%20gym&st=7)

In the last view Eve guesses a wrong key. She only gets gibberish. With “New session” a new connection creates a new session key.

XOR and its rules are shown in “XOR and the one-time pad”, calculating with key pairs in “RSA with a small example”.

## Why hybrid?

Asymmetric calculation costs far more time per amount of data than symmetric calculation. The simulation uses visible **assumptions** (orders of magnitude, not measurements):

- symmetric 100 MB per second,
- asymmetric 100, 1000 or 10,000 times slower,
- wrapping one key 1 ms.

With 100 kB and factor 1000, “asymmetric only” needs 1 s, hybrid 2 ms. For very small data it is different: below about 100 B wrapping does not pay off yet. [Comparison for 10 MB](?mode=warum&wt=zeit&sz=6&fk=1000) or [very small data](?mode=warum&wt=zeit&sz=1&fk=1000)

The asymmetric method also solves the key problem. With n people you need n · (n − 1) ÷ 2 symmetric keys, but only 2 · n with key pairs. [20 people](?mode=warum&wt=anzahl&np=20) More on this in “Asymmetric encryption”.

## A secured connection

Greatly simplified, an HTTPS connection works like this:

1. **Greeting:** the browser names the site it wants and the methods it can use.
2. **Reply and certificate:** the server picks a method and sends its certificate.
3. **Check:** the browser checks name, validity and issuer.
4. **Key agreement:** today mostly with a Diffie-Hellman method. The server signs its value, the certificate confirms authenticity.
5. **Session key:** both calculate it themselves; it is not sent.
6. **Secured data:** from now on encryption is symmetric.

[Flow with Diffie-Hellman](?mode=ablauf&ke=dh&st=1) or [the older way with RSA](?mode=ablauf&ke=rsa&st=4)

In old versions the browser wrapped the key with the certificate key. Whoever obtained the private key later could open stored conversations. With Diffie-Hellman and fresh random numbers each time this is not possible. The calculation is shown in “Key exchange with Diffie-Hellman”.

## Checking the certificate

The browser warns if **one** check fails:

- the name in the certificate does not match the address,
- the certificate has expired,
- the issuer is unknown.

[Everything fine](?mode=zertifikat&nm=1&vl=1&ie=1&bt=0) · [Certificate expired](?mode=zertifikat&nm=1&vl=0&ie=1&bt=0) · [Fraudulent site with padlock](?mode=zertifikat&nm=1&vl=1&ie=1&bt=1)

Do not simply click a warning away. Conversely, a padlock is no seal of quality: a fraudulent site can also have a valid certificate for its own name. Certificate chains are explained in “Hash values and digital signatures”.

## Who sees what?

| with https | Wi-Fi | provider | server |
|---|---|---|---|
| IP addresses, time, amount of data | yes | yes | yes |
| server name | mostly | mostly | yes |
| page path and content | no | no | yes |

With **http** everything is open, as on a postcard. The server name is often recognisable even with https, because it can appear unencrypted during name resolution or connection setup.

[http on the Wi-Fi](?mode=sicht&pr=http&ob=wlan) or [https on the Wi-Fi](?mode=sicht&pr=https&ob=wlan)

## Transport or end-to-end

With **transport encryption** every leg is encrypted, but the server decrypts in between. With **end-to-end encryption** only the other person’s device can decrypt. The server sees the metadata in both cases.

[Transport: the server reads along](?mode=e2e&en=transport&st=3) or [End-to-end](?mode=e2e&en=e2e&st=5)

End-to-end only helps if the public keys are genuine. Otherwise someone can step in between. That is why some programs show a code to compare.

## Try it out

- Change the message and the session. Which bytes change?
- Compare the three bars for 1 GB and factor 10,000.
- In “Check the certificate”, set one fault after the other.
- In “Who sees what?”, look at the sample request with both protocols.

## Tasks

1. Bob has n = 323 and e = 5. Alice wraps K = 2. Calculate c. [Load](?mode=prinzip&kp=a&sd=327&st=3&_hide=1)

<details><summary>Show solution</summary>

c = 2^5 mod 323 = **32**.

</details>

2. How long does “asymmetric only” need for 10 MB at 100 kB per second? [Load](?mode=warum&wt=zeit&sz=6&fk=1000&_hide=1)

<details><summary>Show solution</summary>

10 MB = 10,000 kB. 10,000 kB ÷ 100 kB/s = **100 s**. Hybrid needs 1 ms + 100 ms = 101 ms.

</details>

3. 12 people want to write secretly in pairs. How many symmetric keys, and how many keys with key pairs? [Load](?mode=warum&wt=anzahl&np=12&_hide=1)

<details><summary>Show solution</summary>

Symmetric: 12 · 11 ÷ 2 = **66**. Asymmetric: 12 pairs, so **24** keys.

</details>

4. You see a warning because the certificate was issued for another name. What do you do? [Load](?mode=zertifikat&nm=0&vl=1&ie=1&bt=0&_hide=1)

<details><summary>Show solution</summary>

Do not click on. Leave the page and check the address. The browser does not know whether it is talking to the right place.

</details>

5. What does your provider see with https, and what not? [Load](?mode=sicht&pr=https&ob=isp&_hide=1)

<details><summary>Show solution</summary>

Visible are IP addresses, time, amount of data and usually the server name. Page path and content are hidden.

</details>

6. With transport encryption only, where is the message readable? [Load](?mode=e2e&en=transport&st=5&_hide=1)

<details><summary>Show solution</summary>

On Alice’s device, on the server and on Bob’s device.

</details>

7. Twelve kinds of tasks on two levels wait in the “Practice” mode. [Practice](?mode=ueben&qn=1)

## Ideas for lessons

**As an introduction** use a box with a padlock: whoever wants to send the small key to the big chest puts it into a box that only the recipient can open.

**Unplugged:** groups play Alice, Bob and an eavesdropper. They wrap a number key with small RSA numbers and then encrypt a short word with a shift.

**Typical misconceptions:**

- The padlock in the browser means the site is honest.
- HTTPS encrypts everything with RSA.
- Encryption also hides whom you talk to.
- Transport encryption is the same as end-to-end.
- A session key is valid forever.
- Certificate warnings can be clicked away.

The view “Misconceptions” refutes each: [no. 1](?mode=irrtum&ir=1), [no. 2](?mode=irrtum&ir=2), [no. 4](?mode=irrtum&ir=4).

**Discussion:** which metadata does a messenger collect? Whom should you trust with it?

**Safety:** the simulation only shows what is protected and what is not. It contains no instructions for eavesdropping.
