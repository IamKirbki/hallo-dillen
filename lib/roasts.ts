const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)];

const ROASTS = [
  "{name} typed this with the confidence of someone microwaving fish in an open-plan office.",
  "{name}, this hello has the structural integrity of a wet Pringle.",
  "{name} said hello like a Roomba that just discovered stairs. Brave. Doomed. Beeping.",
  "Bold of {name} to greet Dillen when {name}'s own houseplants have filed for emancipation.",
  "Lab results are in: {name}'s hello is 40% enthusiasm and 60% unresolved childhood stuff.",
  "This greeting was brought to you by {name}, who has 47 browser tabs open and none of them are going well.",
  "{name}, I've seen more charisma from a CAPTCHA asking me to click on all the buses.",
  "Postgres stored this hello. Postgres did not want to. Postgres has no choice. Much like {name}'s friends.",
  "{name} greeted Dillen with the energy of a phone at 1% that refuses to die purely out of spite.",
  "Somewhere a database admin just felt a cold shiver. That was {name}.",
  "{name}'s hello has been forwarded to The Hague for review.",
  "{name} hit that button like it owed them money and also ran over their dog.",
  "{name} greets people the way a seagull greets your fries: uninvited and with zero remorse.",
  "If {name}'s hello were a car it'd be a 2003 Corolla held together by a bumper sticker and denial.",
  "Scientists confirm {name} has now spent more effort greeting Dillen than on their last three relationships.",
  "{name}, this hello has the vibe of a LinkedIn post that starts with 'I'm humbled to announce'.",
  "{name} sent this from a gaming chair, I can feel it. The RGB is on. The posture is a question mark.",
  "Thanks {name}. Your hello has been stored on a spinning disk next to 4,000 other cries for attention.",
] as const;

const INTENSITY: Record<number, string> = {
  1: "WHISPER. Dillen did not hear it. Nobody heard it. A ghost would call this rude.",
  2: "Polite nod across a parking lot. Peak Dutch neutrality.",
  3: "Polite nod across a parking lot, but with eyebrows.",
  4: "Standard-issue hello. Beige. The plain rice cake of greetings.",
  5: "Standard-issue hello. Beige. The plain rice cake of greetings.",
  6: "Enthusiastic. Bordering on golden retriever. Concerning.",
  7: "Enthusiastic. Golden retriever that just saw a second golden retriever.",
  8: "Aggressive hello. The neighbors have been notified.",
  9: "Aggressive hello. Windows rattled. A car alarm went off out of solidarity.",
  10: "SEISMIC. A seismograph in Iceland just sent a strongly worded email.",
  11: "ILLEGAL. This hello goes to 11. Dillen's eardrums have formed a union and are on strike.",
};

export function judgeHello(name: string, intensity: number) {
  let roast = pick(ROASTS).replaceAll("{name}", name);

  if (name.trim().toLowerCase() === "dillen") {
    roast =
      "Dillen greeting Dillen. Narcissism speedrun, any%. New world record. Mom, get the camera.";
  }

  // Awareness is weighted by intensity, but chaos is non-negotiable.
  const base = Math.min(100, intensity * 9);
  const awareness = Math.max(
    0,
    Math.min(100, Math.round(base + (Math.random() - 0.5) * 40)),
  );

  return {
    verdict: `${INTENSITY[intensity]} ${roast}`,
    awareness,
  };
}

export const DB_DOWN_LINES = [
  "The database is down. Every hello is just floating in RAM like a ghost in a Victorian orphanage.",
  "Postgres isn't answering. It's like calling your dad after he went to get milk in 1998.",
  "Database unreachable. The hellos have nowhere to live. This is a housing crisis.",
];
