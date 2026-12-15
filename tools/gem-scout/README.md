# Gem Scout

A small Windows overlay that **reads the Guild Wars 2 Gem Store off your screen** and
highlights the items you still need. It exists to cut down the "what changed in the store,
and do I own it?" hunt when the store refreshes.

## What it does and doesn't do

- It **only looks**: it takes screenshots of one rectangle of your screen, reads the item
  names with Windows' built-in OCR, and matches them against the gem store catalogue in
  `data/gemstore.json` (built by `npm run fetch:gemstore`).
- It **never sends keyboard or mouse input to the game.** You page through the Gem Store
  tabs yourself; items are flagged as they come into view. (Automating clicks/scrolling in
  the game client is the sort of thing ArenaNet's third-party policy can treat as
  automation, so this tool deliberately doesn't.)
- Highlights are drawn on a transparent click-through overlay, which is excluded from
  screen capture so the scanner never reads its own boxes.

| Colour | Meaning |
| --- | --- |
| green **NEED** | in the store catalogue and you don't have it |
| orange **PARTLY OWNED** | some of what it unlocks you have (e.g. one weight of a skin set, part of a bundle) |
| blue *in store* | known product, but no ownership data loaded (no API key) |
| purple **CHECK** | an emote tome the GW2 API doesn't know about, so ownership can't be checked: mark it with **I have it** once, or it turns *owned* automatically if your account's emote list includes it |
| yellow *unrecognised* | looks like an item name with a price next to it, but isn't in the catalogue |
| grey / no box | you own it |

## Setup

```powershell
cd tools\gem-scout
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd ..\..
npm run fetch:gemstore        # builds data/gemstore.json (the catalogue)
```

Ownership comes from your GW2 API key (needs the **unlocks** permission). Either set the
`GW2_API_KEY` environment variable or put `"api_key": "..."` in `tools/gem-scout/config.json`.
That file is git-ignored. Without a key everything still matches, it just can't tell what
you own.

## Desktop shortcut

Run `powershell -ExecutionPolicy Bypass -File create_shortcut.ps1` once in this folder to put a **Gem Scout** icon on your Desktop. It launches the scanner with no console window (errors go to `gem_scout.log`). Re-run the script if you move the project folder.

## Run

```powershell
.\.venv\Scripts\python.exe gem_scout.py
```

1. A **red outline** shows the scan region. The very first run snaps it onto the Guild Wars 2
   window (works across multiple monitors and display scaling). After that **your position is
   saved and reused every session**; nothing moves it unless you do. Press
   `Ctrl+Alt+G` or the **Snap to game** button to re-snap to the game window. You can also
   nudge it by hand: `Ctrl+Alt+Arrows` moves it, `Ctrl+Alt+Shift+Arrows` resizes it (saved in
   `config.json`).
2. `Ctrl+Alt+S` (or the panel button) starts/pauses scanning. Open the Gem Store and page
   through the tabs yourself. A beep plays when a needed item first appears.
3. Anything yellow is an item the catalogue doesn't know. Select it in the panel and press
   **I have it** / **I need it** to remember it in `user-items.json`, or **Ignore** if it
   isn't an item at all.
4. `Ctrl+Alt+R` re-reads your unlocks from the API (do this after buying things).

The window needs to be visible: use **Windowed Fullscreen** or **Windowed** in the game
(exclusive fullscreen usually can't be overlaid or captured).

The overlay is a window exactly the size of the scan region, so it follows the game window on any monitor. By default the region is the whole game window; to scan faster you can shrink it around just the Gem Store window with `Ctrl+Alt+Shift+Arrows` and move it with `Ctrl+Alt+Arrows`. The overlay is hidden from screen capture so it never reads its own boxes; set `GEM_SCOUT_VISIBLE=1` to disable that when debugging with a screenshot tool.

## Tuning against a screenshot

```powershell
.\.venv\Scripts\python.exe gem_scout.py --image shot.png
```

prints what it recognises in an image. `match_threshold` (default 88) in `config.json`
controls how forgiving the fuzzy matching is; `interval_ms` is the scan interval.

## Known limits

- The catalogue is built from the wiki's hand-maintained Gem Store data, so a brand new item
  shows as *unrecognised* until the next `npm run fetch:gemstore` (or you add it manually).
- Some products unlock several things (a skin in light/medium/heavy, bundles). Those show as
  *partly owned* until you have every piece.
- Emotes: the API only lists the older ones (e.g. the "How to Dance" book), and those are checked
  against your account normally. The newer tomes (/BloodstoneBoogie, /Breakdance, ... and the pose
  packs) aren't in the API, so they show as **CHECK** until you mark them yourself (or until your
  account's emote list includes them). Press `Ctrl+Alt+R` once so emote ownership is loaded.
- Skiff skins, jade bot skins and homestead packs aren't in the wardrobe API, so they can only be
  recognised from the catalogue's product names, not checked for ownership.
- OCR is good on clean UI text but not perfect; tiny or low-contrast text can be misread.
  This was tested against rendered images, not yet against the live game window.
