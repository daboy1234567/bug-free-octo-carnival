/* Shared Dream Destinations data. Budgets and durations are planning estimates, not live prices. */
const imageIds = [
  "photo-1500530855697-b586d89ba3ee","photo-1470770841072-f978cf4d019e","photo-1507525428034-b723cf961d3e",
  "photo-1500530855697-b586d89ba3ee","photo-1469474968028-56623f02e42e","photo-1488646953014-85cb44e25828",
  "photo-1501785888041-af3ef285b470","photo-1527631120902-378417754324","photo-1528127269322-539801943592",
  "photo-1530789253388-582c481c54b0","photo-1516026672322-bc52d61a55d5","photo-1529260830199-42c24126f198"
];
const rawDestinations = [
["New York City","USA","North America","City","$180–260","4–7 days","April–June & September–November"],
["Miami","USA","North America","Beach","$170–250","3–5 days","November–April"],
["Los Angeles","USA","North America","Beach","$180–280","4–7 days","March–May & September–November"],
["Las Vegas","USA","North America","Adventure","$160–300","3–5 days","March–May & October–November"],
["Honolulu","USA","North America","Beach","$220–320","5–7 days","April–June & September–November"],
["Cancun","Mexico","North America","Beach","$130–220","4–7 days","December–April"],
["Vancouver","Canada","North America","Nature","$150–230","3–5 days","May–September"],
["Toronto","Canada","North America","City","$140–220","3–5 days","May–October"],
["Banff","Canada","North America","Adventure","$180–280","4–7 days","June–September"],
["San Juan","Puerto Rico","North America","Beach","$140–220","3–5 days","December–April"],
["Rio de Janeiro","Brazil","South America","Beach","$100–180","4–7 days","May–October"],
["Buenos Aires","Argentina","South America","City","$80–160","4–7 days","March–May & September–November"],
["Cartagena","Colombia","South America","Romantic","$90–160","3–5 days","December–March"],
["Medellín","Colombia","South America","City","$70–140","3–5 days","December–March"],
["Lima","Peru","South America","City","$80–150","3–5 days","December–April"],
["Cusco","Peru","South America","Adventure","$70–140","4–7 days","May–September"],
["Santiago","Chile","South America","City","$100–180","3–5 days","September–April"],
["Patagonia","Argentina/Chile","South America","Nature","$140–250","7–10 days","December–March"],
["Quito","Ecuador","South America","Nature","$70–130","3–5 days","June–September"],
["Galápagos Islands","Ecuador","South America","Nature","$250–400","5–8 days","December–May"],
["Paris","France","Europe","Romantic","$180–300","4–7 days","April–June & September–October"],
["London","England","Europe","City","$180–300","4–7 days","May–September"],
["Rome","Italy","Europe","Romantic","$150–260","4–7 days","April–June & September–October"],
["Venice","Italy","Europe","Romantic","$180–290","2–4 days","April–June & September–October"],
["Barcelona","Spain","Europe","Beach","$150–250","3–5 days","May–June & September–October"],
["Madrid","Spain","Europe","City","$130–220","3–5 days","March–May & September–November"],
["Santorini","Greece","Europe","Romantic","$180–300","3–5 days","April–June & September–October"],
["Athens","Greece","Europe","City","$120–220","3–5 days","April–June & September–October"],
["Amsterdam","Netherlands","Europe","City","$160–260","3–5 days","April–May & September–October"],
["Zurich","Switzerland","Europe","Nature","$220–350","3–5 days","June–September"],
["Tokyo","Japan","Asia","City","$150–250","5–7 days","March–May & October–November"],
["Kyoto","Japan","Asia","Culture","$140–230","3–5 days","March–May & October–November"],
["Seoul","South Korea","Asia","City","$110–190","4–6 days","April–June & September–November"],
["Bangkok","Thailand","Asia","City","$60–120","3–5 days","November–February"],
["Phuket","Thailand","Asia","Beach","$80–160","4–7 days","November–April"],
["Bali","Indonesia","Asia","Beach","$70–160","5–7 days","April–October"],
["Singapore","Singapore","Asia","City","$180–280","3–5 days","February–April"],
["Dubai","UAE","Asia","Luxury","$180–330","3–5 days","November–March"],
["Hong Kong","Hong Kong","Asia","City","$150–240","3–5 days","October–December"],
["Maldives","Maldives","Asia","Luxury","$300–600","5–7 days","November–April"],
["Cape Town","South Africa","Africa","Nature","$100–190","5–7 days","November–March"],
["Marrakech","Morocco","Africa","City","$70–150","3–5 days","March–May & September–November"],
["Cairo","Egypt","Africa","Culture","$60–130","3–5 days","October–April"],
["Zanzibar","Tanzania","Africa","Beach","$100–190","5–7 days","June–October"],
["Nairobi","Kenya","Africa","Nature","$100–180","4–7 days","June–October & January–February"],
["Victoria Falls","Zambia/Zimbabwe","Africa","Adventure","$120–220","3–5 days","February–May & July–October"],
["Seychelles","Seychelles","Africa","Beach","$280–500","5–7 days","April–May & October–November"],
["Mauritius","Mauritius","Africa","Beach","$180–300","5–7 days","May–December"],
["Luxor","Egypt","Africa","Culture","$60–120","2–4 days","October–April"],
["Serengeti","Tanzania","Africa","Nature","$300–500","5–7 days","June–October"],
["Sydney","Australia","Oceania","Beach","$180–290","4–7 days","September–November & March–May"],
["Melbourne","Australia","Oceania","City","$170–270","3–5 days","March–May & September–November"],
["Gold Coast","Australia","Oceania","Beach","$140–230","3–5 days","March–May & September–November"],
["Great Barrier Reef","Australia","Oceania","Nature","$220–350","5–7 days","June–October"],
["Perth","Australia","Oceania","Beach","$160–250","4–7 days","September–November & March–May"],
["Auckland","New Zealand","Oceania","Nature","$150–240","3–5 days","December–March"],
["Queenstown","New Zealand","Oceania","Adventure","$180–300","4–7 days","December–April"],
["Rotorua","New Zealand","Oceania","Nature","$130–220","2–4 days","October–April"],
["Bora Bora","French Polynesia","Oceania","Luxury","$350–650","5–7 days","May–October"],
["Fiji","Fiji","Oceania","Beach","$180–300","5–7 days","May–October"]
];

// Points verified with OpenStreetMap Nominatim; Patagonia uses Wikidata (Q1507).
const destinationCoordinates = {
  "new-york-city":[40.7127281,-74.0060152],"miami":[25.7741566,-80.1935973],
  "los-angeles":[34.0536923,-118.2427676],"las-vegas":[36.1674263,-115.1484131],
  "honolulu":[21.304547,-157.855676],"cancun":[21.1527467,-86.8425761],
  "vancouver":[49.2608724,-123.113952],"toronto":[43.6534817,-79.3839347],
  "banff":[51.175076,-115.5720773],"san-juan":[18.384239,-66.05344],
  "rio-de-janeiro":[-22.9381535,-43.463841],"buenos-aires":[-34.6095579,-58.3887904],
  "cartagena":[10.4265566,-75.5441671],"medell-n":[6.2697324,-75.6025597],
  "lima":[-12.0459808,-77.0305912],"cusco":[-13.5170887,-71.9785356],
  "santiago":[-33.4376995,-70.6510671],"patagonia":[-41.81015,-68.90627],
  "quito":[-0.2201641,-78.5123274],"gal-pagos-islands":[-0.628815,-90.3638752],
  "paris":[48.8534951,2.3483915],"london":[51.5074456,-0.1277653],
  "rome":[41.8933203,12.4829321],"venice":[45.4371908,12.3345898],
  "barcelona":[41.3825802,2.177073],"madrid":[40.416782,-3.703507],
  "santorini":[36.4071112,25.4566637],"athens":[37.9755648,23.7348324],
  "amsterdam":[52.3730796,4.8924534],"zurich":[47.3744489,8.5410422],
  "tokyo":[35.6768601,139.7638947],"kyoto":[35.0115754,135.7681441],
  "seoul":[37.5666791,126.9782914],"bangkok":[13.7524938,100.4935089],
  "phuket":[7.9366015,98.3529292],"bali":[-8.2271303,115.1919203],
  "singapore":[1.2899175,103.8519072],"dubai":[25.0742823,55.1885624],
  "hong-kong":[22.2818333,114.1582831],"maldives":[4.1779879,73.5107387],
  "cape-town":[-33.9288301,18.4172197],"marrakech":[31.6258257,-7.9891608],
  "cairo":[30.0443879,31.2357257],"zanzibar":[-6.0999709,39.3209535],
  "nairobi":[-1.2890006,36.8172812],"victoria-falls":[-17.9349458,25.8252767],
  "seychelles":[-4.6232085,55.452359],"mauritius":[-20.2534998,57.589573],
  "luxor":[25.702096,32.647186],"serengeti":[-1.962263,34.7690573],
  "sydney":[-33.8698439,151.2082848],"melbourne":[-37.8142454,144.9631732],
  "gold-coast":[-28.0023731,153.4145987],"great-barrier-reef":[-16.35,145.9],
  "perth":[-31.9558967,115.8605784],"auckland":[-36.852095,174.7631803],
  "queenstown":[-45.0321923,168.661],"rotorua":[-38.136073,176.2525434],
  "bora-bora":[-16.5043467,-151.7366886],"fiji":[-18.1415884,178.4421662]
};

const destinations = rawDestinations.map((d,i) => {
  const slug = d[0].toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
  const description = `${d[0]} is a ${d[3].toLowerCase()} destination in ${d[1]}, known for memorable local culture, scenery, and a wide range of travel experiences.`;
  const images=typeof WANDER_PHOTOS==="undefined"?[]:(WANDER_PHOTOS[slug]||[]).slice().sort((a,b)=>(Number(b.maxWidth)||0)-(Number(a.maxWidth)||0));
  const coordinates=destinationCoordinates[slug];
  return {id:slug,name:d[0],country:d[1],continent:d[2],style:d[3],budget:d[4],duration:d[5],best:d[6],
    lat:coordinates?.[0]??"[VERIFY]",lng:coordinates?.[1]??"[VERIFY]",
    image:images[0]?.src||`https://images.unsplash.com/${imageIds[i%imageIds.length]}?auto=format&fit=crop&w=1200&q=82`,images,
    description,attractions:[`${d[0]} highlights`,`Historic neighborhoods`,`Local culture and markets`],
    activities:[d[3] === "Beach" ? "Beach and water activities" : "Sightseeing", "Local food", "Neighborhood walks"],
    transport:"Use official airport and public transportation information for current routes.",
    rating:"Not a verified aggregate",trending:i<12,hidden:["Cusco","Quito","Marrakech","Luxor","Fiji","Rotorua","Cartagena","Galápagos Islands"].includes(d[0])
  };
});

const WANDER = {
  destinations,
  reviews:[
    {id:"r1",name:"Maya R.",destination:"Paris",rating:5,date:"2025-09-14",type:"Couples",text:"Sample review: A four-day visit worked well around the core sights, though advance planning helped avoid long midday waits.",tips:"Book popular attractions early and allow time for neighborhood walks.",positive:"Walkable districts and excellent museums.",negative:"Central areas can be expensive.",source:"Demonstration-only sample",sample:true},
    {id:"r2",name:"Theo K.",destination:"Tokyo",rating:5,date:"2025-08-02",type:"Solo",text:"Sample review: Public transportation made the city easy to navigate, and the mix of quiet and energetic neighborhoods stood out.",tips:"Use an appropriate regional transit card if available.",positive:"Reliable transit and varied neighborhoods.",negative:"Language barriers can occur in smaller venues.",source:"Demonstration-only sample",sample:true},
    {id:"r3",name:"Sam & Alex",destination:"Bali",rating:4,date:"2025-07-19",type:"Friends",text:"Sample review: The destination offered a flexible mix of beaches, towns, and nature-focused day trips.",tips:"Allow extra travel time between regions.",positive:"Good range of activities.",negative:"Traffic can make short journeys lengthy.",source:"Demonstration-only sample",sample:true},
    {id:"r4",name:"Priya M.",destination:"Rome",rating:5,date:"2025-06-27",type:"Family",text:"Sample review: We enjoyed spreading major attractions across several days and pairing them with slower evenings.",tips:"Check family ticket policies in advance.",positive:"History and food for all ages.",negative:"Popular landmarks were crowded.",source:"Demonstration-only sample",sample:true},
    {id:"r5",name:"Jordan L.",destination:"Cape Town",rating:4,date:"2025-05-11",type:"Solo",text:"Sample review: A diverse destination with plenty of day-trip options; weather and wind varied noticeably.",tips:"Pack layers and confirm outdoor plans close to the day.",positive:"Scenery and food variety.",negative:"Seasonal wind affected some activities.",source:"Demonstration-only sample",sample:true},
    {id:"r6",name:"Morgan C.",destination:"Bora Bora",rating:5,date:"2025-04-08",type:"Luxury",text:"Sample review: A relaxed, high-cost trip focused on lagoon activities and quiet resort time.",tips:"Compare transfer and meal policies carefully.",positive:"Exceptional scenery.",negative:"Inter-island costs add up quickly.",source:"Demonstration-only sample",sample:true}
  ],
  sources:[
    {name:"UN Tourism",category:"Destination Information",title:"Tourism data and destination resources",url:"https://www.unwto.org/",description:"International tourism indicators and resources.",info:"General travel context",destination:"Worldwide",accessed:"2026-12-16"},
    {name:"Booking.com",category:"Hotels and Accommodation",title:"Accommodation search",url:"https://www.booking.com/",description:"Search live accommodation availability.",info:"Hotel search links",destination:"Worldwide",accessed:"2026-12-16"},
    {name:"Hotels.com",category:"Hotels and Accommodation",title:"Hotel search",url:"https://www.hotels.com/",description:"Browse hotels and member information.",info:"Hotel search links",destination:"Worldwide",accessed:"2026-12-16"},
    {name:"Expedia",category:"Hotels and Accommodation",title:"Travel and hotel search",url:"https://www.expedia.com/",description:"Compare travel and lodging options.",info:"Hotel search links",destination:"Worldwide",accessed:"2026-12-16"},
    {name:"Tripadvisor",category:"Traveler Reviews",title:"Destination and hotel reviews",url:"https://www.tripadvisor.com/",description:"Read guest and traveler reviews.",info:"External reviews",destination:"Worldwide",accessed:"2026-12-16"},
    {name:"Google Maps",category:"Traveler Reviews",title:"Maps and place reviews",url:"https://maps.google.com/",description:"Open map locations and public place information.",info:"Maps and local reviews",destination:"Worldwide",accessed:"2026-12-16"},
    {name:"U.S. Department of State",category:"Travel Safety",title:"Travel advisories",url:"https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories.html/",description:"Official advisory and safety guidance.",info:"Safety advisories",destination:"Worldwide",accessed:"2026-12-16"},
    {name:"Unsplash",category:"Photography",title:"Unsplash photography",url:"https://unsplash.com/",description:"Source for externally hosted demonstration photographs.",info:"Destination photography",destination:"Worldwide",accessed:"2026-12-16"},
    {name:"Pexels",category:"Photography",title:"Pexels free stock photos",url:"https://www.pexels.com/",description:"Free stock photography resource.",info:"Photography resource",destination:"Worldwide",accessed:"2026-12-16"},
    {name:"Wikimedia Commons",category:"Photography",title:"Media repository",url:"https://commons.wikimedia.org/",description:"Publicly hosted media and attribution records.",info:"Photography resource",destination:"Worldwide",accessed:"2026-12-16"}
  ]
};
