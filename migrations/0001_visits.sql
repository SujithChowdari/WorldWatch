-- App schema for visit tracking.
-- Applied on Neon at build time and on PGLite at startup.

create table if not exists visits (
  id bigserial primary key,
  path text not null,
  visitor_id text not null,
  visited_at timestamptz not null default now()
);

create index if not exists visits_visited_at_idx on visits (visited_at);
create index if not exists visits_path_idx on visits (path);
create index if not exists visits_visitor_idx on visits (visitor_id);
