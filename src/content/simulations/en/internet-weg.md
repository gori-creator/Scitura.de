---
description: "How a web page gets to you: stations in the network, detours, web addresses, DNS, HTTP, loading time, ports and tasks."
---

## What is it about?

You type an address and press Enter. A moment later the page is there. But the page was not on your computer before. It is stored on another computer, often far away. Your computer has to fetch it. [Watch the whole trip](?mode=reise&st=1)

The program that does this is called a **browser**. It asks, and the other computer answers.

| Term | Meaning |
|---|---|
| **browser (client)** | the program that asks and shows the page |
| **server** | a computer that waits for requests and answers them |
| **home router** | the device at home that connects your home network to the provider |
| **provider** | the company that connects your line to the internet |
| **router** | a device that passes data on to the next station |
| **DNS** | a directory that gives the IP address for a name |
| **IP address** | the number of a connection or device in a network |
| **port** | a number for a service at an IP address |
| **URL** | the whole web address, for example `https://www.school.example/` |
| **HTTP** | the rules by which browser and web server talk to each other |

## Internet, WWW and Wi-Fi are not the same

The **internet** is the big network of devices and lines. Many networks are connected in it.

The **WWW** (World Wide Web) is made of web pages. It is only **one service** that uses the internet. E-mail and video calls are other services.

**Wi-Fi** is only the radio link at home. It reaches from your phone to the home router. From there on the data travels through lines. You can have Wi-Fi and still no internet if the line to the provider is broken. [The home router fails](?mode=netz&zi=a&aus=h)

## The whole trip

The simulation shows the trip in ten steps.

- **1 and 2.** You type the name. The page is not with you yet. The browser asks the DNS server: which IP address belongs to this name?
- **3 and 4.** The DNS server answers with the IP address. The browser sets up a connection to the web server. With https they also agree on the encryption.
- **5 and 6.** The browser asks: "Please send me the start page." The web server looks for the file.
- **7 and 8.** The answer arrives: an **HTML** file with text and structure. The browser already shows it, but without colours and images. [The first response](?mode=reise&st=7) The browser asks for the style file (**CSS**) and for the image.
- **9 and 10.** The server sends both. Large files are split into many small **packets**. The browser puts everything together. The page is complete.

## Network and detours

The internet has **no central computer**. The data passes through many routers. Often there is more than one route.

In the simulation every line has a **travel time** in milliseconds (ms). 1000 ms are one second. The data takes the route with the **smallest sum** of travel times.

With all devices working, the way to server A is:

computer → home router → provider → R1 → R3 → R4 → server A

2 + 5 + 4 + 5 + 5 + 2 = **23 ms** [All devices working](?mode=netz&zi=a)

**R3 fails.** Then the data takes the line from R1 straight to R4. That is 2 + 5 + 4 + 12 + 2 = **25 ms**. The page still arrives, just a little later. [Switch off R3](?mode=netz&zi=a&aus=3)

**Places with no substitute.** Some devices cannot be replaced by any other: home router and provider for both servers, R4 for server A and R5 for server B. [R5 fails](?mode=netz&zi=b&aus=5)

If only the DNS server fails, the route to the web server is still there. But the browser cannot find out the IP address. [Switch off the DNS server](?mode=netz&zi=a&aus=d)

**Limit of the model.** The simulation knows the whole network and looks for the best route. Real routers do not know the whole route. Each one only decides which **next station** a packet goes to.

## Reading a web address

A web address (URL) has fixed parts. Take this example:

`https://www.school.example:8443/classes/7b.html?day=monday#lunch`

| Part | In the example | Job |
|---|---|---|
| **protocol** | https | the language of browser and server |
| **host** | `www.school.example` | the name of the server |
| **port** | 8443 | the service on this server |
| **path** | /classes/7b.html | the way to the file |
| **query** | ?day=monday | extra details for the server |
| **fragment** | #lunch | a place on the page, stays in the browser |

[All six parts](?mode=url&ad=https%3A%2F%2Fwww.school.example%3A8443%2Fclasses%2F7b.html%3Fday%3Dmonday%23lunch&te=host)

Usually there is no port. Then the browser takes 443 for https and 80 for http.

**Read the name from the right.** On the far right is the **ending**. Together with the part before it, it forms the **domain**. The domain tells you who owns the address.

- `www.school.example` belongs to **school.example**.
- `www.school.example.prize.test` belongs to **prize.test**. Whoever owns prize.test may invent the "school.example" on the left.

[Who owns this address?](?mode=url&ad=https%3A%2F%2Fwww.school.example.prize.test%2Flogin&te=host)

**https means encrypted, not "honest".** Nobody on the way can simply read along. But a scam page can use https too.

**Limit.** Some endings have two parts, for example ".co.uk". Then three parts belong to the domain. The simulation does not know this case.

## Resolving names with DNS

Routers need numbers, not names. So the browser first has to ask for the IP address. The directory for this is called **DNS** (Domain Name System). It is spread over many servers.

1. The browser asks a **DNS helper** (resolver), often at the provider.
2. The helper asks a **root server**. It only knows who is responsible for the endings.
3. It asks the server for the **ending**, for example ".example".
4. It asks the **name server** of the domain. That one knows the IP address.
5. The helper gives the answer to the browser.

Each question and each answer counts as one **message**.

| Case | Messages |
|---|---|
| nothing is stored | **8** |
| the helper knows the answer | **2** |
| the browser knows the answer | **0** |

[Nothing stored](?mode=dns&hn=schule&ca=leer&st=1), [the helper knows it](?mode=dns&hn=schule&ca=helfer&st=1)

A **cache** remembers answers for a while. So it is faster next time. The servers higher up have less to do.

**Typo.** If you type `www.schol.example`, after **6** messages you get the reply: does not exist. No web server is asked at all. [Typo](?mode=dns&hn=tipp&ca=leer&st=1)

## Request and response

Browser and web server speak **HTTP**. The browser sends a **request**, the server sends a **response**. The most important request is **GET**, which means "give me".

A request looks like this:

`GET / HTTP/1.1` and below it `Host: www.school.example`

The response starts with a **status code**:

| Code | Meaning |
|---|---|
| **200** | everything is fine, the content follows |
| **301** | moved permanently, the new address is included |
| **304** | not modified, use your stored copy |
| **404** | this page does not exist here |

The first digit gives the group: **2xx** success, **3xx** use something else, **4xx** error in the request, **5xx** error at the server.

[Load a page](?mode=http&ht=ablauf&pg=start&st=1): three requests for text, style and image.

The simulation shows HTTP/1.1 as readable text. Newer versions carry essentially the same, but in **binary** form, not as text.

## What is the loading time made of?

Two things take time:

- **Waiting.** A message has to go to the server and back. This is called the **round trip time** or ping.
- **Transferring.** The data has to get through the line. The **data rate** in Mbit/s says how much fits per second.

The model calculates like this:

**loading time = 2 round trips for the connection + 1 round trip per file + amount of data ÷ data rate**

The files come one after the other. The page has HTML (20 kB), CSS (10 kB) and images of 300 kB each. Here 1 kB = 1000 bytes.

**Bits and bytes.** 1 byte is 8 bits. The amount of data is given in bytes, the data rate in bits. That is why you multiply by 8.

**Example:** ping 40 ms, 50 Mbit/s, 2 images. That makes 4 files.

| Part | Calculation | Time |
|---|---|---|
| waiting | (2 + 4) · 40 ms | 240 ms |
| amount of data | 20 + 10 + 2 · 300 = 630 kB | |
| transferring | 630 · 8 ÷ 50 | 100.8 ms |
| total | 240 + 100.8 | **340.8 ms** |

50 Mbit/s are 50 kbit in every millisecond. [The example](?mode=http&ht=zeit&pi=40&bw=50&bi=2)

**If the server is far away, a higher data rate helps little.** With 200 ms ping and 100 Mbit/s the time is almost only waiting. [Distant server](?mode=http&ht=zeit&pi=200&bw=100&bi=4) If the line is slow, transferring is the brake instead. [Slow line](?mode=http&ht=zeit&pi=20&bw=5&bi=4)

**Limit of the model.** Real browsers load several files at the same time. So the waiting time is often shorter. The DNS lookup is not included here either.

## Senders and ports

At home every device has a **private** IP address. It is only valid in the home network. On the outside the home router has a **public** address.

When sending, the home router swaps the sender. It notes in a **table** who asked. That way the answer finds its way back. This is called **NAT** (Network Address Translation).

| Device | in the home network | on the outside |
|---|---|---|
| laptop | 192.168.0.11:50001 | 198.51.100.7:40001 |
| phone | 192.168.0.12:50001 | 198.51.100.7:40002 |
| tablet | 192.168.0.13:50007 | 198.51.100.7:40003 |

The number after the colon is the **port**. [The laptop asks](?mode=adressen&ge=1&so=web&st=1)

Most services have a usual port on the server: 443 for web pages with https, 993 for fetching e-mail, 53 for DNS.

Reserved for private networks are 10.0.0.0 to 10.255.255.255, 172.16.0.0 to 172.31.255.255 and 192.168.0.0 to 192.168.255.255.

**An IP address is not a person.** From outside all devices at home look the same. The server does not know who is using the device.

The addresses above are **IPv4** addresses. There are too few of them. With the longer **IPv6** addresses this translation is often not needed.

## Common mistakes

| Mistake | What is right | Disproved in |
|---|---|---|
| "The web page is already in my Wi-Fi." | It is stored on a server. The browser has to fetch it. | [Step 1](?mode=reise&st=1) |
| "The data goes straight to the server." | It passes many stations. | [The stations](?mode=netz&zi=a) |
| "The internet has a centre." | It has none. R1, R2 or R3 may fail one at a time. | [R1 fails](?mode=netz&zi=a&aus=1) |
| "If it says school, it is the school." | What counts is the name read from the right. | [Trick address](?mode=url&ad=https%3A%2F%2Fwww.school.example.prize.test%2Flogin&te=host) |
| "An IP address belongs to one person." | Many devices share one public address. | [Three devices](?mode=adressen&ge=3&st=4) |
| "A fast line makes every page fast." | With a long travel time the waiting counts. | [200 ms ping](?mode=http&ht=zeit&pi=200&bw=200&bi=4) |

## How to use the simulation

Choose a topic under **View**. In the sequences you move with "Next step", "Back", "Start" and "End", or you press play.

- **The whole trip:** follow the ten steps and the browser window.
- **Network and detours:** choose server A or B. Tap a device and it fails. "Switch everything on" resets.
- **Take an address apart:** tap a part or enter your own address. It is only taken apart, not opened.
- **Resolve names (DNS):** choose the name and who already knows the answer.
- **Request and response:** under "Sequence" you choose what happens. Under "Loading time" you set ping, data rate and images.
- **Senders and ports:** tap a device and choose the service.
- **Practice:** 12 kinds of tasks on two levels. Answer and tap "Check".

## Try it out

1. [Two routers off](?mode=netz&zi=a&aus=13): how long is the detour?
2. [Another name](?mode=dns&hn=radio&ca=leer&st=1): which ending is asked?
3. [Second visit](?mode=http&ht=ablauf&pg=wieder&st=1): what does the server not send again?
4. [Practice: 12 kinds of tasks](?mode=ueben&qn=1): six basic, six advanced.

## Tasks

Think or calculate first. Then open the link, set up the case from the task yourself and tap "Reveal" under "Results".

**Basic level**

**1. First thing on the screen.** In which of the ten steps does the browser first show something of the page? What is still missing then? Go through the steps to check. [Check](?mode=reise&st=1&_hide=1)

<details>
<summary>Solution</summary>

In **step 7**. The HTML file has arrived. The text can be seen, but **colours and images are still missing**.
</details>

**2. Who owns the address?** Which domain does `https://www.zoo.example.karten.test/start` belong to? [Check](?mode=url&ad=https%3A%2F%2Fwww.zoo.example.karten.test%2Fstart&_hide=1)

<details>
<summary>Solution</summary>

To **karten.test**. Read from the right, "test" is the ending and "karten" comes before it. The address has nothing to do with the zoo.
</details>

**3. Predict first, then check.** A message to server A takes 23 ms. Now R1 fails. How long does the fastest route take? Write down your guess first. [Check](?mode=netz&zi=a&_hide=1)

<details>
<summary>Solution</summary>

computer → home router → provider → R2 → R3 → R4 → server A: 2 + 5 + 6 + 4 + 5 + 2 = **24 ms**. That is only 1 ms more.
</details>

**4. Places with no substitute.** Which devices on the way to server B must never be lost? Your computer and the server do not count. [Check](?mode=netz&zi=b&_hide=1)

<details>
<summary>Solution</summary>

**Home router, provider and R5.** All routes to server B pass through these three devices. Every other router can be switched off on its own.
</details>

**5. The helper already knows.** The DNS helper has stored the address of `www.school.example`, the browser has not. How many messages are sent? [Check](?mode=dns&hn=schule&ca=leer&_hide=1)

<details>
<summary>Solution</summary>

**2 messages:** one question from the browser and one answer from the helper. Root server, ending server and name server are not asked.
</details>

**6. Deleted page.** You click a link to a page that has been deleted. Which status code do you expect? Has the server failed? [Check](?mode=http&ht=ablauf&pg=start&_hide=1)

<details>
<summary>Solution</summary>

**404 Not Found.** The server has **not** failed. After all, it answers. Only the file does not exist.
</details>

**Advanced level**

**7. Take an address apart.** Split `http://blog.radio.test:8080/music/list.html?page=4#chorus` into its parts. Which part is not sent to the server? Is the transfer encrypted? Then enter the address in the field "Web address". [Check](?mode=url&_hide=1)

<details>
<summary>Solution</summary>

Protocol **http**, host **blog.radio.test**, port **8080**, path **/music/list.html**, query **?page=4**, fragment **#chorus**. The fragment stays in the browser. The transfer is **not encrypted**, because it is http and not https.
</details>

**8. Predict first, then check.** R2 and R3 fail. Which route does the data take to server B, and how many milliseconds does it take? [Check](?mode=netz&zi=b&_hide=1)

<details>
<summary>Solution</summary>

computer → home router → provider → R1 → R4 → R5 → server B: 2 + 5 + 4 + 12 + 7 + 2 = **32 ms**. Before it was 23 ms. The data even goes through R4, the router in front of server A.
</details>

**9. Mistyped.** Someone types `www.schol.example`. Nothing is stored. How many messages are sent? Why does no web server hear about it? [Check](?mode=dns&hn=schule&ca=leer&_hide=1)

<details>
<summary>Solution</summary>

**6 messages:** browser and helper 2, root server 2, server for ".example" 2. The last one reports that schol.example is not registered. Without an IP address the browser cannot send anything to a web server.
</details>

**10. Predict first, then check.** A page has 2 images. The ping is 200 ms, the data rate 10 Mbit/s. What helps more: twice the data rate or half the ping? Calculate all three cases. [Check](?mode=http&ht=zeit&_hide=1)

<details>
<summary>Solution</summary>

The amount of data is 630 kB, that is 5040 kbit. There are 6 round trips.

| Case | Calculation | Loading time |
|---|---|---|
| start | 6 · 200 + 5040 ÷ 10 | 1704 ms |
| 20 Mbit/s | 1200 + 252 | 1452 ms |
| ping 100 ms | 600 + 504 | **1104 ms** |

Half the ping saves 600 ms, twice the data rate only 252 ms.
</details>

**11. Second visit.** You open the start page again. It has not been changed. Which code does the server send? How many bytes of HTML does this save compared with the first visit? [Check](?mode=http&ht=ablauf&pg=start&_hide=1)

<details>
<summary>Solution</summary>

**304 Not Modified.** The browser sends the tag of its copy along. The server sends no content. At the first visit there were **20,000 bytes** of HTML, which now do not come again.
</details>

**12. Same port, two devices.** Laptop (192.168.0.11) and phone (192.168.0.12) both use the sender port 50001. Which sender does the server see for the laptop? Why does the home router not mix up the answers? [Check](?mode=adressen&ge=1&so=web&st=1&_hide=1)

<details>
<summary>Solution</summary>

The server sees **198.51.100.7:40001**. The router gives each device its **own port** on the outside: laptop 40001, phone 40002. It notes this in its table. When an answer arrives at port 40001, it sends it to 192.168.0.11:50001.
</details>

## Unplugged: letters through the network

Children are computers, routers, the DNS server and the web server, strings are the lines. The "browser" first asks the "DNS server" for the number. Then it writes sender and destination on an envelope. Each router passes it to one neighbour only. A router that sits down has failed: can the class find another route?

## For teachers

**Use:** "The whole trip" and "Network and detours" suit pupils from about age 10. Addresses, DNS and HTTP fit lower secondary level. Loading time, ports and the advanced tasks suit older pupils.

**Link to educational standards (draft, still to be checked):** The simulation supports describing and modelling processes in networks, reading technical diagrams, arguing about failures and judging addresses and data protection.

**Lesson outline:** Start with the question "Where is the page before you open it?" (task 1). Then stations and detours (tasks 3, 4, 8), addresses and DNS (2, 5, 7, 9), HTTP, loading time and ports (6, 10 to 12). Finally discuss the common mistakes and use "Practice".

**Limits of the simulation:** The network is small and invented. All names and addresses are examples. Real routers only choose the next station. Responses consist of many packets, and browsers load in parallel. The encryption of https is mentioned but not shown.

**Differentiation:** Tasks 1 to 6 are basic level, 7 to 12 advanced. The list of ten steps gives support. Stronger groups plan a network in which every device can be replaced or calculate their own loading times. The links carry the settings and can be handed out directly.
