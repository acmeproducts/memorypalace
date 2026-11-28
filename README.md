# Memory Palace

A walkable 3D world (from [Spoken World](https://github.com/ryannli/spoken-world), Apache 2.0) where you pin cards to places.
Open the Pages site of this repo: the world opens at once, no key needed.

- **Config drawer** (gear, left): world name, GitHub repo + token, AI keys. Keys and token stay in this browser only.
- **AI**: Venice first, then OpenRouter, then Claude. Order and models are set in the drawer; "Load" lists a provider's models.
- **Cards** (columns icon, left): kanban-style cards (title, column, room, colour dot, tags, notes with `text--url` links, archive).
  "Pin here" puts a card in the world; walk near it and tap the chip to open it.
- **Sync**: same world name on any device = same world. Files: `palace/<world>/world.json` and `cards.json`.
  Last update wins. Each file keeps the three versions before the current one; Config → Restore brings one back (it becomes the newest).
  Without a token the page is read-only for that world.
- Phone only: no keyboard or mouse controls. Voice uses the browser's speech recognition. "Make it real" (video) was removed with Gemini.

- **Inventory** (Config): everything you build, grouped by what you said, plus pinned cards. Tap one to jump there. It syncs with the world.
- **Add card anywhere**: say or type "add card" (also under ?). A cross stays at the centre of the screen: point it at something (the lever tilts the view) and double-tap the cross. The card badge goes exactly where it points.
- **Badge**: every card in the world is a grey circle with a white border and an icon (information icon by default). Cards → Badge… sets an emoji/letter or your own PNG, exactly 128 × 128 px. The badge is shared with the world through sync.

- **Moving on a phone (like Buzz)**: touch and hold anywhere and you fly forward; a stick appears under your thumb. Drag left/right to turn, pull back to climb, push forward to dive, centred is level. The lever on the right tilts the view to put the cross on something.
