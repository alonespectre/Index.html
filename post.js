import { supabase, renderNav, myPurchases, login } from "./app.js";
import { PAYMENT, CITIES } from "./config.js";
const user = await renderNav();
const id = new URLSearchParams(location.search).get("id");
const posts = await (await fetch("posts.json?v="+Date.now())).json();
const p = posts.find(x=>x.id===id);
const root = document.getElementById("post");
if(!p){ root.innerHTML="<p>Post not found.</p>"; throw 0; }
const bought = await myPurchases(user);

root.innerHTML = `
<div id="content">
  <div class="slider">${p.images.map(i=>`<img src="${i}">`).join("")}</div>
  <p class="small center">Swipe for more photos →</p>
  <span class="badge static">Participate • ${p.participants}</span>
  <h2>${p.title}</h2><p class="price">Price ${p.price}</p>
  <p class="small">Expire in: ${p.expireIn} • Winner Announce in: ${p.winnerIn}</p>
  <ul>${p.details.map(d=>`<li>${d}</li>`).join("")}</ul>
  <div id="action"></div>
</div>
${p.winner?`<div class="overlay"><div>🏆🎉🎊<h1>Winner</h1><h2>${p.winner}</h2><p>Congratulations!</p><a href="index.html">Back to Home</a></div></div>`:""}`;
if(p.winner) document.getElementById("content").classList.add("blur");

const action = document.getElementById("action");
if(!p.winner){
  if(bought[p.id]) action.innerHTML=`<div class="box">✅ Your payment is <b>${bought[p.id]}</b>. Processing — we will contact you after verification.</div>`;
  else { action.innerHTML=`<button class="btn big" id="buy">Buy Now</button><div id="flow"></div>`;
    document.getElementById("buy").onclick = async()=>{ if(!user){ await login(); return; } startFlow(); }; }
}

let data = {};
function startFlow(){
  document.getElementById("buy").style.display="none";
  document.getElementById("flow").innerHTML=`<div class="box"><h3>Select Payment Method</h3>
   ${Object.keys(PAYMENT).map(m=>`<button class="method" data-m="${m}">${m}</button>`).join("")}</div>`;
  document.querySelectorAll(".method").forEach(b=>b.onclick=()=>{ data.method=b.dataset.m; step2(); });
}
function step2(){
  document.getElementById("flow").innerHTML=`<div class="box"><h3>${data.method} - Your Details</h3>
   <label>Name</label><input id="f_name">
   <label>Location</label><select id="f_loc"><option>Pakistan</option></select>
   <p class="small">This is available only in Pakistan.</p>
   <label>City</label><select id="f_city"><option value="">Select city</option>${CITIES.map(c=>`<option>${c}</option>`).join("")}</select>
   <label>Home Address</label><textarea id="f_addr"></textarea>
   <label>Phone Number</label><input id="f_phone" type="tel" placeholder="03XXXXXXXXX">
   <button class="btn big" id="next" disabled>Next →</button></div>`;
  const ids=["f_name","f_city","f_addr","f_phone"];
  const check=()=>{ const ok=ids.every(i=>document.getElementById(i).value.trim()) && /^03\d{9}$/.test(document.getElementById("f_phone").value.trim());
    document.getElementById("next").disabled=!ok; };
  ids.forEach(i=>document.getElementById(i).addEventListener("input",check));
  document.getElementById("next").onclick=()=>{
    data.name=f_name.value.trim(); data.city=f_city.value; data.address=f_addr.value.trim(); data.phone=f_phone.value.trim(); step3(); };
}
function step3(){
  const info=Object.entries(PAYMENT[data.method]).map(([k,v])=>`<p><b>${k}:-</b> ${v}</p>`).join("");
  document.getElementById("flow").innerHTML=`<div class="box"><h3>Send Payment Here</h3>${info}
   <p>Amount: <b>${p.price}</b></p><hr>
   <h4>Screenshot Required</h4><p class="small">Send payment, then upload the screenshot. Process will not complete without it.</p>
   <input type="file" id="shot" accept="image/*">
   <button class="btn big" id="done" disabled>Done</button><p id="msg" class="small"></p></div>`;
  shot.onchange=()=>done.disabled=!shot.files.length;
  done.onclick=submit;
}
async function submit(){
  const file=shot.files[0]; const msg=document.getElementById("msg");
  if(file.size>5*1024*1024){ msg.textContent="Screenshot must be under 5 MB."; return; }
  done.disabled=true; msg.textContent="Uploading...";
  const path=`${user.id}/${p.id}-${Date.now()}.${file.name.split(".").pop()}`;
  const up=await supabase.storage.from("payment-screenshots").upload(path,file);
  if(up.error){ msg.textContent="Upload failed: "+up.error.message; done.disabled=false; return; }
  const {error}=await supabase.from("purchases").insert({user_id:user.id,email:user.email,post_id:p.id,payment_method:data.method,
    account_name:data.name,city:data.city,address:data.address,phone:data.phone,screenshot_path:path});
  if(error){ msg.textContent = error.code==="23505"?"You already purchased this product.":"Error: "+error.message; return; }
  document.getElementById("flow").innerHTML=`<div class="box">✅ Submitted! Your payment is pending verification. Processing...</div>`;
}
