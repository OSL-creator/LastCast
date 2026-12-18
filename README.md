# Last Cast

A night fishing game for desktop browsers. Cast into a mountain lake, read the fish's movements, and bring it alongside the boat before your line breaks.

![A hooked trout leaping in the rain](fight.png)

## Play

Open `index.html` in Firefox, Chrome, or Opera GX with the other files beside it. The game uses Canvas and Web Audio. No build, account, or network connection is required. Audio starts after your first interaction.

Your first guided catch slows down during counters and protects your line. Turn the guide on or off in Settings on the title screen.

| Action | Control |
| --- | --- |
| Cast | Aim vertically with the mouse. Hold left-click and release as the marker crosses the gold ring. |
| Lure | Scroll up for faster, down for slower, or press 1–3. Hold left-click to wind. Press J for species tips. |
| Hook | Release when the wake closes in, then click again on HOOK. |
| Reel | Hold left-click in the cream zone. Release on a warning or in red. Reel promptly in blue. |
| Counter | When the arrow appears, move toward the indicated screen edge or tap ↑ or ↓. Resume reeling after the counter. |
| Land | Click once in gold. A miss loses the fish and resets your streak, even with the guide on. |
| Journal / tackle / mute / pause | J / T / M / Escape |

**Opera GX:** If the wheel misses a speed change after closing the shop, use 1, 2 or 3. The speed indicator shows the active setting while your lure is in the water.

## Work the lure

| Target | Technique |
| --- | --- |
| Bluegill | Hold left-click on slow (1). |
| Rainbow trout | Hold on steady (2). |
| Largemouth bass | On slow or steady, flick twice about half a second apart, then pause. |
| Mirror carp | Leave the lure still for about four seconds. |
| Northern pike | On fast (3), reel in two short bursts of about half a second. Jerk the mouse sharply during either burst. |

## Read the fish

- Bluegill dart in quick, short bursts.
- Rainbow trout leap high and reverse course in the air.
- Largemouth bass rush the line and shake their heads.
- Mirror carp sustain a heavy pull near the surface.
- Northern pike feint and reverse. Release again at the turn warning, then follow the second arrow.

Aim for the gold ring to attract fish faster. Every species is available from the first cast. Retrieve the lure all the way without a bite to cast again without losing your streak. Watch for one last run beside the boat.

![Title screen](splash.png)

## Publish on GitHub Pages

1. Create a repository and add this directory's **contents** at the root. Keep `index.html` at the top level.
2. Under Settings → Pages, select **Deploy from a branch**. Choose your default branch and **/ (root)**, then save.
3. Open the site URL shown by GitHub when deployment finishes.

The game uses relative paths. Saves use browser local storage under `lastcast.v1`. Local file saves do not transfer automatically to the hosted site. Data stays in the current browser.

## Development

- `game.js` handles input, the fixed-step simulation, progression, and synthesized audio.
- `lure.js` tracks the retrieve, flicks, bursts and fish interest.
- `swim.js` defines species behavior, inertia, jump physics, and line forces.
- `motion.js` draws the articulated angler and boat.
- `paint.js` renders the lake, fish, effects, and HUD.
- `lake.png` and `boat.png` are AI-generated scenery plates made for Last Cast.

For optional tests, install Node.js, Chrome, and the Playwright package (`npm install --no-save --no-package-lock playwright`). Run `node test.cjs`. The test serves a temporary loopback site under `/LastCast/` and uses an isolated browser context. Set `UPDATE_SCREENSHOTS=1` to refresh the four gameplay captures.
