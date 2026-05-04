import { Receiver } from "@upstash/qstash";

type QueuePayload = {
  email?: string;
  queuedAt?: string;
  source?: string;
};

function getReceiver() {
  const currentSigningKey = process.env.QSTASH_CURRENT_SIGNING_KEY;
  const nextSigningKey = process.env.QSTASH_NEXT_SIGNING_KEY;

  if (!currentSigningKey || !nextSigningKey) {
    return null;
  }

  return new Receiver({
    currentSigningKey,
    nextSigningKey,
  });
}

export async function POST(request: Request) {
  const signature = request.headers.get("upstash-signature");
  const receiver = getReceiver();

  if (!receiver || !signature) {
    return Response.json(
      { ok: false, message: "QStash signing keys/signature missing." },
      { status: 401 },
    );
  }

  const bodyText = await request.text();
  const isValid = await receiver.verify({
    signature,
    body: bodyText,
  });

  if (!isValid) {
    return Response.json(
      { ok: false, message: "Invalid QStash signature." },
      { status: 401 },
    );
  }

  const payload = JSON.parse(bodyText) as QueuePayload;
  console.log("QStash message received", payload);

  return Response.json({
    ok: true,
    message: `Processed queued task for ${payload.email ?? "unknown email"}.`,
    payload,
  });
}
