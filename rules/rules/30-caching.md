# Caching

**Scope:** files under `app/Http/**`, `app/Services/**`, `app/Providers/**`, `app/Support/**`.

1. Never return `null` from a `Cache::remember` callback. Cache a short-TTL sentinel and
   `abort(404)` when you read it back. Why: Laravel reads a cached `null` as a cache miss, so
   every 404 for a missing record re-queries the database.

2. Build cache keys in one key builder per payload, from allowlisted and normalized values,
   shaped `{resource}:{scope}:v{N}`. Why: two spellings of the same key are two cache entries,
   and one of them is stale.

3. Bump the version atomically, once, and only on a publicly visible change. Use
   `Cache::increment`. Why: `get` then `forever($v+1)` loses concurrent writes, and bumping on
   draft saves throws away the whole public cache for nothing.

4. Cache plain arrays, never models, collections or paginators. Why: serialized models go stale
   after a schema change and fail to unserialize.

5. Declare dependencies: if a cached payload embeds another record, its version must be part of
   the key. Why: an embedded record that changes without invalidating the parent is a stale
   page nobody can explain.

6. Protect expensive payloads from stampedes with `Cache::flexible` or a lock on miss. Why: a
   cold key under load becomes a query storm at exactly the wrong moment.

7. Never `Cache::has()` then `get()`. Use `get()` and check the value, or `remember()`. Why: the
   gap between the two calls is a race, and it doubles the round trips.

8. Set TTLs deliberately, and write down why each one has the value it has. Why: an arbitrary
   TTL is either a stale-data bug or a cache that never helps.
