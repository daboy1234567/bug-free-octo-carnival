$(function(){
  const destSelect=$("#reviewDestination");destSelect.append(WANDER.destinations.map(d=>`<option>${d.name}</option>`).join(""));
  let local=WW.get("ww_user_reviews",[]);
  function reviews(){return [...WANDER.reviews,...local]}
  function render(){
    let list=reviews();
    const q=$("#reviewSearch").val().trim().toLowerCase(),dest=$("#reviewDestination").val(),type=$("#reviewType").val();
    list=list.filter(r=>(r.name+" "+r.destination+" "+r.text+" "+(r.tips||"")).toLowerCase().includes(q)&&(!dest||r.destination===dest)&&(!type||r.type===type));
    list.sort((a,b)=>$("#reviewSort").val()==="rating"?b.rating-a.rating:new Date(b.date)-new Date(a.date));
    $("#reviewGrid").html(list.length?list.map(reviewCard).join(""):'<div class="empty-state"><h3>No reviews found</h3></div>');
  }
  $("#reviewSearch,#reviewDestination,#reviewType,#reviewSort").on("input change",render);render();
  $("#addReviewBtn").on("click",()=>showReviewModal());
  $(document).on("click",".delete-review",function(){local=local.filter(r=>r.id!==$(this).data("id"));WW.set("ww_user_reviews",local);render();WW.toast("Review deleted")});
  $(document).on("click",".edit-review",function(){showReviewModal(local.find(r=>r.id===$(this).data("id")))});
  $(document).on("click",".helpful-review",function(){const k="ww_helpful_"+$(this).data("id");const n=WW.get(k,0)+1;if(WW.set(k,n))$(this).find("span").text(n);WW.toast(`Marked helpful (${n})`)});
  function showReviewModal(existing){
    const r=existing||{};$("body").append(`<div class="modal-backdrop"><form class="modal" id="reviewModal"><button type="button" class="modal-close btn btn-outline">×</button><h2>${existing?"Edit":"Share"} your experience</h2><p class="notice">This review is stored locally in your browser and is not publicly shared.</p><label>Public name<input name="name" required value="${escapeHTML(r.name)}"></label><label>Destination<select name="destination">${WANDER.destinations.map(d=>`<option ${d.name===r.destination?"selected":""}>${escapeHTML(d.name)}</option>`).join("")}</select></label><label>Traveler type<select name="type"><option ${r.type==="Solo"?"selected":""}>Solo</option><option ${r.type==="Family"?"selected":""}>Family</option><option ${r.type==="Couples"?"selected":""}>Couples</option><option ${r.type==="Friends"?"selected":""}>Friends</option><option ${r.type==="Budget"?"selected":""}>Budget</option><option ${r.type==="Luxury"?"selected":""}>Luxury</option></select></label><label>Rating<select name="rating">${[5,4,3,2,1].map(n=>`<option value="${n}" ${Number(r.rating||5)===n?"selected":""}>${n} star${n===1?"":"s"}</option>`).join("")}</select></label><label>Review<textarea name="text" required>${escapeHTML(r.text)}</textarea></label><label>Travel tip<input name="tips" value="${escapeHTML(r.tips)}"></label><button class="btn btn-primary" type="submit">Save locally</button></form></div>`);
    $(".modal-close").on("click",()=>$(".modal-backdrop").remove());
    $("#reviewModal").on("submit",function(e){e.preventDefault();const form=$(this).serializeArray();const v=Object.fromEntries(form.map(x=>[x.name,x.value]));const item={id:r.id||"u"+Date.now(),name:v.name,destination:v.destination,rating:Number(v.rating),date:new Date().toISOString().slice(0,10),type:v.type,text:v.text,tips:v.tips,positive:"",negative:"",source:"Local browser submission",sample:false,user:true};const next=r.id?local.map(x=>x.id===r.id?item:x):[...local,item];if(!WW.set("ww_user_reviews",next))return;local=next;$(".modal-backdrop").remove();render();WW.toast("Review saved locally")});
  }
});
