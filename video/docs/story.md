# Story: from idea to script

The rules below are choices by the maintainers, based on their feedback on earlier videos. They are not proven laws. Follow them unless the maintainers say otherwise.

## The hook

People scroll past anything that starts calm. So:

- **Frame 0 already moves and already shows the payoff**, a conflict or a surprising true claim. No logo, no greeting, no fade-in.
- It works with the sound off: a two-line text, white first and yellow second, is there from frame 0.
- Show **what** happened, not **why**. The viewer stays for the why.

| Weak                                   | Strong                                                   |
| -------------------------------------- | -------------------------------------------------------- |
| A balloon floats in the sky, then pops | "THE BALLOON POPS. THEN IT SNOWS." with the pop at 1.3 s |
| "Did you know Goodyear..."             | The accident itself, in motion                           |
| "Find the hidden balloon"              | Rejected by the maintainers: no puzzles                  |

## The story

1. **Payoff first**, 2 to 3 seconds.
2. **Rewind** ("EARLIER THAT NIGHT...") to how it started.
3. **Link every scene with "but" or "so".** If only "and then" fits, cut the scene.
4. **Someone wants something.** Make it about a person.
5. **Keep something moving in every scene.** Static charts and long talking shots were called boring.
6. **Give the answer.** Never hold it back to make people look at the product.
7. **Pop-a-loon solves what is left.** Test: if the story works just as well without it, rewrite it.
8. **End where frame 0 begins**, so the video loops without a visible jump.

| Setting           | Use                                                                           |
| ----------------- | ----------------------------------------------------------------------------- |
| Length            | 11 to 24 s; a long story up to 40 s                                           |
| On-screen text    | Simple English, at most two lines, 2 to 6 words each                          |
| Voice-over        | About 2.5 words per second, with silence around every pop                     |
| Pop-a-loon's name | In the last quarter: "Pop-a-loon · free for Chrome + Firefox, on your laptop" |

## Tone

- **Never present Pop-a-loon as an interruption or a distraction.** No "don't study", no "POV: you're studying and...", no procrastination jokes. It is a small, friendly thing that floats up over a page.
- **Never promise** better focus, less stress or better grades. There is no evidence for that.
- **Belgium, not the Netherlands.** Places, rules, holidays and exam periods are Belgian.
- No comment bait ("comment POP for the link"), no "wait for it".
- No advertisement badge in the picture. Pop-a-loon is not a brand and earns no money. Look at this again if that ever changes.

## Never use

- Real private people, or recognisable living people without permission.
- Logos, trademarks or products of others.
- Trending or other copyrighted music, film clips or pictures.
- Real usernames from the leaderboard.
- Accidents with victims, self-harm or medical claims as entertainment.

## Check the facts first

Do this **before** building anything.

1. Write every claim down, also the ones only visible in the picture (dates, numbers, clothes, flags).
2. Open a source for each and note the link. Prefer the study, museum, law or authority itself.
3. Read it as a sceptic: is it "the first" or "one of the first"? "Always" or "usually"? Soften the text to what the source says.
4. Claims about the game come from this repository, not from memory: chances and seasons are in `src/balloons/*.ts`, sounds and artwork in `resources/balloons/`. Balloon chances are weights, not percentages, and the backend can choose the balloon too.
5. If a claim has no source, drop it.

Facts can change between writing and posting (laws, dates, versions). Check those again in the week of the post.

## Hand-over to the film

Finish with this, in the first comment of the film or in the plan:

- code and title, for example `X11`, and the length
- a table with time, picture, on-screen text, voice-over and sound
- the facts with their links
- the cover text, usually the hook

Look in `posts/contentplan.md` before you start: it lists all ideas so far, including the dropped ones and why. Longer scripts are in `posts/story-scripts.md`.
