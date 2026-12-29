# Store pages

How the Chrome Web Store and Firefox Add-ons pages should win more players, and
the material to do it.

- [listing-en.md](./listing-en.md): English copy, screenshot order, captions,
  category and tags, ready to paste
- [listing-nl.md](./listing-nl.md): the same in Dutch
- [images/](./images/): screenshots and promo tiles
- [src/](./src/): the HTML the images are made from

## Where the pages stand (22 December 2026)

Firefox, from the public add-ons API:

- 9 daily users, 3 ratings (average 5), version 1.25.0.
- The summary is "The new rising trend (literally)...". It is a nice line once
  you know the game, but it does not say what Pop-a-loon is, and nobody
  searches for it.
- The description is from 2024 and talks about "a personalized journey". It
  leaves out everything added since: rare and seasonal balloons, the monthly
  leaderboard, challenges, history, snooze.
- The 3 screenshots are from May 2024. They show the old popup, the Google home
  page (a brand we should not use in our images) and the real leaderboard with
  players' usernames.
- Categories: Appearance, Social & Communication, Games & Entertainment.
- Tags: container, facebook, google, mp3, reddit, social media, twitter, word
  counter, youtube. None of them describe Pop-a-loon.

Chrome: the store page cannot be opened from here. The summary is the same
manifest text, and the README shows the same three screenshots, so the Chrome
page most likely has the same problems. Note its numbers (users, rating, store
views) before changing anything, to compare later.

## The approach

Someone finds the page, decides in a few seconds whether to click, then whether
to install. Each step loses people for a known reason, and each change below
fixes one of them.

| Step | What loses people now | The fix |
| ---- | --------------------- | ------- |
| Being found | Summary and tags have no words people search for: balloon, pop, game. Wrong tags and categories show it to the wrong people. | Summary that says what it is; Games category only; wrong tags removed. |
| The click | Small tile has no name or message. Summary does not explain the game. | New small tile with the name and "Pop balloons on any website"; new summary. |
| The install | First screenshot shows a 2024 popup on Google, not the game. Description lists no features. The "read and change all your data" warning scares people off, and nothing on the page answers it. | Five new screenshots, each showing one reason to play; a description built from features; a section that answers the warning in plain words. |
| Coming back | Players forget it is there; few reviews, so the rating counts little. | Already covered in the extension by the welcome page and the "Leave a review" link. See "Next steps" for a review prompt. |

Rules the copy and images follow:

1. **Say what it is in the first words.** "Balloons float up on the websites you
   visit. Pop them." The joke tagline stays in the README and on social media.
2. **The first screenshot does the selling.** It shows the game itself: balloons
   on a normal page, one being popped, the score.
3. **Answer the permission warning before it shows up.** The warning is the
   biggest reason a curious visitor turns back. The description says plainly
   what the permission is used for and what is not collected, in line with
   [PRIVACY.md](../../PRIVACY.md).
4. **A game you choose to play, never an interruption.** No "while you study"
   or procrastination angles. The settings screenshot says "Need to focus?
   Snooze them", so control comes first.
5. **The same look as the videos.** Sky, outlined clouds, navy ink and Fredoka,
   so people who saw a TikTok recognise the store page, and the other way round.
6. **Only what the released version does.** Parties have their own screenshot
   and lines marked [parties], to use from the release that ships them.
7. **No real players or other brands in images.** The screenshots use made-up
   names and a made-up website (`wanderlog.example`).

## Done in this branch

- New summary in [manifest.json](../../manifest.json) (and `package.json`). On
  Chrome the manifest description is the store summary, so it goes live with
  the next release.
- New name "Pop-a-loon: The Balloon Popping Game" in the manifest, because the stores
  seem to weigh the name heavily in search and it says at once what the extension
  is. `short_name` keeps "Pop-a-loon" where the browser has little room. Do not
  add more keywords: Chrome treats that as spam.
- Five screenshots and two promo tiles in [images/](./images/). They show the
  real popup from a dev build, with made-up data.
- English and Dutch store copy in the listing files.
- `npm run store:images` makes the images again, for example after the popup
  changes (steps below).

## What to do in the dashboards

Nothing here changes the live pages by itself. These steps need someone with
access to the developer dashboards:

1. Write down today's numbers on both stores (see "Measuring").
2. **Firefox:** check that the page shows the new name and change it if not.
   Paste the summary and description from
   [listing-en.md](./listing-en.md), replace the screenshots (1, 2, 3, 5) with
   their captions, set the category to Games & Entertainment only and remove
   the tags. Add the Dutch text from [listing-nl.md](./listing-nl.md) as a
   translation.
3. **Chrome:** paste the description, upload screenshots 1, 2, 3 and 5, the
   small tile and the marquee, and check the category. The summary follows with
   the next release, because it comes from the manifest.
4. When parties ship: add screenshot 4 (on Chrome, in place of 5 or 3) and the
   [parties] lines.

## Decisions for you

- **Dutch on Chrome.** The Chrome Web Store only offers languages the extension
  itself supports, through a `_locales` folder with at least the name and
  description. Firefox takes the Dutch translation right away. Adding `_locales`
  is a small code change, but it should be checked in both browsers.

## Measuring

Place of Pop-a-loon in the Firefox Add-ons search on 29 December 2026, with the
old name and the old summary: "balloon" 8, "balloon game" 6, "balloon pop" 4.

Note these numbers before the change, then four weeks after:

- Chrome developer dashboard: store listing views, installs, and installs per
  listing view.
- Firefox statistics: daily users, downloads, and where downloads come from.
- Ratings and number of reviews on both stores.

Links from TikTok, Instagram and Discord can carry `utm_source` (for example
`?utm_source=tiktok`); both dashboards can show where visitors come from. Check
in each dashboard how it reports these before relying on them.

## Making the images again

```powershell
npm run dev:chrome:remote
npm run store:images
```

The first command builds the popup in development mode; the pages in
[src/](./src/) load it with fake browser APIs and fake backend answers
([src/stub.js](./src/stub.js)), so no real accounts or usernames end up in the
images. The second renders every page with headless Chrome (or Edge) into
[images/](./images/). To work on a page, serve the repository root with any
static server and open `/docs/store/src/<page>.html` at the image's size.

## Next steps

- **Ask for a review at a good moment**, for example in the popup after someone
  finds their first rare balloon, never on the page they are reading. More
  reviews give more weight to the rating. The stores do not allow rewards for
  reviews, so it should only ask.

## Large files

Videos and other heavy files stay out of the repository. They go on a separate
GitHub release for media, for example `media-2026-12`, with these rules:

- **Not marked "Latest"** (`--latest=false`). The version badge in the README
  shows the latest release, and that has to stay the extension's version.
- **All files at once.** Releases in this repository cannot get new files after
  publishing, so a new or changed file means a new media release.
- **No store upload.** Publishing to the stores only runs on a push to `main`,
  so a media release does not start it.

The showcase video for the Chrome listing (44 seconds, 1920×1080) is on
[YouTube](https://www.youtube.com/watch?v=BNANOqwdrtU). Chrome only shows a
video as a YouTube link, so paste that link in the listing. Firefox has no video
field, so its description links to the video. The older 30-second version, without parties, is on
[media-2026-12](https://github.com/SimonStnn/pop-a-loon/releases/tag/media-2026-12).
