import { kv } from "@vercel/kv";

const KEY = "golf-trip-votes";

// Shared vote store. GET returns the whole votes object; POST upserts one person's ballot.
export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const votes = (await kv.get(KEY)) || {};
      return res.status(200).json(votes);
    }
    if (req.method === "POST") {
      const { name, vote } = req.body || {};
      if (!name) return res.status(400).json({ error: "name required" });
      const votes = (await kv.get(KEY)) || {};
      votes[name] = vote;
      await kv.set(KEY, votes);
      return res.status(200).json(votes);
    }
    return res.status(405).json({ error: "method not allowed" });
  } catch (e) {
    return res.status(500).json({ error: "storage error", detail: String(e) });
  }
}
