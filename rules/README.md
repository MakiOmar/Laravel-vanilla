# Laravel engineering rules for AI agents

One rule set, tool-agnostic. Plain Markdown, no frontmatter, no editor-specific syntax.

## What is in the archive

```
AGENTS.md            the whole rule set in one file, the primary artifact
rules/               the same rules split by area, if you prefer modular files
optional-rules/      three groups that apply only to some projects
adapters/            one-line shims for tools that do not read AGENTS.md natively
```

## Install

Copy `AGENTS.md` to the repository root. That is it for agents that read it natively: Codex,
Cursor, Copilot CLI, OpenCode, Qwen Code, and Claude Code when no `CLAUDE.md` is present.

For the rest:

- **Claude Code with an existing `CLAUDE.md`:** put `@AGENTS.md` at the top of that file.
- **Gemini CLI:** add `AGENTS.md` to `context.fileName`, or copy `adapters/GEMINI.md` as
  `GEMINI.md`. Choose one, not both.
- **Anything with a custom instruction path:** point it at `AGENTS.md`.

Verify against your tool's own documentation before relying on it, since discovery rules change
between versions.

## Why a single file and not per-area files

Agents read the instruction file they find. Splitting the rules into ten files only helps if the
agent supports scoped loading, and most do not: they either read one file or read none. So
`AGENTS.md` carries everything, grouped by area, and `rules/` exists for humans, for tools that
do support per-file rules, and for splitting into nested `AGENTS.md` files in a monorepo
(subproject file nearest the edited code wins).

## Monorepos

`AGENTS.md` is discovered by walking the directory tree, and the nearest file wins. Keep the
shared rules in the root file and add a short nested `AGENTS.md` in a subproject only for what
differs there: its own build commands, its own traps.

## Scope of these rules

Every rule is framework-level Laravel 11/12. Nothing here is tied to a particular codebase,
package or editor. The three files in `optional-rules/` are the only conditional ones.

Generated 2026-12-18.
