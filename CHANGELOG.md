# Changelog

## 0.19.4 — 2026-12-25

Newer Claude among the suggested models, and fixed dependencies.

### Models
- Claude Sonnet 5.6 replaces 5.5 in the digest model suggestions and as the hosted server's default digest fallback. Android 1.0.6 does the same.

### Security
- Fixed the known vulnerabilities in ws, vite, source-map-js and domutils.
- Android 1.0.6 updates Guava to 33.7.2 (CVE-2026-102554).

## 0.19.3 — 2026-12-24

People you follow no longer go missing because of one broken entry.

### Feed
- One malformed key in a follow list made relays refuse the request for up to 200 people at once, so their notes were missing. Broken entries are now skipped. The same goes for quoted, boosted and liked notes. Android 1.0.5 does the same.

### Models
- A provider that ends its lines with CRLF, or closes without a blank line after the last piece, no longer gives an empty digest.
- The default DeepSeek model is deepseek-v4-1-flash-1214.

## 0.19.2 — 2026-10-15

Reader feedback: a quote of a long note filled the screen.

### Feed
- A quoted note (a quote with little or no text of its own reads like a repost) now shows its first twelve lines with Read more, like a long note does. The note sheet still shows all of it. Android 1.0.4 does the same.

### Digest
- The host reacts again. The faithfulness rules still require attribution and nothing the notes don't say, but no longer demand a sentence for every note or forbid the host's own take; weak notes can be skipped. Contested political and legal questions are reported without taking a side.

## 0.19.1 — 2026-10-14

Reader feedback: the model settings now read in the order you use them.

### Settings
- Model: Load model list comes before Model (scoring), and Test model connection comes after it, with its own status line. Testing without a key or a model says what is missing instead of failing the request. Android 1.0.3 has the same order.

## 0.19.0 — 2026-10-12

Notes read better, and a slow or dead relay no longer hides what the others
sent. The hosted server gets the relay and digest fixes through the shared
library; no API changes, so the web app and the server can be deployed in
either order.

### Feed
- Light markdown in notes: **bold**, *italic*, `code`, ~~strike~~, # headings, bullets and [label](url) links. snake_case and lone asterisks stay as written.
- A long note shows its first twelve lines in the feed with Read more; the note sheet always shows all of it.
- Changing the feed order redraws the ranking on screen, status line included.

### Relays and models
- One relay that answered slowly made a query return nothing, even when the others had answered; that hid likes from learning. The live relays' answers are kept now.
- A digest whose model sends nothing before the first word is retried, up to three times.
- Update learned taste says when the model failed, instead of "No likes to learn from yet".

## 0.18.0 — 2026-10-05

Fixes from a second review of 0.17.0, a visible line for hosted rankings, and a
shorter first setup. Deploy the hosted server before the web app: the app polls
the new `GET /feed/progress`. The server migrates `learned.processed_reactions`
to MEDIUMTEXT on MariaDB and adds two indexes on start.

### Hosted
- Rankings wait in a visible line: two score at once, the rest in order, and the app says how many are ahead, then "Ranking n of m new notes". Runs whose scores are all cached skip the line. A first ranking that meets a full server counts down and tries again by itself.
- Charged only for real work: not when the server answers busy, and not again for a result another request just paid for. A timeout while voicing a digest still saves and sends its text.
- A restart releases its own unfinished jobs at once instead of blocking readers for ten minutes.
- Rankings from cached scores carry author names again; one bad scoring batch no longer fails the whole run.
- Learning reads only the newest likes on a first run and never catches up further than 30 days.

### App
- First BYOK setup shows only your identity, your words and the model connection; everything else waits behind Show all settings.
- An Undo toast closes at your next action elsewhere and answers Cmd/Ctrl+Z; Undo works over open sheets and only ever undoes its own action, for the account that made it.
- A more/less rule removed on one device stays removed on the others.
- Updates can no longer be held back for good by a paused player, and Reload now always reloads; a new service worker takes over without closing every tab.
- Storage failures (such as iOS dropping the database of a backgrounded app) no longer break sign-out, auto-refresh or Clear this device, and Clear this device also resets the app's other open tabs.
- Keyboard: focus stays near a hidden note, the skip link no longer switches tabs, and view headings show no stray focus ring.

## 0.17.0 — 2026-10-05

A release built from a full usability, performance and resource audit. Deploy
the hosted server before the web app: the app sends settings (`digestMinutes`,
`feedback`) that an older server rejects.

### Reading and ranking
- Relevance caches are scoped to the ranking context and identity; failed scores read "Not ranked yet" and sort behind real ones; digests no longer spend slots on duplicate boosts.
- The feed updates cards in place while ranking (loaded media and focus survive), shows 50 notes at a time, keeps your reading order while you scroll, and says how many posts were ranked, from which window and in which order.
- New arrivals first by default, best match first as an option. Why this? opens a note at its explanation.
- Private feedback from a note's menu: More like this, Less like this, Hide, Hide a person's notes, Save for later, each with Undo. More/less steers future rankings in both modes. Learned taste can be inspected and reset.
- Turning off "Learn from my likes" now ignores learned taste everywhere, including BYOK digests.

### Digests and listening
- Target length (about 3, 6 or 10 minutes) now reaches the writer.
- Download MP3, and the newest three digests kept offline (up to 30 MB).
- Daily delivery is offered once, after a first real listen, and never turned on otherwise; the Digests tab says whether it is on and when the next one is.
- "Which app reads your DMs?" replaces the protocol question; unknown clients get DMs that Primal, Damus and modern apps all read. Short voice samples for the recommended voices.
- A digest whose DM did not go through is shown as ready, resent for six hours in its original format, and no longer blocks a new day's digest.

### Setup and recovery
- "Try without an API key" or "Use my own model"; landing buttons open the chosen mode. BYOK setup lists the three essentials and validates them; local models need no key.
- Visible, retryable errors; storage failures no longer block entry; updates wait while you edit, play, pay or publish.

### Privacy and data
- Feeds, digests and scores live in IndexedDB per identity; switching accounts never shows the previous one's data.
- Tune explains what is kept where. Export settings (no secrets unless asked), disconnect signer, clear this device; hosted accounts can download or delete what the server keeps.
- Images keep their proportions and descriptions; Tap to load remote media withholds images and avatars until asked.
- The app shell has a Content-Security-Policy.

### Server and operations
- Shared provider budget, durable digest jobs and DM outbox, lighter polling (summary lists, ETag/304, `since`), bounded caches, daily retention for operational records, and one log line per run with phase times.
