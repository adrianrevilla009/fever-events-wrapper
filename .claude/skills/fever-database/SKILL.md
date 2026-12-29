---
name: fever-database
description: Change the tables, queries or cache of fever-events safely. Use for a Flyway migration, a new column or index, a query, or anything about Redis.
---

**Migrations** are in `src/main/resources/db/migration`. The next one is `V<number>__<what_it_does>.sql`, with two
underscores. One that is on `main` has run somewhere, so it never changes; the guard refuses it.

- Hibernate only checks the tables (`ddl-auto=validate`). An entity and its migration belong in the same commit.
- While a new version starts, the old one still runs on the new tables. So add first, use it, and remove in a later
  release. A new column is nullable or has a default. A rename is an add, a copy and a later removal.
- An index on a big table locks writes. `CREATE INDEX CONCURRENTLY` can't run in a transaction, so Flyway needs
  `executeInTransaction=false` in a `.conf` file next to the script.

**Queries**

- Dates overlap when `starts_at <= :endsAt` and `ends_at >= :startsAt`.
- The search uses `JOIN FETCH e.zones`, which also leaves out events without zones. Keep that in mind when you change
  it, and don't replace it with lazy loading: that is one query for each event.
- Look at the real plan with `EXPLAIN ANALYZE` and enough rows:
  `docker compose -f local/compose.yaml exec postgres psql -U fever fever_events`.

**Cache.** Results are in Redis under `events` for 2 minutes, set in `RedisConfig`. The key has every parameter of the
search. A new parameter that is not in the key gives wrong answers. The cache can only hold `SearchEventsResponse`, so
another cache needs its own serializer. After a change of that class, old entries are still there for 2 minutes.
