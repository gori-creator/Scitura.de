## What is it about?

In **exponential growth**, a quantity changes by the **same factor** $b$ in equal time steps:

$$
f(t) = a \cdot b^t \qquad b = 1 + \frac{p}{100}
$$

- $a$ is the **initial value**, $b$ the **growth factor**, $p$ the percentage change per time step.
- For $b > 1$, $f$ grows; for $0 < b < 1$, $f$ decreases (**exponential decay**, e.g. radioactive decay).
- For a decrease, $p$ is negative: a decrease of $8\,\%$ means $p = -8$ and $b = 1 - 0.08 = 0.92$. So the growth factor is not $0.08$.

In **linear growth**, on the other hand, the **same amount** is added in each time step. At first both look similar – in the long run, however, the exponential function grows much faster.

The **doubling time** (or **half-life**) is always the same in exponential growth. From $b^{T_d} = 2$ or $b^{T_{1/2}} = 0.5$ the logarithm gives:

$$
T_d = \log_b 2 = \frac{\lg 2}{\lg b} \qquad T_{1/2} = \log_b 0.5 = \frac{\lg 0.5}{\lg b}
$$

Instead of $\lg$ you can use any logarithm, e.g. $\ln$. The simulation shows the value rounded to two decimal places (“≈”). Only when it is exact does it show “=” (e.g. $T_d = 1$ day for $p = 100$).

### A function from measurements

Real measurements never lie exactly on a curve. A sign of exponential growth: the **ratios** of successive values (at equal time intervals) are roughly equal – not the differences. From two data points $(t_1, v_1)$ and $(t_2, v_2)$ you get a matching exponential function:

$$
b = \left(\frac{v_2}{v_1}\right)^{\frac{1}{t_2 - t_1}} \qquad a = \frac{v_1}{b^{t_1}}
$$

Using the first and the last data point keeps the effect of small measurement errors smallest.

## Controls

Choose the view under “Example”.

- **Water lilies, compound interest, decay, free:** the scene on the left, the graph on the right. Drag the point or press play: scene and graph show the same time $t$. The purple staircase shows the doubling time or half-life $T$.
- **Folding paper:** each fold doubles the thickness. The height scale is logarithmic: equal distances mean equal factors.
- **Percent and factor:** two changes in a row or the same change again and again, as bars.
- **Linear or exponential?:** tap what fits the table of values. Then differences and quotients appear.
- **When will it happen?:** solve $a \cdot b^t = z$ with the logarithm or by trying. You can drag the target line.
- **Fitting measurements** and **Practice** (three task series: start, basics, advanced).

## Limits of the model

- $b$ is fixed in all views. Real growth often changes its rate, for example when space or food run short. Bounded and logistic growth are shown in [Growth models compared](../growth-models/).
- For decay the exponential function holds only on average: with few nuclei the number fluctuates a lot.
- The thickness of a sheet (0.1 mm) and the comparison heights are rounded values. In reality paper can only be folded a few times.
- The data sets are invented example data.

## Try it

1. Start the water lilies with “Play”. When was the pond half full? [Water lilies](?scenario=seerosen)
2. Compare compound interest with linear growth. [5 % interest](?scenario=zinsen&a=1000&p=5&span=40&linear=1)
3. Do the nuclei decay evenly? [Iodine-131](?scenario=zerfall&a=1000&p=-8&span=40) With $p = -8$ you get $T_{1/2} \approx 8.31$ days, close to the real value of just over 8 days.
4. Even 1 % growth is exponential. [Slow growth](?scenario=frei&a=100&p=1&span=60&linear=1)
5. Switch on the logarithmic y-axis. [Logarithmic](?scenario=zinsen&a=1000&p=5&span=60&log=1)
6. Guess before you press play: how often must you fold for the stack to reach the Moon? [Folding paper](?scenario=falten&fn=0)
7. Set $+25\,\%$ and then $-20\,\%$. What do you notice? [Percent and factor](?scenario=faktor&p1=25&p2=-20)
8. **Fitting measurements:** set $a$ and $p$ so that the graph passes through the data points. [Bacteria](?scenario=daten&ds=bakterien&a=100&p=10) · [Tea](?scenario=daten&ds=tee&a=100&p=10) · [Medicine](?scenario=daten&ds=medikament&a=100&p=10)
9. **Practice:** [Start](?scenario=ueben&q=1) · [Basics](?scenario=ueben&nv=1&q=1) · [Advanced](?scenario=ueben&nv=2&q=1)

More on solving $b^t = c$: [Logarithm](../logarithms/). On base $e$: [The natural exponential function](../natural-exponential-function/).

## Exercises

### Exercise 1: The water lily puzzle

The water lilies double their area every day. After 10 days the pond is completely covered. After how many days was it half covered?

[Solve it in the simulation](?scenario=seerosen&_hide=1)

<details>
<summary>Show solution</summary>

After **9 days** – on the last day the area doubles from half to full. Many people guess 5 days at first; that is exactly what makes exponential growth so hard to imagine. [Show in the simulation](?scenario=seerosen)

</details>

### Exercise 2: Compound interest

$1000\,€$ is invested at $5\,\%$ interest, with the interest added every year. How much is in the account after 10 years? When has it doubled?

[Solve it in the simulation](?scenario=zinsen&a=1000&p=5&span=40&_hide=1)

<details>
<summary>Show solution</summary>

$f(10) = 1000 \cdot 1.05^{10} \approx 1628.89\,€$. Doubling time: $T_d = \frac{\ln 2}{\ln 1.05} \approx 14.2$ years. Without compound interest it would only be $1500\,€$ after 10 years. [Show in the simulation](?scenario=zinsen&a=1000&p=5&span=40&linear=1)

</details>

### Exercise 3: Half-life

Iodine-131 has a half-life of about 8 days. What fraction is still there after 24 days? What is the daily decrease in percent?

[Solve it in the simulation](?scenario=zerfall&a=1000&p=-8&span=40&_hide=1)

<details>
<summary>Show solution</summary>

24 days are 3 half-lives: $\left(\frac{1}{2}\right)^3 = \frac{1}{8} = 12.5\,\%$. Daily factor: $b = 0.5^{1/8} \approx 0.917$, so a decrease of about $8.3\,\%$ per day.

</details>

### Exercise 4: Rule of thumb

For small percentages there is a rule of thumb: doubling time $\approx \frac{70}{p}$. Check it for $p = 2$, $p = 5$ and $p = 10$.

[Solve it in the simulation](?scenario=zinsen&a=1000&p=2&span=40&_hide=1)

<details>
<summary>Show solution</summary>

Exact: $\frac{\ln 2}{\ln 1.02} \approx 35.0$, $\frac{\ln 2}{\ln 1.05} \approx 14.2$, $\frac{\ln 2}{\ln 1.1} \approx 7.3$. The rule of thumb gives $35$, $14$ and $7$ – very good for small $p$.

</details>

### Exercise 5: Medicine in the blood

After taking a medicine there are $400\,\text{mg}$ of the active substance in the blood, after $10$ hours still $79\,\text{mg}$. Find an exponential function that fits. What percentage is broken down per hour, and what is the half-life? [See the measurements](?scenario=daten&ds=medikament&a=100&p=10)

[Measurements without the answer](?scenario=daten&ds=medikament&a=100&p=10&_hide=1)

<details>
<summary>Show solution</summary>

$b = \left(\frac{79}{400}\right)^{\frac{1}{10}} \approx 0.850$, so $f(t) = 400 \cdot 0.85^t$. About $15\,\%$ is broken down per hour. Half-life: $T_{1/2} = \frac{\lg 0.5}{\lg 0.85} \approx 4.27$ hours. [Show in the simulation](?scenario=daten&ds=medikament&a=400&p=-15)

</details>

### Exercise 6: Linear or exponential?

For the cooling tea, measurements were taken every 5 minutes: $70$, $57.5$, $46.2$, $38.3$ (degrees above room temperature). Use differences and ratios to check which model fits better.

[Measurements without the answer](?scenario=daten&ds=tee&a=100&p=10&_hide=1)

<details>
<summary>Show solution</summary>

Differences: $-12.5$, $-11.3$, $-7.9$ – not equal. Ratios: $0.82$, $0.80$, $0.83$ – roughly equal. Exponential decrease fits better, about $18\,\%$ per 5 minutes. [See the measurements](?scenario=daten&ds=tee&a=70&p=-4)

</details>

### Exercise 7: Paper as high as a house

A sheet is 0.1 mm thick. How often do you have to fold it (in thought) until the stack is at least 10 m high?

[Guess first](?scenario=falten&fn=10&_hide=1)

<details>
<summary>Show solution</summary>

We need $n$ with $0.1\,\text{mm} \cdot 2^n \ge 10\,000\,\text{mm}$, so $2^n \ge 100\,000$. With $2^{16} = 65\,536$ and $2^{17} = 131\,072$ it takes **17 folds** (about 13 m).

</details>

### Exercise 8: Up and then down

A price rises by 20 % and then falls by 20 %. Is it the same again?

[Check in the simulation](?scenario=faktor&p1=20&p2=-20&_hide=1)

<details>
<summary>Show solution</summary>

No. $1.2 \cdot 0.8 = 0.96$: it is **4 % lower**. The second change refers to the higher price.

</details>

### Exercise 9: When is it 1000?

A quantity of 500 grows by 6 % a year. When does it reach 1000?

[Solve in the simulation](?scenario=zeit&a=500&p=6&z=1000&span=20&_hide=1)

<details>
<summary>Show solution</summary>

$500 \cdot 1.06^t = 1000 \Rightarrow 1.06^t = 2 \Rightarrow t = \frac{\lg 2}{\lg 1.06} \approx 11.90$. After **12 whole years** 1000 is reached.

</details>

### Exercise 10: Slow and still exponential

A small town grows by 1 % a year. Linear, exponential or neither?

[Look at the table](?scenario=art&sn=14&_hide=1)

<details>
<summary>Show solution</summary>

**Exponential:** the quotients of successive values are always $1.01$; the differences (10, 10.1, 10.2 …) are not equal. “Exponential” does not mean “fast”.

</details>

## Ideas for the classroom

- **Use:** About grade 10 (exponential functions, exponential growth, logarithm).
- **Decay:** Each of the 400 nuclei decays at a random time; on average the number follows the exponential function. This shows that decay is a random process.
- **Logarithmic axis:** Exponential functions appear as straight lines – a good preparation for the logarithm.
- **Modelling:** the data sets are invented example data with small fluctuations. Well suited for comparing fitting by eye with the calculation from two points.
- **Practice:** the tasks are numbered. The same series and number mean the same task. “Start”: function value, percentage change, doubling time or half-life. “Basics” and “advanced” have seven kinds each (e.g. factor, matching graphs, function from two points, finding the mistake).
- **Common pitfalls:**
  - Exponential growth is extrapolated like linear growth (water lily puzzle).
  - “After two half-lives everything has decayed.” In fact a quarter is still left.
  - Percentage and growth factor are mixed up: for an $8\,\%$ decrease, $b = 0.92$, not $0.08$ or $1.08$. The “Growth factor” readout shows both side by side.
- **Bars:** in the example “Free” bars and values stand side by side. Have students compare the factor from bar to bar with the fixed amount added in linear growth.
- **Guess before revealing:** with paper folding and “When will it happen?”, let students guess first, then press play. Links with hidden results work well as assignments.
- **Further misconceptions:** “10 % a year is 100 % after 10 years” (it is about 159 %), “the pond is half full after half the time”, “+10 % and −10 % cancel out”, “exponential always means fast”.
