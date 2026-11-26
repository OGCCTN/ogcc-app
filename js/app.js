/* Oak Grove Christian Church app.
   You normally don't need to edit this file. Settings live in js/config.js
   and content lives in the /content folder. */
(function () {
  "use strict";

  const C = window.APP_CONFIG;
  const app = document.getElementById("app");
  const root = document.documentElement;

  /* ============================================================ helpers */
  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const cssUrl = (u) => 'url(&quot;' + esc(String(u).replace(/"/g, "%22")) + '&quot;)';

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const parseDate = (s) => {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s || "");
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  };
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const fmtDate = (s, opts) => {
    const d = parseDate(s);
    return d ? d.toLocaleDateString("en-US", opts || { month: "long", day: "numeric", year: "numeric" }) : "";
  };
  const daysFromToday = (s) => { const d = parseDate(s); return d ? Math.round((d - today()) / 864e5) : null; };
  const isExternal = (href) => /^https?:\/\//i.test(href);
  const store = {
    get(k, d) { try { const v = localStorage.getItem("ogcc:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("ogcc:" + k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  };

  const cache = {};
  async function getJSON(path) {
    if (cache[path]) return cache[path];
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(path + " " + res.status);
    return (cache[path] = await res.json());
  }
  async function getText(path) {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(path + " " + res.status);
    return res.text();
  }
  const byDateDesc = (a, b) => (b.date || "").localeCompare(a.date || "");

  async function getSermons() {
    const list = await getJSON("content/sermons.json");
    return list.slice().sort(byDateDesc).map((s) => Object.assign({ id: s.id || s.date }, s));
  }
  /* Events you add (content/events.json) plus events copied from the church
     website every morning (content/events-website.json, made by a GitHub
     Action). If both have the same title on the same day, yours wins. */
  async function getUpcomingEvents() {
    const mine = await getJSON("content/events.json");
    let site = [];
    try { site = await getJSON("content/events-website.json"); } catch (e) { /* not set up yet */ }
    const key = (e) => (e.date || "") + "|" + String(e.title || "").trim().toLowerCase();
    const seen = new Set(mine.map(key));
    const list = mine.concat((Array.isArray(site) ? site : []).filter((e) => !seen.has(key(e))));
    const t = today();
    return list
      .filter((e) => { const d = parseDate(e.endDate || e.date); return d && d >= t; })
      .sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  }

  const heroImage = C.heroImage || "images/hero.jpg";
  const sermonImage = (s) => (s && s.image) || C.sermonImage || "images/sky.jpg";

  /* ============================================================== icons */
  const P = {
    play: '<circle cx="12" cy="12" r="8.75"/><path d="M10.2 8.6v6.8l5.6-3.4z"/>',
    give: '<path d="M19.5 12.5v6.5a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19v-6.5M3 8h18v4.5H3zM12 20.5V8M12 8H8.2a2.4 2.4 0 1 1 0-4.8C11 3.2 12 8 12 8zm0 0h3.8a2.4 2.4 0 1 0 0-4.8C13 3.2 12 8 12 8z"/>',
    pray: '<path d="M12 20.5s-7.5-4.6-8.9-9.6A4.9 4.9 0 0 1 12 7.3a4.9 4.9 0 0 1 8.9 3.6C19.5 15.9 12 20.5 12 20.5z"/>',
    heart: '<path d="M12 20.5s-7.5-4.6-8.9-9.6A4.9 4.9 0 0 1 12 7.3a4.9 4.9 0 0 1 8.9 3.6C19.5 15.9 12 20.5 12 20.5z"/>',
    list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.6" cy="6.5" r="1.1"/><circle cx="4.6" cy="12" r="1.1"/><circle cx="4.6" cy="17.5" r="1.1"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8.5 3v4M15.5 3v4"/>',
    hello: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
    video: '<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9v6l5-3z"/>',
    phone: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3 7.5 9 6 9-6"/>',
    map: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5a.5.5 0 0 1 .5-.5z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    kids: '<path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    youth: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    share: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 13v5.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V13"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    repeat: '<path d="M17 2.5 20.5 6 17 9.5"/><path d="M3.5 11.5V10a4 4 0 0 1 4-4h13M7 21.5 3.5 18 7 14.5"/><path d="M20.5 12.5V14a4 4 0 0 1-4 4h-13"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    nav: '<path d="M3 11 21 3l-8 18-2-8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'
  };
  const icon = (name) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + (P[name] || P.globe) + "</svg>";
  const chev = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true">' + P.chev + "</svg>";
  const PLAY_SOLID = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l12-7.2a1 1 0 0 0 0-1.72l-12-7.2A1 1 0 0 0 7 4.8z"/></svg>';

  /* Link attributes for tiles/buttons. Special words: give, maps */
  function linkAttrs(link) {
    if (link === "give") {
      return 'href="' + esc(C.givingUrl) + '" data-open-in-church-center-modal="true"';
    }
    if (link === "maps") link = C.mapsUrl;
    if (isExternal(link)) return 'href="' + esc(link) + '" target="_blank" rel="noopener"';
    return 'href="' + esc(link || "#/") + '"';
  }

  /* ============================================= tiny markdown → HTML */
  function inline(s) {
    return esc(s)
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, "$1<em>$2</em>")
      // Fill-in-the-blank lines become boxes people can type in.
      .replace(/(^|[^/\w])_{3,}(?![^<]*>)/g, '$1<input class="blank" aria-label="Fill in the blank" autocomplete="off" autocapitalize="off" spellcheck="false">');
  }
  function markdown(src) {
    const out = [];
    let para = [], list = null, quote = [];
    const flushPara = () => { if (para.length) { out.push("<p>" + para.map(inline).join("<br>") + "</p>"); para = []; } };
    const flushList = () => { if (list) { out.push("<" + list.t + ">" + list.items.map((i) => "<li>" + inline(i) + "</li>").join("") + "</" + list.t + ">"); list = null; } };
    const flushQuote = () => { if (quote.length) { out.push("<blockquote>" + markdown(quote.join("\n")) + "</blockquote>"); quote = []; } };
    const flush = () => { flushPara(); flushList(); flushQuote(); };

    String(src || "").replace(/\r/g, "").split("\n").forEach((line) => {
      let m;
      if (!line.trim()) return flush();
      if ((m = /^>\s?(.*)$/.exec(line))) { flushPara(); flushList(); quote.push(m[1]); return; }
      flushQuote();
      if ((m = /^(#{1,3})\s+(.*)$/.exec(line))) { flush(); const n = m[1].length; out.push("<h" + n + ">" + inline(m[2]) + "</h" + n + ">"); return; }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) { flush(); out.push("<hr>"); return; }
      if ((m = /^\s*[-*+]\s+(.*)$/.exec(line)) || (m = /^\s*\d+[.)]\s+(.*)$/.exec(line))) {
        const t = /^\s*\d/.test(line) ? "ol" : "ul";
        flushPara();
        if (!list || list.t !== t) { flushList(); list = { t: t, items: [] }; }
        list.items.push(m[1]);
        return;
      }
      if (list) { list.items[list.items.length - 1] += " " + line.trim(); return; }
      para.push(line.trim());
    });
    flush();
    return out.join("\n");
  }

  /* ================================================== services / time */
  function to24(t) {
    const m = /^\s*(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m?\.?\s*$/i.exec(t || "");
    if (!m) return null;
    let h = +m[1] % 12; if (/p/i.test(m[3])) h += 12;
    return [h, +(m[2] || 0)];
  }
  const serviceDay = (s) => {
    if (typeof s.day === "number") return s.day;
    const name = String(s.day || s.name || "").toLowerCase();
    const i = DAYS.findIndex((d) => name.indexOf(d) !== -1);
    return i === -1 ? 0 : i;
  };
  const LIVE_WINDOW = 75 * 60000; // a gathering counts as "happening now" for 75 minutes

  /* The next gathering (or the one happening right now). */
  function nextService(now) {
    now = now || new Date();
    let best = null;
    (C.services || []).forEach((s, i) => {
      const hm = to24(s.time); if (!hm) return;
      for (let add = 0; add <= 7; add++) {
        const d = new Date(now); d.setDate(d.getDate() + add); d.setHours(hm[0], hm[1], 0, 0);
        if (d.getDay() !== serviceDay(s)) continue;
        if (d.getTime() + LIVE_WINDOW < now.getTime()) continue;
        if (!best || d < best.start) best = { svc: s, index: i, start: d };
        break;
      }
    });
    if (best) best.live = best.start <= now;
    return best;
  }
  const singular = (name) => String(name || "").replace(/s$/, "");
  /* "Tonight, Wednesday Night at 6:30 PM" / "Sunday Morning at 11:00 AM" */
  function whenLabel(n) {
    const t = today(), d = new Date(n.start); d.setHours(0, 0, 0, 0);
    const diff = Math.round((d - t) / 864e5);
    const prefix = diff === 0 ? (n.start.getHours() >= 17 ? "Tonight, " : "Today, ") : diff === 1 ? "Tomorrow, " : "";
    return prefix + singular(n.svc.name) + " at " + n.svc.time;
  }
  function countdownHTML(n) {
    if (n.live) return "Now";
    let m = Math.max(0, Math.round((n.start - new Date()) / 60000));
    const d = Math.floor(m / 1440); m -= d * 1440;
    const h = Math.floor(m / 60); m -= h * 60;
    const u = (v, l) => v + "<small>" + l + "</small>";
    if (d) return u(d, "d") + u(h, "h");
    if (h) return u(h, "h") + u(String(m).padStart(2, "0"), "m");
    return u(m || 1, "min");
  }

  /* ================================================= chrome + scroll */
  const topbar = document.getElementById("topbar");
  const backBtn = document.getElementById("backBtn");
  const brand = document.getElementById("brand");
  const pageTitle = document.getElementById("pageTitle");
  const tabPill = document.getElementById("tabPill");
  const tabs = Array.from(document.querySelectorAll(".tabbar a"));
  document.getElementById("brandName").textContent = C.shortName;

  const stack = [location.hash || "#/"];
  backBtn.addEventListener("click", () => {
    if (stack.length > 1) history.back(); else location.hash = "#/";
  });

  let scrollCfg = { solidAt: 4, titleAt: 90 };
  function onScroll() {
    const y = window.scrollY;
    topbar.classList.toggle("solid", y > scrollCfg.solidAt);
    topbar.classList.toggle("titled", y > scrollCfg.titleAt);
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* opts: back (show back arrow), flush (content starts under the top bar) */
  function setChrome(title, tab, opts) {
    opts = opts || {};
    const home = !title;
    brand.hidden = !home;
    backBtn.hidden = !opts.back;
    pageTitle.textContent = title || "";
    document.title = home ? C.churchName : title + " | " + C.shortName;
    app.classList.toggle("flush", !!opts.flush);
    const idx = tabs.findIndex((a) => a.dataset.tab === tab);
    tabs.forEach((a, i) => { a.classList.toggle("active", i === idx); if (i === idx) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    tabPill.style.opacity = idx === -1 ? "0" : "1";
    if (idx !== -1) tabPill.style.transform = "translateX(" + idx * 100 + "%)";
    scrollCfg = { solidAt: 4, titleAt: home ? 1e9 : 90 };
    onScroll();
  }
  /* After a view renders, measure where the top bar should turn solid. */
  function measureScroll(heroSel) {
    const hero = heroSel && app.querySelector(heroSel);
    const bar = topbar.offsetHeight;
    if (hero) scrollCfg.solidAt = Math.max(4, hero.offsetHeight - bar - 60);
    const head = app.querySelector(".page-head h1, .s-hero h1, .give-hero h1");
    if (head && pageTitle.textContent) scrollCfg.titleAt = head.getBoundingClientRect().bottom + window.scrollY - bar;
    onScroll();
  }

  function render(html) {
    app.classList.remove("view-enter");
    app.innerHTML = html;
    void app.offsetWidth; // restart the entrance animation
    app.classList.add("view-enter");
  }

  const loading = (tall) => (tall ? '<div class="skeleton tall"></div>' : "") + '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';
  const emptyState = (ic, msg) => '<div class="empty">' + icon(ic) + "<p>" + msg + "</p></div>";
  const errorState = () => '<div class="notice err">This page couldn\'t load. Check your internet connection, then pull down or reopen the app to try again.</div>';
  const pageHead = (title, sub) => '<header class="page-head"><h1>' + esc(title) + "</h1>" + (sub ? "<p>" + sub + "</p>" : "") + "</header>";

  /* Two interlocking rings, the shape of the OG mark. */
  const RING = '<svg class="action-ring" viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="55"/></svg>';

  function featureCard(s, label) {
    const href = s ? "#/sermon/" + encodeURIComponent(s.id) : "#/sermons";
    const meta = s ? [s.speaker, fmtDate(s.date, { month: "long", day: "numeric" })].filter(Boolean).join(", ") : "Listen to recent messages";
    return '<a class="feature" href="' + href + '" style="background-image:' + cssUrl(sermonImage(s)) + '" aria-label="' + esc((label || "Latest message") + ": " + (s ? s.title : "Sermons")) + '">' +
      '<div class="feature-body">' +
        (s && s.series ? '<span class="series-chip">' + esc(s.series) + "</span>" : "") +
        (s && s.scripture ? '<span class="feature-ref">' + esc(s.scripture) + "</span>" : "") +
        "<h3>" + esc(s ? s.title : "Sermons") + "</h3>" +
        '<span class="feature-meta">' + esc(meta) + "</span>" +
      "</div>" +
      '<span class="play-fab">' + PLAY_SOLID + "</span>" +
    "</a>";
  }

  function eventWhen(e) {
    const n = daysFromToday(e.date);
    const end = e.endDate ? daysFromToday(e.endDate) : n;
    if (n <= 0 && end >= 0) return "Today";
    if (n === 1) return "Tomorrow";
    if (n < 7) return "In " + n + " days";
    if (n < 14) return "Next week";
    if (n < 60) return "In " + Math.round(n / 7) + " weeks";
    return "In " + Math.round(n / 30) + " months";
  }
  function dateBlock(dateStr, hot) {
    const d = parseDate(dateStr);
    return '<div class="date' + (hot ? " hot" : "") + '"><span class="m">' + MONTHS[d.getMonth()] + '</span><span class="d">' + d.getDate() + "</span></div>";
  }

  /* =============================================================== HOME */
  let countdownTimer = null;
  async function viewHome() {
    setChrome(null, "home", { flush: true });
    const h = new Date().getHours();
    const greet = h < 5 ? "Good evening" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    const n = nextService();

    const tiles = C.tiles || [];
    const sermonTile = tiles.find((t) => t.type === "sermon");
    const actionTiles = tiles.filter((t) => t.type !== "sermon" && t.type !== "event");

    render(
      '<section class="hero" id="hero">' +
        '<div class="hero-img" id="heroImg" style="background-image:' + cssUrl(heroImage) + '"></div>' +
        '<div class="reveal-up" id="heroText">' +
          '<p class="hero-greet">' + greet + "</p>" +
          "<h1>" + esc(C.welcome || "Welcome home") + "</h1>" +
          (n ?
            '<a class="next" href="#/events" aria-live="off">' +
              '<span class="next-label">' + (n.live ? '<span class="live-dot"></span>Happening now' : "Next gathering") + "</span>" +
              '<span class="next-count" id="countdown">' + countdownHTML(n) + "</span>" +
              '<span class="next-name">' + esc(whenLabel(n)).replace(/ (AM|PM)$/i, "&nbsp;$1") + "</span>" +
            "</a>" : "") +
        "</div>" +
      "</section>" +

      (sermonTile ? '<section class="section" style="margin-top:4px"><div class="section-head"><h2>Latest message</h2><a href="#/sermons">All sermons</a></div><div id="featureSlot"><div class="skeleton tall"></div></div></section>' : "") +

      (actionTiles.length ?
        '<section class="section"><div class="actions">' +
          actionTiles.map((t, i) => {
            const wide = t.size === "wide" || (i === actionTiles.length - 1 && actionTiles.length % 2 === 1);
            const style = t.image ? "photo" : (t.style || "dark");
            return "<a " + linkAttrs(t.link) + ' class="action ' + esc(style) + (wide ? " wide" : "") + '"' + (t.image ? ' style="background-image:' + cssUrl(t.image) + '"' : "") + ">" +
              RING +
              '<span class="action-icon">' + icon(t.icon) + "</span>" +
              "<span><span class=\"action-title\">" + esc(t.title) + "</span>" + (t.subtitle ? '<span class="action-sub">' + esc(t.subtitle) + "</span>" : "") + "</span>" +
            "</a>";
          }).join("") +
        "</div></section>" : "") +

      '<section class="section" id="nextUpSlot" hidden></section>' +

      ((C.services || []).length ?
        '<section class="section"><div class="section-head"><h2>Every week</h2></div><ul class="week">' +
          C.services.map((s, i) =>
            '<li class="' + (n && n.index === i ? "is-next" : "") + '"><span class="week-name">' + (n && n.index === i ? '<span class="live-dot"></span>' : "<i></i>") + esc(s.name) + '</span><span class="week-time">' + esc(s.time) + "</span></li>"
          ).join("") +
        "</ul></section>" : "") +

      '<section class="section"><a class="findus" ' + linkAttrs("maps") + ' style="background-image:' + cssUrl(C.findUsImage || "images/church-wide.jpg") + '">' +
        '<div class="findus-body"><div><h3>Find us</h3><p>' + esc(C.address) + "</p></div>" +
        '<span class="pill-btn">' + icon("nav") + "Directions</span></div>" +
      "</a></section>" +

      '<footer class="footer"><img src="images/og-white.png" alt="">' + esc(C.churchName) + "<br>" +
        '<a href="' + esc(C.website) + '" target="_blank" rel="noopener">' + esc(C.website.replace(/^https?:\/\/(www\.)?/, "")) + "</a></footer>"
    );
    measureScroll("#hero");

    // Hero entrance: waits for the intro curtain, otherwise plays right away.
    const heroText = document.getElementById("heroText");
    const heroImg = document.getElementById("heroImg");
    const go = () => { heroText && heroText.classList.add("go"); heroImg && heroImg.classList.add("settle"); };
    if (root.classList.contains("intro-playing")) window.addEventListener("introreveal", go, { once: true });
    else requestAnimationFrame(go);

    // Live countdown
    clearInterval(countdownTimer);
    if (n) countdownTimer = setInterval(() => {
      const el = document.getElementById("countdown");
      if (!el) { clearInterval(countdownTimer); return; }
      const fresh = nextService();
      if (fresh && fresh.index === n.index && fresh.live === n.live) el.innerHTML = countdownHTML(fresh);
      else if (location.hash.replace(/^#\/?/, "") === "") viewHome();
    }, 15000);

    let sermon = null, event = null;
    try { sermon = (await getSermons())[0] || null; } catch (e) { /* show card without details */ }
    try { event = (await getUpcomingEvents())[0] || null; } catch (e) { /* hide next-up */ }

    const slot = document.getElementById("featureSlot");
    if (slot) slot.innerHTML = featureCard(sermon);

    const nu = document.getElementById("nextUpSlot");
    if (nu && event) {
      nu.hidden = false;
      nu.innerHTML = '<div class="section-head"><h2>Next up</h2><a href="#/events">All events</a></div>' +
        '<a class="row" href="#/events">' + dateBlock(event.date, true) +
          '<span class="row-main"><span class="event-when">' + esc(eventWhen(event)) + '</span><div class="row-title">' + esc(event.title) + '</div><div class="row-sub">' +
            esc([event.time, event.location].filter(Boolean).join(", ")) + "</div></span>" + chev +
        "</a>";
    }
    measureScroll("#hero");
  }

  /* ============================================================ SERMONS */
  async function viewSermons() {
    setChrome("Sermons", "sermons");
    render(pageHead("Sermons", "Listen again, follow the notes and share a message with a friend.") + loading(true));
    let list;
    try { list = await getSermons(); } catch (e) { render(pageHead("Sermons") + errorState()); return; }
    if (!list.length) { render(pageHead("Sermons") + emptyState("play", "New messages are posted here after Sunday.")); return; }

    const latest = list[0];
    const row = (s) =>
      '<a class="row" href="#/sermon/' + encodeURIComponent(s.id) + '">' + dateBlock(s.date) +
        '<span class="row-main"><div class="row-title">' + esc(s.title) + '</div><div class="row-sub">' +
          esc([s.scripture, s.speaker].filter(Boolean).join(", ")) +
        "</div></span>" + chev +
      "</a>";
    const ytTile = (C.tiles || []).find((t) => /youtube/.test(t.link || ""));

    render(
      pageHead("Sermons", "Listen again, follow the notes and share a message with a friend.") +
      '<div style="margin-top:14px">' + featureCard(latest, "Latest message") + "</div>" +
      (list.length > 1 ?
        '<section class="section"><div class="section-head"><h2>Past messages</h2></div>' +
        (list.length > 8 ? '<label class="search">' + icon("search") + '<input type="search" id="sermonSearch" placeholder="Search title, speaker or passage" aria-label="Search sermons"></label>' : "") +
        '<div id="sermonList">' + list.slice(1).map(row).join("") + "</div></section>"
        : "") +
      (ytTile ? '<section class="section"><a class="btn secondary" ' + linkAttrs(ytTile.link) + ">" + icon("video") + "Watch on YouTube</a></section>" : "")
    );
    measureScroll();

    const search = document.getElementById("sermonSearch");
    if (search) {
      search.addEventListener("input", () => {
        const q = search.value.trim().toLowerCase();
        const hits = list.slice(1).filter((s) => [s.title, s.speaker, s.scripture, s.series].join(" ").toLowerCase().includes(q));
        document.getElementById("sermonList").innerHTML = hits.length ? hits.map(row).join("") : '<p class="muted center">No sermons match "' + esc(search.value) + '".</p>';
      });
    }
  }

  const fmtTime = (t) => {
    if (!isFinite(t)) return "0:00";
    t = Math.max(0, Math.floor(t));
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0");
  };

  async function viewSermon(id) {
    setChrome("Sermon", "sermons", { back: true, flush: true });
    render('<div style="padding-top:calc(var(--topbar-h) + 10px)">' + loading(true) + "</div>");
    let s;
    try { s = (await getSermons()).find((x) => String(x.id) === id); } catch (e) { setChrome("Sermon", "sermons", { back: true }); render(errorState()); return; }
    if (!s) { setChrome("Sermon", "sermons", { back: true }); render(emptyState("play", 'This sermon isn\'t available. <a href="#/sermons">See all sermons</a>')); return; }
    setChrome(s.title, "sermons", { back: true, flush: true });

    const yt = s.youtube ? String(s.youtube).replace(/^.*(?:v=|youtu\.be\/|embed\/|live\/|shorts\/)/, "").replace(/[?&#].*$/, "") : "";
    const canShare = !!navigator.share;
    render(
      '<section class="s-hero" id="sHero" style="background-image:' + cssUrl(sermonImage(s)) + '">' +
        (s.series ? '<span class="series-chip">' + esc(s.series) + "</span>" : "") +
        (s.scripture ? '<span class="s-ref">' + esc(s.scripture) + "</span>" : "") +
        "<h1>" + esc(s.title) + "</h1>" +
        '<div class="s-meta">' +
          (s.speaker ? "<span>" + icon("user") + esc(s.speaker) + "</span>" : "") +
          (s.date ? "<span>" + icon("calendar") + esc(fmtDate(s.date)) + "</span>" : "") +
        "</div>" +
      "</section>" +

      (s.audio ?
        '<section class="player" id="player" aria-label="Sermon audio">' +
          '<audio preload="metadata" src="' + esc(s.audio) + '"></audio>' +
          '<div class="player-track">' +
            '<div class="player-rail"><div class="player-buf"></div><div class="player-fill"></div></div>' +
            '<input type="range" min="0" max="1000" value="0" step="1" aria-label="Seek">' +
            '<span class="player-knob"></span>' +
          "</div>" +
          '<div class="player-times"><span class="t-cur">0:00</span><span class="t-left">--:--</span></div>' +
          '<div class="player-ctrls">' +
            '<button class="pc pc-speed" type="button" data-act="speed" aria-label="Playback speed">1×</button>' +
            '<button class="pc" type="button" data-act="back" aria-label="Back 15 seconds"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 3.5v4h4"/></svg><span class="n">15</span></button>' +
            '<button class="pc pc-play" type="button" data-act="play" aria-label="Play">' +
              '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l12-7.2a1 1 0 0 0 0-1.72l-12-7.2A1 1 0 0 0 7 4.8z"/></svg>' +
              '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true" hidden><rect x="6" y="4.5" width="4" height="15" rx="1.2"/><rect x="14" y="4.5" width="4" height="15" rx="1.2"/></svg>' +
            "</button>" +
            '<button class="pc" type="button" data-act="fwd" aria-label="Forward 30 seconds"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M20 3.5v4h-4"/></svg><span class="n">30</span></button>' +
            (canShare ? '<button class="pc" type="button" data-act="share" aria-label="Share this sermon">' + icon("share") + "</button>" : '<span class="pc" aria-hidden="true"></span>') +
          "</div>" +
        "</section>"
        : (!yt ? '<div class="notice" style="margin-top:8px">Audio for this message will be posted soon.</div>' : "")) +

      (yt ? '<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(yt) + '" title="' + esc(s.title) + '" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>' : "") +

      '<div class="notes-head"><h2>Notes</h2>' +
        '<div class="textsize" role="group" aria-label="Text size"><button type="button" data-ts="-1" aria-label="Smaller text">A</button><button type="button" data-ts="1" aria-label="Larger text">A</button></div>' +
      "</div>" +
      '<article class="notes" id="notes">' + (s.notesFile || s.notes ? '<p class="muted">Loading notes…</p>' : '<p class="muted">There are no notes for this message.</p>') + "</article>" +
      '<p class="notes-saved" id="notesSaved" hidden>Your answers save on this device.</p>' +
      (canShare && !s.audio ? '<div style="margin-top:18px"><button class="btn outline" id="shareBtn" type="button">' + icon("share") + "Share this sermon</button></div>" : "")
    );
    measureScroll("#sHero");

    const share = () => navigator.share({ title: s.title, text: s.title + " | " + C.churchName, url: location.href }).catch(() => {});
    const shareBtn = document.getElementById("shareBtn");
    if (shareBtn) shareBtn.addEventListener("click", share);

    if (s.audio) setupPlayer(document.getElementById("player"), s, share);

    // Notes text size
    const notesEl = document.getElementById("notes");
    const sizes = [16, 18, 20, 22, 25];
    let ts = store.get("textSize", 1);
    const applyTs = () => notesEl.style.setProperty("--ns", sizes[ts] + "px");
    applyTs();
    app.querySelectorAll("[data-ts]").forEach((b) => b.addEventListener("click", () => {
      ts = Math.min(sizes.length - 1, Math.max(0, ts + +b.dataset.ts)); store.set("textSize", ts); applyTs();
    }));

    let src = s.notes || "";
    if (s.notesFile) {
      try { src = await getText(s.notesFile); }
      catch (e) { notesEl.innerHTML = '<p class="muted">The notes didn\'t load. Check your connection and reopen this sermon.</p>'; return; }
    }
    if (!src) return;
    notesEl.innerHTML = markdown(src);

    // Fill-in-the-blank answers are kept on this phone.
    const blanks = Array.from(notesEl.querySelectorAll(".blank"));
    if (blanks.length) {
      const key = "blanks:" + s.id;
      const saved = store.get(key, []);
      blanks.forEach((b, i) => {
        b.value = saved[i] || "";
        b.classList.toggle("filled", !!b.value);
        b.addEventListener("input", () => {
          saved[i] = b.value; store.set(key, saved);
          b.classList.toggle("filled", !!b.value);
        });
      });
      document.getElementById("notesSaved").hidden = false;
    }
  }

  function setupPlayer(el, s, share) {
    const audio = el.querySelector("audio");
    const range = el.querySelector("input[type=range]");
    const fill = el.querySelector(".player-fill");
    const buf = el.querySelector(".player-buf");
    const knob = el.querySelector(".player-knob");
    const cur = el.querySelector(".t-cur");
    const left = el.querySelector(".t-left");
    const playBtn = el.querySelector('[data-act="play"]');
    const speedBtn = el.querySelector('[data-act="speed"]');
    const rates = [1, 1.25, 1.5, 1.75, 2];
    let rate = store.get("rate", 1);
    let dragging = false;
    const posKey = "pos:" + s.id;

    const paint = (frac) => {
      const pct = Math.max(0, Math.min(1, frac || 0)) * 100;
      fill.style.width = pct + "%"; knob.style.left = pct + "%";
    };
    const update = () => {
      const d = audio.duration;
      if (!dragging) { paint(d ? audio.currentTime / d : 0); range.value = d ? Math.round((audio.currentTime / d) * 1000) : 0; }
      cur.textContent = fmtTime(audio.currentTime);
      left.textContent = isFinite(d) ? "-" + fmtTime(d - audio.currentTime) : "--:--";
      range.setAttribute("aria-valuetext", fmtTime(audio.currentTime) + " of " + fmtTime(d));
      if (audio.buffered.length && d) buf.style.width = (audio.buffered.end(audio.buffered.length - 1) / d) * 100 + "%";
    };
    const setPlaying = (on) => {
      // SVG elements have no .hidden property, so toggle the attribute.
      playBtn.querySelector(".i-play").toggleAttribute("hidden", on);
      playBtn.querySelector(".i-pause").toggleAttribute("hidden", !on);
      playBtn.setAttribute("aria-label", on ? "Pause" : "Play");
    };
    const setRate = (r) => { rate = r; audio.playbackRate = r; speedBtn.textContent = String(r).replace(/^0/, "") + "×"; store.set("rate", r); };
    setRate(rate);

    audio.addEventListener("loadedmetadata", () => {
      const p = store.get(posKey, 0);
      if (p > 10 && p < audio.duration - 20) audio.currentTime = p;
      audio.playbackRate = rate;
      update();
    });
    let lastSave = 0;
    audio.addEventListener("timeupdate", () => {
      update();
      if (Date.now() - lastSave > 4000) { lastSave = Date.now(); store.set(posKey, audio.currentTime); }
    });
    audio.addEventListener("progress", update);
    audio.addEventListener("play", () => {
      setPlaying(true);
      audio.playbackRate = rate;
      if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: s.title, artist: s.speaker || C.churchName, album: s.series || C.churchName,
          artwork: [{ src: "icons/icon-512.png", sizes: "512x512", type: "image/png" }]
        });
        try {
          navigator.mediaSession.setActionHandler("seekbackward", () => { audio.currentTime = Math.max(0, audio.currentTime - 15); });
          navigator.mediaSession.setActionHandler("seekforward", () => { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 30); });
        } catch (e) { /* not supported */ }
      }
    });
    audio.addEventListener("pause", () => { setPlaying(false); store.set(posKey, audio.currentTime); });
    audio.addEventListener("ended", () => { setPlaying(false); store.set(posKey, 0); });

    range.addEventListener("input", () => {
      dragging = true;
      const f = range.value / 1000; paint(f);
      if (audio.duration) cur.textContent = fmtTime(f * audio.duration);
    });
    range.addEventListener("change", () => {
      dragging = false;
      if (audio.duration) audio.currentTime = (range.value / 1000) * audio.duration;
    });

    el.querySelector(".player-ctrls").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-act]"); if (!b) return;
      const act = b.dataset.act;
      if (act === "play") { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); }
      else if (act === "back") audio.currentTime = Math.max(0, audio.currentTime - 15);
      else if (act === "fwd") audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 30);
      else if (act === "speed") setRate(rates[(rates.indexOf(rate) + 1) % rates.length]);
      else if (act === "share") share();
    });
  }

  /* ===================================================== SEGMENTED CONTROL */
  function segmented(name, opts, label) {
    return '<div class="segmented" role="radiogroup" aria-label="' + esc(label) + '" data-seg>' +
      '<span class="seg-thumb" aria-hidden="true"></span>' +
      opts.map((o, i) => {
        const id = name + "-" + i;
        return '<input type="radio" name="' + name + '" id="' + id + '" value="' + esc(o.v) + '"' + (i === 0 ? " checked" : "") + '><label for="' + id + '">' + esc(o.l) + "</label>";
      }).join("") + "</div>";
  }
  function wireSegmented(scope, onChange) {
    scope.querySelectorAll("[data-seg]").forEach((seg) => {
      const inputs = Array.from(seg.querySelectorAll("input"));
      const thumb = seg.querySelector(".seg-thumb");
      thumb.style.width = "calc((100% - 8px) / " + inputs.length + ")";
      const move = () => { const i = inputs.findIndex((x) => x.checked); thumb.style.transform = "translateX(" + i * 100 + "%)"; };
      inputs.forEach((r) => r.addEventListener("change", () => { move(); if (onChange) onChange(r.value, r.name); }));
      move();
    });
  }

  /* ===================================================== PRAYER REQUEST */
  function viewPrayer() {
    setChrome("Prayer", "prayer");
    const f = C.prayerForm || {};
    const connected = !!(f.googleFormId && f.fields && f.fields.request);
    const choice = (v, title, desc, checked) =>
      '<label class="choice"><input type="radio" name="share" value="' + esc(v) + '"' + (checked ? " checked" : "") + '><span class="dot"></span><span><b>' + esc(title) + '</b><span class="d">' + esc(desc) + "</span></span></label>";

    render(
      pageHead("Prayer", "Our prayer team prays over every request and follows up with anyone who asks.") +
      '<form id="prayerForm" novalidate style="margin-top:18px">' +
        '<div class="field">' + segmented("type", [{ v: "Prayer Request", l: "Prayer request" }, { v: "Praise Report", l: "Praise report" }], "Request type") + "</div>" +
        '<div class="field"><label for="pr-request" id="pr-request-label">How can we pray for you?</label><textarea id="pr-request" name="request" placeholder="Share as much or as little as you like" required></textarea></div>' +
        '<div class="field"><label for="pr-name">Your name</label><input id="pr-name" name="name" autocomplete="name" required></div>' +
        '<div class="field"><label for="pr-email">Email</label><input id="pr-email" name="email" type="email" autocomplete="email" inputmode="email" required></div>' +
        '<div class="field"><label for="pr-phone">Phone <span class="opt">(optional)</span></label><input id="pr-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel"></div>' +
        '<div class="field"><span class="field-label" id="share-label">Who can see this?</span><div class="choices" role="radiogroup" aria-labelledby="share-label">' +
          choice("Public", "Church prayer list, with my name", "Others in the church can pray for you by name.", true) +
          choice("Anonymous", "Church prayer list, without my name", "Your request is shared, your name is not.") +
          choice("Don't Share", "Prayer team only", "Only the prayer team will see it.") +
        '</div><p class="help">A person reviews every request before anything goes on the prayer list.</p></div>' +
        '<div id="formMsg" aria-live="polite"></div>' +
        '<button class="btn" type="submit" id="prSubmit">' + icon("pray") + "<span>Send prayer request</span></button>" +
      "</form>" +
      '<section class="section"><a class="row" href="#/prayers"><span class="row-icon">' + icon("list") + '</span><span class="row-main"><div class="row-title">Pray for others</div><div class="row-sub">See this week\'s prayer list</div></span>' + chev + "</a></section>"
    );
    measureScroll();

    const form = document.getElementById("prayerForm");
    const submitLabel = form.querySelector("#prSubmit span");
    wireSegmented(form, (v) => {
      const praise = v === "Praise Report";
      document.getElementById("pr-request-label").textContent = praise ? "What are you thankful for?" : "How can we pray for you?";
      submitLabel.textContent = praise ? "Send praise report" : "Send prayer request";
    });

    const setErr = (name, msg) => {
      const fld = form.querySelector('[name="' + name + '"]').closest(".field");
      fld.classList.toggle("bad", !!msg);
      let e = fld.querySelector(".field-err");
      if (msg) { if (!e) { e = document.createElement("div"); e.className = "field-err"; fld.appendChild(e); } e.textContent = msg; }
      else if (e) e.remove();
    };
    form.addEventListener("input", (ev) => { if (ev.target.name) setErr(ev.target.name, ""); });

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const msg = document.getElementById("formMsg");
      const data = Object.fromEntries(new FormData(form).entries());
      let first = null;
      const check = (name, ok, text) => { setErr(name, ok ? "" : text); if (!ok && !first) first = name; };
      check("request", data.request.trim(), data.type === "Praise Report" ? "Tell us what you're thankful for." : "Tell us how we can pray.");
      check("name", data.name.trim(), "Add your name so the prayer team knows who to pray for.");
      check("email", /^\S+@\S+\.\S+$/.test(data.email.trim()), "Add an email like name@example.com.");
      if (first) { form.querySelector('[name="' + first + '"]').focus(); return; }

      if (!connected) {
        msg.innerHTML = '<div class="notice">The prayer form is opening on our website. Your request will go to the same prayer team.</div>';
        window.open(f.fallbackUrl || C.website, "_blank", "noopener");
        return;
      }

      const btn = document.getElementById("prSubmit");
      btn.disabled = true; submitLabel.textContent = "Sending…";
      const body = new URLSearchParams();
      Object.keys(f.fields).forEach((k) => { if (f.fields[k] && data[k] != null) body.append(f.fields[k], data[k].trim()); });
      try {
        await fetch("https://docs.google.com/forms/d/e/" + encodeURIComponent(f.googleFormId) + "/formResponse", { method: "POST", mode: "no-cors", body: body });
        window.scrollTo(0, 0);
        render(
          '<div class="thanks">' +
            '<svg viewBox="0 0 108 108" aria-hidden="true"><circle class="ring" cx="54" cy="54" r="48"/><path class="tick" d="M34 55l13 13 27-28"/></svg>' +
            "<h2>Thank you, " + esc(data.name.trim().split(" ")[0]) + "</h2>" +
            "<p>" + (data.type === "Praise Report" ? "We're rejoicing with you. " : "Our prayer team will be praying for you. ") + "If you asked to talk with someone, we'll reach out soon.</p>" +
            '<div class="stack"><a class="btn" href="#/prayers">See the prayer list</a><a class="btn outline" href="#/">Back to home</a></div>' +
          "</div>"
        );
      } catch (e) {
        btn.disabled = false; submitLabel.textContent = data.type === "Praise Report" ? "Send praise report" : "Send prayer request";
        msg.innerHTML = '<div class="notice err">Your request wasn\'t sent. Check your internet connection and tap send again.</div>';
      }
    });
  }

  /* ========================================================= PRAYER LIST */
  function relDay(s) {
    const n = -daysFromToday(s);
    if (n === 0) return "Today";
    if (n === 1) return "Yesterday";
    if (n > 1 && n < 7) return n + " days ago";
    return fmtDate(s, { month: "short", day: "numeric" });
  }
  let prayerClick = null;
  async function viewPrayers() {
    setChrome("Prayer list", "prayer", { back: true });
    const head = pageHead("Prayer list", "“Carry each other’s burdens.” Galatians 6:2");
    render(head + loading());
    let list;
    try { list = (await getJSON("content/prayers.json")).slice().sort(byDateDesc); } catch (e) { render(head + errorState()); return; }

    const isPraise = (p) => /praise/i.test(p.type || "");
    const prayers = list.filter((p) => !isPraise(p));
    const praises = list.filter(isPraise);

    // "I prayed" and "Amen" are private reminders kept on this phone only.
    const marked = store.get("prayed", {});
    const keyOf = (p) => [p.date, p.name, String(p.request || "").slice(0, 40)].join("|");
    const markBtn = (praise, on) => icon(on ? "check" : praise ? "sun" : "pray") + "<span>" + (praise ? (on ? "Amen!" : "Amen") : (on ? "Prayed" : "I prayed")) + "</span>";
    const card = (p) => {
      const praise = isPraise(p);
      const k = keyOf(p), on = !!marked[k];
      return '<article class="prayer' + (praise ? " praise" : "") + '">' +
        '<div class="prayer-top"><span class="prayer-who">' + esc(p.name || "Anonymous") + '</span><span class="prayer-when">' + (p.date ? esc(relDay(p.date)) : "") + "</span></div>" +
        (p.request ? "<p>" + esc(p.request) + "</p>" : "") +
        '<div class="prayer-foot"><span></span>' +
          '<button type="button" class="prayed' + (on ? " on" : "") + '" data-k="' + esc(k) + '" data-praise="' + (praise ? 1 : 0) + '" aria-pressed="' + on + '">' + markBtn(praise, on) + "</button>" +
        "</div>" +
      "</article>";
    };

    render(
      head +
      (prayers.length && praises.length ?
        '<div class="jump" role="navigation" aria-label="Sections">' +
          '<button type="button" data-jump="sec-prayers">Prayer requests <b>' + prayers.length + "</b></button>" +
          '<button type="button" data-jump="sec-praises">' + icon("sun") + "Praises <b>" + praises.length + "</b></button>" +
        "</div>" : "") +
      '<section class="section" id="sec-prayers" style="margin-top:22px"><div class="section-head"><h2>Prayer requests</h2></div>' +
        (prayers.length ? prayers.map(card).join("") : emptyState("pray", "No prayer requests this week.")) +
      "</section>" +
      '<section class="section praise-section" id="sec-praises"><div class="section-head"><h2>Praises</h2></div>' +
        '<p class="section-sub">Answered prayers and good news from our church family.</p>' +
        (praises.length ? praises.map(card).join("") : emptyState("sun", "No praise reports yet. Share one from the prayer form.")) +
      "</section>" +
      '<div class="btn-row" style="margin-top:20px"><a class="btn" href="#/prayer">' + icon("plus") + "Send a request or praise</a></div>"
    );
    measureScroll();

    if (prayerClick) app.removeEventListener("click", prayerClick);
    app.addEventListener("click", prayerClick = function (ev) {
      if (!document.getElementById("sec-prayers")) return;
      const j = ev.target.closest("[data-jump]");
      if (j) { document.getElementById(j.dataset.jump).scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      const b = ev.target.closest(".prayed"); if (!b) return;
      const k = b.dataset.k, on = !marked[k];
      if (on) marked[k] = 1; else delete marked[k];
      store.set("prayed", marked);
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
      b.innerHTML = markBtn(b.dataset.praise === "1", on);
      if (on && navigator.vibrate) navigator.vibrate(12);
    });
  }

  /* ============================================================== EVENTS */
  function icsFor(e) {
    const d = parseDate(e.date); if (!d) return null;
    const pad = (n) => String(n).padStart(2, "0");
    const ymd = (x) => x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate());
    const st = to24(e.time);
    let start, end;
    if (st) {
      const s = new Date(d); s.setHours(st[0], st[1]);
      const et = to24(e.endTime);
      const en = new Date(parseDate(e.endDate) || d);
      if (et) en.setHours(et[0], et[1]); else { en.setTime(s.getTime() + 3600000); }
      const fmt = (x) => ymd(x) + "T" + pad(x.getHours()) + pad(x.getMinutes()) + "00";
      start = "DTSTART:" + fmt(s); end = "DTEND:" + fmt(en);
    } else {
      const en = new Date(parseDate(e.endDate) || d); en.setDate(en.getDate() + 1);
      start = "DTSTART;VALUE=DATE:" + ymd(d); end = "DTEND;VALUE=DATE:" + ymd(en);
    }
    const clean = (s) => String(s || "").replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
    return [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//" + clean(C.shortName) + "//App//EN", "BEGIN:VEVENT",
      "UID:" + ymd(d) + "-" + clean(e.title).replace(/\W+/g, "") + "@ogcc-app",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""),
      start, end, "SUMMARY:" + clean(e.title),
      "LOCATION:" + clean(e.location && !/oak grove/i.test(e.location) ? e.location + ", " + C.address : C.address),
      "DESCRIPTION:" + clean(e.description), "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
  }

  async function viewEvents() {
    setChrome("Events", "events");
    const n = nextService();
    const head = pageHead("Events", "Weekly gatherings and what's coming up at Oak Grove.");
    const week = (C.services || []).length ?
      '<section class="section" style="margin-top:22px"><div class="section-head"><h2>Every week</h2></div><div class="week-cards">' +
        C.services.map((s, i) => {
          const t = /^(.*?)\s*([AP]\.?M\.?)$/i.exec(s.time || "");
          const next = n && n.index === i;
          return '<div class="wk' + (next ? " is-next" : "") + '"><b>' + (t ? esc(t[1]) + "<small>" + esc(t[2]) + "</small>" : esc(s.time)) + "</b><span>" + esc(s.name) + "</span>" +
            (next ? '<em class="wk-flag">' + (n.live ? "Happening now" : "Up next") + "</em>" : "") + "</div>";
        }).join("") +
      "</div></section>" : "";
    render(head + week + '<section class="section"><div class="section-head"><h2>Coming up</h2></div><div id="eventList">' + loading() + "</div></section>");
    measureScroll();

    let list;
    try { list = await getUpcomingEvents(); } catch (e) { document.getElementById("eventList").innerHTML = errorState(); return; }
    const el = document.getElementById("eventList");
    el.innerHTML = (list.length ? list.map((e, i) =>
      '<article class="event">' +
        (e.image ? '<img class="event-img" src="' + esc(e.image) + '" alt="" loading="lazy">' : "") +
        '<div class="event-body">' +
          '<div class="event-top">' + dateBlock(e.date, i === 0) +
            '<div style="flex:1;min-width:0"><span class="event-when">' + esc(eventWhen(e)) + "</span><h3>" + esc(e.title) + '</h3><ul class="facts">' +
              "<li>" + icon("calendar") + "<span>" + esc(fmtDate(e.date, { weekday: "long", month: "long", day: "numeric" }) + (e.endDate ? " to " + fmtDate(e.endDate, { month: "long", day: "numeric" }) : "")) + "</span></li>" +
              (e.time ? "<li>" + icon("clock") + "<span>" + esc(e.time + (e.endTime ? " to " + e.endTime : "")) + "</span></li>" : "") +
              (e.location ? "<li>" + icon("pin") + "<span>" + esc(e.location) + "</span></li>" : "") +
            "</ul></div>" +
          "</div>" +
          (e.description ? '<p class="event-desc">' + esc(e.description) + "</p>" : "") +
          '<div class="btn-row">' +
            (e.link ? '<a class="btn small" ' + linkAttrs(e.link) + ">" + esc(e.linkText || "Sign up") + "</a>" : "") +
            '<button class="btn small outline" type="button" data-ics="' + i + '">' + icon("plus") + "Add to calendar</button>" +
          "</div>" +
        "</div>" +
      "</article>"
    ).join("") : emptyState("calendar", "No special events are scheduled yet. Join us at a weekly gathering above.")) +
      (C.calendarUrl ? '<a class="btn secondary" style="margin-top:6px" ' + linkAttrs(C.calendarUrl) + ">" + icon("calendar") + "Full church calendar</a>" : "");

    el.querySelectorAll("[data-ics]").forEach((b) =>
      b.addEventListener("click", () => {
        const e = list[+b.dataset.ics];
        const ics = icsFor(e); if (!ics) return;
        const a = document.createElement("a");
        a.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
        a.download = e.title.replace(/[^\w]+/g, "-").toLowerCase() + ".ics";
        document.body.appendChild(a); a.click(); a.remove();
      })
    );
  }

  /* ================================================================ GIVE */
  function viewGive() {
    setChrome("Give", "give");
    render(
      '<section class="give-hero">' +
        '<svg class="rings" viewBox="0 0 400 260" aria-hidden="true"><path d="M20 130a110 110 0 1 0 220 0a110 110 0 1 0-220 0"/><path d="M160 130a110 110 0 1 0 220 0a110 110 0 1 0-220 0"/></svg>' +
        "<h1 class=\"sr\">Give</h1>" +
        "<h2>Give online</h2>" +
        "<p>Thank you for supporting what God is doing through Oak Grove. Give once or set up a recurring gift through Church Center.</p>" +
        "<a class=\"btn light\" " + linkAttrs("give") + ">" + icon("give") + "Give now</a>" +
      "</section>" +
      '<section class="section"><ul class="points">' +
        '<li><span class="row-icon">' + icon("lock") + "</span><span><b>Secure</b><span>Gifts are processed by Church Center, Planning Center's giving platform.</span></span></li>" +
        '<li><span class="row-icon">' + icon("target") + "</span><span><b>You choose where it goes</b><span>Pick the fund for your gift each time you give.</span></span></li>" +
        '<li><span class="row-icon">' + icon("repeat") + "</span><span><b>Recurring gifts</b><span>Start, change or stop a recurring gift any time from your Church Center account.</span></span></li>" +
      "</ul></section>" +
      '<blockquote class="verse"><p>“God loves a cheerful giver.”</p><cite>2 Corinthians 9:7</cite></blockquote>'
    );
    measureScroll();
  }

  /* ============================================================== ROUTER */
  async function route() {
    const parts = (location.hash.replace(/^#\/?/, "") || "").split("/").map(decodeURIComponent);
    window.scrollTo(0, 0);
    switch (parts[0]) {
      case "": await viewHome(); break;
      case "sermons": await viewSermons(); break;
      case "sermon": await viewSermon(parts[1] || ""); break;
      case "prayer": viewPrayer(); break;
      case "prayers": await viewPrayers(); break;
      case "events": await viewEvents(); break;
      case "give": viewGive(); break;
      default: location.replace("#/");
    }
  }
  // Remember in-app navigation so the back arrow knows where to go.
  window.addEventListener("hashchange", () => {
    const h = location.hash || "#/";
    if (stack.length > 1 && stack[stack.length - 2] === h) stack.pop(); else stack.push(h);
    route();
  });
  window.addEventListener("resize", () => measureScroll(app.querySelector("#hero") ? "#hero" : app.querySelector("#sHero") ? "#sHero" : null));
  route();

  /* ================================================== install + offline */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  const bar = document.getElementById("installBar");
  const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  let dismissed = !!store.get("installDismissed", false);
  let wantBar = false;
  const showBar = () => { wantBar = true; syncBar(); };
  // Only show the install tip on the home screen so it never covers a form.
  function syncBar() {
    const onHome = !location.hash.replace(/^#\/?/, "");
    const show = wantBar && onHome && !standalone && !dismissed && !root.classList.contains("intro-playing");
    bar.hidden = !show;
    document.body.classList.toggle("has-install", show);
  }
  window.addEventListener("hashchange", syncBar);
  window.addEventListener("introdone", syncBar);
  document.getElementById("installClose").addEventListener("click", () => {
    dismissed = true; syncBar(); store.set("installDismissed", true);
  });

  let deferred = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); deferred = e; showBar();
  });
  document.getElementById("installBtn").addEventListener("click", async () => {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice.catch(() => {});
    deferred = null; wantBar = false; syncBar();
  });
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIOS) {
    document.getElementById("installText").innerHTML = "Install: tap <strong>Share</strong> " +
      '<svg viewBox="0 0 24 24" width="16" height="16" style="vertical-align:-3px;fill:none;stroke:currentColor;stroke-width:2">' + P.share + "</svg>" +
      " then <strong>Add to Home Screen</strong>";
    document.getElementById("installBtn").hidden = true;
    setTimeout(showBar, 2500);
  }
})();
