---
title: Pop-a-loon Privacy Policy
type: privacy-policy
version: 1
last_updated: 2026-12-02
url: https://github.com/SimonStnn/pop-a-loon/blob/main/PRIVACY.md
collects_personal_data: false
requires_account: false
data_categories:
  - anonymous_id_token
  - gameplay_stats
  - optional_user_provided_username_email
  - transient_ip_rate_limiting
excluded:
  - browsing_history
  - page_content
  - urls
  - personal_information
permissions: [storage, alarms, idle, scripting]
host_permissions: ["https://*/*", "http://*/*"]
backend_base_url: https://pop-a-loon.stijnen.be/api
endpoints:
  - GET /status
  - GET /configuration
  - GET /configuration/spawn-token
  - POST /user/new
  - GET /user
  - GET /user/:id
  - POST /user/recovery-code
  - POST /auth/recover
  - PUT /user
  - DELETE /user
  - POST /user/count/increment
  - GET /leaderboard
  - GET /statistics
  - GET /statistics/history
  - GET /statistics/scores
data_deletion: DELETE /user via extension settings
contact: https://github.com/SimonStnn/pop-a-loon/issues
---

# Pop-a-loon — Privacy Policy

## Summary

Pop-a-loon is a browser game extension: it floats balloons over the pages you
visit and counts how many you pop. It **does not require an account, does not
collect personal information, and never reads, stores, or transmits your
browsing history, page URLs, passwords, or webpage content.**

## What the extension does and why it needs broad permissions

To draw balloons on every page you visit, the extension requests the host
permission for all `http://`/`https://` websites (`"host_permissions": ["https://*/*", "http://*/*"]`,
functionally `<all_urls>`). This is required only to inject and animate a
balloon on the page. The extension:

- does **not** read page text, HTML, URLs, or form input,
- does **not** track which websites you visit,
- does **not** sell or share any data with third parties,
- contains no ads and no analytics SDKs.

The extension also uses the `storage` permission (to save your settings and
anonymous progress), `alarms` (to schedule the next balloon), `idle` (to avoid
spawning while you're away), and `scripting` (to inject the balloon).

## What we do NOT collect

- Personal information (name, address, phone number, contacts, precise location)
- User accounts or login credentials
- Browsing history, visited URLs, or webpage content
- Health, financial, communications, or location data

## What anonymous data is processed

Pop-a-loon can be used fully anonymously. To keep your pop count, stats, and
leaderboard position in sync across browsers, the extension creates an
**anonymous account**: a randomly generated user ID and an access token stored
in your browser's extension storage. No sign-up, email, or name is required.

Data processed:

1. **Anonymous ID / token** — a random user ID and token identify your
   installation for syncing and the leaderboard. They are not linked to you
   personally.
2. **Gameplay data** — the number of balloons popped, broken down by balloon
   type, with timestamps (used for your stats, graphs, and the leaderboard).
3. **Optional username/email** — you can voluntarily set a username (shown on
   the leaderboard) or an email in the extension settings. These are optional,
   self-provided, and can be removed at any time.
4. **Spawn scheduling data** — a one-time "spawn token" and balloon type are
   exchanged with the backend so pops are counted server-side. Spawn tokens are
   single-use and expire.
5. **Transient IP addresses** — the backend uses IP addresses temporarily for
   rate limiting abuse prevention (e.g., limiting account creation and recovery
   attempts). IPs are processed in memory for a short window and are **not
   stored** in our database. Standard server/infrastructure logs may
   transiently record IP addresses like any other website.

## Backend API endpoints

The extension communicates with `https://pop-a-loon.stijnen.be/api`:

| Endpoints | Purpose |
| --- | --- |
| `GET /status`, `GET /configuration` | Check whether the service is available; fetch badge colors and spawn interval settings |
| `GET /configuration/spawn-token` | Request the next balloon schedule (sends your spawn-rate preference) |
| `POST /user/new`, `GET /user`, `GET /user/:id` | Create an anonymous account; your anonymous profile and pop count |
| `POST /user/recovery-code`, `POST /auth/recover` | Generate and use a recovery code for your anonymous account |
| `PUT /user`, `DELETE /user` | Optionally set your username/email (only if you enter them); permanently delete your account and all associated data |
| `POST /user/count/increment` | Record a popped balloon |
| `GET /leaderboard`, `GET /statistics`, `/statistics/history`, `/statistics/scores` | Global leaderboard and pop statistics |

All requests carry the anonymous token in an HTTP header. No cookies are used
for tracking.

## Data storage and retention

- **In your browser** (`storage.sync` / `storage.local`): settings, the
  anonymous token, your profile and count, snooze end time, and the pending
  spawn schedule. This data stays in your browser profile and is removed when
  you uninstall the extension.
- **On the backend**: the anonymous user record, pop counts, and pop history
  (user ID + balloon type + timestamp). Optional username/email and a hashed
  recovery code are stored only if you set them.

## Deleting your data

You can delete your account and all associated data at any time in the
extension popup (Settings → Delete user), which calls `DELETE /user`. Deleting
removes your profile, counts, and history from the backend. Uninstalling the
extension clears the local data in your browser.

## Children's privacy

Pop-a-loon does not knowingly collect personal information from anyone,
including children. The game is fully playable without providing any personal
data.

## Changes to this policy

If this policy changes, the updated version will be published at this same URL
with a new "Last updated" date.

## Contact

Questions about this policy? Open an issue at
https://github.com/SimonStnn/pop-a-loon/issues.
