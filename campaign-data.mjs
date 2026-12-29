// All campaign content. Edit this file, then run `npm run data`.
// Decks are card names; the build checks that every card exists and is within limits.
export const starters = ["Starter Deck: Yugi", "Starter Deck: Kaiba", "Starter Deck: Joey", "Starter Deck: Pegasus",
  "Starter Deck: Yugi Evolution", "Starter Deck: Kaiba Evolution"];

// Shown on the deck choice screen. From `npm test`, which plays every starter against every other.
export const strengths = { "Starter Deck: Yugi": "Medium", "Starter Deck: Kaiba": "Medium", "Starter Deck: Joey": "Medium", "Starter Deck: Pegasus": "Low",
  "Starter Deck: Yugi Evolution": "High", "Starter Deck: Kaiba Evolution": "High" };

// Given for finishing the campaign. The one card in the game that isn't in card-pool.csv.
export const reward = { passcode: 75326861, name: "Dark Highlander", era: 3, print: "YF01-EN001" };

// `after`: how many different opponents must be beaten before the pack is sold.
export const packs = [
  { set: "Legend of Blue Eyes White Dragon", code: "LOB", after: 0 },
  { set: "Metal Raiders", code: "MRD", after: 2 },
  { set: "Magic Ruler", code: "MRL", after: 4 },
  { set: "Pharaoh's Servant", code: "PSV", after: 6 },
  { set: "Labyrinth of Nightmare", code: "LON", after: 8 },
  { set: "Legacy of Darkness", code: "LOD", after: 8 },
  { set: "Pharaonic Guardian", code: "PGD", after: 10 },
  { set: "Magician's Force", code: "MFC", after: 10 },
  { set: "Dark Crisis", code: "DCR", after: 12 },
  { set: "Invasion of Chaos", code: "IOC", after: 12 },
  { set: "Ancient Sanctuary", code: "AST", after: 14 },
  { set: "Soul of the Duelist", code: "SOD", after: 14 },
  { set: "Rise of Destiny", code: "RDS", after: 16 },
  { set: "Flaming Eternity", code: "FET", after: 16 },
];

// Opponents open in pairs (tiers). The last one ends the campaign. `skill` runs from 0 (careless) to 1 (no deliberate mistakes).
export const opponents = [
  { id: "pim", name: "Pim", place: "The newsstand", tier: 1, skill: 0.3, first: 800, repeat: 400,
    line: "I read every rulebook we sell. Well, the first pages.",
    deck: `3 Skull Red Bird|3 Uraby|2 Hitotsu-Me Giant|3 Beaver Warrior|2 Celtic Guardian|2 Silver Fang|2 Mammoth Graveyard
      |3 Tyhone|2 Kurama|2 Armored Starfish|2 Lesser Dragon|2 Turtle Tiger|1 Misairuzame|1 Spike Seadra
      |2 Mountain|2 Red Medicine|2 Hinotama|1 Fissure|1 Legendary Sword|2 Trap Hole` },
  { id: "marrow", name: "Old Marrow", place: "The chapel yard", tier: 1, skill: 0.4, first: 800, repeat: 420,
    line: "Speak up. Most of my regulars don't.",
    deck: `3 Armored Zombie|3 The 13th Grave|2 Skull Servant|3 Dragon Zombie|3 Witty Phantom|2 Fiend Reflection #2
      |2 Dark King of the Abyss|2 Feral Imp|3 Mystic Clown|1 Man-Eater Bug|1 Reaper of the Cards|3 Magical Ghost
      |3 Yami|2 Gravedigger Ghoul|2 Violet Crystal|1 Dark Hole|1 Fissure|2 Trap Hole|1 Call of the Haunted` },
  { id: "bramble", name: "Bramble", place: "The overgrown park", tier: 2, skill: 0.55, first: 1200, repeat: 540,
    line: "Mind where you step. Some of these are mine.",
    deck: `3 Girochin Kuwagata|2 Flying Kamakiri #2|3 Flying Kamakiri #1|2 Killer Needle|2 Insect Soldiers of the Sky
      |2 Kumootoko|2 Jirai Gumo|2 Man-Eater Bug|1 Hunter Spider|1 Basic Insect|2 Gazelle the King of Mythical Beasts|2 Pale Beast
      |3 Forest|2 Laser Cannon Armor|1 Insect Barrier|1 Fissure|1 Dark Hole|1 Tribute to The Doomed|1 Raigeki
      |2 Eatgaboon|2 Trap Hole|2 Waboku` },
  { id: "brine", name: "Captain Brine", place: "The harbour", tier: 2, skill: 0.6, first: 1200, repeat: 560,
    line: "The tide's with me. It usually is.",
    deck: `3 7 Colored Fish|3 Great White|1 Skull Mariner|3 High Tide Gyojin|2 Fire Kraken|2 Mother Grizzly
      |2 The Legendary Fisherman|2 Aqua Madoor|2 Island Turtle|1 Bottom Dweller|1 Penguin Knight|1 Metal Fish|1 Man-Eater Bug
      |3 Umi|1 Umiiruka|1 Power of Kaishin|1 Fissure|1 Mystical Space Typhoon|1 Raigeki|1 Pot of Greed|1 Tribute to The Doomed
      |2 Trap Hole|2 Waboku|2 Reinforcements` },
  { id: "vesper", name: "Vesper", place: "The clock tower", tier: 3, skill: 0.75, first: 1600, repeat: 700,
    line: "You climbed all those stairs to lose?",
    deck: `3 Harpie Lady|2 Harpie Lady Sisters|2 Blue-Winged Crown|3 Sky Scout|2 Skull Red Bird|3 Whiptail Crow|1 Cyber Falcon
      |1 Hayabusa Knight|1 Sonic Bird|3 Flying Kamakiri #1|1 Man-Eater Bug|1 Sangan
      |2 Elegant Egotist|2 Mountain|2 Rising Air Current|1 Mystical Space Typhoon|1 Heavy Storm|1 Pot of Greed|1 Raigeki
      |2 Rush Recklessly|1 Mirror Force|2 Trap Hole|1 Call of the Haunted|1 Magic Jammer` },
  { id: "embers", name: "Ash and Ember", place: "The glassworks", tier: 3, skill: 0.75, first: 1600, repeat: 720,
    line: "We finish each other's opponents.",
    deck: `3 UFO Turtle|3 Darkfire Soldier #1|2 Darkfire Soldier #2|1 Mr. Volcano|1 Tyhone #2|2 Giant Germ|1 Fireyarou
      |1 Jigen Bakudan|1 Princess of Tsurugi|1 Cannon Soldier|1 Flame Champion|1 Twin-Headed Fire Dragon|2 Nimble Momonga
      |3 Ookazi|3 Tremendous Fire|2 Hinotama|2 Final Flame|2 Molten Destruction|1 Pot of Greed|1 Dark Hole
      |2 Waboku|1 Messenger of Peace|2 Just Desserts|1 Mirror Force` },
  { id: "cog", name: "Professor Cog", place: "The tram depot", tier: 4, skill: 0.9, first: 2400, repeat: 900,
    line: "I have calculated your odds. I'll be kind and keep them to myself.",
    deck: `3 Oni Tank T-34|3 Overdrive|2 Gradius|2 Cannon Soldier|1 Jinzo|1 Giga-Tech Wolf|1 Slot Machine|1 Barrel Dragon
      |1 Launcher Spider|2 Cyber Falcon|2 Gearfried the Iron Knight|2 Goblin Attack Force|1 Sangan
      |1 Limiter Removal|3 Machine Conversion Factory|1 Pot of Greed|1 Raigeki|1 Mystical Space Typhoon|1 Heavy Storm
      |1 Premature Burial|1 Snatch Steal|1 Change of Heart|1 Nobleman of Crossout|1 Mirror Force|1 Call of the Haunted
      |2 Trap Hole|1 Waboku|1 Dust Tornado` },
  { id: "ovid", name: "Ovid", place: "The bakery, before dawn", tier: 4, skill: 1, first: 2400, repeat: 900,
    line: "Been up since three. So have they.",
    deck: `3 Berserk Gorilla|3 Enraged Battle Ox|3 Bazoo the Soul-Eater|2 Big-Tusked Mammoth|3 Giant Rat|2 King Tiger Wanghu|2 Gazelle the King of Mythical Beasts
      |1 Exiled Force|1 Breaker the Magical Warrior|2 Wild Nature's Release|2 Rush Recklessly|2 Enemy Controller|1 Pot of Greed|1 Snatch Steal
      |1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|1 Nobleman of Crossout|1 Mirror Force|1 Ring of Destruction|2 Sakuretsu Armor
      |1 Torrential Tribute|2 Bottomless Trap Hole` },
  { id: "bex", name: "Ferrywoman Bex", place: "The last ferry", tier: 5, skill: 1, first: 3000, repeat: 1000,
    line: "Fare first. The river doesn't give change.",
    deck: `3 Mother Grizzly|2 Mobius the Frost Monarch|2 7 Colored Fish|2 Gagagigo|2 Amphibious Bugroth MK-3|2 Sea Serpent Warrior of Darkness|1 Levia-Dragon - Daedalus
      |2 Yomi Ship|2 The Legendary Fisherman|1 Sangan|1 Breaker the Magical Warrior|1 Tribe-Infecting Virus|3 A Legendary Ocean|2 Salvage
      |1 Pot of Greed|1 Mystical Space Typhoon|1 Heavy Storm|2 Smashing Ground|2 Sakuretsu Armor|1 Mirror Force|1 Torrential Tribute
      |1 Ring of Destruction|1 Gravity Bind|1 Waboku|2 Bottomless Trap Hole` },
  { id: "hollis", name: "Hollis", place: "The quarry", tier: 5, skill: 1, first: 3000, repeat: 1000,
    line: "Stone first. Questions after.",
    deck: `3 Gemini Elf|3 Giant Soldier of Stone|2 Giant Rat|1 Exiled Force|2 Mad Dog of Darkness|2 Giant Orc|1 Man-Eater Bug
      |2 Big Shield Gardna|2 Goblin Attack Force|1 Sangan|2 Hyozanryu|1 Jinzo|1 Zombyra the Dark|2 Rush Recklessly
      |2 Axe of Despair|1 Smashing Ground|1 Hammer Shot|1 Fissure|1 Pot of Greed|1 Nobleman of Crossout|1 Mystical Space Typhoon
      |1 Heavy Storm|2 Sakuretsu Armor|2 Trap Hole|1 Mirror Force|1 Torrential Tribute` },
  { id: "anwen", name: "Keeper Anwen", place: "The lighthouse", tier: 6, skill: 1, first: 3200, repeat: 1100,
    line: "The light goes round. Sooner or later it finds you.",
    deck: `1 Black Luster Soldier - Envoy of the Beginning|2 Chaos Sorcerer|3 Shining Angel|3 Mystic Tomato|1 D.D. Warrior Lady|1 Spirit Reaper|2 D.D. Assailant|2 Magician of Faith
      |1 Breaker the Magical Warrior|1 Sangan|1 Jinzo|2 Asura Priest|1 Exiled Force|1 Pot of Greed|1 Graceful Charity
      |1 Delinquent Duo|1 Snatch Steal|1 Premature Burial|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|2 Book of Moon
      |1 Mirror Force|1 Ring of Destruction|1 Torrential Tribute|1 Call of the Haunted|2 Sakuretsu Armor|2 Bottomless Trap Hole` },
  { id: "sable", name: "Sable", place: "The shuttered clinic", tier: 6, skill: 1, first: 3200, repeat: 1100,
    line: "Hold still. Dragons can smell movement.",
    deck: `3 Masked Dragon|3 Element Dragon|1 Twin-Headed Behemoth|1 Red-Eyes Black Dragon|2 Kaiser Glider|2 Spear Dragon|2 Luster Dragon|1 Tyrant Dragon
      |2 Armed Dragon LV5|2 Armed Dragon LV3|1 Red-Eyes Darkness Dragon|1 Sangan|2 Stamping Destruction|1 Pot of Greed|1 Graceful Charity
      |1 Monster Reborn|1 Snatch Steal|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|2 Enemy Controller|1 Mirror Force
      |1 Ring of Destruction|2 Sakuretsu Armor|1 Torrential Tribute|2 Widespread Ruin` },
  { id: "quill", name: "Quill", place: "The reading room", tier: 7, skill: 1, first: 3600, repeat: 1200,
    line: "Quietly, please. You may lose as loudly as you like outside.",
    deck: `2 Mobius the Frost Monarch|2 Thestalos the Firestorm Monarch|1 Zaborg the Thunder Monarch|1 Jinzo|3 Magician of Faith|2 Spirit Reaper|3 Mystic Tomato
      |1 Sinister Serpent|1 Cyber Jar|1 Breaker the Magical Warrior|1 Sangan|1 D.D. Warrior Lady|1 Exiled Force|2 Soul Exchange|1 Pot of Greed|1 Graceful Charity
      |1 Delinquent Duo|1 Snatch Steal|1 Premature Burial|1 Heavy Storm|1 Mystical Space Typhoon|2 Nobleman of Crossout|2 Scapegoat
      |1 Mirror Force|1 Ring of Destruction|1 Torrential Tribute|1 Call of the Haunted|2 Sakuretsu Armor|1 Dust Tornado` },
  { id: "oriel", name: "Madame Oriel", place: "The little theatre", tier: 7, skill: 1, first: 3600, repeat: 1200,
    line: "Watch the hand, darling. No, the other one.",
    deck: `3 Skilled Dark Magician|2 Apprentice Magician|2 Old Vindictive Magician|3 Magician of Faith|1 Breaker the Magical Warrior|1 Dark Magician|1 Dark Magician Girl
      |2 Gemini Elf|1 Kycoo the Ghost Destroyer|2 Mystical Elf|1 Jinzo|1 Sangan|1 Gemini Elf|2 Rush Recklessly
      |1 Pot of Greed|1 Raigeki|1 Dark Hole|1 Swords of Revealing Light|1 Premature Burial|1 Mystical Space Typhoon|1 Heavy Storm
      |1 Book of Moon|2 Sakuretsu Armor|1 Mirror Force|1 Magic Cylinder|1 Torrential Tribute|1 Waboku|2 Smashing Ground
      |1 Call of the Haunted` },
  { id: "ilse", name: "Doctor Ilse", place: "The observatory", tier: 8, skill: 1, first: 4000, repeat: 1300,
    line: "I have seen how this ends. It is quite small from up here.",
    deck: `3 Mystic Tomato|2 Newdoria|1 Sangan|1 Witch of the Black Forest|2 Don Zaloog|1 Dark Necrofear|2 Kycoo the Ghost Destroyer
      |2 Gemini Elf|1 Jinzo|2 Summoned Skull|2 Spirit Reaper|1 Dark Ruler Ha Des|2 Nobleman of Crossout|1 Delinquent Duo
      |1 The Forceful Sentry|1 Confiscation|1 Change of Heart|1 Snatch Steal|1 Pot of Greed|1 Graceful Charity|1 Dark Hole
      |2 Smashing Ground|2 Bottomless Trap Hole|1 Mirror Force|1 Ring of Destruction|2 Sakuretsu Armor|1 Torrential Tribute|1 Dust Tornado` },
  { id: "tansy", name: "Tansy", place: "The greenhouses", tier: 8, skill: 1, first: 4000, repeat: 1300,
    line: "I raise tomatoes and soldiers. Both need pruning.",
    deck: `1 D.D. Warrior Lady|2 Gearfried the Iron Knight|2 D.D. Assailant|1 Exiled Force|2 Marauding Captain|3 Mataza the Zapper|2 Blade Knight|2 Goblin Attack Force
      |2 Mystic Swordsman LV2|2 Don Zaloog|1 Sangan|1 Command Knight|2 Reinforcement of the Army|1 The Warrior Returning Alive|1 Lightning Blade
      |2 Smashing Ground|1 Pot of Greed|1 Raigeki|1 Snatch Steal|1 Mystical Space Typhoon|1 Heavy Storm|1 Nobleman of Crossout
      |2 Sakuretsu Armor|1 Mirror Force|1 Ring of Destruction|1 Torrential Tribute|1 Call of the Haunted|1 Dust Tornado` },
  { id: "rook", name: "Rook", place: "The night foundry", tier: 9, skill: 1, first: 4400, repeat: 1400,
    line: "Nothing in my furnace stays gone.",
    deck: `3 Pyramid Turtle|2 Vampire Lord|2 Ryu Kokki|2 Spirit Reaper|2 Regenerating Mummy|3 Dragon Zombie|3 Armored Zombie
      |1 Despair from the Dark|1 Sangan|1 Breaker the Magical Warrior|2 Book of Life|2 Call of the Mummy|1 Pot of Greed|1 Graceful Charity
      |1 Monster Reborn|1 Premature Burial|1 Heavy Storm|1 Mystical Space Typhoon|2 Smashing Ground|2 Book of Moon|1 Mirror Force
      |1 Call of the Haunted|2 Sakuretsu Armor|1 Torrential Tribute|1 Dust Tornado` },
  { id: "juggler", name: "The Juggler", place: "The closed fairground", tier: 9, skill: 1, first: 4400, repeat: 1400,
    line: "Three in the air. Catch whichever burns least.",
    deck: `3 Des Koala|3 Stealth Bird|2 Lava Golem|2 Princess of Tsurugi|3 Giant Germ|2 Spirit Reaper|2 Nimble Momonga
      |1 Sangan|1 Magician of Faith|2 Wave-Motion Cannon|2 Level Limit - Area B|1 Messenger of Peace|2 Ookazi|1 Swords of Revealing Light
      |1 Pot of Greed|3 Secret Barrel|3 Just Desserts|1 Gravity Bind|1 Ring of Destruction|2 Ojama Trio|1 Magic Cylinder|1 Dark Hole` },
  { id: "curator", name: "The Curator", place: "The museum, after hours", tier: 10, skill: 1, first: 5500, repeat: 1600,
    line: "Every card in this building was won. Yours will look well by the window.",
    deck: `3 La Jinn the Mystical Genie of the Lamp|2 Gearfried the Iron Knight|2 Goblin Attack Force|2 Summoned Skull|1 Jinzo
      |1 Sangan|1 Witch of the Black Forest|3 Mystic Tomato|2 Magician of Faith|1 Man-Eater Bug|1 Wall of Illusion
      |1 Pot of Greed|1 Raigeki|1 Dark Hole|1 Change of Heart|1 Monster Reborn|1 Snatch Steal|1 Premature Burial
      |1 Mystical Space Typhoon|1 Heavy Storm|1 Delinquent Duo|2 Nobleman of Crossout|1 Axe of Despair|1 Swords of Revealing Light
      |1 Mirror Force|1 Call of the Haunted|1 Magic Jammer|2 Trap Hole|2 Dust Tornado` },
  { id: "founder", name: "The Founder", place: "The museum's locked wing", tier: 10,
    end: "So that is the last card. Keep it. I was tired of being the only one.", skill: 1, first: 8000, repeat: 2000,
    line: "I printed the first card in this city. Show me the last.",
    deck: `1 Black Luster Soldier - Envoy of the Beginning|1 Jinzo|1 Sangan|1 Witch of the Black Forest|3 La Jinn the Mystical Genie of the Lamp|2 Goblin Attack Force|3 Berserk Gorilla
      |2 Gemini Elf|3 Mystic Tomato|1 Breaker the Magical Warrior|1 Pot of Greed|1 Graceful Charity|1 Delinquent Duo|1 Snatch Steal
      |1 Change of Heart|1 Monster Reborn|1 Premature Burial|1 Raigeki|1 Dark Hole|1 Heavy Storm|1 Mystical Space Typhoon
      |2 Nobleman of Crossout|2 Smashing Ground|1 Mirror Force|1 Ring of Destruction|1 Torrential Tribute|1 Call of the Haunted|2 Sakuretsu Armor
      |1 Dust Tornado` },
];
