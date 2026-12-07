const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../renderer/execution-core.js');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const now=Date.parse('2026-12-02T02:00:00Z');
const task=(id,durationMinutes,extra={})=>({id,title:id,durationMinutes,score:12,...extra});
const timer=(kind,minutes)=>({id:'qpcr',steps:[{id:'prep',title:'qPCR preparation',status:'running',kind,dueAt:new Date(now+minutes*60000).toISOString()}]});

test('a 30-minute window never falls back to an hour-long or blocked task',()=>{
  const result=E.matchTasks({tasks:[task('long',60,{score:22}),task('pairing',30),task('blocked',15,{blocker:'Missing metadata'})]}, {minutes:30,now});
  assert.deepEqual(result.tasks.map(t=>t.id),['pairing']);
  assert.equal(result.windowSource,'selected');
  assert.equal(E.matchTasks({tasks:[task('long',60)]},{minutes:30,now}).reason,'no_match');
});

test('prerequisites must exist and be completed; waiting and running jobs are not actionable',()=>{
  const result=E.matchTasks({tasks:[task('done',10,{done:true}),task('valid',15,{prerequisiteIds:['done']}),task('missing',15,{prerequisiteIds:['absent']}),task('notdone',10),task('dependent',15,{prerequisiteIds:['notdone']}),task('waiting',15,{run_state:'waiting'}),task('running',15,{run_state:'running'})]},{minutes:30,now});
  assert.deepEqual(result.tasks.map(t=>t.id),['notdone','valid']);
});

test('location, resources and interruption constraints are applied together',()=>{
  const data={tasks:[task('desk',15,{location:'desk',resources:['sample sheet'],interruptible:true}),task('bench',15,{location:'bench',interruptible:true}),task('deep',15,{location:'desk',resources:['sample sheet'],interruptible:false}),task('resource',15,{location:'desk',resources:['instrument'],interruptible:true})]};
  const result=E.matchTasks(data,{minutes:30,location:'desk',resources:['Sample sheet'],allowInterruptions:true,now});
  assert.deepEqual(result.tasks.map(t=>t.id),['desk']);
});

test('manual qPCR preparation suppresses suggestions despite a selected window',()=>{
  const result=E.matchTasks({tasks:[task('pairing',15)],experiments:[timer('active',30)]},{minutes:30,now});
  assert.equal(result.reason,'active_lab_work');
  assert.equal(result.blockedByActiveWork,true);
  assert.equal(result.tasks.length,0);
});

test('waiting lab timers bound available time with a hand-off buffer; overdue steps take priority',()=>{
  const data={tasks:[task('short',15),task('pairing',30)],experiments:[timer('wait',32)]};
  const result=E.matchTasks(data,{minutes:60,now});
  assert.equal(result.minutes,30);
  assert.equal(result.windowSource,'lab_wait');
  assert.deepEqual(result.tasks.map(t=>t.id),['short','pairing']);
  const due=E.matchTasks({...data,experiments:[timer('wait',0)]},{minutes:30,now});
  assert.equal(due.reason,'lab_step_due');
  assert.equal(due.tasks.length,0);
});

test('declared pipeline hand-offs cap time and never imply observed job completion',()=>{
  const waiting=task('pipeline',60,{run_state:'waiting',waitType:'computation',expectedEndAt:new Date(now+22*60000).toISOString()});
  const result=E.matchTasks({tasks:[waiting,task('short',15),task('pairing',30)]},{minutes:30,now});
  assert.equal(result.minutes,20);
  assert.equal(result.windowSource,'computation_wait');
  assert.deepEqual(result.tasks.map(t=>t.id),['short']);
  assert.equal(result.waitingTasks[0].run_state,'waiting');
});

test('legacy efforts normalize without mutating records and malformed metadata stays usable',()=>{
  const legacy={id:'legacy',effort:'m30',resources:'Plate map, sample sheet',expectedEndAt:'not-a-date'};
  const result=E.normalizeTask(legacy);
  assert.equal(result.durationMinutes,30);
  assert.deepEqual(result.resources,['Plate map','sample sheet']);
  assert.equal(result.expectedEndAt,'');
  assert.equal(result.interruptible,false);
  assert.equal(legacy.durationMinutes,undefined);
});

test('Lab bench uses the same prerequisite and resource restrictions as the floating panel',()=>{
  const source=fs.readFileSync(path.join(__dirname,'../renderer/lab-ui.js'),'utf8');
  const start=source.indexOf('  function recommendation()'),end=source.indexOf('  function card(',start);
  assert.ok(start>=0&&end>start);
  const data={slot:'30',tasks:[task('valid',15),task('missing-prerequisite',15,{prerequisiteIds:['absent']}),task('missing-resource',15,{resources:['instrument']})],experiments:[]};
  const context=vm.createContext({window:{ExecutionCore:{matchTasks:(data,options)=>E.matchTasks(data,{...options,now})}},data,L:(_,en)=>en,esc:String});
  vm.runInContext(source.slice(start,end),context);
  const markup=context.recommendation();
  assert.ok(markup.includes('valid · 15 min'));
  assert.ok(!markup.includes('missing-prerequisite'));
  assert.ok(!markup.includes('missing-resource'));
  data.experiments=[timer('active',30)];
  assert.ok(context.recommendation().includes('A hands-on step is running'));
  assert.ok(!context.recommendation().includes('valid'));
});

test('execution navigation reveals the bench card while default navigation opens results',()=>{
  const source=fs.readFileSync(path.join(__dirname,'../renderer/lab-ui.js'),'utf8');
  const start=source.indexOf('  function showExperiment('),end=source.indexOf("  document.addEventListener('shixu-show-experiment'",start);
  assert.ok(start>=0&&end>start);
  const calls=[],experiment={id:'e'},context=vm.createContext({data:{experiments:[experiment]},switchLab:on=>calls.push(['bench',on]),dialog:{open:true,close:()=>calls.push(['close'])},document:{querySelectorAll:()=>[{close:()=>calls.push(['close-other'])}]},section:{querySelector:selector=>({scrollIntoView:()=>calls.push(['scroll',selector])})},openResults:e=>calls.push(['results',e.id])});
  vm.runInContext(source.slice(start,end),context);
  context.showExperiment({detail:{id:'e',view:'execute'}});
  assert.deepEqual(calls,[['bench',true],['close'],['close-other'],['scroll','[data-exp="e"]']]);
  calls.length=0;context.showExperiment({detail:{id:'e'}});
  assert.deepEqual(calls,[['bench',true],['close'],['results','e']]);
});
test('planned waiting hand-offs notify once per ETA without asserting that the job completed',()=>{
  const now=Date.parse('2026-12-02T10:00:00Z'),end='2026-12-02T09:59:00Z';
  const data={tasks:[{id:'t',title:'Compute job',project_id:'p',analysis_step_id:'s',run_state:'waiting',expectedEndAt:end}],projects:[{id:'p',title:'Study',analysis_workflow:{steps:[{id:'s',title:'Alignment',status:'waiting',expectedEndAt:end},{id:'other',title:'Review',status:'waiting',expectedEndAt:'2026-12-02T11:00:00Z'}]}}]};
  const X=require('../renderer/execution-core.js');
  let due=X.waitingReminders(data,now);assert.equal(due.length,1);assert.equal(data.tasks[0].waitAlertedAt,undefined);assert.equal(data.tasks[0].run_state,'waiting');
  due[0].record.waitAlertedAt=due[0].expectedEndAt;assert.equal(X.waitingReminders(data,now).length,0);
  data.tasks[0].expectedEndAt='2026-12-02T09:58:00Z';assert.equal(X.waitingReminders(data,now).length,1);
  data.tasks[0].done=true;data.projects[0].analysis_workflow.steps[0].status='done';assert.equal(X.waitingReminders(data,now).length,0);
});
