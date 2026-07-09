# Lumina Waifu Bonds — Design Document
*Vertical slice, v1.0 · Vibe lock: cozy wholesome romance (with magical-night flavor)*

---

## 1 · Product Vision

Lumina Waifu Bonds is a browser-native anime companion game about being *known*. The player summons and bonds with beautiful, emotionally distinct companions — talking, gifting, dating, and playing tiny games together — while affection grows through visible, luxurious milestones.

The fantasy: **you are the person she was waiting for.** Not a stat bar to max, but a warm ritual — check in, be greeted like you matter, unlock one more page of her heart, leave wanting tomorrow.

Design pillars, in priority order: emotional bonding depth → premium UI feel → kind-but-compelling reward loops → character appeal → instant playability → expansion-ready structure.

The one-line pitch: *a collectible romance that treats your heart gently and your evenings generously.*

## 2 · Scope-Locked Feature List

**In (shipped in this slice):** 3 deep starters + 6 unlockables (9 total), home hub, companion rooms with Talk/Comfort/Gift/Date/Play/Style tabs, 3 date locations with choice-based scenes, 3 mini-games, affection with 10 named bond levels, milestone memory scenes (Lv 3/5/7/10), memory album, outfit slots, personality sliders + bond style + pet-name + pacing customization, daily check-in streaks, companion-initiated moments, rare lines, Resonance crits, mystery gift box, petal economy, transparent no-duplicate summons, one special group memory, localStorage saves, video-backed summon cinematic, full placeholder fallbacks.

**Out (deliberately):** accounts, servers, databases, multiplayer, real-money purchases in-game, inventory/equipment RPG systems, voice, live-service events, complex character creator, husbandos.

## 3 · Core Gameplay Loop

```
  arrive → daily greeting + streak petals (a companion greets you BY NAME)
    ↓
  hub → see who has a 💫 moment waiting → choose a companion
    ↓
  talk / comfort / gift / date / mini-game   (earn ✿ petals, affection)
    ↓
  feedback burst → hearts, Resonance crits, rare lines
    ↓
  bond level up → MEMORY SCENE unlocks (outfits at Lv5, legendary at Lv10)
    ↓
  petals accumulate → SUMMON a new companion (always someone new)
    ↓
  "…one more visit tomorrow" (streak, frost letters, moments waiting)
```

Session shape: 5–12 minutes. Every session ends with at least one visible tomorrow-hook: a streak about to grow, a moment unclaimed, a bond bar near its threshold, a summon almost affordable.

## 4 · Character Roster

| # | Name | Archetype | Palette | Emotional fantasy | Unlock |
|---|------|-----------|---------|-------------------|--------|
| 1 | **Kohaku** | Tsundere fox spirit | amber/crimson/gold | Pride melting into fierce devotion | Starter |
| 2 | **Shiori** | Kuudere librarian sorceress | violet/indigo/candle | Quiet attention that sees everything | Starter |
| 3 | **Hinata** | Genki idol shrine maiden | pink/red/white | The one who shines for everyone, shining for you | Starter |
| 4 | **Yukine** | Dandere snow spirit | ice blue/silver | Shy watcher finally invited inside | 3-day streak *(or summon)* |
| 5 | **Ryūka** | Regal dragon heiress | jade/gold | Being someone's declared treasure | 6 total bond levels *(or summon)* |
| 6 | **Mitsuki** | Moon-rabbit pâtissière | lavender/cream | Comfort baked into everything | A-grade in any mini-game *(or summon)* |
| 7 | **Amane** | Gentle rain spirit | teal/charcoal/gold | Melancholy weather turning to sunshowers | Visit 5 different days *(or summon)* |
| 8 | **Camellia** | Elegant velvet duchess | wine/rose-gold | Being spoiled by someone who spoils no one | Give 10 gifts *(or summon)* |
| 9 | **Seren** ★SSR | Celestial Starweaver | aurora violet | The one who wove your fate falls into it | All starters Bond 5 — *cannot be summoned* |

Every unlockable carries a **unique reward hook**: Yukine's frost-letter streak messages, Ryūka's replayable Moment Vault, Mitsuki's mini-game-boosting mood pastries, Amane's sunshower check-in blessing, Camellia's Nocturne Salon group memory (uses the trio art), Seren's Thread-Sight (reveals one hidden fate line for every other companion — instant re-engagement with the whole roster).

Distinct silhouettes by design: fox ears/nine tails, robed scholar with floating pages, twin-tail idol, drooping rabbit ears, jade horns, umbrella + translucent hair, gown + chandelier posture, cosmic dress on a summon circle.

## 5 · Starter Waifu Deep Profiles

Full data (all dialogue tiers, gift reactions, date scenes, milestones) lives in `js/data.js` — it is the single source of truth. Summary:

### Kohaku — the Amber Fox of the Old Shrine
Four hundred years old, guardian of a shrine nobody visited for sixty years — until you. **Arc:** hospitality-as-deflection → counting your footsteps → *Nine Tails, One Flame* (Lv10 legendary memory: she gives you one of her tails' flames as a lifelong bond). **Outfits:** Crimson Festival Kimono → *Moonlit Blush* (Lv5). **Signature date:** her own shrine garden, lighting lanterns together. **Rare event:** *The Empty Offering Box* (Lv7) — she admits she remembers every offering you ever left. Loves inari tofu & fox charms; do not bring her a puppy plush (bring her a puppy plush once, it's worth the dialogue).

### Shiori — Keeper of the Library Between
A sorceress who shelves unfinished love stories, a century into her own. **Arc:** reserved catalogue-keeper → margin notes about you → *The Unwritten Book* (Lv10: a blank book with both your names appears on the eternal shelf). **Outfits:** Midnight Scholar Robes → *Candlelight, After Hours* (Lv5). **Signature date:** the café after closing, reading aloud just for you. **Rare event:** *Margin Notes* (Lv7). Loves rare tomes & the engraved bookmark; the dog-eared paperback is a war crime she will forgive exactly once.

### Hinata — the Sunrise of Suzuhara Shrine
Twenty-one, miko by dawn, idol by night, keeping her family's festival alive by sheer wattage. **Arc:** stage-smile → backstage channel just for you → *Your Star* (Lv10: private rooftop concert of the song she never performs, audience of one). **Outfits:** Festival Miko → *Encore Smile* (Lv5). **Signature date:** Neon Festival Street — loud everywhere except the fireworks, where she goes quiet on purpose. **Rare event:** *After the Encore* (Lv7). Loves star candy & handwritten letters; plain rice crackers are "grandpa snacks" (she will eat all of them).

## 6 · Customization System

Per companion, in the Style tab — every option affects real behavior, none blocks play:

- **Outfit slots** — art-swapping outfits; second slot unlocks at Bond 5 (starters use the two provided art pieces each).
- **She calls you…** — your name, dear, darling, sunshine, starlight, senpai; threaded through all dialogue via `{pet}`.
- **Bond style** — Romantic / Gentle & cozy / Playful & teasing; biases dialogue mood weighting.
- **Personality sliders** — Tender↔Teasing and Calm↔Lively; every tagged line in her pools is weighted by proximity, so the *same companion feels tuned to you*.
- **Affection pacing** — Standard / Swift (+30%) / Heartfelt (−30%, savor it) — respects different player speeds without paywalls.
- **Appearance presets & backstory flavor** (expansion slot): the data schema supports per-outfit art and alternate bios; deliberately not a full creator in this slice.

## 7 · Affection & Reward Systems

**Bond levels:** 10 named levels (New Bond → Soulbound) on thresholds 0/40/100/180/280/400/550/750/1000/1300. Names appear next to the bar — leveling feels like a relationship changing, not a number.

**Earning affection:** talk +6 · comfort +7 · gifts +18/+10/+6/−4 (loved/liked/neutral/disliked) · dates +14 (+22 perfect) · mini-games up to +12 · moments +8 · rare lines +12.

**Petals (✿) economy:** daily 30 + 10×streak (cap 7) · talk +4 · mini-games up to +33 · dates +10 · moments +15 · level-ups +25. Sinks: gifts 10–60 · summons 150. A cozy session nets 60–110 petals → a summon roughly every other day early on, accelerating with streaks. Everything is earnable; nothing is purchasable.

**Milestones:** Lv 3, 5, 7, 10 trigger full-screen memory scenes (Lv 5 also unlocks the outfit; Lv 10 is the legendary memory). All memories are re-readable in the Album — the collection is the endgame.

**Anti-grind kindness:** after 4 full-value interactions per companion per day, gains soften to 50% then 25% — the game gently says "she'd rather see you tomorrow" instead of demanding marathon grinding.

## 8 · Addictive-but-Non-Predatory Feedback Loops

The design goal: **casino sparkle, zero casino math.** Every "gamble" costs only earned soft currency and can never miss.

- **Summons always succeed** — every summon unlocks a *new* companion. No duplicates, no pity timer needed, odds shown in plain language. The dopamine is the reveal cinematic (Seedance video + card burst), not the slot machine.
- **Resonance crits** — 12% chance any affection gain doubles with a heart-burst. Variable reward on actions the player already wanted to take.
- **Rare lines** — 12% of talks surface a secret confession-tier line (gold shimmer styling). Players keep talking hoping for one; the *content* is the jackpot.
- **Mystery Box** — a gift whose reaction tier is random with visible suspense beat. Worst case is a funny disliked reaction, not a loss.
- **Companion-initiated moments** — daily chance each companion has a 💫 waiting: *she* sought *you* out. Feeling chosen is the strongest hook in the genre; here it's free.
- **Streaks** — escalating petals + Yukine's frost letters; a missed day resets the counter but never removes anything owned. Loss-aversion is bounded and gentle.
- **Perfect Dates** — best choice + Bond ≥4 upgrades the ending scene; knowledge of *her* is the skill being rewarded.
- **Collection pull** — 9 portraits, ~34 memories, outfit set, best-grade badges, one legendary bond and one group scene. Completion is visible everywhere and finite.

Red lines honored: no real-money mechanics, no duplicates/shards, no timed FOMO banners, no punishing energy walls (soft diminishing only), all odds disclosed, disliked gifts cost little and are played for comedy.

## 9 · Locations & Date Scenes

| Location | Mood | Mechanics |
|---|---|---|
| **Moonlit Shrine Garden** | mystical hush, lanterns, koi | arrival line → choice (light lanterns together / wish at the pond) → close; Kohaku signature |
| **Magical Library Café** | candlelit, intimate, book-magic | choice (read aloud / trade stories); Shiori signature |
| **Neon Festival Street** | fireworks, stalls, giddy energy | choice (share food / street performers); Hinata signature |

Starters have fully bespoke scenes at *all three* locations (9 unique dates); unlockables bring a personal arrival line to each location plus shared cozy beats — cheap to extend later. 20% of dates append a surprise variation; perfect dates append her signature closing line. Location art is real (generated backdrops) with gradient fallbacks.

## 10 · Mini-Games

1. **Rhythm Tea Ceremony** — an oscillating light, a golden zone that narrows over 8 pours; precision graded S/A/B/C with per-waifu reaction lines. Calm, one-button, 60 seconds.
2. **Cozy Puzzle Date** — 6-pair memory match; fewer tries = warmer evening. 90 seconds.
3. **Starlit Stroll** — 3-choice micro-adventure with a 25% falling-star rare ending. Pure cozy narrative, 60 seconds.

All three feed the same reward channel (petals + affection + best-grade badge), an A-grade unlocks Mitsuki, and Mitsuki's pastries boost them back — systems shake hands.

## 11 · Visual Direction

**Identity:** *lanternlight romance* — deep indigo night (#171130→#241a3f), gold trim (#e8b86a), rose affection (#f28bb4), lavender magic (#b79df2). Soft but high-contrast: dark glass panels, luminous accents, per-waifu accent colors drive borders, glows, chips, and dialogue trim so every room feels like *her* room.

**Typography:** Cormorant Garamond (display — romantic, bookish) + Quicksand (UI — round, warm). Loaded from Google Fonts with graceful system-serif fallback offline.

**Motion language:** drifting starfields + aurora (ambient), heart-float and radial bursts (feedback), conic-gradient god-rays on reveals (luxury), 26s slow spins so nothing strobes; `prefers-reduced-motion` fully respected.

**Card & scene layout:** 2:3 portrait cards with bottom-gradient nameplates and bond bars; locked cards show silhouette-blur + plain-language unlock condition; scene modal = 16:9 art banner, kicker, serif title, prose body — every milestone reads like a light-novel page.

**Asset conventions:** `assets/img/{id}-portrait`, `{id}-{variant}`, `loc-{place}`, `assets/video/{purpose}.mp4`. Every image slot has a coded fallback (accent-glow ✦ monogram or location gradient) — the game is never broken by a missing file, so art can be upgraded piecemeal forever.
