# Ain AlYakeen / أكاديمية الفريدة — Student Management System (Handoff Brief)

Owner: Nourhan (Talent Acquisition Team Leader, Intercom Enterprises, Egypt). Writes Egyptian Arabic / Arabizi. Prefers a warm, casual, sincere tone. Reply in Egyptian Arabic unless she writes English.

## 1. What this is
A mobile-first, RTL Arabic student-management system for **أكاديمية الفريدة للقرآن وعلومه** (dar Ain AlYakeen), used by supervisors and management on phones.
It was built as **single-file HTML artifacts** on claude.ai and now needs to continue in Claude Code (real hosting, Supabase backend).

Two deliverables:
1. **The system** (`system/`): students, cohorts (الدفعات), subjects, attendance, exams/grades, excuses, fees, reports, analytics, year rollover, backup, trash.
2. **The public registration form** (`form/`): students apply online → request lands in Supabase → supervisor approves it inside the system and it becomes a student.

Live artifacts (claude.ai, owner-only for now):
- System: https://claude.ai/artifact/KMDuPoHipZJB6smvGQGARM (slug 949752bf-c5b0-4369-9d04-0627e86c9230, latest version 1796992516-f3a7)
- Form: https://claude.ai/artifact/KLdZexfbQqxk24MaaisqTp (slug 94822907-13c2-4f08-addc-2e4cb7349b13, latest 1796989185-ce85). Contains placeholders `__SB_URL__` / `__SB_KEY__`, so it is NOT yet connected.
- Ain AlYakeen design system artifact (logos, colors, fonts): slug 2d719222-dead-463a-bbd7-5a4aa53439fe

## 2. Build / source layout
Source is split into parts concatenated into one `index.html`:
```
cd system && cat p1.html p1b.js p2a.js p2.js p3.js p4.js p5.js p5b.js p5c.js p5d.js p6.js > index.html
```
- `p1.html` CSS + HTML shell (header, drawer, `#brbar`, `#login`, `#toast`)
- `p1b.js` fonts/base64 assets · `p2a.js` `AY_LOGO` / `AY_LOGO_W` (Ain AlYakeen logo, base64 SVG)
- `p2.js` data model, persistence, scope helpers, codes, migrations
- `p3.js` router/render, students list, student form, `BUILD` string
- `p4.js` student profile · `p5.js` attendance · `p5b.js` analytics
- `p5c.js` undo toast, confirms, global search, home page · `p5d.js` auth, branches, users, transfer
- `p6.js` settings, cohorts, reports (REPS/repData/xlsxBlob/PDF), registration requests import, demo data, printed registration form (`RF_LOGO` = Al-Fareeda PNG)
- Syntax check: `node -e "new Function(require('fs').readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0])"`
- Bump `BUILD='…'` in `p3.js` on each release.
- Tests (`tests/`): `node smoke2.js` (jsdom); Playwright scripts (use `executable_path='/usr/bin/google-chrome'`, `args=['--no-sandbox']`, inject `window.claude={use:async n=>null}`; demo data via `A.demoload()`).

## 3. Architecture notes
- Event delegation: `A` (data-a clicks), `C` (data-c change), `IN` (data-in input). Helpers: `mark(path)`, `bump()`, `render()`, `openModal/closeModal`, `toast`, `ask`, `readForm()`, `SSB`, `ssItem`, `back`.
- Persistence today: claude.ai artifact `db` capability (`S.db`, onSnapshot) with localStorage fallback. `cfg/main` one doc; collections `students`, `sessions`, `excuses`. `mark()` stamps `_rev`. **This must be replaced by Supabase** when moving to Claude Code (see §6).
- Student: `results{subId:{q1,q2,final,resit,noShow,absOk,exc,excWhy}}`, `absEx`, `history[]` (year snapshots), `branchId`, `branchHistory[]`, `code`, `track` full/half, `shift` am/pm/split, `status`, `reqId`.
- Session: `{id,cohortId,subjectId,branchId,date,shift,year,marks,extraIds}`.
- Attendance limits: `att(stid,subId)`, `limOf`, `baseLim`; "near limit" and "over limit" drive home page + reports.
- Reports: `REPS=[key,emoji,name,opts]`, `repData()`; Excel multi-sheet via `xlsxBlob`, PDF via `A.rppdf`. Filters: cohort, term, subject, year (past years from `history[]`).
- Missing-grades rule: a subject counts as having missing grades only after at least one `final`/`resit`/`noShow` exists for it; excludes `subStatus==='absfail'` and `noShow`.

## 4. Features built so far
- Students (codes, status, shift, cohort), quick-add, profile, transfer between branches, global search, undo toast, confirms on risky actions.
- Cohorts + per-branch lecture days (`co.daysBy`), subjects, year plan, year rollover with history snapshots.
- Attendance sessions per branch, excuses, exams/grades, resit, no-show.
- Home page: banner (Islamic star pattern), shortcuts, "today", needs-attention, quick numbers; animations respect reduced-motion.
- Reports: results, attendance, detailed attendance by date, detailed grades by subject, near-limit, monthly management report, branch comparison (🏢 مقارنة الفروع), history by year.
- **Multi-branch (phase 1)**: branches NS مدينة نصر, TG التجمع, DK الدقي, HR الهرم (editable). Codes `NS-26-001` (branch prefix – year – serial, per-branch counter). Branch filter bar. Same years/subjects across branches.
- **Roles / login (client-side, phase 1)**: `S.cfg.users=[{id,name,role:'mgmt'|'sup',branches:[],ph(SHA-256 hash)}]`. Management sees everything; supervisors see only their branches (can be 2) and lose `regform, year, settings, backup, trash`. Lockout 30s after 5 wrong codes. Login disabled until the first management code is created.
- Registration form: now has a required "الفرع" select (taken from `cfg.branches`, published with "نشر الفورم"); import maps `branchName → branchId`; supervisors only see requests for their branches.
- Design: navy `#123869`, green `#39B54A`, Readex Pro + IBM Plex Sans Arabic, no emoji in brand surfaces, never redraw/recolor the Ain AlYakeen logo. Header shows both logos (Ain AlYakeen + Al-Fareeda). Compact controls; inputs stay 16px font to avoid iOS zoom.

## 5. Known limitations
- Branch separation and login are **client-side only** — anyone who can open the data can see all branches. Real isolation needs Supabase Auth + RLS.
- The form artifact is not connected (placeholders). Intake flow uses `sbCall(...)` RPCs defined in `form/setup.sql` (`admin_list`, `admin_set`, `admin_set_config`, `get_form_config`) guarded by an admin password (`cfgS().sbPass`) — to be replaced by real auth.
- Not tested on a real phone; tests are Playwright at 390px + jsdom smoke.
- Optional: mark the ⭐ core subject (e.g. القرآن) in مواد الدار; set a gallery thumbnail.

## 6. What to do next in Claude Code (priority order)
1. **Host** the system and form as real static sites (any static host) with the same single-file build.
2. **Supabase phase 2**: tables for students/sessions/excuses/cfg/branches/users/intake_requests, **Supabase Auth** (one account per supervision team or per person), `profiles(user_id, role, branch_ids[])`, **RLS** so supervisors only read/write rows whose `branch_id` is in their `branch_ids`; management sees all. Replace the `S.db` layer and the hashed-code login; keep the UI and the `A/C/IN` structure.
3. Move intake form to insert-only anon policy (already in `setup.sql`), add `branch` handling server-side, remove the shared admin password RPCs.
4. Data migration: export from the artifact (Settings → Backup) → import script to Supabase.
5. Then: real-device testing, backups schedule, optional WhatsApp reminders for near-limit students.

## 7. Files to put in the Claude Code project folder
```
CLAUDE.md                 (this file)
system/p1.html p1b.js p2a.js p2.js p3.js p4.js p5.js p5b.js p5c.js p5d.js p6.js
system/assets/ay-logo*.svg
form/index.html           (registration form, same file as registration.html)
form/setup.sql            (current Supabase schema for the form)
tests/*.js *.py           (smoke2.js and Playwright scripts)
```
Also give it, from claude.ai: a **backup JSON** of the real data (Settings → Backup) and the Supabase project URL + publishable key (never the service key in front-end code).
