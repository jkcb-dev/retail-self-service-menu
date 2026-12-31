## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).

## Commit rules (always win)

These override any commit or git advice in a skill:
- One ticket = one commit. Never mix tickets.
- Message format: `[ticket-###][tipo] mensaje`, no emojis. `tipo` is feat, test, ui, ci, fix, chore, docs or refactor.
- Never commit or push without asking first and getting an explicit yes.

## Which skill to use when

Skills live in `.claude/skills/`. Pick the one or two that fit the task, not all of them. Sources and local edits: `.claude/skills/SOURCES.md`.

| Task | Skill |
|---|---|
| Audit a page or flow and rank its problems | `ux-heuristics` |
| Review a form, checkout or mobile screen | `ui-ux-fixer` (bundled references only, never the external LukeW service) |
| Choose an interaction pattern, reduce choices or steps | `ux-design-principles` |
| Fix one control people misunderstand | `design-everyday-things` |
| Improve layout, spacing, color or hierarchy | `refactoring-ui` |
| Fonts, text sizes, line height | `web-typography` |
| Button, loading, success or error feedback | `microinteractions` |
| Test a design idea with real users | `lean-ux` |
| Labels, keyboard, focus, screen readers | `frontend-a11y` |
| Component and hook tests | `react-testing` |
| Next.js dev server, bundling, `proxy.ts` | `nextjs-turbopack` |
| SQL, indexes, RLS policies | `postgres-patterns` |
| A button that does nothing or leaves the wrong state | `click-path-audit` |

Project patterns win over skill examples:
- Use the tokens in `app/globals.css` and Tailwind classes. Don't paste a skill's CSS variables, palettes or global element styles.
- Use the Base UI components in `components/ui/` instead of hand-built dropdowns or modals.
- Interface text is in Spanish and the page language is `es`. Text contrast must meet WCAG AA.
- Don't add a package because a skill example imports it. Ask first.
