// Verdant Vale data: regions, landmarks, people, quests and collectibles.
const WORLD = { w: 3600, h: 2600, name: "Verdant Vale" };
const REGIONS = [
{ id:"town", name:"Lantern Town", x:820, y:1450, r:560, color:"#8fbf62", mood:"market bells and warm bread" },
{ id:"pine", name:"Pinewhisper Forest", x:650, y:620, r:620, color:"#4f8f57", mood:"resin, owls and old stones" },
{ id:"lake", name:"Mirror Lake", x:2050, y:1650, r:620, color:"#6db7a8", mood:"reed boats and silver fish" },
{ id:"dunes", name:"Ember Dunes", x:2950, y:2050, r:620, color:"#d9a960", mood:"glass flowers in hot wind" },
{ id:"peaks", name:"Frostbell Peaks", x:2850, y:560, r:650, color:"#b9cbd2", mood:"snow bells above the clouds" },
{ id:"marsh", name:"Firefly Marsh", x:1650, y:620, r:560, color:"#5d9671", mood:"green mist and frog choirs" },
{ id:"fields", name:"Sunwheel Fields", x:1750, y:2250, r:560, color:"#b7bd5e", mood:"wheat, windmills and bees" }
];
const LANDMARKS = [
{ name:"Lantern Town", x:820, y:1450, icon:"town", desc:"Nine streets, one stubborn clock" },
{ name:"Old Clock Tower", x:900, y:1320, icon:"tower", desc:"It rings thirteen at dusk" },
{ name:"Pinewhisper Gate", x:650, y:760, icon:"gate", desc:"Carved by the first wardens" },
{ name:"Mirror Lake Dock", x:1780, y:1580, icon:"dock", desc:"Boats for anyone with a story" },
{ name:"Lighthouse of Reeds", x:2320, y:1420, icon:"lighthouse", desc:"Guides boats and lost ducks" },
{ name:"Frostbell Shrine", x:2920, y:430, icon:"shrine", desc:"Ring the bell, wake the snow" },
{ name:"Ember Glass Oasis", x:3020, y:2050, icon:"oasis", desc:"Water that remembers fire" },
{ name:"Sunwheel Windmill", x:1680, y:2180, icon:"windmill", desc:"Grinds flour and gossip" },
{ name:"Firefly Observatory", x:1580, y:520, icon:"observatory", desc:"Stars counted by frogs" },
{ name:"Broken Moon Bridge", x:1420, y:1180, icon:"bridge", desc:"Half bridge, whole view" },
{ name:"Whale Rock", x:2450, y:2250, icon:"rock", desc:"A stone whale dreaming of rain" },
{ name:"Cartographer's Hut", x:1120, y:2050, icon:"hut", desc:"Maps that redraw themselves" }
];
const NPCS = [
{ name:"Mayor Bramble", role:"Mayor", x:860, y:1420, color:"#8e4a8b", line:"Nine lanterns went dark, Wren. Light them and the Vale remembers itself." },
{ name:"Mira the Baker", role:"Baker", x:760, y:1500, color:"#d97742", line:"Take a honey bun. Heroes run faster on honey." },
{ name:"Old Tobin", role:"Ferryman", x:1760, y:1620, color:"#3f6f9f", line:"Mirror Lake is calm if you hum. Try it." },
{ name:"Sister Lumen", role:"Lantern Keeper", x:940, y:1360, color:"#e3b341", line:"A lantern is a promise you can carry." },
{ name:"Pippa Fern", role:"Herbalist", x:700, y:700, color:"#4c9a52", line:"Moonmint glows after rain. Pick three for me?" },
{ name:"Captain Rook", role:"Watch Captain", x:980, y:1520, color:"#546e7a", line:"Wolves near the pine road. Keep your sword loose." },
{ name:"Nils Frost", role:"Bell Ringer", x:2860, y:520, color:"#7fb3d5", line:"The Frostbell only rings for the brave or the very cold." },
{ name:"Zara Ember", role:"Glassblower", x:2980, y:1980, color:"#c0392b", line:"Dune glass sings when the wind is honest." },
{ name:"Professor Glow", role:"Astronomer", x:1600, y:560, color:"#5d6dbe", line:"I counted 4,096 stars. The frogs insist on one more." },
{ name:"Wheatley June", role:"Miller", x:1700, y:2220, color:"#b7950b", line:"The windmill turned backwards yesterday. Omen or laundry?" },
{ name:"Bram the Smith", role:"Blacksmith", x:700, y:1380, color:"#6e5100", line:"Your blade sings in E minor. Good steel." },
{ name:"Ivy Cartwright", role:"Cartographer", x:1140, y:2020, color:"#148f77", line:"Every road here was once somebody's shortcut." },
{ name:"Fennel Fox", role:"Trader", x:1050, y:1600, color:"#ca6f1e", line:"Fine maps, fine hats, one slightly haunted compass." },
{ name:"Mother Marsh", role:"Frog Speaker", x:1500, y:760, color:"#229954", line:"The marsh keeps secrets and excellent soup." },
{ name:"Kael Stonehand", role:"Miner", x:2600, y:800, color:"#7d6608", line:"Peak crystal hums near lantern light." },
{ name:"Lila Reed", role:"Musician", x:2050, y:1450, color:"#af7ac5", line:"I play the lake like a piano with waves." },
{ name:"Brother Ash", role:"Pilgrim", x:2400, y:1900, color:"#935116", line:"I walked here from the dunes. My shadow took a shortcut." },
{ name:"Tamsin Vale", role:"Horse Keeper", x:620, y:1620, color:"#a93226", line:"Biscuit the horse fears nothing except carrots withheld." }
];
const QUESTS = [
{ title:"The First Dark Lantern", giver:"Mayor Bramble", target:"Old Clock Tower", x:900, y:1320, brief:"Climb the clock tower and relight Lantern I.", reward:40 },
{ title:"Honey for the Road", giver:"Mira the Baker", target:"Sunwheel Windmill", x:1680, y:2180, brief:"Carry honey buns to Miller June before noon.", reward:25 },
{ title:"Moonmint After Rain", giver:"Pippa Fern", target:"Firefly Marsh", x:1500, y:760, brief:"Gather 3 moonmint sprigs in the marsh.", reward:35 },
{ title:"The Ferryman's Hum", giver:"Old Tobin", target:"Lighthouse of Reeds", x:2320, y:1420, brief:"Sail to the lighthouse and light Lantern IV.", reward:60 },
{ title:"Wolves on Pine Road", giver:"Captain Rook", target:"Pinewhisper Gate", x:650, y:760, brief:"Drive 3 pine wolves from the gate road.", reward:55 },
{ title:"Ring the Frostbell", giver:"Nils Frost", target:"Frostbell Shrine", x:2920, y:430, brief:"Cross the peaks and ring the shrine bell.", reward:90 },
{ title:"Glass That Sings", giver:"Zara Ember", target:"Ember Glass Oasis", x:3020, y:2050, brief:"Collect singing glass at the oasis.", reward:80 },
{ title:"Count One More Star", giver:"Professor Glow", target:"Firefly Observatory", x:1580, y:520, brief:"Use the observatory telescope at night.", reward:70 },
{ title:"The Backwards Windmill", giver:"Wheatley June", target:"Sunwheel Fields", x:1850, y:2320, brief:"Find why the windmill turns backwards.", reward:45 },
{ title:"A Map That Moves", giver:"Ivy Cartwright", target:"Whale Rock", x:2450, y:2250, brief:"Follow the moving map to Whale Rock.", reward:65 },
{ title:"Soup of Secrets", giver:"Mother Marsh", target:"Broken Moon Bridge", x:1420, y:1180, brief:"Bring marsh soup to the bridge keeper.", reward:50 },
{ title:"Nine Lanterns, One Dawn", giver:"Sister Lumen", target:"Lantern Town", x:820, y:1450, brief:"Return when all nine lanterns burn.", reward:200 }
];
const LANTERNS = [
{ n:"I", x:900, y:1300 }, { n:"II", x:650, y:700 }, { n:"III", x:1600, y:500 },
{ n:"IV", x:2320, y:1400 }, { n:"V", x:2920, y:410 }, { n:"VI", x:3020, y:2020 },
{ n:"VII", x:1680, y:2150 }, { n:"VIII", x:2450, y:2220 }, { n:"IX", x:820, y:1420 }
];
const DIFFICULTIES = [
{ id:"story", name:"Story", enemyHp:0.7, reward:1, desc:"gentle wolves, generous dawn" },
{ id:"explorer", name:"Explorer", enemyHp:1, reward:1.25, desc:"the Vale as intended" },
{ id:"legend", name:"Legend", enemyHp:1.6, reward:1.8, desc:"hard roads, bright rewards" }
];
const ITEMS = ["Honey Bun","Moonmint","Lantern Oil","Dune Glass","Peak Crystal","Frog Song","Map Scrap","Star Chart"];
const WORLD_FACTS = { regions: 7, landmarks: 12, neighbours: 18, quests: 12, lanterns: 9, travel: "foot, horse and reed boat" };
