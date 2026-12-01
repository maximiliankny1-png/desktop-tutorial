"""Build the offline puzzle set for Chess 67 from the lichess puzzle database (CC0).

Usage: python -I scripts/build_puzzles.py <lichess_db_puzzle.csv.zst> <out.txt>

Output: one puzzle per line, tab separated:
    id  fen  moves(uci, space separated)  rating  theme-indices(comma separated)
First line is a header listing the theme names: "#themes<TAB>name1,name2,..."
"""
import csv
import io
import random
import sys
from collections import defaultdict
from compression import zstd

PER_BUCKET = 1600  # puzzles kept per 100-point rating bucket
random.seed(67)

src, dst = sys.argv[1], sys.argv[2]
buckets = defaultdict(list)
seen = defaultdict(int)

with zstd.open(src, "rb") as raw:
    reader = csv.reader(io.TextIOWrapper(raw, encoding="utf-8"))
    header = next(reader)
    col = {name: i for i, name in enumerate(header)}
    for row in reader:
        try:
            rating = int(row[col["Rating"]])
            rd = int(row[col["RatingDeviation"]])
            pop = int(row[col["Popularity"]])
            plays = int(row[col["NbPlays"]])
        except (ValueError, IndexError):
            continue
        if rd > 90 or pop < 85 or plays < 300:
            continue
        moves = row[col["Moves"]].split()
        if len(moves) < 2 or len(moves) > 12:
            continue
        b = max(4, min(30, rating // 100))
        seen[b] += 1
        item = (row[col["PuzzleId"]], row[col["FEN"]], row[col["Moves"]], rating, row[col["Themes"]])
        lst = buckets[b]
        # reservoir sampling per bucket
        if len(lst) < PER_BUCKET:
            lst.append(item)
        else:
            j = random.randrange(seen[b])
            if j < PER_BUCKET:
                lst[j] = item

themes = {}
out_rows = []
for b in sorted(buckets):
    for pid, fen, moves, rating, th in buckets[b]:
        idx = []
        for t in th.split():
            if t not in themes:
                themes[t] = len(themes)
            idx.append(str(themes[t]))
        out_rows.append(f"{pid}\t{fen}\t{moves}\t{rating}\t{','.join(idx)}")

random.shuffle(out_rows)
with open(dst, "w", encoding="utf-8", newline="\n") as f:
    f.write("#themes\t" + ",".join(themes) + "\n")
    f.write("\n".join(out_rows) + "\n")

print(f"wrote {len(out_rows)} puzzles, {len(themes)} themes")
for b in sorted(buckets):
    print(b * 100, len(buckets[b]), "of", seen[b])
