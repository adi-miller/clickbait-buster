(() => {
  const hostMatches = (p) => p.hosts.some((h) => location.hostname === h || location.hostname.endsWith("." + h));
  const provider = (self.CBProviders || []).find(hostMatches) || (self.CBProviders || [])[0];
  if (!provider) return;
  const ARTICLE_SEL = provider.articleSelector;
  const TITLE_SEL = provider.titleSelector || "h1, h2, h3";
  const MAX_CHARS = 30000;
  const MIN_TEXT = 300;
  const MAX_TURNS = 12;
  const isArticlePage = provider.isArticlePage(location);

  // UI language follows the site: provider.lang, else <html lang>, else the script of the page title.
  const I18N = self.CB_I18N;
  const pageLang = (provider.lang || document.documentElement.lang || "").slice(0, 2).toLowerCase() ||
    (/[\u0590-\u05ff]/.test(document.title) ? "he" : /[\u0600-\u06ff]/.test(document.title) ? "ar" : "en");
  const tr = (k) => (I18N[pageLang] && I18N[pageLang][k]) || I18N.en[k];
  const isRtl = self.CB_RTL.includes(pageLang);

  const convs = new Map(); // url -> { title, textPromise, messages }

  const css = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .charm { position: absolute; width: 30px; height: 30px; border-radius: 50%; background: linear-gradient(135deg,#e8353f,#b3141d); color: #fff;
      display: none; align-items: center; justify-content: center; font-size: 15px; cursor: pointer; pointer-events: auto;
      box-shadow: 0 3px 10px rgba(0,0,0,.35); user-select: none; z-index: 2; transition: transform .15s; }
    .charm:hover { transform: scale(1.12); }
    .charm.show { display: flex; }
    .panel { position: absolute; width: 380px; max-width: calc(100vw - 16px); display: none; flex-direction: column; overflow: hidden;
      background: #fff; color: #1f2328; border-radius: 16px; box-shadow: 0 12px 40px rgba(0,0,0,.28), 0 0 0 1px rgba(0,0,0,.06);
      font: 14px/1.55 system-ui, "Segoe UI", Arial, sans-serif; pointer-events: auto; z-index: 3; }
    .panel[dir=rtl] { direction: rtl; text-align: right; }
    .panel[dir=ltr] { direction: ltr; text-align: left; }
    .panel[dir=ltr] .m.user { border-bottom-right-radius: 14px; border-bottom-left-radius: 4px; }
    .panel[dir=ltr] .m.bot { border-bottom-left-radius: 14px; border-bottom-right-radius: 4px; }
    .panel.show { display: flex; animation: pop .14s ease-out; }
    @keyframes pop { from { opacity: 0; transform: translateY(-4px) scale(.98); } to { opacity: 1; transform: none; } }
    .head { display: flex; align-items: center; gap: 8px; padding: 10px 14px; background: linear-gradient(135deg,#e8353f,#b3141d); color: #fff; font-weight: 600; font-size: 13px; }
    .head .t { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .head .n { font-weight: 400; font-size: 11px; opacity: .85; white-space: nowrap; }
    .head .x { cursor: pointer; border: 0; background: rgba(255,255,255,.2); color: #fff; width: 22px; height: 22px; border-radius: 50%; font-size: 15px; line-height: 1; }
    .head .x:hover { background: rgba(255,255,255,.35); }
    .msgs { max-height: 46vh; min-height: 56px; overflow-y: auto; padding: 12px 14px 6px; display: flex; flex-direction: column; gap: 8px; }
    .m { padding: 8px 12px; border-radius: 14px; white-space: pre-wrap; max-width: 94%; }
    .m.user { background: #d3202a; color: #fff; align-self: flex-start; border-bottom-right-radius: 4px; }
    .m.bot { background: #f3f4f6; align-self: flex-end; border-bottom-left-radius: 4px; }
    .m.bot :is(ul, ol) { margin: 0; padding-inline-start: 1.75em; }
    .m.err { background: #fdeaea; color: #b00; align-self: stretch; max-width: 100%; }
    .m.wait { color: #999; letter-spacing: 3px; }
    .pills { display: flex; flex-wrap: wrap; gap: 6px; padding: 4px 14px 10px; }
    .pills:empty { display: none; }
    .fb { display: none; align-items: center; justify-content: flex-end; gap: 2px; padding: 0 10px 6px; }
    .fb button { cursor: pointer; border: 0; background: none; border-radius: 6px; padding: 2px 7px; font-size: 16px; opacity: .75; transition: opacity .15s; }
    .fb button:hover { opacity: 1; background: #f3f4f6; }
    .consent { display: none; flex-direction: column; gap: 8px; padding: 10px 12px 12px; }
    .panel.consenting > :not(.head):not(.consent) { display: none; }
    .panel.consenting .consent { display: flex; }
    .consent .ct { font-size: 13.5px; }
    .consent textarea { width: 100%; box-sizing: border-box; min-height: 84px; resize: vertical; padding: 8px 10px; border: 1px solid #d0d5db; border-radius: 12px; font: 13px/1.45 system-ui, "Segoe UI", Arial, sans-serif; direction: inherit; outline: none; }
    .consent textarea:focus { border-color: #d3202a; box-shadow: 0 0 0 3px rgba(211,32,42,.15); }
    .share { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
    .share > span { color: #8a8f98; font-size: 11.5px; margin-inline-end: 2px; }
    .opt { cursor: pointer; padding: 2px 9px; border-radius: 999px; border: 1px solid #e1e4e8; color: #8a8f98; font-size: 12px; background: #fff; user-select: none; text-decoration: line-through; }
    .opt.on { border-color: #f1c4c7; background: #fff3f3; color: #b3141d; text-decoration: none; }
    .consent .note { margin: 0; color: #8a8f98; font-size: 11px; }
    .cbtns { display: flex; gap: 8px; }
    .cbtns button { cursor: pointer; padding: 6px 14px; border-radius: 999px; border: 1px solid #d0d5db; background: #fff; font: inherit; }
    .cbtns button.ok { flex: 1; border: 0; background: #d3202a; color: #fff; font-weight: 600; }
    .cbtns button.ok:hover { background: #b3141d; }
    .pill { cursor: pointer; border: 1px solid #f1c4c7; color: #b3141d; background: #fff6f6; border-radius: 999px; padding: 4px 12px; font: 13px system-ui, "Segoe UI", Arial, sans-serif; transition: background .12s; }
    .pill:hover { background: #fde0e2; }
    .row { display: flex; gap: 8px; padding: 10px 14px 12px; border-top: 1px solid #eee; }
    input { flex: 1; min-width: 0; padding: 8px 14px; border: 1px solid #d0d5db; border-radius: 999px; font: inherit; direction: inherit; outline: none; }
    input:focus { border-color: #d3202a; box-shadow: 0 0 0 3px rgba(211,32,42,.15); }
    button.go { cursor: pointer; padding: 0 16px; border: 0; border-radius: 999px; background: #d3202a; color: #fff; font: inherit; font-weight: 600; }
    button.go:disabled { opacity: .5; cursor: default; }
  `;
  const host = document.createElement("div");
  host.setAttribute("data-clickbait-buster", "1");
  host.style.cssText = "position:absolute;top:0;left:0;width:0;height:0;z-index:2147483647;";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
    <style>${css}</style>
    <div class="charm" data-t="charm" data-attr="title">✨</div>
    <div class="panel" dir="ltr">
      <div class="head"><span class="t"></span><button class="x" data-t="close" data-attr="title">×</button></div>
      <div class="msgs"></div>
      <div class="pills"></div>
      <div class="fb"><button class="up" data-t="helpful" data-attr="title">👍</button><button class="down" data-t="notHelpful" data-attr="title">👎</button></div>
      <div class="row"><input data-t="placeholder" data-attr="placeholder"><button class="go" data-t="send">x</button></div>
      <div class="consent">
        <b class="ct"></b>
        <textarea data-t="commentPh" data-attr="placeholder"></textarea>
        <div class="share"><span data-t="share">x</span>
          <span class="opt on" data-k="provider" data-t="optProvider">x</span><span class="opt on" data-k="model" data-t="optModel">x</span><span class="opt on" data-k="link" data-t="optLink">x</span><span class="opt on" data-k="response" data-t="optResponse">x</span></div>
        <p class="note" data-t="note">x</p>
        <div class="cbtns"><button class="ok" data-t="cont">x</button><button class="cancel" data-t="cancel">x</button></div>
      </div>
    </div>`;
  root.querySelector(".panel").setAttribute("dir", isRtl ? "rtl" : "ltr");
  root.querySelectorAll("[data-t]").forEach((el) => {
    const v = tr(el.dataset.t);
    if (el.dataset.attr) el.setAttribute(el.dataset.attr, v); else el.textContent = v;
  });
  document.documentElement.appendChild(host);

  const charm = root.querySelector(".charm");
  const panel = root.querySelector(".panel");
  const titleEl = root.querySelector(".t");
  const msgsEl = root.querySelector(".msgs");
  const pillsEl = root.querySelector(".pills");
  const fbEl = root.querySelector(".fb");
  const consentEl = root.querySelector(".consent");

  // Opens a pre-filled GitHub issue; GitHub shows its own sign-in page if the user isn't signed in.
  const FEEDBACK_REPO = "adi-miller/clickbait-buster";
  async function sendFeedback(good, opts) {
    if (!current) return;
    const url = current.url;
    const c = convs.get(url);
    const last = c && [...c.messages].reverse().find((m) => m.role === "assistant" && !m.err);
    const info = await chrome.runtime.sendMessage({ type: "feedbackInfo" }).catch(() => null);
    const { model = "", provider = "" } = info || {};
    const prefix = good ? "👍" : "👎";
    let title = `${prefix} Feedback`;
    if (opts.comment) {
      // Race the LLM against a short timeout so the new tab still opens within the click's user activation.
      const r = await Promise.race([
        chrome.runtime.sendMessage({ type: "feedbackTitle", text: opts.comment }).catch(() => null),
        new Promise((res) => setTimeout(() => res(null), 3500))
      ]);
      if (r && r.ok && r.title) title = `${prefix} ${r.title}`;
    }
    const u = new URL(`https://github.com/${FEEDBACK_REPO}/issues/new`);
    u.searchParams.set("title", title);
    u.searchParams.set("labels", good ? "thumbs-up" : "thumbs-down");
    // The whole URL must stay under GitHub's limit, so shrink the quoted response, then the comment, until it fits.
    const build = (respLen, comment) => {
      const lines = [`**Rating:** ${good ? "👍 helpful" : "👎 not helpful"}`];
      if (opts.link) lines.push(`**Article:** ${url}`);
      if (opts.provider) lines.push(`**Provider:** ${provider}`);
      if (opts.model) lines.push(`**Model:** ${model}`);
      if (opts.response && last && respLen > 0) {
        // A code fence stops model or article text from creating mentions, links or markdown.
        const body = last.content.slice(0, respLen).replace(/`{3,}/g, "'''");
        lines.push("", "**Model response:**", "", "```", body, "```");
      }
      lines.push("", "**Feedback:**", "", comment || "_(none)_");
      u.searchParams.set("body", lines.join("\n"));
      return u.toString();
    };
    const MAX_URL = 7500;
    let respLen = 3000, comment = opts.comment;
    let href = build(respLen, comment);
    while (href.length > MAX_URL && respLen > 0) href = build((respLen = respLen > 200 ? Math.floor(respLen / 2) : 0), comment);
    while (href.length > MAX_URL && comment.length > 200) href = build(respLen, (comment = comment.slice(0, Math.floor(comment.length * 0.7))));
    window.open(href, "_blank", "noopener");
  }

  let pendingGood = true;
  function setConsent(on) { panel.classList.toggle("consenting", on); }
  async function askConsent(good) {
    pendingGood = good;
    consentEl.querySelector(".ct").textContent = tr(good ? "consentUp" : "consentDown");
    consentEl.querySelector("textarea").value = "";
    if (!good) {
      const c = current && convs.get(current.url);
      const e = c && c.messages.length && c.messages[c.messages.length - 1];
      if (e && e.err && !e.setup) consentEl.querySelector("textarea").value = e.content.slice(0, 2000);
    }
    consentEl.querySelectorAll(".opt").forEach((o) => o.classList.add("on"));
    setConsent(true);
    consentEl.querySelector("textarea").focus({ preventScroll: true });
  }
  const fbText = consentEl.querySelector("textarea");
  ["keydown", "keyup", "keypress"].forEach((t) => fbText.addEventListener(t, (e) => e.stopPropagation()));
  consentEl.querySelectorAll(".opt").forEach((o) => { o.onclick = () => o.classList.toggle("on"); });
  consentEl.querySelector(".cancel").onclick = () => setConsent(false);
  consentEl.querySelector(".ok").onclick = () => {
    const v = (k) => consentEl.querySelector(`[data-k=${k}]`).classList.contains("on");
    setConsent(false);
    sendFeedback(pendingGood, { provider: v("provider"), model: v("model"), link: v("link"), response: v("response"), comment: fbText.value.trim().slice(0, 2000) });
  };
  fbEl.querySelector(".up").onclick = () => askConsent(true);
  fbEl.querySelector(".down").onclick = () => askConsent(false);

  function renderPills(c) {
    const hasAnswer = c.messages.some((m) => m.role === "assistant");
    fbEl.style.display = hasAnswer ? "flex" : "none";
    pillsEl.replaceChildren();
    (c.suggestions || []).forEach((q) => {
      const b = document.createElement("button");
      b.className = "pill";
      b.textContent = q;
      b.onclick = () => send(q);
      pillsEl.append(b);
    });
  }

  function stream(msg, onDelta) {
    return new Promise((resolve, reject) => {
      const port = chrome.runtime.connect({ name: "stream" });
      port.onMessage.addListener((m) => {
        if (m.delta) onDelta(m.delta);
        else if (m.error) { port.disconnect(); reject(new Error(m.error)); }
        else if (m.done) { port.disconnect(); resolve(m); }
      });
      port.onDisconnect.addListener(() => reject(new Error("connection closed")));
      port.postMessage(msg);
    });
  }

  // Streams an answer into a live bubble; returns { text, questions }.
  async function streamInto(c, msg) {
    let text = "";
    let bubble = null;
    const onDelta = (d) => {
      text += d;
      if (!current || convs.get(current.url) !== c) return;
      if (!bubble) {
        const w = msgsEl.querySelector(".wait");
        if (w) w.remove();
        bubble = addBubble("bot", text);
      } else renderAnswer(bubble, text);
      msgsEl.scrollTop = msgsEl.scrollHeight;
    };
    const r = await stream(msg, onDelta);
    return { text: text.trim(), questions: r.questions || [] };
  }

  async function summarize(c, url) {
    busy = true;
    goBtn.disabled = true;
    c.messages = [{ role: "user", content: "Summarize the article", hidden: true }];
    renderMsgs(c);
    addBubble("bot wait", "•••");
    try {
      if (!c.textPromise) c.textPromise = loadArticle(url, c.title);
      const art = await c.textPromise;
      const r = await streamInto(c, { type: "summarize", url, title: art.title, teaser: c.title, text: art.text });
      c.messages.push({ role: "assistant", content: r.text });
      c.suggestions = r.questions;
    } catch (e) {
      c.textPromise = null;
      c.messages = [errMsg(e)];
    }
    busy = false;
    goBtn.disabled = false;
    if (current && current.url === url) {
      renderMsgs(c);
      renderPills(c);
      input.focus({ preventScroll: true });
    }
  }

  const input = root.querySelector("input");
  const goBtn = root.querySelector(".go");

  let current = null; // { url, title, el }
  let busy = false;
  let hideTimer, closeTimer;

  // Some sites identify the article in the query string (e.g. Globes ?did=); providers list those params in keepQuery.
  const normUrl = (href) => {
    const u = new URL(href, location.href);
    const q = (provider.keepQuery || []).filter((k) => u.searchParams.has(k)).map((k) => `${k}=${u.searchParams.get(k)}`);
    return u.origin + u.pathname + (q.length ? "?" + q.join("&") : "");
  };

  // Links matching articleSelector, optionally narrowed by the provider's linkFilter (for URL shapes CSS can't express).
  const isArticleLink = (a) => !provider.linkFilter || provider.linkFilter(a);
  const articleLinks = (el) => {
    const links = el.querySelectorAll ? [...el.querySelectorAll(ARTICLE_SEL)] : [];
    if (el.matches && el.matches(ARTICLE_SEL)) links.push(el);
    return links.filter(isArticleLink);
  };

  // Prefer the real title element; labels (e.g. "Exclusive") are separate nodes that textContent would glue to the title.
  function headlineOf(a) {
    const t = a.querySelector(TITLE_SEL);
    const raw = t ? t.textContent : (a.innerText || a.textContent || "");
    return raw.replace(/\s+/g, " ").trim();
  }

  // Largest ancestor of the hovered node that contains exactly one distinct article link.
  function findCard(target) {
    let el = target, best = null;
    while (el && el !== document.body && el !== document.documentElement) {
      const links = articleLinks(el);
      if (links.length > 40) break;
      const urls = new Set(links.map((a) => normUrl(a.href)));
      if (urls.size > 1) break;
      if (urls.size === 1) {
        const r = el.getBoundingClientRect();
        if (r.width >= 120 && r.height >= 50 && r.height < 800 && r.width < innerWidth * 0.95) {
          const [url] = urls;
          const title = links.map(headlineOf).sort((a, b) => b.length - a.length)[0] || "";
          best = { el, url, title };
        }
      }
      el = el.parentElement;
    }
    if (best && new URL(best.url).pathname === location.pathname) return null;
    return best;
  }

  function placeCharm(card) {
    const r = card.el.getBoundingClientRect();
    current = { url: card.url, title: card.title, el: card.el };
    let left = r.left, top = Math.max(r.top, 0);
    // Tall hero cards put the image beside the text; anchor to the text column so the charm is not on the picture.
    const img = card.el.querySelector("img, picture, video");
    const link = articleLinks(card.el)[0];
    if (r.height >= 300 && img && link) {
      const ir = img.getBoundingClientRect();
      let box = link;
      while (box.parentElement && box.parentElement !== card.el && !box.parentElement.contains(img)) box = box.parentElement;
      const br = box.getBoundingClientRect();
      const apart = br.right <= ir.left + 4 || br.left >= ir.right - 4;
      if (apart && br.width >= 120) { left = br.left; top = Math.max(br.top, 0); }
    }
    charm.style.left = Math.max(left, 0) + scrollX + 6 + "px";
    charm.style.top = top + scrollY + 6 + "px";
    charm.classList.add("show");
  }

  function hideCharm() {
    if (isArticlePage || panel.classList.contains("show")) return;
    charm.classList.remove("show");
    current = null;
  }

  function placePanel() {
    if (isArticlePage) {
      panel.style.position = "fixed";
      panel.style.left = "16px";
      panel.style.top = "auto";
      panel.style.bottom = "56px";
      return;
    }
    const c = charm.getBoundingClientRect();
    const w = Math.min(360, innerWidth - 16);
    const x = Math.min(Math.max(c.left, 8), innerWidth - w - 8);
    const y = Math.min(Math.max(c.bottom + 6, 8), Math.max(innerHeight - 320, 8));
    panel.style.left = x + scrollX + "px";
    panel.style.top = y + scrollY + "px";
  }

  function closePanel() {
    panel.classList.remove("show");
    hideCharm();
  }

  function conv(url, title) {
    if (!convs.has(url)) convs.set(url, { title, textPromise: null, messages: [] });
    return convs.get(url);
  }

  // Only create known formatting elements; model output is never parsed as HTML.
  function appendInline(parent, text) {
    const tokens = /`([^`]+)`|(?<!\*)(\*{1,2})(?!\s)([^*]+)(?<!\s)\2(?!\*)/g;
    let start = 0;
    for (const match of text.matchAll(tokens)) {
      const [token, code, marker, value] = match;
      const el = document.createElement(code ? "code" : marker === "**" ? "strong" : "em");
      el.textContent = code || value;
      parent.append(text.slice(start, match.index), el);
      start = match.index + token.length;
    }
    parent.append(text.slice(start));
  }

  function renderAnswer(bubble, text) {
    const body = document.createDocumentFragment();
    let list = null;
    // Keep line breaks in prose for pre-wrap; list items supply their own breaks.
    for (const line of text.split(/(?<=\n)/)) {
      const item = line.match(/^ {0,3}(?:[-+*]|(\d{1,9})[.)])[ \t]+(.+)/);
      if (!item) {
        list = null;
        appendInline(body, line);
        continue;
      }
      const tag = item[1] ? "ol" : "ul";
      if (list?.localName !== tag) {
        list = document.createElement(tag);
        if (item[1]) list.start = Number(item[1]);
        body.append(list);
      }
      const li = document.createElement("li");
      appendInline(li, item[2]);
      list.append(li);
    }
    bubble.replaceChildren(body);
  }

  function addBubble(cls, text) {
    const d = document.createElement("div");
    d.className = "m " + cls;
    // Explicit direction: "auto" flips mid-stream when the first characters are neutral (digits, quotes).
    d.setAttribute("dir", isRtl ? "rtl" : "ltr");
    if (cls === "bot") renderAnswer(d, text);
    else d.textContent = text;
    msgsEl.append(d);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return d;
  }

  function renderMsgs(c) {
    msgsEl.replaceChildren();
    for (const m of c.messages) {
      if (m.hidden) continue;
      const b = addBubble(m.role === "user" ? "user" : m.err ? "err" : "bot", m.content);
      if (m.setup) {
        const btn = document.createElement("button");
        btn.textContent = tr("setupBtn");
        btn.style.cssText = "display:block;margin-top:8px;padding:5px 12px;border:0;border-radius:8px;background:#2563eb;color:#fff;font:inherit;cursor:pointer";
        btn.onclick = () => chrome.runtime.sendMessage({ type: "openOptions" });
        b.appendChild(btn);
      }
    }
  }

  function errMsg(e) {
    const text = String(e.message || e);
    return text === "NOT_CONFIGURED"
      ? { role: "assistant", content: tr("setupMsg"), err: true, setup: true }
      : { role: "assistant", content: tr("errPrefix") + text, err: true };
  }

  function openPanel() {
    if (!current) return;
    setConsent(false);
    const c = conv(current.url, current.title);
    titleEl.textContent = c.title;
    renderMsgs(c);
    panel.classList.add("show");
    placePanel();
    if (!c.textPromise) c.textPromise = loadArticle(current.url, c.title); // prefetch the full article
    c.textPromise.catch(() => {});
    renderPills(c);
    if (!c.messages.some((m) => !m.err) && !busy) summarize(c, current.url);
    else input.focus({ preventScroll: true });
  }

  // ---- article text ----
  function textFromLd(doc) {
    for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        const stack = [JSON.parse(s.textContent)];
        while (stack.length) {
          const o = stack.pop();
          if (Array.isArray(o)) stack.push(...o);
          else if (o && typeof o === "object") {
            if (typeof o.articleBody === "string" && o.articleBody.length > MIN_TEXT) {
              return [o.headline, o.description, o.articleBody].filter(Boolean).join("\n\n");
            }
            stack.push(...Object.values(o));
          }
        }
      } catch (_) {}
    }
    return "";
  }

  function textFromDom(doc) {
    const rootEl = doc.querySelector("article") || doc.querySelector("main") || doc.body;
    const parts = [...rootEl.querySelectorAll("h1, h2, p, .text_editor_paragraph")]
      .map((n) => n.textContent.replace(/\s+/g, " ").trim())
      .filter((t) => t.length > 0);
    return [...new Set(parts)].join("\n");
  }

  // Paywalled pages still expose a headline, description and teaser in their metadata.
  function teaserFromDoc(doc) {
    const parts = [];
    for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        const stack = [JSON.parse(s.textContent)];
        while (stack.length) {
          const o = stack.pop();
          if (Array.isArray(o)) stack.push(...o);
          else if (o && typeof o === "object") {
            for (const k of ["headline", "description", "articleBody"]) if (typeof o[k] === "string") parts.push(o[k].trim());
            stack.push(...Object.values(o));
          }
        }
      } catch (_) {}
    }
    for (const sel of ['meta[name="description"]', 'meta[property="og:description"]']) {
      const m = doc.querySelector(sel);
      if (m && m.content) parts.push(m.content.trim());
    }
    return [...new Set(parts.filter(Boolean))].join("\n\n");
  }

  const MIN_TEASER = 150;
  const TEASER_NOTE = "[Only the opening teaser of this article was available, likely because it is behind a paywall. Say so in one short line, then summarize what is there.]\n\n";

  function extract(doc, fallbackTitle) {
    const h1 = doc.querySelector("h1");
    const title = (h1 && h1.textContent.trim()) || fallbackTitle;
    let text = textFromLd(doc);
    if (text.length < MIN_TEXT) text = textFromDom(doc);
    if (text.length >= MIN_TEXT) return { title, text: text.slice(0, MAX_CHARS) };
    const teaser = teaserFromDoc(doc);
    if (teaser.length < MIN_TEASER) throw new Error(tr("errExtract"));
    return { title, text: TEASER_NOTE + teaser.slice(0, MAX_CHARS) };
  }

  async function loadArticle(url, fallbackTitle) {
    if (isArticlePage && url === normUrl(location.href)) return extract(document, fallbackTitle);
    const r = await chrome.runtime.sendMessage({ type: "fetchHtml", url });
    if (!r || !r.ok) throw new Error(tr("errLoad") + ((r && r.error) || "no response"));
    return extract(new DOMParser().parseFromString(r.html, "text/html"), fallbackTitle);
  }

  // ---- chat ----
  async function send(preset) {
    const q = (typeof preset === "string" ? preset : input.value).trim();
    if (!q || busy || !current) return;
    const url = current.url;
    const c = conv(url, current.title);
    busy = true;
    goBtn.disabled = true;
    if (typeof preset !== "string") input.value = "";
    if (c.suggestions) c.suggestions = c.suggestions.filter((s) => s !== q);
    renderPills(c);
    c.messages.push({ role: "user", content: q });
    renderMsgs(c);
    addBubble("bot wait", "•••");
    try {
      if (!c.textPromise) c.textPromise = loadArticle(url, c.title);
      const art = await c.textPromise;
      const history = c.messages
        .filter((m) => !m.err)
        .slice(-MAX_TURNS * 2)
        .map(({ role, content }) => ({ role, content }));
      const r = await streamInto(c, { type: "chat", url, title: art.title, teaser: c.title, text: art.text, messages: history });
      c.messages.push({ role: "assistant", content: r.text });
    } catch (e) {
      c.textPromise = null; // allow a retry to refetch
      c.messages.push(errMsg(e));
    }
    busy = false;
    goBtn.disabled = false;
    if (current && current.url === url) renderMsgs(c);
    input.focus({ preventScroll: true });
  }

  goBtn.onclick = send;
  input.addEventListener("keydown", (e) => {
    e.stopPropagation(); // keep the site's shortcuts from firing while typing
    if (e.key === "Enter") send();
    if (e.key === "Escape") closePanel();
  });
  ["keyup", "keypress"].forEach((t) => input.addEventListener(t, (e) => e.stopPropagation()));
  root.querySelector(".x").onclick = closePanel;

  // ---- hover wiring ----
  charm.addEventListener("mouseenter", () => {
    clearTimeout(hideTimer);
    openPanel();
  });
  charm.addEventListener("click", openPanel);

  host.addEventListener("mouseenter", () => {
    clearTimeout(hideTimer);
    clearTimeout(closeTimer);
  });
  host.addEventListener("mouseleave", () => {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (!busy && root.activeElement !== input && !input.value) closePanel();
    }, 700);
  });

  if (isArticlePage) {
    const h1 = document.querySelector("h1");
    current = { url: normUrl(location.href), title: (h1 && h1.textContent.trim()) || document.title, el: document.body };
    charm.style.position = "fixed";
    charm.style.left = "16px";
    charm.style.bottom = "16px";
    charm.classList.add("show");
    return;
  }

  document.addEventListener("mouseover", (e) => {
    if (e.target === host) return;
    if (panel.classList.contains("show")) return; // keep the charm fixed while chatting
    const card = findCard(e.target);
    clearTimeout(hideTimer);
    if (card) {
      if (!current || current.el !== card.el) placeCharm(card);
    } else {
      hideTimer = setTimeout(hideCharm, 400);
    }
  });

  document.addEventListener("mousedown", (e) => {
    if (e.target !== host && panel.classList.contains("show")) closePanel();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.classList.contains("show")) closePanel();
  });
})();
