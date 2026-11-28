# Developer portfolio in the agentic era (2025-2026)

Research notes for redesigning this static portfolio (plain HTML/CSS/JS, no build step).
Sources are primary: specs and vendor docs. Every claim cites a URL. Researched 2026-11-28.

Where things are vendor conventions and not standards, it says so. Section 7 covers observed
visual conventions and is opinion, not sourced fact.

---

## 1. llms.txt

**What it is.** A proposed convention: a Markdown file that gives LLMs a curated overview of a
site, because "context windows, while larger than they were, are still too small for most
websites in their entirety." (https://llmstxt.org/)

**Where to host it.** At `/llms.txt`. "The file can be placed at the site root, or at any path
within it" (https://llmstxt.org/). For a one-page portfolio, use the root: `https://<site>/llms.txt`.

**Format, in this order** (https://llmstxt.org/):
1. `# Name`: an H1. This is the **only required** section.
2. `> summary`: a blockquote with the key facts.
3. Zero or more paragraphs or lists of detail, **with no headings**.
4. Zero or more `## Section` H2s, each holding a "file list" of `- [name](url): optional notes`.
5. An `## Optional` section by convention holds secondary links an agent can skip.

**Markdown copies of pages.** The spec suggests serving a clean `.md` copy at the same URL,
either `page.html.md` or `page.md`, and `index.html.md` for directory URLs
(https://llmstxt.org/).

**llms-full.txt** is **not in the llmstxt.org spec**. The spec page does not mention it
(https://llmstxt.org/). It is a vendor convention from Mintlify, "developed in collaboration with
Anthropic": one file that joins all page content into Markdown, served at the root and at
`/.well-known/llms-full.txt` (https://www.mintlify.com/docs/ai/llmstxt). For a portfolio, the full
résumé fits in one small file, so `llms-full.txt` can hold the entire CV in Markdown.

**Real-world signal.** The MCP spec's own pages open with "Fetch the complete documentation index
at: https://modelcontextprotocol.io/llms.txt"
(https://modelcontextprotocol.io/specification/2025-06-18/basic/transports).

**Skeleton for this site:**
```markdown
# <Full Name>
> Full-stack TypeScript developer (Node.js, Next.js). Open to <roles>. Based in <city>.

Contact: <email>. Résumé: https://<site>/resume.md

## Projects
- [Project A](https://github.com/...): one-line what/why, stack
## Profiles
- [GitHub](https://github.com/<user>)
- [LinkedIn](https://www.linkedin.com/in/<user>)
## Optional
- [Full résumé as Markdown](https://<site>/llms-full.txt)
```

---

## 2. Making the site legible to agents and crawlers

### 2a. Structured data: `ProfilePage` + `Person` (JSON-LD)

- Google supports `ProfilePage` markup. A "blog 'About Me' page" is a listed valid use, and the
  page must focus on "a single person or organization that is affiliated with the overall website"
  (https://developers.google.com/search/docs/appearance/structured-data/profile-page).
- **Required:** `mainEntity` (a `Person`) with `name`. **Recommended:** `dateCreated`,
  `dateModified`, and on the Person: `alternateName` (handle), `description`, `image`, `sameAs`,
  `identifier` (same URL). Google says not to use a placeholder image in `image` (same URL).
- schema.org `Person` also has `jobTitle`, `knowsAbout`, `worksFor`, `alumniOf`, `email`, and
  `url`. `knowsAbout` indicates "a topic that is known about - suggesting possible expertise but
  not implying it". `sameAs` is a "URL of a reference Web page that unambiguously indicates the
  item's identity" (https://schema.org/Person).
- Google does not guarantee a rich result
  (https://developers.google.com/search/docs/appearance/structured-data/profile-page). The main
  value here is giving a machine-readable identity to any agent that parses the page.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "dateModified": "2026-11-28",
  "mainEntity": {
    "@type": "Person",
    "name": "<Full Name>",
    "alternateName": "<github-handle>",
    "jobTitle": "Full-Stack Developer",
    "description": "Full-stack TypeScript developer (Node.js, Next.js).",
    "url": "https://<site>/",
    "image": "https://<site>/img/<photo>.jpg",
    "knowsAbout": ["TypeScript", "Node.js", "Next.js", "React"],
    "sameAs": ["https://github.com/<user>", "https://www.linkedin.com/in/<user>"]
  }
}
</script>
```

### 2b. robots.txt and AI crawlers

Each vendor runs **separate tokens** for training, search indexing, and user-initiated fetches. A
portfolio exists to be found, so the sensible default is to allow the search and user-fetch
agents and to make a deliberate choice about training.

| Vendor | Token | Purpose | Source |
|---|---|---|---|
| OpenAI | `GPTBot` | Training. Disallowing it signals that content "should not be used in training" | https://developers.openai.com/api/docs/bots |
| OpenAI | `OAI-SearchBot` | ChatGPT search. Opted-out sites "will not be shown in ChatGPT search answers" | same |
| OpenAI | `ChatGPT-User` | User-initiated visits. "robots.txt rules may not apply" | same |
| Anthropic | `ClaudeBot` | Training data | https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler |
| Anthropic | `Claude-SearchBot` | Search indexing. Blocking it "may reduce your site's visibility" | same |
| Anthropic | `Claude-User` | Fetches pages when a user asks Claude a question | same |
| Google | `Google-Extended` | Control token only, with no separate crawler. Governs Gemini training and grounding. It "does not impact a site's inclusion in Google Search nor is it used as a ranking signal" | https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers |

Notes:
- OpenAI says robots.txt changes take about 24 hours to apply (https://developers.openai.com/api/docs/bots).
- Anthropic honours `Crawl-delay` and advises against IP blocking as an opt-out (Anthropic URL above).
- Google intends to support an AIPREF training-preference signal (`user-agent: __usage_ai-training`)
  in early 2027 (https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers).
  Check this again before relying on it.

Suggested `robots.txt` for a portfolio that wants maximum discoverability:
```
User-agent: *
Allow: /

# To opt out of model training only, uncomment:
# User-agent: GPTBot
# Disallow: /
# User-agent: ClaudeBot
# Disallow: /
# User-agent: Google-Extended
# Disallow: /

Sitemap: https://<site>/sitemap.xml
```

---

## 3. Should a portfolio expose an MCP server?

- MCP defines two standard transports: **stdio**, where the client launches the server as a
  subprocess, and **Streamable HTTP**, where "the server operates as an independent process" and
  "MUST provide a single HTTP endpoint path ... that supports both POST and GET methods". Servers
  "MUST validate the `Origin` header" and "SHOULD implement proper authentication"
  (https://modelcontextprotocol.io/specification/2025-06-18/basic/transports).
- **Feasibility on a static host: no.** Static file hosting cannot answer JSON-RPC POSTs. A remote
  MCP server would need a serverless function or worker, plus the security work above.
- **Verdict:** A portfolio MCP server is a novelty, not an established pattern. llms.txt plus
  JSON-LD gives agents the same facts at no running cost. A cheaper way to signal MCP skill is to
  publish a small open-source MCP server as a *project* (for example an npm `stdio` server that
  returns résumé data), and link it from the portfolio.

---

## 4. "Chat with my résumé" widgets

- **Do not put a provider API key in browser JavaScript.** OpenAI: "Never deploy your key in
  client-side environments like browsers or mobile apps ... Requests should always be routed through
  your own backend server" (https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety).
  Anthropic: never include keys "directly in your code or configuration files", and use spend
  limits as a guard against leaked keys
  (https://support.claude.com/en/articles/9767949-api-key-best-practices-keeping-your-keys-safe-and-secure).
- On a static site, a real LLM chat therefore needs a proxy: a serverless function holding the key,
  with rate limiting and a spend cap. That breaks the "no backend" constraint and creates a cost
  and abuse surface.
- **No-backend alternative (recommended):** a scripted "agent terminal". Keep a local
  `data/profile.json` with projects, skills, and experience. A small command parser handles
  `help`, `whoami`, `ls projects`, `cat resume`, and `contact`, and can print fake
  "tool-call" lines before each answer. The output is deterministic and free, cannot be
  prompt-injected, and stays honest about what it is. The same JSON can feed llms.txt by hand.
- Label it truthfully, for example "scripted demo, not an LLM", so visitors are not misled.

---

## 5. Accessibility for animated and terminal-style UIs

- **`prefers-reduced-motion`** detects a user setting "to minimize the amount of non-essential
  motion". Its values are `reduce` and `no-preference`
  (https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion). Under
  `reduce`, show the final typed text at once and turn off fades and parallax. Check it in JS
  with `matchMedia('(prefers-reduced-motion: reduce)')` before starting any typing loop.
- **WCAG 2.2** (https://www.w3.org/TR/WCAG22/):
  - **2.2.2 Pause, Stop, Hide (A):** moving, blinking, or scrolling content that starts
    automatically and lasts more than 5 seconds needs a way to pause, stop, or hide it. An
    endlessly looping typing headline falls under this, so provide a pause control or stop the
    loop.
  - **2.3.3 Animation from Interactions (AAA):** "Motion animation triggered by interaction can be
    disabled, unless the animation is essential."
  - **1.4.3 Contrast (Minimum) (AA):** at least 4.5:1 for text, and 3:1 for large text. Dim grey
    "terminal comment" text often fails this.
  - **1.4.11 Non-text Contrast (AA):** at least 3:1 for UI components and focus indicators.
  - **2.4.7 Focus Visible (AA)** and **2.4.11 Focus Not Obscured (Minimum) (AA)** apply to command
    palettes and terminal inputs.
- **Live regions for typing effects** (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions):
  - Do **not** put a character-by-character typing element in a live region, because it announces
    every keystroke. Instead give screen readers the full string (visually hidden text) and mark
    the animated span `aria-hidden="true"`.
  - For a terminal transcript, use `role="log"` with a redundant `aria-live="polite"`. "Normally,
    only `aria-live="polite"` is used", and assertive "will interrupt any announcement".
  - "The most reliable way to ensure that live regions are registered is to include them in the
    initial markup". Start the region empty and append to it afterwards.

---

## 6. Performance for static sites

- **Core Web Vitals "good" thresholds,** measured at the 75th percentile: **LCP ≤ 2.5 s**,
  **INP ≤ 200 ms**, **CLS ≤ 0.1** (https://web.dev/articles/vitals).
- **Fonts:** `font-display: swap` gives "an extremely small block period and an infinite swap
  period". `optional` has "no swap period", which avoids late swaps that shift layout
  (https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/font-display). Self-host `woff2`
  files, or at least load Google Fonts with a `<link>` in `<head>` instead of a CSS `@import`
  (an `@import` adds a sequential request). Limit the number of weights.
- **Images:** "prefer WebP or AVIF". Use `<picture>` with a JPEG or PNG fallback
  (https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types). Use
  `loading="lazy"` only below the fold: "Don't lazy-load images that are likely to be in-viewport
  when the page loads, especially LCP images". Use `fetchpriority="high"` on the hero image, and
  put `width`/`height` on every `<img>` to prevent CLS
  (https://web.dev/articles/browser-level-image-lazy-loading).
- **Third-party JS:** every external script (icon kits, typing libraries) costs main-thread time
  that counts toward INP. A typing effect takes about 20 lines of vanilla JS, and inline SVG icons
  can replace an icon-font kit. (This is engineering judgement, consistent with the INP guidance
  at https://web.dev/articles/vitals.)

---

## 7. Visual conventions that signal "agentic" (observed, not sourced)

Primary sources do not exist for these. They are conventions seen on 2025-26 developer sites and
in AI tools, so treat them as taste, not fact:
- **Terminal/CLI aesthetic:** monospace type, a prompt glyph (`$`, `>`, `❯`), a blinking caret,
  dark-first palettes with one accent colour.
- **Tool-call / trace logs:** output styled like an agent run, with lines such as
  `→ read_file("projects.json")`, `✓ 3 results (12ms)`, collapsible "thinking" or step blocks,
  and status chips (running, done).
- **Command palette (⌘K / Ctrl+K):** a fuzzy-search overlay to jump to sections, copy the email,
  or toggle the theme. It should follow the WAI-ARIA combobox/listbox patterns and keep a visible
  focus indicator (see section 5).
- **"Machine-readable" badges:** visible links to `/llms.txt`, `/resume.md`, or JSON, which show
  that the developer thinks about agent consumers.
- **Restraint:** the strongest examples pair one terminal or trace motif with otherwise plain,
  fast, readable layout, rather than decorating the whole site with it.

---

## Recommendations for this site

Based on the current `index.html`, `css/style.css`, and `script.js`:

1. **Add `/llms.txt`** at the repo root, following the section 1 skeleton: H1 name, a summary
   blockquote, then Projects, Profiles, and Optional lists.
2. **Add `/llms-full.txt`** (or `/resume.md`) with the full CV in Markdown, linked from llms.txt
   and from the page footer.
3. **Embed `ProfilePage` + `Person` JSON-LD** in `<head>`, with real `sameAs` links (GitHub,
   LinkedIn) and `knowsAbout` listing the TS, Node, and Next stack.
4. **Add `robots.txt`** (allow all, and add `Sitemap:`) plus a one-URL `sitemap.xml`. Decide
   deliberately on `GPTBot`, `ClaudeBot`, and `Google-Extended` (training), and keep the search
   bots allowed.
5. **Skip a live MCP server.** If MCP is worth showing, build a tiny open-source `stdio` résumé
   MCP server as a portfolio project instead.
6. **Build the "agent terminal" as a scripted simulation** driven by a local `profile.json`, with
   no API keys, and label it as scripted.
7. **Replace typed.js (unpkg)** with a small vanilla typing function that respects
   `prefers-reduced-motion`, stops after one pass or has a pause button (WCAG 2.2.2), and exposes
   the full text to screen readers while the animated span is `aria-hidden`.
8. **Wrap the existing `fadeInUp` animations** in `@media (prefers-reduced-motion: no-preference)`,
   or neutralise them under `reduce`.
9. **Fix image markup:** add `width`/`height` to every `<img>`, convert the PNG/JPEG screenshots to
   WebP or AVIF with `<picture>` fallbacks, lazy-load project images, and set
   `fetchpriority="high"` on the hero image. Write real `alt` text where it is empty today (about
   image, Project_6, logo).
10. **Fonts:** move the Poppins `@import` out of `style.css` into a `<link rel="preconnect">` +
    `<link rel="stylesheet">` in `<head>`, or self-host `woff2` files. Keep `display=swap` (already
    present) and trim the weights. If going terminal-style, add one monospace face rather than
    another sans.
11. **Replace the Font Awesome kit script** with inline SVG icons to cut a render-affecting
    third-party script.
12. **Check contrast** for any dim "terminal comment" colours (4.5:1 for text, 3:1 for focus rings
    and UI), and make sure a ⌘K palette, if added, is fully keyboard-operable with visible focus.
13. **Measure** with Lighthouse or PageSpeed Insights against LCP ≤ 2.5 s, INP ≤ 200 ms, and
    CLS ≤ 0.1 after the changes.
