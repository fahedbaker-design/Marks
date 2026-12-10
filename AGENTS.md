# Agents: Marks

Read `https://github.com/fahedbaker-design/Studio-core/blob/main/AGENTS.md` first (repo map, how core versions work, handoff log).

- Every push to `main` deploys to Firebase Hosting (`.github/workflows/deploy.yml`). Push only working code.
- Bump `APP_VER` in `index.html` and `V` in `sw.js` together.

## `organize-inbox/marks-index.json` (written by Marks, read by Grade and Check)
Since 2.4.0:
```
{ "at": ISO time,
  "insts":  [{ "id", "name" }],
  "terms":  [{ "id", "name", "inst": institution id or "" }],
  "courses":[{ "id", "name", "code", "term": term id or "", "secs": [section names],
               "stu": [{ "sid", "name", "sec" }], "cols": [{ "id", "name", "max" }] }] }
```
A course whose `term` is empty or unknown, and a term whose `inst` is empty or unknown, stand at the top level. `stu` is the roster (user approved 2026-12-10; the repo is private). Only courses you can edit are listed.
