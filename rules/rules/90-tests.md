# Tests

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
