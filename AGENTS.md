# Agents: Marks

Read `https://github.com/fahedbaker-design/Studio-core/blob/main/AGENTS.md` first (repo map, how core versions work, handoff log).

- Every push to `main` deploys to Firebase Hosting (`.github/workflows/deploy.yml`). Push only working code.
- Bump `APP_VER` in `index.html` and `V` in `sw.js` together.
