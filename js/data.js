/* Shared WanderWorld data. Budgets and durations are planning estimates, not live prices. */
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

const destinations = rawDestinations.map((d,i) => {
  const slug = d[0].toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
  const description = `${d[0]} is a ${d[3].toLowerCase()} destination in ${d[1]}, known for memorable local culture, scenery, and a wide range of travel experiences.`;
  const images=typeof WANDER_PHOTOS==="undefined"?[]:(WANDER_PHOTOS[slug]||[]).slice().sort((a,b)=>(Number(b.maxWidth)||0)-(Number(a.maxWidth)||0));
  return {id:slug,name:d[0],country:d[1],continent:d[2],style:d[3],budget:d[4],duration:d[5],best:d[6],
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
