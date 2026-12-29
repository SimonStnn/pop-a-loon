# Store listing: English

Copy for the Chrome Web Store and Firefox Add-ons. Paste it into the developer
dashboards; nothing here is published automatically. Why it is written this way
is in [README.md](./README.md).

Lines marked **[parties]** describe parties. Leave them out until a released
version has parties.

## Name

> Pop-a-loon: The Balloon Popping Game

The same in every language. On Chrome it comes from the `name` in
[manifest.json](../../manifest.json). In running text it stays Pop-a-loon.

## Summary

**Chrome** (the manifest `description`, at most 132 characters; this is the
text in [manifest.json](../../manifest.json)):

> Balloons float up on the websites you visit. Pop them, find the rare ones and
> climb the leaderboard. Free, no sign-up, no ads.

**Firefox** (at most 250 characters):

> A free game for your browser. Every now and then a balloon floats up on the
> page you are reading. Pop it, find rare balloons like gold and disco, and climb
> the leaderboard. No sign-up, no ads, and your browsing history stays yours.

## Description

Same text for both stores. The line marked **[Firefox]** is for Firefox only:
it has no video field, but it makes links clickable. Remove the mark when pasting.

```text
Balloons float up on the websites you visit. Pop them!

▶ Watch the video (44 seconds): https://www.youtube.com/watch?v=BNANOqwdrtU   [Firefox]

Pop-a-loon is a small game that lives in your browser. Every now and then a balloon drifts up the page you are on: a news site, a recipe, your homework. One click and it pops. Your score goes up, and so does your place on the leaderboard.

WHAT YOU CAN DO
• Pop balloons on any website, with a satisfying pop sound
• Find the rare ones: gold, disco, ghost, splitter, bubble and more
• Catch seasonal balloons that only show up at certain times of year
• Climb the all-time and monthly leaderboard
• Challenge a friend to beat your score
• Start a party with friends and see who pops the most each week   [parties]
• Look back at your pops on the history page

YOU ARE IN CONTROL
• Snooze balloons for 15 minutes, a few hours or until you turn them back on
• Choose how often balloons appear and how loud they pop
• Balloons stay away from full-screen videos, unless you allow them

NO SIGN-UP, NO ADS
Install it and play. You don't need an account or an email address. A public username for the leaderboard is optional.

WHY DOES MY BROWSER WARN ABOUT "ALL WEBSITES"?
A balloon can only appear on a page if the extension may draw on that page. That is all the permission is used for.
• Pop-a-loon does not collect your browsing history, the pages you visit or what is on them.
• It stores an anonymous ID and your pops, to keep your score and the leaderboard up to date.
• It is open source, so anyone can check this: https://github.com/SimonStnn/pop-a-loon
Privacy policy: https://github.com/SimonStnn/pop-a-loon/blob/main/PRIVACY.md

JOIN IN
• Discord: https://discord.gg/gw5zeYScfq
• YouTube: https://www.youtube.com/@Pop-a-loon
• TikTok and Instagram: @pop_a_loon
• Ideas or bugs: https://github.com/SimonStnn/pop-a-loon/issues

Like it? A review helps other people find Pop-a-loon.
```

## Screenshots

Order matters: the first two are what most people see. Images are in
[images/](./images/), 1280×800.

| # | File | Caption (Firefox) |
| - | ---- | ----------------- |
| 1 | `shot-1-pop.png` | Balloons float up on any website. Click one to pop it. |
| 2 | `shot-2-collect.png` | Find the rare balloons: gold, disco, ghost and more. |
| 3 | `shot-3-leaderboard.png` | Climb the leaderboard, then challenge a friend. |
| 4 | `shot-4-party.png` **[parties]** | Start a party and pop together with friends. |
| 5 | `shot-5-control.png` | Snooze balloons any time. No sign-up, no ads. |

Chrome takes at most 5 screenshots. Until parties are released, upload 1, 2, 3
and 5.

## Store icon

The game's red balloon on a sky tile. The extension's own icons in
`resources/icons` use the same tile, with a thicker balloon at 16, 24 and
32 px so it stays readable in the toolbar.

- **Chrome:** `icon-chrome-128.png`, 128×128 with the tile in the middle
  96×96 and 16 px of transparent space around it.
- **Firefox:** `icon-firefox-128.png`, 128×128, the tile filling the square.
- `icon-512.png`: the same at 512×512, for YouTube, Discord or social profiles.

## Promo tiles (Chrome)

- Small tile, 440×280: `tile-small.png`
- Marquee, 1400×560: `tile-marquee.png` (only used if Chrome features the
  extension)

## Category and tags

- **Chrome category:** Games. Check that this is still a category in the
  dashboard; otherwise pick the closest "fun" or "entertainment" category.
- **Firefox categories:** Games & Entertainment only. Remove "Appearance" and
  "Social & Communication": they put Pop-a-loon next to add-ons people did not
  come for.
- **Firefox tags:** remove the current ones (container, facebook, google, mp3,
  reddit, social media, twitter, word counter, youtube). None describe
  Pop-a-loon, and a visitor who searched for an mp3 or word-counter add-on
  leaves straight away. Firefox only offers tags from a fixed list: add one
  only if it really describes a game; no tags is better than wrong ones.

## Links

- Homepage: `https://github.com/SimonStnn/pop-a-loon#readme`
- Support: `https://github.com/SimonStnn/pop-a-loon/issues`
- Privacy policy: `https://github.com/SimonStnn/pop-a-loon/blob/main/PRIVACY.md`
