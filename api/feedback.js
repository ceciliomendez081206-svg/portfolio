import { Resend } from "resend";

const MAX_BODY_BYTES = 16 * 1024;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getOptionalString(payload, key, maxLength) {
  const value = payload[key];
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new Error("Invalid input.");

  const trimmed = value.trim();
  if (trimmed.length > maxLength) throw new Error("Invalid input.");
  return trimmed;
}

async function parsePayload(req) {
  const declaredLength = Number(req.headers?.["content-length"]);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    throw new Error("Invalid request body.");
  }

  let payload = req.body;
  if (Buffer.isBuffer(payload)) {
    payload = payload.toString("utf8");
  }

  if (typeof payload === "string") {
    payload = JSON.parse(payload);
  } else if (payload === undefined && typeof req.json === "function") {
    payload = await req.json();
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("Invalid request body.");
  }

  if (Buffer.byteLength(JSON.stringify(payload), "utf8") > MAX_BODY_BYTES) {
    throw new Error("Invalid request body.");
  }

  return payload;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  let payload;
  try {
    payload = await parsePayload(req);
  } catch {
    return res.status(400).json({ error: "Invalid or oversized request body." });
  }

  let name;
  let email;
  let message;
  let subject;
  let type;

  try {
    name = getOptionalString(payload, "name", 100);
    email = getOptionalString(payload, "email", 254);
    message = getOptionalString(payload, "message", 2000);
    if (!message) message = getOptionalString(payload, "feedback", 2000);
    subject = getOptionalString(payload, "subject", 150);
    type = payload.type ?? (subject ? "contact" : "feedback");

    if (email && !EMAIL_PATTERN.test(email)) throw new Error("Invalid input.");
    if (!message) throw new Error("Invalid input.");
    if (type !== "contact" && type !== "feedback") throw new Error("Invalid input.");
    if (payload.website !== undefined && typeof payload.website !== "string") {
      throw new Error("Invalid input.");
    }
    if (payload.website?.trim()) throw new Error("Invalid input.");
  } catch {
    return res.status(400).json({ error: "Please check your submission and try again." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !from || !to) {
    console.error("Email delivery is not configured.");
    return res.status(500).json({ error: "Email delivery is not configured." });
  }

  const safeName = name.replace(/[\r\n]+/g, " ").trim() || "visitor";
  const emailSubject = type === "contact"
    ? `[Portfolio] New contact from ${safeName}`
    : "[Portfolio] New feedback";
  const emailText = [
    `Type: ${type}`,
    `Name: ${name || "Not provided"}`,
    `Email: ${email || "Not provided"}`,
    ...(subject ? [`Subject: ${subject}`] : []),
    "",
    "Message:",
    message,
  ].join("\n");

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to,
      ...(email ? { replyTo: email } : {}),
      subject: emailSubject,
      text: emailText,
    });

    if (error) {
      console.error("Resend email send failed.", {
        name: error.name,
        statusCode: error.statusCode,
      });
      return res.status(500).json({ error: "Unable to send your message right now." });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Resend email send failed.", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return res.status(500).json({ error: "Unable to send your message right now." });
  }
}
