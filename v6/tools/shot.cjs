// usage: node shot.cjs <outPrefix> <width> <height> <jsonSteps>
// steps: [{hash, wait, eval, name, click:[x,y], key}]
const {chromium}=require('/Volumes/MacOS SamSung/workspace/openclaw/node_modules/playwright');
(async()=>{
  const [,, out, w, h, stepsJson]=process.argv; const steps=JSON.parse(stepsJson);
  const b=await chromium.launch({args:['--mute-audio']}); const ctx=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:1,hasTouch:+w<600,isMobile:+w<600});
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push('PAGEERR '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
  await p.goto('http://localhost:8797/'+(process.env.V||'v5')+'/'+(steps[0].hash||''),{waitUntil:'load'});
  for(const s of steps){
    if(s.eval){const r=await p.evaluate(s.eval); if(r!==undefined)console.log('eval',s.name||'',JSON.stringify(r))}
    if(s.click)await p.mouse.click(s.click[0],s.click[1]);
    if(s.move)await p.mouse.move(s.move[0],s.move[1]);
    if(s.key)await p.keyboard.press(s.key);
    if(s.down)await p.keyboard.down(s.down);
    if(s.up)await p.keyboard.up(s.up);
    if(s.wait)await p.waitForTimeout(s.wait);
    if(s.name)await p.screenshot({path:`${out}-${s.name}.png`,clip:s.clip?{x:s.clip[0],y:s.clip[1],width:s.clip[2],height:s.clip[3]}:undefined});
  }
  console.log(errs.length?errs.join('\n'):'no errors'); await b.close();
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
