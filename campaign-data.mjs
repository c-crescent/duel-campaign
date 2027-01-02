// All campaign content. Edit this file, then run `npm run data`.
// Decks are card names; the build checks that every card exists and is within limits.
export const starters = ["Starter Deck: Yugi", "Starter Deck: Kaiba", "Starter Deck: Joey", "Starter Deck: Pegasus",
  "Starter Deck: Yugi Evolution", "Starter Deck: Kaiba Evolution"];

// The GX and 5D's starter decks, sold only in the shop. Each holds one copy of every card in its set. `after` is the
// checkpoint, [era, checkpoint], whose boss must be beaten first, as for structure decks: the year before its release.
export const laterStarters = [
  { set: "Starter Deck 2006", after: [2, 1] },
  { set: "Starter Deck: Jaden Yuki", after: [2, 2] },
  { set: "Starter Deck: Syrus Truesdale", after: [2, 2] },
  { set: "Starter Deck: Yu-Gi-Oh! 5D's", after: [2, 3] },
  { set: "Starter Deck: Yu-Gi-Oh! 5D's 2009", after: [3, 1] },
  { set: "Starter Deck: Duelist Toolbox", after: [3, 2] },
];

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
  DR1: 216731,  DB2: 194469,  DR2: 216732,  DP1: 213056,  DP2: 213402,  DR3: 216734,  DP03: 213406,  DP05: 213418,  DP04: 213422,  PP01: 177539,  DR04: 133798,  DP06: 213414,  DP07: 213427,  GLD1: 57194,  RP01: 166469,  PP02: 177540,  DP08: 213438,  GLD2: 32125,  DPYG: 148265,  RP02: 166470,  HA01: 33771,  DP09: 213446,  DPKB: 35090,  GLD3: 35507,  HA02: 35744,  HA03: 216872,  DP10: 213452,  HA04: 216881,  DP11: 213413,  GLD4: 47605,
  "Starter Deck: Yugi": 153326, "Starter Deck: Kaiba": 153329, "Starter Deck: Joey": 153334, "Starter Deck: Pegasus": 153335,
  "Starter Deck: Yugi Evolution": 212811, "Starter Deck: Kaiba Evolution": 212808,
  "Starter Deck 2006": 164585,
  "Starter Deck: Jaden Yuki": 141258,
  "Starter Deck: Syrus Truesdale": 501355,
  "Starter Deck: Yu-Gi-Oh! 5D's": 250492,
  "Starter Deck: Yu-Gi-Oh! 5D's 2009": 265232,
  "Starter Deck: Duelist Toolbox": 164615,
};

// Photos kept in the repository, for products TCGplayer has none of. The owner supplied them.
export const ownPhotos = { DB1: "art/DB1.jpg", DLG1: "art/DLG1.jpg", SDRL: "art/SDRL.webp", SDDE: "art/SDDE.webp" };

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
  DR1: [332, 355, 70, 0, 68, 0],
  DB2: [400, 725, 18, 12, 14, 11],
  DR2: [257, 450, 1, 1, 1, 0],
  DP1: [400, 713, 12, 9, 11, 11],
  DP05: [400, 400, 89, 0, 90, 1],
  DP04: [249, 451, 1, 3, 3, 0],
  DR04: [250, 448, 2, 2, 3, 1],
  DP06: [256, 480, 2, 0, 2, 0],
  RP01: [400, 737, 19, 18, 18, 19],
  RP02: [400, 723, 17, 19, 22, 19],
  HA04: [257, 456, 1, 0, 0, 0],
};

// The outline of each starter deck, structure deck and Gold Series box in its photo, which the game cuts everything else off:
// [width, height, outline, then any holes to see through], with the points as "x,y" in the photo's pixels.
export const photoOutlines = {
  "Starter Deck: Yugi": [400, 579, "49,12 51,76 14,76 13,548 17,569 386,570 387,82 359,81 357,79 359,17 357,12 325,9 59,8", "145,41 145,47 150,53 166,55 240,56 250,53 254,48 253,42 244,35 219,35 205,24 193,24 181,34 153,34"],
  "Starter Deck: Kaiba": [400, 593, "27,1 30,45 27,47 1,47 1,591 398,591 398,50 366,48 365,1"],
  "Starter Deck: Joey": [400, 594, "35,1 32,64 1,66 3,592 397,591 398,63 370,60 371,3"],
  "Starter Deck: Pegasus": [400, 603, "31,1 32,67 2,69 1,595 5,601 394,600 398,597 398,73 376,65 378,1"],
  "Starter Deck: Yugi Evolution": [200, 300, "28,21 28,257 49,261 170,256 170,59 148,56 147,26"],
  "Starter Deck: Kaiba Evolution": [400, 573, "42,13 353,13 353,66 380,69 380,559 24,558 24,66 42,66"],
  "Starter Deck 2006": [400, 606, "14,0 14,60 0,61 0,605 399,605 399,61 383,60 383,0", "160,28 160,32 164,35 241,34 241,28 237,25 211,25 203,17 197,18 191,25 167,25"],
  "Starter Deck: Jaden Yuki": [309, 500, "2,1 3,488 41,495 304,485 303,78 259,77 256,74 257,11 144,7 117,4 96,5", "94,38 97,44 112,45 106,46 143,45 172,47 176,40 173,33 144,32 141,28 137,27 128,29 126,32 96,32"],
  "Starter Deck: Syrus Truesdale": [309, 500, "304,2 236,3 207,6 184,5 49,12 50,76 3,79 3,485 266,495 302,488", "212,38 208,32 181,34 176,29 166,30 162,36 136,35 133,39 133,44 139,48 169,45 207,46 208,44 209,46"],
  "Starter Deck: Yu-Gi-Oh! 5D's": [272, 452, "228,12 6,27 11,405 50,444 263,404 263,180 256,181 263,175 263,107 254,111 252,109 256,103 262,104 263,67"],
  "Starter Deck: Yu-Gi-Oh! 5D's 2009": [400, 400, "271,3 256,4 254,6 229,6 217,9 209,8 207,10 148,13 145,15 88,19 87,21 90,26 90,67 87,71 90,74 91,80 87,90 91,101 88,109 91,111 91,117 88,118 88,121 91,123 91,137 89,138 89,143 91,144 89,184 94,373 133,399 143,399 190,386 191,384 288,357 313,348 314,259 316,256 316,240 314,238 316,234 317,156 319,146 318,130 315,127 315,122 319,122 320,71 315,67 314,62 307,57 308,53 297,42 297,38 289,29 276,7"],
  "Starter Deck: Duelist Toolbox": [306, 553, "250,2 229,4 23,5 15,10 5,10 4,15 1,16 4,490 8,501 30,522 54,550 62,548 70,542 73,543 75,539 82,539 88,533 93,533 106,526 121,524 146,513 148,509 155,509 296,449 296,440 300,436 300,382 294,342 301,303 301,130 305,79 301,73 301,67 275,37"],
  GLD1: [200, 150, "198,12 182,2 6,10 2,131 10,146 15,147 178,127"],
  GLD2: [400, 231, "47,1 0,197 0,206 15,230 373,229 399,205 398,194 392,178 390,164 366,78 348,0"],
  GLD3: [400, 352, "0,0 0,351 399,351 399,0 315,0 310,3 308,1 305,3 303,0"],
  GLD4: [157, 198, "125,10 37,6 38,41 35,47 36,59 39,65 41,141 49,191 65,185 116,159 118,156 118,143 121,133 121,100 123,98 122,77 125,66 124,56 127,34"],
  SD1: [400, 605, "42,17 40,89 18,98 18,585 379,584 381,104 333,93 335,84 335,20 325,18", "140,49 142,58 146,60 233,60 239,53 238,46 233,42 202,42 197,37 191,35 182,37 177,42 145,42 142,44"],
  SD2: [280, 450, "7,5 5,20 5,161 7,191 8,435 37,442 275,434 276,242 273,223 276,218 276,74 234,71 234,15", "84,39 85,46 87,47 155,49 158,46 159,40 155,34 132,34 126,28 115,28 111,33 86,32"],
  SD3: [400, 454, "70,4 68,22 69,76 66,77 63,259 65,437 97,449 112,449 179,442 220,441 337,431 340,421 343,79 345,77 297,74 299,7", "149,37 150,42 155,45 221,44 225,38 224,33 220,30 196,30 190,24 183,25 179,30 154,30 150,33"],
  SD4: [400, 578, "47,18 47,64 21,68 19,73 19,469 21,471 19,474 19,558 379,557 379,425 376,418 379,414 379,346 372,334 376,331 380,335 378,308 380,298 380,240 378,238 380,235 380,188 378,185 380,182 380,69 342,67 339,65 341,19", "147,50 148,57 154,61 234,61 240,60 243,57 243,49 240,45 228,43 208,44 201,36 190,36 184,43 153,44"],
  SD5: [400, 710, "32,55 30,60 30,89 5,90 0,93 0,644 132,643 339,632 389,627 392,605 393,551 392,420 388,416 389,413 392,413 392,391 387,387 388,384 393,385 390,379 392,373 391,109 345,105 343,103 341,73", "216,98 216,96 204,95 192,88 183,89 173,94 155,94 155,96"],
  SD6: [400, 584, "29,15 24,107 22,222 25,537 29,560 61,569 212,558 360,552 382,549 379,532 372,104 319,98 317,55 312,50", "134,61 134,70 139,74 213,82 222,82 225,80 226,76 222,66 191,62 185,55 176,55 171,60 137,58"],
  SD7: [395, 605, "0,0 0,604 394,604 394,0", "136,47 142,39 186,37 192,31 209,31 214,37 256,39 263,47 256,55 142,56"],
  SD8: [377, 564, "50,19 49,70 47,72 22,71 20,79 21,533 353,533 354,222 351,195 353,194 354,76 353,70 333,71 329,68 330,20"],
  SD09: [281, 450, "4,4 5,438 35,444 271,436 271,73 233,71 230,68 230,13", "84,33 85,40 94,43 155,44 157,42 157,34 153,31 130,31 127,27 118,26 113,30 89,29"],
  SD10: [355, 548, "27,26 28,515 64,521 328,512 328,102 286,101 282,99 282,35", "118,59 119,66 122,68 196,70 200,65 200,61 196,56 174,56 161,50 156,50 152,52 151,55 122,54"],
  SDZW: [296, 467, "220,26 26,43 34,413 77,440 263,389 269,96 222,82", "91,66 94,70 103,70 153,64 157,61 158,55 154,51 134,53 128,48 122,48 115,55 95,57 91,62"],
  SDSC: [366, 640, "298,4 26,6 14,16 11,68 9,70 10,85 6,87 4,93 4,149 6,152 7,583 50,637 298,621 332,621 354,619 357,616 358,306 356,300 358,293 359,94 354,90 328,88 322,84 315,84 310,80 301,81 297,79 296,65 306,14", "207,46 202,40 177,34 176,32 158,29 134,35 132,37 125,37 123,39 115,40 109,44 107,52 109,57 114,60 129,60 136,58 201,58 205,56"],
  SDWS: [300, 492, "235,0 5,22 6,100 4,101 7,153 6,225 8,232 12,456 18,460 19,464 28,469 34,469 36,473 45,476 49,482 57,487 73,488 285,429 294,88 291,79 279,65"],
  SDMM: [400, 407, "65,0 65,404 331,404 331,0"],
  SDMA: [229, 359, "180,5 15,11 6,17 6,335 39,352 218,316 223,72 221,68 187,51 186,11", "70,36 70,42 73,44 129,40 129,34 127,32 103,25 96,25 95,27 78,33 73,33"],
  SDDL: [400, 619, "47,21 41,29 41,70 37,73 19,76 21,599 380,599 380,74 378,72 358,72 356,70 356,32 354,24 344,18 56,18", "143,64 143,69 145,70 252,70 252,64 249,59 200,42 154,55 145,60"],
  SDLS: [236, 400, "10,17 24,15.5 195,11.5 197,66 230,75 230,351 45,389 10,373 8,90", "73,52 82,44 95,40 104,35 114,40 130,45 135,54 128,56 75,56"],
};

// Given for finishing the campaign. The one card in the game that isn't in card-pool.csv.
export const reward = { passcode: 75326861, name: "Dark Highlander", era: 3, print: "YF01-EN001" };

// Cards that have been another version, under another number, since a release. A save that holds an old number gets the
// new one, so nobody loses a card. These three moved to era 1, which plays the 2005 version.
export const oldNumbers = { "Aqua Chorus": 95132338, "Metalmorph": 511006005, "Toon Gemini Elf": 42386471 };

// YGOResources has no picture of the World Championship prize cards, so these are Yugipedia's files, linked like the
// portraits and never stored here.
export const cardPhotos = {
  "Ulevo": "Ulevo-WCS-EN-UR-UE.png",
  "Meteo the Matchless": "MeteotheMatchless-WCS-EN-UR-UE.png",
  "King of Destruction - Xexex": "KingofDestructionXexex-WCS-EN-UR-UE.jpg",
  "Queen of Fate - Eternia": "QueenofFateEternia-WCS-EN-UR-UE.png",
  "Testament of the Arcane Lords": "TestamentoftheArcaneLords-WCPS-AE-SR-UE-RP.jpg",
  "Armament of the Lethal Lords": "ArmamentoftheLethalLords-WCPS-EN-UR-UE.jpg",
  "Chimaera, the Master of Beasts": "ChimaeratheMasterofBeasts-WCPS-AE-SR-UE-RP.jpg",
  "Emperor of Lightning": "EmperorofLightning-WCPS-EN-UR-UE.png",
  "Tyr, the Vanquishing Warlord": "TyrtheVanquishingWarlord-WCPS-AE-SR-UE-RP.png",
  "Lorelei, the Symphonic Arsenal": "LoreleitheSymphonicArsenal-WCPS-EN-UR-UE.png",
  "Aggiba, the Malevolent Sh'nn S'yo": "AggibatheMalevolentShnnSyo-2010-AE-SR-UE-RP.jpg",
  "Skuna, the Leonine Rakan": "SkunatheLeonineRakan-WCPS-EN-UR-UE.png",
  "Stardust Divinity": "StardustDivinity-2011-AE-SR-UE-RP.png",
  "Get Your Game On!": "GetYourGameOn-WCPS-EN-C-UE.png",
  "Grizzly, the Red Star Beast": "GrizzlytheRedStarBeast-2010-EN-UR-UE.jpg",
};

// `after`: how many different opponents must be beaten before the pack is sold.
export const packs = [
  { set: "Legend of Blue Eyes White Dragon", code: "LOB", after: 0, era: 1 },
  { set: "Metal Raiders", code: "MRD", after: 2, era: 1 },
  { set: "Magic Ruler", code: "MRL", after: 4, era: 1 },
  { set: "Pharaoh's Servant", code: "PSV", after: 6, era: 1 },
  { set: "Labyrinth of Nightmare", code: "LON", after: 10, era: 1 },
  { set: "Legacy of Darkness", code: "LOD", after: 10, era: 1 },
  { set: "Pharaonic Guardian", code: "PGD", after: 14, era: 1 },
  { set: "Magician's Force", code: "MFC", after: 14, era: 1 },
  { set: "Dark Crisis", code: "DCR", after: 18, era: 1 },
  { set: "Invasion of Chaos", code: "IOC", after: 20, era: 1 },
  { set: "Ancient Sanctuary", code: "AST", after: 20, era: 1 },
  { set: "Soul of the Duelist", code: "SOD", after: 20, era: 1 },
  { set: "Rise of Destiny", code: "RDS", after: 24, era: 1 },
  { set: "Flaming Eternity", code: "FET", after: 24, era: 1 },
  { set: "The Lost Millennium", code: "TLM", after: 30, era: 2 },
  { set: "Cybernetic Revolution", code: "CRV", after: 30, era: 2 },
  { set: "Elemental Energy", code: "EEN", after: 32, era: 2 },
  { set: "Shadow of Infinity", code: "SOI", after: 32, era: 2 },
  { set: "Enemy of Justice", code: "EOJ", after: 36, era: 2 },
  { set: "Power of the Duelist", code: "POTD", after: 40, era: 2 },
  { set: "Cyberdark Impact", code: "CDIP", after: 40, era: 2 },
  { set: "Strike of Neos", code: "STON", after: 44, era: 2 },
  { set: "Force of the Breaker", code: "FOTB", after: 44, era: 2 },
  { set: "Tactical Evolution", code: "TAEV", after: 46, era: 2 },
  { set: "Gladiator's Assault", code: "GLAS", after: 50, era: 2 },
  { set: "Phantom Darkness", code: "PTDN", after: 50, era: 2 },
  { set: "Light of Destruction", code: "LODT", after: 54, era: 2 },
  { set: "The Duelist Genesis", code: "TDGS", after: 60, era: 3 },
  { set: "Crossroads of Chaos", code: "CSOC", after: 60, era: 3 },
  { set: "Crimson Crisis", code: "CRMS", after: 64, era: 3 },
  { set: "Raging Battle", code: "RGBT", after: 64, era: 3 },
  { set: "Ancient Prophecy", code: "ANPR", after: 70, era: 3 },
  { set: "Stardust Overdrive", code: "SOVR", after: 70, era: 3 },
  { set: "Absolute Powerforce", code: "ABPF", after: 74, era: 3 },
  { set: "The Shining Darkness", code: "TSHD", after: 74, era: 3 },
  { set: "Duelist Revolution", code: "DREV", after: 80, era: 3 },
  { set: "Starstrike Blast", code: "STBL", after: 80, era: 3 },
  { set: "Storm of Ragnarok", code: "STOR", after: 84, era: 3 },
  { set: "Extreme Victory", code: "EXVC", after: 84, era: 3 },
];

// The other packs sold in shops: reprint sets, Duelist Packs and the sets of new cards outside the core boosters.
// `format` says how a pack is made up and what it costs (PACK_FORMATS in campaign.js). Each opens with the booster
// released before it, and stands in that booster's era.
export const otherPacks = [
  { set: "Dark Beginning 1", code: "DB1", format: "reprint", after: 20, era: 1 },
  { set: "Dark Revelation Volume 1", code: "DR1", format: "reprint", after: 24, era: 1 },
  { set: "Dark Beginning 2", code: "DB2", format: "reprint", after: 30, era: 2 },
  { set: "Dark Revelation Volume 2", code: "DR2", format: "reprint", after: 30, era: 2 },
  { set: "Duelist Pack: Jaden Yuki", code: "DP1", format: "duelist", after: 32, era: 2 },
  { set: "Duelist Pack: Chazz Princeton", code: "DP2", format: "duelist", after: 32, era: 2 },
  { set: "Dark Revelation Volume 3", code: "DR3", format: "reprint", after: 40, era: 2 },
  { set: "Duelist Pack: Jaden Yuki 2", code: "DP03", format: "duelist", after: 40, era: 2 },
  { set: "Duelist Pack: Aster Phoenix", code: "DP05", format: "duelist", after: 40, era: 2 },
  { set: "Duelist Pack: Zane Truesdale", code: "DP04", format: "duelist", after: 44, era: 2 },
  { set: "Premium Pack (TCG)", code: "PP01", format: "premium", after: 44, era: 2 },
  { set: "Dark Revelation Volume 4", code: "DR04", format: "reprint", after: 50, era: 2 },
  { set: "Duelist Pack: Jaden Yuki 3", code: "DP06", format: "duelist", after: 50, era: 2 },
  { set: "Duelist Pack: Jesse Anderson", code: "DP07", format: "duelist", after: 50, era: 2 },
  { set: "Gold Series", code: "GLD1", format: "gold", after: 50, era: 2 },
  { set: "Retro Pack", code: "RP01", format: "retro", after: 54, era: 2 },
  { set: "Premium Pack 2 (TCG)", code: "PP02", format: "premium", after: 54, era: 2 },
  { set: "Dark Legends", code: "DLG1", format: "reprint", after: 60, era: 3 },
  { set: "Duelist Pack: Yusei", code: "DP08", format: "duelist", after: 60, era: 3 },
  { set: "Gold Series 2009", code: "GLD2", format: "gold", after: 64, era: 3 },
  { set: "Duelist Pack: Yugi", code: "DPYG", format: "duelist", after: 64, era: 3 },
  { set: "Retro Pack 2", code: "RP02", format: "retro", after: 64, era: 3 },
  { set: "Hidden Arsenal", code: "HA01", format: "hidden", after: 70, era: 3 },
  { set: "Duelist Pack: Yusei 2", code: "DP09", format: "duelist", after: 70, era: 3 },
  { set: "Duelist Pack: Kaiba", code: "DPKB", format: "duelist", after: 74, era: 3 },
  { set: "Gold Series 3", code: "GLD3", format: "gold", after: 74, era: 3 },
  { set: "Hidden Arsenal 2", code: "HA02", format: "hidden", after: 74, era: 3 },
  { set: "Hidden Arsenal 3", code: "HA03", format: "hidden", after: 80, era: 3 },
  { set: "Duelist Pack: Yusei 3", code: "DP10", format: "duelist", after: 80, era: 3 },
  { set: "Hidden Arsenal 4: Trishula's Triumph", code: "HA04", format: "hidden", after: 84, era: 3 },
  { set: "Duelist Pack: Crow", code: "DP11", format: "duelist", after: 84, era: 3 },
  { set: "Gold Series 4: Pyramids Edition", code: "GLD4", format: "gold", after: 84, era: 3 },
];

// Each era has three checkpoints of ten opponents: nine, then a boss. `era` and `checkpoint` (both 1 to 3) say where an
// opponent stands; the ban list and the opponent screen go by them. `tier` orders them: a tier opens once the ones
// before it are beaten. `added` marks the five of each checkpoint that came after the first four, which old saves are
// read without. A deck before a boss uses no card from a later checkpoint's boosters. The last opponent ends the
// campaign. Strength comes from the deck lists alone. `face` names the card whose art is the opponent's portrait; without it,
// their strongest monster. `portrait` names their Duel Links portrait on Yugipedia, which is shown when it loads. `bestOf: 3` makes a boss: it can also be beaten over a match, played with `match` (a `deck`,
// `extra`, `side` and a `swap` made from the second game on), or without `match` with its own deck.
export const opponents = [
  // Duel Monsters, checkpoint 1
  { id: "pim", name: "Serenity", place: "The hospital rooftop", face: "Goddess with the Third Eye", portrait: "SerenityWheeler", era: 1, checkpoint: 1, tier: 1, first: 700, repeat: 700,
    deck: `3 Mystical Elf|2 Maiden of the Moonlight|2 Goddess with the Third Eye|2 Dancing Elf|3 Petit Angel|2 Fairy's Gift|2 The Unhappy Maiden|2 Gift of The Mystical Elf
      |2 Red Medicine|2 Waboku|1 Elf's Light|1 Pot of Greed|1 Dark Hole|1 Monster Reborn|1 Fissure|1 Trap Hole|2 Dark Elf|2 Ancient Elf|2 Water Omotics|2 Tongyo|2 Nemuriko
      |2 Witch's Apprentice` },
  { id: "lark", name: "Bandit Keith", place: "The cave beneath the castle", face: "Barrel Dragon", portrait: "BanditKeith", added: true, era: 1, checkpoint: 1, tier: 1, first: 700, repeat: 700,
    deck: `2 Barrel Dragon|3 Slot Machine|2 Zoa|2 Metalzoa|2 Launcher Spider|3 Cannon Soldier|3 Giga-Tech Wolf|2 Gradius|2 7 Completed|2 Machine Conversion Factory
      |1 Pot of Greed|1 Raigeki|1 Dark Hole|1 Monster Reborn|1 Heavy Storm|1 Sangan|2 Fissure|2 Trap Hole|1 Mirror Force|1 Call of the Haunted|2 Kojikocy|2 Uraby
      |1 Giant Soldier of Stone` },
  { id: "tobin", name: "Weevil", place: "The forest arena", face: "Great Moth", portrait: "WeevilUnderwood", added: true, era: 1, checkpoint: 1, tier: 1, first: 700, repeat: 700,
    deck: `3 Basic Insect|3 Petit Moth|1 Great Moth|3 Killer Needle|2 Insect Soldiers of the Sky|3 Flying Kamakiri #1|2 Man-Eater Bug|2 Hunter Spider|2 Jirai Gumo
      |2 Laser Cannon Armor|2 Forest|1 Insect Barrier|1 Cocoon of Evolution|1 Pot of Greed|1 Dark Hole|1 Monster Reborn|1 Fissure|1 Trap Hole|2 Kumootoko
      |2 Girochin Kuwagata|2 Leghul|2 Bladefly` },
  { id: "mortimer", name: "Rex Raptor", place: "The wasteland arena", face: "Two-Headed King Rex", portrait: "RexRaptor", added: true, era: 1, checkpoint: 1, tier: 2, first: 700, repeat: 700,
    deck: `3 Two-Headed King Rex|3 Uraby|1 Serpent Night Dragon|3 Mammoth Graveyard|2 Crawling Dragon #2|2 Tyhone|2 Koumori Dragon|2 Lesser Dragon|2 Curse of Dragon
      |1 Red-Eyes Black Dragon|2 Wasteland|1 Pot of Greed|1 Dark Hole|1 Monster Reborn|1 Fissure|3 Trap Hole|2 Turtle Tiger|2 Armored Starfish|2 Kojikocy|2 Battle Ox
      |2 Hyosube` },
  { id: "bramble", name: "Téa", place: "The dance studio", face: "Shining Friendship", portrait: "TéaGardner", era: 1, checkpoint: 1, tier: 2, first: 700, repeat: 700,
    deck: `2 Shining Friendship|2 Fairy's Gift|2 Maiden of the Moonlight|3 Mystical Sheep #1|2 Dark Elf|3 Ancient Elf|2 Magician of Faith|3 Mystical Elf|2 Waboku|1 Pot of Greed
      |1 Dark Hole|1 Monster Reborn|1 Fissure|1 Trap Hole|2 La Jinn the Mystical Genie of the Lamp|2 Battle Ox|2 7 Colored Fish|2 Uraby|2 Neo the Magic Swordsman
      |2 Celtic Guardian|2 Mammoth Graveyard` },
  { id: "marge", name: "Mako", place: "The sea arena", face: "The Legendary Fisherman", portrait: "MakoTsunami", added: true, era: 1, checkpoint: 1, tier: 2, first: 700, repeat: 700,
    deck: `3 7 Colored Fish|3 The Legendary Fisherman|2 Umi|2 Great White|2 Fire Kraken|2 Jellyfish|2 Flying Penguin|2 Island Turtle|2 High Tide Gyojin|1 Pot of Greed
      |1 Dark Hole|1 Monster Reborn|1 Fissure|1 Trap Hole|2 Hyosube|2 Yado Karu|2 Water Omotics|2 Tongyo|2 Red Archery Girl|2 Mother Grizzly|2 Aqua Madoor|1 Sky Scout` },
  { id: "dell", name: "Joey", place: "The street outside the card shop", face: "Red-Eyes Black Dragon", portrait: "JoeyWheeler", added: true, era: 1, checkpoint: 1, tier: 3, first: 700, repeat: 700,
    deck: `1 Red-Eyes Black Dragon|3 Time Wizard|2 Baby Dragon|3 Polymerization|3 Flame Manipulator|2 Masaki the Legendary Swordsman|2 Gearfried the Iron Knight|1 Jinzo
      |2 Tiger Axe|2 Kojikocy|2 Skull Dice|2 Graceful Dice|1 Pot of Greed|1 Raigeki|1 Dark Hole|1 Monster Reborn|1 Heavy Storm|1 Sangan|2 Fissure|2 Trap Hole
      |1 Mirror Force|1 Call of the Haunted|2 La Jinn the Mystical Genie of the Lamp|1 Battle Ox`,
    extra: `2 Flame Swordsman|1 Thousand Dragon` },
  { id: "vesper", name: "Pegasus", place: "The castle on the island", face: "Relinquished", portrait: "MaximillionPegasus", era: 1, checkpoint: 1, tier: 3, first: 700, repeat: 700,
    deck: `3 Toon World|3 Toon Summoned Skull|2 Blue-Eyes Toon Dragon|2 Toon Mermaid|1 Manga Ryu-Ran|2 Relinquished|2 Black Illusion Ritual|2 Sonic Bird
      |2 Senju of the Thousand Hands|3 Magician of Faith|2 Parrot Dragon|1 Pot of Greed|1 Raigeki|1 Dark Hole|1 Monster Reborn|1 Heavy Storm|1 Sangan|2 Fissure|2 Trap Hole
      |1 Mirror Force|1 Call of the Haunted|2 La Jinn the Mystical Genie of the Lamp|2 Battle Ox` },
  { id: "cog", name: "Mai", place: "The meadow arena", face: "Harpie Lady Sisters", portrait: "MaiValentine", era: 1, checkpoint: 1, tier: 3, first: 700, repeat: 700,
    deck: `3 Harpie Lady|3 Harpie Lady Sisters|3 Elegant Egotist|2 Cyber Harpie Lady|1 Harpie's Pet Dragon|3 Sky Scout|2 Blue-Winged Crown|2 Mountain|2 Rising Air Current
      |1 Pot of Greed|1 Raigeki|1 Dark Hole|1 Monster Reborn|1 Heavy Storm|1 Sangan|2 Fissure|2 Trap Hole|1 Mirror Force|1 Call of the Haunted|2 Whiptail Crow
      |2 Skull Red Bird|2 Hayabusa Knight|1 Winged Dragon, Guardian of the Fortress #1` },
  { id: "ovid", name: "Yugi (Duelist Kingdom)", place: "The castle's duel tower", face: "Dark Magician", portrait: "YugiMuto", era: 1, checkpoint: 1, tier: 4, bestOf: 3, first: 3000, repeat: 700,
    deck: `3 Dark Magician|3 Summoned Skull|2 Curse of Dragon|1 Gaia The Fierce Knight|1 Buster Blader|3 Celtic Guardian|3 Magician of Faith|1 Kuriboh|2 Man-Eater Bug
      |2 Wall of Illusion|2 Mystical Elf|1 Pot of Greed|1 Raigeki|1 Dark Hole|1 Monster Reborn|1 Change of Heart|1 Heavy Storm|1 Sangan|1 Witch of the Black Forest
      |1 Mirror Force|2 Trap Hole|2 Waboku|1 Swords of Revealing Light|2 Fissure|1 La Jinn the Mystical Genie of the Lamp`,
    // The best-of-three is played with a tournament deck of the time.
    match: {
      deck: `1 Cyber Jar|1 Hayabusa Knight|3 Summoned Skull|3 Magician of Faith|1 Sangan|3 7 Colored Fish|1 La Jinn the Mystical Genie of the Lamp|2 Man-Eater Bug|2 Wall of Illusion
      |2 Mask of Darkness|1 Witch of the Black Forest|1 Blue-Eyes White Dragon|1 Maha Vailo|1 Change of Heart|1 Monster Reborn|3 Malevolent Nuzzler|1 Heavy Storm
      |2 Tribute to The Doomed|1 Pot of Greed|2 Fissure|1 Dark Hole|1 The Forceful Sentry|1 Swords of Revealing Light|3 Trap Hole|1 Ceasefire|2 Waboku|1 Magic Jammer
      |1 Magic Drain|1 Solemn Judgment`,
      side: "1 Raigeki|1 Snatch Steal|1 Mirror Force|2 La Jinn the Mystical Genie of the Lamp",
      swap: { out: "1 Ceasefire|1 Magic Drain|1 Blue-Eyes White Dragon|2 Mask of Darkness", in: "1 Raigeki|1 Snatch Steal|1 Mirror Force|2 La Jinn the Mystical Genie of the Lamp" } } },
  // Duel Monsters, checkpoint 2
  { id: "inkwell", name: "Strings", place: "The pier warehouse", face: "Revival Jam", portrait: "Strings", added: true, era: 1, checkpoint: 2, tier: 5, first: 700, repeat: 700,
    deck: `2 Summoned Skull|1 Jinzo|3 Revival Jam|3 Humanoid Slime|3 Giant Germ|2 Jam Breeding Machine|2 Infinite Cards|1 Slifer the Sky Dragon|2 Slime Toad|1 Pot of Greed
      |1 Dark Hole|1 Monster Reborn|1 Sangan|1 Mystical Space Typhoon|2 Sakuretsu Armor|1 Trap Hole|1 Fissure|2 Luster Dragon|2 Archfiend Soldier|2 Gemini Elf|2 Gagagigo
      |2 Dark Blade|2 Great Angus` },
  { id: "latch", name: "Lumis and Umbra", place: "The glass rooftop", face: "The Masked Beast", portrait: "LumisandUmbra", added: true, era: 1, checkpoint: 2, tier: 5, first: 700, repeat: 700,
    deck: `2 The Masked Beast|2 Curse of the Masked Beast|3 Masked Sorcerer|2 Mask of Darkness|2 Mask of Restrict|2 Mask of Weakness|2 Mask of the Accursed
      |2 Melchid the Four-Face Beast|2 Grand Tiki Elder|2 Mask of Brutality|2 Sonic Bird|1 Pot of Greed|1 Dark Hole|1 Monster Reborn|1 Sangan|1 Mystical Space Typhoon
      |2 Sakuretsu Armor|1 Trap Hole|1 Fissure|2 Luster Dragon|2 Archfiend Soldier|2 Gemini Elf|2 Gagagigo` },
  { id: "hoshi", name: "Odion", place: "The blimp's lower deck", face: "Statue of the Wicked", portrait: "Odion", added: true, era: 1, checkpoint: 2, tier: 5, first: 700, repeat: 700,
    deck: `2 Summoned Skull|1 Jinzo|1 Call of the Haunted|1 Magic Cylinder|3 Man-Eater Bug|3 Statue of the Wicked|2 Dust Tornado|2 Magic Jammer|2 Seven Tools of the Bandit
      |1 Trap Master|2 Mirage of Nightmare|2 Ordeal of a Traveler|1 Pot of Greed|1 Dark Hole|1 Raigeki|1 Monster Reborn|1 Sangan|1 Mystical Space Typhoon|1 Heavy Storm
      |2 Sakuretsu Armor|1 Mirror Force|1 Ring of Destruction|1 Torrential Tribute|1 Snatch Steal|2 Nobleman of Crossout|2 Luster Dragon|1 Archfiend Soldier` },
  { id: "hild", name: "Espa Roba", place: "The department store roof", face: "Jinzo", portrait: "EspaRoba", added: true, era: 1, checkpoint: 2, tier: 6, first: 700, repeat: 700,
    deck: `1 Jinzo|2 Ancient Brain|2 Dark Elf|3 Summoned Skull|3 Giant Germ|2 Kycoo the Ghost Destroyer|2 Mystic Tomato|1 Pot of Greed|1 Dark Hole|1 Monster Reborn|1 Sangan
      |1 Mystical Space Typhoon|2 Sakuretsu Armor|1 Trap Hole|1 Fissure|2 Luster Dragon|2 Archfiend Soldier|2 Gemini Elf|2 Gagagigo|2 Dark Blade|2 Great Angus
      |2 Nin-Ken Dog|2 Opticlops` },
  { id: "osric", name: "Marik", place: "The top of the duel tower", face: "The Winged Dragon of Ra", portrait: "MarikIshtar", added: true, era: 1, checkpoint: 2, tier: 6, first: 700, repeat: 700,
    deck: `3 Lava Golem|1 The Winged Dragon of Ra|3 Hinotama|2 Ookazi|2 Helpoemer|3 Newdoria|2 Makyura the Destructor|2 Nightmare Wheel|2 Coffin Seller|2 Spirit Reaper
      |3 Mystic Tomato|2 Des Koala|1 Pot of Greed|1 Dark Hole|1 Raigeki|1 Monster Reborn|1 Sangan|1 Mystical Space Typhoon|1 Heavy Storm|2 Sakuretsu Armor|1 Mirror Force
      |1 Ring of Destruction|1 Torrential Tribute|1 Snatch Steal` },
  { id: "bex", name: "Kaiba", place: "The city square", face: "Blue-Eyes White Dragon", portrait: "SetoKaiba", era: 1, checkpoint: 2, tier: 6, first: 700, repeat: 700,
    deck: `3 Blue-Eyes White Dragon|1 Obelisk the Tormentor|3 Lord of D.|2 The Flute of Summoning Dragon|3 Kaiser Sea Horse|2 X-Head Cannon|2 Y-Dragon Head|2 Z-Metal Tank
      |2 Battle Ox|2 Ring of Destruction|1 Pot of Greed|1 Dark Hole|1 Raigeki|1 Monster Reborn|1 Sangan|1 Mystical Space Typhoon|1 Heavy Storm|2 Sakuretsu Armor
      |1 Mirror Force|1 Torrential Tribute|1 Snatch Steal|2 Nobleman of Crossout|2 Luster Dragon|2 Archfiend Soldier`,
    extra: `2 XYZ-Dragon Cannon|1 XY-Dragon Cannon` },
  { id: "anwen", name: "Arkana", place: "The magic hall", face: "Skilled Dark Magician", portrait: "Arkana", era: 1, checkpoint: 2, tier: 7, first: 700, repeat: 700,
    deck: `3 Dark Magician|3 Skilled Dark Magician|2 Thousand Knives|2 Magician of Faith|2 Apprentice Magician|2 Soul Exchange|2 Mystical Elf|2 Old Vindictive Magician
      |1 Pot of Greed|1 Dark Hole|1 Monster Reborn|1 Sangan|1 Mystical Space Typhoon|2 Sakuretsu Armor|1 Trap Hole|1 Fissure|2 Luster Dragon|2 Archfiend Soldier
      |2 Gemini Elf|2 Gagagigo|2 Dark Blade|2 Great Angus|1 Nin-Ken Dog` },
  { id: "sable", name: "Bakura", place: "The graveyard at night", face: "Dark Necrofear", portrait: "YamiBakura", era: 1, checkpoint: 2, tier: 7, first: 700, repeat: 700,
    deck: `3 Dark Necrofear|2 Destiny Board|1 Spirit Message "I"|1 Spirit Message "N"|1 Spirit Message "A"|1 Spirit Message "L"|3 Newdoria|2 Headless Knight
      |2 The Earl of Demise|2 Dark Ruler Ha Des|2 Spirit Reaper|3 Mystic Tomato|1 Pot of Greed|1 Dark Hole|1 Raigeki|1 Monster Reborn|1 Sangan|1 Mystical Space Typhoon
      |1 Heavy Storm|2 Sakuretsu Armor|1 Mirror Force|1 Ring of Destruction|1 Torrential Tribute|1 Snatch Steal|2 Nobleman of Crossout|2 Luster Dragon` },
  { id: "quill", name: "Ishizu", place: "The museum's Egyptian wing", face: "Necrovalley", portrait: "IshizuIshtar", era: 1, checkpoint: 2, tier: 7, first: 700, repeat: 700,
    deck: `3 Gravekeeper's Spy|3 Gravekeeper's Spear Soldier|2 Gravekeeper's Assailant|2 Gravekeeper's Guard|1 Gravekeeper's Chief|2 Necrovalley|2 Rite of Spirit
      |2 Gravekeeper's Cannonholder|2 Mudora|2 Kelbek|2 Agido|1 Pot of Greed|1 Dark Hole|1 Raigeki|1 Monster Reborn|1 Sangan|1 Mystical Space Typhoon|1 Heavy Storm
      |2 Sakuretsu Armor|1 Mirror Force|1 Ring of Destruction|1 Torrential Tribute|1 Snatch Steal|2 Nobleman of Crossout|2 Luster Dragon` },
  { id: "oriel", name: "Yugi (Battle City)", place: "The finals platform", face: "Slifer the Sky Dragon", portrait: "YamiYugi", era: 1, checkpoint: 2, tier: 8, bestOf: 3, first: 3000, repeat: 700,
    deck: `1 Slifer the Sky Dragon|2 Dark Magician Girl|1 Dark Magician|1 Buster Blader|2 Skilled Dark Magician|3 Magician of Faith|1 Jinzo|1 Kuriboh|1 Pot of Greed
      |1 Graceful Charity|1 Dark Hole|1 Raigeki|1 Monster Reborn|1 Change of Heart|1 Snatch Steal|1 Heavy Storm|1 Harpie's Feather Duster|3 Mystical Space Typhoon
      |1 Mirror Force|1 Ring of Destruction|1 Call of the Haunted|1 Imperial Order|1 Delinquent Duo|1 Confiscation|1 The Forceful Sentry|1 Sangan
      |1 Witch of the Black Forest|1 Premature Burial|3 Gemini Elf|3 Mystic Tomato`,
    // The best-of-three is played with a tournament deck of the time.
    match: {
      deck: `1 Sangan|1 Witch of the Black Forest|1 Jinzo|3 Gemini Elf|3 Mystic Tomato|2 Don Zaloog|1 Kycoo the Ghost Destroyer|1 Sinister Serpent|1 Magician of Faith|1 Yata-Garasu
      |1 Fiber Jar|1 Raigeki|1 Dark Hole|1 Change of Heart|1 Snatch Steal|1 Nobleman of Crossout|1 Heavy Storm|1 Harpie's Feather Duster|3 Mystical Space Typhoon|1 Pot of Greed
      |1 Graceful Charity|1 Delinquent Duo|1 Confiscation|1 The Forceful Sentry|1 Mirage of Nightmare|1 Monster Reborn|1 Premature Burial|1 Imperial Order|1 Call of the Haunted
      |1 Ring of Destruction|1 Mirror Force|3 Drop Off`,
      side: "3 Electric Snake|1 Exiled Force|1 White Magical Hat|1 Kycoo the Ghost Destroyer|1 Airknight Parshath|1 Painful Choice|1 Scapegoat|3 Book of Moon|2 Torrential Tribute",
      swap: { out: "2 Drop Off|1 Magician of Faith|1 Imperial Order", in: "2 Torrential Tribute|1 Exiled Force|1 Airknight Parshath" } } },
  // Duel Monsters, checkpoint 3
  { id: "paz", name: "Solomon Muto", place: "The back room of the game shop", face: "Exodia the Forbidden One", portrait: "SolomonMuto", added: true, era: 1, checkpoint: 3, tier: 9, first: 700, repeat: 700,
    deck: `1 Exodia the Forbidden One|1 Right Arm of the Forbidden One|1 Left Arm of the Forbidden One|1 Right Leg of the Forbidden One|1 Left Leg of the Forbidden One
      |3 Mystic Tomato|2 Magician of Faith|3 Mystical Elf|2 Giant Soldier of Stone|1 Pot of Greed|1 Heavy Storm|2 Smashing Ground|1 Mystical Space Typhoon
      |2 Sakuretsu Armor|1 Nobleman of Crossout|1 Book of Moon|1 Torrential Tribute|2 Luster Dragon|2 Insect Knight|2 Archfiend Soldier|2 Gemini Elf|2 Gagagigo
      |2 Mad Dog of Darkness|2 Blazing Inpachi|1 Dark Blade` },
  { id: "wen", name: "Gozaburo", place: "The virtual boardroom", face: "Exodia Necross", portrait: "GozaburoKaiba", added: true, era: 1, checkpoint: 3, tier: 9, first: 700, repeat: 700,
    deck: `3 Exodia Necross|3 Contract with Exodia|1 Exodia the Forbidden One|1 Right Arm of the Forbidden One|1 Left Arm of the Forbidden One|1 Right Leg of the Forbidden One
      |1 Left Leg of the Forbidden One|3 Mystic Tomato|2 Giant Germ|1 Pot of Greed|1 Heavy Storm|2 Smashing Ground|1 Mystical Space Typhoon|2 Sakuretsu Armor
      |1 Nobleman of Crossout|1 Book of Moon|1 Torrential Tribute|1 Snatch Steal|1 Premature Burial|1 Ring of Destruction|1 Call of the Haunted
      |1 Breaker the Magical Warrior|2 Luster Dragon|2 Insect Knight|2 Archfiend Soldier|2 Gemini Elf|1 Gagagigo` },
  { id: "clement", name: "Vivian Wong", place: "The championship dojo", face: "King Tiger Wanghu", added: true, era: 1, checkpoint: 3, tier: 9, first: 700, repeat: 700,
    deck: `3 Luster Dragon #2|3 Tiger Axe|3 King Tiger Wanghu|2 Dragon Seeker|2 Mystic Swordsman LV4|2 A Feather of the Phoenix|2 Kaiser Glider|1 Pot of Greed|1 Heavy Storm
      |2 Smashing Ground|1 Mystical Space Typhoon|2 Sakuretsu Armor|1 Nobleman of Crossout|1 Book of Moon|1 Torrential Tribute|2 Luster Dragon|2 Insect Knight
      |2 Archfiend Soldier|2 Gemini Elf|2 Gagagigo|2 Mad Dog of Darkness|1 Blazing Inpachi` },
  { id: "ignacio", name: "Rebecca", place: "The university library", face: "The Unfriendly Amazon", portrait: "RebeccaHawkins", added: true, era: 1, checkpoint: 3, tier: 10, first: 700, repeat: 700,
    deck: `3 The Unfriendly Amazon|3 Shadow Ghoul|3 Cannon Soldier|2 Fire Princess|2 Cure Mermaid|2 Mystic Tomato|1 Sinister Serpent|1 Pot of Greed|1 Heavy Storm
      |2 Smashing Ground|1 Mystical Space Typhoon|2 Sakuretsu Armor|1 Nobleman of Crossout|1 Book of Moon|1 Torrential Tribute|2 Luster Dragon|2 Insect Knight
      |2 Archfiend Soldier|2 Gemini Elf|2 Gagagigo|2 Mad Dog of Darkness|2 Blazing Inpachi` },
  { id: "vala", name: "Mokuba", place: "The theme park gates", face: "Kaibaman", portrait: "MokubaKaiba", added: true, era: 1, checkpoint: 3, tier: 10, first: 700, repeat: 700,
    deck: `3 Kaibaman|3 Blue-Eyes White Dragon|3 Kaiser Glider|2 Lord of D.|2 The Flute of Summoning Dragon|3 Kaiser Sea Horse|1 Cyber Jar|1 Ring of Destruction|1 Pot of Greed
      |1 Heavy Storm|2 Smashing Ground|1 Mystical Space Typhoon|2 Sakuretsu Armor|1 Nobleman of Crossout|1 Book of Moon|1 Torrential Tribute|2 Luster Dragon
      |2 Insect Knight|2 Archfiend Soldier|2 Gemini Elf|2 Gagagigo|2 Mad Dog of Darkness` },
  { id: "ilse", name: "Duke Devlin", place: "The dice arcade", face: "Dice Jar", portrait: "DukeDevlin", era: 1, checkpoint: 3, tier: 10, first: 700, repeat: 700,
    deck: `3 Dice Jar|2 Graceful Dice|2 Skull Dice|3 Sasuke Samurai #4|2 Blowback Dragon|2 Gamble|1 Pot of Greed|1 Heavy Storm|2 Smashing Ground|1 Mystical Space Typhoon
      |2 Sakuretsu Armor|1 Nobleman of Crossout|1 Book of Moon|1 Torrential Tribute|2 Luster Dragon|2 Insect Knight|2 Archfiend Soldier|2 Gemini Elf|2 Gagagigo
      |2 Mad Dog of Darkness|2 Blazing Inpachi|2 Dark Blade` },
  { id: "rook", name: "Mana", place: "The palace courtyard", face: "Dark Magician Girl", era: 1, checkpoint: 3, tier: 11, first: 700, repeat: 700,
    deck: `3 Dark Magician Girl|2 Dark Magician|3 Apprentice Magician|3 Skilled Dark Magician|2 Magician of Faith|2 Dark Magic Attack|2 Mystical Elf|2 Old Vindictive Magician
      |1 Pot of Greed|1 Heavy Storm|2 Smashing Ground|1 Mystical Space Typhoon|2 Sakuretsu Armor|1 Nobleman of Crossout|1 Book of Moon|1 Torrential Tribute|2 Luster Dragon
      |2 Insect Knight|2 Archfiend Soldier|2 Gemini Elf|2 Gagagigo|1 Mad Dog of Darkness` },
  { id: "juggler", name: "Noah", place: "The virtual garden", face: "Shinato, King of a Higher Plane", portrait: "NoahKaiba", era: 1, checkpoint: 3, tier: 11, first: 700, repeat: 700,
    deck: `3 Shinato, King of a Higher Plane|3 Shinato's Ark|3 Manju of the Ten Thousand Hands|3 Senju of the Thousand Hands|2 Sonic Bird|2 Asura Priest|2 Tsukuyomi
      |1 Pot of Greed|1 Heavy Storm|2 Smashing Ground|1 Mystical Space Typhoon|2 Sakuretsu Armor|1 Nobleman of Crossout|1 Book of Moon|1 Torrential Tribute|2 Luster Dragon
      |2 Insect Knight|2 Archfiend Soldier|2 Gemini Elf|2 Gagagigo|2 Mad Dog of Darkness` },
  { id: "curator", name: "Rafael", place: "The cliff above the ruins", face: "Guardian Grarl", portrait: "Rafael", era: 1, checkpoint: 3, tier: 11, first: 700, repeat: 700,
    deck: `3 Guardian Grarl|2 Gravity Axe - Grarl|2 Guardian Ceal|1 Shooting Star Bow - Ceal|1 Guardian Baou|1 Wicked-Breaking Flamberge - Baou|1 Guardian Elma
      |2 Goblin Attack Force|2 Zombyra the Dark|1 Butterfly Dagger - Elma|2 Reinforcement of the Army|2 D.D. Warrior Lady|1 Pot of Greed|1 Heavy Storm|2 Smashing Ground
      |1 Mystical Space Typhoon|2 Sakuretsu Armor|1 Nobleman of Crossout|1 Book of Moon|1 Torrential Tribute|1 Snatch Steal|1 Premature Burial|1 Ring of Destruction
      |1 Call of the Haunted|1 Breaker the Magical Warrior|2 Luster Dragon|2 Insect Knight|1 Archfiend Soldier` },
  { id: "founder", name: "Yugi (Pharaoh)", place: "The stone tablet chamber", face: "Black Luster Soldier - Envoy of the Beginning", portrait: "YamiYugi(Events)", era: 1, checkpoint: 3, tier: 12,
    end: "That is where it began. It did not end there. Go and see what came next.", bestOf: 3, first: 3000, repeat: 700,
    deck: `1 Slifer the Sky Dragon|1 Black Luster Soldier - Envoy of the Beginning|1 Dark Magician of Chaos|3 D.D. Warrior Lady|2 Kycoo the Ghost Destroyer
      |3 D.D. Assailant|2 Magician of Faith|2 Skilled Dark Magician|1 Pot of Greed|1 Snatch Steal|1 Heavy Storm|1 Mystical Space Typhoon|1 Premature Burial
      |1 Ring of Destruction|1 Torrential Tribute|2 Sakuretsu Armor|2 Smashing Ground|1 Book of Moon|1 Breaker the Magical Warrior|1 Call of the Haunted
      |1 Sinister Serpent|1 Tribe-Infecting Virus|3 Gemini Elf|2 Mystic Tomato|2 Scapegoat|1 Reinforcement of the Army|1 Nobleman of Crossout`,
    // The best-of-three is played with a tournament deck of the time.
    match: {
      deck: `1 Black Luster Soldier - Envoy of the Beginning|2 Blade Knight|1 Breaker the Magical Warrior|3 D.D. Assailant|3 D.D. Warrior Lady|1 Fiber Jar|2 Kycoo the Ghost Destroyer
      |1 Magical Scientist|1 Sinister Serpent|1 Tribe-Infecting Virus|1 Emergency Provisions|3 Enemy Controller|1 Heavy Storm|1 Mirage of Nightmare|1 Mystical Space Typhoon
      |1 Painful Choice|1 Pot of Greed|1 Premature Burial|2 Reinforcement of the Army|3 Scapegoat|2 Smashing Ground|1 Snatch Steal|1 Bottomless Trap Hole|1 Ring of Destruction
      |3 Sakuretsu Armor|1 Torrential Tribute`,
      side: "1 Jinzo|1 Cipher Soldier|1 Confiscation|2 Giant Trunade|2 Nobleman of Crossout|1 The Forceful Sentry|1 Ceasefire|3 Dust Tornado|2 Hallowed Life Barrier|1 Pikeru's Circle of Enchantment",
      swap: { out: "1 Emergency Provisions|1 Magical Scientist|1 Mirage of Nightmare", in: "1 Jinzo|2 Nobleman of Crossout" } } },
  // GX, checkpoint 1
  { id: "ace", name: "Syrus", place: "The Slifer Red dorm", face: "Cyber Summon Blaster", portrait: "SyrusTruesdale", added: true, era: 2, checkpoint: 1, tier: 13, first: 1000, repeat: 1000,
    deck: `3 Steamroid|3 Gyroid|2 Drillroid|2 Jetroid|2 UFOroid|2 Power Bond|1 Limiter Removal|2 Patroid|1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon
      |1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus|2 Insect Knight|2 Dark Blade
      |2 Gagagigo`,
    extra: `2 Steam Gyroid|2 UFOroid Fighter` },
  { id: "volta", name: "Bastion", place: "The chalkboard room", face: "Water Dragon", portrait: "BastionMisawa", added: true, era: 2, checkpoint: 1, tier: 13, first: 1000, repeat: 1000,
    deck: `3 Hydrogeddon|3 Oxygeddon|2 Water Dragon|2 Bonding - H2O|3 Alpha The Magnet Warrior|2 Beta The Magnet Warrior|2 Gamma The Magnet Warrior
      |1 Valkyrion the Magna Warrior|1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon
      |1 Call of the Haunted|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus|2 Insect Knight|2 Dark Blade|1 Gagagigo` },
  { id: "puddle", name: "Alexis", place: "The lakeside dock", face: "Cyber Blader", portrait: "AlexisRhodes", added: true, era: 2, checkpoint: 1, tier: 13, first: 1000, repeat: 1000,
    deck: `3 Etoile Cyber|3 Blade Skater|3 Cyber Tutu|3 Cyber Gymnast|2 Cyber Prima|2 Polymerization|2 Fusion Gate|1 Heavy Storm|1 Sangan|2 Smashing Ground
      |1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus
      |2 Insect Knight|2 Dark Blade|1 Gagagigo`,
    extra: `3 Cyber Blader` },
  { id: "drake", name: "Missy", place: "The forest path", face: "Insect Princess", added: true, era: 2, checkpoint: 1, tier: 14, first: 1000, repeat: 1000,
    deck: `3 Howling Insect|3 Chainsaw Insect|1 Insect Queen|3 Insect Knight|2 Insect Princess|1 Man-Eater Bug|2 Insect Barrier|2 Insect Imitation|1 Heavy Storm|1 Sangan
      |2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon
      |2 Great Angus|2 Dark Blade|2 Gagagigo|2 Mad Dog of Darkness` },
  { id: "myrtle", name: "Dr. Crowler", place: "The duel arena", face: "Ancient Gear Golem", portrait: "DrVellianCrowler", added: true, era: 2, checkpoint: 1, tier: 14, first: 1000, repeat: 1000,
    deck: `3 Ancient Gear Golem|3 Ancient Gear Beast|3 Ancient Gear Soldier|2 Ancient Gear|2 Ancient Gear Cannon|2 Ancient Gear Castle|2 Ancient Gear Drill|1 Limiter Removal
      |1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|2 Gemini Elf
      |2 Archfiend Soldier|2 Luster Dragon|2 Great Angus|2 Insect Knight|2 Dark Blade|1 Gagagigo` },
  { id: "otto", name: "Tania", place: "The jungle colosseum", face: "Amazoness Tiger", era: 2, checkpoint: 1, tier: 14, first: 1000, repeat: 1000,
    deck: `3 Amazoness Swords Woman|3 Amazoness Paladin|3 Amazoness Fighter|2 Amazoness Tiger|2 Amazoness Blowpiper|2 Amazoness Chain Master|2 Amazoness Archers
      |1 Amazoness Spellcaster|1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted
      |2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus|2 Insect Knight|2 Dark Blade|1 Gagagigo` },
  { id: "nell", name: "Camula", place: "The castle on the lake", face: "Vampire Genesis", era: 2, checkpoint: 1, tier: 15, first: 1000, repeat: 1000,
    deck: `1 Vampire Genesis|3 Vampire Lady|2 Vampire Baby|3 Pyramid Turtle|2 Call of the Mummy|2 Book of Life|1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon
      |1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus|2 Insect Knight|2 Dark Blade
      |2 Gagagigo|2 Mad Dog of Darkness|2 Blazing Inpachi` },
  { id: "gus", name: "Kagemaru", place: "The seven gates", face: "Uria, Lord of Searing Flames", era: 2, checkpoint: 1, tier: 15, first: 1000, repeat: 1000,
    deck: `2 Uria, Lord of Searing Flames|2 Hamon, Lord of Striking Thunder|2 Raviel, Lord of Phantasms|2 Giant Germ|3 Mystic Tomato|1 Scapegoat|1 Swords of Revealing Light
      |2 Dark Cure|1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|2 Gemini Elf
      |2 Archfiend Soldier|2 Luster Dragon|2 Great Angus|2 Insect Knight|2 Dark Blade|2 Gagagigo|2 Mad Dog of Darkness` },
  { id: "sorrel", name: "Zane", place: "The lighthouse", face: "Cyber End Dragon", portrait: "ZaneTruesdale", era: 2, checkpoint: 1, tier: 15, first: 1000, repeat: 1000,
    deck: `1 Cyber Dragon|3 Proto-Cyber Dragon|3 Cyber Phoenix|1 Power Bond|1 Polymerization|2 Cyber Barrier Dragon|1 Heavy Storm|1 Sangan|2 Smashing Ground
      |1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus
      |2 Insect Knight|2 Dark Blade|2 Gagagigo|2 Mad Dog of Darkness|2 Blazing Inpachi|2 Robotic Knight`,
    extra: `2 Cyber Twin Dragon|2 Cyber End Dragon` },
  { id: "magpie", name: "Jaden (Freshman)", place: "The academy's main arena", face: "Elemental HERO Flame Wingman", portrait: "JadenYuki", bestOf: 3, era: 2, checkpoint: 1, tier: 16, first: 3000, repeat: 1000,
    deck: `3 Elemental HERO Sparkman|1 Elemental HERO Avian|1 Elemental HERO Burstinatrix|2 Elemental HERO Clayman|1 Elemental HERO Bladedge|3 Cyber Dragon
      |1 D.D. Warrior Lady|3 Mystic Tomato|1 Winged Kuriboh|2 Polymerization|1 E - Emergency Call|1 Jinzo|1 Confiscation|2 Bottomless Trap Hole
      |1 Graceful Charity|1 Heavy Storm|1 Mystical Space Typhoon|1 Snatch Steal|1 Mirror Force|1 Torrential Tribute|2 Smashing Ground|2 Sakuretsu Armor
      |1 Sangan|1 Breaker the Magical Warrior|1 D.D. Assailant|1 Reinforcement of the Army|1 Nobleman of Crossout|1 Book of Moon|1 Call of the Haunted`,
    extra: `2 Elemental HERO Flame Wingman|2 Elemental HERO Thunder Giant|2 Elemental HERO Rampart Blaster|2 Elemental HERO Shining Flare Wingman`,
    // The best-of-three is played with a tournament deck of the time.
    match: {
      deck: `2 Chaos Sorcerer|2 Cyber Dragon|1 Zaborg the Thunder Monarch|1 D.D. Warrior Lady|1 Breaker the Magical Warrior|1 Exiled Force|2 Asura Priest|2 Mystic Tomato|1 Tsukuyomi|2 Spirit Reaper|1 Sangan|1 Cyber-Stein|1 Mystic Swordsman LV2|2 Magician of Faith
      |1 Scapegoat|1 Graceful Charity|1 Confiscation|2 Enemy Controller|1 Last Will|1 Smashing Ground|1 Book of Moon|2 Creature Swap|1 Reinforcement of the Army|2 Nobleman of Crossout|1 Mystical Space Typhoon|1 Heavy Storm|1 Snatch Steal
      |2 Royal Decree|1 Mirror Force|1 Torrential Tribute`,
      extra: `1 Cyber End Dragon|1 Master of Oz|1 Cyber Twin Dragon|1 Gatling Dragon|1 Cyber Ogre 2|1 The Last Warrior from Another Planet|1 Dark Blade the Dragon Knight|1 Ojama King
      |1 Ryu Senshi|1 Dark Balter the Terrible|1 Fiend Skull Dragon|1 Reaper on the Nightmare|1 Thousand-Eyes Restrict`,
      side: `2 Mobius the Frost Monarch|2 Goldd, Wu-Lord of Dark World|2 Kuriboh|3 Poison of the Old Man|1 Emergency Provisions|1 Ceasefire|1 Dust Tornado|3 Waboku`,
      swap: { out: `1 Last Will|1 Cyber-Stein|1 Mystic Swordsman LV2`, in: `2 Mobius the Frost Monarch|1 Dust Tornado` } } },
  // GX, checkpoint 2
  { id: "barry", name: "Mindy", place: "The girls' dorm", face: "Hiita the Fire Charmer", added: true, era: 2, checkpoint: 2, tier: 17, first: 1000, repeat: 1000,
    deck: `3 Hiita the Fire Charmer|3 Wynn the Wind Charmer|3 Eria the Water Charmer|3 Aussa the Earth Charmer|2 Dancing Fairy|2 Injection Fairy Lily|2 Fairy Meteor Crush
      |1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|1 Nobleman of Crossout
      |1 Torrential Tribute|1 Premature Burial|1 Dust Tornado|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus|1 Insect Knight` },
  { id: "stella", name: "Sarina", place: "The White Dorm", face: "Mirage Knight", added: true, era: 2, checkpoint: 2, tier: 17, first: 1000, repeat: 1000,
    deck: `2 Magic Jammer|2 Seven Tools of the Bandit|2 Mirror Wall|3 Dimension Wall|1 Magic Cylinder|2 Mask of Darkness|2 Mirage Knight|2 Mirror Gate|1 Heavy Storm|1 Sangan
      |2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|1 Nobleman of Crossout|1 Torrential Tribute
      |1 Premature Burial|1 Dust Tornado|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus|2 Insect Knight|1 Dark Blade` },
  { id: "rusk", name: "Fonda Fontaine", place: "The nurse's office", face: "Cure Mermaid", added: true, era: 2, checkpoint: 2, tier: 17, first: 1000, repeat: 1000,
    deck: `3 Bad Reaction to Simochi|3 Poison of the Old Man|3 Rain of Mercy|2 Dark Snake Syndrome|3 Cure Mermaid|2 Dian Keto the Cure Master|3 Giant Germ|1 Heavy Storm
      |1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|1 Nobleman of Crossout
      |1 Torrential Tribute|1 Premature Burial|1 Dust Tornado|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus` },
  { id: "tamsin", name: "Jasmine", place: "The tennis courts", face: "Guardian Angel Joan", added: true, era: 2, checkpoint: 2, tier: 18, first: 1000, repeat: 1000,
    deck: `3 Maiden of the Aqua|3 The Forgiving Maiden|3 Maiden of the Moonlight|2 Fairy King Truesdale|3 Hysteric Fairy|2 Prickle Fairy|2 Guardian Angel Joan
      |2 Fairy of the Spring|1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted
      |1 Nobleman of Crossout|1 Torrential Tribute|1 Premature Burial|1 Dust Tornado|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|1 Great Angus` },
  { id: "bosun", name: "Hassleberry", place: "The dig site", face: "Ultimate Tyranno", portrait: "TyrannoHassleberry", added: true, era: 2, checkpoint: 2, tier: 18, first: 1000, repeat: 1000,
    deck: `3 Babycerasaurus|3 Sabersaurus|2 Black Tyranno|2 Ultimate Tyranno|2 Super Conductor Tyranno|3 Gilasaurus|2 Hydrogeddon|2 Jurassic World|1 Heavy Storm|1 Sangan
      |2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|1 Nobleman of Crossout|1 Torrential Tribute
      |1 Premature Burial|1 Dust Tornado|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus` },
  { id: "kiln", name: "Aster", place: "The pro league stadium", face: "Destiny HERO - Dogma", portrait: "AsterPhoenix", era: 2, checkpoint: 2, tier: 18, first: 1000, repeat: 1000,
    deck: `3 Destiny HERO - Diamond Dude|2 Destiny HERO - Dogma|3 Destiny HERO - Doom Lord|2 Destiny HERO - Captain Tenacious|2 Destiny HERO - Dasher|3 Destiny HERO - Defender
      |2 Destiny HERO - Dreadmaster|2 Destiny Draw|1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon
      |1 Call of the Haunted|1 Nobleman of Crossout|1 Torrential Tribute|1 Premature Burial|1 Dust Tornado|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus` },
  { id: "vane", name: "Chazz", place: "The North Academy gate", face: "Armed Dragon LV7", portrait: "ChazzPrinceton", era: 2, checkpoint: 2, tier: 19, first: 1000, repeat: 1000,
    deck: `3 Armed Dragon LV3|3 Armed Dragon LV5|2 Armed Dragon LV7|1 Armed Dragon LV10|2 Ojama Yellow|2 Ojama Green|2 Ojama Black|2 Ojama Delta Hurricane!!|2 Level Up!
      |1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|1 Nobleman of Crossout
      |1 Torrential Tribute|1 Premature Burial|1 Dust Tornado|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus`,
    extra: `2 Ojama King` },
  { id: "marisol", name: "Blair", place: "The ferry pier", face: "Dark Magician Girl", portrait: "BlairFlannigan", era: 2, checkpoint: 2, tier: 19, first: 1000, repeat: 1000,
    deck: `3 The Unhappy Girl|3 Rogue Doll|2 Dark Magician Girl|2 Harpie Girl|1 D.D. Warrior Lady|2 Marauding Captain|2 Mystic Tomato|2 Fairy's Gift|1 Heavy Storm|1 Sangan
      |2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|1 Nobleman of Crossout|1 Torrential Tribute
      |1 Premature Burial|1 Dust Tornado|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus|2 Insect Knight` },
  { id: "fen", name: "Seika", place: "The sunken gallery", face: "Spiral Serpent", era: 2, checkpoint: 2, tier: 19, first: 1000, repeat: 1000,
    deck: `3 Spiral Serpent|3 Giant Red Seasnake|3 Sea Serpent Warrior of Darkness|3 Serpentine Princess|3 Mother Grizzly|3 Great White|1 Heavy Storm|1 Sangan|2 Smashing Ground
      |1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|1 Nobleman of Crossout|1 Torrential Tribute|1 Premature Burial
      |1 Dust Tornado|1 Snatch Steal|2 Bottomless Trap Hole|1 Ring of Destruction|1 Solemn Judgment|2 Gemini Elf|2 Archfiend Soldier` },
  { id: "ashby", name: "Jaden (Neo-Spacian)", place: "The rooftop under the stars", face: "Elemental HERO Neos", portrait: "JadenYuki", bestOf: 3, era: 2, checkpoint: 2, tier: 20, first: 3000, repeat: 1000,
    deck: `3 Elemental HERO Neos|1 Elemental HERO Stratos|3 Neo-Spacian Aqua Dolphin|1 Neo-Spacian Grand Mole|1 Elemental HERO Sparkman|1 Elemental HERO Bladedge
      |1 Winged Kuriboh|1 Book of Moon|1 E - Emergency Call|3 Cyber Dragon|1 Jinzo|1 Confiscation|2 Bottomless Trap Hole|1 Heavy Storm
      |1 Mystical Space Typhoon|1 Snatch Steal|1 Mirror Force|1 Ring of Destruction|1 Torrential Tribute|3 Smashing Ground|2 Sakuretsu Armor
      |1 Call of the Haunted|2 Reinforcement of the Army|1 Sangan|1 Premature Burial|1 Nobleman of Crossout|1 Brain Control|1 D.D. Warrior Lady
      |1 D.D. Assailant`,
    extra: `2 Elemental HERO Aqua Neos|2 Elemental HERO Grand Neos`,
    // The best-of-three is played with a tournament deck of the time.
    match: {
      deck: `3 Thestalos the Firestorm Monarch|3 Raiza the Storm Monarch|3 Cyber Dragon|3 Dekoichi the Battlechanted Locomotive|3 Gravekeeper's Spy|1 Sangan|3 Card Trooper|1 Spirit Reaper|1 Morphing Jar|1 Treeborn Frog
      |1 Confiscation|1 Heavy Storm|1 Machine Duplication|1 Pot of Avarice|1 Soul Exchange|1 Nobleman of Crossout|2 Brain Control|1 Mystical Space Typhoon|1 Book of Moon|1 Scapegoat|1 Snatch Steal|1 Premature Burial
      |1 Mirror Force|1 Torrential Tribute|1 Trap Dustshoot|1 Ring of Destruction|1 Call of the Haunted`,
      side: `2 Mobius the Frost Monarch|3 Hydrogeddon|1 Des Wombat|2 Banisher of the Radiance|1 D.D. Crow|1 Twister|1 Mind Crush|2 Royal Decree|2 Pulling the Rug`,
      swap: { out: `1 Machine Duplication|1 Morphing Jar|1 Soul Exchange`, in: `2 Mobius the Frost Monarch|1 Mind Crush` } } },
  // GX, checkpoint 3
  { id: "lucan", name: "Viper", place: "The submerged lab", face: "Vennominaga the Deity of Poisonous Snakes", added: true, era: 2, checkpoint: 3, tier: 21, first: 1000, repeat: 1000,
    deck: `3 Venom Snake|3 Venom Serpent|3 Venom Cobra|3 Venom Boa|2 Vennominon the King of Poisonous Snakes|2 Vennominaga the Deity of Poisonous Snakes|3 Snake Rain
      |2 Venom Swamp|1 Heavy Storm|1 Sangan|1 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Nobleman of Crossout
      |1 Torrential Tribute|1 Premature Burial|1 Dust Tornado|2 Bottomless Trap Hole|1 Solemn Judgment|2 Gemini Elf|2 Archfiend Soldier|1 Luster Dragon` },
  { id: "skye", name: "Sartorius", place: "The tower of light", face: "Arcana Force XXI - The World", portrait: "SartoriusKumar", added: true, era: 2, checkpoint: 3, tier: 21, first: 1000, repeat: 1000,
    deck: `3 Arcana Force XIV - Temperance|3 Arcana Force IV - The Emperor|3 Arcana Force VII - The Chariot|3 Arcana Force III - The Empress|2 Arcana Force XVIII - The Moon
      |2 Arcana Force VI - The Lovers|3 Mystic Tomato|2 Arcana Force I - The Magician|1 Heavy Storm|1 Sangan|1 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor
      |1 Mirror Force|1 Book of Moon|1 Nobleman of Crossout|1 Torrential Tribute|1 Premature Burial|1 Dust Tornado|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon
      |2 Great Angus` },
  { id: "mason", name: "Jesse", place: "The crystal fields", face: "Rainbow Dragon", portrait: "JesseAnderson", added: true, era: 2, checkpoint: 3, tier: 21, first: 1000, repeat: 1000,
    deck: `3 Crystal Beast Sapphire Pegasus|3 Crystal Beast Ruby Carbuncle|3 Crystal Beast Topaz Tiger|2 Crystal Beast Amber Mammoth|2 Crystal Beast Cobalt Eagle
      |2 Crystal Beast Amethyst Cat|2 Crystal Beast Emerald Tortoise|2 Crystal Beacon|2 Rare Value|1 Heavy Storm|1 Sangan|1 Smashing Ground|1 Mystical Space Typhoon
      |1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Nobleman of Crossout|1 Torrential Tribute|1 Premature Burial|1 Dust Tornado|2 Bottomless Trap Hole
      |1 Solemn Judgment|2 Gemini Elf|2 Archfiend Soldier|1 Luster Dragon` },
  { id: "mordaunt", name: "Adrian Gecko", place: "The corporate penthouse", face: "Exodius the Ultimate Forbidden Lord", added: true, era: 2, checkpoint: 3, tier: 22, first: 1000, repeat: 1000,
    deck: `3 Cloudian - Eye of the Typhoon|3 Cloudian - Nimbusman|3 Cloudian - Cirrostratus|3 Cloudian - Altus|3 Cloudian - Turbulence|2 Cloudian - Poison Cloud|2 Raigeki Break
      |1 Heavy Storm|1 Sangan|1 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Nobleman of Crossout|1 Torrential Tribute
      |1 Premature Burial|1 Dust Tornado|2 Bottomless Trap Hole|1 Solemn Judgment|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|1 Great Angus` },
  { id: "fern", name: "Princess Rose", place: "The rose garden", face: "Des Frog", added: true, era: 2, checkpoint: 3, tier: 22, first: 1000, repeat: 1000,
    deck: `1 Treeborn Frog|3 Des Frog|3 Substitoad|2 Unifrog|2 Beelze Frog|3 Poison Draw Frog|1 Heavy Storm|1 Sangan|1 Smashing Ground|1 Mystical Space Typhoon
      |1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Nobleman of Crossout|1 Torrential Tribute|1 Premature Burial|1 Dust Tornado|2 Bottomless Trap Hole
      |1 Solemn Judgment|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus|2 Insect Knight|2 Dark Blade`,
    extra: `3 D.3.S. Frog` },
  { id: "hale", name: "Reggie", place: "The exchange students' hall", face: "The Sanctuary in the Sky", era: 2, checkpoint: 3, tier: 22, first: 1000, repeat: 1000,
    deck: `3 Harvest Angel of Wisdom|3 Shining Angel|2 Celestia, Lightsworn Angel|3 The Agent of Creation - Venus|2 Airknight Parshath|2 Angel O7|2 The Sanctuary in the Sky
      |2 Voltanis the Adjudicator|1 Heavy Storm|1 Sangan|1 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Nobleman of Crossout
      |1 Torrential Tribute|1 Premature Burial|1 Dust Tornado|2 Bottomless Trap Hole|1 Solemn Judgment|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|1 Great Angus` },
  { id: "celeste", name: "Alice", place: "The abandoned dorm", face: "Malice Doll of Demise", era: 2, checkpoint: 3, tier: 23, first: 1000, repeat: 1000,
    deck: `3 Malice Doll of Demise|3 Rogue Doll|3 Ancient Lamp|2 Lady Assailant of Flames|3 Gravekeeper's Spy|2 Tribute Doll|1 Heavy Storm|1 Sangan|1 Smashing Ground
      |1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Nobleman of Crossout|1 Torrential Tribute|1 Premature Burial|1 Dust Tornado
      |2 Bottomless Trap Hole|1 Solemn Judgment|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus|2 Insect Knight` },
  { id: "iris", name: "Jim", place: "The outback camp", face: "Fossil Dyna Pachycephalo", portrait: "JimCrocodileCook", era: 2, checkpoint: 3, tier: 23, first: 1000, repeat: 1000,
    deck: `3 Megarock Dragon|3 Fossil Tusker|3 Giant Rat|3 Criosphinx|2 Guardian Sphinx|2 Rock Bombardment|2 Giant Soldier of Stone|1 Heavy Storm|1 Sangan|1 Smashing Ground
      |1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Nobleman of Crossout|1 Torrential Tribute|1 Premature Burial|1 Dust Tornado
      |2 Bottomless Trap Hole|1 Solemn Judgment|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus` },
  { id: "noor", name: "Yubel", place: "The dark dimension", face: "Yubel", portrait: "Yubel", era: 2, checkpoint: 3, tier: 23, first: 1000, repeat: 1000,
    deck: `3 Yubel|2 Yubel - Terror Incarnate|2 Yubel - The Ultimate Nightmare|3 Mystic Tomato|1 Sangan|1 Spirit Reaper|2 Swords of Concealing Light|1 Scapegoat
      |2 Penguin Soldier|1 Heavy Storm|1 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Nobleman of Crossout
      |1 Torrential Tribute|1 Premature Burial|1 Dust Tornado|2 Bottomless Trap Hole|1 Solemn Judgment|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus
      |2 Insect Knight` },
  { id: "headmaster", name: "Jaden (Graduating)", place: "The academy at dawn", face: "Elemental HERO Neos", portrait: "JadenYubel", bestOf: 3, era: 2, checkpoint: 3, tier: 24, first: 3000, repeat: 1000,
    end: "Class dismissed. The older students are waiting at the depot gates.",
    deck: `3 Elemental HERO Neos|3 Elemental HERO Neos Alius|1 Elemental HERO Stratos|3 Miracle Fusion|2 Elemental HERO Ocean|2 Elemental HERO Woodsman
      |3 Elemental HERO Prisma|2 Cyber Dragon|1 Monster Reborn|2 Bottomless Trap Hole|1 Heavy Storm|1 Mystical Space Typhoon|1 Mirror Force
      |1 Torrential Tribute|1 Smashing Ground|2 Book of Moon|2 Sakuretsu Armor|2 Reinforcement of the Army|1 Premature Burial|1 Sangan|1 D.D. Warrior Lady
      |1 Nobleman of Crossout|1 Brain Control|1 E - Emergency Call|1 D.D. Assailant`,
    extra: `2 Elemental HERO Terra Firma`,
    // The best-of-three is played with a tournament deck of the time.
    match: {
      deck: `3 Gladiator Beast Bestiari|1 Gladiator Beast Darius|2 Gladiator Beast Laquari|1 Gladiator Beast Hoplomus|1 Gladiator Beast Murmillo|1 Gladiator Beast Andal|2 Cyber Dragon|2 Elemental HERO Prisma|1 Spirit Reaper|3 D.D. Crow
      |3 Gladiator Proving Ground|1 Reinforcement of the Army|1 Heavy Storm|1 Mystical Space Typhoon|1 Lightning Vortex|1 Smashing Ground|1 Monster Reborn|1 Premature Burial|2 Book of Moon
      |1 Torrential Tribute|1 Mirror Force|3 Bottomless Trap Hole|3 Solemn Judgment|1 Dimensional Prison|2 Divine Wrath|1 Trap Dustshoot`,
      extra: `3 Gladiator Beast Gyzarus|2 Gladiator Beast Heraklinos|1 Cyber End Dragon|1 Cyber Twin Dragon`,
      side: `3 Kycoo the Ghost Destroyer|1 D.D. Warrior Lady|2 Cold Wave|1 Nobleman of Crossout|1 Brain Control|3 Mind Control|2 Dust Tornado|1 The Transmigration Prophecy|1 Karma Cut`,
      swap: { out: `1 Lightning Vortex|1 Gladiator Beast Andal|1 Trap Dustshoot`, in: `1 D.D. Warrior Lady|2 Dust Tornado` } } },
  // 5D's, checkpoint 1
  { id: "pixel", name: "Leo", place: "The Daimon district", face: "Power Tool Dragon", portrait: "Leo", added: true, era: 3, checkpoint: 1, tier: 25, first: 1300, repeat: 1300,
    deck: `3 Morphtronic Celfon|3 Morphtronic Boomboxen|2 Morphtronic Magnen|1 Heavy Storm|1 Sangan|1 Smashing Ground|1 Mystical Space Typhoon|1 Mirror Force
      |1 Bottomless Trap Hole|1 Book of Moon|1 Torrential Tribute|2 Sakuretsu Armor|2 Morphtronic Boarden|2 Morphtronic Datatron|2 Morphtronic Slingen
      |2 Morphtronic Scopen|2 Morphtronic Radion|2 Morphtronic Videon|2 Morphtronic Remoten|2 Morphtronic Clocken|1 Morphtronic Engine|1 Morphtronic Mix-up
      |1 Morphtronic Rusty Engine|2 Gene-Warped Warwolf|1 Luster Dragon`,
    extra: `1 Power Tool Dragon|1 Stardust Dragon|1 Black Rose Dragon|1 Goyo Guardian|1 Iron Chain Dragon|1 Magical Android` },
  { id: "finn", name: "Stephanie", place: "The café", face: "Deep Sea Diva", added: true, era: 3, checkpoint: 1, tier: 25, first: 1300, repeat: 1300,
    deck: `2 Deep Sea Diva|2 Oyster Meister|1 A Legendary Ocean|1 Heavy Storm|1 Sangan|1 Smashing Ground|1 Mystical Space Typhoon|1 Mirror Force|1 Bottomless Trap Hole
      |1 Book of Moon|1 Torrential Tribute|2 Sakuretsu Armor|2 Warrior of Atlantis|2 Koa'ki Meiru Ice|2 Gemini Lancer|2 Kaiser Sea Horse|2 Royal Swamp Eel
      |2 Abyssal Kingshark|2 Golden Flying Fish|2 Maiden of the Aqua|2 Substitoad|2 Cold Enchanter|1 Metal Reflect Slime|2 Gene-Warped Warwolf|2 Luster Dragon`,
    extra: `1 Stardust Dragon|1 Black Rose Dragon|1 Goyo Guardian|1 Iron Chain Dragon|1 Magical Android` },
  { id: "dot", name: "Trudge", place: "The security checkpoint", face: "Goyo Guardian", portrait: "OfficerTetsuTrudge", era: 3, checkpoint: 1, tier: 25, first: 1300, repeat: 1300,
    deck: `3 Jutte Fighter|3 Search Striker|3 Assault Beast|3 Assault Mercenary|2 Guard Dog|2 Scrap-Iron Scarecrow|1 Heavy Storm|1 Sangan|1 Smashing Ground
      |1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Torrential Tribute|2 Bottomless Trap Hole|2 Gemini Elf|2 Archfiend Soldier
      |2 Luster Dragon|2 Great Angus|2 Insect Knight|2 Dark Blade|2 Gagagigo`,
    extra: `1 Goyo Guardian|2 Armory Arm` },
  { id: "cinder", name: "Jack", place: "The stadium", face: "Red Dragon Archfiend", portrait: "JackAtlas", added: true, era: 3, checkpoint: 1, tier: 26, first: 1300, repeat: 1300,
    deck: `2 Dark Resonator|1 Heavy Storm|1 Sangan|1 Smashing Ground|1 Mystical Space Typhoon|1 Mirror Force|1 Bottomless Trap Hole|1 Book of Moon|1 Torrential Tribute
      |2 Sakuretsu Armor|1 Fissure|2 Gaia Soul the Combustible Collective|2 Cave Dragon|2 Koa'ki Meiru Drago|2 Spear Dragon|2 Volcanic Rocket|2 Volcanic Slicer
      |2 Guardian Ceal|2 Royal Firestorm Guards|2 Vanguard of the Dragon|2 Luster Dragon|2 Molten Zombie|2 Gene-Warped Warwolf|2 Insect Knight|1 Sabersaurus`,
    extra: `1 Red Dragon Archfiend|1 Stardust Dragon|1 Black Rose Dragon|1 Goyo Guardian|1 Iron Chain Dragon|1 Magical Android` },
  { id: "bud", name: "Akiza", place: "The rose garden tower", face: "Black Rose Dragon", portrait: "AkizaIzinski", added: true, era: 3, checkpoint: 1, tier: 26, first: 1300, repeat: 1300,
    deck: `2 Copy Plant|2 Lord Poison|2 Lonefire Blossom|1 Heavy Storm|1 Sangan|1 Smashing Ground|1 Mystical Space Typhoon|1 Mirror Force|1 Bottomless Trap Hole
      |1 Book of Moon|1 Torrential Tribute|2 Sakuretsu Armor|2 Cactus Fighter|2 Gigantic Cephalotus|2 Homunculus the Alchemic Being|2 Vampiric Orchis|2 Lekunga
      |2 Hedge Guard|2 Des Dendle|2 Botanical Lion|2 Seed of Flame|2 Gene-Warped Warwolf|2 Luster Dragon|2 Insect Knight`,
    extra: `1 Stardust Dragon|1 Black Rose Dragon|1 Goyo Guardian|1 Iron Chain Dragon|1 Magical Android` },
  { id: "sexton", name: "Ran", place: "The back alley dojo", face: "Zombie Master", added: true, era: 3, checkpoint: 1, tier: 26, first: 1300, repeat: 1300,
    deck: `1 Plaguespreader Zombie|3 Zombie Master|2 Goblin Zombie|1 Heavy Storm|1 Sangan|1 Smashing Ground|1 Mystical Space Typhoon|1 Mirror Force|1 Bottomless Trap Hole
      |1 Book of Moon|1 Torrential Tribute|2 Sakuretsu Armor|1 Fissure|2 Zombie Mammoth|2 Immortal Ruler|2 Regenerating Mummy|2 The Lady in Wight|2 Fear from the Dark
      |2 Double Coston|2 Royal Keeper|2 Bone Crusher|2 Vampire Lady|1 Zoma the Spirit|2 Gene-Warped Warwolf|2 Luster Dragon`,
    extra: `1 Stardust Dragon|1 Black Rose Dragon|1 Goyo Guardian|1 Iron Chain Dragon|1 Magical Android` },
  { id: "kenji", name: "Yanagi", place: "The park bench", face: "Great Shogun Shien", era: 3, checkpoint: 1, tier: 27, first: 1300, repeat: 1300,
    deck: `3 The Six Samurai - Zanji|3 The Six Samurai - Irou|3 The Six Samurai - Yaichi|2 The Six Samurai - Kamon|2 The Six Samurai - Nisashi|2 Great Shogun Shien
      |3 Grandmaster of the Six Samurai|3 Gemini Elf|1 Sangan|3 Six Samurai United|1 Reinforcement of the Army|2 Cunning of the Six Samurai|1 Monster Reborn|1 Heavy Storm
      |1 Mystical Space Typhoon|1 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Dust Tornado|1 Fissure|1 Book of Moon` },
  { id: "lumen", name: "Misaki", place: "The night market", face: "Lumina, Lightsworn Summoner", era: 3, checkpoint: 1, tier: 27, first: 1300, repeat: 1300,
    deck: `3 Lumina, Lightsworn Summoner|3 Garoth, Lightsworn Warrior|3 Lyla, Lightsworn Sorceress|2 Jain, Lightsworn Paladin|2 Ehren, Lightsworn Monk|2 Celestia, Lightsworn Angel
      |3 Ryko, Lightsworn Hunter|2 Wulf, Lightsworn Beast|2 Necro Gardna|1 Judgment Dragon|1 Plaguespreader Zombie|3 Solar Recharge|3 Charge of the Light Brigade|1 Monster Reborn
      |1 Heavy Storm|1 Mystical Space Typhoon|2 Beckoning Light|1 Mirror Force|1 Torrential Tribute|2 Sakuretsu Armor|1 Gemini Elf`,
    extra: `2 Stardust Dragon|2 Colossal Fighter|1 Goyo Guardian|1 Brionac, Dragon of the Ice Barrier` },
  { id: "wren", name: "Sayer", place: "The hidden laboratory", face: "Thought Ruler Archfiend", era: 3, checkpoint: 1, tier: 27, first: 1300, repeat: 1300,
    deck: `3 Krebons|3 Psychic Commander|3 Psychic Snail|3 Destructotron|2 Mind Master|2 Mystic Tomato|2 Gemini Elf|2 Caius the Shadow Monarch|1 Sangan
      |1 Gorz the Emissary of Darkness|1 Emergency Teleport|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|1 Smashing Ground|2 Dust Tornado|1 Brain Control
      |1 Mirror Force|1 Torrential Tribute|3 Sakuretsu Armor|2 Bottomless Trap Hole|1 Fissure|2 Book of Moon`,
    extra: `2 Magical Android|2 Thought Ruler Archfiend|2 Stardust Dragon|1 Goyo Guardian` },
  { id: "jackdaw", name: "Yusei (Fortune Cup)", place: "The Fortune Cup arena", face: "Stardust Dragon", portrait: "YuseiFudo", bestOf: 3, era: 3, checkpoint: 1, tier: 28, first: 3000, repeat: 1300,
    deck: `3 Junk Synchron|2 Speed Warrior|2 Quillbolt Hedgehog|1 Cyber Dragon|3 Gene-Warped Warwolf|1 D.D. Warrior Lady|3 Mystic Tomato
      |2 Caius the Shadow Monarch|1 Monster Reborn|1 Heavy Storm|1 Mystical Space Typhoon|1 Mirror Force|1 Torrential Tribute|2 Bottomless Trap Hole
      |2 Solemn Judgment|2 Book of Moon|1 Smashing Ground|1 Pot of Avarice|1 Sangan|3 Luster Dragon|1 Reinforcement of the Army|1 Brain Control|1 Fissure
      |1 Breaker the Magical Warrior|1 Card Trooper|1 D.D. Assailant`,
    extra: `3 Junk Warrior|3 Stardust Dragon|2 Lightning Warrior|2 Armory Arm`,
    // The best-of-three is played with a tournament deck of the time.
    match: {
      deck: `1 Dark Armed Dragon|3 Blackwing - Sirocco the Dawn|3 Blackwing - Shura the Blue Flame|3 Blackwing - Bora the Spear|3 Blackwing - Kalut the Moon Shadow|3 Blackwing - Gale the Whirlwind|1 Blackwing - Blizzard the Far North
      |1 Allure of Darkness|1 Heavy Storm|1 Mind Control|1 Giant Trunade|1 Monster Reborn|1 Brain Control|1 Mystical Space Typhoon|3 Black Whirlwind
      |2 Bottomless Trap Hole|1 Mirror Force|3 Icarus Attack|1 Torrential Tribute|1 Trap Dustshoot|2 Compulsory Evacuation Device|3 Solemn Judgment`,
      extra: `1 Red Dragon Archfiend|1 Colossal Fighter|1 Thought Ruler Archfiend|1 Stardust Dragon|2 Dark Strike Fighter|2 Blackwing Armor Master|2 Black Rose Dragon
      |1 Arcanite Magician|1 Goyo Guardian|1 Blackwing Armed Wing|1 Magical Android|1 Sea Dragon Lord Gishilnodon`,
      side: `2 D.D. Crow|1 Deck Devastation Virus|2 Threatening Roar|2 Mirror of Oaths|2 Delta Crow - Anti Reverse|2 Light-Imprisoning Mirror|2 Rivalry of Warlords|2 Royal Oppression`,
      swap: { out: `1 Mind Control|2 Compulsory Evacuation Device`, in: `2 Delta Crow - Anti Reverse|1 D.D. Crow` } } },
  // 5D's, checkpoint 2
  { id: "brand", name: "Luna", place: "The spirit world gate", face: "Ancient Fairy Dragon", portrait: "Luna", era: 3, checkpoint: 2, tier: 29, first: 1300, repeat: 1300,
    deck: `3 Sunlight Unicorn|3 Kuribon|3 Regulus|3 Fairy Archer|3 Dancing Fairy|2 Fairy Dragon|3 Junk Synchron|2 Rose Fairy|1 Heavy Storm|1 Sangan|2 Smashing Ground
      |1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|1 Torrential Tribute|2 Bottomless Trap Hole|2 Gemini Elf
      |2 Archfiend Soldier|2 Luster Dragon`,
    extra: `2 Ancient Fairy Dragon|2 Armory Arm` },
  { id: "rosa", name: "Carly", place: "The newspaper office", face: "Fortune Lady Light", portrait: "CarlyCarmine", added: true, era: 3, checkpoint: 2, tier: 29, first: 1300, repeat: 1300,
    deck: `3 Fortune Lady Light|3 Fortune Lady Fire|3 Fortune Lady Water|1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Mirror Force
      |1 Bottomless Trap Hole|1 Book of Moon|1 Torrential Tribute|1 Sakuretsu Armor|1 Compulsory Evacuation Device|2 Fortune Lady Wind|1 D - Fortune
      |1 Inherited Fortune|1 Ominous Fortunetelling|1 Fortune's Future|1 Slip of Fortune|1 Accumulated Fortune|2 Gene-Warped Warwolf|2 Luster Dragon|2 Insect Knight
      |2 Sabersaurus|2 Archfiend Soldier|2 Gemini Elf` },
  { id: "kade", name: "Greiger", place: "The mountain pass", face: "Koa'ki Meiru Maximus", added: true, era: 3, checkpoint: 2, tier: 29, first: 1300, repeat: 1300,
    deck: `3 Koa'ki Meiru Guardian|2 Koa'ki Meiru Maximus|2 Iron Core of Koa'ki Meiru|1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Mirror Force
      |1 Bottomless Trap Hole|1 Book of Moon|1 Torrential Tribute|1 Sakuretsu Armor|1 Compulsory Evacuation Device|2 Koa'ki Meiru Powerhand|2 Koa'ki Meiru Urnight
      |2 Koa'ki Meiru Bergzak|2 Koa'ki Meiru Drago|2 Koa'ki Meiru Crusader|2 Koa'ki Meiru Beetle|2 Koa'ki Meiru Gravirose|2 Koa'ki Meiru Sandman|1 Core Reinforcement
      |1 Koa'ki Meiru Shield|1 Core Compression|2 Gene-Warped Warwolf|1 Luster Dragon` },
  { id: "gearhart", name: "Roman", place: "The spider's den", face: "Earthbound Immortal Uru", added: true, era: 3, checkpoint: 2, tier: 30, first: 1300, repeat: 1300,
    deck: `3 Mother Spider|3 Ground Spider|3 Informer Spider|3 Naturia Spiderfang|2 Earthbound Immortal Uru|2 Spiders' Lair|1 Heavy Storm|1 Sangan|2 Smashing Ground
      |1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted|1 Torrential Tribute|2 Bottomless Trap Hole|2 Gemini Elf
      |2 Archfiend Soldier|2 Luster Dragon|2 Great Angus|2 Insect Knight|2 Dark Blade` },
  { id: "jinx", name: "Kalin", place: "The crashed prison", face: "Infernity Necromancer", portrait: "KalinKessler", added: true, era: 3, checkpoint: 2, tier: 30, first: 1300, repeat: 1300,
    deck: `3 Infernity Necromancer|3 Infernity Beetle|1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Mirror Force|1 Bottomless Trap Hole
      |1 Book of Moon|1 Torrential Tribute|1 Sakuretsu Armor|2 Infernity Beast|2 Infernity Randomizer|2 Infernity Avenger|2 Infernity Mirage|1 Infernity Barrier
      |1 Infernity Inferno|1 Infernity Reflector|1 Infernity Force|1 Infernity Break|1 Infernity Launcher|2 Gene-Warped Warwolf|2 Luster Dragon|2 Insect Knight
      |2 Sabersaurus|2 Archfiend Soldier`,
    extra: `1 Stardust Dragon|1 Black Rose Dragon|1 Goyo Guardian|1 Iron Chain Dragon|1 Magical Android` },
  { id: "marshal", name: "Rex Goodwin", place: "The director's office", face: "Earthbound Immortal Ccapac Apu", portrait: "DarkSignerRexGoodwin", era: 3, checkpoint: 2, tier: 30, first: 1300, repeat: 1300,
    deck: `2 Earthbound Immortal Ccapac Apu|2 Earthbound Immortal Aslla piscu|2 Cyber Dragon|3 Mystic Tomato|2 Treeborn Frog|2 Terraforming|3 Closed Forest
      |2 Caius the Shadow Monarch|1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Sakuretsu Armor|1 Mirror Force|1 Book of Moon|1 Call of the Haunted
      |1 Torrential Tribute|2 Bottomless Trap Hole|2 Gemini Elf|2 Archfiend Soldier|2 Luster Dragon|2 Great Angus|2 Insect Knight` },
  { id: "silas", name: "Misty", place: "The photo studio", face: "Reptilianne Scylla", added: true, era: 3, checkpoint: 2, tier: 31, first: 1300, repeat: 1300,
    deck: `3 Reptilianne Gorgon|3 Reptilianne Naga|3 Reptilianne Viper|1 Heavy Storm|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Mirror Force
      |1 Bottomless Trap Hole|1 Book of Moon|1 Torrential Tribute|1 Sakuretsu Armor|1 Compulsory Evacuation Device|2 Reptilianne Scylla|2 Reptilianne Gardna
      |2 Reptilianne Servant|1 Reptilianne Spawn|1 Reptilianne Poison|1 Reptilianne Rage|2 Gene-Warped Warwolf|2 Luster Dragon|2 Insect Knight|2 Sabersaurus
      |2 Archfiend Soldier|1 Gemini Elf`,
    extra: `1 Stardust Dragon|1 Black Rose Dragon|1 Goyo Guardian|1 Iron Chain Dragon|1 Magical Android` },
  { id: "petra", name: "Crow", place: "The Satellite rooftops", face: "Blackwing Armor Master", portrait: "CrowHogan", era: 3, checkpoint: 2, tier: 31, first: 1300, repeat: 1300,
    deck: `3 Blackwing - Bora the Spear|1 Blackwing - Gale the Whirlwind|3 Blackwing - Sirocco the Dawn|3 Blackwing - Shura the Blue Flame|3 Blackwing - Blizzard the Far North
      |2 Blackwing - Kalut the Moon Shadow|3 Blackwing - Elphin the Raven|1 Sangan|2 Black Whirlwind|1 Allure of Darkness|1 Heavy Storm|1 Mystical Space Typhoon|3 Icarus Attack
      |2 Delta Crow - Anti Reverse|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Dust Tornado|1 Bottomless Trap Hole|2 Gemini Elf|2 Fissure`,
    extra: `3 Blackwing Armor Master|3 Blackwing - Silverwind the Ascendant|2 Blackwing Armed Wing|1 Stardust Dragon` },
  { id: "ode", name: "Martha", place: "The orphanage", face: "Junk Synchron", era: 3, checkpoint: 2, tier: 31, first: 1300, repeat: 1300,
    deck: `3 Junk Synchron|2 Cyber Dragon|1 Plaguespreader Zombie|1 Necro Gardna|3 Garoth, Lightsworn Warrior|3 Lyla, Lightsworn Sorceress|1 Lumina, Lightsworn Summoner
      |2 Caius the Shadow Monarch|3 Mystic Tomato|1 Judgment Dragon|1 Gorz the Emissary of Darkness|1 Sangan|3 Solar Recharge|1 Heavy Storm|1 Mystical Space Typhoon
      |2 Smashing Ground|1 Mirror Force|1 Torrential Tribute|2 Bottomless Trap Hole|2 Dust Tornado|3 Gemini Elf|1 Archfiend Soldier|1 Fissure`,
    extra: `3 Stardust Dragon|2 Junk Warrior|2 Colossal Fighter|1 Goyo Guardian|1 Brionac, Dragon of the Ice Barrier|1 Black Rose Dragon|1 Red Dragon Archfiend` },
  { id: "thorne", name: "Yusei (Dark Signer)", place: "The burning lines", face: "Road Warrior", portrait: "YuseiFudo(RidingSuit)", bestOf: 3, era: 3, checkpoint: 2, tier: 32, first: 3000, repeat: 1300,
    deck: `3 Junk Synchron|2 Road Synchron|2 Quickdraw Synchron|2 Quillbolt Hedgehog|1 Dandylion|2 Cyber Dragon|3 Gene-Warped Warwolf|2 D.D. Warrior Lady
      |3 Mystic Tomato|2 Caius the Shadow Monarch|1 Heavy Storm|1 Mystical Space Typhoon|1 Mirror Force|1 Torrential Tribute|2 Bottomless Trap Hole
      |1 Solemn Judgment|2 Book of Moon|1 Call of the Haunted|2 Smashing Ground|1 Pot of Avarice|1 Sangan|1 Reinforcement of the Army|1 Brain Control
      |1 Card Trooper|1 Dimensional Prison`,
    extra: `3 Road Warrior|3 Stardust Dragon|3 Junk Warrior|2 Junk Archer|2 Armory Arm`,
    // The best-of-three is played with a tournament deck of the time.
    match: {
      deck: `2 Caius the Shadow Monarch|1 Card Trooper|2 Dandylion|2 Debris Dragon|1 Light and Darkness Dragon|2 Lonefire Blossom|1 Morphing Jar|1 Night Assailant|2 Quickdraw Synchron|3 Ryko, Lightsworn Hunter|1 Sangan|2 Super-Nimble Mega Hamster|1 Tytannial, Princess of Camellias
      |2 Book of Moon|1 Brain Control|1 Foolish Burial|1 Heavy Storm|1 Mystical Space Typhoon|3 Pot of Avarice
      |2 Bottomless Trap Hole|1 Call of the Haunted|2 Dimensional Prison|2 Dust Tornado|1 Mirror Force|1 Solemn Judgment|1 Starlight Road|1 Torrential Tribute`,
      extra: `1 Ally of Justice Catastor|1 Ancient Fairy Dragon|1 Black Rose Dragon|1 Brionac, Dragon of the Ice Barrier|2 Iron Chain Dragon
      |1 Red Dragon Archfiend|3 Stardust Dragon`,
      side: `2 Consecrated Light|2 D.D. Crow|2 My Body as a Shield|2 System Down|2 Gottoms' Emergency Call|2 Pulling the Rug|2 Swallow Flip|1 Trap Hole`,
      swap: { out: `1 Night Assailant|1 Morphing Jar|1 Starlight Road`, in: `2 D.D. Crow|1 Trap Hole` } } },
  // 5D's, checkpoint 3
  { id: "ohm", name: "Andre", place: "The circuit pit lane", face: "Wattgiraffe", added: true, era: 3, checkpoint: 3, tier: 33, first: 1300, repeat: 1300,
    deck: `3 Wattgiraffe|3 Wattfox|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Mirror Force|1 Bottomless Trap Hole|1 Book of Moon|1 Torrential Tribute
      |1 Sakuretsu Armor|1 Compulsory Evacuation Device|1 Solemn Warning|2 Wattwoodpecker|2 Wattpheasant|2 Wattdragonfly|2 Wattlemur|2 Wattsquirrel|2 Wattkiwi
      |2 Wattberyx|2 Wattbetta|2 Wattmole|1 Wattcine|1 Wattkeeper|2 Gene-Warped Warwolf|1 Luster Dragon`,
    extra: `1 Stardust Dragon|1 Black Rose Dragon|1 Iron Chain Dragon|1 Magical Android|1 Red Dragon Archfiend` },
  { id: "brisa", name: "Mina", place: "The penthouse lounge", face: "Amazoness Sage", added: true, era: 3, checkpoint: 3, tier: 33, first: 1300, repeat: 1300,
    deck: `3 Amazoness Sage|3 Amazoness Trainee|3 Amazoness Swords Woman|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Mirror Force|1 Bottomless Trap Hole
      |1 Book of Moon|1 Torrential Tribute|1 Sakuretsu Armor|1 Compulsory Evacuation Device|1 Solemn Warning|1 Fissure|2 Amazoness Paladin|2 Amazoness Fighter
      |2 Amazoness Archer|2 Amazoness Tiger|2 Amazoness Blowpiper|2 Amazoness Scouts|1 Amazoness Village|1 Amazoness Shamanism|1 Amazoness Willpower
      |1 Amazoness Fighting Spirit|2 Gene-Warped Warwolf|1 Luster Dragon` },
  { id: "clockwork", name: "Lester", place: "The empty arcade", face: "Karakuri Muso mdl 818 \"Haipa\"", portrait: "Lester", added: true, era: 3, checkpoint: 3, tier: 33, first: 1300, repeat: 1300,
    deck: `3 Karakuri Komachi mdl 224 "Ninishi"|3 Karakuri Strategist mdl 248 "Nishipachi"|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Mirror Force
      |1 Bottomless Trap Hole|1 Book of Moon|1 Torrential Tribute|1 Sakuretsu Armor|1 Compulsory Evacuation Device|1 Solemn Warning|2 Karakuri Muso mdl 818 "Haipa"
      |2 Karakuri Bushi mdl 6318 "Muzanichiha"|2 Karakuri Ninja mdl 919 "Kuick"|2 Karakuri Watchdog mdl 313 "Saizan"|2 Karakuri Soldier mdl 236 "Nisamu"
      |2 Karakuri Merchant mdl 177 "Inashichi"|2 Karakuri Ninja mdl 339 "Sazank"|2 Karakuri Spider|2 Karakuri Barrel mdl 96 "Shinkuro"|1 Karakuri Cash Shed
      |1 Karakuri Gold Dust|2 Gene-Warped Warwolf|1 Luster Dragon`,
    extra: `1 Stardust Dragon|1 Black Rose Dragon|1 Iron Chain Dragon|1 Magical Android|1 Red Dragon Archfiend` },
  { id: "sigrid", name: "Halldor", place: "The frozen track", face: "Tanngrisnir of the Nordic Beasts", added: true, era: 3, checkpoint: 3, tier: 34, first: 1300, repeat: 1300,
    deck: `3 Tanngrisnir of the Nordic Beasts|3 Guldfaxe of the Nordic Beasts|3 Valkyrie of the Nordic Ascendant|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon
      |1 Mirror Force|1 Bottomless Trap Hole|1 Book of Moon|1 Torrential Tribute|1 Sakuretsu Armor|1 Compulsory Evacuation Device|1 Solemn Warning
      |2 Tyr of the Nordic Champions|2 Garmr of the Nordic Beasts|2 Ljosalf of the Nordic Alfar|2 Vanadis of the Nordic Ascendant|2 Mara of the Nordic Alfar
      |2 Tanngnjostr of the Nordic Beasts|2 Dverg of the Nordic Alfar|1 Nordic Relic Gungnir|1 Nordic Relic Brisingamen|1 The Nordic Lights|2 Gene-Warped Warwolf
      |1 Luster Dragon`,
    extra: `1 Stardust Dragon|1 Black Rose Dragon|1 Iron Chain Dragon|1 Magical Android|1 Red Dragon Archfiend` },
  { id: "flint", name: "Brodor", place: "The quarry", face: "Scrap Golem", era: 3, checkpoint: 3, tier: 34, first: 1300, repeat: 1300,
    deck: `3 Scrap Beast|3 Scrap Chimera|3 Scrap Goblin|2 Scrap Golem|3 Scrap Soldier|2 Scrap Searcher|3 Cyber Dragon|1 Sangan|1 Plaguespreader Zombie|3 Scrapyard|3 Scrapstorm
      |1 Monster Reborn|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|1 Dust Tornado|2 Bottomless Trap Hole|1 Gemini Elf
      |1 Fissure`,
    extra: `3 Scrap Dragon|2 Scrap Archfiend|2 Stardust Dragon|1 Colossal Fighter` },
  { id: "tess", name: "Primo", place: "The overpass", face: "T.G. Cyber Magician", portrait: "Primo", added: true, era: 3, checkpoint: 3, tier: 34, first: 1300, repeat: 1300,
    deck: `3 T.G. Striker|3 T.G. Warwolf|3 T.G. Rush Rhino|1 Sangan|2 Smashing Ground|1 Mystical Space Typhoon|1 Mirror Force|1 Bottomless Trap Hole|1 Book of Moon
      |1 Torrential Tribute|2 T.G. Jet Falcon|2 T.G. Catapult Dragon|2 T.G. Cyber Magician|2 Battle Ox|2 Darkfire Soldier #1|2 Space Mambo|2 Neo the Magic Swordsman
      |2 Kabazauls|2 Warrior Dai Grepher|2 Darkfire Soldier #2|2 Girochin Kuwagata|1 Sonic Duck`,
    extra: `1 Stardust Dragon|1 Black Rose Dragon|1 Iron Chain Dragon|1 Magical Android|1 Red Dragon Archfiend` },
  { id: "yara", name: "Sherry", place: "The mansion grounds", face: "Naturia Beast", portrait: "SherryLeBlanc", era: 3, checkpoint: 3, tier: 35, first: 1300, repeat: 1300,
    deck: `3 Naturia Cliff|3 Naturia Pumpkin|3 Naturia Strawberry|3 Naturia Cosmobeet|3 Naturia Cherries|2 Naturia Mantis|2 Naturia Butterfly|3 Naturia Horneedle|2 Naturia Guardian
      |1 Sangan|3 Barkion's Bark|1 Monster Reborn|1 Mystical Space Typhoon|3 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Bottomless Trap Hole
      |1 Fissure`,
    extra: `3 Naturia Beast|2 Naturia Barkion|2 Naturia Landoise|1 Stardust Dragon` },
  { id: "aster", name: "Jean", place: "The vineyard", face: "Dragunity Aklys", era: 3, checkpoint: 3, tier: 35, first: 1300, repeat: 1300,
    deck: `3 Dragunity Dux|3 Dragunity Legionnaire|3 Dragunity Phalanx|3 Dragunity Militum|2 Dragunity Aklys|3 Dragunity Brandistock|2 Dragunity Tribus|3 Cyber Dragon|1 Sangan
      |3 Dragon Ravine|3 Dragon Mastery|1 Monster Reborn|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force|2 Sakuretsu Armor|1 Torrential Tribute|2 Bottomless Trap Hole
      |1 Fissure`,
    extra: `3 Dragunity Knight - Vajrayana|2 Dragunity Knight - Gae Bulg|2 Stardust Dragon|1 Scrap Dragon` },
  { id: "corin", name: "Jakob", place: "The floating citadel", face: "Dewdark of the Ice Barrier", portrait: "Jakob", era: 3, checkpoint: 3, tier: 35, first: 1300, repeat: 1300,
    deck: `3 Cryomancer of the Ice Barrier|3 Dewdark of the Ice Barrier|3 Medium of the Ice Barrier|3 Pilgrim of the Ice Barrier|2 Caius the Shadow Monarch|3 Treeborn Frog
      |2 Swap Frog|2 Dupe Frog|3 Cyber Dragon|1 Sangan|1 Gorz the Emissary of Darkness|2 Salvage|1 Monster Reborn|1 Mystical Space Typhoon|2 Smashing Ground|1 Mirror Force
      |2 Sakuretsu Armor|1 Torrential Tribute|2 Bottomless Trap Hole|2 Fissure`,
    extra: `1 Brionac, Dragon of the Ice Barrier|2 Gungnir, Dragon of the Ice Barrier|2 Stardust Dragon` },
  { id: "printer", name: "Yusei (Grand Prix)", place: "The final circuit", face: "Shooting Star Dragon", portrait: "YuseiFudo(TheEnforcers)", bestOf: 3, era: 3, checkpoint: 3, tier: 36, first: 3000, repeat: 1300,
    end: "That one was never for sale. Now the collection is whole.",
    deck: `3 Junk Synchron|2 Quickdraw Synchron|2 Quillbolt Hedgehog|1 Dandylion|3 Cyber Dragon|3 Gene-Warped Warwolf|2 D.D. Warrior Lady|3 Mystic Tomato
      |3 Caius the Shadow Monarch|1 Dark Hole|1 Monster Reborn|2 Mystical Space Typhoon|1 Mirror Force|1 Torrential Tribute|2 Bottomless Trap Hole
      |1 Solemn Judgment|1 Book of Moon|1 Call of the Haunted|2 Smashing Ground|1 Pot of Avarice|1 Sangan|1 Reinforcement of the Army|1 Mind Control
      |1 Dimensional Prison`,
    extra: `3 Shooting Star Dragon|3 Stardust Dragon|3 Junk Warrior|3 Junk Destroyer|3 Formula Synchron`,
    // The best-of-three is played with a tournament deck of the time.
    match: {
      deck: `3 Gravekeeper's Spy|3 Gravekeeper's Descendant|3 Gravekeeper's Recruiter|1 Gravekeeper's Assailant|3 Gravekeeper's Commandant
      |3 Pot of Duality|2 Gravekeeper's Stele|2 Necrovalley|2 Royal Tribute|2 Mystical Space Typhoon|1 Book of Moon|1 Dark Hole
      |2 Dimensional Prison|2 Bottomless Trap Hole|2 Solemn Warning|1 Trap Dustshoot|1 Mind Crush|1 Royal Oppression|1 Solemn Judgment|1 Mirror Force
      |1 Torrential Tribute|1 Compulsory Evacuation Device|1 Seven Tools of the Bandit`,
      extra: `3 Chimeratech Fortress Dragon|2 Stardust Dragon|1 Scrap Dragon|1 Colossal Fighter|1 Black Rose Dragon|1 Brionac, Dragon of the Ice Barrier
      |1 Ally of Justice Catastor|1 Vortex the Whirlwind|1 Magical Android|1 Karakuri Steel Shogun mdl 00X "Bureido"`,
      side: `2 Chain Disappearance|2 Effect Veiler|2 Rivalry of Warlords|2 Gozen Match|2 Cipher Soldier|2 Cyber Dragon|2 Thunder King Rai-Oh|1 Fossil Dyna Pachycephalo`,
      swap: { out: `2 Royal Tribute|1 Seven Tools of the Bandit`, in: `2 Cyber Dragon|1 Effect Veiler` } } },
];
