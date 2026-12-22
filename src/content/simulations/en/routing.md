---
description: "How a message travels through the network in packets: splitting, detours, routing tables, exchange between routers, longest prefix and tasks."
---

## What is it about?

You send a message to a friend. It does not travel as a whole. It is split into small pieces. These pieces are called **packets**. [One message, six packets](?mode=pakete&gr=3&st=1)

On the way there are **routers**. Each router receives a packet and passes it on. At the destination the computer puts the packets back together.

The simulation [How a web page reaches you](../how-a-web-page-reaches-you/) shows how a web page comes to you as a whole. Here you look more closely at the middle: how does a packet find its way?

| Term | Meaning |
|---|---|
| **packet** | a small piece of a message |
| **header** | details at the front of a packet: sender, destination, number |
| **router** | a device that passes packets on between networks |
| **switch** | a device that connects devices **inside** one network |
| **routing table** | a list in the router: destination and **next station** |
| **travel time** | the time a packet needs on a line |
| **IP address** | the number of a connection or device in a network |
| **prefix** | the front part of an address that names the network |

**The internet and the WWW are not the same.** The internet is the network of devices and lines. The WWW, the web pages, is only **one service** in it. E-mail and video calls use packets too.

**A router and a switch are not the same.** A switch connects computers in one room or house. A router connects different networks. The model here only has routers.

## Packets: the message is split

The example message is "Meet me at 3 p.m." It has 17 characters. Here each packet holds 3 characters. So there are **6 packets**.

Each packet has a **header** of 20 bytes. It holds sender, destination and number. In the simulation 1 character is 1 byte.

| Part | Calculation | Bytes |
|---|---|---|
| content | 17 characters | 17 |
| headers | 6 · 20 | 120 |
| total | 17 + 120 | **137** |

**Simplified:** in reality not every character needs exactly 1 byte. In the common encoding **UTF-8** an umlaut such as "ü" needs **two** bytes.

Small packets mean many headers. Large packets save headers. But after an error more has to be sent again. [Larger packets: 9 characters](?mode=pakete&gr=9&st=1)

### One packet after another

A sends the packets every 2 ms. The fastest route from A to B takes 9 ms. If all packets take it, they arrive in the order 1 to 6. [All the same route](?mode=pakete&wg=ein&st=1)

If every packet takes another route, packets can **overtake** each other. The simulation then uses three routes:

- route 1 via R2, R5 and R6: 13 ms
- route 2 via R2, R4, R5 and R6: 9 ms (the fastest)
- route 3 via R3 and R6: 12 ms

Then the packets arrive in the order **2, 1, 3, 5, 4, 6**. The receiver sorts them by number. [Different routes](?mode=pakete&wg=viele&st=1)

### A packet gets lost

Sometimes a packet does not arrive. The receiver sees the gap from the numbers. It asks the sender to send **only this packet** again. [Packet 3 gets lost](?mode=pakete&ve=3&st=1)

In the example the request reaches A after 28 ms. The new packet 3 is at B after 37 ms.

## Network, detours and fastest routes

The network of the simulation has six routers R1 to R6. Computer A is attached to R1, B to R6, C to R5. Each line shows its **travel time** in ms. The route with the **smallest sum** is the best. [Look at the network](?mode=leitung&zi=b)

The fastest route from A to B is:

A → R1 → R2 → R4 → R5 → R6 → B

1 + 1 + 3 + 1 + 2 + 1 = **9 ms**

Via R3 there are fewer stations: A → R1 → R3 → R6 → B. But 1 + 6 + 4 + 1 = **12 ms**. So fewer stations does not mean faster.

**Cut a line.** Tap the number on a line and it is cut. If R4–R5 fails, the route is A → R1 → R2 → R4 → R6 → B. That takes **10 ms**. [R4–R5 cut](?mode=leitung&zi=b&ka=6)

Not every failure causes trouble. If R2–R5 fails, not a single table changes. This line was on no fastest route. [R2–R5 cut](?mode=leitung&zi=b&ka=5)

If too many lines are cut, the network splits into two parts. Then no packet gets from A to B any more. [Network in two halves](?mode=leitung&zi=b&ka=3458)

## Routing tables: each one only knows the next station

No router knows the whole route. Its table only says: for this destination, pass the packet on **there**.

The table of R1:

| Destination | next station | time left |
|---|---|---|
| A | A directly | 1 ms |
| B | R2 | 8 ms |
| C | R2 | 6 ms |

The table of R4:

| Destination | next station | time left |
|---|---|---|
| A | R2 | 5 ms |
| B | R5 | 4 ms |
| C | R5 | 2 ms |

The packet reaches its destination because many routers read their row one after the other. [Read tables: packet for B](?mode=tabelle&tt=lesen&zi=b) You can also start in the middle: [The packet is already at R4](?mode=tabelle&tt=lesen&zi=b&pf=24)

### Fill in the tables yourself

In "Fill in" you set the next station for every router. Then you tap **Test**. [Empty tables](?mode=tabelle&tt=ausfuellen&zi=b)

This can create a **loop**. The packet then goes round in a circle. That is why every packet has a counter, the **TTL** (time to live). Each router subtracts 1. When it reaches 0, the packet is dropped. [Faulty tables](?mode=tabelle&tt=ausfuellen&zi=b&et=241360)

## How are the tables created? (upper secondary and advanced course)

There is **no central office** that hands out the tables. Routers exchange information with their **neighbours**. [Watch the exchange](?mode=aufbau&bf=start&zr=r6&ro=1&st=1)

1. At the start each router only knows its own lines.
2. In every **round** each router tells its neighbours how far each destination is for it.
3. The neighbour calculates **line + report**. It keeps the smallest value and the station that goes with it.
4. When nothing changes any more, the exchange is finished.

This method is called **distance vector routing**. All routers calculate at the same time.

In the simulation **16, 6 and 2** entries change in the rounds. After that everything stays the same. For the destination R6, R1 first sees 10 ms, then 8 ms, and at the end **7 ms**.

If the line R4–R5 fails, the tables adapt. This takes several rounds in which some routers still use **outdated** information. [Exchange after a failure](?mode=aufbau&bf=ausfall&ro=4&zr=r5&st=1)

### Counting to infinity (advanced course)

Take a chain R1 – R2 – R3 with 1 ms per line. The line R1–R2 fails. R3 still reports: "R1 is 2 ms away." But this route went via R2.

R2 believes R3 and enters 3 ms. Then R3 enters 4 ms, then R2 5 ms, and so on. Each relies on the other. [Counting to infinity](?mode=aufbau&bf=zaehlen&ro=2&st=1)

The simulation sets a rule: from **16** on a destination counts as unreachable. Then both delete the destination R1. A well-known method (RIP) also uses 16 as its limit, but counts stations instead of milliseconds.

One remedy: a router does not report a route back to the neighbour it learned it from (**split horizon**).

## Address and table: the longest prefix (upper secondary)

Real tables do not list single computers but whole **networks**. A row like `10.20.0.0/16` means: the first 16 bits must match. The number after the slash is the length of the **prefix**. [Several rows fit](?mode=praefix&ip=10.20.30.40&ze=1)

The table of the simulation:

| Network | next station |
|---|---|
| `10.0.0.0/8` | R2 |
| `10.20.0.0/16` | R3 |
| `10.20.30.0/24` | R4 |
| `192.168.4.0/22` | R5 |
| `0.0.0.0/0` | R1 |

If several rows fit, the one with the **longest prefix** wins, so the most precise one. The row `0.0.0.0/0` always fits. It is the **default route** and only counts if nothing else fits.

| Destination address | fitting rows | winner |
|---|---|---|
| `10.20.30.40` | /8, /16, /24, /0 | `10.20.30.0/24` → R4 |
| `10.20.7.9` | /8, /16, /0 | `10.20.0.0/16` → R3 |
| `10.99.1.1` | /8, /0 | `10.0.0.0/8` → R2 |
| `192.168.8.1` | only /0 | `0.0.0.0/0` → R1 |

A /22 network here reaches from `192.168.4.0` to `192.168.7.255`. [Look at `192.168.5.7`](?mode=praefix&ip=192.168.5.7&ze=4)

## Common misconceptions

| Misconception | Correct is | Disproved in |
|---|---|---|
| "A message travels as a whole." | It is split into packets with their own header. | [The packets](?mode=pakete&gr=3&st=1) |
| "What leaves first arrives first." | On different routes packets can overtake each other. | [Different routes](?mode=pakete&wg=viele&st=1) |
| "If a packet is lost, everything is lost." | Only the missing packet is sent again. | [Packet 3 lost](?mode=pakete&ve=3&st=1) |
| "Every router knows the whole route." | It only knows the next station for each destination. | [Read tables](?mode=tabelle&tt=lesen&zi=b) |
| "The route with the fewest stations is the fastest." | The sum of the travel times counts: 9 ms against 12 ms. | [Network](?mode=leitung&zi=b) |
| "A central office hands out the tables." | Routers only ask their neighbours. | [Exchange](?mode=aufbau&bf=start&zr=r6&st=1) |

## How to use the simulation

Choose a topic at **View**. In the step-by-step views go on with "Next step", "Back", "Start" and "End" or press play.

- **Message in packets:** Enter a message. Choose characters per packet, one or different routes and a lost packet.
- **Cut a line:** Tap the number on a line. "Repair all lines" resets the network.
- **Routing tables:** In "Read" you tap the next station. In "Fill in" you tap routers and then "Test".
- **Build the tables:** Go round by round. Tap a router to see its calculation.
- **Address and table:** Enter an address of your own and tap a row.
- **Practice:** 12 kinds of tasks on two levels. Answer and tap "Check".

## Try it out

1. [Short message, one packet](?mode=pakete&te=Hello&gr=9&st=1): how many bytes are sent?
2. [Two lines down](?mode=leitung&zi=b&ka=69): how long is the detour?
3. [Computer C as destination](?mode=leitung&zi=c&ka=3): which route remains?
4. [Your own address](?mode=praefix&ip=192.168.7.255&ze=4): does it still fit into the /22 network?
5. [Practice](?mode=ueben&qn=1): six kinds of tasks on basic level, six on advanced level.

## Tasks

Think or calculate first. Then open the link, set up the case from the task yourself and check. If results are hidden, tap "Reveal" under "Results".

**Basic level**

**1. Counting packets.** The message "Meet me at 3 p.m." is split into packets of 5 characters each. How many packets are there? How many bytes are sent including the headers? Afterwards set "Characters per packet" to 5. [Check](?mode=pakete&_hide=1)

<details>
<summary>Solution</summary>

**4 packets:** 3 full ones with 5 characters each and one with 2 characters. Content 17 bytes, headers 4 · 20 = 80 bytes, together **97 bytes**.
</details>

**2. Guess first, then check.** Six packets take the three routes in turn: packets 1 and 4 take route 1 (13 ms), packets 2 and 5 take route 2 (9 ms), packets 3 and 6 take route 3 (12 ms). A sends them every 2 ms, packet 1 at 0 ms. In which order do they arrive? [Check](?mode=pakete&wg=viele&_hide=1)

<details>
<summary>Solution</summary>

Arrival times: packet 1 after 13 ms, packet 2 after 11 ms, packet 3 after 16 ms, packet 4 after 19 ms, packet 5 after 17 ms, packet 6 after 22 ms. Order: **2, 1, 3, 5, 4, 6**.
</details>

**3. A gap.** Packet 3 gets lost on the way. What does A send again? In which order have the packets arrived at B in the end? [Check](?mode=pakete&ve=3&_hide=1)

<details>
<summary>Solution</summary>

A sends **only packet 3** again. Arrival: **1, 2, 4, 5, 6, 3**. Then B sorts them by number.
</details>

**4. Guide a packet to C.** Guide a packet from A to C, station by station. Read each table. Write down the route and the time. [To the simulation](?mode=tabelle&tt=lesen&zi=c)

<details>
<summary>Solution</summary>

A → R1 → R2 → R4 → R5 → C. Time: 1 + 1 + 3 + 1 + 1 = **7 ms**.
</details>

**5. Detour.** The line R4–R5 is cut. Which route do the packets take from A to B now, and how long does it take? [Check](?mode=leitung&zi=b&ka=6&_hide=1)

<details>
<summary>Solution</summary>

A → R1 → R2 → R4 → R6 → B: 1 + 1 + 3 + 4 + 1 = **10 ms**. Before it was 9 ms.
</details>

**6. Guess first, then check.** Now only the line R2–R5 fails. Which routers have to change their table? [Check](?mode=leitung&zi=b&ka=5&_hide=1)

<details>
<summary>Solution</summary>

**None.** The line R2–R5 was on no fastest route for any destination.
</details>

**7. Find the loop.** The tables for packets to B are: R1 → R2, R2 → R4, R3 → R1, R4 → R3, R5 → R6. A packet starts at R1. What happens? [Check](?mode=tabelle&tt=ausfuellen&zi=b&et=241360&_hide=1)

<details>
<summary>Solution</summary>

It goes R1 → R2 → R4 → R3 → R1 and starts again. This is a **loop**. When the TTL has run out, the packet is dropped. Only from R5 and R6 does a packet reach B.
</details>

**Advanced level**

**8. Few stations or fast?** Compare the route from A to B via R3 and R6 with the route via R2, R4, R5 and R6. Which has fewer stations, which is faster? Use the travel times from the map. [To the network map](?mode=tabelle&tt=ausfuellen&zi=b&_hide=1)

<details>
<summary>Solution</summary>

Via R3: three routers (R1, R3, R6), 1 + 6 + 4 + 1 = **12 ms**. Via R2, R4, R5 and R6: five routers, 1 + 1 + 3 + 1 + 2 + 1 = **9 ms**. The route with more stations is faster.
</details>

**9. Cut as few as possible.** How many lines between routers must you cut at least so that computer A cannot reach anyone? Which ones? [Check](?mode=leitung&zi=b&_hide=1)

<details>
<summary>Solution</summary>

**Two:** R1–R2 and R1–R3. R1 only has these two lines to other routers. A single cut line always leaves a route.
</details>

**10. Your own tables.** The line R4–R5 is cut. Fill in the tables for the destination C so that every packet arrives by the fastest route. Then test. [To the simulation](?mode=tabelle&tt=ausfuellen&zi=c&ka=6&_hide=1)

<details>
<summary>Solution</summary>

R1 → R2, R2 → R5, R3 → R6, R4 → R6, R6 → R5. R5 is attached directly to C. Then packets from all 6 routers arrive by the fastest route.
</details>

**11. Guess first, then check.** At the start R1 does not know the destination R6. What distance to R6 does R1 enter after round 1, round 2 and round 3? Work with the reports of the neighbours. [Check](?mode=aufbau&bf=start&zr=r6&ro=1&_hide=1)

<details>
<summary>Solution</summary>

Round 1: **10 ms**, via R3 (6 + 4). R2 does not know R6 yet. Round 2: **8 ms**, via R2 (1 + 7). Round 3: **7 ms**, via R2 (1 + 6). Good news needs several rounds to spread.
</details>

**12. Outdated report (advanced course).** The line R4–R5 fails. What distance to R4 does R5 enter in the first round? Why is the value wrong? [Check](?mode=aufbau&bf=ausfall&ro=5&zr=r4&_hide=1)

<details>
<summary>Solution</summary>

**5 ms** via R6 (2 + 3). R6 still reports 3 ms to R4, but that route went via R5 itself and over the cut line. Later the value is corrected to **6 ms** (R6 directly to R4: 2 + 4).
</details>

**13. Counting to infinity (advanced course).** In the chain R1 – R2 – R3 the line R1–R2 fails. What does R2 enter in round 1? After how many rounds does nothing change any more? The limit is 16. [Check](?mode=aufbau&bf=zaehlen&ro=2&_hide=1)

<details>
<summary>Solution</summary>

R2 enters **3 ms** (1 + 2 via R3). The values rise in turn by 2. After **15 rounds** both have deleted the destination R1.
</details>

**14. Longest prefix.** To which station does a packet to `192.168.5.7` go? Would the network `192.168.4.0/24` fit too? [Check](?mode=praefix&ip=192.168.5.7&_hide=1)

<details>
<summary>Solution</summary>

To **R5**, because the row `192.168.4.0/22` fits. `192.168.4.0/24` would **not** fit: there the first 24 bits would have to match, but the third number is 5 instead of 4.
</details>

**15. Small or large packets?** A file has 3000 bytes. Each header has 20 bytes. Compare packets with 1000 bytes of content and with 100 bytes of content. How many bytes are sent in each case? The simulation only shows short messages, so calculate yourself.

<details>
<summary>Solution</summary>

With 1000 bytes: 3 packets, 3000 + 3 · 20 = **3060 bytes**. With 100 bytes: 30 packets, 3000 + 30 · 20 = **3600 bytes**. Small packets need more headers. But after a loss less has to be repeated.
</details>

## Unplugged: paper packets

The class forms the network with pupils as routers and computers. A message is written on numbered slips. Each router has a sheet with its table and passes slips only to neighbours. If a router sits down, the class fills in the tables again. At the destination the slips are put in order by number.

## Limits of the model

- Real routers usually send packets of one connection along the same route. Overtaking is rare there.
- With the **TCP** protocol it is mainly the sender that notices lost packets, from missing acknowledgements and waiting times. Here the receiver asks.
- Between large networks contracts and rules also decide, not only the travel time.
- Some methods give every router the whole map of the network. Even then a packet is only passed on to the next station.
- An IPv4 header has at least 20 bytes. Real packets are usually up to about 1500 bytes.
- Here 1 character is 1 byte. Umlauts need two bytes in UTF-8.
- The network is small and invented. All addresses are examples from private ranges.

## For teachers

**Use:** "Message in packets", "Cut a line" and "Routing tables" suit year 7 and up. "Build the tables" and "Address and table" fit upper secondary, counting to infinity the advanced course.

**Link to educational standards (draft, still to be checked):** The simulation supports describing and modelling processes in networks, working with graphs and tables, reasoning about failures and judging models.

**Lesson plan:** Start with the question "Does a message travel in one piece?" (tasks 1 to 3). Then tables and detours (4 to 10). Finally exchange, prefix and misconceptions (11 to 15) and "Practice".

**Misconceptions:** The table "Common misconceptions" names the six most important ones with a link that disproves them. Let pupils judge each statement before they click.

**Differentiation:** Tasks 1 to 7 are basic level, 8 to 15 advanced level. As support, work through the travel time sums step by step. Stronger groups plan a network that survives any single line failure. The links carry the settings and can be handed out directly.
