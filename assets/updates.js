// The Updates page reads this file. To add an update, put an object at the TOP of "entries":
// { date: "YYYY-MM-DD", title: "", blurb: "", new: [], tweaks: [], fixes: [] }
// "news" is the banner at the top of the site (empty hides it). "next" is the "Working on next" list.
window.NOBSEK_UPDATES = {
  news: "",
  next: [],
  entries: [
    {
      date: "2026-12-04",
      title: "40 new animations and any accessory",
      blurb: "Lots of new scenes to play, and you can now load any accessory on your character.",
      new: [
        "40 new animations to play in scenes.",
        "Load any accessory: in Customize, Accessories, paste an item ID or link in \"Add an item by ID\"."
      ],
      tweaks: [],
      fixes: []
    },
    {
      date: "2026-12-01",
      title: "Free profile banners",
      blurb: "Every player can now put a banner on their profile, for free.",
      new: [
        "Profile banners are free for everyone: click the banner on your profile to upload a picture."
      ],
      tweaks: [
        "The banner is no longer sold in the shop. If you already bought it, you keep it."
      ],
      fixes: [
        "Game chat: typing no longer moves your character or opens Customize, Backspace deletes, / opens the chat, and the game gets the keyboard back after you send."
      ]
    },
    {
      date: "2026-11-30",
      title: "Chat in the game",
      blurb: "Talk to everyone on your server, and to your friends in private, without leaving the game.",
      new: [
        "A chat panel in the game: press Enter or / to type, Esc to go back to playing. The Chat button shows or hides it.",
        "Private messages are the same as on the site: click a name in the chat to open a conversation.",
        "New private messages open their own tab with the number of unread messages, and you see when yours was seen."
      ],
      tweaks: [
        "Enter now opens the chat. The Avatar button opens the avatar window."
      ],
      fixes: []
    },
    {
      date: "2026-11-29",
      title: "Jiggle on any accessory",
      blurb: "Any accessory can now move: tails sway, ears bounce, each one on its own.",
      new: [
        "Customize has a new Accessories tab with every accessory on your character (head, neck, back, waist, legs).",
        "Turn on Jiggle on an accessory: the game adds bones and weights to it automatically, so it moves with you.",
        "Jiggle settings for each accessory: Stiffness, Bounce, Weight, Sway and Sway speed, with a Reset button.",
        "Your avatar, morphs, jiggle settings and voice are saved on your account and come back when you join again.",
        "Other players see your accessories move the same way."
      ],
      tweaks: [],
      fixes: [
        "The avatar you picked loads again by itself when you come back to the game."
      ]
    }
  ]
};
