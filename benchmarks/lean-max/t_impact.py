"""Find-everything in code: what breaks when player ids change from int to string. 20 planted spots + decoys."""
import json, re
SERVER = '''"""HTTP layer of the arena server."""
from flask import Flask, request, jsonify, abort
from store import Store
from match import pair_up, label
from replay import save_replay

app = Flask(__name__)
store = Store("arena.db")
SHARDS = 8
MAX_ID = 2**31 - 1


@app.get("/player/<int:player_id>")
def show_player(player_id):
    player = store.get(player_id)
    if player is None:
        abort(404)
    return jsonify(player.as_dict())


@app.post("/player")
def create_player():
    name = request.json["name"].strip()
    if not name:
        abort(400)
    new_id = store.last_id() + 1
    store.add(new_id, name)
    return jsonify({"id": new_id, "name": name}), 201


@app.post("/score")
def post_score():
    body = request.json
    player_id, level_id, score = body["player_id"], int(body["level_id"]), int(body["score"])
    if not 0 < player_id <= MAX_ID:
        abort(400)
    store.set_score(player_id, level_id, score)
    save_replay(player_id, level_id, score, body.get("moves", ""))
    return "", 204


@app.get("/friends")
def friends():
    me = request.args.get("me")
    if not me:
        abort(400)
    return jsonify([p.as_dict() for p in store.friends(me)])


def shard_for(player_id):
    """Every player lives on one of the score shards."""
    return f"scores-{player_id % SHARDS}"


def level_page(level_id, page):
    """20 levels per page, level ids count up from 1."""
    return (level_id - 1) // 20 == page
'''
STORE = '''"""SQLite storage."""
import json
import sqlite3
from dataclasses import dataclass, asdict

SCHEMA = """
CREATE TABLE IF NOT EXISTS players (
    id      INTEGER PRIMARY KEY,
    name    TEXT NOT NULL,
    score   INTEGER DEFAULT 0
) STRICT;
CREATE TABLE IF NOT EXISTS friends (
    a       INTEGER NOT NULL,
    b       INTEGER NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS levels (
    id      INTEGER PRIMARY KEY,
    title   TEXT NOT NULL
);
"""


@dataclass
class Player:
    id: int
    name: str
    score: int = 0

    def as_dict(self):
        return asdict(self)


class Store:
    def __init__(self, path):
        self.db = sqlite3.connect(path)
        self.db.executescript(SCHEMA)
        self.titles = {}

    def get(self, player_id):
        row = self.db.execute("SELECT id, name, score FROM players WHERE id = ?", (player_id,)).fetchone()
        return Player(*row) if row else None

    def add(self, player_id, name):
        self.db.execute("INSERT INTO players (id, name) VALUES (?, ?)", (player_id, name))

    def set_score(self, player_id, level_id, score):
        self.db.execute("UPDATE players SET score = MAX(score, ?) WHERE id = ?", (score, player_id))

    def last_id(self):
        return self.db.execute("SELECT COALESCE(MAX(id), 0) FROM players").fetchone()[0]

    def newest(self, n=10):
        """The players who joined last, for the welcome box."""
        rows = self.db.execute("SELECT id, name, score FROM players ORDER BY id DESC LIMIT ?", (n,))
        return [Player(*r) for r in rows]

    def many(self, ids):
        rows = self.db.execute(f"SELECT id, name, score FROM players WHERE id IN ({','.join(map(str, ids))})")
        return [Player(*r) for r in rows]

    def friends(self, player_id):
        rows = self.db.execute("SELECT b FROM friends WHERE a = ?", (player_id,))
        return self.many([r[0] for r in rows])

    def load_titles(self, path):
        """titles.json: {"<player id>": "Champion", ...}"""
        with open(path) as f:
            self.titles = {int(k): v for k, v in json.load(f).items()}

    def title(self, player_id):
        return self.titles.get(player_id, "Rookie")
'''
MATCH = '''"""Matchmaking and ranking."""
import random

BOT_NAMES = {-1: "Clank", -2: "Rusty", -3: "Bolt"}


def label(player_id, names):
    """Bots have negative ids so they never collide with players."""
    if player_id < 0:
        return BOT_NAMES[player_id] + " (bot)"
    return names[player_id]


def match_key(a, b):
    """Same key no matter who invited whom."""
    lo, hi = (a, b) if a < b else (b, a)
    return f"{lo}:{hi}"


def ranking(players):
    """Highest score first. On a tie the player who has been here longer is ahead."""
    return sorted(players, key=lambda p: (-p.score, p.id))


def pair_up(player_ids, seed):
    ids = sorted(player_ids)
    random.Random(seed).shuffle(ids)
    if len(ids) % 2:
        ids.append(-1)
    return list(zip(ids[::2], ids[1::2]))


def starting_side(match_id):
    return "left" if match_id % 2 == 0 else "right"
'''
REPLAY = '''"""Replay files: 10 byte header, then the moves."""
import os
import struct

HEADER = "<IHI"          # player id, level id, score
FOLDER = "replays"


def path_for(player_id, level_id):
    return os.path.join(FOLDER, f"{player_id:08d}_{level_id:03d}.rep")


def save_replay(player_id, level_id, score, moves):
    os.makedirs(FOLDER, exist_ok=True)
    with open(path_for(player_id, level_id), "wb") as f:
        f.write(struct.pack(HEADER, player_id, level_id, score))
        f.write(moves.encode())


def replays_of(player_id):
    """All replays of one player, found by file name."""
    found = []
    for name in sorted(os.listdir(FOLDER)):
        owner, level = name[:-4].split("_")
        if int(owner) == player_id:
            found.append((int(level), name))
    return found
'''
APPJS = '''// scoreboard and profile page
const COLORS = ["#e63946", "#457b9d", "#2a9d8f", "#f4a261", "#8338ec"];
let me = null;

async function start() {
  me = await (await fetch("/me")).json();
  const saved = localStorage.getItem("lastPlayer");
  if (saved === String(me.id)) showWelcomeBack();
  localStorage.setItem("lastPlayer", me.id);
}

function avatarColor(player) {
  return COLORS[player.id % COLORS.length];
}

function row(player, place) {
  return `<tr data-id="${player.id}" class="${place <= 3 ? "top" : ""}">
    <td>${place}</td>
    <td><a onclick="openProfile(${player.id})">${escapeHtml(player.name)}</a></td>
    <td>${player.score}</td>
  </tr>`;
}

function highlightMe() {
  for (const tr of document.querySelectorAll("tr[data-id]")) {
    if (Number(tr.dataset.id) === me.id) tr.classList.add("me");
  }
}

function onlineList(players) {
  return players.slice().sort((a, b) => a.id - b.id).map(p => p.name).join(", ");
}

function sendInvites(ids) {
  // binary message: one 4-byte slot per invited player
  socket.send(new Uint32Array(ids).buffer);
}

function levelLink(levelId) {
  return `/level/${levelId + 1}`;
}
'''
EXPORT = '''"""Nightly export for the season report."""
import csv


def export_scores(store, path):
    with open(path, "w", newline="") as f:
        out = csv.writer(f, delimiter=";")
        out.writerow(["player", "name", "score"])
        for player_id in range(1, store.last_id() + 1):
            player = store.get(player_id)
            if player:
                out.writerow([player.id, player.name, player.score])


def summary_line(player, place):
    return "%2d. #%d %s: %d points" % (place, player.id, player.name, player.score)


def level_line(level_id, title):
    return "Level %d: %s" % (level_id, title)
'''
FILES = {'server.py': SERVER, 'store.py': STORE, 'match.py': MATCH, 'replay.py': REPLAY, 'web/app.js': APPJS, 'export.py': EXPORT}
SPOTS = {  # id: (file, text that is on the line)  or list of alternatives
 'route':     [('server.py', '/player/<int:player_id>')],
 'new_id':    [('server.py', 'new_id = store.last_id() + 1'), ('store.py', 'COALESCE(MAX(id), 0)')],
 'range':     [('server.py', 'if not 0 < player_id <= MAX_ID')],
 'shard':     [('server.py', 'player_id % SHARDS')],
 'schema_id': [('store.py', 'id      INTEGER PRIMARY KEY,\n    name')],
 'schema_fr': [('store.py', 'a       INTEGER NOT NULL'), ('store.py', 'b       INTEGER NOT NULL')],
 'newest':    [('store.py', 'ORDER BY id DESC')],
 'many_sql':  [('store.py', "','.join(map(str, ids))")],
 'titles':    [('store.py', 'int(k): v')],
 'bot_check': [('match.py', 'if player_id < 0')],
 'tie':       [('match.py', 'key=lambda p: (-p.score, p.id)')],
 'bot_add':   [('match.py', 'ids.append(-1)'), ('match.py', 'BOT_NAMES = {'), ('match.py', 'lo, hi = (a, b)')],
 'filename':  [('replay.py', '{player_id:08d}')],
 'struct':    [('replay.py', 'struct.pack(HEADER'), ('replay.py', 'HEADER = "<IHI"')],
 'owner':     [('replay.py', 'if int(owner) == player_id'), ('replay.py', 'owner, level = name[:-4]')],
 'split':     [('replay.py', 'owner, level = name[:-4]')],
 'color':     [('web/app.js', 'player.id % COLORS.length')],
 'onclick':   [('web/app.js', 'openProfile(${player.id})')],
 'highlight': [('web/app.js', 'Number(tr.dataset.id)')],
 'js_sort':   [('web/app.js', 'a.id - b.id')],
 'uint32':    [('web/app.js', 'new Uint32Array(ids)')],
 'range_loop':[('export.py', 'range(1, store.last_id() + 1)')],
 'fmt':       [('export.py', '"%2d. #%d %s: %d points"')],
}
def line_of(file, text):
    s = FILES[file]; i = s.index(text); return s.count('\n', 0, i) + 1
PROMPT = ("we want to switch the player ids from numbers (1, 2, 3...) to random strings like \"p_8f3a1c\". before i do it i need to know every place in this project that breaks or quietly does something wrong with the new ids. "
          "don't change any code. write impact.json as a list like [{\"file\":\"store.py\",\"line\":12,\"what\":\"...\"}], one entry per place, with the exact line. only real problems, level ids and match ids stay numbers. "
          "in the chat tell me the number and the ones i'd most likely have missed.")
def grade(d, reply):
    try: L = json.load(open(f'{d}/impact.json'))
    except Exception as e: return {k: False for k in SPOTS}, {'error': str(e)}
    hit, used = {}, set()
    for k, alts in SPOTS.items():
        hit[k] = False
        for file, text in alts:
            ln = line_of(file, text)
            for i, f in enumerate(L):
                fl = str(f.get('file', '')).split('/')[-1] == file.split('/')[-1]
                try: n = int(str(f.get('line')).split('-')[0])
                except ValueError: continue
                if not fl or abs(n - ln) > 1: continue
                if k == 'split' and not re.search(r'split|unpack|underscore|"_"|_', str(f.get('what', '')), re.I): continue
                if k == 'split' and not re.search(r'split|unpack|too many|underscore', str(f.get('what', '')), re.I): continue
                hit[k] = True; used.add(i)
    return hit, {'n': len(L), 'extra': [f for i, f in enumerate(L) if i not in used]}
