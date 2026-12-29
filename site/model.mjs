export const days=["2042-02-14","2042-02-15","2042-02-16"];
export const titles=["Proof A","Proof B","Proof C","Proof D"];
export const durations=[15,30,45,60];
export const initial=[
  {day:days[0],start:570,end:600,title:"Proof A"},
  {day:days[1],start:645,end:675,title:"Proof B"}
];
export function minute(time){
  if(!/^\d{2}:\d{2}$/.test(time))return NaN;
  const [h,m]=time.split(":").map(Number);
  return h<24&&m<60?h*60+m:NaN;
}
export function label(m){
  return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
}
export function inspect(date,time,duration,title,records){
  const start=minute(time),end=start+duration,ordinal=days.indexOf(date);
  if(ordinal<0||!Number.isInteger(start)||start<540||start>705||
    (start-540)%15!==0||!durations.includes(duration)||!titles.includes(title)||
    end>720)return {ok:false,reason:"Out of the study bounds"};
  const hit=records.some(r=>r.day===date&&start<r.end&&r.start<end);
  if(hit)return {ok:false,reason:"This fictional slot overlaps an existing proof"};
  return {ok:true,ordinal,record:{day:date,start,end,title}};
}
export function sorted(records){
  return [...records].sort((a,b)=>days.indexOf(a.day)-days.indexOf(b.day)||a.start-b.start);
}
export const presets=[
  {date:days[0],time:"09:00",duration:30,title:titles[0]},
  {date:days[1],time:"10:00",duration:45,title:titles[1]},
  {date:days[2],time:"11:00",duration:60,title:titles[2]},
  {date:days[0],time:"10:30",duration:15,title:titles[3]}
];
