# Agents: Grade

Read `https://github.com/fahedbaker-design/Studio-core/blob/main/AGENTS.md` first (repo map, how core versions work, handoff log).

- Every push to `main` deploys to Firebase Hosting (`.github/workflows/deploy.yml`). Push only working code.
- Bump `APP_VER` in `index.html` and `V` in `sw.js` together.

## `organize-inbox/marks-index.json` (written by Grade, read by Sketch and Check)
Since 2.4.0:
```
{ "at": ISO time,
  "insts":  [{ "id", "name" }],
  "terms":  [{ "id", "name", "inst": institution id or "" }],
  "courses":[{ "id", "name", "code", "term": term id or "", "secs": [section names],
               "stu": [{ "sid", "name", "sec" }], "cols": [{ "id", "name", "max" }] }] }
```
A course whose `term` is empty or unknown, and a term whose `inst` is empty or unknown, stand at the top level. `stu` is the roster (user approved 2026-12-10; the repo is private). Only courses you can edit are listed.

## `marks-bus` (private; assistants' channel, since 2.5.0)
Grade writes `marks-bus/index.json` with only the courses ticked «متاح للمساعدين» (owner only): `{at, insts, terms, courses:[{…same as marks-index…, locked}]}`. Assistants write `marks-bus/in.json` (same batch shape as `marks-in.json`). Grade offers a batch only for an open, unlocked course; others get `done:{at, rejected:'closed'|'locked'}`. The owner's key needs both repos; assistants' key only `marks-bus`. Formats in marks-bus/README.md.
