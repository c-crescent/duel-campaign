// All campaign content. Edit this file, then run `npm run data`.
// Decks are card names; the build checks that every card exists and is within limits.
export const starters = ["Starter Deck: Yugi", "Starter Deck: Kaiba", "Starter Deck: Joey", "Starter Deck: Pegasus",
  "Starter Deck: Yugi Evolution", "Starter Deck: Kaiba Evolution"];

// Shown on the deck choice screen. From `npm test`, which plays every starter against every other.
export const strengths = { "Starter Deck: Yugi": "Medium", "Starter Deck: Kaiba": "Medium", "Starter Deck: Joey": "Medium", "Starter Deck: Pegasus": "Low",
  "Starter Deck: Yugi Evolution": "High", "Starter Deck: Kaiba Evolution": "High" };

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
  LOB: [200, 260, 25, 1, 26, 1], MRL: [220, 382, 1, 0, 0, 1], LON: [200, 320, 6, 3, 11, 2], MFC: [200, 273, 24, 0, 24, 1],
  DCR: [200, 200, 44, 9, 44, 9], AST: [200, 344, 6, 7, 6, 4], SOD: [200, 357, 5, 4, 3, 2], RDS: [200, 239, 29, 3, 32, 1],
  TLM: [200, 354, 4, 7, 5, 5], EEN: [200, 228, 36, 4, 35, 2], EOJ: [200, 310, 20, 6, 16, 4], POTD: [200, 332, 2, 5, 6, 3],
  STON: [200, 328, 22, 18, 21, 19], TAEV: [200, 318, 16, 13, 17, 14], LODT: [200, 200, 41, 0, 41, 0], CRMS: [220, 377, 0, 1, 0, 1],
  TSHD: [200, 355, 0, 0, 2, 0], STBL: [200, 352, 1, 1, 0, 1], STOR: [200, 317, 13, 3, 8, 1], EXVC: [200, 351, 4, 4, 3, 2],
  "Starter Deck: Yugi": [200, 290, 6, 3, 5, 2], "Starter Deck: Yugi Evolution": [200, 300, 26, 20, 27, 37],
  "Starter Deck: Kaiba Evolution": [200, 286, 11, 5, 9, 6],
};

// Given for finishing the campaign. The one card in the game that isn't in card-pool.csv.
export const reward = { passcode: 75326861, name: "Dark Highlander", era: 3, print: "YF01-EN001" };

// `after`: how many different opponents must be beaten before the pack is sold.
export const packs = [
  { set: "Legend of Blue Eyes White Dragon", code: "LOB", after: 0, era: 1 },
  { set: "Metal Raiders", code: "MRD", after: 2, era: 1 },
  { set: "Magic Ruler", code: "MRL", after: 4, era: 1 },
  { set: "Pharaoh's Servant", code: "PSV", after: 6, era: 1 },
  { set: "Labyrinth of Nightmare", code: "LON", after: 8, era: 1 },
  { set: "Legacy of Darkness", code: "LOD", after: 8, era: 1 },
  { set: "Pharaonic Guardian", code: "PGD", after: 10, era: 1 },
  { set: "Magician's Force", code: "MFC", after: 10, era: 1 },
  { set: "Dark Crisis", code: "DCR", after: 12, era: 1 },
  { set: "Invasion of Chaos", code: "IOC", after: 14, era: 1 },
  { set: "Ancient Sanctuary", code: "AST", after: 14, era: 1 },
  { set: "Soul of the Duelist", code: "SOD", after: 14, era: 1 },
  { set: "Rise of Destiny", code: "RDS", after: 16, era: 1 },
  { set: "Flaming Eternity", code: "FET", after: 16, era: 1 },
  { set: "The Lost Millennium", code: "TLM", after: 20, era: 2 },
  { set: "Cybernetic Revolution", code: "CRV", after: 20, era: 2 },
  { set: "Elemental Energy", code: "EEN", after: 22, era: 2 },
  { set: "Shadow of Infinity", code: "SOI", after: 22, era: 2 },
  { set: "Enemy of Justice", code: "EOJ", after: 22, era: 2 },
  { set: "Power of the Duelist", code: "POTD", after: 24, era: 2 },
  { set: "Cyberdark Impact", code: "CDIP", after: 24, era: 2 },
  { set: "Strike of Neos", code: "STON", after: 24, era: 2 },
  { set: "Force of the Breaker", code: "FOTB", after: 26, era: 2 },
  { set: "Tactical Evolution", code: "TAEV", after: 26, era: 2 },
  { set: "Gladiator's Assault", code: "GLAS", after: 28, era: 2 },
  { set: "Phantom Darkness", code: "PTDN", after: 28, era: 2 },
  { set: "Light of Destruction", code: "LODT", after: 28, era: 2 },
  { set: "The Duelist Genesis", code: "TDGS", after: 30, era: 3 },
  { set: "Crossroads of Chaos", code: "CSOC", after: 30, era: 3 },
  { set: "Crimson Crisis", code: "CRMS", after: 32, era: 3 },
  { set: "Raging Battle", code: "RGBT", after: 32, era: 3 },
  { set: "Ancient Prophecy", code: "ANPR", after: 32, era: 3 },
  { set: "Stardust Overdrive", code: "SOVR", after: 34, era: 3 },
  { set: "Absolute Powerforce", code: "ABPF", after: 34, era: 3 },
  { set: "The Shining Darkness", code: "TSHD", after: 34, era: 3 },
  { set: "Duelist Revolution", code: "DREV", after: 36, era: 3 },
  { set: "Starstrike Blast", code: "STBL", after: 36, era: 3 },
  { set: "Storm of Ragnarok", code: "STOR", after: 38, era: 3 },
  { set: "Extreme Victory", code: "EXVC", after: 38, era: 3 },
];

// `era` (1 to 3) and `checkpoint` (1 to 3 within the era) say where an opponent stands; the ban list and the
// opponent screen go by them. Opponents open in pairs (tiers). Duel Monsters has three checkpoints (2002 ends at tier 4.5, 2003 at 7.5, 2004-05 at 10.5),
// each closed by a boss who has a tier of their own. A deck before a boss uses only cards out by its checkpoint.
// The last opponent ends the campaign. Strength comes from the deck lists alone. `bestOf: 3` makes a boss: beaten
// over a match. It may hold a `side` deck, and a `swap` it makes from the second game on.
export const opponents = [
  { id: "pim", name: "Pim", place: "The newsstand", era: 1, checkpoint: 1, tier: 1, first: 400, repeat: 150,
    line: "I read every rulebook we sell. Well, the first pages.",
    deck: `3 Skull Red Bird|3 Uraby|2 Hitotsu-Me Giant|3 Beaver Warrior|2 Celtic Guardian|2 Mammoth Graveyard|3 Tyhone|2 Kurama|2 Armored Starfish|2 Lesser Dragon|2 Turtle Tiger
      |1 Misairuzame|2 Mountain|2 Hinotama|1 Fissure|1 Legendary Sword|2 Trap Hole|2 La Jinn the Mystical Genie of the Lamp|1 Battle Ox|1 Silver Fang|1 Red Medicine` },
  { id: "marrow", name: "Old Marrow", place: "The chapel yard", era: 1, checkpoint: 1, tier: 1, first: 400, repeat: 150,
    line: "Speak up. Most of my regulars don't.",
    deck: `3 Armored Zombie|3 The 13th Grave|2 Skull Servant|3 Dragon Zombie|3 Witty Phantom|2 Fiend Reflection #2|2 Dark King of the Abyss|2 Feral Imp|3 Mystic Clown|1 Man-Eater Bug
      |1 Reaper of the Cards|3 Magical Ghost|3 Yami|2 Gravedigger Ghoul|2 Violet Crystal|1 Fissure|2 Trap Hole|2 Mystical Elf` },
  { id: "bramble", name: "Bramble", place: "The overgrown park", era: 1, checkpoint: 1, tier: 2, first: 600, repeat: 200,
    line: "Mind where you step. Some of these are mine.",
    deck: `3 Girochin Kuwagata|2 Flying Kamakiri #2|3 Flying Kamakiri #1|3 Killer Needle|2 Insect Soldiers of the Sky|2 Kumootoko|2 Jirai Gumo|2 Man-Eater Bug|1 Hunter Spider
      |3 Basic Insect|3 Forest|2 Laser Cannon Armor|1 Insect Barrier|2 Waboku|3 Petit Moth|2 Red Medicine|2 Leghul|2 Bladefly` },
  { id: "brine", name: "Captain Brine", place: "The harbour", era: 1, checkpoint: 1, tier: 2, first: 600, repeat: 200,
    line: "The tide's with me. It usually is.",
    deck: `2 7 Colored Fish|3 Great White|1 Skull Mariner|3 High Tide Gyojin|2 Fire Kraken|2 Mother Grizzly|2 The Legendary Fisherman|2 Aqua Madoor|2 Island Turtle|1 Man-Eater Bug
      |3 Umi|1 Umiiruka|1 Fissure|1 Tribute to The Doomed|2 Waboku|2 Turtle Oath|2 Crab Turtle|2 Tongyo|1 Root Water|2 Enchanting Mermaid|3 Red Medicine` },
  { id: "vesper", name: "Vesper", place: "The clock tower", era: 1, checkpoint: 1, tier: 3, first: 800, repeat: 275,
    line: "You climbed all those stairs to lose?",
    deck: `3 Harpie Lady|2 Harpie Lady Sisters|2 Blue-Winged Crown|3 Sky Scout|2 Skull Red Bird|3 Whiptail Crow|1 Hayabusa Knight|1 Sonic Bird|3 Flying Kamakiri #1|1 Sangan
      |2 Elegant Egotist|2 Mountain|2 Rising Air Current|1 Mystical Space Typhoon|1 Heavy Storm|1 Pot of Greed|1 Raigeki|2 Rush Recklessly|1 Mirror Force|1 Call of the Haunted
      |1 Magic Jammer|2 Niwatori|2 Polymerization`,
    extra: "2 Punished Eagle" },
  { id: "embers", name: "Ash and Ember", place: "The glassworks", era: 1, checkpoint: 1, tier: 3, first: 800, repeat: 275,
    line: "We finish each other's opponents.",
    deck: `3 UFO Turtle|3 Darkfire Soldier #1|2 Darkfire Soldier #2|1 Tyhone #2|2 Giant Germ|1 Princess of Tsurugi|1 Cannon Soldier|1 Flame Champion|2 Nimble Momonga|3 Ookazi
      |3 Tremendous Fire|2 Molten Destruction|1 Pot of Greed|1 Dark Hole|2 Waboku|1 Just Desserts|1 Mirror Force|3 Polymerization|2 Flame Manipulator
      |2 Masaki the Legendary Swordsman|1 Raigeki|1 La Jinn the Mystical Genie of the Lamp|1 Fissure`,
    extra: "3 Flame Swordsman" },
  { id: "cog", name: "Professor Cog", place: "The tram depot", era: 1, checkpoint: 1, tier: 4, first: 1200, repeat: 350,
    line: "I have calculated your odds. I'll be kind and keep them to myself.",
    deck: `3 Oni Tank T-34|3 Overdrive|2 Gradius|2 Cannon Soldier|1 Jinzo|3 Giga-Tech Wolf|1 Slot Machine|1 Barrel Dragon|1 Launcher Spider|2 Gearfried the Iron Knight
      |2 Goblin Attack Force|1 Sangan|1 Limiter Removal|3 Machine Conversion Factory|1 Pot of Greed|1 Mystical Space Typhoon|1 Premature Burial|1 Nobleman of Crossout
      |1 Call of the Haunted|2 Trap Hole|2 Polymerization|3 Giant Soldier of Stone|2 Kojikocy`,
    extra: "2 Labyrinth Tank" },
  { id: "ovid", name: "Ovid", place: "The bakery, before dawn", era: 1, checkpoint: 1, tier: 4.5, bestOf: 3, first: 1200, repeat: 350,
    line: "Been up since three. So have they.",
    deck: `1 Cyber Jar|1 Hayabusa Knight|3 Summoned Skull|3 Magician of Faith|1 Sangan|3 7 Colored Fish|1 La Jinn the Mystical Genie of the Lamp|2 Man-Eater Bug|2 Wall of Illusion
      |2 Mask of Darkness|1 Witch of the Black Forest|1 Blue-Eyes White Dragon|1 Maha Vailo|1 Change of Heart|1 Monster Reborn|3 Malevolent Nuzzler|1 Heavy Storm
      |2 Tribute to The Doomed|1 Pot of Greed|2 Fissure|1 Dark Hole|1 The Forceful Sentry|1 Swords of Revealing Light|3 Trap Hole|1 Ceasefire|2 Waboku|1 Magic Jammer
      |1 Magic Drain|1 Solemn Judgment`,
    side: "1 Raigeki|1 Snatch Steal|1 Mirror Force|2 La Jinn the Mystical Genie of the Lamp",
    swap: { out: "1 Ceasefire|1 Magic Drain|1 Blue-Eyes White Dragon|2 Mask of Darkness", in: "1 Raigeki|1 Snatch Steal|1 Mirror Force|2 La Jinn the Mystical Genie of the Lamp" } },
  { id: "bex", name: "Ferrywoman Bex", place: "The last ferry", era: 1, checkpoint: 2, tier: 5, first: 1500, repeat: 375,
    line: "Fare first. The river doesn't give change.",
    deck: `3 Mother Grizzly|2 7 Colored Fish|3 Gagagigo|2 Yomi Ship|2 The Legendary Fisherman|1 Sangan|1 Breaker the Magical Warrior|1 Tribe-Infecting Virus|3 A Legendary Ocean
      |1 Pot of Greed|1 Mystical Space Typhoon|1 Heavy Storm|2 Sakuretsu Armor|1 Mirror Force|1 Torrential Tribute|1 Ring of Destruction|1 Gravity Bind|1 Waboku
      |2 Bottomless Trap Hole|2 Amphibian Beast|2 High Tide Gyojin|2 Great White|2 Dust Tornado|1 Fissure|1 Tribute to The Doomed` },
  { id: "hollis", name: "Hollis", place: "The quarry", era: 1, checkpoint: 2, tier: 5, first: 1500, repeat: 375,
    line: "Stone first. Questions after.",
    deck: `3 Gemini Elf|3 Giant Soldier of Stone|2 Giant Rat|1 Exiled Force|2 Giant Orc|1 Man-Eater Bug|2 Goblin Attack Force|1 Sangan|2 Hyozanryu|1 Jinzo|1 Zombyra the Dark
      |2 Rush Recklessly|2 Axe of Despair|1 Fissure|1 Pot of Greed|1 Nobleman of Crossout|1 Mystical Space Typhoon|1 Heavy Storm|2 Sakuretsu Armor|2 Trap Hole|1 Mirror Force
      |1 Torrential Tribute|2 Gravekeeper's Spy|2 Archfiend Soldier|1 Ring of Destruction|1 Call of the Haunted` },
  { id: "anwen", name: "Keeper Anwen", place: "The lighthouse", era: 1, checkpoint: 2, tier: 6, first: 1600, repeat: 425,
    line: "The light goes round. Sooner or later it finds you.",
    deck: `3 Shining Angel|3 Mystic Tomato|1 D.D. Warrior Lady|1 Spirit Reaper|2 Magician of Faith|1 Breaker the Magical Warrior|1 Sangan|1 Jinzo|2 Asura Priest|1 Exiled Force
      |1 Pot of Greed|1 Graceful Charity|1 Delinquent Duo|1 Snatch Steal|1 Premature Burial|1 Heavy Storm|1 Mystical Space Typhoon|2 Book of Moon|1 Mirror Force
      |1 Ring of Destruction|1 Torrential Tribute|1 Call of the Haunted|2 Sakuretsu Armor|2 Bottomless Trap Hole|1 Reflect Bounder|1 Gemini Elf|2 Neo the Magic Swordsman
      |1 Airknight Parshath|2 Nobleman of Crossout` },
  { id: "sable", name: "Sable", place: "The shuttered clinic", era: 1, checkpoint: 2, tier: 6, first: 1600, repeat: 425,
    line: "Hold still. Dragons can smell movement.",
    deck: `1 Twin-Headed Behemoth|1 Red-Eyes Black Dragon|2 Kaiser Glider|3 Spear Dragon|3 Luster Dragon|1 Tyrant Dragon|1 Sangan|2 Stamping Destruction|1 Pot of Greed
      |1 Graceful Charity|1 Monster Reborn|1 Snatch Steal|1 Heavy Storm|1 Mystical Space Typhoon|1 Mirror Force|1 Ring of Destruction|2 Sakuretsu Armor|1 Torrential Tribute
      |3 Blackland Fire Dragon|2 Koumori Dragon|1 Curse of Dragon|2 Lord of D.|2 The Flute of Summoning Dragon|2 Bottomless Trap Hole|2 Dust Tornado|1 Nobleman of Crossout` },
  { id: "quill", name: "Quill", place: "The reading room", era: 1, checkpoint: 2, tier: 7, first: 1800, repeat: 450,
    line: "Quietly, please. You may lose as loudly as you like outside.",
    deck: `1 Jinzo|3 Magician of Faith|2 Spirit Reaper|3 Mystic Tomato|1 Cyber Jar|1 Breaker the Magical Warrior|1 Sangan|1 D.D. Warrior Lady|1 Exiled Force|2 Soul Exchange
      |1 Pot of Greed|1 Graceful Charity|1 Delinquent Duo|1 Snatch Steal|1 Premature Burial|1 Heavy Storm|1 Mystical Space Typhoon|2 Nobleman of Crossout|2 Scapegoat
      |1 Mirror Force|1 Ring of Destruction|1 Torrential Tribute|1 Call of the Haunted|2 Sakuretsu Armor|1 Dust Tornado|2 Summoned Skull|1 Airknight Parshath|3 Gemini Elf` },
  { id: "oriel", name: "Madame Oriel", place: "The little theatre", era: 1, checkpoint: 2, tier: 7.5, bestOf: 3, first: 1800, repeat: 450,
    line: "Watch the hand, darling. No, the other one.",
    deck: `1 Sangan|1 Witch of the Black Forest|1 Jinzo|3 Gemini Elf|3 Mystic Tomato|2 Don Zaloog|1 Kycoo the Ghost Destroyer|1 Sinister Serpent|1 Magician of Faith|1 Yata-Garasu
      |1 Fiber Jar|1 Raigeki|1 Dark Hole|1 Change of Heart|1 Snatch Steal|1 Nobleman of Crossout|1 Heavy Storm|1 Harpie's Feather Duster|3 Mystical Space Typhoon|1 Pot of Greed
      |1 Graceful Charity|1 Delinquent Duo|1 Confiscation|1 The Forceful Sentry|1 Mirage of Nightmare|1 Monster Reborn|1 Premature Burial|1 Imperial Order|1 Call of the Haunted
      |1 Ring of Destruction|1 Mirror Force|3 Drop Off`,
    side: "3 Electric Snake|1 Exiled Force|1 White Magical Hat|1 Kycoo the Ghost Destroyer|1 Airknight Parshath|1 Painful Choice|1 Scapegoat|3 Book of Moon|2 Torrential Tribute",
    swap: { out: "2 Drop Off|1 Magician of Faith|1 Imperial Order", in: "2 Torrential Tribute|1 Exiled Force|1 Airknight Parshath" } },
  { id: "ilse", name: "Doctor Ilse", place: "The observatory", era: 1, checkpoint: 3, tier: 8, first: 2000, repeat: 500,
    line: "I have seen how this ends. It is quite small from up here.",
    deck: `3 Mystic Tomato|2 Newdoria|1 Sangan|1 Witch of the Black Forest|2 Don Zaloog|1 Dark Necrofear|2 Kycoo the Ghost Destroyer
      |2 Gemini Elf|1 Jinzo|2 Summoned Skull|2 Spirit Reaper|1 Dark Ruler Ha Des|2 Nobleman of Crossout|1 Delinquent Duo
      |1 The Forceful Sentry|1 Confiscation|1 Change of Heart|1 Snatch Steal|1 Pot of Greed|1 Graceful Charity|1 Dark Hole
      |2 Smashing Ground|2 Bottomless Trap Hole|1 Mirror Force|1 Ring of Destruction|2 Sakuretsu Armor|1 Torrential Tribute|1 Dust Tornado` },
  { id: "tansy", name: "Tansy", place: "The greenhouses", era: 1, checkpoint: 3, tier: 8, first: 2000, repeat: 500,
    line: "I raise tomatoes and soldiers. Both need pruning.",
    deck: `1 D.D. Warrior Lady|2 Gearfried the Iron Knight|2 D.D. Assailant|1 Exiled Force|2 Marauding Captain|3 Mataza the Zapper|2 Blade Knight|2 Goblin Attack Force
      |2 Mystic Swordsman LV2|2 Don Zaloog|1 Sangan|1 Command Knight|2 Reinforcement of the Army|1 The Warrior Returning Alive|1 Lightning Blade
      |2 Smashing Ground|1 Pot of Greed|1 Raigeki|1 Snatch Steal|1 Mystical Space Typhoon|1 Heavy Storm|1 Nobleman of Crossout
      |2 Sakuretsu Armor|1 Mirror Force|1 Ring of Destruction|1 Torrential Tribute|1 Call of the Haunted|1 Dust Tornado` },
  { id: "rook", name: "Rook", place: "The night foundry", era: 1, checkpoint: 3, tier: 9, first: 2200, repeat: 525,
    line: "Nothing in my furnace stays gone.",
    deck: `3 Pyramid Turtle|2 Vampire Lord|2 Ryu Kokki|2 Spirit Reaper|2 Regenerating Mummy|3 Dragon Zombie|3 Armored Zombie
      |1 Despair from the Dark|1 Sangan|1 Breaker the Magical Warrior|2 Book of Life|2 Call of the Mummy|1 Pot of Greed|1 Graceful Charity
      |1 Monster Reborn|1 Premature Burial|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|2 Book of Moon|1 Mirror Force
      |1 Call of the Haunted|2 Sakuretsu Armor|1 Torrential Tribute|1 Dust Tornado` },
  { id: "juggler", name: "The Juggler", place: "The closed fairground", era: 1, checkpoint: 3, tier: 9, first: 2200, repeat: 525,
    line: "Three in the air. Catch whichever burns least.",
    deck: `3 Des Koala|3 Stealth Bird|2 Lava Golem|2 Princess of Tsurugi|3 Giant Germ|2 Spirit Reaper|2 Nimble Momonga
      |1 Sangan|1 Magician of Faith|2 Wave-Motion Cannon|2 Level Limit - Area B|1 Messenger of Peace|2 Ookazi|1 Swords of Revealing Light
      |1 Pot of Greed|3 Secret Barrel|3 Just Desserts|1 Gravity Bind|1 Ring of Destruction|2 Ojama Trio|1 Magic Cylinder|1 Dark Hole` },
  { id: "curator", name: "The Curator", place: "The museum, after hours", era: 1, checkpoint: 3, tier: 10, first: 2750, repeat: 600,
    line: "Every card in this building was won. Yours will look well by the window.",
    deck: `3 La Jinn the Mystical Genie of the Lamp|2 Gearfried the Iron Knight|2 Goblin Attack Force|2 Summoned Skull|1 Jinzo
      |1 Sangan|1 Witch of the Black Forest|3 Mystic Tomato|2 Magician of Faith|1 Man-Eater Bug|1 Wall of Illusion
      |1 Pot of Greed|1 Raigeki|1 Dark Hole|1 Change of Heart|1 Monster Reborn|1 Snatch Steal|1 Premature Burial
      |1 Mystical Space Typhoon|1 Heavy Storm|1 Delinquent Duo|2 Nobleman of Crossout|1 Axe of Despair|1 Swords of Revealing Light
      |1 Mirror Force|1 Call of the Haunted|1 Magic Jammer|2 Trap Hole|2 Dust Tornado` },
  { id: "founder", name: "The Founder", place: "The museum's locked wing", era: 1, checkpoint: 3, tier: 10.5,
    end: "That is where it began. It did not end there. Go and see what came next.", bestOf: 3, first: 4000, repeat: 750,
    line: "I printed the first card in this city. Show me what became of it.",
    deck: `1 Black Luster Soldier - Envoy of the Beginning|2 Blade Knight|1 Breaker the Magical Warrior|3 D.D. Assailant|3 D.D. Warrior Lady|1 Fiber Jar|2 Kycoo the Ghost Destroyer
      |1 Magical Scientist|1 Sinister Serpent|1 Tribe-Infecting Virus|1 Emergency Provisions|3 Enemy Controller|1 Heavy Storm|1 Mirage of Nightmare|1 Mystical Space Typhoon
      |1 Painful Choice|1 Pot of Greed|1 Premature Burial|2 Reinforcement of the Army|3 Scapegoat|2 Smashing Ground|1 Snatch Steal|1 Mirror Force|1 Ring of Destruction
      |3 Sakuretsu Armor|1 Torrential Tribute`,
    side: "1 Jinzo|1 Cipher Soldier|1 Confiscation|2 Giant Trunade|2 Nobleman of Crossout|1 The Forceful Sentry|1 Ceasefire|3 Dust Tornado|2 Hallowed Life Barrier|1 Pikeru's Circle of Enchantment",
    swap: { out: "1 Emergency Provisions|1 Magical Scientist|1 Mirage of Nightmare", in: "1 Jinzo|2 Nobleman of Crossout" } },
  // GX
  { id: "otto", name: "Otto", place: "The pig market", era: 2, checkpoint: 1, tier: 11, first: 2000, repeat: 525,
    line: "Don't laugh. There are three of them and one of you.",
    deck: `3 Ojama Green|3 Ojama Yellow|3 Ojama Black|3 V-Tiger Jet|3 W-Wing Catapult|3 X-Head Cannon|2 Y-Dragon Head|2 Z-Metal Tank|1 Sangan
      |3 Polymerization|3 Ojama Delta Hurricane!!|2 Ojamagic|1 Pot of Greed|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground
      |1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute`,
    extra: `2 Ojama King|1 Ojama Knight|2 VW-Tiger Catapult|2 XY-Dragon Cannon|2 XYZ-Dragon Cannon` },
  { id: "nell", name: "Nell", place: "The comic shop", era: 2, checkpoint: 1, tier: 11, first: 2000, repeat: 525,
    line: "Every hero needs a first issue.",
    deck: `3 Elemental HERO Avian|3 Elemental HERO Burstinatrix|2 Elemental HERO Clayman|3 Elemental HERO Sparkman|2 Elemental HERO Bladedge|2 Wroughtweiler
      |1 Elemental HERO Bubbleman|1 Sangan|1 Breaker the Magical Warrior|3 Polymerization|2 E - Emergency Call|2 R - Righteous Justice|2 Skyscraper
      |1 Pot of Greed|1 Mystical Space Typhoon|2 Smashing Ground|1 Hero Signal|2 A Hero Emerges|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|1 Heavy Storm|1 Dust Tornado`,
    extra: `2 Elemental HERO Flame Wingman|2 Elemental HERO Thunder Giant|1 Elemental HERO Rampart Blaster|1 Elemental HERO Tempest|1 Elemental HERO Wildedge|1 Elemental HERO Shining Flare Wingman` },
  { id: "kiln", name: "The Stoker", place: "The boiler house", era: 2, checkpoint: 1, tier: 12, first: 2100, repeat: 575,
    line: "Keep your shells dry. I never do.",
    deck: `3 Volcanic Shell|3 Volcanic Rocket|3 Volcanic Scattershot|3 Volcanic Slicer|2 Volcanic Counter|3 UFO Turtle|2 Volcanic Doomfire|1 Sangan
      |3 Blaze Accelerator|2 Tri-Blaze Accelerator|3 Wild Fire|2 Molten Destruction|1 Pot of Greed|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground
      |1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|1 Ring of Destruction` },
  { id: "vane", name: "Mr. Vane", place: "The pawnshop", era: 2, checkpoint: 1, tier: 12, first: 2100, repeat: 575,
    line: "I hold things for people. Some never come back for them.",
    deck: `3 Destiny HERO - Doom Lord|3 Destiny HERO - Diamond Dude|3 Destiny HERO - Defender|2 Destiny HERO - Dogma|3 Destiny HERO - Fear Monger|2 Destiny HERO - Dasher|2 Destiny HERO - Malicious|1 Destiny HERO - Plasma
      |2 Elemental HERO Stratos|1 Sangan|2 D - Time|3 Destiny Draw|1 Pot of Greed|1 Graceful Charity|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground
      |2 D - Shield|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|1 Ring of Destruction` },
  { id: "marisol", name: "Marisol", place: "The jeweller's window", era: 2, checkpoint: 2, tier: 13, first: 2200, repeat: 600,
    line: "Seven stones, seven friends. Do try to break one.",
    deck: `3 Crystal Beast Sapphire Pegasus|3 Crystal Beast Ruby Carbuncle|3 Crystal Beast Topaz Tiger|2 Crystal Beast Amethyst Cat|2 Crystal Beast Emerald Tortoise
      |2 Crystal Beast Amber Mammoth|2 Crystal Beast Cobalt Eagle|1 Sangan|3 Crystal Beacon|3 Rare Value|2 Crystal Blessing|2 Crystal Abundance|3 Ancient City - Rainbow Ruins
      |1 Pot of Greed|1 Heavy Storm|1 Mystical Space Typhoon|2 Sakuretsu Armor|1 Mirror Force|1 Torrential Tribute|2 Dust Tornado` },
  { id: "sorrel", name: "Sorrel", place: "The cellar bar", era: 2, checkpoint: 2, tier: 13, first: 2200, repeat: 600,
    line: "Throw something away. It's how we make friends down here.",
    deck: `3 Sillva, Warlord of Dark World|3 Goldd, Wu-Lord of Dark World|3 Beiige, Vanguard of Dark World|3 Broww, Huntsman of Dark World|2 Brron, Mad King of Dark World
      |2 Scarr, Scout of Dark World|1 Zure, Knight of Dark World|2 Armageddon Knight|1 Sangan|3 Dark World Dealings|3 Dark World Lightning|2 Gateway to Dark World
      |1 Card Destruction|1 Bottomless Trap Hole|1 Pot of Greed|1 Graceful Charity|1 Heavy Storm|1 Mystical Space Typhoon|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Dust Tornado` },
  { id: "hale", name: "Sergeant Hale", place: "The drill ground", era: 2, checkpoint: 2, tier: 14, first: 2300, repeat: 650,
    line: "Fight, withdraw, send in the next one. Simple.",
    deck: `3 Gladiator Beast Laquari|3 Gladiator Beast Murmillo|3 Gladiator Beast Hoplomus|2 Gladiator Beast Darius|2 Gladiator Beast Bestiari|2 Gladiator Beast Secutor
      |3 Test Tiger|2 Gladiator Beast Equeste|1 Sangan|3 Gladiator Proving Ground|2 Gladiator Beast War Chariot|2 Smashing Ground|1 Heavy Storm|1 Mystical Space Typhoon
      |1 Pot of Avarice|2 Sakuretsu Armor|1 Mirror Force|1 Torrential Tribute|2 Dust Tornado|1 Ring of Destruction|2 Bottomless Trap Hole`,
    extra: `3 Gladiator Beast Gyzarus|2 Gladiator Beast Heraklinos` },
  { id: "gus", name: "Gus", place: "The junkyard", era: 2, checkpoint: 2, tier: 14, first: 2300, repeat: 650,
    line: "They were scrap when I found them. Look at them now.",
    deck: `3 Cyber Dragon|3 Proto-Cyber Dragon|3 Ancient Gear Soldier|2 Ancient Gear Beast|2 Ancient Gear Golem|2 Ancient Gear|2 Steamroid|2 Drillroid
      |3 Gyroid|1 Sangan|1 Jinzo|1 Power Bond|2 Ancient Gear Castle|1 Limiter Removal|1 Pot of Greed|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground
      |1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Dust Tornado|1 Ring of Destruction`,
    extra: `3 Cyber Twin Dragon|3 Cyber End Dragon` },
  { id: "celeste", name: "Celeste", place: "The planetarium", era: 2, checkpoint: 3, tier: 15, first: 2500, repeat: 675,
    line: "Every light up there has already gone. Attack anyway.",
    deck: `3 Cyber Dragon|2 Caius the Shadow Monarch|2 Raiza the Storm Monarch|2 Thestalos the Firestorm Monarch|3 Treeborn Frog|3 Snipe Hunter|2 D.D. Crow|3 Mystic Tomato|2 Elemental HERO Stratos|1 Gorz the Emissary of Darkness
      |1 Sangan|2 Soul Exchange|1 Brain Control|1 Pot of Greed|1 Graceful Charity|1 Snatch Steal|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground
      |1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Bottomless Trap Hole` },
  { id: "headmaster", bestOf: 3, name: "The Headmaster", place: "The empty academy", era: 2, checkpoint: 3, tier: 15, first: 4500, repeat: 900,
    end: "Class dismissed. The older students are waiting at the depot gates.",
    line: "Term is over. You are the last one left to examine.",
    deck: `3 Cyber Dragon|2 Elemental HERO Stratos|3 Destiny HERO - Diamond Dude|2 Destiny HERO - Malicious|3 Elemental HERO Neos|2 Neo-Spacian Aqua Dolphin|2 Mystic Tomato|2 Treeborn Frog|1 Gorz the Emissary of Darkness|1 Sangan
      |2 Miracle Fusion|2 E - Emergency Call|2 Destiny Draw|1 Pot of Greed|1 Graceful Charity|1 Snatch Steal|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground
      |1 Mirror Force|1 Ring of Destruction|1 Torrential Tribute|2 Bottomless Trap Hole`,
    extra: `2 Elemental HERO The Shining|2 Elemental HERO Absolute Zero|1 Cyber Twin Dragon`,
    side: `3 Dust Tornado|2 Sakuretsu Armor|2 Nobleman of Crossout|2 D.D. Crow`,
    swap: { out: `2 Neo-Spacian Aqua Dolphin|1 Elemental HERO Neos`, in: `2 Dust Tornado|1 Sakuretsu Armor` } },
  // 5D's
  { id: "dot", name: "Courier Dot", place: "The depot gates", era: 3, checkpoint: 1, tier: 16, first: 2500, repeat: 650,
    line: "Signed, sealed, synchronised.",
    deck: `3 Junk Synchron|3 Speed Warrior|2 Quillbolt Hedgehog|2 Sonic Chick|2 Turbo Synchron|3 Rockstone Warrior|2 Tuningware|3 Max Warrior|2 Nitro Synchron|1 Sangan
      |3 Tuning|2 Junk Box|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Scrap-Iron Scarecrow|1 Dust Tornado`,
    extra: `3 Junk Warrior|2 Armory Arm|1 Nitro Warrior|2 Turbo Warrior|1 Stardust Dragon|1 Colossal Fighter` },
  { id: "flint", name: "Flint", place: "The breaker's yard", era: 3, checkpoint: 1, tier: 16, first: 2500, repeat: 650,
    line: "Break it first. It comes back better.",
    deck: `3 Scrap Beast|3 Scrap Chimera|3 Scrap Goblin|2 Scrap Golem|3 Scrap Soldier|2 Scrap Searcher|3 Cyber Dragon|1 Sangan|2 Plaguespreader Zombie
      |3 Scrapyard|3 Scrapstorm|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|1 Dust Tornado|2 Bottomless Trap Hole`,
    extra: `3 Scrap Dragon|2 Scrap Archfiend|2 Stardust Dragon|1 Colossal Fighter` },
  { id: "marshal", name: "The Marshal", place: "The circuit, after the race", era: 3, checkpoint: 1, tier: 17, first: 2600, repeat: 675,
    line: "One lap left. Nobody has finished it yet.",
    deck: `3 X-Saber Airbellum|3 XX-Saber Boggart Knight|3 XX-Saber Fulhelmknight|3 XX-Saber Faultroll|2 XX-Saber Darksoul|2 XX-Saber Emmersblade|2 XX-Saber Ragigura|2 Dust Tornado|2 Rescue Cat|1 Gorz the Emissary of Darkness|1 Sangan
      |3 Saber Slash|2 Gottoms' Emergency Call|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force|1 Torrential Tribute|2 Sakuretsu Armor|2 Bottomless Trap Hole`,
    extra: `3 XX-Saber Gottoms|3 XX-Saber Hyunlei|2 X-Saber Urbellum|2 Stardust Dragon|1 Brionac, Dragon of the Ice Barrier` },
  { id: "kenji", name: "Old Kenji", place: "The sword school", era: 3, checkpoint: 1, tier: 17, first: 2600, repeat: 675,
    line: "Six of us. You may begin when ready.",
    deck: `3 The Six Samurai - Zanji|3 The Six Samurai - Irou|3 The Six Samurai - Yaichi|2 The Six Samurai - Kamon|2 The Six Samurai - Nisashi|2 Great Shogun Shien|3 Grandmaster of the Six Samurai|3 Kagemusha of the Six Samurai|1 Sangan
      |3 Six Samurai United|2 Reinforcement of the Army|2 Cunning of the Six Samurai|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|2 Six Strike - Triple Impact|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Dust Tornado` },
  { id: "lumen", name: "Sister Lumen", place: "The candle works", era: 3, checkpoint: 2, tier: 18, first: 2700, repeat: 725,
    line: "The light takes what it needs.",
    deck: `3 Lumina, Lightsworn Summoner|3 Garoth, Lightsworn Warrior|3 Lyla, Lightsworn Sorceress|2 Jain, Lightsworn Paladin|2 Ehren, Lightsworn Monk|2 Celestia, Lightsworn Angel|3 Ryko, Lightsworn Hunter|2 Wulf, Lightsworn Beast|2 Necro Gardna|1 Judgment Dragon|2 Plaguespreader Zombie
      |3 Solar Recharge|3 Charge of the Light Brigade|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|2 Beckoning Light|1 Mirror Force|1 Torrential Tribute|2 Sakuretsu Armor`,
    extra: `2 Stardust Dragon|2 Colossal Fighter|1 Goyo Guardian|1 Brionac, Dragon of the Ice Barrier` },
  { id: "petra", name: "Petra", place: "The rooftop aviary", era: 3, checkpoint: 2, tier: 18, first: 2700, repeat: 725,
    line: "Watch the sky. It's getting crowded.",
    deck: `3 Blackwing - Bora the Spear|3 Blackwing - Gale the Whirlwind|3 Blackwing - Sirocco the Dawn|3 Blackwing - Shura the Blue Flame|3 Blackwing - Blizzard the Far North|2 Blackwing - Kalut the Moon Shadow|3 Blackwing - Elphin the Raven|1 Sangan
      |3 Black Whirlwind|1 Allure of Darkness|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|3 Icarus Attack|2 Delta Crow - Anti Reverse|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Dust Tornado|1 Bottomless Trap Hole`,
    extra: `3 Blackwing Armor Master|3 Blackwing - Silverwind the Ascendant|2 Blackwing Armed Wing|1 Stardust Dragon` },
  { id: "aster", name: "Wing Commander Ito", place: "The airfield", era: 3, checkpoint: 3, tier: 19, first: 2800, repeat: 750,
    line: "Cleared for take-off. You are not.",
    deck: `3 Dragunity Dux|3 Dragunity Legionnaire|3 Dragunity Phalanx|3 Dragunity Militum|2 Dragunity Aklys|3 Dragunity Brandistock|2 Dragunity Tribus|3 Cyber Dragon|1 Sangan
      |3 Dragon Ravine|3 Dragon Mastery|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Bottomless Trap Hole`,
    extra: `3 Dragunity Knight - Vajrayana|2 Dragunity Knight - Gae Bulg|2 Stardust Dragon|1 Scrap Dragon` },
  { id: "yara", name: "Yara", place: "The seed bank", era: 3, checkpoint: 3, tier: 19, first: 2800, repeat: 750,
    line: "Everything here was planted on purpose.",
    deck: `3 Naturia Cliff|3 Naturia Pumpkin|3 Naturia Strawberry|3 Naturia Cosmobeet|3 Naturia Cherries|2 Naturia Mantis|2 Naturia Butterfly|3 Naturia Horneedle|2 Naturia Guardian|1 Sangan
      |3 Barkion's Bark|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|3 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Bottomless Trap Hole`,
    extra: `3 Naturia Beast|2 Naturia Barkion|2 Naturia Landoise|1 Stardust Dragon` },
  { id: "corin", name: "Corin", place: "The ice house", era: 3, checkpoint: 3, tier: 20, first: 3000, repeat: 825,
    line: "Cold keeps. I have been here a long while.",
    deck: `3 Cryomancer of the Ice Barrier|3 Dewdark of the Ice Barrier|3 Medium of the Ice Barrier|3 Pilgrim of the Ice Barrier|2 Caius the Shadow Monarch|3 Treeborn Frog|2 Swap Frog|2 Dupe Frog|3 Cyber Dragon|1 Sangan|1 Gorz the Emissary of Darkness
      |2 Salvage|1 Brain Control|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Bottomless Trap Hole`,
    extra: `2 Brionac, Dragon of the Ice Barrier|2 Gungnir, Dragon of the Ice Barrier|2 Stardust Dragon|1 Goyo Guardian` },
  { id: "printer", bestOf: 3, name: "The Night Printer", place: "Under the city, where the presses run", era: 3, checkpoint: 3, tier: 20, first: 6000, repeat: 1125,
    end: "That one was never for sale. Now the collection is whole.",
    line: "One card is still on the press. Earn it.",
    deck: `3 Junk Synchron|3 Cyber Dragon|2 Plaguespreader Zombie|2 Necro Gardna|3 Garoth, Lightsworn Warrior|3 Lyla, Lightsworn Sorceress|2 Lumina, Lightsworn Summoner|2 Caius the Shadow Monarch|3 Mystic Tomato|1 Judgment Dragon|1 Gorz the Emissary of Darkness|1 Sangan
      |3 Solar Recharge|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force|1 Torrential Tribute|2 Bottomless Trap Hole|2 Dust Tornado`,
    extra: `3 Stardust Dragon|2 Junk Warrior|2 Colossal Fighter|1 Goyo Guardian|1 Brionac, Dragon of the Ice Barrier|1 Black Rose Dragon|1 Red Dragon Archfiend|1 Scrap Dragon`,
    side: `3 D.D. Crow|2 Sakuretsu Armor|2 Nobleman of Crossout|1 Dust Tornado`,
    swap: { out: `2 Necro Gardna|1 Plaguespreader Zombie`, in: `2 Sakuretsu Armor|1 Dust Tornado` } },
];
