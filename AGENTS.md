# AGENTS.md — SUD.TJ Supreme Court Platform

## Repository facts (do not get these wrong)

- Working repo: `C:\Users\7ims (admin)\Downloads\SUOREME-COURT-SITE-OF-TJ-main\SUOREME-COURT-SITE-OF-TJ-main`
  (the parent folder is an empty Git repo on `master` — never run git there).
- Remote: `https://github.com/BlackTecCom2000/SUOREME-COURT-SITE-OF-TJ.git`
- Release branch: `release-2.0`. GitHub default branch: `main` (mirror of `release-2.0`).
- API: `pnpm run server` → port 8787. Frontend: `pnpm run dev` → port 5173 (proxies `/api` → 8787).
- Use `pnpm.cmd` on Windows. `rg` is not installed; use Grep/Glob tools.

## MANDATORY release protocol

This is a standing user instruction. Apply it to **every** completed change,
no matter how small. Never skip it because a change "looks cosmetic".

1. **+1 version.** Bump the version in `package.json` (`minor` for features/design
   work, `patch` for fixes). Never reuse or skip a number.
2. **QA gate.** All must pass before tagging:
   - `node node_modules/typescript/bin/tsc --noEmit` → 0 errors
   - `pnpm run build:client` → success
   - smoke: `/`, `/admin`, `/api/health`, `/api/design-settings`, `/api/news`,
     `/api/search`, `/api/site-sections`, `/api/marquee-config`, `/api/useful-sites`,
     `/sitemap.xml`, `/robots.txt` all HTTP 200
3. **Backup.** `node scripts/backup.mjs --version <X.Y.Z> --desc "<description>"`
   → `C:\SUD_TJ_Backups\<version> - <desc>\`. Data (`data/sudtj.sqlite`) is backed
   up but must never be committed to git.
4. **Commit + tag.** Conventional message `v<version>: <description>`.
   Annotated tag `v<version>`. History is **immutable** — tags are never moved.
5. **Sync GitHub.** `git push origin release-2.0` then `git push origin <tag>`.
   If the default branch must move: `git push -f origin main` (only ever
   `release-2.0`'s exact commit). Retry on network flakiness; do not give up
   after one failure.
6. **GitHub Release object — MANDATORY, never optional.** Every tag must also
   exist as a GitHub Release on the repo front page; a bare tag is invisible
   to people and to the Releases page. Run:
   `node scripts/github-release.mjs --version <X.Y.Z>` (notes are taken from
   CHANGELOG.md automatically). It is idempotent and pulls its token from the
   Git credential manager — never commit tokens. To catch up after a gap:
   `node scripts/github-release.mjs --backfill`.
7. **Verify remote.** `git ls-remote origin refs/heads/release-2.0 refs/heads/main refs/tags/v<version>`.

Automate with:

```powershell
powershell -File scripts\release.ps1 -Version 2.10.1 -Description "short desc" -Type minor
```

## Rollback

Rollback must be correct and reversible. **Never** rewrite or delete published
tags, and never `git reset --hard` a shared branch.

```powershell
# inspect available versions
powershell -File scripts\rollback.ps1 -List

# create a NEW version that restores an old one (safe, additive)
powershell -File scripts\rollback.ps1 -To 2.9.6 -Reason "visual regression"

# dry run first, then apply
powershell -File scripts\rollback.ps1 -To 2.9.6 -Reason "..." -WhatIf
```

`rollback.ps1` reverts to the tagged tree, verifies the build, and publishes a
new `v<new>` tag, so history stays linear and any version remains reachable.

## Design system rules (v2.9+, surfaces since v2.101.0)

- **One background, one surface system.** `GlobalBackground` renders the image +
  atmospheric overlay. Surface styling (`.surface`, `.surface-card`,
  `.surface-panel`, `.surface-input`, `.surface-navigation`, …) lives only on
  cards/buttons/inputs/modals/nav. Since v2.128.7 (explicit user decision,
  superseding both the v2.85 opaque rule and the v2.128.4 frosted-glass
  round) ALL effects are off: no animations, transitions, backdrop blur,
  filters or shadows anywhere (global layer at the end of `src/index.css`),
  surfaces are the opaque `--surface-solid` fill — except the news slider's
  card transitions, restored by explicit user request in v2.128.13, and the
  neumorphic dual shadows on the surface family (v2.129.0 style itself).
  Transforms stay (layout),
  as do static img grading filters and photo-overlay text-shadow.
- Background tokens (`--bg-*`) are independent from surface tokens
  (`--surface-*`). Since v2.128.9 there is no background imagery at all:
  `GlobalBackground` is a solid plate, `--bg-primary` is the neumorphic
  field (`#191c22` dark / `#e4e8ef` light — near-black/soft-grey so the dual
  soft shadows stay visible; index.css tokens + every preset in
  `src/theme/presets.ts`). Content
  images (news photos, portraits, slider art) are content, not backdrops.
- Public Portal, Admin and Login must read the same tokens. No separate admin
  dark theme and no full-screen `#030712`/`bg-black/80` layers; surfaces use
  `--surface-solid` with `--border-primary`.
- **Never reintroduce `glass*` classes or `--glass-*` tokens.** They were the
  dead liquid-glass material: the v2.85 opaque rule always overrode them, so the
  names lied. Frosted glass since v2.128.4 lives in the `.surface*` family and
  `--surface-*` tokens only — no new `glass*` class names. Internal CMS theme
  keys (`theme.glass`, `glass_*` design-settings rows) keep their names for
  database compatibility only.
- `--surface-*` tokens are the only surface API. Every surface is readable
  without `backdrop-filter`: the translucent fill only applies inside an
  `@supports (backdrop-filter…)` block, the opaque base otherwise.
- No stray white hairlines: avoid one-off `border-t border-theme-border/30` on
  sections. Section separation is done with spacing and background, not borders.
- Touch targets ≥ 44px. No horizontal overflow at 320px.

## Palette rules (v2.102.0)

- **Three background levels, no fourth.** Background → `--bg-primary`,
  surface → `--surface-solid`, raised → `--surface-solid-alt`. There is no
  second background value: `--bg-secondary` is the background itself in every
  preset (v2.128.13: one uniform field, no alternating section bands). Do not
  add `#05080f`-style one-off section backgrounds.
- **Four status meanings, nothing else.** `success`, `warning`, `danger`,
  `info` — in Tailwind as `status-success` / `status-warning` / `status-danger`
  / `status-info` (opacity modifiers work). Live, approved, signed, paid and
  active are all `success`; scheduled, registered, new and digital notices are
  `info`; anything the user must fix is `danger`. **Never** encode a state with
  `emerald`/`amber`/`rose`/`sky`/`indigo`/`purple` directly, and never use
  purple for a status: it is not in the brand. A scheduled hearing used to be
  purple; it is `info` now.
- The four tokens come from the theme preset (`colors.success|warning|danger|
  info` in `src/theme/presets.ts`) through `--status-*-rgb` in
  `src/theme/cssVars.ts`. Change the preset, not the components.
- **Gold.** `--accent-gold` is for fills, borders and icons. Small gold text
  (11–13px) uses `--accent-gold-text` (`text-theme-goldText`): the plain accent
  is 4.9:1 on the light field, which is too tight for a label. Ink on a solid
  gold fill is `--text-on-gold` (`text-theme-onGold`), never `--bg-primary`:
  the light scheme's field is light, so "background" ink on gold measures
  4.36:1. White measures 4.68:1 there; the dark scheme flips to the field.
- **Digital cyan** is a brand accent (`--accent-digital` / `text-theme-digital`),
  not a status. Its light value is `#0369a1` so `text-theme-bg` on a digital
  fill clears AA; the old `#0284c7` with white measured 4.1:1.
- **Region identity is not status.** The four court clusters carry a data-level
  `colorHex` (`src/data/sudTjData.ts`) used for dots and branch strokes, plus a
  lifted twin for the dark map canvas (`src/components/judicial-map/regionAccent.ts`).
  Purple is not one of them: the capital is institutional blue, because every
  reference court/government site we checked uses blue for the state and none
  uses purple. Gold stays the Supreme Court's accent, so the capital cannot
  outrank it.
- **One source of colour.** No hex literals in components and no Tailwind
  arbitrary colour values (`text-[#...]`, `bg-purple-500/15`). Read a token.
  Theme roles are re-exported with `color-mix(... calc(<alpha-value> * 100%),
  transparent)`, so `bg-theme-gold/15` and `border-theme-border/30` scale the
  role's own alpha instead of vanishing. Never go back to plain `var()` colours
  in `tailwind.config.js`: Tailwind 3.4 silently drops every opacity modifier
  on those.
  Review enforces it mechanically: `node scripts/check-colors.mjs` compares the
  arbitrary / palette / hex counts with `.color-baseline.json` and fails if the
  debt grows. Convert a component, run `--update`, and the ceiling ratchets
  down. Never raise a baseline number to make a check pass.
- **Previews never invent colour.** An editor preview that must show the other
  scheme projects the preset onto its own element
  (`previewThemeVars(scheme)` in `src/theme/previewVars.ts`) through the same
  `buildCssVariables` bridge the live app uses. The custom properties inherit
  inside that subtree only, so the simulated card cannot drift from the live
  card, and no literal hex is needed to force a dark or light frame.

## Never do

- Never commit `data/`, `.env`, secrets, or `node_modules`.
- Never force-push `release-2.0` (only `main` mirror may be forced).
- Never leave a failing build tagged as a release.
