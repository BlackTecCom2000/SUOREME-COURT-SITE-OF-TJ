# Changelog

All releases of the SUD.TJ Supreme Court platform, newest first.

This file was regenerated on 2026-09-29 from the git tags and commit
subjects. The original had been corrupted into a mojibake fractal by a
PowerShell 5.1 encoding bug in `scripts/release.ps1`: it read this
UTF-8 file with `Get-Content`, which assumes the system ANSI codepage
for a file without a BOM, then wrote the mangled text back as UTF-8.
The damage compounded once per release and the file reached 1.3 GB, over
GitHub's 100 MB push limit. The scripts now read UTF-8 explicitly.














## v2.130.4 - Switch AI chat model to qwen2.5:14b-instruct
- Released: 2026-12-21 20:56
- Previous: v2.130.3
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.130.3 - Fix title-pod glass rim square
- Released: 2026-12-21 20:32
- Previous: v2.130.2
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.130.2 - Glassmorphism, ambient light field, search polish
- Released: 2026-12-21 20:13
- Previous: v2.130.1
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.130.1 - Smooth scrolling fix
- Released: 2026-12-21 01:44
- Previous: v2.130.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.130.0 - Library redesign, duty calculator, Times sitewide
- Released: 2026-12-21 01:08
- Previous: v2.129.13
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.13 - Court heading order fix
- Released: 2026-12-19 03:05
- Previous: v2.129.12
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.12 - AI launcher label-in-name fix
- Released: 2026-12-19 03:02
- Previous: v2.129.11
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.11 - llms.txt for AI agents
- Released: 2026-12-19 03:00
- Previous: v2.129.10
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.10 - News redirect, og:url, status tokens
- Released: 2026-12-19 02:58
- Previous: v2.129.9
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.9 - Localized case search clear
- Released: 2026-12-19 02:53
- Previous: v2.129.8
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.8 - Sitemap covers all court sites
- Released: 2026-12-19 02:47
- Previous: v2.129.7
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.7 - Localize remaining public loading states
- Released: 2026-12-19 02:41
- Previous: v2.129.6
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.6 - Localized loading and empty states
- Released: 2026-12-19 02:39
- Previous: v2.129.5
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.5 - A11y name for case search
- Released: 2026-12-19 02:32
- Previous: v2.129.4
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.4 - Fix language hydration mismatch
- Released: 2026-12-19 02:28
- Previous: v2.129.3
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.3 - Fix palette debt regression (color gate green)
- Released: 2026-12-19 02:24
- Previous: v2.129.2
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.2 - Restore golden warmth
- Released: 2026-12-19 02:12
- Previous: v2.129.1
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.1 - Revert neumorphism, restore previous design
- Released: 2026-12-19 02:08
- Previous: v2.129.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.129.0 - Neumorphic design system everywhere
- Released: 2026-12-19 02:03
- Previous: v2.128.13
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.13 - Uniform background, slider animation and 3D figures back
- Released: 2026-12-19 02:00
- Previous: v2.128.12
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.12 - Contacts section inside a card
- Released: 2026-12-19 01:57
- Previous: v2.128.11
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.11 - Design distinction tiers and section bands
- Released: 2026-12-19 01:54
- Previous: v2.128.10
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.10 - Native scroll only, no per-frame JS work
- Released: 2026-12-19 01:46
- Previous: v2.128.9
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.9 - Solid black and white backgrounds
- Released: 2026-12-19 01:32
- Previous: v2.128.8
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.8 - Restore intro splash
- Released: 2026-12-19 01:29
- Previous: v2.128.7
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.7 - Remove all effects for smooth frames
- Released: 2026-12-19 01:26
- Previous: v2.128.6
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.6 - Remove judicial map connector band
- Released: 2026-12-19 01:22
- Previous: v2.128.5
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.5 - Back button on admin login
- Released: 2026-12-19 01:14
- Previous: v2.128.4
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.4 - Frosted glass surfaces everywhere
- Released: 2026-12-19 00:26
- Previous: v2.128.3
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.3 - AI bot answers in selected language
- Released: 2026-12-18 23:41
- Previous: v2.128.2
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.2 - AI bot limited to RU EN TJ languages
- Released: 2026-12-18 23:37
- Previous: v2.128.1
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.1 - AI chat repetition-loop guard
- Released: 2026-12-18 23:11
- Previous: v2.128.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.128.0 - Click-only nav, per-court sites and isolated data
- Released: 2026-12-18 22:47
- Previous: v2.127.47
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.47 - Fix navigation covering page content on mobile
- Released: 2026-12-18 21:50
- Previous: v2.127.46
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.46 - Light-mode heroes copy panel, removed all library book animations
- Released: 2026-12-17 19:38
- Previous: v2.127.45
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.45 - Stable sequential sandfall delays in AI chat
- Released: 2026-12-17 18:42
- Previous: v2.127.44
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.44 - Compact slider text, sequential sandfall, gavel send button
- Released: 2026-12-17 18:38
- Previous: v2.127.43
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.43 - Sand streaming text and gavel composer effects in AI chat
- Released: 2026-12-17 18:32
- Previous: v2.127.42
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.42 - Index site knowledge base for AI chat
- Released: 2026-12-17 18:12
- Previous: v2.127.41
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.41 - AI chat helps on any topic and redirects appropriately
- Released: 2026-12-17 17:06
- Previous: v2.127.40
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.40 - Route AI chat to local PC model via tunnel proxy
- Released: 2026-12-17 05:15
- Previous: v2.127.39
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.39 - Inline appeal form, full reception schedule with booking
- Released: 2026-12-17 05:01
- Previous: v2.127.38
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.38 - Fit brand text beside top-row nav rail
- Released: 2026-12-17 04:53
- Previous: v2.127.37
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.37 - Nav rail single row from xl screens
- Released: 2026-12-17 04:52
- Previous: v2.127.36
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.36 - Contacts address in header, reception modal, top-row nav rail
- Released: 2026-12-17 04:50
- Previous: v2.127.35
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.35 - Restore previous video intro
- Released: 2026-12-17 04:43
- Previous: v2.127.34
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.34 - Looping gavel scales Themis intro emblem
- Released: 2026-12-17 04:40
- Previous: v2.127.33
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.33 - Mobile news slider fit and swipe, compact useful contacts header
- Released: 2026-12-17 04:28
- Previous: v2.127.32
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.32 - Portrait column span-3 at desktop widths
- Released: 2026-12-17 04:24
- Previous: v2.127.31
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.31 - Cap portrait card width in stacked layout
- Released: 2026-12-17 04:23
- Previous: v2.127.30
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.30 - Smaller presidential portrait column in contacts header
- Released: 2026-12-17 04:21
- Previous: v2.127.29
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.29 - Intro portrait fit with blurred backdrop fill
- Released: 2026-12-17 04:18
- Previous: v2.127.28
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.28 - Center title pod beside full presidential portrait
- Released: 2026-12-17 04:16
- Previous: v2.127.27
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.27 - Show presidential portrait whole without cropping
- Released: 2026-12-17 04:14
- Previous: v2.127.26
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.26 - Seamless full-bleed intro dissolving into site
- Released: 2026-12-17 04:10
- Previous: v2.127.25
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.25 - Cinematic intro splash presentation polish
- Released: 2026-12-17 04:05
- Previous: v2.127.24
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.24 - Collegiums extra menu styled like other preview panels
- Released: 2026-12-17 03:59
- Previous: v2.127.23
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.23 - Open collegiums extra menu on hover
- Released: 2026-12-17 03:53
- Previous: v2.127.22
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.22 - Align collegiums chevron inset with other rows
- Released: 2026-12-17 03:50
- Previous: v2.127.21
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.21 - Collegiums chevron identical to other nav rows
- Released: 2026-12-17 03:48
- Previous: v2.127.20
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.20 - Extra collegiums button styled like other nav rows
- Released: 2026-12-17 03:37
- Previous: v2.127.19
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.19 - Sync opened collegium on deep-link query change
- Released: 2026-12-17 03:30
- Previous: v2.127.18
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.18 - Extra menu button on collegiums nav row
- Released: 2026-12-17 03:29
- Previous: v2.127.17
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.17 - Bigger collegium person cards with expandable biography
- Released: 2026-12-17 03:25
- Previous: v2.127.16
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.16 - Collegium overview by name, click to enter people list
- Released: 2026-12-17 03:21
- Previous: v2.127.15
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.15 - List collegium members inside each collegium card
- Released: 2026-12-17 03:17
- Previous: v2.127.14
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.14 - Collegium cards without picture, people list inside
- Released: 2026-12-17 03:15
- Previous: v2.127.13
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.13 - Leadership-style chair cards inside collegiums
- Released: 2026-12-17 03:08
- Previous: v2.127.12
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.12 - Do not lock scroll on court-info pages (JudicialModal page mode)
- Released: 2026-12-17 03:04
- Previous: v2.127.11
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.11 - Counted body scroll lock fixes stuck unscrollable pages
- Released: 2026-12-17 03:01
- Previous: v2.127.10
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.10 - Background for collegiums heading in mission section
- Released: 2026-12-17 02:46
- Previous: v2.127.9
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.9 - Remove contacts CTA button and raise first section
- Released: 2026-12-17 02:26
- Previous: v2.127.8
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.8 - Hide link previews when pointer leaves them
- Released: 2026-12-17 02:07
- Previous: v2.127.7
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.7 - Pin hover-opened nav menu on first tab click
- Released: 2026-12-17 02:04
- Previous: v2.127.6
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.6 - Separate courts sub-panel and sticky hover menu
- Released: 2026-12-17 02:02
- Previous: v2.127.5
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.5 - Court preview expands regions to courts list
- Released: 2026-12-17 01:26
- Previous: v2.127.4
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.4 - Fix nav preview closing on inner scroll
- Released: 2026-12-17 00:47
- Previous: v2.127.3
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.3 - Fix library title word break, remove act preview strip
- Released: 2026-12-17 00:31
- Previous: v2.127.2
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.2 - Left-aligned case card, compact digital justice, merged translucent header
- Released: 2026-12-17 00:21
- Previous: v2.127.1
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.1 - Remove footer and hero clutter, compact regions card
- Released: 2026-12-17 00:09
- Previous: v2.127.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.127.0 - Centered text, surface nav, no parallax, merged case workspace
- Released: 2026-12-16 23:58
- Previous: v2.126.2
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.126.2 - Transparent public header shell
- Released: 2026-12-16 23:27
- Previous: v2.126.1
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.126.1 - Tablet fit for outline navigation
- Released: 2026-12-16 23:21
- Previous: v2.126.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.126.0 - Outline-only main navigation buttons
- Released: 2026-12-16 23:17
- Previous: v2.125.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.125.0 - Independent main navigation buttons
- Released: 2026-12-16 22:00
- Previous: v2.124.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.124.0 - Navigation panel refinement
- Released: 2026-12-16 18:04
- Previous: v2.123.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.123.0 - Nav preview flyouts and vacancy pages
- Released: 2026-12-16 17:43
- Previous: v2.122.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.122.0 - Compact developer button and larger footer map
- Released: 2026-12-16 17:19
- Previous: v2.121.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.121.0 - Portal layout fixes and admin-managed document examples
- Released: 2026-12-16 17:00
- Previous: v2.120.3
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.120.3 - Court section content and leadership bios
- Released: 2026-12-16 16:24
- Previous: v2.120.2
- Leadership: `/api/leadership` rows with empty `bio_*` columns no longer wipe
  the curated biographies and initials — `LeadershipPage` merges every API row
  with the matching default profile field by field. The API seed now stores
  biographies for all four leaders and backfills blank `bio_*` columns in
  existing databases without touching CMS edits.
- Journal: seeded issues without a body now receive a three-language issue
  annotation in the database (blank-only backfill); the journal detail page and
  modal cards show the same annotation as a fallback until real content is
  entered, so issues never render as an empty heading.
- Plenum tab: directive list localised for RU/TJ/EN and added a composition and
  chairing note derived from the existing court data.
- Collegiums tab: each of the five collegiums shows its chairman from the
  existing citizen reception table.
- Presidium tab: added powers and working procedure blocks, localised member
  names and roles, and consistent initials.
- Statistics tab: added the appeals counter returned by `/api/stats`.
- QA: `tsc 0`, `build:client`, `check-colors` 85/366/460, smoke 200 on `/`
  `/admin` `/api/health` `/api/design-settings` `/api/news` `/api/search`
  `/api/site-sections` `/api/marquee-config` `/api/useful-sites`
  `/sitemap.xml` `/robots.txt`.
## v2.120.2 - Court menu follow-up links
- Released: 2026-12-16 16:02
- Previous: v2.120.1
- Added logical follow-up links to the Court menu so all three groups align:
  journal and judicial statistics under History and learning; court map and
  electronic reception under Network and reception; website accessibility under
  Services / Access. All groups now end on the same row.
- QA: `tsc 0`, `build:client`, `check-colors` 85/366/460, smoke 200 on `/`
  `/admin` `/api/health` `/api/design-settings` `/api/news` `/api/search`
  `/api/site-sections` `/api/marquee-config` `/api/useful-sites`
  `/sitemap.xml` `/robots.txt`.
## v2.120.1 - Balanced portal menu columns
- Released: 2026-12-16 15:19
- Previous: v2.120.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.120.0 - Live docked AI chat assistant
- Released: 2026-12-16 15:12
- Previous: v2.119.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.119.0 - Refined navigation rail and expanded utility controls
- Released: 2026-12-16 14:48
- Previous: v2.118.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.118.0 - Refined single-line navigation masthead
- Released: 2026-12-16 14:17
- Previous: v2.117.1
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.117.1 - Single-line navigation header identity
- Released: 2026-12-16 14:08
- Previous: v2.117.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.117.0 - Floating public navigation panel
- Released: 2026-12-16 11:32
- Previous: v2.116.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.116.0 - Full-width navigation bar with category tabs
- Released: 2026-12-16 04:14
- Previous: v2.115.1
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.115.1 - Immediate Durable Object code updates on deploy
- Released: 2026-12-15 08:44
- Previous: v2.115.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.115.0 - Court cooperation offers
- Released: 2026-12-15 08:36
- Previous: v2.114.1
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.114.1 - Filing wizard validation and layout fixes
- Released: 2026-12-15 03:44
- Previous: v2.114.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.114.0 - Appeal hub, categorised navigation and 3D news carousel
- Released: 2026-12-15 03:32
- Previous: v2.113.1
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.113.1 - Admin heroes list shows the homepage archive portraits
- Released: 2026-12-15 02:58
- Previous: v2.113.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.113.0 - Cloud API on Cloudflare with the CMS database in a Durable Object
- Released: 2026-12-15 02:51
- Previous: v2.112.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.112.0 - Real news in the 3D carousel, token-driven cards
- Released: 2026-12-15
- Previous: v2.111.1
- **The 3D carousel showed placeholder stories and stand-in art.** The public
  API now builds news slides through one shared module
  (`src/lib/slider3dNews.ts`): first `gallery` photo instead of the null
  `cover_image`, `dd.mm.yyyy` dates independent of locale, a category derived
  from keywords/title in TJ/RU/EN, and an HTML-free summary. Hybrid mode
  deduplicates curated slides against automatic news by link, `featured`
  checks whether the column exists before querying it (older databases no
  longer crash), a regional filter falls back to national news instead of
  returning an empty stage, and an empty active list no longer resurrects
  slides the editor switched off.
- **Six real publications fill the carousel**: 5012, 5010, 5007, 4992, 4987
  and 4983 (13.10–11.11.2026) with photos from their galleries. The portrait
  5012 photo is cropped to a 1280x720 frame in `data/uploads/slider/` by the
  idempotent `scripts/seed-slider3d.mts`; the config stays hybrid (max 6).
  Runtime data is not committed.
- **Admin import and presets.** "Импорт из новостей" uses the same mapper and
  shows each news item's photo, category and date; the four style presets and
  card materials use theme tokens, the per-slider colour pickers were removed,
  and the dead `featured` source mode is gone from the UI.
- **Slider component on the design system.** No hex or arbitrary colours and no
  `backdrop-filter`: the card is a photo frame with token fills and a CSS scrim
  (`slide-3d-*` in `src/index.css`), fixing the light-theme rule that turned
  on-photo text dark. Controls and pagination dots are 44x44, keyboard
  navigation no longer fires twice from nested buttons, `infiniteLoop`,
  image `onError` fallback, reduced-motion handling and localized ARIA labels
  are implemented, and a loading skeleton replaces the flash of old demo
  slides. Vite dev now proxies `/uploads` to the API like production.
- Verified: `tsc --noEmit` 0 errors, client build succeeded, 11/11 smoke
  endpoints HTTP 200, all four API source modes return 200, Lighthouse
  accessibility 99 on `/courts/dushanbe` (the only remaining heading-order
  node is a pre-existing `h4` outside the slider), no horizontal overflow at
  1920x1080 or 390x844. Palette debt ratcheted to 85 arbitrary / 396 palette /
  460 hex.

## v2.111.1 - Remove the dead GitHub Pages pipeline
- Released: 2026-12-15
- Previous: v2.111.0
- **The repository carried two deployment pipelines and only one of them ever
  ran.** `.github/workflows/deploy.yml` published `dist/client` to GitHub Pages
  on every push to `main`, but all of the last 20 runs finished `failure`: the
  `build` job stopped before its first step and produced no logs, so the
  github.io copy stayed frozen at its 2026-08-22 build. Production is the
  Cloudflare Pages project `sud-tj` (`https://sud-tj.pages.dev`), which
  deployed v2.111.0 successfully on 2026-12-14 19:44 UTC from commit `7e3a4b3`.
- The redundant workflow (and its empty directory) is deleted. README
  "Deployment Notes" now names the Pages project, its production branch, and
  the `functions/api` + `functions/uploads` proxy contract, so a second Pages
  pipeline is not introduced again by accident.
- Verified: production answers 200 on `/`, and the API bridge returns 76
  courts, 15 shelf books and 28 publications; the local API returns the same
  76 and 15.

## v2.111.0 - Fill the court registry and the e-library, expose all publication types
- Released: 2026-12-15
- Previous: v2.110.2
- **Court registry.** The `courts` table was empty while the public map rendered
  its 76 courts from `src/data/sudTjData.ts`, so `/admin/courts` and
  `/api/stats` reported zero. The server now seeds the table from the same
  reference network on an empty database (76 courts: 4 regional, 17 city,
  51 district, 4 military; 10 GBAO / 27 Khatlon / 20 Sughd / 19 Dushanbe+RPP)
  and never touches existing rows. `scripts/seedCourts.ts` is idempotent now.
  The public map reads `address_ru/tj/en` and protocol-safe website URLs, so
  database rows render like the static fallback. The admin no longer invents a
  phone number or an `${id}.sud.tj` domain for courts without contacts.
- **E-library.** `shelf_books` was empty and the site silently fell back to
  `SHARED_LEGISLATION`. The server now seeds the same 15 official documents
  (titles in TJ/RU/EN, source URL, kind, cover theme) when the shelf is empty,
  so the admin and the site read one dataset. `detectKind` no longer labels a
  "Конституционный закон" as the Constitution.
- **Publications.** `/admin/news` requested `type=news` only, so the 10
  announcements, 3 vacancies and 2 journal issues visible on the site had no
  admin list. The page now has a type filter (all / news / announcement /
  vacancy / journal), shows the type of each row, and searches across them.
- Verified locally: `/admin/news` 43 rows by default and 28 / 10 / 3 / 2 per
  type; `/admin/courts` 76 rows; `/admin/books` 15 rows; `/library` renders
  18 documents (15 books + 3 acts); `/api/courts` returns 76 rows and the
  homepage renders them; 0 px horizontal overflow at 1440 and 390; the type
  select is 44 px tall.

## v2.110.2 - Make the admin media library resolve imported files
- Released: 2026-12-14
- Previous: v2.110.1
- **The main site and the admin panel read different paths for the same
  media.** Imported photographs live in `data/uploads/2026-11/`, but the
  `media` table stored only the basename, and both the admin Media Library and
  the public cover fields build `/uploads/<filename>`. Result: all 97 previews
  in `/admin/media` were broken, and a copied link 404'd, while the news
  gallery (which stores the full `/uploads/2026-11/...` path in the item's
  `gallery` JSON) rendered fine on the site.
- On boot the server now normalizes `media.filename` to the path relative to
  `uploads/` when the file actually lives in a subfolder (idempotent: rows with
  a folder or a root-level file are untouched; 97 rows on the current data).
  `/api/admin/media` also returns an explicit `url` for every row, which the
  Media Library already prefers. `scripts/importSourceImages.mjs` now stores
  the month-qualified name for future imports.
- Verified: 97/97 admin media URLs and 97/97 news gallery URLs return 200 both
  locally and through `https://sud-tj.pages.dev`; the admin grid renders 0
  broken images.

## v2.110.1 - Fix the hardened proxy upstream path
- Released: 2026-12-14
- Previous: v2.110.0
- The new `/api/*` Pages Function validated `path` without the `/api` prefix
  and then built the upstream URL from it, so `/api/health` reached the worker
  as `/health` and every real API call got the wrong route. The upstream URL
  now uses the original `url.pathname`: `/api/health` → 200 JSON,
  `/api/news` → 200 with its own `Cache-Control`, `/api/admin/auth/me`
  without a cookie → 401 JSON, unknown segment → 404 JSON.
- No other change; the allowlists, cookie scoping, deadline and edge cache
  from v2.110.0 stay as shipped.

## v2.110.0 - Hardened Pages proxy, self-hosted favicons, tighter CSP
- Released: 2026-12-14
- Previous: v2.109.0
- Security headers (audit 16 P1): `public/_headers` already served the same
  baseline as Express (CSP, HSTS, nosniff, X-Frame-Options, Referrer-Policy,
  Permissions-Policy); confirmed live on `https://sud-tj.pages.dev` before and
  after this release, so the static shell needed no new header, only the CSP
  tightening below.
- `/api/*` proxy (P1): no longer a transparent relay. Method allowlist
  (GET/HEAD/POST/PUT/PATCH/DELETE), path allowlist of the 30 top-level API
  segments that exist in `server/index.ts`, traversal/encoded-slash rejection
  and a 512-char path cap. The `cms_token` cookie is forwarded only to
  `/api/admin/*`, `/api/editor/*` and `/api/ai/index-knowledge`; `Authorization`
  and hop-by-hop headers never cross the origin boundary. Upstream calls have
  a 15 s deadline and answer JSON 502/504 instead of an HTML error page.
  Public GETs use the edge cache for the origin's own `Cache-Control`
  (`public, max-age` capped at 60 s), skipped for session paths, `Set-Cookie`,
  `Vary: *` and 206 responses.
- `/uploads/*` proxy (P1): GET/HEAD only, known media extensions only
  (png/jpg/jpeg/webp/gif/pdf/mp4/webm/mp3), no cookies or Authorization,
  15 s deadline, `Cache-Control: public, max-age=86400` and nosniff.
- Favicons (P2): the six real site icons are bundled in `public/site-icons`
  and `src/utils/siteIcon.ts` maps the known hosts to them; the footer and the
  admin useful-sites list fall back to the monogram instead of calling
  `google.com/s2` (parlament.tj only served the service's generic globe, so it
  keeps the monogram). `img-src` drops `https://www.google.com` and
  `https://*.gstatic.com` in both `public/_headers` and the Express CSP. The
  Google Fonts hosts stay: the standalone `leon-vasari-archive.html` still
  loads them.
- Dependencies (P3): React 18.3.1 / Vite 5.4.21 stay on this release; the
  upgrade to React 19 / Vite 6-7 is planned as its own release. `npm audit`
  was not available in this environment.

## v2.109.0 - One 12-column grid, a 4px baseline and two line heights
- Released: 2026-12-14
- Previous: v2.108.0
- Content frame: `.site-container` is fluid below 1280px, 1280 at 1280 and
  1440 from 1440 up. The old 1680px ceiling is gone; the background stays
  full-bleed around the frame.
- Gutter: 16px on phones and 24px from 768px up, declared once as
  `--grid-gutter`. The 16/32/48 `px-4 sm:px-8 md:px-12` triplet is gone from
  34 files, including the header, footer and court site.
- 12-column grid: `.grid-12` (12 columns at 1024, one below, gutter gap).
  Two-part sections read 6/6 or 8/4; 7/5 and 5/7 are gone. The 3/6/3
  composition in Digital Justice stays.
- Card ladder: `.cards-2/3/4` — one column on phones, two at 768, three at
  1200, four at 1440. Section-specific counts (`xl:grid-cols-5`, 2/4 mixes)
  are removed, so every card row steps the same way.
- 4px baseline: 78 half-step utilities (2/6/10/14px) rounded up to
  4/8/12/16 in sections and public pages. Only 2px optical icon nudges
  (`mt-0.5`) remain below the baseline.
- Line heights: exactly 1.5 (compact UI) and 1.55 (running text), plus fixed
  heading 1.2 and display 1.12. Tailwind's 1.25/1.375/1.625/1.7 are replaced,
  and the theme line-height control no longer pulls display leading to 1.07.
- Three sections that used `max-w-7xl` now share `.site-container`, so the
  frame is identical across the home page.

## v2.108.0 - Blind toolbar, header fit and footer map
- Released: 2026-12-14 23:40
- Previous: v2.107.0
- Blind mode bar: the 339×62 strip that sat over the bottom of every phone
  screen is now a 44×44 launcher above `env(safe-area-inset-bottom)`. It
  opens Read/Stop/Keys/Exit on request (`aria-expanded`/`aria-controls`),
  closes on Escape, and is collapsed again when blind mode is turned off.
  No auto-hide: a timer would close it while a screen reader user is
  reading. At 390px the panel is 350px wide and overflows nothing.
- Public header 1024–1280: the court-name column is 230px from md, so
  "[ РЕСПУБЛИКА ТАДЖИКИСТАН ]" stays on one line, and the Search and
  Explore labels appear from xl instead of md. Both icon-only states carry
  an `aria-label`. The header is one 82px row at 1024/1180/1280 in ru, tj
  and en (was 92–134 with the action cluster on a second row).
- Court header: "Панель суда" moved from the fixed action row into the
  Explore popover, with `aria-expanded`/`aria-controls` on the trigger.
  The action cluster is 188px at 1024 (was 669) and the court name finally
  gets the space. Header stays 78px, one row, no Admin link in the bar.
- President card: stays 4/12 until 1440 and only becomes 3/12 at
  `min-[1440px]`. At 1280 the card is 373px and the portrait renders
  371×315 instead of being cropped by the short landscape window.
- Footer map: on phones the judicial map is an accordion with a 44px
  toggle. Footer drops from 1232px (open) to 1063px (closed), so the
  contact links and the ticker are reachable without scrolling past the
  map card. From md the body is always visible.
- Accessibility: law-shelf books take their name from the visible cover
  text plus a visually hidden action, fixing `label-content-name-mismatch`
  on both court pages; the invented `aria-label="appeals"`/`"esud"` on the
  court CTAs are gone. Axe WCAG 2.1 AA: 0 violations on `/`, `/library`,
  `/heroes`, `/about`, `/courts/dushanbe` at 320 and 1440.
- Encoding: `CourtSiteNavbar.tsx` had 559 U+FFFD characters in Tajik and
  Russian menu strings (mangled before this change). All restore to real
  Cyrillic; a scan of `src` now reports zero replacement characters.
- QA: `tsc 0`, `check:colors` 98/398/483 debt unchanged, client and server
  builds green, smoke 200 on all 11 routes, Playwright 320/390/1024/1180/
  1280/1440: no horizontal overflow, body 17px, no text under 12px.

## v2.107.0 - Type scale, rhythm and radii
- Released: 2026-12-14 22:01
- Previous: v2.106.0
- Text scale: `--text-2xs` is 12px, `--text-xs` 13, `--text-sm` 14,
  `--text-base`/`--text-md` 16, `--text-body` 17. Every `text-[9px]`,
  `text-[10px]`, `text-[11px]` and `text-[12px]` in TSX reads `text-2xs`;
  13px reads `text-xs`, 15px reads `text-base`. No visible label is below
  12px, and body copy is 17px.
- Leading: `--leading-display` and `.public-section-title` are 1.12 (was
  1.08). Hero slides drop 1.05/1.06 for 1.12, so three-line Cyrillic titles
  keep ascenders and descenders apart. The 3xl step reads the display
  leading too.
- Rhythm: `--space-section-1/2/3` are 48/64/96 and `--section-pad-y` is 64.
  New `.page-rhythm` and `.section-rhythm` give 96px from 768px and 64px
  below. Public pages drop local `py-8/10/16` and `mb-12/16`.
- Radii: `RADIUS` and every `--surface-radius-*` read 12/16/24;
  `borderRadius` maps sm/md 12, lg/xl 16, 2xl/3xl 24. Library CSS radii
  between 3 and 10px become 12, and every sub-12px size in
  `LibraryPage.css` is lifted.
- Map legends: the footer map's 6.5px SVG labels are gone (the region list
  beside it is the legend); the mobile judicial tree's labels are 14 viewBox
  units, about 12px at 360px.
- Fallback book covers: the 11px inline title is 12px and reads `--ink-50`
  instead of a raw `#fff`.
- Ratchet: arbitrary 98, palette 398, hex 483 (unchanged).
- QA: `tsc 0`; client and server builds; smoke 11/11 on `/`, `/admin`,
  `/api/health`, `/api/design-settings`, `/api/news`, `/api/search`,
  `/api/site-sections`, `/api/marquee-config`, `/api/useful-sites`,
  `/sitemap.xml`, `/robots.txt`; axe 0 and overflow 0 at 320/1440 on `/`,
  `/library`, `/heroes`, `/about`, `/admin`; body 17px, title leading 1.12,
  section padding 64/96, visible text >=12px; version 2.107.0 served.

## v2.106.0 - Accent ink and halos
- Released: 2026-12-14 18:27
- Previous: v2.105.0
- Gold fills: `--text-on-gold` (`text-theme-onGold`) is now the ink for solid
  gold buttons, chips and badges — white in the light scheme (4.68:1 on
  `#9a6b12`) and the near-black field in the dark scheme. `text-theme-bg`
  looked semantic but is light in the light theme, so the login CTA measured
  4.36:1. Admin primary, the shared public Button's gold variant, hero badges,
  search chips and the login CTA read the new token.
- Small gold link: the login's "Забыли пароль?" used `text-theme-gold/80`
  (3.25:1 at 12px); it reads `text-theme-goldText` (5.4:1).
- Digital fills: the light `--accent-digital` is `#0369a1` (was `#0284c7`), so
  the field ink used on digital fills reaches 5.5:1 instead of 4.1:1 with
  white; `text-theme-digital` labels on the light field gain the same step.
  The dark scheme keeps its bright `#38bdf8` and the field ink (9.3:1).
- Halo: the public text shadow is reset on solid-fill ink. The white halo under
  white type on gold measured 4.13:1 and read as a glow; the ink now measures
  its true 4.68:1. The reset follows `text-theme-onGold` and `text-theme-bg`
  everywhere, so cards and admin surfaces behave like the field.
- Shared Button: primary and gold variants read theme roles instead of
  `bg-[var(--...)]`, `text-white`, `bg-sky-500` and two rgba hover shadows.
  Palette ceiling 400 -> 398.
- Ratchet: arbitrary 98, palette 398, hex 483.
- QA: `tsc 0`, client and server builds, `check:colors` OK (98 / 398 / 483),
  smoke 200 on 11 routes, axe 0 on `/admin` light, `/heroes` light, `/search`
  light and dark at 1366, `/` dark and light; overflow 0; halo measured
  `none`; version 2.106.0 served.

## v2.105.0 - Admin layers on tokens
- Released: 2026-12-14 18:52
- Previous: v2.104.0
- Scoped previews. Three admin surfaces forced the simulated scheme with raw
  hex (`#04070f`, `#030712`, `#05080f`, `#f5f7fb`, `#070e20`, `#091124`,
  `#040813`) plus a slate ramp, so a light preview inside a dark admin, or the
  reverse, rendered text in the wrong scheme. They now project the preset onto
  the preview element (`previewThemeVars(scheme)` in
  `src/theme/previewVars.ts`) through the same `buildCssVariables` bridge the
  live app uses. Custom properties inherit only inside that subtree, so the
  frame, its borders and its inner rows read the simulated theme and no new
  colour enters the codebase. `--accent-gold-text` is derived there as the same
  80%-toward-black step the token sheet uses for the light scheme.
- Admin denied screen: the full-screen `#04070f` layer and the amber gradient
  CTA are gone. The screen reads `--bg-primary`, a `.surface-panel`, the gold
  text token and `.btn-primary`; the CTA is 44px. The structure editor's
  publish toast had the same problem in emerald; it reads `status-success`.
- Editor chrome: the structure editor's preview, the slider manager's frame and
  the judicial-tree preview lost 11 arbitrary colours, the emerald/rose/sky/cyan
  palette encodings and 62 raw palette classes. Previews are unchanged in the
  scheme they simulate; the mismatched scheme is now readable instead of
  dark-on-dark.
- Slider kicker: the 12px "ХАБАРҲОИ АСОСӢ" label used the plain accent
  (4.36:1 on the light field); it reads `text-theme-goldText` (5.4:1).
- Ratchet: arbitrary 109 -> 98, palette 462 -> 400, hex 494 -> 483.
- QA: `tsc 0`, client and server builds, `check:colors` OK (98 / 400 / 483),
  smoke 200 on 11 routes, axe 0 on `/` at 1366 in both themes, `/` at 320,
  `/admin` login dark, and both structure-editor previews; overflow 0 at
  320/1366; version 2.105.0 served.
- Known, unchanged: the deferred `Judicial3DNewsSlider` still carries 13 hex,
  and its preview shows 3 target-size (8x6 dots) and 2 contrast findings; the
  editor's own icon buttons lack accessible names (`button-name:40`). Both are
  the next slice.
- Changelog correction: the v2.103.0 hover note now states both measurements —
  the published config (10% on 8%) and the preset fallback (15% on 13%) — since
  the increment is relative to the configured transparency. The tag was not
  moved.

## v2.104.0 - Theme alpha modifiers
- Released: 2026-12-14 17:58
- Previous: v2.103.0
- Root cause: theme roles were exported to Tailwind as plain `var(--x)`.
  Tailwind 3.4 cannot attach an alpha channel to a bare `var()`, so it dropped
  every modified rule at build time. 66 unique classes / 646 occurrences —
  `bg-theme-gold/15`, `border-theme-gold/40`, `bg-theme-bg/80`,
  `border-theme-border/30` and the rest — generated no CSS at all and fell back
  to transparent or currentColor. Borders and selected states were the visible
  symptom: a gold border class with no rule still drew a border, in the text
  colour.
- Fix: `tailwind.config.js` re-exports each role through
  `color-mix(in srgb, var(--role) calc(<alpha-value> * 100%), transparent)`.
  Mixing against transparent scales the role's own alpha instead of replacing
  it, which matters because cards are authored at 88% and borders at 12%: a
  plain rgb triplet would have made every border fully opaque. The bare class
  and the modified one both stay meaningful, and there is still one source.
- Verified in the built stylesheet: `bg-theme-gold/15{background-color:
  color-mix(in srgb,var(--accent-gold) 15%,transparent)}`,
  `border-theme-border/30`, `bg-theme-bg/80`, `hover:border-theme-digital`
  all emitted. Public pages measured visually unchanged where the class had
  been next to a `.surface` (the material already carried the fill), and
  selected/hover states now actually tint.
- Login: the show-password control was a 16x16 icon and failed axe
  `target-size` on `/admin`. It is a 44x44 hit area inside the field's existing
  44px right padding (same icon position, no layout shift).
- QA: `tsc 0`, client and server builds, `check:colors` OK (109 / 462 / 494),
  smoke 200 on 11 routes, axe 0 on `/` 1366 and 390 in both themes, `/faq`
  light, `/admin` login dark; overflow 0 at 320, 390, 1366.

## v2.103.0 - Region identity and quieter hover
- Released: 2026-12-14 12:46
- Previous: v2.102.0
- Capital region: `Душанбе + РРП` was purple (`#a855f7`), the only hue in the
  interface that exists in no reference institution. Checked judiciary.uk
  (`#003388`), un.org (`#009edb`), gov.uk (`#1d70b8`) and supremecourt.gov
  (green `#116600` with gold `#d9be65`): blue is the state/capital accent,
  purple appears nowhere. The region is now institutional blue `#3b82f6` in
  `sudTjData.colorHex` and `#3B82F6` in the map's lifted accent set, so both
  sources agree on the hue. Gold stays reserved for the Supreme Court node, so
  the capital does not compete with the top of the hierarchy.
- Dead fields: `RegionCluster` carried `colorGlow`, `accentClass`,
  `borderClass`, `textClass` and `bgGlowClass`, none of which any component
  reads — only `colorHex` is consumed. The five fields are gone, which removed
  the last 20 raw Tailwind palette classes from the data layer.
- Remaining violet UI accents: military shields and military counters are gold
  (institution), the state-fee calculator and video reception are digital cyan
  (tools), and the mission/services icon lists lost their `dark:` violet
  duplicates. Purple no longer appears anywhere in the rendered interface.
- Hover: the dark surface step is deliberately quieter. The runtime projection
  in `cssVars.ts` used `transparency + 0.06`; it is `+ 0.02` now. The increment
  is relative to the configured transparency, so the published dark config
  paints 10% white on an 8% base, while the preset fallback (API unreachable)
  paints 15% on 13%; both are six points lower than before. The stylesheet's
  haze-derived weights follow the same intent (`--surface-fill-hover` 1.3 ->
  1.15 x haze). A card acknowledges the pointer without turning into a
  different material.
- Background clamp: the published CMS config still carried the old fourth
  value (`#070d1c`), which the store projected back onto `--bg-secondary` even
  after the stylesheet dropped it. `cssVars.ts` now clamps a dark scheme's
  secondary background to its background, so stale CMS data cannot reintroduce
  the level; light keeps its `#e8eef8` soft band. Measured dark: primary and
  secondary both `#05080f`.
- Guard ratchet: palette ceiling 495 -> 462; arbitrary stays 109, hex 494.
- QA: `tsc 0`, client and server builds, `check:colors` OK, smoke 200 on 11
  routes, axe 0 on `/` at 1366 and 390 in both themes, overflow 0 at 320,
  live region dot measured `rgb(59, 130, 246)`.

## v2.102.0 - Palette consolidation
- Released: 2026-12-14 12:25
- Previous: v2.101.0
- P1 gold: small gold text (11-13px) now reads `--accent-gold-text`
  (`text-theme-goldText`) instead of the plain accent. In the light theme that
  is `#7a550c` — 6.7:1 on the field instead of 4.9:1, and 5.5:1 even on a gold
  tint. Dark keeps the bright `#dfbe7e` (10.1:1). 269 labels across 87 files.
- P2 backgrounds: three levels only — background `--bg-primary`, surface
  `--surface-solid`, raised `--surface-solid-alt`. The fourth dark value
  (`--bg-secondary`, `#08111f`) is gone from the stylesheet and from all four
  dark presets, and the dark surface layer now derives every white weight from
  one `--surface-haze` (14%) instead of nine alphas between 7% and 22%.
  Measured painted backgrounds in dark: `#05080f`, `#0b1728`, `#101f36`.
- P2 statuses: exactly four meanings — `success`, `warning`, `danger`, `info` —
  as `status-*` Tailwind colours with working opacity modifiers, backed by
  `--status-*-rgb` tokens. AdminBadge's 12 variants, case-status pills, document
  statuses, notification severity, timeline dots and the contacts "live" dot
  now read those tokens. Purple no longer encodes anything: a scheduled hearing
  is `info`, and the dead `--jm-green` / `--jm-purple` pair is deleted.
- One source: the four status colours come from the theme preset
  (`colors.success|warning|danger|info`) through `--status-*-rgb` in
  `src/theme/cssVars.ts`, so a CMS/preset edit reaches every badge. Light
  status inks moved one step darker (`#166534`, `#92400e`, `#991b1b`,
  `#1e40af`) so a label passes on its own 15% tint: 4.38:1 -> 5.6-6.8:1.
- P3 enforcement: `scripts/check-colors.mjs` (npm `check:colors`) counts
  Tailwind arbitrary colour values, raw status-hue classes and hex literals in
  components, compares them with `.color-baseline.json` and fails when the debt
  grows, so a new `text-[#...]` or `bg-purple-500/15` cannot land. Baseline is
  a ratchet, never a budget. AGENTS.md gained a full palette rules section.
- Footer region list: the court count used `opacity-60` on 11px text, which
  measured 4.0:1; it uses `text-theme-muted` now.
- QA: `tsc 0`, client and server builds, `check:colors` OK (109/495/494 at the
  ceiling), smoke 200 on 11 routes, axe 0 on `/` at 1366 and 390 in both
  themes, on `/about` and `/faq` in light, overflow 0 at 320/390/1366.
## v2.101.0 - Design hierarchy cleanup
- Released: 2026-12-13 23:00
- Previous: v2.100.0
- Heading hierarchy: contacts is the first screen again, so it now carries the
  page's only `<h1>`; the hero chapter became `<h2>` instead of competing for
  the top level. The unlayered `md:text-6xl` utility keeps both sizes identical.
- The contact heading now leads with the three things citizens come for:
  `Подать обращение` (gold), `Найти дело` (scrolls to case search) and
  `Судебные акты`. All three reuse the existing modal/scroll actions.
- Header hierarchy: Search, Appeal and Sign in are the only primary actions.
  Theme, high contrast and blind mode merged into one `Доступность` popover
  (Escape/outside click close it); the AI assistant and admin panel moved into
  the navigation popover. The logo ring, badges, section index, icons and card
  frames are neutral; gold stays for primary CTAs and active states only.
- Dead glass removed: every `.glass*` class is now `.surface*`
  (`.surface`, `.surface-card`, `.surface-panel`, `.surface-input`, ...),
  `--glass-*` tokens became `--surface-*`, the unused `GlassSurface` component
  and unreferenced `--surface-blur-*` / `--surface-1|2` / `--surface-border-tint`
  definitions are deleted. Rendering is unchanged by design: solid
  `--surface-solid` fill + 1px `--border-primary`, no backdrop-filter.
  CMS keys (`theme.glass`, `glass_*`) keep their names for DB compatibility.
- AGENTS.md design rules rewritten for the surface system, so a future change
  cannot reintroduce the misleading glass vocabulary.
- QA: `tsc 0`, client and server builds, smoke 200 on 11 routes, axe 0 on `/`
  at 1366 and 390, one `<h1>` on the homepage (inside contacts), overflow 0 at
  320/390/1366, 0 glass classes in the rendered DOM, admin login renders on the
  same surface tokens.
## v2.100.0 - P1 audit items
- Released: 2026-12-13 23:10
- Previous: v2.99.0
- Phone input: every form (contact page, questionnaire, appeal modal) now uses
  a progressive `+992 (XX) XXX-XX-XX` mask with `inputMode="tel"`, a 9-digit
  completeness check and a readable inline error. The legacy `+7` mask is gone.
- Static hosting now sends HSTS, `nosniff`, `SAMEORIGIN`, Referrer-Policy,
  Permissions-Policy and a CSP that mirrors the API origin. Inline styles stay
  allowed because the glass system uses style attributes; framing stays
  self-only. Bitrix-specific findings (`X-Powered-CMS`, `PHPSESSID`, the
  `http` downgrade) do not exist in this stack and are documented as N/A.
- New trilingual `/faq` page: 9 real questions, native `<details>` accordions,
  `FAQPage` JSON-LD, breadcrumbs, and links from the footer, sitemap page,
  sitemap.xml and the contact page.
- Publication dates: the public content API exposes `updated_at`, the detail
  page shows “Обновлено” only when it differs from the publication date, and
  `article:modified_time` is emitted for machine readers. Static pages and
  `sitemap.xml` carry honest lastmod dates.
- Subscription: new `subscribers` table and `POST /api/subscribe` (zod schema,
  5 requests/hour per IP, unique case-insensitive email, explicit consent,
  reactivation after unsubscribe) behind a real form on the contact page.
- Privacy policy expanded from one paragraph to what is actually collected,
  why, who can access it, user rights and the localStorage-only cookie stance.
- About page statistics are real and sourced: 76 courts and 4 regional
  clusters from the court directory, 28 publications from the live news API,
  3 interface languages. The fake `75+` and `24/7` counters are gone.
- QA: `tsc 0`, client and server builds, axe 0 on FAQ and Contacts at 1366
  and 390, `overflowX 0` at 320/390/1366, phone mask produced
  `+992 (37) 233-14-15`, subscription returned 201/409/400 as designed,
  smoke 200 on 11 routes.
## v2.99.0 - Compact page scale
- Released: 2026-12-13 22:19
- Previous: v2.98.1
- The homepage and every shared page were oversized: at 1366px a section
  headline resolved to the 96px ceiling of `text-6xl`, so one headline was
  taller than a phone screen and a single section filled the viewport. The
  display steps are recapped (`6xl` 96→68px, `5xl` 72→56px, `4xl` 52→44px,
  `3xl` 38→34px); mobile floors are unchanged, so small screens keep their
  current size.
- Spacing ladder tightened (section 96/64/48 → 64/48/36px, mobile
  64→40px) and the card gap 24→20px. Nothing moves in the hierarchy:
  sections still out-space cards, cards out-space their content.
- Title pods `p-6 sm:p-8 md:p-10` → `p-5 sm:p-6 md:p-8`; section header
  `mb-12` → `mb-8`; card paddings 24→20px; section-level `space-y-8/12`
  → `6/8`.
- Hero: min-height 85/92vh → 78/84vh, tighter top/bottom padding, shorter
  CTAs and shortcut row.
- Courts dashboard: internal `py-6 sm:py-8` → `py-4 sm:py-5`, cluster gap
  and panel padding reduced, top-court cards 118→96px tall.
- Footer: card padding 12→10px, map 138→112px, court list 150→132px,
  ticker cards 64→52px, bottom bar 8→6px vertical padding.
- Measured at 1366×768: document 15 787→13 680px (-13%), hero 1 338→1 040
  (-22%), contacts 1 135→859 (-24%), services 1 412→1 232, heroes
  1 452→1 283, footer 104→92. `overflowX 0` and full scroll reach at 320,
  768, 1024, 1440 and 1920.
- QA: `tsc 0`, client and server builds, axe 0 on the homepage at 1366 and
  390, 16 secondary routes scroll and stay inside the viewport, smoke
  200 on 11 routes.
## v2.98.1 - Scrollable pages and 320px overflow fix
- Released: 2026-12-13 21:59
- Previous: v2.98.0
- The electronic library (`/library`) was locked to `100dvh` with
  `overflow:hidden`, while its body was given `calc(100dvh - 112px)`. The
  statistics strip pushed the real body start to ~322px, so at 1024x768 the
  catalog ended 210px below the screen and the last rows of books could not
  be reached at any scroll position. The catalogue is now part of the normal
  document flow: every viewport scrolls to its end, the book grid shows all
  titles, and there is no second nested scrollbar.
- The library gained the missing `h1` (screen-reader only) and its back link
  now includes the visible `SUD.TJ` text in its accessible name.
- Heroes archive: a nowrap category label forced the card grid to 307px at
  320px viewports, producing a 3px horizontal overflow; the grid item and the
  label row now shrink and truncate instead.
- Checked all 19 public routes at 320, 768, 1024, 1366 and 1920px: final
  scroll position reaches the document end on every one, `overflowX 0`.
- QA: `tsc 0`, client and server builds, axe 0 on `/library` at 1366/390/320,
  smoke 200 on 11 routes.
## v2.98.0 - Blind mode and full-page accessibility audit
- Released: 2026-12-13 20:05
- Previous: v2.97.1
- New blind mode, separate from the low-vision contrast switch: speech
  synthesis reads the page, a live region announces navigation, and focus
  rings are enlarged. Alt+H opens the key list, Alt+1…9 jumps between
  sections in reading order, Alt+0 returns to the top and Alt+Q exits.
- Toggles in the desktop header and the mobile menu, plus a fixed toolbar
  with read / stop / keys / exit, each a 44px target.
- Homepage audit fixes: heading order in the hero, judicial acts, digital
  justice and justice-story navigator; collapsed court panels made inert;
  president card label matched to its visible text; GADM, reception and
  service labels raised to readable contrast; hearing badge no longer
  pulses.
- Recommended head settings: canonical, robots, theme-color for dark and
  light, Open Graph and Twitter card with og:image:alt.
- The digital pipeline gained an explicit pause button (WCAG 2.2.2); hover
  and keyboard focus now pause temporarily without overwriting that choice.
- QA: `tsc 0`, client and server builds, axe 0 violations at 1296 and
  320px, `overflowX 0`, 44px targets, smoke 200 on 11 routes.
## v2.97.1 - Static background and mobile display controls
- Released: 2026-12-13 18:49
- Previous: v2.97.0
- The global background is now a static plate: the WebGL clouds, scroll
  parallax and scroll-velocity grade were removed, and the day photograph is
  shown whole instead of being cut open for the live sky.
- Theme and accessibility switches, previously `hidden sm:flex`, are now in the
  mobile menu as two labelled 44px controls.
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.97.0 - News second, president beside contacts, smaller heroes card
- Released: 2026-12-13 18:38
- Previous: v2.96.0
- News and the press center became their own chapter 02 right after contacts;
  the judicial-acts bank follows as chapter 03.
- The President's card moved out of the judicial-information block and now sits
  beside the contacts title card, sharing its row and height on desktop.
- The heroes carousel caption is smaller: 544px wide at 52px type instead of
  688px at 72px, with 44px slide controls kept intact.
- Built-in chapter order is canonical again and is no longer overridden by stale
  `sort_order` values saved in `site_sections`; the API still controls visibility.
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.96.0 - Even hero cards and contacts first
- Released: 2026-12-13 18:11
- Previous: v2.95.1
- The three trust cards and the bottom pill now sit in the same site container
  as the hero grid, so every card shares one left and right edge at 320–1920px.
- The hero's two big cards end on the same line: the process card stretches to
  the text card's height and its chain centres in the spare space.
- Contacts lead the page, the presidential section follows right after; the
  chapter ladder was renumbered 01–08 and the headquarters header no longer
  collides with the city label on phones.
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.95.1 - Mobile menu close, heroes caption and president portrait
- Released: 2026-12-13 17:43
- Previous: v2.95.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.95.0 - Smooth mobile background and scroll
- Released: 2026-12-13 17:23
- Previous: v2.94.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.94.0 - Improve mobile navigation and hero contrast
- Released: 2026-12-13 16:58
- Previous: v2.93.4
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.93.4 - Fix mobile layouts and hero media
- Released: 2026-12-13 16:38
- Previous: v2.93.3
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.93.3 - Use homepage portraits in hero archive
- Released: 2026-12-13 15:44
- Previous: v2.93.2
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.93.2 - Align hero archive portraits
- Released: 2026-12-13 15:37
- Previous: v2.93.1
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.93.1 - Fix Gafurov portrait mapping
- Released: 2026-12-13 15:24
- Previous: v2.93.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.93.0 - Refresh five hero portraits
- Released: 2026-12-13 15:14
- Previous: v2.92.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.92.0 - Refresh hero portraits and add court section pages
- Released: 2026-12-13 14:50
- Previous: v2.91.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.91.0 - Improve heroes archive resilience and discovery
- Released: 2026-12-13 14:29
- Previous: v2.90.2
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.90.2 - Gafurov portrait looking at camera
- Released: 2026-12-13 14:18
- Previous: v2.90.1
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.90.1 - Correct Gafurov portrait
- Released: 2026-12-13 14:14
- Previous: v2.90.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.90.0 - Refresh heroes carousel and portraits
- Released: 2026-12-13 13:59
- Previous: v2.89.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.89.0 - Redesign heroes showcase
- Released: 2026-12-13 13:34
- Previous: v2.88.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.88.0 - Improve section panels and court shortcuts
- Released: 2026-12-13 13:11
- Previous: v2.87.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.87.0 - Simplify card hover effects
- Released: 2026-12-13 12:50
- Previous: v2.86.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.43.2 - Убрать посторонние файлы из Git
- Released: 2026-11-15 14:24
- Previous: v2.43.1
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.43.1 - Защитить JWT-секрет
- Released: 2026-11-15 14:22
- Previous: v2.43.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.43.0 - stabilize glass scrolling and footer interactions
- Released: 2026-11-15 13:09
- Previous: v2.42.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.42.0 - Fix collapsed judiciary panels verified
- Released: 2026-11-15 09:09
- Previous: v2.41.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.40.0 - Compact judiciary region panels
- Released: 2026-11-14 23:54
- Previous: v2.39.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.39.0 - Fix glass card reveal on scroll
- Released: 2026-11-14 23:44
- Previous: v2.38.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.38.0 - Improve scroll rendering performance
- Released: 2026-11-14 23:31
- Previous: v2.37.1
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.37.1 - Restore Cloudflare API routing
- Released: 2026-11-14 22:31
- Previous: v2.37.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.37.0 - Compact footer sizing
- Released: 2026-11-14 22:03
- Previous: v2.40.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.65.0 - Hero text fix, AI typing animation, modal tabs no scroll
- Released: 2026-11-21
- Previous: v2.64.0
- Hero: updated title/description/badge across all 3 languages (tj/ru/en) to better reflect the Supreme Court of Tajikistan and the judicial system. Changed from generic "Justice serves the Law" to "Supreme Court of the Republic of Tajikistan".
- AI Assistant: added smooth typing animation (typing-fade-in CSS) for assistant messages, text appears gradually and smoothly.
- JudicialModal: removed horizontal scroll from main tab bar (changed overflow-x-auto to flex-wrap), tabs now wrap to multiple lines.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.64.0 - Global sync manager + sync listeners on all key public components
- Released: 2026-11-21
- Previous: v2.63.0
- Added src/hooks/useGlobalSync.tsx: global sync manager polling /api/sync every 5s, dispatches "sud:sync" event, registers refetch callbacks.
- App: startGlobalSync() on mount.
- Added useGlobalSync to Footer (useful-sites, marquee), Section04JudicialSystem (courts), Section06JudicialInformation (news), Section10SupremeCourt (news). Each refetches when "sud:sync" fires or on mount.
- LawBookshelf already had useSiteSync (via shelf-books) - LibraryPage covered.
- HomePage + LeadershipPage keep their useSiteSync (polls every 5s).
- Result: all public pages showing admin-managed data (courts, news, useful sites, marquee, shelf books, leadership) refetch automatically when admin publishes.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.63.0 - Full admin-public sync via /api/sync polling
- Released: 2026-11-21
- Previous: v2.62.0
- Added /api/sync endpoint (returns sync_epoch). Every admin POST/PUT/DELETE/PATCH increments the epoch via audit(). HomePage and LeadershipPage now use useSiteSync() to poll /api/sync every 5s and refetch admin-managed data (site-sections, leadership) when the epoch changes.
- Server: reduced all admin-managed public endpoint caches: Courts 3600s->60s, Leadership 3600s->60s, Region_clusters 3600s->60s, Sample_docs 3600s->60s, Duty_config 3600s->60s, Judicial_acts 300s->60s, Shelf_books 300s->60s, Hearings 300s->60s, Content 120s->60s, Journal 300s->60s. Site-sections, Useful-sites, Marquee-config changed to no-store (like design-settings).
- SW: added networkFirstApi() and NETWORK_FIRST_API list. Service worker now uses network-first for site-sections, marquee-config, useful-sites, news, announcements, vacancies, court-structure (always live, no stale-while-revalidate).
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.62.0 - Site Builder 2-column layout, no empty space
- Released: 2026-11-20
- Previous: v2.61.0
- Site Builder changed from 3 columns (4-4-4) to 2 columns (7-5). Left column: Presets, Components, Liquid Glass. Right column: Live Preview, Background & Atmosphere, Typography, Colors, Effects, Properties, Version History. Cards are wider and fill the available space with no empty gaps.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.61.0 - Redistribute Site Builder cards across 3 equal columns
- Released: 2026-11-20
- Previous: v2.60.0
- Site Builder cards redistributed: left column (4 cols) now has Presets, Components, Liquid Glass. Center (4 cols) has Live Preview. Right column (4 cols) has Background & Atmosphere, Typography, Colors, Effects, Properties, Version History. All three columns are equal width (4-4-4).
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.60.0 - Site Builder wider left column, shorter Live Preview
- Released: 2026-11-20
- Previous: v2.59.0
- Site Builder layout: left column widened from 4 to 5 columns (Components, Liquid Glass, Background & Atmosphere, Typography, Colors, Effects now span wider), center Live Preview narrowed from 5 to 4 columns and no longer stretched (natural height, shorter). Grid changed back to items-start. Left cards now use full available width.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.59.0 - Site Builder fill empty space with flex layout
- Released: 2026-11-20
- Previous: v2.58.0
- Site Builder 3-column grid changed from items-start to items-stretch. Center column (Live Preview) now uses flex-col with flex-1 card and flex-1 section list, eliminating empty space below the compact section list. Section list container grows to fill available card height.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.58.0 - Compact site builder section list
- Released: 2026-11-20
- Previous: v2.57.0
- Site Builder section list made compact: reduced row padding (p-3 to p-1.5), smaller fonts (text-xs to text-2xs), tighter gaps (space-y-3 to space-y-1.5), smaller icons (12 to 10px), compact action buttons (p-1 to p-0.5), scrollable container with max-height 400px. 14 sections no longer overflow the viewport.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.57.0 - Homepage consumes published site sections (order + visibility)
- Released: 2026-11-20
- Previous: v2.56.0
- HomePage now fetches /api/site-sections and renders sections in published sort_order, respecting visible flag. Design settings polling reduced from 30s to 10s. Server seeds all homepage section keys (hero, judicial_info, quick_actions, case_search, my_cases, mission, digital_justice, courts, court_services, library, contacts, heroes, useful, footer) with INSERT OR IGNORE so Site Builder order/visibility changes reach the public site after publish.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.56.0 - Unslop: admin Site Builder - uppercase labels, icons, blob removed
- Released: 2026-11-20
- Previous: v2.55.0
- Admin Site Builder unslopped: uppercase tracked labels converted to sentence case, single-letter component icons replaced with real lucide icons, decorative blur-3xl blob removed, hype subtitles renamed (Skipper 26 to Theme transition, PЯТЬ СЕМЕЙСТВ GLASSMORPHISM to Пресеты темы), AdminCard subtitle no longer forces uppercase, hover:-translate-y-0.5 replaced with transition-colors. LiquidGlassKit preview card labels renamed to meaningful Russian labels (Surface 01 to Основная, Highlight to Блик, Pro plan to Акцент).
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.55.0 - Unslop: admin Site Builder cleanup
- Released: 2026-11-20
- Previous: v2.54.2
- Admin Site Builder unslopped: uppercase tracked labels (SURFACE, BLUR, etc.) converted to sentence case, single-letter component icons replaced with real lucide icons, decorative blur-3xl blob removed, hype subtitles (SKIPER 26, PЯТЬ СЕМЕЙСТВ GLASSMORPHISM) renamed, AdminCard subtitle no longer forces uppercase, hover:-translate-y-0.5 replaced with transition-colors. LiquidGlassKit preview card labels renamed to meaningful Russian labels.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.54.2 - Intro splash only on home page load
- Released: 2026-11-20
- Previous: v2.54.1
- The intro video no longer starts on inner routes or SPA transitions. IntroSplash gates activation on pathname === "/", closes when leaving home, and two tiny local gate scripts in index.html remove the shared static shell/preload on non-home routes before first paint.

## v2.54.1 - Native CSS smooth scroll, no JS inertia
- Released: 2026-11-20
- Previous: v2.54.0
- Removed the JS wheel interception entirely (no jelly, no extra rAF loop) and enabled standard html scroll-behavior: smooth with scroll-padding-top for the fixed navbar. Smoothness now comes from the browser itself; reduced-motion keeps scroll-behavior: auto.

## v2.54.0 - Magic Mouse style smooth wheel scrolling
- Released: 2026-11-20
- Previous: v2.53.3
- Re-enabled the inertial wheel handler with a short critically damped response (60-90ms instead of 100-160ms) for a crisp Magic Mouse-like glide without the rubbery jelly lag. Native touch momentum, reduced motion, a11y mode and low-end tier stay untouched. No global scroll-behavior change.

## v2.53.3 - News center modal: separate backdrop, readable panel and cards
- Released: 2026-11-19
- Previous: v2.53.2
- Moved the dark backdrop into its own layer so it darkens only the site, gave the modal panel an opaque theme-based base while keeping its Liquid Glass rim/shadow, raised card contrast in both themes, fixed the compressed tab bar and made the footer opaque. Responsive checks 1920x1080..390x844 passed. Report: NEWS_CENTER_UI_FIX_REPORT.md. Not deployed (per task).

## v2.53.2 - Remove jelly/inertial scrolling only
- Released: 2026-11-19
- Previous: v2.53.1
- Disabled the spring-damped inertial wheel handler (useSmoothScroll call in Layout.tsx) and changed global scroll-behavior from smooth to auto. Scrolling is now native and immediate. All other animations and the entire glass visual design remain unchanged.

## v2.53.1 - A04 on Cloudflare Pages: static first-paint intro shell
- Released: 2026-11-19
- Previous: v2.53.0
- Cloudflare Pages serves the static index.html (no SSR), so the A04 SSR dialog never reached visitors. Added an identical static intro shell in index.html that paints the poster on the first frame on both hosts; IntroSplash removes it in a layout effect before React paint. A :has() rule hides the static copy when the Express SSR tree already contains the dialog. Verify: one poster request, no hydration errors, LCP 259ms on the static path.

## v2.53.0 - A04 Variant B: intro poster rendered in SSR HTML
- Released: 2026-11-19
- Previous: v2.52.0
- IntroSplash now renders a deterministic dialog with <video poster preload="none"> on the server and on the client first render; the same DOM node is hydrated, then sources are attached and playback starts in an effect. Client-only gates (reduced motion, Save-Data/2g, admin route) moved into effects. index.html adds a noscript fallback and a reduced-motion CSS guard. LCP mobile cold 1438ms -> 362ms (median of 5), CLS 0.00, zero hydration errors, one poster request, no production deploy (approval required).

## v2.52.0 - A-03: intro poster discovered at HTML parse time
- Released: 2026-11-18
- Previous: v2.51.1
- One preload link in index.html for the exact intro poster URL (/video/sud-intro-251-poster.jpg), fetchpriority=high, media=prefers-reduced-motion:no-preference. The poster request now starts at 29-62ms instead of 1373ms with High priority and exactly one request; same image, same intro, no visual changes. Report: PHASE_A03_LCP_OPTIMIZATION_REPORT.md. Not deployed to production (explicit approval required).

## v2.51.1 - Phase 1 optimization report
- Released: 2026-11-17
- Previous: v2.51.0
- Added PHASE_1_OPTIMIZATION_REPORT.md with before/after GPU metrics, backup path (2.51.0), test matrix and remaining issues.

## v2.51.0 - GPU/animation Phase 1: graded glass, one CloudSky loop, animation lifecycle
- Released: 2026-11-17
- Previous: v2.50.1
- Liquid Glass: added --lg-blur-surface/--lg-blur-control tokens; chips/buttons/inputs use a 10px backdrop sample instead of 24px; nested .glass-nest surfaces no longer re-blur the same backdrop (tint, rim and depth unchanged). CloudSky: the lower WebGL layer is not rendered in dark mode because the opaque night photograph fully covers it - exactly one WebGL canvas and one rAF loop in each theme. Animation lifecycle: all CSS animations pause on visibilitychange (one data attribute, no visual change while visible), the footer ticker and judicial-map pulses pause via IntersectionObserver when offscreen.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200; full backup 2.51.0 created and verified on C: and H: before any code change.

## v2.50.1 - Intro clip compressed (8.6 MB -> ~1-2 MB, WebM + MP4)
- Released: 2026-11-16
- Previous: v2.50.0
- The intro clip is re-encoded to 720p with ffmpeg: a VP9/WebM source (browsers pick it automatically) plus a faststart H.264 MP4 fallback, both under a new versioned name so the immutable cache stays coherent. Same picture, a fraction of the weight: the intro starts downloading in parallel with the page and the poster frame covers the first moments.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.50.0 - Intro as a window on the site, replayed on every page load
- Released: 2026-11-16
- Previous: v2.49.3
- The intro is now a glass dialog ON TOP of the rendered portal (site visible behind, dimmed), not a black full-screen takeover: after the clip ends the visitor is straight on the site - no reload, no scroll jump. Plays on every full page load (refresh included) and never replays on in-app navigation. Poster frame (golden emblem) shows instantly while the clip buffers. Asset renamed with a version (sud-intro-250) so it can be cached immutably; _headers sets a one-year immutable cache for /video/*. CSP img-src now allows the whole gstatic range (the favicon service redirects to t0/t1/t2).
- QA: tsc --noEmit 0 errors, build:client success, smoke 200; verified in Chrome - window over the site, refresh replays it, SPA navigation does not, skip/Escape close it, end/error/timeout close it.

## v2.49.3 - Server-rendered loader now uses the portal material
- Released: 2026-11-16
- Previous: v2.49.2
- The gray full-screen placeholder with a blue spinner was rendered by the SERVER entry (first paint, before any JS ran) - that is the screen a visitor saw while the app chunk loaded. Both entries now share one BootFallback: glass card, gold spinner, "Загрузка портала". The navbar admin tooltip moved off the raw dark-gray card onto the same glass material.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.49.2 - Intro splash: skip on data saver / very slow connections
- Released: 2026-11-16
- Previous: v2.49.1
- With Save-Data or a 2g/slow-2g connection the portal opens directly: the 8.6 MB clip is not downloaded on a metered or slow link. Normal connections still get the intro.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.49.1 - Boot guard + branded loader (fixes the stuck loading screen)
- Released: 2026-11-16
- Previous: v2.49.0
- A tab that kept the previous shell (Service Worker cache across a deploy) asked for a chunk that no longer existed: the dynamic import rejected and React stayed on the loading placeholder forever. BootErrorBoundary now catches chunk-load failures, unregisters the stale worker, clears the sudtj-* caches and reloads once (guarded per session); offline it shows a calm retry screen instead of reloading into nothing. The Suspense placeholder is now the portal material (glass card, gold spinner, "Загрузка портала") instead of a bare gray screen with a blue spinner. Service worker namespace bumped to sudtj-v3 so the stale asset cache is dropped on activate.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.49.0 - Intro splash: local court clip plays once per tab session
- Released: 2026-11-16
- Previous: v2.48.1
- The 12.9s / 1920x1080 clip (sud-intro.mp4) is now a local static asset (public/video) played once over the portal on the first tab session, with no third-party calls. Muted autoplay, inline playback, object-contain letterboxing (never stretched), Skip button (118x44) + Escape, fade-out on ended / media error / 22s timeout, sessionStorage guard so route changes and reloads never replay it, prefers-reduced-motion skips it entirely (video is not even downloaded), admin routes never show it. The service worker now cache-firsts the clip so a second tab plays it from Cache Storage.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200; scenarios verified in Chrome (first open, ended, skip, error, repeat route, reduced motion, mobile 390x844).

## v2.48.1 - Quick actions + case search headings get glass pods
- Released: 2026-11-16
- Previous: v2.48.0
- Quick-actions («Что вы хотите сделать?») and case-search («Найти судебное дело») headings now sit on liquid-glass title pods like the rest of the portal - fixes bare dark text over the photograph.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.48.0 - Homepage: glass pods for hero blocks, favicons in footer, judicial map unified
- Released: 2026-11-16
- Previous: v2.47.0
- Hero: CTA row, live counters and the bottom DIGITAL JUSTICE bar now sit on translucent glass pods (were bare text on the photograph). CaseDashboard (��� ����) heading sits on a liquid-glass title pod. Footer useful-sites marquee: compact row cards with real site favicons (Google favicon service, monogram fallback), text lifted to the 12px site floor, nothing clipped. CSP img-src extended with t3.gstatic.com/gstatic.com for favicon redirects. Judicial map: private opaque palette replaced by the portal's glass tokens (both themes), micro-text sizes lifted to the site scale, region expand animation upgraded to the site blur-out-up signature (blur+fade+stagger).
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.47.0 - Section 06 (information): day-theme text contrast fix
- Released: 2026-11-16
- Previous: v2.46.0
- Column ribbons (���� ������� / �����-�����) now render as glass lg-chips with accent-gold text instead of bare gold-on-photo (was ~2.5:1, fails WCAG). In-force chips use a theme-aware emerald pair (emerald-800 on emerald-600/10 light; emerald-400 on tint dark). Press-center body text lifted 11px to 12px. News-slider eyebrow chips and title hover moved off raw amber-300/amber-500 to the site gold. GOLD text on light glass verified at computed values.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.46.0 - Admin typography density: one-step readable, still compact
- Released: 2026-11-16
- Previous: v2.45.1
- All token-driven admin font sizes lift one step via admin-scoped --type-body-scale: 1.13 (11 to 12.4px, 12 to 13.6px, 13 to 14.7px, 15 to 16.9px); headings unchanged. Live portal previews reset to the production scale (data-preview-scope). Arbitrary text-[10px]/[11px] classes mapped to the scaled text-2xs token.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.45.1 - Admin overlays: denser glass for floating surfaces
- Released: 2026-11-16
- Previous: v2.45.0
- New .glass-menu material (admin-scoped, AdminShell.css): 84% solid theme veil + 22px blur + deep shadow, with a no-backdrop-filter fallback. Applied to profile/notifications dropdowns, CommandPalette, AdminModal and AdminDrawer (they were too transparent over dense data).
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.45.0 - Admin panel: unified with portal design system
- Released: 2026-11-16
- Previous: v2.44.2
- Admin now reads the same liquid-glass tokens as the public portal. Opaque 88% --surface-card panels replaced with the translucent veil (admin-scoped override in AdminShell.css). Raw amber-* accents swapped to theme-gold. Dead animate-fadeIn (used in 30 places) mapped to the site's blur-out-up entrance. Sidebar uses the real national emblem PNG (was custom SVG) and shows the live APP_VERSION (was hardcoded v2.6.4). Floating dropdowns (profile/notifications) now use the glass material instead of opaque black cards. Dashboard sections animate with the shared Reveal component (priority + 120ms/220ms stagger). Removed unused AdminEmptyState component.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.44.2 - Footer: compact sizing
- Released: 2026-11-16
- Previous: v2.44.1
- Footer blocks reduced: paddings (p-4->p-3/p-2), gaps, PRESIDENT banner single-line baseline, headings 11px, map well fixed h-138px (was min-150 flex-1), contact rows single-line inline label+value, ticker/bottom-bar tightened. Footer height ~608px -> ~506px at desktop width, zero content/structure changes.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.44.1 - News detail full-width text; admin login matches site glass
- Released: 2026-11-16
- Previous: v2.44.0
- News detail paragraphs and headings fill the full card width (\max-width: none\ on .article-full-width). Admin login now uses the actual national emblem (/emblems/emblem-tj.png) and the site's liquid-glass panel (matches portal aesthetic).
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.44.0 - Blur-out-up reveal for sections/cards on entrance
- Released: 2026-11-16
- Previous: v2.42.4
- Reveal component now animates opacity, translateY, scale and a temporary blur on entrance (IntersectionObserver, fires once). Priority reveal uses new blur-out-up keyframe. Glass-card reveal override removed so glass content participates in blur reveal. Reduced-motion respected.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.43.1 - Blur-out-up reveal for sections/cards on entrance
- Released: 2026-11-16
- Previous: v2.42.4
- Reveal component now animates opacity, translateY, scale and a temporary blur on entrance (IntersectionObserver, fires once). Priority reveal uses new blur-out-up keyframe. Glass-card reveal override removed so glass content participates in blur reveal. Reduced-motion respected.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.43.0 - Blur-out-up reveal for sections/cards on entrance
- Released: 2026-11-16
- Previous: v2.42.4
- Reveal component now animates opacity, translateY, scale and a temporary 10/12px blur on entrance (IntersectionObserver, fires once). Priority reveal uses new blur-out-up keyframe. Glass-card reveal override removed so glass content participates in blur reveal. Reduced-motion respected.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.42.4 - News detail: full site width article, justified text
- Released: 2026-11-16
- Previous: v2.42.3
- Article widened to full site-container width; body paragraphs now text-justify.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.42.3 - News detail: visible breadcrumb, centered article, full gallery image
- Released: 2026-11-15
- Previous: v2.42.2
- ContentDetailPage: page padding pt-24 sm:pt-28 so breadcrumb clears the fixed navbar; article constrained to max-w-4xl centered; gallery image w-full h-auto object-contain (full photo, no crop).
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.42.2 - Fix news cover image lazy-load in transformed containers
- Released: 2026-11-15
- Previous: v2.42.1
- ContentDetailPage: cover image loading lazy -> eager (transformed ancestors prevent intersection from firing; same fix as heroes portraits).
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.42.1 - Hero blur-in entrance animation (motion enhancement)
- Released: 2026-11-15
- Previous: v2.42.0
- Added .hero-blur-in keyframe (opacity + translateY + short blur, 0.9s) applied to home hero titles (Section06, Section01Hero) and About page header. Respects prefers-reduced-motion. No redesign; glass/colors/typography/3D untouched. Scroll-reveal (Reveal), hover, smooth scroll, pulse indicators already in place.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.41.5 - Security: account lockout, token revocation, password policy, prod CORS/CSRF
- Released: 2026-11-15
- Previous: v2.41.4
- Task 1: account lockout (5 failures/15min -> 15min lock, timing-safe dummy compare, audit_log 'login_locked').
- Task 2: token revocation via token_version (JWT claim tv, logout bumps version, cookie cleared with full opts, 204).
- Task 3: password policy (min 12, != email, not in 20 common), prod-only CORS/CSRF (403 for cookie-authed mutations without Origin/Referer).
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.41.4 - Fix hero card opacity flicker on scroll
- Released: 2026-11-15
- Previous: v2.41.3
- useCinematicScroll: hero profile fade 0.55 -> 0; opacity is now removed (not animated) for hero stages, so glass cards keep full opacity while scrolling. Shift (58px) and scale (4.2%) preserved for depth. Inner page (page) profile unchanged (fade 0.45).
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.41.3 - Fix regional panel open animation (max-height + measured height)
- Released: 2026-11-15
- Previous: v2.41.2
- The grid-template-rows transition did not animate (Tailwind arbitrary grid-rows classes were not generated). Switched to measured max-height transition (0 -> scrollHeight) with ref, plus staggered jm-fade-up on sub-sections.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.41.2 - Smooth staged open animation for regional court panel
- Released: 2026-11-15
- Previous: v2.41.1
- RegionalCourtPanel now opens with grid-template-rows transition (0fr->1fr) plus staggered jm-fade-up on each sub-section (regional court, stats, ordinary courts, military court) instead of instant flex/hidden toggle.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.41.1 - Fix JudicialSystemDashboard & RegionalCourtPanel bugs
- Released: 2026-11-15
- Previous: v2.41.0
- Fixes: reset filters now collapses expanded card; English search highlights region on scheme; empty search collapses previous region; no duplicate regional court in list; removed aria-pressed from disclosure button; per-cluster CMS fallback so partial court lists don't empty a region.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.41.0 - Batch 1: search page, archive route, contact, privacy, accessibility
- Released: 2026-11-15
- Previous: v2.40.0
- New public pages: /search (consumes /api/search with filters), /archive (embeds Leon Vasari VHS archive), /contact (appeal form + court info), /privacy, /accessibility.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.36.3 - Remove unused justice symbol PNGs (1.9 MB) - performance
- Released: 2026-11-14
- Previous: v2.36.2
- Deleted public/images/justice/{themis,gavel,scales}.png (1.1 MB + 556 KB + 258 KB) after verifying no code or DB references. Reduces total page weight.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.36.2 - Accessibility: inert on hidden hero slides (aria-hidden-focus)
- Released: 2026-11-14
- Previous: v2.36.1
- Lighthouse best-practices/a11y fix: inactive hero slides now carry inert so their focusable controls (prev/next/more/tablist) are removed from the tab order while ria-hidden is set. Resolves the ria-hidden-focus audit (5 nodes).
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.36.1 - Animation polish: ease-out on legacy transitions
- Released: 2026-11-13
- Previous: v2.36.0
- Animation pass on legacy minified CSS (interactive-installation, justice-hotspot,
  network-zoom-controls): replaced default `ease` / 1s transforms with `ease-out`
  and shorter durations; added explicit easing to `.25s`/`.2s` shorthands.
  Composite-only (filter/transform/color), no layout thrash, reduced-motion
  already globally enforced.
- QA: tsc --noEmit 0 errors, build:client success, smoke 200.

## v2.36.0 - Liquid-glass upgrade: lens, chromatic dispersion, card lift + lazy 3D
- Released: 2026-11-13
- Previous: v2.35.9
- Glass material upgraded toward "liquid" (not frosted) by ADDING a fifth layer
  (lens) on top of the existing four-layer system — blur/saturate untouched
  (v2.19.3 hue-drift guard preserved):
    * new tokens in src/styles/tokens.css: --lg-lens-inner (compressed darker
      band just inside the rim), --lg-chroma-cool / --lg-chroma-warm (faint
      chromatic dispersion fringes), --lg-lift / --lg-press-scale.
    * .glass::before / .content-card::before now carry --lg-lens-inner.
    * both rim ::after variants (pointer-tracked radial + card linear) gained
      a cool-top / warm-bottom chroma hairline sharing the same mask.
    * interactive glass-cards now lift 2px on hover and press on :active
      (composite-only transform; reduced-motion keeps colour/border/shadow
      change with no movement).
- Performance: @react-three/fiber chunk no longer modulepreloaded on first
  paint — JusticeScene3D now lazy-imports Adaptive3DLoader via React.lazy
  + Suspense, gated by the existing inView/shouldMount logic; removed the
  `three` manualChunks entry so Vite does not preload it. three.js (946 KB)
  loads only when the 3D section enters the viewport. LCP 115 ms, CLS 0.00,
  TTFB 16 ms measured via chrome-devtools trace at 1920x1080.
- Static3DFallback extracted to its own module so the low-end tier no longer
  pulls the R3F bundle transitively.
- QA: tsc --noEmit 0 errors, build:client success, smoke endpoints 200,
  no horizontal overflow at 390 px, touch targets >= 44 px preserved.

## v2.35.9 - GitHub Releases discipline + release publisher script
- Released: 2026-11-13
- Previous: v2.35.8
- Bare tags were invisible on the repo front page: only one GitHub Release
  object (v2.0) existed while 90 tags sat without one. Every release now must
  publish a GitHub Release object, enforced by a new step 6 of the mandatory
  release protocol in AGENTS.md.
- New `scripts/github-release.mjs`: idempotent publisher that takes the
  release token from the Git credential manager (no tokens in the repo) and
  the release body from the CHANGELOG.md section of that version, with
  auto-generated notes as fallback. `--backfill` catches up every tag that
  lacks a Release.
- Backfill executed: 90 GitHub Releases created (v2.1.0 ... v2.35.8), each
  with its changelog section as the body.
- QA: tsc --noEmit 0 errors, build:client success, smoke endpoints 200.


## v2.35.8 - Compact footer sizing
- Released: 2026-11-13
- Previous: v2.35.7
- The footer was too tall. Sizes only were reduced - no element was added,
  removed or restructured: section paddings (pt-10/pb-6 -> pt-6/pb-4),
  inter-block margins (mb-8 -> mb-4), card paddings (p-5 -> p-4, contact
  rows p-3 -> p-2), heading gaps (mb-3 -> mb-2), grid gap (6 -> 4),
  courts list scroll cap (260 -> 200 px), map well (min-h 200 -> 150 px,
  radius 20 -> 16 px) and the bottom bar (py-3 -> py-2).
- The useful-sites marquee keeps its admin-configured tile size; a
  64 px cap was tried and reverted because flex-shrink crushed the
  tile labels to unreadable height.
- QA: tsc --noEmit 0 errors, build:client success, smoke endpoints 200,
  verified at 1920x1080 and 390x844 (no horizontal overflow).


## v2.35.7 - Adaptive 16:9 heroes showcase on the home page
- Released: 2026-11-13
- Previous: v2.35.6
- The heroes showcase window was `min-h-[82vh]` - its height followed the
  viewport, so the slides changed shape with the browser chrome and the
  composition drifted. The window is now `aspect-video` (16:9) and keeps
  the exact 1.78 ratio at any width.
- On narrow screens 16:9 would collapse below the content, so a
  `min-h-[440px]` guard takes over on mobile and the type steps down
  (name 3xl/4xl/6xl, excerpt clamped to 2 lines until lg) so the name
  block and the glass card never collide.
- Verified at 1920 px (ratio 1.78, no overlap), at 1024 px (ratio 1.78,
  no overlap) and at mobile width (the 440 px guard active, portrait
  visible, no horizontal overflow).

## v2.35.6 - The heroes showcase keeps whole portraits
- Released: 2026-11-13
- Previous: v2.35.5
- On the home page the heroes showcase used each portrait as a full-bleed
  background with `object-cover`. The portraits are 3:4 photographs;
  across a ~1700x870 window they were zoomed more than twice and the
  visitor saw a forehead instead of a face.
- The portrait is now contained and anchored to the right edge
  (`object-contain`, `object-right-bottom`): the whole photograph is
  visible, the palace backdrop fills the letterbox, and the top and bottom
  scrims keep the name and the glass card readable.

## v2.35.5 - Balanced card sizes across /heroes
- Released: 2026-11-13
- Previous: v2.35.4
- On a wide screen the archive showed three columns of 515 px cards with a
  643 px image area - each card taller than one can read comfortably - and
  the biography sidebar sat at a fixed 320 px next to a 1232 px text
  column. The proportions did not match the rest of the portal.
- The archive grid now steps to four columns from 1280 px
  (`xl:grid-cols-4`): a card is about 381 px wide with a 476 px portrait
  frame, and the loading skeletons follow the same shape, so nothing jumps
  when the data lands.
- The biography page gives the portrait column 360 px, which keeps the
  identity card and the decree card in proportion with the text.
- Verified at 1920 px (4 columns, no broken images) and at mobile width
  (single column, no horizontal overflow).

## v2.35.4 - Image sizes fixed and the library compressed
- Released: 2026-11-13
- Previous: v2.35.3
- **The frames fit the pictures now.** The archive cards used a short wide
  frame with `object-cover`; portraits are mostly 3:4, so a 460x208 frame
  zoomed them about twice and showed the top of a head instead of a face -
  Shotemur was all hair and Maksum was guilloche pattern with no face at
  all. The frames on the archive cards and on the biography page are now
  `aspect-[4/5]`, and any image clearly wider than tall (a banknote, a
  memorial wall) switches to `object-contain` instead of being cut up.
- **The media library lost half its weight.** Wikimedia serves anonymous
  thumbnail buckets of 960/1280 px at original quality, so freshly imported
  files weighed 0.4-1 MB. They are re-encoded locally with sharp
  (mozjpeg q78, max 1280 px; a second pass at 960 px / q70 for the stubborn
  ones): 8.55 MB became 3.44 MB for the same 24 files, the heaviest is
  300 KB (`scripts/compressPortraits.mjs`). The importer runs the same
  compression on every new download and stores everything as JPEG.
- Verified in the browser on the production build: full faces on the cards,
  the banknote shown whole with its honest caption, no broken images,
  tsc 0 errors, all smoke endpoints 200.

## v2.35.3 - Archive images served through the API
- Released: 2026-11-12
- Previous: v2.35.2
- The static deployment (Cloudflare Pages) proxies only `/api/*` to the origin, so
  the 24 archive images were unreachable there: a request for
  `/uploads/portraits/*.jpg` fell through to the SPA shell and returned the
  index page instead of the image.
- The images are now served by the origin through `GET /api/portraits/:file` -
  a strict file-name pattern (no path traversal), `nosniff`, one month of
  cache - and the archive stores that path. The same URLs work on the portal
  itself and through the static deployment.
- Verified on the live deployment: the portraits and gallery images answer
  200 `image/jpeg`, and the biography page shows the portrait, its caption
  and the gallery with no broken image.

## v2.35.2 - Portraits, image galleries and the fixed "Home" button
- Released: 2026-11-12
- Previous: v2.35.1
- **Every personality now has a real image.** The two entries that had none
  were filled from the Wikimedia archive after a licence check: Bobojon
  Ghafurov survives as a bust in Khujand (photograph by Shuhrat Sa'diyev,
  2015, CC BY-SA 4.0), and Nusratullo Maksum on the 200 somoni banknote of
  2010 (public domain). All six portraits are downloaded into the site's own
  media library (24 files), never hotlinked, and served from
  `/uploads/portraits`.
- **The archive says what each image is.** A new `portrait_note` per entry
  (three languages) states whether it is a photograph, a bust or a depiction
  on a banknote, so nobody is shown a statue while the page claims a photo.
- **Image galleries.** 18 further images were researched and localised: the
  house-museum of Sadriddin Ayni in Samarkand and its study room, the 1968
  USSR commemorative stamp for his 90th birthday, the museum of academician
  B. Ghafurov in Ghafurov town including the painted panel in its hall, the
  monument to Mirzo Tursunzoda in Dushanbe, his grave at the Luchob memorial
  and the Writers' Union building, the Emomali Rahmon photographs of April
  2025 and March 2026, the common grave of N. Maksum and Sh. Shotemur at the
  Novodevichy Cemetery in Moscow, the 200 and 3 somoni banknotes, and the
  Shirinsho Shotemur memorial in Gorno-Badakhshan. Every gallery entry keeps
  its caption in three languages, the licence and a link to the source file.
- **The "Home" button is fixed.** It pointed at `#hero`, which is the
  narrative hero deep inside the home page (the first screen is
  `#information`), so the visitor was dropped into the middle of the page -
  and on an inner page the anchor did not exist at all. "Home" now means the
  top of the portal: from another page it navigates home, on the home page it
  glides back to the first screen. The emblem in the header does the same.
- The importer resolves Wikimedia files through the thumbnail pipeline (1200 px
  instead of multi-megabyte originals) and falls back to `Special:FilePath`
  when the API refuses an anonymous request, so the import survives rate
  limiting.

## v2.35.1 - Heroes archive reduced to the officially titled holders
- Released: 2026-11-12
- Previous: v2.35.0
- The archive of Қаҳрамони Тоҷикистон now lists only the people the state
  itself titled. Eight researched figures were removed from it at the
  client's request: Mumin Qanoat, Kamoliddin Mas'ud Khujandi, Abu Ali ibn
  Sina, Ismail Somoni, Nisar Muhammad Yousafzai, Abulqosim Lahuti,
  Muhammadjon Shakuri and Mahmudhoja Behbudiy.
- The reason is the section itself: «Қаҳрамони Тоҷикистон» is the archive of
  the highest state title, and none of the removed figures holds it. Two of
  them had been flagged for editorial review for exactly that reason
  (Yousafzai — asserted only by English Wikipedia; Lahuti — a Wikipedia
  category error). The six that remain are the ones the state news agency
  itself enumerates, plus Emomali Rahmon, whose title and year are
  confirmed by the official biography of the President.
- The hero grid now shows the six holders (4 state figures, 2 writers); the
  portraits of the removed entries were deleted with them, so no orphaned
  media is left behind.
- The research file `scripts/seed/heroes-research-others.json` was removed
  with the entries, so a re-run of the importer cannot bring them back.
  `scripts/pruneHeroes.mjs` performs the removal and is idempotent.

## v2.35.0 - Fluent cinematic scroll across the whole site
- Released: 2026-11-12
- Previous: v2.34.1
- The cinematic camera is now a site-wide engine instead of a home-page
  effect. `useCinematicScroll` (new, mounted once in `Layout`) drives every
  element that declares itself a stage:
  `data-cinematic-stage="hero"` for the full-bleed home hero,
  `data-cinematic-stage="page"` for the header of every inner page.
- **Inner pages now recede like a filmed shot**: the title block of the
  archive, the biography page, the court page, the news article, "About the
  Court", the leadership page and the sitemap drift back, shrink slightly and
  fade as the content comes up, and they return crisp the moment the page is
  scrolled back to the top.
- Two profiles, so the small page headers stay readable: the hero keeps the
  strong move (58 px lag, 4.2% shrink, 55% fade over 85% of its height),
  the page headers get a gentler one (18 px, 2%, 45% over one header
  height) that completes while the header is still on screen — nothing pops
  back.
- The superseded per-component hook `useCinematicHero` was removed: two
  implementations writing the same transform is exactly the conflict that
  broke the wheel handling in v2.32.0.
- Implementation rules kept in line with the animation budget: one rAF loop
  for the whole document, reads before writes so a frame never thrashes
  layout, `transform` and `opacity` written straight to the element (never
  through React state, never through an inherited CSS variable), `will-change`
  held only while a stage is moving and dropped the moment it settles, and a
  full switch-off for reduced motion, a11y mode, the low-end device tier and
  an open modal.
- The engine re-collects its stages when React replaces a node (the home page
  re-renders with live counters), otherwise it would keep writing to a
  detached element.
- Layout shift on the archive page fixed: the hero grid is filled from the
  API after the first paint, which pushed the footer down and cost 0.42 CLS.
  Skeleton cards now hold the place - CLS 0.00, LCP 126 ms.
- Verified in the browser: home hero (continuous 0 -> 50 px lag, 1.00 -> 0.52
  opacity over the scroll), inner pages (0 -> 9 px, 1.00 -> 0.76 over the
  header height), reduced motion (nothing written at all), Lighthouse
  accessibility 100 / SEO 100 on the archive page.

## v2.34.0 - Historical personalities archive: 14 researched biographies
- Released: 2026-11-11
- Previous: v2.33.1
- **The archive now carries researched biographies with sources.** Fourteen
  personalities were compiled from official and academic sources — AMIIT
  «Khovar» (the state news agency), the archived official biography of the
  President of the Republic, the Institute of Language and Literature named
  after Abuabdullo Rudaki (Academy of Sciences), the archived state broadcaster
  www.cit.tj, and the Law of the Republic of Tajikistan No. 1378 of
  24.02.2017 «On State Awards»:
  - Holders of the state title «Қаҳрамони Тоҷикистон» confirmed by the
    state's own enumeration: Sadriddin Ayni, Bobojon Ghafurov, Mirzo
    Tursunzoda, Emomali Rahmon (the only one whose title and year are
    confirmed by an official government source — president.tj: "Hero of
    Tajikistan (1999)"), Nusratullo Maksum, Shirinsho Shotemur.
  - Outstanding personalities: Nisar Muhammad Yousafzai, Abulqosim Lahuti,
    Muhammadjon Shakuri, Mahmudhoja Behbudiy, Kamol Khujandiy, Abu Ali ibn
    Sina, Ismail Somoni, Mumin Qanoat.
- **No title is asserted without documentary confirmation.** The state
  agency's own list names only six holders. Two figures are explicitly NOT
  marked as heroes: Nisar Muhammad Yousafzai (asserted only by English
  Wikipedia) and Abulqosim Lahuti (present only in a Wikipedia category —
  a categorisation error, contradicted by the title list, the Russian
  category, his own awards list and the state agency). Both are flagged for
  editorial review.
- **Every entry carries its evidence.** Each biography keeps the timeline,
  the sources with their authority level (official / academic / media /
  wikipedia), the confidence level (verified / partial /
  needs-editorial-review) and an editorial note stating exactly what is
  still unconfirmed — the year of Ayni's decree (1996/1997/1998), the date
  of Shotemur's award (27 June vs 9 September 2006), the establishment date
  of the title itself, the birth place of Ghafurov, the birth dates of
  Lahuti, Shakuri and Qanoat.
- **Portraits.** Seven verified historical photographs were downloaded from
  their cited source into `data/uploads/portraits` (Ayni, Tursunzoda, Rahmon,
  Shotemur, Lahuti, Shakuri, Behbudiy). Where no photograph exists
  (Somoni, Ibn Sina, Kamol Khujandiy, Qanoat, Yousafzai) and where only a
  banknote depiction is available (Ghafurov, Maksum), the portrait is left
  empty and the UI shows the gold monogram — no image is invented.
- New importer `scripts/seedHeroesResearch.mjs` with the source data in
  `scripts/seed/heroes-research-*.json` (idempotent, `--dry-run` / `--force`).
- Archive now: 14 personalities, 6 of them titled heroes, 4 categories,
  7 portraits.

## v2.33.1 - Publication detail page fix and local photo library
- Released: 2026-11-11
- Previous: v2.33.0
- **Fixed:** the publication detail page always answered 404. The routes are
  `news/:slug`, `announcements/:slug`, `vacancies/:slug`, `journal/:slug`, but
  the component read the content type from a `type` route parameter that does
  not exist, so `ALLOWED[type]` was undefined and the page rendered the 404
  state. The section is now derived from the path and the API type is mapped
  (`announcements` → `announcement`, `vacancies` → `vacancy`).
- **Local photo library.** The 98 photographs of the imported publications are
  downloaded from the official server into `data/uploads/2026-11` and
  registered in the `media` table (97 files, 18.5 MB; the original URL is kept
  in the media row for attribution). The site no longer hotlinks sud.tj.
  `scripts/importSourceImages.mjs` performs the import idempotently.
- CSP allows `https://sud.tj` in `img-src`/`media-src` for the one photograph
  that could not be downloaded (the page falls back to the original URL).

## v2.33.0 - Official content migration and historical archive
- Released: 2026-11-11
- Previous: v2.32.0
- **Official news migration.** 22 publications collected verbatim from the
  official site https://sud.tj (Tajik tree `/markazi-matbuot/khabarho/<id>/`,
  Russian tree `/ru/press-tsentr/novosti/<id>/`) were imported into the CMS:
  21 news items (11.11.2026 – 11.09.2026) and 1 announcement (results of the
  competition, 19.10.2026). Tajik and Russian bodies are verbatim copies of the
  source pages; the English title and excerpt are editorial translations and
  are marked as pending in `ai_meta` until the full English text is signed off.
  Every imported item keeps its origin: `source_url`, `source_name`,
  `original_date` (the date as printed by the source), `keywords`,
  `seo_title`, `seo_description` and the photo `gallery`.
- **Provenance columns.** `content` gained `source_url`, `source_name`,
  `original_date`, `keywords`, `seo_title`, `seo_description`, `gallery`
  (additive, idempotent migrations applied on boot and by the importer).
- **Historical archive (Қаҳрамонони Тоҷикистон).** New CMS table `heroes`
  (trilingual, with birth/death dates, profession, biography, education,
  career, achievements, contribution, awards, decree, timeline, sources,
  confidence and an editorial note) plus public API `/api/heroes`,
  `/api/heroes/:slug`, `/api/heroes/categories` and admin CRUD
  `/api/admin/heroes`. The six curated personalities of the portal data file
  were migrated into the archive; the curated file stays as the offline
  fallback of the showcase.
- **New pages.** `/heroes` (archive with category filters, "official heroes"
  toggle and search) and `/heroes/:slug` (biography with timeline, sources and
  related personalities). The homepage showcase section now reads the CMS and
  links to the biographies; the main menu gained an archive entry.
- **News page.** Source attribution with a link to the original publication,
  photo gallery and a related-publications block.
- **Search.** The global search covers the archive (`kind: "hero"`).
- **Admin.** New "Герои и архив биографий" section (`/admin/heroes`) with
  create/edit/delete, confidence level and editorial note.
- **Importers.** `scripts/seedOfficialContent.mjs` (news, idempotent,
  `--dry-run` / `--force`, never overwrites an editorial change) and
  `scripts/seedHeroes.mts` (migrates the curated data file into the CMS).

## v2.32.0 - Fluent cinematic scroll
- Released: 2026-10-22
- Previous: v2.31.0
- Wheel scrolling now runs through a critically damped spring (SmoothDamp)
  instead of a plain lerp: the page eases out of the gesture, glides and
  settles without overshooting, and adapts its response to the flick distance.
- One smooth-scroll implementation: the legacy `SmoothScroll` component was
  still mounted in `App` alongside the new hook, so two loops fought for the
  wheel; the public app now uses only `useSmoothScroll` (admin keeps its own).
- Lazy sections that grow the document mid-glide are handled: the queued
  distance is not clamped to the current height, the loop parks at the
  temporary end and a ResizeObserver resumes the same glide into the newly
  mounted content.
- Cinematic pass: stronger hero parallax (58px shift, 4.2% shrink, 55% fade),
  deeper background drift (14% zoom, 108px), a stronger velocity grade with
  subtle letterbox edges, and expo-eased dolly reveals.
- Reduced motion, a11y mode and low-end tier still disable all of it.

## v2.31.0 - Court sites for every district and city court
- Released: 2026-10-22
- Previous: v2.30.1
- Generated one court site for each of the 68 district/city courts from the
  public court tree, using the Sino court layout as the template. Regional
  ("вилоят"), garrison (military) and Supreme Court entries are deliberately
  excluded; `dushanbe` and `sino` keep their hand-written configs.
- Slugs are stable latin ids (`/courts/khorug`, `/courts/varzob`, ...); the
  court map list, the court directory and the JudicialModal "site" button now
  resolve any city/district court by name (folded ӣ/ӯ/ҳ/қ/ғ variants).
- Contacts and leadership blocks hide themselves while a court has no data and
  say so honestly instead of inventing officials or phone numbers; the "old
  website" menu item is hidden when there is no URL.
- Court pages set their own `<title>`, meta description, canonical and
  hreflang via `usePageMeta`; `/sitemap.xml` now lists all 69 court sites.

## v2.30.1 - Scroll jelly: smooth pass
- Released: 2026-10-22
- Previous: v2.30.0
- Fixed the stutter v2.30.0 introduced. Root causes: the `scale` write
  re-rasterized every glass layer with `backdrop-filter` each frame, the
  per-frame CSS custom property was inherited so it invalidated the style
  of the whole subtree, and a velocity impulse per wheel notch drove the
  spring into its clamp and cut its own velocity (a visible tick).
- Now: a low-passed scroll velocity feeds a smooth follow (no spring slam,
  no hard limit), values are written inline as `translate` only (never a
  variable, never `transform`/`scale`), only visible `.site-container`
  blocks are touched, `will-change` is held just for the gesture, and the
  target list is not rebuilt while the set of containers is unchanged.
- Measured in headless Chromium during a sustained wheel scroll: p50 frame
  time matches the effect-off baseline (5.6ms), peak lag ~7px, sub-pixel
  steps, zero leftover inline styles after settling, modals still
  viewport-anchored, reduced motion writes nothing.

## v2.30.0 - Scroll jelly
- Released: 2026-10-22
- Previous: v2.29.0
- `useJellyScroll` (mounted once in `Layout`): every public
  `.site-container` now lags behind the scroll on a spring and settles
  with an elastic overshoot. Peak lag ~9px, sub-percent vertical squash,
  per-block depth variation so neighbouring blocks move out of phase.
- Writes only the independent `translate` / `scale` CSS properties, so it
  composes with Tailwind/Framer/GSAP transforms instead of clobbering
  them, and clears every inline value the moment motion stops (`will-change`
  never sticks, text stays crisp at rest).
- One shared rAF loop driven by scroll deltas; nothing runs while idle.
  Skipped for `prefers-reduced-motion`, visually-impaired mode and
  `data-device-tier="low-end"`; softened on coarse pointers.
- Fixed-position modals are unaffected (they render as siblings of
  `.site-container`, verified viewport-anchored during motion).

## v2.29.0 - Heroes of Tajikistan showcase window [008]
- Released: 2026-10-14
- Previous: v2.28.0
- New homepage finale `Section08Heroes` (`#heroes`, kicker `( 08 )
  [ 008 / 008 ]`): full-bleed showcase window, 6 slides (Ayni, Gafurov,
  Tursunzoda, Rahmon, Makhsum, Shotemur), prev/next + dots + pagination
  01/06 + swipe + keyboard-safe controls, autoplay 9s pausing on
  hover/focus/modal (off under reduced-motion).
- Per-slide serif name (white + gold), title, years; bottom glass card
  with biography tab, excerpt, gold «Муфассал» button opening a full-bio
  modal (decree callout, Esc/backdrop close, aria-modal).
- Content: new `src/data/heroes.ts`, Tajik source verbatim, faithful
  ru/en translations. Portraits resolve to `/images/heroes/<id>.jpg`;
  missing files fall back to a gold monogram — drop the six photos in
  with zero code changes.
- Existing homepage denominators `/ 007` → `/ 008` (6 sections +
  HomePage comments).
- Method: skills `frontend-design` + `ui-component` conventions adapted
  to local tokens (theme-*, glass-*, Silk motion, tap-targets).

## v2.28.0 - Soft display typography: no harsh ink, glass halo headings
- Released: 2026-10-13
- Previous: v2.27.0
- Pure-black `#000000` → soft ink `#1b2436` and pure-white `#ffffff` →
  soft paper `#f5f7fc` (`--text-primary`, `--court-navy`,
  `--data-token-color`, both themes). Solid-surface ratios stay 13-19:1.
- New `.type-glass`: layered blurred halo (bright rim + grounding veil,
  theme-aware vars, never a hard stroke) for large headings over photos.
  Applied to Section01Hero H1, CourtSitePage H1, judmap title H2 —
  replacing `drop-shadow-sm`. Body text untouched (shadows on small type
  hurt legibility, esp. low vision).
- The 4.48 axe finding (textSec on glass-over-photo, light) is addressed
  by backdrop separation via halo instead of darkening the token.
- Root-cause chain closed: live `--text-secondary` is written inline from
  the `glass-light` preset (`cssVars.ts`), not from the stylesheet — preset
  `#1e293b` → `#14223c`, stylesheet synced. Small gold kickers
  (Section06) moved to `--accent-gold-dark` for AA at 12px. axe
  color-contrast: 0 violations both themes (verified by rerun).
- Method: skills `web-typography` (workhorse faces kept: Inter +
  Cormorant, pairing/tokens unchanged) + `ui-tokens`; external articles
  unreachable from this network, user brief kept as primary source.

## v2.27.0 - Silk rollout phase A: homepage sections
- Released: 2026-10-13
- Previous: v2.26.0
- `sheen` + `press-tactile` (+ `relative overflow-hidden` where missing)
  applied to all interactive homepage cards: QuickActionsGrid actions,
  Section05 services, Section02 mission + collegium cards, JudicialNewsHub
  cards, Section06 bank/press rows.
- Static info rows (Section07Contacts) and above-fold hero text left
  untouched — motion only where there is a trigger (microinteractions rule).
- Sections already carrying Reveal staggers (Hero, Mission, NewsHub,
  QuickActions) needed no new choreography.

## v2.26.0 - Silk choreography: unified motion personality for the homepage
- Released: 2026-10-13
- Previous: v2.25.3
- One motion personality (Silk): new `silk-rise` entrance, gold `sheen`
  hover sweep (transform-only pseudo-element), `press-tactile` scale via
  the independent `scale` property (never fights Tailwind translates).
- Hero choreography: header priority-reveal, 3 court cards staggered
  0/100/200ms with sheen + press, connector band IO-fades at 200ms, region
  panels cascade at 90ms steps via existing `index` prop + `jm-enter`.
- Root-cause fix (found by this release's own QA): `dist/server/entry-server.js`
  was stale since Oct 7, so every page SSR'd ancient HTML under fresh client
  bundles — 20+ hydration #418 mismatches and stale visible content (e.g. the
  admin password toggle rendered pre-2.24.0 classes). Full `pnpm run build`
  (client + server) is now part of verification; post-fix console shows
  1 pre-existing note (WASM CSP) instead of 25-31 errors.
- Ticker a11y: removed invalid `role="listitem"` from links (axe
  aria-required-parent critical resolved; `listitem` is not an allowed
  role on links — marquee landmark already labels the region).
- Admin login password toggle: added `aria-label` + `aria-pressed`
  (axe button-name; live-DOM re-verification pending a stale-render
  investigation — fix itself is strictly additive).
- Press tactile on navbar hamburger, judmap menu button and footer map
  pills; footer pills keep existing hover states.
- Global `prefers-reduced-motion` guard kills decorative loops
  (silk-rise, sheen, jm-flow/pulse/enter, ticker, scans). Reveal
  above-fold priority animation (single 0.7s, no loop) intentionally kept.
- Method: skills `frontend-design` + `ui-motion` (Silk seed) +
  `microinteractions` (trigger/rules/feedback scale, one signature
  moment — the supreme-card sheen).
- Tooling: `axe-core` 4.14.0 added as devDependency (verified audit runs
  via Playwright + bypassCSP); no app-architecture change.

## v2.25.3 - Homepage layout diagnostics: navbar wrap, measured audit
- Released: 2026-10-12
- Previous: v2.25.2
- UI-01 lines/markers identified as `DigitalConnectorNetwork` (functional
  circuit viz with active-region dimming, aria-hidden) — kept, contained in
  `.judmap-panel` scrim band; `-my-1` dropped (no negative margins).
- UI-02 connector band measured: 136px desktop / 246px mobile — slim scrim
  strip, no empty-for-decoration area.
- UI-03 region panels measured: tops equal + widths equal on desktop
  (816/1864/1433/1371 heights reflect real court counts, items-start by
  design); single-column stack on mobile — verify-only, no change.
- UI-04 footers in normal flow (`static` + `relative`, no absolute/fixed);
  contrast verified on screenshots — no change.
- UI-05 mobile navbar root-caused by measurement: right cluster 166px vs
  122px reserved → brand content clipped 108px (390px) / 138px (360px).
  Fixed by wrapping navbar to two rows on mobile (`flex-wrap`, brand
  `max-w-full`, actions `ml-auto`); all controls preserved, zero overflow.
- UI-06 glass readability verified both themes; center-card `text-white`
  and hardcoded sky already fixed in v2.25.2.
- UI-07 no horizontal overflow at 1920/1600/1366/768/390/360 dark+light;
  hydration #418/#422 are pre-existing (no Math.random/Date in judmap
  render paths; count unchanged by class-only diff).

## v2.25.2 - Judicial-map hero fixes: connector band, card contrast, header targets
- Released: 2026-10-12
- Previous: v2.25.1
- Connector network wrapped in its own `.judmap-panel` scrim band —
  circuit lines no longer collide with the building photo / portico sign.
- Supreme-card title `text-white` → `text-[var(--jm-text)]` (was unreadable
  on light glass); economic-card hardcoded `#38BDF8` unified to
  `var(--jm-cyan)` so both themes get the correct accent.
- Header controls to 44px targets (search `h-10` → `h-11`, menu button
  `h-10 w-10` → `h-11 w-11`); dropdown hover wash `white/5` → `jm-gold/10`
  so it is visible in light theme too.
- Grid check: top cards already share `cardBase` + `min-h-[118px]` with
  `items-stretch`; region panels keep deliberate `items-start` (variable
  court counts) — no change needed.

## v2.25.1 - Denser court-map card: solid glass well, visible frame
- Released: 2026-10-12
- Previous: v2.25.0
- Footer map well: flat `bg-theme-bg/60` + weak 1px frame replaced with
  `bg-theme-surface`, `border-2 border-theme-borderHover`, stronger blur and
  inner shadow — the card now reads as a card in both themes.
- Map fills strengthened (`--text-muted` 20% → `--text-secondary` 26%,
  strokes 48% → 62%) so regions stay legible on the denser background;
  labels and the Dushanbe dot use `--text-secondary`.

## v2.25.0 - Dedup: single card implementation for portal and admin
- Released: 2026-10-10
- Previous: v2.24.0
- `src/components/ui/Card.tsx` is now a thin wrapper around `AdminCard`
  (same prop API: title / subtitle / headerAction / hoverEffect / className).
  One glass surface, one header layout, one corner accent for both the
  public portal and the admin panel — no more divergent card markup.
- `AdminCard` gained an `as?: 'div' | 'section'` prop so the portal card
  keeps its `<section>` landmark semantics while sharing all styling.
- DB audit: `glass_saturation` / `bg_saturation` keys in
  `site_design_settings` are live (read by `cssVars.ts`, `SiteBuilder`,
  `LiquidGlassKit`) — no dead rows to remove.

## v2.24.0 - Admin glass parity: full tokenisation of admin UI colours
- Released: 2026-10-10
- Previous: v2.23.0
- Every admin surface, input, button, badge, table cell, sidebar item and
  notification now reads from the shared theme tokens (`theme-text`,
  `theme-textSec`, `theme-textMuted`, `theme-bg`, `theme-surface`,
  `theme-border`, `theme-gold`) instead of hardcoded slate/amber hex values.
- Amber accent colours replaced with `theme-gold` across active tabs, status
  badges, focus rings, hover states, avatar gradients, sidebar active items,
  topbar labels, command-palette icons and dashboard section headers.
- Dark-only `bg-[#091124]`/`bg-[#040813]` panels replaced with `theme-surface`
  so they respond to light/dark theme switching.
- AdminBadge `pending`/`pending_review`/`role` variants now use gold-tinted
  token classes that adapt to both themes.
- Demo swatch previews in JudicialSystemVisualEditor (lines 531-532) and the
  dark tree-preview mockup intentionally retain their fixed dark palette —
  they simulate a target render, not live admin chrome.
- Files touched: AdminLogin, AdminSidebar, AdminTopbar, AdminProfileMenu,
  AdminNotificationMenu, CommandPalette, AdminTable, AdminTabs, AdminBadge,
  AdminEmptyState, Dashboard, CourtsManager, AppealsManager, SettingsManager,
  DutyAdminManager, JudicialActsManager, AuditLogViewer, NewsList, NewsEditor,
  JudicialSystemVisualEditor, ShelfBooksManager, MediaLibrary, UsersManager,
  UsefulSitesManager, Slider3DManager, AiDashboard, LivePreviewEngine.

## v2.23.0 - Real interactive map of Tajikistan (GADM ADM1, zero dependencies)
- Released: 2026-10-10 13:23
- Previous: v2.22.0
- The footer placeholder (hand-drawn silhouette + fixed dots) is replaced by
  five true administrative polygons from GADM v4.1 level-1, simplified locally
  (Douglas-Peucker ~0.015 deg, 3191 -> 647 points, ~8.5KB) and stored in
  `src/data/tajikistanGeo.ts` — no tiles, no keys, no network, works offline.
- Units: GBAO, Khatlon, Sughd, RRP and Dushanbe city as a SEPARATE enclave
  polygon (not mixed with RRP). Both select the single `dushanbe_rrp`
  catalog cluster — inventing a split of court counts is forbidden, and the
  mapping is documented in the data file.
- Interaction: hover lift (no geometry jumps), native tooltips with real
  catalog counts (10/27/20/19 from `courts.length`, nothing invented),
  click toggles selection synced both ways with the region list + chips,
  keyboard Enter/Space with gold focus ring, `aria-pressed` states.
- Style: neutral fills, single gold accent for the selected cluster,
  haloed labels, theme-aware via CSS vars; `Границы: GADM` attribution.
- License note: GADM boundaries used with attribution (government,
  non-commercial use).
- QA: `tsc 0`, build 0, smoke 11/11 HTTP 200, Playwright functional
  (5 units, click/keyboard sync, counts), dark+light screenshots, 375px
  clean, console only pre-existing hydration notes.

## v2.22.0 - Homepage refinement: footer composition and map legibility (Phase 2a)
- Released: 2026-10-10 13:04
- Previous: v2.21.0
- Footer-local veil: soft `transparent -> theme-bg/20 -> theme-bg/50`
  gradient behind the columns (plain background layer, no blur) so the
  facade never competes with card text while staying recognizable.
- Four columns unified: all `flex flex-col` with `flex-1` content
  (distributed nav links, growing court list, growing map box, spread
  contact rows) — tops and bottoms align; `gap-*` minimums keep mobile
  stacking tight. Same `p-5`, same gold `text-xs` titles (were `text-2xs`).
- Contacts lightened: 4 dense `glass` rows -> `glass-nest`; even rhythm.
- Map less pale: silhouette stroke 1.2->1.8 at 0.55 + faint gold fill,
  markers filled slate (were near-invisible white 0.08), box min-h 200.
  Real geography stays scheduled for the dedicated map release.
- Readability: directory court links 11px -> 12px; president + marquee
  titles `text-xs`.
- QA: `tsc 0`, build 0, smoke 11/11 HTTP 200, Playwright footer dark+light
  (+ network/courts sections as bonus), 375px no overflow, console only
  pre-existing hydration notes.
- Tooling note: two `<footer>` elements exist in DOM (site footer is the
  last); single-`querySelector` screenshot scripts must target accordingly.
  Page height grows on scroll (lazy mounting) — stepper scrolling for
  bottom captures.

## v2.21.0 - Typography audit: H1 discipline and verified trilingual type
- Released: 2026-10-09 17:04
- Previous: v2.20.0
- Audit: every public page has exactly one H1 (Home hero, About,
  Leadership, ContentDetail, Library, NotFound, Sitemap) — except court
  pages, whose court-name hero was a plain `div`.
- Fix: court hero title is now a valid `h1 > span` (Reveal wrappers switched
  to `as="span" className="block"`, inner divs to block spans — a `div`
  inside `h1` would be invalid HTML). Zero visual change, zero content
  change (all official texts untouched per content-integrity rule).
- Verified: Tajik glyphs ғ/ӣ/ӯ/қ/ҳ/ҷ render correctly (Inter + Cormorant
  cyrillic-ext subsets ship in the bundle — confirmed in build assets).
- Verified matrix 3 languages x 2 themes x desktop/mobile (12 combos):
  exactly one H1 on `/` and `/courts/sino`, no horizontal overflow anywhere
  (including Tajik 375px with long compounds), same layout system in all
  languages. Body text never below 12px in public UI (`text-2xs` only on
  admin labels); `::selection` + global `:focus-visible` already present.
- Court-page console notes: #418 x9 + #422 x1 on `/courts/*` are
  pre-existing data-fetch hydration mismatches (leaders/hearings load
  client-side; SSR renders fallback) — homepage still shows only the known
  4 pre-existing notes. Not introduced by this change (static identical JSX
  both sides).
- QA: `tsc 0`, build 0, smoke 11/11 HTTP 200.

## v2.20.0 - Premium day theme: cool silver-blue glass (Phase 1)
- Released: 2026-10-09 16:48
- Previous: v2.19.3
- Light glass identity: neutral white veils -> cool silver-blue
  (`surfaceGlass` 229,238,251 etc., same alphas) in the `glass-light`
  preset, mirrored into `index.css :root` and `tokens.css` first-paint
  defaults. Dark stays neutral (v2.19.3 stands).
- Light depth: shadows deepened (0.06->0.08, 0.08->0.12, 0.12->0.16,
  glass 0.10->0.14), steel-navy borders, hero pod 0.88 flat white ->
  layered cool gradient (0.90/0.78).
- New shared `.glass-nest` class (subtle veil + blur + highlight, no
  padding/radius of its own, `@supports` fallback) replacing ~50 flat
  `bg-theme-bg/60` / `bg-theme-surface` rows across sections, hubs,
  CourtSitePage, dashboard, search, footer and JudicialModal bodies.
- Flat nodes to glass: `StateDutyCalculator` (opaque `bg-[#f8f9fa]` panel ->
  `glass-panel`, inputs -> `glass-input`, buttons -> `btn-primary` /
  `btn-secondary`, `dark:bg-[#1a2b49]` removed, red/blue boxes translucent),
  Section05 mini-calculator input + reception boxes, CourtSite carousel
  wrapper/tiles/rows/president card, `Section07Contacts` panels now glass on
  mobile too, symbol control pills readable in light (`text-theme-*`,
  gold actives via `text-theme-gold`), modal slate pill + directorate cells.
- Left untouched by design: photo-filled symbol stages (bg invisible),
  gradient heroes, header/footer strips, selection/semantic states
  (emerald box, gold box, tabs), book-cover art, table `<tr>` rows, tiny
  link rows/chips/inputs.
- No DB republish needed: published config is dark-scheme (untouched);
  light comes from the code preset for explicit choices.
- QA: `tsc 0`, build 0, smoke 11/11 HTTP 200, Playwright dark+light
  (hero, services, contacts, bank-acts modal), 375px no overflow, console
  shows only pre-existing hydration #425/#418/#422 + WASM CSP notes.

## v2.19.3 - Neutral glass: hue drift removed in dark mode
- Released: 2026-10-09 13:58
- Previous: v2.19.2
- Problem: dark glass carried a moonlight-blue veil (158,190,240 at 0.13)
  under 180% backdrop saturation, so every surface drifted with the
  photograph — blue over sky, warm over stone. Light was already neutral.
- `glass-dark` preset: the four surface colors are now achromatic white at
  the same alphas (0.11/0.08/0.13/0.18), saturation 180% -> 105%.
  Transparency, blur, gold accents, shadows untouched.
- `index.css` dark block mirrored to the same neutrals (first-paint/SSR
  defaults, no blue flash before the store hydrates).
- Hero pod had its own drift sources outside the preset system: navy-blue
  gradient -> neutral white veil, hardcoded `saturate(180%)` -> 110%
  (light pod 150% -> 110%).
- Critical: the published DB `theme_config_v1` still held the old blue
  values, and the DB config is authoritative for fresh visitors — republished
  via admin API (draft save + site publish, both 200), public endpoint now
  serves neutral surfaces at 105%.
- Left alone: light preset/CSS, gold accents, background field washes
  (atmosphere, not glass), opt-in CMS presets glass-blue/emerald/royal.
- QA: `tsc 0`, build 0, smoke 11/11 HTTP 200, Playwright computed vars in
  both runtime paths (fresh-DB and preset-dark: white 0.13, 105%),
  dark screenshots over sky and building, light unchanged, 375px no overflow.

## v2.19.2 - Unified navbar row and clean light hero pod
- Released: 2026-10-09 13:29
- Previous: v2.19.1
- Navbar right row used four button systems at three heights (44/44/44/44/38):
  the "Мундариҷа" menu trigger was a raw `glass-chip` (38px) next to
  `btn-base` buttons (44px). It now uses `btn-ghost` + `tap-target` with the
  same padding and a 14px icon like its siblings — measured 44px in dark and
  light, open-state gold indication preserved.
- Removed a dead `h-9` override on the sign-in button (the `btn-base`
  `min-height: 44px` already governed the height; no visual change, less
  confusion).
- Theme and accessibility icon buttons (~27px visual) gained `tap-target`:
  visually neutral on desktop, 44px hit area on touch.
- Light-theme hero pod: the gold `::before` orb rendered as a beige stain on
  the near-white pod over a bright sky, so it is now `opacity: 0` in light
  mode only — dark mode keeps the glow.
- Emblem `alt` is language-aware (tj/ru/en) instead of Russian-only.
- Left the `( 0x ) [ 00x / 007 ]` badge numbering untouched: it is a
  consistent system across six section pods, changing one would break it.
- QA: `tsc 0`, build 0, smoke 11/11 HTTP 200, Playwright header geometry
  (dark+light) and screenshots, no horizontal overflow at 375px.

## v2.19.1 - Symmetric card grids and aligned split columns
- Released: 2026-10-09 12:54
- Previous: v2.19.0
- Root cause of the "two parallel universes" look: cards inside grid cells
  were natural-height blocks while their `<Reveal>` wrapper stretched to the
  row, so left/right cards and columns never lined up (e.g. 101px vs 161px in
  one announcement row, a 200px middle card between 220px neighbours).
- Grids now use `auto-rows-fr` + `h-full` cards in regional news,
  official announcements, quick actions ("Что вы хотите сделать?"), judicial
  collegiums and the five e-services portals: every card in a grid is the
  same size, measured 141/141, 161/161, 220/220, 222/222 and 256/256 px.
- Section06 bank/press split re-flowed: both columns share one flex layout
  (`flex-1` content, `flex-1` list, `flex-1` rows, `h-full` cards), so both
  lists start at 2905px, end at 3331px and both footer buttons occupy
  3355-3399px — identical geometry by measurement, not by eye.
- `.btn-outline` was `height: 2.25rem` (36px) against `.btn-base`'s
  `min-height: 44px`, so side-by-side secondary/outline buttons sat 8px out
  of line. It now uses `min-height: 2.75rem`, matching the button system and
  the ≥44px touch-target rule (10 usages, none in tight toolbars).
- QA: `tsc 0`, build 0, smoke 11/11 HTTP 200, Playwright geometry checks
  (grids + Section06 split, dark and light screenshots), no horizontal
  overflow at 375px (scrollWidth 375 = clientWidth 375).

## v2.19.0 - Smooth inertial scrolling across the platform
- Released: 2026-10-07 12:35
- Previous: v2.18.12
- New `<SmoothScroll />` (mounted in both the public app and the admin):
  wheel deltas move a target position and a rAF loop eases the document
  towards it, so a notch glides instead of jumping. The browser stays the
  owner of the real scroll position — no transform hijack — so sticky
  headers, IntersectionObserver reveals, scroll-linked sections, the 30s
  runtime poll and `position: fixed` overlays keep working unchanged.
- Guardrails: `prefers-reduced-motion: reduce` disables the layer (native
  wheel); Ctrl/Cmd+wheel (pinch, viewer zoom) stays native; a wheel event
  over any inner scrollable container (admin panels, library, modals, chat)
  is left to that container; any scroll not caused by the loop (keyboard,
  scrollbar, anchor jump, `scrollIntoView`) synchronises the target
  immediately so a native CSS-smooth animation and ours never fight; every
  write uses `behavior: 'instant'` because `html` carries
  `scroll-behavior: smooth`.
- Existing CSS `scroll-behavior: smooth` keeps anchor navigation soft; the
  two mechanisms are complementary (anchors = CSS, wheel inertia = rAF).
- Playwright QA (Chromium, 9 assertions): easing is gradual (234px of a
  600px notch at 60ms, settled by 900ms), wheels accumulate, programmatic
  jumps are adopted, reduced-motion context scrolls natively (600px at
  60ms), page range 13k px. `tsc 0`, build 0, smoke 11/11 HTTP 200.

## v2.18.12 - Theme preference fix: admin and public site follow the stored light/dark choice
- Released: 2026-10-07 12:05
- Previous: v2.18.11
- Root cause of "the admin turns dark when I enter it from a light site":
  the theme store's `load()` always took the published scheme from
  `/api/design-settings` and ignored the visitor's explicit choice, so any
  navigation (notably `/admin`, which mounts a fresh provider) reset the
  document back to the published dark theme.
- Fix: `load()` now resolves the scheme as "explicit localStorage choice
  wins over the published scheme" — when the preferences agree, or when no
  choice was ever made, the published configuration stays authoritative, so
  the Site Builder keeps owning the default. A scheme is only ever honoured
  with its own full preset (`glass-light`/`glass-dark`), never as a flag on
  the other preset's colours.
- `store.applyPreset()` records the preset's scheme to localStorage, so a
  scheme applied inside the Site Builder gallery survives the next reload
  instead of being reverted by a stale preference.
- The first paint initialises from the stored preference (full preset), so
  a light site no longer flashes dark before the first load.
- Playwright QA (Chromium, 11 assertions): fresh visit stays published-dark;
  toggle→light persists across reload; `/admin` stays light when the site is
  light and follows back to dark; the 30s runtime poll does not revert the
  choice; admin login page renders. Browsers' smoke 11/11 HTTP 200.

## v2.18.11 - Glass-card readability polish: ink shadows applied to every glass surface
- Released: 2026-10-02
- Previous: v2.18.10
- Added a single text-shadow treatment for all hero/glass typography
  (`.glass`, `.glass-card`, `.content-card`, `.liquid-glass-title-pod`)
  via `--glass-ink-shadow`: a soft white halo in light mode, a short dark
  shadow in dark mode. Small matte-glass surfaces now carry every label
  at AA-level contrast against the gradient tint.
- Browsers' screenshot check (Chromium headless): light hero unchanged but
  all body/title text now legible; dark unchanged.

## v2.18.10 - Light-scheme readability fix: toggle swaps the full palette (was dark colors on light background)
- Released: 2026-10-02
- Previous: v2.18.9
- Root cause of the "barely readable on light sections" report: the
  legacy light/dark toggle (Navbar sun/moon) called `store.patch({ scheme:
  newTheme })`, which updated only the scheme flag. CSS variables in
  `<html style>` stayed on the active dark preset, because `validateTheme`
  kept whatever colors the current theme held. Result:
  `data-theme="light"` brand new light pod backgrounds, but
  `--text-primary: #ffffff` and light-grey secondary colours still applied
  via `text-theme-text/text-theme-textSec` — white text on light glass.
- Fix: the toggle now runs `store.applyPreset(scheme === 'light' ?
  'glass-light' : 'glass-dark')`, so the entire design token set (colors,
  surfaces, glass radius, glow) switches with the scheme. Light mode now
  uses `textPrimary: #0b1220`, `textSecondary: #1e293b`,
  `textMuted: #475569`, `bg-primary: #f5f7fb` and the glass-light
  surfaces — readable over the day sky.
- QA: `tsc 0`, builds 0, smoke 11/11, verified in a real browser:
  toggle to light produces `data-theme="light"` + light `--theme-*` tokens,
  title color `rgb(11,18,32)`, description `rgb(30,41,59)`, screenshot
  shows high-contrast dark text on the light building.

## v2.18.9 - Security L-pass (L1–L7): perms, rate limits, CSP, HSTS, failed-login audit, dead code
- Released: 2026-10-02
- Previous: v2.18.8
- **L1** — `GET /api/admin/appeals` now requires `appeals.manage`; the
  handler was returning citizens' full name/phone/email to any logged-in
  role (viewer, reviewer, editor).
- **L2** — `GET /api/admin/settings` → `settings.manage`;
  `GET /api/admin/audit` → `users.manage`; the dashboard's `activity`
  field (last 8 `audit_log` rows) is now only included when the caller
  holds `users.manage`, otherwise `[]`.
- **L3** — `POST /api/duty/history` now behind `dutyLimiter`
  (30 req / 15 min / IP). It previously wrote to `duty_history` with no
  auth and no rate limit (DB spam vector). PoC: 30×201 then 429.
- **L4** — CSP narrowed: `connect-src 'self' ws: wss:` (was `+ https:`)
  and `img-src 'self' data: blob: https://images.unsplash.com
  https://www.google.com` (was `https:` — any origin). The only external
  image hosts actually used are the judicial-modal avatars (unsplash) and
  the admin useful-sites favicons (google s2/favicons); styles still allow
  `unsafe-inline` + Google Fonts for Tailwind. A stored-XSS (M2) payload
  can no longer beacon to arbitrary https origins via `fetch`/img.
- **L5** — failed logins are now written to `audit_log`
  (`action='login_failed'`, `object_title` = attempted email,
  `ip_address` = client IP) with an idempotent ALTER-migration adding
  `object_title`/`ip_address` columns for older DBs and an extended CREATE
  statement for fresh ones.   PoC: bad email/password returns 401 and writes the row
  `{"object_type":"auth","object_title":"brute@example.com","ip_address":"::ffff:127.0.0.1"}`.
  NOTE: the in-memory rate-limit store is per-process (resets on restart,
  not shared between instances) — fine for the single-instance deployment;
  if it is ever scaled out, swap `server/middleware/rateLimit.ts` for a
  Redis-backed limiter (comment documents this).
- **L6** — deleted dead routers `server/routes/public.ts` (never imported)
  and `server/routes/upload.ts` (never mounted; if mounted it would be a
  path-traversal via `?category=` plus an SVG allowlist hole).
- **L7** — `CMS_HSTS=1` set in the local `.env`; verified
  `Strict-Transport-Security: max-age=31536000; includeSubDomains` header
  is emitted (harmless over plain http, active behind TLS). Default remains
  env-gated (`CMS_HSTS=0` to disable).
- QA: `tsc 0`, builds 0, smoke 11/11 (`/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`),
  PoC matrix: admin JWT passes all four gated GETs (200), bad login → 401
  + audit row, duty limiter 429 at #31, fake-upload rejection still 415,
  test artifacts cleaned.

## v2.18.8 - Security M5: dependency updates — 6 advisories to 0 (multer, tiptap, qs, file-type)
- Released: 2026-10-02
- Previous: v2.18.7
- `pnpm audit --prod`: 6 → **0** vulnerabilities.
  - `multer` `2.0.0-rc.4` → `2.4.0`: fixes 5 advisories (3 high: crafted
    multipart field-name DoS, fd leak on aborted uploads, oversized array
    index; moderate: orphaned disk writes; low: fileFilter race) and drops
    the vulnerable `stream-file-type > file-type@16` chain entirely.
  - `@tiptap/*` `3.30.2` → `3.31.4`: high quadratic ReDoS in Markdown
    attribute parsing + `mergeAttributes()` `__proto__` injection.
  - `qs` `6.15.3` → `6.16.0` (via `express > body-parser`): 2 moderate
    DoS advisories.
- Multer 2.4 no longer provides the rc.4-only `detectedMimeType` /
  `originalName` / stream fields, so both upload handlers
  (`/api/admin/media`, `/api/admin/library/upload`) were migrated to the
  standard multer API (`f.buffer`, `f.originalname`) and content sniffing
  was **restored** with direct `file-type@21.3.1` (the patched line) —
  magic-byte detection still gates uploads server-side.
- Removed the dead `pnpm` field from `package.json` (pnpm 11 ignores it;
  `allowBuilds` already lives in `pnpm-workspace.yaml`) — clears the
  warning printed by every pnpm command.
- QA: `tsc 0`, builds 0, smoke 11/11, `pnpm audit --prod` = 0. Live
  upload PoC with a real admin token: `.txt` library → 201, real PNG →
  201 library + 201 media, text disguised as `image/png` → **415**
  (magic sniff rejects client-declared mime). Test artifacts cleaned.

## v2.18.7 - Security M4: opt-in `trust proxy` for correct client IPs behind a reverse proxy
- Released: 2026-10-02
- Previous: v2.18.6
- Express had no `trust proxy` setting: behind nginx/LB every request
  shares the proxy's socket address, so rate limiters (`login`,
  `appeals`, `questionnaire`, AI chat) and `audit.user_ip` keyed on the
  wrong IP — one external client could exhaust a shared limiter for
  everyone.
- Fix: new `TRUST_PROXY` env (documented in `.env.example`, default
  **off**). Accepts hop count (`1`), subnet name (`loopback`,
  `uniquelocal`) or IP list; `0/false/off` keeps the current behaviour.
  Deliberately opt-in: enabling it without a real proxy would let
  clients spoof `X-Forwarded-For` and bypass rate limits.
- QA: `tsc 0`, builds 0, smoke 11/11. PoC (split-brain test):
  default instance — 11 logins with 11 rotating spoofed
  `X-Forwarded-For` values → `401×10 then 429` (spoof ignored, limiter
  counts the real IP); instance started with `TRUST_PROXY=1` on :8788 —
  same 11 requests → `401×11, no 429` (XFF trusted, each spoofed IP is
  its own rate key). Test instance killed, main limiter reset
  (single login → 401).

## v2.18.6 - Security M3: SSRF-proof redirects in server-side fetch
- Released: 2026-10-02
- Previous: v2.18.5
- `fetchCapped` used `redirect: 'follow'` with a pre-fetch host check only
  on the **initial** URL — an allowlisted host (`sud.tj`, `adliya.tj`, …)
  answering `302 http://169.254.169.254/…` or `http://127.0.0.1:8787/…`
  would have been followed by the server (SSRF; `/api/library/pdf` is
  unauthenticated, so unauthenticated SSRF via an open redirect on any
  allowlisted domain).
- Fix (`server/utils/fetch.ts`): redirects are no longer auto-followed.
  Every hop (max 5) is re-validated by `assertSafeTarget` **before** the
  request is sent: protocol http/https, hostname ∈ caller allowlist, and
  DNS resolution public-only (`isPrivateIp` blocks loopback, RFC1918,
  link-local/metadata 169.254/16, CGNAT, multicast/reserved, IPv6
  ULA/link-local/mapped). `allowHosts` is now a required option; all 3
  call sites pass `LIB_PDF_HOSTS`.
- QA: `tsc 0`, builds 0, smoke 11/11, unit matrix (16 private + 4 public
  IPs, allowlist/protocol/DNS/suffix-spoof rejects) PASS; e2e negative —
  direct loopback fetch via `fetchCapped` → `Private address`; live PoC —
  `/api/library/pdf` returns 403 for loopback/metadata/evil-host targets,
  400 for `javascript:`, and **200 via a real 301** (`http://sud.tj/` →
  `https://sud.tj/`, 84 KB) proving manual redirect following works.

## v2.18.5 - Release metadata fix: package.json version restored (v2.18.4 tag shipped stale)
- Released: 2026-10-02
- Previous: v2.18.4
- The published `v2.18.4` tag (commit `a5bb567`) contains a stale
  `package.json` field `version: 2.18.3` — a local tooling glitch during
  that release reverted the version bump between QA and commit. The M2
  sanitizer code itself is intact in the tag; only the metadata field is
  wrong. Published tags are immutable, so the correction ships as a new
  patch release: `package.json` now reads `2.18.5`.
- Process fix: the version is verified three times around the commit
  (after bump, after QA+smoke, and from the committed blob itself before
  tagging) so a silent revert can never be tagged again.
- QA: `tsc 0`, `build:client`, `build:server`, smoke 11/11 paths
  (0 fail).

## v2.18.4 - Security M2: sanitize stored HTML at every write
- Released: 2026-10-02 (tagged; package.json version field stale — fixed in v2.18.5)
- Previous: v2.18.3
- Rich HTML stored in `shelf_books.content*` (public `/library` reader,
  `dangerouslySetInnerHTML`) and `content.body_*` (admin previews) is now
  sanitized **at write time** with a strict allowlist
  (`server/utils/sanitizeHtml.ts`, `sanitize-html`):
  - no script/style/iframe/form/svg/math and no event-handler attributes —
    stored XSS is neutralized even when CSP is off (dev mode /
    `CMS_CSP_MODE=off`), not only when `script-src 'self'` blocks it;
  - no `javascript:`/`data:` on href/src; no class/style attributes
    (blocks overlay/UI-redress markup inside the reader);
  - allowed: p/headings/lists/inline emphasis/blockquote/a/table/img/pre.
- Sanitized on: shelf-book create + PATCH, shelf-book version **rollback**
  (snapshots may predate this release), sync/import from allowlisted
  sources, content create + PATCH (`setRich` for body_*), content version
  rollback. Existing rows verified tag-free and harmless (no migration
  needed).
- QA: `tsc 0`, `build:client`, `build:server`, smoke 200 on `/` `/admin`
  `/api/health` `/api/design-settings` `/api/news` `/api/search`
  `/api/site-sections` `/api/marquee-config` `/api/useful-sites`
  `/sitemap.xml` `/robots.txt`. Live PoC: create/PATCH shelf-book with
  `<script>`/`onerror`/`javascript:`/`<iframe>`/`<svg onload>`/`<form>`
  payload → stored content keeps `<p>/<h2>/<strong>/<a href="https:">`
  and drops every vector (verified via public GET); dirty snapshot
  inserted directly into `shelf_book_versions` → rollback → stored
  sanitized; content `body_ru` sanitized on create and PATCH; all test
  artifacts removed from the DB.
## v2.18.3 - Security M1: strict public contract for /api/ai/chat
- Released: 2026-10-02 (pending tag)
- Previous: v2.18.2
- `/api/ai/chat` stays anonymous (citizens' AI assistant) but is now a
  validated contract instead of a raw LLM proxy (M1 of the white-box
  security audit):
  - `history[].role` must be `user|assistant` — a client-supplied
    `system` role was prompt injection into the model context;
  - `message` required after trim, ≤4000 chars (the modal textarea got
    the matching `maxLength`), history ≤200 turns × ≤8000 chars, only
    the last 40 turns go to the model (bounded token/cost);
  - `conversationId` must match `^[A-Za-z0-9_-]{1,64}$` before it can
    reach the DB; server-generated `new-<ts>` ids still round-trip.
  - invalid payloads → 400 `{"error":"Invalid request"}` before SSE
    headers are sent.
- QA: `tsc 0`, `build:client`, `build:server`, smoke 200 on `/` `/admin`
  `/api/health` `/api/design-settings` `/api/news` `/api/search`
  `/api/site-sections` `/api/marquee-config` `/api/useful-sites`
  `/sitemap.xml` `/robots.txt`; live PoC matrix: empty body, system
  role, path-traversal conversationId, 4500-char message and
  whitespace-only message all 400; valid request 200 SSE with
  citations/token/done events; conversation id reuse 200 and rows
  confirmed in `ai_conversations`/`ai_messages`.
## v2.18.2 - Security H2: require auth + RBAC for AI knowledge indexing
- Released: 2026-10-02 (pending tag)
- Previous: v2.18.1
- `/api/ai/index-knowledge` (was: unauthenticated POST that wrote to
  `knowledge_sources`/`knowledge_chunks` and triggered one embedding call
  per chunk — RAG poisoning + cost/DoS vector; H2 of the white-box
  security audit) now requires a session and `ai.manage`
  (super_admin/admin). `/api/ai/chat` stays public and rate-limited.
- `aiRouter` is mounted after the auth middleware so the guard runs
  before the route handler.
- QA: `tsc 0`, `build:client`, `build:server`, smoke 200 on `/` `/admin`
  `/api/health` `/api/design-settings` `/api/news` `/api/search`
  `/api/site-sections` `/api/marquee-config` `/api/useful-sites`
  `/sitemap.xml` `/robots.txt`; live matrix: anon 401, editor 403,
  super_admin passes guard, chat still public (400 on empty body).
## v2.18.1 - Security H1: remove hardcoded admin credentials
- Released: 2026-10-02 (pending tag)
- Previous: v2.18.0
- `AdminLogin.tsx` no longer prefills the demo email/password — the old
  default password was shipping in the public JS bundle (H1 of the
  white-box security audit). Both fields start empty.
- Local seed password rotated to a 24-char random value (kept in `.env`
  only; `.env` is git-ignored). The live `users` row was re-hashed; the
  old default password no longer authenticates (401).
- QA: `tsc 0`, `build:client`, `build:server`, smoke 200 on `/` `/admin`
  `/api/health` `/api/design-settings` `/api/news` `/api/search`
  `/api/site-sections` `/api/marquee-config` `/api/useful-sites`
  `/sitemap.xml` `/robots.txt`, login 200 (new) / 401 (old),
  `grep` for the old password = 0 in `dist/` and in the source tree.
## v2.18.0 - Courts admin CRUD and self-hosted fonts
- Released: 2026-10-02 13:58
- Previous: v2.17.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.17.0 - Unified Glassmorphism Theme System
- Released: 2026-10-01 17:16
- Previous: v2.16.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.16.0 - Browser audit fixes: SSR hydration restored, CSP-safe theme bootstrap, 17px body, 44px tap targets, heading outline
- Released: 2026-09-30 12:32
- Previous: v2.15.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.15.0 - Theme transition as a CMS setting: variant, direction, blur, on/off, admin preview
- Released: 2026-09-30 09:00
- Previous: v2.14.0
- QA: `tsc 0`, `build:client`, smoke 200 on `/` `/admin` `/api/health`
  `/api/design-settings` `/api/news` `/api/search` `/api/site-sections`
  `/api/marquee-config` `/api/useful-sites` `/sitemap.xml` `/robots.txt`.
## v2.1.0 - Phase 1+2 lock-in - search, sitemap, RBAC, workflow, rate limiting, backup system
- Released: 2026-09-22 16:32

## v2.1.1 - SEC-05 httpOnly cookie auth + CSRF
- Released: 2026-09-23 10:01

## v2.1.2 - SEC-06 CSP enforce, SEC-07 HSTS config, curl.exe removal
- Released: 2026-09-23 10:56

## v2.1.3 - Cleanup dead readers, schema drift doc prep, continuity docs
- Released: 2026-09-23 11:00

## v2.1.4 - CSP report-only in dev, enforce in prod
- Released: 2026-09-23 11:14

## v2.1.5 - Useful links footer ticker
- Released: 2026-09-23 11:23

## v2.1.6 - Scroll glass performance optimization
- Released: 2026-09-23 12:20

## v2.1.7 - Swap sections 001 and 006
- Released: 2026-09-23 12:34

## v2.1.8 - Fix dead menu anchors
- Released: 2026-09-23 12:54

## v2.2.0 - IA and design tokens foundation
- Released: 2026-09-23 13:07

## v2.2.1 - Portal base UI kit
- Released: 2026-09-23 13:29

## v2.2.2 - Global shell navbar footer
- Released: 2026-09-23 13:52

## v2.3.0 - Legal search and repository
- Released: 2026-09-23 14:13

## v2.4.0 - Legal UX remediation
- Released: 2026-09-23 16:24

## v2.5.0 - Global Liquid Glass Premium Ultra
- Released: 2026-09-24 09:18

## v2.5.1 - Clean background cross-browser fallback
- Released: 2026-09-24 10:04

## v2.6.0 - Master liquid glass public admin login unified
- Released: 2026-09-24 10:23

## v2.7.0 - Real site footer liquid glass premium ultra
- Released: 2026-09-24 10:33

## v2.8.0 - Court network page liquid glass redesign
- Released: 2026-09-24 10:48

## v2.8.1 - Footer visual integration light glass
- Released: 2026-09-24 11:05

## v2.9.0 - Site CMS and live visual editor marquee
- Released: 2026-09-24 11:22

## v2.9.1 - Admin synced to public liquid glass
- Released: 2026-09-24 13:42

## v2.9.2 - Restore natural background liquid glass
- Released: 2026-09-24 13:52

## v2.9.3 - Redesign admin login to match public portal
- Released: 2026-09-24 14:13

## v2.9.4 - Finalize global liquid glass managed atmosphere
- Released: 2026-09-24 14:23

## v2.9.6 - sync admin with public liquid glass - one global system
- Released: 2026-09-28 13:36

## v2.9.7 - Release automation - version bump, QA gate, backup, tag, GitHub sync, safe rollback
- Released: 2026-09-28 15:59

## v2.10.0 - Interactive WebGL clouds around the court building via generated sky silhouette masks
- Released: 2026-09-28 17:28

## v2.10.1 - Design foundation - one type system, one palette, readable label sizes
- Released: 2026-09-28 17:55

## v2.10.2 - Component foundation - token-driven buttons and inputs, real focus rings, 11px label floor, Vite watch fix
- Released: 2026-09-28 18:12

## v2.10.3 - Admin and login on shared tokens - replaced 275-line brute-force contrast engine
- Released: 2026-09-29 09:40

## v2.10.4 - Accessibility and state kit - skip link, StateBlock loading/empty/error, semantic form colours
- Released: 2026-09-29 09:46

## v2.10.5 - Wire StateBlock into news and court sections, replace opaque black cards with glass
- Released: 2026-09-29 10:10

## v2.11.0 - Apple-style Liquid Glass material - specular rim, pointer-tracked light, spring press physics, reduced-transparency support
- Released: 2026-09-29 11:51

## v2.11.1 - Everything is glass - .glass IS the liquid material, all 10 surface variants unified, cyan accent removed, rain respects reduced-transparency
- Released: 2026-09-29 12:35

## v2.12.0 - Forms and readability - glass fields, 17px body, readable measure, consistent section headings
- Released: 2026-09-29 14:02

## v2.12.1 - Fix court network layout - min-w-0 columns, wrapping stats, clipped brand, panel overflow
- Released: 2026-09-29 14:15

## v2.12.2 - Remove matrix rain from 17 sections, cap atmospheric haze so the glass material stays readable
- Released: 2026-09-29 14:31

## v2.12.3 - Fix dark-mode vanishing building (broken night mask removed) and make clouds non-interactive - autonomous drift only
- Released: 2026-09-29 15:38

## v2.13.0 - Three-level spacing scale, breakpoint ladder to 1440, section rhythm, action-result-benchmark CTA copy
- Released: 2026-09-29 16:09

## v2.14.0 - Dark-mode clouds via masked veil, Skiper26 theme reveal, service worker and cache tiers
- Released: 2026-09-29 16:57
