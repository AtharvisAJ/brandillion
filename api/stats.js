// GET /api/stats  with header  x-stats-key: <STATS_KEY>
// Returns everything the private /stats page shows. Set STATS_KEY in Vercel env vars to turn it on.
// Without STATS_KEY it is off (404). Without Redis it returns { live: false }.

const crypto = require("crypto");
const PROMPTS = require("../prompts.json");
const { hasRedis, redis } = require("./_redis");

const KEY = process.env.STATS_KEY || "";

function same(a, b) {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}
// Upstash returns HGETALL as a flat [field, value, field, value] array.
function hash(r) {
  const o = {}, a = (r && r.result) || [];
  for (let i = 0; i < a.length; i += 2) o[a[i]] = Number(a[i + 1]);
  return o;
}
const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  if (!KEY) return res.status(404).json({ error: "Stats are off. Set STATS_KEY in Vercel env vars." });
  if (!same(req.headers["x-stats-key"] || "", KEY)) return res.status(401).json({ error: "Wrong password" });
  if (!hasRedis()) return res.status(200).json({ live: false });

  const head = ["bh:stats", "bh:day:started", "bh:day:finished", "bh:scores", "bh:totals"];
  const per = ["counts", "kinds", "off", "trap"];
  const cmds = head.map((k) => ["HGETALL", k]);
  for (const p of PROMPTS) for (const k of per) cmds.push(["HGETALL", `bh:${k}:${p.id}`]);

  try {
    const out = await redis(cmds);
    const [stats, started, finished, scores, totals] = out.slice(0, head.length).map(hash);
    const prompts = PROMPTS.map((p, i) => {
      const [counts, kinds, off, trap] = out.slice(head.length + i * per.length, head.length + (i + 1) * per.length).map(hash);
      return {
        id: p.id, q: p.q,
        answers: totals[p.id] || 0,
        rounds: Object.values(kinds).reduce((s, v) => s + v, 0),
        kinds,
        top: top(counts, 10),
        off: top(off, 25),
        trap: top(trap, 10),
      };
    });
    return res.status(200).json({ live: true, stats, days: { started, finished }, scores, prompts });
  } catch (e) {
    return res.status(200).json({ live: false, error: "Could not read Redis" });
  }
};
