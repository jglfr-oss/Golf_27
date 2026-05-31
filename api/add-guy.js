import { Resend } from "resend";

// Emails the organizer when someone requests to add a guy to the trip.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method not allowed" });

  const { name, requestedBy, note } = req.body || {};
  if (!name) return res.status(400).json({ error: "name required" });

  const to = process.env.ORGANIZER_EMAIL;
  const apiKey = process.env.RESEND_API_KEY;
  if (!to || !apiKey) {
    return res.status(500).json({ error: "email not configured" });
  }

  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      // Use a verified domain once you have one; resend.dev works for testing.
      from: "Golf Trip <onboarding@resend.dev>",
      to,
      subject: `Golf trip: request to add ${name}`,
      text:
        `${requestedBy || "Someone"} wants to add ${name} to the golf trip.\n\n` +
        `Requested by: ${requestedBy || "(not given)"}\n` +
        `Note: ${note || "(none)"}\n`,
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "send failed", detail: String(e) });
  }
}
