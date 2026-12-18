# Last Cast

A night fishing game for desktop browsers. Cast into a mountain lake, read the fish's movements, and bring it alongside the boat before your line breaks.

![A hooked trout leaping in the rain](fight.png)

## Play

Open `index.html` in Firefox, Chrome, or Opera GX with the other files beside it. The game uses Canvas and Web Audio. No build, account, or network connection is required. Audio starts after your first interaction.

Your first guided catch slows down during counters and protects your line. Turn the guide on or off in Settings on the title screen.

| Action | Control |
| --- | --- |
| Cast | Aim vertically with the mouse. Hold left-click and release as the marker crosses the gold ring. |
| Hook | Click when HOOK appears. Ignore the first nibble. |
| Reel | Hold left-click in the cream zone. Release on a warning or in red. Reel promptly in blue. |
| Counter | When the arrow appears, move toward the indicated screen edge or tap ↑ or ↓. Resume reeling after the counter. |
| Land | Click once in gold. A miss loses the fish and resets your streak, even with the guide on. |
| Journal / tackle / mute / pause | J / T / M / Escape |

## Read the fish

- Bluegill dart in quick, short bursts.
- Rainbow trout leap high and reverse course in the air.
- Largemouth bass rush the line and shake their heads.
- Mirror carp sustain a heavy pull near the surface.
- Northern pike feint and reverse. Release again at the turn warning, then follow the second arrow.

Aim for the gold ring to encounter carp and pike. Watch for one last run beside the boat.

![Title screen](splash.png)

## Publish on GitHub Pages

1. Create a repository and add this directory's **contents** at the root. Keep `index.html` at the top level.
2. Under Settings → Pages, select **Deploy from a branch**. Choose your default branch and **/ (root)**, then save.
3. Open the site URL shown by GitHub when deployment finishes.

The game uses relative paths. Saves use browser local storage under `lastcast.v1`. Local file saves do not transfer automatically to the hosted site. Data stays in the current browser.

## Development

- `game.js` handles input, the fixed-step simulation, progression, and synthesized audio.
- `swim.js` defines species behavior, inertia, jump physics, and line forces.
- `motion.js` draws the articulated angler and boat.
- `paint.js` renders the lake, fish, effects, and HUD.
- `lake.png` and `boat.png` are AI-generated scenery plates made for Last Cast.

For optional tests, install Node.js, Chrome, and the Playwright package (`npm install --no-save --no-package-lock playwright`). Run `node test.cjs`. The test serves a temporary loopback site under `/LastCast/` and uses an isolated browser context. Set `UPDATE_SCREENSHOTS=1` to refresh the four gameplay captures.
