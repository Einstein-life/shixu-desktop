/* Transparent task matching. Does not launch or monitor computational jobs. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;else root.ExecutionCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const effortMinutes={m15:15,m30:30,h1:60,h2:120,half:210,day:480};
  const text=value=>String(value??'').trim();
  const finite=value=>Number.isFinite(Number(value))?Number(value):null;
  function list(value){return [...new Set((Array.isArray(value)?value:typeof value==='string'?value.split(/[,;\n]/):[]).map(text).filter(Boolean))];}
  function normalizeTask(raw){
    const t=raw||{},explicit=finite(t.durationMinutes),planned=finite(t.time_planned);
    const duration=explicit>0?explicit:effortMinutes[t.effort]||(planned>0?planned*60:60);
    return {...t,durationMinutes:Math.min(525600,Math.max(1,duration)),
      location:['any','desk','bench','instrument'].includes(t.location)?t.location:'any',
      resources:list(t.resources),interruptible:t.interruptible===true,prerequisiteIds:list(t.prerequisiteIds),
      waitType:['computation','instrument','incubation','collaborator','data','review'].includes(t.waitType)?t.waitType:'computation',
      waitFor:text(t.waitFor),expectedEndAt:t.expectedEndAt&&Number.isFinite(Date.parse(t.expectedEndAt))?t.expectedEndAt:'',
      completionCondition:text(t.completionCondition)};
  }
  function matchTasks(raw,options={}){
    const data=raw||{},now=finite(options.now)??Date.now();
    const requested=finite(options.minutes??data.slot),requestedMinutes=requested>0?Math.min(requested,525600):60;
    const tasks=(data.tasks||[]).map(normalizeTask),lookup=new Map(tasks.map(t=>[t.id,t]));
    const location=['any','desk','bench','instrument'].includes(options.location)?options.location:'any';
    const available=new Set(list(options.resources).map(r=>r.toLowerCase()));
    const timers=(data.experiments||[]).flatMap(e=>{
      const s=(e.steps||[]).find(step=>step.status!=='done');
      if(!s||s.status!=='running'||!Number.isFinite(Date.parse(s.dueAt)))return [];
      return [{e,s,remainingMinutes:(Date.parse(s.dueAt)-now)/60000}];
    }).sort((a,b)=>a.remainingMinutes-b.remainingMinutes);
    const activeTimers=timers.filter(x=>x.s.kind!=='wait');
    const dueTimers=timers.filter(x=>x.remainingMinutes<=0);
    const waitingTasks=tasks.filter(t=>!t.done&&t.run_state==='waiting');
    let minutes=requestedMinutes,windowSource='selected';
    for(const timer of timers.filter(x=>x.s.kind==='wait')){
      const remaining=Math.max(0,Math.floor(timer.remainingMinutes)-2);
      if(remaining<minutes){minutes=remaining;windowSource='lab_wait';}
    }
    // A declared computation end is a scheduled hand-off, not observed completion.
    for(const task of waitingTasks){
      if(!task.expectedEndAt)continue;
      const remaining=Math.max(0,Math.floor((Date.parse(task.expectedEndAt)-now)/60000)-2);
      if(remaining<minutes){minutes=remaining;windowSource='computation_wait';}
    }
    const blockedByActiveWork=activeTimers.length>0;
    let reason=dueTimers.length?'lab_step_due':blockedByActiveWork?'active_lab_work':minutes<=0?'no_window':'';
    const eligible=reason?[]:tasks.filter(t=>{
      if(t.done||t.run_state==='waiting'||(t.run_state&&t.run_state!=='ready')||text(t.blocker)||t.durationMinutes>minutes)return false;
      if(location!=='any'&&t.location!=='any'&&t.location!==location)return false;
      if(t.resources.some(resource=>!available.has(resource.toLowerCase())))return false;
      if(options.allowInterruptions===true&&!t.interruptible)return false;
      if(t.prerequisiteIds.some(id=>!lookup.get(id)?.done))return false;
      return true;
    }).sort((a,b)=>(Number(b.score)||0)-(Number(a.score)||0)||a.durationMinutes-b.durationMinutes||String(a.id||'').localeCompare(String(b.id||'')));
    if(!reason&&!eligible.length)reason='no_match';
    return {tasks:eligible,minutes,requestedMinutes,activeTimers,dueTimers,blockedByActiveWork,reason,waitingTasks,windowSource};
  }
  function waitingReminders(data,now=Date.now()){
    const due=[],linked=new Set();
    const add=(record,title,key)=>{const end=record.expectedEndAt;if(end&&Number.isFinite(Date.parse(end))&&Date.parse(end)<=now&&record.waitAlertedAt!==end)due.push({record,title,key,expectedEndAt:end});};
    for(const t of data.tasks||[]){if(t.done||t.run_state!=='waiting')continue;if(t.analysis_step_id&&t.expectedEndAt&&Number.isFinite(Date.parse(t.expectedEndAt)))linked.add(t.project_id+':'+t.analysis_step_id);add(t,t.title,'task:'+t.id);}
    for(const p of data.projects||[])for(const s of p.analysis_workflow?.steps||[]){if(s.status!=='waiting'||linked.has(p.id+':'+s.id))continue;add(s,p.title+' · '+s.title,'stage:'+p.id+':'+s.id);}
    return due;
  }
  return {normalizeTask,matchTasks,waitingReminders};
});
