/* Browser smoke for cross-tab draft retention, authored evidence, and presentation layout. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const playwright=require(process.env.SHIXU_PLAYWRIGHT||'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const fixture=require('../renderer/integrated-example.js').create();
(async()=>{
  const browser=await playwright.chromium.launch({channel:'msedge',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.setContent('<!doctype html><html lang="en"><body></body></html>');
    for(const name of ['lab.css','research-workspace.css'])await page.addStyleTag({content:fs.readFileSync(path.join(root,'renderer',name),'utf8')});
    for(const name of ['time-input.js','research-core.js','lab-core.js','execution-core.js','evidence-ui.js','research-ui.js','research-workspace.js'])await page.addScriptTag({path:path.join(root,'renderer',name)});
    await page.evaluate(data=>{
      window.__smoke=data;window.__saves=0;window.__created=[];window.__downloads=[];
      ResearchUI.setup({getProject:id=>window.__smoke.projects.find(p=>p.id===id),getTasks:()=>window.__smoke.tasks,getExperiments:()=>window.__smoke.experiments,toast:()=>{},download:(...args)=>window.__downloads.push(args),saveProject:async p=>{window.__smoke.projects=window.__smoke.projects.map(x=>x.id===p.id?ResearchCore.normalizeProject(structuredClone(p)):x);window.__saves++;},createTask:async(p,s)=>{window.__created.push(structuredClone(s));return true;}});
      ResearchUI.open(data.projects[0].id);
    },fixture);
    const d=page.locator('.rw-dialog');
    assert.equal(await d.locator('[data-rw-tab]').count(),5);
    await d.locator('[data-context="hypothesis"]').fill('Authored hypothesis survives tab changes.');
    await d.locator('[data-rw-tab="workflow"]').click();
    await d.locator('[data-research-step]').first().locator('summary').first().click();
    await d.locator('[data-step-field="interpretation"]').first().fill('A researcher interpretation, not an automated finding.');
    await d.locator('[data-rw-tab="plan"]').click();
    assert.equal(await d.locator('[data-context="hypothesis"]').inputValue(),'Authored hypothesis survives tab changes.');
    await d.locator('[type="submit"]').click();
    await page.waitForFunction(()=>window.__saves>0);
    assert.equal(await page.evaluate(()=>window.__smoke.projects[0].analysis_workflow.steps[0].interpretation),'A researcher interpretation, not an automated finding.');
    for(const name of ['plan','workflow','execution','evidence','summary']){
      await d.locator('[data-rw-tab="'+name+'"]').click();
      await d.locator('[data-presentation]').click();
      assert.equal(await d.evaluate(el=>el.classList.contains('rw-presentation')),true);
      assert.ok((await d.locator('main').innerText()).length>20,name);
      await d.locator('[data-presentation]').click();
    }
    await d.locator('[data-rw-tab="summary"]').click();
    await d.locator('[data-summary-mode]').selectOption('archive');
    assert.ok((await d.locator('.rw-markdown-preview').innerText()).includes('Project archive'));
    await d.locator('[data-rw-tab="evidence"]').click();
    assert.match(await d.locator('.rw-main').innerText(),/PDFs and Office documents can be linked; this view shows file details, not an inline preview/);
    await d.locator('[data-evidence-id]').last().locator('[data-e-title]').fill('Validate the saved evidence');
    await d.locator('[data-e-task]').last().click();
    await page.waitForFunction(()=>window.__created.length>0);
    assert.equal(await page.evaluate(()=>window.__created[0].sourceKind),'evidence');
    assert.ok(await page.evaluate(()=>window.__created[0].sourceId));
    await d.locator('[data-rw-tab="plan"]').click();
    await d.locator('[data-presentation]').click();
    const horizontal=await d.evaluate(el=>el.scrollWidth>el.clientWidth+3);
    assert.equal(horizontal,false,'workspace should not overflow horizontally');
    assert.deepEqual(errors,[]);
    console.log('Workspace smoke passed: all tabs, presentation, draft retention, save, summary modes, source-linked follow-up and desktop layout.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
