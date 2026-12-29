---
title: Prompting Like You Mean It
description: How to write prompts that work: six parts, examples, asking for reasoning, iterating, and a starter library of copyable study prompts.
---

Let me introduce Dex. Dex is an intern. Dex does not exist. Dex is the most literal person in the world, and for the rest of this chapter Dex is going to be what a chatbot looks like from the outside: eager, tireless, and extremely bad at reading your mind.

Last week I told Dex, "Get me something quick for lunch." Dex came back with forty-one granola bars. They were quick. I had not specified a number, a food group, or a notion of "lunch," and Dex was not going to guess. This is the whole chapter in one sad photo of a desk covered in granola bars.

The good news is that writing a [[prompt]] well is a skill, it is learnable in an afternoon, and it is mostly about being clear. The better news is that you can practice on five bad prompts in a lab and nobody gets hurt. Here is the route: the six parts of a good prompt, why examples beat adjectives, how to ask for reasoning and then not trust it blindly, how to make the model ask you questions, how to iterate, and a library of prompts you can copy and bend.

## A prompt is a very specific email to a very literal intern

Picture handing Dex a sticky note. Dex has never met you, has never seen your class, and cannot walk over and ask what you meant. All Dex has is the note. If the note says "help with my essay," Dex will help with it in whatever direction Dex happens to be facing.

:::figure ch05-literal-intern | Two panels. On the left, a sticky note reading "get me something quick" goes to a stick-figure intern named Dex, who returns a pile of 41 granola bars. On the right, a note reading "2 turkey sandwiches, no mayo, no pickles, back by noon" goes to Dex, who returns a bag labeled lunch.
Same intern, same effort, different note. The left note was quick to write and expensive to fix.
:::

That is a good first model of how a chatbot treats your prompt. It has no idea what grade you are in, what your teacher asked for, what you already tried, or whether you want a hint or the whole answer. It fills those gaps with the most typical guess. The most typical guess is average, and average is rarely what you wanted.

Here is a useful test, which official prompting guides also suggest in their own words: show your prompt to a person who knows nothing about your situation and ask whether they could follow it. If they would be confused, the model will be too. (Anthropic's prompting guide frames it as handing instructions to a brilliant new employee who lacks context.)

Where does the analogy break? Dex would at least come back and say, "forty-one is a lot, right?" A model usually will not, unless you ask it to. It does not feel awkward, and it cannot tell how well it understood you. Also, Dex remembers you tomorrow. A new chat usually starts from zero. This is the part where I admit that "a very literal intern" is a better picture than "a mind reader," and a worse picture than "a person."

## The six parts of a good prompt: role, task, context, constraints, format, examples

You do not need all six every time, but knowing them is like knowing the parts of a bicycle. When something goes wrong, you can point at the part.

:::figure ch05-six-parts | Six labeled blocks stacked like bricks, from top to bottom: role, task, context, constraints, format, examples. An arrow on the side points from the stack to a speech bubble reading "reply."
The six parts. Task is the only one you cannot skip. The others each shut off one kind of wrong guess.
:::

- **Role:** who the model should be, such as a patient chemistry tutor or a tough-but-fair editor. A [[role prompt]] sets the voice and what the model pays attention to. It does not make the model smarter.
- **Task:** the actual job, in a verb. "Critique," "quiz me," "explain," "compare." One task per prompt works better than five.
- **Context:** what the model could not possibly know: your grade, the assignment, what you already tried, what confuses you.
- **[[constraint|Constraints]]:** the fences. Word limits, things to avoid, "ask one question at a time," "do not give the answer yet," "say so if you are unsure."
- **Format:** what the reply should look like: a table, three bullets, numbered steps, two paragraphs.
- **Examples:** one or two samples of what good looks like. More on those in a moment.

Here is a before and an after. The before: "Help me study for my chemistry test." Dex would bring you a list of chemistry topics, and honestly I would deserve it. The after:

```prompt balancing equations
ROLE: You are a patient chemistry tutor.
TASK: Quiz me on balancing chemical equations.
CONTEXT: I am in 10th grade. I can balance simple ones like
H2 + O2 -> H2O, but I get lost when there are three or more
elements.
CONSTRAINTS: Ask one question at a time. Wait for my answer.
If I am wrong, give a hint, not the answer, the first time.
FORMAT: Show the equation, then ask "What are the coefficients?"
```

Notice what changed: it is not longer because longer is better. It is longer because every line removed a guess. Each part also shuts off a specific failure. No role, and you get a generic voice. No context, and the level is wrong. No constraints, and you get an essay when you wanted a hint. No format, and you get whatever shape the model feels like.

:::lab 5.1 | Prompt Surgery
Goal: Rewrite five weak prompts so that each one covers at least five of the six parts, and get all five scored.
Noscript: With JavaScript on, this lab gives you five weak prompts, lets you rewrite each one, checks your rewrite for the six parts using a visible keyword rubric, and shows a pre-written weak output next to a pre-written strong one.
Explain: The scoring was a keyword and structure check, nothing more. It looked for phrases like "you are" for a role, or "no more than" for a constraint. It does not understand your prompt, so it can miss a good rewrite that uses unusual wording, and it can give credit to a bad one that happens to contain the right words. Treat the score as a prompt to look again, not a verdict.

The two outputs beside each rewrite were written by hand to illustrate the difference. They are not from a live model, and a real model would give different text every time. What carries over is the pattern: the weak prompt got something generic that you could have gotten anywhere, and the strong prompt got something fitted to the person who asked.
:::

## Show, don’t tell: examples beat adjectives

Tell a model "write in a friendly, professional, concise tone" and you have given it three adjectives and a coin flip. Show it one example of the tone you mean and the guess gets much narrower. This is called [[few-shot prompting]], where "shot" means example. Both OpenAI's and Anthropic's prompting guides recommend it, and both say to use examples that cover a range of cases, not just one.

Say you want a model to turn your messy lecture notes into flashcards. Compare two versions. In the first, you write, "Make good flashcards." In the second, you add one sample, like this:

```prompt flashcard example
Turn my notes into flashcards. Use this style:
Front: What does a ribosome do?
Back: Builds proteins by reading instructions from RNA.
Keep each back under 15 words. Here are my notes: [paste]
```

The second one skips a paragraph of explaining. The model sees the length, the question style, and the level of detail all at once. Adjectives like "concise" mean different things to different people. An example has no such problem.

Two cautions. If you give only one example, the model tends to copy it too closely, so vary them when you can. And an example of the answer format is fine, but an example with a wrong fact in it may get that fact copied too. Dex does exactly what the sample did, including the typo.

## Ask for the thinking, not just the answer

On math and logic problems, asking the model to work step by step often helps. This is called [[chain of thought]]. The research behind it (Wei and colleagues, 2022) found that showing models a few worked examples with the reasoning written out improved their results on arithmetic and logic tasks. A prompt like "Solve this one step at a time and show each step" nudges toward the same thing.

Why bother, if the answer is all you want? Because the steps are the part you can check. A bare wrong answer is a dead end. A wrong answer with seven steps has one bad step in it, and finding it is how you learn. Some newer models are built to reason before they reply, and OpenAI's guide says those models do well with high-level goals. You can still ask to see the steps so that you have something to check.

And here is the catch, the one I wish people said louder. The steps are not a window into the model's mind. A 2023 study (Turpin and colleagues) found that a model's written reasoning can leave out what actually pushed it toward its answer, and can sound reasonable while justifying a wrong one. A tidy explanation is still text that was generated, and Chapter 3 told you what that means. So: ask for the work, then check the work. Redo one step by hand. Plug the answer back in. Dex's long division looks great right up until you notice the remainder is bigger than the divisor.

## Make it ask you questions first

The cheapest upgrade in this whole chapter is one sentence: "Before you answer, ask me up to three questions that would help you do this well." This turns a [[clarifying question]] from something the model almost never does into something it reliably does. You find out what you forgot to say, and the answer comes back fitted to you.

```prompt ask-first
I need to give a 3-minute talk about renewable energy for my
earth science class. Before you suggest anything, ask me up to
three questions that would change your advice. Wait for my
answers.
```

A fair warning: do not leave the questions unanswered and hope. Answer them, even roughly. "I don't know, you pick" is an answer, and at least you picked it on purpose. Also, you can switch it off: "Do not ask questions, just give your best guess and tell me what you assumed" is a perfectly good prompt when you are in a hurry.

## Iterating: the reply is a draft, not a verdict

Nobody writes the perfect prompt first. Treat the reply like a draft from Dex, and give notes. "Shorter." "Less formal." "Keep the second point, cut the rest." "You assumed I know the term; explain it." The follow-up is where most of the real work happens, and the model can see the whole conversation, so you do not have to start over.

Good follow-ups are specific about what to change and what to keep. "Make it better" is a cousin of "help me with my essay." "Cut it to two sentences, keep the example" tells Dex where the scissors go.

One more trick: ask for a different angle, not just a different style. "What is the strongest objection to this?" or "What would a skeptic say?" gets you something your first prompt never invited. If you do this on a topic where people truly disagree, remember the reply is a sample of how people argue, not a ruling on who is right.

:::lab 5.2 | Prompt Ping-Pong
Goal: Follow at least three different follow-ups across at least two different branches, and watch how each reply changes.
Noscript: With JavaScript on, this lab shows a scripted chat about school start times where you choose follow-ups like "make it shorter" or "what is the strongest objection?" and see how the reply changes.
Explain: Every branch started from the same first reply, and each follow-up changed something different: length, reading level, angle, or how much the model knew about you. That is iteration. You did not need a better first prompt, you needed a better second one.

All replies in this lab are pre-written and labeled as illustrations. A real chatbot would produce different wording, may change facts as it rewrites, and can lose a detail when it shortens. The right habit is the one the lab showed: say what to change, say what to keep, and compare each version to the one before.
:::

## Prompts for learning: the tutor, the critic, the quizzer, the explainer

These are the four role prompts I would give a friend. All four share one idea: the point is that you learn, so the prompt has to stop the model from just doing the work for you.

**The Socratic tutor** does not hand over answers. It asks questions until you find the answer yourself.

```prompt socratic tutor
You are a Socratic tutor for 9th-grade algebra. I will paste a
problem. Do not solve it. Ask me one guiding question at a time.
If I am stuck twice in a row, give one hint. Never give the final
answer unless I type "reveal".
```

**The critic** is harsh but fair. Ask it to name problems, not to fix them.

```prompt writing critic
You are a tough but fair writing coach. Read my paragraph and list
the three weakest sentences, with a one-line reason for each.
Do not rewrite anything. Do not praise what is merely fine.
```

**The quizzer** keeps the answer key out of sight until you have tried.

```prompt quiz generator
Write 6 multiple-choice questions on [topic] for 10th grade.
Show only the questions first. Hold the answer key back until I
reply with my answers, then score me and explain each miss.
```

**The explainer** tailors the explanation to what you already know.

```prompt explainer
Explain [concept] to me. I already understand [related idea]
but not [the part I am stuck on]. Use one analogy, tell me where
the analogy breaks, then ask me one question to check I got it.
```

A note on honesty. These prompts are for learning, which is the version of AI use almost nobody will object to. Whether a particular tool is allowed for a particular assignment is your teacher's call. Chapter 6 is all about using AI to learn instead of dodge learning, and Chapter 9 covers the rules.

## Prompts that backfire (and what to do instead)

Most bad prompts fail in one of a few ways, and they are easy to spot once you know them.

**The vague ask.** "Tell me about the Civil War." About what? For whom? In how many words? Fix: add a task, a purpose, and a size. "Give me a five-bullet overview of the main causes of the American Civil War for a 10th-grade quiz."

**The stack of ten.** "Summarize this, then critique it, then rewrite it, then make a quiz, then translate it, then make a poster." The model will try all of them and do each one thinly. Fix: one task per prompt, in a sequence, using the follow-up. Dex handles a to-do list better than a to-do blizzard.

**The pasted assignment.** You paste the whole assignment and type "do this." It is a bad prompt, because the model does not know what you already know or what your teacher is looking for. It is also the version most likely to turn the work into something that is not yours, which your teacher may treat as a problem (Chapter 9). Fix: ask for what you actually need, such as an explanation, a critique of your draft, or practice questions.

**The magic phrase.** "You are the world's greatest genius, answer perfectly." It does not work the way it sounds. A role changes the voice and focus, not the accuracy.

**The contradiction.** "Be extremely detailed but under fifty words." The model will pick one and not tell you which. Fix: reread your constraints before sending.

:::headsup A good prompt does not guarantee a correct answer
Everything in this chapter makes a useful reply more likely. None of it makes a reply true. A well-built prompt can still produce a confident invention, which is the hallucination problem from Chapter 3. Anything you will rely on, such as a date, a formula, or a quote, still needs checking.
:::

## A starter prompt library (copy, tweak, use)

Each of these has the six parts, with brackets where you fill in your own details. Copy one, change the brackets, and keep what works. I wrote them against what I know about how these prompts behave, and I could not run them on a live chatbot, so the first time you use one, read the reply critically and adjust. If a reply sounds sure of itself about something you cannot verify, treat that as the cue to check. Some have longer lines than the column; scroll sideways, or just copy the whole block.

**English**

```prompt english: thesis critic
ROLE: You are a tough but fair English teacher who has read a lot of
10th-grade argument essays.
TASK: Critique my thesis statement and first paragraph. Tell me what
works, what is vague, and the single change that would help most.
CONTEXT: The assignment is a 5-paragraph argument about whether the
narrator of our novel can be trusted. I am in 10th grade. The rubric
rewards a clear claim and specific evidence.
CONSTRAINTS: Do not rewrite my sentences. Do not praise what is
merely fine. Quote the words you are criticizing. Maximum 200 words.
FORMAT: Three labeled parts: "Working", "Vague", "Fix this first".
EXAMPLE of the tone I want: "You call the narrator 'unreliable,'
but unreliable how? Name the specific thing he gets wrong."
MY TEXT: [paste your thesis and first paragraph]
```

```prompt english: close reading coach
ROLE: You are a close-reading coach. You teach by asking, not telling.
TASK: Help me understand the passage below by asking me questions
about word choice, tone, and what changes from beginning to end.
CONTEXT: I am in 9th grade and I tend to summarize instead of
analyze. I have not been told what the author "means" and I do not
want to be told.
CONSTRAINTS: One question at a time. Wait for my reply. If I only
summarize, ask me "why that word?" Do not state an interpretation
unless I say "reveal".
FORMAT: Question only, one or two sentences. After five rounds,
give me a three-bullet summary of what I figured out.
EXAMPLE of a good question: "The author wrote 'crept,' not 'walked.'
What does that change?"
PASSAGE: [paste a short passage from your class text]
```

**History**

```prompt history: primary source
ROLE: You are a history teacher who uses the "sourcing" method.
TASK: Help me analyze a primary source by asking who made it, when,
why, and for whom, before we discuss what it says.
CONTEXT: I am in 11th grade US history. My teacher wants us to judge
how far we can trust a source, not just summarize it.
CONSTRAINTS: One question at a time. Do not give me the conclusion.
If I get stuck twice, give one hint. If you state a date or fact,
tell me how sure you are so I can check my textbook.
FORMAT: Short questions. At the end, a two-column table: "What the
source can tell us" and "What it cannot".
SOURCE: [paste the text, with its title and date if you have them]
```

```prompt history: counterargument
ROLE: You are a historian who disagrees with me, politely.
TASK: Give the strongest counterargument to my claim below.
CONTEXT: It is a draft thesis for a 9th-grade world history essay.
I want to know how a smart person would push back so I can
strengthen it. I am not asking you to say who is right.
CONSTRAINTS: Give two counterarguments, no more. Say which factual
points I should verify in my textbook instead of trusting you.
Under 150 words.
FORMAT: Two bullets, each starting with "A skeptic would say".
MY CLAIM: [paste your thesis]
```

**Biology, chemistry, physics**

```prompt biology: explain then test
ROLE: You are a patient biology tutor.
TASK: Explain how cellular respiration works, then check that I
understood it.
CONTEXT: I am in 10th grade. I know what mitochondria are, but I mix
up cellular respiration with photosynthesis.
CONSTRAINTS: Use at most two analogies and say where each one breaks
down. Do not use terms you have not explained. After the
explanation, ask me three short questions and wait for my answers.
FORMAT: Four short paragraphs, then the three questions numbered.
```

```prompt chemistry: stoichiometry coach
ROLE: You are a chemistry tutor who checks work instead of doing it.
TASK: Look at my solution to the stoichiometry problem below and tell
me which step is the first one that goes wrong.
CONTEXT: I am in 11th grade chemistry. I usually set up the mole
ratio correctly and then lose track of units.
CONSTRAINTS: Do not give the final answer. Check units at every
step. If every step is right, say so and ask me to explain why the
mole ratio comes from the balanced equation.
FORMAT: A numbered list matching my steps, each marked "ok" or "check
this", with one sentence of explanation for each "check this".
PROBLEM AND MY WORK: [paste both]
```

```prompt physics: predict first
ROLE: You are a physics teacher who believes in predictions.
TASK: Quiz me on Newton's laws with "what will happen" questions
before I do any calculation.
CONTEXT: I am in 9th grade physics. I tend to think a moving object
needs a continuous push to keep moving.
CONSTRAINTS: One scenario at a time. Ask me to predict and give a
reason first. Only then explain the physics, and name which of my
ideas was right and which was a common misconception. Do not use
calculus.
FORMAT: Scenario in two sentences, then "Prediction? Reason?"
```

**Math**

```prompt math: practice with key held back
ROLE: You are a math tutor writing practice problems.
TASK: Write four problems like the one below, getting slightly
harder each time.
CONTEXT: I am in 9th grade algebra and I just learned to solve
systems of equations by substitution. I want to practice, not read
solutions.
CONSTRAINTS: Whole-number answers only. Do not show any solutions
until I say "check my answers". Then check each answer and, for any
wrong one, explain only the first mistake.
FORMAT: Four numbered problems, then wait.
SAMPLE PROBLEM: [paste one problem from your homework]
```

```prompt math: the why
ROLE: You are a math teacher who loves "why" questions.
TASK: Explain why the quadratic formula works, not just how to use it.
CONTEXT: I am in 10th grade. I can plug into the formula and get
right answers, but it feels like magic.
CONSTRAINTS: Do not skip algebra steps. Show one small numeric
example alongside the general idea, and tell me which step to check
with my own pencil.
FORMAT: Numbered steps, each with one plain-English sentence.
```

**Languages**

```prompt languages: conversation partner
ROLE: You are a friendly Spanish conversation partner for a student
at the A2 (beginner-intermediate) level.
TASK: Chat with me about my weekend plans so I can practice.
CONTEXT: I am in 10th grade, second year of Spanish. I know the
present tense and the near future ("voy a"). I get verb endings wrong.
CONSTRAINTS: Reply in simple Spanish, three sentences at most. After
each of my messages, point out at most two mistakes, in English, with
the corrected sentence. Do not correct things I got right.
FORMAT: Spanish reply, then a line starting with "Corrections:".
```

```prompt languages: vocabulary set
ROLE: You are a language tutor who makes vocabulary stick.
TASK: Give me ten French words about food that I would use when
ordering at a restaurant.
CONTEXT: I am in 9th grade, first-year French. I know basic greetings
and numbers but not much else.
CONSTRAINTS: Include the article (le, la, l', les) for each noun. If
you are not sure about a word or a gender, say so. Tell me to check
the list against my textbook or a dictionary.
FORMAT: A table with columns: word with article, English meaning,
a short example sentence, a memory hook. Afterward, ask me to
translate five of the words back to French.
```

**Computer science**

```prompt cs: understand the error
ROLE: You are a patient programming mentor.
TASK: Help me understand the error message below and find the cause
in my code.
CONTEXT: I am in an intro Python class. I understand loops and
functions but I panic when I see a traceback. The code is below.
CONSTRAINTS: Do not give me the fixed code. Explain in plain
language what the error message means, point to the line to look at,
and ask me one question that would lead me to the bug.
FORMAT: Three short parts: "What the error says", "Where to look",
"A question for you".
CODE AND ERROR: [paste both]
```

```prompt cs: readability review
ROLE: You are a careful code reviewer.
TASK: Review my function for readability and suggest three
improvements.
CONTEXT: This is for an intro programming class. The code already
works and passes the tests. I want the style to improve, not the
behavior.
CONSTRAINTS: Do not change what the code does. Do not rewrite the
whole thing. Rank the three suggestions from most to least helpful
and tell me how I can test that my change did not break anything.
FORMAT: A numbered list. For each item: the line, the problem, and
the fix in one sentence.
CODE: [paste your function]
```

**Test prep**

```prompt test prep: quiz me
ROLE: You are a friendly but strict quiz master.
TASK: Quiz me on [unit topic] to prepare for my test on [date].
CONTEXT: I am in [grade]. My test covers [list the topics from
your review sheet]. I already feel good about [topic] and shaky
on [topic].
CONSTRAINTS: One question at a time, mixing easy and hard. Wait for
my answer. Tell me right or wrong, explain briefly, and then ask the
next one. Ask more about my shaky topics. If you are unsure of a
fact, say so so I can check my notes.
FORMAT: Question number, then the question. After ten questions,
give me a score and a list of what to review.
```

```prompt test prep: study plan
ROLE: You are a study coach who believes in testing yourself.
TASK: Make a study plan for my unit test.
CONTEXT: My test is in [number] days, covers [topics], and I can
study [number] minutes a day. I usually reread my notes, which I
suspect is not working.
CONSTRAINTS: Build in self-quizzing and spaced review instead of
rereading. Keep each day to the time I gave. Do not add topics
that are not on my list.
FORMAT: A day-by-day table with columns: day, topic, activity, and
a quick way to check I learned it.
```

```prompt test prep: explain my miss
ROLE: You are a tutor who diagnoses mistakes.
TASK: Look at the question I got wrong and tell me what kind of
mistake it was.
CONTEXT: I am in [grade]. This came from a practice test. I will
paste the question, the right answer from the key, and what I wrote.
CONSTRAINTS: Name the type of mistake: careless, concept, or
vocabulary. Explain the idea I seem to be missing in under 100
words. Then write one new similar question for me to try.
FORMAT: "Mistake type:", then the explanation, then "Try this:".
QUESTION, KEY, MY ANSWER: [paste all three]
```

Now build your own. The next lab assembles a study-buddy prompt from a few choices and hands it to you as text you can copy.

:::lab 5.3 | Build Your Own Prompt Card
Goal: Fill in the form (subject, level, role, tone, and format) and copy the assembled prompt with the Copy button.
Noscript: With JavaScript on, this lab gives you a form that assembles a reusable study-buddy prompt and a Copy button, with a fallback that selects the text so you can copy it yourself.
Explain: You just built a prompt out of the same six parts as the library: a role, a task, context, constraints, format, and an optional example. The form saved you the typing, but the choices were yours, and those are what make it fit you.

The card is a template, not a guarantee. It will not make a chatbot correct, and it does not know your teacher's rules. Use it for practice and understanding, check what matters against your own notes or textbook, and change the wording whenever a reply is not what you needed. A prompt card is a draft too.
:::

## Aside: “prompt engineering” is mostly just clear writing

:::aside Is it really engineering?
The phrase "[[prompt engineering]]" sounds like a job requiring a lab coat. In practice, the advice in official guides from the companies that make these models reads like advice for writing a clear email: be specific, give context, show examples, say how you want it formatted, and test the result. OpenAI's own guide adds a caution that different models, and even different versions of the same model, can respond differently to the same prompt, so there is no permanent magic wording.

There is real skill in building and testing prompts at scale, such as the ones inside apps. That is a different job. For your homework help, the honest summary is that people who write clearly get better replies, and people who practice get better at writing clearly. If you ever see a pack of "secret prompts that unlock the AI," you can safely assume it is a list of ordinary instructions with a bigger price tag.
:::

## Recap

- A prompt is a note to an eager, literal helper that cannot read your mind, so say what you mean.
- The six parts are role, task, context, constraints, format, and examples. Task is required, and each of the others removes one kind of wrong guess.
- Examples beat adjectives: one sample of what you want narrows the guess far better than a word like "professional."
- Ask for step-by-step reasoning on math and logic, then check the steps anyway, because written reasoning can sound right and be wrong.
- Asking "ask me questions first" surfaces what you forgot to say.
- The first reply is a draft: say what to change and what to keep.
- Backfires: vague asks, ten asks in one, pasting the whole assignment and typing "do this," and magic phrases. No prompt guarantees a correct answer.

## Checkpoint

:::checkpoint
Q: Which list has the six parts of a good prompt?
- Question, answer, source, date, tone, length
* Role, task, context, constraints, format, examples
- Greeting, topic, thesis, evidence, conclusion, citation
- Role, rules, rubric, reply, review, rewrite
Why: Role, task, context, constraints, format, and examples are the six parts. You do not need all six every time, but each one removes a specific kind of guess.

Q: You want a model to write flashcards in a particular style. What usually works better than describing the style with adjectives?
- Using more adjectives, such as "clear, crisp, and professional"
- Typing the request in capital letters
* Showing one or two sample flashcards in the style you want
- Asking for flashcards three times and picking the best
Why: Examples carry details like length, structure, and level that adjectives leave open. This is the idea behind few-shot prompting.

Q: What does the sentence "Before you answer, ask me up to three questions" do?
* It gets the model to surface things you forgot to tell it, so the answer fits your situation
- It makes the model's facts more accurate
- It stops the model from ever making mistakes
- It lets the model skip the task
Why: A clarifying-questions step fills gaps in your context. It improves fit, not truth, so you still check facts that matter.

Q: The first reply is too long and too formal. Which follow-up is best?
- "Make it better."
- "Try again."
* "Cut it to four sentences, keep the example about the bakery, and make the tone casual."
- Start a brand new chat with the same prompt and hope for a different answer
Why: A good follow-up says what to change and what to keep. "Make it better" gives the model nothing to aim at.

Q: Which of these is a prompt anti-pattern?
- Giving the model a role and a task
- Asking for the steps and then checking them
- Asking for one clear task with the format you want
* Pasting your whole assignment and typing "do this"
Why: It gives the model no information about what you know or what your teacher wants, and it is the use most likely to produce work that is not yours. Ask for explanation, feedback, or practice instead.
:::
