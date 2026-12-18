# Migrations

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
