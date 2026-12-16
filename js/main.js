const WW = {
  get(key,fallback){
    try{
      const raw=sessionStorage.getItem(key)??localStorage.getItem(key);
      return raw===null?fallback:JSON.parse(raw);
    }catch(error){
      console.error(`WanderWorld could not read local browser data for "${key}".`,error);
      return fallback;
    }
  },
  set(key,value,storage){
    try{const target=storage==="session"?window.sessionStorage:storage==="local"||!storage?window.localStorage:storage;target.setItem(key,JSON.stringify(value));return true}
    catch(error){console.error(`WanderWorld could not save local browser data for "${key}".`,error);this.toast("Could not save data. Check browser storage settings or available space.");return false}
  },
  clearSession(){
    try{window.localStorage.removeItem("ww_demo_session");window.sessionStorage.removeItem("ww_demo_session");return true}
    catch(error){console.error("WanderWorld could not clear the demo session.",error);this.toast("Could not clear the demo session in browser storage.");return false}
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
  return `<article class="destination-card" data-id="${d.id}">
    <div class="card-image-wrap"><img src="${d.image}" alt="${d.name}, ${d.country}" loading="lazy" onerror="this.onerror=null;this.src='images/travel-placeholder.svg'">
      <button class="favorite-btn ${saved?"saved":""}" data-favorite="destinations" data-id="${d.id}" aria-label="${saved?"Remove":"Save"} ${d.name} ${saved?"from":"to"} favorites">${saved?"♥":"♡"}</button>
    </div><div class="card-body"><span class="card-location">${d.country} · ${d.continent}</span><h3>${d.name}</h3>
      <p class="card-description">${d.description}</p><div class="card-meta"><span>${d.duration}</span><span>${d.budget}/day*</span></div>
      <div class="card-actions"><a class="btn btn-primary" href="destination.html?id=${d.id}">View Details</a>${options.compare?`<button class="btn btn-outline compare-choice" data-id="${d.id}">Compare</button>`:""}</div>
    </div></article>`;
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
  $("#siteHeader").html(`<nav class="navbar" aria-label="Main navigation"><div class="container nav-inner"><a class="brand" href="index.html" aria-label="WanderWorld home"><span class="brand-mark">W</span><span>WanderWorld</span></a><div class="nav-links">${links.map(x=>`<a href="${x[0]}" class="${active===x[0]?"active":""}">${x[1]}</a>`).join("")}${session?'<button id="navSignOut">Sign Out</button>':''}</div><div class="nav-actions"><button class="icon-btn" id="themeToggle" aria-label="Toggle dark mode">◐</button><button class="hamburger icon-btn" id="menuToggle" aria-label="Open menu" aria-expanded="false">☰</button></div></div></nav>`);
  $("#siteFooter").html(`<div class="footer"><div class="container"><div class="footer-grid"><div><a class="brand" href="index.html"><span class="brand-mark">W</span><span>WanderWorld</span></a><p>Thoughtful travel discovery for your next unforgettable adventure.</p></div><div><h3>Explore</h3><a href="destinations.html">Destinations</a><a href="getaways.html">Quick Getaways</a><a href="hotels.html">Hotels</a><a href="planner.html">Travel Planner</a></div><div><h3>Account</h3><a href="${session?"favorites.html":"signin.html"}">${session?"Favorites":"Sign In"}</a><a href="${session?"profile.html":"signup.html"}">${session?"My Profile":"Sign Up"}</a></div><div><h3>Information</h3><a href="about.html">About Us</a><a href="contact.html">Contact</a><a href="sources.html">Sources</a><a href="about.html#privacy">Privacy</a></div><div><h3>Travel inspiration</h3><form class="newsletter" id="newsletterForm"><input type="email" required aria-label="Email for newsletter" placeholder="Email address"><button>Join</button></form><div><a href="https://www.facebook.com/" target="_blank" rel="noopener">Facebook</a><a href="https://www.instagram.com/" target="_blank" rel="noopener">Instagram</a></div></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} WanderWorld. Educational demo.</span><a href="#backTop" id="backTop">Back to top ↑</a></div></div></div>`);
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
});
