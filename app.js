const DATA=window.SITE_DATA||{months:[],members:[],transactions:[],activities:[]};
const $=id=>document.getElementById(id);
const money=n=>"৳ "+Number(n||0).toLocaleString("bn-BD",{maximumFractionDigits:0});
const fmtDate=s=>{if(!s)return "—";const d=new Date(s+"T00:00:00");return isNaN(d)?"—":d.toLocaleDateString("bn-BD")};
const readStore=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
let transactions=readStore("joardighi_transactions",DATA.transactions||[]);
let activities=readStore("joardighi_activities",DATA.activities||[]);
const members=DATA.members||[];
const monthTotals=(DATA.months||[]).map((m,i)=>members.reduce((s,x)=>s+Number(x.payments[i]||0),0));
const totalCollected=members.reduce((s,m)=>s+m.total,0);
$("year").textContent=new Date().getFullYear();
$("statMembers").textContent=members.length.toLocaleString("bn-BD");
$("memberCount").textContent=members.length.toLocaleString("bn-BD");
$("statCollected").textContent=money(totalCollected);
$("totalIncome").textContent=money(totalCollected+transactions.filter(x=>x.type==="আয়").reduce((s,x)=>s+x.amount,0));
$("statPaidMonths").textContent="২০২৬";
const monthFilter=$("monthFilter");
(DATA.months||[]).forEach((m,i)=>{const o=document.createElement("option");o.value=i;o.textContent=m;monthFilter.append(o)});
function renderMembers(){
 const q=$("memberSearch").value.trim().toLowerCase(), mi=Number(monthFilter.value);
 const rows=members.filter(m=>m.name.toLowerCase().includes(q));
 $("memberResult").textContent=rows.length.toLocaleString("bn-BD")+" জন দেখানো হচ্ছে";
 $("memberRows").innerHTML=rows.map(m=>{const sum=mi<0?m.total:Number(m.payments[mi]||0);const desc=mi<0?"সর্বমোট জমা":DATA.months[mi];return `<tr><td>${m.no}</td><td><b>${m.name}</b></td><td class="money">${money(sum)}</td><td>${desc}</td></tr>`}).join("")||'<tr><td colspan="4" class="empty">কোনো সদস্য পাওয়া যায়নি।</td></tr>';
}
$("memberSearch").addEventListener("input",renderMembers);monthFilter.addEventListener("change",renderMembers);renderMembers();
$("monthTotals").innerHTML=(DATA.months||[]).map((m,i)=>`<div class="month-item"><span>${m}</span><b>${money(monthTotals[i])}</b></div>`).join("");
function renderFinance(){
 const income=totalCollected+transactions.filter(x=>x.type==="আয়").reduce((s,x)=>s+x.amount,0);
 const expense=transactions.filter(x=>x.type==="ব্যয়").reduce((s,x)=>s+x.amount,0);
 $("totalIncome").textContent=money(income);$("totalExpense").textContent=money(expense);$("balance").textContent=money(income-expense);
 $("transactionRows").innerHTML=transactions.length?transactions.slice().reverse().map(t=>`<tr><td>${fmtDate(t.date)}</td><td>${escapeHtml(t.desc)}</td><td>${t.type}</td><td class="money">${money(t.amount)}</td></tr>`).join(""):'<tr><td colspan="4" class="empty">এখনো কোনো পৃথক আয়/ব্যয়ের লেনদেন যোগ করা হয়নি।</td></tr>';
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderActivities(){
 const base=[{title:"অসহায় পরিবারের পাশে",category:"মানবিক সহায়তা",desc:"প্রয়োজনে অসহায় ও বিপদগ্রস্ত পরিবারের জন্য সহযোগিতা কার্যক্রম।",emoji:"🏠"},{title:"মসজিদ ও জনকল্যাণ",category:"ধর্মীয় ও সামাজিক",desc:"মসজিদ উন্নয়ন ও স্থানীয় জনকল্যাণমূলক উদ্যোগে অংশগ্রহণ।",emoji:"🕌"},{title:"বৃক্ষরোপণ উদ্যোগ",category:"পরিবেশ",desc:"পরিবেশের ভারসাম্য রক্ষায় গাছ লাগানো ও সচেতনতা তৈরি।",emoji:"🌳"}];
 const all=base.concat(activities);
 $("activityList").innerHTML=all.map(a=>`<article><div class="activity-art">${a.image?`<img src="${escapeHtml(a.image)}" alt="" style="width:100%;height:100%;object-fit:cover">`:a.emoji||"🤝"}</div><div class="activity-body"><small>${escapeHtml(a.category)}</small><h3>${escapeHtml(a.title)}</h3><p>${escapeHtml(a.desc||"")}</p></div></article>`).join("");
}
renderFinance();renderActivities();
$("statCollected").textContent=money(totalCollected);
$("adminOpen").onclick=()=>{$("adminModal").hidden=false;$("loginPanel").hidden=false;$("adminPanel").hidden=true};
$("modalClose").onclick=()=>$("adminModal").hidden=true;
$("adminModal").addEventListener("click",e=>{if(e.target===$("adminModal"))$("adminModal").hidden=true});
$("hamb").onclick=()=>{$("nav").classList.toggle("menu-open")};
document.querySelectorAll("#nav a").forEach(a=>a.addEventListener("click",()=>$("nav").classList.remove("menu-open")));
$("loginBtn").onclick=()=>{if($("adminPassword").value==="Joardighi2026!"){$("loginPanel").hidden=true;$("adminPanel").hidden=false;$("loginError").textContent=""}else{$("loginError").textContent="পাসওয়ার্ড সঠিক নয়।"}};
$("adminPassword").addEventListener("keydown",e=>{if(e.key==="Enter")$("loginBtn").click()});
$("logoutBtn").onclick=()=>{$("adminPanel").hidden=true;$("loginPanel").hidden=false;$("adminPassword").value="";$("adminModal").hidden=true};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.querySelectorAll(".admin-form").forEach(f=>f.hidden=f.id!==b.dataset.tab)});
$("transactionForm").onsubmit=e=>{e.preventDefault();transactions.push({date:$("txDate").value,desc:$("txDesc").value.trim(),type:$("txType").value,amount:Number($("txAmount").value)});localStorage.setItem("joardighi_transactions",JSON.stringify(transactions));e.target.reset();renderFinance();alert("লেনদেন সংরক্ষণ হয়েছে।")};
$("activityForm").onsubmit=e=>{e.preventDefault();activities.push({title:$("actTitle").value.trim(),category:$("actCategory").value.trim(),desc:$("actDesc").value.trim(),image:$("actImage").value.trim()});localStorage.setItem("joardighi_activities",JSON.stringify(activities));e.target.reset();renderActivities();alert("কার্যক্রম প্রকাশ করা হয়েছে।")};
$("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify({members,transactions,activities},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="joardighi-website-data.json";a.click();URL.revokeObjectURL(a.href)};
