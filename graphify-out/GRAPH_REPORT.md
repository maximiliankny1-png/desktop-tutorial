# Graph Report - desktop-tutorial  (2026-10-27)

## Corpus Check
- Corpus is ~286 words - fits in a single context window. You may not need a graph.

## Summary
- 15 nodes · 20 edges · 3 communities (2 shown, 1 thin omitted)
- Extraction: 75% EXTRACTED · 25% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Graphify Agent Workflow
- GitHub Desktop Tutorial
- Graphify Skill Registration

## God Nodes (most connected - your core abstractions)
1. `graphify agent rules (CLAUDE.md)` - 8 edges
2. `graphify-out knowledge graph` - 7 edges
3. `GitHub Desktop Tutorial README` - 3 edges
4. `graphify query` - 3 edges
5. `GitHub Desktop` - 2 edges
6. `Write-your-name exercise` - 2 edges
7. `graphify path` - 2 edges
8. `graphify update` - 2 edges
9. `GRAPH_REPORT.md` - 2 edges
10. `graphify wiki index` - 2 edges

## Surprising Connections (you probably didn't know these)
- `graphify skill registration` --conceptually_related_to--> `graphify agent rules (CLAUDE.md)`  [INFERRED]
  .claude/CLAUDE.md → CLAUDE.md
- `/graphify trigger` --conceptually_related_to--> `graphify-out knowledge graph`  [INFERRED]
  .claude/CLAUDE.md → CLAUDE.md

## Hyperedges (group relationships)
- **graphify graph query tools** — claude_graphify_query, claude_graphify_path, claude_graphify_explain [EXTRACTED 1.00]

## Communities (3 total, 1 thin omitted)

### Community 0 - "Graphify Agent Workflow"
Cohesion: 0.36
Nodes (8): GRAPH_REPORT.md, graphify explain, graphify path, graphify query, graphify agent rules (CLAUDE.md), graphify update, graphify wiki index, graphify-out knowledge graph

### Community 1 - "GitHub Desktop Tutorial"
Cohesion: 0.67
Nodes (3): GitHub Desktop, GitHub Desktop Tutorial README, Write-your-name exercise

## Knowledge Gaps
- **1 isolated node(s):** `graphify explain`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 3 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `graphify agent rules (CLAUDE.md)` connect `Graphify Agent Workflow` to `Graphify Skill Registration`?**
  _High betweenness centrality (0.249) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `graphify-out knowledge graph` (e.g. with `/graphify trigger` and `GRAPH_REPORT.md`) actually correct?**
  _`graphify-out knowledge graph` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `graphify explain` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Why does `graphify-out knowledge graph` connect `Graphify Agent Workflow` to `Graphify Skill Registration`?**
  _High betweenness centrality (0.194) - this node is a cross-community bridge._