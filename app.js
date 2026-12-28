import { SUPABASE_URL, SUPABASE_KEY } from "./config.js";
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
export async function getUser(){ const {data}=await supabase.auth.getUser(); return data.user; }
export async function login(){ await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.href}}); }
export async function logout(){ await supabase.auth.signOut(); location.reload(); }
export async function myPurchases(user){
  if(!user) return {};
  const {data}=await supabase.from("purchases").select("post_id,status").eq("user_id",user.id);
  const m={}; (data||[]).forEach(p=>m[p.post_id]=p.status); return m;
}
export async function renderNav(){
  const user=await getUser(); const el=document.getElementById("auth");
  if(user){ el.innerHTML=`<span>${user.email}</span> <button id="lo">Logout</button>`; document.getElementById("lo").onclick=logout; }
  else { el.innerHTML=`<button id="li">Login with Google</button>`; document.getElementById("li").onclick=login; }
  return user;
}
