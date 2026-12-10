import { Suspense } from "react";
import { HelloForm } from "./hello-form";
import { getLeaderboard, getRecentHellos, getStats } from "@/lib/db";
import { DB_DOWN_LINES } from "@/lib/roasts";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:py-16">
      <header className="mb-10 text-center">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-lime-300">
          Est. today · Backed by PostgreSQL · Approved by no one
        </p>
        <h1 className="shake inline-block -rotate-2 text-6xl font-black uppercase leading-none tracking-tighter text-yellow-300 drop-shadow-[6px_6px_0_#ec4899] sm:text-8xl">
          Hallo Dillen
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-300">
          This website exists to do exactly one thing: say hello to Dillen. It
          has a full-blown relational database for this. Why? Because every
          hello to Dillen deserves <strong className="text-white">ACID guarantees</strong>:
          Atomic, Consistent, Isolated, Durable. Which is four more qualities
          than whoever is reading this.
        </p>
      </header>

      <Suspense fallback={<StatsSkeleton />}>
        <StatsBar />
      </Suspense>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <section>
          <h2 className="mb-4 text-2xl font-black uppercase text-pink-400">
            Submit a hello
          </h2>
          <HelloForm />

          <h2 className="mb-3 mt-10 text-2xl font-black uppercase text-pink-400">
            Hall of Unhealthy Obsession
          </h2>
          <p className="mb-3 text-sm text-zinc-400">
            People who have greeted Dillen the most. Someone should check on
            them. Not us though.
          </p>
          <Suspense fallback={<ListSkeleton rows={3} />}>
            <Leaderboard />
          </Suspense>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-black uppercase text-pink-400">
            The Ledger
          </h2>
          <Suspense fallback={<ListSkeleton rows={5} />}>
            <Feed />
          </Suspense>
        </section>
      </div>

      <footer className="mt-16 text-center font-mono text-xs text-zinc-500">
        No Dillens were harmed in the making of this website. Several were
        mildly greeted.
      </footer>
    </main>
  );
}

async function StatsBar() {
  let stats;
  try {
    stats = await getStats();
  } catch {
    return <DbDown />;
  }

  const items = [
    {
      big: stats.total.toLocaleString("en-US"),
      small: `times Dillen has been greeted. Dillen consented to roughly 0 of them.`,
    },
    {
      big: stats.greeters.toLocaleString("en-US"),
      small: "unique people with nothing better to do",
    },
    {
      big: stats.avgIntensity === null ? "—" : `${stats.avgIntensity}/11`,
      small: "average hello intensity",
    },
    {
      big: stats.elevens.toLocaleString("en-US"),
      small: "hellos at 11. Each one is technically a noise complaint.",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {items.map((it) => (
        <div
          key={it.small}
          className="rounded-2xl border-2 border-zinc-700 bg-zinc-900 p-4"
        >
          <div className="text-4xl font-black text-lime-300">{it.big}</div>
          <div className="mt-1 text-sm text-zinc-400">{it.small}</div>
        </div>
      ))}
    </div>
  );
}

async function Leaderboard() {
  let rows;
  try {
    rows = await getLeaderboard();
  } catch {
    return null;
  }
  if (rows.length === 0) {
    return (
      <p className="text-zinc-500 italic">
        Empty. Nobody&apos;s obsessed yet. Be the first. Be the problem.
      </p>
    );
  }
  const medals = ["🥇", "🥈", "🥉", "🪦", "🧂"];
  return (
    <ol className="space-y-2">
      {rows.map((r, i) => (
        <li
          key={r.greeter}
          className="flex items-center justify-between rounded-xl bg-zinc-900 px-4 py-2"
        >
          <span className="font-bold">
            {medals[i]} {r.greeter}
          </span>
          <span className="font-mono text-lime-300">{r.count}×</span>
        </li>
      ))}
    </ol>
  );
}

async function Feed() {
  let hellos;
  try {
    hellos = await getRecentHellos();
  } catch {
    return null;
  }
  if (hellos.length === 0) {
    return (
      <p className="rounded-2xl border-2 border-dashed border-zinc-700 p-6 text-zinc-400">
        Zero hellos. A perfectly good Postgres instance is sitting here with an
        empty table, burning electricity, staring at the wall like a dog
        waiting for an owner who moved to Portugal. Say something.
      </p>
    );
  }
  return (
    <ul className="space-y-4">
      {hellos.map((h, i) => (
        <li
          key={h.id}
          className="rounded-2xl border-2 border-zinc-700 bg-zinc-900 p-4"
          style={{ transform: `rotate(${((i % 3) - 1) * 0.6}deg)` }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-black text-yellow-300">{h.greeter}</span>
            <span className="font-mono text-xs text-zinc-500">
              #{h.id} · {formatTime(h.created_at)} · intensity {h.intensity}/11
            </span>
          </div>
          <p
            className="mt-1 break-words text-white"
            style={{
              fontSize: `${0.9 + h.intensity * 0.07}rem`,
              fontWeight: h.intensity >= 8 ? 900 : 500,
              textTransform: h.intensity === 11 ? "uppercase" : undefined,
            }}
          >
            “{h.message}”
          </p>
          <p className="mt-2 text-sm text-zinc-400">
            <span className="font-bold text-pink-400">Verdict:</span>{" "}
            {h.verdict}{" "}
            <span className="font-mono text-xs text-zinc-500">
              (Dillen awareness: {h.awareness}%)
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
}

function formatTime(d: Date) {
  return d.toISOString().slice(0, 16).replace("T", " ") + " UTC";
}

function DbDown() {
  // Deterministic pick so render stays pure.
  const line = DB_DOWN_LINES[0];
  return (
    <div className="rounded-2xl border-4 border-red-500 bg-red-950 p-5 text-red-200">
      <p className="font-black uppercase">Database unreachable</p>
      <p className="mt-1">{line}</p>
      <p className="mt-2 font-mono text-sm">
        Fix: <code className="text-white">docker compose up -d</code>, then
        refresh.
      </p>
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-24 animate-pulse rounded-2xl border-2 border-zinc-800 bg-zinc-900"
        />
      ))}
    </div>
  );
}

function ListSkeleton({ rows }: { rows: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-2xl bg-zinc-900" />
      ))}
      <p className="font-mono text-xs text-zinc-500">
        Querying Postgres. It&apos;s thinking. It&apos;s doing its best. Leave it alone.
      </p>
    </div>
  );
}
