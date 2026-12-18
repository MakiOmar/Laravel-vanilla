# Configuration and middleware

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
