---
title: How Machines Learn
description: Features and labels, training and testing, loss, gradient descent, overfitting, and how a neural network's dials get adjusted, without scary math.
---

My neighbor has a dog named Biscuit. (Biscuit is made up. He is also a very good boy, which is not a statistical claim.) Biscuit is a big, heavy dog with enormous, perfectly pointy ears. I tried, for science, to build a little program that tells cats from dogs using nothing but two numbers: how pointy the ears are and how much the animal weighs. The program has now called Biscuit a cat every single time. It is very sure about this. It is not malicious. It just has not met a dog like him.

That is the whole chapter in one cartoon. "Machine learning" sounds like a machine sitting down with a textbook. What actually happens is stranger and simpler: a program has some adjustable numbers, it gets scored on how wrong it is, and it keeps nudging the numbers so the score improves. Nobody explains to it what a cat is. By the end of this chapter you will be able to say how that nudging works, why it can go wrong, and why Biscuit is a good test case.

:::aside+ In a hurry?
The one idea to keep: a model gets scored on how wrong it is, then adjusts its numbers to be less wrong. The danger is learning the quirks of its practice examples instead of the real pattern. The three labs let you feel each piece.
:::

## Data is the whole game

Start with the ingredients. A machine learning system learns from **examples**, and each example is described in two parts. The **[[feature|features]]** are the measurable details you hand the model, such as ear pointiness and weight. The **[[label]]** is the correct answer you are hoping it will learn to predict, such as "cat" or "dog." Google's machine learning course draws the same line: features are the inputs, the label is the thing being predicted. A weather model might use temperature and humidity as features and rainfall as the label.

So the whole setup is a big pile of examples, each one a few numbers plus a right answer. That pile is called [[training data]], and it decides almost everything the model will ever be good or bad at. The numbers do not care what you meant. They only know what you showed them.

This is where "garbage in, garbage out" comes from. If the labels are wrong, the model learns wrong answers. If your photos of dogs were all taken outdoors and your photos of cats indoors, the model may learn "grass means dog" instead of anything about dogs. If the examples are not like the real world the model will face, it will be confidently wrong when it meets reality. That is what happened with Biscuit: my training pile had no pointy-eared heavy dogs.

I checked how professionals talk about this. Google's course defines data quality in a very down-to-earth way: a high-quality dataset helps your model reach its goal. It points out that human-labeled data contains mistakes, so you should estimate how often your labelers get things wrong, and that you should hunt for missing values, duplicates, and bad labels. Nothing glamorous, and that is the point.

You will hear that "quality beats quantity." That is a decent rule of thumb and not a law. More data usually helps, and tiny datasets have their own problems. The honest version is: a huge pile of bad data can lose to a small pile of good data, but a small pile of good data cannot learn what it was never shown. Another trap is the label itself. Sometimes you cannot measure what you want, so you use a stand-in, like predicting "good student" from grades. Google's course calls this a proxy label. A proxy can be close and still quietly wrong.

:::headsup A label is someone's decision, not a fact of nature
"Spam" and "not spam" sound objective until you meet a newsletter you signed up for and forgot. Every label came from a person or a rule, and the model inherits their mistakes and their blind spots. Chapter 8 comes back to this when we talk about fairness.
:::

## Training vs. inference

Machine learning has two phases that are easy to blur together. **Training** is the learning phase: the model sees labeled examples, compares its answers with the right ones, and adjusts itself to reduce the error. **[[inference]]** is the using phase: you hand a trained model something new and it produces an answer. A translation app turning your sentence into another language is inference. The learning happened earlier, on someone else's computers, and you are only using the result. The numbers do not care which phase they are in. They just get used.

Now the part that trips people up. How do you know the model learned something real? Here is an analogy. Suppose you study for an exam using a practice exam, and you memorize every answer. On the practice exam you score 100 percent. That tells you nothing about whether you can pass the real exam, which has different questions. To find out, you need to take a test you have not seen.

So machine learning splits the examples. Most go into the **training set**, which the model learns from. A smaller part is held back as the **[[test set]]**, which it never touches during learning. At the end, you grade the model on the test set. The test score is the honest one. Google's course states the rule plainly: the only fair test of a model is against new examples, not duplicates. If test examples sneak into training, or you keep tweaking the model based on test results, the score looks better than the model really is.

Here is where the analogy breaks. A student who memorizes a practice exam is making a (bad) choice. A model has no choice: it adjusts its numbers to do well on whatever it is scored on, and it has no idea that the score is supposed to stand for something deeper. Also, a good student sometimes learns the reasoning. A model learns whatever pattern makes the loss go down, and that may or may not be the reasoning you hoped for.

## Three ways to learn

Researchers sort machine learning into three big families, based on what kind of feedback the program gets.

### Supervised

The model is shown examples **with the answers attached**. Photos labeled cat or dog. Emails labeled spam or not spam. This is [[supervised learning]], and it is the one most of this chapter is about. It is called "supervised" because the labels act like a teacher looking over its shoulder. The Pet Classifier lab below is supervised learning in miniature, using a simple method called [[k-nearest neighbors]]: to label a new point, look at the closest labeled points and go with the majority.

:::lab 2.1 | Train a Pet Classifier
Goal: Place at least 3 cats and 3 dogs on the plot, watch the boundary appear, then add one deliberately mislabeled point and see how the map changes.
Noscript: With JavaScript on, you would place labeled cat and dog points on a plot of ear pointiness against weight, watch a nearest-neighbors boundary appear, test it on six made-up pets (including Biscuit), and then add a deliberately mislabeled point to see how the boundary warps.
Explain: The background pattern is the model's guess for every spot on the map: hatched means "cat," dotted means "dog." There is no rule in there about whiskers or barking. The boundary is just wherever the nearest labeled points flip from one majority to the other, which is also why Biscuit, with his pointy ears and heavy body, is a hard case: where he lands depends entirely on the dots you placed.

The mislabeled point shows the cost of bad labels. With k = 1, one wrong dot carves a little island of the wrong answer right where it sits, because the model trusts every point completely. With larger k, other neighbors outvote it, so the boundary barely moves. That is a real trade-off: bigger k makes the model less jumpy about single mistakes but also blurrier about real small patterns.

Where the toy stops being true: real cat and dog photos are described by thousands of numbers, not two, and real classifiers do not literally draw a map like this. The idea of "labeled examples define the boundary, and wrong examples bend it" carries over, though.
:::

### Unsupervised

Now take the labels away. You hand the program a pile of data and say "find structure." That is [[unsupervised learning]]. A music app might group songs that sound alike without anybody naming the groups. A store might cluster customers who buy similar things. The program finds clumps, but it cannot tell you what the clumps mean. A human has to look and decide that cluster 3 is "people who buy a lot of birthday candles." The numbers do not care what the clumps are called.

### Reinforcement

The third family is [[reinforcement learning]]: no labeled answers, no pile of examples, just trying things and getting a reward or a penalty. Think of training a dog with treats (the analogy breaks here, since a dog understands what a treat is for, and the algorithm only updates numbers). A famous case: according to DeepMind, AlphaGo first learned from thousands of expert human Go games, then improved by playing thousands of games against versions of itself and learning from its mistakes through reinforcement learning. It was not told which moves were good. It found out from winning and losing.

## Loss, gradient descent, and walking downhill in fog

Back to the nudging. To improve, the model needs a single number that says how wrong it is. That number is called the **[[loss]]**. If the model says "90 percent chance cat" and it was a dog, the loss is big. If it was right and confident, the loss is small. Lower is better, and zero would be perfect. Google's course describes loss as the gap between a prediction and the actual value, and the model uses it to decide how to update itself.

Here is the question: how do you change the model's numbers to make the loss smaller? You cannot just try everything, because even a tiny model has too many combinations. So you use a trick called **[[gradient descent]]**. Picture yourself standing on a hillside in thick fog. You cannot see the valley. You can only feel the ground under your feet. So you feel which way is downhill, take a small step that way, feel again, and repeat. Eventually the ground stops sloping and you stop. The height of the ground is the loss, and your position is the setting of the model's numbers.

:::figure ch02-fog-hill | A bowl-shaped curve labeled loss, how wrong, against one dial setting. A dashed circle surrounds a dot at the top left labeled start, showing the small area the walker can see. Five dots step down the left slope toward the bottom: start, step 1, step 2, step 3, and tiny steps near the bottom. A note reads: in the fog you cannot see the whole hill, only the slope under your feet.
Gradient descent in one picture. The model never sees the whole hill. It feels the slope where it stands, steps downhill, and repeats. Steps shrink as the ground flattens.
:::

Google's description is the same story with different scenery: start with near-zero numbers, measure the loss, estimate which direction reduces it, take a small step, and repeat until the loss stops dropping. The course compares it to a ball rolling down a hill.

What the analogy gets wrong: first, a real model has not one dial but a huge number of them, so the "hill" has more directions than a person can imagine, and the walker is stepping along all of them at once. Second, real landscapes are bumpy, so you can get stuck in a dip that is not the lowest point. Lab 2.3 shows a tiny version of that. Third, the step size matters: too big and you overshoot the valley, too small and you get there next year.

:::aside The one formula (optional)
If you want the recipe in symbols: new setting = old setting minus (step size times slope). That is it. Everything else in training is doing this very fast, for a very large number of dials at once. You can skip this and lose nothing.
:::

## Overfitting: when the model memorizes the test answers

I need to correct my own heading, which is a joke that is slightly wrong. A model that overfits does not memorize the test answers. It memorizes the *training* answers, including the noise and the flukes. (Memorizing the test answers is a different problem, called leakage, and it is cheating.) **[[overfitting]]** is when the model fits its training examples so closely that it does worse on new ones. It is the practice exam disaster from earlier.

The opposite problem is **[[underfitting]]**: the model is too simple to capture the real pattern, so it does badly even on the examples it studied. Drawing a straight line through data that clearly curves is the classic case.

Google's course describes the signature: training loss keeps falling, but loss on held-back data eventually starts rising. That gap is the red flag. In the next lab, "model complexity" is a slider. More complexity lets the curve bend more. Watch what happens to the two error numbers as you slide it.

:::lab 2.2 | The Overfit Lab
Goal: Find an underfit setting, an overfit setting, and the sweet spot where the test error is nearly as low as it gets.
Noscript: With JavaScript on, you would slide a control that makes a fitted curve more or less flexible across 24 made-up data points, watching training error and test error change, and then find the setting where the curve is neither too stiff nor too wiggly.
Explain: Training error always goes down. Test error does not. That gap is the whole lesson.

At the stiff end, the straight line misses the wave, so both numbers are bad: that is underfitting. At the flexible end, the curve snakes through every training point, so the training error is almost zero, but between those points it swings wildly, and the test error explodes. That is overfitting: it learned the noise. The sweet spot is in the middle, where the curve follows the wave without chasing the noise. The chart shows the classic U shape of test error.

Where the toy stops being true: this used 24 invented points and a polynomial curve, with one fixed split between training and test. With a different split the sweet spot would shift a little. Real models have far more ways to overfit, and the exact sweet spot is something people find by trying, not by reading a chart.
:::

:::tryit Catch a model being wrong
Open the search box in your phone's photo app and type "dog" (or "cat"). Scroll through the results and count the ones that are wrong. That is a trained model doing inference on photos it has never seen, and it is allowed to be wrong. No photo search? Skip this one.
:::

## Neural networks without the scary math

A **[[neural network]]** is a pile of very simple units wired together. Here is one unit, called a neuron (a name borrowed from biology, which I will complain about in a minute). It receives some numbers. Each incoming number gets multiplied by a **[[weight]]**, which says how much that input matters. The neuron adds up the results, and if the total is big enough, it passes a signal on. So: weighted votes plus a threshold. (Real networks use a smoother version of the threshold, and I am skipping that detail.) In a weather model, "temperature" might get a big vote and "day of the week" a tiny one. Google's course describes a neuron the same way: it scales each incoming value by a weight and adds a number called a bias.

One neuron on its own can only do something simple. The trick is to stack them in **[[layer|layers]]**. The first layer's neurons look at the raw inputs. The next layer's neurons look at the first layer's outputs. And so on, to a final answer. It is votes on votes: a second row of neurons voting on what the first row said. Layers between the input and the output are called hidden layers, because you never see them directly.

:::figure ch02-neuron | Two panels. Left, one neuron: two inputs labeled hours studied and hours slept connect to a circle labeled add up votes, with a big weight on the first input and a small weight on the second; the circle passes a signal out if the total passes a threshold. Right, layers as votes on votes: two input circles connect to a hidden layer of three circles, which connect to one output circle.
Left: a neuron adds up its weighted votes and fires if the total is big enough. Right: stack them in layers and each layer votes on the layer before it. Training changes the weights on the lines, not the wiring.
:::

Now the question from the last section: where does learning happen? Training adjusts the weights, and only the weights (plus those small per-neuron offsets). The wiring stays the same. Gradient descent looks at how the loss changes if you nudge each weight, and nudges them all downhill. Early in training the weights are basically random and the network is wrong. After thousands of nudges, they land on values that make it mostly right. Nobody chose those values by hand. I find this slightly unsettling and also kind of great.

What the analogy gets wrong: calling these "neurons" suggests a brain. Real neurons are enormously more complicated, and an artificial neuron is a very rough, very loose inspiration at best, not a model of one. Nobody should read "neural network" as "it thinks like you." It is arithmetic, stacked.

The lab below is a toy: a tiny network of two inputs, two hidden neurons, and a verdict, guessing whether an invented student feels ready for a quiz from hours studied and hours slept. It is a toy and not a study of real students. Move a dial, then let it train.

:::lab 2.3 | Neuron Dials
Goal: Move at least one weight dial yourself, then press Train and watch the loss fall below the goal line.
Noscript: With JavaScript on, you would drag six weight dials on a tiny network that guesses whether an invented student feels ready for a quiz, watch the verdict and the loss change as you move them, and then press Train to watch the weights adjust themselves while a loss line falls.
Explain: Moving a dial by hand changed the verdict and the loss immediately, which is the whole mechanism. Your hand is a slow, clumsy version of training. When you pressed Train, the program did what you were doing, but it measured the loss on all ten students at every step, nudged all the weights downhill at once, and repeated hundreds of times. The loss line is the walker in the fog.

Notice what you did not do: you never told it that "studying matters more than sleep" or what the rule is. The weights it settled on encode that pattern, because that is what lowered the loss on these ten students.

Where the toy stops being true: ten invented students is nothing, the real world is far messier than "hours studied and hours slept," and a network this small is not how real systems are built. Also, if you push the dials to far extremes, training can stall on a flat patch, which is a tiny taste of the way real training can get stuck.
:::

## Aside: why “deep” just means “many layers”

When people say **deep learning**, the "deep" is not about depth of thought. It refers to how many layers the network has. A network with one hidden layer is shallow. Stack many layers and it is deep. That is all. One IBM explainer puts the line at four or more layers, but I could not find an official cutoff, so treat any exact number as a convention, not a rule. Modern systems often have far more layers than that.

Why stack layers at all? Each layer can build on the one before. In an image network, early layers can respond to simple things like edges, and later ones combine them into shapes and then objects. I am describing this loosely, and researchers still study what individual layers actually do. The word "deep" is a statement about architecture, not about understanding. A deep network is not wiser than a shallow one by default. It just has more places to store what it learned, and more ways to overfit.

## Recap

- Machine learning learns from examples: features are the measurable inputs, and the label is the correct answer to predict.
- Data quality matters enormously: wrong labels, duplicates, and unrepresentative examples teach the model the wrong things.
- Training adjusts a model using labeled examples, and inference uses the trained model on new input.
- A test set is held back and used afterward, like taking the real exam instead of the practice one, and it gives the honest score.
- Supervised learning uses labeled answers, unsupervised learning finds groups with no labels, and reinforcement learning learns from rewards and penalties.
- Loss measures how wrong a model is, and gradient descent repeatedly nudges the model's numbers downhill to make it smaller.
- Overfitting means memorizing the training examples, noise included, and doing worse on new ones, while underfitting means being too simple to catch the pattern.
- A neuron adds up weighted votes, layers stack them as votes on votes, training adjusts the weights, and "deep" just means many layers.

## Checkpoint

:::checkpoint
Q: In a model that tells cats from dogs using ear pointiness and weight, what are the features and what is the label?
- Features: "cat" or "dog". Label: ear pointiness and weight
* Features: ear pointiness and weight. Label: "cat" or "dog"
- Features: the training set. Label: the test set
- Features: the loss. Label: the weights
Why: Features are the measurable details the model gets as input. The label is the correct answer it is trying to predict.

Q: Why do we hold back a test set that the model never trains on?
* To get an honest score on examples the model has never seen, like taking the real exam
- To make training run faster
- To give the model more examples to learn from
- Because the test set has the wrong labels on purpose
Why: A model can look great on examples it studied. Only unseen examples show whether it learned something that carries over.

Q: A model gets a nearly perfect score on its training examples but does badly on new ones. What is this called?
- Underfitting
- Inference
* Overfitting
- Gradient descent
Why: It memorized the quirks of its training set, noise included. Underfitting is the opposite: too simple to do well even on the training examples.

Q: When a neural network trains, what gets adjusted?
- The wiring diagram, which is redrawn from scratch each time
* The weights, which say how much each input counts
- The test set, to make it easier
- The labels, until the model likes them
Why: Training nudges the weights (and small per-neuron offsets) in whichever direction lowers the loss. The wiring and the labels stay put.

Q: What does the word "deep" mean in "deep learning"?
- The model understands things more profoundly than other models
- The model was trained for a very long time
* The neural network has many layers
- The model uses a very large test set
Why: "Deep" is about architecture: many layers stacked. It says nothing on its own about understanding or wisdom.
:::
