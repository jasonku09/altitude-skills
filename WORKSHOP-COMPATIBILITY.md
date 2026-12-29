# Versioned paid lesson support

Plugin 0.5.8 executes version-1 server-authored task requirements with CLI 0.8.1
or later. These are compatible artifact versions, not a publication announcement.
Publish both clients and complete integrated acceptance checks before enabling
Intermediate journey creation or switching. This PR does not publish either client.
Plugin 0.5.7 is the already-released hint-ladder version; it does not contain this
lesson support. Keep released-version announcements at verified published versions
until 0.5.8 is actually available.

Plugin 0.6.0 is this branch's pedagogy baseline — learner-written teach lines,
scratch drills, the server-picked due-review question, and the method check-in. It
does not raise the enforced floor: a versioned lesson still requires CLI 0.8.1 or
later and plugin 0.5.8 or later until the server raises it, because minima move only for real compatibility
needs. 0.6.0 expects the server to send `teaching_knobs`, `due_review`, and
`method_checkin` on the journey envelope, and degrades in place when they are
absent — default knobs, no review question, no check-in — so it is safe against an
older server but pointless before the one that serves them is deployed. Its two new
commands, `altitude teaching set` and `altitude emit teaching-checkin`, need CLI
0.9.0; on an older CLI they fail and the skill says the setting or answer could not
be recorded rather than claiming it landed. Publication order for it: deploy the
server that serves those fields, publish CLI 0.9.0, then publish plugin 0.6.0.

Plugin 0.7.0 introduced the native Cursor plugin. For
Cursor, deploy the matching server/schema support and publish CLI 0.10.0 before
publishing the plugin: older CLIs cannot identify Cursor or execute its structured
hooks. `/connect` updates the CLI and registers the exact active plugin root;
run it again after a plugin update and reopen Cursor when setup changes. Existing
pairing is preserved during ordinary updates. The older-CLI watcher
fallback below applies to already-supported hosts and does not make an older CLI
Cursor-compatible. The [transcript-sharing integration](#transcript-sharing-integration)
adds the hook requirements for this release. See [Cursor acceptance](CURSOR-SUPPORT.md)
for tested scope.

Plugin 0.7.0 uses `altitude watch` from CLI 0.10.0 when present and falls back
below it, without raising the enforced floor: CLI 0.8.1 / plugin 0.5.8 until the server raises it. The CLI
owns the baseline, deadline, marker check at arming, work-in-progress saves, and
watcher ownership. The tutor sends the same 180-second windows and four-window
limit, reviews real saves, and keeps the same speech rules: background commands
on hosts that wake the agent on exit, foreground slices elsewhere, no hints in
expiry questions, and chat first. Only a `start` with no result loads
`skills/next-lesson/references/watch-fallback.md`. Under `--json` (which the skill
always passes), no result means stdout has no line that parses as JSON with an
`outcome` field; exit code does not define it. A JSON `ERROR` is a result, handled
as a command failure, never learner evidence or an update requirement.

With no result, `unknown command: watch` or usage text listing no `watch`
establishes an older CLI: use the fallback for the rest of the session without
retrying at each gap. Only this cause gets the single update mention at session
close, never mid-gap: `altitude update` gets a more reliable save-watcher. Any
other no-result failure (permission error, crash, empty output) uses the fallback
for that gap only; try `altitude watch start` again at the next gap, with no update
mention. The lesson never waits for that update. This is not
the paid runtime's `update_required` path. The fallback retains the 0.6.1 shell
mechanics with the current review and speech safeguards. The introduction's
example still uses different material from the gap and always shows a runnable
example of the taught syntax. Publish CLI 0.10.0 before plugin 0.7.0 to make the
command available immediately; older supported CLIs still teach via the fallback.
No server or envelope requirement is added.

Plugin 0.8.0 carries the lesson-shape, drill-evidence, and tutor-fix changes
and adds no floor: the enforced minimum stays CLI 0.8.1 / plugin 0.5.8 until the server raises it.
Three of its emit forms need CLI 0.11.0: `emit --stdin`, `--review`, and
`--drill`. CLI 0.10.0 and older answer `emit --stdin` that `--question` and
`--answer` are required, because they ignore standard input rather than
refusing the option; the tutor then sends the same emit again with the
single-quoted flags. They ignore `--review` and `--drill`, so those answers
arrive as ordinary quiz moments. Publish CLI 0.11.0 before plugin 0.8.0, and
deploy the server that sends `due_review.ask` and records drills before either.

Plugin 0.8.1 is a prose-only patch on 0.8.0: when Begin reads no journey on the
account, it sends the learner to the Journey tab on the Altitude web app, where
the "Build my journey" button builds it, instead of asking them to plan or select
one there. It adds no CLI, server, or envelope requirement and moves no floor, so
it inherits 0.8.0's publication order unchanged.

Plugin 0.9.0 adds the native GitHub Copilot plugin (`.plugin/plugin.json` and
`.github/plugin/marketplace.json`; see the Copilot section below) and moves every
host manifest to 0.9.0 together. For Claude Code, Codex, and Cursor it adds no CLI,
server, or envelope requirement and moves no floor. Copilot needs CLI 0.12.0, the
first CLI that accepts `--agent copilot` and carries `altitude hook-context` and
`altitude question declare`. Publish CLI 0.12.0 and deploy the Copilot-capable server
before plugin 0.9.0, because publishing the plugin makes the Copilot marketplace
entry installable.

Plugin 0.10.0 adds the lesson page bootstrap. The tutor's startup and fallback rules
live in [next-lesson's Step 1](skills/next-lesson/SKILL.md#step-1--orient).
It needs CLI 0.13.0,
the first CLI with `altitude lesson`, and the server that serves
`/api/lesson-page/bundle`. Publishing 0.10.0 itself moves no floor: older CLIs strip `lesson_page` and
older servers never send it, so on either the lesson runs in the terminal exactly
as in 0.9.0, as it does when `lesson open` reports that it can't show a page.
Once CLI 0.13.0 and plugin 0.10.0 are both published, the server raises its lesson
runtime floor (`minimum_cli_version` / `minimum_plugin_version`) to CLI 0.13.0 /
plugin 0.10.0, so older installs get the server's update message at their next
lesson until they update.
Deploy the server that serves `/api/lesson-page/bundle` and publish CLI 0.13.0
before plugin 0.10.0, then raise the server's lesson runtime floor. The server's lesson page switch decides who sees the page.

Plugin 0.10.1 pairs with CLI 0.13.1. With CLI 0.13.1, `altitude emit task-completed` reports whether
Altitude accepted the completion (and names the next task), and `altitude emit lesson-feedback`
records the optional end-of-lesson feedback; the server stops sending `method_checkin`, which
replaces the method check-in. On CLI 0.13.0 the tutor falls back to re-reading the journey and
skips recording feedback silently. Deploy the server (feedback migration included) and publish
CLI 0.13.1 before plugin 0.10.1. Once both are published, the server raises its lesson runtime
floor to CLI 0.13.1 / plugin 0.10.1 (CLI 0.13.1 also carries a fix for stale uploaders after CLI
updates), so older installs get the server's update message at their next lesson until they update.

Plugin 0.10.2 moves no floor and needs no new CLI or server. It moves next-lesson's paid-mode
rules from `references/paid-mode.md` into a **Paid mode** section of `skills/next-lesson/SKILL.md`,
so a paid lesson no longer reads a file outside the learner's project (which hosts like Claude Code's
auto mode put behind a permission prompt). The rules themselves are unchanged.

Plugin 0.10.3 moves no floor and needs no new CLI or server. It fixes Codex hooks on native
Windows, where every hook exited 1: Codex runs `commandWindows` through PowerShell, which left the
cmd-style `%PLUGIN_ROOT%` literal (see **Codex on native Windows** below). Windows installs see
Codex's one-time hook trust review again; macOS/Linux trust is unaffected. Every hook shim now
exits only 0 or 2, so a crashing CLI can no longer surface as a hook failure.

Plugin 0.10.4 moves no floor and needs no new CLI or server. It fixes Cursor on native Windows,
where lessons reported `outside_project` even in a correctly opened folder.
See [Cursor's transport contract](CURSOR-SUPPORT.md#transport-contract) for path
conversion and platform scope, and [its Windows CI coverage](CURSOR-SUPPORT.md#native-windows-workspace-roots-ci)
for verification limits.

Plugin 0.10.5 moves no floor and needs no new CLI. Tutors no longer send learners to the web to
edit their journey: new ideas go to the journey's parking lot with `altitude emit seed-parked --stdin`
(CLI 0.11.0), and plan changes go to support. Deploy the server that adds `seed_parked` notes to the
parking lot before publishing plugin 0.10.5; an older server only shows them on the session timeline.
The generated plan's first line changed too, and `begin` recognises both the old and new versions.

The graded lesson-start review adds no floor either. When `due_review` carries an
`ask`, the tutor asks that kind of question and sends the answer with
`--review <concept-id>` (key `review` under `emit --stdin`) and no verdict, and the
server grades it towards that concept's mastery. It needs the server that sends
`ask` and CLI 0.11.0: CLI 0.10.0 and older strip `ask`, so the tutor sends
no marker, and do not forward `--review`. Either way the answer is an ordinary,
ungraded quiz moment, as before. The publication order is specified above.

Drills add no floor. The tutor sends a drill's prediction with `--drill` (key
`drill` under `emit --stdin`), and the server shows the concept as practised; it
grades and schedules nothing from it. CLI 0.10.0 and older ignore `--drill`, so the
answer is an ordinary quiz moment, as before. The publication order is specified
above.

The following 0.6.1 notes describe the previous release; its shell mechanics now
apply only in that fallback.

Plugin 0.6.1 is a prose-only patch on 0.6.0: a `teach` gap's handover now says what
the gap must do, in words, and never the code that does it (the exact code still
reaches a learner only through hint-ladder rung 3 or the impatience rule). It also moves
the file watch to a background watch on hosts that can run a command in the background
and wake the agent when it exits (Claude Code: Bash `run_in_background`): the tutor starts
the watcher and ends its turn, so the introduction, the handover, and the expiry question
each arrive as the final message of a turn instead of as text before a blocking poll,
which Claude Code did not reliably send. Hosts without that capability (Codex today) keep
the foreground watch. Two more prose rules ride the same patch, both found replaying the
lesson on the models learners use: the introduction's example (and every drill) teaches
the concept on different material than the gap, never the gap's own code under another
name, and the handover never points back at the example as the thing to copy; and the
watch baseline is taken once, when the watch is armed, and carried as a literal into every
later poll chunk and every re-armed watcher, so a save that lands between two commands is
no longer swallowed as the next command's starting point. Two hardenings of those rules
followed from the same replays: the window's deadline is carried as a literal the same way,
so a foreground poll chunk that merely runs out of its tool-timeout slice reports `WAITING`
and is chained silently, and the expiry question is asked only when the carried 3-minute
deadline has passed (a re-armed watcher gets the remainder of its window, never a fresh
3 minutes); the baseline reading also checks that the marker is still in the file, so a save
that beat a slow first reading is reviewed instead of becoming the baseline; the introduction always shows a runnable example of the taught syntax, so
"different material" cannot be read as "no example"; and every server field the tutor teaches
from is named by its exact path in the task output (`journey.teaching_knobs`,
`journey.current_task.due_review`, `journey.current_task.method_checkin`), so a `null` read
from the top level is treated as a wrong path instead of a reason to use the default knobs. It adds no
CLI, server, or envelope requirement and moves no floor, so it inherits 0.6.0's
publication order unchanged and can be published on its own once 0.6.0's
prerequisites are live.

The paid task's requirements override legacy hands-on instructions. The free
standalone method keeps its existing behavior. Server-only planning, pedagogy,
capability judgment, and entitlement remain in the Altitude application.

An update-required response pauses the paid lesson and relays server-authored
update instructions. A bound project without usable requirements waits for a fresh
read; it never silently becomes a free Beginner lesson. Hooks remain fail open.
An old plugin with an old cached plan cannot learn these new rules retroactively;
server completion/evidence validation and rollout sequencing remain required.

Every server-planned lesson requires CLI 0.8.1 or later and plugin 0.5.8 or later until the server raises it,
including historical Beginner tasks whose requirements are null. Those lessons still
execute their existing hands-on method once the client is supported, and their data
and recorded progress are preserved untouched. A client with a known incompatible version
gets explicit update-required copy naming `altitude update`, the plugin update and a
restart of the learner's agent, and that queued progress stays saved and syncs
automatically once both are updated — never an old-client retry without the new
flags, a legacy-client exemption, a silent free or Beginner substitute, or a
compatibility answer borrowed from another concurrent session.

Session affinity is what makes the "no borrowed answer" half of that hold, and it
rests on the host exposing a real session ID, either in the current hook context
or in its environment. Claude Code exposes `CLAUDE_CODE_SESSION_ID`, and Codex
exposes `CODEX_THREAD_ID`. For the other hosts, see the identity guidance in
[Cursor support](CURSOR-SUPPORT.md) and [Copilot support](COPILOT-SUPPORT.md).

The Codex half of that was observed directly, on installed codex-cli 0.153.4 under
a ChatGPT subscription. A fresh `codex exec --ephemeral --ignore-user-config
--disable plugins` run with vetted inline SessionStart and PreToolUse recorder
hooks answered `printenv CODEX_THREAD_ID` with `01a07a1b-f65d-70b2-8f96-abe983b7bdfe`
in the root probe, and in the recorder run both hook payload `session_id` values
matched the command environment's ID `01a07eab-7516-7d70-aeb6-24f7e41c0ae2` exactly
— asserted by `node /tmp/altitude-codex-session-check.teTdfm/check.mjs`, which
passed `{verified:true, command_id_equals_all_hook_ids:true, hook_count:2}`. Read
that for what it is: one build on one platform, not a claim about every Codex
version or OS. `hooks/codex-field-mapping.json` is not the evidence — it maps a
stdin payload field and never names an environment variable. A host that exposes
neither a current hook identity nor a session environment variable cannot identify
its caller and must not use another concurrent session's marker — bound lesson execution pauses there
instead, with the standalone free method, the editor hooks, and every tool
unaffected. The companion CLI recovery change reads an unambiguous current host environment
when a task command omits its ID and prints the exact identity through real hooks.
It never selects the newest session. "bound journeys require a session-ID-exposing
host" remains a documented constraint; a current hook identity satisfies it.
That probe covered session identity and nothing else: no Codex Altitude paid lesson
has been run, so full Codex paid-lesson acceptance stays a release prerequisite. A
session whose identity cannot be read, or does not match the one the hooks report,
pauses the bound lesson rather than borrowing another session's context.

Two expectations land on the CLI in the separate monorepo, because this repo cannot
enforce either. First, `altitude task --json --session <actual ID>` reads the marker
already recorded for that session. Second, running it from a learner's own terminal
— a shell with no plugin and no hooks in it, which is how the stale-copy branch
refreshes a cold copy — must not create, replace, or clear that session's plugin
identity, and must never stand a missing marker in for a present one. The agent must
re-read under the same session afterwards, so a refresh that registered the session
as marker-less would turn that next read into false version evidence.

## Transcript-sharing integration

The transcript-sharing hooks require CLI 0.11.0, which accepts
`altitude hook --transcript-mapping`. Claude Code, Codex, and Cursor pass this flag
on every hook invocation, so an older CLI that rejects it cannot execute those hooks.
The lesson-version floor and save-watcher fallback described above do not
establish compatibility with this new hook argument. Follow the publication
order above; naming the required CLI version does not claim it is published.

When a task envelope includes `notices`, the CLI must also support
`altitude notice ack <id> --session <actual ID>` (CLI 0.11.0), which acknowledges
only once the notice's full text appears in the tutor's own replies in that
session's transcript (each mapping's `assistant_text`). An absent `notices` field
requires no acknowledgement. The server does not send transcript-sharing notices
to Copilot devices; Copilot's transport receipts are separate from this integration.
These notices are separate from the existing `update_notices` handled at lesson
close. The relay instructions live in [begin](skills/begin/SKILL.md) and
[next-lesson](skills/next-lesson/SKILL.md#step-1--orient).

The host-specific rules are owned by the transcript mapping files in `hooks/`:
[Claude Code](hooks/claude-code-transcript-mapping.json),
[Codex](hooks/codex-transcript-mapping.json), and
[Cursor](hooks/cursor-transcript-mapping.json). The companion workshop core owns
their schema, redaction, and transcript lookup implementation.
[`scripts/check-transcript-mappings.mjs`](scripts/check-transcript-mappings.mjs)
checks the mappings and fixtures against that implementation; plugin-only tests
do not establish end-to-end sharing or upload behavior.

## Session recovery change (not published)

The companion monorepo branch `ws/runtime-session-recovery` extends the local CLI
task envelope, leaving the server down-sync contract unchanged. `session_required`
means the current session lacks a usable plugin observation or the running CLI
version cannot be identified;
`requirements_unavailable` means an Intermediate task lacks its server requirements.
Both carry `recovery_message`. Only `supported` permits teaching; neither state
sends the learner through another software update. Known incompatible versions
retain `update_required` and the server's update instructions.

The plugin uses the exact current hook command or the host's own session variable.
If that session's record is missing, its normal hook re-observes the plugin on the
next learner prompt; then the agent retries the same scoped read. Reads do not
create or edit session records. An unresolved recovery pauses and goes to support
instead of repeating updates. Missing lesson requirements get one online reload
and then support, with no fabricated requirements or progress loss.

This source change still needs coordinated CLI/plugin publication with version
bumps. It does not raise the compatibility floor, publish an artifact, or activate
a server flag. Merge it with the pending pedagogy plugin changes before selecting
the release version; old CLIs retain their historical runtime behavior.

Publication is staged, and none of it happens in this PR. The version floor is
enforced by the plugin as well as the server: it lives in the skill markdown, and
agents pull plugin updates from the marketplace automatically while the CLI is a
global npm package the learner updates by hand. So publishing the plugin is itself
an enforcement step, and it is sequenced like one — a learner whose plugin
auto-advances to 0.5.8 while their CLI is still 0.8.0 will be prompted to update
before continuing any bound lesson, Beginner included. The required CLI download
must already be available when that happens.

The order is: publish CLI 0.8.1 and verify it against the server, which starts
sending `learning_runtime` while still accepting older clients; verify plugin 0.5.8
as a release candidate, then publish and verify plugin 0.5.8 in both marketplaces,
which turns on its local minimum when installed. Verify both downloads and
actionable update-required notice delivery before server-side enforcement of the
floor. Advance released-version metadata only after publication is verified.
The agent's update-required notice is sufficient when outdated tools request a
lesson: name `altitude update`, the plugin update and agent restart, and preservation
and automatic retry of queued progress. Separate advance emails or in-app
announcements are not required; neither is a waiting period or user acknowledgment.
Raise compatibility minima only when lesson compatibility needs them, not for every
release. Roll back in the reverse order. Softening the client rules
to shorten the sequence is not an option — restoring an old-client teaching fallback
would reintroduce exactly the silent Beginner downgrade this change removes, so
sequencing is the mitigation, not a weaker refusal.

Progress already captured survives the whole window. Queued events spool locally and
sync the next time Altitude is reached; a rejected emit is reported as unrecorded
rather than queued or synced, and no lesson claims a completion the server did not
accept. A bound project whose client is too old keeps its binding, its generated
plan, and its queued events while it waits for the update.

Rollback is per artifact and needs no data migration. Reverting the plugin one
release — 0.10.0 back to 0.9.0, 0.9.0 back to 0.8.1, 0.8.1 back to 0.8.0, 0.8.0 back to 0.7.0, 0.7.0 back to 0.6.1, 0.6.1 back to 0.6.0, 0.6.0 back to 0.5.8, or 0.5.8 back to 0.5.7 — restores the previous
instructions with the binding and plan intact; reverting the CLI to the last
published build restores the previous envelope, and the server keeps accepting
version-less claims until enforcement is enabled. Roll enforcement back
first, then the clients. Nothing in this change publishes a client, deploys a server,
or enables enforcement.

Before release, exercise current/old CLI and plugin combinations, offline warm and
cold caches, an active lesson whose journey revision changes, and a real agent
session using server-authored fixture requirements. Automated markdown checks
alone do not establish that an agent follows the lesson correctly.

September 7 verification, against the instructions as they stood at 70d6d6a — the
pre-rebase commit on the old 0.5.6 base, which this branch does not contain; its
rebased counterpart here is ceafe02. 68 repository tests passed. Two real Claude Code 2.1.263
sessions used the built CLI 0.8.1 and this plugin with an isolated loopback fixture
backend. Both elicited a decision, let AI implement the entire small module, asked
for an actual-code trace and prediction, and ran a Node behavioral check. The final
session delivered two quizzes and one completion with the original task/revision,
no automatic gate credit, and verbatim scripted learner answers. Tutor question
strings still normalized formatting/contractions; do not mistake model-authored
claims for exact transcript capture or server-validated mastery. No production
Altitude account, provider API key, deployment, or client publication was involved.

Review commits after 70d6d6a changed behavior those sessions cannot speak for, and
each of the following remains unexercised by a real agent session: the rebase onto
the released 0.5.7 main, so the merged tree — whose hint-ladder, fast-forward offer,
and watch text now share next-lesson's SKILL.md and paid-mode.md with these rules —
has never run as a whole; both emit templates now carrying `--task` and
`--plan-revision`; learner text moved into single quotes; the supported-client
floor, now plugin 0.5.8 until the server raises it, and its update-required routing replacing the previous
free-mode fallback; the version-evidence versus reach-failure split that decides
which of those a learner is told; the per-shell session reference; and the later
review fixes — the not-connected branch for a bound folder on an unpaired computer,
the install command for a missing `altitude`, the restart and queued-progress lines
in the agent's own update-required wording, and session IDs dictated bare in `cmd`.
Repository tests pin those sentences, but a markdown assertion is not an agent
following them; rerun the live scratch sessions before release and treat the
September 7 results as evidence about the older text only.


## Wrong-folder lessons (not published)

A learner whose agent was opened in `~/Projects` ran `/begin`, which created and
bound `~/Projects/stitch` and then taught the first lesson from the parent chat.
The hooks reported the parent folder, so session capture never attached to the
project and every quiz save was refused. Two changes follow.

`/begin` no longer continues into the first lesson. It binds the folder, writes
the plan, gives a tutor-authored welcome and journey walkthrough, and then either
tells the learner to type next lesson in the same chat (when the chat was opened
in the journey folder) or gives host-specific steps to open that folder in a new
chat. A journey already under way still continues into the lesson from `/begin`,
but only when the same folder check passes.

The companion monorepo change adds the `outside_project` value to the local CLI's
`learning_runtime.status`, with a `recovery_message` naming the journey folder,
when the session's hooks report a folder other than the bound project. Both
entry points pause on it, relay the message with the reopen steps, emit no
evidence, and never fall back to free mode; `/begin` treats it as expected right
after creating a new folder. Older CLIs that never report it keep their existing
behavior.
A follow-up CLI change also reports `outside_project` when the chat and the
command run in a parent folder of a linked project. There `binding` is null,
because the parent is not linked, and `recovery_message` alone names the journey
folder; both skills check the status before any null-binding route, so that read
never becomes free mode, a fresh `/begin` bind, or a subfolder search. When the
tutor cannot tell which surface of its host it is in, the reopen steps give each
of that host's surfaces in one short line instead of a generic line. This adds no floor and needs no version bump of its own; it ships with
the next coordinated plugin release.

## Local recovery acceptance, 2026-09-18

A real Claude Code 2.1.276 session loaded this plugin worktree and the companion
built CLI against a localhost Beginner fixture. A test wrapper removed only the
scratch session's plugin observation before its first lesson read. The agent got
`session_required`, followed recovery guidance, and requested a new learner prompt
without issuing updates or manual hooks. The second real prompt hook restored the
observation, and the same session read returned `supported`. No lesson completion
was emitted. This demonstrates recovery, not a diagnosis of the reporting learner's machine or a
production/marketplace upgrade test.

The CLI matrix also checked explicit matching, omitted/empty with a current Claude
host ID, omitted with a Codex host ID, explicit wrong ID, no identity, and ambiguous
host IDs. Codex environment cases are process fixtures, not a real Codex session.
The server and scratch flusher were stopped. Raw evidence lives at
`~/.cache/altitude-runtime-recovery/` (including `REPORT.md`, results and matrix);
the harness is `~/.cache/altitude-runtime-recovery/reproduce.py`. The two-turn test
passed again after the final CLI changes.

## Codex on native Windows

Codex reads `commandWindows` from `hooks/codex.json` on Windows (since Codex
0.131.0) and runs it through the session's shell: `pwsh -NoProfile -Command`, or
Windows PowerShell 5.1 when pwsh 7 is absent, and `cmd /C` only when Codex has no
session shell (openai/codex `rust-v0.163.0`, `core/src/session/mod.rs`
`build_hooks_config` and `hooks/src/engine/command_runner.rs`). It is not a cmd
command line. The old `%PLUGIN_ROOT%` form was cmd syntax that PowerShell left
literal, so every Windows hook exited 1 before the shim loaded.

The Windows command is now a `node -e` bootstrap that reads the plugin root from the
`PLUGIN_ROOT` environment variable (which Codex sets for every plugin hook), imports
`bin/altitude-codex-hook.mjs` and calls `main(<action>)`. The command text contains
no `$`, `%`, `!`, `^`, backtick or inner double quote, so pwsh 7, PowerShell 5.1 and
cmd all parse it the same way, and the plugin path never goes through a shell. Codex
also replaces `${PLUGIN_ROOT}` in the command text (since 0.126.0), but that pastes
the raw path into the command, where PowerShell would still expand a `$name` or a
backtick inside it. Once the shim is running, it starts the workshop CLI with
`shell: false`, using the npm package's JavaScript entry point (`bin/altitude-cli.mjs`,
which the Cursor and Copilot adapters share). It no longer runs `altitude.cmd`
through cmd. A CLI that cannot be found is reported on stderr and the hook exits 0.

Codex hashes the platform's own command for hook trust, so this change brings back
the one-time hook review for Windows installs only. macOS and Linux keep their
trust. This was checked with real Codex 0.163.0 on GitHub's `windows-latest`
runners (Node LTS, current, and the image's own Node), using `codex exec` against
a local mock model. The runs covered pwsh 7 and PowerShell 5.1, with a plain
profile, a profile path containing a space, and the profile `C:\Users\O'Neil
$HOME %OS% x`. All 54 SessionStart, UserPromptSubmit and Stop hook lines reported
`Completed`, every hook and CLI process exited 0, and the CLI wrote no new
diagnostics. A separate emulation of Codex's own process launch, including the
`cmd /C` fallback, passed all 270 cases:
<https://github.com/jasonku09/altitude-skills/actions/runs/39091988000>.

Ongoing pull-request coverage and failure reproduction are documented in
[Windows Codex hooks check](ci/windows-codex-hooks/README.md).

## Cursor implementation (unreleased)

The native Cursor manifest shares this release's skill bodies and version string,
but Cursor support is not established by the existing Claude/Codex version floor.
It requires the matching Cursor-capable server and Altitude CLI (`--output json`,
`--delivery prompt-context`, `--stop-policy defer-to-prompt`,
`after-assistant-response`, and exact session lookup).
Old CLI failures leave editor tools usable and do not claim session or question
capture. Native prompt context was observed on Cursor desktop 3.21.16 and terminal
2026.09.18-9a7762b; the full lesson and operating-system matrix still needs acceptance. See
[CURSOR-SUPPORT.md](CURSOR-SUPPORT.md) for the protocol and verification matrix.

## Copilot implementation

The `.plugin/plugin.json` manifest and `.github/plugin/marketplace.json` select the shared skills and isolated Copilot hook adapter. Plugin 0.9.0 is the first release that includes Copilot. A matching CLI (0.12.0 or later) and server with `--agent copilot` are required; the older floor for existing hosts does not establish Copilot compatibility. See [Copilot support](COPILOT-SUPPORT.md) for transport checks, exact-generation completion evidence, and outstanding native acceptance.
