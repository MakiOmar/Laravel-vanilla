# Laravel core

**Scope:** every file in the project.

These hold everywhere in the project, whatever file you are editing.

1. Read configuration with `config()` in application code. `env()` is legal only inside
   `config/*.php`. Why: after `php artisan config:cache`, `env()` returns `null` at runtime,
   so an `env()` call in a controller or model works locally and returns nothing in production.

2. Add every new environment key to a config file, to `.env.example`, and to the
   configuration documentation in the same change. Why: an undocumented key is a production
   incident waiting for the next person to deploy.

3. Enable `Model::shouldBeStrict()` outside production. Why: lazy loads, discarded
   attributes and missing attributes become visible exceptions instead of slow pages and
   silent data loss.

4. Never run a database query inside a loop or a `map()`, including inside a helper called
   from one. Why: hidden N+1s come from helpers and accessors, not from relations you forgot
   to eager-load.

5. Eager-load every relation that a view, API resource, presenter or serializer reads.
   Why: the query count must not grow with the number of rows.

6. Bound every read with `paginate()`, `limit()` or an explicit max depth. Why: an unbounded
   query is the first thing that falls over under real data.

7. Keep controllers thin. Validation belongs in a Form Request, authorization in a policy,
   business logic in an action or service, data access through relationships. Why: a
   controller that does everything cannot be reviewed, tested or reused.

8. Move slow follow-up work (mail, image processing, imports, anything that touches the
   network) into a queued job, and keep the HTTP handler to persist-and-return. Why: the
   request should never wait on the network or on the CPU.

9. Dispatch a job after the record is saved, never before, and give jobs explicit `$tries`
   and `$backoff`. Why: a job that races an uncommitted row retries forever against data that
   is not there yet, and retry behaviour should be a decision, not a default.

10. Every migration has a working `down()`. Never edit a migration that has already run in a
    shared environment. Why: a deploy you cannot reverse is a deploy you cannot risk, and
    editing applied history breaks every environment that already ran it.

11. Every destructive action (`delete`, `bulkDelete`, `restore`, `forceDelete`) has its own
    policy ability. Why: never widen a destructive action by reusing `viewAny` or `update`.

12. Never build a cache key, a query filter or a file path from raw request input. Allowlist,
    cast and cap first. Why: attacker-controlled key parts mean cache poisoning, and
    attacker-controlled path parts mean traversal.
