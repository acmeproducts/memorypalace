# Memory Palace

A walkable 3D world (from [Spoken World](https://github.com/ryannli/spoken-world), Apache 2.0) where you pin cards to places.
Open the Pages site of this repo: the world opens at once, no key needed.

- **Opens full screen with no title card.** A sheet asks which world: Continue the last one, pick another, or create a new one. Menu (☰) → Worlds switches later; menu → Config holds keys, repos, inventory and library.
- **Walk or fly:** double-tap the speed strip to walk (lever up is forward, down is reverse); double-tap again to fly.
- **Fly like Buzz:** touch anywhere for a stick (left/right turns, push forward dives, pull back climbs). The lever on the right is speed; the bottom is hover. The crosshair is where the nose points. Top speed grows with the size of the world. The world reaches 20 km each way.
- **Cards are kanban.html cards.** They live on the kanban boards (one JSON file per board, in the boards repo set in Config) and are edited in place from either program. The world keeps only where cards stand (`palace/<world>/placements.json`).
- **Place a card:** double-tap the crosshair. Choose **New card** (pick the board) or **Choose existing**: every board with unplaced cards, each with a chevron that opens its unplaced cards. Pointing at open sky places it in the air in front of you.
- **Remove from world** only removes the placement; the card stays on its board. Cards can be linked to other cards, on any board.
- **Config** also holds the **Inventory** (what you built) and the **Library** (cards placed here), each with a Jump chip. Badge look is a world setting (Card badge…).
- **Sync**: same world name on any device = same world. Last update wins; each world file keeps its three previous versions (Config → Restore). Boards are saved card by card, newest edit of each card wins, so kanban.html and the palace can edit the same board.
- AI: Venice first, then OpenRouter, then Claude. Keys and tokens stay in this browser.
- **Portals and spaces.** Say `portal` (or tap the Portal suggestion under ?). A portal is any object: point the crosshair at one, or describe a new one ("a hexagonal opening with red lasers"). It leads to a **space**: a world of its own with its own sky (open, a cavern with a ceiling, or outer space), ground, weather and size. A new space is seeded from what you write plus 5-7 yes/no questions (tap or type); the AI turns that into a build brief. Spaces are not in any room menu: they are reached through portals (Config → Inventory → Portals) and each has a way back. A portal can link to an existing space. Removing a space's last portal asks you to delete the space first. Each space is its own file (`palace/<world>/space-<id>.json`) with three earlier versions.
