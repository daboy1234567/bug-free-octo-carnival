$(function(){
  const page=location.pathname.split("/").pop();
  if(page==="destinations.html")renderDestinationIndex();
  if(page==="destination.html")renderDestinationDetail();
  if(page==="getaways.html")renderGetaways();
});

function renderDestinationIndex(){
  const params=new URLSearchParams(location.search);
  $("#destinationSearch").val(params.get("search")||"");
  $("#styleFilter").val(params.get("style")||"");
  const compare=[];
  addMap();
  function filter(){
    const q=$("#destinationSearch").val().trim().toLowerCase(),continent=$("#continentFilter").val(),style=$("#styleFilter").val();
    const matches=WANDER.destinations.filter(d=>(d.name+" "+d.country+" "+d.continent).toLowerCase().includes(q)&&(!continent||d.continent===continent)&&(!style||d.style===style));
    $("#destinationCount").text(`${matches.length} destination${matches.length===1?"":"s"} found`);
    $("#destinationGrid").html(matches.length?matches.map(d=>destinationCard(d,{compare:true})).join(""):'<div class="empty-state"><h3>No destinations found</h3><p>Try another search or continent.</p></div>');
    updateDestinationMap(matches);
  }
  filter();
  $("#destinationSearch,#continentFilter,#styleFilter").on("input change",filter);
  $(document).on("click",".compare-choice",function(){
    const id=$(this).data("id"),i=compare.indexOf(id);
    if(i>=0)compare.splice(i,1);
    else if(compare.length<3)compare.push(id);
    else WW.toast("You can compare up to three destinations");
    $("#compareTray").toggle(compare.length>0);
    $("#compareSelected").html(compare.map(id=>`<span>${getDestination(id).name}</span>`).join(""));
    $(".compare-choice").each(function(){$(this).toggleClass("selected",compare.includes($(this).data("id"))).attr("aria-pressed",compare.includes($(this).data("id")))});
  });
  $("#openCompare").on("click",()=>{
    if(compare.length<2){WW.toast("Select at least two destinations");return}
    showComparison(compare);
  });
  $("#compareToggle").on("click",()=>{
    $("#compareTray").fadeIn(200);
  });
}

function addMap(){
  window.updateDestinationMap=function(){};
  $("#destinationGrid").before(`<div class="map-panel">
    <div id="destinationMap" aria-label="Map of destinations. Click the map to enable scroll zoom." role="region"></div>
    <p id="destinationMapStatus" class="map-status" role="status" aria-live="polite">Loading the interactive map…</p>
    <button id="resetMapView" class="btn btn-outline map-reset" type="button" aria-label="Reset map to show all matching destinations" disabled>Reset view</button>
  </div>`);
  const status=document.getElementById("destinationMapStatus");
  const resetButton=document.getElementById("resetMapView");
  if(!window.L){
    status.textContent="The map couldn't load right now. You can still browse all destinations below.";
    return;
  }

  const map=L.map("destinationMap",{scrollWheelZoom:false});
  const tileLayer=L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{
    attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  const markerGroup=L.markerClusterGroup?L.markerClusterGroup({
    iconCreateFunction(cluster){
      return L.divIcon({html:`<span>${cluster.getChildCount()}</span>`,className:"destination-cluster",iconSize:[40,40]});
    }
  }):L.featureGroup();
  const addMarkers=markerGroup.addLayers?layers=>markerGroup.addLayers(layers):layers=>layers.forEach(marker=>markerGroup.addLayer(marker));
  markerGroup.addTo(map);
  const markers=new Map();
  let visibleDestinations=[];
  let highlightTimer;
  $("#destinationMap").addClass("ready");
  $(status).prop("hidden",true);
  $(resetButton).prop("disabled",false);
  if(!L.markerClusterGroup)status.textContent="The map loaded without marker clustering. You can still browse all destinations below.";

  function markerIcon(active=false){
    return L.divIcon({html:"<span></span>",className:`destination-marker${active?" destination-marker-active":""}`,iconSize:[24,24],iconAnchor:[12,12],popupAnchor:[0,-12]});
  }
  function showDestinationCard(id){
    const card=document.querySelector(`#destinationGrid .destination-card[data-id="${id}"]`);
    if(!card)return;
    document.querySelectorAll(".destination-card.map-highlight").forEach(item=>item.classList.remove("map-highlight"));
    clearTimeout(highlightTimer);
    card.scrollIntoView({behavior:"smooth",block:"center"});
    card.classList.add("map-highlight");
    highlightTimer=setTimeout(()=>card.classList.remove("map-highlight"),2200);
  }
  function highlightMarker(id,active){
    const marker=markers.get(id);
    if(!marker)return;
    const applyHighlight=()=>marker.setIcon(markerIcon(active));
    if(active&&markerGroup.zoomToShowLayer)markerGroup.zoomToShowLayer(marker,applyHighlight);
    else applyHighlight();
    marker.setZIndexOffset(active?1000:0);
  }
  function fitVisibleMarkers(){
    const bounds=markerGroup.getBounds();
    if(!bounds.isValid()){
      map.setView([20,0],2);
      return;
    }
    if(markerGroup.getLayers().length===1)map.setView(bounds.getCenter(),4);
    else map.fitBounds(bounds,{padding:[28,28],maxZoom:8});
  }

  tileLayer.on("tileerror",()=>{
    status.textContent="Map tiles couldn't load right now. You can still browse all destinations below.";
    $(status).prop("hidden",false);
  });
  map.on("click",()=>map.scrollWheelZoom.enable());
  $("#destinationGrid")
    .off(".destinationMap")
    .on("mouseenter.destinationMap focusin.destinationMap",".destination-card",function(){
      highlightMarker($(this).data("id"),true);
    })
    .on("mouseleave.destinationMap focusout.destinationMap",".destination-card",function(){
      highlightMarker($(this).data("id"),false);
    });
  $(resetButton).on("click",fitVisibleMarkers);

  window.updateDestinationMap=function(matches){
    visibleDestinations=matches;
    markers.clear();
    markerGroup.clearLayers();
    for(const destination of visibleDestinations){
      if(!Number.isFinite(destination.lat)||!Number.isFinite(destination.lng))continue;
      const marker=L.marker([destination.lat,destination.lng],{
        title:destination.name,
        alt:`${destination.name}, ${destination.country}`,
        icon:markerIcon(),
        keyboard:true
      });
      const photo=destination.images?.[0]?photoUrl(destination.images[0]):destination.image;
      marker.bindPopup(`<article class="map-popup"><img src="${escapeHTML(photo)}" alt="Photo of ${escapeHTML(destination.name)}" onerror="this.onerror=null;this.src='images/travel-placeholder.svg'"><strong>${escapeHTML(destination.name)}</strong><p>${escapeHTML(destination.country)} · ${escapeHTML(destination.budget)}/day</p><a class="btn btn-primary" href="destination.html?id=${encodeURIComponent(destination.id)}">View Details</a></article>`,{closeButton:true});
      marker.on("click",()=>{map.scrollWheelZoom.enable();showDestinationCard(destination.id)});
      markers.set(destination.id,marker);
    }
    addMarkers([...markers.values()]);
    fitVisibleMarkers();
  };
  window.updateDestinationMap([]);
  if(!L.markerClusterGroup){
    $(status).prop("hidden",false);
  }
}

function showComparison(ids){
  const ds=ids.map(getDestination);
  const labels={budget:"Estimated budget",duration:"Trip duration",best:"Best season",activities:"Popular activities",style:"Travel style"};
  $("body").append(`<div class="modal-backdrop"><div class="modal"><button class="modal-close btn btn-outline" aria-label="Close comparison">×</button><h2>Destination Comparison</h2><div class="comparison-grid">${ds.map(d=>`<article><h3>${d.name}</h3><p><strong>${labels.budget}</strong><br>${d.budget}/day*</p><p><strong>${labels.duration}</strong><br>${d.duration}</p><p><strong>${labels.best}</strong><br>${d.best}</p><p><strong>Popular activities</strong><br>${d.activities.join(", ")}</p><p><strong>${labels.style}</strong><br>${d.style}</p></article>`).join("")}</div><p>*Planning estimates, not live prices.</p></div></div>`);
  $(".modal-close").on("click",()=>$(".modal-backdrop").fadeOut(200,()=>$(".modal-backdrop").remove()));
}

function renderDestinationDetail(){
  const id=new URLSearchParams(location.search).get("id")||"paris";
  const d=getDestination(id);
  if(!d){$("#destinationDetail").html('<section class="section"><div class="container empty-state"><h1>Destination not found</h1><a class="btn btn-primary" href="destinations.html">Browse destinations</a></div></section>');return}
  let viewed=WW.get("ww_recent",[]);viewed=[id,...viewed.filter(x=>x!==id)].slice(0,8);WW.set("ww_recent",viewed);
  const heroPhoto=d.images?.[0];
  $("#destinationDetail").html(`<section class="detail-hero"><img class="detail-hero-image image-loading" src="${heroPhoto?photoUrl(heroPhoto):d.image}" srcset="${heroPhoto?photoSrcSet(heroPhoto):''}" sizes="100vw" alt="${escapeHTML(`Scenery in ${d.name}`)}" fetchpriority="high" decoding="async" width="1200" height="800" onload="this.classList.remove('image-loading')" onerror="this.onerror=null;this.removeAttribute('srcset');this.classList.remove('image-loading');this.src='images/travel-placeholder.svg'"><div class="container detail-hero-content"><p class="eyebrow">${escapeHTML(d.country)} · ${escapeHTML(d.continent)}</p><h1>${escapeHTML(d.name)}</h1><button class="btn btn-outline detail-gallery-open gallery-open" data-gallery="${d.id}" type="button">View ${d.images?.length||1} photos</button></div></section>
  <section class="section"><div class="container detail-layout"><div><div class="detail-section"><h2>Welcome to ${d.name}</h2><p>${d.description}</p></div>
  <div class="detail-section info-grid"><article class="info-card"><strong>Suggested season*</strong><br>${d.best}</article><article class="info-card"><strong>Suggested duration*</strong><br>${d.duration}</article><article class="info-card"><strong>Daily budget estimate*</strong><br>${d.budget}</article></div>
  <div class="detail-section"><h2>Ideas to explore</h2><p>These are broad planning prompts, not verified or destination-specific listings. Check local tourism resources for current named attractions.</p><ul>${d.attractions.map(x=>`<li>${escapeHTML(x)}</li>`).join("")}</ul></div><div class="detail-section"><h2>Activities to consider</h2><p>${d.activities.map(escapeHTML).join(" · ")}</p></div><div class="detail-section"><h2>Getting around</h2><p>${escapeHTML(d.transport)}</p></div>
  <div class="detail-section"><h2>Traveler reviews</h2><p><strong>Rating:</strong> ${d.rating}. No aggregate rating is invented here.</p><a class="text-link" href="https://www.tripadvisor.com/Search?q=${encodeURIComponent(d.name)}" target="_blank" rel="noopener">Read legitimate reviews on Tripadvisor ↗</a></div></div>
  <aside class="detail-sidebar panel"><h3>Plan your stay</h3><p>Planning estimate: <strong>${d.budget}/day per traveler*</strong></p><a class="btn btn-primary" href="hotels.html?destination=${encodeURIComponent(d.name)}">Find hotels</a><a class="btn btn-outline" href="planner.html?destination=${encodeURIComponent(d.name)}" style="margin-top:8px">Add to itinerary</a><button class="btn btn-outline favorite-btn-wide" data-favorite="destinations" data-id="${d.id}" style="width:100%;margin-top:8px">Save to favorites</button><h4>Official resources</h4><a class="text-link" href="sources.html" target="_blank">Browse verified resources ↗</a></aside></div></section><p class="container">*${d.budget} is a general planning estimate, not a live quote.</p>`);
  const favoriteSaved=(WW.favorites().destinations||[]).includes(d.id);
  $(".favorite-btn-wide").toggleClass("saved",favoriteSaved).text(favoriteSaved?"Saved to favorites":"Save to favorites");
  $(document).on("click",".favorite-btn-wide",function(){const saved=WW.toggleFavorite("destinations",d.id);$(this).toggleClass("saved",saved).text(saved?"Saved to favorites":"Save to favorites")});
  document.title=`${d.name} - Dream Destinations`;
}

function renderGetaways(){
  $("#getawayFinder").on("submit",function(e){
    e.preventDefault();const v=$(this).serializeArray();const data=Object.fromEntries(v.map(x=>[x.name,x.value]));
    const budget=Number(data.budget),activity=data.activity,group=data.group;
    const ranked=WANDER.destinations.map(d=>{
      const low=parseInt(d.budget.match(/\d+/)?.[0]||"150");
      const styleScore=d.style===activity?35:0,budgetScore=Math.max(0,30-Math.abs(low-budget)/10);
      const durationScore=Number(data.days)>=parseInt(d.duration.match(/\d+/)?.[0]||"4")?20:0;
      const groupScore=group==="Solo"&&low<150?10:group==="Family"&&low<200?10:group==="Friends"&&["Adventure","Beach","City"].includes(d.style)?10:group==="Couple"&&["Romantic","Beach"].includes(d.style)?10:0;
      const score=styleScore+budgetScore+durationScore+groupScore;
      return {d,score};
    }).sort((a,b)=>b.score-a.score).slice(0,5);
    $("#getawayResults").hide().html(ranked.map(x=>`<div><p><strong>Rule-based match: ${x.score} points</strong></p>${destinationCard(x.d)}</div>`).join("")+`<p class="notice">Scoring adds 35 points for matching style, up to 30 for budget proximity, 20 for duration fit, and up to 10 for group-style heuristics. Departure location does not affect scores because route data is unavailable.</p>`).fadeIn(250);
  });
  $("#getawayResults").html(WANDER.destinations.slice(0,5).map(d=>destinationCard(d)).join(""));
}
