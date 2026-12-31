// The structure decks the shop sells: every one released in the TCG before YF01. Edit this file, then run
// `npm run data`. The lists, with copies, are from each deck's Yugipedia page; a name with no number is one copy.
// `era` is the era it came out in, by release date. `after` is the checkpoint, [era, checkpoint], whose boss must be beaten first:
// the one that stands for the year before the deck's release (2002 is the first, 2010 the last but one and the last).
// The two decks of 2011 take the 5D's 2009–10 checkpoint, so that they aren't left until the campaign is over.
// `product` is the deck's TCGplayer product number, for its photo. Two have none there, and use a photo of our own (ownPhotos in campaign-data.mjs).
export const structureDecks = [
  { code: "SD1", title: "Dragon's Roar", set: "Structure Deck: Dragon's Roar", era: 1, after: [1, 3], product: 164642,
    cards: `Red-Eyes Darkness Dragon|Red-Eyes Black Dragon|2 Luster Dragon|Twin-Headed Behemoth|2 Armed Dragon LV3|2 Armed Dragon LV5|Red-Eyes Baby Dragon|Element Dragon
      |3 Masked Dragon|Snatch Steal|Mystical Space Typhoon|2 Nobleman of Crossout|Premature Burial|Swords of Revealing Light|Pot of Greed|Heavy Storm|3 Stamping Destruction
      |2 Creature Swap|2 Reload|The Graveyard in the Fourth Dimension|Call of the Haunted|Ceasefire|The Dragon's Bead|2 Dragon's Rage|Reckless Greed
      |2 Interdimensional Matter Transporter|Trap Jammer|Curse of Anubis` },
  { code: "SD2", title: "Zombie Madness", set: "Structure Deck: Zombie Madness", era: 1, after: [1, 3], product: 162470,
    cards: `Vampire Genesis|Master Kyonshee|Vampire Lord|Dark Dust Spirit|3 Pyramid Turtle|Spirit Reaper|2 Despair from the Dark|2 Ryu Kokki|Soul-Absorbing Bone Tower
      |Vampire Lady|Double Coston|2 Regenerating Mummy|Snatch Steal|Mystical Space Typhoon|Giant Trunade|Nobleman of Crossout|Pot of Greed|Card of Safe Return|Heavy Storm
      |2 Creature Swap|2 Book of Life|3 Call of the Mummy|2 Reload|Dust Tornado|Torrential Tribute|Magic Jammer|Reckless Greed|3 Compulsory Evacuation Device` },
  { code: "SD3", title: "Blaze of Destruction", set: "Structure Deck: Blaze of Destruction", era: 1, after: [1, 3], product: 164624,
    cards: `Infernal Flame Emperor|Great Angus|Blazing Inpachi|3 UFO Turtle|Little Chimera|2 Inferno|Molten Zombie|2 Solar Flare Dragon|2 Ultimate Baseball Kid
      |Raging Flame Sprite|Thestalos the Firestorm Monarch|Gaia Soul the Combustible Collective|Fox Fire|Snatch Steal|Mystical Space Typhoon|2 Molten Destruction
      |Nobleman of Crossout|Premature Burial|Pot of Greed|Tribute to The Doomed|Heavy Storm|Dark Room of Nightmare|Reload|2 Level Limit - Area B|Necklace of Command
      |Meteor of Destruction|2 Dust Tornado|Call of the Haunted|Jar of Greed|Spell Shield Type-8|2 Backfire` },
  { code: "SD4", title: "Fury from the Deep", set: "Structure Deck: Fury from the Deep", era: 1, after: [1, 3], product: 164625,
    cards: `Ocean Dragon Lord - Neo-Daedalus|7 Colored Fish|Sea Serpent Warrior of Darkness|Space Mambo|3 Mother Grizzly|Star Boy|Tribe-Infecting Virus|2 Fenrir
      |Amphibious Bugroth MK-3|Levia-Dragon - Daedalus|Mermaid Knight|Mobius the Frost Monarch|Unshaven Angler|Creeping Doom Manta|Snatch Steal|Mystical Space Typhoon
      |Premature Burial|Pot of Greed|Heavy Storm|3 A Legendary Ocean|Creature Swap|2 Reload|2 Salvage|Hammer Shot|Big Wave Small Wave|Dust Tornado|Call of the Haunted
      |2 Gravity Bind|Tornado Wall|Torrential Tribute|Spell Shield Type-8|Xing Zhen Hu` },
  { code: "SD5", title: "Warrior's Triumph", set: "Structure Deck: Warrior's Triumph", era: 2, after: [1, 3], product: 212814,
    cards: `Gilford the Legend|Warrior Lady of the Wasteland|Dark Blade|Goblin Attack Force|2 Gearfried the Iron Knight|Swift Gaia the Fierce Knight|Obnoxious Celtic Guard
      |Command Knight|2 Marauding Captain|Exiled Force|D.D. Warrior Lady|Mataza the Zapper|Mystic Swordsman LV2|Mystic Swordsman LV4|Ninja Grandmaster Sasuke
      |Gearfried the Swordmaster|Armed Samurai - Ben Kei|Divine Sword - Phoenix Blade|Snatch Steal|Mystical Space Typhoon|Giant Trunade|Lightning Blade|Heavy Storm
      |2 Reinforcement of the Army|The Warrior Returning Alive|Fusion Sword Murasame Blade|Wicked-Breaking Flamberge - Baou|Fairy of the Spring|2 Reload|Lightning Vortex
      |Swords of Concealing Light|Release Restraint|Call of the Haunted|Magic Jammer|Royal Decree|Blast with Chain` },
  { code: "SD6", title: "Spellcaster's Judgment", set: "Structure Deck: Spellcaster's Judgment", era: 2, after: [2, 1], product: 193682,
    cards: `Dark Eradicator Warlock|Mythical Beast Cerberus|Dark Magician|Gemini Elf|2 Magician of Faith|2 Skilled Dark Magician|2 Apprentice Magician|Chaos Command Magician
      |Breaker the Magical Warrior|Royal Magical Library|Tsukuyomi|Chaos Sorcerer|White Magician Pikeru|Blast Magician|Ebon Magician Curran|Rapid-Fire Magician
      |Magical Blast|Mystical Space Typhoon|Nobleman of Crossout|Premature Burial|Swords of Revealing Light|Mage Power|Heavy Storm|Diffusion Wave-Motion|Reload
      |Dark Magic Attack|Spell Absorption|Lightning Vortex|2 Magical Dimension|Mystic Box|Nightmare's Steelcage|Call of the Haunted|Spell Shield Type-8
      |Pitch-Black Power Stone|Divine Wrath|Magic Cylinder` },
  { code: "SD7", title: "Invincible Fortress", set: "Structure Deck: Invincible Fortress", era: 2, after: [2, 1], product: 164668,
    cards: `Exxod, Master of The Guard|Great Spirit|3 Giant Rat|Maharaghi|Guardian Sphinx|2 Gigantes|Stone Statue of the Aztecs|Golem Sentry|Hieracosphinx|Criosphinx
      |2 Moai Interceptor Cannons|Megarock Dragon|Guardian Statue|Medusa Worm|Sand Moth|Canyon|Mystical Space Typhoon|Premature Burial|Swords of Revealing Light
      |2 Shield & Sword|Magical Mallet|Hammer Shot|Ectoplasmer|Brain Control|Shifting Shadows|Waboku|Ultimate Offering|2 Magic Drain|Robbin' Goblin
      |2 Ordeal of a Traveler|Reckless Greed|2 Compulsory Evacuation Device` },
  { code: "SD8", title: "Lord of the Storm", set: "Structure Deck: Lord of the Storm", era: 2, after: [2, 1], product: 212813,
    cards: `Simorgh, Bird of Divinity|Sonic Shooter|Sonic Duck|Harpie Girl|Slate Warrior|2 Flying Kamakiri #1|2 Harpie Lady Sisters|Bladefly|Birdface|Silpheed
      |Lady Ninja Yae|Roc from the Valley of Haze|Harpie Lady 1|Harpie Lady 2|Harpie Lady 3|Swift Birdman Joe|Harpie's Pet Baby Dragon|Card Destruction
      |Mystical Space Typhoon|Nobleman of Crossout|2 Elegant Egotist|Heavy Storm|Reload|2 Harpies' Hunting Ground|Triangle Ecstasy Spark|Lightning Vortex
      |Hysteric Party|Aqua Chorus|Dust Tornado|Call of the Haunted|Magic Jammer|Dark Coffin|Reckless Greed|Sakuretsu Armor|Ninjitsu Art of Transformation|Icarus Attack` },
  { code: "SD09", title: "Dinosaur's Rage", set: "Structure Deck: Dinosaur's Rage", era: 2, after: [2, 1], product: 163780,
    cards: `Super Conductor Tyranno|Kabazauls|Sabersaurus|Mad Sword Beast|2 Gilasaurus|Dark Driceratops|2 Hyper Hammerhead|Black Tyranno|Tyranno Infinity|2 Hydrogeddon
      |Oxygeddon|Black Ptera|Black Stego|Ultimate Tyranno|Miracle Jurassic Egg|Babycerasaurus|Big Evolution Pill|Tail Swipe|Jurassic World|Sebek's Blessing|Riryoku
      |Mesmeric Control|Mystical Space Typhoon|Megamorph|Heavy Storm|Lightning Vortex|2 Magical Mallet|Hunting Instinct|Survival Instinct|Volcanic Eruption
      |Seismic Shockwave|Magical Arm Shield|Negate Attack|Goblin Out of the Frying Pan|Malfunction|Fossil Excavation` },
  { code: "SD10", title: "Machine Re-Volt", set: "Structure Deck: Machine Re-Volt", era: 2, after: [2, 2], product: 196441,
    cards: `Ancient Gear Gadjiltron Dragon|Ancient Gear Gadjiltron Chimera|Ancient Gear Engineer|Boot-Up Soldier - Dread Dynamo|Mechanicalchaser|Green Gadget|Red Gadget
      |Yellow Gadget|Cannon Soldier|Gear Golem the Moving Fortress|2 Heavy Mech Support Platform|Ancient Gear Golem|Ancient Gear Beast|Ancient Gear Soldier|2 Ancient Gear
      |Ancient Gear Cannon|Ancient Gear Workshop|Ancient Gear Tank|Ancient Gear Explosive|Ancient Gear Fist|Ancient Gear Factory|Ancient Gear Drill|Ancient Gear Castle
      |Mystical Space Typhoon|Limiter Removal|Heavy Storm|Enemy Controller|Weapon Change|Machine Duplication|Pot of Avarice|Stronghold the Moving Fortress
      |Ultimate Offering|2 Sakuretsu Armor|Micro Ray|Rare Metalmorph|Covering Fire|Roll Out!` },
  { code: "SDRL", title: "Rise of the Dragon Lords", set: "Rise of the Dragon Lords Structure Deck", era: 2, after: [2, 2],
    cards: `Felgrand Dragon|Darkblaze Dragon|Herald of Creation|Decoy Dragon|Spear Cretin|Gilford the Lightning|Morphing Jar|2 Kaiser Sea Horse|Tyrant Dragon
      |Twin-Headed Behemoth|Guardian Angel Joan|Horus the Black Flame Dragon LV6|2 Masked Dragon|The Creator|The Creator Incarnate|Flame Ruler|Majestic Mech - Goryu
      |Snipe Hunter|Trade-In|Foolish Burial|Soul Exchange|Giant Trunade|The Shallow Grave|Premature Burial|A Wingbeat of Giant Dragon|Terraforming|Big Bang Shot
      |Mystik Wok|Lightning Vortex|Brain Control|2 Mausoleum of the Emperor|Malevolent Catastrophe|Dust Tornado|Call of the Haunted|Magic Jammer|Sakuretsu Armor
      |Draining Shield` },
  { code: "SDDE", title: "The Dark Emperor", set: "The Dark Emperor Structure Deck", era: 2, after: [2, 3],
    cards: `Caius the Shadow Monarch|Dimensional Alchemist|Samsara Kaiser|Golden Homunculus|Helios - The Primordial Sun|D.D. Warrior|Kycoo the Ghost Destroyer
      |2 Bazoo the Soul-Eater|Exiled Force|D.D. Warrior Lady|D.D. Scout Plane|Chaosrider Gustaph|Gren Maju Da Eiza|2 D.D. Survivor|D.D.M. - Different Dimension Master
      |2 Banisher of the Radiance|D.D. Assailant|D.D.R. - Different Dimension Reincarnation|Mystical Space Typhoon|Nobleman of Crossout|Soul Release
      |Reinforcement of the Army|Dark Core|Big Bang Shot|Enemy Controller|Lightning Vortex|Brain Control|2 Dimensional Fissure|By Order of the Emperor
      |Return from the Different Dimension|Torrential Tribute|Bottomless Trap Hole|Sakuretsu Armor|Karma Cut|D.D. Dynamite|Macro Cosmos` },
  { code: "SDZW", title: "Zombie World", set: "Zombie World Structure Deck", era: 3, after: [2, 3], product: 158877,
    cards: `Red-Eyes Zombie Dragon|Malevolent Mech - Goku En|Paladin of the Cursed Dragon|Gernia|Patrician of Darkness|Royal Keeper|2 Pyramid Turtle|Master Kyonshee
      |Spirit Reaper|Getsu Fuhma|Ryu Kokki|2 Regenerating Mummy|Des Lacooda|Marionette Mite|Plague Wolf|2 Zombie Master|Zombie World|Spell Shattering Arrow|Cold Wave
      |Magical Stone Excavation|Card of Safe Return|Creature Swap|Book of Life|Call of the Mummy|Terraforming|Pot of Avarice|Shrink|Field Barrier|Soul Taker
      |Ribbon of Rebirth|Card Destruction|Imperial Iron Wall|Dust Tornado|Bottomless Trap Hole|Tutan Mask|Waboku|Magical Arm Shield` },
  { code: "SDSC", title: "Spellcaster's Command", set: "Spellcaster's Command Structure Deck", era: 3, after: [3, 1], product: 176852,
    cards: `Endymion, the Master Magician|Disenchanter|Defender, the Magical Knight|Hannibal Necromancer|Summoner Monk|Dark Red Enchanter|Skilled Dark Magician
      |2 Apprentice Magician|Old Vindictive Magician|Magical Marionette|Breaker the Magical Warrior|Magical Plant Mandragola|Royal Magical Library|Blast Magician
      |Mythical Beast Cerberus|Mei-Kou, Master of Barriers|Crystal Seer|Magical Exemplar|Magical Citadel of Endymion|Spell Power Grasp|Magicians Unite|Mist Body
      |Malevolent Nuzzler|Giant Trunade|Fissure|Swords of Revealing Light|Mage Power|Terraforming|Enemy Controller|Book of Moon|Magical Blast|Magical Dimension|Twister
      |Field Barrier|Magician's Circle|2 Pitch-Black Power Stone|Tower of Babel|Magic Cylinder` },
  { code: "SDWS", title: "Warriors' Strike", set: "Warriors' Strike Structure Deck", era: 3, after: [3, 1], product: 174709,
    cards: `Phoenix Gearfried|Evocator Chevalier|Featherizer|Gemini Soldier|Spell Striker|Freed the Matchless General|Marauding Captain|Exiled Force|D.D. Warrior Lady
      |Card Trooper|Gemini Summoner|2 Blazewing Butterfly|D.D. Warrior|2 Future Samurai|Field-Commander Rahz|Dark Valkyria|Supervise|Mind Control|Burden of the Mighty
      |Silent Doom|Hidden Armory|Nightmare's Steelcage|Mystical Space Typhoon|Ekibyo Drakmord|Reinforcement of the Army|Big Bang Shot|Divine Sword - Phoenix Blade
      |Double Summon|Symbols of Duty|Swing of Memories|Unleash Your Power!|Dark Bribe|Kunai with Chain|Sakuretsu Armor|Soul Resurrection|Justi-Break|Birthright
      |Gemini Trap Hole` },
  { code: "SDMM", title: "Machina Mayhem", set: "Machina Mayhem Structure Deck", era: 3, after: [3, 2], product: 210207,
    cards: `Machina Fortress|Machina Gearframe|Machina Peacekeeper|Scrap Recycler|Commander Covington|Machina Soldier|Machina Sniper|Machina Defender|Machina Force
      |Cipher Soldier|Blast Sphere|2 Heavy Mech Support Platform|Cyber Dragon|Proto-Cyber Dragon|Green Gadget|Red Gadget|Yellow Gadget|2 Armored Cybern|Cyber Valley
      |The Big Saturn|Machina Armored Unit|Prohibition|Swords of Revealing Light|Shrink|Frontline Base|Machine Duplication|Inferno Reckless Summon|Hand Destruction
      |Card Trader|Solidarity|Time Machine|Dimensional Prison|Metalmorph|Rare Metalmorph|Ceasefire|Compulsory Evacuation Device|2 Roll Out!` },
  { code: "SDMA", title: "Marik", set: "Structure Deck: Marik (TCG)", era: 3, after: [3, 2], product: 123752,
    cards: `Gil Garth|Mystic Tomato|Viser Des|Legendary Fiend|Dark Jeroid|Newdoria|2 Gravekeeper's Spy|Gravekeeper's Curse|2 Gravekeeper's Guard|Gravekeeper's Spear Soldier
      |Gravekeeper's Chief|Gravekeeper's Cannonholder|2 Gravekeeper's Assailant|Lava Golem|Drillago|Bowganian|Gravekeeper's Commandant|Gravekeeper's Visionary
      |Gravekeeper's Descendant|Mystical Space Typhoon|Nightmare's Steelcage|Creature Swap|Book of Moon|Dark Room of Nightmare|2 Necrovalley|Foolish Burial
      |Magical Stone Excavation|Allure of Darkness|Acid Trap Hole|Mirror Force|Skull Invitation|Coffin Seller|Nightmare Wheel|Metal Reflect Slime
      |Malevolent Catastrophe|Dark Illusion|Mystical Beast of Serket|Temple of the Kings` },
  { code: "SDDL", title: "Dragunity Legion", set: "Dragunity Legion Structure Deck", era: 3, after: [3, 2], product: 164653,
    cards: `Dragunity Arma Leyvaten|Dragunity Arma Mystletainn|Dragunity Aklys|Dragunity Dux|Dragunity Legionnaire|Dragunity Tribus|Dragunity Darkspear|Dragunity Militum
      |Dragunity Primus Pilus|Dragunity Brandistock|Dragunity Javelin|Mist Valley Falcon|Hunter Owl|Garuda the Wind Spirit|Flying Kamakiri #1|Spear Dragon
      |Twin-Headed Behemoth|Armed Dragon LV3|Armed Dragon LV5|2 Masked Dragon|Dragon Ravine|Dragon Mastery|United We Stand|Mage Power|Dragon's Gunfire
      |Stamping Destruction|Creature Swap|Monster Reincarnation|Foolish Burial|Card Destruction|Windstorm of Etaqua|Relieve Monster|Legacy of Yata-Garasu
      |Final Attack Orders|Mirror Force|Dragon's Rage|Bottomless Trap Hole|Spiritual Wind Art - Miyabi|Icarus Attack` },
  { code: "SDLS", title: "Lost Sanctuary", set: "Lost Sanctuary Structure Deck", era: 3, after: [3, 2], product: 57362,
    cards: `Master Hyperion|The Agent of Mystery - Earth|The Agent of Miracles - Jupiter|The Agent of Judgment - Saturn|The Agent of Wisdom - Mercury|The Agent of Creation - Venus
      |The Agent of Force - Mars|Mystical Shine Ball|Splendid Venus|Tethys, Goddess of Light|Victoria|Athena|Marshmallon|Hecatrice|Shining Angel|Soul of Purity and Light
      |Airknight Parshath|Nova Summoner|Zeradias, Herald of Heaven|Honest|Hanewata|Consecrated Light|Cards from the Sky|Valhalla, Hall of the Fallen|Terraforming
      |Smashing Ground|2 The Sanctuary in the Sky|Celestial Transformation|Burial from a Different Dimension|Mausoleum of the Emperor|Solidarity|The Fountain in the Sky
      |Divine Punishment|Return from the Different Dimension|Torrential Tribute|Beckoning Light|2 Miraculous Descent|Solemn Judgment` },
];
