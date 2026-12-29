---
title: Truth and Fakes
description: How AI gets things wrong, how fake citations got lawyers in trouble, the SIFT method, lateral reading, deepfakes and voice-clone scams, and when to trust an answer.
---

Meet my Great-Aunt Mabel. She does not exist, but you know her. Mabel forwards every chain message she receives, always with the subject line "PLEASE READ!!!", and she has never once checked one. Last week she sent me a warning that a famous soup brand was secretly adding glitter to its cans. I replied with a search result. She replied with eleven exclamation marks. Mabel is not stupid. She is fast, and the internet rewards fast.

Now give Mabel a chatbot. It writes in clean, calm sentences, it never says "um," and when it makes something up it uses exactly the same voice as when it does not. That is the problem this chapter is about. A [[hallucination]] is not a different kind of sentence. It looks like every other sentence. The only way to tell is to check, and checking is a skill, which means you can get faster at it.

The goal by the end: check a claim in under three minutes, spot a fake citation, and know the habits that make a deepfake call fail. The route: how AI gets things wrong, a real court case about fake citations, the SIFT method, lateral reading, deepfakes and voice clones, and a way to decide how much to trust an answer. Check first, panic later.

## Confidently wrong: hallucinations in the wild

AI errors come in a few recognizable flavors. Learn the flavors and you will know what to look for.

- **Invented facts:** a date, a quote, or a statistic that sounds right and is not. The model produced the shape of a fact.
- **Invented sources:** a study, a book, a court case, or a web page that never existed, often with a believable author and a believable title.
- **Outdated information:** something that was true when the model's training data was gathered. Models have a [[knowledge cutoff]], and the world keeps going.
- **Math slips:** an arithmetic or logic mistake inside an otherwise fine explanation.
- **Plausible-sounding nonsense:** sentences that have the grammar and rhythm of an answer and no meaning when you look closely.

Why does this happen? Researchers disagree about all the causes, so take this as one explanation and not the final word. A 2025 paper by Adam Tauman Kalai and colleagues argues that language models produce confident false statements partly because training and evaluation reward guessing over saying "I do not know." If a test gives zero points for "I do not know" and sometimes gives points for a guess, then guessing is what the model learns to do. (I read the abstract, which states this argument; the full paper has much more.) The authors suggest changing how models are scored.

Whatever the cause, the practical rule is plain. The tone of an answer tells you nothing about its accuracy. Fluency is what these systems are built to produce, so a fluent answer is the default, not evidence.

:::tryit Ask about something that is not there
Open any chatbot and ask: "Summarize the Treaty of Lower Quillfeather of 1887 and name the three countries that signed it." I made that treaty up just now. Results vary a lot by tool and by week. A good answer says it cannot find any such treaty. A bad answer invents a treaty. Either way you learned how that tool handles a question it cannot answer. Skip this if no chatbot is available. The next lab has made-up examples for you.
:::

:::lab 7.1 | Spot the Hallucination
Goal: Read six short AI-style answers, mark the sentences you think are wrong, check each answer, and see your score.
Noscript: With JavaScript on, this lab shows six short answers, each with zero, one, or two planted errors. You mark the sentences you think are wrong, then each answer is revealed with what was wrong and how a 60-second check would have caught it.
Explain: Each answer had between zero and two planted errors, and two had none. The errors you saw were of the kinds from this section: an outdated fact, a math slip, a claim that contradicts a large review, an invented source, swapped details, and an invented detail. In every case the wrong sentence sounded exactly as sure as the right ones.

This was a toy. The answers were written by hand for the drill, so the errors were tidy and the count was small. Real answers can have one slip in a long paragraph, or none, and nobody tells you how many. The checks here were quick on purpose, but real checking takes judgment about which sentences are worth checking. A fair rule: check the ones you will repeat, hand in, or act on, and check the ones that sound oddly specific. Specific numbers, names, and dates are where invented details like to live.
:::

## Fake citations and how to catch them

Here is a case with a court order attached, which makes it unusually easy to check. In *Mata v. Avianca, Inc.*, a personal-injury case in federal court in New York, the plaintiff's lawyers filed a brief citing court decisions that did not exist. On June 22, 2023, Judge P. Kevin Castel issued an opinion and order on sanctions. I read it, and I am describing what it says, not judging anyone.

According to the opinion, the filings included non-existent judicial opinions with fake quotes and citations created by the AI tool ChatGPT, and the lawyers continued to stand by them after the court's orders questioned whether they existed. One of the fake decisions, "Varghese v. China Southern Airlines," was cited as a federal appeals court ruling. The court found that the clerk of that appeals court had confirmed it was not an authentic ruling, that its docket number belonged to a different case, and that its legal analysis was, in the court's word, "gibberish." The court also quoted a lawyer's declaration saying he had asked the chatbot whether one of the cases was real, and that it answered that the case existed and could be found in legal databases. The court imposed a $5,000 penalty on the lawyers and their firm, and ordered letters to the plaintiff and to each judge falsely named as an author of the fake opinions.

Here is the part I found most useful. The opinion also says there is nothing inherently improper about using a reliable AI tool for assistance. But existing rules make lawyers the gatekeepers: they have to make sure what they file is accurate. A chatbot saying "yes, that case is real" is not a check, because the chatbot is the thing you were checking. That is the lesson in one sentence, and it works for your essay as well as for a court.

Is this a one-off? No. A researcher named Damien Charlotin keeps a public database of court decisions in which a court addressed AI-generated content, usually fake citations. As of December 2026 (the page says it was last updated December 23), it lists 2,478 cases and says it is a work in progress and does not track every fake citation. Treat that number as a snapshot. It will be out of date by the time you read this.

How common are invented references? It depends on the tool and the topic, and tools change. One 2023 study by William Walters and Esther Wilder had ChatGPT generate 84 short papers on 42 topics and checked the 636 citations in them. They found 55% fabricated for the GPT-3.5 version and 18% for GPT-4, and a further 43% and 24% of the real ones had substantive errors. Those were older models. I could not find a current figure I trust, so I will say only: estimates vary widely, and the safe rule is to assume a citation from a chatbot is unchecked until you check it.

How to check one, in order of cheapest first:

1. **Does the DOI resolve, and to this paper?** A [[DOI]] is a permanent ID for a paper. Put it after `https://doi.org/` and see where it goes. A DOI that does not work is a bad sign. A DOI that works but opens a different paper is also a bad sign, and an easy one to miss.
2. **Does this author have this paper?** Search the exact title in quotes, in a scholarly index such as Crossref or Google Scholar (examples as of November 2026, not recommendations), and look at the author list.
3. **Does the journal publish this volume, in this year, with these pages?** A journal that began in 2017 cannot have published a paper in 2012. Pages in a real volume can belong to a different article.
4. **Does the paper say what the AI claims it says?** A real paper can still be misquoted. Open it and find the sentence.

:::headsup Real parts do not make a real reference
Fabricated references are often built from real pieces: a real journal, a real volume, a believable author name. Passing one check proves little. Passing all of them, and finding the sentence, proves a lot. Also, not finding something is not proof it does not exist: brand-new papers, preprints, and non-English sources can be hard to find. When you cannot find a source, the honest move is "I could not verify this," and not citing it.
:::

:::lab 7.2 | Citation Detective
Goal: Check eight references with the DOI, author, and journal-volume buttons, then classify each as real or fabricated and submit your verdicts.
Noscript: With JavaScript on, this lab shows eight references, some real and some fabricated, with buttons that reveal what a DOI, author, or journal-volume check would find. You classify each one and then see which were real.
Explain: Four of the eight references were real, and four were fabricated. The real ones were checked against scholarly records. The fabricated ones were each built to fail in a different way: a DOI that resolves to a different paper, a DOI and journal that do not exist, a volume and year that cannot both be true for the journal, and a real journal and volume with the wrong pages.

The point was the habit, not any one reference. No single check caught everything. The DOI check missed the fake whose DOI resolved, and the journal check missed the fake whose journal was real. Chain two or three checks and the fakes fall out.

The "Citation Needed" badge rule was: flag every fabricated reference. False alarms were allowed here but reported, because a wrong accusation has a real cost, and "everything is fake" is not checking. In life, the findings are not always clean. The lab's findings are canned, and a search that finds nothing does not prove something is fake.
:::

## The SIFT method (Stop, Investigate the source, Find better coverage, Trace the claim)

Checking is faster when you have a routine. The one I use is [[SIFT]], which comes from Mike Caulfield, who wrote up "the four moves" on his blog Hapgood in June 2019 (that is the post I read). It has four steps, and this is my paraphrase of them.

:::figure ch07-sift | Four boxes in a rising staircase from left to right, labeled S for Stop, I for Investigate the source, F for Find better coverage, and T for Trace the claim to its origin, with arrows between them.
The four moves. Each box is small on purpose: you can do each one in under a minute, and you do not always need all four.
:::

- **Stop.** Before you read or share, check whether you know the source and its reputation. If you do not, slow down. I would add that strong feelings are a good signal to pause.
- **Investigate the source.** Find out who is behind the page and what they might want. Expertise and agenda both matter.
- **Find better coverage.** If you care whether the claim is true more than about the article that delivered it, look for trusted reporting or analysis of the same claim.
- **Trace claims, quotes, and media to the original context.** Follow the claim back to where it started, because online content is often stripped of context along the way.

Caulfield's post suggests spending about sixty seconds finding out where media comes from before you read it. It does not give a total time limit. The "under three minutes" in this chapter is my own rule of thumb, a way of keeping yourself honest. My routine: thirty seconds on who is behind it, a minute searching the claim in a new tab, a minute on whether the original source says that, and then I decide: believe, doubt, or "I could not verify this." Most things that fail, fail in the first minute.

Two places this goes wrong. You can trace a claim back to a [[primary source]] and still find that the primary source is mistaken, because tracing finds the origin, not the truth. And "better coverage" means independent coverage. Fifty copies of one story that all link to the same website is not fifty sources.

## Lateral reading: leave the page to check the page

Here is the most useful idea in the chapter, and it is almost embarrassingly simple. It is called [[lateral reading]]: when you want to know whether a website is trustworthy, do not read the website. Leave it.

Stanford researchers Sam Wineburg and Sarah McGrew studied how three groups evaluated live websites: 10 historians with PhDs, 10 professional fact checkers, and 25 Stanford undergraduates. The historians and students mostly stayed on the original site, reading it closely, and they were more easily misled by unreliable sources. The fact checkers read "laterally": they left the site quickly, opened new tabs, and looked up what other sources said about it. The fact checkers reached better conclusions and were faster. (A report on the study circulated in 2017, and a version appeared in *Teachers College Record* in 2019. The researchers' group, the Stanford History Education Group, later became the independent Digital Inquiry Group.) This was a small study of 45 people, and it studied judging websites in particular. It is still the clearest picture I know of why leaving the page works. Mabel, for the record, has never opened a second tab. Check first, panic later.

:::figure ch07-lateral | Two columns. On the left, labeled vertical, one tall page with an arrow pointing down: the page tells you about itself. On the right, labeled lateral, a smaller page with three arrows pointing to three browser tabs reading who runs this site, what do others say, and where did it start.
Vertical reading asks the page about the page. Lateral reading asks everyone else.
:::

Think of it as asking a restaurant whether the restaurant is good. Of course the menu says yes. A site's About page, its design, and its confident tone are the menu. Reviews from outside are the evidence.

Where does the analogy break? Outside voices can be wrong too. A search can lead to spam, to someone with their own agenda, or to a fake "fact check." So lateral reading is not "believe the first tab." It is "find several independent voices and see whether they agree." It also applies to AI answers. If a chatbot says something surprising, leave the chat and check it somewhere else. The chat cannot vouch for the chat.

:::lab 7.3 | Lateral Reading Walkthrough
Goal: Work through a made-up viral post by choosing what to do next, and reach one of the endings.
Noscript: With JavaScript on, this lab shows a fictional viral news post, lets you choose your next move (read deeper, check the comments, or leave the page to investigate), shows what each move would find, and ends in one of six endings.
Explain: The whole scenario was fictional: the site, the town, the quotes, and the people. The point was the order of your moves. Reading the page closely gave you more of what the page chose to show. The About page gave you the site's own flattering description. Leaving the page, to ask who runs the site or who else reports the claim, found the answer in about a minute, from voices that were not the page.

If your first move was lateral, you earned the "Lateral Thinker" badge, because a first move that leaves the page is the habit this chapter is about. If your first move stayed on the page, you can start over and try again. The scenario was scripted and tidy. Real searches are messier, results can be wrong, and sometimes the honest ending is "I could not verify this." It also made one thing easy that is hard in real life: the answer was findable. Not every claim is.
:::

## Deepfakes, voice clones, and “that can’t be real”

A [[deepfake]] is audio, an image, or a video made or altered by AI to show something that did not happen. [[Voice cloning]] is the audio version: software that copies how a specific person sounds, often from a short sample. Both can be made by ordinary people with ordinary tools now.

The scam that worries consumer-protection agencies most is not a fake video of a president. It is a phone call. The U.S. Federal Trade Commission described the pattern in a March 2023 consumer alert: a panicked voice that sounds like a grandchild or other loved one says they are in trouble (a car wreck, an arrest) and asks for money. The scammer may have used a voice-cloning program and a short audio clip of the relative, often taken from something posted online. The FTC's advice: do not trust the voice. Hang up and call the family member directly at a number you already know. If you cannot reach them, check with another family member or a friend. And be suspicious of requests to wire money, send cryptocurrency, or buy gift cards and read out the numbers, because those are hard to reverse.

The FBI's Internet Crime Complaint Center gave similar guidance in a December 2024 public service announcement, and added a habit that is easy to start: agree on a secret word or phrase with your family to verify identity. Another FTC alert (April 2024) covers fake endorsements, where a scammer uses a celebrity's name or likeness to sell a product or an investment. Its advice is to search the person's name and the product with words like "scam" or "fake," to be skeptical of promises of easy returns, and to report it at ReportFraud.ftc.gov. (As of November 2026 these pages still say that, as far as I could tell. Agencies update their advice, so check the current pages.)

You might be thinking, "I would hear the difference." Maybe not. In a 2023 study in PLOS ONE, Kimberly Mai and colleagues played real and AI-generated speech to 529 people and asked them to spot the fakes. Listeners identified the deepfakes correctly 73% of the time, and giving them examples helped only a little. That is better than a coin flip and worse than you want when someone is crying on the phone. Check first, panic later. (The study used the tools available at that time, and the authors expect detection to get harder.)

So the defense is not a better ear. It is a habit that works even when the fake is perfect:

- **Agree on a family code word** now, while nobody is panicking. A real relative can say it, a clone cannot.
- **Hang up and call back** on a number you already have, not the one that called you.
- **Slow down when someone is rushing you.** Urgency and secrecy ("do not tell Mom") are the scam's two best tools.
- **Treat unusual payment methods as red flags:** gift cards, wire transfers, cryptocurrency.
- **For "famous person says buy this,"** search the name and the product plus "scam," and look for coverage from a source other than the ad.
- **If it happened to you,** you can report it at ReportFraud.ftc.gov, and tell a trusted adult. Being fooled is not a character flaw. That is the whole business model.

The flip side is that "that can't be real" is not a safe default either. Real recordings exist too. The answer is the same as for everything else in this chapter: leave the clip, find the source, find who else reports it.

## When to trust it, when to verify, when to skip it

You cannot verify everything, and you should not try. The skill is spending your checking budget where being wrong would cost something. Here is a ladder by stakes.

| Stakes | Examples | What to do |
|---|---|---|
| Low | Brainstorming names, rewording a sentence, getting study questions | Use it freely. Check anything you keep that states a fact. |
| Medium | A fact in a report, a citation in a paper, a number in a project, a date for a test | Verify against a source you opened. If you cannot verify it, leave it out or say so. |
| High | Medical, legal, safety, or money decisions | Do not treat a chatbot as the final word. Check official sources and talk to a qualified person, such as a doctor, pharmacist, lawyer, or trusted adult. |

Two notes. First, the rungs are about the cost of being wrong, not about the tool. A great answer to a high-stakes question is still unchecked. Second, "skip it" is a real option. If a chatbot is the only place you can find a claim, and the claim matters, that is itself information.

## Aside: “AI detectors” are not truth detectors

You may have seen tools called [[ai detector|AI detectors]] that claim to tell whether text was written by AI. They are guessing about style, not checking facts. A false paragraph written by a human is still false, and a true paragraph written by an AI is still true. So an "AI detector" tells you nothing about whether a claim is right. They also are not very reliable even at their own job: in July 2023 OpenAI withdrew its own text classifier "due to its low rate of accuracy." In OpenAI's own evaluation, it flagged 26% of AI-written text correctly and wrongly flagged 9% of human-written text as AI. Chapter 9 ([Playing Fair](/playing-fair/)) covers detectors in the context of plagiarism, which is a different question.

## Recap

- AI errors come in recognizable kinds: invented facts, invented sources, outdated information, math slips, and plausible-sounding nonsense. The tone of an answer says nothing about its accuracy.
- In *Mata v. Avianca* (2023), a federal court sanctioned lawyers for filing fake case citations produced by ChatGPT. The court said using a reliable AI tool is not improper in itself, but filers must check accuracy.
- A chatbot saying its source is real is not a check. Check a citation by DOI, author, journal volume and pages, and by finding the sentence.
- SIFT: Stop, Investigate the source, Find better coverage, Trace the claim. "Under three minutes" is a rule of thumb, not part of the method.
- Lateral reading means leaving the page to check the page. Fact checkers did it in a Stanford study and were faster and more accurate than historians and students.
- Voice clones and fake endorsements work by urgency and unusual payment. A family code word and calling back on a known number defeat them.
- Trust in proportion to the stakes. "AI detectors" estimate style, not truth.

## Checkpoint

:::checkpoint
Q: Which of these is an example of outdated information from an AI?
- A made-up book title with a believable author
- A subtraction mistake inside a correct explanation
* A claim that was true when the model's training data was collected but has since changed
- A grammatical sentence that means nothing
Why: Models have a knowledge cutoff, so they can state something that was once true. The other options are an invented source, a math slip, and plausible nonsense, which are different kinds of error.

Q: In Mata v. Avianca, which of these did the court's opinion say?
* Using a reliable AI tool is not improper in itself, but lawyers must check the accuracy of what they file
- Using any AI tool in legal work is improper
- The chatbot's confirmation that a case was real settled the question
- The fake cases were harmless because nobody read them
Why: The opinion said there is nothing inherently improper about using a reliable AI tool for assistance, but that lawyers must make sure their filings are accurate. Asking the chatbot whether its own cases were real was not a check.

Q: What does the "F" in SIFT ask you to do?
- Fix the mistake in the claim
* Find better coverage: look for trusted, independent reporting or analysis of the same claim
- Find a famous person who agrees
- Forward the claim to people you trust
Why: "Find better coverage" means looking for independent reporting on the claim itself. Copies of one story that all link to the same site do not count as independent.

Q: What is lateral reading?
- Reading a page from left to right instead of top to bottom
- Reading the same page twice to catch more details
- Reading only the About page of a site
* Leaving the page and opening new tabs to see what other sources say about the site and the claim
Why: Fact checkers in the Stanford study left unfamiliar sites quickly and checked them against other sources. Reading the page closely only tells you what the page chose to show.

Q: A caller with your cousin's voice begs you to send gift cards right now and not to tell anyone. What is the best move?
- Send a small amount first to see if it is real
- Trust your ear, since you know your cousin's voice
* Hang up, call your cousin back on a number you already have, and check with another family member
- Ask the caller to prove it by describing something from your last visit
Why: Voices can be cloned, and people spot speech deepfakes only about three quarters of the time in one study. Urgency, secrecy, and gift cards are classic scam signs. A code word agreed ahead of time also works.
:::
