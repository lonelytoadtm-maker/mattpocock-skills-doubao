// Checks the Doubao adaptation itself: no legacy Claude Code / Codex-only
// mechanics left in skills, every "load the `x` skill" reference resolves to a
// model-invoked skill, and the dependency graph prints for review.
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const skillsRoot = join(root, "skills");
const USER_PREFIX = "【仅用户点名触发】";

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function readFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  const fields = {};
  if (!m) return fields;
  for (const line of m[1].split(/\r?\n/)) {
    if (/^\s/.test(line)) continue;
    const km = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!km) continue;
    fields[km[1]] = km[2].trim().replace(/^"|"$/g, "");
  }
  return fields;
}

const skills = new Map();
for (const file of walk(skillsRoot)) {
  if (!file.endsWith("SKILL.md")) continue;
  const rel = relative(skillsRoot, file).split("\\").join("/");
  const [, dir] = rel.split("/");
  const fields = readFrontmatter(readFileSync(file, "utf8"));
  skills.set(dir, { file, userInvoked: (fields.description || "").startsWith(USER_PREFIX) });
}

const failures = [];
const exempt = (line) => /Doubao|upstream|no Skill tool/i.test(line);

const LEGACY = [
  { re: /Call the Skill tool|call the Skill tool/, label: "Skill tool call", always: true },
  { re: /disable-model-invocation|argument-hint|agents\/openai\.yaml|allow_implicit_invocation/, label: "Claude/Codex-only frontmatter or file", always: false },
  { re: /parallel sub-agents?/i, label: "parallel sub-agent assumption", always: false },
];

for (const file of walk(skillsRoot)) {
  if (!/\.(md|sh|ps1|ya?ml|json)$/i.test(file)) continue;
  const rel = relative(root, file).split("\\").join("/");
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const rule of LEGACY) {
      if (rule.re.test(line) && (rule.always || !exempt(line))) {
        failures.push(`${rel}:${i + 1}: ${rule.label}: ${line.trim().slice(0, 120)}`);
      }
    }
  });
}

// Cross-skill references.
const edges = new Map();
const REF = /load(?:s|ing)?\s+the\s+`([a-z0-9-]+)`\s+skill/gi;
for (const file of walk(skillsRoot)) {
  if (!file.endsWith(".md")) continue;
  const rel = relative(skillsRoot, file).split("\\").join("/");
  const [source] = rel.split("/");
  const text = readFileSync(file, "utf8");
  for (const m of text.matchAll(REF)) {
    const target = m[1];
    const t = skills.get(target);
    if (!t) failures.push(`${rel}: references unknown skill \`${target}\``);
    else if (t.userInvoked) failures.push(`${rel}: loads user-invoked skill \`${target}\` (only model-invoked skills may be loaded)`);
    if (source === "engineering" || source === "productivity") {
      if (!edges.has(rel)) edges.set(rel, new Set());
      edges.get(rel).add(target);
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  console.error(`\n${failures.length} adaptation error(s).`);
  process.exit(1);
}

const userCount = [...skills.values()].filter((s) => s.userInvoked).length;
console.log(`Doubao adaptation checks passed (${skills.size} skills: ${userCount} user-invoked, ${skills.size - userCount} model-invoked).`);
console.log("Cross-skill loads:");
for (const [from, targets] of [...edges.entries()].sort()) {
  console.log(`  ${from.replace(/\/SKILL\.md$/, "")} -> ${[...targets].sort().join(", ")}`);
}