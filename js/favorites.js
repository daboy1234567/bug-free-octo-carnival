$(function(){
  let active="destinations";render();
  $(".tab").on("click",function(){$(".tab").removeClass("active");$(this).addClass("active");active=$(this).data("tab");render()});
  $(document).on("ww:favorites-changed",function(){render()});
  function render(){
    const f=WW.favorites()[active]||[];
    if(active==="destinations"){
      const ds=f.map(getDestination).filter(Boolean);$("#favoritesGrid").html(ds.length?ds.map(d=>destinationCard(d)).join(""):'<div class="empty-state"><h3>No saved destinations yet</h3><p>Tap a heart on a destination to build your wishlist.</p><a class="btn btn-primary" href="destinations.html">Explore destinations</a></div>');
    }else if(active==="hotels"){
      $("#favoritesGrid").html(f.length?f.map(id=>{
        let destId,category;
        if(id.includes("|"))[destId,category]=id.split("|",2);
        else{
          const legacy=WANDER.destinations.find(d=>id.startsWith(`${d.id}-`));
          if(legacy){destId=legacy.id;category=id.slice(legacy.id.length+1)}
        }
        const d=getDestination(destId),photo=d.images?.[0];return d?`<article class="hotel-card"><div class="card-image-wrap">${photo?`<button class="gallery-open card-gallery-open" data-gallery="${d.id}" aria-label="View destination photos of ${d.name}"><img src="${photoUrl(photo,640)}" alt="${escapeHTML(photo.alt||`${d.name} destination photo`)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='images/travel-placeholder.svg'"><span>Destination photos</span></button>`:`<img src="${d.image}" alt="Destination scenery in ${d.name}" loading="lazy" onerror="this.onerror=null;this.src='images/travel-placeholder.svg'">`}</div><div class="card-body"><h3>${category} stay search in ${d.name}</h3><p>Photo depicts the destination, not a specific property.</p><a class="btn btn-primary" href="hotels.html?destination=${encodeURIComponent(d.name)}">View hotel searches</a><button class="btn btn-outline remove-saved-hotel" data-id="${escapeHTML(id)}">Remove</button></div></article>`:"";
      }).join(""):'<div class="empty-state"><h3>No saved hotels yet</h3><p>Save hotel searches from the Hotels page.</p></div>');
    }else{
      const trips=WW.get("ww_trips",[]);$("#favoritesGrid").html(trips.length?trips.map(t=>`<article class="hotel-card"><div class="card-body"><h3>${t.days}-Day ${escapeHTML(t.name)} Vacation</h3><p>${t.travelers} traveler(s) · ${t.budget?"$"+t.budget+" budget":""}</p><a class="btn btn-primary" href="planner.html?editTrip=${encodeURIComponent(t.id)}">Edit trip</a><button class="btn btn-outline delete-trip" data-id="${escapeHTML(t.id)}">Delete</button></div></article>`).join(""):'<div class="empty-state"><h3>No saved trips yet</h3><p>Create an itinerary in the Travel Planner.</p><a class="btn btn-primary" href="planner.html">Open planner</a></div>');
    }
  }
  $(document).on("click",".delete-trip",function(){const trips=WW.get("ww_trips",[]).filter(t=>t.id!==$(this).data("id"));WW.set("ww_trips",trips);render();WW.toast("Trip deleted")});
  $(document).on("click",".remove-saved-hotel",function(){WW.toggleFavorite("hotels",$(this).data("id"))});
});
