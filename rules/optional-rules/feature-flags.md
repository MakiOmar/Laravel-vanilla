# Feature flags (only if the project toggles whole modules)

**Scope:** files under `config/**`, `app/Providers/**`, `routes/**`, `app/Http/**`.

1. Keep module switches in `config/features.php` with `FEATURE_*` environment keys and
   `defaults.*` fallbacks, read through `config()`. Never store them in a DB settings table and
   never expose them in the admin UI. Why: a DB switch can be flipped by anyone with admin
   access, in production, with no deploy record of it.

2. Gate the whole module consistently: routes, controllers, policies, navigation, seeders and
   the frontend. Why: gating the route but not the policy leaves the API open, and gating the
   backend but not the navigation leaves a dead menu item.

3. A disabled module must cost nothing and leak nothing: no queries, no cache keys, no scheduled
   work. Why: a disabled module that still runs is a feature that is only half off.

4. Treat enabled languages as content, not as a module flag. Why: locales change with content
   strategy, and a deploy should not be needed to add one.
