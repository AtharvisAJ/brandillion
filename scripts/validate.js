// Data checks for prompts.json. Run: node scripts/validate.js
// Uses norm, lev and judge straight from index.html so the checks match the game.
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const root = path.join(__dirname, "..");

const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const grab = (re) => { const m = html.match(re); if (!m) throw new Error("index.html changed: " + re); return m[0]; };
const { norm, lev, judge } = new Function(
  grab(/const norm = [^\n]+/) + "\n" + grab(/function lev\([^\n]+/) + "\n" +
  grab(/function judge\(prompt, raw\)\{[\s\S]*?\n\}/) + "\nreturn { norm, lev, judge };"
)();
const tol = (n) => (n.length >= 10 ? 2 : n.length >= 5 ? 1 : 0);

const P = JSON.parse(fs.readFileSync(path.join(root, "prompts.json"), "utf8"));
let errors = 0, warns = 0;
const err = (m) => { errors++; console.log("  ERROR " + m); };
const warn = (m) => { warns++; console.log("  warn  " + m); };

// 1-4: shape, duplicates, traps, counts
const ids = new Set();
for (const p of P) {
  console.log(`\n[${p.id}] ${p.q}`);
  if (!p.id || !p.q || !Array.isArray(p.a) || p.a.length !== 6 || !p.a.every(Array.isArray) || typeof p.traps !== "object" || !p.traps)
    { err("bad shape"); continue; }
  if (ids.has(p.id)) err("duplicate id " + p.id); ids.add(p.id);
  const seen = new Map(), disps = new Set();
  p.a.forEach((list, t) => list.forEach((e) => {
    const parts = e.split("|");
    if (disps.has(parts[0])) err(`duplicate display name "${parts[0]}"`); disps.add(parts[0]);
    for (const part of parts) {
      const n = norm(part);
      if (!n) { err(`empty alias in "${e}"`); continue; }
      if (seen.has(n) && seen.get(n) !== parts[0]) err(`"${part}" (${parts[0]}) collides with ${seen.get(n)}`);
      seen.set(n, parts[0]);
    }
  }));
  for (const k in p.traps) {
    const g = norm(k);
    if (!g || !p.traps[k]) { err(`empty trap "${k}"`); continue; }
    // Exact match: the trap hides a valid answer. Near match: the trap is checked first, so it
    // stops the wrong answer being fuzzy-accepted as the neighbour. Listed so a human can confirm.
    for (const [n, disp] of seen) {
      const d = lev(g, n);
      if (d === 0) err(`trap "${k}" is a valid answer (${disp})`);
      else if (d <= tol(n)) console.log(`  note  trap "${k}" is within typo range of ${disp}, trap wins on exact input`);
    }
  }
  const c = p.a.map((l) => l.length), total = c.reduce((a, b) => a + b, 0);
  console.log(`  tiers ${c.join(" / ")}  total ${total}  traps ${Object.keys(p.traps).length}`);
  if (c[0] > 6) warn("tier 0 has more than 6 entries");
  if (c[3] + c[4] + c[5] < total / 2) warn("tiers 3 to 5 hold less than half the brands");

  // 5: judge resolves random aliases to the right display name
  const all = [];
  p.a.forEach((l) => l.forEach((e) => { const parts = e.split("|"); parts.forEach((a) => all.push([a, parts[0]])); }));
  for (let i = 0; i < 20 && all.length; i++) {
    const [alias, disp] = all[Math.floor(Math.random() * all.length)];
    const r = judge(p, alias);
    if (r.disp !== disp) err(`judge("${alias}") gave ${r.disp || r.tier}, expected ${disp}`);
  }
}

// Never rename or drop a display name or id that is already committed (Redis keys)
try {
  const old = JSON.parse(execSync("git show HEAD:prompts.json", { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString());
  for (const o of old) {
    const n = P.find((p) => p.id === o.id);
    if (!n) { err(`prompt id "${o.id}" was removed`); continue; }
    const now = new Set(n.a.flat().map((e) => e.split("|")[0]));
    for (const e of o.a.flat()) if (!now.has(e.split("|")[0])) err(`[${o.id}] display name "${e.split("|")[0]}" was renamed or removed`);
  }
} catch (e) { console.log("\n(no git HEAD to compare display names against)"); }

// 6: api/answer.js accepts every display name, rejects aliases. No Redis env so nothing is written.
for (const k of ["KV_REST_API_URL", "KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"]) delete process.env[k];
const handler = require(path.join(root, "api", "answer.js"));
const call = (body) => new Promise((resolve) => {
  const res = { status(s) { this.s = s; return this; }, json(j) { resolve([this.s, j]); }, setHeader() {} };
  handler({ method: "POST", body }, res);
});
(async () => {
  let checked = 0;
  for (const p of P) for (const e of p.a.flat()) {
    const parts = e.split("|");
    const [s, j] = await call({ pid: p.id, key: parts[0] });
    if (s !== 200 || j.live !== false) err(`api rejected [${p.id}] "${parts[0]}"`);
    checked++;
  }
  const [s] = await call({ pid: P[0].id, key: "not a brand at all" });
  if (s !== 400) err("api accepted an unknown answer");
  // 7: api/track.js takes every prompt id without Redis, and rejects bad events.
  const track = require(path.join(root, "api", "track.js"));
  const tcall = (body) => new Promise((resolve) => {
    const res = { status(s) { this.s = s; return this; }, json(j) { resolve([this.s, j]); }, setHeader() {} };
    track({ method: "POST", body }, res);
  });
  for (const p of P) {
    const [ts, tj] = await tcall({ t: "round", pid: p.id, kind: "off", text: "x" });
    if (ts !== 200 || tj.live !== false) err(`track rejected prompt id ${p.id}`);
  }
  for (const bad of [{ t: "nope" }, { t: "round", pid: "nope", kind: "off" }, { t: "finish", score: 701 }]) {
    if ((await tcall(bad))[0] !== 400) err(`track accepted a bad event ${JSON.stringify(bad)}`);
  }
  const brands = P.reduce((s, p) => s + p.a.flat().length, 0);
  console.log(`\n${P.length} prompts, ${brands} brands, api checked ${checked} keys. ${errors} errors, ${warns} warnings.`);
  process.exit(errors ? 1 : 0);
})();
