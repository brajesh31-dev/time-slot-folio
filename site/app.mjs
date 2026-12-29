import {days,titles,initial,presets,inspect,label,sorted} from "./model.mjs";
const $=id=>document.getElementById(id);
const form=$("slot-form");
let records=initial.map(r=>({...r})),history=[];
function draft(p){
  $("date").value=p.date;$("time").value=p.time;
  $("duration").value=p.duration;$("title").value=p.title;
}
function render(){
  $("count").textContent=records.length;
  $("total").textContent=records.reduce((n,r)=>n+r.end-r.start,0)+" min";
  $("undo").disabled=history.length===0;
  const list=$("records");
  list.replaceChildren();
  for(const r of sorted(records)){
    const item=document.createElement("li");
    const text=document.createElement("p");
    text.textContent=r.day+" · "+label(r.start)+"–"+label(r.end)+" · "+r.title;
    const bar=document.createElement("div");
    bar.className="slot-bar";
    bar.setAttribute("aria-hidden","true");
    const fill=document.createElement("span");
    fill.dataset.start=r.start;fill.dataset.end=r.end;
    fill.style.left=((r.start-540)/180*100)+"%";
    fill.style.width=((r.end-r.start)/180*100)+"%";
    bar.append(fill);item.append(text,bar);list.append(item);
  }
}
function update(){
  const d=$("date"),t=$("time");
  $("native-date").textContent=Number.isFinite(d.valueAsNumber)?
    String(d.valueAsNumber):"Not a date";
  $("native-time").textContent=Number.isFinite(t.valueAsNumber)?
    String(t.valueAsNumber):"Not a time";
  $("validity").textContent=d.validity.valid&&t.validity.valid?"Native valid":"Native invalid";
}
for(const k of ["date","time","duration","title"])$(k).addEventListener("input",update);
form.addEventListener("invalid",()=>{
  update();$("status").textContent="Correct the native date or time constraints.";
},true);
form.addEventListener("submit",event=>{
  event.preventDefault();
  const result=inspect($("date").value,$("time").value,
    Number($("duration").value),$("title").value,records);
  if(!result.ok){$("status").textContent=result.reason;return}
  history.push(records.map(r=>({...r})));records.push(result.record);
  $("status").textContent="Added local proof · day "+(result.ordinal+1);
  render();
});
$("undo").addEventListener("click",()=>{
  if(history.length)records=history.pop();
  $("status").textContent="Previous ledger restored";render();
});
$("reset").addEventListener("click",()=>{
  records=initial.map(r=>({...r}));history=[];draft(presets[0]);update();
  $("status").textContent="Initial fictional ledger restored";render();
});
const preset=new URL(location.href).searchParams.get("study");
const index=["sketch","ink","caption","archive"].indexOf(preset);
draft(presets[index<0?0:index]);$("submit").disabled=false;
update();render();
