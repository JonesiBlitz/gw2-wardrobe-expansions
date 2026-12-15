"""Gem Scout - reads the Guild Wars 2 Gem Store off your screen and highlights
what you still need.

It only LOOKS at the screen (screenshots of one region, read with Windows'
built-in OCR). It never sends keyboard or mouse input to the game: you page
through the Gem Store yourself and it flags items as they come into view.

Run:  python gem_scout.py            (live)
      python gem_scout.py --image shot.png   (read one screenshot, print results)
"""
from __future__ import annotations

import argparse
import ctypes
import json
import os
import queue
import re
import sys
import threading
import time
import urllib.request
from ctypes import wintypes
from pathlib import Path

from PIL import Image
from rapidfuzz import fuzz, process

# Report real pixel coordinates. Without this, Windows display scaling (125%,
# 150%...) makes the overlay and the screen capture disagree about where things
# are. Must happen before any window is created.
if sys.platform == "win32":
    try:
        ctypes.windll.shcore.SetProcessDpiAwareness(2)  # per-monitor aware
    except Exception:
        try:
            ctypes.windll.user32.SetProcessDPIAware()
        except Exception:
            pass

HERE = Path(__file__).resolve().parent
DATA_FILE = HERE.parent.parent / "data" / "gemstore.json"
CONFIG_FILE = HERE / "config.json"
USER_FILE = HERE / "user-items.json"
OWNERSHIP_FILE = HERE / "ownership-cache.json"
DEBUG_DIR = HERE / "debug"

DEFAULT_CONFIG = {
    "region": {"x": 100, "y": 100, "w": 1280, "h": 720},
    "interval_ms": 900,
    "match_threshold": 88,
    "api_key": "",
    "beep": True,
    "price_below_name": True,
}

GW2_API = "https://api.guildwars2.com/v2"
# kind -> /v2/account/<endpoint>
ACCOUNT_ENDPOINTS = {
    "skin": "skins",
    "mini": "minis",
    "novelty": "novelties",
    "outfit": "outfits",
    "glider": "gliders",
    "mountskin": "mounts/skins",
    "finisher": "finishers",
    "mailcarrier": "mailcarriers",
    "emote": "emotes",
}

PRICE_RE = re.compile(r"^\d{1,3}(?:[,.]\d{3})*$|^\d{2,5}$")


def norm(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", text.lower()).strip()


# ── config / persistence ─────────────────────────────────────────────────────
def load_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def save_json(path: Path, value) -> None:
    path.write_text(json.dumps(value, indent=2), encoding="utf-8")


def load_config() -> dict:
    cfg = json.loads(json.dumps(DEFAULT_CONFIG))
    saved = load_json(CONFIG_FILE, {})
    for k, v in saved.items():
        if isinstance(v, dict) and isinstance(cfg.get(k), dict):
            cfg[k].update(v)
        else:
            cfg[k] = v
    cfg["api_key"] = os.environ.get("GW2_API_KEY") or cfg.get("api_key", "")
    return cfg


def save_config(cfg: dict) -> None:
    out = dict(cfg)
    if os.environ.get("GW2_API_KEY"):
        out["api_key"] = load_json(CONFIG_FILE, {}).get("api_key", "")  # never write an env key to disk
    save_json(CONFIG_FILE, out)


# ── ownership (account API) ──────────────────────────────────────────────────
def id_set(entries) -> set:
    """Account endpoints return plain ids, except finishers which return
    {"id": ..., "permanent": ..., "quantity": ...} objects. Emote ids are strings
    whose case may differ between endpoints, so those are lower-cased."""
    ids = (e["id"] if isinstance(e, dict) else e for e in entries)
    return {i.lower() if isinstance(i, str) else i for i in ids}



def fetch_ownership(api_key: str) -> dict:
    """{kind: set(ids)} for every wardrobe kind the key can read."""
    owned: dict[str, list[int]] = {}
    for kind, endpoint in ACCOUNT_ENDPOINTS.items():
        url = f"{GW2_API}/account/{endpoint}?access_token={api_key}"
        try:
            with urllib.request.urlopen(url, timeout=20) as resp:
                owned[kind] = json.loads(resp.read().decode("utf-8"))
        except Exception as err:  # skins are required; others are best-effort
            if kind == "skin":
                raise RuntimeError(f"could not read your unlocked skins ({err}); check the API key has the 'unlocks' permission") from err
    return owned


# ── the store catalogue ──────────────────────────────────────────────────────
class Catalogue:
    def __init__(self, data: dict, ownership: dict | None, user: dict):
        self.products = {norm(p["item"]): p for p in data.get("products", [])}
        self.entities = {f"{e['kind']}:{e['id']}": e for e in data.get("entities", [])}
        self.owned = {k: id_set(v) for k, v in (ownership or {}).items()} if ownership else None
        self.user_status = {norm(i["name"]): bool(i["owned"]) for i in user.get("items", [])}
        self.ignore = {norm(x) for x in user.get("ignore", [])}
        self.names = list(self.products.keys()) + [n for n in self.user_status if n not in self.products]

    def status(self, key: str) -> str:
        """need / partial / owned / listed (known product, ownership unknown)."""
        if key in self.user_status:
            return "owned" if self.user_status[key] else "need"
        product = self.products.get(key)
        if not product or not product["entities"] or self.owned is None:
            return "listed"
        have = unknown = 0
        for ek in product["entities"]:
            kind, _, ident = ek.partition(":")
            owned_set = self.owned.get(kind)
            if owned_set is None:
                return "listed"  # that unlock list couldn't be read, so we can't tell
            if (ident.lower() if kind == "emote" else int(ident)) in owned_set:
                have += 1
            elif self.entities.get(ek, {}).get("unverified"):
                unknown += 1
        total = len(product["entities"])
        if have == total:
            return "owned"
        if have == 0 and unknown == total:
            return "check"  # not in the API at all: ownership can't be proven, mark it yourself
        return "partial" if have else "need"

    def display_name(self, key: str) -> str:
        return self.products[key]["item"] if key in self.products else key


# ── OCR + matching ───────────────────────────────────────────────────────────
def ocr_lines(img: Image.Image) -> list[dict]:
    """[{text, x, y, w, h}] in image pixels, via Windows' built-in OCR."""
    import winocr

    res = winocr.recognize_pil_sync(img, "en-US")
    out = []
    for line in res["lines"]:
        words = sorted(line["words"], key=lambda w: w["bounding_rect"]["x"])
        if not words:
            continue
        # The store shows tiles side by side and OCR happily joins their names into
        # one line, so cut the line wherever there is a wide gap between words.
        height = max(w["bounding_rect"]["height"] for w in words)
        groups, current = [], [words[0]]
        for prev, w in zip(words, words[1:]):
            gap = w["bounding_rect"]["x"] - (prev["bounding_rect"]["x"] + prev["bounding_rect"]["width"])
            if gap > height * 1.4:
                groups.append(current)
                current = []
            current.append(w)
        groups.append(current)
        for grp in groups:
            rects = [w["bounding_rect"] for w in grp]
            x0 = min(r["x"] for r in rects)
            y0 = min(r["y"] for r in rects)
            x1 = max(r["x"] + r["width"] for r in rects)
            y1 = max(r["y"] + r["height"] for r in rects)
            out.append({"text": " ".join(w["text"] for w in grp).strip(), "x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0})
    return out


def best_match(cat: Catalogue, text: str, threshold: int):
    key = norm(text)
    if len(key) < 4:
        return None, 0
    if key in cat.products or key in cat.user_status:
        return key, 100
    hit = process.extractOne(key, cat.names, scorer=fuzz.ratio, score_cutoff=threshold)
    return (hit[0], hit[1]) if hit else (None, 0)


def analyse(cat: Catalogue, lines: list[dict], cfg: dict) -> list[dict]:
    """Group OCR lines into tiles and classify each. Long item names wrap onto two
    lines, so every line is also tried joined to the line directly below it."""
    threshold = cfg["match_threshold"]
    used: set[int] = set()
    results: list[dict] = []
    order = sorted(range(len(lines)), key=lambda i: (lines[i]["y"], lines[i]["x"]))

    def overlaps_x(a, b):
        return min(a["x"] + a["w"], b["x"] + b["w"]) - max(a["x"], b["x"]) > min(a["w"], b["w"]) * 0.4

    for i in order:
        if i in used:
            continue
        a = lines[i]
        if PRICE_RE.match(a["text"].replace(" ", "")):
            continue
        candidates = [([i], a["text"])]
        for j in order:
            b = lines[j]
            if j == i or j in used or not overlaps_x(a, b):
                continue
            gap = b["y"] - (a["y"] + a["h"])
            if -a["h"] * 0.3 <= gap <= a["h"] * 0.9 and not PRICE_RE.match(b["text"].replace(" ", "")):
                candidates.append(([i, j], f"{a['text']} {b['text']}"))
                break
        best = (None, 0, None)
        for idx, text in candidates:
            key, score = best_match(cat, text, threshold)
            # a joined match must beat the single-line match to be taken
            if key and score > best[1] + (3 if len(idx) > 1 else 0):
                best = (key, score, idx)
        if best[0]:
            idx = best[2]
            used.update(idx)
            xs = [lines[k] for k in idx]
            results.append({
                "key": best[0],
                "name": cat.display_name(best[0]),
                "status": cat.status(best[0]),
                "score": best[1],
                "x": min(l["x"] for l in xs), "y": min(l["y"] for l in xs),
                "w": max(l["x"] + l["w"] for l in xs) - min(l["x"] for l in xs),
                "h": max(l["y"] + l["h"] for l in xs) - min(l["y"] for l in xs),
            })

    # Unrecognised item names: a text line with a price line right under/over it.
    for i in order:
        if i in used:
            continue
        a = lines[i]
        text = a["text"]
        key = norm(text)
        if len(key) < 5 or key in cat.ignore or PRICE_RE.match(text.replace(" ", "")):
            continue
        if sum(c.isalpha() for c in text) < len(text) * 0.6:
            continue
        for b in lines:
            if b is a or not PRICE_RE.match(b["text"].replace(" ", "")) or not overlaps_x(a, b):
                continue
            below = b["y"] - (a["y"] + a["h"])
            above = a["y"] - (b["y"] + b["h"])
            gap = below if cfg.get("price_below_name", True) else above
            if -a["h"] * 0.3 <= gap <= a["h"] * 3.2:
                results.append({"key": key, "name": text, "status": "unrecognised", "score": 0, "x": a["x"], "y": a["y"], "w": a["w"], "h": a["h"]})
                break
    return results


# ── Windows plumbing ─────────────────────────────────────────────────────────
user32 = ctypes.windll.user32 if sys.platform == "win32" else None
GWL_EXSTYLE = -20
WS_EX_LAYERED, WS_EX_TRANSPARENT, WS_EX_TOOLWINDOW = 0x80000, 0x20, 0x80
WDA_EXCLUDEFROMCAPTURE = 0x11
MOD_ALT, MOD_CONTROL, MOD_SHIFT, MOD_NOREPEAT = 0x1, 0x2, 0x4, 0x4000
VK = {"S": 0x53, "O": 0x4F, "R": 0x52, "G": 0x47, "LEFT": 0x25, "UP": 0x26, "RIGHT": 0x27, "DOWN": 0x28}


def make_click_through(root, exclude_from_capture: bool = True) -> bool:
    """Click-through, and (best effort) invisible to screen capture so the
    scanner never reads its own highlight boxes. Returns capture-exclusion success."""
    root.update_idletasks()
    hwnd = user32.GetParent(root.winfo_id()) or root.winfo_id()
    style = user32.GetWindowLongW(hwnd, GWL_EXSTYLE)
    user32.SetWindowLongW(hwnd, GWL_EXSTYLE, style | WS_EX_LAYERED | WS_EX_TRANSPARENT | WS_EX_TOOLWINDOW)
    ok = False
    if exclude_from_capture:
        ok = bool(user32.SetWindowDisplayAffinity(hwnd, WDA_EXCLUDEFROMCAPTURE)) if not os.environ.get("GEM_SCOUT_VISIBLE") else False
    return ok


def find_game_region() -> dict | None:
    """Screen rectangle of the Guild Wars 2 window's client area (just the
    window's position - nothing is sent to it), or None if it isn't running."""
    hwnd = user32.FindWindowW(None, "Guild Wars 2")
    if not hwnd or user32.IsIconic(hwnd):
        return None
    rect = wintypes.RECT()
    user32.GetClientRect(hwnd, ctypes.byref(rect))
    origin = wintypes.POINT(0, 0)
    user32.ClientToScreen(hwnd, ctypes.byref(origin))
    w, h = rect.right - rect.left, rect.bottom - rect.top
    if w < 200 or h < 150:
        return None
    return {"x": origin.x, "y": origin.y, "w": w, "h": h}


def clamp_region(region: dict) -> dict:
    """Pull a region back onto the screen (e.g. a saved position from another monitor layout)."""
    vx, vy, vw, vh = virtual_screen()
    r = dict(region)
    r["w"] = min(r["w"], vw)
    r["h"] = min(r["h"], vh)
    r["x"] = max(vx, min(r["x"], vx + vw - r["w"]))
    r["y"] = max(vy, min(r["y"], vy + vh - r["h"]))
    return r


def virtual_screen() -> tuple[int, int, int, int]:
    return (user32.GetSystemMetrics(76), user32.GetSystemMetrics(77), user32.GetSystemMetrics(78), user32.GetSystemMetrics(79))


def hotkey_thread(out: "queue.Queue[str]", stop: threading.Event) -> None:
    """Global hotkeys (Ctrl+Alt+...) via RegisterHotKey on a private message loop."""
    mods = MOD_CONTROL | MOD_ALT | MOD_NOREPEAT  # one-shot actions: ignore key auto-repeat
    table = {1: ("toggle", mods, VK["S"]), 2: ("outline", mods, VK["O"]), 3: ("ownership", mods, VK["R"]), 4: ("snap", mods, VK["G"])}
    hold = MOD_CONTROL | MOD_ALT  # move/resize: no NOREPEAT, so holding the key keeps going
    i = 10
    for name in ("LEFT", "UP", "RIGHT", "DOWN"):
        table[i] = (f"move:{name.lower()}", hold, VK[name])
        table[i + 1] = (f"size:{name.lower()}", hold | MOD_SHIFT, VK[name])
        i += 2
    for hk_id, (_, m, vk) in table.items():
        user32.RegisterHotKey(None, hk_id, m, vk)
    msg = wintypes.MSG()
    while not stop.is_set():
        if user32.PeekMessageW(ctypes.byref(msg), None, 0x312, 0x312, 1):  # WM_HOTKEY
            entry = table.get(msg.wParam)
            if entry:
                out.put(entry[0])
        else:
            time.sleep(0.03)
    for hk_id in table:
        user32.UnregisterHotKey(None, hk_id)


# ── the app ──────────────────────────────────────────────────────────────────
STATUS_COLOURS = {"need": "#2ee86a", "partial": "#ffa31a", "owned": "#6f6f6f", "listed": "#4fc3ff", "unrecognised": "#ffe14a", "check": "#c77dff"}
STATUS_LABEL = {"need": "NEED", "partial": "PARTLY OWNED", "owned": "owned", "listed": "in store", "unrecognised": "unrecognised", "check": "CHECK - ownership unknown"}


class App:
    def __init__(self, cfg: dict):
        import tkinter as tk
        from tkinter import ttk

        self.tk, self.ttk = tk, ttk
        self.cfg = cfg
        self.user = load_json(USER_FILE, {"items": [], "ignore": []})
        self.data = load_json(DATA_FILE, None)
        if not self.data or not self.data.get("products"):
            raise SystemExit(f"{DATA_FILE} has no 'products' - run `npm run fetch:gemstore` in the repo root first.")
        self.ownership = load_json(OWNERSHIP_FILE, {}).get("owned")
        self.ownership_at = load_json(OWNERSHIP_FILE, {}).get("at")
        self.cat = Catalogue(self.data, self.ownership, self.user)
        self.scanning = False
        self.show_outline = True
        self.outline_until = time.time() + 25
        self.latest: list[dict] = []
        self.seen_need: dict[str, float] = {}
        self.events: "queue.Queue[str]" = queue.Queue()
        self.results: "queue.Queue[list[dict]]" = queue.Queue()
        self.stop = threading.Event()

        # The overlay is a window exactly the size of the scan region (not one giant
        # window over every monitor, which Windows doesn't reliably honour). Canvas
        # coordinates are therefore region-relative.
        first_run = "region" not in load_json(CONFIG_FILE, {})
        self.root = tk.Tk()
        self.root.title("Gem Scout overlay")
        self.root.overrideredirect(True)
        self.root.attributes("-topmost", True)
        self.root.configure(bg="#010101")
        self.root.attributes("-transparentcolor", "#010101")
        self.canvas = tk.Canvas(self.root, width=10, height=10, bg="#010101", highlightthickness=0)
        self.canvas.pack(fill="both", expand=True)
        self.overlay_geometry = None
        self.cfg["region"] = clamp_region(self.cfg["region"])
        self.apply_overlay()
        self.capture_hidden = make_click_through(self.root)

        self.build_panel()
        threading.Thread(target=hotkey_thread, args=(self.events, self.stop), daemon=True).start()
        threading.Thread(target=self.scan_loop, daemon=True).start()
        if cfg.get("api_key") and not self.ownership:
            self.refresh_ownership()
        # A position you've set (or snapped) is kept between sessions. Only on the very
        # first run, before any region has been saved, do we pick the game window.
        if not first_run or not self.snap_to_game(quiet=True):
            self.cfg["region"] = clamp_region(self.cfg["region"])
        self.root.after(100, self.tick)

    # --- panel -------------------------------------------------------------
    def build_panel(self):
        tk, ttk = self.tk, self.ttk
        self.panel = tk.Toplevel(self.root)
        self.panel.title("Gem Scout")
        self.panel.attributes("-topmost", True)
        self.panel.geometry("380x520+40+40")
        self.panel.protocol("WM_DELETE_WINDOW", self.quit)
        top = ttk.Frame(self.panel, padding=8)
        top.pack(fill="both", expand=True)
        self.status_var = tk.StringVar()
        ttk.Label(top, textvariable=self.status_var, wraplength=360, justify="left").pack(anchor="w")
        row = ttk.Frame(top)
        row.pack(fill="x", pady=4)
        self.scan_btn = ttk.Button(row, text="Start scanning", command=self.toggle_scan)
        self.scan_btn.pack(side="left")
        ttk.Button(row, text="Outline", command=self.toggle_outline).pack(side="left", padx=4)
        ttk.Button(row, text="Snap to game", command=self.snap_to_game).pack(side="left")
        ttk.Button(row, text="Refresh ownership", command=self.refresh_ownership).pack(side="left", padx=4)
        ttk.Label(top, text="On screen now (select one to mark it):").pack(anchor="w", pady=(6, 0))
        self.listbox = tk.Listbox(top, height=11, exportselection=False)
        self.listbox.pack(fill="both", expand=True)
        row2 = ttk.Frame(top)
        row2.pack(fill="x", pady=4)
        ttk.Button(row2, text="I have it", command=lambda: self.mark(True)).pack(side="left")
        ttk.Button(row2, text="I need it", command=lambda: self.mark(False)).pack(side="left", padx=4)
        ttk.Button(row2, text="Ignore (not an item)", command=self.ignore_selected).pack(side="left")
        ttk.Label(top, text="Needed items seen this session:").pack(anchor="w", pady=(6, 0))
        self.seen_box = tk.Listbox(top, height=6, exportselection=False)
        self.seen_box.pack(fill="both", expand=True)
        ttk.Label(
            top,
            text="Ctrl+Alt+G snap outline to the game window\nCtrl+Alt+S scan   Ctrl+Alt+O outline   Ctrl+Alt+R ownership\nCtrl+Alt+arrows move region   +Shift resize",
            foreground="#666",
        ).pack(anchor="w", pady=(6, 0))
        self.update_status()

    def update_status(self):
        parts = ["scanning" if self.scanning else "paused"]
        r = self.cfg["region"]
        parts.append(f"region {r['w']}x{r['h']} at {r['x']},{r['y']}")
        if self.ownership:
            when = time.strftime("%H:%M", time.localtime(self.ownership_at)) if self.ownership_at else "?"
            parts.append(f"ownership synced {when}")
        else:
            parts.append("no ownership data (set api_key in config.json) - matches show as 'in store'")
        if not self.capture_hidden:
            parts.append("note: overlay not hidden from capture on this Windows version")
        self.status_var.set(" | ".join(parts))
        self.scan_btn.config(text="Pause scanning" if self.scanning else "Start scanning")

    # --- actions -----------------------------------------------------------
    def toggle_scan(self):
        self.scanning = not self.scanning
        if self.scanning:
            self.show_outline = False
        self.update_status()

    def toggle_outline(self):
        self.show_outline = not self.show_outline
        self.outline_until = time.time() + 25

    def refresh_ownership(self):
        key = self.cfg.get("api_key")
        if not key:
            self.status_var.set("Add your API key (unlocks permission) to tools/gem-scout/config.json or set GW2_API_KEY.")
            return

        def work():
            try:
                owned = fetch_ownership(key)
                self.ownership, self.ownership_at = owned, time.time()
                save_json(OWNERSHIP_FILE, {"owned": owned, "at": self.ownership_at})
                self.cat = Catalogue(self.data, owned, self.user)
            except Exception as err:
                self.status_var.set(f"Ownership sync failed: {err}")

        threading.Thread(target=work, daemon=True).start()

    def selected(self):
        sel = self.listbox.curselection()
        return self.shown[sel[0]] if sel and sel[0] < len(self.shown) else None

    def mark(self, owned: bool):
        item = self.selected()
        if not item:
            return
        name = item["name"]
        self.user["items"] = [i for i in self.user["items"] if norm(i["name"]) != norm(name)] + [{"name": name, "owned": owned}]
        save_json(USER_FILE, self.user)
        self.cat = Catalogue(self.data, self.ownership, self.user)

    def ignore_selected(self):
        item = self.selected()
        if not item:
            return
        self.user["ignore"] = sorted(set(self.user.get("ignore", [])) | {item["name"]})
        save_json(USER_FILE, self.user)
        self.cat = Catalogue(self.data, self.ownership, self.user)

    def apply_overlay(self):
        """Move/resize the overlay window onto the scan region if it changed."""
        r = self.cfg["region"]
        geo = f"{r['w']}x{r['h']}{r['x']:+d}{r['y']:+d}"
        if geo != self.overlay_geometry:
            self.root.geometry(geo)
            self.canvas.config(width=r["w"], height=r["h"])
            self.overlay_geometry = geo

    def snap_to_game(self, quiet: bool = False) -> bool:
        region = find_game_region()
        if not region:
            if not quiet:
                self.status_var.set("Couldn't find a visible 'Guild Wars 2' window - start the game in Windowed or Windowed Fullscreen, then try again.")
            return False
        self.cfg["region"] = clamp_region(region)
        save_config(self.cfg)
        self.show_outline, self.outline_until = True, time.time() + 6
        if hasattr(self, "status_var"):
            self.update_status()
        return True

    def adjust_region(self, action: str):
        kind, _, direction = action.partition(":")
        # Same distance per key press or repeat, so holding the key moves at a steady speed.
        now = time.time()
        step = 10
        dx = {"left": -step, "right": step}.get(direction, 0)
        dy = {"up": -step, "down": step}.get(direction, 0)
        r = self.cfg["region"]
        if kind == "move":
            r["x"] += dx
            r["y"] += dy
        else:
            r["w"] = max(320, r["w"] + dx)
            r["h"] = max(240, r["h"] + dy)
        self.cfg["region"] = clamp_region(r)
        self._save_due = now + 0.5  # written once the key is released, not on every repeat
        self.show_outline, self.outline_until = True, now + 6
        self.update_status()

    # --- scanning thread ---------------------------------------------------
    def scan_loop(self):
        import mss

        with getattr(mss, "MSS", None) and mss.MSS() or mss.mss() as sct:
            while not self.stop.is_set():
                if not self.scanning:
                    time.sleep(0.15)
                    continue
                r = self.cfg["region"]
                started = time.time()
                try:
                    shot = sct.grab({"left": r["x"], "top": r["y"], "width": r["w"], "height": r["h"]})
                    img = Image.frombytes("RGB", shot.size, shot.bgra, "raw", "BGRX")
                    hits = analyse(self.cat, ocr_lines(img), self.cfg)
                    for h in hits:
                        h["sx"], h["sy"] = h["x"] + r["x"], h["y"] + r["y"]
                    self.results.put(hits)
                except Exception as err:  # keep scanning through transient errors
                    print("scan error:", err, file=sys.stderr)
                time.sleep(max(0.05, self.cfg["interval_ms"] / 1000 - (time.time() - started)))

    # --- UI loop -----------------------------------------------------------
    def tick(self):
        while not self.events.empty():
            ev = self.events.get()
            if ev == "toggle":
                self.toggle_scan()
            elif ev == "outline":
                self.toggle_outline()
            elif ev == "snap":
                self.snap_to_game()
            elif ev == "ownership":
                self.refresh_ownership()
            else:
                self.adjust_region(ev)
        latest = None
        while not self.results.empty():
            latest = self.results.get()
        if latest is not None:
            self.latest = latest
            self.on_results(latest)
        if getattr(self, "_save_due", 0) and time.time() >= self._save_due:
            self._save_due = 0
            save_config(self.cfg)
        self.draw()
        self.root.after(40 if self.show_outline or time.time() < self.outline_until else 120, self.tick)

    def on_results(self, hits: list[dict]):
        now = time.time()
        new_need = []
        for h in hits:
            if h["status"] in ("need", "partial") and now - self.seen_need.get(h["key"], 0) > 20:
                new_need.append(h["name"])
            if h["status"] in ("need", "partial"):
                self.seen_need[h["key"]] = now
        if new_need and self.cfg.get("beep", True):
            threading.Thread(target=lambda: __import__("winsound").Beep(1100, 140), daemon=True).start()
        order = {"need": 0, "partial": 1, "check": 2, "unrecognised": 3, "listed": 4, "owned": 5}
        self.shown = sorted(hits, key=lambda h: (order.get(h["status"], 9), h["name"]))
        self.listbox.delete(0, "end")
        for h in self.shown:
            self.listbox.insert("end", f"[{STATUS_LABEL[h['status']]}] {h['name']}")
        seen = sorted({(h["name"]) for h in hits if h["status"] in ("need", "partial", "check")} | set(self.seen_names()))
        self.seen_box.delete(0, "end")
        for n in seen:
            self.seen_box.insert("end", n)

    def seen_names(self):
        return [self.cat.display_name(k) for k in self.seen_need]

    def draw(self):
        c = self.canvas
        self.apply_overlay()
        c.delete("all")
        r = self.cfg["region"]
        if self.show_outline or time.time() < self.outline_until and not self.scanning:
            c.create_rectangle(3, 3, r["w"] - 3, r["h"] - 3, outline="#ff2020", width=6)
            c.create_text(20, 20, anchor="nw", fill="#ff5050", font=("Segoe UI", 16, "bold"),
                          text="Gem Scout: Gem Store window goes inside this box\nCtrl+Alt+G snap to game   Ctrl+Alt+arrows move   +Shift resize   Ctrl+Alt+S scan")
        for h in self.latest:
            if h["status"] == "owned":
                continue
            colour = STATUS_COLOURS[h["status"]]
            x, y = h["x"], h["y"]
            pad = 5
            c.create_rectangle(x - pad, y - pad, x + h["w"] + pad, y + h["h"] + pad, outline=colour, width=3)
            c.create_text(x - pad, y - pad - 2, anchor="sw", fill=colour, font=("Segoe UI", 9, "bold"), text=STATUS_LABEL[h["status"]])

    def quit(self):
        save_config(self.cfg)  # flush a position change that hasn't been written yet
        self.stop.set()
        self.root.destroy()

    def run(self):
        self.root.mainloop()


# ── CLI ──────────────────────────────────────────────────────────────────────
def scan_image(path: str, cfg: dict) -> None:
    data = load_json(DATA_FILE, None)
    ownership = load_json(OWNERSHIP_FILE, {}).get("owned")
    cat = Catalogue(data, ownership, load_json(USER_FILE, {"items": [], "ignore": []}))
    img = Image.open(path).convert("RGB")
    lines = ocr_lines(img)
    print(f"OCR lines: {len(lines)}")
    for h in analyse(cat, lines, cfg):
        print(f"  [{STATUS_LABEL[h['status']]:>12}] {h['name']}  (score {h['score']}, at {int(h['x'])},{int(h['y'])})")


def main() -> None:
    # Started from the desktop shortcut (pythonw) there's no console, so keep a log
    # of errors in gem_scout.log instead of losing them.
    if sys.stdout is None or sys.stderr is None:
        log = open(HERE / "gem_scout.log", "a", encoding="utf-8", buffering=1)
        sys.stdout = sys.stdout or log
        sys.stderr = sys.stderr or log
        print(f"\n--- started {time.strftime('%Y-%m-%d %H:%M:%S')} ---")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--image", help="read one screenshot and print what it finds (for tuning)")
    parser.add_argument("--dump", help="with --image: also save the OCR lines as JSON next to the image", action="store_true")
    parser.add_argument("--selftest", type=float, help="open the UI for N seconds, then exit (smoke test)")
    args = parser.parse_args()
    cfg = load_config()
    if args.image:
        scan_image(args.image, cfg)
        return
    app = App(cfg)
    if args.selftest:
        app.root.after(int(args.selftest * 1000), app.quit)
    app.run()


if __name__ == "__main__":
    main()
