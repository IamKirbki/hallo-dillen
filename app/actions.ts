"use server";

import { refresh } from "next/cache";
import { insertHello } from "@/lib/db";
import { judgeHello, DB_DOWN_LINES } from "@/lib/roasts";

export type HelloState =
  | { status: "idle" }
  | { status: "ok"; id: string; verdict: string; awareness: number }
  | { status: "error"; message: string };

export async function sayHello(
  _prev: HelloState,
  formData: FormData,
): Promise<HelloState> {
  const greeter = String(formData.get("greeter") ?? "").trim().slice(0, 40);
  const message = String(formData.get("message") ?? "").trim().slice(0, 200);
  const intensity = Number(formData.get("intensity"));

  if (!greeter) {
    return {
      status: "error",
      message:
        "No name? You want to greet Dillen ANONYMOUSLY? What are you, a raccoon in a trench coat? Type a name.",
    };
  }
  if (!message) {
    return {
      status: "error",
      message:
        "You submitted an empty hello. That's not a greeting, that's a hostage situation. Say something.",
    };
  }
  if (!Number.isInteger(intensity) || intensity < 1 || intensity > 11) {
    return {
      status: "error",
      message:
        "Intensity must be 1 to 11. You tried to go outside the physical limits of greeting. Stop editing my HTML.",
    };
  }

  const { verdict, awareness } = judgeHello(greeter, intensity);

  try {
    const id = await insertHello({ greeter, message, intensity, verdict, awareness });
    refresh();
    return { status: "ok", id, verdict, awareness };
  } catch (err) {
    console.error("Failed to store hello:", err);
    return {
      status: "error",
      message: `${DB_DOWN_LINES[Math.floor(Math.random() * DB_DOWN_LINES.length)]} (Is Postgres running? Try: docker compose up -d)`,
    };
  }
}
