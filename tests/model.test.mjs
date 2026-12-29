import assert from "node:assert/strict";
import test from "node:test";
import {days,titles,durations,initial,inspect,minute,label,sorted} from "../site/model.mjs";
test("All bounded minute starts, durations, dates and title tokens",()=>{
  let count=0;
  const occupied=new Set();
  for(const r of initial)for(let m=r.start;m<r.end;m++)occupied.add(r.day+"/"+m);
  for(const day of days)for(let start=530;start<=725;start++)
    for(const duration of durations)for(const title of titles){
      const interval=Array.from({length:duration},(_,i)=>start+i);
      const valid=start>=540&&start<=705&&start%15===0&&start+duration<=720&&
        interval.every(m=>!occupied.has(day+"/"+m));
      const r=inspect(day,label(start),duration,title,initial);
      assert.equal(r.ok,valid);
      if(valid)assert.deepEqual(r.record,{day,start,end:start+duration,title});
      count++;
    }
  assert.equal(count,9408);
});
test("Half-open adjacency, invalid dates, parsing and sorted order",()=>{
  assert.equal(inspect(days[0],"09:00",30,titles[0],initial).ok,true);
  assert.equal(inspect(days[0],"09:15",30,titles[0],initial).ok,false);
  assert.equal(inspect(days[0],"10:00",15,titles[0],initial).ok,true);
  assert.equal(inspect(days[2],"11:45",30,titles[0],initial).ok,false);
  assert.equal(inspect("2042-02-13","09:00",15,titles[0],initial).ok,false);
  assert.equal(minute("09:15"),555);
  assert.equal(Number.isNaN(minute("09:60")),true);
  assert.deepEqual(sorted(initial.toReversed()),initial);
});
