# HALLO DILLEN

A website whose only job is to say hello to Dillen, backed by a full Postgres database because every hello deserves ACID guarantees.

## Run it

```bash
docker compose up -d   # starts Postgres on localhost:5433
npm run dev            # http://localhost:3000
```

The `hellos` table is created automatically on first request. Connection string lives in `.env.local` (`DATABASE_URL`).
