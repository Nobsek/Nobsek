/* The shell shared by every page: news band, header, account menu, footer, 18+ window, toast.
   Also the small helpers the pages use (window.N). */
(function () {
  "use strict";
  var cfg = window.NOBSEK || { links: {}, ageGate: true };
  var upd = window.NOBSEK_UPDATES || { news: "" };
  var api = window.NobsekAPI;
  var page = document.body.getAttribute("data-page") || "";

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (text != null) { n.textContent = text; } return n; }
  function remember(k, v) { try { if (v === undefined) { return localStorage.getItem(k); } localStorage.setItem(k, v); } catch (e) { /* ignore */ } return null; }
  function ago(t) {
    var s = Math.max(1, Math.round((Date.now() - t) / 1000));
    if (s < 60) { return "just now"; }
    if (s < 3600) { return Math.round(s / 60) + " min ago"; }
    if (s < 86400) { return Math.round(s / 3600) + " h ago"; }
    return Math.round(s / 86400) + " d ago";
  }
  function fillAvatar(a, u) {
    var initial = (u.username || "?").charAt(0).toUpperCase();
    a.textContent = initial;
    if (u.avatar) {
      var img = document.createElement("img"); img.alt = ""; img.loading = "lazy"; img.referrerPolicy = "no-referrer"; img.src = u.avatar;
      img.onerror = function () { img.remove(); a.textContent = initial; };
      a.textContent = ""; a.appendChild(img);
    }
  }
  function avatar(u, cls) {
    var ring = u.cos && /^ring_[a-z]+$/.test(u.cos.ring || "") ? " " + u.cos.ring : ""; // ring bought in the shop
    var a = el("span", "avatar" + (cls ? " " + cls : "") + ring);
    a.style.setProperty("--h", u.hue == null ? 260 : u.hue);
    fillAvatar(a, u);
    return a;
  }
  // name colour bought in the shop: "#rrggbb" (one colour) or "#rrggbb,#rrggbb" (gradient); a user object or the style itself
  function nameColor(node, u) {
    var v = typeof u === "string" ? u : (u && u.cos && u.cos.name) || "";
    if (!/^#[0-9a-f]{6}(,#[0-9a-f]{6})?$/i.test(v)) { return node; }
    var c = v.split(",");
    if (c.length === 2) { node.classList.add("name-grad"); node.style.backgroundImage = "linear-gradient(90deg," + c[0] + "," + c[1] + ")"; node.style.color = ""; }
    else { node.classList.remove("name-grad"); node.style.backgroundImage = ""; node.style.color = c[0]; }
    return node;
  }
  function played(sec) { // time played: "3 h 20 min", "45 min"
    sec = Math.max(0, Math.floor(sec || 0)); var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
    return h ? h + " h " + (m ? m + " min" : "") : m ? m + " min" : sec ? "< 1 min" : "0 min";
  }
  function badges(u) {
    var f = document.createDocumentFragment();
    if (u.role && u.role !== "player") { f.appendChild(el("span", "badge " + u.role, u.role)); }
    else if (u.vip && !u.supporter) { f.appendChild(el("span", "badge vip", "VIP")); }
    if (u.supporter) { f.appendChild(el("span", "badge grade " + (u.supporter === "supporter_plus" ? "g-patreon-plus" : "g-patreon"), u.supporter === "supporter_plus" ? "SUPPORTER+" : "SUPPORTER")); } // Patreon supporter
    (u.tops || []).forEach(function (k) { if (k === "rich" || k === "match" || k === "addict") { var b = el("span", "badge top-" + k, k === "match" ? "HEARTS" : k.toUpperCase()); b.title = k === "rich" ? "Has the most coins on Nobsek" : k === "match" ? "Got the most hearts on Nobsek" : "Has played Nobsek the longest"; f.appendChild(b); } }); // title holders
    if (u.grade && !(u.supporter && /^patreon/.test(u.grade))) { f.appendChild(el("span", "badge grade g-" + u.grade.replace("+", "-plus"), u.grade.toUpperCase())); }
    return f;
  }
  var toastTimer;
  function toast(text) {
    var t = $("#toast");
    if (!t) { t = el("div", "toast"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = text; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function go(url) { location.href = url; }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) { return navigator.clipboard.writeText(text).then(function () { toast("Copied"); }, function () { toast("Press Ctrl+C to copy"); }); }
    toast("Press Ctrl+C to copy"); return Promise.resolve();
  }
  /* visit count for the owner's stats: a random id kept in this browser, nothing personal */
  if (api && !api.demo && api.visit) {
    var vid = remember("nobsek-vid");
    if (!vid || !/^[a-z0-9]{16,40}$/.test(vid)) { vid = ""; for (var vi = 0; vi < 24; vi++) { vid += "abcdefghijklmnopqrstuvwxyz0123456789".charAt(Math.floor(Math.random() * 36)); } remember("nobsek-vid", vid); }
    api.visit(vid).catch(function () { /* stats only */ });
  }
  window.N = { $: $, $$: $$, el: el, ago: ago, avatar: avatar, fillAvatar: fillAvatar, badges: badges, played: played, nameColor: nameColor, toast: toast, go: go, copy: copy, cfg: cfg, remember: remember, me: null };

  var NAV = [["play.html", "Play", "play"], ["match.html", "Match", "match"], ["messages.html", "Messages", "messages"], ["players.html", "Players", "players"], ["leaderboard.html", "Leaderboard", "leaderboard"], ["shop.html", "Shop", "shop"], ["vip.html", "VIP", "vip"], ["updates.html", "Updates", "updates"], ["faq.html", "FAQ", "faq"]];

  function build(me) {
    N.me = me;
    var top = document.createDocumentFragment();

    var al = cfg.announce && cfg.announce.title ? cfg.announce : null; // on every page
    if (al) { // big announcement at the very top of every page, always there (config.js "announce")
      var ann = el("div", "announce"); ann.setAttribute("role", "alert"); var aw = el("div", "wrap"); var box = el("div", "announce-box" + (al.color === "green" ? " green" : ""));
      box.appendChild(el("h2", "", al.title));
      [].concat(al.text || []).forEach(function (t) { box.appendChild(el("p", "", t)); });
      aw.appendChild(box); ann.appendChild(aw); top.appendChild(ann);
    }

    if (upd.news) {
      var news = el("a", "news"); news.href = "updates.html";
      var wrap = el("div", "wrap");
      wrap.appendChild(el("span", "tag", "NEW")); wrap.appendChild(el("span", "", upd.news)); wrap.appendChild(el("span", "more", "What changed ›"));
      news.appendChild(wrap); top.appendChild(news);
    }

    var head = el("header", "top"); var bar = el("div", "wrap bar");
    var brand = el("a", "brand", "Nobsek"); brand.href = "index.html";
    if (api && api.demo) { var demo = el("span", "pill soft demo-tag", "DEMO"); demo.title = "Demo mode: accounts stay in this browser until the server is connected"; brand.appendChild(demo); }
    bar.appendChild(brand);
    var nav = el("nav"); nav.setAttribute("aria-label", "More");
    var EMO = { play: "▶️", match: "💘", messages: "💬", players: "🔍", vip: "⭐", updates: "📰", faq: "❓" };
    NAV.forEach(function (n) { var a = el("a", "pill-" + n[2]); if (n[2] === "messages" && me && me.unreadDms) { setTimeout(function () { a.appendChild(el("span", "count", String(me.unreadDms))); }, 0); } a.appendChild(document.createTextNode(n[1])); a.href = n[0]; if (n[2] === page) { a.setAttribute("aria-current", "page"); } nav.appendChild(a); });
    bar.appendChild(nav);

    var acct = el("div", "acct");
    if (me) {
      var btn = el("button", "btn"); btn.type = "button"; btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false");
      btn.appendChild(avatar(me)); btn.appendChild(nameColor(el("span", "", me.username), me));
      var menu = el("div", "menu"); menu.hidden = true;
      function item(text, href) { var a = el("a", "", text); a.href = href; menu.appendChild(a); }
      item("My profile", "player.html?name=" + encodeURIComponent(me.username));
      item("Friends", "friends.html");
      item("Shop", "shop.html");
      item("VIP and coins", "vip.html");
      if (api.reports && (me.role === "mod" || me.role === "admin" || me.role === "owner")) {
        item("Reports", "reports.html"); var rep = menu.lastChild;
        api.reports("open").then(function (r) { if (r.open) { rep.textContent = "Reports (" + r.open + ")"; btn.appendChild(el("span", "count", String(r.open))); } }, function () { /* the page shows the error */ });
      }
      if (me.role === "admin" || me.role === "owner") { item("Admin", "admin.html"); }
      if (me.role === "owner") { item("Dashboard", "dashboard.html"); }
      var out = el("button", "", "Sign out"); out.type = "button";
      out.addEventListener("click", function () { api.logout().then(function () { go("index.html"); }); });
      menu.appendChild(out);
      btn.addEventListener("click", function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; btn.setAttribute("aria-expanded", String(!menu.hidden)); });
      document.addEventListener("click", function () { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") { menu.hidden = true; } });
      acct.appendChild(btn); acct.appendChild(menu);
    } else {
      var join = el("a", "btn", "Create an account"); join.href = "auth.html?mode=register";
      acct.appendChild(join);
      var login = el("a", "btn primary", "Sign in"); login.href = "auth.html";
      acct.appendChild(login);
    }
    if (cfg.links.discord) { // Discord, bien visible dans l'en-tete de chaque page
      var dc = el("a", "btn discord"); dc.href = cfg.links.discord; dc.target = "_blank"; dc.rel = "noopener"; dc.title = "Join our Discord";
      dc.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.6 5.3A17 17 0 0015.4 4l-.5 1a15.7 15.7 0 00-5.8 0L8.6 4a17 17 0 00-4.2 1.3C1.7 9.3 1 13.2 1.3 17a17 17 0 005.2 2.6l1.1-1.8c-.6-.2-1.2-.5-1.7-.8l.4-.3a12.2 12.2 0 0011.4 0l.4.3c-.5.3-1.1.6-1.7.8l1.1 1.8a17 17 0 005.2-2.6c.4-4.4-.7-8.3-3.1-11.7zM8.7 14.7c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1zm6.6 0c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1z"/></svg>';
      dc.appendChild(el("span", "", "Discord")); acct.insertBefore(dc, acct.firstChild);
    }
    bar.appendChild(acct); head.appendChild(bar); top.appendChild(head);
    document.body.insertBefore(top, document.body.firstChild);

    /* footer */
    var foot = el("footer"); var fw = el("div", "wrap");
    fw.appendChild(el("span", "", "Nobsek · 18+ only"));
    var fn = el("nav");
    [["updates.html", "Updates"], ["faq.html", "FAQ"], ["rules.html", "Rules"], ["terms.html", "Terms"]].forEach(function (l) { var a = el("a", "", l[1]); a.href = l[0]; fn.appendChild(a); });
    if (cfg.links.discord) { var d = el("a", "", "Discord"); d.href = cfg.links.discord; d.target = "_blank"; d.rel = "noopener"; fn.appendChild(d); }
    fw.appendChild(fn); foot.appendChild(fw); document.body.appendChild(foot);

    /* 18+ window */
    if (cfg.ageGate !== false && remember("nobsek-18") !== "1") {
      var gate = el("div", "gate"); gate.id = "gate"; gate.setAttribute("role", "dialog"); gate.setAttribute("aria-modal", "true"); gate.setAttribute("aria-labelledby", "gateTitle");
      gate.innerHTML = '<div class="gate-card"><h2 id="gateTitle">Adults only</h2><p>Nobsek is a game for adults. Are you 18 or older?</p>' +
        '<p class="small-print">By entering you confirm you are of legal age where you live.</p>' +
        '<div class="gate-actions"><button class="btn primary" id="gateYes" type="button">I am 18 or older</button><a class="btn" href="https://www.google.com">Leave</a></div></div>';
      document.body.appendChild(gate); document.documentElement.style.overflow = "hidden";
      $("#gateYes").addEventListener("click", function () { gate.hidden = true; document.documentElement.style.overflow = ""; remember("nobsek-18", "1"); });
      $("#gateYes").focus();
    }

    /* staff warnings: shown until the player clicks "I understand" */
    var pending = (me && me.warnings) || [];
    function showWarning(i) {
      if (i >= pending.length) { return; }
      var d = el("dialog", "report-box"); d.appendChild(el("h3", "", "Warning from the staff")); d.appendChild(el("p", "quote", pending[i].reason));
      d.appendChild(el("p", "report-warn", "Breaking the rules again can get your account banned."));
      var ok = el("button", "btn primary", "I understand"); ok.type = "button"; ok.style.marginTop = "18px"; d.appendChild(ok);
      d.addEventListener("cancel", function (e) { e.preventDefault(); });
      ok.addEventListener("click", function () { ok.disabled = true; api.warningSeen(pending[i].id).then(function () { d.close(); d.remove(); showWarning(i + 1); }, function (x) { ok.disabled = false; toast(x.message); }); });
      document.body.appendChild(d); d.showModal();
    }
    /* the 18+ window comes first: a modal dialog would cover it */
    var gateBox = $("#gate");
    if (gateBox) { $("#gateYes").addEventListener("click", function () { showWarning(0); }); } else { showWarning(0); }

    document.dispatchEvent(new CustomEvent("nobsek-ready", { detail: me }));
  }

  /* the sign-in gate for pages that need an account */
  var NEEDS_ACCOUNT = { messages: 1, friends: 1, admin: 1, reports: 1 };
  /* wait until every script has run: the real server can answer before pages.js is listening */
  var loaded = new Promise(function (done) { if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", done); } else { done(); } });
  Promise.all([api.me().catch(function () { return null; }), loaded]).then(function (r) {
    var me = r[0];
    build(me);
    if (NEEDS_ACCOUNT[page] && !me) { document.dispatchEvent(new CustomEvent("nobsek-signedout")); }
  });
})();

