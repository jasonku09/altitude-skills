import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const markdownUnder = (dir) =>
  readdirSync(new URL(`../${dir}/`, import.meta.url), { recursive: true })
    .filter((name) => name.endsWith(".md"))
    .map((name) => `${dir}/${name}`);

/**
 * The website cannot edit a journey's plan, so no tutor may send a learner
 * there to do it. New ideas go to the journey's parking lot through the CLI;
 * plan changes go to support. Advice wording approved verbatim, 2026-12-29.
 */
const ADVICE =
  "Journeys can't be edited on the web. Save new ideas to the journey's parking lot and tell the learner they're there. For changes to the plan itself, point them to support@learnaltitude.com.";

const OLD_MARKER =
  "<!-- altitude:generated from your journey — local edits don't sync; park ideas in a lesson or edit on the web -->";
const MARKER = "<!-- altitude:generated from your journey — local edits don't sync; park ideas in a lesson -->";
const MARKER_PREFIX = "<!-- altitude:generated from your journey";

test("nothing claims a journey's plan can be edited on the web", () => {
  for (const path of [...markdownUnder("skills"), "README.md", "PROMPTS.md"]) {
    const text = read(path);
    assert.doesNotMatch(text, /(?<!can't be )\b(edit|reorder)(ed)? (the journey )?on the web/i, path);
    assert.doesNotMatch(text, /through the web journey/i, path);
  }
});

test("paid plan changes: the approved advice, the parking-lot command, and the side quest", () => {
  const skill = read("skills/next-lesson/SKILL.md");
  const section = skill.slice(skill.indexOf("### Plan changes (paid)"));
  assert.ok(section.includes(ADVICE), "the approved wording, verbatim");
  assert.ok(
    section.includes("`altitude emit seed-parked --stdin --session '<this session's ID>' --task '<the retained task id>'`"),
    "names the command that saves the idea",
  );
  assert.match(section, /JSON object containing `note` through a heredoc with a quoted delimiter \(`<<'EOF'`\)/);
  assert.match(section, /today's one-task side quest instead, teach and close it like any other unplanned lesson/);
});

test("free mode still edits plan.md directly", () => {
  assert.match(read("skills/next-lesson/references/free-mode.md"), /update `plan\.md` yourself so the plan stays the truth/);
});

test("generated plans: both skills write the same marker, and begin recognises old and new ones", () => {
  const markers = (path) => read(path).split("\n").map((line) => line.trim()).filter((line) => line.startsWith(`\`${MARKER_PREFIX} `));
  assert.deepEqual(markers("skills/begin/SKILL.md"), [`\`${MARKER}\``]);
  assert.deepEqual(markers("skills/next-lesson/SKILL.md"), [`\`${MARKER}\``]);

  const begin = read("skills/begin/SKILL.md");
  assert.ok(begin.includes(`Only a plan whose first line starts with \`${MARKER_PREFIX}\` may be refreshed from the server.`));
  assert.ok(begin.includes(`If it exists and its first line does not start with \`${MARKER_PREFIX}\`, stop. Never overwrite or rename it.`));
  for (const marker of [OLD_MARKER, MARKER]) assert.ok(marker.startsWith(MARKER_PREFIX), marker);
});
