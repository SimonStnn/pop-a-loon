---
version: 1
last_updated: 2026-12-29
url: https://github.com/SimonStnn/pop-a-loon/blob/main/PRIVACY.md
contact: https://discord.gg/gw5zeYScfq
---

# Pop-a-loon — Privacy Policy

## Summary

Pop-a-loon is a browser game extension: it floats balloons over the pages you
visit and counts how many you pop. You do not need an account or an email
address to play. The extension processes anonymous gameplay data so it can keep
your score in sync and show the leaderboard, and you may optionally choose a
public username. It does not collect or transmit your browsing history, page
URLs, passwords, or webpage content.

## What the extension does and why it needs broad permissions

To draw balloons on every page you visit, the extension requests host
permissions for all `http://`/`https://` websites
(`"host_permissions": ["https://*/*", "http://*/*"]`). This is required only to
inject and animate a balloon on the page. It also requests the `storage`,
`alarms`, `idle`, and `scripting` permissions.

With these permissions the extension:

- does **not** collect or transmit page content such as text, HTML, or form
  input,
- checks only whether a fullscreen video is playing, so it can avoid spawning a
  balloon over it when the "fullscreen video" setting is disabled. This check
  stays in your browser and is not transmitted,
- does **not** track which websites you visit,
- does **not** sell or share data with third parties, except where your browser
  syncs extension data through your own browser account (see "Data storage and
  retention" below),
- contains no ads and no analytics SDKs.

The `storage` permission saves your settings and anonymous progress; `alarms`
schedules the next balloon; `idle` avoids spawning while you are away; and
`scripting` injects the balloon.

## Your consent

After you install Pop-a-loon, the welcome page says what is stored and asks you
to agree. Until you do, the extension creates no account, shows no balloons and
sends nothing to the backend. You can also agree later in the extension popup.
If you delete your account, you are asked again before a new one is made.
Accounts that existed before this step was added keep working.

Firefox (version 140 and later) also lists two kinds of data when you install:

- **authentication information**: the anonymous account and its token, the
  optional username and the recovery code;
- **website activity**: your clicks on balloons. Other clicks, and the website
  the balloon was on, are not collected.

## Limited Use of user data

Pop-a-loon's use of information it receives through browser APIs follows the
[Limited Use requirements](https://developer.chrome.com/docs/webstore/program-policies/limited-use)
of the Chrome Web Store User Data Policy. User data is used only to run the game:
to keep your score, show the leaderboard and parties, and prevent abuse. It is
not sold, not used for advertising and not used to judge creditworthiness.

## What we do NOT collect

- Your name, address, phone number, contacts, precise location, or email
  address. None of these are required, and the extension does not ask for them.
- Password-based accounts or login credentials. The extension creates an
  anonymous account with a random token instead.
- Browsing history, visited URLs, or webpage content.
- Health, financial, communications, or location data.

## What anonymous data is processed

Pop-a-loon can be used fully anonymously. Anonymous data is synced with the
backend service at `https://pop-a-loon.stijnen.be`; no cookies are used for
tracking. Once the anonymous account has been created, requests to the backend
carry its access token in an HTTP header. To keep your pop count, stats, and
leaderboard position in sync across browsers, the extension creates an
**anonymous account**: a randomly generated user ID and an access token stored
in your browser's extension storage. No sign-up, email, or name is required.

Data processed:

1. **Pseudonymous ID / token** — a random user ID and token identify your
   installation for syncing and the leaderboard. They are not linked to your
   real-world identity, although setting an optional username publicly links
   that ID to the username you choose.
2. **Gameplay data** — the number of balloons popped, broken down by balloon
   type, with timestamps (used for your stats, graphs, and the leaderboard).
3. **Optional username** — you may choose a public username, which is shown on
   the leaderboard. It is optional and self-provided, and you can change or
   remove it at any time in the extension popup (**Settings → Account**).
   Removing it takes you off the leaderboard but keeps your account.
4. **Spawn scheduling data** — a one-time "spawn token" and balloon type are
   exchanged with the backend so pops are counted server-side. Spawn tokens are
   single-use and expire.
5. **Transient IP addresses** — the backend uses IP addresses temporarily for
   rate limiting and abuse prevention (for example, limiting account creation
   and recovery attempts). IP addresses are **not** stored in the application
   database. Like any web service, standard infrastructure logs may transiently
   record request metadata, including requested URLs and IP addresses.
6. **Optional party membership** — if you create or join a party, the backend
   stores the party's name, its invite code and who the host is. On your
   account it stores which party you are in and when you joined, and when you
   last left a party, to enforce the 24-hour wait before joining another. Each
   pop you make while in a party records that party. Your username and
   your pops for the party in the current week are shown to the other members
   of that party only. Other players outside the party never see who is in it.
   Joining requires a username.

## Data storage and retention

- **Browser sync storage** (`storage.sync`): settings, account state, the
  anonymous token, your profile and count, and the snooze end time. If browser
  sync is enabled in your browser, this storage area can be synced through your
  own browser account (for example, a Google or Mozilla account). That sync is
  provided by your browser vendor and is subject to their privacy policy;
  Pop-a-loon does not control it.
- **Local extension storage** (`storage.local`): the pending spawn schedule, a
  pending recovery code, and debug logging preferences. This stays on this
  device and is not synced by the browser. Both storage areas are removed when
  you uninstall the extension.
- **On the backend**: the anonymous user record, pop counts, and pop history
  (user ID + balloon type + timestamp). An optional username and a hashed
  recovery code are stored only if you set them. Pops you made in a party keep
  the party they were made in, also after you leave it. Backend account data is
  retained for as long as your account exists. Deleting your account removes
  your profile and personal counts; individual pop records are retained in
  de-identified form and keep feeding the global statistics and pop history.

## Deleting your data

You can delete your account at any time in the extension popup (**Settings →
Account → Delete account**), which calls `DELETE /user`. Anonymous accounts
confirm by typing `DELETE`; accounts with a username confirm by entering that
username.
Deleting removes your profile, your personal pop count, pending spawn tokens,
and the extension's saved account data, including the local spawn schedule and
any pending recovery code. It also removes you from your party; if you were the
host, the member who joined first becomes host. Individual pop records (balloon type + timestamp,
and the party for pops made in a party)
are retained in de-identified form — the account is deleted, so they can no
longer be linked to you — and continue to count toward the global statistics
and global pop history, which therefore never change retroactively. Uninstalling
the extension clears the remaining local data in your browser, but it does not
delete the backend account — use Delete account first.

## Children's privacy

Pop-a-loon does not require an account, an email address, or any personal
details to play. We do not knowingly collect personal information from children
beyond the optional public username described above. If you believe a child has
provided personal information, please contact us privately, as described
below.

## Changes to this policy

If this policy changes, the updated version will be published at this same URL
with a new "Last updated" date.

## Contact

Pop-a-loon is operated by Simon Stijnen, an individual developer.

- **Private questions**, for example about your own data: join our
  [Discord server](https://discord.gg/gw5zeYScfq) and send the server owner a
  private message. Please don't post personal details in a channel.
- **General questions** about this policy: open an issue at
  https://github.com/SimonStnn/pop-a-loon/issues. Issues are public.
