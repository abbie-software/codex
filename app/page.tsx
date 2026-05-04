"use client";

import { FormEvent, useState } from "react";

type SignupResponse = {
  ok: boolean;
  message: string;
  runId?: string;
};

type QueueResponse = {
  ok: boolean;
  message: string;
  messageId?: string;
  destinationUrl?: string;
};

export default function Home() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [queueLoading, setQueueLoading] = useState(false);
  const [result, setResult] = useState<SignupResponse | null>(null);
  const [queueResult, setQueueResult] = useState<QueueResponse | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const payload = (await response.json()) as SignupResponse;
      setResult(payload);
    } catch {
      setResult({
        ok: false,
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function onQueueClick() {
    setQueueLoading(true);
    setQueueResult(null);

    try {
      const response = await fetch("/api/qstash/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const payload = (await response.json()) as QueueResponse;
      setQueueResult(payload);
    } catch {
      setQueueResult({
        ok: false,
        message: "Failed to queue message to QStash.",
      });
    } finally {
      setQueueLoading(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Builder&apos;s Hangout</h1>
      <p className="mt-2 text-sm text-gray-500">
        Join the waitlist with Workflow, and enqueue a test task to QStash.
      </p>

      <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
        <label className="text-sm font-medium" htmlFor="email">
          Email address
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="rounded-md border border-gray-300 bg-transparent px-3 py-2 outline-none ring-blue-500 focus:ring-2"
          placeholder="you@example.com"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-60 dark:bg-white dark:text-black"
        >
          {loading ? "Submitting..." : "Join waitlist"}
        </button>
        <button
          type="button"
          disabled={queueLoading || !email}
          onClick={onQueueClick}
          className="rounded-md border border-gray-400 px-4 py-2 text-sm font-medium disabled:opacity-60"
        >
          {queueLoading ? "Queueing..." : "Send test task to QStash"}
        </button>
      </form>

      {result ? (
        <div
          className={`mt-6 rounded-md border px-4 py-3 text-sm ${
            result.ok ? "border-green-400 text-green-600" : "border-red-400 text-red-500"
          }`}
        >
          <p>{result.message}</p>
          {result.runId ? <p className="mt-1 text-xs">Run ID: {result.runId}</p> : null}
        </div>
      ) : null}

      {queueResult ? (
        <div
          className={`mt-3 rounded-md border px-4 py-3 text-sm ${
            queueResult.ok ? "border-green-400 text-green-600" : "border-red-400 text-red-500"
          }`}
        >
          <p>{queueResult.message}</p>
          {queueResult.messageId ? (
            <p className="mt-1 text-xs">QStash Message ID: {queueResult.messageId}</p>
          ) : null}
        </div>
      ) : null}
    </main>
  );
}
