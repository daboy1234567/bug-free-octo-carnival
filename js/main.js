const WW = {
  get(key,fallback){
    try{
      const raw=sessionStorage.getItem(key)??localStorage.getItem(key);
      return raw===null?fallback:JSON.parse(raw);
    }catch(error){
      console.error(`Dream Destinations could not read local browser data for "${key}".`,error);
      return fallback;
    }
  },
  set(key,value,storage){
    try{const target=storage==="session"?window.sessionStorage:storage==="local"||!storage?window.localStorage:storage;target.setItem(key,JSON.stringify(value));return true}
    catch(error){console.error(`Dream Destinations could not save local browser data for "${key}".`,error);this.toast("Could not save data. Check browser storage settings or available space.");return false}
  },
  clearSession(){
    try{window.localStorage.removeItem("ww_demo_session");window.sessionStorage.removeItem("ww_demo_session");return true}
    catch(error){console.error("Dream Destinations could not clear the demo session.",error);this.toast("Could not clear the demo session in browser storage.");return false}
  },
  toast(message){if(!$(".toast-container").length)$("body").append('<div class="toast-container" role="status" aria-live="polite"></div>');const t=$('<div class="toast"></div>').text(message);$(".toast-container").append(t);setTimeout(()=>t.fadeOut(300,()=>t.remove()),2600)},
  session(){return this.get("ww_demo_session",null)},
  favorites(){return this.get("ww_favorites",{destinations:[],hotels:[],trips:[]})},
  toggleFavorite(type,id){const f=this.favorites();f[type]||(f[type]=[]);const i=f[type].indexOf(id);i>=0?f[type].splice(i,1):f[type].push(id);if(!this.set("ww_favorites",f))return i>=0;const saved=i<0;$(document).trigger("ww:favorites-changed",[type,id,saved]);this.toast(saved?"Saved to favorites":"Removed from favorites");return saved}
};

function escapeHTML(value){
  return String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function showModal(content){
  $("body").append(`<div class="modal-backdrop"><div class="modal"><button type="button" class="modal-close btn btn-outline" aria-label="Close">×</button>${content}</div></div>`);
  $(".modal-close").on("click",()=>$(".modal-backdrop").fadeOut(180,()=>$(".modal-backdrop").remove()));
}
function getDestination(id){return WANDER.destinations.find(d=>d.id===id)}
function reviewCard(r){
  const actions=`<div class="review-actions">${r.user?`<button class="btn btn-outline edit-review" data-id="${escapeHTML(r.id)}">Edit</button><button class="btn btn-outline delete-review" data-id="${escapeHTML(r.id)}">Delete</button>`:""}<button class="btn btn-outline helpful-review" data-id="${escapeHTML(r.id)}">Helpful <span>${WW.get(`ww_helpful_${r.id}`,0)}</span></button></div>`;
  return `<article class="review-card"><div class="review-header"><strong>${escapeHTML(r.name)}</strong><span class="stars" aria-label="${Number(r.rating)} out of 5 stars">${"★".repeat(r.rating)}${"☆".repeat(5-r.rating)}</span></div><h3>${escapeHTML(r.destination)}</h3><p>${escapeHTML(r.text)}</p><p class="review-meta">${escapeHTML(r.type)} · ${escapeHTML(r.date)} · ${r.sample?"Sample review":"Local review"}</p><details><summary>Tips and experiences</summary><p><strong>Tip:</strong> ${escapeHTML(r.tips||"No tip added.")}</p><p><strong>Positive:</strong> ${escapeHTML(r.positive||"Not provided.")}</p><p><strong>Negative:</strong> ${escapeHTML(r.negative||"Not provided.")}</p></details>${actions}</article>`;
}
function destinationCard(d,options={}){
  const f=WW.favorites().destinations||[]; const saved=f.includes(d.id);
  const photos=(d.images||[]).filter(photo=>photo?.src);
  const galleryLabel=photos.length?`View ${photos.length} photos of ${d.name}`:`View photo of ${d.name}`;
  const galleryBadge=photos.length>=3?`<span>View photos · ${photos.length}</span>`:"";
  return `<article class="destination-card" data-id="${d.id}">
    <div class="card-image-wrap"><button class="gallery-open card-gallery-open" data-gallery="${d.id}" aria-label="${galleryLabel}"><img class="image-loading" src="${photos[0]?photoUrl(photos[0]):d.image}" srcset="${photos[0]?photoSrcSet(photos[0]):''}" sizes="(max-width: 480px) 100vw, (max-width: 768px) 50vw, 25vw" alt="${escapeHTML(`Scenery in ${d.name}`)}" loading="lazy" decoding="async" width="1200" height="800" onload="this.classList.remove('image-loading')" onerror="this.onerror=null;this.removeAttribute('srcset');this.classList.remove('image-loading');this.src='images/travel-placeholder.svg'">${galleryBadge}</button>
      <button class="favorite-btn ${saved?"saved":""}" data-favorite="destinations" data-id="${d.id}" aria-label="${saved?"Remove":"Save"} ${d.name} ${saved?"from":"to"} favorites">${saved?"♥":"♡"}</button>
    </div><div class="card-body"><span class="card-location">${d.country} · ${d.continent}</span><h3>${d.name}</h3>
      <p class="card-description">${d.description}</p><div class="card-meta"><span>${d.duration}</span><span>${d.budget}/day*</span></div>
      <div class="card-actions"><a class="btn btn-primary" href="destination.html?id=${d.id}">View Details</a>${options.compare?`<button class="btn btn-outline compare-choice" data-id="${d.id}">Compare</button>`:""}</div>
    </div></article>`;
}
function photoUrl(photo){
  return photo?.src||"";
}
function photoSrcSet(photo){
  if(!photo?.src)return "";
  const width=Number(photo.src.match(/\/(\d+)px-/)?.[1])||Number(photo.maxWidth)||1280;
  return `${photo.src} ${width}w`;
}
let galleryState=null;
function openGallery(destinationId,index=0){
  const destination=getDestination(destinationId),photos=destination?.images||[];
  if(!photos.length){WW.toast("No gallery photos are available for this destination yet.");return}
  galleryState={destination,index:Math.max(0,Math.min(index,photos.length-1)),returnFocus:document.activeElement};
  if(!$("#photoGallery").length)$("body").append('<div id="photoGallery" class="gallery-backdrop" role="dialog" aria-modal="true" aria-label="Destination photo gallery"><div class="gallery-viewer" tabindex="-1"><div class="gallery-toolbar"><span class="gallery-counter" aria-live="polite"></span><div><button class="gallery-fullscreen" type="button" aria-label="Enter fullscreen">⛶</button><button class="gallery-close" type="button" aria-label="Close gallery">×</button></div></div><div class="gallery-stage"><button class="gallery-prev" type="button" aria-label="Previous photo">‹</button><img id="galleryImage" class="image-loading" alt="" loading="lazy" width="1200" height="800" onload="this.classList.remove(\'image-loading\')" onerror="this.onerror=null;this.removeAttribute(\'srcset\');this.classList.remove(\'image-loading\');this.src=\'images/travel-placeholder.svg\'"><button class="gallery-next" type="button" aria-label="Next photo">›</button></div><div class="gallery-caption"></div><div class="gallery-thumbnails" role="group" aria-label="Photo thumbnails"></div></div></div>');
  const $gallery=$("#photoGallery").attr("aria-label",`${destination.name} photo gallery`).off("click.galleryBackdrop").on("click.galleryBackdrop",function(e){if(e.target===this)closeGallery()});
  const render=()=>{
    const p=galleryState.destination.images[galleryState.index];
    $(".gallery-counter").text(`Photo ${galleryState.index+1} of ${galleryState.destination.images.length}`);
    $("#galleryImage").stop(true,true).fadeOut(100,()=>{
      $("#galleryImage").attr({src:photoUrl(p),srcset:photoSrcSet(p),sizes:"100vw",alt:`Scenery in ${galleryState.destination.name}`}).addClass("image-loading").fadeIn(180);
    });
    const license=p.license?` · <a href="${escapeHTML(p.licenseUrl||p.source)}" target="_blank" rel="noopener">${escapeHTML(p.license)}</a>`:"";
    $(".gallery-caption").html(`<strong>${escapeHTML(p.title||galleryState.destination.name)}</strong><span>Credit: ${escapeHTML(p.credit||"See Commons file page")} · <a href="${escapeHTML(p.source)}" target="_blank" rel="noopener">Source (resized, WebP)</a>${license}</span>`);
    $(".gallery-thumbnails").html(galleryState.destination.images.map((image,i)=>`<button type="button" class="gallery-thumbnail ${i===galleryState.index?"active":""}" data-index="${i}" aria-label="Show photo ${i+1}: ${escapeHTML(image.title)}" aria-pressed="${i===galleryState.index}"><img class="image-loading" src="${photoUrl(image)}" alt="" loading="lazy" decoding="async" width="180" height="120" onload="this.classList.remove('image-loading')" onerror="this.onerror=null;this.classList.remove('image-loading');this.src='images/travel-placeholder.svg'"></button>`).join(""));
  };
  galleryState.render=render;render();$gallery.addClass("open");$("body").addClass("gallery-open");$(".gallery-close").trigger("focus");
}
function closeGallery(){
  const focus=galleryState?.returnFocus;
  if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>WW.toast("Could not exit fullscreen."));
  $("#photoGallery").removeClass("open");$("body").removeClass("gallery-open");
  galleryState=null;if(focus?.focus)focus.focus();
}
function renderSources(){
  function render(){
    const q=$("#sourceSearch").val().trim().toLowerCase(),category=$("#sourceCategory").val();
    let list=WANDER.sources.filter(s=>(s.name+" "+s.title+" "+s.description+" "+s.destination).toLowerCase().includes(q)&&(!category||s.category===category));
    list.sort((a,b)=>a.name.localeCompare(b.name));
    $("#sourceGrid").html(list.map(s=>`<article class="source-card"><span class="card-location">${s.category}</span><h3>${s.name}</h3><p><strong>${s.title}</strong></p><p>${s.description}</p><p>Information: ${s.info}<br>Associated destination: ${s.destination}<br>URL check attempted: ${s.accessed}</p><a href="${s.url}" target="_blank" rel="noopener">Open source ↗</a></article>`).join(""));
  }
  $("#sourceSearch,#sourceCategory").on("input change",render);render();
}

function renderNav(){
  const session=WW.session(); const active=(location.pathname.split("/").pop()||"index.html");
  const links=[["index.html","Home"],["destinations.html","Destinations"],["getaways.html","Getaways"],["hotels.html","Hotels"],["reviews.html","Reviews"]];
  if(session)links.push(["favorites.html","Favorites"],["profile.html","My Profile"]);else links.push(["signin.html","Sign In"],["signup.html","Sign Up"]);
  $("#siteHeader").html(`<nav class="navbar" aria-label="Main navigation"><div class="container nav-inner"><a class="brand" href="index.html" aria-label="Dream Destinations home"><span class="brand-mark">DD</span><span>Dream Destinations</span></a><div class="nav-links">${links.map(x=>`<a href="${x[0]}" class="${active===x[0]?"active":""}">${x[1]}</a>`).join("")}${session?'<button id="navSignOut">Sign Out</button>':''}</div><div class="nav-actions"><button class="icon-btn" id="themeToggle" aria-label="Toggle dark mode">◐</button><button class="hamburger icon-btn" id="menuToggle" aria-label="Open menu" aria-expanded="false">☰</button></div></div></nav>`);
  $("#siteFooter").html(`<div class="footer"><div class="container"><div class="footer-grid"><div><a class="brand" href="index.html"><span class="brand-mark">DD</span><span>Dream Destinations</span></a><p>Thoughtful travel discovery for your next unforgettable adventure.</p></div><div><h3>Explore</h3><a href="destinations.html">Destinations</a><a href="getaways.html">Quick Getaways</a><a href="hotels.html">Hotels</a><a href="planner.html">Travel Planner</a></div><div><h3>Account</h3><a href="${session?"favorites.html":"signin.html"}">${session?"Favorites":"Sign In"}</a><a href="${session?"profile.html":"signup.html"}">${session?"My Profile":"Sign Up"}</a></div><div><h3>Information</h3><a href="about.html">About Us</a><a href="contact.html">Contact</a><a href="sources.html">Sources</a><a href="about.html#privacy">Privacy</a></div><div><h3>Travel inspiration</h3><form class="newsletter" id="newsletterForm"><input type="email" required aria-label="Email for newsletter" placeholder="Email address"><button>Join</button></form><div><a href="https://www.facebook.com/" target="_blank" rel="noopener">Facebook</a><a href="https://www.instagram.com/" target="_blank" rel="noopener">Instagram</a></div></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Dream Destinations. Educational demo.</span><a href="#backTop" id="backTop">Back to top ↑</a></div></div></div>`);
  if(WW.get("ww_theme","light")==="dark")$("body").addClass("dark");
  $("#navSignOut").on("click",()=>{WW.clearSession();WW.toast("Signed out");location.href="index.html"});
  $("#menuToggle").on("click",function(){const open=$(".nav-links").toggleClass("open").hasClass("open");$(this).attr("aria-expanded",open)});
  $("#themeToggle").on("click",()=>{$("body").toggleClass("dark");WW.set("ww_theme",$("body").hasClass("dark")?"dark":"light")});
  $(document).on("click",".favorite-btn",function(e){e.preventDefault();const b=$(this),type=b.data("favorite"),id=b.data("id"),saved=WW.toggleFavorite(type,id);b.toggleClass("saved",saved).text(saved?"♥":"♡").attr("aria-label",(saved?"Remove":"Save")+" from favorites")});
  $("#newsletterForm").on("submit",function(e){e.preventDefault();WW.toast("Thanks! This demo did not send or store your email.");this.reset()});
  $("#backTop").on("click",e=>{e.preventDefault();window.scrollTo({top:0,behavior:"smooth"})});
  $(window).on("scroll",()=>{$("#backTop").toggle($(window).scrollTop()>500)});
}

$(function(){
  renderNav();
  const page=location.pathname.split("/").pop()||"index.html";
  if(page==="index.html"||page==="")renderHomepage();
  if(page==="sources.html")renderSources();
  $("#contactForm").on("submit",function(e){e.preventDefault();WW.toast("Demo submitted; no message was sent.");this.reset()});
  $(document).on("click",".gallery-open",function(){openGallery($(this).data("gallery"))});
  $(document).on("click",".gallery-close",closeGallery);
  $(document).on("click",".gallery-next",()=>{if(galleryState){galleryState.index=(galleryState.index+1)%galleryState.destination.images.length;galleryState.render()}});
  $(document).on("click",".gallery-prev",()=>{if(galleryState){galleryState.index=(galleryState.index-1+galleryState.destination.images.length)%galleryState.destination.images.length;galleryState.render()}});
  $(document).on("click",".gallery-thumbnail",function(){if(galleryState){galleryState.index=Number($(this).data("index"));galleryState.render()}});
  $(document).on("click",".gallery-fullscreen",function(){
    const el=document.querySelector(".gallery-viewer");
    if(document.fullscreenElement){
      if(document.exitFullscreen)document.exitFullscreen().catch(()=>WW.toast("Could not exit fullscreen."));
      return;
    }
    if(!el.requestFullscreen){WW.toast("Fullscreen is unavailable; the gallery remains expanded.");return}
    el.requestFullscreen().catch(()=>WW.toast("Fullscreen is unavailable in this browser."));
  });
  $(document).on("fullscreenchange.photoGallery",()=>$(".gallery-fullscreen").attr("aria-label",document.fullscreenElement?"Exit fullscreen":"Enter fullscreen"));
  $(document).on("keydown.photoGallery",function(e){
    if(!galleryState)return;
    if(e.key==="Escape")closeGallery();
    else if(e.key==="ArrowRight")$(".gallery-next").trigger("click");
    else if(e.key==="ArrowLeft")$(".gallery-prev").trigger("click");
    else if(e.key==="Tab"){
      const buttons=[...document.querySelectorAll("#photoGallery button")],first=buttons[0],last=buttons[buttons.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    }
  });
});
