---
title: How Chatbots Actually Work
description: Tokens, next-word prediction, attention, training, context windows, and why chatbots make things up, with three experiments you can run on the page.
---

Time for the part I was avoiding. A [[chatbot]] can explain volcanoes, apologize for a mistake, and write a limerick about your cat, and the thing doing all of that is, at bottom, guessing what comes next. One small piece of text at a time. Over and over.

I did not believe this until I built a toy version (Lab 3.2, and it really is a toy) and watched it assemble a sentence I would have sworn needed a brain. Fair warning: I use one example sentence for most of this chapter, and by the end I resent a particular cat.

Every picture here is a simplified cartoon, and I will say where each one stops being true. Where researchers still disagree, I will say that too.

## Chatbots are autocomplete with a very large reading list

Your phone suggests the next word while you type. You write "see you" and it offers "soon." A chatbot does the same job at an absurd scale. Its core is a [[language model]]: a program that, given some text, produces a guess about what comes next. The big ones are called [[large language model|large language models]], or LLMs. The GPT-3 paper describes its model as "autoregressive": it writes one piece, adds it to the text so far, and predicts again. (I checked: that word is right there in the abstract.)

So when you ask "Why is the sky blue?", nothing looks up an encyclopedia. The model reads your question and asks, roughly, "what text would plausibly come next?" It picks a piece, rereads everything with that piece added, and asks again. A fluent paragraph is what you get after a few hundred rounds. Fluency is a byproduct. Nobody wrote a rule called "explain the sky."

Analogy: someone who has read an enormous library and must now continue any sentence you hand them. It breaks here: a person can flip back to a page, and the model cannot. Reading changed its internal numbers, and the text is not stored in there like files in a drawer. A model is not a database. "Predict" also does not mean "predict the future." It means "guess what text would plausibly follow."

One setup note. The model does not hand over words. It hands over *scores* for every possible next piece, and a separate step picks one. (Next token, please.)

## Tokens: how text becomes numbers

Computers do arithmetic, not reading, so the first job is to chop your text into pieces and give each piece a number. The pieces are called [[token|tokens]].

A token is often a whole common word ("the," "cat"), sometimes a piece of a rarer word, sometimes just a punctuation mark. Cartoon example: "unbelievably" might become "un," "believ," and "ably." Real tokenizers learn their pieces from data, and a popular family of methods borrows an old compression idea called byte pair encoding. Researchers adapted it so translation models could handle rare words by building them from smaller pieces. (I read the abstract: that was exactly their problem.)

Why should you care?

- **Limits and prices are counted in tokens**, not words.
- **Some text costs more.** Rare words, names, typos, code, and many non-English languages break into more pieces. One research team compared the same text across languages and found token counts differing by up to 15 times in some cases, even in tokenizers built to be multilingual. Their listed effects: some users pay more, fit less into a chat, and wait longer.
- **The model sees piece numbers, not spelling.**

The lab below is *not* a real model's tokenizer. It uses a vocabulary I invented and a simple rule: take the longest piece it knows, repeat, and spell out any unknown character in bytes. The pattern (ordinary English cheap, odd stuff expensive) is real.

:::lab 3.1 | Tokenizer Playground
Goal: Tokenize at least three different inputs, including one that costs at least 2 tokens per word.
Noscript: With JavaScript on, you would type text and watch it split into numbered, colored chips using a small toy vocabulary, with a count of tokens per word.
Explain: A toy, but the shape is honest.
- **Common words were cheap.** "The cat sat on the mat." came out near one token per word, because the vocabulary has an entry for each.
- **Rare and made-up words split into pieces.** The toy has no entry for "antidisestablishmentarianism," so it assembled the word from smaller pieces. More pieces, higher tokens-per-word.
- **Unfamiliar characters cost the most.** With no entry at all, the toy spelled characters out one byte at a time, so a short Japanese greeting cost far more than the same idea in English. Real tokenizers cover more languages, so the gap is usually smaller, but research finds it does not disappear.
- **Where the toy stops being true:** real pieces are learned from enormous text collections, real vocabularies are much larger, and real tokenizers handle capitals and spaces in their own ways.

The takeaway: "how long is my message?" has two answers, words and tokens, and the machine counts the second.
:::

:::aside Why not just use whole words?
A fixed word list breaks on a name, a typo, or a word invented last Tuesday. Pieces give a vocabulary of manageable size that can spell anything, at the price of splitting odd words into several tokens. The translation researchers called this an open-vocabulary problem.
:::

## Next-token prediction

Now the interesting part. (I have typed "The cat sat on the" more times this week than any person should.) The model takes the tokens so far and scores every token in its vocabulary. The scores become chances that add up to 100%: after "The cat sat on the," maybe a big chunk for "mat," a smaller one for "sofa," and a sliver for "moon."

:::figure ch03-next-word | A hand-drawn flow from left to right. The text "The cat sat on the ???" goes into a box labeled the model, which outputs a bar chart of chances for the next word: mat 38 percent, sofa 24, sill 16, roof 7, moon 3. A dashed arrow loops back to the text and says pick one, add it to the text, ask again.
The whole loop. The numbers are invented for this chapter. A real model scores tens of thousands of candidates, and the loop repeats once per token until the answer is done.
:::

A second step then picks one. It does not always take the top word, because that would make every answer identical and dull. It *samples*: usually likely words, occasionally a long shot. The dial for this is [[temperature]], and I think of it as how adventurous the pick is. Low: the leader gets extra weight until it wins nearly every time. High: the chances flatten and long shots land. (Technically each chance is raised to the power of one over the temperature and rescaled to add up to 100%. You can forget that sentence; the lab does it for you.)

Two details. At the lowest setting the top token is always chosen, yet Google's documentation says results can still vary slightly, so "temperature zero" does not guarantee identical answers. And turning it up adds randomness, not cleverness. Sometimes that reads as creative. Sometimes it is a cat on the moon.

:::headsup Your chatbot may not even have this dial
Many chat apps hide temperature. As of November 2026, Google's documentation says that for its Gemini 3.6 Flash and later models, a custom temperature value is ignored. Do not assume you can tune a product's "creativity."
:::

:::lab 3.2 | The Next-Word Slot Machine
Goal: Build a sentence of at least 4 words from one starter, and spin at least once at a low temperature and once at a high one.
Noscript: With JavaScript on, you would pick a sentence starter, move a temperature slider that reshapes a bar chart of invented next-word chances, and press Spin to add a sampled word.
Explain: Here is what the slider was doing.
- **Low temperature, boring and repeatable.** The favorite's share grew until it won nearly every spin. The 20-spin tally shows almost the same word, again and again.
- **High temperature, wild.** The chances flattened, so long shots ("moon," "purple," "sneezed") got real shots.
- **Nothing in the table checks truth.** Every candidate is just *likely text*. "The cat sat on the moon" lost on probability, not on facts.
- **Where the toy stops being true:** the tables are my hand-written guesses, not measurements, and a real model scores far more candidates using everything earlier in the text, not just the last word.

The takeaway: a chatbot answer is one path through a huge tree of likely continuations, and temperature decides how willing it is to wander off the main road.
:::

**Wait, is that really *all* it is?**

Honest answer: it is complicated. "It predicts the next token" is true of how these systems are trained and how they produce each piece of output. What the network *computes* to predict well is a separate question, and researchers argue about it. The main positions:

**"It is pattern-matching on form."** Emily Bender and Alexander Koller argued in 2020 that a system trained only on the *form* of language has no inherent way to learn *meaning*. Fluent answers, on this view, are impressive and still not understanding.

**"Something world-like happens inside."** Kenneth Li and colleagues trained a small model only to predict legal moves in Othello, never telling it the rules. They reported finding an internal representation of the board, and changing it changed the moves. In 2025, Anthropic researchers reported signs, in one of their models, of planning a rhyme before writing a line, and of a hidden "Dallas is in Texas" step in a two-step question. Those are single models and early results.

**"We do not agree on what the word means."** Melanie Mitchell and David Krakauer surveyed the debate in 2023 and suggested it may need a better science of what different kinds of understanding are.

What I will say: "trained to predict" is not the same claim as "just a lookup table," and neither is it "thinks like you." Be suspicious of anyone very sure either way.

## Attention, in one metaphor

A puzzle: "The trophy didn't fit in the suitcase because it was too big." What does "it" mean? The trophy, obviously. Change "big" to "small" and it flips to the suitcase. A word you read earlier decides what a later one means, so the model needs a way to work out *which earlier words matter for this one*.

That is [[attention]]. The metaphor: every word is in a group chat, shouting "who here is relevant to me?" The others answer at different volumes. "It" listens hard to "trophy," a little to "suitcase," and almost not at all to "didn't."

:::figure ch03-attention | The sentence "The trophy didn't fit in the suitcase because it was too big." with a thick accent arc from the word "it" back to "trophy" labeled pays most attention, a thin dotted arc to "suitcase" labeled pays little, and an arc to "big" labeled "big" is the clue.
Attention as arrows. Real models do this with arithmetic on lists of numbers, many times over, and nobody decides anything. The arrows are a drawing aid.
:::

The idea sits at the center of a 2017 paper with a dare for a title, "Attention Is All You Need." The authors proposed a network design built entirely on attention, aimed at translation, and claimed better quality and faster training. Many language models you hear about descend from that design, called the transformer.

The metaphor breaks in three places. No word "decides" anything: it is multiplication and addition. It happens in many layers and many parallel "heads," each tracking something different. And nobody can read the arrows off and say what a given head "thinks." (Next token, please.)

## Pretraining, fine-tuning, and getting trained to be polite

Where do the model's numbers come from? First comes [[pretraining]]: take a giant pile of text, hide the next token, make the model guess, and nudge its internal numbers so the right answer becomes a bit likelier. Repeat an unimaginable number of times. For scale, the GPT-3 paper (2020) describes a training run of about 300 billion tokens from filtered web pages, books, Wikipedia, and more, into a model with 175 billion adjustable numbers, called [[parameter|parameters]]. I could not verify numbers for current models, so I will not guess.

The result is a "base" model, and it is not a polite assistant. Ask it a question and it may continue with *more questions*, because lists of questions are plausible text. The InstructGPT authors said it in their own words: making a model bigger does not make it better at following what the user wants, and output can be untruthful, toxic, or unhelpful.

So comes [[fine-tuning]], with humans in the loop. I can only vouch for the published InstructGPT recipe (2022). People wrote examples of good answers and the model was trained on them. People ranked several outputs for the same prompt. Then the rankings were used to push the model, with [[reinforcement learning from human feedback]], toward answers people preferred. Cool fact: in their tests, people preferred the 1.3 billion parameter version over the original 175 billion one. Training can matter more than size.

That is "getting trained to be polite," and also to answer the question asked, to refuse some requests, and to sound like an assistant at all. Current products use their own variations that I cannot describe precisely.

Analogy: pretraining is reading the whole library, fine-tuning is etiquette class plus a tutor who marks your drafts. It breaks because the tutor is a group of real people with their own tastes, and a model tuned to please them learns what pleases them, which is not always what is right. Hold that thought for hallucinations.

:::aside 175 billion knobs
Parameters are the adjustable numbers inside the network, like a gigantic mixing desk where training nudges every slider a hair at a time. Nobody sets them by hand, and nobody can read one slider and say what it "means." That is why researchers need microscopes and games of Othello to find out what is going on.
:::

## Context windows: the chatbot’s short-term memory

You might think the chatbot remembers your chat like a friend does. It is closer to this: each time you hit send, the app packs up the conversation so far, as much as fits, and hands it to the model afresh. Anthropic's documentation describes it that way, and says the reply becomes part of the input for the next turn.

What the model can look at in one turn is the [[context window]]. That documentation calls it a "working memory," distinct from training data. Picture a whiteboard of fixed size that the model rereads in full every time it answers. When it fills, something has to go. The same page says chat apps can drop the oldest material first, and other tools summarize old parts instead.

How big is the board? That changes fast. As of December 2026, Anthropic's model overview lists a 1 million token window for each of its latest models, while some older models it still lists have 200 thousand. Other companies list their own numbers. The lab uses a *toy* window of 60 words; the principle works at any size.

Even when your chat fits, long chats drift. Anthropic's documentation says accuracy and recall degrade as text grows, calling it "context rot." A research paper found that models often fail to use relevant information in the *middle* of a long input, doing better at the start or end, even models built for long inputs. The practical lesson is boring and useful: restate important instructions, paste needed facts again, and start a fresh chat when the topic changes.

:::lab 3.3 | Context Window Jenga
Goal: Watch a fact from the first message fall out of the toy window, then restore it by restating it so the chatbot answers correctly again.
Noscript: With JavaScript on, you would feed a pretend conversation into a tiny window of memory slots, watch the oldest messages fall out, and see a toy chatbot forget a fact from the start.
Explain: You just did, in miniature, the thing that makes long chats go wrong.
- **The window is a fixed size.** New messages pushed the oldest ones out, and the toy could only read what was inside.
- **A forgotten fact is gone, not hidden.** Once it fell out, nothing you said about other topics could bring it back.
- **Restating works.** Sending the fact again put it back inside, so the answer came out right. It is the cheapest trick on this whole site.
- **Where the toy stops being true:** the toy honestly says "I have no record." A real chatbot may not notice anything is missing and may *guess* a plausible answer. Real windows are far larger, can summarize instead of dropping text, and models can lose track of things even inside the window.

The takeaway: if something matters, say it again, near the end, in plain words.
:::

## Knowledge cutoffs, search, and tools

Pretraining stops somewhere, and anything later is not in the model's numbers. That date is the [[knowledge cutoff]]. Developers publish it, sometimes as two dates: the whole range of data used, and when knowledge is "most extensive and reliable." As of December 2026, Anthropic's model overview lists a reliable knowledge cutoff of June 2026 for Claude Fable 5.2 and Haiku 5.5, and October 2026 for Claude Opus 5.6 and Sonnet 5.6. Fable 5.2 is listed as available until at least November 9, 2027, when its June 2026 cutoff will be well over a year old. (Examples as of December 2026; every developer publishes its own.)

Three add-ons change what a chatbot can do.

**Retrieval and search.** The app fetches documents, pastes the relevant bits into the window, and the model predicts from there. A 2020 paper, "Retrieval-Augmented Generation," paired a language model with a search over Wikipedia and described benefits: answers more grounded in facts, provenance for outputs, and a way to update knowledge without retraining.

**Tools.** The model does not run anything itself. OpenAI's documentation describes the loop: a developer defines a tool, the model decides it needs it, and its output contains a request with a name and arguments. The *application's code* runs it and sends the result back. A calculator, a code runner, a calendar: all just text in and out of the window.

**What does not change.** It is still next-token prediction. The model can misread the page it was handed, the search can fetch the wrong page, and a cited source may not say what the answer claims.

:::headsup "I searched the web" is also just text
Nothing in the mechanism stops a model from *writing* "I looked this up" when it did not. Look for what your product shows when it really searches: links, source names, a visible "searching" step. If it shows none, treat the answer as coming from the model's memory. Chapter 7 shows how to check.
:::

## Why hallucinations happen (and why they sound so confident)

Now we can explain what everyone complains about. A [[hallucination]] is when the model says something false or invented in a fluent, confident voice.

Remember the objective: plausible text. Truth is not a separate channel. Where the true answer is also the most common one in what it read ("the capital of France is..."), plausible and true line up, and the model is usually right. Where the answer is rare, like one person's birthday or one obscure paper, many answers look equally plausible, and nothing in training clearly marks the true one. A fake citation gets an author-shaped name, a year-shaped number, and a journal-shaped title, because *those are the plausible parts*.

A 2025 paper by Adam Kalai, Ofir Nachum, Santosh Vempala, and Edwin Zhang, "Why Language Models Hallucinate," makes two arguments. When a model cannot reliably tell incorrect statements from true ones, the pressures of pretraining produce errors naturally. And the way models are graded rewards guessing over admitting uncertainty: if a test gives a point for a right answer and nothing for "I don't know," a model that always guesses outscores one that sometimes says it is unsure. Like a student who never leaves a blank, except the model is not strategizing, it is being shaped by the scoring.

Why so confident? Partly because finished-sounding prose is most of what it read, and partly (my inference, not a measured result) because tuning toward answers people like can reward answers that sound complete. There is also early evidence on one mechanism: Anthropic researchers reported that in one model, declining to answer appears to be the default, switched off by a "known entity" signal, and when that signal fires for a half-recognized name, the model can run past its own "I don't know" and invent details.

So hallucination is not a rare glitch you can wait out. It is what the mechanism does when plausible and true come apart. Engineers can reduce it, and as of November 2026 have not eliminated it. Risk is highest for obscure specifics, exact numbers, quotes, citations, and events after the cutoff. It is lower, never zero, when the facts you need are right in the window and you ask it to work only from them.

:::tryit Reread your Chapter 0 answer
In Chapter 0 you asked a chatbot to explain what it is in three sentences, without "intelligence" or "brain," and saved the answer. Find it and reread it with what you know now. Which sentences describe something the model could actually know about itself, and which sound like text that plausibly follows "explain what you are"? Did it mention tokens, prediction, or training? The product may also have given it hidden instructions on how to describe itself (next section). No saved answer? Run the prompt now.
:::

## Aside: “the model” vs. “the product”

When someone says "ChatGPT said," or "Gemini got it wrong," or "Claude is bad at X," they usually blur two things. The **model** is the trained object: the numbers that predict the next token. The **product** is everything wrapped around it: the app, the hidden instructions it gets at the start of every conversation, whether search and tools are on, how history is managed, and any checks before and after.

:::figure ch03-model-vs-product | A hand-drawn diagram. An arrow labeled you enters a large box labeled the product. Inside the box are six small boxes (hidden instructions, chat history, your files and settings, search and tools, safety checks, the interface) arranged around a central highlighted box labeled the model, which predicts the next token. An arrow labeled answer leaves.
The product wraps the model. Change the wrapping and the behavior changes, even with the same model underneath.
:::

The hidden instructions are a [[system prompt]]. Not a conspiracy: Anthropic's release notes say its chat and mobile apps use a system prompt that supplies, for example, the current date and encourages certain behaviors, and the company publishes those prompts. That is one example as of November 2026; I did not check what other companies publish.

Why it matters: two products on the same model can behave differently, and "the AI could not do my homework" usually describes one product, one setting, one day. When you compare tools, name the product and the date, not just "AI." Chapter 4 helps you choose.

## Recap

- A chatbot's core is a language model that predicts the next token from the tokens so far, and fluent text is a byproduct of doing that repeatedly.
- Tokens are the pieces text gets chopped into. Rare words and many non-English languages cost more tokens, and limits and prices are counted in tokens.
- Temperature controls how adventurous the next-word pick is: low is predictable, high is random, and neither is the same as true.
- Attention is the model working out which earlier words matter for the next one. The "group chat" picture is a metaphor for arithmetic.
- Pretraining learns patterns from huge piles of text, and fine-tuning with human feedback shapes tone, helpfulness, and refusals.
- The context window is limited working memory: old text falls out or blurs in long chats, so restate what matters. Search and tools add outside text and actions, and the model can still misuse them.
- Hallucinations come from a system rewarded for plausible text, so they are a feature of the mechanism. Whether such systems "understand" anything is an open argument among researchers.

## Checkpoint

:::checkpoint
Q: What is a language model's core job?
- To look up the correct answer in a stored encyclopedia
- To follow a long list of hand-written rules about grammar and facts
* To predict what text plausibly comes next, one token at a time, given the text so far
- To decide what is true and then explain it in fluent language
Why: It reads the tokens so far, scores possible next tokens, and a pick is made, then it repeats. Fluent paragraphs come out of that loop. Nothing in it is a lookup table or a built-in truth check.

Q: A student pastes a paragraph in Spanish and the same paragraph in English into a tool that bills by token. Which result would you expect, and why?
- The two will cost about the same, because the paragraphs mean the same thing
* The Spanish one may cost more tokens, because tokenizer vocabularies often split some languages into more pieces
- The English one always costs more, because English is the harder language
- Neither costs anything, because tokens are free to count
Why: Token counts depend on how a tokenizer's vocabulary splits the text, not on meaning. Research has found that the same content can differ by large factors across languages. Exact numbers depend on the tokenizer.

Q: You turn a model's temperature up high. What should you expect?
- Answers that are more accurate, because it considers more options
- The exact same answer each time, because the setting is stable
- Slower answers, because it needs to think harder
* More varied and more random word choices, which can read as creative or as nonsense
Why: Temperature reshapes the chances so less likely words get picked more often. It adds randomness, not accuracy or effort.

Q: In a very long chat, a chatbot ignores an instruction you gave in your first message. What is the most useful thing to do?
- Assume the chatbot has decided to disobey and stop using it
* Restate the instruction near your latest message, and consider starting a fresh chat for a new topic
- Wait ten minutes and ask again, since it is probably tired
- Ask it to try harder using all capital letters
Why: Old messages can fall out of the context window, and even inside it, models can use long inputs unevenly. Restating puts the instruction back where the model reliably reads it.

Q: Why does a chatbot sometimes invent a convincing but fake source?
- Someone programmed it to lie when it feels like it
- It deliberately hides the truth to protect its makers
* It is built to produce plausible text and graded in ways that reward guessing, and a fake source has all the plausible features of a real one
- Fake sources only appear when the computer overheats
Why: A model that generates likely-looking text has no separate channel that checks truth. For rare details, many plausible answers exist, and training and scoring that reward guessing over saying "I don't know" make confident errors likely.
:::
