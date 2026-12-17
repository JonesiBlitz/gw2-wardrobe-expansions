// Things a collection craft needs that aren't collection steps themselves, so the
// collection never lists them: drops and vendor items that take their own visit.
// Each becomes a stop on the route, ahead of the craft (`for`) that uses it.
// Sources are the GW2 Wiki's "Acquisition" section for each item.

const HOWLER = "Howler I: The Experimental Warhorn";
const MINSTREL = "The Minstrel I: The Experimental Focus";
const BIFROST = "The Bifrost III: The Legend";

export const EXTRA_STOPS = [
  {
    collection: HOWLER, item: "Alpha Wolf Spirit", for: "Wolf Totem",
    target: "Champion Alpha Wolf", zone: "Fireheart Rise", area: "Sloven Pitch",
    note: "Kill the Champion Alpha Wolf at Sloven Pitch in Fireheart Rise. It only drops the spirit while this collection is active.",
  },
  {
    collection: HOWLER, item: "Jar of Wolf Pheromones", for: "Wolf Totem",
    target: "Swampland Fractal",
    note: "Kill the Mossman in the Swampland Fractal. It only drops the jar while this collection is active.",
  },
  {
    collection: MINSTREL, item: "Swift Egg", for: "Swiftly Scrambled Eggs",
    target: "Three-Toed Tootsie", zone: "Dry Top", area: "Prospect Valley",
    note: "Kill Three-Toed Tootsie in Prospect Valley, Dry Top. The egg only drops while this collection is active.",
  },
  {
    collection: MINSTREL, item: "Egg of Darkness", for: "Quiche of Darkness",
    target: "Veteran Beak of Darkness", zone: "Snowden Drifts", area: "Hunter's Pitfalls",
    note: "Kill the Veteran Beak of Darkness at Hunter's Pitfalls in Snowden Drifts. The egg only drops while this collection is active.",
  },
  {
    collection: MINSTREL, item: "Egg of Winds", for: "Egg in a Cloud",
    target: "Keeper of Winds", zone: "Mount Maelstrom", area: "The Stychs",
    note: "Kill the Keeper of Winds at The Stychs in Mount Maelstrom. The egg only drops while this collection is active.",
  },
  {
    collection: BIFROST, item: "Glob of Red Ooze", for: "Jar of Red Paint",
    target: "Jeztar Falls", zone: "Metrica Province", area: "Jeztar Falls",
    note: "Kill the PR&T Red Flower Ooze at Jeztar Falls in Metrica Province while this collection is active. Other red oozes can drop it too.",
  },
  {
    collection: BIFROST, item: "Glob of Yellow Ooze", for: "Jar of Yellow Paint",
    target: "Jeztar Falls", zone: "Metrica Province", area: "Jeztar Falls",
    note: "Kill the PR&T Yellow Flower Ooze at Jeztar Falls in Metrica Province while this collection is active. Yellow oozes in Cursed Shore, Frostgorge Sound and Sparkfly Fen drop it too.",
  },
  {
    collection: BIFROST, item: "Jar of Paint Base", for: "Jar of Red Paint",
    alsoFor: ["Jar of Orange Paint", "Jar of Yellow Paint", "Jar of Green Paint", "Jar of Blue Paint", "Jar of Purple Paint"],
    target: "Tirzie the Painter", zone: "Queensdale", area: "Orlaf Escarpments",
    note: "Buy six from Tirzie the Painter in Queensdale, one for each paint.",
  },
  {
    collection: "Astralaria III: The Mechanism", item: "Sheet of Aurillium", for: "Aurillium Capsule",
    target: "Exalted Mastery Vendor", zone: "Auric Basin", area: "Tarir, the Forgotten City",
    note: "Buy 100 from an Exalted Mastery Vendor in Auric Basin. Needs the Exalted Acceptance mastery and this collection active.",
  },
  {
    collection: "Sunrise III: Dawn", item: "Sun Bead", for: "Illuminator",
    target: "Cuadinti", zone: "Sparkfly Fen", area: "Astrozintli Forelands",
    note: "Buy from Cuadinti at Astrozintli Forelands in Sparkfly Fen, for karma.",
  },
];

// Ingredients with no single place to go, as tips on the craft that uses them.
export const EXTRA_TIPS = {
  "Jar of Green Paint": "The Glob of Green Ooze drops from toxic oozes.",
  "Jar of Blue Paint": "The Glob of Blue Ooze drops from blue oozes, and Vials of Cobalt Salts come now and then from mining iron ore.",
  "Jar of Purple Paint": "Vials of Manganese Dioxide are a rare drop from coral while this collection is active. Allow time for them.",
};

export const stopId = (stop) => stop.item.toLowerCase().replace(/[^a-z0-9]+/g, "-");
