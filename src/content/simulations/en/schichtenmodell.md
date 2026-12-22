---
description: "Protocols and the layer model: wrap and unwrap messages, sort protocols, TCP with acknowledgements against UDP, packet loss and overhead."
---

## What is it about?

You send a message across a network. For it to arrive, many rules are needed. A rule that both sides follow is a **protocol**. The rules are ordered in **layers**. Each layer has its own job and uses the layer below.

Compare it with a letter: it goes into an envelope, the envelope into a parcel, the parcel into a van. Every stage reads only its own label.

This simulation complements two others: [How a web page reaches you](../how-a-web-page-reaches-you/) shows the whole journey of a page. [Data packets and routing](../data-packets-and-routing/) shows how routers choose the route. Here the topic is layers, wrapping and reliable transmission.

| Layer | Job | Examples | Header |
|---|---|---|---|
| **Application** | says what the message means | HTTP, DNS, SMTP | none (this is the message) |
| **Transport** | finds the right program, checks the order | TCP, UDP | ports, with TCP a sequence number |
| **Internet** | finds the destination computer across many networks | IP | source and destination IP, TTL |
| **Network access** | brings the data to the next device in the same network | Ethernet, Wi-Fi | MAC addresses, check sum |

These four layers form the **TCP/IP model**.

## Wrapping and unwrapping

At the sender the message passes the layers from top to bottom. Each puts a **header** in front. The lowest also appends a **check sum**. This gives a **frame**. The wrapping is called **encapsulation**. [Request a web page](?mode=packen&an=web&ro=1&st=1)

At the receiver it works the other way round: each layer removes its header again. In the end there is exactly the message the sender wrote.

A **router** unwraps only up to the internet layer. It reads the destination IP, counts the **TTL** down by 1 and builds a new frame for the next section. It does not need the message. That does not mean nobody **could** read along: only encryption helps against that. [Two routers](?mode=packen&ro=2&st=8&kp=l)

**MAC addresses** are valid for one section only and change at every router. The **IP addresses** of sender and receiver stay the same (without address translation in home routers, which does not occur here).

Tap a part of the frame to see its fields. In the part **Sort** you assign fields to layers yourself. [Sort header fields](?mode=packen&vt=zuordnen&rn=1)

## Jobs of the layers and the OSI model

Sort [protocols and questions](?mode=schichten&sch=prot&rn=1) into the layers. Questions such as "Which program gets the message?" show what a layer is for.

The **OSI model** has seven layers. It is a scheme from standardisation. On the internet the four layers of TCP/IP are used. [OSI onto TCP/IP](?mode=schichten&sch=osi)

| OSI | Name | TCP/IP |
|---|---|---|
| 7, 6, 5 | application, presentation, session | application |
| 4 | transport | transport |
| 3 | network | internet |
| 2, 1 | data link, physical | network access |

The mapping is not sharp everywhere.

## TCP: reliable because it repeats

Before TCP sends data it sets up a connection: **SYN**, **SYN-ACK**, **ACK**. Then the sender sends data packets with **sequence numbers**. The receiver acknowledges every arrival. **ACK 3** means: "next I expect packet 3". [TCP without loss](?mode=tcp&np=3)

If the acknowledgement does not come, the sender repeats the oldest unacknowledged packet after a timeout. [Data 2 gets lost](?mode=tcp&np=4&vl=d2.1)

In this example packets 3 and 4 arrive before packet 2. They wait in the **buffer** at the receiver, because the application gets the data **in order**. The server answers ACK 2 three times.

**TCP does not prevent loss.** It notices it and makes up for it by repeating. An acknowledgement can be lost too. Since each acknowledgement covers everything before it, the next one is often enough. [An acknowledgement gets lost](?mode=tcp&np=3&vl=a2.1)

The SYN can be lost as well. [SYN lost](?mode=tcp&np=2&vl=s0.1)

With **In flight without acknowledgement** you set how many packets start at once. With 1 the sender waits after every packet. [One packet, then wait](?mode=tcp&np=3&fn=1)

**Simplified:** real TCP numbers **bytes**, not packets. It also repeats after three equal acknowledgements, adapts window and timeout, and closes the connection at the end.

## TCP versus UDP

**UDP** sends every packet exactly once: no connection setup, no acknowledgement, no ordering. In the simulation both lose **the same** packets on the first try. The losses come from a fixed **seed** so the comparison is fair. [Video call](?mode=vergleich&au=anruf&sw=8&pv=20)

| Application | good choice | reason |
|---|---|---|
| download a file | TCP | only useful when complete |
| video call, fast game | UDP | too late is as bad as lost |
| name query (DNS) | mostly UDP | short question, ask again if needed |

**UDP is not simply worse.** It is a different tool. In a call, one retransmission holds up all following packets. [A file with the same losses](?mode=vergleich&au=datei&sw=8&pv=20)

By the way, HTTP/3 transfers web pages over QUIC, which builds on UDP and takes care of reliability itself. "The web uses TCP" is a rule of thumb.

## Overhead: what headers cost

Headers and check sum need room. Typical: Ethernet 14 B header and 4 B check sum, IPv4 20 B, TCP 20 B, UDP 8 B. A frame holds at most 1500 B from the IP header on, that is 1460 B of payload with TCP and 1472 B with UDP.

| Payload | Transport | sent | share of headers and padding |
|---|---|---|---|
| 1 B | UDP | 64 B | 98.4 % |
| 100 B | TCP | 158 B | 36.7 % |
| 4000 B | TCP | 4174 B | 4.2 % |

Very small frames are **padded** to 64 B. [1 byte](?mode=overhead&nl=1&tr=udp), [100 bytes](?mode=overhead&nl=100&tr=tcp), [50,000 bytes](?mode=overhead&nl=50000&tr=tcp)

Not counted here: preamble, gap between frames and the frames of the acknowledgements.

**A message does not cross the network in one piece.** 50,000 bytes are spread over 35 frames.

## Common misconceptions

| Misconception | What is right | Refuted in |
|---|---|---|
| "The message crosses the network in one piece." | It is wrapped and large amounts are spread over many frames. | [Overhead](?mode=overhead&nl=50000&tr=tcp) |
| "The router reads the message." | It only needs the frame header and the IP header. | [Wrapping](?mode=packen&ro=2&st=8) |
| "The MAC address stays the same on the way." | It changes on every section, the IP stays. | [Two routers](?mode=packen&ro=2&st=8&kp=l) |
| "TCP prevents packet loss." | It repeats lost packets. | [Loss](?mode=tcp&np=4&vl=d2.1) |
| "UDP is simply worse." | For calls and games it fits better. | [Comparison](?mode=vergleich&au=anruf&sw=8&pv=20) |

## How to use the simulation

- **Wrapping:** go on with "Next step" or press play. Tap parts of the frame.
- **Jobs of the layers:** tap a card, then the layer, then "Check".
- **TCP:** tap a row to let a transmission get lost. "Everything arrives" resets.
- **TCP versus UDP:** choose application and loss. "New loss pattern" changes the seed.
- **Overhead:** set payload and transport.
- **Practice:** 12 kinds of tasks on two levels.

## Tasks

Think or calculate first. Then open the link and check. With hidden results tap "Reveal" under "Results".

**Basic level**

**1. Order.** In which order does the sender put the headers in front? In which order does the receiver remove them? [Look](?mode=packen&st=1&_hide=1)

<details>
<summary>Solution</summary>

At the sender: transport header, IP header, frame header with check sum. At the receiver the other way round: frame, IP header, transport header.
</details>

**2. The right choice.** Which method would you use for a video call, which for downloading a program? Explain. [Comparison](?mode=vergleich&au=anruf&sw=8&pv=20&_hide=1)

<details>
<summary>Solution</summary>

Call: **UDP**, because pieces that arrive too late are useless. Program: **TCP**, because every byte must be right.
</details>

**3. Which acknowledgement?** Four packets start right after one another, only packet 2 is lost. Which number do the acknowledgements after packets 3 and 4 carry? [Check](?mode=tcp&np=4&vl=d2.1&_hide=1)

<details>
<summary>Solution</summary>

Both times **ACK 2**, because packet 2 is still missing. After the retransmission comes ACK 5.
</details>

**Advanced level**

**4. Small packet.** How big is the frame if 100 B of payload are sent over TCP? How big is the share of headers? [Check](?mode=overhead&nl=100&tr=tcp&_hide=1)

<details>
<summary>Solution</summary>

100 + 20 + 20 + 14 + 4 = **158 B**. Share: 58 : 158 ≈ **36.7 %**.
</details>

**5. Big file.** 4000 B are sent over TCP. How many frames are needed, how many bytes go over the cable in total? [Check](?mode=overhead&nl=4000&tr=tcp&_hide=1)

<details>
<summary>Solution</summary>

1460 + 1460 + 1080, so **3 frames**. 4000 + 3 · 58 = **4174 B**.
</details>

**6. Addresses.** On the route A, R1, R2, B: which addresses change on the section from R1 to R2 compared with the first section, which stay? [Check](?mode=packen&ro=2&st=8&_hide=1)

<details>
<summary>Solution</summary>

The **MAC addresses** change (now source R1, destination R2). The **IP addresses** stay. The TTL is 1 smaller.
</details>

## Ideas for lessons

- **Unplugged:** four groups play the layers. The message travels in envelopes: each group puts it into another envelope and writes its details on it. At the receiver they are opened in reverse order.
- **TCP in the classroom:** numbered notes are passed on and the teacher "loses" one. Who notices, and when?
- **Discussion:** why would a phone call with retransmissions be unpleasant? What does registered mail with return receipt say about acknowledgements?
- **For teachers:** typical misconceptions are in the table above. Say the model limits out loud (simplified sequence numbers, fixed timeout, no flow control). Addresses come from documentation ranges.
