/* The real server adapter. When config.js has `api: "https://..."`, it replaces the demo data layer
   with calls to the Worker. Same method names as demo-api.js, so no page changes. */
(function () {
  "use strict";
  var cfg = window.NOBSEK || {};
  if (!cfg.api) { return; }
  var base = String(cfg.api).replace(/\/+$/, ""), TOKEN = "nobsek-token";
  function token() { try { return localStorage.getItem(TOKEN); } catch (e) { return null; } }
  function setToken(t) { try { if (t) { localStorage.setItem(TOKEN, t); } else { localStorage.removeItem(TOKEN); } } catch (e) { /* ignore */ } }
  function call(method, path, body) {
    var headers = {}, t = token();
    if (t) { headers.Authorization = "Bearer " + t; }
    if (body !== undefined) { headers["Content-Type"] = "application/json"; }
    return fetch(base + path, { method: method, headers: headers, body: body === undefined ? undefined : JSON.stringify(body) }).then(function (r) {
      return r.json().catch(function () { return { ok: false, error: "Server error." }; }).then(function (j) {
        if (!j.ok) { if (r.status === 401 && t) { setToken(null); } throw new Error(j.error || "Something went wrong."); }
        return j.data;
      });
    }, function () { throw new Error("Cannot reach the server. Try again in a moment."); });
  }
  var enc = encodeURIComponent;
  var demo = window.NobsekAPI || {};
  window.NobsekAPI = {
    demo: false, ROLES: demo.ROLES || ["player", "vip", "mod", "admin", "owner"], SHOP: demo.SHOP || [], COSMETICS: demo.COSMETICS || [], ROOMS: demo.ROOMS || [],
    me: function () { return token() ? call("GET", "/api/me") : Promise.resolve(null); },
    visit: function (vid) { return call("POST", "/api/visit", { vid: vid }); },
    register: function (f) { var v = null; try { v = localStorage.getItem("nobsek-vid"); } catch (e) { /* ignore */ } if (v) { f = Object.assign({ vid: v }, f); } return call("POST", "/api/register", f).then(function (d) { setToken(d.token); return d.user; }); },
    login: function (f) { return call("POST", "/api/login", f).then(function (d) { setToken(d.token); return d.user; }); },
    logout: function () { var p = token() ? call("POST", "/api/logout", {}).catch(function () { return null; }) : Promise.resolve(); return p.then(function () { setToken(null); return true; }); },
    deleteAccount: function (password) { return call("POST", "/api/account/delete", { password: password }).then(function () { setToken(null); return true; }); },
    stats: function () { return call("GET", "/api/stats"); },
    players: function (q, offset) { return call("GET", "/api/players?q=" + enc(q || "") + "&offset=" + (offset || 0)); },
    player: function (name) { return call("GET", "/api/player/" + enc(name)); },
    updateProfile: function (f) { return call("POST", "/api/profile", f); },
    setPhoto: function (dataUrl) { return call("POST", "/api/profile/photo", { image: dataUrl }); },
    setRoblox: function (name) { return call("POST", "/api/profile/roblox", { username: name }); },
    removePhoto: function () { return call("POST", "/api/profile/photo/remove", {}); },
    setGrade: function (name, grade) { return call("POST", "/api/admin/grade", { name: name, grade: grade }); },
    like: function (name, like) { return call("POST", "/api/like", { name: name, like: !!like }); },
    setBanner: function (dataUrl) { return call("POST", "/api/profile/banner", { image: dataUrl }); },
    removeBanner: function () { return call("POST", "/api/profile/banner/remove", {}); },
    dms: function () { return call("GET", "/api/dm"); },
    dmThread: function (name) { return call("GET", "/api/dm/" + enc(name)); },
    dmSend: function (name, text) { return call("POST", "/api/dm/" + enc(name), { text: text }); },
    servers: function () { return call("GET", "/api/servers"); },
    createServer: function (f) { return call("POST", "/api/servers", f); },
    permCreate: function (f) { return call("POST", "/api/owner/servers", f); },
    permEdit: function (id, f) { return call("POST", "/api/owner/servers/" + encodeURIComponent(id), f); },
    permDelete: function (id) { return call("DELETE", "/api/owner/servers/" + encodeURIComponent(id)); },
    matchNext: function (f) { f = f || {}; return call("GET", "/api/match/next?gender=" + enc((f.gender || []).join(",")) + "&orientation=" + enc((f.orientation || []).join(",")) + "&online=" + (f.online ? 1 : 0) + "&photo=" + (f.photo ? 1 : 0)); },
    swipe: function (name, like) { return call("POST", "/api/match/swipe", { name: name, like: !!like }); },
    matches: function () { return call("GET", "/api/match/list"); },
    matchReset: function () { return call("POST", "/api/match/reset", {}); },
    friends: function () { return call("GET", "/api/friends"); },
    addFriend: function (name) { return call("POST", "/api/friends/add", { name: name }); },
    declineFriend: function (name) { return call("POST", "/api/friends/decline", { name: name }); },
    removeFriend: function (name) { return call("POST", "/api/friends/remove", { name: name }); },
    rooms: function () { return Promise.resolve(demo.ROOMS || []); },
    messages: function (room) { return call("GET", "/api/messages?room=" + enc(room)); },
    send: function (room, text) { return call("POST", "/api/messages", { room: room, text: text }); },
    deleteMessage: function (id) { return call("DELETE", "/api/messages/" + enc(id)); },
    wallet: function () { return call("GET", "/api/wallet"); },
    claimDaily: function () { return call("POST", "/api/daily", {}); },
    buy: function (id) { return call("POST", "/api/buy", { id: id }); },
    equip: function (f) { return call("POST", "/api/cosmetics", f); },
    patreonStart: function () { return call("GET", "/api/patreon/start"); },
    patreonUnlink: function () { return call("POST", "/api/patreon/unlink", {}); },
    setBackground: function (dataUrl) { return call("POST", "/api/profile/background", { image: dataUrl }); },
    adminNotes: function () { return call("GET", "/api/admin/notes"); },
    saveAdminNotes: function (text) { return call("POST", "/api/admin/notes", { text: text }); },
    leaderboard: function (by) { return call("GET", "/api/leaderboard?by=" + enc(by || "time")); },
    adminUsers: function () { return call("GET", "/api/admin/users"); },
    report: function (f) { return call("POST", "/api/reports", f); },
    reports: function (status) { return call("GET", "/api/reports?status=" + enc(status || "open")); },
    reportDetail: function (id) { return call("GET", "/api/reports/" + enc(id)); },
    closeReport: function (id, status, note) { return call("POST", "/api/reports/" + enc(id), { status: status, note: note }); },
    deleteUser: function (name) { return call("POST", "/api/admin/delete", { name: name }); },
    setBan: function (name, banned) { return call("POST", "/api/admin/ban", { name: name, banned: banned }); },
    gameChat: function (user, before) { return call("GET", "/api/staff/gamechat?user=" + enc(user || "") + "&before=" + enc(before || "")); },
    flags: function (status, before) { return call("GET", "/api/staff/flags?status=" + enc(status || "open") + "&before=" + enc(before || "")); },
    setFlag: function (id, status) { return call("POST", "/api/staff/flags/" + enc(id), { status: status }); },
    flagWords: function () { return call("GET", "/api/admin/flagwords"); },
    saveFlagWords: function (words) { return call("POST", "/api/admin/flagwords", { words: words }); },
    warn: function (name, reason) { return call("POST", "/api/mod/warn", { name: name, reason: reason }); },
    warningSeen: function (id) { return call("POST", "/api/warnings/seen", { id: id }); },
    setRole: function (name, role) { return call("POST", "/api/admin/role", { name: name, role: role }); },
    grantCoins: function (name, amount) { return call("POST", "/api/admin/coins", { name: name, amount: amount }); }
  };
})();
