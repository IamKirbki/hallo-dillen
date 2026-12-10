import "server-only";
import { Pool } from "pg";

// Keep one pool across dev hot reloads, otherwise every file save opens
// a fresh set of connections and Postgres starts making noises.
const globalForPg = globalThis as unknown as {
  pgPool?: Pool;
  schemaReady?: Promise<void>;
};

export const pool =
  globalForPg.pgPool ??
  new Pool({
    connectionString:
      process.env.DATABASE_URL ??
      "postgres://dillen:hallo@localhost:5433/hallo_dillen",
    max: 5,
    connectionTimeoutMillis: 3000,
  });

globalForPg.pgPool = pool;

async function createSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS hellos (
      id          BIGSERIAL PRIMARY KEY,
      greeter     TEXT        NOT NULL CHECK (char_length(greeter) BETWEEN 1 AND 40),
      message     TEXT        NOT NULL CHECK (char_length(message) BETWEEN 1 AND 200),
      intensity   SMALLINT    NOT NULL CHECK (intensity BETWEEN 1 AND 11),
      verdict     TEXT        NOT NULL,
      awareness   SMALLINT    NOT NULL CHECK (awareness BETWEEN 0 AND 100),
      created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
}

export function ensureSchema() {
  globalForPg.schemaReady ??= createSchema().catch((err) => {
    // Let the next request try again instead of caching the failure forever.
    globalForPg.schemaReady = undefined;
    throw err;
  });
  return globalForPg.schemaReady;
}

export type Hello = {
  id: string;
  greeter: string;
  message: string;
  intensity: number;
  verdict: string;
  awareness: number;
  created_at: Date;
};

export type Stats = {
  total: number;
  greeters: number;
  avgIntensity: number | null;
  elevens: number;
};

export async function getRecentHellos(limit = 15): Promise<Hello[]> {
  await ensureSchema();
  const { rows } = await pool.query<Hello>(
    `SELECT id, greeter, message, intensity, verdict, awareness, created_at
       FROM hellos ORDER BY created_at DESC LIMIT $1`,
    [limit],
  );
  return rows;
}

export async function getStats(): Promise<Stats> {
  await ensureSchema();
  const { rows } = await pool.query(
    `SELECT count(*)::int                        AS total,
            count(DISTINCT lower(greeter))::int  AS greeters,
            round(avg(intensity), 1)::float      AS avg_intensity,
            count(*) FILTER (WHERE intensity = 11)::int AS elevens
       FROM hellos`,
  );
  const r = rows[0];
  return {
    total: r.total,
    greeters: r.greeters,
    avgIntensity: r.avg_intensity,
    elevens: r.elevens,
  };
}

export async function getLeaderboard(limit = 5) {
  await ensureSchema();
  const { rows } = await pool.query<{ greeter: string; count: number }>(
    `SELECT min(greeter) AS greeter, count(*)::int AS count
       FROM hellos GROUP BY lower(greeter)
      ORDER BY count DESC, min(created_at) ASC LIMIT $1`,
    [limit],
  );
  return rows;
}

export async function insertHello(h: {
  greeter: string;
  message: string;
  intensity: number;
  verdict: string;
  awareness: number;
}) {
  await ensureSchema();
  const { rows } = await pool.query<{ id: string }>(
    `INSERT INTO hellos (greeter, message, intensity, verdict, awareness)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [h.greeter, h.message, h.intensity, h.verdict, h.awareness],
  );
  return rows[0].id;
}
