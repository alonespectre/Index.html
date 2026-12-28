import { renderNav, myPurchases } from "./app.js";
const user = await renderNav();
const bought = await myPurchases(user);
const posts = await (await fetch("posts.json?v="+Date.now())).json();
document.getElementById("grid").innerHTML = posts.map(p=>{
  let btn=`<a class="btn" href="post.html?id=${p.id}">Buy Now</a>`;
  if(p.winner) btn=`<a class="btn gray" href="post.html?id=${p.id}">Winner Announced</a>`;
  else if(bought[p.id]) btn=`<span class="btn gray">Processing</span>`;
  return `<div class="card">
    <div class="imgwrap"><span class="badge">Participate • ${p.participants}</span>
    <img src="${p.images[0]}" alt="${p.title}">
    ${p.winner?`<div class="wtag">Winner ${p.winner}</div>`:""}</div>
    <h3>${p.title}</h3><p class="price">Price ${p.price}</p>
    <p class="small">Expire in: ${p.expireIn} • Winner Announce in: ${p.winnerIn}</p>${btn}</div>`;
}).join("");
