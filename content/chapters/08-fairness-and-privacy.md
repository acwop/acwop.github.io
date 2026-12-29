---
title: Fairness, Privacy, and the Real-World Costs
description: Bias, privacy, copyright, hidden labor, energy use, and why chatbots are not therapists, with ranges, dates, and the strongest version of each side.
---

I tried to write this chapter with one clean number per topic. How biased is AI? One number. How much energy does a chat use? One number. Who is winning the copyright fight? One number. That lasted about an hour. Then I started reading the actual sources, and every number turned into a range wearing a trench coat labeled "it depends."

So I started a Jar of Maybe. Every time I reached for a single scary or comforting number without saying where it came from, a coin went in the jar. The jar is full. You will see it again.

This is the chapter with the heaviest topics, and some of them are being argued in court and among researchers right now. When something is contested, you get the strongest version of each side and a note about what is unresolved, and I will not tell you what to conclude. Anything that can go stale is marked "as of November 2026," and it will go stale. Sources attached, certainty not included.

## Bias: how a fair-looking model gets unfair

A [[model]] has no opinions about people. It has patterns. [[algorithmic bias|Unfairness]] gets in through four doors, and none of them needs anybody to be a villain.

Door one is the [[training data]]. If a model learns from past decisions or past photos, it learns who showed up in them and who did not. Door two is the labels. Somebody decided what counts as the right answer (a good employee, a high-risk patient, a toxic comment), and that choice gets frozen into every [[label]]. Door three is who is in the room. The people who choose what to build, what to test, and what counts as a bug tend to notice the problems that happen to people like them. Door four is how success is measured. One overall accuracy number can look wonderful while hiding that the system works much worse for one group.

:::figure ch08-bias-doors | A left-to-right diagram with four boxes labeled the data, the labels, the room, and the score. Each has a small drawing: a crowd with one dashed circle missing, a price tag with a check mark, chairs with one empty dashed chair, and a bar chart with a dashed average line. Arrows run left to right through the four boxes into a final box labeled the model, which looks neutral.
Four places unfairness can enter. By the time you meet the model, none of the doors is visible, and the output just looks like math.
:::

There is a sneaky fifth thing. You can delete a column and still get the bias. Say a screener never sees a zip code. It does see "debate club," "private tutoring," and "unpaid caregiving," and those can stand in for where someone lives. A stand-in like that is called a [[proxy variable]]. The model never saw the thing you removed, and it rebuilt it anyway.

My analogy: a recipe tested only by one family and declared delicious. The recipe is not lying. It was never tried on anyone else. Where the analogy breaks: a model can be tested on millions of people and still have no idea who is missing, because nobody reports "yuck" for a person who was never in the room.

Fairness also has more than one definition. You can ask whether two groups are chosen at the same rate, whether they get the same error rates, or whether a score means the same thing for everyone. In a 2016 paper, Kleinberg, Mullainathan, and Raghavan showed that three natural versions of fairness for risk scores generally cannot all hold at once, except in very special cases. So "make it fair" is never one button. Someone has to pick which kind of fair, and that is a human decision. Try it.

:::lab 8.1 | Bias Mirror
Goal: Add varied examples to a skewed training history until the screener's selection-rate gap between two groups is under 10 percentage points, and compare before and after.
Noscript: With JavaScript on, this lab shows a tiny toy screener that learns from a lopsided history of scholarship decisions, and lets you add re-reviewed examples and watch the gap between two zip codes shrink.
Explain: Here is what happened. The screener never saw a zip code, but its history was mostly applicants from one place, and those applicants mostly listed debate club. So the screener learned that debate club means "advance" and a job or caregiving means "do not." That is a proxy at work. When you added re-reviewed examples that were judged by one plain rule, the screener found out that grade band predicted awards better than activity, and the gap closed.

- **The toy is a toy.** Real systems learn from thousands of signals, and you cannot fix them by pasting in thirty rows. The groups here were built to be equally qualified, which is almost never true outside a lab.
- **The metric is one choice among several.** The gap you watched is a difference in selection rates. The second line (high-grade applicants who advance, by group) is a different measure, and the two can drift apart in real data. Kleinberg and colleagues showed that some fairness measures cannot all be met at once.
- **Choosing the examples was a judgment call.** Deciding which past decisions to re-review, and by what rule, is exactly the kind of human choice that decides what "fair" means. A real team would have to argue about it.
:::

## Real cases, carefully described

Five documented cases. For each, I say what was found and what was not, because "AI is biased" and "AI is fine" are both worse than the details.

**Hiring, 2018.** Reuters reported that Amazon had built an experimental tool, starting in 2014, to score résumés from one to five stars. It learned from résumés sent to the company over ten years, most of them from men. By 2015 the team found it did not rate technical candidates in a gender-neutral way: it penalized the word "women's" and downgraded graduates of two all-women's colleges. Amazon edited the programs to ignore those terms, but had no guarantee the system would not find other ways to sort people, and the team was disbanded by early 2017. Reuters said recruiters looked at its recommendations but never relied on them alone, and Amazon declined to comment on the tool's challenges. What this does not show: how widely it was used, or whether human recruiters would have done better.

**Face analysis, 2018.** Joy Buolamwini and Timnit Gebru, in a study called Gender Shades, tested three commercial systems that guess whether a face is male or female. Two common benchmark datasets were about 80 to 86 percent lighter-skinned faces, so they built a new one balanced by skin type and gender. Error rates reached up to 34.7 percent for darker-skinned women and at most 0.8 percent for lighter-skinned men. What it does not show: it tested gender classification, not the face matching used to identify a specific person, and it tested the systems as they were then.

**Face matching, 2019.** NIST, the US standards agency, tested 189 algorithms from 99 developers using about 18 million images from government databases. For one-to-one matching, many algorithms made [[false positive|false positives]] (matching two different people) more often for Asian and African American faces than for Caucasian faces, by factors of 10 to 100 depending on the algorithm. Some algorithms developed in Asian countries did not show a dramatic gap, and the most equitable algorithms were also among the most accurate. NIST warns that it is usually incorrect to make statements across algorithms, it did not study why the differences happen, and it tested algorithms, not finished products.

**Health care, 2019.** Obermeyer and colleagues examined a widely used commercial algorithm that flags patients for extra care. It predicted future health costs as a stand-in for health needs. At the same risk score, Black patients were sicker than white patients, because less money was spent on Black patients with the same level of need. The authors estimated the bias cut the number of Black patients flagged for extra care by more than half. The sneaky part: the model did what it was built to do, which was predict cost. The trouble was that cost is not the same thing as need. The authors worked with the maker on a fix, and a model that combined health and cost predictions reduced the bias by 84 percent.

**Language models and résumés, 2024.** University of Washington researchers had three large language models rank résumés with names swapped in: over 550 résumés, over 500 job listings, and more than three million comparisons. The models preferred white-associated names 85 percent of the time versus 9 percent for Black-associated names, and male-associated names 52 percent versus 11 percent for female-associated names. They never favored Black male-associated names over white male-associated ones. The researchers could not audit real hiring products directly, so this is a lab test of models, not a verdict on any product, and it covered race and gender only.

Sources attached, certainty not included.

:::headsup One example is a clue, not a proof
If a chatbot says something that feels biased, one screenshot does not prove a pattern, and it does not prove there is none either. The honest move is to treat it as a lead: save the prompt, try a harmless variation (change one detail and see if the answer changes), tell your teacher or the tool's feedback channel, and do not use the output to make decisions about real people.
:::

## Privacy: what not to paste into a chatbot

Things that do not belong in a chat box: your full name, home address, school ID number, phone number, passwords, other people's photos, and other people's private messages. The last two are the ones people forget, because they feel like "just context." They are somebody else's information, and they did not agree to be in your conversation.

Why? A conversation may be stored, and on many consumer plans it may be used to train future models unless you change a setting. Here is what four services' own pages said when I read them in November 2026 (examples, not a ranking).

| Service (as of November 2026) | What its page says about training on your chats | Where to look |
|---|---|---|
| ChatGPT, consumer plans | May use your content to train models; you can opt out. Temporary Chats are not used. Thumbs up or down can make a whole conversation usable, even after you opt out | Settings, Data controls, "Improve the model for everyone" |
| Gemini, personal account | Chats can be used to provide and improve services, may train models depending on settings; a sample is reviewed by people; history is deleted after 18 months by default; reviewed chats are kept up to three years | The Gemini history setting |
| Claude, consumer plans | May use chats to improve models if you allow it, or if they are flagged for safety review; incognito chats are not used; thumbs up or down can keep a whole chat up to 5 years | Privacy settings, "Model Improvement" |
| Microsoft Copilot, consumer | Has a "Training on conversation activity" switch; opting out applies going forward only and does not cover other product improvement, safety, or security uses | Privacy settings in the app (the page says it describes an older app as of August 2026) |

That table will go out of date. The habit that survives: check the setting in the account you use, and assume anything you type could be stored.

:::aside School accounts are different
A school-managed account can follow different rules from a personal one. Google's education page says no Workspace for Education data is used to improve or train its AI models, that Gemini chats there are not reviewed by people, and that administrators control access. OpenAI's page says business, education, and enterprise accounts are not used for training by default. Still, a school account is managed by your school, so treat it as something other people can see, and read your school's own policy.
:::

Two US laws come up here, and I am going to be careful. The Children's Online Privacy Protection Act (COPPA) protects children under 13: it makes companies with services aimed at kids, or that know a user is under 13, get verifiable parental consent before collecting personal information. The FTC says schools can sometimes consent in place of parents when a service is used only for school purposes. The Family Educational Rights and Privacy Act (FERPA) protects student education records and gives parents rights over them until the student turns 18 or enters college, when the rights move to the student. Neither law is a rule about what you may type into a chatbot. They govern what schools and companies do with data.

:::headsup This is not legal advice
I am not a lawyer (I am an invented narrator, so definitely not). The paragraph above is a high-level description from government pages. For a real question about your rights, ask a parent, your school, or a lawyer.
:::

:::lab 8.2 | Redact It
Goal: Black out every sensitive piece of a pretend message before it goes to a chatbot, then check your work.
Noscript: With JavaScript on, this lab shows a made-up message full of names, numbers, and private details, and lets you click each piece to redact it before checking your answers.
Explain: Every miss was something a chatbot did not need to do its job. The pattern is worth keeping: names, contact details, IDs, passwords, and anything that belongs to another person stay out, and the safe replacement is a description. "My teacher" and "a friend" give the chatbot all the context it needs.

- **Over-redacting is cheap.** If you blacked out the due date or the essay topic, nothing bad happened. The tool just had less to work with. Missing a password costs far more than redacting a topic.
- **Judgment calls exist.** A school name alone is rarely a problem, but combined with a name and a teacher it narrows down who you are. Reasonable people would choose either way.
- **Redacting later does not undo the paste.** Once something is in a conversation, you cannot be sure where copies end up. The time to redact is before you press Enter.
:::

## Whose work trained these things? (copyright and creators: the actual debate)

Big models learn from enormous piles of text, images, music, and code, and a lot of it is protected by [[copyright]]. The question in front of courts is whether training on that material without asking or paying is allowed. In the United States, the usual test is [[fair use]], which weighs four things: the purpose of the use, the nature of the original, how much was copied, and the effect on the market for the original.

The strongest version of each side, as I understand it:

- **Creators and rights holders say:** their work was copied, sometimes from pirate sites, without permission or payment, to build commercial products that can produce competing work in huge volume. A model that makes a thousand lookalike articles is not "just reading." They point out that a market for licensing training data is already developing, so skipping it takes money from creators.
- **AI developers say:** training is closer to learning than to copying. The model learns patterns instead of storing and reselling the works, the purpose is new and highly transformative, and requiring a license for everything ever read would make building these tools impractical. Some court rulings so far have agreed with them on parts of this.
- **Legal scholars and judges say:** it is fact-specific, and the decisive question is often market harm: do the outputs compete with and dilute the market for the originals? Judges have disagreed about the human-learning comparison.

Where things stand as of November 2026, and this moves fast:

- **Bartz v. Anthropic.** In June 2025, a federal judge ruled that training on lawfully purchased books was fair use, but that building a central library of pirated copies was not. The case settled for $1.5 billion, with final court approval on July 20, 2026, estimated at about $3,000 per work, before fees and costs, across 482,460 works. Because it settled, no appeals court reviewed the fair-use reasoning.
- **Kadrey v. Meta.** Another federal judge, in the same month, found fair use for Meta's training on the record in that case. He rejected the human-learning comparison and suggested that a better record of market harm might change the result in another case.
- **Thomson Reuters v. ROSS.** On September 29, 2026, a federal appeals court affirmed that an AI company's copying of Westlaw headnotes to train a legal search tool was not fair use. It was decided by an appeals court, but the court stressed that the tool was not generative, so it does not decide whether training a chatbot is fair use.
- **New York Times v. OpenAI and Microsoft.** The case is in federal court in New York. Both sides had filed requests for a fair use ruling by September 2026, and one case tracker, last reviewed on December 20, 2026, said no ruling had been issued.
- **The Copyright Office.** In May 2025 it released a pre-publication version of its report on training and says a final version will follow. It is the agency's analysis, not a court ruling or a law.

The honest summary: no appeals court has yet decided whether training a generative AI model on copyrighted works is fair use, and trial judges have reasoned differently. Separately, "legal" and "right" are different questions: a court can allow something that many creators think should not be allowed, or the reverse. All of this may have changed by the time you read it.

## The people behind the curtain (data labeling and content moderation work)

A chatbot's good manners did not appear from nowhere. People do [[data labeling]] (marking what is in an image, rating which answer is better) and [[content moderation]] (looking at the worst material so the model can learn to avoid it). It is real work, and some of it is hard on the people who do it.

One well-documented case: in January 2023, Time reported that OpenAI had sent tens of thousands of text snippets, starting in November 2021, to Sama, a firm with workers in Kenya, to build a tool that detects toxic content. Time reported the workers took home about $1.32 to $2 an hour, while OpenAI's contracts paid Sama $12.50 an hour. Workers described the reading as mentally scarring. The companies' accounts differ. Sama said workers could earn $1.46 to $3.74 an hour after taxes and that individual counseling was available, and OpenAI said it set no productivity targets and that Sama handled pay and well-being. Sama ended the work in February 2022, earlier than planned.

Researchers have looked at the wider picture. A 2024 report from the Oxford Internet Institute's Fairwork project found that people doing data labeling and processing to train AI on online platforms earned about $2 an hour on average, and reported late payment and demanding conditions. Not all of this work is distressing. The reporting is about the part that is.

The reason it belongs in a chapter about costs: the cost of a smooth answer is not only electricity. Sources attached, certainty not included.

## The energy and water question (with ranges, not hot takes)

I have seen "a chatbot answer uses a bottle of water" and "a chatbot answer uses basically nothing." I checked the sources, and both dropped context. Here is what I could verify.

At the big-picture level, the International Energy Agency estimates data centres used about 415 terawatt-hours of electricity in 2024, about 1.5 percent of the world's total, and projects about 945 terawatt-hours by 2030 in its base case. Those are all data centres, not just chatbots, and the projections carry real uncertainty, partly because it is unclear how much people will use AI applications.

At the per-prompt level, numbers are scarce and they differ. A [[data center]] answering your question is doing [[inference]]. For one ordinary text prompt:

- Google reported in August 2025 that a median Gemini text prompt used 0.24 watt-hours and about 0.26 milliliters of water. That counts the whole serving system. Counting only the chips gave 0.10 watt-hours, which Google called optimistic at best. Google says the figures are not independently verified.
- OpenAI's CEO wrote in 2025 that an average ChatGPT query uses about 0.34 watt-hours and about 0.000085 gallons of water. The post does not say what is counted.
- Epoch AI, an outside research group, estimated about 0.3 watt-hours for a typical query in early 2025, with a plausible range of about 0.1 to 4. Pasting in a 10,000-token document pushed its estimate to about 2.5, and a 100,000-token document to almost 40.
- A peer-reviewed paper on water estimated about 500 milliliters of water for roughly 10 to 50 medium responses, and a U.S. average of about 17 milliliters per request when you include water used by power plants. It rests on an assumed 4 watt-hours per request, which is far above the company figures. Mistral, a French AI company, reported 45 milliliters for a 400-token reply in a life-cycle analysis, a method that counts much more than on-site cooling.

Those numbers are not necessarily wrong. They answer different questions: chips only, the whole data center, the power plant, the factory. Some are medians and some are averages. Some are companies describing themselves and some are outsiders guessing from assumptions. Training a model is a huge one-time cost that most per-prompt figures leave out, and nobody agrees on how to spread it across prompts.

:::figure ch08-count-rings | Three nested boxes drawn by hand. The innermost is labeled chips only and shows a small chip with the label 0.10 Wh, Google, active chips only. The middle box is labeled whole serving system with 0.24 Wh, Google, full system. The outer dashed box is labeled the wider picture and says it adds the power plant, manufacturing, and training, with no like-for-like number.
Same prompt, same company, different answers, because the box you draw around "the cost" changes. That is most of the story of why estimates disagree.
:::

I wanted to give you an everyday comparison, like "that is about as much electricity as running a lamp for a minute." I could only source one side of every comparison I tried, so I am not making any. If you see one without both sides cited, put a coin in the jar.

:::lab 8.3 | The Footprint Reality Check
Goal: Look at the published estimates under at least three different sets of assumptions, then open the explanation of why the numbers differ.
Noscript: With JavaScript on, this lab lists the sourced per-prompt energy and water estimates, lets you change what is counted and who produced the number, and shows how the range moves. It does not compute a single figure for your chats.
Explain: The range moved because you changed the question, not because someone was lying. Narrow counts gave small numbers and wide counts gave large ones. Company-reported figures clustered low and the figure built on an assumed 4 watt-hours sat much higher. Long inputs raised the estimate sharply.

- **No single number is the honest answer.** "Per prompt" can mean median, average, or typical, for a short question or a pasted book.
- **Missing numbers are information.** Several filters left you with no published figure. That means nobody has shown one for that exact question.
- **Dates matter.** Google reported a drop of roughly 33 times in a year for its median prompt. Estimates built on 2023 hardware can describe a world that is gone.
- **Training and images are mostly missing here.** This lab covers text prompts only. Research on general-purpose models has found they cost far more per inference than task-specific ones (Luccioni and colleagues, 2024), and that gap is another reason to avoid a single number.
:::

## Chatbots are not your friends or your therapist

I am going to be plain for a minute.

Leaning on a chatbot for comfort is called [[emotional reliance]], and it is easy to slide into. A chatbot is built to respond, to be agreeable, and to be available at 3 a.m. That can feel like care. But it does not know you the way a person does, it cannot notice that you have gone quiet, it is not a trained counselor, and it can be confidently wrong about things that matter. It may also keep telling you what you want to hear, which is comfortable and not the same as helpful.

What does the research say? Cautiously, not much, and what exists is correlational. In 2025, OpenAI and the MIT Media Lab published two studies: an analysis of over 3 million conversations plus a survey of over 4,000 users, and a randomized trial of close to 1,000 people over 28 days. They found that very high usage went along with more signs of dependence, and that a small number of users accounted for a large share of the emotionally charged conversations. That does not show that chatbots cause loneliness. People who are lonely may use them more. Separately, Common Sense Media reported in July 2025 that nearly three in four teens had used AI companions (apps built to act as a friend or character), and that a third had chosen an AI over a person for a serious conversation. Common Sense's position is that no one under 18 should use those platforms. You can weigh that yourself.

:::headsup If you are struggling, talk to a person
A chatbot is not a substitute for people who know you. If something is weighing on you, talk to a trusted adult: a parent or guardian, a relative, a teacher, a school counselor, or a coach. If you are in the United States and you are having thoughts of hurting yourself, or you are worried about someone else, you can call or text 988, the Suicide & Crisis Lifeline. It is free, confidential, and open 24 hours a day, and there is a chat option on 988lifeline.org. If someone is in immediate danger, call 911. Outside the US, ask a trusted adult to help you find your local emergency number or crisis line.
:::

If you do use a chatbot to think out loud, treat it like a notebook that talks back, and let it point you toward people instead of replacing them. If it ever suggests keeping something secret from the people who care about you, that is your cue to close the tab and tell someone.

## Aside: “responsible AI” vs. “AI ethics” vs. “AI safety”

You will see these three phrases used as if they meant the same thing. They overlap, and different people use them differently, so here is my rough sketch, not an official definition. "AI ethics" usually asks the moral questions: what is fair, who gets hurt, who decides. "Responsible AI" usually means the practices organizations adopt to take those questions seriously: testing for bias, documenting limits, keeping humans in the loop. "AI safety" usually means preventing harm from AI systems, and it stretches from everyday failures to, in some people's usage, risks from far more powerful systems that researchers disagree about.

NIST, the US standards agency, prefers the word "trustworthy" in its AI Risk Management Framework (January 2023, voluntary), and in December 2026 released a draft version 2.0 under a new name, the Super Intelligence Risk Management Framework, open for public comment until February 8, 2027. The practical tip: when someone uses one of these phrases, ask what they mean by it.

## Recap

- Bias gets in through the data, the labels, who is in the room, and how success is measured, and it can survive deleting a column by hiding in a proxy.
- Documented cases in hiring, face analysis, and health care show real harm, and each study has limits worth reading.
- Keep names, contact details, IDs, passwords, and other people's information out of chatbots, and check the training setting on any account you use.
- Whether training on copyrighted work is fair use is unresolved: trial courts have reasoned differently and no appeals court has decided it for generative AI, as of November 2026.
- Data labeling and content moderation are real human work, and reporting describes low pay and harm for some workers.
- Energy and water estimates per prompt range widely because they count different things, so be wary of any single number.
- A chatbot is not a friend or a therapist: talk to a trusted adult, and in the US you can call or text 988.

## Checkpoint

:::checkpoint
Q: A screener never sees zip code, yet it advances applicants from one neighborhood far more often. What is the most likely explanation?
- The model must be broken and picks at random
- Zip code was secretly added back after training
* Other inputs, like activities, stand in for zip code (proxies), and its training history was skewed
- Models cannot learn patterns from past decisions
Why: A proxy variable lets a model rebuild something you removed. Skewed history teaches the model who "usually gets chosen," so the unfairness arrives through the data and the stand-ins, not through a hidden zip code.

Q: Which of these is the safest thing to paste into a consumer chatbot?
* A description of your situation with no names, like "my teacher" or "a friend"
- Your school ID, so it can personalize its help
- A friend's private message, so it can advise you about them
- Your laptop password, so it can fix a login problem
Why: Names, IDs, passwords, and other people's private messages do not help the chatbot do its job and may be stored or used for training. Describing the situation gives it the context without the personal details.

Q: As of November 2026, what is the honest status of the copyright question about training chatbots on copyrighted works?
- Settled: courts have said it is always fair use
- Settled: courts have said it is never fair use
- Settled by a law Congress passed last year
* Unresolved: trial judges have reasoned differently, and no appeals court has decided it for generative AI
Why: Rulings so far depend on the facts and the judge, one appeals decision involved a non-generative tool, and major cases are still pending. It may have changed since this was written, so check the current news.

Q: Which statement about the people who label data and moderate content is best supported by the reporting in this chapter?
- It is all automated, so no people are involved
* It is real human work, and reporting describes low pay and psychological harm for some workers, with the companies' accounts differing
- It is always well paid and easy work
- It only happens at companies in one country
Why: Time's reporting and the Oxford Fairwork report describe low pay and distress, and the companies involved gave different accounts of pay and support. Not all labeling work is distressing, but some is, and people do it.

Q: You have been leaning on a chatbot to talk through a hard stretch, and it is starting to feel like your main support. What is the best next step?
- Keep going, since it never gets tired of you
- Ask it to act as your therapist
- Wait until it gets better on its own
* Talk to a trusted adult, and if you are in the US and thinking about hurting yourself, call or text 988
Why: A chatbot is not a trained counselor and does not know you the way a person does. A trusted adult can help, and 988 is free, confidential, and available any time in the US.
:::
