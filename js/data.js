/* ============================================================
   LUMINA WAIFU BONDS — data.js
   All game content: companions, gifts, locations, dialogue.
   Template tokens: {you} = player's name, {pet} = her pet-name for you.
   Dialogue lines may be strings or {s:"tease"|"tender"|"calm"|"energetic", x:"line"}
   (the mood tag lets the personality sliders weight selection).
   ============================================================ */
"use strict";

const CFG = {
  SAVE_KEY: "lwb_save_v1",
  START_PETALS: 120,
  SUMMON_COST: 150,
  RARE_CHANCE: 0.12,          // chance a Talk becomes a rare line
  RESONANCE_CHANCE: 0.12,     // crit: double affection + big heart burst
  MOMENT_CHANCE: 0.28,        // chance a companion has a "moment" waiting each day
  SURPRISE_DATE_CHANCE: 0.2,  // chance a date gets a surprise variation
  RICH_ACTIONS_PER_DAY: 4,    // full-value interactions per companion per day
  DAILY_BASE: 30,             // daily check-in petals
  DAILY_STREAK_BONUS: 10,     // × min(streak,7)
};

const BOND_LEVELS = [
  { lv: 1,  at: 0,    name: "New Bond"    },
  { lv: 2,  at: 40,   name: "Warming Up"  },
  { lv: 3,  at: 100,  name: "Opening Up"  },
  { lv: 4,  at: 180,  name: "Close"       },
  { lv: 5,  at: 280,  name: "Trusted"     },
  { lv: 6,  at: 400,  name: "Cherished"   },
  { lv: 7,  at: 550,  name: "Adored"      },
  { lv: 8,  at: 750,  name: "Beloved"     },
  { lv: 9,  at: 1000, name: "Devoted"     },
  { lv: 10, at: 1300, name: "Soulbound"   },
];

const GIFTS = [
  { id: "tea_set",    name: "Jasmine Tea Set",      icon: "🍵", cost: 30 },
  { id: "old_tome",   name: "Leather-Bound Tome",   icon: "📜", cost: 45 },
  { id: "bookmark",   name: "Silver Bookmark",      icon: "🔖", cost: 40 },
  { id: "star_candy", name: "Star Candy",           icon: "🍬", cost: 20 },
  { id: "fox_charm",  name: "Fox Charm",            icon: "🦊", cost: 35 },
  { id: "inari_tofu", name: "Inari Tofu",           icon: "🍙", cost: 25 },
  { id: "hairpin",    name: "Amber Hairpin",        icon: "🌸", cost: 40 },
  { id: "sheet_music",name: "Sheet Music",          icon: "🎼", cost: 35 },
  { id: "warm_scarf", name: "Warm Scarf",           icon: "🧣", cost: 30 },
  { id: "moon_mochi", name: "Moon Mochi",           icon: "🍡", cost: 25 },
  { id: "pearl",      name: "Golden Pearl",         icon: "📿", cost: 60 },
  { id: "umbrella",   name: "Paper Umbrella",       icon: "☂️", cost: 30 },
  { id: "fan_letter", name: "Handwritten Letter",   icon: "💌", cost: 15 },
  { id: "dog_plush",  name: "Puppy Plush",          icon: "🐶", cost: 20 },
  { id: "crackers",   name: "Plain Rice Crackers",  icon: "🍘", cost: 10 },
  { id: "paperback",  name: "Dog-Eared Paperback",  icon: "📖", cost: 10 },
  { id: "popper",     name: "Party Popper",         icon: "🎉", cost: 15 },
  { id: "mystery",    name: "Mystery Box",          icon: "🎁", cost: 50, mystery: true },
];

const LOCATIONS = [
  {
    id: "shrine", name: "Moonlit Shrine Garden",
    tagline: "Lanterns, koi, and a moon that keeps secrets.",
    img: "assets/img/loc-shrine.png", particles: "🌸", fallback: "linear-gradient(160deg,#1c1636,#2c2150 55%,#3a2a5e)",
  },
  {
    id: "library", name: "Magical Library Café",
    tagline: "Candlelight, floating books, and tea that remembers you.",
    img: "assets/img/loc-library.png", particles: "✨", fallback: "linear-gradient(160deg,#241729,#3a2340 55%,#4b2e50)",
  },
  {
    id: "festival", name: "Neon Festival Street",
    tagline: "Fireworks, food stalls, and a hand to hold in the crowd.",
    img: "assets/img/loc-festival.png", particles: "🎆", fallback: "linear-gradient(160deg,#161a38,#242a58 55%,#3d2a58)",
  },
];

/* ============================================================
   COMPANIONS
   ============================================================ */
const WAIFUS = [

/* ------------------------- KOHAKU ------------------------- */
{
  id: "kohaku",
  name: "Kohaku",
  title: "the Amber Fox of the Old Shrine",
  archetype: "Tsundere Fox Spirit",
  rarity: "SR",
  starter: true,
  accent: "#f0a05a",
  accentSoft: "rgba(240,160,90,.18)",
  img: { portrait: "assets/img/kohaku-portrait.jpg", alt: "assets/img/kohaku-blush.jpg" },
  outfits: [
    { id: "default", name: "Crimson Festival Kimono", img: "assets/img/kohaku-portrait.jpg", lv: 1 },
    { id: "alt",     name: "Moonlit Blush",           img: "assets/img/kohaku-blush.jpg",    lv: 5 },
  ],
  bio: "A four-hundred-year-old fox spirit (in the form of a woman in her mid-twenties, and vain about it) who guards a forgotten hilltop shrine. You were the first person in sixty years to leave an offering. She insists your visits mean nothing. She has memorized all of them.",
  speech: "Refined, proud, faintly archaic. Deflects affection into 'hospitality'. Ears and tail betray everything.",
  favGifts: ["inari_tofu", "fox_charm"],
  likedGifts: ["hairpin", "tea_set"],
  dislikedGifts: ["dog_plush"],
  hook: "Shrine Restoration — every bond level visibly restores her shrine card art frame, lantern by lantern.",
  talk: {
    low: [
      { s: "tease",  x: "Hmph. You returned. I suppose the shrine has been... marginally less dull without you, {you}." },
      { s: "tease",  x: "D-don't misread me. I greet every visitor this warmly. ...Stop smiling." },
      { s: "calm",   x: "Four hundred years, and mortals still fascinate me. You especially— I mean, statistically." },
      { s: "tease",  x: "You may pour the tea. Carefully. It took me a century to forgive the last one who spilled it." },
      { s: "tender", x: "The wind said you'd come today. ...Fine. I asked the wind. Repeatedly." },
    ],
    med: [
      { s: "tender", x: "I kept your seat warm by the brazier. It is not affection; it is hospitality. ...It is mostly hospitality." },
      { s: "tease",  x: "You're late, {pet}. Three minutes. Yes, I counted. A fox always counts what matters." },
      { s: "tender", x: "I found myself saving stories to tell you. That has not happened in a hundred years." },
      { s: "tease",  x: "If you must stare, stare properly. My left side is the elegant one. ...Why are you laughing?" },
      { s: "calm",   x: "Sit. The maples are turning. Some things are only beautiful if watched with someone." },
    ],
    high: [
      { s: "tender", x: "When you're away, I keep one ear turned toward the road. Ridiculous. A fox of my standing... listening for footsteps." },
      { s: "tender", x: "I have guarded many things, {pet}. Temples. Treasures. None of them ever guarded me back — until you." },
      { s: "tease",  x: "Yes, you may touch the ears. Briefly! ...You may also do it again." },
      { s: "tender", x: "Say my name once more. Slowly. I am four hundred years old and I have never liked a sound better." },
      { s: "tender", x: "My tail betrays me around you. Look at it. Utterly shameless. I cannot be blamed for what it does." },
    ],
  },
  comfort: [
    "You ask how *I* am? ...The offering box was empty for sixty years, {you}. Then you came. That is how I am.",
    "I am a guardian spirit. I do not get lonely. I get... quiet. It's louder than you'd think.",
    "Today the shrine felt small and the sky felt far. Stay a while and it will reverse itself.",
  ],
  rare: [
    "Once, I nearly faded — a shrine no one visits is a fox no one remembers. You remembered me back. I never told you that.",
    "I lied before. The first day you came, I followed you halfway home. To 'supervise'. I was smiling the whole way.",
    "There is an old rite: a fox may give her flame to one mortal. Do not look it up. ...Do not look it up *yet*.",
  ],
  giftReact: {
    loved: [
      "Inari tofu?! You— how did— it's my *favorite*. Sit down. Watch me enjoy this. You are permitted to feel proud.",
      "For me? {pet}, I will treasure— ahem. It is acceptable. It is going on my altar immediately.",
    ],
    liked: [
      "Hmph. Adequate taste. I shall use it where you can see me use it.",
      "You remembered what I mentioned. Foxes notice such things. Well done.",
    ],
    disliked: [
      "A *dog*. You brought the fox a *dog*. ...I am keeping it to remind myself of your poor judgment. It sleeps outside the altar.",
      "I will accept this because it is from you. The face I am making is unrelated.",
    ],
    neutral: [
      "An offering. Traditional. Correct. The shrine approves, and the shrine's keeper is... not unmoved.",
    ],
  },
  milestones: {
    3:  { title: "First Offering", text: "Kohaku pretends not to watch you leave a coin at the shrine. Later you find it strung on red thread beside her altar — polished to a shine. 'A guardian keeps what matters,' she mutters, refusing to explain further." },
    5:  { title: "The Crimson Kimono", text: "She appears in her festival kimono — the one not worn for a century. 'The moths were getting bored of it,' she claims. She turns once, so the sleeves catch the lanternlight, and watches only your face." },
    7:  { title: "The Empty Offering Box", text: "'Sixty years, that box stayed empty,' she says quietly, ears low. 'I remember every offering since you came. Every single one.' She takes your hand and sets it on the worn wood. 'This is now the shrine's greatest treasure. Guard it accordingly.'" },
    10: { title: "Nine Tails, One Flame", text: "Under the full moon she shows you her true form — nine tails like rivers of silver fire. From one she draws a small fox-flame and lets it settle over your heart, warm and weightless. 'Wherever you walk, a part of me keeps watch. That is not duty, {you}. That is my choice.'" },
  },
  dates: {
    shrine: {
      arrive: "You would bring a fox to a shrine garden? Bold. Fortunately for you... it's mine. Come — mind the koi, they gossip.",
      choice: {
        prompt: "The lanterns are lighting, one by one.",
        a: { label: "Light one together", best: true, line: "Her hand steadies yours over the flame. 'A lantern lit by two burns twice as long. Old fox law. I just invented it.'" },
        b: { label: "Watch her light them", line: "Each lantern she touches flares amber. 'Show-off?' she repeats. 'I prefer *radiant*.'" },
      },
      close: "The moon suits this place. ...The company suits it more. Do not quote me.",
    },
    library: {
      arrive: "Books. Dust. *Silence.* ...The tea is passable. Very well — I shall endure culture for you.",
      choice: {
        prompt: "Shiori's ledger says foxes once wrote poetry.",
        a: { label: "Ask her to recite hers", best: true, line: "She recites softly in the old tongue. You don't understand a word — but she blushes at the last line and refuses to translate it." },
        b: { label: "Read her a poem", line: "Her ears track every syllable. 'Again,' she orders. 'Slower. Poetry is wasted on the hasty.'" },
      },
      close: "Culture: endured. ...I bookmarked the poetry aisle. For future endurance.",
    },
    festival: {
      arrive: "A festival! I have judged fried-tofu stands for three centuries. Tonight, you witness expertise.",
      choice: {
        prompt: "The goldfish-scooping stall glows ahead.",
        a: { label: "Challenge her", best: true, line: "Nine tails of pure focus. She wins in a single scoop and presents you the goldfish like a trophy. 'His name is Second Place.'" },
        b: { label: "Win one for her", line: "You lose four paper scoops. She 'accidentally' bumps the bowl your way. 'The fish chose you. I saw nothing.'" },
      },
      close: "Fireworks are just impatient stars. ...Stand closer. The crowd, you see. Purely the crowd.",
    },
  },
  datePerfect: "On the walk home she hooks her little finger around yours — and dares you, with one look, to mention it.",
  surprise: [
    "The rain starts suddenly; she throws her haori over you both and complains about wet fur the entire way home — walking noticeably slower than necessary.",
    "A stray shrine cat follows you all evening. Kohaku hisses at it. The cat stays. By nightfall it is asleep on her lap and she is threatening anyone who mentions it.",
  ],
  unlockCond: { type: "starter" },
},

/* ------------------------- SHIORI ------------------------- */
{
  id: "shiori",
  name: "Shiori",
  title: "Keeper of the Library Between",
  archetype: "Kuudere Librarian Sorceress",
  rarity: "SR",
  starter: true,
  accent: "#b79df2",
  accentSoft: "rgba(183,157,242,.18)",
  img: { portrait: "assets/img/shiori-portrait.jpg", alt: "assets/img/shiori-close.jpg" },
  outfits: [
    { id: "default", name: "Midnight Scholar Robes", img: "assets/img/shiori-portrait.jpg", lv: 1 },
    { id: "alt",     name: "Candlelight, After Hours", img: "assets/img/shiori-close.jpg",  lv: 5 },
  ],
  bio: "A sorceress who stopped counting birthdays at twenty-nine, keeper of the Library Between — a candlelit café-library where unfinished stories wait for their endings. She has spent a century shelving other people's happily-ever-afters. You were the first visitor to ask about hers.",
  speech: "Quiet, precise, dry wit in a low voice. Bookish metaphors. A smile from her is an event.",
  favGifts: ["old_tome", "bookmark"],
  likedGifts: ["tea_set", "sheet_music"],
  dislikedGifts: ["paperback", "popper"],
  hook: "The Eternal Shelf — each memory you unlock with her appears as a tiny glowing book spine on her card.",
  talk: {
    low: [
      { s: "calm",   x: "Welcome back. Your usual table is free. It is always free. I may have reserved it. Unofficially." },
      { s: "calm",   x: "Shh — not for the noise. The books lean in when you speak. They like new voices." },
      { s: "calm",   x: "Chamomile today, I think. You look like an unfinished sentence." },
      { s: "tease",  x: "You returned the book on time. Astonishing. I had a lecture prepared and everything." },
      { s: "calm",   x: "Sit anywhere. Except aisle nine. Aisle nine is... temperamental on Tuesdays." },
    ],
    med: [
      { s: "tender", x: "I catalogued something new this week: the sound of your knock. Filed under 'anticipated'." },
      { s: "calm",   x: "This one made me think of you. Page forty-two. No — I won't say why. Reading it is the point." },
      { s: "tender", x: "You ask better questions than most books answer. That is a high compliment. I don't issue many." },
      { s: "calm",   x: "The candles burn steadier when the café is calm. They have been very steady since you started coming." },
      { s: "tender", x: "Stay while I shelve? You may hand me things. Slowly. Efficiency is not the goal tonight." },
    ],
    high: [
      { s: "tender", x: "I know how ten thousand stories end, {pet}. I still can't predict what you'll say next. Do you know how rare that is?" },
      { s: "tender", x: "I saved you the window seat, the last lemon scone, and the first page of something I'm writing. In ascending order of terrifying." },
      { s: "tease",  x: "When you laugh, the runes mis-shelve themselves. Three hundred years of order, undone. ...Do it again." },
      { s: "calm",   x: "Some books you read once. Some you keep on the nightstand forever. I've decided which one you are." },
      { s: "tender", x: "Your hand. May I? There's ink on mine, fair warning. ...There. Now the evening is correctly bound." },
    ],
  },
  comfort: [
    "How am I? ...A century of shelving other people's endings, and you're the first to ask about mine. Give me a moment. The answer is 'better now'.",
    "Quiet days echo. Today echoed. It's alright — you're very good at filling margins.",
    "I re-read an old favorite and it felt smaller than I remembered. Growth, probably. Sit with me while I adjust.",
  ],
  rare: [
    "There's a pencil note in my ledger from the day you first came in. It says: 'The bell rang differently today.' I never wrote why. I didn't need to.",
    "Magic requires an anchor — a person, usually. Mine faded long ago. I've... drafted a replacement clause. It has your name in it.",
    "I don't dog-ear pages. Ever. There is one exception, in one journal, on the day I met you. I will deny this conversation took place.",
  ],
  giftReact: {
    loved: [
      "A first edition— where did you even— *sit down*. We are reading it together. Immediately. This is not optional.",
      "A silver bookmark... engraved. You realize I'll see this every day for the rest of my— of its life. ...Thank you. Deeply.",
    ],
    liked: [
      "Thoughtful. Practical. Quietly excellent. Like you.",
      "This will live on my desk. Prime real estate. Don't tell the inkwell.",
    ],
    disliked: [
      "You've dog-eared this. The whole book. Every page. ...I need to sit down. We remain friends. Barely.",
      "Loud, flashing, and it *pops*? I'll store it in aisle nine. Aisle nine deserves it.",
    ],
    neutral: [
      "Accepted, catalogued, and — this is the rare part — kept within reach.",
    ],
  },
  milestones: {
    3:  { title: "The Reserved Seat", text: "A small brass plaque appears on the window table: 'RESERVED'. For whom, it does not say. Shiori polishes it when she thinks no one is looking." },
    5:  { title: "After Hours", text: "She locks the café door with you still inside. 'Closing time,' she says, 'is when the library becomes mine. I'm sharing it.' The books drift down from their shelves to listen as she reads aloud — just for you." },
    7:  { title: "Margin Notes", text: "You glimpse her ledger: your name, again and again, in tiny careful pencil. What you said. What you liked. What made you laugh. 'Everyone I care for lives in footnotes,' she says quietly. 'You've been promoted to the main text.'" },
    10: { title: "The Unwritten Book", text: "On the eternal shelf — where finished stories rest — a new spine appears, embossed with two names. Yours, and hers. 'It's blank inside,' she says, taking your hand. 'That's the point. We write it as we live it. No spoilers.'" },
  },
  dates: {
    library: {
      arrive: "Home advantage. The books have been unbearable about you all week — chapter three especially. ...I may have read them your jokes.",
      choice: {
        prompt: "The restricted aisle glimmers tonight.",
        a: { label: "Ask what's inside", best: true, line: "'Unfinished love stories,' she says. 'They glow when their odds improve.' The aisle is very bright tonight. She pretends not to notice." },
        b: { label: "Browse together", line: "Your shoulders touch reaching for the same title. Neither of you mentions it. The book purrs." },
      },
      close: "Same time next week? The books will sulk otherwise. ...I would also sulk. Marginally.",
    },
    shrine: {
      arrive: "So this is Kohaku's garden. The moss is ancient, the koi are liars, and the moonlight is... yes. Worth leaving the shelves for.",
      choice: {
        prompt: "Fireflies gather over the pond.",
        a: { label: "Catch one gently", best: true, line: "She studies it in your cupped hands like a rare manuscript. 'Careful bindings,' she murmurs, 'hold the brightest things.' She looks at you when she says it." },
        b: { label: "Just watch", line: "'Some lights shouldn't be shelved,' she says. The fireflies briefly spell something. She declines to translate." },
      },
      close: "I brought a book out of habit. I never opened it. Noteworthy.",
    },
    festival: {
      arrive: "Loud. Crowded. Chaotic. ...The taiyaki is excellent. Fine — some chaos is defensible.",
      choice: {
        prompt: "A fortune-teller's stall appears.",
        a: { label: "Get your fortunes read", best: true, line: "The teller looks at your joined hands and quietly refunds you. 'Some pages,' Shiori says, satisfied, 'are already written.'" },
        b: { label: "Skip it", line: "'I already know my fortune,' she says, sipping her tea and walking closer to you than strictly necessary." },
      },
      close: "Data point: fireworks are better outside of books. Further research required. With you. Regularly.",
    },
  },
  datePerfect: "She writes one line in her pocket journal on the walk home, and tilts it so you can read: 'Today needs no editing.'",
  surprise: [
    "A book stows away in your bag on the way out. 'Aisle nine likes you,' she sighs. 'This is a problem. It never returns what it likes.'",
    "It rains on the walk home; she conjures an ink-black umbrella exactly big enough for two. Not one drop touches you. Several touch her. She calls it 'acceptable distribution'.",
  ],
  unlockCond: { type: "starter" },
},

/* ------------------------- HINATA ------------------------- */
{
  id: "hinata",
  name: "Hinata",
  title: "the Sunrise of Suzuhara Shrine",
  archetype: "Genki Idol Shrine Maiden",
  rarity: "SR",
  starter: true,
  accent: "#f28bb4",
  accentSoft: "rgba(242,139,180,.18)",
  img: { portrait: "assets/img/hinata-portrait.jpg", alt: "assets/img/hinata-joy.jpg" },
  outfits: [
    { id: "default", name: "Festival Miko", img: "assets/img/hinata-portrait.jpg", lv: 1 },
    { id: "alt",     name: "Encore Smile",  img: "assets/img/hinata-joy.jpg",      lv: 5 },
  ],
  bio: "Twenty-one, shrine maiden by dawn, underground idol by night — performing to keep her family's tiny shrine festival alive. She shines for everyone, and nobody ever asks if the sun is tired. You asked. She hasn't forgotten it for a single day since.",
  speech: "Exclamation marks, sound effects, stage-nicknames, ☆. Goes quiet exactly when it matters.",
  favGifts: ["star_candy", "fan_letter"],
  likedGifts: ["popper", "sheet_music"],
  dislikedGifts: ["crackers"],
  hook: "Setlist — every milestone adds a song title to her card's setlist, ending with 'Your Star'.",
  talk: {
    low: [
      { s: "energetic", x: "{you}!! You came you came you CAME!! Okay — official shrine greeting first: ☆welcome☆! Now the hug— I mean, the second greeting!" },
      { s: "energetic", x: "You're just in time! I invented a new charm dance! It's 90% jumping and 10% blessing, but the RATIO WORKS." },
      { s: "tease",     x: "Hmm hmm~? Here to see the shrine... or the shrine maiden? You don't have to answer! (Please answer.)" },
      { s: "energetic", x: "Practice ran long, my legs are noodles, and I have NEVER been happier. Sit sit sit — tell me literally everything!" },
      { s: "energetic", x: "Lucky day! First visitor gets a fortune AND a candy. You're somehow the first visitor every day?! Fate is SO good at this!" },
    ],
    med: [
      { s: "tender",    x: "I saved the sunset spot for us. I do a lot of shining, y'know — this is where I like to be shined *on*." },
      { s: "energetic", x: "New song! It's not finished! You can't hear it yet!! ...Okay, you can hear the chorus. ONLY the chorus, {pet}!" },
      { s: "tease",     x: "The other maidens teased me about you today. I said 'we're TRAINING PARTNERS!' Nobody believed me. ...I didn't believe me." },
      { s: "tender",    x: "You know what's better than a full audience? One person who actually came for *you*. Anyway! You! Hi!" },
      { s: "energetic", x: "Rate my new pose! Idol regulation says peace sign AND wink. But I added a heart. Revolutionary. Historians will discuss it." },
    ],
    high: [
      { s: "tender",    x: "Hey. Just so you know? The stage smile is real. But the one right now — this one's only got one fan. Congrats. It's you." },
      { s: "tender",    x: "When I sing 'don't give up' to a crowd, I'm always singing it to one seat. Guess whose, {pet}. Guess. It's you. It's always been you." },
      { s: "energetic", x: "I practiced saying something cool for you all week and it was 'I lo—' NOPE not ready! FORGET THIS! (Don't forget this.)" },
      { s: "tender",    x: "You've seen me sparkle, and you've seen me spill an entire offertory box. And you stayed for both. That's — yeah. That's everything." },
      { s: "tender",    x: "Front row of my heart. That's your seat. Lifetime pass. No refunds! I checked with the shrine AND the label!" },
    ],
  },
  comfort: [
    "Me? I'm— ...you know what, no autopilot with you. I'm tired today. Shining is heavy sometimes. Sit with me? Recharging works better in pairs.",
    "The crowd cheered SO loud tonight, and the walk home was SO quiet. That gap gets me sometimes. ...It's smaller when you're in it.",
    "Real talk: even idols get stage fright about, like, LIFE. But you asking? Instant plus-ten courage. That's just science.",
  ],
  rare: [
    "I wrote a song I've never performed. It's called 'Your Star'. It's about the person who claps when the music stops. ...Someday I'll be brave enough to play it.",
    "Before you started coming, I almost quit. One more empty festival and— anyway. The festival's not empty anymore. That's you. That's literally you.",
    "Grandma says the shrine chose me. But I think... something chose you for me, too. The omikuji agree. I've checked forty times.",
  ],
  giftReact: {
    loved: [
      "STAR CANDY?! The limited kind?! I'm framing the wrapper. I'm EATING THE CANDY and FRAMING THE WRAPPER, {pet}!!",
      "A handwritten letter... for the idol who writes to everyone else... {you}, I'm gonna cry on the calligraphy. It's YOURS now. Tears included.",
    ],
    liked: [
      "Ooooh it SPARKLES! It matches my everything! You get it. You totally get it!",
      "For me?? It's going in the shrine's lucky corner so the WHOLE SHRINE benefits. Efficient love!!",
    ],
    disliked: [
      "Plain rice crackers... these are GRANDPA SNACKS, {you}!! ...I ate them all. They were delicious. My point stands!!",
      "It's very... beige? BUT a gift from you is still a gift! It goes in the shrine's 'character-building' corner!!",
    ],
    neutral: [
      "Gift GET! ☆ Adding it to the Hinata Museum. Admission: one smile. You've already paid!",
    ],
  },
  milestones: {
    3:  { title: "Front Row", text: "A hand-drawn ticket appears in your pocket after practice: 'HINATA — ALL SHOWS — FOREVER — SEAT: NEXT TO ME.' The glitter does not wash out. You suspect this is intentional." },
    5:  { title: "Stage Lights", text: "She debuts the idol outfit at the shrine steps, spins twice, and forgets the choreography the second you clap. 'RESTARTING!' she announces, laughing far too hard to restart." },
    7:  { title: "After the Encore", text: "Behind the stage, the ponytails come down and the smile comes off like stage makeup. What's left is softer, and tired, and real. 'Only you get this channel,' she says, leaning on your shoulder. 'Backstage pass. Members: one.'" },
    10: { title: "Your Star", text: "A rooftop. One folding chair, front and center — yours. She plays 'Your Star' start to finish, voice shaking exactly twice. 'Every stage from now on,' she says after, 'I'll find your face first. That's the whole setlist plan. Forever, probably.'" },
  },
  dates: {
    festival: {
      arrive: "MY ARENA!! Okay, strategy: takoyaki, ring toss, taiyaki, FIREWORKS. Hold my hand or we WILL be separated and I WILL cry on the PA system.",
      choice: {
        prompt: "The ring-toss prize wall gleams.",
        a: { label: "Team up on ring toss", best: true, line: "You win the giant star plush together. She names it 'Us'. 'Because it took both hands,' she says, suddenly quiet. Then: 'ALSO IT'S SHINY.'" },
        b: { label: "Buy her candy apples", line: "One for each hand. She raises both overhead: 'DUAL WIELD!!' Every child at this festival now respects her." },
      },
      close: "Fireworks time! ...This is the part where I stop talking. It's the only part. Enjoy it with me?",
    },
    shrine: {
      arrive: "Kohaku-senpai's garden! SO fancy! I'm keeping my voice down. This IS my down voice. It has one volume, {pet}!",
      choice: {
        prompt: "Paper wish-strips flutter by the pond.",
        a: { label: "Write wishes together", best: true, line: "She hides hers, then trades on the count of three. Both strips say the same thing. She turns SCARLET. 'The pond is bugged!! Rigged!! ...Sync'd.'" },
        b: { label: "Read her fortune", line: "'Great luck in love,' she reads aloud, drops the paper in the koi pond, fishes it out, and later laminates it. It's on the shrine wall now." },
      },
      close: "Quiet places are okay, huh. When the company's loud enough on the inside.",
    },
    library: {
      arrive: "Shhh mode: ACTIVATED. ...I lasted nine seconds. Somebody rate my new record!! (Shiori-san please don't shelve me.)",
      choice: {
        prompt: "Shiori offers the music archive.",
        a: { label: "Find old festival songs", best: true, line: "She hums along to a century-old score, then goes still. 'Someone sang this to keep a shrine alive once. ...Guess I'm someone too.' She copies it out by hand." },
        b: { label: "Cocoa in the corner", line: "She dunks her cookie with surgical focus. 'Idol training,' she explains. 'Precision.' There is cocoa on her nose the entire time." },
      },
      close: "Books are just... concerts that whisper?! WAIT that's so good, someone write that down—",
    },
  },
  datePerfect: "On the walk home she does the tiny handhold — pinky first, checking. Then all in. 'Encore,' she explains, to no one.",
  surprise: [
    "A kid at the shrine asks for her autograph — her FIRST ever. She signs it, holds it together for eleven whole seconds, then vibrates. You are sworn in as Witness Number One.",
    "A sudden downpour cancels stall night. She turns the shrine office into a two-person festival: paper lanterns, vending-machine cocoa, a whispered setlist. 'Attendance: perfect,' she declares.",
  ],
  unlockCond: { type: "starter" },
},

/* ------------------------- YUKINE (unlockable) ------------------------- */
{
  id: "yukine",
  name: "Yukine",
  title: "the Snowlight at Your Window",
  archetype: "Dandere Snow Spirit",
  rarity: "SR",
  starter: false,
  accent: "#9fd7f0",
  accentSoft: "rgba(159,215,240,.18)",
  img: { portrait: "assets/img/yukine-portrait.png", alt: null },
  outfits: [ { id: "default", name: "First-Frost Kimono", img: "assets/img/yukine-portrait.png", lv: 1 } ],
  bio: "A snow spirit who followed the warmth of your window light through an entire winter — and was too shy to knock.",
  speech: "Soft, sparse, meaningful pauses. Says little; keeps everything.",
  favGifts: ["warm_scarf"],
  likedGifts: ["moon_mochi", "hairpin"],
  dislikedGifts: ["tea_set"],
  hook: "Frost-Flower Letters — each morning of a check-in streak, she leaves a glowing frost message on your hub screen.",
  talk: {
    low: [
      "...You noticed me. Most people just shiver and hurry on.",
      "I'm not cold. I'm... concentrated quiet. There's a difference.",
      "You may share the silence. It's warmer than it looks.",
    ],
    med: [
      "I made frost flowers on your window last night. ...You said 'pretty' out loud. I heard it. I'm still glowing.",
      "Snow muffles the world. Around you, I... don't mind hearing it again.",
      "Here. A snowflake that won't melt. It's rude to explain gifts. (It's my favorite one.)",
    ],
    high: [
      "Winter is long. It never *felt* long, until I started counting the days between your visits.",
      "Your hands are warm. ...No. Don't let go yet. The cold can wait its turn.",
      "I used to think melting was how a snow spirit ends. It isn't. It's how one begins. You taught me that. ...Don't ask for citations.",
    ],
  },
  comfort: [ "Some days I feel like snowfall no one watches. ...Today, you watched. That changes the weather in here." ],
  rare: [ "The first night I found your window, I stayed in the garden till dawn. The light went out, and I whispered 'goodnight' anyway. ...Now you know." ],
  giftReact: {
    loved: [ "You're giving *warmth*... to snow? ...It won't melt me. It'll just... stay. Like you. That's what I mean. I'm keeping it forever." ],
    liked: [ "...Thank you. I don't say much. But I keep everything." ],
    disliked: [ "It's lovely. It's also *steaming*. I'll admire it from... several feet away." ],
    neutral: [ "...For me? The snow is falling upward a little. Ignore that." ],
  },
  milestones: {
    3:  { title: "The Unmelting Snowflake", text: "She presses a single snowflake into your palm. It doesn't melt. 'It's keyed to something warm,' she says, and will not elaborate." },
    5:  { title: "Footprints, Two Sets", text: "For the first time, she walks beside you instead of drifting behind. Two sets of footprints in the frost. She keeps looking back at them and smiling." },
    10: { title: "First Snow, Kept", text: "She shows you her secret: every 'first snow' she has ever made, kept in glass spheres like tiny winters. She places a new one in your hands — inside it, two small figures under one umbrella. 'This one happened,' she says. 'Keep it where it's warm.'" },
  },
  dateLines: {
    shrine: "Snow on lantern light... I used to watch scenes like this from outside them. Being *in* one is better.",
    library: "Warm rooms used to make me anxious. This one doesn't. I'm investigating why. (It's you.)",
    festival: "So loud... stay close. Crowds part strangely around snow spirits, and I'd rather not lose the only warm thing here.",
  },
  unlockCond: { type: "streak", days: 3, label: "Reach a 3-day check-in streak" },
},

/* ------------------------- RYŪKA (unlockable) ------------------------- */
{
  id: "ryuka",
  name: "Ryūka",
  title: "Heiress of the Jade Court",
  archetype: "Regal Dragon Heiress",
  rarity: "SR",
  starter: false,
  accent: "#58c99a",
  accentSoft: "rgba(88,201,154,.18)",
  img: { portrait: "assets/img/ryuka-portrait.png", alt: null },
  outfits: [ { id: "default", name: "Jade Court Regalia", img: "assets/img/ryuka-portrait.png", lv: 1 } ],
  bio: "A dragon heiress who hoards no gold — only moments. Her treasure vault is full of afternoons with you.",
  speech: "Grand, warm-imperious, big-sister energy. Declares affection like policy.",
  favGifts: ["pearl"],
  likedGifts: ["hairpin", "old_tome"],
  dislikedGifts: ["fox_charm"],
  hook: "The Moment Vault — her card shows a treasure box that fills as your bond grows; tap it to relive a random shared memory.",
  talk: {
    low: [
      "You stand before Ryūka of the Jade Court. Bow, or wave. The wave is fine. The wave is preferred, honestly.",
      "I have inspected a thousand treasuries, yet you arrive with no tribute and I remain... intrigued. Explain yourself. Take your time.",
      "Dragons nap on their hoards. Mine is a calendar. Sit — you're improving today's value.",
    ],
    med: [
      "I added yesterday to my hoard. The part where you laughed. Prime specimen. Appraisal: priceless.",
      "A dragon's warmth is a furnace, they say. Sit closer and audit the claim.",
      "You argue with me. Openly. Do you know what courtiers would pay for that privilege? Never stop.",
    ],
    high: [
      "My vault has one rule now: nothing enters that you weren't there for. It is getting very full. I intend to make it fuller.",
      "Dragons choose ONE treasure to guard above all others. The elders expect gold. The elders will cope.",
      "Fly with me someday. Metaphorically. ...Also literally. I want to show my sky the person my heart is so loud about.",
    ],
  },
  comfort: [ "An heiress is admired, envied, obeyed... rarely *asked*. You asked. Come here — that earned you the good spot under the wing." ],
  rare: [ "My true name has seventy syllables. Family may use ten. ...I have decided you may use twelve. This is unprecedented. Do not tell the elders." ],
  giftReact: {
    loved: [ "A golden pearl — you absolute darling. It goes in the vault. Center pedestal. The crown jewels can shuffle DOWN." ],
    liked: [ "Acceptable tribu— no, that's the old script. It's lovely. *You're* lovely. Both facts are now on the record." ],
    disliked: [ "A FOX charm? To a DRAGON? ...The audacity. The sheer nerve. ...It's cute. I hate that it's cute. Fine. Vault. Bottom shelf!" ],
    neutral: [ "Logged, appraised, accepted. Value: sentimental, which is to say — the expensive kind." ],
  },
  milestones: {
    3:  { title: "Court Privileges", text: "A jade token arrives with your name carved in dragon script. 'Court access,' she explains. 'Skip the line. There is no line. The token is symbolic. Wear it anyway.'" },
    5:  { title: "The Audit", text: "She shows you the Moment Vault: shelf after shelf of glass-sealed afternoons. Every one has you in it. 'The collection has a theme,' she admits. 'The theme is not subtle.'" },
    10: { title: "One Treasure", text: "Before the assembled elders (who are three elderly turtles and a crane), she names her chosen treasure — the one a dragon guards for life. It is not in the vault. It is holding her hand. 'Motion carried,' she announces, over the crane's objection." },
  },
  dateLines: {
    shrine: "A fox's garden. Territorially awkward, aesthetically undeniable.",
    library: "Shiori guards knowledge the way we guard gold. I respect it enormously. I whispered! That WAS whispering.",
    festival: "Festival games are rigged, so I purchased the ring-toss stall. We own it now. Win freely, my dear.",
  },
  unlockCond: { type: "totalLv", lv: 6, label: "Reach 6 total Bond Levels across companions" },
},

/* ------------------------- MITSUKI (unlockable) ------------------------- */
{
  id: "mitsuki",
  name: "Mitsuki",
  title: "of the Full Moon Bakery",
  archetype: "Moon-Rabbit Pâtissière",
  rarity: "SR",
  starter: false,
  accent: "#cdb4f6",
  accentSoft: "rgba(205,180,246,.18)",
  img: { portrait: "assets/img/mitsuki-portrait.png", alt: null },
  outfits: [ { id: "default", name: "Crescent Apron", img: "assets/img/mitsuki-portrait.png", lv: 1 } ],
  bio: "A moon-rabbit pâtissière who bakes feelings into pastries — your sad days somehow always taste sweeter.",
  speech: "Sweet, flustered, recipe metaphors. Ears droop when shy, which is often.",
  favGifts: ["moon_mochi"],
  likedGifts: ["star_candy", "tea_set"],
  dislikedGifts: ["old_tome"],
  hook: "Mood Pastries — after any Comfort talk, she leaves a pastry that boosts your next mini-game score.",
  talk: {
    low: [
      "W-welcome to Full Moon Bakery! The mochi's fresh, the tea's warm, and I rehearsed this greeting eleven times!",
      "The ears? Yes, they're real. They droop when I'm shy. They are... currently very droopy.",
      "Try this! New recipe. It's called 'Nice To Meet You'. It's honey-forward. Like the sentiment!",
    ],
    med: [
      "I made your usual before you even arrived. Rabbits sense these things. (I watched the road from the window. Same thing.)",
      "This one's filled with 'glad you're here'. That's apricot, technically. But also the other thing.",
      "Moon rabbits pound mochi for the goddess. I skim a little dough for you now. Don't report me.",
    ],
    high: [
      "Every recipe I invent lately comes out tasting like 'stay'. The customers love it. The baker knows why.",
      "The moon is far and the bakery is small, and I used to mind. Then someone kept choosing the small warm place. With me in it.",
      "Here — the last bite. Rabbits don't share the last bite, {pet}. This is a historic moment. Chew accordingly.",
    ],
  },
  comfort: [ "Slow days, I wonder if the moon misses me. ...Then the bell rings, and it's you, and — honestly, the moon can visit like everyone else." ],
  rare: [ "The mooncake I won't sell? It's the first thing I ever baked on Earth. I was homesick and it came out terrible. You'd have eaten it anyway. That thought fixed a very old ache." ],
  giftReact: {
    loved: [ "You brought ME mochi?! The mochi HERSELF?! This is like giving the moon a nightlight and I LOVE IT." ],
    liked: [ "Sweet of you. Officially sweeter than my mid-tier menu. You're climbing fast." ],
    disliked: [ "A cookbook by... a FRENCH rabbit?? The rivalry is ANCIENT and I have OPINIONS. ...I've read it twice. Don't tell the moon." ],
    neutral: [ "For me? It goes on the shelf where I keep the good vanilla. Highest honor in this building." ],
  },
  milestones: {
    3:  { title: "The Usual", text: "There's a mug on her shelf now that no customer may use. It has a small embroidered charm tied to the handle — suspiciously your favorite color." },
    5:  { title: "Taste Test Privileges", text: "You are formally promoted to First Taster. The ceremony involves a paper crown, a solemn oath about honest feedback, and her laughing so hard the crown falls off." },
    10: { title: "The Homesick Mooncake", text: "She finally serves the mooncake she never sells — split in two. It tastes like a hundred years of missing home, and then, in the aftertaste, like not missing it anymore. 'Recipe's finished,' she whispers. 'It needed a second person.'" },
  },
  dateLines: {
    shrine: "Moonlight tastes different here. Rounder. Sweeter. I'm taking notes for a recipe called 'Tonight'.",
    library: "Shiori trades me books for buns. Tonight's exchange rate: one poem per pastry. I intend to overpay.",
    festival: "Festival sweets are research. The taiyaki stand fears me. The taiyaki stand is CORRECT to.",
  },
  unlockCond: { type: "minigameA", label: "Earn an A grade or better in any mini-game" },
},

/* ------------------------- AMANE (unlockable) ------------------------- */
{
  id: "amane",
  name: "Amane",
  title: "of the Rooftop Teahouse",
  archetype: "Gentle Rain Spirit",
  rarity: "SR",
  starter: false,
  accent: "#7fc9c0",
  accentSoft: "rgba(127,201,192,.18)",
  img: { portrait: "assets/img/amane-portrait.png", alt: null },
  outfits: [ { id: "default", name: "Silver-Thread Yukata", img: "assets/img/amane-portrait.png", lv: 1 } ],
  bio: "A gentle rain spirit who keeps a rooftop teahouse — where she's happy, sunshowers follow.",
  speech: "Hushed, unhurried, weather metaphors. Comfort like warm rain.",
  favGifts: ["umbrella"],
  likedGifts: ["tea_set", "sheet_music"],
  dislikedGifts: ["popper"],
  hook: "Sunshower Blessing — the daily check-in after a date with her rains bonus petals.",
  talk: {
    low: [
      "Come in out of the rain. ...It follows me, I'm afraid. It means well.",
      "Tea's already poured. Rain spirits know when company's coming. The puddles gossip.",
      "You don't mind the sound? Most find it dreary. I find it's just the sky thinking out loud.",
    ],
    med: [
      "The rain fell softer when you smiled just now. It takes cues from me. Embarrassing, honestly.",
      "I saved you the veranda seat. Best view of the weather I make when I'm content. Today: silver drizzle, occasional sunbeam.",
      "People run through rain to get somewhere dry. You sat down in it, next to me. I think about that more than I let on.",
    ],
    high: [
      "Do you see? Sun and rain at once — a sunshower. That's not weather, {pet}. That's a confession, in my language.",
      "A century of rooftops taught me every kind of rain. You taught me the kind I'd stand in forever. It's this one.",
      "When you leave, I keep it drizzling until you're home dry. A rain spirit's escort. ...Also an excuse to watch you a little longer.",
    ],
  },
  comfort: [ "Some rains are old grief just... circulating. Mine included. Sit. Listen with me until it's just water again." ],
  rare: [ "The night my teahouse stood empty for the last time — before you found it — I nearly let the rain carry me back up for good. The kettle you asked me to refill? It's why there's still a me here to pour it." ],
  giftReact: {
    loved: [ "A paper umbrella... so I can walk *beside* someone, instead of being the weather over them. You understand me frighteningly well." ],
    liked: [ "Warm. Thank you. The drizzle just turned silver — that's the good one." ],
    disliked: [ "It... POPS?? The rain is startled. I am startled. We'll try it once. ONCE." ],
    neutral: [ "For me? Listen — the rain's gone all soft. That's a thank-you, in our house." ],
  },
  milestones: {
    3:  { title: "The Veranda Seat", text: "A second cushion appears on the veranda, in your favorite color, angled toward the best of her weather. It is never moved, and never offered to anyone else." },
    5:  { title: "Sunshower", text: "Mid-conversation, the rain goes golden. Sun and drizzle at once. She stares at it, then at you, then pours the tea very fast with pink ears. Neither of you comments. Both of you know." },
    10: { title: "The Weather Between Us", text: "She takes you above the clouds where the rain is born, and shows you a small, stubborn patch of sky she has kept clear for a hundred years. 'I was saving it,' she says, 'for whoever made the ground worth standing on.' She hands you the umbrella. You won't need it." },
  },
  dateLines: {
    shrine: "Rain on the koi pond — a duet. The garden and I go way back.",
    library: "Books and rain — company that asks for nothing. Adding you makes it a perfect three.",
    festival: "I'll hold the weather clear till the last firework. My gift to the stalls. And to you.",
  },
  unlockCond: { type: "days", days: 5, label: "Visit Lumina on 5 different days" },
},

/* ------------------------- CAMELLIA (unlockable) ------------------------- */
{
  id: "camellia",
  name: "Camellia",
  title: "Duchess of the Nocturne Salon",
  archetype: "Elegant Velvet Duchess",
  rarity: "SR",
  starter: false,
  accent: "#c987b0",
  accentSoft: "rgba(201,135,176,.18)",
  img: { portrait: "assets/img/camellia-portrait.jpg", alt: null },
  outfits: [ { id: "default", name: "Gilded Lace Evening Gown", img: "assets/img/camellia-portrait.jpg", lv: 1 } ],
  bio: "A duchess of the velvet salon who has hosted a thousand soirées — and decided you're the first guest she'd rather spoil than impress.",
  speech: "Purring, gracious, 'darling'. Hospitality as a love language, aimed — for once — outward.",
  favGifts: ["tea_set"],
  likedGifts: ["fan_letter", "pearl"],
  dislikedGifts: ["moon_mochi"],
  hook: "Salon Night — reaching Bond 4 with her and any two others unlocks the Nocturne Salon group memory.",
  talk: {
    low: [
      "Enter, darling. Shoes off, worries off — salon rules. Both hooks are by the door.",
      "You have the look of someone who takes care of everyone. Sit. Tonight, the service flows the other way.",
      "The tea is Ceylon, the cushions are goose-down, and the standards are... suspended, for you. Relax *properly*.",
    ],
    med: [
      "I've hosted kings who bored me by the second course. You've had my attention since the door.",
      "Closer, darling. The chaise seats two. It was purchased with intent.",
      "I noticed you flinch when spoiled. We'll be working on that. Lesson one: accept the good chair.",
    ],
    high: [
      "A hostess reads every guest, love. You, I stopped reading long ago. Now I simply... enjoy the book.",
      "All my velvet years, I set tables to be admired. Setting one for two — for you — finally feels like mine.",
      "Your hands. Give them here. A duchess kisses the hand of exactly one person per century. The ledger has been waiting on you.",
    ],
  },
  comfort: [ "Charm is a lovely dress that gets heavy by evening, darling. With you, I take it off and I'm still... enough. That's your doing." ],
  rare: [ "The salon has a hundred chairs, and for fifty years, one occupant after midnight. I'd stopped noticing. Then someone's coat on the second hook made the whole room look furnished." ],
  giftReact: {
    loved: [ "Darling. You brought tea... to spoil the *hostess*. The scandal. The *delight*. Sit — tonight I teach you the proper pour, hands over hands." ],
    liked: [ "Exquisite taste. I'd expect nothing less from my favorite guest." ],
    disliked: [ "Sticky rice... near the VELVET, darling?? Kitchen. Now. We eat it over the marble counter like fugitives." ],
    neutral: [ "Accepted with honors, love. It will be displayed where guests can envy it." ],
  },
  milestones: {
    3:  { title: "The Second Hook", text: "A brass coat hook is installed by the salon door at exactly your height. The engraving plate beneath it is blank. 'It isn't,' she corrects, sipping her tea. 'It says *taken*.'" },
    5:  { title: "Off Duty", text: "For the first time, she lets you pour. Her hands hover — a duchess's reflex — then fold in her lap. The tea is over-steeped and slightly wrong. She calls it the best cup of the century, and means it." },
    10: { title: "The Hundredth Chair", text: "She hosts one final grand soirée — and spends it entirely in the kitchen with you, eating cake straight from the tin while the nobility mingles unsupervised. 'The salon can charm itself tonight,' she says, offering you the fork. 'I'm off duty. Permanently. Where you're concerned.'" },
  },
  dateLines: {
    shrine: "Moss and moonlight — nature's velvet. I approve enormously, darling.",
    library: "A library café — civilized. Shiori and I trade rare teas. Tonight I trade nothing; I'm off duty.",
    festival: "Street food, love? ...One bite. ...Give me the entire skewer and tell NO ONE.",
  },
  unlockCond: { type: "gifts", count: 10, label: "Give 10 gifts (any companions)" },
},

/* ------------------------- SEREN (legendary) ------------------------- */
{
  id: "seren",
  name: "Seren",
  title: "the Starweaver",
  archetype: "Celestial Weaver of Bonds",
  rarity: "SSR",
  starter: false,
  legendary: true,
  accent: "#a58cf2",
  accentSoft: "rgba(165,140,242,.2)",
  img: { portrait: "assets/img/seren-portrait.jpg", alt: null },
  outfits: [ { id: "default", name: "Loom of the Night Sky", img: "assets/img/seren-portrait.jpg", lv: 1 } ],
  bio: "The Starweaver who braids the red threads between hearts. She wove yours long ago — and has been quietly proud of her work ever since. She is not supposed to come down here. She came down here.",
  speech: "Serene, knowing, cosmic-warm. Speaks like someone who has read the ending and loves it anyway.",
  favGifts: ["hairpin"],
  likedGifts: ["star_candy", "old_tome"],
  dislikedGifts: [],
  hook: "Thread-Sight — once unlocked, she reveals one hidden 'fate line' from every other companion.",
  talk: {
    low: [
      "So we finally meet on your side of the loom. Hello, dear one. I've known your thread a long while.",
      "Every bond in this little world passes through my hands. Yours kept glowing. Professionally irritating. Personally lovely.",
      "Ask your questions. The stars are patient, and tonight, so am I.",
    ],
    med: [
      "I wove threads for you toward a fox, a librarian, a little star. But this thread — mine — I never planned. Threads do laugh at their weavers.",
      "You tend every bond so carefully. Who tends the gardener? ...There it is. That's the question I came down to ask.",
      "Constellations are just gossip I haven't corrected. The newest one is about you. I let that one stay.",
    ],
    high: [
      "I have watched ten thousand loves from above, dear one. Yours is the first I wanted to stand inside of.",
      "A weaver must never knot her own thread to a mortal's. It is the first law. ...Watch me.",
      "When this sky forgets every name in it, the loom will still hold one stitch I refuse to unpick. You know its color. You're holding my hand around it.",
    ],
  },
  comfort: [ "Even a starweaver drops a thread some nights. You picked mine up without being asked. The constellations took notes." ],
  rare: [ "The night you first opened this little world of bonds — I felt the loom shiver. 'Ah,' I thought. 'There's the one.' I have never once been wrong. I am delighted I wasn't wrong about being wrong." ],
  giftReact: {
    loved: [ "An amber pin — a small sun, for my hair. The stars will be jealous. Good. They've had my whole attention for eons; it's someone else's turn." ],
    liked: [ "Woven with thought — I can see the intent in the weft. Thank you, dear one." ],
    disliked: [],
    neutral: [ "Everything given kindly has a bright thread in it. This one's lovely. I'm keeping the thread, too." ],
  },
  milestones: {
    3:  { title: "The Loom, Shown", text: "She unrolls the night sky like fabric and shows you the loom — every bond you've built, glowing threads of amber, violet, rose. Yours is the warp holding all of them. 'You thought you were the guest here,' she smiles. 'You're the loom.'" },
    5:  { title: "The Unplanned Thread", text: "One thread on the loom runs against the grain of all the others — newer, brighter, unmistakably hers, unmistakably toward you. 'I audited it twice,' she says. 'It refuses to be a clerical error.'" },
    10: { title: "The First Law", text: "High above the sleeping world, she takes her own silver thread — the one no weaver may tie — and knots it, deliberately and forever, to yours. The knot becomes a small star. Astronomers will find it eventually. She has already named it after tonight." },
  },
  dateLines: {
    shrine: "Kohaku's lanterns, seen from above, are one small constellation. From here — much better resolution.",
    library: "Shiori shelves finished stories. I deliver them. Tonight I'm off the clock, reading yours over your shoulder.",
    festival: "Fireworks are mortals answering the stars. The stars adore it. So do I.",
  },
  unlockCond: { type: "allStarters", lv: 5, label: "Reach Bond Level 5 with all three starters" },
},
];

/* Special group memory (uses the provided trio art) */
const SPECIAL_MEMORIES = [
  {
    id: "nocturne_salon",
    title: "The Nocturne Salon",
    img: "assets/img/sisters-salon.jpg",
    cond: { type: "salon" }, // Camellia + any 2 others at Bond Lv 4
    text: "Camellia throws the salon open for one candlelit evening — no kings, no courtiers, just the companions who matter, gowned and laughing under the chandeliers. Someone puts the wrong record on. Nobody fixes it. You are toasted, teased, and — around midnight, by unanimous vote — declared the salon's permanent guest of honor.",
  },
];

/* Mini-game definitions (logic in game.js) */
const MINIGAMES = [
  { id: "tea",    name: "Rhythm Tea Ceremony", icon: "🍵", blurb: "Pour with grace — hit the golden moment eight times." },
  { id: "pairs",  name: "Cozy Puzzle Date",    icon: "🧩", blurb: "Match the keepsake pairs before the candle burns low." },
  { id: "stroll", name: "Starlit Stroll",      icon: "🌠", blurb: "A tiny adventure of choices under the night sky." },
];
