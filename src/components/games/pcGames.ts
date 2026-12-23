const steam = (id: number) =>
  `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${id}/header.jpg`;

export const pcGames = [
  {
    name: "Sekiro: Shadows Die Twice", label: "Sekiro", art: steam(814380),
  },
  {
    name: "Elden Ring", label: "Elden Ring", art: steam(1245620),
  },
  {
    name: "Elden Ring Nightreign", label: "Nightreign", art: steam(2622380),
    coverFolder: "d1ee7bc631966b1a99e232a9f84af736bb298395",
  },
  {
    name: "Sifu", label: "Sifu", art: steam(2138710),
  },
  {
    name: "Batman: Arkham Knight", label: "Arkham Knight", art: steam(208650),
  },
  {
    name: "INSIDE", label: "Inside", art: steam(304430),
  },
  {
    name: "Red Dead Redemption", label: "Red Dead|Redemption", art: steam(2668510),
  },
  {
    name: "Marvel’s Spider-Man Remastered", label: "Spider-Man", art: steam(1817070),
  },
  {
    name: "Marvel’s Spider-Man: Miles Morales", label: "Miles Morales", art: steam(1817190),
  },
  {
    name: "Grand Theft Auto V", label: "GTA V", art: steam(3240220),
    coverFolder: "394239e5da54fed177bd0ab04590812f6add1bb5",
  },
  {
    name: "Resident Evil 7: Biohazard", label: "Resident Evil 7", art: steam(418370),
  },
  {
    name: "A Plague Tale: Innocence", label: "A Plague Tale", art: steam(752590),
  },
  {
    name: "Sons of the Forest", label: "Sons of the Forest", art: steam(1326470),
  },
  {
    name: "Phasmophobia", label: "Phasmophobia", art: steam(739630),
  },
  {
    name: "Lethal Company", label: "Lethal Company", art: steam(1966720),
  },
  {
    name: "R.E.P.O.", label: "R.E.P.O.", art: steam(3241660),
    coverFolder: "46b4813ef1cd20664299c9e5de847f3579b44f2e",
  },
  {
    name: "We Were Here Together", label: "We Were Here Together", art: steam(865360),
  },
  {
    name: "It Takes Two", label: "It Takes Two", art: steam(1426210),
  },
  {
    name: "Bread & Fred", label: "Bread & Fred", art: steam(1607680),
  },
  {
    name: "PICO PARK", label: "Pico Park", art: steam(1509960),
  },
  {
    name: "Minecraft", label: "Minecraft", art: "/lab/shelves/game-0.webp",
  },
  {
    name: "Grounded", label: "Grounded", art: steam(962130),
  },
  {
    name: "PEAK", label: "PEAK", art: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3527290/c6791f0f1b7b29f6304e283ac7a2cabc27c7eb0d/capsule_616x353.jpg",
    coverFolder: "480bd879ac737921bfa2529a6fea15961267ad21",
  },
  {
    name: "Chained Together", label: "Chained Together", art: steam(2567870),
  },
  {
    name: "Drive Beyond Horizons", label: "Drive Beyond Horizons", art: steam(2625420),
  },
  {
    name: "Forza Horizon 4", label: "Forza Horizon 4", art: steam(1293830),
  },
  {
    name: "Valorant", label: "Valorant", art: "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/54d784be3db8503ec574ff45e912ea098cc10352-854x484.png?w=854&fm=webp",
  },
  {
    name: "PUBG: Battlegrounds", label: "PUBG", art: steam(578080),
  },
];
