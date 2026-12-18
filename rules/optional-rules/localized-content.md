# Localized content (only if the project has per-locale content)

**Scope:** files under `app/Http/**`, `app/Models/**`, `app/Services/**`.

1. A listing requested in one locale returns only records that have content in that locale. Do
   not fall back to the primary language. Why: a mixed-language listing reads as a bug to the
   client, and it hides missing translations forever.

2. Apply that rule to public listings and admin index lists, but not to a single-record edit
   fetch or to menu resolution, where a fallback is the point. Why: the two cases have different
   jobs, and one rule for both breaks one of them.

3. Make an empty translation a 404 for that locale rather than a page with a blank title. Why: a
   half-rendered page in the wrong language damages the brand more than a clean 404.

4. Keep locale in the URL, or key the cache on it. Why: a shared cache key across locales serves
   the wrong language from the CDN.
