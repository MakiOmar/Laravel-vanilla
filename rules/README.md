# Laravel house rules for Cursor

Rules extracted from the Laravel Vanilla reference, filtered down to what holds for
**any Laravel 11/12 application**. Everything tied to a particular codebase was removed:
no project file paths, no per-project counts, no critique, no verdicts on anyone's code.

Two kinds of rule live here:

- `rules/` are unconditional. Copy them into `.cursor/rules/` and they apply to every
  project you open.
- `optional-rules/` only make sense if the project uses that thing (Spatie permissions,
  localized content, module feature flags). Copy one in only when it applies.

## Install

```
cp -r rules/*  <project>/.cursor/rules/
```

Copy the `optional-rules/` files you need the same way, into the same folder.

Cursor reads the YAML frontmatter at the top of each `.mdc`:

- `alwaysApply: true` means the rule is in context on every request. Only `00-laravel-core.mdc`
  uses it, and that is deliberate: every other file is scoped by `globs` so it loads only
  when a matching file is being edited.
- `globs` are comma-separated path patterns relative to the project root.
- `description` is what Cursor shows when the rule is picked manually.

If you prefer one file instead of many, `laravel-house-rules.md` at the root is the whole
set in one document. It is plain Markdown, so it also works pasted into `AGENTS.md` or
`CLAUDE.md`, or attached to a prompt as reference.

## Why these rules and not others

Each rule states the failure it prevents. They are not style preferences: every one of them
maps to a bug class that shows up in production (silent nulls after `config:cache`, N+1s
hidden inside helpers, cached 404s outliving records, uploads that execute, migrations that
cannot be reversed).

Where the reference states an opinion rather than a framework requirement, the rule says so
in its reason line. Opinions are still rules here, because a consistent codebase beats a
locally optimal one, but you should know which ones you are free to overrule.

Generated 2026-12-18.
