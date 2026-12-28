// Validates every SKILL.md's Doubao frontmatter. No third-party dependencies.
// Doubao reads `name` and `description` from the YAML frontmatter; this repo
// keeps only those keys (plus `metadata` on pr) and encodes "user-invoked" as
// the 【仅用户点名触发】 prefix on `description`.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative, basename } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const skillsRoot = join(root, "skills");
const EXPECTED_BUCKETS = { engineering: 20, productivity: 7 };
const EXPECTED_USER_INVOKED = 16;
const EXPECTED_MODEL_INVOKED = 11;
const USER_PREFIX = "【仅用户点名触发】";
const ALLOWED_KEYS = new Set(["name", "description", "metadata"]);
const FORBIDDEN_KEYS = [
  "disable-model-invocation",
  "argument-hint",
  "allowed-tools",
  "user-invocable",
  "model",
  "context",
  "agent",
];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return null;
  const fields = {};
  const keys = [];
  for (const line of m[1].split(/\r?\n/)) {
    if (/^\s/.test(line) || line.trim() === "") continue;
    const km = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!km) continue;
    keys.push(km[1]);
    let value = km[2].trim();
    if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) {
      value = value.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    }
    fields[km[1]] = value;
  }
  return { fields, keys };
}

const failures = [];
const allFiles = walk(skillsRoot);

// 1. No Claude Code / Codex-only files under skills/.
for (const f of allFiles) {
  const rel = relative(root, f).split("\\").join("/");
  if (rel.includes("/agents/openai.yaml") || basename(f) === "openai.yaml") {
    failures.push(`${rel}: Codex-only agents/openai.yaml must not be shipped`);
  }
}

// 2. Buckets and counts.
const bucketDirs = readdirSync(skillsRoot, { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name)
  .sort();
const expectedBuckets = Object.keys(EXPECTED_BUCKETS).sort();
if (JSON.stringify(bucketDirs) !== JSON.stringify(expectedBuckets)) {
  failures.push(`skills/ buckets are [${bucketDirs.join(", ")}], expected [${expectedBuckets.join(", ")}]`);
}

let userInvoked = 0;
let modelInvoked = 0;
const names = new Map();

for (const bucket of bucketDirs) {
  const bucketDir = join(skillsRoot, bucket);
  if (!existsSync(join(bucketDir, "README.md"))) {
    failures.push(`skills/${bucket}/README.md is missing`);
  }
  const dirs = readdirSync(bucketDir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
  if (EXPECTED_BUCKETS[bucket] !== undefined && dirs.length !== EXPECTED_BUCKETS[bucket]) {
    failures.push(`skills/${bucket}: ${dirs.length} skills found, expected ${EXPECTED_BUCKETS[bucket]}`);
  }
  for (const dir of dirs) {
    const skillDir = join(bucketDir, dir);
    const skillFile = join(skillDir, "SKILL.md");
    const rel = `skills/${bucket}/${dir}/SKILL.md`;
    if (!existsSync(skillFile) || !statSync(skillFile).isFile()) {
      failures.push(`${rel}: missing`);
      continue;
    }
    const parsed = parseFrontmatter(readFileSync(skillFile, "utf8"));
    if (!parsed) {
      failures.push(`${rel}: no frontmatter block`);
      continue;
    }
    const { fields, keys } = parsed;
    for (const key of keys) {
      if (!ALLOWED_KEYS.has(key)) failures.push(`${rel}: unexpected frontmatter key \`${key}\``);
      if (FORBIDDEN_KEYS.includes(key)) failures.push(`${rel}: forbidden harness key \`${key}\``);
    }
    if (!fields.name || fields.name.trim() === "") failures.push(`${rel}: missing \`name\``);
    else if (fields.name !== dir) failures.push(`${rel}: name \`${fields.name}\` does not match folder \`${dir}\``);
    if (!fields.description || fields.description.trim() === "") failures.push(`${rel}: missing \`description\``);
    const isUser = (fields.description || "").startsWith(USER_PREFIX);
    if (isUser) userInvoked += 1;
    else modelInvoked += 1;
    if (names.has(dir)) failures.push(`${rel}: duplicate skill name \`${dir}\``);
    names.set(dir, { bucket, userInvoked: isUser, description: fields.description || "" });

    // Bucket README must link the skill's SKILL.md.
    const bucketReadme = readFileSync(join(bucketDir, "README.md"), "utf8");
    if (!bucketReadme.includes(`(./${dir}/SKILL.md)`)) {
      failures.push(`skills/${bucket}/README.md: does not link ./${dir}/SKILL.md`);
    }
    // Root README must name the skill.
    const rootReadme = readFileSync(join(root, "README.md"), "utf8");
    if (!rootReadme.includes("`" + dir + "`")) {
      failures.push(`README.md: does not list skill \`${dir}\``);
    }
  }
}

if (userInvoked !== EXPECTED_USER_INVOKED) {
  failures.push(`user-invoked skills: ${userInvoked} found, expected ${EXPECTED_USER_INVOKED} (description starts with ${USER_PREFIX})`);
}
if (modelInvoked !== EXPECTED_MODEL_INVOKED) {
  failures.push(`model-invoked skills: ${modelInvoked} found, expected ${EXPECTED_MODEL_INVOKED}`);
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  console.error(`\n${failures.length} frontmatter error(s).`);
  process.exit(1);
}
console.log(`All ${names.size} SKILL.md frontmatter files are valid (user-invoked: ${userInvoked}, model-invoked: ${modelInvoked}).`);