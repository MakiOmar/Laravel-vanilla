# Public endpoints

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
