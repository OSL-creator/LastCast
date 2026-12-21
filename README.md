# Last Cast

A night fishing game for computers and phones. Cast into a mountain lake, read the fish's movements, and bring it alongside the boat before your line breaks.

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
| Counter | Let go on the warning. A dim arrow shows the move that is coming: up, down, left, right or shake. When it turns gold, move the mouse that way or tap that arrow key. To shake, wag the mouse from side to side. Then reel again. |
| Land | Click once in gold. A miss loses the fish and resets your streak, even with the guide on. |
| Relight the lantern | L, or click the lantern |
| Journal / tackle / tonight / mute / pause | J / T / N / M / Escape |

Messages float up and fade. Each stays for at least three seconds, and weather, boss and secret messages stay for five. Up to three show at once. During a fight, three controls stay fixed above the tension gauge (HOLD TO REEL, LET GO and MOVE) and the one to use lights up.

A counter is judged by how far your hand moves after the warning, not by where the mouse is. A move the wrong way does not count. Each one hauls the fish the way you moved. The guided catch only asks for up and down.

## Play on a phone

Open the same page on a phone and hold it sideways. If the page does not turn, the game draws itself sideways, so rotation lock does not matter. Thumb controls appear on any touchscreen:

- **Left thumb:** slide the rod up or down. Swipe it up, down, left or right, or shake it, to answer an arrow.
- **Right thumb:** one button that changes between CAST, REEL, LET GO, HOOK and NET.
- **Smaller buttons:** lure speed, FLICK for bass and pike, CHUM when you have some, and LIGHT when the lantern is out.

On Android the game goes full screen when you press Play. On an iPhone, use Share, then Add to Home Screen, to play without browser bars. Saves stay on each device, and an iPhone may keep a separate save for the Home Screen copy. If a phone cannot keep up, the game draws the lake at lower detail.

**Opera GX:** If the wheel misses a speed change after closing the shop, use 1, 2 or 3. The speed indicator shows the active setting while your lure is in the water.

## The story

Last October your grandmother Ruth rowed out in a storm to find you. You got home and she didn't. Now she answers on the boat radio, but only out on the water, after dark, until the sun comes up. Eight nights follow, and four more make up part two, with somebody new on the lake.

Lines marked RUTH come over the radio. Lines in italics are your own thoughts, and so is the goal at the top of the screen. Under it is how to do it and how long is left. The lake helps: the fish you need bites more often, and the clock moves on to the right hour when you are early. Cutscenes open and close each night. Click or press Space for the next picture, or Escape (or **SKIP** in the corner) to leave the scene.

**If the night runs out** before the goal is done, Ruth's voice goes back to static and the night is lost. You keep your fish, your coins and every goal you finished. You lose your streak and the sunrise bonus, and you try the rest again the next night with ten more minutes on the clock (thirty at most).

You can fish for anything between steps, and losing a fish never ends the story. Press N and pick **Just fish** to set it aside and **Follow the story** to come back, or **Restart story** to begin again from the first night. While the story runs, the boss shadows wait for their chapter.

The credits roll after each ending. Afterwards they are also in Settings.

## Windows version

`desktop/` wraps the same game in its own window. Run `desktop/build.ps1` to build `desktop/dist/Last Cast/Last Cast.exe`. It downloads Electron once (about 151 MB) and checks it. F11 or Alt+Enter switches full screen, and the pause card has **Full screen** and **Quit game**. The save is `Saved Games/Last Cast/save.json` in your user folder, with a spare copy beside it. To bring progress over from the browser, use **Save code** in Settings. `node desktop/test.cjs` tests the save file and the built app.

## Places

Press N and choose **Row** to move the boat. Open water is always there. The reed bed opens after 12 fish and the drop-off after 30, or when the story needs them.

| Where | Creature | Technique |
| --- | --- | --- |
| Reed bed | Tench | Slow or still lure. When it digs for the weed, keep reeling until it turns. |
| Reed bed | Snapping turtle | Flicked or still lure. Every pull asks for a shake. |
| Drop-off | Lake trout | Steady or fast lure. A gold band drifts up and down beside the line: keep the rod level with it. |

The radio says something now and then about how the night is going. Turn that off under **Radio company** in Settings.

## Smelt

On quiet nights a shoal of tiny silver fish sometimes gathers in the lantern light, beside the boat. Click or tap it, then press each time the shoal crosses the net. A run lasts thirteen seconds and every fish is worth three coins. A miss scatters them.

## Deeds

The journal holds a board of 32 long-term deeds, from a first fish to every creature in the lake. Each pays once. A few stay hidden until you find them. A save from an earlier version is paid for what it has already done.

## Nights

A night runs from 1:42 until just after sunrise, about 42 minutes. Story nights start later and are shorter. The bar under the clock shows how much is left. When the sun is up the night ends with a short scene and a summary. Press N, or the list button, to see tonight's mood, three requests that pay coins, and your rank. Moods change the odds: some nights hide more shadows, some pay better, some storm. Stay until the sun is up for a bonus, or end the night early from the same card. The hour is kept when you close the page.

Six charms in the tackle shop each bend one rule a little. Wear one at a time.

## Settings

The title screen has **Continue**, with the night, coins and fish of the save on this device, and **New game**. A new game asks first, offers the save code, and keeps your settings. The browser and the Windows version each keep their own save; a save code moves one between them.

**Quiet screen** is on unless you turn it off. Messages take turns, so nothing floats over a radio line. The story goal shows in full when it changes and then shrinks to one line under the clock. A fight has no words at all: a strip of three pictures (reel, slack line to let go, arrows to move) lights the one to use, with the direction arrows and the tension bar. The buttons and clock fade while you wait and during a fight, and come back when you move the mouse or touch the screen. The how-to lines step aside after your first few casts and come back if you stop for a while. The heron, owl, bats, bottles and falling stars come out one at a time with a pause between; the rain, fog, lightning and the 3:33 boat are unchanged.

Volume, tap-to-reel (no holding), a calm picture with fewer flashes and no shake, phone vibration, the catch guide, and a save code that moves your progress to another device.

## Work the lure

| Target | Technique |
| --- | --- |
| Bluegill | Hold left-click on slow (1). |
| Rainbow trout | Hold on steady (2). |
| Largemouth bass | On slow or steady, flick twice about half a second apart, then pause. |
| Mirror carp | Leave the lure still for about four seconds. |
| Northern pike | On fast (3), reel in two short bursts of about half a second. Jerk the mouse sharply during either burst. |

Three more species join the lake as you play. The journal shows what each needs and your progress.

| Target | Unlocks after | Technique |
| --- | --- | --- |
| Channel catfish | Catching all five species above | Hold on slow with the rod low (mouse near the bottom of the screen). |
| Walleye | Landing 10 fish | Make three short lifts on slow or steady: hold for about half a second, then pause. |
| Muskellunge | Earning 8 trophies | On fast, hold and sweep the rod from the top of the screen to the bottom and back. |

Watch the water for rising fish: rings spread and a back breaks the surface. Work the lure through a fresh rise and the fish there follow it more than twice as fast.

Two fish answer tactics rather than a retrieve. After 3:00, a lure worked through a rise can draw a **longnose gar**: its mouth is bone, so the first strike only knocks the hook, and you must strike again within a moment. On dry nights a paused lure can draw a **bowfin**, which rises to gulp air every few seconds; reel hard while it gulps.

The tackle shop sells a **chum bucket** (30 coins, three scoops). Press C, or click the bucket under the clock, to scatter a scoop on the gold cast spot, or at the lure once it is out. For a minute, fish near the cloud follow the lure 1.6 times as fast, and that stacks with a rise.

Cast tight to the far shore, in the top band of the lake, and a **smallmouth bass** may take it. It jumps twice a run: let go while it is in the air (bow to the jump) or it throws the hook. On dry nights a steady retrieve sometimes turns up a **yellow perch**. Perch travel in schools: land one, then cast back to the same water within forty seconds and the school follows fast. Each perch in a row from the same school pays a bonus.

## Read the fish

- Bluegill dart in quick, short bursts.
- Rainbow trout leap high and reverse course in the air.
- Largemouth bass rush the line and shake their heads.
- Mirror carp sustain a heavy pull near the surface.
- Northern pike feint and reverse. Release again at the turn warning, then follow the second arrow.
- Channel catfish dive deep instead of running. There is no arrow: pump with short lifts and drop the rod between them. A long hold snaps the line.
- Walleye tap the lure lightly before they take it. Striking the tap spooks the fish, so wait for the second pull.
- Muskellunge circle the boat at the end. Sweep the mouse up and down with the arrows to trace a figure eight four times, then net the fish.

Aim for the gold ring to attract fish faster. Retrieve the lure all the way without a bite to cast again without losing your streak. Watch for one last run beside the boat.

## Trophies and legends

Each of the eight species has three trophies: catch one, land one at 80% or more of its top weight, and earn an A grade. Each trophy pays a one-time coin bonus. Earn all 24 to become a Master Angler.

Once you have landed eight fish, a legend can take your lure now and then. There are nine. Legends are larger than any ordinary fish, tire more slowly and each has its own trick. One of them only bites in a thunderstorm. The journal lists them as you find them.

Legends, muskellunge and other rare fish give you less time: a shorter bite window, a narrower gold zone on the net and a faster net marker. The prompt warns you with RARE.

## Boss fish

About four minutes into a session, and roughly every ten minutes after that, a huge shadow crosses the lake. Cast near it and it takes the lure, whatever retrieve you use. Bosses wait until you have finished the guided catch.

| Boss | Trick |
| --- | --- |
| The Tollkeeper | A bell hangs from its jaw and rings before every charge. Let go when you hear it. |
| Grandmother Coil | Winds the line both ways. Move the mouse against the twist before the gauge reaches red. |
| The Lantern Eater | Swallows your light and heals in the dark. Press L or click the lantern to blind it, then reel. |

Each has a health bar. Steady reeling, clean counters and beating the trick wear it down. At half health the boss gets faster and harsher. It will not come to the boat until the bar is empty, and then you still have to net it. The first win over each boss pays 500 extra coins and later wins pay 150. If you lose, the same boss comes back once in about three minutes.

## Anglers

The tackle shop sells six other anglers for the boat: an orange cat, a dad in socks and sandals, a black cat, a cool dog, a gym bro and an unbothered capybara. They cost 250 to 500 coins, change looks only, and each brings its own reflection. Buy one once and switch for free.

## The night

The rain comes and goes. It clears into moonlight early on and builds toward a thunderstorm as dawn approaches. Now and then a severe storm rolls in. It lasts four to five minutes, with strong wind and lightning every few seconds. Two or three times during it the rain surges into a downpour that greys out the far shore and throws the boat around, and something very large comes up from the deep only then. When thunder rolls during that fight, let go of the line.

The cabin lights on the shore go out at set times of night: the left cabin around 2:30, the right around 3:15 and both around 4:00. The windows flicker first. Each blackout lasts about twelve minutes on the clock, and while it lasts a different fish bites: the black crappie has a paper mouth, so stay out of the red; the burbot plays dead, so stop reeling until it moves; and the American eel twists the line, so let it unwind before it kinks.

Leave the controls alone for five minutes while you wait and the angler dozes off. Any input wakes them, and that first input does nothing else.

Fish stay under the surface as dark shapes until they leap. Fog rises off the water and drifts through the hills and trees on calm nights, and thins in wind and rain. Gusts sometimes blow the lantern out. It relights after a while, or press L. Press L, or click the lit lantern between casts, to put it out yourself; it stays dark until you relight it. The weather and the lantern change which rare fish come out, but never how a fish fights.

Spend spare coins on lure paints and lantern glass in the tackle shop. They change the look only. The lake has a few secrets too.

![Title screen](splash.png)

## Publish on GitHub Pages

1. Create a repository and add this directory's **contents** at the root. Keep `index.html` at the top level.
2. Under Settings → Pages, select **Deploy from a branch**. Choose your default branch and **/ (root)**, then save.
3. Open the site URL shown by GitHub when deployment finishes.

The game uses relative paths. Saves use browser local storage under `lastcast.v1`. Version 0.5 upgrades older saves in place: records, coins and gear are kept, and earlier catches count toward trophies and unlocks. Local file saves do not transfer automatically to the hosted site. Data stays in the current browser.

## Development

- `game.js` handles input, the fixed-step simulation, progression, and synthesized audio.
- `lure.js` tracks the retrieve, flicks, bursts and fish interest.
- `swim.js` defines species behavior, inertia, jump physics, and line forces.
- `motion.js` draws the articulated angler and boat.
- `paint.js` renders the lake, fish, effects, and HUD.
- `sky.js` runs the weather, lightning, the lantern, wildlife sounds and the lake's secrets. It uses its own random sequence so the atmosphere never shifts gameplay randomness.
- `life.js` adds life on the lake: rising fish, wildlife and a few more secrets. Like `sky.js` it uses only the atmosphere random sequence.
- `tactics.js` holds the gar's double strike, the bowfin's air gulps and chum.
- `critters.js` animates the shore wildlife, moths and the angler's breath, and handles the lantern switch.
- `counter.js` chooses the move each run asks for, judges it and keeps the control text readable.
- `touch.js` runs phone mode: thumb controls, text size, full screen and lower detail on a slow phone.
- `floats.js` shows the floating messages and keeps each one up long enough to read.
- `giants.js` runs the boss fish: the shadow on the lake, the three fights, their health bars and art.
- `nights.js` runs the nights: moods, requests, ranks, charms and the dawn card.
- `story.js` holds the eight chapters, the radio and the goal line. `scene.js` draws the cutscenes.
- `waters.js` holds the places to row to and their creatures. `talk.js` is the company on the radio.
- `smelt.js` is the dip-net run. `deeds.js` holds the deeds and the fish pictures.
- `comfort.js` holds the settings and save codes.
- `anglers.js` draws the six shop anglers and recolours the reflection for each.
- `icons.js` paints the tackle shop pictures.
- `lake.png` and `boat.png` are AI-generated scenery plates made for Last Cast.

For optional tests, install Node.js, Chrome, and the Playwright package (`npm install --no-save --no-package-lock playwright`). Run `node test.cjs`, and `node test-story.cjs` to play the whole story from a new save to the ending. The test serves a temporary loopback site under `/LastCast/` and uses an isolated browser context. Set `UPDATE_SCREENSHOTS=1` to refresh the four gameplay captures. Run `node test-touch.cjs` for the counters and phone mode: it catches all eight species and beats all three bosses by touch on an emulated phone. Name parts to run only those, such as `node test-touch.cjs mouse phone`.
