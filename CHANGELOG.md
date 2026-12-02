# Changelog

Append-only log of what changed, why, and what is left. Newest at the bottom. See "Changelog" in `AGENTS.md` for the entry format.
Find context with: `grep -n -i 'keywords:.*<word>' CHANGELOG.md`.

## 2026-12-02: Fix garbled dots and dashes on the start screen and prayer bar
Keywords: mojibake, encoding, utf-8, middle dot, em dash, welcome, start screen, wsum, wbadge, startScreen, prayer bar, prayerStatus, showPrayer, 7-ui, 5f-portals, 3a8-hegra, test_continue_button_shows_a_summary_and_welcome_back, test_waqt_requires_stillness_and_penalizes_a_missed_prayer
Context: The welcome summary ("0 stars · Mission 1 · 4 blocks built"), the rank badge and the prayer bar showed runs like `ÃƒÆ'Ã¢â‚¬Å¡...` and `Â·`. The source files themselves held a `·` / `—` / `ç` that had been re-encoded as Latin-1 up to three times (introduced in an earlier landmark commit), so the bytes were wrong in `src/`, not in the HTML charset.
Change: Restored the real characters in `src/7-ui.js` (welcome summary, badge, prayer bar), `src/5f-portals.js` (photo credit line), `src/3a8-hegra.js` (comment) and two test strings. Tests now assert the exact summary/badge text and the exact prayer bar text.
Future: Any non-ASCII text should be checked after editing with tools that may re-encode. A quick guard: `grep -rn 'Â\|Ã\|â€' src tests` must print nothing.
