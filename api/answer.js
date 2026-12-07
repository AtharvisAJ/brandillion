// POST /api/answer  { pid: "hul", key: "Surf Excel" }
// Records one valid answer and returns live counts for rarity scoring.
// Works with Vercel's Upstash Redis integration (KV_REST_API_* or UPSTASH_REDIS_REST_* env vars).
// If no database is configured it returns { live: false } and the game falls back to curated tiers.

const PROMPTS = require("../prompts.json");

const VALID = {};
for (const p of PROMPTS) {
  VALID[p.id] = new Set(p.a.flat().map((e) => e.split("|")[0]));
}

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(commands) {
  const r = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!r.ok) throw new Error(`redis ${r.status}`);
  return r.json();
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return Promise.resolve(req.body);
  if (typeof req.body === "string") {
    try { return Promise.resolve(JSON.parse(req.body)); } catch { return Promise.resolve({}); }
  }
  return new Promise((resolve) => {
    let d = "";
    req.on("data", (c) => (d += c));
    req.on("end", () => { try { resolve(JSON.parse(d || "{}")); } catch { resolve({}); } });
  });
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const { pid, key } = await readBody(req);
  if (!VALID[pid] || !VALID[pid].has(key)) return res.status(400).json({ error: "unknown answer" });
  if (!URL_ || !TOKEN) return res.status(200).json({ live: false });

  try {
    const out = await redis([
      ["HINCRBY", `bh:counts:${pid}`, key, 1],
      ["HINCRBY", "bh:totals", pid, 1],
    ]);
    const count = Number(out[0].result);
    const total = Number(out[1].result);
    return res.status(200).json({ live: true, count, total });
  } catch (e) {
    return res.status(200).json({ live: false });
  }
};
