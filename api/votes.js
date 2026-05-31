import { Redis } from "@upstash/redis";

function findEnv(suffix, excludeReadOnly) {
  const k = Object.keys(process.env).find((key) => {
    if (excludeReadOnly && key.includes("READ_ONLY")) return false;
    return key === suffix || key.endsWith("_" + suffix);
  });
  return k ? process.env[k] : undefined;
}

const redis = new Redis({
  url: findEnv("KV_REST_API_URL"),
  token: findEnv("KV_REST_API_TOKEN", true),
});

const KEY = "golf-trip-votes";

export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const votes = (await redis.get(KEY)) || {};
      return res.status(200).json(votes);
    }
    if (req.method === "POST") {
      const { name, vote } = req.body || {};
      if (!name) return res.status(400).json({ error: "name required" });
      const votes = (await redis.get(KEY)) || {};
      votes[name] = vote;
      await redis.set(KEY, votes);
      return res.status(200).json(votes);
    }
    return res.status(405).json({ error: "method not allowed" });
  } catch (e) {
    return res.status(500).json({ error: "storage error", detail: String(e) });
  }
}
