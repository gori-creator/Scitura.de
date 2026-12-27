---
description: "Build a home network, find address errors, calculate subnet masks, understand switch, ARP, ping, NAT and IPv6. With tasks."
---

## What is it about?

At home laptop, phone, printer and TV are connected. Each device needs an **address** so that the right data reaches it. [Look at the home network](?mode=heim)

There are two kinds of addresses:

- The **IP address** says **where** in a network something should go. It depends on the network. Usually the router assigns it.
- The **MAC address** belongs to the network card. It only counts within its own network.

| Term | Meaning |
|---|---|
| **IPv4 address** | 32 bits, written as four numbers from 0 to 255 |
| **subnet mask** | says which bits belong to the **network** and which to the **device** |
| **prefix /n** | the mask starts with n ones: /24 = 255.255.255.0 |
| **network address** | all device bits are 0 |
| **broadcast** | all device bits are 1: “to all” |
| **default gateway** | the router that gets everything for other networks |
| **DHCP** | assigns address, mask and gateway automatically |
| **switch** | connects devices within **one** network |
| **router** | connects **different** networks |
| **ARP** | finds the MAC address for an IP address |
| **ping** | a test message with an answer |
| **NAT** | the router translates private into public addresses |

**Switch and router are not the same.** A switch reads MAC addresses, a router reads IP addresses. Many home routers contain both in one box.

How messages are wrapped into packets belongs to the topic “protocols and layer model”. How routers choose the route is shown in [Data packets and routing](../data-packets-and-routing/). Here it is about a single network.

## Building a home network

Tap a device. Below you set: **cable** or **Wi-Fi**, address **automatic** or **by hand**. The router has 192.168.1.1 with /24. With DHCP laptop, phone, printer and TV get the addresses 192.168.1.100 to .103.

Four errors are common:

| Error | Effect | Example |
|---|---|---|
| **duplicate address** | data lands at the wrong device | [example](?mode=heim&q1=manual&a1=192.168.1.30&q3=manual&ge=1) |
| **wrong network** | the router does not belong to the device’s network | [example](?mode=heim&q4=manual&a4=192.168.2.40&ge=4) |
| **wrong gateway** | everything works at home, nothing on the internet | [example](?mode=heim&q1=manual&g1=192.168.1.2&ge=1) |
| **wrong mask** | some destinations are taken to be “outside” | [example](?mode=heim&q1=manual&a1=192.168.1.200&n1=25&ge=1) |

If DHCP is off, no device gets an address. [DHCP switched off](?mode=heim&dc=0) Many operating systems then give themselves an emergency address, but with it you cannot reach the internet.

**The IP address is not built in.** You can change it. In another Wi-Fi you get another one. The MAC address stays with the network card.

## IP address and subnet mask

An address like 192.168.1.77 consists of **32 bits**. The mask splits them into two parts:

- **network part:** the first n bits. It says which network the address belongs to.
- **host part:** the rest. It says which device is meant.

The network address is found with **AND**, bit by bit: 1 AND 1 = 1, everything else gives 0.

**Example 192.168.1.77 with /26.** The last number 77 is `0100 1101`, the mask there is `1100 0000`. AND gives `0100 0000` = 64. So the network address is **192.168.1.64**. Setting all device bits to 1 gives the broadcast **192.168.1.127**. Between them there is room for **62 devices**. [Look](?mode=subnetz&ip=192.168.1.77&ib=192.168.1.200&pf=26)

**Number of devices:** 2 to the power of (32 − n), minus 2 (network address and broadcast).

| Prefix | Mask | Devices |
|---|---|---|
| /24 | 255.255.255.0 | 254 |
| /26 | 255.255.255.192 | 62 |
| /30 | 255.255.255.252 | 2 |
| /16 | 255.255.0.0 | 65,534 |
| /8 | 255.0.0.0 | 16,777,214 |

### Same network or via the router?

A device compares the destination’s network address with its own. If they are equal it sends **directly**. If they differ it sends to the **default gateway**.

**/24 is not always right.** The addresses 172.16.5.9 and 172.16.9.5 are in the same network with /16, but not with /24. [With /16](?mode=subnetz&ip=172.16.5.9&ib=172.16.9.5&pf=16) · [With /24](?mode=subnetz&ip=172.16.5.9&ib=172.16.9.5&pf=24)

## MAC address and switch

Each frame carries a sender and a destination MAC address. The switch learns from the **sender**:

1. It remembers: this MAC address is at this port.
2. If it knows the destination, it sends the frame **only to that port**.
3. If it does not know the destination, it sends it **to all other ports**.

**So a switch does not send everything to everyone.** [Let the switch learn](?mode=mac&ma=switch&fr=ACCABA&st=1)

In the example the frames go A → C, C → A, B → A. The first goes to ports 2, 3 and 4. The other two go only to port 1.

### ARP: who has this IP address?

A knows C’s IP address but not the MAC address. So A asks **everyone**: “Who has 192.168.1.30?” Only C answers, directly to A. A remembers the mapping. [Watch ARP](?mode=mac&ma=arp&an=C&st=1)

## Ping: narrowing down errors

Ping sends a request (**echo request**). The destination answers (**echo reply**). The answer needs the **way back**, so the destination’s settings matter too. [Ping to the printer](?mode=ping&pz=ok)

Proceed in this order:

1. **Ping itself:** is your own network card working?
2. **Ping the router:** is the connection at home right?
3. **Ping outside:** is the gateway right?

| Result | likely cause | Example |
|---|---|---|
| only itself | address or mask wrong | [PC in wrong network](?mode=ping&pz=net) |
| router yes, outside no | gateway wrong or internet disturbed | [wrong gateway](?mode=ping&pz=gateway) |
| one device without ARP answer | device off or not connected | [printer off](?mode=ping&pz=off) |
| ARP answer but no ping | device runs, blocks ping | [firewall](?mode=ping&pz=firewall) |

**No ping does not mean that the device is off.** Many devices deliberately do not answer.

## Private and public addresses, NAT

Three ranges are reserved for private networks: **10.x.x.x**, **172.16.x.x to 172.31.x.x** and **192.168.x.x**. Millions of homes use the same addresses. Therefore:

**Not every device has a unique IP address on the internet.** [Two flats](?mode=nat&na=home)

The home router has a **public** address. When sending, it replaces the private address with its public one and remembers the entry. When the answer arrives it knows where it belongs. This is **NAT**. [Follow NAT](?mode=nat&na=nat&st=1)

The example addresses 192.0.2.x, 198.51.100.x and 203.0.113.x are reserved for textbooks.

### IPv6

IPv4 has about 4.3 billion addresses. That is not enough. **IPv6** has 128 bits, so 3.4 · 10³⁸ addresses. It is written in hex digits. [See the short notation](?mode=nat&na=v6)

`2001:0db8:0000:0000:0000:ff00:0042:8329` becomes `2001:db8::ff00:42:8329`.

## Everyday comparisons

- **House number and street:** the street is the network part, the house number the host part.
- **Doorbell panel:** two identical names in one house are a problem, like a duplicate address.
- **Serial number:** it stays with the device, like the MAC address.
- **Area code:** another network is only reached through an exchange, like through the router.
- **Power strip:** it gives electricity to all sockets. A switch passes data on selectively.

All comparisons only partly fit. A comparison explains, it proves nothing.

## Common misconceptions

| Misconception | Correct is | Refuted in |
|---|---|---|
| “Every device has its own IP address on the internet.” | Private addresses repeat. | [Two flats](?mode=nat&na=home) |
| “The IP address is built in.” | It is assigned and can change. | [Home network](?mode=heim) |
| “/24 is always right.” | The mask belongs to the network. | [With /16](?mode=subnetz&ip=172.16.5.9&ib=172.16.9.5&pf=16) |
| “A switch sends everything to everyone.” | Only for an unknown destination. | [Switch](?mode=mac&fr=ACCABA&st=1) |
| “No ping means the device is off.” | It may block ping. | [Firewall](?mode=ping&pz=firewall) |

## How to use the simulation

At the top you choose the **view**. In the sequences you move with “Next step”, “Back”, “Start” and “End” or press play.

- **Build a home network:** tap a device, set connection and address. “Set all to DHCP” resets.
- **IP and subnet:** enter addresses, move the prefix or tap a mask bit.
- **MAC and switch:** choose a frame and “Send frame”, or watch ARP.
- **Ping:** choose a case and follow it.
- **Private and public:** NAT, two flats or IPv6.
- **Practice:** 12 kinds of tasks on two levels.

## Try it out

1. [Connect yourself](?mode=heim&v1=none&v2=none&v3=none&v4=none): connect all devices. Which one cannot use a cable?
2. [Boundary inside an octet](?mode=subnetz&ip=10.20.30.40&ib=10.20.33.1&pf=20): how large is the network?
3. [Four devices send](?mode=mac&fr=ABBACDDCAD&st=1): when is the table complete?
4. [No ping](?mode=ping&pz=off): how does the case differ from the firewall case?
5. [Practice](?mode=ueben&qn=1): six kinds of tasks on basic level, six on higher level.

## Tasks

Think first. Then open the link and check. With hidden results tap “Reveal” under “Results”.

**Basic level**

**1. Find the network.** A device has 192.168.1.77 with /24. What is the network address? [Check](?mode=subnetz&ip=192.168.1.77&ib=192.168.1.200&pf=24&_hide=1)

<details>
<summary>Solution</summary>

**192.168.1.0**. With /24 the first three numbers are the network part.
</details>

**2. Same network?** 192.168.1.77 wants to send to 192.168.1.200, both with /24. Directly? [Check](?mode=subnetz&ip=192.168.1.77&ib=192.168.1.200&pf=24&_hide=1)

<details>
<summary>Solution</summary>

**Yes**, both have the network address 192.168.1.0.
</details>

**3. Find the error.** Laptop and printer both have 192.168.1.30. What happens? [Check](?mode=heim&q1=manual&a1=192.168.1.30&q3=manual&ge=1&_hide=1)

<details>
<summary>Solution</summary>

The address is **duplicated**. It is unclear which device gets the data. One of them needs another address.
</details>

**4. The switch.** The frames A → C, C → A, B → A are sent. To which ports do they go? [Check](?mode=mac&fr=ACCABA&st=1&_hide=1)

<details>
<summary>Solution</summary>

A → C: to ports **2, 3, 4** (C is unknown). C → A: only to **1**. B → A: only to **1**.
</details>

**5. ARP.** Who receives the question “Who has 192.168.1.30?” and who answers? [Check](?mode=mac&ma=arp&an=C&st=1&_hide=1)

<details>
<summary>Solution</summary>

It reaches **all** devices in the network. Only **C** answers, and only to A.
</details>

**6. Ping outside.** The ping to the router works, the ping to 198.51.100.7 does not. What do you check first? [Check](?mode=ping&pz=gateway&_hide=1)

<details>
<summary>Solution</summary>

The PC’s **default gateway** (here it says 192.168.1.254 instead of 192.168.1.1).
</details>

**Higher level**

**7. Network address and broadcast.** 192.168.1.77 with /26: network address, broadcast, number of devices? [Check](?mode=subnetz&ip=192.168.1.77&ib=192.168.1.200&pf=26&_hide=1)

<details>
<summary>Solution</summary>

Network address **192.168.1.64**, broadcast **192.168.1.127**, **62 devices**.
</details>

**8. Boundary inside an octet.** 10.20.30.40 with /20: network address and broadcast? Is 10.20.33.1 in the same network? [Check](?mode=subnetz&ip=10.20.30.40&ib=10.20.33.1&pf=20&_hide=1)

<details>
<summary>Solution</summary>

Network address **10.20.16.0**, broadcast **10.20.31.255**, 4094 devices. 10.20.33.1 is **not** in it (its network is 10.20.32.0).
</details>

**9. Plan a network.** A network needs room for 50 devices. Which mask belongs to the smallest network that is big enough?

<details>
<summary>Solution</summary>

**/26** offers 62 devices. /27 would have only 30.
</details>

**10. Wrong mask.** The laptop has 192.168.1.200 with /25, the router 192.168.1.1. What happens? [Check](?mode=heim&q1=manual&a1=192.168.1.200&n1=25&ge=1&_hide=1)

<details>
<summary>Solution</summary>

The laptop’s network is 192.168.1.128 to .255. The router .1 is **not** in it. The laptop cannot reach the gateway and gets no internet.
</details>

**11. NAT.** Two devices ask the same server. Which sender address does the server see? [Check](?mode=nat&na=nat&st=1&_hide=1)

<details>
<summary>Solution</summary>

Both times the router’s **public** address 203.0.113.5, but with different ports.
</details>

**12. Shorten IPv6.** Shorten 2001:0db8:0000:0000:0000:ff00:0042:8329. [Check](?mode=nat&na=v6&_hide=1)

<details>
<summary>Solution</summary>

**2001:db8::ff00:42:8329**. Leading zeros are dropped, the long run of zeros becomes “::”.
</details>

**13. No ping.** A printer does not answer ping but the ARP answer arrives. Is it off? [Check](?mode=ping&pz=firewall&_hide=1)

<details>
<summary>Solution</summary>

**No.** It is on the network and only blocks the ping.
</details>

## Unplugged: a network of paper slips

Three people are devices, one is the switch. Each writes their “MAC address” on a name tag. The switch keeps a list. Whoever wants to send writes sender and destination on a slip. The switch reads it, notes the sender and decides who gets the slip.

## Limits of the model

- Real switches forget entries after a while.
- VLANs, several routers and radio interference are missing.
- The model router skips addresses set by hand when handing out DHCP. Real routers often do not know them, then duplicates arise.
- NAT is simplified: only connections from inside to outside.
- Ping shows no times.
- Many phones use a different random MAC address per Wi-Fi.
- IPv4 prefixes only from /8 to /30.

## For teachers

**Use:** “home network”, “MAC and switch” and “ping” from grade 8. “IP and subnet” from grade 10. NAT and IPv6 in upper secondary.

**Link to standards (draft, to be checked):** describe networks and their components, calculate addresses, narrow down errors systematically, assess models.

**Sequence:** start with “How does the printer know that it is meant?” (home network, tasks 1 to 3). Then switch and ARP (4, 5), ping (6, 13), and finally subnets (7 to 10) and NAT (11, 12).

**Misconceptions:** the table “Common misconceptions” lists five with a link to the refutation. Let students judge each statement before clicking.

**Differentiation:** tasks 1 to 6 are basic level, 7 to 13 higher level.
