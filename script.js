const fmt = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const DOW = ["Понедельник","Вторник","Среда","Четверг","Пятница","Суббота","Воскресенье"];
const PALETTE = ["#ef4444","#22c55e","#3b82f6","#eab308","#a855f7","#06b6d4","#f97316"];

const encodeState = (obj) => btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
const decodeState = (str) => { try { return JSON.parse(decodeURIComponent(escape(atob(str.replaceAll("-","+").replaceAll("_","/"))))); } catch { return null; } };

const startInput = document.getElementById("start");
const namesInput = document.getElementById("names");
const grid = document.getElementById("grid");

let state = { start:null, members:["Апа","Мурат","Аман"], days:{} };

const urlHash = location.hash.startsWith("#s=") ? location.hash.slice(3) : "";
const fromURL = urlHash ? decodeState(urlHash) : null;
const fromLS = localStorage.getItem("careSchedule");
if (fromURL) state = fromURL; else if (fromLS) state = JSON.parse(fromLS);

const today = new Date(); const monday = new Date(today); monday.setDate(monday.getDate() - ((monday.getDay()+6)%7));
if (!state.start) state.start = fmt(monday);

function renderLegend() {
  state.members.forEach((m,i)=>{ const n=document.getElementById("n"+i); const c=document.getElementById("c"+i);
    if (n) n.textContent=m||`Участник ${i+1}`; if (c) c.style.background=PALETTE[i%PALETTE.length]; });
}

function render() {
  startInput.value = state.start; namesInput.value = state.members.join(", "); renderLegend();
  grid.innerHTML=""; const startDate=new Date(state.start);
  for (let i=0;i<7;i++) {
    const d=addDays(startDate,i); const id=fmt(d); const who=state.days[id]??-1;
    const row=document.getElementById("row").content.firstElementChild.cloneNode(true);
    row.querySelector(".dow").textContent=DOW[i];
    row.querySelector(".date").textContent=d.toLocaleDateString("ru-RU",{day:"2-digit",month:"long"});
    const btn=row.querySelector(".assign"); const dot=row.querySelector(".dot"); const whoEl=row.querySelector(".who");
    function paint(){ if(who>=0&&state.members[who]){ whoEl.textContent=state.members[who]; dot.style.background=PALETTE[who%PALETTE.length]; } else { whoEl.textContent="Не назначен"; dot.style.background="transparent"; } }
    paint();
    btn.addEventListener("click",()=>{ const cur=state.days[id]??-1; const next=(cur+1)%Math.max(1,state.members.length); state.days[id]=next; save(); render(); });
    grid.appendChild(row);
  }
}

function save(){ localStorage.setItem("careSchedule",JSON.stringify(state)); updateURL(false); }
startInput.addEventListener("change",(e)=>{ state.start=e.target.value; render(); save(); });
namesInput.addEventListener("change",(e)=>{ const list=e.target.value.split(",").map(s=>s.trim()).filter(Boolean); if(list.length) state.members=list.slice(0,7); render(); save(); });
document.getElementById("auto").addEventListener("click",()=>{ const startDate=new Date(state.start); for(let i=0;i<7;i++){ state.days[fmt(addDays(startDate,i))]=i%state.members.length; } save(); render(); });
document.getElementById("clear").addEventListener("click",()=>{ state.days={}; save(); render(); });

function updateURL(push=true){ const hash="#s="+encodeState({start:state.start,members:state.members,days:state.days}); if(push) history.pushState(null,"",hash); else history.replaceState(null,"",hash); }
function shareLink(){ updateURL(); const url=location.href; if(navigator.share){ navigator.share({title:"График ухода",url}).catch(()=>copy(url)); } else copy(url); }
async function copy(text){ try{ await navigator.clipboard.writeText(text); alert("Ссылка скопирована. Отправь её семье."); } catch{ prompt("Скопируй ссылку вручную:",text); } }
document.getElementById("share").addEventListener("click",shareLink);

render(); save();
