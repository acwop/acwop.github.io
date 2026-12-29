---
title: What Even Is AI?
description: Plain-English definitions of AI, machine learning, deep learning, and generative AI, the difference between rules and learned patterns, a short history, and the AI you already use.
---

My microwave has a sticker that says "AI-powered." I noticed it while moving house, right above the popcorn button, and I stared at it for an unreasonable amount of time. Is the microwave thinking? Judging my reheating choices? Was it trained on a million bags of popcorn?

I did not know. So this is the "what are we even talking about" chapter, because the word "AI" gets used for about nine different things at once, and arguments get much less confusing once you sort them.

## AI, ML, Deep Learning, Gen AI: the nesting dolls

Start with the biggest doll. **[[artificial intelligence|Artificial intelligence]]** is a broad label for computer systems that take an input and produce something like a prediction, a recommendation, a piece of content, or a decision. That is deliberately loose. The OECD (an international policy organization) revised its definition of an AI system in 2023, and as of November 2026 the [version on its site](https://oecd.ai/en/wonk/definition) describes a machine-based system that infers outputs from its inputs. Notice what is missing: it never says the system must learn, or be smart, or work like a brain. Pocket that.

Inside it sits **[[machine learning]]**: a program that is not told the answer but shown examples, and works out the pattern itself. A spam filter that learned from emails people marked as spam is machine learning. A filter where someone typed "delete anything containing 'you have won'" is not.

Inside that sits **[[deep learning]]**, machine learning done with a [[neural network]] that has many layers (Chapter 2 opens it up). And at the top is **[[generative AI]]**, the one in the news: it makes new text, images, audio, or code instead of only sorting or predicting. Most of the tools you have heard of are built with deep learning, so on the diagram it sits inside that doll. Chapter 3 is all about the text version.

:::figure ch01-nesting-dolls | Four nested boxes. The outermost is labeled artificial intelligence, inside it is machine learning, inside that is deep learning, and inside that sits a dashed box labeled generative AI. A note in the outer box but outside machine learning reads: hand-written rules live here, AI but no learning.
Four dolls, one inside the next. The empty strip on the left is the part people forget: plenty of AI has no learning in it at all.
:::

Here is what the analogy gets wrong. Real nesting dolls do not have an empty strip down one side, and this diagram does: AI that runs on hand-written rules is still AI, but it lives outside machine learning. Also, generative AI is defined by what comes out (new stuff), not by how it is built, so "smaller doll" is a convenient fib. And in everyday speech, people say "AI" when they mean the whole stack, or just the newest chatbot.

## Rules vs. learning

Here is the cleanest way I know to feel the difference. You have to build a spam filter, and you have two options.

**Option one: write the rules.** Think about what spam looks like. It says "FREE." It says "click here." It asks for your password. So you write rules: if the message has these words, throw it out. Easy to build, easy to explain, and you can say exactly why any message got flagged. My microwave works like this. The popcorn button runs a timer somebody picked. Pocket that.

**Option two: let it learn.** Collect thousands of real messages, each marked spam or not by people. A program counts which words tend to show up in which pile and builds a model from the counts. Nobody types "flag the word prize." The program works out for itself that "prize" is spam-ish and "assembly" is not.

:::figure ch01-rules-vs-learned | Two rows of boxes. The top row, labeled hand-written rules, goes from "a person writes the rules" to "program applies the rules" to "email in, verdict out". The bottom row, labeled learned patterns, goes from "many emails, each marked spam or not" to "learning finds the patterns" to "email in, verdict out".
The job is identical in both rows. The only thing that changed is who wrote the logic: a person, or the learning step.
:::

Each approach fails in its own style. Rules are brittle: spammers write "fr3e," and meanwhile your teacher's real email saying "Friday's first period is FREE" gets thrown out with the garbage. Learning handles messy cases better, but it is only as good as its examples, and "why did it flag that?" has an answer that is a pile of numbers, not a sentence. Chapter 8 returns to that when we talk about fairness.

Try both, with your own rules against a pile of fictional messages and then against a tiny learned filter.

:::lab 1.1 | Rules vs Learning
Goal: Write up to five keyword rules to catch spam in 20 messages, run your filter, then reveal a toy learned filter and compare them.
Noscript: With JavaScript on, you would type up to five keywords, run them against 20 made-up messages (including a real teacher email that says "FREE" and spam with no obvious trigger words), see your precision and your misses, and then compare against a tiny learned filter.
Explain: Your [[precision]] (of everything you flagged, how much was really spam) and your misses depend on your rules. They probably caught the obvious spam and also grabbed a few real messages, because a keyword has no idea what the message around it is about. The word "password" shows up in a scam and in a legitimate "your password was changed" notice, and a rule cannot tell the difference. The toy learned filter did better for two reasons. It added up evidence from every word instead of tripping on one, and it picked up words you may never have thought to write down.

It was not perfect, though, and that is the honest part. It missed the fake invoice, which looks a lot like a boring real one. Real filters train on millions of messages, keep relearning as spammers change tactics, and usually run alongside hand-written rules and blocklists, so the answer to "rules or learning?" in real life is mostly "both."

Where the toy stops being true: it learned from only 38 canned messages and counted words, nothing more. It never saw your 20 test messages while learning, which is the same trick Chapter 2 calls a test set.
:::

:::aside Rules still win sometimes
If you can write the rule down and it is always right, a rule beats learning. Nobody trains a model to add up a grocery bill, because "add the numbers" is a plain [[algorithm]] that works every time. Learning earns its keep when you cannot write the rules down, like "what does a cat look like."
:::

## A very short history (with fewer dates than your history teacher would use)

I picked seven dates, and the table at the end has the receipts. Everything between them is a lot of people working hard and being wrong in interesting ways.

In October 1950 Alan Turing published "Computing Machinery and Intelligence" in the journal *Mind*, which tried to swap the fuzzy question "can machines think?" for something testable. Then, in 1955, four researchers (John McCarthy, Marvin Minsky, Nathaniel Rochester, and Claude Shannon) proposed a summer project at Dartmouth College for 1956: about two months, ten people. The proposal's title uses the phrase "artificial intelligence," and Stanford's AI100 history credits McCarthy with first using the term. I read the proposal: it asks the Rockefeller Foundation for money and includes a budget. So the name is about seventy years old, and it was born in a funding request. Pocket that.

Next came cycles of big promises and big letdowns. Historians describe more than one "[[ai winter|AI winter]]," a stretch when money and patience ran low, and they disagree about the years. Stanford's AI100 report places one in the mid-1980s. I could not find an authoritative source for exact dates of every winter, so I am not giving you any.

Then two games. In May 1997 IBM's Deep Blue beat world chess champion Garry Kasparov 3.5 to 2.5, which IBM describes as the first time a computer system beat a reigning world champion in a match under standard tournament time controls. In March 2016 DeepMind's AlphaGo beat Go champion Lee Sedol, 4 games to 1. They look alike on a trophy shelf and differ underneath. As far as I can tell, Deep Blue was built around searching enormous numbers of possible moves quickly (IBM's page does not go into its internals; Stanford's AI100 history uses chess programs as its example of search). AlphaGo used deep neural networks that first learned from thousands of expert human games, then improved by playing copies of itself.

In June 2017 eight researchers posted "Attention Is All You Need," introducing the [[transformer]], the network design behind the "T" in GPT and, more broadly, modern chatbots (Chapter 3). And on November 30, 2022, OpenAI released ChatGPT as a free research preview, which is when AI went from a topic in the news to something your cousin used for homework.

| Year | What happened | Source |
|---|---|---|
| October 1950 | Turing publishes "Computing Machinery and Intelligence" in *Mind* | Oxford Academic, the journal's page |
| August 1955 | Proposal for a 1956 Dartmouth summer workshop uses the phrase "artificial intelligence" | Stanford-hosted copy of the proposal; AI100 |
| Mid-1980s | The slump called the "AI winter" (exact dates vary by historian) | Stanford AI100 report |
| May 1997 | Deep Blue beats Kasparov, 3.5 to 2.5 | IBM history page |
| March 2016 | AlphaGo beats Lee Sedol, 4 to 1 | DeepMind's AlphaGo page |
| June 2017 | "Attention Is All You Need" introduces the transformer | arXiv |
| November 30, 2022 | ChatGPT released as a research preview | OpenAI announcement |

## Narrow vs. general: what AI can and cannot do today

Almost every AI system is **[[narrow ai|narrow]]**. Deep Blue played chess and nothing else. The AI that recognizes your face cannot also plan a route. Each is a specialist with a sharp line around its specialty.

The dream (or nightmare, depending on who you ask) is **[[artificial general intelligence|general AI]]**: one system that can learn nearly anything a person can, as flexibly. As of November 2026 there is no agreed definition of that phrase. People quoted in a [March 2026 Decrypt piece](https://decrypt.co/360964/agi-ai-goal-everyone-talks-about-no-one-can-clearly-define) describe a spectrum of meanings, from "does lots of human jobs" to far more dramatic ideas, and one says there is no sharp line between general AI and what came just before. Without an agreed definition, "are we close?" has no agreed answer.

So where do chatbots fall? Reasonable people disagree. One side says a single chatbot can write code, summarize a legal document, translate a poem, and plan a birthday party, so calling it narrow no longer fits. The other says it is still uneven: brilliant at one task, baffled by a similar one, with no reliable way to know which, and wide vocabulary is not the same as general ability. I am not picking for you. Notice that the argument is mostly about the definition, which is why it never ends.

:::headsup "AI" in a headline does not tell you which kind
A headline about "AI that can do X" might mean one narrow system built for X, a general-purpose chatbot, or a plain old program with an AI sticker. Ask: what is the one thing it was built and tested to do?
:::

## AI you already use before breakfast

Walk through a morning. Your phone unlocks when it sees your face, which, according to Apple's own documentation, uses neural networks to turn your face into numbers it compares with ones it stored. Autocorrect fixes a typo. A video feed somehow already knows what you like. A maps app guesses how long school will take. A translation app helps you read a menu. A spam filter quietly bins a "you have won" email. Your bank may flag a charge that looked unlike your usual ones.

Those are not all the same kind of thing. Some are learned patterns, some are old-fashioned rules, and several are a mix that depends on brand and version. Google Research wrote in September 2016 that Google Translate had switched to neural machine translation for Chinese to English, replacing a phrase-based system. Stockfish, a well-known chess engine, announced in September 2020 that it had added a neural network to judge positions, so the chess engine of the 1990s and the one on your laptop are different species. IEEE Spectrum reported in September 2021 that one Roomba model got a front-facing camera and learned object recognition to dodge cables and socks. Earlier Roombas lacked that camera, so whether your vacuum is "AI" depends on which one you bought. Pocket that.

And the enemy that chases you around a video game maze? Almost always a few lines of script: if the player is close, chase. A character that has actually learned to play from experience, like the Go program above, is something else entirely. Both get called "game AI."

:::tryit Rule or learned?
Open your phone's keyboard, type "See you at," and look at the suggestions. Ask: could someone have written those as rules, or did the keyboard have to learn from lots of text? Then ask the same about your thermostat, calculator, or alarm clock. You do not need to be sure. The point is to get used to asking.
:::

:::lab 1.2 | AI or Not AI?
Goal: Sort 12 everyday things into "uses machine learning," "does not," or "it's complicated," then check your answers.
Noscript: With JavaScript on, you would sort 12 everyday things (a thermostat timer, autocorrect, a calculator, a recommendation feed, a chess engine, a robot vacuum, and more) into three bins, then see a one-line explanation for each and a score.
Explain: There was no trick question here, only honest ambiguity. A thermostat on a schedule and a calculator follow fixed recipes. Face unlock and translation are the clear learned cases. The "complicated" ones are where a single product name hides several designs: a robot vacuum can be sensor-driven or camera-and-model-driven depending on the model, and a maps app uses classic route search plus learned traffic prediction.

Notice that the lab accepted more than one answer for several items. That is on purpose, because "uses machine learning?" is a question about a specific design, not about a product category. Where the toy stops being true: real products change between versions, companies rarely publish their exact designs, and my one-line explanations are simplified summaries as of November 2026, not engineering specs.
:::

## Aside: why “AI” is partly a marketing word

Back to the microwave. I dug out the manual, which nobody has ever done, and the "AI" button is a set of preset cook times keyed to food types. No camera, no model, nothing that learned anything about my popcorn. A person picked the times. It is a [[rule-based system]] with a very good sticker.

I am not saying the manufacturer lied, because "AI" is loose enough that the sticker may be defensible. That is exactly the problem: the word is stretchy, it attracts attention, and it sells things. (The phrase itself was coined in a funding proposal, remember.)

It is not only a joke. In September 2024 the US Federal Trade Commission announced a sweep called Operation AI Comply, aimed at companies that overstated what their AI could do or sold AI tools that could be used to deceive people. The agency's chair said there is no AI exemption from the laws already on the books. I cannot judge whether any specific company deserved it, and I am not naming anyone. The point is that regulators now treat "AI-powered" as a claim that has to be true.

So here is a habit worth having. When something says "AI," ask what part comes from learned patterns and what part is a fixed rule. If the answer is "nothing," or the company cannot say, you have learned something useful about the sticker.

## Recap

- "AI" is a broad umbrella for systems that turn inputs into predictions, recommendations, content, or decisions, and it does not require learning.
- Machine learning is the part of AI where programs find patterns in examples, and deep learning is machine learning with many-layered neural networks.
- Generative AI is defined by what it makes (new text, images, audio, or code), and today's popular versions are mostly built with deep learning.
- Hand-written rules are clear but brittle, while learned patterns handle messy cases but depend on their examples and are hard to explain.
- Almost all AI today is narrow, and whether chatbots count as "general" depends on a definition experts do not agree on, as of November 2026.
- Many everyday products mix rules and learning, so "is it AI?" is often a question about one specific design, not a brand.
- When something is labeled "AI-powered," ask what is learned and what is a fixed rule.

## Checkpoint

:::checkpoint
Q: Which statement about how these terms fit together is correct?
- Deep learning is a bigger category than machine learning
* Machine learning is one way of building AI, and deep learning is one kind of machine learning
- Generative AI and machine learning are two names for the same thing
- AI only counts if the system learns from data
Why: Think nesting dolls: AI is the biggest, machine learning sits inside it, and deep learning sits inside that. Rule-based systems are AI too, which is why the definition does not require learning.

Q: Which of these is a hand-written rule, not something learned?
- A video feed ranking clips by what similar viewers kept watching
- A translation app trained on huge amounts of translated text
- Face unlock comparing your face with numbers it learned to extract
* A thermostat that turns the heat on at 6:30 because someone typed that time in
Why: A person chose 6:30. Nothing was learned from examples. The other three depend on patterns found in lots of data.

Q: Which of these statements about AI is a myth?
- "AI" is used to describe very different technologies
- A system can be called AI even if it never learns from data
* Today's AI is general, so one system can learn to do any task a person can
- Machine learning is only one way of building AI
Why: Nearly every AI system is built for a narrow range of tasks. Whether chatbots count as general is debated, but nobody has shown a single system that can learn anything a person can.

Q: A chess engine that beats every human cannot book a flight or recommend a song. What does that show?
* It is an example of narrow AI: very good at one task, and nothing else
- It is secretly a general AI hiding its skills
- Chess engines are not really AI
- It proves machine learning cannot work
Why: A system tuned to one task can be superhuman at it and useless at everything else. That sharp line around the skill is what "narrow" means.

Q: A company says its toaster is "AI-powered." What is the most useful first question?
- Which company is the biggest?
- Is the toaster conscious?
* What does it do that comes from learned patterns, and what is just a fixed rule?
- How many dates are in the history of AI?
Why: "AI" is a loose label that can describe learned systems or fixed rules. Asking what is learned and what is a rule cuts through the sticker.
:::
