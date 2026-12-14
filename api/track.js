// POST /api/track  Records anonymous game events for the private stats page (/stats).
//   { t: "start" }
//   { t: "round", pid: "hul", kind: "valid" | "trap" | "off" | "skip" | "time", text: "what they typed" }
//   { t: "finish", score: 245 }
//   { t: "share" }  { t: "register" }
// Text is only kept for trap and off-list answers, lowercased and cut to 40 characters, so the
// quiz team can spot brands worth adding. No names, IPs or device data are stored.
// Without Redis it returns { live: false } and stores nothing.

const PROMPTS = require("../prompts.json");
const { hasRedis, redis, readBody } = require("./_redis");

const PIDS = new Set(PROMPTS.map((p) => p.id));
const KINDS = new Set(["valid", "trap", "off", "skip", "time"]);
const COUNTERS = { start: "started", share: "shares", register: "register_clicks" };

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const clean = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim().slice(0, 40);

function commandsFor(ev) {
  const { t } = ev || {};
  if (COUNTERS[t]) {
    const c = [["HINCRBY", "bh:stats", COUNTERS[t], 1]];
    if (t === "start") c.push(["HINCRBY", "bh:day:started", today(), 1]);
    return c;
  }
  if (t === "finish") {
    const score = Number(ev.score);
    if (!Number.isInteger(score) || score < 0 || score > 700) return null;
    return [
      ["HINCRBY", "bh:stats", "finished", 1],
      ["HINCRBY", "bh:stats", "score_sum", score],
      ["HINCRBY", "bh:day:finished", today(), 1],
      ["HINCRBY", "bh:scores", String(Math.min(600, Math.floor(score / 100) * 100)), 1],
    ];
  }
  if (t === "round") {
    if (!PIDS.has(ev.pid) || !KINDS.has(ev.kind)) return null;
    const c = [["HINCRBY", `bh:kinds:${ev.pid}`, ev.kind, 1]];
    const text = clean(ev.text);
    if (text && (ev.kind === "off" || ev.kind === "trap")) c.push(["HINCRBY", `bh:${ev.kind}:${ev.pid}`, text, 1]);
    return c;
  }
  return null;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const cmds = commandsFor(await readBody(req));
  if (!cmds) return res.status(400).json({ error: "bad event" });
  if (!hasRedis()) return res.status(200).json({ live: false });
  try {
    await redis(cmds);
    return res.status(200).json({ live: true });
  } catch (e) {
    return res.status(200).json({ live: false });
  }
};
