/* Exercise date controls against source or a supplied archive, using synthetic records. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const playwright=require(process.env.SHIXU_PLAYWRIGHT||'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const archive=process.env.SHIXU_TIME_APP_ASAR;
const read=name=>archive?require('@electron/asar').extractFile(archive,'renderer/'+name).toString():fs.readFileSync(path.join(root,'renderer',name),'utf8');
const output=path.resolve(process.env.SHIXU_TIME_REPORT_DIR||path.join(root,'.build','time-input-v1.1.3'));
const original='2026-12-03T23:57:45.123+00:00',completed='2026-12-04T00:03:22.456+00:00';
const fixed=Date.parse('2026-12-04T06:30:00Z');
(async()=>{
  fs.mkdirSync(output,{recursive:true});
  const browser=await playwright.chromium.launch({channel:'msedge',headless:true}),reports=[];
  try{
    for(const [lang,timezoneId,startDisplay] of [['en','Asia/Shanghai','2026-12-04T07:57'],['zh-CN','Asia/Shanghai','2026-12-04T07:57'],['en','America/New_York','2026-12-03T18:57']]){
      const context=await browser.newContext({viewport:{width:1440,height:1050},timezoneId});
      const page=await context.newPage(),errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.setContent(`<!doctype html><html lang="${lang}"><body></body></html>`);
      await page.evaluate(now=>Date.now=()=>now,fixed);
      for(const match of read(lang==='en'?'index.en.html':'index.html').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g))await page.addStyleTag({content:match[1]});
      for(const name of ['lab.css','research-workspace.css'])await page.addStyleTag({content:read(name)});
      for(const name of ['time-input.js','research-core.js','lab-core.js','execution-core.js','execution-ui.js','evidence-ui.js','research-ui.js','research-workspace.js'])await page.addScriptTag({content:read(name)});
      const fixture=require('../renderer/integrated-example.js').create();
      Object.assign(fixture.projects[0].analysis_workflow.steps[0],{startedAt:original,completedAt:completed,expectedEndAt:null});
      await page.evaluate(data=>{
        window.__data=data;window.__saves=0;
        ResearchUI.setup({getProject:id=>__data.projects.find(p=>p.id===id),getTasks:()=>__data.tasks,getExperiments:()=>__data.experiments,toast:()=>{},download:()=>{},saveProject:async p=>{__data.projects=__data.projects.map(x=>x.id===p.id?ResearchCore.normalizeProject(structuredClone(p)):x);__saves++;},createTask:async()=>true});
        ResearchUI.open(data.projects[0].id,'workflow');
      },fixture);
      const d=page.locator('.rw-dialog'),stage=d.locator('[data-research-step]').first();
      const openStage=async()=>{await stage.locator('summary').first().evaluate(el=>el.parentElement.open=true);};
      const start=stage.locator('[data-step-field="startedAt"]'),end=stage.locator('[data-step-field="completedAt"]');
      const startBox=start.locator('..').locator('..'),endBox=end.locator('..').locator('..');
      await openStage();
      assert.equal(await start.getAttribute('type'),'datetime-local');
      assert.equal(await start.inputValue(),startDisplay);
      assert.equal((await d.innerText()).includes('ISO 8601'),false);
      assert.equal(await startBox.locator('[data-time-action="now"]').isDisabled(),true);
      await stage.locator('[data-step-field="interpretation"]').fill('Unrelated record edit');
      await d.locator('[type="submit"]').click();
      await page.waitForFunction(()=>__saves===1);
      assert.deepEqual(await page.evaluate(()=>[__data.projects[0].analysis_workflow.steps[0].startedAt,__data.projects[0].analysis_workflow.steps[0].completedAt]),[original,completed]);
      await openStage();
      const savedStatus=await stage.locator('[data-step-field="status"]').inputValue();
      await startBox.locator('[data-time-action="clear"]').click();
      await startBox.locator('[data-time-action="now"]').click();
      assert.equal(await end.evaluate(el=>el.validity.valid),false);
      await d.locator('[data-rw-tab="plan"]').click();
      await d.locator('[type="submit"]').click();
      await page.waitForFunction(()=>document.querySelector('#researchError').textContent.length>0);
      assert.equal(await page.evaluate(()=>__saves),1,'invalid chronology must not be saved from another tab');
      await endBox.locator('[data-time-action="clear"]').click();
      await endBox.locator('[data-time-action="now"]').click();
      assert.equal(await end.evaluate(el=>el.validity.valid),true);
      assert.equal(await stage.locator('[data-step-field="status"]').inputValue(),savedStatus,'time shortcuts must not change stage status');
      await d.locator('[type="submit"]').click();
      await page.waitForFunction(()=>__saves===2);
      assert.deepEqual(await page.evaluate(()=>[__data.projects[0].analysis_workflow.steps[0].startedAt,__data.projects[0].analysis_workflow.steps[0].completedAt]),['2026-12-04T06:30:00.000Z','2026-12-04T06:30:00.000Z']);
      await openStage();
      await stage.locator('.rw-wait-settings>summary').evaluate(el=>el.parentElement.open=true);
      const expected=stage.locator('[data-step-field="expectedEndAt"]'),expectedBox=expected.locator('..').locator('..');
      for(const minutes of [30,60,120]){
        await expectedBox.locator('[data-time-action="clear"]').click();
        await expectedBox.locator('[data-time-minutes="'+minutes+'"]').click();
        assert.equal(await expected.evaluate(el=>TimeInput.read(el)),new Date(fixed+minutes*60000).toISOString());
      }
      await start.fill('2026-12-03T10:15');await end.fill('2026-12-03T12:45');
      const selected=await start.evaluate(el=>new Date(el.value).toISOString());
      await d.locator('[data-rw-tab="plan"]').click();await d.locator('[type="submit"]').click();
      await page.waitForFunction(()=>__saves===3);
      assert.equal(await page.evaluate(()=>__data.projects[0].analysis_workflow.steps[0].startedAt),selected);
      await d.locator('[data-rw-tab="workflow"]').click();await openStage();
      await stage.locator('.rw-wait-settings>summary').evaluate(el=>el.parentElement.open=true);
      if(timezoneId==='Asia/Shanghai'){
        const captureStyle=await page.addStyleTag({content:'.rw-dialog{position:absolute!important;top:0!important;left:0!important;margin:0!important;max-height:none!important;overflow:visible!important}.rw-tabs,.rw-footer{position:static!important}'});
        await stage.screenshot({path:path.join(output,'time-controls-'+lang+'.png'),animations:'disabled'});
        await captureStyle.evaluate(el=>el.remove());
      }
      await expectedBox.locator('[data-time-action="clear"]').click();
      await d.locator('[type="submit"]').click();await page.waitForFunction(()=>__saves===4);
      assert.equal(await page.evaluate(()=>__data.projects[0].analysis_workflow.steps[0].expectedEndAt),null);
      await d.locator('[data-close]').click();
      await page.evaluate(()=>{
        const form=document.createElement('form');form.id='time-task-test';
        form.innerHTML=ExecutionUI.taskFields({id:'test',expectedEndAt:'2026-12-04T14:30:45.123+08:00'});
        document.body.append(form);
      });
      assert.equal(await page.evaluate(()=>ExecutionUI.collectTask().expectedEndAt),'2026-12-04T14:30:45.123+08:00');
      const taskBox=page.locator('#f_expected_end').locator('..').locator('..');
      await taskBox.locator('[data-time-action="clear"]').click();
      assert.equal(await page.evaluate(()=>ExecutionUI.collectTask().expectedEndAt),null);
      await taskBox.locator('[data-time-minutes="60"]').click();
      assert.equal(await page.evaluate(()=>ExecutionUI.collectTask().expectedEndAt),'2026-12-04T07:30:00.000Z');
      assert.deepEqual(errors,[]);
      reports.push({language:lang,timezone:timezoneId,legacyTimesRetained:true,manualDatesSaved:true,shortcutsVerified:[30,60,120],invalidChronologyBlocked:true,taskWaitingVerified:true,stageStatusUnchanged:true,pageErrors:errors});
      await context.close();
    }
    fs.writeFileSync(path.join(output,archive?'packaged-validation.json':'source-validation.json'),JSON.stringify({archive:archive||null,checkedAt:new Date().toISOString(),reports},null,2)+'\n');
    console.log('Time controls passed in English and Chinese, Shanghai and New York; old timestamps, manual edits, shortcuts, clearing and chronology checked.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
