import { Client } from "@upstash/qstash";

type PublishBody = {
  email?: string;
};

function getBaseUrl() {
  if (process.env.APP_URL) {
    return process.env.APP_URL;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return "http://localhost:3000";
}

export async function POST(request: Request) {
  const token = process.env.QSTASH_TOKEN;
  if (!token) {
    return Response.json(
      { ok: false, message: "Missing QSTASH_TOKEN." },
      { status: 500 },
    );
  }

  let body: PublishBody;
  try {
    body = (await request.json()) as PublishBody;
  } catch {
    return Response.json(
      { ok: false, message: "Invalid request body." },
      { status: 400 },
    );
  }

  const email = body.email?.trim();
  if (!email) {
    return Response.json(
      { ok: false, message: "Email is required." },
      { status: 400 },
    );
  }

  const client = new Client({ token });
  const destinationUrl = `${getBaseUrl()}/api/qstash/consume`;
  const result = await client.publishJSON({
    url: destinationUrl,
    body: {
      email,
      queuedAt: new Date().toISOString(),
      source: "buildershangout-ui",
    },
  });

  return Response.json({
    ok: true,
    message: "Message queued to QStash.",
    messageId: result.messageId,
    destinationUrl,
  });
}
