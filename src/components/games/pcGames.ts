const steam = (id: number) =>
  `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${id}/header.jpg`;

export const pcGames = [
  {
    name: "Sekiro: Shadows Die Twice", label: "Sekiro", art: steam(814380),
    words: "Precision · Duty · Resurrection",
    about: "A shinobi with a prosthetic arm cuts through war-torn Japan to rescue the young lord he swore to protect.",
  },
  {
    name: "Elden Ring", label: "Elden Ring", art: steam(1245620),
    words: "Grace · Ruin · Ambition",
    about: "Guided by grace, a Tarnished crosses the Lands Between in search of the scattered pieces of the Elden Ring.",
  },
  {
    name: "Elden Ring Nightreign", label: "Nightreign", art: steam(2622380),
    coverFolder: "d1ee7bc631966b1a99e232a9f84af736bb298395",
    words: "Dusk · Survival · Teamwork",
    about: "Nightfarers race to gather weapons and strength before night closes in and the Nightlord arrives.",
  },
  {
    name: "Sifu", label: "Sifu", art: steam(2138710),
    words: "Revenge · Discipline · Time",
    about: "A young martial artist hunts down five assassins. Each death brings another chance, at the cost of years of life.",
  },
  {
    name: "Batman: Arkham Knight", label: "Arkham Knight", art: steam(208650),
    words: "Fear · Gotham · Vigilance",
    about: "Scarecrow threatens Gotham with a citywide attack. Batman has one night to stop him and face the mysterious Arkham Knight.",
  },
  {
    name: "INSIDE", label: "Inside", art: steam(304430),
    words: "Silence · Control · Escape",
    about: "A boy slips through the woods and into a strange facility where every wrong step could give him away.",
  },
  {
    name: "Red Dead Redemption", label: "Red Dead|Redemption", art: steam(2668510),
    words: "Outlaws · Family · Redemption",
    about: "Forced to hunt down his old gang, John Marston rides across the American frontier to bring his family home.",
  },
  {
    name: "Marvel’s Spider-Man Remastered", label: "Spider-Man", art: steam(1817070),
    words: "Responsibility · Webs · Manhattan",
    about: "Peter Parker knows how to save New York. Keeping his personal life together while a new threat rises is another matter.",
  },
  {
    name: "Marvel’s Spider-Man: Miles Morales", label: "Miles Morales", art: steam(1817190),
    words: "Harlem · Identity · Courage",
    about: "With Peter away, Miles has to find his own way to be Spider-Man when a bitter feud puts his neighbourhood at risk.",
  },
  {
    name: "Grand Theft Auto V", label: "GTA V", art: steam(3240220),
    coverFolder: "394239e5da54fed177bd0ab04590812f6add1bb5",
    words: "Heists · Chaos · Loyalty",
    about: "A retired thief, a street hustler and an unpredictable pilot pull off increasingly risky jobs across Los Santos.",
  },
  {
    name: "Resident Evil 7: Biohazard", label: "Resident Evil 7", art: steam(418370),
    words: "Isolation · Family · Horror",
    about: "A message from his missing wife leads Ethan Winters to a Louisiana farmhouse and a family eager to make him stay.",
  },
  {
    name: "A Plague Tale: Innocence", label: "A Plague Tale", art: steam(752590),
    words: "Siblings · Plague · Survival",
    about: "Amicia guides her little brother through medieval France, dodging soldiers by day and keeping swarms of rats at bay with fire.",
  },
  {
    name: "Sons of the Forest", label: "Sons of the Forest", art: steam(1326470),
    words: "Wilderness · Shelter · Survival",
    about: "A search for a missing billionaire leaves you stranded on an island. Build a shelter and find out what lives beneath the forest.",
  },
  {
    name: "Phasmophobia", label: "Phasmophobia", art: steam(739630),
    words: "Evidence · Voices · Hauntings",
    about: "Enter haunted buildings with a team of investigators and use the clues you collect to identify the ghost before it hunts.",
  },
  {
    name: "Lethal Company", label: "Lethal Company", art: steam(1966720),
    words: "Scrap · Quotas · Panic",
    about: "Scavenge abandoned moons to meet the company quota. The hard part is getting everyone back to the ship before dark.",
  },
  {
    name: "R.E.P.O.", label: "R.E.P.O.", art: steam(3241660),
    coverFolder: "46b4813ef1cd20664299c9e5de847f3579b44f2e",
    words: "Physics · Loot · Teamwork",
    about: "Guide fragile valuables through monster-filled rooms with your crew. Every dent cuts into the payout.",
  },
  {
    name: "We Were Here Together", label: "We Were Here Together", art: steam(865360),
    words: "Distance · Puzzles · Trust",
    about: "Two Antarctic explorers answer a distress call. Separated in a castle, each holds clues the other needs to escape.",
  },
  {
    name: "It Takes Two", label: "It Takes Two", art: steam(1426210),
    words: "Marriage · Teamwork · Imagination",
    about: "A couple turned into tiny dolls must work together to cross their own house, one wildly inventive obstacle at a time.",
  },
  {
    name: "Bread & Fred", label: "Bread & Fred", art: steam(1607680),
    words: "Penguins · Momentum · Patience",
    about: "Two penguins tied together climb a mountain. One anchors the rope while the other swings, and one bad jump can undo it all.",
  },
  {
    name: "PICO PARK", label: "Pico Park", art: steam(1509960),
    words: "Keys · Timing · Chaos",
    about: "Work together to reach the key and the exit. Even a simple jump becomes a group decision when everyone needs a lift.",
  },
  {
    name: "Minecraft", label: "Minecraft", art: "/lab/shelves/game-0.webp",
    words: "Blocks · Exploration · Creation",
    about: "Mine your first block, build a shelter and decide what comes next, from a quiet farm to a journey through another dimension.",
  },
  {
    name: "Grounded", label: "Grounded", art: steam(962130),
    words: "Backyard · Insects · Survival",
    about: "Explore life at the size of an ant in a backyard where grass towers overhead and a spider can chase you home.",
  },
  {
    name: "PEAK", label: "PEAK", art: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3527290/c6791f0f1b7b29f6304e283ac7a2cabc27c7eb0d/capsule_616x353.jpg",
    coverFolder: "480bd879ac737921bfa2529a6fea15961267ad21",
    words: "Climbing · Friendship · Stamina",
    about: "Stranded scouts climb an island peak to signal for rescue. Share supplies and lend a hand when a friend runs out of stamina.",
  },
  {
    name: "Chained Together", label: "Chained Together", art: steam(2567870),
    words: "Chains · Heights · Coordination",
    about: "Climb out of the depths of hell while chained to your friends. A single mistimed jump can drag everyone down.",
  },
  {
    name: "Drive Beyond Horizons", label: "Drive Beyond Horizons", art: steam(2625420),
    words: "Roads · Repairs · Discovery",
    about: "Piece together a vehicle from scavenged parts and head into an open landscape where the next breakdown could be miles from help.",
  },
  {
    name: "Forza Horizon 4", label: "Forza Horizon 4", art: steam(1293830),
    words: "Seasons · Speed · Britain",
    about: "Race through a changing Britain where winter turns lakes into shortcuts and every season opens up new routes.",
  },
  {
    name: "Valorant", label: "Valorant", art: "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/54d784be3db8503ec574ff45e912ea098cc10352-854x484.png?w=854&fm=webp",
    words: "Agents · Tactics · Aim",
    about: "Two teams of five take turns attacking and defending sites, combining precise gunplay with each agent’s unique abilities.",
  },
  {
    name: "PUBG: Battlegrounds", label: "PUBG", art: steam(578080),
    words: "Loot · Survival · Strategy",
    about: "Parachute in, search for gear and stay ahead of the shrinking play zone until only one player or squad remains.",
  },
];
