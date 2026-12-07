/* Render the actual app in an isolated browser profile for manuscript previews. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),renderer=path.join(root,'renderer'),out=path.join(root,'docs','integrated-workflow');
const playwright=require(process.env.SHIXU_PLAYWRIGHT||'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const server=http.createServer((req,res)=>{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1),file=path.resolve(renderer,name);if(!file.startsWith(renderer+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.css')?'text/css; charset=utf-8':'application/octet-stream');fs.createReadStream(file).pipe(res);});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));fs.mkdirSync(out,{recursive:true});
  const browser=await playwright.chromium.launch({channel:'msedge',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1500,height:1100},deviceScaleFactor:1.5}),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.en.html?lang=en&tab=projects');
    await page.locator('#btnLoadExamples').click();await page.locator('.rw-dialog[open]').waitFor();
    const d=page.locator('.rw-dialog');await d.locator('[data-presentation]').click();
    // Export the complete rendered dialog without browser chrome or scroll clipping.
    await page.addStyleTag({content:'.rw-dialog{position:absolute!important;top:0!important;left:0!important;right:auto!important;bottom:auto!important;margin:0!important;max-height:none!important;overflow:visible!important;max-width:1440px!important;width:1440px!important}.rw-tabs{position:static!important}.rw-footer{position:static!important}'});
    const capture=async(name,tab)=>{await d.locator('[data-rw-tab="'+tab+'"]').click();await d.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});};
    await capture('figure4a-project-and-samples','plan');
    const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('shixu-v2-store')));
    const project=data.projects.find(p=>p.example_set==='integrated-wheat-rye-v1');
    const expIndex=data.experiments.findIndex(e=>e.project_id===project.id);
    const C=require('../renderer/lab-core.js');data.experiments[expIndex].checklist.forEach(c=>c.done=true);
    data.experiments[expIndex]=C.transition(data.experiments[expIndex],'start');data.experiments[expIndex]=C.transition(data.experiments[expIndex],'complete');data.experiments[expIndex]=C.transition(data.experiments[expIndex],'start');
    await page.evaluate(data=>{localStorage.setItem('shixu-v2-store',JSON.stringify(data));document.dispatchEvent(new CustomEvent('shixu-data',{detail:{source:'lab',data}}));},data);
    await capture('figure4b-execution-and-matching','execution');
    assert.equal(await d.locator('[data-rw-timer]').count(),1,'panel b must display the illustrative instrument wait');
    assert.ok((await d.locator('.rw-short-tasks').innerText()).includes('Verify WGS and RNA-seq sample pairing'),JSON.stringify(await d.locator('.rw-short-tasks').innerText()));
    await capture('figure4c-evidence','evidence');await capture('figure4d-summary','summary');
    assert.deepEqual(errors,[]);assert.ok(fs.statSync(path.join(out,'figure4a-project-and-samples.png')).size>10000);
    fs.writeFileSync(path.join(out,'capture-manifest.json'),JSON.stringify({capturedAt:new Date().toISOString(),kind:'Actual renderer in isolated browser; example research records',source:'renderer/index.en.html',views:['plan','execution','evidence','summary'],timers:'Only the example instrument-wait timer is started for panel b',dataPolicy:'No user records read or included'},null,2));
    console.log('Four English workspace previews saved to '+out);
  }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
