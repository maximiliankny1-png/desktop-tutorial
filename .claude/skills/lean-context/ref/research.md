# Research & trends with few tokens
- Trends: `python3 $S/trends.py SOURCES -n 10 [-q term] [--geo US]` - sources hn, lobsters, devto, gtrends, gnews, wiki, yt:<channel_id>, all.
  One line per item (score | title | url). Ask for exactly the sources and count needed.
- WebSearch mode "standard"; one precise query beats three vague ones; send planned searches in parallel.
- WebFetch with a narrow prompt ("list the 5 key numbers with dates") so only the extract enters context; never `curl` HTML into context.
- APIs/JSON: `curl -s URL | jq -c '.items[:10][] | {t:.title,s:.score}'` - select fields before they hit context.
- Record findings once with `mindmap.py note "..." url` so later turns/sessions don't re-fetch.
- Cite sources as short markdown links; summarise, don't paste.
