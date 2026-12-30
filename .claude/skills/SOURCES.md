# Skill sources

Third-party skills, copied on 2026-12-30 from the commits below. Each folder has its source license.

| Skills | Source | Commit |
|---|---|---|
| frontend-a11y, react-testing, nextjs-turbopack, postgres-patterns, click-path-audit | https://github.com/affaan-m/ecc (`skills/`) | `e6e43109fa6c1226ccdfa479bb968d3fa311b21e` |
| refactoring-ui, ux-heuristics, microinteractions, web-typography, design-everyday-things, lean-ux | https://github.com/wondelai/skills (`plugins/ux-design/skills/`) | `cb46751d664d186b3137c5401e196e177b1401f1` |
| ui-ux-fixer | https://github.com/nerdstalker/ui-ux-fixer | `2a85782c8e15d73aea571ed4d0b18d95433389fe` |
| ux-design-principles | https://github.com/kayaman/skills | `bd897e112a8571ffaf65c78283415ae11ee115fc` |

## Local edits

Reapply these when updating a skill:

- **ui-ux-fixer:** removed the external LukeW service: its tool permissions, archive instructions, `references/mcp-setup.md` and `README.md`.
- **ux-design-principles:** replaced the commit message example with this project's format.
- **postgres-patterns:** removed the server configuration template (`ALTER SYSTEM`, `REVOKE ALL ON SCHEMA public`), set the ID advice to `uuid` to match the schema, and removed mentions of ECC agents and skills that are not installed.
- **react-testing, frontend-a11y, click-path-audit:** removed links to skills, agents and commands that are not installed. In click-path-audit, also removed an agent split written for another app.

`graphify` is maintained separately and is not covered here.
