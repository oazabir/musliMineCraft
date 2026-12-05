# Which networks can play together

Multiplayer has no server. The host and each guest talk to each other directly over WebRTC, and the
only outside help is one public STUN server (`NET_STUN` in `src/5h-net.js`), which tells each browser
the public address it looks like from outside. Whether a pair connects is therefore decided by the two
networks between them, not by the game: both browsers must be able to reach each other directly on some
pair of their addresses.

The tables below list every pairing I can think of. **Proven** means it was measured on real hardware
(a TCL and a vivo phone plus this desktop, December 2026); **untested** means the code allows it but
nobody has tried that pair; **fails** means the two browsers never found a usable pair of addresses.

## Proven to work

| Scenario | Why it works |
|---|---|
| Both on the same Wi-Fi, one router | They are on one local network; each sees the other's local address. Proven with the Bee and this desktop, both ways round. |
| Three devices on one Wi-Fi, host rotated | Same local network, and each device also worked as the host. Peers 2 on the host; every player saw the other two. |
| A phone on Wi-Fi that also has mobile data | The browser finds both a local and a network address; the local one is used and the invite still carries local names. |
| Two different Wi-Fi networks behind one public address (two routers, one ISP, hairpinning) | Each side's public address is the same one. The winning pair was the two public ports; traffic crossed both ways. Proven: vivo on `kahfrouter` (192.168.1.142) and this desktop on `Slow` (192.168.2.213), both mapped to 185.238.223.67. |
| A third or fourth friend joining a lobby already running | Every `/share` opens one more invite lane, and each reply code carries the lane byte it answers. |
| A phone's mobile data shared as a hotspot, the other device on that Wi-Fi | Same case as one router, only the router is the phone. |

## Allowed by the code, never tried

| Scenario | What to expect |
|---|---|
| Two homes on different internet connections (different public addresses), both routers accepting an inbound connection | This is the common case and should work on ordinary home routers. Only the STUN lookup was ever proven, not the crossing itself. |
| Both networks on IPv6 | Each device gathered a public IPv6 address as well, and IPv6 needs far less address translation. Untested, and the most promising route between two homes with modern ISPs. |
| One device wired, the other on Wi-Fi of the same router | The same local path as the proven one-router case. |
| One side behind a VPN that passes traffic like a normal router | Only as good as the VPN's own network. |
| Firefox, Edge or iOS Safari | All have the WebRTC the game needs. Proven only on Chrome/Chromium (Android and desktop). |
| Eight friends at once | `NET_MAX` lanes are allowed (8 waiting invites). Proven with 3 devices only. |
| A late or stale code | Not a network problem: an invite lane lasts `NET_LANE_TTL` (30 min), the waiting card `NET_WAIT` (90 s), the connect wait `NET_CONNECT` (25 s) and a silent peer goes stale after `NET_STALE` (45 s). Past those, the host sees "That friend could not connect" and a used or expired lane is refused with its own message. |

## Fails

| Scenario | Why it fails |
|---|---|
| The guest on mobile data only, the host on Wi-Fi | The carrier NAT lets nothing in from outside, and the host only had one network address to offer. Proven: the full 25 s wait, then "That friend could not connect", with a line of 1 local and 1 network address. |
| The host on mobile data, or both on mobile data | The same reason in the other direction (or both directions): neither side can be reached. |
| Router client isolation (hotel, cafe, school, office) | The devices are on one Wi-Fi but the router hides them from each other, so even the local names are useless. |
| Strict or symmetric NAT, or carrier-grade NAT without hairpinning | The knock on the public address never arrives. |
| A network that blocks the STUN lookup (UDP 19302) | The invite carries local names only, so it works on the same Wi-Fi and fails everywhere else. |
| A firewall that blocks the game's UDP traffic | No pair of addresses can carry the data. |
| A browser with WebRTC turned off or missing | The console cannot even make a peer connection. |
| Two different game versions | A code only describes the browser that made it, so the two builds cannot read each other. |
| Either side on a VPN that changes its network | The addresses in the code no longer match the ones the traffic leaves from. |

## The one rule behind all of it

Both browsers must be able to reach each other directly. One shared local network, or one shared
public address with hairpinning, is enough. Two networks that cannot meet need a relay (a TURN server),
which `AGENTS.md` forbids, together with a small server to hand out short-lived relay passwords. Until
that exception is granted, mobile data and every other blocked pair simply cannot play.

## Telling a refusal from an unreachable network

The lobby card names the line it found and counts the address types on each side (for example "Line
connected, with 2 local and 1 network address", or "Line failed"). Local names alone mean the network
lookup did not work; network names alone mean the other side cannot be knocked on where it lives. The
console also says which Wi-Fi the two devices must share when the friend cannot be reached.

## Not a network problem

In landscape on the vivo (720x360 CSS, 280 px visible under the browser bar) the join card's buttons used to
sit below the visible screen, so a finger could not press Join. The card is now compact and top-aligned on a
short landscape screen, so Join stays inside the part a finger can reach.
