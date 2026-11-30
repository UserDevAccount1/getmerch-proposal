// Publish files to a GitHub branch through the REST API (no local git needed).
// Uses the active `gh` CLI login. Usage:
//   node scripts/deploy-gh-pages.mjs source   -> push project source to main (Actions builds Pages)
//   node scripts/deploy-gh-pages.mjs          -> npm run build, then push ./out to gh-pages
import { execSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).name;
const sh = (cmd) => execSync(cmd, { cwd: root, encoding: "utf8" }).trim();
// Always publishes as UserDevAccount1 (override with GH_OWNER), whichever gh account is active.
const owner = process.env.GH_OWNER || "UserDevAccount1";
const token = sh(`gh auth token -h github.com -u ${owner}`);
const SOURCE_IGNORE = new Set(["node_modules", ".next", "out", ".git", ".env", ".env.local", "tsconfig.tsbuildinfo", "next-env.d.ts", "AGENTS.md", "CLAUDE.md"]);

async function api(method, path, body) {
  const res = await fetch(`https://api.github.com/repos/${owner}/${REPO}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 404 && method === "GET") return null;
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${await res.text()}`);
  return res.json();
}

function walk(dir, ignore) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (ignore?.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full, ignore));
    else out.push(full);
  }
  return out;
}

async function pushDir(dir, branch, message, ignore) {
  const files = walk(dir, ignore);
  const tree = [];
  for (let i = 0; i < files.length; i += 8) {
    const batch = await Promise.all(files.slice(i, i + 8).map(async (f) => {
      const blob = await api("POST", "/git/blobs", { content: readFileSync(f).toString("base64"), encoding: "base64" });
      return { path: relative(dir, f).split(sep).join("/"), mode: "100644", type: "blob", sha: blob.sha };
    }));
    tree.push(...batch);
  }
  const t = await api("POST", "/git/trees", { tree });
  const ref = await api("GET", `/git/ref/heads/${branch}`);
  const commit = await api("POST", "/git/commits", { message, tree: t.sha, parents: ref ? [ref.object.sha] : [] });
  if (ref) await api("PATCH", `/git/refs/heads/${branch}`, { sha: commit.sha, force: true });
  else await api("POST", "/git/refs", { ref: `refs/heads/${branch}`, sha: commit.sha });
  console.log(`Pushed ${files.length} files to ${owner}/${REPO}@${branch} (${commit.sha.slice(0, 7)})`);
  return commit.sha;
}

const mode = process.argv[2];
if (mode === "source") {
  await pushDir(root, "main", process.argv[3] || "Update proposal deck", SOURCE_IGNORE);
} else {
  execSync("npm run build", { cwd: root, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" }, shell: true });
  await pushDir(join(root, "out"), "gh-pages", "Deploy static site");
  console.log(`Pages: https://${owner.toLowerCase()}.github.io/${REPO}/`);
}
