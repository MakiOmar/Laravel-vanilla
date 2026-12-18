# Queues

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
