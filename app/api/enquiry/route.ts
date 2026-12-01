import { createHash, randomUUID } from "crypto";
import { headers } from "next/headers";
import { listFiles, newFileName, writeFile } from "@/lib/content/store";

// Walkthrough requests from the homepage's Book form. Each one is saved to the
// content store first, so nothing is lost if mail fails, then emailed to the
// inbox the founders share through Resend (the key lives in RESEND_API_KEY).
// The visitor only sees "sent" once Resend has accepted the email.
const TO = process.env.ENQUIRY_TO || "info@selona.ai";
// Resend only sends from a domain verified on its account.
const FROM = process.env.ENQUIRY_FROM || "Selona website <onboarding@resend.dev>";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PER_HOUR = 5;
const HOUR = 3_600_000;

const clip = (v: unknown, max: number) =>
  String(v ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ ok: false }, { status: 400 });
  const enquiry = {
    name: clip(body.name, 120),
    email: clip(body.email, 254),
    role: clip(body.role, 80),
    erp: clip(body.erp, 80),
  };
  if (!enquiry.name || !EMAIL.test(enquiry.email)) return Response.json({ ok: false }, { status: 400 });

  // Five requests an hour from one address; only a hash of the address is kept.
  const ip = ((await headers()).get("x-forwarded-for") || "unknown").split(",")[0].trim();
  const limitFolder = `enquiry-limit/${createHash("sha256").update(ip).digest("hex").slice(0, 16)}`;
  const { files } = await listFiles(limitFolder, PER_HOUR).catch(() => ({ files: [] as { pathname: string }[] }));
  const recent = files.filter(
    (f) => Date.now() - (9999999999999 - Number(f.pathname.split("/").pop()!.slice(0, 13))) < HOUR,
  );
  if (recent.length >= PER_HOUR) return Response.json({ ok: false }, { status: 429 });

  const at = new Date().toISOString();
  const saved = await Promise.all([
    writeFile(newFileName("enquiries"), JSON.stringify({ ...enquiry, at }), "application/json"),
    writeFile(newFileName(limitFolder), "{}", "application/json"),
  ]).then(
    () => true,
    (err) => {
      console.error("enquiry: could not save", err);
      return false;
    },
  );

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("enquiry: RESEND_API_KEY is not set, so the email was not sent");
    return Response.json({ ok: false, saved }, { status: 503 });
  }

  const text = [
    "New walkthrough request from the Selona website.",
    "",
    `Name: ${enquiry.name}`,
    `Work email: ${enquiry.email}`,
    `Role: ${enquiry.role || "Not given"}`,
    `Main ERP: ${enquiry.erp || "Not given"}`,
    `Sent: ${at}`,
    "",
    "Reply to this email to answer them directly.",
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": randomUUID(),
      },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: enquiry.email,
        subject: `Walkthrough request from ${enquiry.name}`,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("enquiry: Resend refused the email", res.status, await res.text().catch(() => ""));
      return Response.json({ ok: false, saved }, { status: 502 });
    }
  } catch (err) {
    console.error("enquiry: could not reach Resend", err);
    return Response.json({ ok: false, saved }, { status: 502 });
  }
  return Response.json({ ok: true });
}
