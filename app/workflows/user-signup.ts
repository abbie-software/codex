import { sleep } from "workflow";
import { createUser, sendOneWeekCheckInEmail, sendWelcomeEmail } from "./steps";

export async function userSignup(email: string) {
  "use workflow";

  const user = await createUser(email);
  await sendWelcomeEmail(email);
  await sleep("7 days");
  await sendOneWeekCheckInEmail(email);

  return { userId: user.id, status: "done" };
}
