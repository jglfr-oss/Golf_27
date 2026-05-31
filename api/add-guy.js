import { Resend } from "resend";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method not allowed" });

  const { name, requestedBy, note } = req.body || {};
  if (!name) return res.status(400).json({ error: "name required" });

  const to = process.env.ORGANIZER_EMAIL;
  const apiKey = process.env.RESEND_API_KEY;
  if (!to || !apiKey) return res.status(500).json({ error: "email not configured" });

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: "onboarding@resend.dev",
      to,
      subject: `Golf trip: request to add ${name}`,
      text:
        `${requestedBy || "Someone"} wants to add ${name} to the golf trip.\n\n` +
        `Requested by: ${requestedBy || "(not given)"}\n` +
        `Note: ${note || "(none)"}\n`,
    });
    if (error) {
      console.error("Resend rejected:", error);
      return res.status(502).json({ error: "resend rejected", detail: error });
    }
    return res.status(200).json({ ok: true, id: data?.id });
  } catch (e) {
    console.error("send threw:", e);
    return res.status(500).json({ error: "send failed", detail: String(e) });
  }
}
