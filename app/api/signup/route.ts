import { start } from "workflow/api";
import { userSignup } from "@/app/workflows/user-signup";

type SignupBody = {
  email?: string;
};

export async function POST(request: Request) {
  let body: SignupBody;

  try {
    body = (await request.json()) as SignupBody;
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

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return Response.json(
      { ok: false, message: "Please provide a valid email address." },
      { status: 400 },
    );
  }

  const run = await start(userSignup, [email]);

  return Response.json({
    ok: true,
    message: "Signup received. Your workflow is now running.",
    runId: run.runId,
  });
}
