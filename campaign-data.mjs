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
];

// Opponents open in pairs (tiers). `skill` runs from 0 (careless) to 1 (no deliberate mistakes).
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
  { id: "curator", name: "The Curator", place: "The museum, after hours", tier: 4, skill: 1, first: 3000, repeat: 1000,
    line: "Every card in this building was won. Yours will look well by the window.",
    deck: `3 La Jinn the Mystical Genie of the Lamp|2 Gearfried the Iron Knight|2 Goblin Attack Force|2 Summoned Skull|1 Jinzo
      |1 Sangan|1 Witch of the Black Forest|3 Mystic Tomato|2 Magician of Faith|1 Man-Eater Bug|1 Wall of Illusion
      |1 Pot of Greed|1 Raigeki|1 Dark Hole|1 Change of Heart|1 Monster Reborn|1 Snatch Steal|1 Premature Burial
      |1 Mystical Space Typhoon|1 Heavy Storm|1 Delinquent Duo|2 Nobleman of Crossout|1 Axe of Despair|1 Swords of Revealing Light
      |1 Mirror Force|1 Call of the Haunted|1 Magic Jammer|2 Trap Hole|2 Dust Tornado` },
];
