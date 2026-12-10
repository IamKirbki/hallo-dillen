"use client";

import { useActionState, useState } from "react";
import { sayHello, type HelloState } from "./actions";

const LABELS: Record<number, string> = {
  1: "barely a breath",
  2: "polite nod",
  3: "nod + eyebrows",
  4: "beige",
  5: "beige deluxe",
  6: "golden retriever",
  7: "two golden retrievers",
  8: "neighbors notified",
  9: "car alarms",
  10: "tectonic",
  11: "WAR CRIME",
};

export function HelloForm() {
  const [state, action, pending] = useActionState<HelloState, FormData>(
    sayHello,
    { status: "idle" },
  );
  const [intensity, setIntensity] = useState(6);

  return (
    <div className="space-y-4">
      <form
        action={action}
        className="space-y-4 rounded-2xl border-4 border-black bg-yellow-300 p-6 text-black shadow-[8px_8px_0_0_#000]"
      >
        <label className="block">
          <span className="text-sm font-black uppercase tracking-wider">
            Your name (for the permanent record. Yes, permanent.)
          </span>
          <input
            name="greeter"
            maxLength={40}
            required
            placeholder="e.g. Some Guy Who Should Be Working"
            className="mt-1 w-full rounded-lg border-2 border-black bg-white px-3 py-2 font-mono outline-none focus:bg-pink-100"
          />
        </label>

        <label className="block">
          <span className="text-sm font-black uppercase tracking-wider">
            Your hello
          </span>
          <textarea
            name="message"
            maxLength={200}
            required
            rows={2}
            defaultValue="Hallo Dillen"
            className="mt-1 w-full resize-none rounded-lg border-2 border-black bg-white px-3 py-2 font-mono outline-none focus:bg-pink-100"
          />
        </label>

        <label className="block">
          <span className="flex justify-between text-sm font-black uppercase tracking-wider">
            <span>Hello intensity</span>
            <span className={intensity === 11 ? "animate-pulse text-red-600" : ""}>
              {intensity}/11 · {LABELS[intensity]}
            </span>
          </span>
          <input
            type="range"
            name="intensity"
            min={1}
            max={11}
            value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
            className="mt-2 w-full accent-black"
          />
        </label>

        <button
          disabled={pending}
          className="w-full rounded-xl border-4 border-black bg-pink-500 px-4 py-3 text-xl font-black uppercase text-white shadow-[4px_4px_0_0_#000] transition active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-60"
          style={{
            transform: `rotate(${(intensity - 6) * 0.4}deg)`,
          }}
        >
          {pending
            ? "Committing transaction…"
            : intensity === 11
              ? "SCREAM HALLO AT DILLEN"
              : "Say Hallo to Dillen"}
        </button>
      </form>

      {state.status === "ok" && (
        <div className="wobble rounded-2xl border-4 border-black bg-lime-300 p-5 text-black shadow-[6px_6px_0_0_#000]">
          <p className="text-xs font-black uppercase tracking-widest">
            Hello #{state.id} committed to Postgres · Probability Dillen noticed:{" "}
            {state.awareness}%
          </p>
          <p className="mt-2 text-lg font-bold">{state.verdict}</p>
        </div>
      )}

      {state.status === "error" && (
        <div className="rounded-2xl border-4 border-black bg-red-400 p-5 font-bold text-black shadow-[6px_6px_0_0_#000]">
          {state.message}
        </div>
      )}
    </div>
  );
}
