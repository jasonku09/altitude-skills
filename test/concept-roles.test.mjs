import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * The role-aware tutor (feat/skip-tutor) rests on a handful of sentences in
 * `next-lesson`: partition by server-authored role, never quiz an `exercise`
 * concept, answer questions without status framing, and keep every client
 * mutation off this thin client. Each of those is one careless rewrite away
 * from silently reverting to the always-teach behavior — or worse, from the
 * agent inventing a skip mutation the public client must never perform. These
 * checks pin the load-bearing lines the manual live-session plan
 * (TESTPLAN-skip-tutor.md) verifies behaviorally.
 *
 * The skill is split by mode: SKILL.md carries the mode-neutral method, a
 * mandatory read-gate, and the paid-mode rules in its own "## Paid mode"
 * section (inlined so a paid lesson never needs a file read outside the
 * learner's project); references/free-mode.md carries free mode's binding
 * rules. Every pinned sentence lives in exactly one of those three homes, and
 * the assertions below read the one that owns it.
 */
async function readNextLesson() {
  return readFile(join(repoRoot, "skills/next-lesson/SKILL.md"), "utf8");
}

async function readPaidMode() {
  return paidMode(await readFile(join(repoRoot, "skills/next-lesson/SKILL.md"), "utf8"));
}

/** next-lesson's paid-mode rules: the "## Paid mode" section of its SKILL.md. */
function paidMode(skill) {
  const from = skill.indexOf("\n## Paid mode\n");
  assert.notEqual(from, -1, "next-lesson's SKILL.md has no paid-mode section");
  const to = skill.indexOf("\n## ", from + 1);
  return skill.slice(from + 1, to === -1 ? skill.length : to + 1);
}

async function readFreeMode() {
  return readFile(join(repoRoot, "skills/next-lesson/references/free-mode.md"), "utf8");
}

test("next-lesson partitions task concepts by role and defaults malformed roles to teach", async () => {
  const paid = await readPaidMode();

  assert.match(paid, /partition them into `teach` and `exercise`/);
  // The fallback direction matters: an old envelope must never smuggle
  // untaught material past the method by defaulting to `exercise`.
  assert.match(
    paid,
    /Treat a missing entry, missing role, or unknown role as `teach`/,
    "malformed envelopes must fall back to teaching, never to silent skipping",
  );
  // The role hides provenance by design; the tutor must not reconstruct it.
  assert.match(paid, /never infer or announce which one it was/);
});

test("exercise concepts are used without the teaching apparatus but stay load-bearing", async () => {
  const skill = await readNextLesson();

  assert.match(
    skill,
    /make no conceptual introduction, leave no fill-in scaffold, ask for no prediction, and pose no quiz/,
  );
  assert.match(
    skill,
    /In a mixed step, teach and scaffold only the `teach` concept/,
    "a mixed chunk must keep teaching its teach concepts",
  );
  assert.match(
    skill,
    /Do not drop the exercise concept just because it is not lesson content/,
  );
  // Both quiz surfaces carry the guard: paid Step 2's opening review (in SKILL.md's
  // paid-mode section) and Step 3's opportunistic checks (mode-neutral).
  // Either one alone leaves a door open. Since the 2026-09-17 pedagogy
  // redesign the opening review draws from the server-picked `due_review`
  // alone, which by construction is never one of the task's own concepts,
  // `teach` or `exercise`.
  const paid = await readPaidMode();
  assert.match(
    paid,
    /\*\*The review question comes only from `journey\.current_task\.due_review`\.\*\*/,
  );
  assert.match(
    skill,
    /Never target an `exercise` concept with a quiz question or conversational check/,
  );
});

test("questions about known concepts get full answers without status framing", async () => {
  const skill = await readNextLesson();

  assert.match(skill, /\*\*Answer every question normally\.\*\*/);
  assert.match(
    skill,
    /"since you skipped this" or "you said you know this\."/,
    "the banned framings must be named, or the rule reads as tone advice",
  );
  assert.match(
    skill,
    /Never narrate the concept's status while answering their questions/,
  );
});

test("a prior-knowledge signal is accommodated out loud, never routed to the map, with a session-only grace period", async () => {
  const skill = await readNextLesson();
  const paid = await readPaidMode();

  // Jason, 2026-10-03: "The tutor never suggests marking a concept known on the
  // map." Overnight runs sent 12 map nudges; the learner deferred every one.
  assert.match(skill, /Do not advertise this route before a signal, and never suggest marking a concept known on the map, here or anywhere in a lesson/);
  assert.doesNotMatch(skill, /map suggestion/);
  assert.match(paid, /never suggest marking it known on the map/);
  assert.doesNotMatch(paid, /mark the concept known on `app\.learnaltitude\.com\/map`/);
  // The accommodation is conversational only — the public client never
  // mutates skip/mastery state, and the next envelope is the authority.
  assert.match(
    paid,
    /do not call a mutation endpoint, emit a skip, or claim that their account changed/,
  );
  assert.match(paid, /The conversation is a grace period, not stored state/);
  // Jason, 2026-10-05 (problem 4): only the explicit claim is a signal. The
  // demonstrated-fluency route skipped drills in the runs, so it is gone, and
  // the claim is answered as "familiar": no introduction, one drill that tests it.
  assert.match(
    skill,
    /Respond when the learner explicitly says they already know a concept: it earns the response in your mode file, said out loud, never a silent accommodation\./,
  );
  assert.doesNotMatch(skill, /unprompted fluency/);
  assert.doesNotMatch(skill, /Demonstrated fluency/);
  assert.doesNotMatch(skill, /dictates conventions/);
  assert.match(
    paid,
    /treat the concept as familiar under SKILL\.md's familiarity question: no introduction, and one drill that tests it/,
  );
  assert.doesNotMatch(paid, /put the concept in this session's `exercise` set/);
  assert.doesNotMatch(paid, /absorbing the signal as a mere style preference/);
  assert.doesNotMatch(paid, /A prior-knowledge signal can move a `teach` concept into the session's `exercise` set/);
  // Struggle fallback: both doors, offered once, then normal help. The map
  // door self-conditions on "if they marked it known", so the paragraph stays
  // shared in SKILL.md rather than splitting a pinned sentence across files.
  assert.match(skill, /two-minute refresher, which changes no state/);
  assert.match(skill, /un-marking it at `app\.learnaltitude\.com\/map`/);
  assert.match(
    skill,
    /If they decline both, answer and help normally, then drop the offer for the rest of the session/,
  );
});

test("bounded delegation requires an all-exercise chunk and a diff review, never a quiz", async () => {
  const skill = await readNextLesson();

  assert.match(
    skill,
    /only when \*\*every concept that chunk exercises is in the `exercise` set\*\*/,
  );
  assert.match(
    skill,
    /One `teach` concept puts the whole chunk back under the normal small-step method/,
  );
  // An all-exercise chunk permits delegation; it never mandates it. The
  // headless verification's scenario B watched an all-exercise task get
  // written, staged, and committed by the tutor on turn 1, unprompted.
  assert.match(
    skill,
    /makes delegation \*offerable\*, never automatic/,
    "delegation must wait for the learner's request or acceptance",
  );
  assert.match(
    skill,
    /the learner asks for it or accepts your offer before you write a line/,
  );
  assert.match(
    skill,
    /you review the diff before we commit, like a teammate's PR/,
  );
  // Delegation stops at the working tree. Scenario E2's "Looks fine. Commit
  // it." made the tutor run git commit and author the message itself, one turn
  // after correctly saying the message was the learner's to write.
  assert.match(
    skill,
    /Delegation ends at the working tree: the commit stays learner-owned/,
  );
  assert.match(
    skill,
    /leave the message theirs to write/,
    "a direct imperative must not flip commit ownership to the agent",
  );
  assert.match(
    skill,
    /This is code review, not a quiz, so do not turn it into recall questions/,
  );
  // Substantive review may earn evidence; waving it through must not be
  // punished with a forced quiz — and evidence routing never loses the tag.
  assert.match(
    skill,
    /waving the diff through earns no conversational quiz credit/,
  );
  assert.match(
    skill,
    /concept tags must never be stripped or rerouted/,
  );
});

test("free mode records self-reported prior knowledge with the exact evidence note", async () => {
  const free = await readFreeMode();

  // Step 3 names the accommodation; Step 4 carves the one exception to the
  // no-same-day-`understood` ceiling. Both must quote the note verbatim so
  // graph entries stay greppable across learners.
  const notes = free.match(/`self-reported prior knowledge`/g) ?? [];
  assert.equal(
    notes.length >= 2,
    true,
    "both the Step 3 rule and the Step 4 evidence-ceiling exception must quote the exact note",
  );
  assert.match(free, /this self-report exception applies to no other concept/);
  assert.match(
    free,
    /There is no account mutation or map handoff in standalone free mode/,
  );

  // Free mode answers the claim as "familiar" too, and records it.
  assert.match(
    free,
    /on their word alone, treat the concept as familiar under SKILL\.md's familiarity question: no introduction, and one drill that tests it/,
  );
  assert.doesNotMatch(free, /joins this session's `exercise` set/);
  assert.doesNotMatch(free, /joined this session's `exercise` set/);

  // The copy-paste prompt for non-plugin users carries the same analog: the
  // explicit claim only, answered with one exercise instead of an introduction.
  const prompts = await readFile(join(repoRoot, "PROMPTS.md"), "utf8");
  assert.match(prompts, /record it as understood with the note "self-reported prior knowledge"/);
  assert.match(prompts, /When I\s+tell you I already know a concept, skip its introduction and give me one\s+exercise that tests it instead of two/);
  assert.doesNotMatch(prompts, /unprompted\s+fluency/);
});

test("chat arriving mid-file-watch outranks the watch and is the learner's own words", async () => {
  const skill = await readNextLesson();

  // The watch state made engagement flaky in the headless verification: one
  // run answered fully, one gave only a "watcher's running" nudge, and one
  // quarantined the learner's own chat as an instruction that didn't come
  // from them. The channel distinction is the load-bearing part: file
  // contents can carry text from anywhere, chat is the learner.
  assert.match(
    skill,
    /is the learner speaking, and it outranks the watch/,
  );
  assert.match(
    skill,
    /never a bare "the watcher is running" nudge/,
    "a mid-watch message must get a real answer, not watch-status narration",
  );
  assert.match(
    skill,
    /the chat channel is theirs/,
    "learner chat must never be quarantined as injected instructions",
  );
  // Both post-fix fluency reruns answered a mid-watch signal with exactly the
  // bare-nudge shape; the anti-pattern has to be quoted in the watch text.
  assert.match(
    skill,
    /is the miss, not the response/,
    "the watch paragraph must name the bare watch-nudge as the failure shape",
  );
  assert.match(skill, /Then re-arm the watch/);
});

test("the thin client emits only the existing event vocabulary — no skip or mastery mutations", async () => {
  // Scan both files together (SKILL.md includes the paid-mode section) so no
  // file can smuggle a new emit in.
  const combined = (await readNextLesson()) + (await readFreeMode());

  const emitted = [...combined.matchAll(/altitude emit ([a-z-]+)/g)].map((m) => m[1]);
  assert.equal(emitted.length > 0, true, "the paid evidence path lost its emit commands");
  // Feedback and parked ideas are learner-text claims, never a skip or mastery mutation.
  assert.deepEqual(
    [...new Set(emitted)].sort(),
    ["lesson-feedback", "quiz-moment", "seed-parked", "task-completed"],
    "next-lesson may only emit the pre-existing events plus lesson-feedback and seed-parked; a skip/mastery mutation belongs to the server and the map UI",
  );
});

test("the mode split is wired: read-gate present, paid rules inline, free reference real, moved rules gone", async () => {
  const skill = await readNextLesson();

  // The gate is the whole mechanism: without it the mode rules are dead
  // weight and every session silently runs on the neutral half alone.
  assert.match(skill, /\*\*Before taking another step, read your mode's rules\*\*/);
  assert.match(skill, /in paid mode, the \*\*Paid mode\*\* section at the end of this file/);
  assert.match(skill, /`references\/free-mode\.md`/);
  assert.match(
    skill,
    /proceeding without it silently reverts/,
    "the read-gate must say why, or a future edit will soften it into a suggestion",
  );

  const paid = await readPaidMode();
  const free = await readFreeMode();
  assert.equal(paid.length > 1000, true, "SKILL.md's paid-mode section is missing or gutted");
  assert.equal(free.length > 1000, true, "free-mode.md is missing or gutted");
  assert.equal(skill.endsWith(paid), true, "the paid-mode section closes SKILL.md, after every shared step");

  // Moved markers must not linger in the shared steps, or the split regresses
  // silently into two homes for one rule.
  const shared = skill.slice(0, skill.length - paid.length);
  assert.doesNotMatch(shared, /altitude:generated from your journey/);
  assert.doesNotMatch(shared, /altitude emit/);
  assert.doesNotMatch(shared, /Partition the task's concepts/);
  assert.match(paid, /altitude:generated from your journey/);
  assert.match(paid, /Partition the task's concepts/);
  // Free mode is emit-free by design: session capture is a paid-mode path.
  assert.doesNotMatch(free, /altitude emit/);
});

test("paid rules need no outside file read: paid-mode.md is gone and nothing sends the tutor to it", async () => {
  // The plugin install dir sits outside the learner's project, so a paid
  // lesson that opened a reference file hit a permission prompt at its start
  // (Claude Code auto mode), and a learner who blocked it got a tutor running
  // without its paid rules. Free mode keeps its reference file.
  assert.equal(
    existsSync(join(repoRoot, "skills/next-lesson/references/paid-mode.md")),
    false,
    "references/paid-mode.md came back; its rules belong in SKILL.md's paid-mode section",
  );
  assert.equal(existsSync(join(repoRoot, "skills/next-lesson/references/free-mode.md")), true);
  for (const name of await readdir(join(repoRoot, "skills"))) {
    const text = await readFile(join(repoRoot, "skills", name, "SKILL.md"), "utf8");
    assert.doesNotMatch(text, /paid-mode\.md/, `skills/${name}/SKILL.md still points at paid-mode.md`);
  }
  assert.doesNotMatch(await readFreeMode(), /paid-mode\.md/);
});

test("the plan-materialization spec cannot drift between begin and next-lesson", async () => {
  // The rendering spec is deliberately duplicated — each skill loads
  // standalone at runtime — so nothing but this assertion keeps the two
  // copies of the byte-exact contract from forking.
  const begin = await readFile(join(repoRoot, "skills/begin/SKILL.md"), "utf8");
  const paid = await readPaidMode();

  const spec = (source, name) => {
    const match = source.match(
      /^Create `learning\/` if needed and render the [\s\S]*?nondeterministic data in the file\.$/m,
    );
    assert.notEqual(match, null, `${name} lost its plan-materialization spec block`);
    return match[0];
  };

  // The one sanctioned wording difference: begin, which just created the
  // binding, says "the bound journey"; next-lesson says "the journey".
  assert.equal(
    spec(begin, "skills/begin/SKILL.md").replace(
      "render the bound journey",
      "render the journey",
    ),
    spec(paid, "next-lesson SKILL.md's paid-mode section"),
    "the two copies of the plan-rendering spec must stay identical",
  );
});
