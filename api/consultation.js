const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json"
};

function clean(value, max = 500) {
  return String(value || "").trim().slice(0, max);
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}

export default async function handler(request, response) {
  if (request.method === "OPTIONS") {
    return response.status(204).setHeader("Access-Control-Allow-Origin", "*").end();
  }

  if (request.method !== "POST") {
    return response.status(405).setHeader("Allow", "POST, OPTIONS").json({ ok: false, error: "Method not allowed." });
  }

  const body = typeof request.body === "string" ? JSON.parse(request.body || "{}") : (request.body || {});

  if (clean(body.website)) {
    return response.status(200).setHeader("Access-Control-Allow-Origin", "*").json({ ok: true });
  }

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const phone = clean(body.phone, 80);
  const preferredContact = clean(body.preferredContact, 40);
  const note = clean(body.note, 600);

  if (!name || !email || !phone || !preferredContact || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response.status(400).setHeader("Access-Control-Allow-Origin", "*").json({ ok: false, error: "Please complete the required fields." });
  }

  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM || !process.env.CONSULTATION_TO) {
    console.error("Consultation form environment variables are not configured.");
    return response.status(500).setHeader("Access-Control-Allow-Origin", "*").json({ ok: false, error: "The consultation form is temporarily unavailable. Please call the practice." });
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);
  const safePreferredContact = escapeHtml(preferredContact);
  const safeNote = escapeHtml(note || "No note provided.");

  const payload = {
    from: process.env.RESEND_FROM,
    to: [process.env.CONSULTATION_TO],
    reply_to: email,
    subject: "New Lakes Therapy consultation request",
    text: [
      "New consultation request",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Preferred contact: ${preferredContact}`,
      `Note: ${note || "No note provided."}`
    ].join("\n"),
    html: `<h2>New consultation request</h2><p><strong>Name</strong><br>${safeName}</p><p><strong>Email</strong><br>${safeEmail}</p><p><strong>Phone</strong><br>${safePhone}</p><p><strong>Preferred contact</strong><br>${safePreferredContact}</p><p><strong>Note</strong><br>${safeNote}</p><p style="color:#666">This request was submitted through the Lakes Therapy website. It is not an emergency or a substitute for clinical intake.</p>`
  };

  try {
    const resend = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!resend.ok) {
      console.error("Resend returned", resend.status, await resend.text());
      return response.status(502).setHeader("Access-Control-Allow-Origin", "*").json({ ok: false, error: "The consultation request could not be sent. Please call the practice." });
    }

    return response.status(200).setHeader("Access-Control-Allow-Origin", "*").json({ ok: true });
  } catch (error) {
    console.error("Consultation form error", error);
    return response.status(500).setHeader("Access-Control-Allow-Origin", "*").json({ ok: false, error: "The consultation request could not be sent. Please call the practice." });
  }
}
