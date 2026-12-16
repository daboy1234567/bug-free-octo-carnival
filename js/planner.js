let currentTrip=null;
$(function(){
  $("#tripDestination").append(WANDER.destinations.map(d=>`<option value="${d.id}">${d.name}</option>`).join(""));
  const params=new URLSearchParams(location.search),dest=params.get("destination"),editId=params.get("editTrip");
  if(dest)$("#tripDestination").val(WANDER.destinations.find(d=>d.name===dest)?.id||"paris");
  if(editId){
    const saved=WW.get("ww_trips",[]).find(t=>t.id===editId);
    if(saved){
      $("#tripDestination").val(saved.destinationId||WANDER.destinations.find(d=>d.name===saved.name)?.id||"paris");
      $("#departureCity").val(saved.departure||"");$("#travelDates").val(saved.date||"");
      $("#travelerCount").val(saved.travelers||2);$("#tripBudget").val(saved.budget||1500);
      $("#tripLength").val(String(saved.days||3));$("#tripActivity").val(saved.activity||"Landmarks");
      generateTrip(saved);
    }
  }
  $("#tripForm").on("submit",function(e){e.preventDefault();generateTrip()});
  $("#saveTrip").on("click",saveTrip);$("#exportTrip").on("click",exportTrip);$("#printTrip").on("click",()=>window.print());
  $(document).on("click",".add-activity",function(){
    const text=prompt("Add an activity");if(!text?.trim())return;
    const li=$("<li>").append($("<span>").text(text.trim()),'<button class="move-activity" data-direction="up" aria-label="Move activity up">↑</button>','<button class="move-activity" data-direction="down" aria-label="Move activity down">↓</button>','<button class="remove-activity" aria-label="Remove activity">×</button>');
    $(this).siblings("ul").append(li);
  });
  $(document).on("click",".remove-activity",function(){$(this).closest("li").remove()});
  $(document).on("click",".move-activity",function(){
    const li=$(this).closest("li"),direction=$(this).data("direction");
    if(direction==="up")li.prev("li").before(li);
    else li.next("li").after(li);
  });
});
function generateTrip(savedTrip=null){
  const id=$("#tripDestination").val(),d=getDestination(id),days=Number($("#tripLength").val()),travelers=Number($("#travelerCount").val()),budget=Number($("#tripBudget").val()),activity=$("#tripActivity").val();
  const plans={Landmarks:d.attractions.slice(0,3),Food:["Local market visit","Neighborhood food tour","Restaurant discovery"],Nature:[...d.activities,"Scenic viewpoint","Nature walk"],Culture:["Museum visit","Historic neighborhood","Local performance"],Beach:["Beach morning","Coastal walk","Sunset viewpoint"]};
  const items=plans[activity]||plans.Landmarks;
  let html=`<h2>${days}-Day ${escapeHTML(d.name)} Vacation</h2><p>Suggested schedule — reservations are not included.</p>`;
  for(let day=1;day<=days;day++){const list=savedTrip?.daysPlan?.[day-1]?.activities||[items[(day-1)%items.length],...(day===1?["Check-in and orientation"]:[]),...(day===days?["Final sightseeing and departure"]:["Dinner at a local restaurant"])];html+=`<article class="itinerary-day"><h3>Day ${day}</h3><ul>${list.map(a=>`<li><span>${escapeHTML(a)}</span><button class="move-activity" data-direction="up" aria-label="Move activity up">↑</button><button class="move-activity" data-direction="down" aria-label="Move activity down">↓</button><button class="remove-activity" aria-label="Remove activity">×</button></li>`).join("")}</ul><button class="btn btn-outline add-activity" data-day="${day}">Add activity</button></article>`}
  $("#itineraryOutput").html(html);
  const lodging=Math.round(budget*.45),food=Math.round(budget*.25),transport=Math.round(budget*.15),activities=Math.max(0,budget-lodging-food-transport);
  $("#budgetOutput").html(`<div class="panel"><h3>Estimated budget breakdown</h3><p>Lodging $${lodging} · Food $${food} · Transport $${transport} · Activities $${activities}</p><div class="budget-bar"><span style="width:${Math.min(100,travelers?100:100)}"></span></div><small>Educational estimate for ${travelers} traveler(s); verify live costs.</small></div>`);
  currentTrip={id:savedTrip?.id||id,recordId:savedTrip?.id,name:d.name,destinationId:id,days,travelers,budget,departure:$("#departureCity").val(),date:$("#travelDates").val(),activity,breakdown:{lodging,food,transport,activities},created:savedTrip?.created||new Date().toISOString()};
  $("#saveTrip,#exportTrip,#printTrip").prop("disabled",false);
}
function tripWithActivities(){
  return {...currentTrip,daysPlan:[...$("#itineraryOutput .itinerary-day")].map((day,index)=>({day:index+1,activities:[...$(day).find("li span")].map(span=>span.textContent)}))};
}
function saveTrip(){if(!currentTrip)return;const trips=WW.get("ww_trips",[]),trip=tripWithActivities(),wasEditing=Boolean(currentTrip.recordId),recordId=currentTrip.recordId||"trip-"+Date.now(),next=wasEditing?trips.map(t=>t.id===recordId?{...trip,id:recordId}:t):[...trips,{...trip,id:recordId}];if(WW.set("ww_trips",next)){currentTrip.recordId=recordId;WW.toast(wasEditing?"Trip updated":"Trip saved locally")}}
function exportTrip(){if(!currentTrip)return;const blob=new Blob([JSON.stringify(tripWithActivities(),null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`wanderworld-${currentTrip.id}.json`;a.click();URL.revokeObjectURL(a.href)}
