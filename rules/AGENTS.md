# Laravel engineering rules

Standing instructions for any AI coding agent working in this repository. Plain Markdown on
purpose: no tool-specific frontmatter, so the same file works with Codex, Cursor, Claude Code,
Gemini CLI, Copilot CLI, OpenCode, Qwen Code and anything else that reads a repository
instruction file.

Each rule states the failure it prevents, so you can weigh it instead of applying it blindly.
Where a rule is an opinion rather than a framework requirement, the reason line says so.

Rules are grouped by area. Read the group that matches the file you are editing; the core
group applies everywhere.

## Laravel core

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

## Models and queries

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

## HTTP, auth and routes

**Scope:** files under `app/Http/**`, `app/Policies/**`, `routes/**`, `app/Providers/**`.

1. Put `store`, `update` and `upload` validation in a Form Request. Inline `$request->validate()`
   is acceptable only for a small index filter or a bulk id list. Why: controllers stay HTTP
   only, and rules become reusable and directly testable.

2. Normalize input in `prepareForValidation()`, not in the controller. Why: every caller then
   gets the same shape, and the rules can assume it.

3. Make the Form Request's `authorize()` call the same ability the controller checks. Why: two
   sources of truth for permission is exactly how a write slips past a policy.

4. Give `delete`, `bulkDelete` and `restore` their own policy abilities with their own rules.
   Why: reusing `viewAny` or `update` for a destructive action widens it by accident.

5. Register policies by auto-discovery, or explicitly with `Gate::policy()` in a service
   provider. Never authorize inside a Blade template. Why: a permission decision belongs where
   it can be tested, and a hidden button is not an authorization.

6. Write CRUD routes explicitly, each with its own name, its own method constraint
   (`whereNumber('id')`) and its own throttle, instead of one `resource()` bundle. Why: every
   action stays visible, individually named and individually limited. A `resource()` bundle
   silently adds routes, and a limiter on the group hides which route is protected.

7. Apply one named limiter per route, chosen for the cost of that route. Why: stacking the same
   limiter on a sub-group makes the effective limit unknowable.

8. Define limiters in a service provider, reading their numbers from a config file, and key
   each one on the real client behind trusted proxies. Give server-side callers their own
   bucket, and separate buckets for auth, bulk actions, admin writes and public reads. Why: one
   shared bucket either throttles everyone or protects nothing, and an unconfigured proxy makes
   every client look like the load balancer.

9. Never build a limiter key from attacker-controlled input. Why: an attacker who controls the
   key controls the bucket, and can either exhaust a victim's bucket or get an unlimited one.

10. Keep one authentication mode per route group. Do not mix session auth and token auth on the
    same routes. Why: two modes means two sets of edge cases, and the weaker one wins.

11. Serve admin routes with `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private,
    no-store` from one middleware, not per controller. Why: admin pages must never be indexed
    or served from a cache, and a per-controller rule is one forgotten route away from a leak.

12. Return a consistent error shape from the API (status, code, message, and field errors for
    validation) from one place. Why: clients that branch on error bodies break the moment a
    second controller invents its own shape.

## Caching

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

## Public endpoints

**Scope:** files under `app/Http/**`, `routes/**`, `app/Services/**`.

Public endpoints are crawled by bots, so they need to be cheap, bounded and correct when the
data is missing.

1. Expose published records only, including their parents, relations and any hierarchy graph
   they belong to. Why: one unscoped relation leaks drafts and future-dated content.

2. Validate and cap slugs and paging before they reach a cache key or a query. Why: a bot can
   send a megabyte of slug and an unlimited page number, and both become work.

3. Select only the columns you serialize. Why: a public list is the most repeated query in the
   application.

4. Aim for zero business-data queries on a warm hit. Cache the payload, and cache a sentinel
   for "not found". Why: a public endpoint that still queries on a hit has not been cached, it
   has been decorated.

5. Set public `Cache-Control` only on `200`. Give `404`, `429` and `5xx` `no-store`. Why: a
   cached 404 outlives the record it was missing, and a cached 429 locks users out.

6. Keep everything a response varies on in the URL. Answer `private` when a header and the URL
   disagree. Why: most CDNs key on the URL alone, so a locale carried in a header gets served
   to the wrong audience.

7. Keep admin and authenticated routes `private, no-store`. Why: shared caches are shared with
   people who are not logged in as that user.

## Configuration and middleware

**Scope:** files under `bootstrap/**`, `config/**`, `app/Providers/**`.

1. Never call `$middleware->use([...])`. Why: it replaces the entire global stack, taking
   `TrustProxies`, `InvokeDeferredCallbacks` and everything else with it, and the application
   keeps working just well enough to hide it.

2. Never redefine the `web` or `api` group with `$middleware->group('web', [...])`. Use
   `append()`, `prepend()`, `appendToGroup()` or `prependToGroup()`. Why: `group()` replaces the
   whole group, which drops sessions, CSRF, `SubstituteBindings` and trusted proxies. The usual
   symptom is `Session store not set on request` on the first route that touches the session.

3. Remove a default middleware only with a stated reason in the code. Why: the next reader
   needs to know it was a decision, not an omission.

4. Keep `SubstituteBindings` and throttling in the API group, and run locale middleware before
   bindings. Why: without bindings an injected model has no id, and `authorize()` then fails
   against a half-built model. Locale must be known before anything resolves localized content.

5. Read every limit, locale and feature value from `config()`, never from `env()` in a provider.
   Why: providers boot after `config:cache`, when `env()` is empty.

6. Bind interfaces to implementations in a provider, and keep constructors free of work. Why: a
   constructor that queries or dispatches runs during resolution, which happens more often than
   you think, including in tests and queue workers.

## Migrations

**Scope:** files under `database/**`.

1. Every migration has a working `down()`. If a change is genuinely irreversible, throw with a
   message that explains why and what to do instead. Why: a deploy you cannot reverse is a
   deploy you cannot risk, and a silent empty `down()` fails at the worst moment.

2. Never edit a migration that has already run in a shared environment. Add a new one. Why:
   every environment that already ran the old version will never see your edit.

3. Use `foreignId()->constrained()` for foreign keys, with an explicit index where the database
   does not add one. Why: an unindexed foreign key turns every delete and join into a scan.

4. Index the columns that large-table `where` and `orderBy` clauses use. Why: unindexed filters
   are the slowest thing in an admin list, and the fix is one line at schema time.

5. Use soft deletes only when the domain needs restore or audit, and validate uniqueness with
   `withoutTrashed()`. Decide explicitly whether a trashed value may be reused. Why: a plain
   unique index blocks reuse of a trashed value, and the bug appears only after the first delete.

6. Run large backfills chunked, in their own migration or command. Why: a table-wide update
   inside a schema change locks the table for the length of the transaction.

7. Name indexes and constraints explicitly. Why: the next migration that needs to drop one has
   to guess the generated name, and the guess is wrong on at least one engine.

## Uploads

**Scope:** files under `app/Http/**`, `app/Services/**`, `config/filesystems.php`.

1. Validate size and MIME in one shared method before storing, checking both the extension and
   the detected type (`mimes`, `mimetypes`, `max`). Why: `addMedia($file)` or `store()` straight
   from a controller trusts whatever the client sent.

2. Sanitize every SVG with an allowlist sanitizer, and reject the file if sanitizing fails. Add
   a backstop scan for `<script`, `on*=`, `javascript:` and `foreignObject`. Why: an SVG is a
   script container, and serving one from your own origin is stored XSS with extra steps.

3. Never allow executable types. Store uploads outside the web root, or serve them through a
   controller that sets `Content-Disposition: attachment` and a safe `Content-Type`. Why: a
   `.php` or `.html` file in a served directory is remote code execution or phishing on your
   domain.

4. Queue heavy post-processing (resizing, thumbnails, video transcoding, virus scan). Why: the
   upload request should not wait on the CPU, and a timeout mid-conversion leaves a broken file.

5. Never change a stored file's URL without a migration that rewrites the references. Why: the
   URL is data, and old rows keep pointing at the old path.

6. Keep the original file when you transform it, and record enough metadata to regenerate the
   derivatives. Why: a later size or format change otherwise needs the original back from a
   backup that may not include it.

## Queues

**Scope:** files under `app/Jobs/**`, `app/Mail/**`, `app/Listeners/**`, `app/Notifications/**`, `app/Console/**`.

1. HTTP handlers persist and return. Anything that touches the network or the CPU goes to a job
   or a `ShouldQueue` mailable. Why: the request should not wait, and a timeout mid-send leaves
   half a transaction.

2. Production needs a running worker, supervised and restarted on deploy. Why: a queued job with
   no worker is a silent data loss bug that looks like a UI bug.

3. Give jobs explicit `$tries` and `$backoff`, and decide what happens on final failure. Why:
   retries are a business decision (is this idempotent? is this billable?) not a default.

4. Never dispatch from a constructor, and never dispatch the same job from inside its own path.
   Why: constructors run during resolution and tests, and a self-dispatching job is an infinite
   loop that bills by the hour.

5. Make jobs idempotent, and key them on the record id rather than the model instance. Why: a
   retry after a partial success must not duplicate the side effect.

6. Use `afterCommit()` or dispatch after the transaction commits. Why: a worker can pick up a
   job before the row it needs is visible.

## Tests

**Scope:** files under `tests/**`.

1. Prove query-count invariance in a feature test: assert the same query count with one row and
   with many rows. Why: the count is the only proof that an N+1 is actually gone, and it fails
   the moment someone adds a lazy load.

2. Every write path gets three tests: the happy path, the authorization failure, and the
   validation failure. Why: those are the three ways a write path breaks in production, and each
   one is cheap to assert.

3. Test the policy, not just the HTTP status. Why: a 403 can come from a route middleware, a
   Form Request or a policy, and only one of them is the rule you meant to test.

4. Use factories with explicit states, never shared mutable fixtures. Why: a test that depends
   on another test's data fails in a random order and hides the real bug.

5. Assert the shape of the API response, not the whole payload. Why: a test that pins every field
   breaks on every addition and stops being read.

6. Debug a slow or chatty request with `DB::listen` or `DB::enableQueryLog()` in a test, not in
   production logs. Why: the query log answers the question in one run and costs nothing.

## Optional rules

Three groups apply only when the project actually uses that thing, and are kept out of this
file so they never mislead an agent working on a project that does not:

- `optional-rules/spatie-permissions.md` for projects using `spatie/laravel-permission`
- `optional-rules/localized-content.md` for projects with per-locale content
- `optional-rules/feature-flags.md` for projects that toggle whole modules

Copy the one you need into `rules/` and add a section for it here, or point the agent at the
file directly.
