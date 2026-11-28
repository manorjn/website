(() => {
  "use strict";
  const P = window.PROFILE;
  const $ = (s, el = document) => el.querySelector(s);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => (reduced ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));

  $("#year").textContent = new Date().getFullYear();

  /* ============ agent terminal ============ */
  const out = $("#term-out");
  const form = $("#term-form");
  const input = $("#agent-input");
  let runId = 0;

  const line = (cls, html) => {
    const p = document.createElement("p");
    p.className = cls;
    p.innerHTML = html;
    out.appendChild(p);
    out.scrollTop = out.scrollHeight;
    return p;
  };
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // Stream HTML word-by-word visually; screen readers get one announcement with the full text at the end.
  async function stream(cls, html, id) {
    const p = line(cls, "");
    if (reduced) { p.innerHTML = html; return; }
    const visual = document.createElement("span");
    visual.setAttribute("aria-hidden", "true");
    p.appendChild(visual);
    const tokens = html.split(/(<[^>]+>|\s+)/).filter(Boolean);
    let buf = "";
    for (const t of tokens) {
      if (id !== runId) break;
      buf += t;
      if (t.startsWith("<") || /^\s+$/.test(t)) continue;
      visual.innerHTML = buf;
      out.scrollTop = out.scrollHeight;
      await sleep(18);
    }
    p.innerHTML = html; // final, accessible text replaces the visual-only span
    out.scrollTop = out.scrollHeight;
  }

  async function runTools(tools, id) {
    for (const [name, arg, res] of tools) {
      if (id !== runId) return;
      const t = line("t-tool", `${esc(name)}(<span class="t-dim">${esc(arg)}</span>)`);
      await sleep(280);
      t.insertAdjacentHTML("beforeend", ' <span class="t-ok">✓</span>');
      line("t-res", esc(res));
      await sleep(160);
    }
  }

  const keyRe = (k) => new RegExp(`(^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z0-9])`, "i");
  function match(q) {
    const s = q.toLowerCase().trim();
    if (s === "?") return P.intents.find((i) => i.id === "help");
    let best = null, score = 0;
    for (const intent of P.intents) {
      let sc = 0;
      for (const k of intent.keys) if (keyRe(k).test(s)) sc += k.length;
      if (sc > score) { score = sc; best = intent; }
    }
    return best;
  }

  async function ask(q, { silentPrompt = false } = {}) {
    q = q.trim();
    if (!q) return;
    const id = ++runId;
    if (/^(clear|cls|reset)$/i.test(q)) {
      out.innerHTML = "";
      line("t-dim", "cleared. type <b>help</b> to start.");

      return;
    }
    if (!silentPrompt) line("t-user", esc(q));
    const intent = match(q);
    await sleep(200);
    if (!intent) {
      await stream("t-ans", P.fallback, id);
    } else {
      await runTools(intent.tools, id);
      await stream("t-ans", intent.answer, id);
    }
  }

  async function boot() {
    const id = ++runId;
    const b = P.boot;
    line("t-dim", "portfolio-agent v2 · scripted, runs locally in your browser");
    const u = line("t-user", "");
    if (reduced) u.textContent = b.prompt;
    else {
      const vis = document.createElement("span");
      vis.setAttribute("aria-hidden", "true");
      u.appendChild(vis);
      for (const ch of b.prompt) {
        if (id !== runId) break;
        vis.textContent += ch;
        await sleep(28);
      }
      u.textContent = b.prompt;
    }
    await sleep(250);
    await runTools(b.tools, id);
    await stream("t-ans", b.answer, id);
    if (id === runId) line("t-dim", b.outro);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value;
    input.value = "";
    ask(q);
  });
  $("#term-chips").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-q]");
    if (btn) ask(btn.dataset.q);
  });
  $("#ask-cta").addEventListener("click", (e) => {
    e.preventDefault();
    input.focus({ preventScroll: true });
    $(".term").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
  });

  // start the boot sequence once the terminal is on screen (it is, above the fold, on most viewports)
  const termObs = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) { termObs.disconnect(); boot(); }
  });
  termObs.observe(out);

  /* ============ copy email ============ */
  const toast = $("#toast");
  $("#copy-email").addEventListener("click", async (e) => {
    const email = e.currentTarget.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      toast.textContent = "✓ copied " + email;
    } catch {
      toast.textContent = email;
    }
    setTimeout(() => (toast.textContent = ""), 3000);
  });

  /* ============ command palette ============ */
  const dlg = $("#palette");
  const pq = $("#palette-q");
  const list = $("#palette-list");
  const go = (hash) => () => { location.hash = hash; };
  const commands = [
    { label: "Go to experience", hint: "#work", run: go("#work") },
    { label: "Go to projects", hint: "#projects", run: go("#projects") },
    { label: "Go to stack", hint: "#stack", run: go("#stack") },
    { label: "Go to about", hint: "#about", run: go("#about") },
    { label: "Go to contact", hint: "#contact", run: go("#contact") },
    { label: "Open resume", hint: "pdf ↗", run: () => window.open(P.resume, "_blank", "noopener") },
    { label: "Copy email address", hint: "clipboard", run: () => $("#copy-email").click() },
    { label: "Ask agent: why hire you?", hint: "agent", run: () => { location.hash = "#top"; ask("why hire you?"); } },
    { label: "Ask agent: tell me about Oilex", hint: "agent", run: () => { location.hash = "#top"; ask("tell me about oilex"); } },
    { label: "Open GitHub", hint: "↗", run: () => window.open(P.github, "_blank", "noopener") },
    { label: "Open LinkedIn", hint: "↗", run: () => window.open(P.linkedin, "_blank", "noopener") },
    { label: "View llms.txt", hint: "for agents", run: () => (location.href = "./llms.txt") },
  ];
  let filtered = commands, sel = 0;

  function render() {
    const q = pq.value.toLowerCase().trim();
    filtered = commands.filter((c) => (c.label + " " + c.hint).toLowerCase().includes(q));
    if (!filtered.length && q) {
      filtered = [{ label: `Ask agent: "${pq.value.trim()}"`, hint: "agent", run: () => { location.hash = "#top"; ask(pq.value); } }];
    }
    sel = Math.min(sel, filtered.length - 1);
    list.innerHTML = "";
    filtered.forEach((c, i) => {
      const li = document.createElement("li");
      li.id = "cmd-" + i;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", String(i === sel));
      li.innerHTML = `<span>${esc(c.label)}</span><span>${esc(c.hint)}</span>`;
      li.addEventListener("click", () => exec(i));
      list.appendChild(li);
    });
    pq.setAttribute("aria-activedescendant", filtered.length ? "cmd-" + sel : "");
    $("#cmd-" + sel)?.scrollIntoView({ block: "nearest" });
  }
  function exec(i) {
    const c = filtered[i];
    dlg.close();
    if (c) c.run();
  }
  function openPalette() {
    if (dlg.open) return;
    pq.value = "";
    sel = 0;
    render();
    dlg.showModal();
    pq.focus();
  }

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  if (!isMac) $("#palette-open kbd").textContent = "Ctrl K";
  $("#palette-open").addEventListener("click", openPalette);
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      dlg.open ? dlg.close() : openPalette();
    }
  });
  pq.addEventListener("input", () => { sel = 0; render(); });
  pq.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % filtered.length; render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + filtered.length) % filtered.length; render(); }
    else if (e.key === "Enter") { e.preventDefault(); exec(sel); }
  });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  /* ============ scroll reveal (motion opt-in handled in CSS) ============ */
  if (!reduced && "IntersectionObserver" in window) {
    const els = document.querySelectorAll(".step, .card, .stack > div, .about > *");
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => { el.classList.add("reveal"); io.observe(el); });
  }
})();
