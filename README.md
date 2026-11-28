# Manoranjan Kumar — Portfolio

Live: https://manorjn.github.io/website/

A static, dependency-free developer portfolio with an "agentic" twist:

- **Scripted agent terminal** in the hero. Ask it about projects, stack or experience. It runs locally from `js/data.js`. There's no LLM, no API key, and nothing leaves the browser.
- **⌘K / Ctrl+K command palette** for navigating, copying the email, opening the resume or asking the agent.
- **Agent-readable files**: `llms.txt` (per [llmstxt.org](https://llmstxt.org/)), `resume.md`, and schema.org `ProfilePage`/`Person` JSON-LD in `index.html`.
- **Accessible motion**: animations only run when the visitor has not asked for reduced motion; the terminal is a polite `role="log"` region and streamed text is announced once.

## Structure

```
index.html        page markup + JSON-LD + meta
css/style.css     design tokens (dark default, light via prefers-color-scheme)
js/data.js        profile + agent intents (edit this to change answers)
js/main.js        terminal, command palette, copy-email, scroll reveal
llms.txt          summary for AI agents
resume.md / .pdf  resume in Markdown and PDF
docs/research/    research notes behind the design decisions
```

## Run locally

Any static server works, for example `npx http-server -p 8080` and then open http://localhost:8080.
