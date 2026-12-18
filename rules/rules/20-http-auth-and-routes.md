# HTTP, auth and routes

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
