// Nobsek site settings. Edit this file only.
// A link left empty ("") hides its button everywhere on the site.
window.NOBSEK = {
  links: {
    discord: "https://discord.gg/bDpBFKc7Hq",  // your Discord invite, e.g. "https://discord.gg/xxxxxx"
    patreon: ""   // later, for supporters
  },
  api: "https://nobsek-api.nobsek.workers.dev", // the server (Cloudflare Worker) address, e.g. "https://nobsek-api.YOURNAME.workers.dev". Empty = demo mode
  ws: "wss://nobsek-play.nobsek.workers.dev/room", // multiplayer relay
  avatarApi: "https://nobsek-play.nobsek.workers.dev", // avatar proxy
  defaultAvatar: "7990812402", // skin loaded when the game is opened without a handle ("" = none)
  ageGate: true,  // false removes the "18+ only" window at the first visit
  // big announcement: a box at the top of every page (red, or green with color: "green"). Empty title = none.
  // Change "id" for a new announcement so everybody sees it again.
  announce: {
    id: "2026-12-05-back",
    color: "green", // "green" for good news, leave out for red
    title: "Multiplayer is back!",
    text: [
      "Thank you all for playing. So many of you came that the servers hit their limit.",
      "The servers are upgraded now and can handle more players. Multiplayer is back online: come play together!"
    ]
  }
};
