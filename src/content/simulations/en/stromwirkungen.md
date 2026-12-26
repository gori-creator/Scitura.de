## What is it about?

You cannot see electric current. You only notice it by its **effects** – and these effects are what makes it useful and dangerous.

### The effects of current

- **Heating effect:** a wire carrying current gets warm. Toasters, irons, hair dryers and immersion heaters use this.
- **Lighting effect:** if the wire gets very hot, it glows – this is how a filament lamp works. LEDs produce light in a different way and get much less warm.
- **Magnetic effect:** a wire with current is surrounded by a magnetic field. As a coil with an iron core (**electromagnet**) it lifts paper clips, rings a bell and drives motors.
- **Chemical effect:** current through salt water or a salt solution separates substances (**electrolysis**). This is used to plate metals and charge batteries.

The larger the current, the stronger the effect.

### Current is not used up

In the “Effects” view there are two ammeters, one before and one behind the device. Both show **the same value**: no charge gets lost. The device turns **electrical energy** into heat, light or motion. For the simple device

$$I = \frac{U}{R} \qquad P = U \cdot I$$

with voltage $U$, resistance $R$ and power $P$. The simulation uses a fixed resistance for each device. In reality the resistance of a filament changes a lot with temperature – see [Ohm’s law](../ohms-law/). How a circuit is built is shown in the [simple circuit](../simple-circuit/).

### Fuse and short circuit

If the two leads touch directly, the current bypasses the device through a path with almost no resistance: a **short circuit**. The current becomes very large and the cables get hot – a fire can start. A **cartridge fuse** contains a thin wire that melts when the current is too large. In houses **circuit breakers** do this job; they can be switched on again.

### Danger to people

Our body conducts electricity because it contains a lot of salt water. Current flowing through it acts on muscles, nerves and the heart.

| Body current (alternating) | Effect (guide values) |
|---|---|
| below 1 mA | hardly noticeable |
| 1–10 mA | tingling, startle |
| from about 10 mA | muscles cramp – often you cannot let go |
| above 50 mA | ventricular fibrillation possible – deadly danger |

What matters is **current, duration and path** through the body. Voltage alone does not tell the whole story: it drives the current, and how much flows also depends on the resistance. Wet skin conducts much better than dry skin. The simulation uses about 3000 Ω (dry) and 1000 Ω (wet). At low voltages the real resistance is higher, so the model overestimates the current there. One thing is certain: **a mains socket (230 V) is deadly**, especially in the bathroom.

### At home: currents add up

Each device draws the current $I = \frac{P}{U}$: a 2000 W kettle at 230 V about 8.7 A. On a power strip the currents add up in the supply cable. A circuit usually has a **16 A** breaker: kettle, hair dryer and fan heater together (more than 25 A) trip it. For simplicity the simulation switches off at once above 16 A; a real breaker takes some time when the overload is slight. The cable itself produces heat,

$$Q = R \cdot I^2 \cdot t,$$

and because $I$ is squared, twice the current heats the cable four times as much. In 10 m of cable (1.5 mm², both conductors together about 0.24 Ω) this is around 60 W at 16 A.

### Many watts do not mean high consumption

You pay for **energy** $E = P \cdot t$, not for power. A 2000 W kettle runs only a few minutes a day (5 minutes: about 0.17 kWh). A fridge needs only about 17 W on average, but around the clock: about 0.41 kWh. These values are examples; 1 kWh is taken as €0.35. More on energy and power: [work and power](../../mechanics/work-and-power-stairs/), [energy supply](../energy-supply-power-plants-electricity-mix/).

### Three protective measures not to mix up

| Protection | What it notices | What it protects |
|---|---|---|
| fuse, circuit breaker | too much current (above 16 A) | the cable against overheating and fire |
| RCD (30 mA) | difference between outgoing and returning current | people when current flows to earth |
| protective earth (green-yellow) | – it leads a fault current to earth | people against a live casing |

- The **fuse does not protect people**: 0.05 A can already be deadly, it only trips above 16 A.
- The **RCD does not protect against overload**: with an overload both wires carry the same current, so it notices nothing.
- The **RCD does not always protect**: whoever touches live and neutral at the same time while standing insulated gets a shock although no current flows to earth.
- With a casing fault and an earth wire a very large current flows and the breaker trips at once.

Some devices need no earth wire because they are **double insulated** (symbol: two squares, one inside the other).

### What to do after an electrical accident

1. **Switch off the power first:** pull the plug or switch off the breaker. Do not touch the injured person while they are still connected to the wire.
2. Call the emergency number **112**, give first aid and get an adult.
3. Even if the person feels fine: they should see a doctor after an electric shock.

With high voltage (railway, overhead lines) keep a large distance and call 112 at once; even coming close is deadly. **Never experiment with sockets, house wiring or the 230 V mains.** Experiments are only done with batteries or low-voltage power supplies and under supervision.

### Why the bird is not harmed

A bird is **not an insulator**. It sits on **one** wire and bridges only a few centimetres. This short piece of wire has almost no resistance, so there is hardly any voltage between its feet (about 1 mV at 200 A and 5 cm). Practically no current flows through the bird. It gets dangerous when a body connects two points with a large voltage between them: two wires, or a wire and the ground, for example via a wet kite string.

### Copper plating: using the chemical effect

When current flows through a copper salt solution, the positive copper ions move to the **negative terminal (cathode)** and become copper there. The plate on the positive terminal is made of the same metal and dissolves. Faraday’s law gives

$$m = \frac{I \cdot t \cdot M}{z \cdot F}$$

with molar mass $M$, charge number $z$ (copper 2, silver 1, nickel 2) and $F \approx 96\,485\,\text{C/mol}$. Per ampere-hour this is about 1.19 g of copper, 4.02 g of silver or 1.09 g of nickel (at 100 % current efficiency). More in chemistry: [electrolysis](../../../chemistry/redox-and-electrochemistry/electrolysis/) and [Faraday’s laws](../../../chemistry/redox-and-electrochemistry/faradays-laws/).

### Scrapyard crane: using the magnetic effect

A lifting magnet is a large coil with an iron core. More turns and more current make it stronger – twice as many turns act like twice as much current. At some point the iron is **saturated** and hardly gets stronger. Switch the current off and the scrap falls. The holding force in the simulation follows a simplified model. The field of the coil itself can be explored in [magnetic field of wire and coil](../magnetic-field-wire-coil/).

## Try it

- [Filament lamp](?mode=wirkungen&geraet=lampe&U=6&sich=2&kurz=0): raise the voltage. How do current, power and brightness change?
- [Heating wire](?mode=wirkungen&geraet=heiz&U=12&sich=5&kurz=0): what happens with a 2 A fuse?
- [Short circuit](?mode=wirkungen&geraet=lampe&U=6&sich=2&kurz=1): why does the fuse blow?
- [Socket](?mode=gefahr&quelle=netz&nass=1&fi=0): switch on the RCD and compare dry and wet skin.
- [Breakfast](?mode=haushalt&kocher=1&toaster=1&foehn=0&heizer=0&lampe=1&laden=1) and [overload](?mode=haushalt&kocher=1&foehn=1&heizer=1&toaster=0&lampe=1&laden=1): how many devices can the circuit take? Tap the devices.
- [Energy in one day](?mode=haushalt&hsicht=energie&kmin=5&lh=5): from how many minutes does the kettle need more than the fridge?
- [Fault with earth wire](?mode=schutz&pe=1&fi=0&fehl=1), [without earth wire](?mode=schutz&pe=0&fi=0&fehl=1) and [with RCD](?mode=schutz&pe=0&fi=1&fehl=1): press “Touch the casing”.
- [Overload with RCD](?mode=schutz&fall=ueberlast&fi=1) and [two wires touched](?mode=schutz&fall=beide&fi=1): what does the RCD notice?
- [Bird on one wire](?mode=vogel&kon=eins), [stork on two wires](?mode=vogel&kon=zwei) and [kite string](?mode=vogel&kon=boden).
- [Plate a key with copper](?mode=galvanik&gmet=cu&gi=1&gt=30) and [a spoon with silver](?mode=galvanik&gmet=ag&gi=0.5&gt=60): how much metal is deposited?
- [Scrapyard crane](?mode=kran&kn=500&ki=3&kl=600) and [too little current](?mode=kran&kn=300&ki=2&kl=1000): how many turns or how much current does the crane need for 1000 kg?
- [Practice](?mode=ueben&qn=1): twelve kinds of tasks on two levels.

## Tasks

**1. Electromagnet.** How can you make the electromagnet hold more paper clips? [Load task](?mode=wirkungen&geraet=spule&U=4&sich=5&kurz=0)

<details><summary>Show solution</summary>

Raise the voltage: more current flows and the magnetic effect gets stronger. (More turns would help, too.)

</details>

**2. Short circuit.** At 6 V a short circuit carries about 15 A. What would happen without a fuse? [Load task](?mode=wirkungen&geraet=lampe&U=6&sich=5&kurz=1&_hide=1)

<details><summary>Show solution</summary>

The cables would get very hot, the insulation could melt and start a fire. The fuse breaks the current before that.

</details>

**3. Wet hands.** Calculate the body current at 230 V for dry (3000 Ω) and wet skin (1000 Ω). [Load task](?mode=gefahr&quelle=netz&nass=1&fi=0&_hide=1)

<details><summary>Show solution</summary>

Dry: $I = \dfrac{230\,\text{V}}{3000\,\Omega} \approx 77$ mA. Wet: $I = \dfrac{230\,\text{V}}{1000\,\Omega} = 230$ mA. Both are deadly.

</details>

**4. Power strip.** A kettle (2000 W), a toaster (900 W) and a hair dryer (1800 W) run on one power strip; the circuit has 16 A. Does the breaker trip? [Load task](?mode=haushalt&kocher=1&toaster=1&foehn=1&heizer=0&lampe=0&laden=0&_hide=1)

<details><summary>Show solution</summary>

$I = \dfrac{4700\,\text{W}}{230\,\text{V}} \approx 20.4$ A – more than 16 A, the breaker trips.

</details>

**5. Comparing energy.** A 2000 W kettle runs for 6 minutes, a 100 W television for 3 hours. Which needs more energy?

<details><summary>Show solution</summary>

Kettle: $E = 2\,\text{kW} \cdot 0.1\,\text{h} = 0.2$ kWh. Television: $E = 0.1\,\text{kW} \cdot 3\,\text{h} = 0.3$ kWh. The television needs more although it has far fewer watts.

</details>

**6. Heat in the cable.** A supply cable has a resistance of 0.3 Ω. How much heat is produced in 10 minutes at 10 A, and at 20 A?

<details><summary>Show solution</summary>

$Q = R \cdot I^2 \cdot t$: at 10 A it is $0.3 \cdot 100 \cdot 600\,\text{J} = 18$ kJ, at 20 A it is 72 kJ, four times as much.

</details>

**7. Silver plating.** A spoon is silver plated for 1 hour with 0.5 A. How much silver is deposited ($M \approx 107.87$ g/mol, $z = 1$)? [Load task](?mode=galvanik&gmet=ag&gi=0.5&gt=60&_hide=1)

<details><summary>Show solution</summary>

$m = \dfrac{0.5 \cdot 3600 \cdot 107.87}{1 \cdot 96485}\,\text{g} \approx 2.01$ g.

</details>

## Ideas for the classroom

- **Read rating plates:** note the power of devices (only read, do not open anything), calculate current $I = P : U$ and energy $E = P \cdot t$ for one day.
- **Collect misconceptions:** “current is used up”, “only high voltage is dangerous”, “the bird is insulated”, “the RCD protects against overload”, “the fuse protects people”, “many watts mean high consumption”. There is a matching view for each.
- **Sort protective measures:** turn the table above into a card game with trigger and purpose.
- **Experiments** only with batteries or power supplies up to 24 V and under supervision.
