$(function(){
  const select=$("#hotelDestination");
  select.append(WANDER.destinations.map(d=>`<option value="${d.name}">${d.name}</option>`).join(""));
  const params=new URLSearchParams(location.search),dest=params.get("destination");
  if(dest)select.val(dest);
  function render(){
    const dest=select.val(),category=$("#hotelCategory").val(),q=$("#hotelSearch").val().trim().toLowerCase();
    const matches=WANDER.destinations.filter(d=>(!dest||d.name===dest)&&d.name.toLowerCase().includes(q));
    const categories=category?[category]:["Budget","Mid-range","Luxury","Resort","Boutique","Family-friendly"];
    const cards=[];
    matches.forEach(d=>categories.forEach(c=>{
      cards.push({d,c,image:d.image,query:`${d.name}, ${d.country}`});
    }));
    $("#hotelGrid").html(cards.length?cards.map(x=>{
      const q=encodeURIComponent(x.query),maps=encodeURIComponent(x.query);
      const id=`${x.d.id}|${x.c}`,saved=(WW.favorites().hotels||[]).includes(id);
      const photo=x.d.images?.[0];
      return `<article class="hotel-card"><div class="card-image-wrap">${photo?`<button class="gallery-open card-gallery-open" data-gallery="${x.d.id}" aria-label="View destination photos of ${x.d.name}"><img src="${photoUrl(photo,640)}" srcset="${photoSrcSet(photo,[640,1280])}" sizes="(max-width: 480px) 100vw, (max-width: 768px) 50vw, 25vw" alt="${escapeHTML(photo.alt||`${x.d.name} destination photo`)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='images/travel-placeholder.svg'"><span>Destination photos</span></button>`:`<img src="${x.image}" alt="Destination scenery in ${x.query}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='images/travel-placeholder.svg'">`}<button class="favorite-btn ${saved?"saved":""}" data-favorite="hotels" data-id="${id}" aria-label="${saved?"Remove":"Save"} ${x.c} stay search in ${x.d.name}">${saved?"♥":"♡"}</button></div><div class="card-body"><span class="card-location">${x.d.name}, ${x.d.country}</span><h3>${x.c} stays in ${x.d.name}</h3><p>Use a live booking service to confirm current availability, amenities, rating, and price. Photo depicts the destination, not a specific property.</p><p><strong>Price:</strong> Check current prices</p><p><strong>Rating:</strong> Not provided — verify on booking page</p><div class="card-actions"><a class="btn btn-primary" href="https://www.booking.com/searchresults.html?ss=${q}" target="_blank" rel="noopener">Booking.com</a><a class="btn btn-outline" href="https://www.google.com/maps/search/?api=1&query=${maps}" target="_blank" rel="noopener">Map</a></div></div></article>`;
    }).join(""):'<div class="empty-state"><h3>No matching accommodation searches</h3><p>Try another destination or category.</p></div>');
  }
  $("#hotelDestination,#hotelCategory").on("change",render);$("#hotelSearch").on("input",render);render();
});
