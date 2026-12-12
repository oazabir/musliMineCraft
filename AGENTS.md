# AGENTS.md

musliMineCraft: educational, Islamic-themed voxel block-building game for children (phones, tablets, desktop).
One offline HTML file. Raw WebGL 1 + plain JS. No libraries, no bundler, no npm.
Repo: github.com/oazabir/musliMineCraft. Live: https://oazabir.github.io/musliMineCraft/ (landing page) and https://oazabir.github.io/musliMineCraft/musliMineCraft.html (the game). Branch: `main`.
Licence: CC BY-NC-SA 4.0 (no commercial use). Copyright Omar Al Zabir.

## Layout
- `src/` source parts. `dist/musliMineCraft.html` is the built game (committed).
- `landing/` the marketing front page (`index.html` + `assets/`), published as the site root. Its Play links point at `musliMineCraft.html`, the game next to it, so the game's own welcome screen still comes first.
- `build.sh` joins parts in a fixed order (list is in the script). Needs only bash + awk.
- `tests/e2e/` Playwright (Python, pytest) end-to-end suite. `docs/screenshots/` README images.
- `.github/workflows/`: `e2e.yml` (dist-up-to-date check + the suite as 4 shards on 4 runners), `pages.yml` (build + deploy on push to `main`; `landing/` becomes the site root, the game becomes `musliMineCraft.html`).

## Architecture
- All JS parts are concatenated into ONE script, one global scope, `'use strict'`. No modules, no imports.
- Part order = dependency order. `let`/`const` used before their line runs is a TDZ error. Put new code in the part that owns the concern.
- Parts: `2-core` constants/blocks/atlas; `3a-world` terrain (pure function of seed); `3a2-museum`; `3b-chunks` chunk manager + mesher; `3-gl` renderer/sky; `4-play` player/physics/ray; `4b-bots` six builder bots; `5-game` state/missions/sound; `5b-museum-ui`; `5c-save` IndexedDB + localStorage + public API; `5d-prison` Open Air Prison island: people, drone attacks, shelters, scoring; `5e-places` place names, signposts (`B.SIGN`, one per 56x56 cell via `signCell`, built in `genChunk` by `genSigns`; the fixed `START_SIGN` is 2 blocks tall and lists `START_PL`), quests + `flyTo`; the Saee gallery east of the Kaaba (`haramSaee`, the place `saeePlace`); `5f-portals` stargate gates (`PORT`; size via `PS`; gates at a place stand beside it, never on its entrance path; pads by `genPortals`, drawn each frame by `portalDraw` into their own buffers, jump in `tpStep`, Web Audio sounds in `psfx`/`portalHum`, `talbiyyahTick` hums the Talbiyyah by the Kaaba); `5g-turret`; `5h-net` command console (`/share`, `/join`, `/players`, `/endstream`, `/leave`), world slots + worlds list, serverless WebRTC lobby; `6-quiz`; `7-ui` modals/HUD/input/loader/main loop; `1-head.html` CSS + welcome overlay; `8-tail.html` boot.
- Worlds: `localStorage musliMineCraft_worlds_v1` (registry: id, name, stars, mission, blocks) and `musliMineCraft_active_v1` (open world). The open world lives in the normal stores; every other world is a snapshot `{prog,ed,bed}` in IndexedDB store `w` (or `musliMineCraft_w_<id>` in localStorage when IndexedDB is unavailable). Switching snapshots the open world, installs the target and reloads.
- Multiplayer: host authoritative, browser-to-browser over one WebRTC data channel per guest, manual signalling (`/share` invite code, guest returns a reply code, host `/join`). Every `/share` opens one more invite lane (`NET.lanes`, at most `NET_MAX` = 8 waiting), and each code carries its lane byte, so the host can pair any number of reply codes with the invite they answer; a reply for a lane that is not open is refused with a message. There is no lobby code: the two codes are the whole handshake. They are kept short (`netPack`/`netUnpack`, prefix `MM2.`, ~200 characters) by packing only the facts that differ (ufrag, pwd, sha-256 fingerprint, setup role, lane, candidates) and rebuilding a canonical SDP on the far side (`netSdpBuild`); an SDP the packer cannot read falls back to the old `MMC1.` JSON code, which still decodes. Every `/share` also shows the invite as a `#join=` link (`netLink`) and, where the browser has one, a **Share** button that opens the share sheet; opening the link pre-fills the join card, and `netCodeText` accepts a paste that carries stray spaces, line breaks or the whole link. Never add a signalling server for this. Remote players are eased towards their last packet every frame (`netEase`, called by `netTick` before the send throttle `NET_SEND`), and their legs swing while they move, so figures look smooth at the ~14 Hz update rate. The guest rebuilds the terrain from the seed and receives only edits; it never saves, and `netGuest()` keeps `queueSave`/`saveNow` away. `/endstream` tells the guests ("The host has cancelled the game") and leaves the host playing alone.
- The loader picture (`#wshot` in `1-head.html`) is an inline base64 JPEG: top 800 px of `docs/screenshots/builder-bots-working.png` at 540 px wide, quality 48. Keep it small; it fades out when the live panorama starts.
- Game code sits in `<script type="text/plain" id="game">` and is evaluated after two animation frames, so the welcome screen paints first.
- Open Air Prison (`GZ` in `2-core`, `gzD` = signed distance to its edge, `gzSea` = to the open sea east of it, `gzWall` = the wall on its land sides with the Rafah Crossing gate `RAFAH`, built in `genChunk`): terrain shaped in `raw()`, no landmarks/palms/builder sites there. Shelter spot = floor cell with a solid block 2..8 above; one person per spot. Simulated only within `GZ_ACT` blocks. Hooks `__prison`, `__prisonStep`, `__prisonRaid`, `__prisonBoom`. It is called the Open Air Prison everywhere (game text, comments, docs, tests).
- World: 2048 x 2048 blocks, 16x16 chunks, streamed. Edits stored per chunk (IndexedDB), progress in localStorage.
- Quality is adaptive (`adapt`). Must run on low-end Android.
- Public API `window.musliMineCraft` (`exportSave`, `importSave`, `onSave`, `version`), postMessage types `musliMineCraft:save|import`. Documented in the head comment of `1-head.html` and `README.md`.
- The only network traffic allowed: `EXHIBIT_PHOTOS` in `5b-museum-ui.js` (optional museum photos, hot-linked) and the multiplayer lobby in `5h-net.js` (a WebRTC peer connection plus one public STUN server in `NET_STUN` for the address lookup). No game server, no analytics.

## Build rules (read before editing JS)
- `./build.sh` drops blank lines and full-line `//` and one-line `/* */` comments, and trims every line. Do not rely on indentation, blank lines or comment-looking lines inside template literals or multi-line strings.
- CSS in `1-head.html` has its newlines removed: no `//` comments, end every rule with `;` or `}`.
- Edit `src/` only. NEVER hand-edit `dist/`. After any `src/` change run `./build.sh` and commit `dist/musliMineCraft.html` with it. CI fails if dist is stale.
- Output must be identical on macOS and Linux awk. Keep `build.sh` POSIX-awk only (no NUL record separator, no gawk extensions).

## Coding rules
- Terse, dense style matching the surrounding code. Short comments for the non-obvious why only.
- No new dependencies, no build tools, no network requests, no analytics, no external fonts or CDNs.
- Mobile first: touch must always work (joystick, tap, drag-look). Desktop adds keyboard + mouse + pointer lock.
- Pointer lock: any modal must release it; never re-capture while a card is open; Esc must stay released (`wantLock`/`relock` in `7-ui.js`). A hint shows while locked.
- Save format is versioned. Changing stored data needs a migration and a test. Existing saves must keep loading. A save without a worlds registry becomes world 1 (`w1`).
- Child-safe: no ads, tracking, chat, links out, gore or deaths. Drone attacks show explosions, but people are only knocked down and get up. Islamic content must be accurate and respectful; keep the museum credits.
- Keep a11y basics: labels on buttons, readable at 360x740 up to 1280x720, safe-area insets.
- Test hooks are `window.__*` (`__tp`, `__stepBots`, `__find`, `__stats`, `__con`, `__cmd`, `__worlds`, `__net`, `__netSim`, `__netFeed`, ...). Tests depend on them: do not rename or remove.

## Testing
```bash
pip install -r tests/e2e/requirements.txt && python -m playwright install chromium
cd tests/e2e && pytest -q            # all, ~25 min on one machine, ~7 min as 4 shards
SLOW=1 pytest -q                     # slow machine (CI uses this)
E2E_SHARD=2/4 pytest -q              # one quarter (conftest.py; CI runs 1/4 .. 4/4 on 4 runners)
pytest -k Bots                       # one group; HEADED=1 to watch
GAME_URL=https://... pytest -k Startup   # test a deployed build
```
- Tests boot the game with `?e2e=fast` (`E2E_FAST` in `7-ui.js`): the Play button appears as soon as the spawn ring is built, the menu panorama is skipped, graphics stay Low and Play lands at once. Booting is most of a test's run time, so keep new tests on it; a test about the welcome screen, the live panorama or the menu (`__wm`, `wset`, `wtip`, the `live` class) passes `menu=True` and boots the real way, and so does a test that measures the High graphics setting, which the test boot pins to Low.
- Fresh browser context per test. Every test fails on any console error or uncaught exception.
- No sleeps: poll a condition with a timeout and say expected vs observed. Move game time with the game's own hooks.
- Desktop pointer lock is rejected in headless Chromium; tests use the no-lock fallback. Real mouse-look is verified by hand.
- New behaviour needs a test in `tests/e2e/test_musliMineCraft.py`. Keep the title/name assertions in sync with `GAME` in `2-core.js`.
- No JS linter or typechecker is configured. Minimum check: `for f in src/*.js; do node --check "$f"; done`. Python: `ruff check --isolated --select E9,F tests/e2e`. Shell: `shellcheck build.sh`.

## Git and release
- Work on `main`, small commits, imperative subject. Commit `src/` + rebuilt `dist/` together.
- Push to `main` triggers `pages.yml` (deploy) and `e2e.yml`. Pages source is "GitHub Actions". Verify the live URL after a push.
- Never force-push `main`. Never commit secrets, `node_modules`, venvs, `test-results/`.

## Changelog
- Every new feature or change appends an entry to the end of `CHANGELOG.md`, in the same commit as the change. Never rewrite old entries; add a new one that refers back.
- Entry shape (copy the last entry):
  - `## YYYY-MM-DD: <short title>` (commit subject or close to it)
  - `Keywords:` comma-separated, lower-case grep words: feature/place names, part files (`3a4-sail`), key functions/consts (`arabCell`, `LAGOON`), test names, user-visible terms. Be generous; they are how the next agent finds this context (`grep -n -i 'keywords:.*lagoon' CHANGELOG.md`).
  - `Context:` why: the request or bug, what was wrong, constraints found.
  - `Change:` what was done and where, decisions and trade-offs, tests added.
  - `Future:` known gaps, follow-ups, ideas, things to watch.
- Before changing an area, grep `CHANGELOG.md` for its keywords to pick up past context.

## Do
- Read the owning part and its neighbours before changing it. Reuse existing helpers.
- Run build + checks + the relevant test group before committing.
- Keep file names and storage keys stable. They now all use `musliMineCraft`.

## Don't
- Don't add a framework, bundler, TypeScript, npm packages or CDN scripts.
- Don't hand-edit `dist/`. Don't reformat unrelated code.
- Don't add network calls, remote assets or tracking.
- Don't break the embedding API, save format or `__*` test hooks without updating docs and tests.
- Don't swallow errors to make tests pass; tests treat console errors as failures.

## Testing & verification: minimum system resources

These rules exist because test runs were saturating the developer's PC's CPU and forcing a restart.
Follow them for every test, build check, e2e run and browser automation. When in doubt, be lighter.

### Non-negotiable
1. **One test process at a time.** Never run two suites, two browsers, or a suite plus a dev server
   with a file watcher at once. Wait for the previous run to exit (and its processes to die) first.
2. **Run everything at the lowest CPU priority.** On Windows use `start /LOW /B /WAIT <command>`
   (or PowerShell `Start-Process -Wait` with BelowNormal priority). On POSIX: `nice -n 19 ionice -c 3 <command>`.
3. **Bounded parallelism.** Playwright: `workers: 1`, `fullyParallel: false`. Jest/Vitest:
   `--maxWorkers=2` (1 for e2e). No `--shard` fan-out on a local machine.
4. **Headless only, one browser context at a time.** Chrome/Chromium headless with
   `--disable-gpu --disable-dev-shm-usage --disable-extensions --no-first-run --no-default-browser-check --js-flags=--max-old-space-size=1024`.
   Close the browser in a `finally`. Never leave a headless Chrome or chromedriver process behind.
5. **Time-box every run.** Hard timeout per suite (default 10 min; 15 min for a full e2e). On timeout,
   kill the tree and report the timeout as the result, do not retry more than once.
6. **Log to a file, not the console.** Redirect output to `tmp/logs/<name>.log` and read the tail.
7. **No busy loops, no polling faster than 250 ms**, no `--repeat-each`, no retry storms. `retries: 1` max.
8. **No screenshot/video/trace capture unless the step needs it.** If needed: `screenshot: only-on-failure`,
   `video: off`, `trace: off`. One screenshot at 1440x900, not a burst.
9. **Stop what you started.** Kill dev servers, watchers, mock servers and browsers at the end of the run
   and free the ports. Leave the machine as you found it.
10. **No watch-mode, no HMR dev server and no file watcher during a test run.**

### Before you start a heavy run
- Say in one line what you are about to run and roughly how long it should take.
- Check the machine is not already busy; if another agent or process is running tests, wait.
- Prefer the smallest check that proves the change: one unit test or one Playwright file over the whole
  suite. Run the full suite once, at the end, never in a loop.

### Reporting
Say what you ran, how long it took, the result, and confirm no processes or ports were left behind.
