# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary: the casual player.** They browse as they always do, pop a balloon
now and then, and open the popup briefly from the toolbar to see their score or
their place.

Other people use the same popup, but do not lead decisions: competitive players
who follow the leaderboard and rare balloons, groups of friends in a party, and
new players who just installed the extension.

## Product Purpose

Pop-a-loon is a free browser game. Balloons float up over the websites a player
visits; popping them raises their score.

The game itself happens on web pages. The popup is where the pops add up to
something: the total, the leaderboard, the discovered balloons, the history and
the party.

**Success for the popup:** it gives players a reason to come back. A player who
opens it sees progress (score, rank, discoveries) and keeps playing.

## Positioning

The game comes to the player: balloons appear on whatever website they are
already on, so there is no separate place to go and play. No sign-up, no email
address and no ads.

## Operating Context

- Opened from the toolbar icon in Chrome or Firefox, usually for a short look.
  The icon can show the pop count as a badge.
- Closes as soon as it loses focus. Anything half-finished must survive that,
  or be done in one step. This is why the popup does not use the native share
  sheet, and why a new recovery code stays visible until the player confirms
  they saved it.
- The first pop happens on the separate welcome page, which opens after a new
  installation and reuses popup components.

## Capabilities and Constraints

What the popup does today:

- **Home:** total number of balloons popped, updated live. Below it the player's
  place this month between the players next to them, a goal against their own
  last week, and their streak in days. Only the place needs a username.
- **Leaderboard:** all-time and monthly, the player's own rank, and "Challenge a
  friend". A username is needed to appear on it.
- **Party:** create or join with an invite code, a shared weekly score and each
  member's share. The host can rename the party, remove members and make a new
  code. Joining requires a username. From version 1.27.0 also a weekly goal, a
  feed, a party league and a dialog to share the invite.
- **History:** pops over time, for the player or for everyone.
- **Discovered balloons:** every balloon type with its pop count; types not
  popped yet are shown as unknown.
- **Settings:** snooze, pop volume, spawn rate, full-screen video spawn, pop
  count on the icon; username, recovery code, account recovery and deletion.
- **Header messages:** one message at a time, the most important first. Only
  reminders can be dismissed.
- **Developer info:** hidden from regular players.

Constraints:

- **All existing features stay.** Pages and features may be reorganised, but
  not removed.
- **No new dependencies.** Reuse the existing components and keep the build
  small.
- The popup is 398 px wide and at most 600 px high. Browsers do not allow it to
  grow beyond that height.
- Chrome and Firefox are both supported from the same code.
- Scores, leaderboard, party and history come from the backend, so every page
  that uses them needs a loading, an empty and an unavailable state.
- Accounts are anonymous. Without a recovery code, a player who loses their
  browser data loses their account.

Terminology: balloon, pop, discovered balloons, snooze, spawn rate, party, host,
invite code, recovery code.

Undecided:

- Whether the popup will be translated. It is in English today.
- Whether an accessibility standard applies (see below).

## Brand Commitments

- The name is **Pop-a-loon**.
- A game people choose to play, never an interruption. No copy about being
  distracted, procrastinating or being disturbed while working.
- Copy is light and cheerful, in plain words.
- Nothing may look cheap, effects included.
- The balloon artwork and pop sounds in `resources/balloons/` and the icons in
  `resources/icons/` are the existing assets.

## Evidence on Hand

- Balloon artwork and sounds: `resources/balloons/`
- Store screenshots with made-up data: `docs/store/images/`
- Store copy in English and Dutch: `docs/store/listing-en.md`,
  `docs/store/listing-nl.md`
- Privacy facts: `PRIVACY.md`
- Real-life feedback that new players did not understand what the extension does
  after installing it: `docs/proposals/onboarding.md`

Not available, so never invent it: usage figures for the popup, user research,
testimonials and press. Do not use real players' usernames in images or
examples.

## Product Principles

1. **Show progress first.** Each visit should tell players something about how
   far they have come or what is next.
2. **Made for a glance.** The casual player gets the point without searching or
   reading instructions.
3. **The player is in control.** Snoozing and turning things down stays easy to
   find; it never feels like a punishment or a hidden option.
4. **Playing is enough.** Username, party and challenges are invitations, not
   requirements.
5. **Be honest about data.** Say plainly what is public, what is stored and what
   cannot be undone.

## Accessibility & Inclusion

No standard has been set. The current code already uses accessible names, linked
labels and errors, and checked contrast for destructive actions; do not go below
that level.
