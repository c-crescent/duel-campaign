// All campaign content. Edit this file, then run `npm run data`.
// Decks are card names; the build checks that every card exists and is within limits.
export const starters = ["Starter Deck: Yugi", "Starter Deck: Kaiba", "Starter Deck: Joey", "Starter Deck: Pegasus",
  "Starter Deck: Yugi Evolution", "Starter Deck: Kaiba Evolution"];

// The structure decks a new campaign may start with instead, by code (structure-decks.mjs): those of 2005, the first
// year. Later decks would outclass the first opponents, and are sold in the shop as checkpoints are beaten.
export const openingStructures = ["SD1", "SD2", "SD3", "SD4", "SD5"];

// Shown on the deck choice screen. From `npm test`, which plays every starter against every other, and the opening
// structure decks against the starters.
export const strengths = { "Starter Deck: Yugi": "Medium", "Starter Deck: Kaiba": "Medium", "Starter Deck: Joey": "Medium", "Starter Deck: Pegasus": "Low",
  "Starter Deck: Yugi Evolution": "High", "Starter Deck: Kaiba Evolution": "High",
  "Structure Deck: Dragon's Roar": "Medium", "Structure Deck: Zombie Madness": "High", "Structure Deck: Blaze of Destruction": "Medium",
  "Structure Deck: Fury from the Deep": "High", "Structure Deck: Warrior's Triumph": "High" };

// The photo of each booster pack and starter deck: its TCGplayer product number, looked up through tcgcsv.com.
export const productArt = {
  LOB: 181264, MRD: 173429, MRL: 131075, PSV: 131078, LON: 215261, LOD: 131079, PGD: 216728,
  MFC: 173420, DCR: 181269, IOC: 173415, AST: 216726, SOD: 216737, RDS: 131083, FET: 216719,
  TLM: 158801, CRV: 216829, EEN: 27416, SOI: 173406, EOJ: 173411, POTD: 27413, CDIP: 27412,
  STON: 27411, FOTB: 189796, TAEV: 27409, GLAS: 27408, PTDN: 27407, LODT: 27406,
  TDGS: 131691, CSOC: 270769, CRMS: 29069, RGBT: 31945, ANPR: 33245, SOVR: 33738, ABPF: 34605,
  TSHD: 35088, DREV: 35854, STBL: 38635, STOR: 39329, EXVC: 46796,
  "Starter Deck: Yugi": 153326, "Starter Deck: Kaiba": 153329, "Starter Deck: Joey": 153334, "Starter Deck: Pegasus": 153335,
  "Starter Deck: Yugi Evolution": 212811, "Starter Deck: Kaiba Evolution": 212808,
};

// Photos with a white border, which the game cuts off: [width, height, left, top, right, bottom] in the photo's pixels.
export const photoCrops = {
  LOB: [260, 338, 33, 2, 34, 2], MRD: [260, 445, 1, 0, 0, 0], MRL: [259, 450, 2, 1, 2, 2],
  LON: [300, 480, 14, 6, 18, 5], MFC: [200, 273, 24, 1, 24, 2], DCR: [350, 350, 79, 16, 79, 17],
  AST: [400, 687, 15, 14, 13, 9], SOD: [400, 714, 11, 9, 8, 6], RDS: [209, 250, 31, 4, 34, 1],
  TLM: [400, 708, 11, 14, 11, 10], EEN: [400, 456, 73, 9, 70, 5], EOJ: [252, 390, 26, 9, 21, 6],
  POTD: [300, 498, 5, 8, 11, 6], STON: [200, 328, 22, 20, 21, 20], TAEV: [200, 318, 17, 14, 17, 14],
  GLAS: [400, 728, 0, 0, 0, 4], LODT: [400, 400, 84, 0, 84, 0], CRMS: [245, 420, 1, 1, 1, 2],
  ANPR: [284, 504, 1, 1, 2, 2], SOVR: [400, 743, 1, 0, 4, 0], TSHD: [282, 500, 4, 1, 6, 1],
  DREV: [400, 730, 1, 0, 0, 1], STBL: [400, 704, 4, 4, 4, 4], STOR: [400, 634, 28, 7, 17, 4],
  EXVC: [400, 702, 9, 8, 8, 6],
  "Starter Deck: Yugi": [400, 579, 12, 8, 11, 7],
  "Starter Deck: Yugi Evolution": [200, 300, 26, 21, 28, 38],
  "Starter Deck: Kaiba Evolution": [400, 573, 23, 11, 19, 13],
  // Structure decks, by code (structure-decks.mjs).
  SD1: [400, 605, 17, 16, 17, 18], SD2: [280, 450, 4, 5, 2, 6], SD3: [400, 454, 63, 4, 55, 5], SD4: [400, 578, 18, 17, 18, 18],
  SD5: [400, 710, 0, 56, 5, 63], SD6: [400, 584, 22, 18, 19, 15], SD8: [377, 564, 20, 18, 22, 29], SD09: [281, 450, 3, 4, 8, 4],
  SD10: [355, 548, 25, 25, 25, 26], SDZW: [296, 467, 26, 27, 26, 31], SDSC: [366, 640, 4, 3, 5, 3], SDWS: [300, 492, 4, 2, 5, 5],
  SDMM: [400, 407, 64, 0, 67, 1], SDMA: [229, 359, 4, 5, 5, 8], SDDL: [400, 619, 18, 17, 18, 18], SDLS: [236, 400, 6, 13, 6, 10],
};

// Given for finishing the campaign. The one card in the game that isn't in card-pool.csv.
export const reward = { passcode: 75326861, name: "Dark Highlander", era: 3, print: "YF01-EN001" };

// Cards that have been another version, under another number, since a release. A save that holds an old number gets the
// new one, so nobody loses a card. These three moved to era 1, which plays the 2005 version.
export const oldNumbers = { "Aqua Chorus": 95132338, "Metalmorph": 511006005, "Toon Gemini Elf": 42386471 };

// `after`: how many different opponents must be beaten before the pack is sold.
export const packs = [
  { set: "Legend of Blue Eyes White Dragon", code: "LOB", after: 0, era: 1 },
  { set: "Metal Raiders", code: "MRD", after: 1, era: 1 },
  { set: "Magic Ruler", code: "MRL", after: 2, era: 1 },
  { set: "Pharaoh's Servant", code: "PSV", after: 3, era: 1 },
  { set: "Labyrinth of Nightmare", code: "LON", after: 5, era: 1 },
  { set: "Legacy of Darkness", code: "LOD", after: 5, era: 1 },
  { set: "Pharaonic Guardian", code: "PGD", after: 7, era: 1 },
  { set: "Magician's Force", code: "MFC", after: 7, era: 1 },
  { set: "Dark Crisis", code: "DCR", after: 9, era: 1 },
  { set: "Invasion of Chaos", code: "IOC", after: 10, era: 1 },
  { set: "Ancient Sanctuary", code: "AST", after: 10, era: 1 },
  { set: "Soul of the Duelist", code: "SOD", after: 10, era: 1 },
  { set: "Rise of Destiny", code: "RDS", after: 12, era: 1 },
  { set: "Flaming Eternity", code: "FET", after: 12, era: 1 },
  { set: "The Lost Millennium", code: "TLM", after: 15, era: 2 },
  { set: "Cybernetic Revolution", code: "CRV", after: 15, era: 2 },
  { set: "Elemental Energy", code: "EEN", after: 16, era: 2 },
  { set: "Shadow of Infinity", code: "SOI", after: 16, era: 2 },
  { set: "Enemy of Justice", code: "EOJ", after: 18, era: 2 },
  { set: "Power of the Duelist", code: "POTD", after: 20, era: 2 },
  { set: "Cyberdark Impact", code: "CDIP", after: 20, era: 2 },
  { set: "Strike of Neos", code: "STON", after: 22, era: 2 },
  { set: "Force of the Breaker", code: "FOTB", after: 22, era: 2 },
  { set: "Tactical Evolution", code: "TAEV", after: 23, era: 2 },
  { set: "Gladiator's Assault", code: "GLAS", after: 25, era: 2 },
  { set: "Phantom Darkness", code: "PTDN", after: 25, era: 2 },
  { set: "Light of Destruction", code: "LODT", after: 27, era: 2 },
  { set: "The Duelist Genesis", code: "TDGS", after: 30, era: 3 },
  { set: "Crossroads of Chaos", code: "CSOC", after: 30, era: 3 },
  { set: "Crimson Crisis", code: "CRMS", after: 32, era: 3 },
  { set: "Raging Battle", code: "RGBT", after: 32, era: 3 },
  { set: "Ancient Prophecy", code: "ANPR", after: 35, era: 3 },
  { set: "Stardust Overdrive", code: "SOVR", after: 35, era: 3 },
  { set: "Absolute Powerforce", code: "ABPF", after: 37, era: 3 },
  { set: "The Shining Darkness", code: "TSHD", after: 37, era: 3 },
  { set: "Duelist Revolution", code: "DREV", after: 40, era: 3 },
  { set: "Starstrike Blast", code: "STBL", after: 40, era: 3 },
  { set: "Storm of Ragnarok", code: "STOR", after: 42, era: 3 },
  { set: "Extreme Victory", code: "EXVC", after: 42, era: 3 },
];

// Each era has three checkpoints of five opponents, and the fifth is its boss. `era` and `checkpoint` (both 1 to 3) say
// where an opponent stands; the ban list and the opponent screen go by them. `tier` orders them: a tier opens once the
// ones before it are beaten. A deck before a boss uses no card from a later checkpoint's boosters. The last opponent
// ends the campaign. Strength comes from the deck lists alone. `bestOf: 3` makes a boss: beaten over a match. It may
// hold a `side` deck, and a `swap` it makes from the second game on.
export const opponents = [
  // Duel Monsters, checkpoint 1
  { id: "pim", name: "Pim", place: "The newsstand", era: 1, checkpoint: 1, tier: 1, first: 700, repeat: 700,
    line: "I read every rulebook we sell. Well, the first pages.",
    deck: `3 Skull Red Bird|3 Uraby|2 Hitotsu-Me Giant|3 Beaver Warrior|2 Celtic Guardian|2 Mammoth Graveyard|3 Tyhone|2 Kurama|2 Armored Starfish|2 Lesser Dragon|2 Turtle Tiger
      |1 Misairuzame|2 Mountain|2 Hinotama|1 Fissure|1 Legendary Sword|2 Trap Hole|2 La Jinn the Mystical Genie of the Lamp|1 Battle Ox|1 Silver Fang|1 Red Medicine` },
  { id: "bramble", name: "Bramble", place: "The overgrown park", era: 1, checkpoint: 1, tier: 1, first: 700, repeat: 700,
    line: "Mind where you step. Some of these are mine.",
    deck: `3 Girochin Kuwagata|2 Flying Kamakiri #2|3 Flying Kamakiri #1|3 Killer Needle|2 Insect Soldiers of the Sky|2 Kumootoko|2 Jirai Gumo|2 Man-Eater Bug|1 Hunter Spider
      |3 Basic Insect|3 Forest|2 Laser Cannon Armor|1 Insect Barrier|2 Waboku|3 Petit Moth|2 Red Medicine|2 Leghul|2 Bladefly` },
  { id: "vesper", name: "Vesper", place: "The clock tower", era: 1, checkpoint: 1, tier: 2, first: 700, repeat: 700,
    line: "You climbed all those stairs to lose?",
    deck: `3 Harpie Lady|2 Harpie Lady Sisters|2 Blue-Winged Crown|3 Sky Scout|2 Skull Red Bird|3 Whiptail Crow|1 Hayabusa Knight|1 Sonic Bird|3 Flying Kamakiri #1|1 Sangan
      |2 Elegant Egotist|2 Mountain|2 Rising Air Current|1 Mystical Space Typhoon|1 Heavy Storm|1 Pot of Greed|1 Raigeki|2 Rush Recklessly|1 Mirror Force|1 Call of the Haunted
      |1 Magic Jammer|2 Niwatori|2 Polymerization`,
    extra: "2 Punished Eagle" },
  { id: "cog", name: "Professor Cog", place: "The tram depot", era: 1, checkpoint: 1, tier: 2, first: 700, repeat: 700,
    line: "I have calculated your odds. I'll be kind and keep them to myself.",
    deck: `3 Oni Tank T-34|3 Overdrive|2 Gradius|2 Cannon Soldier|1 Jinzo|3 Giga-Tech Wolf|1 Slot Machine|1 Barrel Dragon|1 Launcher Spider|2 Gearfried the Iron Knight
      |2 Goblin Attack Force|1 Sangan|1 Limiter Removal|3 Machine Conversion Factory|1 Pot of Greed|1 Mystical Space Typhoon|1 Premature Burial|1 Nobleman of Crossout
      |1 Call of the Haunted|2 Trap Hole|2 Polymerization|3 Giant Soldier of Stone|2 Kojikocy`,
    extra: "2 Labyrinth Tank" },
  { id: "ovid", name: "Ovid", place: "The bakery, before dawn", era: 1, checkpoint: 1, tier: 3, bestOf: 3, first: 3000, repeat: 700,
    line: "Been up since three. So have they.",
    deck: `1 Cyber Jar|1 Hayabusa Knight|3 Summoned Skull|3 Magician of Faith|1 Sangan|3 7 Colored Fish|1 La Jinn the Mystical Genie of the Lamp|2 Man-Eater Bug|2 Wall of Illusion
      |2 Mask of Darkness|1 Witch of the Black Forest|1 Blue-Eyes White Dragon|1 Maha Vailo|1 Change of Heart|1 Monster Reborn|3 Malevolent Nuzzler|1 Heavy Storm
      |2 Tribute to The Doomed|1 Pot of Greed|2 Fissure|1 Dark Hole|1 The Forceful Sentry|1 Swords of Revealing Light|3 Trap Hole|1 Ceasefire|2 Waboku|1 Magic Jammer
      |1 Magic Drain|1 Solemn Judgment`,
    side: "1 Raigeki|1 Snatch Steal|1 Mirror Force|2 La Jinn the Mystical Genie of the Lamp",
    swap: { out: "1 Ceasefire|1 Magic Drain|1 Blue-Eyes White Dragon|2 Mask of Darkness", in: "1 Raigeki|1 Snatch Steal|1 Mirror Force|2 La Jinn the Mystical Genie of the Lamp" } },
  // Duel Monsters, checkpoint 2
  { id: "bex", name: "Ferrywoman Bex", place: "The last ferry", era: 1, checkpoint: 2, tier: 4, first: 700, repeat: 700,
    line: "Fare first. The river doesn't give change.",
    deck: `3 Mother Grizzly|2 7 Colored Fish|3 Gagagigo|2 Yomi Ship|2 The Legendary Fisherman|1 Sangan|1 Breaker the Magical Warrior|1 Tribe-Infecting Virus|3 A Legendary Ocean
      |1 Pot of Greed|1 Mystical Space Typhoon|1 Heavy Storm|2 Sakuretsu Armor|1 Mirror Force|1 Torrential Tribute|1 Ring of Destruction|1 Gravity Bind|1 Waboku
      |2 Bottomless Trap Hole|2 Amphibian Beast|2 High Tide Gyojin|2 Great White|2 Dust Tornado|1 Fissure|1 Tribute to The Doomed` },
  { id: "anwen", name: "Keeper Anwen", place: "The lighthouse", era: 1, checkpoint: 2, tier: 4, first: 700, repeat: 700,
    line: "The light goes round. Sooner or later it finds you.",
    deck: `3 Shining Angel|3 Mystic Tomato|1 D.D. Warrior Lady|1 Spirit Reaper|2 Magician of Faith|1 Breaker the Magical Warrior|1 Sangan|1 Jinzo|2 Asura Priest|1 Exiled Force
      |1 Pot of Greed|1 Graceful Charity|1 Delinquent Duo|1 Snatch Steal|1 Premature Burial|1 Heavy Storm|1 Mystical Space Typhoon|2 Book of Moon|1 Mirror Force
      |1 Ring of Destruction|1 Torrential Tribute|1 Call of the Haunted|2 Sakuretsu Armor|2 Bottomless Trap Hole|1 Reflect Bounder|1 Gemini Elf|2 Neo the Magic Swordsman
      |1 Airknight Parshath|2 Nobleman of Crossout` },
  { id: "sable", name: "Sable", place: "The shuttered clinic", era: 1, checkpoint: 2, tier: 5, first: 700, repeat: 700,
    line: "Hold still. Dragons can smell movement.",
    deck: `1 Twin-Headed Behemoth|1 Red-Eyes Black Dragon|2 Kaiser Glider|3 Spear Dragon|3 Luster Dragon|1 Tyrant Dragon|1 Sangan|2 Stamping Destruction|1 Pot of Greed
      |1 Graceful Charity|1 Monster Reborn|1 Snatch Steal|1 Heavy Storm|1 Mystical Space Typhoon|1 Mirror Force|1 Ring of Destruction|2 Sakuretsu Armor|1 Torrential Tribute
      |3 Blackland Fire Dragon|2 Koumori Dragon|1 Curse of Dragon|2 Lord of D.|2 The Flute of Summoning Dragon|2 Bottomless Trap Hole|2 Dust Tornado|1 Nobleman of Crossout` },
  { id: "quill", name: "Quill", place: "The reading room", era: 1, checkpoint: 2, tier: 5, first: 700, repeat: 700,
    line: "Quietly, please. You may lose as loudly as you like outside.",
    deck: `1 Jinzo|3 Magician of Faith|2 Spirit Reaper|3 Mystic Tomato|1 Cyber Jar|1 Breaker the Magical Warrior|1 Sangan|1 D.D. Warrior Lady|1 Exiled Force|2 Soul Exchange
      |1 Pot of Greed|1 Graceful Charity|1 Delinquent Duo|1 Snatch Steal|1 Premature Burial|1 Heavy Storm|1 Mystical Space Typhoon|2 Nobleman of Crossout|2 Scapegoat
      |1 Mirror Force|1 Ring of Destruction|1 Torrential Tribute|1 Call of the Haunted|2 Sakuretsu Armor|1 Dust Tornado|2 Summoned Skull|1 Airknight Parshath|3 Gemini Elf` },
  { id: "oriel", name: "Madame Oriel", place: "The little theatre", era: 1, checkpoint: 2, tier: 6, bestOf: 3, first: 3000, repeat: 700,
    line: "Watch the hand, darling. No, the other one.",
    deck: `1 Sangan|1 Witch of the Black Forest|1 Jinzo|3 Gemini Elf|3 Mystic Tomato|2 Don Zaloog|1 Kycoo the Ghost Destroyer|1 Sinister Serpent|1 Magician of Faith|1 Yata-Garasu
      |1 Fiber Jar|1 Raigeki|1 Dark Hole|1 Change of Heart|1 Snatch Steal|1 Nobleman of Crossout|1 Heavy Storm|1 Harpie's Feather Duster|3 Mystical Space Typhoon|1 Pot of Greed
      |1 Graceful Charity|1 Delinquent Duo|1 Confiscation|1 The Forceful Sentry|1 Mirage of Nightmare|1 Monster Reborn|1 Premature Burial|1 Imperial Order|1 Call of the Haunted
      |1 Ring of Destruction|1 Mirror Force|3 Drop Off`,
    side: "3 Electric Snake|1 Exiled Force|1 White Magical Hat|1 Kycoo the Ghost Destroyer|1 Airknight Parshath|1 Painful Choice|1 Scapegoat|3 Book of Moon|2 Torrential Tribute",
    swap: { out: "2 Drop Off|1 Magician of Faith|1 Imperial Order", in: "2 Torrential Tribute|1 Exiled Force|1 Airknight Parshath" } },
  // Duel Monsters, checkpoint 3
  { id: "ilse", name: "Doctor Ilse", place: "The observatory", era: 1, checkpoint: 3, tier: 7, first: 700, repeat: 700,
    line: "I have seen how this ends. It is quite small from up here.",
    deck: `3 Mystic Tomato|2 Newdoria|2 Don Zaloog|1 Dark Necrofear|2 Kycoo the Ghost Destroyer|3 Gemini Elf|1 Jinzo|2 Summoned Skull|2 Spirit Reaper|1 Dark Ruler Ha Des
      |2 Nobleman of Crossout|1 Snatch Steal|1 Pot of Greed|2 Smashing Ground|2 Bottomless Trap Hole|1 Ring of Destruction|3 Sakuretsu Armor|1 Torrential Tribute|1 Dust Tornado
      |3 Fissure|1 Mystical Space Typhoon|1 Archfiend Soldier|2 Book of Moon` },
  { id: "rook", name: "Rook", place: "The night foundry", era: 1, checkpoint: 3, tier: 7, first: 700, repeat: 700,
    line: "Nothing in my furnace stays gone.",
    deck: `3 Pyramid Turtle|1 Vampire Lord|2 Ryu Kokki|2 Spirit Reaper|2 Regenerating Mummy|3 Dragon Zombie|3 Armored Zombie|1 Despair from the Dark|1 Breaker the Magical Warrior
      |2 Book of Life|2 Call of the Mummy|1 Pot of Greed|1 Premature Burial|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|2 Book of Moon|1 Call of the Haunted
      |3 Sakuretsu Armor|1 Torrential Tribute|1 Dust Tornado|2 Fissure|2 Gemini Elf` },
  { id: "juggler", name: "The Juggler", place: "The closed fairground", era: 1, checkpoint: 3, tier: 8, first: 700, repeat: 700,
    line: "Three in the air. Catch whichever burns least.",
    deck: `3 Des Koala|3 Stealth Bird|2 Lava Golem|2 Princess of Tsurugi|3 Giant Germ|2 Spirit Reaper|2 Nimble Momonga|1 Magician of Faith|2 Wave-Motion Cannon|2 Level Limit - Area B
      |1 Messenger of Peace|2 Ookazi|1 Swords of Revealing Light|1 Pot of Greed|3 Secret Barrel|3 Just Desserts|1 Gravity Bind|1 Ring of Destruction|2 Ojama Trio|1 Magic Cylinder
      |1 Fissure|1 Gemini Elf` },
  { id: "curator", name: "The Curator", place: "The museum, after hours", era: 1, checkpoint: 3, tier: 8, first: 700, repeat: 700,
    line: "Every card in this building was won. Yours will look well by the window.",
    deck: `3 La Jinn the Mystical Genie of the Lamp|2 Gearfried the Iron Knight|2 Goblin Attack Force|2 Summoned Skull|1 Jinzo|3 Mystic Tomato|2 Magician of Faith|1 Man-Eater Bug
      |1 Wall of Illusion|1 Pot of Greed|1 Snatch Steal|1 Premature Burial|1 Mystical Space Typhoon|1 Heavy Storm|2 Nobleman of Crossout|1 Axe of Despair
      |1 Swords of Revealing Light|1 Call of the Haunted|1 Magic Jammer|2 Trap Hole|2 Dust Tornado|2 Gemini Elf|3 Fissure|2 Book of Moon|1 Sakuretsu Armor` },
  { id: "founder", name: "The Founder", place: "The museum's locked wing", era: 1, checkpoint: 3, tier: 9,
    end: "That is where it began. It did not end there. Go and see what came next.", bestOf: 3, first: 3000, repeat: 700,
    line: "I printed the first card in this city. Show me what became of it.",
    deck: `1 Black Luster Soldier - Envoy of the Beginning|2 Blade Knight|1 Breaker the Magical Warrior|3 D.D. Assailant|3 D.D. Warrior Lady|1 Fiber Jar|2 Kycoo the Ghost Destroyer
      |1 Magical Scientist|1 Sinister Serpent|1 Tribe-Infecting Virus|1 Emergency Provisions|3 Enemy Controller|1 Heavy Storm|1 Mirage of Nightmare|1 Mystical Space Typhoon
      |1 Painful Choice|1 Pot of Greed|1 Premature Burial|2 Reinforcement of the Army|3 Scapegoat|2 Smashing Ground|1 Snatch Steal|1 Bottomless Trap Hole|1 Ring of Destruction
      |3 Sakuretsu Armor|1 Torrential Tribute`,
    side: "1 Jinzo|1 Cipher Soldier|1 Confiscation|2 Giant Trunade|2 Nobleman of Crossout|1 The Forceful Sentry|1 Ceasefire|3 Dust Tornado|2 Hallowed Life Barrier|1 Pikeru's Circle of Enchantment",
    swap: { out: "1 Emergency Provisions|1 Magical Scientist|1 Mirage of Nightmare", in: "1 Jinzo|2 Nobleman of Crossout" } },
  // GX, checkpoint 1
  { id: "otto", name: "Otto", place: "The pig market", era: 2, checkpoint: 1, tier: 10, first: 1000, repeat: 1000,
    line: "Don't laugh. There are three of them and one of you.",
    deck: `3 Ojama Green|3 Ojama Yellow|3 Ojama Black|3 V-Tiger Jet|3 W-Wing Catapult|3 X-Head Cannon|2 Y-Dragon Head|2 Z-Metal Tank|1 Sangan|3 Polymerization
      |3 Ojama Delta Hurricane!!|2 Ojamagic|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|1 Fissure`,
    extra: `2 Ojama King|2 VW-Tiger Catapult|2 XY-Dragon Cannon|2 XYZ-Dragon Cannon` },
  { id: "nell", name: "Nell", place: "The comic shop", era: 2, checkpoint: 1, tier: 10, first: 1000, repeat: 1000,
    line: "Every hero needs a first issue.",
    deck: `3 Elemental HERO Avian|3 Elemental HERO Burstinatrix|2 Elemental HERO Clayman|3 Elemental HERO Sparkman|2 Elemental HERO Bladedge|2 Wroughtweiler
      |1 Elemental HERO Bubbleman|1 Sangan|1 Breaker the Magical Warrior|3 Polymerization|2 E - Emergency Call|2 R - Righteous Justice|2 Skyscraper|1 Mystical Space Typhoon
      |2 Smashing Ground|1 Hero Signal|2 A Hero Emerges|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|1 Heavy Storm|1 Dust Tornado|1 Fissure`,
    extra: `2 Elemental HERO Flame Wingman|2 Elemental HERO Thunder Giant|1 Elemental HERO Rampart Blaster|1 Elemental HERO Tempest|1 Elemental HERO Wildedge|1 Elemental HERO Shining Flare Wingman` },
  { id: "gus", name: "Gus", place: "The junkyard", era: 2, checkpoint: 1, tier: 11, first: 1000, repeat: 1000,
    line: "They were scrap when I found them. Look at them now.",
    deck: `3 Cyber Dragon|3 Proto-Cyber Dragon|3 Ancient Gear Soldier|2 Ancient Gear Beast|2 Ancient Gear Golem|2 Ancient Gear|2 Steamroid|2 Drillroid|3 Gyroid|1 Sangan|1 Jinzo
      |1 Power Bond|2 Ancient Gear Castle|1 Limiter Removal|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force|3 Sakuretsu Armor|1 Torrential Tribute
      |2 Dust Tornado|1 Fissure`,
    extra: `3 Cyber Twin Dragon|3 Cyber End Dragon` },
  { id: "sorrel", name: "Sorrel", place: "The cellar bar", era: 2, checkpoint: 1, tier: 11, first: 1000, repeat: 1000,
    line: "Throw something away. It's how we make friends down here.",
    deck: `3 Sillva, Warlord of Dark World|3 Goldd, Wu-Lord of Dark World|3 Beiige, Vanguard of Dark World|3 Broww, Huntsman of Dark World|2 Brron, Mad King of Dark World
      |2 Scarr, Scout of Dark World|1 Zure, Knight of Dark World|2 Mystic Tomato|1 Sangan|2 Smashing Ground|1 Morphing Jar|3 Dark World Lightning|2 Gateway to Dark World
      |1 Card Destruction|1 Bottomless Trap Hole|1 Graceful Charity|1 Heavy Storm|1 Mystical Space Typhoon|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Dust Tornado
      |1 Fissure` },
  { id: "magpie", name: "Magpie", place: "The auction house", bestOf: 3, era: 2, checkpoint: 1, tier: 12, first: 3000, repeat: 1000,
    line: "Light on one side, dark on the other. I take both.",
    deck: `2 Chaos Sorcerer|2 Cyber Dragon|1 Zaborg the Thunder Monarch|1 D.D. Warrior Lady|1 Breaker the Magical Warrior|1 Exiled Force|2 Asura Priest|2 Mystic Tomato|1 Tsukuyomi|2 Spirit Reaper|1 Sangan|1 Cyber-Stein|1 Mystic Swordsman LV2|2 Magician of Faith
      |1 Scapegoat|1 Graceful Charity|1 Confiscation|2 Enemy Controller|1 Last Will|1 Smashing Ground|1 Book of Moon|2 Creature Swap|1 Reinforcement of the Army|2 Nobleman of Crossout|1 Mystical Space Typhoon|1 Heavy Storm|1 Snatch Steal
      |2 Royal Decree|1 Mirror Force|1 Torrential Tribute`,
    extra: `1 Cyber End Dragon|1 Master of Oz|1 Cyber Twin Dragon|1 Gatling Dragon|1 Cyber Ogre 2|1 The Last Warrior from Another Planet|1 Dark Blade the Dragon Knight|1 Ojama King
      |1 Ryu Senshi|1 Dark Balter the Terrible|1 Fiend Skull Dragon|1 Reaper on the Nightmare|1 Thousand-Eyes Restrict`,
    side: `2 Mobius the Frost Monarch|2 Goldd, Wu-Lord of Dark World|2 Kuriboh|3 Poison of the Old Man|1 Emergency Provisions|1 Ceasefire|1 Dust Tornado|3 Waboku`,
    swap: { out: `1 Last Will|1 Cyber-Stein|1 Mystic Swordsman LV2`, in: `2 Mobius the Frost Monarch|1 Dust Tornado` } },
  // GX, checkpoint 2
  { id: "kiln", name: "The Stoker", place: "The boiler house", era: 2, checkpoint: 2, tier: 13, first: 1000, repeat: 1000,
    line: "Keep your shells dry. I never do.",
    deck: `3 Volcanic Shell|3 Volcanic Rocket|3 Volcanic Scattershot|3 Volcanic Slicer|2 Solar Flare Dragon|3 UFO Turtle|2 Volcanic Doomfire|1 Sangan|3 Blaze Accelerator
      |2 Tri-Blaze Accelerator|3 Wild Fire|2 Molten Destruction|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute
      |1 Ring of Destruction|1 Fissure` },
  { id: "vane", name: "Mr. Vane", place: "The pawnshop", era: 2, checkpoint: 2, tier: 13, first: 1000, repeat: 1000,
    line: "I hold things for people. Some never come back for them.",
    deck: `3 Destiny HERO - Doom Lord|3 Destiny HERO - Diamond Dude|3 Destiny HERO - Defender|2 Destiny HERO - Dogma|3 Destiny HERO - Fear Monger|2 Destiny HERO - Dasher
      |2 Destiny HERO - Malicious|1 Destiny HERO - Plasma|1 Elemental HERO Stratos|1 Sangan|2 D - Time|3 Destiny Draw|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground
      |2 D - Shield|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|1 Ring of Destruction|1 Gemini Elf|2 Fissure` },
  { id: "marisol", name: "Marisol", place: "The jeweller's window", era: 2, checkpoint: 2, tier: 14, first: 1000, repeat: 1000,
    line: "Seven stones, seven friends. Do try to break one.",
    deck: `3 Crystal Beast Sapphire Pegasus|3 Crystal Beast Ruby Carbuncle|3 Crystal Beast Topaz Tiger|2 Crystal Beast Amethyst Cat|2 Crystal Beast Emerald Tortoise
      |2 Crystal Beast Amber Mammoth|2 Crystal Beast Cobalt Eagle|1 Sangan|3 Crystal Beacon|3 Rare Value|2 Crystal Blessing|2 Crystal Abundance|3 Ancient City - Rainbow Ruins
      |1 Heavy Storm|1 Mystical Space Typhoon|2 Sakuretsu Armor|1 Mirror Force|1 Torrential Tribute|2 Dust Tornado|1 Fissure` },
  { id: "fen", name: "Digger Fen", place: "The fossil beds", era: 2, checkpoint: 2, tier: 14, first: 1000, repeat: 1000,
    line: "Old bones. Very good teeth.",
    deck: `3 Hydrogeddon|2 Oxygeddon|3 Gilasaurus|3 Sabersaurus|3 Kabazauls|2 Black Tyranno|2 Super Conductor Tyranno|1 Ultimate Tyranno|2 Babycerasaurus|1 Sangan
      |1 Nobleman of Crossout|1 Brain Control|2 Big Evolution Pill|3 Smashing Ground|1 Heavy Storm|1 Mystical Space Typhoon|1 Premature Burial|2 Sakuretsu Armor|1 Mirror Force
      |1 Torrential Tribute|1 Ring of Destruction|1 Call of the Haunted|2 Fissure` },
  { id: "ashby", name: "Chairman Ashby", place: "The council chamber", bestOf: 3, era: 2, checkpoint: 2, tier: 15, first: 3000, repeat: 1000,
    line: "Everyone kneels to something. Choose your monarch.",
    deck: `3 Thestalos the Firestorm Monarch|3 Raiza the Storm Monarch|3 Cyber Dragon|3 Dekoichi the Battlechanted Locomotive|3 Gravekeeper's Spy|1 Sangan|3 Card Trooper|1 Spirit Reaper|1 Morphing Jar|1 Treeborn Frog
      |1 Confiscation|1 Heavy Storm|1 Machine Duplication|1 Pot of Avarice|1 Soul Exchange|1 Nobleman of Crossout|2 Brain Control|1 Mystical Space Typhoon|1 Book of Moon|1 Scapegoat|1 Snatch Steal|1 Premature Burial
      |1 Mirror Force|1 Torrential Tribute|1 Trap Dustshoot|1 Ring of Destruction|1 Call of the Haunted`,
    side: `2 Mobius the Frost Monarch|3 Hydrogeddon|1 Des Wombat|2 Banisher of the Radiance|1 D.D. Crow|1 Twister|1 Mind Crush|2 Royal Decree|2 Pulling the Rug`,
    swap: { out: `1 Machine Duplication|1 Morphing Jar|1 Soul Exchange`, in: `2 Mobius the Frost Monarch|1 Mind Crush` } },
  // GX, checkpoint 3
  { id: "hale", name: "Sergeant Hale", place: "The drill ground", era: 2, checkpoint: 3, tier: 16, first: 1000, repeat: 1000,
    line: "Fight, withdraw, send in the next one. Simple.",
    deck: `3 Gladiator Beast Laquari|3 Gladiator Beast Murmillo|3 Gladiator Beast Hoplomus|2 Gladiator Beast Darius|2 Gladiator Beast Bestiari|2 Gladiator Beast Secutor|3 Test Tiger
      |2 Gladiator Beast Andal|1 Sangan|3 Gladiator Proving Ground|2 Book of Moon|1 Smashing Ground|1 Heavy Storm|1 Mystical Space Typhoon|1 Pot of Avarice|3 Sakuretsu Armor
      |1 Mirror Force|1 Torrential Tribute|2 Dust Tornado|2 Bottomless Trap Hole|1 Fissure`,
    extra: `3 Gladiator Beast Gyzarus|2 Gladiator Beast Heraklinos` },
  { id: "celeste", name: "Celeste", place: "The planetarium", era: 2, checkpoint: 3, tier: 16, first: 1000, repeat: 1000,
    line: "Every light up there has already gone. Attack anyway.",
    deck: `2 Cyber Dragon|2 Caius the Shadow Monarch|1 Raiza the Storm Monarch|2 Thestalos the Firestorm Monarch|1 Treeborn Frog|1 Snipe Hunter|2 D.D. Crow|3 Mystic Tomato
      |1 Elemental HERO Stratos|1 Card Trooper|1 Sangan|2 Soul Exchange|1 Brain Control|1 Heavy Storm|1 Mystical Space Typhoon|1 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor
      |1 Torrential Tribute|2 Bottomless Trap Hole|3 Gemini Elf|3 Archfiend Soldier|1 Luster Dragon|1 Fissure|2 Book of Moon|1 Hammer Shot` },
  { id: "iris", name: "Prefect Iris", place: "The assembly hall", era: 2, checkpoint: 3, tier: 17, first: 1000, repeat: 1000,
    line: "I kept his notes. I improved them.",
    deck: `2 Cyber Dragon|1 Elemental HERO Stratos|3 Destiny HERO - Diamond Dude|2 Destiny HERO - Malicious|3 Elemental HERO Neos|2 Neo-Spacian Aqua Dolphin|2 Mystic Tomato
      |1 Treeborn Frog|1 Morphing Jar|1 Sangan|2 Miracle Fusion|2 E - Emergency Call|2 Destiny Draw|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|1 Smashing Ground
      |1 Mirror Force|1 Torrential Tribute|2 Bottomless Trap Hole|3 Gemini Elf|1 Fissure|1 Sakuretsu Armor|2 Book of Moon|1 Hammer Shot`,
    extra: `1 Elemental HERO Flame Wingman|1 Elemental HERO Thunder Giant|2 Elemental HERO Rampart Blaster|1 Cyber Twin Dragon` },
  { id: "noor", name: "Noor", place: "The blackout ward", era: 2, checkpoint: 3, tier: 17, first: 1000, repeat: 1000,
    line: "Turn the lamps off. I see better.",
    deck: `1 Dark Armed Dragon|3 Dark Grepher|3 Armageddon Knight|3 Mystic Tomato|2 Dark Horus|2 Caius the Shadow Monarch|3 Dark Crusader|2 Newdoria|1 Sangan|1 Snipe Hunter
      |2 Allure of Darkness|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|1 Smashing Ground|1 Brain Control|1 Foolish Burial|2 Bottomless Trap Hole|1 Mirror Force
      |1 Torrential Tribute|3 Sakuretsu Armor|2 Dust Tornado|1 Gemini Elf|1 Fissure` },
  { id: "headmaster", name: "The Headmaster", place: "The empty academy", bestOf: 3, era: 2, checkpoint: 3, tier: 18, first: 3000, repeat: 1000,
    end: "Class dismissed. The older students are waiting at the depot gates.",
    line: "Term is over. You are the last one left to examine.",
    deck: `3 Gladiator Beast Bestiari|1 Gladiator Beast Darius|2 Gladiator Beast Laquari|1 Gladiator Beast Hoplomus|1 Gladiator Beast Murmillo|1 Gladiator Beast Andal|2 Cyber Dragon|2 Elemental HERO Prisma|1 Spirit Reaper|3 D.D. Crow
      |3 Gladiator Proving Ground|1 Reinforcement of the Army|1 Heavy Storm|1 Mystical Space Typhoon|1 Lightning Vortex|1 Smashing Ground|1 Monster Reborn|1 Premature Burial|2 Book of Moon
      |1 Torrential Tribute|1 Mirror Force|3 Bottomless Trap Hole|3 Solemn Judgment|1 Dimensional Prison|2 Divine Wrath|1 Trap Dustshoot`,
    extra: `3 Gladiator Beast Gyzarus|2 Gladiator Beast Heraklinos|1 Cyber End Dragon|1 Cyber Twin Dragon`,
    side: `3 Kycoo the Ghost Destroyer|1 D.D. Warrior Lady|2 Cold Wave|1 Nobleman of Crossout|1 Brain Control|3 Mind Control|2 Dust Tornado|1 The Transmigration Prophecy|1 Karma Cut`,
    swap: { out: `1 Lightning Vortex|1 Gladiator Beast Andal|1 Trap Dustshoot`, in: `1 D.D. Warrior Lady|2 Dust Tornado` } },
  // 5D's, checkpoint 1
  { id: "dot", name: "Courier Dot", place: "The depot gates", era: 3, checkpoint: 1, tier: 19, first: 1300, repeat: 1300,
    line: "Signed, sealed, synchronised.",
    deck: `3 Junk Synchron|3 Speed Warrior|2 Quillbolt Hedgehog|2 Sonic Chick|2 Turbo Synchron|3 Rockstone Warrior|2 Tuningware|1 Cyber Dragon|2 Nitro Synchron|1 Sangan
      |3 Mystic Tomato|2 Junk Box|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|1 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute
      |2 Scrap-Iron Scarecrow|1 Dust Tornado|2 Gemini Elf|1 Fissure`,
    extra: `3 Junk Warrior|2 Armory Arm|1 Nitro Warrior|2 Turbo Warrior|1 Stardust Dragon|1 Colossal Fighter` },
  { id: "kenji", name: "Old Kenji", place: "The sword school", era: 3, checkpoint: 1, tier: 19, first: 1300, repeat: 1300,
    line: "Six of us. You may begin when ready.",
    deck: `3 The Six Samurai - Zanji|3 The Six Samurai - Irou|3 The Six Samurai - Yaichi|2 The Six Samurai - Kamon|2 The Six Samurai - Nisashi|2 Great Shogun Shien
      |3 Grandmaster of the Six Samurai|3 Gemini Elf|1 Sangan|3 Six Samurai United|1 Reinforcement of the Army|2 Cunning of the Six Samurai|1 Monster Reborn|1 Heavy Storm
      |1 Mystical Space Typhoon|1 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Dust Tornado|1 Fissure|1 Book of Moon` },
  { id: "lumen", name: "Sister Lumen", place: "The candle works", era: 3, checkpoint: 1, tier: 20, first: 1300, repeat: 1300,
    line: "The light takes what it needs.",
    deck: `3 Lumina, Lightsworn Summoner|3 Garoth, Lightsworn Warrior|3 Lyla, Lightsworn Sorceress|2 Jain, Lightsworn Paladin|2 Ehren, Lightsworn Monk|2 Celestia, Lightsworn Angel
      |3 Ryko, Lightsworn Hunter|2 Wulf, Lightsworn Beast|2 Necro Gardna|1 Judgment Dragon|1 Plaguespreader Zombie|3 Solar Recharge|3 Charge of the Light Brigade|1 Monster Reborn
      |1 Heavy Storm|1 Mystical Space Typhoon|2 Beckoning Light|1 Mirror Force|1 Torrential Tribute|2 Sakuretsu Armor|1 Gemini Elf`,
    extra: `2 Stardust Dragon|2 Colossal Fighter|1 Goyo Guardian|1 Brionac, Dragon of the Ice Barrier` },
  { id: "wren", name: "Operator Wren", place: "The telephone exchange", era: 3, checkpoint: 1, tier: 20, first: 1300, repeat: 1300,
    line: "I knew you would say that.",
    deck: `3 Krebons|3 Psychic Commander|3 Psychic Snail|3 Destructotron|2 Mind Master|2 Mystic Tomato|2 Gemini Elf|2 Caius the Shadow Monarch|1 Sangan
      |1 Gorz the Emissary of Darkness|1 Emergency Teleport|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|1 Smashing Ground|2 Dust Tornado|1 Brain Control
      |1 Mirror Force|1 Torrential Tribute|3 Sakuretsu Armor|2 Bottomless Trap Hole|1 Fissure|2 Book of Moon`,
    extra: `2 Magical Android|2 Thought Ruler Archfiend|2 Stardust Dragon|1 Goyo Guardian` },
  { id: "jackdaw", name: "Jackdaw", place: "The radio mast", bestOf: 3, era: 3, checkpoint: 1, tier: 21, first: 3000, repeat: 1300,
    line: "One of us is a crow. Count again.",
    deck: `1 Dark Armed Dragon|3 Blackwing - Sirocco the Dawn|3 Blackwing - Shura the Blue Flame|3 Blackwing - Bora the Spear|3 Blackwing - Kalut the Moon Shadow|3 Blackwing - Gale the Whirlwind|1 Blackwing - Blizzard the Far North
      |1 Allure of Darkness|1 Heavy Storm|1 Mind Control|1 Giant Trunade|1 Monster Reborn|1 Brain Control|1 Mystical Space Typhoon|3 Black Whirlwind
      |2 Bottomless Trap Hole|1 Mirror Force|3 Icarus Attack|1 Torrential Tribute|1 Trap Dustshoot|2 Compulsory Evacuation Device|3 Solemn Judgment`,
    extra: `1 Red Dragon Archfiend|1 Colossal Fighter|1 Thought Ruler Archfiend|1 Stardust Dragon|2 Dark Strike Fighter|2 Blackwing Armor Master|2 Black Rose Dragon
      |1 Arcanite Magician|1 Goyo Guardian|1 Blackwing Armed Wing|1 Magical Android|1 Sea Dragon Lord Gishilnodon`,
    side: `2 D.D. Crow|1 Deck Devastation Virus|2 Threatening Roar|2 Mirror of Oaths|2 Delta Crow - Anti Reverse|2 Light-Imprisoning Mirror|2 Rivalry of Warlords|2 Royal Oppression`,
    swap: { out: `1 Mind Control|2 Compulsory Evacuation Device`, in: `2 Delta Crow - Anti Reverse|1 D.D. Crow` } },
  // 5D's, checkpoint 2
  { id: "marshal", name: "The Marshal", place: "The circuit, after the race", era: 3, checkpoint: 2, tier: 22, first: 1300, repeat: 1300,
    line: "One lap left. Nobody has finished it yet.",
    deck: `3 X-Saber Airbellum|3 XX-Saber Boggart Knight|3 XX-Saber Fulhelmknight|3 XX-Saber Faultroll|2 XX-Saber Darksoul|2 XX-Saber Emmersblade|2 XX-Saber Ragigura|2 Dust Tornado
      |1 Rescue Cat|1 Gorz the Emissary of Darkness|1 Sangan|3 Saber Slash|2 Gottoms' Emergency Call|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force
      |1 Torrential Tribute|2 Sakuretsu Armor|2 Bottomless Trap Hole|1 Gemini Elf|1 Fissure`,
    extra: `3 XX-Saber Gottoms|3 XX-Saber Hyunlei|2 X-Saber Urbellum|2 Stardust Dragon|1 Brionac, Dragon of the Ice Barrier` },
  { id: "petra", name: "Petra", place: "The rooftop aviary", era: 3, checkpoint: 2, tier: 22, first: 1300, repeat: 1300,
    line: "Watch the sky. It's getting crowded.",
    deck: `3 Blackwing - Bora the Spear|1 Blackwing - Gale the Whirlwind|3 Blackwing - Sirocco the Dawn|3 Blackwing - Shura the Blue Flame|3 Blackwing - Blizzard the Far North
      |2 Blackwing - Kalut the Moon Shadow|3 Blackwing - Elphin the Raven|1 Sangan|2 Black Whirlwind|1 Allure of Darkness|1 Heavy Storm|1 Mystical Space Typhoon|3 Icarus Attack
      |2 Delta Crow - Anti Reverse|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Dust Tornado|1 Bottomless Trap Hole|2 Gemini Elf|2 Fissure`,
    extra: `3 Blackwing Armor Master|3 Blackwing - Silverwind the Ascendant|2 Blackwing Armed Wing|1 Stardust Dragon` },
  { id: "brand", name: "Brand", place: "The fireworks factory", era: 3, checkpoint: 2, tier: 23, first: 1300, repeat: 1300,
    line: "Stand back. Further.",
    deck: `3 Dark Resonator|3 Vice Dragon|3 Mad Archfiend|2 Mystic Tomato|3 Gemini Elf|3 Big Piece Golem|3 Medium Piece Golem|2 Cyber Dragon|1 Sangan|2 Book of Moon|1 Brain Control
      |1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|2 Sakuretsu Armor|1 Mirror Force|1 Torrential Tribute|2 Bottomless Trap Hole|2 Dust Tornado|1 Call of the Haunted
      |1 Fissure`,
    extra: `3 Red Dragon Archfiend|2 Stardust Dragon|2 Colossal Fighter|1 Exploder Dragonwing` },
  { id: "ode", name: "Proofreader Ode", place: "The loading dock", era: 3, checkpoint: 2, tier: 23, first: 1300, repeat: 1300,
    line: "I check every line. You left one open.",
    deck: `3 Junk Synchron|2 Cyber Dragon|1 Plaguespreader Zombie|1 Necro Gardna|3 Garoth, Lightsworn Warrior|3 Lyla, Lightsworn Sorceress|1 Lumina, Lightsworn Summoner
      |2 Caius the Shadow Monarch|3 Mystic Tomato|1 Judgment Dragon|1 Gorz the Emissary of Darkness|1 Sangan|3 Solar Recharge|1 Heavy Storm|1 Mystical Space Typhoon
      |2 Smashing Ground|1 Mirror Force|1 Torrential Tribute|2 Bottomless Trap Hole|2 Dust Tornado|3 Gemini Elf|1 Archfiend Soldier|1 Fissure`,
    extra: `3 Stardust Dragon|2 Junk Warrior|2 Colossal Fighter|1 Goyo Guardian|1 Brionac, Dragon of the Ice Barrier|1 Black Rose Dragon|1 Red Dragon Archfiend` },
  { id: "thorne", name: "Mister Thorne", place: "The winter arcade", bestOf: 3, era: 3, checkpoint: 2, tier: 24, first: 3000, repeat: 1300,
    line: "Everything I bury comes up again, and bigger.",
    deck: `2 Caius the Shadow Monarch|1 Card Trooper|2 Dandylion|2 Debris Dragon|1 Light and Darkness Dragon|2 Lonefire Blossom|1 Morphing Jar|1 Night Assailant|2 Quickdraw Synchron|3 Ryko, Lightsworn Hunter|1 Sangan|2 Super-Nimble Mega Hamster|1 Tytannial, Princess of Camellias
      |2 Book of Moon|1 Brain Control|1 Foolish Burial|1 Heavy Storm|1 Mystical Space Typhoon|3 Pot of Avarice
      |2 Bottomless Trap Hole|1 Call of the Haunted|2 Dimensional Prison|2 Dust Tornado|1 Mirror Force|1 Solemn Judgment|1 Starlight Road|1 Torrential Tribute`,
    extra: `1 Ally of Justice Catastor|1 Ancient Fairy Dragon|1 Black Rose Dragon|1 Brionac, Dragon of the Ice Barrier|2 Drill Warrior|2 Iron Chain Dragon|1 Junk Archer
      |1 Nitro Warrior|1 Red Dragon Archfiend|3 Stardust Dragon|1 Turbo Warrior`,
    side: `2 Consecrated Light|2 D.D. Crow|2 My Body as a Shield|2 System Down|2 Gottoms' Emergency Call|2 Pulling the Rug|2 Swallow Flip|1 Trap Hole`,
    swap: { out: `1 Night Assailant|1 Morphing Jar|1 Starlight Road`, in: `2 D.D. Crow|1 Trap Hole` } },
  // 5D's, checkpoint 3
  { id: "flint", name: "Flint", place: "The breaker's yard", era: 3, checkpoint: 3, tier: 25, first: 1300, repeat: 1300,
    line: "Break it first. It comes back better.",
    deck: `3 Scrap Beast|3 Scrap Chimera|3 Scrap Goblin|2 Scrap Golem|3 Scrap Soldier|2 Scrap Searcher|3 Cyber Dragon|1 Sangan|1 Plaguespreader Zombie|3 Scrapyard|3 Scrapstorm
      |1 Monster Reborn|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|1 Dust Tornado|2 Bottomless Trap Hole|1 Gemini Elf
      |1 Fissure`,
    extra: `3 Scrap Dragon|2 Scrap Archfiend|2 Stardust Dragon|1 Colossal Fighter` },
  { id: "yara", name: "Yara", place: "The seed bank", era: 3, checkpoint: 3, tier: 25, first: 1300, repeat: 1300,
    line: "Everything here was planted on purpose.",
    deck: `3 Naturia Cliff|3 Naturia Pumpkin|3 Naturia Strawberry|3 Naturia Cosmobeet|3 Naturia Cherries|2 Naturia Mantis|2 Naturia Butterfly|3 Naturia Horneedle|2 Naturia Guardian
      |1 Sangan|3 Barkion's Bark|1 Monster Reborn|1 Mystical Space Typhoon|3 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Bottomless Trap Hole
      |1 Fissure`,
    extra: `3 Naturia Beast|2 Naturia Barkion|2 Naturia Landoise|1 Stardust Dragon` },
  { id: "aster", name: "Wing Commander Ito", place: "The airfield", era: 3, checkpoint: 3, tier: 26, first: 1300, repeat: 1300,
    line: "Cleared for take-off. You are not.",
    deck: `3 Dragunity Dux|3 Dragunity Legionnaire|3 Dragunity Phalanx|3 Dragunity Militum|2 Dragunity Aklys|3 Dragunity Brandistock|2 Dragunity Tribus|3 Cyber Dragon|1 Sangan
      |3 Dragon Ravine|3 Dragon Mastery|1 Monster Reborn|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Bottomless Trap Hole
      |1 Fissure`,
    extra: `3 Dragunity Knight - Vajrayana|2 Dragunity Knight - Gae Bulg|2 Stardust Dragon|1 Scrap Dragon` },
  { id: "corin", name: "Corin", place: "The ice house", era: 3, checkpoint: 3, tier: 26, first: 1300, repeat: 1300,
    line: "Cold keeps. I have been here a long while.",
    deck: `3 Cryomancer of the Ice Barrier|3 Dewdark of the Ice Barrier|3 Medium of the Ice Barrier|3 Pilgrim of the Ice Barrier|2 Caius the Shadow Monarch|3 Treeborn Frog
      |2 Swap Frog|2 Dupe Frog|3 Cyber Dragon|1 Sangan|1 Gorz the Emissary of Darkness|2 Salvage|1 Monster Reborn|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force
      |2 Sakuretsu Armor|1 Torrential Tribute|2 Bottomless Trap Hole|2 Fissure`,
    extra: `1 Brionac, Dragon of the Ice Barrier|2 Gungnir, Dragon of the Ice Barrier|2 Stardust Dragon` },
  { id: "printer", name: "The Night Printer", place: "Under the city, where the presses run", bestOf: 3, era: 3, checkpoint: 3, tier: 27, first: 3000, repeat: 1300,
    end: "That one was never for sale. Now the collection is whole.",
    line: "One card is still on the press. Earn it.",
    deck: `3 Gravekeeper's Spy|3 Gravekeeper's Descendant|3 Gravekeeper's Recruiter|1 Gravekeeper's Assailant|3 Gravekeeper's Commandant
      |3 Pot of Duality|2 Gravekeeper's Stele|2 Necrovalley|2 Royal Tribute|2 Mystical Space Typhoon|1 Book of Moon|1 Dark Hole
      |2 Dimensional Prison|2 Bottomless Trap Hole|2 Solemn Warning|1 Trap Dustshoot|1 Mind Crush|1 Royal Oppression|1 Solemn Judgment|1 Mirror Force
      |1 Torrential Tribute|1 Compulsory Evacuation Device|1 Seven Tools of the Bandit`,
    extra: `3 Chimeratech Fortress Dragon|2 Stardust Dragon|1 Scrap Dragon|1 Colossal Fighter|1 Black Rose Dragon|1 Brionac, Dragon of the Ice Barrier
      |1 Ally of Justice Catastor|1 Vortex the Whirlwind|1 Magical Android|1 Karakuri Steel Shogun mdl 00X "Bureido"`,
    side: `2 Chain Disappearance|2 Effect Veiler|2 Rivalry of Warlords|2 Gozen Match|2 Cipher Soldier|2 Cyber Dragon|2 Thunder King Rai-Oh|1 Fossil Dyna Pachycephalo`,
    swap: { out: `2 Royal Tribute|1 Seven Tools of the Bandit`, in: `2 Cyber Dragon|1 Effect Veiler` } },
];
