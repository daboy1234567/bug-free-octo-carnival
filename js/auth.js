$(function(){
  $(".password-toggle").on("click",function(){const input=$(this).siblings("input");const show=input.attr("type")==="password";input.attr("type",show?"text":"password");$(this).text(show?"Hide":"Show")});
  $("#signinForm").on("submit",function(e){e.preventDefault();const f=$(this).serializeArray(),v=Object.fromEntries(f.map(x=>[x.name,x.value]));const session={name:v.email.split("@")[0],email:v.email};if(!WW.set("ww_demo_session",session,v.remember?"local":"session"))return;try{(v.remember?window.sessionStorage:window.localStorage).removeItem("ww_demo_session")}catch(error){console.error("Could not clear the previous demo session.",error)}WW.toast("Demo session started");setTimeout(()=>location.href="profile.html",250)});
  $("#signupForm").on("submit",function(e){e.preventDefault();const v=Object.fromEntries($(this).serializeArray().map(x=>[x.name,x.value]));
    if(v.password!==v.confirm){WW.toast("Passwords do not match");return}if(!WW.set("ww_demo_session",{name:v.name,email:v.email},"session"))return;try{window.localStorage.removeItem("ww_demo_session")}catch(error){console.error("Could not clear the previous demo session.",error)}WW.toast("Demo account created");setTimeout(()=>location.href="profile.html",250)});
  $("#forgotPassword").on("click",()=>WW.toast("Demo reset unavailable. Secure reset requires a backend."));
  if(location.pathname.split("/").pop()==="profile.html"){
    const s=WW.session();if(!s){location.href="signin.html";return}
    $("#profileName").text(s.name);$("#profileEmail").text(s.email);$("#profileAvatar").text((s.name||"D").charAt(0).toUpperCase());
    $("#favoriteCount").text((WW.favorites().destinations||[]).length);$("#tripCount").text(WW.get("ww_trips",[]).length);$("#reviewCount").text(WW.get("ww_user_reviews",[]).length);
    $("#profileStyle").val(WW.get("ww_profile_style","Beach"));
  }
  $("#signOutBtn").on("click",()=>{WW.clearSession();WW.toast("Signed out");location.href="index.html"});
  $("#saveProfile").on("click",()=>{WW.set("ww_profile_style",$("#profileStyle").val());WW.toast("Preferences saved locally")});
});
