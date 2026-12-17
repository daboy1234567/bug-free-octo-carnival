$(function(){
  const hotelPhotos=[
    "photo-1566073771259-6a8506099945",
    "photo-1571896349842-33c89424de2d",
    "photo-1542314831-068cd1dbfeeb",
    "photo-1564501049412-61c2a3083791",
    "photo-1578683010236-d716f9a3f461",
    "photo-1611892440504-42a792e24d32",
    "photo-1582719508461-905c673771fd",
    "photo-1566665797739-1674de7a421a"
  ];
  const collections={
    luxury:"Luxury",
    budget:"Value",
    family:"Family-friendly"
  };
  const pageSize=12;
  const params=new URLSearchParams(location.search);
  const requestedDestination=params.get("destination");
  let visibleCount=pageSize;
  let selectedCollection="";

  function normalizeSearch(value){
    return String(value).normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  }

  const destinationSelect=$("#hotelDestination");
  const styleSelect=$("#hotelStyle");
  const styleNames=[...new Set(WANDER.destinations.map(d=>d.style))].sort();
  destinationSelect.append(WANDER.destinations.map(d=>
    `<option value="${escapeHTML(d.id)}">${escapeHTML(d.name)}, ${escapeHTML(d.country)}</option>`
  ).join(""));
  styleSelect.append(styleNames.map(style=>
    `<option value="${escapeHTML(style.toLowerCase())}">${escapeHTML(style)}</option>`
  ).join(""));
  if(requestedDestination){
    const destination=WANDER.destinations.find(d=>
      d.name.toLowerCase()===requestedDestination.toLowerCase() ||
      d.id===requestedDestination.toLowerCase()
    );
    if(destination)destinationSelect.val(destination.id);
  }

  function bookingUrl(destination){
    const searchTerm=selectedCollection==="family"
      ?`Family-friendly hotels in ${destination.name}`
      :destination.name;
    const url=new URL("https://www.booking.com/searchresults.html");
    url.searchParams.set("ss",searchTerm);
    const filters=[];
    const maxPrice=Number($("#hotelPriceRange").val());
    if(maxPrice<500)filters.push(`price=USD-0-${maxPrice}`);
    const rating=$("#hotelRating").val();
    if(rating)filters.push(`review_score=${rating}`);
    if(selectedCollection==="luxury")filters.push("class=5");
    if(filters.length)url.searchParams.set("nflt",filters.join(";"));
    const sort=$("#hotelSort").val();
    if(sort==="price"||sort==="price_desc")url.searchParams.set("order",sort);
    else url.searchParams.set("order","popularity");
    return url.href;
  }

  function expediaUrl(destination){
    const searchTerm=selectedCollection==="family"
      ?`Family-friendly hotels in ${destination.name}`
      :destination.name;
    const url=new URL("https://www.expedia.com/Hotel-Search");
    url.searchParams.set("destination",searchTerm);
    return url.href;
  }

  function hotelCard(destination,index){
    const saved=(WW.favorites().hotels||[]).includes(`${destination.id}|stay`);
    const imageId=hotelPhotos[index%hotelPhotos.length];
    const imageUrl=`https://images.unsplash.com/${imageId}?auto=format&fit=crop&w=960&q=82`;
    const firstHighlight=destination.style==="Beach"?"Beach destinations":`${destination.style} destinations`;
    return `<article class="hotel-discovery-card">
      <div class="hotel-photo">
        <img src="${imageUrl}" alt="Hotel and resort accommodation inspiration" loading="${index<3?"eager":"lazy"}" decoding="async" width="960" height="640" onerror="this.onerror=null;this.style.display='none'">
        <span class="hotel-destination-badge">${escapeHTML(destination.name)}, ${escapeHTML(destination.country)}</span>
        <button type="button" class="favorite-btn hotel-card-favorite ${saved?"saved":""}" data-favorite="hotels" data-id="${escapeHTML(destination.id)}|stay" aria-label="${saved?"Remove":"Save"} hotel search in ${escapeHTML(destination.name)} ${saved?"from":"to"} favorites">${saved?"♥":"♡"}</button>
      </div>
      <div class="card-body">
        <span class="card-location">${escapeHTML(destination.continent)} · ${escapeHTML(destination.style)}</span>
        <h3>Hotels in ${escapeHTML(destination.name)}</h3>
        <p class="hotel-description">${escapeHTML(destination.description)} Explore available properties, room details, and amenities on the booking site.</p>
        <div class="hotel-card-highlights" aria-label="Details available from booking partners">
          <span>${escapeHTML(firstHighlight)}</span><span>Live availability</span><span>Guest reviews</span>
        </div>
        <div class="card-actions">
          <a class="btn btn-primary" href="${escapeHTML(bookingUrl(destination))}" target="_blank" rel="noopener noreferrer">View Hotels <span aria-hidden="true">↗</span></a>
          <a class="btn btn-outline" href="${escapeHTML(expediaUrl(destination))}" target="_blank" rel="noopener noreferrer">Book Now <span aria-hidden="true">↗</span></a>
        </div>
        <a class="hotel-map-link" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${destination.name} ${destination.country} hotels`)}" target="_blank" rel="noopener noreferrer">See hotels on Google Maps ↗</a>
      </div>
    </article>`;
  }

  function render(){
    const query=normalizeSearch($("#hotelSearch").val());
    const destinationId=destinationSelect.val();
    const style=styleSelect.val();
    const selected=WANDER.destinations.find(d=>d.id===destinationId);
    let matches=WANDER.destinations.filter(d=>
      (!selected||d.id===selected.id) &&
      (!style||d.style.toLowerCase()===style) &&
      (!query||normalizeSearch(`${d.name} ${d.country} ${d.continent} ${d.style}`).includes(query))
    );
    if($("#hotelSort").val()==="popularity"){
      matches.sort((a,b)=>Number(b.trending)-Number(a.trending)||a.name.localeCompare(b.name));
    }else{
      matches.sort((a,b)=>a.name.localeCompare(b.name));
    }
    const results=matches.slice(0,visibleCount);
    $("#hotelGrid").attr("aria-busy","false").html(results.length
      ?results.map(hotelCard).join("")
      :'<div class="empty-state"><h3>No matching destinations</h3><p>Try a different city, country, or trip style.</p></div>');
    const countLabel=matches.length===1?"destination":"destinations";
    const collectionLabel=collections[selectedCollection]?`${collections[selectedCollection].toLowerCase()} hotel searches · `:"";
    $("#hotelResultsSummary").text(`${collectionLabel}${matches.length} ${countLabel} to explore`);
    $("#hotelLoadMore").prop("hidden",visibleCount>=matches.length);
  }

  $("#hotelSearch,#hotelDestination,#hotelStyle").on("input change",function(){
    visibleCount=pageSize;
    render();
  });
  $("#hotelSearchSubmit").on("click",function(){
    const destinationId=destinationSelect.val();
    const destination=WANDER.destinations.find(d=>d.id===destinationId);
    const searchText=$("#hotelSearch").val().trim();
    if(searchText&&!destination){
      const normalizedQuery=normalizeSearch(searchText);
      const match=WANDER.destinations.find(d=>normalizeSearch(`${d.name} ${d.country}`).includes(normalizedQuery));
      if(match)destinationSelect.val(match.id);
    }
    $("#hotel-results-title")[0].scrollIntoView({behavior:"smooth",block:"start"});
    render();
  });
  $("#hotelPriceRange").on("input change",function(){
    const value=Number(this.value);
    $("#hotelPriceValue").text(value>=500?"Any price":`Up to $${value}`);
  });
  $("#hotelPriceRange,#hotelRating,#hotelSort").on("input change",render);
  $("#hotelLoadMore").on("click",function(){
    visibleCount+=pageSize;
    render();
  });
  $(".hotel-feature-card").on("click",function(){
    const collection=$(this).data("collection");
    selectedCollection=selectedCollection===collection?"":collection;
    $(".hotel-feature-card").removeClass("active").attr("aria-pressed","false");
    if(selectedCollection){
      $(this).addClass("active").attr("aria-pressed","true");
      if(selectedCollection==="budget")$("#hotelPriceRange").val(150).trigger("input");
    }
    visibleCount=pageSize;
    render();
  });
  $(document).on("ww:favorites-changed",function(event,type){
    if(type==="hotels")render();
  });
  render();
});
