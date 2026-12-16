function renderHomepage(){
  const cats=["Beach","City","Nature","Romantic","Family","Adventure"];
  $("#heroCategories").html(cats.map(c=>`<button type="button" data-category="${c}">${c}</button>`).join(""));
  $("#trendingGrid").html(WANDER.destinations.filter(d=>d.trending).slice(0,8).map(d=>destinationCard(d)).join(""));
  $("#getawayGrid").html(["Honolulu","Barcelona","Cartagena","Queenstown"].map(n=>getDestination(WANDER.destinations.find(d=>d.name===n).id)).map(d=>destinationCard(d)).join(""));
  $("#hiddenGrid").html(WANDER.destinations.filter(d=>d.hidden).slice(0,8).map(d=>destinationCard(d)).join(""));
  $("#reviewPreview").html(WANDER.reviews.slice(0,3).map(r=>reviewCard(r)).join(""));
  $("#searchWhere").on("input",function(){
    const q=this.value.trim().toLowerCase(),box=$("#searchSuggestions");
    if(q.length<1){box.hide();return}
    const matches=WANDER.destinations.filter(d=>(d.name+" "+d.country+" "+d.continent).toLowerCase().includes(q)).slice(0,6);
    box.html(matches.map(d=>`<button type="button" class="suggestion" data-id="${d.id}"><strong>${d.name}</strong> · ${d.country}</button>`).join("")||'<span class="suggestion">No destination found</span>').slideDown(120);
  });
  $(document).on("click",".suggestion[data-id]",function(){location.href=`destination.html?id=${$(this).data("id")}`});
  $("#heroCategories").on("click","button",function(){location.href=`destinations.html?style=${encodeURIComponent($(this).data("category"))}`});
  $("#heroSearch").on("submit",function(e){
    e.preventDefault();
    const q=$("#searchWhere").val().trim();
    location.href=`destinations.html${q?`?search=${encodeURIComponent(q)}`:""}`;
  });
  $("#randomDestination").on("click",()=>{const d=WANDER.destinations[Math.floor(Math.random()*WANDER.destinations.length)];location.href=`destination.html?id=${d.id}`});
  $("#budgetCalculator").on("click",()=>showModal(`<h2>Travel Budget Calculator</h2><label>Daily estimate ($)<input id="calcDaily" type="number" value="150"></label><label>Trip days<input id="calcDays" type="number" value="5"></label><label>Travelers<input id="calcPeople" type="number" value="2"></label><button id="calcGo" class="btn btn-primary">Calculate</button><div id="calcResult"></div>`));
  $(document).on("click","#calcGo",()=>$("#calcResult").html(`<p><strong>Estimated trip budget:</strong> $${Number($("#calcDaily").val())*Number($("#calcDays").val())*Number($("#calcPeople").val())}</p><small>This estimate excludes real-time airfare and booking quotes.</small>`));
  $("#packingChecklist").on("click",()=>showModal(`<h2>Packing Checklist</h2>${["Passport / ID","Travel insurance details","Phone charger","Comfortable shoes","Weather-appropriate clothing","Prescription medicines"].map((x,i)=>`<label class="check-label"><input type="checkbox" id="pack${i}"> ${x}</label>`).join("")}`));
  $("#destinationQuiz").on("click",()=>showModal(`<h2>Destination Quiz</h2><p>Which setting do you prefer?</p><button class="quiz-choice btn btn-outline" data-style="Beach">Sun and beaches</button> <button class="quiz-choice btn btn-outline" data-style="City">Cities and museums</button> <button class="quiz-choice btn btn-outline" data-style="Nature">Nature and scenery</button>`));
  $(document).on("click",".quiz-choice",function(){const d=WANDER.destinations.find(x=>x.style===$(this).data("style"))||WANDER.destinations[0],modal=$(this).closest(".modal");modal.find(".quiz-choice").remove();modal.append(`<p class="notice">Suggested destination: <a class="text-link" href="destination.html?id=${d.id}">${escapeHTML(d.name)}</a></p>`)});
}
