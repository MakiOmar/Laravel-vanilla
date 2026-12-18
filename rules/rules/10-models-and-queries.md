# Models and queries

**Scope:** files under `app/Models/**`, `app/Http/**`, `app/Services/**`, `app/Actions/**`, `app/Support/**`.

1. Enable `Model::shouldBeStrict()` outside production. Why: strict mode turns a lazy load
   into an exception at the line that caused it, instead of a query per row in production.

2. Eager-load every relation the response reads, with `with()` or `load()`, including nested
   relations the resource exposes. Why: query count must be invariant to row count.

3. No queries inside loops, `map()`, `each()` or collection callbacks. If a value is needed
   per row, load the whole set first. Why: hidden N+1s come from helpers, not relations.

4. Batch by ids: collect the ids, load once with `whereIn`, then look each row up from a
   keyed map. Why: one query instead of N, and the map makes the lookup explicit.

5. Select only the columns you serialize. Why: a wide `SELECT *` pulls large JSON and text
   columns into memory on every request that touches the table.

6. Bound every read with `paginate()` or `limit()`. Walk trees by ancestor ids with a maximum
   depth rather than recursive queries per node. Why: unbounded reads fail on real data, and
   recursive walks fail on a cycle.

7. Never call `Schema::hasTable()` or any `information_schema` lookup on a request path.
   Why: it queries the database on every hit. Keep schema guards in commands and installers.

8. Memoize per-request reads in a scoped singleton exposing `remember()` and `forget()`, and
   store `null` results too. Why: settings, locales and registries are read many times per
   request, and a memo that forgets nulls re-queries on every miss.

9. Never use `once()` or a hand-rolled static array to cache DB-backed values. Why: queue
   workers and Octane outlive the request, so the value survives a write that changed it.

10. Prefer a query builder scope or a dedicated query class over scattering `where()` chains
    across controllers. Why: one place to change, one place to test, and the index a query
    needs is visible next to the query.
