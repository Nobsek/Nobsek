/* What each page shows. The page is picked by <body data-page="...">; the content goes into <main id="app">. */
(function () {
  "use strict";
  var api = window.NobsekAPI, cfg = window.NOBSEK, upd = window.NOBSEK_UPDATES || { entries: [], next: [] };
  var page = document.body.getAttribute("data-page");
  var app = document.getElementById("app");
  var $, $$, el;
  function qs(name) { return new URLSearchParams(location.search).get(name); }
  function section(cls) { var s = el("section", "page " + (cls || "")); var w = el("div", "wrap"); s.appendChild(w); app.appendChild(s); return w; }
  function head(w, eyebrow, title, sub) {
    if (eyebrow) { w.appendChild(el("p", "eyebrow", eyebrow)); }
    w.appendChild(el("h2", "", title));
    if (sub) { w.appendChild(el("p", "sub", sub)); }
  }
  function html(node, h) { node.innerHTML = h; return node; }
  function err(box, e) { box.textContent = e.message || String(e); box.hidden = false; }
  function signedOutNotice(w, text) {
    var n = el("div", "notice"); n.appendChild(el("h3", "", "Sign in first")); n.appendChild(el("p", "", text || "You need an account for this page."));
    var a = el("a", "btn primary", "Sign in or register"); a.href = "auth.html?next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search); n.appendChild(a); w.appendChild(n);
  }
  function personCard(u, extra) {
    var card = el(extra ? "div" : "a", "person"); if (!extra) { card.href = "player.html?name=" + encodeURIComponent(u.username); }
    var av = N.avatar(u); if (u.online != null || u.last) { var dot = el("span", "dot" + (Date.now() - u.last < 900000 ? " on" : "")); av.appendChild(dot); }
    card.appendChild(av);
    var body = el("div"); var nm = el("div", "nm"); var link = el(extra ? "a" : "span", "", u.username); if (extra) { link.href = "player.html?name=" + encodeURIComponent(u.username); link.style.textDecoration = "none"; }
    nm.appendChild(link); nm.appendChild(N.badges(u)); if (u.seed) { nm.appendChild(el("span", "badge example", "example")); } body.appendChild(nm);
    if (u.gender || u.orientation) { body.appendChild(idTags(u)); }
    if (u.bio) { body.appendChild(el("p", "", u.bio)); }
    if (extra) { body.appendChild(extra); }
    card.appendChild(body); return card;
  }

  var P = {};

  /* HOME */
  P.index = function (me) {
    var s = el("section", "home"); var w = el("div", "wrap hub"); s.appendChild(w); app.appendChild(s);
    w.appendChild(el("h1", "", "Nobsek"));
    w.appendChild(el("p", "home-hint", me ? "Welcome back, " + me.username : "Hang out, chat and match with other players. Right in your browser."));
    var live = el("div", "stat-box"); w.appendChild(live);
    function stat(label, dot) { var d = el("div"); var b = el("b", "", "–"); var row = el("p", "num"); if (dot) { row.appendChild(el("span", "live-dot")); } row.appendChild(b); d.appendChild(row); d.appendChild(el("span", "", label)); live.appendChild(d); return b; }
    var onB = stat("in game now", true), siteB = stat("online"), regB = stat("registered"); // online = on the site in the last 15 minutes
    api.stats().then(function (st) { onB.textContent = String(st.playing != null ? st.playing : st.online); siteB.textContent = String(st.online || 0); regB.textContent = String(st.players); }, function () { /* keep the dashes */ });
    if (!me) { var sg = el("a", "btn big signin", "Sign up / Sign in"); sg.href = "auth.html"; w.appendChild(sg); }
    if (me && api.wallet) { // daily coins on the main page, where everybody sees them
      var daily = el("div", "daily-box"); daily.hidden = true; w.appendChild(daily);
      var drawDaily = function () {
        api.wallet().then(function (s) {
          daily.textContent = ""; daily.hidden = false;
          var t = el("div"); var c = el("b", "", "🪙 " + s.coins); t.appendChild(c); t.appendChild(el("p", "muted", s.canClaim ? "Your daily coins are ready" : "Come back tomorrow for more coins")); daily.appendChild(t);
          if (s.canClaim) { var cb = el("button", "btn primary", "Claim " + (s.daily || 25) + " coins"); cb.type = "button"; cb.addEventListener("click", function () { cb.disabled = true; api.claimDaily().then(function () { N.toast("+" + (s.daily || 25) + " coins"); drawDaily(); }, function (x) { cb.disabled = false; N.toast(x.message); }); }); daily.appendChild(cb); }
          var sh = el("a", "btn", "Shop"); sh.href = "shop.html"; daily.appendChild(sh);
        }, function () { daily.hidden = true; });
      };
      drawDaily();
    }
    var grid = el("div", "tiles"); w.appendChild(grid);
    var ICO = {
      play: '<path d="M7 4l13 8-13 8z"/>', match: '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
      chat: '<path d="M4 5h16v11H9l-5 4z"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
      people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6"/><path d="M16 5a3.5 3.5 0 010 7M18 14c2.5.6 3.5 2.6 3.5 6"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
      discord: '<path d="M19.6 5.3A17 17 0 0015.4 4l-.5 1a15.7 15.7 0 00-5.8 0L8.6 4a17 17 0 00-4.2 1.3C1.7 9.3 1 13.2 1.3 17a17 17 0 005.2 2.6l1.1-1.8c-.6-.2-1.2-.5-1.7-.8l.4-.3a12.2 12.2 0 0011.4 0l.4.3c-.5.3-1.1.6-1.7.8l1.1 1.8a17 17 0 005.2-2.6c.4-4.4-.7-8.3-3.1-11.7z" fill="currentColor" stroke="none"/>',
      link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'
    };
    var T = [["play.html", "play", "Play", "Jump in the game", "pink"], ["match.html", "match", "Match", "Accept or refuse profiles", "red"],
      ["messages.html", "chat", "Messages", "Chat rooms with other players", ""], ["players.html", "search", "Players", "Look somebody up", ""]];
    if (me) { T.push(["friends.html", "people", "Friends", "Your friends and requests", ""], ["player.html?name=" + encodeURIComponent(me.username), "user", "Your profile", "Picture, description, who you are", ""]); }
    T.push(["shop.html", "star", "Shop", "Perks and profile cosmetics", ""], ["vip.html", "star", "VIP and coins", "Your coins and supporter perks", ""]);
    if (cfg.links.discord) { T.push([cfg.links.discord, "discord", "Discord", "Join the community: news and events", "blurple"]); }
    T.forEach(function (d) {
      var a = el("a", "tile " + d[4]); a.href = d[0]; if (/^https?:/.test(d[0])) { a.target = "_blank"; a.rel = "noopener"; }
      var ic = el("span", "ico"); ic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[d[1]] + "</svg>"; a.appendChild(ic);
      a.appendChild(el("strong", "", d[2])); var sm = el("small", "", d[3]); a.appendChild(sm); grid.appendChild(a);
      if (d[2] === "Friends") { api.friends().then(function (r) { if (r.requests.length) { sm.textContent = r.requests.length + " request" + (r.requests.length > 1 ? "s" : "") + " waiting"; a.classList.add("alert"); } }, function () { /* keep the default text */ }); }
    });
    var links = el("div", "links");
    [["updates.html", "Updates"], ["faq.html", "FAQ"], ["rules.html", "Rules"], ["terms.html", "Terms · 18+"]].forEach(function (x) { var a = el("a", "", x[1]); a.href = x[0]; links.appendChild(a); });
    w.appendChild(links);
  };

  /* SIGN IN / REGISTER */
  P.auth = function (me) {
    var w = el("div", "wrap"); var s = el("section", "center-page"); s.appendChild(w); app.appendChild(s);
    if (me) { var next = qs("next"); if (next && !/^https?:|^\/\//.test(next)) { N.go(next); return; } N.go("index.html"); return; }
    var card = el("div", "panel card-auth"); w.appendChild(card);
    var mode = qs("mode") === "register" ? "register" : "login";
    var seg = el("div", "seg"); seg.setAttribute("role", "tablist");
    var tl = el("button", "", "Sign in"), tr = el("button", "", "Register"); [tl, tr].forEach(function (b) { b.type = "button"; b.setAttribute("role", "tab"); seg.appendChild(b); }); card.appendChild(seg);
    var form = el("form"); form.noValidate = true; card.appendChild(form);
    function field(label, name, type, auto, hint) {
      var d = el("div", "field"); var l = el("label", "label", label); l.htmlFor = "f-" + name; var i = el("input", "input"); i.id = "f-" + name; i.name = name; i.type = type; i.autocomplete = auto; d.appendChild(l); d.appendChild(i);
      if (hint) { d.appendChild(el("p", "hint", hint)); } form.appendChild(d); return d;
    }
    var fUser = field("Username", "username", "text", "username");
    var fMail = field("Email (optional)", "email", "email", "email", "Optional. Only used to recover your account.");
    var fPass = field("Password", "password", "password", "current-password");
    var chk = el("label", "check"); var cb = el("input"); cb.type = "checkbox"; cb.name = "age"; chk.appendChild(cb);
    var ct = el("span"); ct.appendChild(document.createTextNode("I am 18 or older and I accept the "));
    [["rules.html", "rules"], ["terms.html", "terms"]].forEach(function (x, i) { var a = el("a", "", x[1]); a.href = x[0]; a.target = "_blank"; if (i) { ct.appendChild(document.createTextNode(" and the ")); } ct.appendChild(a); });
    chk.appendChild(ct); form.appendChild(chk);
    var box = el("div", "error"); box.hidden = true; box.setAttribute("role", "alert"); form.appendChild(box);
    var go = el("button", "btn primary big", ""); go.type = "submit"; form.appendChild(go);
    var forgot = el("p", "forgot"); card.appendChild(forgot);
    function setMode(m) {
      mode = m; box.hidden = true; tl.setAttribute("aria-selected", String(m === "login")); tr.setAttribute("aria-selected", String(m === "register"));
      fMail.hidden = chk.hidden = m === "login"; go.textContent = m === "login" ? "Sign in" : "Create account"; $("#f-password").autocomplete = m === "login" ? "current-password" : "new-password";
      forgot.textContent = m === "login" ? "Forgot your password? Password reset arrives with the server." : "An account lets you chat and add friends.";
    }
    tl.addEventListener("click", function () { setMode("login"); }); tr.addEventListener("click", function () { setMode("register"); });
    setMode(mode);
    form.addEventListener("submit", function (e) {
      e.preventDefault(); box.hidden = true;
      var f = { username: $("#f-username").value.trim(), email: $("#f-email").value.trim(), password: $("#f-password").value };
      if (mode === "register" && !cb.checked) { err(box, new Error("Please confirm you are 18 or older and accept the rules.")); return; }
      go.disabled = true;
      (mode === "login" ? api.login(f) : api.register(f)).then(function () { var next = qs("next"); N.go(next && !/^https?:|^\/\//.test(next) ? next : "index.html"); }, function (x) { go.disabled = false; err(box, x); });
    });
  };

  /* MESSAGES */
  P.messages = function (me) {
    var w = section();
    head(w, "Messages", "Messages", "Chat rooms and private messages. Be kind: the rules apply here too.");
    if (!me) { signedOutNotice(w, "Sign in to read and write messages."); return; }
    if (api.dms) {
      var dmMode = !!(qs("dm") || qs("tab") === "dm");
      var seg = el("div", "seg msg-tabs"); [["rooms", "Chat rooms"], ["dm", "Direct messages" + (me.unreadDms ? " (" + me.unreadDms + ")" : "")]].forEach(function (x) {
        var b = el("button", "", x[1]); b.type = "button"; b.setAttribute("aria-selected", String((x[0] === "dm") === dmMode));
        b.addEventListener("click", function () { location.href = "messages.html" + (x[0] === "dm" ? "?tab=dm" : ""); }); seg.appendChild(b);
      }); w.appendChild(seg);
      if (dmMode) { dmView(w, me); return; }
    }
    var chat = el("div", "chat"); w.appendChild(chat);
    var rooms = el("div", "rooms"); var pane = el("div", "pane"); chat.appendChild(rooms); chat.appendChild(pane);
    var ph = el("div", "pane-head"); var title = el("span", "", ""); ph.appendChild(title); pane.appendChild(ph);
    var log = el("div", "log"); log.setAttribute("aria-live", "polite"); pane.appendChild(log);
    var form = el("form", "compose"); var inp = el("input", "input"); inp.placeholder = "Write a message"; inp.maxLength = 500; inp.setAttribute("aria-label", "Message"); form.appendChild(inp);
    var send = el("button", "btn primary", "Send"); send.type = "submit"; form.appendChild(send); pane.appendChild(form);
    var room = qs("room") || "general", list = [];
    function mark() { $$(".room", rooms).forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-id") === room); }); }
    function draw(msgs, toBottom) {
      var atBottom = toBottom || log.scrollHeight - log.scrollTop - log.clientHeight < 60, keep = log.scrollTop;
      log.textContent = ""; if (!msgs.length) { log.appendChild(el("div", "empty", "Nobody has written here yet. Say hi!")); return; }
      msgs.forEach(function (m) {
        var row = el("div", "msg"); row.appendChild(N.avatar(m)); var b = el("div"); var who = el("div", "who");
        var a = el("a", "", m.user); a.href = "player.html?name=" + encodeURIComponent(m.user); if (m.vip) { a.style.color = "#ffd666"; } N.nameColor(a, m.name || ""); who.appendChild(a); who.appendChild(N.badges(m)); who.appendChild(el("time", "", N.ago(m.at)));
        if (m.user === me.username || me.role === "mod" || me.role === "admin" || me.role === "owner") { var x = el("button", "more", "Delete"); x.type = "button"; x.addEventListener("click", function () { if (!confirm("Delete this message?")) { return; } api.deleteMessage(m.id).then(function () { load(); }, function (e) { N.toast(e.message); }); }); who.appendChild(x); }
        if (api.report && m.user !== me.username) { var rp = el("button", "more", "Report"); rp.type = "button"; rp.addEventListener("click", function () { reportDialog("a message by " + m.user, { messageId: m.id }); }); who.appendChild(rp); }
        b.appendChild(who); b.appendChild(el("p", "body", m.text)); row.appendChild(b); log.appendChild(row);
      });
      log.scrollTop = atBottom ? log.scrollHeight : keep;
    }
    function load(toBottom) { return api.messages(room).then(function (m) { draw(m, toBottom); form.hidden = false; }, function (e) { log.textContent = ""; var n = el("div", "empty"); n.textContent = e.message; if (/VIP/.test(e.message)) { var l = el("a", "btn small", "See VIP"); l.href = "vip.html"; n.appendChild(document.createElement("br")); n.appendChild(l); } log.appendChild(n); form.hidden = true; }); }
    function pick(id) { room = id; var r = list.filter(function (x) { return x.id === id; })[0]; title.textContent = r ? r.name + " · " + r.about : ""; mark(); try { history.replaceState(null, "", "?room=" + encodeURIComponent(id)); } catch (e) { /* ignore */ } load(true).then(function () { if (!form.hidden && matchMedia("(hover: hover)").matches) { inp.focus(); } }); }
    api.rooms().then(function (rs) { list = rs; rs.forEach(function (r) { var b = el("button", "room", r.name); b.type = "button"; b.setAttribute("data-id", r.id); b.appendChild(el("small", "", r.about)); b.addEventListener("click", function () { pick(r.id); }); rooms.appendChild(b); }); pick(room); });
    form.addEventListener("submit", function (e) { e.preventDefault(); var t = inp.value; if (!t.trim() || send.disabled) { return; } send.disabled = true; api.send(room, t).then(function () { inp.value = ""; send.disabled = false; inp.focus(); load(true); }, function (x) { send.disabled = false; N.toast(x.message); }); });
    setInterval(function () { if (!document.hidden && !form.hidden) { load(false); } }, 8000);
  };

  /* DIRECT MESSAGES */
  function dmView(w, me) {
    var box = el("div", "chat dm"); w.appendChild(box);
    var list = el("div", "rooms dm-list"); var pane = el("div", "pane"); box.appendChild(list); box.appendChild(pane);
    var who = qs("dm") || "", timer = null;
    /* start a conversation with anyone */
    var start = el("form", "dm-start"); var si = el("input", "input"); si.placeholder = "Message a player..."; si.setAttribute("aria-label", "Username to message"); si.maxLength = 20; start.appendChild(si); list.appendChild(start);
    start.addEventListener("submit", function (e) { e.preventDefault(); var n = si.value.trim(); if (n) { open(n); si.value = ""; } });
    var convs = el("div"); list.appendChild(convs);
    function drawList() {
      return api.dms().then(function (cs) {
        convs.textContent = "";
        if (!cs.length) { convs.appendChild(el("p", "muted dm-empty", "No conversation yet. Open a profile and press Message, or type a username above.")); }
        cs.forEach(function (c) {
          var b = el("button", "room dm-conv" + (c.user.username.toLowerCase() === who.toLowerCase() ? " on" : "")); b.type = "button";
          var av = N.avatar(c.user); if (c.user.online) { av.appendChild(el("span", "dot on")); } b.appendChild(av);
          var t = el("span", "dm-conv-text"); var top = el("span", "dm-conv-top"); top.appendChild(el("strong", "", c.user.username)); if (c.unread) { top.appendChild(el("span", "count", String(c.unread))); } t.appendChild(top);
          t.appendChild(el("small", "", (c.mine ? "You: " : "") + c.last)); b.appendChild(t);
          b.addEventListener("click", function () { open(c.user.username); }); convs.appendChild(b);
        });
      }, function (e) { convs.textContent = ""; convs.appendChild(el("p", "muted", e.message)); });
    }
    function open(name) {
      who = name; try { history.replaceState(null, "", "?dm=" + encodeURIComponent(name)); } catch (e) { /* ignore */ }
      box.classList.add("open"); pane.textContent = ""; pane.appendChild(el("p", "muted dm-empty", "Loading..."));
      load(true).then(drawList);
    }
    function load(toBottom) {
      if (!who) { return Promise.resolve(); }
      var asked = who;
      return api.dmThread(who).then(function (d) {
        if (asked !== who) { return; }
        var log = $(".log", pane), keep = log ? log.scrollTop : 0, atBottom = toBottom || !log || log.scrollHeight - log.scrollTop - log.clientHeight < 60;
        pane.textContent = "";
        var ph = el("div", "pane-head dm-head"); var back = el("button", "btn small dm-back", "‹"); back.type = "button"; back.setAttribute("aria-label", "Back to conversations"); back.addEventListener("click", function () { box.classList.remove("open"); }); ph.appendChild(back);
        var a = el("a", "", d.user.username); a.href = "player.html?name=" + encodeURIComponent(d.user.username); ph.appendChild(N.avatar(d.user)); ph.appendChild(a); ph.appendChild(N.badges(d.user)); if (d.user.online) { ph.appendChild(el("span", "online-dot", "")); }
        pane.appendChild(ph);
        log = el("div", "log"); pane.appendChild(log);
        if (!d.messages.length) { log.appendChild(el("div", "empty", "Say hi to " + d.user.username + "!")); }
        d.messages.forEach(function (m) { var b = el("div", "bubble" + (m.mine ? " mine" : "")); b.appendChild(el("p", "", m.text)); b.appendChild(el("time", "", N.ago(m.at))); log.appendChild(b); });
        log.scrollTop = atBottom ? log.scrollHeight : keep;
        var f = el("form", "compose"); var inp = el("input", "input"); inp.placeholder = "Write a message"; inp.maxLength = 1000; inp.setAttribute("aria-label", "Message"); f.appendChild(inp);
        var send = el("button", "btn primary", "Send"); send.type = "submit"; f.appendChild(send); pane.appendChild(f);
        f.addEventListener("submit", function (e) { e.preventDefault(); var t = inp.value; if (!t.trim() || send.disabled) { return; } send.disabled = true;
          api.dmSend(d.user.username, t).then(function () { load(true).then(function () { var i2 = $(".compose .input", pane); if (i2) { i2.focus(); } }); drawList(); }, function (x) { send.disabled = false; N.toast(x.message); }); });
        if (matchMedia("(hover: hover)").matches) { inp.focus(); }
      }, function (e) { pane.textContent = ""; pane.appendChild(el("p", "muted dm-empty", e.message)); });
    }
    if (who) { open(who); } else { pane.appendChild(el("p", "muted dm-empty", "Pick a conversation.")); drawList(); }
    timer = setInterval(function () { if (document.hidden) { return; } drawList(); if (who && !($(".compose .input", pane) && $(".compose .input", pane).value)) { load(false); } }, 8000);
  }

  /* FRIENDS */
  P.friends = function (me) {
    var w = section(); head(w, "Friends", "Your friends");
    if (!me) { signedOutNotice(w, "Sign in to see your friends."); return; }
    var add = el("form", "tools"); var who = el("input", "input"); who.placeholder = "Add a friend by username"; who.setAttribute("aria-label", "Username to add"); who.maxLength = 20; add.appendChild(who);
    var addB = el("button", "btn primary", "Send request"); addB.type = "submit"; add.appendChild(addB); add.style.marginBottom = "28px"; w.appendChild(add);
    add.addEventListener("submit", function (e) {
      e.preventDefault(); var n = who.value.trim(); if (!n) { return; } addB.disabled = true;
      api.addFriend(n).then(function (r) { N.toast(r === "accepted" ? "You are now friends with " + n : r === "already" ? n + " is already your friend" : "Request sent to " + n); who.value = ""; addB.disabled = false; draw(); }, function (x) { N.toast(x.message); addB.disabled = false; });
    });
    var box = el("div"); w.appendChild(box);
    function draw() {
      api.friends().then(function (r) {
        box.textContent = "";
        if (r.requests.length) {
          box.appendChild(el("h3", "", "Friend requests (" + r.requests.length + ")")); var g = el("div", "people");
          r.requests.forEach(function (u) { var row = el("div", "row"); var y = el("button", "btn small primary", "Accept"), n = el("button", "btn small", "Decline"); y.type = n.type = "button";
            y.addEventListener("click", function () { y.disabled = n.disabled = true; api.addFriend(u.username).then(function () { N.toast("You are now friends with " + u.username); draw(); }, function (x) { N.toast(x.message); y.disabled = n.disabled = false; }); });
            n.addEventListener("click", function () { y.disabled = n.disabled = true; api.declineFriend(u.username).then(function () { N.toast("Request declined"); draw(); }, function (x) { N.toast(x.message); y.disabled = n.disabled = false; }); }); row.appendChild(y); row.appendChild(n); g.appendChild(personCard(u, row)); });
          box.appendChild(g); box.appendChild(document.createElement("br"));
        }
        box.appendChild(el("h3", "", "Friends (" + r.friends.length + ")"));
        if (!r.friends.length) { var e = el("div", "notice"); e.style.marginTop = "12px"; e.appendChild(el("p", "", "No friends yet. Find people on the Players page.")); var a = el("a", "btn primary", "Find players"); a.href = "players.html"; e.appendChild(a); box.appendChild(e); return; }
        var g2 = el("div", "people"); r.friends.forEach(function (u) { var row = el("div", "row"); var rm = el("button", "btn small", "Remove"); rm.type = "button"; rm.addEventListener("click", function () { if (!confirm("Remove " + u.username + " from your friends?")) { return; } api.removeFriend(u.username).then(function () { N.toast(u.username + " removed"); draw(); }, function (x) { N.toast(x.message); }); }); row.appendChild(rm); g2.appendChild(personCard(u, row)); });
        box.appendChild(g2);
      });
    }
    draw();
  };

  /* MATCH */
  var GENDER = { male: "Male", female: "Female", nonbinary: "Non-binary", femboy: "Femboy", transwoman: "Trans woman", transman: "Trans man", other: "Other" };
  var ORIENT = { straight: "Straight", gay: "Gay", lesbian: "Lesbian", bisexual: "Bisexual", pansexual: "Pansexual", asexual: "Asexual", other: "Other" };
  function idTags(u) {
    var f = el("div", "id-tags");
    if (u.gender && GENDER[u.gender]) { f.appendChild(el("span", "id-tag", GENDER[u.gender])); }
    if (u.orientation && ORIENT[u.orientation]) { f.appendChild(el("span", "id-tag", ORIENT[u.orientation])); }
    return f;
  }
  P.match = function (me) {
    var w = section("narrow"); head(w, "Match", "Meet someone", "Accept or refuse. When you both accept, it's a match.");
    if (!me) { signedOutNotice(w, "Sign in to see profiles and match."); return; }
    if (!api.matchNext) { var n0 = el("div", "notice"); n0.appendChild(el("p", "", "Match works when the server is connected.")); w.appendChild(n0); return; }
    /* filters, remembered in this browser */
    var F = { gender: [], orientation: [], online: false, photo: false };
    try { var saved = JSON.parse(localStorage.getItem("nobsek-match-filters") || "null"); if (saved) { F = Object.assign(F, saved); } } catch (e) { /* ignore */ }
    var fbox = el("div", "panel filters"); w.appendChild(fbox);
    var ftop = el("div", "filters-top"); var ftog = el("button", "btn", "Filters"); ftog.type = "button"; ftog.setAttribute("aria-expanded", "false"); var fsum = el("span", "muted", ""); ftop.appendChild(ftog); ftop.appendChild(fsum); fbox.appendChild(ftop);
    var fbody = el("div", "filters-body"); fbody.hidden = true; fbox.appendChild(fbody);
    ftog.addEventListener("click", function () { fbody.hidden = !fbody.hidden; ftog.setAttribute("aria-expanded", String(!fbody.hidden)); });
    function summary() { var n = F.gender.length + F.orientation.length + (F.online ? 1 : 0) + (F.photo ? 1 : 0); fsum.textContent = n ? n + " filter" + (n > 1 ? "s" : "") + " on" : "Everyone"; }
    function changed() { try { localStorage.setItem("nobsek-match-filters", JSON.stringify(F)); } catch (e) { /* ignore */ } summary(); next(); }
    function chips(title, map, key) {
      fbody.appendChild(el("p", "label", title)); var row = el("div", "chips"); fbody.appendChild(row);
      Object.keys(map).forEach(function (k) { var b = el("button", "chip", map[k]); b.type = "button"; b.setAttribute("aria-pressed", String(F[key].indexOf(k) >= 0));
        b.addEventListener("click", function () { var i = F[key].indexOf(k); if (i >= 0) { F[key].splice(i, 1); } else { F[key].push(k); } b.setAttribute("aria-pressed", String(i < 0)); changed(); }); row.appendChild(b); });
    }
    chips("Gender", GENDER, "gender"); chips("Orientation", ORIENT, "orientation");
    fbody.appendChild(el("p", "label", "More")); var more = el("div", "chips"); fbody.appendChild(more);
    [["online", "Online now"], ["photo", "Has a picture and description"]].forEach(function (x) { var b = el("button", "chip", x[1]); b.type = "button"; b.setAttribute("aria-pressed", String(!!F[x[0]]));
      b.addEventListener("click", function () { F[x[0]] = !F[x[0]]; b.setAttribute("aria-pressed", String(F[x[0]])); changed(); }); more.appendChild(b); });
    var clr = el("button", "btn small", "Clear filters"); clr.type = "button"; clr.style.marginTop = "14px"; fbody.appendChild(clr);
    clr.addEventListener("click", function () { F = { gender: [], orientation: [], online: false, photo: false }; $$(".chip", fbody).forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); changed(); });
    summary();
    var stage = el("div", "swipe-stage"); w.appendChild(stage);
    var btns = el("div", "swipe-btns"); w.appendChild(btns);
    var no = el("button", "swipe-btn no", "✕"); no.type = "button"; no.setAttribute("aria-label", "Refuse"); no.title = "Refuse (left arrow)";
    var yes = el("button", "swipe-btn yes", "♥"); yes.type = "button"; yes.setAttribute("aria-label", "Accept"); yes.title = "Accept (right arrow)";
    btns.appendChild(no); btns.appendChild(yes);
    w.appendChild(el("h3", "", "Your matches")); w.lastChild.style.marginTop = "40px";
    var list = el("div", "people"); list.style.marginTop = "14px"; w.appendChild(list);
    var cur = null, busy = false;

    function drawMatches() {
      api.matches().then(function (us) {
        list.textContent = "";
        if (!us.length) { list.appendChild(el("p", "muted", "No match yet. Keep going!")); return; }
        us.forEach(function (u) { list.appendChild(personCard(u)); });
      }, function () { /* the toast shows errors elsewhere */ });
    }
    function empty() {
      cur = null; stage.textContent = ""; btns.hidden = true;
      var n = el("div", "notice"); n.appendChild(el("h3", "", (F.gender.length || F.orientation.length || F.online || F.photo) ? "Nobody left with these filters" : "You've seen everyone")); n.appendChild(el("p", "", "Come back later for new people, or look again at the ones you refused."));
      var again = el("button", "btn", "See refused profiles again"); again.type = "button";
      again.addEventListener("click", function () { api.matchReset().then(next, function (x) { N.toast(x.message); }); });
      n.appendChild(again); stage.appendChild(n);
    }
    function card(u) {
      var c = el("div", "swipe-card"), h = u.hue == null ? 260 : u.hue; c.style.setProperty("--h", h);
      var sb = el("div", "swipe-banner" + (u.perks && u.perks.banner ? " vip" : "")); if (u.banner) { sb.style.backgroundImage = "url(\"" + u.banner + "\")"; sb.classList.add("pic"); } c.appendChild(sb);
      var pic = el("div", "swipe-pic");
      if (u.avatar) { var img = el("img"); img.alt = ""; img.referrerPolicy = "no-referrer"; img.src = u.avatar; img.draggable = false; img.onerror = function () { img.remove(); pic.textContent = u.username.charAt(0).toUpperCase(); }; pic.appendChild(img); }
      else { pic.textContent = u.username.charAt(0).toUpperCase(); }
      c.appendChild(pic);
      c.appendChild(el("span", "stamp like", "LIKE")); c.appendChild(el("span", "stamp nope", "NOPE"));
      var info = el("div", "swipe-info");
      var nm = el("div", "nm"); var a = el("a", "", u.username); a.href = "player.html?name=" + encodeURIComponent(u.username);
      if (u.vip || (u.perks && u.perks.color)) { a.className = "name-glow"; } N.nameColor(a, u); nm.appendChild(a); nm.appendChild(N.badges(u));
      if (u.online) { nm.appendChild(el("span", "online-dot", "")); nm.lastChild.title = "Online now"; }
      info.appendChild(nm); info.appendChild(el("p", "seen", u.online ? "Online now" : "Seen " + N.ago(u.last))); info.appendChild(idTags(u));
      info.appendChild(el("p", "bio", u.bio || "No description yet."));
      if (u.likes != null) { info.appendChild(el("span", "heart-btn", "🤍 " + u.likes)); }
      c.appendChild(info);
      /* drag to swipe */
      var x0 = null, dx = 0;
      c.addEventListener("pointerdown", function (e) { if (e.target.closest("a")) { return; } x0 = e.clientX; dx = 0; c.setPointerCapture(e.pointerId); c.classList.add("drag"); });
      c.addEventListener("pointermove", function (e) { if (x0 === null) { return; } dx = e.clientX - x0; c.style.transform = "translateX(" + dx + "px) rotate(" + dx / 18 + "deg)"; c.classList.toggle("liking", dx > 50); c.classList.toggle("noping", dx < -50); });
      function up() { if (x0 === null) { return; } x0 = null; c.classList.remove("drag"); if (Math.abs(dx) > 110) { decide(dx > 0); } else { c.style.transform = ""; c.classList.remove("liking", "noping"); } }
      c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
      return c;
    }
    function next() {
      api.matchNext(F).then(function (u) {
        if (!u) { empty(); return; }
        cur = u; stage.textContent = ""; btns.hidden = false; stage.appendChild(card(u));
      }, function (x) { stage.textContent = ""; var n = el("div", "notice"); n.appendChild(el("p", "", x.message)); stage.appendChild(n); });
    }
    function decide(like) {
      if (!cur || busy) { return; } busy = true;
      var c = $(".swipe-card", stage), u = cur;
      if (c) { c.classList.add(like ? "gone-right" : "gone-left"); }
      api.swipe(u.username, like).then(function (r) {
        busy = false;
        if (r.matched) { celebrate(r.user); drawMatches(); }
        setTimeout(next, 220);
      }, function (x) { busy = false; N.toast(x.message); if (c) { c.classList.remove("gone-right", "gone-left"); c.style.transform = ""; } });
    }
    function celebrate(u) {
      var d = el("dialog", "match-box");
      d.appendChild(el("p", "match-title", "It's a match!"));
      var pair = el("div", "match-pair"); pair.appendChild(N.avatar(me, "big")); pair.appendChild(N.avatar(u, "big")); d.appendChild(pair);
      d.appendChild(el("p", "", "You and " + u.username + " like each other."));
      var row = el("div", "actions-row"); row.style.justifyContent = "center";
      var see = el("a", "btn primary", "See their profile"); see.href = "player.html?name=" + encodeURIComponent(u.username); row.appendChild(see);
      var keep = el("button", "btn", "Keep swiping"); keep.type = "button"; keep.addEventListener("click", function () { d.close(); d.remove(); }); row.appendChild(keep);
      d.appendChild(row); document.body.appendChild(d); d.showModal();
    }
    no.addEventListener("click", function () { decide(false); });
    yes.addEventListener("click", function () { decide(true); });
    document.addEventListener("keydown", function (e) { if (document.querySelector("dialog[open]") || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { return; } if (e.key === "ArrowLeft") { decide(false); } if (e.key === "ArrowRight") { decide(true); } });
    if (!me.avatar || !me.gender) {
      var tip = el("div", "notice"); tip.style.marginBottom = "16px"; tip.appendChild(el("p", "", "Add a photo, your gender and your orientation so people know who you are."));
      var go = el("a", "btn small primary", "Edit my profile"); go.href = "player.html?name=" + encodeURIComponent(me.username); tip.appendChild(go); w.insertBefore(tip, stage);
    }
    next(); drawMatches();
  };

  /* PLAYERS */
  P.players = function () {
    var w = section(); head(w, "Players", "Find players", "Everyone who registered on Nobsek.");
    var tools = el("div", "tools"); var inp = el("input", "input"); inp.type = "search"; inp.placeholder = "Search by username"; inp.setAttribute("aria-label", "Search players"); tools.appendChild(inp); w.appendChild(tools);
    var grid = el("div", "people"); w.appendChild(grid);
    var count = el("p", "muted"); tools.appendChild(count); api.stats().then(function (st) { count.textContent = st.players + " players registered"; }, function () { /* no count */ });
    var more = el("button", "btn", "Show more"); more.type = "button"; more.hidden = true; more.style.marginTop = "16px"; w.appendChild(more);
    var shown = 0, ask = 0;
    function draw(add) {
      var term = inp.value, mine = ++ask; more.disabled = true;
      api.players(term, add ? shown : 0).then(function (us) {
        if (mine !== ask) { return; } // an older search came back late
        if (!add) { grid.textContent = ""; shown = 0; }
        if (!us.length && !shown) { grid.appendChild(el("p", "muted", "No player with that name.")); }
        us.forEach(function (u) { grid.appendChild(personCard(u)); }); shown += us.length;
        more.hidden = us.length < 60; more.disabled = false; // a full page: there may be more
      }, function (x) { more.disabled = false; N.toast(x.message); });
    }
    inp.addEventListener("input", function () { draw(false); }); more.addEventListener("click", function () { draw(true); }); draw(false);
  };

  /* LEADERBOARD (public): who played the most, has the most coins, the most matches */
  P.leaderboard = function () {
    var w = section("narrow"); head(w, "Leaderboard", "Top players", "Who played the most, who has the most coins and who has the most matches. The first of each list gets a title shown next to their name: LEGEND, RICH and MATCH.");
    if (!api.leaderboard) { var n0 = el("div", "notice"); n0.appendChild(el("p", "", "The leaderboard works when the server is connected.")); w.appendChild(n0); return; }
    var KINDS = [["time", "Time played", "LEGEND"], ["coins", "Coins", "RICH"], ["matches", "Matches", "MATCH"]];
    var by = KINDS.some(function (k) { return k[0] === qs("by"); }) ? qs("by") : "time";
    var seg = el("div", "seg board-seg"); seg.setAttribute("role", "tablist"); w.appendChild(seg);
    var list = el("ol", "board"); w.appendChild(list);
    var note = el("p", "hint board-note", ""); w.appendChild(note);
    KINDS.forEach(function (k) {
      var b = el("button", "", k[1]); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(k[0] === by));
      b.addEventListener("click", function () { by = k[0]; Array.prototype.forEach.call(seg.children, function (x) { x.setAttribute("aria-selected", String(x === b)); }); try { history.replaceState(null, "", "?by=" + by); } catch (e) { /* ignore */ } draw(); });
      seg.appendChild(b);
    });
    var ask = 0;
    function draw() {
      var mine = ++ask; list.textContent = ""; list.appendChild(el("li", "muted", "Loading..."));
      api.leaderboard(by).then(function (r) {
        if (mine !== ask) { return; }
        list.textContent = "";
        if (!r.rows.length) { list.appendChild(el("li", "muted", by === "time" ? "Nobody has played yet." : "Nobody yet.")); }
        r.rows.forEach(function (u, i) {
          var li = el("li", "board-row" + (i < 3 ? " top" + (i + 1) : ""));
          li.appendChild(el("span", "board-rank", String(i + 1)));
          var a = el("a", "board-who"); a.href = "player.html?name=" + encodeURIComponent(u.username); a.appendChild(N.avatar(u, "mid"));
          var tx = el("span", "board-text"); var nm = el("span", "board-name", u.username); N.nameColor(nm, u); tx.appendChild(nm); var bd = el("span", "board-badges"); bd.appendChild(N.badges(u)); if (bd.childNodes.length) { tx.appendChild(bd); } a.appendChild(tx); li.appendChild(a);
          li.appendChild(el("span", "board-score", by === "time" ? N.played(u.score) : by === "coins" ? "🪙 " + u.score.toLocaleString("en-US") : u.score + (u.score === 1 ? " match" : " matches")));
          list.appendChild(li);
        });
        note.textContent = "Top 50. Updated every minute." + (by === "time" ? " Time is counted while you are in a game server." : "");
      }, function (x) { if (mine === ask) { list.textContent = ""; list.appendChild(el("li", "muted", x.message)); } });
    }
    draw();
  };

  /* ONE PLAYER */
  P.player = function (me) {
    var w = section("narrow"); var name = qs("name");
    if (!name) { head(w, "Players", "Pick a player"); var a = el("a", "btn", "See all players"); a.href = "players.html"; w.appendChild(a); return; }
    function show() { api.player(name).then(function (u) {
      w.textContent = "";
      var cz = u.cos || {}, card = el("div", "panel profile" + (/^frame_[a-z]+$/.test(cz.frame || "") ? " " + cz.frame : "")); w.appendChild(card);
      document.body.className = document.body.className.replace(/\s*\bpbg\S*/g, ""); document.body.style.backgroundImage = "";
      if (/^bg_[a-z]+$/.test(cz.bg || "")) { // page background bought in the shop
        document.body.classList.add("pbg", "p" + cz.bg);
        if (cz.bg === "bg_custom" && cz.bgUrl) { document.body.style.backgroundImage = "linear-gradient(rgba(8, 8, 15, 0.35), rgba(8, 8, 15, 0.35)), url(\"" + cz.bgUrl + "\")"; }
      }
      var ban = el("div", "banner"); if (u.banner) { ban.style.backgroundImage = "url(\"" + u.banner + "\")"; ban.classList.add("pic"); } else if (u.perks && u.perks.banner) { ban.style.background = "linear-gradient(120deg, hsl(" + u.hue + " 55% 45%), hsl(" + ((u.hue + 60) % 360) + " 55% 30%))"; } card.appendChild(ban);
      var tr = el("div", "top-row"); var av = N.avatar(u, "big"); tr.appendChild(av); var t = el("div"); var h = el("h2", "", u.username); if (u.vip) { h.style.color = "#ffd666"; } N.nameColor(h, u); t.appendChild(h);
      var line = el("div"); line.appendChild(N.badges(u)); if (u.seed) { line.appendChild(el("span", "badge example", "example")); } t.appendChild(line); tr.appendChild(t); card.appendChild(tr);
      card.appendChild(idTags(u));
      card.appendChild(el("p", "bio", u.bio || "No bio yet."));
      if (u.likes != null) {
        var heart = el("button", "heart-btn" + (u.liked ? " on" : ""), (u.liked ? "❤️ " : "🤍 ") + u.likes); heart.type = "button";
        if (u.self || !me || !api.like) { heart.disabled = true; heart.title = u.self ? "Likes on your profile" : "Sign in to like"; }
        else { heart.title = u.liked ? "Remove your like" : "Like this profile";
          heart.addEventListener("click", function () { heart.disabled = true; api.like(u.username, !u.liked).then(function (r) { u.liked = r.liked; u.likes = r.likes; heart.textContent = (r.liked ? "❤️ " : "🤍 ") + r.likes; heart.classList.toggle("on", r.liked); heart.disabled = false; if (r.matched) { N.toast("It's a match with " + u.username + "!"); } }, function (x) { heart.disabled = false; N.toast(x.message); }); }); }
        card.appendChild(heart);
      }
      var kv = el("dl", "kv"); [["Joined", new Date(u.joined).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })], ["Last seen", u.online ? "Online now" : N.ago(u.last)]].concat(u.played != null ? [["Time played", N.played(u.played)]] : []).forEach(function (x) { kv.appendChild(el("dt", "", x[0])); kv.appendChild(el("dd", "", x[1])); }); card.appendChild(kv);
      /* friends row */
      if (u.friends && (u.friendCount || u.self)) {
        var fh = el(u.self ? "a" : "p", "friends-head", "Friends (" + (u.friendCount || 0) + ")"); if (u.self) { fh.href = "friends.html"; fh.appendChild(el("span", "chev", "›")); }
        card.appendChild(fh);
        if (u.friends.length) {
          var frow = el("div", "friends-row");
          u.friends.forEach(function (f) { var a = el("a", "friend"); a.href = "player.html?name=" + encodeURIComponent(f.username); var av = N.avatar(f, "mid"); if (f.online) { av.appendChild(el("span", "dot on")); } a.appendChild(av); a.appendChild(el("span", "", f.username)); frow.appendChild(a); });
          card.appendChild(frow);
        } else { var nf = el("p", "muted", "No friends yet. "); var fp = el("a", "", "Find players"); fp.href = "players.html"; nf.appendChild(fp); card.appendChild(nf); }
      }
      /* matches row: how many for everyone, who on your own profile */
      if (u.matchCount != null) {
        var mh = el(u.self ? "a" : "p", "friends-head", "Matches (" + u.matchCount + ")"); if (u.self) { mh.href = "match.html"; mh.appendChild(el("span", "chev", "›")); }
        card.appendChild(mh);
        if (u.self && u.matches && u.matches.length) {
          var mrow = el("div", "friends-row");
          u.matches.forEach(function (f) { var a = el("a", "friend"); a.href = "player.html?name=" + encodeURIComponent(f.username); var av = N.avatar(f, "mid"); if (f.online) { av.appendChild(el("span", "dot on")); } a.appendChild(av); a.appendChild(el("span", "", f.username)); mrow.appendChild(a); });
          card.appendChild(mrow);
        } else if (u.self) { var nm = el("p", "muted", "No match yet. "); var mp = el("a", "", "Go to Match"); mp.href = "match.html"; nm.appendChild(mp); card.appendChild(nm); }
      }
      var act = el("div", "actions-row"); card.appendChild(act);
      if (u.self) {
        /* small menu used by the picture and the banner */
        function sheet(title, items) {
          var d = el("dialog", "report-box edit-sheet"); d.appendChild(el("h3", "", title));
          items.forEach(function (it) { if (it.nodeType) { d.appendChild(it); return; } var b = el("button", "btn" + (it.danger ? " danger" : "") + (it.primary ? " primary" : ""), it.label); b.type = "button"; b.addEventListener("click", function () { d.close(); d.remove(); it.run(); }); d.appendChild(b); });
          var c = el("button", "btn ghost", "Cancel"); c.type = "button"; c.addEventListener("click", function () { d.close(); d.remove(); }); d.appendChild(c);
          // fermer en cliquant dehors : seulement un clic qui commence ET finit hors du cadre (pas le fond du cadre lui-meme, ni la fermeture du selecteur de couleur)
          var outside = function (e) { var r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; }, downOut = false;
          d.addEventListener("pointerdown", function (e) { downOut = e.target === d && outside(e); });
          d.addEventListener("click", function (e) { if (downOut && e.target === d && outside(e)) { d.close(); d.remove(); } downOut = false; });
          document.body.appendChild(d); d.showModal(); return d;
        }
        function pickImage(done) { var f = el("input"); f.type = "file"; f.accept = "image/jpeg,image/png,image/webp"; f.addEventListener("change", function () { var file = f.files && f.files[0]; if (!file) { return; } var img = new Image(), url = URL.createObjectURL(file); img.onload = function () { done(img); URL.revokeObjectURL(url); }; img.onerror = function () { URL.revokeObjectURL(url); N.toast("That picture could not be opened."); }; img.src = url; }); f.click(); }
        function busy(node, on) { node.classList.toggle("busy", on); }
        if (api.setPhoto) {
          av.classList.add("editable"); av.title = "Change your picture"; av.tabIndex = 0; av.setAttribute("role", "button");
          var openPic = function () {
            var rf = el("form", "tools"); var rin = el("input", "input"); rin.placeholder = "Roblox username"; rin.setAttribute("aria-label", "Roblox username"); rin.maxLength = 20; var rgo = el("button", "btn", "Use"); rgo.type = "submit"; rf.appendChild(rin); rf.appendChild(rgo);
            var items = [{ label: "Upload a picture", run: function () { pickImage(function (img) {
              var side = Math.min(img.width, img.height), cv = document.createElement("canvas"); cv.width = cv.height = 400;
              cv.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 400, 400);
              var data = cv.toDataURL("image/jpeg", 0.85); if (data.length > 370000) { data = cv.toDataURL("image/jpeg", 0.6); }
              busy(av, true); api.setPhoto(data).then(function () { N.toast("Picture updated"); show(); }, function (x) { busy(av, false); N.toast(x.message); }); }); } },
              el("p", "label", "Or use your Roblox avatar"), rf];
            if (u.avatar) { items.push({ label: "Remove picture", danger: true, run: function () { api.removePhoto().then(function () { N.toast("Picture removed"); show(); }, function (x) { N.toast(x.message); }); } }); }
            var d = sheet("Profile picture", items);
            rf.addEventListener("submit", function (e) { e.preventDefault(); var n = rin.value.trim(); if (!n) { return; } rgo.disabled = true; rgo.textContent = "...";
              api.setRoblox(n).then(function () { d.close(); d.remove(); N.toast("Roblox picture added"); show(); }, function (x) { rgo.disabled = false; rgo.textContent = "Use"; N.toast(x.message); }); });
          };
          av.addEventListener("click", openPic); av.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPic(); } });
        }
        if (api.setBanner) {
          ban.classList.add("editable"); ban.title = "Change your banner"; ban.tabIndex = 0; ban.setAttribute("role", "button");
          var openBan = function () {
            var items = [{ label: "Upload a banner", run: function () { pickImage(function (img) {
              var W = 1200, H = 400, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
              var r = Math.max(W / img.width, H / img.height), dw = img.width * r, dh = img.height * r;
              cv.getContext("2d").drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
              var data = cv.toDataURL("image/jpeg", 0.82); if (data.length > 660000) { data = cv.toDataURL("image/jpeg", 0.6); }
              busy(ban, true); api.setBanner(data).then(function () { N.toast("Banner updated"); show(); }, function (x) { busy(ban, false); N.toast(x.message); }); }); } }];
            if (u.banner) { items.push({ label: "Remove banner", danger: true, run: function () { api.removeBanner().then(function () { N.toast("Banner removed"); show(); }, function (x) { N.toast(x.message); }); } }); }
            sheet("Profile banner", items);
          };
          ban.addEventListener("click", openBan); ban.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openBan(); } });
        }

        if (api.equip) {
          var cust = el("button", "btn", "✨ Customize"); cust.type = "button"; act.appendChild(cust);
          cust.addEventListener("click", function () {
            var owned = (u.perks || {}), list = api.COSMETICS || [], pick = { ring: cz.ring || "", frame: cz.frame || "", bg: cz.bg || "", name: cz.name || "" }, nodes = [];
            [["ring", "Picture ring"], ["frame", "Card outline"], ["bg", "Page background"]].forEach(function (g) {
              nodes.push(el("p", "label", g[1])); var row = el("div", "cos-pick"); nodes.push(row);
              var mine = list.filter(function (c) { return c.slot === g[0] && owned[c.id]; });
              [{ id: "", name: "None" }].concat(mine).forEach(function (c) {
                var b = el("button", "chip", c.name); b.type = "button"; b.setAttribute("aria-pressed", String(pick[g[0]] === c.id));
                b.addEventListener("click", function () { pick[g[0]] = c.id; $$(".chip", row).forEach(function (o) { o.setAttribute("aria-pressed", "false"); }); b.setAttribute("aria-pressed", "true"); }); row.appendChild(b);
              });
              if (!mine.length) { row.appendChild(el("span", "muted", "Nothing bought yet")); }
            });
            if (owned.bg_custom && api.setBackground) {
              nodes.push({ label: "Upload my own background (picture or GIF)", run: function () {
                var fi = el("input"); fi.type = "file"; fi.accept = "image/jpeg,image/png,image/webp,image/gif";
                fi.addEventListener("change", function () {
                  var file = fi.files && fi.files[0]; if (!file) { return; }
                  if (file.type === "image/gif") { // a GIF is sent as it is, so it keeps moving
                    if (file.size > 1400000) { N.toast("This GIF is too big. Keep it under 1.4 MB."); return; }
                    var rd = new FileReader(); rd.onload = function () { N.toast("Uploading..."); api.setBackground(rd.result).then(function () { N.toast("Background updated"); show(); }, function (x) { N.toast(x.message); }); }; rd.readAsDataURL(file); return;
                  }
                  var img = new Image(), url = URL.createObjectURL(file);
                  img.onload = function () { URL.revokeObjectURL(url); var W = Math.min(1920, img.width), H = Math.round(img.height * W / img.width), cv = document.createElement("canvas"); cv.width = W; cv.height = H; cv.getContext("2d").drawImage(img, 0, 0, W, H);
                    var data = cv.toDataURL("image/jpeg", 0.85); if (data.length > 1800000) { data = cv.toDataURL("image/jpeg", 0.6); }
                    N.toast("Uploading..."); api.setBackground(data).then(function () { N.toast("Background updated"); show(); }, function (x) { N.toast(x.message); }); };
                  img.onerror = function () { URL.revokeObjectURL(url); N.toast("That picture could not be opened."); }; img.src = url;
                }); fi.click(); } });
            }
            if (owned.color || (u.role && u.role !== "player")) { // name colour (shop): one colour or a gradient
              nodes.push(el("p", "label", "Name colour")); var nr = el("div", "cos-pick"); nodes.push(nr);
              var cur = (pick.name || "").split(","), mode = !pick.name ? "" : cur.length === 2 ? "grad" : "one";
              var c1 = el("input", "name-color"); c1.type = "color"; c1.value = cur[0] || "#ff7ac8"; c1.setAttribute("aria-label", "Name colour");
              var c2 = el("input", "name-color"); c2.type = "color"; c2.value = cur[1] || "#7ab8ff"; c2.setAttribute("aria-label", "Second colour of the gradient");
              var prev = el("p", "name-preview", u.username);
              var modes = [["", "Default"], ["one", "Colour"], ["grad", "Gradient"]].map(function (m) { var b = el("button", "chip", m[1]); b.type = "button"; b.addEventListener("click", function () { mode = m[0]; upd(); }); nr.appendChild(b); return [m[0], b]; });
              nr.appendChild(c1); nr.appendChild(c2);
              function upd() {
                modes.forEach(function (m) { m[1].setAttribute("aria-pressed", String(m[0] === mode)); });
                c1.hidden = !mode; c2.hidden = mode !== "grad";
                pick.name = !mode ? "" : mode === "grad" ? c1.value + "," + c2.value : c1.value;
                prev.style.color = ""; prev.style.backgroundImage = ""; prev.classList.remove("name-grad"); N.nameColor(prev, pick.name);
              }
              c1.addEventListener("input", upd); c2.addEventListener("input", upd); upd(); nodes.push(prev);
            }
            var shopLink = el("a", "btn ghost", "Get more in the shop"); shopLink.href = "shop.html#cosmetics"; nodes.push(shopLink);
            nodes.push({ label: "Save", primary: true, run: function () { api.equip(pick).then(function () { N.toast("Profile updated"); show(); }, function (x) { N.toast(x.message); }); } });
            sheet("Customize your profile", nodes);
          });
        }
        var form = el("form", "edit-form"); form.appendChild(el("label", "label", "Your description")); var ta = el("textarea", "textarea"); ta.value = u.bio || ""; ta.maxLength = 500; ta.placeholder = "Write whatever you want about yourself"; form.appendChild(ta);
        var cnt = el("p", "hint", ""); cnt.style.textAlign = "right"; cnt.style.margin = "4px 0 0"; form.appendChild(cnt);
        function counter() { cnt.textContent = ta.value.length + " / 500"; } ta.addEventListener("input", counter); counter();
        var picked = { gender: u.gender || "", orientation: u.orientation || "" };
        function pills(label, map, key) {
          form.appendChild(el("p", "label", label)); var row = el("div", "chips"); form.appendChild(row);
          Object.keys(map).forEach(function (k) { var b = el("button", "chip", map[k]); b.type = "button"; b.setAttribute("aria-pressed", String(picked[key] === k));
            b.addEventListener("click", function () { picked[key] = picked[key] === k ? "" : k; $$(".chip", row).forEach(function (o) { o.setAttribute("aria-pressed", "false"); }); if (picked[key]) { b.setAttribute("aria-pressed", "true"); } }); row.appendChild(b); });
        }
        pills("Gender", GENDER, "gender"); pills("Orientation", ORIENT, "orientation");
        form.appendChild(el("p", "hint", "Click again to hide it from your profile."));
        var save = el("button", "btn primary", "Save"); save.type = "submit"; save.style.marginTop = "16px"; form.appendChild(save); card.appendChild(form);
        form.addEventListener("submit", function (e) { e.preventDefault(); save.disabled = true; save.textContent = "Saving..."; api.updateProfile({ bio: ta.value, gender: picked.gender, orientation: picked.orientation }).then(function () { N.toast("Profile saved"); show(); }, function (x) { N.toast(x.message); save.disabled = false; save.textContent = "Save"; }); });
        if (api.deleteAccount && u.role !== "owner") {
          var dz = el("form"); dz.style.marginTop = "28px"; dz.appendChild(el("p", "label", "Delete my account"));
          dz.appendChild(el("p", "hint", "This removes your profile, friends, coins and chat messages for good. It cannot be undone."));
          var pw = el("input", "input"); pw.type = "password"; pw.autocomplete = "current-password"; pw.placeholder = "Your password"; pw.setAttribute("aria-label", "Your password"); pw.required = true; pw.style.marginTop = "10px"; dz.appendChild(pw);
          var del = el("button", "btn", "Delete my account"); del.type = "submit"; del.style.marginTop = "10px"; del.style.color = "#ff6b6b"; dz.appendChild(del); card.appendChild(dz);
          dz.addEventListener("submit", function (e) { e.preventDefault(); if (!window.confirm("Delete your account for good? This cannot be undone.")) { return; } del.disabled = true; api.deleteAccount(pw.value).then(function () { N.go("index.html"); }, function (x) { del.disabled = false; N.toast(x.message); }); });
        }
      } else if (me) {
        var fb = el("button", "btn primary", u.friend ? "Friends ✓" : u.pending ? "Request sent" : "Add friend"); fb.type = "button"; fb.disabled = u.friend || u.pending;
        fb.addEventListener("click", function () { api.addFriend(u.username).then(function (r) { fb.textContent = r === "accepted" ? "Friends ✓" : "Request sent"; fb.disabled = true; }, function (x) { N.toast(x.message); }); }); act.appendChild(fb);
        if (api.dms) { var dmb = el("a", "btn", "Message"); dmb.href = "messages.html?dm=" + encodeURIComponent(u.username); act.appendChild(dmb); }
        if (api.report) { act.appendChild(button("Report", "", function () { reportDialog(u.username, { name: u.username }); })); }
        if (u.staff) {
          modButtons(act, { username: u.username, role: u.role, banned: u.staff.banned }, me, show, "");
          card.appendChild(el("p", "label", "Staff only: " + (u.staff.banned ? "banned · " : "") + u.staff.warnings.length + " warning(s)"));
          u.staff.warnings.forEach(function (x) { card.appendChild(el("p", "quote", x.reason + " (" + x.by + ", " + when(x.at) + (x.seen ? ", read" : ", not read yet") + ")")); });
        }
      } else { var si = el("a", "btn primary", "Sign in to add friend"); si.href = "auth.html?next=" + encodeURIComponent("player.html?name=" + u.username); act.appendChild(si); }
    }, function (e) { w.textContent = ""; head(w, "Players", "Not found", e.message); var a = el("a", "btn", "See all players"); a.href = "players.html"; a.style.marginTop = "16px"; w.appendChild(a); }); }
    show();
  };

  /* VIP + COINS */
  function coinBar(bal, s, draw) { // coins, daily claim and VIP badge (VIP page and Shop page)
    bal.textContent = ""; var b = el("div"); b.appendChild(el("b", "", String(s.coins))); b.appendChild(el("p", "muted", "coins")); b.lastChild.style.margin = "0"; bal.appendChild(b);
    var claim = el("button", "btn primary", s.canClaim ? "Claim " + (s.daily || 25) + " daily coins" : "Come back tomorrow"); claim.type = "button"; claim.disabled = !s.canClaim; claim.addEventListener("click", function () { api.claimDaily().then(function () { N.toast("+" + (s.daily || 25) + " coins"); draw(); }, function (x) { N.toast(x.message); }); }); bal.appendChild(claim);
    if (s.vip) { var v = el("span", "badge vip", s.role !== "player" ? s.role : "VIP until " + new Date(s.vipUntil).toLocaleDateString("en-US", { month: "short", day: "numeric" })); bal.appendChild(v); }
  }
  P.vip = function (me) {
    var w = section(); head(w, "VIP and coins", "Coins and perks", "Earn coins every day and spend them on perks. Supporters get VIP through Patreon.");
    if (!me) { signedOutNotice(w, "Sign in to see your coins and the shop."); return; }
    var bal = el("div", "balance"); w.appendChild(bal);
    var go = el("a", "btn", "Open the shop"); go.href = "shop.html"; go.style.marginTop = "16px"; w.appendChild(go);
    var two = el("div", "two"); var ledger = el("ul", "ledger");
    function draw() {
      api.wallet().then(function (s) {
        coinBar(bal, s, draw);
        ledger.textContent = ""; if (!s.ledger.length) { ledger.appendChild(el("li", "", "Nothing yet")); }
        s.ledger.slice(0, 10).forEach(function (l) { var li = el("li"); li.appendChild(el("span", "", l.text + " · " + N.ago(l.at))); li.appendChild(el("span", l.amount >= 0 ? "plus" : "minus", (l.amount >= 0 ? "+" : "") + l.amount)); ledger.appendChild(li); });
        drawSupport(s);
      });
    }
    var sup = el("div", "panel");
    function drawSupport(s) { // Patreon: what supporters get, and linking the player's Patreon account
      sup.textContent = ""; sup.appendChild(el("h3", "", "Support Nobsek"));
      sup.appendChild(el("p", "muted", "Support Nobsek on Patreon. For as long as you support, you get:"));
      var ul = el("ul", "perk-list");
      [["Supporter (5 €)", "50 coins a day instead of 25, a Supporter badge, VIP and the VIP lounge"],
        ["Supporter+", "75 coins a day, a Supporter+ badge and the same perks"]].forEach(function (t) { var li = el("li"); li.appendChild(el("b", "", t[0] + ": ")); li.appendChild(document.createTextNode(t[1])); ul.appendChild(li); });
      sup.appendChild(ul);
      if (s.supporter) { sup.appendChild(el("p", "perk-on", "You are a " + (s.supporter === "supporter_plus" ? "Supporter+" : "Supporter") + ". Thank you! Renews with each Patreon payment (paid until " + new Date(s.supporterUntil).toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ").")); }
      else if (s.patreon) { sup.appendChild(el("p", "hint", "Your Patreon is linked, but we found no active support for Nobsek. Just paid? Click Check again.")); }
      var row = el("div", "perk-actions");
      if (cfg.links.patreon && !s.supporter) { var pb = el("a", "btn primary", "Become a supporter"); pb.href = cfg.links.patreon; pb.target = "_blank"; pb.rel = "noopener"; row.appendChild(pb); }
      if (api.patreonStart) {
        var lk = el("button", "btn" + (cfg.links.patreon && !s.supporter ? "" : " primary"), s.patreon ? "Check again" : "Link my Patreon"); lk.type = "button";
        if (!s.patreonReady) { lk.disabled = true; lk.title = "Coming soon"; }
        if (s.supporter) { lk.hidden = true; }
        lk.addEventListener("click", function () { lk.disabled = true; api.patreonStart().then(function (r) { location.href = r.url; }, function (x) { lk.disabled = false; N.toast(x.message); }); });
        row.appendChild(lk);
        if (s.patreon) { var un = el("button", "btn ghost", "Unlink Patreon"); un.type = "button"; un.addEventListener("click", function () { if (!confirm("Unlink your Patreon account? Your supporter perks stop until you link it again.")) { return; } api.patreonUnlink().then(function () { N.toast("Patreon unlinked"); draw(); }, function (x) { N.toast(x.message); }); }); row.appendChild(un); }
      }
      sup.appendChild(row);
    }
    var back = (/[?&]patreon=([a-z]+)/.exec(location.search) || [])[1]; // coming back from Patreon
    if (back) {
      N.toast({ linked: "Patreon linked. Thank you for supporting Nobsek!", notpatron: "Patreon linked. No active support for Nobsek found yet.", taken: "That Patreon account is already linked to another Nobsek account.", cancelled: "Patreon linking cancelled.", expired: "The link expired. Try again.", error: "Patreon did not answer. Try again in a minute." }[back] || "Patreon: " + back);
      try { history.replaceState(null, "", location.pathname); } catch (e) { /* old browser */ }
    }
    var hist = el("div", "panel"); hist.appendChild(el("h3", "", "Recent activity")); hist.appendChild(ledger); two.appendChild(sup); two.appendChild(hist); two.style.marginTop = "28px"; w.appendChild(two);
    draw();
  };

  /* SHOP */
  P.shop = function (me) {
    var w = section(); head(w, "Shop", "Spend your coins", "Perks and profile cosmetics. Earn coins every day on the main page.");
    if (!me) { signedOutNotice(w, "Sign in to see your coins and the shop."); return; }
    var bal = el("div", "balance"); w.appendChild(bal);
    var shop = el("div", "shop");
    function draw() {
      api.wallet().then(function (s) {
        coinBar(bal, s, draw);
        shop.textContent = "";
        drawCosmetics(s);
        api.SHOP.forEach(function (it) {
          var c = el("div", "shop-item"); c.appendChild(el("h3", "", it.name)); c.appendChild(el("p", "", it.text)); c.appendChild(el("div", "price", it.price + " coins"));
          var owned = it.perk && s.perks[it.perk]; var buy = el("button", "btn" + (owned ? "" : " primary"), owned ? "Owned" : "Buy"); buy.type = "button"; buy.disabled = !!owned || s.coins < it.price;
          buy.addEventListener("click", function () { api.buy(it.id).then(function () { N.toast("Bought " + it.name); draw(); }, function (x) { N.toast(x.message); }); }); c.appendChild(buy); shop.appendChild(c);
        });
      });
    }
    w.appendChild(el("h3", "", "Shop")); w.lastChild.style.marginTop = "28px"; w.appendChild(shop);
    var cosWrap = el("div"); cosWrap.id = "cosmetics"; w.appendChild(cosWrap);
    function drawCosmetics(s) {
      cosWrap.textContent = ""; if (!(api.COSMETICS || []).length) { return; }
      cosWrap.appendChild(el("h3", "", "Profile cosmetics")); cosWrap.lastChild.style.marginTop = "28px";
      cosWrap.appendChild(el("p", "muted", "Make your profile yours. Buy once, then pick what to show with Customize on your profile."));
      [["ring", "Picture rings"], ["frame", "Card outlines"], ["bg", "Page backgrounds"]].forEach(function (g) {
        cosWrap.appendChild(el("p", "label", g[1])); var grid = el("div", "shop"); grid.style.marginTop = "8px"; cosWrap.appendChild(grid);
        api.COSMETICS.filter(function (c) { return c.slot === g[0]; }).forEach(function (it) {
          var c = el("div", "shop-item" + (it.tier === "gold" ? " tier-gold" : "")), pv = el("div", "cos-prev");
          if (it.slot === "ring") { pv.appendChild(N.avatar({ username: me.username, hue: me.hue, avatar: me.avatar, cos: { ring: it.id } }, "mid")); }
          else if (it.slot === "frame") { pv.appendChild(el("div", "cos-card profile " + it.id)); }
          else if (it.id === "bg_custom") { pv.appendChild(el("span", "muted", "🖼️ Your picture or GIF")); }
          else { pv.appendChild(el("div", "cos-bg p" + it.id)); }
          c.appendChild(pv); c.appendChild(el("h3", "", it.name)); c.appendChild(el("p", "", it.text)); c.appendChild(el("div", "price", it.price + " coins"));
          var owned = s.perks && s.perks[it.id];
          if (owned) { var go = el("a", "btn", "Owned · Customize"); go.href = "player.html?name=" + encodeURIComponent(me.username); c.appendChild(go); }
          else { var buy = el("button", "btn primary", s.coins < it.price ? "Need " + (it.price - s.coins) + " more" : "Buy"); buy.type = "button"; buy.disabled = s.coins < it.price;
            buy.addEventListener("click", function () { if (!confirm("Buy " + it.name + " for " + it.price + " coins?")) { return; } buy.disabled = true; api.buy(it.id).then(function () { N.toast("Bought " + it.name + ". Show it with Customize on your profile."); draw(); }, function (x) { buy.disabled = false; N.toast(x.message); }); }); c.appendChild(buy); }
          grid.appendChild(c);
        });
      });
      if (location.hash === "#cosmetics" && !drawCosmetics.scrolled) { drawCosmetics.scrolled = true; setTimeout(function () { cosWrap.scrollIntoView(); }, 50); }
    }
    draw();
  };

  /* UPDATES */
  function pdate(t) { var p = String(t).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  P.updates = function () {
    var w = section(); head(w, "Updates", "What changed", "Every update to Nobsek, newest first.");
    var entries = (upd.entries || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }), changes = 0;
    var G = [["new", "NEW"], ["tweaks", "TWEAKS"], ["fixes", "FIXES"]];
    if (!entries.length && !(upd.next || []).length) { var none = el("div", "notice"); none.appendChild(el("p", "", "No updates yet. The game is not out yet.")); w.appendChild(none); return; }
    entries.forEach(function (e) { G.forEach(function (g) { changes += (e[g[0]] || []).length; }); });
    var cs = el("div", "counters"); w.appendChild(cs);
    [[String(entries.length), "updates"], [String(changes), "changes"], [entries.length ? pdate(entries[entries.length - 1].date).toLocaleDateString("en-US", { month: "long", day: "numeric" }) : "-", "since"]].forEach(function (x) { var c = el("div", "counter"); c.appendChild(el("b", "", x[0])); c.appendChild(el("span", "", x[1])); cs.appendChild(c); });
    if ((upd.next || []).length) { var nx = el("div", "next"); nx.appendChild(el("p", "heading", "Working on next")); var ul = el("ul"); upd.next.forEach(function (l) { ul.appendChild(el("li", "", l)); }); nx.appendChild(ul); w.appendChild(nx); }
    var list = el("div", "entries"); w.appendChild(list);
    entries.forEach(function (e, i) {
      var a = el("article", "entry"); var d = el("div", "entry-date"); d.appendChild(el("span", "", pdate(e.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }))); if (!i) { d.appendChild(el("span", "pill", "LATEST")); } a.appendChild(d);
      a.appendChild(el("h3", "", e.title)); if (e.blurb) { a.appendChild(el("p", "blurb", e.blurb)); }
      G.forEach(function (g) { var l = e[g[0]] || []; if (!l.length) { return; } var gr = el("div", "grp " + g[0]); gr.appendChild(el("h4", "", g[1])); var u = el("ul"); l.forEach(function (t) { u.appendChild(el("li", "", t)); }); gr.appendChild(u); a.appendChild(gr); });
      list.appendChild(a);
    });
  };

  /* REPORTS */
  var REASONS = [["harassment", "Harassment, hate or threats"], ["spam", "Spam or scam"], ["underage", "Seems under 18"], ["other", "Something else"]];
  var ROOM_NAMES = { general: "General", vip: "VIP lounge" };
  function reasonText(id) { var r = REASONS.filter(function (x) { return x[0] === id; })[0]; return r ? r[1] : id; }
  function when(t) { return new Date(t).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); }
  function button(text, cls, fn) { var b = el("button", "btn " + (cls || ""), text); b.type = "button"; b.addEventListener("click", fn); return b; }
  function reportDialog(what, data) {
    var d = el("dialog", "report-box"); var f = el("form"); d.appendChild(f);
    f.appendChild(el("h3", "", "Report " + what));
    var l = el("label", "label", "Reason"); l.htmlFor = "report-reason"; f.appendChild(l);
    var sel = el("select", "select"); sel.id = "report-reason"; REASONS.forEach(function (r) { var o = el("option", "", r[1]); o.value = r[0]; sel.appendChild(o); }); f.appendChild(sel);
    var l2 = el("label", "label", "Details (optional)"); l2.htmlFor = "report-details"; f.appendChild(l2);
    var ta = el("textarea", "textarea"); ta.id = "report-details"; ta.maxLength = 500; f.appendChild(ta);
    f.appendChild(el("p", "report-warn", "False reports are not allowed. If you send one, you will get a warning."));
    var box = el("div", "error"); box.hidden = true; box.setAttribute("role", "alert"); f.appendChild(box);
    var row = el("div", "actions-row"); var ok = el("button", "btn primary", "Send report"); ok.type = "submit"; row.appendChild(ok); row.appendChild(button("Cancel", "", function () { d.close(); })); f.appendChild(row);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); ok.disabled = true; box.hidden = true;
      api.report(Object.assign({ reason: sel.value, details: ta.value }, data)).then(function () { d.close(); N.toast("Report sent. Thank you."); }, function (x) { ok.disabled = false; err(box, x); });
    });
    d.addEventListener("close", function () { d.remove(); });
    document.body.appendChild(d); d.showModal();
  }

  /* Warn and Ban buttons, only for players ranked below the staff member */
  function rank(role) { return { mod: 1, admin: 2, owner: 3 }[role] || 0; }
  function warnDialog(name, preset, done) {
    var d = el("dialog", "report-box"); var f = el("form"); d.appendChild(f);
    f.appendChild(el("h3", "", "Warn " + name));
    var l = el("label", "label", "Reason (the player will read this)"); l.htmlFor = "warn-reason"; f.appendChild(l);
    var ta = el("textarea", "textarea"); ta.id = "warn-reason"; ta.maxLength = 300; ta.value = preset || ""; f.appendChild(ta);
    var box = el("div", "error"); box.hidden = true; box.setAttribute("role", "alert"); f.appendChild(box);
    var row = el("div", "actions-row"); var ok = el("button", "btn primary", "Send warning"); ok.type = "submit"; row.appendChild(ok); row.appendChild(button("Cancel", "", function () { d.close(); })); f.appendChild(row);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); ok.disabled = true; box.hidden = true;
      api.warn(name, ta.value).then(function () { d.close(); N.toast("Warning sent"); if (done) { done(); } }, function (x) { ok.disabled = false; err(box, x); });
    });
    d.addEventListener("close", function () { d.remove(); });
    document.body.appendChild(d); d.showModal();
  }
  // in-game chat log (last 30 days, staff): filter by player, open their profile, warn or ban them
  function gameChatBox(w, me) {
    if (!api.gameChat) { return; }
      var gc = el("div", "admin-notes"); gc.style.marginTop = "24px"; w.appendChild(gc);
      gc.appendChild(el("h3", "", "Game chat"));
      gc.appendChild(el("p", "hint", "What players say in the game servers (kept 30 days). Newest first."));
      var frow = el("div", "actions-row"); var fin = el("input", "input"); fin.placeholder = "Filter by player name"; fin.setAttribute("aria-label", "Filter the game chat by player"); fin.style.maxWidth = "260px";
      var fgo = el("button", "btn small primary", "Show"); fgo.type = "button"; var fall = el("button", "btn small", "Everyone"); fall.type = "button";
      frow.appendChild(fin); frow.appendChild(fgo); frow.appendChild(fall); gc.appendChild(frow);
      var glist = el("div", "scroll-x"); gc.appendChild(glist);
      var gmore = el("button", "btn small", "Older messages"); gmore.type = "button"; gmore.style.marginTop = "10px"; gmore.hidden = true; gc.appendChild(gmore);
      var gUser = "", gLast = 0, gTable = null;
      var gLoad = function (reset) {
        if (reset) { glist.textContent = ""; gTable = null; gLast = 0; }
        api.gameChat(gUser, gLast).then(function (ms) {
          if (!gTable) {
            if (!ms.length) { glist.appendChild(el("p", "hint", gUser ? "No messages from " + gUser + "." : "No messages yet.")); gmore.hidden = true; return; }
            gTable = el("table", "table"); var th = el("thead"); var hr = el("tr"); ["When", "Server", "Player", "Message", "Moderation"].forEach(function (h) { hr.appendChild(el("th", "", h)); }); th.appendChild(hr); gTable.appendChild(th); gTable.appendChild(el("tbody")); glist.appendChild(gTable);
          }
          var tb = gTable.querySelector("tbody");
          ms.forEach(function (m) {
            var tr = el("tr"); var when = el("td", "", N.ago(m.at)); when.title = new Date(m.at).toLocaleString(); tr.appendChild(when);
            tr.appendChild(el("td", "", m.server === "main" ? "Main" : m.server));
            var cu = el("td"); var a = el("a", "", m.user); a.href = "player.html?name=" + encodeURIComponent(m.user); cu.appendChild(a);
            if (m.banned) { cu.appendChild(document.createTextNode(" ")); cu.appendChild(el("span", "badge admin", "banned")); }
            var only = el("button", "more", "only"); only.type = "button"; only.title = "Show only " + m.user; only.addEventListener("click", function () { fin.value = m.user; gUser = m.user; gLoad(true); }); cu.appendChild(only); tr.appendChild(cu);
            var ct = el("td", "", m.text); ct.style.whiteSpace = "pre-wrap"; ct.style.wordBreak = "break-word"; tr.appendChild(ct);
            var cm = el("td"); var mods = el("div", "mod-row"); modButtons(mods, { username: m.user, role: m.role, banned: m.banned }, me, function () { gLoad(true); }, "small"); cm.appendChild(mods); tr.appendChild(cm);
            tb.appendChild(tr); gLast = m.id;
          });
          gmore.hidden = ms.length < 200;
        }, function (e) { glist.textContent = e.message; });
      };
      fgo.addEventListener("click", function () { gUser = fin.value.trim(); gLoad(true); });
      fin.addEventListener("keydown", function (e) { if (e.key === "Enter") { gUser = fin.value.trim(); gLoad(true); } });
      fall.addEventListener("click", function () { fin.value = ""; gUser = ""; gLoad(true); });
      gmore.addEventListener("click", function () { gLoad(false); });
      gLoad(true);
  }
  // suspicious words caught in the game chat, site chat and DMs: staff check each one (real flag / not a flag)
  function flagsBox(w, me) {
    if (!api.flags) { return; }
    var fb = el("div", "admin-notes"); fb.style.marginTop = "24px"; w.appendChild(fb);
    var title = el("h3", "", "Suspicious words"); fb.appendChild(title);
    fb.appendChild(el("p", "hint", "Messages from the game chat, the site chat and DMs that contain a word from the list. Read each one and decide."));
    var seg = el("div", "seg"); seg.setAttribute("role", "tablist"); seg.style.maxWidth = "420px"; seg.style.margin = "10px 0"; fb.appendChild(seg);
    var status = "open", tabs = {};
    [["open", "To check"], ["real", "Real flags"], ["ok", "Not a flag"]].forEach(function (x) {
      var b = el("button", "", x[1]); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(x[0] === status)); tabs[x[0]] = b;
      b.addEventListener("click", function () { status = x[0]; Object.keys(tabs).forEach(function (k) { tabs[k].setAttribute("aria-selected", String(k === status)); }); load(true); }); seg.appendChild(b);
    });
    var list = el("div", "scroll-x"); fb.appendChild(list);
    var more = el("button", "btn small", "Older"); more.type = "button"; more.style.marginTop = "10px"; more.hidden = true; fb.appendChild(more);
    var last = 0, table = null;
    function where(f) { return f.source === "game" ? "Game · " + (f.place === "main" ? "Main" : f.place === "staff" ? "Test" : f.place) : f.source === "chat" ? "Site chat · " + f.place : "DM to " + f.place; }
    function set(f, s) { api.setFlag(f.id, s).then(function () { N.toast(s === "real" ? "Marked as a real flag" : s === "ok" ? "Marked as not a flag" : "Back to check"); load(true); }, function (e) { N.toast(e.message); }); }
    function load(reset) {
      if (reset) { list.textContent = ""; table = null; last = 0; }
      api.flags(status, last).then(function (r) {
        tabs.open.textContent = "To check" + (r.open ? " (" + r.open + ")" : "");
        if (!table) {
          if (!r.items.length) { list.appendChild(el("p", "hint", status === "open" ? "Nothing to check." : "None yet.")); more.hidden = true; return; }
          table = el("table", "table"); var th = el("thead"); var hr = el("tr"); ["When", "Where", "Player", "Message", "Found", status === "open" ? "Decide" : "Checked by", "Moderation"].forEach(function (h) { hr.appendChild(el("th", "", h)); }); th.appendChild(hr); table.appendChild(th); table.appendChild(el("tbody")); list.appendChild(table);
        }
        var tb = table.querySelector("tbody");
        r.items.forEach(function (f) {
          var tr = el("tr"); var when = el("td", "", N.ago(f.at)); when.title = new Date(f.at).toLocaleString(); tr.appendChild(when);
          tr.appendChild(el("td", "", where(f)));
          var cu = el("td"); var a = el("a", "", f.user); a.href = "player.html?name=" + encodeURIComponent(f.user); cu.appendChild(a);
          if (f.banned) { cu.appendChild(document.createTextNode(" ")); cu.appendChild(el("span", "badge admin", "banned")); } tr.appendChild(cu);
          var ct = el("td", "", f.text); ct.style.whiteSpace = "pre-wrap"; ct.style.wordBreak = "break-word"; tr.appendChild(ct);
          var cw = el("td"); cw.appendChild(el("strong", "", f.words)); tr.appendChild(cw);
          var cd = el("td"); var dr = el("div", "mod-row");
          if (status === "open") { dr.appendChild(button("Real flag", "small primary", function () { set(f, "real"); })); dr.appendChild(button("Not a flag", "small", function () { set(f, "ok"); })); }
          else { dr.appendChild(el("span", "hint", (f.by || "") + (f.checkedAt ? " · " + N.ago(f.checkedAt) : ""))); dr.appendChild(button("Undo", "small", function () { set(f, "open"); })); }
          cd.appendChild(dr); tr.appendChild(cd);
          var cm = el("td"); var mods = el("div", "mod-row"); modButtons(mods, { username: f.user, role: f.role, banned: f.banned }, me, function () { load(true); }, "small"); cm.appendChild(mods); tr.appendChild(cm);
          tb.appendChild(tr); last = f.id;
        });
        more.hidden = r.items.length < 100;
      }, function (e) { list.textContent = e.message; });
    }
    more.addEventListener("click", function () { load(false); });
    load(true);
    if (api.flagWords && (me.role === "admin" || me.role === "owner")) { // the list itself: admins and the owner
      var det = el("details"); det.style.marginTop = "14px"; det.appendChild(el("summary", "label", "Word list")); fb.appendChild(det);
      det.appendChild(el("p", "hint", "One per line. word = that whole word. word* = words starting with it. *word* = anywhere inside a word. Accents, capitals, l33t letters (0 1 3 4 5 @ $), repeated letters and spaced letters are ignored. Players saying they are under 18 (\"im 14\", \"13 yo\", \"j'ai 15 ans\") are always caught."));
      var ta = el("textarea", "textarea"); ta.rows = 10; ta.maxLength = 20000; ta.setAttribute("aria-label", "Suspicious word list"); det.appendChild(ta);
      var row = el("div", "actions-row"); var sv = el("button", "btn primary", "Save list"); sv.type = "button"; var info = el("span", "hint", ""); row.appendChild(sv); row.appendChild(info); det.appendChild(row);
      var shown = function (r) { info.textContent = r.at ? "Saved " + N.ago(r.at) + " by " + r.by : "Default list"; };
      api.flagWords().then(function (r) { ta.value = r.words; shown(r); }, function (e) { info.textContent = e.message; });
      sv.addEventListener("click", function () { sv.disabled = true; api.saveFlagWords(ta.value).then(function (r) { sv.disabled = false; shown(r); N.toast("List saved. New messages are checked with it."); }, function (e) { sv.disabled = false; N.toast(e.message); }); });
    }
  }
  function modButtons(row, u, me, done, cls) {
    if (!api.warn || u.deleted || u.username === me.username || rank(me.role) <= rank(u.role)) { return; }
    row.appendChild(button("Warn", cls, function () { warnDialog(u.username, "", done); }));
    if (rank(me.role) >= 1) { // mods, admins and the owner can ban (never someone of their rank or above)
      row.appendChild(button(u.banned ? "Unban" : "Ban", cls, function () {
        if (confirm(u.banned ? "Unban " + u.username + " and their connection?" : "Ban " + u.username + " and their connection (IP)? Other people on the same connection will be blocked too.")) { api.setBan(u.username, !u.banned).then(function () { N.toast(u.banned ? "Unbanned" : "Banned"); done(); }, function (x) { N.toast(x.message); }); }
      }));
    }
    if (api.deleteUser && me.role === "owner") {
      row.appendChild(button("Delete account", cls, function () {
        if (!confirm("Delete the account " + u.username + " for good?\n\nTheir profile, friends, coins, messages and warnings will be erased. This cannot be undone.")) { return; }
        api.deleteUser(u.username).then(function () { N.toast(u.username + " deleted"); if (/player\.html/.test(location.pathname)) { N.go("players.html"); } else { done(); } }, function (x) { N.toast(x.message); });
      }));
    }
  }

  P.reports = function (me) {
    var w = section(); head(w, "Staff", "Reports", "What members reported. Open one to read the messages and act on it.");
    if (!me) { signedOutNotice(w); return; }
    if (!api.reports || ["mod", "admin", "owner"].indexOf(me.role) < 0) { var n = el("div", "notice"); n.appendChild(el("p", "", "This page is for staff.")); w.appendChild(n); return; }
    var view = el("div"); w.appendChild(view);
    var gcw = el("div"); w.appendChild(gcw); if (me.role === "mod") { flagsBox(gcw, me); gameChatBox(gcw, me); } // mods: the game chat is here (admins have it on the Admin page)
    var status = "open";
    function profile(name) { var a = el("a", "", name); a.href = "player.html?name=" + encodeURIComponent(name); return a; }
    function fail(e) { N.toast(e.message); }

    function showList() {
      view.textContent = "";
      var seg = el("div", "seg report-tabs"); [["open", "Open"], ["closed", "Closed"]].forEach(function (x) { var b = el("button", "", x[1]); b.type = "button"; b.setAttribute("aria-selected", String(status === x[0])); b.addEventListener("click", function () { status = x[0]; showList(); }); seg.appendChild(b); }); view.appendChild(seg);
      var list = el("div", "report-list"); view.appendChild(list); list.appendChild(el("p", "muted", "Loading..."));
      var asked = status;
      api.reports(asked).then(function (r) {
        if (asked !== status) { return; }
        list.textContent = "";
        if (!r.reports.length) { list.appendChild(el("p", "muted", status === "open" ? "No open reports." : "No closed reports yet.")); return; }
        r.reports.forEach(function (x) {
          var b = el("button", "report-row"); b.type = "button";
          b.appendChild(el("strong", "", x.target + " · " + reasonText(x.reason)));
          b.appendChild(el("small", "", "Reported by " + x.reporter + " · " + N.ago(x.created) + (x.status !== "open" ? " · " + x.status + (x.handler ? " by " + x.handler : "") : "")));
          if (x.message) { b.appendChild(el("span", "quote", x.message.text)); } else if (x.details) { b.appendChild(el("span", "quote", x.details)); }
          b.addEventListener("click", function () { showOne(x.id); }); list.appendChild(b);
        });
      }, function (e) { list.textContent = e.message; });
    }

    function messageList(items, marked, reload, readOnly) {
      var box = el("div", "report-msgs");
      if (!items.length) { box.appendChild(el("p", "muted", "No messages.")); return box; }
      items.forEach(function (m) {
        var row = el("div", "report-msg" + (m.id === marked ? " marked" : "")); var top = el("div", "who"); top.appendChild(profile(m.user));
        top.appendChild(el("time", "", (m.room === "dm" ? "DM" : m.room === "game" ? "Game · " + (m.server === "main" ? "main server" : m.server) : (ROOM_NAMES[m.room] || m.room)) + " · " + when(m.at)));
        if (!readOnly) top.appendChild(button("Delete", "small", function () { if (confirm("Delete this message by " + m.user + "?")) { api.deleteMessage(m.id).then(reload, fail); } }));
        row.appendChild(top); row.appendChild(el("p", "body", m.text)); box.appendChild(row);
      });
      return box;
    }

    function showOne(id) {
      api.reportDetail(id).then(function (d) {
        var r = d.report, t = d.target; view.textContent = "";
        view.appendChild(button("‹ All reports", "small report-back", showList));
        var card = el("div", "panel"); view.appendChild(card);
        var h = el("h3", "", t.username + " "); h.appendChild(N.badges(t)); if (t.banned) { h.appendChild(el("span", "badge admin", "banned")); } card.appendChild(h);
        var kv = el("dl", "kv");
        function line(k, v) { kv.appendChild(el("dt", "", k)); var dd = el("dd"); dd.appendChild(typeof v === "string" ? document.createTextNode(v) : v); kv.appendChild(dd); }
        line("Reason", reasonText(r.reason)); line("Details", r.details || "None given"); line("Reported by", profile(r.reporter)); line("Sent", when(r.created));
        line("Reports about this player", String(t.reports)); line("Warnings", String(t.warnings)); line("Status", r.status + (r.handler ? " by " + r.handler + ", " + when(r.handledAt) : ""));
        card.appendChild(kv);
        if (r.message) { card.appendChild(el("p", "label", "Reported message")); card.appendChild(el("p", "quote", r.message.text)); }
        var l = el("label", "label", "Staff note"); l.htmlFor = "report-note"; card.appendChild(l);
        var note = el("textarea", "textarea"); note.id = "report-note"; note.maxLength = 500; note.value = r.note || ""; card.appendChild(note);
        var row = el("div", "actions-row"); card.appendChild(row);
        function set(s) { api.closeReport(id, s, note.value).then(function () { N.toast("Saved"); showOne(id); }, fail); }
        if (r.status === "open") { row.appendChild(button("Mark resolved", "primary", function () { set("resolved"); })); row.appendChild(button("Dismiss", "", function () { set("dismissed"); })); }
        else { row.appendChild(button("Reopen", "", function () { set("open"); })); }
        modButtons(row, t, me, function () { showOne(id); }, "");
        if (r.reporter !== me.username) { row.appendChild(button("Warn reporter (false report)", "", function () { warnDialog(r.reporter, "You sent a false report about " + t.username + "."); })); }
        function reload() { showOne(id); }
        if (r.message) {
          view.appendChild(el("h3", "report-h", "Conversation around the reported message"));
          if (!d.context.some(function (m) { return m.id === r.message.id; })) { view.appendChild(el("p", "muted", "The reported message has been deleted. Its text is kept above.")); }
          view.appendChild(messageList(d.context, r.message.id, reload));
        }
        if (d.dms) { // private messages between the two players
          view.appendChild(el("h3", "report-h", "Private messages between " + r.reporter + " and " + t.username));
          view.appendChild(messageList(d.dms, null, reload, true));
        }
        view.appendChild(el("h3", "report-h", "Latest messages by " + t.username + " on the site"));
        view.appendChild(messageList(d.recent, r.message && r.message.id, reload));
        if (d.game) { view.appendChild(el("h3", "report-h", "Latest messages by " + t.username + " in the game")); view.appendChild(messageList(d.game, null, reload, true)); }
        window.scrollTo(0, 0);
      }, fail);
    }
    showList();
  };

  /* ADMIN */
  P.admin = function (me) {
    var w = section(); head(w, "Admin", "Players and roles");
    if (!me) { signedOutNotice(w); return; }
    if (me.role !== "admin" && me.role !== "owner") {
      var n = el("div", "notice"); n.appendChild(el("p", "", "This page is for admins."));
      if (api.demo) { var b = el("button", "btn", "Demo: make me admin"); b.type = "button"; b.addEventListener("click", function () { api.makeMeAdmin().then(function () { location.reload(); }); }); n.appendChild(b); }
      w.appendChild(n); return;
    }
    if (api.adminNotes) {
      var nb = el("div", "admin-notes"); nb.appendChild(el("p", "label", "Notes (only admins and the owner see this)"));
      var nt = el("textarea", "textarea"); nt.placeholder = "Ideas, things to fix..."; nt.setAttribute("aria-label", "Admin notes"); nt.maxLength = 50000; nb.appendChild(nt);
      var nrow = el("div", "actions-row"); var ns = el("button", "btn primary", "Save notes"); ns.type = "button"; var ninfo = el("span", "hint", ""); nrow.appendChild(ns); nrow.appendChild(ninfo); nb.appendChild(nrow); w.appendChild(nb);
      var shown = function (r) { ninfo.textContent = r.at ? "Saved " + N.ago(r.at) + " by " + r.by : ""; };
      api.adminNotes().then(function (r) { nt.value = r.text; shown(r); }, function (x) { ninfo.textContent = x.message; });
      ns.addEventListener("click", function () { ns.disabled = true; api.saveAdminNotes(nt.value).then(function (r) { ns.disabled = false; shown(r); N.toast("Notes saved"); }, function (x) { ns.disabled = false; N.toast(x.message); }); });
    }
    flagsBox(w, me);
    /* players: search, show only one kind, sort */
    var S = { text: "", show: "all", sort: "old" };
    try { S = Object.assign(S, JSON.parse(sessionStorage.getItem("nobsek-admin-players") || "{}")); } catch (e) { /* ignore */ }
    var tools = el("div", "admin-tools");
    var find = el("input", "input"); find.type = "search"; find.placeholder = "Search a player"; find.setAttribute("aria-label", "Search a player"); find.value = S.text;
    var showSel = el("select", "select"); showSel.setAttribute("aria-label", "Show");
    var GRADES = [["patreon", "PATREON"], ["patreon+", "PATREON+"], ["supporter", "SUPPORTER"], ["supporter+", "SUPPORTER+"], ["vip+", "VIP+"]];
    [["Everyone", [["all", "Everyone"]]],
     ["Roles", api.ROLES.slice().reverse().map(function (r) { return ["role:" + r, r.charAt(0).toUpperCase() + r.slice(1) + (r === "player" ? "s (no role)" : r === "vip" ? " (role)" : "s")]; })],
     ["Status", [["vipnow", "VIP now (role, pass or Patreon)"], ["supporter", "Patreon supporters"], ["banned", "Banned"], ["warned", "With warnings"], ["matched", "With matches"], ["tops", "LEGEND, RICH and MATCH"]]],
     ["Grades", GRADES.map(function (g) { return ["grade:" + g[0], g[1]]; }).concat([["grade:", "No grade"]])]
    ].forEach(function (grp) { var og = el("optgroup"); og.label = grp[0]; grp[1].forEach(function (o) { var x = el("option", "", o[1]); x.value = o[0]; og.appendChild(x); }); showSel.appendChild(og); });
    var sortSel = el("select", "select"); sortSel.setAttribute("aria-label", "Sort");
    [["old", "Oldest accounts first"], ["new", "Newest accounts first"], ["name", "Name A to Z"], ["name-z", "Name Z to A"], ["coins-desc", "Most coins"], ["coins-asc", "Fewest coins"], ["warnings-desc", "Most warnings"], ["warnings-asc", "Fewest warnings"], ["matches-desc", "Most matches"], ["matches-asc", "Fewest matches"], ["played-desc", "Most time played"], ["played-asc", "Least time played"], ["seen", "Last seen"]].forEach(function (o) { var x = el("option", "", o[1]); x.value = o[0]; sortSel.appendChild(x); });
    showSel.value = S.show; if (showSel.value !== S.show) { S.show = "all"; showSel.value = "all"; }
    sortSel.value = S.sort; if (sortSel.value !== S.sort) { S.sort = "old"; sortSel.value = "old"; }
    var countEl = el("span", "hint", "");
    tools.appendChild(find); tools.appendChild(showSel); tools.appendChild(sortSel); tools.appendChild(countEl); w.appendChild(tools);
    var box = el("div", "scroll-x"); w.appendChild(box);
    var all = null;
    function keepTools() { try { sessionStorage.setItem("nobsek-admin-players", JSON.stringify(S)); } catch (e) { /* ignore */ } }
    find.addEventListener("input", function () { S.text = find.value; keepTools(); render(); });
    showSel.addEventListener("change", function () { S.show = showSel.value; keepTools(); render(); });
    sortSel.addEventListener("change", function () { S.sort = sortSel.value; keepTools(); render(); });
    function wanted(u) {
      var x = S.show;
      if (S.text && u.username.toLowerCase().indexOf(S.text.trim().toLowerCase()) < 0) { return false; }
      if (x === "all") { return true; }
      if (x.indexOf("role:") === 0) { return u.role === x.slice(5); }
      if (x.indexOf("grade:") === 0) { return (u.grade || "") === x.slice(6); }
      if (x === "vipnow") { return !!u.vip; }
      if (x === "supporter") { return !!u.supporter; }
      if (x === "banned") { return !!u.banned; }
      if (x === "warned") { return (u.warnings || 0) > 0; }
      if (x === "matched") { return (u.matches || 0) > 0; }
      if (x === "tops") { return (u.tops || []).length > 0; }
      return true;
    }
    function sorted(list) {
      var k = S.sort, num = function (f, dir) { return function (a, b) { return dir * ((a[f] || 0) - (b[f] || 0)) || a.joined - b.joined; }; };
      var f = { old: function (a, b) { return a.joined - b.joined; }, "new": function (a, b) { return b.joined - a.joined; },
        name: function (a, b) { return a.username.localeCompare(b.username); }, "name-z": function (a, b) { return b.username.localeCompare(a.username); },
        "coins-desc": num("coins", -1), "coins-asc": num("coins", 1), "warnings-desc": num("warnings", -1), "warnings-asc": num("warnings", 1),
        "matches-desc": num("matches", -1), "matches-asc": num("matches", 1), "played-desc": num("played", -1), "played-asc": num("played", 1), seen: function (a, b) { return (b.last || 0) - (a.last || 0); } }[k];
      return f ? list.slice().sort(f) : list;
    }
    function draw() { api.adminUsers().then(function (us) { all = us; render(); }, function (e) { box.textContent = e.message; }); }
    function render() {
      if (!all) { return; }
      var us = sorted(all.filter(wanted));
      countEl.textContent = us.length === all.length ? all.length + " players" : us.length + " of " + all.length + " players";
      (function () {
        box.textContent = ""; var t = el("table", "table"); var th = el("thead"); var hr = el("tr");
        ["Player", "Role"].concat(me.role === "owner" && api.setGrade ? ["Grade"] : []).concat(["Coins", "Give coins", "", "Warnings", "Matches", "Played", "Moderation"]).forEach(function (h) {
          var c = el("th", "", h), key = { Coins: "coins", Warnings: "warnings", Matches: "matches", Played: "played", Player: "name" }[h];
          if (key) { // click a column title to sort by it (again = the other way)
            c.className = "sortable" + (S.sort.indexOf(key) === 0 ? " on" : ""); c.title = "Sort by " + h.toLowerCase(); c.tabIndex = 0;
            var go = function () { var d = key === "name" ? ["name", "name-z"] : [key + "-desc", key + "-asc"]; S.sort = S.sort === d[0] ? d[1] : d[0]; sortSel.value = S.sort; render(); };
            c.addEventListener("click", go); c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
            if (S.sort.indexOf(key) === 0) { c.appendChild(document.createTextNode(/-asc$|-z$/.test(S.sort) ? " ▲" : " ▼")); }
          }
          hr.appendChild(c);
        }); th.appendChild(hr); t.appendChild(th);
        var tb = el("tbody"); us.forEach(function (u) {
          var tr = el("tr"); var c1 = el("td"); var a = el("a", "", u.username); a.href = "player.html?name=" + encodeURIComponent(u.username); c1.appendChild(a); if (u.seed) { c1.appendChild(document.createTextNode(" ")); c1.appendChild(el("span", "badge example", "example")); } (u.tops || []).forEach(function (k) { c1.appendChild(document.createTextNode(" ")); c1.appendChild(el("span", "badge top-" + k, k)); }); tr.appendChild(c1);
          var c2 = el("td"); var sel = el("select", "select"); sel.setAttribute("aria-label", "Role of " + u.username); api.ROLES.forEach(function (r) { var o = el("option", "", r); o.value = r; if (r === u.role) { o.selected = true; } sel.appendChild(o); });
          sel.addEventListener("change", function () { api.setRole(u.username, sel.value).then(function () { N.toast("Role saved"); draw(); }, function (x) { N.toast(x.message); draw(); }); }); c2.appendChild(sel); tr.appendChild(c2);
          if (me.role === "owner" && api.setGrade) { var cg = el("td"); var gs = el("select", "select"); gs.setAttribute("aria-label", "Grade of " + u.username); [["", "none"], ["patreon", "PATREON"], ["patreon+", "PATREON+"], ["supporter", "SUPPORTER"], ["supporter+", "SUPPORTER+"], ["vip+", "VIP+"]].forEach(function (g) { var o = el("option", "", g[1]); o.value = g[0]; if (g[0] === (u.grade || "")) { o.selected = true; } gs.appendChild(o); });
            gs.addEventListener("change", function () { api.setGrade(u.username, gs.value).then(function () { N.toast("Grade saved"); }, function (x) { N.toast(x.message); draw(); }); }); cg.appendChild(gs); tr.appendChild(cg); }
          tr.appendChild(el("td", "", String(u.coins)));
          var c4 = el("td"); var amt = el("input", "input"); amt.type = "number"; amt.placeholder = "+/-"; amt.style.width = "90px"; amt.style.minHeight = "34px"; amt.setAttribute("aria-label", "Coins for " + u.username); c4.appendChild(amt); tr.appendChild(c4);
          var c5 = el("td"); var gb = el("button", "btn small", "Apply"); gb.type = "button"; gb.addEventListener("click", function () { api.grantCoins(u.username, amt.value).then(function () { N.toast("Coins updated"); draw(); }, function (x) { N.toast(x.message); }); }); c5.appendChild(gb); tr.appendChild(c5);
          if (u.banned) { c1.appendChild(document.createTextNode(" ")); c1.appendChild(el("span", "badge admin", "banned")); }
          tr.appendChild(el("td", "", String(u.warnings || 0)));
          tr.appendChild(el("td", "", String(u.matches || 0)));
          tr.appendChild(el("td", "", N.played(u.played)));
          var c7 = el("td"); var mods = el("div", "mod-row"); modButtons(mods, u, me, draw, "small"); c7.appendChild(mods); tr.appendChild(c7);
          tb.appendChild(tr);
        });
        t.appendChild(tb); box.appendChild(t);
        if (!us.length) { box.appendChild(el("p", "muted", "Nobody matches this search.")); }
      })();
    }
    draw();
    gameChatBox(w, me);
    if (api.demo) { var r = el("button", "btn small", "Reset the demo data"); r.type = "button"; r.style.marginTop = "18px"; r.addEventListener("click", function () { if (confirm("Delete all demo accounts and messages in this browser?")) { api.resetDemo().then(function () { N.go("index.html"); }); } }); w.appendChild(r); }
  };

  /* TEXT PAGES */
  var FAQ = [
    ["Is it free?", "Yes. VIP is optional and only adds cosmetic perks."],
    ["Who can play?", "Adults only (18+). The game and this site are not for minors."],
    ["How do I get VIP?", "Support Nobsek on Patreon, or buy a VIP pass with coins in the VIP shop."],
    ["How do I earn coins?", "Claim your daily coins on the VIP page."],
    ["How do I report someone?", "Press Report next to their message, or on their profile. Staff review every report. A false report gets you a warning."]
  ];
  P.faq = function () {
    var w = section(); head(w, "FAQ", "Quick answers"); var f = el("div", "faq"); w.appendChild(f);
    FAQ.forEach(function (q) { var d = el("details"); d.appendChild(el("summary", "", q[0])); d.appendChild(el("p", "", Array.isArray(q[1]) ? q[1][0] : q[1])); f.appendChild(d); });
  };
  /* PLAY: the list of game servers */
  P.play = function (me) {
    var w = section(); head(w, "Play", "Choose a server", "Pick a server to enter the game. To leave, open Settings in the game and press Leave.");
    var ws = (window.NOBSEK && window.NOBSEK.ws) || "";
    var avatarApi = (window.NOBSEK && window.NOBSEK.avatarApi) || "";
    var TAG = { hangout: "Hangout", chill: "Chill", roleplay: "Roleplay", party: "Party", english: "English", french: "Français", spanish: "Español" };
    function gameLink(server) {
      var q = [], url = ws;
      if (url && server && server !== "main") { url += (url.indexOf("?") >= 0 ? "&" : "?") + "server=" + server; }
      if (url) { q.push("ws=" + encodeURIComponent(url)); }
      if (avatarApi) { q.push("api=" + encodeURIComponent(avatarApi)); }
      return "game/index.html" + (q.length ? "?" + q.join("&") : "");
    }
    function faces(list, count) {
      var f = el("div", "srv-faces"); list.slice(0, 7).forEach(function (u) { var a = N.avatar(u); a.title = u.username; f.appendChild(a); });
      if (count > 7) { f.appendChild(el("span", "srv-more", "+" + (count - 7))); }
      return f;
    }
    function bar(count, max) {
      var b = el("div", "srv-count"); var n = el("p", ""); n.appendChild(el("b", "", String(count))); if (max) { n.appendChild(document.createTextNode(" / " + max)); } b.appendChild(n);
      if (max) { var t = el("div", "srv-bar"); var i = el("i"); i.style.width = Math.min(100, Math.round(count / max * 100)) + "%"; if (count >= max) { t.classList.add("full"); } t.appendChild(i); b.appendChild(t); }
      return b;
    }
    if (!api.servers) { var c0 = el("div", "notice"); c0.appendChild(el("h3", "", "Main server")); var j0 = el("a", "btn primary", "Join"); j0.href = gameLink("main"); c0.appendChild(j0); w.appendChild(c0); return; }

    // staff: test server, with the next update before everyone else (folder game-test/)
    if (me && ["mod", "admin", "owner"].indexOf(me.role) >= 0) {
      var tst = el("div", "panel srv-create"); tst.style.padding = "14px 18px"; tst.style.marginBottom = "14px";
      tst.appendChild(el("h3", "", "Staff test server"));
      tst.appendChild(el("p", "hint", "The next update, before players get it. Only the owner, admins and moderators can join."));
      var tj = el("a", "btn primary", "Join the test server"); tj.href = "game-test/" + gameLink("staff").slice("game/".length); tst.appendChild(tj);
      w.appendChild(tst);
    }
    var stats = el("div", "srv-stats"); w.appendChild(stats);
    var quick = el("div", "srv-quick"); w.appendChild(quick);
    var host = el("div"); w.appendChild(host);
    var manage = el("div"); w.appendChild(manage);
    var tags = el("div", "chips srv-tags"); w.appendChild(tags);
    var list = el("div", "srv-list"); w.appendChild(list);
    var filter = "";

    function hostBox(d) {
      host.textContent = "";
      if (!me) { return; }
      if (!d.canHost) { var v = el("p", "hint srv-vip-hint"); v.appendChild(document.createTextNode("VIPs can host their own server. ")); var a = el("a", "", "Become VIP"); a.href = "vip.html"; v.appendChild(a); host.appendChild(v); return; }
      if (d.mine) { var m = el("p", "hint srv-vip-hint", "Your server is open. It closes when you leave it."); host.appendChild(m); return; }
      var box = el("details", "panel srv-create"); var sm = el("summary", "", "Host my own server"); box.appendChild(sm);
      var f = el("form"); box.appendChild(f);
      f.appendChild(el("label", "label", "Name")); var nm = el("input", "input"); nm.maxLength = 40; nm.placeholder = me.username + "'s server"; f.appendChild(nm);
      var row = el("div", "srv-create-row"); f.appendChild(row);
      function sel(label, opts) { var d0 = el("div"); d0.appendChild(el("label", "label", label)); var s = el("select", "select"); opts.forEach(function (o) { var op = el("option", "", o[1]); op.value = o[0]; s.appendChild(op); }); d0.appendChild(s); row.appendChild(d0); return s; }
      var tg = sel("Tag", [["", "No tag"]].concat(d.tags.map(function (t) { return [t, TAG[t] || t]; })));
      var mx = sel("Max players", d.maxes.map(function (m) { return [String(m), m + " players"]; })); mx.value = "20";
      var pv = el("label", "check"); var cb = el("input"); cb.type = "checkbox"; pv.appendChild(cb); pv.appendChild(document.createTextNode(" Friends only (only your friends see it and can join)")); f.appendChild(pv);
      var so = null;
      if (d.canSolo) { var sl = el("label", "check"); so = el("input"); so.type = "checkbox"; sl.appendChild(so); sl.appendChild(document.createTextNode(" Solo (only you, nobody can see or join it)")); f.appendChild(sl); }
      f.appendChild(el("p", "hint", "Your server closes as soon as you leave it."));
      var go = el("button", "btn primary", "Create and join"); go.type = "submit"; f.appendChild(go);
      f.addEventListener("submit", function (e) {
        e.preventDefault(); go.disabled = true;
        api.createServer({ name: nm.value, tag: tg.value, max: Number(mx.value), private: cb.checked, solo: !!(so && so.checked) }).then(function (r) { location.href = gameLink(r.id); }, function (x) { go.disabled = false; N.toast(x.message); });
      });
      host.appendChild(box);
    }
    /* owner: permanent servers (always open, no host) and their max players, main included */
    function manageBox(d) {
      manage.textContent = "";
      if (!d.canManage) { return; }
      var box = el("details", "panel srv-create"); box.appendChild(el("summary", "", "Manage servers (owner)"));
      box.appendChild(el("p", "hint", "Permanent servers stay open all the time, nobody needs to host them. Changes apply to the next player who joins."));
      var all = [{ id: "main", name: "Main server", tag: "", max: d.main.max, count: d.main.count }].concat(d.perm);
      all.forEach(function (s) {
        var r = el("div", "srv-perm-row"); r.style.cssText = "display:grid;grid-template-columns:minmax(0,2fr) minmax(70px,1fr) auto;gap:10px;align-items:end;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07)";
        var c1 = el("div"); c1.appendChild(el("label", "label", "Name")); var nm = el("input", "input"); nm.maxLength = 40; nm.value = s.name; if (s.id === "main") { nm.disabled = true; } c1.appendChild(nm); r.appendChild(c1);
        var c2 = el("div"); c2.appendChild(el("label", "label", "Max players")); var mx = el("input", "input"); mx.type = "number"; mx.min = "1"; mx.max = "100"; mx.value = String(s.max); c2.appendChild(mx); r.appendChild(c2);
        var c3 = el("div"); c3.style.cssText = "display:flex;gap:6px;align-items:center;flex-wrap:wrap"; c3.appendChild(el("span", "muted", s.count + " playing"));
        var sv = el("button", "btn primary", "Save"); sv.type = "button"; c3.appendChild(sv);
        sv.addEventListener("click", function () {
          sv.disabled = true; var f = { max: Number(mx.value) }; if (s.id !== "main") { f.name = nm.value; }
          api.permEdit(s.id, f).then(function () { N.toast("Saved."); load(); }, function (x) { sv.disabled = false; N.toast(x.message); });
        });
        if (s.id !== "main") {
          var dl = el("button", "btn", "Delete"); dl.type = "button"; c3.appendChild(dl);
          dl.addEventListener("click", function () {
            if (!confirm("Delete the server \"" + s.name + "\"? Players inside stay until they leave, nobody new can join.")) { return; }
            dl.disabled = true; api.permDelete(s.id).then(function () { N.toast("Server deleted."); load(); }, function (x) { dl.disabled = false; N.toast(x.message); });
          });
        }
        r.appendChild(c3); box.appendChild(r);
      });
      var f = el("form"); var h3 = el("h3", "", "New permanent server"); h3.style.marginTop = "18px"; box.appendChild(h3); box.appendChild(f);
      var row0 = el("div", "srv-create-row"); f.appendChild(row0);
      var d1 = el("div"); d1.appendChild(el("label", "label", "Name")); var nn = el("input", "input"); nn.maxLength = 40; nn.placeholder = "Server name"; d1.appendChild(nn); row0.appendChild(d1);
      var d2 = el("div"); d2.appendChild(el("label", "label", "Tag")); var tg = el("select", "select"); [["", "No tag"]].concat(d.tags.map(function (t) { return [t, TAG[t] || t]; })).forEach(function (o) { var op = el("option", "", o[1]); op.value = o[0]; tg.appendChild(op); }); d2.appendChild(tg); row0.appendChild(d2);
      var d3 = el("div"); d3.appendChild(el("label", "label", "Max players")); var nx = el("input", "input"); nx.type = "number"; nx.min = "1"; nx.max = "100"; nx.value = "20"; d3.appendChild(nx); row0.appendChild(d3);
      var go = el("button", "btn primary", "Create"); go.type = "submit"; f.appendChild(go);
      f.addEventListener("submit", function (e) {
        e.preventDefault(); go.disabled = true;
        api.permCreate({ name: nn.value, tag: tg.value, max: Number(nx.value) }).then(function () { N.toast("Server created."); box.open = false; load(); }, function (x) { go.disabled = false; N.toast(x.message); });
      });
      manage.appendChild(box);
    }
    function row(s, isMain) {
      var perm = !isMain && s.perm, cap = isMain ? (s.max || 10) : s.max;
      var r = el("div", "srv-row" + (isMain || perm ? " main" : " vip"));
      var info = el("div", "srv-info"); var t = el("div", "srv-title");
      t.appendChild(el("strong", "", isMain ? "Main server" : s.name));
      if (perm) { t.appendChild(el("span", "badge", "official")); if (s.tag && TAG[s.tag]) { t.appendChild(el("span", "srv-tag", TAG[s.tag])); } }
      else if (!isMain) { t.appendChild(el("span", "badge vip", "VIP")); if (s.solo) { t.appendChild(el("span", "badge", "solo")); } else if (s.private) { t.appendChild(el("span", "badge", "friends only")); } if (s.tag && TAG[s.tag]) { t.appendChild(el("span", "srv-tag", TAG[s.tag])); } }
      info.appendChild(t);
      if (perm) { info.appendChild(el("p", "srv-host", "Always open, up to " + cap + " players")); }
      else if (!isMain) { var h = el("p", "srv-host"); h.appendChild(document.createTextNode("hosted by ")); var a = el("a", "", s.host); a.href = "player.html?name=" + encodeURIComponent(s.host); a.style.color = "hsl(" + (s.hostHue == null ? 260 : s.hostHue) + " 80% 75%)"; h.appendChild(a); info.appendChild(h); }
      else { info.appendChild(el("p", "srv-host", "Up to " + cap + " players")); }
      info.appendChild(faces(s.players, s.count)); r.appendChild(info);
      r.appendChild(bar(s.count, cap)); // main and permanent servers: max set by the owner
      var full = s.count >= cap;
      var j = el("a", "btn " + (full ? "" : "primary"), full ? "Full" : "Join"); if (full) { j.classList.add("off"); } else { j.href = gameLink(isMain ? "main" : s.id); }
      r.appendChild(j);
      return r;
    }
    function draw(d) {
      d.perm = (d.perm || []).map(function (p) { p.perm = true; return p; });
      var total = d.main.count + d.perm.reduce(function (n, s) { return n + s.count; }, 0) + d.servers.reduce(function (n, s) { return n + s.count; }, 0);
      stats.textContent = "";
      [["pink", total, "playing now"], ["green", 1 + d.perm.length + d.servers.length, "servers up"], ["gold", d.servers.filter(function (s) { return s.count < s.max; }).length, "VIP servers with room"]].forEach(function (x) { var c = el("div", "srv-stat " + x[0]); c.appendChild(el("b", "", String(x[1]))); c.appendChild(el("span", "", x[2])); stats.appendChild(c); });
      quick.textContent = "";
      var best = d.servers.filter(function (s) { return s.count < s.max && !s.private; }).sort(function (a, b) { return b.count - a.count; })[0];
      var target = best && best.count > d.main.count ? best : null;
      var qt = el("div"); qt.appendChild(el("h3", "", "Quick join")); qt.appendChild(el("p", "muted", target ? target.name + ": the busiest server right now" : "Main server: " + d.main.count + " playing")); quick.appendChild(qt);
      var qp = el("a", "btn primary big", "Play"); qp.href = gameLink(target ? target.id : "main"); quick.appendChild(qp);
      hostBox(d); manageBox(d);
      tags.textContent = "";
      var used = {}; d.perm.concat(d.servers).forEach(function (s) { if (s.tag) { used[s.tag] = (used[s.tag] || 0) + 1; } });
      [["", "All", d.servers.length + d.perm.length + 1]].concat(Object.keys(used).map(function (k) { return [k, TAG[k] || k, used[k]]; })).forEach(function (x) {
        var b = el("button", "chip"); b.type = "button"; b.textContent = x[1] + " " + x[2]; b.setAttribute("aria-pressed", String(filter === x[0]));
        b.addEventListener("click", function () { filter = x[0]; draw(d); }); tags.appendChild(b);
      });
      list.textContent = "";
      if (!filter) { list.appendChild(row(d.main, true)); }
      d.perm.filter(function (s) { return !filter || s.tag === filter; }).forEach(function (s) { list.appendChild(row(s)); });
      d.servers.filter(function (s) { return !filter || s.tag === filter; }).forEach(function (s) { list.appendChild(row(s)); });
      if (!d.servers.length) { list.appendChild(el("p", "muted srv-empty", "No VIP server open right now.")); }
    }
    function load() { api.servers().then(draw, function (e) { list.textContent = ""; list.appendChild(el("p", "muted", e.message)); }); }
    load(); setInterval(function () { if (!document.hidden && !$("details[open]", host) && !$("details[open]", manage)) { load(); } }, 15000);
  };

  P.rules = function () {
    var w = section(); head(w, "Rules", "House rules", "Short and simple. Staff can remove anyone who breaks them.");
    html(w.appendChild(el("div", "prose")), "<ol><li><strong>Adults only.</strong> You must be 18 or older. Anyone who seems younger is removed.</li><li><strong>Consent.</strong> Only use characters, looks and avatars with their owner's agreement.</li><li><strong>Be kind.</strong> No harassment, hate or threats.</li><li><strong>No real people.</strong> Do not copy a real person's identity or photos.</li><li><strong>Keep your account private.</strong> Do not share your password.</li><li><strong>No false reports.</strong> Sending a false report gets you a warning.</li><li><strong>No cheating the shop.</strong> Do not abuse bugs to gain coins or VIP.</li></ol>");
  };
  P.terms = function () {
    var w = section(); head(w, "Terms", "Terms of use", "Last updated 2026-11-22.");
    html(w.appendChild(el("div", "prose")), "<h3>Using the site</h3><p>By creating an account you confirm you are at least 18 years old and accept these terms and the rules. You are responsible for what you do with your account.</p><h3>Your data</h3><p>We keep your username, email, activity on the site and a scrambled form of your connection (IP) address so it can work and to enforce bans. We do not sell it. You can ask for your account to be deleted at any time.</p><h3>Perks and coins</h3><p>Coins and VIP have no cash value and cannot be exchanged. Perks can change or end if the rules are broken.</p><h3>Changes</h3><p>These terms can change. Continuing to use the site means you accept the new version.</p><p class=\"muted\">Draft text: have it reviewed before the site goes public.</p>");
  };

  document.addEventListener("nobsek-ready", function (e) {
    $ = N.$; $$ = N.$$; el = N.el;
    if (P[page]) { P[page](e.detail); }
  });
  document.addEventListener("nobsek-signedout", function () { /* each page already shows its own sign-in notice */ });
})();
