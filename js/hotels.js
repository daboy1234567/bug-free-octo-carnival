$(function(){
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

  function hotelImageUrl(photo,width){
    return photo.src.replace(/\/\d+px-/g,`/${width}px-`);
  }

  function hotelImageSrcSet(photo){
    return [960,1280].map(width=>`${hotelImageUrl(photo,width)} ${width}w`).join(", ");
  }

  function hotelCard(destination,index){
    const saved=(WW.favorites().hotels||[]).includes(`${destination.id}|stay`);
    const photo=destination.images[0];
    const imageUrl=hotelImageUrl(photo,960);
    const fallbackImages=destination.images.slice(1);
    const firstHighlight=destination.style==="Beach"?"Beach destinations":`${destination.style} destinations`;
    return `<article class="hotel-discovery-card">
      <div class="hotel-photo">
        <img src="${escapeHTML(imageUrl)}" srcset="${escapeHTML(hotelImageSrcSet(photo))}" alt="${escapeHTML(photo.alt||`Scenery in ${destination.name}`)}" title="${escapeHTML(photo.title||destination.name)}" data-photo-fallbacks="${escapeHTML(JSON.stringify(fallbackImages))}" loading="${index<3?"eager":"lazy"}" decoding="async" sizes="(max-width: 650px) calc(100vw - 20px), (max-width: 900px) calc(50vw - 26px), (max-width: 1200px) calc(33vw - 24px), 380px" width="960" height="640">
        <span class="hotel-destination-badge">${escapeHTML(destination.name)}, ${escapeHTML(destination.country)}</span>
        <button type="button" class="favorite-btn hotel-card-favorite ${saved?"saved":""}" data-favorite="hotels" data-id="${escapeHTML(destination.id)}|stay" aria-label="${saved?"Remove":"Save"} hotel search in ${escapeHTML(destination.name)} ${saved?"from":"to"} favorites">${saved?"♥":"♡"}</button>
      </div>
      <p class="hotel-photo-credit">Photo: <a href="${escapeHTML(photo.source)}" target="_blank" rel="noopener noreferrer">${escapeHTML(photo.credit||"Wikimedia Commons")} · ${escapeHTML(photo.license||"source")}</a></p>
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

  $("#hotelGrid").on("error",".hotel-photo img",function(){
    const fallbackImages=JSON.parse(this.dataset.photoFallbacks||"[]");
    const nextPhoto=fallbackImages.shift();
    if(nextPhoto){
      this.dataset.photoFallbacks=JSON.stringify(fallbackImages);
      this.src=hotelImageUrl(nextPhoto,960);
      this.srcset=hotelImageSrcSet(nextPhoto);
      this.alt=nextPhoto.alt||this.alt;
      this.title=nextPhoto.title||this.title;
      const credit=this.closest(".hotel-discovery-card").querySelector(".hotel-photo-credit a");
      credit.href=nextPhoto.source;
      credit.textContent=`${nextPhoto.credit||"Wikimedia Commons"} · ${nextPhoto.license||"source"}`;
    }else{
      this.classList.add("hotel-photo-unavailable");
    }
  });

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
