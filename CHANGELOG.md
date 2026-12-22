# Changelog

Append-only log of what changed, why, and what is left. Newest at the bottom. See "Changelog" in `AGENTS.md` for the entry format.
Find context with: `grep -n -i 'keywords:.*<word>' CHANGELOG.md`.

## 2026-12-02: Fix garbled dots and dashes on the start screen and prayer bar
Keywords: mojibake, encoding, utf-8, middle dot, em dash, welcome, start screen, wsum, wbadge, startScreen, prayer bar, prayerStatus, showPrayer, 7-ui, 5f-portals, 3a8-hegra, test_continue_button_shows_a_summary_and_welcome_back, test_waqt_requires_stillness_and_penalizes_a_missed_prayer
Context: The welcome summary ("0 stars · Mission 1 · 4 blocks built"), the rank badge and the prayer bar showed runs like `ÃƒÆ'Ã¢â‚¬Å¡...` and `Â·`. The source files themselves held a `·` / `—` / `ç` that had been re-encoded as Latin-1 up to three times (introduced in an earlier landmark commit), so the bytes were wrong in `src/`, not in the HTML charset.
Change: Restored the real characters in `src/7-ui.js` (welcome summary, badge, prayer bar), `src/5f-portals.js` (photo credit line), `src/3a8-hegra.js` (comment) and two test strings. Tests now assert the exact summary/badge text and the exact prayer bar text.
Future: Any non-ASCII text should be checked after editing with tools that may re-encode. A quick guard: `grep -rn 'Â\|Ã\|â€' src tests` must print nothing.

## 2026-12-02: Make the Burj Khalifa one tapering tower from the plaza to the spire
Keywords: burj khalifa, burj, 3a3-burj, burjIn, burjCell, burjMat, BURJ_SHELL, BURJ_BODY, BURJ_SKY_HEIGHT, BURJ_ROOMS, BURJ_WINGS, setback, spire, y-plan, towerShell, summitDeck, drawUpperTowers, upperTowerSolid, upperTowerMeshes, tower mesh, back-face culling, polygon offset, 3-gl, silBurjKhalifa, FEATURED_LMS, LMT, lift, At the Top, test_burj_khalifa_is_one_tapering_tower_from_the_ground_to_the_spire
Context: The tower looked like a dark glass block floating on a separate pale building. Cause: the lower 63 blocks were terrain blocks at a 2x scale (`burjBlock`, `BURJ_MASS`) and everything above was a separate box mesh (`burjUpper`) with wider wings and other colours; the block part also fades into terrain fog at ~40 blocks while the mesh does not. It was also a needle (36 wide, 630 tall).
Change: One shape function `burjIn(x,y,z)` (Y plan: round core + three wings, 27 setbacks spiralling every 12 blocks from y 24, crown, 1x1 spire) drives both the blocks (`burjCell`, up to l.h=63: plaza, pools, lobby, two At the Top decks, lift core and landings) and the exterior mesh. New generic `towerShell(spec)` in `3-gl.js` builds one mesh from a cell function (-1 outside, 0 inside air, else block id): outward faces only toward -1 cells, merged vertically per column and along rows for roofs, pushed 0.02 out plus polygon offset over the coplanar blocks, drawn with back-face culling so rooms seen from inside show their own blocks (glass stays see-through). Collision above l.h comes from the same cells (`levels`). Footprint widened to hx 23 / hz 27, summit lowered 630 -> 480, tower moved 6 blocks north (dz -116) to clear the caravanserai. Mesh shrank from 210k to ~18k vertices. Burj Al Arab still uses the old box path (`towerBoxes`) in this commit. Test: no level overhangs the one below, mesh spans plaza to summit, block facade = mesh material.
Future: Facade is flat colour per face (no reflections, no night lighting: progC ignores ambient, like bots). Players can break facade blocks but the mesh still covers them from outside. Mesh is not drawn beyond 570 blocks; the silhouette boxes are a rough stand-in. Local lobby WebRTC tests fail on this Mac before and after (pre-existing).

## 2026-12-02: Make the Burj Al Arab one white sail on its own island
Keywords: burj al arab, sail, hotel, 3a4-sail, arabIn, arabCell, arabMat, arabFront, arabMast, arabLounge, ARAB_SHELL, ARAB_PAD, ARAB_LOUNGE, ARAB_BODY, ARAB_LIFT, helipad, HELI, HELI_HOME, skyview lounge, causeway, island, lagoon, LAGOON, raw, colInfo, apron, levelling, terrain, sea, FEATURED_LMS, orientation o:2, towerShell, silBurjAlArab, 5h-lifts, test_burj_al_arab_is_one_sail_on_an_island_in_the_sea_with_a_causeway
Context: The hotel's base (blocks, y 0..31, stepped tables `BAA_W`/`BAA_EDGE`) and its upper part (box mesh `arabUpper`, y 20..112) were two different shapes and colours, so it read as a tower on another building. It also stood on dry desert 6-12 blocks above sea level with a small pond; the real hotel is on an island in the sea joined to the shore by a road. Fixed landmarks are levelled to their base height plus a 16-block apron in `colInfo`, which would fill any lagoon back in.
Change: One volume `arabIn` (a V of two wings from the mast at the back, closed by a curved fabric sail at the front that recedes with height) drives the blocks (up to l.h, now 63) and the shared `towerShell` mesh (to the mast summit at 112). Facade: white mast and sail front, blue glass wings with white X-braced trusses. Helipad moved up to y 58 (stop 59), Skyview lounge to y 54 (stop 55), about 60% of the height as on the real building; a white strut holds the pad. Terrain: `LAGOON` in `2-core`, shaped in `raw()` (low island, ring of sea, beach, flat shore at the causeway height); `colInfo` no longer levels the sail. Landmark is hx 18 / hz 42 with o:2, so the straight causeway runs north to dry land, away from the Open Air Prison; the entrance porch sits at its island end. Removed `arabUpper`, `towerBoxes`, `burjArabLiftBlock`. Test: no overhang in the body, mesh spans island to mast, sea all round the island, causeway over water to dry land.
Future: The sail is voxel-stepped; no night lighting on the mesh. The return gate for the hotel sits at its corner offset (south-east, on land). Random landmarks avoid only the landmark box plus margin, not the whole lagoon; `makeLm` rejects wet sites, so this has been fine.

## 2026-12-02: Make ground, water, brick and masjid stone textures more realistic
Keywords: textures, tiles, atlas, ATS, paint, paintHi, tileable noise, grass, GTOP, GSIDE, dirt, DIRT, water, WATER, brick, MUD, stone, STONE, sand, SAND, sandstone, STOP, SSIDE, marble, MARBLE, ARCH, LIME, LIMEP, PATH, setts, ashlar, glazed tiles, BLUE, GREEN, TURQ, star tile, masjid, mosque, GHOST_COL, hotbar icons, sparkle shader, 2-core, 3-gl, 7-ui
Context: The user asked for more realistic tiles, especially grass, water, brick, ground and the stone used in masjids. The atlas was 16x16 texels per tile with flat, noisy colour, too coarse for mortar lines, veins or tile patterns.
Change: The atlas is now `ATS=32` texels per tile (8x8 tiles, 256x256). Older painters still draw at 16 and are doubled by `paint`; the new `paintHi` painters use periodic (seamless) value noise: grass top with blades and clumps, grass side with a ragged turf edge over dirt, dirt with pebbles, translucent water with ripples (alpha 170), mud brick in running bond with mortar, stone and sandstone blocks, sand ripples, marble with veins, ashlar for ARCH and LIME, carved LIMEP, PATH setts, glazed BLUE/GREEN/TURQ tiles with an eight-point star. The water sparkle in the shader and the hotbar icons in `7-ui` read `ATS` instead of a hard-coded 16. Atlas is still generated in code (no image files, no network).
Future: Leaves, wood, gold, carpet and the other older tiles still use the doubled 16-texel designs and could get `paintHi` versions. Mip-mapping is off, so the finer detail shimmers a little at a distance on some GPUs; watch low-end Android. Water has no normal map or reflection.

## 2026-12-02: Join the Open Air Prison to the mainland with walls, the Rafah Crossing and open sea; stagger the drones
Keywords: open air prison, gaza, GZ, gzD, gzSea, gzCoast, gzWall, GZ_SEA, GZ_WALL, RAFAH, rafah crossing, wall, gate, sea, strip, raw, genChunk, signCell, sign title, updateSigns, drones, gzAddWave, wave, stagger, 2-core, 3a-world, 4b-bots, 5d-prison, 5e-places, 5f-portals, visitPrison, portal, GZ.clr, moat, test_the_prison_is_walled_on_its_land_sides_with_open_sea_to_the_east, test_the_rafah_crossing_gate_is_open_and_named_on_the_wall
Context: The user asked for the prison to be like Gaza: attached to the mainland, surrounded by walls with one entry named "Rafah Crossing", and open water on the other side. It was a sand island ringed by a water channel (`GZ.moat`). The five drones of a wave also flew in a line abreast 3.7 blocks apart, so with 7.8-block wings they arrived together, wing to wing.
Change: `gzD` is now a box (straight land sides, ragged sea coast via `gzCoast`); `gzSea` is the open sea east of the strip (the strip's coast, then a round bay `GZ_SEA`, radius 40, kept clear of the Burj Al Arab's return gate to the north-east), shaped in `raw()` with a beach. The sea is east, not west as in real Gaza, so the walled land side faces the mainland and the player, and the fixed village west of it stays dry. Ground under the walls and through the gate is level at WL+3. `gzWall` gives the grey concrete wall (`B.STONE`, up to `GZ_WALL.y`) on the west, north and south, running 3 blocks into the sea at both ends; the Rafah Crossing (`RAFAH`) is a 3-wide, 4-high gate in the south wall (Rafah is in the south of Gaza). A name board sits on the lintel: a special `signCell` with a title `t` that `updateSigns` shows as "Rafah Crossing". The prison's return gate moved to `GZ.x+3, GZ.z+GZ.hz-6` so its pad does not cut the wall; `visitPrison` and the quest land in front of it. `GZ.moat` became `GZ.clr` (the margin kept clear); signs, bots and palms also keep off the sea; random landmarks need `gzSea>50`. `gzAddWave` sends the five drones one after another (10-22 blocks apart along the flight line, each at its own x and height 27-32). Intro card text mentions the walls, the sea and the Rafah Crossing. A person on a roofed cell is now always safe from a bomb (before, a blast on the ground beside a shelter knocked down people under its roof, which made the raid-scoring test depend on where bombs fell). Tests: walls/gate/sea terrain, gate open with lintel and name board and its label, drones of a wave at least 10 apart.
Future: The landing page still shows the old island picture (`landing/assets/prison-island.jpg`, caption "A sandbar island") and needs a new screenshot. Walls can be broken like any stone block. People never leave through the gate. No watchtowers or naval boats yet.

## 2026-12-02: Remove the Gaza City photo board and add a shelter signboard in the Open Air Prison
Keywords: open air prison, gaza city, photo board, LANDMARK_PHOTOS, landmarkBoards, 5f-portals, signboard, shelter sign, gzSigns, gzSignList, putSign, genSigns, updateSigns, sign title, rafah crossing, 5e-places, test_a_board_by_the_arrival_gate_asks_for_shelters_and_there_is_no_city_photo
Context: The user asked to remove the photo of Gaza City (the wooden photo board beside the prison's arrival gate, from `LANDMARK_PHOTOS`) and to put a signboard inside the strip telling the player to build shelters to save people from drone attacks. Signposts were one per 56x56 cell, and the Rafah Crossing board already used the prison's cell, so a second board there needed its own list.
Change: Dropped the "Open Air Prison" entry (and its inline JPEG) from `LANDMARK_PHOTOS`; `landmarkBoards` skips places without a photo, so no board is drawn there. The Rafah Crossing board moved out of `signCell` into `gzSignList()`, with a new 2-high signpost at `GZ.x+2, GZ.z+GZ.hz-15` (straight ahead of the arrival spot, so it is on screen on a portrait phone) whose label reads "Drones are coming! / Build shelters with a strong roof / to keep the people safe". `genSigns` places these boards in chunks that touch the walls (`putSign`), and `updateSigns` adds them while `GZS.on`. A sign title `t` may now hold several lines (`\n`). Test: the post and board stand inside the strip off the gate pad, the label text shows on arrival, and there is no prison photo.
Future: The landing page still shows the old island picture (`landing/assets/prison-island.jpg`).

## 2026-12-02: Show the walled Open Air Prison on the landing page
Keywords: landing, landing page, landing/index.html, prison-strip.jpg, prison-island.jpg, open air prison, rafah crossing, plate, screenshot, figcaption, alt text
Context: The landing page still showed the old sandbar island picture with the caption "A sandbar island" after the prison became a walled strip with the Rafah Crossing and open sea (see the entry "Join the Open Air Prison to the mainland with walls, the Rafah Crossing and open sea; stagger the drones").
Change: New 1920x1080 picture `landing/assets/prison-strip.jpg` (replaces `prison-island.jpg`, removed): a high view from the south-west over the walls, the gate with its name board, the people, the open sea and a drone wave coming in one after another. Taken with Playwright from the local build with the HUD hidden, graphics on high and a daytime sky. Alt text and caption now describe the walled strip, the Rafah Crossing and the sea.
Future: The raid video (`raid.mp4`, `raid-poster.jpg`) and the hero video were recorded before the walls and may still show the island.

## 2026-12-02: Re-record the landing page's raid video for the walled Open Air Prison
Keywords: landing, raid.mp4, raid-poster.jpg, video, drone attack, open air prison, rafah crossing, walls, recording, playwright, ffmpeg, frame by frame, gzTick, __prisonStep, __cam, landing/index.html
Context: The landing page's drone-attack clip and poster were recorded before the walls and still showed the old island in a water channel (flagged as Future in the entry "Join the Open Air Prison to the mainland...").
Change: New 12 s, 1600x900, 24 fps clip (`landing/assets/raid.mp4`, H.264 crf 33, about 1.4 MB, no audio) and poster (`raid-poster.jpg`, a frame from the clip); cache-busting `?v=14` in `landing/index.html`. Recorded frame by frame (software GL is too slow for real time): Playwright against the local build, HUD hidden, graphics on high, a roofed shelter built so people run into it, the real-time `gzTick` replaced by a no-op and the sim stepped 1/24 s per frame, a slow camera move from the south-west showing the walls, gate, sea, drones and bombs. The script was a throwaway in the session scratchpad (not in the repo); to redo it, follow the same steps.
Future: The hero video (`hero.mp4`, `hero-poster.jpg`) was not re-checked and may still show the island.

## 2026-12-03: Water can be removed; softer build sounds
Keywords: water, break, cast, plants===2, sfx.place, sfx.build, PENTA, bot build sound, 4-play, 7-ui
Context: `cast` skipped `B.WATER`, so Break could never target water; the place/bot-build sounds were harsh square blips (bots made no build sound at all).
Change: `cast(...,plants===2)` also hits water; `act` break mode and the break-mode highlight pass 2. `sfx.place` is now a soft pentatonic wooden tok; new `sfx.build` (quiet, distance-faded, throttled 140 ms) plays when a bot within 30 blocks places a block.
Future: removing water leaves a hole (no flow); no e2e test added for it yet.

## 2026-12-03: Write down which networks can play together
Keywords: multiplayer, lobby, webrtc, stun, NET_STUN, NAT, hairpin, cgnat, symmetric nat, mobile data, cellular, two networks, cross network, ipv6, wifi, hotspot, client isolation, firewall, vpn, docs/multiplayer-connections.md, README known limitations
Context: The user asked which network combinations the lobby will actually face and which of them work, after a cross-network test (a phone on another Wi-Fi) passed and mobile data failed. There was no written answer, so the same questions would be re-tested from scratch.
Change: New `docs/multiplayer-connections.md` with three tables: proven to work (one Wi-Fi, 3 devices with the host rotated, a phone with both Wi-Fi and mobile data, two Wi-Fi networks behind one public address, a hotspot, a friend joining a running lobby), allowed but never tried (two homes, IPv6, wired plus Wi-Fi, other browsers, 8 players, stale codes) and known to fail (mobile data either side, router client isolation, strict/symmetric NAT and CGNAT, no STUN, blocked UDP, no WebRTC, mixed game versions, a VPN). It restates the one rule (both browsers must reach each other directly), says how a refusal reads on the lobby card, and notes that the clipped join card in landscape is not a network problem. `README.md`'s known limitations points at it.
Future: Two homes on different public addresses, IPv6 and Firefox/Edge/iOS Safari are still untested; a phone at another house is the honest gap. A relay (TURN) would fix mobile data but needs an `AGENTS.md` exception. The landscape join card is still clipped off the screen.

## 2026-12-03: Keep a block built on a closed line, say how a line fails, and fit the join card on a landscape phone
Keywords: multiplayer, lobby, webrtc, block edit, NET.q, queue, netTick, netLocalEdit, netPeer, send, bufferedAmount, NET_BUFFER, NET_EDIT, p.at, resend, sync, lost edit, failure card, netGuestGone, mobile data, cellular, hotspot, same wi-fi, two home networks, join card, landscape, 720x360, #panel, #modal, 1-head, 5h-net, __netSim, __netFeed, docs/multiplayer-connections.md, test_a_block_built_while_the_line_is_down_reaches_the_host_when_it_is_back, test_a_long_queue_keeps_every_block_and_sends_them_all, test_the_join_card_fits_a_landscape_phone_screen, test_a_code_that_never_connects_says_so
Context: netTick took the queue out (`const q=NET.q;NET.q=[]`) and then sent it, and netPeer.send swallowed the failure, so every edit made while a line was closed or a channel was backed up was thrown away and the guest's block vanished on the host's next world resend. netLocalEdit and netHostMsg also dropped edits past 600 with no message. The failed-connect card still told the child both devices \"have to be on the same Wi-Fi\", which the cross-network test proved wrong. In landscape on the vivo (720x360 CSS, 280 px visible under the browser bar) the join card's buttons sat below the visible screen, so a real finger could not press Join.
Change: netPeer.send now reports whether the line took the message (channel open, bufferedAmount under NET_BUFFER), and netTick keeps each edit until every friend's cursor (`p.at`) has taken it, sending at most NET_EDIT=64 per message, so a closed or slow line never loses a block and a friend joining mid-game starts at the end of the queue (its world snapshot already holds it). No edit is dropped for the queue length. `__netSim` gives its fake channel a real `dc` the test can close, and `__net()` reports `q`. The failure card names the same Wi-Fi, two home networks that reach each other, mobile data needing a relay and a hotspot. `#modal` is top-aligned and `#panel` compact in a short landscape (`max-height:380px`, so 720x360 phones are covered and a roomier 844x390 layout is left alone). Tests: a kept block reaches the host when the simulated line comes back, 700 edits all travel, the Join button sits inside a 720x280 screen, and the failure card no longer says both devices must share one Wi-Fi. `docs/multiplayer-connections.md` records that the landscape card is fixed.
Future: `/endstream` still drops the host's queue at close; the host has no per-friend line report, and a guest still needs a fresh invite after a reload.

## 2026-12-03: Send the host's last blocks before the lobby closes, and start a friend who joins mid-game at the end of the queue
Keywords: multiplayer, lobby, endstream, netEnd, netFlush, queue, NET.q, p.at, netHostPeerJoin, netSendWorld, block edit, lost block, duplicate block, 5h-net, test_the_host_sends_every_queued_block_before_it_closes_the_lobby, test_a_friend_joining_mid_game_starts_from_the_end_of_the_queue
Context: `/endstream` sent `{t:'end'}` and closed the line while blocks built a moment earlier still sat in `NET.q`, so the host's last building never left (the Future note in the entry above, now closed for the queue). The friend-join cursor `p.at=NET.q.length` had no test, so a friend entering with a non-empty queue could be re-sent blocks its world snapshot already held.
Change: `netFlush` sends the queue to each friend from its own cursor in `NET_EDIT` batches, and `netEnd` calls it before the farewell; a line that will not take a batch keeps what it cannot hear. Tests: every queued block travels before `{t:'end'}`; a friend joining mid-game starts at the end of the queue, gets the queued block in the world snapshot and is not sent it a second time.
Future: `/leave` on the host still goes through `netEnd`, so it flushes too. A guest's own queue at its leave is still dropped.


## 2026-12-03: Give water removal its e2e test
Keywords: water, break, cast, plants===2, issue 21, e2e, test_water_can_be_removed_in_break_mode, 4-play, 7-ui, dist
Context: The entry "Water can be removed; softer build sounds" changed `cast` but shipped without a test (its own Future note said so), so a later change could quietly make water unbreakable again. Issue #21 "Water cannot be removed" was still open.
Change: New test `test_water_can_be_removed_in_break_mode` puts water in the cell the player is aiming at, switches to Break and taps it: it checks that the Break ray targets that water block and that the tap leaves air there. It fails on the old `cast` (which skipped `B.WATER`) and passes with the current one. `dist` rebuilt.
Future: A removed water block leaves a hole (no flow), and water on the y=0 floor layer stays unbreakable like the floor itself.

## 2026-12-03: A Showcase Tower with six labelled floors, a glass lift and a rooftop helipad
Keywords: showcase, showcase tower, 3a9-showcase, SHOW_FLOORS, SHOW_LIFT, SHOW_TOP, showcaseCell, silShowcase, SILF, LMT, FEATURED_LMS, GATE_HUB, lift, elevator, LIFT_SITES, signpost, showSignList, updateSigns, floor label, helipad, modern items, car, solar panel, wind turbine, issue 12, build.sh
Context: Issue #12 asked for one tall building that shows the modern things a child can build, with a label on each floor, every floor reachable, and no trouble on a low-end phone. The world is 80 blocks tall and the tallest interiors (`burj`, `sail`) stop at local y 63, so "tall" has to mean a tall-looking tower with real floors inside that limit.
Change: new part `src/3a9-showcase.js` (added to `build.sh` before `3a-world.js`, because `LMT` names its function): a 29-block square tower that steps back twice, marble plinth with a path in from all four sides, six furnished floors (car showroom, garage and charging, offices, living floor, games room, clean energy) and a roof with a gold helipad H, rails and a clear lift shaft up the middle. Each floor is 7 blocks high with a marble slab under it, so it is built from the same `cell` function the other landmarks use. Registered in `LMT`, in `FEATURED_LMS` (kept last: the stargate hub spreads its gates by index, so appending keeps every existing gate at its old index), in `SILF` for the far silhouette, and in `LIFT_SITES` with seven stops. The tower sits 146 blocks from the start at `dx -102, dz -104`, about 30 degrees off the opening view so the Grand Mosque does not hide it, on flat ground (the whole footprint is one height, no water). `5e-places` gained `showSignList()`: one board per floor, straight ahead of the lift door, placed by `genSigns` and shown by `updateSigns`. The sign distance there is now 3D instead of flat, so the seven boards stacked in one tower column sort by the floor you are standing on rather than all reading as equally near.
Measured in the browser: standing at the tower is 61 chunks / 2.7 MB / 60 fps against 81 chunks / 3.9 MB / 60 fps at the start, so it is lighter than the spawn area, and the tower area settles in 1.5 s.
Tests: `TestShowcase` (4): the tower exists, is 60..260 blocks from the start, is 7 floors tall with a far silhouette; every floor has modern item blocks, a sign board with a two-line label and a solid clear landing; the lift carries the player from the showroom to the helipad; standing on each floor puts that floor's label on screen. Portal tests updated for the new place: 11 destination gates and 12 map pins, and the hub reach widened to 60 blocks because the hub line grows by one 4.76-block pitch per place.
Future: An optional quest ("visit every floor") was not added, the landing page's landmark copy does not mention the tower, and the helipad has no helicopter of its own (the flyable one still lives on the Burj Al Arab). The issue's extras — driving the sports car and letting builders add floors over time — are left out on purpose.

## 2026-12-03: Fill the Showcase Tower's showroom with cars and hang something from every ceiling
Keywords: showcase, showroom, car showroom, cars, showCar, showHang, ceiling, chandelier, festoon, aeroplane, mirror ball, kite, 3a9-showcase, SHOW_FLOORS, test_the_showroom_parks_eight_cars_and_the_ceilings_hang_with_toys
Context: The ground floor was a plain marble hall with two hand-coded cars and an electric bike, and nothing hung from any ceiling, so the tower was a tidy shell with no life in it.
Change: new `showCar(x,y,z,cx,cz,alongX,col)` draws a car three wide and five long: dark tyres at the four corners, a coloured body and a glass cabin with coloured roof pillars. The showroom now parks eight round the lift (blue sports car and green family car nose in at the front, gold, star, red and white down the sides, two parked across the back), all clear of the door paths and the lift door. New `showHang(f,k,x,z)` hangs a lattice cable with a gold bulb every four cells under every ceiling, and adds a three-block chandelier in each quarter of the showroom, a model aeroplane on a string over the showroom, baskets of leaves by the glass, spare wheels over the garage bays, cloth banners in the offices, a pendant over the living-room sofa, a mirror ball in the games room and a kite above the batteries. The ground-floor sign now reads "Eight cars \u00b7 electric bike \u00b7 charging post".
Test: `test_the_showroom_parks_eight_cars_and_the_ceilings_hang_with_toys` checks every one of the eight cars has a coloured body, a glass cabin and dark tyres, then the gold bulb and lattice cable, the chandelier, the aeroplane and the two toys on the floors above.
Future: The cars are static showroom models, not drivable. Driving one is still the extra left out of the tower work (and the helicopter has its own issues: #22 cockpit view and descend, #23 the mobile HUD).

## 2026-12-04: Fly the helicopter from the cockpit, hold Descend and land on touchdown
Keywords: helicopter, HELI, HELI_HOME, heliGrounded, heliAction, heliStep, heliHud, heliDraw, heliChip, cockpit, cockpit view, descend, auto-land, updateCamera, 3-gl, 5h-lifts, 7-ui, issue 22, test_helipad_helicopter_flies_from_the_cockpit_and_lands_on_its_own
Context: Issue #22. Flying showed the whole machine from a chase camera, the chip toggled a "Land" state on and off, and touching down took a second press before the player could get out.
Change: `updateCamera` puts the eye inside the cabin at `HELI.y+1.06` while `HELI.on`, so the view is the windscreen and the nose; `heliDraw` draws the nose, dashboard and screen frame in that mode instead of the outer shell, with the rotors still overhead. `HELI.landing` is gone: `HELI.descend` is true only while the chip (pointerdown to pointerup) or Shift/PageDown is held, so releasing stops the descent. The chip reads `Descend` in the air and `Exit helicopter · F` once down; pressing it on the ground boards or exits, and F never toggles a descent any more. `heliStep` recomputes `HELI.landed` from the ground under the skids every frame, so touching down lands it by itself, and horizontal flight is no longer frozen while descending.
Test: `test_helipad_helicopter_flies_from_the_cockpit_and_lands_on_its_own` replaces the old take-off/land/exit test: it boards on the pad, climbs, checks the cockpit eye and the `Descend` chip, holds the chip with the mouse down to the pad, then asserts `HELI.landed`, the pad height, that releasing stopped the descent, the `Exit` chip and getting out on F.
Future: The issue's questions are settled this way (the player stays seated, nose and dashboard visible, Shift kept for descend); cockpit view still uses the normal pitch clamp and the rotor is only a cosmetic cross with no spin-up sound. Where the Descend chip finally sits on a phone belongs to issue #23 (mobile HUD).
## 2026-12-04: Let anyone use the machine gun, one at a time, and ground its gunner
Keywords: machine gun, MG, MG_POST, machinePost, enterMachinePost, leaveMachinePost, turret, grounded, player.ground, multiplayer, netGuest, mg flag, issue 13, test_machine_gun
Context: Issue #13 asked that two players cannot use the mounted machine gun together, and that the gunner stands on the floor instead of floating. The first pass refused guests outright, which was too restrictive; the user then asked for anyone to be able to use it, just one at a time. MG.on was local only, so two clients could both mount before their state reached each other.
Change: Guests may mount the gun. A shared `mg` flag now travels with the existing player updates (host sends it in `ps`, guests send it in `p`), and `enterMachinePost` refuses while another user's flag is set, so only one user holds the gun at a time. Entering and the MG step set `player.ground=true` (and clear water), keeping the gunner grounded while firing is unchanged. `__machinePost()` reports `owner`, and `__net()` players report `mg`. Added `TestMachineGun` (grounded gunner; mounting blocked while a remote user holds the gun). dist rebuilt.
Future: A simultaneous mount by two clients can still both pass the guard before either flag propagates; host-authoritative arbitration would close that race. A remote figure for a gunner still sends the elevated eye position.

## 2026-12-04: Instrument-panel cockpit, arrow-key height, and Ascend/Descend on the phone
Keywords: helicopter, cockpit, wide view, eyeFov, cockpit view, heliAgl, heliPanel, altimeter, compass, heading, ascend, descend, HELI.up, HELI.descend, arrowup, arrowdown, btnJump, btnMode, glass floor, heliDraw, updateCamera, 3-gl, 5h-lifts, 7-ui, 1-head, test_helipad_helicopter_flies_from_the_cockpit_and_lands_on_its_own, test_phone_helicopter_buttons_become_ascend_and_descend
Context: Follow-up to issue #22. The first cockpit still had a dashboard, pillars and a screen rail in the way, the near view was narrow, the floor was an opaque hull panel, and the descend controls were a chip in the HUD that the user wanted gone. On a desktop the arrows were still forward/back instead of height.
Change: in `3-gl.js` a `cockpit` flag and `eyeFov()` widen the projection by 1.5x (capped at 1.8 rad vertical) whenever the player is seated, and `setProj` uses the same fov so labels and aiming stay aligned. The cockpit geometry in `heliDraw` is now just the frame of the glass floor (no shell, dashboard or pillars in front of the eye), so looking down through the floor shows the ground and the skids. `heliStep` takes height from ↑/Space/PageUp and ↓/Shift/PageDown plus `HELI.up`/`HELI.descend`; W/S/A/D and the joystick still fly. On a phone, boarding turns the place/break button into a hold-to-Ascend button and the jump button into hold-to-Descend, and both go back to Place/Break and Jump when you get out. The HUD chip no longer offers Descend at all: it boards, and only appears once the machine has landed to get out. A new `#heliPanel` in the HUD shows the height above the first solid block under the skids (`heliAgl`, not sea level) and a compass card and degrees from the view direction; it is hidden on the ground and the block-name chip is hidden while flying.
Tests: the desktop test now climbs on ArrowUp, checks the camera is inside a wider view, checks the instruments (altimeter above the pad, a compass card and degrees), checks there is no Descend chip, then lands on ArrowDown, sees the altimeter at 0 and gets out. New phone test `test_phone_helicopter_buttons_become_ascend_and_descend` boards with the chip, asserts the Ascend/Descend labels, holds each button to climb and land, and asserts the buttons go back to Jump and Place/Break after getting out.
Future: the glass floor is a frame with no tint (the blob renderer has no transparency), and the rotor cross is still visible overhead. Issue #23 (mobile HUD) still owns the final phone button layout, and the instrument panel sits in the HUD stack rather than in 3D.

## 2026-12-04: Real cockpit dials, a nicer cabin, and a helicopter that gathers speed
Keywords: helicopter, HELI, cockpit, cabin, interior, gauges, dials, altimeter, compass, heliPanel, heliAgl, heliHdg, heliDraw, heliStep, HELI.tilt, HELI.vx, HELI.vy, HELI.vz, acceleration, momentum, lean, glass floor, updateCamera, eyeFov, 3-gl, 5h-lifts, 1-head, issue 22, test_helipad_helicopter_flies_from_the_cockpit_and_lands_on_its_own
Context: Follow-up to the instrument-panel cockpit. The instruments were a HUD strip that appeared to belong to no machine, and its `#hud #heliPanel` rule outranked `#heliPanel[hidden]`, so the panel stayed on screen while walking and in the air. Flight also snapped to 15 m/s and 8 m/s of climb the moment a key went down, so the helicopter moved like an elevator with no lean.
Change: `#heliPanel` is gone from `1-head.html` and from `heliHud`, so no instrument HUD is left anywhere. The height above the first solid block under the skids (`heliAgl`) and the heading now live on `HELI.agl` / `HELI.hdg`, and `heliDraw` draws two round brass-rimmed dials on a narrow console in the cockpit: a red altimeter needle and a white compass needle, both rotating with the machine. The cabin got low door sills with gold trim, thin corner posts, leather mats beside the glass floor, an overhead panel with warning lights, a radio stack, switches, and keeps the bare glass centre of the floor so looking down still shows the ground. `heliStep` now keeps `HELI.vx/vy/vz`: thrust accelerates towards 15 m/s (horizontal) and 6 m/s (vertical) at about 3.2/s, keeps way on when the stick centres, and stops at the first collision instead of pushing. Forward speed sets `HELI.tilt` (nose down up to 15 degrees, nose up in reverse), and `updateCamera` pitches the cockpit view 70% with it so the horizon lifts as the machine leans.
Test: `test_helipad_helicopter_flies_from_the_cockpit_and_lands_on_its_own` now first asserts there is no `#heliPanel` while walking and none in the air, reads the dial values from `HELI.agl` / `HELI.hdg`, then holds W until `HELI.tilt` passes .06, checks the speed was gathered rather than snapped, and waits for the nose to level off before landing.
Future: the tilt is nose-down only (no roll into a strafe) because `part` cannot rotate around z; the cabin has no seats or pilot figure, and the dials have no printed markings or numbers, only needles.

## 2026-12-04: Three real gauges on a panel that faces the pilot
Keywords: helicopter, cockpit, instruments, gauges, dials, airspeed, altimeter, compass, HELI.spd, heliDraw, panel, bezel, ticks, needle, heliStep, 5h-lifts, test_helipad_helicopter_flies_from_the_cockpit_and_lands_on_its_own
Context: The dials added in the previous change lay flat on a low console, so from the eye they were seen edge-on as a few brown blocks, and there was no airspeed reading at all.
Change: the cockpit console now carries a panel tilted back about 58 degrees at the eye, with three round gauges drawn as flat geometry through a small `tri`/`quad` helper in `heliDraw` (brass bezel disc, dark face, twelve printed ticks, a needle and a hub): airspeed left, altimeter centre in red, heading right in white. `heliStep` keeps `HELI.spd` with the way on, so the airspeed needle reads the real flight instead of a fixed value. A glare shield sits over the panel top, the switch row moved to the knee panel and the pedestal underneath holds the panel up.
Test: the helicopter test now counts the vertices `heliDraw` puts on the panel area inside the cabin (over 500) and asserts `HELI.spd` tracks the gathered speed.
Future: no printed numbers or scale arcs (the blob renderer has no text), and the airspeed gauge tops out at 15 m/s; a needle for vertical speed would need another face.

## 2026-12-04: Lettered THR / ALT / DIR over the cockpit gauges
Keywords: helicopter, cockpit, instruments, gauges, labels, THR, ALT, DIR, heliDraw, panel, 5h-lifts, test_helipad_helicopter_flies_from_the_cockpit_and_lands_on_its_own
Context: the three gauges on the tilted panel had no captions, so a pilot could not tell which needle was airspeed, height or direction.
Change: `heliDraw` now draws a small stencilled label above each dial (THR over the airspeed gauge, ALT over the red altimeter, DIR over the white heading needle) as thick bars on a 3x5 grid through the same `quad` helper, in the panel's top margin. The draw guard rose from 2600 to 3000 vertices so the labels and dials still fit.
Test: the helicopter test now counts the vertices in the label band above the dials (over 150) as well as the panel vertices.
Future: the letters are bars rather than a font, so only the six shapes they need exist; no other captions can be written on the panel.

## 2026-12-04: Rebuild the helicopter as an airframe instead of three boxes
Keywords: helicopter, HELI, heliDraw, hull, fuselage, airframe, cockpit glass, canopy, tail boom, tail fin, stabilizer, tail rotor, skids, main rotor, blades, tri, quad, loft, stations, 5h-lifts, issue 22, test_helipad_helicopter_flies_from_the_cockpit_and_lands_on_its_own
Context: from outside the machine was a white box with a blue box in front, a blue slab under it, a tail boom and two crossed planks, so it read as a crate rather than a helicopter.
Change: `heliDraw` moved its flat-geometry `tri`/`quad` helpers above the boarded/parked branch and now draws the parked machine as a lofted airframe: eleven eight-sided cross-sections from the nose to the tail are joined into a rounded fuselage, with a dark glass band for the cockpit canopy, a blue lower side, a glass window strip along the cabin and a boom that tapers to the fin. The tail got a swept fin, a horizontal stabiliser and a small dark tail-rotor disc; the skids became rails that curve up at both ends on two struts each, and the rotor is a mast, a hub and four tapered blades that spin when the machine is flying. Details: engine deck, exhaust, nose landing light, door handles. The cabin interior, panel and gauges are unchanged. The draw guard rose from 3000 to 3400 vertices.
Test: the helicopter test now counts the vertices of the parked machine's airframe (over 800 in the fuselage band) before boarding, alongside the existing cockpit and flight assertions.
Future: the hull is flat-shaded with no transparency, so the glass reads as very dark paint, and the exterior is only drawn while nobody is sitting in it (from the seat you see the cabin, the tail cone and the rotor overhead).
## 2026-12-04: Make the friend-joining queue test run in one step

Keywords: e2e, ci, flaky, github actions, TestLobbyResilience, NET.q, netHostPeerJoin, __netTick, NET_SEND, freeze_bots, p.at, queue, test_a_friend_joining_mid_game_starts_from_the_end_of_the_queue, e2e.yml

Context: the e2e workflow kept failing on test_a_friend_joining_mid_game_starts_from_the_end_of_the_queue while every other test passed (316 tests, two failing runs on 2026-12-04). The test drove the lobby through separate page evaluations, and the game's own frame loop ticks netTick (NET_SEND is .07 s) and the builder bots call setBlock between them, so the block it counted could be drained before the join was made or a builder's edit could join the queue after it, failing either "the new friend to start at the end of the queue" or "the queue to empty after the friend joined" depending on how fast the runner was. The game itself was behaving as designed: a friend's world snapshot already holds the queued block, so the queue is trimmed without being resent.

Change: the test freezes the bots and runs everything from __netSim through netHostPeerJoin in a single page evaluation, so no frame can tick the queue between the steps, and it waits for the queue to empty instead of assuming one tick drains it. The assertions are unchanged: the cursor starts at the end of the queue, the snapshot holds the block, no block is resent, and the queue ends empty without a resend. Checked with SLOW=1 pytest -k queue (3 passed).

Future: any test that counts NET.q across separate ev calls has the same exposure; freeze the bots and keep the counted step in one evaluation.
## 2026-12-04: Stop the e2e pipeline failing on a different randomized test each run

Keywords: ci, e2e, flaky, e2e.yml, requirements.txt, pytest-rerunfailures, reruns, botRespawn, botStep, TestTidyRules, TestBots, test_a_builder_moved_mid_build_records_the_partial_structure_for_tidying, test_at_least_three_builders_appear_near_the_player_and_have_name_tags, random spawn, distance

Context: every recent push went red on exactly one test out of about 316, and it was a different test each time (the queue test twice, then the tidy-respawn test, and over the previous ten days also the builder-distance, save-resume, joystick-out-of-lake, three-player-lobby and tidy-up tests). Two of them were tests on the wrong side of the game's own randomness: botRespawn samples 30 random spots and can give up, which the test read as a failure, and the builder-distance bound was 5 blocks while the game's own rule is 4 at spawn (botRespawn) and 3 while walking (botStep), so a bot that wandered in failed it.

Change: test_a_builder_moved_mid_build_records_the_partial_structure_for_tidying keeps stepping and retries the respawn until one of the tries finds room, with the same assertions (ok, added and recorded); test_at_least_three_builders_appear_near_the_player_and_have_name_tags bounds the distance to the game's 3-40 block rule. The e2e workflow also runs pytest with --reruns 2 --reruns-delay 5, with pytest-rerunfailures==16.7 pinned in tests/e2e/requirements.txt, so a test that misses on one unlucky draw gets two more tries while a real break still fails all three and is named by the annotations step. Checked locally: the two changed tests pass four runs in a row, and the plugin was verified against pytest 9.1.1 to still exit 1 on a test that always fails.

Future: test_joystick_toward_the_bank_gets_out_of_deep_water still flaked three times, landing with air under the feet at a chunk edge (x 1023.8, z 1024.9), and the save-resume and tidy-up tests once each; look there next if a run goes red with every test passing on retry.

## 2026-12-04: Builders keep out of the Open Air Prison and show their names only at hand
Keywords: builder bots, botStep, botJail, gzD, open air prison, rafah crossing, name tags, TAG_RANGE, updateTags, tagEls, botRespawn, 4b-bots, issue 26, issue 27, test_a_builder_will_not_walk_into_the_open_air_prison_through_the_gate, test_a_builder_shows_a_tag_only_when_close
Context: Issue #27 - the prison is joined to the mainland by the Rafah Crossing, so a wandering builder could stroll in through the open gate (site picking already kept `GZ.clr+3` clear). Issue #26 - the name tags over the builders reached 26 blocks through walls, so a distant "looking for a spot" label covered the view and swallowed taps meant for looking around.
Change: new `botJail(x,z)` (`gzD(x,z)<0`, the inside of the walled strip) in `4b-bots.js`. `botStep` refuses a step into the strip from outside it, so a builder caught inside can still walk out; wander targets and `botRespawn` skip the strip too. New `TAG_RANGE=12` replaces the 26-block reach of `updateTags`, so a builder shows a tag only at hand. Tests: a builder in front of the Rafah gate is stepped at the strip and must stop outside it, and a builder 14 blocks away shows no tag until it is back at hand.
Future: nothing keeps the people of the prison (`5d-prison`) out of a build site or the museum; a builder respawned near a player standing inside the strip walks out again, which is allowed by design.

## 2026-12-05: Keep the mouse lockable after Esc instead of losing it for good

Keywords: pointer lock, mouse, Esc, escape, lockhint, wantLock, relock, tryLock, lockFailed, lockFails, noLock, pointerlockerror, 7-ui, issue 28, test_a_refused_capture_after_esc_does_not_disable_the_mouse

Context: Issue #28 - once the player pressed Esc the mouse never came back, even after clicking again. `pointerlockerror` set `noLock=true`, and `tryLock` did the same on a rejected request, so one refused capture - Chrome refuses one right after Esc, and a request can be refused too - turned the mouse off for the rest of the session.

Change: `lockFailed` replaces both latches. It counts a refusal only while `wantLock` is set and latches `noLock` after five refusals in a row, which is a browser where pointer lock cannot work at all (headless); `pointerlockchange` clears the count whenever the lock is captured. A click after Esc therefore asks again and the mouse comes back.

Test: `test_a_refused_capture_after_esc_does_not_disable_the_mouse` refuses the first `requestPointerLock` and resolves the second: the first click leaves `noLock` false, and the next click captures the mouse.

Future: the click that asks for the lock is still swallowed, so the first click on a headless browser only tries to capture the mouse; asking and acting in the same click would be friendlier.

## 2026-12-05: The Saee between Safa and Marwa, and the Talbiyyah beside the Kaaba

Keywords: haram, Masjid al-Haram, Kaaba, Saee, Sa'i, Safa, Marwa, haramSaee, placeBase, saeePlace, placesNear, signposts, Talbiyyah, Labbayk, talbiyyahTick, talbiyyahLevel, kaabaSpot, tVoice, 1-head, 5e-places, 5f-portals, issue 11, issue 25, test_the_saee_gallery_stands_between_safa_and_marwa_east_of_the_kaaba, test_the_saee_is_a_place_that_signposts_can_name, test_the_talbiyyah_is_heard_beside_the_kaaba_and_fades_away

Context: Issues #11 and #25 - the Haram had the Kaaba and the mataf, but no Saee (the walk between Safa and Marwa) and nothing of the Talbiyyah could be heard there.

Change: `haramSaee` builds a roofed gallery east of the Kaaba from Safa to Marwa: the running lanes down the middle, piers with open arches along the sides, a roof, lanterns and the green markers at both ends, all inside the protected Haram. `saeePlace` adds "Saee (Safa to Marwa)" to the places the signposts name. `talbiyyahTick` raises a soft, wordless synthesised chant (like every other sound, nothing is downloaded) within 40 blocks of the Kaaba, and shows "Labbayk Allahumma Labbayk" in Arabic and Latin on a chip that fades in and out.

Test: `test_the_saee_gallery_stands_between_safa_and_marwa_east_of_the_kaaba` reads the lanes, piers, arches and green markers off the world blocks; `test_the_saee_is_a_place_that_signposts_can_name`; `test_the_talbiyyah_is_heard_beside_the_kaaba_and_fades_away` stands by the Kaaba and then walks away.

Future: the chant is a hum, not a recitation - a recorded Talbiyyah would need an audio file, and the build cannot download one. The Saee is one straight gallery rather than the real two-lane mas'a with its moving crowd.

## 2026-12-05: Make the e2e suite four times faster with a test boot and four shards

Keywords: ci, e2e, e2e.yml, conftest.py, E2E_SHARD, shard, parallel, matrix, fail-fast, slow suite, run time, fast boot, e2e=fast, E2E_FAST, FAST_URL, menu=True, Game.url, loadStep, startScreen, startPlay, applyGfx, glide, menu panorama, WM, welcome, RAD, reruns-delay, 7-ui, tests/e2e/README

Context: the whole pipeline took 43 min 53 s for 316 tests (~8 s each), and nearly all of it was the same thing repeated: every test opened a fresh tab, loaded the 2048 x 2048 world at device scale factor 2 so Chromium rasterised it on the CPU, waited for the live menu panorama around the grand mosque to build (RAD 6, ~160 chunks plus the menu builders: 2.7 s of the 5 s before the Play button), then pressed Play and waited for the 1 s glide plus a re-centre of the streaming ring. Tests also ran one at a time in one process, so the runner's other cores were idle, and a failing test paid a 5 s pause before each of its two reruns.

Change:
- New test-only boot in `7-ui.js`: `const E2E_FAST=/[?&]e2e=fast(&|$)/.test(location.search)`. With it `loadStep` shows the buttons as soon as the spawn ring is built (no menu phase), `startScreen` skips `W.on`/`RAD=6` and the `live` class, `applyGfx` forces the Low preset, and `startPlay` calls its finish function instead of gliding. Nothing sets the flag itself, so the game is unchanged for players; a URL without the parameter behaves exactly as before.
- Measured on this machine (390x844, software WebGL): Play visible at 2.46 s instead of 4.95 s, playing and standing at 3.38 s instead of 8.30 s.
- `tests/e2e/test_musliMineCraft.py`: `Game` takes `menu=False` and opens `FAST_URL` (`GAME_URL` + `?e2e=fast`), `game(..., menu=True)` for the tests that are about the welcome screen, the live panorama or the menu (`TestWelcome` title/goes-live and tip, all of `TestWelcomeLive`'s menu tests, `TestLoaderImage`). The no-network test now compares URLs without their query, since the fast boot adds one.
- `tests/e2e/conftest.py` (new): `E2E_SHARD="2/4"` runs every fourth collected test, so four runners each take a quarter; no new dependency and no in-process parallelism, which a few timing tests could not survive. `pytest_deselected` reports the split (81/81/80/80 of 322).
- `.github/workflows/e2e.yml`: the dist-up-to-date check moved into its own small job (run once, not four times), and the suite runs as a `shard: [1,2,3,4]` matrix with `fail-fast: false`, each shard uploading its own log artifact. Reruns stay (the world is procedural) but the pause drops from 5 s to 2 s.
- Docs: `AGENTS.md`, `README.md` and `tests/e2e/README.md` describe the fast boot, `menu=True` and `E2E_SHARD`, with the new run times.

Checked locally: `./build.sh` (dist rebuilt), `node --check` on every `src/*.js`, `py_compile` on the test module and conftest, `--collect-only` for each shard (81/81/80/80 = 322) and an invalid shard exits with a message; `pytest -k "TestStartup or TestWelcome or TestLoaderImage or TestSkyline"` 33 passed, and `pytest -k "TestWelcomeLive or TestSaveResume or TestMissions or TestStartViewAndHud"` 30 passed, both including the menu tests that still boot the real way. `shellcheck` is not installed on this machine, so that check was not run.

Future: `dsf=2` on touch contexts is still there and no longer buys much: the game caps its own device pixel ratio at 1 on Low, so the phone tests could drop to `dsf=1` for a little more time without changing layout, if a test that reads real pixels ever needs the difference. The 4 shards are equal by count, not by duration: `E2E_SHARD` splits collection order round robin, which mixes the slow groups (missions, prison, lobby) but does not balance them. If one shard turns out consistently slower, add a duration histogram to conftest.py.

## 2026-12-05: Recreate Masjid al-Haram from the TurboSquid model previews

Keywords: haram, Masjid al-Haram, Kaaba, mataf, tawaf, haramRing, haramDomes, HARAM_DOMES, double arcade, piers, parapet, dome, gold band, kiswah, gold door, model previews, TurboSquid 1163528, issue 29, test_the_mataf_is_ringed_by_a_double_arcade_under_domes

Context: Issue #29 - the Haram was a plain marble court with one arcade and galleries; the TurboSquid previews (and its 360 turntable) show the parts it was missing: the octagonal double arcade around the mataf with piers and two tiers of arches, a walkway and a parapet between them, small domes along the roofs, and the gold band and gold door on the Kaaba.

Change: `haramRing` builds the double arcade round the mataf (30-33 blocks out, octagonal at the corners) with a marble walkway at 5, arch heads at 4 and 9, a cornice at 10 and a parapet at 11. `haramDomes` sets seven small domes on the roofs at 10-13 with gold finials. The Kaaba got its gold band and east gold door, and the Saee moved out of the tawaf floor to the east hall (34-39), so the tawaf circle stays open.

Test: `test_the_mataf_is_ringed_by_a_double_arcade_under_domes` reads the walkway, piers, openings, cornice, parapet, a dome and the Kaaba band and door off the world blocks.

Future: the recreation is at two metres per block, so the arches are single blocks and the long King Abdullah wing still has no projecting bays or canopies; the model's 387,269 polygons are far too fine for a block world.
## 2026-12-05: Open the Saee's long walls into arcades so it is walked into from the mataf

Keywords: haram, Saee, Sa'i, Safa, Marwa, arcade, access, haramSaee, Al-Fath Gate, blank wall, walk in, issue 11, test_the_saee_gallery_is_an_arcade_walked_into_from_the_mataf

Context: The Saee gallery could not be reached from the tawaf floor. Its long walls at local x 34 and 39 were solid marble from the floor up to y 2, so the only ways in were a one-block gap on the Al-Fath Gate axis or a walk round to the open ends; from the mataf it read as a blank wall, and the gallery could not be found or entered. The prayer gallery beside it is already an open arcade at ground level, so the Saee's own walls did not match their building.

Change: `haramSaee` now builds the long walls as ground-level arcades: marble piers every six blocks with lime capitals at 11, arches at 7 and 8 over open bays from the floor (y 1 to 6) under a solid band up to the roof at 12, no pier on the Al-Fath Gate axis so an eleven-block portal opens straight from the gate corridor into the lanes, and both ends open. From the mataf you now see the lanes through the arches and can walk in anywhere along the gallery.

Test: `test_the_saee_gallery_is_an_arcade_walked_into_from_the_mataf` reads the gate corridor, the doorway, a bay, an arch head, the band, a pier with its capital and the lanes, all off the world blocks; the existing Saee, place and recreation tests still pass.

Future: The arches are one block deep and the gallery has no markings on the running lanes beyond B.PATH.
## 2026-12-05: Put the Saee on the World map so it can be travelled to

Keywords: map, world map, MAP_PLACES, mapTravel, saeePin, travel, Saee (Safa to Marwa), Masjid al-Haram, issue 11, test_map_pin_travels_to_the_named_gate, test_the_map_pin_lands_the_player_in_the_saee_lanes

Context: The Saee can only be reached on foot inside Masjid al-Haram, 1.2 km from the start, and the World map's only Makkah pin lands at the Haram's return gate on its east side, 65 blocks from the gallery. Players who used that pin kept asking where the Saee was.

Change: The World map gets a pin of its own, "Saee (Safa to Marwa)" in Makkah, Saudi Arabia, added by `saeePin` in `5f-portals` right after the Haram's. A map place may now carry a `travel` position with the floor height, and `mapTravel` in `7-ui` uses it to land inside the building on its own floor and face along it, instead of landing beside a gate; the Saee pin lands on its lanes at the Haram's `y0+1`, facing north.

Test: `test_the_map_pin_lands_the_player_in_the_saee_lanes` taps the pin and checks the landing is on the gallery floor under its roof, out of blocks, with the arrival toast; the pin count in `test_map_pin_travels_to_the_named_gate` is now 13.

Future: Only the Saee has a `travel` position; other interior places could get one. The pin numbers after the Haram's shift by one.
## 2026-12-05: Make the Saee a long gallery with green Safa and Marwa pavilions

Keywords: haram, Saee, Sa'i, Safa, Marwa, green, markers, pavilion, drum, finial, SAEE_EZ, haramSaee, green light band, lanes, PATH, test_the_saee_gallery_stands_between_safa_and_marwa_east_of_the_kaaba, issue 11

Context: The Saee was 56 blocks long and marked only by two small green tiles at its ends, set back in the side bays, so nobody walking its lanes saw any green at all; it read as a plain marble corridor.

Change: `haramSaee` now runs 89 blocks (local z -44 to 44) and marks the whole way: green Safa and Marwa pavilions close both ends (green panelled walls with gold trim and a gold base course, sealed end walls with arches, green floors), green drums and gold finials over their roofs, a green light band under the ceiling down the middle of the lanes between the pavilions (y 11), and a green line across the running lanes every eight blocks. The arcades, piers, arches and the roof are unchanged.

Test: `test_the_saee_gallery_stands_between_safa_and_marwa_east_of_the_kaaba` now reads the lane marks, the ceiling band, the pavilion wall, its drum and gold finial as well as the lane, the arcade and the roof.

Future: The green band is one course deep under the roof; the pavilion drums are a stepped block approximation of a dome, and the hall is still 6 blocks wide where the real Masaa is about 20.
## 2026-12-05: Put the Saee's green markers on its own walls, where you can see them

Keywords: haram, Saee, green, markers, frieze, pier, base, wall, haramSaee, arcade, test_the_saee_gallery_stands_between_safa_and_marwa_east_of_the_kaaba, issue 11

Context: The previous entry marked the Saee with green pavilions at both ends and a band under its ceiling, but from the tawaf floor the long arcade stands in front of them: you saw the marble wall first and the green only through its bays, which is exactly the report that followed.

Change: The Saee's long walls now carry the markers themselves: a continuous glazed green tile frieze at y 9 along the whole hall on both sides (over the arches, under a marble course and the lime cornice), and a green base course on every arcade pier at y 1. The pavilions, drums, finials, ceiling band and lane bars stay.

Test: the Saee test now also reads the frieze at y 9 and a pier's green base off the world blocks, so a regression that hides the green behind the arcade fails.

Future: The frieze is one course high; a wider hall (the real Masaa is about 20 blocks across, this is 6) is still the biggest fidelity gap.
## 2026-12-05: Cut the Saee's green to one crown you can see from the tawaf floor

Keywords: haram, Saee, green, marker, crown, arcade, parapet, haramSaee, saeeCrown, tawaf, test_the_saee_gallery_stands_between_safa_and_marwa_east_of_the_kaaba, test_one_green_crown_marks_the_saee_over_the_east_arcade, issue 11

Context: Seven green touches (pavilions, drums, ceiling band, friezes, pier bases, lane bars, end floors) still hid behind the east arcade from the tawaf floor: its solid parapet at y 9-11 stands between the court and the hall, so looking east you saw the wall first and small green scraps through its bays.

Change: the Saee now has exactly one green marker, `saeeCrown`: the crown of the east arcade, y 9-11 and x 30-33, green from Safa to Marwa, right above the wall the tawaf floor sees. Every other green in the hall is gone: the floor is marble with brown running-lane setts, the friezes and pier bases are marble, the ceiling band and the lane bars are removed, and the Safa and Marwa pavilions are marble drums under gold finials.

Test: new `test_one_green_crown_marks_the_saee_over_the_east_arcade` reads the crown on the arcade's inner face, cap and top and that it stops at the hall's ends, plus no green left in the hall; the gallery test now expects the marble floor and pavilions instead of the old green.

Future: if one crown is still hard to find, the next step is a tall green gatehouse over the hall's middle bay, rising clear above the arcade; the green is on the arcade, so the hall itself still reads as plain marble from inside.
## 2026-12-05: Rebuild the Masaa as one tall, wide, straight hall with round Safa and Marwa courts

Keywords: haram, Saee, Masaa, hall, arcade, Safa, Marwa, hill, round court, oculus, railing, lantern, crown, green, gold, beams, prayer gallery, haramSaee, saeeCourt, SAEE_X0, SAEE_X1, SAEE_TOP, saeePlace, test_the_masaa_is_a_tall_wide_hall_east_of_the_kaaba, test_the_round_courts_hold_the_hills_of_safa_and_marwa, test_the_green_crown_marks_the_masaa_and_nothing_inside_is_green_or_gold, test_the_masaa_opens_onto_the_mataf_through_its_arcade, issue 11

Context: the Saee was 6 blocks wide behind the mataf's east arcade, its interior left open so the east prayer gallery's y 9-10 lime and ashlar roof beams ran straight across it, with rows of gallery columns at x 34, 42 and 52 in front: from the tawaf floor it read as a narrow parkour of pillars and random gold beams, and the hills of Safa and Marwa were only hinted at by drums and finials.

Change: `haramSaee` is now one hall 17 blocks wide taking the mataf's whole east side (x 30..46, z -44..44, 14 tall), so the court walks straight in between its wide piers. Its own volume is claimed (air), so no gallery beam or column cuts it; its west arcade has two tiers of arches over open bays, its east wall is plain marble and its roof carries the one green crown. Each end holds an open round court (a hole in the roof, radius 5.6) with a stepped rock hill (5 tall) railed off behind a lattice fence so nobody can climb it, and a lantern hangs over it. No gold is left in the hall. The Saee place and its map pin move to the hall's middle (x +38).

Test: the four Saee tests now read the wide hall, the two tiers of the arcade, the round courts with their railed rock hills, the open circle, the lantern and the single green crown, and that nothing inside is green or gold; the mataf ring test reads the west arcade because the hall now replaces the east one, and the expansion and map-pin tests follow the new roof and pin.

Future: the hall still overlaps the King Abdullah expansion's south-east corner, which it clears; each round court is paved in the running lane's setts so the circle reads on the floor, and a long green light line down the ceiling (as the real Masaa has) is the next detail if it reads too plain.

## 2026-12-05: Make the Masaa's hills rise out of the floor and light the hall green

Keywords: haram, Saee, Masaa, Safa, Marwa, hill, rock, round court, rail, oculus, ceiling, green light strip, lane, saeeRock, SAEE_PAVE, saeeCourt, haramSaee, test_the_round_courts_hold_the_hills_of_safa_and_marwa, test_the_green_crown_and_ceiling_strip_light_the_masaa, issue 11

Context: each round court held a small grey pyramid five blocks tall standing on the paving, so from the lane it read as a bump rather than the rocky hills of Safa and Marwa, and the ceiling above the running lane was a plain lime deck with nothing on it.

Change: `saeeRock` replaces the hand-written terraces. Each hill's widest course is now the ground itself (stone out to radius 5 in the y 0 floor course), so the rock starts under the floor and steps up through 1, 2, 3, 5, 6, 7 to a summit 8 blocks above the lane. The courts grew with them: paving radius 6.4, the rail moved out to 5.3..6.3 and the roof oculus to 6.6, so there is still a rail between the walk and the rock. The ceiling carries a green light strip two blocks wide down the middle of the running lane for the whole hall, and the floor answers it with one green course down the middle of a 3-block tan lane, so the light reads on the ground too.

Test: the court test reads the rock in the ground course, a wide skirt at radius 4 and the summit clearing at y 9; the green test reads the ceiling strip and its single line on the floor with nothing else green on the rock, rail or marble; the map-pin test samples the roof beside the strip.

Future: the strip is plain green tile because the world has no light propagation; a glowing green block would let the marble under it take the tint instead of a painted line.

## 2026-12-05: Give the Masaa its own people, walking its middle and running its sides

Keywords: haram, Saee, Masaa, people, crowd, pilgrims, walkers, runners, green light strip, lane, SAEE_CROWD, saeeDraw, saeeCrowdReady, drawBotFig, HARAM_CROWD, __saeeCrowd, test_the_masaa_walks_its_middle_and_runs_its_sides, issue 11

Context: the tall hall between Safa and Marwa was an empty corridor: the only figures in the Haram circled the Kaaba in the tawaf crowd, so walking the Masaa felt like walking a museum, not the busiest path of the pilgrimage.

Change: `SAEE_CROWD` holds twenty people in the hall, seeded once from `SEED+1517` and drawn each frame by `saeeDraw` right after `haramDraw`. Eight walk slowly down the middle under the green ceiling strip (within a block of the lane's centre, 1.0-1.4 blocks a second), twelve run along its sides in six lanes at 2.5, 3.5 and 4.5 blocks from the centre (2.5-3.4 blocks a second, arms pumping). Everyone ping-pongs between the two courts, turning round at the hills like the pilgrims do, skips every other figure past 24 blocks and is cut by the figure buffer like the tawaf crowd. A `__saeeCrowd` test hook reports the crowd.

Test: `test_the_masaa_walks_its_middle_and_runs_its_sides` draws the crowd with the player in the lane and reads eight walkers inside the middle, twelve runners on the sides faster than the walkers, every figure inside the hall, and walking legs in the middle against running legs and swinging arms on the sides.

Future: the crowd passes through the player and can clip the rail or the arcade piers at its lanes' edges; a world's people could also join the hall from the two courts, and the crowd is seeded from SEED, so a world rebuilt with a new seed needs `saeeCrowdReady` reset the same way the tawaf crowd does.

## 2026-12-05: Expand Masjid al-Haram and add the aquarium and world editor
Keywords: masjid al-haram, haram, mataf, king fahd gate, minaret, prayer gallery, aquarium, water stairs, glass panels, editor, github pages
Context: The mosque's single-level galleries and thin minarets missed key features of the real building. The aquarium and editor were also pending locally.
Change: Layered the mosque galleries, opened the upper arches, added tiered minarets and three western domes based on Saudipedia's description of the King Fahd expansion. The Dubai Aquarium landmark includes an underwater tunnel, thin glass panels, water stairs and a swim-up lift. The /editor page edits and saves the active world.
Future: The mosque remains a scaled voxel interpretation.

## 2026-12-05: Let water flow into broken blocks
Keywords: water, flowing water, break, flowintoopening, setblock, chunks, persistence
Context: Water next to a broken block stayed in place.
Change: Fill the opening from water above or beside it and let the water fall until it meets the floor. Store the filled cells like other world edits. Breaking water directly still removes it.

## 2026-12-05: Merge the Masaa work with the expanded Haram, the aquarium and the editor

Keywords: merge, conflict, haram, prayer gallery, upper deck, two storeys, haramDomes, HARAM_DOMES, haramMinaret, minaret, expansion minarets, Masaa, haramSaee, east arcade, west arcade, map pins, MAP_PLACES, mapTravel, arrival, editor, TestAquarium, TestOwnersPalace, test_haram_has_open_upper_arcades_and_the_three_western_domes, test_the_mataf_is_ringed_by_a_double_arcade_under_domes, test_map_pin_travels_to_the_named_gate

Context: `main` had moved on with the two-storey Haram galleries, the Dubai Aquarium, the Owners House palace and the /editor page while this branch carried the Masaa (Safa to Marwa) hall, its crowd and the fast e2e boot, so the push was refused and the two sides had to be reconciled by hand. Git stopped on six files, and the test file conflicted as a whole because the local copy had been written with CRLF line endings.

Change: the test file was merged with a line-ending-normalised `git merge-file` (no conflicts, LF kept). `mapTravel` now takes all three arrivals: the Saee's `travel`, a gate's beside-point and the palace's `arrival` array. `loadStep` keeps both early exits, the fast test boot first and the editor second. The frame keeps `talbiyyahTick` and gains `aquariumLabels`; the figure pass keeps `saeeDraw` and gains `aquariumFishDraw`. The galleries arrived two storeys tall (deck at y 17), so the small domes that crowned the old single-storey roof moved up with it: `haramDomes` now runs y 17..20. The four plain expansion minarets at the north corners were dropped in favour of the taller `haramMinaret` towers the expansion builds at the gates and beside the hall. The Saee still takes the mataf's whole east side, so the upper-arcade test reads the west arcade instead, and the map-pin count follows the two new places (15).

Future: the small domes sit on the galleries' upper deck rather than inside its roof, so a roof terrace or skylight there has to leave their seven spots clear; the gallery's upper arches at the east end now look onto the Masaa's roof, where its west arcade used to be.

## 2026-12-05: Dig a trench round the foot of each hill of Safa and Marwa

Keywords: haram, Saee, Masaa, Safa, Marwa, hill, rock, trench, five blocks deep, round court, SAEE_FOOT, SAEE_TRENCH, haramSaee, ymin, test_the_round_courts_hold_the_hills_of_safa_and_marwa, issue 11

Context: each hill rose straight off the court's paving, its widest course being the floor itself, so the foot of the mountain met the walk flat and the rock had no base below the floor.

Change: the rock's foot is now inset to `SAEE_FOOT` (3) and the court out to `SAEE_TRENCH` (5) is a pit five blocks below the floor, so a trench two blocks wide runs 360 degrees round the base of each mountain, its inner half under the rock's overhanging brow, open to the sky like the ring of a moat. The rail that used to fence the whole court now rings the rock down at the pit's floor. The hill's rock carries on down into the pit (`haramSaee` answers y -5..-1), only the Saee reaches below the floor (`haram` returns -1 for y < 0 after the Saee), and the haram landmark's `ymin` drops from 0 to -5 so the pit is cut in `genChunk`. The round court's paving, lantern, oculus and green crown are unchanged.

Test: `test_the_round_courts_hold_the_hills_of_safa_and_marwa` now reads the pit and its fill, the pit's floor at y -5, the rail at the pit's floor and the rock under the hill; the hills, paving and crown assertions are unchanged.

Future: the pit is two blocks wide because the court's paving ends at radius 6.4; a wider trench would need the court and its galleries to grow.

## 2026-12-05: Fence the rim of the Saee trench

Keywords: haram, Saee, Masaa, Safa, Marwa, hill, trench, pit, rail, fence, rim, LATTICE, LIMEP, haramSaee, test_the_round_courts_hold_the_hills_of_safa_and_marwa, issue 11

Context: the pit round each hill's foot is open to the sky, so anyone crossing the round court could step from the paving straight into the five-block drop.

Change: a two-course fence now stands right at the pit's mouth: `haramSaee` puts `B.LATTICE` at y 1 and its `B.LIMEP` cap at y 2 on the court's paving between radius `SAEE_TRENCH` and `SAEE_PAVE` (5..6.4), in the same az 30..43 stretch as the pit, so the whole 360-degree ring is closed and the green running lane stops at the fence instead of running into the pit. The rail at the pit's floor is unchanged.

Test: `test_the_round_courts_hold_the_hills_of_safa_and_marwa` now reads the fence at the rim (`rim`), its cap (`rimTop`), the clear air above it (`rimClear`), the same fence on the far side of the pit (`rimSide`) and the fence closing over the lane (`rimLane`/`rimLaneTop`); the rail assertions are unchanged.

Future: the fence is two blocks tall and cannot be climbed; the green running lane now stops at it instead of running up to the pit.

## 2026-12-05: Light the green middle of the Masaa and run it

Keywords: haram, Saee, Masaa, Safa, Marwa, green, middle, middle area, ceiling, green lights, light strip, run, walk, walking sides, SAEE_MID, haramSaee, saeeDraw, saeeCrowd, test_the_masaa_runs_its_green_middle_and_walks_its_sides, test_the_green_crown_and_ceiling_strip_light_the_masaa, issue 11

Context: the one green strip ran the whole length of the ceiling and the crowd was split by its lane (eight walkers down the middle, twelve runners along the sides), so the hall's middle had no place of its own.

Change: the ceiling over the hall's middle (local `|z|` within `SAEE_MID` 8 of 44) now carries the green lights: the strip down the lane's centre plus a green band across the lanes every four blocks (lx 36..40), with plain lime panels beyond them toward the two courts. `saeeDraw` no longer picks walkers and runners: each of the twenty keeps its own place along the lane (`p.s`, turning back at the two courts) and `p.run` is `|p.s| <= SAEE_MID`, so they break into a run under the green lights and walk both sides of them, 1-1.4 against 2.5-3.4 blocks a second. `__saeeCrowd` reports the middle (`mid`), each person's place (`s`) and direction (`dir`) and the speed it keeps.

Test: `test_the_masaa_runs_its_green_middle_and_walks_its_sides` replaces `test_the_masaa_walks_its_middle_and_runs_its_sides`: it reads the seeded crowd, then sets everyone in the middle and everyone at ±20 blocks and reads the running, the walking, the legs and the arms each time; `test_the_green_crown_and_ceiling_strip_light_the_masaa` now reads the band across the middle and that the strip stops at the middle.

Future: the green lights cover the middle of the lane only, so the rest of the ceiling stays lime; the crowd can still clip the arcade piers at the lane's edges.

## 2026-12-05: Keep the green tiles midway between the hills of the Masaa

Keywords: haram, Saee, Masaa, Safa, Marwa, green, tiles, green tiles, midway, middle, floor, marble, PATH, GREEN, SAEE_MID, haramSaee, test_the_green_crown_and_ceiling_strip_light_the_masaa, issue 11

Context: the green paved lane (the `B.GREEN` line and the `B.PATH` band at lx 37..39) ran the whole 44 blocks from Safa to Marwa, so the green carpet reached both round courts instead of only the middle stretch under the lights where the people run, unlike the real hall.

Change: `haramSaee`'s floor line now paints the green line and its patterned paving only under the lit middle (`az <= SAEE_MID`); beyond it the lane is plain `B.MARBLE`, and the round paving round the two hills still wins at `court <= SAEE_PAVE`. The green tiles now sit midway between the two hills, exactly where the ceiling strip and the running zone already are.

Test: `test_the_green_crown_and_ceiling_strip_light_the_masaa` now reads `lane`/`path` at 20 blocks out as plain marble and adds `midLine`/`midPath`/`midEdge` (green at |z| 3 and 8) and `midOuter` (marble at 9), so both the middle and its edge are pinned.

Future: the green zone's edge is a hard line; a soft transition or a second strip of tiles near each court could follow if the hall wants more green light.

## 2026-12-05: Plain ground, a few green ceiling strips and calm arms in the Masaa

Keywords: haram, Saee, Masaa, green, tiles, floor, ground, marble, ceiling, lights, strips, green lights, arm, arms, hand, swing, animation, run, walk, crowd, SAEE_MID, haramSaee, saeeDraw, drawBotFig, test_the_masaa_is_a_tall_wide_hall_east_of_the_kaaba, test_the_green_crown_and_ceiling_strip_light_the_masaa, test_the_masaa_crowd_swings_its_arms_slowly, issue 11

Context: after the green was pulled into the middle, the lane floor still carried green tiles, and the runners' hands blurred: `saeeDraw` fed `f.arm=tm*9` into `drawBotFig`'s `1.3+Math.sin(b.arm*9)*.5`, which swung the arms about thirteen times a second. The middle is meant to be plain floor under a few strips of light.

Change: `haramSaee`'s floor is plain `B.MARBLE` right through the lane (the rock's base, the trench's mouth and the round paving stay), and the ceiling's green lights are three narrow strips down the lane (lx 35..36, 38..39, 41..42) over `|lz| <= SAEE_MID`, plain lime between and beyond them; the crown is untouched. `saeeDraw` gives a runner `f.arm=tm*.9+p.sw`, so the arm pumps about once a stride (roughly 1.3 swings a second), and a walker keeps `f.arm=0` and swings gently with its leg.

Test: `test_the_masaa_is_a_tall_wide_hall_east_of_the_kaaba` reads the lane's floor as marble, and `test_the_green_crown_and_ceiling_strip_light_the_masaa` checks the three ceiling strips, the lime panels between them and the plain floor right through the middle. `test_the_masaa_crowd_swings_its_arms_slowly` samples the running arms twice and holds their pace under 4 rad/s.

Future: the strips are one block wide; a soft glow on the floor below them could follow if the hall wants the light to reach the ground after all.

## 2026-12-05: Green checkpoint lines on the Masaa floor where the run begins

Keywords: haram, Saee, Masaa, green, floor, ground, checkpoint, line, start, run, pace, SAEE_MID, haramSaee, test_the_masaa_is_a_tall_wide_hall_east_of_the_kaaba, test_the_green_crown_and_ceiling_strip_light_the_masaa

Context: the lane's floor was plain marble right through the green middle, so nothing on the ground showed where the run begins and where it goes back to a walk.

Change: `haramSaee` lays a one-block green line across the lane's plain floor at `|lz| === SAEE_MID`, the two starts of the green middle, so the checkpoint sits directly under the ends of the ceiling strips. The rock, the trench, the paving and the rest of the floor are untouched.

Test: `test_the_masaa_is_a_tall_wide_hall_east_of_the_kaaba` reads green on the floor at `lz ±8` and marble a block either side of it; `test_the_green_crown_and_ceiling_strip_light_the_masaa` checks both green markers and keeps the plain floor between them.

## 2026-12-05: Green floor between the checkpoints and glowing light strips in the ceiling

Keywords: haram, Saee, Masaa, green, tiles, floor, ground, run, checkpoint, light, lights, strips, ceiling, roof, glow, glow tile, B.GLOW, T.GLOWG, emissive, emis, def, glaze, SAEE_MID, SAEE_TOP, haramSaee, test_the_masaa_is_a_tall_wide_hall_east_of_the_kaaba, test_the_green_crown_and_ceiling_strip_light_the_masaa

Context: the checkpoint lines were one green block wide, so only the two starts of the run showed green and the floor between them stayed plain marble; and the ceiling's green strips were ordinary `B.GREEN` tiles, shaded like the rest of the roof, so they only painted green rather than giving light.

Change: `haramSaee`'s floor paints `B.GREEN` over the whole run (`az <= SAEE_MID`) instead of at `az === SAEE_MID` only, so the floor between the two checkpoints is green up to the lines at either end and plain `B.MARBLE` from `|lz|` 9 outward. The ceiling's three strips (`lx 35..36`, `38..39`, `41..42`) are cut from a new block `B.GLOW` ("Green light", id 50) whose texture `T.GLOWG` is the same green glaze as `B.GREEN` but is defined with kind `'e'`, so `DEFS[...].emis` is true and the mesher burns it full bright: the strips glow over the run at any time of day. The crown, the rock, the rail, the trench and the paving are untouched, and `B.GREEN` itself stays an ordinary tile, so no other green in the game changes.

Test: `test_the_masaa_is_a_tall_wide_hall_east_of_the_kaaba` reads green across the run's floor (`lane`, `floor`, `short`, both marks) and marble just past it, and reads the ceiling strip as `B.GLOW` with `DEFS[B.GLOW].emis` true and `DEFS[B.GREEN].emis` false; `test_the_green_crown_and_ceiling_strip_light_the_masaa` checks the three strips are `B.GLOW` and the green floor runs between the two marks.

## 2026-12-06: Keep the Masaa's people on screen while the tawaf ring is in view

Keywords: haram, Saee, Masaa, people, crowd, figures, disappear, vanish, figure buffer, botGeo, botN, fillBotGeo, haramDraw, saeeDraw, drawBotFig, HARAM_CROWD, SAEE_CROWD, saeeCrowdReady, haramCrowdReady, reserve, thinning, test_the_masaa_people_stay_drawn_with_the_tawaf_ring_in_view, issue 11

Context: the Masaa's twenty people kept disappearing, sometimes all at once, as the camera turned. Every crowd in a frame is drawn into one shared vertex buffer (`botGeo`, 71145 slots) and the tawaf ring around the Kaaba draws first; its 250 people filled 70902 of those slots on their own, so `saeeDraw` found no room and drew nobody (facing the Kaaba from the lane: 0 of 20 drawn, facing away 6, down the lane 12). On top of that, half the hall's people were skipped past 24 blocks, so walkers popped in and out halfway down the lane, and a re-seed (`saeeCrowdReady=false`) pushed a second copy of the crowd onto the first instead of replacing it.

Change: while the Masaa is in sight (`Math.hypot(player.x-l.x-38.5,player.z-l.z) < farFog*1.5`) `haramDraw` stops at `botGeo.length/7-14000`, keeping room for the hall's twenty (one figure is 534 vertices) and for the prison, the lifts and the other players; the ring takes what is left. `saeeDraw` no longer thins its people out with distance, and it skips a figure it cannot fit instead of breaking out of its loop, so everyone keeps walking when the buffer is short. Both crowds clear their arrays when they re-seed, so a new world gets twenty fresh people rather than twenty more.

Test: new `test_the_masaa_people_stay_drawn_with_the_tawaf_ring_in_view` faces the lane toward the Kaaba, down it and away from it and reads all twenty drawn toward the Kaaba, some drawn whichever way it is faced, and the frame inside the figure buffer.

Future: with the hall in sight the ring still leaves its outermost walkers undrawn; a larger shared buffer, or a buffer per crowd, would let both draw in full.

## 2026-12-06: Keep the camera above stairs while sprinting
Keywords: stairs, sprint, camera, collision, 4-play, stepplayer, stepoff, test_sprinting_up_stairs_keeps_camera_above_treads
Context: Consecutive steps at sprint speed could accumulate camera lag and put the view underneath a tread.
Change: Cap the camera offset at one block when stepping up. Added a regression case that sprints up a long staircase and checks the camera height.
Future: Check the reported location separately if a particular staircase still clips.

## 2026-12-06: Add fish to lakes and large pools
Keywords: fish, lake, water, pond, fishpool, fishsurface, waterfishdraw, 4b-bots
Context: Fish were visible only in the aquarium.
Change: Give nearby water with a continuous 10-by-10 surface a small animated school, including player-built pools. Scan loaded chunks periodically and keep fish within the detected water.
Future: Schools are decorative and do not need save data.

## 2026-12-06: Play the Talbiyyah on loop across the Haram

Keywords: haram, Kaaba, Talbiyyah, Labayk, Labbayk, Allahumma, chant, loop, sound, talbiyyahTick, talbiyyahLevel, kaabaSpot, TestTalbiyyah, issue 25

Context: the Talbiyyah chant only sounded within 40 blocks of the Kaaba, so it started too late for someone who had already entered the Haram, and the request was for the "Labayk Allah humma Labayk" sound to run on loop from the moment the Haram is entered.

Change: `talbiyyahTick` now triggers across the Haram (radius 90 instead of 40), with the level fading over that wider span, so the chant begins on entry and loops continuously while inside; the on-screen "Labbayk Allahumma Labbayk" note and the `__talbiyyah` hook stay as they were. `TestTalbiyyah`'s far point moved from +80 to +130 blocks so it still checks the fade.

Future: the chant is still a synthesised drone rather than the spoken words; a fuller vocalisation would need recorded or speech-synthesised audio, which the game does not ship.

## 2026-12-06: Play a real Talbiyyah recording instead of the synth hum

Keywords: haram, Kaaba, Talbiyyah, Labayk, Labbayk, Allahumma, real audio, recording, mp3, base64, decodeAudioData, AudioBufferSourceNode, loop, talbiyyahTick, talbiyyahClip, TALBIYYAH_B64, __talbiyyah, TestTalbiyyah, issue 25

Context: after the chant was widened to the whole Haram, the sound was still a synthesised drone, so it read as a hum rather than the Talbiyyah. The game must stay one offline file with no network requests, so the clip had to be embedded.

Change: the hum's oscillators are gone. `src/5f-portals.js` now carries a 10-second mono MP3 of the Talbiyyah (muadhins of the Haramain, Internet Archive `TalbiyahByMuadhinsOfHaramain`) as base64 `TALBIYYAH_B64`; `talbiyyahClip` decodes it once with `decodeAudioData` and `talbiyyahTick` loops it through a gain that follows the Haram distance, muted when the tab hides or sound is off. The recording fades in and out so the loop does not click. `__talbiyyah()` now also reports `audio` once the clip has decoded, and `TestTalbiyyah` waits for it. The build grows from ~775 KB to ~829 KB.

Future: the clip is one 10-second phrase; a longer or multiple-voice recitation would grow the file. The recording has no explicit licence beyond archive.org's `opensource_audio` collection, so check it before a commercial release.

## 2026-12-06: Give the Talbiyyah a distant hall mix

Keywords: haram, Kaaba, Talbiyyah, Labayk, Labbayk, Allahumma, atmosphere, reverb, distant, background, ambience, loop, mp3, base64, TALBIYYAH_B64, talbiyyahClip, talbiyyahTick, issue 25

Context: the embedded recording was a dry, close-miked 10-second phrase, so next to the game's other sounds it read as a voice standing in the room rather than the Haram's ambience, and the loop repeat was easy to pick out.

Change: the embedded clip is now a 23.5-second seamless loop of the same muadhins, low-passed and high-passed into a distant hall, softened with three layers of echo tail and gentle compression, and lightly widened; the seam is crossfaded so the loop does not tick. It is normalised to half scale and its level is unchanged in code, so the chant now sits under the game as background. `TALBIYYAH_B64` grows from 54 KB to 126 KB and the build from ~829 KB to ~901 KB; the hook, fade, mute-on-hidden and `TestTalbiyyah` are untouched.

Future: the source recording and its licence caveat are unchanged; a proper commercially licensed recitation is still the right swap for release.

## 2026-12-06: Loop the whole Talbiyyah and carry it quieter

Keywords: haram, Kaaba, Talbiyyah, Labayk, Labbayk, Allahumma, cut off, chopped, phrase, loop point, seamless, background, quieter, level, peak, TALBIYYAH_B64, talbiyyahTick, atmosphere, issue 25

Context: the previous embedded loop snipped 4 s to 27 s out of the recording and crossfaded the seam, so the recitation stopped in the middle of a phrase on every repeat. It also sat too high in the mix to read as background.

Change: the clip is now the whole 32.9 s recording with its 0.4 s of opening room tone and its own dying-away ending, run through the same distant-hall chain, so the loop point falls in silence and no phrase is cut; the tail the echo filters add past the end is kept and the ends get only a 20 ms de-click. The mix is normalised to a 0.32 peak (RMS 0.099, down from 0.211) so it stays under the game. `talbiyyahTick`, the distance gain, the mute-on-hidden and `TestTalbiyyah` are unchanged. `TALBIYYAH_B64` grows from 126 KB to 192 KB and the build from ~901 KB to ~967 KB.

Future: the single embedded clip is now 138 KB of the page; a shorter phrase-level excerpt could win back ~60 KB if size ever matters. Licence caveat unchanged.

## 2026-12-06: Rebuild the phone HUD as one top row and a landscape rail

Keywords: hud, phone, portrait, landscape, rail, drawer, btnMore, drQuest, drPass, drSet, drCon, mission strip, one line, missionMin, missionUser, --mp, pointer events, look drag, __hud, hudLayout, drawerSet, TestPhoneHud, 390x844, 844x390

Context: on a 360-390 px phone the top row measured about 257 px of the 268 px available and the mission card spanned the whole look-drag area, so a drag meant to turn the view stopped on the card; in landscape the HUD stacked over the world and the mission plus prayer cards crowded the view. The approved mock puts one row of five chips over a one-line mission strip in portrait, and a left rail with a drawer in landscape.

Change: `src/1-head.html` moves `#map` into `#top` (still 122x100 absolute on a wide screen, a 44 px static chip on a phone), adds `#btnMore`, wraps the join, ground, lift, helicopter and passport chips in `#ctxchips`, adds the `#drawer` with `#drQuest`, `#drPass`, `#drSet` and `#drCon`, and limits pointer events to the HUD's buttons, chips and the drawer so the mission strip is no longer a dead zone. Two media blocks do the layouts: `max-width:520px` gives the five-chip row with a plain prayer-time clock, the mission collapsed to one line and the drawer as a bottom sheet; `(orientation:landscape) and (max-height:480px)` gives a 56 px full-height left rail carrying the pills, a `--mp` progress strip on its edge, the joystick 64 px in from the rail, and the drawer to its right holding the mission and prayer cards. `src/7-ui.js` adds `hudLayout()` (reparents those two cards when the orientation changes), `drawerSet()` and the `__hud()` hook; the menu closes on Close, on a tap outside it, when it opens a card, and it refuses to open over a card. `src/5-game.js` remembers a manual expand/collapse with `missionUser`, starts collapsed on a phone and publishes mission progress as `--mp`. `src/4b-bots.js` measures the rail as a side band so name tags still show beside a full-height HUD. Tests: `_hud_open` opens Quests or Settings from the menu row on a phone, and `TestPhoneHud` covers 390x844 (five chips in one row, one-line strip, the four menu rows, a look-drag through the strip) and 844x390 (rail width, joystick clear of it, mission in the drawer).

Future: the drawer's height is capped at 62vh on a phone, so a much longer extension of its rows would scroll rather than fit; the strip's own buttons are the only tap targets on it, and the map stays a free-standing canvas on wide screens instead of joining the row.

## 2026-12-06: Remove the tall pillar buildings on top of Masjid al-Haram
Keywords: haram, Masjid al-Haram, HARAM_TOWERS, tall pillars, roof terrace, clock tower, issue 33, test_haram_has_the_expansion_clock_tower_and_clearly_black_stone
Context: Issue #33 asked to remove the tall pillars on top of Masjid al-Haram. The six thin tall tower-buildings (6-8 wide, 23-33 blocks tall) of `HARAM_TOWERS` sat on the mosque's roof terrace beside the Abraj Al-Bait clock tower and read as tall pillars on top of the mosque.
Change: `HARAM_TOWERS` in `src/3a-world.js` now keeps only the Abraj Al-Bait clock tower (`[-68,-4,7,8,47]`); the six smaller towers are removed, so `haramHotel` no longer draws them and their cells become the underlying roof terrace. The clock tower and its test assertions are unchanged.
Future: If the roof terrace looks too bare, a lower parapet or dome line could be added in their place; the clock tower remains the dominant vertical on the west side.

## 2026-12-06: Cap the Haram arcade so its piers stop at the roof
Keywords: haram, haramRing, double arcade, tall pillars, piers, issue 33, roof, mataf, 3D model
Context: The user's screenshot showed thin white pillars rising straight into the sky all round the mataf. `haramRing` had no upper bound, so at every fourth pier (`(along&3)===0`) it returned marble for any `y`, and the landmark loop took it to `l.h` (47), turning the low double arcade into a ring of 47-block pillars.
Change: `haramRing` in `src/3a-world.js` now returns `-1` above `y===11`, so the piers, arches, walkway and parapet stay a two-tier arcade 11 blocks tall as the TurboSquid model shows. The Haram now reads as a low flat-roofed complex with the octagonal arcade, gallery arches, small domes and perimeter minarets. Added a scan proving no isolated solid column reaches above the roof.
Future: The gallery upper deck still rises to 17; if the model's flatter profile is wanted next, lower the outer galleries rather than the ring.

## 2026-12-06: A black Kaaba with a prominent Black Stone in a silver case
Keywords: Kaaba, kiswah, Black Stone, Hajar al-Aswad, silver case, gold band, gold door, B.KISWAH, T.KISWAH, haramDraw, issue 33, test_the_kaaba_is_black_with_a_black_stone_in_a_silver_case
Context: The user asked for the Kaaba to be black, not white, and for the Black Stone to stand out like the modern one with a case around it. The Kaaba's blocks were `B.STONE` (grey), so it read white whenever the custom mesh was culled or seen from afar, and the mesh drew the black stone behind its silver plate, so the plate hid it.
Change: added `B.KISWAH`/`T.KISWAH`, a near-black cloth tile with soft vertical folds (not in the hotbar, so it never appears in the inventory), and the Kaaba now uses it for its walls and roof while keeping the gold band and gold door. In `haramDraw` the Black Stone is now a black stone proud of a larger silver case with gold inner lines, mounted on the east face about 1.35 blocks above the floor. Test: `test_the_kaaba_is_black_with_a_black_stone_in_a_silver_case`, and the Masaa/Kaaba test now expects `B.KISWAH`.
Future: the case is a stack of boxes; a translucent glass pane could be added later. The kiswah block stays out of the build inventory.

## 2026-12-06: Set the Black Stone into the Kaaba's eastern corner
Keywords: Kaaba, Black Stone, Hajar al-Aswad, corner, silver case, gold lines, haramDraw, issue 33, realism
Context: The user asked for the Black Stone to sit in the corner and look closer to the real one: a dark stone set into a silver frame on the eastern corner, not a plate in the middle of the face.
Change: `haramDraw` now mounts the Black Stone at the Kaaba's +x/+z corner, rotated 45 degrees to face out, about 1.5 blocks above the floor. The stone is a warm near-black block proud of a larger silver case with beveled corner pieces and gold inner lines. The Kaaba blocks and the gold band/door are unchanged.
Future: The case is still built from boxes; a real oval frame would need a small mesh primitive rather than `part` boxes.

## 2026-12-06: The Black Stone in a pointed-oval silver mount

Keywords: Kaaba, Black Stone, Hajar al-Aswad, silver mount, bezel, navette, pointed oval, kiswah, gold seams, BSTONE, blackStoneDraw, bsFrameAt, bsStoneAt, __blackStone, haramDraw, 4b-bots, issue 33, test_tawaf_uses_slow_bot_figures_with_small_movement_variation
Context: The user sent a photo of the real Black Stone's silver mount and asked the game's stone to look like it. The old mount was a rectangular silver plate with a large black inset and two gold bars, so from close up it read as a window or a door rather than the stone.
Change: `src/4b-bots.js` now builds the mount once as `BSTONE` in the stone's local frame: a four-band polished silver bezel whose outline is a pointed oval (two circular arcs meeting at top and bottom), a side wall closing it against the corner, and a shallow mottled dark dome inside. `blackStoneDraw` transforms that geometry into `botGeo` each frame at the same corner and height as before. The old rectangular case and its gold bars are gone; the kiswah gets thin gold seams above, below and beside the mount on the two faces instead. `__blackStone` reports the frame and stone vertex offsets so the tawaf test checks the real colors. Test: `test_tawaf_uses_slow_bot_figures_with_small_movement_variation`.
Future: the bezel is 32 flat segments, so it reads faceted at very close range; a smoother outline needs more segments or a curve shader. The gold panel seams are straight boxes, not the real calligraphy embroidery.

## 2026-12-06: Kaaba base band and a smaller, flatter Black Stone mount

Keywords: Kaaba, base, kiswah, gold pattern, checker tiles, shadharwan, B.KISWAHB, T.KISWAHB, Black Stone, silver mount, bezel, BSTONE, blackStoneDraw, haramDraw, issue 33, test_the_kaaba_is_black_with_a_black_stone_in_a_silver_case
Context: The close-up showed the Black Stone mount as a thick grey disc standing off the corner, and the Kaaba's base was still plain black while the reference photo has a gold tile band all round the bottom.
Change: the mount's pointed-oval bezel is now 0.60 x 0.92 blocks and only 0.06 blocks proud, with a brighter silver and a per-facet side-wall gradient; the stone dome is smaller and its centre is warm dark brown instead of a black hole. The gold seams moved in beside the smaller mount. A new `B.KISWAHB` block with `T.KISWAHB` (4 x 4 gold tiles with dark mortar and a darker centre) is returned for the Kaaba's `y===1` course on every side, so the yellow band wraps the whole base; the gold door still cuts through it. The test now checks the base on two faces and its gold colour.
Future: the base is one course tall; the reference band is closer to 1.5 m, so a second course may be wanted. The gold seams are straight boxes, not embroidery.

## 2026-12-06: Remove the gold seams around the Black Stone

Keywords: Kaaba, Black Stone, gold seams, panel, frame, haramDraw, kiswah, issue 33
Context: The user asked to remove the thin gold lines framing the Black Stone's mount, which read as a picture frame around the stone.
Change: `haramDraw` no longer draws the four horizontal and two vertical gold seam boxes around the mount. The gold door, the hizam band and the gold-tile base band are unchanged.
Future: none.

## 2026-12-06: Protect Masjid al-Haram's floor square, not the ground round it
Keywords: haram, Masjid al-Haram, Kaaba, protection, protected landmark, protectedLandmarkBlock, haramProtected, HARAM_SQ, floor, marble square, build, place, issue 30, test_only_the_haram_itself_and_its_floor_square_are_protected
Context: Issue 30 asked that players cannot build in Masjid al-Haram, that the protected zone cover only the building rather than the whole 192x150 landmark footprint (which also fenced off the open ground around it), and that the floor be protected too. Placing was never checked at all: `act` only tested protection when breaking, and the fixed landmark box (`l.ex`/`l.ez`) was the protection zone.
Change: the Haram's paving now runs out to a plain marble square `HARAM_SQ` = 66 blocks from the Kaaba (ten past the courtyard's ARCH rim at 56), with a five-deep marble skirt under the new ring so its edge never floats. `haramProtected` replaces the box test for the haram: a cell is protected when it is inside that floor square from the floor up to the building height, or when the haram builder raises anything there (gate lobbies, minarets, the clock tower, the west apron's paving). `act` now refuses placing as well as breaking there. The `landmarks` ticket hall keeps its old box. Existing saves still load; blocks a player put inside the Haram before this fix stay until removed.
Future: the space above the building height (y0+47) is not protected, so a tower built outside the square could still reach over the roof; a save migration could strip old edits inside the square.
Test: `test_only_the_haram_itself_and_its_floor_square_are_protected`.
## 2026-12-06: Fix builders teleporting away when the player comes near

Keywords: bots, builders, teleport, jump, snap, botRespawn, botStep, botTick, botUnstick, mvT, give way, issue 34, 4b-bots, test_a_builder_stays_put_when_the_player_walks_up_to_it

Context: issue #34 - the builder bots jumped to another spot as soon as the player walked close. `botTick` respawned any builder whose body was within 2.76 blocks of the player (8-20 blocks away, `botRespawn`), and a builder whose path the player blocked was refused by `botStep`'s 3-block rule, so the stuck watch (`mvT` + `b.stk`) counted the wait as being stuck and moved it through `botUnstick`, while a stuck tidy or build step fell back to `botToSite`/`botEject`, all of which place the bot somewhere else in one frame.

Change: `src/4b-bots.js` only. `botStep` returns -2 (with `b.mvT` reset) when the player, not the world, is what stops the step, and the wander, build and tidy callers treat -2 as "wait for the player" instead of retrying, re-planning or moving the builder, so a blocked builder is never mistaken for a stuck one. The proximity respawn is replaced by a give-way on real contact only (under 1.1 blocks): that builder walks out along the line away from the player at normal speed instead of jumping. Approaching a builder now changes nothing about it. Test: `test_a_builder_stays_put_when_the_player_walks_up_to_it` walks the player in from 8 to 2 blocks and stands beside the builder for 3 s of game time, and fails if any single tick moves it more than 0.6 blocks (a builder walks at most 0.22 per tick).

Future: the one-off `startPlay` respawn in `7-ui.js` (`botRespawn` for builders further than 26 or nearer than 7 blocks on a fresh world load) is unchanged; it runs at load, not while walking.

## 2026-12-07: Open the Haram's gates, set its neighbours back and level its ground

Keywords: haram, Masjid al-Haram, gates, entrances, King Abdulaziz Gate, King Fahd Gate, King Abdullah Gate, Umrah Gate, Al-Fath Gate, Masaa, Saee, haramGate, haramSaee, haramRing, HARAM_TOWERS, clock tower, Abraj Al-Bait, Grand Mosque, FIXED, colInfo, grade, esplanade, levelling, gatherLms, issue 37, test_every_gate_is_a_level_walkthrough_and_the_neighbours_stand_back

Context: Issue #37 reported that the Haram's entrances needed fixing, that the Haram was too close to the clock tower and the Grand Mosque, and that its floor was not level with the ground near the Grand Mosque. The gates were 5-tall arches onto a 13-wide, 4-tall tunnel; `haramRing`'s `d>=56&&d<=62` band left a marble post standing in the middle of the north and south approaches; the east (Al-Fath) gate ended at the Masaa's 2-block east wall. The Grand Mosque's fixed box (at `-520,165`) overlapped the Haram's footprint by 13 blocks, and because it comes later in `FIXED` its y0=15 apron cut the Haram's y0=20 ground inside its ring, so the north side had a 5-block drop at the paving square's edge. The clock tower stood partly on that paving, 5 blocks from the square.

Change: `haramGate` now cuts a single wide pointed doorway (7 wide, 7 tall in the middle) and a 13-wide, 8-tall passage through the galleries and the mataf's arcade, so a gate reads as a gateway rather than a low tunnel. `haramSaee` opens a 3-wide doorway in the Masaa's east wall, and the matching bay of its west arcade, on the Al-Fath gate's axis, so that gate opens into the hall and on to the mataf. `haramRing` is only the 30..33 square band; the stray diamond that put posts in the gate approaches is gone. The Abraj Al-Bait clock tower moved from lx -68 to -88, 16 blocks clear of the paving square. The Grand Mosque moved from `-520,165` to `-520,100`, so its box is 52 blocks from the Haram's and the two no longer share a levelling ring. `colInfo` grades the Haram out over 40 blocks instead of 16, and `gatherLms`'s fixed-landmark margin grew to 44 so those columns see it, giving the floor square a level esplanade that meets the desert instead of a mound. Test: `test_every_gate_is_a_level_walkthrough_and_the_neighbours_stand_back`; the clock probes in `test_haram_has_the_expansion_clock_tower_and_clearly_black_stone` moved with the tower. All 13 Haram/Masaa tests pass.

Future: the village at `(-620,310)` still touches the Haram's south-west footprint corner (4-block gap); moving it off the esplanade would tidy that corner. The gate heads are still rectangular voxel steps rather than true curves.

## 2026-12-07: Sink in water, swim up while Jump is held

Keywords: water, swim, sinking, descend, ascend, buoyancy, jump, space key, player.water, stepPlayer, 4-play, issue 32, test_player_sinks_by_default_and_rises_only_while_jump_is_held

Context: Issue #32 asked that a swimmer descends automatically on entering water, ascends while the Jump/Space key is held and descends again when it is released. Before this the player floated: `stepPlayer` eased the body to a surface equilibrium (`yeq`), so entering water lifted the head out of it and letting go changed nothing.

Change: `src/4-play.js`, the water branch of `stepPlayer`. Without the aquarium's swim-up stair, the vertical target is now +3.2 while Jump is held below the surface and -1.6 otherwise, so entering water sinks the player at once and Space is the only way up. The stair (`aquariumStairSurface`) still follows its surface curve, and the climb-out, `Swim to shore` helper and `waterT` timer are unchanged. The e2e test `test_player_floats_and_can_swim_out_of_the_lake` became `test_player_sinks_by_default_and_rises_only_while_jump_is_held`: it measures a 0.5-block sink, a rise with Jump held, a sink again after release, then swims to the shore with Jump held.

Future: the surface equilibrium still caps a held Jump at the water line, so a player cannot leap out of deep water by holding Space alone; the shore climb-out and the helper remain the ways out.

## 2026-12-07: Keep blocks out of a knowledge chest's beacon light

Keywords: chest, knowledge chest, beacon, beacon light, beam, gold light, beamQuad, rebuildBeams, BEAM_H, BEAM_R, chestBeamCell, setBlock, act, editor, /editor set, placement guard, issue 35, 3b-chunks, 3-gl, 7-ui, 5h-net, test_no_block_can_be_placed_in_the_beacon_light_above_a_chest

Context: Issue #35 - blocks could be built into the gold light a knowledge chest shines. The beam is a thin column 22 blocks tall above the chest (`rebuildBeams` in `3-gl`), so a block put in or beside that column had the light running straight through it, and nothing refused the placement.

Change: `src/3b-chunks.js` gains `BEAM_H`/`BEAM_R`/`BEAM_KEEP` and `chestBeamCell(x,y,z)`: true for a cell in the 3x3 column from the cell above a standing chest up to `BEAM_KEEP` (8) blocks over it, checked against the chunk's chest list (and skipped when the chest has since been removed). The guard stops at the height a child builds in because the beam runs 22 tall: refusing a whole 22-block shaft would also refuse the top of an ordinary tower built over a chest, so higher up a block is allowed and the light ends at it. `setBlock` refuses any block (water excepted) in that column, so the guard covers every placement path at once: the player's tap, the builders, a guest's edit and `/editor set`. `act` in `7-ui.js` shows "Keep the beacon light clear." before placing, and the console editor's protected-cell check names it too (`5h-net.js`). `rebuildBeams` now stops a beam at the first block above its chest instead of drawing through it, so a save built before this change cannot show light passing through a block. Test: `test_no_block_can_be_placed_in_the_beacon_light_above_a_chest` checks the guard's reach (the column and its neighbours up to eight blocks, not above that or two cells out), refuses a tap into the column beside a chest with the message, and still places a block just outside it and one above the kept stretch.

Future: water may still flow into a beam's column (`setBlock` allows it); the beam then passes through the water, which is drawn transparent. A beam edge is still a hard cut at the block that stops it, not a fade.

## 2026-12-07: Fix the prison landmark count, the aquarium lift test and the save round trip's builder record

Keywords: gatherLms, margin, 44 blocks, esplanade, haram, grade, colInfo, landmark gather, Open Air Prison, GZ, gzD, gzSea, village, FIXED, groundTop, test_the_prison_is_walled_on_its_land_sides_with_open_sea_to_the_east, test_water_elevator_rises_and_stairs_can_be_swum, test_export_reset_import_restores_everything, aquarium, water lift, jump held, swim up, stepPlayer, bots, getBot, botLoadState, botSaveState, e2e, 3a-world, 4b-bots, 5c-save

Context: The e2e workflow went red on main. (1) `test_the_prison_is_walled_on_its_land_sides_with_open_sea_to_the_east` counted one landmark after c57debc widened `gatherLms`' fixed-landmark margin to 44 for the Haram's 40-block esplanade. The landmark was the fixed village (`FIXED[6]`, id 6, at 1142,1045, box 20x20) about 47 blocks west of the prison wall: it does not stand in the prison or its sea, and it was counted only because the test's last `groundTop` calls leave `chunkLms` holding a gather around (1195,1049) and the 44-block margin reached 17 blocks further than the old 17/9 margins. (2) The aquarium test let the player sit in the 13-block lift with no input, which now sinks by design since b76f975 (issue 32). (3) `test_export_reset_import_restores_everything` failed once with `Cannot set properties of undefined (setting 'done')`: its set-up wrote `bots[0].done=[...]` right after `freeze_bots()`, and builders are only spawned inside `stepBots`, which that call replaces with a no-op, so on a slow runner the bot array was still empty.

Change: `src/3a-world.js` `gatherLms` now gives each fixed landmark the margin its own levelling reaches: the Haram keeps 44 (its esplanade grades out 40), every other fixed landmark keeps the 17/9 it had before c57debc (their apron grades out 16). Nothing about the Haram's esplanade changed; the prison check no longer sees a neighbour's landmark, and the assertion stays. The aquarium test holds Jump for the lift leg (the swimmer rises 12.98 blocks from the bottom to the water line; the stairs leg is unchanged and still climbs 13 with the forward key). The save test now writes the finished-structure record through `getBot(0)`, which creates the builder if none has spawned, instead of indexing a possibly empty `bots`.

Future: the 17/9 margins for the other fixed landmarks are still hand-tuned to their 16-block apron; a landmark that ever grades out further needs its own margin like the Haram's.

## 2026-12-07: Rebuild the Haram's upper gallery as one floor with piers under it and two ways up

Keywords: haram, masjid al-haram, mataf, arcade, gallery, upper floor, roof, parapet, HARAM_DECK, HARAM_ROOF, HARAM_TOP, HARAM_STAIR, HARAM_UP, haramDeck, haramParapet, haramStair, haramRing, haramDomes, HARAM_DOMES, inSaee, plane grid, piers, arch, lintel, gate passage, haramGate, stairs, roof well, 3a-world, test_the_mataf_is_ringed_by_a_double_arcade_under_domes, test_the_upper_gallery_is_one_floor_carried_on_piers_and_two_ways_up, issue 38

Context: Issue #38. The galleries round the mataf stepped up in sealed bands: the arcade had a walkway at 9 under a cornice at 10 and a parapet at 11, the three arms and the roof each sat at their own level, and the slabs hung as much as five blocks past the last pier. The upper floor could not be walked at all from the court, there was one stair and it landed under the three western ceramic domes, and the roof had no parapet that followed its edges.

Change: `haramRing` is now the mataf's own arcade at one gallery level: floor at 9 (`HARAM_DECK`) on piers at the post lines every 8 blocks, the court rail at 10, an open upper arcade 10-16, one roof at 17 (`HARAM_ROOF`) and a parapet at 18 (`HARAM_TOP`) along every edge of the deck (`haramDeck` gives the footprint, `haramParapet` its edge). The north band is the King Abdullah hall's front, a plain wall 1-17 for the gates to cut; the Masaa's footprint stays with `haramSaee`. The east, west and south galleries use the same levels and carry their floor on a plane grid of piers on both axes, so every slab cell is within four blocks of a supported line instead of hanging free (the old rows of piers followed the arm they stood in and left the seams at the diagonal unsupported). Each gate passage now gets one lintel course of arch at 8 to carry the floor across it, kept off the passage's open mouth so nothing of the building stands over the mataf. Removed the cornice/parapet bands at 10-11 and the stepped arm levels. Two stairs, `haramStair`, one block a step and solid to the paving: the court stair, nine steps in the south-west of the mataf (`HARAM_STAIR`) up through a gap in the court rail onto the floor at 9, and the roof stair up the west aisle (`HARAM_UP`, moved to z -28..-19 to clear the three western ceramic domes) rising through a well cut in the roof, railed round it, and landing level with the deck at 17. `HARAM_DOMES` moved onto the deck and `haramDomes` skips the Masaa. The northern expansion's colonnade no longer stands over the courtyard band. Tests: `test_the_mataf_is_ringed_by_a_double_arcade_under_domes` rewritten to the one floor at 9 / one roof at 17 levels, and the new `test_the_upper_gallery_is_one_floor_carried_on_piers_and_two_ways_up` walks from the mataf up the court stair to the gallery, on up the roof stair to the deck, and scans every gallery slab for a pier or wall under it and the mataf for anything standing over it.

Future: The gallery floor is plain marble with lanterns on one row and no shopfronts, mihrab or escalators; the two stairs are the only ways up. The upper arcade is a repeating bay every 8 blocks, so it reads regular rather than like the model's irregular bays.

## 2026-12-07: Set the roof stair back from the Haram's roof edge and rail its well

Keywords: haram, roof stair, HARAM_UP, haramStair, roof well, rail, parapet, HARAM_TOP, fall, safety, deck, 3a-world, test_the_upper_gallery_is_one_floor_carried_on_piers_and_two_ways_up

Context: The stair up to the roof came out at the very rim of the deck: its outer column stood two blocks from the outer wall, the well it cuts in the roof was a 5x7 hole with no side rails at all (the rail test asked for `lx===HARAM_UP.x0-1||lx===HARAM_UP.x1+1` from inside the flight's own x guard, so it could never fire), and the parapet was a single course at 18 that a jump could top. A player could walk straight into the hole or over the edge.

Change: `HARAM_UP` moved from x -50..-45 to x -47..-43, leaving four blocks of deck between the well's rail and the outer parapet, and kept in the dome-free stretch of the west aisle at z -28..-19. Moving it to z -10..-3 (mid-aisle) was tried and reverted: the landing came out between the domes at (-48,0) and (-40,0), whose solid bases at 17..19 wall the deck round them, so the walk to the rest of the roof was cut off. `haramStair` now tests the well's rail before the flight's own footprint, so the rails either side of the well exist at all, and both those and the rail across the well's mouth are two courses (18 and 19). The parapet on every edge of the deck is two courses too (`haramRing` and `haram()` at `HARAM_TOP` and `HARAM_TOP+1`), so a jump no longer clears it. Test: the new gallery test also checks that the stair stands at least four blocks in from the deck's edge and that the parapet is solid at both 18 and 19.
Future: the real building also connects its levels with ramps and escalators, not only stairs; a ramped way up through the expansion would be closer still.

## 2026-12-07: Stand the expansion minarets on the court floor and add an x/y/z readout

Keywords: haram, minaret, haramMinaret, northern expansion, Masaa, saeeCourt, trench, rim rail, footing, floating block, HUD, xyz, readout, coordinates, 7-ui, 1-head, #xyz, xyzTick, test_the_expansion_minarets_stand_on_the_floor_of_the_masaa_court, test_the_corner_readout_names_the_block_you_stand_in

Context: The northern expansion's two south minarets stand at (±40,-31), where the expansion's front meets the Masaa's north court. `haram()` checked the Masaa first, so the court's trench and rim rail cut the tower's base away: its y=1 course hung over air in six cells and the shaft above was chopped, so the tower read as floating a block up. Reporting a problem in the map also meant guessing coordinates by eye.

Change: `haram()` now places the four expansion minarets before `haramSaee`, with a stone footing at y=0 under each tower's 7x7 footprint, so the base is solid to the floor and the tower rises whole out of the court's paving (checked: no column in the four footprints starts above air, and the shaft, arch rings and gold finial are intact). New `#xyz` readout in the top-right corner on desktop: `xyzTick` in `7-ui.js` (called from `frame`) writes `x: … y: … z: …` for the block under the player, at most once per change; it hides in touch mode and on windows under 640px. Tests: `test_the_expansion_minarets_stand_on_the_floor_of_the_masaa_court` and `test_the_corner_readout_names_the_block_you_stand_in`.
Future: the readout is desktop only and shows the block the feet are in, not the block being aimed at. The Masaa's own rock skirt still begins a course above the pit floor and its rim rail at court exactly 5.0 sits over the trench edge — pre-existing, untouched here.

## 2026-12-07: Stand the Masaa's four minarets on paving instead of a pad over the court's trench
Keywords: haram, masaa, minaret, floating, haramMinaret, HARAM_MIN_Z, haramSaee, SAEE_TRENCH, court, trench, footing, xyz readout, 3a-world, test_the_expansion_minarets_stand_on_the_floor_clear_of_the_masaa_trench
Context: Reported with the new corner readout at `x: 540 y: 35 z: 1248`. The Haram sits at world (504,1269) with y0 20, so that point is local (36,-21) in the Masaa, looking at the expansion minaret at local (40,-31). The tower's base was a 7x7 stone pad at y=0 with the court's trench (B.AIR at y=0 for court <= SAEE_TRENCH) running along both of its flanks, so from the court it read as a block of stone hanging over a hole. The earlier fix only made the pad solid; it did not move the tower out of the trench.
Change: `HARAM_MIN_Z=[-48,-55]` in `src/3a-world.js` replaces the `Math.abs(lz+41)-10` fold: the four minarets now stand in two rows on the northern expansion's front, north of the Masaa's court (footprints z -45..-51 and -52..-58), where the esplanade paving is solid all round. They are still drawn before `haramSaee`, still keep the stone footing at y=0 under the 7x7 footprint, and still rise to the same gold finial. Test renamed to `test_the_expansion_minarets_stand_on_the_floor_clear_of_the_masaa_trench` and moved to the new positions.
Future: The court's rock still has its trench ring and rim rail (pre-existing, see the 2026-12-07 parapet entry); nothing else was rebuilt. Verified with a Node harness loading the real painters: all four towers report 0 courses whose block at y=1 has no solid block under it, and their y=0 ring is paving (ARCH/MARBLE/PATH) rather than the trench.

## 2026-12-07: Ground the expansion's parapet where it rides over the Masaa's roof
Keywords: haram, northern expansion, parapet, floating, slit, Masaa, roof, haramSaee, SAEE_TOP, sill, King Abdullah expansion, 3a-world, test_the_expansion_parapet_stands_on_the_masaa_roof_instead_of_hanging_over_it
Context: Reported with the corner readout at `x: 544 y: 35 z: 1249`: the player stands on the Masaa's roof (world (504,1269) + y0 20, so local (40,15,-20)) looking north at the expansion's front. That front is a wall at 16-19 (`y` 16-18 MARBLE/ARCH, `y` 19 ARCH) along `lz===-30` and `ax>=39`, and it runs over the Masaa's footprint, where `haramSaee` owns everything up to `SAEE_TOP+1` (15) and answers `B.AIR`. The wall was therefore a course taller than the roof it crossed, standing on a slit of air: rays under it reached the roof twenty blocks behind, so the whole 13-block length read as floating.
Change: `haram()` now lays a course of carved limestone at 15 under the expansion's parapet along its whole line over the Masaa (`ax<=42`, `lz -53..-29`, where `ax>=39||lz===-52||lz===-30`), placed before `haramSaee` with the minarets, so `haramSaee`'s air no longer cuts the parapet's base away. Nothing else moved: the Masaa's roof at 14 is still the walkable floor, the parapet still reaches 19 and keeps its arch top, and the cells over the open roof away from the wall stay empty. Test: `test_the_expansion_parapet_stands_on_the_masaa_roof_instead_of_hanging_over_it`.
Future: the west gallery arm's roof at 17 still reaches over `lz -31..-29` at `ax 34..38`, one course above the expansion's roof at 15; it is carried by the roof either side and sits outside this report, so it was left as it was.

## 2026-12-07: Ground the gallery roof, the expansion walls and the outer screen where the Haram's parts meet

Keywords: haram, northern expansion, west gallery, roof, overhang, floating, slit, parapet, terrace, pit, outer wall, lattice, screen, plinth, haramRing, haram, HARAM_ROOF, 3a-world, test_the_haram_has_no_course_hanging_over_open_air_where_its_parts_meet

Context: Follow-up to the parapet report at `x: 544 y: 35 z: 1249`. The west gallery's arm (footprint `ax 34..52`, `lz -31..52`) reaches one row past the expansion's front wall at `lz===-30`, into the expansion's footprint (`lz -53..-29`, `ax<=42`), which the expansion does not build at `ax 34..38`. So the arm's roof at 17 and its gallery floor at 9 stood one row inside the expansion's hall, the roof hanging a course above the expansion's roof at 15 with a slit of air under it. A scan of the whole Haram for solid cells with air directly under them turned up three more of the same family: the ring's north band (`haramRing`, `m 30..33`, `lz<0`) answered `B.MARBLE` at 19 over a hollow 18, so a whole course of the expansion's front floated above the band's roof at 17 and the band's corner bays left pits in the expansion's terrace at 15; the expansion's plinth (`y` 1-2) stopped at `ax<=40, lz -51..-31`, so the outer columns of its side walls (`ax 41..42`), its north wall at `lz===-52` and its front wall where it crosses the gallery's ground hall all began at 3, two blocks above the paving; and the gallery's outer screens at `depth 52` began at 3, so every bay of the Haram's outer wall hung two courses up between its posts.

Change: four rules in `src/3a-world.js`. `haram()`'s gallery arm returns `-1` at `lz===-31 && ax<=42`, so the arm stops at the expansion's front wall and the expansion owns that row. `haramRing` fills `y<=HARAM_ROOF` with marble across the whole north band (`lz<0`) instead of only where `ax<az`, so the band is one plain wall to its roof as its comment says: its corner bays are solid, the terrace has no pit there, the roof at 17 stands on a course at 16, and nothing of the band reaches 19. The expansion's plinth now also runs under its wall lines (`ax>=40||lz===-52||lz===-30`). The gallery's outer screen at `depth 52` returns lattice from `1` rather than `3`, so it runs down to the paving between its posts; the gate doorways still cut their openings first, and the entrances' `y<=5` bays stay open. Tests: the new `test_the_haram_has_no_course_hanging_over_open_air_where_its_parts_meet` scans the junction for courses at 16-19 with air under them, the expansion's wall lines for a gap at 1-3, the band's roof for cells over a hollow, and the outer wall for bays starting above the paving, and checks the gallery's roof still exists either side and the outer screen reaches down.

Future: a scan of the Haram's remaining courses with air under them finds only dome and clock-tower shells, the gate-side minarets' projecting balconies, and roof planes over open halls (the gallery's and the Masaa's), which are meant to be hollow underneath. Verified with the Node harness only: this machine has no Python, so the new test has not been run.

## 2026-12-08: Stand the clock tower across from King Abdulaziz Gate and give each gate its pair of minarets

Keywords: haram, Masjid al-Haram, Abraj Al-Bait, clock tower, HARAM_TOWERS, haramHotel, King Abdulaziz Gate, minaret, haramMinaret, haramGate, HARAM_GATES, second minaret, thirteen minarets, Safa minaret, Bab al-Safa, piazza, south apron, landmark box hz, LMT, 3a-world, accuracy, test_the_haram_carries_the_thirteen_minarets_of_the_real_mosque, test_haram_has_the_expansion_clock_tower_and_clearly_black_stone, test_every_gate_is_a_level_walkthrough_and_the_neighbours_stand_back

Context: Two accuracy gaps against the real mosque. The Abraj Al-Bait clock tower stood on the west apron (`HARAM_TOWERS` `[-88,-4,7,8,47]`), but in Makkah it stands south of the Haram, across the piazza from King Abdulaziz Gate, on the site of the demolished Ajyad fortress. And each gate carried a single minaret offset to one side of its axis (the offset was `w-8`, computed from the absolute lateral distance), where the real mosque gives a pair to each gate that has one: two each at Bab al-Umrah, King Abdulaziz, King Fahd and Al-Fath, one at Bab al-Safa, and the third expansion's four, thirteen in all.

Change: `HARAM_TOWERS` moves to `[0,86,7,8,47]`, so the tower stands south of the floor square on King Abdulaziz Gate's own axis, its entrance turned to the mosque (`haramHotel`'s door now cuts `dz===-d` rather than `dx===w`, five wide on the north face). The Haram's landmark box grows south, `hz` 75 -> 96, so the tower paints, its ground levels with the rest of the box, and a piazza paving runs from the floor square's south edge out past the tower's front (`y===0`, `lz 67..94`, `ax<=44`, on the same five-block path grid as the west apron). `haramGate` mirrors its tower: the offset is `a>0?a-8:a+8` instead of `w-8`, so a cell on either side of a gate's axis reaches its own tower and each gate draws a pair. `HARAM_GATES` takes an optional sixth field marking the gate whose towers are the third expansion's four already standing on its front, which therefore takes no pair of its own. A single minaret at the Masaa's south (Safa) end, at local `(47,56)` on the plaza beside the hall's south-east corner, makes thirteen. Tests: the new `test_the_haram_carries_the_thirteen_minarets_of_the_real_mosque` counts the gold finials, checks the pair at each gate, the Safa single, that the expansion's gate takes none of its own, and that every tower's foot is on something solid; `test_haram_has_the_expansion_clock_tower_and_clearly_black_stone` probes the clock face and crown at the new site and the north-face door, and the gate walkthrough test now holds the tower off the square along `z` and inside its width along `x`.

Future: the Safa single stands on the plaza rather than at a modelled Bab al-Safa, since the model has no Safa gate of its own. The Fahd gate's new south tower rises behind the west expansion's three ceramic domes, as the north one already did. The tower's gold crown still steps out two blocks at 44 over air, unchanged from its old site. The box reaching south for the tower leaves 31 blocks of clear ground to the Grand Mosque where it had 50, so the gate walkthrough test's clearance margin drops from 40 to 24 to match. Verified with two Node harnesses only (13 finials on the expected columns, bases grounded, gate lanes open, gallery walk and roof deck unchanged with 0 floats): this machine has no Python, so the e2e tests have not been run.

## 2026-12-08: Let the roof parapet run past the domes whose skirt reaches the deck's edge

Keywords: haram, parapet, haramParapet, haramDomes, HARAM_DOMES, dome, deck edge, rail, roof, 3a-world, pre-existing failure, test_the_upper_gallery_is_one_floor_carried_on_piers_and_two_ways_up, e2e on this machine, python 3.12

Context: Running the Haram e2e subset on this machine for the first time turned up one red test, `test_the_upper_gallery_is_one_floor_carried_on_piers_and_two_ways_up`, on its `rail` probe at `(-52,18,0)`/`(-52,19,0)`. The geometry is the same at HEAD, so the failure predates this session's clock-tower and minaret work: the small dome at `(-48,0)` stands four blocks in from the deck's outer edge at 52, and its skirt (radius 4) lands exactly on the parapet line, replacing the lattice rail with `LIMEP` there. The edge was still solid at both 18 and 19, so nothing could be jumped, but the rail had a lime notch in it where the dome's skirt met it.

Change: `haramDomes` returns `-1` on cells where `haramParapet` is true, so the rail keeps those cells and the parapet's own branch paints them; a dome's skirt can no longer cut into the deck's edge. The gate minarets still pass through the parapet line where they rise out of the roof, which is what a tower through a rail should do.

Future: the e2e suite now runs on this machine through the Store Python 3.12 (`C:\Program Files\WindowsApps\PythonSoftwareFoundation.Python.3.12_3.12.2800.0_x64__qbz5n2kfra8p0\python3.12.exe`, pytest 9.1.1 and playwright 1.63.0 already installed, Chromium 1243 present); `python`/`py` on PATH are still the Store placeholder. The Haram subset (15 tests) passes in 47 s at below-normal priority, headless, logged to `tmp/logs/haram-e2e.log`.

## 2026-12-08: Open the clock tower's door into a lobby and give it a stair to the gallery

Keywords: haram, clock tower, haramHotel, towerRing, towerStep, door, lobby, spiral stair, gallery, plinth, portal, lantern, clock dial, spire, drum, 3a-world, e2e, test_the_clock_tower_is_entered_from_its_piazza_and_climbed_to_the_gallery

Context: The clock tower's door opened onto a stepped block of arch courses, the leftover of the hotel model's mock staircase (`dz===-d+2`, `y<=dx+4`), so walking in from the piazza ran straight into a wall of blocks. The tower had no way up either: the inside was a hollow shell with a floor plate every fourth course, and nothing joined the ground to the top.

Change: the mock block is gone and the tower is now a building. The door is a five-wide opening with a pointed head under a stone surround, opening into a lobby three courses tall with two marble columns, a hanging lantern and a ceiling at 8. A spiral stair hugs the shell from the lobby's north-east corner (`towerRing`/`towerStep`: 52 cells round, one course up every two cells) and climbs 28 courses to the gallery floor at 28, which is opened at the stair's head so the top of the flight lands on it. Above the floor, a glazed gallery rings a marble drum, and the spire stands on the drum from 32. Detail added: a two-course plinth one block proud on three sides, the stone portal and its two lanterns on the piazza, stone corner piers and a mullion every third cell between the bands of glass, a round gilded dial with a gold rim drawn to all four faces, and gold bands on the spire at 36 and 40.

Future: the tower is walked from the piazza to the gallery at 29 in the browser (the new test walks it, and finds the spiral's treads, the lobby, the plinth, the lanterns, the piers and the dial). The top floor is the gallery under the spire: the spire's base at 32 is solid, so 29 is the highest walkable level, as an observation deck under the clock would be.

## 2026-12-08: Run the Pages deploy in its own job so it stops missing the artifact

Keywords: github actions, pages, pages.yml, deploy-pages, upload-pages-artifact, github-pages artifact, deploy, ci, release, artifact visibility

Context: The push of the clock-tower work deployed nothing: `pages` failed in `actions/deploy-pages@v4` with "Fetching artifact metadata… Found 0 artifact(s)" one second after `actions/upload-pages-artifact@v5` had finalized artifact 16160927845 in the same job, and a re-run failed the same way. This is the upstream race in actions/deploy-pages (issues 451 and 458): the artifact lookup is scoped to the run and can come back empty immediately after the upload, so no amount of waiting inside the job helps. The live site had therefore been stuck on an older build (984,783 bytes, no `towerRing`) while `main` carried the 13 minarets and the clock tower.

Change: `pages.yml` is split into a `build` job (build, `configure-pages`, `upload-pages-artifact`) and a `deploy` job that `needs: build` and runs only `actions/deploy-pages@v4` under the `github-pages` environment. The "Wait for the Pages artifact" `gh api` step is gone with it: it polled the same endpoint that deploy-pages uses and passing it never prevented the failure. Deploy keeps `actions: read`, `pages: write` and `id-token: write`; the job boundary gives the artifact time to become visible.

Future: if a deploy ever fails this way again, re-run the failed job rather than expecting the wait step to save it, and check that `build` succeeded before blaming the site build.

## 2026-12-08: Keep builder bots out of every landmark and protect the Owners House

Keywords: builder bots, bots, NPCs, inLm, walkY, botRespawn, botStep, botEject, botToSite, planSite, wander, landmark, landmarks, haram, masjid al-haram, kaaba, palace, owners house, protectedLandmarkBlock, issue 39, issue 40, 4b-bots, 3a-world

Context: Issue #39 asked that builder bots never look for a spot in the Masjid al-Haram, the Kaaba or any landmark. Issue #40 asked that the Owners House (the palace landmark) be protected from breaking/building like the other protected landmarks. `inLm` only checked the last-generated chunk's `chunkLms`, so a bot far from the player (or a landmark outside the current chunk) was not seen as inside a landmark; `walkY` had no landmark check at all, so wander targets, `botEject`, `botToSite` and `botStep` could all place or walk builders into landmark boxes. The palace was also missing from `protectedLandmarkBlock`, which only special-cased `haram` and the `landmarks` type.

Change: `inLm` in `src/3a-world.js` now checks the global fixed landmarks (`fixedList`) and the random landmarks reachable via `lmCell` in addition to the chunk-local list, so landmark membership is correct anywhere in the world. `walkY` in `src/4b-bots.js` returns -1 inside any landmark, which keeps builders from standing, spawning, wandering, ejecting, planning sites or stepping into landmark boxes (it already drives `botRespawn`, `botEject`, `botToSite`, `planSite` and the wander loop). `protectedLandmarkBlock` now treats `palace` like the `landmarks` type (box protection, including tap-to-break refusal). `dist/musliMineCraft.html` rebuilt. Existing bot and haram-protection e2e tests pass.

Future: random-landmark membership still depends on `lmCell`'s memoised grid; a landmark box that straddles grid cells is checked against the neighbouring cells already covered by the -1..+1 loop. No new test added for the palace or for bot avoidance of arbitrary landmarks; hidden tests should exercise those directly.

## 2026-12-07: Dynamic horizon distance that adapts to the device and to compute load

Keywords: dynamic horizon, render distance, view distance, chunk radius, RAD, farFog, fog, fade, pop-in, draw calls, drawCalls, GPU probe, WEBGL_debug_renderer_info, UNMASKED_RENDERER_WEBGL, deviceMemory, mobile, low-end android, device tier, frame time, rolling window, hysteresis, cooldown, adapt, adaptive quality, HZ, HZ_TIER, HZ_CAP, HZ_TARGET, probeDevice, hzStart, hzCap, hzMaxR, hzBudget, hzPush, hzWindow, hzDecide, applyGfx, settings, horizon, Horizon setting, S.settings.horizon, 3-gl, 3b-chunks, 5-game, 5c-save, 7-ui, issue 36, test_horizon_starts_from_the_device_probe_and_steps_with_load, test_horizon_cap_in_settings_locks_the_distance_and_survives_a_reload, test_a_longer_horizon_fades_in_instead_of_popping
Context: Issue #36 - the horizon distance (chunk radius `RAD`, fog at `RAD*16-6`) was picked from the Graphics setting alone: Auto always started at 3, so a desktop stayed short until the old adaptive loop slowly raised it, a weak phone could be pushed by the same loop, and every ring change moved the fog in one frame, so new chunks popped in. The old loop also watched only frame time; it could not tell a heavy view from other work.
Change: `src/7-ui.js` now probes the device once in the boot step after `initGL` (`probeDevice`): GPU renderer string via `WEBGL_debug_renderer_info` (SwiftShader/llvmpipe/VideoCore or a weak Mali/Adreno makes a low device), `navigator.deviceMemory`, coarse pointer/user agent for mobile, and the first ~2 s of play refine the tier and pick the starting radius (`HZ_TIER`: low 3, medium 4, high 6, with per-tier ceilings 4/6/7). Play is steered by `hzDecide` over a rolling 2 s window of frame time and draw calls: two heavy windows in a row (frame time over target and draw calls near the tier budget, or frame time far over) step the radius down, cheap draw calls are not blamed for slow frames; three headroom windows after a 20 s cooldown step it up, and 8 s must pass after any change. `dpr` still steps down first and up last, as before. `src/3-gl.js` counts every draw call in `render` (`drawCalls`, terrain, sky, silhouettes, colour meshes) and eases the fog to its goal (about 10 blocks/s out, 30 blocks/s in) instead of snapping, so a larger ring fades in through the fog; the menu panorama keeps its instant wide fog. Settings has a new "Horizon: Auto / Low / Medium / High" button (default Auto) that caps the radius at 3/5/7; the value is saved in `S.settings.horizon` (`5-game`, `5c-save`) and survives a reload, and `applyGfx` clamps the radius to it. Tests: the device tier and starting radius are reported, two heavy windows step 6 -> 5 while one does not, slow frames with few draw calls leave the horizon alone, four headroom windows climb to 7, the Low cap survives a reload and holds at 3, and the fog eases rather than jumping when the horizon grows. Test hooks `__hz`, `__hzAt`, `__hzHold`, `__hzSim` drive the controller without waiting in real time.
Future: the probe is a best-effort guess (browsers may mask the renderer string and `deviceMemory` is Chrome-only); the first measured window can still start one step high on a device that only slows under full load. Draw-call counting is a frame total, not a per-pass peak. Distant silhouettes and landmark meshes are not tied to the radius and still draw beyond the fog. No test runs on a real low-end phone; the e2e suite uses SwiftShader, which the probe labels low.

## 2026-12-10: Redesign the landing page around exploring the Muslim world

Keywords: landing, landing page, landing/index.html, hero, explore the muslim world, hero.mp4, hero-poster.jpg, well.mp4, well-poster.jpg, water well, mission 1, gameplay video, masjid al-haram, kaaba, burj al arab, sail, drone attack, open air prison, museum-plate.jpg, haram-plate.jpg, builder-friends.jpg, burj.jpg, section order, recording, playwright, virtual clock, ffmpeg
Context: The owner asked for the front page to lead with exploring instead of "Build a mosque.": a hero video of Masjid al-Haram, then Burj Al Arab, then drones bombing the Open Air Prison (5 s each); Places to explore starting with Masjid al-Haram, then Grand Mosque + museum, then prison + builder friends; a gameplay video of a player building a water well right after that; then drone attack, missions, screenshots, plays in the browser, stargates, builder friends, and nothing else. The old museum picture was hazy and distant.
Change: `landing/index.html` reordered to that list; the separate museum section (exhibit card, passport, atrium split) and its CSS are gone; nav follows the new order; hero overlay lightened. New media: `hero.mp4` (15.5 s, 1280x720, three shots with 0.5 s crossfades) and poster, `well.mp4` (15 s gameplay with HUD: water poured, eight stones, "The Well is built!") and poster, new `museum-plate.jpg` and `haram-plate.jpg`, `builder-friends.jpg`, `burj.jpg`. Both `video[data-lazy]` clips play only while on screen. Recorded frame by frame on the GPU (`--use-angle=metal`) with `performance.now` and `requestAnimationFrame` replaced by a virtual clock, graphics high, `RAD` 12, canvas `toDataURL` per frame (page screenshots for the HUD video); the raid was staged by setting `gzPlanes` drops so bombs land in shot. Scripts were throwaways in the session scratchpad. No game code changed.
Future: `museum-outside.jpg`, `exhibit-card.jpg`, `passport.jpg` and `builder-bots-working.png` may now be unused and can be pruned. The page still says ten stargates; the game's hub now has more (Showcase Tower, Aquarium). Re-allow at least 300 virtual frames after moving the camera when recording, or the eased fog hides distant buildings.

## 2026-12-10: Move "Plays in the browser" to third on the landing page

Keywords: landing, landing page, landing/index.html, plays in the browser, #play, section order
Context: The owner asked for "Plays in the browser" to be the 3rd section, counting the hero as the first.
Change: `#play` now follows Places to explore and comes before the water well video; section kicker numbers follow the new order. Refers back to "Redesign the landing page around exploring the Muslim world".
Future: nothing.

## 2026-12-10: Join the landing page brand name into one word

Keywords: landing, landing page, landing/index.html, header, footer, brand, .brand, musliMineCraft, logo, spacing, flex gap
Context: The header showed "musli Mine Craft" as three words.
Change: `.brand` is a flex row with an 11px gap, so the text, `<em>Mine</em>` and "Craft" were three flex items. The name is now wrapped in one `<span>`, in the header and the footer.
Future: nothing.

## 2026-12-10: Remove "From inside the world" from the landing page

Keywords: landing, landing page, landing/index.html, from inside the world, screenshots, gallery, masonry, #inside, section order
Context: The owner asked for the screenshot gallery to be removed.
Change: the `#inside` section and the `.masonry` CSS are gone and the section numbers follow. `burj.jpg`, added earlier today only for that gallery, is dropped.
Future: `museum-atrium.jpg`, `free-build.jpg`, `quiz-chest.jpg`, `haram-kaaba.jpg` and `builder-bots-closeup.jpg` are no longer used by the page and can be pruned with the ones listed in "Redesign the landing page around exploring the Muslim world".

## 2026-12-06: Match Dubai Aquarium's visitor layout and let fish wander
Keywords: dubai aquarium, underwater zoo, tunnel, floor plan, aq_tank, swimfish, fish, 3a10-aquarium, 4b-bots
Context: The aquarium was loosely based on the real venue and fish followed circular tracks.
Change: Model Emaar's 51 × 20 × 11 tank, a 48-block tunnel, a long viewing concourse and the three Level 2 exhibit zones. Aquarium and lake fish swim toward changing destinations inside their water.
Future: The public guide lists the exhibit zones; it does not specify the full interior floor plan.

## 2026-12-06: Check in local artwork and helicopter model
Keywords: source assets, fan club, costume3, svg, helicopter, glb
Context: Three SVGs and one GLB were present locally without version history.
Change: Track the four files at their existing paths.
Future: These assets are stored separately from the offline game build.

## 2026-12-13: Keep standing prayer progress through ground-contact flicker
Keywords: prayer, prayerstep, prayerhold, ground contact, stillness, 7-ui, issue 46
Context: Prayer could restart if the player's grounded flag briefly dropped mid-prayer.
Change: During an active prayer, check for support immediately beneath the player when the flag drops. Movement and jumps still interrupt prayer. Test both paths.
Future: The issue report did not specify a device or location.

## 2026-12-13: Refresh action sounds and remove the blurry loader photo
Keywords: #44, #45, wshot, wscene, 1-head, 5-game, 5d-prison, sfx, impact, whistle, boom, testactionsounds, testloaderimage
Context: The stretched JPEG covered the vector welcome scene. Building and breaking used musical notes and buzzes, and distant drops sounded as loud as nearby ones.
Change: Remove the JPEG and let the existing illustration fade into the live panorama. Mix reusable filtered noise with short tones for taps, crumbling blocks, falling whistles and impacts. Scale drop volume by distance. Test the menu transition and offline audio levels with sound enabled and muted.
Future: Check the mix on phone speakers as the audio test measures samples only.
## 2026-12-13: Keep knowledge chests out of landmark boxes and run the x/y/z readout test on desktop

Keywords: knowledge chest, chest, chestPos, chest guard, inLm, landmark box, landmarks wall, walkY, standAt, quiz, save, e2e, test_opening_a_chest_shows_a_question_with_three_different_answers, test_wrong_answer_keeps_the_chest_and_explains, test_correct_answer_awards_stars_removes_chest_and_counts_the_skill, test_progress_edits_and_opened_chests_survive_a_reload, test_no_block_can_be_placed_in_the_beacon_light_above_a_chest, test_the_corner_readout_names_the_block_you_stand_in, xyz readout, #xyz, xyzTick, touchMode, desktop fixture, issue 41, issue 42, 3a-world

Context: Issue #41: since bba216c the three quiz-chest tests and the save test failed with a bare `assert False` in `_open_chest_by_tap`. The chest the test found was at (995,17,1003), inside the Landmarks wall's protection box (989,1015 ±15,26); `walkY` now returns -1 inside any landmark, so `__e2e.standAt` had no spot to stand on round that chest. Chest placement only checked the chunk-local `fl` flag, which uses the hub geometry for the `landmarks` type, so chests could sit inside that box. Issue #42: the readout test asked for "desktop mode" but used the `started` fixture, which is a 390x844 touch phone; `xyzTick` hides the readout in touch mode, so `#xyz` never got the `on` class.

Change: the chest loop in `genChunk` (`src/3a-world.js`) now skips a cell whose chest position is inside a landmark box (`inLm(x,z,2)`), so no chest is walled off from bots and test helpers. `test_the_corner_readout_names_the_block_you_stand_in` now uses the `desktop` fixture (1280x720, no touch), as its docstring says. `dist/musliMineCraft.html` rebuilt. All five failing tests pass: `pytest -k "chest or corner_readout"`.

Future: chest positions changed for every 48x48 cell whose chest fell inside a landmark box (near the start that is (995,1003) and (1000,1025)); opened chests are stored by coordinate, so an old save just finds them gone. Nobody checks that the readout is hidden on a phone; that is only CSS plus `xyzTick`.

## 2026-12-13: Open on the masjid panorama
Keywords: #44, wscene, wpan, loader, welcome, masjid, panorama, 1-head, 7-ui, testwelcomelive, testloaderimage
Context: Removing the blurry JPEG exposed a separate illustrated skyline before the live menu.
Change: Replace the SVG with a 1440x900 WebP rendered from the game camera at menu time zero. Pan gently during boot unless reduced motion is requested, then fade into the live camera. Test first paint, preview motion, handoff and graphics fallback.
Future: Refresh the embedded preview if the mosque or camera changes. It adds about 302 KB to the offline HTML.

## 2026-12-14: Start yellow particles at the rotating post model
Keywords: #53, 5g-turret, 5d-prison, machinefire, machinepostdraw, gzfx, yellow blocks, testmachinegun
Context: The animation started beside the camera, making yellow blocks appear to come from the pointer.
Change: Share the model dimensions with the particle origin, show the first block there for one frame and stagger the rest. Keep the existing pointer selection and hit logic. Test centered and off-center clicks at two model orientations.
Future: Keep the origin consistent if the model pivot changes.

## 2026-12-15: Slow the builder bots so a child can keep up
Keywords: builder bots, build speed, BOT_GAP, BOT_JOIN_GAP, b.np, botTick, joinBuild, build together, issue 52, 4b-bots, test_bots_build_slower_and_wait_longer_while_you_build_with_them
Context: Issue #52 asked to make it easier to build with the bots by making them build slower so the player can keep up. Builders placed a block every 0.8-1.2 s and kept that pace after the player joined, so a short build could finish before the child picked the right block and laid their three blocks.
Change: `4b-bots.js` has two new constants, `BOT_GAP=2.2` and `BOT_JOIN_GAP=2.8`; after each placed block `botTick` sets `b.np` from the normal pause (2.2-3.3 s) or the joined pause (2.8-4.2 s) while `JB.bot===b`. `joinBuild` also raises the current pause to `BOT_JOIN_GAP`, so the first block after joining waits too. Tidy-up speed is unchanged. New test `test_bots_build_slower_and_wait_longer_while_you_build_with_them` measures the time between bot placements and after joining.
Future: bots still finish a build while the player is joined and places nothing (as the no-contribution test expects), just more slowly. A real-time join on a phone was not watched by hand; the e2e test runs on simulated game time.

## 2026-12-14: Use Node.js 24 for workflow checkout
Keywords: checkout, node 24, github actions, workflow, e2e, pages
Context: GitHub flagged checkout v4 for using the deprecated Node.js 20 runtime.
Change: Use checkout v5 in the e2e and Pages workflows.

## 2026-12-14: Build the portal wall from blocks
Keywords: #57, portal wall, landmarks, genportals, 5f-portals, limestone, collision
Context: The wall behind the Landmark gates was only drawn scenery.
Change: Generate limestone blocks with pale trim in the chunks behind the gates. Remove the old panel and check the solid wall and clear approach in e2e.

## 2026-12-14: Use the wood sound for block edits
Keywords: block place, block break, wood effect, mp3, audio, 5-game, testactionsounds
Context: Use the supplied wood effect when the player adds or removes blocks.
Change: Embed the MP3 and decode it once for offline playback. Keep mute and the existing builder sounds.

## 2026-12-14: Use the Freesound explosion clip
Keywords: explosion, bomb, freesound community, sfx.boom, mp3, 5-game, testactionsounds
Context: Replace the synthesized explosion with the supplied MP3.
Change: Embed the Freesound Community clip for offline playback and preserve mute and distance-based volume.

## 2026-12-15: Remove specks from grass, dirt and water
Keywords: #59, grass, dirt, water, texture, atlas, 2-core, 3-gl, sparkle
Context: High-contrast flecks looked like seeds on the terrain and water.
Change: Use broad tileable colour variations for grass and dirt, soften the water waves, and remove the welcome-scene sparkle. Check neighbouring atlas pixels including tile edges.

## 2026-12-15: Let glass and water cover building lettering
Keywords: #48, title, heritage museum, doha museum, engraving, depth, transparent pass, 3-gl, 5f-portals
Context: Building lettering could draw over glass or water, and Doha had a duplicate screen overlay.
Change: Draw the world lettering with opaque models before transparent blocks and use the world lettering alone at Doha.

## 2026-12-15: Tighten portal protection and viewing range
Keywords: #55, #49, portal wall, portal protection, portalprotected, portalinrange, altitude, lettering, 5f-portals
Context: The whole gate pad and Landmark hall footprint restricted edits, and gates could render from far overhead.
Change: Protect the gate footprint and exact wall cells. Cull gate geometry and lettering using camera height as well as horizontal distance.

## 2026-12-15: Keep the welcome camera above the portal wall sightline
Keywords: welcome, panorama, dome, portal wall, GATE_HUB, welcomeCam, 7-ui, test_twelve_sampled_frames_show_the_real_mosque_builders_and_terrain
Context: The solid portal hall wall crosses the line between the portrait welcome camera and the mosque.
Change: Set a minimum eye height east of the wall based on the sightline to the dome. Keep the terrain-following camera height when it already clears the wall.
Future: Recheck the sightline if the hall or mosque moves.

## 2026-12-15: Pin browser test runners to Ubuntu 24.04
Keywords: ci, e2e, e2e.yml, playwright, chromium, ubuntu, apt, resolute, 403
Context: The Microsoft apt feed for Ubuntu 26.04 returned HTTP 403 during Chromium dependency installation.
Change: Run the browser test matrix on Ubuntu 24.04 with the existing Playwright dependency install.
Future: Revisit the pin when the 26.04 runner can install browser dependencies.

## 2026-12-16: Limit portal protection to the patterned pad
Keywords: portal protection, portalProtected, portalSurface, genPortals, 5f-portals, marble, pad border
Context: The protection volume prevented edits in open space around gates and across the hall wall.
Change: Share the pad footprint between generation and protection. Protect the marble and patterned surface, and allow edits to the hall wall, foundation, and open space. Update the end-to-end protection test.
Future: Use the same surface helper if the pad design changes.

## 2026-12-20: Pixelate grass, dirt and water textures
Keywords: #64, texture, atlas, grass, dirt, water, terrainpixels, 2-core
Context: Smooth color gradients made the terrain and water look blurred even with nearest-neighbor texture filtering.
Change: Paint square pixels in a limited palette on dirt, grass tops and sides, and water. Keep broad patches and preserve water alpha. Test pixel size, palette and transparency in the browser.
Future: Review these tiles together if the atlas resolution changes.

## 2026-12-20: Protect the limestone portal wall
Keywords: #66, portal protection, limestone, wall, portalWallCell, portalProtected, 5f-portals
Context: The portal pad was protected while players could break the limestone wall behind the gates.
Change: Protect the generated wall and its trim using the same footprint as generation. Keep the pad protected and test that the space above and behind the wall remains editable.
Future: Keep using the generation footprint if the wall dimensions change.

## 2026-12-20: Refine terrain pixels and deepen water color
Keywords: grass, dirt, water, textures, atlas, mottling, 2-core, visible_square_pixels
Context: The reference shows finer grass pixels and deeper blue water than the previous eight-pixel tiles.
Change: Paint original sixteen-pixel tiles with muted mottling and translucent blue water. Check pixel size, variation and alpha in the browser.

## 2026-12-20: Add the Hidden Garden quest
Keywords: secret quest, hidden garden, 972, 21, 385, genHiddenGarden, questTick, 3a-world, 5e-places
Context: The player requested a secret mission at the coordinates shown in the screenshot.
Change: Generate a small garden with hedges, flowers, water and a path. Give a clue in Quests without adding a flight button. Award two stars once on arrival and save the discovery in the existing quest flags.

## 2026-12-20: Add Hidden Mosque Visit
Keywords: hidden mosque, secret quest, 61, 19, 370, fixedList, 3a-world, 5e-places
Context: Add a second secret mission at the coordinates in the screenshot.
Change: Reuse the small mosque model and award two stars for entering its prayer hall. Show a separate clue without adding a flight shortcut or revealing the mosque on signposts.


## 2026-12-20: Draw water at its real height in every chunk and remesh when a rise ends
Keywords: water, mesher, meshChunk, waterCorner, flowRise, flowAnim, chunk-local coordinates, FLOWAN, invisible water, thin water layer, test_water_mesh_measures_world_heights_in_every_chunk
Context: Placed water was glitchy: it showed as a thin sheet on top of blocks or did not appear at all. Cause: `meshChunk` passed the chunk-local `x,z` of its loop to `waterCorner` and `flowRise`, which read world blocks and `FLOWAN` keys by world coordinates. For every chunk away from (0,0) the water lookup found air (or unrelated blocks at the same local spot), so the top height became 0 px or some small wrong value. The mesher test only called `waterCorner` with world coordinates, so it missed this.
Change: `meshChunk` in `3b-chunks.js` now calls `flowRise(wx,y,wz)` and `waterCorner(wx,y,wz,...)` with `wx=c.cx*16+x`, `wz=c.cz*16+z`. `flowAnim` marks the chunk dirty when it removes an expired rise entry, so the last frame shows the exact final height (previously a rounded-down height could stay). New e2e test `test_water_mesh_measures_world_heights_in_every_chunk` in `tests/e2e/test_musliMineCraft.py` checks the meshed top heights of a source (+14 px) and a level-3 cell (+9 px) in chunk 65,65 and the final remesh. Verified in a headless browser: the target pixel turns blue and vertices sit at +14 px.
Future: Water at y=0 still cannot be placed (only broken), because `act` in `7-ui.js` keeps `y<1` for Place mode.

## 2026-12-20: Do not count water as built blocks
Keywords: blocks built, countBlocks, water, flowing water, progress summary, welcome screen, wsum, SV.sum, 5c-save, storeInit, test_flowing_water_does_not_count_as_built_blocks
Context: The main screen showed a huge "blocks built" count after one water source spread: flowed water cells are saved as edits by `setBlock(...,3)` in `edits` (needed so the water persists), and `countBlocks()` counted every non-air edit, water included. The progress summary (`SV.sum.blocks`), the worlds list (`w.blocks`) and the embedding `onSave`/postMessage summary all use it.
Change: `countBlocks()` in `5c-save.js` now skips `B.WATER` (placed and flowed water add nothing). `storeInit` recounts `SV.sum.blocks` from the loaded edits once the stores are read (when there are edits), so a saved world made before this fix shows the true count on the next start; worlds with no edits keep the stored summary (so a prog-only summary still shows). New test `test_flowing_water_does_not_count_as_built_blocks` builds a stone floor and rim, places one water source, drains the spread (more than 20 water cells), removes it again and checks `countBlocks()` stays the same.
Future: `countBlocks()` walks every edited cell on each save; fine at current world sizes. Old saves still store the water cells as edits, so they persist and dry up normally.

## 2026-12-21: Minecraft-style block textures for the standard blocks
Keywords: textures, atlas, buildAtlas, 2-core, pixel art, minecraft, issue 72, assets, grass, dirt, sand, sandstone, stone, water, oak log, palm wood, palm leaves, gold block, lantern, glass, bookshelf, oak planks, mud bricks, flowers, tulip, daisy, grass tuft, reeds, sugar cane, unique blocks, marble, glazed tiles, kiswah, test_standard_blocks_use_classic_pixel_art_and_unique_blocks_keep_theirs
Context: Issue #72 ("Use these assets", https://mcasset.cloud/26.4.1/assets/minecraft) asked for the game's blocks to use the Minecraft 26.4.1 assets except the game's own unique blocks. The linked textures are Mojang's copyrighted files, so they were not copied or embedded (the repo is CC BY-NC-SA 4.0 and the game is one offline HTML with a code-drawn atlas). Instead the standard blocks were redrawn as original sixteen-pixel art in code in the classic Minecraft look, using the reference palettes only as a guide.
Change: `buildAtlas()` in `2-core.js` now paints SAND, STOP and SSIDE (sand and sandstone), STONE, DIRT, GTOP and GSIDE (grass), WSIDE and WTOP (palm wood as an oak-style bark and ringed top), LEAF (oak-style cutout leaves), WATER (blue ripples, alpha 170), MUD (mud bricks in running bond), GOLD (bevelled gold block with a diagonal shine), LANT (dark frame and warm glowing pane), GLASS (pale frame and glints with a clear centre), SHELF (bookshelf on oak planks), PLANK (oak planks), FL0..FL5 (poppy, dandelion, allium, oxeye daisy, pink tulip, cornflower), TUFT (short grass) and REED (sugar cane) as 16-texel designs doubled by `paint` (`art()` string-map helper, `brone`/`gtone` noise palettes). The game's own blocks keep their tiles unchanged: MARBLE, BLUE/GREEN/TURQ/GLOWG glazed tiles, STAR, CARPET, LATTICE, CHEST, PATH, ARCH, LIME, LIMEP, RROCK, TRELLIS, the fruit trees, VINE, DATES, the awnings, SIGN, PANEL, KISWAH and KISWAHB. New test `test_standard_blocks_use_classic_pixel_art_and_unique_blocks_keep_theirs` checks the sixteen-texel grid, cutouts and key palettes of the redrawn tiles and that the full-resolution unique tiles stay as they were; `test_grass_dirt_and_water_use_visible_square_pixels` still passes.
Future: To ship Mojang's exact textures the project would need written permission from Mojang/Microsoft; the current tiles are look-alikes. Hotbar icons, blueprint ghost colours (`GHOST_COL`) and the minimap follow the new atlas automatically. `fbm` in `2-core.js` is still used by the marble and carved limestone tiles.

## 2026-12-21: Unique blocks redrawn in the classic pixel-art style
Keywords: textures, atlas, buildAtlas, 2-core, pixel art, minecraft, unique blocks, marble, glazed tiles, star tile, prayer carpet, lattice, chest, paving, arch stone, limestone, carved limestone, red rock, trellis, trees, orange, pomegranate, olive, grape, vine, dates, awnings, signpost, glass panel, kiswah, test_classic_pixel_art_covers_every_block_and_unique_blocks_keep_their_look
Context: After the standard blocks became 16-texel Minecraft-style art (entry above), the game's own blocks still used the older smooth high-resolution tiles and stood out against them. The user asked to make the game-specific blocks fit in more with the rest and look more Minecraft-like.
Change: All 29 unique tiles in `buildAtlas()` (`2-core.js`) are redrawn as original 16-texel designs doubled by `paint`/`art`, keeping each block's pattern and colours: MARBLE (white slab with two grey veins), BLUE/GREEN/TURQ/GLOWG (four glazed tiles with a star, gold boss, sheen and grout), STAR, CARPET (gold border, red field, diamond lattice, gold medallion), LATTICE (bevelled brown bars with see-through holes), CHEST, PATH (square setts), ARCH (big ashlar blocks), LIME (small running-bond blocks), LIMEP (carved star and cross), RROCK (sandstone bands), TRELLIS (slats with a cross rail), ORANGE/POM/OLIVE/GRAPE (oak-style cutout leaves with 2x2-texel fruit clusters), VINE, DATES (date bunch), AWR/AWB/AWG/AWY (striped cloth with lit and shaded edges), SIGN (oak plank board with arrow and writing), PANEL (clear pane with pale blue frame and glints), KISWAH (near-black folds) and KISWAHB (gold tiles in dark mortar). The full-resolution `paintHi` painter and its helpers (`pn`, `fbm`, `mix`, `add`, `gr`) are removed. The earlier note that `fbm` is still used no longer applies. Test `test_standard_blocks_use_classic_pixel_art_and_unique_blocks_keep_theirs` is replaced by `test_classic_pixel_art_covers_every_block_and_unique_blocks_keep_their_look`, which checks that every tile any block uses is 16-texel square art and checks the identity (palettes and patterns) of the unique tiles; `test_the_kaaba_is_black_with_a_black_stone_in_a_silver_case` still passes.
Future: The glazed tiles show four 8-texel tiles per block now (a coarser star than before); a larger star would need a bigger tile cell. `GHOST_COL` and the blueprint colours follow the new tiles automatically.


## 2026-12-21: Bob the camera when walking and sprinting
Keywords: camera, view bob, head bob, walking, sprinting, bobT, bobA, updateCamera, stepPlayer, 3-gl, 4-play, issue 73, test_walking_and_sprinting_bob_the_camera
Context: Issue #73 asked for Minecraft-like camera shake while walking and running so movement feels more realistic.
Change: `4-play.js` tracks a stride phase and amplitude (`bobT`, `bobA`) that rise with ground speed, go higher when sprinting, ease out in the air or water, and reset on teleport. `3-gl.js` `updateCamera` moves the standing eye a few centimetres up and down and side to side and adds a small roll; the cockpit view is unchanged. New e2e test `test_walking_and_sprinting_bob_the_camera` checks walking bobs, sprinting bobs more, and standing still settles to zero.
Future: The bob uses fixed constants; a reduced-motion or settings toggle could disable it for players who feel motion sickness.

## 2026-12-21: Sync salah with the sky and clock
Keywords: #69, salah, prayer, waqt, time of day, updateSky, 3-gl, TestPrayer
Context: The ten-minute sky cycle drifted from the five ten-minute prayer windows.
Change: Map saved prayer progress to the matching sky phase during play and show the same prayer name in both HUD strips. Verify all five phases in the browser.

## 2026-12-21: Keep the sprint camera above stair treads
Keywords: stairs, sprint, camera, stepoff, head bob, 3-gl, test_sprinting_up_stairs_keeps_camera_above_treads
Context: Head bob compounded step smoothing and dipped below tread clearance.
Change: Clamp the combined camera offset to preserve clearance while stepping.

## 2026-12-21: Animate water and refresh the block slots
Keywords: water, animation, waterFrames, texture atlas, inventory, hotbar, 2-core, 3-gl, 1-head
Context: The water needed animated pixel ripples and the inventory and hotbar needed clearer slot styling.
Change: Generate twelve original translucent water frames and upload only the changed atlas tile. Style recessed green slots with a gold selection border and use system monospace text where space permits. Add basalt, cut quartz and terracotta to the starter inventory with original textures.

## 2026-12-22: Distinguish still and flowing water
Keywords: water, water_flow, water_still, flowWaterFrames, atlas, mesher, 2-core, 3b-chunks, 3-gl
Context: One ripple tile was shared by calm pools, flowing surfaces and exposed sides.
Change: Add an original streak animation on water sides and flowing tops. Keep the gentle ripple on calm surfaces and preserve translucency.

## 2026-12-22: Match every block face to the grass pixel grid
Keywords: block pixels, grass, atlas, BLOCK_PIXELS, v_uv, 2-core, 3-gl
Context: Grass sets the reference size for drawn pixels on block faces.
Change: Sample sixteen equal pixel cells across each block face and sample their centers inside the atlas. Check both color and transparency on every block texture.

## 2026-12-22: Give the hotbar and loader matching block styling
Keywords: hotbar, inventory, loading, raising the buildings, progress, pixel font, MusliBlock, 1-head
Context: The hotbar did not match the limestone and gold controls, and loading labels used the standard typeface.
Change: Use the shared interface colors for the hotbar and inventory and embed a compact pixel font based on the game’s existing lettering for the loading label and percentage.

## 2026-12-22: Give menu buttons and loading bar a square pixel style
Keywords: buttons, widgets, progress bar, loading, wtrack, wfill, 1-head
Context: The menu needed buttons and a progress bar inspired by the GUI sprite catalogue.
Change: Draw beveled buttons and a notched green loading bar in original CSS. Preserve the pixel font and the existing loading progress behavior.

## 2026-12-22: Play block sounds at the moment of editing
Keywords: #76, block audio, placement, breaking, wood effect, clip onset, 5-game, TestActionSounds
Context: The wood clip had about 735 milliseconds of quiet lead-in, and clicks before decoding finished also queued late playback.
Change: Find the clip onset once at decode time and start just before it. Use the immediate synthesized effect while decoding. Check audible output within 50 milliseconds in the audio regression test.

## 2026-12-22: Add five starter building materials
Keywords: copper, prismarine, tuff, packed ice, blackstone bricks, inventory, atlas, 2-core
Context: The block catalogue inspired more colors and masonry options for builders.
Change: Fill the five available atlas slots with original sixteen-pixel textures. Add all five blocks to the starter inventory and keep their IDs within the existing save format.
