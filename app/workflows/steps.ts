export async function createUser(email: string) {
  "use step";
  return { id: crypto.randomUUID(), email };
}

export async function sendWelcomeEmail(_email: string) {
  "use step";
  void _email;
  return;
}

export async function sendOneWeekCheckInEmail(_email: string) {
  "use step";
  void _email;
  return;
}
