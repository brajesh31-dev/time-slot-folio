const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/time-slot-folio/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const requests=[];
  page.on("request",r=>requests.push({method:r.method(),url:r.url()}));
  async function native(d,t,validDate=true,validTime=true){
    const s=await l("date").evaluate(e=>({value:e.value,ms:e.valueAsNumber,
      valid:e.validity.valid,min:e.min,max:e.max,step:e.step}));
    assert.deepEqual(s,{value:d,ms:Date.parse(d+"T00:00:00Z"),valid:validDate,
      min:"2042-02-14",max:"2042-02-16",step:"1"});
    const q=await l("time").evaluate(e=>({value:e.value,ms:e.valueAsNumber,
      valid:e.validity.valid,min:e.min,max:e.max,step:e.step}));
    const [h,m]=t.split(":").map(Number);
    assert.deepEqual(q,{value:t,ms:(h*60+m)*60000,valid:validTime,
      min:"09:00",max:"11:45",step:"900"});
    await text("native-date",s.ms);await text("native-time",q.ms);
  }
  const ledger=async(n,total,intervals)=>{
    await text("count",n);await text("total",total+" min");
    const bars=await l("records").locator(".slot-bar span").evaluateAll(es=>es.map(e=>({
      start:Number(e.dataset.start),end:Number(e.dataset.end),
      left:parseFloat(e.style.left),width:parseFloat(e.style.width),
      measured:e.getBoundingClientRect().width
    })));
    assert.equal(bars.length,n);
    assert.deepEqual(bars.map(e=>[e.start,e.end]),intervals);
    for(const e of bars){
      assert.ok(e.measured>0);
      assert.ok(Math.abs(e.left-(e.start-540)/180*100)<.001);
      assert.ok(Math.abs(e.width-(e.end-e.start)/180*100)<.001);
    }
  };
  await native("2042-02-14","09:00");await ledger(2,60,[[570,600],[645,675]]);
  await l("date").fill("2042-02-13");await native("2042-02-13","09:00",false,true);
  assert.equal(await l("date").evaluate(e=>e.validity.rangeUnderflow),true);
  await l("submit").click();await ledger(2,60,[[570,600],[645,675]]);
  await l("date").fill("2042-02-14");await l("time").fill("09:07");
  await native("2042-02-14","09:07",true,false);
  assert.equal(await l("time").evaluate(e=>e.validity.stepMismatch),true);
  await l("submit").click();await ledger(2,60,[[570,600],[645,675]]);
  await l("time").fill("09:15");await native("2042-02-14","09:15");
  await l("submit").click();await ledger(2,60,[[570,600],[645,675]]);
  await text("status","This fictional slot overlaps an existing proof");
  await l("time").fill("09:00");
  if(width<=390)await l("submit").tap();else await l("submit").click();
  await ledger(3,90,[[540,570],[570,600],[645,675]]);
  await text("status","Added local proof · day 1");
  await l("undo").click();await ledger(2,60,[[570,600],[645,675]]);
  await l("time").fill("11:45");await l("duration").focus();await page.keyboard.press("End");
  await l("submit").click();await text("status","Out of the study bounds");
  await ledger(2,60,[[570,600],[645,675]]);
  await l("reset").click();await native("2042-02-14","09:00");
  assert.equal(await l("undo").isDisabled(),true);await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=caption"]').click();
  await native("2042-02-16","11:00");await l("submit").click();
  await ledger(3,120,[[570,600],[645,675],[660,720]]);
  assert.ok(requests.every(r=>r.method==="GET"&&r.url.startsWith(url)));
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1280])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted date/time journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
