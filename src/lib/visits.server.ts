import { getSql } from "./db";

let ensured = false;

/** Ensure the visits table exists (self-healing in case the migration has not run yet). */
export async function ensureVisitsTable(): Promise<void> {
  if (ensured) return;
  const sql = await getSql();
  await sql`
    create table if not exists visits (
      id bigserial primary key,
      path text not null,
      visitor_id text not null,
      visited_at timestamptz not null default now()
    )
  `;
  await sql`create index if not exists visits_visited_at_idx on visits (visited_at)`;
  await sql`create index if not exists visits_path_idx on visits (path)`;
  await sql`create index if not exists visits_visitor_idx on visits (visitor_id)`;
  ensured = true;
}
