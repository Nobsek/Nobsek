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
  // big announcement: a pop-up on the main page until the player clicks OK. Empty title = no pop-up.
  // Change "id" for a new announcement so everybody sees it again.
  announce: {
    id: "2026-12-05-quota",
    title: "Thank you for playing yesterday!",
    text: [
      "Yesterday was great. Thank you all for playing!",
      "So many of you came that the servers hit their limit. I'm fixing it, and making sure the servers can handle more players from now on.",
      "The game is still open, but multiplayer is down for now. You can't play online with other players until it's fixed."
    ]
  }
};
