---
title: Epilogue and Boss Fight
description: Where AI might be going (nobody knows), what probably stays valuable, a way to build something in an afternoon, and a boss fight where you write your own AI charter.
---

You made it to the last chapter, which means you now know more about autocomplete than anyone should have to admit. Back in Chapter 0 I asked you to get a chatbot to explain itself in three sentences. The boss fight runs that in reverse: you explain the chatbot, to a ten-year-old, in three sentences.

This chapter has no checkpoint. It has an honest look at the future, a build-something afternoon, the boss fight, and bonus material. The refrain is "save point," because I have been playing too many games.

## Where AI is going (and why nobody knows)

I do not know where AI is going. Neither do you, and neither do the people building it. I mean that as a description of the evidence. I checked what the careful sources say.

The 2026 International AI Safety Report, chaired by Yoshua Bengio and written with guidance from over 100 independent experts, calls the trajectory through 2030 uncertain. Progress could slow or plateau (data or energy running short), continue at the recent pace, or speed up sharply if AI starts accelerating AI research. It also calls today's systems "jagged": they can excel at some difficult tasks while failing at simpler ones.

:::figure ch10-three-paths | A hand-drawn chart. Three curves leave a point labeled today in 2026 and fan out toward 2030: one flattens out and is labeled slows or plateaus, one rises steadily and is labeled keeps improving at about the recent pace, and one shoots upward and is labeled speeds up sharply. A large question mark sits in the fan.
The three paths the 2026 International AI Safety Report describes through 2030. The report does not say which is likelier. This chart sketches the idea; it is not data.
:::

Researchers disagree even about how to ask. In a survey of 2,778 authors from top AI venues, respondents gave a 50% chance that unaided machines would beat humans at every possible task by 2047. Asked when all human occupations could be fully automated, they said 50% by 2116. Same people, nearly seventy years apart, depending on the wording. Save point.

Serious people sit on each side. The fast camp points to recent gains in math, software, and science. The slow camp, best represented by Arvind Narayanan and Sayash Kapoor, argues AI is "normal technology" like electricity: inventions arrive quickly, but adoption crawls through regulation and the slow work of redesigning organizations, so effects play out over decades. Both can be partly right. On whether machines will match people at everything ([[artificial general intelligence]]), the confidence-to-evidence ratio is at its worst.

My rule: when somebody hands you a confident date, ask what they would have predicted three years ago.

## Careers: what changes, what probably does not

Here is the data, with its warning label on. A Stanford Digital Economy Lab study (revised August 2026) found employment for workers aged 22 to 25 in the most AI-exposed occupations was about 19% below where it would be had it kept pace with less-exposed jobs, mostly through less hiring rather than more layoffs. The authors say plainly that these are descriptive patterns, not causal estimates, that the gap shrinks when education is accounted for, and that experienced workers show no comparable gap. The Safety Report adds that early evidence shows no effect on overall employment, while economists disagree about the long run: some expect new jobs to offset losses, others expect widespread [[automation]] to cut jobs and wages.

I will not tell you that is nothing, or doom.

What probably stays valuable? This list is my judgment, not a research finding, so argue with it:

- **Asking good questions.** The model answers bad questions with equal confidence.
- **Verifying.** Chapter 7 in one word.
- **Communicating.** Getting an idea into another person's head.
- **Taste.** Knowing which of ten competent drafts is the good one.
- **Knowing a domain.** The Stanford authors note that experienced workers' employment grows in jobs relying on [[tacit knowledge]], the kind you pick up by doing and cannot easily write down.

For numbers, the U.S. Bureau of Labor Statistics Occupational Outlook Handbook lets you filter occupations by median pay, entry-level education, and projected growth. Projections, not promises.

## Build something: no-code ML in an afternoon

Understanding sticks when you build the thing. These three tools let you train a small model with little or no code. They are examples as of November 2026, listed alphabetically, not ranked, not endorsements.

- **Machine Learning for Kids** is run by one person, Dale Lane, in the United Kingdom, for schools and clubs under adult supervision. You train models on text, numbers, images, or sounds and use them in Scratch. Teachers create accounts, and a no-login "Try it now" mode deletes its data after four hours.
- **Orange** is [[open source|open-source]] data analysis software from the University of Ljubljana. You download it, then wire widgets together on a canvas to load data, plot it, and train a model. It includes widgets designed for teaching.
- **Teachable Machine** trains image, sound, and pose recognizers in your browser. Its public code calls it an experiment, not an official Google product.

:::headsup Free tiers, age rules, and cameras
Prices, free tiers, age requirements, and data practices change, and I could not verify every detail for every tool. Read the current terms and privacy notice, ask a teacher or parent if you are under a tool's age requirement, and never train a model on other people's faces or voices without permission. Use your school's version of a tool if it has one.
:::

:::tryit Break your own classifier
Train a [[classifier]] on two objects (a mug and a stapler) held in front of a plain wall. Then test it with a messy desk behind them. When it starts failing, ask what it actually learned.
:::

:::figure ch10-snow-shortcut | A diagram in three parts. On the left, a training photo of a wolf with snow around it and a training photo of a husky on grass. In the middle, a box labeled what it learned reads snow in the picture equals wolf, not wolf-ness. On the right, a new photo of a husky standing in snow, with the verdict wolf, marked wrong.
A shortcut classifier. Nobody asked the model to look for snow. Snow was just the easiest pattern that separated the training photos.
:::

That shortcut is a [[spurious correlation]], and it is the most useful bug to know about. It also anchors a myth below.

## Boss Fight: Your Personal AI Charter

Three phases, no timer, no health bar. Phase 1: explain how a chatbot works to a ten-year-old in about three sentences. Phase 2: write your own charter (what you will use AI for, what you will not, what you will always check, how you will disclose it). Phase 3: plan how you will verify any AI claim before it goes into schoolwork.

The lab then builds a one-page charter to print, save as a PDF, or copy as text. If a teacher asked for it, hand that page in. The site never sends it anywhere, and the name you type is forgotten. The minimums are short and stated in the lab. Your school's rules still win ([Chapter 9](/playing-fair/) covers finding them).

:::lab 10.1 | Capstone: Boss Fight | 300
Goal: Write all three parts to the stated minimums (a three-sentence chatbot explanation, a four-line AI charter, and a verification plan), then build your printable charter page.
Noscript: With JavaScript on, this lab gives you three writing boxes (a chatbot explanation, a four-line AI charter, and a plan for checking AI claims), then builds a printable page with your name on it. Without JavaScript, you can still do it on paper: write the same three parts by hand.
Explain: You just did what the whole site has been training you to do: say what AI is, decide what you will do with it, and commit to a way of checking it.

The ten-year-old test is not a gimmick. If a step in your explanation needs a word the ten-year-old would not know, that step is still a bit fuzzy for you too. That is where to reread a chapter, not where to add a bigger word.

Your charter is a plan, not a contract. It is allowed to change after your first bad week of homework, and it should. Revisit it when your school's rules change, when you get a new tool, or when you catch yourself breaking it. Breaking your own rule once is data. Breaking it constantly means the rule or the situation was wrong.

The limits: a charter cannot override your school's or teacher's rules, and a verification plan is not verification. Only doing the checking does that.
:::

## Bonus: Common myths, ranked by how often I hear them

"Ranked" is generous. This is a vibes-based list from my own experience, not a survey.

1. **"It just copies and pastes from the internet."** It does not keep a library of pages to paste from; it adjusts numbers during training ([Chapter 3](/how-chatbots-work/)). But "never copies" is also false: researchers extracted hundreds of verbatim sequences, some containing names, phone numbers, and email addresses, from GPT-2's [[training data]]. GPT-2 is an older model, so this shows what is possible, not what current chatbots do.
2. **"The AI detector said it is AI, so it is."** OpenAI's own text classifier caught about 26% of AI-written text in its tests and wrongly flagged human text 9% of the time. OpenAI withdrew it on July 20, 2023, citing low accuracy. A 2023 study found several detectors consistently misclassified writing by non-native English speakers as AI-written. See [Chapter 9](/playing-fair/).
3. **"If it sounds sure, it checked."** A [[hallucination]] sounds exactly as sure as a fact. The Safety Report's "jagged" is the polite version.
4. **"AI is objective because it is just math."** Math applied to skewed data gives skewed answers with decimal places. See [Chapter 8](/fairness-and-privacy/).
5. **"The husky and wolf snow story is a real-world disaster."** It was a deliberate demo. Researchers trained a classifier on 20 hand-picked images where every wolf had snow and no husky did, on purpose, to see whether people could spot the shortcut. Before seeing explanations, 10 of 27 subjects trusted it; after, 3 of 27. The subjects were graduate students, and the authors call the sample small.
6. **"Using AI is always cheating" (or "never cheating").** It depends on the assignment and your teacher's rules, which is the point of Chapter 9.

## Bonus: Tidbits

- The term "artificial intelligence" appears in the title of a proposal dated August 31, 1955, by John McCarthy, Marvin Minsky, Nathaniel Rochester, and Claude Shannon, for a summer workshop at Dartmouth. The plan: ten people, two months. Save point.
- The 1966 chatbot ELIZA worked by templates. Weizenbaum's paper gives the idea: a sentence like "I am BLAH" becomes "How long have you been BLAH," whatever BLAH means. He wrote that it kept up an "illusion of understanding" with very little machinery. Save point.
- In 2008, Carnegie Mellon researchers reported that reCAPTCHA, the "type the squiggly word" check, was transcribing words that scanning software could not read, at about the equivalent of 160 books a day. Save point.

## Bonus: Keep learning

Examples as of November 2026, not ranked. Costs and prerequisites can change.

- **Elements of AI** (University of Helsinki and MinnaLearn): free online courses. The introductory course needs no complicated math or programming.
- **CS50's Introduction to Artificial Intelligence with Python** (Harvard): free to take, and expects CS50x or about a year of Python.
- **Machine Learning Crash Course** (Google): lessons and exercises from linear regression to neural networks and an introduction to large language models. I did not see a price on the page.
- **3Blue1Brown's neural networks lessons**: Grant Sanderson's visual explanations.
- **The International AI Safety Report 2026**: written for adults, but its executive summary is readable.
- **AI4K12**: home of the Five Big Ideas in AI that teachers use to organize this topic.

## Acknowledgements

Thank you to the researchers and writers listed on the [Sources](/sources/) page, to the education groups that publish standards and resources for free, to the people behind the IBM Plex typefaces, and to anyone who reports a mistake.

An honest note on how this site was made: an AI model (Claude, made by Anthropic) drafted the text, code, labs, and illustrations, and did the web research, working under the editors' direction. Time-sensitive claims carry "as of" dates and sources. The editors have not yet recorded a human review of the facts, and the Sources page says so in its own words. Check anything that matters.

:::joke
A special thank-you to everyone who pressed Ctrl+F looking for something hidden: you are exactly who this clickable thank-you was hidden for.
:::

## Recap

- Nobody knows where AI is going; the major reports and surveys show real disagreement, so be suspicious of confident forecasts.
- Early data show a gap for young workers in AI-exposed jobs, but the authors say it is not causal, and no overall employment effect has shown up yet.
- Asking good questions, verifying, communicating, taste, and domain knowledge are my bets for what stays valuable, and they are judgments, not findings.
- You can train a small model in an afternoon with beginner-friendly tools, and breaking it teaches you about spurious correlations.
- A personal AI charter is a plan you revise, and your school's rules still come first.
- AI does not copy-paste from the internet, but detectors are unreliable, and fluent does not mean true.
