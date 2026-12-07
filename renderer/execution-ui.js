/* Task execution fields shared by the schedule and research workspace. */
(function(){
  'use strict';
  const en=document.documentElement.lang==='en',L=(zh,eng)=>en?eng:zh;
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const waitLabels={computation:L('计算运行','Computation'),instrument:L('仪器运行','Instrument'),incubation:L('孵育 / 反应','Incubation'),collaborator:L('协作者','Collaborator'),data:L('数据','Data'),review:L('复核','Review')};
  const locations={any:L('不限','Any location'),desk:L('电脑 / 办公桌','Desk'),bench:L('实验台','Bench'),instrument:L('仪器室','Instrument room')};
  function taskFields(raw,tasks=[]){
    const t=ExecutionCore.normalizeTask(raw||{});
    return `<details class="execution-task-fields" open><summary>${L('执行条件与等待信息','Execution conditions and waiting details')}</summary><div class="lab-grid">
      <label>${L('预计用时（分钟）','Estimated duration (min)')}<input id="f_duration" type="number" min="1" max="525600" step="1" value="${t.durationMinutes}"></label>
      <label>${L('所需地点','Location')}<select id="f_location">${Object.entries(locations).map(([k,v])=>`<option value="${k}" ${t.location===k?'selected':''}>${v}</option>`).join('')}</select></label>
      </div><label>${L('所需资源（英文逗号分隔）','Required resources (comma separated)')}<input id="f_resources" value="${esc(t.resources.join(', '))}" placeholder="${L('例如：电脑, 样本表','e.g. laptop, sample sheet')}"></label>
      <label class="lab-check"><input id="f_interruptible" type="checkbox" ${t.interruptible?'checked':''}>${L('此事项可以中断后继续','This task can be interrupted and resumed')}</label>
      <details><summary>${L('前置事项','Prerequisite tasks')}</summary>${tasks.filter(x=>x.id!==t.id).map(x=>`<label class="lab-check"><input type="checkbox" data-task-prerequisite="${esc(x.id)}" ${t.prerequisiteIds.includes(x.id)?'checked':''}><span data-user-copy>${esc(x.title)}</span>${x.done?' ✓':''}</label>`).join('')||`<p class="research-hint">${L('暂无其他事项','No other tasks')}</p>`}${t.prerequisiteIds.filter(id=>!tasks.some(x=>x.id===id)).map(id=>`<label class="lab-check"><input type="checkbox" data-task-prerequisite="${esc(id)}" checked><span>${L('前置事项已移除，请复核','Prerequisite removed; review required')}: ${esc(id)}</span></label>`).join('')}</details>
      <div class="lab-grid"><label>${L('等待类型','Waiting type')}<select id="f_wait_type">${Object.entries(waitLabels).map(([k,v])=>`<option value="${k}" ${t.waitType===k?'selected':''}>${v}</option>`).join('')}</select></label>${TimeInput.field(L('预计结束时间','Expected finish'),'id="f_expected_end"',t.expectedEndAt,true)}</div>
      <label>${L('等待对象 / 作业号','Waiting for / job reference')}<input id="f_wait_for" value="${esc(t.waitFor)}"></label>
      <label>${L('完成或失败的判断条件','Completion or failure condition')}<textarea id="f_completion_condition" rows="2">${esc(t.completionCondition)}</textarea></label>
      <p class="research-hint">${L('时长与执行条件用于筛选建议；运行结果仍需人工确认。','Duration and conditions filter task suggestions. Confirm actual job outcomes yourself.')}</p></details>`;
  }
  function collectTask(){
    const $=id=>document.getElementById(id);
    return {durationMinutes:Number($('f_duration').value),location:$('f_location').value,resources:$('f_resources').value.split(',').map(x=>x.trim()).filter(Boolean),interruptible:$('f_interruptible').checked,prerequisiteIds:[...document.querySelectorAll('[data-task-prerequisite]:checked')].map(x=>x.dataset.taskPrerequisite),waitType:$('f_wait_type').value,waitFor:$('f_wait_for').value.trim(),expectedEndAt:TimeInput.read($('f_expected_end')),completionCondition:$('f_completion_condition').value.trim()};
  }
  function metadata(t){
    const x=ExecutionCore.normalizeTask(t);
    return `<span class="chip">${x.durationMinutes} min · ${locations[x.location]}</span>${x.run_state==='waiting'?`<span class="chip deep">${waitLabels[x.waitType]}</span>${x.waitFor?`<span class="chip" data-user-copy>${esc(x.waitFor)}</span>`:''}${x.expectedEndAt?`<span class="chip">${L('预计结束','Expected finish')}: ${esc(new Date(x.expectedEndAt).toLocaleString(en?'en-GB':'zh-CN'))}</span>`:''}`:''}${x.origin?`<span class="chip cool" title="${esc(x.origin.rationale||'')}">${L('来源','Origin')}: <span data-user-copy>${esc(x.origin.sourceTitle||x.origin.sourceId||'')}</span></span>`:''}`;
  }
  window.ExecutionUI={taskFields,collectTask,metadata};
})();
