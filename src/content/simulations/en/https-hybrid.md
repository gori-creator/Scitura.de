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
| **certificate** | signed statement which public key belongs to which name |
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

In the last step Eve guesses a wrong key and only gets gibberish. “New session” creates a new session key.

See also “XOR and the one-time pad” and “RSA with a small example”.

[Step by step](?mode=prinzip&kp=a&sd=1&msg=Hallo%20Bob&st=1) or [the end with a larger key pair](?mode=prinzip&kp=d&sd=5&msg=Meet%20at%20the%20gym&st=7)

## Why hybrid?

The simulation uses visible **assumptions** (orders of magnitude, not measurements): symmetric 100 MB/s, asymmetric 100, 1000 or 10,000 times slower, wrapping one key 1 ms. With 100 kB and factor 1000 asymmetric only needs 1 s, hybrid 2 ms. Below about 100 B wrapping does not pay off yet. [10 MB](?mode=warum&wt=zeit&sz=6&fk=1000)

With n people you need n · (n − 1) : 2 symmetric keys but only 2 · n with key pairs. [20 people](?mode=warum&wt=anzahl&np=20)

## A secured connection

1. **Greeting:** the browser names the site and the methods it can use.
2. **Reply and certificate:** the server picks a method and sends its certificate.
3. **Check:** the browser checks name, validity and issuer.
4. **Key agreement:** today mostly with a Diffie-Hellman method; the server signs its value.
5. **Session key:** both calculate it themselves.
6. **Secured data:** from now on encryption is symmetric.

[Flow](?mode=ablauf&ke=dh&st=1) · [older way with RSA](?mode=ablauf&ke=rsa&st=4)

The browser warns if the name does not match, the certificate has expired or the issuer is unknown. A padlock does not mean the site is honest. [Fine](?mode=zertifikat&nm=1&vl=1&ie=1&bt=0) · [Expired](?mode=zertifikat&nm=1&vl=0&ie=1&bt=0) · [Fraud with padlock](?mode=zertifikat&nm=1&vl=1&ie=1&bt=1)

## Who sees what?

With https, WLAN and provider see the IP addresses, time and amount of data, and usually the server name, but not the path or the content. With http everything is open. [http](?mode=sicht&pr=http&ob=wlan) · [https](?mode=sicht&pr=https&ob=wlan)

## Transport or end-to-end

With transport encryption the server decrypts in between. With end-to-end encryption only the other person’s device can. The server sees the metadata in both cases. [Transport](?mode=e2e&en=transport&st=3) · [End-to-end](?mode=e2e&en=e2e&st=5)

## Tasks

1. Bob has n = 323 and e = 5. Alice wraps K = 2. Calculate c. [Load](?mode=prinzip&kp=a&st=3&_hide=1)

<details><summary>Show solution</summary>

c = 2^5 mod 323 = **32**.

</details>

2. 12 people want to write secretly in pairs. How many symmetric keys? [Load](?mode=warum&wt=anzahl&np=12&_hide=1)

<details><summary>Show solution</summary>

12 · 11 : 2 = **66**.

</details>

3. Twelve kinds of tasks on two levels. [Practice](?mode=ueben&qn=1)

## Try it out

- Change the message and the session. Which bytes change?
- Compare the three bars for 1 GB and factor 10,000.
- Set one certificate fault after the other.

## Ideas for lessons

A box with a padlock is a good start. Common misconceptions: the padlock means the site is honest; HTTPS encrypts everything with RSA; encryption also hides whom you talk to; transport encryption equals end-to-end; a session key is valid forever; certificate warnings can be clicked away. The view “Misconceptions” answers each: [no. 1](?mode=irrtum&ir=1).
