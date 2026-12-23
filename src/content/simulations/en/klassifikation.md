---
description: "Training and testing: splitting data into training and test sets, confusion matrix, accuracy, recall and precision, bias from gaps in the data, learning curves. With tasks."
---

## What is it about?

A computer can learn to sort things into **classes**: apple or pear, spam or real mail, part fine or defective. For this it gets **examples** with the right answer. From these examples a **model** is built that predicts the class of new cases. This simulation shows that how good the model is depends above all on the **data** and on **how you test it**. All data are **invented**.

| Term | Meaning |
|---|---|
| **feature** | a number that can be measured, e.g. the weight |
| **label** | the right answer for an example |
| **training data** | examples the model learns from |
| **test data** | other examples used to check the result |
| **confusion matrix** | table of what really is against what the model says |
| **bias** | a systematic error, e.g. from gaps in the data |
| **overfitting** | the model knows the training data very well but new data badly |

The model **never** sees the object itself, only numbers. It does not “understand” what an apple is. The card “What the model sees” shows exactly these numbers.

## Training and test

Two features give a point in a diagram. The simulation uses two simple methods:

- **Centroids:** for each class the average of both features is calculated. A new point gets the class of the nearer centroid. The distance is measured in shares of the axis lengths. The boundary between the classes is a straight line.
- **Memoriser:** it remembers every training card. If it knows the values, it answers correctly. Otherwise it always says the same class.

```
def classify(x, y):
    if dist(x, y, mean_apple) <= dist(x, y, mean_pear):
        return "apple"
    return "pear"
```

Procedure: first **split**, then **train** only on the training data, then **check** on the test data. [70 % training](?mode=teilen&ds=obst&ant=70&s=2&lern=mittel&st=4&w=0)

**Misconception: “good in training means good in use”.** The memoriser classifies all 28 training examples correctly but only 6 of 12 new ones. Its 100 % mean nothing. [See the memoriser](?mode=teilen&ds=obst&ant=70&s=2&lern=merken&st=4&w=0)

With very little training the result depends strongly on which cards happened to be drawn. [Only 20 % for learning](?mode=teilen&ds=obst&ant=20&s=2&lern=mittel&st=4&w=0), then “Split again”.

## Kinds of errors

A model that only distinguishes “positive” (the case searched for) and “negative” can answer in four ways.

| | model says positive | model says negative |
|---|---|---|
| **really positive** | true positive (TP) | false negative (FN) |
| **really negative** | false positive (FP) | true negative (TN) |

Three measures follow:

$$\text{accuracy} = \frac{TP + TN}{\text{all}} \qquad \text{recall} = \frac{TP}{TP + FN} \qquad \text{precision} = \frac{TP}{TP + FP}$$

If a denominator is 0, the measure is **not defined**. Many models first give a number (suspicion points, smoke level); from a **threshold** the case counts as positive. Lowering it finds more real cases but raises more false alarms. Which error is worse depends on the application:

- **Spam filter:** a real message in the spam folder is usually worse than an advertisement in the inbox. [Spam filter](?mode=fehler&fall=spam&t=50&kn=1&kp=8)
- **Smoke detector:** a missed fire is far worse than a false alarm while cooking. [Smoke detector](?mode=fehler&fall=rauch&t=40&kn=20&kp=1)

The two sliders “harm per error” are an **assumption** that has to be justified. With them the simulation counts the total harm and shows the range of thresholds with the smallest value.

## Accuracy misleads

Of 100 parts 5 are defective. A “model” that **always says “fine”** is right 95 times: accuracy 95 %, recall 0 %. **99 % or 95 % accuracy are therefore not automatically good.** For rare classes look at recall and precision. [Always fine](?mode=selten&d=5&reg=immer&pt=45) or [testing device](?mode=selten&d=5&reg=pruef&pt=40)

## Bias

A model can only learn what is in the data. If a group is missing, it is often classified wrongly although the numbers look “neutral”. **Computers are not neutral if their data are not.**

- Only green apples in training: red apples are taken for pears. [Red apples missing](?mode=bias&bs=obst&erg=0&w=0), then “Add data”.
- Only large dogs in training: small dogs are taken for cats. Here adding helps only partly, because large and small dogs are far apart and a single centroid describes both badly. [Small dogs missing](?mode=bias&bs=tiere&erg=0&w=0)
- Screws only by day, nuts only by night: the model learns the **brightness** instead of the shape (a spurious feature). [Day and night](?mode=bias&bs=licht&erg=0&w=0)

Bias can be found by comparing **per group**: a single overall number may hide it, and test data help only if the missing group is in them. In society this also concerns decisions about people, for instance for job applications, loans or face recognition. There gaps and old injustice in the data can disadvantage groups. Such a system therefore needs the questions: who is missing from the data, who checks the errors, and who can object?

## Amount of data

The **learning curve** shows the error on new test examples against the number of training examples, averaged over several runs. It falls quickly at first and hardly at all later: the classes overlap and some error remains. [Learning curve](?mode=menge&mth=mittel&rs=0&pas=passend&r=20&mn=7)

**More data are not always better.** Wrong labels that the “most similar example” method simply copies do not disappear with more data. [Wrong labels](?mode=menge&mth=nachbar&rs=30&pas=passend&r=20&mn=7) And one-sided data (only small fruit) stay one-sided, however many there are. [One-sided data](?mode=menge&mth=mittel&rs=0&pas=einseitig&r=20&mn=7)

The centroid method, by contrast, averages random label errors out well. How sensitive a method is also belongs to its evaluation.

## Tasks

**1.** 60 examples, 75 % training. How many test examples are there?

<details><summary>Show solution</summary>

$60 \cdot 75 : 100 = 45$ training examples, so $60 - 45 = 15$ test examples.

</details>

**2.** A test gives TP 18, FP 3, FN 2, TN 27. Calculate accuracy, recall and precision.

<details><summary>Show solution</summary>

Accuracy $45 : 50 = 90\,\%$. Recall $18 : 20 = 90\,\%$. Precision $18 : 21 \approx 85.7\,\%$.

</details>

**3.** Of 200 parts 8 are defective. What accuracy and recall does “always fine” have?

<details><summary>Show solution</summary>

$192 : 200 = 96\,\%$ accuracy, recall $0 : 8 = 0\,\%$. Precision is not defined because nothing is reported as “defective”.

</details>

**4.** Load the smoke detector and set the threshold to 70. How many fires stay unnoticed? [Smoke detector at 70](?mode=fehler&fall=rauch&t=70&kn=20&kp=1&_hide=1)

<details><summary>Show solution</summary>

7 of 15 fires stay unnoticed (false negative); in return there is no false alarm. For a smoke detector this is too high.

</details>

**5.** A model has 100 % on the training data and 51 % on the test data with two equally frequent classes. What does this mean?

<details><summary>Show solution</summary>

It has memorised the training examples. On new cases it is hardly better than guessing.

</details>

**6.** A club wants to learn to recognise birds from 500 photos, all taken in summer. What problem do you expect in winter and what do you suggest?

<details><summary>Show solution</summary>

The data are one-sided: leaves, light and plumage look different in winter. Add winter photos, retrain and check the results separately by season.

</details>

## Ideas for lessons

- **Without a computer:** the class sorts cards with the weight and height of fruit. Some cards are set aside face down and used only at the end for testing.
- **Discussing costs:** groups set their own harm numbers for a spam filter, a smoke detector and a medical screening test and justify them.
- **Finding gaps:** groups invent data sets with a gap and let others find out which group is missing.
- **For teachers:** typical misconceptions are “the AI understands things”, “computers are neutral”, “99 % accuracy is always good”, “more data are always better” and “good in training means good in use”. Each one can be refuted visibly in one view. The data sets are invented and deliberately small; real systems use many features and other methods.
